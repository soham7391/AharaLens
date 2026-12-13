import type { Language, NavSection, RecentScanSummary } from '../types/ayurveda';
import type { Answer } from './answers';

const help = {
  en: {
    home: 'Start a scan, reopen a recent report or check your monthly scan log. Which would you like help with?',
    scan: 'Take a clear photo of the ingredient panel. Check every extracted entry against the packet, correct mistakes and confirm the list to analyse it.',
    results: 'Check warnings first, then open an ingredient to see its label details and references. Ask me about a specific entry.',
    learn: 'Pick a concept to read or listen to a lesson. You can also ask me to explain a term like Rasa.',
    profile: 'Here you can edit allergies, diet and voice preferences. Save profile edits before asking me about them. Voice changes save automatically.',
  },
  hi: {
    home: 'यहाँ नया स्कैन करें, पुरानी रिपोर्ट खोलें या महीने के स्कैन देखें।',
    scan: 'सामग्री की साफ़ फोटो लें। हर नाम पैकेट से मिलाएँ, गलतियाँ सुधारें और सूची की पुष्टि करें।',
    results: 'पहले चेतावनियाँ पढ़ें। फिर किसी सामग्री पर टैप करके उसके स्रोत देखें।',
    learn: 'विषय चुनकर पढ़ें या सुनें। आप मुझसे रस जैसे शब्दों का अर्थ पूछ सकते हैं।',
    profile: 'एलर्जी और आहार में बदलाव सहेजें। आवाज़ की पसंद अपने आप सहेजी जाती है।',
  },
  mr: {
    home: 'इथे नवीन स्कॅन करा, जुना अहवाल उघडा किंवा महिन्याच्या नोंदी पाहा.',
    scan: 'घटकांचा स्पष्ट फोटो घ्या. नावं पाकिटाशी जुळवा, चुका दुरुस्त करा आणि यादी निश्चित करा.',
    results: 'आधी सूचना वाचा. मग घटकावर टॅप करून तपशील आणि संदर्भ पाहा.',
    learn: 'विषय निवडून वाचा किंवा ऐका. रस अशा संज्ञांचा अर्थ मला विचारू शकता.',
    profile: 'अ‍ॅलर्जी आणि आहारातील बदल जतन करा. आवाजाची निवड आपोआप जतन होते.',
  },
};

export function screenHelp(q: string, section: NavSection | undefined, language: Language): Answer | undefined {
  if (!section || !/^(?:help|help me|what (?:do|can|should) i do (?:here|next)|what am i looking at|(?:can you )?explain (?:this|the) (?:screen|page)|ye(?:h)? (?:page|screen) samjhao|yaha[n]? kya karu[n]?|यहाँ क्या करूँ|इथे काय करू|हे पान समजावून सांग)$/.test(q)) return;
  return {text: help[language][section]};
}

// Remember the most recent subject through small talk, never across a new subject.
export function conversationContext(turns: {answer: Answer}[]) {
  const focus = turns.slice(-4).reverse().find(t => !t.answer.keepContext)?.answer;
  return {followingSeason:focus?.seasonal, meal:focus?.meal, warm:focus?.warm, seenMeals:focus?.seenMeals, topic:focus?.topic, labelTopic:focus?.labelTopic, followingProfile:focus?.openProfile,
    previousReports: focus?.reports};
}

export function reportFollowUp(q: string, language: Language, ids: string[] | undefined, recent: RecentScanSummary[]): Answer | undefined {
  if (!ids?.length) return;
  const rows = ids.flatMap(id => recent.filter(r => r.id === id));
  const say = (en:string, hi:string, mr:string) => ({en,hi,mr})[language];
  const index = /^(?:open |show |show me )?(?:the )?(first|second|1st|2nd|pehla|dusra|पहली|दूसरी|पहिला|दुसरा)(?: one| report)?$/.exec(q);
  if (index) {
    const row = rows[/^(first|1st|pehla|पहली|पहिला)$/.test(index[1]) ? 0 : 1];
    return {personal:true, keepContext:true, reports:row ? [row.id] : [],
      text:row?.productName ?? say('No such report in that list.', 'सूची में यह रिपोर्ट नहीं है।', 'यादीत हा अहवाल नाही.')};
  }
  if (!/which (?:one )?(?:had|has)|compare (?:them|these|both)|kisme zyada|किसमें ज़्यादा|कोणत्या.*जास्त/.test(q)) return;
  if (rows.length !== 2) return {text:say('Ask me to compare the last two scans.', 'तुलना के लिए दो रिपोर्ट चुनें।', 'तुलनेसाठी दोन अहवाल निवडा.'), suggestions:[say('Compare last two','तुलना','तुलना')]};
  const detail = rows.map(r => r.productName + ' · ' + r.ingredientCount + say(' entries, ', ' सामग्री, ', ' घटक, ') + r.alertCount + say(' alerts',' सूचनाएँ',' सूचना')).join('\n');
  const note = say('These totals include all alerts. They cannot tell us how many allergens were present or which product is safer.',
    'ये सभी चेतावनियों के कुल आँकड़े हैं। इनसे एलर्जी वाले घटकों की संख्या या सुरक्षा तय नहीं होती।',
    'ही सर्व सूचनांची संख्या आहे. यावरून अ‍ॅलर्जीचे घटक किती आहेत किंवा काय अधिक सुरक्षित आहे हे ठरत नाही.');
  return {personal:true, reports:ids, text:detail + '\n' + note};
}

export function normalizeConversation(q:string) {
  if (/^(?:ok|okay|thanks|thank you|dhanyavad|धन्यवाद|ठीक है|ठीक आहे)$/.test(q)) return 'thanks';
  if (/^(?:please tell me more|tell me more please|explain it|explain that|अजून सांग|थोड़ा और बताओ|थोडं अजून सांग)$/.test(q)) return 'tell me more';
  return q.replace(/\b(?:isme|ismein|is mein)\b/g,'in this packet')
    .replace(/\b(?:hai kya|hai ki nahi)\b/g,'is there')
    .replace(/\b(?:kha sakta|kha sakti|kha sakte)\b/g,'can i eat')
    .replace(/\b(?:is it okay for me|mere liye (?:ye |yeh )?(?:theek|thik|sahi) hai)\b/g,'is it safe')
    .replace(/\b(?:meri|mera|mere|apna|apni) (profile|allergies|diet|prakriti|report)\b/g,'my $1')
    .replace(/\b(?:pichle|aakhri) (?:do|2) (?:reports?|scans?)\b/g,'last two reports')
    .replace(/\b(?:iski|uski|iska|uska) (?:history|itihas)\b/g,'its history')
    .replace(/\b(?:aur batao|aur bataiye|thoda aur samjhao)\b/g,'tell me more')
    .replace(/\b(?:kya likha hai|kahan likha hai|kidhar likha hai)\b/g,'where does it say');
}

// Keep the original subject even through several short follow-ups.
export function followUpHistory(question:string, history:string[]) {
  const q=normalizeConversation(question.toLowerCase().trim().replace(/[?.!।]+$/u,'').trim());
  const continuation=/^(?:(?:please|can you|could you) )?(?:tell me more(?: about (?:it|that))?|more|why|how so|go on|continue|explain (?:it|that|more|further|again)(?: in simple (?:words|terms))?|simplify (?:it|that)|give (?:me )?(?:an example|examples)|what about it|how does (?:it|that) work|how much time|for (?:\d+|two|four)(?: people| servings)?|और बताओ|क्यों|उदाहरण दो|आसान भाषा में समझाओ|आणखी सांग|अजून सांग|का|उदाहरण दे|सोप्या भाषेत सांग|kyu|kyun|simple mein samjhao)(?: please)?$/u;
  const reference=/^(?:what if |can i (?:use|replace|make|substitute) |without |how (?:long|much) (?:does|is|will) (?:it|that) |(?:why|how|when|where) (?:is|does|did|can|would) (?:it|that) |इसके |इसका |त्याचे |त्याचा |त्याबद्दल )/u;
  return continuation.test(q) || reference.test(q) ? history.slice(-2) : [];
}

export function nextHistory(history:string[],question:string,answer:Answer) {
  if(answer.via!=='generated' || answer.searchPanel || question.length>300) return answer.keepContext ? history : [];
  const previous=followUpHistory(question,history);
  return [...previous.slice(0,1),question];
}
