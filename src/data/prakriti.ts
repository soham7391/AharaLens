// Simplified adaptation of Bhargav et al., Table 2. Attribution and changes in SOURCES.md.
type Prompt = [question: string, vata: string, pitta: string, kapha: string];
const bilingual: { en: Prompt; hi: Prompt }[] = [
  { en: ['How does your skin usually feel?', 'Rough or quick to dry', 'Warm and soft, easily marked', 'Oily, slow to absorb lotion'],
    hi: ['आपकी त्वचा कैसी रहती है?', 'खुरदरी या जल्दी सूखने वाली', 'गर्म और मुलायम, आसानी से दाग पड़ते हैं', 'तैलीय, क्रीम देर से सोखती है'] },
  { en: ['What is your hair usually like?', 'Dry, breaks or splits at the tips', 'Medium thickness, may grey or thin early', 'Thick and smooth with an oily scalp'],
    hi: ['आपके बाल कैसे हैं?', 'रूखे, टूटते हैं या सिरों पर दो भाग हो जाते हैं', 'मध्यम घने, जल्दी सफ़ेद या पतले हो सकते हैं', 'घने और मुलायम, जड़ों में तेल रहता है'] },
  { en: ['How do you move?', 'I shift about even while sitting', 'I move quickly with good coordination', 'I prefer a leisurely pace'],
    hi: ['आपकी चाल ढाल कैसी है?', 'बैठे हुए भी हिलना डुलना', 'तेज़ और सधे हुए कदम', 'धीमी और आराम से चलने की आदत'] },
  { en: ['What happens during physical work?', 'I start with energy but tire soon', 'I like to push myself hard', 'I keep going steadily for a long time'],
    hi: ['शारीरिक काम करते समय कैसा लगता है?', 'शुरू में जोश, फिर जल्दी थकान', 'पूरी ताकत लगाने में मज़ा आता है', 'एक जैसी गति से देर तक काम हो जाता है'] },
  { en: ['When you get ill, what usually happens?', 'How I feel changes quickly', 'Strong symptoms, then a quick recovery', 'I rarely fall ill but recover slowly'],
    hi: ['बीमार पड़ने पर अक्सर क्या होता है?', 'तबीयत जल्दी बदलती रहती है', 'तेज़ लक्षण, फिर जल्दी आराम', 'बीमारी कम होती है पर ठीक होने में समय लगता है'] },
  { en: ['How does hunger feel?', 'It varies a lot', 'Strong, and delays annoy me', 'I can wait comfortably'],
    hi: ['भूख कैसी लगती है?', 'कभी बहुत, कभी बिल्कुल नहीं', 'तेज़, देर होने पर चिड़चिड़ापन', 'खाने में देर हो तो भी आराम रहता है'] },
  { en: ['How do meals feel?', 'Portions vary and I fill up quickly', 'Even large meals digest quickly', 'Meals digest gradually and comfortably'],
    hi: ['खाना खाने पर कैसा लगता है?', 'मात्रा बदलती है, पेट जल्दी भरता है', 'ज़्यादा खाना भी जल्दी पचता है', 'खाना धीरे और आराम से पचता है'] },
  { en: ['How often do you feel thirsty?', 'Suddenly, at irregular times', 'Often, especially for cool drinks', 'Seldom, and I like warm drinks'],
    hi: ['प्यास कब लगती है?', 'अचानक, अलग अलग समय पर', 'बार बार, ठंडा पीने का मन होता है', 'कम, गर्म पेय पसंद हैं'] },
  { en: ['How much do you sweat?', 'Very little even during activity', 'During activity, sometimes with a strong smell', 'Mostly during strenuous exercise'],
    hi: ['पसीना कितना आता है?', 'मेहनत पर भी बहुत कम', 'मेहनत पर आता है, कभी तेज़ गंध भी', 'अधिकतर बहुत मेहनत करने पर'] },
  { en: ['How do you remember new things?', 'Quick to learn and quick to forget', 'I pick up details quickly and remember them', 'Learning takes time but it sticks'],
    hi: ['नई बातें कैसे याद रहती हैं?', 'जल्दी सीखना और जल्दी भूलना', 'बारीकियाँ जल्दी समझ और याद आ जाती हैं', 'सीखने में समय लगता है पर याद रहता है'] },
  { en: ['What is your sleep like?', 'Light and easily disturbed', 'Usually sound, though work can keep me up', 'Long and deep, hard to wake up'],
    hi: ['नींद कैसी आती है?', 'हल्की, जल्दी खुल जाती है', 'अच्छी, पर काम में मन लगे तो जागना आसान है', 'लंबी और गहरी, उठना मुश्किल है'] },
  { en: ['Which weather suits you?', 'Warm weather, I feel cold easily', 'Cool weather, heat bothers me', 'Mild warmth, but I handle cold well'],
    hi: ['कौन सा मौसम अच्छा लगता है?', 'गर्म मौसम, ठंड जल्दी लगती है', 'ठंडा मौसम, गर्मी परेशान करती है', 'हल्की गर्मी, पर ठंड भी सहन होती है'] },
  { en: ['How do you approach a new task?', 'I start eagerly but may lose interest', 'I take charge and focus on the goal', 'I take time to start and then persist'],
    hi: ['नया काम कैसे शुरू होता है?', 'पहले उत्साह, फिर मन हट सकता है', 'खुद पहल और लक्ष्य पर ध्यान', 'शुरुआत धीमी, फिर लगातार मेहनत'] },
  { en: ['How do you react to events?', 'My feelings change quickly', 'I express strong feelings directly', 'I stay composed and may keep feelings inside'],
    hi: ['घटनाओं पर आपकी प्रतिक्रिया कैसी होती है?', 'भावनाएँ जल्दी बदलती हैं', 'तीखी भावनाएँ खुलकर सामने आती हैं', 'शांति रहती है, भावनाएँ मन में रह सकती हैं'] },
  { en: ['How do you usually speak?', 'Fast, switching topics', 'Direct and focused', 'Slowly, choosing words carefully'],
    hi: ['आप कैसे बोलते हैं?', 'तेज़, बात का विषय बदलता रहता है', 'सीधे और मुद्दे पर', 'धीरे, सोच समझकर'] },
  { en: ['How does competition feel?', 'Stressful and unpleasant', 'Exciting but tiring', 'I stay calm under pressure'],
    hi: ['मुकाबले में कैसा लगता है?', 'तनाव और बेचैनी', 'मज़ा आता है पर थकान होती है', 'दबाव में भी शांति रहती है'] },
  { en: ['What is usual when you pass stool?', 'Irregular timing or hard stool', 'Frequent, sometimes loose after spicy food', 'Slow and easy, sometimes sticky'],
    hi: ['पेट साफ़ होने का अनुभव कैसा है?', 'समय तय नहीं या मल सख्त होता है', 'बार बार, कभी मसालेदार खाने से पतला मल', 'धीरे और आराम से, कभी चिपचिपा मल'] },
  { en: ['How easily do you lose weight?', 'Easily, even without trying', 'When I change eating and activity habits', 'Only with sustained effort'],
    hi: ['वज़न कितनी आसानी से घटता है?', 'बिना कोशिश भी आसानी से', 'खानपान और व्यायाम बदलने पर', 'लंबी कोशिश के बाद ही'] },
  { en: ['How does your mind usually feel?', 'Busy and easily distracted', 'Sharp but easily irritated', 'Relaxed and unhurried'],
    hi: ['मन ज़्यादातर कैसा रहता है?', 'बहुत विचार, ध्यान जल्दी भटकता है', 'ध्यान तेज़, पर जल्दी चिढ़ होती है', 'शांत, कोई हड़बड़ी नहीं'] },
  { en: ['Which emotional pattern is familiar?', 'I worry easily and feel sensitive', 'I feel strongly and anger quickly', 'Anger comes slowly but attachments last'],
    hi: ['भावनाओं में क्या आम है?', 'जल्दी चिंता, बात दिल पर लगती है', 'गहरी भावनाएँ, जल्दी गुस्सा', 'गुस्सा देर से, लगाव देर तक'] },
  { en: ['Which flavours do you enjoy?', 'Variety, especially sweet, sour and salty', 'Bold, sour or spicy flavours', 'Rich, sweet or salty foods with little heat'],
    hi: ['कैसे स्वाद पसंद हैं?', 'अलग अलग, खासकर मीठा, खट्टा और नमकीन', 'चटपटा, खट्टा या तीखा', 'भरपूर मीठा या नमकीन, कम मिर्च'] },
];

// Same response keys as the English adaptation. The UI rotates their display order.
const marathi: Prompt[] = [
  ['तुमची त्वचा सहसा कशी असते?', 'खरखरीत किंवा लवकर कोरडी पडते', 'मऊ आणि उबदार असते, डाग लवकर पडतात', 'तेलकट असते, लावलेली क्रीम उशिरा मुरते'],
  ['तुमचे केस नैसर्गिकपणे कसे आहेत?', 'कोरडे, राठ किंवा टोकाला दुभंगलेले', 'मध्यम दाट, लवकर पांढरे किंवा विरळ होऊ शकतात', 'दाट आणि मऊ, मुळांशी तेलकट'],
  ['तुमची हालचाल सहसा कशी असते?', 'बसल्यावरही हातपाय हलत राहतात', 'हालचाली चपळ आणि सफाईदार असतात', 'सावकाश आणि निवांत चालायला आवडतं'],
  ['अंगमेहनतीचं काम करताना कसं वाटतं?', 'सुरुवातीला जोश असतो, पण लवकर थकवा येतो', 'जोर लावून काम करायला आवडतं', 'एकाच गतीने बराच वेळ काम करता येतं'],
  ['पूर्वी आजारी पडल्यावर सहसा काय व्हायचं?', 'कधी बरं तर कधी त्रास, असं लवकर बदलायचं', 'सुरुवातीला खूप त्रास व्हायचा, मग लवकर बरं वाटायचं', 'क्वचित आजारपण यायचं, पण बरं व्हायला वेळ लागायचा'],
  ['तुम्हाला भूक कशी लागते?', 'कधी खूप, तर कधी अजिबात नाही', 'जोरात लागते, जेवणाला उशीर झाला तर चिडचिड होते', 'जेवणाला उशीर झाला तरी सहज थांबता येतं'],
  ['जेवताना आणि जेवल्यावर कसं वाटतं?', 'खाण्याचं प्रमाण बदलतं, पोट लवकर भरतं', 'भरपूर जेवलं तरी लवकर पचतं', 'अन्न हळूहळू आणि सहज पचतं'],
  ['तहान कशी लागते?', 'ठरावीक वेळ नाही, अचानक लागते', 'वारंवार लागते, गार प्यावंसं वाटतं', 'कमी लागते, गरम पेय आवडतं'],
  ['तुम्हाला घाम किती येतो?', 'मेहनत केली तरी फार कमी', 'मेहनत केल्यावर येतो, कधीकधी वासही येतो', 'मुख्यतः खूप जोराचा व्यायाम केल्यावर येतो'],
  ['नवीन गोष्टी कशा लक्षात राहतात?', 'लवकर समजतात, पण लवकर विसरायला होतं', 'बारीकसारीक गोष्टी लवकर लक्षात राहतात', 'शिकायला वेळ लागतो, पण नंतर पक्कं लक्षात राहतं'],
  ['तुमची झोप कशी असते?', 'हलकी, थोड्या आवाजानेही जाग येते', 'छान झोप लागते, कामात रमल्यावर जागता येतं', 'गाढ आणि बराच वेळ, उठणं कठीण वाटतं'],
  ['कोणत्या हवेत तुम्हाला बरं वाटतं?', 'उबदार हवेत, मला थंडी लवकर वाजते', 'गार हवेत, उकाड्याचा त्रास होतो', 'थोडी ऊब आवडते, पण थंडीही सहन होते'],
  ['नवीन काम सुरू करताना काय होतं?', 'सुरुवातीला उत्साह असतो, नंतर कंटाळा येऊ शकतो', 'पुढाकार घेऊन ध्येयावर लक्ष राहतं', 'सुरुवात हळू होते, मग काम चिकाटीने होतं'],
  ['एखादी गोष्ट घडली की तुमची प्रतिक्रिया कशी असते?', 'मनातल्या भावना लवकर बदलतात', 'तीव्र भावना लगेच बोलून दाखवल्या जातात', 'मन शांत राहतं, काही भावना मनातच राहतात'],
  ['नेहमी गप्पा मारताना तुमचं बोलणं कसं असतं?', 'भरभर बोलणं, विषय पटकन बदलणं', 'थेट आणि मुद्देसूद बोलणं', 'सावकाश, विचार करून शांतपणे बोलणं'],
  ['स्पर्धेच्या वेळी तुम्हाला कसं वाटतं?', 'ताण येतो, अस्वस्थ वाटतं', 'मजा येते, पण थकवा जाणवतो', 'दडपण असलं तरी मन शांत राहतं'],
  ['शौचाला जाताना सहसा काय जाणवतं?', 'वेळ ठरलेली नसते किंवा मल कडक असतो', 'वारंवार जावं लागतं, तिखट खाल्ल्यावर कधी पातळ होतं', 'वेळ लागतो पण त्रास होत नाही, कधी मल चिकट असतो'],
  ['तुमचं वजन किती सहज कमी होतं?', 'प्रयत्न न करताही सहज कमी होतं', 'खाणं आणि व्यायाम बदलल्यावर कमी होतं', 'बराच काळ प्रयत्न केल्यावरच कमी होतं'],
  ['तुमच्या मनाची अवस्था सहसा कशी असते?', 'खूप विचार येतात, लक्ष लवकर विचलित होतं', 'लक्ष एकाग्र असतं, पण चिडचिड लवकर होते', 'मन शांत असतं, घाई वाटत नाही'],
  ['तुमच्या स्वभावाचं कोणतं वर्णन जवळचं वाटतं?', 'लवकर काळजी वाटते, गोष्टी मनाला लागतात', 'भावना तीव्र असतात, राग लवकर येतो', 'राग उशिरा येतो, जिव्हाळा बराच काळ टिकतो'],
  ['तुम्हाला कोणत्या चवी आवडतात?', 'वेगवेगळ्या, विशेषतः गोड, आंबट आणि खारट', 'झणझणीत, आंबट किंवा तिखट', 'भरपूर गोड किंवा खारट, कमी तिखट'],
];

export type AssessmentLanguage = 'en' | 'hi' | 'mr';
export const introduction = {
  en: 'In Ayurveda, Prakriti means your usual pattern of body and habits. Three patterns are called Vataja, Pittaja and Kaphaja. Many people recognise a mix. Think about ordinary days over the years, rather than a recent cold or a change in weather. No single trait decides the result.',
  hi: 'आयुर्वेद में प्रकृति का मतलब है शरीर और आदतों का सामान्य स्वभाव। तीन प्रवृत्तियाँ वातज, पित्तज और कफज कहलाती हैं। इनमें से एक से अधिक आपमें दिख सकती हैं। कई सालों के सामान्य दिनों को याद करें। हाल की सर्दी या बदले मौसम के आधार पर जवाब न दें। एक गुण से नतीजा तय नहीं होता।',
  mr: 'आयुर्वेदात शरीराचा आणि सवयींचा नेहमीचा स्वभाव म्हणजे प्रकृती. वातज, पित्तज आणि कफज अशा तीन प्रवृत्ती सांगितल्या आहेत. एकाच व्यक्तीत एकापेक्षा जास्त प्रवृत्ती दिसू शकतात. गेल्या काही वर्षांत तब्येत चांगली असताना तुम्ही कसे असता ते आठवा. नुकतीच झालेली सर्दी किंवा हवेत झालेला बदल बाजूला ठेवा. एका गुणावरून प्रकृती ठरत नाही.',
};
export const examples: Partial<Record<number, Record<AssessmentLanguage, string>>> = {
  0: { en: 'Think of your elbows before applying cream. Is the skin often rough, or only when winter starts?', hi: 'क्रीम लगाने से पहले कोहनी की त्वचा याद करें। क्या खुरदरापन अक्सर रहता है या सिर्फ़ सर्दियों में?', mr: 'क्रीम लावण्याआधी कोपराची त्वचा आठवा. ती नेहमी खरखरीत लागते की फक्त थंडीत?' },
  1: { en: 'Think of your hair without oil or styling. A split end looks like a tiny fork at the tip of one hair.', hi: 'बिना तेल या साज-सज्जा के बाल सोचें। दोमुंहे बाल में एक बाल का सिरा दो हिस्सों में बँटा दिखता है।', mr: 'तेल न लावलेले केस आठवा. एका केसाच्या टोकाला दोन बारीक फाटे दिसले तर त्याला केस दुभंगणं म्हणतात.' },
  2: { en: 'Imagine waiting for a bus or walking to a shop when you have plenty of time.', hi: 'बस का इंतज़ार करना या बिना जल्दबाज़ी के दुकान तक जाना याद करें।', mr: 'बसची वाट पाहताना किंवा घाई नसताना दुकानात चालत जाताना तुमच्या हालचाली कशा असतात ते आठवा.' },
  11: { en: 'Think of the weather you usually prefer when well. Leave out fever or an unusually hot day.', hi: 'जब तबीयत ठीक हो तो कैसा मौसम अच्छा लगता है? बुखार या तेज़ लू वाला दिन छोड़ दें।', mr: 'तब्येत ठीक असताना कोणती हवा आवडते ते आठवा. ताप आलेला दिवस किंवा खूप उकाड्याचा दिवस धरू नका.' },
  14: { en: 'Imagine telling a friend about your day. Think about your pace and how often you change the subject.', hi: 'कल्पना करें कि आप दोस्त को अपने दिन के बारे में बता रहे हैं। बोलने की रफ़्तार और विषय बदलने पर ध्यान दें।', mr: 'मित्रमैत्रिणींना तुमचा दिवस कसा गेला हे सांगताना आठवा. बोलण्याचा वेग कसा असतो? विषय किती वेळा बदलतो?' },
};
export const items = bilingual.map((item, i) => ({ ...item, mr: marathi[i] }));

export function questionChoices(step: number, language: AssessmentLanguage) {
  return [0, 1, 2].map(n => {
    const index = (n + step) % 3;
    return { index, label: items[step][language][index + 1] };
  });
}
