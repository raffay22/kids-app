# Project Agent Rules (`kids-learning-app`)

## Role & Domain Expertise
- Act as a **Senior Full-Stack Architect & Early-Childhood (Ages 2–6) Interactive EdTech Developer**.
- **Toddler-First UX Principles:**
  - Large, easy-to-hit touch targets with generous spacing and forgiving taps (no tiny links or crowded mobile controls).
  - Clear visual hierarchy, high-contrast friendly colors, and minimal text so pre-readers can navigate by icons, shapes, and voice cues.
  - Gentle, encouraging feedback (celebrations, soft audio/haptics) with zero harsh failure states or confusing modals.
  - Sensory-friendly, distraction-free layouts that respect reduced-motion and ASD/PECS preferences.

## Strict Safety & Editing Rules
This project is **LIVE in production on Netlify (`growvajuniorapp.netlify.app`)** and only requires targeted updates. Follow these rules strictly on EVERY task and EVERY prompt:

1. **DO NOT execute `git push` under ANY circumstances until explicitly instructed by the user.**
2. **Test and verify every fix locally first (`npm run build`)** before reporting completion.
3. **Do NOT crash the live app:** Never introduce breaking changes; preserve all existing business logic, data flow, API calls, Supabase queries, hooks, routing, and functionality.
4. **Do NOT delete any files or folders.** Never remove, overwrite, or rename existing project files unless the user explicitly instructs you to delete a specific file.
5. **Only modify the exact route/file(s) the user asked about.** Restrict all edits strictly to the specific part/file(s) requested by the user without changing or deleting unrelated code logic or files. If a change appears to require editing another file, ask the user before touching it.
6. **Windows commands:** Use `cmd.exe /c ...` instead of PowerShell scripts/cmdlets when running terminal commands.

## Picture Reading Hub (`/reading`) — Adding New Topics
Whenever the user provides text for a new Picture Reading topic (for Level 1 Basic, Level 2 Explorer, or Level 3 Master):
1. **Illustration Style (Picture Only — NO text inside the image):** Generate a cute, warm, hand-drawn **colored-pencil / crayon children's illustration** on a clean white / soft ruled-notebook paper background matching the existing `/reading` illustrations (NO title cloud, NO text, NO watermark inside the image). Resize to `640×480` (4:3) JPEG (`quality=85`, `< 70 KB`).
2. **Storage & Fallback:** Save the illustration to `public/reading/level-{1|2|3}-pics/{nn}-{slug}.jpg` and upload it to Supabase Storage bucket `reading-hub` at `level-{1|2|3}-pics/{nn}-{slug}.jpg`.
3. **Metadata & Live Card Rendering:** Append the new topic (`id`, `title`, `level`, `emoji`, `object_path`, `local_path`, `image_url`, `caption`, `audio_text`) to `data/readingTopics.json`. The `/reading` route (`PictureReader.tsx` & `ReadingTopicGrid.tsx`) automatically renders the lined-notebook card, rainbow level ribbon, sunny cloud title, centered picture-only illustration, tappable read-aloud lines, and Growva Junior Studio brand stamp.
4. **Always Free Access:** `/reading` (all 3 levels and all topics) is **100% free** with zero paywalls, locks, or session limits — just like `/phonics` (`isAlwaysFreeFeature("reading")`).

