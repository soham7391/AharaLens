import { useCallback, useEffect, useRef, useState } from 'react';
import type { Language } from '../types/ayurveda';
import { stopIndianVoice } from '../components/common/IndianVoiceButton';

interface Recognition {
  lang: string;
  start(): void;
  abort(): void;
  onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
  onerror: (e: { error: string }) => void;
  onend: () => void;
}
type Engine = new () => Recognition;

const messages = {
  en: ['Speak a question', 'Cancel listening', 'Your browser may send audio to its speech service. Review the text before sending.', 'Voice input unavailable here. Type your question.', 'Microphone access blocked. Check browser permissions.', 'Couldn’t hear that. Try again or type.'],
  hi: ['सवाल बोलें', 'सुनना बंद करें', 'ब्राउज़र ऑडियो अपनी वॉइस सेवा को भेज सकता है। भेजने से पहले सवाल जाँचें।', 'आवाज़ से सवाल उपलब्ध नहीं है। सवाल लिखें।', 'माइक की अनुमति जाँचें।', 'सुनाई नहीं दिया। फिर बोलें या लिखें।'],
  mr: ['प्रश्न बोला', 'ऐकणं थांबवा', 'ब्राउझर आवाज त्याच्या सेवेकडे पाठवू शकतो. पाठवण्याआधी प्रश्न तपासा.', 'इथे आवाजाने प्रश्न विचारता येत नाही. प्रश्न लिहा.', 'माइकची परवानगी तपासा.', 'ऐकू आलं नाही. पुन्हा बोला किंवा लिहा.'],
};

export function useDictation(language: Language, insert: (value: string) => void) {
  const browser = window as Window & { SpeechRecognition?: Engine; webkitSpeechRecognition?: Engine };
  const Engine = browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
  const current = useRef<Recognition | null>(null);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState(0);
  const cancel = useCallback(() => {
    const active = current.current;
    current.current = null;
    active?.abort();
    setListening(false);
    setError(0);
  }, []);
  useEffect(() => cancel, [cancel, language]);
  function toggle() {
    if (current.current) return cancel();
    if (!Engine) return;
    stopIndianVoice();
    setError(0);
    try {
      const mic = new Engine();
      current.current = mic;
      mic.lang = language + '-IN';
      function finish(reason: number, transcript?: string) {
        if (current.current !== mic) return;
        cancel();
        setError(reason);
        if (transcript) insert(transcript);
      }
      mic.onresult = event => {
        const text = event.results[0]?.[0]?.transcript.trim();
        finish(text ? 0 : 5, text);
      };
      mic.onerror = event => finish(event.error.includes('not-allowed') ? 4 : event.error === 'language-not-supported' ? 3 : 5);
      mic.onend = () => finish(5);
      setListening(true);
      mic.start();
    } catch {
      cancel();
      setError(3);
    }
  }
  const labels = messages[language];
  return { cancel, toggle, listening, supported: !!Engine, label: labels[listening ? 1 : 0],
    hint: labels[!Engine ? 3 : error || (listening ? 1 : 2)] };
}
