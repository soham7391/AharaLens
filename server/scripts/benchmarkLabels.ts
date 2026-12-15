import assert from 'node:assert/strict';
import { identifyIngredients } from '../services/ingredientIdentificationService.ts';
import { SAMPLE_PRODUCT_PRESETS } from '../data/sampleProducts.ts';

// Manually grouped ingredient entries from the manufacturer's listings, 14 Dec 2026.
// Parenthetical sublists count as one entry. The first three were used during development.
const labels = [
  {
    source: 'https://shop.amul.com/en/product/amul-high-protein-milk-250-ml-or-pack-of-32',
    ingredients: ["Water", "milk solids", "enzyme (beta-galactosidase)", "artificial flavouring substances (vanilla)"],
  },
  {
    source: 'https://shop.amul.com/en/product/amul-fresh-cream-1-l-or-pack-of-12',
    ingredients: ["Milk fat", "Water", "Milk solids"],
  },
  {
    source: 'https://shop.amul.com/en/product/amul-55percent-dark-chocolate-150-g-or-pack-of-2',
    ingredients: ["Cocoa solids", "Sugar", "Cocoa butter", "Emulsifiers (322, 476)", "Artificial Flavouring substances (Cocoa, Vanilla)"],
  },
  {
    source: 'https://shop.amul.com/en/product/amul-panchamrit-single-serve-prasadam-10-ml-or-pack-of-40',
    ingredients: ["Cow Milk", "Dahi", "Milk Solids", "Sugar", "Honey", "Stabilizer(440)"],
  },
  {
    source: 'https://shop.amul.com/en/product/amul-malai-peda-200-g-or-pack-of-2',
    ingredients: ["Milk solids", "sugar", "cardamom", "preservatives (202,210)"],
  },
  {
    source: 'https://shop.amul.com/en/product/amul-kesar-peda-200-g-or-pack-of-2',
    ingredients: ["Milk solids", "sugar", "kesar", "preservatives"],
  },
  {
    source: 'https://shop.amul.com/en/product/amul-kesar-basundi-1-l',
    ingredients: ["Milk solids", "sugar", "saffron", "cardamom and permitted stabilizer (E407)"],
  },
  {
    source: 'https://shop.amul.com/en/product/amul-butter-khakhra-plain-200-g-or-pack-of-4',
    ingredients: ["Wheat flour (atta)", "table butter (16.2%)", "iodized salt"],
  },
  {
    source: 'https://shop.amul.com/en/product/amul-pure-ghee-1-l',
    ingredients: ["Dairy Fat"],
  },
  {
    source: 'https://shop.amul.com/en/product/amul-motichoor-laddoo-200-g-or-pack-of-2',
    ingredients: ["Besan", "ghee", "sugar syrup", "cashew(2%)", "pistachio(2%)", "colour(110)"],
  },
  {
    source: 'https://shop.amul.com/en/product/amul-high-protein-cubes-190-g-or-pack-of-5',
    ingredients: ["Milk solids", "iodidized salt", "acidity regulator (575)", "nature identical flavouring substance (cheese)"],
  },
  {
    source: 'https://shop.amul.com/en/product/amul-rosogolla-1-kg-or-pack-of-2',
    ingredients: ["Sugar syrup (sugar, water)", "Chhana", "Rose Water"],
  },
  {
    source: 'https://shop.amul.com/en/product/amul-high-protein-buttermilk-200-ml-or-pack-of-30',
    ingredients: ["Milk Solids", "Water", "Iodized Salt", "Stabilizers (440, 418)", "Active Culture"],
  },
  {
    source: 'https://shop.amul.com/en/product/amul-milk-chocolate-150-g-or-pack-of-2',
    ingredients: ["Sugar", "milk solids", "cocoa butter", "Cocoa solids", "emulsifiers (322,476)", "artificial flavouring substances (vanilla, cocoa)"],
  },
  {
    source: 'https://shop.amul.com/en/product/amul-mango-lassi-1-l',
    ingredients: ["Milk solids", "water", "sugar", "mango compound(2%)", "stabilizer(440)", "nature identical and artificial flavoring substances(mango)", "active culture", "natural colours (160b)"],
  },
  {
    source: 'https://shop.amul.com/en/product/amul-high-protein-rose-lassi-200-ml-or-pack-of-30',
    ingredients: ["Milk solids", "water", "sweetener (965, 960)", "stabilizers [440, 418, 331(iii)]", "acidity regulator (330)", "enzyme (beta galactosidase)", "artificial flavouring substances (rose)", "active culture"],
  },
  {
    source: 'https://shop.amul.com/en/product/amul-lactose-free-milk-250-ml-or-pack-of-32',
    ingredients: ["Toned Milk", "Enzyme (Beta Galactosidase)"],
  },
  {
    source: 'https://shop.amul.com/en/product/amul-high-protein-plain-lassi-200-ml-or-pack-of-30',
    ingredients: ["Milk solids", "water", "sweetener (965, 960)", "stabilizers [440, 418, 331(iii)]", "acidity regulator (330)", "enzyme (beta galactosidase)", "active culture"],
  },
  {
    source: 'https://shop.amul.com/en/product/amul-butter-cookies-300-g-or-pack-of-2',
    ingredients: ["Refined wheat flour (maida)", "butter (25%)", "sugar", "milk solids", "liquid glucose", "raising agents [500(ii), 503(ii)]", "emulsifiers [481(i)]", "artificial flavouring substances (vanilla)"],
  },
  {
    source: 'https://shop.amul.com/en/product/amul-mithai-mate-400-g-or-pack-of-2',
    ingredients: ["Milk solids", "Sugar"],
  },
  {
    source: 'https://shop.amul.com/en/product/amul-whole-milk-powder-pouch-500-g',
    ingredients: ["Milk Solids"],
  },
  {
    source: 'https://shop.amul.com/en/product/amul-kool-thandai-180-ml-or-pack-of-30',
    ingredients: ["Toned milk", "sugar", "milk solids", "artificial flavouring substances (thandai)", "colours (102, 133)"],
  },
  {
    source: 'https://shop.amul.com/en/product/amul-peanut-butter-creamy-900-g',
    ingredients: ["Roasted Peanut (91%)", "Sugar (5%)", "Edible Vegetable Oil (Groundnut oil)", "Iodized Salt", "Stabilizer (471)"],
  },
  {
    source: 'https://shop.amul.com/en/product/amul-chocolate-hazelnut-spread-300-g-or-pack-of-2',
    ingredients: ["Sugar", "Hazelnut Paste (13%)", "Butter Oil", "Milk Solids", "Cocoa powder", "Emulsifier (322)"],
  },
  {
    source: 'https://shop.amul.com/en/product/amul-whipping-cream-250-ml-or-pack-of-3',
    ingredients: ["Milk fat", "water", "milk solids", "emulsifiers (460, 464, 466, 471, 472b, 472e)"],
  },
  {
    source: 'https://shop.amul.com/en/product/amul-chocolate-syrup-650-g',
    ingredients: ["Invert sugar syrup", "water", "cocoa solids", "colour (150d)", "cocoa butter", "acidity regulator (330)", "iodised salt", "artificial flavouring substances (cocoa, vanilla)", "preservative (202)", "stabilizer (415)"],
  },
  {
    source: 'https://shop.amul.com/en/product/amul-chocolate-whey-protein-34-g-or-pack-of-30-sachets',
    ingredients: ["Whey protein concentrate", "cocoa powder (3%)", "artificial flavouring substances (chocolate, vanilla)", "artificial sweetener (955)", "enzyme (beta-galactosidase)"],
  },
  {
    source: 'https://shop.amul.com/en/product/amul-whey-protein-32-g-or-pack-of-60-sachets',
    ingredients: ["Whey protein concentrate", "Beta-galactosidase"],
  },
  {
    source: 'https://shop.amul.com/en/product/amul-high-protein-paneer-400-g-or-pack-of-24',
    ingredients: ["Paneer cubes (milk solids, citric acid)", "brine [water, iodized salt, preservative (234)]"],
  },
  {
    source: 'https://shop.amul.com/en/product/amul-velvett-chocolate-drink-180-ml-or-pack-of-8',
    ingredients: ["Milk solids", "sugar", "milk chocolate (6%) [milk solids, sugar, cocoa butter, cocoa solids, emulsifiers (322, 476)]", "water", "cocoa solids", "stabilizer (407)"],
  },
];

function measure(name: string, lists: {source: string; ingredients: string[]}[]) {
  let total = 0;
  let recognized = 0;
  for (const { source, ingredients } of lists) {
    const results = identifyIngredients(ingredients);
    const missed = results.filter(i => i.category === 'unrecognized');
    total += ingredients.length;
    recognized += results.length - missed.length;
    console.log(source.split('/').pop(), results.length - missed.length, '/', results.length,
      missed.map(i => i.rawInput).join(' | '));
  }
  console.log(name, recognized, '/', total);
  return {recognized, total};
}

assert.equal(new Set(labels.map(l => l.source)).size, 30);
assert.deepEqual(measure('Original three', labels.slice(0, 3)), {recognized: 12, total: 12});
measure('Additional 27', labels.slice(3));
measure('Built-in samples', SAMPLE_PRODUCT_PRESETS.map(p => ({source: p.id, ingredients: p.ingredients})));
console.log('Category coverage only. A match can cover part of a compound entry. No OCR or accuracy score.');
