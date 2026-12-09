/**
 * BantayBatangas Core Domain Logic Library
 * 
 * Clean, headless, zero-UI business logic layer for BantayBatangas:
 * AI-Integrated Disaster Risk Assessment and Evacuation System.
 */

// Core App Orchestrator & Events
export { BantayBatangasCore } from "./src/core/BantayBatangasCore.js";
export { EventEmitter } from "./src/core/EventEmitter.js";

// Specialized Engines
export { LocationEngine } from "./src/engines/LocationEngine.js";
export { HazardAssessmentEngine } from "./src/engines/HazardAssessmentEngine.js";
export { ShelterRoutingEngine } from "./src/engines/ShelterRoutingEngine.js";
export { BantayBotEngine } from "./src/engines/BantayBotEngine.js";
export { LayersEngine } from "./src/engines/LayersEngine.js";
export { HotlinesEngine } from "./src/engines/HotlinesEngine.js";
export { WeatherEngine } from "./src/engines/WeatherEngine.js";

// Static Domain Datasets
export { BARANGAYS_DATABASE, BATANGAS_CITY_BOUNDS, BATANGAS_CITY_BOUNDARY_POLYGON } from "./src/data/barangays.js";
export { ACTIVE_FAULTS } from "./src/data/faults.js";
export { FACILITIES } from "./src/data/facilities.js";
export { EMERGENCY_HOTLINES, HOTLINE_CATEGORIES } from "./src/data/hotlines.js";
export { HAZARD_LAYERS_CONFIG, FACILITY_LAYERS_CONFIG, BASEMAP_STYLES } from "./src/data/hazardLayers.js";

// Optional Backend Server
export { createServer } from "./src/server/apiServer.js";
