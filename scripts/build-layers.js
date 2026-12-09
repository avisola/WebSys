#!/usr/bin/env node
/**
 * Recolours the original hazard rasters (data/rasters/*.png) into display overlays
 * (public/assets/layers/*.png) using the unified Low / Medium / High legend:
 *   each pixel -> nearest class by colour -> that class's severity -> legend colour.
 * Pixels classed "none" (e.g. "No exceedance") and transparent pixels stay transparent.
 * The originals are never modified and remain the source of truth for classification.
 */
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { decodePng, encodePng } from "../src/lib/png.js";
import { HAZARD_LAYERS_CONFIG, SEVERITY_LEGEND } from "../src/data/hazardLayers.js";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "public/assets/layers");
await mkdir(outDir, { recursive: true });

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const palette = Object.fromEntries(SEVERITY_LEGEND.map((s) => [s.sev, hex(s.color)]));

for (const layer of HAZARD_LAYERS_CONFIG) {
  const { width, height, data } = decodePng(await readFile(path.join(root, "data/rasters", `${layer.id}.png`)));
  const out = Buffer.alloc(data.length);
  const cache = new Map();
  let painted = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 24) continue;
    const key = (data[i] << 16) | (data[i + 1] << 8) | data[i + 2];
    let sev = cache.get(key);
    if (sev === undefined) {
      let best = Infinity;
      for (const c of layer.classes) {
        const d = Math.abs(c.rgb[0] - data[i]) + Math.abs(c.rgb[1] - data[i + 1]) + Math.abs(c.rgb[2] - data[i + 2]);
        if (d < best) { best = d; sev = c.sev; }
      }
      cache.set(key, sev);
    }
    const col = palette[sev];
    if (!col) continue;
    out[i] = col[0]; out[i + 1] = col[1]; out[i + 2] = col[2]; out[i + 3] = data[i + 3];
    painted++;
  }
  await writeFile(path.join(outDir, `${layer.id}.png`), encodePng(width, height, out));
  console.log(`${layer.id.padEnd(8)} ${width}x${height}  ${painted} px painted`);
}
