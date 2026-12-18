-- Additive migration: expand islamic_story_pages.page_number limit from (1,2) to (1..20)
-- and publish Page 3 of prophet-ibrahim (Quranic Urdu Story).

DO $$
DECLARE
  cname text;
BEGIN
  SELECT conname INTO cname
  FROM pg_constraint
  WHERE conrelid = 'public.islamic_story_pages'::regclass
    AND contype = 'c'
    AND pg_get_constraintdef(oid) ILIKE '%page_number%';
  IF cname IS NOT NULL THEN
    EXECUTE format('ALTER TABLE public.islamic_story_pages DROP CONSTRAINT %I', cname);
  END IF;
END $$;

ALTER TABLE public.islamic_story_pages
  DROP CONSTRAINT IF EXISTS islamic_story_pages_page_number_check;

ALTER TABLE public.islamic_story_pages
  ADD CONSTRAINT islamic_story_pages_page_number_check CHECK (page_number BETWEEN 1 AND 20);

INSERT INTO public.islamic_story_pages (translation_id, page_number, image_object_key, exact_page_text)
SELECT
  t.id,
  3,
  'quranic-stories/prophet-ibrahim/ur/page-3.webp',
  'اللہ تعالیٰ نے حضرت ابراہیم علیہ السلام کی حفاظت فرمائی اور آگ کو حکم دیا:
يَا نَارُ كُونِي بَرْدًا وَسَلَامًا عَلَىٰ إِبْرَاهِيمَ
ترجمہ: اے آگ! ابراہیم پر ٹھنڈی اور سلامتی والی ہو جا۔
اللہ تعالیٰ نے حضرت ابراہیم علیہ السلام کو آگ سے محفوظ رکھا۔ اس واقعے سے ہمیں سبق ملتا ہے کہ مشکل وقت میں اللہ تعالیٰ پر بھروسا رکھنا چاہیے۔ اللہ تعالیٰ اپنے بندوں کی حفاظت کرنے پر قادر ہے۔'
FROM public.islamic_story_translations t
JOIN public.islamic_stories s ON s.id = t.story_id
WHERE s.slug = 'prophet-ibrahim' AND t.language = 'ur'
ON CONFLICT (translation_id, page_number) DO UPDATE SET
  image_object_key = EXCLUDED.image_object_key,
  exact_page_text = EXCLUDED.exact_page_text;

UPDATE public.islamic_story_translations t
SET status = 'published'
FROM public.islamic_stories s
WHERE s.id = t.story_id AND s.slug = 'prophet-ibrahim' AND t.language = 'ur';

UPDATE public.islamic_stories
SET status = 'published'
WHERE slug = 'prophet-ibrahim';
