import type { Language } from '../types/ayurveda';

export interface AppStrings {
  brandName: string;
  nav: {
    home: string;
    scan: string;
    results: string;
    learn: string;
    profile: string;
    reportIssue: string;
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
    greetingPrefix: string;
  };
  landing: {
    publicBadge: string;
    kicker: string;
    headline: string;
    subheadline: string;
    signInCta: string;
    getStartedCta: string;
    exploreLearnGuestCta: string;
    trySamplesGuestCta: string;
    guestNotice: string;
    seasonalCardTitle: string;
    seasonalFallbackDesc: string;
    workflowTitle: string;
    workflowScanTitle: string;
    workflowScanBody: string;
    workflowUnderstandTitle: string;
    workflowUnderstandBody: string;
    workflowContextualizeTitle: string;
    workflowContextualizeBody: string;
    pillarAyurvedaTitle: string;
    pillarAyurvedaBody: string;
    pillarAllergyTitle: string;
    pillarAllergyBody: string;
    pillarSeasonalTitle: string;
    pillarSeasonalBody: string;
    guestSamplesTitle: string;
    guestSamplesSubtitle: string;
  };
  onboarding: {
    badge: string;
    title: string;
    subtitle: string;
    signedInEmailLabel: string;
    whyTitle: string;
    whyBody: string;
    basicsTitle: string;
    displayNameLabel: string;
    displayNamePlaceholder: string;
    displayNameHint: string;
    preferredLanguageLabel: string;
    optionalTitle: string;
    optionalSubtitle: string;
    consentLabel: string;
    completeBtn: string;
    skipOptionalBtn: string;
    displayNameRequiredError: string;
    consentRequiredError: string;
    saveError: string;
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
    insightsSubtitle: string;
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
    analysisSummaryTitle: string;
    analysisSummarySubtitle: string;
    summaryRecognizedLabel: string;
    summaryPrimaryVerifiedLabel: string;
    summarySecondarySourceLabel: string;
    summaryUnknownUnverifiedLabel: string;
    summaryAllergyMatchesLabel: string;
    summaryDietaryAlertsLabel: string;
    summaryOcrUncertaintiesLabel: string;
    summaryWeatherStatusLabel: string;
    summaryNoUncertainties: string;
    summaryNoneMatched: string;
    summaryWeatherOpenMeteo: string;
    summaryWeatherBackup: string;
    summaryWeatherUnavailable: string;
    separationTitle: string;
    separationBody: string;
    expandPassportBtn: string;
    collapsePassportBtn: string;
    passportBotanicalLabel: string;
    passportSanskritLabel: string;
    passportNotRecorded: string;
    labelFactsTitle: string;
    modernNutritionTitle: string;
    classicalEvidenceTitle: string;
    labelRawEntry: string;
    labelCategory: string;
    labelAllergens: string;
    labelCrossContact: string;
    nutritionVegan: string;
    nutritionVegetarian: string;
    nutritionJain: string;
    nutritionAddedSugar: string;
    nutritionHighSodium: string;
    nutritionCaffeine: string;
    triStateYes: string;
    triStateNo: string;
    triStateUnknown: string;
    propStatusVerifiedPrimary: string;
    propStatusSecondaryDataset: string;
    propStatusDemoUnverified: string;
    propStatusNoReference: string;
    inspectPropertySourceBtn: string;
    hidePropertySourceBtn: string;
    sourceTextNameLabel: string;
    sourceEditionLabel: string;
    sourceSthanaLabel: string;
    sourceChapterLabel: string;
    sourcePassageIdLabel: string;
    sourceRecordIdLabel: string;
    sourceSanskritPassageLabel: string;
    sourceGlossLabel: string;
    sourceUrlLabel: string;
    viewOriginalSourceBtn: string;
    sourceUrlMissingNote: string;
    sourceLicenseLabel: string;
    missingPropertyNote: string;
    whySeeingTitle: string;
    whySeeingSubtitle: string;
    whyExpandBtn: string;
    whyCollapseBtn: string;
    contextDietaryLabel: string;
    contextAllergiesLabel: string;
    contextAgeBandLabel: string;
    contextPrakritiLabel: string;
    contextLocationLabel: string;
    contextWeatherLabel: string;
    contextRituLabel: string;
    contextUnusedValue: string;
    factorTraditionalTextual: string;
    factorUserPreference: string;
    factorMeteorological: string;
    factorDeterministicSafety: string;
    suggestionAppliedFactorsLabel: string;
    suggestionSourceIdsLabel: string;
    suggestionNoSpecificSourceId: string;
    sourcesRegisterTitle: string;
    sourcesRegisterEmpty: string;
    classicalNotClinicalNote: string;
  };
  profile: {
    title: string;
    subtitle: string;
    accountEmailLabel: string;
    signOutBtn: string;
    basicsTitle: string;
    displayNameTitle: string;
    displayNamePlaceholder: string;
    displayNameRequired: string;
    preferredLanguageTitle: string;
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
    dangerZoneTitle: string;
    dangerZoneBody: string;
    deleteDataBtn: string;
    deleteConfirmPrompt: string;
    deleteConfirmBtn: string;
    deleteCancelBtn: string;
    deletingBtn: string;
  };
  learn: {
    title: string;
    subtitle: string;
    referencePrefix: string;
    audioSectionLabel: string;
    playBtn: string;
    pauseBtn: string;
    replayBtn: string;
    showScriptBtn: string;
    hideScriptBtn: string;
    playingStatus: string;
    pausedStatus: string;
    stoppedStatus: string;
    missingAssetFallback: string;
  };
  reportIssue: {
    title: string;
    subtitle: string;
    whenTitle: string;
    whenIntro: string;
    whenExamples: string[];
    medicalNotice: string;
    readyTitle: string;
    readyIntro: string;
    checklistProgressSuffix: string;
    groupProductTitle: string;
    groupProductItems: string[];
    groupEvidenceTitle: string;
    groupEvidenceItems: string[];
    groupIncidentTitle: string;
    groupIncidentItems: string[];
    readyNotAllMandatoryNote: string;
    readyFaqFormatsNote: string;
    readyPrivacyNote: string;
    howTitle: string;
    howIntro: string;
    openOfficialPortalCta: string;
    resourcesTitle: string;
    resourcesSubtitle: string;
    helplineTitle: string;
    helpdeskEmailLabel: string;
    helpdeskNote: string;
    afterTitle: string;
    afterIntro: string;
    afterSteps: string[];
    afterNoGuaranteeNote: string;
    disclaimerTitle: string;
    disclaimerBody: string;
    disclaimerSecondaryNote: string;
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
    reportIssue: 'Report Issue',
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
    greetingPrefix: 'Namaste',
  },
  landing: {
    publicBadge: 'Public Preview · Guest Explore Available',
    kicker: 'AharaLens · Ayurvedic Food Ingredient Intelligence',
    headline: 'Understand your packaged food with classical clarity',
    subheadline:
      'Scan front and back labels, verify extracted ingredients, and explore evidence-grounded Ayurvedic Dravyaguna attributes alongside personal allergy and local seasonal context.',
    signInCta: 'Sign In with Google',
    getStartedCta: 'Get Started',
    exploreLearnGuestCta: 'Explore Learn as Guest',
    trySamplesGuestCta: 'Try Sample Demonstrations',
    guestNotice:
      'Guests can explore the Learn section and sample pantry demonstrations without an account. Sign in with Google to save your private profile, allergy preferences, and scan history.',
    seasonalCardTitle: 'Seasonal Ritu & Weather Context',
    seasonalFallbackDesc:
      'Discover how local climate and the traditional six-season Ayurvedic Ritu calendar inform everyday food choices.',
    workflowTitle: 'Scan, Understand and Contextualize',
    workflowScanTitle: '01. Scan',
    workflowScanBody:
      'Capture or upload packaged food labels, review OCR-extracted text, and confirm every ingredient before analysis.',
    workflowUnderstandTitle: '02. Understand',
    workflowUnderstandBody:
      'Inspect Rasa, Guna, Virya, and Vipaka strictly when classical source records exist, with explicit uncertainty where data is absent.',
    workflowContextualizeTitle: '03. Contextualize',
    workflowContextualizeBody:
      'Apply declared allergies, dietary preferences, pediatric safeguards, and local weather plus Ritu context.',
    pillarAyurvedaTitle: 'Evidence-grounded Ayurvedic insight',
    pillarAyurvedaBody:
      'Classical ingredient summaries remain visibly labelled with source references and never fabricate attributes for modern additives.',
    pillarAllergyTitle: 'Allergy-aware personalization',
    pillarAllergyBody:
      'Cross-contact statements and declared allergens stay deterministic so seasonal tips never override your food safety restrictions.',
    pillarSeasonalTitle: 'Seasonal wellness context',
    pillarSeasonalBody:
      'Live local weather via Open-Meteo and WeatherAPI fallback combines with traditional Ritu guidance for your city.',
    guestSamplesTitle: 'Explore sample demonstrations as a guest',
    guestSamplesSubtitle:
      'Preview real ingredient analysis and allergy checks on sample labels without creating an account.',
  },
  onboarding: {
    badge: 'First-Time Account Setup',
    title: 'Welcome to AharaLens',
    subtitle:
      'Complete this quick one-time setup so AharaLens can personalize your greeting, allergy warnings, and local seasonal Ritu context.',
    signedInEmailLabel: 'Signed in as',
    whyTitle: 'Why we ask for these details & privacy boundaries',
    whyBody:
      'Your display name, preferred language, city, and optional dietary or allergy preferences are stored privately under your own account to highlight sensitivities and local seasonal context. AharaLens does not collect medical histories, medications, or clinical records, and never diagnoses Prakriti automatically.',
    basicsTitle: 'Account basics',
    displayNameLabel: 'Display name (required)',
    displayNamePlaceholder: 'Enter your preferred name (e.g., Soham)',
    displayNameHint: 'Used for your personalized Namaste greeting on Home.',
    preferredLanguageLabel: 'Preferred language',
    optionalTitle: 'Optional personalization (skippable)',
    optionalSubtitle:
      'You can skip any optional food preference below and update everything later in Profile.',
    consentLabel:
      'I understand AharaLens provides educational Ayurvedic food literacy only (not medical advice) and consent to saving my profile settings in my private account.',
    completeBtn: 'Save Profile & Continue',
    skipOptionalBtn: 'Skip Optional Questions & Continue',
    displayNameRequiredError: 'Please enter a display name before continuing.',
    consentRequiredError: 'Please check the consent box before saving your profile.',
    saveError: 'Unable to save your onboarding profile right now. Please try again.',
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
    insightsTitle: 'Ingredient Evidence Passports',
    insightsSubtitle:
      'Expand any ingredient passport to inspect product-label facts, modern dietary indicators, and independent per-property Ayurvedic source records.',
    verifiedReference: 'Verified primary-source evidence',
    partialVerified: 'Partial verified primary-source reference',
    demoUnverified: 'Unverified/demo record',
    noClassicalEntry: 'No verified reference available',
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
    limitationsTitle: 'Sources and limitations',
    scanAnother: 'Scan another product',
    analysisSummaryTitle: 'Your Analysis Summary',
    analysisSummarySubtitle:
      'Factual summary of what this scan established without fabricated confidence scores or overall safety ratings.',
    summaryRecognizedLabel: 'Recognized ingredients',
    summaryPrimaryVerifiedLabel: 'Primary-source verified ingredients',
    summarySecondarySourceLabel: 'Secondary dataset references',
    summaryUnknownUnverifiedLabel: 'Unverified / unknown / no-reference items',
    summaryAllergyMatchesLabel: 'Declared allergy matches',
    summaryDietaryAlertsLabel: 'Dietary preference alerts',
    summaryOcrUncertaintiesLabel: 'OCR & extraction uncertainties',
    summaryWeatherStatusLabel: 'Seasonal & weather data availability',
    summaryNoUncertainties: 'No additional OCR extraction warnings reported for this confirmed list.',
    summaryNoneMatched: 'None matched',
    summaryWeatherOpenMeteo: 'Live weather via Open-Meteo primary provider',
    summaryWeatherBackup: 'Live weather via WeatherAPI backup provider',
    summaryWeatherUnavailable: 'Weather unavailable, showing Calendar Ritu only',
    separationTitle: 'Evidence & safety boundary',
    separationBody:
      'Classical Ayurvedic citations, modern nutrition flags, product-label text, personal allergy alerts, and weather observations are evaluated separately. A classical textual reference is not proof of clinical efficacy or universal safety, is not a modern medical benefit, and never overrides allergy or safety rules.',
    expandPassportBtn: 'Inspect Evidence Passport',
    collapsePassportBtn: 'Hide Evidence Passport',
    passportBotanicalLabel: 'Botanical name',
    passportSanskritLabel: 'Sanskrit equivalent',
    passportNotRecorded: 'Not recorded',
    labelFactsTitle: 'Product-label facts',
    modernNutritionTitle: 'Modern dietary & nutrition indicators',
    classicalEvidenceTitle: 'Classical Ayurvedic properties (independent per-property verification)',
    labelRawEntry: 'Label entry',
    labelCategory: 'Classification',
    labelAllergens: 'Detected allergens',
    labelCrossContact: 'Cross-contact allergens',
    nutritionVegan: 'Vegan',
    nutritionVegetarian: 'Vegetarian',
    nutritionJain: 'Jain-friendly',
    nutritionAddedSugar: 'Added sugar indicator',
    nutritionHighSodium: 'High sodium indicator',
    nutritionCaffeine: 'Caffeine indicator',
    triStateYes: 'Yes',
    triStateNo: 'No',
    triStateUnknown: 'Unknown',
    propStatusVerifiedPrimary: 'Verified primary-source evidence',
    propStatusSecondaryDataset: 'Secondary dataset reference',
    propStatusDemoUnverified: 'Unverified/demo record',
    propStatusNoReference: 'No verified reference available',
    inspectPropertySourceBtn: 'Inspect supporting source & passage',
    hidePropertySourceBtn: 'Hide source details',
    sourceTextNameLabel: 'Text / dataset',
    sourceEditionLabel: 'Edition',
    sourceSthanaLabel: 'Sthana / section',
    sourceChapterLabel: 'Chapter',
    sourcePassageIdLabel: 'Verse / passage ID',
    sourceRecordIdLabel: 'Corpus evidence ID',
    sourceSanskritPassageLabel: 'Original Sanskrit passage',
    sourceGlossLabel: 'Explanatory gloss',
    sourceUrlLabel: 'Source URL',
    viewOriginalSourceBtn: 'View Original Source',
    sourceUrlMissingNote:
      'No verified external URL is attached to this record. Showing available bibliographic details without inventing a link.',
    sourceLicenseLabel: 'Licence & attribution',
    missingPropertyNote:
      'Missing or ungrounded properties are explicitly marked unavailable and are never inferred from other Dravyaguna attributes.',
    whySeeingTitle: 'Why am I seeing these suggestions?',
    whySeeingSubtitle:
      'Transparent breakdown of only the user preferences, weather readings, classical context, and safety rules actually used.',
    whyExpandBtn: 'Show personalization details',
    whyCollapseBtn: 'Hide personalization details',
    contextDietaryLabel: 'Declared dietary preferences used',
    contextAllergiesLabel: 'Declared food allergies checked',
    contextAgeBandLabel: 'Age band applied',
    contextPrakritiLabel: 'Self-reported Prakriti applied',
    contextLocationLabel: 'Selected location',
    contextWeatherLabel: 'Observed weather reading',
    contextRituLabel: 'Traditional Ayurvedic Ritu',
    contextUnusedValue: 'Not used or not provided',
    factorTraditionalTextual: 'Traditional textual context',
    factorUserPreference: 'User-provided preferences',
    factorMeteorological: 'Meteorological information',
    factorDeterministicSafety: 'Deterministic safety restrictions',
    suggestionAppliedFactorsLabel: 'Factors applied',
    suggestionSourceIdsLabel: 'Supporting source IDs',
    suggestionNoSpecificSourceId: 'General literacy rule (no verse ID claimed)',
    sourcesRegisterTitle: 'Traceable evidence records referenced in this report',
    sourcesRegisterEmpty: 'No corpus source records were attached to items in this report.',
    classicalNotClinicalNote:
      'Classical textual references describe traditional Dravyaguna terminology only. They do not establish clinical efficacy, cannot treat or prevent disease, and never supersede allergy warnings.',
  },
  profile: {
    title: 'Personal Wellness Profile',
    subtitle:
      'Optional preferences used solely to tailor allergy warnings, dietary flags, and local seasonal context. Never stored as medical records.',
    accountEmailLabel: 'Google Account',
    signOutBtn: 'Sign Out',
    basicsTitle: 'Identity & language preference',
    displayNameTitle: 'Display name',
    displayNamePlaceholder: 'Enter your display name',
    displayNameRequired: 'Display name cannot be empty.',
    preferredLanguageTitle: 'Preferred language',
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
    dangerZoneTitle: 'Data & account storage control',
    dangerZoneBody:
      'You can permanently delete your stored profile document and all saved scan summaries from Cloud Firestore at any time.',
    deleteDataBtn: 'Delete Stored Profile & Scan History',
    deleteConfirmPrompt:
      'This will permanently erase your saved profile and all scan history from Cloud Firestore and sign you out. Continue?',
    deleteConfirmBtn: 'Yes, Delete My Data',
    deleteCancelBtn: 'Cancel',
    deletingBtn: 'Deleting stored data...',
  },
  learn: {
    title: 'Ayurvedic Food Literacy',
    subtitle:
      'Source-backed foundations for understanding Rasa, Guna, Virya, Vipaka, daily rhythm, and seasonal eating.',
    referencePrefix: 'Classical reference:',
    audioSectionLabel: 'Audio',
    playBtn: 'Play',
    pauseBtn: 'Pause',
    replayBtn: 'Replay',
    showScriptBtn: 'Read audio script',
    hideScriptBtn: 'Hide audio script',
    playingStatus: 'Playing',
    pausedStatus: 'Paused',
    stoppedStatus: 'Ready',
    missingAssetFallback:
      'The local MP3 file for this concept could not be played. Read the approved educational transcript below.',
  },
  reportIssue: {
    title: 'Report a Food Issue',
    subtitle:
      'Know what information to collect and where to report food safety concerns to the appropriate authorities.',
    whenTitle: 'When should you report?',
    whenIntro:
      'You can report food safety or labelling concerns directly to official food authorities in situations such as the following:',
    whenExamples: [
      'Spoiled or contaminated packaged food.',
      'Unusual smell, taste or visible contamination.',
      'Damaged, leaking or tampered packaging.',
      'Misleading food labels or undeclared ingredients.',
      'Suspected adulteration.',
      'Food hygiene concerns at restaurants or food premises.',
      'Food safety issues with online food delivery.',
    ],
    medicalNotice:
      'Serious symptoms after consuming food require appropriate medical attention. A complaint through the portal is not a substitute for medical care.',
    readyTitle: 'What should you keep ready?',
    readyIntro:
      'Gathering product details, photos, and incident notes in advance makes filing on the official government portal smoother. You can check off items below as you prepare them.',
    checklistProgressSuffix: 'prepared',
    groupProductTitle: 'A. Product Details',
    groupProductItems: [
      'Product name and brand.',
      'Batch or lot number.',
      'Manufacturing and expiry dates, where available.',
      'FSSAI licence or registration number.',
      'Ingredient and allergen label.',
      'Purchase date and place.',
    ],
    groupEvidenceTitle: 'B. Supporting Evidence',
    groupEvidenceItems: [
      'Clear photographs of the product.',
      'Front and back packaging images.',
      'Close-up of the batch number and expiry date.',
      'Photographs showing contamination, damage or defects, if applicable.',
      'Purchase bill or receipt.',
      'Order confirmation for online purchases.',
      'Relevant details of the incident.',
    ],
    groupIncidentTitle: 'C. Incident Details',
    groupIncidentItems: [
      'What happened?',
      'When and where was it noticed?',
      'Whether the product was opened or consumed.',
      'Whether anyone experienced symptoms.',
      'Relevant contact or seller details.',
    ],
    readyNotAllMandatoryNote:
      'These are useful items to prepare and not all are mandatory requirements for every complaint.',
    readyFaqFormatsNote:
      'FSSAI official complaint guidance advises attaching product photos and purchase bills, and the portal supports JPG, JPEG, and PNG supporting documents.',
    readyPrivacyNote:
      'Keep your notes focused on the food incident. Avoid sharing unnecessary sensitive personal medical records anywhere.',
    howTitle: 'How to file a complaint',
    howIntro:
      'Follow the official FSSAI Food Safety Connect consumer workflow below. AharaLens does not submit complaints internally, so clicking the portal button opens the official government website in a new tab.',
    openOfficialPortalCta: 'Open Official FSSAI Complaint Portal',
    resourcesTitle: 'Official Government Resources',
    resourcesSubtitle:
      'Use only official FSSAI portals, helpline numbers, and helpdesk channels to register, understand, or track food safety grievances.',
    helplineTitle: 'FSSAI Toll-Free Helpline',
    helpdeskEmailLabel: 'Official FoSCoS Helpdesk Email',
    helpdeskNote: 'Use official FSSAI helpline and helpdesk channels for grievance assistance and portal queries.',
    afterTitle: 'What happens after filing?',
    afterIntro:
      'According to FSSAI Food Safety Connect consumer guidance, complaints follow an official review and routing flow:',
    afterSteps: [
      'Your submitted concern is logged with a complaint reference number for tracking.',
      'Complaints are reviewed and routed to the concerned Food Business Operator (FBO) and/or State Food Safety Commissioner depending on the nature of the issue.',
      'You can check progress and updates on the portal using your reference number.',
      'Unresolved matters follow the escalation path through Food Safety Authorities and FSSAI as described in official guidance.',
    ],
    afterNoGuaranteeNote:
      'AharaLens does not control government review queues and does not guarantee any specific response time, resolution timeframe, or outcome.',
    disclaimerTitle: 'Important Disclaimers',
    disclaimerBody:
      "AharaLens provides educational guidance to help users understand the official complaint process. It does not represent FSSAI, verify or investigate complaints, submit complaints on your behalf, or guarantee a government response. Always check the official authority's latest instructions.",
    disclaimerSecondaryNote:
      'AharaLens does not collect or store complaint submissions or sensitive medical details on this page.',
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
    reportIssue: 'समस्या रिपोर्ट',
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
    greetingPrefix: 'नमस्ते',
  },
  landing: {
    publicBadge: 'सार्वजनिक पूर्वावलोकन · अतिथि मोड उपलब्ध',
    kicker: 'AharaLens · आयुर्वेदिक आहार सामग्री बोध',
    headline: 'शास्त्रीय स्पष्टता के साथ अपने पैकेटबंद भोजन को समझें',
    subheadline:
      'पैकेट के आगे और पीछे के लेबल स्कैन करें, सामग्री की पुष्टि करें, और एलर्जी व स्थानीय मौसम संदर्भ के साथ प्रमाण-आधारित आयुर्वेदिक जानकारी पढ़ें।',
    signInCta: 'Google से साइन इन करें',
    getStartedCta: 'शुरू करें',
    exploreLearnGuestCta: 'अतिथि के रूप में जानें देखें',
    trySamplesGuestCta: 'सैंपल डेमो आज़माएँ',
    guestNotice:
      'अतिथि बिना खाते के जानें अनुभाग और सैंपल डेमो देख सकते हैं। अपनी निजी प्रोफ़ाइल, एलर्जी प्राथमिकताएँ और स्कैन इतिहास सहेजने के लिए Google से साइन इन करें।',
    seasonalCardTitle: 'मौसमी ऋतु व मौसम संदर्भ',
    seasonalFallbackDesc:
      'जानें कि स्थानीय मौसम और पारंपरिक षड्ऋतु कैलेंडर दैनिक आहार चयन को कैसे संदर्भ देते हैं।',
    workflowTitle: 'स्कैन करें, समझें और संदर्भ जोड़ें',
    workflowScanTitle: '01. स्कैन',
    workflowScanBody:
      'पैकेटबंद खाद्य लेबल अपलोड करें, OCR से पढ़े गए पाठ की समीक्षा करें और विश्लेषण से पहले पुष्टि करें।',
    workflowUnderstandTitle: '02. समझें',
    workflowUnderstandBody:
      'रस, गुण, वीर्य और विपाक केवल शास्त्रीय संदर्भ उपलब्ध होने पर देखें, अन्यथा स्पष्ट अनिश्चितता पढ़ें।',
    workflowContextualizeTitle: '03. संदर्भ जोड़ें',
    workflowContextualizeBody:
      'अपनी घोषित एलर्जी, आहार प्राथमिकताएँ, बाल सुरक्षा नीति और स्थानीय मौसम व ऋतु संदर्भ लागू करें।',
    pillarAyurvedaTitle: 'प्रमाण-आधारित आयुर्वेदिक जानकारी',
    pillarAyurvedaBody:
      'शास्त्रीय सामग्री सारांश स्रोत संदर्भों के साथ चिह्नित रहते हैं और आधुनिक योजकों के लिए कोई अनुमानित गुण नहीं बनाए जाते।',
    pillarAllergyTitle: 'एलर्जी-सचेत निजीकरण',
    pillarAllergyBody:
      'क्रॉस-कॉन्टैक्ट चेतावनी और घोषित एलर्जी हमेशा प्राथमिकता पर रहती हैं ताकि मौसमी सुझाव सुरक्षा नियमों को कभी पार न करें।',
    pillarSeasonalTitle: 'मौसमी स्वास्थ्य संदर्भ',
    pillarSeasonalBody:
      'Open-Meteo और WeatherAPI बैकअप से प्राप्त स्थानीय मौसम आपके शहर के पारंपरिक ऋतु कैलेंडर से जुड़ता है।',
    guestSamplesTitle: 'अतिथि के रूप में सैंपल डेमो देखें',
    guestSamplesSubtitle:
      'खाता बनाए बिना सैंपल लेबल पर सामग्री विश्लेषण और एलर्जी जांच का अनुभव करें।',
  },
  onboarding: {
    badge: 'प्रारंभिक खाता सेटअप',
    title: 'AharaLens में आपका स्वागत है',
    subtitle:
      'यह एक बार की संक्षिप्त सेटअप प्रक्रिया पूरी करें ताकि AharaLens आपका अभिवादन, एलर्जी चेतावनी और स्थानीय ऋतु संदर्भ तैयार कर सके।',
    signedInEmailLabel: 'साइन-इन खाता',
    whyTitle: 'हम यह जानकारी क्यों मांगते हैं और गोपनीयता सीमाएँ',
    whyBody:
      'आपका नाम, पसंदीदा भाषा, शहर और वैकल्पिक आहार या एलर्जी जानकारी केवल एलर्जी चेतावनी और स्थानीय मौसमी संदर्भ दिखाने के लिए आपके निजी खाते में सहेजी जाती है। AharaLens चिकित्सा इतिहास या दवाएँ नहीं मांगता और प्रकृति का स्वतः निदान नहीं करता।',
    basicsTitle: 'बुनियादी जानकारी',
    displayNameLabel: 'प्रदर्शित नाम (अनिवार्य)',
    displayNamePlaceholder: 'अपना नाम लिखें (जैसे: Soham)',
    displayNameHint: 'होम पृष्ठ पर आपके व्यक्तिगत नमस्ते अभिवादन के लिए उपयोग होता है।',
    preferredLanguageLabel: 'पसंदीदा भाषा',
    optionalTitle: 'वैकल्पिक प्राथमिकताएँ (छोड़ सकते हैं)',
    optionalSubtitle:
      'आप नीचे कोई भी वैकल्पिक विकल्प छोड़ सकते हैं और बाद में प्रोफ़ाइल में कभी भी बदल सकते हैं।',
    consentLabel:
      'मैं समझता/समझती हूँ कि AharaLens केवल शैक्षिक आयुर्वेदिक आहार जानकारी देता है (चिकित्सीय सलाह नहीं) और अपनी प्रोफ़ाइल सेटिंग्स मेरे निजी खाते में सहेजने की सहमति देता/देती हूँ।',
    completeBtn: 'प्रोफ़ाइल सहेजें और आगे बढ़ें',
    skipOptionalBtn: 'वैकल्पिक प्रश्न छोड़ें व आगे बढ़ें',
    displayNameRequiredError: 'आगे बढ़ने से पहले कृपया अपना नाम दर्ज करें।',
    consentRequiredError: 'प्रोफ़ाइल सहेजने से पहले कृपया सहमति बॉक्स चुनें।',
    saveError: 'अभी आपकी प्रोफ़ाइल सहेजी नहीं जा सकी। कृपया पुनः प्रयास करें।',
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
    insightsTitle: 'सामग्री प्रमाण पासपोर्ट',
    insightsSubtitle:
      'किसी भी सामग्री का पासपोर्ट खोलकर लेबल तथ्य, आधुनिक आहार संकेतक और प्रत्येक आयुर्वेदिक गुण के स्वतंत्र स्रोत रिकॉर्ड देखें।',
    verifiedReference: 'सत्यापित प्राथमिक-स्रोत प्रमाण',
    partialVerified: 'आंशिक सत्यापित प्राथमिक-स्रोत संदर्भ',
    demoUnverified: 'असत्यापित / डेमो रिकॉर्ड',
    noClassicalEntry: 'कोई सत्यापित संदर्भ उपलब्ध नहीं',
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
    limitationsTitle: 'स्रोत और सीमाएँ',
    scanAnother: 'नया उत्पाद स्कैन करें',
    analysisSummaryTitle: 'आपका विश्लेषण सारांश',
    analysisSummarySubtitle:
      'बिना किसी कृत्रिम प्रतिशत या सुरक्षा स्कोर के इस विश्लेषण में स्थापित तथ्यों का स्पष्ट विवरण।',
    summaryRecognizedLabel: 'पहचानी गई सामग्री',
    summaryPrimaryVerifiedLabel: 'प्राथमिक-स्रोत सत्यापित सामग्री',
    summarySecondarySourceLabel: 'द्वितीयक डेटासेट संदर्भ',
    summaryUnknownUnverifiedLabel: 'असत्यापित / अज्ञात / संदर्भ-रहित घटक',
    summaryAllergyMatchesLabel: 'घोषित एलर्जी मिलान',
    summaryDietaryAlertsLabel: 'आहार प्राथमिकता चेतावनियाँ',
    summaryOcrUncertaintiesLabel: 'OCR व निष्कर्षण अनिश्चितताएँ',
    summaryWeatherStatusLabel: 'मौसम व ऋतु डेटा स्थिति',
    summaryNoUncertainties: 'इस पुष्ट सूची के लिए कोई अतिरिक्त OCR चेतावनी दर्ज नहीं हुई।',
    summaryNoneMatched: 'कोई टकराव नहीं',
    summaryWeatherOpenMeteo: 'Open-Meteo प्राथमिक प्रदाता से लाइव मौसम',
    summaryWeatherBackup: 'WeatherAPI बैकअप प्रदाता से लाइव मौसम',
    summaryWeatherUnavailable: 'मौसम डेटा उपलब्ध नहीं, केवल कैलेंडर ऋतु संदर्भ',
    separationTitle: 'प्रमाण और सुरक्षा सीमा',
    separationBody:
      'शास्त्रीय आयुर्वेदिक संदर्भ, आधुनिक पोषण संकेतक, उत्पाद लेबल तथ्य, व्यक्तिगत एलर्जी अलर्ट और मौसम अवलोकन अलग-अलग रखे जाते हैं। कोई भी शास्त्रीय उद्धरण नैदानिक प्रभाव या पूर्ण सुरक्षा का प्रमाण नहीं है और कभी एलर्जी या सुरक्षा नियमों से ऊपर नहीं हो सकता।',
    expandPassportBtn: 'प्रमाण पासपोर्ट देखें',
    collapsePassportBtn: 'प्रमाण पासपोर्ट छिपाएँ',
    passportBotanicalLabel: 'वानस्पतिक नाम',
    passportSanskritLabel: 'संस्कृत नाम',
    passportNotRecorded: 'दर्ज नहीं',
    labelFactsTitle: 'उत्पाद लेबल तथ्य',
    modernNutritionTitle: 'आधुनिक आहार व पोषण संकेतक',
    classicalEvidenceTitle: 'शास्त्रीय आयुर्वेदिक गुण (प्रत्येक गुण का स्वतंत्र सत्यापन)',
    labelRawEntry: 'लेबल पाठ',
    labelCategory: 'वर्गीकरण',
    labelAllergens: 'पहचाने गए एलर्जन',
    labelCrossContact: 'क्रॉस-कॉन्टैक्ट एलर्जन',
    nutritionVegan: 'वीगन (Vegan)',
    nutritionVegetarian: 'शाकाहारी',
    nutritionJain: 'जैन अनुकूल',
    nutritionAddedSugar: 'अतिरिक्त शर्करा संकेत',
    nutritionHighSodium: 'उच्च सोडियम संकेत',
    nutritionCaffeine: 'कैफ़ीन संकेत',
    triStateYes: 'हाँ',
    triStateNo: 'नहीं',
    triStateUnknown: 'अज्ञात',
    propStatusVerifiedPrimary: 'सत्यापित प्राथमिक-स्रोत प्रमाण',
    propStatusSecondaryDataset: 'द्वितीयक डेटासेट संदर्भ',
    propStatusDemoUnverified: 'असत्यापित / डेमो रिकॉर्ड',
    propStatusNoReference: 'कोई सत्यापित संदर्भ उपलब्ध नहीं',
    inspectPropertySourceBtn: 'स्रोत व पाठ विवरण देखें',
    hidePropertySourceBtn: 'स्रोत विवरण छिपाएँ',
    sourceTextNameLabel: 'ग्रंथ / डेटासेट',
    sourceEditionLabel: 'संस्करण',
    sourceSthanaLabel: 'स्थान / अनुभाग',
    sourceChapterLabel: 'अध्याय',
    sourcePassageIdLabel: 'श्लोक / पाठ ID',
    sourceRecordIdLabel: 'कोष साक्ष्य ID',
    sourceSanskritPassageLabel: 'मूल संस्कृत पाठ',
    sourceGlossLabel: 'समीक्षित व्याख्या',
    sourceUrlLabel: 'स्रोत लिंक',
    viewOriginalSourceBtn: 'मूल स्रोत देखें',
    sourceUrlMissingNote:
      'इस रिकॉर्ड से कोई सत्यापित बाहरी लिंक जुड़ा नहीं है। बिना नकली लिंक बनाए उपलब्ध ग्रंथ विवरण दिखाया गया है।',
    sourceLicenseLabel: 'लाइसेंस व श्रेय',
    missingPropertyNote:
      'अनुपस्थित या असत्यापित गुणों को स्पष्ट रूप से अनुपलब्ध दिखाया जाता है और अन्य गुणों से कभी अनुमानित नहीं किया जाता।',
    whySeeingTitle: 'आपको ये सुझाव क्यों दिखाई दे रहे हैं?',
    whySeeingSubtitle:
      'केवल उन्हीं उपयोगकर्ता प्राथमिकताओं, मौसम डेटा, शास्त्रीय संदर्भ और सुरक्षा नियमों का विवरण जो वास्तव में लागू हुए।',
    whyExpandBtn: 'निजीकरण विवरण देखें',
    whyCollapseBtn: 'निजीकरण विवरण छिपाएँ',
    contextDietaryLabel: 'प्रयुक्त आहार प्राथमिकताएँ',
    contextAllergiesLabel: 'जाँची गई घोषित एलर्जी',
    contextAgeBandLabel: 'प्रयुक्त आयु वर्ग',
    contextPrakritiLabel: 'प्रयुक्त स्व-घोषित प्रकृति',
    contextLocationLabel: 'चयनित स्थान',
    contextWeatherLabel: 'स्थानीय मौसम अवलोकन',
    contextRituLabel: 'पारंपरिक आयुर्वेदिक ऋतु',
    contextUnusedValue: 'प्रयुक्त नहीं या प्रदान नहीं किया गया',
    factorTraditionalTextual: 'पारंपरिक शास्त्रीय संदर्भ',
    factorUserPreference: 'उपयोगकर्ता प्राथमिकताएँ',
    factorMeteorological: 'मौसम संबंधी जानकारी',
    factorDeterministicSafety: 'निश्चित सुरक्षा प्रतिबंध',
    suggestionAppliedFactorsLabel: 'लागू कारक',
    suggestionSourceIdsLabel: 'समर्थक स्रोत ID',
    suggestionNoSpecificSourceId: 'सामान्य साक्षरता नियम (कोई श्लोक ID नहीं)',
    sourcesRegisterTitle: 'इस रिपोर्ट में संदर्भित साक्ष्य रिकॉर्ड',
    sourcesRegisterEmpty: 'इस रिपोर्ट की किसी सामग्री के साथ कोष स्रोत रिकॉर्ड नहीं जुड़ा है।',
    classicalNotClinicalNote:
      'शास्त्रीय ग्रंथ संदर्भ केवल पारंपरिक द्रव्यगुण शब्दावली बताते हैं। ये चिकित्सीय प्रभाव सिद्ध नहीं करते और एलर्जी चेतावनियों का स्थान नहीं लेते।',
  },
  profile: {
    title: 'व्यक्तिगत आहार प्रोफ़ाइल',
    subtitle:
      'केवल एलर्जी चेतावनी, आहार प्राथमिकता और स्थानीय ऋतु संदर्भ दिखाने के लिए वैकल्पिक जानकारी। यह चिकित्सीय रिकॉर्ड नहीं है।',
    accountEmailLabel: 'Google खाता',
    signOutBtn: 'साइन आउट',
    basicsTitle: 'पहचान और भाषा प्राथमिकता',
    displayNameTitle: 'प्रदर्शित नाम',
    displayNamePlaceholder: 'अपना नाम लिखें',
    displayNameRequired: 'प्रदर्शित नाम खाली नहीं हो सकता।',
    preferredLanguageTitle: 'पसंदीदा भाषा',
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
    dangerZoneTitle: 'डेटा और खाता संग्रहण नियंत्रण',
    dangerZoneBody:
      'आप किसी भी समय Cloud Firestore में सहेजी गई अपनी प्रोफ़ाइल और सभी स्कैन रिपोर्ट स्थायी रूप से हटा सकते हैं।',
    deleteDataBtn: 'सहेजी गई प्रोफ़ाइल व स्कैन इतिहास हटाएँ',
    deleteConfirmPrompt:
      'इससे आपकी सहेजी गई प्रोफ़ाइल और सभी स्कैन इतिहास Cloud Firestore से स्थायी रूप से हट जाएँगे और आप साइन आउट हो जाएँगे। क्या जारी रखें?',
    deleteConfirmBtn: 'हाँ, मेरा डेटा हटाएँ',
    deleteCancelBtn: 'रद्द करें',
    deletingBtn: 'डेटा हटाया जा रहा है...',
  },
  learn: {
    title: 'आयुर्वेदिक आहार शिक्षा',
    subtitle:
      'रस, गुण, वीर्य, विपाक, दिनचर्या और ऋतुचर्या को समझने के लिए ग्रंथ-आधारित परिचय।',
    referencePrefix: 'शास्त्रीय संदर्भ:',
    audioSectionLabel: 'ऑडियो',
    playBtn: 'चलाएँ',
    pauseBtn: 'रोकें',
    replayBtn: 'दोबारा चलाएँ',
    showScriptBtn: 'ऑडियो पाठ पढ़ें',
    hideScriptBtn: 'ऑडियो पाठ छिपाएँ',
    playingStatus: 'चल रहा है',
    pausedStatus: 'रुका हुआ',
    stoppedStatus: 'तैयार',
    missingAssetFallback:
      'इस अवधारणा की स्थानीय MP3 फ़ाइल उपलब्ध नहीं हो सकी। कृपया नीचे स्वीकृत शैक्षिक पाठ पढ़ें।',
  },
  reportIssue: {
    title: 'खाद्य समस्या की रिपोर्ट करें',
    subtitle:
      'जानें कि कौन-सी जानकारी एकत्र करनी है और खाद्य सुरक्षा चिंताओं की रिपोर्ट उपयुक्त अधिकारियों को कहाँ करनी है।',
    whenTitle: 'आपको कब रिपोर्ट करनी चाहिए?',
    whenIntro:
      'आप निम्नलिखित जैसी स्थितियों में सीधे आधिकारिक खाद्य प्राधिकरणों को खाद्य सुरक्षा या लेबलिंग संबंधी चिंता की रिपोर्ट कर सकते हैं:',
    whenExamples: [
      'खराब या दूषित पैकेटबंद खाद्य पदार्थ।',
      'असामान्य गंध, स्वाद या दिखाई देने वाली गंदगी या संदूषण।',
      'क्षतिग्रस्त, रिसती हुई या छेड़छाड़ की गई पैकेजिंग।',
      'भ्रामक खाद्य लेबल या अघोषित सामग्री।',
      'संदिग्ध मिलावट।',
      'रेस्तरां या खाद्य परिसरों में स्वच्छता संबंधी चिंताएँ।',
      'ऑनलाइन फ़ूड डिलीवरी में खाद्य सुरक्षा समस्याएँ।',
    ],
    medicalNotice:
      'भोजन करने के बाद गंभीर लक्षण दिखने पर तुरंत उचित चिकित्सा सहायता लें। पोर्टल के माध्यम से की गई शिकायत चिकित्सा देखभाल का विकल्प नहीं है।',
    readyTitle: 'आपको क्या तैयार रखना चाहिए?',
    readyIntro:
      'आधिकारिक सरकारी पोर्टल पर शिकायत दर्ज करने से पहले उत्पाद विवरण, तस्वीरें और घटना नोट्स तैयार रखने से प्रक्रिया आसान हो जाती है। तैयारी करते समय आप नीचे दिए बिंदुओं पर निशान लगा सकते हैं।',
    checklistProgressSuffix: 'तैयार',
    groupProductTitle: 'A. उत्पाद विवरण',
    groupProductItems: [
      'उत्पाद का नाम और ब्रांड।',
      'बैच या लॉट संख्या।',
      'निर्माण और समाप्ति तिथि, जहाँ उपलब्ध हो।',
      'FSSAI लाइसेंस या पंजीकरण संख्या।',
      'सामग्री और एलर्जी लेबल।',
      'खरीद की तिथि और स्थान।',
    ],
    groupEvidenceTitle: 'B. सहायक प्रमाण',
    groupEvidenceItems: [
      'उत्पाद की स्पष्ट तस्वीरें।',
      'पैकेजिंग के आगे और पीछे की छवियाँ।',
      'बैच संख्या और समाप्ति तिथि की क्लोज़-अप तस्वीर।',
      'संदूषण, क्षति या दोष दिखाने वाली तस्वीरें, यदि लागू हो।',
      'खरीद बिल या रसीद।',
      'ऑनलाइन खरीद के लिए ऑर्डर पुष्टिकरण।',
      'घटना का प्रासंगिक विवरण।',
    ],
    groupIncidentTitle: 'C. घटना का विवरण',
    groupIncidentItems: [
      'क्या हुआ?',
      'यह कब और कहाँ देखा गया?',
      'क्या उत्पाद खोला गया या खाया गया था।',
      'क्या किसी को कोई लक्षण अनुभव हुए।',
      'प्रासंगिक संपर्क या विक्रेता विवरण।',
    ],
    readyNotAllMandatoryNote:
      'ये तैयारी के लिए उपयोगी बिंदु हैं और हर शिकायत के लिए इनमें से सभी का होना अनिवार्य नहीं है।',
    readyFaqFormatsNote:
      'FSSAI के आधिकारिक FAQ में उत्पाद की तस्वीरें और खरीद बिल संलग्न करने की सलाह दी गई है, और पोर्टल JPG, JPEG व PNG फ़ॉर्मैट में सहायक दस्तावेज़ स्वीकार करता है।',
    readyPrivacyNote:
      'अपने नोट्स केवल खाद्य घटना तक सीमित रखें और अनावश्यक संवेदनशील चिकित्सा जानकारी साझा न करें।',
    howTitle: 'शिकायत कैसे दर्ज करें',
    howIntro:
      'नीचे दिए गए आधिकारिक FSSAI Food Safety Connect उपभोक्ता चरणों का पालन करें। AharaLens अपने भीतर शिकायत सबमिट नहीं करता है, इसलिए पोर्टल बटन आधिकारिक सरकारी वेबसाइट को नए टैब में खोलता है।',
    openOfficialPortalCta: 'आधिकारिक FSSAI शिकायत पोर्टल खोलें',
    resourcesTitle: 'आधिकारिक सरकारी संसाधन',
    resourcesSubtitle:
      'खाद्य सुरक्षा शिकायत दर्ज करने, नियम समझने या स्थिति ट्रैक करने के लिए केवल आधिकारिक FSSAI पोर्टल, हेल्पलाइन और हेल्पडेस्क चैनलों का उपयोग करें।',
    helplineTitle: 'FSSAI टोल-फ़्री हेल्पलाइन',
    helpdeskEmailLabel: 'आधिकारिक FoSCoS हेल्पडेस्क ईमेल',
    helpdeskNote: 'शिकायत सहायता और पोर्टल प्रश्नों के लिए आधिकारिक FSSAI हेल्पलाइन और हेल्पडेस्क का उपयोग करें।',
    afterTitle: 'शिकायत दर्ज करने के बाद क्या होता है?',
    afterIntro:
      'FSSAI Food Safety Connect के आधिकारिक दिशानिर्देशों के अनुसार शिकायतें इस सामान्य प्रक्रिया से गुज़रती हैं:',
    afterSteps: [
      'आपकी दर्ज शिकायत को ट्रैकिंग के लिए एक शिकायत संदर्भ संख्या प्रदान की जाती है।',
      'मामले की प्रकृति के अनुसार शिकायत की समीक्षा की जाती है और उसे संबंधित खाद्य व्यवसाय संचालक (FBO) या राज्य खाद्य सुरक्षा आयुक्त के पास भेजा जाता है।',
      'आप अपनी संदर्भ संख्या का उपयोग करके पोर्टल पर प्रगति और अपडेट देख सकते हैं।',
      'आधिकारिक दिशानिर्देशों के अनुसार अनसुलझे मामलों को खाद्य सुरक्षा प्राधिकरणों और FSSAI के स्तर पर आगे बढ़ाया जाता है।',
    ],
    afterNoGuaranteeNote:
      'AharaLens सरकारी समीक्षा प्रक्रिया को नियंत्रित नहीं करता है और किसी निश्चित समाधान समय या परिणाम की गारंटी नहीं देता है।',
    disclaimerTitle: 'महत्वपूर्ण अस्वीकरण',
    disclaimerBody:
      'AharaLens उपयोगकर्ताओं को आधिकारिक शिकायत प्रक्रिया समझने में मदद करने के लिए शैक्षिक मार्गदर्शन प्रदान करता है। यह FSSAI का प्रतिनिधित्व नहीं करता, शिकायतों की जाँच या सत्यापन नहीं करता, आपकी ओर से शिकायत दर्ज नहीं करता, और सरकारी प्रतिक्रिया की गारंटी नहीं देता। हमेशा संबंधित आधिकारिक प्राधिकरण के नवीनतम निर्देश देखें।',
    disclaimerSecondaryNote:
      'AharaLens इस पृष्ठ पर कोई शिकायत विवरण या संवेदनशील चिकित्सा जानकारी एकत्र या संग्रहीत नहीं करता है।',
  },
};

export function getStrings(lang: Language): AppStrings {
  return lang === 'hi' ? HI_STRINGS : EN_STRINGS;
}

export function formatPersonalizedGreeting(
  displayName: string | undefined | null,
  preferredLanguage: Language
): string | null {
  if (!displayName) return null;
  const trimmed = displayName.trim();
  if (!trimmed) return null;
  const firstName = trimmed.split(/\s+/)[0] || trimmed;
  if (preferredLanguage === 'hi') {
    return `नमस्ते, ${firstName}!`;
  }
  return `Namaste, ${firstName}!`;
}


