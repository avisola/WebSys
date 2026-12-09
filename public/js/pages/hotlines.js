import { h, clear } from "../dom.js";
import { icon } from "../icons.js";
import { header, footer, toast } from "../components/common.js";
import { api } from "../api.js";

/** Screen 6 — Emergency Hotlines. */
export function mountHotlines(root) {
  let category = "ALL", query = "", seq = 0, timer = 0;

  const banners = h("div", { class: "hl-banners" });
  const chips = h("div", { class: "hl-chips", role: "tablist", "aria-label": "Hotline categories" });
  const list = h("div", { class: "hl-list", "aria-live": "polite" });
  const search = h("input", { class: "hl-search", type: "search", placeholder: "Search hotline by name, service, or number ....", "aria-label": "Search hotlines",
    oninput: (e) => { query = e.target.value; clearTimeout(timer); timer = setTimeout(load, 150); } });

  root.append(header({ showHotlines: false }),
    h("main", { class: "hl-page" },
      h("div", { class: "hl-titlebar" },
        h("h1", { class: "hl-title" }, "Emergency Hotlines"),
        h("a", { class: "hl-back", href: "#/map" }, "Back to map")),
      h("div", { class: "hl-body" },
        h("p", { class: "hl-call-note" }, "If Call doesn't open a dialer, open a phone or calling app and dial the number shown."),
        banners, search, chips, list)),
    footer());

  const callBtn = (hl, cls, label) => h("a", { class: cls, href: hl.dial, "aria-label": `Call ${hl.name} at ${hl.phone}`, title: hl.phone }, icon("phone", { size: 22 }), label ?? hl.phone);

  function renderBanners(priority) {
    clear(banners);
    priority.forEach((hl) => {
      const tone = hl.phone === "911" ? "red" : "green";
      banners.append(h("section", { class: `hl-banner hl-banner--${tone}` },
        h("div", {}, h("h2", {}, hl.name), h("p", {}, hl.description), tone === "green" ? h("p", { class: "hl-banner-num" }, hl.phone) : null),
        callBtn(hl, `hl-pill hl-pill--${tone}`, hl.pillLabel ?? hl.phone)));
    });
  }

  function renderChips(categories) {
    clear(chips);
    categories.forEach((c) => chips.append(h("button", {
      class: `chip${c.id === category ? " active" : ""}`, type: "button", role: "tab", "aria-selected": String(c.id === category),
      onclick: () => { category = c.id; renderChips(categories); load(); },
    }, c.label)));
  }

  function renderList(items) {
    clear(list);
    if (!items.length) { list.append(h("p", { class: "hl-empty" }, "No hotlines match your search.")); return; }
    items.forEach((hl) => list.append(h("article", { class: "hl-row" },
      h("div", {}, h("h3", {}, hl.name), h("p", {}, hl.description)),
      callBtn(hl, "hl-num", hl.phone))));
  }

  async function load() {
    const my = ++seq;
    try {
      const data = await api.hotlines(category, query.trim());
      if (my !== seq) return;
      if (!banners.childElementCount) renderBanners(data.priority);
      renderList(data.hotlines);
    } catch (e) { toast(e.message); }
  }

  api.config().then((cfg) => renderChips(cfg.hotlineCategories)).catch((e) => toast(e.message));
  load();
  return () => clearTimeout(timer);
}
