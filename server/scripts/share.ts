import 'dotenv/config';
import express from 'express';
import {randomBytes,timingSafeEqual} from 'node:crypto';
import {resolve} from 'node:path';
import {createApiApp} from '../app.ts';
import {createPhonePreview} from '../phonePreview.ts';

const origin=process.env.AHARA_SHARE_ORIGIN||'';
const code=process.env.AHARA_SHARE_CODE||'';
if(!/^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/.test(origin)||!/^[a-f0-9]{24}$/.test(code))throw Error('Invalid share settings');
const key=randomBytes(32).toString('hex');
const ticket=randomBytes(32).toString('hex');
const expires=new Date(Date.now()+86400000);
const app=express();
app.disable('x-powered-by');
let start=0,attempts=0;
app.use((req,res,next)=>{
  res.set({'Cache-Control':'private, no-store','X-Frame-Options':'DENY','Referrer-Policy':'same-origin','X-Robots-Tag':'noindex','X-Content-Type-Options':'nosniff'});
  if(req.get('host')!==new URL(origin).host || (req.method==='POST'&&req.get('origin')!==origin))return res.sendStatus(403);
  if(Date.now()>=expires.getTime())return res.status(410).send('This link has expired.');
  next();
});
const authorised=(req:express.Request)=>req.headers.cookie?.split(/;\s*/).includes('__Host-lens='+ticket);
app.get('/',(req,res,next)=>{
  if(authorised(req))return next();
  res.type('html').send(`<!doctype html><html lang="en"><meta name="viewport" content="width=device-width, initial-scale=1"><title>AharaLens</title>
  <style>body{background:#fff6fa;color:#491334;font:17px system-ui;margin:12vh auto;padding:18px;max-width:400px}h1{font: bold 36px Georgia}input,button{box-sizing:border-box;width:100%;font:inherit;padding:14px;border-radius:12px;border:1px solid #ce9ab9;margin-top:12px}button{background:#800949;color:white;cursor:pointer}button+button{background:white;color:#800949}</style>
  <h1>AharaLens</h1><p>Know your label</p><form method="post" action="/join"><label>Access code<input required type="password" name="code" maxlength="32" autocomplete="off"></label>
  <button name="mode" value="full">Open full app</button><button name="mode" value="guest">Scan as guest</button></form>
  <p>Google sign-in requires Firebase approval for this address. Guest scans use a temporary profile.</p>
  <script>if(/^[a-f0-9]{24}$/i.test(location.hash.slice(1))){document.querySelector('input[name="code"]').value=location.hash.slice(1);history.replaceState(null,'',location.pathname);}</script></html>`);
});
app.post('/join',express.urlencoded({extended:false,limit:'1kb'}),(req,res)=>{
  if(Date.now()-start>60000){start=Date.now();attempts=0;}
  if(++attempts>60)return res.sendStatus(429);
  const incoming=typeof req.body?.code==='string'?req.body.code.trim().toLowerCase():'';
  if(!/^[a-f0-9]{24}$/.test(incoming)||!timingSafeEqual(Buffer.from(incoming),Buffer.from(code)))return res.status(401).send('Incorrect code. Go back and try again.');
  res.cookie('__Host-lens',ticket,{secure:true,httpOnly:true,sameSite:'lax',path:'/',expires});
  res.redirect(303,req.body.mode==='guest'?'/scanner':'/');
});
app.use((req,res,next)=>authorised(req)?next():res.sendStatus(401));
app.get('/scanner',(_req,res)=>res.redirect('/guest/#'+key));
app.use('/guest',createPhonePreview(origin,key));
app.use('/api/diagnostics',(_req,res)=>res.sendStatus(404));
// Keep the signed-in API separate from the guest scanner. Firebase still checks every protected call.
app.use(createApiApp());
app.use(express.static(resolve('dist'),{index:'index.html'}));
app.use('/assets',express.static(resolve('.local-ayurparam/phone-dist/assets'),{index:false}));
app.use((_req,res)=>res.sendStatus(404));
app.listen(48649,'127.0.0.1',()=>console.log('Share ready'));
