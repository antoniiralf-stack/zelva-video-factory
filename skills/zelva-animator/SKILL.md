---
name: zelva-animator
description: Produce viral 9:16 2.5D retro-comic animated Shorts in the exact visual style of Zelva (@ZelvaStudio) using 100% illustrated multi-pose character sheets, bespoke 9:16 keyframe shots, 2.5D depth/3D foreground doors/impact frames, AND a native Gemini / Google Flow (Veo) Image-to-Video (I2V) bridge for full fluid character animation, plus free Edge-TTS voiceover, synced yellow subtitles, procedural SFX, and 1080x1920 MP4 rendering. Use when the user asks to create a Zelva-style animated Short, animate Zelva keyframes with Gemini/Veo, or batch-produce retro 2.5D cartoon Shorts.
---

# Zelva 2.5D Hybrid + Gemini/Veo I2V Video Factory (`zelva-animator` V2)

This skill produces **1080×1920 (9:16) retro-comic animated Shorts** matching `@ZelvaStudio` (e.g. *Why Millions Cheer A Real Killer*).

## Critical Quality Rules (Non-Negotiable)
1. **ZERO primitive vector characters**: NEVER draw human characters with basic Canvas/SVG circles or rectangles. **Every** character must be 100% illustrated in Zelva's hand-inked comic style (bold black outlines, interior cross-hatching, rosy-pink `#E97A92` skin, plum `#9B3B54` shadows, flat 2-tone cel shading, warm orange `#FF9F43` rim light).
2. **NO flat cardboard motion**: Never slide a single static PNG across a flat background for 3+ seconds. Always combine:
   - **2×2 Multi-Pose Illustrated Action Sheets** (`scripts/slice_pose_sheet.py`) so characters physically switch poses/expressions on beats (`idle -> talk -> draw -> recoil`) with anticipation/overshoot pop.
   - **True 2.5D Depth Layers** (`foreground: "saloon_doors" | "porch_frame" | "saloon_frame"`) moving 2.3x faster in foreground blur.
   - **Action Juice**: handheld camera drift, whip-zoom cuts (`transitionOut: "whipZoom"`), 2-frame B&W impact flash, radial comic speed lines, muzzle flash, and cel-shaded gunsmoke.
   - **Gemini / Google Flow (Veo) Image-to-Video Bridge** (`scripts/export_i2v_pack.mjs` + `scripts/assemble_i2v.py`) whenever full fluid character animation (galloping horses, walking, collapsing, head turns, crowd cheering) is required for 100% exact Zelva motion.

## Workspace Location
`/home/antigravity/zelva-video-factory/`

---

## Step-by-Step Production Workflow

### Step 1 — Write a Viral 4-Step Script (60–90 s)
1. **Hook (0–12%)**: Drop straight into the brutal/paradoxical incident in 2 seconds.
2. **Motive & Training (12–35%)**: Reveal why + show obsessive transformation.
3. **Escalation with Counter (35–83%)**: Sequential encounters with explicit count (*"Five down, one left"*), cutting every 1.5–3 seconds.
4. **Ironic Twist Payoff (83–100%)**: Flip into the real-world irony that resolves the title.

### Step 2 — Generate Free Voiceover & Pause-Aware Timestamps
```bash
cd /home/antigravity/zelva-video-factory
python3 scripts/generate_voice.py \
  --text "<SCRIPT>" \
  --voice es-MX-JorgeNeural \
  --rate "+4%" \
  --out-audio output/<slug>_voice.mp3 \
  --out-json output/<slug>_timestamps.json
```

### Step 3 — Generate 100% Illustrated Zelva Assets (2×2 Pose Sheets + Bespoke Climax Shots)
Maximize consistency and quota efficiency using **2×2 Pose Sheets** on `#00FF00` (4 distinct action poses per character in 1 image call):
1. Generate 2×2 character sheet on flat `#00FF00` using Zelva style cues (`style_bible.json`), then slice & chroma-key:
   ```bash
   python3 scripts/slice_pose_sheet.py assets/characters/<char>_sheet_raw.jpg \
     --out-dir assets/characters \
     --names <char>_idle <char>_talk <char>_action <char>_recoil
   ```
2. Generate painterly 9:16 backgrounds (NO characters, NO text) + bespoke 9:16 hero climax frames (e.g., foreshortened POV gun barrel / dramatic close-up) for signature Zelva shots.

### Step 4 — Author Declarative Storyboard JSON (`scenes/<slug>_storyboard.json`)
- Include `"poses": [{ "at": 0.0, "asset": "..." }, { "at": 1.1, "asset": "...", "popBoost": 0.1 }]` on every character shot.
- Include `"foreground"` (`"saloon_doors"`, `"porch_frame"`, `"saloon_frame"`) and `"transitionOut": "whipZoom"` for cinematic 2.5D depth.
- Include `"fullScene": true` for bespoke 9:16 climax frames.
- Include `"i2v_prompt"` on every shot (specifying `"Retro 2D cel-shaded comic animation, animated on twos 12fps, bold black ink outlines, ZelvaStudio style, no 3D glossy morphing"`).
- Copy `"subtitles"` directly from `output/<slug>_timestamps.json`.

### Step 5 — Choose Output Mode (2.5D Local Render OR Gemini/Flow Full Fluid I2V)

#### Mode A — Fast 100% Local 2.5D Multi-Pose Render (Immediate)
```bash
cd /home/antigravity/zelva-video-factory
python3 scripts/generate_sfx.py
node scripts/render.mjs \
  --storyboard scenes/<slug>_storyboard.json \
  --voice output/<slug>_voice.mp3 \
  --out output/<slug>_25d.mp4 \
  --fps 30
```

#### Mode B — Full Exact Zelva Fluid Animation via Gemini / Google Flow (Veo) I2V
1. Export clean 1080×1920 Start Keyframes (without subtitles) + tailored Gemini/Flow motion prompts:
   ```bash
   node scripts/export_i2v_pack.mjs \
     --storyboard scenes/<slug>_storyboard.json \
     --out-dir output/<slug>_i2v_pack
   ```
2. Upload each keyframe from `output/<slug>_i2v_pack/` into **Gemini / Google Flow (Veo)** with its prompt from `gemini_flow_prompts.md`. Save downloaded `.mp4` clips to `assets/clips/<shot_id>.mp4`.
3. Assemble automatically (time-remaps every clip to voiceover beats, falls back seamlessly to 2.5D render for any un-animated shot, burns Zelva yellow `#F6C927` pop-in subtitles, adds film grain, mixes narration + SFX):
   ```bash
   python3 scripts/assemble_i2v.py \
     --storyboard scenes/<slug>_storyboard.json \
     --clips-dir assets/clips \
     --fallback-video output/<slug>_25d.mp4 \
     --voice output/<slug>_voice.mp3 \
     --out output/<slug>_final_i2v.mp4
   ```

### Step 6 — Visual QA
Always extract a 6-frame verification strip from the final `.mp4` with `ffmpeg` and inspect every shot visually before delivering to the user.
