import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Maximize2, Minimize2, RotateCcw } from 'lucide-react';
import {
  MarbleBox3DScene,
  type MarbleColorKey,
  type MarbleSpec,
} from './MarbleBox3DScene';

export interface MathTreeDiagram3DLabProps {
  darkMode?: boolean;
  activeClass?: string;
  embedded?: boolean;
  parentFullscreen?: boolean;
}

const COLOR_META: Record<
  MarbleColorKey,
  { name: string; short: string; hex: string; lightBg: string; darkBg: string; dotCls: string }
> = {
  red: {
    name: 'Red',
    short: 'R',
    hex: '#ef4444',
    lightBg: 'bg-rose-50 border-rose-300 text-rose-800',
    darkBg: 'bg-rose-500/15 border-rose-400/35 text-rose-200',
    dotCls: 'bg-rose-500',
  },
  blue: {
    name: 'Blue',
    short: 'B',
    hex: '#3b82f6',
    lightBg: 'bg-sky-50 border-sky-300 text-sky-800',
    darkBg: 'bg-sky-500/15 border-sky-400/35 text-sky-200',
    dotCls: 'bg-sky-500',
  },
  green: {
    name: 'Green',
    short: 'G',
    hex: '#10b981',
    lightBg: 'bg-emerald-50 border-emerald-300 text-emerald-800',
    darkBg: 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200',
    dotCls: 'bg-emerald-500',
  },
};

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function reduceFrac(num: number, den: number): string {
  if (num === 0) return '0';
  const g = gcd(num, den);
  return `${num / g}/${den / g}`;
}

function secureRandInt(maxExclusive: number): number {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    return Math.floor((buf[0] / 0x100000000) * maxExclusive);
  }
  return Math.floor(Math.random() * maxExclusive);
}

export const MathTreeDiagram3DLab: React.FC<MathTreeDiagram3DLabProps> = ({
  darkMode = false,
  embedded = false,
  parentFullscreen = false,
}) => {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const effectiveFullscreen = embedded ? parentFullscreen : isFullscreen;

  // Experiment settings
  const [withReplacement, setWithReplacement] = useState<boolean>(false);
  const [useThreeColors, setUseThreeColors] = useState<boolean>(false);
  const [redCount, setRedCount] = useState<number>(4);
  const [blueCount, setBlueCount] = useState<number>(6);
  const [greenCount, setGreenCount] = useState<number>(2);

  // Interactive 2-step draw state
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [firstIndex, setFirstIndex] = useState<number | null>(null);
  const [secondIndex, setSecondIndex] = useState<number | null>(null);
  const [animToken, setAnimToken] = useState<number>(0);
  const [hoveredBranch, setHoveredBranch] = useState<string | null>(null);
  const [pairCounts, setPairCounts] = useState<Record<string, number>>({});
  const [totalExperiments, setTotalExperiments] = useState<number>(0);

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

  const activeColors = useMemo<MarbleColorKey[]>(
    () => (useThreeColors ? ['red', 'blue', 'green'] : ['red', 'blue']),
    [useThreeColors]
  );

  const countsMap = useMemo<Record<MarbleColorKey, number>>(
    () => ({
      red: redCount,
      blue: blueCount,
      green: useThreeColors ? greenCount : 0,
    }),
    [redCount, blueCount, greenCount, useThreeColors]
  );

  // Physical marble array inside the 3D box
  const marbles = useMemo<MarbleSpec[]>(() => {
    const list: MarbleSpec[] = [];
    let id = 0;
    for (let i = 0; i < redCount; i++) list.push({ id: id++, color: 'red' });
    for (let i = 0; i < blueCount; i++) list.push({ id: id++, color: 'blue' });
    if (useThreeColors) {
      for (let i = 0; i < greenCount; i++) list.push({ id: id++, color: 'green' });
    }
    return list;
  }, [redCount, blueCount, greenCount, useThreeColors]);

  const totalMarbles = marbles.length;

  const firstColor: MarbleColorKey | null =
    firstIndex !== null && marbles[firstIndex] ? marbles[firstIndex].color : null;
  const secondColor: MarbleColorKey | null =
    secondIndex !== null && marbles[secondIndex] ? marbles[secondIndex].color : null;

  const clearCurrentDraw = useCallback(() => {
    setStep(0);
    setFirstIndex(null);
    setSecondIndex(null);
  }, []);

  const resetAll = useCallback(() => {
    setStep(0);
    setFirstIndex(null);
    setSecondIndex(null);
    setPairCounts({});
    setTotalExperiments(0);
  }, []);

  // Reset current draw if box composition or replacement mode changes
  useEffect(() => {
    setStep(0);
    setFirstIndex(null);
    setSecondIndex(null);
    setPairCounts({});
    setTotalExperiments(0);
  }, [withReplacement, useThreeColors, redCount, blueCount, greenCount]);

  const handleDrawStep = useCallback(() => {
    if (totalMarbles < 2) return;

    if (step === 0 || step === 2) {
      // Perform 1st Draw
      const idx1 = secureRandInt(totalMarbles);
      setFirstIndex(idx1);
      setSecondIndex(null);
      setStep(1);
      setAnimToken((t) => t + 1);
      return;
    }

    // Perform 2nd Draw
    if (step === 1 && firstIndex !== null) {
      let idx2 = secureRandInt(totalMarbles);
      if (!withReplacement) {
        const remaining: number[] = [];
        for (let i = 0; i < totalMarbles; i++) {
          if (i !== firstIndex) remaining.push(i);
        }
        idx2 = remaining[secureRandInt(remaining.length)];
      }
      setSecondIndex(idx2);
      setStep(2);
      setAnimToken((t) => t + 1);

      const c1 = marbles[firstIndex].color;
      const c2 = marbles[idx2].color;
      const key = `${c1}-${c2}`;
      setPairCounts((prev) => ({ ...prev, [key]: (prev[key] || 0) + 1 }));
      setTotalExperiments((n) => n + 1);
    }
  }, [step, firstIndex, totalMarbles, withReplacement, marbles]);

  // Build exact mathematical tree branches
  const treeBranches = useMemo(() => {
    const den1 = totalMarbles;
    const den2 = withReplacement ? totalMarbles : Math.max(1, totalMarbles - 1);

    return activeColors.map((c1) => {
      const n1 = countsMap[c1];
      const children = activeColors.map((c2) => {
        const n2 = withReplacement ? countsMap[c2] : Math.max(0, countsMap[c2] - (c1 === c2 ? 1 : 0));
        const prodNum = n1 * n2;
        const prodDen = den1 * den2;
        return {
          key: `${c1}-${c2}`,
          c1,
          c2,
          n1,
          den1,
          n2,
          den2,
          prodNum,
          prodDen,
          reduced: reduceFrac(prodNum, prodDen),
          prob: prodDen > 0 ? prodNum / prodDen : 0,
        };
      });
      return {
        c1,
        n1,
        den1,
        prob1: den1 > 0 ? n1 / den1 : 0,
        children,
      };
    });
  }, [activeColors, countsMap, totalMarbles, withReplacement]);

  const flatOutcomes = useMemo(
    () => treeBranches.flatMap((b) => b.children),
    [treeBranches]
  );

  // Active highlighted path (either hovered branch or currently drawn 3D path)
  const activeKey = hoveredBranch || (step === 2 && firstColor && secondColor ? `${firstColor}-${secondColor}` : null);
  const activeFirstColor: MarbleColorKey | null = hoveredBranch
    ? (hoveredBranch.split('-')[0] as MarbleColorKey)
    : firstColor;
  const activeOutcome = activeKey ? flatOutcomes.find((o) => o.key === activeKey) || null : null;

  // SVG Tree Diagram Geometry (responsive clean viewBox)
  const svgW = 720;
  const svgH = useThreeColors ? 320 : 250;
  const xRoot = 62;
  const xMid = 265;
  const xLeaf = 485;

  const panelBg = darkMode ? 'bg-[#0f1626] border-white/[0.08] text-slate-100' : 'bg-white border-slate-200 text-slate-900';
  const subCardBg = darkMode ? 'bg-[#151e33] border-white/[0.08]' : 'bg-slate-50 border-slate-200/90';
  const mutedText = darkMode ? 'text-slate-400' : 'text-slate-500';
  const btnCls = darkMode
    ? 'bg-[#151e33] hover:bg-[#1c2842] border-white/[0.12] text-slate-200'
    : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700';

  return (
    <div
      ref={wrapperRef}
      className={`flex flex-col flex-1 min-h-0 ${
        embedded
          ? ''
          : `rounded-2xl border overflow-hidden ${
              darkMode
                ? 'bg-[#0b1120] border-white/[0.08] text-slate-100'
                : 'bg-slate-50 border-slate-200 text-slate-900 shadow-sm'
            } ${isFullscreen ? 'fixed inset-0 z-[100] rounded-none border-0 h-screen' : 'min-h-[680px]'}`
      }`}
    >
      {/* TOP BAR: Replacement Mode & Color Mode */}
      <div
        className={`px-4 py-2 border-b flex flex-wrap items-center justify-between gap-2.5 ${
          darkMode ? 'bg-[#0d1424]/80 border-white/[0.08]' : 'bg-slate-50/90 border-slate-200'
        }`}
      >
        <div className="flex items-center gap-2 flex-wrap">
          <div
            className={`inline-flex rounded-lg border p-0.5 text-xs font-bold ${
              darkMode ? 'border-white/[0.12] bg-[#151e33]' : 'border-slate-200 bg-slate-100'
            }`}
          >
            <button
              type="button"
              onClick={() => setWithReplacement(false)}
              className={`px-3 py-1 rounded-md cursor-pointer transition-colors ${
                !withReplacement ? 'bg-amber-500 text-slate-950' : mutedText
              }`}
            >
              Without Replacement
            </button>
            <button
              type="button"
              onClick={() => setWithReplacement(true)}
              className={`px-3 py-1 rounded-md cursor-pointer transition-colors ${
                withReplacement ? 'bg-emerald-500 text-slate-950' : mutedText
              }`}
            >
              With Replacement
            </button>
          </div>

          <div
            className={`inline-flex rounded-lg border p-0.5 text-xs font-bold ${
              darkMode ? 'border-white/[0.12] bg-[#151e33]' : 'border-slate-200 bg-slate-100'
            }`}
          >
            <button
              type="button"
              onClick={() => setUseThreeColors(false)}
              className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
                !useThreeColors ? 'bg-sky-600 text-white' : mutedText
              }`}
            >
              2 Colors
            </button>
            <button
              type="button"
              onClick={() => setUseThreeColors(true)}
              className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
                useThreeColors ? 'bg-sky-600 text-white' : mutedText
              }`}
            >
              3 Colors
            </button>
          </div>
        </div>

        {!embedded && (
          <button
            type="button"
            onClick={toggleFullscreen}
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            className={`p-1.5 rounded-lg border cursor-pointer ${btnCls}`}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        )}
      </div>

      {/* TWO-ZONE WORKSPACE */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0">
        {/* LEFT CONTROL DECK */}
        <aside
          className={`lg:col-span-4 border-b lg:border-b-0 lg:border-r p-4 space-y-4 overflow-y-auto ${panelBg} ${
            effectiveFullscreen
              ? embedded
                ? 'lg:max-h-[calc(100vh-98px)]'
                : 'lg:max-h-[calc(100vh-52px)]'
              : 'lg:max-h-[660px]'
          }`}
        >
          {/* 1. Interactive Draw Button + Live Step Explanation */}
          <div className={`rounded-xl border p-3.5 space-y-3 ${subCardBg}`}>
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold">Step-by-Step Marble Draw</span>
              <span className="font-mono font-bold tabular-nums text-amber-600 dark:text-amber-400">
                Step {step} / 2
              </span>
            </div>

            <button
              type="button"
              onClick={handleDrawStep}
              className={`w-full py-2.5 rounded-lg text-sm font-black tracking-tight cursor-pointer transition-colors ${
                step === 1
                  ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                  : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
              }`}
            >
              {step === 0
                ? 'Draw 1st Marble from Box'
                : step === 1
                ? 'Draw 2nd Marble from Box'
                : 'Draw Next Pair (1st Marble)'}
            </button>

            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={clearCurrentDraw}
                className={`flex-1 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ${btnCls}`}
              >
                Put Marbles Back
              </button>
              <button
                type="button"
                onClick={resetAll}
                className={`px-3 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1 cursor-pointer ${btnCls}`}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>

            {/* Crystal-clear plain-English explanation of what just happened */}
            <div
              className={`rounded-lg border p-2.5 text-xs leading-relaxed ${
                darkMode ? 'bg-[#0f1626] border-white/[0.08]' : 'bg-white border-slate-200'
              }`}
            >
              {step === 0 && (
                <span>
                  Box has <strong className="font-mono">{totalMarbles}</strong> marbles.{' '}
                  {withReplacement
                    ? 'In With Replacement mode, the 1st marble returns to the box before the 2nd draw.'
                    : 'In Without Replacement mode, the 1st marble stays outside so the box shrinks by 1.'}
                </span>
              )}
              {step === 1 && firstColor && (
                <span>
                  1st draw picked <strong style={{ color: COLOR_META[firstColor].hex }}>{COLOR_META[firstColor].name}</strong>{' '}
                  (<span className="font-mono font-bold">{countsMap[firstColor]}/{totalMarbles}</span>).{' '}
                  {withReplacement ? (
                    <>
                      It returned to the box, so all <strong className="font-mono">{totalMarbles}</strong> marbles remain for Draw 2!
                    </>
                  ) : (
                    <>
                      It stays on Tray 1, so only{' '}
                      <strong className="font-mono">{countsMap[firstColor] - 1}</strong> {COLOR_META[firstColor].name} &amp;{' '}
                      <strong className="font-mono">{totalMarbles - 1}</strong> total marbles remain inside!
                    </>
                  )}
                </span>
              )}
              {step === 2 && firstColor && secondColor && (
                <span>
                  Result:{' '}
                  <strong style={{ color: COLOR_META[firstColor].hex }}>{COLOR_META[firstColor].name}</strong> then{' '}
                  <strong style={{ color: COLOR_META[secondColor].hex }}>{COLOR_META[secondColor].name}</strong>.{' '}
                  {(() => {
                    const out = flatOutcomes.find((o) => o.key === `${firstColor}-${secondColor}`);
                    if (!out) return null;
                    return (
                      <span className="font-mono font-bold">
                        P = {out.n1}/{out.den1} × {out.n2}/{out.den2} = {out.reduced} ({(out.prob * 100).toFixed(1)}%)
                      </span>
                    );
                  })()}
                </span>
              )}
            </div>
          </div>

          {/* 2. Box Contents Sliders */}
          <div className={`rounded-xl border p-3.5 space-y-3 ${subCardBg}`}>
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold">Marbles Inside Box</span>
              <span className="font-mono font-bold tabular-nums">Total = {totalMarbles}</span>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs font-mono tabular-nums">
                <span className="flex items-center gap-1.5 font-semibold">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" />
                  Red Marbles
                </span>
                <span className="font-bold">{redCount}</span>
              </div>
              <input
                type="range"
                min={1}
                max={6}
                step={1}
                value={redCount}
                onChange={(e) => setRedCount(parseInt(e.target.value, 10))}
                className="w-full accent-rose-500 cursor-pointer"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs font-mono tabular-nums">
                <span className="flex items-center gap-1.5 font-semibold">
                  <span className="w-2.5 h-2.5 rounded-full bg-sky-500 inline-block" />
                  Blue Marbles
                </span>
                <span className="font-bold">{blueCount}</span>
              </div>
              <input
                type="range"
                min={1}
                max={6}
                step={1}
                value={blueCount}
                onChange={(e) => setBlueCount(parseInt(e.target.value, 10))}
                className="w-full accent-sky-500 cursor-pointer"
              />
            </div>

            {useThreeColors && (
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-mono tabular-nums">
                  <span className="flex items-center gap-1.5 font-semibold">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
                    Green Marbles
                  </span>
                  <span className="font-bold">{greenCount}</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={4}
                  step={1}
                  value={greenCount}
                  onChange={(e) => setGreenCount(parseInt(e.target.value, 10))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
              </div>
            )}
          </div>

          {/* 3. Live Selected Branch & Outcome Tallies */}
          <div className={`rounded-xl border p-3 space-y-2 text-xs ${subCardBg}`}>
            <div className="flex items-center justify-between">
              <span className="font-bold">Branch Probabilities</span>
              <span className={`font-mono ${mutedText}`}>Draws: {totalExperiments}</span>
            </div>
            <div className="space-y-1">
              {flatOutcomes.map((o) => {
                const isLit = activeKey === o.key;
                const hits = pairCounts[o.key] || 0;
                return (
                  <button
                    key={o.key}
                    type="button"
                    onMouseEnter={() => setHoveredBranch(o.key)}
                    onMouseLeave={() => setHoveredBranch(null)}
                    onClick={() => setHoveredBranch((prev) => (prev === o.key ? null : o.key))}
                    className={`w-full px-2.5 py-1.5 rounded-lg border flex items-center justify-between font-mono text-[11px] tabular-nums cursor-pointer transition-colors ${
                      isLit
                        ? darkMode
                          ? 'bg-amber-500/20 border-amber-400/50 text-amber-200 font-bold'
                          : 'bg-amber-50 border-amber-400 text-amber-950 font-bold'
                        : darkMode
                        ? 'bg-[#0f1626] border-white/[0.06] hover:border-white/[0.16]'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 font-sans font-bold">
                      <span className={`w-2 h-2 rounded-full ${COLOR_META[o.c1].dotCls}`} />
                      <span>{COLOR_META[o.c1].short}</span>
                      <span className="opacity-50">→</span>
                      <span className={`w-2 h-2 rounded-full ${COLOR_META[o.c2].dotCls}`} />
                      <span>{COLOR_META[o.c2].short}</span>
                    </span>
                    <span>
                      {o.reduced} ({(o.prob * 100).toFixed(1)}%)
                    </span>
                    <span className={mutedText}>×{hits}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* RIGHT DOMINANT STAGE: TOP = 3D MARBLE BOX, BOTTOM = LIVE TREE DIAGRAM */}
        <div
          className={`lg:col-span-8 flex flex-col min-h-0 ${
            effectiveFullscreen
              ? embedded
                ? 'h-[calc(100vh-98px)]'
                : 'h-[calc(100vh-52px)]'
              : 'min-h-[600px] lg:h-[660px]'
          }`}
        >
          {/* TOP 52%: INTERACTIVE 3D MARBLE BOX */}
          <div className="relative flex-[52] min-h-[260px] border-b border-slate-200 dark:border-white/[0.08]">
            <MarbleBox3DScene
              darkMode={darkMode}
              marbles={marbles}
              withReplacement={withReplacement}
              step={step}
              firstIndex={firstIndex}
              secondIndex={secondIndex}
              animToken={animToken}
              onClickBox={handleDrawStep}
            />
            <div
              className={`pointer-events-none absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold ${
                darkMode
                  ? 'bg-[#0f1626] border-white/[0.12] text-slate-300'
                  : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              Click the 3D box to draw · Drag to orbit ·{' '}
              {withReplacement ? 'Marble returns after Draw 1' : 'Marble stays out after Draw 1'}
            </div>
          </div>

          {/* BOTTOM 48%: SYNCHRONIZED INTERACTIVE PROBABILITY TREE DIAGRAM */}
          <div
            className={`flex-[48] p-3 flex flex-col justify-between overflow-x-auto ${
              darkMode ? 'bg-[#0b1120]' : 'bg-white'
            }`}
          >
            <div className="flex items-center justify-between gap-2 px-1 pb-1 text-xs">
              <div className="flex items-center gap-2 font-bold">
                <span>Live Probability Tree Diagram</span>
                <span className={`font-mono text-[11px] ${mutedText}`}>
                  ({withReplacement ? `Denominators stay ${totalMarbles} → ${totalMarbles}` : `Denominator drops ${totalMarbles} → ${totalMarbles - 1}`})
                </span>
              </div>
              {activeOutcome && (
                <div className="font-mono text-[11px] font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                  P({COLOR_META[activeOutcome.c1].short}, {COLOR_META[activeOutcome.c2].short}) ={' '}
                  {activeOutcome.n1}/{activeOutcome.den1} × {activeOutcome.n2}/{activeOutcome.den2} ={' '}
                  {activeOutcome.reduced}
                </div>
              )}
            </div>

            <div className="flex-1 flex items-center justify-center min-h-[210px]">
              <svg
                viewBox={`0 0 ${svgW} ${svgH}`}
                className="w-full h-full max-h-[285px] select-none"
                role="img"
                aria-label="Interactive Probability Tree Diagram"
              >
                {/* Column headers */}
                <text
                  x={xRoot}
                  y={16}
                  textAnchor="middle"
                  className="text-[11px] font-bold"
                  fill={darkMode ? '#94a3b8' : '#64748b'}
                >
                  BOX ({totalMarbles})
                </text>
                <text
                  x={xMid}
                  y={16}
                  textAnchor="middle"
                  className="text-[11px] font-bold"
                  fill={darkMode ? '#94a3b8' : '#64748b'}
                >
                  1st DRAW
                </text>
                <text
                  x={xLeaf}
                  y={16}
                  textAnchor="middle"
                  className="text-[11px] font-bold"
                  fill={darkMode ? '#94a3b8' : '#64748b'}
                >
                  2nd DRAW
                </text>
                <text
                  x={612}
                  y={16}
                  textAnchor="middle"
                  className="text-[11px] font-bold"
                  fill={darkMode ? '#94a3b8' : '#64748b'}
                >
                  OUTCOME &amp; PROBABILITY
                </text>

                {(() => {
                  const rootY = svgH / 2 + 10;
                  const topPad = 36;
                  const usableH = svgH - topPad - 18;
                  const totalLeaves = flatOutcomes.length;
                  const leafStep = usableH / Math.max(1, totalLeaves);

                  const leafYs = new Map<string, number>();
                  flatOutcomes.forEach((o, i) => {
                    leafYs.set(o.key, topPad + (i + 0.5) * leafStep);
                  });

                  return (
                    <>
                      {/* Branches & Mid Nodes */}
                      {treeBranches.map((br) => {
                        const childYs = br.children.map((c) => leafYs.get(c.key)!);
                        const midY = (childYs[0] + childYs[childYs.length - 1]) / 2;
                        const isMidActive = activeFirstColor === br.c1;
                        const col1 = COLOR_META[br.c1].hex;

                        return (
                          <g key={br.c1}>
                            {/* Root -> 1st Draw branch */}
                            <line
                              x1={xRoot + 20}
                              y1={rootY}
                              x2={xMid - 18}
                              y2={midY}
                              stroke={isMidActive ? col1 : darkMode ? '#334155' : '#cbd5e1'}
                              strokeWidth={isMidActive ? 3.5 : 1.8}
                              strokeLinecap="round"
                            />
                            {/* Fraction label on 1st branch */}
                            <rect
                              x={(xRoot + xMid) / 2 - 22}
                              y={(rootY + midY) / 2 - 11}
                              width={44}
                              height={20}
                              rx={5}
                              fill={darkMode ? '#0f1626' : '#f8fafc'}
                              stroke={isMidActive ? col1 : darkMode ? '#334155' : '#cbd5e1'}
                              strokeWidth={1.2}
                            />
                            <text
                              x={(xRoot + xMid) / 2}
                              y={(rootY + midY) / 2 + 3}
                              textAnchor="middle"
                              className="text-[11px] font-mono font-bold"
                              fill={isMidActive ? col1 : darkMode ? '#e2e8f0' : '#0f172a'}
                            >
                              {br.n1}/{br.den1}
                            </text>

                            {/* 1st Draw -> 2nd Draw branches */}
                            {br.children.map((ch) => {
                              const ly = leafYs.get(ch.key)!;
                              const isLeafActive = activeKey === ch.key;
                              const col2 = COLOR_META[ch.c2].hex;
                              const fracChanged = !withReplacement;

                              return (
                                <g
                                  key={ch.key}
                                  className="cursor-pointer"
                                  onMouseEnter={() => setHoveredBranch(ch.key)}
                                  onMouseLeave={() => setHoveredBranch(null)}
                                  onClick={() =>
                                    setHoveredBranch((prev) => (prev === ch.key ? null : ch.key))
                                  }
                                >
                                  <line
                                    x1={xMid + 18}
                                    y1={midY}
                                    x2={xLeaf - 16}
                                    y2={ly}
                                    stroke={isLeafActive ? col2 : darkMode ? '#334155' : '#cbd5e1'}
                                    strokeWidth={isLeafActive ? 3.5 : 1.6}
                                    strokeLinecap="round"
                                  />

                                  {/* Conditional fraction badge */}
                                  <rect
                                    x={(xMid + xLeaf) / 2 - 22}
                                    y={(midY + ly) / 2 - 10}
                                    width={44}
                                    height={19}
                                    rx={5}
                                    fill={
                                      isLeafActive
                                        ? darkMode
                                          ? '#1e293b'
                                          : '#fef3c7'
                                        : darkMode
                                        ? '#0f1626'
                                        : '#f8fafc'
                                    }
                                    stroke={
                                      isLeafActive
                                        ? '#f59e0b'
                                        : fracChanged
                                        ? darkMode
                                          ? 'rgba(245,158,11,0.45)'
                                          : 'rgba(217,119,6,0.45)'
                                        : darkMode
                                        ? '#334155'
                                        : '#cbd5e1'
                                    }
                                    strokeWidth={1.2}
                                  />
                                  <text
                                    x={(xMid + xLeaf) / 2}
                                    y={(midY + ly) / 2 + 3.5}
                                    textAnchor="middle"
                                    className="text-[10.5px] font-mono font-bold"
                                    fill={
                                      isLeafActive
                                        ? '#f59e0b'
                                        : darkMode
                                        ? '#e2e8f0'
                                        : '#0f172a'
                                    }
                                  >
                                    {ch.n2}/{ch.den2}
                                  </text>

                                  {/* 2nd Draw Leaf Circle */}
                                  <circle
                                    cx={xLeaf}
                                    cy={ly}
                                    r={useThreeColors ? 12 : 15}
                                    fill={col2}
                                    stroke={isLeafActive ? '#fbbf24' : darkMode ? '#0b1120' : '#ffffff'}
                                    strokeWidth={isLeafActive ? 3 : 2}
                                  />
                                  <text
                                    x={xLeaf}
                                    y={ly + 4}
                                    textAnchor="middle"
                                    className="text-[11px] font-extrabold"
                                    fill="#ffffff"
                                  >
                                    {COLOR_META[ch.c2].short}
                                  </text>

                                  {/* Outcome Multiplication Readout */}
                                  <text
                                    x={xLeaf + 26}
                                    y={ly + 4}
                                    textAnchor="start"
                                    className="text-[11px] font-mono font-bold"
                                    fill={
                                      isLeafActive
                                        ? '#f59e0b'
                                        : darkMode
                                        ? '#cbd5e1'
                                        : '#334155'
                                    }
                                  >
                                    ({COLOR_META[ch.c1].short},{COLOR_META[ch.c2].short}) = {ch.prodNum}/
                                    {ch.prodDen} = {ch.reduced} ({(ch.prob * 100).toFixed(1)}%)
                                  </text>
                                </g>
                              );
                            })}

                            {/* 1st Draw Node Circle */}
                            <circle
                              cx={xMid}
                              cy={midY}
                              r={17}
                              fill={col1}
                              stroke={isMidActive ? '#fbbf24' : darkMode ? '#0b1120' : '#ffffff'}
                              strokeWidth={isMidActive ? 3.5 : 2}
                            />
                            <text
                              x={xMid}
                              y={midY + 4}
                              textAnchor="middle"
                              className="text-[12px] font-extrabold"
                              fill="#ffffff"
                            >
                              {COLOR_META[br.c1].short}
                            </text>
                          </g>
                        );
                      })}

                      {/* Root Node */}
                      <circle
                        cx={xRoot}
                        cy={rootY}
                        r={20}
                        fill={darkMode ? '#1e293b' : '#0f172a'}
                        stroke="#f59e0b"
                        strokeWidth={2.5}
                      />
                      <text
                        x={xRoot}
                        y={rootY + 4}
                        textAnchor="middle"
                        className="text-[11px] font-mono font-black"
                        fill="#fbbf24"
                      >
                        Start
                      </text>
                    </>
                  );
                })()}
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MathTreeDiagram3DLab;
