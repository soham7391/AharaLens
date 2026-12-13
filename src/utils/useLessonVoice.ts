import { useSyncExternalStore } from 'react';
import type { Language } from '../types/ayurveda';
import { resolveVoiceSettings } from './indianVoice';

const listeners = new Set<() => void>();
let voices: SpeechSynthesisVoice[] = [];
let revision = 0;
function notify() {
  revision++;
  listeners.forEach(fn => fn());
}
function refresh() {
  voices = window.speechSynthesis?.getVoices() ?? [];
  notify();
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    window.speechSynthesis?.addEventListener('voiceschanged', refresh);
    refresh();
  }
  return () => {
    listeners.delete(listener);
    if (!listeners.size) window.speechSynthesis?.removeEventListener('voiceschanged', refresh);
  };
}

const memory = new Map<string, string>();
function read(key: string) {
  try { return memory.get(key) ?? localStorage.getItem(key) ?? ''; }
  catch { return memory.get(key) ?? ''; }
}

export function useLessonVoice(language: Language) {
  const key = 'ahara.voice.' + language;
  useSyncExternalStore(subscribe, () => revision, () => 0);
  function save(field: string, value: string) {
    memory.set(field, value);
    try { localStorage.setItem(field, value); } catch { /* Session only */ }
    notify();
  }
  return {
    ...resolveVoiceSettings(voices, language, read(key), Number(read(key + '.rate'))),
    setVoiceId: (id: string) => save(key, id),
    setRate: (rate: number) => save(key + '.rate', String(rate)),
  };
}
