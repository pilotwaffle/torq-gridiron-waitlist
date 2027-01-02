// Handles one waitlist signup: same-site check, bot check, email check, then HubSpot.
const PORTAL_ID = "247260486";
// The form id that used to be in the page. Used only until HUBSPOT_FORM_ID is set in Vercel.
const OLD_PUBLIC_FORM_ID = "fdd02e12-99ec-4d2b-a90d-49a4c14d0a01";
const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
const EMAIL = /^[^\s@<>()",;:\\[\]]+@[^\s@.<>()",;:\\[\]]+(\.[^\s@.<>()",;:\\[\]]+)+$/;
const MAX_BODY = 4096;
const BAD_EMAIL_ERRORS = ["INVALID_EMAIL", "BLOCKED_EMAIL"];

function reply(status, result) {
  return Response.json({ result: result }, {
    status: status,
    headers: { "Cache-Control": "no-store" }
  });
}

function pageUri(host, utm) {
  const kept = new URLSearchParams();
  for (const key of UTM_KEYS) {
    const value = utm && typeof utm === "object" ? utm[key] : undefined;
    if (typeof value === "string" && value) kept.set(key, value.slice(0, 200));
  }
  const query = kept.toString();
  return "https://" + host + "/" + (query ? "?" + query : "");
}

export function createJoin({ checkBotId, fetch, env, log }) {
  // The reason goes to the logs, never to the sender.
  function block(reason) {
    log.warn("Signup blocked: " + reason);
    return reply(403, "blocked");
  }

  return async function join(request) {
    // Only this site's own page may post here.
    const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
    if (!host || request.headers.get("origin") !== "https://" + host) {
      return block("not sent from this site");
    }
    if (!(request.headers.get("content-type") || "").startsWith("application/json")) {
      return reply(400, "bad_request");
    }

    if (!request.headers.get("x-is-human")) {
      return block("no proof from the bot check");
    }
    let check;
    try {
      check = await checkBotId({ advancedOptions: { checkLevel: "basic" } });
    } catch (error) {
      log.error("Bot check unavailable", error);
      return reply(503, "try_again");
    }
    if (check.isHuman !== true || check.isBot !== false) {
      return block("the bot check said bot");
    }

    let body;
    try {
      const text = await request.text();
      if (text.length > MAX_BODY) return reply(400, "bad_request");
      body = JSON.parse(text);
    } catch (error) {
      return reply(400, "bad_request");
    }
    const email = body && typeof body.email === "string" ? body.email.trim() : "";
    if (email.length > 254 || !EMAIL.test(email)) {
      return reply(422, "bad_email");
    }

    const formId = env.HUBSPOT_FORM_ID || OLD_PUBLIC_FORM_ID;
    let response;
    try {
      response = await fetch("https://api.hsforms.com/submissions/v3/integration/submit/" + PORTAL_ID + "/" + formId, {
        method: "POST",
        signal: AbortSignal.timeout(10000),
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fields: [{ objectTypeId: "0-1", name: "email", value: email }],
          context: { pageUri: pageUri(host, body.utm), pageName: "TORQ Gridiron Waitlist" }
        })
      });
    } catch (error) {
      log.error("HubSpot unreachable", error && error.name);
      return reply(502, "try_again");
    }
    if (response.ok) {
      return reply(200, "joined");
    }

    // HubSpot's messages can repeat the address, so log only the error types.
    let types = [];
    try {
      const details = await response.json();
      types = (details.errors || []).map(function (item) { return item.errorType; });
    } catch (error) {
      // No readable body. The status below is enough.
    }
    if (response.status === 400 && types.some(function (type) { return BAD_EMAIL_ERRORS.includes(type); })) {
      return reply(422, "bad_email");
    }
    log.error("HubSpot refused a signup", response.status, types.join(","));
    return reply(502, "try_again");
  };
}
