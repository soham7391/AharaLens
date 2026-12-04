import { LEARN_AUDIO_MANIFEST } from '../data/learnAudioManifest.ts';
import type {
  Language,
  LearnAudioLanguageAsset,
  LearnAudioManifest,
} from '../types/ayurveda.ts';

export type LearnAudioPlaybackStatus = 'stopped' | 'playing' | 'paused';

export interface LearnAudioPlaybackState {
  activeConceptId: string | null;
  activeLanguage: Language;
  status: LearnAudioPlaybackStatus;
  missingOrPendingConceptId: string | null;
  errorType: 'pending_asset' | 'missing_file' | null;
}

export interface AudioElementLike {
  src: string;
  currentTime: number;
  play(): Promise<void> | void;
  pause(): void;
  onended: (() => void) | null;
  onerror: (() => void) | null;
}

export type AudioFactory = (src: string) => AudioElementLike;

export const EXPECTED_LEARN_CONCEPT_IDS = [
  'rasa',
  'guna',
  'virya',
  'vipaka',
  'dinacharya',
  'ritucharya',
] as const;

export function getConceptAudioAsset(
  conceptId: string,
  language: Language,
  manifest: LearnAudioManifest = LEARN_AUDIO_MANIFEST
): LearnAudioLanguageAsset | null {
  const entry = manifest.assets[conceptId];
  if (!entry) return null;
  return language === 'hi' ? entry.hi : entry.en;
}

export function createBrowserAudioFactory(): AudioFactory {
  return (src: string) => {
    const audio = new Audio();
    audio.preload = 'none';
    audio.src = src;
    let endedHandler: (() => void) | null = null;
    let errorHandler: (() => void) | null = null;

    return {
      get src() {
        return audio.src;
      },
      set src(val: string) {
        audio.src = val;
      },
      get currentTime() {
        return audio.currentTime;
      },
      set currentTime(val: number) {
        audio.currentTime = val;
      },
      play: () => audio.play(),
      pause: () => audio.pause(),
      get onended() {
        return endedHandler;
      },
      set onended(fn: (() => void) | null) {
        endedHandler = fn;
        audio.onended = fn ? () => fn() : null;
      },
      get onerror() {
        return errorHandler;
      },
      set onerror(fn: (() => void) | null) {
        errorHandler = fn;
        audio.onerror = fn ? () => fn() : null;
      },
    };
  };
}

export class LearnAudioController {
  private readonly manifest: LearnAudioManifest;
  private readonly createAudio: AudioFactory;
  private currentAudio: AudioElementLike | null = null;
  private listeners = new Set<(state: LearnAudioPlaybackState) => void>();

  private state: LearnAudioPlaybackState = {
    activeConceptId: null,
    activeLanguage: 'en',
    status: 'stopped',
    missingOrPendingConceptId: null,
    errorType: null,
  };

  constructor(
    manifest: LearnAudioManifest = LEARN_AUDIO_MANIFEST,
    createAudio: AudioFactory = createBrowserAudioFactory()
  ) {
    this.manifest = manifest;
    this.createAudio = createAudio;
  }

  getState(): LearnAudioPlaybackState {
    return { ...this.state };
  }

  subscribe(listener: (state: LearnAudioPlaybackState) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(next: Partial<LearnAudioPlaybackState>): void {
    this.state = { ...this.state, ...next };
    const snapshot = this.getState();
    this.listeners.forEach((fn) => fn(snapshot));
  }

  private releaseAudio(): void {
    if (this.currentAudio) {
      this.currentAudio.onended = null;
      this.currentAudio.onerror = null;
      this.currentAudio.pause();
      this.currentAudio = null;
    }
  }

  setLanguage(language: Language): void {
    if (this.state.activeLanguage === language) return;
    this.releaseAudio();
    this.emit({
      activeConceptId: null,
      activeLanguage: language,
      status: 'stopped',
      missingOrPendingConceptId: null,
      errorType: null,
    });
  }

  async play(conceptId: string, language: Language): Promise<void> {
    const asset = getConceptAudioAsset(conceptId, language, this.manifest);
    if (!asset || !asset.available) {
      this.releaseAudio();
      this.emit({
        activeConceptId: null,
        activeLanguage: language,
        status: 'stopped',
        missingOrPendingConceptId: conceptId,
        errorType: asset ? 'pending_asset' : 'missing_file',
      });
      return;
    }

    // Resume paused audio for the same concept & language
    if (
      this.currentAudio &&
      this.state.activeConceptId === conceptId &&
      this.state.activeLanguage === language &&
      this.state.status === 'paused'
    ) {
      try {
        await this.currentAudio.play();
        this.emit({
          status: 'playing',
          missingOrPendingConceptId: null,
          errorType: null,
        });
      } catch {
        this.releaseAudio();
        this.emit({
          activeConceptId: null,
          status: 'stopped',
          missingOrPendingConceptId: conceptId,
          errorType: 'missing_file',
        });
      }
      return;
    }

    // Enforce single active audio at a time
    this.releaseAudio();

    const audio = this.createAudio(asset.relativePath);
    audio.onended = () => {
      this.emit({
        activeConceptId: null,
        status: 'stopped',
      });
    };
    audio.onerror = () => {
      this.releaseAudio();
      this.emit({
        activeConceptId: null,
        status: 'stopped',
        missingOrPendingConceptId: conceptId,
        errorType: 'missing_file',
      });
    };

    this.currentAudio = audio;
    this.emit({
      activeConceptId: conceptId,
      activeLanguage: language,
      status: 'playing',
      missingOrPendingConceptId: null,
      errorType: null,
    });

    try {
      await audio.play();
    } catch {
      this.releaseAudio();
      this.emit({
        activeConceptId: null,
        status: 'stopped',
        missingOrPendingConceptId: conceptId,
        errorType: 'missing_file',
      });
    }
  }

  pause(conceptId?: string): void {
    if (conceptId && this.state.activeConceptId !== conceptId) return;
    if (!this.currentAudio || this.state.status !== 'playing') return;
    this.currentAudio.pause();
    this.emit({ status: 'paused' });
  }

  async replay(conceptId: string, language: Language): Promise<void> {
    const asset = getConceptAudioAsset(conceptId, language, this.manifest);
    if (!asset || !asset.available) {
      this.releaseAudio();
      this.emit({
        activeConceptId: null,
        activeLanguage: language,
        status: 'stopped',
        missingOrPendingConceptId: conceptId,
        errorType: asset ? 'pending_asset' : 'missing_file',
      });
      return;
    }

    if (
      this.currentAudio &&
      this.state.activeConceptId === conceptId &&
      this.state.activeLanguage === language
    ) {
      this.currentAudio.currentTime = 0;
      try {
        await this.currentAudio.play();
        this.emit({
          status: 'playing',
          missingOrPendingConceptId: null,
          errorType: null,
        });
      } catch {
        this.releaseAudio();
        this.emit({
          activeConceptId: null,
          status: 'stopped',
          missingOrPendingConceptId: conceptId,
          errorType: 'missing_file',
        });
      }
      return;
    }

    await this.play(conceptId, language);
  }

  stop(): void {
    this.releaseAudio();
    this.emit({
      activeConceptId: null,
      status: 'stopped',
      missingOrPendingConceptId: null,
      errorType: null,
    });
  }
}
