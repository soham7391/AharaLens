import {
  AlertTriangle,
  BookMarked,
  Camera,
  CheckCircle2,
  CloudSun,
  HelpCircle,
  Info,
  Leaf,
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
  onNavigate: (section: NavSection) => void;
}

export function ResultsView({
  report,
  language,
  strings,
  onNavigate,
}: ResultsViewProps) {
  const isHi = language === 'hi';

  if (!report) {
    return (
      <div className="bg-white rounded-2xl border border-[#E2DFD5] p-8 md:p-12 text-center max-w-2xl mx-auto space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-[#EEF3EE] text-[#265338] flex items-center justify-center mx-auto">
          <Leaf className="w-6 h-6" />
        </div>
        <h1 className="font-display text-2xl font-semibold text-[#1C261F]">
          {strings.results.emptyTitle}
        </h1>
        <p className="text-sm text-[#4A584E] leading-relaxed">{strings.results.emptyBody}</p>
        <div className="pt-2">
          <button
            type="button"
            onClick={() => onNavigate('scan')}
            className="min-h-[46px] px-5 py-2.5 bg-[#265338] hover:bg-[#1D402B] text-white text-sm font-semibold rounded-xl inline-flex items-center gap-2 cursor-pointer"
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
      {/* Report Header */}
      <header className="bg-white rounded-2xl border border-[#E2DFD5] p-6 md:p-7 flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div className="space-y-2">
          <p className="text-xs font-semibold text-[#265338]">{strings.results.reportTitle}</p>
          <h1 className="font-display text-2xl md:text-3xl font-semibold text-[#1C261F] text-balance">
            {report.productName}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#526056] font-mono-tabular">
            <span>{formatTimestamp(report.createdAt)}</span>
            <span aria-hidden="true">·</span>
            <span>{report.modelUsed}</span>
            <span aria-hidden="true">·</span>
            <span>
              {report.runtimeMode === 'live' ? 'Live AyurParam-2.9B' : 'Development / Demo Mode'}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {report.corpusStatus === 'verified-corpus'
                ? 'Verified Corpus'
                : 'Corpus: DEMO / UNVERIFIED'}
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
          className="min-h-[44px] px-4 py-2 bg-[#EEF3EE] hover:bg-[#E1EBE2] text-[#265338] text-xs font-semibold rounded-xl inline-flex items-center gap-2 self-start shrink-0 cursor-pointer"
        >
          <Camera className="w-4 h-4" />
          <span>{strings.results.scanAnother}</span>
        </button>
      </header>

      {/* 1. Personal Allergy & Dietary Alerts */}
      <section className="space-y-3">
        <h2 className="font-display text-xl font-semibold text-[#1C261F]">
          {strings.results.alertsTitle}
        </h2>
        {report.alerts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E2DFD5] p-5 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#265338] shrink-0 mt-0.5" />
            <p className="text-sm text-[#334237] leading-relaxed">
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
                      ? 'bg-[#FDF4F0] border-[#E7C2B3] text-[#7A271A]'
                      : 'bg-[#FDF8EC] border-[#EBD8AC] text-[#78470F]'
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
      <section className="bg-white rounded-2xl border border-[#E2DFD5] p-5 md:p-6 space-y-3">
        <h2 className="text-sm font-semibold text-[#1C261F]">
          {strings.results.confirmedIngredientsTitle} ({report.confirmedIngredients.length})
        </h2>
        <p className="text-sm text-[#334237] leading-relaxed">
          {report.confirmedIngredients.join(' · ')}
        </p>
      </section>

      {/* 3. Ayurvedic Ingredient Insights */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-semibold text-[#1C261F]">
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
                className="bg-white rounded-2xl border border-[#E2DFD5] p-5 md:p-6 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-3 border-b border-[#ECEAE2]">
                  <div>
                    <h3 className="text-base font-semibold text-[#1C261F]">
                      {displayName}
                      {insight.ingredient.botanicalName && (
                        <span className="font-normal italic text-[#526056] text-sm ml-2">
                          ({insight.ingredient.botanicalName})
                        </span>
                      )}
                    </h3>
                    <p className="text-xs text-[#526056] mt-0.5">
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
                        ? 'text-[#6B766E]'
                        : insight.evidenceStatus === 'demo-unverified'
                        ? 'text-[#9A5B13]'
                        : 'text-[#265338]'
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
                        <p className="text-sm text-[#2A362E] leading-relaxed">
                          {isHi && claim.claimTextHi ? claim.claimTextHi : claim.claimText}
                        </p>
                        <p className="text-[11px] text-[#6B766E] font-mono-tabular">
                          [{claim.verificationStatus} · evidence: {claim.evidenceIds.join(', ')}]
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Uncertainty / withheld claims notice */}
                {(insight.uncertaintyMessage || insight.withheldClaimsCount > 0) && (
                  <div className="flex items-start gap-2 text-xs text-[#78470F] bg-[#FDF8EC] rounded-xl border border-[#EBD8AC] p-3">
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
                      <div className="p-3 rounded-xl bg-[#FAF9F5] border border-[#E8E5DC]">
                        <p className="text-[11px] font-semibold text-[#526056]">
                          {strings.results.rasa}
                        </p>
                        <p className="text-sm font-medium text-[#1C261F] mt-1">
                          {(isHi && props.rasaHi ? props.rasaHi : props.rasa).join(', ')}
                        </p>
                      </div>
                    )}
                    {props.guna && (
                      <div className="p-3 rounded-xl bg-[#FAF9F5] border border-[#E8E5DC]">
                        <p className="text-[11px] font-semibold text-[#526056]">
                          {strings.results.guna}
                        </p>
                        <p className="text-sm font-medium text-[#1C261F] mt-1">
                          {(isHi && props.gunaHi ? props.gunaHi : props.guna).join(', ')}
                        </p>
                      </div>
                    )}
                    {props.virya && (
                      <div className="p-3 rounded-xl bg-[#FAF9F5] border border-[#E8E5DC]">
                        <p className="text-[11px] font-semibold text-[#526056]">
                          {strings.results.virya}
                        </p>
                        <p className="text-sm font-medium text-[#1C261F] mt-1">
                          {isHi && props.viryaHi ? props.viryaHi : props.virya}
                        </p>
                      </div>
                    )}
                    {props.vipaka && (
                      <div className="p-3 rounded-xl bg-[#FAF9F5] border border-[#E8E5DC]">
                        <p className="text-[11px] font-semibold text-[#526056]">
                          {strings.results.vipaka}
                        </p>
                        <p className="text-sm font-medium text-[#1C261F] mt-1">
                          {isHi && props.vipakaHi ? props.vipakaHi : props.vipaka}
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex items-start gap-2 text-xs text-[#526056] bg-[#FAF9F5] rounded-xl border border-[#ECEAE2] p-3">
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
                  <div className="pt-2 border-t border-[#ECEAE2] flex items-start gap-2 text-xs text-[#4A584E]">
                    <BookMarked className="w-4 h-4 text-[#265338] shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <span className="font-semibold text-[#1C261F]">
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
        <section className="lg:col-span-5 bg-[#EEF3EE] rounded-2xl border border-[#D8E2D9] p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-[#1C261F]">
              {strings.results.seasonalTitle}
            </h2>
            <CloudSun className="w-5 h-5 text-[#265338]" />
          </div>
          <div>
            <p className="text-sm font-semibold text-[#265338]">
              {isHi ? report.seasonalContext.rituNameHi : report.seasonalContext.rituName}
            </p>
            <p className="text-xs text-[#4A584E] mt-0.5 font-mono-tabular">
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
          </div>
          <p className="text-sm text-[#334237] leading-relaxed">
            {isHi ? report.seasonalContext.rituSummaryHi : report.seasonalContext.rituSummary}
          </p>
          {report.seasonalContext.seasonalConsiderations.length > 0 && (
            <ul className="space-y-1.5 text-xs text-[#334237] list-disc pl-4">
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

        <section className="lg:col-span-7 bg-white rounded-2xl border border-[#E2DFD5] p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-[#1C261F]">
            {strings.results.suggestionsTitle}
          </h2>
          {report.pediatricRestricted || report.wellnessSuggestions.length === 0 ? (
            <div className="p-4 rounded-xl bg-[#FDF8EC] border border-[#EBD8AC] text-xs text-[#78470F] leading-relaxed">
              {report.pediatricRestricted
                ? strings.results.pediatricNotice
                : isHi
                ? 'आपकी घोषित एलर्जी या आहार प्रतिबंधों के कारण कोई सुरक्षित सामान्य सुझाव शेष नहीं बचा।'
                : 'No personalized suggestions are displayed under your current allergy and dietary safety restrictions.'}
            </div>
          ) : (
            <div className="divide-y divide-[#ECEAE2]">
              {report.wellnessSuggestions.map((sug, idx) => (
                <div key={idx} className="py-3 first:pt-0 last:pb-0 space-y-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="text-sm font-semibold text-[#1C261F]">
                      {isHi ? sug.titleHi : sug.title}
                    </h3>
                    <span className="text-[11px] text-[#526056] whitespace-nowrap">{sug.basis}</span>
                  </div>
                  <p className="text-sm text-[#4A584E] leading-relaxed">
                    {isHi ? sug.detailHi : sug.detail}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* 5. Clear Limitations & Uncertainty Messages */}
      <section className="bg-[#FAF9F5] rounded-2xl border border-[#E2DFD5] p-5 md:p-6 space-y-3">
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4 text-[#526056]" />
          <h2 className="text-sm font-semibold text-[#1C261F]">
            {strings.results.limitationsTitle}
          </h2>
        </div>
        <ul className="space-y-1.5 text-xs text-[#4A584E] list-disc pl-4">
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
