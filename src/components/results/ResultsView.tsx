import {
  AlertTriangle,
  BookMarked,
  Camera,
  CheckCircle2,
  CloudSun,
  HelpCircle,
  Info,
  Leaf,
  LogIn,
} from 'lucide-react';
import type { AppStrings } from '../../i18n/translations';
import type {
  EvidenceStatus,
  Language,
  NavSection,
  ScanAnalysisReport,
} from '../../types/ayurveda';

interface ResultsViewProps {
  report: ScanAnalysisReport | null;
  language: Language;
  strings: AppStrings;
  isGuest?: boolean;
  onSignInRequest?: () => void;
  onNavigate: (section: NavSection) => void;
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

  const formatTimestamp = (iso: string) => {
    try {
      return new Intl.DateTimeFormat(isHi ? 'hi-IN' : 'en-US', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  };

  const getEvidenceLabel = (status: EvidenceStatus) => {
    switch (status) {
      case 'verified-reference':
        return strings.results.verifiedReference;
      case 'partial-verified-reference':
        return strings.results.partialVerified;
      case 'demo-unverified':
        return strings.results.demoUnverified;
      case 'withheld-unverified':
        return strings.results.withheldUnverified;
      case 'no-classical-entry':
      default:
        return strings.results.noClassicalEntry;
    }
  };

  return (
    <div className="space-y-8">
      {isGuest && (
        <div className="bg-gradient-to-r from-[#FDF2F8] via-white to-[#FCEBF4] rounded-2xl border border-[#EBC7DB] p-4 md:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs md:text-sm text-[#4A3542] leading-relaxed">
            {isHi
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

      {/* Report Header */}
      <header className="bg-gradient-to-br from-white via-[#FFF9FC] to-[#FCEBF4]/85 rounded-2xl border border-[#EBC7DB] p-6 md:p-7 flex flex-col md:flex-row md:items-start justify-between gap-4 shadow-sm shadow-[#830E50]/5">
        <div className="space-y-2">
          <p className="text-xs font-semibold text-[#830E50]">{strings.results.reportTitle}</p>
          <h1 className="font-display text-2xl md:text-3xl font-semibold text-[#1F1219] text-balance">
            {report.productName}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#634B59] font-mono-tabular">
            <span>{formatTimestamp(report.createdAt)}</span>
            <span aria-hidden="true">·</span>
            <span>{report.modelUsed}</span>
            <span aria-hidden="true">·</span>
            <span>
              {report.runtimeMode === 'live' ? 'Live AyurParam-2.9B' : 'Reference Mode'}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {report.corpusStatus === 'verified-corpus'
                ? 'Verified Corpus'
                : 'Corpus: Unverified Reference'}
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

      {/* 1. Personal Allergy & Dietary Alerts */}
      <section className="space-y-3">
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
                      {isHi ? alert.titleHi : alert.title}
                    </h3>
                    <p className="text-xs leading-relaxed">
                      {isHi ? alert.detailHi : alert.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 2. Confirmed Ingredients Overview */}
      <section className="bg-gradient-to-br from-white via-[#FFFBFD] to-[#FCEBF4]/60 rounded-2xl border border-[#EBC7DB] p-5 md:p-6 space-y-3">
        <h2 className="text-sm font-semibold text-[#1F1219]">
          {strings.results.confirmedIngredientsTitle} ({report.confirmedIngredients.length})
        </h2>
        <p className="text-sm text-[#33202B] leading-relaxed">
          {report.confirmedIngredients.join(' · ')}
        </p>
      </section>

      {/* 3. Ayurvedic Ingredient Insights */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-semibold text-[#1F1219]">
          {strings.results.insightsTitle}
        </h2>

        <div className="space-y-4">
          {report.ingredientInsights.map((insight, index) => {
            const props = insight.propertiesSupported;
            const hasProperties = Boolean(props);
            const displayName = isHi
              ? insight.ingredient.displayNameHi
              : insight.ingredient.displayName;

            return (
              <article
                key={`${insight.ingredient.rawInput}_${index}`}
                className="bg-gradient-to-br from-white via-[#FFFBFD] to-[#FCEBF4]/65 rounded-2xl border border-[#EBC7DB] p-5 md:p-6 space-y-4 transition-all duration-200 hover:scale-[1.01] hover:shadow-md hover:shadow-[#830E50]/10"
              >
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-3 border-b border-[#F2DFEA]">
                  <div>
                    <h3 className="text-base font-semibold text-[#1F1219]">
                      {displayName}
                      {insight.ingredient.botanicalName && (
                        <span className="font-normal italic text-[#634B59] text-sm ml-2">
                          ({insight.ingredient.botanicalName})
                        </span>
                      )}
                    </h3>
                    <p className="text-xs text-[#634B59] mt-0.5">
                      {isHi ? 'लेबल पाठ:' : 'Label entry:'} {insight.ingredient.rawInput}
                      {insight.ingredient.sanskritName && (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span>
                            {isHi
                              ? insight.ingredient.sanskritNameHi
                              : insight.ingredient.sanskritName}
                          </span>
                        </>
                      )}
                    </p>
                  </div>

                  <span
                    className={`text-xs font-medium whitespace-nowrap ${
                      insight.evidenceStatus === 'no-classical-entry' ||
                      insight.evidenceStatus === 'withheld-unverified'
                        ? 'text-[#634B59]'
                        : insight.evidenceStatus === 'demo-unverified'
                        ? 'text-[#92400E]'
                        : 'text-[#A21464]'
                    }`}
                  >
                    {getEvidenceLabel(insight.evidenceStatus)}
                  </span>
                </div>

                {/* Structured, evidence-ID verified claims */}
                {Array.isArray(insight.verifiedClaims) && insight.verifiedClaims.length > 0 && (
                  <div className="space-y-2">
                    {insight.verifiedClaims.map((claim, cIdx) => (
                      <div key={cIdx} className="space-y-0.5">
                        <p className="text-sm text-[#33202B] leading-relaxed">
                          {isHi && claim.claimTextHi ? claim.claimTextHi : claim.claimText}
                        </p>
                        <p className="text-[11px] text-[#634B59] font-mono-tabular">
                          [{claim.verificationStatus} · evidence: {claim.evidenceIds.join(', ')}]
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Uncertainty / withheld claims notice */}
                {(insight.uncertaintyMessage || insight.withheldClaimsCount > 0) && (
                  <div className="flex items-start gap-2 text-xs text-[#78350F] bg-[#FFFBEB] rounded-xl border border-[#EBD39C] p-3">
                    <Info className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      {(isHi ? insight.uncertaintyMessageHi : insight.uncertaintyMessage) ||
                        `${insight.withheldClaimsCount} ${strings.results.withheldClaimsNotice}`}
                    </span>
                  </div>
                )}

                {/* Rasa, Guna, Virya, Vipaka ONLY when supported by retrieved evidence */}
                {hasProperties && props ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
                    {props.rasa && (
                      <div className="p-3 rounded-xl bg-gradient-to-br from-[#FDF2F8] to-white border border-[#EBC7DB] transition-transform duration-200 hover:scale-[1.02]">
                        <p className="text-[11px] font-semibold text-[#6D0B42]">
                          {strings.results.rasa}
                        </p>
                        <p className="text-sm font-medium text-[#1F1219] mt-1">
                          {(isHi && props.rasaHi ? props.rasaHi : props.rasa).join(', ')}
                        </p>
                      </div>
                    )}
                    {props.guna && (
                      <div className="p-3 rounded-xl bg-gradient-to-br from-[#FDF2F8] to-white border border-[#EBC7DB] transition-transform duration-200 hover:scale-[1.02]">
                        <p className="text-[11px] font-semibold text-[#6D0B42]">
                          {strings.results.guna}
                        </p>
                        <p className="text-sm font-medium text-[#1F1219] mt-1">
                          {(isHi && props.gunaHi ? props.gunaHi : props.guna).join(', ')}
                        </p>
                      </div>
                    )}
                    {props.virya && (
                      <div className="p-3 rounded-xl bg-gradient-to-br from-[#FDF2F8] to-white border border-[#EBC7DB] transition-transform duration-200 hover:scale-[1.02]">
                        <p className="text-[11px] font-semibold text-[#6D0B42]">
                          {strings.results.virya}
                        </p>
                        <p className="text-sm font-medium text-[#1F1219] mt-1">
                          {isHi && props.viryaHi ? props.viryaHi : props.virya}
                        </p>
                      </div>
                    )}
                    {props.vipaka && (
                      <div className="p-3 rounded-xl bg-gradient-to-br from-[#FDF2F8] to-white border border-[#EBC7DB] transition-transform duration-200 hover:scale-[1.02]">
                        <p className="text-[11px] font-semibold text-[#6D0B42]">
                          {strings.results.vipaka}
                        </p>
                        <p className="text-sm font-medium text-[#1F1219] mt-1">
                          {isHi && props.vipakaHi ? props.vipakaHi : props.vipaka}
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex items-start gap-2 text-xs text-[#634B59] bg-[#FAF5F8] rounded-xl border border-[#F2E8EE] p-3">
                    <HelpCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      {isHi
                        ? 'शास्त्रीय संदर्भ उपलब्ध न होने के कारण रस, गुण, वीर्य और विपाक प्रदर्शित नहीं किए गए हैं।'
                        : 'Rasa, Guna, Virya, and Vipaka are not displayed because no classical reference record exists for this ingredient.'}
                    </span>
                  </div>
                )}

                {/* Classical Source References */}
                {insight.citations.length > 0 && (
                  <div className="pt-2 border-t border-[#F2E8EE] flex items-start gap-2 text-xs text-[#4A3542]">
                    <BookMarked className="w-4 h-4 text-[#A21464] shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <span className="font-semibold text-[#1F1219]">
                        {strings.results.classicalSources}:{' '}
                      </span>
                      {insight.citations.map((c, cIdx) => (
                        <span key={cIdx}>
                          {isHi ? c.textNameHi : c.textName} ({c.section})
                          {cIdx < insight.citations.length - 1 ? ' · ' : ''}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* 4. Seasonal & Weather Context + General Wellness Suggestions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <section className="lg:col-span-5 bg-gradient-to-br from-[#5A0736] via-[#7E0D4D] to-[#A21464] text-white rounded-2xl border border-[#830E50]/40 p-6 space-y-3 shadow-md shadow-[#6D0B42]/20 transition-all duration-200 hover:scale-[1.01]">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-white">
              {strings.results.seasonalTitle}
            </h2>
            <CloudSun className="w-5 h-5 text-[#FCDDEC]" />
          </div>
          <div>
            <p className="text-[11px] font-medium text-[#FCDDEC] mb-0.5">
              {isHi ? 'पारंपरिक ऋतु कैलेंडर' : 'Calendar Ritu'}
            </p>
            <p className="text-sm font-semibold text-white">
              {isHi ? report.seasonalContext.rituNameHi : report.seasonalContext.rituName}
            </p>
            {report.seasonalContext.weatherUnavailable ||
            report.seasonalContext.weatherSource === 'unavailable' ||
            (report.seasonalContext.weatherSource as string) === 'seasonal-fallback' ? (
              <div className="mt-1 space-y-0.5">
                <p className="text-xs text-[#F9D5E8] font-mono-tabular">
                  {report.seasonalContext.cityRegion}
                </p>
                <p className="text-xs text-[#FCDDEC]">
                  {isHi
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
                    ? isHi
                      ? 'मौसम स्रोत: WeatherAPI'
                      : 'Weather by WeatherAPI'
                    : isHi
                    ? 'मौसम स्रोत: Open-Meteo'
                    : 'Weather by Open-Meteo'}
                </p>
              </div>
            )}
          </div>
          <p className="text-sm text-[#FFF5FA] leading-relaxed">
            {isHi ? report.seasonalContext.rituSummaryHi : report.seasonalContext.rituSummary}
          </p>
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
                : isHi
                ? 'आपकी घोषित एलर्जी या आहार प्रतिबंधों के कारण कोई सुरक्षित सामान्य सुझाव शेष नहीं बचा।'
                : 'No personalized suggestions are displayed under your current allergy and dietary safety restrictions.'}
            </div>
          ) : (
            <div className="divide-y divide-[#F2DFEA]">
              {report.wellnessSuggestions.map((sug, idx) => (
                <div key={idx} className="py-3 first:pt-0 last:pb-0 space-y-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="text-sm font-semibold text-[#1F1219]">
                      {isHi ? sug.titleHi : sug.title}
                    </h3>
                    <span className="text-[11px] text-[#634B59] whitespace-nowrap">{sug.basis}</span>
                  </div>
                  <p className="text-sm text-[#4A3542] leading-relaxed">
                    {isHi ? sug.detailHi : sug.detail}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* 5. Clear Limitations & Uncertainty Messages */}
      <section className="bg-gradient-to-r from-[#FDF2F8] via-[#FFF9FC] to-white rounded-2xl border border-[#EBC7DB] p-5 md:p-6 space-y-3">
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4 text-[#830E50]" />
          <h2 className="text-sm font-semibold text-[#1F1219]">
            {strings.results.limitationsTitle}
          </h2>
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
      </section>
    </div>
  );
}
