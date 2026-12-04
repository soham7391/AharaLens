export interface OfficialComplaintResource {
  id: string;
  name: string;
  nameHi: string;
  url: string;
  description: string;
  descriptionHi: string;
}

export interface ComplaintWorkflowStep {
  stepNumber: number;
  title: string;
  titleHi: string;
  detail: string;
  detailHi: string;
  highlightNote?: string;
  highlightNoteHi?: string;
}

export const NAV_SECTION_ORDER = [
  'home',
  'scan',
  'results',
  'learn',
  'profile',
  'report_issue',
] as const;

export const OFFICIAL_COMPLAINT_PORTAL_URL =
  'https://foscos.fssai.gov.in/consumergrievance/Food';

export const SUPPORTED_EVIDENCE_FORMATS = ['JPG', 'JPEG', 'PNG'] as const;

export const FSSAI_HELPLINE = {
  number: '1800-11-2100',
  telHref: 'tel:1800112100',
  hoursEn: 'Operating hours: 9:00 AM to 6:00 PM',
  hoursHi: 'कार्य समय: सुबह 9:00 बजे से शाम 6:00 बजे तक',
} as const;

export const FSSAI_HELPDESK_EMAIL = 'helpdesk-foscos@fssai.gov.in';

export const OFFICIAL_COMPLAINT_RESOURCES: OfficialComplaintResource[] = [
  {
    id: 'fssai_food_safety_connect',
    name: 'FSSAI Food Safety Connect',
    nameHi: 'FSSAI Food Safety Connect',
    url: 'https://foscos.fssai.gov.in/consumergrievance/Food',
    description: 'Register and track food safety complaints.',
    descriptionHi: 'खाद्य सुरक्षा शिकायतें दर्ज करें और उनकी स्थिति ट्रैक करें।',
  },
  {
    id: 'fssai_complaint_faqs',
    name: 'FSSAI Complaint FAQs',
    nameHi: 'FSSAI Complaint FAQs',
    url: 'https://foscos.fssai.gov.in/consumergrievance/faqs',
    description: 'Understand complaint requirements, supporting evidence and tracking.',
    descriptionHi: 'शिकायत की आवश्यकताओं, सहायक प्रमाण और ट्रैकिंग प्रक्रिया को समझें।',
  },
  {
    id: 'fssai_complaint_guidance',
    name: 'FSSAI Complaint Guidance',
    nameHi: 'FSSAI Complaint Guidance',
    url: 'https://foscos.fssai.gov.in/consumergrievance/general-information',
    description:
      'Learn about complaint escalation through food business operators, State Food Safety Authorities and FSSAI.',
    descriptionHi:
      'खाद्य व्यवसाय संचालकों, राज्य खाद्य सुरक्षा प्राधिकरणों और FSSAI के माध्यम से शिकायत एस्केलेशन प्रक्रिया जानें।',
  },
  {
    id: 'fssai_state_ut_grievance',
    name: 'FSSAI State/UT Grievance Information',
    nameHi: 'FSSAI State/UT Grievance Information',
    url: 'https://www.fssai.gov.in/about-us/grievance',
    description: 'Find government grievance contacts and helpline information.',
    descriptionHi: 'सरकारी शिकायत संपर्क और हेल्पलाइन जानकारी देखें।',
  },
  {
    id: 'fssai_consumer_information',
    name: 'FSSAI Consumer Information',
    nameHi: 'FSSAI Consumer Information',
    url: 'https://fssai.gov.in/consumers',
    description: 'Access consumer services, food safety resources and official information.',
    descriptionHi: 'उपभोक्ता सेवाएँ, खाद्य सुरक्षा संसाधन और आधिकारिक जानकारी प्राप्त करें।',
  },
];

export const COMPLAINT_FILING_STEPS: ComplaintWorkflowStep[] = [
  {
    stepNumber: 1,
    title: 'Open the official FSSAI Food Safety Connect portal',
    titleHi: 'आधिकारिक FSSAI Food Safety Connect पोर्टल खोलें',
    detail:
      'Visit https://foscos.fssai.gov.in/consumergrievance/Food in your browser to begin a consumer food safety complaint.',
    detailHi:
      'उपभोक्ता खाद्य सुरक्षा शिकायत शुरू करने के लिए अपने ब्राउज़र में https://foscos.fssai.gov.in/consumergrievance/Food खोलें।',
  },
  {
    stepNumber: 2,
    title: 'Register or log in as a consumer',
    titleHi: 'उपभोक्ता के रूप में पंजीकरण या लॉग इन करें',
    detail:
      'Sign in or register using your email address or mobile number and complete OTP verification.',
    detailHi:
      'अपने ईमेल पते या मोबाइल नंबर और OTP सत्यापन का उपयोग करके लॉग इन या पंजीकरण करें।',
  },
  {
    stepNumber: 3,
    title: 'Choose "Register New Complaint"',
    titleHi: '"Register New Complaint" चुनें',
    detail:
      'After signing in to your consumer dashboard, select the option to register a new food safety complaint.',
    detailHi:
      'अपने उपभोक्ता डैशबोर्ड में साइन इन करने के बाद नई खाद्य सुरक्षा शिकायत दर्ज करने का विकल्प चुनें।',
  },
  {
    stepNumber: 4,
    title: 'Select complaint route and enter licence or registration details',
    titleHi: 'शिकायत मार्ग चुनें और लाइसेंस या पंजीकरण विवरण दर्ज करें',
    detail:
      'Choose the applicable route (such as Food Business Operator vs general concern category) and provide the outlet or food business FSSAI licence or registration number where available.',
    detailHi:
      'उपयुक्त शिकायत मार्ग (जैसे खाद्य व्यवसाय संचालक बनाम सामान्य चिंता श्रेणी) चुनें और जहाँ उपलब्ध हो वहाँ आउटलेट या खाद्य व्यवसाय का FSSAI लाइसेंस या पंजीकरण नंबर दर्ज करें।',
  },
  {
    stepNumber: 5,
    title: 'Enter incident details and upload supporting evidence',
    titleHi: 'घटना का विवरण दर्ज करें और सहायक प्रमाण अपलोड करें',
    detail:
      'Describe the issue clearly and attach supporting product photographs or purchase bills in JPG, JPEG, or PNG format.',
    detailHi:
      'समस्या का स्पष्ट विवरण लिखें और JPG, JPEG या PNG फ़ॉर्मैट में उत्पाद की तस्वीरें या खरीद बिल संलग्न करें।',
  },
  {
    stepNumber: 6,
    title: 'Review everything carefully before submitting',
    titleHi: 'सबमिट करने से पहले सभी विवरण ध्यान से जाँचें',
    detail:
      'Verify dates, batch details, and attachments before final submission.',
    detailHi:
      'अंतिम सबमिशन से पहले तिथियाँ, बैच विवरण और संलग्न फ़ाइलें ध्यान से जाँच लें।',
    highlightNote:
      'Important: FSSAI states that submitted complaints cannot be edited once filed.',
    highlightNoteHi:
      'महत्वपूर्ण: FSSAI के अनुसार एक बार दर्ज होने के बाद शिकायत में संपादन नहीं किया जा सकता।',
  },
  {
    stepNumber: 7,
    title: 'Save your complaint reference number',
    titleHi: 'अपना शिकायत संदर्भ संख्या सहेजें',
    detail:
      'Keep your generated complaint reference number safe so you can check updates and track progress directly on the official portal.',
    detailHi:
      'अपनी जनरेट की गई शिकायत संदर्भ संख्या सुरक्षित रखें ताकि आप आधिकारिक पोर्टल पर स्थिति देख सकें और प्रगति ट्रैक कर सकें।',
  },
];
