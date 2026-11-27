import { h, clear } from "../dom.js";
import { icon } from "../icons.js";
import { searchBox } from "./common.js";

const SEV_CLASS = (s) => `sev-${s ?? "none"}`;

function hazardCard(card, iconName) {
  return h("div", { class: `hz-card ${SEV_CLASS(card.severity)}`, title: card.detail },
    h("span", { class: "hz-icon" }, icon(iconName, { size: 30 })),
    h("span", { class: "hz-title" }, card.title.replace(" Hazard", " Hazard")),
    h("span", { class: "hz-level" }, card.level));
}

/** Right-hand results panel (Screens 2 & 3). */
export function createSidebar({ onSelectPlace, onLocate, onRoute, onClearRoute }) {
  const sb = searchBox({ variant: "bar", placeholder: "Search a barangay or place", onSelect: onSelectPlace, onLocate });
  const body = h("div", { class: "sb-body" });
  const root = h("aside", { class: "sidebar", "aria-label": "Hazard results" }, sb.root, body);

  let weatherBox = null, routeBox = null, shelterList = null, lastShelters = [], activeShelter = null, mode = "driving";

  function idle() {
    clear(body).append(h("div", { class: "sb-empty" },
      icon("pin", { size: 28 }), h("p", {}, h("strong", {}, "Pick a spot on the map"), " or search a barangay to see its hazard levels and nearest evacuation shelters.")));
  }
  function loading() {
    clear(body).append(h("div", { class: "sb-skeleton" }, h("div"), h("div"), h("div"), h("div")));
  }
  function error(message) {
    clear(body).append(h("div", { class: "sb-error", role: "alert" }, message));
  }

  function shelterItem(s) {
    return h("li", { class: `shelter${s.id === activeShelter ? " active" : ""}` },
      h("div", { class: "shelter-main" },
        h("strong", {}, s.name),
        h("span", {}, s.address),
        h("span", { class: "shelter-meta" }, `${s.distanceFormatted} · ${s.walkTimeFormatted}${s.capacity ? ` · ${s.capacity} capacity` : ""}`)),
      h("button", { class: "btn-route", type: "button", onclick: () => onRoute(s.id, mode) }, "Route"));
  }

  function renderShelters() {
    if (!shelterList) return;
    clear(shelterList).append(...lastShelters.map(shelterItem));
  }

  function show(snap) {
    const { hazardLevels: hl, seismicRows } = snap.assessment;
    activeShelter = null; lastShelters = snap.shelters;
    shelterList = h("ul", { class: "shelter-list" });
    routeBox = h("div", { class: "route-slot" });
    weatherBox = h("div", { class: "weather-slot" });
    renderShelters();

    clear(body).append(
      h("h2", { class: "sb-h" }, "Hazard Levels in this Area"),
      h("div", { class: "hz-cards" }, hazardCard(hl.flooding, "flood"), hazardCard(hl.landslide, "landslide"), hazardCard(hl.stormSurge, "surge")),
      h("h2", { class: "sb-h sb-h--sm" }, "Assessment Results"),
      h("section", { class: "seismic" },
        h("h3", { class: "seismic-head" }, "Seismic Hazard Assessment"),
        seismicRows.map((r) => {
          const alert = r.severity === "high" || r.severity === "unavailable";
          return h("div", { class: `seismic-row${alert ? " alert" : ""}${r.severity === "moderate" ? " warn" : ""}`, title: r.detail ?? "" },
            h("span", { class: "seismic-label" }, r.label), h("span", { class: "seismic-value" }, r.value));
        })),
      h("h2", { class: "sb-h sb-h--sm" }, "Nearest Evacuation Shelters"),
      routeBox, shelterList,
      weatherBox,
      h("p", { class: "sb-note" }, "Hazard classes: MGB, PHIVOLCS, DOST-ASTI via Batangas PPDO (regional-scale maps). Distances are straight-line unless a route is shown. For official warnings follow PAGASA, PHIVOLCS and CDRRMO."));
    body.scrollTop = 0;
  }

  function setWeather(res) {
    if (!weatherBox) return;
    clear(weatherBox);
    const w = res?.weather;
    if (!w) { weatherBox.append(h("div", { class: "wx wx--off" }, "Live weather is unavailable right now.")); return; }
    const risk = res.compoundRisk;
    weatherBox.append(
      h("h2", { class: "sb-h sb-h--sm" }, "Live Weather"),
      h("div", { class: "wx" },
        h("div", { class: "wx-main" }, h("span", { class: "wx-icon" }, w.icon), h("div", {}, h("strong", {}, `${w.tempC}°C`), h("span", {}, w.desc))),
        h("dl", { class: "wx-stats" },
          h("div", {}, h("dt", {}, "Rain"), h("dd", {}, `${w.rainMm} mm`)),
          h("div", {}, h("dt", {}, "Wind"), h("dd", {}, `${w.windKph} km/h`)),
          h("div", {}, h("dt", {}, "Humidity"), h("dd", {}, `${w.humidity}%`))),
        risk?.messages.length ? h("div", { class: `wx-risk ${risk.level}` }, risk.messages.map((m) => h("p", {}, m))) : null,
        h("div", { class: "wx-fc" }, w.forecast.map((d) => h("div", {}, h("span", {}, d.day), h("span", { class: "wx-icon" }, d.icon), h("span", {}, `${d.maxC}° / ${d.minC}°`))))));
  }

  function setRoute(route) {
    if (!routeBox) return;
    clear(routeBox);
    activeShelter = route?.shelter.id ?? null;
    if (route) mode = route.mode;
    renderShelters();
    if (!route) return;
    const modeBtn = (m, ic, label) => h("button", { class: `seg${route.mode === m ? " on" : ""}`, type: "button", onclick: () => onRoute(route.shelter.id, m) }, icon(ic, { size: 15 }), label);
    routeBox.append(h("section", { class: "route-card" },
      h("header", {}, h("div", {}, h("strong", {}, route.shelter.name), h("span", {}, route.shelter.address)),
        h("button", { class: "icon-btn", type: "button", "aria-label": "Clear route", onclick: onClearRoute }, icon("close", { size: 16 }))),
      h("div", { class: "seg-group" }, modeBtn("driving", "car", "Drive"), modeBtn("walking", "walk", "Walk")),
      h("dl", { class: "route-stats" },
        h("div", {}, h("dt", {}, "Distance"), h("dd", {}, route.distanceFormatted)),
        h("div", {}, h("dt", {}, route.mode === "walking" ? "Walk time" : "Drive time"), h("dd", {}, route.durationFormatted)),
        h("div", {}, h("dt", {}, "Capacity"), h("dd", {}, route.shelter.capacity ? `${route.shelter.capacity}` : "—"))),
      route.approximate ? h("p", { class: "route-warn" }, "Approximate estimate — live road routing is unavailable, so this is not a turn-by-turn route.") : null,
      h("div", { class: "route-actions" },
        route.callUrl ? h("a", { class: "btn-sm", href: route.callUrl }, icon("phone", { size: 14 }), "Call") : null,
        h("a", { class: "btn-sm", href: route.directionsUrl, target: "_blank", rel: "noopener noreferrer" }, icon("external", { size: 14 }), "Google Maps"))));
  }

  idle();
  return { root, search: sb, idle, loading, error, show, setWeather, setRoute };
}
