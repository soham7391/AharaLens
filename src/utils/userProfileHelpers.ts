export const STANDARD_ALLERGY_IDS = new Set([
  'dairy',
  'gluten',
  'peanuts',
  'tree_nuts',
  'soy',
  'egg',
  'fish',
  'shellfish',
  'sesame',
  'mustard',
  'sulfites',
]);

export function extractFirstName(displayName?: string | null): string {
  if (!displayName) return '';
  const trimmed = displayName.trim();
  if (!trimmed) return '';
  const parts = trimmed.split(/\s+/);
  return parts[0] || trimmed;
}

export function splitAllergiesForUi(allAllergies: string[]): {
  standardAllergies: string[];
  customAllergies: string[];
} {
  const standardAllergies: string[] = [];
  const customAllergies: string[] = [];
  const seen = new Set<string>();

  for (const raw of allAllergies) {
    const cleaned = raw.trim();
    if (!cleaned) continue;
    const lower = cleaned.toLowerCase();
    if (seen.has(lower)) continue;
    seen.add(lower);

    if (STANDARD_ALLERGY_IDS.has(lower)) {
      standardAllergies.push(lower);
    } else {
      customAllergies.push(cleaned);
    }
  }

  return { standardAllergies, customAllergies };
}

export function mergeAllergiesForFirestore(
  declaredAllergies: string[],
  customAllergies: string[]
): string[] {
  const seen = new Set<string>();
  const combined: string[] = [];

  for (const item of [...declaredAllergies, ...customAllergies]) {
    const trimmed = item.trim().slice(0, 80);
    if (!trimmed) continue;
    const lower = trimmed.toLowerCase();
    if (seen.has(lower)) continue;
    seen.add(lower);
    combined.push(STANDARD_ALLERGY_IDS.has(lower) ? lower : trimmed);
    if (combined.length >= 40) break;
  }

  return combined;
}
