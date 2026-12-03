import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ChevronDown,
  ChevronUp,
  Eye,
  Layers,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import {
  formatGridRef,
  getCompass16Direction,
  getTopoElevationAt,
} from './geographySimulationsData';

export interface Lab3DProps {
  darkMode?: boolean;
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

// Reusable module-scope math objects (zero GC in rAF loop)
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _v3 = new THREE.Vector3();
const _color = new THREE.Color();

/** Map Easting (32..40) & Northing (60..68) to 3D world X (-4..+4) & Z (+4..-4) */
function enToXZ(e: number, n: number): [number, number] {
  const x = e - 36; // 32..40 -> -4..+4
  const z = 64 - n; // 60..68 -> +4..-4 (+Z is South, -Z is North)
  return [x, z];
}

/** Map elevation (100m..820m) to 3D height Y (0..2.5) with relief factor (0 = flat map, 1 = full 3D) */
function elevToY(elevM: number, reliefFactor: number): number {
  const baseH = Math.max(0, (elevM - 100) / 280);
  return 0.04 + baseH * 2.2 * Math.max(0.02, reliefFactor);
}

/** Create procedural topographic map sheet texture for the base table */
function createBaseTopoMapTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Warm parchment map sheet
  ctx.fillStyle = '#0c1829';
  ctx.fillRect(0, 0, size, size);

  // Subtle elevation contour bands on the flat map below
  const imgData = ctx.getImageData(0, 0, size, size);
  const data = imgData.data;
  for (let py = 0; py < size; py += 2) {
    const n = 68 - (py / size) * 8;
    for (let px = 0; px < size; px += 2) {
      const e = 32 + (px / size) * 8;
      const elev = getTopoElevationAt(e, n);
      // Contour line every 100m
      const mod100 = elev % 100;
      const isContour = mod100 < 7 || mod100 > 93;
      const r = isContour ? 56 : 14 + Math.round((elev - 100) * 0.04);
      const g = isContour ? 189 : 28 + Math.round((elev - 100) * 0.07);
      const b = isContour ? 248 : 48 + Math.round((elev - 100) * 0.09);

      for (let dy = 0; dy < 2; dy++) {
        for (let dx = 0; dx < 2; dx++) {
          const idx = ((py + dy) * size + (px + dx)) * 4;
          data[idx] = r;
          data[idx + 1] = g;
          data[idx + 2] = b;
          data[idx + 3] = 255;
        }
      }
    }
  }
  ctx.putImageData(imgData, 0, 0);

  // Draw Easting (32..40) and Northing (60..68) 1km grid lines
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
  ctx.lineWidth = 2;
  ctx.font = 'bold 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = '#7dd3fc';
  for (let i = 0; i <= 8; i++) {
    const p = (i / 8) * size;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    ctx.stroke();

    if (i < 8) {
      ctx.fillText(String(32 + i), p + 10, size - 14);
      ctx.fillText(String(68 - i), 10, p + 28);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

// ============================================================================
// LAB 1: 3D RELIEF TERRAIN, CONTOUR SLICE PROJECTOR & INTERVISIBILITY LAB
// ============================================================================
export const GeoContourTerrain3DLab: React.FC<Lab3DProps> = () => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [pointA, setPointA] = useState<{ e: number; n: number }>({ e: 34.3, n: 65.5 });
  const [pointB, setPointB] = useState<{ e: number; n: number }>({ e: 38.0, n: 65.1 });
  const [reliefMorph, setReliefMorph] = useState<number>(100); // 0 = flat 2D map, 100 = full 3D mountain
  const [sliceElevM, setSliceElevM] = useState<number>(450); // 150..750m horizontal contour scanner plane
  const [showCrossSectionWall, setShowCrossSectionWall] = useState<boolean>(true);
  const [showProjectionDrops, setShowProjectionDrops] = useState<boolean>(true);
  const [cameraPreset, setCameraPreset] = useState<'perspective' | 'top_map' | 'side_profile'>('perspective');
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);

  // Sync live refs for WebGL loop
  const stateRef = useRef({
    pointA,
    pointB,
    reliefMorph,
    sliceElevM,
    showCrossSectionWall,
    showProjectionDrops,
    cameraPreset,
  });

  useEffect(() => {
    stateRef.current = {
      pointA,
      pointB,
      reliefMorph,
      sliceElevM,
      showCrossSectionWall,
      showProjectionDrops,
      cameraPreset,
    };
  }, [
    pointA,
    pointB,
    reliefMorph,
    sliceElevM,
    showCrossSectionWall,
    showProjectionDrops,
    cameraPreset,
  ]);

  const gridA = useMemo(() => formatGridRef(pointA.e, pointA.n), [pointA]);
  const gridB = useMemo(() => formatGridRef(pointB.e, pointB.n), [pointB]);
  const elevA = useMemo(() => getTopoElevationAt(pointA.e, pointA.n), [pointA]);
  const elevB = useMemo(() => getTopoElevationAt(pointB.e, pointB.n), [pointB]);

  const metrics = useMemo(() => {
    const dE = pointB.e - pointA.e;
    const dN = pointB.n - pointA.n;
    const groundDistKm = Math.hypot(dE, dN);
    const groundDistM = groundDistKm * 1000;
    const rad = Math.atan2(dE, dN);
    const forwardBearing = ((rad * 180) / Math.PI + 360) % 360;
    const backBearing = forwardBearing < 180 ? forwardBearing + 180 : forwardBearing - 180;
    const vi = Math.abs(elevB - elevA);
    const gradientDenom = vi > 0 ? Math.round(groundDistM / vi) : Infinity;

    let obstructed = false;
    let obstructionPeakM = 0;
    for (let i = 2; i <= 78; i++) {
      const t = i / 80;
      const e = pointA.e + dE * t;
      const n = pointA.n + dN * t;
      const terrainM = getTopoElevationAt(e, n);
      const sightM = elevA + (elevB - elevA) * t;
      if (terrainM > sightM + 5) {
        obstructed = true;
        obstructionPeakM = Math.max(obstructionPeakM, terrainM);
      }
    }

    return {
      groundDistKm,
      forwardBearing,
      backBearing,
      compassDir: getCompass16Direction(forwardBearing),
      vi,
      gradientDenom,
      intervisible: !obstructed,
      obstructionPeakM,
    };
  }, [pointA, pointB, elevA, elevB]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = container.clientWidth || 860;
    const height = container.clientHeight || 520;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#060d1a');
    scene.fog = new THREE.FogExp2('#060d1a', 0.038);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 6.4, 9.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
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
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.minDistance = 4;
    controls.maxDistance = 18;
    controls.target.set(0, 1.0, 0);

    // 3-Point Studio Lighting
    const hemiLight = new THREE.HemisphereLight(0xbae6fd, 0x0f172a, 0.75);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.6);
    keyLight.position.set(6, 11, 7);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -6;
    keyLight.shadow.camera.right = 6;
    keyLight.shadow.camera.top = 6;
    keyLight.shadow.camera.bottom = -6;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.75);
    rimLight.position.set(-7, 5, -6);
    scene.add(rimLight);

    // 1. Flat 2D Topographic Map Table at Y = 0
    const mapTex = createBaseTopoMapTexture(renderer.capabilities.getMaxAnisotropy());
    const tableGroup = new THREE.Group();
    scene.add(tableGroup);

    const baseFrameGeo = new THREE.BoxGeometry(8.5, 0.16, 8.5);
    const baseFrameMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.55,
      metalness: 0.35,
    });
    const baseFrame = new THREE.Mesh(baseFrameGeo, baseFrameMat);
    baseFrame.position.y = -0.09;
    baseFrame.receiveShadow = true;
    tableGroup.add(baseFrame);

    const mapPlaneGeo = new THREE.PlaneGeometry(8, 8);
    mapPlaneGeo.rotateX(-Math.PI / 2);
    const mapPlaneMat = new THREE.MeshStandardMaterial({
      map: mapTex,
      roughness: 0.75,
      metalness: 0.05,
    });
    const mapPlane = new THREE.Mesh(mapPlaneGeo, mapPlaneMat);
    mapPlane.position.y = 0.005;
    mapPlane.receiveShadow = true;
    tableGroup.add(mapPlane);

    // North Arrow 3D Compass Emblem on North edge of map
    const northGroup = new THREE.Group();
    northGroup.position.set(3.5, 0.05, -4.45);
    const arrowCone = new THREE.Mesh(
      new THREE.ConeGeometry(0.18, 0.5, 4),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.25, metalness: 0.6 })
    );
    arrowCone.rotation.x = -Math.PI / 2;
    northGroup.add(arrowCone);
    scene.add(northGroup);

    // 2. Floating/Morphing 3D Mountain Terrain Mesh (96x96 resolution)
    const segs = 88;
    const terrainGeo = new THREE.PlaneGeometry(8, 8, segs, segs);
    terrainGeo.rotateX(-Math.PI / 2);
    const posAttr = terrainGeo.attributes.position;
    const vertexCount = posAttr.count;
    const colorAttr = new THREE.BufferAttribute(new Float32Array(vertexCount * 3), 3);
    terrainGeo.setAttribute('color', colorAttr);

    // Precompute Easting, Northing, and Elevation for each vertex
    const vertexElevs = new Float32Array(vertexCount);
    for (let i = 0; i < vertexCount; i++) {
      const vx = posAttr.getX(i); // -4..+4
      const vz = posAttr.getZ(i); // -4..+4
      const e = 36 + vx;
      const n = 64 - vz;
      vertexElevs[i] = getTopoElevationAt(e, n);
    }

    const terrainMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.62,
      metalness: 0.08,
      side: THREE.DoubleSide,
    });
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    terrainMesh.castShadow = !isSoftwareGl;
    terrainMesh.receiveShadow = true;
    scene.add(terrainMesh);

    // 3. Horizontal Laser Contour Scanner Plane
    const laserPlaneGeo = new THREE.PlaneGeometry(8.15, 8.15);
    laserPlaneGeo.rotateX(-Math.PI / 2);
    const laserPlaneMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.16,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const laserPlane = new THREE.Mesh(laserPlaneGeo, laserPlaneMat);
    scene.add(laserPlane);

    const laserBorderGeo = new THREE.EdgesGeometry(laserPlaneGeo);
    const laserBorder = new THREE.LineSegments(
      laserBorderGeo,
      new THREE.LineBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.75 })
    );
    laserPlane.add(laserBorder);

    // 4. Vertical Projection Drop Lines (connecting 3D contour slice down to 2D map)
    const maxDropSegments = 160;
    const dropPositions = new Float32Array(maxDropSegments * 2 * 3);
    const dropGeo = new THREE.BufferGeometry();
    dropGeo.setAttribute('position', new THREE.BufferAttribute(dropPositions, 3));
    const dropLines = new THREE.LineSegments(
      dropGeo,
      new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55 })
    );
    scene.add(dropLines);

    // 5. Composite 3D Survey Beacons for Station A (Red/Coral) and Station B (Emerald)
    const buildBeaconGroup = (hexColor: number) => {
      const g = new THREE.Group();
      const baseRing = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.22, 0.06, 20),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.8 })
      );
      baseRing.position.y = 0.03;
      g.add(baseRing);

      const mast = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.035, 0.52, 12),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2, metalness: 0.9 })
      );
      mast.position.y = 0.28;
      g.add(mast);

      const head = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.14, 1),
        new THREE.MeshStandardMaterial({
          color: hexColor,
          emissive: hexColor,
          emissiveIntensity: 0.45,
          roughness: 0.2,
          metalness: 0.4,
        })
      );
      head.position.y = 0.58;
      g.add(head);
      return g;
    };

    const beaconA = buildBeaconGroup(0xf43f5e);
    const beaconB = buildBeaconGroup(0x10b981);
    scene.add(beaconA);
    scene.add(beaconB);

    // 6. 3D Line-of-Sight Laser Beam between Beacon A and Beacon B
    const sightGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(),
      new THREE.Vector3(),
    ]);
    const sightMat = new THREE.LineBasicMaterial({ color: 0x10b981, linewidth: 2 });
    const sightLine = new THREE.Line(sightGeo, sightMat);
    scene.add(sightLine);

    // 7. 3D Vertical Relief Cross-Section Curtain Wall between A and B
    const wallSamples = 56;
    const wallGeo = new THREE.PlaneGeometry(1, 1, wallSamples, 1);
    const wallMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
      roughness: 0.4,
      metalness: 0.2,
      depthWrite: false,
    });
    const wallMesh = new THREE.Mesh(wallGeo, wallMat);
    scene.add(wallMesh);

    const profileTopPoints = new Float32Array((wallSamples + 1) * 3);
    const profileTopGeo = new THREE.BufferGeometry();
    profileTopGeo.setAttribute('position', new THREE.BufferAttribute(profileTopPoints, 3));
    const profileTopLine = new THREE.Line(
      profileTopGeo,
      new THREE.LineBasicMaterial({ color: 0xfde047 })
    );
    scene.add(profileTopLine);

    // Smoothly damped state values inside the animation loop
    let currentMorph = stateRef.current.reliefMorph / 100;
    let currentSliceM = stateRef.current.sliceElevM;
    let lastPreset = stateRef.current.cameraPreset;
    let cameraTransitioning = false;
    const targetCamPos = new THREE.Vector3(0, 6.4, 9.2);
    const targetLookAt = new THREE.Vector3(0, 1.0, 0);

    controls.addEventListener('start', () => {
      cameraTransitioning = false;
    });

    const updateTerrainAndMarkers = (morphFactor: number, sliceM: number) => {
      // Elevate floating terrain above the 2D base sheet so students see the 3D-to-2D projection clearly
      const hoverOffset = morphFactor * 1.15;

      for (let i = 0; i < vertexCount; i++) {
        const elev = vertexElevs[i];
        const y = hoverOffset + elevToY(elev, morphFactor);
        posAttr.setY(i, y);

        // Hypsometric relief coloring + glowing contour rings + active laser slice highlight
        const distToSlice = Math.abs(elev - sliceM);
        const mod100 = elev % 100;
        const isContourRing = mod100 < 8 || mod100 > 92;

        if (distToSlice < 11) {
          _color.setHex(0x22d3ee); // Active user slice ring in electric cyan
        } else if (isContourRing) {
          _color.setHex(0xfef08a); // Standard 100m contour lines in warm gold
        } else if (elev < 240) {
          _color.setHex(0x15803d); // Lowland valley green
        } else if (elev < 390) {
          _color.setHex(0x65a30d); // Mid slope olive
        } else if (elev < 540) {
          _color.setHex(0xd97706); // Highland ochre
        } else if (elev < 680) {
          _color.setHex(0x9a3412); // Mountain chestnut
        } else {
          _color.setHex(0xf8fafc); // Summit snow/rock peak
        }

        colorAttr.setXYZ(i, _color.r, _color.g, _color.b);
      }
      posAttr.needsUpdate = true;
      colorAttr.needsUpdate = true;
      terrainGeo.computeVertexNormals();

      // Position horizontal laser scanner plane
      const sliceY = hoverOffset + elevToY(sliceM, morphFactor);
      laserPlane.position.y = sliceY;
      laserPlane.visible = morphFactor > 0.08;

      // Update vertical drop projection lines from the active contour slice down to the 2D map
      let segIdx = 0;
      if (stateRef.current.showProjectionDrops && morphFactor > 0.12) {
        for (let i = 0; i < vertexCount && segIdx < maxDropSegments; i += 5) {
          if (Math.abs(vertexElevs[i] - sliceM) < 12) {
            const vx = posAttr.getX(i);
            const vy = posAttr.getY(i);
            const vz = posAttr.getZ(i);
            const base = segIdx * 6;
            dropPositions[base] = vx;
            dropPositions[base + 1] = vy;
            dropPositions[base + 2] = vz;
            dropPositions[base + 3] = vx;
            dropPositions[base + 4] = 0.02;
            dropPositions[base + 5] = vz;
            segIdx++;
          }
        }
      }
      dropGeo.setDrawRange(0, segIdx * 2);
      dropGeo.attributes.position.needsUpdate = true;

      // Position Beacons A & B
      const { pointA: pA, pointB: pB, showCrossSectionWall: showWall } = stateRef.current;
      const [ax, az] = enToXZ(pA.e, pA.n);
      const [bx, bz] = enToXZ(pB.e, pB.n);
      const elA = getTopoElevationAt(pA.e, pA.n);
      const elB = getTopoElevationAt(pB.e, pB.n);
      const ay = hoverOffset + elevToY(elA, morphFactor);
      const by = hoverOffset + elevToY(elB, morphFactor);

      beaconA.position.set(ax, ay, az);
      beaconB.position.set(bx, by, bz);

      // Update Line-of-Sight laser beam between Beacon A top and Beacon B top
      const sightPos = sightGeo.attributes.position;
      sightPos.setXYZ(0, ax, ay + 0.56, az);
      sightPos.setXYZ(1, bx, by + 0.56, bz);
      sightPos.needsUpdate = true;

      // Check intervisibility for beam color
      let blocked = false;
      const wallPos = wallGeo.attributes.position;
      for (let s = 0; s <= wallSamples; s++) {
        const t = s / wallSamples;
        const se = pA.e + (pB.e - pA.e) * t;
        const sn = pA.n + (pB.n - pA.n) * t;
        const [wx, wz] = enToXZ(se, sn);
        const sElev = getTopoElevationAt(se, sn);
        const wy = hoverOffset + elevToY(sElev, morphFactor);

        const sightElev = elA + (elB - elA) * t;
        if (s > 1 && s < wallSamples - 1 && sElev > sightElev + 5) {
          blocked = true;
        }

        // Top row of plane geometry is index s (0..wallSamples), bottom row is s + (wallSamples + 1)
        wallPos.setXYZ(s, wx, wy + 0.02, wz);
        wallPos.setXYZ(s + wallSamples + 1, wx, hoverOffset + 0.02, wz);

        profileTopPoints[s * 3] = wx;
        profileTopPoints[s * 3 + 1] = wy + 0.04;
        profileTopPoints[s * 3 + 2] = wz;
      }
      wallPos.needsUpdate = true;
      wallGeo.computeVertexNormals();
      profileTopGeo.attributes.position.needsUpdate = true;

      wallMesh.visible = showWall;
      profileTopLine.visible = showWall;
      sightMat.color.setHex(blocked ? 0xf43f5e : 0x10b981);
    };

    updateTerrainAndMarkers(currentMorph, currentSliceM);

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
      const st = stateRef.current;

      // Check camera preset change
      if (st.cameraPreset !== lastPreset) {
        lastPreset = st.cameraPreset;
        cameraTransitioning = true;
        if (st.cameraPreset === 'top_map') {
          targetCamPos.set(0, 11.5, 0.01);
          targetLookAt.set(0, 0.5, 0);
        } else if (st.cameraPreset === 'side_profile') {
          targetCamPos.set(0, 2.3, 9.8);
          targetLookAt.set(0, 1.5, 0);
        } else {
          targetCamPos.set(0, 6.4, 9.2);
          targetLookAt.set(0, 1.0, 0);
        }
      }

      if (cameraTransitioning) {
        camera.position.lerp(targetCamPos, 1 - Math.exp(-6 * dt));
        controls.target.lerp(targetLookAt, 1 - Math.exp(-6 * dt));
        if (camera.position.distanceTo(targetCamPos) < 0.05) {
          cameraTransitioning = false;
        }
      }

      const targetMorph = st.reliefMorph / 100;
      currentMorph = THREE.MathUtils.damp(currentMorph, targetMorph, 7, dt);
      currentSliceM = THREE.MathUtils.damp(currentSliceM, st.sliceElevM, 9, dt);

      updateTerrainAndMarkers(currentMorph, currentSliceM);

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    frameId = requestAnimationFrame(tick);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 860;
      const h = container.clientHeight || 520;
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
      mapTex.dispose();
      terrainGeo.dispose();
      terrainMat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div className="relative w-full h-[600px] sm:h-[660px] rounded-2xl overflow-hidden border border-slate-800 bg-[#060d1a] select-none">
      {/* Isolated WebGL Mount Container */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />

      {/* Minimal Top-Left Academic Telemetry Pill-Free Spec Header */}
      <div className="absolute top-3 left-3 right-3 z-10 flex flex-wrap items-start justify-between gap-2 pointer-events-none">
        <div className="bg-slate-950/90 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white max-w-md pointer-events-auto">
          <div className="text-[11px] font-bold text-cyan-400 tracking-wide">
            KILIMA SHEET 124/2 (SCALE 1:50,000) · 3D CONTOUR PROJECTION
          </div>
          <div className="mt-1 grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-1 text-xs font-mono tabular-nums">
            <div>
              <span className="text-slate-400">A:</span>{' '}
              <span className="text-rose-400 font-bold">{gridA.sixFig}</span> ({elevA}m)
            </div>
            <div>
              <span className="text-slate-400">B:</span>{' '}
              <span className="text-emerald-400 font-bold">{gridB.sixFig}</span> ({elevB}m)
            </div>
            <div>
              <span className="text-slate-400">FB:</span>{' '}
              <span className="text-amber-300 font-bold">
                {metrics.forwardBearing.toFixed(0)}° ({metrics.compassDir})
              </span>
            </div>
            <div>
              <span className="text-slate-400">Grad:</span>{' '}
              <span className="text-cyan-300 font-bold">
                1 in {Number.isFinite(metrics.gradientDenom) ? metrics.gradientDenom : '∞'}
              </span>
            </div>
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px]">
            <span className="text-slate-300">
              Ground Dist: <strong className="text-white font-mono">{metrics.groundDistKm.toFixed(2)} km</strong>
            </span>
            <span className="text-slate-300">
              Back Bearing: <strong className="text-white font-mono">{metrics.backBearing.toFixed(0)}°</strong>
            </span>
            <span
              className={`font-bold ${
                metrics.intervisible ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {metrics.intervisible
                ? '✓ Intervisible (Clear 3D Line of Sight)'
                : `✕ Obstructed by ${metrics.obstructionPeakM}m Ridge`}
            </span>
          </div>
        </div>

        {/* Camera Angle Presets */}
        <div className="flex items-center gap-1.5 bg-slate-950/90 border border-slate-800 rounded-xl p-1.5 pointer-events-auto">
          {(
            [
              { id: 'perspective', label: '3D Orbit' },
              { id: 'top_map', label: 'Top 2D Map' },
              { id: 'side_profile', label: 'Side Relief' },
            ] as const
          ).map((cam) => (
            <button
              key={cam.id}
              type="button"
              onClick={() => setCameraPreset(cam.id)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                cameraPreset === cam.id
                  ? 'bg-cyan-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              {cam.label}
            </button>
          ))}
        </div>
      </div>

      {/* Collapsible Unified Bottom Control Dock */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 w-[95%] max-w-4xl pointer-events-auto">
        <div className="flex justify-center mb-1">
          <button
            type="button"
            onClick={() => setDockCollapsed((prev) => !prev)}
            className="px-3 py-1 rounded-t-xl bg-slate-950/95 border border-b-0 border-slate-800 text-slate-300 hover:text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                <span>Show 3D Terrain Controls</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                <span>Hide Controls</span>
              </>
            )}
          </button>
        </div>

        {!dockCollapsed && (
          <div className="bg-slate-950/95 border border-slate-800 rounded-2xl p-3.5 sm:p-4 text-white shadow-2xl space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {/* 1. 3D Relief to 2D Contour Flatten Slider */}
              <div>
                <div className="flex justify-between text-[11px] font-bold mb-1">
                  <span className="text-cyan-300">3D Mountain ↔ 2D Map</span>
                  <span className="font-mono">{reliefMorph}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={reliefMorph}
                  onChange={(e) => setReliefMorph(Number(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
                <div className="text-[10px] text-slate-400">
                  Drag to 0% to collapse 3D peaks onto flat contours
                </div>
              </div>

              {/* 2. Elevation Contour Laser Scanner */}
              <div>
                <div className="flex justify-between text-[11px] font-bold mb-1">
                  <span className="text-amber-300">3D Contour Laser Slice</span>
                  <span className="font-mono">{sliceElevM} m</span>
                </div>
                <input
                  type="range"
                  min={150}
                  max={750}
                  step={10}
                  value={sliceElevM}
                  onChange={(e) => setSliceElevM(Number(e.target.value))}
                  className="w-full accent-amber-400 cursor-pointer"
                />
                <div className="text-[10px] text-slate-400">
                  Slices equal-altitude contour ring onto base map
                </div>
              </div>

              {/* 3. Station A Easting/Northing */}
              <div>
                <div className="flex justify-between text-[11px] font-bold mb-1">
                  <span className="text-rose-400">Station A (Easting / Northing)</span>
                  <span className="font-mono">{gridA.sixFig}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <input
                    type="range"
                    min={32.4}
                    max={39.6}
                    step={0.1}
                    value={pointA.e}
                    onChange={(e) => setPointA((p) => ({ ...p, e: Number(e.target.value) }))}
                    className="w-1/2 accent-rose-500 cursor-pointer"
                    title="Station A Easting"
                  />
                  <input
                    type="range"
                    min={60.4}
                    max={67.6}
                    step={0.1}
                    value={pointA.n}
                    onChange={(e) => setPointA((p) => ({ ...p, n: Number(e.target.value) }))}
                    className="w-1/2 accent-rose-500 cursor-pointer"
                    title="Station A Northing"
                  />
                </div>
              </div>

              {/* 4. Station B Easting/Northing */}
              <div>
                <div className="flex justify-between text-[11px] font-bold mb-1">
                  <span className="text-emerald-400">Station B (Easting / Northing)</span>
                  <span className="font-mono">{gridB.sixFig}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <input
                    type="range"
                    min={32.4}
                    max={39.6}
                    step={0.1}
                    value={pointB.e}
                    onChange={(e) => setPointB((p) => ({ ...p, e: Number(e.target.value) }))}
                    className="w-1/2 accent-emerald-500 cursor-pointer"
                    title="Station B Easting"
                  />
                  <input
                    type="range"
                    min={60.4}
                    max={67.6}
                    step={0.1}
                    value={pointB.n}
                    onChange={(e) => setPointB((p) => ({ ...p, n: Number(e.target.value) }))}
                    className="w-1/2 accent-emerald-500 cursor-pointer"
                    title="Station B Northing"
                  />
                </div>
              </div>
            </div>

            {/* Quick Presets & Visual Layer Toggles */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-800/80 text-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setPointA({ e: 34.3, n: 65.5 });
                    setPointB({ e: 38.0, n: 65.1 });
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold cursor-pointer"
                >
                  Peak-to-Peak (Clear Sight)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPointA({ e: 32.8, n: 65.6 });
                    setPointB({ e: 36.4, n: 65.5 });
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold cursor-pointer"
                >
                  Blocked by Mt. Kilima Ridge
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowCrossSectionWall((v) => !v)}
                  className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 cursor-pointer border ${
                    showCrossSectionWall
                      ? 'bg-amber-500/20 border-amber-500/60 text-amber-300'
                      : 'bg-slate-900 border-slate-800 text-slate-400'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>3D Cross-Section Wall</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowProjectionDrops((v) => !v)}
                  className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 cursor-pointer border ${
                    showProjectionDrops
                      ? 'bg-cyan-500/20 border-cyan-500/60 text-cyan-300'
                      : 'bg-slate-900 border-slate-800 text-slate-400'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Contour Drop Rays</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// LAB 2: 3D TECTONIC CRUSTAL BLOCK (FOLDING, RIFT VALLEY, HORST & VOLCANO)
// ============================================================================
export type Tectonic3DProcess = 'folding' | 'rift_valley' | 'horst_block' | 'vulcanicity';

export const GeoTectonicsVolcano3DLab: React.FC<Lab3DProps> = () => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [processMode, setProcessMode] = useState<Tectonic3DProcess>('rift_valley');
  const [stressIntensity, setStressIntensity] = useState<number>(78); // 0..100%
  const [cutawayOpen, setCutawayOpen] = useState<boolean>(true);
  const [triggerSeismicWave, setTriggerSeismicWave] = useState<number>(0);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);

  const stateRef = useRef({
    processMode,
    stressIntensity,
    cutawayOpen,
    triggerSeismicWave,
  });

  useEffect(() => {
    stateRef.current = {
      processMode,
      stressIntensity,
      cutawayOpen,
      triggerSeismicWave,
    };
  }, [processMode, stressIntensity, cutawayOpen, triggerSeismicWave]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = container.clientWidth || 860;
    const height = container.clientHeight || 520;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#070d19');
    scene.fog = new THREE.FogExp2('#070d19', 0.035);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 4.8, 9.6);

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
    controls.minDistance = 4.5;
    controls.maxDistance = 17;
    controls.target.set(0, 0.6, 0);

    // Studio Lighting
    scene.add(new THREE.HemisphereLight(0xe0f2fe, 0x1e1b4b, 0.72));
    const keyLight = new THREE.DirectionalLight(0xfff1e6, 1.55);
    keyLight.position.set(6, 10, 8);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const magmaLight = new THREE.PointLight(0xff4500, 3.2, 9, 1.8);
    magmaLight.position.set(0, -0.4, 0.5);
    scene.add(magmaLight);

    // Build 5-Layer Deformable 3D Geological Crust Block (Sedimentary & Basement Strata)
    const strataConfigs = [
      { name: 'Topsoil & Savanna Grass', baseThickness: 0.28, color: 0x16a34a, roughness: 0.75 },
      { name: 'Upper Sandstone Stratum', baseThickness: 0.44, color: 0xd97706, roughness: 0.65 },
      { name: 'Limestone & Shale Bed', baseThickness: 0.46, color: 0x94a3b8, roughness: 0.55 },
      { name: 'Red Laterite & Conglomerate', baseThickness: 0.48, color: 0xb45309, roughness: 0.7 },
      { name: 'Metamorphic Basement Rock', baseThickness: 0.62, color: 0x334155, roughness: 0.8 },
    ];

    const segX = 72;
    const segZ = 36;
    const blockW = 7.4;
    const blockD = 4.4;

    interface StratumMeshItem {
      mesh: THREE.Mesh;
      geo: THREE.BoxGeometry;
      origPositions: Float32Array;
      yBottom: number;
      yTop: number;
    }

    const strataMeshes: StratumMeshItem[] = [];
    let currentY = -1.1;

    strataConfigs.forEach((cfg) => {
      const geo = new THREE.BoxGeometry(blockW, cfg.baseThickness, blockD, segX, 2, segZ);
      const pos = geo.attributes.position;
      const orig = new Float32Array(pos.array.length);
      orig.set(pos.array);

      const mat = new THREE.MeshStandardMaterial({
        color: cfg.color,
        roughness: cfg.roughness,
        metalness: 0.08,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = !isSoftwareGl;
      mesh.receiveShadow = true;
      scene.add(mesh);

      strataMeshes.push({
        mesh,
        geo,
        origPositions: orig,
        yBottom: currentY,
        yTop: currentY + cfg.baseThickness,
      });
      currentY += cfg.baseThickness;
    });

    // Rift Valley Lake (Lake Tanganyika / Nyasa style water body sitting inside the Graben)
    const riftLakeGeo = new THREE.BoxGeometry(2.15, 0.28, blockD * 0.96);
    const riftLakeMat = new THREE.MeshPhysicalMaterial({
      color: 0x0284c7,
      roughness: 0.15,
      metalness: 0.1,
      transparent: true,
      opacity: 0.78,
    });
    const riftLakeMesh = new THREE.Mesh(riftLakeGeo, riftLakeMat);
    scene.add(riftLakeMesh);

    // Intrusive & Extrusive Vulcanicity Group (Batholith, Dyke, Sill, Laccolith & Composite Volcano Cone)
    const volcanoGroup = new THREE.Group();
    scene.add(volcanoGroup);

    const magmaMat = new THREE.MeshStandardMaterial({
      color: 0xff3d00,
      emissive: 0xff2200,
      emissiveIntensity: 0.85,
      roughness: 0.25,
    });

    // 1. Deep Batholith Magma Chamber
    const batholith = new THREE.Mesh(new THREE.SphereGeometry(1.15, 24, 16), magmaMat);
    batholith.scale.set(1.5, 0.65, 1.1);
    batholith.position.set(0, -1.05, 0.15);
    volcanoGroup.add(batholith);

    // 2. Central Volcanic Pipe / Vent & Vertical Dyke
    const mainVent = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, 3.2, 20), magmaMat);
    mainVent.position.set(0, 0.45, 0.15);
    volcanoGroup.add(mainVent);

    // 3. Horizontal Sill (concordant sheet intrusion between rock strata)
    const sillMesh = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.11, 1.4), magmaMat);
    sillMesh.position.set(-1.35, -0.08, 0.25);
    volcanoGroup.add(sillMesh);

    // 4. Dome-shaped Laccolith intrusion pushing up strata on the right
    const laccolith = new THREE.Mesh(
      new THREE.SphereGeometry(0.55, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.5),
      magmaMat
    );
    laccolith.scale.set(1.3, 0.6, 1.0);
    laccolith.position.set(1.65, 0.22, 0.25);
    volcanoGroup.add(laccolith);

    const feederDyke = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.2, 12), magmaMat);
    feederDyke.position.set(1.1, -0.35, 0.25);
    feederDyke.rotation.z = -0.55;
    volcanoGroup.add(feederDyke);

    // 5. Composite Volcano Cone (3-quarter cutaway so interior pipe & ash/lava layers show!)
    const coneOuter = new THREE.Mesh(
      new THREE.ConeGeometry(1.75, 1.65, 32, 1, false, 0, Math.PI * 1.55),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.78, side: THREE.DoubleSide })
    );
    coneOuter.rotation.y = Math.PI * 0.22;
    coneOuter.position.set(0, 1.92, 0);
    volcanoGroup.add(coneOuter);

    // Crater Lava Pool at summit
    const craterLava = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.18, 0.18, 20), magmaMat);
    craterLava.position.set(0, 2.68, 0);
    volcanoGroup.add(craterLava);

    // Animated Erupting Lava Bombs / Ash Plume Particles (InstancedMesh)
    const particleCount = 45;
    const particleGeo = new THREE.DodecahedronGeometry(0.075, 0);
    const particleMat = new THREE.MeshStandardMaterial({
      color: 0xff7700,
      emissive: 0xff3300,
      emissiveIntensity: 0.7,
      roughness: 0.4,
    });
    const particleInst = new THREE.InstancedMesh(particleGeo, particleMat, particleCount);
    particleInst.frustumCulled = false;
    volcanoGroup.add(particleInst);
    const dummy = new THREE.Object3D();

    // 3D Force Arrows on left and right sides of block
    const createForceArrow = (colorHex: number) => {
      const g = new THREE.Group();
      const shaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, 0.9, 12),
        new THREE.MeshStandardMaterial({ color: colorHex, emissive: colorHex, emissiveIntensity: 0.3 })
      );
      shaft.rotation.z = Math.PI / 2;
      g.add(shaft);
      const tip = new THREE.Mesh(
        new THREE.ConeGeometry(0.2, 0.38, 12),
        new THREE.MeshStandardMaterial({ color: colorHex, emissive: colorHex, emissiveIntensity: 0.3 })
      );
      tip.rotation.z = -Math.PI / 2;
      tip.position.x = 0.55;
      g.add(tip);
      return g;
    };

    const leftArrow = createForceArrow(0x38bdf8);
    const rightArrow = createForceArrow(0x38bdf8);
    scene.add(leftArrow);
    scene.add(rightArrow);

    // Seismic Wave Ring expanding from earthquake focus
    const seismicRing = new THREE.Mesh(
      new THREE.RingGeometry(0.1, 0.24, 36),
      new THREE.MeshBasicMaterial({
        color: 0xfde047,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0,
      })
    );
    seismicRing.rotation.x = -Math.PI / 2;
    scene.add(seismicRing);

    let dampedStress = stateRef.current.stressIntensity / 100;
    let lastWaveToken = stateRef.current.triggerSeismicWave;
    let waveRadius = 0;
    let waveActive = false;

    const deformStrata = (mode: Tectonic3DProcess, stress: number, cutaway: boolean) => {
      const zScale = cutaway ? 0.85 : 1.0;

      strataMeshes.forEach((item) => {
        const pos = item.geo.attributes.position;
        const orig = item.origPositions;
        const midY = (item.yBottom + item.yTop) * 0.5;

        for (let i = 0; i < pos.count; i++) {
          const ox = orig[i * 3];
          const oy = orig[i * 3 + 1];
          const oz = orig[i * 3 + 2] * zScale;

          let nx = ox;
          let ny = midY + oy;

          if (mode === 'folding') {
            // Compressional horizontal squeezing + sinusoidal anticline & syncline waves
            nx = ox * (1 - stress * 0.16);
            const foldWave = Math.cos(ox * 1.65) * 0.68 * stress;
            ny += foldWave;
          } else if (mode === 'rift_valley') {
            // Normal faults along x = ±(1.15 + y*0.22): central Graben block subsides, outer shoulders tilt slightly up
            const faultBound = 1.15 - (ny - 0.2) * 0.18;
            const absX = Math.abs(ox);
            if (absX < faultBound) {
              // Central Graben block sinks
              ny -= stress * 0.95;
            } else {
              // Escarpment shoulder uplift
              const distOut = Math.max(0, absX - faultBound);
              ny += Math.exp(-distOut * 0.8) * 0.28 * stress;
              nx = ox * (1 + stress * 0.06);
            }
          } else if (mode === 'horst_block') {
            // Central Horst block pushed UP between two parallel faults
            const faultBound = 1.15;
            const absX = Math.abs(ox);
            if (absX < faultBound) {
              ny += stress * 0.98;
            } else {
              ny -= stress * 0.22;
            }
          } else if (mode === 'vulcanicity') {
            // Gentle dome upwarping above the central volcanic batholith & right laccolith
            const centralDome = Math.exp(-(ox * ox * 0.45)) * 0.22 * stress;
            const laccDist = ox - 1.65;
            const laccDome = ny > 0.15 ? Math.exp(-(laccDist * laccDist * 2.2)) * 0.34 * stress : 0;
            ny += centralDome + laccDome;
          }

          pos.setXYZ(i, nx, ny, oz);
        }
        pos.needsUpdate = true;
        item.geo.computeVertexNormals();
      });

      // Toggle Rift Lake visibility
      if (mode === 'rift_valley' && stress > 0.32) {
        riftLakeMesh.visible = true;
        riftLakeMesh.position.set(0, 1.18 - stress * 0.82, 0);
        riftLakeMesh.scale.z = zScale;
      } else {
        riftLakeMesh.visible = false;
      }

      // Toggle Volcano & Intrusive Magma visibility
      volcanoGroup.visible = mode === 'vulcanicity';
      magmaLight.intensity = mode === 'vulcanicity' ? 2.5 + stress * 2 : 0;
      if (mode === 'vulcanicity') {
        coneOuter.scale.setScalar(0.35 + stress * 0.65);
        coneOuter.position.y = 1.2 + (0.35 + stress * 0.65) * 0.72;
        craterLava.position.y = coneOuter.position.y + 0.65 * (0.35 + stress * 0.65);
      }

      // Position Tectonic Force Arrows
      if (mode === 'folding') {
        leftArrow.visible = true;
        rightArrow.visible = true;
        leftArrow.position.set(-4.4 + stress * 0.4, 0.2, 0);
        leftArrow.rotation.y = 0; // Pointing inward ->
        rightArrow.position.set(4.4 - stress * 0.4, 0.2, 0);
        rightArrow.rotation.y = Math.PI; // Pointing inward <-
      } else if (mode === 'rift_valley') {
        leftArrow.visible = true;
        rightArrow.visible = true;
        leftArrow.position.set(-4.1 - stress * 0.3, 0.2, 0);
        leftArrow.rotation.y = Math.PI; // Pointing outward <-
        rightArrow.position.set(4.1 + stress * 0.3, 0.2, 0);
        rightArrow.rotation.y = 0; // Pointing outward ->
      } else {
        leftArrow.visible = false;
        rightArrow.visible = false;
      }
    };

    deformStrata(
      stateRef.current.processMode,
      dampedStress,
      stateRef.current.cutawayOpen
    );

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

      dampedStress = THREE.MathUtils.damp(dampedStress, st.stressIntensity / 100, 6.5, dt);
      deformStrata(st.processMode, dampedStress, st.cutawayOpen);

      // Animate erupting volcanic bombs & ash plumes when vulcanicity is active
      if (st.processMode === 'vulcanicity') {
        const summitY = craterLava.position.y + 0.1;
        for (let i = 0; i < particleCount; i++) {
          const cycle = (elapsed * 0.85 + i * (1 / particleCount)) % 1;
          const angle = i * 2.39996;
          const spread = cycle * (0.35 + (i % 5) * 0.18) * Math.max(0.3, dampedStress);
          const px = Math.cos(angle) * spread;
          const pz = Math.sin(angle) * spread;
          const py = summitY + (cycle * 2.2 - cycle * cycle * 2.1) * Math.max(0.3, dampedStress);
          dummy.position.set(px, py, pz);
          const s = (1 - cycle * 0.65) * 0.9;
          dummy.scale.setScalar(s);
          dummy.rotation.set(elapsed * 2 + i, elapsed + i, 0);
          dummy.updateMatrix();
          particleInst.setMatrixAt(i, dummy.matrix);
        }
        particleInst.instanceMatrix.needsUpdate = true;
      }

      // Seismic P/S/L shockwave ring animation
      if (st.triggerSeismicWave !== lastWaveToken) {
        lastWaveToken = st.triggerSeismicWave;
        waveRadius = 0.15;
        waveActive = true;
      }
      if (waveActive) {
        waveRadius += dt * 4.2;
        seismicRing.position.set(0, 1.25, 0);
        seismicRing.scale.setScalar(1 + waveRadius * 6);
        (seismicRing.material as THREE.MeshBasicMaterial).opacity = Math.max(
          0,
          0.95 - waveRadius * 0.22
        );
        if (waveRadius > 4.2) {
          waveActive = false;
          (seismicRing.material as THREE.MeshBasicMaterial).opacity = 0;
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
      const h = container.clientHeight || 520;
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
      strataMeshes.forEach((m) => {
        m.geo.dispose();
        (m.mesh.material as THREE.Material).dispose();
      });
      renderer.dispose();
    };
  }, []);

  const processDetails: Record<
    Tectonic3DProcess,
    { title: string; forceType: string; tzExamples: string; explanation: string }
  > = {
    folding: {
      title: 'Compressional Folding (Anticlines & Synclines)',
      forceType: 'Compressional Forces (→ ←)',
      tzExamples: 'Cape Ranges (SA), Atlas Mountains (North Africa), Usambara Fold Remnants',
      explanation:
        'Horizontal compressional forces squeeze ductile sedimentary strata into upfolds (Anticlines / mountains) and downfolds (Synclines / valleys).',
    },
    rift_valley: {
      title: 'East African Rift Valley (Graben Subsidence)',
      forceType: 'Tensional Forces (← →) & Normal Faults',
      tzExamples: 'Great East African Rift Valley, Lake Tanganyika, Lake Nyasa, Lake Manyara',
      explanation:
        'Tensional forces pull crust apart along two parallel normal faults; the central block (Graben) sinks to form a steep-sided Rift Valley often filled by deep rift lakes.',
    },
    horst_block: {
      title: 'Block Mountain (Horst Uplift)',
      forceType: 'Faulting & Differential Crustal Uplift',
      tzExamples: 'Pare & Usambara Mountains (Tanzania), Ruwenzori Mountains (Uganda/DRC)',
      explanation:
        'The central crustal block between parallel fault lines is thrust upward (or side blocks sink), leaving a steep-escarpment Block Mountain (Horst).',
    },
    vulcanicity: {
      title: 'Intrusive & Extrusive Vulcanicity (Cutaway Volcano)',
      forceType: 'Magma Upwelling, Intrusions & Crater Eruption',
      tzExamples: 'Mt. Kilimanjaro (Kibo/Mawenzi), Mt. Meru, Ol Doinyo Lengai, Ngorongoro Caldera',
      explanation:
        'Magma rises from the deep Batholith through a central pipe to build an extrusive Composite Volcano, while underground magma cools into discordance Dykes, concordant Sills, and dome Laccoliths.',
    },
  };

  const info = processDetails[processMode];

  return (
    <div className="relative w-full h-[600px] sm:h-[660px] rounded-2xl overflow-hidden border border-slate-800 bg-[#070d19] select-none">
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />

      {/* Top Concept Header */}
      <div className="absolute top-3 left-3 right-3 z-10 flex flex-wrap items-start justify-between gap-2 pointer-events-none">
        <div className="bg-slate-950/90 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white max-w-lg pointer-events-auto">
          <div className="text-[11px] font-bold text-amber-400 tracking-wide">
            {info.forceType} · {info.tzExamples}
          </div>
          <div className="text-sm font-black mt-0.5">{info.title}</div>
          <p className="text-xs text-slate-300 mt-1 leading-relaxed">{info.explanation}</p>
        </div>

        <div className="flex items-center gap-1.5 bg-slate-950/90 border border-slate-800 rounded-xl p-1.5 pointer-events-auto">
          <button
            type="button"
            onClick={() => setTriggerSeismicWave((n) => n + 1)}
            className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold cursor-pointer"
          >
            Trigger Earthquake Wave (P/S/L)
          </button>
          <button
            type="button"
            onClick={() => setCutawayOpen((v) => !v)}
            className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold cursor-pointer"
          >
            {cutawayOpen ? 'Full Block' : '3D Cutaway'}
          </button>
        </div>
      </div>

      {/* Collapsible Unified Bottom Control Dock */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 w-[95%] max-w-3xl pointer-events-auto">
        <div className="flex justify-center mb-1">
          <button
            type="button"
            onClick={() => setDockCollapsed((v) => !v)}
            className="px-3 py-1 rounded-t-xl bg-slate-950/95 border border-b-0 border-slate-800 text-slate-300 hover:text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                <span>Show Tectonic Controls</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                <span>Hide Controls</span>
              </>
            )}
          </button>
        </div>

        {!dockCollapsed && (
          <div className="bg-slate-950/95 border border-slate-800 rounded-2xl p-3.5 sm:p-4 text-white shadow-2xl space-y-3">
            {/* 4 Process Switcher Buttons */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  { id: 'rift_valley', label: '1. Rift Valley (Graben)' },
                  { id: 'folding', label: '2. Folding (Anticline)' },
                  { id: 'horst_block', label: '3. Block Mt (Horst)' },
                  { id: 'vulcanicity', label: '4. 3D Volcano & Dykes' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setProcessMode(tab.id)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                    processMode === tab.id
                      ? 'bg-amber-600 border-amber-500 text-white'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tectonic Stress Slider */}
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <div className="flex-1 min-w-[220px]">
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="text-amber-300">
                    Crustal Force &amp; Deformation Intensity
                  </span>
                  <span className="font-mono">{stressIntensity}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={stressIntensity}
                  onChange={(e) => setStressIntensity(Number(e.target.value))}
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </div>

              <button
                type="button"
                onClick={() => setStressIntensity(0)}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Flatten Strata (0%)</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// LAB 3: 3D EARTH ROTATION, LONGITUDE TIME (E.G.A./W.L.S.), SEASONS & ECLIPSES
// ============================================================================
function createProceduralGlobeTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const ocean = ctx.createLinearGradient(0, 0, 0, h);
  ocean.addColorStop(0, '#0c2d57');
  ocean.addColorStop(0.5, '#0e4d8a');
  ocean.addColorStop(1, '#0c2d57');
  ctx.fillStyle = ocean;
  ctx.fillRect(0, 0, w, h);

  const toXY = (lon: number, lat: number): [number, number] => [
    ((lon + 180) / 360) * w,
    ((90 - lat) / 180) * h,
  ];

  const drawContinent = (pts: [number, number][], fill: string) => {
    ctx.beginPath();
    pts.forEach(([lon, lat], i) => {
      const [x, y] = toXY(lon, lat);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  };

  // Africa (prominent with East Africa & Tanzania highlighted)
  drawContinent(
    [
      [-17, 15],
      [-5, 36],
      [10, 37],
      [32, 31],
      [43, 12],
      [51, 12],
      [40, -11],
      [35, -26],
      [20, -35],
      [12, -17],
      [9, 4],
      [-8, 5],
    ],
    '#2e7d32'
  );
  // Eurasia
  drawContinent(
    [
      [-9, 38],
      [0, 52],
      [30, 70],
      [100, 72],
      [145, 60],
      [135, 35],
      [105, 10],
      [78, 8],
      [60, 25],
      [36, 36],
    ],
    '#388e3c'
  );
  // Americas
  drawContinent(
    [
      [-160, 65],
      [-75, 70],
      [-60, 45],
      [-80, 10],
      [-95, 18],
      [-125, 48],
    ],
    '#2e7d32'
  );
  drawContinent(
    [
      [-80, 10],
      [-35, -6],
      [-55, -38],
      [-72, -52],
      [-76, -15],
    ],
    '#2e7d32'
  );
  // Australia
  drawContinent(
    [
      [114, -22],
      [135, -12],
      [153, -26],
      [145, -38],
      [116, -34],
    ],
    '#ca8a04'
  );

  // 15° Longitude Meridians (15° = 1 hour)
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 1;
  for (let lon = -180; lon <= 180; lon += 15) {
    const [x] = toXY(lon, 0);
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }

  // Prime Meridian (0° Greenwich) in bright Emerald
  const [pmX] = toXY(0, 0);
  ctx.strokeStyle = '#34d399';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(pmX, 0);
  ctx.lineTo(pmX, h);
  ctx.stroke();

  // Equator (0°) in bright Amber
  const [, eqY] = toXY(0, 0);
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, eqY);
  ctx.lineTo(w, eqY);
  ctx.stroke();

  // Tropics of Cancer (+23.5°) & Capricorn (-23.5°)
  [23.5, -23.5].forEach((lat) => {
    const [, ty] = toXY(0, lat);
    ctx.strokeStyle = '#38bdf8';
    ctx.setLineDash([8, 6]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, ty);
    ctx.lineTo(w, ty);
    ctx.stroke();
  });
  ctx.setLineDash([]);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export const GeoEarthSeasons3DLab: React.FC<Lab3DProps> = () => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [gmtHour, setGmtHour] = useState<number>(9.0); // 0..24h at Greenwich 0°
  const [lonA, setLonA] = useState<number>(0); // Greenwich 0°
  const [lonB, setLonB] = useState<number>(45); // East Africa / Dar es Salaam (45°E = +3 hrs)
  const [seasonAngleDeg, setSeasonAngleDeg] = useState<number>(0); // 0=June Solstice, 90=Sept Equinox, 180=Dec Solstice, 270=Mar Equinox
  const [eclipseMode, setEclipseMode] = useState<'none' | 'solar' | 'lunar'>('none');
  const [autoSpin, setAutoSpin] = useState<boolean>(true);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);

  const stateRef = useRef({
    gmtHour,
    lonA,
    lonB,
    seasonAngleDeg,
    eclipseMode,
    autoSpin,
  });

  useEffect(() => {
    stateRef.current = {
      gmtHour,
      lonA,
      lonB,
      seasonAngleDeg,
      eclipseMode,
      autoSpin,
    };
  }, [gmtHour, lonA, lonB, seasonAngleDeg, eclipseMode, autoSpin]);

  // Exact NECTA Longitude & Time Calculation (15° = 1 hour, 1° = 4 minutes, E.G.A. / W.L.S.)
  const timeCalc = useMemo(() => {
    const diffDeg = lonB - lonA;
    const totalMinutesDiff = Math.round(diffDeg * 4);
    const rule =
      diffDeg > 0
        ? 'East Gain Add (E.G.A.)'
        : diffDeg < 0
          ? 'West Lose Subtract (W.L.S.)'
          : 'Same Meridian';

    const formatClock = (baseGmtH: number, lonDeg: number) => {
      let localH = (baseGmtH + lonDeg / 15) % 24;
      if (localH < 0) localH += 24;
      const hh = Math.floor(localH);
      const mm = Math.round((localH - hh) * 60) % 60;
      const ampm = hh >= 12 ? 'PM' : 'AM';
      const h12 = hh % 12 === 0 ? 12 : hh % 12;
      return `${String(h12).padStart(2, '0')}:${String(mm).padStart(2, '0')} ${ampm}`;
    };

    const seasonName =
      seasonAngleDeg < 45 || seasonAngleDeg >= 315
        ? 'June 21 Solstice (Overhead Sun at Tropic of Cancer 23.5°N)'
        : seasonAngleDeg < 135
          ? 'Sept 23 Autumnal Equinox (Overhead Sun at Equator 0°)'
          : seasonAngleDeg < 225
            ? 'Dec 22 Solstice (Overhead Sun at Tropic of Capricorn 23.5°S)'
            : 'March 21 Vernal Equinox (Overhead Sun at Equator 0°)';

    return {
      diffDeg: Math.abs(diffDeg),
      hoursDiff: Math.floor(Math.abs(totalMinutesDiff) / 60),
      minsDiff: Math.abs(totalMinutesDiff) % 60,
      rule,
      timeAtA: formatClock(gmtHour, lonA),
      timeAtB: formatClock(gmtHour, lonB),
      seasonName,
    };
  }, [gmtHour, lonA, lonB, seasonAngleDeg]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = container.clientWidth || 860;
    const height = container.clientHeight || 520;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#030712');

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 120);
    camera.position.set(0, 3.8, 9.2);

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
    controls.minDistance = 4;
    controls.maxDistance = 18;
    controls.target.set(0, 0, 0);

    // Subtle ambient fill so night side of Earth is still readable
    scene.add(new THREE.HemisphereLight(0x38bdf8, 0x090d16, 0.25));

    // Directional Sun Light from Left (-X) casting sharp Day/Night Terminator & Eclipse shadows
    const sunDirLight = new THREE.DirectionalLight(0xfffbeb, 3.1);
    sunDirLight.position.set(-14, 0, 0);
    sunDirLight.castShadow = !isSoftwareGl;
    sunDirLight.shadow.mapSize.set(1024, 1024);
    sunDirLight.shadow.camera.left = -4;
    sunDirLight.shadow.camera.right = 4;
    sunDirLight.shadow.camera.top = 4;
    sunDirLight.shadow.camera.bottom = -4;
    sunDirLight.shadow.bias = -0.0005;
    scene.add(sunDirLight);

    // Visible Glowing 3D Sun Sphere on Left (-X = -6.8)
    const sunGroup = new THREE.Group();
    sunGroup.position.set(-6.8, 0, 0);
    const sunCore = new THREE.Mesh(
      new THREE.SphereGeometry(1.15, 32, 24),
      new THREE.MeshBasicMaterial({ color: 0xfde047 })
    );
    sunGroup.add(sunCore);
    const sunCorona = new THREE.Mesh(
      new THREE.SphereGeometry(1.38, 32, 24),
      new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
      })
    );
    sunGroup.add(sunCorona);
    scene.add(sunGroup);

    // Direct overhead Sun Ray Beam pointing from Sun to Earth's subsolar point
    const sunRayGeo = new THREE.CylinderGeometry(0.035, 0.035, 4.8, 12);
    sunRayGeo.rotateZ(Math.PI / 2);
    const sunRayBeam = new THREE.Mesh(
      sunRayGeo,
      new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.75 })
    );
    sunRayBeam.position.set(-3.4, 0, 0);
    scene.add(sunRayBeam);

    // Tilted 23.5° Earth Axial Group
    const earthTiltPivot = new THREE.Group();
    scene.add(earthTiltPivot);

    // North-South Rotational Axis Rod
    const axisRod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.035, 5.2, 12),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.4 })
    );
    earthTiltPivot.add(axisRod);

    // Spinning Earth Globe Mesh (Radius = 2.0)
    const globeTex = createProceduralGlobeTexture(renderer.capabilities.getMaxAnisotropy());
    const earthGeo = new THREE.SphereGeometry(2.0, 48, 36);
    const earthMat = new THREE.MeshStandardMaterial({
      map: globeTex,
      roughness: 0.65,
      metalness: 0.08,
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    earthMesh.castShadow = !isSoftwareGl;
    earthMesh.receiveShadow = true;
    earthTiltPivot.add(earthMesh);

    // 3D Meridian Arc Rings for Longitude A (Coral Red) & Longitude B (Emerald Green) attached to spinning Earth
    const createMeridianRing = (colorHex: number) => {
      const pts: THREE.Vector3[] = [];
      for (let lat = -90; lat <= 90; lat += 5) {
        const phi = THREE.MathUtils.degToRad(lat);
        const r = 2.03;
        pts.push(new THREE.Vector3(r * Math.cos(phi), r * Math.sin(phi), 0));
      }
      const tubeGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 36, 0.028, 8, false);
      const mat = new THREE.MeshBasicMaterial({ color: colorHex });
      return new THREE.Mesh(tubeGeo, mat);
    };

    const meridianRingA = createMeridianRing(0xf43f5e);
    const meridianRingB = createMeridianRing(0x10b981);
    earthMesh.add(meridianRingA);
    earthMesh.add(meridianRingB);

    // 3D Moon & Umbra Shadow Cone for Solar & Lunar Eclipses
    const moonGroup = new THREE.Group();
    scene.add(moonGroup);

    const moonMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.46, 24, 18),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.85, metalness: 0.05 })
    );
    moonMesh.castShadow = !isSoftwareGl;
    moonMesh.receiveShadow = true;
    moonGroup.add(moonMesh);

    const umbraConeGeo = new THREE.ConeGeometry(0.46, 3.2, 24, 1, true);
    umbraConeGeo.rotateZ(-Math.PI / 2);
    const umbraCone = new THREE.Mesh(
      umbraConeGeo,
      new THREE.MeshBasicMaterial({
        color: 0x020617,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    moonGroup.add(umbraCone);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    const clock = new THREE.Clock();
    let spinHourOffset = 0;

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
      const st = stateRef.current;

      if (st.autoSpin) {
        spinHourOffset = (spinHourOffset + dt * 0.65) % 24;
      } else {
        spinHourOffset = 0;
      }

      // 23.5° Axial Tilt modulated by Season Orbit Angle (June Solstice tilts North Pole toward Sun at -X; Dec Solstice tilts South Pole toward Sun)
      const tiltRad = THREE.MathUtils.degToRad(23.5);
      const seasonRad = THREE.MathUtils.degToRad(st.seasonAngleDeg);
      earthTiltPivot.rotation.set(
        Math.sin(seasonRad) * tiltRad,
        0,
        Math.cos(seasonRad) * tiltRad
      );

      // Rotate Earth west-to-east (+Y counter-clockwise) according to GMT hour
      // At 12:00 Noon GMT, Prime Meridian (0°, at +X in SphereGeometry) faces the Sun (-X -> rotation.y = Math.PI)
      const effectiveHour = (st.gmtHour + spinHourOffset) % 24;
      const hourAngleRad = ((effectiveHour - 12) / 24) * Math.PI * 2 + Math.PI;
      earthMesh.rotation.y = hourAngleRad;

      // Orient Meridian A and Meridian B rings on the globe
      meridianRingA.rotation.y = THREE.MathUtils.degToRad(st.lonA);
      meridianRingB.rotation.y = THREE.MathUtils.degToRad(st.lonB);

      // Position 3D Moon & Umbra shadow cone for Solar Eclipse vs Lunar Eclipse
      if (st.eclipseMode === 'solar') {
        // Moon directly between Sun (-X) and Earth (0)
        moonGroup.visible = true;
        moonMesh.position.set(-3.4, 0, 0);
        umbraCone.position.set(-1.8, 0, 0);
        umbraCone.scale.set(1, 1, 1);
      } else if (st.eclipseMode === 'lunar') {
        // Earth between Sun (-X) and Moon (+X)
        moonGroup.visible = true;
        moonMesh.position.set(3.6, 0, 0);
        umbraCone.position.set(1.8, 0, 0);
        umbraCone.scale.set(1.4, 1.8, 1.8);
      } else {
        moonGroup.visible = false;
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
      const h = container.clientHeight || 520;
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
      globeTex.dispose();
      earthGeo.dispose();
      earthMat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div className="relative w-full h-[600px] sm:h-[660px] rounded-2xl overflow-hidden border border-slate-800 bg-[#030712] select-none">
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />

      {/* Top Longitude & Time + Season Live HUD */}
      <div className="absolute top-3 left-3 right-3 z-10 flex flex-wrap items-start justify-between gap-2 pointer-events-none">
        <div className="bg-slate-950/90 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white max-w-xl pointer-events-auto">
          <div className="text-[11px] font-bold text-amber-400 tracking-wide">
            {timeCalc.seasonName}
          </div>
          <div className="mt-1 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs font-mono tabular-nums">
            <div>
              <span className="text-rose-400 font-bold">Meridian A ({lonA}°):</span>{' '}
              <span className="text-white font-bold">{timeCalc.timeAtA}</span>
            </div>
            <div>
              <span className="text-emerald-400 font-bold">Meridian B ({lonB}°):</span>{' '}
              <span className="text-white font-bold">{timeCalc.timeAtB}</span>
            </div>
            <div>
              <span className="text-cyan-300 font-bold">
                Δ = {timeCalc.diffDeg}° ({timeCalc.hoursDiff}h {timeCalc.minsDiff}m)
              </span>
            </div>
          </div>
          <div className="mt-1 text-[11px] text-slate-300">
            Formula: <strong className="text-white">15° = 1 hr (1° = 4 min)</strong> · Rule:{' '}
            <strong className="text-emerald-300">{timeCalc.rule}</strong>
          </div>
        </div>

        {/* Eclipse & Auto-Rotation Quick Toggles */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-950/90 border border-slate-800 rounded-xl p-1.5 pointer-events-auto">
          {(
            [
              { id: 'none', label: 'Day/Night & Seasons' },
              { id: 'solar', label: '3D Solar Eclipse' },
              { id: 'lunar', label: '3D Lunar Eclipse' },
            ] as const
          ).map((ec) => (
            <button
              key={ec.id}
              type="button"
              onClick={() => setEclipseMode(ec.id)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                eclipseMode === ec.id
                  ? 'bg-amber-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              {ec.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setAutoSpin((v) => !v)}
            className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1 cursor-pointer"
          >
            {autoSpin ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{autoSpin ? 'Pause Spin' : 'Spin Earth'}</span>
          </button>
        </div>
      </div>

      {/* Collapsible Unified Bottom Control Dock */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 w-[95%] max-w-4xl pointer-events-auto">
        <div className="flex justify-center mb-1">
          <button
            type="button"
            onClick={() => setDockCollapsed((v) => !v)}
            className="px-3 py-1 rounded-t-xl bg-slate-950/95 border border-b-0 border-slate-800 text-slate-300 hover:text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                <span>Show Earth, Time &amp; Season Controls</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                <span>Hide Controls</span>
              </>
            )}
          </button>
        </div>

        {!dockCollapsed && (
          <div className="bg-slate-950/95 border border-slate-800 rounded-2xl p-3.5 sm:p-4 text-white shadow-2xl space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {/* 1. Greenwich Mean Time (GMT) Rotation */}
              <div>
                <div className="flex justify-between text-[11px] font-bold mb-1">
                  <span className="text-amber-300">GMT Clock (0° Greenwich)</span>
                  <span className="font-mono">{timeCalc.timeAtA}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={23.75}
                  step={0.25}
                  value={gmtHour}
                  onChange={(e) => {
                    setAutoSpin(false);
                    setGmtHour(Number(e.target.value));
                  }}
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </div>

              {/* 2. Longitude A */}
              <div>
                <div className="flex justify-between text-[11px] font-bold mb-1">
                  <span className="text-rose-400">Longitude A (Red Ring)</span>
                  <span className="font-mono">
                    {Math.abs(lonA)}°{lonA > 0 ? 'E' : lonA < 0 ? 'W' : ''}
                  </span>
                </div>
                <input
                  type="range"
                  min={-150}
                  max={150}
                  step={5}
                  value={lonA}
                  onChange={(e) => setLonA(Number(e.target.value))}
                  className="w-full accent-rose-500 cursor-pointer"
                />
              </div>

              {/* 3. Longitude B */}
              <div>
                <div className="flex justify-between text-[11px] font-bold mb-1">
                  <span className="text-emerald-400">Longitude B (Green Ring)</span>
                  <span className="font-mono">
                    {Math.abs(lonB)}°{lonB > 0 ? 'E' : lonB < 0 ? 'W' : ''}
                  </span>
                </div>
                <input
                  type="range"
                  min={-150}
                  max={150}
                  step={5}
                  value={lonB}
                  onChange={(e) => setLonB(Number(e.target.value))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
              </div>

              {/* 4. 23.5° Axial Tilt Season Selector */}
              <div>
                <div className="flex justify-between text-[11px] font-bold mb-1">
                  <span className="text-cyan-300">Season Orbit Position</span>
                  <span className="font-mono">{seasonAngleDeg}°</span>
                </div>
                <div className="grid grid-cols-4 gap-1">
                  {(
                    [
                      { deg: 0, label: 'Jun 21' },
                      { deg: 90, label: 'Sep 23' },
                      { deg: 180, label: 'Dec 22' },
                      { deg: 270, label: 'Mar 21' },
                    ] as const
                  ).map((s) => (
                    <button
                      key={s.deg}
                      type="button"
                      onClick={() => setSeasonAngleDeg(s.deg)}
                      className={`py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                        seasonAngleDeg === s.deg
                          ? 'bg-cyan-600 text-white'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// LAB 4: 3D RIVER BASIN (WATERFALL, OX-BOW LAKE & DELTA) + OROGRAPHIC RAINFALL
// ============================================================================
export const GeoRiverRainfall3DLab: React.FC<Lab3DProps> = () => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [meanderSin, setMeanderSin] = useState<number>(82); // >70 triggers Ox-Bow Lake neck cut-off!
  const [moistureWind, setMoistureWind] = useState<number>(85); // 0..100% Windward Relief Rain vs Leeward Rain Shadow
  const [focusZone, setFocusZone] = useState<'overview' | 'upper_waterfall' | 'middle_oxbow' | 'lower_delta'>('overview');
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);

  const stateRef = useRef({
    meanderSin,
    moistureWind,
    focusZone,
  });

  useEffect(() => {
    stateRef.current = {
      meanderSin,
      moistureWind,
      focusZone,
    };
  }, [meanderSin, moistureWind, focusZone]);

  const isOxBowCutOff = meanderSin >= 72;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = container.clientWidth || 860;
    const height = container.clientHeight || 520;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#06101e');
    scene.fog = new THREE.FogExp2('#06101e', 0.032);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 5.4, 9.8);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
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
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.minDistance = 4;
    controls.maxDistance = 18;
    controls.target.set(0, 0.8, 0);

    scene.add(new THREE.HemisphereLight(0xbae6fd, 0x0f172a, 0.78));
    const sunLight = new THREE.DirectionalLight(0xfff7ed, 1.6);
    sunLight.position.set(-5, 10, 7);
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.set(1024, 1024);
    scene.add(sunLight);

    // 1. 3D Drainage Basin Terrain Block (X from -4.5 Highland Mountain to +4.5 Ocean Coast)
    const tGeo = new THREE.PlaneGeometry(9.2, 5.4, 92, 54);
    tGeo.rotateX(-Math.PI / 2);
    const tPos = tGeo.attributes.position;
    const tColors = new Float32Array(tPos.count * 3);

    for (let i = 0; i < tPos.count; i++) {
      const x = tPos.getX(i); // -4.6..+4.6
      const z = tPos.getZ(i); // -2.7..+2.7

      // Highland Mountain range on Left (x < -1.6), Middle Floodplain (-1.6..+2.2), Coastal Ocean (+2.2..+4.6)
      let y = 0.2;
      if (x < -1.5) {
        const mPeak = Math.exp(-((x + 3.0) * (x + 3.0) * 0.75)) * 2.55;
        const ridgeVar = Math.cos(z * 1.4) * 0.35 + Math.sin(x * 2.5 + z) * 0.14;
        y = 0.75 + mPeak + ridgeVar;
        // Carve V-shaped youthful gorge around z = 0
        const gorgeCut = Math.exp(-(z * z * 3.5)) * 0.65;
        y -= gorgeCut;
      } else if (x < 2.3) {
        // Gentle floodplain slope
        const t = (x + 1.5) / 3.8;
        y = 0.72 * (1 - t) + 0.14 * t + Math.sin(z * 1.2) * 0.06;
      } else {
        // Sea floor
        y = -0.18;
      }

      tPos.setY(i, y);

      // Color Windward Lush Forest (x < -2.6), Snow Peak, Leeward Semi-Arid Rain Shadow (-2.2..-0.4), Alluvial Floodplain & Sandy Coast
      if (y > 2.65) {
        _color.setHex(0xf8fafc); // Snow cap
      } else if (x < -2.7) {
        _color.setHex(0x15803d); // Lush Windward Slope
      } else if (x >= -2.7 && x < -0.6 && y > 0.7) {
        _color.setHex(0xb45309); // Dry Leeward Rain-Shadow Slope
      } else if (x < 2.15) {
        _color.setHex(0x4d7c0f); // Floodplain Alluvium
      } else {
        _color.setHex(0xfacc15); // Coastal Delta Sand
      }

      tColors[i * 3] = _color.r;
      tColors[i * 3 + 1] = _color.g;
      tColors[i * 3 + 2] = _color.b;
    }
    tGeo.setAttribute('color', new THREE.BufferAttribute(tColors, 3));
    tGeo.computeVertexNormals();

    const terrainMesh = new THREE.Mesh(
      tGeo,
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, metalness: 0.05 })
    );
    terrainMesh.receiveShadow = true;
    terrainMesh.castShadow = !isSoftwareGl;
    scene.add(terrainMesh);

    // Base geological plinth underneath terrain
    const plinth = new THREE.Mesh(
      new THREE.BoxGeometry(9.24, 0.35, 5.44),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 })
    );
    plinth.position.y = -0.22;
    scene.add(plinth);

    // 2. Turquoise Coastal Ocean Water Block on Right (x = +2.2 to +4.6)
    const oceanMesh = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 0.28, 5.38),
      new THREE.MeshPhysicalMaterial({
        color: 0x0284c7,
        roughness: 0.14,
        metalness: 0.1,
        transparent: true,
        opacity: 0.82,
      })
    );
    oceanMesh.position.set(3.4, 0.0, 0);
    scene.add(oceanMesh);

    // 3. Youthful Stage: 3D Waterfall Curtain & Swirling Plunge Pool at x = -1.65
    const waterfallMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.28, 1.35, 16),
      new THREE.MeshStandardMaterial({
        color: 0x7dd3fc,
        emissive: 0x0284c7,
        emissiveIntensity: 0.35,
        roughness: 0.2,
      })
    );
    waterfallMesh.position.set(-1.72, 1.25, 0);
    waterfallMesh.rotation.z = -0.22;
    scene.add(waterfallMesh);

    const plungePool = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.4, 0.08, 24),
      new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.15 })
    );
    plungePool.position.set(-1.45, 0.64, 0);
    scene.add(plungePool);

    // 4. Middle & Lower Stage: Dynamic Meander Loop + Straight Cut-Off Channel + Ox-Bow Lake
    const meanderCurvePts: THREE.Vector3[] = [];
    for (let i = 0; i <= 32; i++) {
      const t = i / 32;
      const rx = -1.4 + t * 3.6;
      const rz = Math.sin(t * Math.PI * 2.2) * 1.15;
      const ry = 0.64 * (1 - t) + 0.16 * t;
      meanderCurvePts.push(new THREE.Vector3(rx, ry, rz));
    }
    const meanderTubeGeo = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(meanderCurvePts),
      48,
      0.16,
      12,
      false
    );
    const riverWaterMat = new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      roughness: 0.18,
      metalness: 0.15,
    });
    const meanderRiverMesh = new THREE.Mesh(meanderTubeGeo, riverWaterMat);
    meanderRiverMesh.scale.y = 0.28;
    scene.add(meanderRiverMesh);

    // Straightened Breakthrough Channel when Ox-Bow Cut-Off occurs
    const straightChannel = new THREE.Mesh(
      new THREE.BoxGeometry(3.6, 0.08, 0.28),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.15 })
    );
    straightChannel.position.set(0.35, 0.42, 0);
    straightChannel.rotation.z = -0.13;
    scene.add(straightChannel);

    // Isolated Crescent Ox-Bow Lake loop left behind on floodplain
    const oxbowTorus = new THREE.Mesh(
      new THREE.TorusGeometry(0.68, 0.14, 12, 28, Math.PI * 1.35),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.2 })
    );
    oxbowTorus.rotation.x = Math.PI / 2;
    oxbowTorus.rotation.z = 0.35;
    oxbowTorus.position.set(0.15, 0.46, -0.58);
    scene.add(oxbowTorus);

    // 5. Bird's Foot / Arcuate River Delta Distributaries entering the Ocean at x = +2.1
    const deltaGroup = new THREE.Group();
    [-0.45, 0, 0.45].forEach((angle) => {
      const branch = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.06, 0.14),
        riverWaterMat
      );
      branch.position.set(2.2, 0.16, angle * 1.1);
      branch.rotation.y = -angle * 0.65;
      deltaGroup.add(branch);
    });
    scene.add(deltaGroup);

    // 6. Volumetric 3D Orographic Rain Cloud Cluster above Windward Mountain Slope
    const cloudGroup = new THREE.Group();
    cloudGroup.position.set(-3.1, 3.55, 0);
    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.9,
      metalness: 0.0,
    });
    [
      [0, 0, 0, 0.55],
      [0.48, -0.08, 0.15, 0.44],
      [-0.45, -0.1, -0.1, 0.42],
      [0.15, 0.22, -0.25, 0.46],
    ].forEach(([cx, cy, cz, cr]) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(cr, 16, 12), cloudMat);
      puff.position.set(cx, cy, cz);
      cloudGroup.add(puff);
    });
    scene.add(cloudGroup);

    // 7. Falling 3D Raindrops on Windward Slope + Flowing River Water Particles (InstancedMesh)
    const rainCount = 60;
    const rainInst = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.016, 0.016, 0.22, 6),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
      rainCount
    );
    rainInst.frustumCulled = false;
    scene.add(rainInst);

    const dummy = new THREE.Object3D();
    let lastFocus = stateRef.current.focusZone;
    let camMoving = false;
    const targetPos = new THREE.Vector3(0, 5.4, 9.8);
    const targetLook = new THREE.Vector3(0, 0.8, 0);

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

      // Camera zone focus transitions
      if (st.focusZone !== lastFocus) {
        lastFocus = st.focusZone;
        camMoving = true;
        if (st.focusZone === 'upper_waterfall') {
          targetPos.set(-2.2, 3.8, 4.8);
          targetLook.set(-2.2, 1.5, 0);
        } else if (st.focusZone === 'middle_oxbow') {
          targetPos.set(0.2, 3.6, 4.6);
          targetLook.set(0.2, 0.5, 0);
        } else if (st.focusZone === 'lower_delta') {
          targetPos.set(2.5, 3.4, 4.6);
          targetLook.set(2.4, 0.2, 0);
        } else {
          targetPos.set(0, 5.4, 9.8);
          targetLook.set(0, 0.8, 0);
        }
      }

      if (camMoving) {
        camera.position.lerp(targetPos, 1 - Math.exp(-6 * dt));
        controls.target.lerp(targetLook, 1 - Math.exp(-6 * dt));
        if (camera.position.distanceTo(targetPos) < 0.05) camMoving = false;
      }

      // Scale meander loop amplitude; if >= 72%, show straight cut-off channel + isolated ox-bow lake!
      const sinRatio = st.meanderSin / 100;
      const cutOff = st.meanderSin >= 72;
      meanderRiverMesh.scale.z = 0.25 + sinRatio * 0.95;
      meanderRiverMesh.visible = !cutOff;
      straightChannel.visible = cutOff;
      oxbowTorus.visible = cutOff;

      // Cloud scale & windward rain animation
      const rainStrength = st.moistureWind / 100;
      cloudGroup.scale.setScalar(0.5 + rainStrength * 0.75);
      cloudGroup.position.y = 3.45 + Math.sin(elapsed * 1.8) * 0.08;
      rainInst.visible = rainStrength > 0.08;

      for (let i = 0; i < rainCount; i++) {
        const active = i < Math.floor(rainCount * rainStrength);
        if (!active) {
          dummy.scale.setScalar(0);
        } else {
          const fall = (elapsed * 1.9 + i * 0.17) % 1;
          const rx = -3.8 + (i % 10) * 0.16;
          const rz = -1.1 + Math.floor(i / 10) * 0.42;
          const ry = 3.3 - fall * 1.85;
          dummy.position.set(rx, ry, rz);
          dummy.scale.setScalar(1);
        }
        dummy.updateMatrix();
        rainInst.setMatrixAt(i, dummy.matrix);
      }
      rainInst.instanceMatrix.needsUpdate = true;

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    frameId = requestAnimationFrame(tick);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 860;
      const h = container.clientHeight || 520;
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
      tGeo.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div className="relative w-full h-[600px] sm:h-[660px] rounded-2xl overflow-hidden border border-slate-800 bg-[#06101e] select-none">
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />

      {/* Top Concept Telemetry & Camera Stage Focus */}
      <div className="absolute top-3 left-3 right-3 z-10 flex flex-wrap items-start justify-between gap-2 pointer-events-none">
        <div className="bg-slate-950/90 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white max-w-lg pointer-events-auto">
          <div className="text-[11px] font-bold text-teal-400 tracking-wide">
            3D DRAINAGE BASIN (UPPER → MIDDLE → LOWER) &amp; OROGRAPHIC RAIN SHADOW
          </div>
          <div className="text-xs text-slate-200 mt-1 leading-relaxed">
            {isOxBowCutOff ? (
              <span className="text-emerald-300 font-bold">
                ✓ Ox-Bow Lake Cut-Off Active: River broke straight through the narrow meander neck, leaving a crescent Ox-Bow Lake!
              </span>
            ) : (
              <span>
                Active Winding Meander: Erosion on concave outer river cliff &amp; deposition on convex inner slip-off slope. Increase sinuosity &ge; 72% to cut off an Ox-Bow Lake.
              </span>
            )}
          </div>
        </div>

        {/* Camera Stage Zoom Buttons */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-950/90 border border-slate-800 rounded-xl p-1.5 pointer-events-auto">
          {(
            [
              { id: 'overview', label: 'Full Basin' },
              { id: 'upper_waterfall', label: '1. Waterfall & Rain' },
              { id: 'middle_oxbow', label: '2. Meander & Ox-Bow' },
              { id: 'lower_delta', label: '3. Coastal Delta' },
            ] as const
          ).map((z) => (
            <button
              key={z.id}
              type="button"
              onClick={() => setFocusZone(z.id)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                focusZone === z.id
                  ? 'bg-teal-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              {z.label}
            </button>
          ))}
        </div>
      </div>

      {/* Collapsible Unified Bottom Control Dock */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 w-[95%] max-w-3xl pointer-events-auto">
        <div className="flex justify-center mb-1">
          <button
            type="button"
            onClick={() => setDockCollapsed((v) => !v)}
            className="px-3 py-1 rounded-t-xl bg-slate-950/95 border border-b-0 border-slate-800 text-slate-300 hover:text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                <span>Show River &amp; Rainfall Controls</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                <span>Hide Controls</span>
              </>
            )}
          </button>
        </div>

        {!dockCollapsed && (
          <div className="bg-slate-950/95 border border-slate-800 rounded-2xl p-3.5 sm:p-4 text-white shadow-2xl">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* 1. Meander Sinuosity & Ox-Bow Cut-off Slider */}
              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="text-cyan-300">
                    Meander Loop Sinuosity &amp; Ox-Bow Cut-Off
                  </span>
                  <span className="font-mono">
                    {meanderSin}% {isOxBowCutOff ? '(Ox-Bow Cut-Off!)' : '(Meandering)'}
                  </span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={100}
                  value={meanderSin}
                  onChange={(e) => setMeanderSin(Number(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>

              {/* 2. Orographic Relief Rainfall & Windward Moisture */}
              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="text-sky-300">
                    Windward Relief Rainfall vs Leeward Rain Shadow
                  </span>
                  <span className="font-mono">{moistureWind}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={moistureWind}
                  onChange={(e) => setMoistureWind(Number(e.target.value))}
                  className="w-full accent-sky-400 cursor-pointer"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
