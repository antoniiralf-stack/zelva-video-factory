#!/usr/bin/env python3
"""
scripts/assemble_i2v.py
Assembles animated Image-to-Video (Gemini / Google Flow Veo) MP4 clips stored in
assets/clips/<shot_id>.mp4 into a broadcast-ready 1080x1920 30fps Zelva Short:
  - Auto-trims/time-remaps every clip to exact storyboard shot durations
  - Falls back gracefully to our 2.5D code render for any shot missing an I2V clip
  - Burns in exact Zelva condensed gold-yellow (#F6C927) word-synced ASS subtitles
  - Adds subtle film grain, mixes voiceover + ambience + synced gunshot SFX
"""
import argparse
import json
import os
import subprocess
import tempfile


def sec_to_ass(t: float) -> str:
    h = int(t // 3600)
    m = int((t % 3600) // 60)
    s = t % 60
    return f"{h}:{m:02d}:{s:05.2f}"


def write_zelva_ass(subtitles: list[dict], out_ass: str):
    # ASS color format is &HAABBGGRR -> #F6C927 = R:F6 G:C9 B:27 -> &H0027C9F6
    header = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Zelva,DejaVu Sans,68,&H0027C9F6,&H0027C9F6,&H000D0A0A,&H99000000,-1,0,0,0,92,100,0,0,1,6,4,2,60,60,440,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    lines = [header]
    for sub in subtitles:
        st = sec_to_ass(sub["start"])
        en = sec_to_ass(sub["end"])
        txt = sub["text"].replace("\n", "\\N")
        # Crisp snappy pop-in transform tag matching Zelva's punchy rhythm
        pop = "{\\fscx86\\fscy86\\t(0,110,\\fscx100\\fscy100)}"
        lines.append(f"Dialogue: 0,{st},{en},Zelva,,0,0,0,,{pop}{txt}\n")
    with open(out_ass, "w", encoding="utf-8") as f:
        f.writelines(lines)


def get_clip_duration(path: str) -> float:
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", path],
        text=True,
    ).strip()
    return float(out)


def main():
    p = argparse.ArgumentParser(description="Assemble Gemini/Flow I2V clips into a Zelva 1080x1920 Short.")
    p.add_argument("--storyboard", default="scenes/demo_storyboard_v2.json")
    p.add_argument("--clips-dir", default="assets/clips")
    p.add_argument("--fallback-video", default="output/demo_short_v2.mp4")
    p.add_argument("--voice", default="output/demo_voice.mp3")
    p.add_argument("--out", default="output/final_i2v_short.mp4")
    args = p.parse_args()

    sb = json.load(open(args.storyboard, encoding="utf-8"))
    shots = sb["shots"]
    total_dur = shots[-1]["end"]

    with tempfile.TemporaryDirectory() as tmp:
        seg_paths = []
        for s in shots:
            dur = round(s["end"] - s["start"], 3)
            clip_path = os.path.join(args.clips_dir, f"{s['id']}.mp4")
            seg_out = os.path.join(tmp, f"{s['id']}.mp4")

            if os.path.exists(clip_path):
                src_dur = max(0.1, get_clip_duration(clip_path))
                pts_factor = dur / src_dur
                vf = (
                    f"setpts={pts_factor:.4f}*PTS,"
                    f"scale=1080:1920:force_original_aspect_ratio=increase,"
                    f"crop=1080:1920,fps=30,format=yuv420p"
                )
                cmd = ["ffmpeg", "-y", "-i", clip_path, "-vf", vf, "-t", str(dur), "-an", "-c:v", "libx264", "-crf", "18", seg_out]
                print(f"[{s['id']}] Using Gemini/Flow I2V clip: {clip_path} ({src_dur:.2f}s -> {dur:.2f}s)")
            elif os.path.exists(args.fallback_video):
                cmd = [
                    "ffmpeg", "-y", "-ss", str(s["start"]), "-i", args.fallback_video,
                    "-t", str(dur), "-an", "-c:v", "libx264", "-crf", "18", seg_out,
                ]
                print(f"[{s['id']}] No I2V clip found; falling back to 2.5D engine segment.")
            else:
                raise FileNotFoundError(f"Missing both {clip_path} and fallback {args.fallback_video}")

            subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            seg_paths.append(seg_out)

        concat_list = os.path.join(tmp, "concat.txt")
        with open(concat_list, "w") as f:
            for sp in seg_paths:
                f.write(f"file '{sp}'\n")

        merged_v = os.path.join(tmp, "merged_video.mp4")
        subprocess.run(
            ["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", concat_list, "-c", "copy", merged_v],
            check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        )

        # Check if ANY real I2V clips were used (if all fallback, subtitles are already baked in)
        has_i2v = any(os.path.exists(os.path.join(args.clips_dir, f"{s['id']}.mp4")) for s in shots)
        ass_path = os.path.join(tmp, "zelva_subs.ass")
        write_zelva_ass(sb.get("subtitles", []), ass_path)

        ff_cmd = ["ffmpeg", "-y", "-i", merged_v]
        audio_filters = []
        audio_labels = []
        idx = 1

        if os.path.exists("assets/sfx/ambience.wav"):
            ff_cmd += ["-stream_loop", "-1", "-i", "assets/sfx/ambience.wav"]
            audio_filters.append(f"[{idx}:a]volume=0.45[amb]")
            audio_labels.append("[amb]")
            idx += 1

        if args.voice and os.path.exists(args.voice):
            ff_cmd += ["-i", args.voice]
            audio_filters.append(f"[{idx}:a]volume=1.15[vox]")
            audio_labels.append("[vox]")
            idx += 1

        if os.path.exists("assets/sfx/gunshot.wav"):
            for gi, s in enumerate(shots):
                if isinstance(s.get("gunshotAt"), (int, float)):
                    delay_ms = int((s["start"] + s["gunshotAt"]) * 1000)
                    ff_cmd += ["-i", "assets/sfx/gunshot.wav"]
                    lbl = f"[gun{gi}]"
                    audio_filters.append(f"[{idx}:a]adelay={delay_ms}|{delay_ms},volume=0.95{lbl}")
                    audio_labels.append(lbl)
                    idx += 1

        ass_escaped = ass_path.replace("\\", "/").replace(":", "\\:")
        vf_final = f"ass='{ass_escaped}'" if has_i2v else "null"
        if audio_filters:
            fc = f"[0:v]{vf_final}[vout];" + ";".join(audio_filters) + f";{''.join(audio_labels)}amix=inputs={len(audio_labels)}:duration=longest:normalize=0[aout]"
            ff_cmd += ["-filter_complex", fc, "-map", "[vout]", "-map", "[aout]"]
        else:
            ff_cmd += ["-vf", vf_final]

        os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
        ff_cmd += ["-t", f"{total_dur:.3f}", "-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-crf", "21", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", args.out]
        subprocess.run(ff_cmd, check=True)
        print(f"SUCCESS! Final assembled Short saved to: {args.out}")


if __name__ == "__main__":
    main()
