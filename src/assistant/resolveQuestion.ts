import { followUpHistory } from './conversation';
import {smallTalk,mentionedFood,ticketFor} from './chatPolicy';
import {everyday} from './everyday';
import { asksResearch, currentTopic, wantsSavedScans } from './routing';
import { localCooking } from './cooking';
import { boundaryAnswer } from './boundaries';
import { ayurvedaOverview, isAyurvedaTopic } from './ayurvedaOverview';
import { checkRecipe, answerQuestion, type Answer, type Context } from './answers';
import { validatePlan, type Plan } from './intent';

export function resolvePlan(plan: Plan, ctx: Context, fallback: Answer): Answer {
  const {action,subject} = validatePlan(plan);
  if (['concept','ingredient','traditional'].includes(action) &&
      (isAyurvedaTopic(subject) || (action === 'traditional' && !subject && !ctx.topic && !ctx.labelTopic))) {
    return ayurvedaOverview(ctx);
  }
  const topic = subject || ctx.topic || ctx.labelTopic;
  const ask = (question:string) => answerQuestion(question,ctx);
  const say = (en:string,hi:string,mr:string) => ({en,hi,mr})[ctx.language];
  const clarify = (): Answer => ({
    keepContext:true,
    text:say('Which part should I explain? You can also type the name of a food.',
      'आप क्या समझना चाहते हैं? किसी खाद्य पदार्थ का नाम भी लिख सकते हैं।',
      'तुम्हाला काय समजून घ्यायचं आहे? पदार्थाचं नावही लिहू शकता.'),
    suggestions:[say('Explain this screen','यहाँ क्या करूँ','इथे काय करू'),
      ...(ctx.report ? [say('Explain this report','रिपोर्ट समझाओ','अहवाल समजावून सांग')] : []),
      say('My profile','मेरी प्रोफ़ाइल','माझं प्रोफाइल')],
  });
  switch (action) {
    case 'general':
    case 'cooking': {
      const text = validatePlan(plan).answer!;
      // Reject obvious script mismatches before speech or display. Both Hindi and
      // Marathi use Devanagari, so this is not a full language classifier.
      const devanagari = text.match(/[\u0900-\u097f]/g)?.length ?? 0;
      const latin = text.match(/[A-Za-z]/g)?.length ?? 0;
      if (ctx.language !== 'en' && latin > 12 && latin > 2 * devanagari) throw Error('Language mismatch');
      if (ctx.language === 'en' && devanagari > 12 && devanagari > 2 * latin) throw Error('Language mismatch');
      if ((ctx.language === 'mr' && /(?:\sहै[। ]|के लिए|करें|चाहिए)/.test(text)) ||
          (ctx.language === 'hi' && /(?:आहे|करण्यासाठी|तुम्ही|झाल्यावर)/.test(text))) throw Error('Language mismatch');
      const ingredients = validatePlan(plan).ingredients?.join(', ') ?? '';
      if (action==='cooking' && ingredients && ctx.profile) {
        const check = checkRecipe(ingredients,ctx.language,ctx.profile);
        const heading = say('Preliminary profile check on the proposed list. Confirm every ingredient below.',
          'सुझाई गई सूची की शुरुआती जाँच। नीचे हर सामग्री की पुष्टि करें।','सुचवलेल्या यादीची प्राथमिक तपासणी. खाली प्रत्येक घटक तपासा.');
        return {text:[heading,check.text,text].join('\n\n'),recipe:ingredients,via:'generated',personal:true,steps:true};
      }
      const notice = say('This recipe hasn’t been checked against your profile. Enter the actual ingredients below to check them.',
        'इस रेसिपी को आपकी प्रोफ़ाइल से नहीं जाँचा गया है। जाँच के लिए नीचे असली सामग्री लिखें।',
        'ही पाककृती तुमच्या प्रोफाइलशी तपासलेली नाही. तपासणीसाठी खाली प्रत्यक्ष घटक लिहा.');
      return {text:action==='cooking' ? text+'\n\n'+notice : text, steps:action==='cooking',recipe:action==='cooking' ? '' : undefined,via:'generated',personal:true};
    }
    case 'decline': return {text:say('I can help with safe alternatives, such as protecting your own account.', 'मैं सुरक्षित विकल्पों में मदद कर सकती हूँ।','मी सुरक्षित पर्याय सुचवू शकते.')};
    case 'medical': return ask('medical diagnosis');
    case 'clarify': return clarify();
    case 'label': {
      if (!topic) return clarify();
      const result = ask('Does this contain ' + topic + '?');
      return result.labelTopic || !ctx.report ? result : ask('Show warnings');
    }
    case 'ingredient': case 'research': case 'traditional': case 'origin': {
      if (!topic) return clarify();
      const prefix = {ingredient:'Tell me about ', research:'Research on ', traditional:'Ayurveda ', origin:'History of '}[action];
      const result = ask(prefix + topic);
      // Never let a generated food name route to a private tool.
      if (result.personal || result.current || result.openProfile || result.reports) return clarify();
      if (result.unmatched || (action === 'research' && !result.sources?.some(s => s.name.startsWith('PubMed'))) ||
          (action === 'traditional' && !result.sources?.some(s => s.name.startsWith('Bhavaprakasha')))) return {
        text:say('I couldn’t find a reference for', 'इस विषय का संदर्भ नहीं मिला', 'या विषयाचा संदर्भ सापडला नाही') + ' “' + topic + '”.',
        suggestions: fallback.suggestions,
      };
      return result;
    }
    case 'concept': {
      const concept = ctx.concepts.find(c => [c.id,c.term,c.termHi].some(t=>t.toLowerCase() === subject));
      return concept ? ask(concept.term) : clarify();
    }
    case 'recipe': {
      const result = ask('recipe ' + subject);
      return result.recipe !== undefined ? result : clarify();
    }
    default: {
      const prompts = {
        summary:'Explain this report', warnings:'Show warnings', history:'My reports', compare:'Compare last two',
        profile:'My profile', allergies:'My allergies', diet:'My diet', prakriti:'My prakriti',
        additives:'Explain additives', season:'Seasonal food ideas', screen:'Explain this screen',
      };
      return ask(prompts[action]);
    }
  }
}

export async function resolveQuestion(question:string, ctx:Context, interpret?:(history:string[],query:string)=>Promise<Plan|undefined>, history:string[]=[]): Promise<Answer> {
  const boundary = boundaryAnswer(question,ctx.language);
  if (boundary) return boundary;
  const reply=smallTalk(question,ctx.language);
  if(reply)return {text:reply,keepContext:true};
  const foodAnswer=everyday(question,ctx);
  if(foodAnswer)return foodAnswer;
  const local = answerQuestion(question,ctx);
  const cooking = (local.recipe !== undefined || local.unmatched) && /recipe|how (?:to|do|can)|make|cook|prepare|बन|रेसिपी|पाककृती|कृती/i.test(question);
  const standard = cooking && !/without|free of|allerg|avoid|vegan|jain|बिना|विना|नको/i.test(question) ? localCooking(question,ctx.language) : undefined;
  const fallback = standard?.recipe && ctx.profile
    ? {...standard,text:checkRecipe(standard.recipe,ctx.language,ctx.profile).text+'\n\n'+standard.text}
    : standard ?? local;
  const generalHistory = /history of|इतिहास/i.test(question) && !local.topic && !local.personal && !local.sources?.length;
  const broadQuestion = !!local.reports && /^(?:compare |show me |find |search )/i.test(question)
    && !/reports?|scans?|packet|product|last|previous|history|saved|yesterday/i.test(question) && !local.reports.length;
  const research = asksResearch(question) && !local.personal && !local.current && !local.reports && !local.openProfile && !local.sources?.length && (local.unmatched || !!local.topic);
  const search = !research && currentTopic(question) && (local.unmatched || local.sources?.[0]?.url === "https://fssai.gov.in/food-law/advisories");
  const prior = followUpHistory(question,history);
  const continuation = prior.length>0 && !local.personal && !local.current && !local.sources && !local.reports && !local.openProfile && !local.topic;
  const generalHelp = research || continuation || search || local.unmatched || cooking || generalHistory || broadQuestion;
  if((!interpret || !ctx.signedIn) && local.unmatched&&!cooking&&!research&&!search&&!ticketFor(question,ctx.language)){
    const food=mentionedFood(question);
    if(food)return {topic:food,text:{
      en:`I’m not sure which part of your question about ${food} to answer. Are you asking about its use in food, the label, or research?`,
      hi:`${food} के बारे में क्या जानना चाहेंगे — उपयोग, लेबल या शोध?`,
      mr:`${food} बद्दल काय जाणून घ्यायचं आहे — उपयोग, लेबल की संशोधन?`
    }[ctx.language]};
  }
  if (!generalHelp || !ctx.signedIn || !interpret) return fallback;
  try {
    const short = /^(?:what does (?:the )?research say|research|studies|evidence|संशोधन|शोध)[?.!। ]*$/i.test(question.trim());
    const query = research && short && ctx.topic && /^[a-z -]{2,50}$/i.test(ctx.topic) ? 'Research on '+ctx.topic : question;
    const plan = await interpret(continuation && !search && !research ? prior : [],query);
    if(!plan)return fallback.unmatched ? {keepContext:true,text:{
      en:'I can help with ingredients, food labels and Ayurveda. Try “What is added sugar?” or “Explain my report”.',
      hi:'मैं सामग्री, लेबल और आयुर्वेद समझा सकती हूँ। पूछें “मेरी रिपोर्ट समझाओ”।',
      mr:'मी घटक, लेबल आणि आयुर्वेद समजावून सांगू शकते. “माझा अहवाल समजावून सांग” असे विचारा.'
    }[ctx.language]} : fallback;
    if (research) {
      if(plan.action==='clarify') return {topic:local.topic,text:{en:'I couldn’t confirm a matching human review. Try one ingredient and its form.',hi:'मनुष्यों पर हुई समीक्षा की पुष्टि नहीं हुई। एक सामग्री और उसका रूप लिखें।',mr:'मानवी अभ्यासांचा जुळणारा आढावा मिळाला नाही. एक घटक आणि त्याचं रूप लिहा.'}[ctx.language]};
      if(plan.action!=='general'||!plan.study||!/^[1-9]\d{0,8}$/.test(plan.study.pmid)) throw Error('Missing study');
      const {food,pmid}=plan.study;
      const label={en:'AI summary of one review abstract',hi:'एक समीक्षा के सार का AI विवरण',mr:'एका आढाव्याच्या सारांशावर आधारित AI माहिती'}[ctx.language];
      const result=resolvePlan(plan,ctx,local);
      return {...result,topic:food,text:label+'\n\n'+result.text,requiredSources:1,sources:[{name:'PubMed '+pmid,url:'https://pubmed.ncbi.nlm.nih.gov/'+pmid+'/'}]};
    }
    if ((plan.action === 'compare' || plan.action === 'history') && !wantsSavedScans(question.toLowerCase())) {
      return {...fallback,unmatched:true,via:'local'};
    }
    if (search && !plan.web) throw Error('Missing citations');
    const result = resolvePlan(plan,ctx,local);
    if(plan.web && plan.action==='general') return {...result,searchPanel:plan.web.suggestions,sources:plan.web.sources,requiredSources:1};
    return {...result,via:result.via ?? 'Gemini'};
  } catch (error) {
    if(research) return {topic:local.topic,text:{en:'The research service is unavailable. Please try again later.',hi:'शोध सेवा उपलब्ध नहीं है। बाद में फिर कोशिश करें।',mr:'संशोधन सेवा उपलब्ध नाही. नंतर पुन्हा प्रयत्न करा.'}[ctx.language]};
    if(search) {
      const limited=(error as {status?:number})?.status===429;
      const notice=(limited
        ? {en:'Live search reached its request limit. Try again later.',hi:'लाइव खोज की सीमा पूरी हो गई है। बाद में फिर कोशिश करें।',mr:'थेट शोधाची मर्यादा संपली आहे. नंतर पुन्हा प्रयत्न करा.'}
        : {en:'I couldn’t confirm current sources.',hi:'ताज़ा स्रोतों की पुष्टि नहीं हो सकी।',mr:'ताजे संदर्भ तपासता आले नाहीत.'})[ctx.language];
      if(local.unmatched) return {text:notice};
      const label={en:'Saved FSSAI summary',hi:'सहेजा गया FSSAI सारांश',mr:'जतन केलेला FSSAI सारांश'}[ctx.language];
      return {...local,text:notice+'\n\n'+label+'\n'+local.text};
    }
    return {...fallback,via:'local'};
  }
}
