// Independent reading guide, not evidence IDs for inference. Locations follow the linked transcription.
import type {IdentifiedIngredient} from '../types/ayurveda.ts';
import {singleFoodId} from './ingredientResearch.ts';

export const nighantuUrl = 'https://sa.wikisource.org/wiki/भावप्रकाशः/पूर्वखण्डे_भावप्रकाशनिघण्टुः';
const sections:Record<string,string> = {
  2:'हरीतक्यादिवर्गः',3:'कर्पूरादिवर्गः',4:'गुडूच्यादिवर्गः',5:'पुष्पवर्गः',
  7:'आम्रादिफलवर्गः',9:'धान्यवर्गः',18:'घृतवर्गः',22:'मधुवर्गः',23:'इक्षुवर्गः',
};
type Reading = [location: string, term: string, en: string, hi: string, mr: string];
const readings = new Map<string, Reading>([
  ['haridra', ['2.197','हरिद्रा','Turmeric is described as pungent, bitter, dry and warming. This verse does not specify the taste after digestion.','हल्दी को तीखा, कड़वा, रूखा और गर्म बताया है। यहाँ पाचन के बाद का स्वाद नहीं बताया गया।', 'हळद तिखट, कडू, कोरडी आणि उष्ण सांगितली आहे. विपाकाचा उल्लेख नाही.']],
  ['shunthi', ['2.45','शुण्ठी','The text distinguishes the pungent taste of dried ginger from its sweet taste after digestion.','सोंठ का स्वाद तीखा और पाचन के बाद का स्वाद मीठा बताया है।', 'सुंठीचा रस तिखट आणि विपाक गोड सांगितला आहे.']],
  ['ardraka', ['2.49–50','आर्द्रक','Fresh ginger is described as pungent and warming. The passage also compares it with dried ginger.','ताज़ा अदरक को तीखा और गर्म बताया है। यहाँ सोंठ से भी इसकी तुलना है।', 'आलं तिखट आणि उष्ण सांगून सुंठीशी तुलना केली आहे.']],
  ['jeeraka', ['2.81–84','जीरक','Three varieties are discussed together as dry, light and warming. This does not identify the variety in the packet.','जीरे के तीन प्रकारों को एक साथ रूखा, हल्का और गर्म कहा है। इससे पैकेट में मौजूद किस्म तय नहीं होती।', 'तीन प्रकार कोरडे, हलके आणि उष्ण सांगितले आहेत. पाकिटातला प्रकार कळत नाही.']],
  ['maricha', ['2.59–60','मरिच','Black pepper is described as pungent, sharp, warming and dry.','काली मिर्च को तीखा, तेज़, गर्म और रूखा बताया है।', 'काळी मिरी तिखट, तीक्ष्ण, उष्ण आणि कोरडी सांगितली आहे.']],
  ['ela', ['3.60–63','एला','The text separates small and large cardamom. It describes the small variety as light, pungent and cooling.','छोटी और बड़ी इलायची का अलग वर्णन है। छोटी इलायची को हल्का, तीखा और ठंडा कहा है।', 'लहान आणि मोठी वेलची वेगळी सांगितली आहे. लहान वेलची हलकी, तिखट आणि शीत आहे.']],
  ['twak', ['3.64','त्वक्','The bark is described as light, warming and dry. The historical name alone cannot distinguish modern cinnamon species.','छाल को हल्का, गर्म और रूखा बताया है। केवल पुराने नाम से आज की प्रजाति तय नहीं होती।', 'साल हलकी, उष्ण आणि कोरडी सांगितली आहे. जुन्या नावावरून प्रजाती ठरत नाही.']],
  ['dhanyaka', ['2.87–88','धान्यक','The text describes coriander as light and mentions fresh coriander separately. The plant part matters when comparing labels.','धनिए को हल्का कहा है और ताज़े धनिए का अलग ज़िक्र है। पैकेट में पत्ती है या बीज, यह देखें।', 'धणे हलके सांगितले आहेत. कोथिंबिरीचा वेगळा उल्लेख आहे.']],
  ['mishreya', ['2.90–91','मिश्रेया','The passage describes Mishreya by comparison with another plant. The identification with fennel needs expert review.','मिश्रेया का वर्णन दूसरे पौधे से तुलना करके किया है। सौंफ से इसकी पहचान की विशेषज्ञ जाँच बाकी है।', 'मिश्रेयेची दुसऱ्या वनस्पतीशी तुलना आहे. बडीशेप ही ओळख तपासावी लागेल.']],
  ['amalaki', ['2.38–40','धात्री','Dhatri is listed as a name for amla. The passage mentions sourness, sweetness and astringency.','धात्री आँवले का एक नाम है। यहाँ खट्टे, मीठे और कसैले स्वाद का ज़िक्र है।', 'धात्री म्हणजे आवळा. आंबट, गोड आणि तुरट चवींचा उल्लेख आहे.']],
  ['tulasi', ['5.62–63','तुलसी','Tulsi is described as pungent, bitter and warming. The text discusses light and dark varieties.','तुलसी को तीखा, कड़वा और गर्म कहा है। सफ़ेद और काली किस्मों का भी उल्लेख है।', 'तुळस तिखट, कडू आणि उष्ण सांगितली आहे. दोन रंगांच्या प्रकारांचा उल्लेख आहे.']],
  ['ashwagandha', ['4.190','अश्वगन्धा','The text mentions bitter and astringent tastes and a warming quality. It does not evaluate a packaged extract.','कड़वे और कसैले स्वाद के साथ गर्म तासीर बताई है। यह पैकेट में मिले अर्क की जाँच नहीं है।', 'कडू, तुरट आणि उष्ण असा उल्लेख आहे. पाकिटातील अर्काचा अभ्यास नाही.']],
  ['saindhava', ['2.241','सैन्धव','The description of rock salt includes lightness and a cooling quality. It cannot be applied to every iodized salt.','सेंधा नमक हल्का और ठंडी तासीर का बताया है। यह हर आयोडीन वाले नमक पर लागू नहीं होता।', 'सैंधव हलकं आणि शीत सांगितलं आहे. हे प्रत्येक मिठाला लागू होत नाही.']],
  ['guda', ['23.25–27','गुड','The text distinguishes fresh from aged jaggery. A label saying jaggery alone gives no age.','नए और पुराने गुड़ का अलग वर्णन है। सिर्फ़ गुड़ लिखा होने से उसकी उम्र पता नहीं चलती।', 'नवा आणि जुना गूळ वेगळा सांगितला आहे. पाकिटावरून वय कळत नाही.']],
  ['sharkara', ['23.30','सिता','The text describes white sugar as very sweet and cooling. This traditional description does not measure the amount added to food.','सफ़ेद चीनी को बहुत मीठा और ठंडी तासीर का कहा है। इससे खाने में मिलाई गई चीनी की मात्रा पता नहीं चलती।', 'पांढरी साखर खूप गोड आणि शीत सांगितली आहे. यावरून प्रमाण कळत नाही.']],
  ['madhu', ['22.2','मधु','Honey is described as sweet, cooling, light and dry. These terms describe traditional qualities rather than water content.','शहद को मीठा, ठंडा, हल्का और रूखा कहा है। रूखा यहाँ पारंपरिक गुण है, पानी की मात्रा नहीं।', 'मध गोड, शीत, हलका आणि कोरडा सांगितला आहे. हे पाण्याचं मोजमाप नाही.']],
  ['ghrita', ['18.1–2','घृत','The opening describes ghee as sweet and cooling. Later verses distinguish different milk sources.','शुरुआत में घी को मीठा और ठंडी तासीर का कहा है। आगे दूध के स्रोत के आधार पर अंतर बताए हैं।', 'तूप गोड आणि शीत सांगितलं आहे. पुढे दुधाचे भेद दिले आहेत.']],
  ['tila', ['9.63–64','तिल','The text distinguishes several sesame varieties and describes the seeds as heavy and oily.','तिल की कई किस्में बताई हैं। बीजों को भारी और चिकना कहा है।', 'तिळाचे विविध प्रकार दिले आहेत. बी जड आणि तेलकट सांगितलं आहे.']],
  ['godhuma', ['9.31–33','गोधूम','Wheat is described as sweet, cooling and heavy. This passage concerns grain and cannot establish the properties of a finished biscuit.','गेहूँ को मीठा, ठंडा और भारी कहा है। अनाज का यह वर्णन तैयार बिस्कुट के गुण तय नहीं करता।', 'गहू गोड, शीत आणि जड सांगितला आहे. हे वर्णन बिस्किटाला तसंच लागू होत नाही.']],
  ['badama', ['7.123–124','वाताद','The kernel called Vatada is described as sweet and oily. Confirm the historical plant identification before applying it to almonds.','वाताद की गिरी को मीठा और चिकना बताया है। बादाम से इसकी ऐतिहासिक पहचान की पुष्टि बाकी है।', 'वातादाचा गर गोड आणि तेलकट सांगितला आहे. बदाम ही ओळख तपासावी लागेल.']],
  ['draksha', ['7.109–110','द्राक्षा','This passage describes ripe grapes as sweet, cooling and heavy. Dried fruit and grape flavouring are different preparations.','यहाँ पके अंगूर को मीठा, ठंडा और भारी कहा है। किशमिश और अंगूर का फ्लेवर अलग रूप हैं।', 'पिकलेली द्राक्षं गोड, शीत आणि जड सांगितली आहेत. मनुका आणि द्राक्षाचा स्वाद वेगळे आहेत.']],
]);

export function readingFor(id: string | null) {
  const row = id && readings.get(id);
  if (!row) return;
  const [location, term, en, hi, mr] = row;
  const section = sections[location.split('.')[0]];
  return { location, term, en, hi, mr, section, url:nighantuUrl+'#'+encodeURIComponent(section) };
}

// A locator is a reading aid only. Keep it separate from model evidence IDs
// and from expert sign-off on the mapping, properties or translation.
export function classicalPassage(ingredient:IdentifiedIngredient) {
  const id=singleFoodId(ingredient);
  if (!id || /\b(?:extracts?|flavou?ring|flavou?rs?|essence|concentrate|oil|syrup|colour|starch|isolate|maltodextrin)\b|अर्क|तेल|फ्लेवर/i.test(ingredient.rawInput)) return;
  if (id==='sharkara' && /\b(?:brown|coconut|palm|invert|fruit|alcohol|free)\b/i.test(ingredient.rawInput)) return;
  if (id==='godhuma' && /\b(?:gluten|bran|germ)\b/i.test(ingredient.rawInput)) return;
  return readingFor(id);
}
