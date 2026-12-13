export const keys = ['vata', 'pitta', 'kapha'] as const;
export type Dosha = typeof keys[number];

export function scorePrakriti(answers: readonly Dosha[]) {
  if (answers.length !== 21 || Array.from(answers).some(a => !keys.includes(a))) return null;
  const counts = { vata: 0, pitta: 0, kapha: 0 };
  for (const answer of answers) counts[answer]++;
  const ordered = [...keys].sort((a, b) => counts[b] - counts[a]);
  const [first, second, last] = ordered.map(k => counts[k]);
  // 8/21 is 38.095%. Avoid assigning a category that depends on rounding.
  const pattern = first >= 11 ? ordered.slice(0, 1)
    : first === 7 ? ordered
    : (first === 8 && last >= 6) || second === last ? []
    : ordered.slice(0, 2);
  return { counts, pattern };
}
