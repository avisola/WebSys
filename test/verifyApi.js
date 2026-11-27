/** HTTP API tests against a real server instance on a random port: `node test/verifyApi.js` */
import assert from "node:assert/strict";
import http from "node:http";
import { createServer } from "../src/server/apiServer.js";

const offline = async () => { throw new Error("offline"); };
const srv = createServer({ port: 0, loadBoundary: false, quiet: true, fetchImpl: offline, env: {} });
const port = await srv.start();
const base = `http://127.0.0.1:${port}`;

let pass = 0, fail = 0;
const t = async (name, fn) => { try { await fn(); pass++; console.log(`  ✓ ${name}`); } catch (e) { fail++; console.log(`  ✗ ${name}\n      ${e.message}`); } };
const get = async (p) => { const r = await fetch(base + p); return { status: r.status, body: await r.json().catch(() => null), headers: r.headers }; };
const post = async (p, body, raw) => { const r = await fetch(base + p, { method: "POST", headers: { "Content-Type": "application/json" }, body: raw ?? JSON.stringify(body) }); return { status: r.status, body: await r.json().catch(() => null) }; };
const rawGet = (path) => new Promise((resolve) => http.get({ host: "127.0.0.1", port, path }, (res) => { res.resume(); res.on("end", () => resolve(res.statusCode)); }));

try {
  console.log("read endpoints");
  await t("health reports all rasters loaded", async () => { const r = await get("/api/health"); assert.equal(r.status, 200); assert.deepEqual(r.body.rasters, { loaded: 9, total: 9 }); });
  await t("config exposes layers, facilities, legend, categories", async () => {
    const { body } = await get("/api/config");
    assert.equal(body.layers.length, 9); assert.equal(body.layers[0].imageUrl, "/assets/layers/flood.png");
    assert.equal(body.basemaps[0].url, "https://tile.openstreetmap.org/{z}/{x}/{y}.png");
    assert.equal(body.severityLegend.length, 3); assert.ok(body.facilities.length >= 10); assert.equal(body.hotlineCategories[0].id, "ALL");
    assert.ok(!JSON.stringify(body).includes('"png"'), "must not ship base64 rasters");
  });
  await t("search", async () => { const { body } = await get("/api/search?q=alang"); assert.equal(body.results[0].name, "Alangilan"); });
  await t("assess returns hazards + shelters + greeting", async () => {
    const { status, body } = await get("/api/assess?lat=13.78097&lng=121.06598");
    assert.equal(status, 200); assert.equal(body.location.name, "Barangay Alangilan");
    assert.equal(body.assessment.hazardLevels.flooding.level, "Moderate"); assert.equal(body.shelters.length, 3); assert.match(body.botGreeting.text, /BantayBot/);
  });
  await t("assess honours a custom label (trimmed to 160 chars)", async () => {
    const { body } = await get(`/api/assess?lat=13.78&lng=121.066&label=${"x".repeat(500)}`); assert.equal(body.location.name.length, 160);
  });
  await t("route falls back to the offline corridor and says so", async () => {
    const { status, body } = await get("/api/route?lat=13.78&lng=121.066&shelterId=s1&mode=walking");
    assert.equal(status, 200); assert.equal(body.approximate, true); assert.ok(body.coordinates.length > 2);
  });
  await t("weather degrades to null instead of failing", async () => { const { status, body } = await get("/api/weather?lat=13.78&lng=121.066"); assert.equal(status, 200); assert.equal(body.weather, null); });
  await t("hotlines: priority pinned, filter + search", async () => {
    const all = (await get("/api/hotlines")).body;
    assert.equal(all.priority.length, 2); assert.ok(all.hotlines.every((h) => !h.priority));
    assert.ok((await get("/api/hotlines?category=FIRE")).body.hotlines.every((h) => h.category === "FIRE"));
    assert.ok((await get("/api/hotlines?q=red%20cross")).body.hotlines.length >= 1);
  });
  await t("boundary is 503 (not a crash) when the source is unreachable", async () => { assert.equal((await get("/api/boundary")).status, 503); });

  console.log("validation & errors");
  await t("outside city → 422 OUTSIDE_CITY", async () => { const r = await get("/api/assess?lat=14.6&lng=121"); assert.equal(r.status, 422); assert.equal(r.body.code, "OUTSIDE_CITY"); });
  await t("bad / missing params → 400", async () => {
    for (const p of ["/api/assess?lat=abc&lng=1", "/api/assess", "/api/assess?lat=999&lng=1", "/api/route?lat=13.78&lng=121.06", "/api/hotlines?category=NOPE"])
      assert.equal((await get(p)).status, 400, p);
    assert.equal((await get("/api/route?lat=13.78&lng=121.066&shelterId=s1&mode=flying")).status, 400);
  });
  await t("unknown shelter → 404, unknown endpoint → 404, wrong method → 405", async () => {
    assert.equal((await get("/api/route?lat=13.78&lng=121.066&shelterId=zzz")).status, 404);
    assert.equal((await get("/api/nope")).status, 404);
    assert.equal((await post("/api/assess", {})).status, 405);
  });

  console.log("bot");
  await t("POST /api/bot answers from local rules", async () => {
    const r = await post("/api/bot", { message: "Nearest Shelter around?", lat: 13.78097, lng: 121.06598 });
    assert.equal(r.status, 200); assert.equal(r.body.source, "local"); assert.ok(r.body.actions.some((a) => a.type === "SHOW_ROUTE"));
  });
  await t("bot rejects bad JSON, non-string messages, oversized bodies", async () => {
    assert.equal((await post("/api/bot", null, "{nope")).status, 400);
    assert.equal((await post("/api/bot", { message: 42 })).status, 400);
    assert.equal((await post("/api/bot", { message: "x".repeat(6000) })).status, 400);
  });
  await t("bot outside the city is refused", async () => { assert.equal((await post("/api/bot", { message: "hi", lat: 14.6, lng: 121 })).status, 422); });

  console.log("static files & security");
  await t("serves the SPA, assets and vendored Leaflet", async () => {
    for (const p of ["/", "/css/app.css", "/js/main.js", "/assets/layers/flood.png", "/vendor/leaflet/leaflet.js", "/vendor/fonts/inter-latin-wght-normal.woff2"])
      assert.equal((await rawGet(p)), 200, p);
  });
  await t("path traversal is blocked", async () => {
    for (const p of ["/..%2f..%2fpackage.json", "/%2e%2e/%2e%2e/package.json", "/..%2f..%2fdata%2fcache%2fboundary.json", "/%00"])
      assert.ok([400, 403, 404].includes(await rawGet(p)), p);
    assert.notEqual(await rawGet("/..%2f..%2fpackage.json"), 200);
  });
  await t("raw hazard rasters in /data are not web-accessible", async () => { assert.equal(await rawGet("/data/rasters/flood.png"), 404); });
  await t("security headers present; no wildcard CORS", async () => {
    const { headers } = await get("/api/health");
    assert.equal(headers.get("x-content-type-options"), "nosniff"); assert.match(headers.get("content-security-policy"), /default-src 'self'/);
    assert.equal(headers.get("access-control-allow-origin"), null); assert.equal(headers.get("cache-control"), "no-store");
  });
  await t("CSP allows the keyless basemap tile hosts", async () => {
    const csp = (await get("/api/health")).headers.get("content-security-policy");
    assert.ok(csp.includes("https://tile.openstreetmap.org") && csp.includes("https://server.arcgisonline.com"));
    assert.ok(!csp.includes("cartocdn.com"));
  });
  await t("no API key or secret appears in any served file", async () => {
    for (const p of ["/js/main.js", "/js/api.js", "/js/components/bot.js", "/index.html"]) {
      const txt = await (await fetch(base + p)).text(); assert.ok(!/AIza[0-9A-Za-z_-]{20,}|AQ\.Ab8/.test(txt), p);
    }
  });

  console.log("rate limiting");
  await t("bot endpoint is limited (429 after 20 req/min)", async () => {
    let last; for (let i = 0; i < 25; i++) last = await post("/api/bot", { message: "hi" });
    assert.equal(last.status, 429);
  });
} finally {
  await srv.stop();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
