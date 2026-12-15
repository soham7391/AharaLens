import {useEffect,useRef,useState} from 'react';
import type {Language} from '../../types/ayurveda';
import {checkPanel,emptyPanel,nutrients,nutrientName,parsePanel,type Draft,type Panel} from '../../utils/nutrition';
import type {BarcodeProduct} from '../../utils/barcode';
import type {AppStrings} from '../../i18n/translations';
import {GuidedCamera} from './GuidedCamera';

export function NutritionEditor({language,strings,listing,onChange}:{
  language:Language;strings:AppStrings['scan'];listing?:BarcodeProduct;onChange:(p?:Panel)=>void;
}) {
  const say=(en:string,hi:string,mr:string)=>({en,hi,mr})[language];
  const [draft,setDraft]=useState(emptyPanel);
  const [camera,setCamera]=useState(false);
  const [photo,setPhoto]=useState('');
  const [status,setStatus]=useState<'idle'|'reading'|'failed'|'check'>('idle');
  const [checked,setChecked]=useState(false);
  const file=useRef<HTMLInputElement>(null);
  const task=useRef<AbortController|null>(null);
  useEffect(()=>()=>task.current?.abort(),[]);
  const update=(next:Draft)=>{
    setDraft(next);setChecked(false);onChange(undefined);
  };
  function clear(){
    task.current?.abort();setPhoto('');setStatus('idle');update(emptyPanel());
  }
  async function scan(src:string) {
    clear();
    setCamera(false);
    const controller=new AbortController();
    task.current=controller;
    setStatus('reading');
    const timer=setTimeout(()=>{controller.abort();setStatus('failed');},45000);
    controller.signal.onabort=()=>clearTimeout(timer);
    try {
      const image=new Image();
      image.src=src;
      await image.decode();
      if (controller.signal.aborted) return;
      const canvas=document.createElement('canvas');
      const scale=Math.min(2,1800/Math.max(image.naturalWidth,image.naturalHeight));
      canvas.width=Math.round(image.naturalWidth*scale);
      canvas.height=Math.round(image.naturalHeight*scale);
      const ctx=canvas.getContext('2d')!;
      ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.drawImage(image,0,0,canvas.width,canvas.height);
      setPhoto(canvas.toDataURL('image/jpeg',0.93));
      const {readPanel}=await import('../../utils/panelOcr');
      const next=parsePanel(await readPanel(canvas,controller.signal));
      if (controller.signal.aborted) return;
      update(next);
      setStatus(Object.keys(next.values).length?'check':'failed');
    } catch {if (!controller.signal.aborted) setStatus('failed');}
    finally {clearTimeout(timer);if(src.startsWith('blob:')) URL.revokeObjectURL(src);}
  }
  const button='border border-[#e2bfd3] bg-white rounded-xl py-2 px-3 min-h-11 font-semibold text-[#830e50]';
  const input='w-full min-w-0 mt-1 border border-[#dfc9d7] bg-white rounded-lg p-2 text-base';
  const panel=checkPanel(draft);
  const facts=listing?.nutrition;
  const busy=status==='reading';
  return <details className="rounded-xl border border-[#ebc7db] p-4 bg-[#fff8fb] text-sm">
    <summary className="cursor-pointer font-semibold text-[#830e50]">
      {say('Nutrition table','पोषण तालिका','पोषण तक्ता')} · {checked?say('Included','शामिल','समाविष्ट'):say('Optional','वैकल्पिक','ऐच्छिक')}
    </summary>
    <div className="space-y-3 mt-3">
      <p>{say('Frame one English column with nutrient names, units and serving size. Photos stay on this device. You can also type values.',
        'नाम, इकाई और सर्विंग सहित एक अंग्रेज़ी कॉलम लें। फोटो इसी डिवाइस पर रहेगा। मान टाइप भी कर सकते हैं।',
        'नाव, एकक आणि सर्व्हिंगसह एक इंग्रजी स्तंभ घ्या. फोटो याच उपकरणावर राहील. मूल्ये लिहूही शकता.')}</p>
      <div className="flex flex-wrap gap-2">
        <button className={button} type="button" disabled={busy} onClick={()=>setCamera(true)}>{say('Scan nutrition table','पोषण स्कैन करें','पोषण स्कॅन करा')}</button>
        <button className={button} type="button" disabled={busy} onClick={()=>file.current?.click()}>{strings.uploadBtn}</button>
        <input type="file" accept="image/*" hidden ref={file} onChange={e=>{
          const f=e.target.files?.[0];e.target.value='';if(f)void scan(URL.createObjectURL(f));
        }}/>
        {facts && (facts.kcal!=null||facts.sugar!=null) && <button type="button" className={button} disabled={busy} onClick={()=>{
          clear();update({...emptyPanel(),source:'barcode',values:{energy:facts.kcal?.toString(),sugar:facts.sugar?.toString()}});
        }}>{say('Use barcode values','बारकोड मान लें','बारकोड मूल्ये वापरा')}</button>}
        <button className={button} type="button" onClick={clear}>{say('Clear','हटाएँ','हटवा')}</button>
      </div>
      {camera && <GuidedCamera slot="nutrition" language={language} strings={strings} onClose={()=>setCamera(false)} onSave={src=>void scan(src)}/>}
      {photo && <img src={photo} className="max-h-72 w-full object-contain" alt={say('Nutrition label','पोषण लेबल','पोषण लेबल')}/>}
      <p role="status">{busy?say('Reading on device…','पढ़ रहे हैं…','वाचत आहोत…'):status==='failed'
        ?say('No reliable rows read. Try a closer crop or type the values.','मान नहीं पढ़ पाए। फिर लें या टाइप करें।','मूल्ये वाचता आली नाहीत. पुन्हा घ्या किंवा लिहा.')
        :status==='check'?say('Check each number and decimal point. Ambiguous rows may be blank.','संख्या और दशमलव जाँचें।','संख्या आणि दशांश तपासा.'):''}</p>
      <fieldset disabled={busy} className="space-y-3 min-w-0">
        <label className="block">{say('Label column','लेबल कॉलम','लेबल स्तंभ')}
          <select className={input} value={draft.basis} onChange={e=>update({...draft,basis:e.target.value as Draft['basis'],serving:''})}>
            <option value="">{say('Select basis','आधार चुनें','आधार निवडा')}</option>
            <option value="100g">100 g</option><option value="100ml">100 ml</option>
            {draft.source!=='barcode' && <option value="serving">{say('Per serving','प्रति सर्विंग','प्रति सर्व्हिंग')}</option>}
          </select>
        </label>
        {draft.basis && draft.basis!=='serving' && <label className="block">
          {say('Serving size for daily %','दैनिक % के लिए सर्विंग','दैनिक % साठी सर्व्हिंग')} ({draft.basis.slice(3)})
          <input inputMode="decimal" className={input} value={draft.serving} onChange={e=>update({...draft,serving:e.target.value})}/>
        </label>}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {nutrients.map(n=><label key={n[0]}>{nutrientName(n,language)} ({n[1]})
            <input inputMode="decimal" className={input} placeholder="—" value={draft.values[n[0]]??''}
              onChange={e=>update({...draft,edited:true,values:{...draft.values,[n[0]]:e.target.value}})}/>
          </label>)}
        </div>
        <p className="text-xs">{say('Leave missing values blank. Enter sodium in mg, not salt. Check the basis and totals if confirmation is disabled.',
          'गायब मान खाली रखें। सोडियम mg में लिखें, नमक नहीं। आधार और कुल मात्रा जाँचें।',
          'नसलेली मूल्ये रिकामी ठेवा. मिठाऐवजी सोडियम mg मध्ये लिहा. आधार व एकूण प्रमाण तपासा.')}</p>
        <label className="flex items-start gap-2 font-semibold"><input className="mt-1" type="checkbox" disabled={!panel} checked={checked}
          onChange={e=>{setChecked(e.target.checked);onChange(e.target.checked?panel:undefined);}}/>
          {say('I checked these values against the packet. Include them in my report.','मैंने पैकेट से मान मिलाए हैं। रिपोर्ट में जोड़ें।','पाकिटाशी मूल्ये तपासली. अहवालात समाविष्ट करा.')}</label>
      </fieldset>
      {!checked && Object.values(draft.values).some(Boolean) && <p role="status" className="text-xs text-[#830e50]">
        {say('Until you check the box, analysis will include ingredients only.', 'पुष्टि के बिना केवल सामग्री का विश्लेषण होगा।', 'पुष्टी करेपर्यंत फक्त घटकांचे विश्लेषण होईल.')}
      </p>}
    </div>
  </details>;
}
