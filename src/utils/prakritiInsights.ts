import { items } from '../data/prakriti';
import { keys, scorePrakriti, type Dosha } from './prakritiScoring';
import type { Language } from '../types/ayurveda';

const names = { en: ['Vata', 'Pitta', 'Kapha'], hi: ['वात', 'पित्त', 'कफ'], mr: ['वात', 'पित्त', 'कफ'] };

export function prakritiInsights(answers: readonly Dosha[], language: Language | 'mr') {
  const score = scorePrakriti(answers);
  if (!score) return null;
  const hi = language === 'hi';
  const name = (key: Dosha) => names[language][keys.indexOf(key)];
  const { counts, pattern } = score;
  const [first, second] = pattern;
  let meaning: string;
  if (language === 'mr') {
    if (pattern.length === 1) meaning = `तुमच्या २१ उत्तरांपैकी ${counts[first]} उत्तरं ${name(first)} या गटाशी जुळतात. इतर गटांचे काही गुणही तुमच्यात असू शकतात.`;
    else if (pattern.length === 2) meaning = `${name(first)} या गटाशी ${counts[first]} आणि ${name(second)} या गटाशी ${counts[second]} उत्तरं जुळतात. कोणत्याही एका गटात निम्म्याहून जास्त उत्तरं नाहीत. तुमच्या वेगवेगळ्या सवयींमध्ये दोन्ही प्रवृत्ती दिसू शकतात.`;
    else if (pattern.length === 3) meaning = 'प्रत्येक गटाशी सात उत्तरं जुळली. सम म्हणजे उत्तरांची समान विभागणी. यावरून आरोग्याचा दर्जा ठरत नाही.';
    else meaning = Math.max(...Object.values(counts)) === 8
      ? 'टक्केवारी पूर्णांकात मांडल्यास निकाल बदलू शकतो. म्हणून गट ठरवलेला नाही.'
      : 'दुसऱ्या क्रमांकावर दोन गटांची उत्तरं सारखी आहेत. म्हणून एकच जोडी निवडलेली नाही.';
  } else if (pattern.length === 1) {
    meaning = hi
      ? `आपके 21 में से ${counts[first]} उत्तर ${name(first)} से जुड़े हैं। बाकी दोनों को मिलाकर भी इससे कम उत्तर हैं। फिर भी आपकी सभी आदतें एक जैसी हों, यह ज़रूरी नहीं है।`
      : `${counts[first]} of your 21 answers matched ${name(first)}, more than the other two combined. You can still recognise traits from the other patterns in yourself.`;
  } else if (pattern.length === 2) {
    meaning = hi
      ? `${name(first)} से ${counts[first]} और ${name(second)} से ${counts[second]} उत्तर जुड़े हैं। किसी एक को आधे से ज़्यादा उत्तर नहीं मिले। अलग-अलग आदतों में दोनों के लक्षण दिख सकते हैं।`
      : `${counts[first]} answers matched ${name(first)} and ${counts[second]} matched ${name(second)}. Neither had a majority. You may recognise one pattern in how you work and another in how you rest.`;
  } else if (pattern.length === 3) {
    meaning = hi ? 'तीनों से सात-सात उत्तर जुड़े हैं। सम का मतलब यहाँ उत्तरों का बराबर बँटवारा है। इससे सेहत का पता नहीं चलता।'
      : 'Sama means each pattern received seven answers. An even split describes your responses and says nothing about how healthy you are.';
  } else {
    meaning = Math.max(...Object.values(counts)) === 8
      ? (hi ? 'उत्तर इतने करीब हैं कि प्रतिशत को पूर्णांक बनाने पर समूह बदल सकता है। इसलिए कोई एक समूह नहीं चुना गया है।'
        : 'Your scores are close enough that rounding the percentages could change the grouping. We’ve left the result open.')
      : (hi ? 'दूसरे स्थान पर दो समूहों के उत्तर बराबर हैं। इसलिए कोई एक जोड़ी नहीं चुनी गई है।'
        : 'Two patterns tied for second place, so there is no unique pair to show.');
  }

  // Prefer everyday habits for examples. Never infer a trait from the score alone.
  const preferred = [0, 1, 14, 2, 11, 10, 12, 3, 9, 20, 7, 5];
  const examples = (pattern.length ? pattern : keys).map(key => {
    const index = preferred.find(i => answers[i] === key) ?? answers.indexOf(key);
    const prompt = items[index][language];
    return { name: name(key), question: prompt[0], answer: prompt[keys.indexOf(key) + 1] };
  });
  const reflection = language === 'mr' ? {
    vata: 'पुढचे तीन दिवस भूक कधी कमी किंवा जास्त लागते हे पाहा. कामाच्या आणि सुट्टीच्या दिवशी काही फरक जाणवतो का?',
    pitta: 'जेवायला उशीर झाल्यावर मनःस्थिती किंवा लक्षात काय बदल होतो ते पाहा. धावपळीच्या दिवशी काही फरक जाणवतो का?',
    kapha: 'पुढचे तीन दिवस तुमची जेवणाची वेळ कशावर ठरते ते पाहा. भूक, रोजचं वेळापत्रक की इतरांसोबत जेवण्याची सवय?',
  }[answers[5]] : {
    vata: hi ? 'अगले तीन दिन ध्यान दें कि भूख कब कम या ज़्यादा लगती है। क्या काम वाले दिन और छुट्टी के दिन में फ़र्क है?'
      : 'For three days, notice when your hunger changes. Does it feel different on busy days and quieter ones?',
    pitta: hi ? 'अगली बार खाने में देर हो तो ध्यान दें कि आपके मूड और ध्यान में क्या बदलाव आता है। क्या व्यस्त दिनों में ऐसा ज़्यादा होता है?'
      : 'The next time a meal runs late, notice what happens to your mood and focus. Is it different on busy days?',
    kapha: hi ? 'अगले तीन दिन ध्यान दें कि खाने का समय किससे तय होता है। भूख से, दिनचर्या से या साथ खाने वालों से?'
      : 'Over the next three days, notice what sets your meal times. Is it hunger, your routine or eating with others?',
  }[answers[5]];
  return { meaning, examples, reflection, hunger: items[5][language][keys.indexOf(answers[5]) + 1] };
}
