import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Printer, Share2 } from 'lucide-react';
import { reportSummary } from '../../assistant/reportSummary';
import { alternativeText } from '../../data/foodAlternatives';
import { alertMr, suggestionMr } from '../../i18n/reportMr';
import type { Language, ScanAnalysisReport } from '../../types/ayurveda';

import { NutritionDashboard } from './NutritionDashboard';
import { classicalPassage } from '../../data/classicalReadings';
import { researchFor } from '../../data/ingredientResearch';

export function ReportExport({ report, language, timestamp }: {
  report: ScanAnalysisReport;
  language: Language;
  timestamp: string;
}) {
  const [preview, setPreview] = useState(false);
  const [detailed, setDetailed] = useState(false);
  const [status, setStatus] = useState('');
  const say = (en: string, hi: string, mr: string) => ({ en, hi, mr })[language];
  const source = {
    barcode: 'Open Food Facts · ' + (report.barcode || '') + ' · ODbL',
    camera_upload: say('Photo', 'फ़ोटो', 'फोटो'),
    manual_entry: say('Manual entry', 'मैनुअल प्रविष्टि', 'स्वतः भरलेले'),
    sample_preset: say('Sample', 'नमूना', 'नमुना'),
  }[report.sourceType];
  const mode = [timestamp, source, report.runtimeMode, report.corpusStatus].filter(Boolean).join(' · ');
  const overview = reportSummary(report, language).text;
  const alerts = report.alerts.map(a => {
    const local = language === 'mr' ? alertMr(a) : a;
    return [language === 'hi' ? a.titleHi : local.title,
      language === 'hi' ? a.detailHi : local.detail,
      a.labelLine || (a.matchedIngredient !== 'Profile Age Band' && a.matchedIngredient)]
      .filter(Boolean).join('\n');
  });
  const alternative = alternativeText(report, language);
  const summary = ['AharaLens', mode, overview, ...alerts,
    ...(alternative ? [alternative.title, alternative.idea, alternative.note] : [])].join('\n\n');
  const share = async () => {
    setStatus('');
    try {
      if (navigator.share) {
        await navigator.share({ text: summary });
      } else {
        await navigator.clipboard.writeText(summary);
        setStatus(say('Copied. Paste into WhatsApp.', 'कॉपी हुआ। WhatsApp में पेस्ट करें।', 'कॉपी केले. WhatsApp मध्ये पेस्ट करा.'));
      }
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return;
      setStatus(say('Select and copy the text above.', 'ऊपर का टेक्स्ट चुनकर कॉपी करें।', 'वरील मजकूर निवडून कॉपी करा.'));
    }
  };
  const button = 'rounded-xl border border-[#EBC7DB] px-4 py-3 text-[#830E50] font-semibold inline-flex items-center gap-2 cursor-pointer';
  return (
    <section className="text-sm space-y-3">
      <div className="flex flex-wrap gap-2">
        <button type="button" className={button} onClick={() => window.print()}>
          <Printer size={16} />{say('Print / Save as PDF', 'प्रिंट / PDF सेव करें', 'प्रिंट / PDF जतन करा')}
        </button>
        <button type="button" className={button} aria-expanded={preview} onClick={() => setPreview(!preview)}>
          <Share2 size={16} />{say('Share summary', 'सारांश साझा करें', 'सारांश शेअर करा')}
        </button>
      </div>
      <label className="flex gap-2 items-center text-xs text-[#4A3542] cursor-pointer">
        <input type="checkbox" checked={detailed} onChange={e => setDetailed(e.target.checked)} />
        {say('Include ingredient evidence and wellness notes in the PDF',
          'PDF में सामग्री के संदर्भ और सुझाव जोड़ें', 'PDF मध्ये घटकांचे संदर्भ आणि सूचना जोडा')}
      </label>
      {preview && <div className="space-y-3 rounded-xl bg-[#FAF5F8] p-4">
        <p>{say('Review personal alerts before sharing. Choose WhatsApp in the share menu if available.',
          'साझा करने से पहले निजी चेतावनियाँ जाँचें। उपलब्ध हो तो WhatsApp चुनें।',
          'शेअर करण्यापूर्वी वैयक्तिक सूचना तपासा. उपलब्ध असल्यास WhatsApp निवडा.')}</p>
        <textarea readOnly aria-label="AharaLens" className="w-full p-3 bg-white rounded-lg select-text" rows={8} value={summary} />
        <button type="button" className={button} onClick={share}>
          {typeof navigator.share === 'function' ? say('Share…', 'साझा करें…', 'शेअर करा…') : say('Copy summary', 'सारांश कॉपी करें', 'सारांश कॉपी करा')}
        </button>
        <p role="status">{status}</p>
      </div>}
      {createPortal(<article className="scan-print" lang={language}>
        <h1>AharaLens</h1>
        <p>{mode}</p>
        <p>{overview}</p>
        {report.nutrition && <NutritionDashboard panel={report.nutrition} language={language} child={report.pediatricRestricted} print/>}
        {alerts.length > 0 && <h2>{say('Alerts', 'चेतावनियाँ', 'सूचना')}</h2>}
        {alerts.map((text, i) => <p key={i}>{text}</p>)}
        {alternative && <section><h2>{alternative.title}</h2>{alternative.idea}<br />{alternative.note}</section>}
        <h2>{say('Ingredients', 'सामग्री', 'घटक')}</h2>
        <p>{(report.confirmedIngredients ?? report.ingredientInsights.map(i => i.ingredient.rawInput)).join(' · ')}</p>
        {detailed && report.ingredientInsights.map((item, i) => {
          const passage = classicalPassage(item.ingredient);
          const study = researchFor(item.ingredient);
          return <section key={i}>
          <strong>{item.ingredient.rawInput}</strong> · {item.evidenceStatus}
          {passage && <div><a href={passage.url}>Bhavaprakasha Nighantu {passage.location} · {passage.term}</a>
            {' · '}{say('Expert review pending','विशेषज्ञ समीक्षा बाकी है','तज्ज्ञांची पडताळणी बाकी आहे')}</div>}
          {study && <div><a href={'https://pubmed.ncbi.nlm.nih.gov/'+study.pmid+'/'}>PubMed · PMID {study.pmid}</a></div>}
          {item.verifiedClaims.map((claim, j) => <div key={j}>
            {language === 'hi' && claim.claimTextHi || claim.claimText} [{claim.evidenceIds.join(', ')}]
          </div>)}
        </section>})}
        {detailed && !report.pediatricRestricted && report.wellnessSuggestions.length > 0 && <>
          <h2>{say('Wellness suggestions', 'सुझाव', 'आरोग्य सूचना')}</h2>
          {report.wellnessSuggestions.map((s, i) => {
            const local = language === 'mr' ? suggestionMr(s) : s;
            return <p key={i}><strong>{language === 'hi' ? s.titleHi : local.title}</strong><br />
              {language === 'hi' ? s.detailHi : local.detail}</p>;
          })}
        </>}
      </article>, document.body)}
    </section>
  );
}
