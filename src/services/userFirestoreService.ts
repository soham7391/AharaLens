import { updateProfile as updateAuthProfile, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  startAfter,
  where,
  type QueryDocumentSnapshot,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { monthBounds, type LogEntry } from '../utils/monthlyScans';
import type {
  AgeBand,
  AllergyDietaryAlert,
  Language,
  PrakritiSelfReported,
  RecentScanSummary,
  ScanAnalysisReport,
  UserProfile,
} from '../types/ayurveda';

import {
  extractFirstName,
  mergeAllergiesForFirestore,
  splitAllergiesForUi,
  STANDARD_ALLERGY_IDS,
} from '../utils/userProfileHelpers';

export {
  extractFirstName,
  mergeAllergiesForFirestore,
  splitAllergiesForUi,
  STANDARD_ALLERGY_IDS,
};

export const CONSENT_VERSION = '2026-12-v1';

function timestampToIso(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string') return value;
  return new Date().toISOString();
}

export async function fetchUserProfileDoc(uid: string): Promise<UserProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;

    const data = snap.data() as Record<string, unknown>;
    const rawAllergies = Array.isArray(data.declaredAllergies)
      ? data.declaredAllergies.filter((x): x is string => typeof x === 'string')
      : [];
    const { standardAllergies, customAllergies } = splitAllergiesForUi(rawAllergies);

    return {
      uid,
      displayName: typeof data.displayName === 'string' ? data.displayName : '',
      email: typeof data.email === 'string' ? data.email : '',
      preferredLanguage: data.preferredLanguage === 'mr' || data.preferredLanguage === 'hi' ? data.preferredLanguage : 'en',
      onboardingCompleted: data.onboardingCompleted === true,
      declaredAllergies: standardAllergies,
      customAllergies,
      dietaryPreferences: Array.isArray(data.dietaryPreferences)
        ? data.dietaryPreferences.filter((x): x is string => typeof x === 'string')
        : [],
      ageBand: (data.ageBand as AgeBand) || 'prefer_not_to_say',
      cityRegion:
        typeof data.cityRegion === 'string' && data.cityRegion.trim()
          ? data.cityRegion
          : 'Mumbai, Maharashtra, India',
      previouslyAssessedPrakriti:
        (data.previouslyAssessedPrakriti as PrakritiSelfReported) || 'unknown',
      consentVersion: typeof data.consentVersion === 'string' ? data.consentVersion : CONSENT_VERSION,
      createdAt: timestampToIso(data.createdAt),
      updatedAt: timestampToIso(data.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export interface OnboardingProfileInput {
  displayName: string;
  preferredLanguage: Language;
  ageBand: AgeBand;
  declaredAllergies: string[];
  customAllergies: string[];
  dietaryPreferences: string[];
  cityRegion: string;
  previouslyAssessedPrakriti: PrakritiSelfReported;
}

export async function createOnboardingUserProfile(
  firebaseUser: User,
  input: OnboardingProfileInput
): Promise<UserProfile> {
  const uid = firebaseUser.uid;
  const email = firebaseUser.email?.trim() || '';
  const displayName = input.displayName.trim().slice(0, 100);
  if (!displayName) {
    throw new Error('Display name is required.');
  }
  if (!email) {
    throw new Error('Verified email address is required.');
  }

  const cityRegion = (input.cityRegion.trim() || 'Mumbai, Maharashtra, India').slice(0, 120);
  const combinedAllergies = mergeAllergiesForFirestore(
    input.declaredAllergies,
    input.customAllergies
  );
  const dietaryPreferences = input.dietaryPreferences
    .map((d) => d.trim().slice(0, 60))
    .filter(Boolean)
    .slice(0, 15);

  const path = `users/${uid}`;
  try {
    if (firebaseUser.displayName !== displayName) {
      await updateAuthProfile(firebaseUser, { displayName });
    }

    await setDoc(doc(db, 'users', uid), {
      displayName,
      email,
      preferredLanguage: input.preferredLanguage,
      onboardingCompleted: true,
      ageBand: input.ageBand,
      declaredAllergies: combinedAllergies,
      dietaryPreferences,
      cityRegion,
      previouslyAssessedPrakriti: input.previouslyAssessedPrakriti,
      consentVersion: CONSENT_VERSION,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const created = await fetchUserProfileDoc(uid);
    if (created) return created;

    const { standardAllergies, customAllergies } = splitAllergiesForUi(combinedAllergies);
    return {
      uid,
      displayName,
      email,
      preferredLanguage: input.preferredLanguage,
      onboardingCompleted: true,
      declaredAllergies: standardAllergies,
      customAllergies,
      dietaryPreferences,
      ageBand: input.ageBand,
      cityRegion,
      previouslyAssessedPrakriti: input.previouslyAssessedPrakriti,
      consentVersion: CONSENT_VERSION,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateUserProfileDoc(
  firebaseUser: User,
  next: Partial<UserProfile> & { displayName: string; preferredLanguage: Language }
): Promise<UserProfile> {
  const uid = firebaseUser.uid;
  const displayName = next.displayName.trim().slice(0, 100);
  if (!displayName) {
    throw new Error('Display name is required.');
  }

  const cityRegion = (next.cityRegion?.trim() || 'Mumbai, Maharashtra, India').slice(0, 120);
  const combinedAllergies = mergeAllergiesForFirestore(
    next.declaredAllergies ?? [],
    next.customAllergies ?? []
  );
  const dietaryPreferences = (next.dietaryPreferences ?? [])
    .map((d) => d.trim().slice(0, 60))
    .filter(Boolean)
    .slice(0, 15);

  const path = `users/${uid}`;
  try {
    if (firebaseUser.displayName !== displayName) {
      await updateAuthProfile(firebaseUser, { displayName });
    }

    await updateDoc(doc(db, 'users', uid), {
      displayName,
      preferredLanguage: next.preferredLanguage,
      onboardingCompleted: true,
      ageBand: next.ageBand ?? 'prefer_not_to_say',
      declaredAllergies: combinedAllergies,
      dietaryPreferences,
      cityRegion,
      previouslyAssessedPrakriti: next.previouslyAssessedPrakriti ?? 'unknown',
      consentVersion: next.consentVersion || CONSENT_VERSION,
      updatedAt: serverTimestamp(),
    });

    const refreshed = await fetchUserProfileDoc(uid);
    if (refreshed) return refreshed;

    const { standardAllergies, customAllergies } = splitAllergiesForUi(combinedAllergies);
    return {
      uid,
      displayName,
      email: firebaseUser.email || '',
      preferredLanguage: next.preferredLanguage,
      onboardingCompleted: true,
      declaredAllergies: standardAllergies,
      customAllergies,
      dietaryPreferences,
      ageBand: next.ageBand ?? 'prefer_not_to_say',
      cityRegion,
      previouslyAssessedPrakriti: next.previouslyAssessedPrakriti ?? 'unknown',
      consentVersion: next.consentVersion || CONSENT_VERSION,
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveUserScanToFirestore(
  uid: string,
  report: ScanAnalysisReport
): Promise<void> {
  const safeId = report.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 100) || `scan_${Date.now()}`;
  const path = `users/${uid}/scans/${safeId}`;

  const matchedCount = report.ingredientInsights.filter(
    (i) => i.evidenceStatus !== 'no-classical-entry'
  ).length;

  const evidenceRefSet = new Set<string>();
  for (const insight of report.ingredientInsights) {
    for (const cite of insight.citations) {
      const label = `${cite.evidenceId}:${cite.textName}`.slice(0, 220);
      evidenceRefSet.add(label);
      if (evidenceRefSet.size >= 120) break;
    }
    if (evidenceRefSet.size >= 120) break;
  }

  const evidenceStatuses = report.ingredientInsights
    .map((i) => String(i.evidenceStatus).slice(0, 60))
    .slice(0, 100);

  const confirmedIngredients = report.confirmedIngredients
    .map((i) => i.trim().slice(0, 150))
    .filter(Boolean)
    .slice(0, 100);

  const safetyAlerts = report.alerts.slice(0, 100).map((a) => ({
    id: a.id,
    severity: a.severity,
    title: a.title,
    titleHi: a.titleHi,
    matchedIngredient: a.matchedIngredient,
    ...(a.labelLine ? { labelLine: a.labelLine } : {}),
    detail: a.detail,
    detailHi: a.detailHi,
  }));

  try {
    await setDoc(doc(db, 'users', uid, 'scans', safeId), {
      productName: (report.productName.trim() || 'Packaged Food Product').slice(0, 200),
      confirmedIngredients,
      analysisSummary: {
        id: safeId,
        productName: (report.productName.trim() || 'Packaged Food Product').slice(0, 200),
        sourceType: report.sourceType,
        barcode: report.barcode ?? null,
        nutrition: report.nutrition ?? null,
        runtimeMode: report.runtimeMode,
        corpusStatus: report.corpusStatus,
        semanticVerificationStatus: report.semanticVerificationStatus,
        modelUsed: report.modelUsed,
        pediatricRestricted: report.pediatricRestricted,
        matchedCount,
        alertCount: safetyAlerts.length,
        ingredientInsights: report.ingredientInsights,
        seasonalContext: report.seasonalContext,
        wellnessSuggestions: report.wellnessSuggestions,
        foodIdea: report.foodIdea ?? null,
        analysisSummaryOverview: report.analysisSummaryOverview ?? null,
        personalizationTransparency: report.personalizationTransparency ?? null,
        limitationsAndUncertainty: report.limitationsAndUncertainty,
        limitationsAndUncertaintyHi: report.limitationsAndUncertaintyHi,
      },
      evidenceReferences: Array.from(evidenceRefSet),
      evidenceStatuses,
      safetyAlerts,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

function docToScanReport(docId: string, data: Record<string, unknown>): ScanAnalysisReport {
  const summary = (data.analysisSummary ?? {}) as Record<string, unknown>;
  const createdAt = timestampToIso(data.createdAt);
  const productName =
    typeof data.productName === 'string'
      ? data.productName
      : typeof summary.productName === 'string'
      ? summary.productName
      : 'Packaged Food Product';
  const confirmedIngredients = Array.isArray(data.confirmedIngredients)
    ? data.confirmedIngredients.filter((x): x is string => typeof x === 'string')
    : [];
  const safetyAlerts = Array.isArray(data.safetyAlerts)
    ? (data.safetyAlerts as AllergyDietaryAlert[])
    : [];

  return {
    id: typeof summary.id === 'string' ? summary.id : docId,
    createdAt,
    productName,
    confirmedIngredients,
    sourceType: (summary.sourceType as ScanAnalysisReport['sourceType']) || 'manual_entry',
    barcode: typeof summary.barcode === 'string' ? summary.barcode : undefined,
    nutrition: (summary.nutrition ?? undefined) as ScanAnalysisReport['nutrition'],
    runtimeMode: (summary.runtimeMode as ScanAnalysisReport['runtimeMode']) || 'demo',
    corpusStatus:
      (summary.corpusStatus as ScanAnalysisReport['corpusStatus']) || 'demo-unverified',
    semanticVerificationStatus:
      (summary.semanticVerificationStatus as ScanAnalysisReport['semanticVerificationStatus']) ||
      'unavailable',
    modelUsed:
      typeof summary.modelUsed === 'string' ? summary.modelUsed : 'bharatgenai/AyurParam-2.9B',
    pediatricRestricted: Boolean(summary.pediatricRestricted),
    alerts: safetyAlerts,
    ingredientInsights: Array.isArray(summary.ingredientInsights)
      ? (summary.ingredientInsights as ScanAnalysisReport['ingredientInsights'])
      : [],
    seasonalContext: (summary.seasonalContext ?? {
      cityRegion: 'Mumbai, Maharashtra, India',
      locationName: null,
      locationRegion: null,
      locationCountry: null,
      temperatureC: null,
      humidityPercent: null,
      precipitationMm: null,
      windKph: null,
      weatherCondition: 'Unavailable',
      weatherConditionHi: 'उपलब्ध नहीं',
      weatherCode: null,
      lastUpdatedEpoch: null,
      weatherSource: 'unavailable',
      backupProviderUsed: false,
      backupProviderStatus: 'not-configured',
      weatherUnavailable: true,
      seasonalContextSource: 'calendar-ritu',
      rituName: '',
      rituNameHi: '',
      rituSanskrit: '',
      rituSummary: '',
      rituSummaryHi: '',
      seasonalConsiderations: [],
      seasonalConsiderationsHi: [],
    }) as ScanAnalysisReport['seasonalContext'],
    foodIdea: typeof summary.foodIdea === 'string' ? summary.foodIdea as ScanAnalysisReport['foodIdea'] : undefined,
    wellnessSuggestions: Array.isArray(summary.wellnessSuggestions)
      ? (summary.wellnessSuggestions as ScanAnalysisReport['wellnessSuggestions'])
      : [],
    analysisSummaryOverview:
      summary.analysisSummaryOverview && typeof summary.analysisSummaryOverview === 'object'
        ? (summary.analysisSummaryOverview as ScanAnalysisReport['analysisSummaryOverview'])
        : undefined,
    personalizationTransparency:
      summary.personalizationTransparency &&
      typeof summary.personalizationTransparency === 'object'
        ? (summary.personalizationTransparency as ScanAnalysisReport['personalizationTransparency'])
        : undefined,
    limitationsAndUncertainty: Array.isArray(summary.limitationsAndUncertainty)
      ? (summary.limitationsAndUncertainty as string[])
      : [],
    limitationsAndUncertaintyHi: Array.isArray(summary.limitationsAndUncertaintyHi)
      ? (summary.limitationsAndUncertaintyHi as string[])
      : [],
  };
}

export async function listMonth(uid: string, year: number, month: number, signal: AbortSignal) {
  const [start, end] = monthBounds(year, month);
  const entries: LogEntry[] = [];
  const base = query(collection(db, 'users', uid, 'scans'),
    where('createdAt', '>=', start), where('createdAt', '<', end), orderBy('createdAt', 'desc'));
  let cursor: QueryDocumentSnapshot | undefined;
  while (!signal.aborted) {
    const page = await getDocs(query(base, ...(cursor ? [startAfter(cursor)] : []), limit(50)));
    if (page.metadata.fromCache) throw new Error('Incomplete offline history');
    for (const row of page.docs) {
      const data = row.data();
      const source = data.analysisSummary?.sourceType;
      const flags = Array.isArray(data.safetyAlerts) ? data.safetyAlerts : [];
      entries.push({
        id: row.id, date: timestampToIso(data.createdAt), product: data.productName,
        sample: source === 'sample_preset',
        ingredients: Array.isArray(data.confirmedIngredients)
          ? data.confirmedIngredients.filter((v: unknown) => typeof v === 'string') : [],
        allergy: flags.some(a => a?.severity === 'allergy'),
        crossContact: flags.some(a => a?.severity === 'cross_contact'),
        incomplete: !source || !Array.isArray(data.safetyAlerts) || !Array.isArray(data.confirmedIngredients),
      });
    }
    if (page.size < 50) break;
    cursor = page.docs[page.size - 1];
  }
  return entries;
}

export async function listUserRecentScans(uid: string): Promise<RecentScanSummary[]> {
  const path = `users/${uid}/scans`;
  try {
    const q = query(collection(db, 'users', uid, 'scans'), orderBy('createdAt', 'desc'), limit(25));
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const data = docSnap.data() as Record<string, unknown>;
      const summary = (data.analysisSummary ?? {}) as Record<string, unknown>;
      const ingredients = Array.isArray(data.confirmedIngredients) ? data.confirmedIngredients : [];
      const alerts = Array.isArray(data.safetyAlerts) ? data.safetyAlerts : [];
      return {
        id: docSnap.id,
        createdAt: timestampToIso(data.createdAt),
        productName: typeof data.productName === 'string' ? data.productName : 'Packaged Food Product',
        ingredientCount: ingredients.length,
        matchedCount: typeof summary.matchedCount === 'number' ? summary.matchedCount : 0,
        alertCount: typeof summary.alertCount === 'number' ? summary.alertCount : alerts.length,
        runtimeMode: summary.runtimeMode === 'live' ? 'live' : 'demo',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchUserScanById(
  uid: string,
  scanId: string
): Promise<ScanAnalysisReport | null> {
  const path = `users/${uid}/scans/${scanId}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'scans', scanId));
    if (!snap.exists()) return null;
    return docToScanReport(snap.id, snap.data() as Record<string, unknown>);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function deleteUserScanById(uid: string, scanId: string): Promise<void> {
  const path = `users/${uid}/scans/${scanId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'scans', scanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function deleteAllUserStoredData(uid: string): Promise<void> {
  const scansPath = `users/${uid}/scans`;
  try {
    while (true) {
      const batchQuery = query(collection(db, 'users', uid, 'scans'), limit(50));
      const snap = await getDocs(batchQuery);
      if (snap.empty) break;
      for (const item of snap.docs) {
        await deleteDoc(doc(db, 'users', uid, 'scans', item.id));
      }
      if (snap.size < 50) break;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, scansPath);
  }

  const profilePath = `users/${uid}`;
  try {
    await deleteDoc(doc(db, 'users', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, profilePath);
  }
}

export function getActiveUserId(): string | null {
  return auth.currentUser?.uid ?? null;
}
