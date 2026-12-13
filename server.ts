import 'dotenv/config';
import { createServer } from 'node:http';
import path from 'node:path';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import { createApiApp } from './server/app.ts';

async function startServer() {
  const app = createApiApp();
  const httpServer = createServer(app);
  const port = Number(process.env.PORT || 3000);

  if (process.env.NODE_ENV === 'production') {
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

  const host = process.env.AYURPARAM_API_FORMAT === 'llama-completion' ? '127.0.0.1' : '0.0.0.0';
  httpServer.listen(port, host, () => {
    console.log(`AharaLens server listening on http://${host}:${port}`);
  });
}

startServer();
