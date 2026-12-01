import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export interface GeoCoord {
  lat: number; // -90 to +90 (positive = North)
  lon: number; // -180 to +180 (positive = East)
}

export type RouteHighlightMode = 'great' | 'small' | 'both';

export interface EarthSphere3DSceneProps {
  darkMode?: boolean;
  pointA: GeoCoord;
  pointB: GeoCoord;
  routeMode: RouteHighlightMode;
  xrayMode: boolean;
  showParallelTriangle: boolean;
  isFlying: boolean;
  flightRoute: 'great' | 'small';
  dropTarget: 'A' | 'B' | null;
  onDropCoord?: (target: 'A' | 'B', coord: GeoCoord) => void;
  cameraFocusToken?: number;
}

const EARTH_R = 2.25;
const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _vTmp = new THREE.Vector3();
const _vUp = new THREE.Vector3(0, 1, 0);
const _vForward = new THREE.Vector3();
const _vRight = new THREE.Vector3();
const _m4 = new THREE.Matrix4();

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

/** Convert geographic lat/lon (deg) to 3D sphere coordinates (Three.js right-handed, +Y = North Pole, +Z = Prime Meridian 0°) */
export function latLonToVec3(latDeg: number, lonDeg: number, radius = EARTH_R): THREE.Vector3 {
  const lat = THREE.MathUtils.degToRad(latDeg);
  const lon = THREE.MathUtils.degToRad(lonDeg);
  const cosLat = Math.cos(lat);
  // Prime meridian at +Z, East goes toward +X (counter-clockwise viewed from North Pole)
  const x = radius * cosLat * Math.sin(lon);
  const y = radius * Math.sin(lat);
  const z = radius * cosLat * Math.cos(lon);
  return new THREE.Vector3(x, y, z);
}

/** Convert 3D point on sphere back to lat/lon degrees */
function vec3ToLatLon(v: THREE.Vector3): GeoCoord {
  const n = v.clone().normalize();
  const lat = THREE.MathUtils.radToDeg(Math.asin(THREE.MathUtils.clamp(n.y, -1, 1)));
  const lon = THREE.MathUtils.radToDeg(Math.atan2(n.x, n.z));
  return {
    lat: Math.round(lat),
    lon: Math.round(lon),
  };
}

/** Procedural equirectangular Earth texture (continents, ocean bathymetry, crisp graticule, Equator & Prime Meridian) */
function createEarthTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 2048;
  const h = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // 1. Ocean gradient (rich deep sapphire to equatorial teal-blue)
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, h);
  oceanGrad.addColorStop(0.0, '#17375e');
  oceanGrad.addColorStop(0.18, '#164b82');
  oceanGrad.addColorStop(0.5, '#13609e');
  oceanGrad.addColorStop(0.82, '#164b82');
  oceanGrad.addColorStop(1.0, '#17375e');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle bathymetric noise patches
  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  for (let i = 0; i < 60; i++) {
    const rx = ((i * 337) % w);
    const ry = ((i * 191) % h);
    ctx.beginPath();
    ctx.ellipse(rx, ry, 110 + (i % 5) * 35, 34 + (i % 4) * 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Helper: map (lon, lat) to canvas (x, y) matching Three.js SphereGeometry UV mapping when rotated so lon=0 sits at +Z
  // For SphereGeometry: u = 0 -> -X (lon -90), u = 0.25 -> +Z (lon 0), u = 0.5 -> +X (lon +90), u = 0.75 -> -Z (lon ±180)
  // We'll align the sphere rotation by -Math.PI/2 so standard equirectangular u = (lon + 180) / 360 maps directly!
  const toXY = (lon: number, lat: number): [number, number] => [
    ((lon + 180) / 360) * w,
    ((90 - lat) / 180) * h,
  ];

  const drawLand = (coords: [number, number][], fill: string, stroke = '#2c5a3a') => {
    ctx.beginPath();
    coords.forEach(([lon, lat], idx) => {
      const [x, y] = toXY(lon, lat);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  };

  // Simplified realistic world continents (lon, lat)
  // Africa (detailed East Africa / Tanzania coastline!)
  drawLand(
    [
      [-17, 15], [-16, 21], [-13, 28], [-6, 36], [10, 37], [12, 33], [25, 32],
      [33, 31], [35, 25], [40, 16], [43, 12], [51, 11], [48, 4], [41, -1],
      [40, -6], [40, -11], [35, -18], [33, -26], [28, -33], [18, -34],
      [14, -22], [12, -12], [9, -2], [9, 4], [2, 6], [-8, 5], [-15, 11],
    ],
    '#5e9e5c'
  );
  // Sahara / Arabian desert warm ochre overlay on Africa
  drawLand(
    [
      [-15, 22], [-10, 28], [5, 32], [25, 30], [33, 27], [34, 18],
      [25, 16], [10, 16], [-5, 16], [-14, 18],
    ],
    '#c7ae6e',
    'rgba(199,174,110,0.4)'
  );
  // Madagascar
  drawLand(
    [[49, -12], [50, -16], [47, -25], [44, -24], [44, -17]],
    '#5a9858'
  );

  // Europe
  drawLand(
    [
      [-9, 37], [-9, 43], [-2, 43], [-5, 48], [2, 51], [8, 54], [10, 58],
      [5, 61], [15, 68], [28, 70], [42, 67], [55, 68], [58, 52], [44, 46],
      [36, 45], [29, 41], [23, 37], [16, 38], [13, 44], [6, 43], [0, 39], [-5, 36],
    ],
    '#639e62'
  );
  // UK & Ireland
  drawLand(
    [[-6, 50], [-5, 55], [-3, 58], [0, 56], [2, 52], [-1, 50]],
    '#68a466'
  );
  // Greenland
  drawLand(
    [[-45, 60], [-53, 68], [-62, 76], [-45, 82], [-22, 81], [-18, 72], [-34, 65]],
    '#dce6ef',
    '#a3b8cc'
  );

  // Asia
  drawLand(
    [
      [35, 36], [43, 41], [52, 46], [58, 52], [55, 68], [75, 73], [105, 76],
      [140, 72], [172, 66], [162, 55], [142, 53], [135, 43], [129, 35],
      [122, 31], [118, 23], [109, 19], [108, 11], [103, 1], [100, 7],
      [97, 16], [90, 22], [80, 14], [77, 8], [72, 20], [67, 25], [56, 26],
      [59, 22], [50, 15], [43, 13], [36, 28],
    ],
    '#689d60'
  );
  // Arabian Peninsula desert tint
  drawLand(
    [[37, 29], [46, 30], [56, 24], [58, 21], [50, 15], [44, 14], [38, 22]],
    '#cbb374',
    'rgba(203,179,116,0.4)'
  );
  // Japan
  drawLand(
    [[130, 32], [136, 35], [141, 41], [144, 44], [140, 38], [134, 33]],
    '#68a263'
  );
  // Indonesia / SE Asia islands
  drawLand([[96, 5], [105, -6], [102, -4], [95, 3]], '#539453');
  drawLand([[106, -6], [115, -8], [114, -7], [106, -5]], '#539453');
  drawLand([[110, 1], [118, 5], [117, -3], [111, -3]], '#539453');

  // Australia & New Zealand
  drawLand(
    [
      [114, -22], [122, -17], [131, -12], [136, -12], [142, -11], [149, -20],
      [153, -28], [150, -37], [140, -38], [131, -32], [115, -34], [113, -27],
    ],
    '#c49b61'
  );
  drawLand([[167, -46], [173, -41], [177, -36], [174, -42], [169, -46]], '#619b5f');

  // North America
  drawLand(
    [
      [-168, 66], [-156, 71], [-134, 69], [-110, 68], [-90, 63], [-78, 62],
      [-64, 58], [-55, 52], [-66, 44], [-75, 38], [-81, 25], [-84, 30],
      [-97, 26], [-96, 19], [-87, 21], [-83, 10], [-78, 8], [-85, 11],
      [-93, 15], [-105, 20], [-112, 31], [-122, 37], [-124, 48], [-135, 57],
      [-152, 60], [-164, 55],
    ],
    '#5e9b5c'
  );

  // South America
  drawLand(
    [
      [-78, 9], [-71, 11], [-61, 10], [-50, 1], [-35, -6], [-38, -15],
      [-42, -23], [-53, -34], [-65, -42], [-68, -54], [-73, -53], [-74, -40],
      [-71, -18], [-81, -5], [-79, 2],
    ],
    '#579a55'
  );

  // Antarctica ice cap
  ctx.fillStyle = '#e5edf4';
  ctx.fillRect(0, h - 56, w, 56);

  // 2. Crisp Lat/Lon Graticule every 15°
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.lineWidth = 1.4;
  for (let lon = -180; lon <= 180; lon += 15) {
    const [x] = toXY(lon, 0);
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let lat = -75; lat <= 75; lat += 15) {
    const [, y] = toXY(0, lat);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Highlighted Equator (0°)
  const [, eqY] = toXY(0, 0);
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.82)';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(0, eqY);
  ctx.lineTo(w, eqY);
  ctx.stroke();

  // Highlighted Prime Meridian (0°)
  const [pmX] = toXY(0, 0);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.82)';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(pmX, 0);
  ctx.lineTo(pmX, h);
  ctx.stroke();

  // Subtle labels along Equator & Prime Meridian
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(254, 243, 199, 0.9)';
  ctx.fillText('EQUATOR 0°', pmX + 18, eqY - 10);
  ctx.fillStyle = 'rgba(224, 242, 254, 0.9)';
  ctx.fillText('0° MERIDIAN', pmX + 10, eqY - 180);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

/** Create crisp billboard text sprite for Pin A, Pin B, O, C, R, r */
function createLabelSprite(text: string, bgColor: string, textColor = '#ffffff'): THREE.Sprite {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 96;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, c.width, c.height);

  // Clean pill-free rounded badge with border
  ctx.fillStyle = bgColor;
  ctx.beginPath();
  ctx.roundRect(14, 14, 228, 68, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = textColor;
  ctx.font = 'bold 34px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 49);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(0.62, 0.23, 1);
  sprite.renderOrder = 25;
  return sprite;
}

/** Build a composite 3D City Pin (brass stem, collar, glossy bead head) */
function createCityPin(colorHex: number): THREE.Group {
  const g = new THREE.Group();
  const brass = new THREE.MeshStandardMaterial({ color: 0xd4a84f, metalness: 0.85, roughness: 0.24 });
  const headMat = new THREE.MeshPhysicalMaterial({
    color: colorHex,
    roughness: 0.14,
    metalness: 0.15,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });

  const baseRing = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.085, 0.03, 18), brass);
  baseRing.position.y = 0.015;
  g.add(baseRing);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.026, 0.24, 14), brass);
  stem.position.y = 0.14;
  g.add(stem);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.095, 22, 18), headMat);
  head.position.y = 0.30;
  g.add(head);

  return g;
}

/** Build a composite 6-part 3D Airplane (fuselage, nose cone, swept wings, tail fin, twin engines) */
function createMiniPlane(): THREE.Group {
  const g = new THREE.Group();
  const whiteMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    roughness: 0.22,
    metalness: 0.1,
    clearcoat: 0.8,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.32,
    metalness: 0.35,
  });
  const darkMetal = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.35,
    metalness: 0.8,
  });

  // Primary fuselage aligned along +Z (forward)
  const fuselage = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.26, 8, 14), whiteMat);
  fuselage.rotation.x = Math.PI / 2;
  g.add(fuselage);

  // Swept main wing
  const wingGeo = new THREE.BoxGeometry(0.36, 0.014, 0.085);
  const wing = new THREE.Mesh(wingGeo, whiteMat);
  wing.position.set(0, 0.0, 0.01);
  g.add(wing);

  // Vertical tail stabilizer
  const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.1, 0.075), accentMat);
  tailFin.position.set(0, 0.055, -0.12);
  g.add(tailFin);

  // Horizontal tailplane
  const hTail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.01, 0.045), whiteMat);
  hTail.position.set(0, 0.015, -0.13);
  g.add(hTail);

  // Twin under-wing engines
  const engGeo = new THREE.CylinderGeometry(0.018, 0.02, 0.075, 12);
  engGeo.rotateX(Math.PI / 2);
  const engL = new THREE.Mesh(engGeo, darkMetal);
  engL.position.set(-0.095, -0.024, 0.03);
  const engR = new THREE.Mesh(engGeo, darkMetal);
  engR.position.set(0.095, -0.024, 0.03);
  g.add(engL, engR);

  return g;
}

/** Build a classic walnut & brushed-brass tabletop globe stand */
function createGlobeStand(): THREE.Group {
  const g = new THREE.Group();
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xc99c43,
    metalness: 0.88,
    roughness: 0.22,
  });
  const walnutMat = new THREE.MeshStandardMaterial({
    color: 0x4b2e1e,
    metalness: 0.06,
    roughness: 0.58,
  });

  // Turned walnut circular pedestal (LatheGeometry)
  const basePts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(1.45, 0.0),
    new THREE.Vector2(1.42, 0.1),
    new THREE.Vector2(1.22, 0.16),
    new THREE.Vector2(1.12, 0.24),
    new THREE.Vector2(0.32, 0.3),
    new THREE.Vector2(0.24, 0.42),
    new THREE.Vector2(0.0, 0.42),
  ];
  const baseMesh = new THREE.Mesh(new THREE.LatheGeometry(basePts, 48), walnutMat);
  baseMesh.position.y = -EARTH_R - 0.82;
  baseMesh.receiveShadow = true;
  baseMesh.castShadow = true;
  g.add(baseMesh);

  // Brass collar atop pedestal
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.12, 24), brassMat);
  collar.position.y = -EARTH_R - 0.36;
  g.add(collar);

  // Brass vertical stem connecting base to meridian arc
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.1, 0.28, 20), brassMat);
  stem.position.y = -EARTH_R - 0.22;
  g.add(stem);

  // Semi-circular brass meridian C-ring cradling N and S poles
  const ringCurvePts: THREE.Vector3[] = [];
  const ringR = EARTH_R + 0.18;
  for (let i = 0; i <= 48; i++) {
    const a = -Math.PI / 2 + (i / 48) * Math.PI; // from South Pole to North Pole on -Z side
    ringCurvePts.push(new THREE.Vector3(0, Math.sin(a) * ringR, -Math.cos(a) * ringR));
  }
  const ringCurve = new THREE.CatmullRomCurve3(ringCurvePts);
  const ringMesh = new THREE.Mesh(new THREE.TubeGeometry(ringCurve, 56, 0.048, 12, false), brassMat);
  ringMesh.castShadow = true;
  g.add(ringMesh);

  // North & South Pole brass axis pins
  const pinN = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.24, 14), brassMat);
  pinN.position.y = EARTH_R + 0.08;
  const pinS = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.24, 14), brassMat);
  pinS.position.y = -EARTH_R - 0.08;
  g.add(pinN, pinS);

  return g;
}

/** Sample spherical linear interpolation points for a Great Circle arc between A and B */
function sampleGreatCircle(a: GeoCoord, b: GeoCoord, radius: number, segments = 64): THREE.Vector3[] {
  const v1 = latLonToVec3(a.lat, a.lon, 1).normalize();
  const v2 = latLonToVec3(b.lat, b.lon, 1).normalize();
  const dot = THREE.MathUtils.clamp(v1.dot(v2), -1, 1);
  const omega = Math.acos(dot);

  const pts: THREE.Vector3[] = [];
  if (omega < 0.002) {
    pts.push(v1.clone().multiplyScalar(radius));
    pts.push(v2.clone().multiplyScalar(radius));
    return pts;
  }

  // Handle exact antipodal points gracefully via North pole plane
  if (Math.PI - omega < 0.004) {
    const ortho = Math.abs(v1.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
    const axis = new THREE.Vector3().crossVectors(v1, ortho).normalize();
    for (let i = 0; i <= segments; i++) {
      const angle = (i / segments) * Math.PI;
      const p = v1.clone().applyAxisAngle(axis, angle).multiplyScalar(radius);
      pts.push(p);
    }
    return pts;
  }

  const sinOmega = Math.sin(omega);
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const s1 = Math.sin((1 - t) * omega) / sinOmega;
    const s2 = Math.sin(t * omega) / sinOmega;
    const p = new THREE.Vector3(
      v1.x * s1 + v2.x * s2,
      v1.y * s1 + v2.y * s2,
      v1.z * s1 + v2.z * s2
    )
      .normalize()
      .multiplyScalar(radius);
    pts.push(p);
  }
  return pts;
}

/** Sample a Small Circle (Parallel of Latitude) arc at latA from lonA to lonB via shortest longitude delta */
function sampleSmallCircle(latDeg: number, lonA: number, lonB: number, radius: number, segments = 64): THREE.Vector3[] {
  let dLon = lonB - lonA;
  while (dLon > 180) dLon -= 360;
  while (dLon < -180) dLon += 360;

  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    pts.push(latLonToVec3(latDeg, lonA + dLon * t, radius));
  }
  return pts;
}

export const EarthSphere3DScene: React.FC<EarthSphere3DSceneProps> = ({
  darkMode = false,
  pointA,
  pointB,
  routeMode,
  xrayMode,
  showParallelTriangle,
  isFlying,
  flightRoute,
  dropTarget,
  onDropCoord,
  cameraFocusToken = 0,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const propsRef = useRef({
    darkMode,
    pointA,
    pointB,
    routeMode,
    xrayMode,
    showParallelTriangle,
    isFlying,
    flightRoute,
    dropTarget,
    onDropCoord,
  });
  propsRef.current = {
    darkMode,
    pointA,
    pointB,
    routeMode,
    xrayMode,
    showParallelTriangle,
    isFlying,
    flightRoute,
    dropTarget,
    onDropCoord,
  };

  const sceneApiRef = useRef<{
    rebuildGeometry: () => void;
    updateTheme: (isDark: boolean) => void;
    focusOnMidpoint: () => void;
    resetView: () => void;
    requestRender: () => void;
  } | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();

    const scene = new THREE.Scene();
    const bgHex = propsRef.current.darkMode ? 0x0b1222 : 0xeef3f9;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.Fog(bgHex, 15, 34);

    const camera = new THREE.PerspectiveCamera(
      40,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      100
    );
    camera.position.set(4.1, 2.35, 5.15);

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

    // Mandatory RoomEnvironment PBR reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmrem.dispose();

    // Warm key + cool hemisphere fill + rim backlight
    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x334155, 0.95);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff4e0, 2.1);
    keyLight.position.set(6, 7.5, 6);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 22;
    keyLight.shadow.camera.left = -5;
    keyLight.shadow.camera.right = 5;
    keyLight.shadow.camera.top = 5;
    keyLight.shadow.camera.bottom = -5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.85);
    rimLight.position.set(-6, 3, -5);
    scene.add(rimLight);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 3.7;
    controls.maxDistance = 12;
    controls.target.set(0, -0.15, 0);

    // Ground contact shadow disc beneath stand
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sCtx = shadowCanvas.getContext('2d')!;
    const grad = sCtx.createRadialGradient(128, 128, 14, 128, 128, 124);
    grad.addColorStop(0, 'rgba(15, 23, 42, 0.42)');
    grad.addColorStop(0.55, 'rgba(15, 23, 42, 0.16)');
    grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    sCtx.fillStyle = grad;
    sCtx.fillRect(0, 0, 256, 256);
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(5.2, 5.2),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -EARTH_R - 0.83;
    scene.add(shadowPlane);

    // Stand
    const stand = createGlobeStand();
    scene.add(stand);

    // Earth Globe Mesh (rotated -90 deg on Y so canvas lon=0 aligns cleanly with +Z!)
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const earthTex = createEarthTexture(maxAniso);
    const earthMat = new THREE.MeshStandardMaterial({
      map: earthTex,
      roughness: 0.56,
      metalness: 0.06,
      transparent: false,
      opacity: 1,
    });
    const earthGeo = new THREE.SphereGeometry(EARTH_R, 64, 48);
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    // Align SphereGeometry UV lon=0 (which sits at +X by default with u=0.5) to +Z:
    earthMesh.rotation.y = -Math.PI / 2;
    earthMesh.castShadow = true;
    earthMesh.receiveShadow = true;
    scene.add(earthMesh);

    // Subtle atmosphere halo shell
    const atmoMesh = new THREE.Mesh(
      new THREE.SphereGeometry(EARTH_R * 1.022, 48, 32),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.08,
        side: THREE.BackSide,
        depthWrite: false,
      })
    );
    scene.add(atmoMesh);

    // Dynamic overlays group (rebuilt cleanly whenever coordinates/options change)
    const dynamicGroup = new THREE.Group();
    scene.add(dynamicGroup);

    // Pins A & B
    const pinA = createCityPin(0xf59e0b);
    const pinB = createCityPin(0x10b981);
    const labelA = createLabelSprite('A', '#d97706');
    const labelB = createLabelSprite('B', '#059669');
    scene.add(pinA, pinB, labelA, labelB);

    // Animated Airplane
    const plane = createMiniPlane();
    plane.visible = false;
    scene.add(plane);

    // Camera transition state
    let camTargetPos: THREE.Vector3 | null = null;
    controls.addEventListener('start', () => {
      camTargetPos = null;
    });

    // Flight state
    let flightProgress = 0;
    let currentGreatPts: THREE.Vector3[] = [];
    let currentSmallPts: THREE.Vector3[] = [];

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
              if (anyM.map) anyM.map.dispose();
              mt.dispose();
            });
          }
        });
      }
    };

    const orientPin = (pin: THREE.Group, label: THREE.Sprite, coord: GeoCoord) => {
      const surfacePos = latLonToVec3(coord.lat, coord.lon, EARTH_R);
      const normal = surfacePos.clone().normalize();
      pin.position.copy(surfacePos);
      pin.quaternion.setFromUnitVectors(_vUp, normal);
      label.position.copy(normal).multiplyScalar(EARTH_R + 0.56);
    };

    const rebuildGeometry = () => {
      const { pointA: pA, pointB: pB, routeMode: rMode, xrayMode: xray, showParallelTriangle: showTri } =
        propsRef.current;

      // Update Earth transparency for X-Ray internal geometry inspection
      earthMat.transparent = xray;
      earthMat.opacity = xray ? 0.34 : 1.0;
      earthMat.depthWrite = !xray;
      earthMat.needsUpdate = true;

      orientPin(pinA, labelA, pA);
      orientPin(pinB, labelB, pB);

      disposeGroup(dynamicGroup);

      // 1. Earth Center O and North-South Axis (always crisp in X-Ray mode, subtle otherwise)
      const coreMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.1, 20, 16),
        new THREE.MeshStandardMaterial({
          color: 0xfbbf24,
          emissive: 0xf59e0b,
          emissiveIntensity: 0.65,
          roughness: 0.25,
        })
      );
      dynamicGroup.add(coreMesh);

      const axisLine = new THREE.Mesh(
        new THREE.CylinderGeometry(0.018, 0.018, EARTH_R * 2.24, 12),
        new THREE.MeshStandardMaterial({
          color: 0x94a3b8,
          metalness: 0.5,
          roughness: 0.35,
          transparent: !xray,
          opacity: xray ? 0.92 : 0.35,
        })
      );
      dynamicGroup.add(axisLine);

      // Equator Ring (subtle reference ring outside surface)
      const eqRing = new THREE.Mesh(
        new THREE.TorusGeometry(EARTH_R + 0.012, 0.012, 10, 96),
        new THREE.MeshBasicMaterial({
          color: 0xfbbf24,
          transparent: true,
          opacity: xray ? 0.55 : 0.32,
        })
      );
      eqRing.rotation.x = Math.PI / 2;
      dynamicGroup.add(eqRing);

      // 2. Internal Radius Vectors OA and OB (R = 6370 km)
      const vecA = latLonToVec3(pA.lat, pA.lon, EARTH_R);
      const vecB = latLonToVec3(pB.lat, pB.lon, EARTH_R);

      if (xray || showTri) {
        const makeSegment = (from: THREE.Vector3, to: THREE.Vector3, hex: number, rad = 0.022) => {
          const curve = new THREE.LineCurve3(from, to);
          return new THREE.Mesh(
            new THREE.TubeGeometry(curve, 1, rad, 10, false),
            new THREE.MeshStandardMaterial({
              color: hex,
              emissive: hex,
              emissiveIntensity: 0.35,
              roughness: 0.3,
            })
          );
        };

        // Radii OA and OB from center O
        dynamicGroup.add(makeSegment(new THREE.Vector3(0, 0, 0), vecA, 0xf59e0b, 0.024));
        dynamicGroup.add(makeSegment(new THREE.Vector3(0, 0, 0), vecB, 0x38bdf8, 0.02));

        // Central angle sector plane OAB
        const sectorVerts: number[] = [];
        const gcInner = sampleGreatCircle(pA, pB, EARTH_R * 0.99, 40);
        for (let i = 0; i < gcInner.length - 1; i++) {
          sectorVerts.push(0, 0, 0, gcInner[i].x, gcInner[i].y, gcInner[i].z, gcInner[i + 1].x, gcInner[i + 1].y, gcInner[i + 1].z);
        }
        const sectorGeo = new THREE.BufferGeometry();
        sectorGeo.setAttribute('position', new THREE.Float32BufferAttribute(sectorVerts, 3));
        const sectorMesh = new THREE.Mesh(
          sectorGeo,
          new THREE.MeshBasicMaterial({
            color: 0xf59e0b,
            transparent: true,
            opacity: xray ? 0.16 : 0.08,
            side: THREE.DoubleSide,
            depthWrite: false,
          })
        );
        dynamicGroup.add(sectorMesh);

        // Parallel of latitude radius triangle O - C - A (showing r = R cos θ!)
        if (Math.abs(pA.lat) >= 4) {
          const latRad = THREE.MathUtils.degToRad(pA.lat);
          const centerC = new THREE.Vector3(0, EARTH_R * Math.sin(latRad), 0);
          // Center C marker
          const cDot = new THREE.Mesh(
            new THREE.SphereGeometry(0.068, 16, 12),
            new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x10b981, emissiveIntensity: 0.5 })
          );
          cDot.position.copy(centerC);
          dynamicGroup.add(cDot);

          // Segment C -> A (Parallel Radius r = R cos θ)
          dynamicGroup.add(makeSegment(centerC, vecA, 0x10b981, 0.028));
          // Segment O -> C (along axis)
          dynamicGroup.add(makeSegment(new THREE.Vector3(0, 0, 0), centerC, 0x34d399, 0.018));

          // Translucent green right-triangle fill O-C-A
          const triGeo = new THREE.BufferGeometry();
          triGeo.setAttribute(
            'position',
            new THREE.Float32BufferAttribute([0, 0, 0, centerC.x, centerC.y, centerC.z, vecA.x, vecA.y, vecA.z], 3)
          );
          const triMesh = new THREE.Mesh(
            triGeo,
            new THREE.MeshBasicMaterial({
              color: 0x10b981,
              transparent: true,
              opacity: xray ? 0.24 : 0.12,
              side: THREE.DoubleSide,
              depthWrite: false,
            })
          );
          dynamicGroup.add(triMesh);

          if (xray) {
            const rLbl = createLabelSprite('r = R cos θ', '#047857');
            rLbl.position.copy(centerC).lerp(vecA, 0.55).add(new THREE.Vector3(0, 0.18, 0));
            rLbl.scale.set(0.86, 0.26, 1);
            dynamicGroup.add(rLbl);

            const RLbl = createLabelSprite('R', '#b45309');
            RLbl.position.copy(vecA).multiplyScalar(0.45).add(new THREE.Vector3(0, -0.15, 0));
            RLbl.scale.set(0.42, 0.22, 1);
            dynamicGroup.add(RLbl);
          }
        }
      }

      // 3. Full Parallel of Latitude circle at Point A's latitude (Small Circle)
      const latRadA = THREE.MathUtils.degToRad(pA.lat);
      const parallelR = EARTH_R * Math.cos(latRadA);
      if (parallelR > 0.08 && (rMode === 'small' || rMode === 'both' || xray)) {
        const parRing = new THREE.Mesh(
          new THREE.TorusGeometry(parallelR + 0.012, 0.014, 10, 96),
          new THREE.MeshBasicMaterial({
            color: 0x34d399,
            transparent: true,
            opacity: rMode === 'small' || rMode === 'both' ? 0.45 : 0.24,
          })
        );
        parRing.rotation.x = Math.PI / 2;
        parRing.position.y = EARTH_R * Math.sin(latRadA);
        dynamicGroup.add(parRing);
      }

      // 4. Great Circle Arc (Amber)
      currentGreatPts = sampleGreatCircle(pA, pB, EARTH_R + 0.032, 64);
      if ((rMode === 'great' || rMode === 'both') && currentGreatPts.length >= 2) {
        const gcCurve = new THREE.CatmullRomCurve3(currentGreatPts);
        const gcMesh = new THREE.Mesh(
          new THREE.TubeGeometry(gcCurve, 64, 0.036, 12, false),
          new THREE.MeshStandardMaterial({
            color: 0xf59e0b,
            emissive: 0xf59e0b,
            emissiveIntensity: 0.55,
            roughness: 0.22,
          })
        );
        dynamicGroup.add(gcMesh);
      }

      // 5. Small Circle Parallel Arc (Emerald) — meaningful when same or close latitude, or always drawn at A's latitude to B's longitude
      const sameLat = Math.abs(pA.lat - pB.lat) < 0.5;
      currentSmallPts = sampleSmallCircle(pA.lat, pA.lon, pB.lon, EARTH_R + 0.026, 64);
      if ((rMode === 'small' || (rMode === 'both' && sameLat)) && Math.abs(pA.lon - pB.lon) > 0.5) {
        const scCurve = new THREE.CatmullRomCurve3(currentSmallPts);
        const scMesh = new THREE.Mesh(
          new THREE.TubeGeometry(scCurve, 64, 0.032, 12, false),
          new THREE.MeshStandardMaterial({
            color: 0x10b981,
            emissive: 0x10b981,
            emissiveIntensity: 0.5,
            roughness: 0.25,
          })
        );
        dynamicGroup.add(scMesh);
      }
    };

    const focusOnMidpoint = () => {
      const { pointA: pA, pointB: pB } = propsRef.current;
      _vA.copy(latLonToVec3(pA.lat, pA.lon, 1));
      _vB.copy(latLonToVec3(pB.lat, pB.lon, 1));
      const mid = _vA.clone().add(_vB);
      if (mid.lengthSq() < 0.01) mid.set(0.6, 0.4, 0.8);
      mid.normalize();
      camTargetPos = mid.multiplyScalar(6.7).add(new THREE.Vector3(0, 0.65, 0));
      requestRender();
    };

    const resetView = () => {
      camTargetPos = new THREE.Vector3(4.1, 2.35, 5.15);
      controls.target.set(0, -0.15, 0);
      requestRender();
    };

    const updateTheme = (isDark: boolean) => {
      const hex = isDark ? 0x0b1222 : 0xeef3f9;
      scene.background = new THREE.Color(hex);
      scene.fog = new THREE.Fog(hex, 15, 34);
      requestRender();
    };

    // Click-to-drop pin on globe
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      const target = propsRef.current.dropTarget;
      if (!target || !propsRef.current.onDropCoord) return;

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObject(earthMesh, false);
      if (hits.length > 0) {
        const coord = vec3ToLatLon(hits[0].point);
        propsRef.current.onDropCoord(target, coord);
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // Paced render loop (on-demand when idle, smooth animation while flying or damping camera)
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

      // Smooth camera transition
      if (camTargetPos) {
        const k = 1 - Math.exp(-5.5 * dt);
        camera.position.lerp(camTargetPos, k);
        if (camera.position.distanceTo(camTargetPos) < 0.03) {
          camera.position.copy(camTargetPos);
          camTargetPos = null;
        } else {
          needsNext = true;
        }
      }

      // Airplane flight along selected arc
      const { isFlying: flying, flightRoute: fRoute } = propsRef.current;
      const pts = fRoute === 'small' && currentSmallPts.length >= 2 ? currentSmallPts : currentGreatPts;

      if (flying && pts.length >= 2) {
        plane.visible = true;
        flightProgress = (flightProgress + dt * 0.22) % 1;
        const fIdx = flightProgress * (pts.length - 1);
        const i0 = Math.min(pts.length - 2, Math.floor(fIdx));
        const frac = fIdx - i0;
        _vTmp.copy(pts[i0]).lerp(pts[i0 + 1], frac);
        const radialUp = _vTmp.clone().normalize();
        plane.position.copy(radialUp).multiplyScalar(EARTH_R + 0.14);

        // Compute tangent forward direction along route
        _vForward.copy(pts[i0 + 1]).sub(pts[i0]);
        if (_vForward.lengthSq() > 1e-8) {
          _vForward.normalize();
          _vRight.crossVectors(radialUp, _vForward).normalize();
          _vForward.crossVectors(_vRight, radialUp).normalize();
          _m4.makeBasis(_vRight, radialUp, _vForward);
          plane.quaternion.setFromRotationMatrix(_m4);
        }
        needsNext = true;
      } else {
        plane.visible = false;
      }

      if (controls.enableDamping) {
        const moved = controls.update();
        if (moved) needsNext = true;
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

    // ResizeObserver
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

    rebuildGeometry();
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    focusOnMidpoint();
    requestRender();

    sceneApiRef.current = {
      rebuildGeometry: () => {
        rebuildGeometry();
        requestRender();
      },
      updateTheme,
      focusOnMidpoint,
      resetView,
      requestRender,
    };

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      ro.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      disposeGroup(dynamicGroup);
      earthGeo.dispose();
      earthMat.dispose();
      earthTex.dispose();
      shadowTex.dispose();
      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      sceneApiRef.current = null;
    };
  }, []);

  // Sync dynamic props without tearing down WebGL
  useEffect(() => {
    sceneApiRef.current?.rebuildGeometry();
  }, [pointA, pointB, routeMode, xrayMode, showParallelTriangle, isFlying, flightRoute]);

  useEffect(() => {
    sceneApiRef.current?.updateTheme(darkMode);
  }, [darkMode]);

  useEffect(() => {
    if (cameraFocusToken > 0) {
      sceneApiRef.current?.focusOnMidpoint();
    }
  }, [cameraFocusToken]);

  return (
    <div className="relative w-full h-full">
      <div
        ref={mountRef}
        className={`w-full h-full ${dropTarget ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing'}`}
      />
      <div className="absolute top-3 right-3 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => sceneApiRef.current?.focusOnMidpoint()}
          className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer transition-colors ${
            darkMode
              ? 'bg-[#0f1626] border-white/[0.14] text-slate-200 hover:bg-[#1a243b]'
              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
          }`}
        >
          Center Route
        </button>
        <button
          type="button"
          onClick={() => sceneApiRef.current?.resetView()}
          className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer transition-colors ${
            darkMode
              ? 'bg-[#0f1626] border-white/[0.14] text-slate-200 hover:bg-[#1a243b]'
              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
          }`}
        >
          Reset View
        </button>
      </div>
    </div>
  );
};
