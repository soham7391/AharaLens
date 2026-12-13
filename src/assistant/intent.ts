export const actions = [
  'summary','warnings','label','history','compare','profile','allergies','diet','prakriti',
  'ingredient','research','traditional','origin','concept','recipe','additives','season','screen',
  'medical','clarify','general','cooking','decline',
] as const;

export type Plan = {action: typeof actions[number]; subject: string; answer?: string; study?:{food:string,pmid:string}; web?: {sources:{name:string,url:string}[], suggestions:string}; ingredients?: string[]};
export function validatePlan(value: unknown): Plan {
  if (!value || typeof value !== 'object') throw Error('Invalid intent');
  const {action,subject} = value as Plan;
  if (!actions.includes(action) || typeof subject !== 'string' ||
      !/^[\p{L}\p{M}0-9 -]{0,64}$/u.test(subject)) throw Error('Invalid intent');
  if (action === 'general' || action === 'cooking') {
    const {answer} = value as Plan;
    if (typeof answer !== 'string' || !answer.trim() || answer.length > 2200 ||
        /https?:|www\.|\bPMID\b|<script|\b(?:guaranteed safe|safe to (?:eat|consume)|allergen.free)\b/i.test(answer)) throw Error('Invalid response');
    const {ingredients} = value as Plan;
    if (ingredients !== undefined && (!Array.isArray(ingredients) || ingredients.length>24 ||
        ingredients.some(i=>typeof i!=='string'|| !/^[a-zA-Z][a-zA-Z ()-]{0,45}$/.test(i)))) throw Error('Invalid ingredients');
    return {action,subject:'',answer:answer.trim(),ingredients:action==='cooking' ? ingredients : undefined};
  }
  return {action,subject:subject.trim().toLowerCase()};
}
