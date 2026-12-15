import { build } from 'vite';
import { resolve } from 'node:path';
await build({
  resolve: {alias:[
    {find:/^(?:\.\.\/)+services\/api$|^\.\/services\/api$/,replacement:resolve('src/services/phoneApi.ts')},
    {find:'../../services/userFirestoreService',replacement:resolve('src/services/phoneHistory.ts')},
  ]},
  build:{outDir:'.local-ayurparam/phone-dist',copyPublicDir:false,rollupOptions:{input:resolve('phone.html')}},
});
