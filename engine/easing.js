/**
 * engine/easing.js
 * Motion Graphs ("Gráficos de Movimiento") — Non-linear easing & physics curves
 * for Zelva-style 2.5D retro animation. Zero robotic linear movement.
 */

export function clamp01(t) {
  return Math.max(0, Math.min(1, t));
}

/** Exact cubic-bezier evaluator (matches CSS cubic-bezier(x1, y1, x2, y2)) */
export function cubicBezier(x1, y1, x2, y2) {
  const sampleX = (u) => ((1 - 3 * x2 + 3 * x1) * u + (3 * x2 - 6 * x1)) * u * u + 3 * x1 * u;
  const sampleY = (u) => ((1 - 3 * y2 + 3 * y1) * u + (3 * y2 - 6 * y1)) * u * u + 3 * y1 * u;
  const sampleDX = (u) => (3 * (1 - 3 * x2 + 3 * x1) * u + 2 * (3 * x2 - 6 * x1)) * u + 3 * x1;

  return function (t) {
    t = clamp01(t);
    if (t === 0 || t === 1) return t;
    let u = t;
    for (let i = 0; i < 6; i++) {
      const dx = sampleX(u) - t;
      if (Math.abs(dx) < 1e-5) break;
      const d = sampleDX(u);
      if (Math.abs(d) < 1e-6) break;
      u -= dx / d;
    }
    return sampleY(clamp01(u));
  };
}

export const CURVE_DEFS = {
  snappyOvershoot: {
    label: "Snappy Overshoot",
    desc: "Golpe rápido con ligero rebote al llegar (entradas, subtítulos, armas)",
    bezier: [0.22, 1.32, 0.36, 1.0],
    fn: (t) => {
      t = clamp01(t);
      const c1 = 1.70158;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    },
  },
  anticipation: {
    label: "Anticipation Pull",
    desc: "Retrocede antes de disparar hacia adelante (desenfunde, golpes, cortes)",
    bezier: [0.68, -0.55, 0.27, 1.55],
    fn: (t) => {
      t = clamp01(t);
      const c1 = 1.70158;
      const c3 = c1 + 1;
      return c3 * t * t * t - c1 * t * t;
    },
  },
  cinematicEase: {
    label: "Cinematic Push-In",
    desc: "Aceleración y frenado suave estilo lente de cine (zooms y paneos 2.5D)",
    bezier: [0.42, 0.0, 0.22, 1.0],
    fn: (t) => {
      t = clamp01(t);
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    },
  },
  impactOut: {
    label: "Impact Punch Out",
    desc: "Explosivo al inicio y freno brusco (disparos, retroceso, flashes)",
    bezier: [0.12, 0.96, 0.22, 1.0],
    fn: (t) => {
      t = clamp01(t);
      return 1 - Math.pow(1 - t, 4);
    },
  },
  dramaticIn: {
    label: "Dramatic Tension In",
    desc: "Arranca lento acumulando tensión y acelera al corte (whip zoom)",
    bezier: [0.7, 0.0, 0.9, 0.2],
    fn: (t) => {
      t = clamp01(t);
      return t * t * t;
    },
  },
  stepped12: {
    label: "Retro 2D (On Twos · 12fps)",
    desc: "Cuantizado en escalones para sensación auténtica de animación tradicional",
    bezier: [0.0, 0.0, 1.0, 1.0],
    fn: (t) => {
      t = clamp01(t);
      const steps = 12;
      return Math.min(1, Math.floor(t * steps) / steps);
    },
  },
};

export function ease(name, t) {
  const def = CURVE_DEFS[name] || CURVE_DEFS.cinematicEase;
  return def.fn(t);
}

/** Quantize time to retro animation fps ("on twos" = 12fps) */
export function quantizeTime(timeSec, fps = 12) {
  return Math.floor(timeSec * fps) / fps;
}

/** Damped deterministic camera shake for gunshots / heavy impacts */
export function cameraShake(elapsedSinceHit, intensity = 22, duration = 0.24) {
  if (elapsedSinceHit < 0 || elapsedSinceHit > duration) {
    return { x: 0, y: 0, rot: 0 };
  }
  const u = elapsedSinceHit / duration;
  const decay = Math.exp(-6.5 * u) * (1 - u);
  return {
    x: Math.sin(elapsedSinceHit * 92.0) * intensity * decay,
    y: Math.cos(elapsedSinceHit * 114.0) * intensity * 0.72 * decay,
    rot: Math.sin(elapsedSinceHit * 68.0) * 0.018 * decay,
  };
}
