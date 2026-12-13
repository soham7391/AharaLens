import { useEffect, useRef, useState } from 'react';
import { api } from '../services/api';
import type { Language } from '../types/ayurveda';
import { paperTopics, suggestedTopic, type Paper, type PaperTopic } from './papers';

export function PaperSearch({language, hint}: {language:Language; hint:string}) {
  const say = (en:string,hi:string,mr:string) => ({en,hi,mr})[language];
  const [topic,setTopic] = useState<PaperTopic | ''>(()=>suggestedTopic(hint) ?? '');
  const [papers,setPapers] = useState<Paper[]>([]);
  const [status,setStatus] = useState<'idle'|'busy'|'done'|'error'>('idle');
  const active = useRef<AbortController | null>(null);
  useEffect(()=>()=>active.current?.abort(),[]);
  async function search() {
    if (!topic) return;
    const controller = new AbortController();
    active.current = controller;
    setStatus('busy');
    try {
      const result = await api.searchPapers(topic,controller.signal);
      if (controller.signal.aborted) return;
      setPapers(result.papers);
      setStatus('done');
    } catch {
      if (!controller.signal.aborted) setStatus('error');
    }
  }
  return <details className="rounded-xl bg-white border border-[#EBC7DB] p-3 text-xs">
    <summary className="cursor-pointer font-semibold text-[#830E50]">{say('Find studies on PubMed','PubMed पर शोध खोजें','PubMed वर अभ्यास शोधा')}</summary>
    <p className="my-2">{say('Only the selected ingredient is sent to PubMed. Titles are shown as published. Ahara has not reviewed these papers.',
      'PubMed को केवल चुना हुआ नाम भेजा जाता है। मूल शीर्षक दिखाए गए हैं। आहारा ने इन अध्ययनों की समीक्षा नहीं की है।',
      'PubMed ला फक्त निवडलेलं नाव पाठवलं जातं. मूळ शीर्षकं दाखवली आहेत. आहाराने हे अभ्यास तपासलेले नाहीत.')}</p>
    <div className="flex gap-2">
      <select aria-label={say('Ingredient','सामग्री','घटक')} className="min-w-0 flex-1 border rounded-lg p-2" disabled={status==='busy'} value={topic}
        onChange={e=>{setTopic(e.target.value as PaperTopic);setPapers([]);setStatus('idle');}}>
        <option value="">{say('Choose ingredient','सामग्री चुनें','घटक निवडा')}</option>
        {paperTopics.map(([en,hi,mr])=><option key={en} value={en}>{say(en,hi,mr)}</option>)}
      </select>
      <button type="button" className="rounded-lg bg-[#830E50] text-white px-3 disabled:opacity-50" disabled={!topic || status==='busy'} onClick={search}>
        {say('Search','खोजें','शोधा')}
      </button>
    </div>
    <div role="status" className="mt-2">
      {status==='busy' && say('Searching…','खोज रहे हैं…','शोधत आहोत…')}
      {status==='error' && say('PubMed unavailable. Try again later.','PubMed उपलब्ध नहीं है। फिर कोशिश करें।','PubMed उपलब्ध नाही. पुन्हा प्रयत्न करा.')}
      {status==='done' && !papers.length && say('No matching trials or reviews found with these filters.','इन शर्तों के साथ अध्ययन नहीं मिले।','या निकषांनुसार अभ्यास सापडले नाहीत.')}
    </div>
    {papers.map(p=><article key={p.pmid} className="mt-3 border-t border-pink-100 pt-2">
      <p>{p.type==='trial' ? say('Randomized trial','यादृच्छिक परीक्षण','यादृच्छिक चाचणी') : say('Review or meta-analysis','समीक्षा या मेटा-विश्लेषण','आढावा किंवा मेटा-विश्लेषण')} · {p.year} · {p.journal}</p>
      <a className="underline text-[#830E50] block mt-1" href={'https://pubmed.ncbi.nlm.nih.gov/'+p.pmid+'/'} target="_blank" rel="noreferrer">{p.title} ↗</a>
    </article>)}
  </details>;
}
