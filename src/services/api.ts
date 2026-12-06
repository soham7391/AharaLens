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
    throw new Error((errBody as { error?: string }).error || `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export const api = {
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
