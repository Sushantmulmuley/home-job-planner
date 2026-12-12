# TrueVoice and ReadyHome (case-study prototypes)

Two independent prototypes for a case study. Not official products of any company. They use only public reviews and what a person types in.

## TrueVoice: discovery engine (`engine.html`)
Reads public app-store reviews, labels each with a fixed codebook (theme, repeat signal, journey stage, problem described), checks every AI label in code, and shows what public data can and cannot tell us. Results are split by star rating because written reviews skew negative.
- `netlify/functions/tag.js`, `taglib.js`, `codebook.js`: live "try one review" tagger. The model proposes; code rejects anything outside the codebook, and a "lost" or "will return" label needs a quote where the writer says what they themselves will do.
- `data/findings.json`: the findings shown on the page.

## ReadyHome: MVP (`index.html`)
Helps a customer decide who to ask for the next home job, before calling anyone. Two paths: "Need a job done right now?" and "Plan ahead for 90 days".
- The customer decides at every step: I need this, Not needed, Already handled. For each needed job: three checks (arrival window, who is coming, what if the work is wrong), then "who will you ask?" (someone I know, a local provider, an app or platform, or myself).
- `netlify/functions/plan.js`, `lib.js`: AI proposes jobs; code enforces caps of 2, 3 or 5 jobs by style, valid job names, a reason for each, no sales language, season rules.
- `netlify/functions/feedback.js`: one-tap "Can you picture who will come, and when?" and "Was this useful?". Anonymous; logs counts and the route chosen only; nothing stored.

## What neither tool does
Book anything, message anyone, touch an account, scrape a site, show prices or offers, or save names or personal details.

## Tests
`node test_lib.js`, `node test_handler.js`, `node test_tag.js`, `node test_feedback.js`

## Environment variables (set in Netlify, never in code)
- `GEMINI_API_KEY`
