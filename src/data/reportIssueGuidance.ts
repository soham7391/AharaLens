export type ComplaintPathwayId = 'fssai' | 'ayush_suraksha';

export interface ComplaintPathwayDestination {
  id: ComplaintPathwayId;
  portalUrl: string;
  faqUrl: string;
}

export interface OfficialComplaintResource {
  id: string;
  pathway: ComplaintPathwayId;
  name: string;
  nameHi: string;
  url: string;
  description: string;
  descriptionHi: string;
}

export const NAV_SECTION_ORDER = [
  'home',
  'scan',
  'results',
  'learn',
  'profile',
] as const;

export const FSSAI_PORTAL_URL =
  'https://foscos.fssai.gov.in/consumergrievance/Food';

export const FSSAI_FAQ_URL =
  'https://foscos.fssai.gov.in/consumergrievance/faqs';

export const AYUSH_SURAKSHA_FORM_URL =
  'https://suraksha.ayush.gov.in/oa_form';

export const AYUSH_SURAKSHA_FAQ_URL =
  'https://www.suraksha.ayush.gov.in/faq';

export const COMPLAINT_PATHWAYS: ComplaintPathwayDestination[] = [
  {
    id: 'fssai',
    portalUrl: FSSAI_PORTAL_URL,
    faqUrl: FSSAI_FAQ_URL,
  },
  {
    id: 'ayush_suraksha',
    portalUrl: AYUSH_SURAKSHA_FORM_URL,
    faqUrl: AYUSH_SURAKSHA_FAQ_URL,
  },
];

export const OFFICIAL_COMPLAINT_RESOURCES: OfficialComplaintResource[] = [
  {
    id: 'fssai_food_safety_connect',
    pathway: 'fssai',
    name: 'FSSAI Food Safety Connect',
    nameHi: 'FSSAI Food Safety Connect',
    url: FSSAI_PORTAL_URL,
    description:
      'Register food safety complaints, attach supporting documents or images, and track complaints on the official FSSAI portal.',
    descriptionHi:
      'आधिकारिक FSSAI पोर्टल पर खाद्य सुरक्षा शिकायतें दर्ज करें, सहायक दस्तावेज़ या तस्वीरें संलग्न करें और स्थिति ट्रैक करें।',
  },
  {
    id: 'fssai_complaint_faqs',
    pathway: 'fssai',
    name: 'FSSAI Complaint FAQs',
    nameHi: 'FSSAI शिकायत FAQ',
    url: FSSAI_FAQ_URL,
    description:
      'Review official FSSAI guidance on complaint filing requirements, supporting evidence, and tracking.',
    descriptionHi:
      'शिकायत दर्ज करने की आवश्यकताओं, सहायक प्रमाण और ट्रैकिंग पर आधिकारिक FSSAI मार्गदर्शन देखें।',
  },
  {
    id: 'ayush_suraksha_form',
    pathway: 'ayush_suraksha',
    name: 'Ayush Suraksha Complaint Form',
    nameHi: 'आयुष सुरक्षा शिकायत फ़ॉर्म',
    url: AYUSH_SURAKSHA_FORM_URL,
    description:
      'Submit concerns specifically regarding objectionable or misleading advertisements for AYUSH medicines and products.',
    descriptionHi:
      'आयुष दवाओं और उत्पादों के आपत्तिजनक या भ्रामक विज्ञापनों से जुड़ी चिंताएँ विशेष रूप से यहाँ दर्ज करें।',
  },
  {
    id: 'ayush_suraksha_faq',
    pathway: 'ayush_suraksha',
    name: 'Ayush Suraksha FAQs',
    nameHi: 'आयुष सुरक्षा FAQ',
    url: AYUSH_SURAKSHA_FAQ_URL,
    description:
      'Read official FAQs on reporting misleading or objectionable AYUSH advertisements.',
    descriptionHi:
      'भ्रामक या आपत्तिजनक आयुष विज्ञापनों की रिपोर्टिंग पर आधिकारिक FAQ पढ़ें।',
  },
];
