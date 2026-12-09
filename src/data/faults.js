/**
 * Active fault traces used for the "Nearest Active Fault" and "Ground Rupture" rows.
 * NOTE: this trace is a coarse 3-point approximation carried over from the prototype.
 * Replace it with the PHIVOLCS FaultFinder geometry before relying on distances operationally.
 */
export const ACTIVE_FAULTS = [
  {
    id: "batangas-bay-fault",
    name: "Batangas Bay Fault",
    approximate: true,
    source: "Prototype approximation — verify against PHIVOLCS FaultFinder",
    points: [[13.68,120.95],[13.72,121],[13.77,121.03]], // [lat, lng]
  },
];

/** Ground-rupture buffer: within this distance of a trace the point is flagged. */
export const RUPTURE_BUFFER_KM = 0.1;
