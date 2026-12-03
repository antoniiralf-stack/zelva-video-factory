/**
 * engine/subtitles.js
 * Exact Zelva (@ZelvaStudio) subtitle renderer:
 * Bold condensed yellow (#F6C927), crisp black outline, soft shadow,
 * 2-4 word rhythmic chunks in the lower-third safe zone (~74% Y).
 */
import { ease } from "./easing.js";

export function drawZelvaSubtitle(ctx, w, h, time, subtitles = []) {
  const active = subtitles.find((s) => time >= s.start && time <= s.end);
  if (!active) return;

  const localT = time - active.start;
  const popProgress = Math.min(1, localT / 0.14);
  const scale = 0.84 + 0.16 * ease("snappyOvershoot", popProgress);
  const fadeOut = active.end - time < 0.08 ? Math.max(0, (active.end - time) / 0.08) : 1;

  const yPos = h * 0.74;
  const fontSize = Math.round(w * 0.062);

  ctx.save();
  ctx.translate(w * 0.5, yPos);
  ctx.scale(scale, scale);
  ctx.globalAlpha = fadeOut;

  ctx.font = `900 ${fontSize}px 'Barlow Condensed', 'Impact', 'Arial Narrow', sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";

  // Soft drop shadow for legibility over bright dust/lights
  ctx.shadowColor = "rgba(0, 0, 0, 0.78)";
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 5;

  // Crisp black outline
  ctx.lineWidth = Math.max(8, Math.round(fontSize * 0.14));
  ctx.strokeStyle = "#0A0A0D";
  ctx.strokeText(active.text, 0, 0);

  // Zelva signature gold-yellow fill
  ctx.shadowColor = "transparent";
  ctx.fillStyle = "#F6C927";
  ctx.fillText(active.text, 0, 0);

  ctx.restore();
}
