import type { Language, ScanAnalysisReport } from '../types/ayurveda';

// One short kitchen idea per match. No medicinal or nutrient-equivalence claims.
export const foodIdeas = {
  cocoa: {
    en: 'For a chocolate flavour, stir unsweetened cocoa powder into hot milk.',
    hi: 'चॉकलेट के स्वाद के लिए गरम दूध में बिना चीनी वाला कोको पाउडर मिलाएँ।',
    mr: 'चॉकलेटच्या चवीसाठी गरम दुधात साखर नसलेली कोको पावडर मिसळा.',
  },
  snack: {
    en: 'For a crunchy tea-time snack, try a thin, dry-roasted whole wheat khakhra made with flour and water.',
    hi: 'चाय के साथ कुरकुरे नाश्ते के लिए गेहूँ के आटे और पानी से बना सूखा भुना खाखरा आज़माएँ।',
    mr: 'चहासोबत कुरकुरीत खाऊ म्हणून गव्हाचे पीठ आणि पाणी वापरून कोरडा भाजलेला खाकरा करून पाहा.',
  },
  oats: {
    en: 'For a savoury bowl, cook plain rolled oats in water with dry-roasted cumin.',
    hi: 'मसाला ओट्स के लिए सादे रोल्ड ओट्स को पानी में भुने जीरे के साथ पकाएँ।',
    mr: 'मसाला ओट्ससाठी साधे रोल्ड ओट्स पाण्यात भाजलेल्या जिऱ्यासोबत शिजवा.',
  },
  infusion: {
    en: 'For a simpler spiced drink, steep crushed green cardamom in hot water.',
    hi: 'सादे मसालेदार पेय के लिए गरम पानी में कुटी हरी इलायची डालें।',
    mr: 'साध्या मसालेदार पेयासाठी गरम पाण्यात ठेचलेली हिरवी वेलची घाला.',
  },
  lassi: {
    en: 'For a plain lassi, whisk unsweetened curd with water and roasted cumin.',
    hi: 'सादी लस्सी के लिए बिना चीनी के दही में पानी और भुना जीरा मिलाकर फेंटें।',
    mr: 'साध्या लस्सीसाठी साखर नसलेले दही, पाणी आणि भाजलेले जिरे एकत्र घुसळा.',
  },
  cream: {
    en: 'For a creamy dip, whisk plain strained curd until smooth. It will taste tangier than cream.',
    hi: 'क्रीमी डिप के लिए सादा छना दही फेंटें। इसका स्वाद क्रीम से थोड़ा खट्टा होगा।',
    mr: 'क्रीमी डिपसाठी साधे चक्का दही फेटा. चव क्रीमपेक्षा थोडी आंबट लागेल.',
  },
  milk: {
    en: 'For a spiced milk drink, warm plain milk with crushed green cardamom.',
    hi: 'मसाला दूध के लिए सादे दूध में कुटी हरी इलायची डालकर गरम करें।',
    mr: 'मसाला दुधासाठी साध्या दुधात ठेचलेली हिरवी वेलची घालून गरम करा.',
  },
} as const;

export type FoodIdea = keyof typeof foodIdeas;

export function alternativeText(report: ScanAnalysisReport, language: Language) {
  if (report.pediatricRestricted || !report.foodIdea || !Object.hasOwn(foodIdeas, report.foodIdea)) return;
  return {
    title: {en: 'A homemade alternative', hi: 'घर पर बना विकल्प', mr: 'घरगुती पर्याय'}[language],
    idea: foodIdeas[report.foodIdea][language],
    note: {
      en: 'A serving idea only. Nutrition differs. Check all ingredients and allergen warnings.',
      hi: 'यह खाने का एक विकल्प है। पोषण अलग हो सकता है। सामग्री और एलर्जी की चेतावनी जाँचें।',
      mr: 'हा खाण्याचा एक पर्याय आहे. पोषणमूल्ये वेगळी असू शकतात. घटक आणि अॅलर्जीच्या सूचना तपासा.',
    }[language],
  };
}
