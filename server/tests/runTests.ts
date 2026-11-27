import assert from 'node:assert/strict';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import {
  AyurParamServiceError,
  clearAyurParamCache,
  getAyurParamConfigStatus,
  runAyurParamBatch,
  runAyurParamInference,
} from '../services/ayurParamAdapter.ts';
import {
  getCorpusVerificationStatus,
  retrieveClassicalDravya,
} from '../services/classicalTextService.ts';
import {
  identifyIngredient,
  identifyIngredients,
} from '../services/ingredientIdentificationService.ts';
import { buildPersonalizedSuggestions } from '../services/personalizationService.ts';
import {
  buildLimitationsAndUncertainty,
  enforceSuggestionSafetyFilter,
  evaluateSafetyAlerts,
  filterSeasonalTipsForProfile,
} from '../services/safetyService.ts';
import { semanticVerifier } from '../services/semanticVerifierInterface.ts';
import { verifyIngredientInsight } from '../services/verificationService.ts';
import { getSeasonalWeatherContext } from '../services/weatherService.ts';
import type {
  ClassicalCitation,
  UserProfile,
  WellnessSuggestion,
} from '../../src/types/ayurveda.ts';
import { CLASSICAL_DRAVYA_CORPUS } from '../data/classicalCorpus.ts';

function makeProfile(overrides: Partial<UserProfile> = {}): UserProfile {
  return {
    declaredAllergies: [],
    customAllergies: [],
    dietaryPreferences: [],
    ageBand: '31_45',
    cityRegion: 'Mumbai, Maharashtra, India',
    previouslyAssessedPrakriti: 'unknown',
    updatedAt: new Date().toISOString(),
    ...overrides,
  };
}

let passed = 0;
async function test(name: string, fn: () => void | Promise<void>): Promise<void> {
  try {
    await fn();
    passed += 1;
    console.log(`PASS  ${name}`);
  } catch (err) {
    console.error(`FAIL  ${name}`);
    console.error(err);
    process.exitCode = 1;
  }
}

async function main() {
  console.log('Running AharaLens safety, verification, and adapter test suite...\n');

  // ---------------------------------------------------------------------------
  // 1. INGREDIENT AND ALLERGEN IDENTIFICATION TESTS
  // ---------------------------------------------------------------------------
  await test('1.1 Soy Milk: detects soy, does NOT infer dairy, plant-based flags', () => {
    const res = identifyIngredient('Soy Milk');
    assert.ok(res.allergenFlags.includes('soy'), 'Expected soy allergen flag');
    assert.ok(!res.allergenFlags.includes('dairy'), 'Must NOT flag dairy on Soy Milk');
    assert.equal(res.dietaryFlags.vegan, 'yes');
    assert.equal(res.dietaryFlags.vegetarian, 'yes');
  });

  await test('1.2 Peanut Butter: detects peanuts, does NOT infer dairy from "butter"', () => {
    const res = identifyIngredient('Peanut Butter');
    assert.ok(res.allergenFlags.includes('peanuts'), 'Expected peanuts allergen flag');
    assert.ok(!res.allergenFlags.includes('dairy'), 'Must NOT flag dairy on Peanut Butter');
    assert.equal(res.dietaryFlags.vegan, 'yes');
    assert.equal(res.dietaryFlags.vegetarian, 'yes');
  });

  await test('1.3 Wheat and Soy Flour: multi-match detects BOTH gluten and soy', () => {
    const res = identifyIngredient('Wheat and Soy Flour');
    assert.ok(res.allergenFlags.includes('gluten'), 'Expected gluten allergen flag');
    assert.ok(res.allergenFlags.includes('soy'), 'Expected soy allergen flag');
    assert.ok(
      res.matchedComponents.length >= 2,
      `Expected >=2 matched components, got ${res.matchedComponents.length}`
    );
  });

  await test('1.4 Milk Powder: detects dairy, vegan=no, vegetarian=yes', () => {
    const res = identifyIngredient('Milk Powder');
    assert.ok(res.allergenFlags.includes('dairy'), 'Expected dairy allergen flag');
    assert.equal(res.dietaryFlags.vegan, 'no');
    assert.equal(res.dietaryFlags.vegetarian, 'yes');
  });

  await test('1.5 Barley Malt: detects gluten', () => {
    const res = identifyIngredient('Barley Malt');
    assert.ok(res.allergenFlags.includes('gluten'), 'Expected gluten allergen flag');
  });

  await test('1.6 Unknown additives: explicit UNKNOWN dietary flags, never defaults to yes', () => {
    const genericAdditive = identifyIngredient('Proprietary Emulsifier Z-994');
    assert.equal(genericAdditive.category, 'modern_additive');
    assert.equal(genericAdditive.dietaryFlags.vegan, 'unknown');
    assert.equal(genericAdditive.dietaryFlags.vegetarian, 'unknown');
    assert.equal(genericAdditive.dietaryFlags.jainFriendly, 'unknown');

    const unknownToken = identifyIngredient('Unlisted Compound QXZ-994');
    assert.equal(unknownToken.category, 'unrecognized');
    assert.equal(unknownToken.dietaryFlags.vegan, 'unknown');
    assert.equal(unknownToken.dietaryFlags.vegetarian, 'unknown');
    assert.equal(unknownToken.dietaryFlags.jainFriendly, 'unknown');
  });

  await test('1.7 May contain traces of peanuts: parsed separately as cross-contact notice', () => {
    const res = identifyIngredient('May contain traces of peanuts');
    assert.equal(res.isCrossContactStatement, true);
    assert.equal(res.category, 'cross_contact_notice');
    assert.ok(res.crossContactAllergens.includes('peanuts'));
    assert.equal(res.allergenFlags.length, 0);
  });

  await test('1.8 Additional configurable allergens: egg, fish, shellfish, paneer, INS/E sulfites', () => {
    const egg = identifyIngredient('Egg Albumin Powder');
    assert.ok(egg.allergenFlags.includes('egg'));
    assert.equal(egg.dietaryFlags.vegetarian, 'no');
    assert.equal(egg.dietaryFlags.vegan, 'no');

    const fish = identifyIngredient('Fish Oil');
    assert.ok(fish.allergenFlags.includes('fish'));
    assert.equal(fish.dietaryFlags.vegetarian, 'no');

    const shellfish = identifyIngredient('Shrimp Extract');
    assert.ok(shellfish.allergenFlags.includes('shellfish'));
    assert.equal(shellfish.dietaryFlags.vegetarian, 'no');

    const paneer = identifyIngredient('Paneer');
    assert.ok(paneer.allergenFlags.includes('dairy'));
    assert.equal(paneer.dietaryFlags.vegan, 'no');

    const sulfite = identifyIngredient('Potassium Metabisulphite (INS 224)');
    assert.ok(sulfite.allergenFlags.includes('sulfites'));

    const e220 = identifyIngredient('Preservative E220');
    assert.ok(e220.allergenFlags.includes('sulfites'));
  });

  // ---------------------------------------------------------------------------
  // 2. MEDICAL SAFETY BYPASS & PEDIATRIC HANDLING TESTS
  // ---------------------------------------------------------------------------
  await test('2.1 Sesame allergy: sesame is never recommended in weather or wellness suggestions', async () => {
    const sesameProfile = makeProfile({ declaredAllergies: ['sesame'] });

    // Month 12 (December -> Hemanta Ritu) normally includes sesame (Tila) tip
    const seasonal = await getSeasonalWeatherContext('Mumbai, Maharashtra, India', sesameProfile, 12);
    const joinedTips = [
      ...seasonal.seasonalConsiderations,
      ...seasonal.seasonalConsiderationsHi,
    ]
      .join(' ')
      .toLowerCase();
    assert.ok(!joinedTips.includes('sesame') && !joinedTips.includes('tila'), 'Sesame tip must be stripped');

    const unsafeCandidates: WellnessSuggestion[] = [
      {
        title: 'Warm sesame seed garnish',
        titleHi: 'तिल का सेवन',
        detail: 'Add roasted sesame seeds in winter.',
        detailHi: 'सर्दियों में भुने तिल लें।',
        basis: 'Test',
      },
      {
        title: 'Stay hydrated with warm water',
        titleHi: 'गुनगुना पानी लें',
        detail: 'Sip plain warm water after meals.',
        detailHi: 'भोजन के बाद गुनगुना पानी पिएँ।',
        basis: 'Test',
      },
    ];

    const filtered = enforceSuggestionSafetyFilter(unsafeCandidates, sesameProfile);
    assert.equal(filtered.length, 1);
    assert.equal(filtered[0].title, 'Stay hydrated with warm water');
  });

  await test('2.2 Gluten allergy: whole grains / wheat / barley never suggested', async () => {
    const glutenProfile = makeProfile({ declaredAllergies: ['gluten'] });

    // Month 12 (Hemanta Ritu) normally suggests whole grains
    const seasonal = await getSeasonalWeatherContext('Mumbai, Maharashtra, India', glutenProfile, 12);
    const joinedTips = seasonal.seasonalConsiderations.join(' ').toLowerCase();
    assert.ok(!joinedTips.includes('whole grain'), 'Whole grain tip must be blocked for gluten allergy');

    const filtered = enforceSuggestionSafetyFilter(
      [
        {
          title: 'Eat warm whole grains',
          titleHi: 'साबुत अनाज',
          detail: 'Include wheat or barley porridge.',
          detailHi: 'गेहूँ या जौ दलिया लें।',
          basis: 'Test',
        },
      ],
      glutenProfile
    );
    assert.equal(filtered.length, 0);
  });

  await test('2.3 Unknown ingredient classifications generate explicit uncertainty alerts', () => {
    const profile = makeProfile({ dietaryPreferences: ['vegan'] });
    const identified = identifyIngredients(['Mystery Polymer X-10']);
    const alerts = evaluateSafetyAlerts(identified, profile);
    assert.ok(
      alerts.some((a) => a.id.startsWith('unknown_ingredient_')),
      'Expected unknown ingredient uncertainty caution alert'
    );
  });

  await test('2.4 Cross-contact notice triggers cross_contact alert for matching allergy', () => {
    const profile = makeProfile({ declaredAllergies: ['peanuts'] });
    const identified = identifyIngredients(['May contain traces of peanuts']);
    const alerts = evaluateSafetyAlerts(identified, profile);
    assert.ok(
      alerts.some((a) => a.severity === 'cross_contact'),
      'Expected cross_contact severity alert'
    );
  });

  await test('2.5 Weather suggestions cannot bypass user dietary/allergy restrictions', () => {
    const veganHoneyProfile = makeProfile({ dietaryPreferences: ['vegan'] });
    const filtered = filterSeasonalTipsForProfile(
      ['Consider light honey and ghee in moderation.', 'Prefer freshly cooked seasonal vegetables.'],
      ['सीमित मात्रा में शहद और घी लें।', 'ताज़ी मौसमी सब्ज़ियाँ चुनें।'],
      veganHoneyProfile
    );
    assert.equal(filtered.en.length, 1);
    assert.ok(filtered.en[0].includes('vegetables'));
  });

  await test('2.6 Pediatric safety handling: under_18 receives NO personalized food or wellness suggestions', async () => {
    const minorProfile = makeProfile({ ageBand: 'under_18' });
    const seasonal = await getSeasonalWeatherContext('Mumbai, Maharashtra, India', minorProfile, 12);
    assert.equal(seasonal.seasonalConsiderations.length, 0);
    assert.equal(seasonal.seasonalConsiderationsHi.length, 0);

    const suggestions = buildPersonalizedSuggestions([], seasonal, minorProfile);
    assert.equal(suggestions.length, 0, 'Under-18 users must receive 0 personalized suggestions');

    const alerts = evaluateSafetyAlerts(identifyIngredients(['Turmeric']), minorProfile);
    assert.ok(alerts.some((a) => a.id === 'pediatric_safety_restriction'));

    const limits = buildLimitationsAndUncertainty('demo', 'demo-unverified', 'unavailable', [], 'manual_entry', true);
    assert.ok(limits.en.some((line) => line.toLowerCase().includes('under 18')));
  });

  // ---------------------------------------------------------------------------
  // 3. UNVERIFIED AYURPARAM OUTPUTS & DETERMINISTIC VERIFICATION TESTS
  // ---------------------------------------------------------------------------
  await test('3.1 Unsupported AyurParam claims (missing evidenceIds) are withheld', () => {
    const [ing] = identifyIngredients(['Turmeric']);
    const record = retrieveClassicalDravya(ing.canonicalId);
    const profile = makeProfile();

    const insight = verifyIngredientInsight(
      ing,
      record,
      {
        inferenceMode: 'live-ayurparam',
        modelId: 'bharatgenai/AyurParam-2.9B',
        candidateProperties: record!.properties,
        candidateClaims: [
          {
            claimText: 'Turmeric balances everything without citations.',
            evidenceIds: [],
            ingredientId: 'haridra',
            claimType: 'classical_summary',
          },
        ],
      },
      profile
    );

    assert.equal(insight.verifiedClaims.length, 0, 'Claim without evidenceIds must NOT pass');
    assert.equal(insight.withheldClaimsCount, 1);
    assert.ok(insight.uncertaintyMessage, 'Expected uncertainty message when claims are withheld');
  });

  await test('3.2 Missing or invalid source IDs and medical/allergy-conflicting claims are rejected', () => {
    const [ing] = identifyIngredients(['Turmeric']);
    const record = retrieveClassicalDravya(ing.canonicalId);
    const sesameProfile = makeProfile({ declaredAllergies: ['sesame'] });
    const validId = record!.citations[0].evidenceId;

    const insight = verifyIngredientInsight(
      ing,
      record,
      {
        inferenceMode: 'live-ayurparam',
        modelId: 'bharatgenai/AyurParam-2.9B',
        candidateProperties: record!.properties,
        candidateClaims: [
          {
            claimText: 'Claim citing fake ID',
            evidenceIds: ['nonexistent_evidence_999'],
            ingredientId: 'haridra',
            claimType: 'classical_summary',
          },
          {
            claimText: 'Claim citing wrong ingredient ID',
            evidenceIds: ['demo_cs_s27_shunthi'],
            ingredientId: 'haridra',
            claimType: 'classical_summary',
          },
          {
            claimText: 'Turmeric cures diabetes and hypertension.',
            evidenceIds: [validId],
            ingredientId: 'haridra',
            claimType: 'classical_summary',
          },
          {
            claimText: 'Take turmeric with sesame oil daily.',
            evidenceIds: [validId],
            ingredientId: 'haridra',
            claimType: 'culinary_context',
          },
        ],
      },
      sesameProfile
    );

    assert.equal(insight.verifiedClaims.length, 0);
    assert.equal(insight.withheldClaimsCount, 4);
  });

  await test('3.3 Independent multilingual NLI semantic verifier explicitly reports unavailable', async () => {
    const status = semanticVerifier.getStatus();
    assert.equal(status.status, 'unavailable');
    const res = await semanticVerifier.verifyEntailment({
      claimText: 'Turmeric is Ushna Virya',
      premiseTexts: ['Haridra possesses Ushna Virya.'],
      language: 'en',
    });
    assert.equal(res.status, 'unavailable');
  });

  // ---------------------------------------------------------------------------
  // 4. CLASSICAL CORPUS ISOLATION & AUTHENTICITY TESTS
  // ---------------------------------------------------------------------------
  await test('4.1 Demo corpus status is strictly decoupled from AYURPARAM_API_URL and never verified', () => {
    const prevUrl = process.env.AYURPARAM_API_URL;
    process.env.AYURPARAM_API_URL = 'http://127.0.0.1:9999/v1/chat/completions';
    try {
      assert.equal(getCorpusVerificationStatus(), 'demo-unverified');
      const allCitations: ClassicalCitation[] = Object.values(CLASSICAL_DRAVYA_CORPUS).flatMap(
        (r) => r.citations
      );
      assert.ok(allCitations.length > 0);
      assert.ok(allCitations.every((c) => c.corpusTier === 'demo-unverified' && !c.expertValidated));

      const [ing] = identifyIngredients(['Turmeric']);
      const record = retrieveClassicalDravya(ing.canonicalId);
      const validId = record!.citations[0].evidenceId;
      const insight = verifyIngredientInsight(ing, record, {
        inferenceMode: 'live-ayurparam',
        modelId: 'bharatgenai/AyurParam-2.9B',
        candidateProperties: record!.properties,
        candidateClaims: [
          {
            claimText: 'Haridra is described in Bhavaprakasha Nighantu.',
            evidenceIds: [validId],
            ingredientId: 'haridra',
            claimType: 'classical_summary',
          },
        ],
      });

      assert.equal(insight.evidenceStatus, 'demo-unverified');
      assert.equal(insight.verifiedClaims[0].verificationStatus, 'demo-unverified');
    } finally {
      if (prevUrl === undefined) delete process.env.AYURPARAM_API_URL;
      else process.env.AYURPARAM_API_URL = prevUrl;
    }
  });

  // ---------------------------------------------------------------------------
  // 5. LIVE AYURPARAM ADAPTER: NO DEMO FALLBACK, RETRIES, CONCURRENCY & CACHE
  // ---------------------------------------------------------------------------
  await test('5.1 AYURPARAM_MODE=live without AYURPARAM_API_URL fails explicitly (no demo fallback)', async () => {
    const prevMode = process.env.AYURPARAM_MODE;
    const prevUrl = process.env.AYURPARAM_API_URL;
    process.env.AYURPARAM_MODE = 'live';
    delete process.env.AYURPARAM_API_URL;
    clearAyurParamCache();
    try {
      const status = getAyurParamConfigStatus();
      assert.equal(status.mode, 'misconfigured');
      const [ing] = identifyIngredients(['Turmeric']);
      const rec = retrieveClassicalDravya(ing.canonicalId);
      await assert.rejects(
        () => runAyurParamInference(ing, rec, 'en'),
        (err: unknown) =>
          err instanceof AyurParamServiceError && err.code === 'ENDPOINT_UNCONFIGURED'
      );
    } finally {
      if (prevMode === undefined) delete process.env.AYURPARAM_MODE;
      else process.env.AYURPARAM_MODE = prevMode;
      if (prevUrl === undefined) delete process.env.AYURPARAM_API_URL;
      else process.env.AYURPARAM_API_URL = prevUrl;
    }
  });

  await test('5.2 Unavailable / HTTP 500 live AyurParam server throws error after retries without demo fallback', async () => {
    let attempts = 0;
    const failingServer = http.createServer((_req, res) => {
      attempts += 1;
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Model overloaded' }));
    });
    await new Promise<void>((resolve) => failingServer.listen(0, '127.0.0.1', resolve));
    const addr = failingServer.address() as AddressInfo;

    const prevMode = process.env.AYURPARAM_MODE;
    const prevUrl = process.env.AYURPARAM_API_URL;
    const prevRetries = process.env.AYURPARAM_MAX_RETRIES;
    const prevDelay = process.env.AYURPARAM_RETRY_DELAY_MS;

    process.env.AYURPARAM_MODE = 'live';
    process.env.AYURPARAM_API_URL = `http://127.0.0.1:${addr.port}/v1/chat/completions`;
    process.env.AYURPARAM_MAX_RETRIES = '1';
    process.env.AYURPARAM_RETRY_DELAY_MS = '50';
    clearAyurParamCache();

    try {
      const [ing] = identifyIngredients(['Turmeric']);
      const rec = retrieveClassicalDravya(ing.canonicalId);
      await assert.rejects(
        () => runAyurParamInference(ing, rec, 'en'),
        (err: unknown) =>
          err instanceof AyurParamServiceError && err.code === 'INFERENCE_FAILED'
      );
      assert.equal(attempts, 2, 'Expected 1 initial attempt + 1 retry = 2 calls');
    } finally {
      failingServer.close();
      if (prevMode === undefined) delete process.env.AYURPARAM_MODE;
      else process.env.AYURPARAM_MODE = prevMode;
      if (prevUrl === undefined) delete process.env.AYURPARAM_API_URL;
      else process.env.AYURPARAM_API_URL = prevUrl;
      if (prevRetries === undefined) delete process.env.AYURPARAM_MAX_RETRIES;
      else process.env.AYURPARAM_MAX_RETRIES = prevRetries;
      if (prevDelay === undefined) delete process.env.AYURPARAM_RETRY_DELAY_MS;
      else process.env.AYURPARAM_RETRY_DELAY_MS = prevDelay;
    }
  });

  await test('5.3 Live mock server enforces bounded concurrency, TTL caching, and claim verification', async () => {
    let activeRequests = 0;
    let maxObservedConcurrency = 0;
    let totalCalls = 0;

    const mockLiveServer = http.createServer((req, res) => {
      activeRequests += 1;
      totalCalls += 1;
      if (activeRequests > maxObservedConcurrency) {
        maxObservedConcurrency = activeRequests;
      }

      let rawBody = '';
      req.on('data', (chunk) => {
        rawBody += chunk;
      });
      req.on('end', () => {
        setTimeout(() => {
          activeRequests -= 1;
          const parsed = JSON.parse(rawBody || '{}') as { messages?: Array<{ content?: string }> };
          const userPrompt = parsed.messages?.[1]?.content || '';
          const idMatch = userPrompt.match(/"evidenceId":"([^"]+)"/);
          const validId = idMatch?.[1] || 'demo_bpn_haridra';

          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(
            JSON.stringify({
              choices: [
                {
                  message: {
                    content: JSON.stringify({
                      claims: [
                        {
                          claimText: 'Grounded classical culinary summary.',
                          evidenceIds: [validId],
                          claimType: 'classical_summary',
                        },
                        {
                          claimText: 'Hallucinated unsupported claim.',
                          evidenceIds: ['fake_hallucinated_id'],
                          claimType: 'classical_summary',
                        },
                      ],
                    }),
                  },
                },
              ],
            })
          );
        }, 30);
      });
    });

    await new Promise<void>((resolve) => mockLiveServer.listen(0, '127.0.0.1', resolve));
    const addr = mockLiveServer.address() as AddressInfo;

    const prevMode = process.env.AYURPARAM_MODE;
    const prevUrl = process.env.AYURPARAM_API_URL;
    const prevConc = process.env.AYURPARAM_MAX_CONCURRENCY;
    const prevCache = process.env.AYURPARAM_CACHE_TTL_MS;

    process.env.AYURPARAM_MODE = 'live';
    process.env.AYURPARAM_API_URL = `http://127.0.0.1:${addr.port}/v1/chat/completions`;
    process.env.AYURPARAM_MAX_CONCURRENCY = '1';
    process.env.AYURPARAM_CACHE_TTL_MS = '60000';
    clearAyurParamCache();

    try {
      const items = identifyIngredients(['Turmeric', 'Cumin', 'Black Pepper']).map((ing) => ({
        ingredient: ing,
        classicalRecord: retrieveClassicalDravya(ing.canonicalId),
      }));

      const batch1 = await runAyurParamBatch(items, 'en');
      assert.equal(batch1.length, 3);
      assert.equal(maxObservedConcurrency, 1, 'Concurrency must respect AYURPARAM_MAX_CONCURRENCY=1');
      assert.equal(totalCalls, 3);

      // Verify response filtering drops hallucinated claim while retaining grounded claim
      const verified = verifyIngredientInsight(items[0].ingredient, items[0].classicalRecord, batch1[0]);
      assert.equal(verified.verifiedClaims.length, 1);
      assert.equal(verified.withheldClaimsCount, 1);
      assert.equal(verified.verifiedClaims[0].verificationStatus, 'demo-unverified');

      // Second identical batch must be served from cache without hitting HTTP server
      const batch2 = await runAyurParamBatch(items, 'en');
      assert.equal(batch2.length, 3);
      assert.equal(totalCalls, 3, 'TTL cache must prevent duplicate HTTP inference requests');
    } finally {
      mockLiveServer.close();
      clearAyurParamCache();
      if (prevMode === undefined) delete process.env.AYURPARAM_MODE;
      else process.env.AYURPARAM_MODE = prevMode;
      if (prevUrl === undefined) delete process.env.AYURPARAM_API_URL;
      else process.env.AYURPARAM_API_URL = prevUrl;
      if (prevConc === undefined) delete process.env.AYURPARAM_MAX_CONCURRENCY;
      else process.env.AYURPARAM_MAX_CONCURRENCY = prevConc;
      if (prevCache === undefined) delete process.env.AYURPARAM_CACHE_TTL_MS;
      else process.env.AYURPARAM_CACHE_TTL_MS = prevCache;
    }
  });

  // ---------------------------------------------------------------------------
  // 6. DEFAULT LOCATION & USER-SELECTED LOCATION WEATHER RESOLUTION TESTS
  // ---------------------------------------------------------------------------
  await test('6.1 Empty location defaults to Mumbai, Maharashtra, India and fetches live weather without hardcoded values', async () => {
    const seasonal = await getSeasonalWeatherContext('   ');
    assert.ok(
      seasonal.cityRegion.includes('Mumbai'),
      `Expected Mumbai cityRegion, got "${seasonal.cityRegion}"`
    );
    assert.ok(
      seasonal.cityRegion.includes('Maharashtra') && seasonal.cityRegion.includes('India'),
      `Expected "Mumbai, Maharashtra, India", got "${seasonal.cityRegion}"`
    );
    if (seasonal.weatherSource === 'live-open-meteo') {
      assert.equal(typeof seasonal.temperatureC, 'number');
      assert.equal(typeof seasonal.humidityPercent, 'number');
    }
  });

  await test('6.2 Explicit user-selected location is NOT overwritten by Mumbai default', async () => {
    const seasonal = await getSeasonalWeatherContext('Jaipur, India');
    assert.ok(
      seasonal.cityRegion.includes('Jaipur'),
      `Expected Jaipur to be preserved, got "${seasonal.cityRegion}"`
    );
    assert.ok(!seasonal.cityRegion.includes('Mumbai'), 'Must not overwrite user-selected city with Mumbai');
  });

  console.log(`\nCompleted: ${passed} test(s) passed.`);
}

main();
