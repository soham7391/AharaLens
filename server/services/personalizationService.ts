import type {
  AyurParamIngredientInsight,
  SeasonalContext,
  UserProfile,
  WellnessSuggestion,
} from '../../src/types/ayurveda.ts';
import { enforceSuggestionSafetyFilter, isPediatricUser } from './safetyService.ts';

export function buildPersonalizedSuggestions(
  insights: AyurParamIngredientInsight[],
  seasonalContext: SeasonalContext,
  profile: UserProfile
): WellnessSuggestion[] {
  // Pediatric safety handling: users below adult age threshold must not receive personalized recommendations
  if (isPediatricUser(profile)) {
    return [];
  }

  const candidates: WellnessSuggestion[] = [];

  const warmingCount = insights.filter((i) =>
    i.propertiesSupported?.virya?.toLowerCase().includes('ushna')
  ).length;
  const coolingCount = insights.filter((i) =>
    i.propertiesSupported?.virya?.toLowerCase().includes('shita')
  ).length;
  const additiveCount = insights.filter(
    (i) => i.ingredient.category === 'modern_additive'
  ).length;
  const hasAddedSugar = insights.some(
    (i) => i.ingredient.dietaryFlags.containsAddedSugar === 'yes'
  );

  // 1. Thermal / Virya balance with local season
  if (
    warmingCount > 0 &&
    seasonalContext.temperatureC !== null &&
    seasonalContext.temperatureC >= 28
  ) {
    candidates.push({
      title: 'Balance warming spices in warm local weather',
      titleHi: 'गर्म स्थानीय मौसम में उष्ण मसालों का संतुलन',
      detail: `Your local temperature in ${seasonalContext.cityRegion} is ${seasonalContext.temperatureC}°C and this product contains ${warmingCount} warming-potency ingredient(s). Consider smaller servings or pairing with naturally hydrating, cooling meals.`,
      detailHi: `${seasonalContext.cityRegion} में तापमान ${seasonalContext.temperatureC}°C है और इस उत्पाद में ${warmingCount} उष्ण वीर्य घटक हैं। कम मात्रा लें या शीतल, ताज़ा भोजन के साथ संतुलित करें।`,
      basis: 'Seasonal & Virya Context',
    });
  } else if (warmingCount > 0) {
    candidates.push({
      title: 'Gentle warming profile for seasonal comfort',
      titleHi: 'मौसमी संतुलन के लिए सौम्य उष्ण गुण',
      detail: `During ${seasonalContext.rituName}, modest amounts of warming culinary spices (${warmingCount} identified) are traditionally paired with warm water or freshly cooked food.`,
      detailHi: `${seasonalContext.rituNameHi} में सीमित मात्रा में उष्ण मसाले गुनगुने पानी या ताज़े पके भोजन के साथ सहज माने जाते हैं।`,
      basis: 'Ritucharya Literacy',
    });
  } else if (coolingCount > 0) {
    candidates.push({
      title: 'Cooling aromatics present',
      titleHi: 'शीतल सुगंधित घटकों की उपस्थिति',
      detail:
        'Cooling-potency aromatics such as cardamom, fennel, or raisins soften sharp flavors; if local weather is cold, enjoy alongside warm foods or drinks.',
      detailHi:
        'इलायची, सौंफ या द्राक्षा जैसे शीत वीर्य घटक तीखेपन को सौम्य बनाते हैं; ठंडे मौसम में इन्हें गुनगुने आहार के साथ लेना उपयुक्त रहता है।',
      basis: 'Dravyaguna Balance',
    });
  }

  // 2. Processing & whole-food awareness
  if (additiveCount > 0 || hasAddedSugar) {
    candidates.push({
      title: 'Packaged food context & Dinacharya timing',
      titleHi: 'पैकेटबंद आहार व दिनचर्या समय',
      detail:
        'When consuming packaged items containing refined sweeteners or modern additives, traditional Dinacharya favors earlier daytime meals when digestive capacity is steadier, rather than late-night snacking.',
      detailHi:
        'रिफाइंड मिठास या आधुनिक योजक वाले पैकेटबंद खाद्य पदार्थ देर रात के बजाय दिन के समय (जब पाचन सक्रिय हो) सीमित मात्रा में लेना दिनचर्या के अनुरूप है।',
      basis: 'Dinacharya & Label Literacy',
    });
  }

  // 3. Optional self-reported Prakriti reflection (strictly non-diagnostic)
  if (profile.previouslyAssessedPrakriti && profile.previouslyAssessedPrakriti !== 'unknown') {
    const prakritiLabel = profile.previouslyAssessedPrakriti.replace('_', '-').toUpperCase();
    candidates.push({
      title: `Self-reported Prakriti reference (${prakritiLabel})`,
      titleHi: `स्व-घोषित प्रकृति संदर्भ (${prakritiLabel})`,
      detail:
        'Because Prakriti is self-reported and never diagnosed by this platform, observe how your own digestion and comfort respond to this product’s warming/cooling and light/heavy qualities.',
      detailHi:
        'यह प्लेटफ़ॉर्म प्रकृति का निदान नहीं करता; अपने पूर्व-आकलित प्रकृति संदर्भ के साथ स्वयं के पाचन व सहजता का अवलोकन करें।',
      basis: 'Self-Reported Context',
    });
  }

  // 4. Broad age band gentle note
  if (profile.ageBand === '60_plus') {
    candidates.push({
      title: 'Gentle digestion consideration',
      titleHi: 'सौम्य पाचन संबंधी ध्यान',
      detail:
        'For older adults, warm, lightly spiced, and easily digestible meals are traditionally preferred over dry, dense, or heavily processed packaged snacks.',
      detailHi:
        'वरिष्ठ आयु वर्ग के लिए सूखे या अत्यधिक प्रोसेस्ड स्नैक्स के स्थान पर गर्म, हल्के मसालेदार व सुपाच्य आहार पारंपरिक रूप से उपयुक्त माने जाते हैं।',
      basis: 'Life-Stage Context',
    });
  }

  if (candidates.length === 0) {
    candidates.push({
      title: 'Mindful portion and freshly prepared balance',
      titleHi: 'संतुलित मात्रा व ताज़ा आहार',
      detail:
        'Pair packaged convenience foods with fresh seasonal produce and adequate hydration, noticing how different tastes affect satiety.',
      detailHi:
        'पैकेटबंद उत्पादों के साथ ताज़ा मौसमी आहार और पर्याप्त जल का संतुलन बनाए रखें।',
      basis: 'General Food Literacy',
    });
  }

  // Final deterministic safety filter on ALL generated suggestions
  return enforceSuggestionSafetyFilter(candidates, profile);
}
