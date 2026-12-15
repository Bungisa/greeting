import * as THREE from 'three';

export type InteractiveTool = 'select' | 'face' | 'draw_line';

export type SolidFigureIdLike =
  | 'cube'
  | 'cuboid'
  | 'triangular_prism'
  | 'pentagonal_prism'
  | 'hexagonal_prism'
  | 'tetrahedron'
  | 'triangular_pyramid'
  | 'square_pyramid'
  | 'pentagonal_pyramid'
  | 'hexagonal_pyramid'
  | 'cylinder'
  | 'cone'
  | 'sphere'
  | 'hemisphere';

export interface SolidDimsLike {
  a: number;
  w: number;
  h: number;
  r: number;
}

export interface VertexSpec {
  id: string;
  label: string;
  position: THREE.Vector3;
  isCenter?: boolean;
}

export interface EdgeSpec {
  id: string;
  label: string;
  aIdx: number;
  bIdx: number;
  a: THREE.Vector3;
  b: THREE.Vector3;
  length: number;
}

export interface DrawnLineRecord {
  id: string;
  label: string;
  startLabel: string;
  endLabel: string;
  length: number;
  color: string;
  passesThroughSolid: boolean;
}

export interface CustomPlaneRecord {
  id: string;
  label: string;
  vertexLabels: string[];
  area: number;
}

const VERTEX_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function vertexLetter(idx: number): string {
  if (idx < VERTEX_LETTERS.length) return VERTEX_LETTERS[idx];
  return `V${idx + 1}`;
}

/**
 * Generates exact 3D vertices, base center O, and edges matching buildSolidRig()
 * in its closed 3D state (unfoldPct = 0).
 */
export function buildSolidTopology(
  figureId: SolidFigureIdLike,
  dims: SolidDimsLike
): { vertices: VertexSpec[]; edges: EdgeSpec[] } {
  const rawVerts: Array<{ label: string; pos: [number, number, number]; isCenter?: boolean }> = [];
  const rawEdges: Array<[number, number]> = [];
  const y0 = 0.014;

  if (figureId === 'cube' || figureId === 'cuboid') {
    const L = dims.a;
    const W = figureId === 'cube' ? dims.a : dims.w;
    const H = figureId === 'cube' ? dims.a : dims.h;
    const hx = L / 2;
    const hz = W / 2;

    rawVerts.push(
      { label: 'A', pos: [-hx, y0, hz] },
      { label: 'B', pos: [hx, y0, hz] },
      { label: 'C', pos: [hx, y0, -hz] },
      { label: 'D', pos: [-hx, y0, -hz] },
      { label: 'E', pos: [-hx, H + y0, hz] },
      { label: 'F', pos: [hx, H + y0, hz] },
      { label: 'G', pos: [hx, H + y0, -hz] },
      { label: 'H', pos: [-hx, H + y0, -hz] },
      { label: 'O', pos: [0, y0, 0], isCenter: true }
    );
    rawEdges.push(
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7]
    );
  } else if (figureId === 'square_pyramid') {
    const b = dims.a;
    const h = dims.h;
    const hb = b / 2;
    rawVerts.push(
      { label: 'A', pos: [-hb, y0, hb] },
      { label: 'B', pos: [hb, y0, hb] },
      { label: 'C', pos: [hb, y0, -hb] },
      { label: 'D', pos: [-hb, y0, -hb] },
      { label: 'V', pos: [0, h + y0, 0] },
      { label: 'O', pos: [0, y0, 0], isCenter: true }
    );
    rawEdges.push(
      [0, 1], [1, 2], [2, 3], [3, 0],
      [0, 4], [1, 4], [2, 4], [3, 4]
    );
  } else if (figureId === 'triangular_prism') {
    const b = dims.a;
    const L = dims.h;
    const triH = (Math.sqrt(3) / 2) * b;
    const hb = b / 2;
    const hL = L / 2;
    rawVerts.push(
      { label: 'A', pos: [-hb, y0, hL] },
      { label: 'B', pos: [hb, y0, hL] },
      { label: 'C', pos: [0, triH + y0, hL] },
      { label: 'D', pos: [-hb, y0, -hL] },
      { label: 'E', pos: [hb, y0, -hL] },
      { label: 'F', pos: [0, triH + y0, -hL] },
      { label: 'O', pos: [0, y0, 0], isCenter: true }
    );
    rawEdges.push(
      [0, 1], [1, 2], [2, 0],
      [3, 4], [4, 5], [5, 3],
      [0, 3], [1, 4], [2, 5]
    );
  } else if (figureId === 'tetrahedron') {
    const a = dims.a;
    const rIn = a / (2 * Math.sqrt(3));
    const rOut = a / Math.sqrt(3);
    const tetH = a * Math.sqrt(2 / 3);
    rawVerts.push(
      { label: 'A', pos: [-a / 2, y0, rIn] },
      { label: 'B', pos: [a / 2, y0, rIn] },
      { label: 'C', pos: [0, y0, -rOut] },
      { label: 'V', pos: [0, tetH + y0, 0] },
      { label: 'O', pos: [0, y0, 0], isCenter: true }
    );
    rawEdges.push([0, 1], [1, 2], [2, 0], [0, 3], [1, 3], [2, 3]);
  } else if (
    figureId === 'triangular_pyramid' ||
    figureId === 'pentagonal_pyramid' ||
    figureId === 'hexagonal_pyramid'
  ) {
    const N = figureId === 'triangular_pyramid' ? 3 : figureId === 'pentagonal_pyramid' ? 5 : 6;
    const b = dims.a;
    const h = dims.h;
    const rIn = b / (2 * Math.tan(Math.PI / N));
    for (let k = 0; k < N; k++) {
      const ang = (k * 2 * Math.PI) / N;
      const c = Math.cos(ang);
      const sn = Math.sin(ang);
      const lx = b / 2;
      const lz = rIn;
      rawVerts.push({
        label: vertexLetter(k),
        pos: [lx * c + lz * sn, y0, -lx * sn + lz * c],
      });
    }
    rawVerts.push({ label: 'V', pos: [0, h + y0, 0] });
    rawVerts.push({ label: 'O', pos: [0, y0, 0], isCenter: true });
    for (let k = 0; k < N; k++) {
      rawEdges.push([k, (k + 1) % N]);
      rawEdges.push([k, N]);
    }
  } else if (figureId === 'pentagonal_prism' || figureId === 'hexagonal_prism') {
    const N = figureId === 'pentagonal_prism' ? 5 : 6;
    const b = dims.a;
    const H = dims.h;
    const rIn = b / (2 * Math.tan(Math.PI / N));
    for (let k = 0; k < N; k++) {
      const ang = (k * 2 * Math.PI) / N;
      const c = Math.cos(ang);
      const sn = Math.sin(ang);
      const lx = b / 2;
      const lz = rIn;
      rawVerts.push({
        label: vertexLetter(k),
        pos: [lx * c + lz * sn, y0, -lx * sn + lz * c],
      });
    }
    for (let k = 0; k < N; k++) {
      const basePos = rawVerts[k].pos;
      rawVerts.push({
        label: vertexLetter(N + k),
        pos: [basePos[0], H + y0, basePos[2]],
      });
    }
    rawVerts.push({ label: 'O', pos: [0, y0, 0], isCenter: true });
    for (let k = 0; k < N; k++) {
      rawEdges.push([k, (k + 1) % N]);
      rawEdges.push([N + k, N + ((k + 1) % N)]);
      rawEdges.push([k, N + k]);
    }
  } else if (figureId === 'cylinder') {
    const r = dims.r;
    const h = dims.h;
    rawVerts.push(
      { label: 'O', pos: [0, y0, 0], isCenter: true },
      { label: 'O′', pos: [0, h + y0, 0], isCenter: true },
      { label: 'A', pos: [r, y0, 0] },
      { label: 'B', pos: [-r, y0, 0] },
      { label: 'C', pos: [r, h + y0, 0] },
      { label: 'D', pos: [-r, h + y0, 0] }
    );
    rawEdges.push([0, 1], [0, 2], [1, 4], [2, 4], [3, 5]);
  } else if (figureId === 'cone') {
    const r = dims.r;
    const h = dims.h;
    rawVerts.push(
      { label: 'O', pos: [0, y0, 0], isCenter: true },
      { label: 'V', pos: [0, h + y0, 0] },
      { label: 'A', pos: [r, y0, 0] },
      { label: 'B', pos: [-r, y0, 0] },
      { label: 'C', pos: [0, y0, r] }
    );
    rawEdges.push([0, 1], [0, 2], [1, 2], [1, 3], [1, 4]);
  } else if (figureId === 'sphere') {
    const r = dims.r;
    rawVerts.push(
      { label: 'O', pos: [0, r + y0, 0], isCenter: true },
      { label: 'N', pos: [0, 2 * r + y0, 0] },
      { label: 'S', pos: [0, y0, 0] },
      { label: 'E', pos: [r, r + y0, 0] },
      { label: 'W', pos: [-r, r + y0, 0] }
    );
    rawEdges.push([0, 1], [0, 2], [0, 3], [0, 4]);
  } else {
    // hemisphere
    const r = dims.r;
    rawVerts.push(
      { label: 'O', pos: [0, y0, 0], isCenter: true },
      { label: 'P', pos: [0, r + y0, 0] },
      { label: 'A', pos: [r, y0, 0] },
      { label: 'B', pos: [-r, y0, 0] },
      { label: 'C', pos: [0, y0, r] }
    );
    rawEdges.push([0, 1], [0, 2], [0, 3], [0, 4]);
  }

  const vertices: VertexSpec[] = rawVerts.map((v, idx) => ({
    id: `v_${idx}`,
    label: v.label,
    position: new THREE.Vector3(v.pos[0], v.pos[1], v.pos[2]),
    isCenter: v.isCenter,
  }));

  const edges: EdgeSpec[] = rawEdges.map(([aIdx, bIdx]) => {
    const va = vertices[aIdx];
    const vb = vertices[bIdx];
    return {
      id: `e_${aIdx}_${bIdx}`,
      label: `${va.label}${vb.label}`,
      aIdx,
      bIdx,
      a: va.position.clone(),
      b: vb.position.clone(),
      length: va.position.distanceTo(vb.position),
    };
  });

  return { vertices, edges };
}

/**
 * Creates a crisp, compact floating billboard label sprite for vertices and lengths.
 */
export function createLabelSprite(
  text: string,
  options: {
    bg?: string;
    border?: string;
    textColor?: string;
    scaleW?: number;
    scaleH?: number;
  } = {}
): { sprite: THREE.Sprite; texture: THREE.CanvasTexture; material: THREE.SpriteMaterial } {
  const {
    bg = 'rgba(15, 23, 42, 0.88)',
    border = '#38bdf8',
    textColor = '#f8fafc',
    scaleW = 0.34,
    scaleH = 0.26,
  } = options;

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const pad = 18;
  const w = canvas.width - pad * 2;
  const h = canvas.height - pad * 2;
  const r = 42;

  ctx.beginPath();
  ctx.moveTo(pad + r, pad);
  ctx.lineTo(pad + w - r, pad);
  ctx.quadraticCurveTo(pad + w, pad, pad + w, pad + r);
  ctx.lineTo(pad + w, pad + h - r);
  ctx.quadraticCurveTo(pad + w, pad + h, pad + w - r, pad + h);
  ctx.lineTo(pad + r, pad + h);
  ctx.quadraticCurveTo(pad, pad + h, pad, pad + h - r);
  ctx.lineTo(pad, pad + r);
  ctx.quadraticCurveTo(pad, pad, pad + r, pad);
  ctx.closePath();

  ctx.fillStyle = bg;
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = border;
  ctx.stroke();

  const fontSize = text.length <= 2 ? 94 : text.length <= 5 ? 68 : 50;
  ctx.font = `900 ${fontSize}px Inter, system-ui, -apple-system, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = textColor;
  ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 4);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;

  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(scaleW, scaleH, 1);
  sprite.renderOrder = 25;

  return { sprite, texture, material };
}

export function positionCylinderBetween(
  mesh: THREE.Mesh,
  a: THREE.Vector3,
  b: THREE.Vector3,
  radius: number
): boolean {
  const diff = new THREE.Vector3().subVectors(b, a);
  const len = diff.length();
  if (len < 1e-4) {
    mesh.visible = false;
    return false;
  }
  mesh.visible = true;
  mesh.position.copy(a).addScaledVector(diff, 0.5);
  mesh.scale.set(radius, len, radius);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), diff.normalize());
  return true;
}

export function computeCoplanarPolygon(
  points: THREE.Vector3[],
  labels: string[],
  tolerance = 0.08
): {
  orderedPoints: THREE.Vector3[];
  orderedLabels: string[];
  normal: THREE.Vector3;
  area: number;
} | null {
  if (points.length < 3) return null;

  let normal: THREE.Vector3 | null = null;
  const p0 = points[0];
  for (let i = 1; i < points.length && !normal; i++) {
    const v1 = new THREE.Vector3().subVectors(points[i], p0);
    if (v1.lengthSq() < 1e-6) continue;
    for (let j = i + 1; j < points.length; j++) {
      const v2 = new THREE.Vector3().subVectors(points[j], p0);
      const cross = new THREE.Vector3().crossVectors(v1, v2);
      if (cross.length() > 1e-4) {
        normal = cross.normalize();
        break;
      }
    }
  }
  if (!normal) return null;

  for (let i = 0; i < points.length; i++) {
    const dist = Math.abs(new THREE.Vector3().subVectors(points[i], p0).dot(normal));
    if (dist > tolerance) return null;
  }

  const centroid = new THREE.Vector3();
  points.forEach((p) => centroid.add(p));
  centroid.divideScalar(points.length);

  const uAxis = new THREE.Vector3().subVectors(points[0], centroid);
  if (uAxis.lengthSq() < 1e-6) uAxis.set(1, 0, 0);
  uAxis.addScaledVector(normal, -uAxis.dot(normal)).normalize();
  const vAxis = new THREE.Vector3().crossVectors(normal, uAxis).normalize();

  const indexed = points.map((pt, idx) => {
    const rel = new THREE.Vector3().subVectors(pt, centroid);
    const angle = Math.atan2(rel.dot(vAxis), rel.dot(uAxis));
    return { pt, label: labels[idx], angle };
  });
  indexed.sort((a, b) => a.angle - b.angle);

  let area = 0;
  const orderedPoints = indexed.map((item) => item.pt);
  const orderedLabels = indexed.map((item) => item.label);
  for (let i = 1; i < orderedPoints.length - 1; i++) {
    const e1 = new THREE.Vector3().subVectors(orderedPoints[i], orderedPoints[0]);
    const e2 = new THREE.Vector3().subVectors(orderedPoints[i + 1], orderedPoints[0]);
    area += 0.5 * new THREE.Vector3().crossVectors(e1, e2).length();
  }

  return { orderedPoints, orderedLabels, normal, area };
}

export function classifyEdgePair(
  a1: THREE.Vector3,
  b1: THREE.Vector3,
  a2: THREE.Vector3,
  b2: THREE.Vector3
): { relation: string; angleDeg: number } {
  const d1 = new THREE.Vector3().subVectors(b1, a1).normalize();
  const d2 = new THREE.Vector3().subVectors(b2, a2).normalize();
  const dot = Math.min(1, Math.max(-1, Math.abs(d1.dot(d2))));
  const angleDeg = (Math.acos(dot) * 180) / Math.PI;

  if (angleDeg < 1.2) return { relation: 'Parallel (∥)', angleDeg: 0 };

  const cross = new THREE.Vector3().crossVectors(d1, d2);
  const crossLen = cross.length();
  const sep =
    crossLen > 1e-5
      ? Math.abs(new THREE.Vector3().subVectors(a2, a1).dot(cross)) / crossLen
      : 0;

  if (sep > 0.06) {
    return {
      relation: Math.abs(angleDeg - 90) < 1.2 ? 'Skew & Orthogonal (90°)' : 'Skew',
      angleDeg,
    };
  }
  if (Math.abs(angleDeg - 90) < 1.2) return { relation: 'Perpendicular (⊥)', angleDeg: 90 };
  return { relation: 'Intersecting', angleDeg };
}

/**
 * Manages interactive vertex/center nodes, edge hit-proxies, custom highlighted planes,
 * and vertex-to-vertex / vertex-to-base-center pass-through 3D lines.
 */
export class Interactive3DOverlayManager {
  public readonly root = new THREE.Group();
  public readonly topologyGroup = new THREE.Group();
  public readonly customPlaneGroup = new THREE.Group();
  public readonly drawnLinesGroup = new THREE.Group();
  public readonly previewGroup = new THREE.Group();

  public vertexHitMeshes: THREE.Mesh[] = [];
  public edgeHitMeshes: THREE.Mesh[] = [];
  public customPlaneMeshes: THREE.Mesh[] = [];

  private vertexVisuals = new Map<
    string,
    {
      spec: VertexSpec;
      mesh: THREE.Mesh;
      xrayMesh: THREE.Mesh;
      hitMesh: THREE.Mesh;
      halo: THREE.Mesh;
      sprite: THREE.Sprite;
      mat: THREE.MeshStandardMaterial;
      xrayMat: THREE.MeshBasicMaterial;
    }
  >();

  private edgeVisuals = new Map<
    string,
    {
      spec: EdgeSpec;
      hitMesh: THREE.Mesh;
      highlightMesh: THREE.Mesh;
      mat: THREE.MeshStandardMaterial;
    }
  >();

  private drawnLineGroups = new Map<
    string,
    {
      group: THREE.Group;
      dispose: () => void;
    }
  >();

  private customPlaneEntries: Array<{
    id: string;
    mesh: THREE.Mesh;
    border: THREE.LineLoop;
    dispose: () => void;
  }> = [];

  private trackedMats: THREE.Material[] = [];
  private trackedTextures: THREE.Texture[] = [];

  private unitCylGeo = new THREE.CylinderGeometry(1, 1, 1, 16);
  private vertexVisualGeo = new THREE.SphereGeometry(0.068, 18, 18);
  private vertexXrayGeo = new THREE.SphereGeometry(0.056, 14, 14);
  private vertexHitGeo = new THREE.SphereGeometry(0.22, 12, 12);
  private vertexHaloGeo = new THREE.SphereGeometry(0.125, 16, 16);
  private drawDotGeo = new THREE.SphereGeometry(0.072, 16, 16);

  private previewSolidRod: THREE.Mesh;
  private previewXrayRod: THREE.Mesh;
  private previewStartDot: THREE.Mesh;
  private previewEndDot: THREE.Mesh;
  private previewSolidMat: THREE.MeshStandardMaterial;
  private previewXrayMat: THREE.MeshBasicMaterial;

  private darkMode: boolean;

  constructor(darkMode: boolean) {
    this.darkMode = darkMode;
    this.root.add(
      this.topologyGroup,
      this.customPlaneGroup,
      this.drawnLinesGroup,
      this.previewGroup
    );

    this.previewSolidMat = new THREE.MeshStandardMaterial({
      color: '#fde047',
      emissive: '#f59e0b',
      emissiveIntensity: 0.78,
      roughness: 0.2,
      metalness: 0.1,
    });
    this.previewXrayMat = new THREE.MeshBasicMaterial({
      color: '#fde047',
      transparent: true,
      opacity: 0.65,
      depthTest: false,
      depthWrite: false,
    });

    this.previewSolidRod = new THREE.Mesh(this.unitCylGeo, this.previewSolidMat);
    this.previewXrayRod = new THREE.Mesh(this.unitCylGeo, this.previewXrayMat);
    this.previewStartDot = new THREE.Mesh(this.drawDotGeo, this.previewXrayMat);
    this.previewEndDot = new THREE.Mesh(this.drawDotGeo, this.previewXrayMat);

    this.previewSolidRod.renderOrder = 18;
    this.previewXrayRod.renderOrder = 21;
    this.previewStartDot.renderOrder = 22;
    this.previewEndDot.renderOrder = 22;

    this.previewGroup.add(
      this.previewSolidRod,
      this.previewXrayRod,
      this.previewStartDot,
      this.previewEndDot
    );
    this.hidePreview();
  }

  public setTopology(
    vertices: VertexSpec[],
    edges: EdgeSpec[],
    showLabels: boolean
  ): void {
    this.clearTopology();

    const centroid = new THREE.Vector3();
    vertices.forEach((v) => centroid.add(v.position));
    if (vertices.length > 0) centroid.divideScalar(vertices.length);

    const hitMat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    this.trackedMats.push(hitMat);

    for (const v of vertices) {
      const baseColor = v.isCenter
        ? '#10b981'
        : this.darkMode
        ? '#f8fafc'
        : '#0f172a';
      const mat = new THREE.MeshStandardMaterial({
        color: baseColor,
        emissive: v.isCenter ? '#059669' : '#0284c7',
        emissiveIntensity: v.isCenter ? 0.55 : 0.22,
        roughness: 0.25,
        metalness: 0.2,
      });
      this.trackedMats.push(mat);

      const mesh = new THREE.Mesh(this.vertexVisualGeo, mat);
      mesh.position.copy(v.position);
      mesh.renderOrder = 14;
      this.topologyGroup.add(mesh);

      // Subtle X-ray dot so Base Center O and rear vertices stay visible & clickable right through opaque solids
      const xrayMat = new THREE.MeshBasicMaterial({
        color: v.isCenter ? '#10b981' : '#38bdf8',
        transparent: true,
        opacity: v.isCenter ? 0.85 : 0.4,
        depthTest: false,
        depthWrite: false,
      });
      this.trackedMats.push(xrayMat);
      const xrayMesh = new THREE.Mesh(this.vertexXrayGeo, xrayMat);
      xrayMesh.position.copy(v.position);
      xrayMesh.renderOrder = 20;
      this.topologyGroup.add(xrayMesh);

      const haloMat = new THREE.MeshBasicMaterial({
        color: '#f59e0b',
        transparent: true,
        opacity: 0.42,
        depthTest: false,
        depthWrite: false,
      });
      this.trackedMats.push(haloMat);
      const halo = new THREE.Mesh(this.vertexHaloGeo, haloMat);
      halo.position.copy(v.position);
      halo.visible = false;
      halo.renderOrder = 21;
      this.topologyGroup.add(halo);

      const hitMesh = new THREE.Mesh(this.vertexHitGeo, hitMat);
      hitMesh.position.copy(v.position);
      hitMesh.userData = {
        interactiveKind: 'vertex',
        vertexId: v.id,
        vertexLabel: v.label,
        isCenter: Boolean(v.isCenter),
      };
      this.topologyGroup.add(hitMesh);
      this.vertexHitMeshes.push(hitMesh);

      const outward = v.isCenter
        ? new THREE.Vector3(0.22, 0.22, 0.22)
        : new THREE.Vector3().subVectors(v.position, centroid);
      if (outward.lengthSq() < 1e-4) outward.set(0, 1, 0);
      outward.normalize();

      const { sprite, texture, material } = createLabelSprite(v.label, {
        bg: this.darkMode ? 'rgba(15, 23, 42, 0.9)' : 'rgba(255, 255, 255, 0.94)',
        border: v.isCenter ? '#10b981' : '#38bdf8',
        textColor: v.isCenter
          ? '#10b981'
          : this.darkMode
          ? '#f8fafc'
          : '#0f172a',
        scaleW: 0.34,
        scaleH: 0.26,
      });
      this.trackedTextures.push(texture);
      this.trackedMats.push(material);
      sprite.position
        .copy(v.position)
        .addScaledVector(outward, v.isCenter ? 0.22 : 0.24);
      sprite.visible = showLabels;
      this.topologyGroup.add(sprite);

      this.vertexVisuals.set(v.id, {
        spec: v,
        mesh,
        xrayMesh,
        hitMesh,
        halo,
        sprite,
        mat,
        xrayMat,
      });
    }

    for (const e of edges) {
      const hitMesh = new THREE.Mesh(this.unitCylGeo, hitMat);
      positionCylinderBetween(hitMesh, e.a, e.b, 0.1);
      hitMesh.userData = {
        interactiveKind: 'edge',
        edgeId: e.id,
        edgeLabel: e.label,
      };
      this.topologyGroup.add(hitMesh);
      this.edgeHitMeshes.push(hitMesh);

      const mat = new THREE.MeshStandardMaterial({
        color: '#22d3ee',
        emissive: '#06b6d4',
        emissiveIntensity: 0.65,
        roughness: 0.2,
        metalness: 0.15,
      });
      this.trackedMats.push(mat);

      const highlightMesh = new THREE.Mesh(this.unitCylGeo, mat);
      positionCylinderBetween(highlightMesh, e.a, e.b, 0.044);
      highlightMesh.visible = false;
      highlightMesh.renderOrder = 12;
      this.topologyGroup.add(highlightMesh);

      this.edgeVisuals.set(e.id, { spec: e, hitMesh, highlightMesh, mat });
    }
  }

  public setShowLabels(show: boolean): void {
    this.vertexVisuals.forEach((entry) => {
      entry.sprite.visible = show;
    });
  }

  public setTopologyVisible(visible: boolean): void {
    this.topologyGroup.visible = visible;
  }

  public updateSelectionVisuals(params: {
    selectedVertexIds: string[];
    hoveredVertexId: string | null;
    drawStartVertexId: string | null;
    selectedEdgeIds: string[];
    hoveredEdgeId: string | null;
    activeTool: InteractiveTool;
  }): void {
    const selVerts = new Set(params.selectedVertexIds);
    const selEdges = new Set(params.selectedEdgeIds);

    this.vertexVisuals.forEach((entry, id) => {
      const isDrawStart = params.drawStartVertexId === id;
      const isSelected = selVerts.has(id);
      const isHovered = params.hoveredVertexId === id;
      const isCenter = Boolean(entry.spec.isCenter);

      if (isDrawStart || isSelected) {
        entry.mat.color.set('#f59e0b');
        entry.mat.emissive.set('#f59e0b');
        entry.mat.emissiveIntensity = 0.9;
        entry.xrayMat.color.set('#fbbf24');
        entry.xrayMat.opacity = 0.95;
        entry.mesh.scale.setScalar(1.48);
        entry.xrayMesh.scale.setScalar(1.35);
        entry.halo.visible = true;
      } else if (isHovered) {
        entry.mat.color.set('#34d399');
        entry.mat.emissive.set('#10b981');
        entry.mat.emissiveIntensity = 0.78;
        entry.xrayMat.color.set('#34d399');
        entry.xrayMat.opacity = 0.95;
        entry.mesh.scale.setScalar(1.38);
        entry.xrayMesh.scale.setScalar(1.25);
        entry.halo.visible = true;
      } else {
        const highlightAll = params.activeTool === 'draw_line';
        entry.mat.color.set(
          isCenter
            ? '#10b981'
            : highlightAll
            ? '#38bdf8'
            : this.darkMode
            ? '#e2e8f0'
            : '#1e293b'
        );
        entry.mat.emissive.set(isCenter ? '#059669' : '#0284c7');
        entry.mat.emissiveIntensity = isCenter ? 0.55 : highlightAll ? 0.45 : 0.18;
        entry.xrayMat.color.set(isCenter ? '#10b981' : '#38bdf8');
        entry.xrayMat.opacity = isCenter ? 0.85 : highlightAll ? 0.65 : 0.32;
        entry.mesh.scale.setScalar(isCenter || highlightAll ? 1.12 : 0.9);
        entry.xrayMesh.scale.setScalar(isCenter || highlightAll ? 1.05 : 0.85);
        entry.halo.visible = false;
      }
    });

    this.edgeVisuals.forEach((entry, id) => {
      const isSelected = selEdges.has(id);
      const isHovered = params.hoveredEdgeId === id;
      if (isSelected) {
        entry.highlightMesh.visible = true;
        entry.mat.color.set('#f43f5e');
        entry.mat.emissive.set('#e11d48');
        entry.mat.emissiveIntensity = 0.85;
        positionCylinderBetween(entry.highlightMesh, entry.spec.a, entry.spec.b, 0.052);
      } else if (isHovered) {
        entry.highlightMesh.visible = true;
        entry.mat.color.set('#38bdf8');
        entry.mat.emissive.set('#0284c7');
        entry.mat.emissiveIntensity = 0.7;
        positionCylinderBetween(entry.highlightMesh, entry.spec.a, entry.spec.b, 0.044);
      } else {
        entry.highlightMesh.visible = false;
      }
    });
  }

  public addCustomPlane(
    id: string,
    label: string,
    orderedPoints: THREE.Vector3[]
  ): THREE.Mesh | null {
    if (orderedPoints.length < 3) return null;

    const positions: number[] = [];
    for (let i = 1; i < orderedPoints.length - 1; i++) {
      positions.push(
        orderedPoints[0].x, orderedPoints[0].y, orderedPoints[0].z,
        orderedPoints[i].x, orderedPoints[i].y, orderedPoints[i].z,
        orderedPoints[i + 1].x, orderedPoints[i + 1].y, orderedPoints[i + 1].z
      );
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.computeVertexNormals();

    const mat = new THREE.MeshPhysicalMaterial({
      color: '#a855f7',
      emissive: '#7e22ce',
      emissiveIntensity: 0.42,
      transparent: true,
      opacity: 0.46,
      roughness: 0.2,
      metalness: 0.05,
      side: THREE.DoubleSide,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });

    const mesh = new THREE.Mesh(geo, mat);
    mesh.renderOrder = 8;
    mesh.userData = {
      interactiveKind: 'face',
      faceId: id,
      faceLabel: label,
      isCustomPlane: true,
    };

    const borderGeo = new THREE.BufferGeometry().setFromPoints(orderedPoints);
    const borderMat = new THREE.LineBasicMaterial({
      color: '#e879f9',
      transparent: true,
      opacity: 0.98,
    });
    const border = new THREE.LineLoop(borderGeo, borderMat);
    border.renderOrder = 11;

    this.customPlaneGroup.add(mesh, border);
    this.customPlaneMeshes.push(mesh);

    const dispose = () => {
      this.customPlaneGroup.remove(mesh, border);
      geo.dispose();
      mat.dispose();
      borderGeo.dispose();
      borderMat.dispose();
    };
    this.customPlaneEntries.push({ id, mesh, border, dispose });
    return mesh;
  }

  public clearCustomPlanes(): void {
    for (const entry of this.customPlaneEntries) entry.dispose();
    this.customPlaneEntries = [];
    this.customPlaneMeshes = [];
  }

  /**
   * Draws a 3D line directly from one vertex/center to another, using a dual-pass rod
   * (solid depth-tested + translucent X-ray core) so lines clearly pass right through solid 3D figures!
   */
  public addVertexLine(params: {
    id: string;
    label: string;
    lengthText: string;
    startWorld: THREE.Vector3;
    endWorld: THREE.Vector3;
    color: string;
  }): void {
    const group = new THREE.Group();
    const pA = params.startWorld.clone();
    const pB = params.endWorld.clone();

    const solidMat = new THREE.MeshStandardMaterial({
      color: params.color,
      emissive: params.color,
      emissiveIntensity: 0.7,
      roughness: 0.2,
      metalness: 0.12,
    });

    const xrayMat = new THREE.MeshBasicMaterial({
      color: params.color,
      transparent: true,
      opacity: 0.58,
      depthTest: false,
      depthWrite: false,
    });

    const solidRod = new THREE.Mesh(this.unitCylGeo, solidMat);
    positionCylinderBetween(solidRod, pA, pB, 0.038);
    solidRod.renderOrder = 16;

    const xrayRod = new THREE.Mesh(this.unitCylGeo, xrayMat);
    positionCylinderBetween(xrayRod, pA, pB, 0.026);
    xrayRod.renderOrder = 19;

    const dotA = new THREE.Mesh(this.drawDotGeo, xrayMat);
    dotA.position.copy(pA);
    dotA.renderOrder = 20;

    const dotB = new THREE.Mesh(this.drawDotGeo, xrayMat);
    dotB.position.copy(pB);
    dotB.renderOrder = 20;

    const badge = createLabelSprite(`${params.label} ${params.lengthText}`, {
      bg: this.darkMode ? 'rgba(15, 23, 42, 0.92)' : 'rgba(255, 255, 255, 0.95)',
      border: params.color,
      textColor: this.darkMode ? '#f8fafc' : '#0f172a',
      scaleW: 0.76,
      scaleH: 0.28,
    });
    const mid = new THREE.Vector3().addVectors(pA, pB).multiplyScalar(0.5);
    badge.sprite.position.copy(mid).add(new THREE.Vector3(0, 0.2, 0));

    group.add(solidRod, xrayRod, dotA, dotB, badge.sprite);
    this.drawnLinesGroup.add(group);

    this.drawnLineGroups.set(params.id, {
      group,
      dispose: () => {
        this.drawnLinesGroup.remove(group);
        solidMat.dispose();
        xrayMat.dispose();
        badge.texture.dispose();
        badge.material.dispose();
      },
    });
  }

  public removeDrawnLine(id: string): void {
    const entry = this.drawnLineGroups.get(id);
    if (!entry) return;
    entry.dispose();
    this.drawnLineGroups.delete(id);
  }

  public clearDrawnLines(): void {
    this.drawnLineGroups.forEach((entry) => entry.dispose());
    this.drawnLineGroups.clear();
  }

  public showPreview(startWorld: THREE.Vector3, endWorld: THREE.Vector3 | null): void {
    this.previewGroup.visible = true;
    this.previewStartDot.visible = true;
    this.previewStartDot.position.copy(startWorld);

    if (endWorld && endWorld.distanceTo(startWorld) > 0.02) {
      this.previewEndDot.visible = true;
      this.previewEndDot.position.copy(endWorld);
      positionCylinderBetween(this.previewSolidRod, startWorld, endWorld, 0.032);
      positionCylinderBetween(this.previewXrayRod, startWorld, endWorld, 0.024);
    } else {
      this.previewSolidRod.visible = false;
      this.previewXrayRod.visible = false;
      this.previewEndDot.visible = false;
    }
  }

  public hidePreview(): void {
    this.previewGroup.visible = false;
    this.previewSolidRod.visible = false;
    this.previewXrayRod.visible = false;
    this.previewStartDot.visible = false;
    this.previewEndDot.visible = false;
  }

  private clearTopology(): void {
    this.topologyGroup.clear();
    this.vertexHitMeshes = [];
    this.edgeHitMeshes = [];
    this.vertexVisuals.clear();
    this.edgeVisuals.clear();
    this.trackedMats.forEach((m) => m.dispose());
    this.trackedTextures.forEach((t) => t.dispose());
    this.trackedMats = [];
    this.trackedTextures = [];
  }

  public dispose(): void {
    this.clearTopology();
    this.clearCustomPlanes();
    this.clearDrawnLines();
    this.unitCylGeo.dispose();
    this.vertexVisualGeo.dispose();
    this.vertexXrayGeo.dispose();
    this.vertexHitGeo.dispose();
    this.vertexHaloGeo.dispose();
    this.drawDotGeo.dispose();
    this.previewSolidMat.dispose();
    this.previewXrayMat.dispose();
  }
}
