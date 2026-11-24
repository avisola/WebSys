/**
 * HazardAssessmentEngine - Multi-hazard risk assessment and seismic analysis for Batangas City
 * Outputs data matching Screen 2 (Map & Results Page)
 */

import { ACTIVE_FAULTS } from "../data/faults.js";

export class HazardAssessmentEngine {
    constructor(locationEngine) {
        this.locationEngine = locationEngine;
        this.faults = ACTIVE_FAULTS;
    }

    /**
     * Compute comprehensive hazard assessment for given coordinate or resolved location
     * @param {number} lat 
     * @param {number} lng 
     * @param {Object} [options]
     * @returns {Object} assessment results
     */
    evaluatePoint(lat, lng, options = {}) {
        const locationInfo = this.locationEngine.resolveLocation(lat, lng);
        const ref = locationInfo.referenceData;

        // 1. Hazard Levels in this Area (Cards on Screen 2)
        const floodLevel = this.computeFloodHazard(lat, lng, ref);
        const landslideLevel = this.computeLandslideHazard(lat, lng, ref);
        const stormSurgeLevel = this.computeStormSurgeHazard(lat, lng, ref);

        // 2. Seismic Hazard Assessment (Table on Screen 2)
        const seismicAssessment = this.computeSeismicAssessment(lat, lng, ref);

        // 3. Composite Risk Level
        const overallRisk = this.calculateOverallRisk(floodLevel, landslideLevel, stormSurgeLevel, seismicAssessment);

        return {
            timestamp: new Date().toISOString(),
            location: {
                lat,
                lng,
                fullAddress: locationInfo.fullAddress,
                barangay: locationInfo.matchedBarangay,
                elevationMeters: ref?.elevationMeters || 20
            },
            hazardLevels: {
                flooding: {
                    name: "FLOODING HAZARD",
                    level: floodLevel.level,
                    description: floodLevel.description,
                    colorCode: floodLevel.colorCode
                },
                landslide: {
                    name: "LANDSLIDE HAZARD",
                    level: landslideLevel.level,
                    description: landslideLevel.description,
                    colorCode: landslideLevel.colorCode
                },
                stormSurge: {
                    name: "STORM SURGE HAZARD",
                    level: stormSurgeLevel.level,
                    description: stormSurgeLevel.description,
                    colorCode: stormSurgeLevel.colorCode
                }
            },
            seismicAssessmentResults: {
                nearestActiveFault: seismicAssessment.nearestFaultSummary,
                groundRupture: seismicAssessment.groundRupture,
                groundShaking: seismicAssessment.groundShaking,
                earthquakeInducedLandslide: seismicAssessment.eqLandslide,
                liquefaction: seismicAssessment.liquefaction,
                tsunami: seismicAssessment.tsunami
            },
            overallRiskScore: overallRisk.score,
            overallRiskLevel: overallRisk.level,
            safetyRecommendations: overallRisk.recommendations
        };
    }

    /**
     * Compute Flood Hazard Level
     */
    computeFloodHazard(lat, lng, ref) {
        if (ref?.floodSusceptibility) {
            const level = ref.floodSusceptibility;
            return {
                level,
                description: this.getFloodDescription(level),
                colorCode: this.getSeverityColor(level)
            };
        }

        // Geometric fallback based on elevation & river proximity
        const elevation = ref?.elevationMeters ?? 25;
        if (elevation <= 5) return { level: "HIGH", description: "High flood susceptibility (>1.0m flood depth)", colorCode: "#E74C3C" };
        if (elevation <= 20) return { level: "MODERATE", description: "Moderate flood susceptibility (0.5m-1.0m flood depth)", colorCode: "#F39C12" };
        if (elevation <= 40) return { level: "LOW", description: "Low flood susceptibility (<0.5m depth)", colorCode: "#2ECC71" };
        return { level: "LITTLE TO NONE", description: "Not in active flood prone zone", colorCode: "#95A5A6" };
    }

    /**
     * Compute Rain-induced Landslide Hazard Level
     */
    computeLandslideHazard(lat, lng, ref) {
        if (ref?.landslideSusceptibility) {
            const level = ref.landslideSusceptibility;
            return {
                level,
                description: this.getLandslideDescription(level),
                colorCode: this.getSeverityColor(level)
            };
        }

        const elevation = ref?.elevationMeters ?? 25;
        if (elevation > 100) return { level: "HIGH", description: "High susceptibility to steep slope failures", colorCode: "#E74C3C" };
        if (elevation > 50) return { level: "MODERATE", description: "Moderate slope hazard", colorCode: "#F39C12" };
        if (elevation > 25) return { level: "LOW", description: "Low slope hazard", colorCode: "#2ECC71" };
        return { level: "LITTLE TO NONE", description: "Flat terrain; little to no landslide risk", colorCode: "#95A5A6" };
    }

    /**
     * Compute Storm Surge Hazard Level
     */
    computeStormSurgeHazard(lat, lng, ref) {
        if (ref?.stormSurgeSusceptibility) {
            const level = ref.stormSurgeSusceptibility;
            return {
                level,
                description: this.getSurgeDescription(level),
                colorCode: this.getSeverityColor(level)
            };
        }

        const elevation = ref?.elevationMeters ?? 25;
        const isCoastal = ref?.type?.includes("coastal");
        if (isCoastal && elevation <= 3) return { level: "HIGH", description: "Vulnerable to >2m - 3m surge inundation", colorCode: "#E74C3C" };
        if (isCoastal && elevation <= 6) return { level: "MODERATE", description: "Vulnerable to 1m - 2m surge inundation", colorCode: "#F39C12" };
        if (isCoastal && elevation <= 10) return { level: "LOW", description: "Vulnerable to ~1m surge inundation", colorCode: "#2ECC71" };
        return { level: "LITTLE TO NONE", description: "Inland location; protected from marine surge", colorCode: "#95A5A6" };
    }

    /**
     * Compute Seismic Hazard Assessment results table
     */
    computeSeismicAssessment(lat, lng, ref) {
        let nearestFault = null;
        let minDistanceKm = Infinity;

        for (const fault of this.faults) {
            const dist = this.locationEngine.calculateHaversineDistanceKm(lat, lng, fault.centerPoint.lat, fault.centerPoint.lng);
            if (dist < minDistanceKm) {
                minDistanceKm = dist;
                nearestFault = fault;
            }
        }

        const bearing = this.calculateBearing(nearestFault.centerPoint.lat, nearestFault.centerPoint.lng, lat, lng);
        const compassDir = this.bearingToCompass(bearing);
        const nearestFaultSummary = `~${minDistanceKm.toFixed(1)} km ${compassDir} of ${nearestFault.name}`;

        // Ground Rupture: Safe if distance > 100 meters (0.1 km)
        const groundRupture = minDistanceKm > 0.1 ? "Safe" : "Prone (Within 50m Fault Buffer)";

        // Ground Shaking: Batangas City regional model is PEIS Intensity VIII
        const groundShaking = ref?.groundShakingPEIS ? `Prone; ${ref.groundShakingPEIS}` : "Prone; Intensity VIII";

        // Earthquake-induced landslide
        const eqLandslide = (ref?.elevationMeters && ref.elevationMeters > 80)
            ? (ref.landslideSusceptibility === "HIGH" ? "High Exceedance" : "Moderate Exceedance")
            : "Safe";

        // Liquefaction
        let liquefaction = "Safe";
        if (ref?.liquefactionSusceptibility) {
            liquefaction = ref.liquefactionSusceptibility === "LITTLE TO NONE" ? "Safe" : ref.liquefactionSusceptibility;
        } else if (ref?.elevationMeters <= 10) {
            liquefaction = "Prone (High Susceptibility in alluvial plains)";
        }

        // Tsunami
        const tsunami = ref?.tsunamiProne ? "Prone (Low-lying coastal zone)" : "Safe";

        return {
            nearestFault,
            distanceKm: minDistanceKm,
            nearestFaultSummary,
            groundRupture,
            groundShaking,
            eqLandslide,
            liquefaction,
            tsunami
        };
    }

    /**
     * Calculate compass bearing between two points
     */
    calculateBearing(lat1, lon1, lat2, lon2) {
        const y = Math.sin((lon2 - lon1) * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180);
        const x = Math.cos(lat1 * Math.PI / 180) * Math.sin(lat2 * Math.PI / 180) -
                  Math.sin(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.cos((lon2 - lon1) * Math.PI / 180);
        const brng = Math.atan2(y, x) * 180 / Math.PI;
        return (brng + 360) % 360;
    }

    bearingToCompass(bearing) {
        const dirs = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
        const index = Math.round(bearing / 22.5) % 16;
        return dirs[index];
    }

    /**
     * Calculate composite risk level and actionable advice
     */
    calculateOverallRisk(flood, landslide, surge, seismic) {
        const scoreTable = { "VERY HIGH": 4, "HIGH": 3, "MODERATE": 2, "LOW": 1, "LITTLE TO NONE": 0, "SAFE": 0 };
        const fScore = scoreTable[flood.level.toUpperCase()] || 0;
        const lScore = scoreTable[landslide.level.toUpperCase()] || 0;
        const sScore = scoreTable[surge.level.toUpperCase()] || 0;
        const tScore = seismic.tsunami.includes("Prone") ? 2 : 0;
        const liqScore = seismic.liquefaction.includes("High") ? 2 : (seismic.liquefaction.includes("Moderate") ? 1 : 0);

        const totalScore = fScore * 1.5 + lScore * 1.5 + sScore * 1.5 + tScore + liqScore;

        let level = "LOW";
        let recommendations = [];

        if (totalScore >= 8) {
            level = "CRITICAL";
            recommendations = [
                "Immediate evacuation readiness advised if severe weather or earthquake occurs.",
                "Verify evacuation routes to designated elevated shelters immediately.",
                "Keep emergency hotlines on speed dial (CDRRMO: 723-8888)."
            ];
        } else if (totalScore >= 5) {
            level = "HIGH";
            recommendations = [
                "Prepare Go-Bag with 72 hours of water, food, battery radio, and documents.",
                "Monitor official CDRRMO Batangas and PAGASA announcements.",
                "Identify nearest concrete multi-story evacuation facility."
            ];
        } else if (totalScore >= 2.5) {
            level = "MODERATE";
            recommendations = [
                "Maintain household disaster plan.",
                "Check drainage around premises and secure loose roof materials.",
                "Know the location of your Barangay Disaster Operations Center."
            ];
        } else {
            level = "LOW";
            recommendations = [
                "Area has low immediate physical hazard susceptibility under normal conditions.",
                "Stay informed during monsoon and tropical cyclone passages."
            ];
        }

        return {
            score: parseFloat(totalScore.toFixed(1)),
            level,
            recommendations
        };
    }

    getSeverityColor(level) {
        switch ((level || "").toUpperCase()) {
            case "VERY HIGH":
            case "CRITICAL":
                return "#C0392B"; // Red
            case "HIGH":
                return "#E74C3C"; // Bright Red
            case "MODERATE":
                return "#F39C12"; // Orange
            case "LOW":
                return "#2ECC71"; // Green
            default:
                return "#95A5A6"; // Grey
        }
    }

    getFloodDescription(level) {
        switch (level) {
            case "VERY HIGH": return "Greater than 2.0 meters inundation; rapid flooding";
            case "HIGH": return "1.0 to 2.0 meters flood depth; prolonged inundation";
            case "MODERATE": return "0.5 to 1.0 meter flood depth; prone during heavy monsoon";
            case "LOW": return "Less than 0.5 meter flood depth; short duration";
            default: return "Minimal to no flood risk under standard rainfall";
        }
    }

    getLandslideDescription(level) {
        switch (level) {
            case "HIGH": return "Steep slopes, debris flow channels and active erosion";
            case "MODERATE": return "Moderate slope angles with potential creep";
            case "LOW": return "Gentle slopes; low susceptibility";
            default: return "Flat alluvial terrain; no landslide susceptibility";
        }
    }

    getSurgeDescription(level) {
        switch (level) {
            case "HIGH": return "Inundation height > 2.0 to 3.0 meters surges";
            case "MODERATE": return "Inundation height 1.0 to 2.0 meters surges";
            case "LOW": return "Inundation height ~1.0 meter surges";
            default: return "Safe from marine storm surge (inland location)";
        }
    }
}
