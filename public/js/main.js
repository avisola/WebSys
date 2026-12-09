import { clear } from "./dom.js";
import { mountLanding } from "./pages/landing.js";
import { mountDashboard } from "./pages/dashboard.js";
import { mountHotlines } from "./pages/hotlines.js";

const app = document.getElementById("app");
let cleanup = null, token = 0;

async function route() {
  const my = ++token;
  cleanup?.(); cleanup = null;
  clear(app);
  const [path, query = ""] = (location.hash.replace(/^#/, "") || "/").split("?");
  const params = new URLSearchParams(query);
  document.body.dataset.page = path === "/map" ? "map" : path === "/hotlines" ? "hotlines" : "landing";

  let c;
  if (path === "/map") { document.title = "Hazard map — BantayBatangas"; c = await mountDashboard(app, params); }
  else if (path === "/hotlines") { document.title = "Emergency Hotlines — BantayBatangas"; c = mountHotlines(app); }
  else { document.title = "BantayBatangas — Find your hazards"; c = mountLanding(app); }
  if (my !== token) c?.(); else cleanup = c;
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", route);
route();
