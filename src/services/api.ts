import type {
  AyurvedicConcept,
  OcrExtractionRequest,
  OcrExtractionResponse,
  RecentScanSummary,
  SampleProductPreset,
  ScanAnalysisReport,
  ScanAnalysisRequest,
  SeasonalContext,
  SystemCapabilities,
  UserProfile,
} from '../types/ayurveda';

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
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
  getConcepts: () => fetchJson<{ concepts: AyurvedicConcept[] }>('/api/learn'),
  getWeather: (city?: string) =>
    fetchJson<SeasonalContext>(
      city ? `/api/weather?city=${encodeURIComponent(city)}` : '/api/weather'
    ),
  getProfile: () => fetchJson<UserProfile>('/api/profile'),
  updateProfile: (profile: Partial<UserProfile>) =>
    fetchJson<UserProfile>('/api/profile', {
      method: 'PUT',
      body: JSON.stringify(profile),
    }),
  getRecentScans: () => fetchJson<{ scans: RecentScanSummary[] }>('/api/scans'),
  getScanById: (id: string) => fetchJson<ScanAnalysisReport>(`/api/scans/${encodeURIComponent(id)}`),
  deleteScanById: (id: string) =>
    fetchJson<{ deleted: boolean }>(`/api/scans/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
  extractOcr: (payload: OcrExtractionRequest) =>
    fetchJson<OcrExtractionResponse>('/api/ocr/extract', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  analyzeConfirmedIngredients: (payload: ScanAnalysisRequest) =>
    fetchJson<ScanAnalysisReport>('/api/analyze', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};

