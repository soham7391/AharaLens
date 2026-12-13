import { ALLERGY_OPTIONS, DIETARY_OPTIONS, PRAKRITI_OPTIONS } from '../data/profileOptions.ts';
import type { Language, UserProfile } from '../types/ayurveda';
import type { Answer } from './answers';

export function profileAnswer(q: string, language: Language, profile?: UserProfile | null, following = false): Answer | undefined {
  const overview = /\bprofile\b|प्रोफाइल|प्रोफ़ाइल|प्रोफाईल|what do you know about me|my preferences|my details|tell me about myself/.test(q);
  const allergy = /allerg|एलर्जी|अ‍?ॅलर्जी/.test(q);
  const diet = /diet|food preferences|आहार|डाइट/.test(q);
  const prakriti = /prakr(?:i|u)ti|प्रकृती|प्रकृति/.test(q);
  const personal = /\b(my|meri|mera|mere|saved|registered)\b|माझ|मेर|am i allergic to$/.test(q);
  const more = following && /^(tell me more|more|what else|और बताओ|आणखी सांग)$/.test(q);
  // Keep food-specific safety checks in the report flow.
  if (/can i (eat|have|drink)|safe to|contains?|this (food|product|packet|report)|खाऊ शक|खा सक/.test(q)) return;
  if (!overview && !more && !((personal || following) && (allergy || diet || prakriti))) return;

  const say = (en: string, hi: string, mr: string) => ({en,hi,mr})[language];
  if (!profile) return { text: say('Sign in to see your saved profile.', 'अपनी प्रोफ़ाइल देखने के लिए साइन इन करें.', 'तुमचं प्रोफाइल पाहण्यासाठी साइन इन करा.') };
  const empty = say('Not recorded', 'दर्ज नहीं है', 'नोंद नाही');
  const labels = (ids: string[], options: ReadonlyArray<{id:string} & Record<Language,string>>) =>
    ids.map(id => options.find(option => option.id === id)?.[language] ?? id);
  const allergies = [...labels(profile.declaredAllergies, ALLERGY_OPTIONS), ...profile.customAllergies];
  const diets = labels(profile.dietaryPreferences, DIETARY_OPTIONS);
  const type = PRAKRITI_OPTIONS.find(o => o.id === profile.previouslyAssessedPrakriti)?.[language];
  const questions = [say('My allergies','मेरी एलर्जी','माझी अ‍ॅलर्जी'), say('My diet','मेरा आहार','माझा आहार'), say('My Prakriti','मेरी प्रकृति','माझी प्रकृती')];
  const rows = [
    questions[0] + ' · ' + (allergies.join(', ') || empty),
    questions[1] + ' · ' + (diets.join(', ') || empty),
    questions[2] + ' · ' + (type || empty),
  ];
  const explanations = [
    say('I check scans against the allergies you saved. An empty list only means none were recorded. Always check the packet.',
      'स्कैन में आपकी दर्ज एलर्जी से मिलान होता है। खाली सूची का अर्थ है कि कोई एलर्जी दर्ज नहीं है। पैकेट भी जाँचें।',
      'स्कॅन करताना नोंदवलेल्या अ‍ॅलर्जी तपासल्या जातात. रिकामी यादी म्हणजे नोंद नाही. पाकीटही तपासा.'),
    say('These preferences help flag ingredients in your scans. You can change them in Profile.',
      'इन पसंदों के आधार पर स्कैन में सामग्री की जाँच होती है। आप इन्हें प्रोफ़ाइल में बदल सकते हैं।',
      'या निवडीनुसार स्कॅनमधले घटक तपासले जातात. तुम्ही प्रोफाइलमध्ये निवड बदलू शकता.'),
    say('This is the constitution you entered in Profile. The practice questionnaire does not change this entry.',
      'यह आपके द्वारा दर्ज की गई प्रकृति है। अभ्यास प्रश्नावली से यह अपने आप नहीं बदलती।',
      'ही तुम्ही नोंदवलेली प्रकृती आहे. सराव प्रश्नावलीमुळे ही नोंद बदलत नाही.'),
  ];
  const selected = [allergy, diet, prakriti];
  const specific = selected.some(Boolean);
  const text = specific || more
    ? rows.flatMap((row,i) => selected[i] || more ? [row, explanations[i]] : [])
    : [say('Here’s what you’ve saved, ', 'आपकी सहेजी गई जानकारी, ', 'तुमची जतन केलेली माहिती, ') + profile.displayName,
       ...rows, say('Choose a topic below to see how it’s used.', 'नीचे चुनें और जानें कि इसका उपयोग कैसे होता है।', 'ही माहिती कशी वापरली जाते ते जाणून घेण्यासाठी खाली निवडा.')];
  return { text: text.join('\n\n'), personal: true, openProfile: true, suggestions: questions.filter((_,i) => !selected[i]) };
}
