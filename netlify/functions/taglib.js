// Pure logic for the live tagger. "The model proposes, the code decides."
const OPTIONS = {
  primary_theme: ["cancellation_or_no_show","professional_quality","lateness","pricing_or_charges","support_or_resolution","refund_or_payment","app_or_booking_friction","trust_or_safety","service_awareness_or_range","alternatives_mentioned","positive_only","other"],
  repeat_signal: ["will_return","lost","at_risk","none"],
  journey_stage: ["before_booking","during_booking","during_service","after_service","next_need","unclear"],
  problem_described: ["yes","no"]
};
const norm = s => String(s || "").toLowerCase().replace(/\s+/g, " ").trim();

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
  if ((tags.repeat_signal === "lost" || tags.repeat_signal === "will_return") && !tags.quote) {
    const from = tags.repeat_signal;
    tags.repeat_signal = from === "lost" ? "at_risk" : "none";
    checks.push(`Changed "${from}" to "${tags.repeat_signal}": no quote from the review supports a statement about the writer's own future bookings.`);
  }
  if (tags.problem_described === "no" && ["at_risk", "lost"].includes(tags.repeat_signal)) {
    checks.push("Flagged: no problem described but a risk signal was given. Please review by hand.");
  }
  return { ok: true, tags, checks };
}
module.exports = { OPTIONS, cleanText, validateTag };
