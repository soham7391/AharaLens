import { build } from 'vite';
import { resolve } from 'node:path';
import { cp } from 'node:fs/promises';
const outDir='.local-ayurparam/phone-dist';
await build({
  define:{'import.meta.env.AHARA_PHONE':'true'},
  resolve: {alias:[
    {find:/^(?:\.\.\/)+services\/api$|^\.\/services\/api$/,replacement:resolve('src/services/phoneApi.ts')},
    {find:'../../services/userFirestoreService',replacement:resolve('src/services/phoneHistory.ts')},
  ]},
  build:{outDir,copyPublicDir:false,rollupOptions:{input:resolve('phone.html')}},
});
// Only /assets is served by the isolated gateway. Never copy the full public tree.
await cp('public/audio/learn',resolve(outDir,'assets/audio/learn'),{
  recursive:true,filter:src=>/[/\\](learn|en|hi)$|\.mp3$/i.test(src),
});
