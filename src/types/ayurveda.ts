export type Language = 'en' | 'hi' | 'mr';

export type NavSection = 'home' | 'scan' | 'results' | 'learn' | 'profile';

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
  chatConfigured?: boolean;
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
  source: 'ocr' | 'manual' | 'sample' | 'barcode';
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
  panelCount?: number;
  frontImageBase64?: string;
  backImageBase64?: string;
  rawTextFallback?: string;
  sampleId?: string;
  productNameHint?: string;
}

export interface OcrExtractionResponse {
  mode: 'live' | 'demo' | 'manual';
  detectedProductName: string;
  rawExtractedText: string;
  ingredients: EditableIngredient[];
  warnings: string[];
  warningsHi: string[];
}

export type SourceCategory = 'primary_classical' | 'secondary_dataset' | 'demo_reference';

export interface ClassicalCitation {
  evidenceId: string;
  textName: string;
  textNameHi: string;
  section: string;
  edition?: string;
  editionHi?: string;
  sthana?: string;
  sthanaHi?: string;
  chapter?: string;
  chapterHi?: string;
  passageId?: string;
  sanskritPassage?: string;
  explanatoryGloss?: string;
  explanatoryGlossHi?: string;
  sourceUrl?: string;
  licenseInfo?: string;
  licenseInfoHi?: string;
  attribution?: string;
  attributionHi?: string;
  sourceCategory?: SourceCategory;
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

export type DravyagunaPropertyKey = 'rasa' | 'guna' | 'virya' | 'vipaka';

export type PropertyEvidenceStatus =
  | 'verified-primary-source'
  | 'secondary-dataset-reference'
  | 'demo-unverified'
  | 'no-verified-reference';

export interface PropertyEvidenceEntry {
  propertyKey: DravyagunaPropertyKey;
  status: PropertyEvidenceStatus;
  values: string[];
  valuesHi: string[];
  evidenceIds: string[];
  citations: ClassicalCitation[];
  missingReason?: string;
  missingReasonHi?: string;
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
  withheldCategory?: 'profile' | 'medical' | 'citation';
}

export interface PassportMetadataVerification {
  botanicalStatus: PropertyEvidenceStatus;
  sanskritStatus: PropertyEvidenceStatus;
}

export interface AyurParamIngredientInsight {
  ingredient: IdentifiedIngredient;
  evidenceStatus: EvidenceStatus;
  inferenceMode: 'live-ayurparam' | 'demo-ayurparam-adapter' | 'no-retrieved-record';
  propertiesSupported: DravyagunaProperties | null;
  propertyEvidence?: Record<DravyagunaPropertyKey, PropertyEvidenceEntry>;
  metadataVerification?: PassportMetadataVerification;
  verifiedClaims: StructuredClaim[];
  withheldClaimsCount: number;
  withheldCategories?: Array<NonNullable<StructuredClaim['withheldCategory']>>;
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
  labelLine?: string;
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

export type PersonalizationFactorCategory =
  | 'traditional_textual'
  | 'user_preference'
  | 'meteorological'
  | 'deterministic_safety';

export interface WellnessSuggestion {
  title: string;
  titleHi: string;
  detail: string;
  detailHi: string;
  basis: string;
  safetyTags?: string[];
  factorCategories?: PersonalizationFactorCategory[];
  appliedFactors?: string[];
  appliedFactorsHi?: string[];
  sourceIds?: string[];
  explanation?: string;
  explanationHi?: string;
}

export interface AnalysisSummaryOverview {
  analysisMs?: number;
  totalSubmittedCount: number;
  recognizedIngredientCount: number;
  crossContactNoticeCount: number;
  verifiedPrimaryIngredientCount: number;
  secondarySourceIngredientCount: number;
  demoUnverifiedIngredientCount: number;
  unknownOrNoReferenceCount: number;
  declaredAllergyMatchCount: number;
  matchedAllergies: string[];
  dietaryAlertCount: number;
  matchedDietaryFlags: string[];
  ocrModeUsed: 'live' | 'demo' | 'manual' | 'sample' | 'barcode';
  ocrUncertainties: string[];
  ocrUncertaintiesHi: string[];
  seasonalWeatherAvailability: 'open-meteo-live' | 'weatherapi-backup-live' | 'calendar-only-unavailable';
  cityRegion: string;
}

export interface PersonalizationContextUsed {
  dietaryPreferencesUsed: string[];
  declaredAllergiesUsed: string[];
  ageBandUsed: AgeBand | null;
  ageBandReason?: string;
  ageBandReasonHi?: string;
  prakritiUsed: PrakritiSelfReported | null;
  locationUsed: string | null;
  weatherObserved: boolean;
  temperatureC: number | null;
  humidityPercent: number | null;
  weatherCondition: string | null;
  weatherConditionHi: string | null;
  temperatureInfluencedSuggestion: boolean;
  rituUsed: string | null;
  rituUsedHi: string | null;
  pediatricSafetyApplied: boolean;
}

export interface PersonalizationTransparency {
  contextUsed: PersonalizationContextUsed;
  omittedFieldsNote: string;
  omittedFieldsNoteHi: string;
}

export interface ScanAnalysisRequest {
  barcode?: string;
  labelTranscript?: string;
  productName: string;
  confirmedIngredients: string[];
  userConfirmed: boolean;
  language: Language;
  sourceType: ScanAnalysisReport['sourceType'];
  ocrWarnings?: string[];
  ocrWarningsHi?: string[];
  ocrMode?: 'live' | 'demo';
  profileContext?: Partial<ProfileContextPayload>;
}

export interface ScanAnalysisReport {
  nutrition?: import('../utils/nutrition').Panel;
  barcode?: string;
  foodIdea?: import('../data/foodAlternatives').FoodIdea;
  id: string;
  createdAt: string;
  productName: string;
  confirmedIngredients: string[];
  sourceType: 'camera_upload' | 'sample_preset' | 'manual_entry' | 'barcode';
  runtimeMode: 'live' | 'demo';
  corpusStatus: CorpusVerificationStatus;
  semanticVerificationStatus: 'available' | 'unavailable';
  modelUsed: string;
  pediatricRestricted: boolean;
  alerts: AllergyDietaryAlert[];
  ingredientInsights: AyurParamIngredientInsight[];
  seasonalContext: SeasonalContext;
  wellnessSuggestions: WellnessSuggestion[];
  analysisSummaryOverview?: AnalysisSummaryOverview;
  personalizationTransparency?: PersonalizationTransparency;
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

