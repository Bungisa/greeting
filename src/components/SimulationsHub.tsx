import React, { Suspense, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Atom,
  BookOpen,
  Box,
  Compass,
  Dna,
  FlaskConical,
  Gauge,
  Globe,
  Heart,
  Leaf,
  Lightbulb,
  Microscope,
  Search,
  Sigma,
  Sparkles,
  TrendingUp,
  Waves,
  Zap,
} from 'lucide-react';
import type { DiagramPreset } from './InteractiveDiagramLab';
import type { VirtualLabSubMode, VirtualLabSubject } from './VirtualScienceLab';
import type { GeographySimMode } from './geographySimulationsData';
import { TIE_CURRICULUM_SUBJECTS } from '../data/curriculumData';

// Static studio 3D preview renders for every simulation card
import imgMitosis3D from '../assets/images/sim_mitosis_3d_1795215064560.jpg';
import imgPhotosynthesis from '../assets/images/sim_photosynthesis_1795215064101.jpg';
import imgOhmCircuit from '../assets/images/sim_ohm_circuit_1795215064440.jpg';
import imgOhmRheostat from '../assets/images/sim_ohm_rheostat_1795215064682.jpg';
import imgPendulum from '../assets/images/sim_pendulum_1795215117886.jpg';
import imgTitrationCurve from '../assets/images/sim_titration_curve_1795215118317.jpg';
import imgTitrationLab from '../assets/images/sim_titration_lab_1795215117250.jpg';
import imgQualitativeSalt from '../assets/images/sim_qualitative_salt_1795215117515.jpg';
import imgPlantOsmosis3D from '../assets/images/sim_plant_osmosis_3d_1795279369839.jpg';
import imgHumanHeart3D from '../assets/images/sim_human_heart_3d_1795283136171.jpg';
import imgSolidFigures3D from '../assets/images/sim_3d_figures_nets_1795692464162.jpg';
import imgGraphSketcherXY from '../assets/images/sim_graph_sketcher_xy_1795697295076.jpg';
import imgGeoContour3D from '../assets/images/sim_geo_contour_3d_1796245169900.jpg';
import imgGeoTectonics3D from '../assets/images/sim_geo_tectonics_3d_1796245172101.jpg';
import imgGeoEarthSeasons3D from '../assets/images/sim_geo_earth_seasons_3d_1796245174738.jpg';
import imgGeoRiversWeather3D from '../assets/images/sim_geo_rivers_weather_3d_1796245174050.jpg';
import imgMathGeometryCircles from '../assets/images/sim_math_geometry_circles_1796141599902.jpg';
import imgMathProbabilityStats from '../assets/images/sim_math_probability_stats_1796141601357.jpg';
import imgMathEarthSphere3D from '../assets/images/sim_math_earth_sphere_3d_1796146383362.jpg';
import imgMathBearingsElevation3D from '../assets/images/sim_math_bearings_elevation_3d_1796146384523.jpg';
import imgChemElectrolysis3D from '../assets/images/sim_chem_electrolysis_3d_1796247359316.jpg';
import imgMathSimultaneousSub3D from '../assets/images/sim_math_simultaneous_substitution_3d_1796287120275.jpg';

function lazyWithRetry<T extends React.ComponentType<any>>(
  factory: () => Promise<{ default: T }>
): React.LazyExoticComponent<T> {
  return React.lazy(() =>
    factory().catch(
      () =>
        new Promise<{ default: T }>((resolve, reject) => {
          setTimeout(() => {
            factory().then(resolve).catch(reject);
          }, 350);
        })
    )
  );
}

const GeographySimulationSuite = lazyWithRetry(() =>
  import('./GeographySimulationSuite').then((m) => ({ default: m.GeographySimulationSuite }))
);
const SmartMathStudio = lazyWithRetry(() =>
  import('./SmartMathStudio').then((m) => ({ default: m.SmartMathStudio }))
);
const TeacherSimulationSuggestModal = lazyWithRetry(() =>
  import('./TeacherSimulationSuggestModal').then((m) => ({ default: m.TeacherSimulationSuggestModal }))
);
const InteractiveDiagramLab = lazyWithRetry(() =>
  import('./InteractiveDiagramLab').then((m) => ({ default: m.InteractiveDiagramLab }))
);
const VirtualScienceLab = lazyWithRetry(() =>
  import('./VirtualScienceLab').then((m) => ({ default: m.VirtualScienceLab }))
);
const Mitosis3DSimulation = lazyWithRetry(() =>
  import('./Mitosis3DSimulation').then((m) => ({ default: m.Mitosis3DSimulation }))
);
const OhmsLaw3DSimulation = lazyWithRetry(() =>
  import('./OhmsLaw3DSimulation').then((m) => ({ default: m.OhmsLaw3DSimulation }))
);
const Titration3DSimulation = lazyWithRetry(() =>
  import('./Titration3DSimulation').then((m) => ({ default: m.Titration3DSimulation }))
);
const Photosynthesis3DSimulation = lazyWithRetry(() =>
  import('./Photosynthesis3DSimulation').then((m) => ({ default: m.Photosynthesis3DSimulation }))
);
const Pendulum3DSimulation = lazyWithRetry(() =>
  import('./Pendulum3DSimulation').then((m) => ({ default: m.Pendulum3DSimulation }))
);
const Osmosis3DSimulation = lazyWithRetry(() =>
  import('./Osmosis3DSimulation').then((m) => ({ default: m.Osmosis3DSimulation }))
);
const Heart3DSimulation = lazyWithRetry(() =>
  import('./Heart3DSimulation').then((m) => ({ default: m.Heart3DSimulation }))
);
const SolidFigures3DSimulation = lazyWithRetry(() =>
  import('./SolidFigures3DSimulation').then((m) => ({ default: m.SolidFigures3DSimulation }))
);
const MathEuclideanGeometryLab = lazyWithRetry(() =>
  import('./MathEuclideanGeometryLab').then((m) => ({ default: m.MathEuclideanGeometryLab }))
);
const MathProbabilityStatsLab = lazyWithRetry(() =>
  import('./MathProbabilityStatsLab').then((m) => ({ default: m.MathProbabilityStatsLab }))
);
const MathEarthSphereLab = lazyWithRetry(() =>
  import('./MathEarthSphereLab').then((m) => ({ default: m.MathEarthSphereLab }))
);
const MathBearingsElevationLab = lazyWithRetry(() =>
  import('./MathBearingsElevationLab').then((m) => ({ default: m.MathBearingsElevationLab }))
);
const Electrolysis3DSimulation = lazyWithRetry(() =>
  import('./Electrolysis3DSimulation').then((m) => ({ default: m.Electrolysis3DSimulation }))
);
const QualitativeAnalysis3DSimulation = lazyWithRetry(() =>
  import('./QualitativeAnalysis3DSimulation').then((m) => ({
    default: m.QualitativeAnalysis3DSimulation,
  }))
);
const SimultaneousSubstitution3DSimulation = lazyWithRetry(() =>
  import('./SimultaneousSubstitution3DSimulation').then((m) => ({
    default: m.SimultaneousSubstitution3DSimulation,
  }))
);

export type SimulationSubjectKey = 'biology' | 'physics' | 'chemistry' | 'mathematics' | 'geography';

export interface SimulationItem {
  id: string;
  title: string;
  shortDesc: string;
  subject: SimulationSubjectKey;
  subtopicId: string;
  subtopicLabel: string;
  categoryTag: '3D VISUALISATION' | 'QUANTITATIVE LAB' | 'INTERACTIVE DIAGRAM';
  previewImage: string;
  engine:
    | 'diagram'
    | 'lab'
    | 'mitosis3d'
    | 'ohms3d'
    | 'titration3d'
    | 'photosynthesis3d'
    | 'pendulum3d'
    | 'osmosis3d'
    | 'heart3d'
    | 'solids3d'
    | 'smartmath'
    | 'geometry2d'
    | 'probstats'
    | 'earthsphere3d'
    | 'bearings3d'
    | 'electrolysis3d'
    | 'qualitative3d'
    | 'simultaneous3d'
    | 'geography';
  diagramPreset?: DiagramPreset;
  labSubject?: VirtualLabSubject;
  labSubMode?: VirtualLabSubMode;
  geoMode?: GeographySimMode;
  has3D?: boolean;
  keywords: string[];
}

export interface SimulationsHubProps {
  darkMode?: boolean;
  activeClass: string;
  onChangeClass: (newClass: string) => void;
  activeSubject?: string;
  initialDiagramPreset?: DiagramPreset;
  initialTab?: 'diagrams' | 'labs';
  onLaunchPracticalQuiz?: (cls: string, subject: string, topic: string) => void;
  onBackToHome?: () => void;
}

interface SubjectMeta {
  key: SimulationSubjectKey;
  label: string;
  accentHex: string;
  lightAccentHex: string;
  topBarClass: string;
  textActiveDark: string;
  textActiveLight: string;
  borderActiveDark: string;
  borderActiveLight: string;
  iconBgDark: string;
  iconBgLight: string;
  iconColorDark: string;
  iconColorLight: string;
  renderIcon: (className?: string) => React.ReactNode;
}

const SUBJECT_META: SubjectMeta[] = [
  {
    key: 'biology',
    label: 'Biology',
    accentHex: '#22d3ee',
    lightAccentHex: '#0891b2',
    topBarClass: 'from-cyan-400 via-teal-400 to-cyan-500',
    textActiveDark: 'text-cyan-300',
    textActiveLight: 'text-cyan-700',
    borderActiveDark: 'border-cyan-400/60 shadow-[0_0_24px_-8px_rgba(34,211,238,0.45)]',
    borderActiveLight: 'border-cyan-500/70 shadow-md shadow-cyan-500/10',
    iconBgDark: 'bg-cyan-500/10 border-cyan-400/20',
    iconBgLight: 'bg-cyan-50 border-cyan-200',
    iconColorDark: 'text-cyan-300',
    iconColorLight: 'text-cyan-600',
    renderIcon: (cls = 'w-5 h-5') => <Dna className={cls} />,
  },
  {
    key: 'physics',
    label: 'Physics',
    accentHex: '#38bdf8',
    lightAccentHex: '#0284c7',
    topBarClass: 'from-sky-400 via-cyan-400 to-indigo-500',
    textActiveDark: 'text-sky-300',
    textActiveLight: 'text-sky-700',
    borderActiveDark: 'border-sky-400/60 shadow-[0_0_24px_-8px_rgba(56,189,248,0.45)]',
    borderActiveLight: 'border-sky-500/70 shadow-md shadow-sky-500/10',
    iconBgDark: 'bg-sky-500/10 border-sky-400/20',
    iconBgLight: 'bg-sky-50 border-sky-200',
    iconColorDark: 'text-sky-300',
    iconColorLight: 'text-sky-600',
    renderIcon: (cls = 'w-5 h-5') => <Atom className={cls} />,
  },
  {
    key: 'chemistry',
    label: 'Chemistry',
    accentHex: '#34d399',
    lightAccentHex: '#059669',
    topBarClass: 'from-emerald-400 via-teal-400 to-green-500',
    textActiveDark: 'text-emerald-300',
    textActiveLight: 'text-emerald-700',
    borderActiveDark: 'border-emerald-400/60 shadow-[0_0_24px_-8px_rgba(52,211,153,0.45)]',
    borderActiveLight: 'border-emerald-500/70 shadow-md shadow-emerald-500/10',
    iconBgDark: 'bg-emerald-500/10 border-emerald-400/20',
    iconBgLight: 'bg-emerald-50 border-emerald-200',
    iconColorDark: 'text-emerald-300',
    iconColorLight: 'text-emerald-600',
    renderIcon: (cls = 'w-5 h-5') => <FlaskConical className={cls} />,
  },
  {
    key: 'mathematics',
    label: 'Mathematics',
    accentHex: '#fbbf24',
    lightAccentHex: '#d97706',
    topBarClass: 'from-amber-400 via-yellow-400 to-orange-400',
    textActiveDark: 'text-amber-300',
    textActiveLight: 'text-amber-700',
    borderActiveDark: 'border-amber-400/60 shadow-[0_0_24px_-8px_rgba(251,191,36,0.45)]',
    borderActiveLight: 'border-amber-500/70 shadow-md shadow-amber-500/10',
    iconBgDark: 'bg-amber-500/10 border-amber-400/20',
    iconBgLight: 'bg-amber-50 border-amber-200',
    iconColorDark: 'text-amber-300',
    iconColorLight: 'text-amber-600',
    renderIcon: (cls = 'w-5 h-5') => <Sigma className={cls} />,
  },
  {
    key: 'geography',
    label: 'Geography',
    accentHex: '#2dd4bf',
    lightAccentHex: '#0d9488',
    topBarClass: 'from-teal-400 via-emerald-400 to-cyan-500',
    textActiveDark: 'text-teal-300',
    textActiveLight: 'text-teal-700',
    borderActiveDark: 'border-teal-400/60 shadow-[0_0_24px_-8px_rgba(45,212,191,0.45)]',
    borderActiveLight: 'border-teal-500/70 shadow-md shadow-teal-500/10',
    iconBgDark: 'bg-teal-500/10 border-teal-400/20',
    iconBgLight: 'bg-teal-50 border-teal-200',
    iconColorDark: 'text-teal-300',
    iconColorLight: 'text-teal-600',
    renderIcon: (cls = 'w-5 h-5') => <Globe className={cls} />,
  },
];

const SIMULATION_CATALOG: SimulationItem[] = [
  // BIOLOGY (4)
  {
    id: 'bio-heart-3d',
    title: 'Human Heart & Double Circulation',
    shortDesc:
      'Explore a beating 3D 4-chamber cutaway heart with animated tricuspid, bicuspid and semilunar valves, oxygenated/deoxygenated blood streams, live ECG and LUB–DUB sound.',
    subject: 'biology',
    subtopicId: 'bio_circulation',
    subtopicLabel: 'Human Circulation & Physiology',
    categoryTag: '3D VISUALISATION',
    previewImage: imgHumanHeart3D,
    engine: 'heart3d',
    has3D: true,
    keywords: [
      'heart',
      'circulation',
      'double circulation',
      'aorta',
      'vena cava',
      'pulmonary',
      'ventricle',
      'atrium',
      'valve',
      'ecg',
      'blood',
      '3d',
    ],
  },
  {
    id: 'bio-mitosis-3d',
    title: 'Mitosis & Cell Division',
    shortDesc:
      'One living 3D cell followed through interphase, prophase, metaphase, anaphase, telophase and cytokinesis. Play, pause or drag to any moment.',
    subject: 'biology',
    subtopicId: 'bio_division',
    subtopicLabel: 'Cell Division',
    categoryTag: '3D VISUALISATION',
    previewImage: imgMitosis3D,
    engine: 'mitosis3d',
    has3D: true,
    keywords: [
      'mitosis',
      'cell division',
      'prophase',
      'metaphase',
      'anaphase',
      'telophase',
      'cytokinesis',
      'chromosome',
      'chromatid',
      'spindle',
      'diploid',
      '3d',
    ],
  },
  {
    id: 'bio-photosynthesis',
    title: 'Photosynthesis & Vascular Flow',
    shortDesc:
      'Explore a 3D leaf cross-section with palisade chloroplasts, clickable guard cells, xylem water flow, phloem glucose export and limiting factors.',
    subject: 'biology',
    subtopicId: 'bio_energy',
    subtopicLabel: 'Energy & Transport in Plants',
    categoryTag: '3D VISUALISATION',
    previewImage: imgPhotosynthesis,
    engine: 'photosynthesis3d',
    diagramPreset: 'bio_photosynthesis',
    has3D: true,
    keywords: ['photosynthesis', 'xylem', 'phloem', 'leaf', 'chloroplast', 'stomata', 'co2', 'light', 'glucose', '3d'],
  },
  {
    id: 'bio-osmosis-3d',
    title: 'Plant Cell Osmosis & Plasmolysis',
    shortDesc:
      'Immerse a 3D plant cell in hypotonic, isotonic and hypertonic sucrose solutions. Watch H₂O flow, vacuole swelling, membrane retraction and live % mass change curves.',
    subject: 'biology',
    subtopicId: 'bio_cells',
    subtopicLabel: 'Cells & Osmosis',
    categoryTag: '3D VISUALISATION',
    previewImage: imgPlantOsmosis3D,
    engine: 'osmosis3d',
    has3D: true,
    keywords: [
      'osmosis',
      'plant cell',
      'turgid',
      'flaccid',
      'plasmolysis',
      'vacuole',
      'water potential',
      'sucrose',
      'membrane',
      'cell wall',
      '3d',
    ],
  },

  // PHYSICS (2 — Multi-Bench 3D Flagship Labs)
  {
    id: 'phys-ohm-diagram',
    title: "Ohm's Law & Rheostat V–I Bench",
    shortDesc:
      'Step through open and closed DC circuits in 3D, click the switch, dial or resistor directly, slide the 3D laboratory rheostat, log ammeter/voltmeter readings and deduce resistance R from the V–I gradient.',
    subject: 'physics',
    subtopicId: 'phys_electricity',
    subtopicLabel: 'Electricity & Circuits',
    categoryTag: '3D VISUALISATION',
    previewImage: imgOhmCircuit,
    engine: 'ohms3d',
    has3D: true,
    keywords: ['ohm', 'circuit', 'rheostat', 'voltage', 'current', 'resistance', 'ammeter', 'voltmeter', 'slope', 'power', '3d'],
  },
  {
    id: 'phys-pendulum',
    title: 'Simple Pendulum & Gravity g',
    shortDesc:
      'Release a 3D brass bob across Earth, Moon and Mars gravity, watch live PE/KE energy bars, time swings and plot T² vs L to calculate g.',
    subject: 'physics',
    subtopicId: 'phys_mechanics',
    subtopicLabel: 'Mechanics & Oscillations',
    categoryTag: '3D VISUALISATION',
    previewImage: imgPendulum,
    engine: 'pendulum3d',
    has3D: true,
    keywords: ['pendulum', 'gravity', 'oscillation', 'period', 'mechanics', 'retort stand', 'graph', 'energy', '3d'],
  },

  // CHEMISTRY (3 — Multi-Bench 3D Flagship Labs)
  {
    id: 'chem-titration-diagram',
    title: 'Acid–Base Titration & Volumetric Analysis',
    shortDesc:
      'Step through pipetting, zoomed 3D meniscus reading, burette tap control, Methyl Orange / Phenolphthalein indicator end-point detection, live pH curve and concordant titre molarity calculations.',
    subject: 'chemistry',
    subtopicId: 'chem_volumetric',
    subtopicLabel: 'Volumetric Analysis & Acids',
    categoryTag: '3D VISUALISATION',
    previewImage: imgTitrationCurve,
    engine: 'titration3d',
    diagramPreset: 'chem_titration',
    has3D: true,
    keywords: ['titration', 'volumetric', 'ph', 'acid', 'base', 'naoh', 'hcl', 'burette', 'pipette', 'meniscus', 'phenolphthalein', 'methyl orange', 'molarity', '3d'],
  },
  {
    id: 'chem-qualitative',
    title: '3D Qualitative Salt & Flame Analysis',
    shortDesc:
      '3-bench 3D chemistry lab: perform 3D Bunsen flame emission tests (Cu²⁺, Fe³⁺, Ca²⁺, Zn²⁺), add NaOH(aq) & NH₃(aq) drop-by-drop and in excess to observe 3D flocculent precipitates, test CO₃²⁻/SO₄²⁻/Cl⁻ anions, and identify Unknown Salt X.',
    subject: 'chemistry',
    subtopicId: 'chem_qualitative',
    subtopicLabel: 'Qualitative Salt Analysis',
    categoryTag: '3D VISUALISATION',
    previewImage: imgQualitativeSalt,
    engine: 'qualitative3d',
    has3D: true,
    keywords: ['qualitative', 'salt', 'flame test', 'bunsen', 'cation', 'anion', 'precipitate', 'naoh', 'ammonia', 'cuso4', 'fecl3', 'znso4', 'caco3', '3d'],
  },
  {
    id: 'chem-electrolysis-3d',
    title: '3D Electrolysis, Electroplating & Galvanic Cells',
    shortDesc:
      '3-bench 3D electrochemistry suite: step through CuSO₄, Brine & Molten PbBr₂ electrolysis with 3D ion migration, electroplate a 3D steel key with pure copper, and pair half-cells with a KNO₃ salt bridge in a 3D Galvanic Daniell Cell.',
    subject: 'chemistry',
    subtopicId: 'chem_electrochemistry',
    subtopicLabel: 'Electrochemistry & Ion Migration',
    categoryTag: '3D VISUALISATION',
    previewImage: imgChemElectrolysis3D,
    engine: 'electrolysis3d',
    has3D: true,
    keywords: [
      'electrolysis',
      'electroplating',
      'galvanic cell',
      'daniell cell',
      'salt bridge',
      'ion migration',
      'cation',
      'anion',
      'cathode',
      'anode',
      'copper sulphate',
      'cuso4',
      'brine',
      'nacl',
      'pbbr2',
      'faraday',
      '3d',
    ],
  },

  // MATHEMATICS
  {
    id: 'math-simultaneous-substitution-3d',
    title: '3D Simultaneous Equations by Substitution (Box-Swap & Balance Machine)',
    shortDesc:
      'Built for students who get stuck on substitution: see y as a 3D amber mystery box, physically swap the [y] box on a 3D balance scale for a glowing (2x + 1) tray, unpack brackets without missing terms, let the student test each move, or type any problem from your board.',
    subject: 'mathematics',
    subtopicId: 'math_algebra',
    subtopicLabel: 'Algebra & Simultaneous Equations',
    categoryTag: '3D VISUALISATION',
    previewImage: imgMathSimultaneousSub3D,
    engine: 'simultaneous3d',
    has3D: true,
    keywords: [
      'simultaneous',
      'simultaneous equations',
      'substitution',
      'substitute',
      'algebra',
      'linear equations',
      'two unknowns',
      'x and y',
      'brackets',
      'balance scale',
      '3d',
    ],
  },
  {
    id: 'math-smart-studio',
    title: 'Smart Math Studio: Graphing, Relations & Calculus',
    shortDesc:
      'One effortless math canvas: type any function, implicit conic, or polar curve with auto-sliders, dedicated Relations graphs (wanted region shaded), separate NECTA Linear Programming optimization, draggable tangent & integral area ∫, and a synced Trig Unit Circle.',
    subject: 'mathematics',
    subtopicId: 'math_functions',
    subtopicLabel: 'Graphing, Relations, Trig & Calculus',
    categoryTag: 'INTERACTIVE DIAGRAM',
    previewImage: imgGraphSketcherXY,
    engine: 'smartmath',
    has3D: false,
    keywords: [
      'graph',
      'desmos',
      'geogebra',
      'smart math',
      'xy plane',
      'cartesian',
      'straight line',
      'linear',
      'gradient',
      'slope',
      'intercept',
      'quadratic',
      'parabola',
      'vertex',
      'discriminant',
      'roots',
      'cubic',
      'polynomial',
      'inflection',
      'turning point',
      'relations',
      'relation',
      'wanted region',
      'linear programming',
      'inequality',
      'inequalities',
      'feasible region',
      'unwanted region',
      'objective function',
      'corner points',
      'rational',
      'asymptote',
      'asymptotes',
      'trigonometry',
      'unit circle',
      'sine',
      'cosine',
      'tangent',
      'degrees',
      'radians',
      'exponential',
      'logarithm',
      'inverse',
      'circle',
      'ellipse',
      'hyperbola',
      'conic',
      'conics',
      'modulus',
      'absolute value',
      'simultaneous',
      'intersection',
      'calculus',
      'derivative',
      'normal',
      'integral',
      'area under curve',
      'polar',
      'rose curve',
      'slider',
      'table of values',
      'mathematics',
    ],
  },
  {
    id: 'math-solid-figures-nets',
    title: '3D Figures, Nets & Plane–Line Intersections',
    shortDesc:
      'Manipulate 14 3D solids (Cube, Cuboid, Prisms, Pyramids, Tetrahedron, Cylinder, Cone, Sphere, Hemisphere): rotate, unfold 2D nets, resize dimensions, and explore Plane–Plane and Line–Plane 3D intersections.',
    subject: 'mathematics',
    subtopicId: 'math_3d_geometry',
    subtopicLabel: '3D Figures, Nets & Spatial Geometry',
    categoryTag: '3D VISUALISATION',
    previewImage: imgSolidFigures3D,
    engine: 'solids3d',
    has3D: true,
    keywords: [
      '3d',
      'three dimensional',
      'figures',
      'solids',
      'classification',
      'characteristics',
      'construction',
      'sketching',
      'net',
      'nets',
      'unfold',
      'cube',
      'cuboid',
      'pyramid',
      'triangular pyramid',
      'pentagonal pyramid',
      'hexagonal pyramid',
      'prism',
      'pentagonal prism',
      'hexagonal prism',
      'tetrahedron',
      'cylinder',
      'cone',
      'sphere',
      'hemisphere',
      'plane',
      'planes',
      'line',
      'intersection',
      'dihedral',
      'projection',
      'perpendicular',
      'parallel',
      'surface area',
      'volume',
      'geometry',
    ],
  },
  {
    id: 'math-euclidean-geometry',
    title: '2D Euclidean Geometry & Circle Theorems Sandbox',
    shortDesc:
      'Drag vertices directly on the canvas to visually prove circle theorems (Angle at Center, Thales Semicircle 90°, Cyclic Quadrilaterals, Alternate Segment, Same Segment) and explore Triangle Circumcenter, Incenter, Centroid, Orthocenter & Euler Line.',
    subject: 'mathematics',
    subtopicId: 'math_2d_geometry',
    subtopicLabel: 'Circle Theorems & 2D Geometry',
    categoryTag: 'INTERACTIVE DIAGRAM',
    previewImage: imgMathGeometryCircles,
    engine: 'geometry2d',
    has3D: false,
    keywords: [
      'geometry',
      'euclidean',
      'circle theorem',
      'circle theorems',
      'cyclic quadrilateral',
      'thales',
      'semicircle',
      'alternate segment',
      'tangent',
      'chord',
      'inscribed angle',
      'central angle',
      'triangle',
      'circumcenter',
      'incenter',
      'centroid',
      'orthocenter',
      'euler line',
      'mathematics',
    ],
  },
  {
    id: 'math-probability-stats',
    title: '3D Probability Experiments: Coins, Dice, Cards & Tree Diagram',
    shortDesc:
      'Perform live unpredictable 3D Coin Tosses, 1-Die & 2-Dice rolls, 52-Card Playing Deck draws, and a 3D Marble Box Probability Tree Diagram (With & Without Replacement)—plus Normal & Binomial distributions.',
    subject: 'mathematics',
    subtopicId: 'math_probability_stats',
    subtopicLabel: '3D Probability & Tree Diagrams',
    categoryTag: '3D VISUALISATION',
    previewImage: imgMathProbabilityStats,
    engine: 'probstats',
    has3D: true,
    keywords: [
      'probability',
      'statistics',
      '3d',
      'dice',
      'die',
      'coin',
      'playing cards',
      'deck of cards',
      'cards',
      'tree diagram',
      'replacement',
      'with replacement',
      'without replacement',
      'marbles',
      'balls',
      'box',
      'conditional probability',
      'normal distribution',
      'bell curve',
      'z score',
      'binomial',
      'mean',
      'standard deviation',
      'mathematics',
    ],
  },
  {
    id: 'math-earth-sphere-3d',
    title: 'Earth as a Sphere: 3D Globe Navigation',
    shortDesc:
      'Spin a 3D Earth globe, drop pins at any Latitude & Longitude, toggle X-Ray cutaway to see r = R cos θ inside the sphere, and fly a 3D plane along Great Circle vs Small Circle arcs with live km, nautical miles, and flight time.',
    subject: 'mathematics',
    subtopicId: 'math_spatial_nav',
    subtopicLabel: '3D Earth Sphere, Bearings & Elevation',
    categoryTag: '3D VISUALISATION',
    previewImage: imgMathEarthSphere3D,
    engine: 'earthsphere3d',
    has3D: true,
    keywords: [
      'earth as a sphere',
      'globe',
      'latitude',
      'longitude',
      'great circle',
      'small circle',
      'meridian',
      'parallel of latitude',
      'nautical miles',
      'r = R cos theta',
      'equator',
      'flight time',
      '3d',
      'mathematics',
      'necta',
    ],
  },
  {
    id: 'math-bearings-elevation-3d',
    title: '3D Bearings, Angles of Elevation & Depression',
    shortDesc:
      'Explore a 3D coastal lighthouse, research ship, compass rose, and twin-prop airplane: visualize Angles of Elevation & Depression (alternate angles) and sail 3-figure bearings (000°–360°) with back bearings and Cosine Rule solutions.',
    subject: 'mathematics',
    subtopicId: 'math_spatial_nav',
    subtopicLabel: '3D Earth Sphere, Bearings & Elevation',
    categoryTag: '3D VISUALISATION',
    previewImage: imgMathBearingsElevation3D,
    engine: 'bearings3d',
    has3D: true,
    keywords: [
      'bearings',
      'three figure bearings',
      'back bearing',
      'compass',
      'angle of elevation',
      'angle of depression',
      'lighthouse',
      'ship',
      'airplane',
      'trigonometry',
      'tangent',
      'cosine rule',
      'sine rule',
      '3d',
      'mathematics',
      'necta',
    ],
  },

  // GEOGRAPHY (4 — 100% Interactive 3D Spatial & Physical Geography Visualizations)
  {
    id: 'geo-contour-terrain-3d',
    title: '3D Relief Terrain, Contour Slice Projector & Intervisibility',
    shortDesc:
      'Morph a 3D East African mountain block into a 2D contour sheet, slide a glowing 3D elevation laser plane from 150 m to 750 m, and test 3D line-of-sight intervisibility, bearings, and relief cross-sections between peaks A and B.',
    subject: 'geography',
    subtopicId: 'geo_map_surveying',
    subtopicLabel: '3D Relief, Contours & Map Reading',
    categoryTag: '3D VISUALISATION',
    previewImage: imgGeoContour3D,
    engine: 'geography',
    geoMode: 'contour_terrain_3d',
    has3D: true,
    keywords: [
      'geography',
      '3d',
      'contour',
      'map reading',
      'topographic map',
      'grid reference',
      '6 figure',
      'bearing',
      'forward bearing',
      'back bearing',
      'cross section',
      'intervisibility',
      'gradient',
      'relief',
      'necta',
    ],
  },
  {
    id: 'geo-tectonics-volcano-3d',
    title: '3D Crustal Block: Rift Valley, Folding, Horst & Cutaway Volcano',
    shortDesc:
      'Deform a 5-layer 3D geological crust block under compressional and tensional forces to form anticlines, the East African Rift Valley (Graben), Horst block mountains, and an erupting 3D cutaway volcano with glowing batholith, dykes, sills, and laccoliths.',
    subject: 'geography',
    subtopicId: 'geo_landforms',
    subtopicLabel: '3D Internal Earth Forces & Vulcanicity',
    categoryTag: '3D VISUALISATION',
    previewImage: imgGeoTectonics3D,
    engine: 'geography',
    geoMode: 'tectonics_volcano_3d',
    has3D: true,
    keywords: [
      'geography',
      '3d',
      'folding',
      'faulting',
      'rift valley',
      'graben',
      'horst',
      'block mountain',
      'anticline',
      'syncline',
      'vulcanicity',
      'volcano',
      'batholith',
      'sill',
      'dyke',
      'laccolith',
      'earthquake',
    ],
  },
  {
    id: 'geo-earth-seasons-3d',
    title: '3D Earth Rotation, Longitude Time (E.G.A./W.L.S.), Seasons & Eclipses',
    shortDesc:
      'Rotate a 3D Earth tilted at 23.5° to watch the day/night terminator cross Africa, calculate local time between any two longitudes (15° = 1 hr, 1° = 4 min), switch through Solstices and Equinoxes, and inspect 3D Solar and Lunar eclipse shadow cones.',
    subject: 'geography',
    subtopicId: 'geo_earth_climate',
    subtopicLabel: '3D Earth Movements, Time & Eclipses',
    categoryTag: '3D VISUALISATION',
    previewImage: imgGeoEarthSeasons3D,
    engine: 'geography',
    geoMode: 'earth_seasons_3d',
    has3D: true,
    keywords: [
      'geography',
      '3d',
      'earth',
      'rotation',
      'revolution',
      'longitude',
      'local time',
      'greenwich',
      'seasons',
      'solstice',
      'equinox',
      'eclipse',
      'solar eclipse',
      'lunar eclipse',
    ],
  },
  {
    id: 'geo-river-rainfall-3d',
    title: '3D River Basin (Waterfall, Ox-Bow Lake & Delta) + Orographic Rain',
    shortDesc:
      'Orbit a 3D drainage basin from a highland waterfall and plunge pool through a winding meander that cuts off into an Ox-Bow Lake and coastal delta, while moist winds condense rain on the windward slope and leave a dry leeward rain shadow.',
    subject: 'geography',
    subtopicId: 'geo_landforms',
    subtopicLabel: '3D River Systems & Orographic Climate',
    categoryTag: '3D VISUALISATION',
    previewImage: imgGeoRiversWeather3D,
    engine: 'geography',
    geoMode: 'river_rainfall_3d',
    has3D: true,
    keywords: [
      'geography',
      '3d',
      'river',
      'waterfall',
      'plunge pool',
      'meander',
      'ox bow lake',
      'floodplain',
      'delta',
      'orographic',
      'relief rainfall',
      'rain shadow',
      'windward',
      'leeward',
    ],
  },
];

function getSubtopicIcon(subtopicId: string) {
  switch (subtopicId) {
    case 'bio_circulation':
      return <Heart className="w-4 h-4 text-rose-500" />;
    case 'bio_division':
      return <Dna className="w-4 h-4 text-pink-500" />;
    case 'bio_energy':
      return <Leaf className="w-4 h-4 text-emerald-500" />;
    case 'bio_cells':
      return <Microscope className="w-4 h-4 text-cyan-500" />;
    case 'phys_electricity':
      return <Zap className="w-4 h-4 text-amber-500" />;
    case 'phys_mechanics':
      return <Gauge className="w-4 h-4 text-sky-500" />;
    case 'chem_volumetric':
      return <FlaskConical className="w-4 h-4 text-emerald-500" />;
    case 'chem_qualitative':
      return <Sparkles className="w-4 h-4 text-teal-500" />;
    case 'chem_electrochemistry':
      return <Zap className="w-4 h-4 text-emerald-500" />;
    case 'math_functions':
      return <TrendingUp className="w-4 h-4 text-amber-500" />;
    case 'math_trig':
      return <Waves className="w-4 h-4 text-violet-500" />;
    case 'math_3d_geometry':
      return <Box className="w-4 h-4 text-amber-500" />;
    case 'math_2d_geometry':
      return <Compass className="w-4 h-4 text-sky-500" />;
    case 'math_probability_stats':
      return <Gauge className="w-4 h-4 text-sky-500" />;
    case 'math_spatial_nav':
      return <Globe className="w-4 h-4 text-amber-500" />;
    case 'geo_map_surveying':
      return <Compass className="w-4 h-4 text-teal-500" />;
    case 'geo_earth_climate':
      return <Globe className="w-4 h-4 text-sky-500" />;
    case 'geo_landforms':
      return <Waves className="w-4 h-4 text-amber-500" />;
    case 'geo_stats_soil':
      return <TrendingUp className="w-4 h-4 text-emerald-500" />;
    default:
      return <BookOpen className="w-4 h-4 text-slate-400" />;
  }
}

function getCardMedallionIcon(subject: SimulationSubjectKey) {
  switch (subject) {
    case 'biology':
      return <Dna className="w-4 h-4" />;
    case 'physics':
      return <Zap className="w-4 h-4" />;
    case 'chemistry':
      return <FlaskConical className="w-4 h-4" />;
    case 'mathematics':
      return <Sigma className="w-4 h-4" />;
    case 'geography':
      return <Globe className="w-4 h-4" />;
  }
}

export const SimulationsHub: React.FC<SimulationsHubProps> = ({
  darkMode = false,
  activeClass,
  onChangeClass,
  activeSubject,
  onLaunchPracticalQuiz,
  onBackToHome,
}) => {
  const [selectedSubject, setSelectedSubject] = useState<'all' | SimulationSubjectKey>('all');
  const [selectedSubtopic, setSelectedSubtopic] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeSimulationId, setActiveSimulationId] = useState<string | null>(null);
  const [suggestModalOpen, setSuggestModalOpen] = useState<boolean>(false);

  const activeSimulation = useMemo(
    () => SIMULATION_CATALOG.find((s) => s.id === activeSimulationId) || null,
    [activeSimulationId]
  );

  // Sync browser/phone back button and global step-back event cleanly
  useEffect(() => {
    const onPopState = () => {
      setActiveSimulationId(null);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const onSimStepBack = (e: Event) => {
      if (activeSimulationId) {
        e.preventDefault();
        setActiveSimulationId(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (onBackToHome) {
        e.preventDefault();
        onBackToHome();
      }
    };
    window.addEventListener('elimika-sim-step-back', onSimStepBack);
    return () => window.removeEventListener('elimika-sim-step-back', onSimStepBack);
  }, [activeSimulationId, onBackToHome]);

  const openSimulation = (simId: string) => {
    setActiveSimulationId(simId);
    try {
      window.history.pushState({ elimikaSimId: simId }, '');
    } catch {
      // ignore history errors in sandboxed iframes
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeSimulation = () => {
    setActiveSimulationId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectSubject = (subj: 'all' | SimulationSubjectKey) => {
    setSelectedSubject(subj);
    setSelectedSubtopic('all');
    if (activeSimulationId) {
      setActiveSimulationId(null);
    }
  };

  // Counts per subject
  const subjectCounts = useMemo(() => {
    const counts: Record<SimulationSubjectKey, number> = {
      biology: 0,
      physics: 0,
      chemistry: 0,
      mathematics: 0,
      geography: 0,
    };
    for (const item of SIMULATION_CATALOG) {
      counts[item.subject] += 1;
    }
    return counts;
  }, []);

  // Items matching selected subject + search query
  const subjectFilteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SIMULATION_CATALOG.filter((item) => {
      if (selectedSubject !== 'all' && item.subject !== selectedSubject) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.shortDesc.toLowerCase().includes(q) ||
        item.subtopicLabel.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q) ||
        item.keywords.some((k) => k.includes(q))
      );
    });
  }, [selectedSubject, searchQuery]);

  // Subtopic filter chips derived dynamically from matching items
  const subtopicChips = useMemo(() => {
    const map = new Map<
      string,
      { id: string; label: string; count: number; subject: SimulationSubjectKey }
    >();
    for (const item of subjectFilteredItems) {
      const existing = map.get(item.subtopicId);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(item.subtopicId, {
          id: item.subtopicId,
          label: item.subtopicLabel,
          count: 1,
          subject: item.subject,
        });
      }
    }
    return Array.from(map.values());
  }, [subjectFilteredItems]);

  // Grouped sections for display
  const groupedSections = useMemo(() => {
    const items =
      selectedSubtopic === 'all'
        ? subjectFilteredItems
        : subjectFilteredItems.filter((i) => i.subtopicId === selectedSubtopic);

    const groups = new Map<
      string,
      {
        subtopicId: string;
        subtopicLabel: string;
        subject: SimulationSubjectKey;
        items: SimulationItem[];
      }
    >();

    for (const item of items) {
      const existing = groups.get(item.subtopicId);
      if (existing) {
        existing.items.push(item);
      } else {
        groups.set(item.subtopicId, {
          subtopicId: item.subtopicId,
          subtopicLabel: item.subtopicLabel,
          subject: item.subject,
          items: [item],
        });
      }
    }

    return Array.from(groups.values());
  }, [subjectFilteredItems, selectedSubtopic]);

  const activeSubjectMeta = useMemo(
    () => SUBJECT_META.find((m) => m.key === (activeSimulation?.subject || selectedSubject)) || null,
    [activeSimulation, selectedSubject]
  );

  const siblingSimulations = useMemo(() => {
    if (!activeSimulation) return [];
    return SIMULATION_CATALOG.filter((s) => s.subject === activeSimulation.subject);
  }, [activeSimulation]);

  return (
    <div
      className={`min-h-screen pb-24 transition-colors bg-transparent ${
        darkMode ? 'text-slate-100' : 'text-slate-900'
      }`}
    >
      {/* TOP NAVIGATION STRIP (Maintains App Light/Dark Mode with Shared Glass Panel) */}
      <header
        className={`sticky top-0 z-30 elimika-glass-panel border-b print:hidden transition-colors ${
          darkMode
            ? 'border-white/[0.08]'
            : 'border-slate-200/80'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          {/* Left: Step-by-Step Back Arrow + Brand & Horizontal Subject Links */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-5">
            {(activeSimulation || onBackToHome) && (
              <button
                type="button"
                onClick={() => {
                  if (activeSimulation) {
                    closeSimulation();
                  } else if (onBackToHome) {
                    onBackToHome();
                  }
                }}
                className={`elimika-glass-card h-8 px-2.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  darkMode ? 'text-slate-200' : 'text-slate-800'
                }`}
                title={activeSimulation ? 'Back to All Simulations' : 'Back to Home'}
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{activeSimulation ? 'Simulations' : 'Home'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => handleSelectSubject('all')}
              className="flex items-center gap-2 cursor-pointer group"
            >
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-500 to-emerald-500 text-white flex items-center justify-center shadow-sm">
                <FlaskConical className="w-4 h-4 stroke-[2.4]" />
              </div>
              <span
                className={`text-sm sm:text-base font-extrabold tracking-tight ${
                  darkMode ? 'text-white' : 'text-slate-900'
                }`}
              >
                Elimika{' '}
                <span className={darkMode ? 'text-cyan-300' : 'text-cyan-700'}>
                  Simulations
                </span>
              </span>
            </button>

            <nav aria-label="Simulation Subjects" className="flex items-center gap-1 sm:gap-2 overflow-x-auto">
              <button
                type="button"
                onClick={() => handleSelectSubject('all')}
                className={`px-2.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  selectedSubject === 'all' && !activeSimulation
                    ? darkMode
                      ? 'elimika-glass-card text-white'
                      : 'elimika-glass-card text-slate-950'
                    : darkMode
                    ? 'text-slate-400 hover:text-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All
              </button>
              {SUBJECT_META.map((subj) => {
                const isActive = activeSimulation
                  ? activeSimulation.subject === subj.key
                  : selectedSubject === subj.key;
                return (
                  <button
                    key={subj.key}
                    type="button"
                    onClick={() => handleSelectSubject(subj.key)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      isActive
                        ? darkMode
                          ? `${subj.textActiveDark} elimika-glass-card`
                          : `${subj.textActiveLight} elimika-glass-card`
                        : darkMode
                        ? 'text-slate-400 hover:text-slate-200'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {subj.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Right: Search & Class Level */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            {!activeSimulation && (
              <div className="relative flex-1 sm:w-52">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search simulations..."
                  className={`elimika-glass-card w-full pl-8 pr-3 py-1.5 rounded-xl text-xs focus:outline-none focus:border-cyan-500 ${
                    darkMode
                      ? 'text-white placeholder-slate-400'
                      : 'text-slate-900 placeholder-slate-500'
                  }`}
                />
              </div>
            )}

            <button
              type="button"
              onClick={() => setSuggestModalOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors shadow-xs"
              title="Teachers: Suggest a missing 3D simulation"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span>Suggest Simulation</span>
            </button>
          </div>
        </div>
      </header>

      {/* ACTIVE SIMULATION FOCUSED STAGE */}
      {activeSimulation ? (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 space-y-4">
          {/* Compact Breadcrumb & Same-Subject Quick Switcher */}
          <div className="elimika-glass-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl p-3.5 sm:px-5">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={closeSimulation}
                className={`elimika-glass-card px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors ${
                  darkMode ? 'text-slate-100' : 'text-slate-900'
                }`}
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>All Simulations</span>
              </button>
              <div className="min-w-0">
                <div
                  className={`flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider ${
                    darkMode ? 'text-slate-400' : 'text-slate-500'
                  }`}
                >
                  <span
                    style={{
                      color: darkMode
                        ? activeSubjectMeta?.accentHex || '#22d3ee'
                        : activeSubjectMeta?.lightAccentHex || '#0891b2',
                    }}
                  >
                    {activeSubjectMeta?.label}
                  </span>
                  <span>·</span>
                  <span className="truncate">{activeSimulation.subtopicLabel}</span>
                </div>
                <h1
                  className={`text-sm sm:text-base font-black truncate ${
                    darkMode ? 'text-white' : 'text-slate-900'
                  }`}
                >
                  {activeSimulation.title}
                </h1>
              </div>
            </div>

            {siblingSimulations.length > 1 && (
              <div className="flex flex-wrap items-center gap-1.5">
                {siblingSimulations.map((sib) => {
                  const isCurrent = sib.id === activeSimulation.id;
                  return (
                    <button
                      key={sib.id}
                      type="button"
                      onClick={() => openSimulation(sib.id)}
                      className={`elimika-glass-card px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                        isCurrent
                          ? darkMode
                            ? 'text-cyan-200 border-cyan-400/60'
                            : 'text-cyan-800 border-cyan-500'
                          : darkMode
                          ? 'text-slate-300 hover:text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {sib.title.split(':')[0].split('(')[0].trim()}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Mounted Simulation Engine */}
          <div
            className={
              activeSimulation.engine === 'mitosis3d' ||
              activeSimulation.engine === 'ohms3d' ||
              activeSimulation.engine === 'titration3d' ||
              activeSimulation.engine === 'photosynthesis3d' ||
              activeSimulation.engine === 'pendulum3d' ||
              activeSimulation.engine === 'osmosis3d' ||
              activeSimulation.engine === 'heart3d' ||
              activeSimulation.engine === 'solids3d' ||
              activeSimulation.engine === 'smartmath' ||
              activeSimulation.engine === 'geometry2d' ||
              activeSimulation.engine === 'probstats' ||
              activeSimulation.engine === 'earthsphere3d' ||
              activeSimulation.engine === 'bearings3d' ||
              activeSimulation.engine === 'electrolysis3d' ||
              activeSimulation.engine === 'qualitative3d' ||
              activeSimulation.engine === 'simultaneous3d' ||
              activeSimulation.engine === 'geography'
                ? ''
                : 'text-slate-900'
            }
          >
            <Suspense
              fallback={
                <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-400">
                  <div className="w-8 h-8 border-3 border-cyan-500 border-t-transparent rounded-full animate-spin" />
                  <span className="text-xs font-semibold">Loading simulation workspace...</span>
                </div>
              }
            >
              {activeSimulation.engine === 'mitosis3d' ? (
                <Mitosis3DSimulation darkMode={darkMode} activeClass={activeClass} />
              ) : activeSimulation.engine === 'ohms3d' ? (
                <OhmsLaw3DSimulation darkMode={darkMode} activeClass={activeClass} />
              ) : activeSimulation.engine === 'titration3d' ? (
                <Titration3DSimulation darkMode={darkMode} activeClass={activeClass} />
              ) : activeSimulation.engine === 'electrolysis3d' ? (
                <Electrolysis3DSimulation darkMode={darkMode} activeClass={activeClass} />
              ) : activeSimulation.engine === 'qualitative3d' ? (
                <QualitativeAnalysis3DSimulation darkMode={darkMode} activeClass={activeClass} />
              ) : activeSimulation.engine === 'simultaneous3d' ? (
                <SimultaneousSubstitution3DSimulation darkMode={darkMode} activeClass={activeClass} />
              ) : activeSimulation.engine === 'photosynthesis3d' ? (
                <Photosynthesis3DSimulation darkMode={darkMode} activeClass={activeClass} />
              ) : activeSimulation.engine === 'pendulum3d' ? (
                <Pendulum3DSimulation darkMode={darkMode} activeClass={activeClass} />
              ) : activeSimulation.engine === 'osmosis3d' ? (
                <Osmosis3DSimulation darkMode={darkMode} activeClass={activeClass} />
              ) : activeSimulation.engine === 'heart3d' ? (
                <Heart3DSimulation darkMode={darkMode} activeClass={activeClass} />
              ) : activeSimulation.engine === 'solids3d' ? (
                <SolidFigures3DSimulation darkMode={darkMode} activeClass={activeClass} />
              ) : activeSimulation.engine === 'smartmath' ? (
                <SmartMathStudio darkMode={darkMode} activeClass={activeClass} />
              ) : activeSimulation.engine === 'geometry2d' ? (
                <MathEuclideanGeometryLab darkMode={darkMode} activeClass={activeClass} />
              ) : activeSimulation.engine === 'probstats' ? (
                <MathProbabilityStatsLab darkMode={darkMode} activeClass={activeClass} />
              ) : activeSimulation.engine === 'earthsphere3d' ? (
                <MathEarthSphereLab darkMode={darkMode} activeClass={activeClass} />
              ) : activeSimulation.engine === 'bearings3d' ? (
                <MathBearingsElevationLab darkMode={darkMode} activeClass={activeClass} />
              ) : activeSimulation.engine === 'geography' ? (
                <GeographySimulationSuite
                  darkMode={darkMode}
                  activeClass={activeClass}
                  initialMode={activeSimulation.geoMode || 'contour_terrain_3d'}
                />
              ) : activeSimulation.engine === 'diagram' ? (
                <InteractiveDiagramLab
                  initialPreset={activeSimulation.diagramPreset}
                  activeClass={activeClass}
                  activeSubject={activeSubject || activeSubjectMeta?.label || 'Physics'}
                  hidePresetBar
                />
              ) : (
                <VirtualScienceLab
                  activeClass={activeClass}
                  initialSubject={activeSimulation.labSubject}
                  initialSubMode={activeSimulation.labSubMode}
                  embeddedMode
                  onLaunchPracticalQuiz={onLaunchPracticalQuiz}
                />
              )}
            </Suspense>
          </div>
        </main>
      ) : (
        /* SIMULATION CATALOG HUB (Theme-Adaptive Light & Dark Mode) */
        <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-7">
          {/* SUBJECT CATEGORY CARDS GRID (Floating Glass Cards) */}
          <section aria-label="Subjects">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {SUBJECT_META.map((subj) => {
                const count = subjectCounts[subj.key];
                const isSelected = selectedSubject === subj.key;
                return (
                  <button
                    key={subj.key}
                    type="button"
                    onClick={() => handleSelectSubject(isSelected ? 'all' : subj.key)}
                    className={`elimika-glass-card relative overflow-hidden rounded-2xl p-3.5 flex items-center gap-3 text-left cursor-pointer group ${
                      isSelected
                        ? darkMode
                          ? subj.borderActiveDark
                          : subj.borderActiveLight
                        : ''
                    }`}
                  >
                    {/* Colored top-edge accent bar */}
                    <div
                      className={`absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${subj.topBarClass}`}
                    />
                    <div
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105 ${
                        darkMode
                          ? `${subj.iconBgDark} ${subj.iconColorDark}`
                          : `${subj.iconBgLight} ${subj.iconColorLight}`
                      }`}
                    >
                      {subj.renderIcon('w-4.5 h-4.5')}
                    </div>
                    <div className="min-w-0">
                      <div
                        className={`text-sm font-extrabold leading-tight truncate ${
                          darkMode ? 'text-white' : 'text-slate-900'
                        }`}
                      >
                        {subj.label}
                      </div>
                      <div
                        className={`text-[11px] font-semibold mt-0.5 tabular-nums ${
                          darkMode ? 'text-slate-400' : 'text-slate-500'
                        }`}
                      >
                        {count} {count === 1 ? 'simulation' : 'simulations'}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* SUBTOPIC FILTER CHIPS */}
          <section aria-label="Subtopic Filters" className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedSubtopic('all')}
              className={`elimika-glass-card px-3.5 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                selectedSubtopic === 'all'
                  ? darkMode
                    ? 'border-cyan-400/80 text-cyan-200'
                    : 'border-cyan-600 text-cyan-900'
                  : darkMode
                  ? 'text-slate-300 hover:text-white'
                  : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              <span>All</span>
              <span className="text-[11px] font-semibold opacity-80 tabular-nums">
                {subjectFilteredItems.length}
              </span>
            </button>

            {subtopicChips.map((chip) => {
              const isSelected = selectedSubtopic === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setSelectedSubtopic(isSelected ? 'all' : chip.id)}
                  className={`elimika-glass-card px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                    isSelected
                      ? darkMode
                        ? 'border-cyan-400/80 text-cyan-200'
                        : 'border-cyan-600 text-cyan-900'
                      : darkMode
                      ? 'text-slate-300 hover:text-white'
                      : 'text-slate-700 hover:text-slate-950'
                  }`}
                >
                  {getSubtopicIcon(chip.id)}
                  <span>{chip.label}</span>
                  <span
                    className={`text-[11px] font-bold tabular-nums ml-0.5 ${
                      darkMode ? 'text-slate-400' : 'text-slate-500'
                    }`}
                  >
                    {chip.count}
                  </span>
                </button>
              );
            })}
          </section>

          {/* GROUPED EDITORIAL VISUAL SIMULATION CARDS (Studio 3D Pictures matching Reference Screenshot) */}
          {groupedSections.length === 0 ? (
            <div className="elimika-glass-panel rounded-2xl py-14 px-6 text-center space-y-2">
              <p className={`text-sm font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                No matching simulations found
              </p>
              <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                Try clearing your search or selecting another subject above.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedSubject('all');
                  setSelectedSubtopic('all');
                }}
                className={`mt-2 px-4 py-2 rounded-xl border text-xs font-bold cursor-pointer ${
                  darkMode
                    ? 'bg-cyan-400/15 border-cyan-400/40 text-cyan-200 hover:bg-cyan-400/25'
                    : 'bg-cyan-50 border-cyan-300 text-cyan-800 hover:bg-cyan-100'
                }`}
              >
                Show All Simulations
              </button>
            </div>
          ) : (
            <div className="space-y-9">
              {groupedSections.map((group) => {
                const subjMeta = SUBJECT_META.find((m) => m.key === group.subject);
                return (
                  <section key={group.subtopicId} className="space-y-4">
                    {/* Section Heading */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        {getSubtopicIcon(group.subtopicId)}
                        <h2
                          className={`text-base sm:text-lg font-bold tracking-tight ${
                            darkMode ? 'text-white' : 'text-slate-900'
                          }`}
                        >
                          {group.subtopicLabel}
                        </h2>
                        <span
                          className={`text-xs font-semibold tabular-nums ${
                            darkMode ? 'text-slate-500' : 'text-slate-400'
                          }`}
                        >
                          {group.items.length}
                        </span>
                      </div>
                      {selectedSubject === 'all' && subjMeta && (
                        <button
                          type="button"
                          onClick={() => handleSelectSubject(subjMeta.key)}
                          className="text-xs font-semibold hover:underline cursor-pointer"
                          style={{
                            color: darkMode ? subjMeta.accentHex : subjMeta.lightAccentHex,
                          }}
                        >
                          {subjMeta.label} →
                        </button>
                      )}
                    </div>

                    {/* Floating Glass Studio Preview Cards Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                      {group.items.map((sim) => {
                        const cardSubj = SUBJECT_META.find((m) => m.key === sim.subject);
                        return (
                          <button
                            key={sim.id}
                            type="button"
                            onClick={() => openSimulation(sim.id)}
                            className="elimika-glass-card rounded-2xl overflow-hidden text-left flex flex-col cursor-pointer group"
                          >
                            {/* Top Studio 3D Preview Picture Frame */}
                            <div className="relative aspect-[16/9] w-full bg-[#dfe3e8]">
                              <div className="w-full h-full overflow-hidden">
                                <img
                                  src={sim.previewImage}
                                  alt={sim.title}
                                  loading="lazy"
                                  decoding="async"
                                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                                />
                              </div>

                              {/* Top-Left Subject Tag */}
                              <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#151821]/85 text-white text-[10px] font-bold tracking-wide shadow-xs">
                                {cardSubj?.label}
                              </span>

                              {/* Top-Right 3D Badge if applicable */}
                              {sim.has3D && (
                                <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md bg-[#151821]/85 text-cyan-300 border border-cyan-400/35 text-[10px] font-black tracking-wider">
                                  3D
                                </span>
                              )}

                              {/* Overlapping Circular Subject Icon Medallion on Image/Body Seam */}
                              <div
                                className={`absolute right-3.5 -bottom-4 z-10 w-9 h-9 rounded-full flex items-center justify-center shadow-md border ${
                                  darkMode
                                    ? 'bg-[#262a36] border-white/[0.15] text-white'
                                    : 'bg-slate-900 border-white text-white'
                                }`}
                              >
                                {getCardMedallionIcon(sim.subject)}
                              </div>
                            </div>

                            {/* Compact Floating Glass Card Body */}
                            <div className="p-4 pt-4 flex-1 flex flex-col justify-between gap-3">
                              <div className="space-y-1">
                                <div
                                  className={`text-[10px] font-bold uppercase tracking-wider ${
                                    darkMode ? 'text-slate-400' : 'text-slate-500'
                                  }`}
                                >
                                  {sim.subtopicLabel}
                                </div>
                                <h3
                                  className={`text-base sm:text-[17px] font-extrabold leading-snug tracking-tight ${
                                    darkMode
                                      ? 'text-white group-hover:text-cyan-300'
                                      : 'text-slate-900 group-hover:text-blue-700'
                                  }`}
                                >
                                  {sim.title}
                                </h3>
                                <p
                                  className={`text-xs leading-relaxed line-clamp-2 pt-0.5 ${
                                    darkMode ? 'text-slate-400' : 'text-slate-600'
                                  }`}
                                >
                                  {sim.shortDesc}
                                </p>
                              </div>

                              {/* Clean Divider + Category Footer with Diagonal Launch Arrow */}
                              <div
                                className={`pt-2.5 border-t flex items-center justify-between text-[10px] font-extrabold tracking-[0.1em] uppercase ${
                                  darkMode
                                    ? 'border-white/[0.08] text-slate-400 group-hover:text-cyan-300'
                                    : 'border-slate-200/70 text-slate-500 group-hover:text-blue-700'
                                }`}
                              >
                                <span>{sim.categoryTag}</span>
                                <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            </div>
          )}

          {/* TEACHER MISSING SIMULATION SUGGESTION BANNER */}
          <section
            aria-label="Suggest Missing Simulation"
            className="elimika-glass-card rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-teal-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                <Lightbulb className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h2
                  className={`text-sm sm:text-base font-extrabold tracking-tight ${
                    darkMode ? 'text-white' : 'text-slate-900'
                  }`}
                >
                  Mwalimu, is an important 3D simulation missing for your class?
                </h2>
                <p
                  className={`text-xs leading-relaxed max-w-2xl ${
                    darkMode ? 'text-slate-300' : 'text-slate-600'
                  }`}
                >
                  Tell us which abstract topic in Geography, Mathematics, Physics, Chemistry, or Biology is hard for students to picture on the chalkboard, or vote on requests from other teachers across Tanzania.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSuggestModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer shrink-0 transition-colors shadow-xs"
            >
              <Lightbulb className="w-4 h-4" />
              <span>Suggest Missing Simulation</span>
            </button>
          </section>
        </main>
      )}

      {/* TEACHER SIMULATION SUGGESTION & UPVOTE MODAL (Lazy-loaded only when opened) */}
      {suggestModalOpen && (
        <Suspense fallback={null}>
          <TeacherSimulationSuggestModal
            isOpen={suggestModalOpen}
            onClose={() => setSuggestModalOpen(false)}
            darkMode={darkMode}
            initialSubject={
              activeSimulation
                ? SUBJECT_META.find((m) => m.key === activeSimulation.subject)?.label || 'Geography'
                : selectedSubject !== 'all'
                ? SUBJECT_META.find((m) => m.key === selectedSubject)?.label || 'Geography'
                : 'Geography'
            }
            initialClass={activeClass}
          />
        </Suspense>
      )}
    </div>
  );
};

export default SimulationsHub;
