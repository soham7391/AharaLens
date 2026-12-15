import type {Panel} from './nutrition';

// Compare explicit statements only. No regulatory thresholds or health verdicts.
export function checkLabelClaim(text:string, panel?:Panel) {
  const claim=text.trim().toLowerCase().replace(/[-‐‑–]+/g,' ').replace(/\s+/g,' ');
  if (!claim) return {status:'empty'} as const;
  const added=/\b(?:no added sugars?|zero added sugars?|no sugars? added)\b|बिना अतिरिक्त चीनी|अतिरिक्त साखर नाही/.test(claim);
  const total=/\b(?:sugar free|zero sugars?|no sugars?)\b|शुगर फ्री|साखरमुक्त/.test(claim);
  if (!added && !total) return {status:'unassessed'} as const;
  const key=added?'addedSugar':'sugar';
  const grams=panel?.values[key];
  const status=grams===undefined?'missing':grams>0?'review':'consistent';
  return {status,key,grams,basis:panel?.basis} as const;
}
