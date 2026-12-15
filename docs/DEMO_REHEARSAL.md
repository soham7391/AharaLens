# AharaLens jury rehearsal and evaluation

## Optional barcode demo

1. Sign in at [the private preview](http://localhost:4173), open Scan and choose **Scan barcode**. Keep the vertical bars and both white margins in the guide. The camera reads EAN-8, EAN-13 and UPC-A locally. You can also type 8, 12, 13 or 14 digits.
2. For a lookup rehearsal, try `3017620422003`. The app requests the code from [Open Food Facts](https://world.openfoodfacts.org/product/3017620422003). Listings can change. No camera image is sent for this lookup.
3. Check the product, ingredient list and allergy notices against the packet. **Review these ingredients** replaces the scan inputs. Correct differences and add any missing allergen statements before confirming. Only the reviewed entries go through analysis. Database text is never treated as a photographed label.
4. For an absent or incomplete listing, use **Photograph ingredient label** or enter the label manually. Report barcode lookup and camera OCR as separate tests.

## Recorded baseline · 13 December 2026

The build and TypeScript checks passed. All 51 automated tests passed, including simulated provider errors. The table records synthetic fixtures from `npm run evaluate`. These are repeatable software checks. They cannot establish clinical accuracy, real packet OCR accuracy or live model performance.

| Same sample cardamom biscuits | Observed direct match | Transcript check |
|---|---|---|
| Neutral profile | None | No allergy quote expected |
| Dairy selected | Cow Ghee (Clarified Butter) | Matched original sample line |
| Gluten selected | Whole Wheat Flour (Atta) | Matched original sample line |

For each of English and Hindi, turmeric and ginger each returned one demo citation and two visible demo claims. The synthetic unknown ingredient returned zero references, zero visible claims and no classical properties. No claim was generated for that item, so it does not count as a rejected model claim.

## Two-minute walkthrough

1. **0–30 seconds** — Use a disposable signed-in test profile. Photograph the back of a real packet or choose a clearly labelled sample. Compare the physical ingredient and allergy declarations with the transcript before confirming. Pasted text uses manual mode. A missing transcript cannot support a direct quote.
2. **30–60 seconds** — Open an alert and point to the supporting line. Switch profiles and repeat with the same input. Guest samples use a neutral profile. The automated biscuit comparison above can also be shown from the terminal.
3. **60–90 seconds** — Expand an ingredient passport and read the source status aloud. Compare a mapped ingredient with an unmapped one. Show the analysis breakdown. Its timing includes server processing and weather lookup but excludes image extraction. A reference count says nothing about source quality.
4. **90–120 seconds** — Open Profile → Voice and speed and preview the voice. Automatic English prefers Neerja, then Prabhat, then a local Indian voice. Check Learn, ingredient explanations and assessment prompts at the same speed. Online narration of personal alerts and assessment results asks first. Cancel to use an available local voice. Use Play offline recording for the original MP3.

## Release gates

- **Model** — Run `npm run evaluate:local` and then `npm run dev:ayurparam` using [environment setup](ENVIRONMENT_SETUP.md). The first local CPU run took 2.35 seconds for the English batch and 3.29 seconds for Hindi, excluding startup. Turmeric received a classical summary in both languages. Ginger received one in Hindi and no selection in English. The unknown input had no matching record and was skipped. These few examples measure execution only. Review the differences with an Ayurveda expert. Hosted deployment still requires its own endpoint.
- **Evidence** — Keep the demo corpus labels until an Ayurveda reviewer has checked the edition, passage, translation and individual claims. Record reviewer, date and disagreements. Independent semantic verification was unavailable in the baseline.
- **Device** — Confirm camera access, OCR, saving and reopening a report, actual device voice playback, Hindi pronunciation and official complaint links on the presentation phone. Repeat with an unseen packet and a deliberately blurred photograph.
- **Measurements** — For each real packet record the manually transcribed panel, extracted entries, missed and extra alerts, source-line mismatches and elapsed time. Report denominators, failures and provider mode. Never pool live, manual and sample results.
