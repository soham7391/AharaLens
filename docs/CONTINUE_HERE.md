# AharaLens · Know Your Label

Team handover · 15 December 2026

**Goal** — Help someone read a packaged food label and explain what each ingredient does, how much sugar the packet declares, and which Ayurvedic properties have a traceable source. Keep the packet, database, traditional texts and modern research distinguishable throughout the app and PDF.

## Start on the Mac

From the clone, run `git status --short --branch`. With a clean main branch, run `git pull --ff-only origin main`. Skip the old ZIP patches. If you already applied a patch or have local edits, preserve them and test in a separate directory instead.

```bash
git fetch origin main
git worktree add --detach ../AharaLens-review origin/main
cd ../AharaLens-review
```

Use Node 24. Follow [environment setup](ENVIRONMENT_SETUP.md) for private configuration and [Mac checks](MAC_CHECKS.md) for installation, model setup and launch. A separate checkout needs its own private configuration and authorized model. Keep credentials, invites and model files outside Git.

## Current baseline

Barcode camera, photo upload and typed digits use Open Food Facts. A complete listing can proceed to review without a photo. When only a name comes back, use guided ingredient OCR or type the packet text. Review and confirm before analysis. Nutrition panel extraction, packet comparison, multilingual speech and browser/native model launchers are available for testing.

Windows passed 132 tests and both builds. Simulated voice selection passed. Mac hardware, speech quality and model accuracy still need measurement.

## Work in priority order

1. **Reproduce a scan on Mac.** Run the Mac checks in Safari and Chrome. Try Rex Baking Powder (8901030518584), previously missing ingredients, and one packet with a complete listing. Save the expected label text first. Test a conflicting listing, a blurry photo and a curved label. Pass when users can correct every discrepancy, see the source and finish without invented ingredients. Record current listings because they can change.
2. **Review evidence with the BAMS teammate.** Start with the actual demo packets. Trace each ingredient from printed name through alias and preparation to the [21 candidate passages](CLASSICAL_REFERENCE_REVIEW.md). Record edition, verse, supported claim, reviewer decision and date. Keep unresolved matches visible. Separate modern research and additive functions from classical properties. Add tests for accepted and rejected matches before changing verification badges.
3. **Check nutrition and reports.** Compare total and added sugars against the packet per serving and per 100 g or 100 ml. Check missing values, decimal points and units. Preserve unknowns. Show percentages only with a stated denominator. Never derive a personal risk percentage from ingredient presence. Compare the short PDF with the screen.
4. **Compare AyurParam runtimes.** Run `npm run evaluate:local` and `npm run evaluate:native` separately with the same model and confirmed inputs. Count supported, unsupported and withheld claims against reviewed answers. Record latency and failures separately. Retain the baseline until the comparison supports a change.
5. **Test speech and phone access.** Listen in English, Hindi and Marathi in Learn and Results. Check separators, numbers, language switching, missing voices and local-only playback. Test the private invitation in a fresh phone browser. Keep permanent hosting pending a host decision.

## Next team update

For each run record commit, device, browser, packet, expected result, observed result, pass or fail, owner and retest date. Use fictional profiles and redact private links. Prioritize wrong ingredients, unsupported claims and unit errors before cosmetic changes. Keep unpackaged dish estimation outside this release.
