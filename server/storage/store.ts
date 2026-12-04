import fs from 'node:fs';
import path from 'node:path';
import type {
  RecentScanSummary,
  ScanAnalysisReport,
  UserProfile,
} from '../../src/types/ayurveda.ts';

interface PersistedAppState {
  profile: UserProfile;
  scans: ScanAnalysisReport[];
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const DATA_FILE = path.join(DATA_DIR, 'app-state.json');

const DEFAULT_PROFILE: UserProfile = {
  declaredAllergies: [],
  customAllergies: [],
  dietaryPreferences: ['vegetarian'],
  ageBand: 'prefer_not_to_say',
  cityRegion: 'Mumbai, Maharashtra, India',
  previouslyAssessedPrakriti: 'unknown',
  updatedAt: new Date().toISOString(),
};

function loadStateFromDisk(): PersistedAppState {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<PersistedAppState>;
      return {
        profile: { ...DEFAULT_PROFILE, ...(parsed.profile ?? {}) },
        scans: Array.isArray(parsed.scans) ? parsed.scans : [],
      };
    }
  } catch (error) {
    console.warn('Could not read persisted store, initializing clean state:', error);
  }
  return {
    profile: { ...DEFAULT_PROFILE },
    scans: [],
  };
}

let memoryState: PersistedAppState = loadStateFromDisk();

function saveStateToDisk(): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(memoryState, null, 2), 'utf-8');
  } catch (error) {
    console.warn('Failed to write persisted store:', error);
  }
}

export function getProfile(): UserProfile {
  return memoryState.profile;
}

export function updateProfile(next: Partial<UserProfile>): UserProfile {
  const sanitized = Object.fromEntries(
    Object.entries(next).filter(([, value]) => value !== undefined)
  ) as Partial<UserProfile>;

  memoryState.profile = {
    ...memoryState.profile,
    ...sanitized,
    updatedAt: new Date().toISOString(),
  };
  saveStateToDisk();
  return memoryState.profile;
}

export function saveScanReport(report: ScanAnalysisReport): void {
  memoryState.scans = [report, ...memoryState.scans.filter((s) => s.id !== report.id)].slice(0, 25);
  saveStateToDisk();
}

export function listRecentScans(): RecentScanSummary[] {
  return memoryState.scans.map((scan) => ({
    id: scan.id,
    createdAt: scan.createdAt,
    productName: scan.productName,
    ingredientCount: scan.confirmedIngredients.length,
    matchedCount: scan.ingredientInsights.filter(
      (i) => i.evidenceStatus !== 'no-classical-entry'
    ).length,
    alertCount: scan.alerts.length,
    runtimeMode: scan.runtimeMode,
  }));
}

export function getScanReportById(id: string): ScanAnalysisReport | null {
  return memoryState.scans.find((s) => s.id === id) ?? null;
}

export function deleteScanReport(id: string): boolean {
  const before = memoryState.scans.length;
  memoryState.scans = memoryState.scans.filter((s) => s.id !== id);
  if (memoryState.scans.length !== before) {
    saveStateToDisk();
    return true;
  }
  return false;
}

