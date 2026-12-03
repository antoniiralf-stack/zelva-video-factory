/**
 * engine/characters.js
 * Hybrid character renderer for Zelva 2.5D style:
 * 1) Illustrated transparent PNG cutouts (Route B Hybrid Pro) animated with 2.5D breathing,
 *    squash/stretch, head-tilt, recoil kickback, and optional rim glow.
 * 2) Layered Zelva-style Hero Gunslinger vector rig with 20 swappable facial expressions
 *    for lip-sync, blinks, and dramatic emotional close-ups.
 */

export const EXPRESSION_LIST = [
  { id: "neutral", label: "Neutro" },
  { id: "cold_stare", label: "Mirada Fría" },
  { id: "furious", label: "Furioso" },
  { id: "scared", label: "Asustado" },
  { id: "crying", label: "Llorando" },
  { id: "smirk", label: "Sonrisa Irónica" },
  { id: "laughing", label: "Carcajada" },
  { id: "shocked", label: "Impactado" },
  { id: "squinting", label: "Entrecerrado" },
  { id: "determined", label: "Determinado" },
  { id: "talking_a", label: "Hablando (A)" },
  { id: "talking_e", label: "Hablando (E)" },
  { id: "talking_o", label: "Hablando (O)" },
  { id: "blink", label: "Parpadeo" },
  { id: "winking", label: "Guiño" },
  { id: "grit", label: "Apretando Dientes" },
  { id: "suspicious", label: "Sospechoso" },
  { id: "yelling", label: "Gritando" },
  { id: "relief", label: "Alivio" },
  { id: "dead", label: "Derrotado" },
];

/**
 * Draw an illustrated transparent PNG character cutout (Route B Hybrid Pro)
 * with subtle 2.5D breathing, sway, squash/stretch, and gunshot recoil.
 */
export function drawCutoutCharacter(ctx, img, cfg, animTime) {
  if (!img || !img.complete) return;
  const {
    x = 540,
    y = 1480,
    scale = 1.0,
    flipX = false,
    breatheAmp = 0.014,
    swayAmp = 0.012,
    recoil = 0,
    tintShadow = 0,
    blurPx = 0,
  } = cfg;

  const breathe = Math.sin(animTime * 2.8) * breatheAmp;
  const sway = Math.sin(animTime * 1.45) * swayAmp;
  const sx = (flipX ? -1 : 1) * scale * (1 - breathe * 0.45 + recoil * 0.04);
  const sy = scale * (1 + breathe - recoil * 0.05);

  ctx.save();
  if (blurPx > 0.3) ctx.filter = `blur(${blurPx.toFixed(1)}px)`;
  ctx.translate(x - recoil * 28 * (flipX ? -1 : 1), y + recoil * 18);
  ctx.rotate(sway - recoil * 0.07 * (flipX ? -1 : 1));
  ctx.scale(sx, sy);

  // Anchor at bottom-center so breathing expands naturally upward
  const drawW = img.naturalWidth || img.width;
  const drawH = img.naturalHeight || img.height;
  ctx.drawImage(img, -drawW * 0.5, -drawH, drawW, drawH);

  // Optional dramatic lighting tint overlay
  if (tintShadow > 0.01) {
    ctx.globalCompositeOperation = "source-atop";
    ctx.fillStyle = `rgba(20, 28, 56, ${tintShadow.toFixed(2)})`;
    ctx.fillRect(-drawW * 0.5, -drawH, drawW, drawH);
  }
  ctx.restore();
}

/**
 * Draw a Zelva-style facial expression (20 presets) centered at (0, 0) in head local coordinates.
 */
export function drawZelvaFace(ctx, expression = "cold_stare", opts = {}) {
  const { skinBase = "#E97A92", skinShadow = "#9B3B54", blush = "#D94E6A" } = opts;

  // Rosy cheek blushes (signature Zelva look)
  ctx.save();
  ctx.fillStyle = blush;
  ctx.globalAlpha = expression === "crying" || expression === "scared" ? 0.65 : 0.42;
  ctx.beginPath();
  ctx.ellipse(-46, 22, 22, 13, 0, 0, Math.PI * 2);
  ctx.ellipse(46, 22, 22, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Subtle nose bridge + comic ink hatch
  ctx.save();
  ctx.strokeStyle = "#0E0E12";
  ctx.lineWidth = 3.2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(-4, 16);
  ctx.lineTo(7, 20);
  ctx.stroke();

  // Nose shadow wedge
  ctx.fillStyle = skinShadow;
  ctx.globalAlpha = 0.45;
  ctx.beginPath();
  ctx.moveTo(0, -12);
  ctx.lineTo(9, 18);
  ctx.lineTo(-2, 16);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Fine comic cross-hatch under cheekbones
  ctx.save();
  ctx.strokeStyle = "#0E0E12";
  ctx.lineWidth = 1.6;
  ctx.globalAlpha = 0.55;
  for (let side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(side * (42 + i * 5), 24 + i * 4);
      ctx.lineTo(side * (50 + i * 5), 31 + i * 4);
      ctx.stroke();
    }
  }
  ctx.restore();

  // ---- EYES ----
  const drawEye = (cx, side) => {
    ctx.save();
    ctx.translate(cx, -14);
    ctx.strokeStyle = "#0E0E12";
    ctx.lineWidth = 3.2;
    ctx.lineCap = "round";

    if (expression === "blink" || expression === "relief") {
      ctx.beginPath();
      ctx.moveTo(-16, 2);
      ctx.quadraticCurveTo(0, expression === "relief" ? -6 : 8, 16, 2);
      ctx.stroke();
    } else if (expression === "winking" && side === 1) {
      ctx.beginPath();
      ctx.moveTo(-15, 2);
      ctx.quadraticCurveTo(0, -8, 15, 3);
      ctx.stroke();
    } else if (expression === "dead") {
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-12, -10); ctx.lineTo(12, 10);
      ctx.moveTo(12, -10); ctx.lineTo(-12, 10);
      ctx.stroke();
    } else if (expression === "laughing") {
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 4, 14, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else {
      const wide = expression === "scared" || expression === "shocked" || expression === "crying";
      const narrow = expression === "cold_stare" || expression === "squinting" || expression === "furious" || expression === "determined" || expression === "suspicious";
      const ry = wide ? 17 : narrow ? 8 : 12;

      // Sclera
      ctx.fillStyle = "#F9F4EE";
      ctx.beginPath();
      ctx.ellipse(0, 0, 17, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Iris (icy Zelva blue)
      const pupilR = wide ? 5 : 7;
      ctx.fillStyle = "#5B9BD5";
      ctx.beginPath();
      ctx.arc(0, 1, Math.min(ry - 1, 9), 0, Math.PI * 2);
      ctx.fill();

      // Pupil
      ctx.fillStyle = "#0E0E12";
      ctx.beginPath();
      ctx.arc(0, 1, Math.min(ry - 2, pupilR * 0.65), 0, Math.PI * 2);
      ctx.fill();

      // Crisp specular highlight
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(-3, -2, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Heavy upper eyelid shadow for cold/furious stares
      if (narrow) {
        ctx.fillStyle = skinBase;
        ctx.beginPath();
        ctx.rect(-19, -20, 38, 15);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-18, -5);
        ctx.lineTo(18, -5);
        ctx.stroke();
      }
    }

    // Tears for crying/scared
    if (expression === "crying") {
      ctx.fillStyle = "rgba(142, 208, 255, 0.85)";
      ctx.strokeStyle = "#3E7EB3";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(side * 6, 18, 5, 11, side * 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  };

  drawEye(-34, -1);
  drawEye(34, 1);

  // ---- EYEBROWS ----
  ctx.save();
  ctx.strokeStyle = "#0E0E12";
  ctx.fillStyle = "#D4A82C";
  ctx.lineWidth = 3;
  for (let side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * 34, -34);
    let angle = 0;
    let dy = 0;
    if (expression === "furious" || expression === "yelling" || expression === "grit") {
      angle = side * -0.34;
      dy = 5;
    } else if (expression === "cold_stare" || expression === "determined" || expression === "squinting") {
      angle = side * -0.18;
      dy = 4;
    } else if (expression === "scared" || expression === "crying") {
      angle = side * 0.28;
      dy = -4;
    } else if (expression === "shocked") {
      dy = -9;
    } else if (expression === "suspicious" && side === 1) {
      angle = -0.22;
      dy = -6;
    }
    ctx.translate(0, dy);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.roundRect(-20, -5, 40, 9, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  // ---- MOUTH ----
  ctx.save();
  ctx.translate(0, 46);
  ctx.strokeStyle = "#0E0E12";
  ctx.lineWidth = 3.5;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  switch (expression) {
    case "smirk":
    case "winking":
      ctx.beginPath();
      ctx.moveTo(-22, 3);
      ctx.quadraticCurveTo(6, 6, 26, -7);
      ctx.stroke();
      break;
    case "laughing":
      ctx.fillStyle = "#1E0B14";
      ctx.beginPath();
      ctx.moveTo(-28, -6);
      ctx.lineTo(28, -6);
      ctx.quadraticCurveTo(24, 24, 0, 24);
      ctx.quadraticCurveTo(-24, 24, -28, -6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(-22, -5, 44, 9);
      ctx.strokeRect(-22, -5, 44, 9);
      break;
    case "furious":
    case "grit":
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.roundRect(-26, -8, 52, 17, 5);
      ctx.fill();
      ctx.stroke();
      for (let gx = -16; gx <= 16; gx += 8) {
        ctx.beginPath();
        ctx.moveTo(gx, -8);
        ctx.lineTo(gx, 9);
        ctx.stroke();
      }
      break;
    case "yelling":
    case "scared":
    case "crying":
      ctx.fillStyle = "#1E0B14";
      ctx.beginPath();
      ctx.roundRect(-24, -10, 48, 28, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(-19, -9, 38, 8);
      break;
    case "shocked":
    case "talking_o":
      ctx.fillStyle = "#1E0B14";
      ctx.beginPath();
      ctx.ellipse(0, 3, 13, 17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    case "talking_a":
      ctx.fillStyle = "#1E0B14";
      ctx.beginPath();
      ctx.ellipse(0, 4, 20, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#E97A92";
      ctx.beginPath();
      ctx.ellipse(0, 11, 11, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    case "talking_e":
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.roundRect(-22, -5, 44, 12, 4);
      ctx.fill();
      ctx.stroke();
      break;
    case "dead":
      ctx.beginPath();
      ctx.moveTo(-20, 4);
      ctx.quadraticCurveTo(0, -6, 20, 4);
      ctx.stroke();
      break;
    case "relief":
      ctx.beginPath();
      ctx.moveTo(-20, -2);
      ctx.quadraticCurveTo(0, 12, 20, -2);
      ctx.stroke();
      break;
    default: // neutral, cold_stare, determined, squinting, suspicious
      ctx.beginPath();
      ctx.moveTo(-22, 2);
      ctx.quadraticCurveTo(0, -2, 22, 3);
      ctx.stroke();
      // Lower lip shadow line
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-10, 10);
      ctx.lineTo(10, 10);
      ctx.stroke();
  }
  ctx.restore();
}

/**
 * Draw the complete layered Zelva-style Hero Gunslinger character rig
 * (waist-up cowboy with messy blonde hair, cowboy hat, blue denim shirt,
 * black bandana, optional aiming revolver arm, and live expression swapping).
 */
export function drawHeroGunslingerRig(ctx, cfg, animTime) {
  const {
    x = 540,
    y = 1600,
    scale = 1.0,
    expression = "cold_stare",
    aiming = true,
    recoil = 0,
    rimColor = "#FF9F43",
    headOnly = false,
  } = cfg;

  const breathe = Math.sin(animTime * 2.6) * 6;
  const headBob = Math.sin(animTime * 2.6 - 0.5) * 4;
  const ink = "#0E0E12";

  ctx.save();
  ctx.translate(x, y + breathe);
  ctx.scale(scale, scale);

  if (!headOnly) {
    // ---- TORSO & BLUE DENIM SHIRT (Zelva Pistol Pete palette) ----
    ctx.save();
    ctx.translate(0, -180);

    // Coat / Denim jacket body
    ctx.fillStyle = "#3F78B8";
    ctx.strokeStyle = ink;
    ctx.lineWidth = 5;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(-165, 220);
    ctx.lineTo(-145, -75);
    ctx.quadraticCurveTo(-135, -135, -52, -155);
    ctx.lineTo(52, -155);
    ctx.quadraticCurveTo(135, -135, 145, -75);
    ctx.lineTo(165, 220);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cel-shading right shadow block on shirt
    ctx.fillStyle = "#264F82";
    ctx.beginPath();
    ctx.moveTo(28, -152);
    ctx.quadraticCurveTo(132, -132, 143, -75);
    ctx.lineTo(162, 218);
    ctx.lineTo(42, 218);
    ctx.closePath();
    ctx.fill();

    // Warm rim highlight on left shoulder
    ctx.strokeStyle = rimColor;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-152, 140);
    ctx.lineTo(-142, -75);
    ctx.quadraticCurveTo(-132, -128, -54, -150);
    ctx.stroke();

    // Shirt placket, collar, pockets & comic fold lines
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, -138); ctx.lineTo(0, 215);
    ctx.stroke();
    // Pockets
    ctx.strokeRect(-102, -55, 68, 72);
    ctx.strokeRect(34, -55, 68, 72);
    // Bandana scarf
    ctx.fillStyle = "#191C26";
    ctx.beginPath();
    ctx.moveTo(-58, -158);
    ctx.lineTo(58, -158);
    ctx.lineTo(24, -76);
    ctx.lineTo(0, -34);
    ctx.lineTo(-24, -76);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Neck (rosy pink + deep shadow under chin)
    ctx.fillStyle = "#E97A92";
    ctx.fillRect(-38, -238, 76, 88);
    ctx.strokeRect(-38, -238, 76, 88);
    ctx.fillStyle = "#9B3B54";
    ctx.beginPath();
    ctx.moveTo(-38, -238);
    ctx.lineTo(38, -238);
    ctx.lineTo(38, -182);
    ctx.quadraticCurveTo(0, -172, -38, -200);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // ---- HEAD ----
  ctx.save();
  ctx.translate(0, headOnly ? 20 : -520 + headBob);
  ctx.rotate(Math.sin(animTime * 1.5) * 0.025 - recoil * 0.08);

  // Ears
  ctx.fillStyle = "#E97A92";
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4.5;
  for (let side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(side * 98, 4, 22, 32, side * 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Angular jaw / head shape
  ctx.fillStyle = "#E97A92";
  ctx.beginPath();
  ctx.moveTo(-94, -55);
  ctx.lineTo(94, -55);
  ctx.lineTo(88, 32);
  ctx.quadraticCurveTo(70, 90, 0, 108);
  ctx.quadraticCurveTo(-70, 90, -88, 32);
  ctx.closePath();
  ctx.fill();

  // Flat 2-tone cel shadow on right side of face
  ctx.fillStyle = "#C95D76";
  ctx.beginPath();
  ctx.moveTo(46, -54);
  ctx.lineTo(93, -54);
  ctx.lineTo(87, 32);
  ctx.quadraticCurveTo(68, 88, 0, 107);
  ctx.quadraticCurveTo(42, 74, 52, 22);
  ctx.closePath();
  ctx.fill();

  // Re-stroke head outline crisply
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4.8;
  ctx.beginPath();
  ctx.moveTo(-94, -55);
  ctx.lineTo(94, -55);
  ctx.lineTo(88, 32);
  ctx.quadraticCurveTo(70, 90, 0, 108);
  ctx.quadraticCurveTo(-70, 90, -88, 32);
  ctx.closePath();
  ctx.stroke();

  // Face expression (20 presets!)
  drawZelvaFace(ctx, expression);

  // Messy blonde Zelva hair bangs
  ctx.fillStyle = "#E7C547";
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-104, -46);
  ctx.lineTo(-92, -102);
  ctx.lineTo(92, -102);
  ctx.lineTo(104, -46);
  ctx.lineTo(76, -66);
  ctx.lineTo(62, -32);
  ctx.lineTo(36, -62);
  ctx.lineTo(14, -26);
  ctx.lineTo(-10, -64);
  ctx.lineTo(-38, -28);
  ctx.lineTo(-64, -64);
  ctx.lineTo(-82, -32);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Worn Tan Cowboy Hat (only when not showing clean expression icon)
  if (!headOnly) {
    // Hat brim
    ctx.fillStyle = "#B67D3E";
    ctx.strokeStyle = ink;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-195, -82);
    ctx.quadraticCurveTo(-110, -45, 0, -56);
    ctx.quadraticCurveTo(110, -45, 195, -82);
    ctx.quadraticCurveTo(160, -124, 95, -112);
    ctx.lineTo(-95, -112);
    ctx.quadraticCurveTo(-160, -124, -195, -82);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Hat crown
    ctx.fillStyle = "#A36B30";
    ctx.beginPath();
    ctx.moveTo(-98, -96);
    ctx.lineTo(-76, -195);
    ctx.quadraticCurveTo(0, -172, 76, -195);
    ctx.lineTo(98, -96);
    ctx.quadraticCurveTo(0, -78, -98, -96);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Hat leather band
    ctx.fillStyle = "#2E1C12";
    ctx.beginPath();
    ctx.moveTo(-96, -96);
    ctx.quadraticCurveTo(0, -78, 96, -96);
    ctx.lineTo(93, -116);
    ctx.quadraticCurveTo(0, -98, -93, -116);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Warm rim light along hat edge
    ctx.strokeStyle = rimColor;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-188, -86);
    ctx.quadraticCurveTo(-140, -114, -82, -112);
    ctx.lineTo(-73, -190);
    ctx.stroke();
  }
  ctx.restore();

  // ---- AIMING FOREGROUND REVOLVER HAND (dramatic Zelva POV/foreshortening!) ----
  if (!headOnly && aiming) {
    ctx.save();
    ctx.translate(45, -185 - recoil * 42);
    ctx.rotate(-recoil * 0.24);
    ctx.scale(1 + recoil * 0.08, 1 + recoil * 0.08);

    // Forearm sleeve
    ctx.fillStyle = "#3F78B8";
    ctx.strokeStyle = ink;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(22, 42, 82, 130, 26);
    ctx.fill();
    ctx.stroke();

    // Pink comic hand gripping revolver
    ctx.fillStyle = "#E97A92";
    ctx.beginPath();
    ctx.ellipse(26, 28, 46, 36, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Steel Revolver pointed almost straight at camera (foreshortened barrel!)
    ctx.fillStyle = "#5F6B7A";
    ctx.beginPath();
    ctx.roundRect(-24, -64, 56, 86, 12);
    ctx.fill();
    ctx.stroke();

    // Cylinder
    ctx.fillStyle = "#7D8B9B";
    ctx.beginPath();
    ctx.arc(4, -20, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Foreshortened barrel + dark bore
    ctx.fillStyle = "#9BA8B8";
    ctx.beginPath();
    ctx.arc(4, -60, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#0A0C12";
    ctx.beginPath();
    ctx.arc(4, -60, 15, 0, Math.PI * 2);
    ctx.fill();

    // Front sight blade
    ctx.fillStyle = "#3C4652";
    ctx.fillRect(0, -96, 8, 16);
    ctx.strokeRect(0, -96, 8, 16);

    ctx.restore();
  }

  ctx.restore();
}
