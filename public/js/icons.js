import { h } from "./dom.js";

/** Static, trusted SVG markup (stroke icons use currentColor). */
const S = (inner, vb = "0 0 24 24") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="100%" height="100%" aria-hidden="true" focusable="false">${inner}</svg>`;
const stroke = (d) => S(`<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</g>`);

export const ICONS = {
  pin: S('<path fill="currentColor" d="M12 2C8.1 2 5 5.1 5 9c0 5.2 7 13 7 13s7-7.8 7-13c0-3.9-3.1-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.500a2.5 2.5 0 0 1 0 5z"/>'),
  pinBlue: S('<path fill="#3b6fe0" stroke="#fff" stroke-width="1.5" d="M12 1.500C8 1.500 4.800 4.700 4.800 8.700c0 5.400 7.200 13.800 7.200 13.800s7.200-8.400 7.200-13.800c0-4-3.200-7.200-7.200-7.200z"/><circle cx="12" cy="8.700" r="2.800" fill="#fff"/>', "0 0 24 24"),
  search: stroke('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.500-3.500"/>'),
  phone: S('<path fill="currentColor" d="M6.600 10.800a15.100 15.100 0 0 0 6.600 6.600l2.200-2.200a1 1 0 0 1 1-.25c1.100.37 2.300.57 3.600.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.600 21 3 13.400 3 4a1 1 0 0 1 1-1h3.500a1 1 0 0 1 1 1c0 1.300.2 2.500.57 3.600a1 1 0 0 1-.25 1z"/>'),
  menu: stroke('<path d="M4 6h16M4 12h16M4 18h16"/>'),
  plus: stroke('<path d="M12 5v14M5 12h14"/>'),
  minus: stroke('<path d="M5 12h14"/>'),
  compass: stroke('<circle cx="12" cy="12" r="9"/><path d="m15.500 8.500-2 5-5 2 2-5z" fill="currentColor"/>'),
  locate: stroke('<circle cx="12" cy="12" r="3.500"/><circle cx="12" cy="12" r="8"/><path d="M12 1v3M12 20v3M1 12h3M20 12h3"/>'),
  layers: stroke('<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>'),
  chevUp: stroke('<path d="m6 15 6-6 6 6"/>'),
  chevDown: stroke('<path d="m6 9 6 6 6-6"/>'),
  close: stroke('<path d="M6 6l12 12M18 6 6 18"/>'),
  refresh: stroke('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>'),
  send: S('<path fill="currentColor" d="M3.400 20.400 21 12 3.400 3.600l-.01 6.500L15 12 3.390 13.900z"/>'),
  external: stroke('<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'),
  car: stroke('<path d="M5 16V11l1.800-4.500A2 2 0 0 1 8.700 5h6.600a2 2 0 0 1 1.900 1.500L19 11v5M3 16h18v3H3z"/><circle cx="7.500" cy="16" r=".5"/><circle cx="16.500" cy="16" r=".5"/>'),
  walk: stroke('<circle cx="13" cy="4.500" r="1.800"/><path d="m9 21 2.500-6-2-3 1.500-4 3 2 2.500 1M11.500 15l3 2v4"/>'),
  // hazard card icons
  flood: S('<g fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12 12 5l8 7"/><path d="M6 11v4M18 11v4"/><path d="M2 17c1.500 0 1.500-1.200 3-1.200s1.500 1.200 3 1.200 1.500-1.200 3-1.200 1.500 1.200 3 1.200 1.500-1.200 3-1.200 1.500 1.200 3 1.200M2 21c1.500 0 1.500-1.200 3-1.200s1.500 1.200 3 1.200 1.500-1.200 3-1.200 1.500 1.200 3 1.200 1.500-1.200 3-1.200 1.500 1.200 3 1.200"/></g>'),
  landslide: S('<g fill="currentColor"><path d="M2 20c0-4 4-9 9-9 2.500 0 3.500 1.500 6 1.500 2 0 4 1 5 3.500v4z"/><circle cx="16" cy="6" r="2"/><circle cx="11.500" cy="5" r="1.300"/><circle cx="19.500" cy="9" r="1.200"/></g>'),
  surge: S('<g fill="currentColor"><path d="M2 18c3 0 3-2 6-2s3 2 6 2 3-2 6-2v4H2z"/><path d="M3 14c0-5 4-9 9-9 3 0 5.500 1.500 7 3.500-2-.5-4 .5-4.500 2.500-.8 2.800-3 4-5.500 3.500-2.500-.5-3.500-1.500-6-.5z"/></g>'),
  shelter: S('<path fill="currentColor" d="M12 3 2.500 11H5v9h5v-6h4v6h5v-9h2.500z"/>'),
  hospital: S('<path fill="currentColor" d="M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7z"/>'),
  weather: stroke('<path d="M7 18a4 4 0 0 1-.5-7.900A5.500 5.500 0 0 1 17 8.500 4.800 4.800 0 0 1 17.500 18z"/>'),
};

export function icon(name, { size = 18, class: cls = "" } = {}) {
  const el = h("span", { class: `icon ${cls}`.trim(), style: { width: `${size}px`, height: `${size}px` } });
  el.innerHTML = ICONS[name]; // static markup defined above — no external input
  return el;
}

/** The round robot face used for BantayBot. */
export function botAvatar(size = 30) {
  const el = h("span", { class: "bot-avatar", style: { width: `${size}px`, height: `${size}px` } });
  el.innerHTML = S('<circle cx="12" cy="12" r="11" fill="#5ab10f"/><circle cx="12" cy="12" r="9.200" fill="#8be02e"/><ellipse cx="8.500" cy="11.500" rx="2.500" ry="3" fill="#0d2a00"/><ellipse cx="15.500" cy="11.500" rx="2.500" ry="3" fill="#0d2a00"/><circle cx="9.200" cy="10.500" r=".9" fill="#fff"/><circle cx="16.200" cy="10.500" r=".9" fill="#fff"/>');
  return el;
}
