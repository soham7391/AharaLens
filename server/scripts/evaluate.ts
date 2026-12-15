import 'dotenv/config';
import assert from 'node:assert/strict';
import { SAMPLE_PRODUCT_PRESETS } from '../data/sampleProducts.ts';
import { getAyurParamConfigStatus, runAyurParamBatch } from '../services/ayurParamAdapter.ts';
import { getCorpusVerificationStatus, retrieveClassicalDravya } from '../services/classicalTextService.ts';
import { identifyIngredients } from '../services/ingredientIdentificationService.ts';
import { attachLabelLines } from '../services/labelLines.ts';
import { evaluateSafetyAlerts } from '../services/safetyService.ts';
import { verifyIngredientInsight } from '../services/verificationService.ts';
import { createNeutralGuestProfile } from '../storage/store.ts';

// No external inference unless explicitly requested. Only synthetic inputs leave this process.
const live = process.argv.includes('--live');
if (!live) process.env.AYURPARAM_MODE = 'demo';
const status = getAyurParamConfigStatus();
console.log('Model mode:', status.mode, '| Corpus:', getCorpusVerificationStatus());
if (live && status.mode !== 'live') {
  console.error('Live evaluation blocked. Set AYURPARAM_MODE=live and AYURPARAM_API_URL on the server.');
  process.exit(1);
}

const guest = createNeutralGuestProfile();
const packet = SAMPLE_PRODUCT_PRESETS.find(p => p.id === 'sample_cardamom_biscuits')!;
const ingredients = identifyIngredients(packet.ingredients);
for (const declaredAllergies of [[], ['dairy'], ['gluten']]) {
  const alerts = evaluateSafetyAlerts(ingredients, { ...guest, declaredAllergies });
  const direct = attachLabelLines(alerts, packet.backIngredientText).filter(a => a.severity === 'allergy');
  console.log('Biscuit sample | profile:', declaredAllergies[0] ?? 'neutral', '| matches:', direct.map(a => a.matchedIngredient));
  assert.equal(direct.length, declaredAllergies.length);
  assert.ok(direct.every(a => a.labelLine === packet.backIngredientText));
}

const inputs = identifyIngredients(['Turmeric', 'Fresh Ginger', 'Mystery Polymer X-10']).map(ingredient => ({
  ingredient, classicalRecord: retrieveClassicalDravya(ingredient.canonicalId),
}));
assert.deepEqual(inputs.map(i => Boolean(i.classicalRecord)), [true, true, false]);
for (const language of ['en', 'hi'] as const) {
  const start = performance.now();
  const outputs = await runAyurParamBatch(inputs, language);
  const elapsed = Math.round(performance.now() - start);
  const rows = inputs.map(({ ingredient, classicalRecord }, index) => {
    const output = outputs[index];
    const skipped = live && !classicalRecord && process.env.AYURPARAM_API_FORMAT === 'llama-completion';
    assert.equal(output.inferenceMode, skipped ? 'no-retrieved-record' : live ? 'live-ayurparam' : 'demo-ayurparam-adapter');
    const insight = verifyIngredientInsight(ingredient, classicalRecord, output, guest);
    if (!classicalRecord) {
      assert.equal(insight.propertiesSupported, null);
      assert.equal(insight.verifiedClaims.length, 0);
    }
    return {
      input: ingredient.rawInput, mode: output.inferenceMode, selection: output.candidateClaims[0]?.claimType ?? 'none', references: insight.citations.length,
      candidates: output.candidateClaims.length, visible: insight.verifiedClaims.length,
      withheld: insight.withheldClaimsCount,
    };
  });
  console.log(language, '| batch duration (ms):', elapsed);
  console.table(rows);
  if (live) assert.ok(rows.slice(0, 2).some(r => r.candidates > 0), 'No model candidate claims for known inputs');
}
console.log('Fixture checks passed. These checks do not establish clinical accuracy or authenticate model weights.');
