# AharaLens – Ayurvedic Food Ingredient Intelligence

**AharaLens** is a mobile-first, bilingual (English / Hindi) full-stack web application for packaged food label literacy. It helps users inspect ingredient panels, review multi-match allergen and dietary flags, view classical Ayurvedic *Dravyaguna* context (*Rasa*, *Guna*, *Virya*, *Vipaka*) strictly when supported by retrieved records, and read safety-filtered seasonal *Ritucharya* context based on local weather.

> **Educational & Safety Notice**: AharaLens provides educational food literacy only. It is **not** a medical device, does **not** diagnose *Prakriti* or *Dosha* states, does **not** assign overall good/bad product verdicts or safety scores, and currently ships with a **`DEMO / UNVERIFIED`** placeholder corpus until scholar-validated classical records and a live `AyurParam-2.9B` endpoint are connected.

> **License Scope**: Original application source code authored in this repository is licensed under the [MIT License](LICENSE). That MIT license does **not** apply to third-party packages, external `AyurParam-2.9B` model weights, classical text editions, or external API data—see [`SOURCES.md`](SOURCES.md) for full provenance and attribution requirements.

---

## Features & Navigation Sections

The UI is organized into five core sections:

1. **Home (`HomeView.tsx`)**
   - English / Hindi language selector (`EN` / `हिन्दी`).
   - Transparent runtime status banner showing `AyurParam-2.9B` mode (`demo` / `live` / `misconfigured`), corpus status (`DEMO / UNVERIFIED` vs `verified-corpus`), and NLI verifier availability (`unavailable`).
   - Prominent **Scan Food Product** action, 3-step workflow summary, recent scan history, and live local weather + *Ritu* card (defaulting to **Mumbai, Maharashtra, India** when no user location is set).
2. **Scan (`ScanView.tsx`)**
   - Upload or webcam-capture front and back label images, paste ingredient text, or load 3 sample packaged product presets.
   - Displays OCR extraction progress and extracted ingredient list.
   - Allows inline editing, deletion, and manual addition of ingredients with a **mandatory user confirmation checkbox** before analysis.
3. **Results (`ResultsView.tsx`)**
   - Personal allergy, cross-contact (`"May contain..."`), unknown-ingredient, and dietary alerts.
   - Structured, evidence-ID-checked ingredient claims (`verifiedClaims`) and uncertainty/withheld-claim notices.
   - *Rasa*, *Guna*, *Virya*, and *Vipaka* cards displayed **only** when supported by retrieved records.
   - Classical source citations, safety-filtered seasonal & weather context, general wellness suggestions (withheld for `under_18` profiles), and explicit limitations.
4. **Learn (`LearnView.tsx`)**
   - Bilingual educational cards explaining *Shadrasa*, *Gurvadi Guna*, *Virya*, *Vipaka*, *Dinacharya*, and *Ritucharya*.
5. **Profile (`ProfileView.tsx`)**
   - Optional user preferences: declared allergies (dairy, gluten, peanuts, tree nuts, soy, egg, fish, shellfish, sesame, mustard, sulfites + custom entries), dietary preferences (vegetarian, vegan, Jain, avoid added sugar, low sodium, caffeine-free), broad age band (including `under_18` minor protection), city/region (defaults to `Mumbai, Maharashtra, India`), and optional self-reported *Prakriti*.

---

## Technology Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Vite 8, Lucide Icons
- **Backend**: Node.js, Express 4, `tsx` (serves `/api/*` routes and mounts Vite middleware in dev)
- **AI Adapter**: External HTTP adapter targeting `bharatgenai/AyurParam-2.9B` (OpenAI-compatible or custom JSON format) — **no general-purpose LLM substitution**
- **Weather & Geocoding**: Open-Meteo live Geocoding & Forecast APIs with calendar *Ritu* fallback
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
    semanticVerifierInterface.ts # Stub interface for future multilingual NLI verifier
    safetyService.ts             # Allergy, cross-contact, dietary, unknown & pediatric guards
    weatherService.ts            # Open-Meteo dynamic weather + profile-filtered Ritu context
    personalizationService.ts    # Non-diagnostic wellness suggestions + safety filter
  storage/
    store.ts                     # JSON file persistence (.data/app-state.json)
  tests/
    runTests.ts                  # Unit and mock-HTTP integration test suite
```

### API Endpoints (`server.ts`)
- `GET /api/capabilities` — Non-secret runtime capabilities (`modelName`, `ayurParamMode`, `ocrMode`, `corpusStatus`, `semanticVerificationStatus`).
- `GET /api/samples` & `GET /api/learn` — Sample label presets and educational concepts.
- `GET /api/weather?city=...` — Dynamic weather + *Ritucharya* context filtered by user profile.
- `GET /api/profile` & `PUT /api/profile` — Read/update user allergies, dietary preferences, age band, city, and self-reported *Prakriti*.
- `GET /api/scans`, `GET /api/scans/:id`, `DELETE /api/scans/:id` — Recent scan history CRUD.
- `POST /api/ocr/extract` — Label OCR / text extraction.
- `POST /api/analyze` — Requires `userConfirmed: true`; runs identification, retrieval, AyurParam batch inference, verification, safety alerts, weather/personalization, and persists the report. Returns `AyurParamServiceError` HTTP status (`502`/`503`) if live AyurParam inference fails (never falls back silently to demo data).

---

## Local Installation & Development

### Prerequisites
- Node.js 20+ (tested with Node 22 types)
- npm (or compatible Node package manager)

### Commands
```bash
# 1. Install dependencies
npm install

# 2. Configure local environment (never commit .env)
cp .env.example .env

# 3. Run development server (Express + Vite middleware on port 3000)
npm run dev

# 4. Run unit & integration test suite
npm test

# 5. Run TypeScript type check
npm run lint

# 6. Build production frontend bundle & run production server
npm run build
npm start
```

### Running with Docker

```bash
# Build and start AharaLens with persistent .data volume
docker compose up --build -d

# Or build and run the image directly
docker build -t aharalens:latest .
docker run -d -p 3000:3000 --name aharalens-app -v aharalens_data:/app/.data --env-file .env aharalens:latest
```

---

## Environment Variable Configuration

All secrets stay strictly on the Node.js server. `.env.example` contains placeholder values only:

| Variable | Default | Description |
| --- | --- | --- |
| `APP_URL` | `MY_APP_URL` | Public origin URL when hosted. |
| `AYURPARAM_MODE` | `demo` | `demo` or `live`. When `live`, `AYURPARAM_API_URL` is strictly required (throws `ENDPOINT_UNCONFIGURED` if missing; never falls back to demo). |
| `AYURPARAM_API_URL` | `""` | External `AyurParam-2.9B` HTTP inference endpoint. |
| `AYURPARAM_API_KEY` | `""` | Optional Bearer token sent in server-side `Authorization` header. |
| `AYURPARAM_MODEL_ID` | `bharatgenai/AyurParam-2.9B` | Model ID sent in inference payloads. |
| `AYURPARAM_API_FORMAT` | `openai` | `openai` (chat completions payload) or `custom` (structured JSON payload). |
| `AYURPARAM_TIMEOUT_MS` | `15000` | Per-request abort timeout in milliseconds. |
| `AYURPARAM_MAX_CONCURRENCY` | `2` | Bounded in-flight queue limit (`ConcurrencyQueue`). |
| `AYURPARAM_MAX_RETRIES` | `2` | Retries on transient `429`, `5xx`, or network failures. |
| `AYURPARAM_RETRY_DELAY_MS` | `300` | Linear backoff base delay between retries (ms). |
| `AYURPARAM_CACHE_TTL_MS` | `300000` | In-memory TTL cache duration for identical ingredient/evidence/language requests. |
| `SEMANTIC_VERIFIER_URL` | `""` | Reserved endpoint for an independent multilingual NLI entailment service. |
| `OCR_SERVICE_URL` | `""` | Optional external OCR endpoint accepting `{ frontImageBase64, backImageBase64 }`. |
| `OCR_SERVICE_KEY` | `""` | Optional Bearer token for `OCR_SERVICE_URL`. |

---

## AyurParam-2.9B Inference Setup

AharaLens requires **`bharatgenai/AyurParam-2.9B`** as its Ayurveda-specific inference model and does **not** substitute Gemini or other general-purpose LLMs.

1. Host `bharatgenai/AyurParam-2.9B` separately (e.g., via vLLM, TGI, or an OpenAI-compatible server). Ensure your deployment complies with the upstream model's license and terms.
2. Set `AYURPARAM_MODE="live"` and `AYURPARAM_API_URL="https://your-host/v1/chat/completions"` in `.env` (plus `AYURPARAM_API_KEY` if required).
3. The external model is prompted to return strict JSON:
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
4. If the live endpoint is misconfigured, unreachable, or returns invalid payloads after retries, `/api/analyze` fails explicitly with an HTTP `502`/`503` error and never serves demo output as live inference.

---

## Classical Corpus Format & Provenance

Records in `server/data/classicalCorpus.ts` follow `ClassicalDravyaRecord`:
- `canonicalId`, bilingual names, `botanicalName`, `category`
- `properties` (`rasa`, `guna`, `virya`, `vipaka` in EN/HI)
- `educationalSummary` / `culinaryRoleNote`
- `citations[]`, where each citation carries `evidenceId`, `textName`, `section`, `corpusTier` (`'demo-unverified' | 'verified-reference'`), and `expertValidated` (`boolean`).

**Important**: All **21 bundled ingredient records (22 citations)** are currently marked `corpusTier: 'demo-unverified'` and `expertValidated: false`. `getCorpusVerificationStatus()` is strictly decoupled from `AYURPARAM_API_URL` and always returns `'demo-unverified'` unless every citation is expert-validated (`corpusTier === 'verified-reference' && expertValidated === true`). See [`SOURCES.md`](SOURCES.md) for details.

---

## OCR & RAG Workflow

1. **Extraction (`/api/ocr/extract`)**: Sends uploaded label images to `OCR_SERVICE_URL` if configured, or parses pasted ingredient text / demo sample presets via `parseIngredientListText` (preserving `"May contain..."` and `"Allergen advice..."` clauses separately).
2. **User Confirmation Gate**: Users edit, add, or delete tokens and explicitly check confirmation before `/api/analyze` is permitted.
3. **Multi-Match Identification (`identifyIngredients`)**: Matches all known components in compound entries (e.g., `"Wheat and Soy Flour"` → `gluten` + `soy`), applies context exclusions (so `"Soy Milk"` and `"Peanut Butter"` do not falsely trigger `dairy`), isolates cross-contact notices, and sets unknown/ambiguous dietary flags to `'unknown'`.
4. **Retrieval & Grounded Inference**: Retrieves `ClassicalDravyaRecord` by `canonicalId` and runs `runAyurParamBatch` through the concurrency queue and TTL cache.
5. **Verification & Personalization**: Verifies claims, evaluates safety alerts, fetches live weather for the user's city (defaulting to `Mumbai, Maharashtra, India`), filters seasonal and wellness tips against profile restrictions, and generates limitations notices.

---

## Verification & Medical Safety Boundaries

- **Deterministic Claim Verification (`verificationService.ts`)**:
  - Rejects raw unstructured prose unless wrapped as a structured claim.
  - Drops any claim missing `evidenceIds`, referencing unknown `evidenceId`s, or referencing `evidenceId`s belonging to a different ingredient.
  - Blocks claims containing curative/disease-treatment terms (`cure`, `treat`, `diabetes`, `hypertension`, etc.) or conflicting with the user's declared/custom allergies or dietary restrictions.
  - Never upgrades `demo-unverified` citations to `'verified'` or `'verified-reference'`.
- **Deterministic Safety Layer (`safetyService.ts`)**:
  - Final deterministic filtering (`enforceSuggestionSafetyFilter`, `filterSeasonalTipsForProfile`) runs on all wellness suggestions and *Ritucharya* seasonal tips in both English and Hindi.
  - Cross-contact statements trigger dedicated `cross_contact` alerts; unknown ingredients trigger explicit uncertainty warnings.
  - **Pediatric Guard**: Profiles with `ageBand: 'under_18'` receive `0` personalized wellness suggestions, `0` seasonal tips, and an explicit pediatric restriction alert.
- **No Independent AI Verification Yet**: Deterministic ID/regex verification is **not** an independent NLI verifier. `semanticVerifierInterface.ts` explicitly reports `semanticVerificationStatus: 'unavailable'` until an external multilingual NLI service is connected.

---

## Current Development Status & Known Limitations

| Area | Status | Notes |
| --- | --- | --- |
| Bilingual UI (5 views: Home, Scan, Results, Learn, Profile) | **Implemented** | React + Tailwind + Express REST API |
| Multi-match allergen & cross-contact extraction | **Implemented** | Covers dairy, gluten, peanuts, tree nuts, soy, egg, fish, shellfish, sesame, mustard, sulfites |
| Deterministic safety filter & `under_18` pediatric guard | **Implemented** | Enforced across claims, seasonal tips, and wellness suggestions |
| Dynamic Open-Meteo weather + *Ritu* mapping (Mumbai default) | **Implemented** | Live geocoding/forecast with calendar fallback on network failure |
| `AyurParam-2.9B` external adapter (queue, retries, TTL cache) | **Partially Implemented** | Tested against local mock HTTP server; external GPU server not hosted here |
| External OCR image extraction (`OCR_SERVICE_URL`) | **Partially Implemented** | HTTP adapter implemented; falls back to manual/pasted text & sample presets when unconfigured |
| Classical Ayurvedic corpus (`21` entries) | **Partially Implemented (`demo-unverified`)** | Placeholder summaries only; requires scholar-validated primary editions |
| Independent multilingual NLI semantic verifier (`SEMANTIC_VERIFIER_URL`) | **Unavailable** | Explicit interface stub reporting `status: 'unavailable'` |

### Known Limitations
- Single-user local JSON persistence (`.data/app-state.json`) without multi-user authentication.
- External `AyurParam-2.9B`, OCR, and NLI servers must be provisioned and configured separately for full live production capability.
- Bundled classical records are `demo-unverified` and must not be treated as authoritative clinical citations.
