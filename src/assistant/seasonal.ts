import {DIETARY_OPTIONS,PRAKRITI_OPTIONS} from '../data/profileOptions.ts';
import { identifyIngredients } from '../../server/services/ingredientIdentificationService.ts';
import { evaluateSafetyAlerts, isPediatricUser } from '../../server/services/safetyService.ts';
import type { Answer, Context } from './answers';

const dishes = {
  poha: { ingredients:['rice','onion','peanuts','mustard','turmeric'], en:'Flattened rice poha with onion, peanuts, mustard seeds and turmeric', hi:'प्याज़, मूंगफली, राई और हल्दी वाला पोहा', mr:'कांदा, शेंगदाणे, मोहरी आणि हळद घातलेले पोहे' },
  dalia: { ingredients:['wheat','milk','green cardamom'], en:'Broken wheat porridge with milk and cardamom', hi:'दूध और इलायची वाला गेहूँ का दलिया', mr:'दूध आणि वेलची घातलेली गव्हाची लापशी' },
  pesarattu: { ingredients:['moong dal','rice','ginger','cumin'], en:'Pesarattu with moong dal, rice, ginger and cumin', hi:'मूंग दाल, चावल, अदरक और जीरे का पेसरट्टू', mr:'मूगडाळ, तांदूळ, आलं आणि जिरं घातलेला पेसरट्टू' },
  jeera: { ingredients:['rice','cumin','ghee'], en:'Jeera rice with cumin and ghee', hi:'घी में बने जीरा चावल', mr:'तुपातला जिरे भात' },
  peanutRice: { ingredients:['rice','peanuts','mustard'], en:'Peanut rice with mustard seeds', hi:'मूंगफली और राई वाले चावल', mr:'शेंगदाणे आणि मोहरी घातलेला भात' },
  dal: { ingredients:['moong dal','turmeric','cumin','onion'], en:'Moong dal with turmeric, cumin and onion', hi:'हल्दी, जीरे और प्याज़ वाली मूंग दाल', mr:'हळद, जिरं आणि कांदा घातलेली मूगडाळ' },
  oats: { ingredients:['oats','green cardamom'], en:'Warm oats cooked in water with cardamom', hi:'पानी में पके गरम इलायची वाले ओट्स', mr:'पाण्यात शिजवलेले वेलचीचे गरम ओट्स' },
  khichdi: { ingredients:['rice','moong dal','cumin'], en:'Warm rice and moong dal khichdi with cumin', hi:'चावल और मूंग दाल की गरम खिचड़ी, जीरे के साथ', mr:'जिरं घातलेली तांदूळ आणि मूगडाळीची गरम खिचडी' },
  roti: { ingredients:['wheat','chickpeas','cumin'], en:'Wheat roti with cumin-spiced chickpeas', hi:'गेहूँ की रोटी और जीरे वाले चने', mr:'गव्हाची पोळी आणि जिरं घातलेले हरभरे' },
  chilla: { ingredients:['moong dal','coriander'], en:'Moong dal pancakes with coriander', hi:'हरे धनिये वाला मूंग दाल चीला', mr:'कोथिंबीर घातलेली मूगडाळीची धिरडी' },
  bowl: { ingredients:['chickpeas','cucumber','cumin'], en:'Cooked chickpeas with cucumber and roasted cumin', hi:'उबले चने, खीरा और भुना जीरा', mr:'शिजवलेले हरभरे, काकडी आणि भाजलेलं जिरं' },
  drink: { ingredients:['ginger','cumin'], en:'A warm ginger and cumin infusion', hi:'अदरक और जीरे का गरम पानी', mr:'आलं आणि जिऱ्याचं गरम पाणी' },
  side: { ingredients:['amla','coriander'], en:'Fresh amla and coriander chutney', hi:'आँवले और धनिये की ताज़ी चटनी', mr:'आवळा आणि कोथिंबिरीची ताजी चटणी' },
};
// References support cooking examples only. Never infer clinical or seasonal effects.
export type DishId = keyof typeof dishes;
const recipes = 'https://www.vegrecipesofindia.com/';
export const recipeReferences: Readonly<Record<DishId,string>> = {
  poha: recipes + 'kanda-poha-or-onion-poha/',
  dalia: recipes + 'wheat-porridge/',
  pesarattu: recipes + 'moong-dal-dosa-pesarattu-a-cripsy-dosa-made-from-moong-dal/',
  jeera: recipes + 'jeera-rice-recipe-cumin-rice/',
  peanutRice: recipes + 'peanut-rice-recipe/',
  dal: recipes + 'moong-dal-tadka/',
  oats: recipes + 'oats-porridge-recipe/',
  khichdi: recipes + 'moong-dal-khichdi-recipe/',
  roti: recipes + 'chana-masala-recipe/',
  chilla: recipes + 'moong-dal-chilla-recipe/',
  bowl: recipes + 'chickpea-salad/',
  side: 'https://www.archanaskitchen.com/recipe/lehsun-amla-chutney-recipe-garlic-gooseberry-chutney',
  drink: 'https://food.ndtv.com/weight-loss/weight-loss-this-low-cal-saunf-and-jeera-tea-is-also-effective-for-immunity-boosting-2347531',
};
const aliases: Record<string,string> = {
  onion:'प्याज कांदा kanda pyaz', peanuts:'groundnut मूँगफली मूंगफली शेंगदाणा शेंगदाणे mungfali',
  mustard:'राई राय मोहरी सरसों rai', turmeric:'हल्दी हळद haldi', milk:'दूध dairy दूध दुग्ध',
  ghee:'clarified butter dairy milk तूप तुप घी',
  rice:'चावल तांदूळ भात chawal tandul', 'moong dal':'मूग मूंग डाळ दाल mung lentils moong beans green gram मूगडाळ',
  chickpeas:'चना चणे हरभरा हरभरे chana gram', coriander:'धनिया कोथिंबीर dhania',
  cumin:'जीरा जिरे जिरं jeera', wheat:'गहू गेहूं आटा atta dalia दलिया लापशी', oats:'जई ओट्स',
  cucumber:'काकडी खीरा kakdi', 'green cardamom':'वेलची इलायची elaichi',
  ginger:'आले आलं अदरक adrak', amla:'आवळा आंवला',
};

export function seasonalAnswer(q:string, ctx:Context): Answer | undefined {
  // Borrowed “season” is often transcribed with Marathi suffixes or a Hindi nukta.
  const seasonWords = q.normalize('NFC')
    .replace(/स[िी](?:झ|ज़?)न|season(?=मध्ये|मधे|में)/gu, ' season ')
    .replace(/\bseason(?:madhe|madhye|mein)\b/g, 'season');
  const seasonal = /\b(?:seasons?|seasonal|ritu|mausam|monsoon|winter|summer)\b|मौसम|ऋतू|ऋतु(?!चर्या)|हंगाम/.test(seasonWords);
  const more = /^(?:what else|more ideas|anything else|what else can i eat|और क्या|आणखी काय)$/.test(q);
  const foodRequest = /what (?:else )?(?:can|should|could) i (?:eat|drink|have)|food|meals?|ideas?|suggest|breakfast|lunch|dinner|kya kha|kay kha|क्या (?:क्या )?खा|काय (?:काय )?खा|कोणते पदार्थ|आहार|खाण|भोजन/.test(q);
  const request = /^(?:(?:please |can you )?(?:recommend|suggest|give me|show me) (?:me )?(?:a |some )?)?(?:(?:personalized|personalised|my) )?(?:meal|food|breakfast|lunch|dinner|recipe)s?(?: ideas| recommendations| suggestions)?(?: for me| for my (?:profile|prakriti))?$/.test(q) &&
    /suggest|recommend|ideas|for me|my profile|my prakriti|personali[sz]ed/.test(q);
  const everyday = request || /^(?:what (?:can|should|could) i (?:eat|have)(?: today| tonight| for (?:breakfast|lunch|dinner)| based on my (?:profile|prakriti))?|(?:आज |मैं आज |मुझे आज )?क्या खाऊँ|(?:आज |मी आज |मला आज )?काय खाऊ|नाश्ते में क्या खाऊँ|नाश्त्याला काय खाऊ|मेरे लिए खाना सुझाओ|माझ्यासाठी जेवण सुचव|आज रात्री काय खाऊ|रात के खाने में क्या खाऊँ|aaj kya khau|aaj kay khau)$/.test(q);
  if (!seasonal && !everyday && !(ctx.followingSeason && more)) return;
  if (/\b(?:safe|allerg\w*|packet|product|report|warning|flagged|dietary|scan)\b|अ‍?ॅलर्जी|एलर्जी|सुरक्षित|पाकीट|पैकेट|रिपोर्ट|अहवाल/.test(q)) return;
  // Keep suitability questions about a particular food in the product flow.
  if (/can i (?:eat|have|drink)|kha sak|खाऊ शक|खा सक/.test(q) &&
      !/what|which|kya|kay|क्या|काय|कोणते/.test(q)) return;
  if (!everyday && !foodRequest && !more && !/^(?:current season|season|ritu|मौसम|ऋतू|ऋतु)$/.test(q)) return;
  const {language, seasonalContext: season} = ctx;
  const profile = ctx.signedIn ? ctx.profile : null;
  const say = (en:string,hi:string,mr:string) => ({en,hi,mr})[language];
  const heading = season ? [season.cityRegion, language === 'en' ? season.rituName : season.rituNameHi,
    season.weatherUnavailable ? say('Calendar estimate','कैलेंडर का अनुमान','दिनदर्शिकेनुसार') : null].filter(Boolean).join(' · ')
    : say('I don’t have the current season here. These are general ideas.', 'मौसम की जानकारी नहीं मिली। ये सामान्य विकल्प हैं।','ऋतूची माहिती उपलब्ध नाही. हे सर्वसाधारण पर्याय आहेत.');
  if (!everyday && !foodRequest && !more) return {seasonal:true,personal:true,text:heading,
    suggestions:[say('Seasonal food ideas','मौसम में क्या खाएँ','या ऋतूत काय खावं')]};
  if (profile && isPediatricUser(profile)) return {personal:true,text:heading + '\n' + say(
    'Ask a parent or qualified professional about individual food choices.', 'खाने के चुनाव के लिए अभिभावक या विशेषज्ञ से पूछें।','आहाराबद्दल पालक किंवा तज्ज्ञांना विचारा.')};
  const meal = more && ctx.followingSeason ? ctx.meal : /breakfast|नाश्त/.test(q) ? 'breakfast' : /lunch|dinner|tonight|रात्री|रात के/.test(q) ? 'main' : undefined;
  const warm = more && ctx.followingSeason && ctx.warm !== undefined ? ctx.warm :
    /summer/.test(q) || (!/winter|monsoon/.test(q) && /Grishma|Sharad|Vasanta/.test(season?.rituName ?? ''));
  const entries = (ids: (keyof typeof dishes)[]) => ids.map(id => ({...dishes[id],id,url:recipeReferences[id]}));
  const order = entries(meal==='breakfast' ? (warm ? ['chilla','bowl','oats'] : ['oats','chilla','bowl']) :
    meal==='main' ? (warm ? ['bowl','roti','khichdi','chilla'] : ['khichdi','roti','chilla','bowl']) : warm ? ['bowl','chilla','roti','khichdi'] : ['oats','khichdi','roti','chilla','bowl']);
  const additional: DishId[] = meal==='breakfast' ? ['poha','dalia','pesarattu']
    : meal==='main' ? ['dal','jeera','peanutRice']
    : warm ? ['poha','peanutRice','pesarattu','dal','jeera','dalia']
    : ['dal','dalia','poha','jeera','pesarattu','peanutRice'];
  order.push(...entries(additional));
  const suitable = (d: typeof dishes.oats) => {
    if (!profile) return true;
    if (profile.dietaryPreferences.includes('jain') && d.ingredients.some(i=>i==='ginger'||i==='onion')) return false;
    if (profile.declaredAllergies.includes('gluten') && d.ingredients.some(i=>i==='oats'||i==='wheat')) return false;
    const names = [d.en,d.hi,d.mr,...d.ingredients,...d.ingredients.map(i=>aliases[i])].join(' ').toLowerCase();
    if (profile.customAllergies.some(a=>names.includes(a.toLowerCase().trim()))) return false;
    return !evaluateSafetyAlerts(identifyIngredients(d.ingredients),profile).length;
  };
  const choices = order.filter(suitable);
  const seen = ctx.followingSeason && more ? ctx.seenMeals ?? [] : [];
  const remaining = choices.filter(d=>!seen.includes(d.id));
  const page = remaining.slice(0,2);
  const seenMeals = [...seen,...page.map(d=>d.id)];
  const intro = meal==='breakfast' ? say('Breakfast ideas','नाश्ते के विकल्प','नाश्त्यासाठी पर्याय') : say('Meal ideas', 'खाने के विकल्प', 'जेवणासाठी पर्याय');
  const filters = profile && DIETARY_OPTIONS.filter(d=>profile.dietaryPreferences.includes(d.id)).map(d=>d[language]);
  const count = profile ? profile.declaredAllergies.length+profile.customAllergies.length : 0;
  const excluded = order.length-choices.length;
  const reason = !more && (season || /winter|summer|monsoon/.test(q)) && (warm
    ? say('For warmer days, I put simpler dishes like bowls and pancakes first.', 'गर्म दिनों के लिए पहले हल्के विकल्प रखे हैं।', 'उन्हाळी दिवसांसाठी सोपे पदार्थ आधी दिले आहेत.')
    : say('For cooler days, I put warm dishes first.', 'ठंडे दिनों के लिए गरम व्यंजन पहले रखे हैं।', 'थंड दिवसांसाठी गरम पदार्थ आधी दिले आहेत.'));
  const checks = !profile ? say('No saved profile applied.', 'सेव की गई प्रोफ़ाइल लागू नहीं है।', 'जतन केलेलं प्रोफाइल वापरलेलं नाही.') : [
    count ? say('Saved allergies checked','दर्ज एलर्जी जाँची','नोंदवलेल्या अ‍ॅलर्जी तपासल्या')+' · '+count : '',
    filters?.join(', '),
    excluded ? say('Meal options filtered out','हटाए गए विकल्प','वगळलेले पर्याय')+' · '+excluded : '',
  ].filter(Boolean).join(' · ');
  const type=profile?.previouslyAssessedPrakriti;
  const name=PRAKRITI_OPTIONS.find(p=>p.id===type)?.[language];
  const reflection=type && type!=='unknown' && name && !more ? name+' · '+(
    type==='vata' ? say('When do you notice your appetite changing?', 'आपकी भूख कब बदलती है?', 'तुमच्या भुकेत कधी बदल जाणवतो?') :
    type==='pitta' ? say('How do you feel when a meal runs late?', 'खाने में देर होने पर कैसा लगता है?', 'जेवायला उशीर झाला तर कसं वाटतं?') :
    type==='kapha' ? say('What sets your meal times, hunger or routine?', 'खाने का समय भूख तय करती है या दिनचर्या?', 'जेवणाची वेळ भूक ठरवते की दिनचर्या?') :
    say('What do you notice about your appetite across the day?', 'दिन भर आपकी भूख कैसे बदलती है?', 'दिवसभर तुमची भूक कशी बदलते?')) : '';

  const [extra] = entries([warm ? 'side' : 'drink']);
  const accompaniment = !more && page.length && suitable(extra)
    ? (warm ? say('On the side', 'साथ में', 'तोंडी लावायला') : say('Optional drink', 'साथ में पेय', 'सोबत पेय')) + ' · ' + extra[language]
    : '';
  const shown = [...page,...(accompaniment ? [extra] : [])];
  const sources = shown.map(d => ({name:d[language],url:d.url}));
  const note = say(
    'Prakriti is for reflection only. These recipes don’t establish a seasonal benefit. Checks cover only listed ingredients. Check linked recipes for extras and cross-contact.',
    'ये खाना बनाने के उदाहरण हैं। इनसे इस मौसम या आपकी प्रकृति के लिए लाभ साबित नहीं होता। ऐप केवल यहाँ लिखी सामग्री जाँच सकता है। लिंक में अन्य सामग्री हो सकती है। सभी सामग्री और संपर्क की चेतावनियाँ जाँचें।',
    'हे पदार्थांचे पर्याय आहेत. या ऋतूत किंवा तुमच्या प्रकृतीसाठी त्यांचा फायदा सिद्ध झालेला नाही. अ‍ॅप फक्त इथे दिलेले घटक तपासू शकतं. लिंकवरील कृतीत इतर घटक असू शकतात. सर्व घटक आणि संपर्काच्या सूचना तपासा.');
  return {seasonal:true,meal,warm,seenMeals,personal:true,sources,dishIds:shown.map(d=>d.id),requiredSources:shown.length,text:[heading,checks,page.length ? reason : null,page.length ? intro + '\n' + page.map(d=>'• '+d[language]).join('\n')
    : say('I have no more matching ideas.', 'और विकल्प नहीं मिले।','आणखी पर्याय सापडले नाहीत.'),accompaniment,reflection,page.length ? note : ''].filter(Boolean).join('\n\n'),
    suggestions: remaining.length > page.length ? [say('More ideas','और क्या','आणखी काय')] : []};
}
