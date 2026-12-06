import type {
  AllergyDietaryAlert,
  AnalysisSummaryOverview,
  AyurParamIngredientInsight,
  ClassicalCitation,
  DravyagunaPropertyKey,
  PassportMetadataVerification,
  PropertyEvidenceEntry,
  PropertyEvidenceStatus,
  ScanAnalysisReport,
  SeasonalContext,
} from '../types/ayurveda.ts';

export const DRAVYAGUNA_PROPERTY_KEYS: DravyagunaPropertyKey[] = [
  'rasa',
  'guna',
  'virya',
  'vipaka',
];

const DISALLOWED_PLACEHOLDER_HOSTS = new Set([
  'example.com',
  'www.example.com',
  'example.org',
  'www.example.org',
  'example.net',
  'localhost',
  '127.0.0.1',
  '0.0.0.0',
]);

/**
 * Validates an external citation source URL strictly.
 * Blocks javascript:, data:, relative paths, malformed strings, and placeholder domains.
 */
export function validateSafeHttpUrl(rawUrl?: string | null): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed || /\s/.test(trimmed)) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    const hostname = parsed.hostname.toLowerCase();
    if (!hostname || !hostname.includes('.') || DISALLOWED_PLACEHOLDER_HOSTS.has(hostname)) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function classifyCitationStatus(citations: ClassicalCitation[]): PropertyEvidenceStatus {
  if (!citations || citations.length === 0) {
    return 'no-verified-reference';
  }

  const allExpertValidated = citations.every(
    (c) => c.corpusTier === 'verified-reference' && c.expertValidated === true
  );

  if (!allExpertValidated) {
    return 'demo-unverified';
  }

  if (citations.some((c) => c.sourceCategory === 'secondary_dataset')) {
    return 'secondary-dataset-reference';
  }

  return 'verified-primary-source';
}

export function getPropertyValuesFromSupport(
  insight: AyurParamIngredientInsight,
  key: DravyagunaPropertyKey
): { values: string[]; valuesHi: string[] } {
  const props = insight.propertiesSupported;
  if (!props) return { values: [], valuesHi: [] };

  switch (key) {
    case 'rasa':
      return {
        values: props.rasa ?? [],
        valuesHi: props.rasaHi ?? props.rasa ?? [],
      };
    case 'guna':
      return {
        values: props.guna ?? [],
        valuesHi: props.gunaHi ?? props.guna ?? [],
      };
    case 'virya':
      return props.virya
        ? { values: [props.virya], valuesHi: [props.viryaHi || props.virya] }
        : { values: [], valuesHi: [] };
    case 'vipaka':
      return props.vipaka
        ? { values: [props.vipaka], valuesHi: [props.vipakaHi || props.vipaka] }
        : { values: [], valuesHi: [] };
  }
}

export function derivePropertyEvidenceMap(
  insight: AyurParamIngredientInsight
): Record<DravyagunaPropertyKey, PropertyEvidenceEntry> {
  if (insight.propertyEvidence) {
    return insight.propertyEvidence;
  }

  const fallbackStatus = classifyCitationStatus(insight.citations);
  const evidenceIds = insight.citations.map((c) => c.evidenceId);

  const out = {} as Record<DravyagunaPropertyKey, PropertyEvidenceEntry>;
  for (const key of DRAVYAGUNA_PROPERTY_KEYS) {
    const { values, valuesHi } = getPropertyValuesFromSupport(insight, key);
    if (values.length === 0 || insight.citations.length === 0 || insight.evidenceStatus === 'no-classical-entry' || insight.evidenceStatus === 'withheld-unverified') {
      out[key] = {
        propertyKey: key,
        status: 'no-verified-reference',
        values: [],
        valuesHi: [],
        evidenceIds: [],
        citations: [],
        missingReason:
          insight.evidenceStatus === 'withheld-unverified'
            ? 'Claims could not be grounded to valid evidence IDs and were withheld.'
            : 'No verified classical reference entry is available for this property.',
        missingReasonHi:
          insight.evidenceStatus === 'withheld-unverified'
            ? 'वैध स्रोत ID के अभाव में इस गुण के दावे रोक दिए गए हैं।'
            : 'इस गुण के लिए कोई सत्यापित शास्त्रीय संदर्भ उपलब्ध नहीं है।',
      };
    } else {
      out[key] = {
        propertyKey: key,
        status: fallbackStatus,
        values,
        valuesHi,
        evidenceIds,
        citations: insight.citations,
      };
    }
  }
  return out;
}

export function deriveMetadataVerification(
  insight: AyurParamIngredientInsight
): PassportMetadataVerification {
  if (insight.metadataVerification) {
    return insight.metadataVerification;
  }
  const citationStatus = classifyCitationStatus(insight.citations);
  return {
    botanicalStatus: insight.ingredient.botanicalName ? citationStatus : 'no-verified-reference',
    sanskritStatus: insight.ingredient.sanskritName ? citationStatus : 'no-verified-reference',
  };
}

export function getInsightBestEvidenceTier(
  insight: AyurParamIngredientInsight
): PropertyEvidenceStatus {
  const propMap = derivePropertyEvidenceMap(insight);
  const statuses = DRAVYAGUNA_PROPERTY_KEYS.map((k) => propMap[k].status);
  if (statuses.includes('verified-primary-source')) return 'verified-primary-source';
  if (statuses.includes('secondary-dataset-reference')) return 'secondary-dataset-reference';
  if (statuses.includes('demo-unverified')) return 'demo-unverified';
  return 'no-verified-reference';
}

export function deriveAnalysisSummaryOverview(params: {
  confirmedIngredients: string[];
  ingredientInsights: AyurParamIngredientInsight[];
  alerts: AllergyDietaryAlert[];
  seasonalContext: SeasonalContext;
  sourceType: 'camera_upload' | 'sample_preset' | 'manual_entry';
  ocrMode?: 'live' | 'demo';
  ocrWarnings?: string[];
  ocrWarningsHi?: string[];
}): AnalysisSummaryOverview {
  const {
    confirmedIngredients,
    ingredientInsights,
    alerts,
    seasonalContext,
    sourceType,
    ocrMode,
    ocrWarnings,
    ocrWarningsHi,
  } = params;

  const nonCrossContact = ingredientInsights.filter((i) => !i.ingredient.isCrossContactStatement);
  const crossContactNoticeCount = ingredientInsights.filter(
    (i) => i.ingredient.isCrossContactStatement
  ).length;
  const recognizedIngredientCount = nonCrossContact.filter(
    (i) => i.ingredient.category !== 'unrecognized'
  ).length;

  let verifiedPrimaryIngredientCount = 0;
  let secondarySourceIngredientCount = 0;
  let demoUnverifiedIngredientCount = 0;
  let unknownOrNoReferenceCount = 0;

  for (const insight of nonCrossContact) {
    const tier = getInsightBestEvidenceTier(insight);
    if (tier === 'verified-primary-source') verifiedPrimaryIngredientCount += 1;
    else if (tier === 'secondary-dataset-reference') secondarySourceIngredientCount += 1;
    else if (tier === 'demo-unverified') demoUnverifiedIngredientCount += 1;
    else unknownOrNoReferenceCount += 1;
  }

  const allergyAlerts = alerts.filter(
    (a) => a.severity === 'allergy' || a.severity === 'cross_contact'
  );
  const dietaryAlerts = alerts.filter((a) => a.severity === 'dietary');

  const uncertaintiesEn: string[] = [...(ocrWarnings ?? [])];
  const uncertaintiesHi: string[] = [...(ocrWarningsHi ?? [])];

  if (sourceType === 'camera_upload' && ocrMode !== 'live') {
    uncertaintiesEn.push(
      'External live OCR engine was not active; label text relied on user confirmation/entry.'
    );
    uncertaintiesHi.push(
      'बाहरी लाइव OCR इंजन सक्रिय नहीं था; सामग्री सूची उपयोगकर्ता पुष्टि पर आधारित है।'
    );
  }
  const unrecognizedCount = nonCrossContact.filter(
    (i) => i.ingredient.category === 'unrecognized'
  ).length;
  if (unrecognizedCount > 0) {
    uncertaintiesEn.push(
      `${unrecognizedCount} confirmed item(s) could not be matched to a known ingredient or additive entry.`
    );
    uncertaintiesHi.push(
      `${unrecognizedCount} पुष्ट घटक किसी ज्ञात सामग्री या योजक प्रविष्टि से मेल नहीं खा सके।`
    );
  }
  const withheldTotal = nonCrossContact.reduce((sum, i) => sum + (i.withheldClaimsCount || 0), 0);
  if (withheldTotal > 0) {
    uncertaintiesEn.push(
      `${withheldTotal} model-generated statement(s) lacked valid evidence IDs and were withheld.`
    );
    uncertaintiesHi.push(
      `${withheldTotal} मॉडल कथन वैध स्रोत ID के अभाव में रोक दिए गए।`
    );
  }

  const ocrModeUsed: AnalysisSummaryOverview['ocrModeUsed'] =
    sourceType === 'sample_preset'
      ? 'sample'
      : sourceType === 'manual_entry'
      ? 'manual'
      : ocrMode === 'live'
      ? 'live'
      : 'demo';

  const seasonalWeatherAvailability: AnalysisSummaryOverview['seasonalWeatherAvailability'] =
    seasonalContext.weatherUnavailable || seasonalContext.weatherSource === 'unavailable'
      ? 'calendar-only-unavailable'
      : seasonalContext.weatherSource === 'weatherapi'
      ? 'weatherapi-backup-live'
      : 'open-meteo-live';

  return {
    totalSubmittedCount: confirmedIngredients.length,
    recognizedIngredientCount,
    crossContactNoticeCount,
    verifiedPrimaryIngredientCount,
    secondarySourceIngredientCount,
    demoUnverifiedIngredientCount,
    unknownOrNoReferenceCount,
    declaredAllergyMatchCount: allergyAlerts.length,
    matchedAllergies: Array.from(new Set(allergyAlerts.map((a) => a.matchedIngredient))),
    dietaryAlertCount: dietaryAlerts.length,
    matchedDietaryFlags: Array.from(new Set(dietaryAlerts.map((a) => a.matchedIngredient))),
    ocrModeUsed,
    ocrUncertainties: Array.from(new Set(uncertaintiesEn)),
    ocrUncertaintiesHi: Array.from(new Set(uncertaintiesHi)),
    seasonalWeatherAvailability,
    cityRegion: seasonalContext.cityRegion,
  };
}

export function buildReportSummaryOverview(report: ScanAnalysisReport): AnalysisSummaryOverview {
  if (report.analysisSummaryOverview) {
    return report.analysisSummaryOverview;
  }
  return deriveAnalysisSummaryOverview({
    confirmedIngredients: report.confirmedIngredients,
    ingredientInsights: report.ingredientInsights,
    alerts: report.alerts,
    seasonalContext: report.seasonalContext,
    sourceType: report.sourceType,
  });
}
