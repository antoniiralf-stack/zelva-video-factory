/**
 * engine/player.js (V2 — Zelva 2.5D Cinema Engine)
 * Eliminates flat static cutouts by combining:
 * - 100% illustrated multi-pose keyframe acting (pose-to-pose swaps with squash/stretch pop)
 * - Full-scene bespoke keyframe shots (e.g. foreshortened POV revolver climax)
 * - True 3-layer 2.5D parallax (far bg -> character -> blurred foreground doors/pillars)
 * - Handheld cinema micro-drift + Dutch angle + whip-zoom transitions
 * - 2-frame B&W impact frames, radial speed lines, muzzle flash & comic gunsmoke
 */
import { ease, quantizeTime, cameraShake } from "./easing.js";
import { drawCutoutCharacter, drawHeroGunslingerRig } from "./characters.js";
import {
  drawVolumetricLight,
  drawDustMotes,
  drawForegroundDepth,
  drawSpeedLines,
  drawGunshotFX,
  drawFilmPostProcess,
} from "./particles.js";
import { drawZelvaSubtitle } from "./subtitles.js";

export class ZelvaPlayer {
  constructor(canvas, storyboard, assets = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.storyboard = storyboard;
    this.assets = assets;
    this.useOnTwos = true;
    this.curveOverride = null;
    this.expressionOverride = null;
    this.manualShotTime = -999;
  }

  get duration() {
    if (!this.storyboard.shots?.length) return 1;
    const last = this.storyboard.shots[this.storyboard.shots.length - 1];
    return last.end;
  }

  renderAt(timeSec) {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const t = Math.max(0, Math.min(this.duration, timeSec));

    const shot =
      this.storyboard.shots.find((s) => t >= s.start && t <= s.end) ||
      this.storyboard.shots[this.storyboard.shots.length - 1];

    const shotDur = Math.max(0.01, shot.end - shot.start);
    const localT = t - shot.start;
    const progress = Math.max(0, Math.min(1, localT / shotDur));

    const curveName = this.curveOverride || shot.easing || "cinematicEase";
    const easedP = ease(curveName, progress);
    const charTime = this.useOnTwos ? quantizeTime(t, 12) : t;

    let elapsedShot = -1;
    if (typeof shot.gunshotAt === "number") {
      elapsedShot = localT - shot.gunshotAt;
    }
    if (this.manualShotTime >= 0 && t - this.manualShotTime >= 0 && t - this.manualShotTime < 2.4) {
      elapsedShot = t - this.manualShotTime;
    }

    const shake =
      elapsedShot >= 0
        ? cameraShake(elapsedShot, shot.shakeIntensity || 28, 0.28)
        : { x: 0, y: 0, rot: 0 };

    // Subtle organic handheld cinema camera drift (kills rigid robotic feeling)
    const driftX = Math.sin(t * 1.15) * 7 + Math.cos(t * 2.3) * 3;
    const driftY = Math.cos(t * 0.95) * 6 + Math.sin(t * 1.9) * 2.5;
    const driftRot = Math.sin(t * 0.7) * 0.0045;

    // Whip-zoom outgoing acceleration in last 180ms of shot if enabled
    let whipZoom = 1.0;
    let whipBlur = 0;
    if (shot.transitionOut === "whipZoom" && shot.end - t < 0.18) {
      const wp = 1 - (shot.end - t) / 0.18;
      const we = wp * wp * wp;
      whipZoom = 1 + we * 0.55;
      whipBlur = we * 8;
    }

    const cam = shot.camera || {};
    const zoomFrom = cam.zoomFrom ?? 1.04;
    const zoomTo = cam.zoomTo ?? 1.16;
    const panXFrom = cam.panXFrom ?? 0;
    const panXTo = cam.panXTo ?? 0;
    const panYFrom = cam.panYFrom ?? 0;
    const panYTo = cam.panYTo ?? 0;
    const tiltFrom = cam.tiltFrom ?? 0;
    const tiltTo = cam.tiltTo ?? 0;

    // Recoil camera kickback punch
    const recoilZoom =
      elapsedShot >= 0 && elapsedShot < 0.22
        ? Math.sin((elapsedShot / 0.22) * Math.PI) * 0.08
        : 0;

    const zoom = (zoomFrom + (zoomTo - zoomFrom) * easedP + recoilZoom) * whipZoom;
    const panX = panXFrom + (panXTo - panXFrom) * easedP + driftX;
    const panY = panYFrom + (panYTo - panYFrom) * easedP + driftY;
    const tilt = tiltFrom + (tiltTo - tiltFrom) * easedP + driftRot;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#0E1322";
    ctx.fillRect(0, 0, w, h);

    // ---- LAYER 1: PAINTERLY BACKGROUND OR FULL-SCENE ILLUSTRATED KEYFRAME ----
    ctx.save();
    const bgParallax = shot.fullScene ? 1.0 : 0.35;
    const bgZoom = shot.fullScene ? zoom : 1 + (zoom - 1) * 0.55;
    ctx.translate(
      w * 0.5 + panX * bgParallax + shake.x * (shot.fullScene ? 1.0 : 0.45),
      h * 0.5 + panY * bgParallax + shake.y * (shot.fullScene ? 1.0 : 0.45)
    );
    ctx.rotate((shot.fullScene ? tilt : tilt * 0.35) + shake.rot * (shot.fullScene ? 1.0 : 0.45));
    ctx.scale(bgZoom, bgZoom);
    const bgImg = this.assets[shot.background];
    if (bgImg && bgImg.complete) {
      const totalBlur = (shot.bgBlur || 0) + whipBlur;
      if (totalBlur > 0.3) ctx.filter = `blur(${totalBlur.toFixed(1)}px)`;
      const scaleCover = Math.max(w / bgImg.naturalWidth, h / bgImg.naturalHeight) * 1.06;
      const bw = bgImg.naturalWidth * scaleCover;
      const bh = bgImg.naturalHeight * scaleCover;
      ctx.drawImage(bgImg, -bw * 0.5, -bh * 0.5, bw, bh);
      ctx.filter = "none";
    }
    ctx.restore();

    // ---- LAYER 2: VOLUMETRIC LIGHT & FLOATING DUST ----
    if (shot.volumetricLight) {
      drawVolumetricLight(ctx, w, h, t, shot.volumetricLight);
    }
    drawDustMotes(ctx, w, h, t, shot.dustCount ?? 36);

    // ---- LAYER 3: MULTI-POSE ILLUSTRATED ACTORS (Depth 1.0) ----
    if (shot.actors?.length) {
      ctx.save();
      ctx.translate(w * 0.5 + panX + shake.x, h * 0.5 + panY + shake.y);
      ctx.rotate(tilt + shake.rot);
      ctx.scale(zoom, zoom);
      ctx.translate(-w * 0.5, -h * 0.5);
      if (whipBlur > 0.3) ctx.filter = `blur(${whipBlur.toFixed(1)}px)`;

      const recoil =
        elapsedShot >= 0 && elapsedShot < 0.28
          ? Math.sin((elapsedShot / 0.28) * Math.PI)
          : 0;

      for (const actor of shot.actors) {
        const enterDur = actor.enterDur || 0.34;
        const enterP = Math.max(0, Math.min(1, localT / enterDur));
        const enterEased = actor.enterFrom ? ease(actor.enterEasing || "snappyOvershoot", enterP) : 1;

        const ax =
          actor.enterFrom === "left"
            ? actor.x - (1 - enterEased) * 440
            : actor.enterFrom === "right"
            ? actor.x + (1 - enterEased) * 440
            : actor.x;
        const ay =
          actor.enterFrom === "bottom"
            ? actor.y + (1 - enterEased) * 380
            : actor.y;

        // Multi-pose illustrated keyframe selection + snap-in pop scale!
        let activeAsset = actor.asset;
        let posePop = 1.0;
        let poseTilt = 0;
        if (Array.isArray(actor.poses) && actor.poses.length > 0) {
          let activePose = actor.poses[0];
          for (const p of actor.poses) {
            if (localT >= p.at) activePose = p;
          }
          activeAsset = activePose.asset;
          const sinceSwap = localT - activePose.at;
          if (sinceSwap >= 0 && sinceSwap < 0.16 && activePose.at > 0) {
            const sp = ease("snappyOvershoot", sinceSwap / 0.16);
            posePop = 0.92 + 0.08 * sp + (activePose.popBoost || 0) * (1 - sinceSwap / 0.16);
            poseTilt = (activePose.kickTilt || 0) * (1 - sinceSwap / 0.16);
          }
        }

        if (actor.type === "cutout") {
          const img = this.assets[activeAsset];
          drawCutoutCharacter(
            ctx,
            img,
            {
              ...actor,
              x: ax,
              y: ay,
              scale: (actor.scale || 1.0) * posePop,
              swayAmp: (actor.swayAmp ?? 0.012) + Math.abs(poseTilt),
              recoil: actor.reactToShot ? recoil : 0,
            },
            charTime
          );
        } else if (actor.type === "hero_rig") {
          let expr = this.expressionOverride || actor.expression || "cold_stare";
          if (!this.expressionOverride && actor.blinkEvery) {
            if (t % actor.blinkEvery > actor.blinkEvery - 0.14) expr = "blink";
          }
          drawHeroGunslingerRig(
            ctx,
            { ...actor, x: ax, y: ay, expression: expr, recoil: actor.reactToShot ? recoil : 0 },
            charTime
          );
        }
      }
      ctx.restore();
    }

    // ---- LAYER 3.5: RADIAL SPEED LINES ON HIGH-TENSION BEATS ----
    if (shot.speedLines) {
      drawSpeedLines(ctx, w, h, t, shot.speedLines, shot.gunshotOrigin || { x: w * 0.5, y: h * 0.45 });
    }

    // ---- LAYER 4: TRUE 2.5D FOREGROUND OCCLUSION (Doors / Pillars moving 2.3x faster) ----
    if (shot.foreground) {
      drawForegroundDepth(ctx, w, h, shot.foreground, progress, panX, panY);
    }

    // ---- LAYER 5: GUNSHOT IMPACT FRAME, MUZZLE FLASH & BILLOWING SMOKE ----
    if (elapsedShot >= 0) {
      drawGunshotFX(ctx, w, h, elapsedShot, shot.gunshotOrigin || { x: w * 0.54, y: h * 0.55 });
    }

    // ---- LAYER 6: TRANSITION FLASH ----
    if (shot.transitionOut === "flash" && shot.end - t < 0.12) {
      const f = 1 - (shot.end - t) / 0.12;
      ctx.fillStyle = `rgba(255, 240, 200, ${(f * 0.72).toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
    }

    // ---- LAYER 7: FILM VIGNETTE & ANALOG GRAIN ----
    drawFilmPostProcess(ctx, w, h, t, 0.045, 0.42);

    // ---- LAYER 8: SYNCED ZELVA GOLD-YELLOW SUBTITLES ----
    drawZelvaSubtitle(ctx, w, h, t, this.storyboard.subtitles || []);
  }
}
