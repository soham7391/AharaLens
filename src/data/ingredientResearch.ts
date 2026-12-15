import type { IdentifiedIngredient, Language } from '../types/ayurveda';

type Study = {
  family: string;
  plantUrl: string;
  pmid: number;
  year: number;
  summary: Record<Language, string>;
  limitation: Record<Language, string>;
};

const plant = (slug: string) => 'https://plants.ces.ncsu.edu/plants/' + slug + '/';
const ginger: Study = {
  family: 'Zingiberaceae', plantUrl: plant('zingiber-officinale'), pmid: 21218090, year: 2011,
  summary: {
    mr: 'अपचन असलेल्या ११ जणांच्या अभ्यासात आल्याच्या कॅप्सूलमुळे पोट लवकर रिकामं झालं, पण अपचनाच्या त्रासात स्पष्ट फरक दिसला नाही.',
    en: 'Eleven people with indigestion tried capsules with and without ginger. Food left the stomach faster with ginger, but the study found no clear difference in indigestion symptoms.',
    hi: 'अपच वाले 11 लोगों ने अदरक वाले और बिना अदरक वाले कैप्सूल आज़माए। अदरक से खाना पेट से जल्दी आगे बढ़ा, लेकिन अपच के लक्षणों में स्पष्ट अंतर नहीं मिला।',
  },
  limitation: {
    mr: 'या छोट्या अभ्यासावरून आल्याच्या चहाचा परिणाम सांगता येत नाही.',
    en: 'This small study tested capsules before a meal. It cannot tell us how much ginger is in a cup of tea or how it will feel.',
    hi: 'इस छोटे अध्ययन में खाने से पहले कैप्सूल दिए गए। इससे एक कप चाय में अदरक की मात्रा या उसका असर पता नहीं चलता।',
  },
};

const studies = new Map<string, Study>([
  ['badama', {
    family: 'Rosaceae', plantUrl: 'https://powo.science.kew.org/taxon/30003057-2', pmid: 40944180, year: 2025,
    summary: {
      mr: '२,४८५ सहभागींच्या अभ्यासांत बदाम खाणाऱ्या गटात एलडीएल कोलेस्टेरॉल थोडं कमी झालं.',
      en: 'Researchers combined trial results from 2,485 participants. On average, people eating almonds had a small drop in LDL, a type of cholesterol, compared with the other groups.',
      hi: 'शोधकर्ताओं ने 2,485 लोगों के परीक्षणों के नतीजे मिलाए। दूसरे समूहों की तुलना में बादाम खाने वालों में औसतन एलडीएल नाम के कोलेस्ट्रॉल में थोड़ी कमी दिखी।',
    },
    limitation: {
      mr: 'बिस्किटात बदामाचं प्रमाण कमी असू शकतं. प्रमाण आणि अ‍ॅलर्जीची सूचना तपासा.',
      en: 'A biscuit with a few almond pieces may contain far less than people ate in the trials. Check the almond percentage and any nut allergy warnings.',
      hi: 'बिस्कुट में बादाम के कुछ टुकड़े अध्ययन में खाई गई मात्रा से बहुत कम हो सकते हैं। पैकेट पर बादाम का प्रतिशत और एलर्जी की चेतावनी देखें।',
    },
  }],
  ['tila', {
    family: 'Pedaliaceae', plantUrl: 'https://powo.science.kew.org/taxon/675971-1', pmid: 41089589, year: 2025,
    summary: {
      mr: 'वाढलेला रक्तदाब असलेल्या लोकांवरील चार ते आठ आठवड्यांच्या सहा अभ्यासांत तिळाच्या पदार्थांनी काही मोजमाप सुधारली. अभ्यासांतील फरकांमुळे निष्कर्ष अनिश्चित आहेत.',
      en: 'Six trials lasting four to eight weeks tested sesame products in people with elevated blood pressure. Some measurements improved, but the trials differed so much that the reviewers had very little confidence in the results.',
      hi: 'चार से आठ हफ़्तों के छह अध्ययनों में बढ़े हुए ब्लड प्रेशर वाले लोगों को तिल से बने पदार्थ दिए गए। कुछ जाँचों में सुधार दिखा, लेकिन अध्ययनों में इतने अंतर थे कि नतीजों पर बहुत कम भरोसा किया जा सकता है।',
    },
    limitation: {
      mr: 'वरून तीळ घातल्याने रक्तदाब कमी होईल असं मानता येत नाही. अ‍ॅलर्जी तपासा.',
      en: 'A sprinkle of sesame seeds on a snack cannot be expected to lower blood pressure. Allergy warnings still apply.',
      hi: 'नाश्ते पर थोड़े से तिल छिड़के होने से ब्लड प्रेशर घटने का अनुमान नहीं लगा सकते। एलर्जी की चेतावनी पर ध्यान दें।',
    },
  }],
  ['jeeraka', {
    family: 'Apiaceae', plantUrl: plant('cuminum-cyminum'), pmid: 25456022, year: 2014,
    summary: {
      mr: 'वजन कमी करण्याच्या कार्यक्रमात ८८ महिलांचा तीन महिने अभ्यास झाला. दह्यात जिरेपूड घेतलेल्या गटात एलडीएलसह रक्तातील चरबीच्या मोजमापांत सुधारणा दिसली.',
      en: 'In a three-month study of 88 women following a weight-loss programme, the group eating cumin powder with yoghurt showed improvements in blood fats, including LDL cholesterol.',
      hi: 'वज़न घटाने के कार्यक्रम में शामिल 88 महिलाओं पर तीन महीने का अध्ययन हुआ। दही के साथ जीरा पाउडर खाने वाले समूह में एलडीएल कोलेस्ट्रॉल समेत खून में कुछ वसा के स्तर में सुधार दिखा।',
    },
    limitation: {
      mr: 'आहार आणि प्रमाण ठरलेलं होतं. या पदार्थातील जिऱ्याचा परिणाम त्यावरून सांगता येत नाही.',
      en: 'The study used measured portions within a planned diet. It cannot predict the effect of cumin seasoning in this product.',
      hi: 'अध्ययन में तय आहार के साथ जीरे की नापी हुई मात्रा दी गई। इससे इस पैकेट में मसाले के तौर पर मिले जीरे का असर नहीं पता चलता।',
    },
  }],
  ['shunthi', ginger], ['ardraka', ginger],
  ['haridra', {
    family: 'Zingiberaceae', plantUrl: plant('curcuma-longa'), pmid: 39882178, year: 2025,
    summary: {
      mr: 'गुडघ्याचा सौम्य ते मध्यम ऑस्टिओआर्थरायटिस असलेल्या १३९ जणांच्या ९० दिवसांच्या अभ्यासात हळदीचा खास अर्क घेतलेल्यांनी तुलना गटापेक्षा जास्त आराम मिळाल्याचं सांगितलं.',
      en: 'Researchers followed 139 people with mild to moderate knee osteoarthritis for 90 days. People who took a special turmeric extract reported more pain relief than those who took a lookalike pill without the extract.',
      hi: 'घुटने के हल्के से मध्यम ऑस्टियोआर्थराइटिस वाले 139 लोगों पर 90 दिन तक अध्ययन हुआ। हल्दी का खास अर्क लेने वालों ने बिना अर्क की वैसी ही गोली लेने वालों की तुलना में दर्द में ज़्यादा आराम बताया।',
    },
    limitation: {
      mr: 'मसाल्यातल्या हळदीचा परिणाम या अर्कासारखाच होईल असं म्हणता येत नाही.',
      en: 'The researchers tested a concentrated extract. The same effect cannot be assumed for turmeric used as a spice.',
      hi: 'अध्ययन में गाढ़ा अर्क इस्तेमाल हुआ। मसाले के रूप में हल्दी से वही असर होगा, ऐसा नहीं मान सकते।',
    },
  }],
  ['ela', {
    family: 'Zingiberaceae', plantUrl: plant('elettaria-cardamomum'), pmid: 29026804, year: 2017,
    summary: {
      mr: 'रक्तातील साखर वाढलेल्या ८० महिलांच्या दोन महिन्यांच्या अभ्यासात हिरवी वेलची घेतलेल्या गटाला साखर किंवा रक्तदाबासाठी स्पष्ट अतिरिक्त फायदा दिसला नाही.',
      en: 'Researchers studied 80 women with higher than normal blood sugar. After two months, the women taking green cardamom showed no clear advantage in blood sugar or blood pressure over those taking a comparison powder.',
      hi: '80 महिलाओं के खून में शुगर सामान्य से अधिक थी। दो महीने बाद हरी इलायची लेने वाली महिलाओं में दूसरा पाउडर लेने वालों के मुकाबले शुगर या ब्लड प्रेशर में कोई साफ़ फ़ायदा नहीं दिखा।',
    },
    limitation: {
      mr: 'अभ्यास पूरक पदार्थाचा होता. वेलचीचा स्वाद असलेल्या पदार्थांचा नव्हता.',
      en: 'This was a supplement study in one group of women. It did not test cardamom-flavoured foods.',
      hi: 'यह अध्ययन महिलाओं के एक समूह में पूरक के तौर पर दी गई इलायची पर था। इलायची वाले खाद्य पदार्थों की जाँच नहीं हुई।',
    },
  }],
  ['twak', {
    family: 'Lauraceae', plantUrl: plant('cinnamomum-verum'), pmid: 22972104, year: 2012,
    summary: {
      mr: '२०१२ मधील आढाव्यात मधुमेहाच्या उपचारांसाठी दालचिनीचा उपयोग होतो का हे स्पष्ट झालं नाही.',
      en: 'In 2012, researchers compared several studies of cinnamon. They could not tell from those studies whether cinnamon helps treat diabetes.',
      hi: '2012 की कोक्रेन समीक्षा में मधुमेह के इलाज के लिए दालचीनी के पक्ष में पर्याप्त प्रमाण नहीं मिले।',
    },
    limitation: {
      mr: 'या जुन्या आढाव्यात विविध प्रकार होते. नावावरून प्रजाती कळत नाही. लिंक हे एक उदाहरण आहे.',
      en: 'This older review covers several preparations. The word cinnamon alone does not identify the species. The plant link shows one example.',
      hi: 'इस पुरानी समीक्षा में कई रूपों का अध्ययन हुआ। केवल दालचीनी नाम से प्रजाति तय नहीं होती। वनस्पति लिंक एक उदाहरण है।',
    },
  }],
  ['maricha', {
    family: 'Piperaceae', plantUrl: 'https://powo.science.kew.org/taxon/urn%3Alsid%3Aipni.org%3Anames%3A682369-1',
    pmid: 29691526, year: 2018,
    summary: {
      mr: '१६ निरोगी व्यक्तींना तुलनेसाठी दिलेल्या पेयापेक्षा मिरीचं पेय घेतल्यावर भूक कमी जाणवली. जेवणानंतरच्या साखरेत फारसा फरक नव्हता.',
      en: 'In a trial with 16 healthy volunteers, people reported less hunger after a black pepper drink than after a comparison drink. Blood sugar responses after eating were similar.',
      hi: '16 स्वस्थ लोगों के अध्ययन में दूसरे पेय की तुलना में काली मिर्च वाला पेय पीने पर कम भूख महसूस हुई। खाने के बाद खून में शुगर का बदलाव मिलता जुलता था।',
    },
    limitation: {
      mr: 'यावरून वजनावरचा दीर्घकालीन परिणाम कळत नाही.',
      en: 'A short experiment with one drink cannot establish long-term effects on weight.',
      hi: 'एक पेय पर हुए छोटे प्रयोग से लंबे समय में वज़न पर असर पता नहीं चलता।',
    },
  }],
  ['tulasi', {
    family: 'Lamiaceae', plantUrl: plant('ocimum-tenuiflorum'), pmid: 36185698, year: 2022,
    summary: {
      mr: '१०० प्रौढांच्या आठ आठवड्यांच्या अभ्यासात तुळशीचा खास अर्क घेतलेल्या गटाने तुलना गटापेक्षा ताण अधिक कमी झाल्याचं सांगितलं.',
      en: 'Researchers asked 100 adults about their stress over eight weeks. People who took a special tulsi extract reported a bigger improvement than those who took a similar pill without it.',
      hi: 'आठ हफ़्तों में 100 वयस्कों से उनके तनाव के बारे में पूछा गया। तुलसी का खास अर्क लेने वालों ने बिना अर्क की वैसी ही गोली लेने वालों से ज़्यादा राहत बताई।',
    },
    limitation: {
      mr: 'अभ्यासात तुळशीचा काढा वापरला नव्हता.',
      en: 'The researchers studied a particular extract. They did not test brewed tulsi leaves.',
      hi: 'शोधकर्ताओं ने एक खास अर्क की जाँच की। तुलसी की पत्तियों से बनी चाय की जाँच नहीं हुई।',
    },
  }],
]);

export function studyScope(pmid:number, language:Language) {
  const review = [40944180,41089589,22972104].includes(pmid);
  return {
    en: review ? 'Research review · abstract' : 'Human trial · abstract',
    hi: review ? 'शोध समीक्षा · सारांश' : 'मानव परीक्षण · सारांश',
    mr: review ? 'संशोधनाचा आढावा · सारांश' : 'मानवी चाचणी · सारांश',
  }[language];
}

// Inspect the original wording before assistant aliases can discard qualifiers.
export function matchesStudyForm(id: string, text: string) {
  if (id === 'ela') return /green cardamom|elettaria|छोटी इलायची|हरी इलायची|हिरवी वेलची|हिरव्या वेलची/i.test(text)
    && !/black cardamom|large cardamom|बड़ी इलायची|काली इलायची|काळी वेलची/i.test(text);
  if (id === 'jeeraka') return !/black[ -]cumin|kala jeera|kalonji|nigella|काला जीरा|काळे जिरे|कलौंजी/i.test(text);
  if (id === 'badama') return !/flavou?r|essence|extract|milk|oil|दूध|तेल|फ्लेवर/i.test(text);
  return true;
}

export function singleFoodId(ingredient: IdentifiedIngredient) {
  const id = ingredient.canonicalId;
  if (!id || ingredient.isCrossContactStatement ||
      ingredient.matchedComponents?.some(c => c.canonicalId !== id &&
        !(id === 'shunthi' && c.canonicalId === 'ardraka'))) return;
  if (!matchesStudyForm(id, ingredient.rawInput)) return;
  if (/^(allergen|may contain|contains|processed in|manufactured in)\b/i.test(ingredient.rawInput.trim())) return;
  return id;
}

export function researchFor(ingredient: IdentifiedIngredient) {
  // Both forms share the same research card. Keep the classical form unresolved.
  if (!ingredient.isCrossContactStatement && /^ginger$/i.test(ingredient.rawInput.trim())) return ginger;
  const id = singleFoodId(ingredient);
  return id ? studies.get(id) : undefined;
}
