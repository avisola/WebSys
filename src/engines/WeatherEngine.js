/**
 * WeatherEngine - Live weather fetching, forecasting, and hazard-weather risk correlation
 */

export class WeatherEngine {
    constructor() {
        this.wmoDescriptions = {
            0: "Clear sky", 1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast",
            45: "Foggy", 48: "Icy fog", 51: "Light drizzle", 53: "Drizzle", 55: "Heavy drizzle",
            61: "Light rain", 63: "Rain", 65: "Heavy rain", 71: "Light snow", 73: "Snow",
            75: "Heavy snow", 80: "Light showers", 81: "Showers", 82: "Heavy showers",
            95: "Thunderstorm", 96: "Thunderstorm with slight hail", 99: "Heavy thunderstorm"
        };

        this.wmoIcons = {
            0: "☀️", 1: "🌤️", 2: "⛅", 3: "☁️",
            45: "🌫️", 48: "🌫️", 51: "🌦️", 53: "🌧️", 55: "🌧️",
            61: "🌧️", 63: "🌧️", 65: "🌧️", 80: "🌦️", 81: "🌧️",
            82: "⛈️", 95: "⛈️", 96: "⛈️", 99: "⛈️"
        };
    }

    /**
     * Fetch live weather from Open-Meteo API (or fallback if offline/mock)
     * @param {number} lat 
     * @param {number} lng 
     * @returns {Promise<Object>}
     */
    async fetchLiveWeather(lat, lng) {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(4)}&longitude=${lng.toFixed(4)}&current=temperature_2m,relativehumidity_2m,precipitation,weathercode,windspeed_10m,visibility&daily=weathercode,temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=Asia%2FManila&forecast_days=4`;

        try {
            if (typeof fetch === "undefined") {
                return this.getMockWeather(lat, lng);
            }
            const res = await fetch(url);
            if (!res.ok) throw new Error(`Weather API error: ${res.status}`);
            const data = await res.json();
            return this.parseWeatherData(data);
        } catch (err) {
            // Graceful fallback to realistic Batangas tropical weather
            return this.getMockWeather(lat, lng);
        }
    }

    /**
     * Parse raw Open-Meteo API response into clean UI-ready structure
     */
    parseWeatherData(data) {
        const current = data.current || {};
        const daily = data.daily || {};
        const code = current.weathercode || 0;

        const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
        const forecast = [];

        if (daily.time && Array.isArray(daily.time)) {
            for (let i = 1; i <= Math.min(3, daily.time.length - 1); i++) {
                const dateObj = new Date(daily.time[i] + "T00:00:00+08:00");
                const dayCode = daily.weathercode?.[i] || 0;
                forecast.push({
                    dayName: days[dateObj.getDay()],
                    date: daily.time[i],
                    icon: this.wmoIcons[dayCode] || "🌤️",
                    condition: this.wmoDescriptions[dayCode] || "Partly cloudy",
                    tempMax: Math.round(daily.temperature_2m_max?.[i] || 31),
                    tempMin: Math.round(daily.temperature_2m_min?.[i] || 25),
                    tempFormatted: `${Math.round(daily.temperature_2m_max?.[i] || 31)}° / ${Math.round(daily.temperature_2m_min?.[i] || 25)}°C`,
                    rainSumMm: Math.round(daily.precipitation_sum?.[i] || 0)
                });
            }
        }

        return {
            current: {
                temperatureC: parseFloat((current.temperature_2m || 29.5).toFixed(1)),
                temperatureFormatted: `${(current.temperature_2m || 29.5).toFixed(1)}°C`,
                condition: this.wmoDescriptions[code] || "Partly cloudy",
                icon: this.wmoIcons[code] || "🌤️",
                rainMm: parseFloat((current.precipitation || 0).toFixed(1)),
                windSpeedKmh: parseFloat((current.windspeed_10m || 12).toFixed(1)),
                humidityPercent: current.relativehumidity_2m || 75,
                visibilityKm: current.visibility ? parseFloat((current.visibility / 1000).toFixed(1)) : 10.0
            },
            forecast,
            rawCode: code
        };
    }

    /**
     * Correlate weather with physical hazards to detect compound risks
     */
    evaluateWeatherImpact(weatherData, hazardAssessment) {
        const rain = weatherData?.current?.rainMm || 0;
        const wind = weatherData?.current?.windSpeedKmh || 0;
        const floodLevel = hazardAssessment?.hazardLevels?.flooding?.level;
        const landslideLevel = hazardAssessment?.hazardLevels?.landslide?.level;

        const alerts = [];

        if (rain > 15 && (floodLevel === "HIGH" || floodLevel === "VERY HIGH")) {
            alerts.push({
                type: "FLASH_FLOOD_WARNING",
                severity: "HIGH",
                message: "Active intense rainfall combined with high flood susceptibility presents high flash flood danger."
            });
        }

        if (rain > 20 && landslideLevel === "HIGH") {
            alerts.push({
                type: "LANDSLIDE_ALERT",
                severity: "HIGH",
                message: "Saturated soil from continuous precipitation significantly raises landslide risk on slopes."
            });
        }

        if (wind > 45) {
            alerts.push({
                type: "GALE_SURGE_ALERT",
                severity: "MODERATE",
                message: "High wind speeds may produce elevated swells along coastal barangays (Wawa, Cuta, Libjo)."
            });
        }

        return alerts;
    }

    getMockWeather(lat, lng) {
        return {
            current: {
                temperatureC: 30.2,
                temperatureFormatted: "30.2°C",
                condition: "Partly cloudy with brief showers",
                icon: "⛅",
                rainMm: 2.4,
                windSpeedKmh: 14.5,
                humidityPercent: 78,
                visibilityKm: 9.5
            },
            forecast: [
                { dayName: "Tomorrow", date: "2026-11-23", icon: "🌧️", condition: "Scattered Rain", tempMax: 31, tempMin: 25, tempFormatted: "31° / 25°C", rainSumMm: 12 },
                { dayName: "Tue", date: "2026-11-24", icon: "⛈️", condition: "Thunderstorms", tempMax: 29, tempMin: 24, tempFormatted: "29° / 24°C", rainSumMm: 25 },
                { dayName: "Wed", date: "2026-11-25", icon: "🌤️", condition: "Partly Cloudy", tempMax: 32, tempMin: 25, tempFormatted: "32° / 25°C", rainSumMm: 4 }
            ],
            rawCode: 2
        };
    }
}
