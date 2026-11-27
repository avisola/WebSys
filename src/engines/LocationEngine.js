import { haversineKm, collectOuterRings, isInsideRings, boundsToRing, parseCoordinate } from "../lib/geo.js";
import { FACILITIES } from "../data/facilities.js";

const norm = (s) =>
  String(s ?? "")
    .toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/\bsta\.?\b/g, "santa").replace(/\bsto\.?\b/g, "santo")
    .replace(/\b(brgy|bgy|barangay)\b\.?/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

export const CITY_SUFFIX = "Batangas City, Batangas, Philippines";

/** Geocoding (local gazetteer), reverse labelling and city-boundary checks. */
export class LocationEngine {
  /**
   * @param {{barangays:object[], bounds:number[][], facilities?:object[]}} opts
   */
  constructor({ barangays, bounds, facilities = FACILITIES }) {
    this.barangays = barangays;
    this.bounds = bounds;
    this.rings = [boundsToRing(bounds)]; // coarse fallback until the official boundary is loaded
    this.boundarySource = "bounds";
    this.index = [
      ...barangays.map((b) => ({ type: "barangay", id: b.id, name: b.name, lat: b.lat, lng: b.lng, key: norm(b.name) })),
      ...facilities.map((f) => ({ type: f.type, id: f.id, name: f.name, lat: f.lat, lng: f.lng, key: norm(f.name), address: f.address })),
    ];
  }

  /** Install the official city boundary (GeoJSON). Ignored if it has no polygons. */
  setBoundary(geojson) {
    const rings = collectOuterRings(geojson);
    if (!rings.length) return false;
    this.rings = rings;
    this.boundarySource = "official";
    return true;
  }

  isInsideCity(lat, lng) {
    return isInsideRings(lat, lng, this.rings);
  }

  nearestBarangay(lat, lng) {
    let best = null;
    for (const b of this.barangays) {
      const d = haversineKm(lat, lng, b.lat, b.lng);
      if (!best || d < best.distanceKm) best = { barangay: b, distanceKm: d };
    }
    return best;
  }

  /** Human label for a point: "Barangay X" when close to a centroid, else coordinates. */
  reverse(lat, lng) {
    const near = this.nearestBarangay(lat, lng);
    const label = near && near.distanceKm < 1.5
      ? `Barangay ${near.barangay.name}`
      : `Batangas City Point (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
    return { label, lat, lng, barangay: near?.barangay ?? null, distanceToBarangayKm: near?.distanceKm ?? null };
  }

  /**
   * Autocomplete over barangays + facilities. Also accepts "lat, lng" pairs.
   * @returns {{type:string,id?:string,name:string,label:string,lat:number,lng:number}[]}
   */
  search(query, limit = 6) {
    const raw = String(query ?? "").trim().slice(0, 120);
    if (!raw) return [];

    const pair = raw.match(/^\s*(-?\d+(?:\.\d+)?)\s*[,\s]\s*(-?\d+(?:\.\d+)?)\s*$/);
    if (pair) {
      const lat = parseCoordinate(pair[1], -90, 90), lng = parseCoordinate(pair[2], -180, 180);
      if (lat !== null && lng !== null) {
        return [{ type: "coordinates", name: `${lat.toFixed(5)}, ${lng.toFixed(5)}`, label: `${lat.toFixed(5)}, ${lng.toFixed(5)}`, lat, lng }];
      }
    }

    const q = norm(raw);
    if (!q) return [];
    const scored = [];
    for (const item of this.index) {
      let score = null;
      if (item.key === q) score = 0;
      else if (item.key.startsWith(q)) score = 1;
      else if (item.key.split(" ").some((w) => w.startsWith(q))) score = 2;
      else if (item.key.includes(q)) score = 3;
      else if (q.split(" ").every((t) => item.key.includes(t))) score = 4;
      if (score !== null) scored.push({ item, score: score + (item.type === "barangay" ? 0 : 0.5) });
    }
    scored.sort((a, b) => a.score - b.score || a.item.name.localeCompare(b.item.name));
    return scored.slice(0, limit).map(({ item }) => ({
      type: item.type,
      id: item.id,
      name: item.name,
      label: item.type === "barangay" ? `${item.name}, ${CITY_SUFFIX}` : `${item.name}, ${item.address ?? CITY_SUFFIX}`,
      lat: item.lat,
      lng: item.lng,
    }));
  }
}
