import { EventEmitter } from "./EventEmitter.js";
import { ValidationError, NotFoundError, OutsideCityError } from "./errors.js";
import { parseCoordinate } from "../lib/geo.js";
import { RasterSampler } from "../lib/raster.js";
import { LocationEngine } from "../engines/LocationEngine.js";
import { HazardAssessmentEngine } from "../engines/HazardAssessmentEngine.js";
import { ShelterRoutingEngine } from "../engines/ShelterRoutingEngine.js";
import { BantayBotEngine } from "../engines/BantayBotEngine.js";
import { LayersEngine } from "../engines/LayersEngine.js";
import { HotlinesEngine } from "../engines/HotlinesEngine.js";
import { WeatherEngine } from "../engines/WeatherEngine.js";
import { BARANGAYS_DATABASE, BATANGAS_CITY_BOUNDS } from "../data/barangays.js";
import { ACTIVE_FAULTS, RUPTURE_BUFFER_KM } from "../data/faults.js";
import { FACILITIES } from "../data/facilities.js";
import { EMERGENCY_HOTLINES, HOTLINE_CATEGORIES } from "../data/hotlines.js";
import { HAZARD_LAYERS_CONFIG, FACILITY_LAYERS_CONFIG, BASEMAP_STYLES, SEVERITY_LEGEND } from "../data/hazardLayers.js";

/**
 * Master facade. Two ways to use it:
 *  - Stateless (used by the HTTP API): analyze(), route(), weatherAt(), ask()
 *  - Stateful (scripts / tests / any other client): setLocationBy*(), getHazardAssessment(), ...
 * It has no DOM or HTTP knowledge; I/O is injected (rasterSampler, fetchImpl, routeProvider, llmProvider).
 */
export class BantayBatangasCore extends EventEmitter {
  constructor({ rasterSampler, fetchImpl, routeProvider = null, llmProvider = null, storage } = {}) {
    super();
    const sampler = rasterSampler ?? new RasterSampler({ layers: HAZARD_LAYERS_CONFIG, getPixel: () => undefined });

    this.location = new LocationEngine({ barangays: BARANGAYS_DATABASE, bounds: BATANGAS_CITY_BOUNDS });
    this.hazards = new HazardAssessmentEngine({ sampler, faults: ACTIVE_FAULTS, ruptureBufferKm: RUPTURE_BUFFER_KM });
    this.routing = new ShelterRoutingEngine({ facilities: FACILITIES });
    this.bot = new BantayBotEngine({ llmProvider });
    this.layers = new LayersEngine({ layers: HAZARD_LAYERS_CONFIG, facilityLayers: FACILITY_LAYERS_CONFIG, basemaps: BASEMAP_STYLES, severityLegend: SEVERITY_LEGEND });
    this.hotlines = new HotlinesEngine({ hotlines: EMERGENCY_HOTLINES, categories: HOTLINE_CATEGORIES, storage });
    this.weather = new WeatherEngine({ fetchImpl });
    this.routeProvider = routeProvider;

    this.state = { location: null, assessment: null, shelters: [], route: null, weather: null, compoundRisk: null, chat: [] };
  }

  // ───────────────────────── stateless API ─────────────────────────

  #coords(lat, lng) {
    const la = parseCoordinate(lat, -90, 90), lo = parseCoordinate(lng, -180, 180);
    if (la === null || lo === null) throw new ValidationError("lat and lng must be valid coordinates");
    return [la, lo];
  }

  /** Full snapshot for a point: label + hazards + nearest shelters + bot greeting. */
  analyze(lat, lng, { label, shelterLimit = 3 } = {}) {
    const [la, lo] = this.#coords(lat, lng);
    if (!this.location.isInsideCity(la, lo)) throw new OutsideCityError();
    const rev = this.location.reverse(la, lo);
    const location = { name: String(label ?? rev.label).slice(0, 160), lat: la, lng: lo, barangay: rev.barangay?.name ?? null };
    const assessment = this.hazards.assess(la, lo);
    const shelters = this.routing.getNearest(la, lo, { limit: shelterLimit });
    const hotlines = this.hotlines.getPriorityHotlines();
    return { location, assessment, shelters, botGreeting: this.bot.greeting({ location, assessment, shelters }), hotlines };
  }

  async route({ from, shelterId, mode = "driving" }) {
    const [la, lo] = this.#coords(from?.lat, from?.lng);
    if (!this.routing.getFacility(shelterId)) throw new NotFoundError(`Unknown shelter "${shelterId}"`);
    try {
      return await this.routing.getRoute({ from: { lat: la, lng: lo }, shelterId, mode, routeProvider: this.routeProvider });
    } catch (e) {
      if (e instanceof RangeError) throw new ValidationError(e.message);
      throw e;
    }
  }

  /** Weather + compound risk. Weather failures degrade to `null` instead of throwing. */
  async weatherAt(lat, lng, assessment = null) {
    const [la, lo] = this.#coords(lat, lng);
    let weather = null;
    try { weather = await this.weather.getWeather(la, lo); } catch { weather = null; }
    const a = assessment ?? this.hazards.assess(la, lo);
    return { weather, compoundRisk: this.weather.analyzeCompoundRisk(weather, a) };
  }

  async ask(message, { lat, lng, history } = {}) {
    if (typeof message !== "string") throw new ValidationError("message must be a string");
    let ctx = null;
    if (lat !== undefined && lng !== undefined) {
      const snap = this.analyze(lat, lng);
      const { weather, compoundRisk } = await this.weatherAt(snap.location.lat, snap.location.lng, snap.assessment);
      ctx = { ...snap, weather, compoundRisk };
    }
    return this.bot.ask(message, ctx, { history });
  }

  // ───────────────────────── stateful API (screens 1–6) ─────────────────────────

  /** Screen 1 */
  searchLocation(query) { return this.location.search(query); }

  async setLocationByQuery(query) {
    const [hit] = this.searchLocation(query);
    if (!hit) throw new NotFoundError(`No place matches "${query}"`);
    return this.setLocationByCoordinates(hit.lat, hit.lng, hit.type === "barangay" ? `Barangay ${hit.name}` : hit.label);
  }

  async setLocationByCoordinates(lat, lng, label) {
    const snap = this.analyze(lat, lng, { label });
    this.state = { ...this.state, location: snap.location, assessment: snap.assessment, shelters: snap.shelters, route: null, weather: null, compoundRisk: null };
    this.emit("location:changed", snap.location);
    this.emit("assessment:ready", snap.assessment);
    this.weatherAt(snap.location.lat, snap.location.lng, snap.assessment).then(({ weather, compoundRisk }) => {
      this.state.weather = weather; this.state.compoundRisk = compoundRisk;
      this.emit("weather:ready", { weather, compoundRisk });
    });
    return snap;
  }

  isInsideCity(lat, lng) { return this.location.isInsideCity(lat, lng); }

  /** Screen 2 */
  getHazardAssessment() { return this.state.assessment; }
  getNearestShelters(limit = 3) {
    const l = this.state.location;
    return l ? this.routing.getNearest(l.lat, l.lng, { limit }) : [];
  }

  /** Screen 3 */
  async selectShelterAndRoute(shelterId, mode = "driving") {
    if (!this.state.location) throw new ValidationError("Set a location first");
    const route = await this.route({ from: this.state.location, shelterId, mode });
    this.state.route = route;
    this.emit("route:changed", route);
    return route;
  }
  clearRoute() { this.state.route = null; this.emit("route:changed", null); }

  /** Screen 4 */
  async askBot(message) {
    const l = this.state.location;
    const history = this.state.chat.slice(-6).map(({ role, text }) => ({ role, text }));
    const reply = await this.ask(message, l ? { lat: l.lat, lng: l.lng, history } : { history });
    this.state.chat.push({ role: "user", text: message }, { role: "assistant", ...reply });
    this.emit("chat:message", reply);
    return reply;
  }

  /** Screen 5 */
  toggleHazardLayer(id, force) { const v = this.layers.toggleHazardLayer(id, force); this.emit("layers:changed", this.layers.getState()); return v; }
  toggleFacility(id, force) { const v = this.layers.toggleFacility(id, force); this.emit("layers:changed", this.layers.getState()); return v; }
  setBaseMap(id) { this.layers.setBaseMap(id); this.emit("layers:changed", this.layers.getState()); return id; }
  resetFilters() { const s = this.layers.resetFilters(); this.emit("layers:changed", s); return s; }

  /** Screen 6 */
  getPriorityHotline() { return this.hotlines.getPriorityHotline(); }
  getFilteredHotlines(opts) { return this.hotlines.getFiltered(opts); }
  saveHotline(id) { this.hotlines.saveHotline(id); }
  getSavedHotlines() { return this.hotlines.getSavedHotlines(); }
  triggerCall(id) { return this.hotlines.triggerCall(id); }
}
