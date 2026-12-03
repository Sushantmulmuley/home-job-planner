const { validate, fallback, buildPrompt, cleanInput } = require("./lib");

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return { statusCode: 405, body: "POST only" };
  let body; try { body = JSON.parse(event.body || "{}"); } catch { return { statusCode: 400, body: "bad json" }; }
  const inp = cleanInput(body);
  const month = new Date().getUTCMonth() + 1;
  const key = process.env.GEMINI_API_KEY, model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const reply = (obj) => ({ statusCode: 200, headers: { "Content-Type": "application/json" }, body: JSON.stringify(obj) });
  if (!key) return reply({ source: "fallback", note: "no_key", items: fallback(month), rejected: [] });
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: buildPrompt(inp, month) }] }],
                             generationConfig: { responseMimeType: "application/json", temperature: 0.2 } })
    });
    if (!r.ok) return reply({ source: "fallback", note: "ai_http_" + r.status, items: fallback(month), rejected: [] });
    const data = await r.json();
    const raw = JSON.parse(data.candidates[0].content.parts[0].text);
    const { items, rejected } = validate(raw);
    if (!items.length) return reply({ source: "fallback", note: "all_rejected", items: fallback(month), rejected });
    return reply({ source: "ai", items, rejected });
  } catch (e) {
    return reply({ source: "fallback", note: "ai_error", items: fallback(month), rejected: [] });
  }
};
