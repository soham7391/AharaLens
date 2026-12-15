import { AlertTriangle, CheckCircle2, ClipboardList, CloudSun, ShieldAlert } from 'lucide-react';
import type { AppStrings } from '../../i18n/translations';
import type { Language, ScanAnalysisReport } from '../../types/ayurveda';
import { buildReportSummaryOverview, withheldExplanation } from '../../utils/evidencePassport';
import { classicalPassage } from '../../data/classicalReadings';
import { researchFor } from '../../data/ingredientResearch';

interface AnalysisSummarySectionProps {
  report: ScanAnalysisReport;
  language: Language;
  strings: AppStrings;
}

export function AnalysisSummarySection({
  report,
  language,
  strings,
}: AnalysisSummarySectionProps) {
  const isHi = language === 'hi';
  const overview = buildReportSummaryOverview(report);
  const linked = report.ingredientInsights.filter(i=>classicalPassage(i.ingredient)).length;
  const studies = report.ingredientInsights.filter(i=>researchFor(i.ingredient)).length;
  // Older saved reports mixed model decisions into OCR warnings.
  const uncertainties = (isHi ? overview.ocrUncertaintiesHi : overview.ocrUncertainties)
    .filter(text => !/^\d+ (model-generated statement\(s\) lacked valid evidence IDs|मॉडल कथन वैध स्रोत ID)/.test(text));
  const missing = report.ingredientInsights.filter(i => !i.ingredient.isCrossContactStatement && i.ingredient.category === 'unrecognized');
  const unverifiedOrUnknownTotal =
    overview.demoUnverifiedIngredientCount + overview.unknownOrNoReferenceCount;

  const weatherStatusText =
    overview.seasonalWeatherAvailability === 'open-meteo-live'
      ? strings.results.summaryWeatherOpenMeteo
      : overview.seasonalWeatherAvailability === 'weatherapi-backup-live'
      ? strings.results.summaryWeatherBackup
      : strings.results.summaryWeatherUnavailable;

  const ocrModeLabel =
    overview.ocrModeUsed === 'barcode' ? 'Open Food Facts' : overview.ocrModeUsed === 'live'
      ? language === 'mr' ? 'फोटोमधील मजकूर' : isHi
        ? 'लाइव OCR'
        : 'Live OCR'
      : overview.ocrModeUsed === 'sample'
      ? language === 'mr' ? 'नमुना' : isHi
        ? 'सैंपल लेबल'
        : 'Sample label'
      : overview.ocrModeUsed === 'manual'
      ? language === 'mr' ? 'हाताने भरलेली नोंद' : isHi
        ? 'मैनुअल प्रविष्टि'
        : 'Manual entry'
      : language === 'mr' ? 'नमुना किंवा तपासलेला मजकूर' : isHi
      ? 'डेमो / पुष्ट सूची'
      : 'Demo / user-confirmed OCR';

  return (
    <section className="bg-gradient-to-br from-white via-[#FFF9FC] to-[#FCEBF4]/80 rounded-2xl border border-[#EBC7DB] p-5 md:p-6 space-y-4 shadow-sm shadow-[#830E50]/5">
      <div className="flex items-start gap-2.5">
        <ClipboardList className="w-5 h-5 text-[#830E50] shrink-0 mt-0.5" />
        <div>
          <h2 className="font-display text-lg md:text-xl font-semibold text-[#1F1219]">
            {strings.results.analysisSummaryTitle}
          </h2>
          <p className="text-xs text-[#634B59] mt-0.5 leading-relaxed">
            {language === 'mr' ? 'घटक ओळखणे आणि त्याचा आयुर्वेदिक संदर्भ पडताळणे या दोन स्वतंत्र तपासण्या आहेत.' : isHi
              ? 'घटक पहचानना और उसके आयुर्वेदिक स्रोत की पुष्टि करना दो अलग जाँच हैं।'
              : 'An ingredient can be recognized by name even when it has no verified Ayurvedic reference.'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-xl bg-white border border-[#F0DCE8] p-3.5 space-y-1">
          <p className="text-[11px] font-semibold text-[#634B59]">
            {strings.results.summaryRecognizedLabel}
          </p>
          <p className="text-lg font-semibold text-[#1F1219] font-mono-tabular">
            {overview.recognizedIngredientCount} / {overview.totalSubmittedCount - overview.crossContactNoticeCount}
          </p>
          {missing.length > 0 && <p className="text-xs break-words">{language === 'mr' ? 'ओळख पटली नाही' : isHi ? 'पहचान नहीं हुई' : 'Unrecognized'} · {missing.map(i => i.ingredient.rawInput).join(', ')}</p>}
          {overview.crossContactNoticeCount > 0 && (
            <p className="text-[11px] text-[#634B59]">
              {language === 'mr' ? `${overview.crossContactNoticeCount} संपर्काच्या सूचना स्वतंत्रपणे तपासल्या` : isHi
                ? `${overview.crossContactNoticeCount} क्रॉस-कॉन्टैक्ट सूचना अलग से जाँची गई`
                : `${overview.crossContactNoticeCount} cross-contact statement(s) parsed separately`}
            </p>
          )}
        </div>

        <div className="rounded-xl bg-white border border-[#F0DCE8] p-3.5 space-y-1">
          <p className="text-[11px] font-semibold text-[#634B59]">
            {language==='mr'?'ग्रंथातील संदर्भ असलेले घटक':isHi?'ग्रंथ के संदर्भ वाली सामग्री':'Ingredients with classical references'}
          </p>
          <p className="text-lg font-semibold text-[#065F46] font-mono-tabular">
            {linked}
          </p>
          <p className="text-[11px] text-[#634B59]">
            {language==='mr'?'आधुनिक संशोधन':isHi?'आधुनिक शोध':'With modern research'} · {studies}
          </p>
          <p className="text-[11px] text-[#634B59]">
            {language==='mr'?'तज्ज्ञांनी पडताळलेले':isHi?'विशेषज्ञ द्वारा सत्यापित':'Expert-validated primary sources'} · {overview.verifiedPrimaryIngredientCount}
            {overview.secondarySourceIngredientCount>0 && <> · {strings.results.summarySecondarySourceLabel} {overview.secondarySourceIngredientCount}</>}
          </p>
        </div>

        <div className="rounded-xl bg-white border border-[#F0DCE8] p-3.5 space-y-1">
          <p className="text-[11px] font-semibold text-[#634B59]">
            {strings.results.summaryUnknownUnverifiedLabel}
          </p>
          <p className="text-lg font-semibold text-[#92400E] font-mono-tabular">
            {unverifiedOrUnknownTotal}
          </p>
          <p className="text-[11px] text-[#634B59]">
            {language === 'mr' ? `पडताळणी बाकी ${overview.demoUnverifiedIngredientCount} · संदर्भ नाही ${overview.unknownOrNoReferenceCount}` : isHi
              ? `डेमो/असत्यापित: ${overview.demoUnverifiedIngredientCount} · अज्ञात/संदर्भ नहीं: ${overview.unknownOrNoReferenceCount}`
              : `Pending review: ${overview.demoUnverifiedIngredientCount} · No classical record: ${overview.unknownOrNoReferenceCount}`}
          </p>
        </div>

        <div className="rounded-xl bg-white border border-[#F0DCE8] p-3.5 space-y-1">
          <p className="text-[11px] font-semibold text-[#634B59]">
            {strings.results.summaryWeatherStatusLabel}
          </p>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#6D0B42]">
            <CloudSun className="w-4 h-4 shrink-0" />
            <span>{weatherStatusText}</span>
          </div>
          <p className="text-[11px] text-[#634B59]">{overview.cityRegion}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div
          className={`rounded-xl border p-3.5 space-y-1 ${
            overview.declaredAllergyMatchCount > 0
              ? 'bg-[#FFF1F2] border-[#E8B4BF] text-[#881337]'
              : 'bg-white border-[#F0DCE8] text-[#33202B]'
          }`}
        >
          <div className="flex items-center gap-1.5 text-[11px] font-semibold">
            {overview.declaredAllergyMatchCount > 0 ? (
              <ShieldAlert className="w-4 h-4 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[#A21464] shrink-0" />
            )}
            <span>{strings.results.summaryAllergyMatchesLabel}</span>
          </div>
          <p className="text-xs font-medium">
            {overview.declaredAllergyMatchCount > 0
              ? `${overview.declaredAllergyMatchCount} (${overview.matchedAllergies.join(', ')})`
              : strings.results.summaryNoneMatched}
          </p>
        </div>

        <div
          className={`rounded-xl border p-3.5 space-y-1 ${
            overview.dietaryAlertCount > 0
              ? 'bg-[#FFFBEB] border-[#EBD39C] text-[#78350F]'
              : 'bg-white border-[#F0DCE8] text-[#33202B]'
          }`}
        >
          <div className="flex items-center gap-1.5 text-[11px] font-semibold">
            {overview.dietaryAlertCount > 0 ? (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[#A21464] shrink-0" />
            )}
            <span>{strings.results.summaryDietaryAlertsLabel}</span>
          </div>
          <p className="text-xs font-medium">
            {overview.dietaryAlertCount > 0
              ? `${overview.dietaryAlertCount} (${overview.matchedDietaryFlags.join(', ')})`
              : strings.results.summaryNoneMatched}
          </p>
        </div>

        <div className="rounded-xl bg-white border border-[#F0DCE8] p-3.5 space-y-1">
          <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#634B59]">
            <span>{overview.ocrModeUsed === 'barcode' ? (language === 'mr' ? 'डेटाबेस' : isHi ? 'डेटाबेस' : 'Product database') : strings.results.summaryOcrUncertaintiesLabel}</span>
            <span className="text-[#830E50]">{ocrModeLabel}</span>
          </div>
          {uncertainties.length === 0 ? (
            <p className="text-xs text-[#4A3542] leading-relaxed">
              {overview.ocrModeUsed === 'barcode' ? (language === 'mr' ? 'पाकिटावरील माहिती तपासा.' : isHi ? 'पैकेट पर जानकारी जाँचें।' : 'Check the ingredients and allergy notices on your packet.') : strings.results.summaryNoUncertainties}
            </p>
          ) : (
            <ul className="space-y-1 text-xs text-[#78350F] list-disc pl-4">
              {uncertainties.map((item, idx) => (
                <li key={idx} className="leading-relaxed">
                  {item}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      {report.ingredientInsights.map((item, index) => item.withheldClaimsCount > 0 &&
        <p className="text-xs text-[#78350F] break-words" key={index}>
          <strong>{item.ingredient.rawInput}</strong> · {withheldExplanation(item.withheldCategories, language)}
        </p>)}
    </section>
  );
}
