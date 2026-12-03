#!/usr/bin/env python3
"""
Bundles studio_preview.html + engine/*.js + storyboard JSON + optimized base64
assets into a single self-contained HTML file that runs offline in any browser
or Antigravity Artifact preview pane without needing a local HTTP server.
"""
import argparse
import base64
import io
import json
import os
import re
from PIL import Image


def img_to_data_uri(path: str, max_dim: int = 900, is_png: bool = False) -> str:
    im = Image.open(path)
    im.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)
    buf = io.BytesIO()
    if is_png:
        im.save(buf, format="PNG", optimize=True)
        mime = "image/png"
    else:
        im.convert("RGB").save(buf, format="JPEG", quality=82, optimize=True)
        mime = "image/jpeg"
    b64 = base64.b64encode(buf.getvalue()).decode("ascii")
    return f"data:{mime};base64,{b64}"


def strip_es_imports_exports(code: str) -> str:
    code = re.sub(r'^\s*import\s+[\s\S]*?from\s+["\'][^"\']+["\'];?\s*$', "", code, flags=re.MULTILINE)
    code = re.sub(r'^\s*export\s+(?=(function|const|let|var|class)\b)', "", code, flags=re.MULTILINE)
    return code


def build(root: str, storyboard_rel: str, out_html: str):
    sb_path = os.path.join(root, storyboard_rel)
    storyboard = json.load(open(sb_path, encoding="utf-8"))

    # Inline engine modules in dependency order
    modules = ["engine/easing.js", "engine/particles.js", "engine/subtitles.js", "engine/characters.js", "engine/player.js"]
    bundled_engine = "\n\n".join(
        f"// === {m} ===\n" + strip_es_imports_exports(open(os.path.join(root, m), encoding="utf-8").read())
        for m in modules
    )

    asset_paths = {
        "saloon_night": ("assets/backgrounds/saloon_night.jpg", False),
        "desert_dusk": ("assets/backgrounds/desert_dusk.jpg", False),
        "pov_climax": ("assets/scenes/pov_climax.jpg", False),
        "villain_outlaw": ("assets/characters/villain_outlaw.png", True),
        "hero_idle": ("assets/characters/hero_idle.png", True),
        "hero_talk": ("assets/characters/hero_talk.png", True),
        "hero_draw": ("assets/characters/hero_draw.png", True),
        "hero_recoil": ("assets/characters/hero_recoil.png", True),
    }
    for k, rel in (storyboard.get("assets") or {}).items():
        clean_rel = rel.lstrip("./")
        asset_paths[k] = (clean_rel, clean_rel.lower().endswith(".png"))

    data_uris = {}
    for k, (rel, is_png) in asset_paths.items():
        full = os.path.join(root, rel)
        if os.path.exists(full):
            data_uris[k] = img_to_data_uri(full, max_dim=880, is_png=is_png)

    studio_html = open(os.path.join(root, "studio_preview.html"), encoding="utf-8").read()

    # Replace the <script type="module"> block with self-contained inline bundle
    inline_boot = f"""<script>
{bundled_engine}

const EMBEDDED_STORYBOARD = {json.dumps(storyboard, ensure_ascii=False)};
const EMBEDDED_ASSETS = {json.dumps(data_uris)};

(async function bootStudio() {{
  function loadImage(src) {{
    return new Promise((resolve) => {{
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    }});
  }}

  const storyboard = EMBEDDED_STORYBOARD;
  const assets = {{}};
  for (const [k, uri] of Object.entries(EMBEDDED_ASSETS)) {{
    assets[k] = await loadImage(uri);
  }}

  const canvas = document.getElementById("stage");
  const player = new ZelvaPlayer(canvas, storyboard, assets);

  let playing = true;
  let currentTime = 0;
  let lastTs = performance.now();
  let selectedCurve = "snappyOvershoot";

  const timeRange = document.getElementById("timeRange");
  const timeLabel = document.getElementById("timeLabel");
  const durLabel = document.getElementById("durLabel");
  const btnPlay = document.getElementById("btnPlay");
  const btnTwos = document.getElementById("btnTwos");
  const btnShot = document.getElementById("btnShot");

  timeRange.max = player.duration.toFixed(2);
  durLabel.textContent = player.duration.toFixed(1) + "s";

  btnPlay.onclick = () => {{
    playing = !playing;
    btnPlay.textContent = playing ? "⏸ Pausar" : "▶ Reproducir";
    lastTs = performance.now();
  }};
  btnPlay.textContent = "⏸ Pausar";

  btnTwos.onclick = () => {{
    player.useOnTwos = !player.useOnTwos;
    btnTwos.classList.toggle("active", player.useOnTwos);
    btnTwos.textContent = player.useOnTwos ? "12fps On-Twos" : "30fps Fluido";
  }};

  btnShot.onclick = () => {{
    player.manualShotTime = currentTime;
  }};

  timeRange.oninput = (e) => {{
    currentTime = parseFloat(e.target.value);
    player.renderAt(currentTime);
    timeLabel.textContent = currentTime.toFixed(1) + "s";
  }};

  document.querySelectorAll(".tab-btn").forEach((btn) => {{
    btn.onclick = () => {{
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById("tab-" + btn.dataset.tab).classList.add("active");
    }};
  }});

  const curveGrid = document.getElementById("curveGrid");
  Object.entries(CURVE_DEFS).forEach(([key, def]) => {{
    const card = document.createElement("div");
    card.className = "curve-card" + (key === selectedCurve ? " selected" : "");
    card.innerHTML = `<h4>${{def.label}}</h4><p>${{def.desc}}</p>`;
    card.onclick = () => {{
      selectedCurve = key;
      player.curveOverride = key;
      document.querySelectorAll(".curve-card").forEach((c) => c.classList.remove("selected"));
      card.classList.add("selected");
    }};
    curveGrid.appendChild(card);
  }});
  document.getElementById("btnResetCurve").onclick = () => {{
    player.curveOverride = null;
    document.querySelectorAll(".curve-card").forEach((c) => c.classList.remove("selected"));
  }};

  const curveCanvas = document.getElementById("curveCanvas");
  const cctx = curveCanvas.getContext("2d");
  function drawCurveGraph(nowSec) {{
    const w = curveCanvas.width;
    const h = curveCanvas.height;
    cctx.clearRect(0, 0, w, h);

    const padX = 56, padY = 38;
    const gw = w - padX * 2 - 120;
    const gh = h - padY * 2;

    cctx.strokeStyle = "#1f2940";
    cctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {{
      const y = padY + (gh * i) / 4;
      cctx.beginPath(); cctx.moveTo(padX, y); cctx.lineTo(padX + gw, y); cctx.stroke();
    }}

    cctx.setLineDash([5, 5]);
    cctx.strokeStyle = "#415072";
    cctx.beginPath();
    cctx.moveTo(padX, padY + gh);
    cctx.lineTo(padX + gw, padY);
    cctx.stroke();
    cctx.setLineDash([]);

    cctx.strokeStyle = "#f6c927";
    cctx.lineWidth = 3.5;
    cctx.beginPath();
    for (let i = 0; i <= 100; i++) {{
      const u = i / 100;
      const val = ease(selectedCurve, u);
      const px = padX + u * gw;
      const py = padY + gh - val * gh;
      if (i === 0) cctx.moveTo(px, py);
      else cctx.lineTo(px, py);
    }}
    cctx.stroke();

    const loopT = (nowSec % 1.8) / 1.4;
    const t = Math.min(1, loopT);
    const val = ease(selectedCurve, t);
    const dotX = padX + t * gw;
    const dotY = padY + gh - val * gh;

    cctx.fillStyle = "#e97a92";
    cctx.beginPath();
    cctx.arc(dotX, dotY, 7, 0, Math.PI * 2);
    cctx.fill();

    const trackX = padX + gw + 64;
    cctx.strokeStyle = "#2b3854";
    cctx.lineWidth = 4;
    cctx.beginPath();
    cctx.moveTo(trackX, padY);
    cctx.lineTo(trackX, padY + gh);
    cctx.stroke();

    cctx.fillStyle = "#ff9f43";
    cctx.beginPath();
    cctx.arc(trackX, padY + gh - val * gh, 12, 0, Math.PI * 2);
    cctx.fill();

    cctx.fillStyle = "#93a1be";
    cctx.font = "600 12px Inter, sans-serif";
    cctx.fillText(CURVE_DEFS[selectedCurve].label, padX, 20);
    cctx.fillText("Física en vivo", trackX - 36, 20);
  }}

  const exprGrid = document.getElementById("exprGrid");
  EXPRESSION_LIST.forEach((item) => {{
    const card = document.createElement("div");
    card.className = "expr-card";
    const ec = document.createElement("canvas");
    ec.width = 180;
    ec.height = 180;
    const ectx = ec.getContext("2d");
    drawHeroGunslingerRig(ectx, {{ x: 90, y: 80, scale: 0.62, expression: item.id, headOnly: true }}, 0);
    card.appendChild(ec);
    const label = document.createElement("span");
    label.textContent = item.label;
    card.appendChild(label);
    card.onclick = () => {{
      player.expressionOverride = item.id;
      currentTime = 3.2;
      document.querySelectorAll(".expr-card").forEach((c) => c.classList.remove("selected"));
      card.classList.add("selected");
    }};
    exprGrid.appendChild(card);
  }});
  document.getElementById("btnResetExpr").onclick = () => {{
    player.expressionOverride = null;
    document.querySelectorAll(".expr-card").forEach((c) => c.classList.remove("selected"));
  }};

  const shotList = document.getElementById("shotList");
  storyboard.shots.forEach((s) => {{
    const div = document.createElement("div");
    div.className = "shot-item";
    div.innerHTML = `
      <div>
        <strong>${{s.name}}</strong>
        <div class="shot-meta">${{s.start.toFixed(1)}}s → ${{s.end.toFixed(1)}}s · Fondo: ${{s.background}} · Curva: ${{s.easing}}</div>
      </div>
      <span class="pill">${{typeof s.gunshotAt === "number" ? "💥 Disparo FX" : "🎥 Cámara 2.5D"}}</span>
    `;
    div.onclick = () => {{
      currentTime = s.start + 0.05;
      player.renderAt(currentTime);
    }};
    shotList.appendChild(div);
  }});

  function tick(now) {{
    const dt = (now - lastTs) / 1000;
    lastTs = now;
    if (playing) {{
      currentTime += dt;
      if (currentTime > player.duration) currentTime = 0;
      timeRange.value = currentTime.toFixed(2);
      timeLabel.textContent = currentTime.toFixed(1) + "s";
    }}
    player.renderAt(currentTime);
    drawCurveGraph(now / 1000);
    requestAnimationFrame(tick);
  }}
  requestAnimationFrame(tick);
}})();
</script>"""

    out = re.sub(r'<script type="module">[\s\S]*?</script>', lambda _: inline_boot, studio_html)
    os.makedirs(os.path.dirname(os.path.abspath(out_html)), exist_ok=True)
    with open(out_html, "w", encoding="utf-8") as f:
        f.write(out)
    print(f"Built standalone studio artifact: {out_html} ({os.path.getsize(out_html) / 1024:.1f} KB)")


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--storyboard", default="scenes/demo_storyboard.json")
    p.add_argument("--out", required=True)
    args = p.parse_args()
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    build(root, args.storyboard, args.out)
