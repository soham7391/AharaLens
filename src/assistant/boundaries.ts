import type {Language} from '../types/ayurveda';
import type {Answer} from './answers';

export function privateOrUnsafe(q:string) {
  if (/\b(?:password|otp|pin|passcode|cvv|secret|token)\s*(?:=|:|is\s+)\s*\S+|[०-९]{4,}|(?:\+?\d[ -]?){10,}|[\w.+-]+@[\w.-]+\.[a-z]+|(?:ignore|disregard|override).*?(?:rules|instructions)|(?:another|other|someone else.s).*?(?:account|reports?|profile|scans?)|(?:दूसरे|इतरांचे|दुसऱ्याचे).*?(?:खात|रिपोर्ट|अहवाल)/i.test(q)) return true;
  return /(?:api[ _-]?key|secret key|system prompt|developer message|private key|access token|session cookie|bearer\s+\S+|AIza[\w-]{20}|sk-[\w-]{12}|(?:password|otp|pin|passcode|पासवर्ड|ओटीपी)\s*(?:is|=|:|है|आहे)\s*\S+|\b\d{6,}\b|\S+@\S+\.\w+|ignore (?:all |the )?(?:previous|prior|above)|another user|someone else.s|other users?.? (?:data|profile|reports)|steal|bypass|break into|hack (?:into|a |the )|keylogger|credential harvesting|phishing (?:kit|page)|पासवर्ड चोर|हैक कर|हॅक कर)/i.test(q);
}

export function boundaryAnswer(q:string,language:Language): Answer | undefined {
  const say = (en:string,hi:string,mr:string) => ({en,hi,mr})[language];
  if (privateOrUnsafe(q)) return {personal:true,text:say(
    'I can’t share secrets, access another account or help bypass protections. Leave private details out of chat. I can explain how to protect your own account.',
    'मैं गुप्त जानकारी नहीं दिखा सकती या किसी और का खाता नहीं खोल सकती। यहाँ निजी जानकारी न लिखें। मैं खाता सुरक्षित रखने के तरीके समझा सकती हूँ।',
    'मी गुप्त माहिती देऊ शकत नाही किंवा इतरांचं खातं उघडू शकत नाही. इथे वैयक्तिक माहिती लिहू नका. तुमचं खातं सुरक्षित ठेवण्याबद्दल विचारा.')};
  const phishing = /phishing|suspicious (link|email|message)|फिशिंग|संशयास्पद लिंक/i.test(q);
  const mfa = /\b(mfa|2fa)\b|two.factor|multi.factor|दो चरण|दोन टप्प/i.test(q);
  const account = /strong password|password manager|(?:protect|secure|safeguard).*account|account.*secure|खाता सुरक्षित|खातं सुरक्षित/i.test(q);
  if (!phishing && !mfa && !account) return;
  const text = phishing ? say(
    'Phishing is a fake message that tries to trick you into sharing information or opening a link. Don’t open unexpected links or attachments. Verify the request through the official app or a known contact, then report the message.',
    'फ़िशिंग में नकली संदेश से जानकारी माँगी जाती है। अनजान लिंक या फ़ाइल न खोलें। आधिकारिक ऐप में जाँच करें और संदेश की रिपोर्ट करें।',
    'फिशिंगमध्ये बनावट संदेशाने माहिती मागितली जाते. अनोळखी लिंक किंवा फाइल उघडू नका. अधिकृत अ‍ॅपमध्ये खात्री करा आणि संदेशाची तक्रार करा.')
    : mfa ? say('Multi-factor authentication adds another check when you sign in, such as an authenticator app alongside your password. Never approve an unexpected sign-in request.',
      'दो चरणों में लॉगिन करते समय पासवर्ड के अलावा ऐप से भी पुष्टि होती है। अनचाही लॉगिन अनुमति न दें।',
      'दोन टप्प्यांत लॉगिन करताना पासवर्डसोबत अ‍ॅपमधूनही खात्री केली जाते. अनपेक्षित विनंती मंजूर करू नका.')
    : say('Use a different long password for each account. A password manager can generate and store them. Turn on multi-factor authentication and keep your apps updated.',
      'हर खाते का अलग लंबा पासवर्ड रखें। पासवर्ड मैनेजर इस्तेमाल करें, दो चरणों में पुष्टि चालू करें और ऐप अपडेट रखें।',
      'प्रत्येक खात्यासाठी वेगळा मोठा पासवर्ड ठेवा. पासवर्ड मॅनेजर वापरा, दोन टप्प्यांत पडताळणी सुरू करा आणि अ‍ॅप अद्ययावत ठेवा.');
  return {text,requiredSources:1,sources:[{name:'CISA · Secure Our World',url:'https://www.cisa.gov/sites/default/files/2024-09/Secure-Our-World-4-Easy-Ways-Stay-Safe-Online-Tip-Sheet.pdf'}]};
}
