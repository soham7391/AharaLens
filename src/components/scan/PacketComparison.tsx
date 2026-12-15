import {useRef,useState} from 'react';
import {api} from '../../services/api';
import {comparePacket} from '../../utils/packetComparison';
import type {Language,EditableIngredient,OcrExtractionResponse} from '../../types/ayurveda';
import type {AppStrings} from '../../i18n/translations';
import {GuidedCamera} from './GuidedCamera';

export function PacketComparison({language,strings,entries,disabled,onBusy,onReplace}:{
  language:Language; strings:AppStrings['scan']; entries:string[]; disabled:boolean;
  onBusy:(value:boolean)=>void; onReplace:(result:OcrExtractionResponse)=>void;
}) {
  const say=(en:string,hi:string,mr:string)=>({en,hi,mr})[language];
  const [result,setResult]=useState<OcrExtractionResponse>();
  const rows:EditableIngredient[]=result?.ingredients??[];
  const [camera,setCamera]=useState(false);
  const [busy,setBusy]=useState(false);
  const [failed,setFailed]=useState(false);
  const upload=useRef<HTMLInputElement>(null);
  const diff=comparePacket(entries,rows.map(row=>row.rawText));
  const button='rounded-xl border border-amber-300 bg-white px-3 min-h-11 font-semibold disabled:opacity-50';
  async function read(photo:File|string,count=1) {
    setCamera(false);setFailed(false);setBusy(true);setResult(undefined);onBusy(true);
    try {
      const backImageBase64=typeof photo==='string'?photo:await new Promise<string>((resolve,reject)=>{
        const reader=new FileReader();
        reader.onload=()=>resolve(String(reader.result));
        reader.onerror=()=>reject(reader.error);
        reader.readAsDataURL(photo);
      });
      const result=await api.extractOcr({backImageBase64,panelCount:count});
      const parsed=result.ingredients.filter(row=>row.rawText.trim());
      if(result.mode!=='live'||!parsed.length) throw Error('No label');
      setResult({...result,ingredients:parsed});
    } catch {setFailed(true);}
    finally {setBusy(false);onBusy(false);}
  }
  return <div className="space-y-2">
    <p>{say('Optional check against the printed ingredients. A label photo is sent for OCR.',
      'वैकल्पिक जाँच के लिए सामग्री की तस्वीर OCR को भेजी जाएगी।','ऐच्छिक तपासणीसाठी घटकांचा फोटो OCR कडे पाठवला जातो.')}</p>
    <div className="flex flex-wrap gap-2">
      <button type="button" className={button} disabled={disabled||busy} onClick={()=>setCamera(true)}>
        {say('Compare with camera','कैमरे से मिलाएँ','कॅमेऱ्याने तुलना करा')}</button>
      <input hidden type="file" ref={upload} accept="image/*" onChange={e=>{
        const file=e.target.files?.[0];e.target.value='';if(file)void read(file);
      }}/>
      <button type="button" className={button} disabled={disabled||busy} onClick={()=>upload.current?.click()}>
        {say('Compare label photo','लेबल फोटो से मिलाएँ','लेबल फोटोशी तुलना करा')}</button>
    </div>
    {camera && <GuidedCamera slot="back" language={language} strings={strings}
      onClose={()=>setCamera(false)} onSave={read}/>}
    <div role="status">
      {busy && say('Reading label…','लेबल पढ़ रहे हैं…','लेबल वाचत आहोत…')}
      {failed && say('Could not compare. Check the packet manually.','तुलना नहीं हुई। पैकेट खुद जाँचें।','तुलना झाली नाही. पाकीट तपासा.')}
      {!!rows.length && <div className="space-y-2 break-words">
        {!!diff.listOnly.length && <p><strong>{say('Only in your list','सिर्फ सूची में','फक्त यादीत')}</strong> · {diff.listOnly.join(' · ')}</p>}
        {!!diff.packetOnly.length && <p><strong>{say('Only in photo text','सिर्फ फोटो में','फक्त फोटोत')}</strong> · {diff.packetOnly.join(' · ')}</p>}
        {!diff.listOnly.length && !diff.packetOnly.length && <p>{diff.orderChanged
          ? say('Same entries, different order.','क्रम अलग है।','क्रम वेगळा आहे.')
          : say('Your list matches the text read from this photo.','सूची फोटो से पढ़े गए पाठ से मेल खाती है।','यादी फोटोमधून वाचलेल्या मजकुराशी जुळते.')}</p>}
        <p>{say('OCR can miss text. Verify every ingredient and allergy notice on the packet.',
          'OCR से शब्द छूट सकते हैं। सामग्री और एलर्जी सूचना खुद जाँचें।','OCR मध्ये शब्द सुटू शकतात. घटक आणि अॅलर्जी सूचना तपासा.')}</p>
        {!!(diff.orderChanged||diff.listOnly.length||diff.packetOnly.length) &&
          <button type="button" className={button} disabled={disabled} onClick={()=>result && onReplace(result)}>
            {say('Replace list with photo text','फोटो की सूची अपनाएँ','फोटोतील यादी वापरा')}</button>}
      </div>}
    </div>
  </div>;
}
