# AharaLens — Ayurvedic Food Ingredient Intelligence

**AharaLens** is the team's bilingual (English / Hindi) packaged food literacy platform. It helps users capture or enter packaged food ingredient labels, catch allergens and dietary restrictions deterministically, inspect evidence-grounded classical Ayurvedic *Dravyaguna* properties (*Rasa*, *Guna*, *Virya*, *Vipaka*) per property, and view seasonal *Ritucharya* context paired with local weather.

> **Current Operating Notice**: AharaLens provides educational food literacy only. It is **not** a medical device, does **not** diagnose *Prakriti*, does **not** display fabricated safety scores, and currently ships with a **`DEMO / UNVERIFIED`** classical corpus (`21` entries / `22` citations). Live `AyurParam-2.9B` inference, live image OCR, and independent NLI semantic verification are **not** connected out of the box.

> **Detailed Documentation**: [Environment Setup & Credentials (`docs/ENVIRONMENT_SETUP.md`)](docs/ENVIRONMENT_SETUP.md) · [Detailed Feature Status & Roadmap (`docs/PROJECT_STATUS.md`)](docs/PROJECT_STATUS.md) · [Sources & Licenses (`SOURCES.md`)](SOURCES.md) · [MIT License (`LICENSE`)](LICENSE)

---

## 1. Project Overview

### Purpose & Problem Statement
Packaged food labels combine whole culinary spices, modern industrial additives, compound ingredients (such as `"Wheat and Soy Flour"`), misleading food analogies (such as `"Soy Milk"` or `"Peanut Butter"`), and cross-contact warnings (`"May contain..."`). Users interested in Ayurvedic dietary literacy struggle to separate marketing claims from authentic textual context while avoiding personal allergens. AharaLens solves this by isolating deterministic safety checks from classical *Dravyaguna* literacy and labeling every source record transparently.

### Core User Workflow
**Scan -> Identify -> Interpret -> Verify -> Personalize**
1. **Scan**: Upload/capture front and back label photos (optional external OCR), paste raw text, or preview sample labels, followed by a mandatory user confirmation gate (`userConfirmed: true`).
2. **Identify**: Multi-match parsing detects allergens, compound ingredients, cross-contact statements, modern nutrition indicators (`yes` / `no` / `unknown`), and unmapped additives.
3. **Interpret**: `server/services/ayurParamAdapter.ts` targets **`bharatgenai/AyurParam-2.9B`** (the required Ayurveda core model, with zero general-purpose LLM substitution) conditioned strictly on retrieved classical records via **Classical Text RAG** (`classicalTextService.ts`).
4. **Verify**: `verificationService.ts` independently verifies each *Dravyaguna* property (`rasa`, `guna`, `virya`, `vipaka`), checks `evidenceId` ownership, strips disallowed medical/curative claims, and separates `verified-primary-source`, `secondary-dataset-reference`, `demo-unverified`, and `no-verified-reference`.
5. **Personalize**: `personalizationService.ts` + `weatherService.ts` + `safetyService.ts` combine local weather, traditional *Ritu* calendar guidance, dietary preferences, declared allergies, and the mandatory `under_18` pediatric safety guard, surfacing full provenance in **Your Analysis Summary**, **Ingredient Evidence Passports**, and **Why Am I Seeing These Suggestions?**.

### Safety Boundaries & Languages
- **Medical & Safety Boundaries**: Classical references never override allergy, cross-contact, dietary, or `under_18` pediatric restrictions. Missing properties (such as `saindhava.vipaka`) are withheld rather than inferred.
- **English & Hindi Support**: Complete bilingual UI, ingredient passports, analysis summaries, FSSAI reporting guidance, and bundled offline **Learn** MP3 audio across English and Hindi.

### Technology Stack
- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Vite 8, Lucide Icons, Firebase Web SDK (`firebase`)
- **Backend**: Node.js 22, Express 4, `tsx`, `firebase-admin`
- **AI Adapter**: External HTTP adapter for `bharatgenai/AyurParam-2.9B` (OpenAI-compatible or custom JSON) + reserved NLI stub (`semanticVerifierInterface.ts`)
- **Weather**: Open-Meteo primary API + WeatherAPI.com automatic backup + *Ritu* calendar mapping
- **Auth & Persistence**: Firebase Authentication (Google Sign-In) + UID-scoped Cloud Firestore (`users/{uid}` and immutable `users/{uid}/scans/{scanId}`)

---

## 2. Implementation Status

Statuses reflect verified codebase state and executed tests on **2026-12-10**. See [docs/PROJECT_STATUS.md](docs/PROJECT_STATUS.md) for detailed evidence.

| Feature / Area | Status | Notes |
| --- | --- | --- |
| React/TypeScript frontend & Node.js backend | **COMPLETED AND TESTED** | `npm run build` and `npm run lint` pass |
| Home, Scan, Results, Learn & Profile views | **COMPLETED AND TESTED** | Plus `LandingView` & one-time `OnboardingView` |
| Report Issue government complaint guidance page | **COMPLETED AND TESTED** | Official FSSAI FoSCoS links, checklist & 7 steps (`7.1`–`7.3`) |
| Firebase Authentication (Google Sign-In) | **IMPLEMENTED BUT PARTIALLY TESTED** | Client Google OAuth flow implemented; live browser popup E2E pending |
| Firestore profile & scan-history persistence | **IMPLEMENTED BUT PARTIALLY TESTED** | `userFirestoreService.ts` CRUD + delete implemented; live round-trip E2E pending |
| User-specific security rules & backend authentication | **IMPLEMENTED BUT PARTIALLY TESTED** | `firestore.rules` lints cleanly; backend Bearer checks pass (`9.1`–`9.3`, `10.3`, `11.7`); live multi-user Firestore Emulator test pending |
| OCR and ingredient extraction | **IMPLEMENTED BUT PARTIALLY TESTED** | Text/sample parsing works; `OCR_SERVICE_URL` image OCR untested (`NOT SET`) |
| Multi-match ingredient identification & allergen checks | **COMPLETED AND TESTED** | Compound matches, exclusions & cross-contact (`1.1`–`2.6`) |
| AyurParam-2.9B integration | **IMPLEMENTED BUT PARTIALLY TESTED** | Adapter, queue, retries, cache & fail-explicit live error tested via mock server (`5.1`–`5.3`); **no live GPU inference run yet** |
| Classical corpus & evidence retrieval | **IMPLEMENTED BUT PARTIALLY TESTED** | 21 records / 22 `evidenceId`s operational, **100% `demo-unverified` (`expertValidated: false`)** |
| Ingredient Evidence Passport | **COMPLETED AND TESTED** | Independent per-property verification & URL validation (`11.1`–`11.3`) |
| Your Analysis Summary | **COMPLETED AND TESTED** | Exact counts & zero confidence/safety scores (`11.4`) |
| Why Am I Seeing These Suggestions? | **COMPLETED AND TESTED** | Exposes only active non-PII context & real `sourceIds` (`11.5`) |
| Independent semantic verification | **PENDING** | `MultilingualNliVerifierStub` unconnected (`status: 'unavailable'`) |
| Open-Meteo & WeatherAPI fallback | **COMPLETED AND TESTED** | Open-Meteo and WeatherAPI.com both verified live for Mumbai (`HTTP 200`); failover & coalescing tests `6.1`–`6.9` pass |
| Ritu/weather contextual personalization | **COMPLETED AND TESTED** | Calendar Ritu + profile safety guards (`2.5`–`2.6`, `6.5`, `6.7`, `11.5`) |
| Hindi and English interface | **COMPLETED AND TESTED** | Verified across all views (`7.2`, `11.6`) |
| Hindi/English offline Learn audio | **COMPLETED AND TESTED** | All 12 EN & HI MP3 files bundled + controller tests (`8.1`–`8.3`) |
| Animated AharaLens bilingual wordmark | **PENDING** | Static brand header currently rendered in `AppShell.tsx` |
| Open Food Facts integration | **PENDING** | Not implemented |
| USDA nutrition enrichment | **PENDING** | Not implemented |
| Automated Prakriti assessment | **PENDING** | Disabled pending validated, authorized methodology |

---

## 3. Testing & Verification

Executed on **2026-12-10**:

- **`npm test` (`tsx server/tests/runTests.ts`)**: **49 passed, 0 failed** (covers ingredient/allergen matching, pediatric/safety filters, verification ID checks, AyurParam fail-explicit/mock server tests, Open-Meteo/WeatherAPI failover mocks, concurrent weather request deduplication, integration diagnostic status rules, Report Issue guidance, all 12 offline MP3 assets, Firebase token enforcement, security rule invariants, Evidence Passport, Analysis Summary, personalization transparency, and bilingual UI strings).
- **`npm run build` (`vite build`)**: **Passed**.
- **`npm run lint` (`tsc --noEmit`)**: **Passed** (`0` TypeScript errors).
- **Real External API Tests**:
  - Live **Open-Meteo** lookup for `Mumbai, Maharashtra, India` succeeded (`HTTP 200`, `weatherSource: "open-meteo"`, `27.2°C`, `72%` humidity).
  - Live **WeatherAPI.com** (`https://api.weatherapi.com/v1/current.json`) lookup executed inside the running server runtime for `Mumbai, Maharashtra, India` succeeded (`HTTP 200`, `27.9°C`, `59%` humidity, `0mm` precip, `9.7 km/h` wind, `"Smoky haze"`).
  - Verified via **`npm run check:integrations -- --server http://127.0.0.1:3000`** (`GET /api/diagnostics/integrations?probeWeather=true`).
- **Untested Against Live External Infrastructure**:
  - Live `AyurParam-2.9B` GPU inference (`AYURPARAM_API_URL` unset).
  - Live external image OCR (`OCR_SERVICE_URL` unset) and independent NLI verifier (`SEMANTIC_VERIFIER_URL` unconnected).
  - Live multi-user Firebase Authentication & Firestore cross-account read/write E2E tests in browser/emulator.

---

## 4. Environment & Infrastructure Summary

Full variable-by-variable details live in **[docs/ENVIRONMENT_SETUP.md](docs/ENVIRONMENT_SETUP.md)**. Below is the quick reference discovered across `.env.example`, `server.ts`, `vite.config.ts`, `server/services/*.ts`, and `firebase-applet-config.json` (`import.meta.env` is unused in `src/`):

| Variable | Purpose | Current default | Required or optional | Where to configure | Current status |
| --- | --- | --- | --- | --- | --- |
| `APP_URL` | Hosted public origin URL | `"MY_APP_URL"` | Optional | Platform / `.env` | **SET** (`UNKNOWN / PLATFORM-MANAGED` value) |
| `PORT` | HTTP server listening port | `"3000"` | Optional | `.env` / host | **SET** |
| `NODE_ENV` | `development` vs `production` static serving | Runtime-managed | Optional | CLI / host / Docker | **SET** |
| `DISABLE_HMR` | Disables Vite HMR when `"true"` | Unset | Optional | AI Studio / host | **NOT SET** |
| `AYURPARAM_MODE` | `"demo"` or `"live"` inference mode | `"demo"` | Optional | `.env` / secrets | **NOT SET** (defaults to `demo`) |
| `AYURPARAM_API_URL` | External `AyurParam-2.9B` inference URL | `""` | **Required for `live`** | `.env` / secrets | **NOT SET** |
| `AYURPARAM_API_KEY` | Bearer token for `AYURPARAM_API_URL` | `""` | Optional | `.env` / secrets | **NOT SET** |
| `AYURPARAM_MODEL_ID` | Model ID sent in requests | `"bharatgenai/AyurParam-2.9B"` | Optional | `.env` / secrets | **NOT SET** (uses default) |
| `AYURPARAM_API_FORMAT` | `"openai"` or `"custom"` payload | `"openai"` | Optional | `.env` / secrets | **NOT SET** (uses default) |
| `AYURPARAM_TIMEOUT_MS` | Per-request timeout (ms) | `"15000"` | Optional | `.env` / secrets | **NOT SET** (uses default) |
| `AYURPARAM_MAX_CONCURRENCY` | Max parallel inference requests | `"2"` | Optional | `.env` / secrets | **NOT SET** (uses default) |
| `AYURPARAM_MAX_RETRIES` | Retries on `429`/`5xx`/network errors | `"2"` | Optional | `.env` / secrets | **NOT SET** (uses default) |
| `AYURPARAM_RETRY_DELAY_MS` | Retry backoff base (ms) | `"300"` | Optional | `.env` / secrets | **NOT SET** (uses default) |
| `AYURPARAM_CACHE_TTL_MS` | Inference cache TTL (ms) | `"300000"` | Optional | `.env` / secrets | **NOT SET** (uses default) |
| `OCR_SERVICE_URL` | External packaged-label OCR URL | `""` | Optional | `.env` / secrets | **NOT SET** |
| `OCR_SERVICE_KEY` | Bearer token for OCR endpoint | `""` | Optional | `.env` / secrets | **NOT SET** |
| `WEATHERAPI_API_KEY` | WeatherAPI.com backup provider key | `""` | Optional | `.env` / AI Studio Secrets | **SET** in server runtime (`CONNECTED` for Mumbai); unset in isolated shell |
| `WEATHER_TIMEOUT_MS` | Weather HTTP timeout (ms) | `"5000"` | Optional | `.env` / config | **NOT SET** (uses default) |
| `WEATHER_CACHE_TTL_MS` | Per-city weather cache TTL (ms) | `"720000"` | Optional | `.env` / config | **NOT SET** (uses default) |
| `SEMANTIC_VERIFIER_URL` | Reserved NLI verifier URL (stubbed) | `""` | Optional | `.env` / secrets | **NOT SET** |
| `firebase-applet-config.json` | Public Firebase Web SDK config + `projectId` + `firestoreDatabaseId` | Provisioned JSON | **Required** | AI Studio Firebase | **SET / PLATFORM-MANAGED** |

### Current AyurParam Development Configuration & Live Switch
Default values verified in `.env.example` and `server/services/ayurParamAdapter.ts`:
`AYURPARAM_MODE=demo`, `AYURPARAM_API_URL=""`, `AYURPARAM_API_KEY=""`, `AYURPARAM_MODEL_ID="bharatgenai/AyurParam-2.9B"`, `AYURPARAM_API_FORMAT="openai"`, `AYURPARAM_TIMEOUT_MS="15000"`, `AYURPARAM_MAX_CONCURRENCY="2"`, `AYURPARAM_MAX_RETRIES="2"`, `AYURPARAM_RETRY_DELAY_MS="300"`, `AYURPARAM_CACHE_TTL_MS="300000"`.

When switching to the real GPU server:
1. Set `AYURPARAM_MODE=live`.
2. Set `AYURPARAM_API_URL` to the full OpenAI-compatible `/v1/chat/completions` endpoint.
3. Set `AYURPARAM_MODEL_ID` to the exact model identifier served by the endpoint.
4. Set `AYURPARAM_API_KEY` only if the endpoint enforces Bearer auth.
5. Keep `AYURPARAM_API_FORMAT=openai` for OpenAI-compatible servers.
6. Set `HF_TOKEN` on the **GPU hosting server only** if needed to download the gated Hugging Face weights (never confuse `HF_TOKEN` with `AYURPARAM_API_KEY`).

Setting `AYURPARAM_MODE=live` without `AYURPARAM_API_URL` explicitly fails (`HTTP 503 ENDPOINT_UNCONFIGURED`), never falling back silently to demo mode. See [docs/ENVIRONMENT_SETUP.md](docs/ENVIRONMENT_SETUP.md) for the genuine AyurParam smoke test steps, Firebase security isolation notes, and Weather failover details (Open-Meteo primary -> WeatherAPI.com backup -> Calendar Ritu fallback, default city `Mumbai, Maharashtra, India`, 12-minute cache).

---

## 5. Remaining Work / Team Roadmap

- **P0 — Critical**:
  - Live `AyurParam-2.9B` GPU inference connection & smoke test.
  - Replace all 21 `demo-unverified` records with licensed, scholar-validated primary/secondary corpus entries (`expertValidated: true`).
  - Connect live OCR (`OCR_SERVICE_URL`) and test real packaged food label photos.
  - Connect independent multilingual NLI semantic verifier (`SEMANTIC_VERIFIER_URL`).
  - Run final live multi-user Firebase security & cross-account isolation tests.
- **P1 — Product Completion**:
  - Validate source links across populated verified corpus entries.
  - Complete live browser E2E verification for Firebase persistence, profile updates, and account deletion.
  - Real product lookup integration (Open Food Facts), if prioritized.
- **P2 — Future Improvements**:
  - Validated Prakriti assessment (only with an authorized methodology).
  - Google Search-based internal research discovery, USDA nutrition enrichment, animated AharaLens bilingual wordmark, and accessibility/learning refinements.

*(Already completed and verified: Evidence Passports, Your Analysis Summary, Why Am I Seeing These Suggestions?, and all 12 EN/HI offline Learn MP3 audio assets.)*

---

## 6. Contribution & Team Handoff

### Setup & Safe Local Workflow
1. **Install & Run**:
   ```bash
   npm install
   cp .env.example .env   # keep .env local and untracked
   npm run dev            # starts Express + Vite on port 3000
   ```
2. **Pre-Commit Verification**: Always run `npm test`, `npm run lint`, and `npm run build` before committing.
3. **Secrets & Privacy Rules**: Never commit `.env`, API keys, `HF_TOKEN`, service-account JSONs, `.data/`, model weights, or user label photos (`.gitignore` excludes these patterns).
4. **Credentials to Request**: Obtain `AYURPARAM_API_URL` / `AYURPARAM_API_KEY` from the GPU host owner, `OCR_SERVICE_URL` / `OCR_SERVICE_KEY` from the OCR team, `WEATHERAPI_API_KEY` from WeatherAPI.com if backup failover is enabled, and confirm your Google account has access to the shared Firebase project when testing auth/Firestore.
5. **Work Split**:
   - *Shared*: `src/types/ayurveda.ts`, `.env.example`, `firestore.rules`, `README.md`, and regression test suite (`server/tests/runTests.ts`).
   - *Individual*: GPU inference hosting & `AyurParam` live integration, classical text licensing/curation, OCR backend integration, NLI semantic verifier integration, and Phase 2 lookup/enrichment features.

### Next Immediate Task: AyurParam Live Integration
- [ ] Provision external GPU host running `bharatgenai/AyurParam-2.9B` (configure `HF_TOKEN` on the GPU server if gated).
- [ ] Expose an OpenAI-compatible `/v1/chat/completions` HTTPS endpoint and note the exact served `model` ID.
- [ ] Configure server secrets: `AYURPARAM_MODE=live`, `AYURPARAM_API_URL`, `AYURPARAM_MODEL_ID`, `AYURPARAM_API_FORMAT=openai`, and `AYURPARAM_API_KEY` (if auth enabled).
- [ ] Confirm structured JSON `{"claims":[{"claimText","claimTextHi","evidenceIds","claimType"}]}` output parses cleanly without dropping to ungrounded text.
- [ ] Run `GET /api/capabilities` and execute a real authenticated `/api/analyze` smoke test confirming `Live bharatgenai/AyurParam-2.9B` and valid `evidenceId` enforcement.
