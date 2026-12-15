import type {Language} from '../../types/ayurveda';
import {nutritionRows,nutritionReference,type Panel} from '../../utils/nutrition';

const fmt=(v:number)=>v>0 && v<0.01?'<0.01':String(Number(v.toFixed(2)));
export function NutritionDashboard({panel,language,child=false,print=false}:{
  panel:Panel;language:Language;child?:boolean;print?:boolean;
}) {
  const say=(en:string,hi:string,mr:string)=>({en,hi,mr})[language];
  const rows=nutritionRows(panel,language,!child);
  const percent=rows.some(r=>r.percent!=null);
  const serving=panel.basis==='serving'||!!panel.serving;
  const heading=serving?say('Per serving','प्रति सर्विंग','प्रति सर्व्हिंग'):say('Per','प्रति','प्रति')+' '+panel.basis;
  const source=panel.source==='barcode'? 'Open Food Facts' : panel.source==='photo'
    ? say('Label photo','लेबल फोटो','लेबल फोटो'):say('Manual entry','हाथ से दर्ज','हाताने भरलेले');
  return <section className={print?'':'rounded-2xl border border-[#EBC7DB] bg-white p-5 space-y-3'}>
    <h2 className="font-display text-xl font-semibold">{say('Nutrition','पोषण','पोषण')} · {heading}
      {panel.serving && ' ('+panel.serving+' '+panel.basis.slice(3)+')'}</h2>
    <p className="text-xs">{say('Reviewed values','जाँचे गए मान','तपासलेली मूल्ये')} · {source}
      {panel.edited && say(' + manual edits',' + मैन्युअल बदलाव',' + हाताने बदल')}
      {panel.serving && ' · '+say('Based on','आधार','आधार')+' '+panel.basis}</p>
    {print ? <p>{rows.map(r=>r.name+' '+fmt(r.amount)+' '+r.unit+(r.percent!=null?' ('+fmt(r.percent)+'%)':'')).join(' · ')}</p> :
      rows.map(r=><div key={r.key} className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 text-sm">
        <span>{r.name}</span><strong className="tabular-nums">{fmt(r.amount)} {r.unit}
          {r.percent!=null && <span className="ml-3 text-[#830E50]">{fmt(r.percent)}%</span>}</strong>
        {r.percent!=null && <div className="col-span-2 h-1.5 rounded-full bg-[#faedf4] overflow-hidden">
          <div className="h-full bg-[#9d2464] rounded-full" style={{width:Math.min(100,r.percent)+'%'}}/></div>}
      </div>)}
    {percent && <p className="text-xs leading-relaxed">{say('Percentages show the share of the average adult daily reference per serving. They do not measure health risk.',
      'प्रतिशत औसत वयस्क की दैनिक संदर्भ मात्रा में एक सर्विंग का हिस्सा है। यह जोखिम का माप नहीं है।',
      'टक्केवारी सरासरी प्रौढाच्या दैनंदिन संदर्भातील एका सर्व्हिंगचा वाटा दाखवते. हे जोखमीचे मापन नाही.')}
      {' '}<a className="underline" href={nutritionReference} target="_blank" rel="noreferrer">FSSAI §5(3)(b)</a></p>}
  </section>;
}
