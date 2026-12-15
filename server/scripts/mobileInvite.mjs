// Cookie-free entry for the isolated phone scanner. No access to the main app.
import express from 'express';
import {readFileSync} from 'node:fs';
import {randomBytes,timingSafeEqual} from 'node:crypto';
import {resolve} from 'node:path';
const dir = resolve('.local-ayurparam/phone-dist');
const upstream = 'http://127.0.0.1:48637';
const origin = process.env.AHARA_INVITE_ORIGIN;
const code = process.env.AHARA_MOBILE_CODE;
if (!/^[a-f0-9]{24}$/.test(code || '')) throw Error('Missing code');
const headers = {origin,'Content-Type':'application/json'};
const grant = await fetch(upstream+'/invite',{method:'POST',headers,
  body:JSON.stringify({token:process.env.AHARA_INVITE_KEY})});
if (!grant.ok) throw Error('Preview unavailable');
headers.cookie = grant.headers.get('set-cookie').split(';')[0];
const expires = Date.parse(/Expires=([^;]+)/i.exec(grant.headers.get('set-cookie'))[1]);
const ticket = randomBytes(32).toString('hex');
function matches(value, expected) {
  return typeof value === 'string' && /^[a-f0-9]+$/.test(value) &&
    value.length === expected.length && timingSafeEqual(Buffer.from(value),Buffer.from(expected));
}
const app = express();
app.disable('x-powered-by');
app.use((req,res,next)=>{
  res.set({'Cache-Control':'no-store','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer',
    'X-Robots-Tag':'noindex, nofollow','X-Content-Type-Options':'nosniff'});
  if (Date.now()>=expires) return res.status(410).send('Preview expired');
  next();
});
app.get(['/', '/phone.html'],(_req,res)=>res.type('html').send(`<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>AharaLens private preview</title>
<body style="margin:auto;max-width:26rem;padding:8vh 6vw;font:16px system-ui;color:#72124b">
<main id="entry"><h1>AharaLens</h1><p>Private scanner preview</p>
<form id="access"><label for="code">Paste your invitation code</label>
<input id="code" autocomplete="off" spellcheck="false" autocapitalize="none" required
 style="display:block;width:100%;box-sizing:border-box;padding:14px;font:16px monospace;margin:12px 0;border:1px solid #ad7893;border-radius:10px">
<button style="width:100%;background:#830e50;color:white;border:0;border-radius:10px;padding:14px;font:bold 16px system-ui">Open scanner</button>
<p role="status" id="info"></p></form></main>
<script type="module">
const field=document.querySelector('#code'), info=document.querySelector('#info');
async function openScanner(){
  info.textContent='Opening scanner…';
  try {
    const r=await fetch('/join',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({code:field.value.trim().toLowerCase()})});
    if(!r.ok){info.textContent=r.status===401?'Check your code and try again.':'Preview unavailable.';return;}
    const {ticket,html}=await r.json();
    const page=new DOMParser().parseFromString(html,'text/html');
    const meta=document.createElement('meta');meta.name='preview-access';meta.content=ticket;
    document.head.append(meta,...page.querySelectorAll('link[rel=stylesheet]'));
    document.body.append(page.querySelector('#root'));
    await import(page.querySelector('script[type=module]').getAttribute('src'));
    document.querySelector('#entry').remove();document.body.removeAttribute('style');
  } catch {info.textContent='Could not connect. Refresh and try again.';}
}
document.querySelector('form').onsubmit=e=>{e.preventDefault();openScanner()};
if(location.hash){field.value=location.hash.slice(1);history.replaceState(null,'','/');openScanner()}
</script></body></html>`));
app.post('/join',express.json({limit:'1kb'}),(req,res)=>{
  if(!matches(req.body?.code,code)) return res.sendStatus(401);
  res.json({ticket,html:readFileSync(resolve(dir,'phone.html'),'utf8')});
});
app.use('/assets',express.static(resolve(dir,'assets'),{index:false,cacheControl:false}));
app.use((req,res,next)=>matches(req.get('X-Preview-Access'),ticket)?next():res.sendStatus(401));
async function forward(req,res) {
  try {
    const r=await fetch(upstream+req.path,{headers,method:req.method,body:req.body,redirect:'error'});
    res.status(r.status).type(r.headers.get('content-type') || 'text/plain').send(Buffer.from(await r.arrayBuffer()));
  } catch {res.sendStatus(503);}
}
app.get(/^\/api\/(samples|barcode\/\d{8,14})$/,forward);
app.post(['/api/ocr/extract','/api/analyze'],express.raw({type:'application/json',limit:'15mb'}),forward);
app.use((_err,_req,res,_next)=>res.sendStatus(400));
app.listen(48638,'127.0.0.1',()=>console.log('Isolated mobile preview ready'));
