/**
 * Raster lookup, independent of how pixels are loaded.
 * `getPixel(layerId, x, y)` must return [r,g,b,a], or `undefined` if the layer isn't loaded.
 * (Node loads PNGs with src/lib/png.js; any other runtime can plug in its own reader.)
 */

/** Map a lat/lng to a pixel in the layer, or null when outside its extent. */
export function toPixel(layer, lat, lng) {
  const [[south, west], [north, east]] = layer.bounds;
  if (lat < south || lat > north || lng < west || lng > east) return null;
  const x = Math.min(layer.width - 1, Math.max(0, Math.floor(((lng - west) / (east - west)) * layer.width)));
  const y = Math.min(layer.height - 1, Math.max(0, Math.floor(((north - lat) / (north - south)) * layer.height)));
  return { x, y };
}

/** Nearest legend class (Manhattan RGB distance) for an opaque pixel. */
export function classifyPixel(layer, [r, g, b]) {
  let best = null, bestDist = Infinity;
  for (const cls of layer.classes) {
    const d = Math.abs(cls.rgb[0] - r) + Math.abs(cls.rgb[1] - g) + Math.abs(cls.rgb[2] - b);
    if (d < bestDist) { bestDist = d; best = cls; }
  }
  return best;
}

export class RasterSampler {
  /** @param {{layers: object[], getPixel: (id:string,x:number,y:number)=>number[]|undefined}} opts */
  constructor({ layers, getPixel }) {
    this.layers = new Map(layers.map((l) => [l.id, l]));
    this.getPixel = getPixel;
  }

  /**
   * @returns {{status:'found', cls:object} | {status:'none'} | {status:'unavailable'}}
   *  found       – pixel is painted; `cls` is its legend class
   *  none        – point is outside the layer or on a transparent pixel (hazard not mapped here)
   *  unavailable – layer could not be loaded
   */
  sample(layerId, lat, lng) {
    const layer = this.layers.get(layerId);
    if (!layer) return { status: "unavailable" };
    const px = toPixel(layer, lat, lng);
    if (!px) return { status: "none" };
    const rgba = this.getPixel(layerId, px.x, px.y);
    if (!rgba) return { status: "unavailable" };
    if (rgba[3] < 128) return { status: "none" };
    return { status: "found", cls: classifyPixel(layer, rgba) };
  }
}
