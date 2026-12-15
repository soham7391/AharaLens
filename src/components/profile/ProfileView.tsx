import { useLessonVoice } from '../../utils/useLessonVoice';
import { IndianVoiceButton } from '../common/IndianVoiceButton';
import { refreshVoices } from '../../utils/useLessonVoice';
import { voiceKey, voiceLocale, voiceQuality } from '../../utils/indianVoice';
import { useEffect, useState } from 'react';
import { Check, Info, Loader2, LogOut, Plus, Save, Trash2, UserCheck, X } from 'lucide-react';
import { ReportIssueView } from '../report/ReportIssueView';
import { PrakritiAssessment } from './PrakritiAssessment';
import {
  AGE_BAND_OPTIONS,
  ALLERGY_OPTIONS,
  CITY_QUICK_PICKS,
  DIETARY_OPTIONS,
  PRAKRITI_OPTIONS,
} from '../../data/profileOptions';
import type { AppStrings } from '../../i18n/translations';
import type {
  AgeBand,
  Language,
  PrakritiSelfReported,
  UserProfile,
} from '../../types/ayurveda';

interface ProfileViewProps {
  temporary?: boolean;
  profile: UserProfile;
  language: Language;
  strings: AppStrings;
  onSaveProfile: (
    next: Partial<UserProfile> & { displayName: string; preferredLanguage: Language }
  ) => Promise<void>;
  onSignOut: () => Promise<void>;
  onDeleteAccountData: () => Promise<void>;
}

export function ProfileView({
  temporary = false,
  profile,
  language,
  strings,
  onSaveProfile,
  onSignOut,
  onDeleteAccountData,
}: ProfileViewProps) {
  const isHi = language === 'hi';

  const [displayName, setDisplayName] = useState(profile.displayName);
  const [voiceLanguage, setVoiceLanguage] = useState<Language>(language);
  const voices = { en: useLessonVoice('en'), hi: useLessonVoice('hi'), mr: useLessonVoice('mr') };
  const languages = ['en', 'hi', 'mr'] as const;
  const names = { en: 'English', hi: 'हिन्दी', mr: 'मराठी' };
  const { selectedVoice, voiceId, rate, setRate } = voices[voiceLanguage];
  const unavailable = language === 'mr' ? 'आवाज उपलब्ध नाही' : isHi ? 'आवाज़ उपलब्ध नहीं है' : 'No voice available';
  useEffect(() => setVoiceLanguage(language), [language]);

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
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setDisplayName(profile.displayName);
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
    setErrorMsg(null);
    setSavedNotice(false);
    const trimmedName = displayName.trim();
    if (!trimmedName) {
      setErrorMsg(strings.profile.displayNameRequired);
      return;
    }

    setSaving(true);
    try {
      await onSaveProfile({
        displayName: trimmedName,
        preferredLanguage: language,
        declaredAllergies,
        customAllergies,
        dietaryPreferences,
        ageBand,
        cityRegion: cityRegion.trim() || 'Mumbai, Maharashtra, India',
        previouslyAssessedPrakriti: prakriti,
      });
      setSavedNotice(true);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteConfirmed = async () => {
    setDeleting(true);
    setErrorMsg(null);
    try {
      await onDeleteAccountData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to delete stored data.');
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header + Account Bar */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-2">
          <h1 className="font-display text-2xl md:text-3xl font-semibold text-[#1F1219]">
            {strings.profile.title}
          </h1>
          <p className="text-sm md:text-[15px] text-[#4A3542] leading-relaxed">
            {temporary ? 'Use fictional details. Settings apply to new scans until you refresh or leave this page.' : strings.profile.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() => void onSignOut()}
          className="min-h-[42px] px-4 py-2 bg-white hover:bg-[#FFF1F2] border border-[#EBC7DB] hover:border-[#E8B4BF] text-[#6D0B42] hover:text-[#881337] text-xs font-semibold rounded-xl inline-flex items-center gap-2 transition-all duration-200 hover:scale-[1.02] self-start shrink-0 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>{temporary ? 'End preview' : strings.profile.signOutBtn}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          {/* 0. Identity & Language */}
      <section className="bg-gradient-to-br from-white via-[#FFFBFD] to-[#FCEBF4]/65 rounded-2xl border border-[#EBC7DB] p-5 md:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#F2DFEA]">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#1F1219]">
            <UserCheck className="w-4 h-4 text-[#830E50]" />
            <span>{strings.profile.basicsTitle}</span>
          </div>
          {profile.email && (
            <span className="text-xs font-mono-tabular text-[#634B59]">
              {strings.profile.accountEmailLabel}: {profile.email}
            </span>
          )}
        </div>

        <div className="w-full">
          <div className="space-y-1.5">
            <label htmlFor="profile-display-name" className="block text-xs font-semibold text-[#1F1219]">
              {strings.profile.displayNameTitle}
            </label>
            <input
              id="profile-display-name"
              type="text"
              maxLength={100}
              value={displayName}
              onChange={(e) => {
                setSavedNotice(false);
                setErrorMsg(null);
                setDisplayName(e.target.value);
              }}
              placeholder={strings.profile.displayNamePlaceholder}
              className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-white border border-[#DFC9D7] rounded-xl focus:outline-2 focus:outline-[#A21464]"
            />
          </div>
        </div>
      </section>

      {/* 1. Declared Food Allergies */}
      <section className="bg-gradient-to-br from-white via-[#FFFBFD] to-[#FCEBF4]/65 rounded-2xl border border-[#EBC7DB] p-5 md:p-6 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-[#1F1219]">{strings.profile.allergiesTitle}</h2>
          <p className="text-xs text-[#634B59] mt-0.5">{strings.profile.allergiesHint}</p>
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
                className={`min-h-[44px] px-3 py-2 text-xs font-medium rounded-xl border text-left flex items-center justify-between gap-2 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] cursor-pointer ${
                  active
                    ? 'bg-[#FFF1F2] border-[#BE123C] text-[#881337]'
                    : 'bg-gradient-to-br from-[#FAF5F8] to-white border-[#EBC7DB] text-[#33202B] hover:border-[#A21464]/50'
                }`}
              >
                <span className="truncate">{opt[language]}</span>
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
              className="flex-1 min-h-[44px] px-3.5 py-2 text-sm bg-white border border-[#DFC9D7] rounded-xl focus:outline-2 focus:outline-[#A21464]"
            />
            <button
              type="button"
              onClick={handleAddCustomAllergy}
              className="min-h-[44px] px-4 py-2 bg-gradient-to-r from-[#FCEBF4] to-white hover:from-[#F7D7EA] hover:to-[#FCEBF4] border border-[#EBC7DB] text-[#6D0B42] text-sm font-medium rounded-xl inline-flex items-center gap-1.5 transition-all duration-200 hover:scale-[1.03] active:scale-[0.97] whitespace-nowrap cursor-pointer"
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
                  className="min-h-[36px] px-3 py-1.5 text-xs font-medium bg-[#FFF1F2] border border-[#E8B4BF] text-[#881337] rounded-lg inline-flex items-center gap-1.5 transition-all duration-200 hover:scale-[1.03] active:scale-[0.97] cursor-pointer"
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
      <section className="bg-gradient-to-br from-white via-[#FFFBFD] to-[#FCEBF4]/65 rounded-2xl border border-[#EBC7DB] p-5 md:p-6 space-y-4">
        <h2 className="text-base font-semibold text-[#1F1219]">{strings.profile.dietaryTitle}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
          {DIETARY_OPTIONS.map((opt) => {
            const active = dietaryPreferences.includes(opt.id);
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => toggleItem(dietaryPreferences, opt.id, setDietaryPreferences)}
                className={`min-h-[44px] px-3.5 py-2 text-xs font-medium rounded-xl border text-left flex items-center justify-between gap-2 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-[#FCEBF4] via-[#F7D7EA] to-white border-[#A21464] text-[#6D0B42] shadow-xs'
                    : 'bg-gradient-to-br from-[#FAF5F8] to-white border-[#EBC7DB] text-[#33202B] hover:border-[#A21464]/50'
                }`}
              >
                <span>{opt[language]}</span>
                {active && <Check className="w-3.5 h-3.5 shrink-0" />}
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. City / Region & Age Band */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="bg-gradient-to-br from-white via-[#FFFBFD] to-[#FCEBF4]/65 rounded-2xl border border-[#EBC7DB] p-5 md:p-6 space-y-3">
          <div>
            <label htmlFor="city-region-input" className="block text-base font-semibold text-[#1F1219]">
              {strings.profile.cityTitle}
            </label>
            <p className="text-xs text-[#634B59] mt-0.5">{temporary ? 'Weather is fixed to Mumbai in this preview.' : strings.profile.cityHint}</p>
          </div>

          <input
            id="city-region-input"
            disabled={temporary}
            type="text"
            value={cityRegion}
            onChange={(e) => {
              setSavedNotice(false);
              setCityRegion(e.target.value);
            }}
            placeholder="e.g., Mumbai, Maharashtra, India"
            className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-white border border-[#DFC9D7] rounded-xl focus:outline-2 focus:outline-[#A21464]"
          />

          <div className="flex flex-wrap gap-1.5 pt-1">
            {!temporary && CITY_QUICK_PICKS.map((city) => (
              <button
                key={city}
                type="button"
                onClick={() => {
                  setSavedNotice(false);
                  setCityRegion(city);
                }}
                className="min-h-[34px] px-2.5 py-1 text-xs text-[#4A3542] hover:text-[#6D0B42] bg-gradient-to-r from-[#FCEBF4]/70 to-white hover:from-[#FCEBF4] hover:to-[#F7D7EA] border border-[#EBC7DB] rounded-lg transition-all duration-200 hover:scale-[1.03] active:scale-[0.97] cursor-pointer"
              >
                {city}
              </button>
            ))}
          </div>
        </section>

        <section className="bg-gradient-to-br from-white via-[#FFFBFD] to-[#FCEBF4]/65 rounded-2xl border border-[#EBC7DB] p-5 md:p-6 space-y-3">
          <h2 className="text-base font-semibold text-[#1F1219]">{strings.profile.ageBandTitle}</h2>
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
                  className={`min-h-[44px] px-3 py-2 text-xs font-medium rounded-xl border text-left transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-[#FCEBF4] via-[#F7D7EA] to-white border-[#A21464] text-[#6D0B42] shadow-xs'
                      : 'bg-gradient-to-br from-[#FAF5F8] to-white border-[#EBC7DB] text-[#33202B] hover:border-[#A21464]/50'
                  }`}
                >
                  {opt[language]}
                </button>
              );
            })}
          </div>
        </section>
      </div>

      <section className="rounded-2xl border border-[#EBC7DB] bg-[#FAF5F8] p-4 text-sm text-[#4A3542] space-y-3">
          <h2 className="font-semibold text-[#6D0B42]">{language === 'mr' ? 'आवाज आणि गती' : isHi ? 'आवाज़ और गति' : 'Voice and speed'}</h2>
          <p className="text-xs">{language === 'mr' ? 'प्रत्येक भाषेसाठी आवाज आणि गती आपोआप जतन होते. वाचनासाठी मुख्यपृष्ठावर निवडलेल्या भाषेचा आवाज वापरला जातो.'
            : isHi ? 'हर भाषा की आवाज़ और गति अपने आप सहेजी जाती है। पढ़ने के लिए होम पर चुनी गई भाषा की आवाज़ इस्तेमाल होती है।'
            : 'Voice and speed are saved for each language on this device. Reading follows the language you choose on Home.'}</p>
          <div className="flex flex-wrap items-end gap-3">
            <label className="grid gap-1 min-w-0 flex-1 text-xs">
              {language === 'mr' ? 'आवाज' : isHi ? 'आवाज़' : 'Voice'}
              <select className="min-w-0 w-full rounded-lg border border-[#EBC7DB] bg-white p-2 text-sm"
                value={voiceLanguage + ':' + voiceId}
                onChange={e => {
                  const value = e.target.value;
                  const code = languages.find(lang => value.startsWith(lang + ':'));
                  if (!code) return;
                  setVoiceLanguage(code);
                  voices[code].setVoiceId(value.slice(code.length + 1));
                }}>
                {languages.map(code => {
                  const group = voices[code];
                  const automatic = language === 'mr' ? 'आपोआप' : isHi ? 'अपने आप' : 'Automatic';
                  return <optgroup key={code} label={names[code]}>
                    <option value={code + ':'} disabled={!group.options.length}>
                      {names[code]} · {group.automatic ? automatic + ' · ' + group.automatic.name : unavailable}
                    </option>
                    {group.options.map(v => <option key={voiceKey(v)} value={code + ':' + voiceKey(v)}>
                      {v.name} · {voiceLocale(v)}{voiceQuality(v) && !/natural|enhanced|premium|neural/i.test(v.name) ? ' · '+voiceQuality(v) : ''} · {v.localService ? (language === 'mr' ? 'स्थानिक' : isHi ? 'डिवाइस' : 'Device') : (language === 'mr' ? 'ऑनलाइन' : isHi ? 'ऑनलाइन' : 'Online')}
                    </option>)}
                  </optgroup>;
                })}
              </select>
            </label>
            <label className="grid gap-1 text-xs">
              {language === 'mr' ? 'गती' : isHi ? 'गति' : 'Speed'}
              <select className="rounded-lg border border-[#EBC7DB] bg-white p-2 text-sm" value={rate} onChange={e => setRate(Number(e.target.value))}>
                {[0.9, 1, 1.1, 1.2].map(r => <option key={r} value={r}>{r}×</option>)}
              </select>
            </label>
          </div>
          {languages.some(code => voices[code].options.some(v => !v.localService)) && <p className="text-xs">{language === 'mr' ? 'ही निवड संपूर्ण अ‍ॅपसाठी आहे. ऑनलाइन आवाजासाठी मजकूर सेवेकडे जातो. वैयक्तिक निकाल वाचण्यापूर्वी परवानगी घेतली जाते.' : isHi
            ? 'यह पसंद पूरे ऐप पर लागू है। ऑनलाइन आवाज़ पाठ को आवाज़ सेवा के पास भेजती है। निजी नतीजों के लिए पहले अनुमति माँगी जाएगी।'
            : 'Voice and speed apply across the app. Online voices send text to the speech provider. We ask before reading personal results online.'}</p>}
          <div className="flex flex-wrap gap-2 items-center">
            <IndianVoiceButton conceptId="rasa" selectedVoice={selectedVoice} rate={rate} language={voiceLanguage} preview />
            <button type="button" className="min-h-11 px-2 text-xs font-semibold text-[#830E50] underline" onClick={refreshVoices}>
              {language==='mr'?'आवाज पुन्हा शोधा':isHi?'आवाज़ें फिर खोजें':'Refresh voices'}
            </button>
          </div>
          <p className="text-xs" role="status">{languages.map(code=>names[code]+' ('+voices[code].options.length+')').join(' · ')}</p>
          <p className="text-xs">{language==='mr'?'ब्राउझरने उपलब्ध केलेले आवाज येथे दिसतात. Mac वर Accessibility मधून आवाज डाउनलोड करून पुन्हा शोधा.':
            isHi?'यहाँ ब्राउज़र में उपलब्ध आवाज़ें दिखाई देती हैं। Mac पर Accessibility में आवाज़ डाउनलोड करके फिर खोजें।':
            'Only voices available to this browser appear here. On Mac, download voices under System Settings → Accessibility → Read & Speak → System voice, then refresh voices.'}</p>
        </section>

      {/* 4. Previously Assessed Prakriti (Optional, Non-Diagnostic) */}
      {ageBand !== 'under_18' && <PrakritiAssessment language={language} />}
      <section className="bg-gradient-to-br from-white via-[#FFFBFD] to-[#FCEBF4]/65 rounded-2xl border border-[#EBC7DB] p-5 md:p-6 space-y-4">
        <div className="space-y-1.5">
          <h2 className="text-base font-semibold text-[#1F1219]">{strings.profile.prakritiTitle}</h2>
          <div className="flex items-start gap-2 text-xs text-[#4A3542] bg-gradient-to-r from-[#FDF2F8] to-white p-3 rounded-xl border border-[#EBC7DB]">
            <Info className="w-4 h-4 text-[#830E50] shrink-0 mt-0.5" />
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
                className={`min-h-[44px] px-3 py-2 text-xs font-medium rounded-xl border text-left transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-[#FCEBF4] via-[#F7D7EA] to-white border-[#A21464] text-[#6D0B42] shadow-xs'
                    : 'bg-gradient-to-br from-[#FAF5F8] to-white border-[#EBC7DB] text-[#33202B] hover:border-[#A21464]/50'
                }`}
              >
                {opt[language]}
              </button>
            );
          })}
        </div>
      </section>

      {/* Save Profile Bar */}
      <div className="space-y-2">
        {errorMsg && (
          <p role="alert" className="text-xs md:text-sm font-medium text-[#881337]">
            {errorMsg}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSave()}
            className="min-h-[48px] px-6 py-3 bg-gradient-to-r from-[#6D0B42] via-[#830E50] to-[#A21464] hover:from-[#570834] hover:via-[#6D0B42] hover:to-[#8C1056] disabled:opacity-60 text-white text-sm font-semibold rounded-xl shadow-sm shadow-[#830E50]/25 inline-flex items-center gap-2 transition-all duration-200 hover:scale-[1.03] active:scale-[0.98] disabled:hover:scale-100 cursor-pointer"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>{strings.profile.saveBtn}</span>
          </button>

          {savedNotice && (
            <span role="status" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#830E50]">
              <Check className="w-4 h-4" />
              <span>{temporary ? 'Saved for this session' : strings.profile.savedBanner}</span>
            </span>
          )}
        </div>
      </div>

      {/* 5. Data & Deletion Request */}
      {!temporary && <section className="bg-[#FFF9FC] rounded-2xl border border-[#E8B4BF] p-5 md:p-6 space-y-3">
        <h2 className="text-base font-semibold text-[#881337]">{strings.profile.dangerZoneTitle}</h2>
        <p className="text-xs md:text-sm text-[#4A3542] leading-relaxed">
          {strings.profile.dangerZoneBody}
        </p>

        {!confirmDeleteOpen ? (
          <button
            type="button"
            onClick={() => setConfirmDeleteOpen(true)}
            className="min-h-[42px] px-4 py-2 bg-white hover:bg-[#FFF1F2] border border-[#E8B4BF] text-[#881337] text-xs font-semibold rounded-xl inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>{strings.profile.deleteDataBtn}</span>
          </button>
        ) : (
          <div className="p-4 rounded-xl bg-[#FFF1F2] border border-[#E8B4BF] space-y-3">
            <p className="text-xs md:text-sm font-medium text-[#881337]">
              {strings.profile.deleteConfirmPrompt}
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleDeleteConfirmed()}
                className="min-h-[40px] px-4 py-2 bg-[#9F1239] hover:bg-[#881337] disabled:opacity-60 text-white text-xs font-semibold rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
              >
                {deleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{deleting ? strings.profile.deletingBtn : strings.profile.deleteConfirmBtn}</span>
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => setConfirmDeleteOpen(false)}
                className="min-h-[40px] px-4 py-2 bg-white border border-[#EBC7DB] text-[#33202B] text-xs font-medium rounded-xl cursor-pointer"
              >
                {strings.profile.deleteCancelBtn}
              </button>
            </div>
          </div>
        )}
      </section>}
        </div>

        <aside className="lg:col-span-5" aria-label={strings.reportIssue.title}>
          <ReportIssueView strings={strings} />
        </aside>
      </div>
    </div>
  );
}
