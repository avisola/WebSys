import { h, clear, richText, fmtCoord } from "../dom.js";
import { icon, botAvatar } from "../icons.js";
import { api } from "../api.js";

/** Screen 4 — BantayBot floating pill + chat popup. */
export function createBot({ quickQuestions, onAction }) {
  let loc = null, greetingEl = null, userTalked = false, busy = false;

  const messages = h("div", { class: "bot-messages", "aria-live": "polite" });
  const locText = h("span", { class: "bot-loc-text" }, "Choose a location on the map");
  const input = h("input", { class: "bot-input", type: "text", placeholder: "Ask me anything", maxlength: "500", "aria-label": "Message BantayBot",
    onkeydown: (e) => { if (e.key === "Enter") send(); } });
  const chips = h("div", { class: "bot-chips" }, quickQuestions.map((q) => h("button", { class: "bot-chip", type: "button", onclick: () => send(q) }, q)));

  const popup = h("section", { class: "bot-popup", hidden: true, "aria-label": "BantayBot chat" },
    h("header", { class: "bot-head" },
      botAvatar(30),
      h("div", { class: "bot-head-text" }, h("strong", {}, "BantayBot"), h("span", {}, "Batangas City AI Disaster Bot")),
      h("button", { class: "bot-collapse", type: "button", "aria-label": "Minimize chat", onclick: () => toggle(false) }, icon("chevDown", { size: 20 }))),
    h("div", { class: "bot-loc" }, icon("pin", { size: 14 }), h("span", {}, "Location: "), locText),
    messages, chips,
    h("div", { class: "bot-compose" }, input, h("button", { class: "bot-send", type: "button", "aria-label": "Send", onclick: () => send() }, icon("send", { size: 22 }))));

  const fab = h("button", { class: "bot-fab", type: "button", "aria-label": "Open BantayBot chat", "aria-expanded": "false", onclick: () => toggle(true) },
    botAvatar(26),
    h("span", { class: "bot-fab-text" }, h("strong", {}, "BantayBot"), h("span", {}, "Batangas City AI Disaster Bot")),
    icon("chevUp", { size: 18 }));

  function toggle(open) {
    popup.hidden = !open; fab.hidden = open;
    fab.setAttribute("aria-expanded", String(open));
    if (open) { input.focus(); messages.scrollTop = messages.scrollHeight; }
  }

  function addMsg(role, content, actions = []) {
    const el = h("div", { class: `bot-msg ${role}` }, role === "user" ? content : richText(content));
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
    const typing = h("div", { class: "bot-msg assistant typing" }, "BantayBot is thinking…");
    messages.append(typing); messages.scrollTop = messages.scrollHeight;
    try {
      const r = await api.bot(msg, loc?.lat, loc?.lng);
      typing.remove(); addMsg("assistant", r.text, r.actions ?? []);
    } catch (e) {
      typing.remove(); addMsg("assistant", `Sorry, I couldn't answer that right now (${e.message}). For emergencies, call **911**.`);
    } finally { busy = false; }
  }

  return {
    fab, popup, open: () => toggle(true),
    /** Called whenever the selected location changes. */
    setLocation(location, greeting) {
      loc = location;
      locText.textContent = `${location.name} (${fmtCoord(location.lat)}, ${fmtCoord(location.lng)})`;
      if (!userTalked && greeting) {
        greetingEl?.remove();
        greetingEl = addMsg("assistant", greeting.text, greeting.actions);
        messages.prepend(greetingEl);
      }
    },
    ask: (q) => { toggle(true); return send(q); },
  };
}
