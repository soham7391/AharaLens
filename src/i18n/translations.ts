import type { Language } from '../types/ayurveda';

export interface AppStrings {
  brandName: string;
  nav: {
    home: string;
    scan: string;
    results: string;
    learn: string;
    profile: string;
  };
  home: {
    kicker: string;
    headline: string;
    subheadline: string;
    primaryCta: string;
    secondaryCta: string;
    languageLabel: string;
    demoBannerTitle: string;
    demoBannerBody: string;
    liveBannerTitle: string;
    liveBannerBody: string;
    misconfiguredBannerTitle: string;
    misconfiguredBannerBody: string;
    howItWorksTitle: string;
    step1Title: string;
    step1Body: string;
    step2Title: string;
    step2Body: string;
    step3Title: string;
    step3Body: string;
    recentScansTitle: string;
    recentScansEmptyTitle: string;
    recentScansEmptyBody: string;
    seasonalCardTitle: string;
    seasonalLearnCta: string;
    viewReport: string;
    ingredientsUnit: string;
    matchedUnit: string;
    alertsUnit: string;
  };
  scan: {
    title: string;
    subtitle: string;
    samplesTitle: string;
    samplesSubtitle: string;
    frontLabelTitle: string;
    frontLabelHint: string;
    backLabelTitle: string;
    backLabelHint: string;
    uploadBtn: string;
    cameraBtn: string;
    removeImage: string;
    productNameLabel: string;
    productNamePlaceholder: string;
    pasteTextLabel: string;
    pasteTextPlaceholder: string;
    extractBtn: string;
    progressLabel: string;
    extractedTitle: string;
    extractedSubtitle: string;
    addIngredientPlaceholder: string;
    addIngredientBtn: string;
    confirmCheckbox: string;
    analyzeBtn: string;
    analyzingBtn: string;
    emptyIngredients: string;
    cameraModalTitle: string;
    capturePhoto: string;
    closeCamera: string;
  };
  results: {
    emptyTitle: string;
    emptyBody: string;
    goToScan: string;
    reportTitle: string;
    confirmedIngredientsTitle: string;
    alertsTitle: string;
    noAlertsText: string;
    insightsTitle: string;
    verifiedReference: string;
    partialVerified: string;
    demoUnverified: string;
    noClassicalEntry: string;
    withheldUnverified: string;
    withheldClaimsNotice: string;
    pediatricNotice: string;
    rasa: string;
    guna: string;
    virya: string;
    vipaka: string;
    classicalSources: string;
    seasonalTitle: string;
    suggestionsTitle: string;
    limitationsTitle: string;
    scanAnother: string;
  };
  profile: {
    title: string;
    subtitle: string;
    allergiesTitle: string;
    allergiesHint: string;
    customAllergyPlaceholder: string;
    addAllergyBtn: string;
    dietaryTitle: string;
    ageBandTitle: string;
    cityTitle: string;
    cityHint: string;
    prakritiTitle: string;
    prakritiNote: string;
    saveBtn: string;
    savedBanner: string;
  };
  learn: {
    title: string;
    subtitle: string;
    referencePrefix: string;
  };
}

const EN_STRINGS: AppStrings = {
  brandName: 'AharaLens',
  nav: {
    home: 'Home',
    scan: 'Scan',
    results: 'Results',
    learn: 'Learn',
    profile: 'Profile',
  },
  home: {
    kicker: 'AharaLens – Ayurvedic Food Ingredient Intelligence',
    headline: 'Understand what goes into your packaged food',
    subheadline:
      'Scan front and back labels, verify extracted ingredients, and read evidence-grounded classical Ayurvedic attributes alongside allergy and seasonal context.',
    primaryCta: 'Scan Food Product',
    secondaryCta: 'Explore Concepts',
    languageLabel: 'Language',
    demoBannerTitle: 'AharaLens Development / Demo Mode active',
    demoBannerBody:
      'AharaLens is running with AyurParam-2.9B via the server adapter and DEMO / UNVERIFIED bundled reference summaries until the external inference endpoint and verified corpus are connected.',
    liveBannerTitle: 'AharaLens · AyurParam-2.9B runtime active',
    liveBannerBody:
      'AharaLens is connected to the configured external AyurParam-2.9B inference server for evidence-grounded ingredient analysis.',
    misconfiguredBannerTitle: 'AyurParam-2.9B live endpoint unconfigured',
    misconfiguredBannerBody:
      'AYURPARAM_MODE=live is active without AYURPARAM_API_URL. Analysis will fail explicitly without falling back to demo output.',
    howItWorksTitle: 'How the platform works',
    step1Title: '01. Capture or upload labels',
    step1Body:
      'Photograph the front package and ingredient panel, or try a sample packaged food label.',
    step2Title: '02. Review and confirm ingredients',
    step2Body:
      'Edit OCR-extracted text, add missed items, or remove errors before running analysis.',
    step3Title: '03. Read grounded insights',
    step3Body:
      'Inspect Rasa, Guna, Virya, and Vipaka only where classical evidence exists, plus allergy and seasonal notes.',
    recentScansTitle: 'Recently scanned products',
    recentScansEmptyTitle: 'No scans recorded yet',
    recentScansEmptyBody:
      'Scan a packaged food label or load a sample pantry item to generate your first ingredient report.',
    seasonalCardTitle: 'Seasonal wellness context',
    seasonalLearnCta: 'Read Ritucharya guide',
    viewReport: 'Open report',
    ingredientsUnit: 'ingredients',
    matchedUnit: 'classical matches',
    alertsUnit: 'alerts',
  },
  scan: {
    title: 'Scan Food Product',
    subtitle:
      'Upload or capture front and back label photos, review extracted ingredients, and confirm before analysis.',
    samplesTitle: 'Try a sample packaged label',
    samplesSubtitle: 'Load realistic Demo Mode label data to test editing, confirmation, and analysis.',
    frontLabelTitle: 'Front label (optional)',
    frontLabelHint: 'Helps identify product name and brand.',
    backLabelTitle: 'Ingredient panel (recommended)',
    backLabelHint: 'Focus clearly on the Ingredients list.',
    uploadBtn: 'Upload image',
    cameraBtn: 'Use camera',
    removeImage: 'Remove',
    productNameLabel: 'Product name',
    productNamePlaceholder: 'e.g., Spiced Masala Oats',
    pasteTextLabel: 'Paste or type ingredient list (optional fallback)',
    pasteTextPlaceholder: 'e.g., Rolled Oats, Cumin Powder, Turmeric, Maltodextrin, Citric Acid',
    extractBtn: 'Run OCR Extraction',
    progressLabel: 'Reading label',
    extractedTitle: 'Review & confirm ingredients',
    extractedSubtitle:
      'Edit typos, delete non-ingredient lines, or add missing items before confirming.',
    addIngredientPlaceholder: 'Add missing ingredient (e.g., Black Pepper)',
    addIngredientBtn: 'Add',
    confirmCheckbox:
      'I have reviewed the ingredient list above and confirm it matches the food label for educational analysis.',
    analyzeBtn: 'Confirm Ingredients & Analyze',
    analyzingBtn: 'Running AharaLens AyurParam-2.9B analysis...',
    emptyIngredients: 'No ingredients listed yet. Run OCR extraction on a sample/image or add items manually below.',
    cameraModalTitle: 'Capture label photo',
    capturePhoto: 'Capture photo',
    closeCamera: 'Cancel',
  },
  results: {
    emptyTitle: 'No active ingredient report',
    emptyBody:
      'Scan a packaged food product or select a recent scan from Home to view AharaLens Ayurvedic ingredient insights and safety notes.',
    goToScan: 'Scan a Product',
    reportTitle: 'AharaLens Ingredient Intelligence Report',
    confirmedIngredientsTitle: 'Confirmed ingredients',
    alertsTitle: 'Personal allergy & dietary alerts',
    noAlertsText:
      'No matches against your currently declared allergies or dietary preferences. Always verify the physical package allergen declaration.',
    insightsTitle: 'Ayurvedic ingredient insights',
    verifiedReference: 'Verified classical reference',
    partialVerified: 'Partial verified classical reference',
    demoUnverified: 'DEMO / UNVERIFIED entry',
    noClassicalEntry: 'No classical Ayurvedic entry',
    withheldUnverified: 'Unverified claims withheld',
    withheldClaimsNotice: 'model claim(s) withheld (missing or invalid source ID).',
    pediatricNotice:
      'Personalized food and seasonal wellness recommendations are withheld for profiles under 18. Consult a qualified pediatrician or registered dietitian.',
    rasa: 'Rasa (Taste)',
    guna: 'Guna (Qualities)',
    virya: 'Virya (Potency)',
    vipaka: 'Vipaka (Post-digestive)',
    classicalSources: 'Classical source references',
    seasonalTitle: 'Seasonal & local weather context',
    suggestionsTitle: 'General wellness suggestions',
    limitationsTitle: 'Limitations & uncertainty',
    scanAnother: 'Scan another product',
  },
  profile: {
    title: 'Personal Wellness Profile',
    subtitle:
      'Optional preferences used solely to tailor allergy warnings, dietary flags, and local seasonal context. Never stored as medical records.',
    allergiesTitle: 'Declared food allergies',
    allergiesHint: 'Select any sensitivities to highlight during ingredient reviews.',
    customAllergyPlaceholder: 'Add another ingredient to avoid (e.g., Fenugreek)',
    addAllergyBtn: 'Add',
    dietaryTitle: 'Dietary preferences',
    ageBandTitle: 'Broad age band (optional)',
    cityTitle: 'City or region',
    cityHint: 'Used to fetch local weather and map the current Ayurvedic Ritu.',
    prakritiTitle: 'Previously assessed Prakriti (optional)',
    prakritiNote:
      'Only enter if previously assessed by a qualified practitioner. This platform does not diagnose Prakriti or calculate Dosha levels.',
    saveBtn: 'Save Profile',
    savedBanner: 'Profile saved',
  },
  learn: {
    title: 'Ayurvedic Food Literacy',
    subtitle:
      'Source-backed foundations for understanding Rasa, Guna, Virya, Vipaka, daily rhythm, and seasonal eating.',
    referencePrefix: 'Classical reference:',
  },
};

const HI_STRINGS: AppStrings = {
  brandName: 'आहारलेंस · AharaLens',
  nav: {
    home: 'होम',
    scan: 'स्कैन',
    results: 'रिपोर्ट',
    learn: 'जानें',
    profile: 'प्रोफ़ाइल',
  },
  home: {
    kicker: 'AharaLens – आयुर्वेदिक आहार सामग्री बोध',
    headline: 'अपने पैकेटबंद भोजन की सामग्री को समझें',
    subheadline:
      'पैकेट के आगे और पीछे के लेबल स्कैन करें, सामग्री की पुष्टि करें, और एलर्जी व मौसम संदर्भ के साथ प्रमाण-आधारित आयुर्वेदिक जानकारी पढ़ें।',
    primaryCta: 'खाद्य उत्पाद स्कैन करें',
    secondaryCta: 'अवधारणाएँ जानें',
    languageLabel: 'भाषा',
    demoBannerTitle: 'AharaLens डेवलपमेंट / डेमो मोड सक्रिय',
    demoBannerBody:
      'बाहरी AyurParam-2.9B सर्वर व सत्यापित कोष जुड़ने तक AharaLens स्पष्ट रूप से चिह्नित DEMO / UNVERIFIED संदर्भ सारांशों के साथ डेमो मोड में चल रहा है।',
    liveBannerTitle: 'AharaLens · AyurParam-2.9B सर्वर सक्रिय',
    liveBannerBody:
      'प्रमाण-आधारित सामग्री विश्लेषण के लिए AharaLens कॉन्फ़िगर किए गए बाहरी AyurParam-2.9B सर्वर से जुड़ा हुआ है।',
    misconfiguredBannerTitle: 'AyurParam-2.9B लाइव एंडपॉइंट अप्राप्त',
    misconfiguredBannerBody:
      'AYURPARAM_MODE=live सक्रिय है लेकिन AYURPARAM_API_URL कॉन्फ़िगर नहीं है। विश्लेषण डेमो मोड पर वापस नहीं जाएगा।',
    howItWorksTitle: 'यह प्लेटफ़ॉर्म कैसे काम करता है',
    step1Title: '01. लेबल अपलोड या कैप्चर करें',
    step1Body:
      'उत्पाद के आगे का भाग और सामग्री तालिका अपलोड करें, या सैंपल लेबल आज़माएँ।',
    step2Title: '02. सामग्री की समीक्षा व पुष्टि करें',
    step2Body:
      'विश्लेषण से पहले OCR द्वारा पढ़ी गई सामग्री को सुधारें, जोड़ें या हटाएँ।',
    step3Title: '03. प्रमाण-आधारित रिपोर्ट देखें',
    step3Body:
      'रस, गुण, वीर्य व विपाक केवल शास्त्रीय प्रमाण मिलने पर देखें, साथ ही एलर्जी व ऋतु संदर्भ समझें।',
    recentScansTitle: 'हाल ही में स्कैन किए गए उत्पाद',
    recentScansEmptyTitle: 'अभी कोई स्कैन नहीं है',
    recentScansEmptyBody:
      'अपनी पहली सामग्री रिपोर्ट देखने के लिए कोई खाद्य लेबल स्कैन करें या सैंपल पैकेट चुनें।',
    seasonalCardTitle: 'मौसमी स्वास्थ्य संदर्भ',
    seasonalLearnCta: 'ऋतुचर्या मार्गदर्शिका पढ़ें',
    viewReport: 'रिपोर्ट खोलें',
    ingredientsUnit: 'सामग्री',
    matchedUnit: 'शास्त्रीय मिलान',
    alertsUnit: 'चेतावनी',
  },
  scan: {
    title: 'खाद्य उत्पाद स्कैन करें',
    subtitle:
      'आगे व पीछे के लेबल की फोटो अपलोड करें, निकाली गई सामग्री की समीक्षा करें और विश्लेषण से पहले पुष्टि करें।',
    samplesTitle: 'सैंपल पैकेट लेबल आज़माएँ',
    samplesSubtitle: 'संपादन, पुष्टि और विश्लेषण प्रक्रिया जांचने के लिए डेमो लेबल लोड करें।',
    frontLabelTitle: 'सामने का लेबल (वैकल्पिक)',
    frontLabelHint: 'उत्पाद का नाम पहचानने में सहायक।',
    backLabelTitle: 'सामग्री पैनल (अनुशंसित)',
    backLabelHint: 'Ingredients सूची पर स्पष्ट फ़ोकस रखें।',
    uploadBtn: 'छवि चुनें',
    cameraBtn: 'कैमरा खोलें',
    removeImage: 'हटाएँ',
    productNameLabel: 'उत्पाद का नाम',
    productNamePlaceholder: 'जैसे: मसाला ओट्स',
    pasteTextLabel: 'सामग्री पाठ पेस्ट करें (वैकल्पिक)',
    pasteTextPlaceholder: 'जैसे: रोल्ड ओट्स, जीरा पाउडर, हल्दी, माल्टोडेक्सट्रिन, साइट्रिक एसिड',
    extractBtn: 'OCR द्वारा सामग्री निकालें',
    progressLabel: 'लेबल पढ़ा जा रहा है',
    extractedTitle: 'सामग्री की समीक्षा और पुष्टि करें',
    extractedSubtitle:
      'पुष्टि करने से पहले वर्तनी सुधारें, अनावश्यक पंक्तियाँ हटाएँ या छूटी सामग्री जोड़ें।',
    addIngredientPlaceholder: 'छूटी हुई सामग्री जोड़ें (जैसे: काली मिर्च)',
    addIngredientBtn: 'जोड़ें',
    confirmCheckbox:
      'मैंने ऊपर दी गई सामग्री सूची की समीक्षा कर ली है और शैक्षिक विश्लेषण के लिए इसकी पुष्टि करता/करती हूँ।',
    analyzeBtn: 'सामग्री की पुष्टि करें व विश्लेषण करें',
    analyzingBtn: 'AharaLens AyurParam-2.9B विश्लेषण जारी है...',
    emptyIngredients: 'अभी कोई सामग्री सूचीबद्ध नहीं है। सैंपल/छवि पर OCR चलाएँ या नीचे स्वयं जोड़ें।',
    cameraModalTitle: 'लेबल फोटो कैप्चर करें',
    capturePhoto: 'फोटो लें',
    closeCamera: 'रद्द करें',
  },
  results: {
    emptyTitle: 'अभी कोई सक्रिय रिपोर्ट नहीं है',
    emptyBody:
      'AharaLens आयुर्वेदिक सामग्री जानकारी और सुरक्षा नोट्स देखने के लिए कोई खाद्य उत्पाद स्कैन करें या होम से पिछला स्कैन चुनें।',
    goToScan: 'उत्पाद स्कैन करें',
    reportTitle: 'AharaLens सामग्री विश्लेषण रिपोर्ट',
    confirmedIngredientsTitle: 'पुष्ट की गई सामग्री',
    alertsTitle: 'व्यक्तिगत एलर्जी व आहार चेतावनियाँ',
    noAlertsText:
      'आपकी घोषित एलर्जी या आहार प्राथमिकता से कोई टकराव नहीं मिला। कृपया पैकेट पर एलर्जी चेतावनी स्वयं अवश्य जाँचें।',
    insightsTitle: 'आयुर्वेदिक सामग्री विवरण',
    verifiedReference: 'सत्यापित शास्त्रीय संदर्भ',
    partialVerified: 'आंशिक सत्यापित शास्त्रीय प्रमाण',
    demoUnverified: 'DEMO / UNVERIFIED प्रविष्टि',
    noClassicalEntry: 'शास्त्रीय आयुर्वेदिक प्रविष्टि नहीं',
    withheldUnverified: 'असत्यापित दावे रोके गए',
    withheldClaimsNotice: 'मॉडल दावे वैध स्रोत ID के अभाव में रोक दिए गए।',
    pediatricNotice:
      '18 वर्ष से कम आयु के उपयोगकर्ताओं के लिए व्यक्तिगत आहार व मौसमी सुझाव प्रदर्शित नहीं किए जाते। कृपया बाल रोग विशेषज्ञ से परामर्श लें।',
    rasa: 'रस (स्वाद)',
    guna: 'गुण',
    virya: 'वीर्य',
    vipaka: 'विपाक',
    classicalSources: 'शास्त्रीय ग्रंथ संदर्भ',
    seasonalTitle: 'मौसम व ऋतु संदर्भ',
    suggestionsTitle: 'सामान्य स्वास्थ्य सुझाव',
    limitationsTitle: 'सीमाएँ और अनिश्चितता सूचना',
    scanAnother: 'नया उत्पाद स्कैन करें',
  },
  profile: {
    title: 'व्यक्तिगत आहार प्रोफ़ाइल',
    subtitle:
      'केवल एलर्जी चेतावनी, आहार प्राथमिकता और स्थानीय ऋतु संदर्भ दिखाने के लिए वैकल्पिक जानकारी। यह चिकित्सीय रिकॉर्ड नहीं है।',
    allergiesTitle: 'घोषित खाद्य एलर्जी',
    allergiesHint: 'स्कैन रिपोर्ट में चिह्नित करने के लिए संवेदनशीलता चुनें।',
    customAllergyPlaceholder: 'अन्य सामग्री जोड़ें (जैसे: मेथी)',
    addAllergyBtn: 'जोड़ें',
    dietaryTitle: 'आहार प्राथमिकताएँ',
    ageBandTitle: 'आयु वर्ग (वैकल्पिक)',
    cityTitle: 'शहर / क्षेत्र',
    cityHint: 'स्थानीय मौसम और वर्तमान आयुर्वेदिक ऋतु जानने के लिए उपयोगी।',
    prakritiTitle: 'पूर्व-आकलित प्रकृति (वैकल्पिक)',
    prakritiNote:
      'केवल तभी चुनें जब किसी योग्य वैद्य/चिकित्सक द्वारा पूर्व में आकलन किया गया हो। यह प्लेटफ़ॉर्म प्रकृति या दोष का निदान नहीं करता।',
    saveBtn: 'प्रोफ़ाइल सहेजें',
    savedBanner: 'प्रोफ़ाइल सहेजी गई',
  },
  learn: {
    title: 'आयुर्वेदिक आहार शिक्षा',
    subtitle:
      'रस, गुण, वीर्य, विपाक, दिनचर्या और ऋतुचर्या को समझने के लिए ग्रंथ-आधारित परिचय।',
    referencePrefix: 'शास्त्रीय संदर्भ:',
  },
};

export function getStrings(lang: Language): AppStrings {
  return lang === 'hi' ? HI_STRINGS : EN_STRINGS;
}
