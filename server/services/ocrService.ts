import { GoogleGenAI } from '@google/genai';
import { withTransientRetry } from './aharaGemini.ts';
import {OcrBusy,runGeminiOcr} from './ocrCapacity.ts';
import { SAMPLE_PRODUCT_PRESETS } from '../data/sampleProducts.ts';
import type {
  EditableIngredient,
  OcrExtractionRequest,
  OcrExtractionResponse,
} from '../../src/types/ayurveda.ts';

function createIngredientId(index: number, name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '')
    .slice(0, 24);
  return `ing_${index}_${slug || 'item'}`;
}

export function parseIngredientListText(rawText: string): string[] {
  const cleaned = rawText
    .replace(/\r?\n/g, '\n')
    .replace(/^ingredients\s*:\s*/i, '')
    .replace(/\.\s*(?=(?:may\s+contain|allergen\s+advice|processed\s+in|manufactured\s+in))/gi, '\n')
    .trim();

  if (!cleaned) return [];

  // Split by commas or semicolons outside parentheses
  const tokens: string[] = [];
  let current = '';
  let depth = 0;

  for (const ch of cleaned) {
    if (ch === '(' || ch === '[') depth += 1;
    if (ch === ')' || ch === ']') depth = Math.max(0, depth - 1);

    const inNotice = ch === ',' && /^\s*(may\s+contain|allergen\s+advice|processed\s+in|manufactured\s+in|contains\b)/i.test(current);
    if ((ch === '\n' || ch === ';' || (ch === ',' && !inNotice)) && depth === 0) {
      if (current.trim()) tokens.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.trim()) tokens.push(current.trim());

  return tokens
    .map((item) => item.replace(/\.$/, '').trim())
    .filter((item) => item.length > 1 && item.length <= 1000);
}

export function isExternalOcrConfigured(): boolean {
  return Boolean(
    (process.env.OCR_SERVICE_URL && process.env.OCR_SERVICE_URL.trim().length > 0) ||
      (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 0)
  );
}

function parseImageDataUrl(raw: string): { mimeType: string; data: string } | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const dataUrlMatch = trimmed.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/s);
  if (dataUrlMatch) {
    return { mimeType: dataUrlMatch[1], data: dataUrlMatch[2].replace(/\s+/g, '') };
  }

  return { mimeType: 'image/jpeg', data: trimmed.replace(/\s+/g, '') };
}

// An explicit empty list means the provider found no panel. Never turn marketing
// text, instructions or nutrition facts into ingredients just because text exists.
export function readOcrEntries(rawText: string, entries: unknown): string[] {
  if (Array.isArray(entries)) {
    return entries.filter((x): x is string => typeof x === 'string' && !!x.trim()).map(x => x.trim());
  }
  const panel = rawText.split(/^\s*(?:ingredients?|सामग्री|घटक)\s*[:：]\s*/im)[1];
  if (!panel) return [];
  const block = panel.split(/^\s*(?:nutrition(?:al)?\b|storage\b|directions\b|serving size\b)/im)[0];
  return parseIngredientListText(block);
}

function noticeOnly(entries: string[]) {
  return entries.length > 0 && entries.every(x => /^(?:allergen|contains\b|may contain|traces of|processed in|manufactured in)/i.test(x));
}

async function extractWithGeminiVision(
  request: OcrExtractionRequest
): Promise<OcrExtractionResponse | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const parts: Array<{ text?: string; inlineData?: { mimeType: string; data: string } }> = [
    {
      text: [
        'Extract only the printed text visible on these packaged food label images.',
        'Do NOT guess, invent, or add ingredients that are not visibly printed on the label.',
        'Only list entries from a visible ingredient panel and separately printed allergen notices. Never include storage directions, marketing copy, nutrition facts or serving information.',
        'If neither panel nor allergen notice is legible, return ingredients: [] even if other text is visible.',
        'Keep "May contain..." or "Allergen advice..." statements as separate items in the ingredients array if printed.',
        'Preserve original wording and line breaks of ingredient and allergen panels in rawText. Never infer missing words.',
        'Return strict JSON only in this exact schema:',
        '{"productName":"...","rawText":"...","ingredients":["..."]}',
      ].join('\n'),
    },
  ];

  if (request.frontImageBase64) {
    const parsed = parseImageDataUrl(request.frontImageBase64);
    if (parsed) {
      parts.push({ text: 'Front label image:' }, { inlineData: parsed });
    }
  }

  if (request.backImageBase64) {
    const parsed = parseImageDataUrl(request.backImageBase64);
    if (parsed) {
      const label = request.panelCount === 2 || request.panelCount === 3
        ? `The image contains ${request.panelCount} overlapping views of one ingredient panel, stacked vertically in capture order. Match shared words across views and join wrapped lines. Read the complete list in label order, counting overlapping text only once. Preserve intentional repeated ingredients, percentages, nested lists and separate allergen warnings. Never guess across gaps.`
        : 'Back / ingredient label image:';
      parts.push({ text: label }, { inlineData: parsed });
    }
  }

  if (parts.length <= 1) return null;

  const model = process.env.GEMINI_OCR_MODEL?.trim() || 'gemini-2.5-flash';
  const ai = new GoogleGenAI({ apiKey,httpOptions:{timeout:25000,retryOptions:{attempts:1}} });

  const response = await withTransientRetry(() => ai.models.generateContent({
    model,
    contents: [{ role: 'user', parts }],
    config: {
      temperature: 0,
      responseMimeType: 'application/json',
    },
  }));

  const text = response.text?.trim() || '';
  if (!text) return null;

  const cleanedJson = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  const data = JSON.parse(cleanedJson) as {
    productName?: string;
    rawText?: string;
    ingredients?: unknown[];
  };

  const rawText = typeof data.rawText === 'string' ? data.rawText.trim() : '';
  const parsed = readOcrEntries(rawText, data.ingredients);

  return {
    mode: 'live',
    detectedProductName:
      (typeof data.productName === 'string' && data.productName.trim()) ||
      request.productNameHint?.trim() ||
      'Scanned Packaged Product',
    rawExtractedText: rawText,
    ingredients: parsed.map((name, idx) => ({
      id: createIngredientId(idx, name),
      rawText: name,
      normalizedName: name,
      confidence: 0.9,
      source: 'ocr',
    })),
    warnings:
      parsed.length === 0 || noticeOnly(parsed)
        ? ['Gemini Vision OCR completed, but no ingredient lines were clearly isolated. Please review or add ingredients manually.']
        : [],
    warningsHi:
      parsed.length === 0 || noticeOnly(parsed)
        ? ['Gemini Vision OCR पूरा हुआ, लेकिन सामग्री स्पष्ट रूप से अलग नहीं हो सकी। कृपया सामग्री की समीक्षा करें या स्वयं जोड़ें।']
        : [],
  };
}

export async function extractIngredientsFromScan(
  request: OcrExtractionRequest
): Promise<OcrExtractionResponse> {
  // 1. Sample Preset Path (clearly marked Demo Mode)
  if (request.sampleId) {
    const sample = SAMPLE_PRODUCT_PRESETS.find((p) => p.id === request.sampleId);
    if (sample) {
      return {
        mode: 'demo',
        detectedProductName: sample.productName,
        rawExtractedText: `${sample.frontLabelText}\n${sample.backIngredientText}`,
        ingredients: sample.ingredients.map((name, idx) => ({
          id: createIngredientId(idx, name),
          rawText: name,
          normalizedName: name,
          confidence: 0.96,
          source: 'sample',
        })),
        warnings: [
          'Sample label preset loaded in Development/Demo Mode. Review and edit ingredients before confirming.',
        ],
        warningsHi: [
          'डेमो मोड में सैंपल लेबल लोड किया गया है। विश्लेषण की पुष्टि करने से पहले सामग्री की समीक्षा करें।',
        ],
      };
    }
  }

  // 2. External Live OCR Adapter (when OCR_SERVICE_URL is configured on server)
  const ocrUrl = process.env.OCR_SERVICE_URL?.trim();
  const ocrKey = process.env.OCR_SERVICE_KEY?.trim();

  if (ocrUrl && (request.backImageBase64 || request.frontImageBase64)) {
    try {
      const response = await fetch(ocrUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(ocrKey ? { Authorization: `Bearer ${ocrKey}` } : {}),
        },
        body: JSON.stringify({
          frontImageBase64: request.frontImageBase64,
          backImageBase64: request.backImageBase64,
        }),
        signal: AbortSignal.timeout(15000),
      });

      if (response.ok) {
        const data = (await response.json()) as {
          productName?: string;
          rawText?: string;
          ingredients?: string[];
        };
        const rawText = data.rawText || '';
        const parsed = readOcrEntries(rawText, data.ingredients);

        return {
          mode: 'live',
          detectedProductName:
            data.productName || request.productNameHint || 'Scanned Packaged Product',
          rawExtractedText: rawText,
          ingredients: parsed.map((name, idx) => ({
            id: createIngredientId(idx, name),
            rawText: name,
            normalizedName: name,
            confidence: 0.9,
            source: 'ocr',
          })),
          warnings:
            parsed.length === 0 || noticeOnly(parsed)
              ? ['OCR completed, but no ingredient lines were automatically isolated. Please add ingredients manually.']
              : [],
          warningsHi:
            parsed.length === 0 || noticeOnly(parsed)
              ? ['OCR पूरा हुआ, लेकिन सामग्री स्पष्ट रूप से अलग नहीं हो सकी। कृपया सामग्री स्वयं जोड़ें।']
              : [],
        };
      }
    } catch (error) {
      console.warn('External OCR adapter failed, falling back to safe manual/demo parser:', error);
    }
  }

  // 2b. Gemini Vision OCR Adapter (when GEMINI_API_KEY is configured on server)
  let geminiOcrFailed = false;
  let busy=false;
  if (process.env.GEMINI_API_KEY?.trim() && (request.backImageBase64 || request.frontImageBase64)) {
    try {
      const geminiResult = await runGeminiOcr(()=>extractWithGeminiVision(request));
      if (geminiResult) return geminiResult;
    } catch (error) {
      geminiOcrFailed = true;
      busy=error instanceof OcrBusy;
      console.warn(busy?'OCR capacity unavailable':'Gemini Vision OCR failed');
    }
  }

  // 3. Manual / Pasted Text Fallback
  if (request.rawTextFallback && request.rawTextFallback.trim().length > 0) {
    const parsed = parseIngredientListText(request.rawTextFallback);
    return {
      mode: 'manual',
      detectedProductName: request.productNameHint?.trim() || 'Packaged Food Product',
      rawExtractedText: request.rawTextFallback.trim(),
      ingredients: parsed.map((name, idx) => ({
        id: createIngredientId(idx, name),
        rawText: name,
        normalizedName: name,
        confidence: 1,
        source: 'manual',
      })),
      warnings:
        parsed.length === 0
          ? ['Could not parse comma-separated ingredients from text. Add items individually below.']
          : [],
      warningsHi:
        parsed.length === 0
          ? ['पाठ से सामग्री अलग नहीं हो सकी। कृपया नीचे एक-एक करके जोड़ें।']
          : [],
    };
  }

  // 4. Uploaded Image Fallback (no external OCR service / failed Gemini OCR)
  if (request.frontImageBase64 || request.backImageBase64) {
    const demoFallbackList: EditableIngredient[] = [];
    return {
      mode: 'demo',
      detectedProductName: request.productNameHint?.trim() || 'Uploaded Food Label',
      rawExtractedText: busy?'':geminiOcrFailed
        ? 'Gemini Vision OCR could not extract text from the uploaded image (check GEMINI_API_KEY, quota, or image clarity). Please enter or paste the ingredient list below to continue.'
        : 'Development/Demo Mode: External OCR engine (OCR_SERVICE_URL / GEMINI_API_KEY) is not connected. Your label image has been attached for visual reference—please enter or paste the ingredient list below to continue.',
      ingredients: demoFallbackList,
      warnings: [
        busy?'Photo reading is busy or at its quota. Use the barcode or paste the ingredient list now. No need to retake the photo.':geminiOcrFailed
          ? 'The image could not be read. Retry with a clear photo of the ingredient panel or enter the label text below.'
          : 'External OCR service is not connected in Development/Demo Mode. Refer to your uploaded label preview and add or paste the ingredients below before confirming.',
      ],
      warningsHi: [
        busy?'फोटो सेवा व्यस्त है या सीमा पूरी हो गई है। बारकोड इस्तेमाल करें या सामग्री लिखें।':geminiOcrFailed
          ? 'तस्वीर पढ़ी नहीं जा सकी। सामग्री सूची की साफ़ तस्वीर लें या नीचे सामग्री लिखें।'
          : 'डेमो मोड में बाहरी OCR सेवा जुड़ी नहीं है। कृपया अपलोड किए गए लेबल को देखकर नीचे सामग्री दर्ज करें या पेस्ट करें।',
      ],
    };
  }

  return {
    mode: 'demo',
    detectedProductName: request.productNameHint?.trim() || 'Untitled Product',
    rawExtractedText: '',
    ingredients: [],
    warnings: ['No label image, sample preset, or ingredient text was provided.'],
    warningsHi: ['कोई लेबल छवि, सैंपल या सामग्री पाठ प्रदान नहीं किया गया।'],
  };
}
