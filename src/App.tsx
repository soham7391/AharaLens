/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { HomeView } from './components/home/HomeView';
import { AppShell } from './components/layout/AppShell';
import { LearnView } from './components/learn/LearnView';
import { ProfileView } from './components/profile/ProfileView';
import { ReportIssueView } from './components/report/ReportIssueView';
import { ResultsView } from './components/results/ResultsView';
import { ScanView } from './components/scan/ScanView';
import { getStrings } from './i18n/translations';
import { api } from './services/api';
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

const DEFAULT_PROFILE: UserProfile = {
  declaredAllergies: [],
  customAllergies: [],
  dietaryPreferences: ['vegetarian'],
  ageBand: 'prefer_not_to_say',
  cityRegion: 'Mumbai, Maharashtra, India',
  previouslyAssessedPrakriti: 'unknown',
  updatedAt: '',
};

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('home');
  const [language, setLanguage] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('dravya_language');
      return saved === 'hi' ? 'hi' : 'en';
    } catch {
      return 'en';
    }
  });

  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [recentScans, setRecentScans] = useState<RecentScanSummary[]>([]);
  const [seasonalContext, setSeasonalContext] = useState<SeasonalContext | null>(null);
  const [samples, setSamples] = useState<SampleProductPreset[]>([]);
  const [concepts, setConcepts] = useState<AyurvedicConcept[]>([]);
  const [activeReport, setActiveReport] = useState<ScanAnalysisReport | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const strings = getStrings(language);

  useEffect(() => {
    document.documentElement.lang = language;
    document.title =
      language === 'hi'
        ? 'AharaLens – आयुर्वेदिक आहार सामग्री बोध'
        : 'AharaLens – Ayurvedic Food Ingredient Intelligence';
    try {
      localStorage.setItem('dravya_language', language);
    } catch {
      // Ignore storage failures
    }
  }, [language]);

  const loadInitialData = useCallback(async () => {
    try {
      setLoadError(null);
      const [, prof, scansRes, samplesRes, conceptsRes] = await Promise.all([
        api.getCapabilities(),
        api.getProfile(),
        api.getRecentScans(),
        api.getSamples(),
        api.getConcepts(),
      ]);
      setProfile(prof);
      setRecentScans(scansRes.scans);
      setSamples(samplesRes.samples);
      setConcepts(conceptsRes.concepts);

      const wx = await api.getWeather(prof.cityRegion);
      setSeasonalContext(wx);
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : 'Unable to reach the AharaLens backend service.'
      );
    }
  }, []);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  const handleNavigate = (section: NavSection) => {
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenScanReport = async (scanId: string) => {
    try {
      const report = await api.getScanById(scanId);
      setActiveReport(report);
      handleNavigate('results');
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Could not open scan report.');
    }
  };

  const handleDeleteScan = async (scanId: string) => {
    try {
      await api.deleteScanById(scanId);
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
    try {
      const scansRes = await api.getRecentScans();
      setRecentScans(scansRes.scans);
    } catch {
      // Non-blocking refresh
    }
  };

  const handleSaveProfile = async (next: Partial<UserProfile>) => {
    const updated = await api.updateProfile(next);
    setProfile(updated);
    try {
      const wx = await api.getWeather(updated.cityRegion);
      setSeasonalContext(wx);
    } catch {
      // Non-blocking weather refresh
    }
  };

  return (
    <AppShell activeSection={activeSection} onNavigate={handleNavigate} strings={strings}>
      {loadError && (
        <div
          role="alert"
          className="mb-6 p-4 rounded-xl bg-[#FFF1F2] border border-[#E8B4BF] text-xs font-medium text-[#881337] flex items-center justify-between gap-4"
        >
          <span>{loadError}</span>
          <button
            type="button"
            onClick={loadInitialData}
            className="underline font-semibold whitespace-nowrap cursor-pointer"
          >
            {language === 'hi' ? 'पुनः प्रयास करें' : 'Retry'}
          </button>
        </div>
      )}

      {activeSection === 'home' && (
        <HomeView
          language={language}
          onLanguageChange={setLanguage}
          onNavigate={handleNavigate}
          onOpenScanReport={handleOpenScanReport}
          onDeleteScan={handleDeleteScan}
          recentScans={recentScans}
          seasonalContext={seasonalContext}
          strings={strings}
        />
      )}

      {activeSection === 'scan' && (
        <ScanView
          language={language}
          samples={samples}
          strings={strings}
          onAnalysisComplete={handleAnalysisComplete}
        />
      )}

      {activeSection === 'results' && (
        <ResultsView
          report={activeReport}
          language={language}
          strings={strings}
          onNavigate={handleNavigate}
        />
      )}

      {activeSection === 'learn' && (
        <LearnView concepts={concepts} language={language} strings={strings} />
      )}

      {activeSection === 'profile' && (
        <ProfileView
          profile={profile}
          language={language}
          strings={strings}
          onSaveProfile={handleSaveProfile}
        />
      )}

      {activeSection === 'report_issue' && (
        <ReportIssueView language={language} strings={strings} />
      )}
    </AppShell>
  );
}
