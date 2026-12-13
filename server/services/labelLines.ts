import type { AllergyDietaryAlert } from '../../src/types/ayurveda.ts';
import { parseIngredientListText } from './ocrService.ts';

// Only quote unambiguous, complete entries. Never reconstruct a line from a correction.
export function attachLabelLines(alerts: AllergyDietaryAlert[], transcript = '') {
  if (!transcript || transcript.length > 16000) return alerts;
  const entries = new Map<string, string | null>();
  for (const line of transcript.split(/\r?\n/)) {
    if (line.length > 1000) continue;
    for (const part of parseIngredientListText(line.trim())) {
      const key = part.toLowerCase();
      const withoutPercentage = key.replace(/\s+\(\d+(?:\.\d+)?%\)$/, '');
      for (const match of new Set([key, withoutPercentage])) {
        entries.set(match, entries.has(match) ? null : line);
      }
    }
  }
  return alerts.map(alert => {
    const labelLine = entries.get(alert.matchedIngredient.trim().replace(/\.$/, '').toLowerCase());
    return labelLine && alert.matchedIngredient !== 'Profile Age Band' ? { ...alert, labelLine } : alert;
  });
}
