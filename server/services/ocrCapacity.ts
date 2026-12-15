// Per Node process. Excess requests fall back immediately so photos are not queued in memory.
export function createOcrGate(now=Date.now,limit=2,cooldownMs=60_000){
  let active=0;
  let resumeAt=0;
  return async function run<T>(request:()=>Promise<T>):Promise<T>{
    if(active>=limit||now()<resumeAt)throw new OcrBusy();
    active++;
    try{return await request();}
    catch(error){
      if(Number((error as {status?:number})?.status)!==429)throw error;
      resumeAt=now()+cooldownMs;
      throw new OcrBusy();
    }finally{active--;}
  };
}
export class OcrBusy extends Error {}
export const runGeminiOcr=createOcrGate();
