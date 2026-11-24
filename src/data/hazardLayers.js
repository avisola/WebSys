/**
 * Hazard Layers Metadata and Default Configurations
 * Matching Screen 5 (Layers Menu)
 */

export const HAZARD_LAYERS_CONFIG = [
    {
        id: "flooding",
        title: "Flooding Hazard",
        group: "Water",
        source: "MGB, Batangas PPDO",
        scale: "1:300,000",
        enabled: true,
        legend: [
            { level: "VERY_HIGH", label: "Very high flood susceptibility", color: "#88A0D1" },
            { level: "HIGH", label: "High flood susceptibility", color: "#B891FB" },
            { level: "MODERATE", label: "Moderate flood susceptibility", color: "#DAA6FA" },
            { level: "LOW", label: "Low flood susceptibility", color: "#C5C5C5" }
        ]
    },
    {
        id: "landslide",
        title: "Rain-induced Landslide",
        group: "Land",
        source: "PHIVOLCS REDAS, Batangas PPDO",
        scale: "1:500,000",
        enabled: true,
        legend: [
            { level: "HIGH", label: "High susceptibility", color: "#E16365" },
            { level: "MODERATE", label: "Moderate susceptibility", color: "#B169DE" },
            { level: "LOW", label: "Low susceptibility", color: "#FCE154" }
        ]
    },
    {
        id: "storm_surge",
        title: "Storm Surge Hazard",
        group: "Water",
        source: "DOST-ASTI, PDRRMO, Batangas PPDO",
        scale: "1:500,000",
        enabled: true,
        legend: [
            { level: "HIGH", label: "Inundation >2 m to 3 m surges", color: "#5877F2" },
            { level: "MODERATE", label: "Inundation >1 m to 2 m surges", color: "#B65FEC" },
            { level: "LOW", label: "Inundation 1 m surges", color: "#FEF048" }
        ]
    },
    {
        id: "seismic_faults",
        title: "Seismic / Fault Lines",
        group: "Earthquake",
        source: "PHIVOLCS Active Faults Map",
        scale: "1:50,000",
        enabled: true,
        legend: [
            { level: "ACTIVE_TRACE", label: "Active Fault Trace Buffer (50m)", color: "#E74C3C" },
            { level: "INFERRED", label: "Inferred / Submarine Fault", color: "#E67E22" }
        ]
    },
    {
        id: "liquefaction",
        title: "Liquefaction Hazard",
        group: "Earthquake",
        source: "PHIVOLCS REDAS, Batangas PPDO",
        scale: "1:500,000",
        enabled: false,
        legend: [
            { level: "HIGH", label: "High exceedance", color: "#FD5844" },
            { level: "MODERATE", label: "Moderate exceedance", color: "#FAA94B" },
            { level: "LOW", label: "Low exceedance", color: "#F9EB4A" }
        ]
    },
    {
        id: "eq_landslide",
        title: "Earthquake-induced Landslide",
        group: "Earthquake",
        source: "MGB, Batangas PPDO",
        scale: "1:500,000",
        enabled: false,
        legend: [
            { level: "HIGH", label: "High exceedance", color: "#E65050" },
            { level: "MODERATE", label: "Moderate exceedance", color: "#C540F0" },
            { level: "LOW", label: "Low exceedance", color: "#F8993D" }
        ]
    }
];

export const FACILITY_LAYERS_CONFIG = [
    { id: "shelters", label: "Shelters", enabled: true, icon: "S" },
    { id: "hospitals", label: "Hospitals", enabled: true, icon: "H" },
    { id: "fire_stations", label: "Fire stations", enabled: false, icon: "F" },
    { id: "police_stations", label: "Police stations", enabled: false, icon: "P" }
];

export const BASEMAP_STYLES = {
    STREET: "street",
    SATELLITE: "satellite"
};
