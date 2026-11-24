/**
 * Critical Facilities & Designated Evacuation Shelters in Batangas City
 * Includes shelters, hospitals, fire stations, and police stations.
 */

export const FACILITIES = [
    // --- EVACUATION SHELTERS ---
    {
        id: "shelter_bsu_gym",
        name: "BatStateU Alangilan Gymnasium",
        category: "shelter",
        lat: 13.78210,
        lng: 121.06680,
        barangay: "Alangilan",
        address: "Golden Country Homes Subd., Brgy. Alangilan, Batangas City",
        phone: "(043) 425-0139",
        capacity: 600,
        amenities: ["Generator", "Potable Water", "Restrooms", "First Aid Station"],
        isDesignatedCenter: true
    },
    {
        id: "shelter_kumintang_es",
        name: "Kumintang Elementary School",
        category: "shelter",
        lat: 13.77580,
        lng: 121.06280,
        barangay: "Kumintang Ilaya",
        address: "National Highway, Brgy. Kumintang Ilaya, Batangas City",
        phone: "(043) 723-1422",
        capacity: 450,
        amenities: ["Covered Court", "Restrooms", "Water Supply"],
        isDesignatedCenter: true
    },
    {
        id: "shelter_balagtas_es",
        name: "Balagtas Elementary School",
        category: "shelter",
        lat: 13.79940,
        lng: 121.06890,
        barangay: "Balagtas",
        address: "Brgy. Balagtas, Batangas City",
        phone: "(043) 783-0219",
        capacity: 350,
        amenities: ["Classroom Quarters", "Water Tank"],
        isDesignatedCenter: true
    },
    {
        id: "shelter_julian_pastor_es",
        name: "Julian A. Pastor Memorial Elementary School",
        category: "shelter",
        lat: 13.75320,
        lng: 121.05450,
        barangay: "Cuta",
        address: "P. Gomez St., Brgy. Cuta, Batangas City",
        phone: "(043) 723-2891",
        capacity: 500,
        amenities: ["Evacuation Wing", "Medical Triage"],
        isDesignatedCenter: true
    },
    {
        id: "shelter_batangas_nhs",
        name: "Batangas National High School",
        category: "shelter",
        lat: 13.77120,
        lng: 121.06830,
        barangay: "Kumintang Ibaba",
        address: "Rizal Avenue Ext., Brgy. Kumintang Ibaba, Batangas City",
        phone: "(043) 723-1896",
        capacity: 800,
        amenities: ["Multi-purpose Gym", "Large Open Grounds", "Backup Power"],
        isDesignatedCenter: true
    },
    {
        id: "shelter_libjo_es",
        name: "Libjo Elementary School",
        category: "shelter",
        lat: 13.73810,
        lng: 121.06690,
        barangay: "Libjo",
        address: "Brgy. Libjo, Batangas City",
        phone: "(043) 702-8811",
        capacity: 300,
        amenities: ["Restrooms", "Covered Hall"],
        isDesignatedCenter: true
    },
    {
        id: "shelter_dela_paz_es",
        name: "Dela Paz Itaas Elementary School",
        category: "shelter",
        lat: 13.63850,
        lng: 121.09680,
        barangay: "Dela Paz",
        address: "Brgy. Dela Paz Itaas, Batangas City",
        phone: "(043) 706-1120",
        capacity: 250,
        amenities: ["High Elevation Safe Haven", "Water Storage"],
        isDesignatedCenter: true
    },
    {
        id: "shelter_san_isidro_es",
        name: "San Isidro Elementary School",
        category: "shelter",
        lat: 13.72950,
        lng: 121.07720,
        barangay: "San Isidro",
        address: "Brgy. San Isidro, Batangas City",
        phone: "(043) 723-5590",
        capacity: 400,
        amenities: ["Covered Court", "Emergency Supplies Room"],
        isDesignatedCenter: true
    },
    {
        id: "shelter_dao_es",
        name: "Dao Elementary School",
        category: "shelter",
        lat: 13.69850,
        lng: 121.08510,
        barangay: "Tabangao Dao",
        address: "Brgy. Tabangao Dao, Batangas City",
        phone: "(043) 723-6401",
        capacity: 300,
        amenities: ["Classroom Facilities", "Restrooms"],
        isDesignatedCenter: true
    },
    {
        id: "shelter_batangas_city_coliseum",
        name: "Batangas City Sports Coliseum",
        category: "shelter",
        lat: 13.76100,
        lng: 121.05920,
        barangay: "Bolbok",
        address: "Rizal Ave., Brgy. Bolbok, Batangas City",
        phone: "(043) 723-1511",
        capacity: 1500,
        amenities: ["Mass Evacuation Facility", "Clinic", "Kitchen", "Backup Generator", "Showers"],
        isDesignatedCenter: true
    },

    // --- HOSPITALS & HEALTH CENTERS ---
    {
        id: "hospital_batangas_med",
        name: "Batangas Medical Center (BatMC)",
        category: "hospital",
        lat: 13.77190,
        lng: 121.06450,
        barangay: "Kumintang Ibaba",
        address: "Bihi Rd., Brgy. Kumintang Ibaba, Batangas City",
        phone: "(043) 740-8303",
        capacity: 500,
        emergencyServices: ["24/7 Trauma Center", "ICU", "Ambulance Dispatch"],
        isDesignatedCenter: false
    },
    {
        id: "hospital_jesus_nazareth",
        name: "Jesus of Nazareth Hospital",
        category: "hospital",
        lat: 13.76540,
        lng: 121.06010,
        barangay: "Gulod Labac",
        address: "Brgy. Gulod Labac, Batangas City",
        phone: "(043) 723-3888",
        capacity: 100,
        emergencyServices: ["24/7 ER", "Ambulance"],
        isDesignatedCenter: false
    },
    {
        id: "hospital_golden_gate",
        name: "Golden Gate General Hospital",
        category: "hospital",
        lat: 13.75410,
        lng: 121.05830,
        barangay: "Poblacion",
        address: "P. Prieto St., Batangas City Proper",
        phone: "(043) 723-2882",
        capacity: 80,
        emergencyServices: ["Emergency Room"],
        isDesignatedCenter: false
    },
    {
        id: "hospital_city_health_office",
        name: "Batangas City Health Office",
        category: "hospital",
        lat: 13.75620,
        lng: 121.05650,
        barangay: "Poblacion",
        address: "City Hall Compound, P. Burgos St., Batangas City",
        phone: "(043) 723-1815",
        capacity: 50,
        emergencyServices: ["Primary Health", "Medical Triage"],
        isDesignatedCenter: false
    },
    {
        id: "hospital_alangilan_rhu",
        name: "Alangilan Rural Health Unit III",
        category: "hospital",
        lat: 13.78130,
        lng: 121.06540,
        barangay: "Alangilan",
        address: "Brgy. Alangilan, Batangas City",
        phone: "(043) 723-8910",
        capacity: 20,
        emergencyServices: ["First Aid", "Primary Consultation"],
        isDesignatedCenter: false
    },

    // --- FIRE STATIONS ---
    {
        id: "fire_batangas_city_central",
        name: "BFP Batangas City Central Fire Station",
        category: "fire_station",
        lat: 13.75880,
        lng: 121.05740,
        barangay: "Poblacion",
        address: "C. Tirona St., Brgy. Poblacion, Batangas City",
        phone: "(043) 723-2022",
        capacity: 0,
        equipment: ["Fire Engines", "Rescue Truck", "Ladder Truck", "Water Tanker"],
        isDesignatedCenter: false
    },
    {
        id: "fire_alangilan_substation",
        name: "BFP Alangilan Fire Sub-station",
        category: "fire_station",
        lat: 13.78420,
        lng: 121.06730,
        barangay: "Alangilan",
        address: "National Rd., Brgy. Alangilan, Batangas City",
        phone: "(043) 723-6622",
        capacity: 0,
        equipment: ["Fire Engine", "Emergency Medical Response"],
        isDesignatedCenter: false
    },

    // --- POLICE STATIONS ---
    {
        id: "police_batangas_city_central",
        name: "Batangas City Police Station (PNP)",
        category: "police_station",
        lat: 13.75710,
        lng: 121.05810,
        barangay: "Poblacion",
        address: "P. Burgos St., Batangas City Proper",
        phone: "(043) 723-2411",
        capacity: 0,
        capabilities: ["24/7 Patrol", "Search and Rescue Support", "Law Enforcement"],
        isDesignatedCenter: false
    },
    {
        id: "police_kumintang_substation",
        name: "PNP Police Community Precinct (Kumintang)",
        category: "police_station",
        lat: 13.76990,
        lng: 121.06380,
        barangay: "Kumintang Ibaba",
        address: "Brgy. Kumintang Ibaba, Batangas City",
        phone: "(043) 723-8100",
        capacity: 0,
        capabilities: ["Quick Reaction Patrol", "Traffic Assistance"],
        isDesignatedCenter: false
    }
];
