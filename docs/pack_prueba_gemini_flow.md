# Pack de Prueba Completo: Flujo Zelva + Gemini / Google Flow (Veo)

Este es tu pack real de prueba (**6 planos · 18.8 segundos**) ya sincronizado al milisegundo con la narración generada en español (`es-MX-JorgeNeural`) y listo para animar en **Gemini / Google Flow (Veo)** y ensamblar automáticamente en 1 comando.

### Guion sincronizado (ya locutado y con timestamps)
> *"Seis hombres le arrebataron todo al anochecer. Cinco ya estaban bajo tierra. Solo quedaba uno. Años después, el chico cruza las puertas del salón. El asesino sonríe, demasiado tarde. Cinco disparos. Y el chico sigue en pie."*

### Cómo probar el flujo en 3 pasos
1. **Descarga cada Keyframe limpio (`1080×1920`)** de abajo (clic derecho → guardar imagen, o desde `zelva-video-factory/output/test_flow_i2v/`).
2. **Anímalo en Gemini / Google Flow (Veo)** subiendo la imagen como *Start Frame* y pegando su **Prompt de cámara Zelva** exacto.
3. **Sube aquí en el chat los clips `.mp4` que te genere Gemini/Flow** (incluso si empiezas probando con 2 o 3 planos) y yo ejecuto `scripts/assemble_i2v.py` para recortarlos al ritmo exacto de la voz, mezclar el ambiente + disparo sincronizado en *"Cinco disparos"*, agregar grano fílmico y quemar los subtítulos amarillos exactos de Zelva (`#F6C927`).

---

## Plano 1 — `shot_01_dusk_hook` (`0.00 s → 3.20 s` · 3.2 s)
- **Preset Zelva**: `Z_AXIS_CHARGE` *(Gancho en Eje Z hacia la lente)*
- **Voz**: *"Seis hombres le arrebataron todo al anochecer."*

![Plano 1 — Al anochecer](../output/test_flow_i2v/shot_01_dusk_hook_keyframe.png)

```text
Retro 2D cel-shaded comic animation (animated on twos 12fps, bold black ink outlines, rosy-pink skin, flat 2-tone shading, ZelvaStudio style). Low-angle backward tracking dolly retreating as the hulking outlaw boss steps forward on the dark wooden ranch porch at sunset dusk. Warm orange horizon dust blows past the lens, his heavy black trenchcoat billows in the wind, eyes narrowing with a cold cruel smirk. Keep exact character design and colors from the start image. No 3D glossy morphing, no text.
```

---

## Plano 2 — `shot_02_five_down` (`3.20 s → 5.75 s` · 2.55 s)
- **Preset Zelva**: `ORBIT_3D_HERO` *(Órbita heroica 30° en pradera)*
- **Voz**: *"Cinco ya estaban bajo tierra."*

![Plano 2 — Cinco bajo tierra](../output/test_flow_i2v/shot_02_five_down_keyframe.png)

```text
Retro 2D cel-shaded comic animation (animated on twos 12fps, bold black ink outlines, ZelvaStudio aesthetic). Smooth 30-degree low-angle orbital push-in curving around the lean blonde young cowboy gunslinger standing motionless in the dusk prairie. His golden hair and black bandana flutter gently in the desert wind, icy blue eyes staring dead ahead without blinking. Warm sunset rim light glows along his hat brim. No 3D glossy look, no text.
```

---

## Plano 3 — `shot_03_one_left_ecu` (`5.75 s → 7.65 s` · 1.90 s)
- **Preset Zelva**: `SCALE_SHOCK_ECU` *(Choque de escala a Primerísimo Primer Plano)*
- **Voz**: *"Solo quedaba uno."*

![Plano 3 — Solo quedaba uno](../output/test_flow_i2v/shot_03_one_left_ecu_keyframe.png)

```text
Retro 2D cel-shaded comic animation (animated on twos 12fps, bold black ink outlines, ZelvaStudio style). Oppressive extreme close-up filling 90% of the vertical frame on the scarred hulking outlaw boss inside a dark candlelit saloon. Sharp micro-zoom punch-in onto his rosy-pink scarred face as his smug grin widens slightly and golden chandelier light flickers across his brow. No 3D glossy morphing, no text.
```

---

## Plano 4 — `shot_04_saloon_portal` (`7.65 s → 11.55 s` · 3.90 s)
- **Preset Zelva**: `PORTAL_DOLLY_THROUGH` *(Entrada por puertas batientes a interior 1-punto de fuga)*
- **Voz**: *"Años después, el chico cruza las puertas del salón."*

![Plano 4 — Cruza las puertas del salón](../output/test_flow_i2v/shot_04_saloon_portal_keyframe.png)

```text
Retro 2D cel-shaded comic animation (animated on twos 12fps, bold black ink outlines, ZelvaStudio style). Dynamic dolly-in moving forward through swinging wooden saloon doors into a symmetrical one-point perspective dark indigo saloon illuminated by a glowing golden chandelier. The lean blonde cowboy steps boldly into the warm light cone, turning his head sharply with a fierce determined stare as dust motes swirl around him. No 3D glossy morphing, no text.
```

---

## Plano 5 — `shot_05_smile_too_late` (`11.55 s → 14.75 s` · 3.20 s)
- **Preset Zelva**: `LEONE_HOLSTER_DEPTH` *(Profundidad Sergio Leone: desenfunde nítido frente a rival desenfocado)*
- **Voz**: *"El asesino sonríe, demasiado tarde."*

![Plano 5 — Desenfunde en primer plano](../output/test_flow_i2v/shot_05_smile_too_late_keyframe.png)

```text
Retro 2D cel-shaded comic animation (animated on twos 12fps, bold black ink outlines, ZelvaStudio style). Sergio Leone spaghetti-western depth shot inside the candlelit saloon: in razor-sharp foreground on the right, the furious blonde cowboy snarls and whips his steel revolver upward with both hands, while the hulking outlaw boss stands softly blurred in the dark background behind him, his smile freezing into shock. Rapid tense push-in. No 3D glossy look, no text.
```

---

## Plano 6 — `shot_06_five_shots_climax` (`14.75 s → 18.80 s` · 4.05 s)
- **Preset Zelva**: `POV_GUNSHOT_SMOKE` *(Cañón a cámara + disparo + humo cel-shaded)*
- **Voz**: *"Cinco disparos. Y el chico sigue en pie."*

![Plano 6 — Clímax POV](../output/test_flow_i2v/shot_06_five_shots_climax_keyframe.png)

```text
Retro 2D cel-shaded comic animation (animated on twos 12fps, bold black ink outlines, ZelvaStudio style). Extreme dramatic POV close-up looking straight down the soft-focused steel revolver barrel aimed directly at the lens inside the candlelit saloon. The furious blonde cowboy fires rapid shots: explosive orange muzzle flash illuminates his hat and face, violent recoil shakes his hands and shoulders, and thick stylized cel-shaded white gunsmoke curls upward across the frame as he remains standing cold and unshaken. No 3D glossy morphing, no text.
```
