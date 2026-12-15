import type { Language } from '../types/ayurveda';
type Voice = Pick<SpeechSynthesisVoice, 'lang' | 'localService' | 'name'> & Partial<Pick<SpeechSynthesisVoice,'voiceURI'|'default'>>;

export function voiceLocale(voice:Voice) {
  return voice.lang.trim().replaceAll('_','-');
}

// Some engines share a URI across variants, or return an empty one.
export function voiceKey(v:Voice) {
  return JSON.stringify([voiceLocale(v).toLowerCase(),v.voiceURI||'',v.name,!!v.localService]);
}

export function voiceQuality(v:Voice) {
  const label = v.name+' '+(v.voiceURI||'');
  if (/premium/i.test(label)) return 'Premium';
  if (/enhanced/i.test(label)) return 'Enhanced';
  if (/natural|neural/i.test(label)) return 'Natural';
  return '';
}

export function matchesIndianLocale(v:Voice,language:Language){
  const match=/^(en|hi|mr)(?:-[a-z]{4})?-in(?:-|$)/.exec(voiceLocale(v).toLowerCase());
  return match?.[1]===language;
}

function rank(v:Voice) {
  const quality=voiceQuality(v);
  const preferred=/\bNeerja\b/i.test(v.name)?3:/\bPrabhat\b|Aarohi|आरोही|Manohar|मनोहर|Swara|स्वरा|Madhur|मधुर/i.test(v.name)?2:0;
  return (quality?40:0)+(v.localService?6:0)+(quality==='Premium'?2:0)+preferred+(v.default?1:0);
}

export function indianVoices<T extends Voice>(voices:T[],language:Language):T[] {
  const seen=new Set<string>();
  return voices.filter(v=>{
    if (!matchesIndianLocale(v,language)) return false;
    const id=voiceKey(v);
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  }).sort((a,b)=>rank(b)-rank(a) || a.name.localeCompare(b.name) || voiceKey(a).localeCompare(voiceKey(b)));
}

export function defaultLessonVoice<T extends Voice>(voices:T[],language:Language) {
  return indianVoices(voices,language)[0];
}

// Never use a network voice as a privacy fallback.
export function chooseIndianVoice<T extends Voice>(voices:T[],language:Language) {
  return indianVoices(voices,language).find(v=>v.localService);
}

export function resolveVoiceSettings<T extends Voice>(voices:T[],language:Language,savedId:string,speed:number) {
  const options=indianVoices(voices,language);
  const automatic=options[0];
  const chosen=savedId ? options.find(v=>voiceKey(v)===savedId) ?? options.find(v=>v.voiceURI===savedId) : undefined;
  return {options,automatic,selectedVoice:chosen??automatic,voiceId:chosen?voiceKey(chosen):'',
    rate:[0.9,1,1.1,1.2].includes(speed)?speed:1};
}
