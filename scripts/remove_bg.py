#!/usr/bin/env python3
"""
Chroma-key background remover with green-spill suppression for Zelva-style
2D ink-outlined character illustrations generated on solid #00FF00 backdrops.
"""
import argparse
import numpy as np
from PIL import Image, ImageFilter


def remove_chroma_green(input_path: str, output_path: str, threshold: float = 0.22, softness: float = 0.14):
    img = Image.open(input_path).convert("RGBA")
    arr = np.array(img, dtype=np.float32) / 255.0
    r, g, b, a = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2], arr[:, :, 3]

    # Measure how strongly green dominates red and blue
    max_rb = np.maximum(r, b)
    green_excess = g - max_rb

    # Also detect bright pure green regions even near anti-aliased edges
    is_green_hue = (g > 0.35) & (green_excess > 0.08)

    # Smooth alpha ramp: 1.0 (opaque) below threshold, 0.0 (transparent) above threshold + softness
    alpha = 1.0 - np.clip((green_excess - threshold) / max(softness, 1e-5), 0.0, 1.0)

    # Preserve solid dark ink outlines cleanly
    luminance = 0.299 * r + 0.587 * g + 0.114 * b
    dark_ink = luminance < 0.18
    alpha = np.where(dark_ink & (green_excess < 0.30), 1.0, alpha)

    # Despill green fringe on semi-transparent edge pixels
    despill_mask = is_green_hue & (alpha > 0.0) & (alpha < 0.99)
    g_despilled = np.where(despill_mask, np.minimum(g, max_rb * 1.02), g)

    # Also suppress minor green bounce on dark outline edges
    edge_bounce = (green_excess > 0.06) & (alpha > 0.0) & (luminance < 0.35)
    g_despilled = np.where(edge_bounce, np.minimum(g_despilled, max_rb), g_despilled)

    out = np.stack([r, g_despilled, b, alpha * a], axis=-1)
    out_img = Image.fromarray(np.clip(out * 255.0, 0, 255).astype(np.uint8), "RGBA")

    # Slight alpha edge feathering (0.5px) to avoid jagged cutouts
    r_c, g_c, b_c, a_c = out_img.split()
    a_c = a_c.filter(ImageFilter.GaussianBlur(radius=0.5))
    out_img = Image.merge("RGBA", (r_c, g_c, b_c, a_c))

    # Trim fully transparent margins with small padding
    bbox = out_img.getbbox()
    if bbox:
        pad = 8
        x0 = max(0, bbox[0] - pad)
        y0 = max(0, bbox[1] - pad)
        x1 = min(out_img.width, bbox[2] + pad)
        y1 = min(out_img.height, bbox[3] + pad)
        out_img = out_img.crop((x0, y0, x1, y1))

    out_img.save(output_path, "PNG")
    print(f"Saved transparent cutout: {output_path} ({out_img.width}x{out_img.height})")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Remove #00FF00 chroma green from character illustrations.")
    parser.add_argument("input", help="Input image path")
    parser.add_argument("output", help="Output transparent PNG path")
    parser.add_argument("--threshold", type=float, default=0.16)
    parser.add_argument("--softness", type=float, default=0.12)
    args = parser.parse_args()
    remove_chroma_green(args.input, args.output, args.threshold, args.softness)
