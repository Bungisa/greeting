import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RotateCcw } from 'lucide-react';

export type SimExperiment = 'coin' | 'die' | 'two_dice' | 'cards';
export type CardSuit = 'spades' | 'hearts' | 'diamonds' | 'clubs';

export interface PlayingCardItem {
  id: string;
  rank: string;
  suit: CardSuit;
  color: 'red' | 'black';
}

export interface Probability3DTableProps {
  darkMode: boolean;
  experiment: SimExperiment;
  rollToken: number;
  coinOutcome: 'H' | 'T';
  diceOutcome: [number, number];
  drawnCards: PlayingCardItem[];
  deckRemaining: number;
  onTriggerAction: () => void;
}

const SUIT_SYMBOL: Record<CardSuit, string> = {
  spades: '♠',
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
};

function detectSoftwareGl(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl =
      (probe.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (probe.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) return true;
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '') : '';
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
  } catch {
    return true;
  }
}

function makeFeltTexture(darkMode: boolean, maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  // Rich casino/lab baize gradient
  const grad = ctx.createRadialGradient(256, 256, 20, 256, 256, 330);
  if (darkMode) {
    grad.addColorStop(0, '#166549');
    grad.addColorStop(0.65, '#114d38');
    grad.addColorStop(1, '#0b3627');
  } else {
    grad.addColorStop(0, '#1b7a58');
    grad.addColorStop(0.65, '#156045');
    grad.addColorStop(1, '#0f4733');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle woven baize grain
  ctx.fillStyle = 'rgba(255,255,255,0.025)';
  for (let i = 0; i < 3200; i++) {
    const x = (i * 97) % 512;
    const y = (i * 53 + Math.floor(i / 5) * 11) % 512;
    ctx.fillRect(x, y, 2, 1);
  }

  // Subtle gold/cream experiment mat rings
  ctx.strokeStyle = 'rgba(245, 208, 122, 0.24)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(256, 256, 178, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(245, 208, 122, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.arc(256, 256, 162, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function makeCoinFaceTexture(side: 'H' | 'T', maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  const cx = 256;
  const cy = 256;

  // Brushed gold coin metallic base
  const grad = ctx.createRadialGradient(cx - 50, cy - 50, 20, cx, cy, 256);
  if (side === 'H') {
    grad.addColorStop(0, '#fde68a');
    grad.addColorStop(0.55, '#eab308');
    grad.addColorStop(1, '#a16207');
  } else {
    grad.addColorStop(0, '#fef08a');
    grad.addColorStop(0.55, '#d97706');
    grad.addColorStop(1, '#92400e');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Outer denticle rim
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, 232, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#fef3c7';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, 212, 0, Math.PI * 2);
  ctx.stroke();

  // Rim tick marks
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = 'rgba(120, 53, 15, 0.6)';
  ctx.lineWidth = 4;
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 216, Math.sin(a) * 216);
    ctx.lineTo(Math.cos(a) * 228, Math.sin(a) * 228);
    ctx.stroke();
  }
  ctx.restore();

  if (side === 'H') {
    // Stylized Crown Emblem
    ctx.save();
    ctx.translate(cx, cy - 26);
    ctx.fillStyle = '#78350f';
    ctx.strokeStyle = '#fef3c7';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-78, 42);
    ctx.lineTo(-92, -38);
    ctx.lineTo(-38, -2);
    ctx.lineTo(0, -64);
    ctx.lineTo(38, -2);
    ctx.lineTo(92, -38);
    ctx.lineTo(78, 42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Crown jewels
    ctx.fillStyle = '#fde68a';
    [-92, 0, 92].forEach((px, i) => {
      ctx.beginPath();
      ctx.arc(px, i === 1 ? -72 : -44, 9, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    ctx.font = '900 54px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fef9c3';
    ctx.fillText('HEADS', cx + 2, cy + 96);
    ctx.fillStyle = '#713f12';
    ctx.fillText('HEADS', cx, cy + 94);
  } else {
    // Tails Geometric Star & Laurel Crest
    ctx.save();
    ctx.translate(cx, cy - 24);
    ctx.fillStyle = '#78350f';
    ctx.strokeStyle = '#fef3c7';
    ctx.lineWidth = 5;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 78 : 34;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.font = '900 54px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fef9c3';
    ctx.fillText('TAILS', cx + 2, cy + 96);
    ctx.fillStyle = '#713f12';
    ctx.fillText('TAILS', cx, cy + 94);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function makeDieFaceTexture(val: number, maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  // Polished ivory face with subtle rounded bezel border
  ctx.fillStyle = '#f8f5ec';
  ctx.fillRect(0, 0, 256, 256);

  const grad = ctx.createRadialGradient(128, 128, 24, 128, 128, 155);
  grad.addColorStop(0, '#fffdf7');
  grad.addColorStop(0.75, '#f2ede1');
  grad.addColorStop(1, '#dfd6c3');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(12, 12, 232, 232, 34);
  ctx.fill();

  ctx.strokeStyle = 'rgba(148, 134, 110, 0.35)';
  ctx.lineWidth = 4;
  ctx.stroke();

  const pipCoords: Record<number, Array<[number, number]>> = {
    1: [[128, 128]],
    2: [
      [74, 74],
      [182, 182],
    ],
    3: [
      [70, 70],
      [128, 128],
      [186, 186],
    ],
    4: [
      [74, 74],
      [182, 74],
      [74, 182],
      [182, 182],
    ],
    5: [
      [72, 72],
      [184, 72],
      [128, 128],
      [72, 184],
      [184, 184],
    ],
    6: [
      [74, 64],
      [182, 64],
      [74, 128],
      [182, 128],
      [74, 192],
      [182, 192],
    ],
  };

  const isRed = val === 1 || val === 4;
  const pipRadius = val === 1 ? 28 : 21;
  for (const [px, py] of pipCoords[val] || []) {
    // Subtle recessed pit shadow
    ctx.beginPath();
    ctx.arc(px, py + 2, pipRadius + 2, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.fill();

    // Main pip
    ctx.beginPath();
    ctx.arc(px, py, pipRadius, 0, Math.PI * 2);
    ctx.fillStyle = isRed ? '#c81e1e' : '#111827';
    ctx.fill();

    // Tiny glossy highlight
    ctx.beginPath();
    ctx.arc(px - pipRadius * 0.28, py - pipRadius * 0.28, pipRadius * 0.22, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function makeCardBackTexture(maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 384;
  c.height = 540;
  const ctx = c.getContext('2d')!;

  // White card border
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 384, 540);

  // Royal navy card back panel
  ctx.fillStyle = '#1e3a8a';
  ctx.beginPath();
  ctx.roundRect(18, 18, 348, 504, 18);
  ctx.fill();

  // Ornate gold double border
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(30, 30, 324, 480, 12);
  ctx.stroke();

  // Diamond lattice pattern
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(36, 36, 312, 468, 8);
  ctx.clip();
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.28)';
  ctx.lineWidth = 2;
  for (let d = -540; d <= 540; d += 26) {
    ctx.beginPath();
    ctx.moveTo(d, 0);
    ctx.lineTo(d + 540, 540);
    ctx.moveTo(d + 540, 0);
    ctx.lineTo(d, 540);
    ctx.stroke();
  }
  ctx.restore();

  // Center medallion
  ctx.fillStyle = '#172554';
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(192, 270, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fbbf24';
  ctx.font = '700 44px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('✦', 192, 272);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function makeCardEdgeTexture(maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(0, 0, 64, 128);
  for (let y = 0; y < 128; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? 'rgba(100,116,139,0.28)' : 'rgba(255,255,255,0.65)';
    ctx.fillRect(0, y, 64, 1);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function makeCardFrontTexture(card: PlayingCardItem, maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 384;
  c.height = 540;
  const ctx = c.getContext('2d')!;

  // Ivory linen card stock
  ctx.fillStyle = '#fffdf8';
  ctx.fillRect(0, 0, 384, 540);

  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.roundRect(6, 6, 372, 528, 22);
  ctx.stroke();

  const ink = card.color === 'red' ? '#dc2626' : '#0f172a';
  const sym = SUIT_SYMBOL[card.suit];

  // Top-left corner index
  ctx.fillStyle = ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.font = '800 54px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(card.rank, 52, 26);
  ctx.font = '700 46px serif';
  ctx.fillText(sym, 52, 84);

  // Bottom-right rotated corner index
  ctx.save();
  ctx.translate(384, 540);
  ctx.rotate(Math.PI);
  ctx.font = '800 54px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(card.rank, 52, 26);
  ctx.font = '700 46px serif';
  ctx.fillText(sym, 52, 84);
  ctx.restore();

  // Inner decorative border for face cards & Aces
  const isCourt = card.rank === 'J' || card.rank === 'Q' || card.rank === 'K';
  if (isCourt) {
    ctx.fillStyle = card.color === 'red' ? 'rgba(220,38,38,0.06)' : 'rgba(15,23,42,0.05)';
    ctx.strokeStyle = card.color === 'red' ? 'rgba(220,38,38,0.35)' : 'rgba(15,23,42,0.3)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(90, 96, 204, 348, 14);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 124px Georgia, serif';
    ctx.fillText(card.rank, 192, 240);
    ctx.font = '700 84px serif';
    ctx.fillText(sym, 192, 355);
  } else if (card.rank === 'A') {
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 185px serif';
    ctx.fillText(sym, 192, 276);
  } else {
    // Classic clean numeric pip layout
    const n = parseInt(card.rank, 10);
    const L = 132;
    const M = 192;
    const R = 252;
    const T = 134;
    const TM = 202;
    const C = 270;
    const BM = 338;
    const B = 406;
    const layouts: Record<number, Array<[number, number]>> = {
      2: [
        [M, T],
        [M, B],
      ],
      3: [
        [M, T],
        [M, C],
        [M, B],
      ],
      4: [
        [L, T],
        [R, T],
        [L, B],
        [R, B],
      ],
      5: [
        [L, T],
        [R, T],
        [M, C],
        [L, B],
        [R, B],
      ],
      6: [
        [L, T],
        [R, T],
        [L, C],
        [R, C],
        [L, B],
        [R, B],
      ],
      7: [
        [L, T],
        [R, T],
        [M, TM],
        [L, C],
        [R, C],
        [L, B],
        [R, B],
      ],
      8: [
        [L, T],
        [R, T],
        [M, TM],
        [L, C],
        [R, C],
        [M, BM],
        [L, B],
        [R, B],
      ],
      9: [
        [L, T],
        [R, T],
        [L, TM],
        [R, TM],
        [M, C],
        [L, BM],
        [R, BM],
        [L, B],
        [R, B],
      ],
      10: [
        [L, T],
        [R, T],
        [M, 168],
        [L, TM + 18],
        [R, TM + 18],
        [L, BM - 18],
        [R, BM - 18],
        [M, 372],
        [L, B],
        [R, B],
      ],
    };

    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 66px serif';
    for (const [px, py] of layouts[n] || [[M, C]]) {
      ctx.save();
      ctx.translate(px, py);
      if (py > C + 10) ctx.rotate(Math.PI);
      ctx.fillText(sym, 0, 0);
      ctx.restore();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

// BoxGeometry material order: [+X, -X, +Y, -Y, +Z, -Z] -> [2, 5, 1, 6, 3, 4]
function targetQuaternionForDieFace(face: number, yawAngle: number): THREE.Quaternion {
  const up = new THREE.Vector3(0, 1, 0);
  const qFace = new THREE.Quaternion();
  switch (face) {
    case 1:
      qFace.identity();
      break;
    case 6:
      qFace.setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI);
      break;
    case 2:
      qFace.setFromUnitVectors(new THREE.Vector3(1, 0, 0), up);
      break;
    case 5:
      qFace.setFromUnitVectors(new THREE.Vector3(-1, 0, 0), up);
      break;
    case 3:
      qFace.setFromUnitVectors(new THREE.Vector3(0, 0, 1), up);
      break;
    case 4:
      qFace.setFromUnitVectors(new THREE.Vector3(0, 0, -1), up);
      break;
    default:
      qFace.identity();
  }
  const qYaw = new THREE.Quaternion().setFromAxisAngle(up, yawAngle);
  return qYaw.multiply(qFace);
}

function buildCompositeDie(
  faceMaterials: THREE.MeshPhysicalMaterial[],
  bevelMat: THREE.MeshPhysicalMaterial
): THREE.Group {
  const group = new THREE.Group();
  const s = 1.06;
  const coreGeo = new THREE.BoxGeometry(s, s, s);
  const core = new THREE.Mesh(coreGeo, faceMaterials);
  core.castShadow = true;
  core.receiveShadow = true;
  group.add(core);

  // Subtle corner spheres & edge ribs for tactile beveled silhouette
  const half = s / 2;
  const cornerGeo = new THREE.SphereGeometry(0.055, 10, 10);
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const cMesh = new THREE.Mesh(cornerGeo, bevelMat);
        cMesh.position.set(sx * (half - 0.025), sy * (half - 0.025), sz * (half - 0.025));
        group.add(cMesh);
      }
    }
  }
  return group;
}

export const Probability3DTable: React.FC<Probability3DTableProps> = ({
  darkMode,
  experiment,
  rollToken,
  coinOutcome,
  diceOutcome,
  drawnCards,
  deckRemaining,
  onTriggerAction,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef(onTriggerAction);
  triggerRef.current = onTriggerAction;

  const stateRef = useRef({
    darkMode,
    experiment,
    rollToken,
    coinOutcome,
    diceOutcome,
    drawnCards,
    deckRemaining,
  });

  // Reset camera callback stored in ref
  const resetCamRef = useRef<(() => void) | null>(null);
  const syncSceneRef = useRef<((animateThrow: boolean) => void) | null>(null);

  useEffect(() => {
    const prevToken = stateRef.current.rollToken;
    const prevExp = stateRef.current.experiment;
    stateRef.current = {
      darkMode,
      experiment,
      rollToken,
      coinOutcome,
      diceOutcome,
      drawnCards,
      deckRemaining,
    };
    const shouldAnimate = rollToken !== prevToken && rollToken > 0;
    const expChanged = experiment !== prevExp;
    syncSceneRef.current?.(shouldAnimate || (expChanged && rollToken > 0));
  }, [darkMode, experiment, rollToken, coinOutcome, diceOutcome, drawnCards, deckRemaining]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = Math.max(300, container.clientWidth);
    const height = Math.max(360, container.clientHeight);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(stateRef.current.darkMode ? '#090f1d' : '#e2e8f0');

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    const defaultCamPos = new THREE.Vector3(0, 5.8, 6.4);
    const defaultTarget = new THREE.Vector3(0, 0.2, 0.15);
    camera.position.copy(defaultCamPos);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    if (!isSoftwareGl) {
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    // Studio PBR environment reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    // Lighting Rig
    const hemi = new THREE.HemisphereLight('#f8fafc', '#1e293b', 0.72);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#fffbeb', 1.75);
    keyLight.position.set(4.5, 9.5, 5.2);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 2;
      keyLight.shadow.camera.far = 22;
      const d = 6;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0008;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#93c5fd', 0.65);
    rimLight.position.set(-5.5, 4.2, -4.5);
    scene.add(rimLight);

    // OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.target.copy(defaultTarget);
    controls.minDistance = 4.2;
    controls.maxDistance = 12.5;
    controls.maxPolarAngle = Math.PI / 2.25;
    controls.minPolarAngle = 0.25;
    controls.update();

    resetCamRef.current = () => {
      camera.position.copy(defaultCamPos);
      controls.target.copy(defaultTarget);
      controls.update();
    };

    // =========================================================================
    // 1. COMPOSITE 3D WALNUT-RIMMED EXPERIMENT TABLE (Grounded at y = 0)
    // =========================================================================
    const tableGroup = new THREE.Group();
    const feltTex = makeFeltTexture(stateRef.current.darkMode, maxAniso);
    const feltMat = new THREE.MeshStandardMaterial({
      map: feltTex,
      roughness: 0.88,
      metalness: 0.02,
    });
    const feltGeo = new THREE.BoxGeometry(7.8, 0.28, 5.2);
    const feltMesh = new THREE.Mesh(feltGeo, feltMat);
    feltMesh.position.set(0, -0.14, 0);
    feltMesh.receiveShadow = true;
    tableGroup.add(feltMesh);

    const woodMat = new THREE.MeshStandardMaterial({
      color: '#5a321d',
      roughness: 0.36,
      metalness: 0.06,
    });
    const railH = 0.42;
    const railThick = 0.34;
    const frontBackGeo = new THREE.BoxGeometry(8.48, railH, railThick);
    const leftRightGeo = new THREE.BoxGeometry(railThick, railH, 5.2);

    const railFront = new THREE.Mesh(frontBackGeo, woodMat);
    railFront.position.set(0, -0.05, 2.77);
    railFront.castShadow = true;
    railFront.receiveShadow = true;

    const railBack = new THREE.Mesh(frontBackGeo, woodMat);
    railBack.position.set(0, -0.05, -2.77);
    railBack.castShadow = true;
    railBack.receiveShadow = true;

    const railLeft = new THREE.Mesh(leftRightGeo, woodMat);
    railLeft.position.set(-4.07, -0.05, 0);
    railLeft.castShadow = true;
    railLeft.receiveShadow = true;

    const railRight = new THREE.Mesh(leftRightGeo, woodMat);
    railRight.position.set(4.07, -0.05, 0);
    railRight.castShadow = true;
    railRight.receiveShadow = true;
    tableGroup.add(railFront, railBack, railLeft, railRight);

    // Brass corner brackets
    const brassMat = new THREE.MeshStandardMaterial({
      color: '#d4a33a',
      metalness: 0.86,
      roughness: 0.24,
    });
    const cornerBracketGeo = new THREE.BoxGeometry(0.42, 0.44, 0.42);
    [
      [-4.07, 2.77],
      [4.07, 2.77],
      [-4.07, -2.77],
      [4.07, -2.77],
    ].forEach(([cx, cz]) => {
      const b = new THREE.Mesh(cornerBracketGeo, brassMat);
      b.position.set(cx, -0.04, cz);
      tableGroup.add(b);
    });

    scene.add(tableGroup);

    // =========================================================================
    // 2. COMPOSITE 3D MILLED GOLD COIN
    // =========================================================================
    const coinGroup = new THREE.Group();
    const coinRadius = 0.88;
    const coinThick = 0.14;
    const headsTex = makeCoinFaceTexture('H', maxAniso);
    const tailsTex = makeCoinFaceTexture('T', maxAniso);

    const coinEdgeMat = new THREE.MeshStandardMaterial({
      color: '#ca8a04',
      metalness: 0.9,
      roughness: 0.26,
    });
    const coinHeadsMat = new THREE.MeshStandardMaterial({
      map: headsTex,
      metalness: 0.78,
      roughness: 0.24,
    });
    const coinTailsMat = new THREE.MeshStandardMaterial({
      map: tailsTex,
      metalness: 0.78,
      roughness: 0.24,
    });

    const coinCylGeo = new THREE.CylinderGeometry(coinRadius, coinRadius, coinThick, 48);
    const coinCyl = new THREE.Mesh(coinCylGeo, [coinEdgeMat, coinHeadsMat, coinTailsMat]);
    coinCyl.castShadow = true;
    coinCyl.receiveShadow = true;
    coinGroup.add(coinCyl);

    // Raised metallic bezel rings on top & bottom
    const bezelGeo = new THREE.TorusGeometry(coinRadius - 0.03, 0.038, 12, 48);
    const topBezel = new THREE.Mesh(bezelGeo, coinEdgeMat);
    topBezel.rotation.x = Math.PI / 2;
    topBezel.position.y = coinThick / 2;
    const botBezel = new THREE.Mesh(bezelGeo, coinEdgeMat);
    botBezel.rotation.x = Math.PI / 2;
    botBezel.position.y = -coinThick / 2;
    coinGroup.add(topBezel, botBezel);

    coinGroup.position.set(0, coinThick / 2 + 0.02, 0);
    scene.add(coinGroup);

    // =========================================================================
    // 3. COMPOSITE 3D IVORY CASINO DICE (1 or 2)
    // =========================================================================
    const dieFaceTextures = [2, 5, 1, 6, 3, 4].map((v) => makeDieFaceTexture(v, maxAniso));
    const dieMaterials = dieFaceTextures.map(
      (tex) =>
        new THREE.MeshPhysicalMaterial({
          map: tex,
          roughness: 0.22,
          metalness: 0.02,
          clearcoat: 0.8,
          clearcoatRoughness: 0.14,
        })
    );
    const dieBevelMat = new THREE.MeshPhysicalMaterial({
      color: '#ede6d6',
      roughness: 0.24,
      metalness: 0.02,
      clearcoat: 0.75,
    });

    const die1 = buildCompositeDie(dieMaterials, dieBevelMat);
    const die2 = buildCompositeDie(dieMaterials, dieBevelMat);
    die1.position.set(-1.1, 0.53, 0);
    die2.position.set(1.1, 0.53, 0);
    scene.add(die1, die2);

    // =========================================================================
    // 4. COMPOSITE 3D 52-CARD PLAYING DECK & ANIMATED DRAWN CARDS
    // =========================================================================
    const cardsRoot = new THREE.Group();
    const cardBackTex = makeCardBackTexture(maxAniso);
    const cardEdgeTex = makeCardEdgeTexture(maxAniso);

    const cardBackMat = new THREE.MeshStandardMaterial({
      map: cardBackTex,
      roughness: 0.36,
      metalness: 0.06,
    });
    const cardSideMat = new THREE.MeshStandardMaterial({
      map: cardEdgeTex,
      roughness: 0.7,
      metalness: 0.0,
    });

    // Brass card shoe tray under deck
    const trayMat = new THREE.MeshStandardMaterial({
      color: '#3f2213',
      roughness: 0.4,
      metalness: 0.1,
    });
    const trayMesh = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.06, 2.12), trayMat);
    trayMesh.position.set(-2.45, 0.03, -0.15);
    trayMesh.receiveShadow = true;
    cardsRoot.add(trayMesh);

    const deckMesh = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.56, 1.92), [
      cardSideMat,
      cardSideMat,
      cardBackMat,
      cardSideMat,
      cardSideMat,
      cardSideMat,
    ]);
    deckMesh.position.set(-2.45, 0.34, -0.15);
    deckMesh.castShadow = true;
    deckMesh.receiveShadow = true;
    cardsRoot.add(deckMesh);

    // Pool of up to 5 animated 3D drawn cards
    const cardFrontTexCache = new Map<string, THREE.CanvasTexture>();
    const getFrontTexture = (card: PlayingCardItem) => {
      const key = `${card.rank}-${card.suit}`;
      let tex = cardFrontTexCache.get(key);
      if (!tex) {
        tex = makeCardFrontTexture(card, maxAniso);
        cardFrontTexCache.set(key, tex);
      }
      return tex;
    };

    const cardW = 1.36;
    const cardH = 0.024;
    const cardL = 1.92;
    const cardGeo = new THREE.BoxGeometry(cardW, cardH, cardL);

    interface CardSlot {
      mesh: THREE.Mesh;
      frontMat: THREE.MeshStandardMaterial;
      startPos: THREE.Vector3;
      endPos: THREE.Vector3;
      endYaw: number;
      delay: number;
    }

    const cardSlots: CardSlot[] = [];
    for (let i = 0; i < 5; i++) {
      const frontMat = new THREE.MeshStandardMaterial({
        color: '#ffffff',
        roughness: 0.32,
        metalness: 0.02,
      });
      const mesh = new THREE.Mesh(cardGeo, [
        cardSideMat,
        cardSideMat,
        frontMat, // +Y face up
        cardBackMat, // -Y face down
        cardSideMat,
        cardSideMat,
      ]);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.visible = false;
      cardsRoot.add(mesh);
      cardSlots.push({
        mesh,
        frontMat,
        startPos: new THREE.Vector3(-2.45, 0.64, -0.15),
        endPos: new THREE.Vector3(0.6, 0.02, 0),
        endYaw: 0,
        delay: i * 0.09,
      });
    }
    scene.add(cardsRoot);

    // =========================================================================
    // ANIMATION STATE (Zero React Re-render Coupling!)
    // =========================================================================
    const anim = {
      active: false,
      elapsed: 0,
      duration: 1.05,
      // Coin params
      coinTargetXRot: 0,
      coinStartXRot: 0,
      coinSpinFlips: 5,
      coinYawEnd: 0,
      // Dice params
      d1StartPos: new THREE.Vector3(-2.6, 2.2, -1.2),
      d1EndPos: new THREE.Vector3(-1.05, 0.53, 0.1),
      d1StartQ: new THREE.Quaternion(),
      d1EndQ: new THREE.Quaternion(),
      d1Axis: new THREE.Vector3(1, 0.5, 0.7).normalize(),
      d2StartPos: new THREE.Vector3(2.6, 2.3, -1.2),
      d2EndPos: new THREE.Vector3(1.05, 0.53, -0.1),
      d2StartQ: new THREE.Quaternion(),
      d2EndQ: new THREE.Quaternion(),
      d2Axis: new THREE.Vector3(-0.6, 0.8, 1).normalize(),
    };

    const syncScene = (animateThrow: boolean) => {
      const st = stateRef.current;

      // Theme sync
      scene.background = new THREE.Color(st.darkMode ? '#090f1d' : '#e2e8f0');

      coinGroup.visible = st.experiment === 'coin';
      die1.visible = st.experiment === 'die' || st.experiment === 'two_dice';
      die2.visible = st.experiment === 'two_dice';
      cardsRoot.visible = st.experiment === 'cards';

      // Deck stack height scales with deckRemaining (0..52)
      if (st.experiment === 'cards') {
        const frac = Math.max(0.02, st.deckRemaining / 52);
        deckMesh.visible = st.deckRemaining > 0;
        deckMesh.scale.y = frac;
        deckMesh.position.y = 0.06 + (0.56 * frac) / 2;

        const cards = st.drawnCards.slice(-5);
        const count = cards.length;
        const deckTopY = 0.08 + 0.56 * frac;

        cardSlots.forEach((slot, idx) => {
          if (idx < count) {
            const card = cards[idx];
            slot.frontMat.map = getFrontTexture(card);
            slot.frontMat.needsUpdate = true;
            slot.mesh.visible = true;

            // Compute neat fanned placement on the felt right of deck
            if (count === 1) {
              slot.endPos.set(0.85, 0.025, 0.05);
              slot.endYaw = -0.04;
            } else {
              const span = Math.min(3.55, (count - 1) * 0.92);
              const t = idx / (count - 1); // 0..1
              const x = -0.4 + t * span + (count < 5 ? 0.55 : 0.15);
              const arcZ = Math.abs(t - 0.5) * 0.34 - 0.05;
              slot.endPos.set(x, 0.02 + idx * 0.012, arcZ);
              slot.endYaw = (0.5 - t) * 0.24;
            }
            slot.startPos.set(-2.45, deckTopY + idx * 0.01, -0.15);
            slot.delay = idx * 0.08;

            if (!animateThrow) {
              slot.mesh.position.copy(slot.endPos);
              slot.mesh.rotation.set(0, slot.endYaw, 0);
            }
          } else {
            slot.mesh.visible = false;
          }
        });
      }

      if (st.experiment === 'coin') {
        const targetX = st.coinOutcome === 'H' ? 0 : Math.PI;
        if (animateThrow) {
          anim.active = true;
          anim.elapsed = 0;
          anim.duration = 0.95;
          anim.coinStartXRot = coinGroup.rotation.x % (Math.PI * 2);
          const dir = Math.random() < 0.5 ? 1 : -1;
          anim.coinSpinFlips = dir * (4 + Math.floor(Math.random() * 3));
          anim.coinTargetXRot = targetX + anim.coinSpinFlips * Math.PI * 2;
          anim.coinYawEnd = (Math.random() - 0.5) * Math.PI * 1.4;
        } else {
          anim.active = false;
          coinGroup.position.set(0, coinThick / 2 + 0.015, 0);
          coinGroup.rotation.set(targetX, 0, 0);
        }
      } else if (st.experiment === 'die' || st.experiment === 'two_dice') {
        const isTwo = st.experiment === 'two_dice';
        const yaw1 = (Math.random() - 0.5) * Math.PI * 2;
        const yaw2 = (Math.random() - 0.5) * Math.PI * 2;
        const q1 = targetQuaternionForDieFace(st.diceOutcome[0], yaw1);
        const q2 = targetQuaternionForDieFace(st.diceOutcome[1], yaw2);

        if (animateThrow) {
          anim.active = true;
          anim.elapsed = 0;
          anim.duration = 0.92;

          const side1 = Math.random() < 0.5 ? -1 : 1;
          anim.d1StartPos.set(
            isTwo ? -2.7 + (Math.random() - 0.5) * 0.6 : side1 * (2.2 + Math.random() * 0.6),
            2.3 + Math.random() * 0.5,
            -1.4 + (Math.random() - 0.5) * 0.8
          );
          anim.d1EndPos.set(
            isTwo ? -1.1 + (Math.random() - 0.5) * 0.45 : (Math.random() - 0.5) * 1.1,
            0.53,
            (Math.random() - 0.5) * 0.95
          );
          anim.d1StartQ.setFromEuler(
            new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6)
          );
          anim.d1EndQ.copy(q1);
          anim.d1Axis
            .set(
              (Math.random() < 0.5 ? 1 : -1) * (0.6 + Math.random() * 0.7),
              (Math.random() - 0.5) * 0.8,
              (Math.random() < 0.5 ? 1 : -1) * (0.6 + Math.random() * 0.7)
            )
            .normalize();

          anim.d2StartPos.set(
            2.6 + (Math.random() - 0.5) * 0.6,
            2.4 + Math.random() * 0.5,
            -1.4 + (Math.random() - 0.5) * 0.8
          );
          anim.d2EndPos.set(
            1.1 + (Math.random() - 0.5) * 0.45,
            0.53,
            (Math.random() - 0.5) * 0.95
          );
          anim.d2StartQ.setFromEuler(
            new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6)
          );
          anim.d2EndQ.copy(q2);
          anim.d2Axis
            .set(
              (Math.random() < 0.5 ? 1 : -1) * (0.6 + Math.random() * 0.7),
              (Math.random() - 0.5) * 0.8,
              (Math.random() < 0.5 ? 1 : -1) * (0.6 + Math.random() * 0.7)
            )
            .normalize();
        } else {
          anim.active = false;
          die1.position.set(isTwo ? -1.05 : 0, 0.53, 0);
          die1.quaternion.copy(q1);
          die2.position.set(1.05, 0.53, 0);
          die2.quaternion.copy(q2);
        }
      } else if (st.experiment === 'cards') {
        if (animateThrow && st.drawnCards.length > 0) {
          anim.active = true;
          anim.elapsed = 0;
          anim.duration = 0.65 + Math.min(4, st.drawnCards.length - 1) * 0.09;
        } else {
          anim.active = false;
        }
      }
    };

    syncSceneRef.current = syncScene;
    syncScene(false);

    // Quick click on canvas triggers toss/roll/draw without interfering with Orbit drag
    let downX = 0;
    let downY = 0;
    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };
    const onPointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) < 6) {
        triggerRef.current();
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // Resize observer
    const onResize = () => {
      const w = Math.max(300, container.clientWidth);
      const h = Math.max(360, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
    ro?.observe(container);
    window.addEventListener('resize', onResize);

    // Animation loop (software GL paced via setTimeout(0), hardware GPU via rAF)
    let disposed = false;
    let rafId = 0;
    let timerId = 0;
    let lastTime = performance.now();
    const spinQuat = new THREE.Quaternion();
    const tempQuat = new THREE.Quaternion();

    const stepPhysics = (dt: number) => {
      const st = stateRef.current;
      if (!anim.active) return;
      anim.elapsed += dt;
      const p = Math.min(1, anim.elapsed / anim.duration);

      if (st.experiment === 'coin') {
        const baseY = coinThick / 2 + 0.015;
        let yOffset = 0;
        if (p < 0.72) {
          const u = p / 0.72;
          yOffset = 3.2 * 4 * u * (1 - u);
        } else if (p < 0.9) {
          const u = (p - 0.72) / 0.18;
          yOffset = 0.55 * 4 * u * (1 - u);
        } else {
          const u = (p - 0.9) / 0.1;
          yOffset = 0.14 * 4 * u * (1 - u);
        }
        const easeOut = 1 - Math.pow(1 - p, 2.4);
        coinGroup.position.set(0, baseY + yOffset, 0);
        coinGroup.rotation.x = THREE.MathUtils.lerp(
          anim.coinStartXRot,
          anim.coinTargetXRot,
          easeOut
        );
        coinGroup.rotation.y = anim.coinYawEnd * easeOut;
        coinGroup.rotation.z = Math.sin(p * Math.PI * 3) * (1 - p) * 0.25;
      } else if (st.experiment === 'die' || st.experiment === 'two_dice') {
        const easePos = 1 - Math.pow(1 - p, 2.2);
        const bounceH =
          p < 0.62
            ? 2.1 * Math.sin((p / 0.62) * Math.PI)
            : p < 0.85
            ? 0.55 * Math.sin(((p - 0.62) / 0.23) * Math.PI)
            : 0.15 * Math.sin(((p - 0.85) / 0.15) * Math.PI);

        // Die 1
        die1.position.lerpVectors(anim.d1StartPos, anim.d1EndPos, easePos);
        die1.position.y = 0.53 + Math.max(0, bounceH);
        const tumble1 = Math.pow(1 - p, 2.1) * Math.PI * 5.5;
        spinQuat.setFromAxisAngle(anim.d1Axis, tumble1);
        tempQuat.copy(anim.d1EndQ).premultiply(spinQuat);
        die1.quaternion.copy(tempQuat);

        // Die 2
        if (st.experiment === 'two_dice') {
          die2.position.lerpVectors(anim.d2StartPos, anim.d2EndPos, easePos);
          die2.position.y = 0.53 + Math.max(0, bounceH * 1.08);
          const tumble2 = Math.pow(1 - p, 2.0) * Math.PI * 6.0;
          spinQuat.setFromAxisAngle(anim.d2Axis, tumble2);
          tempQuat.copy(anim.d2EndQ).premultiply(spinQuat);
          die2.quaternion.copy(tempQuat);
        }
      } else if (st.experiment === 'cards') {
        cardSlots.forEach((slot) => {
          if (!slot.mesh.visible) return;
          const localT = THREE.MathUtils.clamp((anim.elapsed - slot.delay) / 0.55, 0, 1);
          const smooth = localT * localT * (3 - 2 * localT);
          slot.mesh.position.lerpVectors(slot.startPos, slot.endPos, smooth);
          // Graceful lift arc while flipping face-up
          slot.mesh.position.y += Math.sin(smooth * Math.PI) * 1.15;
          slot.mesh.rotation.set(
            Math.sin(smooth * Math.PI) * 0.18,
            slot.endYaw * smooth,
            Math.PI * (1 - smooth)
          );
        });
      }

      if (p >= 1) {
        anim.active = false;
        if (st.experiment === 'coin') {
          coinGroup.position.set(0, coinThick / 2 + 0.015, 0);
          coinGroup.rotation.set(st.coinOutcome === 'H' ? 0 : Math.PI, anim.coinYawEnd, 0);
        } else if (st.experiment === 'die' || st.experiment === 'two_dice') {
          die1.position.copy(anim.d1EndPos);
          die1.quaternion.copy(anim.d1EndQ);
          if (st.experiment === 'two_dice') {
            die2.position.copy(anim.d2EndPos);
            die2.quaternion.copy(anim.d2EndQ);
          }
        }
      }
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      stepPhysics(dt);
      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        timerId = window.setTimeout(tick, 16);
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };
    tick();

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (timerId) window.clearTimeout(timerId);
      ro?.disconnect();
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();

      // Dispose all GPU resources
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry.dispose();
          if (Array.isArray(m.material)) {
            m.material.forEach((mat) => mat.dispose());
          } else {
            m.material.dispose();
          }
        }
      });
      feltTex.dispose();
      headsTex.dispose();
      tailsTex.dispose();
      dieFaceTextures.forEach((t) => t.dispose());
      cardBackTex.dispose();
      cardEdgeTex.dispose();
      cardFrontTexCache.forEach((t) => t.dispose());
      envTarget.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div className="relative w-full h-full">
      <div
        ref={mountRef}
        className="w-full h-full cursor-pointer"
        aria-label="3D Probability Tabletop Simulator"
      />
      <button
        type="button"
        onClick={() => resetCamRef.current?.()}
        title="Reset 3D Camera"
        className={`absolute top-3 right-3 px-2.5 py-1.5 rounded-lg border text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
          darkMode
            ? 'bg-[#0f1626] border-white/[0.15] text-slate-200 hover:bg-[#1a2540]'
            : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-50 shadow-xs'
        }`}
      >
        <RotateCcw className="w-3.5 h-3.5" />
        <span>Reset View</span>
      </button>
    </div>
  );
};

export default Probability3DTable;
