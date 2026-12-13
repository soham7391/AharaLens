# AharaLens

**Read a food label, check it against your preferences, and see the evidence behind each explanation.**

AharaLens helps people understand packaged food in **English, Hindi and Marathi**. It connects ingredient and allergen alerts to the words on the packet, explains selected research in everyday language, and presents Ayurvedic references with their evidence status.

[Quick start](#quick-start) · [Try the demo](#try-the-demo) · [How it works](#how-it-works) · [Validation](#validation) · [Setup guide](docs/ENVIRONMENT_SETUP.md)

> **Educational prototype.** An absent alert cannot establish that a food is safe. Check the original label, including cross-contact warnings. The classical corpus is marked **demo/unverified**. The Prakriti questionnaire is for reflection and does not diagnose a constitution or a medical condition.

## Quick start

Use Node.js and npm. The team tested development on Windows with Node.js 24. From a fresh checkout, run the following commands in the repository root.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000) unless you set a different `PORT`. The development command starts Express and Vite together. Guest samples and Learn are the quickest ways to explore without a sign-in, model download or Gemini key.

For optional services, copy [`.env.example`](.env.example) to `.env` **only if you do not already have one**. Restart the server after changes. Check [the capabilities endpoint](http://localhost:3000/api/capabilities) on the port you started to see which features are configured.

## Try the demo

1. **Open a guest sample.** Choose **Whole Wheat Cardamom & Jaggery Cookies** and inspect the ingredient list. Look for whole wheat flour and cow ghee. Open an ingredient to see its label text and reference status.
2. **Try a profile.** Sign in with Google and use a test profile with a dairy restriction. Analyse the same cookie label through Scan. Compare the alert with the original line for cow ghee.
3. **Use a real packet.** Enter the ingredients manually or upload a photo when OCR is configured. Correct missed words and review “contains” and “may contain” statements before confirming.
4. **Ask Ahara.** Try “Explain this report”, “What should I eat today?” and “More ideas”. Switch languages and try “आज क्या खाऊँ?” or “आज काय खाऊ?”.
5. **Inspect a source.** Ask “What does research say about beetroot?” and compare the explanation with its PubMed link. Check which preparation the study examined before applying the finding to a different food.

See the [demo rehearsal](docs/DEMO_REHEARSAL.md) for sample expectations and fallback steps.

## What you can do

| Area | Features |
| --- | --- |
| Scan and Results | Review OCR or typed text, inspect ingredient matches and warnings, and see unknown items and evidence gaps. |
| Ahara Assistant | Ask about the current screen, compare saved reports, explore cooking steps and ask follow-up questions. Optional Gemini support extends coverage to general questions and research. |
| Personalised meals | Browse 11 meal ideas, a side and a drink. Meal type and season affect ordering. The app checks listed ingredients against saved restrictions. Linked recipes can include extras. |
| Profile and history | Manage allergies, dietary preferences and a previously assessed Prakriti. Explore a separate 21-question practice assessment, review saved scans and view monthly activity. |
| Learn and audio | Explore Ayurvedic concepts and seasonal context. Choose a reading voice and speed in Profile. Available voices and dictation depend on the browser, device and language. |
| Report an issue | Find guidance and official routes for food complaints and Ayurveda-related concerns. The user submits the complaint directly to the relevant authority. |

## How it works

The React and TypeScript frontend uses Vite and Tailwind CSS. An Express server handles analysis and provider requests. Firebase Authentication and Firestore support signed-in profiles and saved reports.

- **Label checks** use ingredient matching and rules for allergens, cross-contact and dietary preferences. Review the confirmed text because missed or ambiguous ingredients can affect the result.
- **Ayurveda** uses retrieved classical records. In local live mode, AyurParam selects a supported excerpt or declines to select one. The app checks evidence IDs and property mappings. Running the model does not authenticate the source text.
- **Modern research** starts with saved summaries. With Gemini enabled, eligible questions can search PubMed and fall back to Europe PMC. Ahara links the selected review and labels the generated abstract summary. A citation alone cannot establish that the interpretation is correct.
- **Personalisation** filters meal ideas locally. Saved Prakriti selects a reflection prompt. It does not determine which foods to exclude.
- **Current questions** can use Google Search through Gemini. If current sources are unavailable, Ahara can show a dated FSSAI summary. Search quotas and provider outages can limit live answers.

## Optional services

| Capability | Setup |
| --- | --- |
| Sign-in and history | Review [Firebase configuration](firebase-applet-config.json), authorised domains and [Firestore rules](firestore.rules) before using a new Firebase project. |
| Photo extraction | Configure `OCR_SERVICE_URL` and its credentials or set `GEMINI_API_KEY` for Gemini Vision. Manual entry remains available. |
| General questions and live research | Set the server-side `GEMINI_API_KEY`, sign in and enable Gemini in Ahara. Provider calls can incur charges. |
| Weather | Open-Meteo is the primary provider. `WEATHERAPI_API_KEY` enables a backup. A calendar estimate may appear when live weather is unavailable. |
| Classical inference | The standard setup uses demo mode. Use the Windows launcher below or configure an external endpoint as described in the [environment guide](docs/ENVIRONMENT_SETUP.md). |

### Local AyurParam on Windows x64

After installing dependencies, run the setup script once on a fresh machine. It downloads a CPU runtime and approximately 1.82 GB of community-quantised model weights into `.local-ayurparam/`. Review the [download sources and integrity checks](docs/ENVIRONMENT_SETUP.md) first.

```powershell
.\server\scripts\setupLocalAyurParam.ps1
npm run evaluate:local
npm run dev:ayurparam
```

Open [localhost:3001](http://localhost:3001). The launcher starts the app and model together. Press **Ctrl+C** to stop both. This mode leaves the ordinary `npm run dev` configuration unchanged. OCR, cloud storage, weather and online research still have separate network requirements.

## Privacy and data flow

- Signed-in analysis and history use Firebase. Keep test profiles separate from real personal information.
- Photo extraction sends submitted images to the configured OCR provider. Browser dictation may use an external speech service.
- With Gemini enabled, eligible questions can include the current screen name, language and up to two previous questions for a follow-up. Saved profiles and scan records stay out of the assistant's Gemini prompt. Avoid typing private details into questions.
- Literature searches send an extracted ingredient name to the research provider. Selected public abstract text may go to Gemini for summarisation and translation.
- Keep `.env`, credentials, private photos, user records and model weights out of Git. See the [environment guide](docs/ENVIRONMENT_SETUP.md) for service configuration.

## Validation

| Command | What it checks |
| --- | --- |
| `npm run lint` | TypeScript type checking |
| `npm test` | Automated regression tests |
| `npm run build` | Frontend production build |
| `npm run evaluate` | Repeatable sample analysis with synthetic fixtures |
| `npm run check:integrations` | Configured service diagnostics, which may contact providers |

The 13 December 2026 development run passed **106 automated tests**, type checking and the production build. These checks do not measure real-world OCR accuracy, clinical correctness or translation quality. Live search and narration should be rehearsed on the presentation device.

- [Assistant validation](docs/AHARA_VALIDATION.md) and [conversation evaluation](docs/AHARA_CONVERSATION_EVAL.md)
- [Research audit](docs/RESEARCH_AUDIT.md) and [sources and licences](SOURCES.md)
- [Implementation plan](docs/IMPLEMENTATION_PLAN.md) and [project status notes](docs/PROJECT_STATUS.md)

## Licence

AharaLens code is released under the [MIT License](LICENSE). External models, datasets and linked publications have their own terms.
