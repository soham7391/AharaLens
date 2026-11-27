import { useEffect, useState } from 'react';
import { Check, Info, Plus, Save, X } from 'lucide-react';
import type { AppStrings } from '../../i18n/translations';
import type {
  AgeBand,
  Language,
  PrakritiSelfReported,
  UserProfile,
} from '../../types/ayurveda';

interface ProfileViewProps {
  profile: UserProfile;
  language: Language;
  strings: AppStrings;
  onSaveProfile: (next: Partial<UserProfile>) => Promise<void>;
}

const ALLERGY_OPTIONS = [
  { id: 'dairy', en: 'Dairy / Milk', hi: 'डेयरी / दूध' },
  { id: 'gluten', en: 'Gluten / Wheat / Barley', hi: 'ग्लूटेन / गेहूँ / जौ' },
  { id: 'peanuts', en: 'Peanuts', hi: 'मूंगफली' },
  { id: 'tree_nuts', en: 'Tree Nuts', hi: 'ट्री नट्स (बादाम आदि)' },
  { id: 'soy', en: 'Soy', hi: 'सोया' },
  { id: 'egg', en: 'Egg', hi: 'अंडा' },
  { id: 'fish', en: 'Fish', hi: 'मछली' },
  { id: 'shellfish', en: 'Shellfish', hi: 'शेलफिश' },
  { id: 'sesame', en: 'Sesame', hi: 'तिल' },
  { id: 'mustard', en: 'Mustard', hi: 'सरसों / राई' },
  { id: 'sulfites', en: 'Sulfites', hi: 'सल्फाइट्स' },
];

const DIETARY_OPTIONS = [
  { id: 'vegetarian', en: 'Vegetarian', hi: 'शाकाहारी' },
  { id: 'vegan', en: 'Vegan', hi: 'वीगन (पूर्ण पादप-आधारित)' },
  { id: 'jain', en: 'Jain Dietary Practice', hi: 'जैन आहार' },
  { id: 'no_added_sugar', en: 'Avoid Added Sugar', hi: 'अतिरिक्त चीनी से बचें' },
  { id: 'low_sodium', en: 'Mindful of Sodium / Salt', hi: 'कम नमक / सोडियम' },
  { id: 'caffeine_free', en: 'Caffeine-Free', hi: 'कैफीन-मुक्त' },
];

const AGE_BAND_OPTIONS: Array<{ id: AgeBand; en: string; hi: string }> = [
  { id: 'prefer_not_to_say', en: 'Prefer not to say', hi: 'बताना नहीं चाहते' },
  { id: 'under_18', en: 'Under 18 (Minor)', hi: '18 वर्ष से कम' },
  { id: '18_30', en: '18–30 years', hi: '18–30 वर्ष' },
  { id: '31_45', en: '31–45 years', hi: '31–45 वर्ष' },
  { id: '46_60', en: '46–60 years', hi: '46–60 वर्ष' },
  { id: '60_plus', en: '60+ years', hi: '60+ वर्ष' },
];

const PRAKRITI_OPTIONS: Array<{ id: PrakritiSelfReported; en: string; hi: string }> = [
  { id: 'unknown', en: 'Not assessed / Unknown', hi: 'आकलित नहीं / अज्ञात' },
  { id: 'vata', en: 'Vata', hi: 'वात' },
  { id: 'pitta', en: 'Pitta', hi: 'पित्त' },
  { id: 'kapha', en: 'Kapha', hi: 'कफ' },
  { id: 'vata_pitta', en: 'Vata-Pitta', hi: 'वात-पित्त' },
  { id: 'pitta_kapha', en: 'Pitta-Kapha', hi: 'पित्त-कफ' },
  { id: 'vata_kapha', en: 'Vata-Kapha', hi: 'वात-कफ' },
  { id: 'tridoshic', en: 'Tridoshic', hi: 'त्रिदोषज' },
];

const CITY_QUICK_PICKS = [
  'Mumbai, Maharashtra, India',
  'Delhi, India',
  'Bengaluru, India',
  'Pune, India',
  'Jaipur, India',
];

export function ProfileView({
  profile,
  language,
  strings,
  onSaveProfile,
}: ProfileViewProps) {
  const isHi = language === 'hi';

  const [declaredAllergies, setDeclaredAllergies] = useState<string[]>(profile.declaredAllergies);
  const [customAllergies, setCustomAllergies] = useState<string[]>(profile.customAllergies);
  const [customAllergyInput, setCustomAllergyInput] = useState('');
  const [dietaryPreferences, setDietaryPreferences] = useState<string[]>(profile.dietaryPreferences);
  const [ageBand, setAgeBand] = useState<AgeBand>(profile.ageBand);
  const [cityRegion, setCityRegion] = useState(profile.cityRegion);
  const [prakriti, setPrakriti] = useState<PrakritiSelfReported>(
    profile.previouslyAssessedPrakriti
  );
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setDeclaredAllergies(profile.declaredAllergies);
    setCustomAllergies(profile.customAllergies);
    setDietaryPreferences(profile.dietaryPreferences);
    setAgeBand(profile.ageBand);
    setCityRegion(profile.cityRegion);
    setPrakriti(profile.previouslyAssessedPrakriti);
  }, [profile]);

  const toggleItem = (list: string[], id: string, setter: (next: string[]) => void) => {
    setSavedNotice(false);
    if (list.includes(id)) {
      setter(list.filter((item) => item !== id));
    } else {
      setter([...list, id]);
    }
  };

  const handleAddCustomAllergy = () => {
    const trimmed = customAllergyInput.trim();
    if (!trimmed) return;
    setSavedNotice(false);
    if (!customAllergies.some((a) => a.toLowerCase() === trimmed.toLowerCase())) {
      setCustomAllergies([...customAllergies, trimmed]);
    }
    setCustomAllergyInput('');
  };

  const handleSave = async () => {
    setSaving(true);
    setSavedNotice(false);
    try {
      await onSaveProfile({
        declaredAllergies,
        customAllergies,
        dietaryPreferences,
        ageBand,
        cityRegion: cityRegion.trim() || 'Mumbai, Maharashtra, India',
        previouslyAssessedPrakriti: prakriti,
      });
      setSavedNotice(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="space-y-2">
        <h1 className="font-display text-2xl md:text-3xl font-semibold text-[#1C261F]">
          {strings.profile.title}
        </h1>
        <p className="text-sm md:text-[15px] text-[#4A584E] leading-relaxed">
          {strings.profile.subtitle}
        </p>
      </div>

      {/* 1. Declared Food Allergies */}
      <section className="bg-white rounded-2xl border border-[#E2DFD5] p-5 md:p-6 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-[#1C261F]">{strings.profile.allergiesTitle}</h2>
          <p className="text-xs text-[#526056] mt-0.5">{strings.profile.allergiesHint}</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {ALLERGY_OPTIONS.map((opt) => {
            const active = declaredAllergies.includes(opt.id);
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => toggleItem(declaredAllergies, opt.id, setDeclaredAllergies)}
                className={`min-h-[44px] px-3 py-2 text-xs font-medium rounded-xl border text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#FDF4F0] border-[#C96B4B] text-[#7A271A]'
                    : 'bg-[#FAF9F5] border-[#E2DFD5] text-[#334237] hover:border-[#C2BDB0]'
                }`}
              >
                <span className="truncate">{isHi ? opt.hi : opt.en}</span>
                {active && <Check className="w-3.5 h-3.5 shrink-0" />}
              </button>
            );
          })}
        </div>

        {/* Custom Allergies */}
        <div className="pt-2 space-y-2.5">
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
              className="flex-1 min-h-[44px] px-3.5 py-2 text-sm bg-white border border-[#D8D4C8] rounded-xl focus:outline-2 focus:outline-[#265338]"
            />
            <button
              type="button"
              onClick={handleAddCustomAllergy}
              className="min-h-[44px] px-4 py-2 bg-[#EFECE3] hover:bg-[#E4E0D3] text-[#1C261F] text-sm font-medium rounded-xl inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{strings.profile.addAllergyBtn}</span>
            </button>
          </div>

          {customAllergies.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {customAllergies.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    setSavedNotice(false);
                    setCustomAllergies(customAllergies.filter((a) => a !== item));
                  }}
                  className="min-h-[36px] px-3 py-1.5 text-xs font-medium bg-[#FDF4F0] border border-[#E7C2B3] text-[#7A271A] rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>{item}</span>
                  <X className="w-3.5 h-3.5" />
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 2. Dietary Preferences */}
      <section className="bg-white rounded-2xl border border-[#E2DFD5] p-5 md:p-6 space-y-4">
        <h2 className="text-base font-semibold text-[#1C261F]">{strings.profile.dietaryTitle}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
          {DIETARY_OPTIONS.map((opt) => {
            const active = dietaryPreferences.includes(opt.id);
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => toggleItem(dietaryPreferences, opt.id, setDietaryPreferences)}
                className={`min-h-[44px] px-3.5 py-2 text-xs font-medium rounded-xl border text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#EEF3EE] border-[#265338] text-[#1C3D29]'
                    : 'bg-[#FAF9F5] border-[#E2DFD5] text-[#334237] hover:border-[#C2BDB0]'
                }`}
              >
                <span>{isHi ? opt.hi : opt.en}</span>
                {active && <Check className="w-3.5 h-3.5 shrink-0" />}
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. City / Region & Age Band */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="bg-white rounded-2xl border border-[#E2DFD5] p-5 md:p-6 space-y-3">
          <div>
            <label htmlFor="city-region-input" className="block text-base font-semibold text-[#1C261F]">
              {strings.profile.cityTitle}
            </label>
            <p className="text-xs text-[#526056] mt-0.5">{strings.profile.cityHint}</p>
          </div>

          <input
            id="city-region-input"
            type="text"
            value={cityRegion}
            onChange={(e) => {
              setSavedNotice(false);
              setCityRegion(e.target.value);
            }}
            placeholder="e.g., Mumbai, Maharashtra, India"
            className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-white border border-[#D8D4C8] rounded-xl focus:outline-2 focus:outline-[#265338]"
          />

          <div className="flex flex-wrap gap-1.5 pt-1">
            {CITY_QUICK_PICKS.map((city) => (
              <button
                key={city}
                type="button"
                onClick={() => {
                  setSavedNotice(false);
                  setCityRegion(city);
                }}
                className="min-h-[34px] px-2.5 py-1 text-xs text-[#4A584E] bg-[#FAF9F5] hover:bg-[#EEF3EE] border border-[#E2DFD5] rounded-lg cursor-pointer"
              >
                {city}
              </button>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-[#E2DFD5] p-5 md:p-6 space-y-3">
          <h2 className="text-base font-semibold text-[#1C261F]">{strings.profile.ageBandTitle}</h2>
          <div className="grid grid-cols-2 gap-2">
            {AGE_BAND_OPTIONS.map((opt) => {
              const active = ageBand === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setSavedNotice(false);
                    setAgeBand(opt.id);
                  }}
                  className={`min-h-[44px] px-3 py-2 text-xs font-medium rounded-xl border text-left transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#EEF3EE] border-[#265338] text-[#1C3D29]'
                      : 'bg-[#FAF9F5] border-[#E2DFD5] text-[#334237] hover:border-[#C2BDB0]'
                  }`}
                >
                  {isHi ? opt.hi : opt.en}
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* 4. Previously Assessed Prakriti (Optional, Non-Diagnostic) */}
      <section className="bg-white rounded-2xl border border-[#E2DFD5] p-5 md:p-6 space-y-4">
        <div className="space-y-1.5">
          <h2 className="text-base font-semibold text-[#1C261F]">{strings.profile.prakritiTitle}</h2>
          <div className="flex items-start gap-2 text-xs text-[#4A584E] bg-[#FAF9F5] p-3 rounded-xl border border-[#ECEAE2]">
            <Info className="w-4 h-4 text-[#265338] shrink-0 mt-0.5" />
            <span>{strings.profile.prakritiNote}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {PRAKRITI_OPTIONS.map((opt) => {
            const active = prakriti === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setSavedNotice(false);
                  setPrakriti(opt.id);
                }}
                className={`min-h-[44px] px-3 py-2 text-xs font-medium rounded-xl border text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#EEF3EE] border-[#265338] text-[#1C3D29]'
                    : 'bg-[#FAF9F5] border-[#E2DFD5] text-[#334237] hover:border-[#C2BDB0]'
                }`}
              >
                {isHi ? opt.hi : opt.en}
              </button>
            );
          })}
        </div>
      </section>

      {/* Save Profile Bar */}
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="button"
          disabled={saving}
          onClick={handleSave}
          className="min-h-[48px] px-6 py-3 bg-[#265338] hover:bg-[#1D402B] disabled:opacity-60 text-white text-sm font-semibold rounded-xl inline-flex items-center gap-2 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>{strings.profile.saveBtn}</span>
        </button>

        {savedNotice && (
          <span role="status" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#265338]">
            <Check className="w-4 h-4" />
            <span>{strings.profile.savedBanner}</span>
          </span>
        )}
      </div>
    </div>
  );
}
