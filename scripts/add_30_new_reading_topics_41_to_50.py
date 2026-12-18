#!/usr/bin/env python3
"""
Slice 8 2x2 colored-pencil illustration grids into 30 individual 640x480 (<70KB)
topic pictures (10 Level 1 Basic, 10 Level 2 Explorer, 10 Level 3 Master; #41-#50),
save into public/reading/level-{1|2|3}-pics/, upload to Supabase 'reading-hub',
and append all 30 topics to data/readingTopics.json (idempotent — skips existing IDs).

Usage:
  python scripts/add_30_new_reading_topics_41_to_50.py --grid-dir <path_to_8_grids>
  (Add --skip-upload to save locally + update JSON without uploading yet)
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))

import supabase_storage as sb

BUCKET = "reading-hub"
PUBLIC_BASE = "https://rgacgfnsxkiolebdnqfj.supabase.co/storage/v1/object/public/reading-hub"
TOPICS_JSON = ROOT / "data" / "readingTopics.json"

TARGET_W = 640
TARGET_H = 480

NEW_TOPICS = [
    # ==================== LEVEL 1: BASIC (41-50 • 5 SENTENCES EACH) ====================
    {
        "level": 1, "grid_key": "G1", "quad": 0, "slug": "41-strawberry", "title": "Strawberry", "emoji": "🍓",
        "caption": "1. A strawberry is a bright red berry.\n2. It has tiny seeds on the outside.\n3. It wears a little green leafy crown.\n4. Strawberries taste sweet and juicy.\n5. I love fresh strawberries in my bowl.",
    },
    {
        "level": 1, "grid_key": "G1", "quad": 1, "slug": "42-penguin", "title": "Penguin", "emoji": "🐧",
        "caption": "1. A penguin is a black and white bird.\n2. It lives where snow and ice are cold.\n3. A penguin waddles on two little feet.\n4. It swims very fast in chilly water.\n5. Penguins love to slide on their bellies.",
    },
    {
        "level": 1, "grid_key": "G1", "quad": 2, "slug": "43-clock", "title": "Clock", "emoji": "⏰",
        "caption": "1. A clock tells us what time it is.\n2. It has numbers all around its face.\n3. Two hands move slowly in a circle.\n4. The clock goes tick tock all day.\n5. It helps us wake up on time.",
    },
    {
        "level": 1, "grid_key": "G1", "quad": 3, "slug": "44-train", "title": "Train", "emoji": "🚂",
        "caption": "1. A train is very long and strong.\n2. It rides smoothly on metal tracks.\n3. The engine pulls many colorful cars.\n4. A train blows a loud choo choo whistle.\n5. Trains carry people to faraway towns.",
    },
    {
        "level": 1, "grid_key": "G2", "quad": 0, "slug": "45-cloud", "title": "Cloud", "emoji": "☁️",
        "caption": "1. A cloud floats high in the sky.\n2. It looks soft like white cotton.\n3. Wind gently pushes clouds along.\n4. Sometimes clouds look like funny animals.\n5. Gray clouds bring cool drops of rain.",
    },
    {
        "level": 1, "grid_key": "G2", "quad": 1, "slug": "46-spoon", "title": "Spoon", "emoji": "🥄",
        "caption": "1. A spoon is a shiny kitchen tool.\n2. It has a smooth round scoop.\n3. I hold the handle with my fingers.\n4. A spoon helps me eat warm soup.\n5. I also use a spoon for yummy cereal.",
    },
    {
        "level": 1, "grid_key": "G2", "quad": 2, "slug": "47-bee", "title": "Bee", "emoji": "🐝",
        "caption": "1. A bee is a tiny striped insect.\n2. It has bright yellow and black bands.\n3. A bee flies from flower to flower.\n4. It makes a soft buzz buzz sound.\n5. Bees work hard to make sweet honey.",
    },
    {
        "level": 1, "grid_key": "G2", "quad": 3, "slug": "48-leaf", "title": "Leaf", "emoji": "🍃",
        "caption": "1. A leaf grows on a tall green tree.\n2. Most leaves are bright green in summer.\n3. Leaves dance gently in the cool wind.\n4. In autumn some leaves turn gold and red.\n5. Leaves help trees soak up warm sunlight.",
    },
    {
        "level": 1, "grid_key": "G3", "quad": 0, "slug": "49-bicycle", "title": "Bicycle", "emoji": "🚲",
        "caption": "1. A bicycle has two round wheels.\n2. It has shiny handlebars to steer.\n3. I push the pedals with my feet.\n4. A little bell rings ding ding loudly.\n5. Riding my bicycle in the park is fun.",
    },
    {
        "level": 1, "grid_key": "G3", "quad": 1, "slug": "50-owl", "title": "Owl", "emoji": "🦉",
        "caption": "1. An owl is a wise night bird.\n2. It has two big round glowing eyes.\n3. Soft feathers help it fly very quietly.\n4. An owl sits high on a tree branch.\n5. At night an owl calls hoo hoo.",
    },

    # ==================== LEVEL 2: EXPLORER (41-50 • 7 SENTENCES EACH) ====================
    {
        "level": 2, "grid_key": "G3", "quad": 2, "slug": "41-astronaut", "title": "The Astronaut", "emoji": "🧑‍🚀",
        "caption": "1. An astronaut travels high above the clouds into outer space.\n2. Astronauts wear a special white spacesuit and clear helmet.\n3. Inside a space station they float gently without gravity.\n4. They look out the window at our round blue Earth.\n5. Astronauts do science experiments to learn new things.\n6. They eat specially packed meals from neat pouches.\n7. Exploring space takes teamwork, curiosity, and bravery.",
    },
    {
        "level": 2, "grid_key": "G3", "quad": 3, "slug": "42-volcano", "title": "Volcanoes", "emoji": "🌋",
        "caption": "1. A volcano is a special mountain with an opening at the top.\n2. Deep underground, very hot melted rock is called magma.\n3. Sometimes pressure pushes the magma up to the surface.\n4. When magma flows out of a volcano it is called lava.\n5. Cooling lava hardens into dark new rock and builds islands.\n6. Many volcanoes sleep quietly for hundreds of years.\n7. Scientists study volcanoes carefully to keep nearby towns safe.",
    },
    {
        "level": 2, "grid_key": "G4", "quad": 0, "slug": "43-chef", "title": "The Chef", "emoji": "👨‍🍳",
        "caption": "1. A chef cooks tasty and healthy meals in a busy kitchen.\n2. Chefs wear a clean white apron and a tall chef hat.\n3. They wash fresh vegetables, fruits, and herbs before cooking.\n4. Measuring spices carefully makes every dish smell wonderful.\n5. Chefs use pots, pans, and wooden spoons safely.\n6. They arrange colorful food neatly on warm plates.\n7. A good chef loves making people smile with every bite.",
    },
    {
        "level": 2, "grid_key": "G4", "quad": 1, "slug": "44-koala", "title": "Koala Bear", "emoji": "🐨",
        "caption": "1. A koala is a gentle gray animal from Australia.\n2. It has fluffy round ears and a smooth black button nose.\n3. Koalas spend most of their day resting high in eucalyptus trees.\n4. Their strong paws help them hug branches tightly.\n5. Koalas munch fresh green eucalyptus leaves for food and water.\n6. A baby koala is called a joey and rides in its mother's pouch.\n7. Koalas sleep up to eighteen hours a day to save energy.",
    },
    {
        "level": 2, "grid_key": "G4", "quad": 2, "slug": "45-recycling", "title": "Recycling", "emoji": "♻️",
        "caption": "1. Recycling means turning old items into brand-new things.\n2. We sort paper, plastic bottles, and metal cans into clean bins.\n3. Recycling paper helps save tall green trees in our forests.\n4. Old glass jars can be melted and shaped into new jars.\n5. Recycling keeps trash out of rivers, parks, and oceans.\n6. Even kids can help by placing empty cartons in the blue bin.\n7. Together our small habits keep planet Earth clean and bright.",
    },
    {
        "level": 2, "grid_key": "G4", "quad": 3, "slug": "46-lighthouse", "title": "The Lighthouse", "emoji": "🗼",
        "caption": "1. A lighthouse is a tall striped tower standing beside the sea.\n2. At the very top shines a bright spinning lantern.\n3. On dark or foggy nights its beam reaches far across the waves.\n4. Sailors watch the light to steer safely past rocky shores.\n5. Inside the tower a spiral staircase climbs all the way up.\n6. Some lighthouses also sound a deep foghorn during storms.\n7. A lighthouse is a faithful friend guiding every ship home.",
    },
    {
        "level": 2, "grid_key": "G5", "quad": 0, "slug": "47-octopus", "title": "The Octopus", "emoji": "🐙",
        "caption": "1. An octopus is a clever sea creature with eight flexible arms.\n2. Each arm has rows of tiny suction cups for holding shells.\n3. An octopus can change its skin color to hide near rocks.\n4. It has three hearts and soft boneless body parts.\n5. It squeezes easily into cozy underwater caves to stay safe.\n6. If a hungry shark comes near, it puffs a cloud of dark ink.\n7. Scientists are amazed by how well octopuses solve puzzles.",
    },
    {
        "level": 2, "grid_key": "G5", "quad": 1, "slug": "48-camping-trip", "title": "A Camping Trip", "emoji": "⛺",
        "caption": "1. Going on a camping trip lets families sleep close to nature.\n2. First we set up a colorful tent on soft grassy ground.\n3. During the day we hike along shady trails and spot birds.\n4. At sunset everyone gathers around a cozy glowing campfire.\n5. We tell funny stories and sip warm cocoa under the sky.\n6. Hundreds of bright stars twinkle above the tall pine trees.\n7. Morning sunlight and singing birds wake us up feeling refreshed.",
    },
    {
        "level": 2, "grid_key": "G5", "quad": 2, "slug": "49-pilot", "title": "The Pilot", "emoji": "✈️",
        "caption": "1. A pilot flies big airplanes safely across cities and oceans.\n2. Pilots sit in the front cockpit filled with glowing dials.\n3. Before takeoff they check the weather and inspect the wings.\n4. Air traffic controllers talk to pilots over clear radios.\n5. Pilots guide the plane smoothly above fluffy white clouds.\n6. They greet passengers warmly over the cabin speaker.\n7. Landing gently on the runway makes every journey joyful.",
    },
    {
        "level": 2, "grid_key": "G5", "quad": 3, "slug": "50-desert-oasis", "title": "Desert Oasis", "emoji": "🏜️",
        "caption": "1. A desert is a vast sunny land of golden rolling sand dunes.\n2. Right in the middle of the dry sand, an oasis holds cool water.\n3. Tall green date palm trees grow around the sparkling pool.\n4. Travelers and camels rest beneath the shady palm leaves.\n5. Colorful desert birds visit the oasis for a fresh drink.\n6. Sweet dates hang in golden bunches high on the trees.\n7. An oasis is a peaceful green treasure in the warm desert.",
    },

    # ==================== LEVEL 3: MASTER (41-50 • 8-LINE RHYMING POEMS) ====================
    {
        "level": 3, "grid_key": "G6", "quad": 0, "slug": "41-tiny-firefly-light", "title": "Tiny Firefly Light", "emoji": "✨",
        "caption": "When evening paints the garden blue,\nA tiny lantern blinks at you.\nIt dances softly through the grass,\nAnd greets the breezes as they pass.\nNo batteries, no switch, no wire,\nJust nature's gentle golden fire.\nEven the smallest spark can gleam,\nAnd brighten up a summer dream.",
    },
    {
        "level": 3, "grid_key": "G6", "quad": 1, "slug": "42-the-friendly-dolphin", "title": "The Friendly Dolphin", "emoji": "🐬",
        "caption": "Leaping high above the foam,\nWhere turquoise ocean currents roam,\nThe friendly dolphin clicks and plays,\nBeneath the sparkling morning rays.\nIt glides in arcs of silver light,\nA joyful swimmer smooth and bright.\nWith every splash and playful spin,\nIt welcomes every wave within.",
    },
    {
        "level": 3, "grid_key": "G6", "quad": 2, "slug": "43-whispering-bamboo", "title": "Whispering Bamboo", "emoji": "🎋",
        "caption": "Tall green stalks sway left and right,\nCatching ribbons of warm sunlight.\nWhen gusty breezes start to blow,\nThe slender bamboo bends down low.\nIt never snaps, it learns to sway,\nAnd rises tall again next day.\nA gentle lesson green and true:\nStay strong and flexible in all you do.",
    },
    {
        "level": 3, "grid_key": "G6", "quad": 3, "slug": "44-my-paintbrush-magic", "title": "My Paintbrush Magic", "emoji": "🎨",
        "caption": "A dip of yellow, splash of blue,\nA blank white page becomes brand new.\nWith gentle strokes I paint the skies,\nWhere golden paper dragons rise.\nGreen meadows bloom beneath my hand,\nBeside a castle made of sand.\nWith colors bright and heart so free,\nMy paintbrush brings my world to me.",
    },
    {
        "level": 3, "grid_key": "G7", "quad": 0, "slug": "45-footprints-in-the-snow", "title": "Footprints in the Snow", "emoji": "❄️",
        "caption": "Soft white snowflakes drift all night,\nTurning every rooftop bright.\nIn cozy boots I step outside,\nWhere winter meadows stretch out wide.\nTiny paw prints cross the lane,\nA squirrel's path, a robin's chain.\nEach footprint tells a quiet tale,\nAlong the sparkling snowy trail.",
    },
    {
        "level": 3, "grid_key": "G7", "quad": 1, "slug": "46-the-patient-spider", "title": "The Patient Spider", "emoji": "🕸️",
        "caption": "Upon a twig at early dawn,\nA silver thread is softly drawn.\nRound and round the spider goes,\nWeaving lace beside a rose.\nIf raindrops break a silky strand,\nIt calmly starts again as planned.\nWith steady heart and quiet grace,\nIt finishes its sparkling place.",
    },
    {
        "level": 3, "grid_key": "G7", "quad": 2, "slug": "47-music-of-the-rain", "title": "Music of the Rain", "emoji": "🌧️",
        "caption": "Pitter-patter on the glass,\nSilver droplets wake the grass.\nTapping softly on the leaves,\nSinging rhythms from the eaves.\nPuddles mirror clouds above,\nWashing gardens full of love.\nListen closely as they play—\nNature's song on a rainy day.",
    },
    {
        "level": 3, "grid_key": "G7", "quad": 3, "slug": "48-brave-little-sailboat", "title": "Brave Little Sailboat", "emoji": "⛵",
        "caption": "With painted hull and canvas white,\nThe little sailboat catches light.\nA gentle breeze fills up the sail,\nAnd guides it down the harbor trail.\nAcross the ripples blue and wide,\nIt rides upon the morning tide.\nWith steady rudder, bright and free,\nIt explores the sparkling open sea.",
    },
    {
        "level": 3, "grid_key": "G8", "quad": 0, "slug": "49-garden-of-gratitude", "title": "Garden of Gratitude", "emoji": "🌷",
        "caption": "For morning sun and gentle rain,\nFor golden fields of growing grain,\nFor helping hands and smiling eyes,\nAnd painted clouds across the skies.\nEach 'thank you' is a tiny seed,\nThat grows into a loving deed.\nWhen thankful hearts bloom every day,\nSweet joy lights up our happy way.",
    },
    {
        "level": 3, "grid_key": "G8", "quad": 1, "slug": "50-the-dreamers-compass", "title": "The Dreamer's Compass", "emoji": "🧭",
        "caption": "A shiny compass in my hand,\nPoints north across the sea and land.\nBut deeper still inside my heart,\nA brighter compass plays its part.\nIt points to kindness, truth, and grace,\nIn every time and every place.\nWherever curious footsteps roam,\nA caring heart will guide me home.",
    },
]


def make_audio_text(title: str, caption: str) -> str:
    lines = [re.sub(r"^\s*\d+\.\s*", "", ln).strip() for ln in caption.splitlines() if ln.strip()]
    return f"{title}. " + " ".join(lines)


def slice_quad(grid_img: Image.Image, quad: int) -> Image.Image:
    w, h = grid_img.size
    hw, hh = w // 2, h // 2
    boxes = [
        (0, 0, hw, hh),        # 0: Top-Left
        (hw, 0, w, hh),        # 1: Top-Right
        (0, hh, hw, h),        # 2: Bottom-Left
        (hw, hh, w, h),        # 3: Bottom-Right
    ]
    crop = grid_img.crop(boxes[quad])
    # Trim 3% margin around edges to remove any seam border
    cw, ch = crop.size
    mx, my = int(cw * 0.03), int(ch * 0.03)
    crop = crop.crop((mx, my, cw - mx, ch - my))

    # Fit 4:3 (640x480) center crop
    target_ratio = TARGET_W / TARGET_H
    cur_ratio = crop.width / crop.height
    if cur_ratio > target_ratio:
        nw = int(crop.height * target_ratio)
        left = (crop.width - nw) // 2
        crop = crop.crop((left, 0, left + nw, crop.height))
    else:
        nh = int(crop.width / target_ratio)
        top = (crop.height - nh) // 2
        crop = crop.crop((0, top, crop.width, top + nh))

    return crop.resize((TARGET_W, TARGET_H), Image.Resampling.LANCZOS)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--grid-dir", required=True, help="Folder containing G1.jpg..G8.jpg")
    parser.add_argument("--skip-upload", action="store_true", help="Skip Supabase upload")
    args = parser.parse_args()

    grid_dir = Path(args.grid_dir)
    grids: dict[str, Image.Image] = {}
    for g in ["G1", "G2", "G3", "G4", "G5", "G6", "G7", "G8"]:
        matches = list(grid_dir.glob(f"{g}.*"))
        if not matches:
            raise FileNotFoundError(f"Missing grid image {g}.* in {grid_dir}")
        grids[g] = Image.open(matches[0]).convert("RGB")

    with open(TOPICS_JSON, "r", encoding="utf-8") as f:
        existing = json.load(f)
    existing_ids = {t["id"] for t in existing}

    base = key = ctx = None
    if not args.skip_upload:
        base, key, ctx = sb.client()
        sb.ensure_bucket(base, key, ctx, BUCKET, public=True)

    added = 0
    for item in NEW_TOPICS:
        lvl = item["level"]
        slug = item["slug"]
        topic_id = f"l{lvl}-{slug}"
        out_dir = ROOT / "public" / "reading" / f"level-{lvl}-pics"
        out_dir.mkdir(parents=True, exist_ok=True)
        out_path = out_dir / f"{slug}.jpg"

        img = slice_quad(grids[item["grid_key"]], item["quad"])
        img.save(out_path, "JPEG", quality=85, optimize=True)

        object_path = f"level-{lvl}-pics/{slug}.jpg"
        if not args.skip_upload:
            sb.upload_file(base, key, ctx, BUCKET, object_path, out_path)

        if topic_id not in existing_ids:
            existing.append(
                {
                    "id": topic_id,
                    "title": item["title"],
                    "level": lvl,
                    "emoji": item["emoji"],
                    "object_path": object_path,
                    "local_path": f"/reading/{object_path}",
                    "image_url": f"{PUBLIC_BASE}/{object_path}",
                    "caption": item["caption"],
                    "audio_text": make_audio_text(item["title"], item["caption"]),
                }
            )
            existing_ids.add(topic_id)
            added += 1
        print(f"OK {topic_id} -> {out_path.name} ({out_path.stat().st_size // 1024} KB)")

    with open(TOPICS_JSON, "w", encoding="utf-8") as f:
        json.dump(existing, f, indent=2, ensure_ascii=False)
    print(f"Done! Appended {added} new topics (total: {len(existing)}).")


if __name__ == "__main__":
    main()
