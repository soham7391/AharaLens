export type Language = 'en' | 'hi';

export type NavSection = 'home' | 'scan' | 'results' | 'learn' | 'profile' | 'report_issue';

export type AgeBand =
  | 'prefer_not_to_say'
  | 'under_18'
  | '18_30'
  | '31_45'
  | '46_60'
  | '60_plus';

export type PrakritiSelfReported =
  | 'unknown'
  | 'vata'
  | 'pitta'
  | 'kapha'
  | 'vata_pitta'
  | 'pitta_kapha'
  | 'vata_kapha'
  | 'tridoshic';

export type TriStateFlag = 'yes' | 'no' | 'unknown';

export interface UserProfile {
  uid?: string;
  displayName: string;
  email: string;
  preferredLanguage: Language;
  onboardingCompleted: boolean;
  declaredAllergies: string[];
  customAllergies: string[];
  dietaryPreferences: string[];
  ageBand: AgeBand;
  cityRegion: string;
  previouslyAssessedPrakriti: PrakritiSelfReported;
  consentVersion: string;
  createdAt?: string;
  updatedAt: string;
}

export interface ProfileContextPayload {
  declaredAllergies: string[];
  customAllergies: string[];
  dietaryPreferences: string[];
  ageBand: AgeBand;
  cityRegion: string;
  previouslyAssessedPrakriti: PrakritiSelfReported;
}

export type CorpusVerificationStatus = 'demo-unverified' | 'verified-corpus';

export interface SystemCapabilities {
  modelName: string;
  ayurParamConfigured: boolean;
  ayurParamMode: 'live' | 'demo' | 'misconfigured';
  ocrMode: 'live' | 'demo';
  corpusStatus: CorpusVerificationStatus;
  semanticVerificationStatus: 'available' | 'unavailable';
  semanticVerificationNote: string;
  weatherProvider: string;
}

export interface EditableIngredient {
  id: string;
  rawText: string;
  normalizedName: string;
  confidence?: number;
  source: 'ocr' | 'manual' | 'sample';
}

export interface SampleProductPreset {
  id: string;
  productName: string;
  productNameHi: string;
  brand: string;
  category: string;
  categoryHi: string;
  frontLabelText: string;
  backIngredientText: string;
  ingredients: string[];
  note: string;
  noteHi: string;
}

export interface OcrExtractionRequest {
  frontImageBase64?: string;
  backImageBase64?: string;
  rawTextFallback?: string;
  sampleId?: string;
  productNameHint?: string;
}

export interface OcrExtractionResponse {
  mode: 'live' | 'demo';
  detectedProductName: string;
  rawExtractedText: string;
  ingredients: EditableIngredient[];
  warnings: string[];
  warningsHi: string[];
}

export interface ClassicalCitation {
  evidenceId: string;
  textName: string;
  textNameHi: string;
  section: string;
  corpusTier: 'verified-reference' | 'demo-unverified';
  expertValidated: boolean;
  note: string;
}

export interface DravyagunaProperties {
  rasa?: string[];
  rasaHi?: string[];
  guna?: string[];
  gunaHi?: string[];
  virya?: string;
  viryaHi?: string;
  vipaka?: string;
  vipakaHi?: string;
}

export type EvidenceStatus =
  | 'verified-reference'
  | 'partial-verified-reference'
  | 'demo-unverified'
  | 'no-classical-entry'
  | 'withheld-unverified';

export interface MatchedComponent {
  canonicalId: string | null;
  displayName: string;
  displayNameHi: string;
  sanskritName?: string;
  sanskritNameHi?: string;
  botanicalName?: string;
  category: 'botanical_spice' | 'whole_food' | 'sweetener_fat' | 'modern_additive' | 'unrecognized';
  allergenFlags: string[];
}

export interface IdentifiedIngredient {
  rawInput: string;
  canonicalId: string | null;
  matchedComponents: MatchedComponent[];
  isCrossContactStatement: boolean;
  crossContactAllergens: string[];
  displayName: string;
  displayNameHi: string;
  sanskritName?: string;
  sanskritNameHi?: string;
  botanicalName?: string;
  category:
    | 'botanical_spice'
    | 'whole_food'
    | 'sweetener_fat'
    | 'modern_additive'
    | 'cross_contact_notice'
    | 'unrecognized';
  allergenFlags: string[];
  dietaryFlags: {
    vegan: TriStateFlag;
    vegetarian: TriStateFlag;
    jainFriendly: TriStateFlag;
    containsAddedSugar: TriStateFlag;
    highSodium: TriStateFlag;
    containsCaffeine: TriStateFlag;
  };
}

export type ClaimVerificationStatus =
  | 'verified'
  | 'demo-unverified'
  | 'withheld-insufficient-evidence'
  | 'withheld-invalid-evidence';

export interface StructuredClaim {
  claimText: string;
  claimTextHi?: string;
  evidenceIds: string[];
  ingredientId: string;
  claimType:
    | 'dravyaguna_property'
    | 'classical_summary'
    | 'culinary_context'
    | 'unmapped_notice';
  verificationStatus: ClaimVerificationStatus;
  withheldReason?: string;
}

export interface AyurParamIngredientInsight {
  ingredient: IdentifiedIngredient;
  evidenceStatus: EvidenceStatus;
  inferenceMode: 'live-ayurparam' | 'demo-ayurparam-adapter';
  propertiesSupported: DravyagunaProperties | null;
  verifiedClaims: StructuredClaim[];
  withheldClaimsCount: number;
  uncertaintyMessage: string | null;
  uncertaintyMessageHi: string | null;
  citations: ClassicalCitation[];
  verificationNotes: string[];
}

export interface AllergyDietaryAlert {
  id: string;
  severity: 'allergy' | 'cross_contact' | 'dietary' | 'caution';
  title: string;
  titleHi: string;
  matchedIngredient: string;
  detail: string;
  detailHi: string;
}

export type WeatherSource = 'open-meteo' | 'weatherapi' | 'unavailable';

export interface SeasonalContext {
  cityRegion: string;
  locationName: string | null;
  locationRegion: string | null;
  locationCountry: string | null;
  temperatureC: number | null;
  humidityPercent: number | null;
  precipitationMm: number | null;
  windKph: number | null;
  weatherCondition: string;
  weatherConditionHi: string;
  weatherCode: number | null;
  lastUpdatedEpoch: number | null;
  weatherSource: WeatherSource;
  backupProviderUsed: boolean;
  backupProviderStatus: 'configured' | 'not-configured';
  weatherUnavailable: boolean;
  seasonalContextSource: 'calendar-ritu';
  rituName: string;
  rituNameHi: string;
  rituSanskrit: string;
  rituSummary: string;
  rituSummaryHi: string;
  seasonalConsiderations: string[];
  seasonalConsiderationsHi: string[];
}

export interface WellnessSuggestion {
  title: string;
  titleHi: string;
  detail: string;
  detailHi: string;
  basis: string;
  safetyTags?: string[];
}

export interface ScanAnalysisRequest {
  productName: string;
  confirmedIngredients: string[];
  userConfirmed: boolean;
  language: Language;
  sourceType: 'camera_upload' | 'sample_preset' | 'manual_entry';
  profileContext?: Partial<ProfileContextPayload>;
}

export interface ScanAnalysisReport {
  id: string;
  createdAt: string;
  productName: string;
  confirmedIngredients: string[];
  sourceType: 'camera_upload' | 'sample_preset' | 'manual_entry';
  runtimeMode: 'live' | 'demo';
  corpusStatus: CorpusVerificationStatus;
  semanticVerificationStatus: 'available' | 'unavailable';
  modelUsed: string;
  pediatricRestricted: boolean;
  alerts: AllergyDietaryAlert[];
  ingredientInsights: AyurParamIngredientInsight[];
  seasonalContext: SeasonalContext;
  wellnessSuggestions: WellnessSuggestion[];
  limitationsAndUncertainty: string[];
  limitationsAndUncertaintyHi: string[];
}

export interface RecentScanSummary {
  id: string;
  createdAt: string;
  productName: string;
  ingredientCount: number;
  matchedCount: number;
  alertCount: number;
  runtimeMode: 'live' | 'demo';
}

export interface AyurvedicConcept {
  id: string;
  term: string;
  termHi: string;
  sanskrit: string;
  subtitle: string;
  subtitleHi: string;
  summary: string;
  summaryHi: string;
  keyElements: Array<{
    label: string;
    labelHi: string;
    description: string;
    descriptionHi: string;
  }>;
  classicalReference: string;
  classicalReferenceHi: string;
}


export type LearnAudioAssetStatus = 'bundled' | 'pending';

export interface LearnAudioLanguageAsset {
  relativePath: string;
  available: boolean;
  status: LearnAudioAssetStatus;
  script: string;
}

export interface LearnAudioConceptEntry {
  conceptId: string;
  en: LearnAudioLanguageAsset;
  hi: LearnAudioLanguageAsset;
}

export interface LearnAudioManifest {
  version: string;
  offlinePlaybackReady: boolean;
  bundledMp3Count: number;
  totalExpectedMp3Count: number;
  assets: Record<string, LearnAudioConceptEntry>;
}

