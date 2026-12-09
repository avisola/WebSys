/**
 * BantayBatangas REST API + static file server. Zero dependencies (node:http only).
 *   createServer({ port }).start() → Promise<port>
 */
import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { BantayBatangasCore } from "../core/BantayBatangasCore.js";
import { BantayError, ValidationError, NotFoundError } from "../core/errors.js";
import { parseCoordinate } from "../lib/geo.js";
import { createNodeRasterSampler } from "./nodeRasterSampler.js";
import { BoundaryService } from "./boundaryService.js";
import { createOsrmRouteProvider, createGeminiProvider } from "./providers.js";
import { HAZARD_LAYERS_CONFIG, FACILITY_LAYERS_CONFIG, BASEMAP_STYLES, SEVERITY_LEGEND } from "../data/hazardLayers.js";
import { BATANGAS_CITY_BOUNDS, BATANGAS_CITY_CENTER } from "../data/barangays.js";
import { FACILITIES } from "../data/facilities.js";
import { HOTLINE_CATEGORIES } from "../data/hotlines.js";
import { QUICK_QUESTIONS } from "../engines/BantayBotEngine.js";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "../..");
const MIME = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2",
  ".ico": "image/x-icon", ".txt": "text/plain; charset=utf-8",
};
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://server.arcgisonline.com",
  "font-src 'self'",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'none'",
  "form-action 'self'",
].join("; ");

/** Fixed-window limiter: `limit` requests per `windowMs` per key. */
class RateLimiter {
  #hits = new Map();
  constructor(limit, windowMs) { this.limit = limit; this.windowMs = windowMs; }
  allow(key) {
    const now = Date.now();
    const e = this.#hits.get(key);
    if (!e || now - e.start > this.windowMs) { this.#hits.set(key, { start: now, n: 1 }); return true; }
    return ++e.n <= this.limit;
  }
  sweep() { const now = Date.now(); for (const [k, e] of this.#hits) if (now - e.start > this.windowMs) this.#hits.delete(k); }
}

export function createServer({
  port = Number(process.env.PORT) || 3000,
  host = process.env.HOST || "127.0.0.1",
  publicDir = path.join(ROOT, "public"),
  core: injectedCore = null,
  boundary: injectedBoundary = null,
  fetchImpl = globalThis.fetch,
  env = process.env,
  loadBoundary = true,
  quiet = false,
} = {}) {
  let core = injectedCore;
  let sampler = null;
  const boundary = injectedBoundary ?? new BoundaryService({ fetchImpl });
  const weatherCache = new Map();
  const limiters = { bot: new RateLimiter(20, 60_000), api: new RateLimiter(240, 60_000) };

  const log = (...a) => { if (!quiet) console.log(...a); };

  async function init() {
    if (!core) {
      sampler = await createNodeRasterSampler();
      if (sampler.failed.length) console.warn("[rasters] failed to load:", sampler.failed);
      const llm = createGeminiProvider({ apiKey: env.GEMINI_API_KEY, model: env.GEMINI_MODEL || undefined, fetchImpl });
      core = new BantayBatangasCore({ rasterSampler: sampler, fetchImpl, routeProvider: createOsrmRouteProvider({ fetchImpl, baseUrl: env.OSRM_URL || undefined }), llmProvider: llm });
      core.llmEnabled = !!llm;
    }
    if (loadBoundary) {
      boundary.get().then((g) => { if (g) { core.location.setBoundary(g); log("[boundary] official city boundary loaded"); } });
    }
  }

  // ───────────── helpers ─────────────
  const num = (q, k, min, max) => {
    const v = parseCoordinate(q.get(k), min, max);
    if (v === null) throw new ValidationError(`${k} must be a number between ${min} and ${max}`);
    return v;
  };
  const latlng = (q) => [num(q, "lat", -90, 90), num(q, "lng", -180, 180)];

  async function readJson(req, limit = 4096) {
    const chunks = []; let size = 0;
    for await (const c of req) {
      size += c.length;
      if (size > limit) throw new ValidationError("Request body too large");
      chunks.push(c);
    }
    try { return JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}"); }
    catch { throw new ValidationError("Body must be valid JSON"); }
  }

  // ───────────── routes ─────────────
  const routes = {
    "GET /api/health": async () => ({
      ok: true,
      time: new Date().toISOString(),
      rasters: sampler ? { loaded: sampler.loaded, total: sampler.total } : undefined,
      boundary: core.location.boundarySource,
      llm: !!core.llmEnabled,
    }),

    "GET /api/config": async () => ({
      center: BATANGAS_CITY_CENTER,
      bounds: BATANGAS_CITY_BOUNDS,
      defaultOpacity: core.layers.defaultOpacity,
      layers: HAZARD_LAYERS_CONFIG.map((l) => ({
        id: l.id, title: l.title, group: l.group, source: l.source, scale: l.scale, defaultOn: l.defaultOn,
        bounds: l.bounds, imageUrl: `/assets/layers/${l.id}.png`, classes: l.classes.map(({ name, sev }) => ({ name, sev })),
      })),
      facilityLayers: FACILITY_LAYERS_CONFIG,
      basemaps: BASEMAP_STYLES,
      severityLegend: SEVERITY_LEGEND,
      facilities: FACILITIES,
      hotlineCategories: HOTLINE_CATEGORIES,
      quickQuestions: QUICK_QUESTIONS,
    }),

    "GET /api/boundary": async () => {
      const g = await boundary.get();
      if (!g) throw new BantayError("City boundary is currently unavailable", { code: "BOUNDARY_UNAVAILABLE", status: 503 });
      core.location.setBoundary(g);
      return { __headers: { "Cache-Control": "public, max-age=3600" }, __body: g };
    },

    "GET /api/search": async ({ q }) => {
      const limit = Math.min(10, Math.max(1, Number(q.get("limit")) || 6));
      return { results: core.searchLocation(q.get("q") ?? "").slice(0, limit) };
    },

    "GET /api/reverse": async ({ q }) => {
      const [lat, lng] = latlng(q);
      const r = core.location.reverse(lat, lng);
      return { label: r.label, lat, lng, insideCity: core.isInsideCity(lat, lng) };
    },

    "GET /api/assess": async ({ q }) => {
      const [lat, lng] = latlng(q);
      return core.analyze(lat, lng, { label: q.get("label") || undefined });
    },

    "GET /api/shelters/nearest": async ({ q }) => {
      const [lat, lng] = latlng(q);
      const limit = Math.min(10, Math.max(1, Number(q.get("limit")) || 3));
      return { shelters: core.routing.getNearest(lat, lng, { limit }) };
    },

    "GET /api/route": async ({ q }) => {
      const [lat, lng] = latlng(q);
      const shelterId = q.get("shelterId");
      if (!shelterId) throw new ValidationError("shelterId is required");
      return core.route({ from: { lat, lng }, shelterId, mode: q.get("mode") || "driving" });
    },

    "GET /api/weather": async ({ q }) => {
      const [lat, lng] = latlng(q);
      const key = `${lat.toFixed(2)},${lng.toFixed(2)}`;
      const hit = weatherCache.get(key);
      if (hit && Date.now() - hit.at < 5 * 60_000) return hit.value;
      const value = await core.weatherAt(lat, lng);
      if (value.weather) weatherCache.set(key, { at: Date.now(), value });
      return value;
    },

    "GET /api/hotlines": async ({ q }) => {
      const category = q.get("category") || "ALL";
      if (!HOTLINE_CATEGORIES.some((c) => c.id === category)) throw new ValidationError("Unknown category");
      return {
        priority: core.hotlines.getPriorityHotlines(),
        hotlines: core.getFilteredHotlines({ category, query: (q.get("q") ?? "").slice(0, 80) }),
      };
    },

    "POST /api/bot": async ({ req }) => {
      const body = await readJson(req);
      const hasPoint = body.lat !== undefined && body.lng !== undefined;
      const history = Array.isArray(body.history) ? body.history : [];
      return core.ask(body.message, hasPoint ? { lat: body.lat, lng: body.lng, history } : { history });
    },
  };

  // ───────────── static files ─────────────
  async function serveStatic(req, res, pathname) {
    let rel;
    try { rel = decodeURIComponent(pathname); } catch { res.writeHead(400).end(); return; }
    if (rel.includes("\0")) { res.writeHead(400).end(); return; }
    let file = path.join(publicDir, rel);
    if (file !== publicDir && !file.startsWith(publicDir + path.sep)) { res.writeHead(403).end("Forbidden"); return; }
    try {
      let st = await stat(file);
      if (st.isDirectory()) { file = path.join(file, "index.html"); st = await stat(file); }
      const ext = path.extname(file).toLowerCase();
      const long = /\/(vendor|assets)\//.test(file.split(path.sep).join("/"));
      res.writeHead(200, {
        "Content-Type": MIME[ext] ?? "application/octet-stream",
        "Content-Length": st.size,
        "Cache-Control": long ? "public, max-age=86400" : "no-cache",
      });
      if (req.method === "HEAD") return res.end();
      res.end(await readFile(file));
    } catch {
      // SPA fallback for hash-less deep links
      if (!path.extname(rel)) return serveStatic(req, res, "/index.html");
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("Not found");
    }
  }

  // ───────────── request handler ─────────────
  async function handle(req, res) {
    const url = new URL(req.url, "http://localhost");
    const base = {
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
      "Content-Security-Policy": CSP,
      "Permissions-Policy": "geolocation=(self)",
    };
    for (const [k, v] of Object.entries(base)) res.setHeader(k, v);

    if (!url.pathname.startsWith("/api/")) {
      if (req.method !== "GET" && req.method !== "HEAD") { res.writeHead(405, { Allow: "GET, HEAD" }).end(); return; }
      return serveStatic(req, res, url.pathname);
    }

    const send = (status, payload, headers = {}) => {
      const body = JSON.stringify(payload);
      res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers, "Content-Length": Buffer.byteLength(body) });
      res.end(body);
    };

    try {
      const ip = req.socket.remoteAddress ?? "?";
      const isBot = url.pathname === "/api/bot";
      if (!(isBot ? limiters.bot : limiters.api).allow(ip + (isBot ? ":bot" : ""))) {
        return send(429, { error: "Too many requests — please slow down.", code: "RATE_LIMITED" }, { "Retry-After": "30" });
      }
      const handler = routes[`${req.method} ${url.pathname}`];
      if (!handler) {
        const known = Object.keys(routes).some((k) => k.endsWith(` ${url.pathname}`));
        return send(known ? 405 : 404, { error: known ? "Method not allowed" : "Unknown endpoint", code: known ? "METHOD_NOT_ALLOWED" : "NOT_FOUND" });
      }
      const out = await handler({ req, q: url.searchParams });
      if (out && out.__body) return send(200, out.__body, out.__headers);
      send(200, out);
    } catch (err) {
      if (err instanceof BantayError) return send(err.status, { error: err.message, code: err.code });
      console.error("[api] unexpected error:", err);
      send(500, { error: "Internal server error", code: "INTERNAL" });
    }
  }

  const server = http.createServer((req, res) => { handle(req, res).catch((e) => { console.error(e); if (!res.headersSent) res.writeHead(500).end(); }); });
  const sweeper = setInterval(() => Object.values(limiters).forEach((l) => l.sweep()), 60_000);
  sweeper.unref();

  return {
    server,
    get core() { return core; },
    async start() {
      await init();
      return new Promise((resolve, reject) => {
        server.once("error", reject);
        server.listen(port, host, () => {
          const actual = server.address().port;
          log(`BantayBatangas → http://${host === "0.0.0.0" ? "localhost" : host}:${actual}`);
          resolve(actual);
        });
      });
    },
    stop() { clearInterval(sweeper); return new Promise((r) => server.close(() => r())); },
  };
}
