# Next 90 days: home job planner (prototype)

A customer-side prototype. The customer taps a few answers; AI proposes jobs that may come up in the next 90 days;
the customer decides (I need this / Not needed / Already handled).

What it never does: book services, message anyone, touch accounts, scrape any site, show prices or offers.

## How it is built
- `index.html`: the page (no keys in it).
- `netlify/functions/plan.js`: calls Gemini. The key lives only in Netlify environment variables.
- `netlify/functions/lib.js`: the rules. The model proposes, the code decides: only listed job names pass, one reason and one
  "skip if" line are required, sales words (discount, offer, price, urgency) are rejected, max 5 items.
- If the AI fails or every item is rejected, a small seasonal list is shown and labelled as such.
- Tests: `node test_lib.js` and `node test_handler.js`.

## Environment variables (set in Netlify, never in code)
- `GEMINI_API_KEY`
- `GEMINI_MODEL` (optional, default gemini-3.5-flash-lite)
