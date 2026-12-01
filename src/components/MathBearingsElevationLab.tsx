import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Maximize2, Minimize2, Pause, Play, RotateCcw } from 'lucide-react';
import {
  BearingsElevation3DScene,
  type BearingsLabMode,
  type CameraPresetKey,
  type ElevationFocus,
} from './BearingsElevation3DScene';

export interface MathBearingsElevationLabProps {
  darkMode?: boolean;
  activeClass?: string;
}

function fmt3Fig(deg: number): string {
  const n = ((Math.round(deg) % 360) + 360) % 360;
  return `${String(n).padStart(3, '0')}°`;
}

function compassNotation(deg: number): string {
  const b = ((deg % 360) + 360) % 360;
  if (b === 0) return 'Due North';
  if (b === 90) return 'Due East';
  if (b === 180) return 'Due South';
  if (b === 270) return 'Due West';
  if (b < 90) return `N ${b.toFixed(0)}° E`;
  if (b < 180) return `S ${(180 - b).toFixed(0)}° E`;
  if (b < 270) return `S ${(b - 180).toFixed(0)}° W`;
  return `N ${(360 - b).toFixed(0)}° W`;
}

export const MathBearingsElevationLab: React.FC<MathBearingsElevationLabProps> = ({
  darkMode = false,
}) => {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [mode, setMode] = useState<BearingsLabMode>('elevation');
  const [cameraPreset, setCameraPreset] = useState<{ key: CameraPresetKey; token: number }>({
    key: 'default',
    token: 0,
  });

  // Mode 1: Elevation & Depression state
  const [towerHeightM, setTowerHeightM] = useState<number>(60);
  const [shipDistM, setShipDistM] = useState<number>(140);
  const [planeAltM, setPlaneAltM] = useState<number>(165);
  const [planeDistM, setPlaneDistM] = useState<number>(190);
  const [elevationFocus, setElevationFocus] = useState<ElevationFocus>('both');

  // Mode 2: 3-Figure Bearings state
  const [bearing1Deg, setBearing1Deg] = useState<number>(60);
  const [dist1Km, setDist1Km] = useState<number>(10);
  const [twoLegs, setTwoLegs] = useState<boolean>(true);
  const [bearing2Deg, setBearing2Deg] = useState<number>(145);
  const [dist2Km, setDist2Km] = useState<number>(8);
  const [showBackBearing, setShowBackBearing] = useState<boolean>(true);
  const [isSailing, setIsSailing] = useState<boolean>(false);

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

  const switchMode = (nextMode: BearingsLabMode) => {
    setMode(nextMode);
    setCameraPreset((prev) => ({ key: 'default', token: prev.token + 1 }));
  };

  // Mode 1 Calculations
  const elevMath = useMemo(() => {
    const angleRad = Math.atan2(towerHeightM, shipDistM);
    const angleDeg = (angleRad * 180) / Math.PI;
    const hypM = Math.hypot(towerHeightM, shipDistM);
    const planeHeightAboveLantern = Math.max(1, planeAltM - towerHeightM);
    const planeAngleDeg = (Math.atan2(planeHeightAboveLantern, planeDistM) * 180) / Math.PI;
    const planeHypM = Math.hypot(planeHeightAboveLantern, planeDistM);

    return {
      angleDeg,
      hypM,
      tanVal: towerHeightM / shipDistM,
      planeHeightAboveLantern,
      planeAngleDeg,
      planeHypM,
    };
  }, [towerHeightM, shipDistM, planeAltM, planeDistM]);

  // Mode 2 Calculations (Vector + Cosine Rule + Sine Rule)
  const bearMath = useMemo(() => {
    const r1 = (bearing1Deg * Math.PI) / 180;
    const bx = Math.sin(r1) * dist1Km;
    const by = Math.cos(r1) * dist1Km; // +Y = North

    const backBearingAB = (bearing1Deg + 180) % 360;

    const r2 = (bearing2Deg * Math.PI) / 180;
    const cx = bx + Math.sin(r2) * dist2Km;
    const cy = by + Math.cos(r2) * dist2Km;

    // Direct distance AC via Cosine Rule (and exact vector norm)
    const distAC = Math.hypot(cx, cy);
    // Bearing of C from A
    let bearingAC = (Math.atan2(cx, cy) * 180) / Math.PI;
    if (bearingAC < 0) bearingAC += 360;
    // Direct return bearing from C back to Port A
    const returnBearingCA = (bearingAC + 180) % 360;

    // Interior angle at B between BA and BC
    const diffB = Math.abs(backBearingAB - bearing2Deg);
    const interiorB = diffB > 180 ? 360 - diffB : diffB;

    return {
      backBearingAB,
      distAC,
      bearingAC,
      returnBearingCA,
      interiorB,
      eastKm: twoLegs ? cx : bx,
      northKm: twoLegs ? cy : by,
    };
  }, [bearing1Deg, dist1Km, bearing2Deg, dist2Km, twoLegs]);

  const panelBg = darkMode
    ? 'bg-[#0f1626] border-white/[0.08] text-slate-100'
    : 'bg-white border-slate-200 text-slate-900';
  const subCardBg = darkMode
    ? 'bg-[#151e33] border-white/[0.08]'
    : 'bg-slate-50 border-slate-200/90';
  const mutedText = darkMode ? 'text-slate-400' : 'text-slate-500';
  const btnCls = darkMode
    ? 'bg-[#151e33] hover:bg-[#1c2842] border-white/[0.12] text-slate-200'
    : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700';

  return (
    <div
      ref={wrapperRef}
      className={`rounded-2xl border overflow-hidden flex flex-col ${
        darkMode
          ? 'bg-[#0b1120] border-white/[0.08] text-slate-100'
          : 'bg-slate-50 border-slate-200 text-slate-900 shadow-sm'
      } ${isFullscreen ? 'fixed inset-0 z-[100] rounded-none border-0 h-screen' : 'min-h-[680px]'}`}
    >
      {/* TOP BAR */}
      <div
        className={`px-4 py-2.5 border-b flex flex-wrap items-center justify-between gap-2.5 ${
          darkMode ? 'bg-[#0d1424] border-white/[0.08]' : 'bg-white border-slate-200'
        }`}
      >
        <div
          className={`inline-flex rounded-lg border p-0.5 text-xs font-bold ${
            darkMode ? 'border-white/[0.12] bg-[#151e33]' : 'border-slate-200 bg-slate-100'
          }`}
        >
          <button
            type="button"
            onClick={() => switchMode('elevation')}
            className={`px-3 py-1 rounded-md cursor-pointer transition-colors whitespace-nowrap ${
              mode === 'elevation' ? 'bg-amber-500 text-slate-950' : mutedText
            }`}
          >
            Angles of Elevation & Depression
          </button>
          <button
            type="button"
            onClick={() => switchMode('bearings')}
            className={`px-3 py-1 rounded-md cursor-pointer transition-colors whitespace-nowrap ${
              mode === 'bearings' ? 'bg-amber-500 text-slate-950' : mutedText
            }`}
          >
            3-Figure Bearings (000°–360°)
          </button>
        </div>

        <button
          type="button"
          onClick={toggleFullscreen}
          title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          className={`p-1.5 rounded-lg border cursor-pointer ${btnCls}`}
        >
          {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>
      </div>

      {/* TWO-ZONE WORKSPACE */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0">
        {/* LEFT CONTROL & SOLVER DECK */}
        <aside
          className={`lg:col-span-4 border-b lg:border-b-0 lg:border-r p-4 space-y-3.5 overflow-y-auto ${panelBg} ${
            isFullscreen ? 'lg:max-h-[calc(100vh-52px)]' : 'lg:max-h-[680px]'
          }`}
        >
          {mode === 'elevation' ? (
            <>
              {/* Sightline Focus Selector */}
              <div className={`rounded-xl border p-3 space-y-2.5 ${subCardBg}`}>
                <div className="text-xs font-bold">Sightline Experiment</div>
                <div className="grid grid-cols-2 gap-1.5 text-[11px] font-bold">
                  {(
                    [
                      { id: 'both', label: 'Elevation & Depression' },
                      { id: 'elevation', label: 'Ship Looking Up' },
                      { id: 'depression', label: 'Tower Looking Down' },
                      { id: 'airplane', label: 'Ship + Airplane' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setElevationFocus(opt.id)}
                      className={`py-1.5 px-2 rounded-lg border cursor-pointer transition-colors ${
                        elevationFocus === opt.id
                          ? 'bg-sky-600 border-sky-500 text-white'
                          : btnCls
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Dimension Sliders */}
              <div className={`rounded-xl border p-3.5 space-y-3 ${subCardBg}`}>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-mono tabular-nums">
                    <span className={mutedText}>Lighthouse Height (h)</span>
                    <span className="font-bold text-sky-600 dark:text-sky-400">{towerHeightM} m</span>
                  </div>
                  <input
                    type="range"
                    min={15}
                    max={120}
                    step={5}
                    value={towerHeightM}
                    onChange={(e) => setTowerHeightM(parseInt(e.target.value, 10))}
                    className="w-full accent-sky-500 cursor-pointer"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-mono tabular-nums">
                    <span className={mutedText}>Ship Horizontal Distance (d)</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">{shipDistM} m</span>
                  </div>
                  <input
                    type="range"
                    min={35}
                    max={280}
                    step={5}
                    value={shipDistM}
                    onChange={(e) => setShipDistM(parseInt(e.target.value, 10))}
                    className="w-full accent-emerald-500 cursor-pointer"
                  />
                </div>

                {elevationFocus === 'airplane' && (
                  <>
                    <div className="space-y-1 pt-1 border-t border-slate-200 dark:border-white/[0.08]">
                      <div className="flex justify-between text-xs font-mono tabular-nums">
                        <span className={mutedText}>Airplane Altitude</span>
                        <span className="font-bold">{planeAltM} m</span>
                      </div>
                      <input
                        type="range"
                        min={towerHeightM + 20}
                        max={300}
                        step={5}
                        value={Math.max(towerHeightM + 20, planeAltM)}
                        onChange={(e) => setPlaneAltM(parseInt(e.target.value, 10))}
                        className="w-full accent-emerald-500 cursor-pointer"
                      />
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs font-mono tabular-nums">
                        <span className={mutedText}>Airplane Horizontal Dist.</span>
                        <span className="font-bold">{planeDistM} m</span>
                      </div>
                      <input
                        type="range"
                        min={60}
                        max={300}
                        step={10}
                        value={planeDistM}
                        onChange={(e) => setPlaneDistM(parseInt(e.target.value, 10))}
                        className="w-full accent-emerald-500 cursor-pointer"
                      />
                    </div>
                  </>
                )}
              </div>

              {/* Live Right-Triangle Solution */}
              <div
                className={`rounded-xl border p-3.5 space-y-2 text-xs ${
                  darkMode
                    ? 'bg-amber-500/10 border-amber-400/35'
                    : 'bg-amber-50 border-amber-300'
                }`}
              >
                <div className="flex items-center justify-between font-bold">
                  <span className="text-amber-700 dark:text-amber-300">Trigonometry Solution</span>
                  <span className="font-mono text-sm font-black tabular-nums">
                    θ = φ = {elevMath.angleDeg.toFixed(1)}°
                  </span>
                </div>
                <div className="font-mono text-[11px] space-y-1 tabular-nums">
                  <div>
                    tan(θ) = Opp / Adj = {towerHeightM} / {shipDistM} = {elevMath.tanVal.toFixed(3)}
                  </div>
                  <div>
                    θ = tan⁻¹({elevMath.tanVal.toFixed(3)}) = <strong>{elevMath.angleDeg.toFixed(1)}°</strong>
                  </div>
                  <div>
                    Line of Sight L = √({towerHeightM}² + {shipDistM}²) = <strong>{elevMath.hypM.toFixed(1)} m</strong>
                  </div>
                </div>
                <div className="pt-1 border-t border-amber-400/25 text-[11px] font-semibold">
                  Because the top and sea-level horizontal lines are parallel, Angle of Depression (φ) always equals Angle of Elevation (θ) by Alternate Interior Angles.
                </div>
              </div>

              {elevationFocus === 'airplane' && (
                <div
                  className={`rounded-xl border p-3 space-y-1 text-xs ${
                    darkMode
                      ? 'bg-emerald-500/10 border-emerald-400/30'
                      : 'bg-emerald-50 border-emerald-300'
                  }`}
                >
                  <div className="flex justify-between font-bold">
                    <span className="text-emerald-700 dark:text-emerald-300">Tower → Airplane</span>
                    <span className="font-mono tabular-nums">
                      Elev = {elevMath.planeAngleDeg.toFixed(1)}°
                    </span>
                  </div>
                  <div className="font-mono text-[11px] tabular-nums">
                    Δh = {elevMath.planeHeightAboveLantern} m · Slant = {elevMath.planeHypM.toFixed(1)} m
                  </div>
                </div>
              )}
            </>
          ) : (
            <>
              {/* Voyage Mode Toggle + Sail Button */}
              <div className={`rounded-xl border p-3 space-y-2.5 ${subCardBg}`}>
                <div className="grid grid-cols-2 gap-1.5 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setTwoLegs(false)}
                    className={`py-1.5 rounded-lg border cursor-pointer ${
                      !twoLegs ? 'bg-sky-600 border-sky-500 text-white' : btnCls
                    }`}
                  >
                    1-Leg (A → B)
                  </button>
                  <button
                    type="button"
                    onClick={() => setTwoLegs(true)}
                    className={`py-1.5 rounded-lg border cursor-pointer ${
                      twoLegs ? 'bg-sky-600 border-sky-500 text-white' : btnCls
                    }`}
                  >
                    2-Leg Triangle (A → B → C)
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsSailing((s) => !s)}
                    className="flex-1 py-2 px-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    {isSailing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{isSailing ? 'Pause Ship Voyage' : 'Sail 3D Ship Along Bearing'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setBearing1Deg(60);
                      setDist1Km(10);
                      setBearing2Deg(145);
                      setDist2Km(8);
                      setIsSailing(false);
                    }}
                    title="Reset voyage"
                    className={`p-2 rounded-lg border cursor-pointer ${btnCls}`}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>

                <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer pt-0.5">
                  <input
                    type="checkbox"
                    checked={showBackBearing}
                    onChange={(e) => setShowBackBearing(e.target.checked)}
                    className="accent-sky-500"
                  />
                  <span>Show Back Bearing (A from B = β₁ ± 180°)</span>
                </label>
              </div>

              {/* Leg 1 Controls */}
              <div className={`rounded-xl border p-3 space-y-2.5 ${subCardBg}`}>
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-amber-600 dark:text-amber-400">Leg 1: Port A → Buoy B</span>
                  <span className="font-mono tabular-nums">
                    {fmt3Fig(bearing1Deg)} ({compassNotation(bearing1Deg)})
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-mono tabular-nums">
                    <span className={mutedText}>Bearing β₁ (Clockwise from N)</span>
                    <span className="font-bold">{fmt3Fig(bearing1Deg)}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={355}
                    step={5}
                    value={bearing1Deg}
                    onChange={(e) => setBearing1Deg(parseInt(e.target.value, 10))}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-mono tabular-nums">
                    <span className={mutedText}>Distance d₁ (AB)</span>
                    <span className="font-bold">{dist1Km} km</span>
                  </div>
                  <input
                    type="range"
                    min={4}
                    max={16}
                    step={1}
                    value={dist1Km}
                    onChange={(e) => setDist1Km(parseInt(e.target.value, 10))}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                </div>
              </div>

              {/* Leg 2 Controls */}
              {twoLegs && (
                <div className={`rounded-xl border p-3 space-y-2.5 ${subCardBg}`}>
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-emerald-600 dark:text-emerald-400">Leg 2: Buoy B → Port C</span>
                    <span className="font-mono tabular-nums">{fmt3Fig(bearing2Deg)}</span>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-mono tabular-nums">
                      <span className={mutedText}>Bearing β₂ from B</span>
                      <span className="font-bold">{fmt3Fig(bearing2Deg)}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={355}
                      step={5}
                      value={bearing2Deg}
                      onChange={(e) => setBearing2Deg(parseInt(e.target.value, 10))}
                      className="w-full accent-emerald-500 cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-mono tabular-nums">
                      <span className={mutedText}>Distance d₂ (BC)</span>
                      <span className="font-bold">{dist2Km} km</span>
                    </div>
                    <input
                      type="range"
                      min={4}
                      max={16}
                      step={1}
                      value={dist2Km}
                      onChange={(e) => setDist2Km(parseInt(e.target.value, 10))}
                      className="w-full accent-emerald-500 cursor-pointer"
                    />
                  </div>
                </div>
              )}

              {/* Live Navigation & Cosine Rule Readout */}
              <div className="space-y-2 text-xs">
                <div className={`flex justify-between px-3 py-2 rounded-lg border ${subCardBg}`}>
                  <span className={mutedText}>Back Bearing (A from B)</span>
                  <span className="font-mono font-bold text-sky-600 dark:text-sky-400 tabular-nums">
                    {fmt3Fig(bearMath.backBearingAB)}
                  </span>
                </div>

                {twoLegs ? (
                  <div
                    className={`rounded-xl border p-3 space-y-1.5 ${
                      darkMode
                        ? 'bg-rose-500/10 border-rose-400/30'
                        : 'bg-rose-50 border-rose-300'
                    }`}
                  >
                    <div className="flex justify-between font-bold">
                      <span className="text-rose-700 dark:text-rose-300">Direct Distance AC (Cosine Rule)</span>
                      <span className="font-mono text-sm font-black tabular-nums">
                        {bearMath.distAC.toFixed(2)} km
                      </span>
                    </div>
                    <div className="font-mono text-[11px] opacity-90 tabular-nums">
                      ∠ABC = {bearMath.interiorB.toFixed(0)}° · AC² = {dist1Km}² + {dist2Km}² − 2({dist1Km})({dist2Km})cos({bearMath.interiorB.toFixed(0)}°)
                    </div>
                    <div className="flex justify-between pt-1 font-mono text-[11px] font-bold tabular-nums">
                      <span>Bearing C from A: {fmt3Fig(bearMath.bearingAC)}</span>
                      <span>Return C → A: {fmt3Fig(bearMath.returnBearingCA)}</span>
                    </div>
                  </div>
                ) : (
                  <div className={`rounded-xl border p-3 space-y-1 font-mono text-[11px] tabular-nums ${subCardBg}`}>
                    <div className="flex justify-between">
                      <span className={mutedText}>North Component (d₁ cos β₁)</span>
                      <span className="font-bold">{bearMath.northKm.toFixed(2)} km</span>
                    </div>
                    <div className="flex justify-between">
                      <span className={mutedText}>East Component (d₁ sin β₁)</span>
                      <span className="font-bold">{bearMath.eastKm.toFixed(2)} km</span>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </aside>

        {/* RIGHT DOMINANT 3D COASTAL DIORAMA */}
        <div
          className={`lg:col-span-8 relative select-none overflow-hidden ${
            isFullscreen ? 'h-[calc(100vh-52px)]' : 'h-[480px] sm:h-[580px] lg:h-[680px]'
          }`}
        >
          <BearingsElevation3DScene
            darkMode={darkMode}
            mode={mode}
            towerHeightM={towerHeightM}
            shipDistM={shipDistM}
            planeAltM={planeAltM}
            planeDistM={planeDistM}
            elevationFocus={elevationFocus}
            bearing1Deg={bearing1Deg}
            dist1Km={dist1Km}
            twoLegs={twoLegs}
            bearing2Deg={bearing2Deg}
            dist2Km={dist2Km}
            showBackBearing={showBackBearing}
            isSailing={isSailing}
            cameraPreset={cameraPreset}
          />

          <div
            className={`pointer-events-none absolute bottom-3 left-3 px-2.5 py-1 rounded-lg border text-[11px] font-semibold ${
              darkMode
                ? 'bg-[#0f1626] border-white/[0.12] text-slate-300'
                : 'bg-white border-slate-200 text-slate-700'
            }`}
          >
            {mode === 'elevation'
              ? 'Drag to orbit the 3D lighthouse & ship · Switch to Side Triangle for a clean right-angle view'
              : 'All 3-figure bearings are measured clockwise from North (000°) · Switch to Top-Down Map to read the compass'}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MathBearingsElevationLab;
