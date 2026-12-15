import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {readFileSync} from 'node:fs';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), {
      name: 'nutrition-ocr-language',
      // Tesseract appends this exact filename to langPath.
      buildStart() {
        if (this.meta.watchMode) return;
        this.emitFile({type:'asset',fileName:'assets/nutrition/eng.traineddata.gz',
          source:readFileSync('node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz')});
      },
      configureServer(server) {
        server.middlewares.use('/assets/nutrition/eng.traineddata.gz',(_req,res)=>{
          res.setHeader('Content-Type','application/gzip');
          res.end(readFileSync('node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz'));
        });
      },
    }],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.local-ayurparam/**'] },
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {
        ignored: ['**/.local-ayurparam/**'],
      },
    },
  };
});
