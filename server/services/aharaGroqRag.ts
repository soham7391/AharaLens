import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { privateOrUnsafe } from '../../src/assistant/boundaries.ts';
import { actions, validatePlan, type Plan } from '../../src/assistant/intent.ts';

export interface KnowledgeEntry {
  id: string;
  type: 'ingredient' | 'additive' | 'nutrition' | 'product' | 'faq';
  title: string;
  aliases: string[];
  tags: string[];
  summary: string;
  allergens: string[];
  dietaryFlags?: Record<string, string>;
  healthyAlternative?: string;
  cautions?: string;
  confidenceNote?: string;
}

const GROQ_MODELS = ['openai/gpt-oss-120b', 'qwen/qwen3.8-27b'] as const;

const STOP_WORDS = new Set([
  'the', 'is', 'are', 'a', 'an', 'of', 'in', 'on', 'for', 'to', 'and', 'or',
  'what', 'how', 'why', 'can', 'i', 'eat', 'this', 'it', 'safe', 'good', 'bad',
  'about', 'my', 'me', 'with', 'if', 'have', 'has', 'does', 'do', 'tell',
  'explain', 'food', 'label', 'ingredient', 'give', 'recipe',
]);

let cachedKnowledge: KnowledgeEntry[] | null = null;

export function loadAharaKnowledge(): KnowledgeEntry[] {
  if (cachedKnowledge) return cachedKnowledge;
  const raw = readFileSync(resolve(process.cwd(), 'server/data/aharaKnowledge.json'), 'utf8');
  cachedKnowledge = JSON.parse(raw) as KnowledgeEntry[];
  return cachedKnowledge;
}

function normalize(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

function tokenize(text: string): string[] {
  return normalize(text)
    .split(' ')
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
}

function bigrams(str: string): Set<string> {
  const s = normalize(str).replace(/\s+/g, '');
  const out = new Set<string>();
  for (let i = 0; i < s.length - 1; i++) out.add(s.slice(i, i + 2));
  return out;
}

function diceSimilarity(a: string, b: string): number {
  const ba = bigrams(a);
  const bb = bigrams(b);
  if (ba.size === 0 || bb.size === 0) return 0;
  let overlap = 0;
  for (const g of ba) if (bb.has(g)) overlap++;
  return (2 * overlap) / (ba.size + bb.size);
}

export function retrieveAharaKnowledge(
  query: string,
  docs: KnowledgeEntry[] = loadAharaKnowledge(),
  topK = 3,
  minScore = 2.0
): { doc: KnowledgeEntry; score: number }[] {
  const normQuery = normalize(query);
  const qTokens = tokenize(query);
  if (!normQuery || qTokens.length === 0) return [];

  return docs
    .map((doc) => {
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
    })
    .filter((item) => item.score >= minScore)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}

function formatKnowledgeContext(hits: { doc: KnowledgeEntry; score: number }[]): string {
  if (hits.length === 0) {
    return '[RETRIEVED_CONTEXT]\nNo exact knowledge-base match found. Use careful general food-science reasoning without guessing unverified product formulas.';
  }
  return (
    '[RETRIEVED_CONTEXT]\n' +
    hits
      .map(({ doc }, i) => {
        const lines = [`(${i + 1}) ${doc.title} [${doc.type}]`, `Summary: ${doc.summary}`];
        if (doc.allergens?.length) lines.push(`Allergens: ${doc.allergens.join(', ')}`);
        if (doc.cautions) lines.push(`Cautions: ${doc.cautions}`);
        if (doc.healthyAlternative) lines.push(`Alternative: ${doc.healthyAlternative}`);
        return lines.join('\n');
      })
      .join('\n\n')
  );
}

function toCleanPlainText(raw: string, maxLen: number): string {
  const plain = raw
    .replace(/\r\n/g, '\n')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/https?:\/\/\S+|www\.\S+/gi, '')
    .replace(/\bPMID\b/gi, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  if (plain.length <= maxLen) return plain;
  const sliced = plain.slice(0, maxLen - 1);
  const lastSentence = Math.max(sliced.lastIndexOf('. '), sliced.lastIndexOf('। '), sliced.lastIndexOf('\n'));
  return (lastSentence > maxLen * 0.5 ? sliced.slice(0, lastSentence + 1) : sliced.trimEnd()) + '…';
}

function sanitizeParsedPlan(raw: Record<string, unknown>, isCooking: boolean, freeform = false): Plan {
  const action = typeof raw.action === 'string' && actions.includes(raw.action as Plan['action'])
    ? (raw.action as Plan['action'])
    : isCooking
    ? 'cooking'
    : 'general';

  if (action === 'decline' || action === 'clarify') {
    return validatePlan({ action, subject: '' });
  }

  const targetAction = isCooking ? 'cooking' : action === 'general' || action === 'cooking' ? action : 'general';
  const maxLen = targetAction === 'cooking' ? 2000 : freeform ? 1800 : 660;
  const answer = toCleanPlainText(typeof raw.answer === 'string' ? raw.answer : '', maxLen);

  let ingredients: string[] | undefined;
  if (targetAction === 'cooking' && Array.isArray(raw.ingredients)) {
    const cleaned = raw.ingredients
      .filter((item): item is string => typeof item === 'string')
      .map((item) => item.trim())
      .filter((item) => /^[a-zA-Z][a-zA-Z ()-]{0,45}$/.test(item))
      .slice(0, 24);
    if (cleaned.length > 0) ingredients = cleaned;
  }

  const candidate = validatePlan({
    action: targetAction,
    subject: '',
    answer,
    ...(ingredients ? { ingredients } : {}),
  });
  if (candidate.answer && privateOrUnsafe(candidate.answer)) {
    return validatePlan({ action: 'decline', subject: '' });
  }
  return candidate;
}

export async function interpretWithGroq(params: {
  question: string;
  section: string;
  language: string;
  priorQuestions?: string[];
  freeform?: boolean;
  fetchImpl?: typeof fetch;
}): Promise<Plan> {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) throw new Error('Groq unavailable');

  const isCooking = /\b(?:recipe|cook|make|prepare)\b/i.test(params.question);
  const hits = retrieveAharaKnowledge(params.question);
  const ragBlock = formatKnowledgeContext(hits);
  const langInstruction =
    params.language === 'mr'
      ? 'Reply strictly in Marathi (मराठी, Devanagari script). Never use Hindi-specific words like है or के लिए.'
      : params.language === 'hi'
      ? 'Reply strictly in Hindi (हिन्दी, Devanagari script). Never use Marathi-specific words like आहे or तुम्ही.'
      : 'Reply strictly in clear English.';

  const systemPrompt = [
    'You are Ahara, a friendly, clear, trustworthy food & nutrition label assistant.',
    'Ground your explanation in [RETRIEVED_CONTEXT] first when provided. Never invent product recipes, URLs, PMIDs, medical diagnoses, cures, or personal report/profile details.',
    'Never use phrases like "guaranteed safe", "safe to eat", "safe to consume", or "allergen-free".',
    'Write plain text only (no markdown **bold**, no # headings, no URLs).',
    langInstruction,
    isCooking
      ? 'Return valid JSON: {"action":"cooking","subject":"","answer":"concise recipe with servings, cooking time, and numbered steps under 1500 chars","ingredients":["English ingredient name"]}. Include every ingredient in English in "ingredients".'
      : params.freeform
      ? 'Return valid JSON: {"action":"general","subject":"","answer":"helpful, crisp plain-text response (100-220 words) grounded in [RETRIEVED_CONTEXT], noting any allergen cautions or practical swaps, or politely asking for the ingredient list if a specific branded product was named without ingredients"}.'
      : 'Return valid JSON: {"action":"general","subject":"","answer":"concise 2-4 sentence plain-text explanation under 550 characters including any allergen caution or practical swap"}.',
    ragBlock,
  ].join('\n\n');

  const userPayload = JSON.stringify({
    question: params.question,
    section: params.section,
    language: params.language,
    priorQuestions: params.priorQuestions ?? [],
  });

  const fetchImpl = params.fetchImpl ?? fetch;
  let lastError: unknown;

  for (const model of GROQ_MODELS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    try {
      const res = await fetchImpl('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPayload },
          ],
          temperature: 0.2,
          max_tokens: 1200,
          response_format: { type: 'json_object' },
        }),
        signal: controller.signal,
      });

      if (res.status === 429) {
        throw Object.assign(new Error('Groq rate limit'), { status: 429 });
      }
      if (!res.ok) {
        throw new Error(`Groq HTTP ${res.status}`);
      }
      const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
      const content = data?.choices?.[0]?.message?.content?.trim();
      if (!content) throw new Error('Empty Groq response');
      const parsed = JSON.parse(content) as Record<string, unknown>;
      return sanitizeParsedPlan(parsed, isCooking, Boolean(params.freeform));
    } catch (error) {
      lastError = error;
    } finally {
      clearTimeout(timer);
    }
  }

  throw lastError instanceof Error ? lastError : new Error('Groq unavailable');
}
