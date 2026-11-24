/**
 * Batangas City Barangays & Boundary Reference Data
 * Covers key barangays, coordinates, coastal/upland flags, and boundary polygons.
 */

export const BATANGAS_CITY_BOUNDS = {
    minLat: 13.50,
    maxLat: 13.87,
    minLng: 120.96,
    maxLng: 121.25
};

// Simplified outer polygon boundary of Batangas City for point-in-polygon containment
export const BATANGAS_CITY_BOUNDARY_POLYGON = [
    [121.050, 13.865], [121.110, 13.840], [121.180, 13.800],
    [121.240, 13.730], [121.250, 13.650], [121.220, 13.580],
    [121.160, 13.520], [121.080, 13.500], [121.020, 13.530],
    [120.970, 13.600], [120.960, 13.690], [120.990, 13.760],
    [121.020, 13.820], [121.050, 13.865]
];

export const BARANGAYS_DATABASE = [
    {
        name: "Alangilan",
        altNames: ["Brgy. Alangilan", "Alangilan Batangas City"],
        lat: 13.78097,
        lng: 121.06598,
        elevationMeters: 45,
        type: "urban_inland",
        floodSusceptibility: "LOW",
        landslideSusceptibility: "LITTLE TO NONE",
        stormSurgeSusceptibility: "LITTLE TO NONE",
        liquefactionSusceptibility: "LOW",
        tsunamiProne: false,
        groundShakingPEIS: "Intensity VIII",
        facilities: [
            { name: "Kumintang Elementary School", distanceMeters: 733, type: "shelter" },
            { name: "Alangilan Rural Health Unit III", distanceMeters: 121, type: "hospital" },
            { name: "Batangas State University - Alangilan Campus Gym", distanceMeters: 250, type: "shelter" }
        ]
    },
    {
        name: "Balagtas",
        altNames: ["Brgy. Balagtas"],
        lat: 13.79517,
        lng: 121.06589,
        elevationMeters: 62,
        type: "urban_inland",
        floodSusceptibility: "LOW",
        landslideSusceptibility: "LITTLE TO NONE",
        stormSurgeSusceptibility: "LITTLE TO NONE",
        liquefactionSusceptibility: "LOW",
        tsunamiProne: false,
        groundShakingPEIS: "Intensity VIII",
        facilities: [
            { name: "Balagtas Elementary School", distanceMeters: 862, type: "shelter" },
            { name: "Balagtas Health Center", distanceMeters: 609, type: "hospital" }
        ]
    },
    {
        name: "Kumintang Ibaba",
        altNames: ["Brgy. Kumintang Ibaba"],
        lat: 13.76820,
        lng: 121.06310,
        elevationMeters: 30,
        type: "urban_inland",
        floodSusceptibility: "MODERATE",
        landslideSusceptibility: "LITTLE TO NONE",
        stormSurgeSusceptibility: "LITTLE TO NONE",
        liquefactionSusceptibility: "MODERATE",
        tsunamiProne: false,
        groundShakingPEIS: "Intensity VIII",
        facilities: [
            { name: "Kumintang Ibaba Covered Court", distanceMeters: 180, type: "shelter" },
            { name: "Batangas Provincial Police Office", distanceMeters: 550, type: "police" }
        ]
    },
    {
        name: "Kumintang Ilaya",
        altNames: ["Brgy. Kumintang Ilaya"],
        lat: 13.77450,
        lng: 121.06640,
        elevationMeters: 38,
        type: "urban_inland",
        floodSusceptibility: "LOW",
        landslideSusceptibility: "LITTLE TO NONE",
        stormSurgeSusceptibility: "LITTLE TO NONE",
        liquefactionSusceptibility: "LOW",
        tsunamiProne: false,
        groundShakingPEIS: "Intensity VIII",
        facilities: [
            { name: "Batangas National High School", distanceMeters: 350, type: "shelter" }
        ]
    },
    {
        name: "Poblacion (Batangas City Proper)",
        altNames: ["Poblacion", "Batangas City", "Batangas City Downtown"],
        lat: 13.75584,
        lng: 121.05695,
        elevationMeters: 12,
        type: "urban_riverine",
        floodSusceptibility: "HIGH",
        landslideSusceptibility: "LITTLE TO NONE",
        stormSurgeSusceptibility: "LOW",
        liquefactionSusceptibility: "HIGH",
        tsunamiProne: false,
        groundShakingPEIS: "Intensity VIII",
        facilities: [
            { name: "Julian A. Pastor Memorial Elementary School", distanceMeters: 572, type: "shelter" },
            { name: "Batangas City Health Office", distanceMeters: 162, type: "hospital" },
            { name: "Batangas City Hall Complex", distanceMeters: 300, type: "shelter" }
        ]
    },
    {
        name: "Cuta",
        altNames: ["Brgy. Cuta"],
        lat: 13.74746,
        lng: 121.05340,
        elevationMeters: 5,
        type: "coastal_riverine",
        floodSusceptibility: "HIGH",
        landslideSusceptibility: "LITTLE TO NONE",
        stormSurgeSusceptibility: "HIGH",
        liquefactionSusceptibility: "HIGH",
        tsunamiProne: true,
        groundShakingPEIS: "Intensity VIII",
        facilities: [
            { name: "Julian A. Pastor Memorial Elementary", distanceMeters: 431, type: "shelter" },
            { name: "Cuta Health Center", distanceMeters: 406, type: "hospital" },
            { name: "Cuta Elementary School", distanceMeters: 320, type: "shelter" }
        ]
    },
    {
        name: "Libjo",
        altNames: ["Brgy. Libjo"],
        lat: 13.73945,
        lng: 121.06559,
        elevationMeters: 8,
        type: "coastal",
        floodSusceptibility: "MODERATE",
        landslideSusceptibility: "LITTLE TO NONE",
        stormSurgeSusceptibility: "MODERATE",
        liquefactionSusceptibility: "HIGH",
        tsunamiProne: true,
        groundShakingPEIS: "Intensity VIII",
        facilities: [
            { name: "Libjo Elementary School", distanceMeters: 802, type: "shelter" },
            { name: "Libjo Main Health Center", distanceMeters: 900, type: "hospital" }
        ]
    },
    {
        name: "Dela Paz",
        altNames: ["Brgy. Dela Paz", "Dela Paz Proper", "Dela Paz Itaas"],
        lat: 13.63668,
        lng: 121.09771,
        elevationMeters: 140,
        type: "upland",
        floodSusceptibility: "LITTLE TO NONE",
        landslideSusceptibility: "HIGH",
        stormSurgeSusceptibility: "LITTLE TO NONE",
        liquefactionSusceptibility: "LITTLE TO NONE",
        tsunamiProne: false,
        groundShakingPEIS: "Intensity VII",
        facilities: [
            { name: "Dela Paz Itaas Elementary School", distanceMeters: 462, type: "shelter" },
            { name: "Haligue Silangan Health Center", distanceMeters: 2900, type: "hospital" }
        ]
    },
    {
        name: "San Isidro",
        altNames: ["Brgy. San Isidro"],
        lat: 13.72811,
        lng: 121.07606,
        elevationMeters: 15,
        type: "coastal_inland",
        floodSusceptibility: "MODERATE",
        landslideSusceptibility: "LOW",
        stormSurgeSusceptibility: "LOW",
        liquefactionSusceptibility: "MODERATE",
        tsunamiProne: true,
        groundShakingPEIS: "Intensity VIII",
        facilities: [
            { name: "San Isidro Elementary School", distanceMeters: 561, type: "shelter" },
            { name: "San Isidro Rural Health Unit I", distanceMeters: 433, type: "hospital" }
        ]
    },
    {
        name: "Tabangao Dao",
        altNames: ["Brgy. Tabangao Dao", "Tabangao"],
        lat: 13.69926,
        lng: 121.08436,
        elevationMeters: 12,
        type: "coastal_industrial",
        floodSusceptibility: "MODERATE",
        landslideSusceptibility: "MODERATE",
        stormSurgeSusceptibility: "HIGH",
        liquefactionSusceptibility: "MODERATE",
        tsunamiProne: true,
        groundShakingPEIS: "Intensity VIII",
        facilities: [
            { name: "Dao Elementary School", distanceMeters: 149, type: "shelter" },
            { name: "Tabangao Dao Health Center", distanceMeters: 535, type: "hospital" }
        ]
    },
    {
        name: "Wawa",
        altNames: ["Brgy. Wawa"],
        lat: 13.74210,
        lng: 121.04870,
        elevationMeters: 3,
        type: "coastal_estuary",
        floodSusceptibility: "VERY HIGH",
        landslideSusceptibility: "LITTLE TO NONE",
        stormSurgeSusceptibility: "HIGH",
        liquefactionSusceptibility: "HIGH",
        tsunamiProne: true,
        groundShakingPEIS: "Intensity VIII",
        facilities: [
            { name: "Wawa Covered Court", distanceMeters: 150, type: "shelter" },
            { name: "Wawa Health Center", distanceMeters: 220, type: "hospital" }
        ]
    },
    {
        name: "Gulod Labac",
        altNames: ["Brgy. Gulod Labac", "Gulod"],
        lat: 13.76210,
        lng: 121.07920,
        elevationMeters: 25,
        type: "urban_inland",
        floodSusceptibility: "LOW",
        landslideSusceptibility: "LITTLE TO NONE",
        stormSurgeSusceptibility: "LITTLE TO NONE",
        liquefactionSusceptibility: "LOW",
        tsunamiProne: false,
        groundShakingPEIS: "Intensity VIII",
        facilities: [
            { name: "Gulod Elementary School", distanceMeters: 400, type: "shelter" }
        ]
    },
    {
        name: "Bolbok",
        altNames: ["Brgy. Bolbok"],
        lat: 13.77850,
        lng: 121.05430,
        elevationMeters: 28,
        type: "urban_inland",
        floodSusceptibility: "MODERATE",
        landslideSusceptibility: "LITTLE TO NONE",
        stormSurgeSusceptibility: "LITTLE TO NONE",
        liquefactionSusceptibility: "MODERATE",
        tsunamiProne: false,
        groundShakingPEIS: "Intensity VIII",
        facilities: [
            { name: "Bolbok Elementary School", distanceMeters: 310, type: "shelter" },
            { name: "Bolbok Barangay Hall", distanceMeters: 250, type: "shelter" }
        ]
    }
];
