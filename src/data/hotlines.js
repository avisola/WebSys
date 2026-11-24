/**
 * Emergency Hotlines Directory Data
 * Matches Screen 6: Categories (All, Disaster / DRRM, Fire, Police, Medical)
 */

export const EMERGENCY_HOTLINES = [
    {
        id: "national_911",
        name: "National Emergency Hotline",
        shortName: "Emergency 911",
        category: "DISASTER_DRRM",
        isPriority: true,
        phone: "911",
        dialUri: "tel:911",
        availability: "Available 24/7",
        description: "Direct nationwide dispatch for disaster, police, medical, and fire emergencies.",
        address: "Nationwide"
    },
    {
        id: "cdrrmo_batangas",
        name: "CDRRMO Batangas City",
        shortName: "CDRRMO Disaster Response",
        category: "DISASTER_DRRM",
        isPriority: false,
        phone: "(043) 723-8888",
        dialUri: "tel:+63437238888",
        mobile: "0917-504-2377",
        availability: "Available 24/7",
        description: "City Disaster Risk Reduction and Management Office - primary emergency operations center.",
        address: "City Hall Compound, P. Burgos St., Batangas City"
    },
    {
        id: "bfp_batangas_city",
        name: "Batangas City Fire Station (BFP)",
        shortName: "Fire Station",
        category: "FIRE",
        isPriority: false,
        phone: "(043) 723-2022",
        dialUri: "tel:+63437232022",
        mobile: "0925-502-3473",
        availability: "Available 24/7",
        description: "Bureau of Fire Protection - Fire suppression, HAZMAT response, and emergency rescue.",
        address: "C. Tirona St., Brgy. Poblacion, Batangas City"
    },
    {
        id: "pnp_batangas_city",
        name: "Batangas City Police Station",
        shortName: "Police Station",
        category: "POLICE",
        isPriority: false,
        phone: "(043) 723-2411",
        dialUri: "tel:+63437232411",
        mobile: "0998-598-5690",
        availability: "Available 24/7",
        description: "Philippine National Police - Emergency assistance, peace, security, and evacuation order enforcement.",
        address: "P. Burgos St., Batangas City Proper"
    },
    {
        id: "batmc_ambulance",
        name: "Batangas Medical Center (Emergency & Ambulance)",
        shortName: "Hospital / Ambulance",
        category: "MEDICAL",
        isPriority: false,
        phone: "(043) 740-8303",
        dialUri: "tel:+63437408303",
        mobile: "0917-814-1199",
        availability: "Available 24/7",
        description: "Tertiary government hospital - Emergency trauma center and ambulance dispatch.",
        address: "Bihi Rd., Brgy. Kumintang Ibaba, Batangas City"
    },
    {
        id: "red_cross_batangas",
        name: "Philippine Red Cross - Batangas Chapter",
        shortName: "Red Cross Batangas",
        category: "MEDICAL",
        isPriority: false,
        phone: "(043) 723-3027",
        dialUri: "tel:+63437233027",
        mobile: "0920-965-0275",
        availability: "Available 24/7",
        description: "Blood services, emergency first aid, ambulance transport, and disaster relief.",
        address: "Capitol Site, Kumintang Ibaba, Batangas City"
    },
    {
        id: "pcg_batangas",
        name: "Philippine Coast Guard Station Batangas",
        shortName: "Coast Guard Batangas",
        category: "DISASTER_DRRM",
        isPriority: false,
        phone: "(043) 723-4152",
        dialUri: "tel:+63437234152",
        mobile: "0929-686-4129",
        availability: "Available 24/7",
        description: "Maritime search and rescue, storm surge alerts, and coastal evacuation operations.",
        address: "Batangas Port, Brgy. Sta. Clara, Batangas City"
    },
    {
        id: "jesus_nazareth_er",
        name: "Jesus of Nazareth Hospital ER",
        shortName: "Nazareth Hospital ER",
        category: "MEDICAL",
        isPriority: false,
        phone: "(043) 723-3888",
        dialUri: "tel:+63437233888",
        availability: "Available 24/7",
        description: "Private hospital emergency room & ambulance services.",
        address: "Brgy. Gulod Labac, Batangas City"
    }
];

export const HOTLINE_CATEGORIES = [
    { id: "ALL", label: "All" },
    { id: "DISASTER_DRRM", label: "Disaster / DRRM" },
    { id: "FIRE", label: "Fire" },
    { id: "POLICE", label: "Police" },
    { id: "MEDICAL", label: "Medical" }
];
