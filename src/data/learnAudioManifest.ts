import manifestJson from '../../public/audio/learn/manifest.json' with { type: 'json' };
import type { LearnAudioManifest } from '../types/ayurveda.ts';

export const LEARN_AUDIO_MANIFEST: LearnAudioManifest = manifestJson as LearnAudioManifest;
