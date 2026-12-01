import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RotateCcw } from 'lucide-react';

export type MarbleColorKey = 'red' | 'blue' | 'green';

export interface MarbleSpec {
  id: number;
  color: MarbleColorKey;
}

export interface MarbleBox3DSceneProps {
  darkMode: boolean;
  marbles: MarbleSpec[];
  withReplacement: boolean;
  step: 0 | 1 | 2;
  firstIndex: number | null;
  secondIndex: number | null;
  animToken: number;
  onClickBox: () => void;
}

const MARBLE_PALETTE: Record<
  MarbleColorKey,
  { core: string; swirl: string; highlight: string; hex: number }
> = {
  red: { core: '#dc2626', swirl: '#fca5a5', highlight: '#fee2e2', hex: 0xef4444 },
  blue: { core: '#2563eb', swirl: '#93c5fd', highlight: '#dbeafe', hex: 0x3b82f6 },
  green: { core: '#059669', swirl: '#6ee7b7', highlight: '#d1fae5', hex: 0x10b981 },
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

function makeMarbleTexture(colorKey: MarbleColorKey, maxAniso: number): THREE.CanvasTexture {
  const pal = MARBLE_PALETTE[colorKey];
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, pal.core);
  grad.addColorStop(0.5, pal.core);
  grad.addColorStop(1, '#0f172a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Real glass cat's-eye ribbons
  ctx.strokeStyle = pal.swirl;
  ctx.lineWidth = 22;
  ctx.globalAlpha = 0.65;
  ctx.beginPath();
  ctx.moveTo(0, 90);
  ctx.bezierCurveTo(85, 25, 170, 175, 256, 110);
  ctx.stroke();

  ctx.strokeStyle = pal.highlight;
  ctx.lineWidth = 9;
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  ctx.moveTo(0, 155);
  ctx.bezierCurveTo(95, 100, 165, 215, 256, 160);
  ctx.stroke();

  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function makeDeskSurfaceTexture(darkMode: boolean, maxAniso: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 1024, 512);
  if (darkMode) {
    grad.addColorStop(0, '#131d31');
    grad.addColorStop(1, '#0c1322');
  } else {
    grad.addColorStop(0, '#eef2f6');
    grad.addColorStop(1, '#dce3ec');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Subtle lab grid
  ctx.strokeStyle = darkMode ? 'rgba(148,163,184,0.08)' : 'rgba(15,23,42,0.06)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= 1024; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }
  for (let y = 0; y <= 512; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    ctx.stroke();
  }

  // Painted clean zone labels on tabletop
  ctx.font = '800 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = darkMode ? 'rgba(203,213,225,0.55)' : 'rgba(30,41,59,0.55)';
  ctx.fillText('MARBLE BOX', 310, 466);
  ctx.fillText('1st DRAW', 735, 190);
  ctx.fillText('2nd DRAW', 735, 428);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

// Compute packed resting slots inside the open acrylic box (centered around x = -1.65, z = 0)
function boxSlotPosition(idx: number, total: number): THREE.Vector3 {
  const cols = 4;
  const radius = 0.27;
  const spacing = radius * 2.18;
  const perLayer = 12; // 4 x 3 per layer
  const layer = Math.floor(idx / perLayer);
  const inLayer = idx % perLayer;
  const row = Math.floor(inLayer / cols);
  const col = inLayer % cols;

  const rowsUsed = Math.min(3, Math.ceil(Math.min(total, perLayer) / cols));
  const x = -1.65 + (col - 1.5) * spacing + (layer % 2 === 1 ? 0.14 : 0);
  const z = (row - (rowsUsed - 1) / 2) * spacing + (layer % 2 === 1 ? 0.12 : 0);
  const y = 0.14 + radius + layer * (radius * 1.72);
  return new THREE.Vector3(x, y, z);
}

const TRAY_1_POS = new THREE.Vector3(1.85, 0.42, -0.82);
const TRAY_2_POS = new THREE.Vector3(1.85, 0.42, 0.88);

export const MarbleBox3DScene: React.FC<MarbleBox3DSceneProps> = ({
  darkMode,
  marbles,
  withReplacement,
  step,
  firstIndex,
  secondIndex,
  animToken,
  onClickBox,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const clickRef = useRef(onClickBox);
  clickRef.current = onClickBox;

  const propsRef = useRef({
    darkMode,
    marbles,
    withReplacement,
    step,
    firstIndex,
    secondIndex,
    animToken,
  });

  const resetCamRef = useRef<(() => void) | null>(null);
  const syncRef = useRef<((triggerAnim: boolean) => void) | null>(null);

  useEffect(() => {
    const prevToken = propsRef.current.animToken;
    propsRef.current = {
      darkMode,
      marbles,
      withReplacement,
      step,
      firstIndex,
      secondIndex,
      animToken,
    };
    syncRef.current?.(animToken !== prevToken && animToken > 0);
  }, [darkMode, marbles, withReplacement, step, firstIndex, secondIndex, animToken]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = Math.max(300, container.clientWidth);
    const height = Math.max(220, container.clientHeight);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(propsRef.current.darkMode ? '#090f1d' : '#e2e8f0');

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    const defaultCamPos = new THREE.Vector3(0.15, 5.1, 6.2);
    const defaultTarget = new THREE.Vector3(0.05, 0.45, 0.05);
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
    if (!isSoftwareGl) renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    // Lighting Rig
    scene.add(new THREE.HemisphereLight('#f8fafc', '#1e293b', 0.8));
    const key = new THREE.DirectionalLight('#fffbeb', 1.85);
    key.position.set(4.5, 8.5, 5.0);
    if (!isSoftwareGl) {
      key.castShadow = true;
      key.shadow.mapSize.set(1024, 1024);
      key.shadow.camera.left = -5.5;
      key.shadow.camera.right = 5.5;
      key.shadow.camera.top = 4.5;
      key.shadow.camera.bottom = -4.5;
      key.shadow.bias = -0.0008;
    }
    scene.add(key);

    const rim = new THREE.DirectionalLight('#93c5fd', 0.7);
    rim.position.set(-5, 4, -4);
    scene.add(rim);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.target.copy(defaultTarget);
    controls.minDistance = 4.0;
    controls.maxDistance = 12.0;
    controls.maxPolarAngle = Math.PI / 2.25;
    controls.minPolarAngle = 0.25;
    controls.update();

    resetCamRef.current = () => {
      camera.position.copy(defaultCamPos);
      controls.target.copy(defaultTarget);
      controls.update();
    };

    // =========================================================================
    // 1. LAB DESK MAT & PEDESTAL TRAYS
    // =========================================================================
    let deskTex = makeDeskSurfaceTexture(propsRef.current.darkMode, maxAniso);
    const deskMat = new THREE.MeshStandardMaterial({
      map: deskTex,
      roughness: 0.78,
      metalness: 0.04,
    });
    const deskMesh = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.22, 4.4), deskMat);
    deskMesh.position.set(0, -0.11, 0);
    deskMesh.receiveShadow = true;
    scene.add(deskMesh);

    // Composite Walnut & Brass Draw Pedestal Trays (1st Draw & 2nd Draw)
    const woodMat = new THREE.MeshStandardMaterial({
      color: '#5a321d',
      roughness: 0.36,
      metalness: 0.06,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: '#d4a33a',
      metalness: 0.86,
      roughness: 0.22,
    });

    const buildTray = (pos: THREE.Vector3) => {
      const g = new THREE.Group();
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.72, 0.14, 32), woodMat);
      base.position.y = 0.07;
      base.castShadow = true;
      base.receiveShadow = true;
      g.add(base);

      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.045, 12, 36), brassMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.15;
      g.add(ring);

      g.position.set(pos.x, 0, pos.z);
      return g;
    };
    scene.add(buildTray(TRAY_1_POS), buildTray(TRAY_2_POS));

    // =========================================================================
    // 2. COMPOSITE OPEN-TOP ACRYLIC & WOOD MARBLE BOX (Grounded at x = -1.65)
    // =========================================================================
    const boxGroup = new THREE.Group();
    boxGroup.position.set(-1.65, 0, 0);

    const boxW = 2.85;
    const boxD = 2.2;
    const boxH = 1.45;

    // Walnut wooden floor
    const boxBase = new THREE.Mesh(new THREE.BoxGeometry(boxW + 0.12, 0.14, boxD + 0.12), woodMat);
    boxBase.position.y = 0.07;
    boxBase.castShadow = true;
    boxBase.receiveShadow = true;
    boxGroup.add(boxBase);

    // Clear acrylic walls so every marble inside is unmistakably visible
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: '#e0f2fe',
      transparent: true,
      opacity: 0.22,
      roughness: 0.08,
      metalness: 0.05,
      clearcoat: 1.0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const wallT = 0.05;
    const frontWall = new THREE.Mesh(new THREE.BoxGeometry(boxW, boxH, wallT), glassMat);
    frontWall.position.set(0, 0.14 + boxH / 2, boxD / 2);
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(boxW, boxH, wallT), glassMat);
    backWall.position.set(0, 0.14 + boxH / 2, -boxD / 2);
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(wallT, boxH, boxD), glassMat);
    leftWall.position.set(-boxW / 2, 0.14 + boxH / 2, 0);
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(wallT, boxH, boxD), glassMat);
    rightWall.position.set(boxW / 2, 0.14 + boxH / 2, 0);
    boxGroup.add(frontWall, backWall, leftWall, rightWall);

    // Brass vertical corner posts + top rim rails
    const postGeo = new THREE.CylinderGeometry(0.045, 0.045, boxH + 0.06, 12);
    [
      [-boxW / 2, -boxD / 2],
      [boxW / 2, -boxD / 2],
      [-boxW / 2, boxD / 2],
      [boxW / 2, boxD / 2],
    ].forEach(([px, pz]) => {
      const post = new THREE.Mesh(postGeo, brassMat);
      post.position.set(px, 0.14 + boxH / 2, pz);
      boxGroup.add(post);
    });

    const topRailFB = new THREE.BoxGeometry(boxW + 0.08, 0.05, 0.06);
    const topRailLR = new THREE.BoxGeometry(0.06, 0.05, boxD + 0.08);
    const trF = new THREE.Mesh(topRailFB, brassMat);
    trF.position.set(0, 0.14 + boxH, boxD / 2);
    const trB = new THREE.Mesh(topRailFB, brassMat);
    trB.position.set(0, 0.14 + boxH, -boxD / 2);
    const trL = new THREE.Mesh(topRailLR, brassMat);
    trL.position.set(-boxW / 2, 0.14 + boxH, 0);
    const trR = new THREE.Mesh(topRailLR, brassMat);
    trR.position.set(boxW / 2, 0.14 + boxH, 0);
    boxGroup.add(trF, trB, trL, trR);
    scene.add(boxGroup);

    // =========================================================================
    // 3. GLOSSY GLASS MARBLE POOL (up to 16 marbles + 1 ghost marker for With Replacement)
    // =========================================================================
    const marbleGeo = new THREE.SphereGeometry(0.27, 28, 28);
    const marbleTextures: Record<MarbleColorKey, THREE.CanvasTexture> = {
      red: makeMarbleTexture('red', maxAniso),
      blue: makeMarbleTexture('blue', maxAniso),
      green: makeMarbleTexture('green', maxAniso),
    };
    const marbleMats: Record<MarbleColorKey, THREE.MeshPhysicalMaterial> = {
      red: new THREE.MeshPhysicalMaterial({
        map: marbleTextures.red,
        roughness: 0.12,
        metalness: 0.04,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
      }),
      blue: new THREE.MeshPhysicalMaterial({
        map: marbleTextures.blue,
        roughness: 0.12,
        metalness: 0.04,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
      }),
      green: new THREE.MeshPhysicalMaterial({
        map: marbleTextures.green,
        roughness: 0.12,
        metalness: 0.04,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
      }),
    };

    const ghostMats: Record<MarbleColorKey, THREE.MeshPhysicalMaterial> = {
      red: new THREE.MeshPhysicalMaterial({
        color: MARBLE_PALETTE.red.hex,
        transparent: true,
        opacity: 0.36,
        roughness: 0.25,
      }),
      blue: new THREE.MeshPhysicalMaterial({
        color: MARBLE_PALETTE.blue.hex,
        transparent: true,
        opacity: 0.36,
        roughness: 0.25,
      }),
      green: new THREE.MeshPhysicalMaterial({
        color: MARBLE_PALETTE.green.hex,
        transparent: true,
        opacity: 0.36,
        roughness: 0.25,
      }),
    };

    const MAX_MARBLES = 18;
    const marbleMeshes: THREE.Mesh[] = [];
    for (let i = 0; i < MAX_MARBLES; i++) {
      const m = new THREE.Mesh(marbleGeo, marbleMats.red);
      m.castShadow = true;
      m.receiveShadow = true;
      m.visible = false;
      scene.add(m);
      marbleMeshes.push(m);
    }

    // Translucent "Recorded Draw 1" ghost marker shown on Tray 1 AFTER marble returns to box in With Replacement mode
    const ghost1Mesh = new THREE.Mesh(marbleGeo, ghostMats.red);
    ghost1Mesh.position.copy(TRAY_1_POS);
    ghost1Mesh.visible = false;
    scene.add(ghost1Mesh);

    // =========================================================================
    // 4. ANIMATION CONTROLLER
    // =========================================================================
    interface MarbleAnim {
      active: boolean;
      index: number;
      mode: 'to_tray1' | 'to_tray1_and_return' | 'to_tray2';
      elapsed: number;
      duration: number;
      from: THREE.Vector3;
      to: THREE.Vector3;
    }

    const anim: MarbleAnim = {
      active: false,
      index: -1,
      mode: 'to_tray1',
      elapsed: 0,
      duration: 0.9,
      from: new THREE.Vector3(),
      to: new THREE.Vector3(),
    };

    let lastDarkMode = propsRef.current.darkMode;

    const syncScene = (triggerAnim: boolean) => {
      const st = propsRef.current;

      if (st.darkMode !== lastDarkMode) {
        lastDarkMode = st.darkMode;
        scene.background = new THREE.Color(st.darkMode ? '#090f1d' : '#e2e8f0');
        const nextDeskTex = makeDeskSurfaceTexture(st.darkMode, maxAniso);
        deskMat.map = nextDeskTex;
        deskMat.needsUpdate = true;
        deskTex.dispose();
        deskTex = nextDeskTex;
      }

      const count = Math.min(MAX_MARBLES, st.marbles.length);
      for (let i = 0; i < MAX_MARBLES; i++) {
        const mesh = marbleMeshes[i];
        if (i >= count) {
          mesh.visible = false;
          continue;
        }
        const spec = st.marbles[i];
        mesh.visible = true;
        mesh.material = marbleMats[spec.color];
        mesh.position.copy(boxSlotPosition(i, count));
      }

      ghost1Mesh.visible = false;
      anim.active = false;

      if (st.step === 0) {
        return;
      }

      if (st.step === 1 && st.firstIndex !== null && st.firstIndex < count) {
        const slotPos = boxSlotPosition(st.firstIndex, count);
        const spec = st.marbles[st.firstIndex];
        ghost1Mesh.material = ghostMats[spec.color];

        if (triggerAnim) {
          anim.active = true;
          anim.index = st.firstIndex;
          anim.elapsed = 0;
          anim.from.copy(slotPos);
          anim.to.copy(TRAY_1_POS);
          if (st.withReplacement) {
            anim.mode = 'to_tray1_and_return';
            anim.duration = 1.65;
          } else {
            anim.mode = 'to_tray1';
            anim.duration = 0.72;
          }
        } else {
          if (st.withReplacement) {
            // Marble is already back inside box; ghost marker sits on Tray 1
            marbleMeshes[st.firstIndex].position.copy(slotPos);
            ghost1Mesh.visible = true;
          } else {
            marbleMeshes[st.firstIndex].position.copy(TRAY_1_POS);
          }
        }
      } else if (
        st.step === 2 &&
        st.firstIndex !== null &&
        st.secondIndex !== null &&
        st.firstIndex < count &&
        st.secondIndex < count
      ) {
        const spec1 = st.marbles[st.firstIndex];
        ghost1Mesh.material = ghostMats[spec1.color];

        if (st.withReplacement) {
          // Draw 1 was returned to box; keep ghost on Tray 1
          ghost1Mesh.visible = true;
        } else {
          // Draw 1 remains physically on Tray 1
          marbleMeshes[st.firstIndex].position.copy(TRAY_1_POS);
        }

        const slot2Pos = boxSlotPosition(st.secondIndex, count);
        if (triggerAnim) {
          anim.active = true;
          anim.index = st.secondIndex;
          anim.mode = 'to_tray2';
          anim.elapsed = 0;
          anim.duration = 0.78;
          anim.from.copy(slot2Pos);
          anim.to.copy(TRAY_2_POS);
        } else {
          marbleMeshes[st.secondIndex].position.copy(TRAY_2_POS);
        }
      }
    };

    syncRef.current = syncScene;
    syncScene(false);

    // Quick click on 3D scene advances draw
    let downX = 0;
    let downY = 0;
    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };
    const onPointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) < 6) {
        clickRef.current();
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      const w = Math.max(300, container.clientWidth);
      const h = Math.max(220, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
    ro?.observe(container);
    window.addEventListener('resize', onResize);

    let disposed = false;
    let rafId = 0;
    let timerId = 0;
    let lastTime = performance.now();

    const stepAnim = (dt: number) => {
      if (!anim.active || anim.index < 0 || anim.index >= MAX_MARBLES) return;
      anim.elapsed += dt;
      const mesh = marbleMeshes[anim.index];
      const p = Math.min(1, anim.elapsed / anim.duration);

      if (anim.mode === 'to_tray1' || anim.mode === 'to_tray2') {
        const s = p * p * (3 - 2 * p);
        mesh.position.lerpVectors(anim.from, anim.to, s);
        mesh.position.y += Math.sin(s * Math.PI) * 2.15;
        mesh.rotation.x += dt * 4.5;
        mesh.rotation.z += dt * 3.2;
      } else if (anim.mode === 'to_tray1_and_return') {
        // Phase 1 (0..0.42): Lift out of box to Tray 1
        // Phase 2 (0.42..0.62): Pause clearly on Tray 1 so student sees what was drawn
        // Phase 3 (0.62..1.0): Leave translucent ghost record on Tray 1 & arc marble BACK into the box!
        if (p < 0.42) {
          const u = p / 0.42;
          const s = u * u * (3 - 2 * u);
          mesh.position.lerpVectors(anim.from, anim.to, s);
          mesh.position.y += Math.sin(s * Math.PI) * 2.1;
          mesh.rotation.x += dt * 4.5;
        } else if (p < 0.62) {
          mesh.position.copy(anim.to);
        } else {
          ghost1Mesh.visible = true;
          const u = (p - 0.62) / 0.38;
          const s = u * u * (3 - 2 * u);
          mesh.position.lerpVectors(anim.to, anim.from, s);
          mesh.position.y += Math.sin(s * Math.PI) * 2.1;
          mesh.rotation.x -= dt * 4.5;
        }
      }

      if (p >= 1) {
        anim.active = false;
        if (anim.mode === 'to_tray1_and_return') {
          mesh.position.copy(anim.from);
          ghost1Mesh.visible = true;
        } else {
          mesh.position.copy(anim.to);
        }
      }
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      stepAnim(dt);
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

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mm) => mm.dispose());
          else m.material.dispose();
        }
      });
      deskTex.dispose();
      Object.values(marbleTextures).forEach((t) => t.dispose());
      envTarget.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div className="relative w-full h-full">
      <div
        ref={mountRef}
        className="w-full h-full cursor-pointer"
        aria-label="3D Marble Box Probability Simulation"
      />
      <button
        type="button"
        onClick={() => resetCamRef.current?.()}
        title="Reset 3D Camera"
        className={`absolute top-2.5 right-2.5 px-2.5 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors ${
          darkMode
            ? 'bg-[#0f1626] border-white/[0.15] text-slate-200 hover:bg-[#1a2540]'
            : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-50 shadow-xs'
        }`}
      >
        <RotateCcw className="w-3 h-3" />
        <span>Reset View</span>
      </button>
    </div>
  );
};

export default MarbleBox3DScene;
