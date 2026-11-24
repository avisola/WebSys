/**
 * Active Fault Lines and Seismic Risk Reference Data
 * Relevant to Batangas City and surrounding Region IV-A (PHIVOLCS)
 */

export const ACTIVE_FAULTS = [
    {
        id: "batangas_bay_fault",
        name: "Batangas Bay Fault",
        type: "Submarine strike-slip / normal",
        approxLine: [
            { lat: 13.6800, lng: 120.9500 },
            { lat: 13.7200, lng: 121.0000 },
            { lat: 13.7700, lng: 121.0300 }
        ],
        centerPoint: { lat: 13.7200, lng: 120.9900 },
        description: "Runs through Batangas Bay west of Batangas City port area.",
        ruptureBufferMeters: 50 // Ground rupture zone buffer
    },
    {
        id: "west_valley_fault",
        name: "West Valley Fault System (Southern Segment)",
        type: "Dextral strike-slip",
        approxLine: [
            { lat: 14.1500, lng: 121.0800 },
            { lat: 14.0500, lng: 121.1000 }
        ],
        centerPoint: { lat: 14.0500, lng: 121.1000 },
        description: "Major regional fault extending into northern Batangas / Laguna border.",
        ruptureBufferMeters: 50
    },
    {
        id: "lubang_fault",
        name: "Lubang Fault (Verde Island Passage)",
        type: "Left-lateral strike-slip",
        approxLine: [
            { lat: 13.5500, lng: 120.8000 },
            { lat: 13.5900, lng: 121.1000 }
        ],
        centerPoint: { lat: 13.5700, lng: 120.9500 },
        description: "Extends along Verde Island Passage south of Batangas City.",
        ruptureBufferMeters: 50
    },
    {
        id: "agoncillo_fault",
        name: "Agoncillo Fault (Taal Caldera)",
        type: "Normal / strike-slip",
        approxLine: [
            { lat: 13.9100, lng: 120.9200 },
            { lat: 13.9400, lng: 120.9400 }
        ],
        centerPoint: { lat: 13.9250, lng: 120.9300 },
        description: "Northwest of Batangas City associated with Taal Volcano fissuring.",
        ruptureBufferMeters: 50
    }
];
