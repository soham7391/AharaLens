import express from 'express';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { resolve } from 'node:path';
import { SAMPLE_PRODUCT_PRESETS } from './data/sampleProducts.ts';
import { extractIngredientsFromScan } from './services/ocrService.ts';
import { lookupProduct } from './services/productLookup.ts';
import { validBarcode } from '../src/utils/barcode.ts';
import { createNeutralGuestProfile } from './storage/store.ts';
import { runAnalysisPipeline } from './app.ts';

// Dedicated listener. Never mount the main application's authenticated routes here.
export function createPhonePreview(origin: string, key: string) {
  const localGateway = origin === 'http://127.0.0.1:48638' || origin === 'http://127.0.0.1:4180';
  if ((!localGateway && !/^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/.test(origin)) || !/^[a-f0-9]{64}$/.test(key)) {
    throw Error('Invalid team preview configuration');
  }
  const app = express();
  const dir = resolve('.local-ayurparam/phone-dist');
  const session = randomBytes(32).toString('hex');
  const expires = Date.now() + 24 * 60 * 60 * 1000;
  let remaining = 100;
  let busy = false;
  app.disable('x-powered-by');
  app.use((req,res,next) => {
    res.set({'Cache-Control':'private, no-store', 'X-Robots-Tag':'noindex, nofollow',
      'Referrer-Policy':'same-origin', 'X-Frame-Options':'DENY',
      'X-Content-Type-Options':'nosniff','Permissions-Policy':'camera=(self), microphone=(), geolocation=()'});
    if (Date.now() >= expires) return res.status(410).send('Team preview expired.');
    if (req.method === 'POST' && (req.headers.origin !== origin || !req.is('application/json'))) return res.sendStatus(403);
    next();
  });
  app.get('/', (_req,res) => res.type('html').send(`<!doctype html><html lang="en">
    <meta name="viewport" content="width=device-width,initial-scale=1"><title>AharaLens team preview</title>
    <body style="font:16px system-ui;margin:8%;color:#72124b"><h1>AharaLens</h1>
    <p id="info">Opening your invitation…</p>
    <script>
      const token=location.hash.slice(1);
      history.replaceState(null,'',location.pathname);
      fetch('./invite',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token})})
        .then(r=>{if(r.ok)location.replace('./phone.html');else document.getElementById('info').textContent='Open your full private invitation link.'})
        .catch(()=>document.getElementById('info').textContent='Could not connect. Reopen the invitation link.');
    </script></body></html>`));
  app.post('/invite', express.json({limit:'1kb'}), (req,res) => {
    const token = req.body?.token;
    if (typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token) || !timingSafeEqual(Buffer.from(token),Buffer.from(key))) return res.sendStatus(401);
    res.cookie('__Host-ahara', session, {secure:true,httpOnly:true,sameSite:'lax',path:'/',expires:new Date(expires)});
    res.sendStatus(204);
  });
  app.use((req,res,next) => {
    if (!req.headers.cookie?.split(/;\s*/).includes('__Host-ahara=' + session)) return res.status(401).send('Please reopen your private invitation link.');
    next();
  });
  app.get('/phone.html',(_req,res) => res.sendFile(resolve(dir,'phone.html')));
  app.use('/assets',express.static(resolve(dir,'assets'),{index:false,cacheControl:false}));
  app.get('/api/samples',(_req,res) => res.json({samples:SAMPLE_PRODUCT_PRESETS}));
  app.use('/api', (req,res,next) => {
    if (remaining <= 0 || busy) return res.sendStatus(429);
    remaining--;
    next();
  });
  app.get('/api/barcode/:code',async(req,res) => {
    if (!validBarcode(req.params.code)) return res.sendStatus(400);
    try {res.json({product:await lookupProduct(req.params.code)});} catch {res.sendStatus(503);}
  });
  app.use(express.json({limit:'15mb'}));
  app.post('/api/ocr/extract',async(req,res) => {
    const {frontImageBase64,backImageBase64,panelCount,sampleId,rawTextFallback,productNameHint} = req.body;
    for (const photo of [frontImageBase64,backImageBase64]) {
      if (photo !== undefined && (typeof photo !== 'string' || !/^data:image\/(jpeg|png|webp|heic|heif);base64,/i.test(photo))) return res.sendStatus(400);
    }
    if (rawTextFallback && (typeof rawTextFallback !== 'string' || rawTextFallback.length > 8000)) return res.sendStatus(400);
    if (productNameHint && (typeof productNameHint !== 'string' || productNameHint.length > 200)) return res.sendStatus(400);
    try {
      busy=true;
      res.json(await extractIngredientsFromScan({frontImageBase64,backImageBase64,panelCount,sampleId,rawTextFallback,productNameHint}));
    } catch {res.sendStatus(503);} finally {busy=false;}
  });
  app.post('/api/analyze',async(req,res) => {
    const data = req.body;
    const entries = data.confirmedIngredients;
    if (data.userConfirmed !== true || !Array.isArray(entries) || !entries.length || entries.length>100 ||
      entries.some(i=>typeof i!=='string'||!i.trim()||i.length>1000) || entries.join('').length>10000) return res.sendStatus(400);
    const sourceType = data.sourceType;
    if (!['barcode','manual_entry','sample_preset','camera_upload'].includes(sourceType)) return res.sendStatus(400);
    if (sourceType==='barcode' && (typeof data.barcode!=='string' || !validBarcode(data.barcode))) return res.sendStatus(400);
    const warnings = (a: unknown) => Array.isArray(a) ? a.filter(i=>typeof i==='string').slice(0,10).map(i=>i.slice(0,260)) : [];
    try {
      busy=true;
      res.json(await runAnalysisPipeline({
        productName:String(data.productName || 'Product').slice(0,200), confirmedList:entries,
        language:data.language==='hi'?'hi':'en',sourceType,
        barcode:sourceType==='barcode'?data.barcode:undefined,
        labelTranscript:sourceType!=='barcode' && typeof data.labelTranscript==='string'?data.labelTranscript.slice(0,10000):undefined,
        ocrMode:data.ocrMode==='live'?'live':undefined,ocrWarnings:warnings(data.ocrWarnings),ocrWarningsHi:warnings(data.ocrWarningsHi),
        profile:createNeutralGuestProfile(),
      }));
    } catch {res.sendStatus(503);} finally {busy=false;}
  });
  app.use((_error:unknown,_req:express.Request,res:express.Response,_next:express.NextFunction)=>{res.sendStatus(400);});
  return app;
}
