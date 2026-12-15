import type { AllergyDietaryAlert, SeasonalContext } from '../types/ayurveda';

const alerts: Record<string, [string, string]> = {
  pediatric_: ['१८ वर्षांखालील वापरकर्ता', 'वैयक्तिक आहार मार्गदर्शनासाठी पालक आणि तज्ज्ञांचा सल्ला घ्या.'],
  cross_contact_unparsed_: ['संपर्काची अस्पष्ट सूचना', 'नेमका कोणता घटक आहे हे ओळखता आलं नाही. पाकीट काळजीपूर्वक तपासा.'],
  cross_contact_: ['अ‍ॅलर्जीच्या घटकाशी संपर्क शक्य', 'निर्मितीदरम्यान संपर्क येऊ शकतो. अ‍ॅलर्जीची सूचना काळजीपूर्वक तपासा.'],
  allergy_: ['अ‍ॅलर्जीशी जुळणारा घटक', 'हा घटक तुमच्या अ‍ॅलर्जीशी जुळतो. पाकिटावरील सूचना नक्की तपासा.'],
  custom_allergy_: ['तुम्ही नोंदवलेली अ‍ॅलर्जी', 'हा घटक तुमच्या यादीशी जुळतो. पाकिटावरील सूचना तपासा.'],
  unknown_ingredient_: ['अनोळखी घटक', 'अ‍ॅलर्जीचा धोका आणि आहाराशी सुसंगती निश्चित करता आली नाही.'],
  check_spelling_: ['मिठाचे लेबल तपासा', 'शब्दलेखन वेगळे आहे. आयोडीनची खात्री करण्यासाठी पाकीट तपासा.'],
  diet_vegan_unknown_: ['स्रोत अस्पष्ट', 'हा घटक पूर्णपणे वनस्पतीजन्य आहे का ते तपासा.'],
  diet_vegan_: ['वनस्पतीजन्य आहाराशी विसंगत', 'यात प्राणिजन्य घटक आहे.'],
  diet_vegetarian_unknown_: ['शाकाहारी असल्याची खात्री नाही', 'पाकिटावरचं शाकाहारी किंवा मांसाहारी चिन्ह तपासा.'],
  diet_vegetarian_: ['शाकाहाराशी विसंगत', 'यात अंडी, मासे किंवा इतर प्राणिजन्य घटक आहेत.'],
  diet_jain_unknown_: ['स्रोत अस्पष्ट', 'जैन आहारासाठी योग्य आहे का ते तपासा.'],
  diet_jain_: ['जैन आहाराची सूचना', 'हा कंदमूळ किंवा मांसाहारी घटक जैन आहारात सहसा टाळला जातो.'],
  diet_sugar_: ['गोडवा देणारा घटक', 'तुम्ही अतिरिक्त साखर टाळण्याचा पर्याय निवडला आहे.'],
  diet_sodium_: ['मिठाची सूचना', 'एका वाढपातील सोडियमचं प्रमाण तपासा.'],
  diet_caffeine_: ['कॅफीनची शक्यता', 'तुम्ही कॅफीन टाळण्याचा पर्याय निवडला आहे.'],
};
export function alertMr(a: AllergyDietaryAlert) {
  const key = Object.keys(alerts).find(k => a.id?.startsWith(k));
  if (!key) return a;
  const [heading, body] = alerts[key];
  const title = heading + (a.title.includes(': ') ? a.title.slice(a.title.indexOf(': ')) : '');
  return { title, detail: [title, a.matchedIngredient, body].filter(Boolean).join('. ') };
}

const seasons: Record<string, string> = {
  Grishma: 'ग्रीष्म म्हणजे उन्हाळा. या ऋतूत उष्णतेचा विचार केला जातो.',
  Varsha: 'वर्षा म्हणजे पावसाळा. या काळात ताज्या, गरम जेवणाचा पारंपरिक उल्लेख आहे.',
  Hemanta: 'हेमंत म्हणजे हिवाळ्याची सुरुवात. या काळात हवेत गारवा वाढतो.',
  Shishira: 'शिशिर म्हणजे हिवाळ्याचा उत्तरार्ध. या काळात हवा थंड आणि कोरडी असते.',
  Vasanta: 'वसंत म्हणजे थंडी कमी होऊन उष्णता वाढण्याचा काळ.',
  Sharad: 'शरद म्हणजे पावसानंतरचा काळ. या दिवसांत पुन्हा ऊन जाणवू शकतं.',
};
export function seasonMr(context: SeasonalContext) {
  return seasons[context.rituName.split(/[ (\-]/)[0]] ?? context.rituSummary;
}

export const samplesMr: Record<string, {category:string; productName:string; note:string}> = {
  sample_turmeric_ginger_tea: {
    category: 'वनौषधी पेय', productName: 'हळद आणि आल्याचा मसालेदार काढा',
    note: 'मसाल्यांचे उष्ण आणि शीत गुण ग्रंथांमध्ये कसे वर्णिले आहेत ते पाहा.',
  },
  sample_masala_oats: {
    category: 'पाकीटबंद पदार्थ', productName: 'झटपट मसाला ओट्स',
    note: 'मसाले, आधुनिक अतिरिक्त घटक आणि सोयाच्या अ‍ॅलर्जीची तपासणी पाहा.',
  },
  sample_cardamom_biscuits: {
    category: 'खाऊ', productName: 'गहू, वेलची आणि गुळाची बिस्किटं',
    note: 'ग्लूटेन, तूप आणि बदामाशी संबंधित अ‍ॅलर्जीच्या सूचना पाहा.',
  },
};

const suggestions: Record<string, [string, string]> = {
  'Balance warming spices in warm local weather': ['गरम हवेत मसाल्यांचं प्रमाण', 'या पदार्थात उष्ण गुणाचे मसाले आहेत. स्थानिक उष्णता लक्षात घेऊन प्रमाण आणि सोबतचे पदार्थ निवडा.'],
  'Gentle warming profile for seasonal comfort': ['ऋतू आणि मसाले', 'पारंपरिक पद्धतीत थोडे उष्ण मसाले गरम पाणी किंवा ताज्या जेवणासोबत घेतले जातात.'],
  'Cooling aromatics present': ['शीत गुणाचे घटक', 'जुळलेल्या मसाल्यांच्या नोंदींमध्ये शीत वीर्य नमूद आहे. हे वर्णन फक्त त्या घटकांना लागू होते.'],
  'Check the packaged food label': ['पाकिटावरील माहिती तपासा', 'घटकांची यादी, पोषण तक्ता आणि अॅलर्जीची सूचना तपासा.'],
  'Packaged food context & Dinacharya timing': ['पाकीटबंद पदार्थ आणि दिनचर्या', 'पारंपरिक दिनचर्येत उशिरा रात्री खाण्याऐवजी दिवसा जेवण्याला प्राधान्य आहे.'],
  'Self-reported Prakriti reference': ['तुम्ही नोंदवलेली प्रकृती', 'पदार्थ हलका किंवा जड, उष्ण किंवा शीत वाटतो का आणि खाल्ल्यावर कसं वाटतं ते पाहा. अ‍ॅप प्रकृतीचं निदान करत नाही.'],
  'Gentle digestion consideration': ['पचनाचा विचार', 'ज्येष्ठांसाठी परंपरेत गरम, सौम्य मसाल्यांच्या आणि पचायला हलक्या पदार्थांना प्राधान्य आहे.'],
  'Mindful portion and freshly prepared balance': ['प्रमाण आणि ताजे पदार्थ', 'पाकीटबंद पदार्थांसोबत ताजे हंगामी पदार्थ आणि पाण्याचा विचार करा. पोट कधी भरतं ते लक्षात घ्या.'],
};
export function suggestionMr(s: {title:string; detail:string}) {
  const match = suggestions[s.title.split(' (')[0]];
  return match ? {title:match[0], detail:match[1]} : s;
}
