import { distanceToPolyline, bearingDeg, compassDirection } from "../lib/geo.js";

const RANK = { unavailable: 0, none: 0, low: 1, moderate: 2, high: 3 };
export const severityRank = (s) => RANK[s] ?? 0;

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * Turns raster samples + fault geometry into the values shown on the Results screen.
 * All hazard values come from the official rasters at the exact point; nothing is guessed.
 */
export class HazardAssessmentEngine {
  /** @param {{sampler: import("../lib/raster.js").RasterSampler, faults: object[], ruptureBufferKm?: number}} opts */
  constructor({ sampler, faults, ruptureBufferKm = 0.1 }) {
    this.sampler = sampler;
    this.faults = faults;
    this.ruptureBufferKm = ruptureBufferKm;
  }

  /** Flood / landslide / storm-surge card. */
  #card(key, title, layerId, { noneLevel = "Little to None", noneDetail }) {
    return (lat, lng) => {
      const r = this.sampler.sample(layerId, lat, lng);
      if (r.status === "found") {
        const sev = r.cls.sev === "none" ? "none" : r.cls.sev;
        return { key, title, level: sev === "none" ? noneLevel : r.cls.short ?? cap(sev), severity: sev, detail: r.cls.name, status: "found" };
      }
      if (r.status === "unavailable") {
        return { key, title, level: "Temporarily Unavailable", severity: "unavailable", detail: "Data layer could not be loaded", status: "unavailable" };
      }
      return { key, title, level: noneLevel, severity: "none", detail: noneDetail, status: "none" };
    };
  }

  nearestFault(lat, lng) {
    let best = null;
    for (const fault of this.faults) {
      const { distanceKm, nearest } = distanceToPolyline(lat, lng, fault.points);
      if (!best || distanceKm < best.distanceKm) best = { fault, distanceKm, nearest };
    }
    if (!best) return null;
    // direction of the user relative to the fault ("17.5 km northeast of the fault")
    const bearing = bearingDeg(best.nearest[0], best.nearest[1], lat, lng);
    return { name: best.fault.name, distanceKm: best.distanceKm, bearing, direction: compassDirection(bearing), approximate: !!best.fault.approximate };
  }

  assess(lat, lng) {
    const flooding = this.#card("flooding", "Flooding Hazard", "flood", { noneDetail: "Not in a mapped flood-susceptible zone" })(lat, lng);
    const landslide = this.#card("landslide", "Landslide Hazard", "rainls", { noneDetail: "Not in a mapped rain-induced landslide zone" })(lat, lng);
    const stormSurge = this.#card("stormSurge", "Storm Surge Hazard", "surge", { noneDetail: "Inland / outside the mapped storm-surge zone" })(lat, lng);

    const fault = this.nearestFault(lat, lng);
    const faultText = fault
      ? `Approximately ${fault.distanceKm.toFixed(1)} km ${fault.direction} of the ${fault.name}`
      : "No active fault data";

    const ruptureNear = fault && fault.distanceKm < this.ruptureBufferKm;
    const rows = [];
    const row = (key, label, value, severity, detail) => { rows.push({ key, label, value, severity, ...(detail ? { detail } : {}) }); return value; };

    row("nearestActiveFault", "Nearest Active Fault", faultText, "info");
    const groundRupture = row("groundRupture", "Ground Rupture",
      ruptureNear ? `Caution; within ${Math.round(this.ruptureBufferKm * 1000)} m of the fault trace` : "Safe", ruptureNear ? "high" : "none");

    // Ground shaking: legend names are like "PEIS Intensity VIII and above"
    const sh = this.sampler.sample("shaking", lat, lng);
    let groundShaking, shakingSev;
    if (sh.status === "found") {
      const m = sh.cls.name.match(/Intensity\s+([IVX]+)/i);
      groundShaking = `Prone; Intensity ${m ? m[1] : "—"}`; shakingSev = sh.cls.sev;
    } else if (sh.status === "unavailable") { groundShaking = "Temporarily Unavailable"; shakingSev = "unavailable"; }
    else { groundShaking = "No mapped data for this point"; shakingSev = "none"; }
    row("groundShaking", "Ground Shaking", groundShaking, shakingSev, sh.cls?.name);

    // Earthquake-induced landslide
    const eq = this.sampler.sample("eqls", lat, lng);
    let eqText, eqSev;
    if (eq.status === "found") { eqSev = eq.cls.sev; eqText = eqSev === "none" ? "Safe" : `${cap(eqSev)} susceptibility`; }
    else if (eq.status === "unavailable") { eqText = "Temporarily Unavailable"; eqSev = "unavailable"; }
    else { eqText = "Safe"; eqSev = "none"; }
    const earthquakeInducedLandslide = row("earthquakeInducedLandslide", "Earthquake-Induced Landslide", eqText, eqSev, eq.cls?.name);

    // Liquefaction
    const lq = this.sampler.sample("liq", lat, lng);
    let lqText, lqSev;
    if (lq.status === "found") { lqSev = lq.cls.sev; lqText = { high: "Highly Susceptible", moderate: "Moderately Susceptible", low: "Low Susceptibility" }[lqSev] ?? "Safe"; }
    else if (lq.status === "unavailable") { lqText = "Temporarily Unavailable"; lqSev = "unavailable"; }
    else { lqText = "Safe"; lqSev = "none"; }
    const liquefaction = row("liquefaction", "Liquefaction", lqText, lqSev, lq.cls?.name);

    // Tsunami: legend names are like "Inundation 2 to 2.99 m"
    const ts = this.sampler.sample("tsunami", lat, lng);
    let tsText, tsSev;
    if (ts.status === "found") {
      tsSev = ts.cls.sev;
      tsText = `Prone; ${ts.cls.name.replace(/\s+to\s+/i, "-").replace(/\s+m$/i, "m").replace(/>\s*/, ">")}`;
    } else if (ts.status === "unavailable") { tsText = "Temporarily Unavailable"; tsSev = "unavailable"; }
    else { tsText = "Safe"; tsSev = "none"; }
    const tsunami = row("tsunami", "Tsunami", tsText, tsSev, ts.cls?.name);

    const levels = [flooding, landslide, stormSurge];
    const worst = [...levels.map((l) => l.severity), shakingSev, eqSev, lqSev, tsSev, ruptureNear ? "high" : "none"]
      .reduce((a, b) => (severityRank(b) > severityRank(a) ? b : a), "none");

    return {
      coordinates: { lat, lng },
      hazardLevels: { flooding, landslide, stormSurge },
      seismicAssessmentResults: {
        nearestActiveFault: faultText,
        nearestActiveFaultDetail: fault && { name: fault.name, distanceKm: Number(fault.distanceKm.toFixed(2)), direction: fault.direction, approximate: fault.approximate },
        groundRupture, groundShaking, earthquakeInducedLandslide, liquefaction, tsunami,
      },
      seismicRows: rows,
      overallSeverity: worst,
    };
  }
}
