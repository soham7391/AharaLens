// Only public catalogue terms may leave the app for a literature search.
export const paperTopics = [
  ['beetroot','चुकंदर','बीट'], ['garlic','लहसुन','लसूण'], ['oats','ओट्स','ओट्स'],
  ['chickpeas','चना','हरभरा'], ['fenugreek','मेथी','मेथी'], ['fennel','सौंफ','बडीशेप'],
  ['amla','आंवला','आवळा'], ['coriander','धनिया','कोथिंबीर'], ['honey','शहद','मध'],
  ['ashwagandha','अश्वगंधा','अश्वगंधा'], ['ghee','घी','तूप'], ['flaxseed','अलसी','जवस'],
  ['ginger','अदरक','आलं'], ['almond','बादाम','बदाम'], ['sesame','तिल','तीळ'],
  ['cumin','जीरा','जिरे'], ['turmeric','हल्दी','हळद'], ['green cardamom','हरी इलायची','हिरवी वेलची'],
  ['cinnamon','दालचीनी','दालचिनी'], ['black pepper','काली मिर्च','काळी मिरी'], ['tulsi','तुलसी','तुळस'],
] as const;
export type PaperTopic = typeof paperTopics[number][0];
export type Paper = {pmid:string; title:string; journal:string; year:string; type:'trial'|'review'};
export function isPaperTopic(value: unknown): value is PaperTopic {
  return paperTopics.some(([term]) => term === value);
}
export function suggestedTopic(text:string) {
  const words = ' ' + text.toLowerCase().replace(/[^\p{L}\p{M}]+/gu,' ') + ' ';
  const found = paperTopics.filter(names=>names.some(name=>words.includes(' '+name+' ')));
  return found.length === 1 ? found[0][0] : undefined;
}
