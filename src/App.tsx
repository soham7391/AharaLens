/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { Loader2 } from 'lucide-react';
import { HomeView } from './components/home/HomeView';
import { LandingView } from './components/landing/LandingView';
import { AppShell } from './components/layout/AppShell';
import { LearnView } from './components/learn/LearnView';
import { Ahara } from './assistant/Ahara';
import { OnboardingView } from './components/onboarding/OnboardingView';
import { ProfileView } from './components/profile/ProfileView';
import { ResultsView } from './components/results/ResultsView';
import { ScanView } from './components/scan/ScanView';
import { auth, googleProvider } from './firebase';
import { getStrings } from './i18n/translations';
import { api } from './services/api';
import {
  createOnboardingUserProfile,
  deleteAllUserStoredData,
  deleteUserScanById,
  fetchUserProfileDoc,
  fetchUserScanById,
  listUserRecentScans,
  saveUserScanToFirestore,
  updateUserProfileDoc,
  type OnboardingProfileInput,
} from './services/userFirestoreService';
import type {
  AyurvedicConcept,
  Language,
  NavSection,
  RecentScanSummary,
  SampleProductPreset,
  ScanAnalysisReport,
  SeasonalContext,
  UserProfile,
} from './types/ayurveda';

function mapFirebaseAuthError(error: unknown, lang: Language): string {
  const isHi = lang === 'hi';
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code || '')
      : '';

  switch (code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return lang === 'mr' ? 'साइन इन विंडो बंद झाली.' : isHi
        ? 'Google साइन-इन विंडो पूरी होने से पहले बंद कर दी गई। जब चाहें पुनः प्रयास करें।'
        : 'Google sign-in popup was closed before completion. Please try again when ready.';
    case 'auth/popup-blocked':
      return lang === 'mr' ? 'ब्राउझरने साइन इन विंडो रोखली.' : isHi
        ? 'ब्राउज़र ने साइन-इन पॉपअप को रोक दिया। कृपया इस साइट के लिए पॉपअप की अनुमति दें।'
        : 'Your browser blocked the sign-in popup. Please allow popups for this site and retry.';
    case 'auth/unauthorized-domain':
      return lang === 'mr' ? 'या डोमेनला साइन इनची परवानगी नाही.' : isHi
        ? 'यह डोमेन अभी Firebase Authentication में अधिकृत नहीं है। कृपया प्रोजेक्ट के अधिकृत डोमेन जाँचें।'
        : 'This domain is not yet listed under Firebase Authentication authorized domains.';
    case 'auth/network-request-failed':
      return lang === 'mr' ? 'नेटवर्क तपासा.' : isHi
        ? 'नेटवर्क त्रुटि के कारण साइन-इन नहीं हो सका। इंटरनेट कनेक्शन जाँचें।'
        : 'Network error during Google sign-in. Please check your connection and try again.';
    case 'auth/operation-not-allowed':
      return lang === 'mr' ? 'Google साइन इन उपलब्ध नाही.' : isHi
        ? 'इस Firebase प्रोजेक्ट में Google साइन-इन प्रदाता सक्षम नहीं है।'
        : 'Google sign-in provider is not enabled in the Firebase Authentication console.';
    default:
      return error instanceof Error
        ? error.message
        : lang === 'mr' ? 'साइन इन करता आलं नाही.' : isHi
        ? 'Google साइन-इन पूरा नहीं हो सका। कृपया पुनः प्रयास करें।'
        : 'Unable to complete Google sign-in. Please try again.';
  }
}

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('home');
  const [language, setLanguage] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('dravya_language');
      return saved === 'mr' || saved === 'hi' ? saved : 'en';
    } catch {
      return 'en';
    }
  });

  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [profileLoading, setProfileLoading] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);

  const [recentScans, setRecentScans] = useState<RecentScanSummary[]>([]);
  const [seasonalContext, setSeasonalContext] = useState<SeasonalContext | null>(null);
  const [samples, setSamples] = useState<SampleProductPreset[]>([]);
  const [concepts, setConcepts] = useState<AyurvedicConcept[]>([]);
  const [activeReport, setActiveReport] = useState<ScanAnalysisReport | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const authSyncSeqRef = useRef(0);
  const strings = getStrings(language);
  const isGuest = !firebaseUser;

  useEffect(() => {
    document.documentElement.lang = language;
    document.title =
      language === 'mr' ? 'AharaLens – आहार आणि आयुर्वेद' : language === 'hi'
        ? 'AharaLens – आयुर्वेदिक आहार सामग्री बोध'
        : 'AharaLens – Ayurvedic Food Ingredient Intelligence';
    try {
      localStorage.setItem('dravya_language', language);
    } catch {
      // Ignore storage failures
    }
  }, [language]);

  const [chatConfigured, setChatConfigured] = useState(false);
  const loadPublicData = useCallback(async () => {
    try {
      setLoadError(null);
      const [capabilities, samplesRes, conceptsRes, defaultWx] = await Promise.all([
        api.getCapabilities(),
        api.getSamples(),
        api.getConcepts(),
        api.getWeather('Mumbai, Maharashtra, India'),
      ]);
      setChatConfigured(!!capabilities.chatConfigured);
      setSamples(samplesRes.samples);
      setConcepts(conceptsRes.concepts);
      setSeasonalContext((prev) => prev ?? defaultWx);
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : 'Unable to reach the AharaLens backend service.'
      );
    }
  }, []);

  useEffect(() => {
    void loadPublicData();
  }, [loadPublicData]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      const seq = ++authSyncSeqRef.current;

      if (!user) {
        setFirebaseUser(null);
        setProfile(null);
        setNeedsOnboarding(false);
        setProfileLoading(false);
        setRecentScans([]);
        setActiveReport(null);
        setActiveSection((prev) => (prev === 'profile' ? 'home' : prev));
        setAuthReady(true);
        try {
          const defaultWx = await api.getWeather('Mumbai, Maharashtra, India');
          if (authSyncSeqRef.current === seq) {
            setSeasonalContext(defaultWx);
          }
        } catch {
          // Non-blocking weather refresh
        }
        return;
      }

      setFirebaseUser(user);
      setAuthError(null);
      setLoadError(null);
      setProfileLoading(true);
      setAuthReady(true);

      try {
        const loadedProfile = await fetchUserProfileDoc(user.uid);
        if (authSyncSeqRef.current !== seq) return;

        if (!loadedProfile || !loadedProfile.onboardingCompleted) {
          setProfile(loadedProfile);
          setNeedsOnboarding(true);
          setRecentScans([]);
          setProfileLoading(false);
          return;
        }

        setProfile(loadedProfile);
        setNeedsOnboarding(false);
        setLanguage(loadedProfile.preferredLanguage);

        const [scans, wx] = await Promise.all([
          listUserRecentScans(user.uid),
          api.getWeather(loadedProfile.cityRegion).catch(() => null),
        ]);
        if (authSyncSeqRef.current !== seq) return;

        setRecentScans(scans);
        if (wx) setSeasonalContext(wx);
      } catch (err) {
        if (authSyncSeqRef.current !== seq) return;
        setLoadError(
          err instanceof Error
            ? err.message
            : 'Unable to load your profile from Cloud Firestore.'
        );
      } finally {
        if (authSyncSeqRef.current === seq) {
          setProfileLoading(false);
        }
      }
    });

    return () => unsubscribe();
  }, []);

  const handleNavigate = (section: NavSection) => {
    if (isGuest && section === 'profile') {
      setActiveSection('home');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSignInWithGoogle = async () => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(mapFirebaseAuthError(err, language));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    setAuthError(null);
    setLoadError(null);
    try {
      await signOut(auth);
      setActiveSection('home');
    } catch (err) {
      setAuthError(mapFirebaseAuthError(err, language));
    }
  };

  const handleCompleteOnboarding = async (input: OnboardingProfileInput) => {
    if (!firebaseUser) return;
    const created = await createOnboardingUserProfile(firebaseUser, input);
    setProfile(created);
    setNeedsOnboarding(false);
    setLanguage(created.preferredLanguage);
    setActiveSection('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    const [scans, wx] = await Promise.all([
      listUserRecentScans(firebaseUser.uid).catch(() => []),
      api.getWeather(created.cityRegion).catch(() => null),
    ]);
    setRecentScans(scans);
    if (wx) setSeasonalContext(wx);
  };

  const handleOpenScanReport = async (scanId: string) => {
    if (!firebaseUser) return;
    try {
      const report = await fetchUserScanById(firebaseUser.uid, scanId);
      if (auth.currentUser?.uid !== firebaseUser.uid) return;
      if (!report) {
        setLoadError(
          language === 'mr' ? 'अहवाल सापडला नाही.' : language === 'hi' ? 'चयनित स्कैन रिपोर्ट नहीं मिली।' : 'Selected scan report was not found.'
        );
        return;
      }
      setActiveReport(report);
      handleNavigate('results');
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Could not open scan report.');
    }
  };

  const handleDeleteScan = async (scanId: string) => {
    if (!firebaseUser) return;
    try {
      await deleteUserScanById(firebaseUser.uid, scanId);
      setRecentScans((prev) => prev.filter((s) => s.id !== scanId));
      if (activeReport?.id === scanId) {
        setActiveReport(null);
      }
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Could not delete scan.');
    }
  };

  const handleAnalysisComplete = async (report: ScanAnalysisReport) => {
    setActiveReport(report);
    handleNavigate('results');
    if (!firebaseUser) return;
    try {
      await saveUserScanToFirestore(firebaseUser.uid, report);
      const scans = await listUserRecentScans(firebaseUser.uid);
      setRecentScans(scans);
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : 'Report generated, but saving to Firestore failed.'
      );
    }
  };

  const handleGuestDemoReport = (report: ScanAnalysisReport) => {
    setActiveReport(report);
    handleNavigate('results');
  };

  const handleTryGuestSampleDemo = async (sampleId?: string) => {
    if (!sampleId) {
      handleNavigate('scan');
      return;
    }
    try {
      setLoadError(null);
      const report = await api.getGuestSampleDemo(sampleId, language);
      handleGuestDemoReport(report);
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : 'Unable to run sample demonstration.'
      );
    }
  };

  const handleSaveProfile = async (
    next: Partial<UserProfile> & { displayName: string; preferredLanguage: Language }
  ) => {
    if (!firebaseUser) return;
    const prevCity = profile?.cityRegion;
    const updated = await updateUserProfileDoc(firebaseUser, next);
    setProfile(updated);
    setLanguage(updated.preferredLanguage);
    if (updated.cityRegion && updated.cityRegion !== prevCity) {
      try {
        const wx = await api.getWeather(updated.cityRegion);
        setSeasonalContext(wx);
      } catch {
        // Non-blocking weather refresh
      }
    }
  };

  const handleDeleteAccountData = async () => {
    if (!firebaseUser) return;
    await deleteAllUserStoredData(firebaseUser.uid);
    await signOut(auth);
    setProfile(null);
    setRecentScans([]);
    setActiveReport(null);
    setNeedsOnboarding(false);
    setActiveSection('home');
  };

  const handleLanguageChange = (nextLang: Language) => {
    setLanguage(nextLang);
  };

  if (!authReady || (firebaseUser && profileLoading)) {
    return (
      <AppShell
        activeSection={activeSection}
        onNavigate={handleNavigate}
        strings={strings}
        isGuest={isGuest}
        hideNavForOnboarding={true}
      >
        <div className="min-h-[55vh] flex flex-col items-center justify-center gap-3 text-center">
          <Loader2 className="w-7 h-7 animate-spin text-[#830E50]" />
          <p className="text-sm font-medium text-[#4A3542]">
            {language === 'mr' ? 'थोडं थांबा…' : language === 'hi'
              ? 'AharaLens सत्र और प्रोफ़ाइल लोड हो रही है...'
              : 'Loading your AharaLens session...'}
          </p>
        </div>
      </AppShell>
    );
  }

  if (firebaseUser && needsOnboarding) {
    return (
      <AppShell
        activeSection="home"
        onNavigate={handleNavigate}
        strings={strings}
        isGuest={false}
        hideNavForOnboarding={true}
        onSignOutClick={() => void handleSignOut()}
      >
        <OnboardingView
          initialDisplayName={firebaseUser.displayName ?? ''}
          email={firebaseUser.email ?? ''}
          language={language}
          onLanguageChange={handleLanguageChange}
          onComplete={handleCompleteOnboarding}
          onSignOut={handleSignOut}
          strings={strings}
        />
      </AppShell>
    );
  }

  return (
    <AppShell
      activeSection={activeSection}
      onNavigate={handleNavigate}
      strings={strings}
      isGuest={isGuest}
      onSignInClick={() => void handleSignInWithGoogle()}
      onSignOutClick={!isGuest ? () => void handleSignOut() : undefined}
    >
      {loadError && (
        <div
          role="alert"
          className="mb-6 p-4 rounded-xl bg-[#FFF1F2] border border-[#E8B4BF] text-xs font-medium text-[#881337] flex items-center justify-between gap-4"
        >
          <span>{loadError}</span>
          <button
            type="button"
            onClick={() => void loadPublicData()}
            className="underline font-semibold whitespace-nowrap cursor-pointer"
          >
            {language === 'mr' ? 'पुन्हा प्रयत्न करा' : language === 'hi' ? 'पुनः प्रयास करें' : 'Retry'}
          </button>
        </div>
      )}

      {authError && !isGuest && (
        <div
          role="alert"
          className="mb-6 p-4 rounded-xl bg-[#FFF1F2] border border-[#E8B4BF] text-xs font-medium text-[#881337]"
        >
          {authError}
        </div>
      )}

      <Ahara seasonalContext={seasonalContext} chatConfigured={chatConfigured} key={JSON.stringify([firebaseUser?.uid, language, activeReport?.id, profile?.updatedAt])}
        section={activeSection} language={language} report={activeReport} recent={recentScans}
        profile={profile} concepts={concepts} openReport={handleOpenScanReport} navigate={handleNavigate}/>

      {activeSection === 'home' &&
        (isGuest ? (
          <LandingView
            language={language}
            onLanguageChange={handleLanguageChange}
            onSignInWithGoogle={() => void handleSignInWithGoogle()}
            onExploreLearnGuest={() => handleNavigate('learn')}
            onTrySampleDemo={(sampleId) => void handleTryGuestSampleDemo(sampleId)}
            samples={samples}
            seasonalContext={seasonalContext}
            authLoading={authLoading}
            authError={authError}
            strings={strings}
          />
        ) : (
          <HomeView
            uid={firebaseUser?.uid}
            language={language}
            displayName={profile?.displayName}
            preferredLanguage={profile?.preferredLanguage ?? language}
            onLanguageChange={handleLanguageChange}
            onNavigate={handleNavigate}
            onOpenScanReport={handleOpenScanReport}
            onDeleteScan={handleDeleteScan}
            recentScans={recentScans}
            seasonalContext={seasonalContext}
            strings={strings}
          />
        ))}

      {activeSection === 'scan' && (
        <ScanView
          language={language}
          samples={samples}
          strings={strings}
          isGuest={isGuest}
          profile={profile}
          onSignInRequest={() => void handleSignInWithGoogle()}
          onGuestDemoReport={handleGuestDemoReport}
          onAnalysisComplete={handleAnalysisComplete}
        />
      )}

      {activeSection === 'results' && (
        <ResultsView
          report={activeReport}
          language={language}
          strings={strings}
          isGuest={isGuest}
          onSignInRequest={() => void handleSignInWithGoogle()}
          onNavigate={handleNavigate}
        />
      )}

      {activeSection === 'learn' && (
        <LearnView concepts={concepts} language={language} strings={strings} />
      )}

      {activeSection === 'profile' &&
        (profile ? (
          <ProfileView
            profile={profile}
            language={language}
            strings={strings}
            onSaveProfile={handleSaveProfile}
            onSignOut={handleSignOut}
            onDeleteAccountData={handleDeleteAccountData}
          />
        ) : (
          <LandingView
            language={language}
            onLanguageChange={handleLanguageChange}
            onSignInWithGoogle={() => void handleSignInWithGoogle()}
            onExploreLearnGuest={() => handleNavigate('learn')}
            onTrySampleDemo={(sampleId) => void handleTryGuestSampleDemo(sampleId)}
            samples={samples}
            seasonalContext={seasonalContext}
            authLoading={authLoading}
            authError={authError}
            strings={strings}
          />
        ))}
    </AppShell>
  );
}
