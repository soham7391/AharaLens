import type {Answer} from './answers';
import type {Language} from '../types/ayurveda';

export function wantsSavedScans(q:string) {
  const subject = /\b(?:scans?|scanned|reports?)\b|रिपोर्ट|अहवाल|स्कॅन|स्कैन/.test(q);
  const personal = /\b(?:my|saved|scanned|i scanned)\b|माझ|मेरी|मेरे|जतन|सहेज/.test(q);
  const shorthand = /^(?:please )?(?:compare (?:the )?(?:last |latest )?two|my history|तुलना|माझा इतिहास|मेरा इतिहास)$/.test(q);
  if (shorthand) return true;
  if (!subject) return false;
  const publicTopic = /\b(?:news|trends?|regulations?|fssai|industry|government|market|who|study)\b|बातम्या|समाचार|एफएसएसएआई/.test(q);
  if (publicTopic && !personal) return false;
  return /\b(?:latest|last|previous|recent|yesterday|saved|compare|history|scanned|older|past)\b|माझे अहवाल|मागील|आधीचे|कालचा|पिछल|purane|pichl|my reports|मेरी रिपोर्ट|तुलना|कल की|ताज़ा|इतिहास/.test(q);
}

export function agencyUpdate(q:string, language:Language):Answer | undefined {
  if (!/fssai|एफएसएसएआय|एफएसएसएआई|food safety and standards authority of india/i.test(q) ||
      !/latest|updates?|recent|trends?|new rules|news|advisories|what.s new|नवीन|अद्यतन|बातम्या|ताज़ा|ताजा|नए|अपडेट|ट्रेंड|नियम/i.test(q)) return;
  const text = {
    en:'FSSAI’s notices cover three recent themes. On 15 October 2026 it listed labelling and warning requirements for botanical ingredients and extracts, and temperature control for perishable foods. A 4 December order concerned the validity of notified food testing laboratories.\n\nThis snapshot was checked on 13 December 2026. Open the official list for newer notices and exact requirements.',
    hi:'FSSAI की 15 अक्टूबर 2026 की सूचनाओं में वनस्पति सामग्री और अर्क के लेबल व चेतावनियों तथा जल्दी खराब होने वाले खाद्य पदार्थों के तापमान पर ज़ोर था। 4 दिसंबर का आदेश अधिसूचित खाद्य परीक्षण प्रयोगशालाओं की वैधता पर था।\n\nयह जानकारी 13 दिसंबर 2026 को जाँची गई थी। नए आदेश और सही शर्तें आधिकारिक सूची में देखें।',
    mr:'FSSAI च्या 15 ऑक्टोबर 2026 च्या सूचनांमध्ये वनस्पतीजन्य घटक व अर्कांच्या लेबलवरील इशारे आणि नाशवंत पदार्थांचे तापमान नियंत्रित ठेवण्यावर भर होता. 4 डिसेंबरचा आदेश अधिसूचित अन्न तपासणी प्रयोगशाळांच्या वैधतेबद्दल होता.\n\nही माहिती 13 डिसेंबर 2026 रोजी तपासली. नवीन आदेश आणि नेमक्या अटींसाठी अधिकृत यादी पाहा.',
  };
  return {text:text[language],requiredSources:1,sources:[{name:'FSSAI · '+({en:'Advisories and orders',hi:'सूचनाएँ और आदेश',mr:'सूचना आणि आदेश'})[language],url:'https://fssai.gov.in/food-law/advisories'}]};
}

export function currentTopic(q:string) {
  return !wantsSavedScans(q.toLowerCase()) && !/\b(my|mine|our|profile|allergy|diagnosis|medicine|dose)\b|माझ|मेरी|मेरे|दवा|औषध/i.test(q) &&
    (!!agencyUpdate(q,'en') || /\b(latest|news|today|recent developments|current events|new regulations|updates)\b|बातम्या|समाचार|ताज़ा|ताजा|नवीनतम|आजच्या|आज की/i.test(q));
}
export function searchLink(value:string) {
  try {
    const u=new URL(value);
    return u.origin==='https://vertexaisearch.cloud.google.com' && !u.username && !u.password &&
      /^\/grounding-api-redirect\/[A-Za-z0-9_-]+$/.test(u.pathname) && !u.search && !u.hash;
  } catch { return false; }
}

export const asksResearch=(q:string)=>/\b(?:research|studies|study|evidence)\b|संशोधन|शोध|अध्ययन|रिसर्च/i.test(q);
