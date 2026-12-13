import { buildReportSummaryOverview } from '../utils/evidencePassport.ts';
import type { Language, ScanAnalysisReport } from '../types/ayurveda';
import type { Answer } from './answers';

export function requestsSummary(q: string) {
  if (/\b(?:previous|last|latest|saved|history|compare|reports)\b|पिछल|मागील|तुलना/.test(q)) return false;
  return /\b(?:ingredient intelligence report|analysis summary|report summary|scan summary|summary of (?:this|my|the) (?:scan|report)|(?:explain|summari[sz]e|understand|about|through) (?:the )?(?:analysis|report|results)|(?:this|my|current) (?:[a-z-]+ ){0,4}(?:report|analysis|results))\b|विश्लेषण सारांश|थोडक्यात अहवाल|सामग्री विश्लेषण रिपोर्ट/.test(q);
}

export function reportSummary(report: ScanAnalysisReport, language: Language): Answer {
  const say = (en:string, hi:string, mr:string) => ({en,hi,mr})[language];
  const entries = report.confirmedIngredients ?? report.ingredientInsights.map(i => i.ingredient.rawInput);
  const overview = report.analysisSummaryOverview ?? (report.seasonalContext && buildReportSummaryOverview(report));
  const lines = [report.productName];
  if (overview) {
    const {recognizedIngredientCount:n, totalSubmittedCount:total, verifiedPrimaryIngredientCount:verified,
      declaredAllergyMatchCount:allergies, dietaryAlertCount:diet, matchedDietaryFlags:flags} = overview;
    lines.push(say(
      'I recognised ' + n + ' of ' + total + ' label entries. ' + verified + ' had a verified primary source. Matching a name and verifying a classical reference are separate checks.',
      total + ' में से ' + n + ' नाम पहचाने गए। ' + verified + ' के मूल स्रोत की पुष्टि हुई। नाम पहचानना और ग्रंथ का संदर्भ जाँचना अलग बातें हैं।',
      total + ' पैकी ' + n + ' नावं ओळखली. ' + verified + ' घटकांचा मूळ संदर्भ पडताळला आहे. नाव ओळखणं आणि ग्रंथातील संदर्भ पडताळणं या वेगळ्या गोष्टी आहेत.'));
    lines.push(say('Allergy or cross-contact matches', 'एलर्जी या संपर्क के मिलान', 'अ‍ॅलर्जी किंवा संपर्काशी जुळणाऱ्या नोंदी') + ' · ' + allergies,
      say('Dietary alerts','आहार की सूचनाएँ','आहाराच्या सूचना') + ' · ' + diet + (flags?.length ? ' (' + flags.join(', ') + ')' : ''));
    if (report.runtimeMode === 'demo') lines.push(say('This scan used demo references.', 'इस स्कैन में नमूना संदर्भ इस्तेमाल हुए।', 'या स्कॅनमध्ये नमुना संदर्भ वापरले आहेत.'));
  } else {
    lines.push(entries.length + say(' label entries', ' सामग्री', ' घटक') + ' · ' + report.alerts.length + say(' alerts', ' सूचनाएँ', ' सूचना'));
  }
  lines.push(say('Check the packet for allergen warnings, even if there are no matches.',
    'मिलान न होने पर भी पैकेट पर एलर्जी की चेतावनी जाँचें।', 'नोंदी जुळल्या नसल्या तरी पाकिटावरच्या अ‍ॅलर्जीच्या सूचना तपासा.'));
  return {current:true, personal:true, text:lines.join('\n\n'),
    suggestions:[say('Show warnings','चेतावनी','सूचना दाखव'), ...entries.slice(0,15)]};
}
