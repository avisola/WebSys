/** Tiny DOM helpers. Everything user/server-supplied goes through textContent — never innerHTML. */

export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v == null || v === false) continue;
    if (k === "class") el.className = v;
    else if (k === "style" && typeof v === "object") Object.assign(el.style, v);
    else if (k === "dataset") Object.assign(el.dataset, v);
    else if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === "value" || k === "checked" || k === "disabled") el[k] = v;
    else el.setAttribute(k, v === true ? "" : String(v));
  }
  append(el, children);
  return el;
}

export function append(el, children) {
  for (const c of children.flat(Infinity)) {
    if (c == null || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return el;
}

export function clear(el) { el.replaceChildren(); return el; }

/** Render the tiny markdown subset the bot uses: **bold**, "1." lists, "- " bullets, paragraphs. */
export function richText(text) {
  const frag = document.createDocumentFragment();
  const inline = (s) => s.split(/(\*\*[^*]+\*\*)/).filter(Boolean).map((p) => (p.startsWith("**") && p.endsWith("**") ? h("strong", {}, p.slice(2, -2)) : p));
  let list = null, listType = null;
  for (const line of String(text).split("\n")) {
    const ol = line.match(/^\s*\d+\.\s+(.*)/), ul = line.match(/^\s*[-•]\s+(.*)/);
    if (ol || ul) {
      const type = ol ? "ol" : "ul";
      if (!list || listType !== type) { list = h(type); listType = type; frag.append(list); }
      list.append(h("li", {}, inline((ol ?? ul)[1])));
    } else {
      list = null;
      if (line.trim()) frag.append(h("p", {}, inline(line)));
    }
  }
  return frag;
}

export const fmtCoord = (n, d = 4) => Number(n).toFixed(d);
