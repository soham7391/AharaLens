import fs from 'node:fs';
import path from 'node:path';
import type { UserProfile } from '../../src/types/ayurveda.ts';

const LEGACY_DATA_FILE = path.resolve(process.cwd(), '.data', 'app-state.json');

/**
 * Ensure any legacy shared single-user JSON store is removed so new accounts
 * never inherit an old shared demo profile or scan history.
 */
export function purgeLegacySharedStore(): void {
  try {
    if (fs.existsSync(LEGACY_DATA_FILE)) {
      fs.unlinkSync(LEGACY_DATA_FILE);
    }
  } catch {
    // Non-fatal cleanup attempt
  }
}

/**
 * Neutral stateless profile used exclusively for unauthenticated public
 * weather or read-only sample demonstration previews. Never persisted.
 */
export function createNeutralGuestProfile(cityRegion = 'Mumbai, Maharashtra, India'): UserProfile {
  return {
    displayName: 'Guest',
    email: '',
    preferredLanguage: 'en',
    onboardingCompleted: false,
    declaredAllergies: [],
    customAllergies: [],
    dietaryPreferences: [],
    ageBand: '31_45',
    cityRegion: cityRegion.trim() || 'Mumbai, Maharashtra, India',
    previouslyAssessedPrakriti: 'unknown',
    consentVersion: 'guest',
    createdAt: '',
    updatedAt: '',
  };
}
