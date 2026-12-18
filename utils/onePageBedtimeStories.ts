const SUPABASE_BASE = (
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://rgacgfnsxkiolebdnqfj.supabase.co"
).replace(/\/$/, "");

export const BEDTIME_MEDIA_BUCKET = "bedtime-stories-media";

function cdnUrl(objectPath: string): string {
  return `${SUPABASE_BASE}/storage/v1/object/public/${BEDTIME_MEDIA_BUCKET}/${objectPath}`;
}

export type OnePageBedtimeStory = {
  story_id: string;
  slug: string;
  language: "en" | "ur";
  title: string;
  subtitle?: string;
  theme: string;
  moral: string;
  blurb: string;
  duration_seconds: number;
  image_url: string;
  audio_url: string;
};

export type UrduAnimatedStory = {
  story_id: string;
  title_ur: string;
  title_en: string;
  character: string;
  moral: string;
  blurb: string;
  duration_seconds: number;
  video_url: string;
  accent_gradient: string;
};

export const ONE_PAGE_ENGLISH_STORIES: OnePageBedtimeStory[] = [
  {
    story_id: "story_op_en_01",
    slug: "the-thirsty-crow",
    language: "en",
    title: "The Thirsty Crow",
    theme: "Cleverness & Persistence",
    moral: "Where there is a will, there is a way.",
    blurb: "A thirsty crow drops pebbles one by one to raise the water in a pot.",
    duration_seconds: 25,
    image_url: cdnUrl("one-page/en/the-thirsty-crow/page-1.webp"),
    audio_url: cdnUrl("one-page/en/the-thirsty-crow/voiceover.mp3"),
  },
  {
    story_id: "story_op_en_02",
    slug: "the-tortoise-and-the-hare",
    language: "en",
    title: "The Tortoise and the Hare",
    theme: "Patience & Steady Effort",
    moral: "Slow and steady wins the race.",
    blurb: "A calm tortoise keeps going step by step while a fast hare naps.",
    duration_seconds: 25,
    image_url: cdnUrl("one-page/en/the-tortoise-and-the-hare/page-1.webp"),
    audio_url: cdnUrl("one-page/en/the-tortoise-and-the-hare/voiceover.mp3"),
  },
  {
    story_id: "story_op_en_03",
    slug: "the-boy-who-cried-wolf",
    language: "en",
    title: "The Boy Who Cried Wolf",
    theme: "Honesty & Trust",
    moral: "Nobody trusts a liar, even when they tell the truth.",
    blurb: "A shepherd boy learns why telling the truth always matters.",
    duration_seconds: 28,
    image_url: cdnUrl("one-page/en/the-boy-who-cried-wolf/page-1.webp"),
    audio_url: cdnUrl("one-page/en/the-boy-who-cried-wolf/voiceover.mp3"),
  },
  {
    story_id: "story_op_en_04",
    slug: "the-ant-and-the-grasshopper",
    language: "en",
    title: "The Ant and the Grasshopper",
    theme: "Preparation & Kindness",
    moral: "Always work hard today to be ready for tomorrow.",
    blurb: "A hardworking ant stores grain for winter and kindly shares with a friend.",
    duration_seconds: 27,
    image_url: cdnUrl("one-page/en/the-ant-and-the-grasshopper/page-1.webp"),
    audio_url: cdnUrl("one-page/en/the-ant-and-the-grasshopper/voiceover.mp3"),
  },
  {
    story_id: "story_op_en_05",
    slug: "the-golden-egg",
    language: "en",
    title: "The Golden Egg",
    theme: "Gratitude & Contentment",
    moral: "Greed always leads to losing what you already have.",
    blurb: "A farmer discovers why patience and gratitude bring lasting joy.",
    duration_seconds: 27,
    image_url: cdnUrl("one-page/en/the-golden-egg/page-1.webp"),
    audio_url: cdnUrl("one-page/en/the-golden-egg/voiceover.mp3"),
  },
];

export const ONE_PAGE_URDU_STORIES: OnePageBedtimeStory[] = [
  {
    story_id: "story_op_ur_01",
    slug: "piyasa-kauwa",
    language: "ur",
    title: "پیاسا کوا",
    subtitle: "Piyasa Kauwa — The Thirsty Crow",
    theme: "سمجھداری اور محنت",
    moral: "جہاں چاہ، وہاں راہ۔",
    blurb: "ایک پیاسا کوا عقل مندی سے گھڑے میں کنکر ڈال کر پانی اوپر لاتا ہے۔",
    duration_seconds: 27,
    image_url: cdnUrl("one-page/ur/piyasa-kauwa/page-1.webp"),
    audio_url: cdnUrl("one-page/ur/piyasa-kauwa/voiceover.mp3"),
  },
  {
    story_id: "story_op_ur_02",
    slug: "lalchi-kutta",
    language: "ur",
    title: "لالچی کتا",
    subtitle: "Lalchi Kutta — The Greedy Dog",
    theme: "قناعت اور صبر",
    moral: "سچ ہے کہ لالچ بری بلا ہے۔",
    blurb: "پانی میں اپنا عکس دیکھ کر لالچ کرنے والے کتے کی سبق آموز کہانی۔",
    duration_seconds: 46,
    image_url: cdnUrl("one-page/ur/lalchi-kutta/page-1.webp"),
    audio_url: cdnUrl("one-page/ur/lalchi-kutta/voiceover.mp3"),
  },
  {
    story_id: "story_op_ur_03",
    slug: "angoor-khatte-hain",
    language: "ur",
    title: "انگور کھٹے ہیں",
    subtitle: "Angoor Khatte Hain — Sour Grapes",
    theme: "سچائی اور ہمت",
    moral: "اپنی ناکامی چھپانے کے لیے بہانے نہیں بنانے چاہئیں۔",
    blurb: "اونچی بیل پر لگے انگوروں تک نہ پہنچ پانے والی لومڑی کی دلچسپ کہانی۔",
    duration_seconds: 49,
    image_url: cdnUrl("one-page/ur/angoor-khatte-hain/page-1.webp"),
    audio_url: cdnUrl("one-page/ur/angoor-khatte-hain/voiceover.mp3"),
  },
  {
    story_id: "story_op_ur_04",
    slug: "ittefaq-mein-barkat-hai",
    language: "ur",
    title: "اتفاق میں برکت ہے",
    subtitle: "Ittefaq Mein Barkat Hai — Unity Is Strength",
    theme: "اتفاق اور محبت",
    moral: "اتفاق میں بڑی برکت ہے۔",
    blurb: "کسان اپنے بیٹوں کو لکڑیوں کے گٹھے کی مثال سے اتحاد کی طاقت سکھاتا ہے۔",
    duration_seconds: 53,
    image_url: cdnUrl("one-page/ur/ittefaq-mein-barkat-hai/page-1.webp"),
    audio_url: cdnUrl("one-page/ur/ittefaq-mein-barkat-hai/voiceover.mp3"),
  },
  {
    story_id: "story_op_ur_05",
    slug: "do-dost-aur-reechh",
    language: "ur",
    title: "دو دوست اور ریچھ",
    subtitle: "Do Dost Aur Reechh — Two Friends & the Bear",
    theme: "سچی دوستی",
    moral: "مطلبی دوستوں پر کبھی بھروسہ نہ کرو۔",
    blurb: "جنگل میں ریچھ کے سامنے آنے پر سچے اور مطلبی دوست کی پہچان۔",
    duration_seconds: 46,
    image_url: cdnUrl("one-page/ur/do-dost-aur-reechh/page-1.webp"),
    audio_url: cdnUrl("one-page/ur/do-dost-aur-reechh/voiceover.mp3"),
  },
  {
    story_id: "story_op_ur_06",
    slug: "chalak-lomri-aur-kauwa",
    language: "ur",
    title: "چالاک لومڑی اور کوّا",
    subtitle: "Chalak Lomri Aur Kauwa — The Clever Fox & the Crow",
    theme: "ہوشیاری",
    moral: "خوشامد کرنے والوں سے ہوشیار رہنا چاہیے۔",
    blurb: "جھوٹی تعریف سن کر گانے والے کوّے اور چالاک لومڑی کا سبق آموز قصہ۔",
    duration_seconds: 47,
    image_url: cdnUrl("one-page/ur/chalak-lomri-aur-kauwa/page-1.webp"),
    audio_url: cdnUrl("one-page/ur/chalak-lomri-aur-kauwa/voiceover.mp3"),
  },
];

export const URDU_ANIMATED_STORIES: UrduAnimatedStory[] = [
  {
    story_id: "story_sb_01",
    title_ur: "شہزادی مریم اور جادوئی تتلی",
    title_en: "Princess Maryam and the Magic Butterfly",
    character: "شہزادی مریم",
    moral: "مہربانی، نرم دلی اور بے زبان جانوروں کی مدد کرنا۔",
    blurb: "شہزادی مریم کی ایک ننھی جادوئی تتلی سے دوستی اور رحم دلی کی خوبصورت کہانی۔",
    duration_seconds: 120,
    video_url: cdnUrl("urdu-videos/story_sb_01.mp4"),
    accent_gradient: "from-rose-400 via-fuchsia-500 to-indigo-500",
  },
  {
    story_id: "story_sb_02",
    title_ur: "شہزادہ ریان کا بہادر گھوڑا",
    title_en: "Prince Rayan and the Brave Horse",
    character: "شہزادہ ریان",
    moral: "ہمت، وفاداری اور سچے دوست پر بھروسہ رکھنا۔",
    blurb: "شہزادہ ریان اور اس کے وفادار گھوڑے کی ہمت اور دوستی بھری مہم جوئی۔",
    duration_seconds: 120,
    video_url: cdnUrl("urdu-videos/story_sb_02.mp4"),
    accent_gradient: "from-sky-400 via-indigo-500 to-purple-600",
  },
  {
    story_id: "story_sb_03",
    title_ur: "شہزادی انعم فاطمہ اور مسکراتے گلاب",
    title_en: "Princess Anum Fatima and the Smiling Roses",
    character: "شہزادی انعم فاطمہ",
    moral: "میٹھے بول، شائستگی اور اچھے اخلاق کی اہمیت۔",
    blurb: "شہزادی انعم فاطمہ کے باغ کے مسکراتے گلاب اور پیارے اخلاق کی کہانی۔",
    duration_seconds: 120,
    video_url: cdnUrl("urdu-videos/story_sb_03.mp4"),
    accent_gradient: "from-amber-400 via-rose-500 to-pink-600",
  },
];

export function getOnePageEnglishStory(storyId: string): OnePageBedtimeStory | null {
  return ONE_PAGE_ENGLISH_STORIES.find((s) => s.story_id === storyId) ?? null;
}

export function getOnePageUrduStory(storyId: string): OnePageBedtimeStory | null {
  return ONE_PAGE_URDU_STORIES.find((s) => s.story_id === storyId) ?? null;
}

export function getUrduAnimatedStory(storyId: string): UrduAnimatedStory | null {
  return URDU_ANIMATED_STORIES.find((s) => s.story_id === storyId) ?? null;
}
