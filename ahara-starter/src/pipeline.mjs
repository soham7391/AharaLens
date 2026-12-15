import { AHARA_SYSTEM_PROMPT } from './systemPrompt.mjs';
import { formatRetrievedContext, retrieveKnowledge } from './rag.mjs';

const PRIMARY_MODEL = 'openai/gpt-oss-120b';
const FALLBACK_MODEL = 'qwen/qwen3.8-27b';

export function needsProductClarification(query, ragHitsCount) {
  const q = String(query || '').toLowerCase();
  const asksSpecificJudgment = /\b(is this|can i eat|safe for me|healthy or not|check this product|ingredients in|is .+ healthy|is .+ safe)\b/.test(q);
  const hasLabelText =
    q.length > 80 ||
    /[,:]|\bingredients\b|\benergy\b|\bsugar\b|\bsodium\b|\bprotein\b|\btrans fat\b/i.test(q);

  if (asksSpecificJudgment && !hasLabelText && ragHitsCount === 0) {
    return (
      "I don't have enough information to be certain, because I can't look up live product labels on the internet. " +
      'Could you paste the ingredient list or nutrition numbers from the packet (and mention any allergies or dietary preferences)? Once you share them, I can break them down right away.'
    );
  }
  return null;
}

export async function callGroqChat({
  model,
  messages,
  apiKey,
  timeoutMs = 8000,
  fetchImpl = fetch,
}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetchImpl('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.25,
        max_tokens: 1800,
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      throw new Error(`Groq HTTP ${res.status}`);
    }
    const data = await res.json();
    const reply = data?.choices?.[0]?.message?.content?.trim();
    if (!reply) throw new Error('Empty model response');
    return reply;
  } finally {
    clearTimeout(timer);
  }
}

export function buildOfflineRagFallback(hits) {
  if (!hits || hits.length === 0) {
    return (
      "I don't have enough information to be certain right now, and my live AI reasoning connection is unavailable. " +
      'Try asking about an ingredient or INS/E-number, paste the packet label, or retry in a few seconds.'
    );
  }

  const top = hits[0].doc;
  const parts = [
    'My live AI reasoning connection is currently unavailable, so here is what I found directly in my verified food guide:',
    `**${top.title}**\n${top.summary}`,
  ];
  if (Array.isArray(top.allergens) && top.allergens.length > 0) {
    parts.push(`**Allergen note:** ${top.allergens.join(', ')}`);
  }
  if (top.cautions) parts.push(`**What to watch for:** ${top.cautions}`);
  if (top.healthyAlternative) parts.push(`**Alternative:** ${top.healthyAlternative}`);
  return parts.join('\n\n');
}

/**
 * Runs the 4-stage Ahara conversational pipeline:
 * 1. Input guard & product-clarification check
 * 2. JSON/Firestore RAG retrieval
 * 3. Groq primary model -> fast fallback model
 * 4. Graceful RAG-only / uncertainty fallback (never fails silently)
 */
export async function respondAsAhara({
  query,
  history = [],
  userContext = '',
  knowledgeBase = [],
  groqApiKey = '',
  fetchImpl = fetch,
}) {
  const cleanQuery = String(query || '').trim();
  if (!cleanQuery) {
    return {
      reply:
        "Hi! Tell me a food, ingredient, INS/E-number, or paste a packet's ingredient list, and I'll help break it down.",
      sourceMode: 'clarification',
      matchedDocs: [],
      modelUsed: null,
    };
  }

  // Stage 1 & 2: Retrieve domain context before reasoning
  const hits = retrieveKnowledge(cleanQuery, knowledgeBase, 3, 2.0);
  const matchedDocs = hits.map((h) => ({ id: h.doc.id, title: h.doc.title, score: h.score }));

  const clarification = needsProductClarification(cleanQuery, hits.length);
  if (clarification) {
    return {
      reply: clarification,
      sourceMode: 'clarification',
      matchedDocs,
      modelUsed: null,
    };
  }

  const contextBlock = [
    userContext.trim() ? `[USER_CONTEXT]\n${userContext.trim()}` : '',
    formatRetrievedContext(hits),
  ]
    .filter(Boolean)
    .join('\n\n');

  const safeHistory = Array.isArray(history)
    ? history
        .filter((t) => t && (t.role === 'user' || t.role === 'assistant') && typeof t.content === 'string')
        .slice(-6)
        .map((t) => ({ role: t.role, content: t.content.slice(0, 1500) }))
    : [];

  const messages = [
    { role: 'system', content: `${AHARA_SYSTEM_PROMPT}\n\n${contextBlock}` },
    ...safeHistory,
    { role: 'user', content: cleanQuery.slice(0, 2500) },
  ];

  // Stage 3: Hosted free LLM reasoning (primary -> fast fallback)
  const key = String(groqApiKey || '').trim();
  if (key) {
    for (const [model, timeoutMs] of [
      [PRIMARY_MODEL, 8000],
      [FALLBACK_MODEL, 6000],
    ]) {
      try {
        const reply = await callGroqChat({ model, messages, apiKey: key, timeoutMs, fetchImpl });
        return {
          reply,
          sourceMode: hits.length > 0 ? 'rag+llm' : 'llm',
          matchedDocs,
          modelUsed: model,
        };
      } catch (err) {
        console.warn(`[Ahara Groq fallback] ${model}:`, err instanceof Error ? err.message : String(err));
      }
    }
  }

  // Stage 4: Graceful fallback
  return {
    reply: buildOfflineRagFallback(hits),
    sourceMode: hits.length > 0 ? 'rag-fallback' : 'graceful-fallback',
    matchedDocs,
    modelUsed: null,
  };
}
