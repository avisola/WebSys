/**
 * LayersEngine - Controls the state of map hazard layers, facility marker toggles,
 * basemap styles, and opacity matching Screen 5 (Layers Menu).
 */

import { HAZARD_LAYERS_CONFIG, FACILITY_LAYERS_CONFIG, BASEMAP_STYLES } from "../data/hazardLayers.js";

export class LayersEngine {
    constructor() {
        this.hazardLayers = JSON.parse(JSON.stringify(HAZARD_LAYERS_CONFIG));
        this.facilityLayers = JSON.parse(JSON.stringify(FACILITY_LAYERS_CONFIG));
        this.baseMap = BASEMAP_STYLES.STREET;
        this.layerOpacity = 0.70; // 70% default
        this.isMenuOpen = false;
    }

    /**
     * Get list of all hazard layers and their enabled state
     */
    getHazardLayers() {
        return this.hazardLayers;
    }

    /**
     * Get list of facility layers and their enabled state
     */
    getFacilityLayers() {
        return this.facilityLayers;
    }

    /**
     * Toggle a specific hazard layer on or off
     * @param {string} layerId 
     * @param {boolean} [forceState]
     */
    toggleHazardLayer(layerId, forceState) {
        const layer = this.hazardLayers.find(l => l.id === layerId);
        if (!layer) throw new Error(`Hazard layer "${layerId}" not found.`);
        layer.enabled = forceState !== undefined ? forceState : !layer.enabled;
        return layer;
    }

    /**
     * Toggle a facility category on or off
     * @param {string} facilityId 
     * @param {boolean} [forceState]
     */
    toggleFacilityLayer(facilityId, forceState) {
        const fac = this.facilityLayers.find(f => f.id === facilityId);
        if (!fac) throw new Error(`Facility category "${facilityId}" not found.`);
        fac.enabled = forceState !== undefined ? forceState : !fac.enabled;
        return fac;
    }

    /**
     * Switch base map style (street or satellite)
     * @param {string} style 
     */
    setBaseMap(style) {
        if (!Object.values(BASEMAP_STYLES).includes(style)) {
            throw new Error(`Invalid basemap style: ${style}. Choose "street" or "satellite".`);
        }
        this.baseMap = style;
        return this.baseMap;
    }

    getBaseMap() {
        return this.baseMap;
    }

    /**
     * Set hazard layer opacity (between 0.20 and 1.0)
     * @param {number} opacity 
     */
    setLayerOpacity(opacity) {
        const clamped = Math.min(1.0, Math.max(0.20, opacity));
        this.layerOpacity = clamped;
        return this.layerOpacity;
    }

    getLayerOpacity() {
        return this.layerOpacity;
    }

    /**
     * Reset all layers, facilities, and basemap to default state (Screen 5: "Reset Filters")
     */
    resetFilters() {
        this.hazardLayers = JSON.parse(JSON.stringify(HAZARD_LAYERS_CONFIG));
        this.facilityLayers = JSON.parse(JSON.stringify(FACILITY_LAYERS_CONFIG));
        this.baseMap = BASEMAP_STYLES.STREET;
        this.layerOpacity = 0.70;
        return this.getFilterSnapshot();
    }

    /**
     * Returns full snapshot of active filters
     */
    getFilterSnapshot() {
        return {
            activeHazardLayers: this.hazardLayers.filter(l => l.enabled).map(l => l.id),
            activeFacilityLayers: this.facilityLayers.filter(f => f.enabled).map(f => f.id),
            baseMap: this.baseMap,
            layerOpacity: this.layerOpacity
        };
    }

    setMenuOpen(open) {
        this.isMenuOpen = !!open;
        return this.isMenuOpen;
    }

    isMenuVisible() {
        return this.isMenuOpen;
    }
}
