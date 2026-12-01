import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Maximize2, Minimize2, Pause, Play, RotateCcw } from 'lucide-react';
import {
  EarthSphere3DScene,
  type GeoCoord,
  type RouteHighlightMode,
} from './EarthSphere3DScene';

export interface MathEarthSphereLabProps {
  darkMode?: boolean;
  activeClass?: string;
}

type EarthPresetMode = 'meridian' | 'parallel' | 'free';

interface CityOption {
  name: string;
  lat: number;
  lon: number;
}

const CITIES: CityOption[] = [
  { name: 'Dar es Salaam', lat: -7, lon: 39 },
  { name: 'Dodoma', lat: -6, lon: 36 },
  { name: 'Nairobi', lat: -1, lon: 37 },
  { name: 'Cairo', lat: 30, lon: 31 },
  { name: 'Cape Town', lat: -34, lon: 18 },
  { name: 'London', lat: 51, lon: 0 },
  { name: 'Accra', lat: 6, lon: 0 },
  { name: 'New York', lat: 41, lon: -74 },
  { name: 'Tokyo', lat: 36, lon: 140 },
  { name: 'Sydney', lat: -34, lon: 151 },
  { name: 'São Paulo', lat: -24, lon: -47 },
  { name: 'Moscow', lat: 56, lon: 38 },
];

const EARTH_RADIUS_KM = 6370;

function formatLat(lat: number): string {
  if (lat === 0) return '0° (Eq)';
  return `${Math.abs(lat)}° ${lat > 0 ? 'N' : 'S'}`;
}

function formatLon(lon: number): string {
  if (lon === 0) return '0° (PM)';
  return `${Math.abs(lon)}° ${lon > 0 ? 'E' : 'W'}`;
}

function shortestLonDiff(lonA: number, lonB: number): number {
  let diff = Math.abs(lonB - lonA);
  if (diff > 180) diff = 360 - diff;
  return diff;
}

function formatHours(hours: number): string {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  if (m === 60) return `${h + 1}h 00m`;
  return `${h}h ${String(m).padStart(2, '0')}m`;
}

export const MathEarthSphereLab: React.FC<MathEarthSphereLabProps> = ({
  darkMode = false,
}) => {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [mode, setMode] = useState<EarthPresetMode>('parallel');
  const [pointA, setPointA] = useState<GeoCoord>({ lat: 40, lon: -20 });
  const [pointB, setPointB] = useState<GeoCoord>({ lat: 40, lon: 80 });
  const [xrayMode, setXrayMode] = useState<boolean>(true);
  const [isFlying, setIsFlying] = useState<boolean>(false);
  const [flightRoute, setFlightRoute] = useState<'great' | 'small'>('great');
  const [speedKmh, setSpeedKmh] = useState<number>(800);
  const [dropTarget, setDropTarget] = useState<'A' | 'B' | null>(null);
  const [focusToken, setFocusToken] = useState<number>(0);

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

  const applyMode = (nextMode: EarthPresetMode) => {
    setMode(nextMode);
    setDropTarget(null);
    if (nextMode === 'meridian') {
      // Dar es Salaam (7°S, 39°E) to North along same 39°E meridian (30°N, 39°E)
      setPointA({ lat: -7, lon: 39 });
      setPointB({ lat: 30, lon: 39 });
      setFlightRoute('great');
    } else if (nextMode === 'parallel') {
      // Classic Form 4 NECTA parallel comparison at 40°N
      setPointA({ lat: 40, lon: -20 });
      setPointB({ lat: 40, lon: 80 });
      setFlightRoute('small');
    } else {
      // Dar es Salaam to London
      setPointA({ lat: -7, lon: 39 });
      setPointB({ lat: 51, lon: 0 });
      setFlightRoute('great');
    }
    setFocusToken((t) => t + 1);
  };

  // Exact Earth-as-a-Sphere calculations
  const math = useMemo(() => {
    const lat1 = (pointA.lat * Math.PI) / 180;
    const lat2 = (pointB.lat * Math.PI) / 180;
    const dLatDeg = Math.abs(pointB.lat - pointA.lat);
    const dLonDeg = shortestLonDiff(pointA.lon, pointB.lon);
    const dLonRad = (dLonDeg * Math.PI) / 180;

    // Central Great Circle angle α (radians) via spherical law of cosines
    const cosAlpha = Math.max(
      -1,
      Math.min(1, Math.sin(lat1) * Math.sin(lat2) + Math.cos(lat1) * Math.cos(lat2) * Math.cos(dLonRad))
    );
    const alphaRad = Math.acos(cosAlpha);
    const alphaDeg = (alphaRad * 180) / Math.PI;

    // Great Circle Distance
    const greatKm = (alphaDeg / 360) * 2 * Math.PI * EARTH_RADIUS_KM;
    const greatNm = 60 * alphaDeg;

    // Small Circle Parallel of Latitude at Point A's latitude θ
    const thetaDeg = Math.abs(pointA.lat);
    const cosTheta = Math.cos(lat1);
    const smallRadiusKm = EARTH_RADIUS_KM * cosTheta;
    const smallKm = (dLonDeg / 360) * 2 * Math.PI * smallRadiusKm;
    const smallNm = 60 * dLonDeg * cosTheta;

    const sameParallel = Math.abs(pointA.lat - pointB.lat) < 0.5;
    const sameMeridian = dLonDeg < 0.5;

    const activeDistKm = flightRoute === 'small' && sameParallel ? smallKm : greatKm;
    const flightHours = speedKmh > 0 ? activeDistKm / speedKmh : 0;
    const savingKm = sameParallel ? Math.max(0, smallKm - greatKm) : 0;

    return {
      dLatDeg,
      dLonDeg,
      alphaDeg,
      thetaDeg,
      cosTheta,
      smallRadiusKm,
      greatKm,
      greatNm,
      smallKm,
      smallNm,
      sameParallel,
      sameMeridian,
      flightHours,
      savingKm,
    };
  }, [pointA, pointB, flightRoute, speedKmh]);

  const routeMode: RouteHighlightMode =
    mode === 'parallel' || math.sameParallel ? 'both' : 'great';

  const handleSetLatA = (val: number) => {
    setPointA((prev) => ({ ...prev, lat: val }));
    if (mode === 'parallel') {
      setPointB((prev) => ({ ...prev, lat: val }));
    }
  };

  const handleSetLonA = (val: number) => {
    setPointA((prev) => ({ ...prev, lon: val }));
    if (mode === 'meridian') {
      setPointB((prev) => ({ ...prev, lon: val }));
    }
  };

  const handleSetLatB = (val: number) => {
    setPointB((prev) => ({ ...prev, lat: val }));
    if (mode === 'parallel') {
      setPointA((prev) => ({ ...prev, lat: val }));
    }
  };

  const handleSetLonB = (val: number) => {
    setPointB((prev) => ({ ...prev, lon: val }));
    if (mode === 'meridian') {
      setPointA((prev) => ({ ...prev, lon: val }));
    }
  };

  const handleDropCoord = (target: 'A' | 'B', coord: GeoCoord) => {
    setMode('free');
    if (target === 'A') setPointA(coord);
    else setPointB(coord);
    setDropTarget(null);
  };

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
        <div className="flex flex-wrap items-center gap-2">
          <div
            className={`inline-flex rounded-lg border p-0.5 text-xs font-bold ${
              darkMode ? 'border-white/[0.12] bg-[#151e33]' : 'border-slate-200 bg-slate-100'
            }`}
          >
            {(
              [
                { id: 'parallel', label: 'Same Latitude (Small Circle)' },
                { id: 'meridian', label: 'Same Meridian (Great Circle)' },
                { id: 'free', label: 'Any Two Cities' },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => applyMode(m.id)}
                className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors whitespace-nowrap ${
                  mode === m.id ? 'bg-amber-500 text-slate-950' : mutedText
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setXrayMode((v) => !v)}
            className={`px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer transition-colors whitespace-nowrap ${
              xrayMode
                ? 'bg-emerald-600 border-emerald-500 text-white'
                : btnCls
            }`}
          >
            {xrayMode ? 'Inside Globe: X-Ray ON (r = R cos θ)' : 'Show Inside Globe (r = R cos θ)'}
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

      {/* TWO-ZONE SANDBOX */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0">
        {/* LEFT CONTROL & FORMULA DECK */}
        <aside
          className={`lg:col-span-4 border-b lg:border-b-0 lg:border-r p-4 space-y-3.5 overflow-y-auto ${panelBg} ${
            isFullscreen ? 'lg:max-h-[calc(100vh-52px)]' : 'lg:max-h-[680px]'
          }`}
        >
          {/* PIN A CONTROLS */}
          <div className={`rounded-xl border p-3 space-y-2.5 ${subCardBg}`}>
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-bold text-amber-600 dark:text-amber-400">
                Pin A ({formatLat(pointA.lat)}, {formatLon(pointA.lon)})
              </div>
              <button
                type="button"
                onClick={() => setDropTarget((t) => (t === 'A' ? null : 'A'))}
                className={`px-2 py-0.5 rounded-md border text-[11px] font-bold cursor-pointer ${
                  dropTarget === 'A'
                    ? 'bg-amber-500 border-amber-400 text-slate-950'
                    : btnCls
                }`}
              >
                {dropTarget === 'A' ? 'Click Globe…' : 'Drop on Globe'}
              </button>
            </div>

            {mode === 'free' && (
              <select
                aria-label="Choose preset city for Pin A"
                value=""
                onChange={(e) => {
                  const city = CITIES.find((c) => c.name === e.target.value);
                  if (city) {
                    setPointA({ lat: city.lat, lon: city.lon });
                    setFocusToken((t) => t + 1);
                  }
                }}
                className={`w-full px-2.5 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                  darkMode
                    ? 'bg-[#0f1626] border-white/[0.12] text-slate-200'
                    : 'bg-white border-slate-200 text-slate-800'
                }`}
              >
                <option value="">Quick-pick City for Pin A…</option>
                {CITIES.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name} ({formatLat(c.lat)}, {formatLon(c.lon)})
                  </option>
                ))}
              </select>
            )}

            <div className="space-y-1">
              <div className="flex justify-between text-[11px] font-mono tabular-nums">
                <span className={mutedText}>Latitude (θ)</span>
                <span className="font-bold">{formatLat(pointA.lat)}</span>
              </div>
              <input
                type="range"
                min={-80}
                max={80}
                step={1}
                value={pointA.lat}
                onChange={(e) => handleSetLatA(parseInt(e.target.value, 10))}
                className="w-full accent-amber-500 cursor-pointer"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[11px] font-mono tabular-nums">
                <span className={mutedText}>Longitude</span>
                <span className="font-bold">{formatLon(pointA.lon)}</span>
              </div>
              <input
                type="range"
                min={-180}
                max={180}
                step={1}
                value={pointA.lon}
                onChange={(e) => handleSetLonA(parseInt(e.target.value, 10))}
                className="w-full accent-amber-500 cursor-pointer"
              />
            </div>
          </div>

          {/* PIN B CONTROLS */}
          <div className={`rounded-xl border p-3 space-y-2.5 ${subCardBg}`}>
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                Pin B ({formatLat(pointB.lat)}, {formatLon(pointB.lon)})
              </div>
              <button
                type="button"
                onClick={() => setDropTarget((t) => (t === 'B' ? null : 'B'))}
                className={`px-2 py-0.5 rounded-md border text-[11px] font-bold cursor-pointer ${
                  dropTarget === 'B'
                    ? 'bg-emerald-500 border-emerald-400 text-slate-950'
                    : btnCls
                }`}
              >
                {dropTarget === 'B' ? 'Click Globe…' : 'Drop on Globe'}
              </button>
            </div>

            {mode === 'free' && (
              <select
                aria-label="Choose preset city for Pin B"
                value=""
                onChange={(e) => {
                  const city = CITIES.find((c) => c.name === e.target.value);
                  if (city) {
                    setPointB({ lat: city.lat, lon: city.lon });
                    setFocusToken((t) => t + 1);
                  }
                }}
                className={`w-full px-2.5 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                  darkMode
                    ? 'bg-[#0f1626] border-white/[0.12] text-slate-200'
                    : 'bg-white border-slate-200 text-slate-800'
                }`}
              >
                <option value="">Quick-pick City for Pin B…</option>
                {CITIES.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name} ({formatLat(c.lat)}, {formatLon(c.lon)})
                  </option>
                ))}
              </select>
            )}

            <div className="space-y-1">
              <div className="flex justify-between text-[11px] font-mono tabular-nums">
                <span className={mutedText}>Latitude</span>
                <span className="font-bold">{formatLat(pointB.lat)}</span>
              </div>
              <input
                type="range"
                min={-80}
                max={80}
                step={1}
                value={pointB.lat}
                onChange={(e) => handleSetLatB(parseInt(e.target.value, 10))}
                className="w-full accent-emerald-500 cursor-pointer"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[11px] font-mono tabular-nums">
                <span className={mutedText}>Longitude</span>
                <span className="font-bold">{formatLon(pointB.lon)}</span>
              </div>
              <input
                type="range"
                min={-180}
                max={180}
                step={1}
                value={pointB.lon}
                onChange={(e) => handleSetLonB(parseInt(e.target.value, 10))}
                className="w-full accent-emerald-500 cursor-pointer"
              />
            </div>
          </div>

          {/* FLIGHT ANIMATION & SPEED */}
          <div className={`rounded-xl border p-3 space-y-2.5 ${subCardBg}`}>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsFlying((f) => !f)}
                className="flex-1 py-2 px-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                {isFlying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isFlying ? 'Pause 3D Flight' : 'Fly Airplane Along Route'}</span>
              </button>
              <button
                type="button"
                onClick={() => applyMode(mode)}
                title="Reset positions"
                className={`p-2 rounded-lg border cursor-pointer ${btnCls}`}
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>

            {math.sameParallel && (
              <div className="grid grid-cols-2 gap-1.5 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => setFlightRoute('great')}
                  className={`py-1.5 rounded-lg border cursor-pointer ${
                    flightRoute === 'great'
                      ? 'bg-amber-500/20 border-amber-500 text-amber-700 dark:text-amber-300'
                      : btnCls
                  }`}
                >
                  Great Circle (Shortest)
                </button>
                <button
                  type="button"
                  onClick={() => setFlightRoute('small')}
                  className={`py-1.5 rounded-lg border cursor-pointer ${
                    flightRoute === 'small'
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-700 dark:text-emerald-300'
                      : btnCls
                  }`}
                >
                  Parallel (Small Circle)
                </button>
              </div>
            )}

            <div className="space-y-1">
              <div className="flex justify-between text-[11px] font-mono tabular-nums">
                <span className={mutedText}>Aircraft Speed (v)</span>
                <span className="font-bold">
                  {speedKmh} km/h · {Math.round(speedKmh / 1.852)} knots
                </span>
              </div>
              <input
                type="range"
                min={300}
                max={1000}
                step={25}
                value={speedKmh}
                onChange={(e) => setSpeedKmh(parseInt(e.target.value, 10))}
                className="w-full accent-sky-500 cursor-pointer"
              />
            </div>
          </div>

          {/* LIVE STEP-BY-STEP EARTH SPHERE FORMULAS */}
          <div className="space-y-2 text-xs">
            {/* Great Circle Card */}
            <div
              className={`rounded-xl border p-3 space-y-1.5 ${
                darkMode
                  ? 'bg-amber-500/10 border-amber-400/30'
                  : 'bg-amber-50 border-amber-300'
              }`}
            >
              <div className="flex items-center justify-between font-bold">
                <span className="text-amber-700 dark:text-amber-300">
                  Great Circle (Shortest Path)
                </span>
                <span className="font-mono tabular-nums">α = {math.alphaDeg.toFixed(1)}°</span>
              </div>
              <div className="font-mono text-[11px] opacity-90 tabular-nums">
                d = (α / 360°) × 2πR · R = {EARTH_RADIUS_KM} km
              </div>
              <div className="flex items-baseline justify-between pt-0.5 font-mono font-black text-sm tabular-nums">
                <span>{Math.round(math.greatKm).toLocaleString()} km</span>
                <span className="text-xs font-bold opacity-85">
                  {Math.round(math.greatNm).toLocaleString()} nm
                </span>
              </div>
            </div>

            {/* Parallel of Latitude (Small Circle) Card */}
            <div
              className={`rounded-xl border p-3 space-y-1.5 ${
                darkMode
                  ? 'bg-emerald-500/10 border-emerald-400/30'
                  : 'bg-emerald-50 border-emerald-300'
              }`}
            >
              <div className="flex items-center justify-between font-bold">
                <span className="text-emerald-700 dark:text-emerald-300">
                  Parallel Radius at {formatLat(pointA.lat)}
                </span>
                <span className="font-mono tabular-nums">β = {math.dLonDeg.toFixed(0)}°</span>
              </div>
              <div className="font-mono text-[11px] opacity-90 tabular-nums">
                r = R cos({math.thetaDeg}°) = {Math.round(math.smallRadiusKm).toLocaleString()} km
              </div>
              {math.sameParallel ? (
                <>
                  <div className="flex items-baseline justify-between pt-0.5 font-mono font-black text-sm tabular-nums">
                    <span>{Math.round(math.smallKm).toLocaleString()} km</span>
                    <span className="text-xs font-bold opacity-85">
                      {Math.round(math.smallNm).toLocaleString()} nm
                    </span>
                  </div>
                  {math.savingKm > 15 && (
                    <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 pt-0.5">
                      Great Circle saves {Math.round(math.savingKm).toLocaleString()} km by curving poleward!
                    </div>
                  )}
                </>
              ) : (
                <div className={`text-[11px] ${mutedText}`}>
                  Switch to Same Latitude mode to compare the full Small Circle arc against the Great Circle.
                </div>
              )}
            </div>

            {/* Flight Time */}
            <div className={`flex items-center justify-between px-3 py-2 rounded-lg border ${subCardBg}`}>
              <span className={mutedText}>
                Flight Time ({flightRoute === 'small' && math.sameParallel ? 'Parallel' : 'Great Circle'})
              </span>
              <span className="font-mono font-bold tabular-nums">
                {formatHours(math.flightHours)}
              </span>
            </div>
          </div>
        </aside>

        {/* RIGHT DOMINANT 3D GLOBE VIEWPORT */}
        <div
          className={`lg:col-span-8 relative select-none overflow-hidden ${
            isFullscreen ? 'h-[calc(100vh-52px)]' : 'h-[480px] sm:h-[580px] lg:h-[680px]'
          }`}
        >
          <EarthSphere3DScene
            darkMode={darkMode}
            pointA={pointA}
            pointB={pointB}
            routeMode={routeMode}
            xrayMode={xrayMode}
            showParallelTriangle
            isFlying={isFlying}
            flightRoute={math.sameParallel ? flightRoute : 'great'}
            dropTarget={dropTarget}
            onDropCoord={handleDropCoord}
            cameraFocusToken={focusToken}
          />

          <div
            className={`pointer-events-none absolute bottom-3 left-3 px-2.5 py-1 rounded-lg border text-[11px] font-semibold ${
              darkMode
                ? 'bg-[#0f1626] border-white/[0.12] text-slate-300'
                : 'bg-white border-slate-200 text-slate-700'
            }`}
          >
            {dropTarget
              ? `Click anywhere on the 3D Earth to place Pin ${dropTarget}`
              : 'Drag to spin the 3D globe · Scroll to zoom · Toggle X-Ray to see r = R cos θ inside'}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MathEarthSphereLab;
