import { seasonMr } from '../../i18n/reportMr';
import { ArrowRight, BookOpen, Camera, CloudSun, Trash2 } from 'lucide-react';
import { MonthlyLog } from './MonthlyLog';
import { formatPersonalizedGreeting, type AppStrings } from '../../i18n/translations';
import type {
  Language,
  NavSection,
  RecentScanSummary,
  SeasonalContext,
} from '../../types/ayurveda';

interface HomeViewProps {
  uid?: string;
  language: Language;
  displayName?: string;
  preferredLanguage?: Language;
  onLanguageChange: (lang: Language) => void;
  onNavigate: (section: NavSection) => void;
  onOpenScanReport: (scanId: string) => void;
  onDeleteScan: (scanId: string) => void;
  recentScans: RecentScanSummary[];
  seasonalContext: SeasonalContext | null;
  strings: AppStrings;
}

export function HomeView({
  uid,
  language,
  displayName,
  preferredLanguage,
  onLanguageChange,
  onNavigate,
  onOpenScanReport,
  onDeleteScan,
  recentScans,
  seasonalContext,
  strings,
}: HomeViewProps) {
  const isHi = language === 'hi';
  const greetingText = formatPersonalizedGreeting(displayName, language);

  const formatScanDate = (iso: string) => {
    try {
      return new Intl.DateTimeFormat(language === 'mr' ? 'mr-IN' : isHi ? 'hi-IN' : 'en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  };

  return (
    <div className="space-y-8">
      {/* Language Selector Bar */}
      <div className="flex items-center justify-end gap-2 pb-4 border-b border-[#EBC7DB]">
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

      {/* Hero + Seasonal Learning Card Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-gradient-to-br from-white via-[#FFF9FC] to-[#FCEBF4] rounded-2xl border border-[#EBC7DB] p-6 md:p-8 flex flex-col justify-between gap-6 shadow-sm shadow-[#830E50]/5 transition-all duration-200 hover:shadow-md hover:shadow-[#830E50]/10">
          <div className="space-y-3">
            {greetingText && (
              <p className="font-display text-lg md:text-2xl font-semibold text-[#6D0B42] tracking-tight">
                {greetingText}
              </p>
            )}
            <p className="text-xs font-semibold tracking-wide text-[#830E50]">
              {strings.home.kicker}
            </p>
            <h1 className="font-display text-3xl md:text-4xl font-semibold tracking-tight text-[#1F1219] text-balance leading-[1.15]">
              {strings.home.headline}
            </h1>
            <p className="text-[15px] leading-relaxed text-[#4A3542] max-w-2xl">
              {strings.home.subheadline}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('scan')}
              className="min-h-[48px] px-5 py-3 bg-gradient-to-r from-[#6D0B42] via-[#830E50] to-[#A21464] hover:from-[#570834] hover:via-[#6D0B42] hover:to-[#8C1056] text-white text-sm font-semibold rounded-xl shadow-sm shadow-[#830E50]/25 inline-flex items-center gap-2.5 transition-all duration-200 hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A21464]"
            >
              <Camera className="w-4 h-4" />
              <span>{strings.home.primaryCta}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('learn')}
              className="min-h-[48px] px-4 py-3 bg-gradient-to-br from-[#FCEBF4] to-white hover:from-[#F7D7EA] hover:to-[#FCEBF4] text-[#6D0B42] border border-[#EBC7DB] text-sm font-medium rounded-xl inline-flex items-center gap-2 transition-all duration-200 hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A21464]"
            >
              <BookOpen className="w-4 h-4" />
              <span>{strings.home.secondaryCta}</span>
            </button>
          </div>
        </div>

        {/* Small Seasonal Wellness Learning Card */}
        <div className="lg:col-span-5 bg-gradient-to-br from-[#5A0736] via-[#7E0D4D] to-[#A21464] text-white rounded-2xl border border-[#830E50]/40 p-6 flex flex-col justify-between gap-5 shadow-md shadow-[#6D0B42]/20 transition-all duration-200 hover:scale-[1.015] hover:shadow-lg hover:shadow-[#6D0B42]/25">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold text-[#FCDDEC]">
                {strings.home.seasonalCardTitle}
              </span>
              <CloudSun className="w-5 h-5 text-[#FCDDEC]" />
            </div>

            {seasonalContext ? (
              <>
                <div>
                  <p className="text-[11px] font-medium text-[#FCDDEC] mb-0.5">
                    {language === 'mr' ? 'दिनदर्शिकेनुसार ऋतू' : isHi ? 'पारंपरिक ऋतु कैलेंडर' : 'Calendar Ritu'}
                  </p>
                  <h2 className="font-display text-xl font-semibold text-white">
                    {language !== 'en' ? seasonalContext.rituNameHi : seasonalContext.rituName}
                  </h2>

                  {seasonalContext.weatherUnavailable ||
                  seasonalContext.weatherSource === 'unavailable' ||
                  (seasonalContext.weatherSource as string) === 'seasonal-fallback' ? (
                    <div className="mt-1.5 space-y-0.5">
                      <p className="text-xs text-[#F9D5E8] font-mono-tabular">
                        {seasonalContext.cityRegion}
                      </p>
                      <p className="text-xs text-[#FCDDEC]">
                        {language === 'mr' ? 'सध्याचं हवामान उपलब्ध नाही.' : isHi
                          ? 'लाइव मौसम डेटा अभी उपलब्ध नहीं है। कैलेंडर-आधारित ऋतु संदर्भ दिखाया गया है।'
                          : 'Live weather is currently unavailable. Showing calendar-based Ritu context.'}
                      </p>
                    </div>
                  ) : (
                    <div className="mt-1 space-y-0.5">
                      <p className="text-xs text-[#F9D5E8] font-mono-tabular">
                        {seasonalContext.cityRegion}
                        {seasonalContext.temperatureC !== null
                          ? ` · ${seasonalContext.temperatureC}°C`
                          : ''}
                        {seasonalContext.humidityPercent !== null
                          ? ` · ${seasonalContext.humidityPercent}% RH`
                          : ''}
                      </p>
                      <p className="text-[11px] text-[#FCDDEC]">
                        {seasonalContext.weatherSource === 'weatherapi'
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

                <p className="text-sm leading-relaxed text-[#FFF5FA]">
                  {language === 'mr' ? seasonMr(seasonalContext) : isHi ? seasonalContext.rituSummaryHi : seasonalContext.rituSummary}
                </p>
              </>
            ) : (
              <p className="text-sm text-[#FFF5FA]">
                {language === 'mr' ? 'हवामान पाहत आहोत…' : isHi
                  ? 'AharaLens स्थानीय मौसम और ऋतु संदर्भ लोड हो रहा है...'
                  : 'Loading AharaLens local weather and Ritu context...'}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigate('learn')}
            className="min-h-[44px] px-3.5 py-2 self-start inline-flex items-center gap-1.5 text-sm font-semibold text-white bg-white/15 hover:bg-white/25 rounded-xl transition-all duration-200 hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
          >
            <span>{strings.home.seasonalLearnCta}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* How the Platform Works */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-semibold text-[#1F1219]">
          {strings.home.howItWorksTitle}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gradient-to-br from-white via-[#FFFBFD] to-[#FCEBF4]/75 rounded-2xl border border-[#EBC7DB] p-5 space-y-2 transition-all duration-200 hover:scale-[1.02] hover:border-[#D89EC0] hover:shadow-md hover:shadow-[#830E50]/10">
            <h3 className="text-sm font-semibold text-[#6D0B42]">{strings.home.step1Title}</h3>
            <p className="text-sm leading-relaxed text-[#4A3542]">{strings.home.step1Body}</p>
          </div>
          <div className="bg-gradient-to-br from-white via-[#FFFBFD] to-[#FCEBF4]/75 rounded-2xl border border-[#EBC7DB] p-5 space-y-2 transition-all duration-200 hover:scale-[1.02] hover:border-[#D89EC0] hover:shadow-md hover:shadow-[#830E50]/10">
            <h3 className="text-sm font-semibold text-[#6D0B42]">{strings.home.step2Title}</h3>
            <p className="text-sm leading-relaxed text-[#4A3542]">{strings.home.step2Body}</p>
          </div>
          <div className="bg-gradient-to-br from-white via-[#FFFBFD] to-[#FCEBF4]/75 rounded-2xl border border-[#EBC7DB] p-5 space-y-2 transition-all duration-200 hover:scale-[1.02] hover:border-[#D89EC0] hover:shadow-md hover:shadow-[#830E50]/10">
            <h3 className="text-sm font-semibold text-[#6D0B42]">{strings.home.step3Title}</h3>
            <p className="text-sm leading-relaxed text-[#4A3542]">{strings.home.step3Body}</p>
          </div>
        </div>
      </section>

      {/* Recently Scanned Products */}
      {uid && <MonthlyLog key={uid} uid={uid} language={language} recent={recentScans} onOpen={onOpenScanReport} />}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-xl font-semibold text-[#1F1219]">
            {strings.home.recentScansTitle}
          </h2>
          {recentScans.length > 0 && (
            <button
              type="button"
              onClick={() => onNavigate('scan')}
              className="text-xs font-semibold text-[#830E50] hover:underline whitespace-nowrap transition-transform duration-200 hover:scale-[1.03] cursor-pointer"
            >
              {strings.home.primaryCta}
            </button>
          )}
        </div>

        {recentScans.length === 0 ? (
          <div className="bg-gradient-to-br from-white via-[#FFF9FC] to-[#FCEBF4]/75 rounded-2xl border border-[#EBC7DB] p-6 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-[#1F1219]">
                {strings.home.recentScansEmptyTitle}
              </h3>
              <p className="text-sm text-[#4A3542] max-w-xl">
                {strings.home.recentScansEmptyBody}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('scan')}
              className="min-h-[44px] px-4 py-2 bg-gradient-to-br from-[#FCEBF4] to-white hover:from-[#F7D7EA] hover:to-[#FCEBF4] border border-[#EBC7DB] text-[#6D0B42] text-sm font-semibold rounded-xl transition-all duration-200 hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {strings.home.primaryCta}
            </button>
          </div>
        ) : (
          <div className="bg-gradient-to-b from-white to-[#FFF9FC] rounded-2xl border border-[#EBC7DB] divide-y divide-[#F2DFEA] overflow-hidden">
            {recentScans.map((scan) => (
              <div
                key={scan.id}
                className="p-4 md:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors duration-200 hover:bg-[#FDF2F8]/80"
              >
                <div className="space-y-1 min-w-0">
                  <button
                    type="button"
                    onClick={() => onOpenScanReport(scan.id)}
                    className="text-left text-sm font-semibold text-[#1F1219] hover:text-[#830E50] truncate block max-w-full transition-transform duration-200 hover:scale-[1.01] origin-left cursor-pointer"
                  >
                    {scan.productName}
                  </button>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#634B59] font-mono-tabular">
                    <span>{formatScanDate(scan.createdAt)}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {scan.ingredientCount} {strings.home.ingredientsUnit}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {scan.matchedCount} {strings.home.matchedUnit}
                    </span>
                    {scan.alertCount > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#92400E] font-semibold">
                          {scan.alertCount} {strings.home.alertsUnit}
                        </span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span>{scan.runtimeMode === 'live' ? 'AyurParam-2.9B' : 'Reference Summary'}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenScanReport(scan.id)}
                    className="min-h-[40px] px-3.5 py-2 text-xs font-semibold text-[#6D0B42] bg-gradient-to-r from-[#FCEBF4] to-white hover:from-[#F7D7EA] hover:to-[#FCEBF4] border border-[#EBC7DB] rounded-lg transition-all duration-200 hover:scale-[1.04] active:scale-[0.97] whitespace-nowrap cursor-pointer"
                  >
                    {strings.home.viewReport}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteScan(scan.id)}
                    aria-label={`Delete ${scan.productName}`}
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center text-[#634B59] hover:text-[#881337] rounded-lg hover:bg-[#FFF1F2] transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
