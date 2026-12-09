/**
 * Arterial road nodes used by the OFFLINE route fallback only (when the routing service is
 * unreachable). Routes built from these are approximate and are flagged as such in the API.
 * [lat, lng], ordered north → south along the main corridor.
 */
export const ROAD_CORRIDORS = [
  [13.8050, 121.0660], // Balagtas Rotonda / Manila-Batangas Rd
  [13.7950, 121.0660], // Balagtas
  [13.7820, 121.0665], // Alangilan / BatStateU Jct
  [13.7750, 121.0640], // Kumintang Ilaya / Provincial Capitol
  [13.7680, 121.0610], // Kumintang Ibaba / BatMC
  [13.7620, 121.0600], // Calicanto Jct / Coliseum
  [13.7570, 121.0585], // P. Burgos / City Hall
  [13.7530, 121.0550], // Cuta Jct / Pastor ES
  [13.7470, 121.0530], // Cuta South / Wawa Rd
  [13.7380, 121.0650], // Libjo Main Rd
  [13.7280, 121.0760], // San Isidro
  [13.7120, 121.0540], // Pinamucan Ibaba
  [13.6990, 121.0840], // Tabangao Dao Rd
];
