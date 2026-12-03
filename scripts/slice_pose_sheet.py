#!/usr/bin/env python3
"""
Slices a 2x2 chroma-key (#00FF00) character pose sheet into 4 individual
transparent PNG files using remove_bg.py's spill-suppressed chroma keying.
"""
import argparse
import os
from PIL import Image
from remove_bg import remove_chroma_green


def slice_2x2_sheet(input_path: str, out_dir: str, names: list[str], threshold: float = 0.16, softness: float = 0.12):
    os.makedirs(out_dir, exist_ok=True)
    img = Image.open(input_path).convert("RGB")
    w, h = img.size
    hw, hh = w // 2, h // 2
    boxes = [
        (0, 0, hw, hh),      # top-left
        (hw, 0, w, hh),      # top-right
        (0, hh, hw, h),      # bottom-left
        (hw, hh, w, h),      # bottom-right
    ]
    for name, box in zip(names, boxes):
        tmp_path = os.path.join(out_dir, f"_tmp_{name}.png")
        out_path = os.path.join(out_dir, f"{name}.png")
        crop = img.crop(box)
        crop.save(tmp_path)
        remove_chroma_green(tmp_path, out_path, threshold=threshold, softness=softness)
        os.remove(tmp_path)


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("input", help="2x2 pose sheet image path")
    p.add_argument("--out-dir", default="assets/characters")
    p.add_argument("--names", nargs=4, required=True, help="4 output pose basenames (TL TR BL BR)")
    args = p.parse_args()
    slice_2x2_sheet(args.input, args.out_dir, args.names)
