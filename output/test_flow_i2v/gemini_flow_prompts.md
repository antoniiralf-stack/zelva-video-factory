# Pack Image-to-Video (Gemini / Google Flow · Veo) — Prueba Completa — El Último Salón (6 Planos Zelva + Gemini/Veo I2V)

Sube cada **Keyframe PNG** a **Google Flow / Gemini (Veo)** y pega su prompt exacto de movimiento. Guarda los `.mp4` descargados en `assets/clips/<shot_id>.mp4` y ejecuta:

```bash
python3 scripts/assemble_i2v.py --storyboard scenes/test_flow_storyboard.json --voice output/demo_voice.mp3 --out output/final_i2v_short.mp4
```

## 1. Gancho Eje Z — Al anochecer (`shot_01_dusk_hook` · 3.20s)
- **Keyframe inicial**: `output/test_flow_i2v/shot_01_dusk_hook_keyframe.png`
- **Guardar clip animado en**: `assets/clips/shot_01_dusk_hook.mp4`
- **Prompt para Gemini / Google Flow (Veo)**:
```text
Retro 2D cel-shaded comic animation (animated on twos 12fps, bold black ink outlines, rosy-pink skin, flat 2-tone shading, ZelvaStudio style). Low-angle backward tracking dolly retreating as the hulking outlaw boss steps forward on the dark wooden ranch porch at sunset dusk. Warm orange horizon dust blows past the lens, his heavy black trenchcoat billows in the wind, eyes narrowing with a cold cruel smirk. Keep exact character design and colors from the start image. No 3D glossy morphing, no text.
```

## 2. Mirada Helada — Cinco bajo tierra (`shot_02_five_down` · 2.55s)
- **Keyframe inicial**: `output/test_flow_i2v/shot_02_five_down_keyframe.png`
- **Guardar clip animado en**: `assets/clips/shot_02_five_down.mp4`
- **Prompt para Gemini / Google Flow (Veo)**:
```text
Retro 2D cel-shaded comic animation (animated on twos 12fps, bold black ink outlines, ZelvaStudio aesthetic). Smooth 30-degree low-angle orbital push-in curving around the lean blonde young cowboy gunslinger standing motionless in the dusk prairie. His golden hair and black bandana flutter gently in the desert wind, icy blue eyes staring dead ahead without blinking. Warm sunset rim light glows along his hat brim. No 3D glossy look, no text.
```

## 3. Choque de Escala (ECU) — Solo quedaba uno (`shot_03_one_left_ecu` · 1.90s)
- **Keyframe inicial**: `output/test_flow_i2v/shot_03_one_left_ecu_keyframe.png`
- **Guardar clip animado en**: `assets/clips/shot_03_one_left_ecu.mp4`
- **Prompt para Gemini / Google Flow (Veo)**:
```text
Retro 2D cel-shaded comic animation (animated on twos 12fps, bold black ink outlines, ZelvaStudio style). Oppressive extreme close-up filling 90% of the vertical frame on the scarred hulking outlaw boss inside a dark candlelit saloon. Sharp micro-zoom punch-in onto his rosy-pink scarred face as his smug grin widens slightly and golden chandelier light flickers across his brow. No 3D glossy morphing, no text.
```

## 4. Entrada 3D — Cruza las puertas del salón (`shot_04_saloon_portal` · 3.90s)
- **Keyframe inicial**: `output/test_flow_i2v/shot_04_saloon_portal_keyframe.png`
- **Guardar clip animado en**: `assets/clips/shot_04_saloon_portal.mp4`
- **Prompt para Gemini / Google Flow (Veo)**:
```text
Retro 2D cel-shaded comic animation (animated on twos 12fps, bold black ink outlines, ZelvaStudio style). Dynamic dolly-in moving forward through swinging wooden saloon doors into a symmetrical one-point perspective dark indigo saloon illuminated by a glowing golden chandelier. The lean blonde cowboy steps boldly into the warm light cone, turning his head sharply with a fierce determined stare as dust motes swirl around him. No 3D glossy morphing, no text.
```

## 5. Tensión Western — Desenfunde en primer plano (`shot_05_smile_too_late` · 3.20s)
- **Keyframe inicial**: `output/test_flow_i2v/shot_05_smile_too_late_keyframe.png`
- **Guardar clip animado en**: `assets/clips/shot_05_smile_too_late.mp4`
- **Prompt para Gemini / Google Flow (Veo)**:
```text
Retro 2D cel-shaded comic animation (animated on twos 12fps, bold black ink outlines, ZelvaStudio style). Sergio Leone spaghetti-western depth shot inside the candlelit saloon: in razor-sharp foreground on the right, the furious blonde cowboy snarls and whips his steel revolver upward with both hands, while the hulking outlaw boss stands softly blurred in the dark background behind him, his smile freezing into shock. Rapid tense push-in. No 3D glossy look, no text.
```

## 6. Clímax POV — Cinco disparos + Humo (`shot_06_five_shots_climax` · 4.05s)
- **Keyframe inicial**: `output/test_flow_i2v/shot_06_five_shots_climax_keyframe.png`
- **Guardar clip animado en**: `assets/clips/shot_06_five_shots_climax.mp4`
- **Prompt para Gemini / Google Flow (Veo)**:
```text
Retro 2D cel-shaded comic animation (animated on twos 12fps, bold black ink outlines, ZelvaStudio style). Extreme dramatic POV close-up looking straight down the soft-focused steel revolver barrel aimed directly at the lens inside the candlelit saloon. The furious blonde cowboy fires rapid shots: explosive orange muzzle flash illuminates his hat and face, violent recoil shakes his hands and shoulders, and thick stylized cel-shaded white gunsmoke curls upward across the frame as he remains standing cold and unshaken. No 3D glossy morphing, no text.
```
