#!/usr/bin/env node
/**
 * scripts/export_i2v_pack.mjs
 * Renders clean 1080x1920 Start Keyframe PNGs (ZERO subtitles) for every shot
 * in a storyboard, and writes a ready-to-paste Gemini / Google Flow (Veo)
 * Image-to-Video prompt sheet so you can animate every scene with 100% fluid
 * character motion and then re-assemble automatically via scripts/assemble_i2v.py.
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const args = process.argv.slice(2);
const getArg = (flag, fallback) => {
  const idx = args.indexOf(flag);
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : fallback;
};

const STORYBOARD_REL = getArg("--storyboard", "scenes/demo_storyboard_v2.json");
const OUT_DIR = path.resolve(ROOT, getArg("--out-dir", "output/i2v_pack"));
const CHROME_BIN = getArg("--chrome", "");

function detectBrowserLaunchOptions() {
  if (CHROME_BIN && fs.existsSync(CHROME_BIN)) {
    return { executablePath: CHROME_BIN, headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] };
  }
  const candidates = [
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) {
      return { executablePath: c, headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] };
    }
  }
  return { channel: "chrome", headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] };
}

const MIME = {
  ".html": "text/html",
  ".js": "application/javascript",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
};

function startServer(cleanStoryboard) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = (req.url || "/").split("?")[0];
      if (cleanUrl === "/__clean_sb.json") {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(cleanStoryboard));
        return;
      }
      const filePath = path.join(ROOT, cleanUrl === "/" ? "render_stage.html" : cleanUrl);
      if (!fs.existsSync(filePath)) {
        res.writeHead(404);
        res.end("Not found");
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => resolve({ server, port: server.address().port }));
  });
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const storyboard = JSON.parse(fs.readFileSync(path.join(ROOT, STORYBOARD_REL), "utf-8"));
  // Strip subtitles & gunshot flashes for clean start keyframes
  const cleanSb = {
    ...storyboard,
    subtitles: [],
    shots: storyboard.shots.map((s) => ({ ...s, gunshotAt: undefined, foreground: undefined })),
  };

  const { server, port } = await startServer(cleanSb);
  const browser = await chromium.launch(detectBrowserLaunchOptions());

  const mdLines = [
    `# Pack Image-to-Video (Gemini / Google Flow · Veo) — ${storyboard.title}`,
    "",
    "Sube cada **Keyframe PNG** a **Google Flow / Gemini (Veo)** y pega su prompt exacto de movimiento. Guarda los `.mp4` descargados en `assets/clips/<shot_id>.mp4` y ejecuta:",
    "",
    "```bash",
    `python3 scripts/assemble_i2v.py --storyboard ${STORYBOARD_REL} --voice output/demo_voice.mp3 --out output/final_i2v_short.mp4`,
    "```",
    "",
  ];

  try {
    const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
    await page.goto(`http://127.0.0.1:${port}/render_stage.html?storyboard=./__clean_sb.json`, {
      waitUntil: "networkidle",
    });
    await page.waitForFunction(() => window.__ZELVA_READY__ === true);

    for (const s of storyboard.shots) {
      const sampleT = Math.min(s.end - 0.1, s.start + 0.45);
      const outPng = path.join(OUT_DIR, `${s.id}_keyframe.png`);
      await page.evaluate((ts) => window.__ZELVA__.renderAt(ts), sampleT);
      await page.screenshot({ path: outPng, type: "png" });

      const dur = (s.end - s.start).toFixed(2);
      const prompt =
        s.i2v_prompt ||
        `Retro 2D cel-shaded comic animation (animated on twos 12fps, bold black ink outlines, flat 2-tone shading, ZelvaStudio aesthetic). Smooth cinematic 2.5D camera push-in with subtle wind, blinking eyes, and dramatic expression shift. Keep exact character design and colors from the start image. No 3D glossy look, no text.`;

      mdLines.push(`## ${s.name} (\`${s.id}\` · ${dur}s)`);
      mdLines.push(`- **Keyframe inicial**: \`${outPng}\``);
      mdLines.push(`- **Guardar clip animado en**: \`assets/clips/${s.id}.mp4\``);
      mdLines.push(`- **Prompt para Gemini / Google Flow (Veo)**:`);
      mdLines.push("```text");
      mdLines.push(prompt);
      mdLines.push("```");
      mdLines.push("");
      console.log(`Exported clean keyframe: ${outPng}`);
    }

    const mdPath = path.join(OUT_DIR, "gemini_flow_prompts.md");
    fs.writeFileSync(mdPath, mdLines.join("\n"), "utf-8");
    console.log(`Saved Gemini/Flow I2V pack: ${mdPath}`);
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
