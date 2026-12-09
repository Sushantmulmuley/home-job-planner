// Anonymous usefulness tap. Stores nothing: it only writes one log line
// (visible in Netlify function logs) with an enum answer and small counts.
const USEFUL = ["yes", "a_bit", "no"];
const CLARITY = ["yes", "not_yet"];
const ROUTES = ["known", "local", "platform", "self"];
const num = v => (Number.isInteger(v) && v >= 0 && v <= 20 ? v : 0);

function clean(b) {
  if (!b || typeof b !== "object") return null;
  const useful = USEFUL.includes(b.useful) ? b.useful : null;
  const clarity = CLARITY.includes(b.clarity) ? b.clarity : null;
  if (!useful && !clarity) return null;
  const routes = {};
  for (const r of ROUTES) routes[r] = num(b.routes && b.routes[r]);
  return {
    event: "readyhome_feedback",
    useful,
    clarity,
    mode: b.mode === "now" ? "now" : "list",
    shown: num(b.shown),
    needed: num(b.needed),
    not_needed: num(b.not_needed),
    handled: num(b.handled),
    routes
  };
}

exports.clean = clean;
exports.handler = async event => {
  if (event.httpMethod !== "POST") return { statusCode: 405, body: "Method not allowed" };
  let body;
  try { body = JSON.parse(event.body || "{}"); } catch (_) { return { statusCode: 400, body: "Bad request" }; }
  const rec = clean(body);
  if (!rec) return { statusCode: 400, body: "Bad request" };
  console.log(JSON.stringify(rec));
  return { statusCode: 200, headers: { "content-type": "application/json" }, body: '{"ok":true}' };
};
