# Know Your Label | Windows rehearsal

**Opening** — “A barcode can identify a product. Can it tell us what we’re eating? AharaLens helps us check the packet, understand its ingredients and see the evidence behind each explanation.”

## Before presenting

Plug in the laptop. Double-click START-DEMO.cmd in the project folder. If the app is starting, wait for the ready message and type http://127.0.0.1:4180/ directly into Chrome or Edge. Keep the server running. This address works on the laptop only. Use a fictional profile. Refresh clears the session history. Restart the demo before presenting if the 24-hour session or 100-request allowance has expired.

Keep the rehearsal PDF open in another tab. Use the sample if the camera or network fails. The sample skips camera recognition and barcode lookup. It still runs the local analysis. Live weather, online product listings and Gemini ingredient photo extraction depend on connectivity.

## Three-minute walkthrough

1. **Identify a product.** Open Scan and type 3017620422003. During rehearsal Open Food Facts returned Nutella with sugars, ingredients and declared allergens. Explain that the listing may differ from the packet. Only confirm a match if the actual label agrees.
2. **Show a missing list.** Try 8901030518584. During rehearsal Rex Baking Powder had a name only. Point out the manual and photo options. A name alone cannot establish a recipe.
3. **Run a repeatable example.** Reopen Scan, scroll to the sample labels and select Spiced Turmeric & Ginger Herbal Infusion. Review the six entries against the sample text. Tick the ingredient confirmation and select Confirm Ingredients & Analyze. Allow about 30 seconds. Explain that recognition, model output and expert validation are separate checks.
4. **Explain the result.** Expand How this scan was analysed. In rehearsal all six entries had live model results. Six had classical matches awaiting review. Zero had expert validation. The NLI verifier was unavailable. These figures describe this run only. Avoid claims about medical effects, safety or personal risk.
5. **Close.** Select Print / Save as PDF with extra evidence unchecked for the short report. “The goal is to make the label understandable and show where the evidence ends.”

If inference fails, show the saved rehearsal PDF and identify it as a previous run. Never present it as a new scan.
