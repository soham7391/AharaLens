import type { BarcodeProduct } from '../utils/barcode';
import type { OcrExtractionRequest, OcrExtractionResponse, SampleProductPreset, ScanAnalysisReport, ScanAnalysisRequest } from '../types/ayurveda';

async function request<T>(path: string, payload?: unknown, signal?: AbortSignal): Promise<T> {
  const res = await fetch((location.pathname==='/guest/phone.html'?'/guest/api/':'/api/') + path, {
    signal, method: payload ? 'POST' : 'GET',
    headers: {'Content-Type':'application/json', ...accessHeaders()}, body: JSON.stringify(payload),
  });
  if (!res.ok) throw Error(res.status === 401 ? 'Reopen the invitation link.' : res.status === 429 ?
    'Preview limit reached. Try again later.' : 'Request failed. Check the image size and try again.');
  return res.json();
}
function accessHeaders(): Record<string,string> {
  const value = document.querySelector<HTMLMetaElement>('meta[name="preview-access"]')?.content;
  return value ? {'X-Preview-Access':value} : {};
}
import { applyTestProfile } from './phoneProfile';
export const api = {
  getSamples: () => request<{samples: SampleProductPreset[]}>('samples'),
  getBarcodeProduct: (code: string, signal: AbortSignal) => request<{product: BarcodeProduct | null}>('barcode/' + encodeURIComponent(code), undefined, signal),
  extractOcr: (data: OcrExtractionRequest) => request<OcrExtractionResponse>('ocr/extract', data),
  async analyzeConfirmedIngredients({profileContext,...data}: ScanAnalysisRequest) {
    const report = await request<ScanAnalysisReport>('analyze',data);
    return applyTestProfile(report,{...data,profileContext});
  },
};
