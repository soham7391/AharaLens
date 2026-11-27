import { ArrowRight, BookOpen, Camera, CloudSun, Info, Trash2 } from 'lucide-react';
import type { AppStrings } from '../../i18n/translations';
import type {
  Language,
  NavSection,
  RecentScanSummary,
  SeasonalContext,
  SystemCapabilities,
} from '../../types/ayurveda';

interface HomeViewProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onNavigate: (section: NavSection) => void;
  onOpenScanReport: (scanId: string) => void;
  onDeleteScan: (scanId: string) => void;
  recentScans: RecentScanSummary[];
  seasonalContext: SeasonalContext | null;
  capabilities: SystemCapabilities | null;
  strings: AppStrings;
}

export function HomeView({
  language,
  onLanguageChange,
  onNavigate,
  onOpenScanReport,
  onDeleteScan,
  recentScans,
  seasonalContext,
  capabilities,
  strings,
}: HomeViewProps) {
  const isHi = language === 'hi';
  const ayurMode = capabilities?.ayurParamMode ?? 'demo';
  const bannerTitle =
    ayurMode === 'misconfigured'
      ? strings.home.misconfiguredBannerTitle
      : ayurMode === 'live'
      ? strings.home.liveBannerTitle
      : strings.home.demoBannerTitle;
  const bannerBody =
    ayurMode === 'misconfigured'
      ? strings.home.misconfiguredBannerBody
      : ayurMode === 'live'
      ? strings.home.liveBannerBody
      : strings.home.demoBannerBody;

  const formatScanDate = (iso: string) => {
    try {
      return new Intl.DateTimeFormat(isHi ? 'hi-IN' : 'en-US', {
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
      {/* Language Bar & Mode Notice */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2DFD5]">
        <div className="flex items-start gap-2.5 text-xs text-[#4A584E] max-w-2xl">
          <Info className="w-4 h-4 text-[#265338] shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-[#1C261F]">{bannerTitle}</span>
            <span aria-hidden="true"> · </span>
            <span>{bannerBody}</span>
            {capabilities && (
              <span className="block mt-0.5 text-[11px] text-[#526056]">
                {isHi ? 'कोष:' : 'Corpus:'}{' '}
                {capabilities.corpusStatus === 'verified-corpus'
                  ? 'Verified Corpus'
                  : 'DEMO / UNVERIFIED'}
                {' · '}
                {isHi ? 'अर्थ-सत्यापन (NLI):' : 'Semantic NLI:'}{' '}
                {capabilities.semanticVerificationStatus === 'available'
                  ? 'Available'
                  : 'Unavailable (deterministic ID verification only)'}
              </span>
            )}
          </div>
        </div>

        {/* English / Hindi Language Selector */}
        <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto">
          <span className="text-xs font-medium text-[#526056]">{strings.home.languageLabel}:</span>
          <div
            role="group"
            aria-label={strings.home.languageLabel}
            className="inline-flex p-1 bg-[#EFECE3] rounded-xl border border-[#E2DFD5]"
          >
            <button
              type="button"
              onClick={() => onLanguageChange('en')}
              className={`min-h-[36px] px-3 py-1 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                language === 'en'
                  ? 'bg-white text-[#1C261F] shadow-xs'
                  : 'text-[#526056] hover:text-[#1C261F]'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => onLanguageChange('hi')}
              className={`min-h-[36px] px-3 py-1 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                language === 'hi'
                  ? 'bg-white text-[#1C261F] shadow-xs'
                  : 'text-[#526056] hover:text-[#1C261F]'
              }`}
            >
              हिन्दी
            </button>
          </div>
        </div>
      </div>

      {/* Hero + Seasonal Learning Card Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E2DFD5] p-6 md:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <p className="text-xs font-semibold tracking-wide text-[#265338]">
              {strings.home.kicker}
            </p>
            <h1 className="font-display text-3xl md:text-4xl font-semibold tracking-tight text-[#1C261F] text-balance leading-[1.15]">
              {strings.home.headline}
            </h1>
            <p className="text-[15px] leading-relaxed text-[#4A584E] max-w-2xl">
              {strings.home.subheadline}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('scan')}
              className="min-h-[48px] px-5 py-3 bg-[#265338] hover:bg-[#1D402B] text-white text-sm font-semibold rounded-xl inline-flex items-center gap-2.5 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#265338]"
            >
              <Camera className="w-4 h-4" />
              <span>{strings.home.primaryCta}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('learn')}
              className="min-h-[48px] px-4 py-3 bg-[#EEF3EE] hover:bg-[#E1EBE2] text-[#265338] text-sm font-medium rounded-xl inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#265338]"
            >
              <BookOpen className="w-4 h-4" />
              <span>{strings.home.secondaryCta}</span>
            </button>
          </div>
        </div>

        {/* Small Seasonal Wellness Learning Card */}
        <div className="lg:col-span-5 bg-[#EEF3EE] rounded-2xl border border-[#D8E2D9] p-6 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold text-[#265338]">
                {strings.home.seasonalCardTitle}
              </span>
              <CloudSun className="w-5 h-5 text-[#265338]" />
            </div>

            {seasonalContext ? (
              <>
                <div>
                  <h2 className="font-display text-xl font-semibold text-[#1C261F]">
                    {isHi ? seasonalContext.rituNameHi : seasonalContext.rituName}
                  </h2>
                  <p className="text-xs text-[#4A584E] mt-1 font-mono-tabular">
                    {seasonalContext.cityRegion}
                    {seasonalContext.temperatureC !== null
                      ? ` · ${seasonalContext.temperatureC}°C`
                      : ''}
                    {seasonalContext.humidityPercent !== null
                      ? ` · ${seasonalContext.humidityPercent}% RH`
                      : ''}
                  </p>
                </div>

                <p className="text-sm leading-relaxed text-[#334237]">
                  {isHi ? seasonalContext.rituSummaryHi : seasonalContext.rituSummary}
                </p>
              </>
            ) : (
              <p className="text-sm text-[#4A584E]">
                {isHi
                  ? 'AharaLens स्थानीय मौसम और ऋतु संदर्भ लोड हो रहा है...'
                  : 'Loading AharaLens local weather and Ritu context...'}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigate('learn')}
            className="min-h-[44px] self-start inline-flex items-center gap-1.5 text-sm font-semibold text-[#265338] hover:text-[#1D402B] cursor-pointer"
          >
            <span>{strings.home.seasonalLearnCta}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* How the Platform Works */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-semibold text-[#1C261F]">
          {strings.home.howItWorksTitle}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-[#E2DFD5] p-5 space-y-2">
            <h3 className="text-sm font-semibold text-[#1C261F]">{strings.home.step1Title}</h3>
            <p className="text-sm leading-relaxed text-[#4A584E]">{strings.home.step1Body}</p>
          </div>
          <div className="bg-white rounded-2xl border border-[#E2DFD5] p-5 space-y-2">
            <h3 className="text-sm font-semibold text-[#1C261F]">{strings.home.step2Title}</h3>
            <p className="text-sm leading-relaxed text-[#4A584E]">{strings.home.step2Body}</p>
          </div>
          <div className="bg-white rounded-2xl border border-[#E2DFD5] p-5 space-y-2">
            <h3 className="text-sm font-semibold text-[#1C261F]">{strings.home.step3Title}</h3>
            <p className="text-sm leading-relaxed text-[#4A584E]">{strings.home.step3Body}</p>
          </div>
        </div>
      </section>

      {/* Recently Scanned Products */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-xl font-semibold text-[#1C261F]">
            {strings.home.recentScansTitle}
          </h2>
          {recentScans.length > 0 && (
            <button
              type="button"
              onClick={() => onNavigate('scan')}
              className="text-xs font-semibold text-[#265338] hover:underline whitespace-nowrap cursor-pointer"
            >
              {strings.home.primaryCta}
            </button>
          )}
        </div>

        {recentScans.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E2DFD5] p-6 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-[#1C261F]">
                {strings.home.recentScansEmptyTitle}
              </h3>
              <p className="text-sm text-[#4A584E] max-w-xl">
                {strings.home.recentScansEmptyBody}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('scan')}
              className="min-h-[44px] px-4 py-2 bg-[#EEF3EE] hover:bg-[#E1EBE2] text-[#265338] text-sm font-semibold rounded-xl whitespace-nowrap shrink-0 cursor-pointer"
            >
              {strings.home.primaryCta}
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-[#E2DFD5] divide-y divide-[#ECEAE2]">
            {recentScans.map((scan) => (
              <div
                key={scan.id}
                className="p-4 md:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <button
                    type="button"
                    onClick={() => onOpenScanReport(scan.id)}
                    className="text-left text-sm font-semibold text-[#1C261F] hover:text-[#265338] truncate block max-w-full cursor-pointer"
                  >
                    {scan.productName}
                  </button>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#526056] font-mono-tabular">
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
                        <span className="text-[#9A5B13] font-semibold">
                          {scan.alertCount} {strings.home.alertsUnit}
                        </span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span>{scan.runtimeMode === 'live' ? 'AyurParam-2.9B' : 'Demo Mode'}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenScanReport(scan.id)}
                    className="min-h-[40px] px-3.5 py-2 text-xs font-semibold text-[#265338] bg-[#EEF3EE] hover:bg-[#E1EBE2] rounded-lg whitespace-nowrap cursor-pointer"
                  >
                    {strings.home.viewReport}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteScan(scan.id)}
                    aria-label={`Delete ${scan.productName}`}
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center text-[#6B766E] hover:text-[#9A3412] rounded-lg hover:bg-[#F5F2EB] cursor-pointer"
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
