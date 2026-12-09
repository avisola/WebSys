import { haversineKm, formatDistance, formatMinutes } from "../lib/geo.js";
import { ROAD_CORRIDORS } from "../data/roads.js";

export const SPEEDS_KMH = { walking: 4.5, driving: 28 };
const MODES = new Set(["walking", "driving"]);

/** Nearest-shelter search and routing (live provider → offline corridor fallback). */
export class ShelterRoutingEngine {
  constructor({ facilities, corridors = ROAD_CORRIDORS }) {
    this.facilities = facilities;
    this.corridors = corridors;
  }

  getFacility(id) {
    return this.facilities.find((f) => f.id === id) ?? null;
  }

  /** Straight-line nearest facilities of a type, enriched with display-ready ETAs. */
  getNearest(lat, lng, { limit = 3, type = "shelter" } = {}) {
    return this.facilities
      .filter((f) => f.type === type)
      .map((f) => {
        const distanceKm = haversineKm(lat, lng, f.lat, f.lng);
        const walkMinutes = (distanceKm / SPEEDS_KMH.walking) * 60;
        const driveMinutes = (distanceKm / SPEEDS_KMH.driving) * 60;
        return {
          ...f,
          distanceKm: Number(distanceKm.toFixed(3)),
          distanceFormatted: formatDistance(distanceKm),
          walkMinutes: Math.max(1, Math.round(walkMinutes)),
          walkTimeFormatted: `${formatMinutes(walkMinutes)} walk`,
          driveMinutes: Math.max(1, Math.round(driveMinutes)),
          driveTimeFormatted: `${formatMinutes(driveMinutes)} drive`,
        };
      })
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, limit);
  }

  /** Approximate polyline along the arterial corridor between two points. */
  corridorPath(from, to) {
    const nearestIdx = (p) => {
      let idx = 0, min = Infinity;
      this.corridors.forEach((c, i) => {
        const d = haversineKm(p.lat, p.lng, c[0], c[1]);
        if (d < min) { min = d; idx = i; }
      });
      return idx;
    };
    const a = nearestIdx(from), b = nearestIdx(to);
    const pts = [[from.lat, from.lng]];
    const step = a <= b ? 1 : -1;
    for (let i = a; ; i += step) { pts.push(this.corridors[i]); if (i === b) break; }
    pts.push([to.lat, to.lng]);
    return pts;
  }

  /**
   * @param {{from:{lat:number,lng:number}, shelterId:string, mode?:'walking'|'driving',
   *          routeProvider?:(from,to,mode)=>Promise<{coordinates:number[][],distanceKm:number,durationMin:number}|null>}} opts
   */
  async getRoute({ from, shelterId, mode = "driving", routeProvider }) {
    if (!MODES.has(mode)) throw new RangeError(`mode must be one of: ${[...MODES].join(", ")}`);
    const shelter = this.getFacility(shelterId);
    if (!shelter) throw new RangeError(`Unknown facility "${shelterId}"`);
    const to = { lat: shelter.lat, lng: shelter.lng };

    let live = null;
    if (routeProvider) {
      try { live = await routeProvider(from, to, mode); } catch { live = null; }
    }

    let coordinates, distanceKm, durationMin, source;
    if (live?.coordinates?.length > 1) {
      ({ coordinates, distanceKm, durationMin } = live);
      source = "routing-service";
    } else {
      const direct = haversineKm(from.lat, from.lng, to.lat, to.lng);
      const path = this.corridorPath(from, to);
      let along = 0;
      for (let i = 0; i < path.length - 1; i++) along += haversineKm(path[i][0], path[i][1], path[i + 1][0], path[i + 1][1]);
      if (along <= direct * 1.6) {
        coordinates = path; distanceKm = Math.max(0.2, along); source = "offline-corridor";
      } else {
        // The coarse corridor would be a long detour: show a straight line with a typical 1.3x road factor instead.
        coordinates = [[from.lat, from.lng], [to.lat, to.lng]]; distanceKm = Math.max(0.2, direct * 1.3); source = "offline-straight-line";
      }
      durationMin = (distanceKm / SPEEDS_KMH[mode]) * 60;
    }

    return {
      mode,
      source,
      approximate: source !== "routing-service",
      distanceKm: Number(distanceKm.toFixed(2)),
      distanceFormatted: formatDistance(distanceKm),
      durationMin: Math.max(1, Math.round(durationMin)),
      durationFormatted: formatMinutes(durationMin),
      coordinates,
      shelter: { id: shelter.id, name: shelter.name, address: shelter.address, capacity: shelter.capacity ?? null, phone: shelter.phone ?? null, lat: shelter.lat, lng: shelter.lng },
      callUrl: shelter.phone ? `tel:${shelter.phone.replace(/[^0-9+]/g, "")}` : null,
      directionsUrl: `https://www.google.com/maps/dir/?api=1&origin=${from.lat},${from.lng}&destination=${to.lat},${to.lng}&travelmode=${mode}`,
    };
  }
}
