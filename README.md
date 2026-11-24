# BantayBatangas — Core Logic Architecture

> **CS-3101 Project by:** Amber Loveine Dadap, Ivy Emerald Julongbayan, Gian Christian Vitug  
> **System:** BantayBatangas (AI-Integrated Risk Assessment & Disaster Evacuation System for Batangas City)

This repository contains the pure, headless **business logic layer** for BantayBatangas. It is completely decoupled from any UI/DOM framework or mandatory backend, while providing an optional lightweight Node.js API server if backend proxying is needed.

---

## 🏗️ Architecture Overview

The logic is organized into clean, single-responsibility domain engines orchestrated by a central facade:

```
BantayBatangas/
├── src/
│   ├── core/
│   │   ├── BantayBatangasCore.js    # Master headless application facade & state manager
│   │   └── EventEmitter.js          # Zero-dependency observer / pub-sub
│   ├── engines/
│   │   ├── LocationEngine.js        # Geocoding, reverse geocoding & boundary check
│   │   ├── HazardAssessmentEngine.js# Flooding, Landslide, Storm Surge & Seismic tables
│   │   ├── ShelterRoutingEngine.js  # Haversine distance, travel times (walk/drive), routing
│   │   ├── BantayBotEngine.js       # AI Advisory, quick questions, action cards
│   │   ├── LayersEngine.js          # Hazard layers, facilities & basemap state
│   │   ├── HotlinesEngine.js        # Directory, search, categories, favorites & dial actions
│   │   └── WeatherEngine.js         # Live weather & hazard-weather compound risk analysis
│   ├── data/
│   │   ├── barangays.js             # Batangas City 105 barangays & boundary polygon
│   │   ├── faults.js                # PHIVOLCS active faults (Batangas Bay Fault, etc.)
│   │   ├── facilities.js            # Designated shelters, hospitals, fire, police
│   │   ├── hotlines.js              # CDRRMO, BFP, PNP, BatMC, Red Cross, 911
│   │   └── hazardLayers.js          # Hazard layer metadata & color legends
│   └── server/
│       └── apiServer.js             # Optional zero-dependency backend REST server
├── test/
│   ├── verifyLogic.js               # Automated Node.js test script
│   └── test_runner.html             # Browser-based test runner with live snapshot
├── index.js                         # Library entry point
└── package.json
```

---

## 📱 Mapping Logic Directly to Wireframe Screens

| Screen # | Wireframe Screen | Underlying Engine & Logic Method |
|---|---|---|
| **Screen 1** | **Start Page** (Find Your Hazards) | `app.searchLocation(query)`<br>`app.setLocationByCoordinates(lat, lng)`<br>`locationEngine.isInsideCity(lat, lng)` |
| **Screen 2** | **Map & Results Page** (Main Page) | `app.getHazardAssessment()`<br>• Flooding Hazard (`LOW`, `HIGH`, etc.)<br>• Landslide Hazard<br>• Storm Surge Hazard<br>• Seismic Table (Nearest Fault, Ground Rupture, Shaking, Liquefaction, Tsunami)<br>`app.getNearestShelters()` |
| **Screen 3** | **Route to a Shelter** | `app.selectShelterAndRoute(shelterId)`<br>• Calculates distance (km), walking ETA, driving ETA, capacity<br>• Generates route waypoints<br>`app.clearRoute()` |
| **Screen 4** | **AI Chat Box** (BantayBot) | `app.askBot(messageText)`<br>• Injects real-time hazard, weather, and shelter context<br>• Handles Quick Questions ("Where is the nearest shelter?", "Is my area flood-prone?", "What should I do now?")<br>• Dispatches action cards with buttons (`SHOW_ROUTE`, `DETAILS`) |
| **Screen 5** | **Layers Menu** | `app.toggleHazardLayer(id)`<br>`app.toggleFacility(id)`<br>`app.setBaseMap("street" \| "satellite")`<br>`app.resetFilters()` |
| **Screen 6** | **Emergency Hotlines** | `app.getPriorityHotline()` (911 Banner)<br>`app.getFilteredHotlines({ category, query })`<br>`app.saveHotline(id)` / `app.getSavedHotlines()`<br>`app.triggerCall(id)` (`tel:...` payload) |

---

## 🚀 Quick Usage Example

```javascript
import { BantayBatangasCore } from "./src/core/BantayBatangasCore.js";

const app = new BantayBatangasCore();

// 1. User searches location or uses GPS
await app.setLocationByQuery("Alangilan");

// 2. Read calculated hazard results
const assessment = app.getHazardAssessment();
console.log("Flooding Hazard:", assessment.hazardLevels.flooding.level);
console.log("Seismic Fault:", assessment.seismicAssessmentResults.nearestActiveFault);
console.log("Ground Shaking:", assessment.seismicAssessmentResults.groundShaking);

// 3. Find closest evacuation shelters
const shelters = app.getNearestShelters();
console.log(`Top Shelter: ${shelters[0].name} (${shelters[0].distanceFormatted}, ${shelters[0].walkTimeFormatted})`);

// 4. Generate route to the shelter
const route = app.selectShelterAndRoute(shelters[0].id);

// 5. Ask BantayBot
const reply = await app.askBot("Where is the nearest shelter?");
console.log(reply.text);

// 6. Access Hotlines
const hotlines = app.getFilteredHotlines({ category: "DISASTER_DRRM" });
```

---

## 🧪 Testing the Logic

1. **In the Browser (No setup required):**
   - Double-click or open `test/test_runner.html` in any web browser to see the live test suite pass with real-time JSON snapshots.

2. **In Node.js:**
   ```bash
   node test/verifyLogic.js
   ```

3. **Optional Backend Server:**
   ```bash
   node -e "import('./src/server/apiServer.js').then(m => m.createServer({ port: 3000 }).start())"
   ```
