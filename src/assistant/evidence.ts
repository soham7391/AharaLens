import { searchLink } from './routing';
import { recipeReferences } from './seasonal';
import type { Answer } from './answers';
import type { Language } from '../types/ayurveda';

const culinary = new Set(['www.vegrecipesofindia.com','www.archanaskitchen.com','food.ndtv.com']);
const educational = new Set(['www.cisa.gov','www.ncbi.nlm.nih.gov','www.nccih.nih.gov','sa.wikisource.org',
  'extension.illinois.edu','www.fao.org','www.fda.gov','www.accessdata.fda.gov','www.who.int',
  'www.law.cornell.edu','eur-lex.europa.eu']);

function supportedSource(source: NonNullable<Answer['sources']>[number], recipe: boolean) {
  try {
    const url = new URL(source.url);
    if (url.protocol !== 'https:' || url.username || url.password || url.port || url.pathname === '/') return false;
    if (url.hostname === 'fssai.gov.in') return !recipe && url.href === 'https://fssai.gov.in/food-law/advisories';
    if (recipe) return culinary.has(url.hostname);
    if (url.hostname === 'pubmed.ncbi.nlm.nih.gov' || source.name.startsWith('PubMed')) {
      const id = /^PubMed (\d+)$/.exec(source.name)?.[1];
      return !!id && url.href === 'https://pubmed.ncbi.nlm.nih.gov/' + id + '/';
    }
    return educational.has(url.hostname);
  } catch { return false; }
}

// Shared final check for typed, dictated, local and Gemini-routed answers.
// A citation identifies the source. It is not clinical validation.
export function checkEvidence(answer:Answer, language:Language):Answer {
  const say = (en:string, hi:string, mr:string) => ({en,hi,mr})[language];
  const sources = answer.sources ?? [];
  const invalid = sources.some(s => answer.searchPanel ? !searchLink(s.url) : !supportedSource(s,!!answer.seasonal));
  const wrongRecipe = answer.seasonal && (sources.length !== (answer.dishIds?.length ?? 0) ||
    answer.dishIds?.some((id,i) => sources[i]?.url !== recipeReferences[id]));
  if (wrongRecipe || invalid || sources.length < (answer.requiredSources ?? 0)) {
    if (answer.current || answer.openProfile || answer.reports) return {...answer,sources:[]};
    return {text:say('I couldn’t confirm the source for this answer.', 'इस जवाब का स्रोत जाँचा नहीं जा सका।', 'या उत्तराचा स्रोत तपासता आला नाही.')};
  }
  return answer;
}

export function evidenceLabel(answer:Answer, language:Language) {
  const say = (en:string, hi:string, mr:string) => ({en,hi,mr})[language];
  if (answer.seasonal && answer.sources?.length) return say('Recipe examples only','सिर्फ़ व्यंजनों के उदाहरण','फक्त पाककृतींचे संदर्भ');
  if (answer.sources?.length) return say('Sources used','इस्तेमाल किए गए स्रोत','वापरलेले संदर्भ');
  if (answer.openProfile) return say('Saved profile','सहेजी गई प्रोफ़ाइल','जतन केलेलं प्रोफाइल');
  if (answer.current) return say('Open scan report','खुली स्कैन रिपोर्ट','उघडलेला स्कॅन अहवाल');
  if (answer.reports) return say('Saved scans','सहेजे गए स्कैन','जतन केलेले स्कॅन');
  return '';
}
