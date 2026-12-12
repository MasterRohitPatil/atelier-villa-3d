export type CutawayLevel = 'all' | 'roof' | 'floor2' | 'floor1' | 'ground';
export type FloorLevelId = 'ground' | 'floor1' | 'floor2' | 'roof';
export type ExploreMode = 'tour' | 'walk' | 'dollhouse' | 'plan2d';
export type LightingPreset = 'day' | 'sunset' | 'night';

export interface TourStop {
  id: string;
  index: number;
  name: string;
  vastuZone: string;
  group: 'Exterior' | 'Ground Floor' | '1st Floor' | '2nd Floor' | 'Rooftop';
  floorLabel: string;
  elevation: string;
  sqft: string;
  cutaway: CutawayLevel;
  walkFloor: FloorLevelId;
  camPos: [number, number, number];
  target: [number, number, number];
  walkSpawn: { x: number; z: number; yaw: number };
  summary: string;
  items: string[];
}

export const FLOOR_HEIGHT = 3.2;

export const FLOOR_ELEVATION: Record<FloorLevelId, number> = {
  ground: 0,
  floor1: FLOOR_HEIGHT,
  floor2: FLOOR_HEIGHT * 2,
  roof: FLOOR_HEIGHT * 3,
};

// Compass Orientation: -Z = NORTH, +Z = SOUTH, +X = EAST, -X = WEST
export const TOUR_STOPS: TourStop[] = [
  {
    id: 'exterior',
    index: 0,
    name: 'North Entry, Gates & NW Parking',
    vastuZone: 'North Entry · NW Portico',
    group: 'Exterior',
    floorLabel: 'Exterior · North Street Frontage',
    elevation: '+0.0 m',
    sqft: '4,650 sq.ft. plot',
    cutaway: 'all',
    walkFloor: 'ground',
    camPos: [-14.2, 8.8, -21.2],
    target: [-0.4, 3.2, -3.2],
    walkSpawn: { x: -0.5, z: -10.4, yaw: Math.PI },
    summary:
      'North-facing street entry with pillared lantern gates, a columned entry porch leading to main teak double doors, and NW covered parking for 1 car + 2 bikes.',
    items: ['North Entry Porch', 'NW Car + 2 Bikes Portico', 'Pillared Lantern Gates'],
  },
  {
    id: 'courtyard',
    index: 1,
    name: 'NE Courtyard & Swimming Pool',
    vastuZone: 'Ishanya (North-East Water)',
    group: 'Exterior',
    floorLabel: 'Exterior · NE Walled Pool Garden',
    elevation: '+0.0 m',
    sqft: '~1,550 sq.ft.',
    cutaway: 'all',
    walkFloor: 'ground',
    camPos: [14.8, 7.2, -16.8],
    target: [3.2, 2.0, -5.8],
    walkSpawn: { x: 2.0, z: -4.2, yaw: -0.45 },
    summary:
      'Auspicious North-East private courtyard shielded by a teak-slat privacy wall, featuring a recessed 6m × 5.2m pool with submerged steps, sun deck, and loungers.',
    items: ['NE Recessed Pool', 'Submerged Entry Steps', 'Teak Deck & 2 Loungers'],
  },
  {
    id: 'living',
    index: 2,
    name: 'Living, Dining & NW Powder Bath',
    vastuZone: 'Open Brahmasthan · SW Living',
    group: 'Ground Floor',
    floorLabel: 'Ground Floor · Social Wing',
    elevation: '+0.0 m',
    sqft: '~690 sq.ft.',
    cutaway: 'ground',
    walkFloor: 'ground',
    camPos: [-4.8, 9.6, -7.8],
    target: [-3.2, 1.0, 1.2],
    walkSpawn: { x: -0.3, z: -1.4, yaw: 2.85 },
    summary:
      'Open-center Brahmasthan dining and SW bouclé-sofa living lounge with travertine floors, walnut media feature wall, curated gallery art, and NW Powder Bath.',
    items: ['Travertine Floor', 'Bouclé L-Sofa & Rug', 'Marble Media Wall', 'NW Powder Bath'],
  },
  {
    id: 'kitchen',
    index: 3,
    name: 'SE Dry + Closed Indian Kitchen & Pantry',
    vastuZone: 'Agneya (South-East Fire)',
    group: 'Ground Floor',
    floorLabel: 'Ground Floor · Culinary Wing',
    elevation: '+0.0 m',
    sqft: '~410 sq.ft.',
    cutaway: 'ground',
    walkFloor: 'ground',
    camPos: [4.8, 9.4, -7.4],
    target: [4.6, 1.1, 2.6],
    walkSpawn: { x: 1.4, z: 2.4, yaw: -1.55 },
    summary:
      'South-East Agneya kitchen: open quartz Dry Island links via fluted-glass sliding doors to the Closed Indian Kitchen (East-facing hob separated from North sink) + Pantry.',
    items: ['East-Facing 4-Burner Hob', 'Separated North Sink', 'Dry Quartz Island', 'Stocked Pantry'],
  },
  {
    id: 'mandir',
    index: 4,
    name: 'NE Mandir Sanctuary',
    vastuZone: 'Ishanya (North-East Sacred)',
    group: 'Ground Floor',
    floorLabel: 'Ground Floor · Prayer Room',
    elevation: '+0.0 m',
    sqft: '~125 sq.ft.',
    cutaway: 'ground',
    walkFloor: 'ground',
    camPos: [0.4, 6.2, -7.6],
    target: [5.4, 1.25, -1.0],
    walkSpawn: { x: 3.1, z: -1.0, yaw: -1.57 },
    summary:
      'Pure North-East sanctuary screened by teak jali slats with zero shared bath walls; carved stepped altar on the East wall with sandstone lotus arch and brass bell.',
    items: ['East-Facing Worship', 'Sandstone Lotus Arch', 'Teak Jali & Brass Diya'],
  },
  {
    id: 'parents',
    index: 5,
    name: "Parents' Suite & NW En-Suite",
    vastuZone: 'Nairutya (South-West Earth)',
    group: '1st Floor',
    floorLabel: '1st Floor · SW Suite',
    elevation: '+3.2 m',
    sqft: '~540 sq.ft.',
    cutaway: 'floor1',
    walkFloor: 'floor1',
    camPos: [-3.4, 11.8, -7.4],
    target: [-4.6, 4.2, 2.2],
    walkSpawn: { x: -2.9, z: 1.8, yaw: 3.1 },
    summary:
      'Herringbone oak parquet suite with South-wall king headboard (head pointing South), botanical grasscloth wallpaper, walk-in closet, and NW stacked en-suite bath.',
    items: ['South-Wall King Bed', 'Grasscloth Wallpaper', 'Walk-In Closet', 'NW En-Suite Bath'],
  },
  {
    id: 'children',
    index: 6,
    name: "Children's Suite & SE En-Suite",
    vastuZone: 'East Zone (Learning)',
    group: '1st Floor',
    floorLabel: '1st Floor · East Suite',
    elevation: '+3.2 m',
    sqft: '~480 sq.ft.',
    cutaway: 'floor1',
    walkFloor: 'floor1',
    camPos: [3.2, 11.8, -7.6],
    target: [4.6, 4.2, 1.6],
    walkSpawn: { x: 2.2, z: 1.6, yaw: -1.4 },
    summary:
      'East-sleeping study-focused suite with sage horizon accent wallpaper, courtyard-facing desk, styled bookshelf, gallery print, wardrobe niche, and SE en-suite bath.',
    items: ['East-Headboard Bed', 'Horizon Mural Wall', 'Pool-View Desk', 'SE En-Suite Bath'],
  },
  {
    id: 'master',
    index: 7,
    name: 'Master Suite, Tub Bath & Pool Balcony',
    vastuZone: 'Nairutya (2F South-West)',
    group: '2nd Floor',
    floorLabel: '2nd Floor · Private Master Wing',
    elevation: '+6.4 m',
    sqft: '~720 sq.ft. (incl. balcony)',
    cutaway: 'floor2',
    walkFloor: 'floor2',
    camPos: [-5.6, 14.2, -9.8],
    target: [-3.8, 7.4, 1.0],
    walkSpawn: { x: -3.6, z: 1.8, yaw: 0.05 },
    summary:
      '2nd-floor SW Master Suite with charcoal Venetian plaster wall, South-pointing king bed facing North to a cantilevered balcony over the NE pool, plus soaking-tub bath.',
    items: ['Pool-Facing Balcony', 'Venetian Plaster Wall', 'Soaking Tub En-Suite', 'Walk-In Closet'],
  },
  {
    id: 'study',
    index: 8,
    name: 'Study Office, Gaming & SE Bath',
    vastuZone: 'East / NE Work & Play',
    group: '2nd Floor',
    floorLabel: '2nd Floor · Work & Play Wing',
    elevation: '+6.4 m',
    sqft: '~510 sq.ft.',
    cutaway: 'floor2',
    walkFloor: 'floor2',
    camPos: [2.8, 14.4, -7.4],
    target: [4.6, 7.4, 1.8],
    walkSpawn: { x: 2.4, z: 1.2, yaw: -1.3 },
    summary:
      'NE courtyard-view dual-monitor coding desk + backlit library paired with a walnut acoustic-slat gaming lounge and stacked SE washroom.',
    items: ['Live IDE Dual Monitors', 'Acoustic Slat Gaming Wall', 'SE 2F Washroom'],
  },
  {
    id: 'rooftop',
    index: 9,
    name: 'Rooftop Pergola & Sunset Bar',
    vastuZone: 'Open Akasha Terrace',
    group: 'Rooftop',
    floorLabel: 'Rooftop Terrace · Open Sky',
    elevation: '+9.6 m',
    sqft: '~1,420 sq.ft. open deck',
    cutaway: 'all',
    walkFloor: 'roof',
    camPos: [-10.4, 16.0, -8.4],
    target: [-1.4, 10.4, 1.2],
    walkSpawn: { x: -0.4, z: 1.6, yaw: 0.75 },
    summary:
      'Entered from the South clockwise stair penthouse: slatted teak pergola over an outdoor L-lounge with glowing firepit table, plus a 3-stool sunset bar overlooking the pool.',
    items: ['Firepit Lounge', '3-Stool Sunset Bar', 'Clockwise Stair Penthouse'],
  },
];

export interface VastuCheckItem {
  element: string;
  direction: string;
  status: string;
  detail: string;
}

export const VASTU_CHECKS: VastuCheckItem[] = [
  {
    element: 'Main Entrance & Porch',
    direction: 'North (Kubera)',
    status: 'Aligned',
    detail: 'Centered North entry doors welcoming morning & northern light.',
  },
  {
    element: 'Mandir Sanctuary',
    direction: 'North-East (Ishanya)',
    status: 'Aligned',
    detail: 'East-facing altar; zero shared washroom walls or stairs overhead.',
  },
  {
    element: 'Swimming Pool & Courtyard',
    direction: 'North-East (Water)',
    status: 'Aligned',
    detail: 'Recessed water body positioned in NE courtyard, sloped open & light.',
  },
  {
    element: 'Indian Kitchen & Pantry',
    direction: 'South-East (Agneya)',
    status: 'Aligned',
    detail: 'Cook faces East at gas hob; water sink separated on North counter.',
  },
  {
    element: "Master & Parents' Suites",
    direction: 'South-West (Nairutya)',
    status: 'Aligned',
    detail: 'Heavy SW massing with bed headboards firmly on the South wall.',
  },
  {
    element: 'Dog-Leg Staircase',
    direction: 'South (Clockwise)',
    status: 'Aligned',
    detail: 'Clockwise climb (S → W → N) outside NE & center Brahmasthan.',
  },
  {
    element: 'All 5 Washrooms',
    direction: 'NW & SE Shafts',
    status: 'Aligned',
    detail: 'Stacked vertically in NW/SE corners with N-S toilet orientation.',
  },
  {
    element: 'Car & Bike Parking',
    direction: 'North-West (Vayuvya)',
    status: 'Aligned',
    detail: 'Covered NW driveway bay keeping NE completely open & uncluttered.',
  },
];

export interface AreaSummaryRow {
  label: string;
  dimensions: string;
  areaSqft: string;
  notes: string;
}

export const AREA_SUMMARY = {
  plotSqft: '4,650 sq.ft.',
  plotDims: '59 ft × 79 ft (18 m × 24 m · North-Facing)',
  builtUpSqft: '4,600 sq.ft.',
  openTerraceSqft: '1,420 sq.ft.',
  courtyardPoolSqft: '1,550 sq.ft.',
  rows: [
    {
      label: 'North Entry + NW Car & Bike Bay',
      dimensions: '33 ft × 31 ft',
      areaSqft: '~1,040 sq.ft.',
      notes: 'Pillared gates, North porch, 1 car + 2 bikes carport',
    },
    {
      label: 'NE Courtyard + Recessed Pool',
      dimensions: '25 ft × 31 ft',
      areaSqft: '~1,550 sq.ft.',
      notes: '6m × 5.2m recessed pool, submerged steps, teak deck & lawn',
    },
    {
      label: 'Ground Floor (Enclosed)',
      dimensions: '50 ft × 31 ft',
      areaSqft: '~1,535 sq.ft.',
      notes: 'NE Mandir, SE Dry + Closed Kitchen + Pantry, Brahmasthan Dining, SW Living, NW Bath, Clockwise Stair',
    },
    {
      label: '1st Floor (Enclosed)',
      dimensions: '50 ft × 31 ft',
      areaSqft: '~1,535 sq.ft.',
      notes: "SW Parents' Suite + NW Bath + Closet, East Children's Suite + SE Bath, Gallery",
    },
    {
      label: '2nd Floor (Enclosed + Balcony)',
      dimensions: '50 ft × 31 ft + Balcony',
      areaSqft: '~1,725 sq.ft.',
      notes: 'SW Master + Tub Bath + NE Pool Balcony, East Study + Gaming + SE Bath',
    },
    {
      label: 'Rooftop Terrace (Open + Penthouse)',
      dimensions: '50 ft × 31 ft',
      areaSqft: '~1,420 sq.ft. + 115',
      notes: 'Pergola firepit lounge, 3-stool sunset bar, glass parapet',
    },
  ] as AreaSummaryRow[],
};
