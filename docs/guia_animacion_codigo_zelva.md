# Guía Completa: Copiar Videos Animados con Código (Método Antigravity + Ingeniería Inversa de Zelva)

Esta guía combina:
1. **El método completo del video de LABS** (*"Esqueça CLAUDE… Essa IA Cria Qualquer ESTILO de VÍDEO (GRÁTIS)"* — `tmgwfcIcD0w`) para clonar cualquier estilo de animación usando **Google Antigravity** y código a costo \$0.
2. **La ingeniería inversa cuadro por cuadro del Short de Zelva (`@ZelvaStudio`)** (*"Why Millions Cheer A Real Killer 🤔"* — `TeyquR714aM`, 106 s) con todas sus reglas visuales, narrativas, de cámara y subtítulos.
3. **La arquitectura técnica y los prompts exactos** para replicar el estilo de Zelva con código.

---

## 1. Análisis del Video de LABS (`tmgwfcIcD0w`): El Método Paso a Paso

El creador (`@canal-labs`) demuestra que no hace falta pagar planes caros de Claude, ChatGPT ni créditos de generadores de video (como Higgsfield) para producir Shorts animados virales. Su sistema usa **Google Antigravity** (aprovechando los modelos Gemini integrados que compiten *pau a pau* con Claude) para convertir un estilo de referencia en una **fábrica de videos por código** reutilizable mediante una **Skill**.

```mermaid
flowchart LR
    A["1. Video referencia<br/>(ej. Zelva)"] --> B["2. Extraer keyframes<br/>(FFmpeg)"]
    B --> C["3. Ingeniería inversa<br/>en Antigravity"]
    C --> D["4. Kit visual en código<br/>(Personajes + 20 expresiones)"]
    D --> E["5. Curvas de movimiento<br/>(Easing + Cámara 2.5D)"]
    E --> F["6. Visor Studio local<br/>(Ajuste interactivo)"]
    F --> G["7. Guardar como SKILL<br/>reutilizable"]
    G --> H["8. Guion 4 pasos + TTS<br/>+ Render MP4 en lote"]
```

### Los 6 pilares del flujo que enseña en el video

1. **Extracción inteligente de frames (no pasar el video crudo)**
   - Descarga un video viral del canal objetivo (en su demo usa *Ricks Clips*, aunque en la miniatura muestra personajes estilo *Zelva*).
   - Divide el video en fotogramas y selecciona solo los **keyframes representativos** (las columnas resaltadas en su grilla): distintos ángulos de cámara, personajes, fondos, expresiones y transiciones. Esto evita saturar la ventana de contexto de la IA con frames repetidos.

2. **Análisis en 3 capas independientes**
   - Antes de escribir una sola escena, obliga al agente a diseccionar el estilo en tres capas:
     - **Visual**: proporciones, grosor de línea, paleta de color, sombreado y fondos.
     - **Animación y cámara**: tipo de movimiento, ritmo de cortes, transiciones y encuadres.
     - **Narrativa**: gancho, estructura de historia y subtítulos.

3. **Construcción del Design System / Kit de Assets primero**
   - El error más común al generar videos con código es pedir *"hazme un video de 60 segundos"* desde cero. LABS hace exactamente lo contrario: primero genera y valida **3 entregables de prueba**:
     1. **Hoja de alineación de personajes (*Lineup / Turnaround Sheet*)**: varios personajes lado a lado para verificar consistencia de estilo.
     2. **Matriz de expresiones faciales (~20 expresiones)**: una grilla completa (neutro, feliz, enojado, asustado, llorando, sorprendido, gritando, hablando, guiño, etc.) que luego el código invoca por nombre.
     3. **Escena vertical 9:16 de prueba**: un solo plano completo con personaje, escenario e iluminación para aprobar el look antes de animar.

4. **El secreto anti-robótico: "Gráficos de Movimiento" (Curvas de Easing)**
   - En la descripción enlaza un recurso de **Gráficos de Movimiento** (curvas Bézier / físicas de aceleración).
   - Explica que las animaciones hechas por IA se ven "baratas" cuando usan interpolación lineal. Para igualar un canal profesional, itera específicamente sobre **4 ejes**:
     - **Movimento**: curvas *cubic-bezier* / *spring*, anticipación, *overshoot* y desaceleración suave.
     - **Expressões**: cambios instantáneos o suaves entre la biblioteca de caras sincronizados con la emoción del guion.
     - **Movimento de câmera**: *push-in*, *pan*, paralaje entre capas, *camera shake* en impactos.
     - **Ritmo**: cortes secos al ritmo de la narración.
   - **Visor local ("Animation Studio")**: hace que Antigravity cree una interfaz web local donde ve al personaje animado a la izquierda, la **curva de movimiento** editable a la derecha y una pestaña con toda la **galería de 20+ expresiones**.

5. **Empaquetar todo como una `SKILL` reutilizable**
   - Una vez aprobado el estilo, la biblioteca de expresiones, las curvas y el exportador a `.mp4`, le pide a Antigravity que guarde **todo el flujo como una Skill** (`SKILL.md` + código base).
   - A partir de ese momento, para hacer un video nuevo solo invoca la Skill y le entrega una idea o guion, pudiendo generar varios Shorts en serie.

6. **Fórmula viral de guion (4 pasos) + Sincronización con voz**
   - Muestra una estructura de **60 a 90 segundos** pensada para máxima retención (basada en historias reales con un giro inesperado):
     1. **`!` Gancho inmediato**: empezar en plena acción o paradoja en los primeros 2 segundos.
     2. **Regla clara / progresión**: establecer un objetivo o conteo fácil de seguir.
     3. **El problema / tensión crece**: escalar obstáculos cada pocos segundos.
     4. **Clímax + giro final**: resolución que da sentido al título/gancho.
   - Genera la narración (TTS), analiza los tiempos del audio (*waveform* / *timestamps*) y sincroniza escenas, expresiones y subtítulos directamente a la pista de voz.

---

## 2. Ingeniería Inversa de Zelva (`TeyquR714aM` — *"Why Millions Cheer A Real Killer 🤔"*)

Tras analizar el video de 106 segundos cuadro por cuadro (miniatura HD + 108 frames del storyboard completo), esta es la **"Biblia de Estilo" exacta de `@ZelvaStudio`**:

### A. Dirección de Arte y Paleta de Color ("Retro 2.5D Comic / Adult Swim")

| Elemento | Regla Exacta en Zelva (`TeyquR714aM`) | Valores / Parámetros Técnicos |
| :--- | :--- | :--- |
| **Lineart (Trazos)** | Contorno negro firme con grosor variable + líneas finas de detalle interno (arrugas, pliegues de camisa, sombreado tipo cómic franco-belga/cómic indie). | Contorno exterior `2.5px–3.5px` (`#0E0E12`), detalles internos `1px–1.5px`. |
| **Color de piel (Firma visual)** | Tonos **rosados / salmón / coral saturado** (muy distintivo del canal) con mejillas ruborizadas y sombras en ciruela/vino. | Base `#E97A92` / `#F194A5`, rubor `#D94E6A`, sombra `#9B3B54`. |
| **Diseño de personajes** | **Contraste fuerte de siluetas**: villanos y secundarios hiper-caricaturescos (hombros enormes cuadrados, cabezas diminutas, torsos barril, narices grandes); protagonista más estilizado, rubio despeinado (`#E7C547`), que evoluciona en 4 edades (niño -> joven -> adulto -> mascota cabezona). | Proporciones exageradas (villanos 1:2 ancho-alto; protagonista 1:6 más anguloso). |
| **Sombreado de personajes** | **Cel-shading plano** (2 niveles: base + sombra dura) + **rim light** (borde iluminado naranja/azul según el foco de la escena). | Sin degradados plásticos tipo 3D barato; sombras con bordes nítidos. |
| **Fondos (2.5D Pictórico)** | A diferencia de los personajes con línea negra, los fondos tienen **menos contorno y más atmósfera pictórica**, con capas separadas de profundidad (cielo degradado, montañas, edificios/saloon, primer plano desenfocado). | Contraste cromático constante **cálido vs. frío**: interiores/lámparas/sol naranja (`#FF9F43`, `#F6C26B`) contra noches azul índigo (`#182138`, `#28375E`) o atardeceres durazno-violeta (`#F2998D` -> `#6A73B8`). |
| **Post-procesado** | Iluminación volumétrica (haces de luz de lámparas, puertas y reflectores de estadio), *bloom* cálido, humo de pólvora orgánico, partículas de polvo y ligero grano de cine. | Grano `3%–5%`, *vignette* sutil, *glow* aditivo en luces y disparos (*muzzle flash*). |

### B. Lenguaje Cinematográfico y Animación 2.5D

Zelva **no** anima 24 dibujos nuevos por segundo en todo el video; su look cinematográfico viene de combinar **ilustraciones/rigs con planos de cine y cámara 2.5D**:

- **Ritmo de cortes**: cambio de plano cada **1.5 a 3 segundos** (más de 40 planos distintos en 106 s).
- **Variedad extrema de encuadres**:
  - Contrapicado dramático (los 6 jinetes negros cabalgando hacia cámara).
  - *Rack focus* / primer plano extremo (el niño apuntando directamente a la lente con el cañón del revólver desenfocado en primer plano).
  - Plano cenital / *top-down* (el funeral visto desde arriba con sombras largas en el césped).
  - *POV* / sobre el hombro (el protagonista entrando al saloon y disparando a los 3 hombres).
- **Transición creativa de marca**: en el paso del viejo oeste al estadio moderno, la cámara hace **zoom extremo hacia la tela a cuadros azul/blanco del traje del hombre** hasta llenar la pantalla y hacer un corte limpio hacia la mascota en el estadio.
- **Animación inteligente (Cutout + Pose Swaps)**:
  - Respiración sutil, movimiento de ojos/cejas/boca por intercambio de sprites (*pose-to-pose* en 12 fps, "animación en doses" para sensación retro).
  - Partículas procedimentales por código: humo saliendo del cañón, polvo levantado por caballos, chispas/destello de disparo + *camera shake* breve (120 ms).
  - Movimiento continuo de cámara (*slow push-in*, *pan* lateral con paralaje entre 3 capas: fondo, plano medio y primer plano).

### C. Subtítulos Exactos de Zelva

- **Posición**: tercio inferior centrado (~72% desde arriba, zona segura de Shorts).
- **Tipografía**: Sans-serif **Bold / Semi-Condensed** (ej. `Montserrat ExtraBold`, `Barlow Condensed Bold` o `Impact`/`Oswald` limpia).
- **Color**: Amarillo cálido/dorado (`#F6C927`) con trazo negro fino (`2px–3px`) y sombra suave.
- **Formato**: Frases ultracortas de **2 a 4 palabras** sincronizadas palabra por palabra (ej.: `"Six men ride up"`, `"a man dead."`, `"Too slow."`, `"Kid shoots first."`, `"Five down,"`, `"one left."`).

### D. Estructura Narrativa de `TeyquR714aM` (Plantilla Replicable)

1. **0:00–0:12 (Gancho en frío)**: Incidente traumático en la primera frase (*"Six men ride up... shoot a man dead. His eight-year-old son watches it happen."*).
2. **0:12–0:35 (Motivación + Transformación)**: Por qué ocurrió + entrenamiento obsesivo + prueba de habilidad (*"He outshoots every soldier... calls him Pistol Pete"*).
3. **0:35–1:25 (Escalada con contador visual)**: Cacería secuencial que mantiene la retención viva (*2 en la cabaña -> el 3ro ya muerto en el funeral -> 2 hermanos en el saloon -> el último jefe con 2 pistoleros -> "All six are dead"*).
4. **1:25–1:46 (Giro irónico que cierra el título)**: Una universidad lo vuelve mascota -> hoy millones lo ovacionan sin saber que celebran a un asesino real.

---

## 3. Decisión Técnica Clave: ¿100% Código Puro o Híbrido para Zelva?

> [!IMPORTANT]
> Hay una diferencia fundamental entre clonar **Ricks Clips** (como en la demo de LABS) y clonar **Zelva**:
> - *Ricks Clips* usa figuras geométricas simples (cabezas ovaladas, líneas rectas), que se generan 100% con código SVG/Canvas sin problema.
> - *Zelva* tiene ilustraciones expresivas con anatomía caricaturesca, arrugas, pliegues y fondos pictóricos.

Tienes **2 rutas técnicas** para construir tu fábrica de videos en Antigravity:

| Enfoque | Cómo funciona | Pros | Contras |
| :--- | :--- | :--- | :--- |
| **Ruta A: 100% Código Puro**<br/>*(SVG/Canvas + WebGL + Playwright + FFmpeg o Remotion)* | Antigravity escribe personajes vectoriales SVG por capas (rigged por partes) + fondos procedimentales con gradientes/ruido + animación con curvas Bézier y renderizado a 1080×1920. | **\$0 absoluto**, velocidad máxima, control total de cada hueso/expresión por código, 100% determinista. | Requiere iterar más el diseño SVG para que no se vea "vectorial plano"; menos detalle pictórico orgánico que un animador tradicional. |
| **Ruta B: Híbrido Pro (Recomendado para clonar a Zelva al 95%+)**<br/>*(Assets ilustrados + Motor de animación/cámara/edición 100% por código)* | Generas las láminas de personajes (en capas o poses clave sobre fondo transparente) y los fondos pictóricos con el *prompt* exacto de la Biblia de Estilo de Zelva. Luego **todo el movimiento 2.5D, paralaje, cámara, humo, disparos, curvas de easing, subtítulos, audio y exportación MP4 corre 100% por código** (HTML/Canvas + Playwright + FFmpeg o Remotion). | Calidad visual casi indistinguible de `@ZelvaStudio`, manteniendo automatización completa de cámara, ritmo, subtítulos y renderizado por código. | Requiere un paso extra de generación de imágenes/assets por historia (se puede automatizar con API de imágenes o herramientas gratuitas). |

---

## 4. Curvas de Movimiento ("Gráficos de Movimiento") Listas para Código

Para aplicar el secreto principal del video de LABS y evitar movimientos robóticos, integra este módulo de curvas (`easing.js`) en tu motor de animación:

```javascript
// easing.js — Curvas de movimiento para animación 2.5D estilo cómic/cine
export const Easing = {
  // Entrada con golpe y ligero rebote (ideal para aparición de personajes, armas, textos)
  snappyOvershoot: (t) => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  },

  // Anticipación antes de lanzar una acción (retrocede un poco y sale disparado)
  anticipation: (t) => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return c3 * t * t * t - c1 * t * t;
  },

  // Push-in / Zoom dramático cinematográfico (arranca suave, frena suave)
  cinematicEase: (t) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,

  // Golpe seco / disparo / corte rápido (explosivo al inicio, frena rápido)
  impactOut: (t) => 1 - Math.pow(1 - t, 4),

  // Paso escalonado "en doses" (12 fps) para sensación de animación tradicional 2D
  stepped: (t, steps = 12) => Math.floor(t * steps) / steps,
};

// Camera shake amortiguado para disparos o golpes (duración ~150ms)
export function cameraShake(t, intensity = 14) {
  const decay = Math.exp(-8 * t);
  return {
    x: Math.sin(t * 75) * intensity * decay,
    y: Math.cos(t * 90) * intensity * 0.7 * decay,
    rot: Math.sin(t * 60) * 0.015 * decay,
  };
}
```

---

## 5. Prompts Exactos para Ejecutar el Método en Google Antigravity

### Paso 0: Extraer keyframes del video de referencia (en terminal)

Si descargas un Short de Zelva localmente como `zelva_ref.mp4`, extrae 1 frame cada 2 segundos para alimentar a Antigravity sin saturarlo:

```bash
mkdir -p ref_frames
ffmpeg -i zelva_ref.mp4 -vf "fps=0.5,scale=540:-1" ref_frames/frame_%03d.jpg
```

---

### Prompt 1 — Ingeniería Inversa del Estilo Zelva

```text
Analiza minuciosamente los frames en ./ref_frames/ del canal Zelva (@ZelvaStudio).
Quiero clonar este estilo de animación 2.5D retro mediante código.

Crea un documento `style_bible.json` y `STYLE_GUIDE.md` detallando:
1. Paleta exacta (pieles rosadas/salmón, sombras ciruela, luces cálidas naranja vs noches índigo).
2. Reglas de trazo (grosor de contorno negro, cross-hatching interior, cel-shading en 2 tonos + rim light).
3. Proporciones y siluetas (contraste entre protagonista estilizado y villanos exagerados).
4. Composición de cámara 2.5D (planos cerrados, contrapicados, cenitales, profundidad de campo, paralaje en 3 capas).
5. Post-procesado (bloom en luces, haces volumétricos, humo de pólvora, grano fílmico).
6. Especificación exacta de subtítulos (amarillo dorado #F6C927, contorno negro, 2-4 palabras en tercio inferior).

No generes ningún video todavía. Primero documenta la biblia de estilo al detalle.
```

---

### Prompt 2 — Kit de Personajes + 20 Expresiones + Escena 9:16 de Prueba

```text
Basándote en `style_bible.json`, crea nuestro Design System visual en código (HTML5/SVG/Canvas modular a 1080x1920) antes de animar el video completo:

1. `characters/lineup.html`: Una hoja de personajes mostrando 4 arquetipos estilo Zelva lado a lado (protagonista joven, protagonista adulto, villano enorme de hombros cuadrados y anciano arrugado) con rigging por capas separadas (cabeza, ojos, cejas, boca, torso, brazos, manos, sombrero).
2. `characters/expressions.html`: Una matriz de 20 expresiones faciales reutilizables por ID (neutral, scared, crying, furious, smirk, laughing, shocked, squinting, dead, talking_a, talking_e, talking_o, blink, etc.).
3. `scenes/test_scene.html`: Una escena vertical 9:16 de prueba (ej. interior de un saloon nocturno con luz cálida volumétrica y personaje en primer plano) para validar iluminación, cel-shading y subtítulos.

Renderiza capturas PNG de los 3 archivos con Playwright/Chromium para que pueda revisarlas y aprobarlas.
```

---

### Prompt 3 — Curvas de Movimiento + Visor Interactivo "Animation Studio"

```text
Ahora vamos a eliminar cualquier movimiento robótico o lineal.

1. Crea `engine/easing.js` con curvas cubic-bezier y físicas (anticipation, snappyOvershoot, cinematicEase, impactOut, cameraShake y modo stepped 12fps para sensación 2D retro).
2. Crea un motor de cámara 2.5D (`engine/camera.js`) que soporte: slow push-in, pan con paralaje en 3 capas (fondo, plano medio, primer plano), rack focus (desenfoque de primer plano), muzzle flash y partículas de humo/polvo.
3. Crea un visor interactivo local `studio_preview.html` (estilo dashboard oscuro) con:
   - Vista previa 9:16 en vivo a la izquierda con controles play/pause/timeline.
   - Gráficos interactivos de las curvas de movimiento (easing) a la derecha para ajustar cada animación.
   - Una pestaña para inspeccionar y probar las 20+ expresiones faciales y poses en tiempo real.
4. Crea un script `render.mjs` usando Playwright + FFmpeg que capture cada frame exacto a 30fps en 1080x1920 y lo una con el audio y subtítulos sincronizados en un MP4 final.
```

---

### Prompt 4 — Guardar Todo el Flujo como una `SKILL` Reutilizable

```text
El estilo visual, las curvas de movimiento, el motor de cámara 2.5D y el exportador MP4 ya están validados.

Ahora empaqueta todo este sistema como una Skill reutilizable llamada `zelva-animator` (creando `SKILL.md` y sus scripts/plantillas).
La skill debe seguir automáticamente este flujo cuando yo le dé solo un tema o historia real:
1. Escribir un guion viral de 60–90 segundos con la fórmula de 4 pasos (gancho inmediato -> contexto/regla -> escalada con contador -> giro irónico final).
2. Generar la narración con TTS gratuito (ej. `edge-tts`) y extraer timestamps por palabra.
3. Dividir el guion en un storyboard JSON de 30–45 planos (corte cada 1.5–3 s) indicando encuadre, curva de easing, expresión facial, movimiento de cámara y subtítulo de 2–4 palabras.
4. Construir las escenas, renderizar a 1080x1920 a 30fps con Playwright + FFmpeg, mezclar efectos de sonido/música y entregar el `.mp4` listo para subir a YouTube Shorts.
```

---

## 6. Arquitectura de Proyecto Recomendada (100% Gratuita)

```text
zelva-video-factory/
├── style_bible.json          # Paleta, grosores, iluminación y reglas de Zelva
├── engine/
│   ├── easing.js             # Curvas de movimiento (anti-robótico)
│   ├── camera.js             # Cámara 2.5D, paralaje, shake y rack focus
│   ├── particles.js          # Humo de pólvora, polvo, muzzle flash, grano
│   └── subtitles.js          # Subtítulos amarillos 2–4 palabras sincronizados
├── assets/
│   ├── characters/           # Rigs por capas (SVG o PNG transparentes por partes)
│   ├── expressions/          # Biblioteca de 20+ expresiones faciales
│   └── backgrounds/          # Fondos pictóricos en capas (cielo, medio, frente)
├── studio_preview.html       # Visor interactivo (personaje + curvas + expresiones)
├── scripts/
│   ├── generate_voice.py     # TTS gratis (edge-tts) + timestamps palabra a palabra
│   └── render.mjs            # Headless Chromium (Playwright) -> FFmpeg -> MP4 1080x1920
└── .agent/skills/zelva-animator/
    └── SKILL.md              # Skill reutilizable para generar videos en lote
```

### Stack técnico sin costo mensual
- **Agente / IDE**: Google Antigravity.
- **Motor de animación**: HTML5 Canvas / SVG + CSS/WebGL (o **Remotion** en React si prefieres timeline por componentes).
- **Renderizado a video**: **Playwright** (captura determinista frame por frame sin pérdida de FPS) + **FFmpeg** (ensamblado H.264 + audio).
- **Voz + Sincronización**: `edge-tts` (voces neuronales gratuitas) + `faster-whisper` / `whisper-timestamped` (para alinear subtítulos y cambios de expresión al milisegundo).
