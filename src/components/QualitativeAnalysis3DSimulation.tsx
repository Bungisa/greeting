import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Compass,
  Flame,
  HelpCircle,
  Pause,
  Play,
  RotateCcw,
  Tag,
  X,
} from 'lucide-react';

export interface QualitativeAnalysis3DSimulationProps {
  darkMode?: boolean;
  activeClass?: string;
}

export type QualBenchId = 'flame' | 'cations' | 'anions';
export type CationReagentId = 'naoh' | 'nh3';

interface SaltSampleSpec {
  id: string;
  formula: string;
  name: string;
  cation: string;
  anion: string;
  // Bench 1: Flame test
  flameColorName: string;
  flameHex: number;
  flameTipHex: number;
  // Bench 2: Cation NaOH & NH3 precipitate behavior
  solutionInitHex: number;
  naohFewDesc: string;
  naohPptHex: number;
  naohExcessSoluble: boolean;
  naohExcessDesc: string;
  nh3FewDesc: string;
  nh3PptHex: number;
  nh3ExcessSoluble: boolean;
  nh3ExcessHex?: number;
  nh3ExcessDesc: string;
  // Bench 3: Anion test
  anionReagentName: string;
  anionStep1Desc: string;
  anionStep2Desc: string;
  anionPptHex: number;
  anionProducesGas: boolean;
  ionicEquation: string;
}

const SALT_SAMPLES: Record<string, SaltSampleSpec> = {
  cuso4: {
    id: 'cuso4',
    formula: 'CuSO₄',
    name: 'Copper(II) Sulphate',
    cation: 'Cu²⁺',
    anion: 'SO₄²⁻',
    flameColorName: 'Blue-Green Flame (Cu²⁺)',
    flameHex: 0x10b981,
    flameTipHex: 0x06b6d4,
    solutionInitHex: 0x0284c7,
    naohFewDesc: 'Blue precipitate of Cu(OH)₂ forms',
    naohPptHex: 0x2563eb,
    naohExcessSoluble: false,
    naohExcessDesc: 'Blue precipitate insoluble in excess NaOH',
    nh3FewDesc: 'Pale blue precipitate of Cu(OH)₂ forms',
    nh3PptHex: 0x38bdf8,
    nh3ExcessSoluble: true,
    nh3ExcessHex: 0x1d4ed8,
    nh3ExcessDesc: 'Dissolves in excess NH₃ to form deep royal-blue [Cu(NH₃)₄]²⁺',
    anionReagentName: 'Dil. HCl + BaCl₂(aq)',
    anionStep1Desc: 'Thick white precipitate of BaSO₄ forms immediately',
    anionStep2Desc: 'White precipitate is insoluble in excess dilute HCl → Confirms SO₄²⁻',
    anionPptHex: 0xf8fafc,
    anionProducesGas: false,
    ionicEquation: 'Cu²⁺(aq) + 2OH⁻(aq) → Cu(OH)₂(s)  |  Ba²⁺(aq) + SO₄²⁻(aq) → BaSO₄(s)',
  },
  fecl3: {
    id: 'fecl3',
    formula: 'FeCl₃',
    name: 'Iron(III) Chloride',
    cation: 'Fe³⁺',
    anion: 'Cl⁻',
    flameColorName: 'Gold Sparkles (Fe³⁺)',
    flameHex: 0xf59e0b,
    flameTipHex: 0xfde047,
    solutionInitHex: 0xd97706,
    naohFewDesc: 'Reddish-brown precipitate of Fe(OH)₃ forms',
    naohPptHex: 0x9a3412,
    naohExcessSoluble: false,
    naohExcessDesc: 'Red-brown precipitate insoluble in excess NaOH',
    nh3FewDesc: 'Reddish-brown precipitate of Fe(OH)₃ forms',
    nh3PptHex: 0x9a3412,
    nh3ExcessSoluble: false,
    nh3ExcessDesc: 'Red-brown precipitate insoluble in excess NH₃',
    anionReagentName: 'Dil. HNO₃ + AgNO₃(aq)',
    anionStep1Desc: 'Dense white precipitate of AgCl forms',
    anionStep2Desc: 'White AgCl precipitate dissolves in aqueous NH₃ → Confirms Cl⁻',
    anionPptHex: 0xf8fafc,
    anionProducesGas: false,
    ionicEquation: 'Fe³⁺(aq) + 3OH⁻(aq) → Fe(OH)₃(s)  |  Ag⁺(aq) + Cl⁻(aq) → AgCl(s)',
  },
  feso4: {
    id: 'feso4',
    formula: 'FeSO₄',
    name: 'Iron(II) Sulphate',
    cation: 'Fe²⁺',
    anion: 'SO₄²⁻',
    flameColorName: 'Amber Flame (Fe²⁺)',
    flameHex: 0xfbbf24,
    flameTipHex: 0xf97316,
    solutionInitHex: 0x86efac,
    naohFewDesc: 'Dirty-green precipitate of Fe(OH)₂ forms',
    naohPptHex: 0x15803d,
    naohExcessSoluble: false,
    naohExcessDesc: 'Dirty-green precipitate insoluble in excess (turns brown at surface)',
    nh3FewDesc: 'Dirty-green precipitate of Fe(OH)₂ forms',
    nh3PptHex: 0x15803d,
    nh3ExcessSoluble: false,
    nh3ExcessDesc: 'Insoluble in excess NH₃(aq)',
    anionReagentName: 'Dil. HCl + BaCl₂(aq)',
    anionStep1Desc: 'White precipitate of BaSO₄ forms',
    anionStep2Desc: 'Insoluble in dilute HCl → Confirms SO₄²⁻',
    anionPptHex: 0xf8fafc,
    anionProducesGas: false,
    ionicEquation: 'Fe²⁺(aq) + 2OH⁻(aq) → Fe(OH)₂(s)  |  Ba²⁺(aq) + SO₄²⁻(aq) → BaSO₄(s)',
  },
  znco3: {
    id: 'znco3',
    formula: 'ZnCO₃',
    name: 'Zinc Carbonate',
    cation: 'Zn²⁺',
    anion: 'CO₃²⁻',
    flameColorName: 'Pale Blue-Green (Zn²⁺)',
    flameHex: 0x38bdf8,
    flameTipHex: 0xa7f3d0,
    solutionInitHex: 0xe2e8f0,
    naohFewDesc: 'White gelatinous precipitate of Zn(OH)₂ forms',
    naohPptHex: 0xf8fafc,
    naohExcessSoluble: true,
    naohExcessDesc: 'Dissolves in excess NaOH to form colorless zincate [Zn(OH)₄]²⁻',
    nh3FewDesc: 'White precipitate of Zn(OH)₂ forms',
    nh3PptHex: 0xf8fafc,
    nh3ExcessSoluble: true,
    nh3ExcessHex: 0xe2e8f0,
    nh3ExcessDesc: 'Dissolves readily in excess NH₃ to form colorless [Zn(NH₃)₄]²⁺',
    anionReagentName: 'Dil. HCl + Limewater',
    anionStep1Desc: 'Rapid effervescence of colorless CO₂ gas bubbles',
    anionStep2Desc: 'Gas turns Ca(OH)₂ limewater milky white (CaCO₃) → Confirms CO₃²⁻',
    anionPptHex: 0xf8fafc,
    anionProducesGas: true,
    ionicEquation: 'Zn²⁺ + 2OH⁻ → Zn(OH)₂(s)  |  CO₃²⁻ + 2H⁺ → CO₂(g) + H₂O(l)',
  },
  cacl2: {
    id: 'cacl2',
    formula: 'CaCl₂',
    name: 'Calcium Chloride',
    cation: 'Ca²⁺',
    anion: 'Cl⁻',
    flameColorName: 'Brick-Red Flame (Ca²⁺)',
    flameHex: 0xea580c,
    flameTipHex: 0xef4444,
    solutionInitHex: 0xe2e8f0,
    naohFewDesc: 'White chalky precipitate of Ca(OH)₂ forms',
    naohPptHex: 0xf8fafc,
    naohExcessSoluble: false,
    naohExcessDesc: 'White Ca(OH)₂ precipitate is insoluble in excess NaOH',
    nh3FewDesc: 'No precipitate forms with aqueous NH₃',
    nh3PptHex: 0xe2e8f0,
    nh3ExcessSoluble: true,
    nh3ExcessHex: 0xe2e8f0,
    nh3ExcessDesc: 'Remains clear colorless in excess NH₃ → Distinguishes Ca²⁺ from Zn²⁺/Al³⁺',
    anionReagentName: 'Dil. HNO₃ + AgNO₃(aq)',
    anionStep1Desc: 'White precipitate of AgCl forms',
    anionStep2Desc: 'Soluble in aqueous NH₃ → Confirms Cl⁻',
    anionPptHex: 0xf8fafc,
    anionProducesGas: false,
    ionicEquation: 'Ca²⁺(aq) + 2OH⁻(aq) → Ca(OH)₂(s)  |  Ag⁺(aq) + Cl⁻(aq) → AgCl(s)',
  },
};

const SAMPLE_ORDER = ['cuso4', 'fecl3', 'feso4', 'znco3', 'cacl2'];

interface QualFilmChapter {
  title: string;
  t0: number;
  t1: number;
  caption: string;
  bench: QualBenchId;
  sampleId: string;
  reagent: CationReagentId;
  step: number;
}

const FILM_DURATION = 36;
const QUAL_FILM_CHAPTERS: QualFilmChapter[] = [
  {
    title: '1. Flame Emission Tests',
    t0: 0,
    t1: 12,
    caption:
      'Dip a clean nichrome wire loop into the salt and hold it in a blue Bunsen flame. Cu²⁺ burns blue-green, while Ca²⁺ burns brick-red.',
    bench: 'flame',
    sampleId: 'cuso4',
    reagent: 'naoh',
    step: 2,
  },
  {
    title: '2. Cation Tests: Few Drops vs Excess NH₃',
    t0: 12,
    t1: 24,
    caption:
      'Adding a few drops of NH₃(aq) to Cu²⁺ gives a pale blue Cu(OH)₂ precipitate. Adding excess NH₃ dissolves it into a deep royal-blue complex.',
    bench: 'cations',
    sampleId: 'cuso4',
    reagent: 'nh3',
    step: 3,
  },
  {
    title: '3. Anion & Gas Confirmatory Tests',
    t0: 24,
    t1: 36,
    caption:
      'Adding dilute acid to a carbonate (ZnCO₃) releases CO₂ gas bubbles that turn limewater milky, while BaCl₂ forms a white BaSO₄ precipitate with sulphates.',
    bench: 'anions',
    sampleId: 'znco3',
    reagent: 'naoh',
    step: 3,
  },
];

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createBannerSpriteTexture(
  title: string,
  subtitle: string,
  accentHex: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const w = 340;
  const h = 96;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);

  ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(6, 6, w - 12, h - 12, 18);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = accentHex;
  ctx.font = '800 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, w / 2, 40);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 18px "JetBrains Mono", monospace';
  ctx.fillText(subtitle, w / 2, 72);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export const QualitativeAnalysis3DSimulation: React.FC<
  QualitativeAnalysis3DSimulationProps
> = () => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [benchId, setBenchId] = useState<QualBenchId>('cations');
  const [sampleId, setSampleId] = useState<string>('cuso4');
  const [reagentId, setReagentId] = useState<CationReagentId>('nh3');
  // Step 1: Ready / Clean Tube -> Step 2: Dip Wire or Add Few Drops -> Step 3: Hold in Flame or Add Excess Reagent
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);

  // Unknown Salt Mystery Mode
  const [unknownMode, setUnknownMode] = useState<boolean>(false);
  const [unknownTargetId, setUnknownTargetId] = useState<string>('fecl3');
  const [guessedId, setGuessedId] = useState<string | null>(null);

  // Watch Lesson Mode
  const [watchOpen, setWatchOpen] = useState<boolean>(false);
  const [watchPlaying, setWatchPlaying] = useState<boolean>(false);
  const [watchTime, setWatchTime] = useState<number>(0);

  // Tutorial Spotlight Coach
  const [tutorialActive, setTutorialActive] = useState<boolean>(false);
  const [tutorialIdx, setTutorialIdx] = useState<number>(0);

  const activeSampleKey = unknownMode ? unknownTargetId : sampleId;
  const sample = SALT_SAMPLES[activeSampleKey] || SALT_SAMPLES.cuso4;

  const stateRef = useRef({
    benchId,
    activeSampleKey,
    reagentId,
    currentStep,
    showLabels,
  });

  useEffect(() => {
    stateRef.current = {
      benchId,
      activeSampleKey,
      reagentId,
      currentStep,
      showLabels,
    };
  }, [benchId, activeSampleKey, reagentId, currentStep, showLabels]);

  // Watch Lesson loop
  useEffect(() => {
    if (!watchOpen || !watchPlaying) return;
    const interval = window.setInterval(() => {
      setWatchTime((prev) => {
        const next = prev + 0.25;
        if (next >= FILM_DURATION) {
          setWatchPlaying(false);
          return FILM_DURATION;
        }
        return next;
      });
    }, 250);
    return () => window.clearInterval(interval);
  }, [watchOpen, watchPlaying]);

  const activeFilmChapter = useMemo(() => {
    return (
      QUAL_FILM_CHAPTERS.find((c) => watchTime >= c.t0 && watchTime < c.t1) ||
      QUAL_FILM_CHAPTERS[QUAL_FILM_CHAPTERS.length - 1]
    );
  }, [watchTime]);

  useEffect(() => {
    if (!watchOpen) return;
    setUnknownMode(false);
    setBenchId(activeFilmChapter.bench);
    setSampleId(activeFilmChapter.sampleId);
    setReagentId(activeFilmChapter.reagent);
    setCurrentStep(activeFilmChapter.step);
  }, [watchOpen, activeFilmChapter]);

  // Step labels and current observation
  const stepObservation = useMemo(() => {
    if (benchId === 'flame') {
      if (currentStep === 1) {
        return 'Step 1: Clean platinum wire loop in HCl and dip into solid salt crystals.';
      }
      return `Step 2: Hold wire loop in non-luminous Bunsen zone → ${sample.flameColorName}`;
    }
    if (benchId === 'cations') {
      const rName = reagentId === 'naoh' ? 'NaOH(aq)' : 'NH₃(aq)';
      if (currentStep === 1) {
        return `Step 1: 2 cm³ of aqueous sample ready in test tube. Pipette ${rName} above tube.`;
      }
      if (currentStep === 2) {
        return `Step 2 (Few Drops of ${rName}): ${
          reagentId === 'naoh' ? sample.naohFewDesc : sample.nh3FewDesc
        }`;
      }
      return `Step 3 (Excess ${rName}): ${
        reagentId === 'naoh' ? sample.naohExcessDesc : sample.nh3ExcessDesc
      }`;
    }
    // anions
    if (currentStep === 1) {
      return `Step 1: Prepare salt solution and load dropper with ${sample.anionReagentName}.`;
    }
    if (currentStep === 2) {
      return `Step 2: ${sample.anionStep1Desc}`;
    }
    return `Step 3: ${sample.anionStep2Desc}`;
  }, [benchId, currentStep, reagentId, sample]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = container.clientWidth || 860;
    const height = container.clientHeight || 540;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#060c18');
    scene.fog = new THREE.FogExp2('#060c18', 0.028);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 3.1, 8.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.minDistance = 4;
    controls.maxDistance = 15;
    controls.target.set(0, 1.65, 0);

    // Studio Lighting
    scene.add(new THREE.HemisphereLight(0xe0f2fe, 0x0f172a, 0.85));
    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.65);
    keyLight.position.set(5, 9, 7);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.85);
    rimLight.position.set(-6, 5, -5);
    scene.add(rimLight);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // 1. Dark Slate Lab Bench
    const bench = new THREE.Mesh(
      new THREE.BoxGeometry(10, 0.25, 6),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.7, metalness: 0.2 })
    );
    bench.position.y = -0.13;
    bench.receiveShadow = true;
    scene.add(bench);

    // =========================================================================
    // GROUP A: BENCH 1 — 3D BUNSEN BURNER & PLATINUM FLAME TEST LOOP
    // =========================================================================
    const flameGroup = new THREE.Group();
    flameGroup.visible = false;
    scene.add(flameGroup);

    const burnerBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.75, 0.95, 0.22, 28),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.75 })
    );
    burnerBase.position.y = 0.11;
    const burnerChimney = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.24, 1.65, 24),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.25, metalness: 0.88 })
    );
    burnerChimney.position.y = 0.95;
    const burnerCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.28, 0.28, 24),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.3, metalness: 0.85 })
    );
    burnerCollar.position.y = 0.42;
    flameGroup.add(burnerBase, burnerChimney, burnerCollar);

    // Outer & Inner 3D Flame Cones
    const outerFlameMat = new THREE.MeshBasicMaterial({
      color: 0x0284c7,
      transparent: true,
      opacity: 0.72,
    });
    const outerFlame = new THREE.Mesh(
      new THREE.ConeGeometry(0.38, 1.65, 24),
      outerFlameMat
    );
    outerFlame.position.y = 2.55;

    const innerFlameMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.9,
    });
    const innerFlame = new THREE.Mesh(
      new THREE.ConeGeometry(0.18, 0.85, 20),
      innerFlameMat
    );
    innerFlame.position.y = 2.15;
    flameGroup.add(outerFlame, innerFlame);

    // Platinum Wire Handle & Loop holding Salt Crystal
    const wireLoopGroup = new THREE.Group();
    const glassHandle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 1.4, 16),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3 })
    );
    glassHandle.rotation.z = Math.PI / 2;
    glassHandle.position.x = 1.65;
    const nichromeWire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 1.1, 12),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.2 })
    );
    nichromeWire.rotation.z = Math.PI / 2;
    nichromeWire.position.x = 0.55;
    const saltBead = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 14, 14),
      new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x38bdf8, emissiveIntensity: 0.5 })
    );
    saltBead.position.x = 0;
    wireLoopGroup.add(glassHandle, nichromeWire, saltBead);
    wireLoopGroup.position.set(1.6, 2.35, 0);
    flameGroup.add(wireLoopGroup);

    const flameLabelTex = createBannerSpriteTexture(
      'BUNSEN FLAME TEST',
      'Non-Luminous Zone',
      '#38bdf8',
      maxAniso
    );
    const flameSign = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: flameLabelTex, transparent: true, depthWrite: false })
    );
    flameSign.scale.set(1.75, 0.48, 1);
    flameSign.position.set(-1.35, 2.85, 0);
    flameGroup.add(flameSign);

    // =========================================================================
    // GROUP B: BENCH 2 & 3 — 3D GLASS TEST TUBE + REAGENT DROPPER + PRECIPITATE
    // =========================================================================
    const tubeGroup = new THREE.Group();
    scene.add(tubeGroup);

    // Wooden/Slate Test Tube Rack Stand
    const rackBase = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.2, 1.4),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 })
    );
    rackBase.position.y = 0.1;
    const rackPillarL = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 2.5, 16),
      new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.5 })
    );
    rackPillarL.position.set(-1.05, 1.35, 0);
    const rackPillarR = rackPillarL.clone();
    rackPillarR.position.set(1.05, 1.35, 0);
    const rackTopRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.58, 0.07, 14, 32),
      new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.6 })
    );
    rackTopRing.rotation.x = Math.PI / 2;
    rackTopRing.position.y = 2.55;
    tubeGroup.add(rackBase, rackPillarL, rackPillarR, rackTopRing);

    // Transparent Glass Test Tube (Cylinder + Hemispherical Bottom)
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xe2e8f0,
      transparent: true,
      opacity: isSoftwareGl ? 0.24 : 0.2,
      roughness: 0.08,
      metalness: 0.1,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const tubeWall = new THREE.Mesh(
      new THREE.CylinderGeometry(0.54, 0.54, 2.75, 32, 1, true),
      glassMat
    );
    tubeWall.position.y = 1.78;
    tubeWall.renderOrder = 4;
    const tubeBottom = new THREE.Mesh(
      new THREE.SphereGeometry(0.54, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
      glassMat
    );
    tubeBottom.position.y = 0.41;
    tubeBottom.renderOrder = 4;
    const tubeRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.54, 0.038, 12, 32),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.2, metalness: 0.4 })
    );
    tubeRim.rotation.x = Math.PI / 2;
    tubeRim.position.y = 3.15;
    tubeGroup.add(tubeWall, tubeBottom, tubeRim);

    // Aqueous Solution Column inside Test Tube
    const solutionMat = new THREE.MeshPhysicalMaterial({
      color: 0x0284c7,
      transparent: true,
      opacity: 0.42,
      roughness: 0.12,
      depthWrite: false,
    });
    const solutionMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.49, 0.49, 1.35, 28),
      solutionMat
    );
    solutionMesh.position.y = 1.05;
    solutionMesh.renderOrder = 2;
    tubeGroup.add(solutionMesh);

    // 3D Precipitate Cloud / Suspended Flocculent Particles inside Test Tube
    const pptCount = 42;
    const pptMat = new THREE.MeshStandardMaterial({
      color: 0x2563eb,
      transparent: true,
      opacity: 0.88,
      roughness: 0.5,
    });
    const pptGeo = new THREE.SphereGeometry(0.085, 10, 10);
    const pptInstanced = new THREE.InstancedMesh(pptGeo, pptMat, pptCount);
    pptInstanced.frustumCulled = false;
    pptInstanced.renderOrder = 3;
    tubeGroup.add(pptInstanced);

    // Effervescing CO2 Gas Bubbles for Carbonate Anion Test
    const gasCount = 28;
    const gasMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.8,
      roughness: 0.1,
    });
    const gasInstanced = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.048, 8, 8),
      gasMat,
      gasCount
    );
    gasInstanced.frustumCulled = false;
    gasInstanced.renderOrder = 3;
    gasInstanced.visible = false;
    tubeGroup.add(gasInstanced);

    // 3D Reagent Dropper Pipette above Test Tube + Falling Reagent Drops
    const dropperGroup = new THREE.Group();
    dropperGroup.position.set(0, 3.85, 0);
    const dropperBulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 18, 18),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 })
    );
    dropperBulb.scale.set(1, 1.45, 1);
    dropperBulb.position.y = 0.55;
    const dropperStem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.04, 0.85, 16),
      glassMat
    );
    dropperGroup.add(dropperBulb, dropperStem);
    tubeGroup.add(dropperGroup);

    const dropMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.068, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0x7dd3fc })
    );
    dropMesh.position.set(0, 3.2, 0);
    dropMesh.visible = false;
    tubeGroup.add(dropMesh);

    const tubeLabelTex = createBannerSpriteTexture(
      'TEST TUBE SAMPLE',
      'Add Drops → Excess',
      '#10b981',
      maxAniso
    );
    const tubeSign = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: tubeLabelTex, transparent: true, depthWrite: false })
    );
    tubeSign.scale.set(1.75, 0.48, 1);
    tubeSign.position.set(-1.6, 2.75, 0);
    tubeGroup.add(tubeSign);

    const dummy = new THREE.Object3D();
    let frameId = 0;
    const clock = new THREE.Clock();

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      const dt = Math.min(0.1, clock.getDelta());
      const elapsed = clock.getElapsedTime();
      const st = stateRef.current;
      const s = SALT_SAMPLES[st.activeSampleKey] || SALT_SAMPLES.cuso4;

      const isFlame = st.benchId === 'flame';
      flameGroup.visible = isFlame;
      tubeGroup.visible = !isFlame;
      flameSign.visible = st.showLabels;
      tubeSign.visible = st.showLabels;

      if (isFlame) {
        // Wire loop moves into the Bunsen flame in Step 2+
        const targetWireX = st.currentStep >= 2 ? 0.0 : 1.55;
        wireLoopGroup.position.x = THREE.MathUtils.damp(
          wireLoopGroup.position.x,
          targetWireX,
          7,
          dt
        );

        const inFlame = wireLoopGroup.position.x < 0.35;
        outerFlameMat.color.setHex(inFlame ? s.flameHex : 0x0284c7);
        innerFlameMat.color.setHex(inFlame ? s.flameTipHex : 0x38bdf8);

        outerFlame.scale.set(
          1 + Math.sin(elapsed * 15) * 0.07,
          1 + Math.cos(elapsed * 18) * 0.09,
          1
        );
      } else {
        // CATIONS OR ANIONS TEST TUBE BENCH
        const isCations = st.benchId === 'cations';
        const step = st.currentStep;

        // Liquid height grows from Step 1 (initial) -> Step 2 (few drops) -> Step 3 (excess)
        const targetHeightScale = step === 1 ? 0.72 : step === 2 ? 1.0 : 1.45;
        solutionMesh.scale.y = THREE.MathUtils.damp(
          solutionMesh.scale.y,
          targetHeightScale,
          6,
          dt
        );
        solutionMesh.position.y = 0.35 + (1.35 * solutionMesh.scale.y) / 2;

        // Animated falling drop when in Step 2 or Step 3
        if (step >= 2) {
          const dropCycle = (elapsed * 1.6) % 1;
          dropMesh.visible = dropCycle < 0.65;
          dropMesh.position.y = 3.35 - dropCycle * 2.1;
        } else {
          dropMesh.visible = false;
        }

        // Determine solution color & precipitate visibility
        let showPpt = false;
        let pptColorHex = 0xf8fafc;

        if (isCations) {
          const isNaOH = st.reagentId === 'naoh';
          if (step === 1) {
            solutionMat.color.setHex(s.solutionInitHex);
            solutionMat.opacity = 0.42;
            showPpt = false;
          } else if (step === 2) {
            solutionMat.color.setHex(s.solutionInitHex);
            pptColorHex = isNaOH ? s.naohPptHex : s.nh3PptHex;
            // Ca2+ gives no ppt with NH3
            showPpt = !(s.id === 'cacl2' && !isNaOH);
          } else {
            // Step 3: Excess reagent
            const soluble = isNaOH ? s.naohExcessSoluble : s.nh3ExcessSoluble;
            if (soluble) {
              showPpt = false;
              const excessHex =
                !isNaOH && s.nh3ExcessHex ? s.nh3ExcessHex : 0xe2e8f0;
              solutionMat.color.setHex(excessHex);
              solutionMat.opacity = !isNaOH && s.id === 'cuso4' ? 0.78 : 0.32;
            } else {
              showPpt = true;
              pptColorHex = isNaOH ? s.naohPptHex : s.nh3PptHex;
            }
          }
        } else {
          // Anions bench
          solutionMat.color.setHex(s.solutionInitHex);
          if (step >= 2) {
            showPpt = !s.anionProducesGas;
            pptColorHex = s.anionPptHex;
          }
        }

        pptInstanced.visible = showPpt;
        if (showPpt) {
          pptMat.color.setHex(pptColorHex);
          const maxY = 0.45 + 1.15 * solutionMesh.scale.y;
          for (let i = 0; i < pptCount; i++) {
            const angle = i * 2.399;
            const r = 0.1 + ((i * 7) % 10) * 0.032;
            const yBase = 0.52 + (i / pptCount) * (maxY - 0.55);
            const yBob = Math.sin(elapsed * 1.4 + i) * 0.04;
            dummy.position.set(
              Math.cos(angle) * r,
              yBase + yBob,
              Math.sin(angle) * r
            );
            dummy.scale.setScalar(0.75 + (i % 4) * 0.15);
            dummy.updateMatrix();
            pptInstanced.setMatrixAt(i, dummy.matrix);
          }
          pptInstanced.instanceMatrix.needsUpdate = true;
        }

        // Carbonate CO2 gas bubbles
        const showGas = !isCations && step >= 2 && s.anionProducesGas;
        gasInstanced.visible = showGas;
        if (showGas) {
          for (let i = 0; i < gasCount; i++) {
            const bCycle = (elapsed * 1.1 + i / gasCount) % 1;
            const angle = i * 2.4;
            const r = 0.08 + (i % 4) * 0.08;
            dummy.position.set(
              Math.cos(angle) * r,
              0.48 + bCycle * 1.6,
              Math.sin(angle) * r
            );
            dummy.scale.setScalar(0.7 + bCycle * 0.5);
            dummy.updateMatrix();
            gasInstanced.setMatrixAt(i, dummy.matrix);
          }
          gasInstanced.instanceMatrix.needsUpdate = true;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    frameId = requestAnimationFrame(tick);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 860;
      const h = container.clientHeight || 540;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      controls.dispose();
      flameLabelTex.dispose();
      tubeLabelTex.dispose();
      renderer.dispose();
    };
  }, []);

  const startMysterySalt = () => {
    const others = SAMPLE_ORDER.filter((k) => k !== unknownTargetId);
    const nextTarget = others[Math.floor(Math.random() * others.length)] || 'cuso4';
    setUnknownTargetId(nextTarget);
    setGuessedId(null);
    setUnknownMode(true);
    setCurrentStep(1);
  };

  return (
    <div className="relative w-full h-[630px] sm:h-[690px] rounded-2xl overflow-hidden border border-slate-800 bg-[#060c18] select-none">
      {/* Isolated WebGL Mount Container */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />

      {/* Top Chrome Bar: Watch Lesson + Tutorial + Mystery Unknown Toggle + Labels + Live Observation */}
      <div className="absolute top-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="flex flex-wrap items-center gap-2 pointer-events-auto">
          <button
            type="button"
            onClick={() => {
              setTutorialActive(false);
              setWatchOpen(true);
              setWatchTime(0);
              setWatchPlaying(true);
            }}
            className="px-3.5 py-1.5 rounded-full bg-white text-slate-950 hover:bg-slate-100 text-xs font-extrabold flex items-center gap-1.5 shadow-md cursor-pointer transition-transform hover:scale-105"
          >
            <Play className="w-3.5 h-3.5 fill-slate-950" />
            <span>Watch Lesson</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setWatchOpen(false);
              setWatchPlaying(false);
              setTutorialActive((v) => !v);
              setTutorialIdx(0);
            }}
            className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 border cursor-pointer ${
              tutorialActive
                ? 'bg-emerald-500 border-emerald-300 text-slate-950 font-extrabold'
                : 'bg-slate-950/90 border-slate-700 text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>{tutorialActive ? 'End Tutorial' : 'Tutorial'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (unknownMode) {
                setUnknownMode(false);
                setGuessedId(null);
              } else {
                startMysterySalt();
              }
            }}
            className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 border cursor-pointer ${
              unknownMode
                ? 'bg-amber-500 border-amber-300 text-slate-950 font-extrabold'
                : 'bg-slate-950/90 border-slate-700 text-amber-300 hover:bg-slate-900'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>{unknownMode ? 'Exit Unknown Salt' : 'Identify Unknown'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowLabels((v) => !v)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 border cursor-pointer ${
              showLabels
                ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                : 'bg-slate-950/90 border-slate-800 text-slate-400'
            }`}
          >
            <Tag className="w-3.5 h-3.5" />
            <span>Labels</span>
          </button>
        </div>

        {/* Live Observation Banner */}
        <div className="bg-slate-950/90 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white flex flex-wrap items-center gap-2.5 pointer-events-auto">
          <span className="px-2 py-0.5 rounded-md bg-teal-600 text-white font-extrabold">
            {unknownMode ? 'Unknown Salt X' : `${sample.formula} (${sample.name})`}
          </span>
          <span className="font-bold text-slate-100">{stepObservation}</span>
        </div>
      </div>

      {/* Guided Tutorial Coach Card */}
      {tutorialActive && (
        <div className="absolute top-16 left-3 z-20 max-w-sm bg-slate-950/95 border-2 border-emerald-400 rounded-2xl p-3.5 text-white shadow-2xl pointer-events-auto">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-400 mb-1">
            {tutorialIdx === 0
              ? 'Step 1 of 3 · Add Few Drops vs Excess'
              : tutorialIdx === 1
              ? 'Step 2 of 3 · Compare NaOH vs NH₃'
              : 'Step 3 of 3 · Flame & Unknown Salt'}
          </div>
          <p className="text-xs text-slate-200 leading-relaxed mb-2.5">
            {tutorialIdx === 0
              ? 'Click "2. Add Few Drops" then "3. Add Excess" in the dock to watch the 3D precipitate form and test if it dissolves in excess.'
              : tutorialIdx === 1
              ? 'Switch between NaOH(aq) and NH₃(aq) for CuSO₄ and CaCl₂ to see how complex ions distinguish cations.'
              : 'Switch to "1. Flame Tests" or click "Identify Unknown" at the top to test a mystery salt sample!'}
          </p>
          <div className="flex justify-end gap-1.5">
            <button
              type="button"
              onClick={() => {
                if (tutorialIdx < 2) setTutorialIdx((i) => i + 1);
                else setTutorialActive(false);
              }}
              className="px-3 py-1 rounded-lg bg-emerald-500 text-slate-950 text-xs font-extrabold cursor-pointer"
            >
              {tutorialIdx < 2 ? 'Next →' : 'Done'}
            </button>
          </div>
        </div>
      )}

      {/* Unknown Salt Guess Banner */}
      {unknownMode && (
        <div className="absolute top-16 right-3 z-20 bg-slate-950/95 border border-amber-500/60 rounded-2xl p-3 text-white shadow-xl pointer-events-auto space-y-2 max-w-md">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-amber-400">
              Run Flame, Cation & Anion tests, then identify Unknown X:
            </span>
            <button
              type="button"
              onClick={startMysterySalt}
              className="px-2 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 text-[11px] font-bold text-slate-200 cursor-pointer"
            >
              New Unknown
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {SAMPLE_ORDER.map((id) => {
              const s = SALT_SAMPLES[id];
              const isPicked = guessedId === id;
              const isCorrect = isPicked && id === unknownTargetId;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setGuessedId(id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                    isCorrect
                      ? 'bg-emerald-600 border-emerald-400 text-white'
                      : isPicked
                      ? 'bg-rose-700 border-rose-400 text-white'
                      : 'bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  {s.formula}
                </button>
              );
            })}
          </div>
          {guessedId && (
            <div
              className={`text-xs font-bold flex items-center gap-1.5 ${
                guessedId === unknownTargetId ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {guessedId === unknownTargetId ? (
                <>
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    Correct! Unknown X is {sample.formula} ({sample.name}).
                  </span>
                </>
              ) : (
                <span>Not quite — check both the cation precipitate and the anion test!</span>
              )}
            </div>
          )}
        </div>
      )}

      {/* Watch Lesson Film Bar */}
      {watchOpen ? (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 w-[96%] max-w-4xl space-y-2 pointer-events-auto">
          <div className="bg-slate-950/90 border border-slate-800 rounded-2xl px-4 py-3 text-center">
            <div className="text-[11px] font-extrabold text-teal-400 uppercase tracking-wider mb-1">
              {activeFilmChapter.title}
            </div>
            <p className="text-sm sm:text-base font-bold text-white leading-snug">
              {activeFilmChapter.caption}
            </p>
          </div>

          <div className="bg-slate-950/95 border border-slate-800 rounded-2xl px-3.5 py-2.5 flex flex-wrap items-center gap-2.5 text-white shadow-2xl">
            <button
              type="button"
              onClick={() => setWatchPlaying((v) => !v)}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
            >
              {watchPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>

            <span className="text-xs font-mono text-slate-300 tabular-nums">
              0:{Math.floor(watchTime).toString().padStart(2, '0')} / 0:{FILM_DURATION}
            </span>

            <input
              type="range"
              min={0}
              max={FILM_DURATION}
              step={0.5}
              value={watchTime}
              onChange={(e) => setWatchTime(Number(e.target.value))}
              className="flex-1 min-w-[100px] accent-teal-400 cursor-pointer"
            />

            <button
              type="button"
              onClick={() => {
                setWatchPlaying(false);
                setWatchOpen(false);
              }}
              className="px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-extrabold cursor-pointer"
            >
              Take over from here
            </button>

            <button
              type="button"
              onClick={() => {
                setWatchPlaying(false);
                setWatchOpen(false);
              }}
              className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        /* COLLAPSIBLE 3-BENCH QUALITATIVE ANALYSIS BOTTOM DOCK */
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 w-[96%] max-w-4xl pointer-events-auto">
          <div className="flex justify-center mb-1">
            <button
              type="button"
              onClick={() => setDockCollapsed((v) => !v)}
              className="px-3 py-1 rounded-t-xl bg-slate-950/95 border border-b-0 border-slate-800 text-slate-300 hover:text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
            >
              {dockCollapsed ? (
                <>
                  <ChevronUp className="w-3.5 h-3.5" />
                  <span>Show Practical Benches</span>
                </>
              ) : (
                <>
                  <ChevronDown className="w-3.5 h-3.5" />
                  <span>Hide Dock</span>
                </>
              )}
            </button>
          </div>

          {!dockCollapsed && (
            <div className="bg-slate-950/95 border border-slate-800 rounded-2xl p-3 text-white shadow-2xl space-y-2.5">
              {/* Row 1: 3 Practical Benches + Ionic Equation */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-2">
                <div className="inline-flex flex-wrap gap-1 p-1 rounded-xl bg-slate-900 border border-slate-800">
                  {(
                    [
                      { id: 'flame', label: '1. Flame Tests' },
                      { id: 'cations', label: '2. Cation Precipitates (NaOH / NH₃)' },
                      { id: 'anions', label: '3. Anion & Gas Tests' },
                    ] as const
                  ).map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => {
                        setBenchId(b.id);
                        setCurrentStep(1);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer transition-colors ${
                        benchId === b.id
                          ? 'bg-teal-600 text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {b.label}
                    </button>
                  ))}
                </div>

                {!unknownMode && currentStep >= 2 && (
                  <span className="text-[11px] font-mono text-teal-300">
                    {sample.ionicEquation}
                  </span>
                )}
              </div>

              {/* Row 2: Step-by-Step Practical Action Buttons */}
              <div className="grid grid-cols-3 gap-2">
                {(benchId === 'flame'
                  ? [
                      { s: 1, label: '1. Dip Wire in Salt' },
                      { s: 2, label: '2. Hold in Bunsen Flame' },
                      { s: 3, label: '3. Record Flame Color' },
                    ]
                  : benchId === 'cations'
                  ? [
                      { s: 1, label: '1. Fresh Salt Tube' },
                      { s: 2, label: '2. Add Few Drops' },
                      { s: 3, label: '3. Add in Excess' },
                    ]
                  : [
                      { s: 1, label: '1. Fresh Salt Tube' },
                      { s: 2, label: `2. Add ${sample.anionReagentName}` },
                      { s: 3, label: '3. Confirmatory Test' },
                    ]
                ).map((item) => {
                  const isActive = currentStep === item.s;
                  const isDone = currentStep > item.s;
                  return (
                    <button
                      key={item.s}
                      type="button"
                      onClick={() => setCurrentStep(item.s)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold border text-left cursor-pointer flex items-center justify-between ${
                        isActive
                          ? 'bg-teal-600 border-teal-400 text-white'
                          : isDone
                          ? 'bg-teal-950/70 border-teal-700/60 text-teal-300'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <span className="truncate">{item.label}</span>
                      {isDone && <CheckCircle2 className="w-3.5 h-3.5 text-teal-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {/* Row 3: Salt Sample Selector + Reagent Selector + Next Step Action */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                {!unknownMode ? (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-bold text-slate-400">Sample:</span>
                    {SAMPLE_ORDER.map((id) => {
                      const s = SALT_SAMPLES[id];
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => {
                            setSampleId(id);
                            setCurrentStep(1);
                          }}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                            sampleId === id
                              ? 'bg-sky-600 border-sky-400 text-white'
                              : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                          }`}
                        >
                          {s.formula}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                    <Flame className="w-4 h-4" />
                    <span>Testing Unknown Salt X — switch benches to gather clues!</span>
                  </div>
                )}

                {benchId === 'cations' && (
                  <div className="inline-flex gap-1 p-0.5 rounded-lg bg-slate-900 border border-slate-800">
                    <button
                      type="button"
                      onClick={() => {
                        setReagentId('naoh');
                        setCurrentStep(1);
                      }}
                      className={`px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer ${
                        reagentId === 'naoh'
                          ? 'bg-amber-600 text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Reagent: NaOH(aq)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setReagentId('nh3');
                        setCurrentStep(1);
                      }}
                      className={`px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer ${
                        reagentId === 'nh3'
                          ? 'bg-amber-600 text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Reagent: NH₃(aq)
                    </button>
                  </div>
                )}

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCurrentStep((prev) => (prev < 3 ? prev + 1 : 1))}
                    className="px-3.5 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-extrabold flex items-center gap-1 cursor-pointer"
                  >
                    <span>
                      {currentStep === 1
                        ? benchId === 'flame'
                          ? 'Hold in Flame'
                          : 'Add Few Drops'
                        : currentStep === 2
                        ? benchId === 'flame'
                          ? 'Confirm Color'
                          : 'Add Excess'
                        : 'Start Again'}
                    </span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setCurrentStep(1)}
                    className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                    title="Reset Tube"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default QualitativeAnalysis3DSimulation;
