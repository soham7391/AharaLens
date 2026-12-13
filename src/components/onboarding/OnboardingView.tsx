import { useState } from 'react';
import {
  Check,
  CheckSquare,
  Info,
  Loader2,
  LogOut,
  Plus,
  ShieldCheck,
  Square,
  UserCheck,
  X,
} from 'lucide-react';
import {
  AGE_BAND_OPTIONS,
  ALLERGY_OPTIONS,
  CITY_QUICK_PICKS,
  DIETARY_OPTIONS,
  PRAKRITI_OPTIONS,
} from '../../data/profileOptions';
import type { AppStrings } from '../../i18n/translations';
import type { OnboardingProfileInput } from '../../services/userFirestoreService';
import type { AgeBand, Language, PrakritiSelfReported } from '../../types/ayurveda';

interface OnboardingViewProps {
  initialDisplayName: string;
  email: string;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onComplete: (input: OnboardingProfileInput) => Promise<void>;
  onSignOut: () => Promise<void>;
  strings: AppStrings;
}

export function OnboardingView({
  initialDisplayName,
  email,
  language,
  onLanguageChange,
  onComplete,
  onSignOut,
  strings,
}: OnboardingViewProps) {
  const isHi = language === 'hi';
  const o = strings.onboarding;

  // Never derive displayName from email address. Use Firebase Auth displayName only if non-empty.
  const [displayName, setDisplayName] = useState(initialDisplayName.trim());
  const [preferredLanguage, setPreferredLanguage] = useState<Language>(language);
  const [ageBand, setAgeBand] = useState<AgeBand>('prefer_not_to_say');
  const [declaredAllergies, setDeclaredAllergies] = useState<string[]>([]);
  const [customAllergies, setCustomAllergies] = useState<string[]>([]);
  const [customAllergyInput, setCustomAllergyInput] = useState('');
  const [dietaryPreferences, setDietaryPreferences] = useState<string[]>([]);
  const [cityRegion, setCityRegion] = useState('Mumbai, Maharashtra, India');
  const [prakriti, setPrakriti] = useState<PrakritiSelfReported>('unknown');
  const [consentChecked, setConsentChecked] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLanguagePick = (lang: Language) => {
    setPreferredLanguage(lang);
    onLanguageChange(lang);
  };

  const toggleItem = (list: string[], id: string, setter: (next: string[]) => void) => {
    if (list.includes(id)) {
      setter(list.filter((x) => x !== id));
    } else {
      setter([...list, id]);
    }
  };

  const handleAddCustomAllergy = () => {
    const trimmed = customAllergyInput.trim();
    if (!trimmed) return;
    if (!customAllergies.some((a) => a.toLowerCase() === trimmed.toLowerCase())) {
      setCustomAllergies([...customAllergies, trimmed]);
    }
    setCustomAllergyInput('');
  };

  const handleSubmit = async (skipOptional: boolean) => {
    setErrorMsg(null);
    const trimmedName = displayName.trim();
    if (!trimmedName) {
      setErrorMsg(o.displayNameRequiredError);
      return;
    }
    if (!consentChecked) {
      setErrorMsg(o.consentRequiredError);
      return;
    }

    setSubmitting(true);
    try {
      await onComplete({
        displayName: trimmedName,
        preferredLanguage,
        ageBand: skipOptional ? 'prefer_not_to_say' : ageBand,
        declaredAllergies: skipOptional ? [] : declaredAllergies,
        customAllergies: skipOptional ? [] : customAllergies,
        dietaryPreferences: skipOptional ? [] : dietaryPreferences,
        cityRegion: cityRegion.trim() || 'Mumbai, Maharashtra, India',
        previouslyAssessedPrakriti: skipOptional ? 'unknown' : prakriti,
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : o.saveError);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 py-4">
      {/* Header Card */}
      <header className="bg-gradient-to-br from-white via-[#FFF9FC] to-[#FCEBF4] rounded-2xl border border-[#EBC7DB] p-6 md:p-7 space-y-3 shadow-sm shadow-[#830E50]/5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#830E50]">
            <UserCheck className="w-4 h-4" />
            <span>{o.badge}</span>
          </div>
          <button
            type="button"
            onClick={() => void onSignOut()}
            className="text-xs font-medium text-[#634B59] hover:text-[#881337] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{strings.profile.signOutBtn}</span>
          </button>
        </div>

        <h1 className="font-display text-2xl md:text-3xl font-semibold text-[#1F1219]">
          {o.title}
        </h1>
        <p className="text-sm text-[#4A3542] leading-relaxed">{o.subtitle}</p>
        {email && (
          <p className="text-xs font-mono-tabular text-[#634B59]">
            {o.signedInEmailLabel}: {email}
          </p>
        )}
      </header>

      {/* Why We Ask & Privacy Boundaries */}
      <section className="bg-gradient-to-r from-[#FDF2F8] via-white to-[#FCEBF4]/60 rounded-2xl border border-[#EBC7DB] p-5 space-y-2">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="w-5 h-5 text-[#830E50] shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs md:text-sm text-[#33202B] leading-relaxed">
            <h2 className="font-semibold text-[#1F1219]">{o.whyTitle}</h2>
            <p>{o.whyBody}</p>
          </div>
        </div>
      </section>

      {/* Required Profile Basics */}
      <section className="bg-white rounded-2xl border border-[#EBC7DB] p-5 md:p-6 space-y-5">
        <h2 className="text-base font-semibold text-[#1F1219]">{o.basicsTitle}</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="onboarding-display-name" className="block text-xs font-semibold text-[#1F1219]">
              {o.displayNameLabel}
            </label>
            <input
              id="onboarding-display-name"
              type="text"
              required
              maxLength={100}
              value={displayName}
              onChange={(e) => {
                setErrorMsg(null);
                setDisplayName(e.target.value);
              }}
              placeholder={o.displayNamePlaceholder}
              className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-white border border-[#DFC9D7] rounded-xl focus:outline-2 focus:outline-[#A21464]"
            />
            <p className="text-[11px] text-[#634B59]">{o.displayNameHint}</p>
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-[#1F1219]">
              {o.preferredLanguageLabel}
            </span>
            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                aria-pressed={preferredLanguage === 'en'}
                onClick={() => handleLanguagePick('en')}
                className={`min-h-[44px] px-3 py-2 text-xs font-semibold rounded-xl border transition-all cursor-pointer ${
                  preferredLanguage === 'en'
                    ? 'bg-gradient-to-r from-[#FCEBF4] via-[#F7D7EA] to-white border-[#A21464] text-[#6D0B42]'
                    : 'bg-[#FAF5F8] border-[#EBC7DB] text-[#33202B]'
                }`}
              >
                English
              </button>
              <button
                type="button"
                aria-pressed={preferredLanguage === 'hi'}
                onClick={() => handleLanguagePick('hi')}
                className={`min-h-[44px] px-3 py-2 text-xs font-semibold rounded-xl border transition-all cursor-pointer ${
                  preferredLanguage === 'hi'
                    ? 'bg-gradient-to-r from-[#FCEBF4] via-[#F7D7EA] to-white border-[#A21464] text-[#6D0B42]'
                    : 'bg-[#FAF5F8] border-[#EBC7DB] text-[#33202B]'
                }`}
              >
                हिन्दी
              </button>
              <button
                type="button"
                aria-pressed={preferredLanguage === 'mr'}
                onClick={() => handleLanguagePick('mr')}
                className={`min-h-[44px] px-3 py-2 text-xs font-semibold rounded-xl border transition-all cursor-pointer ${
                  preferredLanguage === 'mr'
                    ? 'bg-gradient-to-r from-[#FCEBF4] via-[#F7D7EA] to-white border-[#A21464] text-[#6D0B42]'
                    : 'bg-[#FAF5F8] border-[#EBC7DB] text-[#33202B]'
                }`}
              >
                मराठी
              </button>
            </div>
          </div>
        </div>

        {/* City / Region */}
        <div className="space-y-2">
          <label htmlFor="onboarding-city" className="block text-xs font-semibold text-[#1F1219]">
            {strings.profile.cityTitle}
          </label>
          <input
            id="onboarding-city"
            type="text"
            maxLength={120}
            value={cityRegion}
            onChange={(e) => setCityRegion(e.target.value)}
            placeholder="Mumbai, Maharashtra, India"
            className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-white border border-[#DFC9D7] rounded-xl focus:outline-2 focus:outline-[#A21464]"
          />
          <div className="flex flex-wrap gap-1.5">
            {CITY_QUICK_PICKS.map((city) => (
              <button
                key={city}
                type="button"
                onClick={() => setCityRegion(city)}
                className="min-h-[32px] px-2.5 py-1 text-xs text-[#4A3542] hover:text-[#6D0B42] bg-[#FCEBF4]/70 hover:bg-[#FCEBF4] border border-[#EBC7DB] rounded-lg cursor-pointer"
              >
                {city}
              </button>
            ))}
          </div>
        </div>

        {/* Age Band */}
        <div className="space-y-2">
          <span className="block text-xs font-semibold text-[#1F1219]">
            {strings.profile.ageBandTitle}
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {AGE_BAND_OPTIONS.map((opt) => {
              const active = ageBand === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setAgeBand(opt.id)}
                  className={`min-h-[42px] px-3 py-2 text-xs font-medium rounded-xl border text-left cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-[#FCEBF4] via-[#F7D7EA] to-white border-[#A21464] text-[#6D0B42]'
                      : 'bg-[#FAF5F8] border-[#EBC7DB] text-[#33202B]'
                  }`}
                >
                  {opt[language]}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Optional Preferences */}
      <section className="bg-white rounded-2xl border border-[#EBC7DB] p-5 md:p-6 space-y-5">
        <div>
          <h2 className="text-base font-semibold text-[#1F1219]">{o.optionalTitle}</h2>
          <p className="text-xs text-[#634B59] mt-0.5">{o.optionalSubtitle}</p>
        </div>

        {/* Optional Allergies */}
        <div className="space-y-3">
          <h3 className="text-xs font-semibold text-[#1F1219]">{strings.profile.allergiesTitle}</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {ALLERGY_OPTIONS.map((opt) => {
              const active = declaredAllergies.includes(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleItem(declaredAllergies, opt.id, setDeclaredAllergies)}
                  className={`min-h-[40px] px-3 py-1.5 text-xs font-medium rounded-xl border text-left flex items-center justify-between gap-2 cursor-pointer ${
                    active
                      ? 'bg-[#FFF1F2] border-[#BE123C] text-[#881337]'
                      : 'bg-[#FAF5F8] border-[#EBC7DB] text-[#33202B]'
                  }`}
                >
                  <span className="truncate">{opt[language]}</span>
                  {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={customAllergyInput}
              onChange={(e) => setCustomAllergyInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddCustomAllergy();
                }
              }}
              placeholder={strings.profile.customAllergyPlaceholder}
              className="flex-1 min-h-[42px] px-3 py-1.5 text-xs bg-white border border-[#DFC9D7] rounded-xl focus:outline-2 focus:outline-[#A21464]"
            />
            <button
              type="button"
              onClick={handleAddCustomAllergy}
              className="min-h-[42px] px-3.5 py-1.5 bg-[#FCEBF4] border border-[#EBC7DB] text-[#6D0B42] text-xs font-semibold rounded-xl inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{strings.profile.addAllergyBtn}</span>
            </button>
          </div>

          {customAllergies.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {customAllergies.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCustomAllergies(customAllergies.filter((a) => a !== item))}
                  className="min-h-[34px] px-2.5 py-1 text-xs font-medium bg-[#FFF1F2] border border-[#E8B4BF] text-[#881337] rounded-lg inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>{item}</span>
                  <X className="w-3 h-3" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Optional Dietary Preferences */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-semibold text-[#1F1219]">{strings.profile.dietaryTitle}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
            {DIETARY_OPTIONS.map((opt) => {
              const active = dietaryPreferences.includes(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleItem(dietaryPreferences, opt.id, setDietaryPreferences)}
                  className={`min-h-[40px] px-3 py-1.5 text-xs font-medium rounded-xl border text-left flex items-center justify-between gap-2 cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-[#FCEBF4] via-[#F7D7EA] to-white border-[#A21464] text-[#6D0B42]'
                      : 'bg-[#FAF5F8] border-[#EBC7DB] text-[#33202B]'
                  }`}
                >
                  <span>{opt[language]}</span>
                  {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Optional Previously Assessed Prakriti */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-semibold text-[#1F1219]">{strings.profile.prakritiTitle}</h3>
          <div className="flex items-start gap-2 text-xs text-[#4A3542] bg-[#FDF2F8] p-3 rounded-xl border border-[#EBC7DB]">
            <Info className="w-4 h-4 text-[#830E50] shrink-0 mt-0.5" />
            <span>{strings.profile.prakritiNote}</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {PRAKRITI_OPTIONS.map((opt) => {
              const active = prakriti === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setPrakriti(opt.id)}
                  className={`min-h-[40px] px-3 py-1.5 text-xs font-medium rounded-xl border text-left cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-[#FCEBF4] via-[#F7D7EA] to-white border-[#A21464] text-[#6D0B42]'
                      : 'bg-[#FAF5F8] border-[#EBC7DB] text-[#33202B]'
                  }`}
                >
                  {opt[language]}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Consent & Actions */}
      <section className="bg-gradient-to-br from-white via-[#FFFBFD] to-[#FCEBF4]/75 rounded-2xl border border-[#EBC7DB] p-5 md:p-6 space-y-4">
        <button
          type="button"
          role="checkbox"
          aria-checked={consentChecked}
          onClick={() => {
            setErrorMsg(null);
            setConsentChecked((prev) => !prev);
          }}
          className="w-full text-left flex items-start gap-3 p-3.5 rounded-xl border border-[#EBC7DB] bg-white hover:bg-[#FDF5F9] cursor-pointer"
        >
          {consentChecked ? (
            <CheckSquare className="w-5 h-5 text-[#830E50] shrink-0 mt-0.5" />
          ) : (
            <Square className="w-5 h-5 text-[#634B59] shrink-0 mt-0.5" />
          )}
          <span className="text-xs md:text-sm text-[#1F1219] leading-relaxed">
            {o.consentLabel}
          </span>
        </button>

        {errorMsg && (
          <p role="alert" className="text-xs md:text-sm font-medium text-[#881337]">
            {errorMsg}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={submitting}
            onClick={() => void handleSubmit(false)}
            className="min-h-[48px] px-6 py-3 bg-gradient-to-r from-[#6D0B42] via-[#830E50] to-[#A21464] hover:from-[#570834] hover:via-[#6D0B42] hover:to-[#8C1056] disabled:opacity-60 text-white text-sm font-semibold rounded-xl shadow-sm shadow-[#830E50]/25 inline-flex items-center gap-2 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{o.completeBtn}</span>
          </button>

          <button
            type="button"
            disabled={submitting}
            onClick={() => void handleSubmit(true)}
            className="min-h-[48px] px-5 py-3 bg-white hover:bg-[#FCEBF4] disabled:opacity-60 border border-[#EBC7DB] text-[#6D0B42] text-sm font-medium rounded-xl transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
          >
            {o.skipOptionalBtn}
          </button>
        </div>
      </section>
    </div>
  );
}
