import type {
  IdentifiedIngredient,
  MatchedComponent,
  TriStateFlag,
} from '../../src/types/ayurveda.ts';

export interface SynonymEntry {
  canonicalId: string | null;
  patterns: RegExp[];
  excludeIfMatches?: RegExp[];
  displayName: string;
  displayNameHi: string;
  sanskritName?: string;
  sanskritNameHi?: string;
  botanicalName?: string;
  category: MatchedComponent['category'];
  allergenFlags?: string[];
  dietaryFlags?: Partial<IdentifiedIngredient['dietaryFlags']>;
}

export interface AllergenRuleConfig {
  allergenId: string;
  labelEn: string;
  labelHi: string;
  patterns: RegExp[];
  excludeContextPatterns?: RegExp[];
}

export const CONFIGURABLE_ALLERGEN_RULES: AllergenRuleConfig[] = [
  {
    allergenId: 'dairy',
    labelEn: 'Dairy / Milk',
    labelHi: 'डेयरी / दूध',
    patterns: [
      /\bmilk\b/i,
      /\bmilk\s*powder\b/i,
      /\bskimmed\s*milk\b/i,
      /\bdairy\s+fat\b/i,
      /\b(?:chhana|chhena|chhenna)\b/i,
      /\bmilk\s*solids\b/i,
      /\bwhey\b/i,
      /\bcasein(?:ate)?\b/i,
      /\blactose\b/i,
      /\bpaneer\b/i,
      /\bdahi\b/i,
      /\bcurd\b/i,
      /\byogurt\b/i,
      /\byoghurt\b/i,
      /\bkhoya\b/i,
      /\bmawa\b/i,
      /\bcream\b/i,
      /\bbuttermilk\b/i,
      /\bcheese\b/i,
      /\bghee\b/i,
      /\bghrita\b/i,
      /\bclarified\s*butter\b/i,
      /\bbutter\b/i,
    ],
    excludeContextPatterns: [
      /\b(?:soy|soya|almond|oat|coconut|rice|cashew|hemp|pea|hazelnut|pistachio)\s+milk\b/gi,
      /\b(?:peanut|almond|cashew|hazelnut|walnut|sunflower(?:\s+seed)?|seed|nut|cocoa|shea|mango)\s+butter\b/gi,
      /\b(?:coconut)\s+cream\b/gi,
    ],
  },
  {
    allergenId: 'gluten',
    labelEn: 'Gluten / Wheat / Barley / Rye',
    labelHi: 'ग्लूटेन / गेहूँ / जौ / राई',
    patterns: [
      /\bwheat\b/i,
      /\batta\b/i,
      /\bmaida\b/i,
      /\bgodhuma\b/i,
      /\bgluten\b/i,
      /\bbarley\b/i,
      /\bmalt\b/i,
      /\brye\b/i,
      /\bspelt\b/i,
      /\btriticale\b/i,
      /\bkamut\b/i,
      /\bsemolina\b/i,
      /\bsuji\b/i,
      /\bsooji\b/i,
      /\bdurum\b/i,
      /\bcouscous\b/i,
      /\bbulgur\b/i,
      /\bfarro\b/i,
    ],
  },
  {
    allergenId: 'peanuts',
    labelEn: 'Peanuts',
    labelHi: 'मूंगफली',
    patterns: [/\bpeanuts?\b/i, /\bgroundnuts?\b/i, /\bmoongfali\b/i, /\barachis\b/i],
  },
  {
    allergenId: 'tree_nuts',
    labelEn: 'Tree Nuts',
    labelHi: 'ट्री नट्स (बादाम आदि)',
    patterns: [
      /\balmonds?\b/i,
      /\bbadam\b/i,
      /\bvatada\b/i,
      /\bcashews?\b/i,
      /\bkaju\b/i,
      /\bwalnuts?\b/i,
      /\bakhrot\b/i,
      /\bpistachios?\b/i,
      /\bpista\b/i,
      /\bhazelnuts?\b/i,
      /\bpecans?\b/i,
      /\bmacadamia\b/i,
      /\bbrazil\s*nuts?\b/i,
      /\bpine\s*nuts?\b/i,
      /\btree\s*nuts?\b/i,
    ],
  },
  {
    allergenId: 'soy',
    labelEn: 'Soy',
    labelHi: 'सोया',
    patterns: [
      /\bsoya?\b/i,
      /\bsoybean\b/i,
      /\bsoya\s*bean\b/i,
      /\bsoy\s*lecithin\b/i,
      /\bsoya\s*lecithin\b/i,
      /\btofu\b/i,
      /\bedamame\b/i,
      /\btamari\b/i,
      /\bmiso\b/i,
      /\btvp\b/i,
    ],
  },
  {
    allergenId: 'egg',
    labelEn: 'Egg',
    labelHi: 'अंडा',
    patterns: [
      /\beggs?\b/i,
      /\begg\s*(?:white|yolk|powder|solids|lecithin)\b/i,
      /\balbumen\b/i,
      /\bovalbumin\b/i,
      /\bovomucoid\b/i,
      /\bmayonnaise\b/i,
    ],
  },
  {
    allergenId: 'fish',
    labelEn: 'Fish',
    labelHi: 'मछली',
    patterns: [
      /\bfish\b/i,
      /\banchov(?:y|ies)\b/i,
      /\bcod\b/i,
      /\bsalmon\b/i,
      /\btuna\b/i,
      /\bsardines?\b/i,
      /\bmackerel\b/i,
      /\bfish\s*(?:oil|sauce|gelatin)\b/i,
    ],
  },
  {
    allergenId: 'shellfish',
    labelEn: 'Shellfish / Crustaceans',
    labelHi: 'शेलफिश / क्रस्टेशियन',
    patterns: [
      /\bshellfish\b/i,
      /\bshrimp\b/i,
      /\bprawns?\b/i,
      /\bcrab\b/i,
      /\blobster\b/i,
      /\bcrustaceans?\b/i,
      /\bmolluscs?\b/i,
      /\bmollusks?\b/i,
      /\boysters?\b/i,
      /\bclams?\b/i,
      /\bmussels?\b/i,
      /\bscallops?\b/i,
    ],
  },
  {
    allergenId: 'sesame',
    labelEn: 'Sesame',
    labelHi: 'तिल',
    patterns: [/\bsesame\b/i, /\btila\b/i, /\btil\b/i, /\btahini\b/i, /\bgingelly\b/i],
  },
  {
    allergenId: 'mustard',
    labelEn: 'Mustard',
    labelHi: 'सरसों / राई',
    patterns: [/\bmustard\b/i, /\brai\b/i, /\bsarson\b/i],
  },
  {
    allergenId: 'sulfites',
    labelEn: 'Sulfites',
    labelHi: 'सल्फाइट्स',
    patterns: [
      /\bsulph?ites?\b/i,
      /\bmetabisulph?ites?\b/i,
      /\bsulph?ur\s*dioxide\b/i,
      /\bins\s*22[0-8]\b/i,
      /\be\s*22[0-8]\b/i,
    ],
  },
];

const unspecifiedOrigin = {
  vegan: 'unknown', vegetarian: 'unknown', jainFriendly: 'unknown',
  containsAddedSugar: 'unknown', highSodium: 'unknown', containsCaffeine: 'unknown',
} as const;

const INGREDIENT_SYNONYMS: SynonymEntry[] = [
  {
    canonicalId: null,
    patterns: [/^(?:(?:roasted|ground|soluble|instant)\s+)*chicory(?:\s+root)?(?:\s+(?:powder|extract))?\.?$/i, /^(?:चिकोरी|चिकरी|कासनी)(?: पाउडर)?$/],
    displayName: 'Chicory', displayNameHi: 'चिकोरी', category: 'whole_food',
    dietaryFlags: { containsCaffeine: 'unknown' },
  },
  {
    canonicalId:null,
    patterns:[/^(?:neem|nimba|azadirachta indica|नीम|निम्ब|कडुनिंब)$/i],
    displayName:'Neem', displayNameHi:'नीम', botanicalName:'Azadirachta indica',
    sanskritName:'Nimba', sanskritNameHi:'निम्ब', category:'botanical_spice',
  },
  {
    canonicalId: null,
    patterns: [/^rose\s+water$/i, /^गुलाब जल$/],
    displayName: 'Rose water', displayNameHi: 'गुलाब जल',
    category: 'whole_food', dietaryFlags: unspecifiedOrigin,
  },
  {
    canonicalId: null,
    patterns: [/^mango\s+(?:compound|preparation)$/i],
    displayName: 'Mango preparation', displayNameHi: 'आम का मिश्रण',
    category: 'modern_additive', dietaryFlags: unspecifiedOrigin,
  },
  {
    canonicalId: null,
    patterns: [/^iodidized\s+salt$/i],
    displayName: 'Salt (check spelling)', displayNameHi: 'नमक (वर्तनी जाँचें)',
    category: 'whole_food', dietaryFlags: { ...unspecifiedOrigin, highSodium: 'yes' },
  },
  {
    canonicalId: null,
    patterns: [/^(?:saffron|kesar|केसर)$/i],
    displayName: 'Saffron', displayNameHi: 'केसर', category: 'botanical_spice',
  },
  {
    canonicalId: null,
    patterns: [/^(?:besan|gram flour|chickpea flour|बेसन)$/i],
    displayName: 'Gram flour', displayNameHi: 'बेसन', category: 'whole_food',
  },
  {
    canonicalId: null,
    patterns: [/^(?:active|starter|live) cultures?$/i],
    displayName: 'Food culture', displayNameHi: 'खाद्य कल्चर',
    category: 'modern_additive', dietaryFlags: unspecifiedOrigin,
  },
  {
    canonicalId: null,
    patterns: [/^(?:(?:purified|filtered|drinking|potable|added|mineral)\s+)?water$/i, /^पानी$/],
    displayName: 'Water', displayNameHi: 'पानी', category: 'whole_food',
  },
  {
    canonicalId: null,
    patterns: [/^(?:natural\s+|unsweetened\s+)?cocoa\s+(?:solids?|mass|powder|liquor|nibs?)$/i],
    displayName: 'Cocoa solids / powder', displayNameHi: 'कोको ठोस / पाउडर',
    category: 'whole_food', dietaryFlags: { containsCaffeine: 'unknown' },
  },
  {
    canonicalId: null,
    patterns: [/^cocoa\s+butter$/i],
    displayName: 'Cocoa butter', displayNameHi: 'कोको बटर',
    category: 'sweetener_fat', dietaryFlags: { containsCaffeine: 'unknown' },
  },
  {
    canonicalId: null,
    patterns: [/\b(?:beta[- ]?galactosidase|lactase)\b/i, /β[- ]?galactosidase\b/i],
    displayName: 'Lactase enzyme', displayNameHi: 'लैक्टेज एंजाइम',
    category: 'modern_additive', dietaryFlags: unspecifiedOrigin,
  },
  {
    canonicalId: null,
    patterns: [
      /^(?:ins|e)\s*[-:]?\s*(?:322|476)$/i,
      /^emulsifiers?\s*[:(\[]\s*(?:\d{3}(?:[a-z]|\(i{1,3}\))?\s*,\s*)*\d{3}(?:[a-z]|\(i{1,3}\))?\s*[)\]]$/i,
      /^emulsifiers?\s*[:(\[]?\s*(?:(?:ins|e)\s*)?(?:322|476)(?:\s*[,/&]\s*(?:(?:ins|e)\s*)?(?:322|476))*\s*[)\]]?$/i,
      /^(?:sunflower\s+)?lecithins?$/i,
    ],
    displayName: 'Emulsifier', displayNameHi: 'इमल्सीफायर',
    category: 'modern_additive', dietaryFlags: unspecifiedOrigin,
  },
  {
    canonicalId: 'haridra',
    patterns: [/\bturmeric\b/i, /\bhaldi\b/i, /\bharidra\b/i, /\bcurcuma\b/i, /\bcurcumin\b/i, /^(?:हल्दी|हळद)(?: पाउडर| पावडर)?$/],
    displayName: 'Turmeric (Haridra)',
    displayNameHi: 'हल्दी (हरिद्रा)',
    sanskritName: 'Haridra',
    sanskritNameHi: 'हरिद्रा',
    botanicalName: 'Curcuma longa',
    category: 'botanical_spice',
  },
  {
    canonicalId: 'shunthi',
    patterns: [/\bdry\s*ginger\b/i, /\bdried\s*ginger\b/i, /\bshunthi\b/i, /\bsonth\b/i, /\bginger\s*powder\b/i],
    displayName: 'Dry Ginger (Shunthi)',
    displayNameHi: 'सोंठ (शुण्ठी)',
    sanskritName: 'Shunthi',
    sanskritNameHi: 'शुण्ठी',
    botanicalName: 'Zingiber officinale',
    category: 'botanical_spice',
  },
  {
    canonicalId: null,
    patterns: [/\bginger\b/i, /^zingiber(?: officinale)?$/i],
    excludeIfMatches: [/\b(?:fresh|dry|dried)\s*ginger\b/i, /\bginger\s*powder\b/i, /\b(?:shunthi|sonth|ardraka|adrak)\b/i],
    displayName: 'Ginger (confirm fresh or dry)', displayNameHi: 'अदरक (ताज़ा या सूखा जाँचें)',
    category: 'botanical_spice',
  },
  {
    canonicalId: 'ardraka',
    patterns: [/\bfresh\s+ginger\b/i, /\bardraka\b/i, /\badrak\b/i],
    excludeIfMatches: [/\bdry\s*ginger\b/i, /\bdried\s*ginger\b/i, /\bginger\s*powder\b/i],
    displayName: 'Ginger (Ardraka)',
    displayNameHi: 'अदरक (आर्द्रक)',
    sanskritName: 'Ardraka',
    sanskritNameHi: 'आर्द्रक',
    botanicalName: 'Zingiber officinale',
    category: 'botanical_spice',
  },
  {
    canonicalId: 'jeeraka',
    patterns: [/\bcumin\b/i, /\bjeera\b/i, /\bjeeraka\b/i, /\bcuminum\b/i, /^(?:जीरा|जिरे)(?: पाउडर| पावडर)?$/],
    displayName: 'Cumin (Jeeraka)',
    displayNameHi: 'जीरा (जीरक)',
    sanskritName: 'Jeeraka',
    sanskritNameHi: 'जीरक',
    botanicalName: 'Cuminum cyminum',
    category: 'botanical_spice',
  },
  {
    canonicalId: 'maricha',
    patterns: [/\bblack\s*pepper\b/i, /\bmaricha\b/i, /\bkali\s*mirch\b/i, /\bpiper\s*nigrum\b/i],
    displayName: 'Black Pepper (Maricha)',
    displayNameHi: 'काली मिर्च (मरिच)',
    sanskritName: 'Maricha',
    sanskritNameHi: 'मरिच',
    botanicalName: 'Piper nigrum',
    category: 'botanical_spice',
  },
  {
    canonicalId: 'ela',
    patterns: [/\bcardamom\b/i, /\belaichi\b/i, /\bela\b/i, /\belettaria\b/i, /^(?:हरी इलायची|हिरवी वेलची)$/],
    displayName: 'Green Cardamom (Ela)',
    displayNameHi: 'छोटी इलायची (एला)',
    sanskritName: 'Ela',
    sanskritNameHi: 'एला',
    botanicalName: 'Elettaria cardamomum',
    category: 'botanical_spice',
  },
  {
    canonicalId: 'twak',
    patterns: [/\bcinnamon\b/i, /\bdalchini\b/i, /\btwak\b/i, /\bcinnamomum\b/i],
    displayName: 'Cinnamon (Twak)',
    displayNameHi: 'दालचीनी (त्वक्)',
    sanskritName: 'Twak',
    sanskritNameHi: 'त्वक्',
    botanicalName: 'Cinnamomum verum / cassia',
    category: 'botanical_spice',
  },
  {
    canonicalId: 'dhanyaka',
    patterns: [/\bcoriander\b/i, /\bdhania\b/i, /\bdhanyaka\b/i, /\bcoriandrum\b/i],
    displayName: 'Coriander (Dhanyaka)',
    displayNameHi: 'धनिया (धान्यक)',
    sanskritName: 'Dhanyaka',
    sanskritNameHi: 'धान्यक',
    botanicalName: 'Coriandrum sativum',
    category: 'botanical_spice',
  },
  {
    canonicalId: 'mishreya',
    patterns: [/\bfennel\b/i, /\bsaunf\b/i, /\bmishreya\b/i, /\bfoeniculum\b/i],
    displayName: 'Fennel (Mishreya)',
    displayNameHi: 'सौंफ (मिश्रेया)',
    sanskritName: 'Mishreya',
    sanskritNameHi: 'मिश्रेया',
    botanicalName: 'Foeniculum vulgare',
    category: 'botanical_spice',
  },
  {
    canonicalId: 'amalaki',
    patterns: [/\bamla\b/i, /\bamalaki\b/i, /\bindian\s*gooseberry\b/i, /\bemblica\b/i],
    displayName: 'Amla / Indian Gooseberry (Amalaki)',
    displayNameHi: 'आँवला (आमलकी)',
    sanskritName: 'Amalaki',
    sanskritNameHi: 'आमलकी',
    botanicalName: 'Phyllanthus emblica',
    category: 'botanical_spice',
  },
  {
    canonicalId: 'tulasi',
    patterns: [/\btulsi\b/i, /\btulasi\b/i, /\bholy\s*basil\b/i, /\bocimum\b/i],
    displayName: 'Holy Basil / Tulsi',
    displayNameHi: 'तुलसी',
    sanskritName: 'Tulasi',
    sanskritNameHi: 'तुलसी',
    botanicalName: 'Ocimum tenuiflorum',
    category: 'botanical_spice',
  },
  {
    canonicalId: 'ashwagandha',
    patterns: [/\bashwagandha\b/i, /\bwithania\b/i],
    displayName: 'Ashwagandha Root',
    displayNameHi: 'अश्वगंधा',
    sanskritName: 'Ashwagandha',
    sanskritNameHi: 'अश्वगंधा',
    botanicalName: 'Withania somnifera',
    category: 'botanical_spice',
  },
  {
    canonicalId: 'saindhava',
    patterns: [/\brock\s*salt\b/i, /\bsaindhava\b/i, /\bsendha\s*namak\b/i],
    displayName: 'Rock Salt (Saindhava)',
    displayNameHi: 'सेंधा नमक (सैन्धव)',
    sanskritName: 'Saindhava Lavana',
    sanskritNameHi: 'सैन्धव लवण',
    category: 'whole_food',
    dietaryFlags: { highSodium: 'yes' },
  },
  {
    canonicalId: 'guda',
    patterns: [/\bjaggery\b/i, /\bgud\b/i, /\bgur\b/i, /\bguda\b/i],
    displayName: 'Jaggery (Guda)',
    displayNameHi: 'गुड़ (गुड)',
    sanskritName: 'Guda',
    sanskritNameHi: 'गुड',
    category: 'sweetener_fat',
    dietaryFlags: { containsAddedSugar: 'yes' },
  },
  {
    canonicalId: 'sharkara',
    patterns: [/\bcane\s*sugar\b/i, /\bsharkara\b/i, /\bmishri\b/i, /\bsugar\b/i, /^(?:चीनी|साखर|शर्करा)$/],
    excludeIfMatches: [/\bcorn\s*syrup\b/i, /\bglucose\s*syrup\b/i, /\binvert\s*sugar\b/i],
    displayName: 'Sugar (Sharkara)',
    displayNameHi: 'शर्करा / चीनी',
    sanskritName: 'Sharkara',
    sanskritNameHi: 'शर्करा',
    category: 'sweetener_fat',
    dietaryFlags: { containsAddedSugar: 'yes' },
  },
  {
    canonicalId: 'madhu',
    patterns: [/\bhoney\b/i, /\bmadhu\b/i, /\bshahad\b/i],
    displayName: 'Honey (Madhu)',
    displayNameHi: 'शहद (मधु)',
    sanskritName: 'Madhu',
    sanskritNameHi: 'मधु',
    category: 'sweetener_fat',
    dietaryFlags: { vegan: 'no', containsAddedSugar: 'yes' },
  },
  {
    canonicalId: 'ghrita',
    patterns: [/\bghee\b/i, /\bghrita\b/i, /\bclarified\s*butter\b/i],
    displayName: 'Ghee / Clarified Butter (Ghrita)',
    displayNameHi: 'घी (घृत)',
    sanskritName: 'Ghrita',
    sanskritNameHi: 'घृत',
    category: 'sweetener_fat',
    allergenFlags: ['dairy'],
    dietaryFlags: { vegan: 'no' },
  },
  {
    canonicalId: 'tila',
    patterns: [/\bsesame\b/i, /\btila\b/i, /\btil\b/i, /\btahini\b/i, /\bgingelly\b/i],
    displayName: 'Sesame (Tila)',
    displayNameHi: 'तिल',
    sanskritName: 'Tila',
    sanskritNameHi: 'तिल',
    botanicalName: 'Sesamum indicum',
    category: 'whole_food',
    allergenFlags: ['sesame'],
  },
  {
    canonicalId: 'godhuma',
    patterns: [/\bwheat\b/i, /\batta\b/i, /\bmaida\b/i, /\bgodhuma\b/i, /\bsemolina\b/i, /\bsuji\b/i, /\bsooji\b/i],
    displayName: 'Wheat (Godhuma)',
    displayNameHi: 'गेहूँ (गोधूम)',
    sanskritName: 'Godhuma',
    sanskritNameHi: 'गोधूम',
    botanicalName: 'Triticum aestivum',
    category: 'whole_food',
    allergenFlags: ['gluten'],
  },
  {
    canonicalId: 'badama',
    patterns: [/\balmonds?\b/i, /\bbadam\b/i, /\bvatada\b/i],
    displayName: 'Almond (Vatada)',
    displayNameHi: 'बादाम (वाताद)',
    sanskritName: 'Vatada',
    sanskritNameHi: 'वाताद',
    botanicalName: 'Prunus dulcis',
    category: 'whole_food',
    allergenFlags: ['tree_nuts'],
  },
  {
    canonicalId: 'draksha',
    patterns: [/\braisins?\b/i, /\bdraksha\b/i, /\bkishmish\b/i, /\bmunakka\b/i],
    displayName: 'Raisin (Draksha)',
    displayNameHi: 'किशमिश (द्राक्षा)',
    sanskritName: 'Draksha',
    sanskritNameHi: 'द्राक्षा',
    botanicalName: 'Vitis vinifera',
    category: 'whole_food',
  },
  // Whole foods & non-classical culinary items
  // Match standalone staples only, so e.g. rice syrup isn't classified as plain rice.
  { canonicalId:null, patterns:[/^rice$/i], displayName:'Rice', displayNameHi:'चावल', category:'whole_food' },
  { canonicalId:null, patterns:[/^moong dal$/i], displayName:'Moong dal', displayNameHi:'मूंग दाल', category:'whole_food' },
  { canonicalId:null, patterns:[/^chickpeas$/i], displayName:'Chickpeas', displayNameHi:'चना', category:'whole_food' },
  { canonicalId:null, patterns:[/^cucumber$/i], displayName:'Cucumber', displayNameHi:'खीरा', category:'whole_food' },
  {
    canonicalId: null,
    patterns: [/\boats\b/i, /\brolled\s*oats\b/i, /\boat\s*milk\b/i, /\bavena\b/i],
    displayName: 'Oats',
    displayNameHi: 'ओट्स (जई)',
    botanicalName: 'Avena sativa',
    category: 'whole_food',
  },
  {
    canonicalId: null,
    patterns: [/\bbarley\b/i, /\bmalt\b/i, /\brye\b/i, /\bspelt\b/i, /\btriticale\b/i],
    displayName: 'Barley / Malt / Gluten Grain',
    displayNameHi: 'जौ / माल्ट / ग्लूटेन अनाज',
    category: 'whole_food',
    allergenFlags: ['gluten'],
  },
  {
    canonicalId: null,
    patterns: [/\bonion\b/i, /\bpyaz\b/i, /\bpalandu\b/i],
    displayName: 'Onion',
    displayNameHi: 'प्याज',
    category: 'whole_food',
    dietaryFlags: { jainFriendly: 'no' },
  },
  {
    canonicalId: null,
    patterns: [/\bgarlic\b/i, /\blahsun\b/i, /\blashuna\b/i],
    displayName: 'Garlic',
    displayNameHi: 'लहसुन',
    category: 'whole_food',
    dietaryFlags: { jainFriendly: 'no' },
  },
  {
    canonicalId: null,
    patterns: [/\bpeanuts?\b/i, /\bgroundnuts?\b/i, /\bmoongfali\b/i],
    displayName: 'Peanut / Groundnut',
    displayNameHi: 'मूंगफली',
    category: 'whole_food',
    allergenFlags: ['peanuts'],
  },
  {
    canonicalId: null,
    patterns: [
      /\bmilk\b/i,
      /\bmilk\s*powder\b/i,
      /\bmilk\s*solids\b/i,
      /\bwhey\b/i,
      /\bcasein(?:ate)?\b/i,
      /\bpaneer\b/i,
      /\bkhoya\b/i,
      /\bdairy\s+fat\b/i,
      /\b(?:chhana|chhena|chhenna)\b/i,
      /\bmawa\b/i,
      /\bcurd\b/i,
      /\bdahi\b/i,
      /\bcheese\b/i,
      /\bcream\b/i,
      /\bbutter\b/i,
      /\blactose\b/i,
    ],
    excludeIfMatches: [
      /\b(?:soy|soya|almond|oat|coconut|rice|cashew|hemp|pea|hazelnut|pistachio)\s+milk\b/i,
      /\b(?:peanut|almond|cashew|hazelnut|walnut|sunflower(?:\s+seed)?|seed|nut|cocoa|shea|mango)\s+butter\b/i,
      /\bcoconut\s+cream\b/i,
      /\bclarified\s*butter\b/i,
      /\bghee\b/i,
    ],
    displayName: 'Milk / Dairy Derivative',
    displayNameHi: 'दूध / डेयरी घटक',
    category: 'whole_food',
    allergenFlags: ['dairy'],
    dietaryFlags: { vegan: 'no' },
  },
  {
    canonicalId: null,
    patterns: [/\bsoy\s*milk\b/i, /\bsoya\s*milk\b/i],
    displayName: 'Soy Milk (Plant-Based)',
    displayNameHi: 'सोया दूध (पादप-आधारित)',
    category: 'whole_food',
    allergenFlags: ['soy'],
    dietaryFlags: { vegan: 'yes', vegetarian: 'yes' },
  },
  {
    canonicalId: null,
    patterns: [/\bsoya?\b/i, /\bsoybean\b/i, /\bsoy\s*lecithin\b/i, /\bsoya\s*lecithin\b/i],
    excludeIfMatches: [/\bsoy\s*milk\b/i, /\bsoya\s*milk\b/i],
    displayName: 'Soy / Soy Derivative',
    displayNameHi: 'सोया / सोया घटक',
    category: 'whole_food',
    allergenFlags: ['soy'],
  },
  {
    canonicalId: null,
    patterns: [/\bcashews?\b/i, /\bwalnuts?\b/i, /\bpistachios?\b/i, /\bhazelnuts?\b/i, /\bpecans?\b/i, /\bmacadamia\b/i],
    displayName: 'Tree Nut',
    displayNameHi: 'सूखे मेवे (ट्री नट)',
    category: 'whole_food',
    allergenFlags: ['tree_nuts'],
  },
  {
    canonicalId: null,
    patterns: [/\beggs?\b/i, /\balbumen\b/i, /\bovalbumin\b/i, /\bmayonnaise\b/i],
    displayName: 'Egg / Egg Derivative',
    displayNameHi: 'अंडा / अंडा घटक',
    category: 'whole_food',
    allergenFlags: ['egg'],
    dietaryFlags: { vegan: 'no', vegetarian: 'no', jainFriendly: 'no' },
  },
  {
    canonicalId: null,
    patterns: [/\bfish\b/i, /\banchov(?:y|ies)\b/i, /\bcod\b/i, /\bsalmon\b/i, /\btuna\b/i],
    displayName: 'Fish / Marine Ingredient',
    displayNameHi: 'मछली / समुद्री घटक',
    category: 'whole_food',
    allergenFlags: ['fish'],
    dietaryFlags: { vegan: 'no', vegetarian: 'no', jainFriendly: 'no' },
  },
  {
    canonicalId: null,
    patterns: [/\bshellfish\b/i, /\bshrimp\b/i, /\bprawns?\b/i, /\bcrab\b/i, /\blobster\b/i, /\bcrustaceans?\b/i],
    displayName: 'Shellfish / Crustacean',
    displayNameHi: 'शेलफिश / क्रस्टेशियन',
    category: 'whole_food',
    allergenFlags: ['shellfish'],
    dietaryFlags: { vegan: 'no', vegetarian: 'no', jainFriendly: 'no' },
  },
  {
    canonicalId: null,
    patterns: [/\bmustard\b/i, /\brai\b/i, /\bsarson\b/i],
    displayName: 'Mustard Seed',
    displayNameHi: 'सरसों / राई',
    category: 'botanical_spice',
    allergenFlags: ['mustard'],
  },
  {
    canonicalId: null,
    patterns: [/\btea\s*extract\b/i, /\bgreen\s*tea\b/i, /\bblack\s*tea\b/i, /\bcoffee\b/i, /\bcaffeine\b/i],
    displayName: 'Tea / Coffee / Caffeine Source',
    displayNameHi: 'चाय / कॉफ़ी / कैफीन स्रोत',
    category: 'whole_food',
    dietaryFlags: { containsCaffeine: 'yes' },
  },
  {
    canonicalId: null,
    patterns: [/^salt$/i, /\bedible\s*salt\b/i, /\biodi[sz]ed\s*salt\b/i, /\bcommon\s*salt\b/i, /\bsea\s*salt\b/i],
    displayName: 'Edible / Common Salt',
    displayNameHi: 'सामान्य नमक',
    category: 'whole_food',
    dietaryFlags: { highSodium: 'yes' },
  },
  // Modern industrial additives (explicitly no classical Ayurvedic entry)
  {
    canonicalId: null,
    patterns: [/^(?:maize\s+starch|corn\s*starch|मकई का स्टार्च|मक्याचा स्टार्च)\.?$/i],
    displayName: 'Maize starch (cornstarch)',
    displayNameHi: 'मकई का स्टार्च',
    category: 'modern_additive',
    dietaryFlags: { vegan:'unknown', vegetarian:'unknown', jainFriendly:'unknown' },
  },
  {
    canonicalId: null,
    patterns: [/\bmaltodextrin\b/i],
    displayName: 'Maltodextrin',
    displayNameHi: 'माल्टोडेक्सट्रिन',
    category: 'modern_additive',
    dietaryFlags: { vegan: 'yes', vegetarian: 'yes', jainFriendly: 'unknown' },
  },
  {
    canonicalId: null,
    patterns: [/\bliquid\s+glucose\b/i, /\bglucose\s*syrup\b/i, /\bcorn\s*syrup\b/i, /\binvert\s*sugar\b/i, /\bsucrose\b/i],
    displayName: 'Refined Syrup / Industrial Sweetener',
    displayNameHi: 'रिफाइंड सिरप / औद्योगिक मिठास',
    category: 'modern_additive',
    dietaryFlags: { containsAddedSugar: 'yes', vegan: 'yes', vegetarian: 'yes', jainFriendly: 'unknown' },
  },
  {
    canonicalId: null,
    patterns: [/\bcitric\s*acid\b/i, /\bins\s*330\b/i, /\be\s*330\b/i],
    displayName: 'Citric Acid (INS 330)',
    displayNameHi: 'साइट्रिक एसिड (INS 330)',
    category: 'modern_additive',
    dietaryFlags: { vegan: 'yes', vegetarian: 'yes', jainFriendly: 'unknown' },
  },
  {
    canonicalId: null,
    patterns: [/\bpalm\s*oil\b/i, /\bpalmolein\b/i, /\bvegetable\s*oil\b/i],
    displayName: 'Refined Vegetable / Palm Oil',
    displayNameHi: 'रिफाइंड पामोलीन / वनस्पति तेल',
    category: 'modern_additive',
    dietaryFlags: { vegan: 'yes', vegetarian: 'yes', jainFriendly: 'unknown' },
  },
  {
    canonicalId: null,
    patterns: [/\bsulph?ites?\b/i, /\bmetabisulph?ites?\b/i, /\bsulph?ur\s*dioxide\b/i, /\bins\s*22[0-8]\b/i, /\be\s*22[0-8]\b/i],
    displayName: 'Sulfite Preservative',
    displayNameHi: 'सल्फाइट परिरक्षक',
    category: 'modern_additive',
    allergenFlags: ['sulfites'],
    dietaryFlags: { vegan: 'yes', vegetarian: 'yes', jainFriendly: 'unknown' },
  },
  {
    canonicalId: null,
    patterns: [
      /\bpreservatives?\b/i,
      /\bacidity\s+regulators?\b/i,
      /\braising\s+agents?\b/i,
      /\bsweeteners?\b/i,
      /\bemulsifier\b/i,
      /\bstabili[sz]ers?\b/i,
      /\bflavouring\b/i,
      /\bflavoring\b/i,
      /\bcolou?rs?\b/i,
      /\bins\s*\d+/i,
      /\be\s*\d{3}\b/i,
      /\bxanthan\b/i,
      /\bbenzoate\b/i,
      /\bsorbate\b/i,
    ],
    displayName: 'Modern Food Additive / Processing Agent',
    displayNameHi: 'आधुनिक खाद्य योजक (एडिटिव)',
    category: 'modern_additive',
    dietaryFlags: {
      vegan: 'unknown',
      vegetarian: 'unknown',
      jainFriendly: 'unknown',
      containsAddedSugar: 'unknown',
      highSodium: 'unknown',
      containsCaffeine: 'unknown',
    },
  },
];

// Public display terms only. Conversation matching never edits the scanner rules.
export const ingredientVocabulary = [...new Set(INGREDIENT_SYNONYMS.flatMap(entry =>
  [entry.displayName, entry.displayNameHi, entry.sanskritName ?? '']
    .flatMap(name => name.toLowerCase().match(/[\p{L}\p{M}]+/gu) ?? [])
    .filter(word => word.length >= 5 && !/^(processing|agent|ingredient|common|source|derivative|modern|industrial|based|refined|edible|plant|vegetable)$/.test(word))
))];

const CROSS_CONTACT_REGEX =
  /\b(may\s+contain|traces\s+of|processed\s+in\s+a\s+facility|manufactured\s+(?:in|on)\s+(?:a\s+facility|shared\s+equipment)|cross[- ]contact|allergen\s+advice)\b/i;

function cleanIngredientToken(raw: string): string {
  return raw
    .replace(/\(\s*\d+(\.\d+)?\s*%\s*\)/g, '')
    .replace(/\b\d+(\.\d+)?\s*%/g, '')
    .trim();
}

export function extractAllergensFromText(
  text: string,
  rules: AllergenRuleConfig[] = CONFIGURABLE_ALLERGEN_RULES
): string[] {
  const found = new Set<string>();
  for (const rule of rules) {
    let scrubbed = text;
    if (rule.excludeContextPatterns) {
      for (const ex of rule.excludeContextPatterns) {
        scrubbed = scrubbed.replace(ex, ' ');
      }
    }
    if (rule.patterns.some((re) => re.test(scrubbed))) {
      found.add(rule.allergenId);
    }
  }
  return Array.from(found);
}

function combineTriState(flags: TriStateFlag[]): TriStateFlag {
  if (flags.includes('no')) return 'no';
  if (flags.includes('unknown')) return 'unknown';
  return 'yes';
}

function combinePositiveRiskFlag(flags: TriStateFlag[]): TriStateFlag {
  if (flags.includes('yes')) return 'yes';
  if (flags.includes('unknown')) return 'unknown';
  return 'no';
}

function entryMatchesCleanedText(entry: SynonymEntry, cleaned: string): boolean {
  let target = cleaned;
  if (entry.excludeIfMatches) {
    for (const ex of entry.excludeIfMatches) {
      target = target.replace(new RegExp(ex.source, ex.flags.includes('g') ? ex.flags : `${ex.flags}g`), ' ');
    }
  }
  return entry.patterns.some((re) => re.test(target));
}

export function identifyIngredient(
  rawInput: string,
  allergenRules: AllergenRuleConfig[] = CONFIGURABLE_ALLERGEN_RULES
): IdentifiedIngredient {
  const cleaned = cleanIngredientToken(rawInput);

  // 1. Parse "May contain" and cross-contact warning statements separately
  if (CROSS_CONTACT_REGEX.test(cleaned)) {
    const crossContactAllergens = extractAllergensFromText(cleaned, allergenRules);
    return {
      rawInput,
      canonicalId: null,
      matchedComponents: [],
      isCrossContactStatement: true,
      crossContactAllergens,
      displayName: cleaned || rawInput,
      displayNameHi: cleaned || rawInput,
      category: 'cross_contact_notice',
      allergenFlags: [],
      dietaryFlags: {
        vegan: 'unknown',
        vegetarian: 'unknown',
        jainFriendly: 'unknown',
        containsAddedSugar: 'unknown',
        highSodium: 'unknown',
        containsCaffeine: 'unknown',
      },
    };
  }

  // 2. Multi-match ingredient & allergen extraction (never stops on first match)
  const matchedEntries = INGREDIENT_SYNONYMS.filter((entry) =>
    entryMatchesCleanedText(entry, cleaned)
  );
  const directAllergens = extractAllergensFromText(cleaned, allergenRules);

  if (matchedEntries.length === 0) {
    // Unknown ingredient: NEVER default to vegan=yes, vegetarian=yes, or jainFriendly=yes
    return {
      rawInput,
      canonicalId: null,
      matchedComponents: [],
      isCrossContactStatement: false,
      crossContactAllergens: [],
      displayName: cleaned || rawInput,
      displayNameHi: cleaned || rawInput,
      category: 'unrecognized',
      allergenFlags: directAllergens,
      dietaryFlags: {
        vegan: directAllergens.some((a) => ['dairy', 'egg', 'fish', 'shellfish'].includes(a))
          ? 'no'
          : 'unknown',
        vegetarian: directAllergens.some((a) => ['egg', 'fish', 'shellfish'].includes(a))
          ? 'no'
          : 'unknown',
        jainFriendly: 'unknown',
        containsAddedSugar: 'unknown',
        highSodium: 'unknown',
        containsCaffeine: 'unknown',
      },
    };
  }

  const matchedComponents: MatchedComponent[] = matchedEntries.map((entry) => ({
    canonicalId: entry.canonicalId,
    displayName: entry.displayName,
    displayNameHi: entry.displayNameHi,
    sanskritName: entry.sanskritName,
    sanskritNameHi: entry.sanskritNameHi,
    botanicalName: entry.botanicalName,
    category: entry.category,
    allergenFlags: entry.allergenFlags ?? [],
  }));

  const combinedAllergens = Array.from(
    new Set([
      ...directAllergens,
      ...matchedEntries.flatMap((e) => e.allergenFlags ?? []),
    ])
  );

  // If multiple matches occurred (e.g., "Wheat and Soy Flour"), prioritize classical canonical match for primary metadata,
  // while preserving ALL matchedComponents for downstream retrieval & safety checks.
  const primary =
    matchedEntries.find((e) => e.canonicalId !== null) ?? matchedEntries[0];

  const isMultiMatch = matchedEntries.length > 1;
  const displayName = isMultiMatch
    ? `${cleaned} [${matchedEntries.map((e) => e.displayName).join(' + ')}]`
    : primary.category === 'modern_additive' && cleaned.length > 0 && !primary.canonicalId
    ? cleaned
    : primary.displayName;

  const displayNameHi = isMultiMatch
    ? `${cleaned} [${matchedEntries.map((e) => e.displayNameHi).join(' + ')}]`
    : primary.displayNameHi;

  const veganFlags = matchedEntries.map((e) => e.dietaryFlags?.vegan ?? 'yes');
  const vegetarianFlags = matchedEntries.map((e) => e.dietaryFlags?.vegetarian ?? 'yes');
  const jainFlags = matchedEntries.map((e) => e.dietaryFlags?.jainFriendly ?? 'yes');
  const sugarFlags = matchedEntries.map((e) => e.dietaryFlags?.containsAddedSugar ?? 'no');
  const sodiumFlags = matchedEntries.map((e) => e.dietaryFlags?.highSodium ?? 'no');
  const caffeineFlags = matchedEntries.map((e) => e.dietaryFlags?.containsCaffeine ?? 'no');

  return {
    rawInput,
    canonicalId: primary.canonicalId,
    matchedComponents,
    isCrossContactStatement: false,
    crossContactAllergens: [],
    displayName,
    displayNameHi,
    sanskritName: primary.sanskritName,
    sanskritNameHi: primary.sanskritNameHi,
    botanicalName: primary.botanicalName,
    category: primary.category,
    allergenFlags: combinedAllergens,
    dietaryFlags: {
      vegan: combineTriState(veganFlags),
      vegetarian: combineTriState(vegetarianFlags),
      jainFriendly: combineTriState(jainFlags),
      containsAddedSugar: combinePositiveRiskFlag(sugarFlags),
      highSodium: combinePositiveRiskFlag(sodiumFlags),
      containsCaffeine: combinePositiveRiskFlag(caffeineFlags),
    },
  };
}

export function identifyIngredients(
  rawList: string[],
  allergenRules: AllergenRuleConfig[] = CONFIGURABLE_ALLERGEN_RULES
): IdentifiedIngredient[] {
  return rawList
    .map((item) => item.trim())
    .filter(Boolean)
    .map((item) => identifyIngredient(item, allergenRules));
}
