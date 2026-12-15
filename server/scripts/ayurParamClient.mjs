const post = (path,data) => fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
const log = (message,fatal=false) => post('log',{message:String(message),fatal});
try {
  const {Wllama} = await import('./engine.js');
  const engine = new Wllama({default:new URL('engine.wasm',location.href).href},{
    logger:{...console,debug:()=>{},error:(...args)=>log(args.join(' '))},
  });
  const model = await (await fetch('model.gguf')).blob();
  await log('Read local model bytes: '+model.size);
  await engine.loadModel([model],{n_ctx:1024,n_threads:6,n_gpu_layers:0,n_batch:256});
  const events = new EventSource('events');
  let queue = Promise.resolve();
  events.onmessage = event => {
    const {id,prompt} = JSON.parse(event.data);
    queue = queue.then(async () => {
      try {
        const result = await engine.createCompletion({prompt,grammar:'root ::= [ABC]',max_tokens:1,temperature:0});
        await post('answer',{id,content:result.choices[0].text.trim()});
      } catch (error) {
        await log(error);
        await post('answer',{id,content:''});
      }
    });
  };
} catch (error) { await log(error.stack || error,true); }
