export interface LogEntry {
  id: string;
  product: string;
  date: string;
  ingredients: string[];
  allergy: boolean;
  crossContact: boolean;
  sample: boolean;
  incomplete: boolean;
}

export function monthBounds(year: number, month: number) {
  return [new Date(year, month, 1), new Date(year, month + 1, 1)] as const;
}

export function summarizeMonth(entries: LogEntry[], includeSamples: boolean) {
  const scans = entries.filter(s => includeSamples || !s.sample);
  const frequencies = new Map<string, { label: string; count: number }>();
  for (const scan of scans) {
    const seen = new Set<string>();
    for (const raw of scan.ingredients) {
      const label = raw.trim().replace(/\s+/g, ' ');
      const key = label.toLowerCase();
      if (!key || seen.has(key) || /^(allergen\b|may contain\b|processed in\b|manufactured in\b|contains\b)/i.test(key)) continue;
      seen.add(key);
      const current = frequencies.get(key);
      if (current) current.count++;
      else frequencies.set(key, { label, count: 1 });
    }
  }
  return {
    scans,
    allergy: scans.filter(s => s.allergy).length,
    crossContact: scans.filter(s => s.crossContact).length,
    incomplete: scans.some(s => s.incomplete),
    top: [...frequencies.values()].sort((a,b) => b.count - a.count || a.label.localeCompare(b.label)).slice(0, 5),
  };
}
