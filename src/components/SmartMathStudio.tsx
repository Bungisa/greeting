import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ChevronDown,
  ChevronUp,
  CircleDot,
  Compass,
  Eye,
  EyeOff,
  Grid,
  Keyboard,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Table2,
  Trash2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { MathFormula } from './MathFormula';
import { SmartMathCanvas } from './SmartMathCanvas';
import {
  analyzeLinearProgrammingSystem,
  analyzeSelectedCurve,
  type AngleUnit,
  compileExpression,
  computeCalculusReadout,
  CURVE_PALETTE,
  findCurveIntersections,
  fmtNum,
  type KeyPoint,
  type MathExpressionItem,
  type ParameterSlider,
  type Point2D,
} from './smartMathEngine';
import {
  buildPresetExpressions,
  MATH_KEYPAD_KEYS,
  SMART_MATH_PRESETS,
  type SmartMathPreset,
} from './smartMathPresets';

export interface SmartMathStudioProps {
  darkMode?: boolean;
  activeClass?: string;
}

type InspectorTab = 'insights' | 'calculus' | 'table';

const DEFAULT_PARAM_VALUES: Record<string, { value: number; min: number; max: number; step: number }> = {
  a: { value: 1, min: -5, max: 5, step: 0.1 },
  b: { value: -2, min: -6, max: 6, step: 0.1 },
  c: { value: -3, min: -6, max: 6, step: 0.1 },
  d: { value: 0, min: -5, max: 5, step: 0.1 },
  m: { value: 1, min: -5, max: 5, step: 0.1 },
  n: { value: 3, min: 1, max: 8, step: 1 },
  k: { value: 1, min: -5, max: 5, step: 0.1 },
  h: { value: 0, min: -5, max: 5, step: 0.1 },
  r: { value: 3, min: 0.5, max: 8, step: 0.1 },
  p: { value: 1, min: -5, max: 5, step: 0.1 },
  q: { value: 1, min: -5, max: 5, step: 0.1 },
};

export const SmartMathStudio: React.FC<SmartMathStudioProps> = ({ darkMode = false }) => {
  const initialPreset = SMART_MATH_PRESETS[0];
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  // Expressions & active selection
  const [expressions, setExpressions] = useState<MathExpressionItem[]>(() =>
    buildPresetExpressions(initialPreset)
  );
  const [selectedExprId, setSelectedExprId] = useState<string | null>(() => null);
  const [activePresetId, setActivePresetId] = useState<string>(initialPreset.id);

  // Auto-sliders map
  const [sliders, setSliders] = useState<Record<string, ParameterSlider>>(() => ({
    a: { name: 'a', value: 1, min: -5, max: 5, step: 0.1, playing: false, direction: 1 },
    b: { name: 'b', value: -2, min: -6, max: 6, step: 0.1, playing: false, direction: 1 },
    c: { name: 'c', value: -3, min: -6, max: 6, step: 0.1, playing: false, direction: 1 },
  }));

  // Viewport & display settings
  const [viewCenter, setViewCenter] = useState<Point2D>(initialPreset.viewCenter || { x: 0, y: 0 });
  const [pxPerUnit, setPxPerUnit] = useState<number>(initialPreset.pxPerUnit || 46);
  const [viewportBounds, setViewportBounds] = useState({ xMin: -8, xMax: 10, yMin: -6, yMax: 6 });
  const [angleUnit, setAngleUnit] = useState<AngleUnit>(initialPreset.angleUnit || 'rad');
  const [showGrid, setShowGrid] = useState<boolean>(true);
  const [showKeyPoints, setShowKeyPoints] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showKeypad, setShowKeypad] = useState<boolean>(false);
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('insights');
  const [hoverMath, setHoverMath] = useState<Point2D | null>(null);
  const [pinnedPoint, setPinnedPoint] = useState<KeyPoint | null>(null);

  // Relations vs Linear Programming mode (strictly separate — never mixed!)
  const [inequalityMode, setInequalityMode] = useState<'relation' | 'lp'>(
    initialPreset.inequalityMode ?? 'relation'
  );
  const [lpUnwantedMode, setLpUnwantedMode] = useState<boolean>(true);
  const [lpObjP, setLpObjP] = useState<number>(3);
  const [lpObjQ, setLpObjQ] = useState<number>(2);
  const [lpObjGoal, setLpObjGoal] = useState<'max' | 'min'>('max');
  const [showLpObjective, setShowLpObjective] = useState<boolean>(true);

  // Calculus overlay state
  const [calculusEnabled, setCalculusEnabled] = useState<boolean>(false);
  const [showTangent, setShowTangent] = useState<boolean>(true);
  const [showNormal, setShowNormal] = useState<boolean>(false);
  const [showDerivativeCurve, setShowDerivativeCurve] = useState<boolean>(false);
  const [showIntegral, setShowIntegral] = useState<boolean>(true);
  const [calcX0, setCalcX0] = useState<number>(1.5);
  const [calcIntA, setCalcIntA] = useState<number>(-1);
  const [calcIntB, setCalcIntB] = useState<number>(2);

  // Table of values state
  const [tableStart, setTableStart] = useState<number>(-3);
  const [tableStep, setTableStep] = useState<number>(1);
  const [showTableDots, setShowTableDots] = useState<boolean>(false);

  // Unit Circle overlay state
  const [showUnitCircle, setShowUnitCircle] = useState<boolean>(false);
  const [unitAngleDeg, setUnitAngleDeg] = useState<number>(45);
  const [unitCirclePlaying, setUnitCirclePlaying] = useState<boolean>(false);

  // Ensure a valid selectedExprId
  const effectiveSelectedId = useMemo(() => {
    if (selectedExprId && expressions.some((e) => e.id === selectedExprId)) return selectedExprId;
    return expressions[0]?.id ?? null;
  }, [selectedExprId, expressions]);

  // Compile all expressions
  const compiledExpressions = useMemo(
    () => expressions.map((item) => compileExpression(item, angleUnit)),
    [expressions, angleUnit]
  );

  // Collect all active free parameters across all expressions
  const activeParamNames = useMemo(() => {
    const set = new Set<string>();
    for (const c of compiledExpressions) {
      c.paramsUsed.forEach((p) => set.add(p));
    }
    return Array.from(set).sort();
  }, [compiledExpressions]);

  // Ensure slider entries exist for every newly typed free variable
  useEffect(() => {
    if (activeParamNames.length === 0) return;
    setSliders((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const name of activeParamNames) {
        if (!next[name]) {
          const def = DEFAULT_PARAM_VALUES[name] || { value: 1, min: -5, max: 5, step: 0.1 };
          next[name] = {
            name,
            value: def.value,
            min: def.min,
            max: def.max,
            step: def.step,
            playing: false,
            direction: 1,
          };
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [activeParamNames]);

  // Flat parameter values map for fast canvas evaluation
  const paramValues = useMemo(() => {
    const out: Record<string, number> = {};
    for (const name of activeParamNames) {
      out[name] = sliders[name]?.value ?? DEFAULT_PARAM_VALUES[name]?.value ?? 1;
    }
    return out;
  }, [activeParamNames, sliders]);

  // Animate playing sliders smoothly
  const hasPlayingSlider = activeParamNames.some((n) => sliders[n]?.playing);
  useEffect(() => {
    if (!hasPlayingSlider) return;
    let raf = 0;
    let last = performance.now();
    const stepAnim = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setSliders((prev) => {
        const next = { ...prev };
        for (const name of activeParamNames) {
          const s = next[name];
          if (!s || !s.playing) continue;
          const span = s.max - s.min;
          let val = s.value + s.direction * span * 0.22 * dt;
          let dir = s.direction;
          if (val >= s.max) {
            val = s.max;
            dir = -1;
          } else if (val <= s.min) {
            val = s.min;
            dir = 1;
          }
          next[name] = { ...s, value: Math.round(val * 100) / 100, direction: dir };
        }
        return next;
      });
      raf = requestAnimationFrame(stepAnim);
    };
    raf = requestAnimationFrame(stepAnim);
    return () => cancelAnimationFrame(raf);
  }, [hasPlayingSlider, activeParamNames]);

  // Animate unit circle rotation when playing
  useEffect(() => {
    if (!showUnitCircle || !unitCirclePlaying) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setUnitAngleDeg((prev) => (prev + dt * 42) % 360);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [showUnitCircle, unitCirclePlaying]);

  // Selected compiled expression (prefer selected explicit curve for Insights/Calculus/Table)
  const selectedCompiled = useMemo(
    () => compiledExpressions.find((c) => c.id === effectiveSelectedId) || compiledExpressions[0],
    [compiledExpressions, effectiveSelectedId]
  );

  const selectedExplicit = useMemo(() => {
    if (selectedCompiled?.visible && selectedCompiled.kind === 'explicit') return selectedCompiled;
    return compiledExpressions.find((c) => c.visible && c.kind === 'explicit') || undefined;
  }, [selectedCompiled, compiledExpressions]);

  // Auto-Intelligence Analysis for ANY selected curve (explicit, implicit conic/line, or polar!)
  const selectedInsights = useMemo(() => {
    const target = selectedCompiled?.visible ? selectedCompiled : selectedExplicit;
    if (!target) return null;
    return analyzeSelectedCurve(
      target,
      paramValues,
      viewportBounds.xMin,
      viewportBounds.xMax
    );
  }, [
    selectedCompiled,
    selectedExplicit,
    paramValues,
    viewportBounds.xMin,
    viewportBounds.xMax,
  ]);

  // Curve-to-curve Intersections across all visible explicit & implicit curves
  const intersections = useMemo(
    () =>
      findCurveIntersections(
        compiledExpressions,
        paramValues,
        viewportBounds.xMin,
        viewportBounds.xMax
      ),
    [compiledExpressions, paramValues, viewportBounds.xMin, viewportBounds.xMax]
  );

  // Visible inequalities (Relations vs LP)
  const visibleInequalities = useMemo(
    () => compiledExpressions.filter((c) => c.visible && c.kind === 'inequality' && c.evalImplicit),
    [compiledExpressions]
  );

  // Linear Programming system analysis (ONLY active when inequalityMode === 'lp')
  const lpAnalysis = useMemo(() => {
    if (inequalityMode !== 'lp') return null;
    return analyzeLinearProgrammingSystem(
      compiledExpressions,
      paramValues,
      lpObjP,
      lpObjQ,
      lpObjGoal
    );
  }, [inequalityMode, compiledExpressions, paramValues, lpObjP, lpObjQ, lpObjGoal]);

  const effectiveLpUnwanted = lpUnwantedMode;

  // Aggregate clickable Key Points for the canvas
  const keyPoints = useMemo<KeyPoint[]>(() => {
    const pts: KeyPoint[] = [];
    const insightTarget = selectedCompiled?.visible ? selectedCompiled : selectedExplicit;
    if (selectedInsights && insightTarget) {
      selectedInsights.roots.forEach((r, idx) => {
        pts.push({
          id: `root-${insightTarget.id}-${idx}`,
          x: r,
          y: 0,
          kind: 'root',
          label: `Root (${fmtNum(r)}, 0)`,
          color: '#059669',
          exprId: insightTarget.id,
        });
      });
      if (selectedInsights.yIntercept !== null) {
        pts.push({
          id: `yint-${insightTarget.id}`,
          x: 0,
          y: selectedInsights.yIntercept,
          kind: 'yintercept',
          label: `y-int (0, ${fmtNum(selectedInsights.yIntercept)})`,
          color: '#0284c7',
          exprId: insightTarget.id,
        });
      }
      selectedInsights.extrema.forEach((ex, idx) => {
        pts.push({
          id: `ext-${insightTarget.id}-${idx}`,
          x: ex.x,
          y: ex.y,
          kind: ex.kind,
          label: `${ex.kind === 'min' ? 'Min' : 'Max'} (${fmtNum(ex.x)}, ${fmtNum(ex.y)})`,
          color: '#e11d48',
          exprId: insightTarget.id,
        });
      });
    }
    intersections.forEach((inter) => {
      pts.push({
        ...inter,
        label: `Intersection (${fmtNum(inter.x)}, ${fmtNum(inter.y)})`,
      });
    });
    return pts;
  }, [selectedInsights, selectedCompiled, selectedExplicit, intersections]);

  // Live Calculus Readout
  const calculusReadout = useMemo(
    () => computeCalculusReadout(selectedExplicit, paramValues, calcX0, calcIntA, calcIntB),
    [selectedExplicit, paramValues, calcX0, calcIntA, calcIntB]
  );

  // Live Table of Values
  const tableRows = useMemo(() => {
    if (!selectedExplicit?.evalExplicit) return [];
    const safeStep = Math.max(0.1, Math.min(20, Math.abs(tableStep) || 1));
    const rows: Point2D[] = [];
    for (let i = 0; i < 9; i++) {
      const x = Math.round((tableStart + i * safeStep) * 1000) / 1000;
      const y = selectedExplicit.evalExplicit(x, paramValues);
      rows.push({ x, y });
    }
    return rows;
  }, [selectedExplicit, paramValues, tableStart, tableStep]);

  // Preset loader
  const handleLoadPreset = useCallback((preset: SmartMathPreset) => {
    const nextExprs = buildPresetExpressions(preset);
    setExpressions(nextExprs);
    setSelectedExprId(nextExprs[0]?.id ?? null);
    setActivePresetId(preset.id);
    setPinnedPoint(null);

    if (preset.params) {
      setSliders((prev) => {
        const next = { ...prev };
        Object.entries(preset.params!).forEach(([k, val]) => {
          const def = DEFAULT_PARAM_VALUES[k] || { value: val, min: -6, max: 6, step: 0.1 };
          next[k] = {
            name: k,
            value: val,
            min: Math.min(def.min, val - 3),
            max: Math.max(def.max, val + 3),
            step: def.step,
            playing: false,
            direction: 1,
          };
        });
        return next;
      });
    }

    setViewCenter(preset.viewCenter || { x: 0, y: 0 });
    setPxPerUnit(preset.pxPerUnit || 46);
    setAngleUnit(preset.angleUnit || 'rad');
    setCalculusEnabled(Boolean(preset.enableCalculus));
    setShowUnitCircle(Boolean(preset.enableUnitCircle));
    setUnitCirclePlaying(Boolean(preset.enableUnitCircle));

    if (preset.enableCalculus) {
      setInspectorTab('calculus');
      setCalcX0(1.2);
      setCalcIntA(-1.5);
      setCalcIntB(2);
    } else {
      setInspectorTab('insights');
    }

    setInequalityMode(preset.inequalityMode ?? 'relation');
    if (preset.lpUnwantedMode !== undefined) {
      setLpUnwantedMode(preset.lpUnwantedMode);
    } else {
      setLpUnwantedMode(true);
    }
    if (preset.lpObj) {
      setLpObjP(preset.lpObj.p);
      setLpObjQ(preset.lpObj.q);
      setLpObjGoal(preset.lpObj.goal);
    }
  }, []);

  // Keep wave viewport seamlessly centered when switching RAD <-> DEG
  const handleChangeAngleUnit = useCallback(
    (nextUnit: AngleUnit) => {
      if (nextUnit === angleUnit) return;
      const hasVisibleTrigWave = compiledExpressions.some(
        (e) => e.visible && e.hasTrig && e.kind !== 'polar'
      );
      if (hasVisibleTrigWave) {
        const factor = nextUnit === 'deg' ? 180 / Math.PI : Math.PI / 180;
        setViewCenter((prev) => ({ x: prev.x * factor, y: prev.y }));
      }
      setAngleUnit(nextUnit);
    },
    [angleUnit, compiledExpressions]
  );

  // Update parameter sliders live when user drags a parametric point (a, b) directly on the canvas
  const handleUpdateParamsFromCanvas = useCallback((updates: Record<string, number>) => {
    setSliders((prev) => {
      const next = { ...prev };
      Object.entries(updates).forEach(([k, val]) => {
        const existing = next[k];
        if (existing) {
          next[k] = {
            ...existing,
            value: val,
            min: Math.min(existing.min, Math.floor(val - 1)),
            max: Math.max(existing.max, Math.ceil(val + 1)),
            playing: false,
          };
        } else {
          const def = DEFAULT_PARAM_VALUES[k] || { value: val, min: -6, max: 6, step: 0.1 };
          next[k] = {
            name: k,
            value: val,
            min: Math.min(def.min, Math.floor(val - 1)),
            max: Math.max(def.max, Math.ceil(val + 1)),
            step: def.step,
            playing: false,
            direction: 1,
          };
        }
      });
      return next;
    });
  }, []);

  // Expression CRUD
  const handleAddExpression = () => {
    const id = `expr-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    const color = CURVE_PALETTE[expressions.length % CURVE_PALETTE.length];
    setExpressions((prev) => [...prev, { id, raw: '', color, visible: true }]);
    setSelectedExprId(id);
    setTimeout(() => inputRefs.current[id]?.focus(), 30);
  };

  const handleUpdateExpression = (id: string, raw: string) => {
    setExpressions((prev) => prev.map((e) => (e.id === id ? { ...e, raw } : e)));
    setPinnedPoint(null);
  };

  const handleToggleVisible = (id: string) => {
    setExpressions((prev) => prev.map((e) => (e.id === id ? { ...e, visible: !e.visible } : e)));
  };

  const handleDeleteExpression = (id: string) => {
    setExpressions((prev) => {
      const next = prev.filter((e) => e.id !== id);
      if (next.length === 0) {
        const freshId = `expr-${Date.now()}`;
        setSelectedExprId(freshId);
        return [{ id: freshId, raw: '', color: CURVE_PALETTE[0], visible: true }];
      }
      if (effectiveSelectedId === id) {
        setSelectedExprId(next[0].id);
      }
      return next;
    });
  };

  const handleInsertKeypad = (snippet: string) => {
    const targetId = effectiveSelectedId || expressions[0]?.id;
    if (!targetId) return;
    const el = inputRefs.current[targetId];
    const current = expressions.find((e) => e.id === targetId)?.raw || '';
    if (el && typeof el.selectionStart === 'number') {
      const start = el.selectionStart;
      const end = el.selectionEnd ?? start;
      const nextVal = current.slice(0, start) + snippet + current.slice(end);
      handleUpdateExpression(targetId, nextVal);
      const cursorPos = snippet.endsWith('()') ? start + snippet.length - 1 : start + snippet.length;
      setTimeout(() => {
        el.focus();
        el.setSelectionRange(cursorPos, cursorPos);
      }, 10);
    } else {
      handleUpdateExpression(targetId, current + snippet);
    }
  };

  const handleToggleFullscreen = () => {
    if (!wrapperRef.current) return;
    if (!document.fullscreenElement) {
      wrapperRef.current.requestFullscreen?.().catch(() => setIsFullscreen((p) => !p));
    } else {
      document.exitFullscreen?.().catch(() => setIsFullscreen(false));
    }
  };

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const focusPointOnCanvas = (pt: Point2D, label: string, color: string) => {
    setViewCenter({ x: pt.x, y: pt.y });
    setPinnedPoint({
      id: `focus-${pt.x}-${pt.y}`,
      x: pt.x,
      y: pt.y,
      kind: 'point',
      label,
      color,
    });
  };

  // Surface tokens (60-30-10 clean palette)
  const panelBg = darkMode ? 'bg-[#0f1626] border-white/[0.08] text-slate-100' : 'bg-white border-slate-200 text-slate-900';
  const subCardBg = darkMode ? 'bg-[#151e33] border-white/[0.08]' : 'bg-slate-50 border-slate-200/90';
  const mutedText = darkMode ? 'text-slate-400' : 'text-slate-500';
  const toolbarBtn = darkMode
    ? 'bg-[#121a2d]/95 hover:bg-[#1b2640] border-white/[0.12] text-slate-200'
    : 'bg-white/95 hover:bg-slate-50 border-slate-200 text-slate-700 shadow-xs';

  return (
    <div
      ref={wrapperRef}
      className={`rounded-2xl border overflow-hidden flex flex-col ${
        darkMode ? 'bg-[#0b1120] border-white/[0.08] text-slate-100' : 'bg-slate-50 border-slate-200 text-slate-900 shadow-sm'
      } ${isFullscreen ? 'fixed inset-0 z-[100] rounded-none border-0 h-screen' : 'min-h-[680px]'}`}
    >
      {/* COMPACT TOP STUDIO HEADER */}
      <div
        className={`px-4 py-2.5 border-b flex flex-wrap items-center justify-between gap-2.5 ${
          darkMode ? 'bg-[#0d1424] border-white/[0.08]' : 'bg-white border-slate-200'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              Topic
            </span>
            <select
              aria-label="Choose Mathematics Starter Topic"
              value={activePresetId}
              onChange={(e) => {
                const found = SMART_MATH_PRESETS.find((p) => p.id === e.target.value);
                if (found) handleLoadPreset(found);
              }}
              className={`px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-500/40 ${
                darkMode
                  ? 'bg-[#151e33] border-white/[0.12] text-white'
                  : 'bg-slate-50 border-slate-200 text-slate-900'
              }`}
            >
              {SMART_MATH_PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.category} — {p.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleAddExpression}
            className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Add Equation</span>
          </button>
        </div>

        {/* Clean Right Action Strip */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => {
              const next = !calculusEnabled;
              setCalculusEnabled(next);
              if (next) setInspectorTab('calculus');
            }}
            className={`px-2.5 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
              calculusEnabled
                ? 'bg-sky-600 border-sky-500 text-white'
                : darkMode
                ? 'bg-[#151e33] border-white/[0.1] text-slate-300 hover:text-white'
                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Tangent &amp; ∫</span>
          </button>

          <button
            type="button"
            onClick={() => setShowUnitCircle((p) => !p)}
            className={`px-2.5 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
              showUnitCircle
                ? 'bg-violet-600 border-violet-500 text-white'
                : darkMode
                ? 'bg-[#151e33] border-white/[0.1] text-slate-300 hover:text-white'
                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Unit Circle</span>
          </button>

          <div
            className={`inline-flex rounded-lg border overflow-hidden text-[11px] font-bold ${
              darkMode ? 'border-white/[0.12] bg-[#151e33]' : 'border-slate-200 bg-slate-100'
            }`}
          >
            <button
              type="button"
              onClick={() => handleChangeAngleUnit('rad')}
              className={`px-2.5 py-1 cursor-pointer transition-colors ${
                angleUnit === 'rad'
                  ? darkMode
                    ? 'bg-white text-slate-950'
                    : 'bg-slate-900 text-white'
                  : mutedText
              }`}
            >
              RAD
            </button>
            <button
              type="button"
              onClick={() => handleChangeAngleUnit('deg')}
              className={`px-2.5 py-1 cursor-pointer transition-colors ${
                angleUnit === 'deg'
                  ? darkMode
                    ? 'bg-white text-slate-950'
                    : 'bg-slate-900 text-white'
                  : mutedText
              }`}
            >
              DEG
            </button>
          </div>

          <button
            type="button"
            onClick={handleToggleFullscreen}
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Workspace'}
            className={`p-1.5 rounded-lg border cursor-pointer ${toolbarBtn}`}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* MAIN TWO-ZONE SANDBOX WORKSPACE */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0">
        {/* LEFT CONTROL & EXPRESSION DECK (4 cols on lg, ~33%) */}
        <aside
          className={`lg:col-span-4 border-b lg:border-b-0 lg:border-r flex flex-col min-h-0 ${panelBg} ${
            isFullscreen ? 'lg:max-h-[calc(100vh-52px)]' : 'lg:max-h-[680px]'
          }`}
        >
          <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
            {/* 1. UNIFIED EQUATION & INEQUALITY INPUT LIST */}
            <section aria-label="Expressions" className="space-y-2">
              <div className="flex items-center justify-between">
                <span className={`text-[11px] font-bold uppercase tracking-wider ${mutedText}`}>
                  Equations, Inequalities &amp; Polar
                </span>
                <span className={`text-[11px] ${mutedText}`}>
                  Type any math directly
                </span>
              </div>

              <div className="space-y-2">
                {expressions.map((item, idx) => {
                  const comp = compiledExpressions[idx];
                  const isSelected = item.id === effectiveSelectedId;
                  return (
                    <div
                      key={item.id}
                      onClick={() => setSelectedExprId(item.id)}
                      className={`rounded-xl border transition-colors p-2.5 space-y-1.5 ${
                        isSelected
                          ? darkMode
                            ? 'bg-[#17223a] border-sky-400/50'
                            : 'bg-sky-50/40 border-sky-400'
                          : subCardBg
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleVisible(item.id);
                          }}
                          title={item.visible ? 'Hide curve' : 'Show curve'}
                          className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 cursor-pointer border transition-transform hover:scale-105"
                          style={{
                            backgroundColor: item.visible ? item.color : 'transparent',
                            borderColor: item.color,
                          }}
                        >
                          {item.visible ? (
                            <Eye className="w-3 h-3 text-white" />
                          ) : (
                            <EyeOff className="w-3 h-3" style={{ color: item.color }} />
                          )}
                        </button>

                        <input
                          ref={(el) => {
                            inputRefs.current[item.id] = el;
                          }}
                          type="text"
                          value={item.raw}
                          onFocus={() => setSelectedExprId(item.id)}
                          onChange={(e) => handleUpdateExpression(item.id, e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddExpression();
                            }
                          }}
                          placeholder="e.g. y = x^2 - 2x - 3, 2x + y <= 8, x^2 + y^2 = 9"
                          className={`flex-1 min-w-0 bg-transparent text-sm font-mono font-semibold focus:outline-none ${
                            darkMode ? 'text-white placeholder-slate-500' : 'text-slate-900 placeholder-slate-400'
                          }`}
                        />

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteExpression(item.id);
                          }}
                          title="Remove expression"
                          className={`p-1 rounded-md cursor-pointer transition-colors ${
                            darkMode
                              ? 'text-slate-500 hover:text-rose-400 hover:bg-white/[0.06]'
                              : 'text-slate-400 hover:text-rose-600 hover:bg-slate-200/70'
                          }`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Formatted Math Preview or Concise Error */}
                      {comp?.error ? (
                        <div className="pl-8 text-[11px] font-semibold text-rose-500">
                          {comp.error}
                        </div>
                      ) : comp?.latex ? (
                        <div className="pl-8 flex items-center justify-between gap-2 text-xs">
                          <span className="truncate opacity-85">
                            <MathFormula tex={comp.latex} />
                          </span>
                          <span className={`text-[10px] font-semibold uppercase tracking-wide shrink-0 ${mutedText}`}>
                            {comp.kind === 'explicit'
                              ? 'Function'
                              : comp.kind === 'implicit'
                              ? 'Implicit'
                              : comp.kind === 'inequality'
                              ? 'Inequality'
                              : comp.kind === 'polar'
                              ? 'Polar'
                              : comp.kind === 'point'
                              ? 'Point'
                              : ''}
                          </span>
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 2. AUTOMATIC PARAMETER SLIDERS (ZERO SETUP!) */}
            {activeParamNames.length > 0 && (
              <section aria-label="Auto Sliders" className={`rounded-xl border p-3 space-y-2.5 ${subCardBg}`}>
                <div className="flex items-center justify-between">
                  <span className={`text-[11px] font-bold uppercase tracking-wider ${mutedText}`}>
                    Auto Sliders
                  </span>
                  <span className={`text-[11px] ${mutedText}`}>Drag or press Play</span>
                </div>

                <div className="space-y-2.5">
                  {activeParamNames.map((name) => {
                    const s = sliders[name];
                    if (!s) return null;
                    return (
                      <div key={name} className="space-y-1">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setSliders((prev) => ({
                                  ...prev,
                                  [name]: { ...prev[name], playing: !prev[name].playing },
                                }))
                              }
                              title={s.playing ? `Pause ${name}` : `Animate ${name}`}
                              className={`w-6 h-6 rounded-md border flex items-center justify-center cursor-pointer transition-colors ${
                                s.playing
                                  ? 'bg-amber-500 border-amber-400 text-slate-950'
                                  : darkMode
                                  ? 'bg-white/[0.05] border-white/[0.12] text-slate-300 hover:text-white'
                                  : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
                              }`}
                            >
                              {s.playing ? (
                                <Pause className="w-3 h-3" />
                              ) : (
                                <Play className="w-3 h-3 fill-current" />
                              )}
                            </button>
                            <span className="font-mono font-bold text-sm">
                              {name} = <span className="text-amber-600 dark:text-amber-400 tabular-nums">{fmtNum(s.value)}</span>
                            </span>
                          </div>
                          <div className={`flex items-center gap-1 text-[10px] font-mono tabular-nums ${mutedText}`}>
                            <input
                              type="number"
                              aria-label={`Minimum for ${name}`}
                              value={s.min}
                              onChange={(e) => {
                                const v = parseFloat(e.target.value);
                                if (!Number.isFinite(v)) return;
                                setSliders((prev) => {
                                  const cur = prev[name];
                                  if (!cur) return prev;
                                  const nextMax = v >= cur.max ? v + 1 : cur.max;
                                  return {
                                    ...prev,
                                    [name]: {
                                      ...cur,
                                      min: v,
                                      max: nextMax,
                                      value: Math.max(v, Math.min(nextMax, cur.value)),
                                    },
                                  };
                                });
                              }}
                              className={`w-10 px-1 py-0.5 rounded border text-center font-mono text-[10px] font-semibold focus:outline-none focus:ring-1 focus:ring-amber-500/50 ${
                                darkMode
                                  ? 'bg-[#0f1626] border-white/[0.12] text-slate-200'
                                  : 'bg-white border-slate-300 text-slate-700'
                              }`}
                            />
                            <span>to</span>
                            <input
                              type="number"
                              aria-label={`Maximum for ${name}`}
                              value={s.max}
                              onChange={(e) => {
                                const v = parseFloat(e.target.value);
                                if (!Number.isFinite(v)) return;
                                setSliders((prev) => {
                                  const cur = prev[name];
                                  if (!cur) return prev;
                                  const nextMin = v <= cur.min ? v - 1 : cur.min;
                                  return {
                                    ...prev,
                                    [name]: {
                                      ...cur,
                                      min: nextMin,
                                      max: v,
                                      value: Math.max(nextMin, Math.min(v, cur.value)),
                                    },
                                  };
                                });
                              }}
                              className={`w-10 px-1 py-0.5 rounded border text-center font-mono text-[10px] font-semibold focus:outline-none focus:ring-1 focus:ring-amber-500/50 ${
                                darkMode
                                  ? 'bg-[#0f1626] border-white/[0.12] text-slate-200'
                                  : 'bg-white border-slate-300 text-slate-700'
                              }`}
                            />
                          </div>
                        </div>

                        <input
                          type="range"
                          aria-label={`Parameter ${name}`}
                          min={s.min}
                          max={s.max}
                          step={s.step}
                          value={s.value}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value);
                            setSliders((prev) => ({
                              ...prev,
                              [name]: { ...prev[name], value: val, playing: false },
                            }));
                          }}
                          className="w-full accent-amber-500 cursor-pointer"
                        />
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* 3. SMART INSPECTOR TABS (Insights | Calculus | Table) */}
            <section aria-label="Smart Math Inspector" className="space-y-3">
              <div
                className={`flex items-center border-b text-xs font-bold ${
                  darkMode ? 'border-white/[0.08]' : 'border-slate-200'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setInspectorTab('insights')}
                  className={`flex-1 py-2 flex items-center justify-center gap-1.5 border-b-2 cursor-pointer transition-colors ${
                    inspectorTab === 'insights'
                      ? 'border-amber-500 text-amber-600 dark:text-amber-400'
                      : `border-transparent ${mutedText} hover:text-slate-900 dark:hover:text-white`
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Smart Insights</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setInspectorTab('calculus');
                    if (!calculusEnabled) setCalculusEnabled(true);
                  }}
                  className={`flex-1 py-2 flex items-center justify-center gap-1.5 border-b-2 cursor-pointer transition-colors ${
                    inspectorTab === 'calculus'
                      ? 'border-sky-500 text-sky-600 dark:text-sky-400'
                      : `border-transparent ${mutedText} hover:text-slate-900 dark:hover:text-white`
                  }`}
                >
                  <Activity className="w-3.5 h-3.5" />
                  <span>Calculus</span>
                </button>
                <button
                  type="button"
                  onClick={() => setInspectorTab('table')}
                  className={`flex-1 py-2 flex items-center justify-center gap-1.5 border-b-2 cursor-pointer transition-colors ${
                    inspectorTab === 'table'
                      ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400'
                      : `border-transparent ${mutedText} hover:text-slate-900 dark:hover:text-white`
                  }`}
                >
                  <Table2 className="w-3.5 h-3.5" />
                  <span>Table</span>
                </button>
              </div>

              {/* TAB 1: SMART INSIGHTS & LINEAR PROGRAMMING SOLVER */}
              {inspectorTab === 'insights' && (
                <div className="space-y-3">
                  {/* Dedicated Relations Graph (Wanted Region) OR Linear Programming (Strictly Separate) */}
                  {visibleInequalities.length > 0 && (
                    <div className={`rounded-xl border p-3 space-y-2.5 ${subCardBg}`}>
                      <div className="grid grid-cols-2 gap-1 p-0.5 rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-100 dark:bg-[#0f1626] text-[11px] font-bold">
                        <button
                          type="button"
                          onClick={() => setInequalityMode('relation')}
                          className={`py-1 rounded-md cursor-pointer transition-colors ${
                            inequalityMode === 'relation'
                              ? 'bg-emerald-600 text-white'
                              : mutedText
                          }`}
                        >
                          Relations (Wanted)
                        </button>
                        <button
                          type="button"
                          onClick={() => setInequalityMode('lp')}
                          className={`py-1 rounded-md cursor-pointer transition-colors ${
                            inequalityMode === 'lp'
                              ? 'bg-amber-500 text-slate-950'
                              : mutedText
                          }`}
                        >
                          Linear Programming
                        </button>
                      </div>

                      {inequalityMode === 'relation' ? (
                        <div className="space-y-2">
                          <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                            Relations Graph — Wanted Region Shaded
                          </div>
                          <p className={`text-[11px] leading-relaxed ${mutedText}`}>
                            Every shaded point (x, y) satisfies the relation(s). Solid line = boundary included (≤, ≥); dashed line = excluded (&lt;, &gt;).
                          </p>
                          <div className="space-y-1.5">
                            {visibleInequalities.map((rel) => {
                              const isStrict = rel.ineqOp === '<' || rel.ineqOp === '>';
                              const v0 = rel.evalImplicit ? rel.evalImplicit(0, 0, paramValues) : NaN;
                              const originOk =
                                Number.isFinite(v0) &&
                                (rel.ineqOp === '<=' || rel.ineqOp === '<'
                                  ? rel.ineqOp === '<'
                                    ? v0 < 0
                                    : v0 <= 0
                                  : rel.ineqOp === '>'
                                  ? v0 > 0
                                  : v0 >= 0);
                              return (
                                <div
                                  key={rel.id}
                                  className={`px-2.5 py-2 rounded-lg border text-xs space-y-1 ${
                                    darkMode ? 'bg-[#0f1626] border-white/[0.08]' : 'bg-white border-slate-200'
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="font-mono font-bold truncate" style={{ color: rel.color }}>
                                      {rel.raw}
                                    </span>
                                    <span className={`text-[10px] font-bold shrink-0 ${mutedText}`}>
                                      {isStrict ? 'Dashed (Excluded)' : 'Solid (Included)'}
                                    </span>
                                  </div>
                                  <div className="flex items-center justify-between text-[11px]">
                                    <span className={mutedText}>Test point (0, 0)</span>
                                    <span
                                      className={`font-mono font-bold ${
                                        originOk
                                          ? 'text-emerald-600 dark:text-emerald-400'
                                          : 'text-rose-500'
                                      }`}
                                    >
                                      {originOk ? 'Inside Wanted ✓' : 'Outside ✗'}
                                    </span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ) : lpAnalysis && lpAnalysis.active.length > 0 ? (
                        <>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-amber-600 dark:text-amber-400">
                              Linear Programming Solver
                            </span>
                            <button
                              type="button"
                              onClick={() => setLpUnwantedMode(!lpUnwantedMode)}
                              className={`px-2 py-1 rounded-md border text-[11px] font-semibold cursor-pointer ${
                                darkMode
                                  ? 'bg-white/[0.06] border-white/[0.12] text-slate-200'
                                  : 'bg-white border-slate-300 text-slate-700'
                              }`}
                            >
                              {effectiveLpUnwanted ? 'Shade: Unwanted (NECTA)' : 'Shade: Feasible'}
                            </button>
                          </div>

                          {lpAnalysis.active.length >= 2 && (
                            <>
                              {/* Objective Z = px + qy */}
                              <div className="flex items-center gap-1.5 flex-wrap text-xs">
                                <select
                                  aria-label="Optimization Goal"
                                  value={lpObjGoal}
                                  onChange={(e) => setLpObjGoal(e.target.value as 'max' | 'min')}
                                  className={`px-2 py-1 rounded-md border font-bold cursor-pointer ${
                                    darkMode
                                      ? 'bg-[#0f1626] border-white/[0.12] text-white'
                                      : 'bg-white border-slate-300 text-slate-900'
                                  }`}
                                >
                                  <option value="max">Maximize</option>
                                  <option value="min">Minimize</option>
                                </select>
                                <span className="font-mono font-bold">Z =</span>
                                <input
                                  type="number"
                                  aria-label="Objective coefficient p"
                                  value={lpObjP}
                                  onChange={(e) => setLpObjP(Number(e.target.value) || 0)}
                                  className={`w-12 px-1.5 py-1 rounded-md border font-mono text-center font-bold ${
                                    darkMode
                                      ? 'bg-[#0f1626] border-white/[0.12] text-white'
                                      : 'bg-white border-slate-300 text-slate-900'
                                  }`}
                                />
                                <span className="font-mono font-bold">x +</span>
                                <input
                                  type="number"
                                  aria-label="Objective coefficient q"
                                  value={lpObjQ}
                                  onChange={(e) => setLpObjQ(Number(e.target.value) || 0)}
                                  className={`w-12 px-1.5 py-1 rounded-md border font-mono text-center font-bold ${
                                    darkMode
                                      ? 'bg-[#0f1626] border-white/[0.12] text-white'
                                      : 'bg-white border-slate-300 text-slate-900'
                                  }`}
                                />
                                <span className="font-mono font-bold">y</span>
                                <label className="ml-auto flex items-center gap-1 text-[11px] cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={showLpObjective}
                                    onChange={(e) => setShowLpObjective(e.target.checked)}
                                    className="accent-emerald-500"
                                  />
                                  <span>Line</span>
                                </label>
                              </div>

                              {lpAnalysis.isEmpty ? (
                                <div className="text-xs font-semibold text-rose-500">
                                  No common feasible region satisfies all inequalities.
                                </div>
                              ) : (
                                <div className="space-y-1.5">
                                  <div className="grid grid-cols-3 text-[10px] font-bold uppercase tracking-wider px-2 opacity-70">
                                    <span>Corner</span>
                                    <span>(x, y)</span>
                                    <span className="text-right">Z Value</span>
                                  </div>
                                  {lpAnalysis.corners.map((cp) => {
                                    const isOpt = lpAnalysis.optimal?.label === cp.label;
                                    return (
                                      <button
                                        key={cp.label}
                                        type="button"
                                        onClick={() =>
                                          focusPointOnCanvas(
                                            { x: cp.x, y: cp.y },
                                            `${cp.label}(${fmtNum(cp.x)}, ${fmtNum(cp.y)}) · Z=${fmtNum(cp.z)}`,
                                            isOpt ? '#10b981' : '#d97706'
                                          )
                                        }
                                        className={`w-full grid grid-cols-3 items-center px-2 py-1.5 rounded-lg text-xs font-mono tabular-nums cursor-pointer transition-colors ${
                                          isOpt
                                            ? darkMode
                                              ? 'bg-emerald-500/20 text-emerald-200 font-bold'
                                              : 'bg-emerald-100 text-emerald-950 font-bold'
                                            : darkMode
                                            ? 'hover:bg-white/[0.05]'
                                            : 'hover:bg-slate-200/60'
                                        }`}
                                      >
                                        <span className="text-left">
                                          {cp.label} {isOpt ? '★' : ''}
                                        </span>
                                        <span className="text-left">
                                          ({fmtNum(cp.x)}, {fmtNum(cp.y)})
                                        </span>
                                        <span className="text-right">{fmtNum(cp.z)}</span>
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                            </>
                          )}
                        </>
                      ) : (
                        <div className={`text-xs ${mutedText}`}>
                          Linear Programming requires linear constraints like <code className="font-mono font-bold">2x + y &lt;= 8</code>. Switch to Relations for curved inequalities.
                        </div>
                      )}
                    </div>
                  )}

                  {/* Simultaneous Intersections across Multiple Curves */}
                  {intersections.length > 0 && (
                    <div className={`rounded-xl border p-3 space-y-2 ${subCardBg}`}>
                      <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        Curve Intersections ({intersections.length})
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {intersections.map((pt, i) => (
                          <button
                            key={pt.id}
                            type="button"
                            onClick={() =>
                              focusPointOnCanvas(
                                { x: pt.x, y: pt.y },
                                `P${i + 1}(${fmtNum(pt.x)}, ${fmtNum(pt.y)})`,
                                '#10b981'
                              )
                            }
                            className={`px-2.5 py-1 rounded-lg border text-xs font-mono font-bold tabular-nums cursor-pointer transition-colors ${
                              darkMode
                                ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200 hover:bg-emerald-500/25'
                                : 'bg-emerald-50 border-emerald-300 text-emerald-900 hover:bg-emerald-100'
                            }`}
                          >
                            ({fmtNum(pt.x)}, {fmtNum(pt.y)})
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Selected Curve Smart Analysis (Explicit, Implicit Conics/Lines & Polar) */}
                  {selectedInsights && (selectedCompiled || selectedExplicit) ? (
                    <div className={`rounded-xl border p-3 space-y-3 ${subCardBg}`}>
                      <div>
                        <div className="text-xs font-bold text-amber-600 dark:text-amber-400">
                          {selectedInsights.classification}
                        </div>
                        <p className={`text-xs mt-0.5 leading-relaxed ${mutedText}`}>
                          {selectedInsights.summary}
                        </p>
                      </div>

                      {selectedInsights.details.length > 0 && (
                        <div className="grid grid-cols-1 gap-1.5">
                          {selectedInsights.details.map((d) => (
                            <div
                              key={d.label}
                              className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border text-xs ${
                                darkMode ? 'bg-[#0f1626] border-white/[0.06]' : 'bg-white border-slate-200/80'
                              }`}
                            >
                              <span className={mutedText}>{d.label}</span>
                              <span className="font-mono font-bold tabular-nums text-right">
                                {d.tex ? <MathFormula tex={d.tex} /> : d.value}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Clickable Roots & Extrema Jump Buttons */}
                      {(selectedInsights.roots.length > 0 || selectedInsights.extrema.length > 0) && (
                        <div className="space-y-1.5 pt-1 border-t border-slate-200/60 dark:border-white/[0.08]">
                          <div className={`text-[10px] font-bold uppercase tracking-wider ${mutedText}`}>
                            Click to inspect on graph
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {selectedInsights.roots.map((r, i) => (
                              <button
                                key={`r-${i}`}
                                type="button"
                                onClick={() =>
                                  focusPointOnCanvas({ x: r, y: 0 }, `Root (${fmtNum(r)}, 0)`, '#059669')
                                }
                                className={`px-2 py-1 rounded-md border text-[11px] font-mono font-bold tabular-nums cursor-pointer ${
                                  darkMode
                                    ? 'bg-[#0f1626] border-emerald-500/35 text-emerald-300 hover:bg-emerald-500/15'
                                    : 'bg-white border-emerald-300 text-emerald-800 hover:bg-emerald-50'
                                }`}
                              >
                                x = {fmtNum(r)}
                              </button>
                            ))}
                            {selectedInsights.extrema.map((ex, i) => (
                              <button
                                key={`ex-${i}`}
                                type="button"
                                onClick={() =>
                                  focusPointOnCanvas(
                                    { x: ex.x, y: ex.y },
                                    `${ex.kind === 'min' ? 'Min' : 'Max'} (${fmtNum(ex.x)}, ${fmtNum(ex.y)})`,
                                    '#e11d48'
                                  )
                                }
                                className={`px-2 py-1 rounded-md border text-[11px] font-mono font-bold tabular-nums cursor-pointer ${
                                  darkMode
                                    ? 'bg-[#0f1626] border-rose-500/35 text-rose-300 hover:bg-rose-500/15'
                                    : 'bg-white border-rose-300 text-rose-800 hover:bg-rose-50'
                                }`}
                              >
                                {ex.kind === 'min' ? 'Min' : 'Max'} ({fmtNum(ex.x)}, {fmtNum(ex.y)})
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    !lpAnalysis && (
                      <div className={`rounded-xl border p-3 text-xs leading-relaxed ${subCardBg} ${mutedText}`}>
                        Type any function (like <code className="font-mono font-bold">y = x^2 - 4</code>), implicit conic (<code className="font-mono font-bold">x^2 + y^2 = 9</code>), or inequality (<code className="font-mono font-bold">2x + y &lt;= 8</code>) to see automatic analysis.
                      </div>
                    )
                  )}
                </div>
              )}

              {/* TAB 2: LIVE CALCULUS (TANGENT, NORMAL, DERIVATIVE & DEFINITE INTEGRAL) */}
              {inspectorTab === 'calculus' && (
                <div className={`rounded-xl border p-3 space-y-3 ${subCardBg}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-sky-600 dark:text-sky-400">
                      Interactive Calculus Overlay
                    </span>
                    <label className="flex items-center gap-1.5 text-xs font-bold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={calculusEnabled}
                        onChange={(e) => setCalculusEnabled(e.target.checked)}
                        className="accent-sky-500"
                      />
                      <span>Active</span>
                    </label>
                  </div>

                  {!selectedExplicit ? (
                    <p className={`text-xs ${mutedText}`}>
                      Add an explicit function <code className="font-mono">y = f(x)</code> to inspect tangent lines, derivatives, and area integrals.
                    </p>
                  ) : (
                    <>
                      <div className="grid grid-cols-2 gap-1.5 text-xs">
                        <label className="flex items-center gap-1.5 cursor-pointer font-semibold">
                          <input
                            type="checkbox"
                            checked={showTangent}
                            onChange={(e) => {
                              setCalculusEnabled(true);
                              setShowTangent(e.target.checked);
                            }}
                            className="accent-amber-500"
                          />
                          <span>Tangent Line</span>
                        </label>
                        <label className="flex items-center gap-1.5 cursor-pointer font-semibold">
                          <input
                            type="checkbox"
                            checked={showNormal}
                            onChange={(e) => {
                              setCalculusEnabled(true);
                              setShowNormal(e.target.checked);
                            }}
                            className="accent-pink-500"
                          />
                          <span>Normal Line</span>
                        </label>
                        <label className="flex items-center gap-1.5 cursor-pointer font-semibold">
                          <input
                            type="checkbox"
                            checked={showDerivativeCurve}
                            onChange={(e) => {
                              setCalculusEnabled(true);
                              setShowDerivativeCurve(e.target.checked);
                            }}
                            className="accent-purple-500"
                          />
                          <span>Derivative f&apos;(x)</span>
                        </label>
                        <label className="flex items-center gap-1.5 cursor-pointer font-semibold">
                          <input
                            type="checkbox"
                            checked={showIntegral}
                            onChange={(e) => {
                              setCalculusEnabled(true);
                              setShowIntegral(e.target.checked);
                            }}
                            className="accent-sky-500"
                          />
                          <span>Shaded Area ∫</span>
                        </label>
                      </div>

                      {/* Tangent x0 Slider */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs font-mono tabular-nums">
                          <span>Tangent point x₀</span>
                          <span className="font-bold text-amber-600 dark:text-amber-400">{fmtNum(calcX0)}</span>
                        </div>
                        <input
                          type="range"
                          min={-8}
                          max={8}
                          step={0.1}
                          value={calcX0}
                          onChange={(e) => {
                            setCalculusEnabled(true);
                            setCalcX0(parseFloat(e.target.value));
                          }}
                          className="w-full accent-amber-500 cursor-pointer"
                        />
                      </div>

                      {/* Integral Bounds [a, b] Sliders */}
                      {showIntegral && (
                        <div className="grid grid-cols-2 gap-2.5">
                          <div className="space-y-1">
                            <div className="flex justify-between text-xs font-mono tabular-nums">
                              <span>Lower a</span>
                              <span className="font-bold text-sky-600 dark:text-sky-400">{fmtNum(calcIntA)}</span>
                            </div>
                            <input
                              type="range"
                              min={-8}
                              max={8}
                              step={0.1}
                              value={calcIntA}
                              onChange={(e) => {
                                setCalculusEnabled(true);
                                setCalcIntA(parseFloat(e.target.value));
                              }}
                              className="w-full accent-sky-500 cursor-pointer"
                            />
                          </div>
                          <div className="space-y-1">
                            <div className="flex justify-between text-xs font-mono tabular-nums">
                              <span>Upper b</span>
                              <span className="font-bold text-sky-600 dark:text-sky-400">{fmtNum(calcIntB)}</span>
                            </div>
                            <input
                              type="range"
                              min={-8}
                              max={8}
                              step={0.1}
                              value={calcIntB}
                              onChange={(e) => {
                                setCalculusEnabled(true);
                                setCalcIntB(parseFloat(e.target.value));
                              }}
                              className="w-full accent-sky-500 cursor-pointer"
                            />
                          </div>
                        </div>
                      )}

                      {/* Live Numeric Readouts */}
                      {calculusReadout && (
                        <div className="space-y-1.5 pt-2 border-t border-slate-200/60 dark:border-white/[0.08] text-xs font-mono tabular-nums">
                          <div className="flex justify-between">
                            <span className={mutedText}>Slope f&apos;({fmtNum(calculusReadout.x0)})</span>
                            <span className="font-bold text-amber-600 dark:text-amber-400">
                              {fmtNum(calculusReadout.slope, 3)}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className={mutedText}>Tangent</span>
                            <span className="font-bold">{calculusReadout.tangentEq}</span>
                          </div>
                          {showNormal && (
                            <div className="flex justify-between">
                              <span className={mutedText}>Normal</span>
                              <span className="font-bold">{calculusReadout.normalEq}</span>
                            </div>
                          )}
                          {showIntegral && (
                            <>
                              <div className="flex justify-between">
                                <span className={mutedText}>
                                  Signed ∫[{fmtNum(calcIntA)}, {fmtNum(calcIntB)}]
                                </span>
                                <span className="font-bold text-sky-600 dark:text-sky-400">
                                  {fmtNum(calculusReadout.signedIntegral, 3)}
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span className={mutedText}>Total Area ∫|f(x)|dx</span>
                                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                                  {fmtNum(calculusReadout.totalArea, 3)} sq u
                                </span>
                              </div>
                            </>
                          )}
                        </div>
                      )}
                      <p className={`text-[11px] ${mutedText}`}>
                        Tip: Drag the glowing orange tangent point or blue a/b handles directly on the graph.
                      </p>
                    </>
                  )}
                </div>
              )}

              {/* TAB 3: TABLE OF VALUES */}
              {inspectorTab === 'table' && (
                <div className={`rounded-xl border p-3 space-y-2.5 ${subCardBg}`}>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <label className="flex items-center gap-1">
                        <span className={mutedText}>Start</span>
                        <input
                          type="number"
                          value={tableStart}
                          onChange={(e) => setTableStart(Number(e.target.value) || 0)}
                          className={`w-14 px-1.5 py-0.5 rounded-md border font-mono text-center font-bold ${
                            darkMode
                              ? 'bg-[#0f1626] border-white/[0.12] text-white'
                              : 'bg-white border-slate-300 text-slate-900'
                          }`}
                        />
                      </label>
                      <label className="flex items-center gap-1">
                        <span className={mutedText}>Step</span>
                        <input
                          type="number"
                          step="0.5"
                          value={tableStep}
                          onChange={(e) => setTableStep(Number(e.target.value) || 1)}
                          className={`w-14 px-1.5 py-0.5 rounded-md border font-mono text-center font-bold ${
                            darkMode
                              ? 'bg-[#0f1626] border-white/[0.12] text-white'
                              : 'bg-white border-slate-300 text-slate-900'
                          }`}
                        />
                      </label>
                    </div>
                    <label className="flex items-center gap-1.5 font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={showTableDots}
                        onChange={(e) => setShowTableDots(e.target.checked)}
                        className="accent-emerald-500"
                      />
                      <span>Plot</span>
                    </label>
                  </div>

                  {tableRows.length > 0 ? (
                    <div className="rounded-lg overflow-hidden border border-slate-200 dark:border-white/[0.08]">
                      <div
                        className={`grid grid-cols-2 px-3 py-1.5 text-[11px] font-bold font-mono ${
                          darkMode ? 'bg-[#0f1626] text-slate-400' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        <span>x</span>
                        <span className="text-right">y = f(x)</span>
                      </div>
                      <div className="divide-y divide-slate-200/70 dark:divide-white/[0.06]">
                        {tableRows.map((row) => (
                          <button
                            key={row.x}
                            type="button"
                            onClick={() => {
                              if (Number.isFinite(row.y)) {
                                focusPointOnCanvas(
                                  row,
                                  `(${fmtNum(row.x)}, ${fmtNum(row.y)})`,
                                  selectedExplicit?.color || '#2563eb'
                                );
                              }
                            }}
                            className={`w-full grid grid-cols-2 px-3 py-1.5 text-xs font-mono tabular-nums cursor-pointer transition-colors ${
                              darkMode ? 'hover:bg-white/[0.05]' : 'hover:bg-white'
                            }`}
                          >
                            <span className="text-left font-semibold">{fmtNum(row.x)}</span>
                            <span className="text-right font-bold text-amber-600 dark:text-amber-400">
                              {Number.isFinite(row.y) ? fmtNum(row.y, 3) : 'undef'}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <p className={`text-xs ${mutedText}`}>
                      Select an explicit function <code className="font-mono">y = f(x)</code> to view its value table.
                    </p>
                  )}
                </div>
              )}
            </section>
          </div>

          {/* COMPACT COLLAPSIBLE MATH KEYPAD */}
          <div className={`border-t ${darkMode ? 'border-white/[0.08] bg-[#0d1424]' : 'border-slate-200 bg-slate-50'}`}>
            <button
              type="button"
              onClick={() => setShowKeypad((p) => !p)}
              className="w-full px-3.5 py-2 flex items-center justify-between text-xs font-bold cursor-pointer"
            >
              <span className="flex items-center gap-1.5">
                <Keyboard className="w-3.5 h-3.5 text-amber-500" />
                <span>Math Keypad</span>
              </span>
              {showKeypad ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
            </button>
            {showKeypad && (
              <div className="px-3 pb-3 grid grid-cols-7 gap-1.5">
                {MATH_KEYPAD_KEYS.map((k) => (
                  <button
                    key={k.label}
                    type="button"
                    title={k.title}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleInsertKeypad(k.insert);
                    }}
                    className={`py-1.5 rounded-lg border text-xs font-mono font-bold cursor-pointer transition-colors ${
                      darkMode
                        ? 'bg-[#162038] border-white/[0.1] text-slate-100 hover:bg-[#1e2c4a]'
                        : 'bg-white border-slate-200 text-slate-800 hover:bg-amber-50 hover:border-amber-300'
                    }`}
                  >
                    {k.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* RIGHT DOMINANT INTERACTIVE CANVAS STAGE (8 cols on lg, ~67%) */}
        <div
          className={`lg:col-span-8 relative flex flex-col ${
            isFullscreen ? 'h-[calc(100vh-52px)]' : 'h-[480px] sm:h-[580px] lg:h-[680px]'
          }`}
        >
          <SmartMathCanvas
            darkMode={darkMode}
            expressions={compiledExpressions}
            selectedExprId={effectiveSelectedId}
            params={paramValues}
            angleUnit={angleUnit}
            viewCenter={viewCenter}
            pxPerUnit={pxPerUnit}
            onChangeView={(c, px) => {
              setViewCenter(c);
              setPxPerUnit(px);
            }}
            showGrid={showGrid}
            showKeyPoints={showKeyPoints}
            showTableDots={showTableDots}
            tablePoints={tableRows}
            keyPoints={keyPoints}
            selectedInsights={selectedInsights}
            pinnedPoint={pinnedPoint}
            onSelectPinnedPoint={setPinnedPoint}
            onHoverMathChange={setHoverMath}
            inequalityMode={inequalityMode}
            lpAnalysis={lpAnalysis}
            lpUnwantedMode={effectiveLpUnwanted}
            lpObjP={lpObjP}
            lpObjQ={lpObjQ}
            showLpObjective={showLpObjective}
            calculusEnabled={calculusEnabled}
            showTangent={showTangent}
            showNormal={showNormal}
            showDerivativeCurve={showDerivativeCurve}
            showIntegral={showIntegral}
            calcX0={calcX0}
            calcIntA={calcIntA}
            calcIntB={calcIntB}
            onChangeCalcX0={setCalcX0}
            onChangeCalcIntA={setCalcIntA}
            onChangeCalcIntB={setCalcIntB}
            showUnitCircle={showUnitCircle}
            unitAngleDeg={unitAngleDeg}
            onChangeUnitAngleDeg={(deg) => {
              setUnitCirclePlaying(false);
              setUnitAngleDeg(deg);
            }}
            onUpdateParams={handleUpdateParamsFromCanvas}
            onViewportBoundsChange={setViewportBounds}
          />

          {/* MINIMAL FLOATING CANVAS CONTROLS (Top-Right) */}
          <div className="absolute top-3 right-3 flex flex-col gap-1.5 z-10">
            <button
              type="button"
              onClick={() => setPxPerUnit((p) => Math.min(260, p * 1.25))}
              title="Zoom In"
              className={`w-9 h-9 rounded-xl border flex items-center justify-center cursor-pointer ${toolbarBtn}`}
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setPxPerUnit((p) => Math.max(12, p / 1.25))}
              title="Zoom Out"
              className={`w-9 h-9 rounded-xl border flex items-center justify-center cursor-pointer ${toolbarBtn}`}
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setViewCenter({ x: 0, y: 0 });
                setPxPerUnit(46);
                setPinnedPoint(null);
              }}
              title="Reset View"
              className={`w-9 h-9 rounded-xl border flex items-center justify-center cursor-pointer ${toolbarBtn}`}
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setShowGrid((p) => !p)}
              title={showGrid ? 'Hide Grid' : 'Show Grid'}
              className={`w-9 h-9 rounded-xl border flex items-center justify-center cursor-pointer ${
                showGrid
                  ? darkMode
                    ? 'bg-sky-500/20 border-sky-400/50 text-sky-300'
                    : 'bg-sky-50 border-sky-400 text-sky-700'
                  : toolbarBtn
              }`}
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setShowKeyPoints((p) => !p)}
              title={showKeyPoints ? 'Hide Key Points' : 'Show Key Points'}
              className={`w-9 h-9 rounded-xl border flex items-center justify-center cursor-pointer ${
                showKeyPoints
                  ? darkMode
                    ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                    : 'bg-emerald-50 border-emerald-400 text-emerald-700'
                  : toolbarBtn
              }`}
            >
              <CircleDot className="w-4 h-4" />
            </button>
          </div>

          {/* UNIT CIRCLE PLAY/PAUSE CONTROLS (directly below mini unit circle when active) */}
          {showUnitCircle && (
            <div className="absolute top-[208px] left-[14px] flex items-center gap-1.5 z-10">
              <button
                type="button"
                onClick={() => setUnitCirclePlaying((p) => !p)}
                className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1 cursor-pointer ${toolbarBtn}`}
              >
                {unitCirclePlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3 fill-current" />}
                <span>{unitCirclePlaying ? 'Pause' : 'Spin'}</span>
              </button>
              {[30, 45, 90, 180].map((deg) => (
                <button
                  key={deg}
                  type="button"
                  onClick={() => {
                    setUnitCirclePlaying(false);
                    setUnitAngleDeg(deg);
                  }}
                  className={`px-2 py-1 rounded-lg border text-[10px] font-mono font-bold cursor-pointer ${toolbarBtn}`}
                >
                  {deg}°
                </button>
              ))}
            </div>
          )}

          {/* SUBTLE BOTTOM-LEFT COORDINATE READOUT */}
          <div className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-2">
            <div
              className={`px-2.5 py-1 rounded-lg border text-[11px] font-mono font-semibold tabular-nums ${
                darkMode
                  ? 'bg-[#0f1626]/90 border-white/[0.1] text-slate-300'
                  : 'bg-white/90 border-slate-200 text-slate-700 shadow-xs'
              }`}
            >
              {hoverMath
                ? `(${fmtNum(hoverMath.x)}, ${fmtNum(hoverMath.y)})`
                : 'Drag to pan · Scroll to zoom'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SmartMathStudio;
