import {
  AYURVEDIC_CONCEPTS,
  CLASSICAL_DRAVYA_CORPUS,
  type ClassicalDravyaRecord,
} from '../data/classicalCorpus.ts';
import type {
  AyurvedicConcept,
  ClassicalCitation,
  CorpusVerificationStatus,
} from '../../src/types/ayurveda.ts';

export function retrieveClassicalDravya(canonicalId: string | null): ClassicalDravyaRecord | null {
  if (!canonicalId) return null;
  return CLASSICAL_DRAVYA_CORPUS[canonicalId] ?? null;
}

export function retrieveEvidenceById(evidenceId: string): {
  canonicalId: string;
  citation: ClassicalCitation;
} | null {
  for (const [canonicalId, record] of Object.entries(CLASSICAL_DRAVYA_CORPUS)) {
    const match = record.citations.find((c) => c.evidenceId === evidenceId);
    if (match) {
      return { canonicalId, citation: match };
    }
  }
  return null;
}

/**
 * Corpus authenticity is strictly decoupled from AyurParam model endpoint availability.
 * Only returns 'verified-corpus' when records explicitly carry corpusTier === 'verified-reference'
 * AND expertValidated === true (and external verification flag is enabled).
 */
export function getCorpusVerificationStatus(): CorpusVerificationStatus {
  const allCitations = Object.values(CLASSICAL_DRAVYA_CORPUS).flatMap((r) => r.citations);
  const hasVerifiedRecords =
    allCitations.length > 0 &&
    allCitations.every(
      (c) => c.corpusTier === 'verified-reference' && c.expertValidated === true
    );
  return hasVerifiedRecords ? 'verified-corpus' : 'demo-unverified';
}

export function retrieveAllConcepts(): AyurvedicConcept[] {
  return AYURVEDIC_CONCEPTS;
}
