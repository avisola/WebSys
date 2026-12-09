/**
 * Pure geometry helpers (no DOM, no network). Coordinates are [lat, lng]
 * unless a function says GeoJSON order [lng, lat].
 */

const rad = (d) => (d * Math.PI) / 180;
const deg = (r) => (r * 180) / Math.PI;

export function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = rad(lat2 - lat1);
  const dLon = rad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/** Initial bearing from point 1 to point 2, degrees clockwise from north (0–360). */
export function bearingDeg(lat1, lon1, lat2, lon2) {
  const y = Math.sin(rad(lon2 - lon1)) * Math.cos(rad(lat2));
  const x = Math.cos(rad(lat1)) * Math.sin(rad(lat2)) - Math.sin(rad(lat1)) * Math.cos(rad(lat2)) * Math.cos(rad(lon2 - lon1));
  return (deg(Math.atan2(y, x)) + 360) % 360;
}

const COMPASS = ["north", "northeast", "east", "southeast", "south", "southwest", "west", "northwest"];
export function compassDirection(bearing) {
  return COMPASS[Math.round(bearing / 45) % 8];
}

/**
 * Shortest distance from a point to a polyline (array of [lat,lng]) using a local
 * flat-earth projection — accurate to well under 1% at city scale.
 * Returns { distanceKm, nearest: [lat, lng] }.
 */
export function distanceToPolyline(lat, lng, points) {
  if (!points || points.length === 0) return { distanceKm: Infinity, nearest: null };
  const kx = 111.320 * Math.cos(rad(lat));
  const ky = 110.574;
  const px = 0, py = 0;
  let best = { distanceKm: Infinity, nearest: points[0] };

  const consider = (aLat, aLng, bLat, bLng) => {
    const ax = (aLng - lng) * kx, ay = (aLat - lat) * ky;
    const bx = (bLng - lng) * kx, by = (bLat - lat) * ky;
    const dx = bx - ax, dy = by - ay;
    const len2 = dx * dx + dy * dy;
    let t = len2 === 0 ? 0 : ((px - ax) * dx + (py - ay) * dy) / len2;
    t = Math.max(0, Math.min(1, t));
    const cx = ax + t * dx, cy = ay + t * dy;
    const d = Math.hypot(cx - px, cy - py);
    if (d < best.distanceKm) best = { distanceKm: d, nearest: [lat + cy / ky, lng + cx / kx] };
  };

  if (points.length === 1) consider(points[0][0], points[0][1], points[0][0], points[0][1]);
  for (let i = 0; i < points.length - 1; i++) consider(points[i][0], points[i][1], points[i + 1][0], points[i + 1][1]);
  return best;
}

/** Ray-casting point-in-polygon. `ring` is GeoJSON order: [[lng, lat], ...]. */
export function pointInRing(lat, lng, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** Collect outer rings from a GeoJSON FeatureCollection / Feature / geometry. */
export function collectOuterRings(geojson) {
  if (!geojson) return [];
  const rings = [];
  const features = geojson.type === "FeatureCollection" ? geojson.features : [geojson];
  for (const f of features) {
    const g = f.geometry || f;
    if (!g) continue;
    if (g.type === "Polygon") rings.push(g.coordinates[0]);
    else if (g.type === "MultiPolygon") g.coordinates.forEach((poly) => rings.push(poly[0]));
  }
  return rings;
}

export function isInsideRings(lat, lng, rings) {
  return rings.some((ring) => pointInRing(lat, lng, ring));
}

/** Parse + range-check a coordinate coming from user input. Returns null if invalid. */
export function parseCoordinate(value, min, max) {
  if (value === undefined || value === null || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) && n >= min && n <= max ? n : null;
}

export function formatDistance(km) {
  if (!Number.isFinite(km)) return "—";
  return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(km < 10 ? 2 : 1)} km`;
}

export function formatMinutes(min) {
  if (!Number.isFinite(min)) return "—";
  if (min < 60) return `${Math.max(1, Math.round(min))} min`;
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  return m ? `${h} hr ${m} min` : `${h} hr`;
}

export function boundsToRing([[south, west], [north, east]]) {
  return [[west, south], [east, south], [east, north], [west, north], [west, south]];
}
