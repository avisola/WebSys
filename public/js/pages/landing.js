import { h } from "../dom.js";
import { header, footer, searchBox, logo, toast, getCurrentPosition } from "../components/common.js";
import { api } from "../api.js";

/** Screen 1 — Start page. */
export function mountLanding(root) {
  let bgMap = null;

  const go = (lat, lng, label) => {
    location.hash = `#/map?lat=${lat.toFixed(5)}&lng=${lng.toFixed(5)}&label=${encodeURIComponent(label)}`;
  };

  const locate = async () => {
    try {
      const { lat, lng } = await getCurrentPosition();
      const a = await api.assess(lat, lng);
      go(lat, lng, a.location.name);
    } catch (e) {
      toast(e.code === "OUTSIDE_CITY" ? "Your current location is outside Batangas City." : e.message);
    }
  };

  const sb = searchBox({
    variant: "hero",
    placeholder: "Search a barangay or place, e.g. Alangilan",
    onSelect: (r) => go(r.lat, r.lng, r.type === "barangay" ? `Barangay ${r.name}` : r.name),
    onLocate: locate,
  });

  const bg = h("div", { class: "landing-bg", "aria-hidden": "true" });
  root.append(
    header(),
    h("main", { class: "landing" },
      bg,
      h("div", { class: "landing-wash", "aria-hidden": "true" }),
      h("div", { class: "landing-content" },
        logo({ hero: true }),
        h("section", { class: "find-card" },
          h("h1", { class: "find-title" }, "Find your hazards"),
          sb.root),
        h("p", { class: "landing-blurb" },
          "BantayBatangas summarizes hazard risk assessments. BantayBatangas offers nearest-shelter finder to help users locate safe havens when a hazard occurs in their area."))),
    footer());

  // soft, blurred live map behind the hero (purely decorative; fails silently offline)
  queueMicrotask(async () => {
    try {
      const cfg = await api.config();
      const street = cfg.basemaps[0];
      bgMap = L.map(bg, { zoomControl: false, attributionControl: false, dragging: false, scrollWheelZoom: false, doubleClickZoom: false, boxZoom: false, keyboard: false, touchZoom: false })
        .setView([13.77, 121.06], 13);
      L.tileLayer(street.url, { maxZoom: street.maxZoom }).addTo(bgMap);
    } catch { /* decorative */ }
  });

  return () => { bgMap?.remove(); };
}
