import React, { useEffect, useRef, useState } from 'react';
import {
  type AngleUnit,
  clipPolygonHalfPlane,
  type CompiledExpression,
  computePolygonAreaAndCentroid,
  type CurveInsights,
  EPS,
  fmtNum,
  formatPiMultiple,
  type KeyPoint,
  type LPSystemAnalysis,
  niceGridStep,
  numericalDerivative,
  type Point2D,
} from './smartMathEngine';

export interface SmartMathCanvasProps {
  darkMode: boolean;
  expressions: CompiledExpression[];
  selectedExprId: string | null;
  params: Record<string, number>;
  angleUnit: AngleUnit;
  viewCenter: Point2D;
  pxPerUnit: number;
  onChangeView: (center: Point2D, pxPerUnit: number) => void;
  showGrid: boolean;
  showKeyPoints: boolean;
  showTableDots: boolean;
  tablePoints: Point2D[];
  keyPoints: KeyPoint[];
  selectedInsights: CurveInsights | null;
  pinnedPoint: KeyPoint | null;
  onSelectPinnedPoint: (pt: KeyPoint | null) => void;
  onHoverMathChange: (pt: Point2D | null) => void;
  // Relations vs Linear Programming mode (strictly separated)
  inequalityMode: 'relation' | 'lp';
  lpAnalysis: LPSystemAnalysis | null;
  lpUnwantedMode: boolean;
  lpObjP: number;
  lpObjQ: number;
  showLpObjective: boolean;
  // Calculus options
  calculusEnabled: boolean;
  showTangent: boolean;
  showNormal: boolean;
  showDerivativeCurve: boolean;
  showIntegral: boolean;
  calcX0: number;
  calcIntA: number;
  calcIntB: number;
  onChangeCalcX0: (x0: number) => void;
  onChangeCalcIntA: (a: number) => void;
  onChangeCalcIntB: (b: number) => void;
  // Unit circle overlay
  showUnitCircle: boolean;
  unitAngleDeg: number;
  onChangeUnitAngleDeg: (deg: number) => void;
  // Direct canvas dragging of parametric points (a, b)
  onUpdateParams?: (updates: Record<string, number>) => void;
  // Canvas resize callback to inform parent viewport bounds
  onViewportBoundsChange?: (bounds: { xMin: number; xMax: number; yMin: number; yMax: number }) => void;
}

type DragTarget =
  | { kind: 'pan'; startScreenX: number; startScreenY: number; startCenter: Point2D }
  | { kind: 'tangent' }
  | { kind: 'intA' }
  | { kind: 'intB' }
  | { kind: 'unitCircle' }
  | { kind: 'paramPoint'; xParam?: string; yParam?: string };

export const SmartMathCanvas: React.FC<SmartMathCanvasProps> = ({
  darkMode,
  expressions,
  selectedExprId,
  params,
  angleUnit,
  viewCenter,
  pxPerUnit,
  onChangeView,
  showGrid,
  showKeyPoints,
  showTableDots,
  tablePoints,
  keyPoints,
  selectedInsights,
  pinnedPoint,
  onSelectPinnedPoint,
  onHoverMathChange,
  inequalityMode,
  lpAnalysis,
  lpUnwantedMode,
  lpObjP,
  lpObjQ,
  showLpObjective,
  calculusEnabled,
  showTangent,
  showNormal,
  showDerivativeCurve,
  showIntegral,
  calcX0,
  calcIntA,
  calcIntB,
  onChangeCalcX0,
  onChangeCalcIntA,
  onChangeCalcIntB,
  showUnitCircle,
  unitAngleDeg,
  onChangeUnitAngleDeg,
  onUpdateParams,
  onViewportBoundsChange,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [size, setSize] = useState({ width: 760, height: 520 });
  const [hoverSnap, setHoverSnap] = useState<{
    x: number;
    y: number;
    label: string;
    color: string;
    isKey?: boolean;
  } | null>(null);
  const [cursorStyle, setCursorStyle] = useState<string>('crosshair');

  const dragRef = useRef<DragTarget | null>(null);
  const movedRef = useRef<boolean>(false);
  const pointersRef = useRef<Map<number, { sx: number; sy: number }>>(new Map());
  const pinchRef = useRef<{
    dist: number;
    midX: number;
    midY: number;
    startPx: number;
    startPxX: number;
    startPxY: number;
    startCenter: Point2D;
  } | null>(null);

  const hasPolar = expressions.some((e) => e.visible && e.kind === 'polar');
  const hasTrig = expressions.some((e) => e.visible && e.hasTrig);
  const pxPerUnitX = hasTrig && angleUnit === 'deg' && !hasPolar ? pxPerUnit / 60 : pxPerUnit;
  const pxPerUnitY = pxPerUnit;

  // Observe container dimensions
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const sync = () => {
      const w = Math.max(280, Math.floor(el.clientWidth));
      const h = Math.max(320, Math.floor(el.clientHeight));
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

  // Notify parent of math bounds when viewport changes
  useEffect(() => {
    if (!onViewportBoundsChange) return;
    const halfW = size.width / (2 * pxPerUnitX);
    const halfH = size.height / (2 * pxPerUnitY);
    onViewportBoundsChange({
      xMin: viewCenter.x - halfW,
      xMax: viewCenter.x + halfW,
      yMin: viewCenter.y - halfH,
      yMax: viewCenter.y + halfH,
    });
  }, [size.width, size.height, viewCenter.x, viewCenter.y, pxPerUnitX, pxPerUnitY, onViewportBoundsChange]);

  const toScreenX = (mx: number) => size.width / 2 + (mx - viewCenter.x) * pxPerUnitX;
  const toScreenY = (my: number) => size.height / 2 - (my - viewCenter.y) * pxPerUnitY;
  const toMathX = (sx: number) => viewCenter.x + (sx - size.width / 2) / pxPerUnitX;
  const toMathY = (sy: number) => viewCenter.y - (sy - size.height / 2) / pxPerUnitY;

  const selectedExplicit = expressions.find(
    (e) => e.id === selectedExprId && e.visible && e.kind === 'explicit' && e.evalExplicit
  ) || expressions.find((e) => e.visible && e.kind === 'explicit' && e.evalExplicit);

  // Unit circle overlay geometry (top-left compact circular widget inside canvas)
  const ucCenterX = 96;
  const ucCenterY = 96;
  const ucRadius = 60;

  // ============================================================================
  // MAIN CANVAS RENDER LOOP
  // ============================================================================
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

    const sxFn = (mx: number) => W / 2 + (mx - viewCenter.x) * pxPerUnitX;
    const syFn = (my: number) => H / 2 - (my - viewCenter.y) * pxPerUnitY;

    const xMin = viewCenter.x - W / (2 * pxPerUnitX);
    const xMax = viewCenter.x + W / (2 * pxPerUnitX);
    const yMin = viewCenter.y - H / (2 * pxPerUnitY);
    const yMax = viewCenter.y + H / (2 * pxPerUnitY);

    // 1. Clean high-contrast studio background
    ctx.fillStyle = darkMode ? '#0b1120' : '#f8fafc';
    ctx.fillRect(0, 0, W, H);

    const drawLabel = (
      text: string,
      sx: number,
      sy: number,
      color: string,
      align: CanvasTextAlign = 'left',
      font = '600 11px "Plus Jakarta Sans", system-ui, sans-serif'
    ) => {
      ctx.save();
      ctx.font = font;
      ctx.textAlign = align;
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = darkMode ? 'rgba(11,17,32,0.92)' : 'rgba(248,250,252,0.95)';
      ctx.strokeText(text, sx, sy);
      ctx.fillStyle = color;
      ctx.fillText(text, sx, sy);
      ctx.restore();
    };

    const drawDot = (
      mx: number,
      my: number,
      fillHex: string,
      radius = 4.8,
      label?: string,
      offsetX = 10,
      offsetY = -10,
      ring = false
    ) => {
      const sx = sxFn(mx);
      const sy = syFn(my);
      if (sx < -24 || sx > W + 24 || sy < -24 || sy > H + 24) return;
      ctx.save();
      if (ring) {
        ctx.beginPath();
        ctx.arc(sx, sy, radius + 4, 0, Math.PI * 2);
        ctx.fillStyle = darkMode ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.08)';
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(sx, sy, radius, 0, Math.PI * 2);
      ctx.fillStyle = fillHex;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = darkMode ? '#0b1120' : '#ffffff';
      ctx.stroke();
      if (label) {
        drawLabel(label, sx + offsetX, sy + offsetY, fillHex);
      }
      ctx.restore();
    };

    // 2. Adaptive Grid
    let stepX = niceGridStep(xMax - xMin);
    if (hasTrig && !hasPolar) {
      if (angleUnit === 'deg') {
        const span = xMax - xMin;
        stepX = span > 700 ? 180 : span > 260 ? 90 : 45;
      } else {
        const span = xMax - xMin;
        stepX = span > 15 ? Math.PI : Math.PI / 2;
      }
    }
    const stepY = niceGridStep(yMax - yMin);

    if (showGrid) {
      const minorX = stepX / 2;
      const minorY = stepY / 2;

      ctx.lineWidth = 1;
      ctx.strokeStyle = darkMode ? 'rgba(148,163,184,0.06)' : 'rgba(15,23,42,0.045)';
      for (let x = Math.floor(xMin / minorX) * minorX; x <= xMax + minorX; x += minorX) {
        const sx = sxFn(x);
        ctx.beginPath();
        ctx.moveTo(sx, 0);
        ctx.lineTo(sx, H);
        ctx.stroke();
      }
      for (let y = Math.floor(yMin / minorY) * minorY; y <= yMax + minorY; y += minorY) {
        const sy = syFn(y);
        ctx.beginPath();
        ctx.moveTo(0, sy);
        ctx.lineTo(W, sy);
        ctx.stroke();
      }

      ctx.strokeStyle = darkMode ? 'rgba(148,163,184,0.16)' : 'rgba(15,23,42,0.11)';
      for (let x = Math.floor(xMin / stepX) * stepX; x <= xMax + stepX; x += stepX) {
        const sx = sxFn(x);
        ctx.beginPath();
        ctx.moveTo(sx, 0);
        ctx.lineTo(sx, H);
        ctx.stroke();
      }
      for (let y = Math.floor(yMin / stepY) * stepY; y <= yMax + stepY; y += stepY) {
        const sy = syFn(y);
        ctx.beginPath();
        ctx.moveTo(0, sy);
        ctx.lineTo(W, sy);
        ctx.stroke();
      }

      // Auto Polar Rings when a polar expression is present
      if (hasPolar) {
        const ox = sxFn(0);
        const oy = syFn(0);
        const maxR = Math.ceil(Math.hypot(xMax - xMin, yMax - yMin));
        ctx.save();
        ctx.strokeStyle = darkMode ? 'rgba(56,189,248,0.18)' : 'rgba(2,132,199,0.14)';
        ctx.lineWidth = 1;
        for (let r = stepY; r <= maxR; r += stepY) {
          ctx.beginPath();
          ctx.arc(ox, oy, r * pxPerUnitY, 0, Math.PI * 2);
          ctx.stroke();
        }
        for (let deg = 0; deg < 360; deg += 30) {
          const rad = (deg * Math.PI) / 180;
          ctx.beginPath();
          ctx.moveTo(ox, oy);
          ctx.lineTo(ox + Math.cos(rad) * maxR * pxPerUnitY, oy - Math.sin(rad) * maxR * pxPerUnitY);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    // 3. Relations (Wanted Region Shading) OR Linear Programming (Strictly Separate)
    const handledLinearIds = new Set<string>();
    const visibleInequalities = expressions.filter(
      (e) => e.visible && e.kind === 'inequality' && e.evalImplicit
    );

    if (inequalityMode === 'lp' && lpAnalysis && lpAnalysis.active.length > 0) {
      const viewPoly: Point2D[] = [
        { x: xMin - 1, y: yMin - 1 },
        { x: xMax + 1, y: yMin - 1 },
        { x: xMax + 1, y: yMax + 1 },
        { x: xMin - 1, y: yMax + 1 },
      ];

      lpAnalysis.active.forEach((ct, idx) => {
        handledLinearIds.add(ct.id);

        if (lpUnwantedMode) {
          // NECTA Linear Programming style: hatch UNWANTED half-plane so feasible region R stays crisp & clear
          const unwantedPoly =
            ct.op === '<=' || ct.op === '<'
              ? clipPolygonHalfPlane(viewPoly, -ct.a, -ct.b, -ct.c)
              : clipPolygonHalfPlane(viewPoly, ct.a, ct.b, ct.c);

          if (unwantedPoly.length >= 3) {
            ctx.save();
            ctx.beginPath();
            unwantedPoly.forEach((pt, i) => {
              if (i === 0) ctx.moveTo(sxFn(pt.x), syFn(pt.y));
              else ctx.lineTo(sxFn(pt.x), syFn(pt.y));
            });
            ctx.closePath();
            ctx.fillStyle = darkMode ? 'rgba(244,63,94,0.09)' : 'rgba(225,29,72,0.055)';
            ctx.fill();
            ctx.clip();

            const angleDeg = [35, 145, 62, 118, 20, 160][idx % 6];
            const rad = (angleDeg * Math.PI) / 180;
            const cosA = Math.cos(rad);
            const sinA = Math.sin(rad);
            const diag = Math.hypot(W, H);
            ctx.strokeStyle = darkMode ? 'rgba(244,63,94,0.26)' : 'rgba(190,18,60,0.22)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            for (let d = -diag; d <= diag; d += 14) {
              const px = W / 2 + d * -sinA;
              const py = H / 2 + d * cosA;
              ctx.moveTo(px - cosA * diag, py - sinA * diag);
              ctx.lineTo(px + cosA * diag, py + sinA * diag);
            }
            ctx.stroke();
            ctx.restore();
          }
        } else {
          const wantedPoly =
            ct.op === '<=' || ct.op === '<'
              ? clipPolygonHalfPlane(viewPoly, ct.a, ct.b, ct.c)
              : clipPolygonHalfPlane(viewPoly, -ct.a, -ct.b, -ct.c);

          if (wantedPoly.length >= 3) {
            ctx.save();
            ctx.beginPath();
            wantedPoly.forEach((pt, i) => {
              if (i === 0) ctx.moveTo(sxFn(pt.x), syFn(pt.y));
              else ctx.lineTo(sxFn(pt.x), syFn(pt.y));
            });
            ctx.closePath();
            ctx.fillStyle = `${ct.color}22`;
            ctx.fill();
            ctx.restore();
          }
        }
      });

      // Highlight Feasible Region Polygon R (LP mode only)
      if (lpAnalysis.active.length >= 2 && !lpAnalysis.isEmpty) {
        let vis = lpAnalysis.feasiblePoly;
        vis = clipPolygonHalfPlane(vis, -1, 0, -xMin);
        vis = clipPolygonHalfPlane(vis, 1, 0, xMax);
        vis = clipPolygonHalfPlane(vis, 0, -1, -yMin);
        vis = clipPolygonHalfPlane(vis, 0, 1, yMax);

        if (vis.length >= 3) {
          ctx.save();
          ctx.beginPath();
          vis.forEach((p, i) => {
            if (i === 0) ctx.moveTo(sxFn(p.x), syFn(p.y));
            else ctx.lineTo(sxFn(p.x), syFn(p.y));
          });
          ctx.closePath();
          if (!lpUnwantedMode) {
            ctx.fillStyle = darkMode ? 'rgba(16,185,129,0.14)' : 'rgba(5,150,105,0.11)';
            ctx.fill();
          }
          ctx.strokeStyle = darkMode ? 'rgba(52,211,153,0.8)' : 'rgba(5,150,105,0.75)';
          ctx.lineWidth = 2.4;
          ctx.stroke();

          const { area, centroid } = computePolygonAreaAndCentroid(vis);
          if (centroid && area > 0.35) {
            drawLabel(
              'FEASIBLE (R)',
              sxFn(centroid.x),
              syFn(centroid.y),
              darkMode ? '#34d399' : '#047857',
              'center',
              '700 11px "Plus Jakarta Sans", system-ui, sans-serif'
            );
          }
          ctx.restore();
        }
      }
    } else if (inequalityMode === 'relation' && visibleInequalities.length > 0) {
      // DEDICATED RELATIONS MODE: Shade the WANTED region directly (never mixed with LP!)
      const viewPoly: Point2D[] = [
        { x: xMin - 1, y: yMin - 1 },
        { x: xMax + 1, y: yMin - 1 },
        { x: xMax + 1, y: yMax + 1 },
        { x: xMin - 1, y: yMax + 1 },
      ];

      const linearList = visibleInequalities.map((expr) => ({
        expr,
        lin: expr.linearIneq?.(params) ?? null,
      }));
      const allLinear = linearList.every((item) => item.lin !== null);

      if (allLinear) {
        // Exact analytical polygon shading for linear relations
        let commonWanted = [...viewPoly];
        linearList.forEach(({ expr, lin }) => {
          if (!lin) return;
          handledLinearIds.add(expr.id);
          const wantedPoly =
            lin.op === '<=' || lin.op === '<'
              ? clipPolygonHalfPlane(viewPoly, lin.a, lin.b, lin.c)
              : clipPolygonHalfPlane(viewPoly, -lin.a, -lin.b, -lin.c);

          commonWanted =
            lin.op === '<=' || lin.op === '<'
              ? clipPolygonHalfPlane(commonWanted, lin.a, lin.b, lin.c)
              : clipPolygonHalfPlane(commonWanted, -lin.a, -lin.b, -lin.c);

          // Soft per-relation wanted tint (subtle when 2+ relations so intersection stands out clearly)
          if (wantedPoly.length >= 3 && visibleInequalities.length > 1) {
            ctx.save();
            ctx.beginPath();
            wantedPoly.forEach((pt, i) => {
              if (i === 0) ctx.moveTo(sxFn(pt.x), syFn(pt.y));
              else ctx.lineTo(sxFn(pt.x), syFn(pt.y));
            });
            ctx.closePath();
            ctx.fillStyle = `${expr.color}16`;
            ctx.fill();
            ctx.restore();
          }
        });

        // Clip common wanted region to exact visible viewport for crisp label centroid
        let visWanted = clipPolygonHalfPlane(commonWanted, -1, 0, -xMin);
        visWanted = clipPolygonHalfPlane(visWanted, 1, 0, xMax);
        visWanted = clipPolygonHalfPlane(visWanted, 0, -1, -yMin);
        visWanted = clipPolygonHalfPlane(visWanted, 0, 1, yMax);

        if (visWanted.length >= 3) {
          ctx.save();
          ctx.beginPath();
          visWanted.forEach((p, i) => {
            if (i === 0) ctx.moveTo(sxFn(p.x), syFn(p.y));
            else ctx.lineTo(sxFn(p.x), syFn(p.y));
          });
          ctx.closePath();
          ctx.fillStyle = darkMode ? 'rgba(16,185,129,0.28)' : 'rgba(5,150,105,0.22)';
          ctx.fill();

          // Subtle clean diagonal shading lines INSIDE the wanted region
          ctx.clip();
          const diag = Math.hypot(W, H);
          const rad = (45 * Math.PI) / 180;
          const cosA = Math.cos(rad);
          const sinA = Math.sin(rad);
          ctx.strokeStyle = darkMode ? 'rgba(52,211,153,0.22)' : 'rgba(4,120,87,0.18)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          for (let d = -diag; d <= diag; d += 14) {
            const px = W / 2 + d * -sinA;
            const py = H / 2 + d * cosA;
            ctx.moveTo(px - cosA * diag, py - sinA * diag);
            ctx.lineTo(px + cosA * diag, py + sinA * diag);
          }
          ctx.stroke();
          ctx.restore();

          const { area, centroid } = computePolygonAreaAndCentroid(visWanted);
          if (centroid && area > 0.25) {
            drawLabel(
              'WANTED REGION',
              sxFn(centroid.x),
              syFn(centroid.y),
              darkMode ? '#34d399' : '#047857',
              'center',
              '700 11.5px "Plus Jakarta Sans", system-ui, sans-serif'
            );
          }
        }
      } else {
        // Mixed or nonlinear relations (e.g. y >= x^2 - 3 and y <= x + 1): shade wanted intersection richly
        visibleInequalities.forEach((e) => handledLinearIds.add(e.id));
        const cell = 5;
        let sumX = 0;
        let sumY = 0;
        let hitCount = 0;

        ctx.save();
        for (let sy = 0; sy < H; sy += cell) {
          const my = viewCenter.y - (sy + cell * 0.5 - H / 2) / pxPerUnitY;
          for (let sx = 0; sx < W; sx += cell) {
            const mx = viewCenter.x + (sx + cell * 0.5 - W / 2) / pxPerUnitX;
            let allOk = true;
            let anyOkColor: string | null = null;

            for (const expr of visibleInequalities) {
              const v = expr.evalImplicit!(mx, my, params);
              if (!Number.isFinite(v)) {
                allOk = false;
                continue;
              }
              const ok = expr.ineqOp === '<=' || expr.ineqOp === '<' ? v <= 0 : v >= 0;
              if (ok) {
                if (!anyOkColor) anyOkColor = expr.color;
              } else {
                allOk = false;
              }
            }

            if (allOk) {
              ctx.fillStyle = darkMode ? 'rgba(16,185,129,0.34)' : 'rgba(5,150,105,0.26)';
              ctx.fillRect(sx, sy, cell, cell);
              sumX += sx + cell * 0.5;
              sumY += sy + cell * 0.5;
              hitCount++;
            } else if (anyOkColor && visibleInequalities.length > 1) {
              ctx.fillStyle = `${anyOkColor}14`;
              ctx.fillRect(sx, sy, cell, cell);
            }
          }
        }
        ctx.restore();

        if (hitCount > 30) {
          drawLabel(
            'WANTED REGION',
            sumX / hitCount,
            sumY / hitCount,
            darkMode ? '#34d399' : '#047857',
            'center',
            '700 11.5px "Plus Jakarta Sans", system-ui, sans-serif'
          );
        }
      }
    }

    // Fallback for any remaining nonlinear inequality in LP mode
    for (const expr of expressions) {
      if (!expr.visible || expr.kind !== 'inequality' || !expr.evalImplicit) continue;
      if (handledLinearIds.has(expr.id)) continue;

      const cell = 6;
      ctx.save();
      ctx.fillStyle = `${expr.color}2b`;
      for (let sy = 0; sy < H; sy += cell) {
        const my = viewCenter.y - (sy + cell * 0.5 - H / 2) / pxPerUnitY;
        for (let sx = 0; sx < W; sx += cell) {
          const mx = viewCenter.x + (sx + cell * 0.5 - W / 2) / pxPerUnitX;
          const v = expr.evalImplicit(mx, my, params);
          if (!Number.isFinite(v)) continue;
          const satisfies =
            expr.ineqOp === '<=' || expr.ineqOp === '<' ? v <= 0 : v >= 0;
          if (satisfies) {
            ctx.fillRect(sx, sy, cell, cell);
          }
        }
      }
      ctx.restore();
    }

    // 4. Definite Integral Shaded Area (drawn beneath axes/curves for crispness)
    if (calculusEnabled && showIntegral && selectedExplicit?.evalExplicit) {
      const fn = (x: number) => selectedExplicit.evalExplicit!(x, params);
      const a = Math.min(calcIntA, calcIntB);
      const b = Math.max(calcIntA, calcIntB);
      if (b - a > 1e-4) {
        const steps = 160;
        const dx = (b - a) / steps;
        const y0Screen = syFn(0);

        for (let i = 0; i < steps; i++) {
          const x1 = a + i * dx;
          const x2 = x1 + dx;
          const y1 = fn(x1);
          const y2 = fn(x2);
          if (!Number.isFinite(y1) || !Number.isFinite(y2)) continue;
          if (Math.abs(y1) > 1000 || Math.abs(y2) > 1000) continue;

          const midY = 0.5 * (y1 + y2);
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(sxFn(x1), y0Screen);
          ctx.lineTo(sxFn(x1), syFn(y1));
          ctx.lineTo(sxFn(x2), syFn(y2));
          ctx.lineTo(sxFn(x2), y0Screen);
          ctx.closePath();
          ctx.fillStyle =
            midY >= 0
              ? darkMode
                ? 'rgba(14,165,233,0.28)'
                : 'rgba(2,132,199,0.22)'
              : darkMode
              ? 'rgba(244,63,94,0.26)'
              : 'rgba(225,29,72,0.18)';
          ctx.fill();
          ctx.restore();
        }
      }
    }

    // 5. Coordinate Axes + Ticks
    const ox = sxFn(0);
    const oy = syFn(0);
    const axisColor = darkMode ? '#cbd5e1' : '#0f172a';
    const tickColor = darkMode ? '#94a3b8' : '#475569';

    ctx.save();
    ctx.strokeStyle = axisColor;
    ctx.lineWidth = 1.6;
    if (oy >= -2 && oy <= H + 2) {
      ctx.beginPath();
      ctx.moveTo(0, oy);
      ctx.lineTo(W, oy);
      ctx.stroke();
      drawLabel('x', W - 12, Math.max(14, Math.min(H - 14, oy - 13)), axisColor, 'center');
    }
    if (ox >= -2 && ox <= W + 2) {
      ctx.beginPath();
      ctx.moveTo(ox, H);
      ctx.lineTo(ox, 0);
      ctx.stroke();
      drawLabel('y', Math.max(16, Math.min(W - 16, ox + 13)), 14, axisColor, 'center');
    }

    ctx.font = '600 10.5px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillStyle = tickColor;
    const clampY = Math.max(14, Math.min(H - 16, oy));
    const clampX = Math.max(26, Math.min(W - 14, ox));

    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (let x = Math.floor(xMin / stepX) * stepX; x <= xMax + stepX; x += stepX) {
      if (Math.abs(x) < 1e-6) continue;
      const sx = sxFn(x);
      if (sx < 22 || sx > W - 22) continue;
      const label =
        hasTrig && !hasPolar
          ? angleUnit === 'deg'
            ? `${fmtNum(x)}°`
            : formatPiMultiple(x)
          : fmtNum(x);
      ctx.fillText(label, sx, clampY + 6);
    }

    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (let y = Math.floor(yMin / stepY) * stepY; y <= yMax + stepY; y += stepY) {
      if (Math.abs(y) < 1e-6) continue;
      const sy = syFn(y);
      if (sy < 14 || sy > H - 14) continue;
      ctx.fillText(fmtNum(y), clampX - 7, sy);
    }

    if (ox >= 14 && ox <= W - 14 && oy >= 14 && oy <= H - 14) {
      ctx.textAlign = 'right';
      ctx.textBaseline = 'top';
      ctx.fillText('0', ox - 6, oy + 5);
    }
    ctx.restore();

    // 6. Auto-Detected Asymptote Guides for selected curve
    if (selectedInsights) {
      selectedInsights.verticalAsymptotes.forEach((va) => {
        const sx = sxFn(va);
        if (sx < -10 || sx > W + 10) return;
        ctx.save();
        ctx.strokeStyle = '#f43f5e';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.moveTo(sx, 0);
        ctx.lineTo(sx, H);
        ctx.stroke();
        ctx.restore();
        drawLabel(`x = ${fmtNum(va)}`, sx + 6, 26, '#f43f5e');
      });

      if (selectedInsights.horizontalAsymptote !== null) {
        const sy = syFn(selectedInsights.horizontalAsymptote);
        if (sy >= -10 && sy <= H + 10) {
          ctx.save();
          ctx.strokeStyle = '#10b981';
          ctx.lineWidth = 1.6;
          ctx.setLineDash([6, 5]);
          ctx.beginPath();
          ctx.moveTo(0, sy);
          ctx.lineTo(W, sy);
          ctx.stroke();
          ctx.restore();
          drawLabel(
            `y = ${fmtNum(selectedInsights.horizontalAsymptote)}`,
            W - 12,
            sy - 11,
            '#10b981',
            'right'
          );
        }
      }
    }

    // 7. Render ALL Visible Expressions
    const renderImplicitContour = (
      evalF: (x: number, y: number) => number,
      color: string,
      dashed: boolean,
      lineWidth: number
    ) => {
      const cols = Math.min(160, Math.max(96, Math.round(W / 6)));
      const rows = Math.min(130, Math.max(72, Math.round(H / 6)));
      const dx = (xMax - xMin) / cols;
      const dy = (yMax - yMin) / rows;

      const grid = new Float64Array((cols + 1) * (rows + 1));
      for (let r = 0; r <= rows; r++) {
        const y = yMin + r * dy;
        const rowOff = r * (cols + 1);
        for (let c = 0; c <= cols; c++) {
          const x = xMin + c * dx;
          grid[rowOff + c] = evalF(x, y);
        }
      }

      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      if (dashed) ctx.setLineDash([7, 5]);
      ctx.beginPath();

      const interp = (v1: number, v2: number) => {
        const denom = v1 - v2;
        if (Math.abs(denom) < 1e-12) return 0.5;
        return Math.max(0, Math.min(1, v1 / denom));
      };

      for (let r = 0; r < rows; r++) {
        const y0 = yMin + r * dy;
        const y1 = y0 + dy;
        const r0 = r * (cols + 1);
        const r1 = (r + 1) * (cols + 1);

        for (let c = 0; c < cols; c++) {
          const v00 = grid[r0 + c];
          const v10 = grid[r0 + c + 1];
          const v11 = grid[r1 + c + 1];
          const v01 = grid[r1 + c];
          if (!Number.isFinite(v00) || !Number.isFinite(v10) || !Number.isFinite(v11) || !Number.isFinite(v01)) {
            continue;
          }
          // Skip huge discontinuity jumps
          const maxAbs = Math.max(Math.abs(v00), Math.abs(v10), Math.abs(v11), Math.abs(v01));
          if (maxAbs > 1e5) continue;

          const x0 = xMin + c * dx;
          const x1 = x0 + dx;

          const pts: Array<[number, number]> = [];
          if ((v00 <= 0 && v10 > 0) || (v00 > 0 && v10 <= 0)) {
            const t = interp(v00, v10);
            pts.push([x0 + t * dx, y0]);
          }
          if ((v10 <= 0 && v11 > 0) || (v10 > 0 && v11 <= 0)) {
            const t = interp(v10, v11);
            pts.push([x1, y0 + t * dy]);
          }
          if ((v01 <= 0 && v11 > 0) || (v01 > 0 && v11 <= 0)) {
            const t = interp(v01, v11);
            pts.push([x0 + t * dx, y1]);
          }
          if ((v00 <= 0 && v01 > 0) || (v00 > 0 && v01 <= 0)) {
            const t = interp(v00, v01);
            pts.push([x0, y0 + t * dy]);
          }

          if (pts.length === 2) {
            ctx.moveTo(sxFn(pts[0][0]), syFn(pts[0][1]));
            ctx.lineTo(sxFn(pts[1][0]), syFn(pts[1][1]));
          } else if (pts.length === 4) {
            ctx.moveTo(sxFn(pts[0][0]), syFn(pts[0][1]));
            ctx.lineTo(sxFn(pts[1][0]), syFn(pts[1][1]));
            ctx.moveTo(sxFn(pts[2][0]), syFn(pts[2][1]));
            ctx.lineTo(sxFn(pts[3][0]), syFn(pts[3][1]));
          }
        }
      }
      ctx.stroke();
      ctx.restore();
    };

    for (const expr of expressions) {
      if (!expr.visible) continue;
      const isSelected = expr.id === selectedExprId;

      if (expr.kind === 'explicit' && expr.evalExplicit) {
        const samples = Math.min(900, Math.max(420, Math.round(W * 1.15)));
        const ySpan = yMax - yMin;

        ctx.save();
        ctx.strokeStyle = expr.color;
        ctx.lineWidth = isSelected ? 3.1 : 2.3;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.beginPath();

        let penDown = false;
        let prevY = 0;

        for (let i = 0; i <= samples; i++) {
          const mx = xMin + ((xMax - xMin) * i) / samples;
          const my = expr.evalExplicit(mx, params);
          if (!Number.isFinite(my) || Math.abs(my - viewCenter.y) > ySpan * 3.5) {
            penDown = false;
            continue;
          }
          if (penDown && Math.abs(my - prevY) > ySpan * 1.15) {
            penDown = false;
          }
          const sx = sxFn(mx);
          const sy = syFn(my);
          if (!penDown) {
            ctx.moveTo(sx, sy);
            penDown = true;
          } else {
            ctx.lineTo(sx, sy);
          }
          prevY = my;
        }
        ctx.stroke();
        ctx.restore();
      } else if (expr.kind === 'implicit' && expr.evalImplicit) {
        renderImplicitContour(
          (x, y) => expr.evalImplicit!(x, y, params),
          expr.color,
          false,
          isSelected ? 3 : 2.3
        );
      } else if (expr.kind === 'inequality' && expr.evalImplicit) {
        const isStrict = expr.ineqOp === '<' || expr.ineqOp === '>';
        // Fast exact straight line if linear, otherwise marching squares contour
        const lin = expr.linearIneq?.(params);
        if (lin) {
          let pA: Point2D;
          let pB: Point2D;
          if (Math.abs(lin.b) > Math.abs(lin.a)) {
            pA = { x: xMin - 2, y: (lin.c - lin.a * (xMin - 2)) / lin.b };
            pB = { x: xMax + 2, y: (lin.c - lin.a * (xMax + 2)) / lin.b };
          } else {
            pA = { x: (lin.c - lin.b * (yMin - 2)) / lin.a, y: yMin - 2 };
            pB = { x: (lin.c - lin.b * (yMax + 2)) / lin.a, y: yMax + 2 };
          }
          ctx.save();
          ctx.strokeStyle = expr.color;
          ctx.lineWidth = isSelected ? 2.8 : 2.1;
          if (isStrict) ctx.setLineDash([7, 5]);
          ctx.beginPath();
          ctx.moveTo(sxFn(pA.x), syFn(pA.y));
          ctx.lineTo(sxFn(pB.x), syFn(pB.y));
          ctx.stroke();
          ctx.restore();
        } else {
          renderImplicitContour(
            (x, y) => expr.evalImplicit!(x, y, params),
            expr.color,
            isStrict,
            isSelected ? 2.8 : 2.1
          );
        }
      } else if (expr.kind === 'polar' && expr.evalPolar) {
        ctx.save();
        ctx.strokeStyle = expr.color;
        ctx.lineWidth = isSelected ? 3 : 2.4;
        ctx.beginPath();
        const steps = 720;
        const maxTheta = Math.PI * 4;
        let started = false;
        for (let i = 0; i <= steps; i++) {
          const th = (i / steps) * maxTheta;
          const r = expr.evalPolar(th, params);
          if (!Number.isFinite(r) || Math.abs(r) > 200) {
            started = false;
            continue;
          }
          const mx = r * Math.cos(th);
          const my = r * Math.sin(th);
          const sx = sxFn(mx);
          const sy = syFn(my);
          if (!started) {
            ctx.moveTo(sx, sy);
            started = true;
          } else {
            ctx.lineTo(sx, sy);
          }
        }
        ctx.stroke();
        ctx.restore();
      } else if (expr.kind === 'point' && expr.evalPoint) {
        const pt = expr.evalPoint(params);
        if (pt) {
          const isDraggable = Boolean(expr.draggablePointParams && onUpdateParams);
          if (isDraggable) {
            const psx = sxFn(pt.x);
            const psy = syFn(pt.y);
            ctx.save();
            ctx.beginPath();
            ctx.arc(psx, psy, 11, 0, Math.PI * 2);
            ctx.strokeStyle = expr.color;
            ctx.lineWidth = 1.4;
            ctx.setLineDash([3, 3]);
            ctx.stroke();
            ctx.restore();
          }
          drawDot(
            pt.x,
            pt.y,
            expr.color,
            isDraggable ? 6.5 : 5.5,
            `(${fmtNum(pt.x)}, ${fmtNum(pt.y)})`,
            12,
            -12,
            true
          );
        }
      }
    }

    // 8. Linear Programming Objective Line & Corner Points (ONLY in LP mode — never mixed with Relations!)
    if (inequalityMode === 'lp' && lpAnalysis && lpAnalysis.active.length >= 2) {
      if (showLpObjective && lpAnalysis.optimal && (Math.abs(lpObjP) > EPS || Math.abs(lpObjQ) > EPS)) {
        const zStar = lpAnalysis.optimal.z;
        let oA: Point2D;
        let oB: Point2D;
        if (Math.abs(lpObjQ) > Math.abs(lpObjP)) {
          oA = { x: xMin - 2, y: (zStar - lpObjP * (xMin - 2)) / lpObjQ };
          oB = { x: xMax + 2, y: (zStar - lpObjP * (xMax + 2)) / lpObjQ };
        } else {
          oA = { x: (zStar - lpObjQ * (yMin - 2)) / lpObjP, y: yMin - 2 };
          oB = { x: (zStar - lpObjQ * (yMax + 2)) / lpObjP, y: yMax + 2 };
        }
        ctx.save();
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 2.1;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.moveTo(sxFn(oA.x), syFn(oA.y));
        ctx.lineTo(sxFn(oB.x), syFn(oB.y));
        ctx.stroke();
        ctx.restore();
      }

      lpAnalysis.corners.forEach((cp) => {
        const isOpt = lpAnalysis.optimal?.label === cp.label;
        drawDot(
          cp.x,
          cp.y,
          isOpt ? '#10b981' : '#d97706',
          isOpt ? 6.2 : 5,
          `${cp.label}(${fmtNum(cp.x)}, ${fmtNum(cp.y)})${isOpt ? ' ★' : ''}`,
          10,
          -12,
          isOpt
        );
      });
    }

    // 9. Calculus Overlays (Derivative Curve, Tangent, Normal, Draggable Handles)
    if (calculusEnabled && selectedExplicit?.evalExplicit) {
      const fn = (x: number) => selectedExplicit.evalExplicit!(x, params);

      // Optional f'(x) dashed curve
      if (showDerivativeCurve) {
        const samples = 420;
        const ySpan = yMax - yMin;
        ctx.save();
        ctx.strokeStyle = '#9333ea';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        let down = false;
        let prevDy = 0;
        for (let i = 0; i <= samples; i++) {
          const mx = xMin + ((xMax - xMin) * i) / samples;
          const dy = numericalDerivative(fn, mx);
          if (!Number.isFinite(dy) || Math.abs(dy - viewCenter.y) > ySpan * 3) {
            down = false;
            continue;
          }
          if (down && Math.abs(dy - prevDy) > ySpan * 1.2) down = false;
          if (!down) {
            ctx.moveTo(sxFn(mx), syFn(dy));
            down = true;
          } else {
            ctx.lineTo(sxFn(mx), syFn(dy));
          }
          prevDy = dy;
        }
        ctx.stroke();
        ctx.restore();
      }

      // Draggable integral bound vertical guides & handles on x-axis
      if (showIntegral) {
        [
          { val: calcIntA, tag: 'a' },
          { val: calcIntB, tag: 'b' },
        ].forEach(({ val, tag }) => {
          const sx = sxFn(val);
          const yVal = fn(val);
          ctx.save();
          ctx.strokeStyle = '#0284c7';
          ctx.lineWidth = 1.6;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(sx, syFn(0));
          ctx.lineTo(sx, Number.isFinite(yVal) ? syFn(yVal) : syFn(0));
          ctx.stroke();
          ctx.restore();
          drawDot(val, 0, '#0284c7', 6.5, `${tag} = ${fmtNum(val)}`, 0, 18, true);
        });
      }

      // Tangent & Normal lines at draggable x0
      const y0 = fn(calcX0);
      const slope = numericalDerivative(fn, calcX0);
      if (Number.isFinite(y0) && Number.isFinite(slope)) {
        if (showTangent) {
          ctx.save();
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 2.3;
          ctx.beginPath();
          ctx.moveTo(sxFn(xMin - 2), syFn(y0 + slope * (xMin - 2 - calcX0)));
          ctx.lineTo(sxFn(xMax + 2), syFn(y0 + slope * (xMax + 2 - calcX0)));
          ctx.stroke();
          ctx.restore();
        }
        if (showNormal) {
          ctx.save();
          ctx.strokeStyle = '#ec4899';
          ctx.lineWidth = 1.8;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          if (Math.abs(slope) < 1e-4) {
            ctx.moveTo(sxFn(calcX0), 0);
            ctx.lineTo(sxFn(calcX0), H);
          } else {
            const nm = -1 / slope;
            ctx.moveTo(sxFn(xMin - 2), syFn(y0 + nm * (xMin - 2 - calcX0)));
            ctx.lineTo(sxFn(xMax + 2), syFn(y0 + nm * (xMax + 2 - calcX0)));
          }
          ctx.stroke();
          ctx.restore();
        }
        if (showTangent || showNormal) {
          drawDot(
            calcX0,
            y0,
            '#f59e0b',
            7,
            `P(${fmtNum(calcX0)}, ${fmtNum(y0)}) · m=${fmtNum(slope)}`,
            12,
            -14,
            true
          );
        }
      }
    }

    // 10. Table of Values Dots
    if (showTableDots && tablePoints.length > 0) {
      const col = selectedExplicit?.color || '#2563eb';
      tablePoints.forEach((pt) => {
        if (Number.isFinite(pt.y)) {
          drawDot(pt.x, pt.y, col, 4);
        }
      });
    }

    // 11. Auto-Detected Key Points (Roots, y-Intercept, Extrema, Intersections)
    if (showKeyPoints) {
      keyPoints.forEach((kp) => {
        const isPinned = pinnedPoint?.id === kp.id;
        drawDot(
          kp.x,
          kp.y,
          kp.color,
          isPinned ? 6.5 : 4.8,
          isPinned ? `${kp.label}` : undefined,
          10,
          -12,
          isPinned
        );
      });
    }

    // 12. Hover Snap Crosshair + Coordinate Badge
    if (hoverSnap) {
      const sx = sxFn(hoverSnap.x);
      const sy = syFn(hoverSnap.y);
      ctx.save();
      ctx.strokeStyle = darkMode ? 'rgba(148,163,184,0.35)' : 'rgba(15,23,42,0.22)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx, H);
      ctx.moveTo(0, sy);
      ctx.lineTo(W, sy);
      ctx.stroke();
      ctx.restore();

      drawDot(hoverSnap.x, hoverSnap.y, hoverSnap.color, 6, undefined, 0, 0, true);

      // Crisp floating coordinate pill
      const text = hoverSnap.label;
      ctx.save();
      ctx.font = '700 11.5px "IBM Plex Mono", ui-monospace, monospace';
      const padX = 8;
      const boxW = ctx.measureText(text).width + padX * 2;
      const boxH = 24;
      const bx = Math.min(W - boxW - 8, Math.max(8, sx + 12));
      const by = Math.max(8, sy - boxH - 10);
      ctx.fillStyle = darkMode ? 'rgba(15,23,42,0.95)' : 'rgba(255,255,255,0.96)';
      ctx.strokeStyle = hoverSnap.color;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(bx, by, boxW, boxH, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = darkMode ? '#f8fafc' : '#0f172a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, bx + boxW / 2, by + boxH / 2);
      ctx.restore();
    }

    // 13. Interactive Unit Circle Mini-Stage Overlay (Absorbs Trig Unit Circle cleanly!)
    if (showUnitCircle) {
      const rad = (unitAngleDeg * Math.PI) / 180;
      const cosV = Math.cos(rad);
      const sinV = Math.sin(rad);
      const px = ucCenterX + cosV * ucRadius;
      const py = ucCenterY - sinV * ucRadius;

      ctx.save();
      // Frosted circular panel backdrop
      ctx.fillStyle = darkMode ? 'rgba(15,23,42,0.90)' : 'rgba(255,255,255,0.93)';
      ctx.strokeStyle = darkMode ? 'rgba(148,163,184,0.22)' : 'rgba(15,23,42,0.14)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(14, 14, 166, 186, 14);
      ctx.fill();
      ctx.stroke();

      // Axes inside mini unit circle
      ctx.strokeStyle = darkMode ? 'rgba(148,163,184,0.35)' : 'rgba(15,23,42,0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(ucCenterX - ucRadius - 8, ucCenterY);
      ctx.lineTo(ucCenterX + ucRadius + 8, ucCenterY);
      ctx.moveTo(ucCenterX, ucCenterY - ucRadius - 8);
      ctx.lineTo(ucCenterX, ucCenterY + ucRadius + 8);
      ctx.stroke();

      // Unit Circle ring
      ctx.strokeStyle = darkMode ? '#64748b' : '#475569';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(ucCenterX, ucCenterY, ucRadius, 0, Math.PI * 2);
      ctx.stroke();

      // Angle arc
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ucCenterX, ucCenterY, 16, 0, -rad, true);
      ctx.stroke();

      // Cos leg (violet) & Sin leg (cyan)
      ctx.strokeStyle = '#9333ea';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(ucCenterX, ucCenterY);
      ctx.lineTo(px, ucCenterY);
      ctx.stroke();

      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(px, ucCenterY);
      ctx.lineTo(px, py);
      ctx.stroke();

      // Radius arm
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(ucCenterX, ucCenterY);
      ctx.lineTo(px, py);
      ctx.stroke();

      // Draggable point P on circle
      ctx.beginPath();
      ctx.arc(px, py, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = '#f59e0b';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = darkMode ? '#0b1120' : '#ffffff';
      ctx.stroke();

      // Compact numeric readout at bottom of widget
      ctx.font = '700 10.5px "IBM Plex Mono", ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = darkMode ? '#e2e8f0' : '#0f172a';
      ctx.fillText(`θ = ${Math.round(unitAngleDeg)}°`, ucCenterX, 173);
      ctx.font = '600 10px "IBM Plex Mono", ui-monospace, monospace';
      ctx.fillStyle = '#0284c7';
      ctx.fillText(`sin ${sinV.toFixed(2)}`, ucCenterX - 38, 189);
      ctx.fillStyle = '#9333ea';
      ctx.fillText(`cos ${cosV.toFixed(2)}`, ucCenterX + 38, 189);
      ctx.restore();

      // Sync marker onto the main wave if an explicit trig curve is present!
      const waveX = angleUnit === 'deg' ? unitAngleDeg : rad;
      if (selectedExplicit?.evalExplicit && selectedExplicit.hasTrig) {
        const waveY = selectedExplicit.evalExplicit(waveX, params);
        if (Number.isFinite(waveY)) {
          drawDot(
            waveX,
            waveY,
            '#f59e0b',
            6.2,
            `(${angleUnit === 'deg' ? `${Math.round(unitAngleDeg)}°` : `${fmtNum(rad)} rad`}, ${fmtNum(waveY)})`,
            10,
            -12,
            true
          );
        }
      }
    }
  }, [
    size,
    darkMode,
    expressions,
    selectedExprId,
    selectedExplicit,
    params,
    angleUnit,
    viewCenter,
    pxPerUnit,
    pxPerUnitX,
    pxPerUnitY,
    showGrid,
    showKeyPoints,
    showTableDots,
    tablePoints,
    keyPoints,
    selectedInsights,
    pinnedPoint,
    hoverSnap,
    inequalityMode,
    lpAnalysis,
    lpUnwantedMode,
    lpObjP,
    lpObjQ,
    showLpObjective,
    calculusEnabled,
    showTangent,
    showNormal,
    showDerivativeCurve,
    showIntegral,
    calcX0,
    calcIntA,
    calcIntB,
    showUnitCircle,
    unitAngleDeg,
    hasPolar,
    hasTrig,
  ]);

  // ============================================================================
  // POINTER & WHEEL INTERACTIONS (Pan, Zoom, Handle Drag, Key Point Snap)
  // ============================================================================
  const getPointerLocal = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return { sx: e.clientX - rect.left, sy: e.clientY - rect.top };
  };

  const hitTestHandle = (sx: number, sy: number): DragTarget | null => {
    if (showUnitCircle) {
      const distUc = Math.hypot(sx - ucCenterX, sy - ucCenterY);
      if (distUc <= ucRadius + 16) return { kind: 'unitCircle' };
    }
    if (calculusEnabled && selectedExplicit?.evalExplicit) {
      if (showTangent || showNormal) {
        const y0 = selectedExplicit.evalExplicit(calcX0, params);
        if (Number.isFinite(y0) && Math.hypot(sx - toScreenX(calcX0), sy - toScreenY(y0)) < 16) {
          return { kind: 'tangent' };
        }
      }
      if (showIntegral) {
        if (Math.hypot(sx - toScreenX(calcIntA), sy - toScreenY(0)) < 15) return { kind: 'intA' };
        if (Math.hypot(sx - toScreenX(calcIntB), sy - toScreenY(0)) < 15) return { kind: 'intB' };
      }
    }
    if (onUpdateParams) {
      for (const expr of expressions) {
        if (!expr.visible || expr.kind !== 'point' || !expr.evalPoint || !expr.draggablePointParams) continue;
        const pt = expr.evalPoint(params);
        if (pt && Math.hypot(sx - toScreenX(pt.x), sy - toScreenY(pt.y)) < 16) {
          return {
            kind: 'paramPoint',
            xParam: expr.draggablePointParams.xParam ?? undefined,
            yParam: expr.draggablePointParams.yParam ?? undefined,
          };
        }
      }
    }
    return null;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { sx, sy } = getPointerLocal(e);
    movedRef.current = false;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic pointer events without capture
    }

    pointersRef.current.set(e.pointerId, { sx, sy });

    // Two-finger pinch-to-zoom initialization
    if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.max(12, Math.hypot(pts[1].sx - pts[0].sx, pts[1].sy - pts[0].sy));
      const midX = (pts[0].sx + pts[1].sx) / 2;
      const midY = (pts[0].sy + pts[1].sy) / 2;
      dragRef.current = null;
      pinchRef.current = {
        dist,
        midX,
        midY,
        startPx: pxPerUnit,
        startPxX: pxPerUnitX,
        startPxY: pxPerUnitY,
        startCenter: { ...viewCenter },
      };
      movedRef.current = true;
      return;
    }

    const handle = hitTestHandle(sx, sy);
    if (handle?.kind === 'unitCircle') {
      dragRef.current = handle;
      const deg = (Math.atan2(ucCenterY - sy, sx - ucCenterX) * 180) / Math.PI;
      onChangeUnitAngleDeg((deg + 360) % 360);
      return;
    }
    if (handle?.kind === 'tangent' || handle?.kind === 'intA' || handle?.kind === 'intB') {
      dragRef.current = handle;
      setCursorStyle('ew-resize');
      return;
    }
    if (handle?.kind === 'paramPoint') {
      dragRef.current = handle;
      setCursorStyle('move');
      return;
    }

    dragRef.current = {
      kind: 'pan',
      startScreenX: sx,
      startScreenY: sy,
      startCenter: { ...viewCenter },
    };
    setCursorStyle('grabbing');
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { sx, sy } = getPointerLocal(e);

    if (pointersRef.current.has(e.pointerId)) {
      pointersRef.current.set(e.pointerId, { sx, sy });
    }

    // Active 2-finger touch pinch-to-zoom + pan
    if (pointersRef.current.size === 2 && pinchRef.current) {
      const pts = Array.from(pointersRef.current.values());
      const curDist = Math.max(12, Math.hypot(pts[1].sx - pts[0].sx, pts[1].sy - pts[0].sy));
      const curMidX = (pts[0].sx + pts[1].sx) / 2;
      const curMidY = (pts[0].sy + pts[1].sy) / 2;
      const p = pinchRef.current;

      const scale = curDist / p.dist;
      const nextPx = Math.max(12, Math.min(260, p.startPx * scale));
      const ratio = nextPx / p.startPx;
      const nextPxX = p.startPxX * ratio;
      const nextPxY = p.startPxY * ratio;

      // Anchor math coordinate at original pinch midpoint under current midpoint
      const anchorMathX = p.startCenter.x + (p.midX - size.width / 2) / p.startPxX;
      const anchorMathY = p.startCenter.y - (p.midY - size.height / 2) / p.startPxY;
      const nextCenterX = anchorMathX - (curMidX - size.width / 2) / nextPxX;
      const nextCenterY = anchorMathY + (curMidY - size.height / 2) / nextPxY;

      onChangeView({ x: nextCenterX, y: nextCenterY }, nextPx);
      return;
    }

    const mx = toMathX(sx);
    const my = toMathY(sy);
    onHoverMathChange({ x: mx, y: my });

    if (dragRef.current) {
      movedRef.current = true;
      const d = dragRef.current;
      if (d.kind === 'pan') {
        const dxPx = sx - d.startScreenX;
        const dyPx = sy - d.startScreenY;
        onChangeView(
          {
            x: d.startCenter.x - dxPx / pxPerUnitX,
            y: d.startCenter.y + dyPx / pxPerUnitY,
          },
          pxPerUnit
        );
      } else if (d.kind === 'tangent') {
        onChangeCalcX0(Math.round(mx * 20) / 20);
      } else if (d.kind === 'intA') {
        onChangeCalcIntA(Math.round(mx * 10) / 10);
      } else if (d.kind === 'intB') {
        onChangeCalcIntB(Math.round(mx * 10) / 10);
      } else if (d.kind === 'unitCircle') {
        const deg = (Math.atan2(ucCenterY - sy, sx - ucCenterX) * 180) / Math.PI;
        onChangeUnitAngleDeg((deg + 360) % 360);
      } else if (d.kind === 'paramPoint' && onUpdateParams) {
        const updates: Record<string, number> = {};
        if (d.xParam) updates[d.xParam] = Math.round(mx * 10) / 10;
        if (d.yParam) updates[d.yParam] = Math.round(my * 10) / 10;
        if (Object.keys(updates).length > 0) onUpdateParams(updates);
      }
      return;
    }

    // Hover cursor feedback on draggable handles
    const handle = hitTestHandle(sx, sy);
    if (handle?.kind === 'unitCircle') {
      setCursorStyle('pointer');
      setHoverSnap(null);
      return;
    }
    if (handle?.kind === 'paramPoint') {
      setCursorStyle('move');
      setHoverSnap(null);
      return;
    }
    if (handle) {
      setCursorStyle('ew-resize');
      setHoverSnap(null);
      return;
    }

    // Snap to nearest Key Point first (within 14px)
    if (showKeyPoints) {
      let bestKp: KeyPoint | null = null;
      let bestDist = 14;
      for (const kp of keyPoints) {
        const dist = Math.hypot(sx - toScreenX(kp.x), sy - toScreenY(kp.y));
        if (dist < bestDist) {
          bestDist = dist;
          bestKp = kp;
        }
      }
      if (bestKp) {
        setCursorStyle('pointer');
        setHoverSnap({
          x: bestKp.x,
          y: bestKp.y,
          label: bestKp.label,
          color: bestKp.color,
          isKey: true,
        });
        return;
      }
    }

    // Snap to nearest visible explicit curve (within 14px vertically)
    let bestCurveSnap: { x: number; y: number; color: string } | null = null;
    let bestCurveDist = 14;
    for (const expr of expressions) {
      if (!expr.visible || expr.kind !== 'explicit' || !expr.evalExplicit) continue;
      const cy = expr.evalExplicit(mx, params);
      if (!Number.isFinite(cy)) continue;
      const distY = Math.abs(sy - toScreenY(cy));
      if (distY < bestCurveDist) {
        bestCurveDist = distY;
        bestCurveSnap = { x: mx, y: cy, color: expr.color };
      }
    }

    if (bestCurveSnap) {
      setCursorStyle('crosshair');
      setHoverSnap({
        x: bestCurveSnap.x,
        y: bestCurveSnap.y,
        label: `(${fmtNum(bestCurveSnap.x)}, ${fmtNum(bestCurveSnap.y)})`,
        color: bestCurveSnap.color,
      });
    } else {
      setCursorStyle('grab');
      setHoverSnap(null);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { sx, sy } = getPointerLocal(e);
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) {
      pinchRef.current = null;
    }

    const wasClick = !movedRef.current && pointersRef.current.size === 0;
    dragRef.current = null;
    setCursorStyle('grab');

    if (wasClick && showKeyPoints) {
      let clickedKp: KeyPoint | null = null;
      let bestDist = 16;
      for (const kp of keyPoints) {
        const dist = Math.hypot(sx - toScreenX(kp.x), sy - toScreenY(kp.y));
        if (dist < bestDist) {
          bestDist = dist;
          clickedKp = kp;
        }
      }
      onSelectPinnedPoint(clickedKp);
    }
  };

  const handlePointerCancel = (e: React.PointerEvent<HTMLCanvasElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) {
      pinchRef.current = null;
    }
    dragRef.current = null;
    setCursorStyle('grab');
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const rect = canvasRef.current!.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;

    const factor = e.deltaY < 0 ? 1.14 : 1 / 1.14;
    const nextPx = Math.max(12, Math.min(260, pxPerUnit * factor));
    const ratio = nextPx / pxPerUnit;

    const nextPxX = pxPerUnitX * ratio;
    const nextPxY = pxPerUnitY * ratio;

    // Anchor zoom under pointer
    const mouseMathX = toMathX(sx);
    const mouseMathY = toMathY(sy);
    const nextCenterX = mouseMathX - (sx - size.width / 2) / nextPxX;
    const nextCenterY = mouseMathY + (sy - size.height / 2) / nextPxY;

    onChangeView({ x: nextCenterX, y: nextCenterY }, nextPx);
  };

  return (
    <div ref={containerRef} className="relative w-full h-full select-none overflow-hidden">
      <canvas
        ref={canvasRef}
        style={{ width: size.width, height: size.height, cursor: cursorStyle, touchAction: 'none' }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onPointerLeave={() => {
          if (!dragRef.current && !pinchRef.current) {
            setHoverSnap(null);
            onHoverMathChange(null);
          }
        }}
        onWheel={handleWheel}
      />
    </div>
  );
};
