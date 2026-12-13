import type { AgeBand, PrakritiSelfReported } from '../types/ayurveda';

export const ALLERGY_OPTIONS = [
  { id: 'dairy', en: 'Dairy / Milk', mr: 'दूध आणि दुग्धजन्य पदार्थ', hi: 'डेयरी / दूध' },
  { id: 'gluten', en: 'Gluten / Wheat / Barley', mr: 'ग्लूटेन, गहू, जव', hi: 'ग्लूटेन / गेहूँ / जौ' },
  { id: 'peanuts', en: 'Peanuts', mr: 'शेंगदाणे', hi: 'मूंगफली' },
  { id: 'tree_nuts', en: 'Tree Nuts', mr: 'बदाम व इतर सुकामेवा', hi: 'ट्री नट्स (बादाम आदि)' },
  { id: 'soy', en: 'Soy', mr: 'सोया', hi: 'सोया' },
  { id: 'egg', en: 'Egg', mr: 'अंडी', hi: 'अंडा' },
  { id: 'fish', en: 'Fish', mr: 'मासे', hi: 'मछली' },
  { id: 'shellfish', en: 'Shellfish', mr: 'कवचधारी जलचर', hi: 'शेलफिश' },
  { id: 'sesame', en: 'Sesame', mr: 'तीळ', hi: 'तिल' },
  { id: 'mustard', en: 'Mustard', mr: 'मोहरी', hi: 'सरसों / राई' },
  { id: 'sulfites', en: 'Sulfites', mr: 'सल्फाइट्स', hi: 'सल्फाइट्स' },
] as const;

export const DIETARY_OPTIONS = [
  { id: 'vegetarian', en: 'Vegetarian', mr: 'शाकाहारी', hi: 'शाकाहारी' },
  { id: 'vegan', en: 'Vegan', mr: 'पूर्ण वनस्पतीजन्य', hi: 'वीगन (पूर्ण पादप-आधारित)' },
  { id: 'jain', en: 'Jain Dietary Practice', mr: 'जैन आहार', hi: 'जैन आहार' },
  { id: 'no_added_sugar', en: 'Avoid Added Sugar', mr: 'अतिरिक्त साखर टाळा', hi: 'अतिरिक्त चीनी से बचें' },
  { id: 'low_sodium', en: 'Mindful of Sodium / Salt', mr: 'मीठ कमी', hi: 'कम नमक / सोडियम' },
  { id: 'caffeine_free', en: 'Caffeine-Free', mr: 'कॅफीनमुक्त', hi: 'कैफीन-मुक्त' },
] as const;

export const AGE_BAND_OPTIONS: Array<{ id: AgeBand; en: string; hi: string; mr: string }> = [
  { id: 'prefer_not_to_say', en: 'Prefer not to say', mr: 'सांगायचं नाही', hi: 'बताना नहीं चाहते' },
  { id: 'under_18', en: 'Under 18 (Minor)', mr: '१८ वर्षांखालील', hi: '18 वर्ष से कम' },
  { id: '18_30', en: '18–30 years', mr: '१८ ते ३० वर्षे', hi: '18–30 वर्ष' },
  { id: '31_45', en: '31–45 years', mr: '३१ ते ४५ वर्षे', hi: '31–45 वर्ष' },
  { id: '46_60', en: '46–60 years', mr: '४६ ते ६० वर्षे', hi: '46–60 वर्ष' },
  { id: '60_plus', en: '60+ years', mr: '६० पेक्षा जास्त', hi: '60+ वर्ष' },
];

export const PRAKRITI_OPTIONS: Array<{ id: PrakritiSelfReported; en: string; hi: string; mr: string }> = [
  { id: 'unknown', en: 'Not assessed / Unknown', mr: 'माहित नाही', hi: 'आकलित नहीं / अज्ञात' },
  { id: 'vata', en: 'Vata', mr: 'वात', hi: 'वात' },
  { id: 'pitta', en: 'Pitta', mr: 'पित्त', hi: 'पित्त' },
  { id: 'kapha', en: 'Kapha', mr: 'कफ', hi: 'कफ' },
  { id: 'vata_pitta', en: 'Vata-Pitta', mr: 'वात-पित्त', hi: 'वात-पित्त' },
  { id: 'pitta_kapha', en: 'Pitta-Kapha', mr: 'पित्त-कफ', hi: 'पित्त-कफ' },
  { id: 'vata_kapha', en: 'Vata-Kapha', mr: 'वात-कफ', hi: 'वात-कफ' },
  { id: 'tridoshic', en: 'Tridoshic', mr: 'त्रिदोषज', hi: 'त्रिदोषज' },
];

export const CITY_QUICK_PICKS = [
  'Mumbai, Maharashtra, India',
  'Delhi, India',
  'Bengaluru, India',
  'Pune, India',
  'Jaipur, India',
] as const;
