import type { AgeBand, PrakritiSelfReported } from '../types/ayurveda';

export const ALLERGY_OPTIONS = [
  { id: 'dairy', en: 'Dairy / Milk', hi: 'डेयरी / दूध' },
  { id: 'gluten', en: 'Gluten / Wheat / Barley', hi: 'ग्लूटेन / गेहूँ / जौ' },
  { id: 'peanuts', en: 'Peanuts', hi: 'मूंगफली' },
  { id: 'tree_nuts', en: 'Tree Nuts', hi: 'ट्री नट्स (बादाम आदि)' },
  { id: 'soy', en: 'Soy', hi: 'सोया' },
  { id: 'egg', en: 'Egg', hi: 'अंडा' },
  { id: 'fish', en: 'Fish', hi: 'मछली' },
  { id: 'shellfish', en: 'Shellfish', hi: 'शेलफिश' },
  { id: 'sesame', en: 'Sesame', hi: 'तिल' },
  { id: 'mustard', en: 'Mustard', hi: 'सरसों / राई' },
  { id: 'sulfites', en: 'Sulfites', hi: 'सल्फाइट्स' },
] as const;

export const DIETARY_OPTIONS = [
  { id: 'vegetarian', en: 'Vegetarian', hi: 'शाकाहारी' },
  { id: 'vegan', en: 'Vegan', hi: 'वीगन (पूर्ण पादप-आधारित)' },
  { id: 'jain', en: 'Jain Dietary Practice', hi: 'जैन आहार' },
  { id: 'no_added_sugar', en: 'Avoid Added Sugar', hi: 'अतिरिक्त चीनी से बचें' },
  { id: 'low_sodium', en: 'Mindful of Sodium / Salt', hi: 'कम नमक / सोडियम' },
  { id: 'caffeine_free', en: 'Caffeine-Free', hi: 'कैफीन-मुक्त' },
] as const;

export const AGE_BAND_OPTIONS: Array<{ id: AgeBand; en: string; hi: string }> = [
  { id: 'prefer_not_to_say', en: 'Prefer not to say', hi: 'बताना नहीं चाहते' },
  { id: 'under_18', en: 'Under 18 (Minor)', hi: '18 वर्ष से कम' },
  { id: '18_30', en: '18–30 years', hi: '18–30 वर्ष' },
  { id: '31_45', en: '31–45 years', hi: '31–45 वर्ष' },
  { id: '46_60', en: '46–60 years', hi: '46–60 वर्ष' },
  { id: '60_plus', en: '60+ years', hi: '60+ वर्ष' },
];

export const PRAKRITI_OPTIONS: Array<{ id: PrakritiSelfReported; en: string; hi: string }> = [
  { id: 'unknown', en: 'Not assessed / Unknown', hi: 'आकलित नहीं / अज्ञात' },
  { id: 'vata', en: 'Vata', hi: 'वात' },
  { id: 'pitta', en: 'Pitta', hi: 'पित्त' },
  { id: 'kapha', en: 'Kapha', hi: 'कफ' },
  { id: 'vata_pitta', en: 'Vata-Pitta', hi: 'वात-पित्त' },
  { id: 'pitta_kapha', en: 'Pitta-Kapha', hi: 'पित्त-कफ' },
  { id: 'vata_kapha', en: 'Vata-Kapha', hi: 'वात-कफ' },
  { id: 'tridoshic', en: 'Tridoshic', hi: 'त्रिदोषज' },
];

export const CITY_QUICK_PICKS = [
  'Mumbai, Maharashtra, India',
  'Delhi, India',
  'Bengaluru, India',
  'Pune, India',
  'Jaipur, India',
] as const;
