import type { ClassicalDravyaRecord } from '../data/classicalCorpus.ts';
import type {
  DravyagunaProperties,
  IdentifiedIngredient,
  Language,
  StructuredClaim,
} from '../../src/types/ayurveda.ts';

export interface RawCandidateClaim {
  claimText: string;
  claimTextHi?: string;
  evidenceIds: string[];
  ingredientId: string;
  claimType: StructuredClaim['claimType'];
}

export interface AyurParamRawOutput {
  inferenceMode: 'live-ayurparam' | 'demo-ayurparam-adapter' | 'no-retrieved-record';
  modelId: string;
  candidateProperties: DravyagunaProperties | null;
  candidateClaims: RawCandidateClaim[];
}

export interface AyurParamConfigStatus {
  configured: boolean;
  modelName: string;
  mode: 'live' | 'demo' | 'misconfigured';
  maxConcurrency: number;
  maxRetries: number;
  timeoutMs: number;
}

export class AyurParamServiceError extends Error {
  public readonly statusCode: number;
  public readonly code: 'ENDPOINT_UNCONFIGURED' | 'INFERENCE_FAILED' | 'INVALID_RESPONSE';

  constructor(
    message: string,
    statusCode = 502,
    code: 'ENDPOINT_UNCONFIGURED' | 'INFERENCE_FAILED' | 'INVALID_RESPONSE' = 'INFERENCE_FAILED'
  ) {
    super(message);
    this.name = 'AyurParamServiceError';
    this.statusCode = statusCode;
    this.code = code;
  }
}

class ConcurrencyQueue {
  private activeCount = 0;
  private readonly queue: Array<() => void> = [];

  async run<T>(limit: number, task: () => Promise<T>): Promise<T> {
    const safeLimit = Math.max(1, limit);
    if (this.activeCount >= safeLimit) {
      await new Promise<void>((resolve) => this.queue.push(resolve));
    }
    this.activeCount += 1;
    try {
      return await task();
    } finally {
      this.activeCount -= 1;
      const next = this.queue.shift();
      if (next) next();
    }
  }
}

interface CacheEntry {
  expiresAt: number;
  value: AyurParamRawOutput;
}

const requestQueue = new ConcurrencyQueue();
const inferenceCache = new Map<string, CacheEntry>();
const inFlightRequests = new Map<string, Promise<AyurParamRawOutput>>();

export function clearAyurParamCache(): void {
  inferenceCache.clear();
  inFlightRequests.clear();
}

export function getAyurParamConfigStatus(): AyurParamConfigStatus {
  const url = process.env.AYURPARAM_API_URL?.trim() || '';
  const explicitMode = process.env.AYURPARAM_MODE?.trim().toLowerCase();
  const modelName = process.env.AYURPARAM_MODEL_ID?.trim() || 'bharatgenai/AyurParam-2.9B';

  const maxConcurrency = Math.max(1, Number(process.env.AYURPARAM_MAX_CONCURRENCY || 2) || 2);
  const maxRetries = Math.max(0, Number(process.env.AYURPARAM_MAX_RETRIES || 2) || 0);
  const timeoutMs = Math.max(1000, Number(process.env.AYURPARAM_TIMEOUT_MS || 15000) || 15000);

  if (explicitMode === 'demo') {
    return {
      configured: Boolean(url),
      modelName,
      mode: 'demo',
      maxConcurrency,
      maxRetries,
      timeoutMs,
    };
  }

  if (explicitMode === 'live' && !url) {
    return {
      configured: false,
      modelName,
      mode: 'misconfigured',
      maxConcurrency,
      maxRetries,
      timeoutMs,
    };
  }

  return {
    configured: Boolean(url),
    modelName,
    mode: url ? 'live' : 'demo',
    maxConcurrency,
    maxRetries,
    timeoutMs,
  };
}

function buildGroundedPrompt(
  ingredient: IdentifiedIngredient,
  classicalRecord: ClassicalDravyaRecord | null,
  language: Language
): string {
  const retrievedContext = classicalRecord
    ? JSON.stringify({
        ingredientId: classicalRecord.canonicalId,
        sanskritName: classicalRecord.sanskritName,
        botanicalName: classicalRecord.botanicalName,
        properties: classicalRecord.properties,
        evidenceRecords: classicalRecord.citations.map((c) => ({
          evidenceId: c.evidenceId,
          textName: c.textName,
          section: c.section,
          corpusTier: c.corpusTier,
        })),
      })
    : 'NO_CLASSICAL_RECORD_FOUND';

  return [
    'You are AyurParam-2.9B operating inside an evidence-grounded food ingredient literacy platform.',
    'STRICT RULES:',
    '1. Do NOT invent Rasa, Guna, Virya, Vipaka, or evidenceIds.',
    '2. Every claim MUST include evidenceIds from Retrieved Classical Record. If NO_CLASSICAL_RECORD_FOUND, return {"claims":[]}.',
    '3. Do NOT make medical, curative, or disease-treatment claims.',
    '4. Return valid JSON ONLY with schema: {"claims":[{"claimText":"...","claimTextHi":"...","evidenceIds":["..."],"claimType":"classical_summary"|"culinary_context"}]}',
    `Preferred language emphasis: ${language === 'hi' ? 'Hindi & English' : 'English & Hindi'}`,
    `Ingredient: ${ingredient.displayName} (raw label: "${ingredient.rawInput}", category: ${ingredient.category})`,
    `Retrieved Classical Record: ${retrievedContext}`,
  ].join('\n');
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchExternalWithRetry(
  url: string,
  init: RequestInit,
  timeoutMs: number,
  maxRetries: number,
  retryDelayMs: number
): Promise<Response> {
  let lastError: unknown;

  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    try {
      const response = await fetch(url, {
        ...init,
        signal: AbortSignal.timeout(timeoutMs),
      });

      // Retry only on transient HTTP 429 or 5xx responses
      if ((response.status === 429 || response.status >= 500) && attempt < maxRetries) {
        await sleep(retryDelayMs * (attempt + 1));
        continue;
      }

      return response;
    } catch (error) {
      lastError = error;
      if (attempt < maxRetries) {
        await sleep(retryDelayMs * (attempt + 1));
        continue;
      }
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error('External AyurParam request failed after retries.');
}

async function callExternalAyurParamServer(
  ingredient: IdentifiedIngredient,
  classicalRecord: ClassicalDravyaRecord | null,
  language: Language,
  status: AyurParamConfigStatus
): Promise<AyurParamRawOutput> {
  const apiUrl = process.env.AYURPARAM_API_URL?.trim();
  if (!apiUrl) {
    throw new AyurParamServiceError(
      'AYURPARAM_API_URL is not configured for live inference.',
      503,
      'ENDPOINT_UNCONFIGURED'
    );
  }

  const apiKey = process.env.AYURPARAM_API_KEY?.trim();
  const format = (process.env.AYURPARAM_API_FORMAT?.trim() || 'openai').toLowerCase();
  const retryDelayMs = Math.max(50, Number(process.env.AYURPARAM_RETRY_DELAY_MS || 300) || 300);
  const prompt = buildGroundedPrompt(ingredient, classicalRecord, language);
  const ingredientId = ingredient.canonicalId || ingredient.rawInput.toLowerCase();

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (apiKey) {
    headers.Authorization = `Bearer ${apiKey}`;
  }

  const local = format === 'llama-completion';
  const body = local && classicalRecord
    ? JSON.stringify({
        prompt: [
          '<context> ' + classicalRecord.displayName + ' (' + classicalRecord.sanskritName + ')',
          'A. ' + (language === 'hi' ? classicalRecord.educationalSummaryHi : classicalRecord.educationalSummary),
          'B. ' + (language === 'hi' ? classicalRecord.culinaryRoleNoteHi : classicalRecord.culinaryRoleNote),
          'C. Neither passage is relevant.',
          '<user> ' + (language === 'hi'
            ? 'इस सामग्री के पारंपरिक खाद्य उपयोग को सबसे अच्छी तरह कौन सा अंश समझाता है? केवल A, B या C चुनें।'
            : 'Which passage best explains the traditional food use of this ingredient? Select only A, B or C.'),
          '<assistant>',
        ].join('\n'),
        grammar: 'root ::= [ABC]',
        n_predict: 1, temperature: 0, stream: false, cache_prompt: true,
      })
    : format === 'custom'
      ? JSON.stringify({
          model: status.modelName,
          ingredient: ingredient.displayName,
          rawInput: ingredient.rawInput,
          classicalRecord,
          language,
          prompt,
        })
      : JSON.stringify({
          model: status.modelName,
          temperature: 0.1,
          max_tokens: 450,
          messages: [
            {
              role: 'system',
              content:
                'You are AyurParam-2.9B, an Ayurveda-specific assistant. Return JSON {"claims":[...]} referencing only provided evidenceIds. Never fabricate citations or medical claims.',
            },
            { role: 'user', content: prompt },
          ],
        });

  let response: Response;
  try {
    response = await fetchExternalWithRetry(
      apiUrl,
      { method: 'POST', headers, body },
      status.timeoutMs,
      status.maxRetries,
      retryDelayMs
    );
  } catch (error) {
    throw new AyurParamServiceError(
      `AyurParam-2.9B endpoint unavailable: ${error instanceof Error ? error.message : 'Network error'}`,
      503,
      'INFERENCE_FAILED'
    );
  }

  if (!response.ok) {
    throw new AyurParamServiceError(
      `AyurParam-2.9B inference server returned HTTP ${response.status}`,
      502,
      'INFERENCE_FAILED'
    );
  }

  let payload: Record<string, unknown>;
  try {
    payload = (await response.json()) as Record<string, unknown>;
  } catch {
    throw new AyurParamServiceError(
      'AyurParam-2.9B returned non-JSON response payload.',
      502,
      'INVALID_RESPONSE'
    );
  }

  if (local && classicalRecord) {
    const choice = typeof payload.content === 'string' ? payload.content.trim() : '';
    if (!['A', 'B', 'C'].includes(choice)) {
      throw new AyurParamServiceError('Invalid local passage selection.', 502, 'INVALID_RESPONSE');
    }
    const culinary = choice === 'B';
    return {
      inferenceMode: 'live-ayurparam',
      modelId: status.modelName,
      candidateProperties: classicalRecord.properties,
      candidateClaims: choice === 'C' ? [] : [{
        claimText: culinary ? classicalRecord.culinaryRoleNote : classicalRecord.educationalSummary,
        claimTextHi: culinary ? classicalRecord.culinaryRoleNoteHi : classicalRecord.educationalSummaryHi,
        evidenceIds: classicalRecord.citations.map(c => c.evidenceId),
        ingredientId, claimType: culinary ? 'culinary_context' : 'classical_summary',
      }],
    };
  }
  let parsedClaims: unknown = payload.claims;
  if (!Array.isArray(parsedClaims)) {
    let contentText = '';
    if (Array.isArray(payload.choices) && payload.choices.length > 0) {
      const first = payload.choices[0] as { message?: { content?: string }; text?: string };
      contentText = first.message?.content || first.text || '';
    } else if (typeof payload.output === 'string') {
      contentText = payload.output;
    }

    const jsonMatch = contentText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      try {
        const inner = JSON.parse(jsonMatch[0]) as { claims?: unknown };
        parsedClaims = inner.claims;
      } catch {
        throw new AyurParamServiceError(
          'AyurParam-2.9B returned malformed JSON claims.',
          502,
          'INVALID_RESPONSE'
        );
      }
    } else if (contentText.trim().length > 0) {
      // Unstructured free-text model output is converted into an ungrounded candidate claim
      // so verificationService explicitly withholds it instead of passing raw text through.
      parsedClaims = [
        {
          claimText: contentText.trim(),
          evidenceIds: [],
          claimType: 'classical_summary',
        },
      ];
    } else {
      throw new AyurParamServiceError(
        'AyurParam-2.9B returned an empty inference payload.',
        502,
        'INVALID_RESPONSE'
      );
    }
  }

  const candidateClaims: RawCandidateClaim[] = Array.isArray(parsedClaims)
    ? parsedClaims
        .filter((c): c is Record<string, unknown> => Boolean(c && typeof c === 'object'))
        .map((c): RawCandidateClaim => {
          const claimType: StructuredClaim['claimType'] =
            c.claimType === 'culinary_context' ||
            c.claimType === 'dravyaguna_property' ||
            c.claimType === 'unmapped_notice'
              ? c.claimType
              : 'classical_summary';
          return {
            claimText: typeof c.claimText === 'string' ? c.claimText.trim() : '',
            claimTextHi: typeof c.claimTextHi === 'string' ? c.claimTextHi.trim() : undefined,
            evidenceIds: Array.isArray(c.evidenceIds)
              ? c.evidenceIds.filter((id): id is string => typeof id === 'string')
              : [],
            ingredientId,
            claimType,
          };
        })
        .filter((c) => c.claimText.length > 0)
    : [];

  return {
    inferenceMode: 'live-ayurparam',
    modelId: status.modelName,
    candidateProperties: classicalRecord ? classicalRecord.properties : null,
    candidateClaims,
  };
}

function buildDemoOutput(
  ingredient: IdentifiedIngredient,
  classicalRecord: ClassicalDravyaRecord | null,
  modelId: string
): AyurParamRawOutput {
  const ingredientId = ingredient.canonicalId || ingredient.rawInput.toLowerCase();

  if (classicalRecord) {
    const evidenceIds = classicalRecord.citations.map((c) => c.evidenceId);
    return {
      inferenceMode: 'demo-ayurparam-adapter',
      modelId,
      candidateProperties: classicalRecord.properties,
      candidateClaims: [
        {
          claimText: classicalRecord.educationalSummary,
          claimTextHi: classicalRecord.educationalSummaryHi,
          evidenceIds,
          ingredientId,
          claimType: 'classical_summary',
        },
        {
          claimText: classicalRecord.culinaryRoleNote,
          claimTextHi: classicalRecord.culinaryRoleNoteHi,
          evidenceIds,
          ingredientId,
          claimType: 'culinary_context',
        },
      ],
    };
  }

  return {
    inferenceMode: 'demo-ayurparam-adapter',
    modelId,
    candidateProperties: null,
    candidateClaims: [],
  };
}

export async function runAyurParamInference(
  ingredient: IdentifiedIngredient,
  classicalRecord: ClassicalDravyaRecord | null,
  language: Language
): Promise<AyurParamRawOutput> {
  const status = getAyurParamConfigStatus();

  if (status.mode === 'misconfigured') {
    throw new AyurParamServiceError(
      'AYURPARAM_MODE is set to "live" but AYURPARAM_API_URL is missing.',
      503,
      'ENDPOINT_UNCONFIGURED'
    );
  }

  if (status.mode === 'demo') {
    return buildDemoOutput(ingredient, classicalRecord, status.modelName);
  }

  const format = process.env.AYURPARAM_API_FORMAT?.trim().toLowerCase();
  if (format === 'llama-completion' && (!classicalRecord || !classicalRecord.citations.length || ingredient.isCrossContactStatement)) {
    return { inferenceMode: 'no-retrieved-record', modelId: status.modelName, candidateProperties: null, candidateClaims: [] };
  }
  const evidenceKey = classicalRecord
    ? classicalRecord.citations.map((c) => c.evidenceId).join(',')
    : 'none';
  const cacheKey = `${format}|${process.env.AYURPARAM_API_URL}|${status.modelName}|${ingredient.canonicalId || ingredient.rawInput.toLowerCase()}|${evidenceKey}|${language}`;
  const cacheTtlMs = Math.max(0, Number(process.env.AYURPARAM_CACHE_TTL_MS ?? 300000) || 0);

  const cached = inferenceCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.value;
  }

  const existingInFlight = inFlightRequests.get(cacheKey);
  if (existingInFlight) {
    return existingInFlight;
  }

  const taskPromise = requestQueue
    .run(status.maxConcurrency, () =>
      callExternalAyurParamServer(ingredient, classicalRecord, language, status)
    )
    .then((result) => {
      if (cacheTtlMs > 0) {
        inferenceCache.set(cacheKey, {
          expiresAt: Date.now() + cacheTtlMs,
          value: result,
        });
      }
      return result;
    })
    .finally(() => {
      inFlightRequests.delete(cacheKey);
    });

  inFlightRequests.set(cacheKey, taskPromise);
  return taskPromise;
}

export async function runAyurParamBatch(
  items: Array<{
    ingredient: IdentifiedIngredient;
    classicalRecord: ClassicalDravyaRecord | null;
  }>,
  language: Language
): Promise<AyurParamRawOutput[]> {
  // Schedule sequentially through the low-concurrency queue + deduplication cache
  return Promise.all(
    items.map(({ ingredient, classicalRecord }) =>
      runAyurParamInference(ingredient, classicalRecord, language)
    )
  );
}
