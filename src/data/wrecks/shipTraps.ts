/**
 * The Seafloor Graveyard heatmap: waters notorious for wrecking ships. Each
 * trap is drawn as a few weighted points shaped to its shoals or passage, so
 * the glow follows the real danger rather than a single dot.
 */
export interface ShipTrap {
  name: string
  /** [lon, lat, weight 0–1] */
  points: [number, number, number][]
}

export const SHIP_TRAPS: ShipTrap[] = [
  {
    name: 'Graveyard of the Atlantic — Outer Banks',
    points: [
      [-75.35, 35.18, 1], // Diamond Shoals off Cape Hatteras
      [-75.52, 35.25, 0.8],
      [-75.75, 35.65, 0.6],
      [-76.02, 35.07, 0.7], // Ocracoke Inlet
      [-76.52, 34.58, 0.65], // Cape Lookout Shoals
      [-75.6, 36.1, 0.45],
    ],
  },
  {
    name: 'Goodwin Sands — the Ship Swallower',
    points: [
      [1.5, 51.27, 1],
      [1.55, 51.2, 0.8],
      [1.47, 51.33, 0.6],
    ],
  },
  {
    name: 'Cape Horn & the Drake Passage',
    points: [
      [-67.27, -55.98, 1],
      [-66.6, -55.6, 0.6],
      [-68.3, -55.6, 0.55],
      [-65.2, -54.9, 0.45], // Le Maire Strait
      [-70.5, -54.6, 0.4],
    ],
  },
  {
    name: 'Great Lakes — Shipwreck Coast & Thunder Bay',
    points: [
      [-84.95, 46.78, 1], // Whitefish Point, Lake Superior
      [-85.6, 46.65, 0.65],
      [-83.25, 45.05, 0.8], // Thunder Bay, Lake Huron
      [-82.5, 44.0, 0.45],
      [-80.15, 42.55, 0.7], // Long Point, Lake Erie
      [-86.6, 45.25, 0.6], // Death's Door, Lake Michigan
      [-87.6, 42.9, 0.4],
    ],
  },
  { name: 'Sable Island — Graveyard of the North Atlantic', points: [[-59.95, 43.95, 0.9], [-60.3, 43.9, 0.6], [-59.6, 44.0, 0.55]] },
  { name: 'Isles of Scilly & the Western Approaches', points: [[-6.4, 49.88, 0.85], [-5.2, 49.95, 0.55], [-5.1, 48.45, 0.6]] },
  { name: 'Columbia River Bar', points: [[-124.07, 46.25, 0.85], [-124.15, 46.3, 0.5]] },
  { name: 'Skeleton Coast', points: [[13.2, -20.2, 0.7], [12.5, -18.8, 0.55], [14.0, -21.9, 0.5]] },
  { name: 'Cape Agulhas & the Cape of Storms', points: [[20.0, -34.85, 0.65], [18.45, -34.4, 0.55]] },
  { name: 'Florida Reef & the Keys', points: [[-80.95, 24.7, 0.6], [-80.4, 25.1, 0.5], [-81.8, 24.5, 0.45]] },
  { name: 'Bass Strait & King Island', points: [[143.9, -39.9, 0.6], [144.6, -38.85, 0.45]] },
]
