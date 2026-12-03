/**
 * engine/particles.js (V2 — Zelva Cinema FX)
 * Deterministic 2.5D atmosphere & high-impact comic action FX:
 * - Volumetric light cones & flickering chandelier glow
 * - 3D-perspective swinging saloon doors & blurred foreground depth silhouettes
 * - 2-frame B&W anime/comic impact flash + radial action speed lines
 * - Comic muzzle flash + billowing cel-shaded gunsmoke
 * - Subtle film grain & vignette
 */

function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

/** Volumetric warm light beam cone */
export function drawVolumetricLight(ctx, w, h, time, cfg = {}) {
  const {
    x = w * 0.5,
    y = h * 0.26,
    spread = w * 0.62,
    length = h * 0.58,
    color = "255, 168, 76",
    opacity = 0.22,
  } = cfg;
  const flicker = 0.92 + 0.08 * Math.sin(time * 7.3) * Math.cos(time * 3.1);

  ctx.save();
  ctx.globalCompositeOperation = "screen";
  // Soft radial chandelier/sun bloom (zero hard polygon edges!)
  const halo = ctx.createRadialGradient(x, y, 8, x, y + length * 0.22, Math.max(spread, length) * 0.72);
  halo.addColorStop(0, `rgba(${color}, ${(opacity * 1.35 * flicker).toFixed(3)})`);
  halo.addColorStop(0.35, `rgba(${color}, ${(opacity * 0.55 * flicker).toFixed(3)})`);
  halo.addColorStop(0.7, `rgba(${color}, ${(opacity * 0.16 * flicker).toFixed(3)})`);
  halo.addColorStop(1, `rgba(${color}, 0)`);
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

/** Floating atmospheric dust motes drifting across light shafts */
export function drawDustMotes(ctx, w, h, time, count = 42, tint = "255, 224, 170") {
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (let i = 0; i < count; i++) {
    const bx = hash(i * 3.1) * w;
    const by = hash(i * 7.3) * h;
    const speedX = (hash(i * 11.7) - 0.5) * 32;
    const speedY = -10 - hash(i * 13.3) * 22;
    const x = ((bx + time * speedX + Math.sin(time * 0.9 + i) * 16) % w + w) % w;
    const y = ((by + time * speedY) % h + h) % h;
    const r = 1.8 + hash(i * 19.1) * 4.0;
    const pulse = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(time * 2.2 + i * 1.7));

    ctx.fillStyle = `rgba(${tint}, ${(pulse * 0.58).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * True 2.5D Foreground Depth Elements (moves 2.2x faster than subject + blurred!)
 * - "saloon_doors": 3D perspective batwing doors bursting open as camera pushes in
 * - "porch_frame": Blurred dark wooden ranch pillars & railing passing foreground
 * - "saloon_frame": Blurred foreground poker bottles & beams creating lens depth
 */
export function drawForegroundDepth(ctx, w, h, type, progress, panX, panY) {
  if (!type) return;
  ctx.save();

  if (type === "saloon_doors") {
    // Doors swing open rapidly in the first 35% of the shot, then clear off-screen
    const open = Math.min(1, progress / 0.38);
    const easedOpen = 1 - Math.pow(1 - open, 3);
    if (easedOpen < 0.99) {
      const doorW = w * 0.52 * (1 - easedOpen * 0.85);
      const slideOut = easedOpen * w * 0.24;
      const topY = h * 0.28 - easedOpen * 90;
      const botY = h * 0.92 + easedOpen * 80;
      const skew = easedOpen * 120;

      ctx.filter = `blur(${(2 + easedOpen * 6).toFixed(1)}px)`;
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.fillStyle = "#1B1211";
        ctx.strokeStyle = "#0A0A0D";
        ctx.lineWidth = 8;
        const hingeX = side === -1 ? -slideOut : w + slideOut;
        const tipX = side === -1 ? hingeX + doorW : hingeX - doorW;

        ctx.beginPath();
        ctx.moveTo(hingeX, topY);
        ctx.lineTo(tipX, topY + skew);
        ctx.lineTo(tipX, botY - skew * 0.6);
        ctx.lineTo(hingeX, botY);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Warm rim light catching inner edge of swinging saloon door
        ctx.strokeStyle = "rgba(255, 168, 76, 0.55)";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(tipX, topY + skew);
        ctx.lineTo(tipX, botY - skew * 0.6);
        ctx.stroke();

        // Horizontal wooden slats
        ctx.strokeStyle = "rgba(255, 195, 130, 0.14)";
        ctx.lineWidth = 4;
        for (let s = 1; s < 6; s++) {
          const fy = topY + ((botY - topY) * s) / 6;
          ctx.beginPath();
          ctx.moveTo(hingeX, fy);
          ctx.lineTo(tipX, fy + skew * (1 - s / 5));
          ctx.stroke();
        }
        ctx.restore();
      }
    }
  } else if (type === "porch_frame") {
    // Blurred dark wooden porch post passing rapidly across left edge for deep 2.5D parallax
    ctx.filter = "blur(7px)";
    ctx.fillStyle = "rgba(18, 12, 16, 0.88)";
    const px = -40 + panX * 2.4;
    ctx.fillRect(px, -40, 125, h + 80);
    // Warm sunset rim along inner post edge
    ctx.fillStyle = "rgba(255, 152, 92, 0.35)";
    ctx.fillRect(px + 118, -40, 9, h + 80);
  } else if (type === "saloon_frame") {
    // Blurred dark ceiling beam & right silhouette post for deep interior lens feel
    ctx.filter = "blur(8px)";
    ctx.fillStyle = "rgba(12, 14, 24, 0.82)";
    ctx.fillRect(-60, -30 + panY * 2.1, w + 120, 95);
    ctx.fillRect(w - 85 + panX * 2.3, -40, 130, h + 80);
  }

  ctx.restore();
}

/** Radial comic speed lines (intense draw / climax tension) */
export function drawSpeedLines(ctx, w, h, time, intensity = 0.35, center = { x: 540, y: 860 }) {
  if (intensity <= 0.01) return;
  const tick = Math.floor(time * 12);
  ctx.save();
  ctx.strokeStyle = `rgba(14, 14, 18, ${intensity.toFixed(3)})`;
  for (let i = 0; i < 44; i++) {
    const ang = (i / 44) * Math.PI * 2 + hash(tick + i * 7) * 0.08;
    const r0 = w * (0.36 + hash(tick * 3 + i * 11) * 0.22);
    const r1 = h * 0.95;
    ctx.lineWidth = 2 + hash(i * 5) * 7;
    ctx.beginPath();
    ctx.moveTo(center.x + Math.cos(ang) * r0, center.y + Math.sin(ang) * r0);
    ctx.lineTo(center.x + Math.cos(ang) * r1, center.y + Math.sin(ang) * r1);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * 2-frame High-Contrast Impact Flash + Comic Muzzle Flash + Billowing Gunsmoke
 */
export function drawGunshotFX(ctx, w, h, elapsedSinceShot, origin = { x: 540, y: 1020 }) {
  if (elapsedSinceShot < 0 || elapsedSinceShot > 2.4) return;

  // 0. 2-Frame High-Contrast Comic Impact Frame (0ms -> 66ms)
  if (elapsedSinceShot < 0.068) {
    ctx.save();
    ctx.globalCompositeOperation = "difference";
    ctx.fillStyle = elapsedSinceShot < 0.034 ? "rgba(255,255,255,0.92)" : "rgba(255,215,130,0.55)";
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
    drawSpeedLines(ctx, w, h, elapsedSinceShot, 0.78, origin);
  }

  // 1. Explosive Muzzle Flash (0ms -> 140ms)
  if (elapsedSinceShot < 0.14) {
    const f = 1 - elapsedSinceShot / 0.14;
    ctx.save();
    ctx.globalCompositeOperation = "screen";

    // Full-frame warm orange explosion wash
    ctx.fillStyle = `rgba(255, 192, 92, ${(f * 0.55).toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);

    const rad = 130 + 165 * f;
    const g = ctx.createRadialGradient(origin.x, origin.y, 14, origin.x, origin.y, rad * 1.9);
    g.addColorStop(0, `rgba(255, 255, 240, ${f.toFixed(3)})`);
    g.addColorStop(0.4, `rgba(255, 170, 56, ${(f * 0.92).toFixed(3)})`);
    g.addColorStop(1, "rgba(255, 75, 15, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(origin.x, origin.y, rad * 1.9, 0, Math.PI * 2);
    ctx.fill();

    // Jagged ink-outlined retro comic star flash
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = `rgba(255, 252, 220, ${Math.min(1, f * 1.4).toFixed(3)})`;
    ctx.strokeStyle = "#0E0E12";
    ctx.lineWidth = 4;
    ctx.beginPath();
    const spikes = 11;
    for (let i = 0; i < spikes * 2; i++) {
      const ang = (i * Math.PI) / spikes + elapsedSinceShot * 6;
      const dist = i % 2 === 0 ? rad * (0.85 + 0.35 * hash(i + 5)) : rad * 0.32;
      const px = origin.x + Math.cos(ang) * dist;
      const py = origin.y + Math.sin(ang) * dist;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 2. Billowing cel-shaded comic smoke puffs (0 to 2.2s)
  if (elapsedSinceShot < 2.2) {
    const u = elapsedSinceShot / 2.2;
    ctx.save();
    for (let i = 0; i < 14; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const spreadX = side * (22 + hash(i * 4.3) * 240) * Math.pow(u, 0.52);
      const driftY = -(45 + hash(i * 9.1) * 340) * Math.pow(u, 0.68);
      const radius = (26 + hash(i * 6.7) * 68) * (0.4 + 1.25 * u);
      const alpha = Math.max(0, (1 - u) * (0.62 - hash(i * 2.1) * 0.16));

      const px = origin.x + spreadX;
      const py = origin.y + driftY;

      ctx.fillStyle = `rgba(222, 228, 240, ${alpha.toFixed(3)})`;
      ctx.strokeStyle = `rgba(16, 18, 28, ${(alpha * 0.65).toFixed(3)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(px, py, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }
}

/** Film vignette + subtle animated analog grain */
export function drawFilmPostProcess(ctx, w, h, time, grainOpacity = 0.045, vignette = 0.42) {
  ctx.save();
  const vg = ctx.createRadialGradient(w * 0.5, h * 0.48, w * 0.26, w * 0.5, h * 0.5, h * 0.72);
  vg.addColorStop(0, "rgba(10, 12, 22, 0)");
  vg.addColorStop(1, `rgba(10, 12, 22, ${vignette})`);
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, w, h);

  const tick = Math.floor(time * 12);
  ctx.fillStyle = `rgba(255, 250, 240, ${grainOpacity})`;
  for (let i = 0; i < 180; i++) {
    const gx = hash(tick * 191 + i * 13.7) * w;
    const gy = hash(tick * 313 + i * 29.3) * h;
    ctx.fillRect(gx, gy, 2.5, 2.5);
  }
  ctx.restore();
}
