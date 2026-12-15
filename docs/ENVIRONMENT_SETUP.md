# AharaLens Environment Setup & Configuration Guide

## Windows local AyurParam · tested 15 December 2026

Run `npm run preview:private` to build and serve the local model and app at [localhost:4173](http://localhost:4173). Wait for the server listening message. The launcher uses [wllama](https://github.com/ngxson/wllama) in a separate hidden Chrome or Edge profile. Its WebAssembly engine and model load from disk over loopback. Set `AYURPARAM_BROWSER` to the browser executable if installed elsewhere. Close the launcher with Ctrl+C before starting the same profile again.

For a fresh checkout, install the app dependencies first, then run the following setup and bilingual evaluation. The model and browser runtime are already installed on this machine.

```powershell
.\server\scripts\setupLocalAyurParam.ps1
npm run setup:ayurparam:web
npm run evaluate:local
```

For development with hot reloading, run `npm run dev:ayurparam` and open [localhost:3001](http://localhost:3001). A shell PORT override changes the development port. The launcher passes model configuration to its child process, leaving .env and ordinary npm run dev unchanged. The optional `npm run dev:ayurparam:native` needs an approved standalone runtime. Windows Application Control blocked that runtime on this machine.

The setup downloads the pinned [Windows llama.cpp CPU build](https://github.com/ggml-org/llama.cpp/releases/tag/b13171) and a 1.82 GB [community quantization](https://huggingface.co/A-Aryam/AyurParam-GGUF/tree/dce817a143e8b562197fd461884668d7a1aadfea) of [BharatGen AyurParam](https://huggingface.co/bharatgenai/AyurParam). SHA-256 checks protect download integrity. They do not independently verify conversion quality. Keep the files out of Git and Docker.

For each eligible canonical ingredient, local inference chooses a classical summary, culinary note, or neither from two retrieved excerpts. The model emits one constrained decision. The app uses the matching bilingual corpus text and record citations, then runs its existing checks. It skips missing records and cross-contact notices. It does not generate free-form health advice, validate the source texts or decide allergy flags. The corpus remains demo/unverified. OCR, weather, sign-in and cloud history have their own network dependencies.

## External deployment reference

All private API keys and external service credentials remain strictly on the Node.js server (`process.env`). Never expose server credentials via `VITE_*` variables, frontend components, client API responses, or Git commits.

---

## 1. Complete Environment Variable Reference

Every variable below was verified directly against `server.ts`, `vite.config.ts`, `server/services/*.ts`, `firebase-applet-config.json`, `Dockerfile`, `docker-compose.yml`, and `.env.example`. There are **zero** `import.meta.env` references in `src/`.

| Variable | Purpose | Current default | Required or optional | Where to configure | Current status |
| --- | --- | --- | --- | --- | --- |
| `APP_URL` | Public hosting URL of the AharaLens app | `"MY_APP_URL"` in `.env.example` | Optional | Platform / hosting env or `.env` | **SET** in runtime (`UNKNOWN / PLATFORM-MANAGED` value); placeholder in `.env.example` |
| `PORT` | HTTP port bound by `server.ts` | `"3000"` (`server.ts`, `.env.example`) | Optional | `.env` / host / Docker | **SET** in runtime |
| `NODE_ENV` | Switches Express between Vite dev middleware (`development`) and `dist/` static serving (`production`) | Runtime-managed (`package.json` `start` sets `production`) | Optional | Runtime CLI / Docker / host | **SET** in runtime |
| `DISABLE_HMR` | Disables Vite HMR and file watching when `"true"` (`vite.config.ts`) | Unset (`HMR` active unless `"true"`) | Optional | AI Studio / host environment | **NOT SET** in shell |
| `AYURPARAM_MODE` | Selects `"demo"` or `"live"` inference behavior in `ayurParamAdapter.ts` | `"demo"` | Optional (`"live"` requires `AYURPARAM_API_URL`) | `.env` / server secrets | **NOT SET** in runtime (defaults to `demo`); `"demo"` in `.env.example` |
| `AYURPARAM_API_URL` | Full URL for external `AyurParam-2.9B` inference server (e.g., `.../v1/chat/completions`) | `""` | **Required when `AYURPARAM_MODE=live`** | `.env` / server secrets | **NOT SET** (`""` in `.env.example`) |
| `AYURPARAM_API_KEY` | Optional Bearer token sent to `AYURPARAM_API_URL` in server `Authorization` header | `""` | Optional (required only if GPU endpoint enforces auth) | `.env` / server secrets | **NOT SET** (`""` in `.env.example`) |
| `AYURPARAM_MODEL_ID` | Model identifier sent in inference request payloads | `"bharatgenai/AyurParam-2.9B"` | Optional | `.env` / server secrets | **NOT SET** in runtime (defaults to `"bharatgenai/AyurParam-2.9B"`); set in `.env.example` |
| `AYURPARAM_API_FORMAT` | Payload format sent to external endpoint (`"openai"` or `"custom"`) | `"openai"` | Optional | `.env` / server secrets | **NOT SET** in runtime (defaults to `"openai"`); set in `.env.example` |
| `AYURPARAM_TIMEOUT_MS` | Per-request abort timeout in milliseconds (min `1000`) | `"15000"` | Optional | `.env` / server secrets | **NOT SET** in runtime (defaults to `15000`); set in `.env.example` |
| `AYURPARAM_MAX_CONCURRENCY` | Max concurrent in-flight AyurParam requests via `ConcurrencyQueue` | `"2"` | Optional | `.env` / server secrets | **NOT SET** in runtime (defaults to `2`); set in `.env.example` |
| `AYURPARAM_MAX_RETRIES` | Retry attempts on transient `429`, `5xx`, or network failures | `"2"` | Optional | `.env` / server secrets | **NOT SET** in runtime (defaults to `2`); set in `.env.example` |
| `AYURPARAM_RETRY_DELAY_MS` | Linear backoff base delay in milliseconds between retries (min `50`) | `"300"` | Optional | `.env` / server secrets | **NOT SET** in runtime (defaults to `300`); set in `.env.example` |
| `AYURPARAM_CACHE_TTL_MS` | In-memory TTL cache window (ms) per model, ingredient, evidence IDs, and language | `"300000"` (5 min) | Optional | `.env` / server secrets | **NOT SET** in runtime (defaults to `300000`); set in `.env.example` |
| `OCR_SERVICE_URL` | External HTTP OCR endpoint accepting `{ frontImageBase64, backImageBase64 }` | `""` | Optional (falls back to manual text / sample presets) | `.env` / server secrets | **NOT SET** (`""` in `.env.example`) |
| `OCR_SERVICE_KEY` | Optional Bearer token for `OCR_SERVICE_URL` | `""` | Optional | `.env` / server secrets | **NOT SET** (`""` in `.env.example`) |
| `WEATHERAPI_API_KEY` | Server-side key enabling WeatherAPI.com automatic backup if Open-Meteo fails | `""` | Optional (Open-Meteo works without a key) | `.env` / AI Studio Secrets | **SET** in running server runtime (`CONNECTED` for Mumbai); not set in standalone subshell unless `.env` exists |
| `WEATHER_TIMEOUT_MS` | Timeout (ms) per upstream weather HTTP request | `"5000"` | Optional | `.env` / server config | **NOT SET** in runtime (defaults to `5000`); set in `.env.example` |
| `WEATHER_CACHE_TTL_MS` | In-memory normalized weather cache duration (ms) per city | `"720000"` (12 min) | Optional | `.env` / server config | **NOT SET** in runtime (defaults to `720000`); set in `.env.example` |
| `SEMANTIC_VERIFIER_URL` | Reserved URL for a future independent multilingual NLI semantic verifier | `""` | Optional (stub ignores and stays `unavailable`) | `.env` / server secrets | **NOT SET** (`""` in `.env.example`) |
| `firebase-applet-config.json` (JSON config) | Public Firebase Web SDK parameters (`projectId`, `appId`, `apiKey`, `authDomain`, `firestoreDatabaseId`, `storageBucket`, `messagingSenderId`, `oAuthClientId`) | Platform-provisioned JSON | **Required for Auth & Firestore** | AI Studio Firebase setup (`firebase-applet-config.json`) | **SET / PLATFORM-MANAGED** (`projectId` and `firestoreDatabaseId` populated) |

> **Note on `HF_TOKEN`**: `HF_TOKEN` is **not** read by the AharaLens Node.js server. Configure `HF_TOKEN` only on the external GPU server environment if required to pull the gated `bharatgenai/AyurParam-2.9B` model weights from Hugging Face.

---

## 2. AyurParam-2.9B Configuration & Live Switch Guide

### Current Development Configuration (Verified in `.env.example` and `server/services/ayurParamAdapter.ts`)

```env
AYURPARAM_MODE=demo
AYURPARAM_API_URL=""
AYURPARAM_API_KEY=""
AYURPARAM_MODEL_ID="bharatgenai/AyurParam-2.9B"
AYURPARAM_API_FORMAT="openai"
AYURPARAM_TIMEOUT_MS="15000"
AYURPARAM_MAX_CONCURRENCY="2"
AYURPARAM_MAX_RETRIES="2"
AYURPARAM_RETRY_DELAY_MS="300"
AYURPARAM_CACHE_TTL_MS="300000"
```

### Switching to the Real GPU Inference Endpoint

When the external GPU inference server for `bharatgenai/AyurParam-2.9B` is ready, update the server environment (`.env` locally or platform Secrets in production):

1. Set `AYURPARAM_MODE=live`.
2. Set `AYURPARAM_API_URL` to the full OpenAI-compatible chat-completions endpoint (for example, `https://<gpu-host>/v1/chat/completions`).
3. Set `AYURPARAM_MODEL_ID` to the exact model identifier exposed by the inference server (such as `bharatgenai/AyurParam-2.9B`).
4. Set `AYURPARAM_API_KEY` **only** if the inference endpoint requires Bearer token authentication.
5. Keep `AYURPARAM_API_FORMAT=openai` when connecting to an OpenAI-compatible server (vLLM / TGI).
6. Configure `HF_TOKEN` on the **GPU hosting environment** if required to download the gated Hugging Face model. **Do not confuse `HF_TOKEN` with `AYURPARAM_API_KEY`.**

### Strict Fail-Explicit Behavior (No Silent Demo Fallback)

If `AYURPARAM_MODE=live` is configured without a valid `AYURPARAM_API_URL`:
- `getAyurParamConfigStatus()` returns `mode: "misconfigured"` and `configured: false`.
- `POST /api/analyze` fails explicitly with **HTTP `503` (`ENDPOINT_UNCONFIGURED`)**.
- If the live endpoint is unreachable or returns `5xx`/malformed JSON after retries, `POST /api/analyze` fails explicitly with **HTTP `502` or `503` (`INFERENCE_FAILED` / `INVALID_RESPONSE`)** and **never** falls back silently to demo output.

### Genuine AyurParam Inference Smoke Test

Once the GPU endpoint is configured:
1. Check `GET http://127.0.0.1:3000/api/capabilities` and verify `ayurParamConfigured: true` and `ayurParamMode: "live"`.
2. Sign in with Google on the AharaLens UI (or send a valid Firebase ID token via `Authorization: Bearer <id_token>`) and run an ingredient analysis for Turmeric (`Haridra`) on **Scan**.
3. Confirm the resulting report header shows `Live bharatgenai/AyurParam-2.9B` (never `Demo Reference Adapter`), `runtimeMode === "live"`, and structured claims citing valid `evidenceId`s from the retrieved record.
4. Confirm an unmapped additive (such as `Maltodextrin`) receives zero fabricated Dravyaguna claims (`NO_CLASSICAL_RECORD_FOUND` prompt guard + deterministic verification gate).

---

## 3. Firebase Configuration, Authentication & Security

- **Platform-Managed vs. Configured Resources**:
  - `firebase-applet-config.json` is provisioned by Google AI Studio Firebase integration with the project ID, web app ID, auth domain, and named Firestore database (`firestoreDatabaseId`).
  - `firebase-admin` on the backend (`server/services/firebaseAuthService.ts`) reads `projectId` from `firebase-applet-config.json` and verifies Firebase ID tokens via Google public keys. No private service-account key file is stored in the repository.
  - **Manual / Console Verification**: Confirm **Google** sign-in provider and authorized domains (including localhost and your deployed hostname) are enabled in Firebase Authentication Console, and verify `firestore.rules` is deployed whenever changed.
- **Authentication & Backend Enforcement**:
  - Client uses Google Sign-In (`GoogleAuthProvider`, `browserLocalPersistence`). Email/password login is intentionally omitted because only Google Sign-In is configured.
  - Protected routes (`POST /api/ocr/extract`, `POST /api/analyze`, and retired `/api/profile`, `/api/scans*`) enforce `requireFirebaseAuth`, rejecting missing, invalid, or unverified-email tokens with **HTTP `401`**.
  - `POST /api/analyze` ignores any client-supplied `uid` or `email` in the request body and uses strictly the verified `authUser.uid` and `authUser.email`.
- **Firestore Collections & Isolation (`firestore.rules` & `firebase-blueprint.json`)**:
  - Root catch-all rule denies all unspecified paths (`allow read, write: if false`).
  - `users/{uid}`: Owner-only (`request.auth.uid == uid` and `email_verified == true`), collection `list` disabled (`allow list: if false`), immutable `email` and `createdAt`, schema-validated via `hasOnly`.
  - `users/{uid}/scans/{scanId}`: Owner-only `get`, `list`, `create`, `delete`; `update` is strictly denied (`allow update: if false`); requires an existing parent `users/{uid}` doc and explicitly blocks `imageBase64`, `frontImageBase64`, and `backImageBase64` keys inside `analysisSummary`.

---

## 4. Weather Provider Architecture

- **Primary Provider (`Open-Meteo`)**: `server/services/weatherService.ts` resolves cities via `geocoding-api.open-meteo.com` and fetches current metric readings (`temperature_2m`, `relative_humidity_2m`, `precipitation`, `wind_speed_10m`, `weather_code`) from `api.open-meteo.com/v1/forecast` with no API key required.
- **Automatic Backup Provider (`WeatherAPI.com`)**: Only called if Open-Meteo fails (timeout, network error, HTTP non-2xx, unresolved city, or missing numeric fields) **and** `WEATHERAPI_API_KEY` is configured on the server (`https://api.weatherapi.com/v1/current.json`).
- **Missing Key & Dual Failure**: If `WEATHERAPI_API_KEY` is unset, `backupProviderStatus` reports `"not-configured"` and Open-Meteo continues operating normally. If both fail (or Open-Meteo fails with no key configured), `weatherUnavailable: true`, `weatherSource: "unavailable"`, numeric fields stay `null`, and only Calendar Ritu guidance is returned.
- **Default Location, Caching & Attribution**:
  - Defaults to **`Mumbai, Maharashtra, India`** whenever no user city is set; explicit user-selected cities are never overwritten by Mumbai.
  - Per-city weather payloads are cached for `WEATHER_CACHE_TTL_MS` (default `720000` ms / 12 minutes) with in-flight concurrent request coalescing, while pediatric (`under_18`) and allergy/dietary safety filters execute fresh on every request.
  - UI displays explicit attribution (`Weather by Open-Meteo` or `Weather by WeatherAPI`) separate from `Calendar Ritu`.

### Server-Side Integration Diagnostic Command
- Run `npm run check:integrations` (uses local `.env`/shell env) or `npm run check:integrations -- --server http://127.0.0.1:3000` (queries the running Express server's secret-free `/api/diagnostics/integrations?probeWeather=true` endpoint).
- Reports `CONFIGURED`, `CONNECTED`, `NOT CONFIGURED`, `UNAVAILABLE`, or `NOT TESTED` for Open-Meteo, WeatherAPI, AyurParam, OCR, Semantic Verifier, and Firebase without exposing secrets or invoking live AyurParam inference.

## Optional Gemini assistance in Ahara

Set GEMINI_API_KEY in the server environment. GEMINI_CHAT_MODEL defaults to gemini-3.5-flash-lite and is independent of GEMINI_OCR_MODEL. Restart the server after changes. Never expose credentials through VITE_ variables.

Sign in, open Ahara and select Gemini help. This resets when the dialog closes. Submitted general questions, cooking requests and unmatched questions (including confirmed voice transcripts) are eligible. Automatic suggestion buttons stay local. The request contains the question, page identifier, language and for recognized follow-ups, up to two previous questions that received generated replies (the original subject and the latest follow-up). Closing the dialog, clearing the chat or disabling Gemini clears this context. The question itself can contain sensitive details, so avoid typing personal data. Provider usage can incur charges.

POST /api/ahara/intent requires a Firebase bearer token and is limited to 10 calls per user per minute per server process. Gemini returns a read-only action and optional subject, or labelled plain text for general and cooking questions. The browser resolves this through local tools. It does not send the saved profile, previous answers or scan records to the model. Generated answers are not independently verified. Known safety and evidence requests use local handlers. If interpretation fails, the app shows the local response. For multi-instance deployment configure a shared quota and provider spending limits.

## Live literature discovery

The standalone PubMed panel is no longer shown in Ahara. The backend lookup remains available to developers. No Gemini key is needed. Only a catalogue term goes into the search. The server requests metadata for matching public IDs. Optionally set NCBI_TOOL_EMAIL to a project contact email for NCBI. This address accompanies upstream requests if configured.

The public endpoint /api/ahara/papers accepts only supported topic values. It uses NCBI ESearch and ESummary, limits outbound calls per process, and caches successful lookups for one hour. Run multiple replicas behind a shared upstream rate limiter. See https://www.ncbi.nlm.nih.gov/sites/books/NBK25499/ for NCBI parameters.

Discovery shows up to three title matches with abstracts, filtered to randomized trials, systematic reviews and meta-analyses. It excludes flagged retractions and expressions of concern where detectable. This is a narrow search. Papers are not independently reviewed, translated, used in allergy decisions, or automatically added to audited summaries.

For eligible current questions the Gemini opt-in also enables Google Search grounding. Only the current question is supplied to the search model, with language instructions. Search may have separate quota and charges. Check the project quota if the provider reports HTTP 429. Ahara keeps the dated FSSAI summary available when live citations are unavailable.

With Gemini enabled, research requests that lack a saved answer can use up to five Gemini calls if a translation also needs a second candidate. Gemini extracts a food name in English. PubMed receives the term first. Europe PMC is a backup on request failure. Gemini evaluates up to two candidate abstracts and translates a selected finding for Hindi or Marathi. The server caches up to 64 review searches and 64 English findings for reuse within 15 minutes. No additional API key is required. The public catalogue endpoint remains limited to predefined terms.
