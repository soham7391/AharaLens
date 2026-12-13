# Sources, Licenses & Corpus Provenance (`SOURCES.md`)

## Classical reading guide · 13 December 2026

The 21 entries in `src/data/classicalReadings.ts` use the section and verse numbering of the [Sanskrit Wikisource transcription of Bhāvamiśra’s Bhāvaprakāśa Nighaṇṭu](https://sa.wikisource.org/wiki/भावप्रकाशः/पूर्वखण्डे_भावप्रकाशनिघण्टुः). Sanskrit terms are normalized lookup names. English and Hindi notes are original paraphrases. The online transcription includes spacing and numbering irregularities. Compare with a printed edition before expert sign-off. These independent reading notes do not verify prior Charaka citations, enter the model prompt or upgrade evidence status.

The section numbers refer to Haritakyadi (2), Karpuradi (3), Guduchyadi (4), Pushpa (5), Amradiphala (7), Dhanya (9), Ghrita (18), Madhu (22) and Ikshu (23).

## Modern research in ingredient passports

The first six summaries are original English and Hindi paraphrases of selected abstracts checked on 13 December 2026. They await expert review and do not validate classical claims or establish effects of packaged products. Botanical family links in `src/data/ingredientResearch.ts` point to NC State Extension and Kew. Cinnamon uses an example species. The research cards do not feed allergy rules or model verification.

| Ingredient | Study | Scope |
|---|---|---|
| Turmeric | [PMID 39882178](https://pubmed.ncbi.nlm.nih.gov/39882178/) | Specific extract and knee pain |
| Ginger | [PMID 21218090](https://pubmed.ncbi.nlm.nih.gov/21218090/) | Capsules and gastric emptying |
| Green cardamom | [PMID 29026804](https://pubmed.ncbi.nlm.nih.gov/29026804/) | Supplement trial in women with prediabetes |
| Cinnamon | [PMID 22972104](https://pubmed.ncbi.nlm.nih.gov/22972104/) | Historical Cochrane review |
| Black pepper | [PMID 29691526](https://pubmed.ncbi.nlm.nih.gov/29691526/) | Short-term beverage study |
| Holy basil | [PMID 36185698](https://pubmed.ncbi.nlm.nih.gov/36185698/) | Extract and perceived stress |
| Almond | [PMID 40944180](https://pubmed.ncbi.nlm.nih.gov/40944180/) | Pooled trial data on blood lipids |
| Sesame | [PMID 41089589](https://pubmed.ncbi.nlm.nih.gov/41089589/) | Very low certainty review of cardiovascular outcomes |
| Cumin | [PMID 25456022](https://pubmed.ncbi.nlm.nih.gov/25456022/) | Powder with yoghurt in a dietary programme |

This document tracks the provenance, licensing, and attribution requirements for all components referenced or used by **AharaLens – Ayurvedic Food Ingredient Intelligence**.

> **Licensing Boundary**: The repository's [MIT `LICENSE`](LICENSE) applies **only** to the original application source code authored in this repository. Third-party dependencies, external AI models, classical textual editions, fonts, and external APIs remain governed by their respective licenses and terms.

---

## 1. Bundled Classical Ingredient & Concept Data (`server/data/classicalCorpus.ts`)

### Current Status: `DEMO / UNVERIFIED`
- **Bundled Ingredient Records**: `21` canonical entries (`haridra`, `shunthi`, `ardraka`, `jeeraka`, `maricha`, `ela`, `twak`, `dhanyaka`, `mishreya`, `amalaki`, `tulasi`, `ashwagandha`, `saindhava`, `guda`, `sharkara`, `madhu`, `ghrita`, `tila`, `godhuma`, `badama`, `draksha`).
- **Bundled Citations**: `22` citation metadata records (`evidenceId` prefixed `demo_*`), all explicitly tagged:
  - `corpusTier: 'demo-unverified'`
  - `expertValidated: false`
- **Educational Concept Cards**: `6` foundational concept summaries (`rasa`, `guna`, `virya`, `vipaka`, `dinacharya`, `ritucharya`).

### Authorship & Copyright Safety
- All English and Hindi summaries inside `server/data/classicalCorpus.ts` and `server/data/sampleProducts.ts` are **original, author-drafted placeholder educational summaries** written for application development and testing.
- **No third-party copyrighted books, commercial translations, Sanskrit shloka corpora, or scraped databases are bundled in this repository.**
- Section references (e.g., *Charaka Samhita, Sutrasthana Ch. 26 & 27*; *Bhavaprakasha Nighantu*; *Ashtanga Hridaya, Sutrasthana Ch. 1, 2, 9*) are factual bibliographic pointers only and are marked `DEMO / UNVERIFIED` until independently verified against primary scholarly editions.

### Requirements Before Production Corpus Replacement
Before changing any record to `corpusTier: 'verified-reference'` and `expertValidated: true`:
1. Source primary Sanskrit texts and/or translations whose copyright status is verified (public domain, Creative Commons, or explicit written permission/license).
2. Document exact edition, publisher/repository URL, verse/sutra reference, and license in this file.
3. Have a qualified Ayurveda/Dravyaguna domain reviewer validate each entry's `Rasa`, `Guna`, `Virya`, `Vipaka`, and summary fidelity.

---

## 2. External AI & Verification Models (Not Bundled)

| Asset | Purpose | Bundled? | Licensing & Attribution Notes |
| --- | --- | --- | --- |
| **`bharatgenai/AyurParam-2.9B`** | Core Ayurveda-specific inference model (called externally via `AYURPARAM_API_URL`) | **No** | Model weights are **not** included in this repository. Operators hosting an inference server must comply with the upstream `bharatgenai/AyurParam-2.9B` model card, license, and usage terms on Hugging Face. |
| **Multilingual NLI Verifier** (`SEMANTIC_VERIFIER_URL`) | Reserved interface for independent semantic entailment verification (`server/services/semanticVerifierInterface.ts`) | **No** | Currently **unavailable** (stub returns `status: 'unavailable'`). When connected, verify the chosen NLI model's license and attribution requirements here. |
| **External OCR Service** (`OCR_SERVICE_URL`) | Optional optical character recognition for packaged food label images (`server/services/ocrService.ts`) | **No** | Currently optional/unconnected in default setup. Operators connecting a third-party OCR provider must follow that provider's license and privacy terms. |

---

## 3. External APIs & Web Services

| Service | Usage | License / Terms & Attribution |
| --- | --- | --- |
| **Open-Meteo Geocoding & Forecast API** (`geocoding-api.open-meteo.com`, `api.open-meteo.com`) | Dynamic live lookup of city coordinates, ambient temperature, relative humidity, and weather codes in `server/services/weatherService.ts` | Open-Meteo free API data is provided under **CC BY 4.0** for non-commercial use (commercial API license required for commercial deployments). Required attribution: *"Weather data by Open-Meteo.com"*. No static weather snapshots are bundled. |
| **WeatherAPI.com Current Weather API** (`api.weatherapi.com`) | Optional automatic server-side backup provider when Open-Meteo fails and `WEATHERAPI_API_KEY` is configured | Subject to the operator's WeatherAPI.com plan and terms of service. API key stays strictly server-side in `process.env.WEATHERAPI_API_KEY`. |
| **FSSAI Official Consumer Grievance Links** (`foscos.fssai.gov.in`, `fssai.gov.in`) | Outbound informational links in **Report Issue** guidance (`src/data/reportIssueGuidance.ts`) | Informational links and publicly listed official helpline/helpdesk details only; AharaLens is not affiliated with FSSAI and does not submit or proxy complaints. |
| **Google Fonts** (`Fraunces`, `Plus Jakarta Sans`, `JetBrains Mono`, `Noto Sans Devanagari`) | Loaded via CDN `<link>` in `index.html` | Served under the **SIL Open Font License (OFL) 1.1** via Google Fonts CDN; font binaries are not bundled in the repository. |

---

## 4. Software Dependencies (`package.json`)

The application relies on open-source npm packages installed at build/runtime (not vendored into source control):
- **React & React DOM** (`react`, `react-dom`) — MIT License
- **Vite & `@vitejs/plugin-react`** — MIT License
- **Express** (`express`) — MIT License
- **Firebase Web SDK & Firebase Admin SDK** (`firebase`, `firebase-admin`) — Apache-2.0 License
- **Tailwind CSS & `@tailwindcss/vite`** — MIT License
- **Lucide React** (`lucide-react`) — ISC License
- **Motion** (`motion`) — MIT License
- **dotenv** — BSD-2-Clause License
- **TypeScript** (`typescript`) — Apache-2.0 License
- **ESLint & `@firebase/eslint-plugin-security-rules`** — MIT / Apache-2.0 Licenses
- **tsx**, **esbuild**, **autoprefixer** — MIT License
- **`@google/genai`** — Apache-2.0 License (present in `package.json` from initial template; **not imported or called** in application runtime, as `AyurParam-2.9B` is the required Ayurveda model).
## Prakriti educational adaptation

The assessment also includes a Marathi translation, spoken options and optional everyday examples. These adaptations require language and practitioner review. The examples do not add points. Voice playback depends on browser support for mr-IN.

Hemant Bhargav et al., [The Brief Prakriti Inventory: Latent structure, reliability, and validity, version 2](https://doi.org/10.12688/wellcomeopenres.25166.2), Table 2 and classification strategy, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). AharaLens condensed and paraphrased the English items, translated them into Hindi and rotated display order. These adaptations have not been independently validated. Use the original publication for the study instrument. Ambiguous lower ties and rounding-sensitive results display counts without assigning a type.
