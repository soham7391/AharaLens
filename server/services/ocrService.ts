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
    .replace(/\r?\n/g, ', ')
    .replace(/^ingredients\s*:\s*/i, '')
    .replace(/\.\s*(?=(?:may\s+contain|allergen\s+advice|processed\s+in|manufactured\s+in))/gi, ', ')
    .trim();

  if (!cleaned) return [];

  // Split by commas or semicolons outside parentheses
  const tokens: string[] = [];
  let current = '';
  let depth = 0;

  for (const ch of cleaned) {
    if (ch === '(' || ch === '[') depth += 1;
    if (ch === ')' || ch === ']') depth = Math.max(0, depth - 1);

    if ((ch === ',' || ch === ';') && depth === 0) {
      if (current.trim()) tokens.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.trim()) tokens.push(current.trim());

  return tokens
    .map((item) => item.replace(/\.$/, '').trim())
    .filter((item) => item.length > 1 && item.length <= 150);
}

export function isExternalOcrConfigured(): boolean {
  return Boolean(process.env.OCR_SERVICE_URL && process.env.OCR_SERVICE_URL.trim().length > 0);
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
        const parsed =
          Array.isArray(data.ingredients) && data.ingredients.length > 0
            ? data.ingredients
            : parseIngredientListText(rawText);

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
            parsed.length === 0
              ? ['OCR completed, but no ingredient lines were automatically isolated. Please add ingredients manually.']
              : [],
          warningsHi:
            parsed.length === 0
              ? ['OCR पूरा हुआ, लेकिन सामग्री स्पष्ट रूप से अलग नहीं हो सकी। कृपया सामग्री स्वयं जोड़ें।']
              : [],
        };
      }
    } catch (error) {
      console.warn('External OCR adapter failed, falling back to safe manual/demo parser:', error);
    }
  }

  // 3. Manual / Pasted Text Fallback
  if (request.rawTextFallback && request.rawTextFallback.trim().length > 0) {
    const parsed = parseIngredientListText(request.rawTextFallback);
    return {
      mode: isExternalOcrConfigured() ? 'live' : 'demo',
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

  // 4. Uploaded Image in Demo Mode (no external OCR service connected yet)
  if (request.frontImageBase64 || request.backImageBase64) {
    const demoFallbackList: EditableIngredient[] = [];
    return {
      mode: 'demo',
      detectedProductName: request.productNameHint?.trim() || 'Uploaded Food Label',
      rawExtractedText:
        'Development/Demo Mode: External OCR engine (OCR_SERVICE_URL) is not connected. Your label image has been attached for visual reference—please enter or paste the ingredient list below to continue.',
      ingredients: demoFallbackList,
      warnings: [
        'External OCR service is not connected in Development/Demo Mode. Refer to your uploaded label preview and add or paste the ingredients below before confirming.',
      ],
      warningsHi: [
        'डेमो मोड में बाहरी OCR सेवा जुड़ी नहीं है। कृपया अपलोड किए गए लेबल को देखकर नीचे सामग्री दर्ज करें या पेस्ट करें।',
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
