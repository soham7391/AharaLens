import { ingredientVocabulary } from '../../server/services/ingredientIdentificationService.ts';
import type { Language, ScanAnalysisReport } from '../types/ayurveda';
import { alertMr } from '../i18n/reportMr.ts';
import type { Answer } from './answers';

const terms = [
  ['black pepper'], ['green cardamom', 'cardamom'],
  ['beetroot', 'beet', 'beets', 'चुकंदर', 'बीट'],
  ['milk', 'दूध', 'दुध', 'doodh', 'dudh'],
  ['peanut', 'peanuts', 'शेंगदाणे', 'शेंगदाणा', 'मूंगफली', 'groundnut'],
  ['wheat', 'गहू', 'गेहूँ', 'गेहूं'], ['soy', 'soya', 'सोया'],
  ['almond', 'almonds', 'बदाम', 'बादाम'], ['egg', 'eggs', 'अंडे', 'अंडी'],
  ['sugar', 'साखर', 'चीनी'], ['salt', 'मीठ', 'नमक'],
  ['turmeric', 'haldi', 'हळद', 'हल्दी'], ['gluten', 'ग्लूटेन'],
  ['sesame', 'तिळ', 'तीळ', 'तिल'], ['mustard', 'मोहरी', 'सरसों'],
];

const labelTerms = [...terms, ...ingredientVocabulary
  .filter(term => !terms.some(group => group.includes(term)))
  .map(term => [term])];

function words(text: string) {
  return text.toLowerCase().split(/[^\p{L}\p{M}\d]+/u);
}

export function labelLookup(q: string, language: Language, report: ScanAnalysisReport | null, previous?: string): Answer | undefined {
  const evidence = /where does it say|show (?:me )?(?:the )?(?:label|line|proof)|exact line|कुठे लिहिल|कहाँ लिखा|ओळ दाखव|लाइन दिखा/.test(q);
  const lookup = /in this packet|contains?|does .* have|is there|is .* in (?:it|this)|what about|यात|यामध्ये|इसमें|आहे का|है क्या|flagged/.test(q);
  if (!report || (!evidence && !lookup)) return;
  const tokens = new Set(words(q));
  if (/\bblack pepper\b/.test(q)) { tokens.delete('black'); tokens.delete('pepper'); tokens.add('black pepper'); }
  if (/\bgreen cardamom\b/.test(q)) tokens.delete('green');
  const named = labelTerms.filter(group => group.some(w => tokens.has(w)));
  if (named.length > 1) return {
    text: language === 'mr' ? 'आधी कोणता घटक तपासू?' : language === 'hi' ? 'पहले कौन सी सामग्री जाँचें?' : 'Which ingredient should I check first?',
    suggestions: named.map(([term]) => language === 'mr' ? 'यात ' + term + ' आहे का?' : language === 'hi' ? 'इसमें ' + term + ' है क्या?' : 'Does this contain ' + term + '?'),
  };
  const group = named.length === 1 ? named[0] : !named.length && evidence ? labelTerms.find(g => g.includes(previous ?? '')) : undefined;
  if (!group) return;
  const matches = (text: string) => group[0] === 'black pepper' ? /\bblack pepper\b/i.test(text) : words(text).some(w => group.includes(w));
  const entries = [...new Set([...(report.confirmedIngredients ?? []),
    ...(report.ingredientInsights ?? []).map(i => i.ingredient.rawInput)].filter(matches))];
  const alerts = report.alerts.filter(a => matches(a.matchedIngredient ?? '') || matches(a.title ?? '') ||
    (!a.matchedIngredient && !a.title && matches(a.labelLine ?? '')));
  if (/flagged/.test(q) && !alerts.length) return;
  const lines = [...new Set(alerts.flatMap(a => a.labelLine ? [a.labelLine] : []))];
  const say = (en: string, hi: string, mr: string) => ({en,hi,mr})[language];
  const source = report.sourceType === 'barcode' ? 'Open Food Facts' : report.sourceType === 'sample_preset' ? say('Sample text','नमूना','नमुना मजकूर')
    : report.sourceType === 'manual_entry' ? say('Entered text','दर्ज पाठ','लिहिलेला मजकूर')
    : say('OCR transcript','फोटो से पढ़ा पाठ','फोटोतील मजकूर');
  const follow = say('Where does it say that?', 'कहाँ लिखा है?', 'कुठे लिहिलं आहे?');
  const warnings = say('Show warnings','चेतावनी','सूचना दाखव');
  return {
    current: true, personal: true, labelTopic: group[0],
    text: [report.productName,
      entries.length ? say('Matching entries','मिलती हुई सामग्री','जुळणाऱ्या नोंदी') + ' · ' + entries.join(' · ') : null,
      ...alerts.map(a => language === 'hi' ? a.detailHi : language === 'mr' ? alertMr(a).detail : a.detail),
      !entries.length && !alerts.length && say('No direct name match in this report.','इस रिपोर्ट में नाम नहीं मिला।','या अहवालात नाव सापडलं नाही.'),
      lines.length && (evidence || /flagged/.test(q)) ? source + '\n' + lines.map(line => '“' + line + '”').join('\n')
        : lines.length ? null : say('No original line is linked here.', 'मूल पंक्ति उपलब्ध नहीं है।','मूळ ओळ उपलब्ध नाही.'),
      say('Check the packet for ingredients and contact warnings. This search cannot confirm safety.',
        'पैकेट पर सामग्री और संपर्क की चेतावनी जाँचें। इससे सुरक्षा तय नहीं होती।',
        'पाकिटावरील घटक आणि संपर्काच्या सूचना तपासा. या शोधावरून सुरक्षितता ठरत नाही.'),
    ].filter(Boolean).join('\n\n'),
    suggestions: evidence || /flagged/.test(q) || !lines.length ? [warnings] : [follow, warnings],
  };
}
