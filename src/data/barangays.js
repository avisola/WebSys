/**
 * Batangas City barangays (name + approximate centroid).
 * Centroids are used for search and nearest-barangay labelling only — hazard values come
 * from the raster layers at the exact clicked point, never from the centroid.
 */
export const BARANGAYS_DATABASE = [
  { "id": "alangilan", "name": "Alangilan", "lat": 13.78097, "lng": 121.06598 },
  { "id": "balagtas", "name": "Balagtas", "lat": 13.79517, "lng": 121.06589 },
  { "id": "balete", "name": "Balete", "lat": 13.7972, "lng": 121.0825 },
  { "id": "banaba-center", "name": "Banaba Center", "lat": 13.8052, "lng": 121.045 },
  { "id": "banaba-silangan", "name": "Banaba Silangan", "lat": 13.808, "lng": 121.055 },
  { "id": "banaba-west", "name": "Banaba West", "lat": 13.801, "lng": 121.038 },
  { "id": "barangay-1-poblacion", "name": "Barangay 1 (Poblacion)", "lat": 13.757, "lng": 121.058 },
  { "id": "barangay-2-poblacion", "name": "Barangay 2 (Poblacion)", "lat": 13.7562, "lng": 121.0592 },
  { "id": "barangay-3-poblacion", "name": "Barangay 3 (Poblacion)", "lat": 13.755, "lng": 121.0585 },
  { "id": "barangay-4-poblacion", "name": "Barangay 4 (Poblacion)", "lat": 13.754, "lng": 121.057 },
  { "id": "barangay-5-poblacion", "name": "Barangay 5 (Poblacion)", "lat": 13.753, "lng": 121.059 },
  { "id": "barangay-6-poblacion", "name": "Barangay 6 (Poblacion)", "lat": 13.758, "lng": 121.056 },
  { "id": "barangay-7-poblacion", "name": "Barangay 7 (Poblacion)", "lat": 13.759, "lng": 121.0575 },
  { "id": "barangay-8-poblacion", "name": "Barangay 8 (Poblacion)", "lat": 13.76, "lng": 121.059 },
  { "id": "barangay-9-poblacion", "name": "Barangay 9 (Poblacion)", "lat": 13.7545, "lng": 121.061 },
  { "id": "barangay-10-poblacion", "name": "Barangay 10 (Poblacion)", "lat": 13.7535, "lng": 121.062 },
  { "id": "barangay-11-poblacion", "name": "Barangay 11 (Poblacion)", "lat": 13.7525, "lng": 121.0605 },
  { "id": "barangay-12-poblacion", "name": "Barangay 12 (Poblacion)", "lat": 13.7515, "lng": 121.0595 },
  { "id": "barangay-13-poblacion", "name": "Barangay 13 (Poblacion)", "lat": 13.7505, "lng": 121.058 },
  { "id": "barangay-14-poblacion", "name": "Barangay 14 (Poblacion)", "lat": 13.7495, "lng": 121.057 },
  { "id": "barangay-15-poblacion", "name": "Barangay 15 (Poblacion)", "lat": 13.7485, "lng": 121.056 },
  { "id": "barangay-16-poblacion", "name": "Barangay 16 (Poblacion)", "lat": 13.7475, "lng": 121.055 },
  { "id": "barangay-17-poblacion", "name": "Barangay 17 (Poblacion)", "lat": 13.7465, "lng": 121.054 },
  { "id": "barangay-18-poblacion", "name": "Barangay 18 (Poblacion)", "lat": 13.7455, "lng": 121.053 },
  { "id": "barangay-19-poblacion", "name": "Barangay 19 (Poblacion)", "lat": 13.7445, "lng": 121.052 },
  { "id": "barangay-20-poblacion", "name": "Barangay 20 (Poblacion)", "lat": 13.7435, "lng": 121.051 },
  { "id": "barangay-21-poblacion", "name": "Barangay 21 (Poblacion)", "lat": 13.7425, "lng": 121.05 },
  { "id": "barangay-22-poblacion", "name": "Barangay 22 (Poblacion)", "lat": 13.7415, "lng": 121.049 },
  { "id": "barangay-23-poblacion", "name": "Barangay 23 (Poblacion)", "lat": 13.7405, "lng": 121.048 },
  { "id": "barangay-24-poblacion", "name": "Barangay 24 (Poblacion)", "lat": 13.7395, "lng": 121.047 },
  { "id": "bilogo", "name": "Bilogo", "lat": 13.791, "lng": 121.112 },
  { "id": "bolbok", "name": "Bolbok", "lat": 13.7712, "lng": 121.0534 },
  { "id": "bukal", "name": "Bukal", "lat": 13.798, "lng": 121.125 },
  { "id": "calicanto", "name": "Calicanto", "lat": 13.7645, "lng": 121.0598 },
  { "id": "catandala", "name": "Catandala", "lat": 13.682, "lng": 121.121 },
  { "id": "conde-itaas", "name": "Conde Itaas", "lat": 13.722, "lng": 121.108 },
  { "id": "conde-labac", "name": "Conde Labac", "lat": 13.731, "lng": 121.096 },
  { "id": "cuta", "name": "Cuta", "lat": 13.74746, "lng": 121.0534 },
  { "id": "dalig", "name": "Dalig", "lat": 13.812, "lng": 121.085 },
  { "id": "dela-paz", "name": "Dela Paz", "lat": 13.63668, "lng": 121.09771 },
  { "id": "dela-paz-pulot-aplaya", "name": "Dela Paz Pulot Aplaya", "lat": 13.621, "lng": 121.115 },
  { "id": "dela-paz-pulot-itaas", "name": "Dela Paz Pulot Itaas", "lat": 13.628, "lng": 121.108 },
  { "id": "dumantay", "name": "Dumantay", "lat": 13.821, "lng": 121.071 },
  { "id": "gulod-itaas", "name": "Gulod Itaas", "lat": 13.748, "lng": 121.075 },
  { "id": "gulod-labac", "name": "Gulod Labac", "lat": 13.742, "lng": 121.079 },
  { "id": "haligue-kanluran", "name": "Haligue Kanluran", "lat": 13.655, "lng": 121.072 },
  { "id": "haligue-silangan", "name": "Haligue Silangan", "lat": 13.648, "lng": 121.085 },
  { "id": "ilijan", "name": "Ilijan", "lat": 13.608, "lng": 121.122 },
  { "id": "kumintang-ibaba", "name": "Kumintang Ibaba", "lat": 13.768, "lng": 121.064 },
  { "id": "kumintang-ilaya", "name": "Kumintang Ilaya", "lat": 13.7758, "lng": 121.0628 },
  { "id": "libjo", "name": "Libjo", "lat": 13.73945, "lng": 121.06559 },
  { "id": "liponpon-verde-island", "name": "Liponpon (Verde Island)", "lat": 13.551, "lng": 121.072 },
  { "id": "maapaz", "name": "Maapaz", "lat": 13.712, "lng": 121.125 },
  { "id": "mabacoboc", "name": "Mabacoboc", "lat": 13.692, "lng": 121.135 },
  { "id": "mahabang-dahilig", "name": "Mahabang Dahilig", "lat": 13.815, "lng": 121.098 },
  { "id": "mahabang-parang", "name": "Mahabang Parang", "lat": 13.785, "lng": 121.092 },
  { "id": "malalim", "name": "Malalim", "lat": 13.735, "lng": 121.122 },
  { "id": "malitam", "name": "Malitam", "lat": 13.742, "lng": 121.048 },
  { "id": "maruclap", "name": "Maruclap", "lat": 13.665, "lng": 121.118 },
  { "id": "pagkilatan", "name": "Pagkilatan", "lat": 13.585, "lng": 121.129 },
  { "id": "paharang-kanluran", "name": "Paharang Kanluran", "lat": 13.772, "lng": 121.112 },
  { "id": "paharang-silangan", "name": "Paharang Silangan", "lat": 13.768, "lng": 121.124 },
  { "id": "pallocan-kanluran", "name": "Pallocan Kanluran", "lat": 13.754, "lng": 121.072 },
  { "id": "pallocan-silangan", "name": "Pallocan Silangan", "lat": 13.751, "lng": 121.082 },
  { "id": "pinamucan-ibaba", "name": "Pinamucan Ibaba", "lat": 13.718, "lng": 121.054 },
  { "id": "pinamucan-proper", "name": "Pinamucan Proper", "lat": 13.708, "lng": 121.059 },
  { "id": "pinamucan-silangan", "name": "Pinamucan Silangan", "lat": 13.702, "lng": 121.072 },
  { "id": "sampaga", "name": "Sampaga", "lat": 13.765, "lng": 121.089 },
  { "id": "san-agapito-verde-island", "name": "San Agapito (Verde Island)", "lat": 13.542, "lng": 121.085 },
  { "id": "san-agustin-kanluran-verde-island", "name": "San Agustin Kanluran (Verde Island)", "lat": 13.535, "lng": 121.062 },
  { "id": "san-agustin-silangan-verde-island", "name": "San Agustin Silangan (Verde Island)", "lat": 13.538, "lng": 121.078 },
  { "id": "san-antonio-verde-island", "name": "San Antonio (Verde Island)", "lat": 13.558, "lng": 121.055 },
  { "id": "san-isidro", "name": "San Isidro", "lat": 13.72811, "lng": 121.07606 },
  { "id": "san-jose-sico", "name": "San Jose Sico", "lat": 13.782, "lng": 121.135 },
  { "id": "san-miguel", "name": "San Miguel", "lat": 13.771, "lng": 121.145 },
  { "id": "san-pedro", "name": "San Pedro", "lat": 13.779, "lng": 121.121 },
  { "id": "santa-clara", "name": "Santa Clara", "lat": 13.752, "lng": 121.045 },
  { "id": "santa-rita-aplaya", "name": "Santa Rita Aplaya", "lat": 13.769, "lng": 121.042 },
  { "id": "santa-rita-karsada", "name": "Santa Rita Karsada", "lat": 13.775, "lng": 121.048 },
  { "id": "santo-domingo", "name": "Santo Domingo", "lat": 13.805, "lng": 121.108 },
  { "id": "santo-nino", "name": "Santo Niño", "lat": 13.782, "lng": 121.079 },
  { "id": "simlong", "name": "Simlong", "lat": 13.685, "lng": 121.062 },
  { "id": "sirang-lupa", "name": "Sirang Lupa", "lat": 13.789, "lng": 121.102 },
  { "id": "sorosoro-ibaba", "name": "Sorosoro Ibaba", "lat": 13.818, "lng": 121.052 },
  { "id": "sorosoro-ilaya", "name": "Sorosoro Ilaya", "lat": 13.832, "lng": 121.055 },
  { "id": "sorosoro-karsada", "name": "Sorosoro Karsada", "lat": 13.825, "lng": 121.048 },
  { "id": "tabangao-aplaya", "name": "Tabangao Aplaya", "lat": 13.712, "lng": 121.048 },
  { "id": "tabangao-ambulong", "name": "Tabangao Ambulong", "lat": 13.702, "lng": 121.051 },
  { "id": "tabangao-dao", "name": "Tabangao Dao", "lat": 13.69926, "lng": 121.08436 },
  { "id": "tingga-itaas", "name": "Tingga Itaas", "lat": 13.791, "lng": 121.082 },
  { "id": "tingga-labac", "name": "Tingga Labac", "lat": 13.785, "lng": 121.074 },
  { "id": "tulo", "name": "Tulo", "lat": 13.812, "lng": 121.062 },
  { "id": "wawa", "name": "Wawa", "lat": 13.742, "lng": 121.055 }
];

/** [[south, west], [north, east]] — extent covered by the PPDO hazard rasters. */
export const BATANGAS_CITY_BOUNDS = [[13.50, 120.96], [13.87, 121.25]];

/** Default map view. */
export const BATANGAS_CITY_CENTER = [13.7565, 121.0583];

/**
 * COARSE fallback polygon (GeoJSON order [lng, lat]) = the bounding box above.
 * The real city boundary is fetched from the ArcGIS service by the server's BoundaryService
 * and replaces this at runtime. The box also covers sea and neighbouring towns, so it is only
 * a stop-gap when the official boundary is unreachable.
 */
export const BATANGAS_CITY_BOUNDARY_POLYGON = [[[120.96, 13.50], [121.25, 13.50], [121.25, 13.87], [120.96, 13.87], [120.96, 13.50]]];

export const BOUNDARY_SOURCE_URL =
  "https://services1.arcgis.com/RTK5Unh1Z71JKIiR/ArcGIS/rest/services/BatangasCity_BrgyBound_GADM34_diss/FeatureServer/0/query?where=1%3D1&outFields=*&outSR=4326&f=geojson";
