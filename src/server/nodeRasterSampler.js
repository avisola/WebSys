import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { decodePng } from "../lib/png.js";
import { RasterSampler } from "../lib/raster.js";
import { HAZARD_LAYERS_CONFIG } from "../data/hazardLayers.js";

const DEFAULT_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "../../data/rasters");

/**
 * Loads every hazard raster into memory (≈ 4 MB total) and returns a RasterSampler.
 * A layer that fails to load is reported as "unavailable" instead of crashing the server.
 */
export async function createNodeRasterSampler({ dir = DEFAULT_DIR, layers = HAZARD_LAYERS_CONFIG } = {}) {
  const pixels = new Map();
  const failed = [];
  await Promise.all(layers.map(async (layer) => {
    try {
      const png = decodePng(await readFile(path.join(dir, `${layer.id}.png`)));
      if (png.width !== layer.width || png.height !== layer.height) {
        throw new Error(`size ${png.width}x${png.height} does not match config ${layer.width}x${layer.height}`);
      }
      pixels.set(layer.id, png);
    } catch (err) {
      failed.push({ id: layer.id, error: err.message });
    }
  }));

  const sampler = new RasterSampler({
    layers,
    getPixel(id, x, y) {
      const png = pixels.get(id);
      if (!png) return undefined;
      const i = (y * png.width + x) * 4;
      return [png.data[i], png.data[i + 1], png.data[i + 2], png.data[i + 3]];
    },
  });
  sampler.loaded = pixels.size;
  sampler.total = layers.length;
  sampler.failed = failed;
  return sampler;
}
