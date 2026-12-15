import dotenv from 'dotenv';
import express from 'express';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { respondAsAhara } from './src/pipeline.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(__dirname, '.env') });
const knowledgeBase = JSON.parse(
  readFileSync(resolve(__dirname, 'data/knowledge.json'), 'utf8')
);

export function createAharaServer({ groqApiKey = process.env.GROQ_API_KEY || '' } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));
  app.use(express.static(resolve(__dirname, 'public')));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      knowledgeDocs: knowledgeBase.length,
      groqConfigured: Boolean(groqApiKey.trim()),
      models: ['openai/gpt-oss-120b', 'qwen/qwen3.8-27b'],
    });
  });

  app.post('/api/chat', async (req, res) => {
    try {
      const { query, history, userContext } = req.body ?? {};
      const result = await respondAsAhara({
        query: typeof query === 'string' ? query : '',
        history: Array.isArray(history) ? history : [],
        userContext: typeof userContext === 'string' ? userContext : '',
        knowledgeBase,
        groqApiKey,
      });
      res.json(result);
    } catch {
      res.json({
        reply:
          "I don't have enough information to be certain right now. Please try pasting the ingredient list again in a moment.",
        sourceMode: 'graceful-fallback',
        matchedDocs: [],
        modelUsed: null,
      });
    }
  });

  return app;
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const port = Number(process.env.PORT || 3099);
  const app = createAharaServer();
  app.listen(port, '127.0.0.1', () => {
    console.log(`Ahara starter ready at http://127.0.0.1:${port}`);
    console.log(`Loaded ${knowledgeBase.length} RAG entries. Groq configured: ${Boolean(process.env.GROQ_API_KEY?.trim())}`);
  });
}
