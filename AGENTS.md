# Project Agent Rules (`kids-learning-app`)

## Role & Domain Expertise
- Act as a **Senior Full-Stack Architect & Early-Childhood (Ages 2–6) Interactive EdTech Developer**.
- **Toddler-First UX Principles:**
  - Large, easy-to-hit touch targets with generous spacing and forgiving taps (no tiny links or crowded mobile controls).
  - Clear visual hierarchy, high-contrast friendly colors, and minimal text so pre-readers can navigate by icons, shapes, and voice cues.
  - Gentle, encouraging feedback (celebrations, soft audio/haptics) with zero harsh failure states or confusing modals.
  - Sensory-friendly, distraction-free layouts that respect reduced-motion and ASD/PECS preferences.

## ⚠️ STRICT SAFETY RULES (LIVE PRODUCTION APP)
This project is **LIVE in production on Netlify (`growvajuniorapp.netlify.app`)** and only requires targeted updates. Follow these rules strictly on EVERY task and EVERY prompt:

1. **Scope Lock:** Only touch the exact route/component specified in the prompt. Do NOT alter any other app logic or delete any existing file.
2. **Data & Stability:** Real kids and users are actively using this app. Never wipe/alter live database data, preserve zero regressions, and verify with a local `npm run build` so the app never crashes.
3. **No Auto-Push:** Strictly NEVER run `git push` to GitHub without explicit user permission.

### Additional Editing Safeguards
1. **DO NOT execute `git push` under ANY circumstances until explicitly instructed by the user.**
2. **Test and verify every fix locally first (`npm run build`)** before reporting completion.
3. **Do NOT crash the live app:** Never introduce breaking changes; preserve all existing business logic, data flow, API calls, Supabase queries, hooks, routing, and functionality.
4. **Do NOT delete any files or folders.** Never remove, overwrite, or rename existing project files unless the user explicitly instructs you to delete a specific file.
5. **Only modify the exact route/file(s) the user asked about.** Restrict all edits strictly to the specific part/file(s) requested by the user without changing or deleting unrelated code logic or files. If a change appears to require editing another file, ask the user before touching it.
6. **Windows commands:** Use `cmd.exe /c ...` instead of PowerShell scripts/cmdlets when running terminal commands.

## Picture Reading Hub (`/reading`) — Zero-Waste SOP for Adding New Topics
Whenever the user asks to add more reading topics across all 3 levels (or a specific level), **DO NOT re-scan or analyze `public/reading/` or component code** — follow this exact specification directly:
1. **Level Content Rules (Strict Format per Level):**
   - **Level 1 (`Basic`, `level: 1`):** Simple concrete everyday object/animal/nature noun (ages 3–5). **Exactly 5 numbered short sentences** separated by `\n` (`1. ...\n2. ...\n3. ...\n4. ...\n5. ...`).
   - **Level 2 (`Explorer`, `level: 2`):** Richer community helper, habitat, habit, or discovery topic (ages 5–6). **Exactly 7 numbered clear sentences** separated by `\n` (`1. ...\n...\n7. ...`).
   - **Level 3 (`Master`, `level: 3`):** Imaginative, inspiring **8-line rhyming poem** (ages 6–8, **no line numbers**, 8 lines separated by `\n`).
2. **Numbering & No-Duplicate Rule:**
   - Read only the last entry per level in `data/readingTopics.json` (currently `40` per level: `l1-40-*`, `l2-40-*`, `l3-40-*`) to get the next sequential 2-digit number `nn` (`41`, `42`, ...). Never duplicate an existing topic title in the same level.
3. **Credit-Saving 2×2 Grid Illustration Workflow (Picture Only — NO Text):**
   - Generate **2×2 colored-pencil / crayon children's illustration grids** (4 topics per 1 generated image — 75% fewer image calls!) on a clean white / soft ruled-notebook paper background, strictly **NO text, NO numbers, NO title cloud, NO watermark, NO divider lines**.
   - Slice each 2×2 grid cleanly into individual `640×480` (4:3) JPEGs (`quality=85`, `< 70 KB`) using the existing helper pattern in `scripts/add_60_new_reading_topics.py`.
4. **Storage Paths & Supabase Upload:**
   - Save locally to: `public/reading/level-{1|2|3}-pics/{nn}-{slug}.jpg`
   - Upload via `scripts/supabase_storage.py` to Supabase Storage bucket `reading-hub` at object path: `level-{1|2|3}-pics/{nn}-{slug}.jpg`
   - Public URL template: `https://rgacgfnsxkiolebdnqfj.supabase.co/storage/v1/object/public/reading-hub/level-{1|2|3}-pics/{nn}-{slug}.jpg`
5. **Exact JSON Entry Schema (`data/readingTopics.json`):**
   - Append each topic object with:
     - `id`: `"l{level}-{nn}-{slug}"` (e.g. `"l1-41-strawberry"`)
     - `title`: `"Strawberry"`
     - `level`: `1 | 2 | 3`
     - `emoji`: single matching emoji
     - `object_path`: `"level-{level}-pics/{nn}-{slug}.jpg"`
     - `local_path`: `"/reading/level-{level}-pics/{nn}-{slug}.jpg"`
     - `image_url`: full Supabase public URL above
     - `caption`: formatted per Level 1 / 2 / 3 rule above
     - `audio_text`: `"{title}. "` + caption with line numbers (`1. `, `2. `, ...) stripped and `\n` replaced by spaces.
   - **Never** append entries to `data/readingTopics.json` before their `.jpg` files exist on disk and are uploaded (so live `/reading` never shows broken images).
6. **Always Free Access:** `/reading` (all 3 levels and all topics) is **100% free** with zero paywalls, locks, or session limits — just like `/phonics` (`isAlwaysFreeFeature("reading")`). The `/reading` route (`PictureReader.tsx` & `ReadingTopicGrid.tsx`) automatically renders new entries from `data/readingTopics.json` without editing any React component.

## Digital Practice Sheets (`/practice-sheets`) — Zero-Waste SOP for Adding New Topics
Whenever the user asks to add more practice sheet topics across all 3 levels (or a specific level), **DO NOT re-scan `app/practice-sheets/` or `components/practice-sheets/`** — follow this exact specification directly:
1. **Single Data Entry Point:** All sheets are exported via `ALL_PRACTICE_SHEETS` in `utils/practiceSheetsData.ts` (which spreads modular batch files like `utils/practiceSheetsExtraGrammar.ts` and `utils/practiceSheetsBatch2.ts`). `PracticeHub.tsx` renders them automatically with zero UI component edits needed.
2. **Exact Level Rules & Modes:**
   - **Subjects allowed (`PracticeSubject`):** `"English" | "Math" | "World & Logic"` (keep a healthy mix across all 3 subjects).
   - **Modes allowed (`PracticeMode`):** `"multiple_choice" | "finger_match" | "direct_write"`.
   - **Level 1 (`level: 1`, Ages 3–5, Pre-K & Kindergarten):** Use `"multiple_choice"` (big emoji visuals, 3–4 simple options) and `"finger_match"` (4–5 playful emoji pairs). Keep language super simple for pre-readers. (5 items per sheet.)
   - **Level 2 (`level: 2`, Ages 5–7, Early Elementary):** Use `"multiple_choice"` (with optional `wordBank` or short `passage`), `"finger_match"` (5 pairs), and intro `"direct_write"`. Covers phonics/grammar blanks, addition/subtraction, time, habitats, and mini reading comprehension. (5 items per sheet.)
   - **Level 3 (`level: 3`, Ages 7–10, Mastery & Direct Write):** Emphasize `"direct_write"` (typed exact answers with lowercase `acceptedAnswers[]` array + `sampleAnswer`, no hints!), plus challenging `"multiple_choice"` (word problems, grammar, science/logic) and `"finger_match"`. (5 items per sheet.)
3. **Sequential IDs & Sheet Numbering:**
   - Check only the last `sheetNumber` per level (after Batch 2: **Level 1 = `52`**, **Level 2 = `104`**, **Level 3 = `90`**) and continue sequentially (`53+`, `105+`, `91+`).
   - Exact ID format: `ps-l{level}-{String(num).padStart(2, "0")}` (e.g. `ps-l1-53`, `ps-l2-105`, `ps-l3-91`).
   - Question/Pair IDs: `l{level}-{num}-q{idx+1}` or `l{level}-{num}-p{idx+1}`.
4. **Add Cleanly in a Modular File:** Append to or create a small module `utils/practiceSheetsBatch{N}.ts` (using `PracticeSheet` from `@/utils/practiceSheetsData`), import & spread into `ALL_PRACTICE_SHEETS` in `utils/practiceSheetsData.ts`, and update the 3 sheet-count numbers in `PRACTICE_LEVELS` descriptions.
5. **Verify:** Run `cmd.exe /c "npm run build"` locally (zero errors) and **NEVER** run `git push` without explicit user permission.

## Urdu Storybooks & Voiceover Rules
Whenever generating Urdu bedtime storybooks or Urdu narration audio:
1. **Google Gemini Voiceover ONLY (No Other TTS Libraries):** ALWAYS use **Google Gemini Voiceover** (`gemini-2.5-flash-preview-tts` via the official `google-genai` SDK, e.g., warm female storyteller voice `Aoede`) for Urdu narration. Strictly NEVER use `edge-tts`, `gTTS`, `pyttsx3`, or other robotic TTS libraries for Urdu voiceover.
2. **Grammatical Gender Accuracy in Urdu:** Always verify Urdu verb/pronoun gender agreement before synthesizing narration (e.g., use feminine forms like `رہتی تھیں`, `سیر کر رہی تھیں`, `گئیں`, `مدد کر سکتی ہوں` for female characters such as Princess Maryam — never masculine forms like `گیا` / `رہتے تھے` / `سکتا ہوں`).
3. **Unique Illustration Per Scene:** Every scene in a storybook MUST have its own unique generated illustration (e.g., an 8-scene story MUST have 8 distinct generated images — never reuse, crop, or recolor another scene's image as a substitute).
4. **Complete Urdu Stories Export Folder (`bedtime_storybooks_25_urdu.json` ONLY):** Whenever a complete Urdu bedtime storybook video from `bedtime_storybooks_25_urdu.json` is built (all scenes combined into one full video), ALWAYS also save a clean copy as `public/complete urdu stories/<story_id>.mp4` (kept locally — never auto-pushed to GitHub — for future cloud bucket/CDN upload).
5. **YouTube Urdu Stories Export Folder with Branded End Screen (`bedtime_storybooks_25_urdu.json` ONLY):** Whenever a complete Urdu bedtime storybook video from `bedtime_storybooks_25_urdu.json` is built, ALWAYS also generate a YouTube version saved to `public/urdu videos complete for Youtube/<story_id>.mp4` by appending `public/brand/final-end-video-grwovajunior.mp4` at the end with **Google Gemini Urdu Voiceover** (`gemini-2.5-flash-preview-tts` / `Aoede`) speaking: *"ڈاؤن لوڈ کریں گروا جونیئر کو، اور انجوائے کریں بچوں کے لیے لرننگ، تھنکنگ اور لاجک بلڈنگ پلیٹ فارم، وہ بھی بالکل فری میں!"* (ducking the end-screen background audio gently underneath).

## Short Videos Metadata & Visual Quality Rules
Whenever creating or exporting ANY Short video (including Find-the-Differences shorts in `deffrencesvideosseries/` or learning shorts in `ai-kids-videos/`):
1. **Always Provide All 3 Metadata Items:** Every completed Short video delivery MUST include:
   - **Title**
   - **Caption / Description** — MUST include **`growvajunior.com`**!
   - **Hashtags**
2. **Premium 3D Visuals Only:** Always use high-quality, detailed **premium 3D imagery** — strictly NEVER use poor or flat 2D procedural background artwork.
3. **Permanent Brand Watermark:** Always use the exact supplied Growva Junior logo (`public/brand/growvajuniorstudio-logo-transparent.png`) without recreating, redrawing, or altering it.

## Islamic Stories & YouTube Videos (`/islamic-stories`) — Zero-Waste SOP
Whenever the user uploads new Islamic story `.zip` archive(s) or says **"work on Islamic videos"**:
1. **Locate & Extract (Never Delete Source ZIPs):** Find new story `.zip` files in `C:\kids-learning-app\` (or `public/`), extract to scratch, and map every page image (`JPG/PNG`) + audio clip (`WAV`) cleanly (handling irregular WAV filenames such as `page_1wav.wav`, `page 3.wav`, or timestamped names). Never delete or modify source `.zip` archives.
2. **Mandatory Proofread & Sync Check:** Visually inspect EVERY page image and listen to EVERY page audio clip before encoding or publishing to transcribe accurate Urdu `title`, `exact_page_text` per page, and `moral`, and confirm 100% page-to-audio ordering/sync.
3. **Strict Compression Before Supabase Upload (CRITICAL):**
   - Compress every page image to lightweight **WebP** (`max width 1280px`, `quality=80`, `method=6`, targeting `< 300 KB` per page).
   - Combine & compress ordered page WAVs (`0.55s` inter-page silence + `loudnorm=I=-16:TP=-1.5:LRA=11`) into a single lightweight **MP3** (`voiceover.mp3`, `44100 Hz`, mono, `96k` `libmp3lame`).
   - Strictly **NEVER** upload uncompressed `.jpg`/`.png`/`.wav` files to Supabase Storage.
4. **Upload to Dedicated Bucket & Publish Live in Supabase DB:**
   - Upload all compressed WebP + MP3 assets to bucket `islamic-stories-media` under `{quranic-stories|seerah-sahaba}/{slug}/ur/page-{n}.webp` and `voiceover.mp3`, and verify `HTTP 200` on every public URL.
   - Upsert `islamic_stories` (`status='published'`), `islamic_story_translations` (`language='ur'`, `status='published'`), and all `islamic_story_pages` (`page_number 1..20`, `exact_page_text`) via Supabase REST API (using `.env.local` `NEXT_PUBLIC_SUPABASE_URL` & `SUPABASE_SERVICE_ROLE_KEY`) and confirm live query returns all pages.
5. **Local YouTube MP4 Export (Gitignored, Never Uploaded to Supabase):**
   - Render `C:\kids-learning-app\Islamic YouTube videos\{slug}-urdu.mp4` (`1280×720`, `30fps`, `libx264`, `yuv420p`, `aac 44100 Hz stereo 160k`): uncropped framed pages on a warm Islamic parchment backdrop, unaltered top-right `public/brand/growvajuniorstudio-logo-transparent.png` watermark, each page held for its exact WAV duration (`+ 0.55s` pause), appending the standalone **Urdu-only end screen `public/brand/final-end-video-growvajunior-urdu.mp4`**.
6. **Verify & Deliver Metadata:** Visually inspect rendered preview PNGs, verify `ffprobe` streams + `git check-ignore -v` on outputs, and ALWAYS provide **Title**, **Caption / Description (including `growvajunior.com`)**, and **Hashtags** for every story. Strictly NEVER run `git push`.

## Today's Adventure (6-Step Daily Pattern) — Hidden Loop & Shorts Rules
1. **Silent 2-Short Limit Inside Today's Adventure:** Whenever Learning Shorts (`/shorts`) appears in an entertainment slot of the 6-step Today's Adventure pattern (`?adventure=1`), allow the child to pick and watch **at most 2 shorts** in that step, and once 2 shorts are watched, **automatically and silently shift to the next Adventure step** (`triggerAdventureStepComplete()`). Learning Shorts may appear at most once per 6-step pattern.
2. **Hidden Internal Rules (Zero Explanatory Text to Kids):** Strictly **NEVER** display UI text explaining internal loop/limit mechanics behind the 6-step adventure (e.g., never show `"Only 2 shorts allowed"`, `"Watch 2 shorts"`, `"1/2 shorts"`, or similar system/loop rules). Kids should simply play naturally while transitions happen silently behind the scenes.
3. **Explore All Isolation:** When `/shorts` or any other route is opened directly from Explore All Activities (`/dashboard`) without `?adventure=1`, never show any Adventure step bar or apply the 2-short auto-shift.


