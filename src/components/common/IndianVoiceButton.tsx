import { useEffect, useRef, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { speechText } from '../../utils/speechText';
import { chooseIndianVoice, matchesIndianLocale, voiceKey, voiceLocale } from '../../utils/indianVoice';
import { useLessonVoice } from '../../utils/useLessonVoice';
import { learnNarration } from '../../data/learnNarration';
import { items, questionChoices } from '../../data/prakriti';
import type { Language } from '../../types/ayurveda';

let current: SpeechSynthesisUtterance | undefined;
export function stopIndianVoice() {
  if (!current) return;
  current = undefined;
  window.speechSynthesis.cancel();
  window.dispatchEvent(new Event('ahara-voice-stop'));
}

type Narration = { text: string; conceptId?: never; question?: never; selectedVoice?: never; rate?: never }
  | (({ conceptId: string; question?: never } | { question: number; conceptId?: never })
    & { selectedVoice?: SpeechSynthesisVoice; rate: number; text?: never });

export function IndianVoiceButton({ language, text, beforePlay, conceptId, selectedVoice, rate, question, preview, personal }: Narration & {
  language: Language; beforePlay?: () => void; preview?: boolean; personal?: boolean;
}) {
  const preferences = useLessonVoice(language);
  const active = selectedVoice && matchesIndianLocale(selectedVoice,language) ? selectedVoice : preferences.selectedVoice;
  const speed = rate ?? preferences.rate;
  const owned = useRef<SpeechSynthesisUtterance | null>(null);
  const prompt = question === undefined ? undefined : items[question]?.[language];
  const script = prompt && question !== undefined
    ? [prompt[0], ...questionChoices(question, language).map(({label}, n) =>
      (language === 'mr' ? ['एक', 'दोन', 'तीन'][n] : n + 1) + '. ' + label + '.')].join(' ')
    : conceptId ? learnNarration[conceptId]?.[language] : text;
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const hi = language === 'hi';
  const mr = language === 'mr';
  useEffect(() => {
    const synth = window.speechSynthesis;
    if (!synth) return;
    const reset = () => setPlaying(false);
    setFailed(false);
    window.addEventListener('ahara-voice-stop', reset);
    return () => {
      window.removeEventListener('ahara-voice-stop', reset);
      if (owned.current === current) stopIndianVoice();
    };
  }, [language, script, active && voiceKey(active), speed]);

  if (!active || !script) return null;
  function toggle() {
    stopIndianVoice();
    if (playing || !active || !script) return;
    beforePlay?.();
    const speech = new SpeechSynthesisUtterance(speechText(script));
    let voice = active;
    if (personal && !active.localService && !window.confirm(mr
      ? 'निकाल वाचण्यासाठी हा वैयक्तिक मजकूर ऑनलाइन आवाज सेवेकडे पाठवायचा का? रद्द केल्यास उपलब्ध स्थानिक आवाज वापरला जाईल.'
      : hi
      ? 'ऑनलाइन आवाज़ के लिए यह निजी पाठ ब्राउज़र की आवाज़ सेवा को भेजा जाएगा। अनुमति दें? रद्द करने पर उपलब्ध स्थानीय आवाज़ इस्तेमाल होगी।'
      : 'Send this personal text to the browser’s online voice provider for playback? Cancel to use a local voice if available.')) {
      const local = chooseIndianVoice(preferences.options, language);
      if (!local) { setFailed(true); return; }
      voice = local;
    }
    speech.voice = voice;
    speech.lang = voiceLocale(voice);
    speech.rate = speed;
    owned.current = speech;
    current = speech;
    setPlaying(true);
    setFailed(false);
    const finish = (error: boolean) => {
      if (current !== speech) return;
      current = undefined;
      setPlaying(false);
      setFailed(error);
    };
    speech.onend = () => finish(false);
    speech.onerror = () => finish(true);
    try { window.speechSynthesis.speak(speech); } catch { finish(true); }
  }
  return <>
    <button type="button" onClick={toggle} title={active.name} aria-pressed={playing}
      className="inline-flex items-center gap-1.5 rounded-lg border border-[#EBC7DB] bg-white px-3 py-2 text-xs font-semibold text-[#830E50] cursor-pointer">
      <Volume2 size={15} />
      {mr ? (playing ? 'थांबवा' : preview ? 'आवाज ऐका' : conceptId ? 'थोडक्यात ऐका' : 'मराठीत ऐका') : playing ? (hi ? 'रोकें' : 'Stop reading') : preview ? (hi ? 'आवाज़ सुनें' : 'Preview voice') : conceptId
        ? (hi ? 'संक्षेप में सुनें' : 'Listen to short version')
        : (hi ? 'हिन्दी में सुनें' : 'Listen in English')}
    </button>
    {failed && <span role="status" className="text-xs">{mr ? 'आवाज उपलब्ध नाही. दुसरा आवाज निवडा.' : hi ? 'आवाज़ उपलब्ध नहीं है।' : 'Voice unavailable. Check Profile → Voice and speed.'}</span>}
  </>;
}
