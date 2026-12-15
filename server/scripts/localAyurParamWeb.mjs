import express from 'express';
import { createHash, randomUUID } from 'node:crypto';
import { createReadStream, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { homedir } from 'node:os';
import { spawn } from 'node:child_process';
import { once } from 'node:events';

const root = resolve('.local-ayurparam');
const demo = process.argv.includes('--demo');
const share = process.argv.includes('--share');
const evaluate = process.argv.includes('--evaluate');
const preview = process.argv.includes('--private-preview');
if (!evaluate) {
  const address = 'http://127.0.0.1:' + (share ? 48649 : demo ? 4180 : preview ? 4173 : process.env.PORT || 3001);
  const existing = await fetch(address + '/api/capabilities', {
    signal: AbortSignal.timeout(3000), redirect: 'manual',
  }).catch(() => null);
  if (existing) {
    const status = await existing.json().catch(() => null);
    if (status?.ayurParamMode === 'live' && status.modelName === 'AyurParam Q4_K_M (local WebAssembly)') {
      console.log('Local AyurParam is already running. Open ' + address.replace('127.0.0.1', 'localhost'));
      process.exit(0);
    }
    console.error('Another service is using ' + address + '. Leave it running or free the port before starting AyurParam.');
    process.exit(1);
  }
}
const model = resolve(root, 'model.gguf');
const assets = resolve(root, 'web-runtime/node_modules/@wllama/wllama/esm');
const chrome = process.env.AYURPARAM_BROWSER || [
  ...(process.platform==='darwin' ? ['/Applications',resolve(homedir(),'Applications')].flatMap(dir=>
    ['Google Chrome','Microsoft Edge','Chromium'].map(name=>resolve(dir,name+'.app','Contents/MacOS',name))) : []),
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].find(existsSync);
if (!chrome || !existsSync(chrome)) throw Error('Set AYURPARAM_BROWSER to your Chrome or Edge executable');
if (!existsSync(resolve(assets, 'index.js'))) throw Error('Run npm run setup:ayurparam:web first');
const hash = createHash('sha256');
for await (const chunk of createReadStream(model)) hash.update(chunk);
if (hash.digest('hex') !== 'c188720f790981a1fe13142dcfc6bea2bb2dc177484689bba66a5b8cac4fee94') throw Error('Unexpected AyurParam model checksum');

const app = express();
const router = express.Router();
const key = randomUUID();
const pending = new Map();
let stream, child, browser;
const server = app.listen(0, '127.0.0.1');
await once(server, 'listening');
const origin = 'http://127.0.0.1:' + server.address().port;
const base = origin + '/' + key + '/';
app.use('/' + key, router);
router.use((req, res, next) => {
  if (req.headers.host !== new URL(origin).host) return res.sendStatus(403);
  res.set({'Cross-Origin-Opener-Policy':'same-origin','Cross-Origin-Embedder-Policy':'require-corp',
    'Cross-Origin-Resource-Policy':'same-origin','Cache-Control':'no-store'});
  next();
});
router.get('/', (_, res) => res.type('html').send('<!doctype html><title>Local AyurParam</title><script type="module" src="client.js"></script>'));
router.get('/client.js', (_, res) => res.sendFile(resolve('server/scripts/ayurParamClient.mjs')));
router.get('/engine.js', (_, res) => res.sendFile(resolve(assets, 'index.js')));
router.get('/engine.wasm', (_, res) => res.sendFile(resolve(assets, 'wasm/wllama.wasm')));
router.get('/model.gguf', (_, res) => res.sendFile(model));
router.use(express.json({limit:'24kb'}));
router.post('/log', (req,res) => {
  console.log(String(req.body.message).replaceAll(key,'[local]').slice(0,600));
  res.sendStatus(204);
  if (req.body.fatal) process.exit(1);
});
const ready = new Promise(done => {
  router.get('/events', (req,res) => {
    res.type('text/event-stream').flushHeaders();
    stream = res;
    res.on('close', () => { if (stream === res) stream = null; });
    done();
  });
});
router.post('/completion', (req,res) => {
  if (!stream || pending.size >= 8) return res.sendStatus(503);
  if (typeof req.body?.prompt !== 'string') return res.sendStatus(400);
  const id = randomUUID();
  pending.set(id,res);
  res.on('close', () => pending.delete(id));
  stream.write('data: ' + JSON.stringify({id,prompt:req.body.prompt}) + '\n\n');
});
router.post('/answer', (req,res) => {
  const {id,content} = req.body;
  const target = pending.get(id);
  if (target) {
    if (/^[ABC]$/.test(content)) target.json({content});
    else target.sendStatus(502);
  }
  res.sendStatus(204);
});
process.on('exit', () => {child?.kill(); browser?.kill();});
process.on('SIGINT', () => process.exit(130));
process.on('SIGTERM', () => process.exit(143));
browser = spawn(chrome, ['--headless','--no-first-run','--disable-background-networking',
  '--user-data-dir=' + resolve(root, share ? 'browser-share' : demo ? 'browser-demo' : evaluate ? 'browser-eval' : preview ? 'browser-preview' : 'browser-dev'),base], {windowsHide:true,stdio:'ignore'});
browser.on('exit', code => {
  console.error(code === 21
    ? 'Inference browser exited 21. Check for another AyurParam launcher using the same profile or still starting up.'
    : 'Inference browser exited ' + code);
  process.exit(1);
});
console.log('Loading verified AyurParam GGUF in local WebAssembly...');
const timer = setTimeout(() => {console.error('Model startup timed out');process.exit(1)},150000);
await ready;
clearTimeout(timer);
console.log('Local AyurParam ready');
const args = share ? ['server/scripts/share.ts'] : demo ? ['server/scripts/demo.ts'] : evaluate ? ['server/scripts/evaluate.ts','--live'] : ['server.ts', ...(preview ? ['--private-preview'] : [])];
child = spawn(process.execPath,['--import','tsx',...args],{windowsHide:true,stdio:'inherit',
  env:{...process.env,NODE_ENV:preview ? 'production' : 'development',PORT:process.env.PORT || '3001',
    AYURPARAM_MODE:'live',AYURPARAM_API_FORMAT:'llama-completion',AYURPARAM_API_KEY:'',
    AYURPARAM_API_URL:base+'completion',AYURPARAM_MODEL_ID:'AyurParam Q4_K_M (local WebAssembly)',
    AYURPARAM_MAX_CONCURRENCY:'1',AYURPARAM_MAX_RETRIES:'0',AYURPARAM_TIMEOUT_MS:'120000'}});
process.exit((await once(child,'exit'))[0] ?? 1);
