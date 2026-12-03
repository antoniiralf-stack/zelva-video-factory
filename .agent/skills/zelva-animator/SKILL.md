---
name: zelva-animator
description: Produce viral 9:16 2.5D retro-comic animated Shorts in the exact visual style of Zelva (@ZelvaStudio) using 100% illustrated multi-pose character sheets, bespoke 9:16 keyframe shots, Zelva's 10 real camera presets, and Google Flow / Gemini (Veo / Omni Flash) Image-to-Video (I2V) animation, plus free Edge-TTS voiceover, synced yellow subtitles, procedural SFX, and 1080x1920 MP4 assembly.
---

# Zelva 2.5D + Google Flow / Gemini I2V Video Factory (`zelva-animator`)

This workspace skill automates production of **1080×1920 (9:16) retro-comic animated Shorts** modeled on `@ZelvaStudio`.

## Non-Negotiable Quality Rules
1. **100% Illustrated Zelva Art**: Never draw characters with crude primitive shapes. Every character must follow `style_bible.json` (bold black hand-inked outlines, interior cross-hatching, rosy-pink `#E97A92` skin, plum `#9B3B54` shadows, flat 2-tone cel shading, warm orange `#FF9F43` rim light).
2. **Zelva Camera Grammar** (see `docs/analisis_camara_zelva.md`):
   - Open `0:00–0:03` with Z-axis motion straight toward/through the lens (`Z_AXIS_CHARGE`).
   - Alternate Extreme Wide <-> Extreme Close-Up (`SCALE_SHOCK_ECU`) — never chain flat medium shots.
   - Use foreground occlusion (`PORTAL_DOLLY_THROUGH`, `RACK_FOCUS_BARREL`, `LEONE_HOLSTER_DEPTH`), 90° crane breaks (`OVERHEAD_CRANE_90`), and object-fill graphic match-cuts (`OBJECT_FILL_MATCH_ZOOM`).
   - Average cut length: **1.5–3.2 s** (`0.7–1.2 s` on gunfights/action).

## Step-by-Step Workflow (Local Antigravity Desktop + Google Flow)

### 1. Script & Free Voiceover with Word Timestamps
Write a viral 4-step script (Hook -> Motive/Training -> Escalation with Counter -> Ironic Payoff), then generate narration:
```bash
python3 scripts/generate_voice.py \
  --text "<SCRIPT>" \
  --voice es-MX-JorgeNeural --rate "+4%" \
  --out-audio output/<slug>_voice.mp3 \
  --out-json output/<slug>_timestamps.json
```

### 2. Illustrated Assets & Clean Keyframes (`1080×1920`)
- Generate 2×2 character pose sheets on `#00FF00` and slice with `scripts/slice_pose_sheet.py`, plus 9:16 painterly backgrounds and bespoke POV climax shots.
- Build `scenes/<slug>_storyboard.json` synced to `output/<slug>_timestamps.json`, including `i2v_prompt` using Zelva's 10 camera presets.
- Export clean subtitle-free Start Keyframes + prompt sheet:
  ```bash
  node scripts/export_i2v_pack.mjs \
    --storyboard scenes/<slug>_storyboard.json \
    --out-dir output/<slug>_i2v
  ```

### 3. Animate Keyframes in Google Flow (Browser) or Gemini API
- **Google Flow (Desktop Browser)**: With the user logged into Google Flow (`labs.google/fx/tools/flow`), upload each `<shot_id>_keyframe.png` from `output/<slug>_i2v/` as Start Frame (9:16), paste its exact `i2v_prompt`, generate, visually inspect the clip, and save it to `assets/clips/<shot_id>.mp4`.
- **Gemini API (Optional)**: Run `python3 scripts/animate_gemini.py --storyboard scenes/<slug>_storyboard.json --keyframes-dir output/<slug>_i2v --resolution 720p`.

### 4. Assemble Broadcast-Ready `1080×1920` Short
Ensure procedural SFX exist (`python3 scripts/generate_sfx.py`), then run:
```bash
python3 scripts/assemble_i2v.py \
  --storyboard scenes/<slug>_storyboard.json \
  --clips-dir assets/clips \
  --voice output/<slug>_voice.mp3 \
  --out output/<slug>_final.mp4
```
Verify the rendered MP4 visually by extracting a verification contact sheet with `ffmpeg` before finishing.
