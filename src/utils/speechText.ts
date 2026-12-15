// Apply only at the speech boundary. Preserve decimals, INS codes, sentence
// punctuation and Devanagari danda (including the double danda).
export function speechText(text: string): string {
  return text
    .replace(/[·•‧∙●◦▪▫◆◇★☆✦✧➜→↗|│]+/gu, ' ')
    .replace(/(?:^|\s)(?:—|–|[-=*]{2,})(?=\s|$)/gu, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/ +([.,!?;:।॥])/gu, '$1')
    .trim();
}
