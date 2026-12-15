import type { UserProfile, ScanAnalysisRequest, ScanAnalysisReport } from '../types/ayurveda';
import { evaluateSafetyAlerts, doesTextConflictWithProfile, isPediatricUser, filterSeasonalTipsForProfile } from '../../server/services/safetyService';
import { buildPersonalizedSuggestions, buildPersonalizationTransparency } from '../../server/services/personalizationService';
import { chooseFoodIdea } from '../../server/services/foodAlternatives';
import { deriveAnalysisSummaryOverview } from '../utils/evidencePassport';

export function applyTestProfile(report: ScanAnalysisReport, data: ScanAnalysisRequest) {
  const profile: UserProfile = {
    displayName:'',email:'',preferredLanguage:data.language,onboardingCompleted:true,
    declaredAllergies:[],customAllergies:[],dietaryPreferences:[],ageBand:'31_45',
    previouslyAssessedPrakriti:'unknown',consentVersion:'preview',updatedAt:'',
    ...data.profileContext,cityRegion:report.seasonalContext.cityRegion,
  };
  const {ingredientInsights,seasonalContext} = report;
  const identified = ingredientInsights.map(i=>i.ingredient);
  for (const insight of ingredientInsights) {
    const keep = insight.verifiedClaims.filter(c=>!doesTextConflictWithProfile(c.claimText+' '+c.claimTextHi,profile));
    const removed = insight.verifiedClaims.length - keep.length;
    if (removed) {
      insight.verifiedClaims = keep;
      insight.withheldClaimsCount += removed;
      insight.withheldCategories = [...(insight.withheldCategories ?? []),'profile'];
    }
  }
  report.pediatricRestricted = isPediatricUser(profile);
  const alerts = report.alerts = evaluateSafetyAlerts(identified,profile);
  const tips = filterSeasonalTipsForProfile(seasonalContext.seasonalConsiderations,seasonalContext.seasonalConsiderationsHi,profile);
  seasonalContext.seasonalConsiderations = tips.en;
  seasonalContext.seasonalConsiderationsHi = tips.hi;
  report.foodIdea = chooseFoodIdea(report.productName,identified,profile);
  report.wellnessSuggestions = buildPersonalizedSuggestions(ingredientInsights,seasonalContext,profile);
  report.personalizationTransparency = buildPersonalizationTransparency(ingredientInsights,seasonalContext,profile,report.wellnessSuggestions,alerts);
  report.analysisSummaryOverview = {...deriveAnalysisSummaryOverview({...data,ingredientInsights,alerts,seasonalContext}),
    analysisMs:report.analysisSummaryOverview?.analysisMs};
  return report;
}
