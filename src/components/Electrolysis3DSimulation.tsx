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
  Pause,
  Play,
  RotateCcw,
  Tag,
  X,
} from 'lucide-react';

export interface Electrolysis3DSimulationProps {
  darkMode?: boolean;
  activeClass?: string;
}

export type ElectrochemBenchId = 'electrolysis' | 'electroplating' | 'galvanic_cell';
export type ElectrolytePresetId = 'pbbr2_molten' | 'cuso4_inert' | 'cuso4_copper' | 'brine_nacl';
export type HalfCellMetalId = 'Mg' | 'Zn' | 'Fe' | 'Cu' | 'Ag';

interface PracticalStepSpec {
  step: number;
  shortTitle: string;
  actionInstruction: string;
}

const PRACTICAL_STEPS: PracticalStepSpec[] = [
  {
    step: 1,
    shortTitle: '1. Prepare Electrolyte',
    actionInstruction: 'Pour solution or heat solid salt over burner so ions become free to move.',
  },
  {
    step: 2,
    shortTitle: '2. Dip Electrodes',
    actionInstruction: 'Lower Anode (+) and Cathode (−) into the beaker.',
  },
  {
    step: 3,
    shortTitle: '3. Switch ON DC',
    actionInstruction: 'Close circuit — electrons (e⁻) flow from Anode (+) to Cathode (−).',
  },
  {
    step: 4,
    shortTitle: '4. Ion Migration',
    actionInstruction: 'Cations (+) migrate to Cathode (−); Anions (−) migrate to Anode (+).',
  },
  {
    step: 5,
    shortTitle: '5. Discharge',
    actionInstruction: 'Ions gain or lose electrons at electrodes (metal deposit or gas bubbles).',
  },
  {
    step: 6,
    shortTitle: '6. Test Products',
    actionInstruction: 'Inspect plated metal mass & verify gas products.',
  },
];

interface ElectrolytePresetMeta {
  id: ElectrolytePresetId;
  shortLabel: string;
  isMolten?: boolean;
  cathodeEq: string;
  anodeEq: string;
  cathodeResultShort: string;
  anodeResultShort: string;
  testVerificationShort: string;
  molarMassCathodeG: number;
  valencyZ: number;
  liquidColorHex: number;
  cations: [string, string];
  anions: [string, string];
}

const ELECTROLYTE_PRESETS: Record<ElectrolytePresetId, ElectrolytePresetMeta> = {
  cuso4_inert: {
    id: 'cuso4_inert',
    shortLabel: 'CuSO₄(aq) · Carbon',
    cathodeEq: 'Cu²⁺ + 2e⁻ → Cu(s)',
    anodeEq: '4OH⁻ → 2H₂O + O₂(g) + 4e⁻',
    cathodeResultShort: 'Red-brown Cu coats Cathode (−)',
    anodeResultShort: 'Colorless O₂ bubbles at Anode (+)',
    testVerificationShort: 'Glowing splint relights (O₂) · Blue solution fades',
    molarMassCathodeG: 63.5,
    valencyZ: 2,
    liquidColorHex: 0x0284c7,
    cations: ['Cu²⁺', 'H⁺'],
    anions: ['SO₄²⁻', 'OH⁻'],
  },
  cuso4_copper: {
    id: 'cuso4_copper',
    shortLabel: 'CuSO₄(aq) · Copper',
    cathodeEq: 'Cu²⁺ + 2e⁻ → Cu(s) [Gains]',
    anodeEq: 'Cu(s) → Cu²⁺ + 2e⁻ [Dissolves]',
    cathodeResultShort: 'Pure Cu Cathode (−) thickens',
    anodeResultShort: 'Copper Anode (+) dissolves thinner',
    testVerificationShort: 'Anode loss = Cathode gain · Blue color stays constant',
    molarMassCathodeG: 63.5,
    valencyZ: 2,
    liquidColorHex: 0x0369a1,
    cations: ['Cu²⁺', 'H⁺'],
    anions: ['SO₄²⁻', 'OH⁻'],
  },
  brine_nacl: {
    id: 'brine_nacl',
    shortLabel: 'Brine NaCl(aq) · Carbon',
    cathodeEq: '2H⁺ + 2e⁻ → H₂(g)',
    anodeEq: '2Cl⁻ → Cl₂(g) + 2e⁻',
    cathodeResultShort: 'H₂ gas bubbles at Cathode (−)',
    anodeResultShort: 'Green-yellow Cl₂ gas at Anode (+)',
    testVerificationShort: 'Pop test (H₂) · Damp litmus bleached (Cl₂) · NaOH left',
    molarMassCathodeG: 2.0,
    valencyZ: 2,
    liquidColorHex: 0x38bdf8,
    cations: ['Na⁺', 'H⁺'],
    anions: ['Cl⁻', 'OH⁻'],
  },
  pbbr2_molten: {
    id: 'pbbr2_molten',
    shortLabel: 'Molten PbBr₂(l) · Burner',
    isMolten: true,
    cathodeEq: 'Pb²⁺ + 2e⁻ → Pb(l)',
    anodeEq: '2Br⁻ → Br₂(g) + 2e⁻',
    cathodeResultShort: 'Silvery molten Lead (Pb) at Cathode (−)',
    anodeResultShort: 'Red-brown Bromine (Br₂) vapor at Anode (+)',
    testVerificationShort: 'Heat melts PbBr₂ so Pb²⁺ and Br⁻ ions move freely',
    molarMassCathodeG: 207.2,
    valencyZ: 2,
    liquidColorHex: 0xd97706,
    cations: ['Pb²⁺', 'Pb²⁺'],
    anions: ['Br⁻', 'Br⁻'],
  },
};

interface HalfCellSpec {
  id: HalfCellMetalId;
  name: string;
  ionLabel: string;
  e0Volts: number;
  rodColorHex: number;
  solutionColorHex: number;
  halfEqReduction: string;
  halfEqOxidation: string;
}

const HALF_CELLS: Record<HalfCellMetalId, HalfCellSpec> = {
  Mg: {
    id: 'Mg',
    name: 'Magnesium (Mg)',
    ionLabel: 'Mg²⁺',
    e0Volts: -2.37,
    rodColorHex: 0xcbd5e1,
    solutionColorHex: 0x7dd3fc,
    halfEqReduction: 'Mg²⁺ + 2e⁻ → Mg(s)',
    halfEqOxidation: 'Mg(s) → Mg²⁺ + 2e⁻',
  },
  Zn: {
    id: 'Zn',
    name: 'Zinc (Zn)',
    ionLabel: 'Zn²⁺',
    e0Volts: -0.76,
    rodColorHex: 0x94a3b8,
    solutionColorHex: 0xbae6fd,
    halfEqReduction: 'Zn²⁺ + 2e⁻ → Zn(s)',
    halfEqOxidation: 'Zn(s) → Zn²⁺ + 2e⁻',
  },
  Fe: {
    id: 'Fe',
    name: 'Iron (Fe)',
    ionLabel: 'Fe²⁺',
    e0Volts: -0.44,
    rodColorHex: 0x64748b,
    solutionColorHex: 0x86efac,
    halfEqReduction: 'Fe²⁺ + 2e⁻ → Fe(s)',
    halfEqOxidation: 'Fe(s) → Fe²⁺ + 2e⁻',
  },
  Cu: {
    id: 'Cu',
    name: 'Copper (Cu)',
    ionLabel: 'Cu²⁺',
    e0Volts: +0.34,
    rodColorHex: 0xd97706,
    solutionColorHex: 0x0284c7,
    halfEqReduction: 'Cu²⁺ + 2e⁻ → Cu(s)',
    halfEqOxidation: 'Cu(s) → Cu²⁺ + 2e⁻',
  },
  Ag: {
    id: 'Ag',
    name: 'Silver (Ag)',
    ionLabel: 'Ag⁺',
    e0Volts: +0.8,
    rodColorHex: 0xf1f5f9,
    solutionColorHex: 0xe0f2fe,
    halfEqReduction: 'Ag⁺ + e⁻ → Ag(s)',
    halfEqOxidation: 'Ag(s) → Ag⁺ + e⁻',
  },
};

interface FilmChapter {
  id: string;
  title: string;
  t0: number;
  t1: number;
  caption: string;
  bench: ElectrochemBenchId;
  presetId: ElectrolytePresetId;
  step: number;
  leftMetal?: HalfCellMetalId;
  rightMetal?: HalfCellMetalId;
}

const FILM_DURATION = 50;
const FILM_CHAPTERS: FilmChapter[] = [
  {
    id: 'molten',
    title: '1. Molten Salt Electrolysis',
    t0: 0,
    t1: 10,
    caption:
      'Solid lead(II) bromide cannot conduct. Heat it over a burner until molten so Pb²⁺ moves to the cathode (−) and Br⁻ forms red-brown bromine at the anode (+).',
    bench: 'electrolysis',
    presetId: 'pbbr2_molten',
    step: 5,
  },
  {
    id: 'brine',
    title: '2. Concentrated Brine NaCl(aq)',
    t0: 10,
    t1: 20,
    caption:
      'In concentrated sodium chloride solution, H⁺ is discharged before Na⁺ to bubble H₂ at the cathode, while Cl⁻ forms yellow-green Cl₂ gas at the anode.',
    bench: 'electrolysis',
    presetId: 'brine_nacl',
    step: 5,
  },
  {
    id: 'copper',
    title: '3. CuSO₄: Carbon vs Active Copper',
    t0: 20,
    t1: 30,
    caption:
      'With active copper electrodes, the copper anode dissolves as Cu²⁺ at the exact rate pure copper plates onto the cathode—keeping the blue solution constant.',
    bench: 'electrolysis',
    presetId: 'cuso4_copper',
    step: 5,
  },
  {
    id: 'plating',
    title: '4. Electroplating a Steel Key',
    t0: 30,
    t1: 40,
    caption:
      'To electroplate a steel key with copper, hang the key at the negative cathode (−) and pure copper at the anode (+) in CuSO₄(aq).',
    bench: 'electroplating',
    presetId: 'cuso4_copper',
    step: 5,
  },
  {
    id: 'galvanic',
    title: '5. Galvanic (Daniell) Cell & Salt Bridge',
    t0: 40,
    t1: 50,
    caption:
      'A galvanic cell works in reverse: Zinc loses electrons more easily than Copper, pushing 1.10 V through the wire while the salt bridge balances ion charge.',
    bench: 'galvanic_cell',
    presetId: 'cuso4_inert',
    step: 5,
    leftMetal: 'Zn',
    rightMetal: 'Cu',
  },
];

interface CoachStep {
  title: string;
  prompt: string;
  targetHint: string;
}

const TUTORIAL_COACH_STEPS: CoachStep[] = [
  {
    title: 'Step 1 of 5 · Pick an Electrolyte',
    prompt: 'Click "Brine NaCl(aq)" or "Molten PbBr₂" in the bottom dock to set up the beaker.',
    targetHint: 'Electrolyte Pills',
  },
  {
    title: 'Step 2 of 5 · Advance the Practical Procedure',
    prompt: 'Click "Next: Step 2" (or any step button 1–6) to lower the electrodes and switch on DC power.',
    targetHint: 'Step 1–6 Bar',
  },
  {
    title: 'Step 3 of 5 · Try Copper Electroplating',
    prompt: 'Switch to the "2. Electroplating Key" bench tab in the dock to coat a 3D steel key with copper.',
    targetHint: 'Bench Tabs',
  },
  {
    title: 'Step 4 of 5 · Build a Galvanic Cell',
    prompt: 'Switch to "3. Galvanic Cell (E°)" and pair Zinc (Zn) with Copper (Cu) or Silver (Ag) to measure cell voltage.',
    targetHint: 'Bench Tabs',
  },
  {
    title: 'Step 5 of 5 · Toggle 3D Apparatus Labels',
    prompt: 'Use the "Labels" button in the top bar anytime to show or hide 3D electrode callouts during class.',
    targetHint: 'Top Bar Labels',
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

function createIonSpriteTexture(
  label: string,
  bgColor: string,
  borderColor: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);

  const grad = ctx.createRadialGradient(size * 0.38, size * 0.34, 8, size * 0.5, size * 0.5, 56);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.28, bgColor);
  grad.addColorStop(1, borderColor);

  ctx.beginPath();
  ctx.arc(size / 2, size / 2, 54, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 32px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.65)';
  ctx.shadowBlur = 6;
  ctx.fillText(label, size / 2, size / 2 + 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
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
  ctx.font = '800 25px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, w / 2, 40);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 19px "JetBrains Mono", monospace';
  ctx.fillText(subtitle, w / 2, 72);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export const Electrolysis3DSimulation: React.FC<Electrolysis3DSimulationProps> = () => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [benchId, setBenchId] = useState<ElectrochemBenchId>('electrolysis');
  const [presetId, setPresetId] = useState<ElectrolytePresetId>('cuso4_inert');
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [autoPlayDemo, setAutoPlayDemo] = useState<boolean>(false);
  const [currentAmps, setCurrentAmps] = useState<number>(2.5);
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);

  // Galvanic Cell Half-Cell Metals
  const [leftMetal, setLeftMetal] = useState<HalfCellMetalId>('Zn');
  const [rightMetal, setRightMetal] = useState<HalfCellMetalId>('Cu');

  // Watch Lesson ("Short Film" with Take Over From Here)
  const [watchOpen, setWatchOpen] = useState<boolean>(false);
  const [watchPlaying, setWatchPlaying] = useState<boolean>(false);
  const [watchTime, setWatchTime] = useState<number>(0);
  const [watchSpeed, setWatchSpeed] = useState<1 | 1.5>(1);
  const [watchEndedModal, setWatchEndedModal] = useState<boolean>(false);

  // Guided Spotlight Coach ("Tutorial")
  const [tutorialActive, setTutorialActive] = useState<boolean>(false);
  const [tutorialIdx, setTutorialIdx] = useState<number>(0);

  const stateRef = useRef({
    benchId,
    presetId,
    currentStep,
    currentAmps,
    showLabels,
    leftMetal,
    rightMetal,
  });

  useEffect(() => {
    stateRef.current = {
      benchId,
      presetId,
      currentStep,
      currentAmps,
      showLabels,
      leftMetal,
      rightMetal,
    };
  }, [benchId, presetId, currentStep, currentAmps, showLabels, leftMetal, rightMetal]);

  // Step-by-step auto-play timer (when not in Watch Lesson mode)
  useEffect(() => {
    if (!autoPlayDemo || watchOpen) return;
    const timer = window.setInterval(() => {
      setCurrentStep((prev) => {
        if (prev >= 6) {
          setAutoPlayDemo(false);
          return 6;
        }
        return prev + 1;
      });
    }, 4200);
    return () => window.clearInterval(timer);
  }, [autoPlayDemo, watchOpen]);

  // Watch Lesson film playback loop
  useEffect(() => {
    if (!watchOpen || !watchPlaying) return;
    const interval = window.setInterval(() => {
      setWatchTime((prev) => {
        const next = prev + 0.25 * watchSpeed;
        if (next >= FILM_DURATION) {
          setWatchPlaying(false);
          setWatchEndedModal(true);
          return FILM_DURATION;
        }
        return next;
      });
    }, 250);
    return () => window.clearInterval(interval);
  }, [watchOpen, watchPlaying, watchSpeed]);

  // Sync bench state with current Watch Lesson film chapter
  const activeFilmChapter = useMemo(() => {
    return (
      FILM_CHAPTERS.find((c) => watchTime >= c.t0 && watchTime < c.t1) ||
      FILM_CHAPTERS[FILM_CHAPTERS.length - 1]
    );
  }, [watchTime]);

  useEffect(() => {
    if (!watchOpen) return;
    setBenchId(activeFilmChapter.bench);
    setPresetId(activeFilmChapter.presetId);
    setCurrentStep(activeFilmChapter.step);
    if (activeFilmChapter.leftMetal) setLeftMetal(activeFilmChapter.leftMetal);
    if (activeFilmChapter.rightMetal) setRightMetal(activeFilmChapter.rightMetal);
  }, [watchOpen, activeFilmChapter]);

  const preset = ELECTROLYTE_PRESETS[presetId];
  const stepMeta = PRACTICAL_STEPS[currentStep - 1] || PRACTICAL_STEPS[0];

  // Galvanic cell potential calculation
  const galvanicInfo = useMemo(() => {
    const L = HALF_CELLS[leftMetal];
    const R = HALF_CELLS[rightMetal];
    const eCell = R.e0Volts - L.e0Volts;
    const isSame = leftMetal === rightMetal;
    const anode = L.e0Volts <= R.e0Volts ? L : R;
    const cathode = L.e0Volts <= R.e0Volts ? R : L;
    const absVolts = Math.abs(eCell);
    return { L, R, eCell, absVolts, isSame, anode, cathode };
  }, [leftMetal, rightMetal]);

  const massDepositedGrams = useMemo(() => {
    if (currentStep < 5) return 0;
    const timeSeconds = currentStep === 5 ? 600 : 1200;
    const Q = currentAmps * timeSeconds;
    const m =
      benchId === 'electroplating'
        ? (Q * 63.5) / (2 * 96500)
        : (Q * preset.molarMassCathodeG) / (preset.valencyZ * 96500);
    return m;
  }, [currentStep, currentAmps, preset, benchId]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = container.clientWidth || 860;
    const height = container.clientHeight || 540;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#060c18');
    scene.fog = new THREE.FogExp2('#060c18', 0.028);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 3.3, 8.9);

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
    controls.maxDistance = 16;
    controls.target.set(0, 1.5, 0);

    // 3-Point Studio Lighting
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
      new THREE.BoxGeometry(11, 0.25, 6),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.7, metalness: 0.2 })
    );
    bench.position.y = -0.13;
    bench.receiveShadow = true;
    scene.add(bench);

    // =========================================================================
    // GROUP A: SINGLE-BEAKER CELL (Electrolysis Bench & Electroplating Bench)
    // =========================================================================
    const singleCellGroup = new THREE.Group();
    scene.add(singleCellGroup);

    const beakerRadius = 2.05;
    const beakerHeight = 3.1;

    const liquidGeo = new THREE.CylinderGeometry(1.94, 1.94, 2.35, 36);
    const liquidMat = new THREE.MeshPhysicalMaterial({
      color: 0x0284c7,
      transparent: true,
      opacity: 0.35,
      roughness: 0.12,
      metalness: 0.05,
      depthWrite: false,
    });
    const liquidMesh = new THREE.Mesh(liquidGeo, liquidMat);
    liquidMesh.position.y = 1.22;
    liquidMesh.renderOrder = 2;
    singleCellGroup.add(liquidMesh);

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xe2e8f0,
      transparent: true,
      opacity: isSoftwareGl ? 0.22 : 0.18,
      roughness: 0.08,
      metalness: 0.1,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const beakerWall = new THREE.Mesh(
      new THREE.CylinderGeometry(beakerRadius, beakerRadius, beakerHeight, 40, 1, true),
      glassMat
    );
    beakerWall.position.y = 1.56;
    beakerWall.renderOrder = 4;
    singleCellGroup.add(beakerWall);

    const beakerRim = new THREE.Mesh(
      new THREE.TorusGeometry(beakerRadius, 0.045, 12, 40),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.2, metalness: 0.4 })
    );
    beakerRim.rotation.x = Math.PI / 2;
    beakerRim.position.y = 3.11;
    singleCellGroup.add(beakerRim);

    // Bunsen Flame under Beaker for Molten PbBr2 mode
    const burnerFlame = new THREE.Mesh(
      new THREE.ConeGeometry(0.45, 0.85, 16),
      new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.85 })
    );
    burnerFlame.position.set(0, 0.25, 0);
    burnerFlame.visible = false;
    singleCellGroup.add(burnerFlame);

    // Step 1 Reagent Pouring Bottle & Stream
    const bottleGroup = new THREE.Group();
    const bottleBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.45, 1.35, 24),
      new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.55,
        roughness: 0.15,
      })
    );
    const bottleNeck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.24, 0.45, 20),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2 })
    );
    bottleNeck.position.y = 0.85;
    bottleGroup.add(bottleBody, bottleNeck);
    bottleGroup.position.set(2.3, 4.1, 0);
    bottleGroup.rotation.z = 2.15;
    singleCellGroup.add(bottleGroup);

    const pourStreamMat = new THREE.MeshBasicMaterial({
      color: 0x0284c7,
      transparent: true,
      opacity: 0.7,
    });
    const pourStream = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.09, 2.3, 14),
      pourStreamMat
    );
    pourStream.position.set(1.25, 2.45, 0);
    singleCellGroup.add(pourStream);

    // Electrodes Group (Anode + Left, Cathode − Right / Steel Key for Electroplating)
    const ANODE_X = -1.05;
    const CATHODE_X = 1.05;
    const electrodesGroup = new THREE.Group();
    singleCellGroup.add(electrodesGroup);

    const carbonMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.65,
      metalness: 0.35,
    });
    const copperMetalMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      emissive: 0x7c2d12,
      emissiveIntensity: 0.2,
      roughness: 0.28,
      metalness: 0.85,
    });
    const steelKeyMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.25,
      metalness: 0.88,
    });

    const anodeRod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 2.75, 24),
      carbonMat
    );
    anodeRod.position.set(ANODE_X, 1.85, 0);
    anodeRod.castShadow = !isSoftwareGl;
    electrodesGroup.add(anodeRod);

    const anodeCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.26, 0.26, 0.22, 20),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3, metalness: 0.5 })
    );
    anodeCap.position.set(ANODE_X, 3.28, 0);
    electrodesGroup.add(anodeCap);

    const cathodeRod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 2.75, 24),
      carbonMat
    );
    cathodeRod.position.set(CATHODE_X, 1.85, 0);
    cathodeRod.castShadow = !isSoftwareGl;
    electrodesGroup.add(cathodeRod);

    const copperPlatingSleeve = new THREE.Mesh(
      new THREE.CylinderGeometry(0.25, 0.255, 1.65, 24),
      copperMetalMat
    );
    copperPlatingSleeve.position.set(CATHODE_X, 1.32, 0);
    electrodesGroup.add(copperPlatingSleeve);

    // 3D Steel Key Object for Bench 2 (Electroplating)
    const steelKeyGroup = new THREE.Group();
    steelKeyGroup.position.set(CATHODE_X, 1.35, 0);
    const keyRing = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.075, 14, 28), steelKeyMat);
    keyRing.position.y = 0.55;
    const keyShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.15, 16), steelKeyMat);
    keyShaft.position.y = -0.15;
    const keyTooth1 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.08), steelKeyMat);
    keyTooth1.position.set(-0.14, -0.45, 0);
    const keyTooth2 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.1, 0.08), steelKeyMat);
    keyTooth2.position.set(-0.17, -0.65, 0);
    const keyHangWire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 1.1, 8),
      copperMetalMat
    );
    keyHangWire.position.y = 1.35;
    steelKeyGroup.add(keyRing, keyShaft, keyTooth1, keyTooth2, keyHangWire);
    steelKeyGroup.visible = false;
    electrodesGroup.add(steelKeyGroup);

    const cathodeCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.26, 0.26, 0.22, 20),
      new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.3, metalness: 0.5 })
    );
    cathodeCap.position.set(CATHODE_X, 3.28, 0);
    electrodesGroup.add(cathodeCap);

    // 3D Floating Signs above Anode & Cathode
    const anodeLabelTex = createBannerSpriteTexture('ANODE (+)', 'Oxidation · Anions (−)', '#f87171', maxAniso);
    const cathodeLabelTex = createBannerSpriteTexture('CATHODE (−)', 'Reduction · Cations (+)', '#38bdf8', maxAniso);

    const anodeSign = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: anodeLabelTex, transparent: true, depthWrite: false })
    );
    anodeSign.scale.set(1.55, 0.46, 1);
    anodeSign.position.set(ANODE_X - 0.35, 3.72, 0.2);
    electrodesGroup.add(anodeSign);

    const cathodeSign = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: cathodeLabelTex, transparent: true, depthWrite: false })
    );
    cathodeSign.scale.set(1.55, 0.46, 1);
    cathodeSign.position.set(CATHODE_X + 0.35, 3.72, 0.2);
    electrodesGroup.add(cathodeSign);

    // Overhead DC Power Supply & Wires
    const circuitGroup = new THREE.Group();
    singleCellGroup.add(circuitGroup);

    const batteryBox = new THREE.Group();
    batteryBox.position.set(0, 4.45, 0);
    const boxBody = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 0.65, 0.65),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.6 })
    );
    batteryBox.add(boxBody);

    const postPlus = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.09, 0.24, 14),
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.3 })
    );
    postPlus.position.set(-0.55, -0.38, 0);
    batteryBox.add(postPlus);

    const postMinus = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.09, 0.24, 14),
      new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x3b82f6, emissiveIntensity: 0.3 })
    );
    postMinus.position.set(0.55, -0.38, 0);
    batteryBox.add(postMinus);
    circuitGroup.add(batteryBox);

    const leftWireCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(ANODE_X, 3.38, 0),
      new THREE.Vector3(ANODE_X, 4.2, 0),
      new THREE.Vector3(-0.55, 4.2, 0),
      new THREE.Vector3(-0.55, 4.05, 0),
    ]);
    const rightWireCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.55, 4.05, 0),
      new THREE.Vector3(0.55, 4.2, 0),
      new THREE.Vector3(CATHODE_X, 4.2, 0),
      new THREE.Vector3(CATHODE_X, 3.38, 0),
    ]);

    circuitGroup.add(
      new THREE.Mesh(
        new THREE.TubeGeometry(leftWireCurve, 24, 0.035, 10, false),
        new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 })
      ),
      new THREE.Mesh(
        new THREE.TubeGeometry(rightWireCurve, 24, 0.035, 10, false),
        new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.4 })
      )
    );

    const electronCount = 16;
    const electronMeshes: THREE.Mesh[] = [];
    const electronGeo = new THREE.SphereGeometry(0.078, 12, 12);
    const electronMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
    for (let i = 0; i < electronCount; i++) {
      const em = new THREE.Mesh(electronGeo, electronMat);
      circuitGroup.add(em);
      electronMeshes.push(em);
    }

    // 3D Cation & Anion Sprites
    const texMap: Record<string, THREE.CanvasTexture> = {
      'Cu²⁺': createIonSpriteTexture('Cu²⁺', '#2563eb', '#1d4ed8', maxAniso),
      'H⁺': createIonSpriteTexture('H⁺', '#06b6d4', '#0e7490', maxAniso),
      'Na⁺': createIonSpriteTexture('Na⁺', '#8b5cf6', '#6d28d9', maxAniso),
      'Pb²⁺': createIonSpriteTexture('Pb²⁺', '#64748b', '#334155', maxAniso),
      'SO₄²⁻': createIonSpriteTexture('SO₄²⁻', '#f59e0b', '#b45309', maxAniso),
      'OH⁻': createIonSpriteTexture('OH⁻', '#ec4899', '#be185d', maxAniso),
      'Cl⁻': createIonSpriteTexture('Cl⁻', '#10b981', '#047857', maxAniso),
      'Br⁻': createIonSpriteTexture('Br⁻', '#ea580c', '#9a3412', maxAniso),
      'K⁺': createIonSpriteTexture('K⁺', '#38bdf8', '#0284c7', maxAniso),
      'NO₃⁻': createIonSpriteTexture('NO₃⁻', '#fbbf24', '#d97706', maxAniso),
    };

    interface IonParticle {
      sprite: THREE.Sprite;
      isCation: boolean;
      isPrimaryIon: boolean;
      x: number;
      y: number;
      z: number;
      speed: number;
      phase: number;
    }

    const ionParticles: IonParticle[] = [];
    const totalIons = 26;
    for (let i = 0; i < totalIons; i++) {
      const isCation = i < totalIons / 2;
      const isPrimaryIon = i % 2 === 0;
      const mat = new THREE.SpriteMaterial({
        map: isCation ? texMap['Cu²⁺'] : texMap['SO₄²⁻'],
        transparent: true,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.scale.set(0.38, 0.38, 1);
      sprite.renderOrder = 3;
      const x = -0.85 + Math.random() * 1.7;
      const y = 0.45 + Math.random() * 1.65;
      const z = -0.95 + Math.random() * 1.9;
      sprite.position.set(x, y, z);
      singleCellGroup.add(sprite);
      ionParticles.push({
        sprite,
        isCation,
        isPrimaryIon,
        x,
        y,
        z,
        speed: 0.38 + (i % 5) * 0.08,
        phase: i * 1.13,
      });
    }

    // Bubbles for Anode & Cathode
    const bubbleCount = 34;
    const anodeBubbleMat = new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.78,
      roughness: 0.1,
    });
    const cathodeBubbleMat = new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      transparent: true,
      opacity: 0.8,
      roughness: 0.1,
    });
    const bubbleGeo = new THREE.SphereGeometry(0.058, 10, 10);
    const anodeBubbles = new THREE.InstancedMesh(bubbleGeo, anodeBubbleMat, bubbleCount);
    const cathodeBubbles = new THREE.InstancedMesh(bubbleGeo, cathodeBubbleMat, bubbleCount);
    anodeBubbles.frustumCulled = false;
    cathodeBubbles.frustumCulled = false;
    anodeBubbles.renderOrder = 3;
    cathodeBubbles.renderOrder = 3;
    singleCellGroup.add(anodeBubbles, cathodeBubbles);

    // =========================================================================
    // GROUP B: BENCH 3 — 3D GALVANIC / DANIELL CELL (Two Half-Cells + Salt Bridge)
    // =========================================================================
    const galvanicGroup = new THREE.Group();
    galvanicGroup.visible = false;
    scene.add(galvanicGroup);

    const LEFT_BEAKER_X = -1.95;
    const RIGHT_BEAKER_X = 1.95;

    const halfLiquidMatL = new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.35,
      roughness: 0.12,
      depthWrite: false,
    });
    const halfLiquidMatR = new THREE.MeshPhysicalMaterial({
      color: 0x0284c7,
      transparent: true,
      opacity: 0.38,
      roughness: 0.12,
      depthWrite: false,
    });

    const buildHalfBeaker = (bx: number, liqMat: THREE.Material) => {
      const grp = new THREE.Group();
      grp.position.x = bx;
      const liq = new THREE.Mesh(new THREE.CylinderGeometry(1.32, 1.32, 2.1, 32), liqMat);
      liq.position.y = 1.08;
      liq.renderOrder = 2;
      const wall = new THREE.Mesh(
        new THREE.CylinderGeometry(1.4, 1.4, 2.75, 32, 1, true),
        glassMat
      );
      wall.position.y = 1.38;
      wall.renderOrder = 4;
      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(1.4, 0.038, 12, 32),
        new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.2, metalness: 0.4 })
      );
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 2.75;
      grp.add(liq, wall, rim);
      return grp;
    };

    galvanicGroup.add(
      buildHalfBeaker(LEFT_BEAKER_X, halfLiquidMatL),
      buildHalfBeaker(RIGHT_BEAKER_X, halfLiquidMatR)
    );

    const leftMetalMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.3,
      metalness: 0.85,
    });
    const rightMetalMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.3,
      metalness: 0.85,
    });

    const leftElectrodePlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 2.55, 0.14),
      leftMetalMat
    );
    leftElectrodePlate.position.set(LEFT_BEAKER_X - 0.35, 1.75, 0);
    const rightElectrodePlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 2.55, 0.14),
      rightMetalMat
    );
    rightElectrodePlate.position.set(RIGHT_BEAKER_X + 0.35, 1.75, 0);
    galvanicGroup.add(leftElectrodePlate, rightElectrodePlate);

    // Inverted U-Tube Salt Bridge (KNO₃(aq)) connecting Left & Right Half-Cells
    const saltBridgeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(LEFT_BEAKER_X + 0.55, 1.25, 0),
      new THREE.Vector3(LEFT_BEAKER_X + 0.55, 3.05, 0),
      new THREE.Vector3(0, 3.25, 0),
      new THREE.Vector3(RIGHT_BEAKER_X - 0.55, 3.05, 0),
      new THREE.Vector3(RIGHT_BEAKER_X - 0.55, 1.25, 0),
    ]);
    const saltBridgeMesh = new THREE.Mesh(
      new THREE.TubeGeometry(saltBridgeCurve, 36, 0.22, 16, false),
      new THREE.MeshPhysicalMaterial({
        color: 0xfef08a,
        transparent: true,
        opacity: 0.42,
        roughness: 0.12,
        depthWrite: false,
      })
    );
    saltBridgeMesh.renderOrder = 3;
    galvanicGroup.add(saltBridgeMesh);

    const saltBridgeSignTex = createBannerSpriteTexture(
      'SALT BRIDGE',
      'K⁺ & NO₃⁻ Balance Charge',
      '#facc15',
      maxAniso
    );
    const saltBridgeSign = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: saltBridgeSignTex, transparent: true, depthWrite: false })
    );
    saltBridgeSign.scale.set(1.65, 0.46, 1);
    saltBridgeSign.position.set(0, 3.68, 0.2);
    galvanicGroup.add(saltBridgeSign);

    // Overhead Voltmeter & External Wire for Galvanic Cell
    const galvWireCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(LEFT_BEAKER_X - 0.35, 3.05, 0),
      new THREE.Vector3(LEFT_BEAKER_X - 0.35, 4.35, 0),
      new THREE.Vector3(0, 4.45, 0),
      new THREE.Vector3(RIGHT_BEAKER_X + 0.35, 4.35, 0),
      new THREE.Vector3(RIGHT_BEAKER_X + 0.35, 3.05, 0),
    ]);
    galvanicGroup.add(
      new THREE.Mesh(
        new THREE.TubeGeometry(galvWireCurve, 36, 0.036, 10, false),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 })
      )
    );

    const galvElectrons: THREE.Mesh[] = [];
    for (let i = 0; i < 12; i++) {
      const ge = new THREE.Mesh(electronGeo, electronMat);
      galvanicGroup.add(ge);
      galvElectrons.push(ge);
    }

    const dummy = new THREE.Object3D();
    let lastPresetId: ElectrolytePresetId | null = null;
    let lastStep = 0;
    let stepProgress = 0;
    let camMoving = false;
    const targetPos = new THREE.Vector3(0, 3.3, 8.9);
    const targetLook = new THREE.Vector3(0, 1.5, 0);

    controls.addEventListener('start', () => {
      camMoving = false;
    });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    const clock = new THREE.Clock();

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
      const activeMeta = ELECTROLYTE_PRESETS[st.presetId];

      const isGalvanic = st.benchId === 'galvanic_cell';
      const isPlating = st.benchId === 'electroplating';
      singleCellGroup.visible = !isGalvanic;
      galvanicGroup.visible = isGalvanic;

      anodeSign.visible = st.showLabels;
      cathodeSign.visible = st.showLabels;
      saltBridgeSign.visible = st.showLabels;

      if (isGalvanic) {
        const L = HALF_CELLS[st.leftMetal];
        const R = HALF_CELLS[st.rightMetal];
        leftMetalMat.color.setHex(L.rodColorHex);
        rightMetalMat.color.setHex(R.rodColorHex);
        halfLiquidMatL.color.setHex(L.solutionColorHex);
        halfLiquidMatR.color.setHex(R.solutionColorHex);

        const diff = R.e0Volts - L.e0Volts;
        const dir = diff >= 0 ? 1 : -1;
        const activeFlow = Math.abs(diff) > 0.01;
        galvElectrons.forEach((ge, idx) => {
          ge.visible = activeFlow;
          if (!activeFlow) return;
          const u = ((elapsed * 0.45 * dir + idx / galvElectrons.length) % 1 + 1) % 1;
          ge.position.copy(galvWireCurve.getPointAt(u));
        });
      } else {
        // Camera transitions for Steps 1–6
        if (st.currentStep !== lastStep) {
          lastStep = st.currentStep;
          stepProgress = 0;
          camMoving = true;
          if (st.currentStep === 4) {
            targetPos.set(0, 2.2, 6.5);
            targetLook.set(0, 1.25, 0);
          } else if (st.currentStep === 5) {
            targetPos.set(0.65, 2.15, 5.9);
            targetLook.set(0.35, 1.3, 0);
          } else {
            targetPos.set(0, 3.3, 8.9);
            targetLook.set(0, 1.5, 0);
          }
        }

        stepProgress = Math.min(1, stepProgress + dt * 0.85);
        if (camMoving) {
          camera.position.lerp(targetPos, 1 - Math.exp(-5 * dt));
          controls.target.lerp(targetLook, 1 - Math.exp(-5 * dt));
          if (camera.position.distanceTo(targetPos) < 0.05) camMoving = false;
        }

        // Update materials and ion textures
        if (st.presetId !== lastPresetId || isPlating) {
          lastPresetId = st.presetId;
          const colorHex = isPlating ? 0x0284c7 : activeMeta.liquidColorHex;
          liquidMat.color.setHex(colorHex);
          pourStreamMat.color.setHex(colorHex);

          anodeRod.material =
            isPlating || st.presetId === 'cuso4_copper' ? copperMetalMat : carbonMat;
          cathodeRod.material =
            st.presetId === 'cuso4_copper' ? copperMetalMat : carbonMat;
          cathodeRod.visible = !isPlating;
          steelKeyGroup.visible = isPlating;

          anodeBubbleMat.color.setHex(
            st.presetId === 'brine_nacl'
              ? 0x86efac
              : st.presetId === 'pbbr2_molten'
              ? 0xea580c
              : 0xe0f2fe
          );

          const cats = isPlating ? ['Cu²⁺', 'H⁺'] : activeMeta.cations;
          const ans = isPlating ? ['SO₄²⁻', 'OH⁻'] : activeMeta.anions;
          ionParticles.forEach((p) => {
            const sm = p.sprite.material as THREE.SpriteMaterial;
            const key = p.isCation
              ? p.isPrimaryIon
                ? cats[0]
                : cats[1]
              : p.isPrimaryIon
              ? ans[0]
              : ans[1];
            sm.map = texMap[key] || texMap['Cu²⁺'];
            sm.needsUpdate = true;
          });
        }

        // Molten burner flame
        burnerFlame.visible = !isPlating && !!activeMeta.isMolten;
        if (burnerFlame.visible) {
          burnerFlame.scale.set(
            1 + Math.sin(elapsed * 14) * 0.08,
            1 + Math.cos(elapsed * 16) * 0.12,
            1
          );
        }

        const isStep1 = st.currentStep === 1;
        bottleGroup.visible = isStep1 && !activeMeta.isMolten && stepProgress < 0.92;
        pourStream.visible = isStep1 && !activeMeta.isMolten && stepProgress < 0.88;
        const fillRatio = isStep1 ? Math.max(0.15, stepProgress) : 1;
        liquidMesh.scale.set(1, fillRatio, 1);
        liquidMesh.position.y = 0.05 + (2.35 * fillRatio) / 2;

        if (st.currentStep === 1) {
          electrodesGroup.visible = false;
        } else if (st.currentStep === 2) {
          electrodesGroup.visible = true;
          electrodesGroup.position.y = (1 - stepProgress) * 2.1;
        } else {
          electrodesGroup.visible = true;
          electrodesGroup.position.y = 0;
        }

        const powerActive = st.currentStep >= 3;
        circuitGroup.visible = powerActive;

        const ionsMigrating = st.currentStep >= 4;
        const flowRate = ionsMigrating ? st.currentAmps * 0.44 : 0;

        ionParticles.forEach((p, idx) => {
          p.sprite.visible = !isStep1 || idx / totalIons <= fillRatio;
          if (!p.sprite.visible) return;
          if (ionsMigrating) {
            const dir = p.isCation ? 1 : -1;
            p.x += dir * p.speed * flowRate * dt;
            p.y += Math.sin(elapsed * 2.5 + p.phase) * 0.14 * dt;
            if (p.isCation && p.x > 0.82) {
              p.x = -0.65 + Math.random() * 0.9;
              p.y = 0.45 + Math.random() * 1.65;
            } else if (!p.isCation && p.x < -0.82) {
              p.x = -0.25 + Math.random() * 0.9;
              p.y = 0.45 + Math.random() * 1.65;
            }
          } else {
            p.x += Math.cos(elapsed * 1.6 + p.phase) * 0.09 * dt;
            p.y += Math.sin(elapsed * 1.8 + p.phase) * 0.09 * dt;
          }
          p.sprite.position.set(p.x, p.y, p.z);
        });

        electronMeshes.forEach((em, idx) => {
          em.visible = powerActive;
          if (!powerActive) return;
          const half = electronCount / 2;
          const eSpeed = st.currentAmps * 0.28;
          const t = ((elapsed * eSpeed + idx / half) % 1 + 1) % 1;
          const pos =
            idx < half ? leftWireCurve.getPointAt(t) : rightWireCurve.getPointAt(t);
          em.position.copy(pos);
        });

        const isDischarging = st.currentStep >= 5;
        const dischargeAmount =
          st.currentStep === 5 ? stepProgress * 0.65 : st.currentStep === 6 ? 1.0 : 0;

        if (isPlating) {
          copperPlatingSleeve.visible = false;
          // Smoothly blend steel key material from steel grey to gleaming copper!
          steelKeyMat.color.lerpColors(
            new THREE.Color(0x94a3b8),
            new THREE.Color(0xd97706),
            isDischarging ? Math.min(1, dischargeAmount * 1.15) : 0
          );
          const thinScale = Math.max(0.58, 1 - dischargeAmount * 0.35);
          anodeRod.scale.set(thinScale, 1, thinScale);
        } else {
          if (
            isDischarging &&
            (st.presetId === 'cuso4_inert' || st.presetId === 'cuso4_copper')
          ) {
            copperPlatingSleeve.visible = true;
            const thickness = 1 + dischargeAmount * 0.45;
            copperPlatingSleeve.scale.set(thickness, 1, thickness);
          } else {
            copperPlatingSleeve.visible = false;
          }

          if (isDischarging && st.presetId === 'cuso4_copper') {
            const thinScale = Math.max(0.55, 1 - dischargeAmount * 0.38);
            anodeRod.scale.set(thinScale, 1, thinScale);
          } else {
            anodeRod.scale.set(1, 1, 1);
          }
        }

        const showAnodeGas =
          !isPlating &&
          isDischarging &&
          (st.presetId === 'cuso4_inert' ||
            st.presetId === 'brine_nacl' ||
            st.presetId === 'pbbr2_molten');
        anodeBubbles.visible = showAnodeGas;
        if (showAnodeGas) {
          for (let i = 0; i < bubbleCount; i++) {
            const bCycle = (elapsed * 0.85 + i * (1 / bubbleCount)) % 1;
            const angle = i * 2.4;
            const rad = 0.25 + (i % 3) * 0.04;
            dummy.position.set(
              ANODE_X + Math.cos(angle) * rad,
              0.55 + bCycle * 1.8,
              Math.sin(angle) * rad
            );
            dummy.scale.setScalar(0.6 + bCycle * 0.65);
            dummy.updateMatrix();
            anodeBubbles.setMatrixAt(i, dummy.matrix);
          }
          anodeBubbles.instanceMatrix.needsUpdate = true;
        }

        const showCathodeGas = !isPlating && isDischarging && st.presetId === 'brine_nacl';
        cathodeBubbles.visible = showCathodeGas;
        if (showCathodeGas) {
          for (let i = 0; i < bubbleCount; i++) {
            const bCycle = (elapsed * 0.95 + i * (1 / bubbleCount)) % 1;
            const angle = i * 2.4;
            const rad = 0.25 + (i % 3) * 0.04;
            dummy.position.set(
              CATHODE_X + Math.cos(angle) * rad,
              0.55 + bCycle * 1.8,
              Math.sin(angle) * rad
            );
            dummy.scale.setScalar(0.6 + bCycle * 0.65);
            dummy.updateMatrix();
            cathodeBubbles.setMatrixAt(i, dummy.matrix);
          }
          cathodeBubbles.instanceMatrix.needsUpdate = true;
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
      anodeLabelTex.dispose();
      cathodeLabelTex.dispose();
      saltBridgeSignTex.dispose();
      Object.values(texMap).forEach((t) => t.dispose());
      renderer.dispose();
    };
  }, []);

  const currentCoach = TUTORIAL_COACH_STEPS[tutorialIdx] || TUTORIAL_COACH_STEPS[0];

  return (
    <div className="relative w-full h-[630px] sm:h-[690px] rounded-2xl overflow-hidden border border-slate-800 bg-[#060c18] select-none">
      {/* Isolated WebGL Mount Container */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />

      {/* Top Chrome Bar: Watch Lesson + Guided Tutorial + Labels Toggle + Live Equation */}
      <div className="absolute top-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="flex flex-wrap items-center gap-2 pointer-events-auto">
          {/* Watch Lesson Pill (ExamVoid style) */}
          <button
            type="button"
            onClick={() => {
              setTutorialActive(false);
              setAutoPlayDemo(false);
              setWatchOpen(true);
              setWatchEndedModal(false);
              setWatchTime(0);
              setWatchPlaying(true);
            }}
            className="px-3.5 py-1.5 rounded-full bg-white text-slate-950 hover:bg-slate-100 text-xs font-extrabold flex items-center gap-1.5 shadow-md cursor-pointer transition-transform hover:scale-105"
          >
            <Play className="w-3.5 h-3.5 fill-slate-950" />
            <span>Watch Lesson</span>
          </button>

          {/* Guided Tutorial Coach Pill */}
          <button
            type="button"
            onClick={() => {
              setWatchOpen(false);
              setWatchPlaying(false);
              setTutorialActive((v) => !v);
              setTutorialIdx(0);
            }}
            className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 border cursor-pointer transition-colors ${
              tutorialActive
                ? 'bg-emerald-500 border-emerald-300 text-slate-950 font-extrabold'
                : 'bg-slate-950/90 border-slate-700 text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>{tutorialActive ? 'End Tutorial' : 'Tutorial'}</span>
          </button>

          {/* 3D Labels Switch */}
          <button
            type="button"
            onClick={() => {
              setShowLabels((v) => !v);
              if (tutorialActive && tutorialIdx === 4) {
                setTutorialActive(false);
              }
            }}
            className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 border cursor-pointer transition-colors ${
              showLabels
                ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                : 'bg-slate-950/90 border-slate-800 text-slate-400'
            }`}
          >
            <Tag className="w-3.5 h-3.5" />
            <span>Labels</span>
          </button>
        </div>

        {/* Live Action / Equation Badge */}
        {benchId === 'galvanic_cell' ? (
          <div className="bg-slate-950/90 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white flex flex-wrap items-center gap-3 pointer-events-auto">
            <span className="font-mono font-extrabold text-amber-400 text-sm">
              E°cell = {galvanicInfo.isSame ? '0.00' : `+${galvanicInfo.absVolts.toFixed(2)}`} V
            </span>
            <span className="text-slate-600">|</span>
            <span className="font-mono">
              <strong className="text-rose-400">Anode (−):</strong>{' '}
              {galvanicInfo.anode.halfEqOxidation}
            </span>
            <span className="text-slate-600">|</span>
            <span className="font-mono">
              <strong className="text-sky-400">Cathode (+):</strong>{' '}
              {galvanicInfo.cathode.halfEqReduction}
            </span>
          </div>
        ) : (
          <div className="bg-slate-950/90 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white flex flex-wrap items-center gap-2.5 pointer-events-auto">
            <span className="px-2 py-0.5 rounded-md bg-emerald-600 text-white font-extrabold">
              {stepMeta.shortTitle}
            </span>
            <span className="font-bold text-slate-200">{stepMeta.actionInstruction}</span>
            {currentStep >= 4 && (
              <>
                <span className="text-slate-600">|</span>
                <span className="font-mono text-sky-300">
                  {benchId === 'electroplating'
                    ? 'Key (−): Cu²⁺ + 2e⁻ → Cu(s)'
                    : `Cathode (−): ${preset.cathodeEq}`}
                </span>
              </>
            )}
          </div>
        )}
      </div>

      {/* GUIDED TUTORIAL SPOTLIGHT COACH CARD */}
      {tutorialActive && (
        <div className="absolute top-16 left-3 z-20 max-w-sm bg-slate-950/95 border-2 border-emerald-400 rounded-2xl p-3.5 text-white shadow-2xl pointer-events-auto">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-400">
              {currentCoach.title}
            </span>
            <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
              Target: {currentCoach.targetHint}
            </span>
          </div>
          <p className="text-xs text-slate-200 leading-relaxed mb-3">{currentCoach.prompt}</p>
          <div className="flex items-center justify-between">
            <div className="flex gap-1">
              {TUTORIAL_COACH_STEPS.map((_, idx) => (
                <span
                  key={idx}
                  className={`w-2 h-2 rounded-full ${
                    idx === tutorialIdx ? 'bg-emerald-400' : 'bg-slate-700'
                  }`}
                />
              ))}
            </div>
            <div className="flex items-center gap-1.5">
              {tutorialIdx > 0 && (
                <button
                  type="button"
                  onClick={() => setTutorialIdx((i) => Math.max(0, i - 1))}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 text-xs font-bold cursor-pointer"
                >
                  Back
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  if (tutorialIdx < TUTORIAL_COACH_STEPS.length - 1) {
                    setTutorialIdx((i) => i + 1);
                  } else {
                    setTutorialActive(false);
                  }
                }}
                className="px-3 py-1 rounded-lg bg-emerald-500 text-slate-950 text-xs font-extrabold cursor-pointer"
              >
                {tutorialIdx < TUTORIAL_COACH_STEPS.length - 1 ? 'Next Tip →' : 'Finish'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* WATCH LESSON ("WHAT YOU SAW" END SUMMARY MODAL) */}
      {watchEndedModal && (
        <div className="absolute inset-0 z-30 bg-slate-950/80 flex items-center justify-center p-4 pointer-events-auto">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-5 max-w-lg w-full text-white shadow-2xl space-y-3">
            <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-400">
              What You Saw · Key Takeaways
            </div>
            <ul className="space-y-2 text-xs text-slate-200 list-disc pl-4 leading-relaxed">
              <li>
                <strong>Electrolysis</strong> uses DC current to decompose a molten or aqueous
                electrolyte: cations (+) reduce at the <strong>cathode (−)</strong>, anions (−)
                oxidize at the <strong>anode (+)</strong>.
              </li>
              <li>
                <strong>Electroplating</strong> places the object (steel key) at the{' '}
                <strong>cathode (−)</strong> and the plating metal (copper) at the{' '}
                <strong>anode (+)</strong>.
              </li>
              <li>
                <strong>Galvanic Cell</strong> generates voltage spontaneously from two different
                metals connected by a <strong>salt bridge</strong> (E°cell = E°cathode − E°anode).
              </li>
            </ul>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setWatchEndedModal(false);
                  setWatchTime(0);
                  setWatchPlaying(true);
                }}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold cursor-pointer"
              >
                Watch Again
              </button>
              <button
                type="button"
                onClick={() => {
                  setWatchEndedModal(false);
                  setWatchOpen(false);
                }}
                className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold cursor-pointer"
              >
                Explore Bench Yourself
              </button>
            </div>
          </div>
        </div>
      )}

      {/* WATCH LESSON SCRUB BAR & SUBTITLES (With "Take Over From Here") */}
      {watchOpen ? (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 w-[96%] max-w-4xl space-y-2.5 pointer-events-auto">
          <div className="bg-slate-950/90 border border-slate-800 rounded-2xl px-4 py-3 text-center">
            <div className="text-[11px] font-extrabold text-emerald-400 uppercase tracking-wider mb-1">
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
              onChange={(e) => {
                setWatchEndedModal(false);
                setWatchTime(Number(e.target.value));
              }}
              className="flex-1 min-w-[100px] accent-emerald-400 cursor-pointer"
            />

            <button
              type="button"
              onClick={() => setWatchSpeed((s) => (s === 1 ? 1.5 : 1))}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold cursor-pointer"
            >
              {watchSpeed}×
            </button>

            <button
              type="button"
              onClick={() => {
                setWatchPlaying(false);
                setWatchOpen(false);
                setWatchEndedModal(false);
              }}
              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold cursor-pointer"
            >
              Take over from here
            </button>

            <button
              type="button"
              onClick={() => {
                setWatchPlaying(false);
                setWatchOpen(false);
                setWatchEndedModal(false);
              }}
              className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white cursor-pointer"
              title="Exit Watch Lesson"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        /* COLLAPSIBLE 3-BENCH PRACTICAL BOTTOM DOCK */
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
                  <span>Show Lab Benches</span>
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
              {/* Row 0: 3 ExamVoid-style Bench Tabs */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-2">
                <div className="inline-flex flex-wrap gap-1 p-1 rounded-xl bg-slate-900 border border-slate-800">
                  {(
                    [
                      { id: 'electrolysis', label: '1. Electrolysis Bench' },
                      { id: 'electroplating', label: '2. Electroplating Key' },
                      { id: 'galvanic_cell', label: '3. Galvanic Cell (E°)' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setAutoPlayDemo(false);
                        setBenchId(tab.id);
                        if (tab.id === 'electroplating') {
                          setCurrentStep(5);
                        }
                        if (tutorialActive && tutorialIdx === 2 && tab.id === 'electroplating') {
                          setTutorialIdx(3);
                        } else if (
                          tutorialActive &&
                          tutorialIdx === 3 &&
                          tab.id === 'galvanic_cell'
                        ) {
                          setTutorialIdx(4);
                        }
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer transition-colors ${
                        benchId === tab.id
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {benchId !== 'galvanic_cell' && currentStep >= 5 && (
                  <span className="text-xs font-mono font-bold text-emerald-400">
                    Cathode Deposit (m = QM/zF): {massDepositedGrams.toFixed(2)} g
                  </span>
                )}
              </div>

              {benchId === 'galvanic_cell' ? (
                /* BENCH 3: GALVANIC / DANIELL CELL CONTROLS */
                <div className="flex flex-wrap items-center justify-between gap-3 pt-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-slate-300">Left Half-Cell:</span>
                    {(['Mg', 'Zn', 'Fe', 'Cu'] as HalfCellMetalId[]).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setLeftMetal(m)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                          leftMetal === m
                            ? 'bg-rose-600 border-rose-400 text-white'
                            : 'bg-slate-900 border-slate-800 text-slate-300'
                        }`}
                      >
                        {m} ({HALF_CELLS[m].e0Volts > 0 ? '+' : ''}
                        {HALF_CELLS[m].e0Volts.toFixed(2)}V)
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-slate-300">Right Half-Cell:</span>
                    {(['Cu', 'Ag', 'Fe', 'Zn'] as HalfCellMetalId[]).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setRightMetal(m)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                          rightMetal === m
                            ? 'bg-sky-600 border-sky-400 text-white'
                            : 'bg-slate-900 border-slate-800 text-slate-300'
                        }`}
                      >
                        {m} ({HALF_CELLS[m].e0Volts > 0 ? '+' : ''}
                        {HALF_CELLS[m].e0Volts.toFixed(2)}V)
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                /* BENCH 1 & 2: 6-STEP PLAYABLE PROCEDURE + ELECTROLYTE PILLS */
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-6 gap-1.5">
                    {PRACTICAL_STEPS.map((s) => {
                      const isActive = currentStep === s.step;
                      const isDone = currentStep > s.step;
                      return (
                        <button
                          key={s.step}
                          type="button"
                          onClick={() => {
                            setAutoPlayDemo(false);
                            setCurrentStep(s.step);
                            if (tutorialActive && tutorialIdx === 1) setTutorialIdx(2);
                          }}
                          className={`px-2.5 py-2 rounded-xl text-xs font-bold border text-left cursor-pointer transition-colors flex items-center justify-between ${
                            isActive
                              ? 'bg-emerald-600 border-emerald-400 text-white'
                              : isDone
                              ? 'bg-emerald-950/70 border-emerald-700/60 text-emerald-300'
                              : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          <span className="truncate">{s.shortTitle}</span>
                          {isDone && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                    {benchId === 'electrolysis' ? (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {Object.values(ELECTROLYTE_PRESETS).map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setAutoPlayDemo(false);
                              setPresetId(item.id);
                              setCurrentStep(1);
                              if (tutorialActive && tutorialIdx === 0) setTutorialIdx(1);
                            }}
                            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                              presetId === item.id
                                ? 'bg-sky-600 border-sky-400 text-white'
                                : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                            }`}
                          >
                            {item.shortLabel}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="text-xs font-bold text-amber-300">
                        Anode (+): Pure Copper Rod · Cathode (−): Steel Key in CuSO₄(aq)
                      </div>
                    )}

                    <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1">
                      <span className="text-[11px] font-bold text-amber-300">Current:</span>
                      <input
                        type="range"
                        min={1.0}
                        max={5.0}
                        step={0.5}
                        value={currentAmps}
                        onChange={(e) => setCurrentAmps(Number(e.target.value))}
                        className="w-20 accent-amber-400 cursor-pointer"
                      />
                      <span className="text-xs font-mono font-bold text-white">
                        {currentAmps.toFixed(1)}A
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          if (!autoPlayDemo && currentStep >= 6) setCurrentStep(1);
                          setAutoPlayDemo((v) => !v);
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                          autoPlayDemo
                            ? 'bg-amber-600 text-white'
                            : 'bg-slate-800 hover:bg-slate-700 text-emerald-300'
                        }`}
                      >
                        {autoPlayDemo ? (
                          <Pause className="w-3.5 h-3.5" />
                        ) : (
                          <Play className="w-3.5 h-3.5" />
                        )}
                        <span>{autoPlayDemo ? 'Pause' : 'Play Steps'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setAutoPlayDemo(false);
                          setCurrentStep((prev) => (prev < 6 ? prev + 1 : 1));
                          if (tutorialActive && tutorialIdx === 1) setTutorialIdx(2);
                        }}
                        className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold flex items-center gap-1 cursor-pointer"
                      >
                        <span>
                          {currentStep < 6 ? `Next: Step ${currentStep + 1}` : 'Restart'}
                        </span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setAutoPlayDemo(false);
                          setCurrentStep(1);
                          setCurrentAmps(2.5);
                        }}
                        className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                        title="Reset Bench"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Electrolysis3DSimulation;
