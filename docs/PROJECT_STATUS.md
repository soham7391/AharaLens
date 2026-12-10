# AharaLens Project Status & Roadmap

Verified against source code and executed commands on **2026-12-10**.

---

## 1. Detailed Implementation Status

| Feature / Area | Status | Codebase & Test Evidence |
| --- | --- | --- |
| React/TypeScript frontend & Node.js/Express backend | **COMPLETED AND TESTED** | `src/`, `server.ts`, `server/app.ts`; passes `npm run build`, `npm run lint`, and API integration tests |
| Home, Scan, Results, Learn & Profile views (+ Landing & Onboarding) | **COMPLETED AND TESTED** | Implemented across `src/components/*` and `src/App.tsx`; compiles and type-checks with helper/route tests |
| Report Issue government complaint guidance page | **COMPLETED AND TESTED** | `src/components/report/ReportIssueView.tsx`, `src/data/reportIssueGuidance.ts`; tests `7.1`–`7.3` pass |
| Firebase Authentication (Google Sign-In) | **IMPLEMENTED BUT PARTIALLY TESTED** | `src/firebase.ts` and `src/App.tsx` implement `GoogleAuthProvider`; live popup sign-in in deployed browsers requires manual E2E check |
| Firestore profile & scan-history persistence | **IMPLEMENTED BUT PARTIALLY TESTED** | `src/services/userFirestoreService.ts` implements UID-scoped CRUD and full account deletion; live Firestore write/delete round-trips remain manual |
| User-specific security rules & backend authentication | **IMPLEMENTED BUT PARTIALLY TESTED** | `firestore.rules` passes `@firebase/eslint-plugin-security-rules`, `requireFirebaseAuth` tested in `9.1`–`9.3` & `11.7`, rules invariants checked in `10.3`; live multi-user Firestore Emulator cross-access verification remains pending |
| OCR and ingredient extraction | **IMPLEMENTED BUT PARTIALLY TESTED** | `server/services/ocrService.ts` parses pasted text & samples and defines `OCR_SERVICE_URL` adapter; live external image OCR is unconnected (`OCR_SERVICE_URL` unset) |
| Multi-match ingredient identification & allergen checks | **COMPLETED AND TESTED** | `ingredientIdentificationService.ts` & `safetyService.ts`; compound, exclusion, cross-contact, unknown, and pediatric tests `1.1`–`2.6` pass |
| AyurParam-2.9B integration | **IMPLEMENTED BUT PARTIALLY TESTED** | `ayurParamAdapter.ts` (concurrency queue, retries, cache, fail-explicit live mode) passes mock-HTTP tests `5.1`–`5.3`; **live GPU inference has not run (`AYURPARAM_API_URL` unset)** |
| Classical corpus & evidence retrieval | **IMPLEMENTED BUT PARTIALLY TESTED** | `classicalCorpus.ts` & `classicalTextService.ts` provide 21 entries / 22 `evidenceId`s, but **all entries are `demo-unverified` (`expertValidated: false`)** |
| Ingredient Evidence Passport | **COMPLETED AND TESTED** | `IngredientEvidencePassportCard.tsx`, `evidencePassport.ts`, `verificationService.ts`; tests `11.1`–`11.3` verify per-property independence, missing fields, ID checks, and URL validation |
| Your Analysis Summary | **COMPLETED AND TESTED** | `AnalysisSummarySection.tsx` & `deriveAnalysisSummaryOverview`; test `11.4` and live `/api/samples/:id/demo` check verify exact factual counts and zero confidence percentages |
| Why Am I Seeing These Suggestions | **COMPLETED AND TESTED** | `WhySeeingThisSection.tsx` & `buildPersonalizationTransparency`; test `11.5` confirms non-PII context exposure, real `sourceIds`, and pediatric gating |
| Independent semantic verification | **PENDING** | `MultilingualNliVerifierStub` (`semanticVerifierInterface.ts`) explicitly returns `unavailable`; `SEMANTIC_VERIFIER_URL` is unconnected |
| Open-Meteo & WeatherAPI fallback | **COMPLETED AND TESTED** | Live Open-Meteo (`27.2°C`) and live WeatherAPI.com (`27.9°C`, Mumbai HTTP `200`) both verified on `2026-12-10`; failover & request coalescing tests `6.1`–`6.9` pass |
| Ritu/weather contextual personalization | **COMPLETED AND TESTED** | `weatherService.ts`, `personalizationService.ts`, `safetyService.ts`; tests `2.5`, `2.6`, `6.5`, `6.7`, `11.5` pass |
| Hindi & English interface | **COMPLETED AND TESTED** | `src/i18n/translations.ts` covers all UI views cleanly; tests `7.2` and `11.6` pass |
| Hindi/English offline Learn audio | **COMPLETED AND TESTED** | All 12 MP3 files (`en/` & `hi/`, >50KB each) exist in `public/audio/learn/` with `LEARN_AUDIO_MANIFEST` and `LearnAudioController`; tests `8.1`–`8.3` pass |
| Animated AharaLens bilingual wordmark | **PENDING** | Header renders static brand text (`AppShell.tsx`); no animated bilingual wordmark exists |
| Open Food Facts integration | **PENDING** | No Open Food Facts API client or barcode/product lookup exists in codebase |
| USDA nutrition enrichment | **PENDING** | No USDA FoodData Central client or enrichment pipeline exists |
| Automated Prakriti assessment | **PENDING** | Not implemented; profile only accepts optional self-reported `previouslyAssessedPrakriti` until an authorized methodology is chosen |

---

## 2. Verification & Test Breakdown (`2026-12-10`)

- **Automated Test Suite (`npm test`)**: **49 passed, 0 failed** (`tsx server/tests/runTests.ts`).
- **Production Bundle (`npm run build`)**: **Passed** (`vite build`).
- **TypeScript Type Check (`npm run lint`)**: **Passed** (`tsc --noEmit`, 0 errors).
- **Security Rules Static Lint (`npx eslint firestore.rules`)**: **Passed** (`@firebase/eslint-plugin-security-rules`, 0 issues).
- **Real External API Calls Tested**:
  - `GET /api/weather` & `npm run check:integrations -- --server http://127.0.0.1:3000` calling live Open-Meteo returned Mumbai readings (`HTTP 200`, `27.2°C`, `72%` humidity, `weatherSource: "open-meteo"`).
  - `GET /api/diagnostics/integrations?probeWeather=true` calling live `https://api.weatherapi.com/v1/current.json` inside the server runtime returned live Mumbai readings (`HTTP 200`, `27.9°C`, `59%` humidity, `0mm` precip, `9.7 km/h` wind, `"Smoky haze"`, `weatherSource: "weatherapi"`).
  - `GET /api/samples/sample_turmeric_ginger_tea/demo?lang=hi` returned live `demo-unverified` passport structure and Open-Meteo seasonal context.
- **Untested Against Live External Services**:
  - Live `AyurParam-2.9B` GPU inference (`AYURPARAM_API_URL` unset).
  - Live external image OCR (`OCR_SERVICE_URL` unset).
  - Live independent NLI verifier (`SEMANTIC_VERIFIER_URL` unconnected).
  - Automated multi-user browser/Firestore Emulator E2E tests for Google Sign-In, Firestore CRUD, and cross-user isolation.

---

## 3. Prioritized Roadmap

### P0 — Critical (Required Before Production Launch)
1. **Live `AyurParam-2.9B` GPU Inference**: Deploy hosted endpoint, configure `AYURPARAM_MODE=live`, `AYURPARAM_API_URL`, and `AYURPARAM_MODEL_ID`, and execute live smoke tests.
2. **Verified Classical Source Corpus**: Replace all 21 `demo-unverified` entries with properly licensed primary/secondary editions, verse/passage IDs, reviewed glosses, valid external URLs, and scholar validation (`expertValidated: true`).
3. **Live OCR & Real Label-Image Testing**: Connect `OCR_SERVICE_URL` (+ `OCR_SERVICE_KEY` if needed) and verify front/back packaged food photo extraction.
4. **Independent Semantic Verifier**: Connect a live multilingual NLI service behind `MultilingualNliVerifierStub` (`SEMANTIC_VERIFIER_URL`) to verify entailment/contradiction independently of AyurParam.
5. **Final Multi-User Security Verification**: Run two-account end-to-end tests against live Cloud Firestore / Firestore Emulator confirming cross-user read/write denial, guest restrictions, and deployed rules parity.

### P1 — Product Completion
1. **Verified Source-Link Audit on Populated Corpus**: Validate `"View Original Source"` links once authentic primary/secondary URLs are added to `classicalCorpus.ts`.
2. **Firebase Persistence & Profile E2E Walkthrough**: Verify Google Sign-In, one-time onboarding, scan history persistence across devices, and full Firestore deletion in a live browser session.
3. **Real Product Lookup Integration (Open Food Facts)**: Optional packaged barcode/product lookup if prioritized for Phase 2.

### P2 — Future Improvements
1. **Animated AharaLens Bilingual Wordmark** in header/landing (respecting `prefers-reduced-motion`).
2. **Validated Prakriti Assessment** only after selecting an authorized, clinically safe methodology.
3. **USDA Nutrition Enrichment** for structured macro/micronutrient context separate from classical Dravyaguna records.
4. **Google Search Grounding / Research Discovery** (strictly internal or clearly separated from primary classical corpus records).
5. **Further Accessibility & Learning Improvements** (interactive audio speed/scrubber controls, keyboard focus refinements).
