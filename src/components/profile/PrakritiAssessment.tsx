import { useState } from 'react';
import { items, introduction, examples, questionChoices } from '../../data/prakriti';
import { useLessonVoice } from '../../utils/useLessonVoice';
import { keys, scorePrakriti, type Dosha } from '../../utils/prakritiScoring';
import { prakritiInsights } from '../../utils/prakritiInsights';
import type { Language } from '../../types/ayurveda';
import { IndianVoiceButton } from '../common/IndianVoiceButton';

export function PrakritiAssessment({ language }: { language: Language }) {
  const mr = language === 'mr';
  const hi = language === 'hi';
  const { selectedVoice, rate } = useLessonVoice(language);
  const [step, setStep] = useState(-1);
  const [answers, setAnswers] = useState<Dosha[]>([]);
  const names = hi || mr ? ['वात', 'पित्त', 'कफ'] : ['Vata', 'Pitta', 'Kapha'];
  const name = (k: Dosha) => names[keys.indexOf(k)];
  const prompt = items[step]?.[language];
  const result = step === items.length ? scorePrakriti(answers) : null;
  const insights = result && prakritiInsights(answers, language);
  const limit = mr ? 'टक्केवारी तुमच्या उत्तरांची आहे. यावरून आजार, अन्नाची अ‍ॅलर्जी किंवा शरीरातील दोषांचं प्रमाण ठरत नाही. फक्त या निकालावरून आहार किंवा औषधं बदलू नका.'
    : hi ? 'ये प्रतिशत आपके उत्तरों का हिस्सा दिखाते हैं। इनसे शरीर में दोषों की मात्रा, बीमारी या खाने से एलर्जी का पता नहीं चलता। केवल इस नतीजे के आधार पर खाना या दवाएँ न बदलें।'
    : 'These percentages count answers. They cannot measure doshas in your body, diagnose illness or identify food allergies. Avoid changing your diet or medication based on this result alone.';
  const example = examples[step]?.[language];
  const primary = 'rounded-xl bg-[#830E50] text-white font-semibold px-4 py-3 disabled:opacity-40';
  const reset = (next: number) => { setAnswers([]); setStep(next); };
  const pattern = result?.pattern.length === 3 ? (hi || mr ? 'सम' : 'Sama')
    : result?.pattern.map(name).join(' · ') || (mr ? 'एक स्पष्ट गट ठरत नाही' : hi ? 'कोई स्पष्ट समूह नहीं' : 'No clear grouping');
  return <section lang={language} className="rounded-2xl border border-[#EBC7DB] bg-white p-5 space-y-4 text-sm text-[#4A3542]">
    <header className="flex justify-between items-center gap-3">
      <h2 className="text-base font-semibold text-[#1F1219]">{mr ? 'तुमची प्रकृती जाणून घ्या' : hi ? 'अपनी प्रकृति समझें' : 'Explore your Prakriti'}</h2>
      {step >= 0 && <button type="button" onClick={() => reset(-1)} className="text-[#830E50] underline">
        {mr ? 'उत्तरं पुसून बंद करा' : hi ? 'मिटाएँ और बंद करें' : 'Clear and close'}
      </button>}
    </header>
    <p className="text-xs leading-relaxed">{mr ? 'प्रौढांसाठी २१ प्रश्न. ही सोपी शैक्षणिक आवृत्ती स्वतंत्रपणे पडताळलेली नाही. हे निदान नाही. उत्तरं जतन होत नाहीत. प्रोफाइल आणि अ‍ॅलर्जी तपासणी बदलत नाही.'
      : hi
      ? 'वयस्कों के लिए 21 सवाल। यह सरल शैक्षिक रूपांतरण है। इसका अलग से सत्यापन नहीं हुआ है। यह निदान नहीं है। उत्तर सहेजे नहीं जाते और आपकी प्रोफ़ाइल या एलर्जी जाँच नहीं बदलती।'
      : '21 questions for adults. This simplified educational adaptation has not been validated separately. It cannot diagnose you. Answers stay on this screen and do not change your profile or allergy checks.'}</p>
    {step < 0 && <>
      <p>{introduction[language]}</p>
      <IndianVoiceButton language={language} text={introduction[language]} />
      <button type="button" className={primary + ' block'} onClick={() => reset(0)}>{mr ? 'माझं वय १८ वर्षे किंवा जास्त आहे · सुरू करा' : hi ? 'मैं 18 या उससे अधिक उम्र का हूँ। शुरू करें' : 'I’m 18 or older · Start'}</button>
    </>}
    {prompt && <>
      <div aria-live="polite" className="space-y-2">
        <p className="text-xs font-semibold text-[#830E50]">{hi || mr ? 'प्रश्न' : 'Question'} {step + 1} / {items.length}</p>
        <progress aria-label={mr ? 'प्रगती' : hi ? 'प्रगति' : 'Progress'} className="w-full h-2 accent-[#830E50]" value={step + 1} max={items.length}/>
        <h3 id="prakriti-question" className="font-semibold text-lg">{prompt[0]}</h3>
      </div>
      <IndianVoiceButton language={language} question={step} selectedVoice={selectedVoice} rate={rate} />
      {example && <details key={step} className="rounded-xl bg-[#FDF5F9] p-3">
        <summary className="cursor-pointer text-[#830E50]">{mr ? 'उदाहरण पाहा' : hi ? 'उदाहरण देखें' : 'Show an example'}</summary>
        <p className="my-2">{example}</p>
        <IndianVoiceButton language={language} text={example}/>
      </details>}
      <div role="radiogroup" aria-labelledby="prakriti-question" className="grid gap-2">
        {questionChoices(step, language).map(({index: i, label}, n) => <label key={keys[i]} className={'flex items-center gap-3 cursor-pointer p-3 rounded-xl border ' +
          (answers[step] === keys[i] ? 'bg-[#FDF5F9] border-[#830E50]' : 'border-[#EADCE5]')}>
          <input type="radio" name="prakriti-answer" className="accent-[#830E50]" checked={answers[step] === keys[i]}
            onChange={() => { const updated = [...answers]; updated[step] = keys[i]; setAnswers(updated); }}/>
          {n + 1}. {label}
        </label>)}
      </div>
      <div className="flex justify-between">
        <button type="button" disabled={!step} className="disabled:opacity-40" onClick={() => setStep(step - 1)}>{mr ? 'मागे' : hi ? 'पीछे' : 'Back'}</button>
        <button type="button" disabled={!answers[step]} className={primary} onClick={() => setStep(step + 1)}>
          {step + 1 === items.length ? (mr ? 'निकाल पाहा' : hi ? 'परिणाम देखें' : 'See results') : (mr ? 'पुढे' : hi ? 'आगे' : 'Next')}
        </button>
      </div>
    </>}
    {result && insights && <div aria-live="polite" className="space-y-3">
      <h3 className="font-semibold text-lg text-[#830E50]">{pattern}</h3>
      <p>{insights.meaning}</p>
      {keys.map(k => <div key={k}>
        <div className="flex justify-between"><span>{name(k)}</span><span>{result.counts[k]} / 21 · {(result.counts[k] * 100 / 21).toFixed(1)}%</span></div>
        <div className="rounded-full bg-[#FAEAF2] h-2"><div className="rounded-full bg-[#830E50] h-2" style={{ width: result.counts[k] * 100 / 21 + '%' }}/></div>
      </div>)}
      <h4 className="font-semibold">{mr ? 'तुमच्या उत्तरांमधली उदाहरणं' : hi ? 'आपके उत्तरों से उदाहरण' : 'How your answers shaped this result'}</h4>
      {insights.examples.map(example => <div key={example.name} className="border-l-2 border-[#EBC7DB] pl-3">
        <p className="text-xs"><strong>{example.name}</strong> · {example.question}</p>
        <p className="mt-1">“{example.answer}”</p>
      </div>)}
      <div className="rounded-xl bg-[#FDF5F9] p-4 space-y-2">
        <h4 className="font-semibold text-[#6D0B42]">{mr ? 'एक गोष्ट लक्षात घ्या' : hi ? 'एक बात पर गौर करें' : 'One thing to notice'}</h4>
        <p>{mr ? 'भुकेबद्दल तुमचं उत्तर' : hi ? 'भूख के बारे में आपका जवाब' : 'Your answer about hunger'} · “{insights.hunger}”</p>
        <p>{insights.reflection}</p>
      </div>
      <p className="text-xs leading-relaxed">{limit}</p>
      <IndianVoiceButton personal language={language} text={[pattern, insights.meaning,
        ...keys.map(k => name(k) + ' ' + (result.counts[k] * 100 / 21).toFixed(1) + (mr ? ' टक्के.' : hi ? ' प्रतिशत।' : ' percent.')),
        ...insights.examples.map(e => [e.name, e.question, e.answer].join('. ')),
        insights.reflection, limit].join(' ')} />
      <button className="block underline" type="button" onClick={() => setStep(0)}>{mr ? 'उत्तरं पुन्हा पाहा' : hi ? 'उत्तर फिर से देखें' : 'Review my answers'}</button>
      <button className="block underline" type="button" onClick={() => reset(0)}>{mr ? 'पुन्हा सुरू करा' : hi ? 'फिर से शुरू करें' : 'Retake'}</button>
    </div>}
    <footer className="text-xs">
      <a className="underline" href="https://doi.org/10.12688/wellcomeopenres.25166.2" target="_blank" rel="noreferrer">Bhargav et al. · BPI-21 · Table 2</a>
      {' · '}<a className="underline" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>
    </footer>
  </section>;
}
