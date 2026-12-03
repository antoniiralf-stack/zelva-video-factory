#!/usr/bin/env python3
"""
Procedural royalty-free Western / cinematic SFX synthesizer (zero cost, pure NumPy + wave).
Generates:
  - assets/sfx/gunshot.wav (punchy revolver crack + sub thump + canyon echo tail)
  - assets/sfx/ambience.wav (moody Western low drone + soft wind bed)
"""
import os
import wave
import numpy as np

SR = 44100


def save_wav(path: str, samples: np.ndarray):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    peak = np.max(np.abs(samples)) + 1e-9
    norm = np.clip(samples / max(peak, 1.0), -1.0, 1.0)
    pcm = (norm * 32767).astype(np.int16)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())
    print(f"Generated SFX: {path} ({len(samples)/SR:.2f}s)")


def make_gunshot(dur=1.4):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    rng = np.random.default_rng(42)
    noise = rng.standard_normal(len(t))

    # Sharp metallic crack + low punch
    crack = noise * np.exp(-t * 34.0) * 1.15
    thump = np.sin(2 * np.pi * (140 * np.exp(-t * 14.0) + 38) * t) * np.exp(-t * 12.0) * 0.95
    # Low-pass rumble tail via simple moving average
    kernel = np.ones(18) / 18.0
    rumble = np.convolve(noise, kernel, mode="same") * np.exp(-t * 3.8) * 0.65

    sig = crack + thump + rumble
    # Canyon slapback echo at 0.22s
    echo_delay = int(0.22 * SR)
    echo = np.zeros_like(sig)
    echo[echo_delay:] = sig[:-echo_delay] * 0.28
    return np.tanh((sig + echo) * 1.4) * 0.9


def make_western_ambience(dur=14.0):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    rng = np.random.default_rng(7)
    # Subtle dark tension drone (D2 + A2)
    drone = (
        0.35 * np.sin(2 * np.pi * 73.42 * t)
        + 0.22 * np.sin(2 * np.pi * 110.0 * t + 0.4)
        + 0.12 * np.sin(2 * np.pi * 146.83 * t) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.18 * t))
    )
    # Soft filtered desert wind
    wind_raw = rng.standard_normal(len(t))
    kernel = np.ones(90) / 90.0
    wind = np.convolve(wind_raw, kernel, mode="same") * (0.28 + 0.12 * np.sin(2 * np.pi * 0.25 * t))
    sig = (drone * 0.35 + wind * 0.55) * 0.32
    # Fade in/out
    fade = int(0.4 * SR)
    sig[:fade] *= np.linspace(0, 1, fade)
    sig[-fade:] *= np.linspace(1, 0, fade)
    return sig


if __name__ == "__main__":
    base = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    save_wav(os.path.join(base, "assets/sfx/gunshot.wav"), make_gunshot())
    save_wav(os.path.join(base, "assets/sfx/ambience.wav"), make_western_ambience())
