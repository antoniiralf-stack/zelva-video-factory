# Zelva 2.5D Video Factory (Antigravity Desktop + Google Flow / Veo I2V)

Fábrica automatizada de Shorts verticales **1080×1920 (9:16)** estilo **`@ZelvaStudio`** (*"Why Millions Cheer A Real Killer"*). Incluye:
- **Biblia de Estilo y 10 Presets de Cámara reales de Zelva** ([style_bible.json](style_bible.json) y [docs/analisis_camara_zelva.md](docs/analisis_camara_zelva.md)).
- **Motor 2.5D multipose 100% ilustrado** (`engine/` + `render_stage.html` + `studio_preview.html`).
- **Puente nativo para Google Flow / Gemini (Veo / Omni Flash)** (`scripts/export_i2v_pack.mjs`, `scripts/assemble_i2v.py`, `scripts/animate_gemini.py`).
- **Pack de prueba listo (6 planos · 18.8 s)** con voz ya locutada (`output/test_flow_voice.mp3`) y **6 keyframes limpios `1080×1920`** (`output/test_flow_i2v/`).
- **Skill de workspace lista**: `.agent/skills/zelva-animator/SKILL.md` (detectada automáticamente al abrir esta carpeta en **Google Antigravity Desktop**).

---

## Instalación Rápida en tu Computadora (Windows / Mac / Linux)

### 1. Clona el repositorio y ábrelo en Google Antigravity Desktop
```bash
git clone https://github.com/antoniiralf-stack/zelva-video-factory.git
cd zelva-video-factory
```
Abre la carpeta `zelva-video-factory` en **Google Antigravity Desktop**.

### 2. Instala dependencias una sola vez
Asegúrate de tener instalados **Node.js 18+**, **Python 3.10+**, **Google Chrome** y **FFmpeg** (`winget install Gyan.FFmpeg` en Windows / `brew install ffmpeg` en Mac / `sudo apt install ffmpeg` en Linux).

```bash
npm install
pip install -r requirements.txt
```

### 3. Usa tu sesión de Google Flow desde Antigravity Desktop
1. Abre **Google Flow** (`labs.google/fx/tools/flow`) en el navegador integrado de Antigravity Desktop e **inicia sesión manualmente** con tu cuenta de Google.
2. En el chat de **Antigravity Desktop**, envíale exactamente esta instrucción:

> *«Usa la skill `zelva-animator`. Abre `output/test_flow_i2v/gemini_flow_prompts.md`: sube cada uno de los 6 keyframes limpios `1080×1920` de `output/test_flow_i2v/` a Google Flow (9:16) usando su prompt exacto de cámara, descarga los 6 clips `.mp4` generados y guárdalos en `assets/clips/<shot_id>.mp4`. Revisa cada clip cuadro por cuadro para confirmar que la cámara y el arte mantengan el estilo Zelva, y al terminar ejecuta:*
> `python3 scripts/assemble_i2v.py --storyboard scenes/test_flow_storyboard.json --voice output/test_flow_voice.mp3 --out output/short_final_zelva.mp4`»

---

## Comandos Útiles del Pipeline

```bash
# 1. Recortar hoja 2x2 de personaje sobre fondo verde #00FF00 en 4 PNGs transparentes
python3 scripts/slice_pose_sheet.py assets/characters/mi_sheet_raw.jpg \
  --out-dir assets/characters --names p_idle p_talk p_draw p_recoil

# 2. Generar narración neuronal gratuita + timestamps palabra a palabra
python3 scripts/generate_voice.py \
  --text "Tu guion viral aquí..." \
  --voice es-MX-JorgeNeural --rate "+4%" \
  --out-audio output/mi_voz.mp3 --out-json output/mi_timestamps.json

# 3. Exportar keyframes limpios 1080x1920 + prompts de cámara para Google Flow / Gemini
node scripts/export_i2v_pack.mjs \
  --storyboard scenes/test_flow_storyboard.json \
  --out-dir output/test_flow_i2v

# 4. Ensamblar los clips .mp4 de Google Flow con voz, SFX y subtítulos amarillos Zelva (#F6C927)
python3 scripts/assemble_i2v.py \
  --storyboard scenes/test_flow_storyboard.json \
  --clips-dir assets/clips \
  --voice output/test_flow_voice.mp3 \
  --out output/short_final_zelva.mp4

# 5. (Opcional) Animar automáticamente vía Gemini API si configuras GEMINI_API_KEY
python3 scripts/animate_gemini.py --storyboard scenes/test_flow_storyboard.json --resolution 720p
```

## Documentación Incluida
- [docs/guia_animacion_codigo_zelva.md](docs/guia_animacion_codigo_zelva.md) — Método completo de LABS + arquitectura de la fábrica.
- [docs/analisis_camara_zelva.md](docs/analisis_camara_zelva.md) — Análisis cuadro por cuadro de 3 Shorts de `@ZelvaStudio` + 10 presets de cámara.
- [docs/pack_prueba_gemini_flow.md](docs/pack_prueba_gemini_flow.md) — Los 6 keyframes y prompts listos para probar el flujo completo.
