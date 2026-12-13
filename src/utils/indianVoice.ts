type Voice = Pick<SpeechSynthesisVoice, 'lang' | 'localService' | 'name'>;

export function resolveVoiceSettings<T extends Voice & {voiceURI: string}>(
  voices: T[], language: 'en' | 'hi' | 'mr', savedId: string, speed: number
) {
  const options = indianVoices(voices, language);
  const automatic = defaultLessonVoice(options, language);
  const chosen = options.find(v => savedId && v.voiceURI === savedId);
  return { options, automatic, selectedVoice: chosen ?? automatic, voiceId: chosen?.voiceURI ?? '',
    rate: [0.9, 1, 1.1, 1.2].includes(speed) ? speed : 1 };
}

export function defaultLessonVoice<T extends Voice>(voices: T[], language: 'en' | 'hi' | 'mr') {
  const options = indianVoices(voices, language);
  if (language === 'en') {
    const preferred = options.find(v => /\bNeerja\b/i.test(v.name))
      ?? options.find(v => /\bPrabhat\b/i.test(v.name));
    if (preferred) return preferred;
  }
  if (language !== 'en') {
    const names = language === 'mr' ? /aarohi|आरोही|manohar|मनोहर/i : /swara|स्वरा|madhur|मधुर/i;
    return options.find(v => /microsoft/i.test(v.name) && names.test(v.name))
      ?? options.find(v => /microsoft.*natural/i.test(v.name))
      ?? chooseIndianVoice(options, language) ?? options[0];
  }
  return chooseIndianVoice(options, language);
}

export function indianVoices<T extends Voice>(voices: T[], language: 'en' | 'hi' | 'mr') {
  return voices.filter(v => v.lang.replace('_', '-').toLowerCase() === language + '-in');
}

export function chooseIndianVoice<T extends Voice>(voices: T[], language: 'en' | 'hi' | 'mr') {
  const local = indianVoices(voices, language).filter(v => v.localService);
  return local.find(v => /natural|neural|enhanced|premium/i.test(v.name))
    ?? local.find(v => /Heera|Swara/i.test(v.name)) ?? local[0];
}
