import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { retrieveKnowledge, formatRetrievedContext } from './src/rag.mjs';
import { respondAsAhara } from './src/pipeline.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const knowledgeBase = JSON.parse(
  readFileSync(resolve(__dirname, 'data/knowledge.json'), 'utf8')
);

test('RAG retrieves exact alias and handles typo for lecithin/palmolein', () => {
  const hits = retrieveKnowledge('What is lethecin and palmolein on a biscuit packet?', knowledgeBase);
  const ids = hits.map((h) => h.doc.id);
  assert.ok(ids.includes('add_ins_322'), 'should match Soy Lecithin despite typo');
  assert.ok(ids.includes('ing_palm_oil'), 'should match Palm Oil via alias');
  assert.match(formatRetrievedContext(hits), /\[RETRIEVED_CONTEXT\]/);
});

test('Stage 1 clarification triggers for unpasted branded product queries without calling LLM', async () => {
  let called = false;
  const res = await respondAsAhara({
    query: 'Is Oreo healthy for me?',
    knowledgeBase,
    groqApiKey: 'fake-key',
    fetchImpl: async () => {
      called = true;
      throw new Error('Should not call LLM');
    },
  });
  assert.equal(called, false);
  assert.equal(res.sourceMode, 'clarification');
  assert.match(res.reply, /ingredient list/i);
});

test('Stage 3 falls back from primary model to fast model on Groq 429', async () => {
  const seenModels = [];
  const res = await respondAsAhara({
    query: 'Does INS 322 contain soy?',
    knowledgeBase,
    groqApiKey: 'fake-key',
    fetchImpl: async (_url, init) => {
      const body = JSON.parse(init.body);
      seenModels.push(body.model);
      if (body.model === 'openai/gpt-oss-120b') {
        return new Response('rate limited', { status: 429 });
      }
      return new Response(
        JSON.stringify({ choices: [{ message: { content: 'INS 322 is usually soy lecithin.' } }] }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    },
  });
  assert.deepEqual(seenModels, ['openai/gpt-oss-120b', 'qwen/qwen3.8-27b']);
  assert.equal(res.sourceMode, 'rag+llm');
  assert.equal(res.modelUsed, 'qwen/qwen3.8-27b');
});

test('Stage 4 returns verified RAG card when both LLM calls fail, and graceful uncertainty on no-hit outage', async () => {
  const failingFetch = async () => new Response('down', { status: 503 });

  const ragFallback = await respondAsAhara({
    query: 'Tell me about INS 211 sodium benzoate',
    knowledgeBase,
    groqApiKey: 'fake-key',
    fetchImpl: failingFetch,
  });
  assert.equal(ragFallback.sourceMode, 'rag-fallback');
  assert.match(ragFallback.reply, /Sodium Benzoate/);

  const noHitFallback = await respondAsAhara({
    query: 'Explain culinary tempering of mustard seeds in detail',
    knowledgeBase,
    groqApiKey: 'fake-key',
    fetchImpl: failingFetch,
  });
  assert.equal(noHitFallback.sourceMode, 'graceful-fallback');
  assert.match(noHitFallback.reply, /don't have enough information/i);
});
