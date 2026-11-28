#!/usr/bin/env python3
"""
Extract ONLY the illustration/picture portion (no title cloud, no text lines)
from all 20 Level 2 and 20 Level 3 reading images using pure Python Pillow.

Outputs lightweight web illustrations (~20-65 KB each) into:
  public/reading/level-2-pics/
  public/reading/level-3-pics/
and generates 2 QA contact sheets in scratch/ for visual inspection.
"""

from __future__ import annotations

import colorsys
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
QA_DIR = Path(
    r"C:\Users\dell\.gemini\antigravity\brain\05017559-a9a4-4b68-a9f1-e05fd550a440\scratch"
)

# Level 2 search bands (x1, y1, x2, y2) as fractions of (w, h)
# Cards 01-09 are tall (1536x2752) with header banner + cloud -> pic around 0.21..0.37
# Cards 10-20 are mostly IMG_ (shorter or tall without banner) -> cloud higher, pic around 0.17..0.39
LEVEL_2_CUSTOM: dict[str, tuple[float, float, float, float]] = {
    "01-rainbow.jpg": (0.18, 0.21, 0.82, 0.37),
    "02-butterfly.jpg": (0.20, 0.20, 0.80, 0.37),
    "03-train.jpg": (0.18, 0.21, 0.82, 0.37),
    "04-clock.jpg": (0.24, 0.21, 0.76, 0.37),
    "05-teacher.jpg": (0.20, 0.21, 0.80, 0.37),
    "06-good-habits.jpg": (0.18, 0.21, 0.82, 0.38),
    "07-computer.jpg": (0.20, 0.21, 0.80, 0.37),
    "08-healthy-food.jpg": (0.20, 0.21, 0.80, 0.37),
    "09-earth.jpg": (0.22, 0.21, 0.78, 0.38),
    "10-myself.jpg": (0.22, 0.17, 0.78, 0.41),
    "11-my-school.jpg": (0.20, 0.14, 0.80, 0.32),
    "12-my-house.jpg": (0.20, 0.19, 0.80, 0.40),
    "13-hospital.jpg": (0.22, 0.17, 0.78, 0.38),
    "14-the-park.jpg": (0.22, 0.17, 0.78, 0.37),
    "15-my-mother.jpg": (0.22, 0.17, 0.78, 0.37),
    "16-my-father.jpg": (0.22, 0.18, 0.78, 0.38),
    "17-peacock.jpg": (0.20, 0.18, 0.80, 0.38),
    "18-honeybee.jpg": (0.22, 0.18, 0.78, 0.38),
    "19-water.jpg": (0.24, 0.165, 0.76, 0.33),
    "20-doctor.jpg": (0.24, 0.16, 0.76, 0.34),
}

# Level 3 cards are all 1536x2752 with consistent layout:
LEVEL_3_DEFAULT = (0.18, 0.215, 0.82, 0.385)
LEVEL_3_CUSTOM: dict[str, tuple[float, float, float, float]] = {
    "01-the-clever-crow.jpg": (0.18, 0.20, 0.82, 0.385),
    "02-the-honest-woodcutter.jpg": (0.18, 0.20, 0.82, 0.385),
    "03-my-lovely-school.jpg": (0.18, 0.215, 0.82, 0.375),
    "04-my-sweet-home.jpg": (0.18, 0.215, 0.82, 0.375),
    "05-the-hospital.jpg": (0.18, 0.215, 0.82, 0.375),
    "06-morning-at-the-park.jpg": (0.16, 0.215, 0.84, 0.385),
    "07-thank-you-mom.jpg": (0.20, 0.215, 0.80, 0.375),
    "08-myself-story.jpg": (0.20, 0.215, 0.80, 0.375),
    "09-my-father-story.jpg": (0.20, 0.215, 0.80, 0.375),
    "10-the-lion-and-the-mouse.jpg": (0.18, 0.215, 0.82, 0.375),
    "11-the-ant-and-the-grasshopper.jpg": (0.18, 0.215, 0.82, 0.375),
    "12-the-golden-egg.jpg": (0.18, 0.215, 0.82, 0.375),
    "13-the-little-seed.jpg": (0.18, 0.215, 0.82, 0.375),
    "14-green-trees.jpg": (0.18, 0.215, 0.82, 0.375),
    "15-stars-in-the-night.jpg": (0.18, 0.215, 0.82, 0.385),
    "16-the-shepherd-boy.jpg": (0.18, 0.215, 0.82, 0.375),
    "17-solar-system.jpg": (0.18, 0.215, 0.82, 0.385),
    "18-rainy-day.jpg": (0.18, 0.215, 0.82, 0.395),
    "19-the-tortoise-and-the-hare.jpg": (0.16, 0.215, 0.84, 0.43),
    "20-save-water.jpg": (0.16, 0.21, 0.84, 0.415),
}

TARGET_W = 640
TARGET_H = 480


def find_illustration_bbox(band_rgb: Image.Image) -> tuple[int, int, int, int]:
    w, h = band_rgb.size
    sw = 240
    sh = max(1, int(round(h * (sw / float(w)))))
    small = band_rgb.resize((sw, sh), Image.Resampling.BILINEAR)
    px = small.load()

    col_counts = [0] * sw
    row_counts = [0] * sh

    for y in range(sh):
        row_hits = 0
        for x in range(sw):
            r, g, b = px[x, y]
            _, sat, val = colorsys.rgb_to_hsv(r / 255.0, g / 255.0, b / 255.0)
            lum = (r + g + b) / 3.0
            if (sat > 0.20 and val < 0.96) or lum < 140:
                col_counts[x] += 1
                row_hits += 1
        row_counts[y] = row_hits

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
    canvas = Image.new("RGB", (TARGET_W, TARGET_H), (255, 255, 255))
    inner_w = TARGET_W - 24
    inner_h = TARGET_H - 24
    resized = crop.copy()
    resized.thumbnail((inner_w, inner_h), Image.Resampling.LANCZOS)
    ox = (TARGET_W - resized.width) // 2
    oy = (TARGET_H - resized.height) // 2
    canvas.paste(resized, (ox, oy))
    return canvas


def extract_level(level: int, custom_bands: dict[str, tuple[float, float, float, float]], default_band: tuple[float, float, float, float]) -> None:
    src_dir = ROOT / "public" / "reading" / f"level-{level}"
    out_dir = ROOT / "public" / "reading" / f"level-{level}-pics"
    out_dir.mkdir(parents=True, exist_ok=True)

    files = sorted(p for p in src_dir.iterdir() if p.is_file() and p.suffix.lower() in {".jpg", ".jpeg", ".png"})
    previews = []
    total_kb = 0.0

    for fp in files:
        im = Image.open(fp).convert("RGB")
        w, h = im.size
        bx1, by1, bx2, by2 = custom_bands.get(fp.name, default_band)
        band = im.crop((int(w * bx1), int(h * by1), int(w * bx2), int(h * by2)))
        bbox = find_illustration_bbox(band)
        cropped = band.crop(bbox)
        final_img = make_clean_card_picture(cropped)

        out_path = out_dir / fp.name
        final_img.save(out_path, format="JPEG", quality=85, optimize=True, progressive=True)
        sz = out_path.stat().st_size
        total_kb += sz / 1024.0
        previews.append((fp.name, final_img, sz))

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
        draw.text((x + 2, (idx // cols) * ch + 6), f"{name[:24]} ({sz/1024:.0f}KB)", fill=(20, 20, 20))

    qa_path = QA_DIR / f"level{level}_pics_qa.jpg"
    QA_DIR.mkdir(parents=True, exist_ok=True)
    sheet.save(qa_path, quality=88)
    print(f"Level {level}: {len(previews)} illustrations | Total: {total_kb:.1f} KB (avg {total_kb/len(previews):.1f} KB) -> {qa_path}")


def main() -> int:
    extract_level(2, LEVEL_2_CUSTOM, (0.18, 0.20, 0.82, 0.37))
    extract_level(3, LEVEL_3_CUSTOM, LEVEL_3_DEFAULT)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
