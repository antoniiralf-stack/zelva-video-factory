#!/usr/bin/env python3
"""
scripts/animate_gemini.py
Animates clean 1080x1920 Zelva start keyframes automatically via the official
Google Gemini API (gemini-omni-1.2-flash Interactions API — the same video
engine behind Google Flow), saves each clip to assets/clips/<shot_id>.mp4,
and validates every output clip with ffprobe.

Requires GEMINI_API_KEY in the environment (configured securely via credential card).
"""
import argparse
import base64
import json
import math
import os
import subprocess
import time
import urllib.request
from google import genai


def download_video_uri(uri: str, api_key: str, out_path: str):
    req = urllib.request.Request(uri, headers={"x-goog-api-key": api_key})
    with urllib.request.urlopen(req, timeout=120) as resp, open(out_path, "wb") as f:
        f.write(resp.read())


def extract_video_from_interaction(interaction, api_key: str, out_path: str) -> bool:
    """Handle both inline base64 video payloads and Gemini Files API URIs."""
    outputs = getattr(interaction, "outputs", None) or []
    for item in outputs:
        itype = getattr(item, "type", None) or (item.get("type") if isinstance(item, dict) else None)
        if itype == "video":
            data = getattr(item, "data", None) or (item.get("data") if isinstance(item, dict) else None)
            uri = getattr(item, "uri", None) or (item.get("uri") if isinstance(item, dict) else None)
            if data:
                raw = base64.b64decode(data) if isinstance(data, str) else data
                with open(out_path, "wb") as f:
                    f.write(raw)
                return True
            if uri:
                download_video_uri(uri, api_key, out_path)
                return True
    return False


def animate_shot(client, api_key: str, shot: dict, keyframes_dir: str, clips_dir: str, resolution: str, model: str):
    shot_id = shot["id"]
    kf_path = os.path.join(keyframes_dir, f"{shot_id}_keyframe.png")
    out_mp4 = os.path.join(clips_dir, f"{shot_id}.mp4")

    if not os.path.exists(kf_path):
        raise FileNotFoundError(f"Missing keyframe: {kf_path}")

    with open(kf_path, "rb") as f:
        img_b64 = base64.b64encode(f.read()).decode("ascii")

    # Gemini Omni 1.2 Flash accepts integer durations from 3s to 15s
    raw_dur = shot["end"] - shot["start"]
    dur_sec = max(3, min(15, int(math.ceil(raw_dur))))
    prompt = shot.get("i2v_prompt") or (
        "Retro 2D cel-shaded comic animation (animated on twos 12fps, bold black ink outlines, "
        "ZelvaStudio aesthetic). Smooth cinematic 2.5D camera motion preserving exact character art. "
        "No 3D glossy morphing, no text."
    )

    print(f"[{shot_id}] Calling {model} ({dur_sec}s @ {resolution} 9:16)...")
    interaction = client.interactions.create(
        model=model,
        input=[
            {"type": "image", "data": img_b64, "mime_type": "image/png"},
            {"type": "text", "text": f"Use the provided image as the exact first frame. {prompt}"},
        ],
        response_format={
            "type": "video",
            "delivery": "uri",
            "duration": f"{dur_sec}s",
            "resolution": resolution,
            "aspect_ratio": "9:16",
        },
        store=True,
        timeout=300,
    )

    # Poll if still running asynchronously
    interaction_id = getattr(interaction, "id", None)
    status = getattr(interaction, "status", "completed")
    while status in ("in_progress", "pending", "running", "queued"):
        time.sleep(5)
        interaction = client.interactions.get(interaction_id)
        status = getattr(interaction, "status", "completed")
        print(f"  [{shot_id}] status={status}")

    if status != "completed":
        raise RuntimeError(f"[{shot_id}] Generation ended with status={status}: {interaction}")

    os.makedirs(clips_dir, exist_ok=True)
    ok = extract_video_from_interaction(interaction, api_key, out_mp4)
    if not ok:
        raise RuntimeError(f"[{shot_id}] Completed but no video output found in response: {interaction}")

    # Verify playable MP4 with ffprobe
    probe = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration,size", "-of", "default=nw=1", out_mp4],
        text=True,
    ).strip().replace("\n", " | ")
    print(f"[{shot_id}] Saved & verified: {out_mp4} ({probe})")
    return interaction_id


def main():
    p = argparse.ArgumentParser(description="Animate Zelva keyframes automatically via Gemini Omni 1.2 Flash API.")
    p.add_argument("--storyboard", default="scenes/test_flow_storyboard.json")
    p.add_argument("--keyframes-dir", default="output/test_flow_i2v")
    p.add_argument("--clips-dir", default="assets/clips")
    p.add_argument("--resolution", default="720p", choices=["360p", "720p", "1080p"])
    p.add_argument("--model", default="gemini-omni-1.2-flash")
    p.add_argument("--only", nargs="*", help="Optional list of shot IDs to animate (default: all)")
    args = p.parse_args()

    api_key = os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY")
    if not api_key:
        raise SystemExit("ERROR: GEMINI_API_KEY is not set in the environment.")

    sb = json.load(open(args.storyboard, encoding="utf-8"))
    client = genai.Client(api_key=api_key)

    shots = sb["shots"]
    if args.only:
        shots = [s for s in shots if s["id"] in args.only]

    ids = {}
    for s in shots:
        ids[s["id"]] = animate_shot(client, api_key, s, args.keyframes_dir, args.clips_dir, args.resolution, args.model)

    print("All requested shots animated! Interaction IDs:", json.dumps(ids, indent=2))


if __name__ == "__main__":
    main()
