import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Maximize2, Minimize2, RotateCcw, Shuffle } from 'lucide-react';
import {
  Probability3DTable,
  type CardSuit,
  type PlayingCardItem,
  type SimExperiment,
} from './Probability3DTable';
import { MathTreeDiagram3DLab } from './MathTreeDiagram3DLab';

export interface MathProbabilityStatsLabProps {
  darkMode?: boolean;
  activeClass?: string;
}

type StatsTab = 'simulator' | 'tree' | 'distributions';
type DistKind = 'normal' | 'binomial';
type TailMode = 'between' | 'left' | 'right';

const CARD_RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'] as const;
const CARD_SUITS: CardSuit[] = ['spades', 'hearts', 'diamonds', 'clubs'];
const SUIT_SYMBOL: Record<CardSuit, string> = {
  spades: '♠',
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
};

/** Cryptographically unbiased uniform float in [0, 1) */
function secureRandom(): number {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    return buf[0] / 0x100000000;
  }
  return Math.random();
}

function secureRandInt(maxExclusive: number): number {
  return Math.floor(secureRandom() * maxExclusive);
}

function createShuffledDeck(): PlayingCardItem[] {
  const deck: PlayingCardItem[] = [];
  for (const suit of CARD_SUITS) {
    const color: 'red' | 'black' = suit === 'hearts' || suit === 'diamonds' ? 'red' : 'black';
    for (const rank of CARD_RANKS) {
      deck.push({ id: `${rank}-${suit}`, rank, suit, color });
    }
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = secureRandInt(i + 1);
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

// High-precision error function (Abramowitz & Stegun 7.1.26, max error < 1.5e-7)
function erf(x: number): number {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const y =
    1 -
    (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) *
      t) *
      Math.exp(-ax * ax);
  return sign * y;
}

function normalPdf(x: number, mu: number, sigma: number): number {
  const z = (x - mu) / sigma;
  return Math.exp(-0.5 * z * z) / (sigma * Math.sqrt(2 * Math.PI));
}

function normalCdf(x: number, mu: number, sigma: number): number {
  return 0.5 * (1 + erf((x - mu) / (sigma * Math.SQRT2)));
}

function logGamma(z: number): number {
  const g = 7;
  const p = [
    0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313,
    -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6,
    1.5056327351493116e-7,
  ];
  let x = p[0];
  for (let i = 1; i < g + 2; i++) x += p[i] / (z - 1 + i);
  const t = z - 1 + g + 0.5;
  return 0.5 * Math.log(2 * Math.PI) + (z - 0.5) * Math.log(t) - t + Math.log(x);
}

function binomPmf(k: number, n: number, p: number): number {
  if (k < 0 || k > n) return 0;
  if (p <= 0) return k === 0 ? 1 : 0;
  if (p >= 1) return k === n ? 1 : 0;
  const logC = logGamma(n + 1) - logGamma(k + 1) - logGamma(n - k + 1);
  return Math.exp(logC + k * Math.log(p) + (n - k) * Math.log(1 - p));
}

export const MathProbabilityStatsLab: React.FC<MathProbabilityStatsLabProps> = ({
  darkMode = false,
}) => {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [tab, setTab] = useState<StatsTab>('simulator');
  const [size, setSize] = useState({ width: 760, height: 520 });
  const [isFullscreen, setIsFullscreen] = useState(false);

  // 1. 3D Tabletop Simulator State (NO GRAPHS — pure 3D physical simulation + tally counters)
  const [simExp, setSimExp] = useState<SimExperiment>('two_dice');
  const [coinBias, setCoinBias] = useState<number>(0.5);
  const [rollToken, setRollToken] = useState<number>(0);
  const [isInFlight, setIsInFlight] = useState<boolean>(false);
  const [coinOutcome, setCoinOutcome] = useState<'H' | 'T'>(() =>
    secureRandom() < 0.5 ? 'H' : 'T'
  );
  const [diceOutcome, setDiceOutcome] = useState<[number, number]>(() => [
    1 + secureRandInt(6),
    1 + secureRandInt(6),
  ]);
  const [counts, setCounts] = useState<number[]>(() => new Array(11).fill(0));
  const [totalTrials, setTotalTrials] = useState<number>(0);
  const flightTimerRef = useRef<number | null>(null);

  // 52-Card Deck State
  const [deck, setDeck] = useState<PlayingCardItem[]>(() => createShuffledDeck());
  const [drawnCards, setDrawnCards] = useState<PlayingCardItem[]>([]);
  const [cardHistory, setCardHistory] = useState<PlayingCardItem[]>([]);
  const [withReplacement, setWithReplacement] = useState<boolean>(false);

  // 2. Distribution state
  const [distKind, setDistKind] = useState<DistKind>('normal');
  const [mu, setMu] = useState<number>(50);
  const [sigma, setSigma] = useState<number>(10);
  const [tailMode, setTailMode] = useState<TailMode>('between');
  const [normA, setNormA] = useState<number>(40);
  const [normB, setNormB] = useState<number>(65);
  const [showEmpirical, setShowEmpirical] = useState<boolean>(true);

  const [binomN, setBinomN] = useState<number>(20);
  const [binomP, setBinomP] = useState<number>(0.5);
  const [binomA, setBinomA] = useState<number>(7);
  const [binomB, setBinomB] = useState<number>(13);
  const [showNormalApprox, setShowNormalApprox] = useState<boolean>(true);

  const dragRef = useRef<'normA' | 'normB' | null>(null);

  useEffect(() => {
    return () => {
      if (flightTimerRef.current !== null) window.clearTimeout(flightTimerRef.current);
    };
  }, []);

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

  // Simulator experiment metadata
  const simMeta = useMemo(() => {
    if (simExp === 'coin') {
      return {
        labels: ['Heads', 'Tails'],
        theoretical: [coinBias, 1 - coinBias],
        targetIdx: 0,
        targetLabel: 'P(Heads)',
      };
    }
    if (simExp === 'die') {
      return {
        labels: ['1', '2', '3', '4', '5', '6'],
        theoretical: [1 / 6, 1 / 6, 1 / 6, 1 / 6, 1 / 6, 1 / 6],
        targetIdx: 5,
        targetLabel: 'P(Roll = 6)',
      };
    }
    const labels = ['2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];
    const ways = [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1];
    return {
      labels,
      theoretical: ways.map((w) => w / 36),
      targetIdx: 5,
      targetLabel: 'P(Sum = 7)',
    };
  }, [simExp, coinBias]);

  const resetSimulator = useCallback((nextExp: SimExperiment) => {
    if (flightTimerRef.current !== null) {
      window.clearTimeout(flightTimerRef.current);
      flightTimerRef.current = null;
    }
    setIsInFlight(false);
    if (nextExp === 'cards') {
      setDeck(createShuffledDeck());
      setDrawnCards([]);
      setCardHistory([]);
      setTotalTrials(0);
    } else {
      const len = nextExp === 'coin' ? 2 : nextExp === 'die' ? 6 : 11;
      setCounts(new Array(len).fill(0));
      setTotalTrials(0);
    }
  }, []);

  const handleDrawCards = useCallback(
    (numToDraw: number) => {
      let workingDeck = deck.length >= numToDraw ? [...deck] : createShuffledDeck();
      const picked: PlayingCardItem[] = [];

      if (withReplacement) {
        const full = createShuffledDeck();
        for (let i = 0; i < numToDraw; i++) {
          const idx = secureRandInt(full.length);
          picked.push({ ...full[idx], id: `${full[idx].id}-${Date.now()}-${i}` });
        }
      } else {
        for (let i = 0; i < numToDraw; i++) {
          if (workingDeck.length === 0) workingDeck = createShuffledDeck();
          const top = workingDeck.pop()!;
          picked.push(top);
        }
        setDeck(workingDeck);
      }

      setDrawnCards(picked);
      setCardHistory((prev) => {
        const next = [...prev, ...picked];
        setTotalTrials(next.length);
        return next;
      });
      setRollToken((t) => t + 1);
    },
    [deck, withReplacement]
  );

  // Compute all outcomes synchronously BEFORE state updates so coinOutcome & diceOutcome ALWAYS update unpredictably!
  const runSimBatch = useCallback(
    (batchSize: number) => {
      if (simExp === 'cards') {
        handleDrawCards(Math.min(5, batchSize));
        return;
      }

      const len = simExp === 'coin' ? 2 : simExp === 'die' ? 6 : 11;
      const delta = new Array(len).fill(0);
      let finalCoin: 'H' | 'T' = 'H';
      let finalD1 = 1;
      let finalD2 = 1;

      for (let i = 0; i < batchSize; i++) {
        if (simExp === 'coin') {
          const isHeads = secureRandom() < coinBias;
          delta[isHeads ? 0 : 1]++;
          finalCoin = isHeads ? 'H' : 'T';
        } else if (simExp === 'die') {
          const d1 = 1 + secureRandInt(6);
          delta[d1 - 1]++;
          finalD1 = d1;
        } else {
          const d1 = 1 + secureRandInt(6);
          const d2 = 1 + secureRandInt(6);
          delta[d1 + d2 - 2]++;
          finalD1 = d1;
          finalD2 = d2;
        }
      }

      // Immediately launch 3D animation with the brand-new random outcome
      if (simExp === 'coin') {
        setCoinOutcome(finalCoin);
      } else {
        setDiceOutcome([finalD1, finalD2]);
      }
      setRollToken((t) => t + 1);

      // Reveal text result after the 3D object settles on the felt so it isn't spoiled mid-air
      if (flightTimerRef.current !== null) window.clearTimeout(flightTimerRef.current);
      if (batchSize === 1) {
        setIsInFlight(true);
        flightTimerRef.current = window.setTimeout(() => {
          setCounts((prev) => {
            const base = prev.length === len ? prev : new Array(len).fill(0);
            const next = base.map((v, idx) => v + delta[idx]);
            setTotalTrials(next.reduce((a, b) => a + b, 0));
            return next;
          });
          setIsInFlight(false);
          flightTimerRef.current = null;
        }, 780);
      } else {
        setIsInFlight(false);
        setCounts((prev) => {
          const base = prev.length === len ? prev : new Array(len).fill(0);
          const next = base.map((v, idx) => v + delta[idx]);
          setTotalTrials(next.reduce((a, b) => a + b, 0));
          return next;
        });
      }
    },
    [simExp, coinBias, handleDrawCards]
  );

  // Card statistics summary (pure numbers, no graphs)
  const cardStats = useMemo(() => {
    const n = cardHistory.length;
    const suits: Record<CardSuit, number> = { spades: 0, hearts: 0, diamonds: 0, clubs: 0 };
    let reds = 0;
    let aces = 0;
    let faces = 0;
    for (const c of cardHistory) {
      suits[c.suit]++;
      if (c.color === 'red') reds++;
      if (c.rank === 'A') aces++;
      if (c.rank === 'J' || c.rank === 'Q' || c.rank === 'K') faces++;
    }
    return { n, suits, reds, blacks: n - reds, aces, faces };
  }, [cardHistory]);

  // Distribution calculations
  const distStats = useMemo(() => {
    if (distKind === 'normal') {
      const lo = Math.min(normA, normB);
      const hi = Math.max(normA, normB);
      let prob = 0;
      if (tailMode === 'between') prob = normalCdf(hi, mu, sigma) - normalCdf(lo, mu, sigma);
      else if (tailMode === 'left') prob = normalCdf(hi, mu, sigma);
      else prob = 1 - normalCdf(lo, mu, sigma);
      return {
        prob: Math.max(0, Math.min(1, prob)),
        z1: (lo - mu) / sigma,
        z2: (hi - mu) / sigma,
        mean: mu,
        sd: sigma,
        variance: sigma * sigma,
      };
    }
    const lo = Math.max(0, Math.min(binomA, binomB));
    const hi = Math.min(binomN, Math.max(binomA, binomB));
    let prob = 0;
    for (let k = lo; k <= hi; k++) prob += binomPmf(k, binomN, binomP);
    const mean = binomN * binomP;
    const variance = binomN * binomP * (1 - binomP);
    return {
      prob: Math.max(0, Math.min(1, prob)),
      z1: 0,
      z2: 0,
      mean,
      sd: Math.sqrt(variance),
      variance,
    };
  }, [distKind, mu, sigma, tailMode, normA, normB, binomN, binomP, binomA, binomB]);

  // Layout helpers for Normal/Binomial 2D canvas
  const pad = { left: 54, right: 26, top: 34, bottom: 52 };
  const plotW = Math.max(100, size.width - pad.left - pad.right);
  const plotH = Math.max(100, size.height - pad.top - pad.bottom);

  // 2D Canvas Render (Distributions only — Simulator is 100% 3D!)
  useEffect(() => {
    if (tab !== 'distributions') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width: W, height: H } = size;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = darkMode ? '#0b1120' : '#f8fafc';
    ctx.fillRect(0, 0, W, H);

    const axisColor = darkMode ? '#94a3b8' : '#334155';
    const gridColor = darkMode ? 'rgba(148,163,184,0.12)' : 'rgba(15,23,42,0.08)';
    const textColor = darkMode ? '#cbd5e1' : '#334155';
    const baseY = pad.top + plotH;

    ctx.strokeStyle = axisColor;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(pad.left, baseY);
    ctx.lineTo(W - pad.right, baseY);
    ctx.moveTo(pad.left, pad.top);
    ctx.lineTo(pad.left, baseY);
    ctx.stroke();

    if (distKind === 'normal') {
      const xMin = mu - 4 * sigma;
      const xMax = mu + 4 * sigma;
      const peakY = normalPdf(mu, mu, sigma) * 1.15;
      const toX = (val: number) => pad.left + ((val - xMin) / (xMax - xMin)) * plotW;
      const toY = (pdf: number) => baseY - (pdf / peakY) * plotH;

      ctx.strokeStyle = gridColor;
      ctx.lineWidth = 1;
      for (let i = 1; i <= 4; i++) {
        const gy = baseY - (i / 4) * plotH;
        ctx.beginPath();
        ctx.moveTo(pad.left, gy);
        ctx.lineTo(W - pad.right, gy);
        ctx.stroke();
      }

      if (showEmpirical) {
        ctx.save();
        ctx.strokeStyle = darkMode ? 'rgba(148,163,184,0.28)' : 'rgba(100,116,139,0.28)';
        ctx.setLineDash([4, 4]);
        ctx.font = '600 10px "IBM Plex Mono", ui-monospace, monospace';
        ctx.fillStyle = darkMode ? '#94a3b8' : '#64748b';
        ctx.textAlign = 'center';
        for (let k = -3; k <= 3; k++) {
          const vx = mu + k * sigma;
          const sx = toX(vx);
          ctx.beginPath();
          ctx.moveTo(sx, pad.top + 12);
          ctx.lineTo(sx, baseY);
          ctx.stroke();
          ctx.fillText(k === 0 ? 'μ' : `${k > 0 ? '+' : ''}${k}σ`, sx, pad.top + 4);
        }
        ctx.restore();
      }

      const lo = Math.min(normA, normB);
      const hi = Math.max(normA, normB);
      const shadeStart = tailMode === 'left' ? xMin : Math.max(xMin, lo);
      const shadeEnd = tailMode === 'right' ? xMax : Math.min(xMax, hi);

      if (shadeEnd > shadeStart) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(toX(shadeStart), baseY);
        const steps = 160;
        for (let i = 0; i <= steps; i++) {
          const xv = shadeStart + ((shadeEnd - shadeStart) * i) / steps;
          ctx.lineTo(toX(xv), toY(normalPdf(xv, mu, sigma)));
        }
        ctx.lineTo(toX(shadeEnd), baseY);
        ctx.closePath();
        ctx.fillStyle = darkMode ? 'rgba(14,165,233,0.34)' : 'rgba(2,132,199,0.26)';
        ctx.fill();
        ctx.restore();
      }

      ctx.save();
      ctx.beginPath();
      const curveSteps = 220;
      for (let i = 0; i <= curveSteps; i++) {
        const xv = xMin + ((xMax - xMin) * i) / curveSteps;
        const px = toX(xv);
        const py = toY(normalPdf(xv, mu, sigma));
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = darkMode ? '#38bdf8' : '#0284c7';
      ctx.lineWidth = 2.8;
      ctx.stroke();
      ctx.restore();

      ctx.font = '600 10.5px "IBM Plex Mono", ui-monospace, monospace';
      ctx.fillStyle = textColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      for (let k = -3; k <= 3; k++) {
        const vx = mu + k * sigma;
        ctx.fillText(vx.toFixed(1).replace(/\.0$/, ''), toX(vx), baseY + 8);
      }

      const drawBoundHandle = (val: number, tag: string, color: string) => {
        const sx = Math.max(pad.left, Math.min(W - pad.right, toX(val)));
        const py = toY(normalPdf(val, mu, sigma));
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(sx, baseY);
        ctx.lineTo(sx, py);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(sx, baseY, 7.5, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = darkMode ? '#0b1120' : '#ffffff';
        ctx.stroke();

        ctx.font = '700 11px "IBM Plex Mono", ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillStyle = color;
        ctx.fillText(`${tag}=${val.toFixed(1)}`, sx, baseY + 24);
        ctx.restore();
      };

      if (tailMode === 'between' || tailMode === 'right') drawBoundHandle(normA, 'a', '#f59e0b');
      if (tailMode === 'between' || tailMode === 'left') drawBoundHandle(normB, 'b', '#10b981');

      ctx.save();
      ctx.font = '700 14px "IBM Plex Mono", ui-monospace, monospace';
      ctx.textAlign = 'right';
      ctx.fillStyle = darkMode ? '#38bdf8' : '#0369a1';
      ctx.fillText(`Area = ${(distStats.prob * 100).toFixed(2)}%`, W - pad.right - 8, pad.top + 16);
      ctx.restore();
    } else {
      const pmfs: number[] = [];
      let maxPmf = 0.01;
      for (let k = 0; k <= binomN; k++) {
        const v = binomPmf(k, binomN, binomP);
        pmfs.push(v);
        if (v > maxPmf) maxPmf = v;
      }
      const yCeil = maxPmf * 1.18;
      const barStep = plotW / (binomN + 1);
      const barW = Math.max(4, barStep * 0.72);
      const lo = Math.min(binomA, binomB);
      const hi = Math.max(binomA, binomB);

      pmfs.forEach((v, k) => {
        const cxBar = pad.left + (k + 0.5) * barStep;
        const hPx = (v / yCeil) * plotH;
        const inRange = k >= lo && k <= hi;
        ctx.fillStyle = inRange
          ? darkMode
            ? '#0ea5e9'
            : '#0284c7'
          : darkMode
          ? 'rgba(148,163,184,0.24)'
          : 'rgba(148,163,184,0.4)';
        ctx.beginPath();
        ctx.roundRect(cxBar - barW / 2, baseY - hPx, barW, hPx, [4, 4, 0, 0]);
        ctx.fill();

        const labelStep = binomN > 25 ? 5 : binomN > 14 ? 2 : 1;
        if (k % labelStep === 0 || k === binomN) {
          ctx.font = '600 10px "IBM Plex Mono", ui-monospace, monospace';
          ctx.fillStyle = textColor;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'top';
          ctx.fillText(String(k), cxBar, baseY + 7);
        }
      });

      if (showNormalApprox && distStats.sd > 0.3) {
        ctx.save();
        ctx.beginPath();
        for (let i = 0; i <= 180; i++) {
          const xk = (i / 180) * binomN;
          const px = pad.left + (xk + 0.5) * barStep;
          const py = baseY - (normalPdf(xk, distStats.mean, distStats.sd) / yCeil) * plotH;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 2.2;
        ctx.setLineDash([6, 4]);
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      ctx.font = '700 14px "IBM Plex Mono", ui-monospace, monospace';
      ctx.textAlign = 'right';
      ctx.fillStyle = darkMode ? '#38bdf8' : '#0369a1';
      ctx.fillText(
        `P(${lo} ≤ X ≤ ${hi}) = ${(distStats.prob * 100).toFixed(2)}%`,
        W - pad.right - 8,
        pad.top + 16
      );
      ctx.restore();
    }
  }, [
    size,
    darkMode,
    tab,
    distKind,
    mu,
    sigma,
    tailMode,
    normA,
    normB,
    showEmpirical,
    binomN,
    binomP,
    binomA,
    binomB,
    showNormalApprox,
    distStats,
    plotW,
    plotH,
  ]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (tab !== 'distributions' || distKind !== 'normal') return;
    const rect = canvasRef.current!.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;

    const xMin = mu - 4 * sigma;
    const xMax = mu + 4 * sigma;
    const toX = (val: number) => pad.left + ((val - xMin) / (xMax - xMin)) * plotW;
    const baseY = pad.top + plotH;

    if (
      (tailMode === 'between' || tailMode === 'right') &&
      Math.hypot(sx - toX(normA), sy - baseY) < 22
    ) {
      dragRef.current = 'normA';
      e.currentTarget.setPointerCapture(e.pointerId);
      return;
    }
    if (
      (tailMode === 'between' || tailMode === 'left') &&
      Math.hypot(sx - toX(normB), sy - baseY) < 22
    ) {
      dragRef.current = 'normB';
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const active = dragRef.current;
    if (!active) return;
    const rect = canvasRef.current!.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const xMin = mu - 4 * sigma;
    const xMax = mu + 4 * sigma;
    const val = xMin + ((sx - pad.left) / plotW) * (xMax - xMin);
    const clamped = Math.round(Math.max(xMin, Math.min(xMax, val)) * 10) / 10;
    if (active === 'normA') setNormA(clamped);
    else setNormB(clamped);
  };

  const handlePointerUp = () => {
    dragRef.current = null;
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
        <div
          className={`inline-flex flex-wrap rounded-lg border p-0.5 text-xs font-bold ${
            darkMode ? 'border-white/[0.12] bg-[#151e33]' : 'border-slate-200 bg-slate-100'
          }`}
        >
          {(
            [
              { id: 'simulator', label: '3D Coin, Dice & Cards' },
              { id: 'tree', label: 'Probability Tree Diagram (3D Marbles)' },
              { id: 'distributions', label: 'Normal & Binomial' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3 py-1 rounded-md cursor-pointer transition-colors ${
                tab === t.id ? 'bg-amber-500 text-slate-950' : mutedText
              }`}
            >
              {t.label}
            </button>
          ))}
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

      {tab === 'tree' ? (
        <MathTreeDiagram3DLab darkMode={darkMode} embedded parentFullscreen={isFullscreen} />
      ) : (
      /* TWO-ZONE WORKSPACE */
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0">
        {/* LEFT CONTROL DECK */}
        <aside
          className={`lg:col-span-4 border-b lg:border-b-0 lg:border-r p-4 space-y-4 overflow-y-auto ${panelBg} ${
            isFullscreen ? 'lg:max-h-[calc(100vh-52px)]' : 'lg:max-h-[640px]'
          }`}
        >
          {tab === 'simulator' && (
            <>
              <div className={`rounded-xl border p-3.5 space-y-3 ${subCardBg}`}>
                <div className="text-xs font-bold">3D Physical Experiment</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      { id: 'coin', label: 'Coin Toss' },
                      { id: 'die', label: '1 Die (1–6)' },
                      { id: 'two_dice', label: '2 Dice (2–12)' },
                      { id: 'cards', label: '52 Playing Cards' },
                    ] as const
                  ).map((ex) => (
                    <button
                      key={ex.id}
                      type="button"
                      onClick={() => {
                        setSimExp(ex.id);
                        resetSimulator(ex.id);
                      }}
                      className={`py-2 px-2 rounded-lg border text-xs font-bold cursor-pointer transition-colors ${
                        simExp === ex.id ? 'bg-sky-600 border-sky-500 text-white' : btnCls
                      }`}
                    >
                      {ex.label}
                    </button>
                  ))}
                </div>

                {simExp === 'coin' && (
                  <div className="space-y-1 pt-0.5">
                    <div className="flex justify-between text-xs font-mono tabular-nums">
                      <span className={mutedText}>Coin Weight P(Heads)</span>
                      <span className="font-bold">{(coinBias * 100).toFixed(0)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0.1}
                      max={0.9}
                      step={0.05}
                      value={coinBias}
                      onChange={(e) => {
                        setCoinBias(parseFloat(e.target.value));
                        resetSimulator('coin');
                      }}
                      className="w-full accent-amber-500 cursor-pointer"
                    />
                  </div>
                )}

                {simExp === 'cards' ? (
                  <>
                    <div className="grid grid-cols-2 gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => handleDrawCards(1)}
                        className="py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold cursor-pointer"
                      >
                        Draw 1 Card
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDrawCards(5)}
                        className="py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold cursor-pointer"
                      >
                        Deal 5-Card Hand
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      <label className="flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                        <input
                          type="checkbox"
                          checked={withReplacement}
                          onChange={(e) => {
                            setWithReplacement(e.target.checked);
                            resetSimulator('cards');
                          }}
                          className="accent-sky-500"
                        />
                        <span>With Replacement</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => resetSimulator('cards')}
                        className={`px-2.5 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 cursor-pointer ${btnCls}`}
                      >
                        <Shuffle className="w-3.5 h-3.5" />
                        <span>Shuffle 52</span>
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => runSimBatch(1)}
                      className="w-full py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-black tracking-tight cursor-pointer transition-colors"
                    >
                      {simExp === 'coin'
                        ? 'Flip 3D Coin'
                        : simExp === 'die'
                        ? 'Roll 3D Die'
                        : 'Roll 2 3D Dice'}
                    </button>

                    <div className="flex gap-1.5">
                      {[10, 50].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => runSimBatch(n)}
                          className={`flex-1 py-1.5 rounded-lg border font-mono text-xs font-bold cursor-pointer ${btnCls}`}
                        >
                          +{n} Trials
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => resetSimulator(simExp)}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1 cursor-pointer ${btnCls}`}
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reset</span>
                      </button>
                    </div>
                  </>
                )}
              </div>

              {/* LIVE OUTCOME CALLOUT (ZERO GRAPHS) */}
              {simExp === 'cards' ? (
                <div className="space-y-2 text-xs">
                  <div
                    className={`rounded-xl border p-3 space-y-2 ${
                      darkMode
                        ? 'bg-emerald-500/12 border-emerald-400/30'
                        : 'bg-emerald-50 border-emerald-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold">Table Hand</span>
                      <span className="font-mono font-bold tabular-nums">
                        Deck: {withReplacement ? '52 / 52' : `${deck.length} / 52`}
                      </span>
                    </div>
                    {drawnCards.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {drawnCards.map((c) => (
                          <span
                            key={c.id}
                            className={`px-2 py-1 rounded-md border font-mono text-sm font-black ${
                              darkMode
                                ? 'bg-[#0f1626] border-white/[0.14]'
                                : 'bg-white border-slate-300'
                            } ${
                              c.color === 'red'
                                ? 'text-rose-500'
                                : darkMode
                                ? 'text-slate-100'
                                : 'text-slate-900'
                            }`}
                          >
                            {c.rank}
                            {SUIT_SYMBOL[c.suit]}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <div className={mutedText}>
                        Click the 3D deck or Draw 1 Card to flip a card onto the table.
                      </div>
                    )}
                  </div>

                  {/* Suit & Event Tallies */}
                  <div className={`rounded-xl border p-3 space-y-2 ${subCardBg}`}>
                    <div className="flex justify-between font-bold">
                      <span>Cards Drawn</span>
                      <span className="font-mono tabular-nums">{cardStats.n}</span>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5 text-center font-mono text-[11px] tabular-nums">
                      {CARD_SUITS.map((s) => (
                        <div
                          key={s}
                          className={`rounded-lg border py-1.5 ${
                            darkMode ? 'bg-[#0f1626] border-white/[0.08]' : 'bg-white border-slate-200'
                          }`}
                        >
                          <div
                            className={`text-sm font-bold ${
                              s === 'hearts' || s === 'diamonds' ? 'text-rose-500' : ''
                            }`}
                          >
                            {SUIT_SYMBOL[s]}
                          </div>
                          <div className="font-bold">{cardStats.suits[s]}</div>
                        </div>
                      ))}
                    </div>
                    <div className="space-y-1 pt-1">
                      <div className="flex justify-between">
                        <span className={mutedText}>Red Cards (Theo 26/52 = 50.0%)</span>
                        <span className="font-mono font-bold tabular-nums">
                          {cardStats.n > 0 ? `${((cardStats.reds / cardStats.n) * 100).toFixed(1)}%` : '—'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className={mutedText}>Face Cards J/Q/K (Theo 23.1%)</span>
                        <span className="font-mono font-bold tabular-nums">
                          {cardStats.n > 0 ? `${((cardStats.faces / cardStats.n) * 100).toFixed(1)}%` : '—'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className={mutedText}>Aces (Theo 4/52 = 7.7%)</span>
                        <span className="font-mono font-bold tabular-nums">
                          {cardStats.n > 0 ? `${((cardStats.aces / cardStats.n) * 100).toFixed(1)}%` : '—'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-2 text-xs">
                  <div
                    className={`rounded-xl border px-3.5 py-2.5 flex items-center justify-between ${
                      darkMode
                        ? 'bg-amber-500/12 border-amber-400/35 text-amber-200'
                        : 'bg-amber-50 border-amber-300 text-amber-950'
                    }`}
                  >
                    <span className="font-bold">Latest 3D Result</span>
                    <span className="font-mono text-base font-black tabular-nums">
                      {isInFlight
                        ? simExp === 'coin'
                          ? 'Flipping…'
                          : 'Rolling…'
                        : totalTrials === 0
                        ? 'Ready'
                        : simExp === 'coin'
                        ? coinOutcome === 'H'
                          ? 'HEADS'
                          : 'TAILS'
                        : simExp === 'die'
                        ? `Face ${diceOutcome[0]}`
                        : `${diceOutcome[0]} + ${diceOutcome[1]} = ${diceOutcome[0] + diceOutcome[1]}`}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <div className={`flex justify-between px-3 py-2 rounded-lg border ${subCardBg}`}>
                      <span className={mutedText}>Total Trials (N)</span>
                      <span className="font-mono font-bold tabular-nums">{totalTrials.toLocaleString()}</span>
                    </div>
                    <div className={`flex justify-between px-3 py-2 rounded-lg border ${subCardBg}`}>
                      <span className={mutedText}>Experimental {simMeta.targetLabel}</span>
                      <span className="font-mono font-bold tabular-nums text-amber-600 dark:text-amber-400">
                        {totalTrials > 0
                          ? `${((counts[simMeta.targetIdx] / totalTrials) * 100).toFixed(2)}%`
                          : '—'}
                      </span>
                    </div>
                    <div className={`flex justify-between px-3 py-2 rounded-lg border ${subCardBg}`}>
                      <span className={mutedText}>Theoretical {simMeta.targetLabel}</span>
                      <span className="font-mono font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                        {(simMeta.theoretical[simMeta.targetIdx] * 100).toFixed(2)}%
                      </span>
                    </div>
                  </div>

                  {/* Clean Numeric Tally Table (NO charts/graphs) */}
                  <div className={`rounded-xl border p-3 space-y-2 ${subCardBg}`}>
                    <div className={`text-[11px] font-bold uppercase tracking-wider ${mutedText}`}>
                      Outcome Tally
                    </div>
                    <div
                      className={`grid gap-1.5 font-mono text-[11px] tabular-nums ${
                        simExp === 'coin' ? 'grid-cols-2' : simExp === 'die' ? 'grid-cols-3' : 'grid-cols-4'
                      }`}
                    >
                      {simMeta.labels.map((lbl, i) => (
                        <div
                          key={lbl}
                          className={`px-2 py-1.5 rounded-lg border flex items-center justify-between ${
                            darkMode ? 'bg-[#0f1626] border-white/[0.08]' : 'bg-white border-slate-200'
                          }`}
                        >
                          <span className={mutedText}>{lbl}</span>
                          <span className="font-bold">{counts[i] ?? 0}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {tab === 'distributions' && (
            <>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setDistKind('normal')}
                  className={`flex-1 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ${
                    distKind === 'normal' ? 'bg-sky-600 border-sky-500 text-white' : btnCls
                  }`}
                >
                  Normal N(μ, σ²)
                </button>
                <button
                  type="button"
                  onClick={() => setDistKind('binomial')}
                  className={`flex-1 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ${
                    distKind === 'binomial' ? 'bg-sky-600 border-sky-500 text-white' : btnCls
                  }`}
                >
                  Binomial B(n, p)
                </button>
              </div>

              {distKind === 'normal' ? (
                <div className={`rounded-xl border p-3.5 space-y-3 ${subCardBg}`}>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-mono tabular-nums">
                      <span className={mutedText}>Mean (μ)</span>
                      <span className="font-bold">{mu}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={mu}
                      onChange={(e) => {
                        const nextMu = parseFloat(e.target.value);
                        const shift = nextMu - mu;
                        setMu(nextMu);
                        setNormA((v) => Math.round((v + shift) * 10) / 10);
                        setNormB((v) => Math.round((v + shift) * 10) / 10);
                      }}
                      className="w-full accent-sky-500 cursor-pointer"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-mono tabular-nums">
                      <span className={mutedText}>Std Dev (σ)</span>
                      <span className="font-bold">{sigma}</span>
                    </div>
                    <input
                      type="range"
                      min={2}
                      max={25}
                      step={0.5}
                      value={sigma}
                      onChange={(e) => setSigma(parseFloat(e.target.value))}
                      className="w-full accent-sky-500 cursor-pointer"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-1 pt-1">
                    {(
                      [
                        { id: 'between', label: 'a ≤ X ≤ b' },
                        { id: 'left', label: 'X ≤ b' },
                        { id: 'right', label: 'X ≥ a' },
                      ] as const
                    ).map((tm) => (
                      <button
                        key={tm.id}
                        type="button"
                        onClick={() => setTailMode(tm.id)}
                        className={`py-1 rounded-md border text-[11px] font-mono font-bold cursor-pointer ${
                          tailMode === tm.id ? 'bg-amber-500 border-amber-400 text-slate-950' : btnCls
                        }`}
                      >
                        {tm.label}
                      </button>
                    ))}
                  </div>

                  <label className="flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showEmpirical}
                      onChange={(e) => setShowEmpirical(e.target.checked)}
                      className="accent-sky-500"
                    />
                    <span>Show 68–95–99.7% (±σ) Lines</span>
                  </label>
                </div>
              ) : (
                <div className={`rounded-xl border p-3.5 space-y-3 ${subCardBg}`}>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-mono tabular-nums">
                      <span className={mutedText}>Trials (n)</span>
                      <span className="font-bold">{binomN}</span>
                    </div>
                    <input
                      type="range"
                      min={2}
                      max={40}
                      step={1}
                      value={binomN}
                      onChange={(e) => {
                        const nextN = parseInt(e.target.value, 10);
                        setBinomN(nextN);
                        setBinomA((a) => Math.min(a, nextN));
                        setBinomB((b) => Math.min(b, nextN));
                      }}
                      className="w-full accent-sky-500 cursor-pointer"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-mono tabular-nums">
                      <span className={mutedText}>Success Prob (p)</span>
                      <span className="font-bold">{binomP.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min={0.05}
                      max={0.95}
                      step={0.05}
                      value={binomP}
                      onChange={(e) => setBinomP(parseFloat(e.target.value))}
                      className="w-full accent-sky-500 cursor-pointer"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    <label className="space-y-1">
                      <span className={mutedText}>Lower k₁</span>
                      <input
                        type="number"
                        min={0}
                        max={binomN}
                        value={binomA}
                        onChange={(e) => setBinomA(Math.max(0, Math.min(binomN, parseInt(e.target.value, 10) || 0)))}
                        className={`w-full px-2 py-1 rounded-lg border font-mono font-bold ${
                          darkMode ? 'bg-[#0f1626] border-white/[0.12] text-white' : 'bg-white border-slate-300'
                        }`}
                      />
                    </label>
                    <label className="space-y-1">
                      <span className={mutedText}>Upper k₂</span>
                      <input
                        type="number"
                        min={0}
                        max={binomN}
                        value={binomB}
                        onChange={(e) => setBinomB(Math.max(0, Math.min(binomN, parseInt(e.target.value, 10) || 0)))}
                        className={`w-full px-2 py-1 rounded-lg border font-mono font-bold ${
                          darkMode ? 'bg-[#0f1626] border-white/[0.12] text-white' : 'bg-white border-slate-300'
                        }`}
                      />
                    </label>
                  </div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showNormalApprox}
                      onChange={(e) => setShowNormalApprox(e.target.checked)}
                      className="accent-amber-500"
                    />
                    <span>Normal Approximation Curve</span>
                  </label>
                </div>
              )}

              <div className="space-y-1.5 text-xs">
                <div
                  className={`px-3 py-2.5 rounded-lg border flex justify-between items-center ${
                    darkMode ? 'bg-sky-500/15 border-sky-400/35 text-sky-200' : 'bg-sky-50 border-sky-300 text-sky-950'
                  }`}
                >
                  <span className="font-bold">Shaded Probability</span>
                  <span className="font-mono text-sm font-black tabular-nums">
                    {distStats.prob.toFixed(4)} ({(distStats.prob * 100).toFixed(2)}%)
                  </span>
                </div>
                {distKind === 'normal' && (
                  <div className={`flex justify-between px-3 py-2 rounded-lg border ${subCardBg}`}>
                    <span className={mutedText}>Z-Scores (z₁, z₂)</span>
                    <span className="font-mono font-bold tabular-nums">
                      {distStats.z1.toFixed(2)}, {distStats.z2.toFixed(2)}
                    </span>
                  </div>
                )}
                <div className={`flex justify-between px-3 py-2 rounded-lg border ${subCardBg}`}>
                  <span className={mutedText}>Expected Mean E[X]</span>
                  <span className="font-mono font-bold tabular-nums">{distStats.mean.toFixed(2)}</span>
                </div>
                <div className={`flex justify-between px-3 py-2 rounded-lg border ${subCardBg}`}>
                  <span className={mutedText}>Std Dev σ · Variance σ²</span>
                  <span className="font-mono font-bold tabular-nums">
                    {distStats.sd.toFixed(2)} · {distStats.variance.toFixed(2)}
                  </span>
                </div>
              </div>
            </>
          )}
        </aside>

        {/* RIGHT DOMINANT INTERACTIVE VISUAL STAGE */}
        <div
          ref={stageRef}
          className={`lg:col-span-8 relative select-none overflow-hidden ${
            isFullscreen ? 'h-[calc(100vh-52px)]' : 'h-[460px] sm:h-[560px] lg:h-[640px]'
          }`}
        >
          {tab === 'simulator' ? (
            <Probability3DTable
              darkMode={darkMode}
              experiment={simExp}
              rollToken={rollToken}
              coinOutcome={coinOutcome}
              diceOutcome={diceOutcome}
              drawnCards={drawnCards}
              deckRemaining={withReplacement ? 52 : deck.length}
              onTriggerAction={() => runSimBatch(1)}
            />
          ) : (
            <canvas
              ref={canvasRef}
              style={{
                width: size.width,
                height: size.height,
                cursor: distKind === 'normal' ? 'ew-resize' : 'default',
                touchAction: 'none',
              }}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
            />
          )}

          <div
            className={`pointer-events-none absolute bottom-3 left-3 px-2.5 py-1 rounded-lg border text-[11px] font-semibold ${
              darkMode
                ? 'bg-[#0f1626] border-white/[0.12] text-slate-300'
                : 'bg-white border-slate-200 text-slate-700'
            }`}
          >
            {tab === 'simulator'
              ? simExp === 'cards'
                ? 'Click the 3D table to draw a card · Drag to orbit · Scroll to zoom'
                : `Click the 3D table to ${simExp === 'coin' ? 'flip the coin' : 'roll'} · Drag to orbit`
              : distKind === 'normal'
              ? 'Drag amber (a) or emerald (b) handles on the axis to shade probabilities'
              : 'Adjust n, p, and [k₁, k₂] bounds to explore Binomial probabilities'}
          </div>
        </div>
      </div>
      )}
    </div>
  );
};

export default MathProbabilityStatsLab;
