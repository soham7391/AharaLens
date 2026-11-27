import type { ClassicalDravyaRecord } from '../data/classicalCorpus.ts';
import type {
  AyurParamIngredientInsight,
  ClassicalCitation,
  EvidenceStatus,
  IdentifiedIngredient,
  StructuredClaim,
  UserProfile,
} from '../../src/types/ayurveda.ts';
import type { AyurParamRawOutput, RawCandidateClaim } from './ayurParamAdapter.ts';
import { retrieveEvidenceById } from './classicalTextService.ts';
import { doesTextConflictWithProfile } from './safetyService.ts';

const BANNED_MEDICAL_CLAIM_PATTERNS: RegExp[] = [
  /\b(?:cure|cures|cured|treat|treats|treated|heal|heals|prevent|prevents|diagnose|diagnoses|prescribe)\b/i,
  /\b(?:diabetes|hypertension|cancer|arthritis|asthma|thyroid|depression|cholesterol)\b/i,
];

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
    const resolved = retrieveEvidenceById(evId);
    if (!resolved || !classicalRecord || resolved.canonicalId !== classicalRecord.canonicalId) {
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
    resolvedCitations.push(resolved.citation);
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
      verifiedClaims: [],
      withheldClaimsCount: withheldClaims.length,
      uncertaintyMessage,
      uncertaintyMessageHi,
      citations: [],
      verificationNotes,
    };
  }

  // Gatekeep: only pass Dravyaguna attributes supported by the retrieved classical record
  const verifiedProperties = {
    ...(classicalRecord.properties.rasa
      ? { rasa: classicalRecord.properties.rasa, rasaHi: classicalRecord.properties.rasaHi }
      : {}),
    ...(classicalRecord.properties.guna
      ? { guna: classicalRecord.properties.guna, gunaHi: classicalRecord.properties.gunaHi }
      : {}),
    ...(classicalRecord.properties.virya
      ? { virya: classicalRecord.properties.virya, viryaHi: classicalRecord.properties.viryaHi }
      : {}),
    ...(classicalRecord.properties.vipaka
      ? { vipaka: classicalRecord.properties.vipaka, vipakaHi: classicalRecord.properties.vipakaHi }
      : {}),
  };

  const hasAllFour =
    Boolean(verifiedProperties.rasa) &&
    Boolean(verifiedProperties.guna) &&
    Boolean(verifiedProperties.virya) &&
    Boolean(verifiedProperties.vipaka);

  const corpusIsExpertVerified =
    classicalRecord.citations.length > 0 &&
    classicalRecord.citations.every(
      (c) => c.corpusTier === 'verified-reference' && c.expertValidated === true
    );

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
      'All model-generated claims failed deterministic evidence-ID verification and were withheld.'
    );
  } else {
    evidenceStatus = hasAllFour ? 'verified-reference' : 'partial-verified-reference';
  }

  let uncertaintyMessage: string | null = null;
  let uncertaintyMessageHi: string | null = null;
  if (withheldClaims.length > 0) {
    uncertaintyMessage = `${withheldClaims.length} unverified model claim(s) could not be resolved to valid retrieved source IDs and were withheld.`;
    uncertaintyMessageHi = `${withheldClaims.length} असत्यापित मॉडल दावे वैध स्रोत ID से मेल न खाने के कारण रोक दिए गए हैं।`;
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
    propertiesSupported: verifiedProperties,
    verifiedClaims: visibleClaims,
    withheldClaimsCount: withheldClaims.length,
    uncertaintyMessage,
    uncertaintyMessageHi,
    citations: classicalRecord.citations,
    verificationNotes,
  };
}
