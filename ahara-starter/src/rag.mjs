const STOP_WORDS = new Set([
  'the', 'is', 'are', 'a', 'an', 'of', 'in', 'on', 'for', 'to', 'and', 'or',
  'what', 'how', 'why', 'can', 'i', 'eat', 'this', 'it', 'safe', 'good', 'bad',
  'about', 'my', 'me', 'with', 'if', 'have', 'has', 'does', 'do', 'tell',
]);

function normalize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(text) {
  return normalize(text)
    .split(' ')
    .filter((token) => token.length >= 2 && !STOP_WORDS.has(token));
}

function bigrams(str) {
  const s = normalize(str).replace(/\s+/g, '');
  const out = new Set();
  for (let i = 0; i < s.length - 1; i++) {
    out.add(s.slice(i, i + 2));
  }
  return out;
}

function diceSimilarity(a, b) {
  const ba = bigrams(a);
  const bb = bigrams(b);
  if (ba.size === 0 || bb.size === 0) return 0;
  let overlap = 0;
  for (const gram of ba) {
    if (bb.has(gram)) overlap++;
  }
  return (2 * overlap) / (ba.size + bb.size);
}

/**
 * Retrieves top-K domain knowledge entries using alias matching, weighted
 * keyword scoring, and bigram typo tolerance (no external vector DB needed).
 */
export function retrieveKnowledge(query, docs, topK = 3, minScore = 2.0) {
  const normQuery = normalize(query);
  const qTokens = tokenize(query);
  if (!normQuery || qTokens.length === 0) return [];

  const scored = docs.map((doc) => {
    let score = 0;
    const normTitle = normalize(doc.title);

    if (normTitle && normQuery.includes(normTitle)) score += 6;
    for (const alias of doc.aliases || []) {
      const normAlias = normalize(alias);
      if (normAlias && normQuery.includes(normAlias)) score += 5;
    }

    const titleTokens = new Set(tokenize(doc.title));
    const aliasTokens = new Set((doc.aliases || []).flatMap(tokenize));
    const tagTokens = new Set((doc.tags || []).flatMap(tokenize));
    const bodyTokens = new Set(tokenize(`${doc.summary || ''} ${doc.cautions || ''}`));
    const fuzzyCandidates = [...titleTokens, ...aliasTokens];

    for (const qt of qTokens) {
      if (titleTokens.has(qt)) score += 3.0;
      else if (aliasTokens.has(qt)) score += 2.5;
      else if (tagTokens.has(qt)) score += 1.8;
      else if (bodyTokens.has(qt)) score += 0.8;
      else if (qt.length >= 4) {
        for (const candidate of fuzzyCandidates) {
          if (candidate.length >= 4 && diceSimilarity(qt, candidate) >= 0.65) {
            score += 2.2;
            break;
          }
        }
      }
    }

    return { doc, score };
  });

  return scored
    .filter((entry) => entry.score >= minScore)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}

export function formatRetrievedContext(hits) {
  if (!hits || hits.length === 0) {
    return (
      '[RETRIEVED_CONTEXT]\n' +
      'No direct knowledge-base match found. Use careful general food-science reasoning ' +
      'or ask for the ingredient list if the question is about a specific packaged product.'
    );
  }

  const blocks = hits.map(({ doc }, index) => {
    const lines = [
      `(${index + 1}) ${doc.title} [${doc.type}]`,
      `Summary: ${doc.summary}`,
    ];
    if (Array.isArray(doc.allergens) && doc.allergens.length > 0) {
      lines.push(`Allergens: ${doc.allergens.join(', ')}`);
    }
    if (doc.cautions) lines.push(`Cautions: ${doc.cautions}`);
    if (doc.healthyAlternative) lines.push(`Alternative: ${doc.healthyAlternative}`);
    return lines.join('\n');
  });

  return `[RETRIEVED_CONTEXT]\n${blocks.join('\n\n')}`;
}
