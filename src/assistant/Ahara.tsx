import { privateOrUnsafe } from './boundaries';
import { checkEvidence, evidenceLabel } from './evidence';
import { api } from '../services/api';
import { resolveQuestion } from './resolveQuestion';
import { conversationContext, nextHistory } from './conversation';
import { useDictation } from './useDictation';
import { useEffect, useRef, useState } from 'react';
import { ArrowUp, Mic, Square, Leaf, RotateCcw, X } from 'lucide-react';
import { IndianVoiceButton, stopIndianVoice } from '../components/common/IndianVoiceButton';
import type { SeasonalContext, AyurvedicConcept, Language, NavSection, RecentScanSummary, ScanAnalysisReport, UserProfile } from '../types/ayurveda';
import { checkRecipe, type Answer } from './answers';

interface Props {
  seasonalContext: SeasonalContext | null;
  chatConfigured: boolean;
  language: Language;
  section: NavSection;
  profile: UserProfile | null;
  report: ScanAnalysisReport | null;
  recent: RecentScanSummary[];
  concepts: AyurvedicConcept[];
  openReport: (id: string) => void;
  navigate: (section: NavSection) => void;
}

export function Ahara({ seasonalContext, chatConfigured, language, section, profile, report, recent, concepts, openReport, navigate }: Props) {
  const hi = language === 'hi';
  const dialog = useRef<HTMLDialogElement>(null);
  const latest = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState('');
  const mic = useDictation(language, text => setDraft(prev => [prev, text].filter(Boolean).join(' ').slice(0, 500)));
  const [turns, setTurns] = useState<{ question: string; answer: Answer }[]>([]);
  const [recipe, setRecipe] = useState('');
  const [open, setOpen] = useState(false);
  const [cloud, setCloud] = useState(false);
  const [pending, setPending] = useState(false);
  const cloudQuestions = useRef<string[]>([]);
  const inFlight = useRef<AbortController | null>(null);
  const cancelQuestion = () => {
    inFlight.current?.abort();
    inFlight.current = null;
    setPending(false);
  };
  useEffect(() => () => { inFlight.current?.abort(); inFlight.current = null; }, []);
  const last = turns.at(-1)?.answer;
  const prompts = [
    ...(profile ? [language === 'mr' ? 'आज काय खाऊ?' : hi ? 'आज क्या खाऊँ?' : 'What should I eat today?'] : []),
    language === 'mr' ? 'इथे काय करू?' : hi ? 'यहाँ क्या करूँ?' : 'Explain this screen',
    ...(report ? (language === 'mr' ? ['अहवाल समजावून सांग','सूचना दाखव','अतिरिक्त घटक'] : hi ? ['रिपोर्ट समझाओ','चेतावनी','योजक'] : ['Explain this report','Show warnings','Explain additives']) : []),
    ...(section === 'learn' ? concepts.slice(0, 3).map(c => language !== 'en' ? c.termHi : c.term) : []),
    ...(profile ? [language === 'mr' ? 'माझं प्रोफाइल' : hi ? 'मेरी प्रोफ़ाइल' : 'My profile'] : []),
    ...(profile ? (language === 'mr' ? ['माझे अहवाल','तुलना'] : hi ? ['मेरी रिपोर्ट','तुलना'] : ['My reports','Compare last two']) : []),
    ...(language === 'mr' ? ['पाककृती','हळद'] : hi ? ['रेसिपी','हल्दी'] : ['Explore a recipe','Turmeric']),
  ];
  useEffect(() => {
    if (open) latest.current?.scrollIntoView({block: 'start'});
  }, [turns, open]);
  function add(question: string, answer: Answer) {
    stopIndianVoice();
    mic.cancel();
    answer = checkEvidence(answer,language);
    cloudQuestions.current = privateOrUnsafe(question) ? [] : nextHistory(cloudQuestions.current,question,answer);
    if (privateOrUnsafe(question)) question = language === 'mr' ? 'प्रश्न लपवला' : hi ? 'सवाल छिपाया गया' : 'Question hidden';
    setTurns(prev => [...prev.slice(-11), { question, answer }]);
    setRecipe(answer.recipe ?? '');
    setDraft('');
  }
  async function ask(question: string, typed = false) {
    if (!question.trim() || inFlight.current) return;
    mic.cancel();
    stopIndianVoice();
    const request = new AbortController();
    inFlight.current = request;
    setPending(true);
    try {
      const answer = await resolveQuestion(question, {language,seasonalContext,report,concepts,recent,signedIn:!!profile,profile,section,...conversationContext(turns)},
        typed && cloud && chatConfigured ? (history,query) => api.interpretQuestion(query,section,language,request.signal,history) : undefined,cloudQuestions.current);
      if (inFlight.current === request) {
        add(question,answer);
      }
    } finally {
      if (inFlight.current === request) cancelQuestion();
    }
  }
  const close = () => dialog.current?.close();
  const chip = 'rounded-xl border border-[#EBC7DB] bg-white px-3 py-2 text-left text-xs font-medium text-[#830E50] hover:bg-[#FCEBF4] cursor-pointer break-words max-w-full';
  return <>
    <button type="button" aria-haspopup="dialog" onClick={() => {
      stopIndianVoice();
      window.dispatchEvent(new Event('ahara-open'));
      dialog.current?.showModal();
      setOpen(true);
    }} className="fixed right-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] md:bottom-6 md:right-7 z-40 flex items-center gap-2 rounded-full bg-[#790D4A] px-4 py-3 text-white font-semibold text-sm shadow-lg hover:bg-[#5A0736] cursor-pointer">
      <Leaf size={18}/>{language === 'mr' ? 'आहाराला विचारा' : hi ? 'आहारा से पूछें' : 'Ask Ahara'}
    </button>
    <dialog ref={dialog} aria-label={language === 'mr' ? 'आहाराला विचारा' : hi ? 'आहारा' : 'Ask Ahara'} onClose={() => {cloudQuestions.current = []; cancelQuestion(); mic.cancel(); stopIndianVoice(); setCloud(false); setOpen(false);}}
      onClick={e => {if (e.target === dialog.current) close();}}
      className="fixed inset-auto bottom-0 right-0 m-0 w-full max-w-full h-[90dvh] max-h-[94dvh] rounded-t-3xl md:right-6 md:bottom-6 md:w-[430px] md:h-[min(740px,90dvh)] md:rounded-3xl bg-[#FCF8FA] text-[#33202B] shadow-2xl backdrop:bg-black/25">
      <div className="flex flex-col h-full">
        <header className="bg-[#650E40] text-white px-5 py-4 flex gap-3 items-center">
          <Leaf className="shrink-0"/>
          <div className="min-w-0 flex-1">
            <h2 className="font-semibold text-lg">{language === 'mr' ? 'आहारा' : hi ? 'आहारा' : 'Ahara'}</h2>
            <p className="text-xs truncate text-pink-100">{report?.productName || (language === 'mr' ? 'आहार आणि रोजचे प्रश्न' : hi ? 'खाना और रोज़मर्रा के सवाल' : 'Food and everyday questions')}</p>
          </div>
          <button type="button" className="p-2" aria-label={language === 'mr' ? 'संभाषण पुसा' : hi ? 'बातचीत मिटाएँ' : 'Clear conversation'} onClick={() => {cloudQuestions.current = []; cancelQuestion(); mic.cancel(); stopIndianVoice(); setTurns([]); setDraft(''); setRecipe('');}}><RotateCcw size={17}/></button>
          <button type="button" className="p-2" aria-label={language === 'mr' ? 'बंद करा' : hi ? 'बंद करें' : 'Close'} onClick={close}><X size={21}/></button>
        </header>
        <div role="log" className="flex-1 overflow-y-auto overscroll-contain p-4 space-y-4 text-sm leading-relaxed">
          <div className="bg-white border border-[#F2DFEA] rounded-2xl p-4">
            <p className="font-semibold text-[#6D0B42]">{language === 'mr' ? 'नमस्कार! काय समजून घ्यायचं आहे?' : hi ? 'नमस्ते! क्या समझना चाहेंगे?' : 'Namaste! What would you like to understand?'}</p>
            <p className="mt-1">{language === 'mr' ? 'आहार किंवा अहवालाबद्दल विचारा.' : hi ? 'खाने और रिपोर्ट के बारे में पूछें।' : 'Ask about food, recipes or your reports.'}
              {chatConfigured && profile && (language === 'mr' ? ' इतर प्रश्न आणि पाककृतींसाठी Gemini सुरू करा.' : hi ? ' अन्य सवालों और व्यंजनों के लिए Gemini चालू करें।' : ' Turn on Gemini for general questions and cooking instructions.')}
            </p>
          </div>
          {turns.map(({question, answer}, index) => <div ref={index === turns.length-1 ? latest : undefined} key={index + question} className="space-y-3">
            <div className="ml-auto max-w-[85%] w-fit bg-[#830E50] text-white px-4 py-2.5 rounded-2xl rounded-br-sm break-words">{question}</div>
            <div className="bg-white border border-[#F2DFEA] rounded-2xl rounded-bl-sm p-4 space-y-3">
              {answer.via && <p className="text-xs font-semibold text-[#830E50]">{answer.searchPanel
                ? (language === 'mr' ? 'Google शोध · स्वतंत्र पडताळणी झालेली नाही' : hi ? 'Google खोज · स्वतंत्र जाँच नहीं हुई है' : 'Google Search · Not independently verified')
                : answer.via === 'generated'
                ? (language === 'mr' ? 'Gemini उत्तर · स्वतंत्र पडताळणी झालेली नाही' : hi ? 'Gemini का जवाब · स्वतंत्र जाँच नहीं हुई है' : 'Gemini answer · Not independently verified')
                : answer.via === 'Gemini'
                ? (language === 'mr' ? 'Gemini ने प्रश्न समजून घेतला' : hi ? 'Gemini ने सवाल समझा' : 'Question interpreted by Gemini')
                : (language === 'mr' ? 'Gemini उपलब्ध नाही. स्थानिक उत्तर.' : hi ? 'Gemini उपलब्ध नहीं है। स्थानीय जवाब।' : 'Gemini answer unavailable · Local reply')}</p>}
              <p className="whitespace-pre-line break-words">{answer.text}</p>
              {evidenceLabel(answer,language) && <p className="text-xs font-semibold text-[#634B59]">{evidenceLabel(answer,language)}</p>}
              {answer.searchPanel && <iframe title="Google Search" sandbox="allow-popups allow-popups-to-escape-sandbox" referrerPolicy="no-referrer" className="w-full border-0 h-28" srcDoc={`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:"><base target="_blank">`+answer.searchPanel}/>}
              {answer.unmatched && !cloud && chatConfigured && profile && <p className="text-xs text-[#830E50]">
                {language === 'mr' ? 'Gemini सुरू करून पुन्हा विचारा.' : hi ? 'Gemini चालू करके फिर पूछें।' : 'Enable Gemini below and ask again for a broader answer.'}
              </p>}
              {answer.sources?.length ? <div className="flex flex-wrap gap-2">
                {answer.sources.map((s,i) => <a key={i} href={s.url} target="_blank" rel="noreferrer" className="text-xs underline text-[#830E50]">{s.name} ↗</a>)}
              </div> : null}
              {answer.openProfile && <button className={chip} onClick={() => {close(); navigate('profile');}}>
                {language === 'mr' ? 'प्रोफाइल उघडा' : hi ? 'प्रोफ़ाइल खोलें' : 'Open profile'} →
              </button>}
              {answer.current && <button className={chip} onClick={() => {close(); navigate('results');}}>{language === 'mr' ? 'सध्याचा अहवाल उघडा' : hi ? 'रिपोर्ट देखें' : 'Open current report'} →</button>}
              {answer.reports?.map(id => {
                const scan = recent.find(s => s.id === id);
                return scan && <button key={id} className={chip + ' block w-full'} onClick={() => {close(); openReport(id);}}>
                  {scan.productName} · {new Date(scan.createdAt).toLocaleDateString(language === 'mr' ? 'mr-IN' : hi ? 'hi-IN' : 'en-IN')} →
                </button>;
              })}
              {open && !mic.listening && <IndianVoiceButton language={language} personal={answer.personal} text={answer.text}/>}
            </div>
          </div>)}
          {!pending && last?.recipe !== undefined && <div className="space-y-2">
            <textarea aria-label={language === 'mr' ? 'पाककृतीतील घटक' : hi ? 'सामग्री' : 'Recipe ingredients'} placeholder={language === 'mr' ? 'इंग्रजी नावं · Rice, cumin…' : hi ? 'अंग्रेज़ी में नाम · Rice, cumin…' : 'Rice, cumin, turmeric…'} maxLength={1200}
              rows={3} className="w-full bg-white border border-[#DFC9D7] rounded-xl p-3" value={recipe} onChange={e => setRecipe(e.target.value)}/>
            <button className={chip} disabled={!/[^,\s]/.test(recipe)} onClick={() => add(language === 'mr' ? 'घटक तपासा' : hi ? 'सामग्री जाँचें' : 'Check ingredients', checkRecipe(recipe,language,profile))}>
              {language === 'mr' ? 'घटक निश्चित करून तपासा' : hi ? 'सामग्री की पुष्टि और जाँच करें' : 'Confirm and check ingredients'}
            </button>
          </div>}
          <div className="flex gap-2 flex-wrap">{[...new Set(last?.suggestions?.length ? last.suggestions : prompts)].map(p =>
            <button type="button" key={p} className={chip} disabled={pending} onClick={() => ask(p)}>{p}</button>)}</div>
        </div>
        <form className="border-t border-[#F2DFEA] bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))]" onSubmit={e => { e.preventDefault(); ask(draft, true); }}>
          {profile && chatConfigured && <label className="flex items-start gap-2 text-xs mb-2 cursor-pointer">
            <input type="checkbox" className="mt-0.5 accent-[#830E50]" checked={cloud}
              onChange={e => { cloudQuestions.current = []; cancelQuestion(); setCloud(e.target.checked); }}/>
            {language === 'mr' ? 'Gemini + Google Search · सामान्य प्रश्न, पाककृती, न समजलेले प्रश्न, आधीचे जास्तीत जास्त २ Gemini प्रश्न, सध्याच्या पानाचं नाव आणि भाषा Google कडे पाठवा. संशोधनासाठी घटकाचं नाव PubMed / Europe PMC कडे पाठवा.'
              : hi ? 'Gemini + Google Search · सामान्य सवाल, रेसिपी और अनसुलझे सवाल, पिछले अधिकतम 2 Gemini सवाल, पेज के नाम और भाषा के साथ Google को भेजें। शोध के लिए सामग्री का नाम PubMed / Europe PMC को भेजें।'
              : 'Gemini + Google Search · Send general questions, recipe requests, unmatched prompts, up to 2 earlier Gemini questions, screen name and language to Google. For research, send the ingredient name to PubMed / Europe PMC. Omit private details.'}
          </label>}
          {pending && <p role="status" className="text-xs mb-2">{language === 'mr' ? 'प्रश्न समजून घेत आहे…' : hi ? 'सवाल समझ रही हूँ…' : 'Interpreting your question…'}</p>}
          <div className="flex items-center gap-2">
            {mic.supported && !pending && <button type="button" aria-label={mic.label} title={mic.label} aria-pressed={mic.listening}
              className="p-3 rounded-full bg-pink-50 text-[#830E50] aria-pressed:bg-red-100" onClick={mic.toggle}>
              {mic.listening ? <Square size={18}/> : <Mic size={18}/>}
            </button>}
            <input readOnly={pending || mic.listening} maxLength={500} className="rounded-2xl flex-1 min-w-0 border border-[#DFC9D7] px-3 py-2.5" value={draft} onChange={e => setDraft(e.target.value)}
              aria-label={language === 'mr' ? 'प्रश्न' : hi ? 'सवाल' : 'Question'} placeholder={language === 'mr' ? 'तुमचा प्रश्न लिहा…' : hi ? 'अपना सवाल लिखें…' : 'Ask a question…'}/>
            <button type="submit" disabled={pending || mic.listening || !draft.trim()} aria-label={language === 'mr' ? 'पाठवा' : hi ? 'भेजें' : 'Send'} className="bg-[#830E50] disabled:opacity-40 text-white rounded-full p-3"><ArrowUp size={18}/></button>
          </div>
          <p role="status" className="text-xs mt-2">{mic.hint}</p>
          <p className="text-[11px] mt-2 text-[#634B59]">{language === 'mr' ? 'फक्त माहितीसाठी. अ‍ॅलर्जीच्या सूचना पाकिटावर तपासा.' : hi ? 'केवल जानकारी के लिए। एलर्जी की पुष्टि पैकेट से करें।' : 'Educational only. Always check allergens on the packet.'}</p>
        </form>
      </div>
    </dialog>
  </>;
}
