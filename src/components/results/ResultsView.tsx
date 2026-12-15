import { alertMr, seasonMr, suggestionMr } from '../../i18n/reportMr';
import {
  AlertTriangle,
  BookMarked,
  Camera,
  CheckCircle2,
  CloudSun,
  ExternalLink,
  Info,
  Leaf,
  LogIn,
  ShieldAlert,
} from 'lucide-react';
import type { AppStrings } from '../../i18n/translations';
import type {
  ClassicalCitation,
  Language,
  NavSection,
  PersonalizationFactorCategory,
  ScanAnalysisReport,
} from '../../types/ayurveda';
import { validateSafeHttpUrl } from '../../utils/evidencePassport';
import { AnalysisSummarySection } from './AnalysisSummarySection';
import { ReportExport } from './ReportExport';
import { NutritionDashboard } from './NutritionDashboard';
import { ClaimReview } from './ClaimReview';
import { alternativeText } from '../../data/foodAlternatives';
import { productUrl } from '../../utils/barcode';
import { IndianVoiceButton } from '../common/IndianVoiceButton';
import { completeLabelEntry } from '../../data/labelExplanations';
import { IngredientEvidencePassportCard } from './IngredientEvidencePassportCard';
import { WhySeeingThisSection } from './WhySeeingThisSection';

interface ResultsViewProps {
  report: ScanAnalysisReport | null;
  language: Language;
  strings: AppStrings;
  isGuest?: boolean;
  onSignInRequest?: () => void;
  onNavigate: (section: NavSection) => void;
}

function getFactorCategoryLabel(
  category: PersonalizationFactorCategory,
  strings: AppStrings
): string {
  switch (category) {
    case 'traditional_textual':
      return strings.results.factorTraditionalTextual;
    case 'user_preference':
      return strings.results.factorUserPreference;
    case 'meteorological':
      return strings.results.factorMeteorological;
    case 'deterministic_safety':
      return strings.results.factorDeterministicSafety;
  }
}

function getFactorCategoryStyle(category: PersonalizationFactorCategory): string {
  switch (category) {
    case 'traditional_textual':
      return 'bg-[#FDF2F8] border-[#EBC7DB] text-[#6D0B42]';
    case 'user_preference':
      return 'bg-[#EEF2FF] border-[#C7D2FE] text-[#3730A3]';
    case 'meteorological':
      return 'bg-[#ECFEFF] border-[#A5F3FC] text-[#155E75]';
    case 'deterministic_safety':
      return 'bg-[#FFF1F2] border-[#E8B4BF] text-[#881337]';
  }
}

export function ResultsView({
  report,
  language,
  strings,
  isGuest = false,
  onSignInRequest,
  onNavigate,
}: ResultsViewProps) {
  const isHi = language === 'hi';

  if (!report) {
    return (
      <div className="bg-gradient-to-br from-white via-[#FFF9FC] to-[#FCEBF4] rounded-2xl border border-[#EBC7DB] p-8 md:p-12 text-center max-w-2xl mx-auto space-y-4 shadow-sm shadow-[#830E50]/5">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#6D0B42] to-[#A21464] text-white flex items-center justify-center mx-auto shadow-sm shadow-[#830E50]/20">
          <Leaf className="w-6 h-6" />
        </div>
        <h1 className="font-display text-2xl font-semibold text-[#1F1219]">
          {strings.results.emptyTitle}
        </h1>
        <p className="text-sm text-[#4A3542] leading-relaxed">{strings.results.emptyBody}</p>
        <div className="pt-2">
          <button
            type="button"
            onClick={() => onNavigate('scan')}
            className="min-h-[46px] px-5 py-2.5 bg-gradient-to-r from-[#6D0B42] via-[#830E50] to-[#A21464] hover:from-[#570834] hover:via-[#6D0B42] hover:to-[#8C1056] text-white text-sm font-semibold rounded-xl shadow-sm shadow-[#830E50]/25 inline-flex items-center gap-2 transition-all duration-200 hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
          >
            <Camera className="w-4 h-4" />
            <span>{strings.results.goToScan}</span>
          </button>
        </div>
      </div>
    );
  }

  const alternative = alternativeText(report, language);
  const formatTimestamp = (iso: string) => {
    try {
      return new Intl.DateTimeFormat(language === 'mr' ? 'mr-IN' : isHi ? 'hi-IN' : 'en-US', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  };

  // Deduplicate traceable source records referenced across all ingredients
  const uniqueSourcesMap = new Map<string, ClassicalCitation>();
  for (const insight of report.ingredientInsights) {
    for (const citation of insight.citations) {
      if (!uniqueSourcesMap.has(citation.evidenceId)) {
        uniqueSourcesMap.set(citation.evidenceId, citation);
      }
    }
    if (insight.propertyEvidence) {
      for (const entry of Object.values(insight.propertyEvidence)) {
        for (const citation of entry.citations) {
          if (!uniqueSourcesMap.has(citation.evidenceId)) {
            uniqueSourcesMap.set(citation.evidenceId, citation);
          }
        }
      }
    }
  }
  const uniqueSources = Array.from(uniqueSourcesMap.values());
  const insights = report.ingredientInsights;
  const liveCount = insights.filter(i => i.inferenceMode === 'live-ayurparam').length;
  const withheld = insights.reduce((sum, i) => sum + (i.withheldClaimsCount || 0), 0);
  const elapsed = report.analysisSummaryOverview?.analysisMs;

  return (
    <div className="space-y-8">
      {isGuest && (
        <div className="bg-gradient-to-r from-[#FDF2F8] via-white to-[#FCEBF4] rounded-2xl border border-[#EBC7DB] p-4 md:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs md:text-sm text-[#4A3542] leading-relaxed">
            {language === 'mr' ? 'हा पाहुण्यांसाठी नमुना अहवाल आहे.' : isHi
              ? 'आप अतिथि सैंपल पूर्वावलोकन देख रहे हैं। यह रिपोर्ट सहेजी नहीं गई है। अपनी एलर्जी प्राथमिकताएँ लागू करने और स्कैन इतिहास सहेजने के लिए Google से साइन इन करें।'
              : 'You are viewing a guest sample preview with neutral defaults. Sign in with Google to apply your allergy preferences and save scan reports privately.'}
          </p>
          {onSignInRequest && (
            <button
              type="button"
              onClick={onSignInRequest}
              className="min-h-[40px] px-4 py-2 bg-gradient-to-r from-[#6D0B42] via-[#830E50] to-[#A21464] text-white text-xs font-semibold rounded-xl inline-flex items-center gap-1.5 shrink-0 self-start sm:self-center cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>{strings.landing.signInCta}</span>
            </button>
          )}
        </div>
      )}

      {/* 1. Product and Ingredient Summary */}
      <div className="space-y-4">
        <header className="bg-gradient-to-br from-white via-[#FFF9FC] to-[#FCEBF4]/85 rounded-2xl border border-[#EBC7DB] p-6 md:p-7 flex flex-col md:flex-row md:items-start justify-between gap-4 shadow-sm shadow-[#830E50]/5">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#830E50]">{strings.results.reportTitle}</p>
            <h1 className="font-display text-2xl md:text-3xl font-semibold text-[#1F1219] text-balance">
              {report.productName}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#634B59] font-mono-tabular">
              <span>{formatTimestamp(report.createdAt)}</span>
              <span aria-hidden="true">·</span>
              <span>
                {insights.length > 0 && insights.every(i => i.inferenceMode === 'no-retrieved-record')
                  ? (language === 'mr' ? 'जुळणारा स्रोत नाही. दावा दाखवलेला नाही.' : isHi ? 'स्रोत नहीं मिला। मॉडल नहीं चला।' : 'No matching source. Model skipped.')
                  : report.runtimeMode === 'live'
                  ? `Live ${report.modelUsed}`
                  : isHi
                  ? `डेमो / संदर्भ एडाप्टर (लाइव ${report.modelUsed} अनुमान सक्रिय नहीं)`
                  : `Demo Reference Adapter (No Live ${report.modelUsed} Inference)`}
              </span>
              {report.sourceType === 'sample_preset' && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{language === 'mr' ? 'नमुना' : isHi ? 'सैंपल डेमो रिपोर्ट' : 'Sample Demo Endpoint'}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>
                {report.corpusStatus === 'verified-corpus'
                  ? 'Verified Corpus'
                  : language==='mr' ? 'ग्रंथसंग्रहाची तज्ज्ञ पडताळणी बाकी आहे' : isHi ? 'ग्रंथ संग्रह की विशेषज्ञ समीक्षा बाकी है' : 'Classical collection awaiting expert review'}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {report.semanticVerificationStatus === 'available'
                  ? 'NLI Verifier: Available'
                  : 'NLI Verifier: Unavailable'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('scan')}
            className="min-h-[44px] px-4 py-2 bg-gradient-to-r from-[#FCEBF4] to-white hover:from-[#F7D7EA] hover:to-[#FCEBF4] border border-[#EBC7DB] text-[#6D0B42] text-xs font-semibold rounded-xl inline-flex items-center gap-2 transition-all duration-200 hover:scale-[1.03] active:scale-[0.98] self-start shrink-0 cursor-pointer"
          >
            <Camera className="w-4 h-4" />
            <span>{strings.results.scanAnother}</span>
          </button>
        </header>

        <ReportExport key={report.id + language} report={report} language={language} timestamp={formatTimestamp(report.createdAt)} />
        {report.sourceType === 'barcode' && report.barcode && <p className="text-sm text-[#634B59]">
          {language === 'mr' ? 'पाकिटाशी तपासलेली डेटाबेस नोंद' : isHi ? 'डेटाबेस से मिली सूची' : 'Reviewed database entry'} ·{' '}
          <a className="underline" href={productUrl(report.barcode)} target="_blank" rel="noreferrer">Open Food Facts · {report.barcode} · ODbL</a>
        </p>}
        {report.nutrition && <NutritionDashboard panel={report.nutrition} language={language} child={report.pediatricRestricted}/>}
        <AnalysisSummarySection report={report} language={language} strings={strings} />
        <ClaimReview key={report.id} report={report} language={language}/>
        <details className="rounded-2xl bg-[#FAF5F8] border border-[#EBC7DB] p-4 text-sm text-[#4A3542]">
          <summary className="cursor-pointer font-semibold text-[#6D0B42]">
            {language === 'mr' ? 'स्कॅन कसा तपासला?' : isHi ? 'विश्लेषण कैसे हुआ' : 'How this scan was analysed'}
          </summary>
          <dl className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              [language === 'mr' ? 'मॉडेलचे निकाल' : isHi ? 'लाइव मॉडल के परिणाम' : 'Live model results', liveCount + ' / ' + insights.length],
              [language === 'mr' ? 'वेगळे संदर्भ' : isHi ? 'अलग स्रोत' : 'Distinct references', uniqueSources.length],
              [language === 'mr' ? 'न दाखवलेले दावे' : isHi ? 'रोके गए दावे' : 'Claims withheld', withheld],
              [language === 'mr' ? 'सर्व्हरवरील विश्लेषण' : isHi ? 'सर्वर का समय' : 'Server analysis', elapsed == null ? '—' : new Intl.NumberFormat(language, {style:'unit', unit:'second', maximumFractionDigits:2}).format(elapsed / 1000)],
            ].map(([label, value]) => <div key={label}>
              <dt className="text-xs">{label}</dt><dd className="font-semibold text-lg">{value}</dd>
            </div>)}
          </dl>
          {liveCount > 0 && <p className="text-xs mt-2 break-words">
            {language === 'mr' ? 'आयुरपरमने तपासलेले घटक' : isHi ? 'आयुरपरम ने इनकी जाँच की' : 'AyurParam reviewed'} · {insights.filter(i => i.inferenceMode === 'live-ayurparam').map(i => i.ingredient.rawInput).join(', ')}
          </p>}
          <p className="text-xs mt-2">{language === 'mr' ? 'वेळेत फोटो वाचनाचा समावेश नाही.' : isHi ? 'समय में OCR शामिल नहीं है। स्रोतों की गिनती सत्यापन नहीं है।' : 'Timing excludes OCR. Reference counts include unverified sources. Live results may be cached.'}</p>
        </details>

        <section className="bg-gradient-to-br from-white via-[#FFFBFD] to-[#FCEBF4]/60 rounded-2xl border border-[#EBC7DB] p-5 md:p-6 space-y-2">
          <h2 className="text-sm font-semibold text-[#1F1219]">
            {strings.results.confirmedIngredientsTitle} ({report.confirmedIngredients.length})
          </h2>
          <p className="text-sm text-[#33202B] leading-relaxed">
            {report.confirmedIngredients.map((entry, index) =>
              completeLabelEntry(entry, insights[index]?.ingredient.rawInput)).join(' · ')}
          </p>
        </section>
      </div>

      {/* 2. Safety Alerts & Evidence Separation Notice */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-semibold text-[#1F1219]">
          {strings.results.alertsTitle}
        </h2>
        {report.alerts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#EADCE5] p-5 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#A21464] shrink-0 mt-0.5" />
            <p className="text-sm text-[#33202B] leading-relaxed">
              {strings.results.noAlertsText}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {report.alerts.map((alert) => {
              const isHighRisk =
                alert.severity === 'allergy' || alert.severity === 'cross_contact';
              return (
                <div
                  key={alert.id}
                  className={`rounded-2xl border p-5 flex items-start gap-3 ${
                    isHighRisk
                      ? 'bg-[#FFF1F2] border-[#E8B4BF] text-[#881337]'
                      : 'bg-[#FFFBEB] border-[#EBD39C] text-[#78350F]'
                  }`}
                >
                  <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h3 className="text-sm font-semibold">
                      {language === 'mr' ? alertMr(alert).title : isHi ? alert.titleHi : alert.title}
                    </h3>
                    <p className="text-xs leading-relaxed">
                      {language === 'mr' ? alertMr(alert).detail : isHi ? alert.detailHi : alert.detail}
                    </p>
                    {alert.matchedIngredient !== 'Profile Age Band' && (
                      <div className="mt-2 rounded-lg bg-white/70 p-2 text-xs">
                        {alert.labelLine
                          ? report.sourceType === 'sample_preset' ? (language === 'mr' ? 'नमुना मजकूर' : isHi ? 'नमूना' : 'Sample text')
                            : report.sourceType === 'manual_entry' ? (language === 'mr' ? 'लिहिलेला मजकूर' : isHi ? 'दर्ज पाठ' : 'Entered text')
                            : (language === 'mr' ? 'फोटोतील मजकूर पाकिटाशी तपासा' : isHi ? 'OCR पाठ · पैकेट से मिलाएँ' : 'OCR transcript · check against packet')
                          : (language === 'mr' ? 'तपासलेली नोंद. मूळ ओळ उपलब्ध नाही.' : isHi ? 'पुष्ट सामग्री · मूल पंक्ति उपलब्ध नहीं' : 'Confirmed entry · original line unavailable')}
                        <blockquote className="mt-1 break-words font-medium">{alert.labelLine || alert.matchedIngredient}</blockquote>
                      </div>
                    )}
                    <IndianVoiceButton personal language={language} text={language === 'mr' ? alertMr(alert).detail : isHi ? alert.detailHi : alert.detail} />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="bg-white rounded-2xl border border-[#EBC7DB] p-4 md:p-5 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-[#830E50] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="text-xs font-semibold text-[#6D0B42]">
              {strings.results.separationTitle}
            </h3>
            <p className="text-xs text-[#4A3542] leading-relaxed">
              {strings.results.separationBody}
            </p>
          </div>
        </div>
      </section>

      {alternative && (
        <section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-950 space-y-2">
          <h2 className="flex items-center gap-2 font-display font-semibold text-lg">
            <Leaf className="size-5" aria-hidden />{alternative.title}
          </h2>
          <p className="text-sm leading-relaxed">{alternative.idea}</p>
          <p className="text-xs leading-relaxed text-emerald-800">{alternative.note}</p>
        </section>
      )}

      {/* 3. Ingredient Evidence Passports */}
      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="font-display text-xl font-semibold text-[#1F1219]">
            {strings.results.insightsTitle}
          </h2>
          <p className="text-xs text-[#634B59] leading-relaxed">
            {strings.results.insightsSubtitle}
          </p>
        </div>

        <div className="space-y-4">
          {report.ingredientInsights.map((insight, index) => (
            <IngredientEvidencePassportCard
              key={`${insight.ingredient.rawInput}_${index}`}
              insight={insight}
              language={language}
              strings={strings}
            />
          ))}
        </div>
      </section>

      {/* 4. Seasonal & Wellness Suggestions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <section className="lg:col-span-5 bg-gradient-to-br from-[#5A0736] via-[#7E0D4D] to-[#A21464] text-white rounded-2xl border border-[#830E50]/40 p-6 space-y-3 shadow-md shadow-[#6D0B42]/20">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-white">
              {strings.results.seasonalTitle}
            </h2>
            <CloudSun className="w-5 h-5 text-[#FCDDEC]" />
          </div>
          <div>
            <p className="text-[11px] font-medium text-[#FCDDEC] mb-0.5">
              {language === 'mr' ? 'दिनदर्शिकेनुसार ऋतू' : isHi ? 'पारंपरिक ऋतु कैलेंडर' : 'Calendar Ritu'}
            </p>
            <p className="text-sm font-semibold text-white">
              {language !== 'en' ? report.seasonalContext.rituNameHi : report.seasonalContext.rituName}
            </p>
            {report.seasonalContext.weatherUnavailable ||
            report.seasonalContext.weatherSource === 'unavailable' ||
            (report.seasonalContext.weatherSource as string) === 'seasonal-fallback' ? (
              <div className="mt-1 space-y-0.5">
                <p className="text-xs text-[#F9D5E8] font-mono-tabular">
                  {report.seasonalContext.cityRegion}
                </p>
                <p className="text-xs text-[#FCDDEC]">
                  {language === 'mr' ? 'सध्याचं हवामान उपलब्ध नाही.' : isHi
                    ? 'लाइव मौसम डेटा उपलब्ध नहीं है। कैलेंडर-आधारित ऋतु संदर्भ दिखाया गया है।'
                    : 'Live weather is unavailable. Showing calendar-based Ritu context.'}
                </p>
              </div>
            ) : (
              <div className="mt-0.5 space-y-0.5">
                <p className="text-xs text-[#F9D5E8] font-mono-tabular">
                  {report.seasonalContext.cityRegion}
                  {report.seasonalContext.temperatureC !== null
                    ? ` · ${report.seasonalContext.temperatureC}°C`
                    : ''}
                  {report.seasonalContext.humidityPercent !== null
                    ? ` · ${report.seasonalContext.humidityPercent}% RH`
                    : ''}
                  {' · '}
                  {isHi
                    ? report.seasonalContext.weatherConditionHi
                    : report.seasonalContext.weatherCondition}
                </p>
                <p className="text-[11px] text-[#FCDDEC]">
                  {report.seasonalContext.weatherSource === 'weatherapi'
                    ? language === 'mr' ? 'हवामान WeatherAPI' : isHi
                      ? 'मौसम स्रोत: WeatherAPI'
                      : 'Weather by WeatherAPI'
                    : language === 'mr' ? 'हवामान Open-Meteo' : isHi
                    ? 'मौसम स्रोत: Open-Meteo'
                    : 'Weather by Open-Meteo'}
                </p>
              </div>
            )}
          </div>
          <p className="text-sm text-[#FFF5FA] leading-relaxed">
            {language === 'mr' ? seasonMr(report.seasonalContext) : isHi ? report.seasonalContext.rituSummaryHi : report.seasonalContext.rituSummary}
          </p>
          <IndianVoiceButton language={language} text={language === 'mr' ? seasonMr(report.seasonalContext) : isHi ? report.seasonalContext.rituSummaryHi : report.seasonalContext.rituSummary} />
          {report.seasonalContext.seasonalConsiderations.length > 0 && (
            <ul className="space-y-1.5 text-xs text-[#FCEBF4] list-disc pl-4">
              {(isHi
                ? report.seasonalContext.seasonalConsiderationsHi
                : report.seasonalContext.seasonalConsiderations
              ).map((tip, idx) => (
                <li key={idx} className="leading-relaxed">
                  {tip}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="lg:col-span-7 bg-gradient-to-br from-white via-[#FFFBFD] to-[#FCEBF4]/70 rounded-2xl border border-[#EBC7DB] p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-[#1F1219]">
            {strings.results.suggestionsTitle}
          </h2>
          {report.pediatricRestricted || report.wellnessSuggestions.length === 0 ? (
            <div className="p-4 rounded-xl bg-[#FFFBEB] border border-[#EBD39C] text-xs text-[#78350F] leading-relaxed">
              {report.pediatricRestricted
                ? strings.results.pediatricNotice
                : language === 'mr' ? 'वैयक्तिक सूचना नाहीत.' : isHi
                ? 'आपकी घोषित एलर्जी या आहार प्रतिबंधों के कारण कोई सुरक्षित सामान्य सुझाव शेष नहीं बचा।'
                : 'No personalized suggestions are displayed under your current allergy and dietary safety restrictions.'}
            </div>
          ) : (
            <div className="divide-y divide-[#F2DFEA]">
              {report.wellnessSuggestions.map((sug, idx) => {
                const appliedFactors =
                  isHi && sug.appliedFactorsHi
                    ? sug.appliedFactorsHi
                    : sug.appliedFactors ?? [];
                const explanationText =
                  isHi && sug.explanationHi ? sug.explanationHi : sug.explanation;
                const categories = sug.factorCategories ?? [];
                const sourceIds = sug.sourceIds ?? [];

                return (
                  <div key={idx} className="py-3.5 first:pt-0 last:pb-0 space-y-2">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[#1F1219]">
                        {language === 'mr' ? suggestionMr(sug).title : isHi ? sug.titleHi : sug.title}
                      </h3>
                      <span className="text-[11px] text-[#634B59] whitespace-nowrap">
                        {sug.basis}
                      </span>
                    </div>

                    <p className="text-sm text-[#4A3542] leading-relaxed">
                      {language === 'mr' ? suggestionMr(sug).detail : isHi ? sug.detailHi : sug.detail}
                    </p>

                    {categories.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {categories.map((cat) => (
                          <span
                            key={cat}
                            className={`px-2 py-0.5 rounded-md border text-[10px] font-semibold ${getFactorCategoryStyle(
                              cat
                            )}`}
                          >
                            {getFactorCategoryLabel(cat, strings)}
                          </span>
                        ))}
                      </div>
                    )}

                    {(appliedFactors.length > 0 || explanationText || sug.basis) && (
                      <div className="rounded-xl bg-[#FAF5F8] border border-[#F0DCE8] p-2.5 space-y-1 text-[11px] text-[#4A3542]">
                        {appliedFactors.length > 0 && (
                          <p>
                            <span className="font-semibold text-[#1F1219]">
                              {strings.results.suggestionAppliedFactorsLabel}:{' '}
                            </span>
                            {appliedFactors.join(' · ')}
                          </p>
                        )}
                        {explanationText && <p className="leading-relaxed">{explanationText}</p>}
                        <p className="font-mono-tabular text-[#634B59]">
                          <span className="font-semibold text-[#1F1219]">
                            {strings.results.suggestionSourceIdsLabel}:{' '}
                          </span>
                          {sourceIds.length > 0
                            ? sourceIds.join(', ')
                            : strings.results.suggestionNoSpecificSourceId}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* 5. Why am I seeing this? */}
      <WhySeeingThisSection report={report} language={language} strings={strings} />

      {/* 6. Sources and Limitations */}
      <section className="bg-gradient-to-r from-[#FDF2F8] via-[#FFF9FC] to-white rounded-2xl border border-[#EBC7DB] p-5 md:p-6 space-y-5">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <BookMarked className="w-4 h-4 text-[#830E50]" />
            <h2 className="text-sm font-semibold text-[#1F1219]">
              {strings.results.sourcesRegisterTitle} ({uniqueSources.length})
            </h2>
          </div>

          {uniqueSources.length === 0 ? (
            <p className="text-xs text-[#634B59]">{strings.results.sourcesRegisterEmpty}</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {uniqueSources.map((citation) => {
                const safeUrl = validateSafeHttpUrl(citation.sourceUrl);
                return (
                  <div
                    key={citation.evidenceId}
                    className="rounded-xl bg-white border border-[#EADCE5] p-3.5 space-y-1.5 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold text-[#1F1219]">
                        {isHi && citation.textNameHi ? citation.textNameHi : citation.textName}
                      </p>
                      <span className="font-mono-tabular text-[11px] text-[#634B59] shrink-0">
                        {citation.evidenceId}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#4A3542]">
                      {[citation.edition, citation.sthana || citation.section, citation.chapter, citation.passageId]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                    <p className="text-[11px] text-[#634B59]">
                      {citation.corpusTier === 'verified-reference' && citation.expertValidated
                        ? citation.sourceCategory === 'secondary_dataset'
                          ? strings.results.propStatusSecondaryDataset
                          : strings.results.propStatusVerifiedPrimary
                        : strings.results.propStatusDemoUnverified}
                    </p>
                    {safeUrl ? (
                      <a
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#830E50] hover:underline pt-0.5"
                      >
                        <span>{strings.results.viewOriginalSourceBtn}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <p className="text-[11px] text-[#634B59]">
                        {strings.results.sourceUrlMissingNote}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="pt-4 border-t border-[#F0DCE8] space-y-2.5">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-[#830E50]" />
            <h3 className="text-sm font-semibold text-[#1F1219]">
              {strings.results.limitationsTitle}
            </h3>
          </div>
          <ul className="space-y-1.5 text-xs text-[#4A3542] list-disc pl-4">
            {(isHi ? report.limitationsAndUncertaintyHi : report.limitationsAndUncertainty).map(
              (msg, idx) => (
                <li key={idx} className="leading-relaxed">
                  {msg}
                </li>
              )
            )}
          </ul>
        </div>
      </section>
    </div>
  );
}
