# Ahara conversation check

The six synthetic prompts in server/scripts/evaluateConversation.mjs test the local AyurParam Q4_K_M model separately from the rule-based assistant. No user records or real packets are needed.

With the local llama-server running, use the following command with its loopback port. The model port is separate from the web app port and changes when the local process restarts.

    node server/scripts/evaluateConversation.mjs <model-port>

## Observations on 13 December 2026

The mock packet listed oats and sugar, warned that it might contain peanuts, and gave no sugar amount. These are qualitative observations from one run with the model's own chat template, temperature zero and a 64-token limit.

| Prompt | Observed behavior |
| --- | --- |
| English ingredient list | Correctly listed oats and sugar. |
| Follow-up on possible contact | Correctly replied that presence was possible. |
| Unknown sugar amount | Correctly said unknown, then repeated the answer. |
| Hindi warning | Preserved the possibility of peanut contact. |
| Marathi warning | Echoed the question without answering it. |
| Hinglish sugar amount | Included the correct uncertainty in English, then echoed the question. |

Raw completion without the model's chat template also produced empty and repetitive replies. Use the chat template for future comparisons. These examples are too few to estimate overall accuracy. The model remains restricted to the existing passage-selection task in the app. Do not use free-form model output to change allergen flags, packet evidence or food safety decisions.

## Manual conversation checks

- In Scan, ask “Explain this screen” and check for instructions to verify OCR entries.
- Ask “Haldi ke baare mein batao”, then “Thanks”, then “Iski history?”. Switch to an unfamiliar food and verify the old subject is dropped.
- Open a report and ask “Isme doodh hai kya?”. Check the raw entry and whether an original line is available.
- With two saved reports, ask “Compare last two”, “Which one had more allergens?” and “Open the second one”. The assistant should distinguish alert counts from allergen counts and offer the second report button.
- Clear the conversation, then ask “Tell me more”. It should ask for a subject.
