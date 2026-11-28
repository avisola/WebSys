/** Thin client for the BantayBatangas REST API. */

export class ApiError extends Error {
  constructor(message, { status = 0, code = "NETWORK" } = {}) { super(message); this.status = status; this.code = code; }
}

async function request(path, { method = "GET", body, signal, timeoutMs = 12000 } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  signal?.addEventListener("abort", () => ctrl.abort(), { once: true });
  try {
    const res = await fetch(path, {
      method, signal: ctrl.signal,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    let data = null;
    try { data = await res.json(); } catch { /* non-JSON */ }
    if (!res.ok) throw new ApiError(data?.error ?? `Request failed (${res.status})`, { status: res.status, code: data?.code ?? "HTTP" });
    return data;
  } catch (e) {
    if (e instanceof ApiError) throw e;
    if (e.name === "AbortError") throw new ApiError("The request timed out.", { code: "TIMEOUT" });
    throw new ApiError("Can't reach the BantayBatangas server.", { code: "NETWORK" });
  } finally {
    clearTimeout(timer);
  }
}

const qs = (o) => new URLSearchParams(Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== "")).toString();

let configPromise = null;
export const api = {
  config: () => (configPromise ??= request("/api/config").catch((e) => { configPromise = null; throw e; })),
  search: (q, signal) => request(`/api/search?${qs({ q, limit: 6 })}`, { signal }),
  assess: (lat, lng, label) => request(`/api/assess?${qs({ lat, lng, label })}`),
  route: (lat, lng, shelterId, mode) => request(`/api/route?${qs({ lat, lng, shelterId, mode })}`),
  weather: (lat, lng) => request(`/api/weather?${qs({ lat, lng })}`),
  hotlines: (category, q) => request(`/api/hotlines?${qs({ category, q })}`),
  bot: (message, lat, lng, history = []) => request("/api/bot", { method: "POST", body: { message, lat, lng, history }, timeoutMs: 20000 }),
  boundary: () => request("/api/boundary"),
};
