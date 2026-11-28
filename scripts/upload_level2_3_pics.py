#!/usr/bin/env python3
"""
Upload Level 2 & Level 3 cropped topic illustrations (public/reading/level-{2,3}-pics/)
to Supabase reading-hub/level-{2,3}-pics/ and update Level 2 & Level 3 entries in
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
TOPICS_JSON = ROOT / "data" / "readingTopics.json"


def main() -> int:
    env = sb.load_env()
    supabase_url = (env.get("NEXT_PUBLIC_SUPABASE_URL") or "").rstrip("/")

    topics = json.loads(TOPICS_JSON.read_text(encoding="utf-8"))
    jobs: list[tuple[str, Path]] = []

    for topic in topics:
        lvl = topic.get("level")
        if lvl not in (2, 3):
            continue
        filename = Path(topic["object_path"]).name
        local_file = ROOT / "public" / "reading" / f"level-{lvl}-pics" / filename
        if not local_file.is_file():
            raise FileNotFoundError(f"Missing cropped illustration: {local_file}")

        rel_object = f"level-{lvl}-pics/{filename}"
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
    print(f"Updated {len(jobs)} Level 2 & 3 entries in {TOPICS_JSON}")
    manifest_path = ROOT / "public" / "reading" / "level-2-3-pics-manifest.json"
    sb.upload_many(BUCKET, jobs, manifest_path)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
