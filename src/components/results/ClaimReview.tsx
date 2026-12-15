import {useEffect,useRef,useState} from 'react';
import type {Language,ScanAnalysisReport} from '../../types/ayurveda';
import {checkLabelClaim} from '../../utils/claimReview';
import {classicalPassage} from '../../data/classicalReadings';
import {researchFor} from '../../data/ingredientResearch';
import {explainLabel} from '../../data/labelExplanations';
import {IndianVoiceButton} from '../common/IndianVoiceButton';

const food='https://foscos.fssai.gov.in/consumergrievance/general-information';
const ayush='https://suraksha.ayush.gov.in/';
const field='block mt-1 w-full rounded-xl border border-[#EBC7DB] bg-white px-3 py-2 text-base';
const action='inline-block rounded-xl border border-[#830E50] text-[#830E50] px-4 py-3 font-semibold cursor-pointer';

export function ClaimReview({report,language}:{report:ScanAnalysisReport,language:Language}){
  const t=(en:string,hi:string,mr:string)=>language==='hi'?hi:language==='mr'?mr:en;
  const [claim,setClaim]=useState('');
  const [index,select]=useState(-1);
  const [notes,setNotes]=useState('');
  const [medicine,setMedicine]=useState(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState(false);
  const active=useRef<AbortController|null>(null);
  useEffect(()=>()=>active.current?.abort(),[]);
  async function scan(file:File){
    const job=new AbortController();
    active.current=job;
    setBusy(true);setError(false);
    try{
      const bitmap=await createImageBitmap(file);
      const canvas=document.createElement('canvas');
      const scale=Math.min(1,2000/Math.max(bitmap.width,bitmap.height));
      canvas.width=Math.round(bitmap.width*scale);
      canvas.height=Math.round(bitmap.height*scale);
      canvas.getContext('2d')!.drawImage(bitmap,0,0,canvas.width,canvas.height);
      bitmap.close();
      const {readPanel}=await import('../../utils/panelOcr');
      const result=(await readPanel(canvas,job.signal)).trim();
      if(!result || result.length>600) throw Error();
      if(!job.signal.aborted)setClaim(result);
    }catch{if(!job.signal.aborted)setError(true);}
    finally{if(!job.signal.aborted)setBusy(false);}
  }
  const match=checkLabelClaim(claim,report.nutrition);
  const outcome={
    empty:'',
    missing:t('Missing nutrition value. Check the panel on the packet.','पोषण मान उपलब्ध नहीं है। पैकेट देखें।','पोषण मूल्य उपलब्ध नाही. पाकीट तपासा.'),
    review:t('Check the wording, amount and rounding against the packet. A positive value alone does not establish a violation.','दावे और मात्रा की जाँच करें। केवल इस मान से उल्लंघन सिद्ध नहीं होता।','दावा व प्रमाण तपासा. या मूल्यावरून उल्लंघन सिद्ध होत नाही.'),
    consistent:t('The entered panel shows zero for this measure. Check the ingredients and serving size too.','इस मान के लिए शून्य दर्ज है। सामग्री और मात्रा भी जाँचें।','या घटकाचे मूल्य शून्य आहे. घटक व प्रमाणही तपासा.'),
    unassessed:t('Claim unverified. Compare the named ingredient, its form and amount with the study below.','दावे की पुष्टि नहीं हुई। घटक का रूप और मात्रा शोध से मिलाएँ।','दावा पडताळलेला नाही. घटकाचे स्वरूप व प्रमाण अभ्यासाशी तुलना करा.')
  }[match.status];
  const value=match.grams===undefined?'':(match.key==='addedSugar'?t('Added sugar','अतिरिक्त चीनी','अतिरिक्त साखर'):t('Total sugars','कुल शर्करा','एकूण साखर'))+' · '+match.grams+' g / '+(match.basis==='serving'?t('serving','सर्विंग','सर्व्हिंग'):match.basis);
  const entry=report.ingredientInsights[index]?.ingredient;
  const study=entry&&researchFor(entry);
  const passage=entry&&classicalPassage(entry);
  const scope=t('Ingredient research cannot establish that this blend has the same effect. Check whether the finished product was studied.','घटक का शोध पूरे मिश्रण का प्रभाव सिद्ध नहीं करता। तैयार उत्पाद का अध्ययन जाँचें।','एका घटकाचा अभ्यास मिश्रणाचा परिणाम सिद्ध करत नाही. तयार उत्पादनाचा अभ्यास तपासा.');
  const portal=medicine?ayush:food;
  const draft=[t('Concern for review · Unsubmitted','समीक्षा हेतु · भेजा नहीं गया','पुनरावलोकनासाठी · पाठवलेले नाही'),report.productName,report.barcode,report.sourceType,
    claim.trim(),value,outcome,entry?.rawInput,passage?.url,study&&'https://pubmed.ncbi.nlm.nih.gov/'+study.pmid+'/',scope,notes.trim(),portal].filter(Boolean).join('\n\n');
  function download(){
    const url=URL.createObjectURL(new Blob([draft],{type:'text/plain;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download='AharaLens-review.txt';a.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  return <details className="rounded-2xl border border-[#EBC7DB] bg-white p-5 text-sm text-[#4A3542] print:hidden">
    <summary className="cursor-pointer text-lg font-bold text-[#830E50]">{t('Check a package claim & report a concern','दावे की जाँच और शिकायत','दावा तपासा आणि तक्रार नोंदवा')}</summary>
    <div className="mt-4 space-y-4">
      <p>{t('Enter one exact claim. Sugar-free and no-added-sugar claims use different nutrition values. Other claims need manual review.','एक दावा लिखें। शुगर फ्री और बिना अतिरिक्त चीनी के मान अलग हैं। अन्य दावों को स्वयं जाँचें।','एक दावा लिहा. साखरमुक्त व अतिरिक्त साखर नसणे यांची मूल्ये वेगळी आहेत. इतर दावे स्वतः तपासा.')}</p>
      <label className={action}>{busy?t('Reading…','पढ़ रहे हैं…','वाचत आहे…'):t('Scan English claim photo','अंग्रेज़ी दावे का फोटो पढ़ें','इंग्रजी दाव्याचा फोटो वाचा')}
        <input type="file" accept="image/*" disabled={busy} className="sr-only" onChange={e=>{const file=e.target.files?.[0];e.target.value='';if(file)void scan(file)}}/>
      </label>
      <p>{t('On-device OCR replaces the text below. Check it against the pack.','फोटो का पाठ नीचे आएगा। पैकेट से मिलाएँ।','फोटोतील मजकूर खाली येईल. पाकिटाशी तपासा.')}</p>
      {error&&<p role="alert">{t('Try a closer crop or type the claim.','पास से फोटो लें या दावा लिखें।','जवळून फोटो घ्या किंवा दावा लिहा.')}</p>}
      <label className="block">{t('Exact wording','दावे के शब्द','दाव्याचे शब्द')}<textarea className={field} disabled={busy} maxLength={600} value={claim} onChange={e=>setClaim(e.target.value)}/></label>
      <div aria-live="polite">{outcome&&<div className="rounded-xl bg-[#FAEDF4] p-3"><strong>{value}</strong><p>{outcome}</p></div>}</div>
      <label className="block">{t('Explore an ingredient from this scan','स्कैन की सामग्री समझें','स्कॅनमधील घटक समजून घ्या')}
        <select className={field} value={index} onChange={e=>select(Number(e.target.value))}>
          <option value="-1">{t('Select ingredient','सामग्री चुनें','घटक निवडा')}</option>
          {report.ingredientInsights.map(({ingredient},i)=><option key={i} value={i}>{ingredient.rawInput}</option>)}
        </select>
      </label>
      {entry&&<div className="space-y-2 rounded-xl bg-[#FAF5F8] p-4">
        <strong>{entry.displayName} {entry.botanicalName}</strong>
        {explainLabel(entry.rawInput,language).map(n=><p key={n.text}>{n.text}</p>)}
        {passage&&<a className="block underline" href={passage.url} target="_blank" rel="noreferrer">{passage.term} · {passage.section} {passage.location} · {t('Expert review pending','विशेषज्ञ समीक्षा बाकी','तज्ज्ञ परीक्षण बाकी')} ↗</a>}
        {study?<><p>{study.summary[language]}</p><p>{study.limitation[language]}</p><a className="underline" href={'https://pubmed.ncbi.nlm.nih.gov/'+study.pmid+'/'} target="_blank" rel="noreferrer">PubMed · {study.pmid} ↗</a>
        <IndianVoiceButton language={language} text={[study.summary[language],study.limitation[language],scope].join(' ')}/></>:<p>{t('No linked study for this entry.','इस घटक का अध्ययन उपलब्ध नहीं।','या घटकाचा अभ्यास उपलब्ध नाही.')}</p>}
      </div>}
      <p>{scope}</p>
      <details className="border-t pt-3">
        <summary className="cursor-pointer font-semibold">{t('Prepare a concern · India','शिकायत तैयार करें · भारत','तक्रार तयार करा · भारत')}</summary>
        <div className="mt-3 space-y-3">
          <label className="block">{t('Product category','उत्पाद श्रेणी','उत्पादन प्रकार')}
            <select className={field} value={medicine?'ayush':'food'} onChange={e=>setMedicine(e.target.value==='ayush')}>
              <option value="food">{t('Food · Label or safety concern','खाद्य पदार्थ · लेबल या सुरक्षा','खाद्यपदार्थ · लेबल किंवा सुरक्षितता')}</option>
              <option value="ayush">{t('AYUSH medicine · Suspected reaction or misleading ad','आयुष औषधि · संदिग्ध प्रतिक्रिया या भ्रामक विज्ञापन','आयुष औषध · संशयित प्रतिक्रिया किंवा दिशाभूल करणारी जाहिरात')}</option>
            </select>
          </label>
          <label className="block">{t('Batch, date and observations. Omit personal details.','बैच, तारीख और विवरण। निजी जानकारी न दें।','बॅच, तारीख व निरीक्षणे. वैयक्तिक माहिती टाळा.')}
            <textarea className={field} maxLength={1500} value={notes} onChange={e=>setNotes(e.target.value)}/>
          </label>
          <p>{t('Review the draft privately. Submit genuine concerns yourself on the official portal. Nothing is sent automatically.','मसौदा जाँचें और खुद पोर्टल पर भेजें। स्वतः कुछ नहीं भेजा जाता।','मसुदा तपासा आणि स्वतः पोर्टलवर पाठवा. काहीही आपोआप पाठवले जात नाही.')}</p>
          <button className={action+' disabled:opacity-50'} type="button" disabled={busy||(!claim.trim()&&!notes.trim())} onClick={download}>{t('Download draft','मसौदा डाउनलोड करें','मसुदा डाउनलोड करा')}</button>
          <a className="block underline" target="_blank" rel="noreferrer" href={portal}>{medicine?'Ayush Suraksha':'FSSAI Food Safety Connect'} ↗</a>
        </div>
      </details>
    </div>
  </details>
}
