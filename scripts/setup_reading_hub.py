#!/usr/bin/env python3
"""
Prepare Picture Reading Hub assets:
1. Copy the 60 unique optimized reading cards (20 per level) with clean URL-safe slugs
   into public/reading/level-1/, level-2/, level-3/ (local fallback).
2. Generate data/readingTopics.json with complete metadata (id, title, level,
   image_url, local_path, audio_text, caption, emoji).
3. Ensure Supabase public bucket 'reading-hub' exists and upload all 60 images.
"""

from __future__ import annotations

import argparse
import json
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))

import supabase_storage as sb

BUCKET = "reading-hub"

LEVEL_1_DIR = ROOT / "Basic level"
LEVEL_2_DIR = ROOT / "Advanced level"
LEVEL_3_DIR = ROOT / "Pro level"

TOPICS = [
    # ==================== LEVEL 1: STARTER / BASIC (20) ====================
    {
        "level": 1,
        "slug": "01-horse",
        "src": LEVEL_1_DIR / "1000136728 (1536×2752).jpg",
        "title": "Horse",
        "emoji": "🐴",
        "caption": "1. A horse is a big animal.\n2. It has four long legs.\n3. It can run very fast.\n4. A horse eats green grass.",
        "audio_text": "Horse. A horse is a big animal. It has four long legs. It can run very fast. A horse eats green grass.",
    },
    {
        "level": 1,
        "slug": "02-cow",
        "src": LEVEL_1_DIR / "1000136729 (1536×2752).jpg",
        "title": "Cow",
        "emoji": "🐄",
        "caption": "1. A cow is a farm animal.\n2. It gives us fresh milk.\n3. It says moo moo.\n4. A cow eats green grass.",
        "audio_text": "Cow. A cow is a farm animal. It gives us fresh milk. It says moo moo. A cow eats green grass.",
    },
    {
        "level": 1,
        "slug": "03-apple",
        "src": LEVEL_1_DIR / "1000136730 (1536×2752).jpg",
        "title": "Apple",
        "emoji": "🍎",
        "caption": "1. An apple is a sweet fruit.\n2. It is red in color.\n3. It grows on a tree.\n4. Apples keep us healthy.",
        "audio_text": "Apple. An apple is a sweet fruit. It is red in color. It grows on a tree. Apples keep us healthy.",
    },
    {
        "level": 1,
        "slug": "04-mango",
        "src": LEVEL_1_DIR / "1000136731 (1536×2752).jpg",
        "title": "Mango",
        "emoji": "🥭",
        "caption": "1. A mango is a tasty fruit.\n2. It is yellow and sweet.\n3. We eat it in summer.\n4. Mango juice is very yummy.",
        "audio_text": "Mango. A mango is a tasty fruit. It is yellow and sweet. We eat it in summer. Mango juice is very yummy.",
    },
    {
        "level": 1,
        "slug": "05-sun",
        "src": LEVEL_1_DIR / "1000136732 (1536×2752).jpg",
        "title": "Sun",
        "emoji": "☀️",
        "caption": "1. The sun is big and round.\n2. It shines in the sky.\n3. It gives us light and heat.\n4. We see it in the morning.",
        "audio_text": "Sun. The sun is big and round. It shines in the sky. It gives us light and heat. We see it in the morning.",
    },
    {
        "level": 1,
        "slug": "06-moon",
        "src": LEVEL_1_DIR / "1000136734 (1536×2752).jpg",
        "title": "Moon",
        "emoji": "🌙",
        "caption": "1. We see the moon at night.\n2. It shines in the dark sky.\n3. Little stars shine around it.\n4. The moon looks soft and calm.",
        "audio_text": "Moon. We see the moon at night. It shines in the dark sky. Little stars shine around it. The moon looks soft and calm.",
    },
    {
        "level": 1,
        "slug": "07-car",
        "src": LEVEL_1_DIR / "1000136735 (1536×2752).jpg",
        "title": "Car",
        "emoji": "🚗",
        "caption": "1. A car has four round wheels.\n2. It moves on the road.\n3. It takes us to places.\n4. A car can go fast or slow.",
        "audio_text": "Car. A car has four round wheels. It moves on the road. It takes us to places. A car can go fast or slow.",
    },
    {
        "level": 1,
        "slug": "08-fish",
        "src": LEVEL_1_DIR / "1000136736 (1536×2752).jpg",
        "title": "Fish",
        "emoji": "🐟",
        "caption": "1. A fish lives in water.\n2. It swims with its tail and fins.\n3. Fish come in many colors.\n4. A fish cannot live on land.",
        "audio_text": "Fish. A fish lives in water. It swims with its tail and fins. Fish come in many colors. A fish cannot live on land.",
    },
    {
        "level": 1,
        "slug": "09-bus",
        "src": LEVEL_1_DIR / "1000136737 (1536×2752).jpg",
        "title": "Bus",
        "emoji": "🚌",
        "caption": "1. This is a big yellow bus.\n2. It takes kids to school.\n3. Many children sit inside it.\n4. It has big windows and wheels.",
        "audio_text": "Bus. This is a big yellow bus. It takes kids to school. Many children sit inside it. It has big windows and wheels.",
    },
    {
        "level": 1,
        "slug": "10-duck",
        "src": LEVEL_1_DIR / "1000136738 (1536×2752).jpg",
        "title": "Duck",
        "emoji": "🦆",
        "caption": "1. A duck is a water bird.\n2. It swims in the pond.\n3. It says quack quack.\n4. A baby duck is a duckling.",
        "audio_text": "Duck. A duck is a water bird. It swims in the pond. It says quack quack. A baby duck is a duckling.",
    },
    {
        "level": 1,
        "slug": "11-lion",
        "src": LEVEL_1_DIR / "1000136739 (1536×2752).jpg",
        "title": "Lion",
        "emoji": "🦁",
        "caption": "1. A lion is a big animal.\n2. It has a furry mane.\n3. It is called king of the jungle.\n4. A lion has a loud roar.",
        "audio_text": "Lion. A lion is a big animal. It has a furry mane. It is called king of the jungle. A lion has a loud roar.",
    },
    {
        "level": 1,
        "slug": "12-elephant",
        "src": LEVEL_1_DIR / "1000136740 (1536×2752).jpg",
        "title": "Elephant",
        "emoji": "🐘",
        "caption": "1. An elephant is very big.\n2. It has a long trunk.\n3. It has two big ears.\n4. Elephants love to eat plants.",
        "audio_text": "Elephant. An elephant is very big. It has a long trunk. It has two big ears. Elephants love to eat plants.",
    },
    {
        "level": 1,
        "slug": "13-tree",
        "src": LEVEL_1_DIR / "1000136741 (1536×2752).jpg",
        "title": "Tree",
        "emoji": "🌳",
        "caption": "1. A tree is tall and strong.\n2. It has many green leaves.\n3. Birds sit on tree branches.\n4. Trees give us cool shade.",
        "audio_text": "Tree. A tree is tall and strong. It has many green leaves. Birds sit on tree branches. Trees give us cool shade.",
    },
    {
        "level": 1,
        "slug": "14-flower",
        "src": LEVEL_1_DIR / "1000136742 (1536×2752).jpg",
        "title": "Flower",
        "emoji": "🌸",
        "caption": "1. A flower is soft and pretty.\n2. It has colorful petals.\n3. Flowers smell very nice.\n4. Bees visit flowers every day.",
        "audio_text": "Flower. A flower is soft and pretty. It has colorful petals. Flowers smell very nice. Bees visit flowers every day.",
    },
    {
        "level": 1,
        "slug": "15-ball",
        "src": LEVEL_1_DIR / "1000136743 (1536×2752).jpg",
        "title": "Ball",
        "emoji": "⚽",
        "caption": "1. A ball is round in shape.\n2. It bounces on the ground.\n3. We throw and catch the ball.\n4. Playing with a ball is fun.",
        "audio_text": "Ball. A ball is round in shape. It bounces on the ground. We throw and catch the ball. Playing with a ball is fun.",
    },
    {
        "level": 1,
        "slug": "16-book",
        "src": LEVEL_1_DIR / "1000136744 (1536×2752).jpg",
        "title": "Book",
        "emoji": "📖",
        "caption": "1. A book has many pages.\n2. It has words and pictures.\n3. We read books to learn.\n4. I take care of my book.",
        "audio_text": "Book. A book has many pages. It has words and pictures. We read books to learn. I take care of my book.",
    },
    {
        "level": 1,
        "slug": "17-house",
        "src": LEVEL_1_DIR / "1000136745 (1536×2752).jpg",
        "title": "House",
        "emoji": "🏠",
        "caption": "1. This is a cozy house.\n2. It has a door and windows.\n3. My family lives here safely.\n4. We keep our house clean.",
        "audio_text": "House. This is a cozy house. It has a door and windows. My family lives here safely. We keep our house clean.",
    },
    {
        "level": 1,
        "slug": "18-dog",
        "src": LEVEL_1_DIR / "Gemini_Generated_Image_h80gcdh80gcdh80g.jpeg",
        "title": "Dog",
        "emoji": "🐶",
        "caption": "1. A dog is a cute pet.\n2. It has four legs and a tail.\n3. It says woof woof.\n4. A dog loves to play with a ball.",
        "audio_text": "Dog. A dog is a cute pet. It has four legs and a tail. It says woof woof. A dog loves to play with a ball.",
    },
    {
        "level": 1,
        "slug": "19-cat",
        "src": LEVEL_1_DIR / "Gemini_Generated_Image_lupvqxlupvqxlupv.jpeg",
        "title": "Cat",
        "emoji": "🐱",
        "caption": "1. A cat is a cute pet.\n2. It has four legs and a beautiful tail.\n3. It says meow meow.\n4. A cat loves to play with a ball.",
        "audio_text": "Cat. A cat is a cute pet. It has four legs and a beautiful tail. It says meow meow. A cat loves to play with a ball.",
    },
    {
        "level": 1,
        "slug": "20-school",
        "src": LEVEL_1_DIR / "IMG_20261126_083701.jpg",
        "title": "School",
        "emoji": "🏫",
        "caption": "1. I go to school daily.\n2. My teacher is very kind.\n3. I learn and play with friends.\n4. I love my school.",
        "audio_text": "School. I go to school daily. My teacher is very kind. I learn and play with friends. I love my school.",
    },
    # ==================== LEVEL 2: EXPLORER / INTERMEDIATE (20) ====================
    {
        "level": 2,
        "slug": "01-rainbow",
        "src": LEVEL_2_DIR / "1000136774 (1536×2752).jpg",
        "title": "Rainbow",
        "emoji": "🌈",
        "caption": "1. A rainbow is a colorful arch in the sky.\n2. It has seven bright colors in a row.\n3. We often see it after the rain stops.\n4. Sunlight shines through raindrops to make it.\n5. Red, yellow, green, and blue are in it.\n6. It looks like a big bridge of colors.\n7. Seeing a rainbow brings a big smile.",
        "audio_text": "Rainbow. A rainbow is a colorful arch in the sky. It has seven bright colors in a row. We often see it after the rain stops. Sunlight shines through raindrops to make it. Red, yellow, green, and blue are in it. It looks like a big bridge of colors. Seeing a rainbow brings a big smile.",
    },
    {
        "level": 2,
        "slug": "02-butterfly",
        "src": LEVEL_2_DIR / "1000136775 (1536×2752).jpg",
        "title": "Butterfly",
        "emoji": "🦋",
        "caption": "1. A butterfly is a gentle flying insect.\n2. It has four colorful wings with patterns.\n3. Butterflies flutter softly around flowers.\n4. They sip sweet nectar from blossoms.\n5. A butterfly starts life as a tiny egg.\n6. It grows into a caterpillar before changing.\n7. Butterflies make gardens look lively.",
        "audio_text": "Butterfly. A butterfly is a gentle flying insect. It has four colorful wings with patterns. Butterflies flutter softly around flowers. They sip sweet nectar from blossoms. A butterfly starts life as a tiny egg. It grows into a caterpillar before changing. Butterflies make gardens look lively.",
    },
    {
        "level": 2,
        "slug": "03-train",
        "src": LEVEL_2_DIR / "1000136776 (1536×2752).jpg",
        "title": "Train",
        "emoji": "🚂",
        "caption": "1. A train runs on long metal tracks.\n2. The front engine pulls the coaches behind.\n3. Many passengers ride trains to travel far.\n4. Trains stop at a busy railway station.\n5. A train whistle makes a loud sound.\n6. Looking out the window on a train is fun.\n7. Trains carry people and goods safely.",
        "audio_text": "Train. A train runs on long metal tracks. The front engine pulls the coaches behind. Many passengers ride trains to travel far. Trains stop at a busy railway station. A train whistle makes a loud sound. Looking out the window on a train is fun. Trains carry people and goods safely.",
    },
    {
        "level": 2,
        "slug": "04-clock",
        "src": LEVEL_2_DIR / "1000136777 (1536×2752).jpg",
        "title": "Clock",
        "emoji": "⏰",
        "caption": "1. A clock shows us the time of day.\n2. It has numbers from one to twelve.\n3. Its hands move around in a circle.\n4. The short hand points to the hour.\n5. The long hand points to the minutes.\n6. A clock helps us wake up on time.\n7. Using our time well is a good habit.",
        "audio_text": "Clock. A clock shows us the time of day. It has numbers from one to twelve. Its hands move around in a circle. The short hand points to the hour. The long hand points to the minutes. A clock helps us wake up on time. Using our time well is a good habit.",
    },
    {
        "level": 2,
        "slug": "05-teacher",
        "src": LEVEL_2_DIR / "1000136778 (1536×2752).jpg",
        "title": "Teacher",
        "emoji": "👩‍🏫",
        "caption": "1. A teacher helps us learn at school.\n2. Teachers teach us letters, numbers, and stories.\n3. They explain hard lessons in easy ways.\n4. They answer our questions with patience.\n5. They teach us good manners and sharing.\n6. A good teacher helps us feel confident.\n7. I respect and listen to my teacher.",
        "audio_text": "Teacher. A teacher helps us learn at school. Teachers teach us letters, numbers, and stories. They explain hard lessons in easy ways. They answer our questions with patience. They teach us good manners and sharing. A good teacher helps us feel confident. I respect and listen to my teacher.",
    },
    {
        "level": 2,
        "slug": "06-good-habits",
        "src": LEVEL_2_DIR / "1000136779 (1536×2752).jpg",
        "title": "Good Habits",
        "emoji": "✨",
        "caption": "1. Good habits help us every single day.\n2. Waking up early gives us a fresh start.\n3. Washing hands keeps germs away from us.\n4. Saying please and thank you is polite.\n5. Tidying up toys keeps our room neat.\n6. Helping others shows a kind heart.\n7. Good habits help everyone like us.",
        "audio_text": "Good Habits. Good habits help us every single day. Waking up early gives us a fresh start. Washing hands keeps germs away from us. Saying please and thank you is polite. Tidying up toys keeps our room neat. Helping others shows a kind heart. Good habits help everyone like us.",
    },
    {
        "level": 2,
        "slug": "07-computer",
        "src": LEVEL_2_DIR / "1000136780 (1536×2752).jpg",
        "title": "Computer",
        "emoji": "💻",
        "caption": "1. A computer is a smart electronic machine.\n2. It has a screen, keyboard, and mouse.\n3. We type words and numbers on the keyboard.\n4. We click with the mouse to open things.\n5. Computers help us draw, type, and learn.\n6. We use them at home, school, and offices.\n7. We take breaks so our eyes stay rested.",
        "audio_text": "Computer. A computer is a smart electronic machine. It has a screen, keyboard, and mouse. We type words and numbers on the keyboard. We click with the mouse to open things. Computers help us draw, type, and learn. We use them at home, school, and offices. We take breaks so our eyes stay rested.",
    },
    {
        "level": 2,
        "slug": "08-healthy-food",
        "src": LEVEL_2_DIR / "1000136781 (1536×2752).jpg",
        "title": "Healthy Food",
        "emoji": "🥗",
        "caption": "1. Healthy food gives us energy to play.\n2. Fruits and vegetables have good vitamins.\n3. Drinking milk makes bones strong.\n4. Rice, bread, and lentils give us strength.\n5. We wash fruits and hands before eating.\n6. Too much candy is not good for teeth.\n7. Healthy food helps us grow smart and strong.",
        "audio_text": "Healthy Food. Healthy food gives us energy to play. Fruits and vegetables have good vitamins. Drinking milk makes bones strong. Rice, bread, and lentils give us strength. We wash fruits and hands before eating. Too much candy is not good for teeth. Healthy food helps us grow smart and strong.",
    },
    {
        "level": 2,
        "slug": "09-earth",
        "src": LEVEL_2_DIR / "1000136782 (1536×2752).jpg",
        "title": "Earth",
        "emoji": "🌍",
        "caption": "1. Earth is the planet where we live.\n2. It has blue oceans and green land.\n3. People, animals, and plants live on Earth.\n4. Air and water help life grow here.\n5. Earth moves around the sun every year.\n6. Planting trees helps keep Earth healthy.\n7. We must take good care of our Earth.",
        "audio_text": "Earth. Earth is the planet where we live. It has blue oceans and green land. People, animals, and plants live on Earth. Air and water help life grow here. Earth moves around the sun every year. Planting trees helps keep Earth healthy. We must take good care of our Earth.",
    },
    {
        "level": 2,
        "slug": "10-myself",
        "src": LEVEL_2_DIR / "Gemini_Generated_Image_4v6oi04v6oi04v6o (1).jpeg",
        "title": "Myself",
        "emoji": "🧒",
        "caption": "1. I am a happy and curious kid.\n2. I brush my teeth every morning and night.\n3. I like reading picture books and drawing.\n4. I listen carefully to my parents and teachers.\n5. I share my toys with my friends.\n6. I eat healthy food to stay strong.\n7. I try my best to learn new things.",
        "audio_text": "Myself. I am a happy and curious kid. I brush my teeth every morning and night. I like reading picture books and drawing. I listen carefully to my parents and teachers. I share my toys with my friends. I eat healthy food to stay strong. I try my best to learn new things.",
    },
    {
        "level": 2,
        "slug": "11-my-school",
        "src": LEVEL_2_DIR / "IMG_20261126_083838.jpg",
        "title": "My School",
        "emoji": "🏫",
        "caption": "1. My school is a fun place to learn.\n2. It has big and bright classrooms.\n3. My teachers are kind and helpful.\n4. We learn reading, writing, and math.\n5. We play games in the big playground.\n6. I share lunch with my friends.\n7. I love going to school every day.",
        "audio_text": "My School. My school is a fun place to learn. It has big and bright classrooms. My teachers are kind and helpful. We learn reading, writing, and math. We play games in the big playground. I share lunch with my friends. I love going to school every day.",
    },
    {
        "level": 2,
        "slug": "12-my-house",
        "src": LEVEL_2_DIR / "IMG_20261126_085134.jpg",
        "title": "My House",
        "emoji": "🏡",
        "caption": "1. This is my sweet and cozy house.\n2. I live here with my loving family.\n3. It has bedrooms, a kitchen, and a hall.\n4. Big windows let fresh air come inside.\n5. Our house keeps us safe from rain and sun.\n6. We help keep our rooms neat and clean.\n7. Home is my favorite place to be.",
        "audio_text": "My House. This is my sweet and cozy house. I live here with my loving family. It has bedrooms, a kitchen, and a hall. Big windows let fresh air come inside. Our house keeps us safe from rain and sun. We help keep our rooms neat and clean. Home is my favorite place to be.",
    },
    {
        "level": 2,
        "slug": "13-hospital",
        "src": LEVEL_2_DIR / "IMG_20261126_085306.jpg",
        "title": "Hospital",
        "emoji": "🏥",
        "caption": "1. A hospital helps people get well soon.\n2. Doctors and nurses work there with care.\n3. Doctors check patients and give medicine.\n4. Nurses help sick people feel comfortable.\n5. An ambulance brings patients in a hurry.\n6. Hospitals are kept very clean and quiet.\n7. Doctors help keep our community healthy.",
        "audio_text": "Hospital. A hospital helps people get well soon. Doctors and nurses work there with care. Doctors check patients and give medicine. Nurses help sick people feel comfortable. An ambulance brings patients in a hurry. Hospitals are kept very clean and quiet. Doctors help keep our community healthy.",
    },
    {
        "level": 2,
        "slug": "14-the-park",
        "src": LEVEL_2_DIR / "IMG_20261126_085421.jpg",
        "title": "The Park",
        "emoji": "🛝",
        "caption": "1. A park is a green place to play.\n2. It has tall trees and soft grass.\n3. Children love riding swings and slides.\n4. People walk along the paths for exercise.\n5. Colorful flowers bloom near the benches.\n6. We throw trash in the dustbin only.\n7. Playing in the park makes me happy.",
        "audio_text": "The Park. A park is a green place to play. It has tall trees and soft grass. Children love riding swings and slides. People walk along the paths for exercise. Colorful flowers bloom near the benches. We throw trash in the dustbin only. Playing in the park makes me happy.",
    },
    {
        "level": 2,
        "slug": "15-my-mother",
        "src": LEVEL_2_DIR / "IMG_20261126_085539.jpg",
        "title": "My Mother",
        "emoji": "🤱",
        "caption": "1. My mother takes care of me every day.\n2. She wakes up early to make breakfast.\n3. She helps me get ready for school.\n4. She helps me finish my homework.\n5. She gives warm hugs when I feel sad.\n6. She teaches me to be kind and polite.\n7. I love my mother very much.",
        "audio_text": "My Mother. My mother takes care of me every day. She wakes up early to make breakfast. She helps me get ready for school. She helps me finish my homework. She gives warm hugs when I feel sad. She teaches me to be kind and polite. I love my mother very much.",
    },
    {
        "level": 2,
        "slug": "16-my-father",
        "src": LEVEL_2_DIR / "IMG_20261126_085903.jpg",
        "title": "My Father",
        "emoji": "👨‍👧",
        "caption": "1. My father works hard for our family.\n2. He helps me with my schoolwork and projects.\n3. He takes me out for walks and fun rides.\n4. He teaches me to be brave and honest.\n5. He listens to my stories with a smile.\n6. He keeps our home safe and cheerful.\n7. I feel proud to have my father.",
        "audio_text": "My Father. My father works hard for our family. He helps me with my schoolwork and projects. He takes me out for walks and fun rides. He teaches me to be brave and honest. He listens to my stories with a smile. He keeps our home safe and cheerful. I feel proud to have my father.",
    },
    {
        "level": 2,
        "slug": "17-peacock",
        "src": LEVEL_2_DIR / "IMG_20261126_090010.jpg",
        "title": "Peacock",
        "emoji": "🦚",
        "caption": "1. The peacock is a very pretty bird.\n2. It has a shiny blue neck and head.\n3. Its long tail has bright colorful feathers.\n4. The feathers have patterns that look like eyes.\n5. Peacocks spread their tails to dance.\n6. They often dance when dark rain clouds come.\n7. Many people love watching a peacock dance.",
        "audio_text": "Peacock. The peacock is a very pretty bird. It has a shiny blue neck and head. Its long tail has bright colorful feathers. The feathers have patterns that look like eyes. Peacocks spread their tails to dance. They often dance when dark rain clouds come. Many people love watching a peacock dance.",
    },
    {
        "level": 2,
        "slug": "18-honeybee",
        "src": LEVEL_2_DIR / "IMG_20261126_090108.jpg",
        "title": "Honeybee",
        "emoji": "🐝",
        "caption": "1. A honeybee is a busy little insect.\n2. It has yellow and black stripes.\n3. Bees fly from flower to flower.\n4. They collect sweet nectar from flowers.\n5. Bees live together inside a beehive.\n6. They make sweet honey that we eat.\n7. Bees help flowers and plants grow.",
        "audio_text": "Honeybee. A honeybee is a busy little insect. It has yellow and black stripes. Bees fly from flower to flower. They collect sweet nectar from flowers. Bees live together inside a beehive. They make sweet honey that we eat. Bees help flowers and plants grow.",
    },
    {
        "level": 2,
        "slug": "19-water",
        "src": LEVEL_2_DIR / "IMG_20261126_090218.jpg",
        "title": "Water",
        "emoji": "💧",
        "caption": "1. Water is important for all living things.\n2. People, animals, and plants need water.\n3. We drink clean water when we are thirsty.\n4. We use water for bathing and washing.\n5. Rain, rivers, and lakes give us water.\n6. Clean water has no color, smell, or taste.\n7. We should never waste clean water.",
        "audio_text": "Water. Water is important for all living things. People, animals, and plants need water. We drink clean water when we are thirsty. We use water for bathing and washing. Rain, rivers, and lakes give us water. Clean water has no color, smell, or taste. We should never waste clean water.",
    },
    {
        "level": 2,
        "slug": "20-doctor",
        "src": LEVEL_2_DIR / "IMG_20261126_090528.jpg",
        "title": "Doctor",
        "emoji": "🩺",
        "caption": "1. A doctor helps us when we feel sick.\n2. Doctors wear a clean white coat.\n3. They listen to our heartbeat carefully.\n4. They give us the right medicine to heal.\n5. They tell us to rest and drink water.\n6. Doctors work in clinics and hospitals.\n7. We should thank doctors for their help.",
        "audio_text": "Doctor. A doctor helps us when we feel sick. Doctors wear a clean white coat. They listen to our heartbeat carefully. They give us the right medicine to heal. They tell us to rest and drink water. Doctors work in clinics and hospitals. We should thank doctors for their help.",
    },
    # ==================== LEVEL 3: MASTER / ADVANCED (20) ====================
    {
        "level": 3,
        "slug": "01-the-clever-crow",
        "src": LEVEL_3_DIR / "1000136791 (1536×2752).jpg",
        "title": "The Clever Crow",
        "emoji": "🐦‍⬛",
        "caption": "One hot day, a thirsty crow looked for water everywhere. He found a clay pot with very little water at the bottom. His beak could not reach it. He saw small pebbles nearby and dropped them in one by one. Soon the water came up to the top. The crow drank cool water and flew away happy. Hard work and smart thinking always help us.",
        "audio_text": "The Clever Crow. One hot day, a thirsty crow looked for water everywhere. He found a clay pot with very little water at the bottom. His beak could not reach it. He saw small pebbles nearby and dropped them in one by one. Soon the water came up to the top. The crow drank cool water and flew away happy. Hard work and smart thinking always help us.",
    },
    {
        "level": 3,
        "slug": "02-the-honest-woodcutter",
        "src": LEVEL_3_DIR / "1000136792 (1536×2752).jpg",
        "title": "The Honest Woodcutter",
        "emoji": "🪓",
        "caption": "A poor woodcutter worked near a river every day. One day his iron axe slipped and fell into the deep water. A kind river spirit brought out a shiny gold axe and asked if it was his. The woodcutter said no because it was not his. When his old iron axe came up, he smiled and said yes. The spirit gave him all three axes for his honesty.",
        "audio_text": "The Honest Woodcutter. A poor woodcutter worked near a river every day. One day his iron axe slipped and fell into the deep water. A kind river spirit brought out a shiny gold axe and asked if it was his. The woodcutter said no because it was not his. When his old iron axe came up, he smiled and said yes. The spirit gave him all three axes for his honesty.",
    },
    {
        "level": 3,
        "slug": "03-my-lovely-school",
        "src": LEVEL_3_DIR / "1000136793 (1536×2752).jpg",
        "title": "My Lovely School",
        "emoji": "🎒",
        "caption": "Every morning bright and neat,\nI walk along the sunny street.\nThrough the big and open door,\nThere is so much to explore.\nBooks and colors shine so bright,\nTeachers guide us day and night.\nWith my friends I read and play,\nLearning new things every day.",
        "audio_text": "My Lovely School. Every morning bright and neat, I walk along the sunny street. Through the big and open door, there is so much to explore. Books and colors shine so bright, teachers guide us day and night. With my friends I read and play, learning new things every day.",
    },
    {
        "level": 3,
        "slug": "04-my-sweet-home",
        "src": LEVEL_3_DIR / "1000136794 (1536×2752).jpg",
        "title": "My Sweet Home",
        "emoji": "🏡",
        "caption": "My home is a safe and peaceful place where my family lives together. It has sunny rooms, a tidy kitchen, and a small garden outside. In the evening we sit together and share our day. My parents teach me to be kind, honest, and helpful. Whenever I go out, I always feel happy coming back home.",
        "audio_text": "My Sweet Home. My home is a safe and peaceful place where my family lives together. It has sunny rooms, a tidy kitchen, and a small garden outside. In the evening we sit together and share our day. My parents teach me to be kind, honest, and helpful. Whenever I go out, I always feel happy coming back home.",
    },
    {
        "level": 3,
        "slug": "05-the-hospital",
        "src": LEVEL_3_DIR / "1000136795 (1536×2752).jpg",
        "title": "The Hospital",
        "emoji": "🏥",
        "caption": "A hospital is an important place where sick people get care and healing. Doctors check patients gently and give them the right medicine. Nurses help patients rest and feel comfortable every hour. A hospital is always kept clean, bright, and quiet. Doctors and nurses work hard so everyone can stay healthy.",
        "audio_text": "The Hospital. A hospital is an important place where sick people get care and healing. Doctors check patients gently and give them the right medicine. Nurses help patients rest and feel comfortable every hour. A hospital is always kept clean, bright, and quiet. Doctors and nurses work hard so everyone can stay healthy.",
    },
    {
        "level": 3,
        "slug": "06-morning-at-the-park",
        "src": LEVEL_3_DIR / "1000136796 (1536×2752).jpg",
        "title": "Morning at the Park",
        "emoji": "🌳",
        "caption": "The park looks fresh and lively in the cool morning air. Tall green trees give shade and birds sing sweet songs. Children play happily on swings and slides while elders take walks. Pretty flowers grow beside the paths and benches. Spending time in the park makes us feel active and cheerful.",
        "audio_text": "Morning at the Park. The park looks fresh and lively in the cool morning air. Tall green trees give shade and birds sing sweet songs. Children play happily on swings and slides while elders take walks. Pretty flowers grow beside the paths and benches. Spending time in the park makes us feel active and cheerful.",
    },
    {
        "level": 3,
        "slug": "07-thank-you-mom",
        "src": LEVEL_3_DIR / "1000136799 (1536×2752).jpg",
        "title": "Thank You, Mom",
        "emoji": "💐",
        "caption": "You wake up early with a smile,\nTo care for me through every mile.\nYou pack my lunch and tie my shoe,\nAnd help me in the things I do.\nWhen I feel sad or hurt my knee,\nYour gentle hug comforts me.\nDear Mom, your love is warm and true,\nI am so lucky to have you.",
        "audio_text": "Thank You, Mom. You wake up early with a smile, to care for me through every mile. You pack my lunch and tie my shoe, and help me in the things I do. When I feel sad or hurt my knee, your gentle hug comforts me. Dear Mom, your love is warm and true, I am so lucky to have you.",
    },
    {
        "level": 3,
        "slug": "08-myself-story",
        "src": LEVEL_3_DIR / "1000136800 (1536×2752).jpg",
        "title": "Myself",
        "emoji": "🌟",
        "caption": "I am a curious student who loves learning new things every day. I enjoy reading stories, drawing pictures, and solving puzzles. I try to be polite with elders and share with my friends. Keeping my desk and room neat is an important habit for me. When I grow up, I want to do work that helps people.",
        "audio_text": "Myself. I am a curious student who loves learning new things every day. I enjoy reading stories, drawing pictures, and solving puzzles. I try to be polite with elders and share with my friends. Keeping my desk and room neat is an important habit for me. When I grow up, I want to do work that helps people.",
    },
    {
        "level": 3,
        "slug": "09-my-father-story",
        "src": LEVEL_3_DIR / "1000136801 (1536×2752).jpg",
        "title": "My Father",
        "emoji": "👨‍👦",
        "caption": "My father works hard every day to take care of our family. He helps me understand difficult lessons and school projects. On weekends he takes me out to learn new skills and explore. He teaches me to be brave, patient, and tell the truth. I feel proud and safe with my father by my side.",
        "audio_text": "My Father. My father works hard every day to take care of our family. He helps me understand difficult lessons and school projects. On weekends he takes me out to learn new skills and explore. He teaches me to be brave, patient, and tell the truth. I feel proud and safe with my father by my side.",
    },
    {
        "level": 3,
        "slug": "10-the-lion-and-the-mouse",
        "src": LEVEL_3_DIR / "1000136802 (1536×2752).jpg",
        "title": "The Lion and the Mouse",
        "emoji": "🦁",
        "caption": "A big lion was sleeping under a tree when a tiny mouse ran over his paw. The lion woke up, caught him, and the mouse begged to be let go. The lion smiled and set him free. Later, the lion got caught in a hunter's net and roared loudly. The little mouse chewed the ropes and saved him. Even a small friend can be a big help.",
        "audio_text": "The Lion and the Mouse. A big lion was sleeping under a tree when a tiny mouse ran over his paw. The lion woke up, caught him, and the mouse begged to be let go. The lion smiled and set him free. Later, the lion got caught in a hunter's net and roared loudly. The little mouse chewed the ropes and saved him. Even a small friend can be a big help.",
    },
    {
        "level": 3,
        "slug": "11-the-ant-and-the-grasshopper",
        "src": LEVEL_3_DIR / "1000136803 (1536×2752).jpg",
        "title": "The Ant and the Grasshopper",
        "emoji": "🐜",
        "caption": "All summer long, a little ant gathered food and stored it for cold days. A grasshopper spent his time singing and playing instead of saving. When cold winter came, food was hard to find outside. The grasshopper had nothing to eat, while the ant had plenty stored. Planning ahead and working on time saves us from trouble.",
        "audio_text": "The Ant and the Grasshopper. All summer long, a little ant gathered food and stored it for cold days. A grasshopper spent his time singing and playing instead of saving. When cold winter came, food was hard to find outside. The grasshopper had nothing to eat, while the ant had plenty stored. Planning ahead and working on time saves us from trouble.",
    },
    {
        "level": 3,
        "slug": "12-the-golden-egg",
        "src": LEVEL_3_DIR / "1000136804 (1536×2752).jpg",
        "title": "The Golden Egg",
        "emoji": "🥚",
        "caption": "A farmer had a special goose that laid one golden egg each day. The farmer sold the eggs and slowly became wealthy. Soon he grew impatient and wanted all the gold at once. He thought there was a pile of gold inside the goose. When he checked, there was no gold at all, and he lost his daily egg. Being greedy makes us lose what we have.",
        "audio_text": "The Golden Egg. A farmer had a special goose that laid one golden egg each day. The farmer sold the eggs and slowly became wealthy. Soon he grew impatient and wanted all the gold at once. He thought there was a pile of gold inside the goose. When he checked, there was no gold at all, and he lost his daily egg. Being greedy makes us lose what we have.",
    },
    {
        "level": 3,
        "slug": "13-the-little-seed",
        "src": LEVEL_3_DIR / "1000136805 (1536×2752).jpg",
        "title": "The Little Seed",
        "emoji": "🌱",
        "caption": "A tiny seed slept in the ground,\nSo quiet, cozy, safe, and sound.\nSoft raindrops fell to give it drink,\nAnd warm sunbeams began to blink.\nA tender green shoot pushed on through,\nAnd stretched up to the sky so blue.\nWith care and time it grew so tall,\nA pretty plant for one and all.",
        "audio_text": "The Little Seed. A tiny seed slept in the ground, so quiet, cozy, safe, and sound. Soft raindrops fell to give it drink, and warm sunbeams began to blink. A tender green shoot pushed on through, and stretched up to the sky so blue. With care and time it grew so tall, a pretty plant for one and all.",
    },
    {
        "level": 3,
        "slug": "14-green-trees",
        "src": LEVEL_3_DIR / "1000136806 (1536×2752).jpg",
        "title": "Green Trees",
        "emoji": "🌲",
        "caption": "Trees are our best friends in nature because they keep the air clean and fresh. They give us cool shade on hot sunny days and shelter to many birds. Fruits, wood, and medicines also come from trees. Roots of trees hold the soil strong so rain does not wash it away. Planting more trees helps keep our Earth healthy.",
        "audio_text": "Green Trees. Trees are our best friends in nature because they keep the air clean and fresh. They give us cool shade on hot sunny days and shelter to many birds. Fruits, wood, and medicines also come from trees. Roots of trees hold the soil strong so rain does not wash it away. Planting more trees helps keep our Earth healthy.",
    },
    {
        "level": 3,
        "slug": "15-stars-in-the-night",
        "src": LEVEL_3_DIR / "1000136807 (1536×2752).jpg",
        "title": "Stars in the Night",
        "emoji": "✨",
        "caption": "When evening comes and day is through,\nThe sky puts on a deep dark blue.\nLittle stars begin to glow,\nThey twinkle high above the street,\nLike tiny lights in a quiet row.\nWhile sleeping towns are calm and sweet,\nEach shining star is big and bright,\nGuiding travelers through the night.",
        "audio_text": "Stars in the Night. When evening comes and day is through, the sky puts on a deep dark blue. Little stars begin to glow, they twinkle high above the street, like tiny lights in a quiet row. While sleeping towns are calm and sweet, each shining star is big and bright, guiding travelers through the night.",
    },
    {
        "level": 3,
        "slug": "16-the-shepherd-boy",
        "src": LEVEL_3_DIR / "1000136808 (1536×2752).jpg",
        "title": "The Shepherd Boy",
        "emoji": "🐑",
        "caption": "A shepherd boy watched his sheep on a grassy hill. For fun, he shouted wolf when there was no wolf around. Villagers ran up to help, only to see him joking. He did this twice, and people felt upset. One day a real wolf came, and he cried for help, but no one came in time. Always tell the truth so people can trust you.",
        "audio_text": "The Shepherd Boy. A shepherd boy watched his sheep on a grassy hill. For fun, he shouted wolf when there was no wolf around. Villagers ran up to help, only to see him joking. He did this twice, and people felt upset. One day a real wolf came, and he cried for help, but no one came in time. Always tell the truth so people can trust you.",
    },
    {
        "level": 3,
        "slug": "17-solar-system",
        "src": LEVEL_3_DIR / "1000136809 (1536×2752).jpg",
        "title": "Solar System",
        "emoji": "🪐",
        "caption": "The sun sits at the center of our solar system and gives light and warmth. Eight planets travel around the sun in their own paths called orbits. Earth is our home planet because it has air, water, and life. Saturn is easy to spot because of its lovely rings. Space is full of wonders waiting to be learned.",
        "audio_text": "Solar System. The sun sits at the center of our solar system and gives light and warmth. Eight planets travel around the sun in their own paths called orbits. Earth is our home planet because it has air, water, and life. Saturn is easy to spot because of its lovely rings. Space is full of wonders waiting to be learned.",
    },
    {
        "level": 3,
        "slug": "18-rainy-day",
        "src": LEVEL_3_DIR / "1000136810 (1536×2752).jpg",
        "title": "Rainy Day",
        "emoji": "☔",
        "caption": "Dark clouds gather in the sky,\nCool breezes gently hurry by.\nPitter-patter on the ground,\nRaindrops make a happy sound.\nI open up my bright umbrella,\nAnd splash like a cheerful fellow.\nThe thirsty leaves drink up the rain,\nAnd everything feels fresh again.",
        "audio_text": "Rainy Day. Dark clouds gather in the sky, cool breezes gently hurry by. Pitter-patter on the ground, raindrops make a happy sound. I open up my bright umbrella, and splash like a cheerful fellow. The thirsty leaves drink up the rain, and everything feels fresh again.",
    },
    {
        "level": 3,
        "slug": "19-the-tortoise-and-the-hare",
        "src": LEVEL_3_DIR / "1000136811 (1536×2752).jpg",
        "title": "The Tortoise and the Hare",
        "emoji": "🐢",
        "caption": "A fast hare laughed at a slow tortoise and challenged him to a race. The hare ran quickly ahead and lay down to take a nap. The tortoise did not stop and kept moving steadily step by step. While the hare slept too long, the tortoise walked past him. The tortoise reached the finish line first. Steady effort wins over carelessness.",
        "audio_text": "The Tortoise and the Hare. A fast hare laughed at a slow tortoise and challenged him to a race. The hare ran quickly ahead and lay down to take a nap. The tortoise did not stop and kept moving steadily step by step. While the hare slept too long, the tortoise walked past him. The tortoise reached the finish line first. Steady effort wins over carelessness.",
    },
    {
        "level": 3,
        "slug": "20-save-water",
        "src": LEVEL_3_DIR / "1000136812 (1536×2752).jpg",
        "title": "Save Water",
        "emoji": "💧",
        "caption": "Water and electricity are useful every day, so we must not waste them. We should turn off water taps tightly after washing our hands. Switching off lights and fans when leaving a room saves power. Small good habits at home make a big difference. Being careful with resources helps everyone in the future.",
        "audio_text": "Save Water. Water and electricity are useful every day, so we must not waste them. We should turn off water taps tightly after washing our hands. Switching off lights and fans when leaving a room saves power. Small good habits at home make a big difference. Being careful with resources helps everyone in the future.",
    },
]


def main() -> int:
    parser = argparse.ArgumentParser(description="Setup reading-hub local assets, JSON metadata, and Supabase upload.")
    parser.add_argument("--skip-upload", action="store_true", help="Only copy local files and write JSON.")
    args = parser.parse_args()

    env = sb.load_env()
    supabase_url = (env.get("NEXT_PUBLIC_SUPABASE_URL") or "").rstrip("/")

    public_reading = ROOT / "public" / "reading"
    jobs: list[tuple[str, Path]] = []
    metadata = []

    for item in TOPICS:
        lvl = item["level"]
        src: Path = item["src"]
        if not src.is_file():
            raise FileNotFoundError(f"Missing source image: {src}")

        ext = ".jpg" if src.suffix.lower() in {".jpg", ".jpeg"} else src.suffix.lower()
        filename = f"{item['slug']}{ext}"
        rel_object = f"level-{lvl}/{filename}"
        local_dest = public_reading / f"level-{lvl}" / filename
        local_dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src, local_dest)

        local_url = f"/reading/{rel_object}"
        cdn_url = (
            f"{supabase_url}/storage/v1/object/public/{BUCKET}/{rel_object}"
            if supabase_url
            else local_url
        )

        jobs.append((rel_object, local_dest))
        metadata.append(
            {
                "id": f"l{lvl}-{item['slug']}",
                "title": item["title"],
                "level": lvl,
                "emoji": item["emoji"],
                "object_path": rel_object,
                "local_path": local_url,
                "image_url": cdn_url,
                "caption": item["caption"],
                "audio_text": item["audio_text"],
            }
        )

    out_json = ROOT / "data" / "readingTopics.json"
    out_json.parent.mkdir(parents=True, exist_ok=True)
    out_json.write_text(json.dumps(metadata, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Copied {len(jobs)} images to public/reading/level-{{1,2,3}}/")
    print(f"Wrote metadata ({len(metadata)} topics) -> {out_json}")

    if not args.skip_upload:
        manifest_path = ROOT / "public" / "reading" / "upload-manifest.json"
        sb.upload_many(BUCKET, jobs, manifest_path)

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
