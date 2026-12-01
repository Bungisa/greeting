import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export type BearingsLabMode = 'elevation' | 'bearings';
export type ElevationFocus = 'both' | 'elevation' | 'depression' | 'airplane';
export type CameraPresetKey = 'default' | 'side' | 'top' | 'ship';

export interface BearingsElevation3DSceneProps {
  darkMode?: boolean;
  mode: BearingsLabMode;
  // Elevation & Depression parameters
  towerHeightM: number;
  shipDistM: number;
  planeAltM: number;
  planeDistM: number;
  elevationFocus: ElevationFocus;
  // 3-Figure Bearings parameters
  bearing1Deg: number;
  dist1Km: number;
  twoLegs: boolean;
  bearing2Deg: number;
  dist2Km: number;
  showBackBearing: boolean;
  isSailing: boolean;
  cameraPreset?: { key: CameraPresetKey; token: number };
}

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

/** Convert 3-figure bearing (clockwise from North = -Z, East = +X) to world XZ vector */
function bearingToXZ(bearingDeg: number, dist: number): THREE.Vector3 {
  const rad = THREE.MathUtils.degToRad(bearingDeg);
  return new THREE.Vector3(Math.sin(rad) * dist, 0, -Math.cos(rad) * dist);
}

/** Create crisp billboard text label sprite */
function createLabelSprite(text: string, bgColor: string, scaleX = 1.65, scaleY = 0.52): THREE.Sprite {
  const c = document.createElement('canvas');
  c.width = 384;
  c.height = 120;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, c.width, c.height);

  ctx.fillStyle = bgColor;
  ctx.beginPath();
  ctx.roundRect(12, 14, 360, 92, 20);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.78)';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 38px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 192, 62);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(scaleX, scaleY, 1);
  sprite.renderOrder = 30;
  return sprite;
}

/** Procedural high-resolution brushed brass Compass Rose texture (N=top -> aligns to -Z when flat on XZ) */
function createCompassRoseTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const s = 1024;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d')!;
  const cx = s / 2;
  const cy = s / 2;

  ctx.clearRect(0, 0, s, s);

  // Outer brass ring
  const ringGrad = ctx.createRadialGradient(cx, cy, 340, cx, cy, 488);
  ringGrad.addColorStop(0, 'rgba(15, 23, 42, 0.84)');
  ringGrad.addColorStop(0.76, 'rgba(30, 41, 59, 0.88)');
  ringGrad.addColorStop(0.84, '#b88935');
  ringGrad.addColorStop(0.94, '#e6c26e');
  ringGrad.addColorStop(1, '#8c621d');
  ctx.fillStyle = ringGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, 488, 0, Math.PI * 2);
  ctx.fill();

  // Inner dial circle
  ctx.strokeStyle = 'rgba(230, 194, 110, 0.65)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, 396, 0, Math.PI * 2);
  ctx.stroke();

  // Degree tick marks every 5° and labels every 30°
  for (let deg = 0; deg < 360; deg += 5) {
    const rad = ((deg - 90) * Math.PI) / 180;
    const isMajor = deg % 30 === 0;
    const isMid = deg % 10 === 0;
    const rOuter = 440;
    const rInner = isMajor ? 396 : isMid ? 412 : 424;

    ctx.strokeStyle = isMajor ? '#fef08a' : 'rgba(255,255,255,0.45)';
    ctx.lineWidth = isMajor ? 4 : 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(rad) * rInner, cy + Math.sin(rad) * rInner);
    ctx.lineTo(cx + Math.cos(rad) * rOuter, cy + Math.sin(rad) * rOuter);
    ctx.stroke();

    if (isMajor && deg % 90 !== 0) {
      const rTxt = 352;
      ctx.fillStyle = 'rgba(241, 245, 249, 0.9)';
      ctx.font = 'bold 28px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(deg).padStart(3, '0') + '°', cx + Math.cos(rad) * rTxt, cy + Math.sin(rad) * rTxt);
    }
  }

  // 8-point compass star
  const drawPoint = (angleDeg: number, outerR: number, innerR: number, lightCol: string, darkCol: string) => {
    const a = ((angleDeg - 90) * Math.PI) / 180;
    const aL = a - Math.PI / 8;
    const aR = a + Math.PI / 8;
    const tipX = cx + Math.cos(a) * outerR;
    const tipY = cy + Math.sin(a) * outerR;

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(tipX, tipY);
    ctx.lineTo(cx + Math.cos(aR) * innerR, cy + Math.sin(aR) * innerR);
    ctx.closePath();
    ctx.fillStyle = lightCol;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(tipX, tipY);
    ctx.lineTo(cx + Math.cos(aL) * innerR, cy + Math.sin(aL) * innerR);
    ctx.closePath();
    ctx.fillStyle = darkCol;
    ctx.fill();
  };

  for (let d = 45; d < 360; d += 90) {
    drawPoint(d, 210, 66, '#cbd5e1', '#64748b');
  }
  drawPoint(0, 290, 74, '#f59e0b', '#b45309'); // North gold highlight
  drawPoint(90, 265, 72, '#e2e8f0', '#94a3b8');
  drawPoint(180, 265, 72, '#e2e8f0', '#94a3b8');
  drawPoint(270, 265, 72, '#e2e8f0', '#94a3b8');

  // Cardinal labels
  const cardinals: { label: string; deg: number; col: string }[] = [
    { label: 'N 000°', deg: 0, col: '#fbbf24' },
    { label: 'E 090°', deg: 90, col: '#f8fafc' },
    { label: 'S 180°', deg: 180, col: '#f8fafc' },
    { label: 'W 270°', deg: 270, col: '#f8fafc' },
  ];
  cardinals.forEach(({ label, deg, col }) => {
    const rad = ((deg - 90) * Math.PI) / 180;
    const r = 342;
    ctx.fillStyle = col;
    ctx.font = 'bold 36px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, cx + Math.cos(rad) * r, cy + Math.sin(rad) * r);
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

/** Composite 9-part 3D Striped Lighthouse on Rocky Promontory (scaled so lantern sits at exact lanternY) */
function createLighthouseGroup(lanternY: number): THREE.Group {
  const g = new THREE.Group();

  const rockMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.88, metalness: 0.04 });
  const grassMat = new THREE.MeshStandardMaterial({ color: 0x4d7c4a, roughness: 0.85, metalness: 0.02 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.42, metalness: 0.08 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.36, metalness: 0.05 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.38, metalness: 0.78 });
  const lanternGlass = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.45,
    roughness: 0.15,
  });

  // Rocky island base
  const rockMain = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 2.05, 0.48, 12), rockMat);
  rockMain.position.y = 0.24;
  rockMain.receiveShadow = true;
  rockMain.castShadow = true;
  g.add(rockMain);

  const grassCap = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.42, 0.14, 14), grassMat);
  grassCap.position.y = 0.52;
  grassCap.receiveShadow = true;
  g.add(grassCap);

  // Subtle side boulders
  const boulderGeo = new THREE.DodecahedronGeometry(0.45, 0);
  const b1 = new THREE.Mesh(boulderGeo, rockMat);
  b1.position.set(-1.15, 0.22, 0.7);
  b1.scale.set(1.2, 0.75, 1.0);
  const b2 = new THREE.Mesh(boulderGeo, rockMat);
  b2.position.set(1.05, 0.18, -0.78);
  b2.scale.set(1.0, 0.65, 1.25);
  g.add(b1, b2);

  // Striped tapered lighthouse shaft from y = 0.58 up to lanternY - 0.38
  const baseStart = 0.58;
  const shaftTop = Math.max(baseStart + 0.8, lanternY - 0.36);
  const shaftH = shaftTop - baseStart;
  const bands = 5;
  const bandH = shaftH / bands;
  const rBottom = 0.64;
  const rTop = 0.4;

  for (let i = 0; i < bands; i++) {
    const t0 = i / bands;
    const t1 = (i + 1) / bands;
    const rb = THREE.MathUtils.lerp(rBottom, rTop, t0);
    const rt = THREE.MathUtils.lerp(rBottom, rTop, t1);
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(rt, rb, bandH + 0.01, 24),
      i % 2 === 0 ? whiteMat : redMat
    );
    band.position.y = baseStart + (i + 0.5) * bandH;
    band.castShadow = true;
    band.receiveShadow = true;
    g.add(band);
  }

  // Gallery deck + dark iron railing
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.48, 0.12, 24), ironMat);
  deck.position.y = shaftTop + 0.06;
  deck.castShadow = true;
  g.add(deck);

  const rail = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.025, 8, 28), ironMat);
  rail.rotation.x = Math.PI / 2;
  rail.position.y = shaftTop + 0.26;
  g.add(rail);

  // Glowing Fresnel Lantern room centered right at y = lanternY
  const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 0.44, 20), lanternGlass);
  lantern.position.y = lanternY;
  g.add(lantern);

  // Red dome cupola roof + finial
  const roof = new THREE.Mesh(
    new THREE.SphereGeometry(0.41, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.52),
    redMat
  );
  roof.position.y = lanternY + 0.21;
  roof.castShadow = true;
  g.add(roof);

  const finial = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.34, 12), ironMat);
  finial.position.y = lanternY + 0.72;
  g.add(finial);

  return g;
}

/** Composite 7-part 3D Research Ship (bow pointing along +Z, grounded at y = 0) */
function createResearchShip(): THREE.Group {
  const g = new THREE.Group();

  const hullMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.45, metalness: 0.25 });
  const redKeel = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.5, metalness: 0.15 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3, metalness: 0.08 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x0f172a, roughness: 0.12, metalness: 0.3, clearcoat: 1 });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35, metalness: 0.3 });

  // Lower red waterline stripe
  const waterline = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.12, 1.55), redKeel);
  waterline.position.set(0, 0.06, -0.05);
  g.add(waterline);

  // Main navy hull body
  const hull = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.24, 1.55), hullMat);
  hull.position.set(0, 0.23, -0.05);
  hull.castShadow = true;
  g.add(hull);

  // Pointed bow wedge (+Z front)
  const bowGeo = new THREE.ConeGeometry(0.46, 0.72, 4);
  bowGeo.rotateY(Math.PI / 4);
  bowGeo.rotateX(Math.PI / 2);
  const bow = new THREE.Mesh(bowGeo, hullMat);
  bow.scale.set(1.0, 0.56, 1.0);
  bow.position.set(0, 0.2, 1.06);
  bow.castShadow = true;
  g.add(bow);

  // White deck & cabin superstructure
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.28, 0.76), whiteMat);
  cabin.position.set(0, 0.48, -0.08);
  cabin.castShadow = true;
  g.add(cabin);

  // Upper wheelhouse bridge + wraparound dark glass
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 0.44), whiteMat);
  bridge.position.set(0, 0.72, 0.04);
  bridge.castShadow = true;
  g.add(bridge);

  const windows = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.09, 0.36), glassMat);
  windows.position.set(0, 0.74, 0.1);
  g.add(windows);

  // Funnel stack & mast
  const funnel = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.34, 14), accentMat);
  funnel.position.set(0, 0.76, -0.34);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.028, 0.48, 10), whiteMat);
  mast.position.set(0, 1.04, 0.04);
  g.add(funnel, mast);

  return g;
}

/** Composite 7-part Twin-Propeller Aircraft (nose facing -X toward lighthouse by default) */
function createSurveyPlane(): THREE.Group {
  const g = new THREE.Group();

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    roughness: 0.24,
    metalness: 0.12,
    clearcoat: 0.85,
  });
  const stripeMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.32, metalness: 0.25 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3, metalness: 0.75 });

  // Fuselage aligned along X (nose toward -X)
  const fuselage = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 1.1, 8, 16), bodyMat);
  fuselage.rotation.z = Math.PI / 2;
  fuselage.castShadow = true;
  g.add(fuselage);

  // Cockpit windshield
  const cockpit = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 12), darkMat);
  cockpit.scale.set(1.3, 0.7, 0.85);
  cockpit.position.set(-0.36, 0.07, 0);
  g.add(cockpit);

  // High main wing
  const wing = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.05, 1.85), bodyMat);
  wing.position.set(-0.04, 0.12, 0);
  wing.castShadow = true;
  g.add(wing);

  // Wingtip accent stripes
  const tipL = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.055, 0.2), stripeMat);
  tipL.position.set(-0.04, 0.12, -0.84);
  const tipR = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.055, 0.2), stripeMat);
  tipR.position.set(-0.04, 0.12, 0.84);
  g.add(tipL, tipR);

  // Tail vertical & horizontal stabilizers
  const vTail = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.05), stripeMat);
  vTail.position.set(0.55, 0.24, 0);
  const hTail = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, 0.68), bodyMat);
  hTail.position.set(0.56, 0.08, 0);
  g.add(vTail, hTail);

  // Twin engine nacelles
  const engGeo = new THREE.CylinderGeometry(0.07, 0.075, 0.34, 12);
  engGeo.rotateZ(Math.PI / 2);
  const engL = new THREE.Mesh(engGeo, darkMat);
  engL.position.set(-0.18, 0.05, -0.45);
  const engR = new THREE.Mesh(engGeo, darkMat);
  engR.position.set(-0.18, 0.05, 0.45);
  g.add(engL, engR);

  return g;
}

/** Composite 3D Navigation Buoy for Bearing Waypoints B and C */
function createNavBuoy(colorHex: number): THREE.Group {
  const g = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.38, metalness: 0.2 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3, metalness: 0.7 });
  const lightMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: colorHex,
    emissiveIntensity: 1.2,
    roughness: 0.2,
  });

  const floatRing = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.5, 0.22, 20), baseMat);
  floatRing.position.y = 0.08;
  floatRing.castShadow = true;
  g.add(floatRing);

  const tower = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.65, 6), metalMat);
  tower.position.y = 0.5;
  g.add(tower);

  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 12), lightMat);
  beacon.position.y = 0.88;
  g.add(beacon);

  return g;
}

/** Build a clockwise horizontal bearing sector wedge from North (-Z) on plane y = yHeight */
function createBearingSector(
  origin: THREE.Vector3,
  bearingDeg: number,
  radius: number,
  colorHex: number,
  yHeight = 0.09
): THREE.Group {
  const g = new THREE.Group();
  const angle = Math.max(1, ((bearingDeg % 360) + 360) % 360);
  const steps = Math.max(8, Math.ceil(angle / 4));
  const verts: number[] = [];
  const arcPts: THREE.Vector3[] = [];

  for (let i = 0; i <= steps; i++) {
    const deg = (i / steps) * angle;
    const rad = THREE.MathUtils.degToRad(deg);
    const px = origin.x + Math.sin(rad) * radius;
    const pz = origin.z - Math.cos(rad) * radius;
    arcPts.push(new THREE.Vector3(px, yHeight, pz));
  }

  for (let i = 0; i < arcPts.length - 1; i++) {
    verts.push(
      origin.x,
      yHeight,
      origin.z,
      arcPts[i].x,
      yHeight,
      arcPts[i].z,
      arcPts[i + 1].x,
      yHeight,
      arcPts[i + 1].z
    );
  }

  const fillGeo = new THREE.BufferGeometry();
  fillGeo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  const fillMesh = new THREE.Mesh(
    fillGeo,
    new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  g.add(fillMesh);

  if (arcPts.length >= 2) {
    const curve = new THREE.CatmullRomCurve3(arcPts);
    const rim = new THREE.Mesh(
      new THREE.TubeGeometry(curve, steps, 0.042, 8, false),
      new THREE.MeshStandardMaterial({
        color: colorHex,
        emissive: colorHex,
        emissiveIntensity: 0.55,
        roughness: 0.25,
      })
    );
    g.add(rim);
  }

  return g;
}

/** Helper to draw a crisp 3D luminous tube segment between two points */
function createGlowBeam(from: THREE.Vector3, to: THREE.Vector3, colorHex: number, radius = 0.045): THREE.Mesh {
  const curve = new THREE.LineCurve3(from, to);
  return new THREE.Mesh(
    new THREE.TubeGeometry(curve, 1, radius, 10, false),
    new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 0.55,
      roughness: 0.25,
    })
  );
}

/** Helper to draw a vertical-plane angle arc wedge in XY plane */
function createVerticalAngleArc(
  vertex: THREE.Vector3,
  startAngleRad: number,
  endAngleRad: number,
  radius: number,
  colorHex: number
): THREE.Group {
  const g = new THREE.Group();
  const steps = 24;
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= steps; i++) {
    const a = THREE.MathUtils.lerp(startAngleRad, endAngleRad, i / steps);
    pts.push(new THREE.Vector3(vertex.x + Math.cos(a) * radius, vertex.y + Math.sin(a) * radius, vertex.z));
  }
  const verts: number[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    verts.push(vertex.x, vertex.y, vertex.z, pts[i].x, pts[i].y, pts[i].z, pts[i + 1].x, pts[i + 1].y, pts[i + 1].z);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  g.add(
    new THREE.Mesh(
      geo,
      new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.34,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    )
  );
  const curve = new THREE.CatmullRomCurve3(pts);
  g.add(
    new THREE.Mesh(
      new THREE.TubeGeometry(curve, steps, 0.036, 8, false),
      new THREE.MeshStandardMaterial({ color: colorHex, emissive: colorHex, emissiveIntensity: 0.65 })
    )
  );
  return g;
}

export const BearingsElevation3DScene: React.FC<BearingsElevation3DSceneProps> = ({
  darkMode = false,
  mode,
  towerHeightM,
  shipDistM,
  planeAltM,
  planeDistM,
  elevationFocus,
  bearing1Deg,
  dist1Km,
  twoLegs,
  bearing2Deg,
  dist2Km,
  showBackBearing,
  isSailing,
  cameraPreset,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const propsRef = useRef({
    darkMode,
    mode,
    towerHeightM,
    shipDistM,
    planeAltM,
    planeDistM,
    elevationFocus,
    bearing1Deg,
    dist1Km,
    twoLegs,
    bearing2Deg,
    dist2Km,
    showBackBearing,
    isSailing,
  });
  propsRef.current = {
    darkMode,
    mode,
    towerHeightM,
    shipDistM,
    planeAltM,
    planeDistM,
    elevationFocus,
    bearing1Deg,
    dist1Km,
    twoLegs,
    bearing2Deg,
    dist2Km,
    showBackBearing,
    isSailing,
  };

  const apiRef = useRef<{
    rebuild: () => void;
    updateTheme: (isDark: boolean) => void;
    applyCamera: (preset: CameraPresetKey) => void;
    requestRender: () => void;
  } | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();

    const scene = new THREE.Scene();
    const bgHex = propsRef.current.darkMode ? 0x0b1628 : 0xdbeafe;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.Fog(bgHex, 26, 78);

    const camera = new THREE.PerspectiveCamera(
      42,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      160
    );
    camera.position.set(8.5, 6.2, 13.5);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmrem.dispose();

    // Warm daylight sun + cool sky/ocean hemisphere fill + crisp rim light
    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x0f2942, 0.95);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff5e4, 2.2);
    sun.position.set(12, 18, 12);
    sun.castShadow = !isSoftwareGl;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 50;
    sun.shadow.camera.left = -18;
    sun.shadow.camera.right = 18;
    sun.shadow.camera.top = 18;
    sun.shadow.camera.bottom = -18;
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.025;
    scene.add(sun);

    const rim = new THREE.DirectionalLight(0x7dd3fc, 0.7);
    rim.position.set(-14, 7, -10);
    scene.add(rim);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI * 0.485; // Keep camera above the sea
    controls.minDistance = 4;
    controls.maxDistance = 36;
    controls.target.set(3.5, 1.8, 0);

    // Extended natural ocean plane fading into horizon fog
    const oceanGeo = new THREE.CircleGeometry(72, 64);
    oceanGeo.rotateX(-Math.PI / 2);
    const oceanMat = new THREE.MeshPhysicalMaterial({
      color: 0x0e4f82,
      roughness: 0.24,
      metalness: 0.12,
      clearcoat: 0.7,
      clearcoatRoughness: 0.2,
    });
    const ocean = new THREE.Mesh(oceanGeo, oceanMat);
    ocean.receiveShadow = true;
    scene.add(ocean);

    // Subtle sea distance grid rings (helpful spatial cues)
    const seaGrid = new THREE.GridHelper(48, 24, 0x38bdf8, 0x1e5a8a);
    seaGrid.position.y = 0.02;
    (seaGrid.material as THREE.Material).transparent = true;
    (seaGrid.material as THREE.Material).opacity = 0.22;
    scene.add(seaGrid);

    // Reusable procedural Compass Rose texture
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const compassTex = createCompassRoseTexture(maxAniso);

    // Dynamic scene container
    const dynamicGroup = new THREE.Group();
    scene.add(dynamicGroup);

    // Persistent animated ship for Bearings voyage mode
    const sailingShip = createResearchShip();
    sailingShip.visible = false;
    scene.add(sailingShip);

    // Voyage waypoints & animation state
    let voyagePts: THREE.Vector3[] = [];
    let voyageProgress = 0;

    // Camera transition
    let camPosGoal: THREE.Vector3 | null = null;
    let camTargetGoal: THREE.Vector3 | null = null;
    controls.addEventListener('start', () => {
      camPosGoal = null;
      camTargetGoal = null;
    });

    const disposeGroup = (grp: THREE.Group) => {
      while (grp.children.length > 0) {
        const child = grp.children[0];
        grp.remove(child);
        child.traverse((obj) => {
          const m = obj as THREE.Mesh;
          if (m.geometry) m.geometry.dispose();
          if (m.material) {
            const mats = Array.isArray(m.material) ? m.material : [m.material];
            mats.forEach((mt) => {
              const anyM = mt as THREE.MeshBasicMaterial;
              if (anyM.map && anyM.map !== compassTex) anyM.map.dispose();
              mt.dispose();
            });
          }
        });
      }
    };

    const applyCamera = (preset: CameraPresetKey) => {
      const p = propsRef.current;
      if (p.mode === 'elevation') {
        const dScale = p.shipDistM / 28;
        const hScale = Math.max(1.6, p.towerHeightM / 18);
        const midX = dScale * 0.48;
        const midY = hScale * 0.52;
        if (preset === 'side') {
          camTargetGoal = new THREE.Vector3(midX, midY, 0);
          camPosGoal = new THREE.Vector3(midX, midY + 0.5, Math.max(11, dScale * 1.45));
        } else if (preset === 'ship') {
          camTargetGoal = new THREE.Vector3(0, hScale * 0.72, 0);
          camPosGoal = new THREE.Vector3(dScale + 2.8, 1.35, 2.2);
        } else {
          camTargetGoal = new THREE.Vector3(midX, midY, 0);
          camPosGoal = new THREE.Vector3(midX + 4.8, Math.max(4.8, hScale + 2.2), Math.max(11.5, dScale * 1.25));
        }
      } else {
        if (preset === 'top') {
          camTargetGoal = new THREE.Vector3(0, 0, 0);
          camPosGoal = new THREE.Vector3(0, 22, 0.25);
        } else {
          camTargetGoal = new THREE.Vector3(0, 0.3, 0);
          camPosGoal = new THREE.Vector3(9.5, 13.5, 13.5);
        }
      }
      requestRender();
    };

    const rebuild = () => {
      const p = propsRef.current;
      disposeGroup(dynamicGroup);
      sailingShip.visible = false;
      voyagePts = [];

      if (p.mode === 'elevation') {
        // Scale: 18 m -> 1 scene unit vertically for clear proportion, 28 m -> 1 scene unit horizontally
        const H = Math.max(1.6, p.towerHeightM / 18);
        const D = Math.max(2.6, p.shipDistM / 28);
        const eyeY = 0.55; // Ship bridge eye level

        // 1. Lighthouse at (0, 0, 0)
        const lighthouse = createLighthouseGroup(H);
        dynamicGroup.add(lighthouse);

        // 2. Research Ship at (D, 0, 0) facing lighthouse (-X)
        const ship = createResearchShip();
        ship.position.set(D, 0, 0);
        ship.rotation.y = -Math.PI / 2;
        dynamicGroup.add(ship);

        // 3. Key vertices of the right-angled triangle
        const topPt = new THREE.Vector3(0, H, 0);
        const basePt = new THREE.Vector3(0, eyeY, 0);
        const shipPt = new THREE.Vector3(D, eyeY, 0);
        const topHorizEnd = new THREE.Vector3(D, H, 0);

        const thetaRad = Math.atan2(p.towerHeightM, p.shipDistM);
        const thetaDeg = THREE.MathUtils.radToDeg(thetaRad);
        const geomAngle = Math.atan2(H - eyeY, D);

        // Vertical height leg (Opposite h)
        dynamicGroup.add(createGlowBeam(basePt, topPt, 0x38bdf8, 0.045));
        // Horizontal distance leg (Adjacent d)
        dynamicGroup.add(createGlowBeam(basePt, shipPt, 0x10b981, 0.045));
        // Line-of-sight hypotenuse (L)
        dynamicGroup.add(createGlowBeam(topPt, shipPt, 0xf59e0b, 0.055));

        // Filled translucent right triangle
        const triGeo = new THREE.BufferGeometry();
        triGeo.setAttribute(
          'position',
          new THREE.Float32BufferAttribute(
            [basePt.x, basePt.y, 0.02, topPt.x, topPt.y, 0.02, shipPt.x, shipPt.y, 0.02],
            3
          )
        );
        dynamicGroup.add(
          new THREE.Mesh(
            triGeo,
            new THREE.MeshBasicMaterial({
              color: 0xf59e0b,
              transparent: true,
              opacity: 0.14,
              side: THREE.DoubleSide,
              depthWrite: false,
            })
          )
        );

        // Right-angle 90° corner marker at basePt
        const sq = 0.42;
        dynamicGroup.add(
          createGlowBeam(new THREE.Vector3(sq, eyeY, 0), new THREE.Vector3(sq, eyeY + sq, 0), 0x94a3b8, 0.024)
        );
        dynamicGroup.add(
          createGlowBeam(new THREE.Vector3(0, eyeY + sq, 0), new THREE.Vector3(sq, eyeY + sq, 0), 0x94a3b8, 0.024)
        );

        // Angle of Elevation arc at Ship
        if (p.elevationFocus === 'both' || p.elevationFocus === 'elevation' || p.elevationFocus === 'airplane') {
          dynamicGroup.add(createVerticalAngleArc(shipPt, Math.PI - geomAngle, Math.PI, Math.min(1.5, D * 0.34), 0xf59e0b));
          const elevLbl = createLabelSprite(`Elev θ = ${thetaDeg.toFixed(1)}°`, '#d97706', 1.85, 0.48);
          elevLbl.position.set(D - Math.min(2.1, D * 0.35), eyeY + 0.72, 0.3);
          dynamicGroup.add(elevLbl);
        }

        // Upper Horizontal Reference Line + Angle of Depression arc at Lighthouse Lantern
        if (p.elevationFocus === 'both' || p.elevationFocus === 'depression' || p.elevationFocus === 'airplane') {
          // Dashed upper horizontal sightline
          const dashGeo = new THREE.BufferGeometry().setFromPoints([topPt, topHorizEnd]);
          const dashLine = new THREE.Line(
            dashGeo,
            new THREE.LineDashedMaterial({ color: 0x38bdf8, dashSize: 0.28, gapSize: 0.18 })
          );
          dashLine.computeLineDistances();
          dynamicGroup.add(dashLine);

          dynamicGroup.add(createVerticalAngleArc(topPt, -geomAngle, 0, Math.min(1.5, D * 0.34), 0x0ea5e9));
          const depLbl = createLabelSprite(`Depr φ = ${thetaDeg.toFixed(1)}°`, '#0284c7', 1.85, 0.48);
          depLbl.position.set(Math.min(2.2, D * 0.36), H + 0.58, 0.3);
          dynamicGroup.add(depLbl);
        }

        // Dimension labels
        const hLbl = createLabelSprite(`h = ${p.towerHeightM} m`, '#0369a1', 1.45, 0.44);
        hLbl.position.set(-1.15, (H + eyeY) * 0.52, 0.2);
        dynamicGroup.add(hLbl);

        const dLbl = createLabelSprite(`d = ${p.shipDistM} m`, '#047857', 1.45, 0.44);
        dLbl.position.set(D * 0.5, eyeY - 0.32, 0.65);
        dynamicGroup.add(dLbl);

        // Optional Overhead Survey Airplane (Double Sightline!)
        if (p.elevationFocus === 'airplane') {
          const pY = H + Math.max(1.2, (p.planeAltM - p.towerHeightM) / 28);
          const pX = Math.max(2.8, p.planeDistM / 32);
          const planePt = new THREE.Vector3(pX, pY, 0);
          const planeObj = createSurveyPlane();
          planeObj.position.copy(planePt);
          dynamicGroup.add(planeObj);

          const horizToPlane = new THREE.Vector3(pX, H, 0);
          dynamicGroup.add(createGlowBeam(topPt, planePt, 0x10b981, 0.048));
          dynamicGroup.add(createGlowBeam(horizToPlane, planePt, 0x34d399, 0.032));

          const planeGeomAngle = Math.atan2(pY - H, pX);
          const truePlaneAngle = THREE.MathUtils.radToDeg(
            Math.atan2(Math.max(1, p.planeAltM - p.towerHeightM), p.planeDistM)
          );
          dynamicGroup.add(createVerticalAngleArc(topPt, 0, planeGeomAngle, 1.35, 0x10b981));

          const airLbl = createLabelSprite(`Plane Elev = ${truePlaneAngle.toFixed(1)}°`, '#047857', 2.05, 0.48);
          airLbl.position.set(pX * 0.55, (H + pY) * 0.56 + 0.3, 0.3);
          dynamicGroup.add(airLbl);
        }
      } else {
        // MODE 2: 3-FIGURE BEARINGS (000°–360° CLOCKWISE FROM NORTH = -Z)
        const scale = 0.62; // 1 km -> 0.62 scene units
        const posA = new THREE.Vector3(0, 0, 0);
        const posB = bearingToXZ(p.bearing1Deg, p.dist1Km * scale);
        const posC = p.twoLegs ? posB.clone().add(bearingToXZ(p.bearing2Deg, p.dist2Km * scale)) : null;

        // 1. Floating Brushed Brass Compass Rose at Origin Port A
        const compassDisc = new THREE.Mesh(
          new THREE.CircleGeometry(3.35, 64),
          new THREE.MeshBasicMaterial({
            map: compassTex,
            transparent: true,
            polygonOffset: true,
            polygonOffsetFactor: -1,
            polygonOffsetUnits: -1,
          })
        );
        compassDisc.rotation.x = -Math.PI / 2;
        compassDisc.position.set(0, 0.05, 0);
        dynamicGroup.add(compassDisc);

        // Origin Port A miniature beacon lighthouse
        const portA = createNavBuoy(0xf59e0b);
        portA.position.copy(posA);
        dynamicGroup.add(portA);

        const lblA = createLabelSprite('Port A', '#b45309', 1.35, 0.44);
        lblA.position.set(posA.x, 1.55, posA.z);
        dynamicGroup.add(lblA);

        // Tall North Reference Arrow at Port A (pointing -Z)
        const northEndA = new THREE.Vector3(0, 0.14, -4.4);
        dynamicGroup.add(createGlowBeam(new THREE.Vector3(0, 0.14, 0), northEndA, 0xfbbf24, 0.045));
        const northConeA = new THREE.Mesh(
          new THREE.ConeGeometry(0.18, 0.48, 12),
          new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf59e0b, emissiveIntensity: 0.6 })
        );
        northConeA.rotation.x = -Math.PI / 2;
        northConeA.position.copy(northEndA);
        dynamicGroup.add(northConeA);

        const nLblA = createLabelSprite('N 000°', '#d97706', 1.25, 0.42);
        nLblA.position.set(0, 0.85, -4.75);
        dynamicGroup.add(nLblA);

        // Bearing 1 Clockwise Sector at A
        dynamicGroup.add(createBearingSector(posA, p.bearing1Deg, 2.15, 0xf59e0b, 0.1));

        // Leg 1 Path A -> B
        const leg1Start = new THREE.Vector3(posA.x, 0.16, posA.z);
        const leg1End = new THREE.Vector3(posB.x, 0.16, posB.z);
        dynamicGroup.add(createGlowBeam(leg1Start, leg1End, 0xf59e0b, 0.07));

        // Waypoint B Buoy
        const buoyB = createNavBuoy(0x0ea5e9);
        buoyB.position.copy(posB);
        dynamicGroup.add(buoyB);

        const lblB = createLabelSprite(`B (${p.dist1Km} km)`, '#0369a1', 1.75, 0.44);
        lblB.position.set(posB.x, 1.55, posB.z);
        dynamicGroup.add(lblB);

        // North Line at B (shown if Two Legs or Back Bearing is active)
        if (p.twoLegs || p.showBackBearing) {
          const northEndB = new THREE.Vector3(posB.x, 0.14, posB.z - 3.2);
          dynamicGroup.add(createGlowBeam(new THREE.Vector3(posB.x, 0.14, posB.z), northEndB, 0x94a3b8, 0.036));
          const northConeB = new THREE.Mesh(
            new THREE.ConeGeometry(0.14, 0.36, 12),
            new THREE.MeshStandardMaterial({ color: 0xe2e8f0, emissive: 0x38bdf8, emissiveIntensity: 0.4 })
          );
          northConeB.rotation.x = -Math.PI / 2;
          northConeB.position.copy(northEndB);
          dynamicGroup.add(northConeB);

          const nLblB = createLabelSprite('N', '#334155', 0.65, 0.4);
          nLblB.position.set(posB.x, 0.72, posB.z - 3.45);
          dynamicGroup.add(nLblB);
        }

        // Optional Back Bearing Sector at B (bearing of A from B = (bearing1 + 180) % 360)
        if (p.showBackBearing) {
          const backB = (p.bearing1Deg + 180) % 360;
          dynamicGroup.add(createBearingSector(posB, backB, 1.65, 0x38bdf8, 0.11));
        }

        // Optional Leg 2 (B -> C) & Direct Return (C -> A)
        if (p.twoLegs && posC) {
          dynamicGroup.add(createBearingSector(posB, p.bearing2Deg, 1.85, 0x10b981, 0.12));
          dynamicGroup.add(
            createGlowBeam(new THREE.Vector3(posB.x, 0.16, posB.z), new THREE.Vector3(posC.x, 0.16, posC.z), 0x10b981, 0.07)
          );

          // Destination C Buoy
          const buoyC = createNavBuoy(0x10b981);
          buoyC.position.copy(posC);
          dynamicGroup.add(buoyC);

          const lblC = createLabelSprite(`C (${p.dist2Km} km)`, '#047857', 1.75, 0.44);
          lblC.position.set(posC.x, 1.55, posC.z);
          dynamicGroup.add(lblC);

          // Dashed Direct Resultant Line A <-> C
          const acGeo = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(posA.x, 0.18, posA.z),
            new THREE.Vector3(posC.x, 0.18, posC.z),
          ]);
          const acLine = new THREE.Line(
            acGeo,
            new THREE.LineDashedMaterial({ color: 0xf43f5e, dashSize: 0.35, gapSize: 0.22 })
          );
          acLine.computeLineDistances();
          dynamicGroup.add(acLine);

          // Subtle triangle fill A-B-C
          const triGeo = new THREE.BufferGeometry();
          triGeo.setAttribute(
            'position',
            new THREE.Float32BufferAttribute(
              [posA.x, 0.06, posA.z, posB.x, 0.06, posB.z, posC.x, 0.06, posC.z],
              3
            )
          );
          dynamicGroup.add(
            new THREE.Mesh(
              triGeo,
              new THREE.MeshBasicMaterial({
                color: 0x38bdf8,
                transparent: true,
                opacity: 0.13,
                side: THREE.DoubleSide,
                depthWrite: false,
              })
            )
          );

          voyagePts = [posA.clone(), posB.clone(), posC.clone()];
        } else {
          voyagePts = [posA.clone(), posB.clone()];
        }

        // Place ship cleanly at final waypoint when paused, or let animation move it when sailing
        sailingShip.visible = true;
        if (!p.isSailing) {
          const endPt = voyagePts[voyagePts.length - 1];
          const prevPt = voyagePts[voyagePts.length - 2];
          sailingShip.position.set(endPt.x, 0, endPt.z);
          const heading = Math.atan2(endPt.x - prevPt.x, endPt.z - prevPt.z);
          sailingShip.rotation.y = heading;
        }
      }
    };

    const updateTheme = (isDark: boolean) => {
      const hex = isDark ? 0x0b1628 : 0xdbeafe;
      scene.background = new THREE.Color(hex);
      scene.fog = new THREE.Fog(hex, 26, 78);
      oceanMat.color.setHex(isDark ? 0x0a3459 : 0x0e5a94);
      requestRender();
    };

    // Paced render loop
    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      gl.flush();
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function stepFrame() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.06, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      let needsNext = false;

      if (camPosGoal && camTargetGoal) {
        const k = 1 - Math.exp(-5.5 * dt);
        camera.position.lerp(camPosGoal, k);
        controls.target.lerp(camTargetGoal, k);
        if (
          camera.position.distanceTo(camPosGoal) < 0.05 &&
          controls.target.distanceTo(camTargetGoal) < 0.05
        ) {
          camera.position.copy(camPosGoal);
          controls.target.copy(camTargetGoal);
          camPosGoal = null;
          camTargetGoal = null;
        } else {
          needsNext = true;
        }
      }

      // Animate ship voyage in Bearings mode
      if (propsRef.current.mode === 'bearings' && propsRef.current.isSailing && voyagePts.length >= 2) {
        sailingShip.visible = true;
        const segments = voyagePts.length - 1;
        voyageProgress = (voyageProgress + dt * (segments === 2 ? 0.24 : 0.34)) % 1;
        const scaled = voyageProgress * segments;
        const segIdx = Math.min(segments - 1, Math.floor(scaled));
        const localT = scaled - segIdx;
        const p0 = voyagePts[segIdx];
        const p1 = voyagePts[segIdx + 1];
        sailingShip.position.set(
          THREE.MathUtils.lerp(p0.x, p1.x, localT),
          0,
          THREE.MathUtils.lerp(p0.z, p1.z, localT)
        );
        const targetYaw = Math.atan2(p1.x - p0.x, p1.z - p0.z);
        sailingShip.rotation.y = targetYaw;
        needsNext = true;
      }

      if (controls.enableDamping) {
        if (controls.update()) needsNext = true;
      } else {
        controls.update();
      }

      renderer.render(scene, camera);

      const done = () => {
        renderBusy = false;
        if (disposed) return;
        if (needsNext || renderDirty) {
          renderDirty = false;
          requestRender();
        }
      };
      if (isSoftwareGl) afterDraw(done);
      else done();
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      lastTime = performance.now();
      frameId = requestAnimationFrame(stepFrame);
    }

    controls.addEventListener('change', requestRender);

    const ro = new ResizeObserver(() => {
      if (disposed || !container) return;
      const w = Math.max(240, container.clientWidth);
      const h = Math.max(240, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    });
    ro.observe(container);

    rebuild();
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    applyCamera('default');
    requestRender();

    apiRef.current = {
      rebuild: () => {
        rebuild();
        requestRender();
      },
      updateTheme,
      applyCamera,
      requestRender,
    };

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      ro.disconnect();
      controls.dispose();
      disposeGroup(dynamicGroup);
      oceanGeo.dispose();
      oceanMat.dispose();
      compassTex.dispose();
      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      apiRef.current = null;
    };
  }, []);

  useEffect(() => {
    apiRef.current?.rebuild();
  }, [
    mode,
    towerHeightM,
    shipDistM,
    planeAltM,
    planeDistM,
    elevationFocus,
    bearing1Deg,
    dist1Km,
    twoLegs,
    bearing2Deg,
    dist2Km,
    showBackBearing,
    isSailing,
  ]);

  useEffect(() => {
    apiRef.current?.updateTheme(darkMode);
  }, [darkMode]);

  useEffect(() => {
    if (cameraPreset) {
      apiRef.current?.applyCamera(cameraPreset.key);
    }
  }, [cameraPreset]);

  return (
    <div className="relative w-full h-full">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      <div className="absolute top-3 right-3 flex flex-wrap items-center gap-1.5">
        {mode === 'elevation' ? (
          <>
            <button
              type="button"
              onClick={() => apiRef.current?.applyCamera('default')}
              className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer transition-colors ${
                darkMode
                  ? 'bg-[#0f1626] border-white/[0.14] text-slate-200 hover:bg-[#1a243b]'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              3D Scenic
            </button>
            <button
              type="button"
              onClick={() => apiRef.current?.applyCamera('side')}
              className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer transition-colors ${
                darkMode
                  ? 'bg-[#0f1626] border-white/[0.14] text-slate-200 hover:bg-[#1a243b]'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              Side Triangle
            </button>
            <button
              type="button"
              onClick={() => apiRef.current?.applyCamera('ship')}
              className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer transition-colors ${
                darkMode
                  ? 'bg-[#0f1626] border-white/[0.14] text-slate-200 hover:bg-[#1a243b]'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              Ship View
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => apiRef.current?.applyCamera('default')}
              className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer transition-colors ${
                darkMode
                  ? 'bg-[#0f1626] border-white/[0.14] text-slate-200 hover:bg-[#1a243b]'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              3D Orbit
            </button>
            <button
              type="button"
              onClick={() => apiRef.current?.applyCamera('top')}
              className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer transition-colors ${
                darkMode
                  ? 'bg-[#0f1626] border-white/[0.14] text-slate-200 hover:bg-[#1a243b]'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              Top-Down Map
            </button>
          </>
        )}
      </div>
    </div>
  );
};
