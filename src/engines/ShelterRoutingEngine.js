/**
 * ShelterRoutingEngine - Manages nearest shelters, distance calculations,
 * travel time estimates, and route generation matching Screen 2 and Screen 3.
 */

import { FACILITIES } from "../data/facilities.js";

export class ShelterRoutingEngine {
    constructor(locationEngine) {
        this.locationEngine = locationEngine;
        this.facilities = FACILITIES;
        this.activeRoute = null;
        this.selectedFacility = null;
    }

    /**
     * Get nearest evacuation shelters from given coordinates
     * @param {number} userLat 
     * @param {number} userLng 
     * @param {number} [limit=5]
     * @returns {Array<Object>} list of nearest shelters
     */
    getNearestShelters(userLat, userLng, limit = 5) {
        return this.getNearestFacilitiesByCategory(userLat, userLng, "shelter", limit);
    }

    /**
     * Get nearest facilities by category (shelter, hospital, fire_station, police_station)
     * @param {number} userLat 
     * @param {number} userLng 
     * @param {string} category 
     * @param {number} [limit=5]
     * @returns {Array<Object>}
     */
    getNearestFacilitiesByCategory(userLat, userLng, category = "shelter", limit = 5) {
        const filtered = this.facilities.filter(f => f.category === category);

        const withCalculations = filtered.map(fac => {
            const distanceKm = this.locationEngine.calculateHaversineDistanceKm(
                userLat, userLng, fac.lat, fac.lng
            );

            // Walking speed: ~4.5 km/h -> 13.3 minutes per km + 2 min buffer
            const walkTimeMinutes = Math.max(1, Math.round(distanceKm * 13.3 + 2));
            // Driving speed (emergency/traffic): ~30 km/h -> 2 minutes per km + 2 min buffer
            const driveTimeMinutes = Math.max(1, Math.round(distanceKm * 2.0 + 2));

            return {
                ...fac,
                distanceKm: parseFloat(distanceKm.toFixed(2)),
                distanceFormatted: `${distanceKm.toFixed(1)} km`,
                walkTimeMinutes,
                walkTimeFormatted: `Walk ${walkTimeMinutes} min`,
                driveTimeMinutes,
                driveTimeFormatted: `Drive ${driveTimeMinutes} min`,
                capacityFormatted: fac.capacity ? `Capacity: ${fac.capacity}` : "Capacity: -/-",
                callDialUri: fac.phone ? `tel:${fac.phone.replace(/[^0-9+]/g, "")}` : null
            };
        });

        withCalculations.sort((a, b) => a.distanceKm - b.distanceKm);
        return withCalculations.slice(0, limit);
    }

    /**
     * Select a shelter and generate the route from user location
     * Matches Screen 3: Route to a shelter
     * @param {string} facilityId 
     * @param {number} userLat 
     * @param {number} userLng 
     * @returns {Object} Route result & shelter info card
     */
    selectFacilityAndRoute(facilityId, userLat, userLng) {
        const facility = this.facilities.find(f => f.id === facilityId);
        if (!facility) {
            throw new Error(`Facility with ID "${facilityId}" not found.`);
        }

        const distanceKm = this.locationEngine.calculateHaversineDistanceKm(
            userLat, userLng, facility.lat, facility.lng
        );
        const walkTimeMinutes = Math.max(1, Math.round(distanceKm * 13.3 + 2));
        const driveTimeMinutes = Math.max(1, Math.round(distanceKm * 2.0 + 2));

        // Generate realistic intermediate route waypoints
        const waypoints = this.generateRouteWaypoints(
            { lat: userLat, lng: userLng },
            { lat: facility.lat, lng: facility.lng }
        );

        this.selectedFacility = facility;
        this.activeRoute = {
            facilityId: facility.id,
            origin: { lat: userLat, lng: userLng },
            destination: { lat: facility.lat, lng: facility.lng, name: facility.name },
            distanceKm: parseFloat(distanceKm.toFixed(2)),
            distanceFormatted: `${distanceKm.toFixed(1)} km`,
            walkTimeMinutes,
            walkTimeFormatted: `Walk ${walkTimeMinutes} min`,
            driveTimeMinutes,
            driveTimeFormatted: `Drive ${driveTimeMinutes} min`,
            waypoints,
            shelterInfoCard: {
                id: facility.id,
                name: facility.name,
                address: facility.address,
                phone: facility.phone,
                capacity: facility.capacity || "-/-",
                amenities: facility.amenities || [],
                distanceFormatted: `${distanceKm.toFixed(1)} km`,
                walkTimeFormatted: `Walk ${walkTimeMinutes} min`,
                driveTimeFormatted: `Drive ${driveTimeMinutes} min`,
                callAction: facility.phone ? `tel:${facility.phone.replace(/[^0-9+]/g, "")}` : null
            }
        };

        return this.activeRoute;
    }

    /**
     * Clear the current active route (Screen 3: "Clear Route" button)
     */
    clearRoute() {
        this.activeRoute = null;
        this.selectedFacility = null;
        return { cleared: true };
    }

    /**
     * Get current active route state
     */
    getActiveRoute() {
        return this.activeRoute;
    }

    /**
     * Generates intermediate road-following waypoints between two points
     */
    generateRouteWaypoints(start, end) {
        const points = [ [start.lat, start.lng] ];
        const steps = 4;
        const dLat = (end.lat - start.lat) / steps;
        const dLng = (end.lng - start.lng) / steps;

        // Add slight pseudo-grid road deviations
        for (let i = 1; i < steps; i++) {
            const jitter = (i % 2 === 0 ? 0.0003 : -0.0003);
            points.push([
                parseFloat((start.lat + dLat * i + jitter).toFixed(5)),
                parseFloat((start.lng + dLng * i - jitter).toFixed(5))
            ]);
        }

        points.push([end.lat, end.lng]);
        return points;
    }
}
