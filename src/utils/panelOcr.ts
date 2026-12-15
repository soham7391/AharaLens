import {createWorker, OEM, PSM} from 'tesseract.js';
import workerPath from 'tesseract.js/dist/worker.min.js?url';
import corePath from 'tesseract.js-core/tesseract-core-lstm.wasm.js?url';

export async function readPanel(image: HTMLCanvasElement, signal: AbortSignal) {
  signal.throwIfAborted();
  const worker=await createWorker('eng',OEM.LSTM_ONLY,{
    workerPath,corePath,workerBlobURL:false,cacheMethod:'none',langPath:location.origin+'/assets/nutrition',
    errorHandler:()=>{},
  });
  const stop=()=>void worker.terminate();
  signal.addEventListener('abort',stop,{once:true});
  try {
    signal.throwIfAborted();
    await worker.setParameters({tessedit_pageseg_mode:PSM.SINGLE_BLOCK});
    return (await worker.recognize(image)).data.text;
  } finally {
    signal.removeEventListener('abort',stop);
    await worker.terminate();
  }
}
