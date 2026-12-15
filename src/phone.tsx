import {useEffect, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {AppShell} from './components/layout/AppShell';
import {HomeView} from './components/home/HomeView';
import {LearnView} from './components/learn/LearnView';
import {ProfileView} from './components/profile/ProfileView';
import {Ahara} from './assistant/Ahara';
import {ScanView} from './components/scan/ScanView';
import {ResultsView} from './components/results/ResultsView';
import {getStrings} from './i18n/translations';
import {api} from './services/phoneApi';
import {reports} from './services/phoneHistory';
import {AYURVEDIC_CONCEPTS as concepts} from '../server/data/classicalCorpus';
import {calendarContext} from '../server/services/weatherService';
import type {Language, NavSection, SampleProductPreset, ScanAnalysisReport, UserProfile} from './types/ayurveda';
import './index.css';

function PhonePreview() {
  const [language,setLanguage] = useState<Language>('en');
  const [section,setSection] = useState<NavSection>('home');
  const [samples,setSamples] = useState<SampleProductPreset[]>([]);
  const [report,setReport] = useState<ScanAnalysisReport|null>(null);
  const [error,setError] = useState(false);
  const [profile,setProfile] = useState<UserProfile>({
    displayName:'Tester', email:'', preferredLanguage:'en', onboardingCompleted:true,
    declaredAllergies:[], customAllergies:[], dietaryPreferences:[], ageBand:'31_45',
    cityRegion:'Mumbai, Maharashtra, India', previouslyAssessedPrakriti:'unknown',
    consentVersion:'preview', updatedAt:new Date().toISOString(),
  });
  const [history,setHistory] = useState<ScanAnalysisReport[]>([]);
  const recent = history.map(r=>({
    id:r.id, productName:r.productName, createdAt:r.createdAt, runtimeMode:r.runtimeMode,
    ingredientCount:r.confirmedIngredients.length, alertCount:r.alerts.length,
    matchedCount:r.ingredientInsights.filter(i=>i.evidenceStatus!=='no-classical-entry').length,
  }));
  const seasonalContext = history[0]?.seasonalContext ?? calendarContext(profile.cityRegion,new Date().getMonth(),profile);
  const strings = getStrings(language);
  useEffect(()=>{api.getSamples().then(data=>setSamples(data.samples)).catch(()=>setError(true));},[]);
  function navigate(next:NavSection) {
    setSection(next);
    window.scrollTo(0,0);
  }
  function open(id:string) {
    setReport(reports.get(id) ?? null);
    navigate('results');
  }
  function complete(next:ScanAnalysisReport) {
    reports.set(next.id,next);
    setHistory(Array.from(reports.values()).reverse());
    open(next.id);
  }
  function remove(id:string) {
    reports.delete(id);
    setHistory(Array.from(reports.values()).reverse());
    if (report?.id===id) setReport(null);
  }
  async function end() {
    reports.clear();
    location.replace('/');
  }
  const shared = {language,strings,onNavigate:navigate};
  return <AppShell activeSection={section} onNavigate={navigate} strings={strings} isGuest={false}>
    <aside className="rounded-xl bg-[#FAEDF4] text-sm px-4 py-3 mb-5 text-[#72124b]">
      <strong>Private preview</strong> · Use a fictional profile. Refreshing clears your settings and scans.
      {section==='scan' && <p>Submitted label photos go to Gemini. Barcode numbers go to Open Food Facts.</p>}
    </aside>
    {error && <p role="alert">Samples unavailable. Reopen your original invitation.</p>}
    <Ahara key={JSON.stringify([language,report?.id,profile.updatedAt])} seasonalContext={seasonalContext}
      chatConfigured={false} section={section} language={language} report={report} recent={recent}
      profile={profile} concepts={concepts} openReport={open} navigate={navigate}/>
    {section==='home' && <HomeView {...shared} uid="preview" displayName={profile.displayName}
      preferredLanguage={profile.preferredLanguage} onLanguageChange={setLanguage} onOpenScanReport={open}
      onDeleteScan={remove} recentScans={recent} seasonalContext={seasonalContext}/>}
    {section==='scan' && <ScanView {...shared} samples={samples} profile={profile} isGuest={false}
      onSignInRequest={()=>navigate('profile')} onGuestDemoReport={complete} onAnalysisComplete={complete}/>}
    {section==='results' && <ResultsView {...shared} report={report} isGuest={false}/>}
    {section==='learn' && <LearnView language={language} strings={strings} concepts={concepts}/>}
    {section==='profile' && <ProfileView temporary {...shared} profile={profile} onSaveProfile={async patch=>{
      setProfile({...profile,...patch,updatedAt:new Date().toISOString()});
      setLanguage(patch.preferredLanguage);
    }} onSignOut={end} onDeleteAccountData={end}/>}
  </AppShell>;
}
createRoot(document.getElementById('root')!).render(<PhonePreview/>);
