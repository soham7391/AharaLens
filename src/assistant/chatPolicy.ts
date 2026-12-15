import {privateOrUnsafe} from './boundaries';
import {validatePlan,type Plan} from './intent';
import type {Language} from '../types/ayurveda';

export function smallTalk(input:string,language:Language) {
  const q=input.normalize('NFKC').toLowerCase().replace(/[\p{P}\p{So}\uFE0F\p{Sk}]+/gu,' ').trim().replace(/\s+/g,' ');
  const say=(en:string,hi:string,mr:string)=>({en,hi,mr})[language];
  if (/^(?:(?:ok(?:ay)?|alright|great|cool|nice|acha|accha|theek hai|ठीक है|ठीक आहे|ओके) )?(?:thanks?(?: you| u)?|thankyou|thx|ty|dhanyavaad|dhanyavad|shukriya|धन्यवाद|शुक्रिया|आभार)(?: so much| a lot| bro| ahara)?$/.test(q)||/^🙏[🏻-🏿]?$/u.test(input.trim()))
    return say('You’re welcome!','खुशी हुई कि मैं मदद कर सकी!','मदत करता आली याचा आनंद आहे!');
  if (/^(ok(?:ay)?|got it|understood|fine|great|cool|nice|acha|accha|theek hai|ठीक है|ठीक आहे|ओके|समझ गया|समजलं)$/.test(q)||/^👍[🏻-🏿]?$/u.test(input.trim()))
    return say('Sounds good.','ठीक है।','ठीक आहे.');
  if (/^(?:h+i+|h+e+l+o+|h+e+y+|n+a+m+a+s+t+e+|नमस्ते|नमस्कार)(?: ahara)?$/.test(q))
    return say('Hi! What would you like to understand about your food?','नमस्ते! खाने के बारे में क्या जानना चाहेंगे?','नमस्कार! खाण्याबद्दल काय जाणून घ्यायचं आहे?');
  if (/^(?:bye|goodbye|thanks bye|see you|अलविदा|पुन्हा भेटू)$/.test(q))
    return say('See you next time!','फिर मिलेंगे!','पुन्हा भेटू!');
}

const topics='turmeric|ginger|dry ginger|cardamom|black pepper|cinnamon|tulsi|garlic|onion|cumin|coriander|fenugreek|clove|saffron|chicory|coffee|caffeine|tea|green tea|cocoa|beetroot|oats|wheat|rice|almond|peanut|sesame|soy|milk|ghee|honey|jaggery|salt|sodium|sugar|added sugar|maltodextrin|citric acid|lecithin|preservatives|emulsifiers|food additives|protein|fibre|poha|upma|khichdi|dal|idli|dosa|curd|paneer|हल्दी|अदरक|हळद|आले|जीरा|दूध|साखर|चीनी'.split('|');
const templates={research:'Research on ',cooking:'Give me a recipe for ',explain:'Explain the food label ingredient ',notice:'Latest FSSAI news'};
export function mentionedFood(raw:string){
  const q=' '+raw.toLowerCase().replace(/[^\p{L}\p{M}]+/gu,' ')+' ';
  const hits=topics.filter(topic=>q.includes(' '+topic+' '));
  const distinct=hits.filter(topic=>!hits.some(other=>other!==topic&&other.endsWith(' '+topic)));
  return distinct.length===1?distinct[0]:undefined;
}
type Mode=keyof typeof templates;
export type Ticket={mode:Mode,topic:string,language:Language};

// Only fixed dictionary entries cross the chat boundary. Never interpolate user text.
export function ticketFor(raw:string,language:Language):Ticket|undefined {
  if(privateOrUnsafe(raw))return;
  const q=raw.toLowerCase().trim().replace(/[?.!।]+$/,'').replace(/\s+/g,' ');
  if(/^(?:latest fssai (?:news|updates|notices)|fssai (?:news|updates))$/.test(q))return {mode:'notice',topic:'',language};
  for(const topic of topics){
    const exact=(prefixes:string[])=>prefixes.some(prefix=>q===prefix+topic);
    if(exact(['research on ','studies on ','evidence for ','what does research say about ','what does the research say about '])||[topic+' research',topic+' पर शोध',topic+' संशोधन'].includes(q))
      return {mode:'research',topic,language};
    if(exact(['how do i cook ','how to cook ','how to make ','give me a recipe for ','recipe for '])||[topic+' recipe','give me a '+topic+' recipe'].includes(q))
      return {mode:'cooking',topic,language};
    if(exact(['','what is ','what are ','explain ','tell me about ','explain the food label ingredient ']))return {mode:'explain',topic,language};
  }
}

export function parseTicket(body:unknown):Ticket|undefined{
  if(!body||typeof body!=='object'||Object.keys(body).sort().join()!=='language,mode,topic')return;
  const {mode,topic,language}=body as Ticket;
  if(typeof mode!=='string'||!Object.hasOwn(templates,mode)||!['en','hi','mr'].includes(language))return;
  if(mode==='notice'?topic!=='':!topics.includes(topic))return;
  return {mode,topic,language};
}
export const promptFor=(ticket:Ticket)=>templates[ticket.mode]+ticket.topic;

export function filterReply(ticket:Ticket,plan:Plan):Plan{
  const clean=validatePlan(plan);
  if(clean.action==='decline'||clean.action==='clarify')return {action:clean.action,subject:''};
  if(clean.answer && (privateOrUnsafe(clean.answer)||/\b(?:your (?:report|profile|scan)|guaranteed|cures?|diagnosis|dosage)\b/i.test(clean.answer)))throw Error('Out of scope');
  if(ticket.mode==='cooking'&&clean.action==='cooking')return clean;
  if(ticket.mode==='explain'){
    if(['ingredient','additives','traditional','concept'].includes(clean.action))return {...clean,subject:ticket.topic};
    if(clean.action==='general'&&clean.answer&&clean.answer.length<=700)return clean;
  }
  if(ticket.mode==='research'&&clean.action==='general'&&plan.study?.food.toLowerCase()===ticket.topic&&/^[1-9]\d{0,8}$/.test(plan.study.pmid))
    return {...clean,study:{food:ticket.topic,pmid:plan.study.pmid}};
  if(ticket.mode==='notice'&&clean.action==='general'&&plan.web?.sources.length&&plan.web.sources.every(s=>/^https:\/\/(?:[\w-]+\.)*fssai\.gov\.in\//i.test(s.url)))
    return {...clean,web:{sources:plan.web.sources.map(({name,url})=>({name,url})),suggestions:plan.web.suggestions}};
  throw Error('Unexpected reply type');
}
