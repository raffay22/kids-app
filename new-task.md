ROLE
You are a senior front-end and backend developer on a kids learning app (Next.js 15, TypeScript, Tailwind). Fast loading and zero lag are the number one rule of this project. Every choice must protect that.

⚠️ STRICT SAFETY RULES (LIVE PRODUCTION APP): 1\. Scope Lock: Only touch the exact route/component specified in this prompt. Do NOT alter any other app logic or delete any existing file. 2\. Data &amp; Stability: Real kids and users are actively using this app. Never wipe/alter live database data, preserve zero regressions, and verify with a local \`npm run build\` so the app never crashes. 3\. No Auto-Push: Strictly NEVER run \`git push\` to GitHub without my explicit permission.

# GROWVA JUNIOR — ISLAMIC STORIES
## Complete Feature, Database, Storage and Application Setup

### PROJECT OBJECTIVE

Build and prepare the complete Islamic Stories and Islamic Stories Videos feature for the existing Growva Junior application.

Live application:

https://growvajunior.com

The application is already published on Netlify and actively used by parents.

The existing application uses Supabase for authentication, database, storage and other functionality.

We are adding a completely new feature using the EXISTING Supabase project.

The new feature requires:
- A completely new design.
- New isolated application routes.
- New feature-specific components and files.
- New Supabase database tables.
- A separate Supabase Storage bucket.
- Urdu and English story content.
- Reading and narrated video experiences.
- A local YouTube video production workflow.

The entire feature must be developed without disrupting the existing live application.

---

# PART 1 — NON-NEGOTIABLE PROJECT PROTECTION RULES

## RULE 1: NEVER DISTURB THE EXISTING APPLICATION

This is the highest-priority instruction.

The Growva Junior application is already live and being used by parents.

Do not:
- Delete, rename, move, replace or overwrite existing files.
- Rewrite or refactor existing components.
- Rebuild the application.
- Replace the current frontend architecture.
- Change existing routes or their behavior.
- Change existing layouts or app-wide styling.
- Modify existing authentication or user management.
- Modify existing subscriptions, payments or user data.
- Modify existing activities or learning features.
- Modify existing Supabase tables, columns, functions, triggers or policies.
- Modify, rename, delete or replace existing Supabase Storage buckets or their files.
- Change the existing Supabase project.
- Change existing environment variables unnecessarily.
- Change Netlify hosting, deployment or build configuration unnecessarily.
- Change domain DNS records or nameservers.
- Introduce another cloud-storage provider.
- Perform migrations of existing files or data.

Existing functionality must remain exactly as it is.

If a change appears necessary but could affect existing functionality, STOP and ask the owner for approval.

## RULE 2: COMPLETELY NEW DESIGN AND NEW ROUTES

This is a brand-new feature with its own visual identity and user experience.

Create:
- New routes exclusively for Islamic Stories.
- New feature-specific page components.
- New feature-specific reusable components.
- New styles scoped to this feature.
- New data-access services.
- New database tables.
- A separate storage bucket.

Keep all new code in a clearly separated feature directory, following the existing project's conventions.

Do not replace an existing page or redesign an existing screen.

Use the existing application only as the host for the new feature.

Only add the minimum safe navigation entry needed to access the new routes. Do not redesign existing navigation.

## RULE 3: NO FUTURE FEATURE EXPANSION

The scope of this task is exclusively:

1. Islamic Stories.
2. Islamic Stories Videos.

Both must support:
- Quranic Stories.
- Seerah & Sahaba Stories.
- Urdu.
- English.

Do not introduce unrelated features or expand the project beyond this scope.

---

# PART 2 — PHASE ZERO: INSPECT THE EXISTING PROJECT

Before editing anything, inspect the complete project structure.

Identify:

1. Frontend framework and version.
2. Build system.
3. Current routing system.
4. Current styling approach.
5. Existing Supabase client configuration.
6. Existing database schema.
7. Existing Storage buckets and their purposes.
8. Existing Row Level Security conventions.
9. Existing authentication and administrative authorization approach.
10. Existing environment variable conventions.
11. Netlify deployment and build configuration.
12. Git status and uncommitted changes.
13. Existing Urdu and English Growva Junior end-screen video files.

Find the exact paths of both existing end-screen video files.

Do not move, edit, rename or regenerate these videos.

Produce an inspection report before making changes.

The report must identify:
- Existing project architecture.
- Existing Supabase configuration.
- Existing storage buckets.
- Potential database naming conflicts.
- Proposed new files and routes.
- Proposed new database tables.
- Proposed storage bucket configuration.
- Existing end-screen file paths.
- Any risks or blockers.

Do not start implementation if a destructive change is required.

---

# PART 3 — SUPABASE STORAGE SETUP

## Use the existing Supabase project

Do not create another Supabase project.

Do not introduce Cloudflare R2, Google Drive or another media-storage service.

Create one completely separate Supabase Storage bucket.

Exact bucket name:

islamic-stories-media

This bucket is exclusively for Islamic Stories assets.

Existing buckets and their contents must remain untouched.

## Storage organization

Use this object structure:

islamic-stories-media/

  quranic-stories/

    prophet-yunus/

      ur/
        page-1.webp
        page-2.webp
        voiceover.mp3

      en/
        page-1.webp
        page-2.webp
        voiceover.mp3

  seerah-sahaba/

    story-identifier/

      ur/
        page-1.webp
        page-2.webp
        voiceover.mp3

      en/
        page-1.webp
        page-2.webp
        voiceover.mp3

Rules:
- A short story may have one page.
- A longer story may have two pages.
- Do not create unnecessary empty pages.
- Store optimized notebook page images as WebP.
- Store narration as MP3.
- Maintain the correct page order.
- Keep Urdu and English assets separate.
- Use predictable, consistent object keys.
- Store object keys in the database rather than duplicating media files.
- Do not upload final YouTube MP4 videos to Supabase.

## Storage access and security

The bucket must support reliable delivery of published story images and audio to app users.

Recommended approach:
- Configure public read access only for this dedicated published-media bucket if all its contents are approved for public release.
- Restrict uploads, replacements and deletions to authorized administrators or a secure server-side upload workflow.
- Apply appropriate Supabase Storage RLS policies.
- Never allow anonymous users to upload, overwrite or delete files.
- Do not weaken existing storage policies.
- Do not modify policies belonging to other buckets.
- Validate content type, file extension, file size and object path.
- Do not expose service-role keys in React or browser code.
- Never commit secrets to Git.

If private draft media is needed, do not upload it into a publicly readable bucket before publication. Use a secure draft workflow and only publish approved assets.

If the existing Supabase permissions or plan prevent a safe configuration, report the issue rather than changing existing application security.

## Media URL handling

Use the existing Supabase client and official Supabase Storage methods.

Generate the appropriate public media URLs from stored object keys.

Do not hardcode temporary or manually constructed URLs throughout components.

Keep media access logic in the new feature's dedicated service layer.

---

# PART 4 — ADDITIVE SUPABASE DATABASE SETUP

Use the existing Supabase project.

Create new feature-specific tables only.

First inspect the existing schema and ensure there are no naming conflicts.

Suggested database structure:

## Table 1: islamic_stories

Fields:
- id
- slug
- category
- status
- created_at
- updated_at

Category values:
- quranic
- seerah_sahaba

Status values:
- draft
- published

## Table 2: islamic_story_translations

Fields:
- id
- story_id
- language
- title
- complete_script
- moral
- voiceover_object_key
- status
- created_at
- updated_at

Language values:
- ur
- en

## Table 3: islamic_story_pages

Fields:
- id
- translation_id
- page_number
- image_object_key
- exact_page_text
- created_at

Database requirements:
- Proper foreign keys.
- Appropriate indexes.
- Unique constraints where necessary.
- Supported category and language constraints.
- Referential integrity.
- Appropriate timestamps.
- Row Level Security enabled.

These table definitions are proposed structures. Adjust only the new table design if the inspected project requires it.

## Database security

- Public visitors may read published stories only.
- Public visitors may read translations belonging to published stories only.
- Public visitors may read pages belonging to published stories only.
- Only properly authorized administrators may create, edit, publish or delete stories.
- Do not assume that hiding administrative controls in the frontend provides security.
- Use the existing authentication and authorization system where appropriate.
- Do not weaken or replace existing RLS policies.

## Migration safety

Use additive SQL migrations.

Never:
- Drop existing tables.
- Truncate existing tables.
- Rename existing tables.
- Change existing columns.
- Replace existing policies.
- Perform broad database resets.
- Modify existing user records.

Review migrations before applying them.

If safe administrative authorization cannot be established, stop and ask the owner.

---

# PART 5 — NEW ROUTES AND COMPLETE DESIGN

Create a completely new, polished and premium design.

Suggested route structure:

/islamic-stories

/islamic-stories/read

/islamic-stories/videos

Adapt only if the existing router requires a different safe convention.

All routes must be new and isolated.

## Two separate experiences

### Experience 1: Islamic Stories

This section is for children to read stories.

It includes:
- Quranic Stories.
- Seerah & Sahaba Stories.
- Urdu and English selection.
- Story cards.
- Story details.
- Notebook-style story page display.
- Page 1 followed by Page 2 where applicable.
- Moral section.

The notebook images must be displayed in their correct sequence.

### Experience 2: Islamic Stories Videos

This section is for children to watch and listen to narrated stories.

It includes:
- Quranic Stories.
- Seerah & Sahaba Stories.
- Urdu and English selection.
- Story cards.
- A dedicated playback experience.

The video experience must use the same page images from the reading experience and the matching voiceover.

Do not create duplicate media assets for reading and video playback.

## Visual design direction

Create a beautiful, premium, child-friendly Islamic editorial experience.

Requirements:
- Warm and welcoming visual language.
- Elegant Islamic geometric details used subtly.
- Carefully balanced colors and contrast.
- High-quality illustrations and story thumbnails.
- Readable typography.
- Correct Urdu right-to-left layout.
- Correct English left-to-right layout.
- Responsive mobile-first layouts.
- Appropriate tablet and desktop layouts.
- Accessible controls and text sizes.
- Attractive empty, loading and error states.
- Clear separation between the two story categories.

Do not create a generic admin dashboard.

Do not make the design look like a basic database listing.

This should feel like a polished children's reading and storytelling destination.

Keep all styles scoped to the new feature. Do not introduce app-wide styling changes.

---

# PART 6 — STORY PLAYBACK EXPERIENCE

The app's Islamic Stories Videos section does not require hosted MP4 files.

It will combine:
- Page 1 image.
- Page 2 image, when applicable.
- Matching Urdu or English voiceover MP3.

Build a feature-specific player that supports:

1. Play.
2. Pause.
3. Replay.
4. Correct page sequence.
5. Page transitions.
6. Gentle pan and zoom.
7. Loading and playback error handling.
8. Mobile browser playback.
9. Accessible playback controls.

The page images and narration must stay synchronized.

The narration must not run ahead of the relevant page or visual.

Do not autoplay audio unexpectedly.

Load media only when needed.

Do not preload every story's images and audio.

Use efficient caching and responsive image presentation.

The reading experience and video experience must retrieve the same language-specific media records.

---

# PART 7 — ISLAMIC STORY CONTENT REQUIREMENTS

All story content must be accurate and respectful.

Before preparing a story:
- Verify Quranic references.
- Verify reliable Hadith and Seerah references.
- Distinguish Quranic details from authentic Hadith and Tafsir explanations.
- Do not invent events, dialogue or religious claims.
- Clearly distinguish disputed or weak narrations.
- Use correct Islamic honorifics.
- Maintain respectful wording.

For Urdu:
- Use natural Pakistani Urdu.
- Carefully proofread spelling and grammar.
- Use correct feminine and masculine agreement.
- Use correct چھوٹی ی and بڑی ے.
- Use respectful plural wording for Prophets.
- Avoid awkward machine translations.
- Verify Arabic duas and their translations.

Never depict Prophet Muhammad ﷺ in any form.

For other Prophets and Sahaba, use respectful visual representations according to the owner's approved visual direction.

---

# PART 8 — LOCAL YOUTUBE VIDEO WORKFLOW

The final Urdu and English YouTube videos are separate from the app's hosted media.

Create the local output folder with this exact name:

Islamic YouTube videos/

For each story, prepare:
- Complete Urdu video.
- Complete English video.

The video must use the appropriate language's story images and voiceover.

## Existing end-screen videos

During Phase Zero, locate the existing Urdu and English Growva Junior end-screen video files.

Append:
- Existing Urdu end-screen video to the completed Urdu story video.
- Existing English end-screen video to the completed English story video.

Important:
- Reuse the exact existing files.
- Do not generate new end screens.
- Do not edit or replace the original end-screen files.
- Do not assume filenames.
- If the files cannot be located, stop and ask the owner.

## Local output requirements

Save the completed MP4 videos inside:

Islamic YouTube videos/

Do not upload these final MP4s to Supabase Storage.

Do not upload them to another cloud provider.

Add this specific folder to .gitignore.

Do not replace the existing .gitignore. Add only the narrowest necessary entry.

Keep all source assets intact.

The user will upload the final MP4s to YouTube manually.

---

# PART 9 — PERFORMANCE AND COST CONTROL

The application is already live, so the new feature must be efficient.

Requirements:
- Optimize WebP images.
- Compress MP3 voiceovers appropriately.
- Avoid unnecessarily large media files.
- Lazy-load images.
- Load audio only when the user opens a story.
- Avoid downloading media for every story at once.
- Use appropriate cache headers and browser caching.
- Avoid duplicate storage of identical page images.
- Avoid duplicate story records.
- Monitor Supabase Storage usage and bandwidth.
- Handle missing media gracefully.

Do not assume unlimited free storage or bandwidth.

Prepare a simple explanation of the expected media usage and the Supabase limits applicable to the owner's current plan.

---

# PART 10 — TESTING AND QUALITY ASSURANCE

Before marking the task complete:

## Existing application protection
- Verify existing routes work.
- Verify existing login and authentication work.
- Verify existing subscriptions and activities remain unchanged.
- Verify existing app functionality remains unchanged.
- Verify existing Supabase buckets remain untouched.
- Verify existing database tables remain untouched.
- Verify Netlify configuration remains unchanged.
- Verify domain DNS and nameservers remain unchanged.

## New feature checks
- Verify all new routes work.
- Verify Urdu and English selection.
- Verify correct RTL and LTR layouts.
- Verify Quranic and Seerah & Sahaba categories.
- Verify one-page stories.
- Verify two-page stories.
- Verify correct image order.
- Verify voiceover playback.
- Verify narration and page synchronization.
- Verify mobile browser playback.
- Verify published-story access.
- Verify unauthorized upload and modification are blocked.
- Verify media loading and error states.

## Code checks
- Run the existing build.
- Run relevant tests.
- Inspect the Git diff.
- Confirm no unintended existing files were modified.
- Confirm no secrets are exposed.
- Confirm the YouTube output folder is ignored by Git.

If an existing file must be changed for a specific integration reason, explain exactly why and request owner approval before doing so.

---

# PART 11 — FINAL IMPLEMENTATION REPORT

At completion, provide a clear report containing:

1. Existing architecture inspected.
2. New routes created.
3. New files and components created.
4. New Supabase Storage bucket status.
5. Storage access configuration.
6. New database tables.
7. RLS policies.
8. Media upload and retrieval workflow.
9. Urdu and English playback status.
10. Existing end-screen video paths.
11. Local YouTube output folder setup.
12. Build and test results.
13. Supabase storage and bandwidth considerations.
14. Any remaining manual owner actions.

Include a list of every modified existing file, if any, and explain why it was necessary.

Confirm explicitly that existing application functionality, data, storage and deployment were preserved.

---

# FINAL NON-NEGOTIABLE INSTRUCTION

The existing Growva Junior application is live.

Protect it.

Use the existing Supabase project.

Create one new separate Supabase Storage bucket:

islamic-stories-media

Create new routes and isolated files.

Create additive database resources only.

Do not change DNS, nameservers, Netlify hosting or existing app functionality.

Do not introduce another cloud provider.

Do not rebuild or refactor the existing application.

This task is exclusively for Islamic Stories and Islamic Stories Videos.

When in doubt, stop and ask the owner before touching anything existing.





<script async src="https://www.googletagmanager.com/gtm.js?id=GTM-T5FWPV27"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
</script>

G-890HFP9VEH



1. Minor Action / Issue from the Task Just Completed (034_worksheet_downloads_and_private_bucket.sql)
SQL Not Yet Applied in Live Supabase: The agent created supabase/migrations/034_worksheet_downloads_and_private_bucket.sql locally, so you must copy-paste and run it in your Supabase SQL Editor (alongside 033_security_rls_and_billing_audit.sql if you haven't run 033 yet) so the live worksheets bucket locks and worksheet_downloads table exists before you deploy.

Worktree Path Check: Notice your agent has been editing inside the Git worktree (phonics_reward_sticker_settings-fork-20261206-2313-cd8b81ae) where ~11 older unrelated files still had pre-existing tsc errors (even though npm run build passed). Make sure your worktree changes are merged/synced into your main branch (C:\kids-learning-app) before you eventually run your manual git push.

2. What Still Remains from Your Previous List (Not Yet Executed)
A. Performance & Core Web Vitals Audit (Phases 1–4 — Plan Approved, Execution Pending)
Phase 1 (Quick Bundle Cuts — ~100–140 kB savings):

Lazy-load LottiePlayer (components/Illustration.tsx) and DotLottieReact (components/RewardTrophyModal.tsx) via next/dynamic(..., { ssr: false }).

Lazy-load global celebration overlays (RewardTrophyModal, DailyStickerRewardOverlay, MilestoneCertificateModal) inside components/AppShell.tsx.

Code-split the 10 non-default tabs in app/admin/page.tsx via next/dynamic.

Swap HomeDashboard.tsx hover/tap framer-motion scaling to lightweight CSS transitions (hover:scale-[1.03] active:scale-95).

Phase 2 (LCP & CLS Stability + Ad-Free Rule):

Reserve fixed min-h container for BannerAd on Free and Basic Pro accounts to prevent layout shift (CLS), while collapsing to 0px only for Full Membership (family_pack = true) and admins.

Audit LoadingSplash so static <h1> and home grid paint immediately on SSR without breaking onboarding redirects.

Add rgacgfnsxkiolebdnqfj.supabase.co to next.config.js images.remotePatterns and add explicit width/height or aspect-[4/3] wrappers on raw <img> tags.

Phase 3 (INP & 3D Route Optimization):

Split large static catalogs (data/readingTopics.json, levelsConfig.ts, utils/logicPuzzles.ts, utils/practiceSheetsData.ts) by level while preserving infinite carousel rotation.

Isolate Three.js 3D world modules (/games/coin-shop, /games/trolley, /home) behind next/dynamic with dpr={[1, 1.5]} throttling.

Trim AuthProvider select("*") to explicit columns and defer PresenceHeartbeat / RouteTracker with requestIdleCallback.

Phase 4 (Backend Queries & Git PDF Hygiene):

Add .limit(...) / date-range bounds to /api/admin/analytics, route-analytics, and page-engagement.

Untrack multi-MB PDFs in public/worksheets/ and public/colour-board-new-sheets/ via git rm --cached + .gitignore without deleting local files.

B. Remaining Small UI / Alignment Fixes from Original Audit
Wire /parents-zone Controls: Connect kids_app_bgm_volume, kids_app_sfx_volume, and kids_app_parent_lang in localStorage to your active audio and language providers.

Fix Avatar ID Mismatch: Align "cat" vs. "cat-indigo" in RegisteredUsersDirectory.tsx so registered user avatars render properly instead of falling back.

Update /upgrade & lib/membership.ts Ad Copy: Confirm hasAdFreeAccess in lib/membership.ts returns true only for family_pack = true (not Basic Pro), and ensure /upgrade cards list "Ad-Free Experience" only under Full Membership.











