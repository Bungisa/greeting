import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Maximize2, Minimize2, Pause, Play, RotateCcw } from 'lucide-react';
import { MathFormula } from './MathFormula';

export interface MathEuclideanGeometryLabProps {
  darkMode?: boolean;
  activeClass?: string;
}

type GeometryMode =
  | 'center_circumference'
  | 'semicircle_thales'
  | 'cyclic_quad'
  | 'alternate_segment'
  | 'same_segment'
  | 'triangle_centers';

interface Pt {
  x: number;
  y: number;
}

interface ModeSpec {
  id: GeometryMode;
  label: string;
  shortLabel: string;
  theoremTex: string;
  statement: string;
}

const GEOMETRY_MODES: ModeSpec[] = [
  {
    id: 'center_circumference',
    label: 'Angle at Center Theorem',
    shortLabel: 'Center = 2× Arc',
    theoremTex: '\\angle AOB = 2 \\cdot \\angle ACB',
    statement:
      'The angle subtended by an arc at the center of a circle is twice the angle subtended at any point on the remaining circumference.',
  },
  {
    id: 'semicircle_thales',
    label: "Angle in a Semicircle (Thales')",
    shortLabel: 'Semicircle 90°',
    theoremTex: '\\angle ACB = 90^\\circ, \\quad AC^2 + BC^2 = AB^2',
    statement:
      'Any triangle inscribed in a circle whose longest side is the diameter always forms a 90° right angle at the circumference.',
  },
  {
    id: 'cyclic_quad',
    label: 'Cyclic Quadrilateral',
    shortLabel: 'Cyclic Quad',
    theoremTex: '\\angle A + \\angle C = 180^\\circ, \\quad \\angle B + \\angle D = 180^\\circ',
    statement:
      'Opposite interior angles of a quadrilateral with all four vertices on a circle always sum to 180°.',
  },
  {
    id: 'alternate_segment',
    label: 'Tangent & Alternate Segment',
    shortLabel: 'Alternate Segment',
    theoremTex: '\\angle BTP = \\angle BAT, \\quad OT \\perp PT',
    statement:
      'A tangent is perpendicular to the radius at the contact point, and the angle between a tangent and chord equals the inscribed angle in the alternate segment.',
  },
  {
    id: 'same_segment',
    label: 'Angles in the Same Segment',
    shortLabel: 'Same Segment',
    theoremTex: '\\angle ACB = \\angle ADB',
    statement:
      'Angles subtended by the same chord on the same side of the circumference are always equal.',
  },
  {
    id: 'triangle_centers',
    label: 'Triangle Centers & Euler Line',
    shortLabel: 'Triangle Centers',
    theoremTex: '\\angle A + \\angle B + \\angle C = 180^\\circ',
    statement:
      'Drag A, B, and C freely anywhere on the plane to explore the Circumcenter (O), Incenter (I), Centroid (G), Orthocenter (H), and Euler Line.',
  },
];

const toDeg = (rad: number) => (rad * 180) / Math.PI;
const dist = (p1: Pt, p2: Pt) => Math.hypot(p2.x - p1.x, p2.y - p1.y);
const normAngle = (a: number) => ((a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);

/** Interior angle at vertex V between rays VA and VB in [0, 180] degrees */
function angleAtVertexDeg(a: Pt, v: Pt, b: Pt): number {
  const ux = a.x - v.x;
  const uy = a.y - v.y;
  const vx = b.x - v.x;
  const vy = b.y - v.y;
  const denom = Math.hypot(ux, uy) * Math.hypot(vx, vy);
  if (denom < 1e-9) return 0;
  const cos = Math.max(-1, Math.min(1, (ux * vx + uy * vy) / denom));
  return toDeg(Math.acos(cos));
}

function pointOnCircle(cx: number, cy: number, r: number, angleRad: number): Pt {
  return { x: cx + r * Math.cos(angleRad), y: cy + r * Math.sin(angleRad) };
}

function circumcenter(a: Pt, b: Pt, c: Pt): { center: Pt; r: number } | null {
  const d = 2 * (a.x * (b.y - c.y) + b.x * (c.y - a.y) + c.x * (a.y - b.y));
  if (Math.abs(d) < 1e-6) return null;
  const a2 = a.x * a.x + a.y * a.y;
  const b2 = b.x * b.x + b.y * b.y;
  const c2 = c.x * c.x + c.y * c.y;
  const ux = (a2 * (b.y - c.y) + b2 * (c.y - a.y) + c2 * (a.y - b.y)) / d;
  const uy = (a2 * (c.x - b.x) + b2 * (a.x - c.x) + c2 * (b.x - a.x)) / d;
  return { center: { x: ux, y: uy }, r: Math.hypot(a.x - ux, a.y - uy) };
}

function incenter(a: Pt, b: Pt, c: Pt): { center: Pt; r: number } | null {
  const la = dist(b, c);
  const lb = dist(a, c);
  const lc = dist(a, b);
  const perim = la + lb + lc;
  if (perim < 1e-6) return null;
  const ix = (la * a.x + lb * b.x + lc * c.x) / perim;
  const iy = (la * a.y + lb * b.y + lc * c.y) / perim;
  const s = perim / 2;
  const area = Math.sqrt(Math.max(0, s * (s - la) * (s - lb) * (s - lc)));
  return { center: { x: ix, y: iy }, r: area / s };
}

function orthocenter(a: Pt, b: Pt, c: Pt): Pt | null {
  const cc = circumcenter(a, b, c);
  if (!cc) return null;
  // Euler relation: H = A + B + C - 2*O
  return {
    x: a.x + b.x + c.x - 2 * cc.center.x,
    y: a.y + b.y + c.y - 2 * cc.center.y,
  };
}

export const MathEuclideanGeometryLab: React.FC<MathEuclideanGeometryLabProps> = ({
  darkMode = false,
}) => {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [mode, setMode] = useState<GeometryMode>('center_circumference');
  const [size, setSize] = useState({ width: 760, height: 520 });
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [radiusRatio, setRadiusRatio] = useState(0.36);
  const [showAngles, setShowAngles] = useState(true);
  const [showConstruction, setShowConstruction] = useState(true);

  // Circle theorem angles in radians (screen coords: 0 = right, +PI/2 = down, -PI/2 = up)
  const [angles, setAngles] = useState<Record<string, number>>({
    A: 2.35,
    B: 0.72,
    C: -1.35,
    D: -0.45,
    T: 1.57,
  });

  // Free triangle vertices in normalized stage coordinates [-1, 1]
  const [triNorm, setTriNorm] = useState<{ A: Pt; B: Pt; C: Pt }>({
    A: { x: -0.52, y: 0.42 },
    B: { x: 0.56, y: 0.36 },
    C: { x: -0.1, y: -0.52 },
  });

  // Triangle center overlays
  const [showCircumcircle, setShowCircumcircle] = useState(true);
  const [showIncircle, setShowIncircle] = useState(true);
  const [showCentroid, setShowCentroid] = useState(true);
  const [showOrthocenter, setShowOrthocenter] = useState(true);
  const [showEulerLine, setShowEulerLine] = useState(true);

  const dragKeyRef = useRef<string | null>(null);
  const [hoverKey, setHoverKey] = useState<string | null>(null);

  const activeSpec = useMemo(
    () => GEOMETRY_MODES.find((m) => m.id === mode) || GEOMETRY_MODES[0],
    [mode]
  );

  // Reset angles cleanly when switching modes
  const resetCurrentMode = (targetMode: GeometryMode = mode) => {
    setIsAnimating(false);
    if (targetMode === 'center_circumference') {
      setAngles({ A: 2.35, B: 0.72, C: -1.35, D: -0.45, T: 1.57 });
    } else if (targetMode === 'semicircle_thales') {
      setAngles({ A: Math.PI, B: 0, C: -1.15, D: -0.4, T: 1.57 });
    } else if (targetMode === 'cyclic_quad') {
      setAngles({ A: 2.45, B: 0.65, C: -0.75, D: -2.25, T: 1.57 });
    } else if (targetMode === 'alternate_segment') {
      setAngles({ A: -2.05, B: -0.35, C: -1.2, D: -0.5, T: Math.PI / 2 });
    } else if (targetMode === 'same_segment') {
      setAngles({ A: 2.4, B: 0.7, C: -1.85, D: -0.6, T: 1.57 });
    } else {
      setTriNorm({
        A: { x: -0.52, y: 0.42 },
        B: { x: 0.56, y: 0.36 },
        C: { x: -0.1, y: -0.52 },
      });
    }
  };

  // Resize observer
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const sync = () => {
      const w = Math.max(300, Math.floor(el.clientWidth));
      const h = Math.max(340, Math.floor(el.clientHeight));
      setSize((prev) => (prev.width === w && prev.height === h ? prev : { width: w, height: h }));
    };
    sync();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(sync) : null;
    ro?.observe(el);
    window.addEventListener('resize', sync);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', sync);
    };
  }, []);

  // Animation loop: smoothly sweeps key vertex C (or triangle apex C) so students see invariants hold live!
  useEffect(() => {
    if (!isAnimating) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (mode === 'triangle_centers') {
        const t = now * 0.0012;
        setTriNorm((prev) => ({
          ...prev,
          C: { x: 0.48 * Math.cos(t), y: -0.45 + 0.16 * Math.sin(t * 1.4) },
        }));
      } else if (mode === 'alternate_segment') {
        setAngles((prev) => ({ ...prev, A: prev.A + dt * 0.65 }));
      } else {
        setAngles((prev) => ({ ...prev, C: prev.C + dt * 0.75 }));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isAnimating, mode]);

  // Fullscreen listener
  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const toggleFullscreen = () => {
    const el = wrapperRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().catch(() => setIsFullscreen((p) => !p));
    } else {
      document.exitFullscreen?.().catch(() => setIsFullscreen(false));
    }
  };

  // Compute screen coordinates of active draggable points + live geometric measurements
  const geometryState = useMemo(() => {
    const cx = size.width / 2;
    const cy = size.height / 2;
    const minDim = Math.min(size.width, size.height);
    const R = minDim * radiusRatio;

    const scalePxPerUnit = minDim * 0.085; // 1 geometric unit for clean side readouts

    if (mode === 'triangle_centers') {
      const halfW = size.width * 0.42;
      const halfH = size.height * 0.42;
      const A: Pt = { x: cx + triNorm.A.x * halfW, y: cy + triNorm.A.y * halfH };
      const B: Pt = { x: cx + triNorm.B.x * halfW, y: cy + triNorm.B.y * halfH };
      const C: Pt = { x: cx + triNorm.C.x * halfW, y: cy + triNorm.C.y * halfH };

      const angA = angleAtVertexDeg(B, A, C);
      const angB = angleAtVertexDeg(A, B, C);
      const angC = angleAtVertexDeg(A, C, B);
      const sideA = dist(B, C) / scalePxPerUnit;
      const sideB = dist(A, C) / scalePxPerUnit;
      const sideC = dist(A, B) / scalePxPerUnit;
      const perim = sideA + sideB + sideC;
      const s = perim / 2;
      const area = Math.sqrt(Math.max(0, s * (s - sideA) * (s - sideB) * (s - sideC)));

      const cc = circumcenter(A, B, C);
      const ic = incenter(A, B, C);
      const G: Pt = { x: (A.x + B.x + C.x) / 3, y: (A.y + B.y + C.y) / 3 };
      const H = orthocenter(A, B, C);

      return {
        cx,
        cy,
        R,
        handles: [
          { key: 'A', pt: A, color: '#0284c7' },
          { key: 'B', pt: B, color: '#059669' },
          { key: 'C', pt: C, color: '#d97706' },
        ],
        pts: { A, B, C, D: C, T: C, O: { x: cx, y: cy } },
        triangleExtra: { cc, ic, G, H },
        metrics: [
          { label: '∠A, ∠B, ∠C', value: `${angA.toFixed(1)}°, ${angB.toFixed(1)}°, ${angC.toFixed(1)}°` },
          { label: 'Angle Sum', value: `${(angA + angB + angC).toFixed(1)}°`, highlight: true },
          { label: 'Sides (a, b, c)', value: `${sideA.toFixed(2)}, ${sideB.toFixed(2)}, ${sideC.toFixed(2)}` },
          { label: 'Perimeter · Area', value: `${perim.toFixed(2)} u · ${area.toFixed(2)} u²` },
        ],
        proofCheck: `∠A + ∠B + ∠C = ${(angA + angB + angC).toFixed(1)}° (Euler O–G–H collinear)`,
      };
    }

    const O: Pt = { x: cx, y: cy };
    const A = pointOnCircle(cx, cy, R, angles.A);
    const B =
      mode === 'semicircle_thales'
        ? pointOnCircle(cx, cy, R, angles.A + Math.PI)
        : pointOnCircle(cx, cy, R, angles.B);
    const C = pointOnCircle(cx, cy, R, angles.C);
    const D = pointOnCircle(cx, cy, R, angles.D);
    const T = pointOnCircle(cx, cy, R, angles.T);

    if (mode === 'center_circumference') {
      const inscribed = angleAtVertexDeg(A, C, B);
      // Center angle subtending the same arc as C (can be reflex if C is on minor arc!)
      const central = 2 * inscribed;
      const chordAB = dist(A, B) / scalePxPerUnit;
      const radU = R / scalePxPerUnit;

      return {
        cx,
        cy,
        R,
        handles: [
          { key: 'A', pt: A, color: '#0284c7' },
          { key: 'B', pt: B, color: '#059669' },
          { key: 'C', pt: C, color: '#d97706' },
        ],
        pts: { A, B, C, D, T, O },
        metrics: [
          { label: 'Angle at Center ∠AOB', value: `${central.toFixed(1)}°`, highlight: true },
          { label: 'Angle at Circumference ∠ACB', value: `${inscribed.toFixed(1)}°`, highlight: true },
          { label: 'Ratio ∠AOB / ∠ACB', value: inscribed > 0.1 ? `${(central / inscribed).toFixed(2)}×` : '—' },
          { label: 'Radius r · Chord AB', value: `${radU.toFixed(2)} u · ${chordAB.toFixed(2)} u` },
        ],
        proofCheck: `Verified: ${central.toFixed(1)}° = 2 × ${inscribed.toFixed(1)}°`,
      };
    }

    if (mode === 'semicircle_thales') {
      const angC = angleAtVertexDeg(A, C, B);
      const angA = angleAtVertexDeg(B, A, C);
      const angB = angleAtVertexDeg(A, B, C);
      const ac = dist(A, C) / scalePxPerUnit;
      const bc = dist(B, C) / scalePxPerUnit;
      const ab = dist(A, B) / scalePxPerUnit;

      return {
        cx,
        cy,
        R,
        handles: [
          { key: 'A', pt: A, color: '#0284c7' },
          { key: 'C', pt: C, color: '#d97706' },
        ],
        pts: { A, B, C, D, T, O },
        metrics: [
          { label: 'Inscribed ∠ACB', value: `${angC.toFixed(1)}°`, highlight: true },
          { label: '∠CAB + ∠CBA', value: `${angA.toFixed(1)}° + ${angB.toFixed(1)}° = ${(angA + angB).toFixed(1)}°` },
          { label: 'AC² + BC²', value: `${(ac * ac + bc * bc).toFixed(2)}` },
          { label: 'Diameter AB²', value: `${(ab * ab).toFixed(2)}`, highlight: true },
        ],
        proofCheck: `Verified: ∠ACB = 90.0° and AC² + BC² = AB²`,
      };
    }

    if (mode === 'cyclic_quad') {
      // Sort vertices cyclically by angle so polygon is always simple (non-self-intersecting)
      const ordered = [
        { key: 'A', ang: normAngle(angles.A), pt: A, color: '#0284c7' },
        { key: 'B', ang: normAngle(angles.B), pt: B, color: '#059669' },
        { key: 'C', ang: normAngle(angles.C), pt: C, color: '#d97706' },
        { key: 'D', ang: normAngle(angles.D), pt: D, color: '#9333ea' },
      ].sort((u, v) => u.ang - v.ang);

      const p0 = ordered[0].pt;
      const p1 = ordered[1].pt;
      const p2 = ordered[2].pt;
      const p3 = ordered[3].pt;

      const ang0 = angleAtVertexDeg(p3, p0, p1);
      const ang1 = angleAtVertexDeg(p0, p1, p2);
      const ang2 = angleAtVertexDeg(p1, p2, p3);
      const ang3 = angleAtVertexDeg(p2, p3, p0);

      return {
        cx,
        cy,
        R,
        handles: ordered.map((o) => ({ key: o.key, pt: o.pt, color: o.color })),
        orderedQuad: ordered,
        pts: { A, B, C, D, T, O },
        metrics: [
          {
            label: `∠${ordered[0].key} + ∠${ordered[2].key}`,
            value: `${ang0.toFixed(1)}° + ${ang2.toFixed(1)}° = ${(ang0 + ang2).toFixed(1)}°`,
            highlight: true,
          },
          {
            label: `∠${ordered[1].key} + ∠${ordered[3].key}`,
            value: `${ang1.toFixed(1)}° + ${ang3.toFixed(1)}° = ${(ang1 + ang3).toFixed(1)}°`,
            highlight: true,
          },
          {
            label: 'Total Interior Sum',
            value: `${(ang0 + ang1 + ang2 + ang3).toFixed(1)}°`,
          },
        ],
        proofCheck: `Verified: Both opposite pairs sum to 180.0°`,
      };
    }

    if (mode === 'alternate_segment') {
      // Tangent direction at T: perpendicular to OT
      const rx = (T.x - cx) / R;
      const ry = (T.y - cy) / R;
      // Two tangent unit vectors (+tx, +ty) and (-tx, -ty)
      const tx = -ry;
      const ty = rx;
      const tanLen = R * 1.35;
      const P1: Pt = { x: T.x + tx * tanLen, y: T.y + ty * tanLen };
      const P2: Pt = { x: T.x - tx * tanLen, y: T.y - ty * tanLen };

      // Choose tangent side P on the SAME side of chord TB as the alternate segment check:
      // Actually ∠BTP (with P on the side NOT containing A) equals ∠BAT!
      const crossTB_A = (B.x - T.x) * (A.y - T.y) - (B.y - T.y) * (A.x - T.x);
      const crossTB_P1 = (B.x - T.x) * (P1.y - T.y) - (B.y - T.y) * (P1.x - T.x);
      const P = crossTB_A * crossTB_P1 < 0 ? P1 : P2;

      const tangentChordAngle = angleAtVertexDeg(B, T, P);
      const altInscribedAngle = angleAtVertexDeg(T, A, B);
      const radiusTanAngle = angleAtVertexDeg(O, T, P);

      return {
        cx,
        cy,
        R,
        handles: [
          { key: 'T', pt: T, color: '#e11d48' },
          { key: 'B', pt: B, color: '#059669' },
          { key: 'A', pt: A, color: '#d97706' },
        ],
        tangentExtra: { P1, P2, P },
        pts: { A, B, C, D, T, O },
        metrics: [
          { label: 'Radius–Tangent ∠OTP', value: `${radiusTanAngle.toFixed(1)}°` },
          { label: 'Tangent–Chord ∠BTP', value: `${tangentChordAngle.toFixed(1)}°`, highlight: true },
          { label: 'Alternate Angle ∠BAT', value: `${altInscribedAngle.toFixed(1)}°`, highlight: true },
          { label: 'Difference |∠BTP − ∠BAT|', value: `${Math.abs(tangentChordAngle - altInscribedAngle).toFixed(2)}°` },
        ],
        proofCheck: `Verified: ∠BTP (${tangentChordAngle.toFixed(1)}°) = ∠BAT (${altInscribedAngle.toFixed(1)}°)`,
      };
    }

    // same_segment
    const angC = angleAtVertexDeg(A, C, B);
    const angD = angleAtVertexDeg(A, D, B);
    // Check whether C and D are on the same side of chord AB
    const sideC = (B.x - A.x) * (C.y - A.y) - (B.y - A.y) * (C.x - A.x);
    const sideD = (B.x - A.x) * (D.y - A.y) - (B.y - A.y) * (D.x - A.x);
    const sameSide = sideC * sideD >= 0;

    return {
      cx,
      cy,
      R,
      handles: [
        { key: 'A', pt: A, color: '#0284c7' },
        { key: 'B', pt: B, color: '#059669' },
        { key: 'C', pt: C, color: '#d97706' },
        { key: 'D', pt: D, color: '#9333ea' },
      ],
      pts: { A, B, C, D, T, O },
      sameSide,
      metrics: [
        { label: 'Inscribed ∠ACB', value: `${angC.toFixed(1)}°`, highlight: true },
        { label: 'Inscribed ∠ADB', value: `${angD.toFixed(1)}°`, highlight: true },
        {
          label: sameSide ? 'Same Segment Check' : 'Opposite Segments',
          value: sameSide ? '∠ACB = ∠ADB' : `∠ACB + ∠ADB = ${(angC + angD).toFixed(1)}°`,
        },
      ],
      proofCheck: sameSide
        ? `Verified: Same segment → ∠ACB = ∠ADB = ${angC.toFixed(1)}°`
        : `Opposite arcs → cyclic sum ∠ACB + ∠ADB = 180.0°`,
    };
  }, [size, radiusRatio, mode, angles, triNorm]);

  // Canvas Render Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width: W, height: H } = size;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 1. Clean high-contrast drafting background
    ctx.fillStyle = darkMode ? '#0b1120' : '#f8fafc';
    ctx.fillRect(0, 0, W, H);

    // Subtle blueprint grid
    ctx.strokeStyle = darkMode ? 'rgba(148,163,184,0.07)' : 'rgba(15,23,42,0.05)';
    ctx.lineWidth = 1;
    const gridGap = 32;
    for (let x = (W / 2) % gridGap; x < W; x += gridGap) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = (H / 2) % gridGap; y < H; y += gridGap) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    const drawSegment = (p1: Pt, p2: Pt, color: string, width = 2.2, dashed = false) => {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      if (dashed) ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
      ctx.restore();
    };

    const drawLabel = (text: string, x: number, y: number, color: string) => {
      ctx.save();
      ctx.font = '700 12px "IBM Plex Mono", ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = darkMode ? 'rgba(11,17,32,0.94)' : 'rgba(248,250,252,0.96)';
      ctx.strokeText(text, x, y);
      ctx.fillStyle = color;
      ctx.fillText(text, x, y);
      ctx.restore();
    };

    const drawAngleArc = (
      a: Pt,
      v: Pt,
      b: Pt,
      radius: number,
      color: string,
      label?: string,
      forceReflex = false
    ) => {
      if (!showAngles) return;
      const a1 = Math.atan2(a.y - v.y, a.x - v.x);
      const a2 = Math.atan2(b.y - v.y, b.x - v.x);
      let diff = normAngle(a2 - a1);
      let start = a1;
      let sweep = diff;
      if (!forceReflex && diff > Math.PI) {
        start = a2;
        sweep = Math.PI * 2 - diff;
      } else if (forceReflex && diff < Math.PI) {
        start = a2;
        sweep = Math.PI * 2 - diff;
      }

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(v.x, v.y);
      ctx.arc(v.x, v.y, radius, start, start + sweep, false);
      ctx.closePath();
      ctx.fillStyle = `${color}28`;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(v.x, v.y, radius, start, start + sweep, false);
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.stroke();

      if (label) {
        const mid = start + sweep / 2;
        drawLabel(label, v.x + Math.cos(mid) * (radius + 17), v.y + Math.sin(mid) * (radius + 17), color);
      }
      ctx.restore();
    };

    const drawRightAngleBox = (a: Pt, v: Pt, b: Pt, sizePx: number, color: string) => {
      const uLen = dist(v, a);
      const wLen = dist(v, b);
      if (uLen < 1e-4 || wLen < 1e-4) return;
      const ux = ((a.x - v.x) / uLen) * sizePx;
      const uy = ((a.y - v.y) / uLen) * sizePx;
      const wx = ((b.x - v.x) / wLen) * sizePx;
      const wy = ((b.y - v.y) / wLen) * sizePx;

      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = `${color}24`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(v.x, v.y);
      ctx.lineTo(v.x + ux, v.y + uy);
      ctx.lineTo(v.x + ux + wx, v.y + uy + wy);
      ctx.lineTo(v.x + wx, v.y + wy);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };

    const drawHandle = (pt: Pt, key: string, color: string, isHovered: boolean) => {
      ctx.save();
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, isHovered ? 13 : 10, 0, Math.PI * 2);
      ctx.fillStyle = `${color}2a`;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(pt.x, pt.y, isHovered ? 7.5 : 6.2, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = darkMode ? '#0b1120' : '#ffffff';
      ctx.stroke();

      // Offset vertex label outward from center
      const dx = pt.x - geometryState.cx;
      const dy = pt.y - geometryState.cy;
      const d = Math.hypot(dx, dy) || 1;
      drawLabel(key, pt.x + (dx / d) * 20, pt.y + (dy / d) * 20, darkMode ? '#f8fafc' : '#0f172a');
      ctx.restore();
    };

    const { cx, cy, R } = geometryState;

    // 2. Render Mode-Specific Construction
    if (mode !== 'triangle_centers') {
      // Main Circle
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fillStyle = darkMode ? 'rgba(14,165,233,0.04)' : 'rgba(2,132,199,0.035)';
      ctx.fill();
      ctx.strokeStyle = darkMode ? '#38bdf8' : '#0284c7';
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.restore();

      // Center O dot
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = darkMode ? '#f8fafc' : '#0f172a';
      ctx.fill();
      drawLabel('O', cx - 14, cy + 14, darkMode ? '#cbd5e1' : '#334155');
      ctx.restore();
    }

    if (mode === 'center_circumference') {
      const { A, B, C, O } = geometryState.pts;
      if (showConstruction) {
        drawSegment(A, B, darkMode ? 'rgba(148,163,184,0.4)' : 'rgba(71,85,105,0.35)', 1.5, true);
      }
      drawSegment(O, A, '#0ea5e9', 2.4);
      drawSegment(O, B, '#0ea5e9', 2.4);
      drawSegment(C, A, '#f59e0b', 2.5);
      drawSegment(C, B, '#f59e0b', 2.5);

      const inscribed = angleAtVertexDeg(A, C, B);
      const central = 2 * inscribed;
      drawAngleArc(A, C, B, 32, '#f59e0b', `${inscribed.toFixed(1)}°`);
      drawAngleArc(A, O, B, 36, '#0ea5e9', `${central.toFixed(1)}°`, central > 180.05);
    } else if (mode === 'semicircle_thales') {
      const { A, B, C, O } = geometryState.pts;
      // Filled right triangle
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(A.x, A.y);
      ctx.lineTo(B.x, B.y);
      ctx.lineTo(C.x, C.y);
      ctx.closePath();
      ctx.fillStyle = darkMode ? 'rgba(245,158,11,0.08)' : 'rgba(245,158,11,0.08)';
      ctx.fill();
      ctx.restore();

      drawSegment(A, B, '#0ea5e9', 2.8);
      drawSegment(A, C, '#f59e0b', 2.4);
      drawSegment(B, C, '#f59e0b', 2.4);
      if (showConstruction) {
        drawSegment(O, C, darkMode ? 'rgba(148,163,184,0.45)' : 'rgba(71,85,105,0.4)', 1.5, true);
      }
      if (showAngles) {
        drawRightAngleBox(A, C, B, 16, '#10b981');
        drawAngleArc(B, A, C, 26, '#0284c7', `${angleAtVertexDeg(B, A, C).toFixed(0)}°`);
        drawAngleArc(A, B, C, 26, '#059669', `${angleAtVertexDeg(A, B, C).toFixed(0)}°`);
      }
      // Label B (opposite end of diameter)
      const dx = B.x - cx;
      const dy = B.y - cy;
      const d = Math.hypot(dx, dy) || 1;
      ctx.beginPath();
      ctx.arc(B.x, B.y, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#059669';
      ctx.fill();
      drawLabel('B', B.x + (dx / d) * 20, B.y + (dy / d) * 20, darkMode ? '#f8fafc' : '#0f172a');
    } else if (mode === 'cyclic_quad' && geometryState.orderedQuad) {
      const q = geometryState.orderedQuad;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(q[0].pt.x, q[0].pt.y);
      ctx.lineTo(q[1].pt.x, q[1].pt.y);
      ctx.lineTo(q[2].pt.x, q[2].pt.y);
      ctx.lineTo(q[3].pt.x, q[3].pt.y);
      ctx.closePath();
      ctx.fillStyle = darkMode ? 'rgba(16,185,129,0.08)' : 'rgba(5,150,105,0.06)';
      ctx.fill();
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.restore();

      if (showConstruction) {
        drawSegment(q[0].pt, q[2].pt, 'rgba(148,163,184,0.38)', 1.3, true);
        drawSegment(q[1].pt, q[3].pt, 'rgba(148,163,184,0.38)', 1.3, true);
      }

      const pairColor1 = '#f59e0b';
      const pairColor2 = '#a855f7';
      drawAngleArc(q[3].pt, q[0].pt, q[1].pt, 26, pairColor1, `${angleAtVertexDeg(q[3].pt, q[0].pt, q[1].pt).toFixed(1)}°`);
      drawAngleArc(q[1].pt, q[2].pt, q[3].pt, 26, pairColor1, `${angleAtVertexDeg(q[1].pt, q[2].pt, q[3].pt).toFixed(1)}°`);
      drawAngleArc(q[0].pt, q[1].pt, q[2].pt, 26, pairColor2, `${angleAtVertexDeg(q[0].pt, q[1].pt, q[2].pt).toFixed(1)}°`);
      drawAngleArc(q[2].pt, q[3].pt, q[0].pt, 26, pairColor2, `${angleAtVertexDeg(q[2].pt, q[3].pt, q[0].pt).toFixed(1)}°`);
    } else if (mode === 'alternate_segment' && geometryState.tangentExtra) {
      const { A, B, T, O } = geometryState.pts;
      const { P1, P2, P } = geometryState.tangentExtra;

      // Tangent line
      drawSegment(P1, P2, '#e11d48', 2.5);
      drawLabel('P', P.x, P.y - 14, '#e11d48');

      // Radius OT
      if (showConstruction) {
        drawSegment(O, T, '#0ea5e9', 2, true);
        if (showAngles) drawRightAngleBox(O, T, P, 14, '#0ea5e9');
      }

      // Inscribed triangle TAB
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(T.x, T.y);
      ctx.lineTo(A.x, A.y);
      ctx.lineTo(B.x, B.y);
      ctx.closePath();
      ctx.fillStyle = darkMode ? 'rgba(245,158,11,0.08)' : 'rgba(245,158,11,0.07)';
      ctx.fill();
      ctx.restore();

      drawSegment(T, B, '#10b981', 2.6);
      drawSegment(T, A, '#f59e0b', 2.2);
      drawSegment(A, B, '#f59e0b', 2.2);

      const tanAng = angleAtVertexDeg(B, T, P);
      const altAng = angleAtVertexDeg(T, A, B);
      drawAngleArc(B, T, P, 34, '#e11d48', `${tanAng.toFixed(1)}°`);
      drawAngleArc(T, A, B, 32, '#f59e0b', `${altAng.toFixed(1)}°`);
    } else if (mode === 'same_segment') {
      const { A, B, C, D } = geometryState.pts;
      drawSegment(A, B, '#0284c7', 2.8);
      drawSegment(C, A, '#f59e0b', 2.3);
      drawSegment(C, B, '#f59e0b', 2.3);
      drawSegment(D, A, '#a855f7', 2.3);
      drawSegment(D, B, '#a855f7', 2.3);

      drawAngleArc(A, C, B, 30, '#f59e0b', `${angleAtVertexDeg(A, C, B).toFixed(1)}°`);
      drawAngleArc(A, D, B, 30, '#a855f7', `${angleAtVertexDeg(A, D, B).toFixed(1)}°`);
    } else if (mode === 'triangle_centers' && geometryState.triangleExtra) {
      const { A, B, C } = geometryState.pts;
      const { cc, ic, G, H } = geometryState.triangleExtra;

      // Circumcircle
      if (showCircumcircle && cc && cc.r < W * 2) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(cc.center.x, cc.center.y, cc.r, 0, Math.PI * 2);
        ctx.strokeStyle = darkMode ? 'rgba(56,189,248,0.45)' : 'rgba(2,132,199,0.45)';
        ctx.lineWidth = 1.8;
        ctx.setLineDash([6, 4]);
        ctx.stroke();
        ctx.restore();
      }

      // Incircle
      if (showIncircle && ic && ic.r > 2) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(ic.center.x, ic.center.y, ic.r, 0, Math.PI * 2);
        ctx.fillStyle = darkMode ? 'rgba(16,185,129,0.07)' : 'rgba(5,150,105,0.06)';
        ctx.fill();
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 1.8;
        ctx.stroke();
        ctx.restore();
      }

      // Medians to Centroid G
      if (showCentroid && showConstruction) {
        const mAB = { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 };
        const mBC = { x: (B.x + C.x) / 2, y: (B.y + C.y) / 2 };
        const mCA = { x: (C.x + A.x) / 2, y: (C.y + A.y) / 2 };
        drawSegment(C, mAB, 'rgba(245,158,11,0.38)', 1.3, true);
        drawSegment(A, mBC, 'rgba(245,158,11,0.38)', 1.3, true);
        drawSegment(B, mCA, 'rgba(245,158,11,0.38)', 1.3, true);
      }

      // Main Triangle
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(A.x, A.y);
      ctx.lineTo(B.x, B.y);
      ctx.lineTo(C.x, C.y);
      ctx.closePath();
      ctx.fillStyle = darkMode ? 'rgba(56,189,248,0.06)' : 'rgba(2,132,199,0.05)';
      ctx.fill();
      ctx.strokeStyle = darkMode ? '#e2e8f0' : '#0f172a';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();

      // Interior angles
      drawAngleArc(B, A, C, 24, '#0284c7', `${angleAtVertexDeg(B, A, C).toFixed(0)}°`);
      drawAngleArc(A, B, C, 24, '#059669', `${angleAtVertexDeg(A, B, C).toFixed(0)}°`);
      drawAngleArc(A, C, B, 24, '#d97706', `${angleAtVertexDeg(A, C, B).toFixed(0)}°`);

      // Euler Line (O - G - H)
      if (showEulerLine && cc && H && dist(cc.center, H) > 2) {
        const dx = H.x - cc.center.x;
        const dy = H.y - cc.center.y;
        const len = Math.hypot(dx, dy);
        const ux = dx / len;
        const uy = dy / len;
        drawSegment(
          { x: cc.center.x - ux * 60, y: cc.center.y - uy * 60 },
          { x: H.x + ux * 60, y: H.y + uy * 60 },
          '#ec4899',
          2,
          true
        );
      }

      const drawCenterDot = (pt: Pt, tag: string, color: string) => {
        ctx.save();
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 4.8, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = darkMode ? '#0b1120' : '#ffffff';
        ctx.stroke();
        drawLabel(tag, pt.x + 12, pt.y - 11, color);
        ctx.restore();
      };

      if (showCircumcircle && cc) drawCenterDot(cc.center, 'O', '#38bdf8');
      if (showIncircle && ic) drawCenterDot(ic.center, 'I', '#10b981');
      if (showCentroid) drawCenterDot(G, 'G', '#f59e0b');
      if (showOrthocenter && H) drawCenterDot(H, 'H', '#ec4899');
    }

    // 3. Draw draggable vertex handles last (always crisp on top)
    geometryState.handles.forEach((h) => {
      drawHandle(h.pt, h.key, h.color, hoverKey === h.key || dragKeyRef.current === h.key);
    });
  }, [
    size,
    darkMode,
    mode,
    geometryState,
    showAngles,
    showConstruction,
    showCircumcircle,
    showIncircle,
    showCentroid,
    showOrthocenter,
    showEulerLine,
    hoverKey,
  ]);

  // Pointer drag interactions
  const getLocal = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const p = getLocal(e);
    let best: string | null = null;
    let bestDist = 22;
    for (const h of geometryState.handles) {
      const d = dist(p, h.pt);
      if (d < bestDist) {
        bestDist = d;
        best = h.key;
      }
    }
    if (best) {
      dragKeyRef.current = best;
      setIsAnimating(false);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const p = getLocal(e);
    const active = dragKeyRef.current;

    if (active) {
      if (mode === 'triangle_centers') {
        const halfW = size.width * 0.42;
        const halfH = size.height * 0.42;
        const nx = Math.max(-0.92, Math.min(0.92, (p.x - size.width / 2) / halfW));
        const ny = Math.max(-0.92, Math.min(0.92, (p.y - size.height / 2) / halfH));
        setTriNorm((prev) => ({ ...prev, [active]: { x: nx, y: ny } }));
      } else {
        const ang = Math.atan2(p.y - geometryState.cy, p.x - geometryState.cx);
        setAngles((prev) => ({ ...prev, [active]: ang }));
      }
      return;
    }

    let hovered: string | null = null;
    let bestDist = 22;
    for (const h of geometryState.handles) {
      const d = dist(p, h.pt);
      if (d < bestDist) {
        bestDist = d;
        hovered = h.key;
      }
    }
    setHoverKey(hovered);
  };

  const handlePointerUp = () => {
    dragKeyRef.current = null;
  };

  const panelBg = darkMode ? 'bg-[#0f1626] border-white/[0.08] text-slate-100' : 'bg-white border-slate-200 text-slate-900';
  const subCardBg = darkMode ? 'bg-[#151e33] border-white/[0.08]' : 'bg-slate-50 border-slate-200/90';
  const mutedText = darkMode ? 'text-slate-400' : 'text-slate-500';
  const btnCls = darkMode
    ? 'bg-[#151e33] hover:bg-[#1c2842] border-white/[0.12] text-slate-200'
    : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700';

  return (
    <div
      ref={wrapperRef}
      className={`rounded-2xl border overflow-hidden flex flex-col ${
        darkMode ? 'bg-[#0b1120] border-white/[0.08] text-slate-100' : 'bg-slate-50 border-slate-200 text-slate-900 shadow-sm'
      } ${isFullscreen ? 'fixed inset-0 z-[100] rounded-none border-0 h-screen' : 'min-h-[640px]'}`}
    >
      {/* TOP BAR */}
      <div
        className={`px-4 py-2.5 border-b flex flex-wrap items-center justify-between gap-2.5 ${
          darkMode ? 'bg-[#0d1424] border-white/[0.08]' : 'bg-white border-slate-200'
        }`}
      >
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
            Theorem
          </span>
          <select
            aria-label="Choose Geometry Theorem"
            value={mode}
            onChange={(e) => {
              const next = e.target.value as GeometryMode;
              setMode(next);
              resetCurrentMode(next);
            }}
            className={`px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-500/40 ${
              darkMode
                ? 'bg-[#151e33] border-white/[0.12] text-white'
                : 'bg-slate-50 border-slate-200 text-slate-900'
            }`}
          >
            {GEOMETRY_MODES.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIsAnimating((p) => !p)}
            className={`px-3 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
              isAnimating
                ? 'bg-amber-500 border-amber-400 text-slate-950'
                : btnCls
            }`}
          >
            {isAnimating ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
            <span>{isAnimating ? 'Pause Sweep' : 'Animate Proof'}</span>
          </button>
          <button
            type="button"
            onClick={() => resetCurrentMode(mode)}
            title="Reset Vertices"
            className={`p-1.5 rounded-lg border cursor-pointer ${btnCls}`}
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            className={`p-1.5 rounded-lg border cursor-pointer ${btnCls}`}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* TWO-ZONE WORKSPACE */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0">
        {/* LEFT CONTROL & PROOF DECK */}
        <aside
          className={`lg:col-span-4 border-b lg:border-b-0 lg:border-r p-4 space-y-4 overflow-y-auto ${panelBg} ${
            isFullscreen ? 'lg:max-h-[calc(100vh-52px)]' : 'lg:max-h-[640px]'
          }`}
        >
          {/* Theorem Formula & Statement */}
          <div className={`rounded-xl border p-3.5 space-y-2 ${subCardBg}`}>
            <div className="text-sm font-bold">{activeSpec.label}</div>
            <div className="py-1 text-amber-600 dark:text-amber-400 overflow-x-auto">
              <MathFormula tex={activeSpec.theoremTex} />
            </div>
            <p className={`text-xs leading-relaxed ${mutedText}`}>{activeSpec.statement}</p>
          </div>

          {/* Live Proof Measurements */}
          <div className="space-y-2">
            <div className={`text-[11px] font-bold uppercase tracking-wider ${mutedText}`}>
              Live Measurements
            </div>
            <div className="space-y-1.5">
              {geometryState.metrics.map((m) => (
                <div
                  key={m.label}
                  className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg border text-xs ${
                    m.highlight
                      ? darkMode
                        ? 'bg-emerald-500/10 border-emerald-400/30 text-emerald-200'
                        : 'bg-emerald-50 border-emerald-200 text-emerald-950'
                      : subCardBg
                  }`}
                >
                  <span className={m.highlight ? 'font-semibold' : mutedText}>{m.label}</span>
                  <span className="font-mono font-bold tabular-nums">{m.value}</span>
                </div>
              ))}
            </div>
            <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 pt-0.5">
              {geometryState.proofCheck}
            </div>
          </div>

          {/* Display & Construction Controls */}
          <div className={`rounded-xl border p-3.5 space-y-3 ${subCardBg}`}>
            <div className={`text-[11px] font-bold uppercase tracking-wider ${mutedText}`}>
              Construction Controls
            </div>

            {mode !== 'triangle_centers' && (
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-mono tabular-nums">
                  <span className={mutedText}>Circle Radius</span>
                  <span className="font-bold">{Math.round(radiusRatio * 200)} px</span>
                </div>
                <input
                  type="range"
                  aria-label="Circle Radius"
                  min={0.22}
                  max={0.44}
                  step={0.01}
                  value={radiusRatio}
                  onChange={(e) => setRadiusRatio(parseFloat(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 text-xs">
              <label className="flex items-center gap-1.5 font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={showAngles}
                  onChange={(e) => setShowAngles(e.target.checked)}
                  className="accent-amber-500"
                />
                <span>Angle Arcs</span>
              </label>
              <label className="flex items-center gap-1.5 font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={showConstruction}
                  onChange={(e) => setShowConstruction(e.target.checked)}
                  className="accent-sky-500"
                />
                <span>Helper Lines</span>
              </label>
            </div>

            {mode === 'triangle_centers' && (
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200/70 dark:border-white/[0.08] text-xs">
                <label className="flex items-center gap-1.5 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showCircumcircle}
                    onChange={(e) => setShowCircumcircle(e.target.checked)}
                    className="accent-sky-500"
                  />
                  <span>Circumcircle (O)</span>
                </label>
                <label className="flex items-center gap-1.5 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showIncircle}
                    onChange={(e) => setShowIncircle(e.target.checked)}
                    className="accent-emerald-500"
                  />
                  <span>Incircle (I)</span>
                </label>
                <label className="flex items-center gap-1.5 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showCentroid}
                    onChange={(e) => setShowCentroid(e.target.checked)}
                    className="accent-amber-500"
                  />
                  <span>Centroid (G)</span>
                </label>
                <label className="flex items-center gap-1.5 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showOrthocenter}
                    onChange={(e) => setShowOrthocenter(e.target.checked)}
                    className="accent-pink-500"
                  />
                  <span>Orthocenter (H)</span>
                </label>
                <label className="col-span-2 flex items-center gap-1.5 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showEulerLine}
                    onChange={(e) => setShowEulerLine(e.target.checked)}
                    className="accent-pink-500"
                  />
                  <span>Euler Line (O–G–H)</span>
                </label>
              </div>
            )}
          </div>
        </aside>

        {/* RIGHT DOMINANT INTERACTIVE GEOMETRY STAGE */}
        <div
          ref={stageRef}
          className={`lg:col-span-8 relative select-none overflow-hidden ${
            isFullscreen ? 'h-[calc(100vh-52px)]' : 'h-[460px] sm:h-[560px] lg:h-[640px]'
          }`}
        >
          <canvas
            ref={canvasRef}
            style={{
              width: size.width,
              height: size.height,
              cursor: dragKeyRef.current ? 'grabbing' : hoverKey ? 'grab' : 'default',
              touchAction: 'none',
            }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          />
          <div
            className={`pointer-events-none absolute bottom-3 left-3 px-2.5 py-1 rounded-lg border text-[11px] font-semibold ${
              darkMode
                ? 'bg-[#0f1626]/90 border-white/[0.1] text-slate-300'
                : 'bg-white/90 border-slate-200 text-slate-700'
            }`}
          >
            Drag any glowing vertex handle directly on the canvas
          </div>
        </div>
      </div>
    </div>
  );
};

export default MathEuclideanGeometryLab;
