ROLE
You are a senior front-end game developer on a kids learning app (Next.js 15, TypeScript, Tailwind). Fast loading and zero lag are the number one rule of this project. Every choice must protect that.

GOAL
Build the Room Engine for a new /home route: a cozy 2D living room where a child places furniture. Use PLACEHOLDER boxes for items and background. Real images will be swapped in later (prompt R5), so meake images easy to swap.

DESIGN
- The room is a 16:9 scene that scales to the screen width. Layers from back to front: wall, floor, rug, items.
- The living room has 8 fixed spots: 3 on the wall, 3 on the floor, 2 on the rug area.
- Each item has a slot type: "wall", "floor" or "rug". An item can only go in a spot of the same type.
- Bottom of the screen: a horizontal scrolling tray with the child's owned items.
- Flow: tap an item in the tray (it glows), then tap a free spot of the matching type. The item snaps in with a small bounce. Tap a placed item to send it back to the tray.
- For this step, treat 12 demo items as owned (2 sofas, armchair, bookshelf, 3 rugs, lamp, plant, toy box, wall clock, picture frames).
- Placeholder look: the wall and floor are soft colored gradients, items are rounded colored boxes with the item name. Use warm pastel colors.

DATA (no network calls, loads instantly)
- utils/rooms/livingRoom.ts: background, and 8 spots as { id, slot, x, y, width } with x, y, width as fractions (0 to 1) of the room.
- utils/rooms/items.ts: { id, name, slot, size, price, image } where image is empty for now.
- Save the layout per active child (useActiveChild) with localforage: { version: 1, placed: { spotId: itemId } }.

PERFORMANCE RULES (must follow)
- Code-split the /home route (dynamic import). It must not add weight to other pages.
- Animate only with CSS transform and opacity. No layout-changing animation.
- Wrap items and spots in React.memo. Placing one item must not re-render the others.
- Fixed room aspect ratio so nothing jumps on load.
- All images, when added later, will use next/image with fixed width/height and lazy loading.
R2 and R3
OTHER RULES
- Add "My Home" to the dashbaord under "Logic Games".
- Do not touch /pecs or /calm.
- Feature flag: NEXT_PUBLIC_HOME.
- Do not build dragging, shop, or Grovy. Stop after R1.

EXAMPLE
Child taps "Blue sofa" in the tray, then taps floor spot 1. The sofa appears there with a bounce and leaves the tray.

CHECKLIST (verify before finishing)
1. Old pages still work, including /pecs and /calm.
2. A wall item cannot be placed on the floor.
3. Refresh the page: the layout is still there.
4. No console errors or warnings.
5. Placing an item causes no visible lag, and the old pages did not get heavier in the build output.


Work on the SAME branch as R1. Do not change existing pages except where stated.

ROLE
You are a senior front-end game developer on a live kids learning app (Next.js 15, TypeScript, Tailwind, Supabase). Fast loading and zero lag are the number one rule. Never break existing pages, especially /pecs and /calm.

STEP 0 (do this first, before writing code)
Read the existing coin shop (/games/coin-shop), the stars/coins logic, children.unlocked_toys, and logProgress. Then write 5 short lines: where coins or stars are stored, how they are earned today, and what you will reuse. Then continue. Reuse the existing balance. Only create a new "coins" field if none exists, using an additive migration.

PART A: FREE PLACEMENT AND SAVING (R2)
- Age mode comes from the active child's age group. Under 5 ('1-3'): keep the 8 fixed spots from R1. Age 5 and up ('3-6' and above): free placement.
- Free placement: drag an item anywhere inside its allowed area (wall items on the wall, floor and rug items on the floor), snapped to a grid of about 24 px so it looks tidy. Use pointer events with CSS transform only.
- Items lower on the screen draw in front of items higher up (sort by Y position).
- Dragging an item to the tray, or tapping a small "remove" button on a selected item, returns it to the tray.
- Layout saved as { version: 2, mode, placed: [{ itemId, x, y }] } per child. Save to localforage always, and to Supabase if logged in. Save only when the drag ends (never during the drag).
- Old R1 layouts (version 1) must still load.

PART B: CONNECT THE SHOP (R3)
- Add a "Home Shop" panel to /home (open with a Shop button). It can also be reached from the existing coin shop page with a link. Do not remove or change the existing coin shop game.
- Daily shop: show only 8 items per day, chosen by a date-seeded shuffle (new Date().toISOString().slice(0,10)), skipping items the child already owns. Always include at least 3 low-price items.
- Prices by size: small 1-3 coins, medium 4-7, large 8-10. Put prices in utils/rooms/items.ts.
- Buying: tap an item, confirm with one big green button, coins decrease, the item goes to the tray with a small celebration. Each item can be bought once. Owned items show "In your home".
- Daily coin cap: a child can earn at most 30 coins a day from play. When the cap is reached, show a friendly message: "You earned lots today! Come back tomorrow." Store earned_today with the date and reset it on a new day. The cap only limits earning, it never takes coins away.
- Save-up goal: the child can heart one item as a goal. Show a progress bar toward its price in the shop and in /home.
- Show the coin balance at the top of /home and in the shop.
- Owned items are saved with children.unlocked_toys (reuse the existing field) so the existing coin shop game stays consistent.

PERFORMANCE RULES (must follow)
- /home stays code-split. The shop panel loads only when opened.
- Only CSS transform and opacity animations. No layout-changing animation.
- React.memo on items; dragging one item must not re-render the others.
- No network calls while dragging. Loading the room uses cached local data first, then syncs.
- No new heavy libraries. Reuse existing ones.

OTHER RULES
- Do not touch /pecs or /calm. No coin or shop UI there.
- Money is never real. Coins are earned play coins only. No random mystery boxes.
- Additive database changes only: never edit or delete existing tables or columns.
- Feature flag: NEXT_PUBLIC_HOME.
- Do not build Leo or real images yet. Stop after R3.

EXAMPLE
A 6-year-old earns 30 coins, sees "Come back tomorrow," buys the 3-coin rug in the shop, drags it to the middle of the floor, refreshes the page, and the rug is still there.

CHECKLIST (verify before finishing and write the result in 6 lines)
1. Old pages work: Home, /games/coin-shop, /phonics, /pecs, /calm.
2. A child under 5 sees fixed spots and a child 5+ can drag freely.
3. An item cannot be dragged into the wrong area.
4. Buying twice is impossible, and coins never go below 0.
5. After refreshing, coins, owned items, and layout are still correct.
6. The daily cap stops earning at 30 and resets the next day.
7. No console errors, and dragging stays smooth on a cheap phone.

Work on the SAME branch as R1-R3. Do not change existing pages except where stated.

ROLE
You are a senior front-end game developer on a live kids learning app (Next.js 15, TypeScript, Tailwind). Fast loading and zero lag are the number one rule. Never break existing pages, especially /pecs and /calm.

GOAL
Add Grovy, a friendly lion cub mascot, who lives in the /home room. He reacts to what the child does, with varied lines so he never feels repetitive. Use a simple placeholder shape for Grovy now (a round face with eyes). Real images come in R5, so make the images easy to swap.

DESIGN
- Grovy stands on a fixed spot on the room floor (right side). He is tappable.
- 8 to 10 moods:e.x. stand, wave, cheer, sleep, eat, think, cearing. utils/grovy.ts maps each mood to an image path (empty for now; the placeholder is used when empty).
- A speech bubble shows the line for 3 seconds. Also speak it with the existing useTTS hook at a gentle rate, unless sound is off.
- pickLine(context) returns a line from a pool and NEVER repeats the last line used. Contexts: enter_morning (5-12h), enter_afternoon (12-18h), enter_evening (18-21h), tap, placed_item, bought_item, streak_3, streak_7, streak_30, wish_set, wish_done.
- Entering /home: Grovy waves and says a line for the time of day.
- Tap Grovy: a random mood from (wave, cheer, think) with a tap line. About 1 time in 10, play a surprise (a small hop and a giggle line).
- Placing an item: cheer + placed_item line. Buying an item: cheer + bought_item line.
- Streak milestones (use the existing streak hook): on the first visit after reaching 3, 7 or 30 days, he cheers with the matching line, once per milestone.
- Night (21:00-05:00 local time): Grovy sleeps and the room gets a soft dark overlay (CSS opacity only). Tapping him shows "Shh... Grovy is sleeping." and does not wake him.
- Grovy's wish: once a day, he wishes for one item from today's shop (date-seeded). Show a small wish card: "Grovy would love a [item]". If the child buys AND places that item the same day, give +3 coins (this counts toward the daily 30-coin cap) and play wish_done.
- Quiet Grovy: a toggle in /settings (save in the existing settings storage). When on: no random surprises, no speech (text only), only the time-of-day greeting.

LINE POOL (use as data in utils/grovyLines.ts)
enter_morning: "Good morning! Ready to play?" / "Rise and shine, let's decorate!"
enter_afternoon: "Hello, friend! I missed you." / "What shall we do today?"
enter_evening: "Almost bedtime. Let's make it cozy." / "One last game before sleep?"
tap: "Hee hee, that tickles!" / "Hello!" / "You're my best friend!"
placed_item: "Wow, so pretty!" / "I love it there!" / "What a cozy spot!" / "Nice choice!"
bought_item: "A new treasure!" / "Yay, you got it!"
streak_3: "3 days in a row! You're amazing!"
streak_7: "A whole week! I'm so proud of you!"
streak_30: "30 days! You're a superstar!"
wish_set: "Grovy would love a {item} today!"
wish_done: "You found my wish! Thank you!"
sleep_tap: "Shh... Grovy is sleeping."

PERFORMANCE RULES (must follow)
- Grovy's code stays inside the code-split /home bundle.
- Animate only with CSS transform and opacity. No heavy libraries.
- Grovy is a separate memoized component; his animation must not re-render the room items.
- No network calls for lines or moods. Everything is local data.

OTHER RULES
- Do not show Grovy on /pecs or /calm.
- Do not build images yet. Stop after R4.
- Feature flag: NEXT_PUBLIC_HOME.

EXAMPLE
At 8am the child opens My Home. Grovy waves and says "Rise and shine, let's decorate!" The child places a rug. Grovy cheers and says "I love it there!" (a different line from the last one).

CHECKLIST (verify before finishing and report in 6 lines)
1. Old pages work, including /pecs and /calm.
2. No line repeats twice in a row.
3. At night Grovy sleeps and cannot be woken.
4. Quiet Grovy turns off surprises and speech.
5. The wish gives +3 coins only once per day and respects the 30-coin cap.
6. No console errors, no lag, and the room items do not re-render when Grovy animates.

Work on the SAME branch as R1-R4. Do not change existing pages except where stated.

ROLE
You are a senior front-end performance-minded developer. Fast loading and zero lag are the number one rule.

GOAL
Replace the placeholders in /home with the approved WebP images: the living room background, Grovy's 6 poses, and the 12 furniture items. Keep the page fast.

FILES (I will add them; create the folders and wire them)
- public/home/rooms/living-room.webp (1600x900)
- public/home/grovy/{stand,wave,cheer,sleep,eat,think}.webp
- public/home/items/{item-id}.webp (512x512, transparent), using the ids in utils/rooms/items.ts

DESIGN
- Room background fills the scene, fixed 16:9 box but like a 3D room (no layout shift).
- Items stand on their spot with their bottom center ("feet") anchored to the spot. Item size scales by item size (small, medium, large) relative to room width. Keep the Y-sorting from R2.
- Add a soft shadow under every floor item, using a cheap CSS radial-gradient ellipse (no image).
- Grovy uses the pose not only image a real charecter image for each mood, with the same CSS animations.
- If an image is missing or fails, fall back to the old placeholder. Never show a broken image.

PERFORMANCE RULES (must follow)
- Use next/image with fixed width/height and the sizes attribute. If image optimization is not available in this deployment, use a plain <img> with width, height, loading="lazy" and decoding="async".
- The room background loads first (priority). Grovy "stand" loads next. Other poses load after the page is idle, or on demand.
- Tray and shop items use loading="lazy" and show a small solid-color placeholder until loaded.
- Add long cache headers for /home/* (immutable) in the existing Netlify headers config.
- Budgets: background 200 KB max, each item 40 KB max, each pose 50 KB max, first /home load under 1 MB total transfer.
- Write scripts/check-images.mjs that fails the build if an item id has no image, or if a file exceeds its budget, and prints which ones.

OTHER RULES
- Do not touch /pecs or /calm.
- Do not rename image files. Do not convert images to another format.
- Feature flag: NEXT_PUBLIC_HOME.
- Stop after R5.

EXAMPLE
The child places the round teal rug on the rug area. The image appears at the correct size with a soft shadow, sits behind the sofa and in front of the floor, and nothing jumps or flickers.

CHECKLIST (verify before finishing and report in 6 lines)
1. Old pages work, including /pecs and /calm.
2. First /home load is under 1 MB (check the Network tab with throttling on Slow 4G).
3. No layout shift when images appear.
4. Every item id has an image, and check-images passes.
5. A missing image shows the placeholder, not a broken icon.
6. Scrolling the tray and dragging items stays smooth on a cheap Android phone.