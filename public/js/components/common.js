import { h, clear } from "../dom.js";
import { icon } from "../icons.js";
import { api } from "../api.js";

// ───────── logo / header / footer ─────────
export function logo({ hero = false } = {}) {
  return h("a", { class: `logo${hero ? " logo--hero" : ""}`, href: "#/", "aria-label": "BantayBatangas home" },
    h("span", { class: "logo-word" }, h("span", { class: "logo-black" }, "Bantay"), h("span", { class: "logo-green" }, "Batangas")),
    h("span", { class: "logo-sub" }, "Batangas City"));
}

export function header({ showHotlines = true } = {}) {
  return h("header", { class: "site-header" },
    logo(),
    showHotlines && h("a", { class: "btn-hotline", href: "#/hotlines" }, icon("phone", { size: 14 }), "Emergency Hotlines"));
}

const INFO = {
  about: {
    title: "About BantayBatangas",
    body: () => [
      h("p", {}, "BantayBatangas summarizes hazard risk assessments for Batangas City and offers a nearest-shelter finder to help people locate safe havens when a hazard occurs in their area."),
      h("p", {}, "Built as a CS-3101 project by Amber Loveine Dadap, Ivy Emerald Julongbayan and Gian Christian Vitug."),
    ],
  },
  faqs: {
    title: "Frequently asked questions",
    body: () => [
      h("h3", {}, "Where does the hazard data come from?"),
      h("p", {}, "Flood, landslide, liquefaction, ground-shaking, tsunami and storm-surge layers come from MGB, PHIVOLCS and DOST-ASTI datasets compiled by the Batangas PPDO. Live weather comes from Open-Meteo."),
      h("h3", {}, "Is this an official warning system?"),
      h("p", {}, "No. It is an informational tool. For official warnings follow PAGASA, PHIVOLCS and the Batangas City CDRRMO, and call 911 in an emergency."),
      h("h3", {}, "Why is a route marked “approximate”?"),
      h("p", {}, "When the road-routing service can't be reached, the route is drawn along the city's main roads instead. Distances are then estimates."),
    ],
  },
  terms: {
    title: "Terms of use",
    body: () => [
      h("p", {}, "BantayBatangas is provided for general information and preparedness. Hazard classes are derived from small-scale (1:300,000–1:500,000) regional maps and describe susceptibility of an area, not a guarantee about a specific building or lot."),
      h("p", {}, "Do not rely on this app as your only source of emergency information. Follow instructions from local authorities."),
    ],
  },
  contact: {
    title: "Contact us",
    body: () => [
      h("p", {}, "Emergency: ", h("a", { href: "tel:911" }, "911")),
      h("p", {}, "CDRRMO Batangas City: ", h("a", { href: "tel:+63437238888" }, "(043) 723-8888")),
      h("p", {}, "Project team: Amber Loveine Dadap, Ivy Emerald Julongbayan, Gian Christian Vitug (CS-3101)."),
    ],
  },
};

export function openInfo(kind) {
  const info = INFO[kind];
  if (!info) return;
  const dlg = h("dialog", { class: "info-dialog", "aria-labelledby": "info-title" },
    h("div", { class: "info-head" },
      h("h2", { id: "info-title" }, info.title),
      h("button", { class: "icon-btn", type: "button", "aria-label": "Close", onclick: () => dlg.close() }, icon("close", { size: 18 }))),
    h("div", { class: "info-body" }, info.body()));
  dlg.addEventListener("close", () => dlg.remove());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  document.body.append(dlg);
  dlg.showModal();
}

export function footer() {
  const link = (kind, text) => h("button", { class: "footer-link", type: "button", onclick: () => openInfo(kind) }, text);
  return h("footer", { class: "site-footer" }, link("about", "About"), link("faqs", "FAQs"), link("terms", "Terms of Use"), link("contact", "Contact Us"));
}

// ───────── toast ─────────
let toastEl = null, toastTimer = 0;
export function toast(message, ms = 3200) {
  if (!toastEl) { toastEl = h("div", { class: "toast", role: "status", "aria-live": "polite" }); document.body.append(toastEl); }
  toastEl.textContent = message;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), ms);
}

// ───────── geolocation ─────────
export function getCurrentPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error("Geolocation isn't supported by this browser."));
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
      (e) => reject(new Error(e.code === 1 ? "Location permission was denied." : "Couldn't determine your location.")),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 });
  });
}

// ───────── location search with autocomplete ─────────
/**
 * @param {{placeholder?:string, value?:string, variant?:'hero'|'bar', onSelect:(r:{lat:number,lng:number,label:string,type:string,name:string})=>void, onLocate?:()=>void}} opts
 */
export function searchBox({ placeholder = "Search a barangay or place in Batangas City", value = "", variant = "bar", onSelect, onLocate }) {
  const input = h("input", {
    class: "sb-input", type: "text", value, placeholder, autocomplete: "off", spellcheck: "false",
    role: "combobox", "aria-expanded": "false", "aria-autocomplete": "list", "aria-label": "Search location",
  });
  const list = h("ul", { class: "sb-list", role: "listbox", hidden: true });
  const pin = onLocate
    ? h("button", { class: "sb-pin", type: "button", title: "Use my current location", "aria-label": "Use my current location", onclick: onLocate }, icon("pin", { size: 20 }))
    : h("span", { class: "sb-pin" }, icon("pin", { size: 20 }));
  const go = h("button", { class: "sb-go", type: "button", "aria-label": "Search", onclick: () => choose(results[active >= 0 ? active : 0]) }, icon("search", { size: 18 }));
  const root = h("div", { class: `searchbox searchbox--${variant}` }, h("div", { class: "sb-field" }, pin, input, go), list);

  let results = [], active = -1, timer = 0, ctrl = null;

  const close = () => { list.hidden = true; input.setAttribute("aria-expanded", "false"); active = -1; };
  function render() {
    clear(list);
    results.forEach((r, i) => list.append(h("li", { class: `sb-item${i === active ? " active" : ""}`, role: "option", "aria-selected": String(i === active), onmousedown: (e) => { e.preventDefault(); choose(r); } },
      icon("pin", { size: 14, class: "sb-item-pin" }), h("span", {}, r.label))));
    list.hidden = results.length === 0;
    input.setAttribute("aria-expanded", String(results.length > 0));
  }
  function choose(r) {
    if (!r) { toast("No matching place found. Try a barangay name."); return; }
    input.value = r.label; close(); onSelect(r);
  }
  async function query() {
    const q = input.value.trim();
    if (!q) { results = []; return render(); }
    ctrl?.abort(); ctrl = new AbortController();
    try { results = (await api.search(q, ctrl.signal)).results; active = -1; render(); } catch { /* ignore aborted/failed */ }
  }

  input.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(query, 120); });
  input.addEventListener("focus", () => { input.select(); if (input.value.trim() && !results.length) query(); });
  input.addEventListener("blur", () => setTimeout(close, 120));
  input.addEventListener("keydown", async (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); active = Math.min(results.length - 1, active + 1); render(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); active = Math.max(0, active - 1); render(); }
    else if (e.key === "Escape") close();
    else if (e.key === "Enter") {
      e.preventDefault();
      if (!results.length) await query();
      choose(results[active >= 0 ? active : 0]);
    }
  });

  return { root, input, setValue: (v) => { input.value = v; } };
}
