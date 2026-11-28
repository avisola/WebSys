import { h, clear } from "../dom.js";
import { icon, ICONS } from "../icons.js";
import { api } from "../api.js";
import { header, toast, getCurrentPosition } from "../components/common.js";
import { createSidebar } from "../components/sidebar.js";
import { createBot } from "../components/bot.js";

/** Screens 2, 3, 4, 5 — map + results + route + chat + layers. */
export async function mountDashboard(root, params) {
  let cfg;
  try { cfg = await api.config(); }
  catch (e) { root.append(header(), h("main", { class: "fatal" }, h("h1", {}, "Can't reach the server"), h("p", {}, e.message), h("p", {}, "Start it with ", h("code", {}, "npm start"), " and reload."))); return () => {}; }

  let map, current = null, seq = 0, marker = null, routeLayers = [], disposed = false;
  const overlays = new Map(), facilityMarkers = new Map();
  const state = { visible: new Set(cfg.layers.filter((l) => l.defaultOn).map((l) => l.id)), opacity: cfg.defaultOpacity, basemap: cfg.basemaps[0].id, facilities: Object.fromEntries(cfg.facilityLayers.map((f) => [f.id, f.defaultOn])), legendOpen: true };

  // ───────── components ─────────
  const sidebar = createSidebar({
    onSelectPlace: (r) => select(r.lat, r.lng, { label: r.type === "barangay" ? `Barangay ${r.name}` : r.name }),
    onLocate: locate,
    onRoute: (id, mode) => showRoute(id, mode),
    onClearRoute: clearRoute,
  });
  const bot = createBot({
    quickQuestions: cfg.quickQuestions,
    onAction: (a) => {
      if (a.type === "SHOW_ROUTE") showRoute(a.shelterId, a.mode || "driving");
      else if (a.type === "DETAILS") { const m = facilityMarkers.get(a.shelterId); if (m) { map.setView(m.getLatLng(), Math.max(map.getZoom(), 16)); m.openPopup(); } }
      else if (a.type === "TOGGLE_LAYER" && overlays.has(a.layerId)) {
        if (a.on === false) state.visible.delete(a.layerId); else state.visible.add(a.layerId);
        applyOverlays(); renderLayersPanel();
        const l = cfg.layers.find((x) => x.id === a.layerId);
        toast(`${l ? l.title : a.layerId} ${state.visible.has(a.layerId) ? "shown" : "hidden"}.`);
      }
      else if (a.type === "SWITCH_BASEMAP") { setBasemap(a.basemapId); toast(`Switched to ${a.basemapId} map.`); }
      else if (a.type === "OPEN_HOTLINES") { location.hash = "#/hotlines"; }
    },
  });

  const mapEl = h("div", { class: "map", id: "map" });
  const legendBody = h("div", { class: "legend-body" });
  const legend = h("section", { class: "legend", "aria-label": "Map legend" },
    h("button", { class: "legend-head", type: "button", "aria-expanded": "true", onclick: () => { state.legendOpen = !state.legendOpen; renderLegend(); } }, h("span", {}, "Hazard level"), icon("chevDown", { size: 14 })),
    legendBody);

  const layersPanel = h("section", { class: "panel layers-panel", hidden: true, "aria-label": "Layers" });
  const basemapPanel = h("section", { class: "panel basemap-panel", hidden: true, "aria-label": "Basemap" });

  const mapBtn = (ic, label, onclick, cls = "") => h("button", { class: `map-btn ${cls}`.trim(), type: "button", "aria-label": label, title: label, onclick }, icon(ic, { size: 18 }));
  const controls = h("div", { class: "map-controls" },
    h("div", { class: "map-btn-group" }, mapBtn("plus", "Zoom in", () => map.zoomIn()), mapBtn("minus", "Zoom out", () => map.zoomOut())),
    mapBtn("compass", "Reset view to Batangas City", () => map.fitBounds(cfg.bounds)),
    mapBtn("locate", "Use my current location", locate),
    mapBtn("layers", "Basemap", () => { basemapPanel.hidden = !basemapPanel.hidden; layersPanel.hidden = true; }));

  const menuBtn = h("button", { class: "map-btn menu-btn", type: "button", "aria-label": "Layers menu", title: "Layers menu", onclick: () => { layersPanel.hidden = !layersPanel.hidden; basemapPanel.hidden = true; } }, icon("menu", { size: 20 }));

  root.append(
    header(),
    h("main", { class: "dash" },
      h("div", { class: "map-wrap" }, mapEl, menuBtn, controls, layersPanel, basemapPanel, legend, bot.fab, bot.popup),
      sidebar.root));

  // ───────── map ─────────
  map = L.map(mapEl, { zoomControl: false, zoomSnap: 0.5, maxBoundsViscosity: 0.9 });
  map.attributionControl.setPrefix(false);
  map.createPane("hazard").style.zIndex = 350;
  map.createPane("routes").style.zIndex = 450;
  map.fitBounds(cfg.bounds);
  map.setView(cfg.center, 13);

  let baseLayer = null;
  function setBasemap(id) {
    const b = cfg.basemaps.find((x) => x.id === id) ?? cfg.basemaps[0];
    if (baseLayer) map.removeLayer(baseLayer);
    state.basemap = b.id;
    baseLayer = L.tileLayer(b.url, { maxZoom: b.maxZoom, attribution: b.attribution }).addTo(map);
    baseLayer.bringToBack();
    renderBasemapPanel();
  }

  for (const l of cfg.layers) {
    const o = L.imageOverlay(l.imageUrl, l.bounds, { pane: "hazard", opacity: state.opacity, interactive: false });
    overlays.set(l.id, o);
    if (state.visible.has(l.id)) o.addTo(map);
  }

  const shelterIcon = L.divIcon({ className: "fac-marker fac-shelter", html: ICONS.shelter, iconSize: [26, 26], iconAnchor: [13, 13], popupAnchor: [0, -14] });
  const hospitalIcon = L.divIcon({ className: "fac-marker fac-hospital", html: ICONS.hospital, iconSize: [24, 24], iconAnchor: [12, 12], popupAnchor: [0, -13] });
  for (const f of cfg.facilities) {
    const m = L.marker([f.lat, f.lng], { icon: f.type === "shelter" ? shelterIcon : hospitalIcon, title: f.name, keyboard: true });
    m.bindPopup(h("div", { class: "pop" }, h("strong", {}, f.name), h("span", {}, f.address), f.capacity ? h("span", { class: "pop-cap" }, `Capacity: ${f.capacity} persons`) : null, f.phone ? h("a", { href: `tel:${f.phone.replace(/[^0-9+]/g, "")}` }, f.phone) : null));
    facilityMarkers.set(f.id, m);
    if (state.facilities[f.type]) m.addTo(map);
  }
  const userIcon = L.divIcon({ className: "user-pin", html: ICONS.pinBlue, iconSize: [34, 34], iconAnchor: [17, 32] });

  setBasemap(state.basemap);

  api.boundary().then((geo) => {
    if (disposed) return;
    const outline = L.geoJSON(geo, { style: { color: "#69bc15", weight: 2.5, fillOpacity: 0 }, interactive: false }).addTo(map);
    const rings = [];
    (geo.type === "FeatureCollection" ? geo.features : [geo]).forEach((f) => { const g = f.geometry ?? f; (g.type === "Polygon" ? [g.coordinates] : g.coordinates).forEach((p) => rings.push(p[0].map(([x, y]) => [y, x]))); });
    L.polygon([[[-90, -360], [-90, 360], [90, 360], [90, -360]], ...rings], { stroke: false, fillColor: "#eef1ee", fillOpacity: 0.72, interactive: false }).addTo(map);
    map.setMaxBounds(outline.getBounds().pad(0.15));
  }).catch(() => map.setMaxBounds(L.latLngBounds(cfg.bounds).pad(0.1)));

  map.on("click", (e) => { layersPanel.hidden = true; basemapPanel.hidden = true; select(e.latlng.lat, e.latlng.lng); });
  setTimeout(() => map.invalidateSize(), 0);
  const onResize = () => map.invalidateSize();
  window.addEventListener("resize", onResize);

  // ───────── legend ─────────
  function renderLegend() {
    legend.querySelector(".legend-head").setAttribute("aria-expanded", String(state.legendOpen));
    legend.classList.toggle("collapsed", !state.legendOpen);
    clear(legendBody);
    cfg.severityLegend.forEach((s) => legendBody.append(h("div", { class: "legend-row" }, h("span", { class: "swatch", style: { background: s.color } }), s.label)));
    const names = cfg.layers.filter((l) => state.visible.has(l.id)).map((l) => l.title);
    legendBody.append(h("p", { class: "legend-note" }, names.length ? names.join(" · ") : "No hazard layer selected"));
  }

  // ───────── layers panel / basemap panel ─────────
  function applyOverlays() {
    for (const [id, o] of overlays) { o.setOpacity(state.opacity); if (state.visible.has(id)) o.addTo(map); else map.removeLayer(o); }
    renderLegend();
  }
  function renderLayersPanel() {
    const groups = [...new Set(cfg.layers.map((l) => l.group))];
    clear(layersPanel).append(
      h("header", {}, h("strong", {}, "Layers"), h("button", { class: "icon-btn", type: "button", "aria-label": "Close layers", onclick: () => { layersPanel.hidden = true; } }, icon("close", { size: 16 }))),
      h("div", { class: "panel-scroll" },
        groups.map((g) => h("fieldset", {}, h("legend", {}, g),
          cfg.layers.filter((l) => l.group === g).map((l) => h("label", { class: "check", title: `${l.source} · ${l.scale}` },
            h("input", { type: "checkbox", checked: state.visible.has(l.id), onchange: (e) => { e.target.checked ? state.visible.add(l.id) : state.visible.delete(l.id); applyOverlays(); } }), l.title)))),
        h("fieldset", {}, h("legend", {}, "Facilities"),
          cfg.facilityLayers.map((f) => h("label", { class: "check" },
            h("input", { type: "checkbox", checked: state.facilities[f.id], onchange: (e) => {
              state.facilities[f.id] = e.target.checked;
              cfg.facilities.filter((x) => x.type === f.id).forEach((x) => { const m = facilityMarkers.get(x.id); e.target.checked ? m.addTo(map) : map.removeLayer(m); });
            } }), f.label))),
        h("label", { class: "slider" }, h("span", {}, "Overlay opacity ", h("output", {}, `${Math.round(state.opacity * 100)}%`)),
          h("input", { type: "range", min: "10", max: "100", value: Math.round(state.opacity * 100), oninput: (e) => { state.opacity = e.target.value / 100; e.target.previousSibling.querySelector("output").textContent = `${e.target.value}%`; applyOverlays(); } })),
        h("button", { class: "btn-reset", type: "button", onclick: () => {
          state.visible = new Set(cfg.layers.filter((l) => l.defaultOn).map((l) => l.id)); state.opacity = cfg.defaultOpacity;
          cfg.facilityLayers.forEach((f) => { state.facilities[f.id] = f.defaultOn; });
          cfg.facilities.forEach((x) => { const m = facilityMarkers.get(x.id); state.facilities[x.type] ? m.addTo(map) : map.removeLayer(m); });
          setBasemap(cfg.basemaps[0].id); applyOverlays(); renderLayersPanel(); toast("Layer filters reset.");
        } }, "Reset filters")));
  }
  function renderBasemapPanel() {
    clear(basemapPanel).append(h("strong", {}, "Basemap"), cfg.basemaps.map((b) => h("label", { class: "check" },
      h("input", { type: "radio", name: "basemap", checked: b.id === state.basemap, onchange: () => setBasemap(b.id) }), b.label)));
  }

  // ───────── selecting a location ─────────
  async function locate() {
    try { const { lat, lng } = await getCurrentPosition(); await select(lat, lng); }
    catch (e) { toast(e.message); }
  }

  async function select(lat, lng, { label, zoom = true } = {}) {
    const my = ++seq;
    sidebar.root.classList.add("is-busy");
    if (!current) sidebar.loading();
    let snap;
    try { snap = await api.assess(lat, lng, label); }
    catch (e) {
      if (my !== seq || disposed) return;
      sidebar.root.classList.remove("is-busy");
      if (e.code === "OUTSIDE_CITY") { toast("That location is outside Batangas City."); if (!current) sidebar.idle(); }
      else if (current) toast(e.message);
      else sidebar.error(e.message);
      return;
    }
    if (my !== seq || disposed) return;
    sidebar.root.classList.remove("is-busy");
    current = snap;
    clearRoute({ silent: true });

    const ll = [snap.location.lat, snap.location.lng];
    if (marker) marker.setLatLng(ll); else marker = L.marker(ll, { icon: userIcon, keyboard: false, zIndexOffset: 1000 }).addTo(map);
    if (zoom) map.setView(ll, Math.max(map.getZoom(), 16), { animate: true });

    sidebar.search.setValue(snap.location.name);
    sidebar.show(snap);
    bot.setLocation(snap.location, snap.botGreeting);
    history.replaceState(null, "", `#/map?lat=${ll[0].toFixed(5)}&lng=${ll[1].toFixed(5)}&label=${encodeURIComponent(snap.location.name)}`);

    api.weather(ll[0], ll[1]).then((w) => { if (my === seq) sidebar.setWeather(w); }).catch(() => { if (my === seq) sidebar.setWeather(null); });
  }

  // ───────── routing ─────────
  function clearRoute({ silent = false } = {}) {
    routeLayers.forEach((l) => map.removeLayer(l)); routeLayers = [];
    if (!silent) sidebar.setRoute(null);
  }

  async function showRoute(shelterId, mode = "driving") {
    if (!current) { toast("Pick a location first."); return; }
    try {
      const r = await api.route(current.location.lat, current.location.lng, shelterId, mode);
      clearRoute({ silent: true });
      const walk = r.mode === "walking";
      const pts = r.coordinates;
      routeLayers.push(
        L.polyline(pts, { pane: "routes", color: walk ? "#2f6f0a" : "#1e3a8a", weight: 8, opacity: 0.85, lineCap: "round", lineJoin: "round" }).addTo(map),
        L.polyline(pts, { pane: "routes", color: walk ? "#69bc15" : "#3b82f6", weight: 4.5, dashArray: walk ? "2 9" : null, lineCap: "round", lineJoin: "round" }).addTo(map),
        L.circleMarker(pts[pts.length - 1], { pane: "routes", radius: 9, color: "#fff", weight: 3, fillColor: "#69bc15", fillOpacity: 1 }).bindTooltip(r.shelter.name, { permanent: true, direction: "top", className: "route-tip" }).addTo(map));
      map.fitBounds(L.latLngBounds(pts).pad(0.25), { animate: true, maxZoom: 17 });
      sidebar.setRoute(r);
    } catch (e) { toast(e.message); }
  }

  // ───────── boot ─────────
  renderLegend(); renderLayersPanel();
  const lat = parseFloat(params.get("lat")), lng = parseFloat(params.get("lng"));
  if (Number.isFinite(lat) && Number.isFinite(lng)) select(lat, lng, { label: params.get("label") || undefined });

  return () => { disposed = true; window.removeEventListener("resize", onResize); map.remove(); };
}
