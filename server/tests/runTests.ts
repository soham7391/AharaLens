import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import path from 'node:path';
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
import {
  buildPersonalizedSuggestions,
  buildPersonalizationTransparency,
} from '../services/personalizationService.ts';
import {
  buildLimitationsAndUncertainty,
  enforceSuggestionSafetyFilter,
  evaluateSafetyAlerts,
  filterSeasonalTipsForProfile,
} from '../services/safetyService.ts';
import { semanticVerifier } from '../services/semanticVerifierInterface.ts';
import { verifyIngredientInsight } from '../services/verificationService.ts';
import {
  clearDiagnosticProbeCache,
  runIntegrationDiagnostics,
} from '../services/integrationDiagnosticService.ts';
import {
  clearWeatherCache,
  getSeasonalWeatherContext,
  setWeatherFetchForTesting,
} from '../services/weatherService.ts';
import type {
  ClassicalCitation,
  LearnAudioManifest,
  SeasonalContext,
  UserProfile,
  WellnessSuggestion,
} from '../../src/types/ayurveda.ts';
import {
  CLASSICAL_DRAVYA_CORPUS,
  type ClassicalDravyaRecord,
} from '../data/classicalCorpus.ts';
import {
  buildReportSummaryOverview,
  deriveAnalysisSummaryOverview,
  deriveMetadataVerification,
  derivePropertyEvidenceMap,
  validateSafeHttpUrl,
} from '../../src/utils/evidencePassport.ts';
import {
  AYUSH_SURAKSHA_FAQ_URL,
  AYUSH_SURAKSHA_FORM_URL,
  COMPLAINT_PATHWAYS,
  FSSAI_FAQ_URL,
  FSSAI_PORTAL_URL,
  NAV_SECTION_ORDER,
  OFFICIAL_COMPLAINT_RESOURCES,
} from '../../src/data/reportIssueGuidance.ts';
import { createApiApp, sanitizeProfileContext } from '../app.ts';
import {
  FirebaseAuthVerificationError,
  setTokenVerifierForTesting,
} from '../services/firebaseAuthService.ts';
import {
  formatPersonalizedGreeting,
  getStrings,
} from '../../src/i18n/translations.ts';
import { LEARN_AUDIO_MANIFEST } from '../../src/data/learnAudioManifest.ts';
import {
  EXPECTED_LEARN_CONCEPT_IDS,
  getConceptAudioAsset,
  LearnAudioController,
  type AudioElementLike,
} from '../../src/utils/learnAudio.ts';
import {
  extractFirstName,
  mergeAllergiesForFirestore,
  splitAllergiesForUi,
} from '../../src/utils/userProfileHelpers.ts';

function makeProfile(overrides: Partial<UserProfile> = {}): UserProfile {
  return {
    displayName: 'Test Member',
    email: 'member@example.com',
    preferredLanguage: 'en',
    onboardingCompleted: true,
    declaredAllergies: [],
    customAllergies: [],
    dietaryPreferences: [],
    ageBand: '31_45',
    cityRegion: 'Mumbai, Maharashtra, India',
    previouslyAssessedPrakriti: 'unknown',
    consentVersion: '2026-12-v1',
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
  // 6. TWO-PROVIDER WEATHER ARCHITECTURE, FAILOVER, CACHING & RITU TESTS
  // ---------------------------------------------------------------------------
  function jsonResponse(body: unknown, status = 200): Response {
    return new Response(JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  await test('6.1 Open-Meteo succeeds: WeatherAPI is NOT called, weatherSource is open-meteo, Mumbai default works', async () => {
    const prevKey = process.env.WEATHERAPI_API_KEY;
    const prevTtl = process.env.WEATHER_CACHE_TTL_MS;
    process.env.WEATHERAPI_API_KEY = 'test-secret-weatherapi-key';
    process.env.WEATHER_CACHE_TTL_MS = '720000';
    clearWeatherCache();

    let openMeteoGeoCalls = 0;
    let openMeteoWxCalls = 0;
    let weatherApiCalls = 0;

    setWeatherFetchForTesting(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      if (url.includes('geocoding-api.open-meteo.com')) {
        openMeteoGeoCalls += 1;
        return jsonResponse({
          results: [{ latitude: 19.076, longitude: 72.8777, name: 'Mumbai', admin1: 'Maharashtra', country: 'India' }],
        });
      }
      if (url.includes('api.open-meteo.com/v1/forecast')) {
        openMeteoWxCalls += 1;
        return jsonResponse({
          current: {
            time: '2026-12-03T10:00',
            temperature_2m: 29.4,
            relative_humidity_2m: 62,
            precipitation: 0.2,
            wind_speed_10m: 14.3,
            weather_code: 1,
          },
        });
      }
      if (url.includes('api.weatherapi.com')) {
        weatherApiCalls += 1;
        return jsonResponse({}, 500);
      }
      throw new Error(`Unexpected URL in test 6.1: ${url}`);
    });

    try {
      const seasonal = await getSeasonalWeatherContext('   ', makeProfile(), 11);
      assert.equal(openMeteoGeoCalls, 1);
      assert.equal(openMeteoWxCalls, 1);
      assert.equal(weatherApiCalls, 0, 'WeatherAPI must NOT be called when Open-Meteo succeeds');
      assert.equal(seasonal.weatherSource, 'open-meteo');
      assert.equal(seasonal.backupProviderUsed, false);
      assert.equal(seasonal.backupProviderStatus, 'configured');
      assert.equal(seasonal.weatherUnavailable, false);
      assert.equal(seasonal.cityRegion, 'Mumbai, Maharashtra, India');
      assert.equal(seasonal.locationName, 'Mumbai');
      assert.equal(seasonal.locationRegion, 'Maharashtra');
      assert.equal(seasonal.locationCountry, 'India');
      assert.equal(seasonal.temperatureC, 29.4);
      assert.equal(seasonal.humidityPercent, 62);
      assert.equal(seasonal.precipitationMm, 0.2);
      assert.equal(seasonal.windKph, 14.3);
      assert.equal(seasonal.weatherCode, 1);
      assert.equal(typeof seasonal.lastUpdatedEpoch, 'number');
    } finally {
      setWeatherFetchForTesting(null);
      clearWeatherCache();
      if (prevKey === undefined) delete process.env.WEATHERAPI_API_KEY;
      else process.env.WEATHERAPI_API_KEY = prevKey;
      if (prevTtl === undefined) delete process.env.WEATHER_CACHE_TTL_MS;
      else process.env.WEATHER_CACHE_TTL_MS = prevTtl;
    }
  });

  await test('6.2 Open-Meteo fails (HTTP / malformed / timeout): falls back to WeatherAPI and normalizes fields', async () => {
    const prevKey = process.env.WEATHERAPI_API_KEY;
    const prevTtl = process.env.WEATHER_CACHE_TTL_MS;
    process.env.WEATHERAPI_API_KEY = 'test-secret-weatherapi-key';
    process.env.WEATHER_CACHE_TTL_MS = '0';
    clearWeatherCache();

    let scenario: 'http500' | 'malformed' | 'timeout' = 'http500';
    let weatherApiCalls = 0;

    setWeatherFetchForTesting(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      if (url.includes('open-meteo.com')) {
        if (scenario === 'http500') {
          return jsonResponse({ error: 'Upstream unavailable' }, 503);
        }
        if (scenario === 'timeout') {
          throw new DOMException('The operation timed out', 'TimeoutError');
        }
        if (url.includes('geocoding-api.open-meteo.com')) {
          return jsonResponse({
            results: [{ latitude: 18.52, longitude: 73.85, name: 'Pune', admin1: 'Maharashtra', country: 'India' }],
          });
        }
        // malformed weather response (missing temperature_2m)
        return jsonResponse({ current: { relative_humidity_2m: 50 } });
      }
      if (url.includes('api.weatherapi.com/v1/current.json')) {
        weatherApiCalls += 1;
        const parsedUrl = new URL(url);
        assert.equal(parsedUrl.searchParams.get('key'), 'test-secret-weatherapi-key');
        assert.equal(parsedUrl.searchParams.get('q'), 'Pune, India');
        return jsonResponse({
          location: {
            name: 'Pune',
            region: 'Maharashtra',
            country: 'India',
          },
          current: {
            temp_c: 27.6,
            humidity: 48,
            precip_mm: 1.5,
            wind_kph: 11.2,
            last_updated_epoch: 1764756000,
            condition: {
              text: 'Partly cloudy',
              code: 1003,
            },
          },
        });
      }
      throw new Error(`Unexpected URL in test 6.2: ${url}`);
    });

    try {
      for (const mode of ['http500', 'malformed', 'timeout'] as const) {
        scenario = mode;
        const seasonal = await getSeasonalWeatherContext('Pune, India', makeProfile(), 11);
        assert.equal(seasonal.weatherSource, 'weatherapi');
        assert.equal(seasonal.backupProviderUsed, true);
        assert.equal(seasonal.backupProviderStatus, 'configured');
        assert.equal(seasonal.weatherUnavailable, false);
        assert.equal(seasonal.cityRegion, 'Pune, Maharashtra, India');
        assert.equal(seasonal.locationName, 'Pune');
        assert.equal(seasonal.locationRegion, 'Maharashtra');
        assert.equal(seasonal.locationCountry, 'India');
        assert.equal(seasonal.temperatureC, 27.6);
        assert.equal(seasonal.humidityPercent, 48);
        assert.equal(seasonal.precipitationMm, 1.5);
        assert.equal(seasonal.windKph, 11.2);
        assert.equal(seasonal.weatherCondition, 'Partly cloudy');
        assert.equal(seasonal.weatherCode, 1003);
        assert.equal(seasonal.lastUpdatedEpoch, 1764756000);
      }
      assert.equal(weatherApiCalls, 3);
    } finally {
      setWeatherFetchForTesting(null);
      clearWeatherCache();
      if (prevKey === undefined) delete process.env.WEATHERAPI_API_KEY;
      else process.env.WEATHERAPI_API_KEY = prevKey;
      if (prevTtl === undefined) delete process.env.WEATHER_CACHE_TTL_MS;
      else process.env.WEATHER_CACHE_TTL_MS = prevTtl;
    }
  });

  await test('6.3 Both providers fail: returns weatherUnavailable=true with null metrics and calendar-only Ritu', async () => {
    const prevKey = process.env.WEATHERAPI_API_KEY;
    const prevTtl = process.env.WEATHER_CACHE_TTL_MS;
    process.env.WEATHERAPI_API_KEY = 'test-secret-weatherapi-key';
    process.env.WEATHER_CACHE_TTL_MS = '720000';
    clearWeatherCache();

    setWeatherFetchForTesting(async () => jsonResponse({ error: 'Down' }, 502));

    try {
      const seasonal = await getSeasonalWeatherContext('Nagpur, India', makeProfile(), 0);
      assert.equal(seasonal.weatherUnavailable, true);
      assert.equal(seasonal.weatherSource, 'unavailable');
      assert.equal(seasonal.backupProviderUsed, false);
      assert.equal(seasonal.backupProviderStatus, 'configured');
      assert.equal(seasonal.temperatureC, null, 'Must not invent temperature');
      assert.equal(seasonal.humidityPercent, null, 'Must not invent humidity');
      assert.equal(seasonal.precipitationMm, null, 'Must not invent precipitation');
      assert.equal(seasonal.windKph, null, 'Must not invent wind speed');
      assert.equal(seasonal.weatherCode, null);
      assert.equal(seasonal.lastUpdatedEpoch, null);
      assert.equal(seasonal.cityRegion, 'Nagpur, India');
      assert.equal(seasonal.seasonalContextSource, 'calendar-ritu');
      assert.ok(seasonal.rituName.includes('Shishira'), 'Calendar Ritu must remain intact for Jan');
    } finally {
      setWeatherFetchForTesting(null);
      clearWeatherCache();
      if (prevKey === undefined) delete process.env.WEATHERAPI_API_KEY;
      else process.env.WEATHERAPI_API_KEY = prevKey;
      if (prevTtl === undefined) delete process.env.WEATHER_CACHE_TTL_MS;
      else process.env.WEATHER_CACHE_TTL_MS = prevTtl;
    }
  });

  await test('6.4 WeatherAPI key missing: Open-Meteo still works and backupProviderStatus is not-configured', async () => {
    const prevKey = process.env.WEATHERAPI_API_KEY;
    const prevTtl = process.env.WEATHER_CACHE_TTL_MS;
    delete process.env.WEATHERAPI_API_KEY;
    process.env.WEATHER_CACHE_TTL_MS = '0';
    clearWeatherCache();

    let weatherApiCalls = 0;
    let failOpenMeteo = false;

    setWeatherFetchForTesting(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      if (url.includes('api.weatherapi.com')) {
        weatherApiCalls += 1;
        return jsonResponse({}, 500);
      }
      if (failOpenMeteo) {
        return jsonResponse({ error: 'Open-Meteo down' }, 500);
      }
      if (url.includes('geocoding-api.open-meteo.com')) {
        return jsonResponse({
          results: [{ latitude: 19.076, longitude: 72.8777, name: 'Mumbai', admin1: 'Maharashtra', country: 'India' }],
        });
      }
      return jsonResponse({
        current: {
          time: '2026-12-03T10:00',
          temperature_2m: 30.1,
          relative_humidity_2m: 58,
          precipitation: 0,
          wind_speed_10m: 9.5,
          weather_code: 0,
        },
      });
    });

    try {
      const okRes = await getSeasonalWeatherContext('Mumbai, Maharashtra, India', makeProfile(), 11);
      assert.equal(okRes.weatherSource, 'open-meteo');
      assert.equal(okRes.backupProviderStatus, 'not-configured');
      assert.equal(okRes.weatherUnavailable, false);
      assert.equal(weatherApiCalls, 0);

      failOpenMeteo = true;
      const unavailableRes = await getSeasonalWeatherContext('Mumbai, Maharashtra, India', makeProfile(), 11);
      assert.equal(unavailableRes.weatherSource, 'unavailable');
      assert.equal(unavailableRes.backupProviderStatus, 'not-configured');
      assert.equal(unavailableRes.weatherUnavailable, true);
      assert.equal(unavailableRes.temperatureC, null);
      assert.equal(weatherApiCalls, 0, 'Must NOT call or fabricate WeatherAPI when key is missing');
    } finally {
      setWeatherFetchForTesting(null);
      clearWeatherCache();
      if (prevKey === undefined) delete process.env.WEATHERAPI_API_KEY;
      else process.env.WEATHERAPI_API_KEY = prevKey;
      if (prevTtl === undefined) delete process.env.WEATHER_CACHE_TTL_MS;
      else process.env.WEATHER_CACHE_TTL_MS = prevTtl;
    }
  });

  await test('6.5 Weather caching avoids repeated provider calls while preserving per-profile safety filtering', async () => {
    const prevTtl = process.env.WEATHER_CACHE_TTL_MS;
    process.env.WEATHER_CACHE_TTL_MS = '720000';
    clearWeatherCache();

    let totalFetchCalls = 0;
    setWeatherFetchForTesting(async (input) => {
      totalFetchCalls += 1;
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      if (url.includes('geocoding-api.open-meteo.com')) {
        return jsonResponse({
          results: [{ latitude: 19.076, longitude: 72.8777, name: 'Mumbai', admin1: 'Maharashtra', country: 'India' }],
        });
      }
      return jsonResponse({
        current: {
          time: '2026-12-03T10:00',
          temperature_2m: 24.0,
          relative_humidity_2m: 50,
          precipitation: 0,
          wind_speed_10m: 8.0,
          weather_code: 0,
        },
      });
    });

    try {
      const adult = await getSeasonalWeatherContext('Mumbai, Maharashtra, India', makeProfile(), 0);
      assert.equal(totalFetchCalls, 2); // 1 geocoding + 1 forecast
      assert.ok(adult.seasonalConsiderations.length > 0);

      // Repeated call with under_18 profile must hit cache (0 new external calls) AND still apply pediatric filter!
      const minor = await getSeasonalWeatherContext(
        'mumbai, maharashtra, india',
        makeProfile({ ageBand: 'under_18' }),
        0
      );
      assert.equal(totalFetchCalls, 2, 'Cached city must not trigger additional provider HTTP calls');
      assert.equal(minor.temperatureC, 24.0);
      assert.equal(minor.seasonalConsiderations.length, 0, 'Pediatric safety filter must still apply on cached weather');
    } finally {
      setWeatherFetchForTesting(null);
      clearWeatherCache();
      if (prevTtl === undefined) delete process.env.WEATHER_CACHE_TTL_MS;
      else process.env.WEATHER_CACHE_TTL_MS = prevTtl;
    }
  });

  await test('6.6 User-selected location is never overwritten by Mumbai or unrelated provider location', async () => {
    const prevKey = process.env.WEATHERAPI_API_KEY;
    const prevTtl = process.env.WEATHER_CACHE_TTL_MS;
    process.env.WEATHERAPI_API_KEY = 'test-secret-weatherapi-key';
    process.env.WEATHER_CACHE_TTL_MS = '0';
    clearWeatherCache();

    setWeatherFetchForTesting(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      if (url.includes('open-meteo.com')) {
        return jsonResponse({ results: [] }); // unresolved
      }
      // Even if a backup provider tried to return Mumbai for a Jaipur query, Jaipur must remain
      return jsonResponse({
        location: { name: 'Mumbai', region: 'Maharashtra', country: 'India' },
        current: {
          temp_c: 25,
          humidity: 40,
          precip_mm: 0,
          wind_kph: 10,
          last_updated_epoch: 1764756000,
          condition: { text: 'Clear', code: 1000 },
        },
      });
    });

    try {
      const seasonal = await getSeasonalWeatherContext('Jaipur, India', makeProfile(), 11);
      assert.equal(seasonal.cityRegion, 'Jaipur, India');
      assert.ok(!seasonal.cityRegion.includes('Mumbai'), 'Must never overwrite user-selected city with Mumbai');

      const defaultRes = await getSeasonalWeatherContext('   ', makeProfile(), 11);
      assert.ok(defaultRes.cityRegion.includes('Mumbai'), 'Empty input must still default to Mumbai');
    } finally {
      setWeatherFetchForTesting(null);
      clearWeatherCache();
      if (prevKey === undefined) delete process.env.WEATHERAPI_API_KEY;
      else process.env.WEATHERAPI_API_KEY = prevKey;
      if (prevTtl === undefined) delete process.env.WEATHER_CACHE_TTL_MS;
      else process.env.WEATHER_CACHE_TTL_MS = prevTtl;
    }
  });

  await test('6.7 Ritu mapping stays independent of provider weather description and does not misread missing weather', async () => {
    const prevKey = process.env.WEATHERAPI_API_KEY;
    const prevTtl = process.env.WEATHER_CACHE_TTL_MS;
    process.env.WEATHERAPI_API_KEY = 'test-secret-weatherapi-key';
    process.env.WEATHER_CACHE_TTL_MS = '0';
    clearWeatherCache();

    // Same month + same temp/humidity across Open-Meteo vs WeatherAPI with completely different condition texts
    let mode: 'om' | 'wa' | 'fail' = 'om';
    setWeatherFetchForTesting(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      if (mode === 'fail') return jsonResponse({}, 500);
      if (mode === 'om') {
        if (url.includes('geocoding-api.open-meteo.com')) {
          return jsonResponse({
            results: [{ latitude: 19.076, longitude: 72.8777, name: 'Mumbai', admin1: 'Maharashtra', country: 'India' }],
          });
        }
        return jsonResponse({
          current: {
            time: '2026-04-15T10:00',
            temperature_2m: 27.0,
            relative_humidity_2m: 55,
            weather_code: 0, // Clear sky
          },
        });
      }
      if (url.includes('open-meteo.com')) return jsonResponse({}, 500);
      return jsonResponse({
        location: { name: 'Mumbai', region: 'Maharashtra', country: 'India' },
        current: {
          temp_c: 27.0,
          humidity: 55,
          precip_mm: 4.0,
          wind_kph: 22.0,
          last_updated_epoch: 1764756000,
          condition: { text: 'Patchy light rain with thunder', code: 1273 },
        },
      });
    });

    try {
      const profile = makeProfile();
      mode = 'om';
      const rituOm = await getSeasonalWeatherContext('Mumbai, Maharashtra, India', profile, 2); // March (Vasanta)
      mode = 'wa';
      const rituWa = await getSeasonalWeatherContext('Mumbai, Maharashtra, India', profile, 2);

      assert.equal(rituOm.weatherSource, 'open-meteo');
      assert.equal(rituWa.weatherSource, 'weatherapi');
      assert.equal(rituOm.rituName, rituWa.rituName);
      assert.equal(rituOm.rituSummary, rituWa.rituSummary);
      assert.deepEqual(rituOm.seasonalConsiderations, rituWa.seasonalConsiderations);

      mode = 'fail';
      const rituUnavailable = await getSeasonalWeatherContext('Mumbai, Maharashtra, India', profile, 2);
      assert.equal(rituUnavailable.weatherUnavailable, true);
      assert.equal(rituUnavailable.temperatureC, null);
      assert.equal(rituUnavailable.seasonalContextSource, 'calendar-ritu');
      assert.equal(rituUnavailable.rituName, 'Vasanta (Spring)');

      // Verify personalization does not treat missing temperature as >=28°C or cold
      const turmeric = identifyIngredients(['Turmeric']);
      const rec = retrieveClassicalDravya(turmeric[0].canonicalId);
      const insight = verifyIngredientInsight(turmeric[0], rec, {
        inferenceMode: 'demo-ayurparam-adapter',
        modelId: 'bharatgenai/AyurParam-2.9B',
        candidateProperties: rec!.properties,
        candidateClaims: [],
      });
      const suggestions = buildPersonalizedSuggestions([insight], rituUnavailable, profile);
      assert.ok(
        suggestions.every((s) => !s.detail.includes('null°C') && s.title !== 'Balance warming spices in warm local weather'),
        'Missing weather data must not trigger temperature-based guidance'
      );
    } finally {
      setWeatherFetchForTesting(null);
      clearWeatherCache();
      if (prevKey === undefined) delete process.env.WEATHERAPI_API_KEY;
      else process.env.WEATHERAPI_API_KEY = prevKey;
      if (prevTtl === undefined) delete process.env.WEATHER_CACHE_TTL_MS;
      else process.env.WEATHER_CACHE_TTL_MS = prevTtl;
    }
  });

  await test('6.8 Concurrent duplicate weather lookups coalesce into one upstream request while preserving per-profile safety filters', async () => {
    const prevTtl = process.env.WEATHER_CACHE_TTL_MS;
    process.env.WEATHER_CACHE_TTL_MS = '720000';
    clearWeatherCache();

    let geoCalls = 0;
    let forecastCalls = 0;

    setWeatherFetchForTesting(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      await new Promise((resolve) => setTimeout(resolve, 25));
      if (url.includes('geocoding-api.open-meteo.com')) {
        geoCalls += 1;
        return jsonResponse({
          results: [{ latitude: 19.076, longitude: 72.8777, name: 'Mumbai', admin1: 'Maharashtra', country: 'India' }],
        });
      }
      forecastCalls += 1;
      return jsonResponse({
        current: {
          time: '2026-12-10T10:00',
          temperature_2m: 28.5,
          relative_humidity_2m: 60,
          precipitation: 0,
          wind_speed_10m: 10.5,
          weather_code: 0,
        },
      });
    });

    try {
      const adultProfile = makeProfile();
      const minorProfile = makeProfile({ ageBand: 'under_18' });

      const [resAdult, resMinor] = await Promise.all([
        getSeasonalWeatherContext('Mumbai, Maharashtra, India', adultProfile, 11),
        getSeasonalWeatherContext('mumbai, maharashtra, india', minorProfile, 11),
      ]);

      assert.equal(geoCalls, 1, 'Concurrent duplicate lookups must share a single geocoding request');
      assert.equal(forecastCalls, 1, 'Concurrent duplicate lookups must share a single forecast request');
      assert.equal(resAdult.temperatureC, 28.5);
      assert.equal(resMinor.temperatureC, 28.5);
      assert.ok(resAdult.seasonalConsiderations.length > 0);
      assert.equal(
        resMinor.seasonalConsiderations.length,
        0,
        'Pediatric safety filter must still strip tips on coalesced concurrent response'
      );
    } finally {
      setWeatherFetchForTesting(null);
      clearWeatherCache();
      if (prevTtl === undefined) delete process.env.WEATHER_CACHE_TTL_MS;
      else process.env.WEATHER_CACHE_TTL_MS = prevTtl;
    }
  });

  await test('6.9 Integration diagnostic distinguishes CONFIGURED, CONNECTED, NOT CONFIGURED, UNAVAILABLE, NOT TESTED without exposing secrets', async () => {
    const prevWaKey = process.env.WEATHERAPI_API_KEY;
    const prevAyurUrl = process.env.AYURPARAM_API_URL;
    const prevAyurMode = process.env.AYURPARAM_MODE;
    const prevOcrUrl = process.env.OCR_SERVICE_URL;
    const prevSemUrl = process.env.SEMANTIC_VERIFIER_URL;

    const secretWaKey = 'super-secret-wa-token-xyz-987';
    process.env.WEATHERAPI_API_KEY = secretWaKey;
    process.env.AYURPARAM_MODE = 'live';
    process.env.AYURPARAM_API_URL = 'https://gpu.internal.example/v1/chat/completions';
    process.env.OCR_SERVICE_URL = 'https://ocr.internal.example/extract';
    delete process.env.SEMANTIC_VERIFIER_URL;
    clearDiagnosticProbeCache();

    let ayurInferenceHit = false;
    setWeatherFetchForTesting(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      if (url.includes('gpu.internal.example')) {
        ayurInferenceHit = true;
      }
      if (url.includes('geocoding-api.open-meteo.com')) {
        return jsonResponse({
          results: [{ latitude: 19.076, longitude: 72.8777, name: 'Mumbai', admin1: 'Maharashtra', country: 'India' }],
        });
      }
      if (url.includes('api.open-meteo.com/v1/forecast')) {
        return jsonResponse({
          current: {
            time: '2026-12-10T10:00',
            temperature_2m: 27.9,
            relative_humidity_2m: 64,
            precipitation: 0,
            wind_speed_10m: 9.2,
            weather_code: 0,
          },
        });
      }
      if (url.includes('api.weatherapi.com/v1/current.json')) {
        return jsonResponse({ error: { code: 2006, message: 'API key invalid' } }, 401);
      }
      throw new Error(`Unexpected URL in test 6.9: ${url}`);
    });

    try {
      // 1. Without live weather probe, configured WeatherAPI must report NOT TESTED (never CONNECTED)
      const staticReport = await runIntegrationDiagnostics({ probeLiveWeather: false });
      const staticWa = staticReport.integrations.find((i) => i.id === 'weatherapi')!;
      assert.equal(staticWa.configurationStatus, 'CONFIGURED');
      assert.equal(staticWa.connectionStatus, 'NOT TESTED');

      // 2. With live weather probe, Open-Meteo is CONNECTED while HTTP 401 WeatherAPI is UNAVAILABLE;
      //    AyurParam and OCR stay CONFIGURED + NOT TESTED; Semantic Verifier stays UNAVAILABLE.
      const probedReport = await runIntegrationDiagnostics({
        probeLiveWeather: true,
        bypassCache: true,
      });

      const om = probedReport.integrations.find((i) => i.id === 'open-meteo')!;
      const wa = probedReport.integrations.find((i) => i.id === 'weatherapi')!;
      const ayur = probedReport.integrations.find((i) => i.id === 'ayurparam')!;
      const ocr = probedReport.integrations.find((i) => i.id === 'ocr')!;
      const sem = probedReport.integrations.find((i) => i.id === 'semantic-verifier')!;
      const fb = probedReport.integrations.find((i) => i.id === 'firebase')!;

      assert.equal(om.configurationStatus, 'CONFIGURED');
      assert.equal(om.connectionStatus, 'CONNECTED');
      assert.equal(wa.configurationStatus, 'CONFIGURED');
      assert.equal(wa.connectionStatus, 'UNAVAILABLE');
      assert.equal(ayur.configurationStatus, 'CONFIGURED');
      assert.equal(ayur.connectionStatus, 'NOT TESTED');
      assert.equal(ocr.configurationStatus, 'CONFIGURED');
      assert.equal(ocr.connectionStatus, 'NOT TESTED');
      assert.equal(sem.configurationStatus, 'NOT CONFIGURED');
      assert.equal(sem.connectionStatus, 'UNAVAILABLE');
      assert.equal(fb.configurationStatus, 'CONFIGURED');
      assert.equal(fb.connectionStatus, 'NOT TESTED');
      assert.equal(ayurInferenceHit, false, 'Diagnostic must never send AyurParam inference requests');

      const serialized = JSON.stringify(probedReport);
      assert.ok(!serialized.includes(secretWaKey), 'WEATHERAPI_API_KEY must never appear in diagnostic output');
      assert.ok(!serialized.includes('?key='), 'Query key parameter must never appear in diagnostic output');
    } finally {
      setWeatherFetchForTesting(null);
      clearDiagnosticProbeCache();
      if (prevWaKey === undefined) delete process.env.WEATHERAPI_API_KEY;
      else process.env.WEATHERAPI_API_KEY = prevWaKey;
      if (prevAyurUrl === undefined) delete process.env.AYURPARAM_API_URL;
      else process.env.AYURPARAM_API_URL = prevAyurUrl;
      if (prevAyurMode === undefined) delete process.env.AYURPARAM_MODE;
      else process.env.AYURPARAM_MODE = prevAyurMode;
      if (prevOcrUrl === undefined) delete process.env.OCR_SERVICE_URL;
      else process.env.OCR_SERVICE_URL = prevOcrUrl;
      if (prevSemUrl === undefined) delete process.env.SEMANTIC_VERIFIER_URL;
      else process.env.SEMANTIC_VERIFIER_URL = prevSemUrl;
    }
  });

  // ---------------------------------------------------------------------------
  // 7. REPORT ISSUE GUIDANCE & ADVISORY REMOVAL TESTS
  // ---------------------------------------------------------------------------
  await test('7.1 Official FSSAI and Ayush Suraksha links match differentiated complaint pathways', () => {
    assert.equal(FSSAI_PORTAL_URL, 'https://foscos.fssai.gov.in/consumergrievance/Food');
    assert.equal(FSSAI_FAQ_URL, 'https://foscos.fssai.gov.in/consumergrievance/faqs');
    assert.equal(AYUSH_SURAKSHA_FORM_URL, 'https://suraksha.ayush.gov.in/oa_form');
    assert.equal(AYUSH_SURAKSHA_FAQ_URL, 'https://www.suraksha.ayush.gov.in/faq');

    assert.equal(COMPLAINT_PATHWAYS.length, 2);
    assert.deepEqual(
      COMPLAINT_PATHWAYS.map((p) => p.id),
      ['fssai', 'ayush_suraksha']
    );

    const expectedUrls = [
      'https://foscos.fssai.gov.in/consumergrievance/Food',
      'https://foscos.fssai.gov.in/consumergrievance/faqs',
      'https://suraksha.ayush.gov.in/oa_form',
      'https://www.suraksha.ayush.gov.in/faq',
    ];
    assert.equal(OFFICIAL_COMPLAINT_RESOURCES.length, 4);
    assert.deepEqual(
      OFFICIAL_COMPLAINT_RESOURCES.map((r) => r.url),
      expectedUrls
    );
    for (const resource of OFFICIAL_COMPLAINT_RESOURCES) {
      const parsed = new URL(resource.url);
      assert.equal(parsed.protocol, 'https:');
      assert.ok(
        parsed.hostname.endsWith('fssai.gov.in') || parsed.hostname.endsWith('ayush.gov.in'),
        `Unexpected official host: ${parsed.hostname}`
      );
    }
  });

  await test('7.2 Report Issue lives inside Profile right column without duplicate nav tab and supports EN/HI', () => {
    assert.deepEqual([...NAV_SECTION_ORDER], [
      'home',
      'scan',
      'results',
      'learn',
      'profile',
    ]);

    const appShellSource = fs.readFileSync(
      path.resolve(process.cwd(), 'src', 'components', 'layout', 'AppShell.tsx'),
      'utf8'
    );
    assert.ok(
      !appShellSource.includes("'report_issue'"),
      'AppShell must not contain a duplicate top-level report_issue nav item'
    );

    const profileSource = fs.readFileSync(
      path.resolve(process.cwd(), 'src', 'components', 'profile', 'ProfileView.tsx'),
      'utf8'
    );
    assert.ok(
      profileSource.includes('lg:col-span-7') && profileSource.includes('lg:col-span-5'),
      'ProfileView must use a two-column desktop grid that stacks on mobile'
    );
    assert.ok(
      profileSource.includes('<ReportIssueView'),
      'ProfileView must render ReportIssueView in the right-hand column'
    );

    const en = getStrings('en');
    const hi = getStrings('hi');
    assert.equal(en.reportIssue.title, 'Report Issue');
    assert.equal(
      en.reportIssue.subtitle,
      'Know where and how to report food safety concerns or misleading AYUSH advertisements.'
    );
    assert.equal(en.reportIssue.fssaiTitle, 'Food Safety (FSSAI)');
    assert.equal(en.reportIssue.ayushTitle, 'Misleading AYUSH Ads (Ayush Suraksha)');
    assert.equal(en.reportIssue.fssaiPortalBtn, 'Visit FSSAI Portal');
    assert.equal(en.reportIssue.ayushPortalBtn, 'Visit Ayush Suraksha');
    assert.equal(en.reportIssue.fssaiChecklistItems.length, 9);
    assert.equal(en.reportIssue.ayushChecklistItems.length, 7);
    assert.equal(hi.reportIssue.fssaiChecklistItems.length, 9);
    assert.equal(hi.reportIssue.ayushChecklistItems.length, 7);
    assert.ok(
      en.reportIssue.ayushDescription.includes('not for general food safety complaints'),
      'Ayush Suraksha description must clarify it is not for general food safety complaints'
    );
    assert.ok(
      en.reportIssue.disclaimerBody.includes('respective authorities'),
      'Disclaimer must state final complaint submission and resolution are handled by respective authorities'
    );

    for (const langStrings of [en.reportIssue, hi.reportIssue]) {
      const serialized = JSON.stringify(langStrings);
      assert.ok(!serialized.includes('—'), 'Report Issue copy must not contain em-dashes');
      assert.ok(!serialized.includes(';'), 'Report Issue copy must not contain semi-colons');
    }
  });

  await test('7.3 Legacy Food Safety Alerts files and demonstration recall records are completely removed', () => {
    const removedPaths = [
      path.resolve(process.cwd(), 'src', 'components', 'alerts', 'FoodSafetyAlertsView.tsx'),
      path.resolve(process.cwd(), 'server', 'data', 'advisoryRecords.ts'),
      path.resolve(process.cwd(), 'server', 'services', 'advisoryService.ts'),
    ];
    for (const filePath of removedPaths) {
      assert.equal(fs.existsSync(filePath), false, `Removed file must not exist: ${filePath}`);
    }

    const serverSource = fs.readFileSync(path.resolve(process.cwd(), 'server.ts'), 'utf8');
    assert.ok(!serverSource.includes('/api/advisories'), 'Advisory routes must be removed from server.ts');
    assert.ok(!serverSource.includes('advisoryMatch'), 'advisoryMatch must be removed from server.ts');
  });

  // ---------------------------------------------------------------------------
  // 8. LEARN PAGE OFFLINE AUDIO ASSET & PLAYER TESTS
  // ---------------------------------------------------------------------------
  await test('8.1 Learn manifest and all 12 EN & HI MP3 files are bundled and valid on disk', () => {
    assert.equal(LEARN_AUDIO_MANIFEST.totalExpectedMp3Count, 12);
    assert.equal(LEARN_AUDIO_MANIFEST.bundledMp3Count, 12);
    assert.equal(LEARN_AUDIO_MANIFEST.offlinePlaybackReady, true);

    for (const conceptId of EXPECTED_LEARN_CONCEPT_IDS) {
      for (const lang of ['en', 'hi'] as const) {
        const asset = getConceptAudioAsset(conceptId, lang, LEARN_AUDIO_MANIFEST);
        assert.ok(asset, `Missing ${lang.toUpperCase()} audio manifest entry for ${conceptId}`);
        assert.equal(asset.relativePath, `./audio/learn/${lang}/${conceptId}.mp3`);
        assert.ok(asset.script.length > 80);
        assert.equal(asset.available, true);
        assert.equal(asset.status, 'bundled');

        const diskPath = path.resolve(process.cwd(), 'public', 'audio', 'learn', lang, `${conceptId}.mp3`);
        assert.ok(fs.existsSync(diskPath), `Missing bundled MP3 file at ${diskPath}`);
        const stat = fs.statSync(diskPath);
        assert.ok(stat.size > 50000, `Expected substantial MP3 audio file at ${diskPath}, got ${stat.size} bytes`);
      }
    }
  });

  await test('8.2 Learn audio controller handles missing/pending files cleanly without external requests', async () => {
    const pendingManifest: LearnAudioManifest = structuredClone(LEARN_AUDIO_MANIFEST);
    pendingManifest.assets.rasa.en.available = false;
    pendingManifest.assets.rasa.en.status = 'pending';

    let audioCreated = 0;
    const ctrl = new LearnAudioController(pendingManifest, (src) => {
      audioCreated += 1;
      return {
        src,
        currentTime: 0,
        play: () => {},
        pause: () => {},
        onended: null,
        onerror: null,
      };
    });

    await ctrl.play('rasa', 'en');
    const state = ctrl.getState();
    assert.equal(audioCreated, 0, 'Pending MP3 must not attempt audio playback or network requests');
    assert.equal(state.status, 'stopped');
    assert.equal(state.missingOrPendingConceptId, 'rasa');
    assert.equal(state.errorType, 'pending_asset');

    await ctrl.play('nonexistent_concept', 'en');
    assert.equal(ctrl.getState().errorType, 'missing_file');
  });

  await test('8.3 Bundled offline audio Play/Pause/Replay, single active track, and language switching', async () => {
    const instances: Array<{
      src: string;
      currentTime: number;
      playCalls: number;
      pauseCalls: number;
      el: AudioElementLike;
    }> = [];

    const ctrl = new LearnAudioController(LEARN_AUDIO_MANIFEST, (src) => {
      const record = {
        src,
        currentTime: 0,
        playCalls: 0,
        pauseCalls: 0,
        el: null as unknown as AudioElementLike,
      };
      const el: AudioElementLike = {
        src,
        get currentTime() {
          return record.currentTime;
        },
        set currentTime(val: number) {
          record.currentTime = val;
        },
        play() {
          record.playCalls += 1;
        },
        pause() {
          record.pauseCalls += 1;
        },
        onended: null,
        onerror: null,
      };
      record.el = el;
      instances.push(record);
      return el;
    });

    // Play Rasa EN
    await ctrl.play('rasa', 'en');
    assert.equal(instances.length, 1);
    assert.equal(instances[0].src, './audio/learn/en/rasa.mp3');
    assert.equal(instances[0].playCalls, 1);
    assert.equal(ctrl.getState().status, 'playing');

    // Pause Rasa
    ctrl.pause('rasa');
    assert.equal(instances[0].pauseCalls, 1);
    assert.equal(ctrl.getState().status, 'paused');

    // Replay resets currentTime to 0 and plays again
    instances[0].currentTime = 14;
    await ctrl.replay('rasa', 'en');
    assert.equal(instances[0].currentTime, 0);
    assert.equal(instances[0].playCalls, 2);
    assert.equal(ctrl.getState().status, 'playing');

    // Playing Guna stops Rasa (single active audio rule)
    await ctrl.play('guna', 'en');
    assert.equal(instances.length, 2);
    assert.equal(instances[0].pauseCalls, 2, 'First track must be paused when starting second track');
    assert.equal(instances[1].src, './audio/learn/en/guna.mp3');
    assert.equal(ctrl.getState().activeConceptId, 'guna');

    // Switching language to Hindi stops playback and selects HI asset on next Play
    ctrl.setLanguage('hi');
    assert.equal(instances[1].pauseCalls, 1);
    assert.equal(ctrl.getState().status, 'stopped');

    await ctrl.play('virya', 'hi');
    assert.equal(instances[2].src, './audio/learn/hi/virya.mp3');
    assert.equal(ctrl.getState().activeLanguage, 'hi');

    // Runtime audio error triggers missing_file fallback
    instances[2].el.onerror?.();
    assert.equal(ctrl.getState().status, 'stopped');
    assert.equal(ctrl.getState().errorType, 'missing_file');
    assert.equal(ctrl.getState().missingOrPendingConceptId, 'virya');
  });

  // ---------------------------------------------------------------------------
  // 9. FIREBASE AUTH ENFORCEMENT, GUEST SANDBOX & SHARED STORE RETIREMENT TESTS
  // ---------------------------------------------------------------------------
  await test('9.1 Private API routes reject missing, malformed, and unverified tokens with 401', async () => {
    const app = createApiApp();
    const server = http.createServer(app);
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    const addr = server.address() as AddressInfo;
    const baseUrl = `http://127.0.0.1:${addr.port}`;

    setTokenVerifierForTesting(async (token) => {
      if (token === 'unverified-email-token-12345') {
        throw new FirebaseAuthVerificationError(
          'A verified email account is required.',
          401,
          'EMAIL_NOT_VERIFIED'
        );
      }
      throw new FirebaseAuthVerificationError('Invalid token.', 401, 'INVALID_TOKEN');
    });

    try {
      const protectedCalls: Array<{ method: string; path: string; body?: unknown }> = [
        {
          method: 'POST',
          path: '/api/analyze',
          body: { productName: 'Test', confirmedIngredients: ['Turmeric'], userConfirmed: true, language: 'en' },
        },
        { method: 'POST', path: '/api/ocr/extract', body: { sampleId: 'sample_turmeric_ginger_tea' } },
        { method: 'GET', path: '/api/profile' },
        { method: 'PUT', path: '/api/profile', body: { declaredAllergies: ['sesame'] } },
        { method: 'GET', path: '/api/scans' },
        { method: 'DELETE', path: '/api/scans/scan_123' },
      ];

      for (const call of protectedCalls) {
        const resNoAuth = await fetch(`${baseUrl}${call.path}`, {
          method: call.method,
          headers: { 'Content-Type': 'application/json' },
          body: call.body ? JSON.stringify(call.body) : undefined,
        });
        assert.equal(resNoAuth.status, 401, `${call.method} ${call.path} without auth must return 401`);

        const resBadAuth = await fetch(`${baseUrl}${call.path}`, {
          method: call.method,
          headers: {
            'Content-Type': 'application/json',
            Authorization: 'Bearer invalid-token-value-123456',
          },
          body: call.body ? JSON.stringify(call.body) : undefined,
        });
        assert.equal(resBadAuth.status, 401, `${call.method} ${call.path} with invalid token must return 401`);
      }

      const resUnverified = await fetch(`${baseUrl}/api/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer unverified-email-token-12345',
        },
        body: JSON.stringify({
          productName: 'Test',
          confirmedIngredients: ['Turmeric'],
          userConfirmed: true,
          language: 'en',
        }),
      });
      assert.equal(resUnverified.status, 401);
    } finally {
      setTokenVerifierForTesting(null);
      server.close();
    }
  });

  await test('9.2 Authenticated /api/analyze applies profileContext safely, ignores spoofed UID, and retires legacy /api/profile', async () => {
    const app = createApiApp();
    const server = http.createServer(app);
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    const addr = server.address() as AddressInfo;
    const baseUrl = `http://127.0.0.1:${addr.port}`;

    setTokenVerifierForTesting(async (token) => {
      if (token === 'valid-uid-user-a-token-123456') {
        return { uid: 'user_a_uid', email: 'a@example.com', emailVerified: true };
      }
      throw new FirebaseAuthVerificationError('Unauthorized', 401, 'INVALID_TOKEN');
    });

    try {
      // Legacy shared profile/scan routes remain retired (410) even when authenticated
      const legacyProfile = await fetch(`${baseUrl}/api/profile`, {
        headers: { Authorization: 'Bearer valid-uid-user-a-token-123456' },
      });
      assert.equal(legacyProfile.status, 410);
      assert.equal(
        fs.existsSync(path.resolve(process.cwd(), '.data', 'app-state.json')),
        false,
        'Legacy single-user app-state.json must not exist'
      );

      // Spoofed UID inside profileContext is ignored in favor of verified token UID
      const sanitized = sanitizeProfileContext(
        {
          declaredAllergies: ['sesame', 'Fenugreek'],
          ageBand: 'under_18',
          cityRegion: 'Pune, Maharashtra, India',
          previouslyAssessedPrakriti: 'pitta',
        },
        'user_a_uid',
        'a@example.com'
      );
      assert.equal(sanitized.uid, 'user_a_uid');
      assert.equal(sanitized.email, 'a@example.com');

      const analyzeRes = await fetch(`${baseUrl}/api/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer valid-uid-user-a-token-123456',
        },
        body: JSON.stringify({
          productName: 'Sesame Spice Bar',
          confirmedIngredients: ['Sesame Seeds', 'Turmeric', 'Fenugreek'],
          userConfirmed: true,
          language: 'en',
          sourceType: 'manual_entry',
          uid: 'attacker_spoofed_uid',
          profileContext: {
            uid: 'attacker_spoofed_uid',
            declaredAllergies: ['sesame', 'Fenugreek'],
            ageBand: 'under_18',
            cityRegion: 'Pune, Maharashtra, India',
            previouslyAssessedPrakriti: 'pitta',
          },
        }),
      });
      assert.equal(analyzeRes.status, 200);
      const report = (await analyzeRes.json()) as {
        pediatricRestricted: boolean;
        wellnessSuggestions: unknown[];
        alerts: Array<{ severity: string; matchedIngredient: string }>;
        seasonalContext: { cityRegion: string };
      };
      assert.equal(report.pediatricRestricted, true);
      assert.equal(report.wellnessSuggestions.length, 0, 'Pediatric safety must apply via verified profileContext');
      assert.ok(
        report.alerts.some((a) => a.matchedIngredient.toLowerCase().includes('sesame')),
        'Sesame allergy alert must fire'
      );
      assert.ok(
        report.alerts.some((a) => a.matchedIngredient.toLowerCase().includes('fenugreek')),
        'Custom allergy stored inside declaredAllergies must also trigger safety alert'
      );
    } finally {
      setTokenVerifierForTesting(null);
      server.close();
    }
  });

  await test('9.3 Guest public routes work without auth and use neutral state only', async () => {
    const app = createApiApp();
    const server = http.createServer(app);
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    const addr = server.address() as AddressInfo;
    const baseUrl = `http://127.0.0.1:${addr.port}`;

    try {
      const learnRes = await fetch(`${baseUrl}/api/learn`);
      assert.equal(learnRes.status, 200);
      const learnBody = (await learnRes.json()) as { concepts: unknown[] };
      assert.equal(learnBody.concepts.length, 6);

      const samplesRes = await fetch(`${baseUrl}/api/samples`);
      assert.equal(samplesRes.status, 200);
      const samplesBody = (await samplesRes.json()) as { samples: Array<{ id: string }> };
      assert.ok(samplesBody.samples.length >= 3);

      const demoRes = await fetch(
        `${baseUrl}/api/samples/${encodeURIComponent(samplesBody.samples[0].id)}/demo?lang=en`
      );
      assert.equal(demoRes.status, 200);
      const demoReport = (await demoRes.json()) as {
        productName: string;
        pediatricRestricted: boolean;
        seasonalContext: { cityRegion: string };
      };
      assert.equal(demoReport.pediatricRestricted, false);
      assert.equal(demoReport.seasonalContext.cityRegion, 'Mumbai, Maharashtra, India');

      const missingDemo = await fetch(`${baseUrl}/api/samples/nonexistent_sample/demo`);
      assert.equal(missingDemo.status, 404);
    } finally {
      server.close();
    }
  });

  // ---------------------------------------------------------------------------
  // 10. GREETING, ONBOARDING HELPERS & FIRESTORE SECURITY RULES INVARIANTS
  // ---------------------------------------------------------------------------
  await test('10.1 Personalized greeting formats EN/HI FirstName and never derives from email', () => {
    assert.equal(extractFirstName('  Soham   Deshmukh  '), 'Soham');
    assert.equal(formatPersonalizedGreeting('Soham Deshmukh', 'en'), 'Namaste, Soham!');
    assert.equal(formatPersonalizedGreeting('अनिता शर्मा', 'hi'), 'नमस्ते, अनिता!');
    assert.equal(formatPersonalizedGreeting('', 'en'), null);
    assert.equal(formatPersonalizedGreeting('   ', 'hi'), null);
    assert.equal(formatPersonalizedGreeting(undefined, 'en'), null);

    // Ensure App.tsx passes firebaseUser.displayName ?? '' cleanly to OnboardingView without email splitting
    const appSource = fs.readFileSync(path.resolve(process.cwd(), 'src', 'App.tsx'), 'utf8');
    assert.ok(appSource.includes('initialDisplayName={firebaseUser.displayName ?? \'\'}'));
    const onboardingSource = fs.readFileSync(
      path.resolve(process.cwd(), 'src', 'components', 'onboarding', 'OnboardingView.tsx'),
      'utf8'
    );
    assert.ok(!onboardingSource.includes('email.split(\'@\')'), 'Onboarding must never derive displayName from email');
  });

  await test('10.2 Allergy merge/split preserves custom allergies cleanly in users/{uid}.declaredAllergies', () => {
    const merged = mergeAllergiesForFirestore(['sesame', 'Dairy'], ['Fenugreek', 'sesame', '  Mustard Oil  ']);
    assert.deepEqual(merged, ['sesame', 'dairy', 'Fenugreek', 'Mustard Oil']);

    const split = splitAllergiesForUi(merged);
    assert.deepEqual(split.standardAllergies, ['sesame', 'dairy']);
    assert.deepEqual(split.customAllergies, ['Fenugreek', 'Mustard Oil']);
  });

  await test('10.3 Hardened firestore.rules and firebase-blueprint.json enforce UID isolation and data boundaries', () => {
    const rulesSource = fs.readFileSync(path.resolve(process.cwd(), 'firestore.rules'), 'utf8');
    assert.ok(rulesSource.includes('allow read, write: if false;'), 'Root default-deny rule required');
    assert.ok(rulesSource.includes('allow list: if false;'), 'Collection listing on /users must be disabled');
    assert.ok(rulesSource.includes('request.auth.token.email_verified == true'), 'Verified email check required');
    assert.ok(rulesSource.includes('request.auth.uid == uid'), 'Strict UID ownership check required');
    assert.ok(rulesSource.includes('incoming().email == existing().email'), 'Immutable email check required');
    assert.ok(rulesSource.includes('incoming().createdAt == existing().createdAt'), 'Immutable createdAt check required');
    assert.ok(rulesSource.includes("!('imageBase64' in data.analysisSummary)"), 'Base64 product image exclusion required');
    assert.ok(rulesSource.includes('allow update: if false;'), 'Scan documents must be immutable once written');

    const blueprint = JSON.parse(
      fs.readFileSync(path.resolve(process.cwd(), 'firebase-blueprint.json'), 'utf8')
    ) as { entities?: Record<string, unknown>; firestore?: Record<string, unknown> };
    assert.ok(blueprint.entities?.UserProfileDoc);
    assert.ok(blueprint.entities?.UserScanDoc);
    assert.ok(blueprint.firestore?.['/users/{uid}']);
    assert.ok(blueprint.firestore?.['/users/{uid}/scans/{scanId}']);
  });

  // ---------------------------------------------------------------------------
  // 11. EVIDENCE PASSPORT, PROPERTY VERIFICATION & PERSONALIZATION TRANSPARENCY
  // ---------------------------------------------------------------------------
  await test('11.1 URL validation allows valid http/https links and blocks malformed, relative, javascript, or placeholder links', () => {
    assert.equal(
      validateSafeHttpUrl('https://niimh.nic.in/ebooks/echarak/'),
      'https://niimh.nic.in/ebooks/echarak/'
    );
    assert.equal(
      validateSafeHttpUrl('http://ayurveda.example-portal.gov.in/text?id=12'),
      'http://ayurveda.example-portal.gov.in/text?id=12'
    );
    assert.equal(validateSafeHttpUrl(undefined), null);
    assert.equal(validateSafeHttpUrl(''), null);
    assert.equal(validateSafeHttpUrl('   '), null);
    assert.equal(validateSafeHttpUrl('/relative/path'), null);
    assert.equal(validateSafeHttpUrl('javascript:alert(1)'), null);
    assert.equal(validateSafeHttpUrl('data:text/html,<script>'), null);
    assert.equal(validateSafeHttpUrl('https://example.com/verse/1'), null);
    assert.equal(validateSafeHttpUrl('http://localhost:3000/test'), null);
    assert.equal(validateSafeHttpUrl('not a url at all'), null);
  });

  await test('11.2 Verified primary-source, secondary dataset, and demo-unverified citations classify independently', () => {
    const identified = identifyIngredient('Turmeric');

    // Primary verified classical record
    const primaryRecord: ClassicalDravyaRecord = {
      canonicalId: 'haridra',
      displayName: 'Turmeric',
      displayNameHi: 'हल्दी',
      sanskritName: 'Haridra',
      sanskritNameHi: 'हरिद्रा',
      botanicalName: 'Curcuma longa',
      category: 'botanical_spice',
      culinaryRoleNote: 'Verified culinary note.',
      culinaryRoleNoteHi: 'सत्यापित पाक टिप्पणी।',
      properties: {
        rasa: ['Tikta', 'Katu'],
        rasaHi: ['तिक्त', 'कटु'],
        guna: ['Ruksha', 'Laghu'],
        gunaHi: ['रूक्ष', 'लघु'],
        virya: 'Ushna',
        viryaHi: 'उष्ण',
        vipaka: 'Katu',
        vipakaHi: 'कटु',
      },
      educationalSummary: 'Verified primary test summary.',
      educationalSummaryHi: 'सत्यापित प्राथमिक परीक्षण सारांश।',
      citations: [
        {
          evidenceId: 'test_primary_haridra',
          textName: 'Bhavaprakasha Nighantu',
          textNameHi: 'भावप्रकाश निघण्टु',
          section: 'Haritakyadi Varga',
          edition: 'Chaukhambha Bharati Academy Ed.',
          sthana: 'Purvakhanda',
          chapter: 'Haritakyadi Varga',
          passageId: 'Verse 196',
          sourceUrl: 'https://niimh.nic.in/ebooks/echarak/',
          licenseInfo: 'Academic citation record',
          sourceCategory: 'primary_classical',
          corpusTier: 'verified-reference',
          expertValidated: true,
          note: 'Expert verified primary citation.',
        },
      ],
    };

    const primaryInsight = verifyIngredientInsight(identified, primaryRecord, {
      inferenceMode: 'demo-ayurparam-adapter',
      modelId: 'bharatgenai/AyurParam-2.9B',
      candidateProperties: primaryRecord.properties,
      candidateClaims: [],
    });
    assert.equal(primaryInsight.evidenceStatus, 'verified-reference');
    const primaryPropMap = derivePropertyEvidenceMap(primaryInsight);
    assert.equal(primaryPropMap.rasa.status, 'verified-primary-source');
    assert.equal(primaryPropMap.guna.status, 'verified-primary-source');
    assert.equal(primaryPropMap.virya.status, 'verified-primary-source');
    assert.equal(primaryPropMap.vipaka.status, 'verified-primary-source');
    assert.equal(primaryPropMap.rasa.citations[0].passageId, 'Verse 196');
    assert.equal(
      validateSafeHttpUrl(primaryPropMap.rasa.citations[0].sourceUrl),
      'https://niimh.nic.in/ebooks/echarak/'
    );
    const primaryMeta = deriveMetadataVerification(primaryInsight);
    assert.equal(primaryMeta.botanicalStatus, 'verified-primary-source');
    assert.equal(primaryMeta.sanskritStatus, 'verified-primary-source');

    // Secondary dataset reference
    const secondaryRecord: ClassicalDravyaRecord = {
      ...primaryRecord,
      citations: [
        {
          ...primaryRecord.citations[0],
          evidenceId: 'test_secondary_haridra',
          textName: 'Ayurvedic Pharmacopoeia Dataset',
          textNameHi: 'आयुर्वेदिक फार्माकोपिया डेटासेट',
          sourceCategory: 'secondary_dataset',
          corpusTier: 'verified-reference',
          expertValidated: true,
        },
      ],
    };
    const secondaryInsight = verifyIngredientInsight(identified, secondaryRecord, {
      inferenceMode: 'demo-ayurparam-adapter',
      modelId: 'bharatgenai/AyurParam-2.9B',
      candidateProperties: secondaryRecord.properties,
      candidateClaims: [],
    });
    const secondaryPropMap = derivePropertyEvidenceMap(secondaryInsight);
    assert.equal(secondaryPropMap.rasa.status, 'secondary-dataset-reference');
    assert.equal(secondaryPropMap.vipaka.status, 'secondary-dataset-reference');

    // Bundled demo-unverified record must NEVER be marked verified
    const bundledHaridra = retrieveClassicalDravya('haridra')!;
    const demoInsight = verifyIngredientInsight(identified, bundledHaridra, {
      inferenceMode: 'demo-ayurparam-adapter',
      modelId: 'bharatgenai/AyurParam-2.9B',
      candidateProperties: bundledHaridra.properties,
      candidateClaims: [],
    });
    assert.equal(demoInsight.evidenceStatus, 'demo-unverified');
    const demoPropMap = derivePropertyEvidenceMap(demoInsight);
    assert.equal(demoPropMap.rasa.status, 'demo-unverified');
    assert.equal(demoPropMap.guna.status, 'demo-unverified');
    assert.equal(demoPropMap.virya.status, 'demo-unverified');
    assert.equal(demoPropMap.vipaka.status, 'demo-unverified');
    assert.equal(deriveMetadataVerification(demoInsight).botanicalStatus, 'demo-unverified');
  });

  await test('11.3 Independent per-property verification separates missing, invalid, cross-ingredient, and mixed properties', () => {
    // Live Saindhava corpus entry naturally has rasa, guna, virya (demo-unverified) and NO vipaka
    const salt = identifyIngredient('Rock Salt');
    const saindhavaRec = retrieveClassicalDravya('saindhava')!;
    const saindhavaInsight = verifyIngredientInsight(salt, saindhavaRec, {
      inferenceMode: 'demo-ayurparam-adapter',
      modelId: 'bharatgenai/AyurParam-2.9B',
      candidateProperties: {
        ...saindhavaRec.properties,
        // Even if model guesses vipaka, verificationService must reject missing vipaka
        vipaka: 'Madhura',
      },
      candidateClaims: [],
    });
    assert.equal(saindhavaInsight.propertyEvidence?.rasa.status, 'demo-unverified');
    assert.equal(saindhavaInsight.propertyEvidence?.virya.status, 'demo-unverified');
    assert.equal(saindhavaInsight.propertyEvidence?.vipaka.status, 'no-verified-reference');
    assert.equal(saindhavaInsight.propertyEvidence?.vipaka.values.length, 0);
    assert.equal(saindhavaInsight.propertiesSupported?.vipaka, undefined);

    // Mixed per-property evidenceIds on one ingredient, including invalid & cross-ingredient spoofing
    const ginger = identifyIngredient('Ginger');
    const mixedRecord: ClassicalDravyaRecord = {
      canonicalId: 'shunthi',
      displayName: 'Dry Ginger',
      displayNameHi: 'सोंठ',
      sanskritName: 'Shunthi',
      sanskritNameHi: 'शुण्ठी',
      botanicalName: 'Zingiber officinale',
      category: 'botanical_spice',
      properties: {
        rasa: ['Katu'],
        guna: ['Laghu', 'Snigdha'],
        virya: 'Ushna',
        vipaka: 'Madhura',
      },
      educationalSummary: 'Mixed per-property verification fixture.',
      educationalSummaryHi: 'मिश्रित गुण सत्यापन परीक्षण।',
      culinaryRoleNote: 'Culinary fixture.',
      culinaryRoleNoteHi: 'पाक परीक्षण।',
      propertyEvidenceIds: {
        rasa: ['mix_primary'],
        guna: ['mix_secondary'],
        virya: ['mix_demo'],
        // Cross-ingredient evidenceId ('demo_bpn_haridra' belongs to haridra) + nonexistent ID
        vipaka: ['demo_bpn_haridra', 'nonexistent_id_999'],
      },
      citations: [
        {
          evidenceId: 'mix_primary',
          textName: 'Charaka Samhita',
          textNameHi: 'चरक संहिता',
          section: 'Sutrasthana 27',
          sourceCategory: 'primary_classical',
          corpusTier: 'verified-reference',
          expertValidated: true,
          note: 'Verified primary.',
        },
        {
          evidenceId: 'mix_secondary',
          textName: 'Ayush Secondary Dataset',
          textNameHi: 'आयुष द्वितीयक डेटासेट',
          section: 'Monograph 12',
          sourceCategory: 'secondary_dataset',
          corpusTier: 'verified-reference',
          expertValidated: true,
          note: 'Secondary dataset.',
        },
        {
          evidenceId: 'mix_demo',
          textName: 'Demo Unverified Note',
          textNameHi: 'डेमो संदर्भ',
          section: 'Section A',
          sourceCategory: 'demo_reference',
          corpusTier: 'demo-unverified',
          expertValidated: false,
          note: 'Demo only.',
        },
      ],
    };

    const mixedInsight = verifyIngredientInsight(ginger, mixedRecord, {
      inferenceMode: 'demo-ayurparam-adapter',
      modelId: 'bharatgenai/AyurParam-2.9B',
      candidateProperties: mixedRecord.properties,
      candidateClaims: [],
    });

    assert.equal(mixedInsight.propertyEvidence?.rasa.status, 'verified-primary-source');
    assert.equal(mixedInsight.propertyEvidence?.guna.status, 'secondary-dataset-reference');
    assert.equal(mixedInsight.propertyEvidence?.virya.status, 'demo-unverified');
    assert.equal(
      mixedInsight.propertyEvidence?.vipaka.status,
      'no-verified-reference',
      'Cross-ingredient or nonexistent evidenceId must fall back to no-verified-reference'
    );
    assert.equal(mixedInsight.propertyEvidence?.vipaka.values.length, 0);
    // Because virya is demo-unverified, overall insight must NOT claim full verified-reference
    assert.equal(mixedInsight.evidenceStatus, 'demo-unverified');
  });

  await test('11.4 AnalysisSummaryOverview reports exact factual counts, alerts, OCR uncertainties, and no fabricated scores', () => {
    const confirmed = ['Turmeric', 'Rock Salt', 'Sesame Seeds', 'Maltodextrin', 'Unknown Spice XYZ'];
    const identified = identifyIngredients(confirmed);
    const insights = identified.map((item) => {
      const rec = retrieveClassicalDravya(item.canonicalId);
      return verifyIngredientInsight(item, rec, {
        inferenceMode: 'demo-ayurparam-adapter',
        modelId: 'bharatgenai/AyurParam-2.9B',
        candidateProperties: rec?.properties ?? null,
        candidateClaims: [],
      });
    });

    const profile = makeProfile({
      declaredAllergies: ['sesame'],
      dietaryPreferences: ['added_sugar_conscious'],
    });
    const alerts = evaluateSafetyAlerts(identified, profile);
    assert.ok(
      alerts.some((a) => a.severity === 'allergy' && a.matchedIngredient.toLowerCase().includes('sesame'))
    );

    const seasonal: SeasonalContext = {
      cityRegion: 'Pune, Maharashtra, India',
      locationName: 'Pune',
      locationRegion: 'Maharashtra',
      locationCountry: 'India',
      temperatureC: 31,
      humidityPercent: 45,
      precipitationMm: 0,
      windKph: 10,
      weatherCondition: 'Clear',
      weatherConditionHi: 'साफ मौसम',
      weatherCode: 0,
      lastUpdatedEpoch: 1764756000,
      weatherSource: 'weatherapi',
      backupProviderUsed: true,
      backupProviderStatus: 'configured',
      weatherUnavailable: false,
      seasonalContextSource: 'calendar-ritu',
      rituName: 'Grishma (Summer)',
      rituNameHi: 'ग्रीष्म ऋतु',
      rituSanskrit: 'ग्रीष्म',
      rituSummary: 'Warm summer.',
      rituSummaryHi: 'गर्म मौसम।',
      seasonalConsiderations: [],
      seasonalConsiderationsHi: [],
    };

    const summary = deriveAnalysisSummaryOverview({
      confirmedIngredients: confirmed,
      ingredientInsights: insights,
      alerts,
      seasonalContext: seasonal,
      sourceType: 'camera_upload',
      ocrMode: 'demo',
      ocrWarnings: ['Sample label text was blurred on line 3.'],
      ocrWarningsHi: ['नमूना लेबल पाठ पंक्ति 3 पर धुंधला था।'],
    });

    assert.equal(summary.totalSubmittedCount, 5);
    assert.equal(summary.recognizedIngredientCount, 4);
    assert.equal(summary.verifiedPrimaryIngredientCount, 0);
    assert.equal(summary.secondarySourceIngredientCount, 0);
    assert.equal(summary.demoUnverifiedIngredientCount, 3); // Turmeric, Rock Salt, Sesame Seeds
    assert.equal(summary.unknownOrNoReferenceCount, 2); // Maltodextrin (no ref), Unknown Spice XYZ (unrecognized)
    assert.equal(summary.declaredAllergyMatchCount, 1);
    assert.ok(summary.matchedAllergies.some((m) => m.toLowerCase().includes('sesame')));
    assert.equal(summary.seasonalWeatherAvailability, 'weatherapi-backup-live');
    assert.ok(summary.ocrUncertainties.some((w) => w.includes('blurred on line 3')));

    // Confirm summary contains no fabricated percentage or safety score fields
    const keys = Object.keys(summary);
    assert.ok(!keys.some((k) => /confidence|score|percent|rating/i.test(k)));

    // Verify helper fallback works cleanly on reports lacking analysisSummaryOverview
    const fallbackSummary = buildReportSummaryOverview({
      id: 'legacy_scan',
      createdAt: new Date().toISOString(),
      productName: 'Legacy Item',
      confirmedIngredients: confirmed,
      sourceType: 'manual_entry',
      runtimeMode: 'demo',
      corpusStatus: 'demo-unverified',
      semanticVerificationStatus: 'unavailable',
      modelUsed: 'bharatgenai/AyurParam-2.9B',
      pediatricRestricted: false,
      alerts,
      ingredientInsights: insights,
      seasonalContext: seasonal,
      wellnessSuggestions: [],
      limitationsAndUncertainty: [],
      limitationsAndUncertaintyHi: [],
    });
    assert.equal(fallbackSummary.recognizedIngredientCount, 4);
    assert.equal(fallbackSummary.declaredAllergyMatchCount, 1);
  });

  await test('11.5 Personalization transparency exposes ONLY active context used, keeps PII private, and includes real sourceIds', () => {
    const turmeric = identifyIngredient('Turmeric');
    const rec = retrieveClassicalDravya(turmeric.canonicalId)!;
    const insight = verifyIngredientInsight(turmeric, rec, {
      inferenceMode: 'demo-ayurparam-adapter',
      modelId: 'bharatgenai/AyurParam-2.9B',
      candidateProperties: rec.properties,
      candidateClaims: [],
    });

    const warmSeason: SeasonalContext = {
      cityRegion: 'Mumbai, Maharashtra, India',
      locationName: 'Mumbai',
      locationRegion: 'Maharashtra',
      locationCountry: 'India',
      temperatureC: 33,
      humidityPercent: 60,
      precipitationMm: 0,
      windKph: 12,
      weatherCondition: 'Clear',
      weatherConditionHi: 'साफ मौसम',
      weatherCode: 0,
      lastUpdatedEpoch: 1764756000,
      weatherSource: 'open-meteo',
      backupProviderUsed: false,
      backupProviderStatus: 'configured',
      weatherUnavailable: false,
      seasonalContextSource: 'calendar-ritu',
      rituName: 'Grishma (Summer)',
      rituNameHi: 'ग्रीष्म ऋतु',
      rituSanskrit: 'ग्रीष्म',
      rituSummary: 'Summer summary.',
      rituSummaryHi: 'ग्रीष्म सारांश।',
      seasonalConsiderations: [],
      seasonalConsiderationsHi: [],
    };

    const profile = makeProfile({
      displayName: 'PrivateUserName',
      email: 'private-secret@example.com',
      uid: 'uid_secret_123',
      ageBand: '31_45', // neutral adult band -> must NOT appear as used rule
      previouslyAssessedPrakriti: 'unknown', // unknown -> must NOT appear as used rule
      declaredAllergies: ['peanut'],
      dietaryPreferences: ['vegetarian'],
    });

    const suggestions = buildPersonalizedSuggestions([insight], warmSeason, profile);
    assert.ok(suggestions.length > 0);
    const warmTip = suggestions.find((s) => s.title.includes('warming spices'));
    assert.ok(warmTip, 'Warming spice suggestion should fire for Turmeric at 33°C');
    assert.ok(warmTip.factorCategories?.includes('traditional_textual'));
    assert.ok(warmTip.factorCategories?.includes('meteorological'));
    assert.ok(
      warmTip.sourceIds?.includes('demo_bpn_haridra'),
      'Suggestion must list real sourceId from matching ingredient citation'
    );

    const transparency = buildPersonalizationTransparency(
      [insight],
      warmSeason,
      profile,
      suggestions,
      []
    );
    assert.equal(transparency.contextUsed.ageBandUsed, null, 'Neutral 31_45 age band must remain null');
    assert.equal(transparency.contextUsed.prakritiUsed, null, 'Unknown Prakriti must remain null');
    assert.deepEqual(transparency.contextUsed.declaredAllergiesUsed, ['peanut']);
    assert.deepEqual(transparency.contextUsed.dietaryPreferencesUsed, ['vegetarian']);
    assert.equal(transparency.contextUsed.temperatureInfluencedSuggestion, true);

    const serialized = JSON.stringify({ suggestions, transparency });
    assert.ok(!serialized.includes('private-secret@example.com'), 'Email must never leak');
    assert.ok(!serialized.includes('uid_secret_123'), 'UID must never leak');
    assert.ok(!serialized.includes('PrivateUserName'), 'Display name must never leak');

    // Pediatric override test: under_18 suppresses suggestions and sets pediatricSafetyApplied
    const minorProfile = makeProfile({ ageBand: 'under_18' });
    const minorSuggestions = buildPersonalizedSuggestions([insight], warmSeason, minorProfile);
    assert.equal(minorSuggestions.length, 0);
    const minorTransparency = buildPersonalizationTransparency(
      [insight],
      warmSeason,
      minorProfile,
      minorSuggestions,
      []
    );
    assert.equal(minorTransparency.contextUsed.ageBandUsed, 'under_18');
    assert.equal(minorTransparency.contextUsed.pediatricSafetyApplied, true);
  });

  await test('11.6 Bilingual EN and HI Evidence Passport strings are complete and free of em-dashes and semi-colons', () => {
    const en = getStrings('en');
    const hi = getStrings('hi');

    assert.equal(en.results.analysisSummaryTitle, 'Your Analysis Summary');
    assert.equal(hi.results.analysisSummaryTitle, 'आपका विश्लेषण सारांश');
    assert.equal(en.results.whySeeingTitle, 'Why am I seeing these suggestions?');
    assert.equal(hi.results.whySeeingTitle, 'आपको ये सुझाव क्यों दिखाई दे रहे हैं?');
    assert.equal(en.results.viewOriginalSourceBtn, 'View Original Source');
    assert.equal(hi.results.viewOriginalSourceBtn, 'मूल स्रोत देखें');
    assert.equal(en.results.propStatusVerifiedPrimary, 'Verified primary-source evidence');
    assert.equal(en.results.propStatusSecondaryDataset, 'Secondary dataset reference');
    assert.equal(en.results.propStatusDemoUnverified, 'Unverified/demo record');
    assert.equal(en.results.propStatusNoReference, 'No verified reference available');

    for (const resultsStrings of [en.results, hi.results]) {
      const serialized = JSON.stringify(resultsStrings);
      assert.ok(!serialized.includes('—'), 'Results copy must not contain em-dashes');
      assert.ok(!serialized.includes(';'), 'Results copy must not contain semi-colons');
    }
  });

  await test('11.7 ResultsView never implies demo endpoint represents live AyurParam inference and cross-user isolation holds', () => {
    const resultsViewSource = fs.readFileSync(
      path.resolve(process.cwd(), 'src', 'components', 'results', 'ResultsView.tsx'),
      'utf8'
    );
    assert.ok(
      resultsViewSource.includes('Demo Reference Adapter (No Live'),
      'Demo runtimeMode must explicitly state No Live Inference'
    );
    assert.ok(
      resultsViewSource.includes('Sample Demo Endpoint'),
      'Sample preset report must explicitly indicate Sample Demo Endpoint'
    );

    const userASanitized = sanitizeProfileContext(
      { declaredAllergies: ['peanut'], ageBand: '31_45' },
      'user_a_uid',
      'a@example.com'
    );
    const userBSanitized = sanitizeProfileContext(
      { declaredAllergies: ['dairy'], ageBand: '60_plus' },
      'user_b_uid',
      'b@example.com'
    );
    assert.notEqual(userASanitized.uid, userBSanitized.uid);
    assert.deepEqual(userASanitized.declaredAllergies, ['peanut']);
    assert.deepEqual(userBSanitized.declaredAllergies, ['dairy']);
  });

  console.log(`\nCompleted: ${passed} test(s) passed.`);
}

main();



