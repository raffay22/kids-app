#!/usr/bin/env python3
"""
Slice 15 2x2 colored-pencil illustration grids into 60 individual 640x480 (<70KB)
topic pictures, generate QA contact sheets, append the 60 new topics (20 Basic
5-sentence cards, 20 Explorer 7-sentence cards, 20 Master 8-line Poems) to
data/readingTopics.json, and upload all 60 images to Supabase 'reading-hub'.
"""

from __future__ import annotations

import argparse
import colorsys
import json
import sys
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))

import supabase_storage as sb

BUCKET = "reading-hub"
TOPICS_JSON = ROOT / "data" / "readingTopics.json"
QA_DIR = Path(
    r"C:\Users\dell\.gemini\antigravity\brain\05017559-a9a4-4b68-a9f1-e05fd550a440\scratch"
)

TARGET_W = 640
TARGET_H = 480

# 60 new topics ordered in exact 15 x 4 (TL, TR, BL, BR) grid order
NEW_TOPICS = [
    # ==================== LEVEL 1: BASIC (20 TOPICS • 5 SENTENCES EACH) ====================
    # Grid L1-1
    {
        "level": 1,
        "grid_key": "L1_G1",
        "quad": 0,
        "slug": "21-rabbit",
        "title": "Rabbit",
        "emoji": "🐰",
        "caption": "1. A rabbit is a soft little animal.\n2. It has two long ears.\n3. Its fur feels warm and fluffy.\n4. A rabbit loves crunchy carrots.\n5. It hops quickly across the grass.",
    },
    {
        "level": 1,
        "grid_key": "L1_G1",
        "quad": 1,
        "slug": "22-banana",
        "title": "Banana",
        "emoji": "🍌",
        "caption": "1. A banana is a sweet fruit.\n2. It has a bright yellow peel.\n3. It is soft and creamy inside.\n4. Monkeys love to eat bananas.\n5. Bananas give us quick energy.",
    },
    {
        "level": 1,
        "grid_key": "L1_G1",
        "quad": 2,
        "slug": "23-bird",
        "title": "Bird",
        "emoji": "🐦",
        "caption": "1. A bird has two colorful wings.\n2. It flies high in the blue sky.\n3. A bird builds a cozy nest.\n4. It sings a sweet morning song.\n5. Birds peck tiny seeds and berries.",
    },
    {
        "level": 1,
        "grid_key": "L1_G1",
        "quad": 3,
        "slug": "24-boat",
        "title": "Boat",
        "emoji": "⛵",
        "caption": "1. A boat floats on blue water.\n2. It has a tall white sail.\n3. Gentle wind pushes the boat.\n4. People ride boats across lakes.\n5. Watching a boat sail is fun.",
    },
    # Grid L1-2
    {
        "level": 1,
        "grid_key": "L1_G2",
        "quad": 0,
        "slug": "25-star",
        "title": "Star",
        "emoji": "⭐",
        "caption": "1. A star shines in the night sky.\n2. It looks tiny from far away.\n3. Stars twinkle like bright lights.\n4. Many stars fill the dark sky.\n5. I love counting stars at night.",
    },
    {
        "level": 1,
        "grid_key": "L1_G2",
        "quad": 1,
        "slug": "26-chair",
        "title": "Chair",
        "emoji": "🪑",
        "caption": "1. A chair is made for sitting.\n2. It has four sturdy legs.\n3. It has a comfortable back rest.\n4. I sit on my chair to read.\n5. Every classroom has neat chairs.",
    },
    {
        "level": 1,
        "grid_key": "L1_G2",
        "quad": 2,
        "slug": "27-milk",
        "title": "Milk",
        "emoji": "🥛",
        "caption": "1. Milk is a healthy white drink.\n2. Cows give us fresh milk.\n3. Milk makes our bones and teeth strong.\n4. I drink warm milk every morning.\n5. Milk tastes great in a clean glass.",
    },
    {
        "level": 1,
        "grid_key": "L1_G2",
        "quad": 3,
        "slug": "28-frog",
        "title": "Frog",
        "emoji": "🐸",
        "caption": "1. A frog is a small green animal.\n2. It lives near water and ponds.\n3. A frog sits on a green lily pad.\n4. It can jump very high.\n5. A frog says ribbit ribbit.",
    },
    # Grid L1-3
    {
        "level": 1,
        "grid_key": "L1_G3",
        "quad": 0,
        "slug": "29-kite",
        "title": "Kite",
        "emoji": "🪁",
        "caption": "1. My kite has bright rainbow colors.\n2. It is shaped like a diamond.\n3. It has a long ribbon tail.\n4. Wind lifts the kite up high.\n5. I hold the kite string tightly.",
    },
    {
        "level": 1,
        "grid_key": "L1_G3",
        "quad": 1,
        "slug": "30-hat",
        "title": "Hat",
        "emoji": "👒",
        "caption": "1. I wear a pretty yellow hat.\n2. It has a red ribbon band.\n3. My hat sits on my head.\n4. It shades my face from the sun.\n5. I hang my hat on a hook.",
    },
    {
        "level": 1,
        "grid_key": "L1_G3",
        "quad": 2,
        "slug": "31-shoes",
        "title": "Shoes",
        "emoji": "👟",
        "caption": "1. I have a pair of red shoes.\n2. They have neat white laces.\n3. Shoes keep my two feet safe.\n4. I wear my shoes to run and play.\n5. I keep my shoes clean and tidy.",
    },
    {
        "level": 1,
        "grid_key": "L1_G3",
        "quad": 3,
        "slug": "32-cup",
        "title": "Cup",
        "emoji": "☕",
        "caption": "1. This is my cute blue cup.\n2. It has a curved side handle.\n3. I hold the handle with one hand.\n4. My cup holds water or warm milk.\n5. I wash my cup after drinking.",
    },
    # Grid L1-4
    {
        "level": 1,
        "grid_key": "L1_G4",
        "quad": 0,
        "slug": "33-teddy-bear",
        "title": "Teddy Bear",
        "emoji": "🧸",
        "caption": "1. My teddy bear is soft and brown.\n2. It wears a little red bow tie.\n3. It has two round button eyes.\n4. I hug my teddy bear at bedtime.\n5. My teddy bear is my cozy toy.",
    },
    {
        "level": 1,
        "grid_key": "L1_G4",
        "quad": 1,
        "slug": "34-balloon",
        "title": "Balloon",
        "emoji": "🎈",
        "caption": "1. Balloons are light and round.\n2. They come in red, blue, and yellow.\n3. Air inside makes them float up.\n4. Each balloon has a curly string.\n5. Balloons make parties look cheerful.",
    },
    {
        "level": 1,
        "grid_key": "L1_G4",
        "quad": 2,
        "slug": "35-turtle",
        "title": "Turtle",
        "emoji": "🐢",
        "caption": "1. A turtle has a hard brown shell.\n2. Its shell keeps its body safe.\n3. A turtle walks very slowly.\n4. It can swim in cool water too.\n5. Turtles love munching green leaves.",
    },
    {
        "level": 1,
        "grid_key": "L1_G4",
        "quad": 3,
        "slug": "36-cake",
        "title": "Cake",
        "emoji": "🎂",
        "caption": "1. This is a sweet birthday cake.\n2. It has pink frosting and berries.\n3. Three bright candles glow on top.\n4. We sing happy songs around it.\n5. Sharing cake with family is joyful.",
    },
    # Grid L1-5
    {
        "level": 1,
        "grid_key": "L1_G5",
        "quad": 0,
        "slug": "37-rain",
        "title": "Rain",
        "emoji": "🌧️",
        "caption": "1. Soft rain falls from gray clouds.\n2. Little drops go pitter-patter.\n3. Rain gives fresh water to plants.\n4. Green grass looks clean after rain.\n5. I carry an umbrella in the rain.",
    },
    {
        "level": 1,
        "grid_key": "L1_G5",
        "quad": 1,
        "slug": "38-pencil",
        "title": "Pencil",
        "emoji": "✏️",
        "caption": "1. My pencil is yellow and long.\n2. It has a sharp black point.\n3. A pink eraser sits on top.\n4. I use my pencil to write letters.\n5. I also draw cute pictures with it.",
    },
    {
        "level": 1,
        "grid_key": "L1_G5",
        "quad": 2,
        "slug": "39-sheep",
        "title": "Sheep",
        "emoji": "🐑",
        "caption": "1. A sheep is a gentle farm animal.\n2. Its coat is thick white wool.\n3. Warm wool is used to make sweaters.\n4. A sheep eats soft green grass.\n5. It says baa baa in the field.",
    },
    {
        "level": 1,
        "grid_key": "L1_G5",
        "quad": 3,
        "slug": "40-drum",
        "title": "Drum",
        "emoji": "🥁",
        "caption": "1. This is a shiny red toy drum.\n2. It has two wooden drumsticks.\n3. I tap the top to make a beat.\n4. It goes boom boom tap tap!\n5. Playing music on a drum is fun.",
    },

    # ==================== LEVEL 2: EXPLORER (20 TOPICS • 7 SENTENCES EACH) ====================
    # Grid L2-1
    {
        "level": 2,
        "grid_key": "L2_G1",
        "quad": 0,
        "slug": "21-library",
        "title": "The Library",
        "emoji": "📚",
        "caption": "1. A library is a peaceful place filled with books.\n2. Tall wooden shelves hold stories, comics, and facts.\n3. Children sit quietly and read colorful picture books.\n4. A friendly librarian helps us find new topics.\n5. We can borrow books using a library card.\n6. We always turn pages gently to keep books neat.\n7. Reading in the library grows our imagination.",
    },
    {
        "level": 2,
        "grid_key": "L2_G1",
        "quad": 1,
        "slug": "22-firefighter",
        "title": "Firefighter",
        "emoji": "🧑‍🚒",
        "caption": "1. A firefighter is a brave community helper.\n2. Firefighters wear strong helmets and protective coats.\n3. They ride in a bright red fire truck.\n4. Long water hoses help them put out fires quickly.\n5. They also rescue people and pets from danger.\n6. Firefighters teach children important fire safety rules.\n7. We admire firefighters for their courage and care.",
    },
    {
        "level": 2,
        "grid_key": "L2_G1",
        "quad": 2,
        "slug": "23-giraffe",
        "title": "Giraffe",
        "emoji": "🦒",
        "caption": "1. The giraffe is the tallest animal on land.\n2. It has a very long neck and long legs.\n3. Brown patches cover its golden yellow coat.\n4. A giraffe eats fresh green leaves from high branches.\n5. Its long tongue helps pluck leaves easily.\n6. Giraffes live in warm grasslands in Africa.\n7. They are gentle, quiet, and graceful animals.",
    },
    {
        "level": 2,
        "grid_key": "L2_G1",
        "quad": 3,
        "slug": "24-sunflower",
        "title": "Sunflower",
        "emoji": "🌻",
        "caption": "1. A sunflower is a tall and cheerful plant.\n2. Its big round flower has bright yellow petals.\n3. Young sunflowers turn their faces toward the sun.\n4. Broad green leaves grow along its strong stem.\n5. Bees love visiting sunflowers for sweet pollen.\n6. Hundreds of nutritious seeds grow in the center.\n7. Sunflowers make every garden glow with color.",
    },
    # Grid L2-2
    {
        "level": 2,
        "grid_key": "L2_G2",
        "quad": 0,
        "slug": "25-bicycle",
        "title": "My Bicycle",
        "emoji": "🚲",
        "caption": "1. My bicycle is shiny blue with two round wheels.\n2. It has pedals, handlebars, and a silver bell.\n3. A woven basket in front holds my water bottle.\n4. I always wear a safety helmet before riding.\n5. Pushing the pedals makes the wheels spin smoothly.\n6. Riding my bicycle in the park keeps me active.\n7. Cycling does not make smoke, so it helps Earth too.",
    },
    {
        "level": 2,
        "grid_key": "L2_G2",
        "quad": 1,
        "slug": "26-farmer",
        "title": "The Farmer",
        "emoji": "👨‍🌾",
        "caption": "1. A farmer works hard in the fields every day.\n2. Farmers wake up early at sunrise to tend crops.\n3. They plow the soil and plant tiny seeds.\n4. Fresh water and sunlight help the crops grow.\n5. Farmers grow wheat, rice, fruits, and vegetables.\n6. Tractors help them carry heavy harvests safely.\n7. Thanks to farmers, we have healthy food on our plates.",
    },
    {
        "level": 2,
        "grid_key": "L2_G2",
        "quad": 2,
        "slug": "27-dolphin",
        "title": "Dolphin",
        "emoji": "🐬",
        "caption": "1. A dolphin is a smart and friendly ocean mammal.\n2. It has smooth blue-gray skin and a curved smile.\n3. Dolphins breathe air through a blowhole on top.\n4. They swim fast in groups called pods.\n5. Dolphins love leaping high over ocean waves.\n6. They talk to each other using clicks and whistles.\n7. Watching playful dolphins is a wonderful sight.",
    },
    {
        "level": 2,
        "grid_key": "L2_G2",
        "quad": 3,
        "slug": "28-four-seasons",
        "title": "Four Seasons",
        "emoji": "🍂",
        "caption": "1. A year has four beautiful seasons.\n2. In spring, colorful flowers bloom and birds sing.\n3. Summer brings long, bright, and warm sunny days.\n4. In autumn, leaves turn orange and flutter down.\n5. Winter brings chilly winds, snow, and cozy coats.\n6. Each season changes how trees and weather look.\n7. Every season of the year has its own special joy.",
    },
    # Grid L2-3
    {
        "level": 2,
        "grid_key": "L2_G3",
        "quad": 0,
        "slug": "29-dentist",
        "title": "The Dentist",
        "emoji": "🦷",
        "caption": "1. A dentist is a doctor who cares for our teeth.\n2. Dentists check our teeth and gums with a tiny mirror.\n3. They clean away plaque so our smiles stay bright.\n4. A dentist teaches us how to brush properly.\n5. We should brush our teeth morning and night.\n6. Eating less sticky candy keeps cavities away.\n7. Visiting the dentist helps our teeth stay strong.",
    },
    {
        "level": 2,
        "grid_key": "L2_G3",
        "quad": 1,
        "slug": "30-airplane",
        "title": "Airplane",
        "emoji": "✈️",
        "caption": "1. An airplane is a fast flying machine.\n2. It has two strong wings and powerful engines.\n3. Trained pilots sit in the cockpit to steer it.\n4. Airplanes take off from a long airport runway.\n5. They soar high above white fluffy clouds.\n6. People travel across countries and oceans in hours.\n7. Looking down from an airplane window is exciting.",
    },
    {
        "level": 2,
        "grid_key": "L2_G3",
        "quad": 2,
        "slug": "31-penguin",
        "title": "Penguin",
        "emoji": "🐧",
        "caption": "1. A penguin is a black-and-white bird that cannot fly.\n2. Instead of flying, it is an amazing swimmer!\n3. Penguins use their flippers like paddles in cold water.\n4. Thick feathers keep them warm on icy snow.\n5. On land, penguins waddle upright in a cute way.\n6. Many penguins live together in snowy Antarctica.\n7. Baby penguins have soft gray fluffy feathers.",
    },
    {
        "level": 2,
        "grid_key": "L2_G3",
        "quad": 3,
        "slug": "32-bakery",
        "title": "The Bakery",
        "emoji": "🥐",
        "caption": "1. A bakery smells warm, sweet, and delicious.\n2. Bakers wear clean aprons and tall white hats.\n3. They mix flour, water, and yeast to make dough.\n4. Warm ovens bake golden bread loaves and buns.\n5. Pretty cupcakes and cookies sit in glass trays.\n6. Families buy fresh bread from the bakery each morning.\n7. Baking takes patience, care, and neatness.",
    },
    # Grid L2-4
    {
        "level": 2,
        "grid_key": "L2_G4",
        "quad": 0,
        "slug": "33-ladybug",
        "title": "Ladybug",
        "emoji": "🐞",
        "caption": "1. A ladybug is a tiny round beetle.\n2. It has a shiny red shell with black spots.\n3. Underneath its red shell are delicate flying wings.\n4. Ladybugs crawl gently along green garden leaves.\n5. Gardeners love ladybugs because they protect plants.\n6. They eat tiny pests that harm flowers and crops.\n7. Spotting a cute ladybug always makes kids smile.",
    },
    {
        "level": 2,
        "grid_key": "L2_G4",
        "quad": 1,
        "slug": "34-my-garden",
        "title": "My Garden",
        "emoji": "🪴",
        "caption": "1. Behind our house is a cheerful green garden.\n2. Red tulips, white daisies, and roses bloom there.\n3. I water the soil gently with my watering can.\n4. Soft earthworms keep the garden soil rich and loose.\n5. Colorful butterflies and bees visit the blossoms.\n6. We also grow mint, tomatoes, and green beans.\n7. Caring for a garden teaches kindness toward nature.",
    },
    {
        "level": 2,
        "grid_key": "L2_G4",
        "quad": 2,
        "slug": "35-postman",
        "title": "The Postman",
        "emoji": "📬",
        "caption": "1. A postman delivers letters, cards, and parcels.\n2. He wears a neat uniform and carries a mailbag.\n3. First, mail is sorted by street at the post office.\n4. Then the postman walks or rides to each house.\n5. Getting a birthday card in the mailbox feels special!\n6. Postmen work faithfully in sunny and rainy weather.\n7. They help connect families and friends far apart.",
    },
    {
        "level": 2,
        "grid_key": "L2_G4",
        "quad": 3,
        "slug": "36-camel",
        "title": "Camel",
        "emoji": "🐪",
        "caption": "1. The camel is called the ship of the desert.\n2. It has wide padded feet that do not sink in sand.\n3. Long eyelashes protect its eyes from blowing sand.\n4. A camel stores energy in the hump on its back.\n5. It can walk for days in hot dry deserts.\n6. Camels eat thorny desert bushes and dry grass.\n7. Desert travelers rely on gentle, sturdy camels.",
    },
    # Grid L2-5
    {
        "level": 2,
        "grid_key": "L2_G5",
        "quad": 0,
        "slug": "37-keeping-clean",
        "title": "Keeping Clean",
        "emoji": "🧼",
        "caption": "1. Keeping our body clean helps us stay healthy.\n2. We wash our hands with soap for twenty seconds.\n3. Bubbly soap washes away invisible germs and dirt.\n4. Taking a bath keeps our skin fresh and cool.\n5. We trim our nails and comb our hair neatly.\n6. Wearing clean clothes makes us feel comfortable.\n7. Clean habits protect both us and our family.",
    },
    {
        "level": 2,
        "grid_key": "L2_G5",
        "quad": 1,
        "slug": "38-day-at-the-zoo",
        "title": "A Day at the Zoo",
        "emoji": "🦓",
        "caption": "1. Visiting the zoo is an exciting learning trip.\n2. Striped zebras and tall giraffes walk in wide enclosures.\n3. Playful monkeys swing and chatter in the trees.\n4. Zookeepers feed the animals fresh food and water.\n5. Information signs teach us where each animal lives.\n6. Visitors never tease animals or throw litter inside.\n7. A zoo trip inspires us to protect wildlife.",
    },
    {
        "level": 2,
        "grid_key": "L2_G5",
        "quad": 2,
        "slug": "39-police-officer",
        "title": "Police Officer",
        "emoji": "👮",
        "caption": "1. A police officer helps keep our neighborhood safe.\n2. Officers wear a neat uniform and a shiny badge.\n3. Traffic officers guide cars safely at busy crossings.\n4. They help children and elders cross the street.\n5. If someone is lost, a police officer lends a hand.\n6. Following safety rules makes their job easier.\n7. We thank police officers for serving our town.",
    },
    {
        "level": 2,
        "grid_key": "L2_G5",
        "quad": 3,
        "slug": "40-blue-ocean",
        "title": "The Blue Ocean",
        "emoji": "🌊",
        "caption": "1. Vast blue oceans cover most of planet Earth.\n2. Ocean water is salty and full of rolling waves.\n3. Coral reefs look like colorful underwater gardens.\n4. Sea turtles, whales, starfish, and fish live there.\n5. Tiny ocean plants make much of the oxygen we breathe.\n6. Plastic trash hurts sea creatures, so beaches must stay clean.\n7. Protecting the ocean keeps our whole planet healthy.",
    },

    # ==================== LEVEL 3: PRO LEVEL (20 POEMS • 8 RHYMING LINES EACH) ====================
    # Grid L3-1
    {
        "level": 3,
        "grid_key": "L3_G1",
        "quad": 0,
        "slug": "21-the-paper-boat",
        "title": "The Little Paper Boat",
        "emoji": "⛵",
        "caption": "I folded up a sheet of white,\nAnd pressed the corners neat and tight.\nUpon the sparkling stream it goes,\nRight where the gentle current flows.\nPast mossy stones and reeds of green,\nThe bravest boat you've ever seen!\nIt dances lightly on the foam,\nUntil the river carries it home.",
    },
    {
        "level": 3,
        "grid_key": "L3_G1",
        "quad": 1,
        "slug": "22-busy-little-bee",
        "title": "Busy Little Honeybee",
        "emoji": "🐝",
        "caption": "Zooming softly through the air,\nBlossoms blooming everywhere!\nJacket striped in gold and black,\nPollen dusted on her back.\nSipping nectar sweet and bright,\nWorking hard from morning light.\nBack inside the cozy hive,\nGolden honey keeps them alive!",
    },
    {
        "level": 3,
        "grid_key": "L3_G1",
        "quad": 2,
        "slug": "23-golden-morning-sun",
        "title": "Golden Morning Sun",
        "emoji": "🌅",
        "caption": "Over the hills at break of day,\nNighttime shadows slip away.\nUp comes the sun so round and gold,\nWarming the meadow fresh and cold.\nRobins wake and start to sing,\nDewdrops shine on every wing.\nStretch your arms and greet the light,\nAnother day begins so bright!",
    },
    {
        "level": 3,
        "grid_key": "L3_G1",
        "quad": 3,
        "slug": "24-fluffy-white-cloud",
        "title": "The Fluffy White Cloud",
        "emoji": "☁️",
        "caption": "High above the treetops tall,\nFloats a cotton-candy ball.\nFirst a bunny, then a sheep,\nDrifting through the sky so deep.\nPushed along by playful breeze,\nSailing past the mountain trees.\nSoft white cloud sohigh and free,\nWave a puffy hand at me!".replace("sohigh", "so high"),
    },
    # Grid L3-2
    {
        "level": 3,
        "grid_key": "L3_G2",
        "quad": 0,
        "slug": "25-up-goes-my-kite",
        "title": "Up Goes My Kite",
        "emoji": "🪁",
        "caption": "A sudden gust begins to blow,\nAcross the grassy hill I go!\nUnwind the string and let it soar,\nTen feet up, then twenty more!\nRibbons flutter red and blue,\nDancing in theSunny view.\nTugging gently in my hand,\nHigh above the quiet land.".replace("theSunny", "the sunny"),
    },
    {
        "level": 3,
        "grid_key": "L3_G2",
        "quad": 1,
        "slug": "26-grandmas-cozy-kitchen",
        "title": "Grandma's Cozy Kitchen",
        "emoji": "👵",
        "caption": "Cinnamon, sugar, butter, and spice,\nGrandma's kitchen smells so nice!\nSilver hair and gentle eyes,\nBaking cookies, tarts, and pies.\nStories told beside my chair,\nWarmth and laughter fill the air.\nOf all the treasures near and far,\nGrandma's hugs are the sweetest star.",
    },
    {
        "level": 3,
        "grid_key": "L3_G2",
        "quad": 2,
        "slug": "27-the-wise-old-owl",
        "title": "The Wise Old Owl",
        "emoji": "🦉",
        "caption": "High upon an oak tree bough,\nSits a feathered watcher now.\nLantern eyes so round and wide,\nPeering through the eventide.\nHoo-hoo echoes soft and low,\nWhere the silver moonbeams glow.\nListening more and speaking less,\nGives the owl his cleverness!",
    },
    {
        "level": 3,
        "grid_key": "L3_G2",
        "quad": 3,
        "slug": "28-dancing-butterfly",
        "title": "Dancing Butterfly",
        "emoji": "🦋",
        "caption": "Once a caterpillar small,\nCrawling up the garden wall.\nWrapped inside a quiet shell,\nResting soundly, sleeping well.\nOut she stepped on painted wings,\nWhere the summer breeze now sings!\nDipping low and floating high,\nLike a flower in the sky.",
    },
    # Grid L3-3
    {
        "level": 3,
        "grid_key": "L3_G3",
        "quad": 0,
        "slug": "29-seashells-by-the-shore",
        "title": "Seashells by the Shore",
        "emoji": "🐚",
        "caption": "Golden sand beneath my toes,\nCool blue water comes and goes.\nLittle treasures pink and pearl,\nShaped with spirals, ridge, and swirl.\nHold a shell beside your ear,\nOcean whispers you will hear!\nFootprints wash away in foam,\nWhile the sea gulls glide back home.",
    },
    {
        "level": 3,
        "grid_key": "L3_G3",
        "quad": 1,
        "slug": "30-choo-choo-train",
        "title": "Choo-Choo Goes the Train",
        "emoji": "🚂",
        "caption": "Clickety-clack along the track,\nSilver wheels go front and back!\nOver bridges made of stone,\nWhere the wildflowers have grown.\nThrough the tunnel dark and deep,\nOut into the sun we leap!\nWhistle blowing loud and clear,\nWaving to the townsfolk near.",
    },
    {
        "level": 3,
        "grid_key": "L3_G3",
        "quad": 2,
        "slug": "31-whirling-autumn-leaves",
        "title": "Whirling Autumn Leaves",
        "emoji": "🍁",
        "caption": "Crimson, amber, bronze, and gold,\nAutumn's story now unfolds.\nCrisp cool breezes shake the trees,\nDownward twirl the maple leaves!\nCrunch and rustle under shoes,\nPainted in a hundred hues.\nBlanketing the sleepy ground,\nTill the winter snow comes round.",
    },
    {
        "level": 3,
        "grid_key": "L3_G3",
        "quad": 3,
        "slug": "32-the-happy-snowman",
        "title": "The Happy Snowman",
        "emoji": "⛄",
        "caption": "Roll a snowball big and round,\nPat it firmly on the ground.\nStack a second, then a head,\nAdd a cozy scarf of red!\nPebble smile and carrot nose,\nStanding proudly as it snows.\nThough he's made of frost and ice,\nHis cheerful wave feels warm and nice!",
    },
    # Grid L3-4
    {
        "level": 3,
        "grid_key": "L3_G4",
        "quad": 0,
        "slug": "33-seeds-of-kindness",
        "title": "Little Seeds of Kindness",
        "emoji": "💛",
        "caption": "A gentle word, a helping hand,\nThe sweetest gift in all the land.\nShare an umbrella in the rain,\nEase a friend's small bump or pain.\nSmiles are like a sunny ray,\nChasing gloomy clouds away.\nPlant a kindly deed each hour,\nWatch it bloom into a flower!",
    },
    {
        "level": 3,
        "grid_key": "L3_G4",
        "quad": 1,
        "slug": "34-silver-moon-lullaby",
        "title": "Silver Moon Lullaby",
        "emoji": "🌙",
        "caption": "Hush now, little sleepyhead,\nTuck the blanket round your bed.\nOutside in the velvet sky,\nSails a silver boat on high.\nCrickets hum a gentle tune,\nUnderneath the crescent moon.\nClose your eyes and drift away,\nRest until the morning day.",
    },
    {
        "level": 3,
        "grid_key": "L3_G4",
        "quad": 2,
        "slug": "35-acorn-in-the-oak",
        "title": "Acorn in the Oak Tree",
        "emoji": "🐿️",
        "caption": "Bushy tail and bright brown eyes,\nUp the sturdy trunk he flies!\nHopping lightly limb to limb,\nNot a branch too high for him.\nTucking acorns one by one,\nUnderneath the autumn sun.\nClever squirrel, quick and neat,\nSaving up his winter treat!",
    },
    {
        "level": 3,
        "grid_key": "L3_G4",
        "quad": 3,
        "slug": "36-bridge-of-seven-colors",
        "title": "Bridge of Seven Colors",
        "emoji": "🌈",
        "caption": "Raindrops patter, then they cease,\nLeaving meadows fresh in peace.\nOut peeks sun through misty air,\nPainting magic up the stair!\nViolet, blue, and emerald green,\nYellow, orange, red are seen.\nSeven ribbons arched so high,\nSmiling wide across the sky!",
    },
    # Grid L3-5
    {
        "level": 3,
        "grid_key": "L3_G5",
        "quad": 0,
        "slug": "37-inside-my-storybook",
        "title": "Inside My Storybook",
        "emoji": "📖",
        "caption": "Open up the cover wide,\nStep into the world inside!\nCastles tall and oceans blue,\nTalking bears and rockets too.\nNever leaving home at all,\nYet I climb a mountain tall!\nEvery page a brand-new door,\nTurn a leaf and read some more.",
    },
    {
        "level": 3,
        "grid_key": "L3_G5",
        "quad": 1,
        "slug": "38-a-tall-green-friend",
        "title": "A Tall Green Friend",
        "emoji": "🌳",
        "caption": "Dig a hollow in the earth,\nGive a tiny sapling birth.\nPat the soil around its root,\nWater well the tender shoot.\nYear by year its branches spread,\nMaking shade above our head.\nHome for robins, clean fresh air,\nThank you, tree, for all your care!",
    },
    {
        "level": 3,
        "grid_key": "L3_G5",
        "quad": 2,
        "slug": "39-tick-tock-clock",
        "title": "Tick-Tock Goes the Clock",
        "emoji": "⏰",
        "caption": "Tick-tock, tick-tock on the wall,\nCounting moments big and small.\nTwo neat hands go round and round,\nWith a steady cheerful sound.\nTime to wake and time to learn,\nTime to play when lessons turn.\nEvery minute bright and new,\nSpend it well in all you do!",
    },
    {
        "level": 3,
        "grid_key": "L3_G5",
        "quad": 3,
        "slug": "40-reach-for-the-stars",
        "title": "Reach for the Stars",
        "emoji": "🌟",
        "caption": "Through my telescope tonight,\nGalaxies are shining bright.\nEvery question that I ask,\nEvery puzzle, book, and task,\nBuilds a ladder strong and true,\nReaching past the sky of blue.\nKeep your curious heart aglow,\nThere's a universe to know!",
    },
]


def trim_and_center(quad_img: Image.Image) -> Image.Image:
    """Trim outer margin specks/gutters and center drawing on a 640x480 white card."""
    w, h = quad_img.size
    # Inset 4% from quadrant edges to avoid neighboring quadrant bleed
    inset_x = int(w * 0.04)
    inset_y = int(h * 0.04)
    inner = quad_img.crop((inset_x, inset_y, w - inset_x, h - inset_y)).convert("RGB")

    iw, ih = inner.size
    sw = 220
    sh = max(1, int(round(ih * (sw / float(iw)))))
    small = inner.resize((sw, sh), Image.Resampling.BILINEAR)
    px = small.load()

    xs = []
    ys = []
    for y in range(sh):
        for x in range(sw):
            r, g, b = px[x, y]
            _, sat, val = colorsys.rgb_to_hsv(r / 255.0, g / 255.0, b / 255.0)
            lum = (r + g + b) / 3.0
            if lum < 242 or (sat > 0.08 and val < 0.98):
                xs.append(x)
                ys.append(y)

    if xs and ys:
        sx = iw / float(sw)
        sy = ih / float(sh)
        x1 = max(0, int(min(xs) * sx) - 14)
        y1 = max(0, int(min(ys) * sy) - 14)
        x2 = min(iw, int((max(xs) + 1) * sx) + 14)
        y2 = min(ih, int((max(ys) + 1) * sy) + 14)
        inner = inner.crop((x1, y1, x2, y2))

    canvas = Image.new("RGB", (TARGET_W, TARGET_H), (255, 255, 255))
    inner.thumbnail((TARGET_W - 28, TARGET_H - 28), Image.Resampling.LANCZOS)
    ox = (TARGET_W - inner.width) // 2
    oy = (TARGET_H - inner.height) // 2
    canvas.paste(inner, (ox, oy))
    return canvas


def to_audio_text(title: str, caption: str) -> str:
    cleaned_lines = []
    for line in caption.splitlines():
        line = line.strip()
        if not line:
            continue
        # Strip leading "1. " numbers for smooth natural speech
        import re
        line = re.sub(r"^\d+\.\s*", "", line)
        cleaned_lines.append(line)
    return f"{title}. " + " ".join(cleaned_lines)


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--grid-map", type=Path, required=True, help="JSON mapping grid_key -> image path")
    parser.add_argument("--skip-upload", action="store_true")
    args = parser.parse_args()

    grid_map: dict[str, str] = json.loads(args.grid_map.read_text(encoding="utf-8"))
    loaded_grids: dict[str, Image.Image] = {}
    for k, p in grid_map.items():
        fp = Path(p)
        if not fp.is_file():
            raise FileNotFoundError(f"Missing generated grid {k}: {fp}")
        loaded_grids[k] = Image.open(fp).convert("RGB")

    env = sb.load_env()
    supabase_url = (env.get("NEXT_PUBLIC_SUPABASE_URL") or "").rstrip("/")

    existing_topics: list[dict] = json.loads(TOPICS_JSON.read_text(encoding="utf-8"))
    # Keep first 20 per level (idempotent reruns)
    kept_topics = [
        t for t in existing_topics
        if int(Path(t["object_path"]).stem.split("-")[0]) <= 20
    ]

    jobs: list[tuple[str, Path]] = []
    qa_by_level: dict[int, list[tuple[str, Image.Image, int]]] = {1: [], 2: [], 3: []}
    new_entries: list[dict] = []

    for item in NEW_TOPICS:
        lvl = item["level"]
        grid_im = loaded_grids[item["grid_key"]]
        gw, gh = grid_im.size
        hw, hh = gw // 2, gh // 2
        q = item["quad"]
        qx1 = (q % 2) * hw
        qy1 = (q // 2) * hh
        quad_crop = grid_im.crop((qx1, qy1, qx1 + hw, qy1 + hh))
        card_pic = trim_and_center(quad_crop)

        filename = f"{item['slug']}.jpg"
        out_dir = ROOT / "public" / "reading" / f"level-{lvl}-pics"
        out_dir.mkdir(parents=True, exist_ok=True)
        out_path = out_dir / filename

        quality = 85
        while True:
            card_pic.save(out_path, format="JPEG", quality=quality, optimize=True, progressive=True)
            sz = out_path.stat().st_size
            if sz < 70 * 1024 or quality <= 65:
                break
            quality -= 5

        qa_by_level[lvl].append((filename, card_pic, sz))
        rel_object = f"level-{lvl}-pics/{filename}"
        local_url = f"/reading/{rel_object}"
        cdn_url = (
            f"{supabase_url}/storage/v1/object/public/{BUCKET}/{rel_object}"
            if supabase_url
            else local_url
        )
        jobs.append((rel_object, out_path))

        new_entries.append(
            {
                "id": f"l{lvl}-{item['slug']}",
                "title": item["title"],
                "level": lvl,
                "emoji": item["emoji"],
                "object_path": rel_object,
                "local_path": local_url,
                "image_url": cdn_url,
                "caption": item["caption"],
                "audio_text": to_audio_text(item["title"], item["caption"]),
            }
        )

    # Sort cleanly by level then topic number (01..40 per level = 120 total)
    combined = kept_topics + new_entries
    combined.sort(key=lambda t: (t["level"], int(Path(t["object_path"]).stem.split("-")[0])))
    TOPICS_JSON.write_text(
        json.dumps(combined, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    print(f"Updated {TOPICS_JSON} -> {len(combined)} total topics (40 per level)")

    # Build 3 QA sheets in scratch/
    QA_DIR.mkdir(parents=True, exist_ok=True)
    for lvl, items in qa_by_level.items():
        cols, rows = 5, 4
        cw, ch = 340, 285
        sheet = Image.new("RGB", (cols * cw, rows * ch), (245, 247, 250))
        draw = ImageDraw.Draw(sheet)
        for idx, (name, img, sz) in enumerate(items):
            thumb = img.copy()
            thumb.thumbnail((cw - 16, ch - 36), Image.Resampling.LANCZOS)
            x = (idx % cols) * cw + 8
            y = (idx // cols) * ch + 28
            sheet.paste(thumb, (x, y))
            draw.text((x + 2, (idx // cols) * ch + 6), f"{name[:24]} ({sz/1024:.0f}KB)", fill=(20, 20, 20))
        qa_out = QA_DIR / f"new_lvl{lvl}_pics_qa.jpg"
        sheet.save(qa_out, quality=88)
        print(f"Level {lvl} QA sheet -> {qa_out}")

    if not args.skip_upload:
        manifest = ROOT / "public" / "reading" / "new-60-pics-manifest.json"
        sb.upload_many(BUCKET, jobs, manifest)

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
