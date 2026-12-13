import { samplesMr } from '../../i18n/reportMr';
import { useCallback, useEffect, useRef, useState } from 'react';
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
  X,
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
  const [sourceType, setSourceType] = useState<'camera_upload' | 'sample_preset' | 'manual_entry'>('manual_entry');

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

  const [analyzing, setAnalyzing] = useState(false);
  const [demoLoadingId, setDemoLoadingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Webcam capture modal state
  const [cameraTarget, setCameraTarget] = useState<LabelSlot | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const cameraRequest = useRef(0);
  const inputVersion = useRef(0);
  const resetReview = () => {
    inputVersion.current++;
    if (sourceType === 'sample_preset') setProductName('');
    setIngredients([]);
    setRawExtractedPreview('');
    setOcrModeUsed(undefined);
    setSourceType('manual_entry');
    setUserConfirmed(false);
    setOcrWarnings([]);
    setOcrWarningsEn([]);
    setOcrWarningsHi([]);
  };
  const attachVideo = useCallback((video: HTMLVideoElement | null) => {
    videoRef.current = video;
    if (video) video.srcObject = streamRef.current;
  }, []);

  const frontInputRef = useRef<HTMLInputElement | null>(null);
  const backInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      cameraRequest.current += 1;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, []);

  const stopCameraStream = () => {
    cameraRequest.current += 1;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraTarget(null);
    setCameraError(null);
    setCameraReady(false);
  };

  const openWebcam = async (slot: LabelSlot) => {
    stopCameraStream();
    const request = cameraRequest.current;
    setCameraTarget(slot);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(
        language === 'mr' ? 'कॅमेरा उपलब्ध नाही. फोटो निवडा.' : isHi
          ? 'इस ब्राउज़र में लाइव कैमरा उपलब्ध नहीं है। कृपया छवि अपलोड बटन का उपयोग करें।'
          : 'Live camera preview is unavailable in this browser context. Please use Upload image instead.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      if (request !== cameraRequest.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch {
      if (request !== cameraRequest.current) return;
      setCameraError(
        language === 'mr' ? 'कॅमेऱ्याची परवानगी मिळाली नाही.' : isHi
          ? 'कैमरा अनुमति नहीं मिली। कृपया छवि अपलोड बटन से फोटो चुनें।'
          : 'Camera permission was not granted. You can upload a saved label photo instead.'
      );
    }
  };

  const captureFromWebcam = () => {
    const video = videoRef.current;
    if (!cameraTarget || !video || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA ||
        !video.videoWidth || !video.videoHeight) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    resetReview();
    if (cameraTarget === 'front') {
      setFrontImage(dataUrl);
    } else {
      setBackImage(dataUrl);
    }
    stopCameraStream();
  };

  const handleFileUpload = (slot: LabelSlot, file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resetReview();
        if (slot === 'front') setFrontImage(reader.result);
        else setBackImage(reader.result);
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
        setBackImage(null);
        const matchedSample = samples.find((s) => s.id === opts.sampleId);
        setRawTextFallback('');
        setProductName(
          language === 'mr' && matchedSample ? samplesMr[matchedSample.id]?.productName ?? response.detectedProductName : isHi && matchedSample ? matchedSample.productNameHi : response.detectedProductName
        );
      } else {
        if ((sourceType === 'sample_preset' || !productName.trim()) && response.detectedProductName) {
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
    if (cleaned.length === 0 || !userConfirmed) return;

    setErrorMsg(null);
    setAnalyzing(true);
    try {
      const report = await api.analyzeConfirmedIngredients({
        productName: productName.trim() || (language === 'mr' ? 'पाकीटबंद अन्न' : isHi ? 'पैकेटबंद उत्पाद' : 'Packaged Food Product'),
        confirmedIngredients: cleaned,
        labelTranscript: rawExtractedPreview,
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
      onAnalysisComplete(report);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Analysis failed');
    } finally {
      setAnalyzing(false);
    }
  };

  const hasValidIngredients = ingredients.some((i) => i.rawText.trim().length > 0);

  return (
    <div className="space-y-8">
      <div className="space-y-2 max-w-3xl">
        <h1 className="font-display text-2xl md:text-3xl font-semibold text-[#1F1219]">
          {strings.scan.title}
        </h1>
        <p className="text-sm md:text-[15px] text-[#4A3542] leading-relaxed">
          {strings.scan.subtitle}
        </p>
      </div>

      {/* Sample Packaged Label Presets */}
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
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Image Capture + Raw Text */}
        <section className="lg:col-span-5 bg-gradient-to-br from-white via-[#FFFBFD] to-[#FCEBF4]/65 rounded-2xl border border-[#EBC7DB] p-5 md:p-6 space-y-5">
          {/* Front & Back Label Image Slots */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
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
                  className="w-full h-36 object-cover rounded-lg border border-[#EADCE5]"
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
                  onClick={() => openWebcam('front')}
                  className="min-h-[40px] px-3 py-2 text-xs font-medium bg-white hover:bg-[#FCEBF4] border border-[#DFC9D7] hover:border-[#A21464] text-[#1F1219] rounded-lg inline-flex items-center gap-1.5 transition-all duration-200 hover:scale-[1.03] active:scale-[0.97] cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>{strings.scan.cameraBtn}</span>
                </button>
              </div>
            </div>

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
                    onClick={() => { resetReview(); setBackImage(null); }}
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
                  className="w-full h-36 object-cover rounded-lg border border-[#EBC7DB]"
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
                  onClick={() => openWebcam('back')}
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
              onChange={(e) => setProductName(e.target.value)}
              placeholder={strings.scan.productNamePlaceholder}
              className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-white border border-[#DFC9D7] rounded-xl focus:outline-2 focus:outline-[#A21464]"
            />
          </div>

          {/* Optional Paste Text Fallback */}
          <div className="space-y-1.5">
            <label htmlFor="raw-ingredients-textarea" className="block text-xs font-semibold text-[#1F1219]">
              {strings.scan.pasteTextLabel}
            </label>
            <textarea
              id="raw-ingredients-textarea"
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
            <span>{strings.scan.extractBtn}</span>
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
        <section className="lg:col-span-7 bg-gradient-to-br from-white via-[#FFFBFD] to-[#FCEBF4]/65 rounded-2xl border border-[#EBC7DB] p-5 md:p-6 space-y-5">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-semibold text-[#1F1219]">
              {strings.scan.extractedTitle}
            </h2>
            <p className="text-xs md:text-sm text-[#4A3542]">{strings.scan.extractedSubtitle}</p>
          </div>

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

          {/* Mandatory User Confirmation Gate */}
          <div className="pt-3 border-t border-[#F2DFEA] space-y-4">
            <button
              type="button"
              role="checkbox"
              aria-checked={userConfirmed}
              disabled={!hasValidIngredients}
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
              disabled={!hasValidIngredients || !userConfirmed || analyzing}
              onClick={handleAnalyzeConfirmed}
              className="w-full min-h-[48px] px-5 py-3 bg-gradient-to-r from-[#6D0B42] via-[#830E50] to-[#A21464] hover:from-[#570834] hover:via-[#6D0B42] hover:to-[#8C1056] disabled:from-[#D8AFC6] disabled:via-[#D8AFC6] disabled:to-[#E2C2D4] text-white text-sm font-semibold rounded-xl shadow-sm shadow-[#830E50]/25 inline-flex items-center justify-center gap-2 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] disabled:hover:scale-100 cursor-pointer disabled:cursor-not-allowed"
            >
              {analyzing && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{analyzing ? strings.scan.analyzingBtn : strings.scan.analyzeBtn}</span>
            </button>
          </div>
        </section>
      </div>

      {/* Camera Capture Modal */}
      {cameraTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={strings.scan.cameraModalTitle}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl border border-[#EADCE5] max-w-lg w-full p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#1F1219]">
                {strings.scan.cameraModalTitle}
              </h3>
              <button
                type="button"
                onClick={stopCameraStream}
                aria-label={strings.scan.closeCamera}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#634B59] hover:bg-[#F5EBF1] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {cameraError ? (
              <p className="text-sm text-[#881337] bg-[#FFF1F2] p-4 rounded-xl">{cameraError}</p>
            ) : (
              <video
                ref={attachVideo}
                autoPlay
                playsInline
                muted
                onLoadedData={() => setCameraReady(true)}
                className="w-full h-64 bg-black rounded-xl object-cover"
              />
            )}

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={stopCameraStream}
                className="min-h-[44px] px-4 py-2 text-sm font-medium text-[#634B59] hover:text-[#1F1219] rounded-xl cursor-pointer"
              >
                {strings.scan.closeCamera}
              </button>
              {!cameraError && (
                <button
                  type="button"
                  onClick={captureFromWebcam}
                  disabled={!cameraReady}
                  className="min-h-[44px] px-5 py-2 bg-gradient-to-r from-[#6D0B42] via-[#830E50] to-[#A21464] hover:from-[#570834] hover:to-[#8C1056] text-white text-sm font-semibold rounded-xl transition-all duration-200 hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
                >
                  {strings.scan.capturePhoto}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
      </>
      )}
    </div>
  );
}
