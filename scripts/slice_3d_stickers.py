#!/usr/bin/env python3
"""
Slice 6 3x2 Amazon/Redbubble-style 3D glossy vinyl sticker sheets into
36 individual transparent WebP die-cut stickers under public/stickers/.

Uses outer border flood-fill to remove pure white background cleanly while
preserving the crisp glossy die-cut sticker edges, then generates a QA sheet.
"""

from __future__ import annotations

from collections import deque
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
BRAIN = Path(r"C:\Users\dell\.gemini\antigravity\brain\05017559-a9a4-4b68-a9f1-e05fd550a440")
OUT_DIR = ROOT / "public" / "stickers"
QA_PATH = BRAIN / "scratch" / "stickers_36_qa.jpg"

SHEETS = [
    (
        BRAIN / "kids_3d_vinyl_stickers_grid_1795812402178.jpg",
        ["space-dino", "robot-buddy", "wizard-bunny", "ninja-panda", "astro-cat", "rainbow-unicorn"],
    ),
    (
        BRAIN / "princess_stickers_sheet_3x2_clean_1795812421591.jpg",
        ["princess-doll", "fairy-dress", "magic-wand", "heart-purse", "gem-tiara", "butterfly-bow"],
    ),
    (
        BRAIN / "vehicle_stickers_sheet_3x2_1795812401944.jpg",
        ["race-car", "monster-truck", "police-cruiser", "sky-jet", "fire-truck", "space-rocket"],
    ),
    (
        BRAIN / "kids_toy_stickers_sheet_1795812403330.jpg",
        ["teddy-bear", "wooden-train", "toy-blocks", "rainbow-pinwheel", "plush-dino", "star-popit"],
    ),
    (
        BRAIN / "kids_achievement_stickers_grid_1795812403967.jpg",
        ["streak-flame-badge", "hero-shield-badge", "crown-rosette-badge", "star-trophy-badge", "art-palette-badge", "explorer-compass-badge"],
    ),
    (
        BRAIN / "school_supplies_stickers_grid_1795812405515.jpg",
        ["rainbow-pencil", "strawberry-eraser", "unicorn-pouch", "crayon-box", "star-notebook", "cat-sharpener"],
    ),
]

SIZE = 320


def remove_outer_white(img: Image.Image) -> Image.Image:
    """Flood-fill remove outer near-white background, leaving sticker interior & white highlights intact."""
    rgba = img.convert("RGBA")
    w, h = rgba.size
    px = rgba.load()

    visited = [[False] * w for _ in range(h)]
    q: deque[tuple[int, int]] = deque()

    def is_bg(r: int, g: int, b: int) -> bool:
        return r >= 236 and g >= 236 and b >= 236 and max(r, g, b) - min(r, g, b) <= 18

    for x in range(w):
        for y in (0, h - 1):
            r, g, b, _ = px[x, y]
            if is_bg(r, g, b) and not visited[y][x]:
                visited[y][x] = True
                q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            r, g, b, _ = px[x, y]
            if is_bg(r, g, b) and not visited[y][x]:
                visited[y][x] = True
                q.append((x, y))

    while q:
        cx, cy = q.popleft()
        px[cx, cy] = (255, 255, 255, 0)
        for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
            if 0 <= nx < w and 0 <= ny < h and not visited[ny][nx]:
                r, g, b, _ = px[nx, ny]
                if is_bg(r, g, b):
                    visited[ny][nx] = True
                    q.append((nx, ny))

    # Feather alpha edge very slightly for anti-aliased vinyl cut
    r_ch, g_ch, b_ch, a_ch = rgba.split()
    a_ch = a_ch.filter(ImageFilter.GaussianBlur(radius=0.6))
    rgba = Image.merge("RGBA", (r_ch, g_ch, b_ch, a_ch))

    bbox = rgba.getbbox()
    if bbox:
        rgba = rgba.crop(bbox)

    # Add subtle crisp die-cut padding and center on 320x320 transparent square
    canvas = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    rgba.thumbnail((SIZE - 20, SIZE - 20), Image.Resampling.LANCZOS)
    ox = (SIZE - rgba.width) // 2
    oy = (SIZE - rgba.height) // 2
    canvas.paste(rgba, (ox, oy), rgba)
    return canvas


def main() -> int:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    previews: list[tuple[str, Image.Image, int]] = []
    total_kb = 0.0

    for sheet_path, ids in SHEETS:
        if not sheet_path.is_file():
            raise FileNotFoundError(f"Missing sticker sheet: {sheet_path}")
        sheet = Image.open(sheet_path).convert("RGB")
        sw, sh = sheet.size
        cw, ch = sw // 3, sh // 2

        for idx, sid in enumerate(ids):
            col = idx % 3
            row = idx // 3
            # Slight inset to avoid any edge bleed
            x1 = col * cw + int(cw * 0.02)
            y1 = row * ch + int(ch * 0.02)
            x2 = (col + 1) * cw - int(cw * 0.02)
            y2 = (row + 1) * ch - int(ch * 0.02)
            cell = sheet.crop((x1, y1, x2, y2))
            sticker = remove_outer_white(cell)

            out_path = OUT_DIR / f"{sid}.webp"
            sticker.save(out_path, format="WEBP", quality=88, method=6)
            sz = out_path.stat().st_size
            total_kb += sz / 1024.0
            previews.append((sid, sticker, sz))

    # Build 6x6 QA sheet on soft cream paper background so white die-cut borders shine!
    cols, rows = 6, 6
    tw, th = 220, 240
    qa = Image.new("RGB", (cols * tw, rows * th), (253, 248, 236))
    draw = ImageDraw.Draw(qa)
    for idx, (sid, st, sz) in enumerate(previews):
        thumb = st.copy()
        thumb.thumbnail((tw - 24, th - 44), Image.Resampling.LANCZOS)
        x = (idx % cols) * tw + (tw - thumb.width) // 2
        y = (idx // cols) * th + 28
        qa.paste(thumb, (x, y), thumb)
        draw.text(((idx % cols) * tw + 8, (idx // cols) * th + 6), f"{sid[:18]} ({sz/1024:.0f}KB)", fill=(45, 45, 55))

    QA_PATH.parent.mkdir(parents=True, exist_ok=True)
    qa.save(QA_PATH, quality=88)
    print(f"Sliced {len(previews)} 3D stickers -> {OUT_DIR} | Total: {total_kb:.1f} KB (avg {total_kb/len(previews):.1f} KB)")
    print(f"QA sheet -> {QA_PATH}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
