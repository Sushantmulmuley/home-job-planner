const a = require("assert");
const { handler, clean } = require("./netlify/functions/feedback");
(async () => {
  a.strictEqual(clean({ useful: "maybe" }), null);
  a.strictEqual(clean(null), null);
  a.strictEqual(clean({ clarity: "yes" }).clarity, "yes");
  a.strictEqual(clean({ clarity: "maybe" }), null);
  const r = clean({ useful: "yes", mode: "now", shown: 99, needed: 1, routes: { local: 1, hack: 5 } });
  a.strictEqual(r.shown, 0);
  a.strictEqual(r.routes.local, 1);
  a.strictEqual(r.routes.hack, undefined);
  a.strictEqual((await handler({ httpMethod: "GET" })).statusCode, 405);
  a.strictEqual((await handler({ httpMethod: "POST", body: "{}" })).statusCode, 400);
  const ok = await handler({ httpMethod: "POST", body: JSON.stringify({ useful: "a_bit", mode: "list", shown: 3, needed: 1, not_needed: 2, handled: 0, routes: { known: 1 } }) });
  a.strictEqual(ok.statusCode, 200);
  console.log("feedback ok");
})();
