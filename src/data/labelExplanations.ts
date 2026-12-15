import type { Language } from '../types/ayurveda';

const ingredients = 'https://www.fda.gov/food/food-additives-and-gras-ingredients-information-consumers/types-food-ingredients';
const allergies = 'https://www.fda.gov/food/nutrition-food-labeling-and-critical-foods/food-allergies';
const polyols = 'https://www.accessdata.fda.gov/scripts/interactivenutritionfactslabel/assets/InteractiveNFL_SugarAlcohols_October2021.pdf';
const sugar = 'https://www.who.int/news-room/fact-sheets/detail/sugars-and-dental-caries/';

// Older scan summaries store 150 characters, but their corresponding insight has the full input.
export function completeLabelEntry(entry: string, original?: string) {
  return entry.length === 150 && original?.startsWith(entry) ? original : entry;
}

export function explainLabel(raw: string, language: Language) {
  const hi = language === 'hi';
  const notes: { text: string; url: string; source: string }[] = [];
  function add(mr: string, en: string, hindi: string, url = ingredients, source = 'FDA') {
    notes.push({ text: language === 'mr' ? mr : hi ? hindi : en, url, source });
  }
  const entry = raw.trim();
  const notice = /^(?:allergen|may contain|processed|manufactured|contains (?:wheat|milk|nuts|gluten|sesame))\b/i.test(entry);
  if (notice && /\bcontains\s+(?:wheat|milk|nuts|gluten|sesame)\b/i.test(entry)) {
    add('कंटेन्स म्हणजे हे घटक पदार्थात आहेत. अ‍ॅलर्जी असल्यास ही यादी आधी तपासा.', '“Contains” means the maker declares those allergens in the food. Check this list first against your allergies.',
      '“Contains” के बाद लिखी चीज़ें खाने में मौजूद बताई गई हैं। अपनी एलर्जी के लिए पहले यह सूची देखें।', allergies);
  }
  if (notice && /same facility|also handles|may contain|shared equipment/i.test(entry)) {
    add('मे कंटेन म्हणजे बनवताना इतर घटकांचा संपर्क येऊ शकतो. प्रत्यक्ष असलेल्या घटकांची सूचीही तपासा.', '“Also handles” or “may contain” warns about possible contact during production. An item can appear in both lists. A shared-facility warning never cancels a “contains” statement.',
      '“Also handles” या “May contain” का मतलब है कि बनाते समय संपर्क हो सकता है। अगर कोई चीज़ “Contains” में भी है, तो उसे केवल संपर्क की संभावना न मानें।', allergies);
  }
  if (/\bpolyols?\b.*laxative|\bINS\s*420\b/i.test(entry)) {
    add('पॉलिऑल हे साखरेचे अल्कोहोल प्रकार आहेत. जास्त सॉर्बिटॉलमुळे जुलाब होऊ शकतात. एका तुकड्यातलं प्रमाण इथे कळत नाही.', 'Polyols are sugar alcohols. Some, such as sorbitol, can cause loose stools in larger amounts. This warning does not say how much is in one piece.',
      'पॉलीऑल एक तरह के मीठे पदार्थ हैं। सॉर्बिटॉल जैसे कुछ पॉलीऑल ज़्यादा लेने पर पेट ढीला हो सकता है। चेतावनी से एक टुकड़े में इनकी मात्रा पता नहीं चलती।', polyols);
  }
  if (notice) return notes;
  const beverageSource = 'https://eur-lex.europa.eu/eli/dir/1999/4/oj/eng';
  if (/^(?:maltodextrin|malto-dextrin)\b/i.test(entry)) {
    add('स्टार्च अंशतः तोडून माल्टोडेक्स्ट्रिन बनवतात. कोणता स्टार्च वापरला हे या नावावरून कळत नाही.',
      'Maltodextrin is made by partially breaking down starch. The name alone does not identify the starch source.',
      'स्टार्च को आंशिक रूप से तोड़कर माल्टोडेक्सट्रिन बनाया जाता है। नाम से स्टार्च का स्रोत पता नहीं चलता।',
      'https://www.law.cornell.edu/cfr/text/21/184.1444', '21 CFR § 184.1444');
  } else if (/^(?:(?:roasted|ground|soluble|instant)\s+)*chicory\b|^(?:चिकोरी|चिकरी|कासनी)/i.test(entry)) {
    add('पेयांसाठी चिकोरीचे मूळ वाळवून भाजतात. चिकोरी आणि कॉफी हे वेगळे घटक आहेत.',
      'Chicory in drinks comes from a root that is dried and roasted. It is a separate ingredient from coffee.',
      'पेय में इस्तेमाल होने वाली चिकोरी की जड़ को सुखाकर भूना जाता है। यह कॉफी से अलग घटक है।',
      beverageSource, 'EUR-Lex 1999/4');
  } else if (/^(?:(?:soluble|instant)\s+coffee|coffee\s+extract)\b/i.test(entry)) {
    add('भाजलेल्या कॉफीच्या बियांपासून पाण्याने अर्क काढतात. घटकाची टक्केवारी म्हणजे कॅफीनचे प्रमाण नाही.',
      'Coffee extract is made using water and roasted coffee beans. A percentage beside the ingredient describes its share of the product, not the caffeine content.',
      'भुने हुए कॉफी के बीजों से पानी की मदद से अर्क निकाला जाता है। घटक के पास लिखा प्रतिशत उसकी मात्रा है, कैफीन की मात्रा नहीं।',
      beverageSource, 'EUR-Lex 1999/4');
  }
  if (/^sugar$|^cane sugar$/i.test(entry)) {
    add('दातांवरील जिवाणू साखरेपासून आम्ल बनवतात. वारंवार अधिक साखर खाल्ल्यास दात किडण्याचा धोका वाढतो.', 'Bacteria on teeth turn sugars into acids. Over time, those acids can damage teeth. Studies link higher sugar intake with more cavities.',
      'दाँतों पर मौजूद बैक्टीरिया चीनी से अम्ल बनाते हैं। समय के साथ इससे दाँतों को नुकसान हो सकता है। अध्ययनों में ज़्यादा चीनी खाने और दाँतों में कीड़े लगने का संबंध मिला है।', sugar, 'WHO');
    add('प्रत्येक वाढपात किती साखर घातली आहे आणि तुम्ही किती खाता ते तपासा.', 'The word “sugar” alone tells you very little about the amount. Look for added sugars per serving and check how many servings you eat.',
      'सिर्फ़ चीनी का नाम देखकर मात्रा पता नहीं चलती। पोषण तालिका में एक सर्विंग की मिलाई गई चीनी देखें और अपनी सर्विंग की संख्या से मिलाएँ।', 'https://pubmed.ncbi.nlm.nih.gov/24323509/', 'PubMed');
  } else if (/^(?:refined )?wheat flour\b|^maida\b/i.test(entry)) {
    add('मैदा गव्हापासून बनतो. गव्हाची अ‍ॅलर्जी असल्यास हे लक्षात घ्या.', 'Maida is refined wheat flour. The word “refined” describes processing. The ingredient is still wheat, which matters if you have a wheat allergy.',
      'मैदा गेहूँ से बना बारीक आटा है। रिफाइंड लिखे होने पर भी यह गेहूँ ही है। गेहूँ से एलर्जी हो तो इस नाम पर ध्यान दें।', allergies);
  } else if (/^milk solids?\b/i.test(entry)) {
    add('दुधातील पाणी काढल्यावर उरणारे घटक म्हणजे मिल्क सॉलिड्स. कोरड्या मिश्रणातही हे दुधाचे घटक आहेत.', 'Milk solids are the part of milk left after removing water. Even in a dry cake mix, they count as a milk ingredient.',
      'दूध से पानी हटाने के बाद जो हिस्सा बचता है उसे मिल्क सॉलिड्स कहते हैं। सूखे केक मिक्स में भी यह दूध की सामग्री है।', allergies);
  } else if (/^cake gel\b/i.test(entry)) {
    notes.unshift({ text: language === 'mr' ? 'केक जेल हे मिश्रण आहे. इमल्सीफायर तेल आणि पाणी मिसळून ठेवतात, ह्युमेक्टंट ओलावा टिकवतात आणि स्टॅबिलायझर पोत राखतात.' : hi
      ? 'केक जेल कई चीज़ों का मिश्रण है। इमल्सीफायर तेल और पानी को अलग होने से रोकते हैं। ह्यूमेक्टेंट नमी बनाए रखते हैं और स्टेबलाइज़र बनावट बनाए रखते हैं।'
      : 'Cake gel is a blend. Emulsifiers help oil and water stay mixed. Humectants hold moisture, and stabilisers help the cake keep its texture.', url: ingredients, source: 'FDA' });
  } else if (/^(baking powder|raising agents?)\b/i.test(entry)) {
    add('हे घटक पिठात बुडबुडे तयार करतात. त्यामुळे केक हलका आणि फुगीर होतो.', 'These ingredients release gas in the batter. The bubbles help a cake rise and give it a lighter texture.',
      'ये चीज़ें घोल में गैस के बुलबुले बनाती हैं। इससे केक फूलता है और हल्का बनता है।');
  } else if (/^acidity regulators?\b/i.test(entry)) {
    add('हे घटक आम्लता नियंत्रित करतात. क्रमांकावरून तयार केकची आम्लता कळत नाही.', 'These help control how acidic the food is. The numbers identify additives, but they do not tell you the acidity of the finished cake.',
      'ये खाने का खट्टापन और अम्लता नियंत्रित करते हैं। नंबर से सामग्री की पहचान होती है। तैयार केक की अम्लता पता नहीं चलती।');
  } else if (/^(contains permitted class ii )?preservatives?\b/i.test(entry)) {
    add('संरक्षकांमुळे पदार्थ लवकर खराब होत नाही. साठवण्याच्या सूचना आणि तारीख तपासा.', 'Preservatives slow spoilage, for example by slowing mould growth. The codes identify ingredients. Check the pack separately for storage and date instructions.',
      'प्रिज़र्वेटिव फफूंद बढ़ने जैसी वजहों से खाना खराब होने की रफ़्तार कम करते हैं। कोड से सामग्री की पहचान होती है। रखने का तरीका और तारीख पैकेट पर अलग से देखें।');
  } else if (/flavou?ring substances/i.test(entry)) {
    add('स्वाद किंवा सुगंध देणारे नेमके घटक या शब्दावरून कळत नाहीत.', 'Flavourings add taste or aroma. This wording does not identify the specific flavour compounds.',
      'फ्लेवर से स्वाद या खुशबू आती है। इस पंक्ति से उन पदार्थों के अलग-अलग नाम पता नहीं चलते।');
  } else if (/^edible vegetable oil/i.test(entry)) {
    add('तेलामुळे पोत मऊ होतो. तुलना करताना सारख्या वजनातील संपृक्त चरबी तपासा.', 'Oil helps give baked foods a soft texture. To compare products, check saturated fat for the same amount of food on each nutrition panel.',
      'तेल बेक किए खाने को मुलायम बनाता है। तुलना के लिए दोनों पैकेट की पोषण तालिका में बराबर मात्रा के खाने में सैचुरेटेड फैट देखें।');
  } else if (/^iodized salt$/i.test(entry)) {
    add('आयोडीनयुक्त मिठात आयोडीन घातलेलं असतं. एकूण सोडियम पोषण तक्त्यात पाहा.', 'Iodized salt is salt with added iodine. The nutrition panel gives a better picture of total sodium because other ingredients can add sodium too.',
      'आयोडीन वाले नमक में आयोडीन मिलाया जाता है। दूसरी सामग्री से भी सोडियम मिल सकता है। कुल सोडियम के लिए पोषण तालिका देखें।');
  } else if (/^water$/i.test(entry)) {
    add('पाणी कोरडे घटक मिसळायला मदत करतं. भाजल्यावर किती ओलावा उरतो हे यादीवरून कळत नाही.', 'Water helps dry ingredients mix into a batter. The ingredient list does not tell you how much moisture remains after baking.',
      'पानी सूखी सामग्री का घोल बनाने में मदद करता है। सूची से पता नहीं चलता कि बेक करने के बाद कितनी नमी बची है।');
  }
  return notes;
}
