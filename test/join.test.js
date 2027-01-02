import assert from "node:assert/strict";
import { test } from "node:test";
import { createJoin } from "../lib/join.js";

const HOST = "www.torqgridiron.com";

function setup({ check, hubspot, env } = {}) {
  const sent = [];
  const logged = [];
  const join = createJoin({
    checkBotId: check || (async () => ({ isHuman: true, isBot: false })),
    fetch: async (url, init) => {
      sent.push({ url, body: JSON.parse(init.body) });
      return hubspot ? hubspot() : Response.json({});
    },
    env: env || { HUBSPOT_FORM_ID: "private-form" },
    log: { error: (...args) => logged.push(args.join(" ")), warn: (...args) => logged.push(args.join(" ")) }
  });
  return { join, sent, logged };
}

function post(body, headers) {
  return new Request("https://" + HOST + "/api/join", {
    method: "POST",
    headers: {
      host: HOST, origin: "https://" + HOST, "content-type": "application/json", "x-is-human": "{}",
      ...headers
    },
    body: typeof body === "string" ? body : JSON.stringify(body)
  });
}

test("a normal signup reaches the private form with its campaign tags", async () => {
  const { join, sent } = setup();
  const response = await join(post({ email: " fan+x@example.com ", utm: { utm_source: "x", utm_campaign: "a&b", other: "no" } }));
  assert.equal(response.status, 200);
  assert.ok(sent[0].url.endsWith("/247260486/private-form"));
  assert.deepEqual(sent[0].body.fields, [{ objectTypeId: "0-1", name: "email", value: "fan+x@example.com" }]);
  assert.equal(sent[0].body.context.pageUri, "https://" + HOST + "/?utm_source=x&utm_campaign=a%26b");
});

test("without the setting, signups still go to the original form", async () => {
  const { join, sent } = setup({ env: {} });
  assert.equal((await join(post({ email: "fan@example.com" }))).status, 200);
  assert.ok(sent[0].url.endsWith("/fdd02e12-99ec-4d2b-a90d-49a4c14d0a01"));
});

const blocked = {
  "no origin": { origin: "" },
  "another site's origin": { origin: "https://evil.example" },
  "no browser proof": { "x-is-human": "" }
};
for (const [name, headers] of Object.entries(blocked)) {
  test("blocked: " + name, async () => {
    const { join, sent, logged } = setup();
    assert.equal((await join(post({ email: "fan@example.com" }, headers))).status, 403);
    assert.equal(sent.length, 0);
    assert.match(logged[0], /^Signup blocked: /);
  });
}

for (const verdict of [{ isHuman: false, isBot: true }, { isHuman: true, isBot: undefined }, {}]) {
  test("blocked: bot check says " + JSON.stringify(verdict), async () => {
    const { join, sent } = setup({ check: async () => verdict });
    assert.equal((await join(post({ email: "fan@example.com" }))).status, 403);
    assert.equal(sent.length, 0);
  });
}

test("nothing is sent when the bot check is down", async () => {
  const { join, sent } = setup({ check: async () => { throw new Error("down"); } });
  assert.equal((await join(post({ email: "fan@example.com" }))).status, 503);
  assert.equal(sent.length, 0);
});

for (const email of ["", "nope", "a@b", "a@b..com", "a b@example.com", "a@example.com,b@example.com", 5, null, "a".repeat(250) + "@example.com"]) {
  test("bad email: " + String(email).slice(0, 30), async () => {
    const { join, sent } = setup();
    assert.equal((await join(post({ email }))).status, 422);
    assert.equal(sent.length, 0);
  });
}

test("broken and oversized bodies are refused", async () => {
  const { join, sent } = setup();
  assert.equal((await join(post("{"))).status, 400);
  assert.equal((await join(post("null"))).status, 422);
  assert.equal((await join(post({ email: "fan@example.com", utm: { utm_source: "x".repeat(5000) } }))).status, 400);
  assert.equal((await join(post({ email: "fan@example.com" }, { "content-type": "text/plain" }))).status, 400);
  assert.equal(sent.length, 0);
});

test("HubSpot's email refusal is shown as a bad email, other refusals as try again", async () => {
  const refuse = (type) => () => Response.json({ errors: [{ message: "fan@example.com", errorType: type }] }, { status: 400 });
  assert.equal((await setup({ hubspot: refuse("INVALID_EMAIL") }).join(post({ email: "fan@example.com" }))).status, 422);
  const other = setup({ hubspot: refuse("FORM_HAS_RECAPTCHA_ENABLED") });
  assert.equal((await other.join(post({ email: "fan@example.com" }))).status, 502);
  assert.match(other.logged[0], /FORM_HAS_RECAPTCHA_ENABLED/);
  assert.doesNotMatch(other.logged[0], /fan@/);
});

test("HubSpot being unreachable asks the person to try again", async () => {
  const { join } = setup({ hubspot: () => { throw new TypeError("network"); } });
  assert.equal((await join(post({ email: "fan@example.com" }))).status, 502);
});
