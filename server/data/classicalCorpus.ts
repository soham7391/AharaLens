import type {
  AyurvedicConcept,
  ClassicalCitation,
  DravyagunaProperties,
  DravyagunaPropertyKey,
} from '../../src/types/ayurveda.ts';

export interface ClassicalDravyaRecord {
  canonicalId: string;
  displayName: string;
  displayNameHi: string;
  sanskritName: string;
  sanskritNameHi: string;
  botanicalName?: string;
  category: 'botanical_spice' | 'whole_food' | 'sweetener_fat';
  properties: DravyagunaProperties;
  propertyEvidenceIds?: Partial<Record<DravyagunaPropertyKey, string[]>>;
  educationalSummary: string;
  educationalSummaryHi: string;
  culinaryRoleNote: string;
  culinaryRoleNoteHi: string;
  citations: ClassicalCitation[];
}

export const CLASSICAL_DRAVYA_CORPUS: Record<string, ClassicalDravyaRecord> = {
  haridra: {
    canonicalId: 'haridra',
    displayName: 'Turmeric (Haridra)',
    displayNameHi: 'हल्दी (हरिद्रा)',
    sanskritName: 'Haridra',
    sanskritNameHi: 'हरिद्रा',
    botanicalName: 'Curcuma longa',
    category: 'botanical_spice',
    properties: {
      rasa: ['Tikta (Bitter)', 'Katu (Pungent)'],
      rasaHi: ['तिक्त (कड़वा)', 'कटु (तीखा)'],
      guna: ['Ruksha (Dry)', 'Laghu (Light)'],
      gunaHi: ['रूक्ष (सूखा)', 'लघु (हल्का)'],
      virya: 'Ushna (Warming)',
      viryaHi: 'उष्ण (गर्म)',
      vipaka: 'Katu (Pungent)',
      vipakaHi: 'कटु',
    },
    educationalSummary:
      'Traditionally described in culinary and classical texts as warming, drying, and supportive of digestive clarity when used in modest culinary quantities.',
    educationalSummaryHi:
      'पारंपरिक आयुर्वेदिक ग्रंथों में हल्दी को उष्ण, रूक्ष और पाचन के लिए सहायक मसाले के रूप में वर्णित किया गया है।',
    culinaryRoleNote:
      'Commonly paired with black pepper or gentle dietary fats in traditional food preparations.',
    culinaryRoleNoteHi:
      'पारंपरिक भोजन में इसे प्रायः काली मिर्च या हल्के घी/तेल के साथ प्रयोग किया जाता है।',
    citations: [
      {
        evidenceId: 'demo_bpn_haridra',
        textName: 'Bhavaprakasha Nighantu',
        textNameHi: 'भावप्रकाश निघण्टु',
        section: 'Haritakyadi Varga (Haridra)',
        passageId: '197 (opening excerpt)',
        sanskritPassage: 'हरिद्रा कटुका तिक्ता रूक्षोष्णा',
        sourceUrl: 'https://sa.wikisource.org/wiki/भावप्रकाशः/पूर्वखण्डे_भावप्रकाशनिघण्टुः',
        attribution: 'Bhāvamiśra, Bhāvaprakāśa Nighaṇṭu, Sanskrit Wikisource transcription',
        explanatoryGloss: 'The opening describes turmeric as pungent, bitter, dry and warming. This verse does not explicitly state lightness or the taste after digestion. Edition and interpretation await expert review.',
        explanatoryGlossHi: 'आरंभ में हल्दी को तीखा, कड़वा, रूखा और गर्म बताया गया है। इस श्लोक में लघु गुण या पाचन के बाद के स्वाद का स्पष्ट उल्लेख नहीं है। संस्करण और अर्थ की विशेषज्ञ समीक्षा बाकी है।',
        corpusTier: 'demo-unverified',
        expertValidated: false,
        note: 'DEMO / UNVERIFIED bundled reference summary; requires scholarly edition validation.',
      },
    ],
  },

  shunthi: {
    canonicalId: 'shunthi',
    displayName: 'Dry Ginger (Shunthi)',
    displayNameHi: 'सोंठ (शुण्ठी)',
    sanskritName: 'Shunthi',
    sanskritNameHi: 'शुण्ठी',
    botanicalName: 'Zingiber officinale (dried rhizome)',
    category: 'botanical_spice',
    properties: {
      rasa: ['Katu (Pungent)'],
      rasaHi: ['कटु (तीखा)'],
      guna: ['Laghu (Light)', 'Snigdha (Slightly Unctuous)'],
      gunaHi: ['लघु (हल्का)', 'स्निग्ध'],
      virya: 'Ushna (Warming)',
      viryaHi: 'उष्ण (गर्म)',
      vipaka: 'Madhura (Sweet post-digestive)',
      vipakaHi: 'मधुर विपाक',
    },
    educationalSummary:
      'Dry ginger is classically distinguished from fresh ginger by its gentler post-digestive Madhura Vipaka alongside warming potency.',
    educationalSummaryHi:
      'शुण्ठी (सोंठ) उष्ण वीर्य और मधुर विपाक वाली मानी जाती है, जिसे पाचन अग्नि के संतुलन के संदर्भ में पढ़ा जाता है।',
    culinaryRoleNote:
      'Often included in spice infusions and cooler-season grain or legume dishes.',
    culinaryRoleNoteHi:
      'ठंडे मौसम के पेय और अनाज-दाल के व्यंजनों में सामान्यतः उपयोग की जाती है।',
    citations: [
      {
        evidenceId: 'demo_bpn_shunthi',
        textName: 'Bhavaprakasha Nighantu',
        textNameHi: 'भावप्रकाश निघण्टु',
        section: 'Haritakyadi Varga (Shunthi)',
        corpusTier: 'demo-unverified',
        expertValidated: false,
        note: 'DEMO / UNVERIFIED bundled reference summary.',
      },
      {
        evidenceId: 'demo_cs_s27_shunthi',
        textName: 'Charaka Samhita',
        textNameHi: 'चरक संहिता',
        section: 'Sutrasthana Ch. 27 (Annapana Vidhi)',
        corpusTier: 'demo-unverified',
        expertValidated: false,
        note: 'DEMO / UNVERIFIED general dietary reference.',
      },
    ],
  },

  ardraka: {
    canonicalId: 'ardraka',
    displayName: 'Fresh Ginger (Ardraka)',
    displayNameHi: 'अदरक (आर्द्रक)',
    sanskritName: 'Ardraka',
    sanskritNameHi: 'आर्द्रक',
    botanicalName: 'Zingiber officinale (fresh rhizome)',
    category: 'botanical_spice',
    properties: {
      rasa: ['Katu (Pungent)'],
      rasaHi: ['कटु (तीखा)'],
      guna: ['Guru (Heavy)', 'Ruksha (Dry)', 'Tikshna (Sharp)'],
      gunaHi: ['गुरु', 'रूक्ष', 'तीक्ष्ण'],
      virya: 'Ushna (Warming)',
      viryaHi: 'उष्ण (गर्म)',
      vipaka: 'Madhura (Sweet post-digestive)',
      vipakaHi: 'मधुर विपाक',
    },
    educationalSummary:
      'Fresh ginger carries sharper warming qualities than dried ginger and is traditionally taken before meals in small amounts.',
    educationalSummaryHi:
      'आर्द्रक (ताज़ा अदरक) सोंठ की तुलना में अधिक तीक्ष्ण व उष्ण माना जाता है और भोजन से पूर्व अल्प मात्रा में उपयोगी बताया गया है।',
    culinaryRoleNote:
      'Concentrated ginger extracts in packaged drinks can feel noticeably warming for heat-sensitive individuals.',
    culinaryRoleNoteHi:
      'पैकेटबंद पेयों में अदरक का गाढ़ा अर्क पित्त-संवेदनशील लोगों को अधिक गर्म लग सकता है।',
    citations: [
      {
        evidenceId: 'demo_bpn_ardraka',
        textName: 'Bhavaprakasha Nighantu',
        textNameHi: 'भावप्रकाश निघण्टु',
        section: 'Haritakyadi Varga (Ardraka)',
        corpusTier: 'demo-unverified',
        expertValidated: false,
        note: 'DEMO / UNVERIFIED bundled reference summary.',
      },
    ],
  },

  jeeraka: {
    canonicalId: 'jeeraka',
    displayName: 'Cumin (Shweta Jeeraka)',
    displayNameHi: 'जीरा (श्वेत जीरक)',
    sanskritName: 'Jeeraka',
    sanskritNameHi: 'जीरक',
    botanicalName: 'Cuminum cyminum',
    category: 'botanical_spice',
    properties: {
      rasa: ['Katu (Pungent)'],
      rasaHi: ['कटु (तीखा)'],
      guna: ['Laghu (Light)', 'Ruksha (Dry)'],
      gunaHi: ['लघु (हल्का)', 'रूक्ष (सूखा)'],
      virya: 'Ushna (Mildly Warming)',
      viryaHi: 'उष्ण (मृदु गर्म)',
      vipaka: 'Katu (Pungent)',
      vipakaHi: 'कटु विपाक',
    },
    educationalSummary:
      'Everyday culinary spice valued in classical dietary texts for aiding comfortable digestion and aroma without excessive heat.',
    educationalSummaryHi:
      'जीरा दैनिक भोजन का प्रमुख मसाला है जिसे बिना अत्यधिक उष्णता के पाचन में सहायक बताया गया है।',
    culinaryRoleNote:
      'Frequently tempered with coriander or fennel to soften warming spices.',
    culinaryRoleNoteHi:
      'तीखे मसालों को संतुलित करने के लिए इसे प्रायः धनिया या सौंफ के साथ उपयोग किया जाता है।',
    citations: [
      {
        evidenceId: 'demo_bpn_jeeraka',
        textName: 'Bhavaprakasha Nighantu',
        textNameHi: 'भावप्रकाश निघण्टु',
        section: 'Haritakyadi Varga (Jeeraka)',
        corpusTier: 'demo-unverified',
        expertValidated: false,
        note: 'DEMO / UNVERIFIED bundled reference summary.',
      },
    ],
  },

  maricha: {
    canonicalId: 'maricha',
    displayName: 'Black Pepper (Maricha)',
    displayNameHi: 'काली मिर्च (मरिच)',
    sanskritName: 'Maricha',
    sanskritNameHi: 'मरिच',
    botanicalName: 'Piper nigrum',
    category: 'botanical_spice',
    properties: {
      rasa: ['Katu (Pungent)'],
      rasaHi: ['कटु (तीखा)'],
      guna: ['Laghu (Light)', 'Tikshna (Sharp)'],
      gunaHi: ['लघु (हल्का)', 'तीक्ष्ण'],
      virya: 'Ushna (Warming)',
      viryaHi: 'उष्ण (गर्म)',
      vipaka: 'Katu (Pungent)',
      vipakaHi: 'कटु विपाक',
    },
    educationalSummary:
      'Sharp, warming culinary spice traditionally used in small quantities to balance heavy or cold foods.',
    educationalSummaryHi:
      'मरिच तीक्ष्ण और उष्ण गुणों वाला मसाला है, जो भारी या ठंडे भोजन को संतुलित करने में सहायक माना जाता है।',
    culinaryRoleNote:
      'High amounts may feel irritating in very warm weather or for individuals sensitive to spicy foods.',
    culinaryRoleNoteHi:
      'अधिक गर्मी के मौसम या तीखेपन से संवेदनशील लोगों के लिए इसकी अधिक मात्रा असहज हो सकती है।',
    citations: [
      {
        evidenceId: 'demo_bpn_maricha',
        textName: 'Bhavaprakasha Nighantu',
        textNameHi: 'भावप्रकाश निघण्टु',
        section: 'Haritakyadi Varga (Maricha)',
        corpusTier: 'demo-unverified',
        expertValidated: false,
        note: 'DEMO / UNVERIFIED bundled reference summary.',
      },
    ],
  },

  ela: {
    canonicalId: 'ela',
    displayName: 'Green Cardamom (Sukshma Ela)',
    displayNameHi: 'छोटी इलायची (सूक्ष्म एला)',
    sanskritName: 'Ela',
    sanskritNameHi: 'एला',
    botanicalName: 'Elettaria cardamomum',
    category: 'botanical_spice',
    properties: {
      rasa: ['Katu (Pungent)', 'Madhura (Sweet)'],
      rasaHi: ['कटु', 'मधुर'],
      guna: ['Laghu (Light)', 'Ruksha (Dry)'],
      gunaHi: ['लघु', 'रूक्ष'],
      virya: 'Shita (Cooling)',
      viryaHi: 'शीत (ठंडा)',
      vipaka: 'Madhura (Sweet post-digestive)',
      vipakaHi: 'मधुर विपाक',
    },
    educationalSummary:
      'Aromatic cooling spice traditionally added to sweet dishes, milk preparations, and herbal infusions to balance heaviness.',
    educationalSummaryHi:
      'इलायची सुगंधित और शीत वीर्य मसाला है, जिसे मीठे व्यंजनों और पेयों के भारीपन को हल्का करने के लिए मिलाया जाता है।',
    culinaryRoleNote:
      'Helps soften the sharpness of warming spices such as ginger, cinnamon, or black pepper.',
    culinaryRoleNoteHi:
      'अदरक, दालचीनी या काली मिर्च की तीक्ष्णता को सौम्य बनाने में सहायक।',
    citations: [
      {
        evidenceId: 'demo_bpn_ela',
        textName: 'Bhavaprakasha Nighantu',
        textNameHi: 'भावप्रकाश निघण्टु',
        section: 'Karpuradi Varga (Ela)',
        corpusTier: 'demo-unverified',
        expertValidated: false,
        note: 'DEMO / UNVERIFIED bundled reference summary.',
      },
    ],
  },

  twak: {
    canonicalId: 'twak',
    displayName: 'Cinnamon (Twak)',
    displayNameHi: 'दालचीनी (त्वक्)',
    sanskritName: 'Twak',
    sanskritNameHi: 'त्वक्',
    botanicalName: 'Cinnamomum verum / cassia',
    category: 'botanical_spice',
    properties: {
      rasa: ['Katu (Pungent)', 'Tikta (Bitter)', 'Madhura (Sweet)'],
      rasaHi: ['कटु', 'तिक्त', 'मधुर'],
      guna: ['Laghu (Light)', 'Ruksha (Dry)', 'Tikshna (Sharp)'],
      gunaHi: ['लघु', 'रूक्ष', 'तीक्ष्ण'],
      virya: 'Ushna (Warming)',
      viryaHi: 'उष्ण (गर्म)',
      vipaka: 'Katu (Pungent)',
      vipakaHi: 'कटु विपाक',
    },
    educationalSummary:
      'Fragrant warming bark spice classically included in Trijataka blends alongside cardamom and bay leaf.',
    educationalSummaryHi:
      'दालचीनी सुगंधित व उष्ण मसाला है, जिसे पारंपरिक त्रिजাতक मिश्रण में इलायची व तेजपत्ता के साथ प्रयोग किया जाता है।',
    culinaryRoleNote:
      'Note that commercial packaged foods often use Cassia rather than Ceylon cinnamon; labels rarely distinguish species.',
    culinaryRoleNoteHi:
      'पैकेटबंद खाद्य पदार्थों में प्रायः सामान्य दालचीनी (कैसिया) का प्रयोग होता है; लेबल पर प्रजाति स्पष्ट नहीं होती।',
    citations: [
      {
        evidenceId: 'demo_bpn_twak',
        textName: 'Bhavaprakasha Nighantu',
        textNameHi: 'भावप्रकाश निघण्टु',
        section: 'Karpuradi Varga (Twak)',
        corpusTier: 'demo-unverified',
        expertValidated: false,
        note: 'DEMO / UNVERIFIED bundled reference summary.',
      },
    ],
  },

  dhanyaka: {
    canonicalId: 'dhanyaka',
    displayName: 'Coriander (Dhanyaka)',
    displayNameHi: 'धनिया (धान्यक)',
    sanskritName: 'Dhanyaka',
    sanskritNameHi: 'धान्यक',
    botanicalName: 'Coriandrum sativum',
    category: 'botanical_spice',
    properties: {
      rasa: ['Kashaya (Astringent)', 'Tikta (Bitter)', 'Madhura (Sweet)', 'Katu (Pungent)'],
      rasaHi: ['कषाय', 'तिक्त', 'मधुर', 'कटु'],
      guna: ['Laghu (Light)', 'Snigdha (Slightly Unctuous)'],
      gunaHi: ['लघु', 'स्निग्ध'],
      virya: 'Ushna (Mildly Warming)',
      viryaHi: 'उष्ण (सौम्य)',
      vipaka: 'Madhura (Sweet post-digestive)',
      vipakaHi: 'मधुर विपाक',
    },
    educationalSummary:
      'Gentle culinary seed appreciated across seasons for supporting digestion without provoking excess heat.',
    educationalSummaryHi:
      'धनिया एक सौम्य मसाला है जो अधिक गर्मी बढ़ाए बिना पाचन में संतुलन बनाए रखने के लिए जाना जाता है।',
    culinaryRoleNote:
      'Fresh or soaked coriander seed infusions are traditionally favored in warmer months.',
    culinaryRoleNoteHi:
      'गर्म मौसम में धनिये के बीजों का शीतल पेय पारंपरिक रूप से पसंद किया जाता है।',
    citations: [
      {
        evidenceId: 'demo_bpn_dhanyaka',
        textName: 'Bhavaprakasha Nighantu',
        textNameHi: 'भावप्रकाश निघण्टु',
        section: 'Haritakyadi Varga (Dhanyaka)',
        corpusTier: 'demo-unverified',
        expertValidated: false,
        note: 'DEMO / UNVERIFIED bundled reference summary.',
      },
    ],
  },

  mishreya: {
    canonicalId: 'mishreya',
    displayName: 'Fennel (Mishreya)',
    displayNameHi: 'सौंफ (मिश्रेया)',
    sanskritName: 'Mishreya',
    sanskritNameHi: 'मिश्रेया',
    botanicalName: 'Foeniculum vulgare',
    category: 'botanical_spice',
    properties: {
      rasa: ['Madhura (Sweet)', 'Katu (Pungent)', 'Tikta (Bitter)'],
      rasaHi: ['मधुर', 'कटु', 'तिक्त'],
      guna: ['Laghu (Light)', 'Snigdha (Slightly Unctuous)'],
      gunaHi: ['लघु', 'स्निग्ध'],
      virya: 'Shita (Cooling)',
      viryaHi: 'शीत (ठंडा)',
      vipaka: 'Madhura (Sweet post-digestive)',
      vipakaHi: 'मधुर विपाक',
    },
    educationalSummary:
      'Cooling, sweet-aromatic seed traditionally chewed after meals to encourage gentle digestion.',
    educationalSummaryHi:
      'सौंफ शीत वीर्य और मधुर रस युक्त है, जिसे भोजन के बाद सहज पाचन के लिए पारंपरिक रूप से खाया जाता है।',
    culinaryRoleNote:
      'Balances pungent spices in spice blends and teas.',
    culinaryRoleNoteHi:
      'मसाला मिश्रण और चाय में तीखे मसालों को शांत करती है।',
    citations: [
      {
        evidenceId: 'demo_bpn_mishreya',
        textName: 'Bhavaprakasha Nighantu',
        textNameHi: 'भावप्रकाश निघण्टु',
        section: 'Haritakyadi Varga (Mishreya)',
        corpusTier: 'demo-unverified',
        expertValidated: false,
        note: 'DEMO / UNVERIFIED bundled reference summary.',
      },
    ],
  },

  amalaki: {
    canonicalId: 'amalaki',
    displayName: 'Indian Gooseberry / Amla (Amalaki)',
    displayNameHi: 'आँवला (आमलकी)',
    sanskritName: 'Amalaki',
    sanskritNameHi: 'आमलकी',
    botanicalName: 'Phyllanthus emblica / Emblica officinalis',
    category: 'botanical_spice',
    properties: {
      rasa: ['Amla (Sour-predominant)', 'Madhura', 'Tikta', 'Katu', 'Kashaya'],
      rasaHi: ['अम्ल प्रधान (लवण रहित पंचरस)'],
      guna: ['Guru (Heavy)', 'Ruksha (Dry)', 'Shita (Cool)'],
      gunaHi: ['गुरु', 'रूक्ष', 'शीत'],
      virya: 'Shita (Cooling)',
      viryaHi: 'शीत (ठंडा)',
      vipaka: 'Madhura (Sweet post-digestive)',
      vipakaHi: 'मधुर विपाक',
    },
    educationalSummary:
      'Revered Rasayana fruit noted in classical texts for combining sour taste with a cooling potency and sweet post-digestive effect.',
    educationalSummaryHi:
      'आमलकी को रसायन फल माना गया है जिसमें अम्ल रस के बावजूद शीत वीर्य और मधुर विपाक होता है।',
    culinaryRoleNote:
      'Packaged amla candies or drinks often add substantial refined sugar or salt; check the full ingredient list.',
    culinaryRoleNoteHi:
      'पैकेटबंद आँवला कैंडी या जूस में अक्सर अधिक चीनी या नमक मिलाया जाता है; पूरा लेबल देखें।',
    citations: [
      {
        evidenceId: 'demo_cs_amalaki',
        textName: 'Charaka Samhita',
        textNameHi: 'चरक संहिता',
        section: 'Sutrasthana Ch. 27 & Chikitsasthana Ch. 1',
        corpusTier: 'demo-unverified',
        expertValidated: false,
        note: 'DEMO / UNVERIFIED bundled reference summary.',
      },
    ],
  },

  tulasi: {
    canonicalId: 'tulasi',
    displayName: 'Holy Basil / Tulsi (Tulasi)',
    displayNameHi: 'तुलसी',
    sanskritName: 'Tulasi',
    sanskritNameHi: 'तुलसी',
    botanicalName: 'Ocimum tenuiflorum',
    category: 'botanical_spice',
    properties: {
      rasa: ['Katu (Pungent)', 'Tikta (Bitter)'],
      rasaHi: ['कटु', 'तिक्त'],
      guna: ['Laghu (Light)', 'Ruksha (Dry)'],
      gunaHi: ['लघु', 'रूक्ष'],
      virya: 'Ushna (Warming)',
      viryaHi: 'उष्ण (गर्म)',
      vipaka: 'Katu (Pungent)',
      vipakaHi: 'कटु विपाक',
    },
    educationalSummary:
      'Aromatic leaf traditionally steeped in warm herbal infusions, particularly during damp or cooler weather.',
    educationalSummaryHi:
      'तुलसी सुगंधित व उष्ण गुण वाली पत्ती है, जिसे विशेषकर ठंडे या नमी वाले मौसम में काढ़े/चाय में उपयोग किया जाता है।',
    culinaryRoleNote:
      'Often paired with cardamom or honey (added only after cooling) in traditional beverages.',
    culinaryRoleNoteHi:
      'पारंपरिक पेयों में इसे इलायची या ठंडे होने पर शहद के साथ लिया जाता है।',
    citations: [
      {
        evidenceId: 'demo_bpn_tulasi',
        textName: 'Bhavaprakasha Nighantu',
        textNameHi: 'भावप्रकाश निघण्टु',
        section: 'Pushpa Varga (Tulasi)',
        corpusTier: 'demo-unverified',
        expertValidated: false,
        note: 'DEMO / UNVERIFIED bundled reference summary.',
      },
    ],
  },

  ashwagandha: {
    canonicalId: 'ashwagandha',
    displayName: 'Ashwagandha Root',
    displayNameHi: 'अश्वगंधा',
    sanskritName: 'Ashwagandha',
    sanskritNameHi: 'अश्वगंधा',
    botanicalName: 'Withania somnifera',
    category: 'botanical_spice',
    properties: {
      rasa: ['Tikta (Bitter)', 'Kashaya (Astringent)', 'Madhura (Sweet)'],
      rasaHi: ['तिक्त', 'कषाय', 'मधुर'],
      guna: ['Laghu (Light)', 'Snigdha (Unctuous)'],
      gunaHi: ['लघु', 'स्निग्ध'],
      virya: 'Ushna (Warming)',
      viryaHi: 'उष्ण (गर्म)',
      vipaka: 'Madhura (Sweet post-digestive)',
      vipakaHi: 'मधुर विपाक',
    },
    educationalSummary:
      'Classical root classified under Balya and Rasayana groups; increasingly added in small quantities to commercial wellness beverages and bars.',
    educationalSummaryHi:
      'अश्वगंधा एक प्रसिद्ध रसायन व बल्य मूल है; आजकल इसे कई स्वास्थ्य पेय व बार में सीमित मात्रा में मिलाया जाता है।',
    culinaryRoleNote:
      'Packaged food labels often omit exact extract potency or standardization; individuals with medical conditions or pregnancy should consult a clinician.',
    culinaryRoleNoteHi:
      'पैकेटबंद उत्पादों में अर्क की सटीक मात्रा अक्सर स्पष्ट नहीं होती; गर्भावस्था या विशेष स्वास्थ्य स्थिति में चिकित्सक से परामर्श लें।',
    citations: [
      {
        evidenceId: 'demo_bpn_ashwagandha',
        textName: 'Bhavaprakasha Nighantu',
        textNameHi: 'भावप्रकाश निघण्टु',
        section: 'Guduchyadi Varga (Ashwagandha)',
        corpusTier: 'demo-unverified',
        expertValidated: false,
        note: 'DEMO / UNVERIFIED bundled reference summary.',
      },
    ],
  },

  saindhava: {
    canonicalId: 'saindhava',
    displayName: 'Rock Salt (Saindhava Lavana)',
    displayNameHi: 'सेंधा नमक (सैन्धव लवण)',
    sanskritName: 'Saindhava Lavana',
    sanskritNameHi: 'सैन्धव लवण',
    category: 'whole_food',
    properties: {
      rasa: ['Lavana (Salty)', 'Madhura (Subtle Sweet)'],
      rasaHi: ['लवण (नमकीन)', 'ईषत् मधुर'],
      guna: ['Laghu (Light)', 'Snigdha (Slightly Unctuous)'],
      gunaHi: ['लघु', 'स्निग्ध'],
      virya: 'Shita (Cooling)',
      viryaHi: 'शीत (सौम्य)',
    },
    educationalSummary:
      'Considered the gentlest salt in classical dietetics due to its non-heating nature compared to common sea salt.',
    educationalSummaryHi:
      'आयुर्वेदिक आहारशास्त्र में सेंधा नमक को अन्य नमकों की तुलना में सौम्य और कम दाहक माना गया है।',
    culinaryRoleNote:
      'Still contributes dietary sodium; check nutrition panels if monitoring sodium intake.',
    culinaryRoleNoteHi:
      'इसमें भी सोडियम होता है; कम नमक वाले आहार में कुल मात्रा का ध्यान रखें।',
    citations: [
      {
        evidenceId: 'demo_cs_saindhava',
        textName: 'Charaka Samhita',
        textNameHi: 'चरक संहिता',
        section: 'Sutrasthana Ch. 27 (Lavana Varga)',
        corpusTier: 'demo-unverified',
        expertValidated: false,
        note: 'DEMO / UNVERIFIED bundled reference summary.',
      },
    ],
  },

  guda: {
    canonicalId: 'guda',
    displayName: 'Jaggery (Guda)',
    displayNameHi: 'गुड़ (गुड)',
    sanskritName: 'Guda',
    sanskritNameHi: 'गुड',
    botanicalName: 'Saccharum officinarum (unrefined)',
    category: 'sweetener_fat',
    properties: {
      rasa: ['Madhura (Sweet)'],
      rasaHi: ['मधुर (मीठा)'],
      guna: ['Guru (Heavy)', 'Snigdha (Unctuous)'],
      gunaHi: ['गुरु', 'स्निग्ध'],
      virya: 'Ushna (Mildly Warming)',
      viryaHi: 'उष्ण (मृदु गर्म)',
      vipaka: 'Madhura (Sweet)',
      vipakaHi: 'मधुर विपाक',
    },
    educationalSummary:
      'Unrefined cane sweetener noted in classical texts as heavier and more nourishing when aged (Purana Guda) than fresh.',
    educationalSummaryHi:
      'गुड़ को पारंपरिक रूप से मधुर व गुरु माना गया है; पुराना गुड़ नए गुड़ की तुलना में हल्का बताया गया है।',
    culinaryRoleNote:
      'Remains a concentrated sugar source; moderation matters for blood-glucose awareness.',
    culinaryRoleNoteHi:
      'यह भी शर्करा का स्रोत है, अतः संतुलित मात्रा में ही उपयोग करना उचित है।',
    citations: [
      {
        evidenceId: 'demo_bpn_guda',
        textName: 'Bhavaprakasha Nighantu',
        textNameHi: 'भावप्रकाश निघण्टु',
        section: 'Ikshu Varga (Guda)',
        corpusTier: 'demo-unverified',
        expertValidated: false,
        note: 'DEMO / UNVERIFIED bundled reference summary.',
      },
    ],
  },

  sharkara: {
    canonicalId: 'sharkara',
    displayName: 'Sugar / Cane Sugar (Sharkara)',
    displayNameHi: 'शर्करा / चीनी',
    sanskritName: 'Sharkara',
    sanskritNameHi: 'शर्करा',
    category: 'sweetener_fat',
    properties: {
      rasa: ['Madhura (Sweet)'],
      rasaHi: ['मधुर'],
      virya: 'Shita (Cooling)',
      viryaHi: 'शीत',
    },
    educationalSummary:
      'Bhavaprakasha Nighantu 23.30 describes white sugar (Sita) as very sweet and cooling. The label does not establish that the product uses this exact form.',
    educationalSummaryHi:
      'भावप्रकाश निघण्टु २३.३० में सिता (सफेद चीनी) को बहुत मीठा और शीत कहा गया है। लेबल से इस विशेष रूप की पुष्टि नहीं होती।',
    culinaryRoleNote:
      'The passage describes the taste of white sugar. It gives no quantity for this packaged food.',
    culinaryRoleNoteHi:
      'यह श्लोक सफेद चीनी के स्वाद का वर्णन करता है। इससे इस उत्पाद में चीनी की मात्रा पता नहीं चलती।',
    citations: [
      {
        evidenceId: 'demo_bpn_sharkara',
        textName: 'Bhavaprakasha Nighantu',
        textNameHi: 'भावप्रकाश निघण्टु',
        section: 'Ikshu Varga (Sharkara)',
        passageId: '23.30',
        sanskritPassage: 'सिता सुमधुरा … सुशीता',
        sourceUrl: 'https://sa.wikisource.org/wiki/भावप्रकाशः/पूर्वखण्डे_भावप्रकाशनिघण्टुः',
        attribution: 'Bhavamishra, Bhavaprakasha Nighantu, Sanskrit Wikisource transcription',
        explanatoryGloss: 'This verse describes white sugar. Guna and vipaka are left unspecified here.',
        corpusTier: 'demo-unverified',
        expertValidated: false,
        note: 'DEMO / UNVERIFIED reference; applies to traditional crystalline cane sugar, not modern bleached sucrose.',
      },
    ],
  },

  madhu: {
    canonicalId: 'madhu',
    displayName: 'Honey (Madhu)',
    displayNameHi: 'शहद (मधु)',
    sanskritName: 'Madhu',
    sanskritNameHi: 'मधु',
    category: 'sweetener_fat',
    properties: {
      rasa: ['Madhura (Sweet)', 'Kashaya (Astringent sub-taste)'],
      rasaHi: ['मधुर', 'कषाय (अनुरस)'],
      guna: ['Ruksha (Dry)', 'Laghu (Light)'],
      gunaHi: ['रूक्ष', 'लघु'],
      virya: 'Shita (Cooling)',
      viryaHi: 'शीत',
      vipaka: 'Madhura (Sweet)',
      vipakaHi: 'मधुर विपाक',
    },
    educationalSummary:
      'Uniquely described in Ayurveda as light and scraping despite being sweet; classical texts strongly advise against heating honey.',
    educationalSummaryHi:
      'मधु मीठा होते हुए भी लघु व रूक्ष माना जाता है; आयुर्वेद में शहद को गर्म करने या पकाने से मना किया गया है।',
    culinaryRoleNote:
      'Note: Honey used inside baked or pasteurized packaged foods has been heated during processing.',
    culinaryRoleNoteHi:
      'ध्यान दें: बेक्ड या प्रोसेस्ड पैकेटबंद खाद्य पदार्थों में मिला शहद निर्माण के दौरान गर्म किया जा चुका होता है।',
    citations: [
      {
        evidenceId: 'demo_cs_madhu',
        textName: 'Charaka Samhita',
        textNameHi: 'चरक संहिता',
        section: 'Sutrasthana Ch. 27 (Madhu Varga)',
        corpusTier: 'demo-unverified',
        expertValidated: false,
        note: 'DEMO / UNVERIFIED bundled reference summary including classical caution on heated honey.',
      },
    ],
  },

  ghrita: {
    canonicalId: 'ghrita',
    displayName: 'Clarified Butter / Ghee (Ghrita)',
    displayNameHi: 'घी (घृत)',
    sanskritName: 'Ghrita',
    sanskritNameHi: 'घृत',
    category: 'sweetener_fat',
    properties: {
      rasa: ['Madhura (Sweet)'],
      rasaHi: ['मधुर'],
      guna: ['Snigdha (Unctuous)', 'Mridu (Soft)', 'Guru (Heavy)'],
      gunaHi: ['स्निग्ध', 'मृदु', 'गुरु'],
      virya: 'Shita (Cooling)',
      viryaHi: 'शीत',
      vipaka: 'Madhura (Sweet)',
      vipakaHi: 'मधुर विपाक',
    },
    educationalSummary:
      'Clarified butter valued in classical dietetics for carrying fat-soluble botanical aromas gently without provoking heat.',
    educationalSummaryHi:
      'घृत को शीत वीर्य और स्निग्ध माना गया है, जो मसालों के गुणों को सौम्यता से वहन करने में सहायक होता है।',
    culinaryRoleNote:
      'Derived from dairy milk; not suitable for dairy-allergic or vegan consumers.',
    culinaryRoleNoteHi:
      'दुग्ध-जनित होने के कारण डेयरी एलर्जी या वीगन आहार वालों के लिए उपयुक्त नहीं है।',
    citations: [
      {
        evidenceId: 'demo_cs_ghrita',
        textName: 'Charaka Samhita',
        textNameHi: 'चरक संहिता',
        section: 'Sutrasthana Ch. 27 (Ghrita Varga)',
        corpusTier: 'demo-unverified',
        expertValidated: false,
        note: 'DEMO / UNVERIFIED bundled reference summary.',
      },
    ],
  },

  tila: {
    canonicalId: 'tila',
    displayName: 'Sesame Seed / Oil (Tila)',
    displayNameHi: 'तिल',
    sanskritName: 'Tila',
    sanskritNameHi: 'तिल',
    botanicalName: 'Sesamum indicum',
    category: 'whole_food',
    properties: {
      rasa: ['Madhura (Sweet)', 'Tikta', 'Kashaya'],
      rasaHi: ['मधुर', 'तिक्त', 'कषाय'],
      guna: ['Guru (Heavy)', 'Snigdha (Unctuous)'],
      gunaHi: ['गुरु', 'स्निग्ध'],
      virya: 'Ushna (Warming)',
      viryaHi: 'उष्ण (गर्म)',
      vipaka: 'Madhura (Sweet)',
      vipakaHi: 'मधुर विपाक',
    },
    educationalSummary:
      'Nourishing, warming seed and oil traditionally emphasized in cooler autumn and winter months.',
    educationalSummaryHi:
      'तिल उष्ण व स्निग्ध होता है और पारंपरिक रूप से शरद व शीत ऋतु में विशेष उपयोगी माना गया है।',
    culinaryRoleNote:
      'Major food allergen; check allergen declarations carefully.',
    culinaryRoleNoteHi:
      'प्रमुख खाद्य एलर्जन है; एलर्जी की स्थिति में सावधानी रखें।',
    citations: [
      {
        evidenceId: 'demo_bpn_tila',
        textName: 'Bhavaprakasha Nighantu',
        textNameHi: 'भावप्रकाश निघण्टु',
        section: 'Dhanya Varga (Tila)',
        corpusTier: 'demo-unverified',
        expertValidated: false,
        note: 'DEMO / UNVERIFIED bundled reference summary.',
      },
    ],
  },

  godhuma: {
    canonicalId: 'godhuma',
    displayName: 'Wheat (Godhuma)',
    displayNameHi: 'गेहूँ (गोधूम)',
    sanskritName: 'Godhuma',
    sanskritNameHi: 'गोधूम',
    botanicalName: 'Triticum aestivum',
    category: 'whole_food',
    properties: {
      rasa: ['Madhura (Sweet)'],
      rasaHi: ['मधुर'],
      guna: ['Guru (Heavy)', 'Snigdha (Unctuous)'],
      gunaHi: ['गुरु', 'स्निग्ध'],
      virya: 'Shita (Cooling)',
      viryaHi: 'शीत',
      vipaka: 'Madhura (Sweet)',
      vipakaHi: 'मधुर विपाक',
    },
    educationalSummary:
      'Whole wheat is described classically as nourishing and stabilizing, though refined bleached flour (maida) lacks bran fiber and feels heavier to digest.',
    educationalSummaryHi:
      'साबुत गेहूँ को बल्य व शीत माना गया है, किंतु मैदा (परिष्कृत आटा) चोकर रहित होने से पचने में अधिक भारी हो सकता है।',
    culinaryRoleNote:
      'Contains gluten; unsuitable for celiac disease or wheat allergy.',
    culinaryRoleNoteHi:
      'ग्लूटेन युक्त होने के कारण गेहूँ/ग्लूटेन संवेदनशील व्यक्तियों के लिए उपयुक्त नहीं।',
    citations: [
      {
        evidenceId: 'demo_bpn_godhuma',
        textName: 'Bhavaprakasha Nighantu',
        textNameHi: 'भावप्रकाश निघण्टु',
        section: 'Dhanya Varga (Godhuma)',
        corpusTier: 'demo-unverified',
        expertValidated: false,
        note: 'DEMO / UNVERIFIED classical description pertaining to whole wheat grain.',
      },
    ],
  },

  badama: {
    canonicalId: 'badama',
    displayName: 'Almond (Vatada / Badama)',
    displayNameHi: 'बादाम (वाताद)',
    sanskritName: 'Vatada',
    sanskritNameHi: 'वाताद',
    botanicalName: 'Prunus dulcis',
    category: 'whole_food',
    properties: {
      rasa: ['Madhura (Sweet)'],
      rasaHi: ['मधुर'],
      guna: ['Guru (Heavy)', 'Snigdha (Unctuous)'],
      gunaHi: ['गुरु', 'स्निग्ध'],
      virya: 'Ushna (Mildly Warming)',
      viryaHi: 'उष्ण (मृदु गर्म)',
      vipaka: 'Madhura (Sweet)',
      vipakaHi: 'मधुर विपाक',
    },
    educationalSummary:
      'Nourishing tree nut traditionally soaked and peeled to lighten digestion.',
    educationalSummaryHi:
      'बादाम स्निग्ध व मधुर होता है; पारंपरिक रूप से इसे भिगोकर व छीलकर खाना हल्का माना जाता है।',
    culinaryRoleNote:
      'Tree nut allergen; verify cross-contact statements on packaged snacks.',
    culinaryRoleNoteHi:
      'ट्री नट एलर्जन है; पैकेज पर एलर्जी चेतावनी अवश्य देखें।',
    citations: [
      {
        evidenceId: 'demo_bpn_badama',
        textName: 'Bhavaprakasha Nighantu',
        textNameHi: 'भावप्रकाश निघण्टु',
        section: 'Amradi Phala Varga (Vatada)',
        corpusTier: 'demo-unverified',
        expertValidated: false,
        note: 'DEMO / UNVERIFIED bundled reference summary.',
      },
    ],
  },

  draksha: {
    canonicalId: 'draksha',
    displayName: 'Raisin / Grape (Draksha)',
    displayNameHi: 'किशमिश / मुनक्का (द्राक्षा)',
    sanskritName: 'Draksha',
    sanskritNameHi: 'द्राक्षा',
    botanicalName: 'Vitis vinifera',
    category: 'whole_food',
    properties: {
      rasa: ['Madhura (Sweet)', 'Kashaya (Mildly Astringent)'],
      rasaHi: ['मधुर', 'ईषत् कषाय'],
      guna: ['Snigdha (Unctuous)', 'Mridu (Soft)', 'Guru (Heavy)'],
      gunaHi: ['स्निग्ध', 'मृदु', 'गुरु'],
      virya: 'Shita (Cooling)',
      viryaHi: 'शीत',
      vipaka: 'Madhura (Sweet)',
      vipakaHi: 'मधुर विपाक',
    },
    educationalSummary:
      'Soaked raisins are classically praised for gentle cooling nourishment and soothing dryness.',
    educationalSummaryHi:
      'द्राक्षा को शीतल, स्निग्ध और सौम्य पोषक फल के रूप में वर्णित किया गया है।',
    culinaryRoleNote:
      'Naturally concentrated in fruit sugars; check for sulfite preservatives on commercial dried fruit.',
    culinaryRoleNoteHi:
      'व्यावसायिक सूखे मेवों में कभी-कभी सल्फाइट्स का उपयोग होता है।',
    citations: [
      {
        evidenceId: 'demo_cs_draksha',
        textName: 'Charaka Samhita',
        textNameHi: 'चरक संहिता',
        section: 'Sutrasthana Ch. 27 (Phala Varga)',
        corpusTier: 'demo-unverified',
        expertValidated: false,
        note: 'DEMO / UNVERIFIED bundled reference summary.',
      },
    ],
  },
};

export const AYURVEDIC_CONCEPTS: AyurvedicConcept[] = [
  {
    id: 'rasa',
    term: 'Rasa (Taste)',
    termHi: 'रस (स्वाद)',
    sanskrit: 'षड्रस · Shadrasa',
    subtitle: 'Immediate sensory perception on the tongue that shapes digestive signaling.',
    subtitleHi: 'जिह्वा द्वारा अनुभव किया जाने वाला प्रथम स्वाद जो पाचन प्रतिक्रिया का संकेत देता है।',
    summary:
      'Ayurvedic food literacy begins with six primary tastes: Madhura (Sweet), Amla (Sour), Lavana (Salty), Katu (Pungent), Tikta (Bitter), and Kashaya (Astringent). Everyday meals traditionally include balanced proportions rather than relying excessively on sweet or salty tastes alone.',
    summaryHi:
      'आयुर्वेद में छह प्रमुख रस बताए गए हैं: मधुर, अम्ल, लवण, कटु, तिक्त और कषाय। संतुलित भोजन में इन सभी रसों का उचित समावेश पारंपरिक माना गया है।',
    keyElements: [
      {
        label: 'Madhura, Amla, Lavana',
        labelHi: 'मधुर, अम्ल, लवण',
        description: 'Nourishing and grounding tastes; in excess they can feel heavy or heating.',
        descriptionHi: 'पोषक व बलप्रद रस; अत्यधिक मात्रा में भारीपन या उष्णता बढ़ा सकते हैं।',
      },
      {
        label: 'Katu, Tikta, Kashaya',
        labelHi: 'कटु, तिक्त, कषाय',
        description: 'Light, drying, and clarifying tastes common in culinary spices and leafy herbs.',
        descriptionHi: 'हल्के व रूक्ष रस जो मसालों और जड़ी-बूटियों में प्रमुख रूप से मिलते हैं।',
      },
    ],
    classicalReference: 'Charaka Samhita, Sutrasthana Ch. 26 (Atreyabhadrakapyiya Adhyaya)',
    classicalReferenceHi: 'चरक संहिता, सूत्रस्थान अध्याय 26',
  },
  {
    id: 'guna',
    term: 'Guna (Qualities)',
    termHi: 'गुण (भौतिक व कार्यात्मक गुण)',
    sanskrit: 'गुर्वादि गुण · Gurvadi Guna',
    subtitle: 'Observable physical and digestive qualities such as heavy vs. light or dry vs. unctuous.',
    subtitleHi: 'भोजन के वे गुण जो पाचन और शरीर पर प्रभाव डालते हैं, जैसे गुरु-लघु या रूक्ष-स्निग्ध।',
    summary:
      'Classical texts organize qualities into twenty paired attributes (ten opposing pairs), such as Guru (heavy) vs. Laghu (light), Snigdha (unctuous/oily) vs. Ruksha (dry), and Shita (cool) vs. Ushna (warm). Processing methods—like roasting, soaking, or frying—change a food’s practical Guna.',
    summaryHi:
      'शास्त्रीय ग्रंथों में 20 गुर्वादि गुणों (10 विपरीत जोड़ों) का वर्णन है, जैसे गुरु-लघु, स्निग्ध-रूक्ष, शीत-उष्ण। पकाने व भिगोने की विधि से भोजन के गुण बदल सकते हैं।',
    keyElements: [
      {
        label: 'Laghu vs. Guru',
        labelHi: 'लघु बनाम गुरु',
        description: 'Indicates whether a food tends to digest easily (e.g., puffed grains, spices) or slowly (e.g., dense nuts, fried sweets).',
        descriptionHi: 'लघु पदार्थ सहजता से पचते हैं, जबकि गुरु पदार्थ पाचन में अधिक समय लेते हैं।',
      },
      {
        label: 'Snigdha vs. Ruksha',
        labelHi: 'स्निग्ध बनाम रूक्ष',
        description: 'Describes natural moisture and oiliness versus dryness, helping pair dry crackers or millets with warm fats.',
        descriptionHi: 'स्निग्धता नमी व चिकनाई देती है जबकि रूक्षता सूखापन बढ़ाती है।',
      },
    ],
    classicalReference: 'Ashtanga Hridaya, Sutrasthana Ch. 1 (Ayushkamiya Adhyaya)',
    classicalReferenceHi: 'अष्टांग हृदय, सूत्रस्थान अध्याय 1',
  },
  {
    id: 'virya',
    term: 'Virya (Potency)',
    termHi: 'वीर्य (ऊर्जा प्रभाव)',
    sanskrit: 'वीर्य · Shita & Ushna',
    subtitle: 'Whether an ingredient exerts a cooling or warming physiological tendency.',
    subtitleHi: 'किसी द्रव्य का शरीर और पाचन पर शीतल या उष्ण प्रभाव।',
    summary:
      'Although tasting sweet or pungent gives an initial clue, Virya describes the deeper thermal potency of a substance—primarily Ushna (warming, like dry ginger and black pepper) or Shita (cooling, like cardamom, fennel, and coriander infusions).',
    summaryHi:
      'वीर्य मुख्यतः दो प्रकार का माना गया है: उष्ण (जैसे सोंठ, काली मिर्च) और शीत (जैसे इलायची, सौंफ, आँवला)। यह शरीर की ऊष्मा व पाचन पर प्रभाव बताता है।',
    keyElements: [
      {
        label: 'Ushna Virya',
        labelHi: 'उष्ण वीर्य',
        description: 'Warming potency often favored in damp, cold seasons or to counter sluggish digestion.',
        descriptionHi: 'गर्म प्रभाव जो ठंडे मौसम में उपयोगी माना जाता है, पर अधिक गर्मी में संयमित रखा जाता है।',
      },
      {
        label: 'Shita Virya',
        labelHi: 'शीत वीर्य',
        description: 'Cooling potency traditionally selected in warm weather or to soothe culinary heat.',
        descriptionHi: 'शीतल प्रभाव जो ग्रीष्म ऋतु या तीखे भोजन को संतुलित करने में सहायक होता है।',
      },
    ],
    classicalReference: 'Charaka Samhita, Sutrasthana Ch. 26; Bhavaprakasha Nighantu',
    classicalReferenceHi: 'चरक संहिता, सूत्रस्थान अध्याय 26; भावप्रकाश निघण्टु',
  },
  {
    id: 'vipaka',
    term: 'Vipaka (Post-Digestive Effect)',
    termHi: 'विपाक (पाचन पश्चात प्रभाव)',
    sanskrit: 'विपाक · Madhura, Amla, Katu',
    subtitle: 'The long-term metabolic transformation of food after digestion completes.',
    subtitleHi: 'पाचन की पूर्ण प्रक्रिया के पश्चात भोजन का अंतिम रूपांतरण।',
    summary:
      'Vipaka explains why two ingredients with similar tastes can behave differently hours later. For example, fresh and dry ginger both taste pungent (Katu), yet dry ginger (Shunthi) transforms into Madhura Vipaka, making it gentler than black pepper (Katu Vipaka).',
    summaryHi:
      'विपाक बताता है कि समान स्वाद वाले दो पदार्थ पाचन के बाद अलग प्रभाव कैसे दिखाते हैं—जैसे सोंठ कटु रस होते हुए भी मधुर विपाक वाली है।',
    keyElements: [
      {
        label: 'Three Classical Vipakas',
        labelHi: 'तीन मुख्य विपाक',
        description: 'Madhura (nourishing/building), Amla (warming/acidic), and Katu (lightening/drying).',
        descriptionHi: 'मधुर (पोषक), अम्ल (उष्ण) और कटु (लघु व रूक्ष)।',
      },
      {
        label: 'Evidence Boundary',
        labelHi: 'प्रमाण की सीमा',
        description: 'Modern ultra-processed additives (such as maltodextrin or synthetic emulsifiers) do not have classical Vipaka records.',
        descriptionHi: 'आधुनिक औद्योगिक योजकों (जैसे माल्टोडेक्सट्रिन) का कोई शास्त्रीय विपाक विवरण नहीं मिलता।',
      },
    ],
    classicalReference: 'Ashtanga Hridaya, Sutrasthana Ch. 9 (Dravyadi Vijnaniya)',
    classicalReferenceHi: 'अष्टांग हृदय, सूत्रस्थान अध्याय 9',
  },
  {
    id: 'dinacharya',
    term: 'Dinacharya (Daily Rhythm)',
    termHi: 'दिनचर्या (दैनिक जीवनशैली)',
    sanskrit: 'दिनचर्या · Daily Routine',
    subtitle: 'Aligning waking, meal timing, hydration, and rest with natural circadian cues.',
    subtitleHi: 'जागने, भोजन करने, जल पीने और विश्राम को प्राकृतिक दैनिक लय के अनुरूप रखना।',
    summary:
      'Dinacharya emphasizes regular meal windows, eating the primary meal when midday digestive readiness is strongest, avoiding heavy late-night snacking, and staying attentive to true hunger before eating.',
    summaryHi:
      'दिनचर्या में नियमित समय पर भोजन, मध्याह्न में मुख्य आहार, रात्रि में हल्का भोजन और वास्तविक भूख लगने पर ही खाने पर बल दिया गया है।',
    keyElements: [
      {
        label: 'Midday Digestive Window',
        labelHi: 'मध्याह्न भोजन समय',
        description: 'Traditional texts suggest larger or richer meals around midday rather than late at night.',
        descriptionHi: 'पारंपरिक रूप से भारी भोजन दोपहर में और रात्रि का भोजन हल्का रखने की सलाह दी जाती है।',
      },
      {
        label: 'Mindful Packaging Awareness',
        labelHi: 'पैकेज्ड फूड सजगता',
        description: 'Reading ingredient panels helps spot hidden sugars, excess sodium, and ultra-processed snack habits between meals.',
        descriptionHi: 'लेबल पढ़ने से छिपी हुई शर्करा, अधिक नमक और अनावश्यक स्नैक्स से बचने में सहायता मिलती है।',
      },
    ],
    classicalReference: 'Ashtanga Hridaya, Sutrasthana Ch. 2 (Dinacharya Adhyaya)',
    classicalReferenceHi: 'अष्टांग हृदय, सूत्रस्थान अध्याय 2',
  },
  {
    id: 'ritucharya',
    term: 'Ritucharya (Seasonal Living)',
    termHi: 'ऋतुचर्या (मौसम के अनुसार आहार)',
    sanskrit: 'ऋतुचर्या · Six Seasons',
    subtitle: 'Adapting food warmth, moisture, and spice balance across six traditional seasons.',
    subtitleHi: 'छह ऋतुओं के अनुसार भोजन की ऊष्णता, स्निग्धता और मसालों का संतुलन बदलना।',
    summary:
      'Ayurveda divides the year into six Ritus: Shishira (late winter), Vasanta (spring), Grishma (summer), Varsha (monsoon), Sharad (autumn), and Hemanta (early winter). Diet shifts smoothly during seasonal transitions (Ritusandhi) rather than changing abruptly.',
    summaryHi:
      'आयुर्वेद में वर्ष को छह ऋतुओं—शिशिर, वसंत, ग्रीष्म, वर्षा, शरद और हेमन्त—में बाँटा गया है। ऋतुसंधि (मौसम बदलाव) में आहार धीरे-धीरे बदलना चाहिए।',
    keyElements: [
      {
        label: 'Cool & Dry Seasons (Hemanta / Shishira)',
        labelHi: 'हेमन्त और शिशिर (शीत ऋतु)',
        description: 'Warm, cooked, mildly unctuous meals and gentle spices like ginger, cumin, and sesame are traditionally favored.',
        descriptionHi: 'गर्म, पका हुआ, हल्का स्निग्ध भोजन और अदरक, जीरा, तिल जैसे मसाले अनुकूल माने जाते हैं।',
      },
      {
        label: 'Warm & Humid Seasons (Grishma / Varsha / Sharad)',
        labelHi: 'ग्रीष्म, वर्षा और शरद',
        description: 'Lighter preparations, cooling herbs like fennel or coriander, and avoiding overly fried or stale foods are emphasized.',
        descriptionHi: 'हल्का भोजन, सौंफ-धनिया जैसे शीतल मसाले और तले या बासी भोजन से बचाव उपयुक्त माना जाता है।',
      },
    ],
    classicalReference: 'Charaka Samhita, Sutrasthana Ch. 6 (Tasyashitiya Adhyaya)',
    classicalReferenceHi: 'चरक संहिता, सूत्रस्थान अध्याय 6',
  },
];
