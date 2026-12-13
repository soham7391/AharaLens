import { useState } from 'react';
import { ChevronDown, ChevronUp, Eye, Shield } from 'lucide-react';
import type { AppStrings } from '../../i18n/translations';
import type {
  AgeBand,
  Language,
  PersonalizationTransparency,
  PrakritiSelfReported,
  ScanAnalysisReport,
} from '../../types/ayurveda';

interface WhySeeingThisSectionProps {
  report: ScanAnalysisReport;
  language: Language;
  strings: AppStrings;
}

function formatAgeBandLabel(ageBand: AgeBand | null, language: Language): string | null {
  const isHi = language === 'hi';
  if (!ageBand) return null;
  if (ageBand === 'under_18') return language === 'mr' ? '१८ वर्षांखालील' : isHi ? '18 वर्ष से कम' : 'Under 18';
  if (ageBand === '60_plus') return language === 'mr' ? '६०+' : isHi ? '60 वर्ष या अधिक' : '60+';
  return ageBand;
}

function formatPrakritiLabel(prakriti: PrakritiSelfReported | null, isHi: boolean): string | null {
  if (!prakriti || prakriti === 'unknown') return null;
  const map: Record<Exclude<PrakritiSelfReported, 'unknown'>, { en: string; hi: string }> = {
    vata: { en: 'Vata', hi: 'वात' },
    pitta: { en: 'Pitta', hi: 'पित्त' },
    kapha: { en: 'Kapha', hi: 'कफ' },
    vata_pitta: { en: 'Vata-Pitta', hi: 'वात-पित्त' },
    pitta_kapha: { en: 'Pitta-Kapha', hi: 'पित्त-कफ' },
    vata_kapha: { en: 'Vata-Kapha', hi: 'वात-कफ' },
    tridoshic: { en: 'Tridoshic', hi: 'त्रिदोषज' },
  };
  return isHi ? map[prakriti].hi : map[prakriti].en;
}

function buildFallbackTransparency(report: ScanAnalysisReport): PersonalizationTransparency {
  return {
    contextUsed: {
      dietaryPreferencesUsed: [],
      declaredAllergiesUsed: Array.from(new Set(report.alerts.map((a) => a.matchedIngredient))),
      ageBandUsed: report.pediatricRestricted ? 'under_18' : null,
      prakritiUsed: null,
      locationUsed: report.seasonalContext.cityRegion || null,
      weatherObserved: !report.seasonalContext.weatherUnavailable,
      temperatureC: report.seasonalContext.temperatureC,
      humidityPercent: report.seasonalContext.humidityPercent,
      weatherCondition: report.seasonalContext.weatherUnavailable
        ? null
        : report.seasonalContext.weatherCondition,
      weatherConditionHi: report.seasonalContext.weatherUnavailable
        ? null
        : report.seasonalContext.weatherConditionHi,
      temperatureInfluencedSuggestion: Boolean(
        !report.seasonalContext.weatherUnavailable &&
          report.seasonalContext.temperatureC !== null &&
          report.seasonalContext.temperatureC >= 28 &&
          report.wellnessSuggestions.some((s) => s.factorCategories?.includes('meteorological'))
      ),
      rituUsed: report.seasonalContext.rituName,
      rituUsedHi: report.seasonalContext.rituNameHi,
      pediatricSafetyApplied: report.pediatricRestricted,
    },
    omittedFieldsNote:
      'Private account identifiers (email, display name, UID) and any unprovided or neutral preferences are not used in generating suggestions.',
    omittedFieldsNoteHi:
      'निजी खाता विवरण (ईमेल, नाम, UID) और अनुपस्थित या तटस्थ प्राथमिकताएँ सुझाव बनाने में उपयोग नहीं की जातीं।',
  };
}

export function WhySeeingThisSection({
  report,
  language,
  strings,
}: WhySeeingThisSectionProps) {
  const isHi = language === 'hi';
  const [expanded, setExpanded] = useState(false);

  const transparency = report.personalizationTransparency ?? buildFallbackTransparency(report);
  const ctx = transparency.contextUsed;
  const ageLabel = formatAgeBandLabel(ctx.ageBandUsed, language);
  const prakritiLabel = formatPrakritiLabel(ctx.prakritiUsed, isHi);

  const weatherDisplay = ctx.weatherObserved
    ? [
        ctx.temperatureC !== null ? `${ctx.temperatureC}°C` : null,
        ctx.humidityPercent !== null ? `${ctx.humidityPercent}% RH` : null,
        isHi ? ctx.weatherConditionHi || ctx.weatherCondition : ctx.weatherCondition,
      ]
        .filter(Boolean)
        .join(' · ')
    : strings.results.summaryWeatherUnavailable;

  return (
    <section className="bg-gradient-to-br from-white via-[#FFF9FC] to-[#FCEBF4]/75 rounded-2xl border border-[#EBC7DB] p-5 md:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <Eye className="w-5 h-5 text-[#830E50] shrink-0 mt-0.5" />
          <div>
            <h2 className="font-display text-lg font-semibold text-[#1F1219]">
              {strings.results.whySeeingTitle}
            </h2>
            <p className="text-xs text-[#634B59] mt-0.5 leading-relaxed">
              {strings.results.whySeeingSubtitle}
            </p>
          </div>
        </div>

        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((prev) => !prev)}
          className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white hover:bg-[#FCEBF4] border border-[#EBC7DB] text-[#6D0B42] text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 self-start cursor-pointer"
        >
          <span>{expanded ? strings.results.whyCollapseBtn : strings.results.whyExpandBtn}</span>
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {expanded && (
        <div className="space-y-4 pt-2 border-t border-[#F2DFEA]">
          {/* Context fields actually used */}
          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            <div className="rounded-xl bg-white border border-[#EADCE5] p-3.5 space-y-1">
              <dt className="font-semibold text-[#634B59]">
                {strings.results.contextDietaryLabel}
              </dt>
              <dd className="text-[#1F1219] font-medium">
                {ctx.dietaryPreferencesUsed.length > 0
                  ? ctx.dietaryPreferencesUsed.join(', ')
                  : strings.results.contextUnusedValue}
              </dd>
            </div>

            <div className="rounded-xl bg-white border border-[#EADCE5] p-3.5 space-y-1">
              <dt className="font-semibold text-[#634B59]">
                {strings.results.contextAllergiesLabel}
              </dt>
              <dd className="text-[#1F1219] font-medium">
                {ctx.declaredAllergiesUsed.length > 0
                  ? ctx.declaredAllergiesUsed.join(', ')
                  : strings.results.contextUnusedValue}
              </dd>
            </div>

            <div className="rounded-xl bg-white border border-[#EADCE5] p-3.5 space-y-1">
              <dt className="font-semibold text-[#634B59]">
                {strings.results.contextAgeBandLabel}
              </dt>
              <dd className="text-[#1F1219] font-medium">
                {ageLabel ? (
                  <span>
                    {ageLabel}
                    {(isHi ? ctx.ageBandReasonHi : ctx.ageBandReason)
                      ? ` (${isHi ? ctx.ageBandReasonHi : ctx.ageBandReason})`
                      : ''}
                  </span>
                ) : (
                  strings.results.contextUnusedValue
                )}
              </dd>
            </div>

            <div className="rounded-xl bg-white border border-[#EADCE5] p-3.5 space-y-1">
              <dt className="font-semibold text-[#634B59]">
                {strings.results.contextPrakritiLabel}
              </dt>
              <dd className="text-[#1F1219] font-medium">
                {prakritiLabel ?? strings.results.contextUnusedValue}
              </dd>
            </div>

            <div className="rounded-xl bg-white border border-[#EADCE5] p-3.5 space-y-1">
              <dt className="font-semibold text-[#634B59]">
                {strings.results.contextLocationLabel}
              </dt>
              <dd className="text-[#1F1219] font-medium">
                {ctx.locationUsed ?? strings.results.contextUnusedValue}
              </dd>
            </div>

            <div className="rounded-xl bg-white border border-[#EADCE5] p-3.5 space-y-1">
              <dt className="font-semibold text-[#634B59]">
                {strings.results.contextWeatherLabel}
              </dt>
              <dd className="text-[#1F1219] font-medium">{weatherDisplay}</dd>
            </div>

            <div className="rounded-xl bg-white border border-[#EADCE5] p-3.5 space-y-1 sm:col-span-2 lg:col-span-3">
              <dt className="font-semibold text-[#634B59]">{strings.results.contextRituLabel}</dt>
              <dd className="text-[#1F1219] font-medium">
                {(isHi ? ctx.rituUsedHi : ctx.rituUsed) ?? strings.results.contextUnusedValue}
              </dd>
            </div>
          </dl>

          {/* Distinct information stream legend */}
          <div className="flex flex-wrap gap-2 text-[11px]">
            <span className="px-2.5 py-1 rounded-md bg-[#FDF2F8] border border-[#EBC7DB] text-[#6D0B42] font-medium">
              {strings.results.factorTraditionalTextual}
            </span>
            <span className="px-2.5 py-1 rounded-md bg-[#EEF2FF] border border-[#C7D2FE] text-[#3730A3] font-medium">
              {strings.results.factorUserPreference}
            </span>
            <span className="px-2.5 py-1 rounded-md bg-[#ECFEFF] border border-[#A5F3FC] text-[#155E75] font-medium">
              {strings.results.factorMeteorological}
            </span>
            <span className="px-2.5 py-1 rounded-md bg-[#FFF1F2] border border-[#E8B4BF] text-[#881337] font-medium">
              {strings.results.factorDeterministicSafety}
            </span>
          </div>

          <div className="flex items-start gap-2 rounded-xl bg-[#FAF5F8] border border-[#EADCE5] p-3 text-xs text-[#4A3542]">
            <Shield className="w-4 h-4 text-[#830E50] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              {isHi ? transparency.omittedFieldsNoteHi : transparency.omittedFieldsNote}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
