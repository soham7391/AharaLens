export const marathiLessons: Record<string, [string, string, string, string]> = {
  "rasa": [
    "रस",
    "चवींची ओळख",
    "लिंबाची फोड चाखली की आंबट लागतं. आयुर्वेदात या चवीला रस म्हणतात.",
    "गोड, आंबट, खारट, तिखट, कडू आणि तुरट असे सहा रस सांगितले आहेत. आवळा खाल्ल्यावर तोंड आवळल्यासारखं होतं, तो तुरटपणा. आजच्या जेवणात कोणते रस होते?"
  ],
  "guna": [
    "गुण",
    "पदार्थ कसा जाणवतो?",
    "खुसखुशीत पोळी आणि तूप लावलेली पोळी आठवा. चव सोडून आणखी काय वेगळं जाणवतं?",
    "कोरडेपणा आणि स्निग्धपणा हे गुण आहेत. हलका आणि जड ही आणखी एक जोडी. इथे जड म्हणजे काट्यावर मोजलेलं वजन असा अर्थ नाही."
  ],
  "virya": [
    "वीर्य",
    "उष्ण आणि शीत",
    "आयुर्वेदात पदार्थाचा प्रभाव उष्ण किंवा शीत अशा शब्दांत सांगतात. याला वीर्य म्हणतात.",
    "आल्याचा चहा थंड झाला तरी आल्याचं पारंपरिक वर्णन उष्ण असंच असतं. कपातलं तापमान आणि हा गुण वेगवेगळे आहेत."
  ],
  "vipaka": [
    "विपाक",
    "पचनानंतरचा परिणाम",
    "पदार्थ चाखताना जाणवतो तो रस. पचन झाल्यानंतरच्या परिणामाला आयुर्वेदात विपाक म्हणतात.",
    "उदाहरणार्थ सुंठ तिखट लागते, पण ग्रंथात तिचा विपाक मधुर सांगितला आहे. यावरून साखरेचं प्रमाण कळत नाही."
  ],
  "dinacharya": [
    "दिनचर्या",
    "रोजच्या सवयी",
    "तुम्ही कधी उठता, जेवता आणि झोपता? या रोजच्या सवयी म्हणजे दिनचर्या.",
    "कालच्या दिवसाचा विचार करा. जेवणाची वेळ नेहमीसारखी होती का? सकाळपासून रात्रीपर्यंतच्या सवयींची नोंद केल्यास तुमचा नेहमीचा दिनक्रम लक्षात येतो."
  ],
  "ritucharya": [
    "ऋतुचर्या",
    "ऋतूनुसार सवयी",
    "उन्हाळ्यात आणि पावसाळ्यात तुमच्या जेवणात काय बदल होतो? ऋतूनुसार सवयींचा विचार म्हणजे ऋतुचर्या.",
    "आयुर्वेदात वसंत, ग्रीष्म, वर्षा, शरद, हेमंत आणि शिशिर असे सहा ऋतू सांगितले आहेत. दिनदर्शिकेतला ऋतू आणि तुमच्या गावचं हवामान यांत फरक असू शकतो."
  ]
};

// Public summaries used for the short lesson and Profile voice preview.
export const learnNarration: Record<string, Record<'en' | 'hi' | 'mr', string>> = {
  rasa: {
    mr: marathiLessons.rasa[2],
    en: 'Think of biting into a lemon. That sour taste is one example of Rasa. Ayurveda describes six tastes. Sweet, sour, salty, pungent, bitter and astringent. Can you spot a few in your last meal?',
    hi: 'सोचिए आपने नींबू चखा। उसका खट्टापन एक रस है। आयुर्वेद में छह रस बताए गए हैं। मीठा, खट्टा, नमकीन, तीखा, कड़वा और कसैला। आपके खाने में कौन से रस थे?',
  },
  guna: {
    mr: marathiLessons.guna[2],
    en: 'Think about a dry roti and a roti brushed with ghee. Notice how different they feel? Ayurveda uses the word Guna for qualities like dryness and oiliness.',
    hi: 'एक सूखी रोटी और एक घी लगी रोटी के बारे में सोचिए। दोनों को छूने पर फ़र्क महसूस होता है ना? आयुर्वेद में सूखापन और चिकनापन जैसे लक्षणों को गुण कहते हैं।',
  },
  virya: {
    mr: marathiLessons.virya[2],
    en: 'When Ayurveda describes a food as warming or cooling, it’s talking about a quality called Virya. The temperature of the food on your plate is a separate idea.',
    hi: 'आयुर्वेद में आपने गर्म या ठंडी तासीर की बात सुनी होगी। इसे वीर्य कहा जाता है। यह खाने के तापमान से अलग है।',
  },
  vipaka: {
    mr: marathiLessons.vipaka[2],
    en: 'The moment you taste a food, you experience its Rasa. Ayurveda also describes what happens after digestion. That idea is called Vipaka.',
    hi: 'खाना चखते ही उसका रस पता चलता है। आयुर्वेद में पाचन के बाद होने वाले प्रभाव की भी बात होती है। इसे विपाक कहते हैं।',
  },
  dinacharya: {
    mr: marathiLessons.dinacharya[2],
    en: 'What time do you wake up, eat and go to bed? Together, these habits form your daily routine. In Ayurveda, that routine is called Dinacharya.',
    hi: 'आप कब उठते हैं, खाना खाते हैं और सोते हैं? रोज़ की ऐसी आदतें मिलकर आपकी दिनचर्या बनाती हैं।',
  },
  ritucharya: {
    mr: marathiLessons.ritucharya[2],
    en: 'Think about what you like to eat on a rainy day. Would you pick the same meal in summer? Ayurveda calls the practice of adapting your routine to the seasons Ritucharya.',
    hi: 'बारिश के दिन आपको क्या खाना पसंद है? क्या गर्मियों में भी आप वही चुनेंगे? मौसम के हिसाब से खानपान और दिनचर्या बदलने को आयुर्वेद में ऋतुचर्या कहते हैं।',
  },
};
