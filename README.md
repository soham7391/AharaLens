# AharaLens - Ayurvedic Food Ingredient Intelligence

**AharaLens** is a mobile-first, bilingual (English / Hindi) full-stack web application for packaged food label literacy. It helps users inspect ingredient panels, review multi-match allergen and dietary flags, view classical Ayurvedic *Dravyaguna* context (*Rasa*, *Guna*, *Virya*, *Vipaka*) strictly when supported by retrieved records, and read safety-filtered seasonal *Ritucharya* context based on local weather.

> **Educational & Safety Notice**: AharaLens provides educational food literacy only. It is **not** a medical device, does **not** diagnose *Prakriti* or *Dosha* states, does **not** assign overall good/bad product verdicts or safety scores, and currently ships with a **`DEMO / UNVERIFIED`** placeholder corpus. Live `AyurParam-2.9B` inference, scholar-validated classical coverage, and independent NLI semantic verification are **not** operational out of the box.

> **License Scope**: Original application source code authored in this repository is licensed under the [MIT License](LICENSE). That MIT license does **not** apply to third-party packages, external `AyurParam-2.9B` model weights, classical text editions, or external API data. See [`SOURCES.md`](SOURCES.md) for full provenance and attribution requirements.

---

## Features & Navigation Sections

The UI uses a dark magenta, light magenta, and white gradient palette with bilingual English / Hindi support across five core sections:

1. **Home (`HomeView.tsx`)**
   - English / Hindi language selector (`English` / `हिन्दी`).
   - Prominent **Scan Food Product** and **Learn Ayurveda Basics** actions, 3-step workflow summary, and recent scan history list.
   - Local weather and separate **Calendar Ritu** card, defaulting to **Mumbai, Maharashtra, India** when no user location is set, with explicit provider attribution (`Weather by Open-Meteo` or `Weather by WeatherAPI`) and an explicit unavailable fallback when both weather providers fail.
2. **Scan (`ScanView.tsx`)**
   - Upload or webcam-capture front and back label images, paste comma-separated ingredient text, or load 3 sample packaged product presets.
   - Displays OCR extraction mode/warnings and parsed ingredient tokens.
   - Supports inline editing, deletion, and manual addition of ingredients with a **mandatory user confirmation checkbox** before analysis.
3. **Results (`ResultsView.tsx`)**
   - Report header surfacing active runtime diagnostics (`Live AyurParam-2.9B` vs `Reference Mode`, `Verified Corpus` vs `Corpus: Unverified Reference`, and `NLI Verifier: Available` vs `NLI Verifier: Unavailable`).
   - Personal allergy, cross-contact (`"May contain..."`), unknown-ingredient, dietary, and pediatric alerts.
   - Structured, evidence-ID-checked ingredient claims (`verifiedClaims`) and withheld-claim / uncertainty notices.
   - *Rasa*, *Guna*, *Virya*, and *Vipaka* cards displayed **only** when supported by retrieved records.
   - Classical source citations, safety-filtered seasonal weather + *Ritu* context, general wellness suggestions (withheld for `under_18` profiles), and explicit limitations.
4. **Learn (`LearnView.tsx`)**
   - Bilingual educational cards explaining *Shadrasa*, *Gurvadi Guna*, *Virya*, *Vipaka*, *Dinacharya*, and *Ritucharya*.
5. **Profile (`ProfileView.tsx`)**
   - Optional user preferences: declared allergies (dairy, gluten, peanuts, tree nuts, soy, egg, fish, shellfish, sesame, mustard, sulfites, plus custom entries), dietary preferences (vegetarian, vegan, Jain, avoid added sugar, low sodium, caffeine-free), broad age band (including `under_18` minor protection), city/region (defaults to `Mumbai, Maharashtra, India`), and optional self-reported *Prakriti*.

---

## Technology Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Vite 8, Lucide Icons
- **Backend**: Node.js, Express 4, `tsx` (serves `/api/*` routes and mounts Vite middleware in dev)
- **AI Adapter**: External HTTP adapter targeting `bharatgenai/AyurParam-2.9B` (OpenAI-compatible or custom JSON payload) with no general-purpose LLM substitution
- **Weather & Geocoding**: Open-Meteo primary provider with automatic WeatherAPI.com backup failover and separate traditional *Ritu* calendar mapping
- **Persistence**: Local JSON state file at `.data/app-state.json` (git-ignored)

---

## Architecture

```
src/
  App.tsx                        # Top-level state, language sync, error handling
  types/ayurveda.ts              # Shared frontend/backend TypeScript contracts
  i18n/translations.ts           # Bilingual English & Hindi strings
  services/api.ts                # Frontend REST client for /api/*
  components/
    layout/AppShell.tsx          # Responsive header + mobile bottom tab bar
    home/HomeView.tsx
    scan/ScanView.tsx
    results/ResultsView.tsx
    learn/LearnView.tsx
    profile/ProfileView.tsx

server.ts                        # Express server + API routes + Vite/static serving
server/
  data/
    classicalCorpus.ts           # 21 demo-unverified ingredient records + 6 concepts
    sampleProducts.ts            # 3 packaged product label presets
  services/
    ocrService.ts                # External OCR adapter + raw text/sample parser
    ingredientIdentificationService.ts  # Multi-match ingredient & allergen extraction
    classicalTextService.ts      # Retrieval by canonicalId / evidenceId & corpus status
    ayurParamAdapter.ts          # External AyurParam-2.9B adapter (queue, retry, cache)
    verificationService.ts       # Deterministic evidence-ID & safety claim verifier
    semanticVerifierInterface.ts # Unconnected stub for future multilingual NLI verifier
    safetyService.ts             # Allergy, cross-contact, dietary, unknown & pediatric guards
    weatherService.ts            # Open-Meteo primary + WeatherAPI backup + Ritu calendar
    personalizationService.ts    # Non-diagnostic wellness suggestions + safety filter
  storage/
    store.ts                     # JSON file persistence (.data/app-state.json)
  tests/
    runTests.ts                  # 28 deterministic unit & mock-HTTP integration tests
```

### API Endpoints (`server.ts`)

- `GET /api/capabilities` - Non-secret runtime capabilities (`modelName`, `ayurParamConfigured`, `ayurParamMode`, `ocrMode`, `corpusStatus`, `semanticVerificationStatus`, `semanticVerificationNote`, `weatherProvider`).
- `GET /api/samples` & `GET /api/learn` - Sample label presets and educational concepts.
- `GET /api/weather?city=...` - Dynamic weather from Open-Meteo (with automatic WeatherAPI.com failover) plus *Ritucharya* calendar context filtered by user profile.
- `GET /api/profile` & `PUT /api/profile` - Read/update user allergies, dietary preferences, age band, city, and self-reported *Prakriti*.
- `GET /api/scans`, `GET /api/scans/:id`, `DELETE /api/scans/:id` - Recent scan history CRUD.
- `POST /api/ocr/extract` - Label OCR / text extraction.
- `POST /api/analyze` - Requires `userConfirmed: true`, runs identification, retrieval, AyurParam batch inference, deterministic verification, safety alerts, weather/personalization, and persists the report. Returns `AyurParamServiceError` HTTP status (`502`/`503`) if live AyurParam inference is misconfigured or fails (never falls back silently to demo data).

---

## Local Installation & Setup

### Prerequisites

- Node.js 20+ (type-checked with `@types/node` 22)
- npm (or compatible Node package manager)
- Optional: Docker and Docker Compose

### Local Node.js Commands

```bash
# 1. Install dependencies
npm install

# 2. Optional: copy example env file (never commit .env)
cp .env.example .env

# 3. Run development server (Express + Vite middleware on port 3000)
npm run dev

# 4. Run unit & mock-HTTP integration test suite (28 tests)
npm test

# 5. Run TypeScript type check
npm run lint

# 6. Build production frontend bundle & run production server
npm run build
npm start
```

### Running with Docker

```bash
# Build and start AharaLens with persistent .data volume on port 3000
docker compose up --build -d

# Or build and run the container image directly
docker build -t aharalens:latest .
docker run -d -p 3000:3000 --name aharalens-app -v aharalens_data:/app/.data --env-file .env aharalens:latest
```

---

## Environment Variables

All secrets stay strictly on the Node.js server and are loaded from `.env` (which is excluded in `.gitignore` and `.dockerignore`). `.env.example` contains placeholder values only.

### 1. Required Variables by Mode

- **Default Development / Demo Setup**: **No environment variables are strictly required.** With default values, AharaLens runs on port `3000` using `AYURPARAM_MODE="demo"`, Open-Meteo primary weather (keyless), `Mumbai, Maharashtra, India` default location, and manual/sample OCR input.
- **Live `AyurParam-2.9B` Mode (`AYURPARAM_MODE="live"`)**: **`AYURPARAM_API_URL` is strictly required.** If `AYURPARAM_MODE="live"` is set without `AYURPARAM_API_URL`, `getAyurParamConfigStatus()` reports `mode: "misconfigured"` and `/api/analyze` fails explicitly with HTTP `503` (`ENDPOINT_UNCONFIGURED`). `AYURPARAM_API_KEY` is required only if your external inference server enforces Bearer authentication.

### 2. Optional & Integration Variables

| Variable | Default | Requirement / Purpose |
| --- | --- | --- |
| `PORT` | `3000` | Optional HTTP server listening port. |
| `APP_URL` | `MY_APP_URL` | Optional public origin URL when hosted. |
| `AYURPARAM_MODE` | `demo` | `demo` or `live`. When `live`, `AYURPARAM_API_URL` is strictly required with no demo fallback. |
| `AYURPARAM_API_URL` | `""` | Required when `AYURPARAM_MODE="live"`. External `AyurParam-2.9B` HTTP inference URL. |
| `AYURPARAM_API_KEY` | `""` | Optional Bearer token sent in server-side `Authorization` header to `AYURPARAM_API_URL`. |
| `AYURPARAM_MODEL_ID` | `bharatgenai/AyurParam-2.9B` | Model identifier sent in inference payloads. |
| `AYURPARAM_API_FORMAT` | `openai` | `openai` (chat completions payload) or `custom` (structured JSON payload). |
| `AYURPARAM_TIMEOUT_MS` | `15000` | Per-request abort timeout in milliseconds. |
| `AYURPARAM_MAX_CONCURRENCY` | `2` | Bounded in-flight queue limit (`ConcurrencyQueue`). |
| `AYURPARAM_MAX_RETRIES` | `2` | Retries on transient `429`, `5xx`, or network failures. |
| `AYURPARAM_RETRY_DELAY_MS` | `300` | Linear backoff base delay between retries (ms). |
| `AYURPARAM_CACHE_TTL_MS` | `300000` | In-memory TTL cache duration (ms) for identical ingredient/evidence/language requests. |
| `WEATHERAPI_API_KEY` | `""` | Optional server-side API key enabling WeatherAPI.com automatic backup if Open-Meteo fails. Never expose to frontend code. |
| `WEATHER_TIMEOUT_MS` | `5000` | Per-provider weather HTTP timeout in milliseconds. |
| `WEATHER_CACHE_TTL_MS` | `720000` | Per-city weather cache duration in milliseconds (12 minutes). |
| `OCR_SERVICE_URL` | `""` | Optional external OCR HTTP endpoint accepting `{ frontImageBase64, backImageBase64 }`. |
| `OCR_SERVICE_KEY` | `""` | Optional Bearer token for `OCR_SERVICE_URL`. |
| `SEMANTIC_VERIFIER_URL` | `""` | Reserved endpoint for a future NLI verifier. Currently unused by `MultilingualNliVerifierStub`, which always reports `unavailable`. |

---

## Weather Provider Architecture

AharaLens uses a two-provider server-side weather pipeline (`server/services/weatherService.ts`) paired with a separate calendar-based *Ritu* resolver:

1. **Primary Provider (`Open-Meteo`)**
   - Resolves the requested location via Open-Meteo Geocoding (`https://geocoding-api.open-meteo.com/v1/search`) and fetches live metric readings (`temperature_2m`, `relative_humidity_2m`, `precipitation`, `wind_speed_10m`, `weather_code`) from `https://api.open-meteo.com/v1/forecast`.
   - Requires no API key. When successful, sets `weatherSource: "open-meteo"` and `backupProviderUsed: false`, and WeatherAPI.com is **not** called.
2. **Automatic Backup Failover (`WeatherAPI.com`)**
   - Invoked automatically **only** if Open-Meteo fails (timeout, network error, non-2xx HTTP status, unresolved city, or missing/malformed temperature or humidity values) AND `WEATHERAPI_API_KEY` is configured on the server.
   - Calls `https://api.weatherapi.com/v1/current.json` with metric fields (`location.name`, `location.region`, `location.country`, `current.temp_c`, `current.humidity`, `current.precip_mm`, `current.wind_kph`, `current.condition.text`, `current.condition.code`, `current.last_updated_epoch`).
   - Returns the exact same normalized `SeasonalContext` structure with `weatherSource: "weatherapi"` and `backupProviderUsed: true`.
3. **Missing Key & Dual-Failure Handling**
   - If `WEATHERAPI_API_KEY` is omitted, Open-Meteo continues operating normally and `backupProviderStatus` reports `"not-configured"`.
   - If both providers fail (or Open-Meteo fails when no backup key is set), the response sets `weatherUnavailable: true`, `weatherSource: "unavailable"`, and strictly `null` for all numerical weather readings. AharaLens never fabricates placeholder temperature or humidity values.
4. **Default Location, Caching, & Separate *Ritu* Safety Filtering**
   - Defaults to **Mumbai, Maharashtra, India** when no user-selected location is saved, while preserving any explicit city chosen by the user.
   - Weather payloads are cached per normalized city string for `WEATHER_CACHE_TTL_MS` (default `720000` ms / 12 minutes).
   - Traditional *Ritu* guidance (`seasonalContextSource: "calendar-ritu"`) is resolved separately from weather attribution and displayed under a distinct `Calendar Ritu` label. All seasonal tips pass through `applyProfileSafetyToRitu()` (`under_18` pediatric guard and allergy/dietary filtering) fresh on every request, even on cache hits.

---

## AyurParam-2.9B Integration Status

**Current Status: Adapter Implemented / Live Inference Not Operational Out of the Box**

- **What is implemented**: `server/services/ayurParamAdapter.ts` implements an external HTTP client targeting `bharatgenai/AyurParam-2.9B` with OpenAI-compatible and custom payload modes, a bounded `ConcurrencyQueue`, linear backoff retries for `429`/`5xx`/network errors, abort timeouts, in-flight request deduplication, TTL caching, and explicit `AyurParamServiceError` (`502`/`503`) propagation with zero silent fallback to demo output. This behavior is tested in `server/tests/runTests.ts` against local mock HTTP servers.
- **What is NOT operational**: Neither model weights nor a hosted `AyurParam-2.9B` inference server are bundled in this repository. Unless you deploy an external `AyurParam-2.9B` service and configure `AYURPARAM_MODE="live"` with `AYURPARAM_API_URL`, live `AyurParam-2.9B` inference is **not** running.
- **Default behavior**: Out of the box (`AYURPARAM_MODE="demo"`), AharaLens runs `buildDemoOutput()`, returning unverified placeholder summaries labeled `Reference Mode` in `ResultsView.tsx`.
- **No general LLM substitution**: AharaLens does not substitute Gemini or other general-purpose LLMs (`@google/genai` in `package.json` is an unused template dependency).

To connect your own external server:
1. Host `bharatgenai/AyurParam-2.9B` separately (e.g., via vLLM or TGI) in compliance with its upstream license.
2. Set `AYURPARAM_MODE="live"` and `AYURPARAM_API_URL="https://your-host/v1/chat/completions"` in `.env` (plus `AYURPARAM_API_KEY` if required).
3. The server prompts the endpoint for strict JSON:
   ```json
   {
     "claims": [
       {
         "claimText": "...",
         "claimTextHi": "...",
         "evidenceIds": ["..."],
         "claimType": "classical_summary"
       }
     ]
   }
   ```

---

## Classical Corpus Status & Provenance

**Current Status: `demo-unverified` (Verified Classical Coverage Not Operational)**

- Records in `server/data/classicalCorpus.ts` follow `ClassicalDravyaRecord` (`canonicalId`, bilingual names, `botanicalName`, `category`, `properties`, educational/culinary notes, and `citations[]` with `evidenceId`, `textName`, `section`, `corpusTier`, and `expertValidated`).
- All **21 bundled ingredient records (22 citations)** and **6 educational concept cards** are author-drafted placeholder summaries tagged `corpusTier: 'demo-unverified'` and `expertValidated: false`.
- `getCorpusVerificationStatus()` strictly returns `'demo-unverified'` independent of `AYURPARAM_API_URL` and only switches to `'verified-corpus'` when every citation across the corpus has `corpusTier === 'verified-reference'` and `expertValidated === true`.
- Ingredients outside those 21 canonical entries receive `no-classical-entry` and display no *Rasa*, *Guna*, *Virya*, or *Vipaka* cards. See [`SOURCES.md`](SOURCES.md) for provenance details.

---

## OCR & RAG Workflow

1. **Extraction (`/api/ocr/extract`)**: Calls `OCR_SERVICE_URL` if configured and an image is supplied, or parses pasted ingredient text / demo sample presets via `parseIngredientListText` (keeping `"May contain..."` and `"Allergen advice..."` clauses intact). If an image is uploaded without `OCR_SERVICE_URL`, it prompts the user to enter or paste ingredients manually.
2. **User Confirmation Gate**: Users review, edit, add, or delete tokens and must explicitly check confirmation before `/api/analyze` is permitted.
3. **Multi-Match Identification (`identifyIngredients`)**: Detects all known components in compound items (e.g., `"Wheat and Soy Flour"` matches both `gluten` and `soy`), applies context exclusions (so `"Soy Milk"` and `"Peanut Butter"` do not trigger `dairy`), parses cross-contact notices separately, and marks unverified additives or ambiguous flags as `'unknown'` (never defaulting unknowns to safe/vegan/vegetarian/Jain).
4. **Retrieval & Grounded Inference**: Retrieves `ClassicalDravyaRecord` by `canonicalId` and calls `runAyurParamBatch` through the concurrency queue and TTL cache.
5. **Verification & Personalization**: Runs deterministic claim verification, evaluates allergy/dietary/unknown/cross-contact alerts, fetches weather via Open-Meteo (with automatic WeatherAPI.com failover) for the user's city (defaulting to `Mumbai, Maharashtra, India`), filters seasonal and wellness tips against profile restrictions, and attaches explicit limitations.

---

## Safety Boundaries & Verification Status

- **Independent Semantic Verification Status (`semanticVerifierInterface.ts`)**: **Not Operational (`unavailable`)**. `MultilingualNliVerifierStub` explicitly returns `status: 'unavailable'` in both `getStatus()` and `verifyEntailment()` even if `SEMANTIC_VERIFIER_URL` is set, because no live NLI HTTP client is connected yet.
- **Deterministic Claim Verification (`verificationService.ts`)**:
  - Drops unstructured prose or claims missing `evidenceIds`, referencing unknown `evidenceId`s, or referencing `evidenceId`s from a different ingredient.
  - Blocks claims containing curative or disease-treatment terms (`cure`, `treat`, `diabetes`, `hypertension`, etc.) or conflicting with declared/custom allergies or dietary restrictions.
  - Never upgrades `demo-unverified` citations to `'verified'` or `'verified-reference'`.
- **Deterministic Safety & Pediatric Guard (`safetyService.ts`)**:
  - Final deterministic filtering (`enforceSuggestionSafetyFilter`, `filterSeasonalTipsForProfile`) runs on all wellness suggestions and *Ritucharya* seasonal tips in both English and Hindi.
  - Cross-contact statements generate dedicated `cross_contact` alerts, and unknown ingredients generate explicit uncertainty warnings.
  - **Pediatric Guard**: Profiles with `ageBand: 'under_18'` receive `0` personalized wellness suggestions, `0` seasonal tips, and an explicit pediatric restriction alert.

---

## Current Development Status & Known Limitations

| Area | Status | Notes |
| --- | --- | --- |
| Bilingual UI (5 views: Home, Scan, Results, Learn, Profile) | **Implemented** | React + Tailwind + Express REST API |
| Multi-match allergen, unknown & cross-contact extraction | **Implemented** | Covers dairy, gluten, peanuts, tree nuts, soy, egg, fish, shellfish, sesame, mustard, sulfites |
| Deterministic claim check, safety filter & `under_18` guard | **Implemented** | Enforced across claims, seasonal tips, and wellness suggestions |
| Open-Meteo primary + WeatherAPI.com failover + *Ritu* calendar | **Implemented** | Verified by unit tests (mocked HTTP) and live Open-Meteo / WeatherAPI smoke checks |
| `AyurParam-2.9B` external adapter (queue, retries, TTL cache) | **Partially Implemented** | HTTP adapter tested against mock server, live GPU endpoint is not hosted or bundled |
| External OCR image extraction (`OCR_SERVICE_URL`) | **Partially Implemented** | HTTP adapter implemented, falls back to manual/pasted text & sample presets when unconfigured |
| Classical Ayurvedic corpus (`21` entries / `22` citations) | **Demo Only (`demo-unverified`)** | Placeholder summaries only, verified classical coverage is not operational |
| Independent multilingual NLI semantic verifier (`SEMANTIC_VERIFIER_URL`) | **Unavailable** | Unconnected stub always reporting `status: 'unavailable'` |

### Known Limitations

- **Unconnected External AI & OCR Backends**: Live `AyurParam-2.9B` inference, live image OCR (`OCR_SERVICE_URL`), and independent multilingual NLI verification are not operational out of the box and require external services to be provisioned separately.
- **Unverified & Limited Classical Coverage**: Only 21 ingredients have bundled `demo-unverified` records, and zero citations are scholar-validated against primary Sanskrit editions. Unmapped ingredients display no *Dravyaguna* properties.
- **Single-User Storage**: State persists to a single local JSON file (`.data/app-state.json`) with no multi-user authentication or per-user access isolation.
- **Weather Cache Window**: Normalized weather data is cached per city for up to 12 minutes (`WEATHER_CACHE_TTL_MS=720000`) before querying Open-Meteo again, though safety filters are still applied per request.
- **Unused Template Dependency**: `package.json` still lists `@google/genai` from the starter workspace, though it is not imported or invoked anywhere in the codebase.
