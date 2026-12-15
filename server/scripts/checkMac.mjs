import {spawnSync} from 'node:child_process';
import {existsSync, readFileSync, statSync, createReadStream} from 'node:fs';
import {createHash} from 'node:crypto';
import {homedir} from 'node:os';
import {resolve} from 'node:path';

const mac=process.platform==='darwin';
console.log('AharaLens |',process.platform,process.arch,process.version);
if (!mac) console.log('Non-Mac host. Running portable checks only.');
let problems=0;
function check(label,ok) {
  console.log(ok?'PASS':'FAIL',label);
  if(!ok) problems++;
}
function run(...args) {
  const result=spawnSync(process.execPath,args,{stdio:'inherit'});
  if(result.status!==0) throw Error('Check failed: '+args.slice(-2).join(' '));
}
if (mac) {
  const inventory=spawnSync('/usr/bin/say',['-v','?'],{encoding:'utf8'});
  if (inventory.status===0) {
    const languages=inventory.stdout.split('\n').map(s=>s.match(/\s(en|hi|mr)[_-][a-z]{2}\s+#/i)?.[1]?.toLowerCase());
    for (const lang of ['en','hi','mr']) console.log('macOS say entries ('+lang+')',languages.filter(v=>v===lang).length);
    console.log('Browser voice availability must be checked separately in Profile.');
  }
  const binary=['/opt/homebrew/bin/llama-server','/usr/local/bin/llama-server'].find(existsSync) ?? 'llama-server';
  const native=spawnSync(binary,['--version'],{encoding:'utf8',timeout:15000}).status===0;
  const browsers=['/Applications',resolve(homedir(),'Applications')].flatMap(dir=>
    ['Google Chrome','Microsoft Edge','Chromium'].map(name=>resolve(dir,name+'.app','Contents/MacOS',name)));
  const web=!!(process.env.AYURPARAM_BROWSER?existsSync(process.env.AYURPARAM_BROWSER):browsers.some(existsSync))
    && existsSync('.local-ayurparam/web-runtime/node_modules/@wllama/wllama/esm/index.js');
  console.log('AyurParam runtime preflight | native',native,'| WebAssembly',web);
  check('At least one local inference runtime available',native||web);
}
const file='.local-ayurparam/model.gguf';
if(existsSync(file)) {
  const hash=createHash('sha256');
  for await(const chunk of createReadStream(file)) hash.update(chunk);
  check('Pinned Q4_K_M model',hash.digest('hex')==='c188720f790981a1fe13142dcfc6bea2bb2dc177484689bba66a5b8cac4fee94');
} else if(mac) check('Copy the pinned model to '+file,false);
for(const task of ['lint','test','benchmark:labels','evaluate','build']) run(process.env.npm_execpath,'run',task);
run('server/scripts/buildPhone.mjs');
const lessons=JSON.parse(readFileSync('src/data/learnAudioManifest.json','utf8')).assets;
for (const root of ['dist','.local-ayurparam/phone-dist/assets']) {
  const files=Object.values(lessons).flatMap(lesson=>['en','hi'].map(lang=>resolve(root,lesson[lang].relativePath)));
  check(root+' | 12 lesson recordings',files.length===12 && files.every(path=>existsSync(path)&&statSync(path).size>0));
  const assets=root==='dist'?'dist/assets':root;
  check(root+' | English nutrition OCR model',existsSync(resolve(assets,'nutrition/eng.traineddata.gz')));
}
console.log('Still required: live model evaluation and browser tests in docs/MAC_CHECKS.md.');
if (problems) process.exitCode=1;
