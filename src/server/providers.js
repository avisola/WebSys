import { SPEEDS_KMH } from "../engines/ShelterRoutingEngine.js";

/**
 * Live road routing via OSRM (public demo server by default — fine for a prototype, but for real
 * traffic run your own instance and set OSRM_URL). The demo server only has a car profile, so for
 * "walking" we reuse the road geometry and compute the walking time from distance ourselves.
 */
export function createOsrmRouteProvider({ fetchImpl = globalThis.fetch, baseUrl = "https://router.project-osrm.org", timeoutMs = 3500 } = {}) {
  return async (from, to, mode) => {
    const url = `${baseUrl}/route/v1/driving/${from.lng},${from.lat};${to.lng},${to.lat}?overview=full&geometries=geojson`;
    const res = await fetchImpl(url, { signal: AbortSignal.timeout(timeoutMs) });
    if (!res.ok) return null;
    const data = await res.json();
    const r = data.routes?.[0];
    if (!r) return null;
    const distanceKm = r.distance / 1000;
    return {
      coordinates: r.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
      distanceKm,
      durationMin: (distanceKm / SPEEDS_KMH[mode]) * 60,
    };
  };
}

/**
 * Google Gemini as an optional language layer for BantayBot.
 * The API key is read from the environment on the SERVER and sent in a header — it never reaches the browser.
 */
export function createGeminiProvider({ apiKey, model = "gemini-2.0-flash", fetchImpl = globalThis.fetch, timeoutMs = 8000 }) {
  if (!apiKey) return null;
  return {
    async generate(prompt) {
      const res = await fetchImpl(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { maxOutputTokens: 400, temperature: 0.3 } }),
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (!res.ok) throw new Error(`LLM responded ${res.status}`);
      const data = await res.json();
      return data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
    },
  };
}
