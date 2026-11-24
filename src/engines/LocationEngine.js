/**
 * LocationEngine - Handles geocoding, boundary checking, and spatial containment for Batangas City
 */

import { BARANGAYS_DATABASE, BATANGAS_CITY_BOUNDS, BATANGAS_CITY_BOUNDARY_POLYGON } from "../data/barangays.js";

export class LocationEngine {
    constructor() {
        this.barangays = BARANGAYS_DATABASE;
        this.bounds = BATANGAS_CITY_BOUNDS;
        this.boundaryPolygon = BATANGAS_CITY_BOUNDARY_POLYGON;
    }

    /**
     * Ray-casting point-in-polygon algorithm to check if point is within Batangas City boundary
     * @param {number} lat 
     * @param {number} lng 
     * @returns {boolean}
     */
    isInsideCity(lat, lng) {
        if (lat < this.bounds.minLat || lat > this.bounds.maxLat || 
            lng < this.bounds.minLng || lng > this.bounds.maxLng) {
            return false;
        }

        const poly = this.boundaryPolygon;
        let inside = false;
        for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
            const xi = poly[i][0], yi = poly[i][1];
            const xj = poly[j][0], yj = poly[j][1];

            const intersect = ((yi > lat) !== (yj > lat)) &&
                (lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi);
            if (intersect) inside = !inside;
        }
        return inside;
    }

    /**
     * Search location by text (barangay name, place name, or keyword)
     * @param {string} query 
     * @returns {Array<Object>} matching locations
     */
    searchLocation(query) {
        if (!query || typeof query !== "string") return [];
        const cleanQuery = query.trim().toLowerCase();

        return this.barangays
            .filter(b => {
                const matchName = b.name.toLowerCase().includes(cleanQuery);
                const matchAlt = b.altNames && b.altNames.some(alt => alt.toLowerCase().includes(cleanQuery));
                return matchName || matchAlt;
            })
            .map(b => ({
                id: b.name.toLowerCase().replace(/\s+/g, "_"),
                name: b.name,
                fullAddress: `${b.name}, Batangas City, Batangas, Philippines`,
                lat: b.lat,
                lng: b.lng,
                elevationMeters: b.elevationMeters,
                type: b.type
            }));
    }

    /**
     * Resolve a location from coordinates
     * @param {number} lat 
     * @param {number} lng 
     * @returns {Object} resolved location detail
     */
    resolveLocation(lat, lng) {
        const inside = this.isInsideCity(lat, lng);
        const nearestBarangay = this.findNearestBarangay(lat, lng);

        return {
            lat,
            lng,
            isInsideBatangasCity: inside,
            matchedBarangay: nearestBarangay.name,
            distanceToBarangayCenterKm: nearestBarangay.distanceKm,
            fullAddress: inside 
                ? `${nearestBarangay.name}, Batangas City, Batangas, Philippines`
                : `Coordinates (${lat.toFixed(4)}, ${lng.toFixed(4)}) - Outside Batangas City`,
            referenceData: nearestBarangay.barangayData
        };
    }

    /**
     * Calculates distance between two coordinates in kilometers using Haversine formula
     */
    calculateHaversineDistanceKm(lat1, lon1, lat2, lon2) {
        const R = 6371; // Earth radius in km
        const dLat = (lat2 - lat1) * (Math.PI / 180);
        const dLon = (lon2 - lon1) * (Math.PI / 180);
        const a = 
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * 
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }

    /**
     * Find nearest barangay record from coordinate
     */
    findNearestBarangay(lat, lng) {
        let nearest = null;
        let minDistance = Infinity;

        for (const b of this.barangays) {
            const dist = this.calculateHaversineDistanceKm(lat, lng, b.lat, b.lng);
            if (dist < minDistance) {
                minDistance = dist;
                nearest = b;
            }
        }

        return {
            name: nearest ? nearest.name : "Batangas City",
            distanceKm: parseFloat(minDistance.toFixed(2)),
            barangayData: nearest
        };
    }
}
