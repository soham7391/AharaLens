import { validBarcode, type BarcodeProduct } from '../../src/utils/barcode.ts';
import { parseIngredientListText } from './ocrService.ts';

const fields = 'code,product_name,product_name_en,brands,ingredients_text,ingredients_text_en,allergens_tags,traces_tags,nutriments';
const clean = (v: unknown) => typeof v === 'string' ? v.trim() : '';
const tags = (value: unknown) => Array.isArray(value) ? value.map(clean).filter(Boolean)
  .map(tag => tag.replace(/^en:/, '').replaceAll('-', ' ')) : [];
const amount = (n: unknown) => typeof n === 'number' && Number.isFinite(n) && n >= 0 ? n : undefined;

export async function lookupProduct(code: string, request: typeof fetch = fetch): Promise<BarcodeProduct | null> {
  if (!validBarcode(code)) throw Error('Invalid barcode');
  const response = await request('https://world.openfoodfacts.org/api/v2/product/' + code + '.json?fields=' + fields, {
    headers: { 'User-Agent': 'AharaLens/0.1 (https://github.com/soham7391/AharaLens)' },
    signal: AbortSignal.timeout(8000),
  });
  if (response.status === 404) return null;
  if (!response.ok) throw Error('Product lookup unavailable');
  const body = await response.json();
  if (body.status === 0) return null;
  const p = body.product;
  const returnedCode = clean(p?.code || body.code);
  if (!p || !validBarcode(returnedCode) || returnedCode.padStart(14,'0') !== code.padStart(14,'0')) {
    throw Error('Product code mismatch');
  }
  const text = clean(p.ingredients_text_en) || clean(p.ingredients_text);
  const entries = parseIngredientListText(text);
  const n = p.nutriments ?? {};
  return {
    code, name: (clean(p.product_name_en) || clean(p.product_name)).slice(0,200),
    brand: clean(p.brands).slice(0,150), text,
    entries: entries.length <= 100 ? entries : [],
    allergens: tags(p.allergens_tags), traces: tags(p.traces_tags),
    nutrition: { kcal: amount(n['energy-kcal_100g']), sugar: amount(n.sugars_100g), salt: amount(n.salt_100g) },
  };
}
