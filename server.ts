import 'dotenv/config';
import { createServer } from 'node:http';
import path from 'node:path';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import { createApiApp } from './server/app.ts';

async function startServer() {
  const app = createApiApp();
  const httpServer = createServer(app);
  const privatePreview = process.argv.includes('--private-preview');
  if (privatePreview && process.env.AHARA_INVITE_KEY && process.env.AHARA_INVITE_ORIGIN) {
    const { createPhonePreview } = await import('./server/phonePreview.ts');
    const phone = createPhonePreview(process.env.AHARA_INVITE_ORIGIN, process.env.AHARA_INVITE_KEY);
    phone.listen(48637, '127.0.0.1').on('error', error => console.error('Phone preview unavailable', error.message));
  }
  const port = privatePreview ? 4173 : Number(process.env.PORT || 3000);

  if (privatePreview || process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      // Keep each dev instance's websocket on its own HTTP port.
      server: { middlewareMode: true, ws: { server: httpServer } },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const host = privatePreview || process.env.AYURPARAM_API_FORMAT === 'llama-completion' ? '127.0.0.1' : '0.0.0.0';
  httpServer.listen(port, host, () => {
    console.log(`AharaLens is ready. Open http://localhost:${port}`);
  });
}

startServer();
