export type GeographySimMode =
  | 'contour_terrain_3d'
  | 'tectonics_volcano_3d'
  | 'earth_seasons_3d'
  | 'river_rainfall_3d';

export interface GeographyModeMeta {
  id: GeographySimMode;
  shortTitle: string;
  fullTitle: string;
  formLevel: string;
  nectaFocus: string;
  summary: string;
}

export const GEOGRAPHY_SIM_MODES: GeographyModeMeta[] = [
  {
    id: 'contour_terrain_3d',
    shortTitle: '1. 3D Relief & Contours',
    fullTitle: '3D Relief Terrain, Contour Slice Projector & Intervisibility Lab',
    formLevel: 'Form 3–4 (NECTA Map Reading Qn 6)',
    nectaFocus:
      '3D Mountain-to-2D Contour Projection · 6-Figure Grid Ref · Forward/Back Bearing · Gradient & 3D Line-of-Sight Intervisibility',
    summary:
      'Morph a 3D East African mountain block into a 2D contour sheet, slide a glowing 3D elevation laser plane from 100 m to 800 m, and test 3D line-of-sight intervisibility and relief cross-sections between peaks A and B.',
  },
  {
    id: 'tectonics_volcano_3d',
    shortTitle: '2. 3D Rift Valley & Volcano',
    fullTitle: '3D Crustal Block: Folding, East African Rift Valley, Horst & Vulcanicity',
    formLevel: 'Form 3 (Internal Earth Forces)',
    nectaFocus:
      'Anticline/Syncline Folding · Tensional Rift Valley (Graben) · Horst Block Mountain · Intrusive Batholith/Dyke/Sill & 3D Volcano',
    summary:
      'Deform a multi-layered 3D geological crust block under compressional and tensional forces to build anticlines, the East African Rift Valley, Horst block mountains, and an erupting 3D cutaway composite volcano with glowing magma chambers, dykes, and sills.',
  },
  {
    id: 'earth_seasons_3d',
    shortTitle: '3. 3D Earth, Time & Eclipses',
    fullTitle: '3D Earth Rotation, Longitude Time (E.G.A./W.L.S.), Seasons & Eclipses',
    formLevel: 'Form 1 (The Earth & Solar System)',
    nectaFocus:
      '23.5° Axial Tilt · Day/Night Terminator · 15° = 1 Hour Local Time · Solstices & Equinoxes · 3D Solar & Lunar Eclipse Umbra Cone',
    summary:
      'Rotate a 3D Earth tilted at 23.5° to watch day/night cross Africa, compare local time between any two longitudes (1° = 4 min), orbit through Solstices and Equinoxes, and inspect 3D Solar and Lunar eclipse shadow cones.',
  },
  {
    id: 'river_rainfall_3d',
    shortTitle: '4. 3D River Basin & Orographic Rain',
    fullTitle: '3D River Basin (Waterfall, Meander, Ox-Bow & Delta) + Orographic Rain Shadow',
    formLevel: 'Form 1, 3 & 4 (External Forces & Climate)',
    nectaFocus:
      'Youthful Waterfall & Plunge Pool · Mature Meander Cliff/Slip-Off · Old-Stage Ox-Bow Cut-Off & Delta · Windward Relief Rain vs Leeward Rain Shadow',
    summary:
      'Orbit a living 3D drainage basin from highland waterfall and plunge pool through meandering ox-bow lake cut-off to a coastal delta, while moist ocean winds rise over the mountain to condense rain on the windward slope and create a dry leeward rain shadow.',
  },
];

/**
 * Generates elevation in meters (100m to 820m) at any Easting (32..40) and Northing (60..68)
 * on our 1:50,000 East African topographic terrain block ("KILIMA SHEET 124/2").
 */
export function getTopoElevationAt(easting: number, northing: number): number {
  // Primary peak (Mt. Kilima Trig Station Δ 785m) around (34.4, 65.6)
  const dx1 = easting - 34.4;
  const dy1 = northing - 65.6;
  const hill1 = 560 * Math.exp(-(dx1 * dx1 * 0.42 + dy1 * dy1 * 0.48));

  // Secondary ridge (Mwanga Hill 640m) around (38.0, 65.2)
  const dx2 = easting - 38.0;
  const dy2 = northing - 65.2;
  const hill2 = 410 * Math.exp(-(dx2 * dx2 * 0.38 + dy2 * dy2 * 0.42));

  // Southern spur around (35.8, 62.0)
  const dx3 = easting - 35.8;
  const dy3 = northing - 62.0;
  const hill3 = 230 * Math.exp(-(dx3 * dx3 * 0.4 + dy3 * dy3 * 0.5));

  // River valley depression running from N (36.2, 68) to SSW (35.5, 60)
  const riverAxis = 36.0 + (northing - 64) * 0.08;
  const distToRiver = Math.abs(easting - riverAxis);
  const valleyCut = -110 * Math.exp(-(distToRiver * distToRiver * 1.1));

  // Base plain elevation sloping gently southwards
  const base = 220 + (northing - 60) * 14;
  return Math.max(100, Math.round(base + hill1 + hill2 + hill3 + valleyCut));
}

export function getCompass16Direction(deg: number): string {
  const dirs = [
    'N',
    'NNE',
    'NE',
    'ENE',
    'E',
    'ESE',
    'SE',
    'SSE',
    'S',
    'SSW',
    'SW',
    'WSW',
    'W',
    'WNW',
    'NW',
    'NNW',
  ];
  const idx = Math.round((((deg % 360) + 360) % 360) / 22.5) % 16;
  return dirs[idx];
}

export function formatGridRef(easting: number, northing: number): {
  fourFig: string;
  sixFig: string;
  eMain: string;
  eTenth: number;
  nMain: string;
  nTenth: number;
} {
  const clampedE = Math.max(32, Math.min(39.99, easting));
  const clampedN = Math.max(60, Math.min(67.99, northing));
  const eFloor = Math.floor(clampedE);
  const nFloor = Math.floor(clampedN);
  const eTenth = Math.min(9, Math.floor((clampedE - eFloor) * 10 + 0.001));
  const nTenth = Math.min(9, Math.floor((clampedN - nFloor) * 10 + 0.001));
  const eMain = String(eFloor).padStart(2, '0');
  const nMain = String(nFloor).padStart(2, '0');
  return {
    fourFig: `${eMain}${nMain}`,
    sixFig: `${eMain}${eTenth}${nMain}${nTenth}`,
    eMain,
    eTenth,
    nMain,
    nTenth,
  };
}
