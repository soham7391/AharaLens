import type {Answer,Context} from './answers';

// Public educational answers stay on-device, even with online help enabled.
export function everyday(question:string,ctx:Context):Answer|undefined {
  const q=question.toLowerCase().trim().replace(/[?!.,।]+$/,'').replace(/\s+/g,' ');
  const say=(en:string,hi:string,mr:string)=>({en,hi,mr})[ctx.language];
  if(/\b(?:allerg\w*|pregnan\w*|breastfeed\w*|children|child|baby|medication|medicine|diagnos\w*|overdose|chest pain|emergency|treatment|report|scan|recipe|decaf\w*)\b|गर्भ|दवा|औषध|बच्च|मुलांना/.test(q))return;
  const excess=/\b(?:too (?:much|many)|a lot of|excess\w*|overconsum\w*|side effects?|overdo|lots of|zyada|jyada|bohot|bahut)\b|ज्यादा|ज़्यादा|अधिक|खूप|जास्त|दुष्परिणाम/.test(q);
  const coffee=/\b(?:coffees?|cofee|caffeine|caffiene|espresso|cappuccino|cold brew|energy drinks?)\b|कॉफी|कैफीन|कॅफीन/.test(q);
  const sugar=/\bsugar\b|चीनी|साखर/.test(q);
  const salt=/\b(?:salt|sodium)\b|नमक|मीठ/.test(q);
  const follow=/^(?:and |but |so )?(?:how much(?: is too much| per day| daily)?|how many cups(?: per day)?|what about sleep|what if i drink too much|कितनी|किती|किती कप)$/.test(q);
  const topic=follow?ctx.topic:undefined;
  const reply=(topic:string,text:string,url:string,name:string,suggestions?:string[]):Answer=>({
    topic,text,requiredSources:1,sources:[{url,name}],suggestions
  });
  if((coffee||topic==='coffee')&&!sugar&&!salt){
    const amount=/how much|how many|limit|किती|कितन/.test(q)&&
      (follow||/too much|daily|per day|a day|limit|can i drink|should i drink|रोज|दिन|दिवस/.test(q));
    const sleep=/sleep|bedtime|at night|नींद|झोप/.test(q);
    if(!excess&&!sleep&&!amount&&!follow)return;
    const text=amount?say(
      'For most adults, the FDA cites 400 mg of caffeine per day from all sources as an amount generally not associated with negative effects. Sensitivity varies. Cup size and brew strength make a fixed cup count unreliable.',
      'FDA के अनुसार अधिकांश वयस्कों में सभी स्रोतों से दिन भर में 400 मिलीग्राम कैफीन आम तौर पर नकारात्मक प्रभावों से जुड़ी नहीं है। संवेदनशीलता, कप का आकार और कॉफी की ताकत अलग होती है।',
      'FDA नुसार बहुतेक प्रौढांसाठी सर्व स्रोतांमधून दिवसभरात ४०० मिग्रॅ कॅफीन घेतल्यास सहसा प्रतिकूल परिणाम दिसत नाहीत. संवेदनशीलता, कपाचा आकार आणि कॉफीची तीव्रता बदलते.')
      :say(
        'Too much caffeine can leave you feeling shaky or anxious, make your heart race, upset your stomach and disrupt sleep. People vary in how strongly they feel these effects. Remember to count tea and energy drinks alongside coffee.',
        'बहुत ज़्यादा कैफीन से बेचैनी, हाथ काँपना, तेज़ धड़कन, पेट की परेशानी या नींद में दिक्कत हो सकती है। असर हर व्यक्ति पर अलग होता है। कॉफी के साथ चाय और एनर्जी ड्रिंक की कैफीन भी गिनें।',
        'जास्त कॅफीनमुळे अस्वस्थता, हात थरथरणे, धडधड, पोट बिघडणे किंवा झोपेचा त्रास होऊ शकतो. परिणाम व्यक्तीनुसार बदलतात. कॉफीसोबत चहा आणि एनर्जी ड्रिंकमधील कॅफीनही मोजा.');
    return reply('coffee',text,'https://www.fda.gov/consumers/consumer-updates/spilling-beans-how-much-caffeine-too-much','FDA · Caffeine',amount?undefined:[say('How much is too much?','कितनी?','किती?')]);
  }
  if(!excess||coffee||sugar===salt)return;
  if(sugar&&!/blood sugar|sugar free|blood glucose/.test(q))return reply('sugar',say(
    'Frequent exposure to free sugars increases the risk of tooth decay. Bacteria in the mouth turn sugars into acids that damage teeth. Free sugars include added sugar and the sugars in honey, syrups and fruit juice.',
    'बार-बार चीनी खाने से दाँतों में सड़न का खतरा बढ़ता है। मुँह के बैक्टीरिया चीनी से अम्ल बनाते हैं। शहद, सिरप और फलों के रस की शर्करा भी इसमें शामिल है।',
    'वारंवार साखर खाल्ल्याने दात किडण्याचा धोका वाढतो. तोंडातील जीवाणू साखरेपासून आम्ल बनवतात. मध, सिरप आणि फळांच्या रसातील साखरही यात येते.'),
    'https://www.who.int/news-room/fact-sheets/detail/sugars-and-dental-caries','WHO · Sugars');
  if(salt)return reply('salt',say(
    'Regularly eating too much sodium can raise blood pressure. Packaged snacks and sauces can contribute even if you add little salt yourself. Compare sodium for the same serving size.',
    'नियमित रूप से ज़्यादा सोडियम खाने से रक्तचाप बढ़ सकता है। स्नैक्स और सॉस के लेबल पर समान मात्रा का सोडियम मिलाएँ।',
    'नियमितपणे जास्त सोडियम घेतल्याने रक्तदाब वाढू शकतो. स्नॅक्स व सॉसच्या लेबलवर सारख्या प्रमाणातील सोडियमची तुलना करा.'),
    'https://www.who.int/news-room/fact-sheets/detail/sodium-reduction','WHO · Sodium');
}
