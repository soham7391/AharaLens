import type { Language } from '../types/ayurveda';

// FSSAI Labelling and Display Regulations, 5(3)(b). These are adult label
// references, not personal goals. Total sugars have no added-sugar denominator.
export const nutritionReference = 'https://fssai.gov.in/upload/uploadfiles/files/Compendium_Labelling_Display_04_01_2022.pdf#page=10';
export const nutrients = [
  ['energy','kcal',2000,'Energy','ऊर्जा','ऊर्जा'],
  ['addedSugar','g',50,'Added sugar','अतिरिक्त चीनी','अतिरिक्त साखर'],
  ['sugar','g',null,'Total sugars','कुल शर्करा','एकूण साखर'],
  ['sodium','mg',2000,'Sodium','सोडियम','सोडियम'],
  ['fat','g',67,'Total fat','कुल वसा','एकूण चरबी'],
  ['saturated','g',22,'Saturated fat','संतृप्त वसा','संपृक्त चरबी'],
  ['trans','g',2,'Trans fat','ट्रांस वसा','ट्रान्स चरबी'],
  ['carbs','g',null,'Carbohydrate','कार्बोहाइड्रेट','कर्बोदके'],
  ['protein','g',null,'Protein','प्रोटीन','प्रथिने'],
] as const;
type Key = typeof nutrients[number][0];
export type Panel = {
  basis: '100g'|'100ml'|'serving';
  serving?: number;
  edited?: boolean;
  values: Partial<Record<Key,number>>;
  source: 'photo'|'manual'|'barcode';
};
export type Draft = {basis: Panel['basis']|''; serving:string; values: Partial<Record<Key,string>>; source:Panel['source'];edited?:boolean};
export const emptyPanel = ():Draft => ({basis:'',serving:'',values:{},source:'manual'});
export const nutrientName = (n:typeof nutrients[number],lang:Language) => n[lang==='en'?3:lang==='hi'?4:5];

function decimal(value:string) {
  return /^\d+(?:[.,]\d+)?$/.test(value.trim()) ? Number(value.replace(',','.')) : NaN;
}

export function checkPanel(d:Draft): Panel | undefined {
  if (!d.basis) return;
  const p:Panel = {basis:d.basis,values:{},source:d.source};
  if (d.edited && d.source!=='manual') p.edited=true;
  if (d.basis!=='serving' && d.serving.trim()) {
    const size=decimal(d.serving);
    if (!(size>0 && size<=10000)) return;
    p.serving=size;
  }
  for (const [key,unit] of nutrients) {
    const raw=d.values[key];
    if (!raw?.trim()) continue;
    const n=decimal(raw);
    const max = d.basis==='100g' ? (unit==='mg'?100000:unit==='kcal'?900:100)
      : (unit==='mg'?1000000:unit==='kcal'?10000:1000);
    if (!(n>=0 && n<=max)) return;
    p.values[key]=n;
  }
  const {sugar,addedSugar,carbs,fat,saturated,trans}=p.values;
  if (!Object.keys(p.values).length || (addedSugar??0)>(sugar??carbs??Infinity) ||
      (sugar??0)>(carbs??Infinity) || Math.max(saturated??0,trans??0)>(fat??Infinity)) return;
  return p;
}

export function nutritionRows(p:Panel,lang:Language,adult:boolean) {
  const factor=p.basis==='serving'?1:p.serving?p.serving/100:undefined;
  return nutrients.flatMap(n=>{
    const value=p.values[n[0]];
    if (value==null) return [];
    const amount=value*(factor??1);
    return [{key:n[0],name:nutrientName(n,lang),unit:n[1],amount,
      percent:adult && factor && n[2] ? amount*100/n[2] : undefined}];
  });
}

// Single-column English labels only. Skip percentages, inequalities, mismatched
// units and multiple quantities rather than guessing which column was read.
const patterns: [Key,RegExp][] = [
  ['energy',/^energy\b|^calories\b/i],['addedSugar',/^(?:includes?\s+)?added sugars?\b/i],
  ['sugar',/^(?:total )?sugars?\b/i],['sodium',/^sodium\b/i],
  ['saturated',/^saturated fats?\b/i],['trans',/^trans\s*-?\s*fats?\b/i],
  ['fat',/^(?:total )?fats?\b/i],['carbs',/^(?:total )?carbohydrates?\b/i],['protein',/^protein\b/i],
];
export function parsePanel(text:string): Draft {
  const d=emptyPanel();
  d.source='photo';
  const bases = new Set(Array.from(text.matchAll(/\bper\s*(100\s*(?:ml|g)|serv(?:e|ing))\b/gi),
    m=>m[1].toLowerCase().replace(/\s/g,'').replace(/^serv.*$/,'serving')));
  if (bases.size===1) d.basis=[...bases][0] as Panel['basis'];
  const size=text.match(/\bserving size[ :]*(\d+(?:[.,]\d+)?)\s*(g|ml)\b/i);
  if (size && d.basis==='100'+size[2].toLowerCase()) d.serving=size[1];
  const seen=new Set<Key>();
  for (const row of text.split(/\r?\n/)) {
    const line=row.trim().replace(/\s+/g,' ');
    const hit=patterns.find(([,pattern])=>pattern.test(line));
    if (!hit) continue;
    const [key,pattern]=hit;
    if (seen.has(key)) {delete d.values[key];continue;}
    seen.add(key);
    const rest=line.replace(pattern,'').trim();
    const match=rest.match(/^(?:\(?\s*(kcal|mg|g)\s*\)?)?\s*[:|]?\s*(\d+(?:[.,]\d+)?)\s*(kcal|mg|g)?$/i);
    const unit=nutrients.find(n=>n[0]===key)![1];
    if (match && (match[1]||match[3]) && [match[1],match[3]].every(u=>!u||u.toLowerCase()===unit))
      d.values[key]=match[2];
  }
  return d;
}
