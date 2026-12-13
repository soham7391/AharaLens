import { samplesMr, seasonMr } from '../../i18n/reportMr';
import {
  ArrowRight,
  BookOpen,
  CloudSun,
  FlaskConical,
  Leaf,
  Loader2,
  LogIn,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import type { AppStrings } from '../../i18n/translations';
import type { Language, SampleProductPreset, SeasonalContext } from '../../types/ayurveda';

interface LandingViewProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onSignInWithGoogle: () => void;
  onExploreLearnGuest: () => void;
  onTrySampleDemo: (sampleId?: string) => void;
  samples: SampleProductPreset[];
  seasonalContext: SeasonalContext | null;
  authLoading: boolean;
  authError: string | null;
  strings: AppStrings;
}

export function LandingView({
  language,
  onLanguageChange,
  onSignInWithGoogle,
  onExploreLearnGuest,
  onTrySampleDemo,
  samples,
  seasonalContext,
  authLoading,
  authError,
  strings,
}: LandingViewProps) {
  const isHi = language === 'hi';
  const l = strings.landing;

  return (
    <div className="space-y-8">
      {/* Language Switcher Bar */}
      <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#EBC7DB]">
        <div className="inline-flex items-center gap-2 text-xs font-medium text-[#6D0B42]">
          <Leaf className="w-4 h-4 text-[#A21464]" />
          <span>{l.publicBadge}</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-[#634B59]">{strings.home.languageLabel}:</span>
          <div
            role="group"
            aria-label={strings.home.languageLabel}
            className="inline-flex p-1 bg-gradient-to-r from-[#FCEBF4] to-[#F7D7EA] rounded-xl border border-[#EBC7DB]"
          >
            <button
              type="button"
              onClick={() => onLanguageChange('en')}
              className={`min-h-[36px] px-3 py-1 text-xs font-medium rounded-lg transition-all duration-200 hover:scale-[1.03] active:scale-[0.97] whitespace-nowrap cursor-pointer ${
                language === 'en'
                  ? 'bg-white text-[#6D0B42] shadow-xs'
                  : 'text-[#634B59] hover:text-[#5A0736]'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => onLanguageChange('hi')}
              className={`min-h-[36px] px-3 py-1 text-xs font-medium rounded-lg transition-all duration-200 hover:scale-[1.03] active:scale-[0.97] whitespace-nowrap cursor-pointer ${
                language === 'hi'
                  ? 'bg-white text-[#6D0B42] shadow-xs'
                  : 'text-[#634B59] hover:text-[#5A0736]'
              }`}
            >
              हिन्दी
            </button>
            <button
              type="button"
              onClick={() => onLanguageChange('mr')}
              className={`min-h-[36px] px-3 py-1 text-xs font-medium rounded-lg transition-all duration-200 hover:scale-[1.03] active:scale-[0.97] whitespace-nowrap cursor-pointer ${
                language === 'mr'
                  ? 'bg-white text-[#6D0B42] shadow-xs'
                  : 'text-[#634B59] hover:text-[#5A0736]'
              }`}
            >
              मराठी
            </button>
          </div>
        </div>
      </div>

      {/* Auth Error Alert */}
      {authError && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-[#FFF1F2] border border-[#E8B4BF] text-xs md:text-sm font-medium text-[#881337]"
        >
          {authError}
        </div>
      )}

      {/* Hero Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-gradient-to-br from-white via-[#FFF9FC] to-[#FCEBF4] rounded-2xl border border-[#EBC7DB] p-6 md:p-8 flex flex-col justify-between gap-6 shadow-sm shadow-[#830E50]/5">
          <div className="space-y-3.5">
            <p className="text-xs font-semibold tracking-wide text-[#830E50]">{l.kicker}</p>
            <h1 className="font-display text-3xl md:text-4xl font-semibold tracking-tight text-[#1F1219] text-balance leading-[1.15]">
              {l.headline}
            </h1>
            <p className="text-[15px] leading-relaxed text-[#4A3542] max-w-2xl">
              {l.subheadline}
            </p>
          </div>

          <div className="space-y-3 pt-1">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={authLoading}
                onClick={onSignInWithGoogle}
                className="min-h-[48px] px-5 py-3 bg-gradient-to-r from-[#6D0B42] via-[#830E50] to-[#A21464] hover:from-[#570834] hover:via-[#6D0B42] hover:to-[#8C1056] disabled:opacity-60 text-white text-sm font-semibold rounded-xl shadow-sm shadow-[#830E50]/25 inline-flex items-center gap-2.5 transition-all duration-200 hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap cursor-pointer"
              >
                {authLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <LogIn className="w-4 h-4" />
                )}
                <span>{l.signInCta}</span>
              </button>

              <button
                type="button"
                disabled={authLoading}
                onClick={onSignInWithGoogle}
                className="min-h-[48px] px-5 py-3 bg-gradient-to-br from-[#FCEBF4] to-white hover:from-[#F7D7EA] hover:to-[#FCEBF4] text-[#6D0B42] border border-[#A21464]/45 text-sm font-semibold rounded-xl inline-flex items-center gap-2 transition-all duration-200 hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>{l.getStartedCta}</span>
              </button>

              <button
                type="button"
                onClick={onExploreLearnGuest}
                className="min-h-[48px] px-4 py-3 bg-white hover:bg-[#FCEBF4]/70 text-[#4A3542] hover:text-[#6D0B42] border border-[#EBC7DB] text-sm font-medium rounded-xl inline-flex items-center gap-2 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                <span>{l.exploreLearnGuestCta}</span>
              </button>
            </div>

            <p className="text-xs text-[#634B59] leading-relaxed">{l.guestNotice}</p>
          </div>
        </div>

        {/* Right Card: Seasonal Preview + Sample Entry */}
        <div className="lg:col-span-5 bg-gradient-to-br from-[#5A0736] via-[#7E0D4D] to-[#A21464] text-white rounded-2xl border border-[#830E50]/40 p-6 flex flex-col justify-between gap-5 shadow-md shadow-[#6D0B42]/20">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold text-[#FCDDEC]">{l.seasonalCardTitle}</span>
              <CloudSun className="w-5 h-5 text-[#FCDDEC]" />
            </div>

            {seasonalContext ? (
              <div className="space-y-2">
                <h2 className="font-display text-xl font-semibold text-white">
                  {language !== 'en' ? seasonalContext.rituNameHi : seasonalContext.rituName}
                </h2>
                <p className="text-xs text-[#F9D5E8] font-mono-tabular">
                  {seasonalContext.cityRegion}
                  {seasonalContext.temperatureC !== null ? ` · ${seasonalContext.temperatureC}°C` : ''}
                  {seasonalContext.humidityPercent !== null ? ` · ${seasonalContext.humidityPercent}% RH` : ''}
                </p>
                <p className="text-sm leading-relaxed text-[#FFF5FA]">
                  {language === 'mr' ? seasonMr(seasonalContext) : isHi ? seasonalContext.rituSummaryHi : seasonalContext.rituSummary}
                </p>
              </div>
            ) : (
              <p className="text-sm leading-relaxed text-[#FFF5FA]">{l.seasonalFallbackDesc}</p>
            )}
          </div>

          <button
            type="button"
            onClick={() => onTrySampleDemo()}
            className="min-h-[44px] px-4 py-2 self-start inline-flex items-center gap-2 text-sm font-semibold text-white bg-white/15 hover:bg-white/25 rounded-xl transition-all duration-200 hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
          >
            <FlaskConical className="w-4 h-4" />
            <span>{l.trySamplesGuestCta}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Workflow: Scan, Understand & Contextualize */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-semibold text-[#1F1219]">{l.workflowTitle}</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gradient-to-br from-white via-[#FFFBFD] to-[#FCEBF4]/75 rounded-2xl border border-[#EBC7DB] p-5 space-y-2 transition-all duration-200 hover:scale-[1.02] hover:shadow-md hover:shadow-[#830E50]/10">
            <h3 className="text-sm font-semibold text-[#6D0B42]">{l.workflowScanTitle}</h3>
            <p className="text-sm leading-relaxed text-[#4A3542]">{l.workflowScanBody}</p>
          </div>
          <div className="bg-gradient-to-br from-white via-[#FFFBFD] to-[#FCEBF4]/75 rounded-2xl border border-[#EBC7DB] p-5 space-y-2 transition-all duration-200 hover:scale-[1.02] hover:shadow-md hover:shadow-[#830E50]/10">
            <h3 className="text-sm font-semibold text-[#6D0B42]">{l.workflowUnderstandTitle}</h3>
            <p className="text-sm leading-relaxed text-[#4A3542]">{l.workflowUnderstandBody}</p>
          </div>
          <div className="bg-gradient-to-br from-white via-[#FFFBFD] to-[#FCEBF4]/75 rounded-2xl border border-[#EBC7DB] p-5 space-y-2 transition-all duration-200 hover:scale-[1.02] hover:shadow-md hover:shadow-[#830E50]/10">
            <h3 className="text-sm font-semibold text-[#6D0B42]">{l.workflowContextualizeTitle}</h3>
            <p className="text-sm leading-relaxed text-[#4A3542]">{l.workflowContextualizeBody}</p>
          </div>
        </div>
      </section>

      {/* Core Capabilities: Evidence-Grounded, Allergy-Aware, Seasonal */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <article className="bg-white rounded-2xl border border-[#EBC7DB] p-5 space-y-2">
          <BookOpen className="w-5 h-5 text-[#830E50]" />
          <h3 className="text-sm font-semibold text-[#1F1219]">{l.pillarAyurvedaTitle}</h3>
          <p className="text-xs md:text-sm text-[#4A3542] leading-relaxed">
            {l.pillarAyurvedaBody}
          </p>
        </article>
        <article className="bg-white rounded-2xl border border-[#EBC7DB] p-5 space-y-2">
          <ShieldAlert className="w-5 h-5 text-[#830E50]" />
          <h3 className="text-sm font-semibold text-[#1F1219]">{l.pillarAllergyTitle}</h3>
          <p className="text-xs md:text-sm text-[#4A3542] leading-relaxed">
            {l.pillarAllergyBody}
          </p>
        </article>
        <article className="bg-white rounded-2xl border border-[#EBC7DB] p-5 space-y-2">
          <CloudSun className="w-5 h-5 text-[#830E50]" />
          <h3 className="text-sm font-semibold text-[#1F1219]">{l.pillarSeasonalTitle}</h3>
          <p className="text-xs md:text-sm text-[#4A3542] leading-relaxed">
            {l.pillarSeasonalBody}
          </p>
        </article>
      </section>

      {/* Sample Demonstrations Preview */}
      {samples.length > 0 && (
        <section className="bg-gradient-to-br from-white via-[#FFF9FC] to-[#FCEBF4]/70 rounded-2xl border border-[#EBC7DB] p-5 md:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-[#1F1219]">{l.guestSamplesTitle}</h2>
              <p className="text-xs text-[#634B59] mt-0.5">{l.guestSamplesSubtitle}</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {samples.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => onTrySampleDemo(sample.id)}
                className="text-left p-4 rounded-xl border border-[#EBC7DB] bg-gradient-to-br from-[#FAF3F7] via-white to-[#FCEBF4]/80 hover:from-[#FCEBF4] hover:to-white hover:border-[#A21464]/50 hover:shadow-md hover:shadow-[#830E50]/10 transition-all duration-200 hover:scale-[1.02] active:scale-[0.99] flex flex-col justify-between gap-2 cursor-pointer"
              >
                <div className="space-y-1">
                  <p className="text-xs font-medium text-[#830E50]">
                    {language === 'mr' ? samplesMr[sample.id]?.category ?? sample.category : isHi ? sample.categoryHi : sample.category}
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
        </section>
      )}
    </div>
  );
}
