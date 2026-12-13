import { ingredientVocabulary } from '../../server/services/ingredientIdentificationService.ts';

// Only conversational input is eligible. Never alter OCR, saved profiles or recipe entries.
const vocabulary = [...new Set([
  ...ingredientVocabulary,
  'beetroot', 'turmeric', 'ginger', 'cumin', 'pepper', 'cardamom', 'cinnamon',
  'coriander', 'fennel', 'tulsi', 'ashwagandha', 'jaggery', 'sesame', 'almond',
  'almonds', 'raisin', 'raisins', 'peanut', 'peanuts', 'gluten', 'mustard',
  'profile', 'report', 'reports', 'ingredient', 'ingredients', 'allergy',
  'allergies', 'recipe', 'recipes', 'prakriti', 'khichdi', 'research', 'history',
  'चुकंदर', 'हल्दी', 'अदरक', 'हळदी', 'दालचिनी', 'दालचीनी', 'प्रोफाइल', 'अहवाल',
])];
const known = new Set([...vocabulary, 'prakruti', 'प्रोफ़ाइल', 'प्रोफाईल', 'अहवालात', 'अहवालाचा', 'gingers', 'export', 'import',
  'support', 'better', 'bitter', 'reporter', 'receipt', 'receipts', 'finger', 'singer',
  'season', 'reason', 'peasant', 'peppery', 'gingery', 'reported', 'flower', 'wheats', 'water', 'which', 'sweet', 'other', 'their',
  'please', 'labels', 'about', 'foods', 'spice', 'where', 'there', 'start', 'share', 'vegan', 'veggie',
  'allergens', 'safety', 'health', 'should', 'bread', 'allergen', 'beetroots', 'store', 'search', 'recent', 'allergic']);

// Bounded optimal string alignment, including adjacent swapped letters.
function distance(a: string, b: string) {
  const rows = [Array.from({length: b.length + 1}, (_, i) => i)];
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(rows[i-1][j] + 1, row[j-1] + 1,
        rows[i-1][j-1] + Number(a[i-1] !== b[j-1]));
      if (i > 1 && j > 1 && a[i-1] === b[j-2] && a[i-2] === b[j-1]) {
        row[j] = Math.min(row[j], rows[i-2][j-2] + 1);
      }
    }
    rows.push(row);
  }
  return rows[a.length][b.length];
}

export function spellingSuggestion(q: string) {
  for (const match of q.matchAll(/[\p{L}\p{M}]+/gu)) {
    const word = match[0];
    if (word.length < 5 || word.length > 20 || known.has(word)) continue;
    const limit = word.length >= 8 ? 2 : 1;
    const candidates = vocabulary
      .filter(v => Math.abs(v.length - word.length) <= limit && v[0] === word[0])
      .map(v => ({v, score: distance(word, v)}))
      .filter(c => c.score <= limit)
      .sort((a,b) => a.score - b.score);
    const best = candidates[0];
    if (!best) continue;
    const tied = candidates.filter(c => c.score === best.score);
    const letters = [...word].sort().join('');
    const swapped = tied.filter(c => [...c.v].sort().join('') === letters);
    const choices = (swapped.length ? swapped : tied).map(c => ({
      term: c.v, question: q.slice(0,match.index) + c.v + q.slice(match.index + word.length),
    }));
    return {word, choices, confident: choices.length === 1 && best.score === 1 && word.length >= 6};
  }
}
