#!/usr/bin/env python3
"""
Extract ONLY the illustration/picture portion (no title cloud, no text lines)
from all 20 Level 1 (Basic) reading images using pure Python Pillow.

Outputs lightweight web illustrations (~20-45 KB each) into:
  public/reading/level-1-pics/
and generates a contact sheet for visual QA.
"""

from __future__ import annotations

import colorsys
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
SRC_DIR = ROOT / "public" / "reading" / "level-1"
OUT_DIR = ROOT / "public" / "reading" / "level-1-pics"
QA_SHEET = Path(
    r"C:\Users\dell\.gemini\antigravity\brain\05017559-a9a4-4b68-a9f1-e05fd550a440\scratch\level1_pics_qa.jpg"
)

# Per-file initial search band (x1, y1, x2, y2) as fractions of (w, h)
# Tuned to strictly exclude the yellow title cloud above and sentence #1 below.
CUSTOM_BANDS: dict[str, tuple[float, float, float, float]] = {
    "01-horse.jpg": (0.12, 0.21, 0.88, 0.50),
    "02-cow.jpg": (0.12, 0.21, 0.88, 0.50),
    "03-apple.jpg": (0.12, 0.21, 0.88, 0.50),
    "04-mango.jpg": (0.12, 0.21, 0.88, 0.50),
    "05-sun.jpg": (0.12, 0.21, 0.88, 0.50),
    "18-dog.jpg": (0.20, 0.20, 0.80, 0.375),
    "19-cat.jpg": (0.12, 0.225, 0.90, 0.52),
    "20-school.jpg": (0.22, 0.19, 0.78, 0.46),
}
DEFAULT_BAND = (0.12, 0.21, 0.88, 0.415)

TARGET_W = 640
TARGET_H = 480


def find_illustration_bbox(band_rgb: Image.Image) -> tuple[int, int, int, int]:
    """
    Locate the tight bounding box of the colored/outlined drawing inside the band,
    ignoring pale notebook paper and faint horizontal blue ruled lines.
    """
    w, h = band_rgb.size
    # Work on a downscaled copy for speed
    sw = 240
    sh = max(1, int(round(h * (sw / float(w)))))
    small = band_rgb.resize((sw, sh), Image.Resampling.BILINEAR)
    px = small.load()

    # Count non-paper pixels per row and column
    # Ruled lines are thin pale blue/gray across the full width; drawings have
    # higher saturation or darker outlines clustered in the center.
    col_counts = [0] * sw
    row_counts = [0] * sh

    for y in range(sh):
        row_hits = 0
        for x in range(sw):
            r, g, b = px[x, y]
            _, sat, val = colorsys.rgb_to_hsv(r / 255.0, g / 255.0, b / 255.0)
            lum = (r + g + b) / 3.0
            # Drawing pixel: either colorful (sat > 0.20) or dark outline (lum < 140)
            if (sat > 0.20 and val < 0.96) or lum < 140:
                col_counts[x] += 1
                row_hits += 1
        row_counts[y] = row_hits

    # Thresholds to ignore isolated specks / faint ruled lines
    xs = [x for x, c in enumerate(col_counts) if c >= 3]
    ys = [y for y, c in enumerate(row_counts) if c >= 3]

    if not xs or not ys:
        return (0, 0, w, h)

    sx = w / float(sw)
    sy = h / float(sh)

    x1 = max(0, int(min(xs) * sx) - 18)
    y1 = max(0, int(min(ys) * sy) - 18)
    x2 = min(w, int((max(xs) + 1) * sx) + 18)
    y2 = min(h, int((max(ys) + 1) * sy) + 18)
    return (x1, y1, x2, y2)


def make_clean_card_picture(crop: Image.Image) -> Image.Image:
    """Place the cropped drawing centered on a crisp white 4:3 canvas."""
    canvas = Image.new("RGB", (TARGET_W, TARGET_H), (255, 255, 255))
    inner_w = TARGET_W - 24
    inner_h = TARGET_H - 24
    resized = crop.copy()
    resized.thumbnail((inner_w, inner_h), Image.Resampling.LANCZOS)
    ox = (TARGET_W - resized.width) // 2
    oy = (TARGET_H - resized.height) // 2
    canvas.paste(resized, (ox, oy))
    return canvas


def main() -> int:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    files = sorted(p for p in SRC_DIR.iterdir() if p.is_file() and p.suffix.lower() in {".jpg", ".jpeg", ".png"})
    if not files:
        raise FileNotFoundError(f"No images in {SRC_DIR}")

    previews: list[tuple[str, Image.Image, int]] = []
    total_kb = 0.0

    for fp in files:
        im = Image.open(fp).convert("RGB")
        w, h = im.size
        bx1, by1, bx2, by2 = CUSTOM_BANDS.get(fp.name, DEFAULT_BAND)
        band = im.crop((int(w * bx1), int(h * by1), int(w * bx2), int(h * by2)))
        bbox = find_illustration_bbox(band)
        cropped = band.crop(bbox)
        final_img = make_clean_card_picture(cropped)

        out_path = OUT_DIR / fp.name
        final_img.save(out_path, format="JPEG", quality=85, optimize=True, progressive=True)
        size_bytes = out_path.stat().st_size
        total_kb += size_bytes / 1024.0
        previews.append((fp.name, final_img, size_bytes))
        print(f"{fp.name:20s} -> {final_img.size[0]}x{final_img.size[1]}  {size_bytes/1024:5.1f} KB")

    # Build 5x4 QA contact sheet
    cols, rows = 5, 4
    cw, ch = 340, 285
    sheet = Image.new("RGB", (cols * cw, rows * ch), (245, 247, 250))
    draw = ImageDraw.Draw(sheet)
    for idx, (name, img, sz) in enumerate(previews):
        thumb = img.copy()
        thumb.thumbnail((cw - 16, ch - 36), Image.Resampling.LANCZOS)
        x = (idx % cols) * cw + 8
        y = (idx // cols) * ch + 28
        sheet.paste(thumb, (x, y))
        draw.text((x + 2, (idx // cols) * ch + 6), f"{name} ({sz/1024:.0f}KB)", fill=(20, 20, 20))

    QA_SHEET.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(QA_SHEET, quality=88)
    print(f"\nExtracted {len(previews)} illustrations | Total: {total_kb:.1f} KB (avg {total_kb/len(previews):.1f} KB each)")
    print(f"QA sheet -> {QA_SHEET}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
