import type { Language } from '../types/ayurveda';
import type { Answer } from './answers';

// Plain two-serving examples. Keep the editable list aligned with the steps.
const recipes = [
  {
    name:/\bpoha\b|पोहा|पोहे/i,
    list:'Flattened rice, water, onion, mustard seeds, turmeric, oil, salt',
    en:'Poha for 2. Rinse 2 cups of thick flattened rice, drain and rest for 5 minutes. Heat 1 tablespoon of oil, add half a teaspoon of mustard seeds and soften 1 chopped onion. Stir in a pinch of turmeric, salt and the poha. Cover and steam for 3 minutes.',
    hi:'2 लोगों के लिए पोहा। 2 कप मोटा पोहा धोकर छान लें और 5 मिनट रखें। 1 चम्मच तेल में आधा छोटा चम्मच राई और 1 कटा प्याज भूनें। चुटकी भर हल्दी, नमक और पोहा मिलाकर ढकें और 3 मिनट धीमी आँच पर रखें।',
    mr:'2 जणांसाठी पोहे. 2 वाट्या जाड पोहे धुऊन निथळा आणि 5 मिनिटं ठेवा. 1 चमचा तेलात अर्धा छोटा चमचा मोहरी आणि 1 चिरलेला कांदा परता. चिमूटभर हळद, मीठ आणि पोहे घालून झाकण ठेवा. मंद आचेवर 3 मिनिटं वाफ द्या.',
  },
  {
    name:/\bupma\b|उपमा/i,
    list:'Semolina (wheat), water, onion, mustard seeds, curry leaves, oil, salt',
    en:'Upma for 2. Dry roast 1 cup of wheat semolina over low heat for 5 minutes and set aside. Heat 1 tablespoon of oil with half a teaspoon of mustard seeds, a few curry leaves and 1 chopped onion. When soft, add 2½ cups of water and salt. Bring to a boil. Slowly stir in the semolina and cook on low until soft, about 4 minutes.',
    hi:'2 लोगों के लिए उपमा। 1 कप गेहूँ की सूजी धीमी आँच पर 5 मिनट भूनकर अलग रखें। 1 चम्मच तेल में आधा छोटा चम्मच राई, कुछ कड़ी पत्ते और 1 कटा प्याज भूनें। ढाई कप पानी और नमक डालकर उबालें। सूजी धीरे डालते हुए हिलाएँ। धीमी आँच पर करीब 4 मिनट नरम होने तक पकाएँ।',
    mr:'2 जणांसाठी उपमा. 1 वाटी गव्हाचा रवा मंद आचेवर 5 मिनिटं भाजून बाजूला ठेवा. 1 चमचा तेलात अर्धा छोटा चमचा मोहरी, कढीपत्ता आणि 1 चिरलेला कांदा परता. अडीच वाट्या पाणी आणि मीठ घालून उकळी आणा. रवा हळूहळू घालत ढवळा. मंद आचेवर सुमारे 4 मिनिटं मऊ होईपर्यंत शिजवा.',
  },
  {
    name:/\b(?:vegetable |veg )?pula[ov]\b|पुलाव/i,
    list:'Basmati rice, water, peas, carrots, cumin, oil, salt',
    en:'Vegetable pulao for 2. Rinse 1 cup of basmati rice. Heat 1 tablespoon of oil and toast half a teaspoon of cumin. Stir in half a cup each of peas and diced carrots. Add the rice, salt and 2 cups of water. Bring to a boil, cover and simmer for 15–20 minutes until tender. Rest for 5 minutes, then fluff.',
    hi:'2 लोगों के लिए सब्ज़ी पुलाव। 1 कप बासमती चावल धो लें। 1 चम्मच तेल में आधा छोटा चम्मच जीरा भूनें। आधा कप मटर और आधा कप कटी गाजर डालें। चावल, नमक और 2 कप पानी डालकर उबालें। ढककर धीमी आँच पर 15–20 मिनट नरम होने तक पकाएँ। 5 मिनट बाद हल्के हाथ से मिलाएँ।',
    mr:'2 जणांसाठी भाजीचा पुलाव. 1 वाटी बासमती तांदूळ धुवा. 1 चमचा तेलात अर्धा छोटा चमचा जिरं परता. अर्धी वाटी मटार आणि अर्धी वाटी चिरलेलं गाजर घाला. तांदूळ, मीठ आणि 2 वाट्या पाणी घालून उकळी आणा. झाकण ठेवून मंद आचेवर 15–20 मिनिटं मऊ होईपर्यंत शिजवा. 5 मिनिटांनी हलकेच मिसळा.',
  },
  {
    name:/\bkhichdi\b|खिचड़ी|खिचडी/i,
    list:'Rice, yellow moong dal, cumin, turmeric, oil, salt, water',
    en:'Khichdi for 2. Rinse half a cup each of rice and yellow moong dal. Toast half a teaspoon of cumin in a teaspoon of oil. Add the rice and dal, a pinch of turmeric, salt and 4 cups of water. Bring to a boil and simmer for 25–35 minutes until soft. Add water if needed.',
    hi:'2 लोगों के लिए खिचड़ी। आधा कप चावल और आधा कप मूंग दाल धो लें। 1 चम्मच तेल में आधा छोटा चम्मच जीरा भूनें। चावल, दाल, चुटकी भर हल्दी, नमक और 4 कप पानी डालें। उबाल आने पर धीमी आँच पर 25–35 मिनट नरम होने तक पकाएँ। जरूरत हो तो पानी बढ़ाएँ।',
    mr:'2 जणांसाठी खिचडी. अर्धी वाटी तांदूळ आणि अर्धी वाटी मूगडाळ धुवा. 1 चमचा तेलात अर्धा छोटा चमचा जिरं परता. तांदूळ, डाळ, चिमूटभर हळद, मीठ आणि 4 वाट्या पाणी घाला. उकळी आल्यावर 25–35 मिनिटं मऊ होईपर्यंत शिजवा. लागल्यास पाणी वाढवा.',
  },
];

export function localCooking(q:string,language:Language):Answer | undefined {
  const recipe = recipes.find(r=>r.name.test(q));
  if (!recipe) return;
  const note = {en:'Standard example. Check ingredients against your needs before cooking.',hi:'यह सामान्य उदाहरण है। बनाने से पहले सामग्री जाँचें।',mr:'हे सर्वसाधारण उदाहरण आहे. बनवण्यापूर्वी घटक तपासा.'};
  return {text:recipe[language]+'\n\n'+note[language],recipe:recipe.list,steps:true};
}
