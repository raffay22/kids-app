#!/usr/bin/env python3
"""
Standalone Python Pillow (PIL) script to compress, optimize, and watermark
all images in C:\\kids-learning-app\\Advanced level.

Pure Pillow automation — no generative AI models used.
"""

import argparse
import colorsys
import io
import shutil
import sys
from pathlib import Path
from typing import Tuple

from PIL import Image, ImageOps

# Configuration
DEFAULT_TARGET_DIR = Path(r"C:\kids-learning-app\Advanced level")
PROJECT_ROOT = Path(r"C:\kids-learning-app")
SUPPORTED_EXTENSIONS = {".png", ".jpg", ".jpeg", ".webp"}
MAX_WIDTH = 1200
MAX_FILE_SIZE_BYTES = 250 * 1024  # 250 KB
INITIAL_QUALITY = 85
MIN_QUALITY = 55
SAFE_MARGIN_PX = 20
LOGO_WIDTH_RATIO_BR = 0.16  # Bottom-right corner size
LOGO_WIDTH_RATIO_TR = 0.14  # Top-right corner size (clears title cloud)
LOGO_OPACITY = 0.92


def find_brand_logo(project_root: Path) -> Path:
    """Locate the Growva brand logo inside public/assets or public/brand."""
    candidates = [
        project_root / "public" / "assets" / "growva_3d_brand_logo.png",
        project_root / "public" / "brand" / "growvajuniorstudio-logo-transparent.png",
        project_root / "public" / "brand" / "growvabusiness-logo.png",
    ]
    for candidate in candidates:
        if candidate.is_file():
            return candidate

    public_dir = project_root / "public"
    if public_dir.is_dir():
        for path in sorted(public_dir.rglob("*logo*.png")):
            return path

    raise FileNotFoundError(
        "Could not locate Growva brand logo in public/assets or public/brand."
    )


def analyze_bottom_right(image: Image.Image) -> Tuple[bool, float, float]:
    """
    Analyze the bottom-right corner using pure Pillow HSV/luminance stats.
    Returns (has_existing_logo, sat_pct, dark_pct).
    """
    rgb = image.convert("RGB")
    w, h = rgb.size

    br_region = rgb.crop((int(w * 0.55), int(h * 0.85), w, h))
    sample = br_region.resize((120, 120), Image.Resampling.BILINEAR)
    pixels = list(sample.getdata())
    total = len(pixels)

    saturated_count = 0
    dark_count = 0
    for r, g, b in pixels:
        hue, sat, val = colorsys.rgb_to_hsv(r / 255.0, g / 255.0, b / 255.0)
        if sat > 0.28 and val < 0.90:
            saturated_count += 1
        if (r + g + b) / 3.0 < 125:
            dark_count += 1

    sat_pct = (saturated_count / total) * 100.0
    dark_pct = (dark_count / total) * 100.0
    has_existing_logo = sat_pct >= 3.5
    return has_existing_logo, sat_pct, dark_pct


def resize_image(image: Image.Image, max_width: int = MAX_WIDTH) -> Image.Image:
    """Resize image preserving aspect ratio if wider than max_width."""
    w, h = image.size
    if w <= max_width:
        return image
    new_h = max(1, int(round(h * (max_width / float(w)))))
    return image.resize((max_width, new_h), Image.Resampling.LANCZOS)


def apply_brand_logo(
    image: Image.Image,
    logo_rgba: Image.Image,
    corner: str = "bottom-right",
    margin: int = SAFE_MARGIN_PX,
    opacity: float = LOGO_OPACITY,
) -> Image.Image:
    """Overlay the transparent brand logo cleanly at bottom-right or top-right."""
    base = image.convert("RGBA")
    w, h = base.size

    width_ratio = LOGO_WIDTH_RATIO_TR if corner == "top-right" else LOGO_WIDTH_RATIO_BR
    target_logo_w = max(90, min(220, int(round(w * width_ratio))))
    lw, lh = logo_rgba.size
    target_logo_h = max(1, int(round(lh * (target_logo_w / float(lw)))))
    resized_logo = logo_rgba.resize(
        (target_logo_w, target_logo_h), Image.Resampling.LANCZOS
    )

    if opacity < 1.0:
        r, g, b, a = resized_logo.split()
        a = a.point(lambda p: int(round(p * opacity)))
        resized_logo = Image.merge("RGBA", (r, g, b, a))

    x = max(margin, w - target_logo_w - margin)
    y = margin if corner == "top-right" else max(margin, h - target_logo_h - margin)

    overlay = Image.new("RGBA", base.size, (0, 0, 0, 0))
    overlay.paste(resized_logo, (x, y), resized_logo)
    return Image.alpha_composite(base, overlay)


def encode_under_limit(
    image: Image.Image,
    ext: str,
    max_bytes: int = MAX_FILE_SIZE_BYTES,
    initial_quality: int = INITIAL_QUALITY,
) -> Tuple[bytes, int, Tuple[int, int]]:
    """
    Encode image into its original format, starting at quality=85 and stepping
    down only if needed to guarantee file size < max_bytes.
    """
    ext_lower = ext.lower()
    working = image

    if ext_lower in {".jpg", ".jpeg"}:
        rgb = working.convert("RGB")
        quality = initial_quality
        while True:
            buf = io.BytesIO()
            rgb.save(
                buf,
                format="JPEG",
                quality=quality,
                optimize=True,
                progressive=True,
                subsampling="4:2:0",
            )
            data = buf.getvalue()
            if len(data) < max_bytes:
                return data, quality, rgb.size
            if quality > MIN_QUALITY:
                quality = max(MIN_QUALITY, quality - 4)
            else:
                nw = max(480, int(rgb.width * 0.92))
                nh = max(480, int(rgb.height * 0.92))
                rgb = rgb.resize((nw, nh), Image.Resampling.LANCZOS)
                quality = min(initial_quality, 78)

    if ext_lower == ".webp":
        quality = initial_quality
        while True:
            buf = io.BytesIO()
            working.save(buf, format="WEBP", quality=quality, method=6)
            data = buf.getvalue()
            if len(data) < max_bytes or quality <= MIN_QUALITY:
                return data, quality, working.size
            quality = max(MIN_QUALITY, quality - 4)

    buf = io.BytesIO()
    working.save(buf, format="PNG", optimize=True, compress_level=9)
    data = buf.getvalue()
    if len(data) >= max_bytes:
        quantized = working.convert("RGBA").quantize(
            colors=256, method=Image.Quantize.FASTOCTREE
        )
        buf2 = io.BytesIO()
        quantized.save(buf2, format="PNG", optimize=True, compress_level=9)
        if len(buf2.getvalue()) < len(data):
            data = buf2.getvalue()
    return data, 100, working.size


def format_size(num_bytes: int) -> str:
    if num_bytes >= 1024 * 1024:
        return f"{num_bytes / (1024 * 1024):.2f} MB"
    return f"{num_bytes / 1024:.1f} KB"


def process_directory(
    target_dir: Path,
    logo_path: Path,
    dry_run: bool = False,
) -> None:
    if not target_dir.is_dir():
        raise FileNotFoundError(f"Target directory not found: {target_dir}")

    backup_dir = target_dir / "backup"
    if not dry_run:
        backup_dir.mkdir(parents=True, exist_ok=True)

    logo_raw = Image.open(logo_path).convert("RGBA")
    bbox = logo_raw.getbbox()
    logo_rgba = logo_raw.crop(bbox) if bbox else logo_raw

    image_files = sorted(
        p
        for p in target_dir.iterdir()
        if p.is_file() and p.suffix.lower() in SUPPORTED_EXTENSIONS
    )

    if not image_files:
        print(f"No images found in {target_dir}")
        return

    print(f"Target Directory : {target_dir}")
    print(f"Brand Logo       : {logo_path} ({logo_rgba.size[0]}x{logo_rgba.size[1]}px)")
    print(f"Images Found     : {len(image_files)}")
    if not dry_run:
        print(f"Backup Folder    : {backup_dir}")
    else:
        print("Mode             : DRY RUN (no files modified)")
    print()

    rows = []
    total_orig = 0
    total_new = 0
    logos_applied = 0

    for img_path in image_files:
        orig_size = img_path.stat().st_size
        total_orig += orig_size

        backup_path = backup_dir / img_path.name
        source_path = backup_path if backup_path.is_file() else img_path

        if not dry_run and not backup_path.is_file():
            shutil.copy2(img_path, backup_path)
            orig_size = backup_path.stat().st_size

        with Image.open(source_path) as im:
            im = ImageOps.exif_transpose(im)
            already_has_logo, sat_pct, dark_pct = analyze_bottom_right(im)
            # If text occupies the bottom-right corner, use top-right to avoid overlapping text
            chosen_corner = "top-right" if dark_pct >= 1.5 else "bottom-right"

            if dry_run:
                rows.append(
                    (
                        img_path.name,
                        format_size(orig_size),
                        f"sat={sat_pct:.2f}% dark={dark_pct:.2f}%",
                        "No (already present)"
                        if already_has_logo
                        else f"Yes ({chosen_corner})",
                    )
                )
                continue

            resized = resize_image(im, MAX_WIDTH)

            if not already_has_logo:
                processed = apply_brand_logo(resized, logo_rgba, corner=chosen_corner)
                logo_applied = True
                logos_applied += 1
            else:
                processed = resized
                logo_applied = False

            encoded_bytes, used_quality, final_dims = encode_under_limit(
                processed, img_path.suffix
            )

        if not dry_run:
            with open(img_path, "wb") as out_f:
                out_f.write(encoded_bytes)
            new_size = len(encoded_bytes)
            total_new += new_size
            rows.append(
                (
                    img_path.name,
                    format_size(orig_size),
                    format_size(new_size),
                    f"Yes ({chosen_corner})" if logo_applied else "No",
                )
            )

    headers = ("File Name", "Original Size", "New Size", "Logo Applied (Yes/No)")
    col_widths = [
        max(len(headers[i]), max(len(r[i]) for r in rows))
        for i in range(4)
    ]

    sep = " | ".join("-" * w for w in col_widths)
    header_line = " | ".join(headers[i].ljust(col_widths[i]) for i in range(4))
    print(header_line)
    print(sep)
    for row in rows:
        print(" | ".join(row[i].ljust(col_widths[i]) for i in range(4)))

    if not dry_run:
        saved = total_orig - total_new
        pct = (saved / total_orig * 100.0) if total_orig else 0.0
        print()
        print(
            f"Summary: {len(rows)} images processed | "
            f"Total Original: {format_size(total_orig)} -> "
            f"Total New: {format_size(total_new)} "
            f"(Saved {format_size(saved)}, {pct:.1f}%) | "
            f"Logos Applied: {logos_applied}/{len(rows)}"
        )


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Compress, resize, and watermark Advanced level images using Pillow."
    )
    parser.add_argument(
        "--dir",
        type=Path,
        default=DEFAULT_TARGET_DIR,
        help="Target directory containing images.",
    )
    parser.add_argument(
        "--logo",
        type=Path,
        default=None,
        help="Path to brand logo PNG.",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Inspect images and watermark detection without modifying files.",
    )
    args = parser.parse_args()

    logo_path = args.logo if args.logo else find_brand_logo(PROJECT_ROOT)
    process_directory(args.dir, logo_path, dry_run=args.dry_run)
    return 0


if __name__ == "__main__":
    sys.exit(main())
