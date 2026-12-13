import type { Answer, Context } from './answers';
import { marathiLessons } from '../data/learnNarration.ts';

export function isAyurvedaTopic(text: string) {
  return /^(?:ayurveda?|ayurvedic medicine|आयुर्वेद|आयुर्वेदाबद्दल|आयुर्वेदाविषयी)$/.test(text);
}

export function asksAboutAyurveda(question: string, ctx: Context) {
  // A standalone topic chip after an ingredient asks for that ingredient's classical reading.
  if (isAyurvedaTopic(question)) return !ctx.topic && !ctx.labelTopic;
  const subject = question
    .replace(/^(?:(?:please|can you|could you|would you|मुझे|मला) )+/, '')
    .replace(/^(?:what (?:do you know about|is|exactly is)|what's|tell me (?:more )?about|explain|describe|introduce me to|give me (?:a|an) (?:brief )?(?:introduction to|overview of)|how does) /, '')
    .replace(/ (?:please|work|in simple (?:words|terms)|for beginners|basics|kya hai|ke baare mein batao|क्या है|के बारे में बताओ|म्हणजे काय|काय आहे|सांग|माहिती द्या|तुला काय माहिती आहे)$/, '');
  return isAyurvedaTopic(subject);
}

export function ayurvedaOverview(ctx: Context): Answer {
  const text = {
    en: 'Ayurveda is a traditional system of medicine from India. It looks at food, daily routines, exercise and preparations made from plants and other materials.\n\nThink of a lemon. Its sour taste is an example of Rasa, the Ayurvedic term for taste. Describing a food this way doesn’t establish a medical benefit. AharaLens shows traditional descriptions and modern research separately.',
    hi: 'आयुर्वेद भारत की पारंपरिक चिकित्सा पद्धति है। इसमें आहार, दिनचर्या, व्यायाम और पौधों व अन्य पदार्थों से बनी औषधियों पर ध्यान दिया जाता है।\n\nनींबू का खट्टापन याद कीजिए। आयुर्वेद में स्वाद को रस कहते हैं। स्वाद का वर्णन किसी चिकित्सीय लाभ का प्रमाण नहीं है। यहाँ पारंपरिक विवरण और आधुनिक शोध अलग दिखाए जाते हैं।',
    mr: 'आयुर्वेद ही भारतातील पारंपरिक वैद्यक पद्धती आहे. यात आहार, दिनचर्या, व्यायाम आणि वनस्पती व इतर पदार्थांपासून बनवलेल्या औषधांचा विचार केला जातो.\n\nलिंबाची आंबट चव आठवा. आयुर्वेदात चवीला रस म्हणतात. चवीच्या वर्णनावरून वैद्यकीय फायदा सिद्ध होत नाही. इथे पारंपरिक वर्णन आणि आधुनिक संशोधन वेगवेगळं दाखवलं जातं.',
  };
  return {
    text: text[ctx.language],
    sources: [{name:'NCCIH · Ayurvedic Medicine',url:'https://www.nccih.nih.gov/health/ayurvedic-medicine-in-depth'}],
    suggestions: ctx.concepts.filter(c => ['rasa','guna','dinacharya'].includes(c.id))
      .map(c => ctx.language === 'mr' ? marathiLessons[c.id][0] : ctx.language === 'hi' ? c.termHi : c.term),
  };
}
