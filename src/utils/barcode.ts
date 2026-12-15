export function validBarcode(code: string) {
  if (!/^(?:\d{8}|\d{12,14})$/.test(code) || /^0+$/.test(code)) return false;
  const sum = [...code].reverse().reduce((n, digit, i) => n + Number(digit) * (i % 2 ? 3 : 1), 0);
  return sum % 10 === 0;
}

export interface BarcodeProduct {
  code: string;
  name: string;
  brand: string;
  text: string;
  entries: string[];
  allergens: string[];
  traces: string[];
  nutrition: { kcal?: number; sugar?: number; salt?: number };
}

export const productUrl = (code: string) => 'https://world.openfoodfacts.org/product/' + encodeURIComponent(code);
