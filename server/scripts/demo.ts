import 'dotenv/config';
import express from 'express';
import {randomBytes} from 'node:crypto';
import {createPhonePreview} from '../phonePreview.ts';

// Separate loopback-only presentation. No Firebase routes or persistent profiles.
const app = express();
const origin = 'http://127.0.0.1:4180';
const key = randomBytes(32).toString('hex');
app.use((req,res,next)=>{
  const site = req.get('sec-fetch-site');
  if (req.get('host') !== '127.0.0.1:4180' ||
      (site && site !== 'none' && site !== 'same-origin')) return res.sendStatus(403);
  res.set({'Cache-Control':'no-store','X-Frame-Options':'DENY'});
  next();
});
app.get('/api/capabilities',(_req,res)=>res.json({
  ayurParamMode:process.env.AYURPARAM_MODE,modelName:process.env.AYURPARAM_MODEL_ID
}));
app.get('/',(_req,res)=>res.type('html').send(`<!doctype html><title>Know Your Label</title>
  <p>Opening the laptop demo…</p><script>
  fetch('/invite',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({token:'${key}'})}).then(r=>{
      if (!r.ok) throw Error();
      location.replace('/phone.html');
    }).catch(()=>document.querySelector('p').textContent='Restart npm run demo and reopen this page.');
  </script>`));
app.use(createPhonePreview(origin,key));
app.listen(4180,'127.0.0.1',()=>console.log('Know Your Label demo ready at '+origin));
