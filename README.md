# BantayBatangas

> **CS-3101 Project by:** Amber Loveine Dadap, Ivy Emerald Julongbayan, Gian Christian Vitug
> AI-integrated hazard risk assessment & evacuation-shelter finder for Batangas City.

Three clean layers, zero runtime dependencies (Node 18+ only):

```
public/            UI            Landing · Map & Results · Route · BantayBot · Layers · Hotlines (vanilla JS + Leaflet)
src/server/        BACKEND       REST API + static server (node:http), raster reader, boundary cache, routing/LLM providers
src/core, engines/ LOGIC         Headless domain engines + facade. No DOM, no HTTP, all I/O injected
src/data, data/    DATA          Barangays, shelters, hotlines, fault trace, PPDO hazard rasters
```

The UI never contains rules or data — it only calls the API. The logic layer is usable on its own (`import { BantayBatangasCore } from "./index.js"`).

## Run

```bash
npm start            # → http://127.0.0.1:3000      (or on Windows: ./run.ps1)
npm test             # 23 logic tests + 22 API tests
npm run build:layers # regenerate public/assets/layers/* from data/rasters/* (only if you change the rasters)
```

Optional environment variables (see `.env.example`): `PORT`, `HOST`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `OSRM_URL`.

## Screens → logic → API

| Screen | UI | Logic (`BantayBatangasCore`) | API |
|---|---|---|---|
| 1 Start page | `pages/landing.js` | `searchLocation`, `setLocationByQuery`, `isInsideCity` | `GET /api/search`, `GET /api/assess` |
| 2 Map & Results | `pages/dashboard.js`, `components/sidebar.js` | `analyze` / `getHazardAssessment`, `getNearestShelters` | `GET /api/assess`, `GET /api/weather` |
| 3 Route to a shelter | sidebar route card + map polyline | `selectShelterAndRoute`, `clearRoute` | `GET /api/route` |
| 4 BantayBot | `components/bot.js` | `askBot` (rules first, optional LLM) | `POST /api/bot` |
| 5 Layers menu | layers panel, basemap popover, legend | `toggleHazardLayer`, `toggleFacility`, `setBaseMap`, `resetFilters` | `GET /api/config` |
| 6 Emergency Hotlines | `pages/hotlines.js` | `getPriorityHotline`, `getFilteredHotlines`, `triggerCall`, `saveHotline` | `GET /api/hotlines` |

### API

| Endpoint | Notes |
|---|---|
| `GET /api/assess?lat&lng[&label]` | Location label, hazard levels, 6-row seismic table, 3 nearest shelters, bot greeting. `422 OUTSIDE_CITY`, `400` on bad input |
| `GET /api/search?q=` | Barangay / facility / `lat, lng` autocomplete (accent & "Sta./Sto." tolerant) |
| `GET /api/route?lat&lng&shelterId&mode=driving\|walking` | Live OSRM route; falls back to an *approximate* estimate and says so (`approximate: true`) |
| `GET /api/weather?lat&lng` | Open-Meteo + rain × hazard compound-risk; cached 5 min; `weather: null` if unreachable |
| `GET /api/hotlines?category&q` | Pinned priority lines + filtered list |
| `POST /api/bot` `{message, lat, lng}` | Grounded answer; the server rebuilds context itself, it never trusts client-sent hazard data. 20 req/min/IP |
| `GET /api/config` · `GET /api/boundary` · `GET /api/health` | Layer metadata, cached official city boundary, status |

## How hazard values are produced

`data/rasters/*.png` are the nine PPDO hazard maps. For a point, the server reads that pixel, matches its colour to the nearest legend class and reports it. Nothing is guessed:

- transparent pixel → *not mapped here* ("Little to None" / "Safe")
- layer failed to load → **"Temporarily Unavailable"** (never a made-up default)

`public/assets/layers/*.png` are display copies recoloured to the Low / Medium / High legend by `scripts/build-layers.js`; the originals stay the source of truth.

## Known limitations (please read)

- **Hazard maps are regional (1:300,000–1:500,000).** Each pixel is roughly 80 m wide. Good for neighbourhood awareness, not for lot-level decisions.
- **Fault trace is a 3-point approximation** carried over from the prototype (`src/data/faults.js`). Replace it with PHIVOLCS FaultFinder geometry before relying on "Nearest Active Fault" or "Ground Rupture".
- **93 barangays are listed; Batangas City has 105.** Search and the nearest-barangay label only know the 93.
- **Nearest shelters are straight-line**, not road distance, until you open a route.
- **The public OSRM demo server** is for light use; for real traffic run your own and set `OSRM_URL`. Its walking times are computed from distance (the demo only routes cars).
- **Basemap tiles** (OpenStreetMap / Esri) have their own usage terms; check them before public deployment. The default OpenStreetMap tiles do not require an API key.
- The city boundary is fetched from ArcGIS and cached in `data/cache/`. If it can't be reached the app uses a coarse bounding box (outside-city rejection is then approximate).
- Informational tool only — not an official warning system.

## Security notes

- Secrets live in the **server environment only**; the browser never sees an API key.
- Strict CSP, `nosniff`, no CORS, path-traversal-safe static server, request-body limit, per-IP rate limiting, all DOM output via `textContent`.
- `data/` (raw rasters, cache) is not web-accessible; only `public/` is served.
