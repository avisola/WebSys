import { h, clear, richText, fmtCoord } from "../dom.js";
import { icon, botAvatar } from "../icons.js";
import { api } from "../api.js";

const GOBAG_KEY = "bantay_gobag_v1";
const loadChecked = () => { try { return new Set(JSON.parse(localStorage.getItem(GOBAG_KEY) || "[]")); } catch { return new Set(); } };
const saveChecked = (set) => { try { localStorage.setItem(GOBAG_KEY, JSON.stringify([...set])); } catch { /* ignore storage errors */ } };

/** Screen 4 — BantayBot floating pill + interactive chat popup. */
export function createBot({ quickQuestions, onAction }) {
  let loc = null, greetingEl = null, lastGreeting = null, userTalked = false, busy = false;
  const history = [];

  const messages = h("div", { class: "bot-messages", "aria-live": "polite" });
  const locText = h("span", { class: "bot-loc-text" }, "Choose a location on the map");
  const input = h("input", { class: "bot-input", type: "text", placeholder: "Ask about hazards, shelters, go-bag…", maxlength: "500", "aria-label": "Message BantayBot",
    onkeydown: (e) => { if (e.key === "Enter") send(); } });
  const chips = h("div", { class: "bot-chips" });
  const badge = h("span", { class: "bot-badge", hidden: true, title: "High hazard alert" }, "!");

  function renderChips(list = quickQuestions) {
    const items = Array.isArray(list) && list.length ? list : quickQuestions;
    clear(chips).append(...items.map((q) => h("button", { class: "bot-chip", type: "button", onclick: () => send(q) }, q)));
  }
  renderChips(quickQuestions);

  function resetChat() {
    history.length = 0;
    userTalked = false;
    clear(messages);
    greetingEl = null;
    if (lastGreeting) {
      greetingEl = addMsg("assistant", lastGreeting.text, lastGreeting);
      renderChips(lastGreeting.suggestions);
    } else {
      renderChips(quickQuestions);
    }
  }

  const popup = h("section", { class: "bot-popup", hidden: true, "aria-label": "BantayBot chat" },
    h("header", { class: "bot-head" },
      botAvatar(30),
      h("div", { class: "bot-head-text" }, h("strong", {}, "BantayBot"), h("span", {}, "Batangas City AI Disaster Bot")),
      h("button", { class: "bot-collapse", type: "button", title: "New chat", "aria-label": "Reset chat", onclick: resetChat }, icon("refresh", { size: 16 })),
      h("button", { class: "bot-collapse", type: "button", "aria-label": "Minimize chat", onclick: () => toggle(false) }, icon("chevDown", { size: 20 }))),
    h("div", { class: "bot-loc" }, icon("pin", { size: 14 }), h("span", {}, "Location: "), locText),
    messages, chips,
    h("div", { class: "bot-compose" }, input, h("button", { class: "bot-send", type: "button", "aria-label": "Send", onclick: () => send() }, icon("send", { size: 22 }))));

  const fab = h("button", { class: "bot-fab", type: "button", "aria-label": "Open BantayBot chat", "aria-expanded": "false", onclick: () => toggle(true) },
    botAvatar(26),
    h("span", { class: "bot-fab-text" }, h("strong", {}, "BantayBot"), h("span", {}, "Batangas City AI Disaster Bot")),
    badge,
    icon("chevUp", { size: 18 }));

  function toggle(open) {
    popup.hidden = !open; fab.hidden = open;
    fab.setAttribute("aria-expanded", String(open));
    if (open) { badge.hidden = true; input.focus(); messages.scrollTop = messages.scrollHeight; }
  }

  function renderChecklist(items) {
    const checked = loadChecked();
    const countEl = h("div", { class: "bot-check-count" }, `${items.filter((i) => checked.has(i.id)).length}/${items.length} packed`);
    const list = h("div", { class: "bot-checklist" },
      countEl,
      items.map((item) => {
        const box = h("input", {
          type: "checkbox",
          checked: checked.has(item.id),
          onchange: () => {
            if (box.checked) checked.add(item.id); else checked.delete(item.id);
            saveChecked(checked);
            countEl.textContent = `${items.filter((i) => checked.has(i.id)).length}/${items.length} packed`;
          },
        });
        return h("label", { class: "bot-check-item" }, box, h("span", {}, item.label));
      }));
    return list;
  }

  function renderHotlines(list) {
    return h("div", { class: "bot-hotlines" }, list.map((hl) =>
      h("a", { class: "bot-hotline-card", href: `tel:${hl.phone.replace(/[^0-9+]/g, "")}` },
        h("strong", {}, hl.name),
        h("span", {}, hl.phone))));
  }

  function addMsg(role, content, payload = {}) {
    const { actions = [], checklist, hotlines } = Array.isArray(payload) ? { actions: payload } : payload;
    const el = h("div", { class: `bot-msg ${role}` }, role === "user" ? content : richText(content));
    if (Array.isArray(checklist) && checklist.length) el.append(renderChecklist(checklist));
    if (Array.isArray(hotlines) && hotlines.length) el.append(renderHotlines(hotlines));
    if (actions.length) {
      el.append(h("div", { class: "bot-actions" }, actions.map((a) => h("button", { class: "bot-action", type: "button", onclick: () => onAction(a) }, a.label))));
    }
    messages.append(el); messages.scrollTop = messages.scrollHeight;
    return el;
  }

  async function send(text) {
    const msg = (text ?? input.value).trim();
    if (!msg || busy) return;
    input.value = ""; userTalked = true; busy = true;
    addMsg("user", msg);
    const prior = history.slice(-6);
    history.push({ role: "user", text: msg });
    const typing = h("div", { class: "bot-msg assistant typing" }, "BantayBot is thinking…");
    messages.append(typing); messages.scrollTop = messages.scrollHeight;
    try {
      const r = await api.bot(msg, loc?.lat, loc?.lng, prior);
      typing.remove();
      history.push({ role: "assistant", text: r.text });
      addMsg("assistant", r.text, r);
      if (r.suggestions?.length) renderChips(r.suggestions);
    } catch (e) {
      typing.remove();
      addMsg("assistant", `Sorry, I couldn't answer that right now (${e.message}). For emergencies, call **911**.`);
    } finally { busy = false; }
  }

  return {
    fab, popup, open: () => toggle(true),
    /** Called whenever the selected location changes. */
    setLocation(location, greeting) {
      loc = location;
      lastGreeting = greeting ?? null;
      locText.textContent = `${location.name} (${fmtCoord(location.lat)}, ${fmtCoord(location.lng)})`;
      if (popup.hidden && greeting?.alertLevel === "high") badge.hidden = false;
      if (!userTalked && greeting) {
        greetingEl?.remove();
        greetingEl = addMsg("assistant", greeting.text, greeting);
        messages.prepend(greetingEl);
        if (greeting.suggestions?.length) renderChips(greeting.suggestions);
      }
    },
    ask: (q) => { toggle(true); return send(q); },
  };
}
