# Know Your Label | Mac acceptance checks

Use a fictional test profile. Record computer model, chip, macOS version, browser and version, app commit or patch, model hash, date and results. Run browser checks separately in Safari and Chrome. Record each outcome as pass, fail, unavailable or untested.

## Getting started

Run these commands from the updated project using Node 24. Copy the authorized pinned GGUF to `.local-ayurparam/model.gguf` and set server-only credentials as described in the handover. No credentials or model weights are bundled.

```bash
npm ci --legacy-peer-deps --no-audit --no-fund
npm run setup:ayurparam:web
npm run check:mac
npm run evaluate:local
npm run preview:private
```

The Mac check runs portable tests and both builds, checks lesson files and nutrition OCR assets, and on macOS checks the pinned model and available runtimes. Its system voice counts come from macOS say. Safari and Chrome can offer different voices. The check cannot hear pronunciation or exercise camera permissions. Run it before starting the preview because it rebuilds the app.

The browser model launcher detects Google Chrome, Chromium and Microsoft Edge in /Applications and ~/Applications. Use AYURPARAM_BROWSER to override detection. Open http://localhost:4173 in Safari or Chrome. Safari can display the app while a separate Chromium process runs the local model.

For native inference, stop the preview and use [Homebrew llama.cpp](https://formulae.brew.sh/formula/llama.cpp). The launcher checks the Apple Silicon and Intel Homebrew locations, then PATH. It verifies the same model checksum, starts the inference service on loopback and closes it when the session ends.

```bash
brew install llama.cpp
llama-server --version
npm run evaluate:native
npm run dev:ayurparam:native
```

Open http://localhost:3001 unless PORT is overridden. Test the same labels, same model and same profile before comparing latency and reviewer agreement. No higher accuracy is assumed. The native and browser runtimes use different context sizes by default.

## Voice acceptance

Use [Apple's voice settings](https://support.apple.com/en-euro/guide/mac-help/mchlp2290/27/mac/27) to download the voices required for English, Hindi and Marathi if available. Look under Accessibility, Read & Speak, System voice. Then open Profile, Voice and speed, Refresh voices. If needed, quit and reopen the browser. The list comes from [the browser speech API](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis/getVoices). A system voice or Siri voice might not appear there.

- [ ] Check the three language counts. Record actual voice names, locales and device or online labels. A zero count means the browser offered no match.
- [ ] Preview two English variants and available Hindi and Marathi voices. Confirm pronunciations and pauses with a fluent listener. Confirm 2.5, percentages and sentence breaks survive while decorative dots are silent.
- [ ] Choose a different speed per language. Reload the same origin and browser. Check that the choices persist. Change the Home language, then try Learn, Ask Ahara, Profile questions and a report.
- [ ] Download another voice and refresh. Previously chosen voices should remain selected if available. A missing voice must stay within its language. Decline online speech for personal results and verify local playback or a clear unavailable message.
- [ ] Try Learn play, pause, resume, replay, short version and transcript. English and Hindi each have six prerecorded lessons. Marathi needs a matching browser voice for playback. Written content stays available.

## Scan and report acceptance

| Check | Expected behaviour |
|---|---|
| Home, Learn, account | Google sign-in on authorized localhost, language switch, profile save and sign-out. Check separation with two test users. |
| Barcode | Try typed digits, a rotated upload and a camera scan. Check the exact product and variant. A missing listing must allow manual entry. |
| Camera | Test the Mac webcam and phone camera if available. Check permission denial, mirrored preview, readable saved crop, retake, focus hints and curved-label capture. |
| Ingredient extraction | Compare a real packet with the barcode list. Deliberately change a quantity. Check the mismatch, optional replacement, editing, allergy text and confirmation reset. |
| Nutrition | Test a clear English column. With 20 g added sugar per 100 g and a 25 g serving, expect 5 g and 10% of the adult reference. Check zero, blanks, total sugar, sodium units and missing servings. |
| Safety and references | Set a fictional soy allergy. Run the masala oats sample and check soy lecithin. Open the classical and PubMed links. Confirm that expert review remains pending. Test a child profile separately. |
| Results | Check food alternatives, seasonal fallback without weather, PDF print preview and saved PDF, optional evidence detail, copying or sharing, history, monthly log and deletion. |
| Assistant | Try a typed question and microphone permissions if available. Cloud chat requires separate configuration. Text input must remain usable without dictation. |
| Private phone build | Check the invitation separately if running the temporary gateway. No Firebase account or saved personal history should appear there. Scan a product and reopen it before refresh. |

Capture failures with a synthetic or public packet, browser version, exact steps and observed behaviour. Never share invite secrets, credentials, personal profile data or unredacted recordings in a bug report.
