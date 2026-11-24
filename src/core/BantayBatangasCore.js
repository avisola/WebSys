/**
 * BantayBatangasCore - Unified Headless Application Facade
 * 
 * Orchestrates all domain engines, data repositories, and state models
 * with zero UI or DOM coupling. Can be plugged into any frontend (React, Vue,
 * React Native, Vanilla JS, Flutter) or backend service (Node.js, Express, NestJS).
 */

import { EventEmitter } from "./EventEmitter.js";
import { LocationEngine } from "../engines/LocationEngine.js";
import { HazardAssessmentEngine } from "../engines/HazardAssessmentEngine.js";
import { ShelterRoutingEngine } from "../engines/ShelterRoutingEngine.js";
import { BantayBotEngine } from "../engines/BantayBotEngine.js";
import { LayersEngine } from "../engines/LayersEngine.js";
import { HotlinesEngine } from "../engines/HotlinesEngine.js";
import { WeatherEngine } from "../engines/WeatherEngine.js";

export class BantayBatangasCore extends EventEmitter {
    constructor(config = {}) {
        super();
        this.config = config;

        // Instantiate Engines
        this.locationEngine = new LocationEngine();
        this.hazardEngine = new HazardAssessmentEngine(this.locationEngine);
        this.routingEngine = new ShelterRoutingEngine(this.locationEngine);
        this.weatherEngine = new WeatherEngine();
        this.layersEngine = new LayersEngine();
        this.hotlinesEngine = new HotlinesEngine();
        this.botEngine = new BantayBotEngine({ apiKey: config.geminiApiKey });

        // Core Application State
        this.currentLocation = null;
        this.currentAssessment = null;
        this.currentWeather = null;
        this.currentNearestShelters = [];
        this.activeScreen = "START_PAGE"; // 'START_PAGE' | 'MAP_RESULTS_PAGE' | 'HOTLINES_PAGE'

        // Default initial point (Batangas City Hall proper)
        this.defaultCoordinates = { lat: 13.75584, lng: 121.05695 };
    }

    // ==========================================
    // SCREEN 1: START PAGE (Find Your Hazards)
    // ==========================================

    /**
     * Search location by name or place
     * @param {string} query 
     * @returns {Array<Object>}
     */
    searchLocation(query) {
        return this.locationEngine.searchLocation(query);
    }

    /**
     * Set location by user query or selection and perform initial assessments
     * Navigates to Map and Results page (Screen 2)
     * @param {string} query 
     */
    async setLocationByQuery(query) {
        const matches = this.searchLocation(query);
        if (matches.length === 0) {
            throw new Error(`Location "${query}" could not be found in Batangas City.`);
        }
        const target = matches[0];
        return await this.setLocationByCoordinates(target.lat, target.lng);
    }

    /**
     * Set location directly by coordinates (or GPS current location)
     * @param {number} lat 
     * @param {number} lng 
     */
    async setLocationByCoordinates(lat, lng) {
        if (!this.locationEngine.isInsideCity(lat, lng)) {
            const err = new Error("Selected point is outside Batangas City boundaries.");
            err.code = "OUTSIDE_BOUNDARY";
            this.emit("error", err);
            throw err;
        }

        const resolved = this.locationEngine.resolveLocation(lat, lng);
        this.currentLocation = resolved;

        // Perform multi-hazard assessment
        this.currentAssessment = this.hazardEngine.evaluatePoint(lat, lng);

        // Fetch live weather
        this.currentWeather = await this.weatherEngine.fetchLiveWeather(lat, lng);

        // Find nearest shelters
        this.currentNearestShelters = this.routingEngine.getNearestShelters(lat, lng, 5);

        // Auto transition to Map and Results page
        this.activeScreen = "MAP_RESULTS_PAGE";

        const stateSnapshot = this.getStateSnapshot();
        this.emit("locationChanged", stateSnapshot);
        return stateSnapshot;
    }

    /**
     * One-tap action: "Use my current location"
     * @param {number} lat 
     * @param {number} lng 
     */
    async useCurrentLocation(lat, lng) {
        return await this.setLocationByCoordinates(lat, lng);
    }

    // ==========================================
    // SCREEN 2: MAP & RESULTS PAGE (Main Page)
    // ==========================================

    /**
     * Get current hazard levels and seismic results
     */
    getHazardAssessment() {
        return this.currentAssessment;
    }

    /**
     * Get live weather data
     */
    getWeather() {
        return this.currentWeather;
    }

    /**
     * Get nearest evacuation shelters list
     */
    getNearestShelters() {
        return this.currentNearestShelters;
    }

    // ==========================================
    // SCREEN 3: ROUTE TO A SHELTER
    // ==========================================

    /**
     * Tapping a shelter or clicking "Show route"
     * Automatically calculates path and generates shelter info card
     * @param {string} shelterId 
     */
    selectShelterAndRoute(shelterId) {
        if (!this.currentLocation) {
            throw new Error("Cannot calculate route: Current location is not set.");
        }

        const routeData = this.routingEngine.selectFacilityAndRoute(
            shelterId,
            this.currentLocation.lat,
            this.currentLocation.lng
        );

        this.emit("routeCalculated", routeData);
        return routeData;
    }

    /**
     * Clear route and return to standard map view
     */
    clearRoute() {
        const result = this.routingEngine.clearRoute();
        this.emit("routeCleared", result);
        return result;
    }

    /**
     * Get active route if one is displayed
     */
    getActiveRoute() {
        return this.routingEngine.getActiveRoute();
    }

    // ==========================================
    // SCREEN 4: AI CHAT BOX (BantayBot)
    // ==========================================

    /**
     * Send user message to BantayBot
     * Automatically builds rich context with user location, hazards, weather, and shelters
     * @param {string} messageText 
     */
    async askBot(messageText) {
        const context = {
            location: this.currentLocation,
            hazardAssessment: this.currentAssessment,
            weather: this.currentWeather,
            nearestShelters: this.currentNearestShelters
        };

        const response = await this.botEngine.ask(messageText, context);
        this.emit("botMessage", response);

        // Check if bot generated an executable action card
        if (response.actionCard && response.actionCard.actions) {
            this.emit("botActionAvailable", response.actionCard);
        }

        return response;
    }

    /**
     * Get quick questions for one-tap queries
     */
    getBotQuickQuestions() {
        return this.botEngine.getQuickQuestions();
    }

    /**
     * Get conversation history
     */
    getBotChatHistory() {
        return this.botEngine.getMessageHistory();
    }

    // ==========================================
    // SCREEN 5: LAYERS MENU
    // ==========================================

    getHazardLayers() {
        return this.layersEngine.getHazardLayers();
    }

    getFacilityLayers() {
        return this.layersEngine.getFacilityLayers();
    }

    toggleHazardLayer(layerId, state) {
        const updated = this.layersEngine.toggleHazardLayer(layerId, state);
        this.emit("layersUpdated", this.layersEngine.getFilterSnapshot());
        return updated;
    }

    toggleFacility(facilityId, state) {
        const updated = this.layersEngine.toggleFacilityLayer(facilityId, state);
        this.emit("layersUpdated", this.layersEngine.getFilterSnapshot());
        return updated;
    }

    setBaseMap(style) {
        const updated = this.layersEngine.setBaseMap(style);
        this.emit("basemapChanged", updated);
        return updated;
    }

    resetFilters() {
        const snapshot = this.layersEngine.resetFilters();
        this.emit("filtersReset", snapshot);
        return snapshot;
    }

    // ==========================================
    // SCREEN 6: EMERGENCY HOTLINES (Second Main Page)
    // ==========================================

    getPriorityHotline() {
        return this.hotlinesEngine.getPriorityBanner();
    }

    getHotlineCategories() {
        return this.hotlinesEngine.getCategories();
    }

    getFilteredHotlines(options = {}) {
        if (options.category) {
            this.hotlinesEngine.setCategory(options.category);
        }
        if (options.query !== undefined) {
            this.hotlinesEngine.setSearchQuery(options.query);
        }
        return this.hotlinesEngine.getFilteredHotlines();
    }

    saveHotline(hotlineId) {
        const result = this.hotlinesEngine.saveHotline(hotlineId);
        this.emit("hotlineSaved", result);
        return result;
    }

    removeSavedHotline(hotlineId) {
        const result = this.hotlinesEngine.removeSavedHotline(hotlineId);
        this.emit("hotlineRemoved", result);
        return result;
    }

    getSavedHotlines() {
        return this.hotlinesEngine.getSavedHotlines();
    }

    triggerCall(hotlineId) {
        return this.hotlinesEngine.triggerCall(hotlineId);
    }

    // ==========================================
    // NAVIGATION FLOW
    // ==========================================

    navigateTo(screenName) {
        const validScreens = ["START_PAGE", "MAP_RESULTS_PAGE", "HOTLINES_PAGE"];
        if (!validScreens.includes(screenName)) {
            throw new Error(`Invalid screen name: "${screenName}".`);
        }
        this.activeScreen = screenName;
        this.emit("screenChanged", this.activeScreen);
        return this.activeScreen;
    }

    getActiveScreen() {
        return this.activeScreen;
    }

    /**
     * Get complete unified snapshot of all application state
     */
    getStateSnapshot() {
        return {
            activeScreen: this.activeScreen,
            currentLocation: this.currentLocation,
            hazardAssessment: this.currentAssessment,
            weather: this.currentWeather,
            nearestShelters: this.currentNearestShelters,
            activeRoute: this.routingEngine.getActiveRoute(),
            layerFilters: this.layersEngine.getFilterSnapshot(),
            savedHotlinesCount: this.hotlinesEngine.getSavedHotlines().length
        };
    }
}
