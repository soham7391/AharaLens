# AharaLens implementation plan

13 December 2026 · Proposed delivery order for the Techfest demo

## What the audience should see

A person selects Hindi, enters a known allergy in a test profile, photographs the ingredients panel of a real snack, checks the text against the packet and fixes one error. They open an alert to see exactly what triggered it, listen to a short explanation of one ingredient and open its sources. They can explore Prakriti independently. Nobody has to take a questionnaire to scan food.

Use one actual packet for the main demonstration and a second, previously unseen packet for acceptance testing. Choose packets after reading their panels. An instant noodle packet is a candidate. Never hardcode a brand's formula or a predetermined warning.

## Delivery sequence

These are planning estimates for one developer with a content reviewer available in parallel. Review, recording and provider access can extend the schedule. Each row can ship separately.

| Order | Owner and effort | Deliverable | Ready when |
|---|---|---|---|
| 0 | Demo lead + content reviewer, half day | Photograph both panels, transcribe line breaks, mark expected matches, choose study and classical references. Start BPI rights and language review. | A second reader checks the transcripts and expected results. Reserve packet two for the dry run. |
| 1 | Full stack, 2–3 days | Reliable capture, correction and traceable alerts | A fresh photo works on the demo phone. A failed extraction leads to manual entry. Each alert explains its origin. |
| 2 | Full stack + reviewer, 2–3 days | Ingredient cards, cited Ritu, bilingual playback and complaint checks | Every ingredient on packet one has a reviewed card or an explicit gap. At least one has both classical and modern sources and audio. |
| 3 | Demo lead, half day | Rehearsal and fixes | Pass the checklist below on both packets. Freeze this build if time is short. |
| 4 | Frontend + Ayurveda and language reviewers, 3–5 days after clearance | Optional spoken Prakriti inventory | Scoring fixtures, comprehension pilot and save/delete tests pass. Include in the demo only if ready. |
| 5 | Full stack, 1–2 days | Monthly scan log | A month with more than 25 scans reconciles to saved history. |

Keep the existing React, Express and Firebase architecture. No new database, live paper search or model training is required for the first release.

## 1. Capture and explain a real label

**Start with the existing flow.** `src/components/scan/ScanView.tsx` already has camera, upload, editing and confirmation. Preserve the working tree edits there. `server/services/ocrService.ts` already supports external OCR and Gemini Vision. Both OCR and analysis routes in `server/app.ts` require Firebase authentication. Configured credentials alone do not demonstrate a successful scan.

1. Verify sign-in, HTTPS camera access, server configuration and provider quota on the actual phone. Run `npm run check:integrations` and then test a fresh image. Explain external image processing before upload. Crop to the relevant panel, avoid logging images and keep the preview local to the review session.
2. In `src/types/ayurveda.ts`, distinguish acquisition (photo, upload, pasted text, sample) from extraction outcome (live, manual, failed, preset). Fix the pasted-text fallback that can currently report live solely because a provider is configured. Keep failure messages out of ingredient text. A failed image must never produce sample ingredients.
3. Require the provider response to preserve the verbatim transcription, including separate Contains, May contain and facility statements. Keep stable line IDs before `parseIngredientListText` flattens newlines. Show the photo alongside editable lines with zoom, retake and add-missing-line controls. Reset confirmation after every change. Require explicit review of allergen statements, including when unreadable.
4. Send confirmed lines through `src/services/api.ts` to analysis. Derive tokens and their line references server-side. Carry references through `ingredientIdentificationService.ts` and `safetyService.ts`. Keep the existing matched ingredient and add optional evidence with line ID, text, matched span, statement kind and origin. Allow multiple references for repeated or wrapped ingredients. Validate spans against the confirmed text.
5. In `ResultsView.tsx`, show the full original-language line and highlight the matching words. Label sources as OCR transcript, user corrected, manually entered or sample. A transcription can contain errors. If no line exists, show the matched input and explain that the packet line is unavailable. Never invent a quote or translate inside it. Keep profile-only notices separate.
6. Preserve confirmed evidence when reopening a saved report via `userFirestoreService.ts`. Check Firestore rules and old report defaults. Avoid saving the packet image or discarded OCR versions. Show incomplete coverage when a panel is unreadable. Absence of a match cannot establish safety.

**Acceptance fixture** — With milk and peanut selected, use two synthetic lines, “Contains milk powder” and “May contain peanuts”. Expect separate direct and cross-contact explanations. Correct a misspelling and verify the alert changes after reconfirmation. Test milk-free wording, soy milk, compound ingredients, Hindi text, repeated matches, custom allergies and old scans without line IDs. Research content must never suppress an allergy alert.

## 2. Make the evidence useful to the public

Extend `IngredientEvidencePassportCard.tsx` and `src/utils/evidencePassport.ts`. Start with “What is it?” and “Why is it in this food?” in everyday language. Put scientific detail behind an expandable section.

| Section | Implementation and editorial rule |
|---|---|
| Plant identity | Join the canonical ingredient ID to accepted botanical name, family, plant part, taxonomic source and review date. Use a reference such as [Kew Plants of the World Online](https://powo.science.kew.org/). Suppress species claims for ambiguous blends. For additives show the label name, code and function where verified. |
| Traditional context | Reuse `server/data/classicalCorpus.ts` and property verification. Add reviewed uses with edition, chapter, verse, translation and reviewer. Keep demo/unverified markers visible. Review contributed shlokas before publishing. |
| Modern research | Add `server/data/researchEvidence.ts` keyed by ingredient and preparation. Include DOI or PMID, title, year, study design, population, form, dose if reported, outcome, limitations, review date, reviewer and English/Hindi summaries. Link the original paper. |
| What this means here | State whether the form and amount on the packet match the study. Distinguish human trials, observational findings and laboratory research. Show conflicting findings and unknown quantities. If coverage is missing, say “No reviewed study in AharaLens yet.” |

**Editorial workflow.** Inventory all packet ingredients, then expand to the remaining corpus by scan frequency. Search [PubMed](https://pubmed.ncbi.nlm.nih.gov/) using synonyms and preparation. Prefer relevant reviews and human evidence. Write three short sentences covering what was studied, what was found and what remains uncertain. Check retractions, translation and source relevance before marking a record reviewed. Validate IDs and required fields in tests. Publish only reviewed summaries, with a last-checked date. Recheck quarterly and on corrections. Update `SOURCES.md` with provenance and permissions.

Keep deterministic allergy and preference matches distinct from research cautions. A paper mentioning an ingredient cannot justify a harmful-product badge. Require a reviewed, applicable source and exposure context for any caution. Avoid claiming a traditional use is clinically proven. Keep medicinal processing and mercury examples out of food advice. Do not generate treatment or preparation instructions.

**Ritu.** `server/services/weatherService.ts` already returns bilingual summaries and includes weather-dependent branches. Calculate calendar Ritu separately from local conditions. Add a one-sentence reviewed note for each of the six seasons with source title, chapter or verse, edition and translation. Show the calendar convention and a source link on Home and Results. Test season boundaries, location denied and weather unavailable. Preserve existing profile filters on tips.

**Audio and languages.** Reuse `src/data/learnAudioManifest.ts`, `src/utils/learnAudio.ts` and the existing MP3 pattern. Add versioned keys for ingredient summaries, seasonal notes and questions. Provide play, pause, replay and a transcript. Stop playback on language or screen change. Start with English and Hindi, then pilot one locally requested language, potentially Marathi. Review each translation and recording together. Bundle or explicitly cache approved audio for offline replay. Test airplane mode after caching. Do not promise offline OCR, authentication or a full offline app.

**Complaint guidance.** `ReportIssueView.tsx` and `src/data/reportIssueGuidance.ts` already contain two routes. Check the [FSSAI food grievance portal](https://foscos.fssai.gov.in/consumergrievance/Food) and [Ayush Suraksha advertising form](https://suraksha.ayush.gov.in/oa_form) on a phone before release. Their live forms could not be verified during planning. Keep food complaints, misleading AYUSH advertisements and suspected adverse reactions distinct. Verify the appropriate official adverse-reaction route independently before adding it. Do not send adverse reactions to an advertising form.

For each route show eligibility, useful proof such as pack photos, batch, receipt or ad screenshot and date, filing steps, and how to retain a reference number. Distinguish optional proof from official requirements. Add helpline and email only after checking the official site, record the verification date and provide a copyable link. Users submit directly. Never auto-submit or transfer profile details. Test up to the submission screen only.

## 3. Optional spoken Prakriti assessment

**Instrument decision.** Use the [BPI-21 paper, Table 2 and scoring instructions](https://pmc.ncbi.nlm.nih.gov/articles/PMC12780516/) as the first candidate. Record the exact publication version, attribution, reuse terms and any separate instrument, translation or audio rights in `SOURCES.md`. Resolve unclear rights with the authors before distribution. Treat the shared REDCap form as a reference. Avoid copying CCRAS material. If clearance is pending, retain the existing previously assessed option and offer a non-scored educational walkthrough.

1. Add “Take a self-assessment” beside the existing selection in `ProfileView.tsx`. Keep skip and previously assessed choices. Explain educational scope and check the intended population before rollout. Start with adults.
2. Create a versioned item bank with stable option IDs and explicit scoring keys independent of display order. Show one question at a time, progress, back, replay and large tap targets. Read the question and choices aloud with pre-recorded clips. No microphone is needed. Provide optional plain-language explanations for difficult terms such as split ends and bowel movements.
3. Keep the source wording separate from simplified help. Have bilingual reviewers back-translate and compare meaning. Pilot with five target users, including people who prefer listening. Ask them to explain choices in their own words. Revise confusing items. This checks usability only. Label adaptations clearly and do not transfer published validity claims to them.
4. Implement a pure scorer in `src/utils/prakritiScoring.ts`. Require one valid response for each of 21 items. Count one point for the keyed dosha and display each count divided by 21 as a percentage of responses. For example, 10 Vata, 2 Pitta and 9 Kapha gives 47.6%, 9.5% and 42.9%. Show both leading tendencies. Use only documented classification rules for named dual or balanced results. Without a supported cutoff, show the distribution and leave the category unset. Never pick a winner by option order.
   Apply the paper's classification sequence. A single dosha must exceed the other two combined (11+ of 21). For Sama, all three percentages must fall in the published 28–38 band. Otherwise exclude the lowest score to get the dual pair, Vata–Kapha in the example. Confirm rounding against the authors' scoring materials before release because 8/21 is 38.095%. Test 8/7/6 and a tied minimum such as 9/6/6. Show scores alone for unresolved cases.
5. Preserve `previouslyAssessedPrakriti` separately. On explicit save, store only version, language, date and totals in an optional owner-only assessment record. Allow retake and deletion. Keep answers in session memory. Update profile serialization, account deletion and `firestore.rules` together. Do not feed self-assessment into allergy logic or automatically overwrite personalization.
6. Test all-one, near-tie, exact tie, 7/7/7, duplicate or missing items, shuffled options, language switching, skipped save and cross-user access denial.

## 4. Monthly log

Add a month picker on Home. The current `listUserRecentScans` caps results at 25. Add a separate paginated query on `users/{uid}/scans` using the start of the selected month inclusive and next month exclusive in the displayed timezone. Use the stored timestamp type and a stable document cursor. Aggregate client-side initially. Avoid a second copy of scan data.

Show saved scan count, most frequently scanned ingredients and number of scans with direct or cross-contact matches. Count each ingredient once per scan. Exclude samples by default, use historical flags, disclose missing fields and refresh after deletion. Scans do not establish consumption or health trends. Test month rollover, empty months, repeated products, 26+ records and user isolation.

## Release checklist

- Run `npm run lint`, `npm test` and `npm run build`. Extend `server/tests/runTests.ts` with the fixtures above. Test Firestore permissions in an emulator. Record the build ID, device, language, expected result, actual result and defects in the rehearsal notes.
- Run the main flow on mobile data and repeat with the unseen packet under normal lighting. Compare every expected allergen line against the physical packet. Check that corrections persist after reopening. Block the live demo for missed declared allergens, fabricated quotes or sample substitution.
- Repeat with denied camera permission, blurred image, unavailable OCR and failed weather lookup. Keep a clear photo and a manually checked transcript ready. Explicitly announce any fallback. Verify cached audio separately.
- Open a research citation, Ritu source and both government destinations. Check Hindi wrapping and audio synchronisation. Rehearse the optional questionnaire with a disposable test profile. Remove test records afterward.
- Update README and `docs/PROJECT_STATUS.md` with tested capabilities, outstanding evidence gaps and the actual demo mode. Keep Techfest pass registration as a separate team logistics task.
