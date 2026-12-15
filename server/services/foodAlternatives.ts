import { foodIdeas, type FoodIdea } from '../../src/data/foodAlternatives.ts';
import type { IdentifiedIngredient, UserProfile } from '../../src/types/ayurveda.ts';
import { identifyIngredients } from './ingredientIdentificationService.ts';
import { doesTextConflictWithProfile, evaluateSafetyAlerts, isPediatricUser } from './safetyService.ts';

const options: Array<{id: FoodIdea; product: RegExp; entry: RegExp; recipe: string[]}> = [
  {id: 'snack', product: /\b(?:cookies?|biscuits?|rusk)\b|बिस्किट|बिस्कुट/i, entry: /\bwheat\b|atta|maida|गेहूँ|गहू/i, recipe: ['Whole wheat flour', 'Water']},
  {id: 'oats', product: /\boats\b|ओट्स/i, entry: /\boats\b|ओट्स/i, recipe: ['Rolled oats', 'Water', 'Cumin']},
  {id: 'infusion', product: /\b(?:tea|infusion|kadha)\b|चाय|काढ़ा|काढा|चहा/i, entry: /turmeric|ginger|cardamom|हल्दी|अदरक|इलायची/i, recipe: ['Green cardamom', 'Water']},
  {id: 'lassi', product: /\blassi\b|लस्सी/i, entry: /\b(?:curd|milk|dahi)\b|दूध|दही/i, recipe: ['Curd', 'Water', 'Cumin']},
  {id: 'cocoa', product: /\bchocolate\b|चॉकलेट/i, entry: /\bcocoa\b|कोको/i, recipe: ['Cocoa powder', 'Milk']},
  {id: 'cream', product: /\b(?:fresh|whipping|dairy) cream\b|फ्रेश क्रीम/i, entry: /\bmilk\b|दूध/i, recipe: ['Curd']},
  {id: 'milk', product: /\bmilk(?:\s*,?\s*\d+\s*ml)?$|दूध$/i, entry: /\bmilk\b|दूध/i, recipe: ['Milk', 'Green cardamom']},
];

export function chooseFoodIdea(name: string, items: IdentifiedIngredient[], profile: UserProfile): FoodIdea | undefined {
  if (isPediatricUser(profile) || /lactose[- ]free|infant|formula|dairy[- ]free|vegan|plant[- ]based/i.test(name)) return;
  const option = options.find(o => o.product.test(name.trim()) &&
    items.some(i => !i.isCrossContactStatement && i.category !== 'unrecognized' && o.entry.test(i.rawInput)));
  if (!option) return;
  if (option.id === 'oats' && profile.declaredAllergies.includes('gluten')) return;
  if (option.id === 'milk' && !items.some(i => !i.isCrossContactStatement && i.allergenFlags.includes('dairy'))) return;
  const recipe = identifyIngredients(option.recipe);
  const text = [...option.recipe, ...Object.values(foodIdeas[option.id])].join('\n');
  if (doesTextConflictWithProfile(text, profile) || evaluateSafetyAlerts(recipe, profile).length) return;
  if (option.id === 'cocoa' && profile.dietaryPreferences.includes('caffeine_free')) return;
  return option.id;
}
