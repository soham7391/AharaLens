import type {
  AllergyDietaryAlert,
  AyurParamIngredientInsight,
  PersonalizationContextUsed,
  PersonalizationTransparency,
  SeasonalContext,
  UserProfile,
  WellnessSuggestion,
} from '../../src/types/ayurveda.ts';
import { enforceSuggestionSafetyFilter, isPediatricUser } from './safetyService.ts';

function collectEvidenceIds(insights: AyurParamIngredientInsight[]): string[] {
  const ids = new Set<string>();
  for (const insight of insights) {
    for (const c of insight.citations) {
      if (c.evidenceId) ids.add(c.evidenceId);
    }
  }
  return Array.from(ids);
}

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

  const warmingInsights = insights.filter((i) =>
    i.propertiesSupported?.virya?.toLowerCase().includes('ushna')
  );
  const coolingInsights = insights.filter((i) =>
    i.propertiesSupported?.virya?.toLowerCase().includes('shita')
  );
  const warmingCount = warmingInsights.length;
  const coolingCount = coolingInsights.length;
  const additiveCount = insights.filter(
    (i) => i.ingredient.category === 'modern_additive'
  ).length;
  const hasAddedSugar = insights.some(
    (i) => i.ingredient.dietaryFlags.containsAddedSugar === 'yes'
  );

  const activeSafetyRulesCount =
    profile.declaredAllergies.length +
    profile.customAllergies.length +
    profile.dietaryPreferences.length;

  const safetyFactorEn =
    activeSafetyRulesCount > 0
      ? 'Passed your declared allergy and dietary safety filter'
      : 'Passed baseline deterministic safety check';
  const safetyFactorHi =
    activeSafetyRulesCount > 0
      ? 'आपकी घोषित एलर्जी और आहार सुरक्षा नियम जाँच से उत्तीर्ण'
      : 'आधारभूत सुरक्षा नियम जाँच से उत्तीर्ण';

  // 1. Thermal / Virya balance with local season
  if (
    warmingCount > 0 &&
    seasonalContext.temperatureC !== null &&
    seasonalContext.temperatureC >= 28
  ) {
    const warmingIds = collectEvidenceIds(warmingInsights);
    candidates.push({
      title: 'Balance warming spices in warm local weather',
      titleHi: 'गर्म स्थानीय मौसम में उष्ण मसालों का संतुलन',
      detail: `Your local temperature in ${seasonalContext.cityRegion} is ${seasonalContext.temperatureC}°C and this product contains ${warmingCount} warming-potency ingredient(s). Consider smaller servings or pairing with naturally hydrating, cooling meals.`,
      detailHi: `${seasonalContext.cityRegion} में तापमान ${seasonalContext.temperatureC}°C है और इस उत्पाद में ${warmingCount} उष्ण वीर्य घटक हैं। कम मात्रा लें या शीतल, ताज़ा भोजन के साथ संतुलित करें।`,
      basis: 'Seasonal & Virya Context',
      factorCategories: ['traditional_textual', 'meteorological', 'deterministic_safety'],
      appliedFactors: [
        `${warmingCount} warming-potency (Ushna Virya) ingredient(s) referenced`,
        `Local temperature ${seasonalContext.temperatureC}°C in ${seasonalContext.cityRegion} (>= 28°C threshold)`,
        safetyFactorEn,
      ],
      appliedFactorsHi: [
        `${warmingCount} उष्ण वीर्य घटक संदर्भित`,
        `${seasonalContext.cityRegion} का स्थानीय तापमान ${seasonalContext.temperatureC}°C (28°C सीमा से ऊपर)`,
        safetyFactorHi,
      ],
      sourceIds: warmingIds,
      explanation:
        'Shown because warming-potency ingredients overlapped with warm observed local temperature (>= 28°C) and cleared deterministic allergy filters.',
      explanationHi:
        'यह सुझाव इसलिए दिखाया गया क्योंकि उष्ण वीर्य घटक और 28°C से अधिक स्थानीय तापमान दोनों एक साथ उपस्थित थे तथा सुरक्षा नियमों से कोई टकराव नहीं मिला।',
    });
  } else if (warmingCount > 0) {
    const warmingIds = collectEvidenceIds(warmingInsights);
    candidates.push({
      title: 'Gentle warming profile for seasonal comfort',
      titleHi: 'मौसमी संतुलन के लिए सौम्य उष्ण गुण',
      detail: `During ${seasonalContext.rituName}, modest amounts of warming culinary spices (${warmingCount} identified) are traditionally paired with warm water or freshly cooked food.`,
      detailHi: `${seasonalContext.rituNameHi} में सीमित मात्रा में उष्ण मसाले गुनगुने पानी या ताज़े पके भोजन के साथ सहज माने जाते हैं।`,
      basis: 'Ritucharya Literacy',
      factorCategories: ['traditional_textual', 'deterministic_safety'],
      appliedFactors: [
        `${warmingCount} warming-potency (Ushna Virya) ingredient(s) referenced`,
        `Calendar Ritu context: ${seasonalContext.rituName}`,
        safetyFactorEn,
      ],
      appliedFactorsHi: [
        `${warmingCount} उष्ण वीर्य घटक संदर्भित`,
        `पारंपरिक ऋतु संदर्भ: ${seasonalContext.rituNameHi}`,
        safetyFactorHi,
      ],
      sourceIds: warmingIds,
      explanation:
        'Shown based on warming-potency entries paired with traditional Ritu calendar context and your safety filter.',
      explanationHi:
        'उष्ण वीर्य प्रविष्टियों, पारंपरिक ऋतु कैलेंडर और सुरक्षा फ़िल्टर के आधार पर प्रदर्शित।',
    });
  } else if (coolingCount > 0) {
    const coolingIds = collectEvidenceIds(coolingInsights);
    candidates.push({
      title: 'Cooling aromatics present',
      titleHi: 'शीतल सुगंधित घटकों की उपस्थिति',
      detail:
        'Cooling-potency aromatics such as cardamom, fennel, or raisins soften sharp flavors; if local weather is cold, enjoy alongside warm foods or drinks.',
      detailHi:
        'इलायची, सौंफ या द्राक्षा जैसे शीत वीर्य घटक तीखेपन को सौम्य बनाते हैं; ठंडे मौसम में इन्हें गुनगुने आहार के साथ लेना उपयुक्त रहता है।',
      basis: 'Dravyaguna Balance',
      factorCategories: ['traditional_textual', 'deterministic_safety'],
      appliedFactors: [
        `${coolingCount} cooling-potency (Shita Virya) ingredient(s) referenced`,
        safetyFactorEn,
      ],
      appliedFactorsHi: [
        `${coolingCount} शीत वीर्य घटक संदर्भित`,
        safetyFactorHi,
      ],
      sourceIds: coolingIds,
      explanation:
        'Shown because cooling-potency ingredients were matched in the corpus and cleared your deterministic safety restrictions.',
      explanationHi:
        'कोष में शीत वीर्य सामग्री मिलने और सुरक्षा जाँच उत्तीर्ण करने के आधार पर प्रदर्शित।',
    });
  }

  // 2. Processing & whole-food awareness
  if (additiveCount > 0 || hasAddedSugar) {
    const labelTriggers: string[] = [];
    const labelTriggersHi: string[] = [];
    if (additiveCount > 0) {
      labelTriggers.push(`${additiveCount} modern food additive(s) identified on label`);
      labelTriggersHi.push(`लेबल पर ${additiveCount} आधुनिक खाद्य योजक पहचाने गए`);
    }
    if (hasAddedSugar) {
      labelTriggers.push('Added sweetener indicator detected on label');
      labelTriggersHi.push('लेबल पर अतिरिक्त मिठास का संकेत मिला');
    }

    candidates.push({
      title: 'Packaged food context & Dinacharya timing',
      titleHi: 'पैकेटबंद आहार व दिनचर्या समय',
      detail:
        'When consuming packaged items containing refined sweeteners or modern additives, traditional Dinacharya favors earlier daytime meals when digestive capacity is steadier, rather than late-night snacking.',
      detailHi:
        'रिफाइंड मिठास या आधुनिक योजक वाले पैकेटबंद खाद्य पदार्थ देर रात के बजाय दिन के समय (जब पाचन सक्रिय हो) सीमित मात्रा में लेना दिनचर्या के अनुरूप है।',
      basis: 'Dinacharya & Label Literacy',
      factorCategories: ['traditional_textual', 'deterministic_safety'],
      appliedFactors: [...labelTriggers, safetyFactorEn],
      appliedFactorsHi: [...labelTriggersHi, safetyFactorHi],
      sourceIds: [],
      explanation:
        'Shown because label analysis detected modern additives or added sugar, paired with general Dinacharya timing literacy (not an ingredient-specific classical verse).',
      explanationHi:
        'लेबल पर आधुनिक योजक या अतिरिक्त शर्करा मिलने तथा सामान्य दिनचर्या संदर्भ के कारण प्रदर्शित।',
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
      factorCategories: ['user_preference', 'deterministic_safety'],
      appliedFactors: [
        `Previously assessed Prakriti provided: ${prakritiLabel}`,
        safetyFactorEn,
      ],
      appliedFactorsHi: [
        `पूर्व-आकलित प्रकृति दर्ज: ${prakritiLabel}`,
        safetyFactorHi,
      ],
      sourceIds: [],
      explanation:
        'Shown solely because you entered a previously practitioner-assessed Prakriti in your profile. AharaLens does not diagnose Prakriti or prescribe for Dosha balance.',
      explanationHi:
        'यह केवल आपके द्वारा स्वयं दर्ज पूर्व-आकलित प्रकृति विकल्प के कारण दिखाया गया है। AharaLens प्रकृति का निदान नहीं करता।',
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
      factorCategories: ['user_preference', 'traditional_textual', 'deterministic_safety'],
      appliedFactors: ['Selected age band: 60+', safetyFactorEn],
      appliedFactorsHi: ['चयनित आयु वर्ग: 60+', safetyFactorHi],
      sourceIds: [],
      explanation:
        'Shown because your profile age band is set to 60+. No clinical diagnosis or nutrition dosing is inferred.',
      explanationHi: 'यह आपकी प्रोफ़ाइल में 60+ आयु वर्ग चयन के कारण दिखाया गया है।',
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
      factorCategories: ['traditional_textual', 'deterministic_safety'],
      appliedFactors: ['No specific spice/temperature trigger fired', safetyFactorEn],
      appliedFactorsHi: ['कोई विशिष्ट मसाला या तापमान नियम सक्रिय नहीं हुआ', safetyFactorHi],
      sourceIds: [],
      explanation:
        'Baseline educational food-literacy reminder filtered against your declared allergy and dietary safety settings.',
      explanationHi: 'आपकी सुरक्षा व आहार सेटिंग्स से उत्तीर्ण सामान्य खाद्य साक्षरता अनुस्मारक।',
    });
  }

  // Final deterministic safety filter on ALL generated suggestions
  return enforceSuggestionSafetyFilter(candidates, profile);
}

export function buildPersonalizationTransparency(
  _insights: AyurParamIngredientInsight[],
  seasonalContext: SeasonalContext,
  profile: UserProfile,
  suggestions: WellnessSuggestion[],
  _alerts: AllergyDietaryAlert[]
): PersonalizationTransparency {
  const pediatricSafetyApplied = isPediatricUser(profile);
  const declaredAllergiesUsed = [
    ...profile.declaredAllergies.filter(Boolean),
    ...profile.customAllergies.filter(Boolean),
  ];
  const dietaryPreferencesUsed = profile.dietaryPreferences.filter(Boolean);

  const ageBandUsed = pediatricSafetyApplied
    ? 'under_18'
    : profile.ageBand === '60_plus' && suggestions.some((s) => s.basis === 'Life-Stage Context')
    ? '60_plus'
    : null;

  const ageBandReason =
    ageBandUsed === 'under_18'
      ? 'Age band (Under 18) triggered the mandatory pediatric safety block withholding all wellness suggestions.'
      : ageBandUsed === '60_plus'
      ? 'Age band (60+) added the general gentle digestion consideration.'
      : undefined;

  const ageBandReasonHi =
    ageBandUsed === 'under_18'
      ? '18 वर्ष से कम आयु वर्ग के कारण सभी व्यक्तिगत सुझाव सुरक्षा नीति के अंतर्गत रोक दिए गए।'
      : ageBandUsed === '60_plus'
      ? '60+ आयु वर्ग चयन के कारण सौम्य पाचन संदर्भ जोड़ा गया।'
      : undefined;

  const prakritiUsed =
    !pediatricSafetyApplied &&
    profile.previouslyAssessedPrakriti &&
    profile.previouslyAssessedPrakriti !== 'unknown' &&
    suggestions.some((s) => s.basis === 'Self-Reported Context')
      ? profile.previouslyAssessedPrakriti
      : null;

  const weatherObserved =
    !pediatricSafetyApplied &&
    !seasonalContext.weatherUnavailable &&
    seasonalContext.temperatureC !== null;

  const temperatureInfluencedSuggestion =
    !pediatricSafetyApplied &&
    suggestions.some((s) => s.factorCategories?.includes('meteorological'));

  const contextUsed: PersonalizationContextUsed = {
    dietaryPreferencesUsed,
    declaredAllergiesUsed,
    ageBandUsed,
    ...(ageBandReason ? { ageBandReason, ageBandReasonHi } : {}),
    prakritiUsed,
    locationUsed: !pediatricSafetyApplied ? seasonalContext.cityRegion : null,
    weatherObserved,
    temperatureC: weatherObserved ? seasonalContext.temperatureC : null,
    humidityPercent: weatherObserved ? seasonalContext.humidityPercent : null,
    weatherCondition: weatherObserved ? seasonalContext.weatherCondition : null,
    weatherConditionHi: weatherObserved ? seasonalContext.weatherConditionHi : null,
    temperatureInfluencedSuggestion,
    rituUsed: !pediatricSafetyApplied ? seasonalContext.rituName : null,
    rituUsedHi: !pediatricSafetyApplied ? seasonalContext.rituNameHi : null,
    pediatricSafetyApplied,
  };

  const unusedPartsEn: string[] = [];
  const unusedPartsHi: string[] = [];
  if (ageBandUsed === null) {
    unusedPartsEn.push('age band');
    unusedPartsHi.push('आयु वर्ग');
  }
  if (prakritiUsed === null) {
    unusedPartsEn.push('Prakriti');
    unusedPartsHi.push('प्रकृति');
  }
  if (declaredAllergiesUsed.length === 0) {
    unusedPartsEn.push('declared food allergies');
    unusedPartsHi.push('घोषित खाद्य एलर्जी');
  }
  if (dietaryPreferencesUsed.length === 0) {
    unusedPartsEn.push('dietary preferences');
    unusedPartsHi.push('आहार प्राथमिकताएँ');
  }

  const omittedFieldsNote =
    unusedPartsEn.length > 0
      ? `Not provided or not applicable to these rules (did not influence output): ${unusedPartsEn.join(', ')}. Account email, user ID, and display name are never passed into personalization rules.`
      : 'Only the active non-identifying preferences listed above were used. Account email, user ID, and display name are never passed into personalization rules.';

  const omittedFieldsNoteHi =
    unusedPartsHi.length > 0
      ? `निम्नलिखित विवरण प्रदान नहीं किए गए थे या इन नियमों में प्रयुक्त नहीं हुए: ${unusedPartsHi.join(', ')}। खाता ईमेल, उपयोगकर्ता ID और नाम कभी भी निजीकरण नियमों में उपयोग नहीं होते।`
      : 'केवल ऊपर सूचीबद्ध सक्रिय प्राथमिकताएँ ही प्रयुक्त की गईं। खाता ईमेल, उपयोगकर्ता ID और नाम कभी भी निजीकरण में उपयोग नहीं होते।';

  return {
    contextUsed,
    omittedFieldsNote,
    omittedFieldsNoteHi,
  };
}

