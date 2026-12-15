import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {enhanceLabel,stabilityGate,thumbnail} from './ocrCamera';
import { Camera, Check, Plus, RotateCcw, X } from 'lucide-react';
import type { Language } from '../../types/ayurveda';
import type { AppStrings } from '../../i18n/translations';
import { assessFrame, combinePanels, cropFrame, focusHint, focusScore, mirrorByDefault } from './capture';

type Photo = { frame: HTMLCanvasElement; preview: string; quality: ReturnType<typeof assessFrame> };

export function GuidedCamera({ slot, language, strings, onClose, onSave, onBarcode, onLabel }: {
  slot: 'front' | 'back' | 'nutrition';
  language: Language;
  strings: AppStrings['scan'];
  onClose: () => void;
} & ({onSave: (image: string, count: number) => void; onBarcode?: never; onLabel?: never} |
     {onBarcode: (code: string) => void; onSave?: never; onLabel: () => void})) {
  const say = (en: string, hi: string, mr: string) => ({en, hi, mr})[language];
  const back = slot === 'back' && !onBarcode;
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const guide = useRef<HTMLDivElement>(null);
  const [quality, setQuality] = useState<Photo['quality']>();
  const [failed, setFailed] = useState(false);
  const [saved, setSaved] = useState<Photo[]>([]);
  const [shot, setShot] = useState<Photo>();
  const [saveError, setSaveError] = useState(false);
  const [mirrored, setMirrored] = useState(false);
  const [device, setDevice] = useState('');
  const [nextCamera, setNextCamera] = useState('');
  const [capturing, setCapturing] = useState(false);
  const [auto,setAuto]=useState(true);
  const [tip,setTip]=useState(-1);
  const [rejected,reject]=useState(false);
  const lock=useRef(false);
  const [barcodeSeen, setBarcodeSeen] = useState(false);
  const generation = useRef(0);
  const mirrorChoices = useRef(new Map<string, boolean>());

  useEffect(() => {
    const modal = dialog.current!;
    const player = video.current!;
    modal.showModal();
    let active = true;
    let stream: MediaStream | undefined;
    async function start() {
      try {
        const camera = await navigator.mediaDevices.getUserMedia({
          video: { ...(device ? {deviceId:{exact:device}} : {facingMode:{ideal:'environment'}}),
            width: { ideal: 1920 }, height: { ideal: 1080 } },
          audio: false,
        });
        if (!active) {
          camera.getTracks().forEach(track => track.stop());
          return;
        }
        stream = camera;
        player.srcObject = camera;
        const track = camera.getVideoTracks()[0];
        track.addEventListener('ended', () => { if (active) setFailed(true); });
        const settings = track.getSettings();
        setMirrored(mirrorChoices.current.get(device) ?? mirrorByDefault(settings.facingMode, track.label));
        navigator.mediaDevices.enumerateDevices().then(devices => {
          if (!active) return;
          const ids = devices.filter(d => d.kind === 'videoinput' && d.deviceId).map(d => d.deviceId);
          const index = ids.indexOf(settings.deviceId || device);
          setNextCamera(ids.length > 1 ? ids[(index + 1) % ids.length] : '');
        }).catch(() => {});
        await player.play();
        if (!active) return;
        try {
          const caps = track.getCapabilities?.() as {focusMode?: string[]} | undefined;
          if (caps?.focusMode?.includes('continuous')) {
            await track.applyConstraints({advanced:[{focusMode:'continuous'} as MediaTrackConstraintSet]});
          }
        } catch { /* Keep the browser's default focus mode. */ }
      } catch {
        if (active) setFailed(true);
      }
    }
    void start();
    return () => {
      active = false;
      generation.current++;
      stream?.getTracks().forEach(track => track.stop());
      player.srcObject = null;
      modal.close();
    };
  }, [device]);

  useEffect(() => {
    if (!onBarcode || failed) return;
    let active = true;
    let timer: number | undefined;
    import('./decodeBarcode').then(({decodeBarcode}) => {
      if (!active) return;
      timer = window.setInterval(() => {
        if (!guide.current || !video.current) return;
        const frame = cropFrame(video.current, guide.current, 1080);
        const pixels = frame?.getContext('2d')?.getImageData(0, 0, frame.width, frame.height);
        const code = pixels && decodeBarcode(pixels);
        if (code) {
          window.clearInterval(timer);
          onBarcode(code);
        }
      }, 300);
    }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; window.clearInterval(timer); };
  }, [onBarcode, failed]);

  useEffect(() => {
    if (shot || failed || capturing) return;
    const buffer=document.createElement('canvas');
    let stable=stabilityGate(),blurSince=0,lastTime=-1;
    setQuality(undefined);setTip(-1);
    function check() {
      if (!video.current || !guide.current) return;
      const now=performance.now();
      if(document.hidden||video.current.paused||video.current.currentTime===lastTime){
        setQuality(undefined);stable=stabilityGate();return;
      }
      lastTime=video.current.currentTime;
      const sample = cropFrame(video.current, guide.current, 640,buffer);
      const pixels = sample?.getContext('2d')?.getImageData(0, 0, sample.width, sample.height);
      const state=pixels?assessFrame(pixels):undefined;
      setQuality(state);
      if(!pixels||state!=='ready'){
        stable=stabilityGate();
        blurSince ||= now;
        setTip(now-blurSince<2000?-1:Math.floor((now-blurSince-2000)/2000)%4);
        return;
      }
      blurSince=0;setTip(-1);
      if(!onBarcode&&auto&&stable(now,thumbnail(pixels)))void capture();
    }
    check();
    const id = window.setInterval(check, 180);
    return () => window.clearInterval(id);
  }, [shot, failed, capturing, device, auto, !!onBarcode]);

  async function capture() {
    if (lock.current || onBarcode || document.hidden) return;
    lock.current=true;
    reject(false);
    const id = generation.current;
    setCapturing(true);
    setSaveError(false);
    setBarcodeSeen(false);
    try {
      let best: {frame: HTMLCanvasElement; score: number} | undefined;
      for (let i = 0; i < 3; i++) {
        if (i) await new Promise(resolve => window.setTimeout(resolve, 110));
        if (generation.current !== id || !video.current || !guide.current || document.hidden || video.current.paused) return;
        const frame = cropFrame(video.current, guide.current, 1920);
        const pixels = frame?.getContext('2d')?.getImageData(0, 0, frame.width, frame.height);
        if (!frame || !pixels) continue;
        const score = focusScore(pixels);
        if (focusHint(score)==='ready' && (!best || score > best.score)) best = {frame,score};
      }
      // Never sharpen a rejected image into a false pass.
      if (!best) { reject(true);setAuto(false);return; }
      const {frame,score} = best;
      const ctx=frame.getContext('2d')!;
      ctx.putImageData(enhanceLabel(ctx.getImageData(0,0,frame.width,frame.height)),0,0);
      setShot({frame, preview: frame.toDataURL('image/jpeg', 0.94), quality: focusHint(score)});
    } catch { setSaveError(true);setAuto(false); }
    finally { lock.current=false;if (generation.current === id) setCapturing(false); }
  }

  useEffect(() => {
    if (!shot || !back) return;
    let active = true;
    import('./decodeBarcode').then(({decodeBarcode}) => {
      if (!active) return;
      const {frame} = shot;
      const pixels = frame.getContext('2d')?.getImageData(0,0,frame.width,frame.height);
      setBarcodeSeen(!!pixels && !!decodeBarcode(pixels));
    }).catch(() => {});
    return () => { active = false; };
  }, [shot, back]);

  function save() {
    if (!onSave) return;
    const photos = shot ? [...saved, shot] : saved;
    try {
      const image = combinePanels(photos.map(p => p.frame));
      if (!image.startsWith('data:image/jpeg;base64,')) throw Error('Empty photo');
      onSave(image, photos.length);
    } catch {
      setSaveError(true);
    }
  }

  const status = shot?.quality ?? quality;
  const hint = status === 'dark' ? say('Too dark. Move into even light.', 'रोशनी कम है। उजाले में जाएँ।', 'प्रकाश कमी आहे. उजेडात जा.')
    : status === 'soft' ? say('Looks blurry. Move the pack a little farther away and hold still.', 'धुंधला है। पैकेट थोड़ा दूर रखें और स्थिर रहें।', 'अस्पष्ट दिसते. पाकीट थोडे दूर धरून स्थिर ठेवा.')
    : status === 'ready' ? say('Check that the smallest print is readable.', 'सबसे छोटे अक्षर भी साफ़ दिखने चाहिए।', 'सर्वात लहान अक्षरेही स्पष्ट दिसतात का ते तपासा.')
    : say('Starting camera…', 'कैमरा शुरू हो रहा है…', 'कॅमेरा सुरू होत आहे…');
  const heading = slot==='nutrition' ? say('Nutrition table','पोषण तालिका','पोषण तक्ता') :
    back ? say('Ingredients & allergens', 'सामग्री और एलर्जी', 'घटक आणि अॅलर्जी') : say('Front of pack', 'पैकेट का सामने का भाग', 'पाकिटाची पुढची बाजू');
  const button = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2 font-semibold cursor-pointer disabled:opacity-50';
  const primary = button + ' bg-[#830E50] text-white flex-1';
  const secondary = button + ' border border-[#EBC7DB] text-[#760D48]';
  const warning = status === 'soft' || status === 'dark';
  const tips=[
    say('Hold your phone steady','फ़ोन स्थिर रखें','फोन स्थिर ठेवा'),
    say('Move farther if the lens cannot focus','फ़ोकस के लिए थोड़ा दूर जाएँ','फोकससाठी थोडे दूर जा'),
    say('Move closer if the print is tiny','छोटे अक्षरों के लिए पास आएँ','अक्षरे लहान असल्यास जवळ या'),
    say('Increase lighting and avoid glare','रोशनी बढ़ाएँ और चमक से बचें','प्रकाश वाढवा आणि चकाकी टाळा')
  ];
  return createPortal(
    <dialog ref={dialog} onCancel={onClose} aria-labelledby="capture-title"
      className="m-auto max-h-[100dvh] w-screen max-w-3xl overflow-y-auto sm:rounded-2xl bg-white text-[#24151e] backdrop:bg-black/75">
      <div className="space-y-2 px-2 pt-2 pb-[max(12px,env(safe-area-inset-bottom))] sm:px-4 text-sm">
        <header className="flex items-center justify-between gap-3">
          <h2 id="capture-title" className="text-lg font-semibold">{onBarcode ? say('Scan barcode','बारकोड स्कैन करें','बारकोड स्कॅन करा') : heading}</h2>
          {back && <span className="ml-auto rounded-full bg-[#FAEDF4] px-3 py-1 text-xs font-semibold">{saved.length + 1} / 3</span>}
          <button type="button" onClick={onClose} aria-label={strings.closeCamera} className="grid size-11 place-items-center"><X size={20}/></button>
        </header>
        {onBarcode ? <p role="status">{failed ? say('Camera unavailable. Enter the digits instead.', 'कैमरा उपलब्ध नहीं है। अंक लिखें।', 'कॅमेरा उपलब्ध नाही. अंक भरा.') :
          say('Keep all bars upright inside the frame. Lookup starts automatically.', 'सभी पट्टियाँ सीधी फ़्रेम में रखें। खोज अपने आप शुरू होगी।', 'सर्व पट्ट्या उभ्या चौकटीत ठेवा. शोध आपोआप सुरू होईल.')}</p> :
        failed && !shot ? <p role="alert">{say('Camera unavailable. Allow camera access or upload a saved image.', 'कैमरे की अनुमति दें या फोटो अपलोड करें।', 'कॅमेऱ्याला परवानगी द्या किंवा फोटो अपलोड करा.')}</p> :
          <p className="leading-relaxed">{shot ? say('Review the crop. Nothing has been uploaded yet.', 'फोटो जाँचें। अभी कुछ अपलोड नहीं हुआ है।', 'फोटो तपासा. अजून काहीही अपलोड केलेले नाही.')
            : slot==='nutrition' ? say('Include the column heading, names and units. Keep the rows level.', 'शीर्षक, नाम और इकाइयाँ सीधी रखें।','शीर्षक, नावे व एकके सरळ ठेवा.')
            : !back ? say('Fit the product name and brand inside the frame.', 'नाम और ब्रांड फ़्रेम के अंदर रखें।', 'नाव आणि ब्रँड चौकटीत ठेवा.')
            : saved.length ? say('Rotate the pack slightly. Repeat a few words from the last photo.', 'पैकेट थोड़ा घुमाएँ। पिछली फोटो के कुछ शब्द फिर से दिखाएँ।', 'पाकीट थोडे फिरवा. मागील फोटोतील काही शब्द पुन्हा दिसू द्या.')
            : say('Fill the frame with the ingredient list and allergy warnings. Only the area inside is saved.', 'सामग्री और एलर्जी की चेतावनी फ़्रेम में रखें। केवल अंदर का भाग सहेजा जाएगा।', 'घटक आणि अॅलर्जीच्या सूचना चौकटीत ठेवा. फक्त आतला भाग जतन होईल.')}</p>}
        {!shot && <div className="flex flex-wrap gap-2">
          {!onBarcode&&!failed&&<label className={secondary}><input type="checkbox" checked={auto} disabled={capturing} onChange={e=>setAuto(e.target.checked)}/>{say('Auto-capture','ऑटो कैप्चर','ऑटो कॅप्चर')}</label>}
          {!failed && <button type="button" disabled={capturing} className={secondary} aria-pressed={mirrored}
            onClick={() => {mirrorChoices.current.set(device,!mirrored);setMirrored(!mirrored);}}>
            {say('Mirror preview','मिरर व्यू','मिरर दृश्य')} {mirrored && <Check size={16}/>}
          </button>}
          {(nextCamera || (failed && device)) && <button type="button" disabled={capturing} className={secondary}
            onClick={() => {setQuality(undefined);setFailed(false);setDevice(failed ? '' : nextCamera);setNextCamera('');}}>
            {say('Switch camera','कैमरा बदलें','कॅमेरा बदला')}
          </button>}
        </div>}
        <div hidden={!!shot || failed} className="relative h-[clamp(240px,calc(100dvh_-_330px),620px)] overflow-hidden rounded-xl bg-black">
          <video ref={video} muted playsInline autoPlay className="h-full w-full object-cover" style={{transform:mirrored ? 'scaleX(-1)' : undefined}} />
          <div ref={guide} className={'pointer-events-none absolute rounded-md outline-2 shadow-[0_0_0_100vmax_rgba(0,0,0,0.58)] ' +
            (onBarcode ? 'inset-x-[3%] inset-y-[18%] ' : back ? 'inset-x-[3%] inset-y-[7%] ' : 'inset-x-[4%] inset-y-[6%] ') +
            (warning ? 'outline-amber-300' : 'outline-white')} />
          {warning&&<div className="pointer-events-none absolute inset-x-4 bottom-6 rounded-xl bg-black/80 p-3 text-center text-white">
            {status==='dark'?tips[3]:say('Blurry image. Hold steady.','धुंधली तस्वीर। स्थिर रहें।','चित्र अस्पष्ट आहे. स्थिर राहा.')}
            {tip>=0&&<p>{tips[tip]}</p>}
          </div>}
        </div>
        {rejected&&<p role="alert">{say('Photo rejected. Improve focus or lighting, then tap Capture to retake.','फ़ोकस या रोशनी सुधारकर फिर फोटो लें।','फोकस किंवा प्रकाश सुधारून पुन्हा फोटो घ्या.')}</p>}
        {shot && <img src={shot.preview} className="max-h-[44dvh] w-full rounded-xl bg-black object-contain" alt={heading} />}
        {(!failed || shot) && <p role="status" className={warning ? 'rounded-lg bg-amber-50 p-2 text-amber-900' : 'text-[#594452]'}>{hint}</p>}
        {saved.length > 0 && <div className="flex gap-2">
          {saved.map((photo,i) => <button type="button" key={i} className="relative" aria-label={strings.removeImage + ' ' + (i+1)}
            onClick={() => setSaved(saved.filter((_,n) => n !== i))}>
            <img src={photo.preview} alt="" className="h-14 w-24 rounded-md border object-contain" />
            <X className="absolute right-0 top-0 rounded-full bg-black/70 text-white" size={18}/>
          </button>)}
        </div>}
        {shot && barcodeSeen && <p role="alert" className="rounded-lg bg-amber-50 p-2 text-amber-900">
          {say('Barcode detected. If the ingredients aren’t visible, retake the photo with the ingredient list centered.', 'बारकोड मिला। सामग्री नहीं दिख रही तो सूची को बीच में रखकर फिर फोटो लें।', 'बारकोड सापडला. घटक दिसत नसल्यास यादी मध्यभागी ठेवून पुन्हा फोटो घ्या.')}
        </p>}
        {saveError && <p role="alert">{say('Could not capture the photo. Try again.', 'फोटो फिर लें।', 'फोटो पुन्हा घ्या.')}</p>}
        <div className="flex flex-wrap gap-2">
          {onBarcode ? <>
            <button type="button" className={secondary} onClick={onClose}>{say('Enter digits instead','अंक लिखें','अंक भरा')}</button>
            <button type="button" className={primary} onClick={onLabel}>{say('Scan label','लेबल स्कैन करें','लेबल स्कॅन करा')}</button>
          </> : shot ? <>
            <button type="button" className={secondary} onClick={() => setShot(undefined)}><RotateCcw size={16}/>{say('Retake', 'फिर लें', 'पुन्हा घ्या')}</button>
            {back && saved.length < 2 && !failed && <button type="button" className={secondary} onClick={() => { setSaved([...saved,shot]); setShot(undefined); }}>
              <Plus size={16}/>{say('Next angle', 'अगला कोण', 'पुढचा कोन')}</button>}
          </> : !failed && <button type="button" disabled={quality!=='ready' || capturing} onClick={capture} className={primary}><Camera size={18}/>{capturing ? say('Hold still…','स्थिर रहें…','स्थिर राहा…') : strings.capturePhoto}</button>}
          {(shot || saved.length > 0) && <button type="button" disabled={capturing} className={shot ? primary : secondary} onClick={save}><Check size={16}/>
            {say('Use photos', 'फोटो रखें', 'फोटो वापरा')} ({saved.length + Number(!!shot)})</button>}
        </div>
        {back && !failed && <p className="text-xs text-[#674f5f]">{say('For a curved label, take up to 3 overlapping photos in order. Check the combined text before confirming.', 'गोल पैकेट के लिए क्रम से 3 तक ओवरलैपिंग फोटो लें। पुष्टि से पहले पूरा पाठ जाँचें।', 'गोल पाकिटासाठी क्रमाने ३ पर्यंत एकमेकांवर येणारे फोटो घ्या. पुष्टीपूर्वी मजकूर तपासा.')}</p>}
      </div>
    </dialog>, document.body);
}
