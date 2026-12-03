import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export type TugCameraPreset = 'stadium' | 'overhead' | 'close';

export interface TugOfWar3DSceneProps {
  /** Current rope position in steps: 0 = center, negative = Blue advantage, positive = Orange advantage */
  ropeSteps: number;
  /** Number of steps required for a team to win (e.g. 5) */
  winSteps: number;
  teamBlueName: string;
  teamOrangeName: string;
  activeTurn: 'blue' | 'orange';
  winnerTeam: 'blue' | 'orange' | null;
  /** Increments on each pull event so we can trigger a physical pull heave animation */
  lastPullEvent: {
    id: number;
    pullingTeam: 'blue' | 'orange';
    type: 'correct' | 'steal';
    superPull?: boolean;
  } | null;
  cameraPreset: TugCameraPreset;
  /** External rotation trigger from UI buttons (+1 right, -1 left) */
  cameraRotateTrigger?: { id: number; deltaAngle: number } | null;
  /** Low-end device fallback mode */
  forceLite2D?: boolean;
  /** Optional streak indicators for PhET-style net force display */
  blueStreak?: number;
  orangeStreak?: number;
}

interface StudentCharacterRig {
  root: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  auraRing: THREE.Mesh;
  baseOffsetX: number;
  baseOffsetZ: number;
  phaseOffset: number;
}

interface DustParticle {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
}

function createTextBannerSprite(
  text: string,
  bgColor: string,
  borderColor: string,
  textColor = '#ffffff'
): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 512, 128);
    ctx.fillStyle = bgColor;
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.roundRect(14, 18, 484, 92, 26);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = textColor;
    ctx.font = '900 34px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text.slice(0, 24), 256, 65);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  const mat = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(3.2, 0.8, 1);
  return sprite;
}

function updateTextBannerSprite(
  sprite: THREE.Sprite,
  text: string,
  bgColor: string,
  borderColor: string,
  textColor = '#ffffff'
) {
  const mat = sprite.material as THREE.SpriteMaterial;
  if (mat.map) {
    mat.map.dispose();
  }
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 512, 128);
    ctx.fillStyle = bgColor;
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.roundRect(14, 18, 484, 92, 26);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = textColor;
    ctx.font = '900 34px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text.slice(0, 24), 256, 65);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  mat.map = texture;
  mat.needsUpdate = true;
}

function createJerseyNumberTexture(numStr: string, jerseyHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = jerseyHex;
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 18, 128, 10);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '900 58px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(numStr, 64, 76);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function buildStudentCharacter(
  team: 'blue' | 'orange',
  index: number,
  baseOffsetX: number,
  baseOffsetZ: number
): StudentCharacterRig {
  const root = new THREE.Group();
  root.position.set(baseOffsetX, 0, baseOffsetZ);

  const isBlue = team === 'blue';
  const jerseyColor = isBlue ? 0x2563eb : 0xea580c;
  const jerseyHex = isBlue ? '#2563eb' : '#ea580c';
  const accentColor = isBlue ? 0x38bdf8 : 0xfdba74;
  const shortsColor = isBlue ? 0x1e3a8a : 0x7c2d12;
  const skinTones = [0x6f4e37, 0x8d5524, 0x4b2e1e, 0xa16638];
  const skinColor = skinTones[(index + (isBlue ? 0 : 1)) % skinTones.length];

  const skinMat = new THREE.MeshStandardMaterial({
    color: skinColor,
    roughness: 0.55,
  });
  const jerseyTex = createJerseyNumberTexture(`${index + 1}`, jerseyHex);
  const jerseyMat = new THREE.MeshStandardMaterial({
    map: jerseyTex,
    roughness: 0.4,
    metalness: 0.08,
  });
  const sleeveMat = new THREE.MeshStandardMaterial({
    color: jerseyColor,
    roughness: 0.45,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    roughness: 0.3,
    emissive: accentColor,
    emissiveIntensity: 0.25,
  });
  const shortsMat = new THREE.MeshStandardMaterial({
    color: shortsColor,
    roughness: 0.65,
  });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.45,
  });
  const soleMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.35,
  });

  // Glow Aura Ring under character (lights up on Super Pull / Active Turn)
  const auraGeo = new THREE.RingGeometry(0.32, 0.46, 24);
  const auraMat = new THREE.MeshBasicMaterial({
    color: accentColor,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.45,
  });
  const auraRing = new THREE.Mesh(auraGeo, auraMat);
  auraRing.rotation.x = -Math.PI / 2;
  auraRing.position.y = 0.025;
  root.add(auraRing);

  // Torso Group (pivots at hips y = 0.62)
  const torso = new THREE.Group();
  torso.position.set(0, 0.62, 0);
  root.add(torso);

  const chestMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.56, 0.28),
    jerseyMat
  );
  chestMesh.position.set(0, 0.28, 0);
  chestMesh.castShadow = true;
  torso.add(chestMesh);

  // Head Group
  const head = new THREE.Group();
  head.position.set(0, 0.64, 0);
  torso.add(head);

  const headMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.21, 18, 16),
    skinMat
  );
  headMesh.position.set(0, 0.16, 0);
  headMesh.castShadow = true;
  head.add(headMesh);

  // Hair / Sports Headband
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.8,
  });
  const hairMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.218, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
    hairMat
  );
  hairMesh.position.set(0, 0.18, 0);
  head.add(hairMesh);

  const headband = new THREE.Mesh(
    new THREE.CylinderGeometry(0.216, 0.216, 0.06, 18),
    accentMat
  );
  headband.position.set(0, 0.23, 0);
  head.add(headband);

  // Eyes (facing toward center X = 0)
  const faceDir = isBlue ? 1 : -1;
  const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });

  [-0.075, 0.075].forEach((zOff) => {
    const eyeWhite = new THREE.Mesh(
      new THREE.SphereGeometry(0.036, 10, 10),
      eyeWhiteMat
    );
    eyeWhite.position.set(faceDir * 0.18, 0.17, zOff);
    head.add(eyeWhite);

    const pupil = new THREE.Mesh(
      new THREE.SphereGeometry(0.019, 8, 8),
      pupilMat
    );
    pupil.position.set(faceDir * 0.205, 0.17, zOff);
    head.add(pupil);
  });

  // Left & Right Arms reaching forward to grip the rope
  const createArm = (zOffset: number) => {
    const armGroup = new THREE.Group();
    armGroup.position.set(0, 0.48, zOffset);

    const upperArm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.068, 0.058, 0.44, 12),
      sleeveMat
    );
    upperArm.rotation.z = isBlue ? -Math.PI / 2.4 : Math.PI / 2.4;
    upperArm.position.set(faceDir * 0.2, -0.06, 0);
    upperArm.castShadow = true;
    armGroup.add(upperArm);

    const hand = new THREE.Mesh(
      new THREE.SphereGeometry(0.078, 12, 12),
      skinMat
    );
    hand.position.set(faceDir * 0.41, -0.11, 0);
    armGroup.add(hand);

    return armGroup;
  };

  const leftArm = createArm(0.19);
  const rightArm = createArm(-0.19);
  torso.add(leftArm);
  torso.add(rightArm);

  // Left & Right Legs planted on the grass
  const createLeg = (zOffset: number) => {
    const legGroup = new THREE.Group();
    legGroup.position.set(0, 0.62, zOffset);

    const thigh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.088, 0.072, 0.34, 12),
      shortsMat
    );
    thigh.position.set(0, -0.17, 0);
    thigh.castShadow = true;
    legGroup.add(thigh);

    const shin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.066, 0.056, 0.28, 12),
      skinMat
    );
    shin.position.set(0, -0.44, 0);
    shin.castShadow = true;
    legGroup.add(shin);

    const shoe = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.11, 0.14),
      shoeMat
    );
    shoe.position.set(faceDir * 0.04, -0.57, 0);
    shoe.castShadow = true;
    legGroup.add(shoe);

    const sole = new THREE.Mesh(
      new THREE.BoxGeometry(0.25, 0.03, 0.15),
      soleMat
    );
    sole.position.set(faceDir * 0.04, -0.615, 0);
    legGroup.add(sole);

    return legGroup;
  };

  const leftLeg = createLeg(0.11);
  const rightLeg = createLeg(-0.11);
  root.add(leftLeg);
  root.add(rightLeg);

  return {
    root,
    torso,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    auraRing,
    baseOffsetX,
    baseOffsetZ,
    phaseOffset: index * 1.15,
  };
}

export const TugOfWar3DScene: React.FC<TugOfWar3DSceneProps> = ({
  ropeSteps,
  winSteps,
  teamBlueName,
  teamOrangeName,
  activeTurn,
  winnerTeam,
  lastPullEvent,
  cameraPreset,
  cameraRotateTrigger,
  forceLite2D = false,
  blueStreak = 0,
  orangeStreak = 0,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  // Live reactive state ref for animation loop
  const stateRef = useRef({
    ropeSteps,
    winSteps,
    teamBlueName,
    teamOrangeName,
    activeTurn,
    winnerTeam,
    cameraPreset,
    pullHeaveTimer: 0,
    pullingTeam: 'blue' as 'blue' | 'orange',
    superPullFlashTimer: 0,
    blueStreak,
    orangeStreak,
  });

  const lastPullIdRef = useRef<number>(0);
  const lastRotateTriggerIdRef = useRef<number>(0);
  const pendingRotateDeltaRef = useRef<number>(0);
  const presetTransitionTimerRef = useRef<number>(0.8);
  const prevPresetRef = useRef<TugCameraPreset>(cameraPreset);
  const spawnDustTriggerRef = useRef<{ team: 'blue' | 'orange'; count: number } | null>(null);

  const blueSpriteRef = useRef<THREE.Sprite | null>(null);
  const orangeSpriteRef = useRef<THREE.Sprite | null>(null);
  const prevNamesRef = useRef({ blue: '', orange: '' });

  useEffect(() => {
    stateRef.current.ropeSteps = ropeSteps;
    stateRef.current.winSteps = Math.max(1, winSteps);
    stateRef.current.teamBlueName = teamBlueName;
    stateRef.current.teamOrangeName = teamOrangeName;
    stateRef.current.activeTurn = activeTurn;
    stateRef.current.winnerTeam = winnerTeam;
    stateRef.current.blueStreak = blueStreak;
    stateRef.current.orangeStreak = orangeStreak;

    if (prevPresetRef.current !== cameraPreset) {
      prevPresetRef.current = cameraPreset;
      presetTransitionTimerRef.current = 0.75;
    }
    stateRef.current.cameraPreset = cameraPreset;

    if (lastPullEvent && lastPullEvent.id !== lastPullIdRef.current) {
      lastPullIdRef.current = lastPullEvent.id;
      stateRef.current.pullHeaveTimer = lastPullEvent.superPull ? 1.35 : 0.95;
      stateRef.current.pullingTeam = lastPullEvent.pullingTeam;
      if (lastPullEvent.superPull) {
        stateRef.current.superPullFlashTimer = 1.4;
      }
      spawnDustTriggerRef.current = {
        team: lastPullEvent.pullingTeam,
        count: lastPullEvent.superPull ? 22 : 12,
      };
    }

    if (
      cameraRotateTrigger &&
      cameraRotateTrigger.id !== lastRotateTriggerIdRef.current
    ) {
      lastRotateTriggerIdRef.current = cameraRotateTrigger.id;
      pendingRotateDeltaRef.current += cameraRotateTrigger.deltaAngle;
    }

    if (
      blueSpriteRef.current &&
      prevNamesRef.current.blue !== teamBlueName
    ) {
      prevNamesRef.current.blue = teamBlueName;
      updateTextBannerSprite(
        blueSpriteRef.current,
        `🔵 ${teamBlueName}`,
        'rgba(30, 58, 138, 0.94)',
        '#38bdf8'
      );
    }
    if (
      orangeSpriteRef.current &&
      prevNamesRef.current.orange !== teamOrangeName
    ) {
      prevNamesRef.current.orange = teamOrangeName;
      updateTextBannerSprite(
        orangeSpriteRef.current,
        `🟠 ${teamOrangeName}`,
        'rgba(124, 45, 18, 0.94)',
        '#fb923c'
      );
    }
  }, [
    ropeSteps,
    winSteps,
    teamBlueName,
    teamOrangeName,
    activeTurn,
    winnerTeam,
    lastPullEvent,
    cameraPreset,
    cameraRotateTrigger,
    blueStreak,
    orangeStreak,
  ]);

  useEffect(() => {
    if (forceLite2D) return;
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 420;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0f172a);
    scene.fog = new THREE.FogExp2(0x0f172a, 0.014);

    // High-standard PMREM Studio/Stadium Environment Lighting
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 140);
    camera.position.set(0, 5.6, 11.8);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = true;
    controls.minDistance = 4.5;
    controls.maxDistance = 24;
    controls.minPolarAngle = 0.15;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.target.set(0, 1.05, 0);

    // Lights
    const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x14532d, 1.0);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfffbeb, 1.65);
    sunLight.position.set(8, 16, 10);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 1024;
    sunLight.shadow.mapSize.height = 1024;
    sunLight.shadow.camera.left = -12;
    sunLight.shadow.camera.right = 12;
    sunLight.shadow.camera.top = 8;
    sunLight.shadow.camera.bottom = -8;
    scene.add(sunLight);

    // Stadium floodlights (Blue Left, Orange Right)
    const blueRimLight = new THREE.PointLight(0x38bdf8, 2.2, 16);
    blueRimLight.position.set(-6, 4.5, -3);
    scene.add(blueRimLight);

    const orangeRimLight = new THREE.PointLight(0xfb923c, 2.2, 16);
    orangeRimLight.position.set(6, 4.5, -3);
    scene.add(orangeRimLight);

    // ==================== STADIUM FIELD & TURF STRIPES ====================
    const fieldGroup = new THREE.Group();
    scene.add(fieldGroup);

    // Running Track Base
    const trackGeo = new THREE.PlaneGeometry(54, 34);
    const trackMat = new THREE.MeshStandardMaterial({
      color: 0x7c2d12,
      roughness: 0.88,
    });
    const trackMesh = new THREE.Mesh(trackGeo, trackMat);
    trackMesh.rotation.x = -Math.PI / 2;
    trackMesh.position.y = -0.03;
    trackMesh.receiveShadow = true;
    fieldGroup.add(trackMesh);

    // Striped Grass Pitch
    const stripeCount = 14;
    const pitchWidth = 28;
    const stripeWidth = pitchWidth / stripeCount;
    for (let i = 0; i < stripeCount; i++) {
      const isEven = i % 2 === 0;
      const stripeGeo = new THREE.PlaneGeometry(stripeWidth, 16);
      const stripeMat = new THREE.MeshStandardMaterial({
        color: isEven ? 0x15803d : 0x16a34a,
        roughness: 0.8,
      });
      const stripe = new THREE.Mesh(stripeGeo, stripeMat);
      stripe.rotation.x = -Math.PI / 2;
      stripe.position.set(
        -pitchWidth / 2 + stripeWidth * (i + 0.5),
        0,
        0
      );
      stripe.receiveShadow = true;
      fieldGroup.add(stripe);
    }

    // ==================== CENTER MUD / WATER HAZARD PIT (X = 0) ====================
    const pitGroup = new THREE.Group();
    pitGroup.position.set(0, 0.008, 0);
    fieldGroup.add(pitGroup);

    // Caution Hazard Curb around Center Pit
    const curbMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 0.05, 5.6),
      new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        roughness: 0.4,
        metalness: 0.2,
      })
    );
    curbMesh.position.y = 0.01;
    pitGroup.add(curbMesh);

    // Glossy Water / Mud Hazard Pool
    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      roughness: 0.12,
      metalness: 0.55,
      emissive: 0x0369a1,
      emissiveIntensity: 0.25,
    });
    const waterPool = new THREE.Mesh(
      new THREE.BoxGeometry(1.52, 0.06, 5.36),
      waterMat
    );
    waterPool.position.y = 0.02;
    pitGroup.add(waterPool);

    // Center White Dividing Line across the pit
    const centerLineMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.12, 12),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    centerLineMesh.rotation.x = -Math.PI / 2;
    centerLineMesh.position.set(0, 0.06, 0);
    fieldGroup.add(centerLineMesh);

    // ==================== LEFT & RIGHT WIN BOUNDARY LINES (X = ±3.8) ====================
    const WIN_LINE_X = 3.8;

    const createWinZoneLine = (xPos: number, hexColor: number) => {
      const group = new THREE.Group();
      group.position.set(xPos, 0.02, 0);

      const lineMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(0.24, 11),
        new THREE.MeshBasicMaterial({ color: hexColor })
      );
      lineMesh.rotation.x = -Math.PI / 2;
      group.add(lineMesh);

      // Glowing Trophy Pylons at front & back of win line
      const postMat = new THREE.MeshStandardMaterial({
        color: hexColor,
        roughness: 0.25,
        metalness: 0.4,
        emissive: hexColor,
        emissiveIntensity: 0.35,
      });
      [-2.8, 2.8].forEach((zPos) => {
        const post = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.14, 1.35, 16),
          postMat
        );
        post.position.set(0, 0.675, zPos);
        post.castShadow = true;
        group.add(post);

        const beacon = new THREE.Mesh(
          new THREE.SphereGeometry(0.17, 16, 16),
          new THREE.MeshStandardMaterial({
            color: 0xfacc15,
            emissive: 0xfacc15,
            emissiveIntensity: 0.6,
            roughness: 0.15,
          })
        );
        beacon.position.set(0, 1.4, zPos);
        group.add(beacon);
      });

      return group;
    };

    fieldGroup.add(createWinZoneLine(-WIN_LINE_X, 0x38bdf8));
    fieldGroup.add(createWinZoneLine(WIN_LINE_X, 0xfb923c));

    // Step Tick Marks along the ground between -WIN_LINE_X and +WIN_LINE_X
    for (let s = -4; s <= 4; s++) {
      if (s === 0) continue;
      const tickX = (s / 5) * WIN_LINE_X;
      const tick = new THREE.Mesh(
        new THREE.PlaneGeometry(0.08, 1.6),
        new THREE.MeshBasicMaterial({
          color: s < 0 ? 0x7dd3fc : 0xfdba74,
          transparent: true,
          opacity: 0.75,
        })
      );
      tick.rotation.x = -Math.PI / 2;
      tick.position.set(tickX, 0.015, 0);
      fieldGroup.add(tick);
    }

    // ==================== STADIUM BLEACHERS, FLOODLIGHTS & CROWD ====================
    const stadiumGroup = new THREE.Group();
    stadiumGroup.position.set(0, 0, -7.2);
    scene.add(stadiumGroup);

    const tierColors = [0x1e293b, 0x334155, 0x475569];
    for (let t = 0; t < 3; t++) {
      const bench = new THREE.Mesh(
        new THREE.BoxGeometry(24, 0.65, 1.25),
        new THREE.MeshStandardMaterial({
          color: tierColors[t],
          roughness: 0.7,
        })
      );
      bench.position.set(0, 0.32 + t * 0.65, -t * 1.2);
      bench.receiveShadow = true;
      stadiumGroup.add(bench);
    }

    // Cheering spectators in bleachers
    const crowdColors = [0x3b82f6, 0xf97316, 0xfacc15, 0x22c55e, 0xec4899, 0x38bdf8];
    const crowdHeads: THREE.Mesh[] = [];
    for (let i = -10; i <= 10; i += 1.25) {
      const tier = Math.abs(Math.round(i)) % 3;
      const cMat = new THREE.MeshStandardMaterial({
        color: crowdColors[Math.abs(Math.round(i * 2)) % crowdColors.length],
        roughness: 0.45,
      });
      const body = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 12, 10),
        cMat
      );
      body.position.set(i, 0.8 + tier * 0.65, -tier * 1.2);
      stadiumGroup.add(body);
      crowdHeads.push(body);
    }

    // ==================== ROPE, GOLDEN FLAG & PHET FORCE VECTOR ARROWS ====================
    const ropeGroup = new THREE.Group();
    scene.add(ropeGroup);

    // Main Thick Braided Rope Cylinder
    const ropeLength = 13.5;
    const ropeGeo = new THREE.CylinderGeometry(0.085, 0.085, ropeLength, 20, 36);
    ropeGeo.rotateZ(Math.PI / 2);
    const ropeMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.65,
      metalness: 0.1,
    });
    const ropeMesh = new THREE.Mesh(ropeGeo, ropeMat);
    ropeMesh.position.set(0, 0.96, 0);
    ropeMesh.castShadow = true;
    ropeGroup.add(ropeMesh);

    // Helical Braided Bands along the rope so movement is hyper-visible
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0x78350f,
      roughness: 0.8,
    });
    for (let rx = -5.8; rx <= 5.8; rx += 0.45) {
      const band = new THREE.Mesh(
        new THREE.TorusGeometry(0.088, 0.018, 8, 16),
        ringMat
      );
      band.rotation.y = Math.PI / 2;
      band.position.set(rx, 0.96, 0);
      ropeGroup.add(band);
    }

    // Center Golden Knot + Red Championship Pennant Flag
    const flagGroup = new THREE.Group();
    flagGroup.position.set(0, 0.96, 0);
    ropeGroup.add(flagGroup);

    const knotMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.2,
      metalness: 0.6,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.35,
    });
    const knotMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.19, 18, 18),
      knotMat
    );
    flagGroup.add(knotMesh);

    const pennantGeo = new THREE.ConeGeometry(0.28, 0.72, 4);
    pennantGeo.rotateX(Math.PI);
    const pennantMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      roughness: 0.35,
      emissive: 0xdc2626,
      emissiveIntensity: 0.25,
    });
    const pennantMesh = new THREE.Mesh(pennantGeo, pennantMat);
    pennantMesh.position.set(0, -0.38, 0);
    flagGroup.add(pennantMesh);

    // PhET-Style 3D Force Vector Arrows above the Center Knot (Blue Left Arrow vs Orange Right Arrow)
    const createForceArrow = (dir: -1 | 1, colorHex: number) => {
      const arrowGroup = new THREE.Group();
      arrowGroup.position.set(dir * 0.35, 0.55, 0);

      const mat = new THREE.MeshStandardMaterial({
        color: colorHex,
        emissive: colorHex,
        emissiveIntensity: 0.45,
        roughness: 0.25,
      });

      const shaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.055, 0.7, 12),
        mat
      );
      shaft.rotation.z = Math.PI / 2;
      shaft.position.set(dir * 0.35, 0, 0);
      arrowGroup.add(shaft);

      const head = new THREE.Mesh(
        new THREE.ConeGeometry(0.14, 0.3, 14),
        mat
      );
      head.rotation.z = dir === -1 ? Math.PI / 2 : -Math.PI / 2;
      head.position.set(dir * 0.78, 0, 0);
      arrowGroup.add(head);

      return arrowGroup;
    };

    const blueForceArrow = createForceArrow(-1, 0x38bdf8);
    const orangeForceArrow = createForceArrow(1, 0xfb923c);
    flagGroup.add(blueForceArrow);
    flagGroup.add(orangeForceArrow);

    // ==================== TEAM BLUE & TEAM ORANGE 3D ATHLETES ====================
    const blueStudents: StudentCharacterRig[] = [];
    const orangeStudents: StudentCharacterRig[] = [];

    const teamOffsets = [
      { dx: 1.55, dz: 0.16 },
      { dx: 2.55, dz: -0.16 },
      { dx: 3.55, dz: 0.14 },
    ];

    teamOffsets.forEach((pos, idx) => {
      const blueChar = buildStudentCharacter('blue', idx, -pos.dx, pos.dz);
      scene.add(blueChar.root);
      blueStudents.push(blueChar);

      const orangeChar = buildStudentCharacter('orange', idx, pos.dx, -pos.dz);
      scene.add(orangeChar.root);
      orangeStudents.push(orangeChar);
    });

    // Floating Team Name Banners
    const blueBanner = createTextBannerSprite(
      `🔵 ${stateRef.current.teamBlueName}`,
      'rgba(30, 58, 138, 0.94)',
      '#38bdf8'
    );
    blueBanner.position.set(-2.6, 2.55, 0);
    scene.add(blueBanner);
    blueSpriteRef.current = blueBanner;
    prevNamesRef.current.blue = stateRef.current.teamBlueName;

    const orangeBanner = createTextBannerSprite(
      `🟠 ${stateRef.current.teamOrangeName}`,
      'rgba(124, 45, 18, 0.94)',
      '#fb923c'
    );
    orangeBanner.position.set(2.6, 2.55, 0);
    scene.add(orangeBanner);
    orangeSpriteRef.current = orangeBanner;
    prevNamesRef.current.orange = stateRef.current.teamOrangeName;

    // ==================== TURF DUST KICK-UP PARTICLE SYSTEM ====================
    const dustParticles: DustParticle[] = [];
    const dustGeo = new THREE.SphereGeometry(0.08, 8, 8);

    const spawnFootDust = (team: 'blue' | 'orange', count: number, worldRopeX: number) => {
      const rigs = team === 'blue' ? blueStudents : orangeStudents;
      const color = team === 'blue' ? 0x7dd3fc : 0xfdba74;
      for (let i = 0; i < count; i++) {
        const rig = rigs[i % rigs.length];
        const pMat = new THREE.MeshBasicMaterial({
          color: i % 2 === 0 ? 0xd6d3d1 : color,
          transparent: true,
          opacity: 0.85,
        });
        const mesh = new THREE.Mesh(dustGeo, pMat);
        mesh.position.set(
          worldRopeX + rig.baseOffsetX + (Math.random() - 0.5) * 0.4,
          0.08 + Math.random() * 0.12,
          rig.baseOffsetZ + (Math.random() - 0.5) * 0.35
        );
        scene.add(mesh);
        const dir = team === 'blue' ? 1 : -1;
        dustParticles.push({
          mesh,
          vx: dir * (0.6 + Math.random() * 1.4),
          vy: 0.9 + Math.random() * 1.4,
          vz: (Math.random() - 0.5) * 1.1,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.35,
        });
      }
    };

    // ==================== VICTORY CONFETTI BURST ====================
    const confettiGroup = new THREE.Group();
    scene.add(confettiGroup);
    const confettiPieces: Array<{
      mesh: THREE.Mesh;
      vy: number;
      vx: number;
      vz: number;
      rotSpeed: number;
    }> = [];
    const confettiGeo = new THREE.PlaneGeometry(0.16, 0.16);
    for (let i = 0; i < 65; i++) {
      const cMat = new THREE.MeshBasicMaterial({
        color: crowdColors[i % crowdColors.length],
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(confettiGeo, cMat);
      mesh.visible = false;
      confettiGroup.add(mesh);
      confettiPieces.push({
        mesh,
        vy: -1.6 - Math.random() * 1.6,
        vx: (Math.random() - 0.5) * 1.8,
        vz: (Math.random() - 0.5) * 1.8,
        rotSpeed: (Math.random() - 0.5) * 8,
      });
    }
    let confettiActive = false;

    // ==================== 60FPS ANIMATION LOOP ====================
    let currentWorldRopeX = 0;
    let ropeVelocityX = 0;
    let rafId = 0;
    const clock = new THREE.Clock();
    const _desiredCamPos = new THREE.Vector3();
    const _desiredTarget = new THREE.Vector3();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const st = stateRef.current;

      // 1. Spring-Damped Rope Physics toward target step X
      const normalizedRatio = Math.max(
        -1,
        Math.min(1, st.ropeSteps / Math.max(1, st.winSteps))
      );
      const targetWorldRopeX = normalizedRatio * WIN_LINE_X;

      const springForce = (targetWorldRopeX - currentWorldRopeX) * 42;
      ropeVelocityX = (ropeVelocityX + springForce * dt) * Math.exp(-9.5 * dt);
      currentWorldRopeX += ropeVelocityX * dt;

      // Spawn dust if triggered by pull event
      if (spawnDustTriggerRef.current) {
        spawnFootDust(
          spawnDustTriggerRef.current.team,
          spawnDustTriggerRef.current.count,
          currentWorldRopeX
        );
        spawnDustTriggerRef.current = null;
      }

      // 2. Pull Heave & Super Pull Flash Timers
      if (st.pullHeaveTimer > 0) {
        st.pullHeaveTimer = Math.max(0, st.pullHeaveTimer - dt);
      }
      if (st.superPullFlashTimer > 0) {
        st.superPullFlashTimer = Math.max(0, st.superPullFlashTimer - dt);
      }
      const heaveIntensity =
        st.pullHeaveTimer > 0
          ? Math.sin(st.pullHeaveTimer * Math.PI * 3.5) * 0.32
          : 0;

      // Rope glow on Super Pull
      if (st.superPullFlashTimer > 0) {
        ropeMat.emissive.setHex(
          st.pullingTeam === 'blue' ? 0x38bdf8 : 0xf97316
        );
        ropeMat.emissiveIntensity =
          0.45 * (st.superPullFlashTimer / 1.4);
      } else {
        ropeMat.emissiveIntensity = 0;
      }

      // 3. Move Rope & Golden Flag
      const ropeStrainBounce =
        Math.sin(elapsed * 9) * 0.015 + Math.abs(heaveIntensity) * 0.05;
      ropeGroup.position.x = currentWorldRopeX;
      ropeGroup.position.y = ropeStrainBounce;
      pennantMesh.rotation.z =
        Math.sin(elapsed * 6) * 0.14 - ropeVelocityX * 0.08;

      // Water Pit ripple shimmer
      waterPool.position.y = 0.02 + Math.sin(elapsed * 4.5) * 0.004;

      // 4. Scale PhET-style Net Force Vector Arrows dynamically
      const blueForceScale =
        0.75 +
        Math.max(0, -normalizedRatio) * 0.65 +
        st.blueStreak * 0.18 +
        (st.pullHeaveTimer > 0 && st.pullingTeam === 'blue' ? 0.45 : 0);
      const orangeForceScale =
        0.75 +
        Math.max(0, normalizedRatio) * 0.65 +
        st.orangeStreak * 0.18 +
        (st.pullHeaveTimer > 0 && st.pullingTeam === 'orange' ? 0.45 : 0);

      blueForceArrow.scale.set(blueForceScale, 1, 1);
      orangeForceArrow.scale.set(orangeForceScale, 1, 1);

      // 5. Animate Team Blue & Team Orange Athletes
      const updateStudentTeam = (
        students: StudentCharacterRig[],
        team: 'blue' | 'orange'
      ) => {
        const isBlue = team === 'blue';
        const isWinner = st.winnerTeam === team;
        const isLoser = st.winnerTeam !== null && st.winnerTeam !== team;
        const isHeaving = st.pullHeaveTimer > 0 && st.pullingTeam === team;
        const streakCount = isBlue ? st.blueStreak : st.orangeStreak;

        students.forEach((rig) => {
          rig.root.position.x = currentWorldRopeX + rig.baseOffsetX;

          // Update aura ring visibility & pulse
          const auraMat = rig.auraRing.material as THREE.MeshBasicMaterial;
          if (streakCount >= 2 || isHeaving || st.activeTurn === team) {
            auraMat.opacity =
              0.35 + Math.sin(elapsed * 8 + rig.phaseOffset) * 0.2;
            const s = 1 + (streakCount >= 2 ? 0.22 : 0);
            rig.auraRing.scale.set(s, s, 1);
          } else {
            auraMat.opacity = 0.12;
            rig.auraRing.scale.set(1, 1, 1);
          }

          if (isWinner) {
            const jump = Math.abs(
              Math.sin(elapsed * 8.5 + rig.phaseOffset)
            ) * 0.45;
            rig.root.position.y = jump;
            rig.torso.rotation.z =
              Math.sin(elapsed * 6 + rig.phaseOffset) * 0.15;
            rig.leftArm.rotation.z = isBlue ? 0.9 : -0.9;
            rig.rightArm.rotation.z = isBlue ? 0.9 : -0.9;
          } else if (isLoser) {
            rig.root.position.y = 0;
            rig.torso.rotation.z = isBlue ? -0.35 : 0.35;
          } else {
            rig.root.position.y =
              Math.abs(Math.sin(elapsed * 5.2 + rig.phaseOffset)) * 0.035;

            const baseLean = isBlue ? 0.3 : -0.3;
            const rhythmicTug =
              Math.sin(elapsed * 5.2 + rig.phaseOffset) * 0.1;
            const extraHeave = isHeaving
              ? isBlue
                ? 0.34
                : -0.34
              : 0;

            rig.torso.rotation.z = baseLean + rhythmicTug + extraHeave;
            rig.leftLeg.rotation.z =
              Math.sin(elapsed * 5.2 + rig.phaseOffset) * 0.15;
            rig.rightLeg.rotation.z =
              -Math.sin(elapsed * 5.2 + rig.phaseOffset) * 0.15;
          }
        });
      };

      updateStudentTeam(blueStudents, 'blue');
      updateStudentTeam(orangeStudents, 'orange');

      // Keep Team Name Banners centered above their squads
      blueBanner.position.x = currentWorldRopeX - 2.55;
      orangeBanner.position.x = currentWorldRopeX + 2.55;

      // 6. Update Turf Dust Kick-Up Particles
      for (let i = dustParticles.length - 1; i >= 0; i--) {
        const p = dustParticles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          scene.remove(p.mesh);
          (p.mesh.material as THREE.Material).dispose();
          dustParticles.splice(i, 1);
          continue;
        }
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += p.vz * dt;
        p.vy -= 3.2 * dt;
        const progress = p.life / p.maxLife;
        const scale = 1 + progress * 1.4;
        p.mesh.scale.set(scale, scale, scale);
        (p.mesh.material as THREE.MeshBasicMaterial).opacity =
          (1 - progress) * 0.8;
      }

      // 7. Crowd bounce in bleachers
      crowdHeads.forEach((h, idx) => {
        const tier = idx % 3;
        const speed = st.winnerTeam ? 9 : 4.2;
        const amp = st.winnerTeam ? 0.18 : 0.06;
        h.position.y =
          0.8 +
          tier * 0.65 +
          Math.abs(Math.sin(elapsed * speed + idx)) * amp;
      });

      // 8. Victory Confetti Shower
      if (st.winnerTeam && !confettiActive) {
        confettiActive = true;
        const winX =
          st.winnerTeam === 'blue' ? -WIN_LINE_X : WIN_LINE_X;
        confettiPieces.forEach((p) => {
          p.mesh.visible = true;
          p.mesh.position.set(
            winX + (Math.random() - 0.5) * 4.5,
            3.5 + Math.random() * 2.5,
            (Math.random() - 0.5) * 3.2
          );
        });
      } else if (!st.winnerTeam && confettiActive) {
        confettiActive = false;
        confettiPieces.forEach((p) => {
          p.mesh.visible = false;
        });
      }

      if (confettiActive) {
        const winX =
          st.winnerTeam === 'blue' ? -WIN_LINE_X : WIN_LINE_X;
        confettiPieces.forEach((p) => {
          p.mesh.position.y += p.vy * dt;
          p.mesh.position.x += p.vx * dt;
          p.mesh.position.z += p.vz * dt;
          p.mesh.rotation.x += p.rotSpeed * dt;
          p.mesh.rotation.y += p.rotSpeed * dt;
          if (p.mesh.position.y < 0.1) {
            p.mesh.position.y = 4.2 + Math.random() * 1.5;
            p.mesh.position.x = winX + (Math.random() - 0.5) * 4.5;
          }
        });
      }

      // 9. Camera Controls & Smooth Preset Transitions
      if (Math.abs(pendingRotateDeltaRef.current) > 0.001) {
        const stepAngle =
          pendingRotateDeltaRef.current * Math.min(1, dt * 12);
        pendingRotateDeltaRef.current -= stepAngle;
        const offset = camera.position.clone().sub(controls.target);
        offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), stepAngle);
        camera.position.copy(controls.target).add(offset);
      }

      if (presetTransitionTimerRef.current > 0) {
        presetTransitionTimerRef.current = Math.max(
          0,
          presetTransitionTimerRef.current - dt
        );
        if (st.cameraPreset === 'overhead') {
          _desiredCamPos.set(currentWorldRopeX * 0.4, 13.5, 4.0);
          _desiredTarget.set(currentWorldRopeX * 0.4, 0.5, 0);
        } else if (st.cameraPreset === 'close') {
          const focusX =
            st.activeTurn === 'blue'
              ? currentWorldRopeX - 2.1
              : currentWorldRopeX + 2.1;
          _desiredCamPos.set(focusX, 3.3, 6.8);
          _desiredTarget.set(currentWorldRopeX, 1.0, 0);
        } else {
          _desiredCamPos.set(0, 5.6, 11.8);
          _desiredTarget.set(0, 1.05, 0);
        }
        camera.position.lerp(_desiredCamPos, Math.min(1, dt * 6));
        controls.target.lerp(_desiredTarget, Math.min(1, dt * 6));
      }

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 420;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(() => {
      handleResize();
    });
    resizeObserver.observe(container);
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener(
        'webglcontextlost',
        handleContextLost
      );
      controls.dispose();
      renderer.dispose();
    };
  }, [forceLite2D]);

  // Lightweight 2D SVG Fallback for devices without WebGL or when Lite 2D Mode is active
  if (webglFailed || forceLite2D) {
    const pct = Math.max(-1, Math.min(1, ropeSteps / Math.max(1, winSteps)));
    const centerFlagX = 400 + pct * 230;

    return (
      <div className="w-full h-full bg-gradient-to-b from-slate-900 via-sky-900 to-emerald-700 flex flex-col justify-between p-3 select-none overflow-hidden relative">
        <svg viewBox="0 0 800 300" className="w-full h-full rounded-2xl shadow-inner">
          <rect x="0" y="0" width="800" height="165" fill="#0f172a" />
          <rect x="0" y="165" width="800" height="135" fill="#15803d" />
          {/* Center Water Pit */}
          <rect x="372" y="168" width="56" height="128" rx="8" fill="#0284c7" stroke="#facc15" strokeWidth="4" />
          {/* Win Lines & Center Line */}
          <line x1="170" y1="165" x2="140" y2="300" stroke="#38bdf8" strokeWidth="6" strokeDasharray="8 6" />
          <line x1="400" y1="165" x2="400" y2="300" stroke="#ffffff" strokeWidth="3" strokeDasharray="6 6" />
          <line x1="630" y1="165" x2="660" y2="300" stroke="#fb923c" strokeWidth="6" strokeDasharray="8 6" />

          {/* Team Blue Pullers */}
          {[0, 1, 2].map((i) => {
            const x = centerFlagX - 95 - i * 52;
            return (
              <g key={`b-${i}`} transform={`translate(${x}, 140)`}>
                <circle cx="0" cy="0" r="14" fill="#6f4e37" />
                <rect x="-12" y="14" width="24" height="36" rx="6" fill="#2563eb" />
                <text x="0" y="37" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="900">
                  {i + 1}
                </text>
                <line x1="-8" y1="50" x2="-14" y2="76" stroke="#0f172a" strokeWidth="7" strokeLinecap="round" />
                <line x1="8" y1="50" x2="14" y2="76" stroke="#0f172a" strokeWidth="7" strokeLinecap="round" />
              </g>
            );
          })}

          {/* Team Orange Pullers */}
          {[0, 1, 2].map((i) => {
            const x = centerFlagX + 95 + i * 52;
            return (
              <g key={`o-${i}`} transform={`translate(${x}, 140)`}>
                <circle cx="0" cy="0" r="14" fill="#8d5524" />
                <rect x="-12" y="14" width="24" height="36" rx="6" fill="#ea580c" />
                <text x="0" y="37" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="900">
                  {i + 1}
                </text>
                <line x1="-8" y1="50" x2="-14" y2="76" stroke="#0f172a" strokeWidth="7" strokeLinecap="round" />
                <line x1="8" y1="50" x2="14" y2="76" stroke="#0f172a" strokeWidth="7" strokeLinecap="round" />
              </g>
            );
          })}

          {/* Braided Rope */}
          <line
            x1={centerFlagX - 245}
            y1="164"
            x2={centerFlagX + 245}
            y2="164"
            stroke="#d97706"
            strokeWidth="10"
            strokeLinecap="round"
          />

          {/* Center Flag Marker */}
          <polygon
            points={`${centerFlagX - 14},164 ${centerFlagX + 14},164 ${centerFlagX},204`}
            fill="#ef4444"
            stroke="#facc15"
            strokeWidth="3"
          />
          <circle cx={centerFlagX} cy="164" r="8" fill="#facc15" />

          <text x="155" y="152" textAnchor="middle" fill="#38bdf8" fontSize="13" fontWeight="900">
            {teamBlueName} WIN
          </text>
          <text x="645" y="152" textAnchor="middle" fill="#fb923c" fontSize="13" fontWeight="900">
            {teamOrangeName} WIN
          </text>
        </svg>
      </div>
    );
  }

  return <div ref={mountRef} className="w-full h-full relative overflow-hidden select-none" />;
};
