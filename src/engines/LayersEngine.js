/** Layer / facility / basemap state for the Layers menu. Pure state container. */
export class LayersEngine {
  constructor({ layers, facilityLayers, basemaps, severityLegend, defaultOpacity = 0.7 }) {
    this.layers = layers;
    this.facilityLayers = facilityLayers;
    this.basemaps = basemaps;
    this.severityLegend = severityLegend;
    this.defaultOpacity = defaultOpacity;
    this.resetFilters();
  }

  resetFilters() {
    this.visible = new Set(this.layers.filter((l) => l.defaultOn).map((l) => l.id));
    this.facilities = Object.fromEntries(this.facilityLayers.map((f) => [f.id, f.defaultOn]));
    this.opacity = this.defaultOpacity;
    this.basemap = this.basemaps[0].id;
    return this.getState();
  }

  #layer(id) {
    const l = this.layers.find((x) => x.id === id);
    if (!l) throw new RangeError(`Unknown hazard layer "${id}"`);
    return l;
  }

  toggleHazardLayer(id, force) {
    this.#layer(id);
    const on = force ?? !this.visible.has(id);
    if (on) this.visible.add(id); else this.visible.delete(id);
    return on;
  }

  setOpacity(value) {
    const v = Number(value);
    if (!Number.isFinite(v)) throw new RangeError("opacity must be a number");
    this.opacity = Math.min(1, Math.max(0.1, v));
    return this.opacity;
  }

  toggleFacility(id, force) {
    if (!(id in this.facilities)) throw new RangeError(`Unknown facility layer "${id}"`);
    this.facilities[id] = force ?? !this.facilities[id];
    return this.facilities[id];
  }

  setBaseMap(id) {
    if (!this.basemaps.some((b) => b.id === id)) throw new RangeError(`Unknown basemap "${id}"`);
    this.basemap = id;
    return id;
  }

  /** Legend for whatever is visible: the unified Low/Medium/High scale + each layer's own classes. */
  getLegend() {
    const active = this.layers.filter((l) => this.visible.has(l.id));
    return {
      scale: this.severityLegend,
      layers: active.map((l) => ({ id: l.id, title: l.title, classes: l.classes.map(({ name, sev }) => ({ name, sev })) })),
    };
  }

  getState() {
    return { visible: [...this.visible], opacity: this.opacity, basemap: this.basemap, facilities: { ...this.facilities } };
  }
}
