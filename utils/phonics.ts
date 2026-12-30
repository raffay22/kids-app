import { phonicsPublicUrl } from "@/utils/supabaseMedia";

export type PhonicsBlend = {
  id: string;
  blend: string;
  letter: string;
  example_word: string;
  speak_text: string;
  icon_name: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  lottie_url?: string | null;
  variant_id?: string | null;
  video_url?: string | null;
  audio_url?: string | null;
};

/**
 * Pure human phoneme clips sourced from hellodeborahuk/buzzphonics (MIT).
 * Stored locally under public/audio/phonics/ (see CREDITS.md).
 * Note: In UK/Montessori phonics, `k` shares the pure /k/ clip (`c.m4a`)
 * and `q` maps to the pure /kw/ clip (`qu.m4a`).
 */
export const PHONICS_AUDIO_MAP: Record<string, string> = {
  // Phase 2 & 3 single-letter phonemes (A–Z)
  a: "/audio/phonics/a.m4a",
  b: "/audio/phonics/b.m4a",
  c: "/audio/phonics/c.m4a",
  d: "/audio/phonics/d.m4a",
  e: "/audio/phonics/e.m4a",
  f: "/audio/phonics/f.m4a",
  g: "/audio/phonics/g.m4a",
  h: "/audio/phonics/h.m4a",
  i: "/audio/phonics/i.m4a",
  j: "/audio/phonics/j.m4a",
  k: "/audio/phonics/c.m4a",
  l: "/audio/phonics/l.m4a",
  m: "/audio/phonics/m.m4a",
  n: "/audio/phonics/n.m4a",
  o: "/audio/phonics/o.m4a",
  p: "/audio/phonics/p.m4a",
  q: "/audio/phonics/qu.m4a",
  r: "/audio/phonics/r.m4a",
  s: "/audio/phonics/s.m4a",
  t: "/audio/phonics/t.m4a",
  u: "/audio/phonics/u.m4a",
  v: "/audio/phonics/v.m4a",
  w: "/audio/phonics/w.m4a",
  x: "/audio/phonics/x.m4a",
  y: "/audio/phonics/y.m4a",
  z: "/audio/phonics/z.m4a",

  // Phase 3 & Phase 5 digraphs / trigraphs
  qu: "/audio/phonics/qu.m4a",
  sh: "/audio/phonics/sh.m4a",
  ch: "/audio/phonics/ch.m4a",
  th: "/audio/phonics/th.m4a",
  ph: "/audio/phonics/ph.m4a",
  wh: "/audio/phonics/wh.m4a",
  ng: "/audio/phonics/ng.m4a",
  ai: "/audio/phonics/ai.m4a",
  ee: "/audio/phonics/ee.m4a",
  igh: "/audio/phonics/igh.m4a",
  oa: "/audio/phonics/oa.m4a",
  oo: "/audio/phonics/oo.m4a",
  ooo: "/audio/phonics/ooo.m4a",
  ar: "/audio/phonics/ar.m4a",
  or: "/audio/phonics/or.m4a",
  ur: "/audio/phonics/ur.m4a",
  ow: "/audio/phonics/ow.m4a",
  oi: "/audio/phonics/oi.m4a",
  ear: "/audio/phonics/ear.m4a",
  air: "/audio/phonics/air.m4a",
  ure: "/audio/phonics/ure.m4a",
  er: "/audio/phonics/er.m4a",

  // Blended consonant clusters stitched from pure Buzzphonics human phonemes
  cl: "/audio/phonics/cl.m4a",
  dr: "/audio/phonics/dr.m4a",
  fr: "/audio/phonics/fr.m4a",
  fl: "/audio/phonics/fl.m4a",
  gr: "/audio/phonics/gr.m4a",
  st: "/audio/phonics/st.m4a",
  sn: "/audio/phonics/sn.m4a",
  tr: "/audio/phonics/tr.m4a",
  str: "/audio/phonics/str.m4a",
};

/**
 * Normalize a phonics card key ("Aa", "A", "Sh", "STR") into a lookup key
 * ("a", "a", "sh", "str").
 */
export function normalizePhonicsAudioKey(
  blendOrLetter?: string | null,
): string | null {
  if (!blendOrLetter) return null;
  const cleaned = blendOrLetter.trim().toLowerCase().replace(/[^a-z]/g, "");
  if (!cleaned) return null;
  if (cleaned.length === 2 && cleaned[0] === cleaned[1]) {
    return cleaned[0];
  }
  return cleaned;
}

/** Cache-buster version so browsers fetch updated normalized phonics clips immediately. */
const PHONICS_AUDIO_VERSION = "v4";

/** Return the exact local phonics `.m4a` URL if available, else null. */
export function getPhonicsAudioSrc(
  blendOrLetter?: string | null,
): string | null {
  const key = normalizePhonicsAudioKey(blendOrLetter);
  if (!key) return null;
  const base = PHONICS_AUDIO_MAP[key];
  return base ? `${base}?${PHONICS_AUDIO_VERSION}` : null;
}

/**
 * Offline fallback — pure Montessori beginner A–Z single-sound words only
 * (zero consonant blends like tr-/str-/cl-/fr- and zero digraphs like sh-/wh-).
 */
export const FALLBACK_PHONICS: PhonicsBlend[] = [
  { id: "fb-aa", blend: "Aa", letter: "A", example_word: "Apple", speak_text: "Apple", icon_name: "Apple", sort_order: 1, is_active: true, created_at: "", variant_id: "A1", video_url: phonicsPublicUrl("/phonics/A/a1_apple.mp4"), audio_url: PHONICS_AUDIO_MAP.a },
  { id: "fb-bb", blend: "Bb", letter: "B", example_word: "Ball", speak_text: "Ball", icon_name: "CircleDot", sort_order: 2, is_active: true, created_at: "", audio_url: PHONICS_AUDIO_MAP.b },
  { id: "fb-cc", blend: "Cc", letter: "C", example_word: "Cat", speak_text: "Cat", icon_name: "Cat", sort_order: 3, is_active: true, created_at: "", audio_url: PHONICS_AUDIO_MAP.c },
  { id: "fb-dd", blend: "Dd", letter: "D", example_word: "Dog", speak_text: "Dog", icon_name: "Dog", sort_order: 4, is_active: true, created_at: "", audio_url: PHONICS_AUDIO_MAP.d },
  { id: "fb-ee", blend: "Ee", letter: "E", example_word: "Elephant", speak_text: "Elephant", icon_name: "Footprints", sort_order: 5, is_active: true, created_at: "", audio_url: PHONICS_AUDIO_MAP.e },
  { id: "fb-ff", blend: "Ff", letter: "F", example_word: "Fish", speak_text: "Fish", icon_name: "Fish", sort_order: 6, is_active: true, created_at: "", audio_url: PHONICS_AUDIO_MAP.f },
  { id: "fb-gg", blend: "Gg", letter: "G", example_word: "Guitar", speak_text: "Guitar", icon_name: "Music", sort_order: 7, is_active: true, created_at: "", audio_url: PHONICS_AUDIO_MAP.g },
  { id: "fb-hh", blend: "Hh", letter: "H", example_word: "Hat", speak_text: "Hat", icon_name: "HardHat", sort_order: 8, is_active: true, created_at: "", audio_url: PHONICS_AUDIO_MAP.h },
  { id: "fb-ii", blend: "Ii", letter: "I", example_word: "Igloo", speak_text: "Igloo", icon_name: "Home", sort_order: 9, is_active: true, created_at: "", audio_url: PHONICS_AUDIO_MAP.i },
  { id: "fb-jj", blend: "Jj", letter: "J", example_word: "Juice", speak_text: "Juice", icon_name: "CupSoda", sort_order: 10, is_active: true, created_at: "", audio_url: PHONICS_AUDIO_MAP.j },
  { id: "fb-kk", blend: "Kk", letter: "K", example_word: "Kite", speak_text: "Kite", icon_name: "Wind", sort_order: 11, is_active: true, created_at: "", audio_url: PHONICS_AUDIO_MAP.k },
  { id: "fb-ll", blend: "Ll", letter: "L", example_word: "Lion", speak_text: "Lion", icon_name: "Crown", sort_order: 12, is_active: true, created_at: "", audio_url: PHONICS_AUDIO_MAP.l },
  { id: "fb-mm", blend: "Mm", letter: "M", example_word: "Monkey", speak_text: "Monkey", icon_name: "Smile", sort_order: 13, is_active: true, created_at: "", audio_url: PHONICS_AUDIO_MAP.m },
  { id: "fb-nn", blend: "Nn", letter: "N", example_word: "Nest", speak_text: "Nest", icon_name: "Home", sort_order: 14, is_active: true, created_at: "", audio_url: PHONICS_AUDIO_MAP.n },
  { id: "fb-oo", blend: "Oo", letter: "O", example_word: "Octopus", speak_text: "Octopus", icon_name: "Circle", sort_order: 15, is_active: true, created_at: "", audio_url: PHONICS_AUDIO_MAP.o },
  { id: "fb-pp", blend: "Pp", letter: "P", example_word: "Panda", speak_text: "Panda", icon_name: "Sparkles", sort_order: 16, is_active: true, created_at: "", audio_url: PHONICS_AUDIO_MAP.p },
  { id: "fb-qq", blend: "Qq", letter: "Q", example_word: "Queen", speak_text: "Queen", icon_name: "Crown", sort_order: 17, is_active: true, created_at: "", audio_url: PHONICS_AUDIO_MAP.q },
  { id: "fb-rr", blend: "Rr", letter: "R", example_word: "Rabbit", speak_text: "Rabbit", icon_name: "Sparkles", sort_order: 18, is_active: true, created_at: "", audio_url: PHONICS_AUDIO_MAP.r },
  { id: "fb-ss", blend: "Ss", letter: "S", example_word: "Sun", speak_text: "Sun", icon_name: "Sun", sort_order: 19, is_active: true, created_at: "", audio_url: PHONICS_AUDIO_MAP.s },
  { id: "fb-tt", blend: "Tt", letter: "T", example_word: "Tiger", speak_text: "Tiger", icon_name: "Sparkles", sort_order: 20, is_active: true, created_at: "", audio_url: PHONICS_AUDIO_MAP.t },
  { id: "fb-uu", blend: "Uu", letter: "U", example_word: "Umbrella", speak_text: "Umbrella", icon_name: "CloudRain", sort_order: 21, is_active: true, created_at: "", audio_url: PHONICS_AUDIO_MAP.u },
  { id: "fb-vv", blend: "Vv", letter: "V", example_word: "Van", speak_text: "Van", icon_name: "Truck", sort_order: 22, is_active: true, created_at: "", audio_url: PHONICS_AUDIO_MAP.v },
  { id: "fb-ww", blend: "Ww", letter: "W", example_word: "Watch", speak_text: "Watch", icon_name: "Clock", sort_order: 23, is_active: true, created_at: "", audio_url: PHONICS_AUDIO_MAP.w },
  { id: "fb-xx", blend: "Xx", letter: "X", example_word: "Xylophone", speak_text: "Xylophone", icon_name: "Music", sort_order: 24, is_active: true, created_at: "", audio_url: PHONICS_AUDIO_MAP.x },
  { id: "fb-yy", blend: "Yy", letter: "Y", example_word: "Yak", speak_text: "Yak", icon_name: "Smile", sort_order: 25, is_active: true, created_at: "", audio_url: PHONICS_AUDIO_MAP.y },
  { id: "fb-zz", blend: "Zz", letter: "Z", example_word: "Zebra", speak_text: "Zebra", icon_name: "Footprints", sort_order: 26, is_active: true, created_at: "", audio_url: PHONICS_AUDIO_MAP.z },
];

/**
 * Curated Blends & Digraphs level — 15 verified cards grouped into 3 bite-sized
 * rounds of 5 cards each (Round 1: Digraphs, Round 2: L/R Blends, Round 3: S/T Blends).
 * Every card has BOTH an exact matching visual (3D video/still or custom vector) AND
 * a real Buzzphonics human phoneme/blend clip.
 */
export const BLENDS_ROUND_SIZE = 5;

export const BLENDS_AND_DIGRAPHS_FALLBACK: PhonicsBlend[] = [
  // Round 1 — Digraphs (5 cards)
  { id: "s3_ship", blend: "Sh", letter: "S", example_word: "Ship", speak_text: "Ship", icon_name: "Ship", sort_order: 1, is_active: true, created_at: "", variant_id: "R1", video_url: phonicsPublicUrl("/phonics/S/s3_ship.mp4"), audio_url: PHONICS_AUDIO_MAP.sh },
  { id: "fb-ch", blend: "Ch", letter: "C", example_word: "Chair", speak_text: "Chair", icon_name: "Armchair", sort_order: 2, is_active: true, created_at: "", variant_id: "R1", audio_url: PHONICS_AUDIO_MAP.ch },
  { id: "fb-th", blend: "Th", letter: "T", example_word: "Thumb", speak_text: "Thumb", icon_name: "ThumbsUp", sort_order: 3, is_active: true, created_at: "", variant_id: "R1", audio_url: PHONICS_AUDIO_MAP.th },
  { id: "t5_telephone", blend: "Ph", letter: "P", example_word: "Phone", speak_text: "Phone", icon_name: "Phone", sort_order: 4, is_active: true, created_at: "", variant_id: "R1", video_url: phonicsPublicUrl("/phonics/T/t5_telephone.mp4"), audio_url: PHONICS_AUDIO_MAP.ph },
  { id: "w1_whale", blend: "Wh", letter: "W", example_word: "Whale", speak_text: "Whale", icon_name: "Fish", sort_order: 5, is_active: true, created_at: "", variant_id: "R1", video_url: phonicsPublicUrl("/phonics/W/w1_whale.mp4"), audio_url: PHONICS_AUDIO_MAP.wh },

  // Round 2 — L & R Consonant Blends (5 cards)
  { id: "c5_clock", blend: "Cl", letter: "C", example_word: "Clock", speak_text: "Clock", icon_name: "Clock", sort_order: 6, is_active: true, created_at: "", variant_id: "R2", video_url: phonicsPublicUrl("/phonics/C/c5_clock.mp4"), audio_url: PHONICS_AUDIO_MAP.cl },
  { id: "d3_drum", blend: "Dr", letter: "D", example_word: "Drum", speak_text: "Drum", icon_name: "Music", sort_order: 7, is_active: true, created_at: "", variant_id: "R2", video_url: phonicsPublicUrl("/phonics/D/d3_drum.mp4"), audio_url: PHONICS_AUDIO_MAP.dr },
  { id: "f2_frog", blend: "Fr", letter: "F", example_word: "Frog", speak_text: "Frog", icon_name: "Sparkles", sort_order: 8, is_active: true, created_at: "", variant_id: "R2", video_url: phonicsPublicUrl("/phonics/F/f2_frog.mp4"), audio_url: PHONICS_AUDIO_MAP.fr },
  { id: "f3_flower", blend: "Fl", letter: "F", example_word: "Flower", speak_text: "Flower", icon_name: "Flower", sort_order: 9, is_active: true, created_at: "", variant_id: "R2", video_url: phonicsPublicUrl("/phonics/F/f3_flower.mp4"), audio_url: PHONICS_AUDIO_MAP.fl },
  { id: "g3_grapes", blend: "Gr", letter: "G", example_word: "Grapes", speak_text: "Grapes", icon_name: "Sparkles", sort_order: 10, is_active: true, created_at: "", variant_id: "R2", video_url: phonicsPublicUrl("/phonics/G/g3_grapes.mp4"), audio_url: PHONICS_AUDIO_MAP.gr },

  // Round 3 — S & T Consonant Blends (5 cards)
  { id: "s2_star", blend: "St", letter: "S", example_word: "Star", speak_text: "Star", icon_name: "Star", sort_order: 11, is_active: true, created_at: "", variant_id: "R3", video_url: phonicsPublicUrl("/phonics/S/s2_star.mp4"), audio_url: PHONICS_AUDIO_MAP.st },
  { id: "s4_snake", blend: "Sn", letter: "S", example_word: "Snake", speak_text: "Snake", icon_name: "Sparkles", sort_order: 12, is_active: true, created_at: "", variant_id: "R3", video_url: phonicsPublicUrl("/phonics/S/s4_snake.mp4"), audio_url: PHONICS_AUDIO_MAP.sn },
  { id: "t2_train", blend: "Tr", letter: "T", example_word: "Train", speak_text: "Train", icon_name: "Train", sort_order: 13, is_active: true, created_at: "", variant_id: "R3", video_url: phonicsPublicUrl("/phonics/T/t2_train.mp4"), audio_url: PHONICS_AUDIO_MAP.tr },
  { id: "t4_tree", blend: "Tr", letter: "T", example_word: "Tree", speak_text: "Tree", icon_name: "Trees", sort_order: 14, is_active: true, created_at: "", variant_id: "R3", video_url: phonicsPublicUrl("/phonics/T/t4_tree.mp4"), audio_url: PHONICS_AUDIO_MAP.tr },
  { id: "s5_strawberry", blend: "Str", letter: "S", example_word: "Strawberry", speak_text: "Strawberry", icon_name: "Sparkles", sort_order: 15, is_active: true, created_at: "", variant_id: "R3", video_url: phonicsPublicUrl("/phonics/S/s5_strawberry.mp4"), audio_url: PHONICS_AUDIO_MAP.str },
];
