import { samplesMr } from '../../i18n/reportMr';
import { useRef, useState } from 'react';
import { GuidedCamera } from './GuidedCamera';
import { NutritionEditor } from './NutritionEditor';
import { PacketComparison } from './PacketComparison';
import { BarcodeLookup } from './BarcodeLookup';
import { productUrl, type BarcodeProduct } from '../../utils/barcode';
import {
  Camera,
  CheckSquare,
  FileSearch,
  Loader2,
  LogIn,
  Plus,
  Square,
  Trash2,
  Upload,
} from 'lucide-react';
import type { AppStrings } from '../../i18n/translations';
import { api } from '../../services/api';
import type {
  EditableIngredient,
  Language,
  SampleProductPreset,
  ScanAnalysisReport,
  UserProfile,
} from '../../types/ayurveda';

interface ScanViewProps {
  language: Language;
  samples: SampleProductPreset[];
  strings: AppStrings;
  isGuest: boolean;
  profile: UserProfile | null;
  onSignInRequest: () => void;
  onGuestDemoReport: (report: ScanAnalysisReport) => void;
  onAnalysisComplete: (report: ScanAnalysisReport) => void;
}

type LabelSlot = 'front' | 'back';

export function ScanView({
  language,
  samples,
  strings,
  isGuest,
  profile,
  onSignInRequest,
  onGuestDemoReport,
  onAnalysisComplete,
}: ScanViewProps) {
  const isHi = language === 'hi';

  const [frontImage, setFrontImage] = useState<string | null>(null);
  const [backImage, setBackImage] = useState<string | null>(null);
  const [productName, setProductName] = useState('');
  const [rawTextFallback, setRawTextFallback] = useState('');
  const [sourceType, setSourceType] = useState<ScanAnalysisReport['sourceType']>('manual_entry');
  const [listing, setListing] = useState<BarcodeProduct>();
  const [nutrition,setNutrition] = useState<ScanAnalysisReport['nutrition']>();
  const review = useRef<HTMLElement>(null);
  const typedList = useRef<HTMLTextAreaElement>(null);
  function showReview() {
    window.requestAnimationFrame(() => {
      review.current?.focus({preventScroll:true});
      review.current?.scrollIntoView({block:'start'});
    });
  }

  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrProgress, setOcrProgress] = useState(0);
  const [ocrStageText, setOcrStageText] = useState('');
  const [ocrWarnings, setOcrWarnings] = useState<string[]>([]);
  const [ocrWarningsEn, setOcrWarningsEn] = useState<string[]>([]);
  const [ocrWarningsHi, setOcrWarningsHi] = useState<string[]>([]);
  const [ocrModeUsed, setOcrModeUsed] = useState<'live' | 'demo' | undefined>(undefined);
  const [rawExtractedPreview, setRawExtractedPreview] = useState('');

  const [ingredients, setIngredients] = useState<EditableIngredient[]>([]);
  const [newIngredientInput, setNewIngredientInput] = useState('');
  const [userConfirmed, setUserConfirmed] = useState(false);
  const [comparing,setComparing]=useState(false);

  const [analyzing, setAnalyzing] = useState(false);
  const [demoLoadingId, setDemoLoadingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Webcam capture modal state
  const [cameraTarget, setCameraTarget] = useState<LabelSlot | null>(null);
  const [panelCount, setPanelCount] = useState(1);
  const inputVersion = useRef(0);
  const resetReview = () => {
    setComparing(false);
    setNutrition(undefined);
    inputVersion.current++;
    if (sourceType === 'sample_preset' || sourceType === 'barcode') setProductName('');
    setListing(undefined);
    setIngredients([]);
    setRawExtractedPreview('');
    setOcrModeUsed(undefined);
    setSourceType('manual_entry');
    setUserConfirmed(false);
    setOcrWarnings([]);
    setOcrWarningsEn([]);
    setOcrWarningsHi([]);
  };
  const frontInputRef = useRef<HTMLInputElement | null>(null);
  const backInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileUpload = (slot: LabelSlot, file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resetReview();
        if (slot === 'front') setFrontImage(reader.result);
        else { setBackImage(reader.result); setPanelCount(1); }
        setErrorMsg(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const runOcrSequence = async (opts: {
    sampleId?: string;
    useUploadedOrText?: boolean;
  }) => {
    setErrorMsg(null);
    resetReview();
    const version = inputVersion.current;
    setOcrLoading(true);
    setOcrProgress(18);
    setOcrStageText(language === 'mr' ? 'तयारी सुरू आहे…' : isHi ? 'लेबल छवि तैयार हो रही है...' : 'Preparing label input...');

    const stageTimer1 = window.setTimeout(() => {
      setOcrProgress(55);
      setOcrStageText(language === 'mr' ? 'घटक वाचत आहोत…' : isHi ? 'सामग्री पैनल पढ़ा जा रहा है...' : 'Reading ingredient panel...');
    }, 220);

    const stageTimer2 = window.setTimeout(() => {
      setOcrProgress(84);
      setOcrStageText(language === 'mr' ? 'नोंदी तपासत आहोत…' : isHi ? 'सामग्री नाम अलग किए जा रहे हैं...' : 'Normalizing extracted tokens...');
    }, 460);

    try {
      const response = await api.extractOcr({
        sampleId: opts.sampleId,
        frontImageBase64: opts.useUploadedOrText ? frontImage ?? undefined : undefined,
        backImageBase64: opts.useUploadedOrText ? backImage ?? undefined : undefined,
        panelCount: opts.useUploadedOrText && backImage ? panelCount : undefined,
        rawTextFallback: opts.useUploadedOrText ? rawTextFallback : undefined,
        productNameHint: productName || undefined,
      });

      window.clearTimeout(stageTimer1);
      window.clearTimeout(stageTimer2);
      if (version !== inputVersion.current) return;
      setOcrProgress(100);
      setOcrStageText(language === 'mr' ? 'वाचन पूर्ण' : isHi ? 'निष्कर्षण पूर्ण' : 'Extraction complete');

      if (opts.sampleId) {
        setSourceType('sample_preset');
        setFrontImage(null);
        setBackImage(null); setPanelCount(1);
        const matchedSample = samples.find((s) => s.id === opts.sampleId);
        setRawTextFallback('');
        setProductName(
          language === 'mr' && matchedSample ? samplesMr[matchedSample.id]?.productName ?? response.detectedProductName : isHi && matchedSample ? matchedSample.productNameHi : response.detectedProductName
        );
      } else {
        if ((sourceType === 'sample_preset' || sourceType === 'barcode' || !productName.trim()) && response.detectedProductName) {
          setProductName(response.detectedProductName);
        }
        setSourceType(response.mode === 'live' ? 'camera_upload' : 'manual_entry');
      }

      setRawExtractedPreview(response.mode === 'demo' && !opts.sampleId ? '' : response.rawExtractedText);
      setIngredients(response.ingredients);
      setOcrWarnings(isHi ? response.warningsHi : response.warnings);
      setOcrWarningsEn(response.warnings);
      setOcrWarningsHi(response.warningsHi);
      setOcrModeUsed(response.mode === 'manual' ? undefined : response.mode);
      if (response.ingredients.length) showReview();
    } catch (err) {
      window.clearTimeout(stageTimer1);
      window.clearTimeout(stageTimer2);
      setErrorMsg(err instanceof Error ? err.message : 'OCR failed');
    } finally {
      window.setTimeout(() => setOcrLoading(false), 200);
    }
  };

  const handleUpdateIngredient = (id: string, value: string) => {
    setUserConfirmed(false);
    setIngredients((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, rawText: value, normalizedName: value } : item
      )
    );
  };

  const handleDeleteIngredient = (id: string) => {
    setUserConfirmed(false);
    setIngredients((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAddIngredient = () => {
    const trimmed = newIngredientInput.trim();
    if (!trimmed) return;
    setUserConfirmed(false);
    setIngredients((prev) => [
      ...prev,
      {
        id: `manual_${Date.now()}_${prev.length}`,
        rawText: trimmed,
        normalizedName: trimmed,
        source: 'manual',
      },
    ]);
    setNewIngredientInput('');
  };

  const handleSampleClick = async (sampleId: string) => {
    if (isGuest) {
      setErrorMsg(null);
      setDemoLoadingId(sampleId);
      try {
        const report = await api.getGuestSampleDemo(sampleId, language);
        onGuestDemoReport(report);
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Unable to load sample demonstration.');
      } finally {
        setDemoLoadingId(null);
      }
      return;
    }
    await runOcrSequence({ sampleId });
  };

  const handleAnalyzeConfirmed = async () => {
    if (isGuest) {
      onSignInRequest();
      return;
    }
    const cleaned = ingredients.map((i) => i.rawText.trim()).filter(Boolean);
    if (cleaned.length === 0 || !userConfirmed || comparing) return;

    setErrorMsg(null);
    setAnalyzing(true);
    try {
      const report = await api.analyzeConfirmedIngredients({
        productName: productName.trim() || (language === 'mr' ? 'पाकीटबंद अन्न' : isHi ? 'पैकेटबंद उत्पाद' : 'Packaged Food Product'),
        confirmedIngredients: cleaned,
        labelTranscript: sourceType==='barcode' ? undefined : rawExtractedPreview,
        barcode: sourceType==='barcode' ? listing?.code : undefined,
        userConfirmed: true,
        language,
        sourceType,
        ocrWarnings: ocrWarningsEn,
        ocrWarningsHi: ocrWarningsHi,
        ocrMode: ocrModeUsed,
        profileContext: profile
          ? {
              declaredAllergies: profile.declaredAllergies,
              customAllergies: profile.customAllergies,
              dietaryPreferences: profile.dietaryPreferences,
              ageBand: profile.ageBand,
              cityRegion: profile.cityRegion,
              previouslyAssessedPrakriti: profile.previouslyAssessedPrakriti,
            }
          : undefined,
      });
      onAnalysisComplete(nutrition ? {...report,nutrition} : report);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Analysis failed');
    } finally {
      setAnalyzing(false);
    }
  };

  const samplePanel = (
      <section className="bg-gradient-to-br from-white via-[#FFF9FC] to-[#FCEBF4]/60 rounded-2xl border border-[#EBC7DB] p-5 md:p-6 space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-[#1F1219]">{strings.scan.samplesTitle}</h2>
          <p className="text-xs text-[#634B59] mt-0.5">{strings.scan.samplesSubtitle}</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {samples.map((sample) => (
            <button
              key={sample.id}
              type="button"
              disabled={ocrLoading || analyzing || demoLoadingId !== null}
              onClick={() => void handleSampleClick(sample.id)}
              className="text-left p-4 rounded-xl border border-[#EBC7DB] bg-gradient-to-br from-[#FAF3F7] via-white to-[#FCEBF4]/80 hover:from-[#FCEBF4] hover:to-white hover:border-[#A21464]/50 hover:shadow-md hover:shadow-[#830E50]/10 transition-all duration-200 hover:scale-[1.02] active:scale-[0.99] flex flex-col justify-between gap-2 cursor-pointer disabled:opacity-60 disabled:hover:scale-100"
            >
              <div className="space-y-1">
                <p className="text-xs font-medium text-[#830E50]">
                  {demoLoadingId === sample.id
                    ? language === 'mr' ? 'नमुना उघडत आहोत…' : isHi
                      ? 'सैंपल लोड हो रहा है...'
                      : 'Loading sample...'
                    : `${language === 'mr' ? samplesMr[sample.id]?.category ?? sample.category : isHi ? sample.categoryHi : sample.category} · ${language === 'mr' ? 'नमुना' : isHi ? 'नमूना' : 'Sample Preset'}`}
                </p>
                <p className="text-sm font-semibold text-[#1F1219]">
                  {language === 'mr' ? samplesMr[sample.id]?.productName ?? sample.productName : isHi ? sample.productNameHi : sample.productName}
                </p>
              </div>
              <p className="text-xs text-[#634B59] leading-relaxed">
                {language === 'mr' ? samplesMr[sample.id]?.note ?? sample.note : isHi ? sample.noteHi : sample.note}
              </p>
            </button>
          ))}
        </div>
        {isGuest && errorMsg && (
          <p role="alert" className="text-xs font-medium text-[#881337]">
            {errorMsg}
          </p>
        )}
      </section>
  );

  const hasValidIngredients = ingredients.some((i) => i.rawText.trim().length > 0);

  return (
    <div className="space-y-8">
      <div className="space-y-2 max-w-3xl">
        <h1 className="font-display text-2xl md:text-3xl font-semibold text-[#1F1219]">
          {strings.scan.title}
        </h1>
        <p className="text-sm md:text-[15px] text-[#4A3542] leading-relaxed">
          {isGuest ? strings.scan.subtitle : language === 'mr' ? 'बारकोड स्कॅन करा. यादी नसल्यास घटक लिहा किंवा लेबलचा फोटो घ्या.' : isHi ? 'बारकोड स्कैन करें। सूची न मिले तो सामग्री लिखें या लेबल का फोटो लें।' : 'Scan the barcode first. If ingredients are missing, type them or use a label photo.'}
        </p>
      </div>

      {isGuest && samplePanel}
      {isGuest ? (
        <section className="bg-gradient-to-br from-white via-[#FFF9FC] to-[#FCEBF4] rounded-2xl border border-[#EBC7DB] p-6 md:p-8 space-y-4">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-display text-xl font-semibold text-[#1F1219]">
              {language === 'mr' ? 'स्कॅन करण्यासाठी Google ने साइन इन करा' : isHi
                ? 'कस्टम उत्पाद स्कैन करने के लिए Google से साइन इन करें'
                : 'Sign in with Google to scan your own packaged food'}
            </h2>
            <p className="text-sm text-[#4A3542] leading-relaxed">
              {language === 'mr' ? 'साइन इन न करता नमुने वापरता येतात.' : isHi
                ? 'अतिथि ऊपर दिए सैंपल डेमो देख सकते हैं। कस्टम लेबल अपलोड करने, OCR सामग्री संपादित करने, व्यक्तिगत एलर्जी अलर्ट लागू करने और अपनी निजी स्कैन रिपोर्ट सहेजने के लिए साइन इन करें।'
                : 'Guests can run the sample pantry demonstrations above. Sign in with Google to upload custom package labels, edit extracted ingredients, apply personal allergy alerts, and save your scan history privately.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onSignInRequest}
            className="min-h-[46px] px-5 py-2.5 bg-gradient-to-r from-[#6D0B42] via-[#830E50] to-[#A21464] hover:from-[#570834] hover:via-[#6D0B42] hover:to-[#8C1056] text-white text-sm font-semibold rounded-xl shadow-sm shadow-[#830E50]/25 inline-flex items-center gap-2 transition-all duration-200 hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            <span>{strings.landing.signInCta}</span>
          </button>
        </section>
      ) : (
      <>
      {/* Main Split: Upload / Capture & OCR Editor */}
      <BarcodeLookup language={language} strings={strings.scan} disabled={ocrLoading || analyzing || comparing}
        onPhoto={() => setCameraTarget('back')}
        onUse={(item,action) => {
          resetReview();
          setFrontImage(null);
          setBackImage(null);
          setPanelCount(1);
          setOcrProgress(0);
          setRawTextFallback('');
          setNewIngredientInput('');
          setErrorMsg(null);
          setProductName(item.name || item.brand || item.code);
          if (action === 'type') {
            typedList.current?.focus({preventScroll:true});
            window.requestAnimationFrame(()=>typedList.current?.scrollIntoView({block:'center'}));
            return;
          }
          if (action === 'photo') { setCameraTarget('back'); return; }
          if (action === 'upload') {
            if (backInputRef.current) backInputRef.current.value = '';
            backInputRef.current?.click();
            return;
          }
          setListing(item);
          setSourceType('barcode');
          setIngredients(item.entries.map((rawText,i) => ({
            id: 'barcode-' + i, rawText, normalizedName: rawText, source: 'barcode',
          })));
          showReview();
        }}/>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Image Capture + Raw Text */}
        <section className="lg:col-span-5 bg-gradient-to-br from-white via-[#FFFBFD] to-[#FCEBF4]/65 rounded-2xl border border-[#EBC7DB] p-5 md:p-6 space-y-5">
          {/* Front & Back Label Image Slots */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
            {/* Back / Ingredient Panel */}
            <div className="p-4 rounded-xl border border-[#EBC7DB] bg-gradient-to-br from-[#FDF5F9] to-white space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-[#1F1219]">
                    {strings.scan.backLabelTitle}
                  </h3>
                  <p className="text-xs text-[#634B59]">{strings.scan.backLabelHint}</p>
                </div>
                {backImage && (
                  <button
                    type="button"
                    onClick={() => { resetReview(); setBackImage(null); setPanelCount(1); }}
                    className="text-xs font-medium text-[#634B59] hover:text-[#881337] cursor-pointer"
                  >
                    {strings.scan.removeImage}
                  </button>
                )}
              </div>

              {backImage && (
                <img
                  src={backImage}
                  alt="Uploaded ingredient panel"
                  className="w-full h-36 object-contain rounded-lg border border-[#EBC7DB]"
                />
              )}

              <input
                ref={backInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFileUpload('back', e.target.files?.[0])}
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => backInputRef.current?.click()}
                  className="min-h-[40px] px-3 py-2 text-xs font-medium bg-white hover:bg-[#FCEBF4] border border-[#DFC9D7] hover:border-[#A21464] text-[#1F1219] rounded-lg inline-flex items-center gap-1.5 transition-all duration-200 hover:scale-[1.03] active:scale-[0.97] cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{strings.scan.uploadBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCameraTarget('back')}
                  className="min-h-[40px] px-3 py-2 text-xs font-medium bg-white hover:bg-[#FCEBF4] border border-[#DFC9D7] hover:border-[#A21464] text-[#1F1219] rounded-lg inline-flex items-center gap-1.5 transition-all duration-200 hover:scale-[1.03] active:scale-[0.97] cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>{strings.scan.cameraBtn}</span>
                </button>
              </div>
            </div>

            {/* Front Label */}
            <div className="p-4 rounded-xl border border-[#EBC7DB] bg-gradient-to-br from-[#FDF5F9] to-white space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-[#1F1219]">
                    {strings.scan.frontLabelTitle}
                  </h3>
                  <p className="text-xs text-[#634B59]">{strings.scan.frontLabelHint}</p>
                </div>
                {frontImage && (
                  <button
                    type="button"
                    onClick={() => { resetReview(); setFrontImage(null); }}
                    className="text-xs font-medium text-[#634B59] hover:text-[#881337] cursor-pointer"
                  >
                    {strings.scan.removeImage}
                  </button>
                )}
              </div>

              {frontImage && (
                <img
                  src={frontImage}
                  alt="Uploaded front product label"
                  className="w-full h-36 object-contain rounded-lg border border-[#EADCE5]"
                />
              )}

              <input
                ref={frontInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFileUpload('front', e.target.files?.[0])}
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => frontInputRef.current?.click()}
                  className="min-h-[40px] px-3 py-2 text-xs font-medium bg-white hover:bg-[#FCEBF4] border border-[#DFC9D7] hover:border-[#A21464] text-[#1F1219] rounded-lg inline-flex items-center gap-1.5 transition-all duration-200 hover:scale-[1.03] active:scale-[0.97] cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{strings.scan.uploadBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCameraTarget('front')}
                  className="min-h-[40px] px-3 py-2 text-xs font-medium bg-white hover:bg-[#FCEBF4] border border-[#DFC9D7] hover:border-[#A21464] text-[#1F1219] rounded-lg inline-flex items-center gap-1.5 transition-all duration-200 hover:scale-[1.03] active:scale-[0.97] cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>{strings.scan.cameraBtn}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Product Name */}
          <div className="space-y-1.5">
            <label htmlFor="product-name-input" className="block text-xs font-semibold text-[#1F1219]">
              {strings.scan.productNameLabel}
            </label>
            <input
              id="product-name-input"
              type="text"
              value={productName}
              onChange={(e) => {setProductName(e.target.value);setUserConfirmed(false);}}
              placeholder={strings.scan.productNamePlaceholder}
              className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-white border border-[#DFC9D7] rounded-xl focus:outline-2 focus:outline-[#A21464]"
            />
          </div>

          {/* Optional Paste Text Fallback */}
          <div className="space-y-1.5">
            <label htmlFor="raw-ingredients-textarea" className="block text-xs font-semibold text-[#1F1219]">
              {language === 'mr' ? 'घटक लिहा किंवा पेस्ट करा (फोटो आवश्यक नाही)' : isHi ? 'सामग्री लिखें या पेस्ट करें (फोटो ज़रूरी नहीं)' : 'Type or paste ingredients (no photo needed)'}
            </label>
            <textarea
              id="raw-ingredients-textarea"
              ref={typedList}
              rows={3}
              value={rawTextFallback}
              onChange={(e) => { resetReview(); setRawTextFallback(e.target.value); }}
              placeholder={strings.scan.pasteTextPlaceholder}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DFC9D7] rounded-xl focus:outline-2 focus:outline-[#A21464]"
            />
          </div>

          <button
            type="button"
            disabled={ocrLoading || (!frontImage && !backImage && !rawTextFallback.trim())}
            onClick={() => runOcrSequence({ useUploadedOrText: true })}
            className="w-full min-h-[46px] px-4 py-2.5 bg-gradient-to-r from-[#FCEBF4] via-[#F7D7EA] to-white hover:from-[#F5CBE3] hover:to-[#FCEBF4] border border-[#EBC7DB] disabled:opacity-50 text-[#6D0B42] text-sm font-semibold rounded-xl inline-flex items-center justify-center gap-2 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] disabled:hover:scale-100 cursor-pointer"
          >
            {ocrLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <FileSearch className="w-4 h-4" />
            )}
            <span>{rawTextFallback.trim() && !frontImage && !backImage
              ? language === 'mr' ? 'घटकांची यादी तपासा' : isHi ? 'सामग्री की समीक्षा करें' : 'Review typed ingredients'
              : strings.scan.extractBtn}</span>
          </button>

          {/* OCR Progress Bar */}
          {(ocrLoading || ocrProgress > 0) && (
            <div className="space-y-1.5 pt-1" aria-live="polite">
              <div className="flex items-center justify-between text-xs text-[#4A3542]">
                <span>{ocrStageText || strings.scan.progressLabel}</span>
                <span className="font-mono-tabular">{ocrProgress}%</span>
              </div>
              <div className="w-full h-2 bg-[#F2DFEA] rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#6D0B42] via-[#830E50] to-[#A21464] transition-all duration-200"
                  style={{ width: `${ocrProgress}%` }}
                />
              </div>
            </div>
          )}
        </section>

        {/* Right Column: Extracted Ingredient Review & Confirmation */}
        <section ref={review} tabIndex={-1} className="scroll-mt-24 lg:col-span-7 bg-gradient-to-br from-white via-[#FFFBFD] to-[#FCEBF4]/65 rounded-2xl border border-[#EBC7DB] p-5 md:p-6 space-y-5">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-semibold text-[#1F1219]">
              {strings.scan.extractedTitle}
            </h2>
            <p className="text-xs md:text-sm text-[#4A3542]">{strings.scan.extractedSubtitle}</p>
          </div>

          {listing && <div className="rounded-xl bg-amber-50 p-3 text-sm text-amber-950 space-y-2">
            <a className="underline" href={productUrl(listing.code)} target="_blank" rel="noreferrer">Open Food Facts · {listing.code} · ODbL</a>
            <p>{language === 'mr' ? 'पाकीट तपासा. गहाळ घटक आणि अॅलर्जीच्या सूचना खाली जोडा.' : isHi
              ? 'पैकेट जाँचें। छूटी सामग्री और एलर्जी की सूचना नीचे जोड़ें।'
              : 'Check the packet. Add missing ingredients and allergy notices below. Only the edited list will be analysed.'}</p>
            {!!listing.allergens.length && <p>{language === 'mr' ? 'अॅलर्जी घटक' : isHi ? 'एलर्जी कारक' : 'Listed allergens'} · {listing.allergens.join(', ')}</p>}
            {!!listing.traces.length && <p>{language === 'mr' ? 'संभाव्य अंश' : isHi ? 'संभावित अंश' : 'May contain'} · {listing.traces.join(', ')}</p>}
            <PacketComparison key={inputVersion.current} language={language} strings={strings.scan}
              entries={ingredients.map(i=>i.rawText)} disabled={analyzing || ocrLoading}
              onBusy={value=>{
                setComparing(value);
                if (value) setUserConfirmed(false);
              }}
              onReplace={result=>{
                setUserConfirmed(false);
                setIngredients(result.ingredients);
                setSourceType('camera_upload');
                setRawExtractedPreview(result.rawExtractedText);
                setOcrModeUsed('live');
                setOcrWarningsEn(result.warnings);
                setOcrWarningsHi(result.warningsHi);
                setOcrWarnings(isHi ? result.warningsHi : result.warnings);
              }}/>
          </div>}
          {ocrWarnings.length > 0 && (
            <div className="p-3.5 rounded-xl bg-[#FFFBEB] border border-[#EBD39C] text-xs text-[#78350F] space-y-1">
              {ocrWarnings.map((w, idx) => (
                <p key={idx}>{w}</p>
              ))}
            </div>
          )}

          {rawExtractedPreview && (
            <details className="text-xs text-[#634B59] bg-[#FAF5F8] rounded-xl border border-[#EADCE5] px-3.5 py-2.5">
              <summary className="cursor-pointer font-medium text-[#1F1219]">
                {language === 'mr' ? 'फोटोमधून वाचलेला मजकूर पाहा' : isHi ? 'कच्चा लेबल पाठ देखें' : 'View raw extracted label text'}
              </summary>
              <p className="mt-2 whitespace-pre-wrap leading-relaxed font-mono-tabular text-[11px]">
                {rawExtractedPreview}
              </p>
            </details>
          )}

          {/* Editable Ingredient List */}
          {ingredients.length === 0 ? (
            <div className="p-6 rounded-xl border border-dashed border-[#DFC9D7] bg-[#FAF5F8] text-sm text-[#634B59]">
              {strings.scan.emptyIngredients}
            </div>
          ) : (
            <div className="space-y-2.5">
              {ingredients.map((item, idx) => (
                <div key={item.id} className="flex items-center gap-2">
                  <span className="w-6 text-right text-xs text-[#634B59] font-mono-tabular shrink-0">
                    {idx + 1}.
                  </span>
                  <input
                    type="text"
                    value={item.rawText}
                    onChange={(e) => handleUpdateIngredient(item.id, e.target.value)}
                    aria-label={`Ingredient ${idx + 1}`}
                    className="flex-1 min-h-[44px] px-3.5 py-2 text-sm bg-[#FAF5F8] focus:bg-white border border-[#DFC9D7] rounded-xl focus:outline-2 focus:outline-[#A21464]"
                  />
                  <button
                    type="button"
                    onClick={() => handleDeleteIngredient(item.id)}
                    aria-label={`Remove ${item.rawText}`}
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#634B59] hover:text-[#881337] hover:bg-[#FFF1F2] transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Add Ingredient Row */}
          <div className="flex items-center gap-2 pt-1">
            <input
              type="text"
              value={newIngredientInput}
              onChange={(e) => setNewIngredientInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddIngredient();
                }
              }}
              placeholder={strings.scan.addIngredientPlaceholder}
              className="flex-1 min-h-[44px] px-3.5 py-2 text-sm bg-white border border-[#DFC9D7] rounded-xl focus:outline-2 focus:outline-[#A21464]"
            />
            <button
              type="button"
              onClick={handleAddIngredient}
              className="min-h-[44px] px-4 py-2 bg-gradient-to-r from-[#FCEBF4] to-white hover:from-[#F7D7EA] hover:to-[#FCEBF4] border border-[#EBC7DB] text-[#6D0B42] text-sm font-medium rounded-xl inline-flex items-center gap-1.5 transition-all duration-200 hover:scale-[1.03] active:scale-[0.97] whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{strings.scan.addIngredientBtn}</span>
            </button>
          </div>

          {(hasValidIngredients || nutrition) && <NutritionEditor key={inputVersion.current} listing={listing}
            language={language} strings={strings.scan} onChange={setNutrition}/>}
          {/* Mandatory User Confirmation Gate */}
          <div className="pt-3 border-t border-[#F2DFEA] space-y-4">
            <button
              type="button"
              role="checkbox"
              aria-checked={userConfirmed}
              disabled={!hasValidIngredients || comparing}
              onClick={() => setUserConfirmed((prev) => !prev)}
              className="w-full text-left flex items-start gap-3 p-3.5 rounded-xl border border-[#EBC7DB] bg-gradient-to-r from-[#FDF5F9] to-white hover:from-[#FCEBF4] hover:to-white disabled:opacity-50 transition-all duration-200 hover:scale-[1.01] disabled:hover:scale-100 cursor-pointer"
            >
              {userConfirmed ? (
                <CheckSquare className="w-5 h-5 text-[#830E50] shrink-0 mt-0.5" />
              ) : (
                <Square className="w-5 h-5 text-[#634B59] shrink-0 mt-0.5" />
              )}
              <span className="text-xs md:text-sm text-[#1F1219] leading-relaxed">
                {strings.scan.confirmCheckbox}
              </span>
            </button>

            {errorMsg && (
              <p role="alert" className="text-xs font-medium text-[#881337]">
                {errorMsg}
              </p>
            )}

            <button
              type="button"
              disabled={!hasValidIngredients || !userConfirmed || analyzing || comparing}
              onClick={handleAnalyzeConfirmed}
              className="w-full min-h-[48px] px-5 py-3 bg-gradient-to-r from-[#6D0B42] via-[#830E50] to-[#A21464] hover:from-[#570834] hover:via-[#6D0B42] hover:to-[#8C1056] disabled:from-[#D8AFC6] disabled:via-[#D8AFC6] disabled:to-[#E2C2D4] text-white text-sm font-semibold rounded-xl shadow-sm shadow-[#830E50]/25 inline-flex items-center justify-center gap-2 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] disabled:hover:scale-100 cursor-pointer disabled:cursor-not-allowed"
            >
              {analyzing && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{analyzing ? strings.scan.analyzingBtn : listing
                ? language === 'mr' ? 'AyurParam सह विश्लेषण करा' : isHi ? 'AyurParam से विश्लेषण करें' : 'Analyze with AyurParam'
                : strings.scan.analyzeBtn}</span>
            </button>
          </div>
        </section>
      </div>

      {samplePanel}
      {cameraTarget && (
        <GuidedCamera slot={cameraTarget} strings={strings.scan} language={language}
          onClose={() => setCameraTarget(null)}
          onSave={(image, count) => {
            resetReview();
            if (cameraTarget === 'front') setFrontImage(image);
            else { setBackImage(image); setPanelCount(count); }
            setErrorMsg(null);
            setCameraTarget(null);
          }}
        />
      )}
      </>
      )}
    </div>
  );
}
