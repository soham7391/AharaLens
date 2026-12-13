import { agencyUpdate, wantsSavedScans } from './routing.ts';
import { seasonalAnswer, type DishId } from './seasonal.ts';
import { asksAboutAyurveda, ayurvedaOverview } from './ayurvedaOverview.ts';
import { reportSummary, requestsSummary } from './reportSummary.ts';
import { normalizeConversation, reportFollowUp, screenHelp } from './conversation.ts';
import { spellingSuggestion } from './spelling.ts';
import { profileAnswer } from './profileAnswer.ts';
import { labelLookup } from './labelLookup.ts';
import { alertMr, seasonMr } from '../i18n/reportMr.ts';
import { marathiLessons } from '../data/learnNarration.ts';
import { identifyIngredient, identifyIngredients } from '../../server/services/ingredientIdentificationService.ts';
import { evaluateSafetyAlerts } from '../../server/services/safetyService.ts';
import { matchesStudyForm, studyScope, researchFor, singleFoodId } from '../data/ingredientResearch.ts';
import { readingFor, nighantuUrl } from '../data/classicalReadings.ts';
import { explainLabel } from '../data/labelExplanations.ts';
import type { SeasonalContext, NavSection, AyurvedicConcept, Language, RecentScanSummary, ScanAnalysisReport, UserProfile } from '../types/ayurveda.ts';

export interface Answer {
  searchPanel?: string;
  text: string;
  sources?: { name: string; url: string }[];
  reports?: string[];
  suggestions?: string[];
  recipe?: string;
  steps?: boolean;
  topic?: string;
  labelTopic?: string;
  current?: boolean;
  seasonal?: boolean;
  meal?: 'breakfast'|'main';
  warm?: boolean;
  seenMeals?: DishId[];
  requiredSources?: number;
  dishIds?: DishId[];
  personal?: boolean;
  unmatched?: boolean;
  via?: 'Gemini' | 'local' | 'generated';
  keepContext?: boolean;
  openProfile?: boolean;
}
export type Context = {
  language: Language;
  report: ScanAnalysisReport | null;
  recent: RecentScanSummary[];
  concepts: AyurvedicConcept[];
  signedIn: boolean;
  section?: NavSection;
  seasonalContext?: SeasonalContext | null;
  followingSeason?: boolean;
  meal?: Answer['meal'];
  warm?: boolean;
  seenMeals?: DishId[];
  previousReports?: string[];
  profile?: UserProfile | null;
  followingProfile?: boolean;
  topic?: string;
  labelTopic?: string;
};

const foods: [RegExp, string][] = [
  [/\bbeet(?: ?roots?|s)?\b|चुकंदर|बीट(?:रूट)?/, 'beetroot'],
  [/हळद|हळदी|हल्दी|\b(?:turmeric|haldi)\b/, 'turmeric'],
  [/आलं|आले|आल्य|अदरक|\b(?:ginger|adrak)\b/, 'ginger'],
  [/तुळस|तुळशी|तुलसी|\btulsi\b/, 'tulsi'],
  [/जिरं|जिरे|जिऱ्या|जीरा|\b(?:jeera|cumin)\b/, 'cumin'],
  [/बदाम|बादाम|\balmonds?\b/, 'almond'],
  [/वेलची|इलायची|\bcardamom\b/, 'green cardamom'],
  [/दालचिनी|दालचीनी|\bcinnamon\b/, 'cinnamon'],
  [/मिरी|काली मिर्च|\bblack pepper\b/, 'black pepper'],
  [/तीळ|तिळ|तिल|\bsesame\b/, 'sesame'],
];

export const recipes = [
  { match: /\bpoha\b|पोहे|पोहा/, name: 'Poha', hi: 'पोहा', list: 'Flattened rice, onion, peanuts, mustard seeds, turmeric, curry leaves, lemon, oil, salt' },
  { match: /\bkhichdi\b|खिचड़ी/, name: 'Khichdi', hi: 'खिचड़ी', list: 'Rice, yellow moong dal, cumin, turmeric, ghee, salt, water' },
  { match: /\bupma\b|उपमा/, name: 'Upma', hi: 'उपमा', list: 'Semolina, onion, mustard seeds, curry leaves, oil, salt, water' },
];

export function checkRecipe(list: string, language: Language, profile: UserProfile | null): Answer {
  const hi = language === 'hi';
  const entries = list.split(/[,\n]/).map(s => s.trim()).filter(Boolean);
  const ingredients = identifyIngredients(entries);
  const alerts = profile ? evaluateSafetyAlerts(ingredients, profile) : [];
  const unknown = ingredients.filter(i => i.category === 'unrecognized').map(i => i.rawInput);
  const flags = alerts.filter(a => !a.id.startsWith('unknown_ingredient_'));
  const intro = !profile ? (language === 'mr' ? 'प्रोफाइलनुसार तपासण्यासाठी साइन इन करा.' : hi ? 'अपनी एलर्जी जाँचने के लिए साइन इन करें।' : 'Sign in for profile checks.')
    : flags.length ? flags.map(a => language === 'mr' ? alertMr(a).detail : hi ? a.detailHi : a.detail).join('\n')
    : (language === 'mr' ? 'प्रोफाइलशी थेट जुळणारी नोंद सापडली नाही.' : hi ? 'प्रोफ़ाइल से कोई सीधा मिलान नहीं मिला।' : 'No direct profile matches found.');
  return {
    text: [entries.join(' · '), intro, unknown.length && (language === 'mr' ? 'न ओळखलेले घटक — ' : hi ? 'पहचान बाकी है — ' : 'Unrecognised entries — ') + unknown.join(', '),
      language === 'mr' ? 'यावरून सुरक्षितता ठरत नाही. सर्व घटक आणि एकाच यंत्रावर बनणारे पदार्थ तपासा.' : hi ? 'यह सुरक्षा की गारंटी नहीं है। सभी सामग्री और साथ में इस्तेमाल किए गए बर्तन जाँचें।'
        : 'This cannot establish safety. Check all ingredients and shared equipment.'].filter(Boolean).join('\n\n'),
    personal: true, suggestions: entries.slice(0, 12),
  };
}

export function answerQuestion(message: string, ctx: Context): Answer {
  const { report, recent, concepts, language, signedIn } = ctx;
  const hi = language === 'hi';
  const input = message.trim().toLowerCase().replace(/[?.!।]+$/, '').replace(/’/g, "'").replace(/\s+/g, ' ');
  const q = normalizeConversation(input);
  if (asksAboutAyurveda(input,ctx)) return ayurvedaOverview(ctx);
  const guide = screenHelp(input, ctx.section, language);
  if (guide) return ctx.section === 'results' && report ? reportSummary(report, language) : guide;
  if (q === 'thanks') return {keepContext:true, text:language === 'mr' ? 'आणखी काय जाणून घ्यायचं आहे?' : hi ? 'और क्या जानना चाहेंगे?' : 'What else would you like to know?'};
  const missing = { text: language === 'mr' ? 'आधी अहवाल उघडा किंवा नमुना स्कॅन करा.' : hi ? 'पहले कोई रिपोर्ट खोलें या नमूना स्कैन चुनें।' : 'Open a report or try a sample scan first.',
    suggestions: signedIn ? [language === 'mr' ? 'माझे अहवाल' : hi ? 'मेरी रिपोर्ट' : 'My reports'] : [] };
  const alerts = report?.alerts ?? [];
  if (/diagnos|prescri|dosage|medicin|cure|treat my|दवा|इलाज|खुराक|औषध|उपचार|निदान|dose\b/.test(q)) {
    return { text: language === 'mr' ? 'मी अन्नाचे घटक आणि संदर्भ समजावू शकते. निदान, उपचार किंवा औषधासाठी डॉक्टरांना विचारा.' : hi ? 'मैं खाने के लेबल समझा सकती हूँ। निदान या इलाज के लिए योग्य चिकित्सक से बात करें।'
      : 'I can explain food labels and sources. Please ask a qualified clinician about diagnosis, treatment or dosing.' };
  }
  const update = agencyUpdate(input,language);
  if (update) return update;
  const seasonal = seasonalAnswer(input,ctx);
  if (seasonal) return seasonal;
  const comparison = signedIn && reportFollowUp(q,language,ctx.previousReports,recent);
  if (comparison) return comparison;
  const correction = spellingSuggestion(input);
  if (correction) {
    const {word, choices, confident} = correction;
    const best = choices[0];
    const informational = /^(?:(?:can you |could you |please )?(?:tell me (?:more )?about |what is |explain |information about ))?[\p{L}\p{M}]+$/u.test(q);
    if (informational && confident && foods.some(([pattern]) => pattern.test(best.term))) {
      const answer = answerQuestion(best.question, ctx);
      const note = language === 'mr' ? 'मी हा शब्द असा वाचला' : hi ? 'मैंने यह शब्द ऐसे पढ़ा' : 'I read';
      return {...answer, text: note + ' “' + word + '” → “' + best.term + '”.\n\n' + answer.text};
    }
    return {
      text: language === 'mr' ? 'तुम्हाला असं विचारायचं होतं का?' : hi ? 'क्या आप यह पूछना चाहते थे?' : 'Did you mean this? Select the corrected question or type it again.',
      keepContext:true, suggestions: choices.map(c => c.question), topic: ctx.topic, labelTopic: ctx.labelTopic,
    };
  }
  if (/^(?:tell me more|more|what about it|और बताओ|आणखी सांग)$/.test(q) && !ctx.topic && !ctx.followingProfile && !ctx.labelTopic) {
    return {text: language === 'mr' ? 'कशाबद्दल अधिक जाणून घ्यायचं आहे?' : hi ? 'किस बारे में और जानना चाहेंगे?' : 'Which topic would you like to explore?',
      suggestions: [language === 'mr' ? 'हळद' : hi ? 'हल्दी' : 'Turmeric', ...(report ? [language === 'mr' ? 'माझा अहवाल' : hi ? 'रिपोर्ट समझाओ' : 'Explain this report'] : []),
        ...(signedIn ? [language === 'mr' ? 'माझं प्रोफाइल' : hi ? 'मेरी प्रोफ़ाइल' : 'My profile'] : [])]};
  }
  const history = /\bhistory\b|इतिहास|इतिहासाबद्दल|itihas|itihaas/.test(q);
  const savedHistory = history && (
    /\b(?:scans?|reports?|scanned|scanning)\b|स्कॅन|स्कैन|रिपोर्ट|अहवाल/.test(q) ||
    /^(?:(?:please |can you )?(?:show |open |view |check |get |show me )?)?(?:my )?history(?: please)?$|^(?:मेरा |माझा )?इतिहास$/.test(q)
  );
  const historical = !savedHistory && (history || /\b(?:origins?|historical)\b|where did .* come from|उगम|उत्पत्ति/.test(q));
  if (historical) {
    const named = foods.filter(([pattern]) => pattern.test(q));
    const topic = named.length === 1 ? named[0][1]
      : !named.length && /\b(?:its|it|that|this)\b|त्याचा|तिचा|इसका|उसका|^(?:and )?(?:the )?history$/.test(q) ? ctx.topic : undefined;
    if (topic === 'turmeric') return {
      topic,
      text: language === 'mr'
        ? 'भारतात वैदिक काळात हळद स्वयंपाकात आणि धार्मिक विधींमध्ये वापरली जात असे. संस्कृतमध्ये तिचं एक नाव हरिद्रा आहे. तेराव्या शतकात प्रवासी मार्को पोलोने हळदीची तुलना केशराशी केली.'
        : hi ? 'भारत में वैदिक काल में हल्दी का इस्तेमाल खाने और धार्मिक अनुष्ठानों में होता था। संस्कृत में इसका एक नाम हरिद्रा है। तेरहवीं सदी में यात्री मार्को पोलो ने हल्दी की तुलना केसर से की।'
        : 'In Vedic India, people used turmeric in cooking and religious ceremonies. One Sanskrit name for it is Haridra. Centuries later, in the 1200s, the traveller Marco Polo compared turmeric to saffron.',
      sources: [{name:'Turmeric, the Golden Spice · NCBI Bookshelf', url:'https://www.ncbi.nlm.nih.gov/books/NBK92752/?report=printable'}],
      suggestions: language === 'mr' ? ['संशोधन','आयुर्वेद'] : hi ? ['शोध','आयुर्वेद'] : ['Research','Ayurveda'],
    };
    const reading = topic && readingFor(singleFoodId(identifyIngredient(topic)) ?? null);
    const unavailable = language === 'mr' ? 'या विषयाचा सविस्तर इतिहास माझ्याकडे नाही.' : hi ? 'मेरे पास इसका पूरा इतिहास नहीं है।' : 'I don’t have a sourced history for that topic yet.';
    if (reading) return {topic, text: unavailable + ' ' + (language === 'mr' ? 'भावप्रकाश निघंटूमधील नोंद — ' : hi ? 'भावप्रकाश निघंटु का विवरण — ' : 'Here’s how the Bhavaprakasha Nighantu describes it. ') + reading[language],
      sources: [{name:'Bhavaprakasha ' + reading.location, url:nighantuUrl}]};
    return {text: unavailable, suggestions: [language === 'mr' ? 'हळदीचा इतिहास' : hi ? 'हल्दी का इतिहास' : 'History of turmeric']};
  }
  const saved = profileAnswer(q, language, ctx.signedIn ? ctx.profile : null, ctx.followingProfile);
  if (saved) return saved;
  if (/^what about /.test(q) && foods.some(([pattern]) => pattern.test(q)) && ctx.topic && report && !ctx.labelTopic && !/packet|report|label|research|evidence|sources?|history|ayurveda/.test(q)) {
    const name = q.slice('what about '.length);
    return {keepContext:true, text: language === 'mr' ? 'घटकाची माहिती हवी आहे की पाकिटात तो आहे का ते तपासायचं आहे?' : hi ? 'सामग्री समझनी है या पैकेट में ढूँढनी है?' : 'Do you want to learn about the ingredient or check your packet?',
      suggestions:['Tell me about ' + name, 'Does this contain ' + name + '?']};
  }
  const label = labelLookup(q, language, report, ctx.labelTopic);
  if (label) return label;
  if (/safe\b|can i (eat|have|drink)|allerg|warnings?|flag(?:ged)?\b|risk|should i avoid|okay to eat|ok to eat|why (?:is|was) (?:it|this|that) (?:a problem|bad|risky)|kha sak|खाऊ शक|खाता ये|चालेल का|धोका|सूचना|इशारा|अ‍?ॅलर्जी|एलर्जी|सुरक्षित|चेतावनी|खा सक/.test(q)) {
    if (!report) return missing;
    return { personal: true, current: true, text: [report.productName,
      ...alerts.map(a => (language === 'mr' ? alertMr(a).detail : hi ? a.detailHi : a.detail) + (a.labelLine ? '\n“' + a.labelLine + '”' : '')),
      !alerts.length && (language === 'mr' ? 'या अहवालात सूचना नाहीत.' : hi ? 'इस रिपोर्ट में कोई चेतावनी नहीं मिली।' : 'This report recorded no alerts.'),
      language === 'mr' ? 'हा पदार्थ सुरक्षित आहे याची खात्री मी देऊ शकत नाही. अ‍ॅलर्जी आणि इतर पदार्थांशी संपर्काच्या सूचना पाकिटावर तपासा.' : hi ? 'यह सुरक्षा की गारंटी नहीं है। असली पैकेट पर एलर्जी की जानकारी जाँचें।'
        : 'I cannot confirm that this is safe to eat. Check the allergen declaration and shared-facility warnings on the actual packet.'].filter(Boolean).join('\n\n') };
  }
  if (requestsSummary(q)) return report ? reportSummary(report, language) : missing;
  const shortFind = signedIn && /^find [\p{L}\d-]+$/u.test(q);
  if (savedHistory || wantsSavedScans(q) || shortFind) {
    if (!signedIn) return { text: language === 'mr' ? 'जतन केलेले अहवाल पाहण्यासाठी साइन इन करा.' : hi ? 'पुरानी रिपोर्ट देखने के लिए साइन इन करें।' : 'Sign in to see your saved reports.' };
    const compare = /compare|तुलना/.test(q);
    const yesterday = /yesterday|कालचा|कल की/.test(q);
    const week = /last week|मागील आठवड|पिछले हफ्ते/.test(q);
    const now = new Date();
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (week ? (now.getDay()+6)%7 : 0));
    const start = new Date(end);
    start.setDate(start.getDate() - (week ? 7 : 1));
    const words = q.split(/[^\p{L}\p{M}\d]+/u).filter(w => w.length >= 3 && !/^(the|last|show|scan|report|from|my|and|with|week|yesterday|compare|two|latest|previous|मेरी|रिपोर्ट|पिछले|तुलना)$/.test(w));
    const dated = recent.filter(s => (!yesterday && !week) || (new Date(s.createdAt) >= start && new Date(s.createdAt) < end));
    const named = dated.filter(s => words.some(w => s.productName.toLowerCase().includes(w)));
    const searching = !savedHistory && /find |show me |search |last week|yesterday/.test(q) && !/latest|previous|my reports|last scan/.test(q);
    const lookup = words.filter(w => !['find','search','for','scanned','packet','reports','scans','please','your','products'].includes(w));
    const rows = (searching && lookup.length ? dated.filter(r => lookup.some(w => r.productName.toLowerCase().includes(w)))
      : named.length ? named : dated).slice(0, compare ? 2 : /latest|ताज़ा/.test(q) ? 1 : 25);
    return { personal: true, reports: rows.map(r => r.id), text: [
      language === 'mr' ? 'अलीकडचे जास्तीत जास्त २५ स्कॅन तपासले.' : hi ? 'हाल की 25 रिपोर्ट तक खोजी गईं।' : 'Checked up to 25 recent scans.',
      !rows.length ? (language === 'mr' ? 'जुळणारे अहवाल सापडले नाहीत.' : hi ? 'कोई मेल खाती रिपोर्ट नहीं मिली।' : 'No matching reports found.')
        : compare ? rows.map(r => language === 'mr' ? `${r.productName} — ${r.ingredientCount} घटक, ${r.alertCount} सूचना` : hi ? `${r.productName} — ${r.ingredientCount} सामग्री, ${r.alertCount} चेतावनी` : `${r.productName} — ${r.ingredientCount} entries, ${r.alertCount} alerts`).join('\n')
        : (language === 'mr' ? 'उघडण्यासाठी अहवाल निवडा.' : hi ? 'खोलने के लिए रिपोर्ट चुनें।' : 'Choose a report to open.'),
      compare && (language === 'mr' ? 'सूचनांच्या संख्येवरून सुरक्षितता ठरत नाही.' : hi ? 'चेतावनी की संख्या से सुरक्षा तय नहीं होती।' : 'Alert counts are not a safety ranking.'),
    ].filter(Boolean).join('\n') };
  }
  const recipe = recipes.find(r => r.match.test(q));
  if (recipe || /recipe|पाककृती|रेसिपी|व्यंजन/.test(q)) {
    return { recipe: recipe?.list ?? '', suggestions: recipe ? [] : recipes.map(r => language !== 'en' ? r.hi : r.name),
      text: (recipe ? (language !== 'en' ? recipe.hi : recipe.name) + ' · ' : '') + (language === 'mr' ? 'पाककृती बदलू शकते. यादी तपासा. घटकांची इंग्रजी नावं स्वल्पविरामाने वेगळी लिहा.' : hi
        ? 'अपनी रेसिपी के अनुसार सामग्री बदलें। जाँच के लिए अंग्रेज़ी में नाम अल्पविराम से अलग लिखें।'
        : 'Recipes vary. Confirm or edit the ingredients before checking. Use English ingredient names separated by commas.') };
  }
  if (/season|ritu\b|मौसम|ऋतू|ऋतु$/.test(q) && report) return { current: true, text: language === 'mr' ? seasonMr(report.seasonalContext) : hi ? report.seasonalContext.rituSummaryHi : report.seasonalContext.rituSummary };
  if (/अतिरिक्त घटक|additives?|emulsifiers?|preservatives?|योजक|मिलावट/.test(q)) {
    if (!report) return missing;
    const notes = report.ingredientInsights.flatMap(({ingredient}) => /\bins\s*\d|emulsif|preservative|raising agent|baking powder|flavou?ring/i.test(ingredient.rawInput) ? explainLabel(ingredient.rawInput, language) : []);
    return { current: true, personal: true, text: [...new Set(notes.map(n => n.text))].join('\n\n') ||
      (language === 'mr' ? 'या अहवालातील अतिरिक्त घटकांची माहिती सापडली नाही.' : hi ? 'इस रिपोर्ट के लिए योजकों की व्याख्या उपलब्ध नहीं है।' : 'I have no matching additive explanations for this report.'),
      sources: [...new Map(notes.map(n => [n.url, {name: n.source, url: n.url}])).values()] };
  }
  if (/walk me through|break (?:it|this) down|what(?:'s| is) (?:in|inside)\b|what does (?:it|this|my report) (?:mean|say|contain)|what did i scan|explain (?:it|this)$|(?:my|this|current) (?:scan|packet|product)|mera report|meri report|ahwal|अहवाल|यात काय|काय आहे यात|समजावून|घटक|इसमें क्या|current report|this report|my report\b|explain (this|my) (product|scan)|ingredients$|रिपोर्ट|सामग्री|समझाओ/.test(q)) {
    if (!report) return missing;
    const entries = report.ingredientInsights.map(i => i.ingredient.rawInput);
    return { current: true, personal: true, text: [report.productName,
      language === 'mr' ? `${entries.length} घटक आणि ${alerts.length} सूचना.` : hi ? `${entries.length} सामग्री और ${alerts.length} चेतावनियाँ।` : `${entries.length} label entries and ${alerts.length} alerts.`,
      ...alerts.slice(0,3).map(a => language === 'mr' ? alertMr(a).title : hi ? a.titleHi : a.title), entries.join(' · '),
      language === 'mr' ? 'अधिक माहितीसाठी खालील घटक निवडा.' : hi ? 'किसी नाम पर दबाकर उसके बारे में जानें।' : 'Choose an entry below to explore it.'].join('\n'),
      suggestions: [language === 'mr' ? 'सूचना दाखव' : hi ? 'चेतावनी' : 'Show warnings', ...entries.slice(0,15)] };
  }
  const concept = concepts.find(c => q === marathiLessons[c.id]?.[0] || q.includes(c.term.toLowerCase()) || q.includes(c.termHi) || q.includes(c.id.toLowerCase()));
  if (concept) {
    const summary = language === 'mr' ? marathiLessons[concept.id]?.slice(2).join(' ') ?? concept.summary : hi ? concept.summaryHi : concept.summary;
    const reference = hi ? concept.classicalReferenceHi : concept.classicalReference;
    return {text: [summary, reference && (language === 'en' ? 'Reference · ' : 'संदर्भ · ') + reference].filter(Boolean).join('\n\n')};
  }
  const matches = foods.filter(([pattern]) => pattern.test(q));
  if (matches.length > 1) return {
    text: language === 'mr' ? 'आधी कोणता घटक पाहू?' : hi ? 'पहले कौन सी सामग्री देखें?' : 'Which ingredient should we explore first?',
    suggestions: matches.map(([,name]) => name),
  };
  // Only reuse a subject for a self-contained follow-up, never for a new unknown food.
  const follow = /^(?:and |what about |show me |any |tell me |its |the )*(?:how (?:do|can) i (?:cook|use|prepare) it|research|sources?|evidence|studies|more(?: about (?:it|that))?|ayurveda|आयुर्वेद|संशोधन|शोध|स्रोत|और बताओ|पुरावा|आणखी सांग|अजून)(?: please| on (?:it|that)| about it| काय सांगतं)?$/.test(q)
    || /^(?:आणि संशोधन काय सांगतं|what does (?:the )?research say(?: about it)?|what does ayurveda say(?: about it)?)$/.test(q);
  const subject = q.replace(/^(?:(?:can|could) you |please )?(?:tell me (?:more )?about |what is |explain |what about )/, '')
    .replace(/ (?:ke baare (?:me|mein) (?:batao|bataiye)|kya hai)$/, '');
  const raw = matches[0]?.[1] ?? (follow ? ctx.topic ?? ctx.labelTopic ?? subject : subject);
  if (raw === 'beetroot') {
    const say = (en:string,hi:string,mr:string) => ({en,hi,mr})[language];
    const study = say('What does research say?', 'शोध', 'संशोधन');
    const cook = say('How do I cook beetroot?', 'चुकंदर कैसे बनाऊँ?', 'बीट कसं शिजवायचं?');
    const prep = {name:'Illinois Extension · Preparing beets',url:'https://extension.illinois.edu/gardening/preparing-beets'};
    if (/ayurved|आयुर्वेद/.test(q)) return {topic:raw,text:say(
      'I don’t have a checked classical reference for beetroot. I can explain a modern study on the juice.',
      'चुकंदर के लिए मेरे पास जाँचा हुआ आयुर्वेदिक संदर्भ नहीं है। मैं इसके रस पर आधुनिक शोध समझा सकती हूँ।',
      'बीटाचा पडताळलेला आयुर्वेदिक संदर्भ माझ्याकडे नाही. बीटाच्या रसावरचं आधुनिक संशोधन सांगू शकते.'),suggestions:[study]};
    if (/research|evidence|studies|sources?|संशोधन|शोध|पुरावा|स्रोत/.test(q)) return {
      topic:raw,requiredSources:1,sources:[{name:'PubMed 39069465',url:'https://pubmed.ncbi.nlm.nih.gov/39069465/'}],
      text:say(
        'A 2024 review combined 11 trials involving 349 people with high blood pressure. With beetroot juice, the top number in clinic blood pressure readings averaged about 5 mmHg lower than with a placebo.\n\nThe evidence was low certainty. We can’t assume cooked beetroot has the same effect.',
        '2024 की एक समीक्षा में उच्च रक्तचाप वाले 349 लोगों पर हुए 11 परीक्षण शामिल थे। चुकंदर का रस पीने वालों में क्लिनिक में मापे गए ब्लड प्रेशर का ऊपर वाला अंक औसतन करीब 5 mmHg कम था, जब तुलना प्लेसीबो से की गई।\n\nसबूत कमज़ोर हैं। पके चुकंदर का भी यही असर होगा, ऐसा नहीं कह सकते।',
        '2024 च्या एका आढाव्यात उच्च रक्तदाब असलेल्या 349 जणांवरील 11 चाचण्यांचा अभ्यास केला. बीटाचा रस घेतलेल्या गटात दवाखान्यात मोजलेल्या रक्तदाबाचा वरचा आकडा प्लेसिबो गटापेक्षा सरासरी सुमारे 5 mmHg कमी होता.\n\nपुरावा मर्यादित आहे. शिजवलेल्या बीटाचाही हाच परिणाम होईल असं सांगता येत नाही.'),suggestions:[cook]};
    if (/cook|use it|prepare|boil|बनाऊ|पका|शिजव|उकड/.test(q)) return {
      topic:raw,steps:true,requiredSources:1,sources:[prep],suggestions:[study],
      text:say(
        '1. Wash the beetroot and leave the skin on.\n2. Boil whole until a fork slides in easily. Allow 25–30 minutes for small beets (2.5 cm across) or 45–50 minutes for medium ones (5–6 cm).\n3. Cool in cold water, rub off the skin and slice for a salad.',
        '1. चुकंदर धो लें। छिलका रहने दें।\n2. साबुत उबालें जब तक काँटा आसानी से अंदर जाए। छोटे चुकंदर (2.5 सेमी) को 25–30 मिनट और मध्यम (5–6 सेमी) को 45–50 मिनट लग सकते हैं।\n3. ठंडे पानी में ठंडा करें, छिलका उतारें और सलाद के लिए काट लें।',
        '1. बीट धुवा. साल काढू नका.\n2. काटा सहज आत जाईपर्यंत अख्खं उकडा. लहान बीटाला (2.5 सेमी) 25–30 मिनिटं आणि मध्यम बीटाला (5–6 सेमी) 45–50 मिनिटं लागू शकतात.\n3. थंड पाण्यात गार करा, साल काढा आणि कोशिंबिरीसाठी काप करा.')};
    if (follow) return {topic:raw,requiredSources:1,sources:[prep],suggestions:[cook,study],text:say(
      'Think of beetroot in two parts. The round root is firm enough to grate raw. Boiling softens it so you can slice it easily. The leafy tops can go into a separate dish, like spinach.',
      'चुकंदर के दो हिस्से समझें। गोल जड़ कच्ची हो तो सख्त होती है, इसलिए सलाद में कद्दूकस कर सकते हैं। उबालने पर यह नरम हो जाती है। ऊपर के पत्तों का पालक जैसा साग बना सकते हैं।',
      'बीटाचे दोन भाग समजून घेऊया. गोल मूळ कच्चं असताना घट्ट असतं, म्हणून ते कोशिंबिरीत किसता येतं. उकडल्यावर ते मऊ होतं. वरच्या पानांची पालकासारखी भाजी करता येते.')};
    const intro = language === 'mr' ? 'बीट ही एक कंदभाजी आहे. तिची पानंही खाता येतात.'
      : hi ? 'चुकंदर एक जड़ वाली सब्ज़ी है। इसके पत्ते भी खाए जाते हैं।'
      : 'Beetroot is a root vegetable. The leafy tops are edible too.';
    const use = language === 'mr' ? 'बीट अख्खं शिजवून त्याचे काप करा किंवा कोशिंबिरीत किसून घाला. पानांची भाजी करता येते.'
      : hi ? 'चुकंदर को साबुत पकाकर काट सकते हैं या सलाद में कद्दूकस कर सकते हैं। पत्तों का साग भी बनता है।'
      : 'Try grating it into a salad or cooking it whole and slicing it. You can also cook the leaves like other greens.';
    return {topic:raw,text:intro+' '+use,requiredSources:1,sources:[prep],suggestions:[cook,study]};
  }
  const ingredient = identifyIngredient(raw);
  if (matches.length && ingredient.canonicalId && !matchesStudyForm(ingredient.canonicalId, q)) {
    const green = ingredient.canonicalId === 'ela' && !/black|large|काली|बड़ी|काळी/.test(q);
    return {
      text: green
        ? (language === 'mr' ? 'माझ्याकडील अभ्यास हिरव्या वेलचीचा आहे. तुम्हाला तीच वेलची म्हणायची आहे का?' : hi ? 'मेरे पास हरी इलायची का अध्ययन है। क्या आप उसी के बारे में पूछ रहे हैं?' : 'The study I have is about green cardamom. Is that the variety you mean?')
        : (language === 'mr' ? 'या प्रकारासाठी जुळणारा अभ्यास उपलब्ध नाही.' : hi ? 'इस प्रकार के लिए मेरे पास कोई मेल खाता अध्ययन नहीं है।' : 'I don’t have a matching study for that variety or preparation.'),
      suggestions: green ? [language === 'mr' ? 'हिरवी वेलची' : hi ? 'हरी इलायची' : 'Green cardamom'] : [],
    };
  }
  const study = researchFor(ingredient);
  const reading = readingFor(singleFoodId(ingredient) ?? null);
  const notes = explainLabel(raw.replace(/^(what is |explain |tell me about )/i,'').replace(/\?$/, ''), language);
  if (/\bins\s*471\b/i.test(q) && !notes.length) return {
    text: language === 'mr' ? 'आय एन एस ४७१ हे तेल आणि पाणी मिसळून ठेवायला मदत करणारे मोनो आणि डायग्लिसराइड्स आहेत. क्रमांकावरून स्रोत किंवा प्रमाण कळत नाही.' : hi ? 'INS 471 मोनो और डाइग्लिसराइड का कोड है। यह तेल और पानी को साथ मिलाए रखने में मदद कर सकता है। सिर्फ़ कोड से स्रोत या मात्रा पता नहीं चलती।'
      : 'INS 471 identifies mono- and diglycerides. They can help oil and water stay mixed. The code alone does not reveal the source or amount used.',
    sources: [{name: 'FAO · INS 471', url: 'https://www.fao.org/4/y0474s/y0474s4o.htm'}],
  };
  const asksStudy = /research|studies|evidence|संशोधन|शोध|अध्ययन|रिसर्च/.test(q);
  const asksClassical = /ayurved|आयुर्वेद|traditional|पारंपरिक/.test(q);
  const showReading = reading && (!asksStudy || asksClassical);
  const showStudy = study && (!asksClassical || asksStudy);
  if (reading || study || notes.length) {
    return { topic: raw, requiredSources: notes.length + Number(!!showReading) + Number(!!showStudy), text: [
      ...notes.map(n => n.text),
      showReading && (language === 'mr' ? 'पारंपरिक संदर्भ · ' : hi ? 'पारंपरिक अर्थ · ' : 'Traditional context · ') + reading[language],
      showStudy && studyScope(study.pmid, language) + ' · ' + (language === 'mr' ? 'आधुनिक संशोधन · ' : hi ? 'आधुनिक शोध · ' : 'Modern research · ') + study.summary[language] + ' ' + study.limitation[language],
      asksStudy && !study && (language === 'mr' ? 'या घटकावरील संशोधनाचा सारांश उपलब्ध नाही.' : hi ? 'इस सामग्री पर शोध का सारांश उपलब्ध नहीं है।' : 'I don’t have a study summary for this ingredient.'),
      asksClassical && !reading && (language === 'mr' ? 'या घटकासाठी ग्रंथसंदर्भ उपलब्ध नाही.' : hi ? 'इस सामग्री का ग्रंथ संदर्भ उपलब्ध नहीं है।' : 'I don’t have a classical reference for this ingredient.'),
      (showStudy || showReading) && (language === 'mr' ? 'तज्ज्ञांची पडताळणी बाकी आहे.' : hi ? 'विशेषज्ञ समीक्षा बाकी है।' : 'Expert review pending.'),
    ].filter(Boolean).join('\n\n'), suggestions: study && reading ? (language === 'mr' ? ['संशोधन','आयुर्वेद'] : hi ? ['शोध','आयुर्वेद'] : ['Research','Ayurveda']) : [], sources: [
      ...notes.map(n => ({name:n.source, url:n.url})),
      ...(showReading ? [{name: 'Bhavaprakasha ' + reading.location, url: nighantuUrl}] : []),
      ...(showStudy ? [{name:'PubMed ' + study.pmid, url:'https://pubmed.ncbi.nlm.nih.gov/' + study.pmid + '/'}] : []),
    ] };
  }
  if (ingredient.matchedComponents.length === 1 && subject.split(' ').length <= 4) {
    const name = hi ? ingredient.displayNameHi : ingredient.displayName;
    const gap = language === 'mr' ? 'हा घटक नोंदवलेला आहे. त्याचा संशोधन सारांश सध्या उपलब्ध नाही.' : hi ? 'यह सामग्री सूची में है। अभी शोध सारांश उपलब्ध नहीं है।' : 'I recognise this ingredient, but I don’t have a research summary for it yet.';
    return {topic:raw, text:[name, ingredient.botanicalName, gap].filter(Boolean).join('\n')};
  }
  return { unmatched:true, text: language === 'mr' ? 'तुम्ही कोणत्या घटकाबद्दल, पाककृतीबद्दल किंवा अहवालाबद्दल विचारत आहात?' : hi ? 'मुझे इस सवाल का भरोसेमंद जवाब नहीं मिला। कोई एक सामग्री लिखें या नीचे से चुनें।'
    : 'I couldn’t match that to a supported topic. Try a single ingredient, a recipe or a report question.',
    suggestions: language === 'mr' ? ['हळद','पोहे','माझे अहवाल'] : hi ? ['हल्दी','पोहा','मेरी रिपोर्ट'] : ['Turmeric', 'Poha', 'My reports'] };
}
