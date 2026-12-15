import type {
  AllergyDietaryAlert,
  AyurParamIngredientInsight,
  IdentifiedIngredient,
  UserProfile,
  WellnessSuggestion,
} from '../../src/types/ayurveda.ts';
import { CONFIGURABLE_ALLERGEN_RULES } from './ingredientIdentificationService.ts';

const ALLERGEN_LABELS: Record<string, { en: string; hi: string }> = Object.fromEntries(
  CONFIGURABLE_ALLERGEN_RULES.map((r) => [r.allergenId, { en: r.labelEn, hi: r.labelHi }])
);
const STANDARD_ALLERGY_IDS = new Set(Object.keys(ALLERGEN_LABELS));

function getNormalizedAllergies(profile: UserProfile): {
  standardAllergies: string[];
  customAllergies: string[];
} {
  const standardAllergies: string[] = [];
  const customSet = new Set<string>();

  for (const entry of profile.declaredAllergies ?? []) {
    const cleaned = entry.trim().toLowerCase();
    if (!cleaned) continue;
    if (STANDARD_ALLERGY_IDS.has(cleaned)) {
      standardAllergies.push(cleaned);
    } else if (cleaned.length > 1) {
      customSet.add(cleaned);
    }
  }

  for (const entry of profile.customAllergies ?? []) {
    const cleaned = entry.trim().toLowerCase();
    if (cleaned.length > 1) {
      customSet.add(cleaned);
    }
  }

  return {
    standardAllergies,
    customAllergies: Array.from(customSet),
  };
}

const ALLERGEN_SUGGESTION_BLOCK_PATTERNS: Record<string, RegExp[]> = {
  sesame: [/\bsesame\b/i, /\btila\b/i, /\btil\b/i, /\btahini\b/i, /तिल/],
  gluten: [
    /\bwhole\s*grains?\b/i,
    /\bwheat\b/i,
    /\bgodhuma\b/i,
    /\bbarley\b/i,
    /\brye\b/i,
    /\bmalt\b/i,
    /\bgluten\b/i,
    /गेहूँ/,
    /साबुत\s*अनाज/,
    /ग्लूटेन/,
  ],
  dairy: [/\bdairy\b/i, /\bmilk\b/i, /\bghee\b/i, /\bghrita\b/i, /\bpaneer\b/i, /\bcurd\b/i, /डेयरी/, /दूध/, /घी/],
  peanuts: [/\bpeanuts?\b/i, /\bgroundnuts?\b/i, /मूंगफली/],
  tree_nuts: [/\balmonds?\b/i, /\bcashews?\b/i, /\bwalnuts?\b/i, /\btree\s*nuts?\b/i, /बादाम/, /सूखे\s*मेवे/],
  soy: [/\bsoya?\b/i, /\btofu\b/i, /सोया/],
  egg: [/\beggs?\b/i, /अंडा/],
  fish: [/\bfish\b/i, /\bsalmon\b/i, /\bcod\b/i, /मछली/],
  shellfish: [/\bshellfish\b/i, /\bshrimp\b/i, /\bprawn\b/i, /\bcrab\b/i, /शेलफिश/],
  mustard: [/\bmustard\b/i, /\brai\b/i, /सरसों/],
  sulfites: [/\bsulph?ites?\b/i, /सल्फाइट/],
};

const DIETARY_SUGGESTION_BLOCK_PATTERNS: Record<string, RegExp[]> = {
  vegan: [/\bhoney\b/i, /\bmadhu\b/i, /\bghee\b/i, /\bmilk\b/i, /\bdairy\b/i, /\begg\b/i, /\bfish\b/i, /शहद/, /घी/, /दूध/, /डेयरी/],
  vegetarian: [/\bfish\b/i, /\bshellfish\b/i, /\bmeat\b/i, /\begg\b/i, /मछली/, /मांस/, /अंडा/],
  jain: [/\bonion\b/i, /\bgarlic\b/i, /प्याज/, /लहसुन/],
  no_added_sugar: [/\bsugar\b/i, /\bjaggery\b/i, /\bhoney\b/i, /चीनी/, /गुड़/, /शहद/],
  caffeine_free: [/\bcoffee\b/i, /\bcaffeine\b/i, /\bblack\s*tea\b/i, /\bgreen\s*tea\b/i, /कॉफ़ी/, /कैफीन/],
};

export function isPediatricUser(profile: UserProfile): boolean {
  return profile.ageBand === 'under_18';
}

export function doesTextConflictWithProfile(
  text: string,
  profile: UserProfile,
  explicitTags: string[] = []
): boolean {
  const lower = text.toLowerCase();
  const { standardAllergies: declaredAllergies, customAllergies } = getNormalizedAllergies(profile);
  const dietaryPrefs = (profile.dietaryPreferences ?? []).map((p) => p.toLowerCase());

  for (const allergen of declaredAllergies) {
    if (explicitTags.includes(allergen)) return true;
    const patterns = ALLERGEN_SUGGESTION_BLOCK_PATTERNS[allergen];
    if (patterns && patterns.some((re) => re.test(text))) {
      return true;
    }
  }

  for (const custom of customAllergies) {
    if (lower.includes(custom) || explicitTags.includes(custom)) {
      return true;
    }
  }

  for (const pref of dietaryPrefs) {
    if (explicitTags.includes(`not_${pref}`)) return true;
    const patterns = DIETARY_SUGGESTION_BLOCK_PATTERNS[pref];
    if (patterns && patterns.some((re) => re.test(text))) {
      return true;
    }
  }

  return false;
}

export function filterSeasonalTipsForProfile(
  tipsEn: string[],
  tipsHi: string[],
  profile: UserProfile
): { en: string[]; hi: string[] } {
  if (isPediatricUser(profile)) {
    return { en: [], hi: [] };
  }

  const keptEn: string[] = [];
  const keptHi: string[] = [];

  for (let i = 0; i < tipsEn.length; i++) {
    const enText = tipsEn[i] || '';
    const hiText = tipsHi[i] || '';
    const combined = `${enText}\n${hiText}`;
    if (!doesTextConflictWithProfile(combined, profile)) {
      keptEn.push(enText);
      if (hiText) keptHi.push(hiText);
    }
  }

  return { en: keptEn, hi: keptHi };
}

export function enforceSuggestionSafetyFilter(
  suggestions: WellnessSuggestion[],
  profile: UserProfile
): WellnessSuggestion[] {
  if (isPediatricUser(profile)) {
    return [];
  }

  return suggestions.filter((sug) => {
    const combined = `${sug.title}\n${sug.titleHi}\n${sug.detail}\n${sug.detailHi}`;
    return !doesTextConflictWithProfile(combined, profile, sug.safetyTags ?? []);
  });
}

export function evaluateSafetyAlerts(
  ingredients: IdentifiedIngredient[],
  profile: UserProfile
): AllergyDietaryAlert[] {
  const alerts: AllergyDietaryAlert[] = [];
  const { standardAllergies, customAllergies } = getNormalizedAllergies(profile);
  const declaredAllergies = new Set(standardAllergies);
  const dietaryPrefs = new Set(
    (profile.dietaryPreferences ?? []).map((p) => p.toLowerCase())
  );

  // Pediatric safety guard
  if (isPediatricUser(profile)) {
    alerts.push({
      id: 'pediatric_safety_restriction',
      severity: 'caution',
      title: 'Pediatric Safety Restriction (Under 18)',
      titleHi: 'बाल सुरक्षा प्रतिबंध (18 वर्ष से कम)',
      matchedIngredient: 'Profile Age Band',
      detail:
        'Personalized food and wellness recommendations are disabled for users under 18. Consult a qualified pediatrician or registered dietitian for child nutrition guidance.',
      detailHi:
        '18 वर्ष से कम आयु के उपयोगकर्ताओं के लिए व्यक्तिगत आहार व स्वास्थ्य सुझाव बंद रखे गए हैं। बाल पोषण मार्गदर्शन के लिए बाल रोग विशेषज्ञ या आहार विशेषज्ञ से परामर्श लें।',
    });
  }

  for (const ing of ingredients) {
    // 1. Direct allergen checks
    for (const flag of ing.allergenFlags) {
      if (declaredAllergies.has(flag)) {
        const label = ALLERGEN_LABELS[flag] || { en: flag, hi: flag };
        alerts.push({
          id: `allergy_${flag}_${ing.rawInput}`,
          severity: 'allergy',
          title: `Declared Allergy Match: ${label.en}`,
          titleHi: `घोषित एलर्जी चेतावनी: ${label.hi}`,
          matchedIngredient: ing.rawInput,
          detail: `"${ing.rawInput}" matches your declared ${label.en.toLowerCase()} sensitivity. Verify the physical package allergen box before consuming.`,
          detailHi: `"${ing.rawInput}" आपकी घोषित ${label.hi} एलर्जी से मेल खाता है। सेवन से पहले पैकेट पर एलर्जी घोषणा अवश्य जाँचें।`,
        });
      }
    }

    // 2. Cross-contact / "May contain" statement alerts
    if (ing.isCrossContactStatement) {
      for (const ccFlag of ing.crossContactAllergens) {
        if (declaredAllergies.has(ccFlag)) {
          const label = ALLERGEN_LABELS[ccFlag] || { en: ccFlag, hi: ccFlag };
          alerts.push({
            id: `cross_contact_${ccFlag}_${ing.rawInput}`,
            severity: 'cross_contact',
            title: `Cross-Contact Risk ("May Contain"): ${label.en}`,
            titleHi: `क्रॉस-कॉन्टैक्ट जोखिम ("May Contain"): ${label.hi}`,
            matchedIngredient: ing.rawInput,
            detail: `Label statement "${ing.rawInput}" indicates potential cross-contact with ${label.en.toLowerCase()}. Treat with caution if you have severe allergy sensitivity.`,
            detailHi: `लेबल कथन "${ing.rawInput}" ${label.hi} के संभावित क्रॉस-कॉन्टैक्ट का संकेत देता है। गंभीर एलर्जी होने पर सावधानी रखें।`,
          });
        }
      }

      if (ing.crossContactAllergens.length === 0) {
        alerts.push({
          id: `cross_contact_unparsed_${ing.rawInput}`,
          severity: 'caution',
          title: 'Unparsed Cross-Contact Notice',
          titleHi: 'क्रॉस-कॉन्टैक्ट सूचना की समीक्षा आवश्यक',
          matchedIngredient: ing.rawInput,
          detail: `Cross-contact notice "${ing.rawInput}" could not be mapped to a specific allergen. Inspect the physical label carefully.`,
          detailHi: `लेबल कथन "${ing.rawInput}" को किसी विशिष्ट एलर्जन से जोड़ा नहीं जा सका। पैकेट पर चेतावनी स्वयं पढ़ें।`,
        });
      }
      continue;
    }

    // 3. Custom user-entered allergies
    const lowerRaw = `${ing.rawInput} ${ing.displayName}`.toLowerCase();
    for (const custom of customAllergies) {
      if (lowerRaw.includes(custom)) {
        alerts.push({
          id: `custom_allergy_${custom}_${ing.rawInput}`,
          severity: 'allergy',
          title: `Custom Allergy Match: ${custom}`,
          titleHi: `कस्टम एलर्जी चेतावनी: ${custom}`,
          matchedIngredient: ing.rawInput,
          detail: `"${ing.rawInput}" matches "${custom}" in your profile allergy list.`,
          detailHi: `"${ing.rawInput}" आपकी प्रोफ़ाइल में दर्ज "${custom}" से मेल खाता है।`,
        });
      }
    }

    // 4. Unknown / uncertain ingredient classification warning
    if (/^iodidized\s+salt$/i.test(ing.rawInput.trim())) {
      alerts.push({
        id: 'check_spelling_' + ing.rawInput, severity: 'caution',
        title: 'Check the salt label', titleHi: 'नमक का लेबल जाँचें',
        matchedIngredient: ing.rawInput,
        detail: 'The spelling is unusual. Check the packet before assuming the salt is iodized.',
        detailHi: 'वर्तनी असामान्य है। आयोडीन की पुष्टि के लिए पैकेट जाँचें।',
      });
    }
    if (ing.category === 'unrecognized') {
      alerts.push({
        id: `unknown_ingredient_${ing.rawInput}`,
        severity: 'caution',
        title: 'Unknown Ingredient Classification',
        titleHi: 'अज्ञात सामग्री वर्गीकरण',
        matchedIngredient: ing.rawInput,
        detail: `"${ing.rawInput}" could not be identified in the ingredient and allergen registry. Allergen absence and dietary suitability (vegan/vegetarian/Jain) are UNKNOWN.`,
        detailHi: `"${ing.rawInput}" की पहचान सामग्री व एलर्जन रजिस्ट्री में नहीं हो सकी। इसकी एलर्जी व आहार उपयुक्तता अज्ञात (UNKNOWN) है।`,
      });
    }

    // 5. Dietary preference checks (explicit NO or UNKNOWN handling)
    if (dietaryPrefs.has('vegan')) {
      if (ing.dietaryFlags.vegan === 'no') {
        alerts.push({
          id: `diet_vegan_${ing.rawInput}`,
          severity: 'dietary',
          title: 'Vegan Preference Conflict',
          titleHi: 'वीगन आहार प्राथमिकता चेतावनी',
          matchedIngredient: ing.rawInput,
          detail: `"${ing.rawInput}" is derived from animal, dairy, egg, or bee sources and conflicts with a strict vegan diet.`,
          detailHi: `"${ing.rawInput}" पशु, डेयरी, अंडा या मधुमक्खी स्रोत से प्राप्त है और वीगन आहार के अनुरूप नहीं है।`,
        });
      } else if (ing.dietaryFlags.vegan === 'unknown' && ing.category !== 'unrecognized') {
        alerts.push({
          id: `diet_vegan_unknown_${ing.rawInput}`,
          severity: 'caution',
          title: 'Vegan Status Unknown',
          titleHi: 'वीगन स्थिति अज्ञात (UNKNOWN)',
          matchedIngredient: ing.rawInput,
          detail: `Vegan suitability for "${ing.rawInput}" is UNKNOWN because the label does not specify its processing or source.`,
          detailHi: `"${ing.rawInput}" के स्रोत की स्पष्ट जानकारी न होने से इसकी वीगन उपयुक्तता अज्ञात है।`,
        });
      }
    }

    if (dietaryPrefs.has('vegetarian')) {
      if (ing.dietaryFlags.vegetarian === 'no') {
        alerts.push({
          id: `diet_vegetarian_${ing.rawInput}`,
          severity: 'dietary',
          title: 'Vegetarian Preference Conflict',
          titleHi: 'शाकाहारी प्राथमिकता चेतावनी',
          matchedIngredient: ing.rawInput,
          detail: `"${ing.rawInput}" contains egg, fish, shellfish, or animal-derived material.`,
          detailHi: `"${ing.rawInput}" में अंडा, मछली, शेलफिश या मांसाहारी घटक हो सकता है।`,
        });
      } else if (ing.dietaryFlags.vegetarian === 'unknown' && ing.category !== 'unrecognized') {
        alerts.push({
          id: `diet_vegetarian_unknown_${ing.rawInput}`,
          severity: 'caution',
          title: 'Vegetarian Status Unknown',
          titleHi: 'शाकाहारी स्थिति अज्ञात (UNKNOWN)',
          matchedIngredient: ing.rawInput,
          detail: `Vegetarian suitability for "${ing.rawInput}" is UNKNOWN; verify the package Veg/Non-Veg mark.`,
          detailHi: `"${ing.rawInput}" की शाकाहारी स्थिति अज्ञात है; पैकेट पर हरा/भूरा चिह्न देखें।`,
        });
      }
    }

    if (dietaryPrefs.has('jain')) {
      if (ing.dietaryFlags.jainFriendly === 'no') {
        alerts.push({
          id: `diet_jain_${ing.rawInput}`,
          severity: 'dietary',
          title: 'Jain Dietary Preference Notice',
          titleHi: 'जैन आहार प्राथमिकता सूचना',
          matchedIngredient: ing.rawInput,
          detail: `"${ing.rawInput}" is a root/bulb or non-vegetarian ingredient typically avoided in Jain dietary practice.`,
          detailHi: `"${ing.rawInput}" कंद-मूल या अपवर्जित श्रेणी में आता है जिसे सामान्यतः जैन आहार में नहीं लिया जाता।`,
        });
      } else if (ing.dietaryFlags.jainFriendly === 'unknown' && ing.category !== 'unrecognized') {
        alerts.push({
          id: `diet_jain_unknown_${ing.rawInput}`,
          severity: 'caution',
          title: 'Jain Suitability Unknown',
          titleHi: 'जैन आहार उपयुक्तता अज्ञात',
          matchedIngredient: ing.rawInput,
          detail: `Jain suitability for "${ing.rawInput}" is UNKNOWN due to unspecified agricultural or additive origin.`,
          detailHi: `"${ing.rawInput}" के स्रोत के स्पष्ट न होने से जैन उपयुक्तता अज्ञात है।`,
        });
      }
    }

    if (dietaryPrefs.has('no_added_sugar') && ing.dietaryFlags.containsAddedSugar === 'yes') {
      alerts.push({
        id: `diet_sugar_${ing.rawInput}`,
        severity: 'dietary',
        title: 'Added Sweetener Detected',
        titleHi: 'अतिरिक्त शर्करा / मिठास की उपस्थिति',
        matchedIngredient: ing.rawInput,
        detail: `"${ing.rawInput}" is a concentrated sweetener, noted against your "Avoid Added Sugar" preference.`,
        detailHi: `"${ing.rawInput}" एक मीठा घटक है, जो आपकी "अतिरिक्त चीनी से बचें" प्राथमिकता के विरुद्ध है।`,
      });
    }

    if (dietaryPrefs.has('low_sodium') && ing.dietaryFlags.highSodium === 'yes') {
      alerts.push({
        id: `diet_sodium_${ing.rawInput}`,
        severity: 'caution',
        title: 'Sodium / Salt Ingredient Notice',
        titleHi: 'नमक / सोडियम संबंधी सूचना',
        matchedIngredient: ing.rawInput,
        detail: `"${ing.rawInput}" contributes dietary sodium; review the nutrition facts panel for mg per serving.`,
        detailHi: `"${ing.rawInput}" में सोडियम होता है; प्रति सर्विंग मात्रा जानने के लिए पोषण तालिका देखें।`,
      });
    }

    if (dietaryPrefs.has('caffeine_free') && ing.dietaryFlags.containsCaffeine === 'yes') {
      alerts.push({
        id: `diet_caffeine_${ing.rawInput}`,
        severity: 'dietary',
        title: 'Caffeine Source Detected',
        titleHi: 'कैफीन स्रोत की पहचान',
        matchedIngredient: ing.rawInput,
        detail: `"${ing.rawInput}" may contain caffeine, noted against your caffeine-free preference.`,
        detailHi: `"${ing.rawInput}" में कैफीन हो सकता है, जो आपकी कैफीन-मुक्त प्राथमिकता से भिन्न है।`,
      });
    }
  }

  return alerts;
}

export function buildLimitationsAndUncertainty(
  runtimeMode: 'live' | 'demo',
  corpusStatus: 'demo-unverified' | 'verified-corpus',
  semanticVerificationStatus: 'available' | 'unavailable',
  insights: AyurParamIngredientInsight[],
  sourceType: 'camera_upload' | 'sample_preset' | 'manual_entry' | 'barcode',
  pediatricRestricted: boolean
): { en: string[]; hi: string[] } {
  const unmappedCount = insights.filter(
    (i) => i.evidenceStatus === 'no-classical-entry' && !i.ingredient.isCrossContactStatement
  ).length;
  const withheldCount = insights.reduce((acc, i) => acc + i.withheldClaimsCount, 0);

  const en: string[] = [
    'This report provides educational Ayurvedic food literacy only. It is not medical advice, nutritional therapy, or a clinical diagnosis.',
    'No overall product safety score or universal good/bad verdict is generated, because ingredient suitability depends on portion size, preparation, and individual health context.',
  ];

  const hi: string[] = [
    'यह रिपोर्ट केवल शैक्षिक आयुर्वेदिक आहार जानकारी प्रदान करती है। यह चिकित्सीय सलाह, उपचार या निदान नहीं है।',
    'किसी उत्पाद के लिए कोई समग्र सुरक्षा स्कोर या अच्छा/बुरा निर्णय नहीं दिया जाता, क्योंकि उपयुक्तता मात्रा और व्यक्तिगत स्वास्थ्य पर निर्भर करती है।',
  ];

  if (pediatricRestricted) {
    en.push(
      'Pediatric safety policy: Personalized dietary and seasonal wellness recommendations are withheld because the profile age band is under 18.'
    );
    hi.push(
      'बाल सुरक्षा नीति: 18 वर्ष से कम आयु वर्ग के लिए व्यक्तिगत आहार व मौसमी स्वास्थ्य सुझाव रोक दिए गए हैं।'
    );
  }

  if (corpusStatus === 'demo-unverified') {
    en.push(
      'Classical corpus status is DEMO / UNVERIFIED: bundled Dravyaguna entries are unverified reference summaries and are not presented as validated clinical citations.'
    );
    hi.push(
      'शास्त्रीय कोष स्थिति DEMO / UNVERIFIED है: वर्तमान संदर्भ प्रविष्टियाँ असत्यापित डेमो सारांश हैं और इन्हें प्रमाणित चिकित्सीय उद्धरण नहीं माना जाना चाहिए।'
    );
  }

  if (insights.length && insights.every(i => i.inferenceMode === 'no-retrieved-record')) {
    en.push('No eligible source records were retrieved. Model inference was skipped.');
    hi.push('कोई उपयुक्त स्रोत नहीं मिला। मॉडल का उपयोग नहीं हुआ।');
  } else if (runtimeMode === 'demo') {
    en.push(
      'AyurParam-2.9B is running in Development/Demo Mode (explicitly configured without an external inference endpoint).'
    );
    hi.push(
      'AyurParam-2.9B वर्तमान में डेवलपमेंट/डेमो मोड में चल रहा है।'
    );
  }

  if (semanticVerificationStatus === 'unavailable') {
    en.push(
      'Independent multilingual NLI semantic verification is currently unavailable; only deterministic evidence-ID and safety filtering were applied.'
    );
    hi.push(
      'स्वतंत्र बहुभाषी NLI अर्थ-सत्यापन वर्तमान में उपलब्ध नहीं है; केवल नियम-आधारित साक्ष्य-ID व सुरक्षा जांच लागू की गई है।'
    );
  }

  if (unmappedCount > 0) {
    en.push(
      `${unmappedCount} ingredient(s) had no classical Ayurvedic Dravyaguna record or could not be identified; Rasa, Guna, Virya, and Vipaka were intentionally omitted rather than inferred.`
    );
    hi.push(
      `${unmappedCount} सामग्री के लिए कोई शास्त्रीय आयुर्वेदिक प्रविष्टि नहीं मिली; अनुमान लगाने के बजाय उनके रस-गुण-वीर्य-विपाक रिक्त रखे गए हैं।`
    );
  }

  if (withheldCount > 0) {
    en.push(
      `${withheldCount} unverified or unsupported model claim(s) were withheld because they lacked valid retrieved source IDs or contained restricted content.`
    );
    hi.push(
      `${withheldCount} असत्यापित या बिना वैध स्रोत वाले दावे रोक दिए गए हैं।`
    );
  }

  if (sourceType === 'barcode') {
    en.push('Open Food Facts entries may differ from this packet. Check ingredients and allergen notices on the package.');
    hi.push('Open Food Facts की सूची पैकेट से अलग हो सकती है। सामग्री और एलर्जी की चेतावनी पैकेट पर जाँचें।');
  }
  if (sourceType === 'camera_upload') {
    en.push(
      'Label text depends on image clarity and user confirmation. Always verify exact allergen warnings ("May contain...") directly on the physical package.'
    );
    hi.push(
      'लेबल की पहचान छवि की स्पष्टता व आपकी पुष्टि पर निर्भर करती है। पैकेट पर छपी एलर्जी चेतावनी स्वयं अवश्य पढ़ें।'
    );
  }

  return { en, hi };
}
