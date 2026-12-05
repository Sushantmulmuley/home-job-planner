// Pure logic for the live tagger. "The model proposes, the code decides."
const OPTIONS = {
  primary_theme: ["cancellation_or_no_show","professional_quality","lateness","pricing_or_charges","support_or_resolution","refund_or_payment","app_or_booking_friction","trust_or_safety","service_awareness_or_range","alternatives_mentioned","positive_only","other"],
  repeat_signal: ["will_return","lost","at_risk","none"],
  journey_stage: ["before_booking","during_booking","during_service","after_service","next_need","unclear"],
  problem_described: ["yes","no"]
};
const norm = s => String(s || "").toLowerCase().replace(/\s+/g, " ").trim();

// The quote must be about the WRITER's own behaviour, not advice to others.
const OWN_LOST = /(stopped|stop using|uninstall|never (again|book|use|using|booking)|won'?t (book|use|be (booking|using))|will not (book|use)|not (going to|gonna) (book|use)|no longer|switched|moved (to|on)|deleted (the )?app|quit|done with|not using|i (will )?avoid|we (will )?avoid|last time i|going (local|elsewhere)|never going)/i;
const OTHERS = /(everyone|everybody|anyone|others|people|you should|don'?t book|do not book)/i;
const OWN_RETURN = /(again|next time|regularly|always (use|book|call)|will (book|use|call)|keep (using|booking)|my (go-?to|first choice)|go-?to|repeat customer)/i;
function supports(signal, quote) {
  if (signal === "lost") return OWN_LOST.test(quote) && !(OTHERS.test(quote) && !/\b(i|we|my|our)\b/i.test(quote));
  if (signal === "will_return") return OWN_RETURN.test(quote);
  return true;
}

function cleanText(t) {
  const s = String(t || "").replace(/\s+/g, " ").trim().slice(0, 1000);
  return { text: s, words: s ? s.split(" ").length : 0 };
}

// returns { ok, tags, checks[] , rejected? }
function validateTag(raw, text) {
  const checks = [];
  if (!raw || typeof raw !== "object") return { ok: false, rejected: "unreadable_answer", checks };
  const tags = {};
  for (const k of Object.keys(OPTIONS)) {
    const v = String(raw[k] || "").trim();
    if (!OPTIONS[k].includes(v)) return { ok: false, rejected: "invalid_option:" + k, checks };
    tags[k] = v;
  }
  const quote = String(raw.quote || "").trim();
  const found = quote && norm(text).includes(norm(quote));
  if (quote && !found) checks.push("The quoted evidence is not in the review, so the quote was dropped.");
  tags.quote = found ? quote : "";
  // Rule from our golden set: the AI over-reads anger as 'lost'. A strong signal needs the writer's own words.
  if ((tags.repeat_signal === "lost" || tags.repeat_signal === "will_return") && !(tags.quote && supports(tags.repeat_signal, tags.quote))) {
    const from = tags.repeat_signal;
    tags.repeat_signal = from === "lost" ? "at_risk" : "none";
    checks.push(`Changed "${from}" to "${tags.repeat_signal}": ${tags.quote ? "the quote is not the writer saying what they themselves will do (it may be advice to others)" : "no quote from the review supports a statement about the writer's own future bookings"}.`);
  }
  if (tags.problem_described === "no" && ["at_risk", "lost"].includes(tags.repeat_signal)) {
    checks.push("Flagged: no problem described but a risk signal was given. Please review by hand.");
  }
  return { ok: true, tags, checks };
}
module.exports = { OPTIONS, cleanText, validateTag };
