import {isPaperTopic, type Paper, type PaperTopic} from '../../src/assistant/papers.ts';

async function ncbi(method:'esearch'|'esummary', params:Record<string,string>) {
  const url = new URL('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/'+method+'.fcgi');
  url.search = new URLSearchParams({db:'pubmed',retmode:'json',tool:'aharalens',...params}).toString();
  if (process.env.NCBI_TOOL_EMAIL) url.searchParams.set('email',process.env.NCBI_TOOL_EMAIL);
  const res = await fetch(url,{signal:AbortSignal.timeout(7000),redirect:'error'});
  if (!res.ok) throw Error('PubMed unavailable');
  return res.json();
}

export async function retrievePapers(topic:PaperTopic, request=ncbi): Promise<Paper[]> {
  if (!isPaperTopic(topic)) throw Error('Unsupported topic');
  const term = '"' + topic + '"[Title] AND hasabstract AND ("Randomized Controlled Trial"[pt] OR "Systematic Review"[pt] OR "Meta-Analysis"[pt]) NOT ("Retracted Publication"[pt] OR "Retraction of Publication"[pt] OR "Expression of Concern"[pt])';
  const search = await request('esearch',{term,retmax:'10',sort:'pub date'});
  if (search?.esearchresult?.error || search?.esearchresult?.errorlist?.fieldsnotfound?.length) throw Error('Invalid query');
  const ids:unknown = search?.esearchresult?.idlist;
  if (!Array.isArray(ids) || !ids.every(id=>typeof id==='string' && /^[1-9]\d{0,8}$/.test(id))) throw Error('Invalid search');
  if (!ids.length) {
    if (String(search.esearchresult.count) !== '0') throw Error('Missing results');
    return [];
  }
  const summary = await request('esummary',{id:ids.join(',')});
  if (!summary?.result?.uids?.length) throw Error('Invalid summaries');
  const papers: Paper[] = [];
  for (const pmid of new Set<string>(ids)) {
    const item = summary.result[pmid];
    if (item?.uid !== pmid || typeof item.title !== 'string' || !Array.isArray(item.pubtype)) continue;
    const types = item.pubtype.join(' ');
    if (/retract|expression of concern|withdrawn/i.test(types+' '+item.title+JSON.stringify(item.commentscorrections ?? []))) continue;
    const type = /systematic review|meta-analysis/i.test(types) ? 'review' : /randomized controlled trial/i.test(types) ? 'trial' : null;
    const title = item.title.replace(/<[^>]*>/g,'').trim();
    const year = String(item.pubdate).match(/^\d{4}/)?.[0];
    if (!type || !year || !new RegExp('\\b'+topic+'s?\\b','i').test(title)) continue;
    papers.push({pmid,title,journal:String(item.source || ''),year,type});
    if (papers.length === 3) break;
  }
  return papers.sort((a,b)=>Number(b.year)-Number(a.year));
}

// Serialise upstream traffic and coalesce simultaneous searches for the same ingredient.
const cache = new Map<PaperTopic,{until:number;data:Promise<Paper[]>}>();
let next = 0;
export async function pubmedRequest(method:'esearch'|'efetch'|'esummary',params:Record<string,string>) {
  const start=Math.max(Date.now(),next);
  if(start-Date.now()>3000) throw Error('PubMed busy');
  next=start+400;
  await new Promise(resolve=>setTimeout(resolve,start-Date.now()));
  if(method!=='efetch') return ncbi(method,params);
  const query=new URLSearchParams({db:'pubmed',tool:'aharalens',retmode:'xml',...params});
  if(process.env.NCBI_TOOL_EMAIL) query.set('email',process.env.NCBI_TOOL_EMAIL);
  const response=await fetch('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?'+query,{signal:AbortSignal.timeout(7000),redirect:'error'});
  if(!response.ok) throw Error('PubMed unavailable');
  return response.text();
}

export function searchPapers(topic:PaperTopic) {
  const now = Date.now();
  const cached = cache.get(topic);
  if (cached && cached.until>now) return cached.data;
  const data = retrievePapers(topic,pubmedRequest).catch(error=>{cache.delete(topic);throw error;});
  cache.set(topic,{until:now+3600000,data});
  return data;
}
