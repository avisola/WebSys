import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { collectOuterRings } from "../lib/geo.js";
import { BOUNDARY_SOURCE_URL } from "../data/barangays.js";

const DEFAULT_CACHE = path.join(path.dirname(fileURLToPath(import.meta.url)), "../../data/cache/boundary.json");
const DAY_MS = 24 * 60 * 60 * 1000;

/** Fetches the official city boundary once, caches it (memory + disk) and serves stale data if the source is down. */
export class BoundaryService {
  constructor({ fetchImpl = globalThis.fetch, url = BOUNDARY_SOURCE_URL, cacheFile = DEFAULT_CACHE, ttlMs = DAY_MS } = {}) {
    Object.assign(this, { fetch: fetchImpl, url, cacheFile, ttlMs });
    this.entry = null; // { geojson, fetchedAt }
  }

  async #readDisk() {
    try {
      const e = JSON.parse(await readFile(this.cacheFile, "utf8"));
      return collectOuterRings(e.geojson).length ? e : null;
    } catch { return null; }
  }

  async #download() {
    const res = await this.fetch(this.url, { signal: AbortSignal.timeout(10_000) });
    if (!res.ok) throw new Error(`Boundary source responded ${res.status}`);
    const geojson = await res.json();
    if (!collectOuterRings(geojson).length) throw new Error("Boundary source returned no polygons");
    const entry = { geojson, fetchedAt: Date.now() };
    try {
      await mkdir(path.dirname(this.cacheFile), { recursive: true });
      await writeFile(this.cacheFile, JSON.stringify(entry));
    } catch { /* cache write is best-effort */ }
    return entry;
  }

  /** @returns {Promise<object|null>} GeoJSON or null when no boundary is available at all. */
  async get() {
    if (this.entry && Date.now() - this.entry.fetchedAt < this.ttlMs) return this.entry.geojson;
    try {
      this.entry = await this.#download();
    } catch (err) {
      console.warn("[boundary] refresh failed:", err.message);
      this.entry = this.entry ?? (await this.#readDisk());
    }
    return this.entry?.geojson ?? null;
  }
}
