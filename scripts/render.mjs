#!/usr/bin/env node
/**
 * scripts/render.mjs
 * Deterministic 1080x1920 30fps MP4 renderer for Zelva 2.5D storyboards.
 * Serves the project locally, drives headless Chrome via playwright-core
 * frame-by-frame, pipes PNG frames straight into FFmpeg, and mixes voiceover + SFX.
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { chromium } from "playwright-core";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const args = process.argv.slice(2);
const getArg = (flag, fallback) => {
  const idx = args.indexOf(flag);
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : fallback;
};

const STORYBOARD_REL = getArg("--storyboard", "scenes/demo_storyboard.json");
const OUT_MP4 = path.resolve(ROOT, getArg("--out", "output/demo_short.mp4"));
const VOICE_PATH = getArg("--voice", "");
const FPS = parseInt(getArg("--fps", "30"), 10);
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
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".wav": "audio/wav",
  ".mp3": "audio/mpeg",
};

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = (req.url || "/").split("?")[0];
      const filePath = path.join(ROOT, cleanUrl === "/" ? "render_stage.html" : cleanUrl);
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.writeHead(404);
        res.end("Not found");
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => {
      resolve({ server, port: server.address().port });
    });
  });
}

async function main() {
  fs.mkdirSync(path.dirname(OUT_MP4), { recursive: true });
  const storyboard = JSON.parse(fs.readFileSync(path.join(ROOT, STORYBOARD_REL), "utf-8"));
  const { server, port } = await startStaticServer();

  const browser = await chromium.launch(detectBrowserLaunchOptions());

  try {
    const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
    await page.goto(`http://127.0.0.1:${port}/render_stage.html?storyboard=./${STORYBOARD_REL}`, {
      waitUntil: "networkidle",
    });
    await page.waitForFunction(() => window.__ZELVA_READY__ === true, { timeout: 15000 });

    const duration = await page.evaluate(() => window.__ZELVA__.duration);
    const totalFrames = Math.ceil(duration * FPS);
    console.log(`Rendering ${totalFrames} frames (${duration.toFixed(2)}s @ ${FPS}fps) -> ${OUT_MP4}`);

    // Collect audio inputs & filter_complex for FFmpeg (fast mjpeg canvas pipe)
    const ffArgs = [
      "-y",
      "-f", "image2pipe",
      "-vcodec", "mjpeg",
      "-r", String(FPS),
      "-i", "pipe:0",
    ];

    const audioStreams = [];
    let inputIdx = 1;

    const ambiencePath = path.join(ROOT, "assets/sfx/ambience.wav");
    if (fs.existsSync(ambiencePath)) {
      ffArgs.push("-stream_loop", "-1", "-i", ambiencePath);
      audioStreams.push({ idx: inputIdx++, filter: `[${inputIdx - 1}:a]volume=0.45[amb]`, label: "[amb]" });
    }

    const resolvedVoice = VOICE_PATH ? path.resolve(ROOT, VOICE_PATH) : "";
    if (resolvedVoice && fs.existsSync(resolvedVoice)) {
      ffArgs.push("-i", resolvedVoice);
      audioStreams.push({ idx: inputIdx++, filter: `[${inputIdx - 1}:a]volume=1.15[vox]`, label: "[vox]" });
    }

    const gunshotPath = path.join(ROOT, "assets/sfx/gunshot.wav");
    if (fs.existsSync(gunshotPath)) {
      let shotCount = 0;
      for (const s of storyboard.shots || []) {
        if (typeof s.gunshotAt === "number") {
          const delayMs = Math.round((s.start + s.gunshotAt) * 1000);
          ffArgs.push("-i", gunshotPath);
          const lbl = `[gun${shotCount++}]`;
          audioStreams.push({
            idx: inputIdx++,
            filter: `[${inputIdx - 1}:a]adelay=${delayMs}|${delayMs},volume=0.95${lbl}`,
            label: lbl,
          });
        }
      }
    }

    if (audioStreams.length > 0) {
      const filters = audioStreams.map((a) => a.filter).join(";");
      const labels = audioStreams.map((a) => a.label).join("");
      const mix = `${filters};${labels}amix=inputs=${audioStreams.length}:duration=longest:normalize=0[aout]`;
      ffArgs.push("-filter_complex", mix, "-map", "0:v", "-map", "[aout]");
    } else {
      ffArgs.push("-map", "0:v");
    }

    ffArgs.push(
      "-t", duration.toFixed(3),
      "-c:v", "libx264",
      "-pix_fmt", "yuv420p",
      "-preset", "veryfast",
      "-crf", "19",
      "-c:a", "aac",
      "-b:a", "192k",
      "-movflags", "+faststart",
      OUT_MP4
    );

    const ff = spawn("ffmpeg", ffArgs, { stdio: ["pipe", "ignore", "pipe"] });
    let ffErr = "";
    ff.stderr.on("data", (d) => (ffErr += d.toString()));

    for (let f = 0; f < totalFrames; f++) {
      const t = f / FPS;
      const b64 = await page.evaluate((ts) => {
        window.__ZELVA__.renderAt(ts);
        return document.getElementById("stage").toDataURL("image/jpeg", 0.94).slice(23);
      }, t);
      const buf = Buffer.from(b64, "base64");
      if (!ff.stdin.write(buf)) {
        await new Promise((r) => ff.stdin.once("drain", r));
      }
      if ((f + 1) % 60 === 0 || f === totalFrames - 1) {
        process.stdout.write(`\rProgress: ${f + 1}/${totalFrames} frames`);
      }
    }
    ff.stdin.end();
    console.log("");

    const code = await new Promise((resolve) => ff.on("close", resolve));
    if (code !== 0) {
      throw new Error(`FFmpeg failed (${code}):\n${ffErr.slice(-1000)}`);
    }
    console.log(`SUCCESS! Rendered video: ${OUT_MP4}`);
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
