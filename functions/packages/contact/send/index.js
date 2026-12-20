// Contact form handler, deployed as a DigitalOcean Function (App Platform
// functions component "api", served at /api/contact/send).
//
// The static site posts JSON here; this function validates it and sends the
// message to BaKu through the Resend API. RESEND_API_KEY is the only secret and
// comes from the app spec via project.yml.

const RESEND_URL = "https://api.resend.com/emails";

const DEFAULT_TO = "info@bakumetaal.nl";
const DEFAULT_FROM = "BaKu website <website@bakumetaalbewerking.nl>";

const ALLOWED_ORIGINS = [
  "https://www.bakumetaalbewerking.nl",
  "https://bakumetaalbewerking.nl",
];

const LIMITS = { naam: 100, email: 254, telefoon: 40, bericht: 5000 };

// Deliberately simple: one @, no spaces, a dot in the domain part.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function json(statusCode, body) {
  return {
    statusCode,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    body,
  };
}

function clean(value) {
  return typeof value === "string" ? value.trim() : "";
}

// Single-line fields end up in the subject, so collapse any line breaks.
function singleLine(value) {
  return clean(value).replace(/[\r\n]+/g, " ");
}

function escapeHtml(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// project.yml substitutes "${VAR}"; an unset variable can arrive empty or as
// the literal placeholder, so treat both as "not configured".
function envValue(env, key) {
  const value = clean(env[key]);
  return value && !value.startsWith("${") ? value : "";
}

function isAllowedOrigin(origin, env) {
  if (!origin) return true; // Same-origin requests from some browsers omit it.
  if (ALLOWED_ORIGINS.includes(origin)) return true;
  return envValue(env, "CONTACT_ALLOW_LOCALHOST") === "1" &&
    /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
}

function validate(event) {
  const data = {
    naam: singleLine(event.naam),
    email: singleLine(event.email),
    telefoon: singleLine(event.telefoon),
    bericht: clean(event.bericht),
  };

  const errors = [];
  if (!data.naam) errors.push("naam");
  if (!EMAIL_PATTERN.test(data.email)) errors.push("email");
  if (!data.bericht) errors.push("bericht");
  for (const [field, max] of Object.entries(LIMITS)) {
    if (data[field].length > max) errors.push(field);
  }

  return { data, errors: [...new Set(errors)] };
}

function buildEmail(data) {
  const rows = [
    ["Naam", data.naam],
    ["E-mail", data.email],
    ["Telefoon", data.telefoon || "-"],
  ];

  const text = [
    ...rows.map(([label, value]) => `${label}: ${value}`),
    "",
    data.bericht,
  ].join("\n");

  const html = `
<div style="font-family: Arial, sans-serif; font-size: 15px; color: #111;">
  <p>Nieuw bericht via het contactformulier op bakumetaalbewerking.nl.</p>
  <table cellpadding="4" style="border-collapse: collapse;">
    ${rows
      .map(
        ([label, value]) =>
          `<tr><td style="color:#555;">${label}</td><td>${escapeHtml(value)}</td></tr>`,
      )
      .join("\n    ")}
  </table>
  <p style="white-space: pre-wrap; margin-top: 16px;">${escapeHtml(data.bericht)}</p>
</div>`.trim();

  return {
    subject: `Websitebericht van ${data.naam}`,
    text,
    html,
  };
}

async function handle(event, env = process.env, fetchImpl = globalThis.fetch) {
  const http = event.http || {};
  const method = (http.method || "").toUpperCase();
  const headers = http.headers || {};

  if (method !== "POST") {
    return json(405, { ok: false, error: "method_not_allowed" });
  }

  if (!isAllowedOrigin(headers.origin, env)) {
    return json(403, { ok: false, error: "forbidden" });
  }

  // Honeypot: real visitors never see or fill this field. Pretend it worked so
  // bots get no signal.
  if (clean(event.website)) {
    return json(200, { ok: true });
  }

  const { data, errors } = validate(event);
  if (errors.length > 0) {
    return json(400, { ok: false, error: "invalid", fields: errors });
  }

  const mail = buildEmail(data);
  const payload = {
    from: envValue(env, "CONTACT_FROM") || DEFAULT_FROM,
    to: [envValue(env, "CONTACT_TO") || DEFAULT_TO],
    reply_to: data.email,
    ...mail,
  };

  if (envValue(env, "CONTACT_DRY_RUN") === "1") {
    console.log("[contact] dry run, not sending:", JSON.stringify(payload));
    return json(200, { ok: true, dryRun: true });
  }

  const apiKey = envValue(env, "RESEND_API_KEY");
  if (!apiKey) {
    console.error("[contact] RESEND_API_KEY is not configured");
    return json(500, { ok: false, error: "not_configured" });
  }

  let response;
  try {
    response = await fetchImpl(RESEND_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(8000),
    });
  } catch (error) {
    console.error("[contact] Resend request failed:", error.message);
    return json(502, { ok: false, error: "send_failed" });
  }

  if (!response.ok) {
    // Log Resend's error, never the visitor's message.
    const detail = await response.text().catch(() => "");
    console.error(`[contact] Resend returned ${response.status}: ${detail}`);
    return json(502, { ok: false, error: "send_failed" });
  }

  return json(200, { ok: true });
}

async function main(event) {
  return handle(event);
}

module.exports = { main, handle, validate, buildEmail };
