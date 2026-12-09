/** Emergency hotline directory. `priority` entries are pinned as banners on the Hotlines page. */
export const HOTLINE_CATEGORIES = [
  { id: "ALL", label: "All hotlines" },
  { id: "MEDICAL", label: "Medical & Red Cross" },
  { id: "DISASTER_DRRM", label: "Disaster & CDRRMO" },
  { id: "POLICE", label: "Police & Security" },
  { id: "FIRE", label: "Fire & Rescue" },
  { id: "UTILITIES", label: "Coast Guard & Utilities" },
];

export const EMERGENCY_HOTLINES = [
  { "id": "hl1", "name": "National Emergency Hotline", "category": "DISASTER_DRRM", "phone": "911", "dial": "tel:911", "description": "24/7 nationwide emergency dispatch for police, fire, medical, and disaster response", "priority": true, "pillLabel": "911" },
  { "id": "hl2", "name": "CDRRMO Batangas City (Disaster Operations Center)", "category": "DISASTER_DRRM", "phone": "(043) 723-8888", "dial": "tel:+63437238888", "description": "City Disaster Risk Reduction and Management Office — primary 24/7 operations center", "priority": true, "pillLabel": "CDRRMO" },
  { "id": "hl3", "name": "CDRRMO Operations Hotline 2", "category": "DISASTER_DRRM", "phone": "0917-504-2377", "dial": "tel:09175042377", "description": "CDRRMO Mobile Rapid Response Operations Center", "priority": false },
  { "id": "hl4", "name": "Batangas City Police Station (PNP)", "category": "POLICE", "phone": "(043) 723-2411", "dial": "tel:+63437232411", "description": "Philippine National Police - Batangas City Component", "priority": false },
  { "id": "hl5", "name": "PNP Mobile Hotline", "category": "POLICE", "phone": "0998-598-5698", "dial": "tel:09985985698", "description": "Batangas City Police Patrol and Emergency Response", "priority": false },
  { "id": "hl6", "name": "Bureau of Fire Protection (BFP Batangas City)", "category": "FIRE", "phone": "(043) 723-2022", "dial": "tel:+63437232022", "description": "Main Fire Station - Fire suppression and HAZMAT rescue", "priority": false },
  { "id": "hl7", "name": "BFP Mobile Emergency Dispatch", "category": "FIRE", "phone": "0925-502-3473", "dial": "tel:09255023473", "description": "BFP 24/7 Alert Emergency Dispatcher", "priority": false },
  { "id": "hl8", "name": "Philippine Red Cross - Batangas Chapter", "category": "MEDICAL", "phone": "(043) 723-3027", "dial": "tel:+63437233027", "description": "Ambulance dispatch, disaster relief, blood services", "priority": false },
  { "id": "hl9", "name": "Batangas Medical Center (BatMC ER)", "category": "MEDICAL", "phone": "(043) 740-8303", "dial": "tel:+63437408303", "description": "Tertiary Government Hospital Emergency Department", "priority": false },
  { "id": "hl10", "name": "Batangas City Health Office (CHO)", "category": "MEDICAL", "phone": "(043) 723-1511", "dial": "tel:+63437231511", "description": "Public health surveillance, clinics, and medical evacuation", "priority": false },
  { "id": "hl11", "name": "Philippine Coast Guard - Batangas Station", "category": "UTILITIES", "phone": "(043) 723-3392", "dial": "tel:+63437233392", "description": "Maritime rescue, storm surge alerts, Verde Island Passage patrol", "priority": false },
  { "id": "hl12", "name": "MERALCO Emergency Batangas", "category": "UTILITIES", "phone": "16211", "dial": "tel:16211", "description": "Electrical hazards, downed power lines, storm power restoration", "priority": false }
];
