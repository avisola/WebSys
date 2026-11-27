/** Designated evacuation shelters and hospitals / health units. */
export const FACILITIES = [
  { "id": "s1", "name": "BatStateU Alangilan Gymnasium", "type": "shelter", "lat": 13.7821, "lng": 121.0668, "address": "Golden Country Homes, Brgy. Alangilan", "capacity": 600, "phone": "(043) 425-0139" },
  { "id": "s2", "name": "Kumintang Elementary School", "type": "shelter", "lat": 13.7758, "lng": 121.0628, "address": "National Highway, Brgy. Kumintang Ilaya", "capacity": 450, "phone": "(043) 723-1422" },
  { "id": "s3", "name": "Balagtas Elementary School", "type": "shelter", "lat": 13.7994, "lng": 121.0689, "address": "Brgy. Balagtas, Batangas City", "capacity": 350, "phone": "(043) 783-0219" },
  { "id": "s4", "name": "Julian A. Pastor Memorial Elementary", "type": "shelter", "lat": 13.7532, "lng": 121.0545, "address": "P. Gomez St., Brgy. Cuta", "capacity": 500, "phone": "(043) 723-2891" },
  { "id": "s5", "name": "Batangas City Coliseum / Sports Complex", "type": "shelter", "lat": 13.7621, "lng": 121.0612, "address": "Bolbok / Calicanto, Batangas City", "capacity": 1500, "phone": "(043) 723-1811" },
  { "id": "s6", "name": "San Isidro National High School", "type": "shelter", "lat": 13.7295, "lng": 121.0772, "address": "Brgy. San Isidro, Batangas City", "capacity": 400, "phone": "(043) 723-4501" },
  { "id": "s7", "name": "Libjo Elementary School", "type": "shelter", "lat": 13.7389, "lng": 121.0648, "address": "Brgy. Libjo, Batangas City", "capacity": 300, "phone": "(043) 723-3312" },
  { "id": "s8", "name": "Tabangao Dao Elementary School", "type": "shelter", "lat": 13.6998, "lng": 121.0841, "address": "Brgy. Tabangao Dao, Batangas City", "capacity": 250, "phone": "(043) 723-7781" },
  { "id": "s9", "name": "Dela Paz Itaas Elementary School", "type": "shelter", "lat": 13.6371, "lng": 121.0982, "address": "Brgy. Dela Paz, Batangas City", "capacity": 200, "phone": "(043) 723-9912" },
  { "id": "h1", "name": "Batangas Medical Center (BatMC)", "type": "hospital", "lat": 13.7715, "lng": 121.0619, "address": "Bihi Rd., Kumintang Ibaba, Batangas City", "phone": "(043) 740-8303" },
  { "id": "h2", "name": "Batangas City Health Office (CHO)", "type": "hospital", "lat": 13.7565, "lng": 121.0578, "address": "City Hall Compound, P. Burgos St.", "phone": "(043) 723-1511" },
  { "id": "h3", "name": "Golden Gate General Hospital", "type": "hospital", "lat": 13.7548, "lng": 121.0621, "address": "P. Prieto St., Poblacion, Batangas City", "phone": "(043) 723-0182" },
  { "id": "h4", "name": "Jesus of Nazareth Hospital", "type": "hospital", "lat": 13.7682, "lng": 121.0543, "address": "Gulod Itaas / Calicanto, Batangas City", "phone": "(043) 723-3888" },
  { "id": "h5", "name": "Alangilan Rural Health Unit III", "type": "hospital", "lat": 13.7815, "lng": 121.0652, "address": "Brgy. Alangilan, Batangas City", "phone": "(043) 723-6521" }
];

export const SHELTERS = FACILITIES.filter((f) => f.type === "shelter");
export const HOSPITALS = FACILITIES.filter((f) => f.type === "hospital");
