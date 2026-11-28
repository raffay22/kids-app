#!/usr/bin/env python3
"""
Upload Level 1 cropped topic illustrations (public/reading/level-1-pics/)
to Supabase reading-hub/level-1-pics/ and update ONLY Level 1 entries in
data/readingTopics.json to use the lightweight picture-only images.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))

import supabase_storage as sb

BUCKET = "reading-hub"
PICS_DIR = ROOT / "public" / "reading" / "level-1-pics"
TOPICS_JSON = ROOT / "data" / "readingTopics.json"
MANIFEST_PATH = PICS_DIR / "upload-manifest.json"


def main() -> int:
    env = sb.load_env()
    supabase_url = (env.get("NEXT_PUBLIC_SUPABASE_URL") or "").rstrip("/")

    topics = json.loads(TOPICS_JSON.read_text(encoding="utf-8"))
    jobs: list[tuple[str, Path]] = []

    for topic in topics:
        if topic.get("level") != 1:
            continue
        filename = Path(topic["object_path"]).name
        local_file = PICS_DIR / filename
        if not local_file.is_file():
            raise FileNotFoundError(f"Missing cropped illustration: {local_file}")

        rel_object = f"level-1-pics/{filename}"
        topic["object_path"] = rel_object
        topic["local_path"] = f"/reading/{rel_object}"
        topic["image_url"] = (
            f"{supabase_url}/storage/v1/object/public/{BUCKET}/{rel_object}"
            if supabase_url
            else topic["local_path"]
        )
        jobs.append((rel_object, local_file))

    TOPICS_JSON.write_text(
        json.dumps(topics, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    print(f"Updated {len(jobs)} Level 1 entries in {TOPICS_JSON}")
    sb.upload_many(BUCKET, jobs, MANIFEST_PATH)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
