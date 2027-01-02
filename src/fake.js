const out = document.getElementById("out");
async function run(name, headers, body) {
  const line = document.createElement("p");
  out.append(line);
  try {
    const r = await fetch("/api/join", { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body });
    line.textContent = name + ": " + r.status + " " + (await r.text());
  } catch (e) { line.textContent = name + ": failed " + e; }
}
const good = JSON.stringify({ email: "northeasternwaffles+gridiron-fake-0102@gmail.com" });
window.addEventListener("securitypolicyviolation", (e) => { const p = document.createElement("p"); p.textContent = "CSP " + e.violatedDirective + " " + e.blockedURI; out.append(p); });
(async () => {
  await run("No proof", {}, good);
  await run("Made-up proof", { "x-is-human": JSON.stringify({ b: 0, v: 0.5, e: "x", s: 0, d: 0, vr: "3" }), "x-path": "/api/join", "x-method": "POST" }, good);
  await run("Broken proof", { "x-is-human": "junk" }, good);
  for (const src of ["/149e9513-01fa-4fb0-aad4-566afd725d1b/2d206a39-8ed7-437e-a3be-862e0f06eea3/a-4-a/c.js?i=0&v=3&h=" + location.host]) {
    const r = await fetch(src); const p = document.createElement("p"); const t = await r.text();
    p.textContent = "check script " + r.status + " " + r.headers.get("content-type") + " bytes " + t.length + " eval:" + /\beval\b|Function\(/.test(t); out.append(p);
    window.V_C = []; let got; const wait = new Promise((ok) => { window.V_C.push = ok; });
    const s = document.createElement("script"); s.src = src + "&t=" + Date.now(); document.head.append(s);
    const f = await Promise.race([wait, new Promise((ok) => setTimeout(() => ok("timeout"), 8000))]);
    const v = typeof f === "function" ? await f() : f; const q = document.createElement("p");
    q.textContent = "proof shape " + (v && typeof v === "object" ? JSON.stringify({ b: v.b, v: v.v, d: v.d, s: v.s, vr: v.vr, keys: Object.keys(v) }) : String(v)); out.append(q);
  }
  const d = document.createElement("p"); d.textContent = "done"; out.append(d);
})();
