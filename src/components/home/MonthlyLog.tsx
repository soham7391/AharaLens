import { useEffect, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { listMonth } from '../../services/userFirestoreService';
import { summarizeMonth, type LogEntry } from '../../utils/monthlyScans';
import type { Language, RecentScanSummary } from '../../types/ayurveda';

export function MonthlyLog({ uid, language, recent, onOpen }: {
  uid: string; language: Language; recent: RecentScanSummary[]; onOpen: (id: string) => void;
}) {
  const hi = language === 'hi';
  const locale = language === 'mr' ? 'mr-IN' : hi ? 'hi-IN' : 'en-IN';
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(() => new Date());
  const [samples, setSamples] = useState(false);
  const [entries, setEntries] = useState<LogEntry[]>();
  const [error, setError] = useState(false);
  const [attempt, retry] = useState(0);
  const year = month.getFullYear();
  const index = month.getMonth();
  const next = new Date(year, index + 1, 1);
  useEffect(() => {
    if (!open) return;
    const request = new AbortController();
    setEntries(undefined);
    setError(false);
    listMonth(uid, year, index, request.signal).then(rows => {
      if (!request.signal.aborted) setEntries(rows);
    }).catch(() => {
      if (!request.signal.aborted) setError(true);
    });
    return () => request.abort();
  }, [uid, year, index, recent, open, attempt]);
  const summary = summarizeMonth(entries ?? [], samples);
  return <details onToggle={e => setOpen(e.currentTarget.open)}
    className="rounded-2xl bg-white border border-[#EBC7DB] p-5 text-sm text-[#4A3542]">
    <summary className="cursor-pointer font-semibold text-lg text-[#6D0B42]">
      <CalendarDays className="inline mx-2" size={19}/>{language === 'mr' ? 'मासिक स्कॅन नोंद' : hi ? 'महीने का स्कैन रिकॉर्ड' : 'Monthly scan log'}
    </summary>
    <div className="flex items-center justify-between my-4 bg-[#FDF5F9] rounded-xl">
      <button type="button" className="p-3" aria-label={language === 'mr' ? 'मागील महिना' : hi ? 'पिछला महीना' : 'Previous month'}
        onClick={() => setMonth(new Date(year, index - 1, 1))}><ChevronLeft size={18}/></button>
      <strong>{month.toLocaleDateString(locale, { month: 'long', year: 'numeric' })}</strong>
      <button type="button" className="p-3 disabled:opacity-25" aria-label={language === 'mr' ? 'पुढील महिना' : hi ? 'अगला महीना' : 'Next month'}
        disabled={next > new Date()} onClick={() => setMonth(next)}><ChevronRight size={18}/></button>
    </div>
    <label className="flex items-center gap-2">
      <input type="checkbox" checked={samples} className="accent-[#830E50]" onChange={e => setSamples(e.target.checked)}/>
      {language === 'mr' ? 'नमुने समाविष्ट करा' : hi ? 'नमूने भी दिखाएँ' : 'Include sample packets'}
    </label>
    <div aria-live="polite" className="mt-4 space-y-4">
      {error ? <p>{language === 'mr' ? 'महिन्याच्या सर्व नोंदी मिळाल्या नाहीत.' : hi ? 'रिकॉर्ड नहीं मिला। कनेक्शन जाँचें।' : 'Could not load the full month. Check your connection.'}
        <button className="ml-2 underline" onClick={() => retry(n => n + 1)}>{language === 'mr' ? 'पुन्हा प्रयत्न करा' : hi ? 'फिर कोशिश करें' : 'Retry'}</button>
      </p> : !entries ? <p>{language === 'mr' ? 'नोंदी मिळवत आहोत…' : hi ? 'लोड हो रहा है…' : 'Loading scans…'}</p>
        : !summary.scans.length ? <p>{language === 'mr' ? 'या महिन्यात नोंदी नाहीत.' : hi ? 'इस महीने कोई स्कैन नहीं मिला।' : 'No matching scans this month.'}</p>
        : <>
          <dl className="grid grid-cols-3 gap-3">
            {[[language === 'mr' ? 'जतन केलेले स्कॅन' : hi ? 'कुल स्कैन' : 'Saved scans', summary.scans.length],
              [language === 'mr' ? 'अ‍ॅलर्जीशी जुळणारे घटक' : hi ? 'एलर्जी मिलान' : 'Allergy matches', summary.allergy],
              [language === 'mr' ? 'संपर्काच्या सूचना' : hi ? 'संपर्क की चेतावनी' : 'Cross-contact alerts', summary.crossContact]].map(([title, value]) =>
              <div key={title}><dt className="text-xs">{title}</dt><dd className="text-2xl text-[#830E50] font-semibold">{value}</dd></div>)}
          </dl>
          <p className="text-xs">{language === 'mr' ? 'प्रत्येक प्रकारची सूचना एका स्कॅनसाठी एकदाच मोजली जाते.' : hi ? 'हर तरह की चेतावनी प्रति स्कैन एक बार गिनी जाती है। स्कैन से पता नहीं चलता कि आपने क्या खाया।'
            : 'Each alert type counts once per scan, using the original report. Scans cannot tell us what you ate.'}</p>
          {summary.incomplete && <p>{language === 'mr' ? 'काही जुन्या अहवालांत माहिती अपूर्ण आहे.' : hi ? 'कुछ पुराने रिकॉर्ड अधूरे हैं।' : 'Some older reports have missing fields. Counts may be incomplete.'}</p>}
          {!!summary.top.length && <div>
            <h3 className="font-semibold">{language === 'mr' ? 'वारंवार दिसणारे घटक' : hi ? 'लेबल पर सबसे आम सामग्री' : 'Most common ingredient entries'}</h3>
            {summary.top.map(({ label, count }) => <div key={label} className="mt-2">
              <div className="flex gap-4 justify-between"><span className="break-words min-w-0">{label}</span><span>{count}/{summary.scans.length}</span></div>
              <div className="mt-1 h-1 rounded bg-[#FAEAF2]"><div className="h-full rounded bg-[#A21464]" style={{width: count * 100 / summary.scans.length + '%'}}/></div>
            </div>)}
          </div>}
          <div className="divide-y divide-[#F2DFEA] max-h-64 overflow-auto">
            {summary.scans.map(s => <button type="button" key={s.id} onClick={() => onOpen(s.id)}
              className="flex w-full justify-between text-left py-3 gap-3 text-[#830E50] hover:underline">
              <span>{s.product}{s.sample && (language === 'mr' ? ' (नमुना)' : hi ? ' (नमूना)' : ' (sample)')}</span>
              <span className="shrink-0">{new Date(s.date).toLocaleDateString(locale, { day: 'numeric', month: 'short' })} →</span>
            </button>)}
          </div>
        </>}
    </div>
    <p className="mt-3 text-xs">{language === 'mr' ? 'स्थानिक वेळ' : hi ? 'स्थानीय समय' : 'Local time'} · {Intl.DateTimeFormat().resolvedOptions().timeZone}</p>
  </details>;
}
