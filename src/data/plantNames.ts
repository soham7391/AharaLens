// Plant identity only. These links do not establish effects of a finished product.
const allium='https://fssai.gov.in/upload/uploadfiles/files/Draft_Regulation_on_Nutraceuticals_WTO_23_07_2015.pdf#page=35';
const seeds='https://www.denib.gov.tr/files/downloads/sirku_ekleri/2014-89-ek10-2.pdf#page=26';
const plants:[RegExp,string,string,string?,string?][]=[
  [/^(?:neem|nimba|azadirachta indica|नीम|निम्ब|कडुनिंब)$/i,'Azadirachta indica','https://www.dbtindia.gov.in/sites/default/files/IBSD_Antiviral_Compendium_0.pdf#page=86','Nimba','निम्ब'],
  [/^(?:onion|pyaz|palandu|प्याज|कांदा)(?: powder)?$/i,'Allium cepa',allium,'Palandu','पलाण्डु'],
  [/^(?:garlic|lahsun|lashuna|लहसुन|लसूण)(?: powder)?$/i,'Allium sativum',allium,'Lashuna','लशुन'],
  [/^(?:saffron|kesar|केसर)$/i,'Crocus sativus','https://www.siddha.jfn.ac.lk/wp-content/uploads/2020/06/Dictionary-of-Medicinal-Plants-64-Book-Manuscript-593-1-10-20190829.pdf#page=42','Kumkuma','कुङ्कुम'],
  [/^(?:besan|gram flour|chickpea flour|chickpeas?|बेसन)$/i,'Cicer arietinum','https://ayush.gov.in/resources/whatsnew/STGAyuveda_MetabolicDisorders.pdf#page=119','Chanaka','चणक'],
  [/^(?:roasted )?(?:peanuts?|groundnuts?|moongfali|मूंगफली|शेंगदाणे)$/i,'Arachis hypogaea',seeds],
  [/^(?:soya?|सोया)(?: ?beans?| milk| flour| oil| lecithin| protein)?$/i,'Glycine max',seeds],
  [/^(?:(?:roasted|instant|soluble|ground) )*(?:chicory|चिकोरी|चिकरी)(?: root)?(?: powder| extract)?$/i,'Cichorium intybus','https://powo.science.kew.org/taxon/urn%3Alsid%3Aipni.org%3Anames%3A194533-1/general-information'],
  [/^(?:natural |unsweetened )?cocoa(?: butter| solids?| powder| mass| liquor| nibs?)?$/i,'Theobroma cacao','https://powo.science.kew.org/taxon/320783-2'],
];
export function plantName(raw:string){
  const label=raw.trim().replace(/\s*\(?\d+(?:\.\d+)?\s*%\)?\s*\.?$/,'').trim().replace(/\s+/g,' ');
  const row=plants.find(([pattern])=>pattern.test(label));
  if(row)return {botanical:row[1],url:row[2],sanskrit:row[3],devanagari:row[4]};
}
