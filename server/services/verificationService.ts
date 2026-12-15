import type { ClassicalDravyaRecord } from '../data/classicalCorpus.ts';
import { withheldExplanation } from '../../src/utils/evidencePassport.ts';
import type {
  AyurParamIngredientInsight,
  ClassicalCitation,
  DravyagunaPropertyKey,
  EvidenceStatus,
  IdentifiedIngredient,
  PassportMetadataVerification,
  PropertyEvidenceEntry,
  PropertyEvidenceStatus,
  StructuredClaim,
  UserProfile,
} from '../../src/types/ayurveda.ts';
import {
  classifyCitationStatus,
  DRAVYAGUNA_PROPERTY_KEYS,
} from '../../src/utils/evidencePassport.ts';
import type { AyurParamRawOutput, RawCandidateClaim } from './ayurParamAdapter.ts';
import { retrieveEvidenceById } from './classicalTextService.ts';
import { doesTextConflictWithProfile } from './safetyService.ts';

const BANNED_MEDICAL_CLAIM_PATTERNS: RegExp[] = [
  /\b(?:cure|cures|cured|treat|treats|treated|heal|heals|prevent|prevents|diagnose|diagnoses|prescribe)\b/i,
  /\b(?:diabetes|hypertension|cancer|arthritis|asthma|thyroid|depression|cholesterol)\b/i,
];

function enrichCitationMetadata(
  citation: ClassicalCitation,
  record: ClassicalDravyaRecord
): ClassicalCitation {
  const defaultLicenseEn =
    citation.corpusTier === 'demo-unverified' || !citation.expertValidated
      ? 'Bundled AharaLens educational demo summary pending external edition verification.'
      : citation.sourceCategory === 'secondary_dataset'
      ? 'Reviewed secondary reference dataset entry.'
      : 'Reviewed primary-source bibliographic citation.';

  const defaultLicenseHi =
    citation.corpusTier === 'demo-unverified' || !citation.expertValidated
      ? 'बाहरी ग्रंथ-संस्करण सत्यापन की प्रतीक्षा में बंडल किया गया शैक्षिक डेमो सारांश।'
      : citation.sourceCategory === 'secondary_dataset'
      ? 'समीक्षित द्वितीयक डेटासेट संदर्भ प्रविष्टि।'
      : 'समीक्षित प्राथमिक ग्रंथ संदर्भ प्रविष्टि।';

  return {
    ...citation,
    sourceCategory:
      citation.sourceCategory ??
      (citation.corpusTier === 'verified-reference' && citation.expertValidated
        ? 'primary_classical'
        : 'demo_reference'),
    explanatoryGloss: citation.explanatoryGloss ?? record.educationalSummary,
    explanatoryGlossHi: citation.explanatoryGlossHi ?? record.educationalSummaryHi,
    licenseInfo: citation.licenseInfo ?? defaultLicenseEn,
    licenseInfoHi: citation.licenseInfoHi ?? defaultLicenseHi,
  };
}

function resolveCitationForRecord(
  evId: string,
  classicalRecord: ClassicalDravyaRecord | null
): ClassicalCitation | null {
  if (!classicalRecord || !evId || typeof evId !== 'string') return null;
  const trimmed = evId.trim();
  if (!trimmed) return null;

  // Check if global corpus owns this ID for a different ingredient
  const globalMatch = retrieveEvidenceById(trimmed);
  if (globalMatch && globalMatch.canonicalId !== classicalRecord.canonicalId) {
    return null;
  }

  const recordMatch = classicalRecord.citations.find((c) => c.evidenceId === trimmed);
  if (!recordMatch) return null;

  return enrichCitationMetadata(recordMatch, classicalRecord);
}

function verifyStructuredClaim(
  claim: RawCandidateClaim,
  classicalRecord: ClassicalDravyaRecord | null,
  profile?: UserProfile
): StructuredClaim {
  // 1. Must have at least one evidenceId
  if (!claim.evidenceIds || claim.evidenceIds.length === 0) {
    return {
      claimText: claim.claimText,
      claimTextHi: claim.claimTextHi,
      evidenceIds: [],
      ingredientId: claim.ingredientId,
      claimType: claim.claimType,
      verificationStatus: 'withheld-insufficient-evidence',
      withheldReason: 'Claim omitted because it lacked any retrieved evidenceId.',
    };
  }

  // 2. Every evidenceId must resolve to an actual retrieved source record for this ingredient
  const resolvedCitations: ClassicalCitation[] = [];
  for (const evId of claim.evidenceIds) {
    const resolvedCitation = resolveCitationForRecord(evId, classicalRecord);
    if (!resolvedCitation) {
      return {
        claimText: claim.claimText,
        claimTextHi: claim.claimTextHi,
        evidenceIds: claim.evidenceIds,
        ingredientId: claim.ingredientId,
        claimType: claim.claimType,
        verificationStatus: 'withheld-invalid-evidence',
        withheldReason: `Evidence ID "${evId}" could not be resolved to the retrieved source record.`,
      };
    }
    resolvedCitations.push(resolvedCitation);
  }

  // 3. Deterministic medical-claim and allergy-override safety filter
  const combinedText = `${claim.claimText}\n${claim.claimTextHi ?? ''}`;
  if (BANNED_MEDICAL_CLAIM_PATTERNS.some((re) => re.test(combinedText))) {
    return {
      claimText: claim.claimText,
      claimTextHi: claim.claimTextHi,
      evidenceIds: claim.evidenceIds,
      ingredientId: claim.ingredientId,
      claimType: claim.claimType,
      verificationStatus: 'withheld-invalid-evidence',
      withheldReason: 'Claim withheld by deterministic medical-claim safety policy.',
      withheldCategory: 'medical',
    };
  }

  if (profile && doesTextConflictWithProfile(combinedText, profile)) {
    return {
      claimText: claim.claimText,
      claimTextHi: claim.claimTextHi,
      evidenceIds: claim.evidenceIds,
      ingredientId: claim.ingredientId,
      claimType: claim.claimType,
      verificationStatus: 'withheld-invalid-evidence',
      withheldReason: 'Claim withheld because text conflicts with user allergy or dietary restriction.',
      withheldCategory: 'profile',
    };
  }

  // 4. Corpus tier authenticity check: demo-unverified records can NEVER become verified claims
  const allExpertVerified =
    resolvedCitations.length > 0 &&
    resolvedCitations.every(
      (c) => c.corpusTier === 'verified-reference' && c.expertValidated === true
    );

  return {
    claimText: claim.claimText,
    claimTextHi: claim.claimTextHi,
    evidenceIds: claim.evidenceIds,
    ingredientId: claim.ingredientId,
    claimType: claim.claimType,
    verificationStatus: allExpertVerified ? 'verified' : 'demo-unverified',
  };
}

function buildEmptyPropertyEvidence(
  missingReason = 'No classical Ayurvedic entry was retrieved for this item.',
  missingReasonHi = 'इस सामग्री के लिए कोई शास्त्रीय आयुर्वेदिक प्रविष्टि उपलब्ध नहीं है।'
): Record<DravyagunaPropertyKey, PropertyEvidenceEntry> {
  const out = {} as Record<DravyagunaPropertyKey, PropertyEvidenceEntry>;
  for (const key of DRAVYAGUNA_PROPERTY_KEYS) {
    out[key] = {
      propertyKey: key,
      status: 'no-verified-reference',
      values: [],
      valuesHi: [],
      evidenceIds: [],
      citations: [],
      missingReason,
      missingReasonHi,
    };
  }
  return out;
}

function getRawPropertyPair(
  record: ClassicalDravyaRecord,
  key: DravyagunaPropertyKey
): { values: string[]; valuesHi: string[] } {
  const p = record.properties;
  switch (key) {
    case 'rasa':
      return { values: p.rasa ?? [], valuesHi: p.rasaHi ?? p.rasa ?? [] };
    case 'guna':
      return { values: p.guna ?? [], valuesHi: p.gunaHi ?? p.guna ?? [] };
    case 'virya':
      return p.virya ? { values: [p.virya], valuesHi: [p.viryaHi || p.virya] } : { values: [], valuesHi: [] };
    case 'vipaka':
      return p.vipaka ? { values: [p.vipaka], valuesHi: [p.vipakaHi || p.vipaka] } : { values: [], valuesHi: [] };
  }
}

function buildPropertyEvidenceForRecord(
  record: ClassicalDravyaRecord
): Record<DravyagunaPropertyKey, PropertyEvidenceEntry> {
  const out = {} as Record<DravyagunaPropertyKey, PropertyEvidenceEntry>;

  for (const key of DRAVYAGUNA_PROPERTY_KEYS) {
    const { values, valuesHi } = getRawPropertyPair(record, key);

    if (values.length === 0) {
      out[key] = {
        propertyKey: key,
        status: 'no-verified-reference',
        values: [],
        valuesHi: [],
        evidenceIds: [],
        citations: [],
        missingReason: `No verified ${key.toUpperCase()} attribute is recorded for this ingredient. Missing properties are never inferred.`,
        missingReasonHi: `इस सामग्री के लिए ${key.toUpperCase()} का कोई प्रमाणित संदर्भ दर्ज नहीं है। अनुपस्थित गुणों का अनुमान नहीं लगाया जाता।`,
      };
      continue;
    }

    const explicitIds = record.propertyEvidenceIds?.[key];
    const targetIds =
      explicitIds !== undefined
        ? explicitIds
        : record.citations.map((c) => c.evidenceId);

    if (targetIds.length === 0) {
      out[key] = {
        propertyKey: key,
        status: 'no-verified-reference',
        values: [],
        valuesHi: [],
        evidenceIds: [],
        citations: [],
        missingReason: `No supporting evidence ID was supplied for ${key.toUpperCase()}. Property withheld.`,
        missingReasonHi: `${key.toUpperCase()} के लिए कोई समर्थक स्रोत ID उपलब्ध नहीं था, इसलिए गुण रोक दिया गया।`,
      };
      continue;
    }

    const resolvedCitations: ClassicalCitation[] = [];
    let invalidIdFound = false;
    for (const id of targetIds) {
      const cit = resolveCitationForRecord(id, record);
      if (!cit) {
        invalidIdFound = true;
        break;
      }
      resolvedCitations.push(cit);
    }

    if (invalidIdFound || resolvedCitations.length === 0) {
      out[key] = {
        propertyKey: key,
        status: 'no-verified-reference',
        values: [],
        valuesHi: [],
        evidenceIds: [],
        citations: [],
        missingReason: `Referenced evidence ID for ${key.toUpperCase()} could not be resolved to this ingredient's corpus record.`,
        missingReasonHi: `${key.toUpperCase()} के लिए दिया गया स्रोत ID इस सामग्री के कोष रिकॉर्ड से मेल नहीं खा सका।`,
      };
      continue;
    }

    const status: PropertyEvidenceStatus = classifyCitationStatus(resolvedCitations);
    out[key] = {
      propertyKey: key,
      status,
      values,
      valuesHi,
      evidenceIds: resolvedCitations.map((c) => c.evidenceId),
      citations: resolvedCitations,
    };
  }

  return out;
}

/**
 * Deterministic evidence-ID and safety verifier.
 * NOTE: This is NOT an independent AI/NLI verifier.
 * Raw model-generated prose is never passed directly to the frontend without passing structured claim verification.
 */
export function verifyIngredientInsight(
  ingredient: IdentifiedIngredient,
  classicalRecord: ClassicalDravyaRecord | null,
  rawOutput: AyurParamRawOutput,
  profile?: UserProfile
): AyurParamIngredientInsight {
  const verificationNotes: string[] = [];

  if (ingredient.isCrossContactStatement) {
    return {
      ingredient,
      evidenceStatus: 'no-classical-entry',
      inferenceMode: rawOutput.inferenceMode,
      propertiesSupported: null,
      propertyEvidence: buildEmptyPropertyEvidence(
        'Cross-contact allergen notice parsed separately. Classical Dravyaguna attributes do not apply.',
        'क्रॉस-कॉन्टैक्ट एलर्जी सूचना को अलग से पढ़ा गया है। इस पर शास्त्रीय द्रव्यगुण लागू नहीं होते।'
      ),
      metadataVerification: {
        botanicalStatus: 'no-verified-reference',
        sanskritStatus: 'no-verified-reference',
      },
      verifiedClaims: [],
      withheldClaimsCount: 0,
      uncertaintyMessage:
        'Cross-contact allergen notice parsed separately; classical Dravyaguna attributes do not apply.',
      uncertaintyMessageHi:
        'क्रॉस-कॉन्टैक्ट एलर्जी सूचना को अलग से पढ़ा गया है; इस पर शास्त्रीय द्रव्यगुण लागू नहीं होते।',
      citations: [],
      verificationNotes: ['Cross-contact statement isolated from ingredient analysis.'],
    };
  }

  // Evaluate all candidate claims through deterministic evidence-ID + safety verification
  const evaluatedClaims = rawOutput.candidateClaims.map((c) =>
    verifyStructuredClaim(c, classicalRecord, profile)
  );

  const visibleClaims = evaluatedClaims.filter(
    (c) => c.verificationStatus === 'verified' || c.verificationStatus === 'demo-unverified'
  );
  const withheldClaims = evaluatedClaims.filter(
    (c) =>
      c.verificationStatus === 'withheld-insufficient-evidence' ||
      c.verificationStatus === 'withheld-invalid-evidence'
  );

  if (!classicalRecord) {
    verificationNotes.push(
      'Rasa, Guna, Virya, and Vipaka omitted because no classical reference record was retrieved.'
    );

    const uncertaintyMessage =
      ingredient.category === 'modern_additive'
        ? 'Modern food additive: classical Ayurvedic Dravyaguna records do not exist for synthetic or refined isolates.'
        : 'No classical Ayurvedic entry was retrieved in the corpus. Claims and Dravyaguna properties are withheld rather than inferred.';

    const uncertaintyMessageHi =
      ingredient.category === 'modern_additive'
        ? 'आधुनिक खाद्य योजक: शास्त्रीय आयुर्वेदिक ग्रंथों में ऐसे योजकों की प्रविष्टि नहीं मिलती, इसलिए गुण प्रदर्शित नहीं किए गए हैं।'
        : 'कोष में इस सामग्री की शास्त्रीय प्रविष्टि उपलब्ध नहीं है। अनुमान के बजाय दावे व गुण रोक दिए गए हैं।';

    return {
      ingredient,
      evidenceStatus: 'no-classical-entry',
      inferenceMode: rawOutput.inferenceMode,
      propertiesSupported: null,
      propertyEvidence: buildEmptyPropertyEvidence(uncertaintyMessage, uncertaintyMessageHi),
      metadataVerification: {
        botanicalStatus: 'no-verified-reference',
        sanskritStatus: 'no-verified-reference',
      },
      verifiedClaims: [],
      withheldClaimsCount: withheldClaims.length,
      uncertaintyMessage,
      uncertaintyMessageHi,
      citations: [],
      verificationNotes,
    };
  }

  // Build per-property evidence independently and derive propertiesSupported only from grounded entries
  const propertyEvidence = buildPropertyEvidenceForRecord(classicalRecord);
  const enrichedCitations = classicalRecord.citations.map((c) =>
    enrichCitationMetadata(c, classicalRecord)
  );

  const verifiedProperties = {
    ...(propertyEvidence.rasa.values.length > 0
      ? { rasa: propertyEvidence.rasa.values, rasaHi: propertyEvidence.rasa.valuesHi }
      : {}),
    ...(propertyEvidence.guna.values.length > 0
      ? { guna: propertyEvidence.guna.values, gunaHi: propertyEvidence.guna.valuesHi }
      : {}),
    ...(propertyEvidence.virya.values.length > 0
      ? { virya: propertyEvidence.virya.values[0], viryaHi: propertyEvidence.virya.valuesHi[0] }
      : {}),
    ...(propertyEvidence.vipaka.values.length > 0
      ? { vipaka: propertyEvidence.vipaka.values[0], vipakaHi: propertyEvidence.vipaka.valuesHi[0] }
      : {}),
  };

  const hasAllFour = DRAVYAGUNA_PROPERTY_KEYS.every(
    (k) => propertyEvidence[k].values.length > 0 && propertyEvidence[k].status !== 'no-verified-reference'
  );

  const corpusIsExpertVerified =
    enrichedCitations.length > 0 &&
    enrichedCitations.every(
      (c) => c.corpusTier === 'verified-reference' && c.expertValidated === true
    );

  const recordCitationTier = classifyCitationStatus(enrichedCitations);
  const metadataVerification: PassportMetadataVerification = {
    botanicalStatus: ingredient.botanicalName ? recordCitationTier : 'no-verified-reference',
    sanskritStatus: ingredient.sanskritName ? recordCitationTier : 'no-verified-reference',
  };

  let evidenceStatus: EvidenceStatus;
  if (!corpusIsExpertVerified) {
    // Demo-corpus records can NEVER be presented as verified-reference or evidence-supported
    evidenceStatus = 'demo-unverified';
    verificationNotes.push(
      'DEMO / UNVERIFIED corpus entry: bundled reference summary has not passed external scholarly expert validation.'
    );
  } else if (visibleClaims.length === 0 && withheldClaims.length > 0) {
    evidenceStatus = 'withheld-unverified';
    verificationNotes.push(
      'All proposed statements were withheld after source or safety checks.'
    );
  } else {
    evidenceStatus = hasAllFour ? 'verified-reference' : 'partial-verified-reference';
  }

  let uncertaintyMessage: string | null = null;
  let uncertaintyMessageHi: string | null = null;
  const withheldCategories = [...new Set(withheldClaims.map(c => c.withheldCategory ?? 'citation'))];
  if (withheldClaims.length > 0) {
    uncertaintyMessage = withheldExplanation(withheldCategories, 'en');
    uncertaintyMessageHi = withheldExplanation(withheldCategories, 'hi');
  } else if (!corpusIsExpertVerified) {
    uncertaintyMessage =
      'DEMO / UNVERIFIED corpus: displayed summary is an unverified reference entry pending expert validation.';
    uncertaintyMessageHi =
      'DEMO / UNVERIFIED कोष: प्रदर्शित जानकारी अभी विशेषज्ञ-सत्यापित शास्त्रीय उद्धरण नहीं है।';
  }

  return {
    ingredient,
    evidenceStatus,
    inferenceMode: rawOutput.inferenceMode,
    propertiesSupported: Object.keys(verifiedProperties).length > 0 ? verifiedProperties : null,
    propertyEvidence,
    metadataVerification,
    verifiedClaims: visibleClaims,
    withheldCategories,
    withheldClaimsCount: withheldClaims.length,
    uncertaintyMessage,
    uncertaintyMessageHi,
    citations: enrichedCitations,
    verificationNotes,
  };
}
