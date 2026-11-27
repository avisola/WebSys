import { severityRank } from "./HazardAssessmentEngine.js";

const WMO = {
  0: ["☀️", "Clear sky"], 1: ["🌤️", "Mainly clear"], 2: ["⛅", "Partly cloudy"], 3: ["☁️", "Overcast"],
  45: ["🌫️", "Fog"], 48: ["🌫️", "Rime fog"],
  51: ["🌦️", "Light drizzle"], 53: ["🌦️", "Drizzle"], 55: ["🌧️", "Dense drizzle"],
  61: ["🌧️", "Slight rain"], 63: ["🌧️", "Moderate rain"], 65: ["⛈️", "Heavy rain"],
  80: ["🌦️", "Rain showers"], 81: ["🌧️", "Heavy showers"], 82: ["⛈️", "Violent showers"],
  95: ["⛈️", "Thunderstorm"], 96: ["⛈️", "Thunderstorm with hail"], 99: ["⛈️", "Severe thunderstorm"],
};
export const describeWeatherCode = (code) => WMO[code] ? { icon: WMO[code][0], desc: WMO[code][1] } : { icon: "🌤️", desc: "Fair" };

/** PAGASA-style hourly rainfall bands (mm/h). */
export const RAIN_BANDS = [
  { min: 30, level: "red", label: "Torrential rain (red band)" },
  { min: 15, level: "orange", label: "Intense rain (orange band)" },
  { min: 7.5, level: "yellow", label: "Heavy rain (yellow band)" },
];

/** Live weather (Open-Meteo) and rain × hazard compound-risk analysis. */
export class WeatherEngine {
  /** @param {{fetchImpl?: typeof fetch, timeoutMs?: number}} opts */
  constructor({ fetchImpl = globalThis.fetch, timeoutMs = 4000 } = {}) {
    this.fetch = fetchImpl;
    this.timeoutMs = timeoutMs;
  }

  async getWeather(lat, lng) {
    if (!this.fetch) throw new Error("No fetch implementation available");
    const url = "https://api.open-meteo.com/v1/forecast?" + new URLSearchParams({
      latitude: lat.toFixed(4), longitude: lng.toFixed(4),
      current: "temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m",
      daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum",
      timezone: "Asia/Manila", forecast_days: "4",
    });
    const res = await this.fetch(url, { signal: AbortSignal.timeout(this.timeoutMs) });
    if (!res.ok) throw new Error(`Weather service responded ${res.status}`);
    return this.normalize(await res.json());
  }

  normalize(raw) {
    const c = raw.current, d = raw.daily;
    const now = describeWeatherCode(c.weather_code);
    const forecast = (d?.time ?? []).slice(1, 4).map((date, i) => {
      const w = describeWeatherCode(d.weather_code[i + 1]);
      const day = new Date(`${date}T00:00:00+08:00`).toLocaleDateString("en-US", { weekday: "short", timeZone: "Asia/Manila" });
      return { date, day, icon: w.icon, desc: w.desc, maxC: Math.round(d.temperature_2m_max[i + 1]), minC: Math.round(d.temperature_2m_min[i + 1]), rainMm: d.precipitation_sum?.[i + 1] ?? 0 };
    });
    return {
      icon: now.icon, desc: now.desc, code: c.weather_code,
      tempC: Number(c.temperature_2m.toFixed(1)),
      rainMm: Number((c.precipitation ?? 0).toFixed(1)),
      windKph: Number(c.wind_speed_10m.toFixed(1)),
      humidity: c.relative_humidity_2m,
      forecast,
      fetchedAt: new Date().toISOString(),
    };
  }

  rainBand(rainMm) {
    return RAIN_BANDS.find((b) => rainMm >= b.min) ?? null;
  }

  /**
   * Cross-reference current rainfall with flood / landslide susceptibility.
   * @returns {{level:'none'|'watch'|'warning', messages:string[]}}
   */
  analyzeCompoundRisk(weather, assessment) {
    if (!weather || !assessment) return { level: "none", messages: [] };
    const band = this.rainBand(weather.rainMm);
    if (!band) return { level: "none", messages: [] };
    const { flooding, landslide } = assessment.hazardLevels;
    const messages = [`${band.label}: ${weather.rainMm} mm in the last hour.`];
    let level = "watch";
    if (severityRank(flooding.severity) >= 2) { messages.push(`Flood susceptibility here is ${flooding.level}. Be ready to move to higher ground.`); level = "warning"; }
    if (severityRank(landslide.severity) >= 2) { messages.push(`Rain-induced landslide susceptibility here is ${landslide.level}. Avoid slopes and riverbanks.`); level = "warning"; }
    return { level, messages };
  }
}
