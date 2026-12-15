import { useEffect, useRef, useState } from 'react';
import { ScanBarcode, ImageUp } from 'lucide-react';
import { api } from '../../services/api';
import { productUrl, validBarcode, type BarcodeProduct } from '../../utils/barcode';
import type { Language } from '../../types/ayurveda';
import type { AppStrings } from '../../i18n/translations';
import { GuidedCamera } from './GuidedCamera';

export function BarcodeLookup({ language, strings, disabled, onUse, onPhoto }: {
  language: Language;
  strings: AppStrings['scan'];
  disabled: boolean;
  onUse: (item: BarcodeProduct, action: 'review'|'type'|'photo'|'upload') => void;
  onPhoto: () => void;
}) {
  const say = (en: string, hi: string, mr: string) => ({en,hi,mr})[language];
  const [digits, setDigits] = useState('');
  const [camera, setCamera] = useState(false);
  const [item, setItem] = useState<BarcodeProduct>();
  const [status, setStatus] = useState<'idle'|'busy'|'reading'|'unreadable'|'invalid'|'missing'|'error'>('idle');
  const busy = status === 'busy' || status === 'reading';
  const upload = useRef<HTMLInputElement>(null);
  const request = useRef<AbortController | null>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => () => request.current?.abort(), []);
  function proceed(action: Parameters<typeof onUse>[1]) {
    if (!item) return;
    onUse(item,action);
    setItem(undefined);
    setDigits('');
  }

  async function readPhoto(file: File) {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setDigits('');
    setItem(undefined);
    setStatus('reading');
    try {
      const {readBarcodePhoto} = await import('./decodeBarcode');
      const code = await readBarcodePhoto(file, controller.signal);
      if (controller.signal.aborted) return;
      if (code) return lookup(code);
    } catch { /* Unsupported or damaged image. */ }
    if (!controller.signal.aborted) setStatus('unreadable');
  }

  async function lookup(raw: string) {
    request.current?.abort();
    setCamera(false);
    const code = raw.replace(/[\s-]/g, '');
    setDigits(code);
    setItem(undefined);
    if (!validBarcode(code)) { setStatus('invalid'); return; }
    const controller = new AbortController();
    request.current = controller;
    setStatus('busy');
    try {
      const {product} = await api.getBarcodeProduct(code, controller.signal);
      if (controller.signal.aborted) return;
      setItem(product ?? undefined);
      setStatus(product ? 'idle' : 'missing');
    } catch {
      if (!controller.signal.aborted) setStatus('error');
    }
  }

  const message = {
    idle: '',
    reading: say('Reading the photo on this device…','इस डिवाइस पर फोटो पढ़ रहे हैं…','या उपकरणावर फोटो वाचत आहोत…'),
    unreadable: say('Couldn’t read a barcode. Try a clear photo showing all the bars and both edges, or enter the digits.', 'बारकोड नहीं पढ़ पाए। दोनों किनारों सहित साफ़ फोटो चुनें या अंक लिखें।', 'बारकोड वाचता आला नाही. दोन्ही कडांसह स्पष्ट फोटो निवडा किंवा अंक भरा.'),
    busy: say('Looking up the product…','उत्पाद खोज रहे हैं…','उत्पादन शोधत आहोत…'),
    invalid: say('Check the digits and try again. Use 8, 12, 13 or 14 digits.', '8, 12, 13 या 14 अंक जाँचें।', '8, 12, 13 किंवा 14 अंक तपासा.'),
    missing: say('No listing found. Try the ingredient label instead.', 'उत्पाद नहीं मिला। सामग्री का फोटो लें।', 'नोंद मिळाली नाही. घटकांचा फोटो घ्या.'),
    error: say('Lookup unavailable. Use the label camera or paste the ingredients below.', 'खोज उपलब्ध नहीं है। फोटो लें या सामग्री नीचे लिखें।', 'शोध उपलब्ध नाही. फोटो घ्या किंवा खाली घटक लिहा.'),
  }[status];
  const button = 'min-h-11 rounded-xl px-4 py-2 font-semibold cursor-pointer disabled:opacity-50';
  const n = item?.nutrition;
  const facts = n && [
    n.kcal != null && n.kcal + ' kcal',
    n.sugar != null && say('Sugars','शर्करा','साखर') + ' ' + n.sugar + ' g',
    n.salt != null && say('Salt','नमक','मीठ') + ' ' + n.salt + ' g',
  ].filter(Boolean).join(' · ');
  return <section className="rounded-2xl border border-[#EBC7DB] bg-white p-4 space-y-3 text-sm text-[#4A3542]">
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" disabled={disabled || busy} onClick={() => setCamera(true)}
        className={button + ' flex w-full min-h-14 items-center justify-center gap-3 text-lg bg-[#830E50] text-white'}><ScanBarcode size={26}/>
        {say('Scan barcode','बारकोड स्कैन करें','बारकोड स्कॅन करा')}</button>
      <input ref={upload} hidden type="file" accept="image/*" onChange={event => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (file) void readPhoto(file);
      }}/>
      <button type="button" disabled={disabled || busy} onClick={() => upload.current?.click()}
        className={button + ' flex w-full sm:w-auto items-center justify-center gap-2 border border-[#EBC7DB] text-[#830E50]'}>
        <ImageUp size={19}/>{say('Upload barcode photo','बारकोड की फोटो अपलोड करें','बारकोडचा फोटो अपलोड करा')}
      </button>
      <form onSubmit={e => { e.preventDefault(); void lookup(digits); }} className="flex flex-1 min-w-0 gap-2 basis-64">
        <input type="text" inputMode="numeric" autoComplete="off" maxLength={22} ref={input}
          aria-label={say('Barcode digits','बारकोड अंक','बारकोड अंक')}
          placeholder={say('Or enter barcode digits','या बारकोड अंक लिखें','किंवा बारकोड अंक भरा')}
          className="min-w-0 flex-1 rounded-xl border border-[#DFC9D7] px-3"
          value={digits} onChange={e => {request.current?.abort();setDigits(e.target.value);setItem(undefined);setStatus('idle');}}/>
        <button className={button + ' border border-[#EBC7DB] text-[#830E50]'} disabled={disabled || !digits.trim() || busy}>
          {say('Look up','खोजें','शोधा')}</button>
      </form>
    </div>
    <p className="text-xs">{say('Only the code is sent to Open Food Facts. For foods without a barcode, use the label camera or type below.',
      'केवल कोड Open Food Facts को भेजा जाता है। बिना कोड के लेबल का फोटो लें या नीचे लिखें।',
      'फक्त कोड Open Food Facts कडे जातो. कोड नसल्यास लेबलचा फोटो घ्या किंवा खाली लिहा.')}</p>
    <div role="status">{message}</div>
    {item && <div className="rounded-xl bg-[#FCF6F9] p-4 space-y-2 break-words">
      <strong>{item.name || item.code}</strong> {item.brand}
      {item.text && <p>{item.text}</p>}
      <p className="font-medium">{item.entries.length
        ? say('No photo needed. Review the list, then confirm it matches the packet to start analysis.', 'फोटो ज़रूरी नहीं है। सूची को पैकेट से मिलाकर पुष्टि करें।', 'फोटो आवश्यक नाही. यादी पाकिटाशी तपासून पुष्टी करा.')
        : say('Product found, but there’s no usable ingredient list. AyurParam needs the ingredients. Type them from the packet or use a label photo.', 'उत्पाद मिला, लेकिन सामग्री की सूची उपलब्ध नहीं है। AyurParam के लिए पैकेट से सामग्री लिखें या लेबल का फोटो लें।', 'उत्पादन सापडले, पण घटकांची यादी उपलब्ध नाही. AyurParam साठी पाकिटावरील घटक लिहा किंवा लेबलचा फोटो घ्या.')}</p>
      {!!item.allergens.length && <p>{say('Listed allergens','एलर्जी कारक','अॅलर्जी घटक')} · {item.allergens.join(', ')}</p>}
      {!!item.traces.length && <p>{say('May contain','संभावित अंश','संभाव्य अंश')} · {item.traces.join(', ')}</p>}
      {facts && <p>{say('Per 100 g or 100 ml','प्रति 100 ग्राम या 100 मिली','प्रति 100 ग्रॅम किंवा 100 मिली')} · {facts}</p>}
      <a href={productUrl(item.code)} target="_blank" rel="noreferrer" className="underline">Open Food Facts · {item.code} · ODbL</a>
      <p className="text-xs">{say('Check the product and allergen notices against the packet. Continuing replaces your current scan inputs.',
        'पैकेट से उत्पाद, सामग्री और एलर्जी की सूचना मिलाएँ। यह सूची मौजूदा इनपुट की जगह लेगी।',
        'उत्पादन, घटक आणि अॅलर्जीच्या सूचना पाकिटाशी तपासा. ही यादी आधीच्या नोंदींची जागा घेईल.')}</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={disabled} className={button + ' bg-[#830E50] text-white'}
          onClick={() => proceed(item.entries.length ? 'review' : 'type')}>
          {item.entries.length ? say('Review & analyze with AyurParam','AyurParam से समीक्षा और विश्लेषण करें','AyurParam सह तपासा आणि विश्लेषण करा')
            : say('Type or paste ingredients','सामग्री लिखें या पेस्ट करें','घटक लिहा किंवा पेस्ट करा')}</button>
        <button type="button" disabled={disabled} className={button + ' border border-[#EBC7DB] text-[#830E50]'} onClick={()=>proceed('photo')}>
          {say('Photograph ingredient label','सामग्री का फोटो लें','घटकांचा फोटो घ्या')}</button>
        <button type="button" disabled={disabled} className={button + ' border border-[#EBC7DB] text-[#830E50]'} onClick={()=>proceed('upload')}>
          {say('Upload label photo','लेबल की फोटो अपलोड करें','लेबलचा फोटो अपलोड करा')}</button>
      </div>
    </div>}
    {!busy && !item && <button disabled={disabled} type="button" className={button + ' border border-[#EBC7DB] text-[#830E50]'}
      onClick={() => {setStatus('idle');setItem(undefined);onPhoto();}}>{say('Photograph ingredient label','सामग्री का फोटो लें','घटकांचा फोटो घ्या')}</button>}
    {camera && <GuidedCamera slot="back" strings={strings} language={language} onBarcode={lookup} onLabel={() => {setCamera(false);onPhoto();}}
      onClose={() => {setCamera(false);input.current?.focus();}}/>}
  </section>;
}
