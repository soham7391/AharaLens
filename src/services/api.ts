import type { PaperTopic, Paper } from '../assistant/papers';
import type { Plan } from '../assistant/intent';
import {filterReply,type Ticket} from '../assistant/chatPolicy';
import { auth } from '../firebase';
import type {
  AyurvedicConcept,
  Language,
  OcrExtractionRequest,
  OcrExtractionResponse,
  SampleProductPreset,
  ScanAnalysisReport,
  ScanAnalysisRequest,
  SeasonalContext,
  SystemCapabilities,
} from '../types/ayurveda';

async function getOptionalAuthHeaders(): Promise<Record<string, string>> {
  const currentUser = auth.currentUser;
  if (!currentUser) return {};
  const token = await currentUser.getIdToken();
  return {
    Authorization: `Bearer ${token}`,
  };
}

async function fetchJson<T>(
  url: string,
  options?: RequestInit,
  requireAuth = false
): Promise<T> {
  const authHeaders = requireAuth ? await getOptionalAuthHeaders() : {};
  if (requireAuth && !authHeaders.Authorization) {
    throw new Error('Authentication required. Please sign in with Google.');
  }

  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders,
      ...(options?.headers ?? {}),
    },
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw Object.assign(new Error((errBody as { error?: string }).error || `Request failed (${res.status})`),{status:res.status});
  }
  return res.json() as Promise<T>;
}

export const api = {
  getBarcodeProduct: (code: string, signal: AbortSignal) =>
    fetchJson<{product: import('../utils/barcode').BarcodeProduct | null}>('/api/barcode/' + encodeURIComponent(code), {signal}, true),
  searchPapers: (topic:PaperTopic, signal:AbortSignal) =>
    fetchJson<{papers:Paper[]}>('/api/ahara/papers?topic='+encodeURIComponent(topic),{signal}),
  interpretQuestion: async (ticket:Ticket,signal:AbortSignal) =>
    filterReply(ticket,await fetchJson<Plan>('/api/ahara/intent', {method:'POST', body:JSON.stringify(ticket),signal}, true)),
  chatFreeform: (query:string, language:Language, signal:AbortSignal) =>
    fetchJson<Plan>('/api/ahara/chat', {method:'POST', body:JSON.stringify({query, language}), signal}, true),
  getCapabilities: () => fetchJson<SystemCapabilities>('/api/capabilities'),
  getSamples: () => fetchJson<{ samples: SampleProductPreset[] }>('/api/samples'),
  getGuestSampleDemo: (sampleId: string, lang: Language) =>
    fetchJson<ScanAnalysisReport>(
      `/api/samples/${encodeURIComponent(sampleId)}/demo?lang=${encodeURIComponent(lang)}`
    ),
  getConcepts: () => fetchJson<{ concepts: AyurvedicConcept[] }>('/api/learn'),
  getWeather: (city?: string) =>
    fetchJson<SeasonalContext>(
      city ? `/api/weather?city=${encodeURIComponent(city)}` : '/api/weather'
    ),
  extractOcr: (payload: OcrExtractionRequest) =>
    fetchJson<OcrExtractionResponse>(
      '/api/ocr/extract',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      true
    ),
  analyzeConfirmedIngredients: (payload: ScanAnalysisRequest) =>
    fetchJson<ScanAnalysisReport>(
      '/api/analyze',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      true
    ),
};
