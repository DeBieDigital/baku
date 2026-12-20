import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { handle } = require("../functions/packages/contact/send/index.js");

const ORIGIN = "https://www.bakumetaalbewerking.nl";

function event(body = {}, { method = "POST", origin = ORIGIN } = {}) {
  return {
    naam: "Jan Jansen",
    email: "jan@example.com",
    telefoon: "0612345678",
    bericht: "Kunnen jullie 10 bussen draaien?",
    ...body,
    http: { method, headers: origin ? { origin } : {} },
  };
}

function fakeFetch(status = 200) {
  const calls = [];
  const impl = async (url, init) => {
    calls.push({ url, init, payload: JSON.parse(init.body) });
    return new Response(JSON.stringify({ id: "test" }), { status });
  };
  return { impl, calls };
}

const env = { RESEND_API_KEY: "re_test" };

test("sends a valid message to Resend", async () => {
  const fetch = fakeFetch();
  const res = await handle(event(), env, fetch.impl);

  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { ok: true });
  assert.equal(fetch.calls.length, 1);

  const { url, init, payload } = fetch.calls[0];
  assert.equal(url, "https://api.resend.com/emails");
  assert.equal(init.headers.Authorization, "Bearer re_test");
  assert.deepEqual(payload.to, ["info@bakumetaal.nl"]);
  assert.equal(payload.reply_to, "jan@example.com");
  assert.equal(payload.subject, "Websitebericht van Jan Jansen");
  assert.match(payload.text, /Kunnen jullie 10 bussen draaien\?/);
});

test("escapes HTML and strips line breaks from the subject", async () => {
  const fetch = fakeFetch();
  await handle(
    event({ naam: "Evil\r\nBcc: x@y.z", bericht: "<script>alert(1)</script>" }),
    env,
    fetch.impl,
  );

  const { payload } = fetch.calls[0];
  assert.equal(payload.subject, "Websitebericht van Evil Bcc: x@y.z");
  assert.ok(!payload.html.includes("<script>"));
  assert.ok(payload.html.includes("&lt;script&gt;"));
});

test("rejects missing and invalid fields", async () => {
  const fetch = fakeFetch();
  const res = await handle(
    event({ naam: " ", email: "geen-mail", bericht: "" }),
    env,
    fetch.impl,
  );

  assert.equal(res.statusCode, 400);
  assert.deepEqual(res.body.fields.sort(), ["bericht", "email", "naam"]);
  assert.equal(fetch.calls.length, 0);
});

test("rejects overly long messages", async () => {
  const res = await handle(event({ bericht: "x".repeat(5001) }), env, fakeFetch().impl);
  assert.equal(res.statusCode, 400);
  assert.deepEqual(res.body.fields, ["bericht"]);
});

test("silently drops honeypot submissions", async () => {
  const fetch = fakeFetch();
  const res = await handle(event({ website: "http://spam.example" }), env, fetch.impl);

  assert.equal(res.statusCode, 200);
  assert.equal(fetch.calls.length, 0);
});

test("only accepts POST", async () => {
  const res = await handle(event({}, { method: "GET" }), env, fakeFetch().impl);
  assert.equal(res.statusCode, 405);
});

test("blocks foreign origins but allows a missing origin", async () => {
  const foreign = await handle(
    event({}, { origin: "https://evil.example" }),
    env,
    fakeFetch().impl,
  );
  assert.equal(foreign.statusCode, 403);

  const none = await handle(event({}, { origin: null }), env, fakeFetch().impl);
  assert.equal(none.statusCode, 200);
});

test("allows localhost only when explicitly enabled", async () => {
  const local = { origin: "http://localhost:5199" };
  const blocked = await handle(event({}, local), env, fakeFetch().impl);
  assert.equal(blocked.statusCode, 403);

  const allowed = await handle(
    event({}, local),
    { ...env, CONTACT_ALLOW_LOCALHOST: "1" },
    fakeFetch().impl,
  );
  assert.equal(allowed.statusCode, 200);
});

test("reports a missing or unresolved API key", async () => {
  for (const value of [undefined, "", "${RESEND_API_KEY}"]) {
    const res = await handle(event(), { RESEND_API_KEY: value }, fakeFetch().impl);
    assert.equal(res.statusCode, 500);
    assert.equal(res.body.error, "not_configured");
  }
});

test("returns 502 when Resend fails", async () => {
  const res = await handle(event(), env, fakeFetch(422).impl);
  assert.equal(res.statusCode, 502);
  assert.equal(res.body.error, "send_failed");
});

test("dry run never calls Resend", async () => {
  const fetch = fakeFetch();
  const res = await handle(event(), { CONTACT_DRY_RUN: "1" }, fetch.impl);
  assert.equal(res.statusCode, 200);
  assert.equal(fetch.calls.length, 0);
});
