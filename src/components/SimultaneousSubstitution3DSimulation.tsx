import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Hand,
  HelpCircle,
  Maximize2,
  Minimize2,
  Play,
  RotateCcw,
  Sliders,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { MathFormula } from './MathFormula';
import { SimultaneousEliminationBoard } from './SimultaneousEliminationBoard';
import {
  computeEliminationMath,
  ELIM_PRESETS,
  type ElimPresetKey,
  type ElimStageId,
  fAbs,
  fAdd,
  fDiv,
  fIsOne,
  fIsZero,
  fmtExprFrac,
  fmtFrac,
  fmtVarFrac,
  fmtConstFrac,
  fMul,
  fNeg,
  fSub,
  fVal,
  getInitialElimStage,
  makeFrac,
  pickSmartElimVar,
  pickSmartIsolation,
  type SolveMethod,
  SUB_PRESETS,
  type SubPresetKey,
  type SystemSpec,
  texConstFrac,
  texExprFrac,
  texFrac,
  texFracAbs,
  texVarFrac,
} from './simultaneousMathEngine';

export interface SimultaneousSubstitution3DSimulationProps {
  darkMode?: boolean;
  activeClass?: string;
}

type StageId =
  | 'rearrange_move'
  | 'rearrange_div'
  | 'substitute'
  | 'expand_term1'
  | 'expand_term2'
  | 'combine_like'
  | 'move_const'
  | 'divide_coeff'
  | 'back_sub'
  | 'done';

function detectSoftwareGl(renderer: THREE.WebGLRenderer): boolean {
  try {
    const gl = renderer.getContext();
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    if (dbg) {
      const r = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '').toLowerCase();
      if (
        r.includes('swiftshader') ||
        r.includes('llvmpipe') ||
        r.includes('software') ||
        r.includes('mesa offscreen')
      ) {
        return true;
      }
    }
  } catch {
    // ignore
  }
  return false;
}

function makeCubeFaceTexture(
  symbol: string,
  bgTop: string,
  bgBot: string,
  borderHex: string,
  textHex = '#ffffff'
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, bgTop);
  grad.addColorStop(1, bgBot);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = borderHex;
  ctx.lineWidth = 14;
  ctx.strokeRect(12, 12, 232, 232);

  ctx.fillStyle = borderHex;
  for (const [rx, ry] of [
    [32, 32],
    [224, 32],
    [32, 224],
    [224, 224],
  ]) {
    ctx.beginPath();
    ctx.arc(rx, ry, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = textHex;
  ctx.font =
    symbol.length > 3
      ? '900 72px JetBrains Mono, monospace'
      : symbol.length > 2
      ? '900 92px JetBrains Mono, monospace'
      : '900 128px JetBrains Mono, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(symbol, 128, 134);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeSpriteLabel(line1: string, line2: string, accent = '#22d3ee'): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 540;
  canvas.height = 136;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = 'rgba(8, 13, 25, 0.94)';
  ctx.beginPath();
  ctx.roundRect(8, 8, 524, 120, 22);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 25px Plus Jakarta Sans, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(line1, 270, 52);

  ctx.fillStyle = accent;
  ctx.font = 'bold 27px JetBrains Mono, monospace';
  ctx.fillText(line2, 270, 98);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(3.2, 0.8, 1);
  return sprite;
}

function makeGaugeDialTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(256, 236, 210, Math.PI, 0, false);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 10;
  ctx.stroke();

  ctx.strokeStyle = '#10b981';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(256, 236, 178, -Math.PI * 0.58, -Math.PI * 0.42);
  ctx.stroke();

  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(256, 236, 178, -Math.PI * 0.92, -Math.PI * 0.68);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(256, 236, 178, -Math.PI * 0.32, -Math.PI * 0.08);
  ctx.stroke();

  ctx.fillStyle = '#34d399';
  ctx.font = '900 58px JetBrains Mono, monospace';
  ctx.textAlign = 'center';
  ctx.fillText('=', 256, 128);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const SimultaneousSubstitution3DSimulation: React.FC<
  SimultaneousSubstitution3DSimulationProps
> = () => {
  const [method, setMethod] = useState<SolveMethod>('substitution');
  const [subPresetKey, setSubPresetKey] = useState<SubPresetKey>('l2');
  const [elimPresetKey, setElimPresetKey] = useState<ElimPresetKey>('e1');

  // Custom Standard-Form Inputs: a1*x + b1*y = c1  AND  a2*x + b2*y = c2
  const [cA1, setCA1] = useState<number>(2);
  const [cB1, setCB1] = useState<number>(1);
  const [cC1, setCC1] = useState<number>(9);
  const [cA2, setCA2] = useState<number>(3);
  const [cB2, setCB2] = useState<number>(2);
  const [cC2, setCC2] = useState<number>(16);
  const [customIsolateChoice, setCustomIsolateChoice] = useState<'auto' | 'y_eq1' | 'x_eq1'>(
    'auto'
  );

  const [customSpec, setCustomSpec] = useState<SystemSpec>({
    key: 'custom',
    label: 'Custom',
    a1: 2,
    b1: 1,
    c1: 9,
    a2: 3,
    b2: 2,
    c2: 16,
    isolateFromEq: 0,
    isolatedVar: 'y',
    startInStandardForm: true,
    preferredElimVar: 'y',
  });

  const [customModalOpen, setCustomModalOpen] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const rootContainerRef = useRef<HTMLDivElement | null>(null);

  const activeSpec: SystemSpec =
    method === 'substitution'
      ? subPresetKey === 'custom'
        ? customSpec
        : SUB_PRESETS[subPresetKey]
      : elimPresetKey === 'custom'
      ? customSpec
      : ELIM_PRESETS[elimPresetKey];

  // Substitution stage state
  const [stage, setStage] = useState<StageId>('substitute');
  const [pickedToken, setPickedToken] = useState<string | null>(null);

  // Elimination state
  const [elimVar, setElimVar] = useState<'x' | 'y'>('y');
  const elimMath = useMemo(
    () => computeEliminationMath(activeSpec, elimVar),
    [activeSpec, elimVar]
  );
  const [elimStage, setElimStage] = useState<ElimStageId>('elim_add_or_sub');

  const [wrongMsg, setWrongMsg] = useState<string | null>(null);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [soundOn, setSoundOn] = useState<boolean>(true);
  const [autoDemo, setAutoDemo] = useState<boolean>(false);

  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement) {
        setIsFullscreen((prev) => (prev ? false : prev));
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    if (!isFullscreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFullscreen]);

  const toggleFullscreen = async () => {
    if (!isFullscreen) {
      setIsFullscreen(true);
      try {
        if (rootContainerRef.current?.requestFullscreen) {
          await rootContainerRef.current.requestFullscreen();
        }
      } catch {
        // CSS fixed-inset-0 fullscreen fallback is already active
      }
    } else {
      setIsFullscreen(false);
      try {
        if (document.fullscreenElement) {
          await document.exitFullscreen();
        }
      } catch {
        // ignore
      }
    }
  };

  // Derive exact symbolic Substitution algebra
  const math = useMemo(() => {
    const iv = activeSpec.isolatedVar;
    const ov: 'x' | 'y' = iv === 'y' ? 'x' : 'y';

    const srcA = activeSpec.isolateFromEq === 0 ? activeSpec.a1 : activeSpec.a2;
    const srcB = activeSpec.isolateFromEq === 0 ? activeSpec.b1 : activeSpec.b2;
    const srcC = activeSpec.isolateFromEq === 0 ? activeSpec.c1 : activeSpec.c2;

    const tgtA = activeSpec.isolateFromEq === 0 ? activeSpec.a2 : activeSpec.a1;
    const tgtB = activeSpec.isolateFromEq === 0 ? activeSpec.b2 : activeSpec.b1;
    const tgtC = activeSpec.isolateFromEq === 0 ? activeSpec.c2 : activeSpec.c1;

    const srcIsoCoeff = makeFrac(iv === 'y' ? srcB : srcA);
    const srcOtherCoeff = makeFrac(iv === 'y' ? srcA : srcB);
    const srcRHS = makeFrac(srcC);
    const movedOtherCoeff = fNeg(srcOtherCoeff);

    const m = fDiv(movedOtherCoeff, srcIsoCoeff);
    const k = fDiv(srcRHS, srcIsoCoeff);

    const a = makeFrac(ov === 'x' ? tgtA : tgtB);
    const b = makeFrac(iv === 'y' ? tgtB : tgtA);
    const c = makeFrac(tgtC);

    const expandedOther = fMul(b, m);
    const expandedConst = fMul(b, k);
    const combinedCoeff = fAdd(a, expandedOther);
    const rhsAfterConst = fSub(c, expandedConst);
    const hasUnique = !fIsZero(combinedCoeff);
    const otherVal = hasUnique ? fDiv(rhsAfterConst, combinedCoeff) : makeFrac(0);
    const isolatedVal = fAdd(fMul(m, otherVal), k);

    const exprText = fmtExprFrac(m, k, ov);
    const exprTex = texExprFrac(m, k, ov);

    const isFlippedExpr = m.n < 0 && k.n > 0;
    const term1Tex = isFlippedExpr ? texFrac(k) : texVarFrac(m, ov, true);
    const term2Tex = isFlippedExpr ? texVarFrac(m, ov, false) : texConstFrac(k, false);
    const term1ExpandedFrac = isFlippedExpr ? fMul(b, k) : fMul(b, m);
    const term2ExpandedFrac = isFlippedExpr ? fMul(b, m) : fMul(b, k);
    const term1ExpandedTex = isFlippedExpr
      ? texConstFrac(term1ExpandedFrac, false)
      : texVarFrac(term1ExpandedFrac, ov, false);
    const term2ExpandedTex = isFlippedExpr
      ? texVarFrac(term2ExpandedFrac, ov, false)
      : texConstFrac(term2ExpandedFrac, false);

    const eqSrcStandard = `${fmtVarFrac(makeFrac(srcA), 'x', true)} ${fmtVarFrac(makeFrac(srcB), 'y', false)} = ${fmtFrac(makeFrac(srcC))}`;
    const eqTgtStandard = `${fmtVarFrac(makeFrac(tgtA), 'x', true)} ${fmtVarFrac(makeFrac(tgtB), 'y', false)} = ${fmtFrac(makeFrac(tgtC))}`;

    const eqSrcStandardTex = `${texVarFrac(makeFrac(srcA), 'x', true)} ${texVarFrac(makeFrac(srcB), 'y', false)} = ${texFrac(makeFrac(srcC))}`;
    const eqTgtStandardTex = `${texVarFrac(makeFrac(tgtA), 'x', true)} ${texVarFrac(makeFrac(tgtB), 'y', false)} = ${texFrac(makeFrac(tgtC))}`;

    return {
      iv,
      ov,
      srcIsoCoeff,
      srcOtherCoeff,
      srcRHS,
      movedOtherCoeff,
      m,
      k,
      a,
      b,
      c,
      expandedOther,
      expandedConst,
      combinedCoeff,
      rhsAfterConst,
      hasUnique,
      otherVal,
      isolatedVal,
      exprText,
      exprTex,
      isFlippedExpr,
      term1Tex,
      term2Tex,
      term1ExpandedTex,
      term2ExpandedTex,
      eqSrcStandard,
      eqTgtStandard,
      eqSrcStandardTex,
      eqTgtStandardTex,
      xSol: ov === 'x' ? otherVal : isolatedVal,
      ySol: iv === 'y' ? isolatedVal : otherVal,
    };
  }, [activeSpec]);

  const getInitialSubStage = (s: SystemSpec): StageId => {
    if (!s.startInStandardForm) return 'substitute';
    const srcA = s.isolateFromEq === 0 ? s.a1 : s.a2;
    const srcB = s.isolateFromEq === 0 ? s.b1 : s.b2;
    const otherCoeff = s.isolatedVar === 'y' ? srcA : srcB;
    const isoCoeff = s.isolatedVar === 'y' ? srcB : srcA;
    if (otherCoeff !== 0) return 'rearrange_move';
    if (isoCoeff !== 1) return 'rearrange_div';
    return 'substitute';
  };

  const resetSubProblem = (targetKey?: SubPresetKey, targetSpec?: SystemSpec) => {
    const active =
      targetSpec ||
      (targetKey === 'custom'
        ? customSpec
        : SUB_PRESETS[targetKey || (subPresetKey === 'custom' ? 'l2' : subPresetKey)]);
    setStage(getInitialSubStage(active));
    setPickedToken(null);
    setWrongMsg(null);
    setShowHint(false);
    setAutoDemo(false);
  };

  const resetElimProblem = (
    targetKey?: ElimPresetKey,
    targetSpec?: SystemSpec,
    forcedVar?: 'x' | 'y'
  ) => {
    const active =
      targetSpec ||
      (targetKey === 'custom'
        ? customSpec
        : ELIM_PRESETS[targetKey || (elimPresetKey === 'custom' ? 'e1' : elimPresetKey)]);
    const chosenVar =
      forcedVar ||
      active.preferredElimVar ||
      pickSmartElimVar(active.a1, active.b1, active.a2, active.b2);
    const nextEm = computeEliminationMath(active, chosenVar);
    setElimVar(chosenVar);
    setElimStage(getInitialElimStage(nextEm));
    setPickedToken(null);
    setWrongMsg(null);
    setShowHint(false);
    setAutoDemo(false);
  };

  const switchMethod = (nextMethod: SolveMethod) => {
    if (nextMethod === method) return;
    setMethod(nextMethod);
    setWrongMsg(null);
    setShowHint(false);
    setAutoDemo(false);
    setPickedToken(null);
    if (nextMethod === 'elimination') {
      const sp = elimPresetKey === 'custom' ? customSpec : ELIM_PRESETS[elimPresetKey];
      resetElimProblem(elimPresetKey, sp);
    } else {
      const sp = subPresetKey === 'custom' ? customSpec : SUB_PRESETS[subPresetKey];
      resetSubProblem(subPresetKey, sp);
    }
  };

  const playTone = (freq: number, win = false) => {
    if (!soundOn) return;
    try {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AC();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = win ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      if (win) osc.frequency.exponentialRampToValueAtTime(freq * 1.48, ctx.currentTime + 0.18);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } catch {
      // ignore
    }
  };

  const triggerWrong = (msg: string) => {
    setWrongMsg(msg);
    playTone(200, false);
    window.setTimeout(() => setWrongMsg(null), 2600);
  };

  const flyTriggerRef = useRef<{ dir: 'forward' | 'back' | 'elim_merge' | null; startTime: number }>({
    dir: null,
    startTime: 0,
  });

  const advanceSubFrom = (from: StageId) => {
    setPickedToken(null);
    setWrongMsg(null);
    setShowHint(false);

    if (from === 'rearrange_move') {
      playTone(480, false);
      if (!fIsOne(math.srcIsoCoeff)) {
        setStage('rearrange_div');
      } else {
        setStage('substitute');
      }
      return;
    }
    if (from === 'rearrange_div') {
      playTone(510, false);
      setStage('substitute');
      return;
    }
    if (from === 'substitute') {
      playTone(560, false);
      flyTriggerRef.current = { dir: 'forward', startTime: performance.now() };
      if (fIsOne(math.b)) {
        setStage('combine_like');
      } else {
        setStage('expand_term1');
      }
      return;
    }
    if (from === 'expand_term1') {
      playTone(600, false);
      if (fIsZero(math.k) || fIsZero(math.m)) {
        setStage('combine_like');
      } else {
        setStage('expand_term2');
      }
      return;
    }
    if (from === 'expand_term2') {
      playTone(640, false);
      setStage('combine_like');
      return;
    }
    if (from === 'combine_like') {
      playTone(680, false);
      if (fIsZero(math.expandedConst)) {
        setStage(fIsOne(math.combinedCoeff) ? 'back_sub' : 'divide_coeff');
      } else {
        setStage('move_const');
      }
      return;
    }
    if (from === 'move_const') {
      playTone(720, false);
      if (fIsOne(math.combinedCoeff)) {
        setStage('back_sub');
      } else {
        setStage('divide_coeff');
      }
      return;
    }
    if (from === 'divide_coeff') {
      playTone(760, false);
      setStage('back_sub');
      return;
    }
    if (from === 'back_sub') {
      playTone(660, true);
      flyTriggerRef.current = { dir: 'back', startTime: performance.now() };
      setStage('done');
      setAutoDemo(false);
    }
  };

  const advanceElimFrom = (from: ElimStageId) => {
    setPickedToken(null);
    setWrongMsg(null);
    setShowHint(false);

    if (from === 'elim_scale_eq1') {
      playTone(500, false);
      if (!fIsOne(elimMath.k2)) {
        setElimStage('elim_scale_eq2');
      } else {
        setElimStage('elim_add_or_sub');
      }
      return;
    }
    if (from === 'elim_scale_eq2') {
      playTone(540, false);
      setElimStage('elim_add_or_sub');
      return;
    }
    if (from === 'elim_add_or_sub') {
      playTone(620, false);
      flyTriggerRef.current = { dir: 'elim_merge', startTime: performance.now() };
      if (fIsOne(elimMath.remCoeff)) {
        setElimStage('elim_back_sub');
      } else {
        setElimStage('elim_divide');
      }
      return;
    }
    if (from === 'elim_divide') {
      playTone(680, false);
      setElimStage('elim_back_sub');
      return;
    }
    if (from === 'elim_back_sub') {
      playTone(710, false);
      if (!fIsZero(elimMath.backKnownProduct)) {
        setElimStage('elim_move_const');
      } else if (!fIsOne(elimMath.backElimCoeff)) {
        setElimStage('elim_divide_second');
      } else {
        playTone(660, true);
        setElimStage('elim_done');
        setAutoDemo(false);
      }
      return;
    }
    if (from === 'elim_move_const') {
      playTone(740, false);
      if (!fIsOne(elimMath.backElimCoeff)) {
        setElimStage('elim_divide_second');
      } else {
        playTone(660, true);
        setElimStage('elim_done');
        setAutoDemo(false);
      }
      return;
    }
    if (from === 'elim_divide_second') {
      playTone(660, true);
      setElimStage('elim_done');
      setAutoDemo(false);
    }
  };

  useEffect(() => {
    if (!autoDemo) return;
    if (method === 'substitution' && stage === 'done') return;
    if (method === 'elimination' && elimStage === 'elim_done') return;
    const t = window.setTimeout(() => {
      if (method === 'substitution') {
        advanceSubFrom(stage);
      } else {
        advanceElimFrom(elimStage);
      }
    }, 2100);
    return () => window.clearTimeout(t);
  }, [autoDemo, method, stage, elimStage]);

  const visualStepNum = useMemo(() => {
    switch (stage) {
      case 'rearrange_move':
      case 'rearrange_div':
        return 0;
      case 'substitute':
        return 1;
      case 'expand_term1':
      case 'expand_term2':
        return 2;
      case 'combine_like':
        return 3;
      case 'move_const':
        return 4;
      case 'divide_coeff':
        return 5;
      case 'back_sub':
        return 6;
      case 'done':
        return 7;
    }
  }, [stage]);

  const elimVisualStepNum = useMemo(() => {
    switch (elimStage) {
      case 'elim_scale_eq1':
        return 1;
      case 'elim_scale_eq2':
        return 2;
      case 'elim_add_or_sub':
        return 3;
      case 'elim_divide':
        return 4;
      case 'elim_back_sub':
        return 5;
      case 'elim_move_const':
        return 6;
      case 'elim_divide_second':
        return 7;
      case 'elim_done':
        return 8;
    }
  }, [elimStage]);

  // Substitution 1-line cue
  const actionCue = useMemo(() => {
    const { iv, ov } = math;
    switch (stage) {
      case 'rearrange_move':
        return {
          prefix: 'Drag',
          tex: texVarFrac(math.srcOtherCoeff, ov, true),
          suffix: `across = to isolate ${iv}`,
          hintTex: `${texVarFrac(math.srcIsoCoeff, iv, true)} = ${texFrac(math.srcRHS)} ${texVarFrac(math.movedOtherCoeff, ov, false)}`,
        };
      case 'rearrange_div':
        return {
          prefix: 'Tap',
          tex: `\\div ${texFrac(math.srcIsoCoeff)}`,
          suffix: `so ${iv} stands alone`,
          hintTex: `${iv} = ${math.exprTex}`,
        };
      case 'substitute':
        return {
          prefix: 'Drag',
          tex: `\\left(${math.exprTex}\\right)`,
          suffix: `onto ${iv} in Equation (2)`,
          hintTex: `${iv} = ${math.exprTex}`,
        };
      case 'expand_term1':
        return {
          prefix: 'Multiply',
          tex: `${texFrac(math.b)} \\times \\left(${math.term1Tex}\\right)`,
          suffix: 'first inside brackets',
          hintTex: `${texFrac(math.b)} \\cdot \\left(${math.term1Tex}\\right) = ${math.term1ExpandedTex}`,
        };
      case 'expand_term2':
        return {
          prefix: 'Now multiply',
          tex: `${texFrac(math.b)} \\times \\left(${math.term2Tex}\\right)`,
          suffix: '(2nd term in brackets)',
          hintTex: `${texFrac(math.b)} \\cdot \\left(${math.term2Tex}\\right) = ${math.term2ExpandedTex}`,
        };
      case 'combine_like':
        return {
          prefix: 'Combine like terms:',
          tex: `${texVarFrac(math.a, ov, true)} ${texVarFrac(math.expandedOther, ov, false)}`,
          suffix: '',
          hintTex: `${texVarFrac(math.a, ov, true)} ${texVarFrac(math.expandedOther, ov, false)} = ${texVarFrac(math.combinedCoeff, ov, true)}`,
        };
      case 'move_const':
        return {
          prefix: 'Drag constant',
          tex: texConstFrac(math.expandedConst, false),
          suffix: `across = onto ${fmtFrac(math.c)}`,
          hintTex: `${texVarFrac(math.combinedCoeff, ov, true)} = ${texFrac(math.c)} ${texConstFrac(fNeg(math.expandedConst), false)} = ${texFrac(math.rhsAfterConst)}`,
        };
      case 'divide_coeff':
        return {
          prefix: 'Divide both sides by',
          tex: texFrac(math.combinedCoeff),
          suffix: `to solve for ${ov}`,
          hintTex: `${ov} = \\frac{${texFrac(math.rhsAfterConst)}}{${texFrac(math.combinedCoeff)}} = ${texFrac(math.otherVal)}`,
        };
      case 'back_sub':
        return {
          prefix: 'Drag',
          tex: `${ov} = ${texFrac(math.otherVal)}`,
          suffix: `into Equation (1) to find ${iv}`,
          hintTex: `${iv} = ${math.exprTex} \\implies ${iv} = ${texFrac(math.isolatedVal)}`,
        };
      case 'done':
        return {
          prefix: 'Balanced Solution:',
          tex: `x = ${texFrac(math.xSol)}, \\quad y = ${texFrac(math.ySol)}`,
          suffix: '',
          hintTex: `\\left(${texFrac(math.xSol)},\\; ${texFrac(math.ySol)}\\right)`,
        };
    }
  }, [stage, math]);

  // Substitution MathJax Notebook Derivation Lines
  const historyTexLines = useMemo(() => {
    const { iv, ov } = math;
    const lines: { tag: string; tex: string }[] = [];

    if (activeSpec.startInStandardForm) {
      lines.push({ tag: 'Eq (1)', tex: math.eqSrcStandardTex });
      if (stage === 'rearrange_div' || visualStepNum >= 1) {
        if (!fIsOne(math.srcIsoCoeff)) {
          lines.push({
            tag: 'Isolate',
            tex: `${texVarFrac(math.srcIsoCoeff, iv, true)} = ${texFrac(math.srcRHS)} ${texVarFrac(math.movedOtherCoeff, ov, false)}`,
          });
        }
      }
      if (visualStepNum >= 1) {
        lines.push({ tag: 'Box', tex: `${iv} = ${math.exprTex}` });
      }
    } else {
      lines.push({ tag: 'Eq (1)', tex: `${iv} = ${math.exprTex}` });
    }

    lines.push({ tag: 'Eq (2)', tex: math.eqTgtStandardTex });

    if (visualStepNum >= 2) {
      const bStr = fIsOne(fAbs(math.b))
        ? math.b.n < 0
          ? '-'
          : '+'
        : `${math.b.n < 0 ? '-' : '+'} ${texFracAbs(math.b)}`;
      lines.push({
        tag: 'Sub',
        tex: `${texVarFrac(math.a, ov, true)} ${bStr}\\left(${math.exprTex}\\right) = ${texFrac(math.c)}`,
      });
    }
    if (visualStepNum >= 3) {
      lines.push({
        tag: 'Expand',
        tex: `${texVarFrac(math.a, ov, true)} ${texVarFrac(math.expandedOther, ov, false)} ${texConstFrac(math.expandedConst, false)} = ${texFrac(math.c)}`,
      });
    }
    if (visualStepNum >= 4) {
      lines.push({
        tag: 'Group',
        tex: `${texVarFrac(math.combinedCoeff, ov, true)} ${texConstFrac(math.expandedConst, false)} = ${texFrac(math.c)}`,
      });
    }
    if (visualStepNum >= 5) {
      lines.push({
        tag: 'Balance',
        tex: `${texVarFrac(math.combinedCoeff, ov, true)} = ${texFrac(math.rhsAfterConst)}`,
      });
    }
    if (visualStepNum >= 6) {
      lines.push({
        tag: `Find ${ov}`,
        tex: `${ov} = ${texFrac(math.otherVal)}`,
      });
    }
    if (visualStepNum >= 7) {
      lines.push({
        tag: `Find ${iv}`,
        tex: `${iv} = ${texFrac(math.isolatedVal)} \\quad \\checkmark`,
      });
    }
    return lines;
  }, [activeSpec, math, stage, visualStepNum]);

  // =========================================================================
  // THREE.JS 3D STAGE: SUBSTITUTION BALANCE SCALE + ELIMINATION STACK CHAMBER
  // =========================================================================
  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneStateRef = useRef({
    method,
    visualStepNum,
    elimVisualStepNum,
    spec: activeSpec,
    math,
    elimMath,
    elimVar,
    showLabels,
    hasError: Boolean(wrongMsg),
    stage,
    elimStage,
  });

  useEffect(() => {
    sceneStateRef.current = {
      method,
      visualStepNum,
      elimVisualStepNum,
      spec: activeSpec,
      math,
      elimMath,
      elimVar,
      showLabels,
      hasError: Boolean(wrongMsg),
      stage,
      elimStage,
    };
  }, [
    method,
    visualStepNum,
    elimVisualStepNum,
    activeSpec,
    math,
    elimMath,
    elimVar,
    showLabels,
    wrongMsg,
    stage,
    elimStage,
  ]);

  const advanceSubRef = useRef(advanceSubFrom);
  advanceSubRef.current = advanceSubFrom;
  const advanceElimRef = useRef(advanceElimFrom);
  advanceElimRef.current = advanceElimFrom;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#070b15');
    scene.fog = new THREE.FogExp2('#070b15', 0.019);

    const camera = new THREE.PerspectiveCamera(
      39,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      100
    );
    camera.position.set(0, 3.8, 11.6);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    const isSoftware = detectSoftwareGl(renderer);
    renderer.setPixelRatio(isSoftware ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.target.set(0, 1.55, 0);
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.minDistance = 6.0;
    controls.maxDistance = 19;

    scene.add(new THREE.AmbientLight('#e2e8f0', 0.72));
    const keyLight = new THREE.DirectionalLight('#ffffff', 1.9);
    keyLight.position.set(5, 11, 8);
    scene.add(keyLight);

    const spotCyan = new THREE.PointLight('#22d3ee', 2.8, 22);
    spotCyan.position.set(-5.5, 5.2, 4.2);
    scene.add(spotCyan);

    const spotAmber = new THREE.PointLight('#f59e0b', 2.6, 22);
    spotAmber.position.set(5.5, 5.2, 4.2);
    scene.add(spotAmber);

    const backFill = new THREE.PointLight('#38bdf8', 1.4, 24);
    backFill.position.set(0, 4.5, -5.5);
    scene.add(backFill);

    const desk = new THREE.Mesh(
      new THREE.BoxGeometry(22, 0.36, 10),
      new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.42, metalness: 0.25 })
    );
    desk.position.y = -0.18;
    scene.add(desk);

    const grid = new THREE.GridHelper(22, 22, '#1e293b', '#131d31');
    grid.position.y = 0.01;
    scene.add(grid);

    // Shared Cube Textures & Materials
    const xFaceTex = makeCubeFaceTexture('x', '#0891b2', '#0e7490', '#67e8f9', '#ffffff');
    const negXFaceTex = makeCubeFaceTexture('−x', '#e11d48', '#9f1239', '#fda4af', '#ffffff');
    const yFaceTex = makeCubeFaceTexture('y', '#d97706', '#b45309', '#fde68a', '#ffffff');
    const negYFaceTex = makeCubeFaceTexture('−y', '#e11d48', '#9f1239', '#fda4af', '#ffffff');
    const numFaceTex = makeCubeFaceTexture('1', '#059669', '#047857', '#6ee7b7', '#ffffff');

    const xBlockMat = new THREE.MeshStandardMaterial({
      map: xFaceTex,
      emissive: '#0891b2',
      emissiveIntensity: 0.22,
      roughness: 0.22,
      metalness: 0.25,
    });
    const negXBlockMat = new THREE.MeshStandardMaterial({
      map: negXFaceTex,
      emissive: '#e11d48',
      emissiveIntensity: 0.25,
      roughness: 0.22,
      metalness: 0.25,
    });
    const yBlockMat = new THREE.MeshStandardMaterial({
      map: yFaceTex,
      emissive: '#d97706',
      emissiveIntensity: 0.26,
      roughness: 0.24,
      metalness: 0.3,
    });
    const negYBlockMat = new THREE.MeshStandardMaterial({
      map: negYFaceTex,
      emissive: '#e11d48',
      emissiveIntensity: 0.25,
      roughness: 0.24,
      metalness: 0.3,
    });
    const numBlockMat = new THREE.MeshStandardMaterial({
      map: numFaceTex,
      emissive: '#059669',
      emissiveIntensity: 0.2,
      roughness: 0.28,
      metalness: 0.22,
    });

    const brassMat = new THREE.MeshStandardMaterial({
      color: '#e59a1a',
      roughness: 0.22,
      metalness: 0.88,
    });
    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: '#1e293b',
      roughness: 0.35,
      metalness: 0.78,
    });
    const goldRimMat = new THREE.MeshStandardMaterial({
      color: '#fbbf24',
      emissive: '#d97706',
      emissiveIntensity: 0.2,
      roughness: 0.25,
      metalness: 0.75,
    });
    const cyanRimMat = new THREE.MeshStandardMaterial({
      color: '#22d3ee',
      emissive: '#0891b2',
      emissiveIntensity: 0.25,
      roughness: 0.25,
      metalness: 0.72,
    });
    const emeraldRimMat = new THREE.MeshStandardMaterial({
      color: '#34d399',
      emissive: '#059669',
      emissiveIntensity: 0.28,
      roughness: 0.22,
      metalness: 0.7,
    });

    // =========================================================================
    // GROUP A: SUBSTITUTION 3D STAGE (LEFT PEDESTAL + BRASS BALANCE SCALE)
    // =========================================================================
    const sub3DGroup = new THREE.Group();
    scene.add(sub3DGroup);

    const leftPed = new THREE.Group();
    leftPed.position.set(-4.4, 0, 0);
    sub3DGroup.add(leftPed);

    const pedBase = new THREE.Mesh(
      new THREE.CylinderGeometry(1.72, 1.98, 0.34, 36),
      darkMetalMat
    );
    pedBase.position.y = 0.17;
    leftPed.add(pedBase);

    const pedGlowRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.82, 0.04, 12, 48),
      new THREE.MeshBasicMaterial({ color: '#f59e0b' })
    );
    pedGlowRing.rotation.x = Math.PI / 2;
    pedGlowRing.position.y = 0.35;
    leftPed.add(pedGlowRing);

    const pedStem = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.34, 1.48, 24), brassMat);
    pedStem.position.y = 0.98;
    leftPed.add(pedStem);

    const pedPlatform = new THREE.Mesh(new THREE.BoxGeometry(3.35, 0.16, 2.05), darkMetalMat);
    pedPlatform.position.y = 1.76;
    leftPed.add(pedPlatform);

    const srcBoxGroup = new THREE.Group();
    srcBoxGroup.position.set(-0.92, 2.24, 0);
    leftPed.add(srcBoxGroup);

    const srcBoxCube = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.78, 0.78), yBlockMat);
    srcBoxCube.userData.clickAction = 'advance';
    srcBoxGroup.add(srcBoxCube);

    const srcBoxLid = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.1, 0.86), goldRimMat);
    srcBoxLid.position.y = 0.45;
    srcBoxGroup.add(srcBoxLid);

    const srcTrayGroup = new THREE.Group();
    srcTrayGroup.position.set(0.75, 1.92, 0);
    leftPed.add(srcTrayGroup);

    const srcTrayPlate = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.1, 1.05), goldRimMat);
    srcTrayPlate.userData.clickAction = 'advance';
    srcTrayGroup.add(srcTrayPlate);

    const srcTrayItems = new THREE.Group();
    srcTrayGroup.add(srcTrayItems);

    const scaleRoot = new THREE.Group();
    scaleRoot.position.set(1.9, 0, 0);
    sub3DGroup.add(scaleRoot);

    const sBase = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.36, 2.1), darkMetalMat);
    sBase.position.y = 0.18;
    scaleRoot.add(sBase);

    const sBaseTrim = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.06, 2.2), brassMat);
    sBaseTrim.position.y = 0.37;
    scaleRoot.add(sBaseTrim);

    const sPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 3.25, 24), brassMat);
    sPillar.position.y = 1.92;
    scaleRoot.add(sPillar);

    const dialTex = makeGaugeDialTexture();
    const dialMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.7, 0.85),
      new THREE.MeshBasicMaterial({ map: dialTex, transparent: true, side: THREE.DoubleSide })
    );
    dialMesh.position.set(0, 3.92, -0.22);
    scaleRoot.add(dialMesh);

    const sPivot = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 24), brassMat);
    sPivot.position.y = 3.55;
    scaleRoot.add(sPivot);

    const beamGroup = new THREE.Group();
    beamGroup.position.y = 3.55;
    scaleRoot.add(beamGroup);

    beamGroup.add(new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.16, 0.22), brassMat));

    const pointerNeedle = new THREE.Mesh(
      new THREE.ConeGeometry(0.065, 0.72, 12),
      new THREE.MeshBasicMaterial({ color: '#34d399' })
    );
    pointerNeedle.position.set(0, 0.46, -0.14);
    beamGroup.add(pointerNeedle);

    const leftPan = new THREE.Group();
    leftPan.position.set(-2.65, -1.62, 0);
    beamGroup.add(leftPan);
    for (const ang of [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3]) {
      const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.72, 8), brassMat);
      chain.position.set(Math.cos(ang) * 0.55, 0.84, Math.sin(ang) * 0.55);
      chain.rotation.z = Math.cos(ang) * 0.32;
      chain.rotation.x = -Math.sin(ang) * 0.32;
      leftPan.add(chain);
    }
    leftPan.add(new THREE.Mesh(new THREE.CylinderGeometry(1.62, 1.38, 0.16, 36), brassMat));

    const rightPan = new THREE.Group();
    rightPan.position.set(2.65, -1.62, 0);
    beamGroup.add(rightPan);
    for (const ang of [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3]) {
      const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.72, 8), brassMat);
      chain.position.set(Math.cos(ang) * 0.55, 0.84, Math.sin(ang) * 0.55);
      chain.rotation.z = Math.cos(ang) * 0.32;
      chain.rotation.x = -Math.sin(ang) * 0.32;
      rightPan.add(chain);
    }
    rightPan.add(new THREE.Mesh(new THREE.CylinderGeometry(1.62, 1.38, 0.16, 36), brassMat));

    const dynamicLeftPanBlocks = new THREE.Group();
    leftPan.add(dynamicLeftPanBlocks);

    const rhsWeightGroup = new THREE.Group();
    rightPan.add(rhsWeightGroup);
    const rhsWeightBody = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.92, 1.12), numBlockMat);
    rhsWeightBody.position.y = 0.54;
    rhsWeightGroup.add(rhsWeightBody);
    const rhsWeightHandle = new THREE.Mesh(
      new THREE.TorusGeometry(0.24, 0.055, 12, 24),
      brassMat
    );
    rhsWeightHandle.position.y = 1.06;
    rhsWeightGroup.add(rhsWeightHandle);

    const arcCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-3.65, 2.25, 0),
      new THREE.Vector3(-2.1, 4.9, 0.8),
      new THREE.Vector3(-0.75, 2.45, 0)
    );
    const arcTube = new THREE.Mesh(
      new THREE.TubeGeometry(arcCurve, 40, 0.042, 10, false),
      new THREE.MeshBasicMaterial({ color: '#fbbf24', transparent: true, opacity: 0.72 })
    );
    sub3DGroup.add(arcTube);

    const flyingTray = new THREE.Group();
    flyingTray.add(new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 0.65), goldRimMat));
    const flyC1 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.32), xBlockMat);
    flyC1.position.set(-0.22, 0.2, 0);
    flyingTray.add(flyC1);
    const flyC2 = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 0.26), numBlockMat);
    flyC2.position.set(0.22, 0.17, 0);
    flyingTray.add(flyC2);
    sub3DGroup.add(flyingTray);

    // =========================================================================
    // GROUP B: ELIMINATION 3D STACKED-TRAY CANCELLATION CHAMBER
    // =========================================================================
    const elim3DGroup = new THREE.Group();
    elim3DGroup.visible = false;
    scene.add(elim3DGroup);

    // Pedestal base for Elimination chamber
    const elimBase = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.32, 3.2), darkMetalMat);
    elimBase.position.set(0, 0.16, 0);
    elim3DGroup.add(elimBase);

    const elimBaseRim = new THREE.Mesh(new THREE.BoxGeometry(9.75, 0.06, 3.35), emeraldRimMat);
    elimBaseRim.position.set(0, 0.34, 0);
    elim3DGroup.add(elimBaseRim);

    // Two vertical brass alignment guide rods on left & right
    for (const gx of [-4.4, 4.4]) {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.9, 16), brassMat);
      rod.position.set(gx, 2.2, -0.85);
      elim3DGroup.add(rod);
    }

    // Eq (1) Top Tray
    const elimTray1 = new THREE.Group();
    elimTray1.position.set(0, 2.65, 0);
    elim3DGroup.add(elimTray1);

    const elimTray1Plate = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.14, 2.2), darkMetalMat);
    elimTray1Plate.userData.clickAction = 'advance';
    elimTray1.add(elimTray1Plate);
    const elimTray1Trim = new THREE.Mesh(new THREE.BoxGeometry(8.62, 0.06, 2.32), goldRimMat);
    elimTray1Trim.position.y = 0.08;
    elimTray1.add(elimTray1Trim);
    const elimTray1Blocks = new THREE.Group();
    elimTray1.add(elimTray1Blocks);

    // Eq (2) Bottom Tray
    const elimTray2 = new THREE.Group();
    elimTray2.position.set(0, 1.05, 0);
    elim3DGroup.add(elimTray2);

    const elimTray2Plate = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.14, 2.2), darkMetalMat);
    elimTray2Plate.userData.clickAction = 'advance';
    elimTray2.add(elimTray2Plate);
    const elimTray2Trim = new THREE.Mesh(new THREE.BoxGeometry(8.62, 0.06, 2.32), cyanRimMat);
    elimTray2Trim.position.y = 0.08;
    elimTray2.add(elimTray2Trim);
    const elimTray2Blocks = new THREE.Group();
    elimTray2.add(elimTray2Blocks);

    // Combined Result Group (visible once cancelled / solved)
    const elimResultGroup = new THREE.Group();
    elimResultGroup.position.set(0, 0.52, 0);
    elim3DGroup.add(elimResultGroup);

    // Glowing Vertical Elimination Column Beam (locks onto x or y column)
    const cancelBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.92, 0.92, 3.1, 28, 1, true),
      new THREE.MeshBasicMaterial({
        color: '#34d399',
        transparent: true,
        opacity: 0.18,
        side: THREE.DoubleSide,
      })
    );
    cancelBeam.position.set(0, 2.0, 0);
    elim3DGroup.add(cancelBeam);

    const labelsGroup = new THREE.Group();
    scene.add(labelsGroup);

    let lastVisualSig = '';
    const dynamicTextures: THREE.CanvasTexture[] = [];

    const clearDynamicTextures = () => {
      while (dynamicTextures.length > 0) {
        dynamicTextures.pop()?.dispose();
      }
    };

    const makeDynamicConstCube = (
      valStr: string,
      topHex = '#059669',
      botHex = '#065f46',
      rimHex = '#6ee7b7'
    ) => {
      const tex = makeCubeFaceTexture(valStr, topHex, botHex, rimHex, '#ffffff');
      dynamicTextures.push(tex);
      return new THREE.MeshStandardMaterial({
        map: tex,
        emissive: topHex,
        emissiveIntensity: 0.22,
        roughness: 0.25,
        metalness: 0.24,
      });
    };

    const populateElimRowBlocks = (
      parent: THREE.Group,
      aVal: number,
      bVal: number,
      cStr: string
    ) => {
      while (parent.children.length > 0) {
        parent.remove(parent.children[0]);
      }
      // x-column at x = -2.7
      const absA = Math.min(6, Math.max(0, Math.round(Math.abs(aVal))));
      const xMat = aVal < 0 ? negXBlockMat : xBlockMat;
      for (let i = 0; i < absA; i++) {
        const cube = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), xMat);
        cube.position.set(-3.15 + (i % 3) * 0.48, 0.34 + Math.floor(i / 3) * 0.46, 0);
        cube.userData.clickAction = 'advance';
        parent.add(cube);
      }
      // y-column at x = 0.0
      const absB = Math.min(6, Math.max(0, Math.round(Math.abs(bVal))));
      const yMat = bVal < 0 ? negYBlockMat : yBlockMat;
      for (let i = 0; i < absB; i++) {
        const cube = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), yMat);
        cube.position.set(-0.48 + (i % 3) * 0.48, 0.34 + Math.floor(i / 3) * 0.46, 0);
        cube.userData.clickAction = 'advance';
        parent.add(cube);
      }
      // Brass "=" separator at x = 1.65
      const eqBarTop = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.07, 0.14), brassMat);
      eqBarTop.position.set(1.65, 0.46, 0);
      parent.add(eqBarTop);
      const eqBarBot = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.07, 0.14), brassMat);
      eqBarBot.position.set(1.65, 0.28, 0);
      parent.add(eqBarBot);

      // Constant weight block at x = 2.95
      const cCube = new THREE.Mesh(
        new THREE.BoxGeometry(0.76, 0.68, 0.76),
        makeDynamicConstCube(cStr)
      );
      cCube.position.set(2.95, 0.46, 0);
      cCube.userData.clickAction = 'advance';
      parent.add(cCube);
    };

    const rebuildDynamicScene = () => {
      const {
        method: curMethod,
        visualStepNum: vs,
        elimVisualStepNum: evs,
        spec: sp,
        math: m,
        elimMath: em,
        elimVar: ev,
      } = sceneStateRef.current;

      const sig = `${curMethod}-${sp.key}-${sp.a1}-${sp.b1}-${sp.c1}-${sp.a2}-${sp.b2}-${sp.c2}-${sp.isolatedVar}-${vs}-${evs}-${ev}`;
      if (sig === lastVisualSig) return;
      lastVisualSig = sig;

      sub3DGroup.visible = curMethod === 'substitution';
      elim3DGroup.visible = curMethod === 'elimination';

      clearDynamicTextures();

      while (labelsGroup.children.length > 0) {
        const s = labelsGroup.children[0] as THREE.Sprite;
        s.material?.map?.dispose();
        s.material?.dispose();
        labelsGroup.remove(s);
      }

      if (curMethod === 'substitution') {
        const isoMat = m.iv === 'y' ? yBlockMat : xBlockMat;
        const othMat = m.ov === 'x' ? xBlockMat : yBlockMat;
        srcBoxCube.material = isoMat;

        while (srcTrayItems.children.length > 0) {
          srcTrayItems.remove(srcTrayItems.children[0]);
        }
        const trayVarCount = Math.min(3, Math.max(1, Math.round(Math.abs(fVal(m.m)))));
        for (let i = 0; i < trayVarCount; i++) {
          const b = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.38), othMat);
          b.position.set(-0.46 + i * 0.42, 0.24, 0);
          b.userData.clickAction = 'advance';
          srcTrayItems.add(b);
        }
        if (!fIsZero(m.k)) {
          const kCube = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.32), numBlockMat);
          kCube.position.set(0.52, 0.21, 0.18);
          kCube.userData.clickAction = 'advance';
          srcTrayItems.add(kCube);
        }

        while (dynamicLeftPanBlocks.children.length > 0) {
          dynamicLeftPanBlocks.remove(dynamicLeftPanBlocks.children[0]);
        }

        const origOtherCount = Math.min(5, Math.max(1, Math.round(Math.abs(fVal(m.a)))));
        const origIsoCount = Math.min(4, Math.max(1, Math.round(Math.abs(fVal(m.b)))));
        const combinedCount = Math.min(6, Math.max(1, Math.round(Math.abs(fVal(m.combinedCoeff)))));

        if (vs <= 1) {
          for (let i = 0; i < origOtherCount; i++) {
            const b = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), othMat);
            b.position.set(-0.72 + (i % 2) * 0.46, 0.29 + Math.floor(i / 2) * 0.44, -0.2);
            b.userData.clickAction = 'advance';
            dynamicLeftPanBlocks.add(b);
          }
          for (let i = 0; i < origIsoCount; i++) {
            const yb = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.48, 0.48), isoMat);
            yb.position.set(0.35 + (i % 2) * 0.52, 0.32 + Math.floor(i / 2) * 0.5, 0.22);
            yb.userData.clickAction = 'advance';
            dynamicLeftPanBlocks.add(yb);
          }
        } else if (vs === 2) {
          for (let i = 0; i < origOtherCount; i++) {
            const b = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), othMat);
            b.position.set(-0.72 + (i % 2) * 0.46, 0.29 + Math.floor(i / 2) * 0.44, -0.2);
            b.userData.clickAction = 'advance';
            dynamicLeftPanBlocks.add(b);
          }
          const trayBed = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.1, 0.88), goldRimMat);
          trayBed.position.set(0.48, 0.13, 0.22);
          dynamicLeftPanBlocks.add(trayBed);
          for (let i = 0; i < Math.min(2, trayVarCount); i++) {
            const tb = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.38), othMat);
            tb.position.set(0.2 + i * 0.44, 0.37, 0.22);
            dynamicLeftPanBlocks.add(tb);
          }
          if (!fIsZero(m.k)) {
            const tk = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.32), numBlockMat);
            tk.position.set(0.48, 0.72, 0.22);
            dynamicLeftPanBlocks.add(tk);
          }
        } else if (vs === 3 || vs === 4) {
          for (let i = 0; i < combinedCount; i++) {
            const b = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), othMat);
            b.position.set(-0.55 + (i % 3) * 0.46, 0.29 + Math.floor(i / 3) * 0.44, -0.1);
            b.userData.clickAction = 'advance';
            dynamicLeftPanBlocks.add(b);
          }
          if (!fIsZero(m.expandedConst)) {
            const kc = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.44, 0.44), numBlockMat);
            kc.position.set(0.75, 0.3, 0.35);
            dynamicLeftPanBlocks.add(kc);
          }
        } else if (vs === 5) {
          for (let i = 0; i < combinedCount; i++) {
            const b = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.44, 0.44), othMat);
            b.position.set(-0.48 + (i % 3) * 0.48, 0.3 + Math.floor(i / 3) * 0.46, 0);
            b.userData.clickAction = 'advance';
            dynamicLeftPanBlocks.add(b);
          }
        } else {
          const hero = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.84, 0.84), othMat);
          hero.position.set(0, 0.52, 0);
          dynamicLeftPanBlocks.add(hero);
        }

        const rhsValStr =
          vs >= 6 ? fmtFrac(m.otherVal) : vs === 5 ? fmtFrac(m.rhsAfterConst) : fmtFrac(m.c);
        rhsWeightBody.material = makeDynamicConstCube(rhsValStr);

        const s1 = makeSpriteLabel(
          `Equation (1): ${m.iv}-Box`,
          vs >= 7
            ? `${m.iv} = ${fmtFrac(m.isolatedVal)} ✓`
            : vs === 0
            ? m.eqSrcStandard
            : `${m.iv} = ${m.exprText}`,
          '#fbbf24'
        );
        s1.position.set(-4.4, 3.72, 0);
        labelsGroup.add(s1);

        let leftSub = `${fmtVarFrac(m.a, m.ov, true)} ${fmtVarFrac(m.b, m.iv, false)}`;
        if (vs === 2) leftSub = `Tray (${m.exprText}) in ${m.iv}-slot`;
        if (vs === 3)
          leftSub = `${fmtVarFrac(m.a, m.ov, true)} ${fmtVarFrac(m.expandedOther, m.ov, false)} ${fmtConstFrac(m.expandedConst, false)}`;
        if (vs === 4)
          leftSub = `${fmtVarFrac(m.combinedCoeff, m.ov, true)} ${fmtConstFrac(m.expandedConst, false)}`;
        if (vs === 5) leftSub = `${fmtVarFrac(m.combinedCoeff, m.ov, true)}`;
        if (vs >= 6) leftSub = `1 block: ${m.ov} = ${fmtFrac(m.otherVal)}`;
        const s2 = makeSpriteLabel('Left Pan (Eq 2)', leftSub, '#22d3ee');
        s2.position.set(-0.75, 3.35, 0);
        labelsGroup.add(s2);

        const s3 = makeSpriteLabel('Right Pan (=)', rhsValStr, '#34d399');
        s3.position.set(4.55, 3.35, 0);
        labelsGroup.add(s3);
      } else {
        // ELIMINATION 3D SCENE REBUILD
        while (elimResultGroup.children.length > 0) {
          elimResultGroup.remove(elimResultGroup.children[0]);
        }

        const eq1Scaled = evs >= 2;
        const eq2Scaled = evs >= 3;
        const isMerged = evs >= 4;

        elimTray1.visible = !isMerged;
        elimTray2.visible = !isMerged;
        elimResultGroup.visible = isMerged;
        cancelBeam.visible = evs === 3;
        cancelBeam.position.x = ev === 'x' ? -2.65 : 0.0;

        if (!isMerged) {
          const a1v = fVal(eq1Scaled ? em.sA1 : em.a1);
          const b1v = fVal(eq1Scaled ? em.sB1 : em.b1);
          const c1s = fmtFrac(eq1Scaled ? em.sC1 : em.c1);
          populateElimRowBlocks(elimTray1Blocks, a1v, b1v, c1s);

          const a2v = fVal(eq2Scaled ? em.sA2 : em.a2);
          const b2v = fVal(eq2Scaled ? em.sB2 : em.b2);
          const c2s = fmtFrac(eq2Scaled ? em.sC2 : em.c2);
          populateElimRowBlocks(elimTray2Blocks, a2v, b2v, c2s);

          const topLbl = makeSpriteLabel(
            eq1Scaled && !fIsOne(em.k1) ? `×${fmtFrac(em.k1)} Eq (1)` : 'Equation (1)',
            eq1Scaled ? em.eq1ScaledText : em.eq1OrigText,
            '#fbbf24'
          );
          topLbl.position.set(0, 4.15, 0);
          labelsGroup.add(topLbl);

          const botLbl = makeSpriteLabel(
            eq2Scaled && !fIsOne(em.k2) ? `×${fmtFrac(em.k2)} Eq (2)` : 'Equation (2)',
            eq2Scaled ? em.eq2ScaledText : em.eq2OrigText,
            '#22d3ee'
          );
          botLbl.position.set(0, 0.35, 1.85);
          labelsGroup.add(botLbl);

          if (evs === 3) {
            const beamLbl = makeSpriteLabel(
              `Matched ${ev}-Column`,
              em.correctOp === 'add' ? 'Opposite signs → ADD (+)' : 'Same signs → SUBTRACT (−)',
              '#34d399'
            );
            beamLbl.position.set(ev === 'x' ? -2.65 : 0.0, 2.2, 1.5);
            labelsGroup.add(beamLbl);
          }
        } else if (evs === 4) {
          // Single combined 1-variable equation after cancellation
          const resPlate = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.16, 2.2), darkMetalMat);
          elimResultGroup.add(resPlate);
          const resTrim = new THREE.Mesh(new THREE.BoxGeometry(7.35, 0.06, 2.35), emeraldRimMat);
          resTrim.position.y = 0.09;
          elimResultGroup.add(resTrim);

          const keepCount = Math.min(6, Math.max(1, Math.round(Math.abs(fVal(em.remCoeff)))));
          const keepMat =
            em.keepVar === 'x'
              ? em.remCoeff.n < 0
                ? negXBlockMat
                : xBlockMat
              : em.remCoeff.n < 0
              ? negYBlockMat
              : yBlockMat;

          for (let i = 0; i < keepCount; i++) {
            const cube = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.54, 0.54), keepMat);
            cube.position.set(-2.35 + (i % 3) * 0.62, 0.42 + Math.floor(i / 3) * 0.58, 0);
            cube.userData.clickAction = 'advance';
            elimResultGroup.add(cube);
          }

          // "=" bar
          const eqT = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.16), brassMat);
          eqT.position.set(0.3, 0.58, 0);
          elimResultGroup.add(eqT);
          const eqB = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.16), brassMat);
          eqB.position.set(0.3, 0.36, 0);
          elimResultGroup.add(eqB);

          const rhsCube = new THREE.Mesh(
            new THREE.BoxGeometry(1.05, 0.92, 1.05),
            makeDynamicConstCube(fmtFrac(em.remRHS))
          );
          rhsCube.position.set(2.1, 0.6, 0);
          rhsCube.userData.clickAction = 'advance';
          elimResultGroup.add(rhsCube);

          const lbl = makeSpriteLabel(
            `${ev} Eliminated! (0${ev})`,
            `${fmtVarFrac(em.remCoeff, em.keepVar, true)} = ${fmtFrac(em.remRHS)}`,
            '#34d399'
          );
          lbl.position.set(0, 3.05, 0);
          labelsGroup.add(lbl);
        } else if (evs >= 5 && evs <= 7) {
          // First variable solved, now back-substituting for second variable
          const solvedMat = makeDynamicConstCube(
            `${em.keepVar}=${fmtFrac(em.keepVal)}`,
            '#0891b2',
            '#0e7490',
            '#67e8f9'
          );
          const solvedCube = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.25, 1.25), solvedMat);
          solvedCube.position.set(-2.2, 1.05, 0);
          solvedCube.userData.clickAction = 'advance';
          elimResultGroup.add(solvedCube);

          const secondMat = ev === 'y' ? yBlockMat : xBlockMat;
          const secondCube = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.05, 1.05), secondMat);
          secondCube.position.set(2.2, 1.0, 0);
          secondCube.userData.clickAction = 'advance';
          elimResultGroup.add(secondCube);

          const arrowLine = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 0.08), goldRimMat);
          arrowLine.position.set(0, 1.05, 0);
          elimResultGroup.add(arrowLine);

          const lbl1 = makeSpriteLabel(
            `Found ${em.keepVar} ✓`,
            `${em.keepVar} = ${fmtFrac(em.keepVal)}`,
            '#22d3ee'
          );
          lbl1.position.set(-2.2, 3.1, 0);
          labelsGroup.add(lbl1);

          const lbl2 = makeSpriteLabel(
            `Solving for ${ev} in Eq (${em.backEqIdx + 1})`,
            evs === 7
              ? `${fmtVarFrac(em.backElimCoeff, ev, true)} = ${fmtFrac(em.backAfterMove)}`
              : em.backEqIdx === 0
              ? em.eq1OrigText
              : em.eq2OrigText,
            '#fbbf24'
          );
          lbl2.position.set(2.2, 3.1, 0);
          labelsGroup.add(lbl2);
        } else {
          // DONE: Both solved hero cubes glowing side-by-side!
          const xHero = new THREE.Mesh(
            new THREE.BoxGeometry(1.38, 1.38, 1.38),
            makeDynamicConstCube(`x=${fmtFrac(em.xSol)}`, '#0891b2', '#0e7490', '#67e8f9')
          );
          xHero.position.set(-2.05, 1.15, 0);
          elimResultGroup.add(xHero);

          const yHero = new THREE.Mesh(
            new THREE.BoxGeometry(1.38, 1.38, 1.38),
            makeDynamicConstCube(`y=${fmtFrac(em.ySol)}`, '#d97706', '#b45309', '#fde68a')
          );
          yHero.position.set(2.05, 1.15, 0);
          elimResultGroup.add(yHero);

          const ring = new THREE.Mesh(
            new THREE.TorusGeometry(3.4, 0.05, 12, 64),
            new THREE.MeshBasicMaterial({ color: '#34d399' })
          );
          ring.rotation.x = Math.PI / 2;
          ring.position.set(0, 0.15, 0);
          elimResultGroup.add(ring);

          const doneLbl = makeSpriteLabel(
            'Elimination Complete ✓',
            `x = ${fmtFrac(em.xSol)},  y = ${fmtFrac(em.ySol)}`,
            '#34d399'
          );
          doneLbl.position.set(0, 3.35, 0);
          labelsGroup.add(doneLbl);
        }
      }
    };

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };
    const onPointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 7) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      if (sceneStateRef.current.method === 'substitution') {
        const hits = raycaster.intersectObjects(
          [srcBoxGroup, srcTrayGroup, dynamicLeftPanBlocks],
          true
        );
        if (hits.length > 0 && sceneStateRef.current.stage !== 'done') {
          advanceSubRef.current(sceneStateRef.current.stage);
        }
      } else {
        const hits = raycaster.intersectObjects(
          [elimTray1, elimTray2, elimResultGroup],
          true
        );
        if (hits.length > 0 && sceneStateRef.current.elimStage !== 'elim_done') {
          advanceElimRef.current(sceneStateRef.current.elimStage);
        }
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    let rafId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    const tick = () => {
      if (disposed) return;
      const t = clock.getElapsedTime();
      const {
        method: curMethod,
        visualStepNum: vs,
        elimVisualStepNum: evs,
        showLabels: lblOn,
        hasError,
      } = sceneStateRef.current;

      labelsGroup.visible = lblOn;
      rebuildDynamicScene();

      const now = performance.now();
      const fly = flyTriggerRef.current;
      const flyAge = (now - fly.startTime) / 1000;

      if (curMethod === 'substitution') {
        const lidTarget = vs === 1 || vs === 2 || vs >= 6 ? 0.78 : 0.45;
        srcBoxLid.position.y += (lidTarget - srcBoxLid.position.y) * 0.12;
        srcBoxGroup.rotation.y = Math.sin(t * 1.4) * 0.25;

        if (vs === 1 || vs === 2 || (fly.dir === 'forward' && flyAge < 1.1)) {
          arcTube.visible = true;
          flyingTray.visible = true;
          const u =
            fly.dir === 'forward' && flyAge < 1.1
              ? Math.min(1, flyAge / 0.9)
              : (t * 0.48) % 1;
          flyingTray.position.copy(arcCurve.getPoint(u));
          flyingTray.rotation.z = Math.sin(u * Math.PI) * 0.15;
        } else if (vs === 6 || (fly.dir === 'back' && flyAge < 1.1)) {
          arcTube.visible = true;
          flyingTray.visible = true;
          const u =
            fly.dir === 'back' && flyAge < 1.1
              ? Math.max(0, 1 - flyAge / 0.9)
              : 1 - ((t * 0.48) % 1);
          flyingTray.position.copy(arcCurve.getPoint(u));
          flyingTray.rotation.z = -Math.sin(u * Math.PI) * 0.15;
        } else {
          arcTube.visible = false;
          flyingTray.visible = false;
        }

        let impactBounce = 0;
        if (fly.dir === 'forward' && flyAge > 0.7 && flyAge < 1.6) {
          impactBounce =
            Math.sin((flyAge - 0.7) * 14) * Math.exp(-(flyAge - 0.7) * 4) * 0.12;
        }
        const targetTilt = (hasError ? 0.26 : Math.sin(t * 1.6) * 0.018) + impactBounce;
        beamGroup.rotation.z += (targetTilt - beamGroup.rotation.z) * 0.14;
        leftPan.rotation.z = -beamGroup.rotation.z;
        rightPan.rotation.z = -beamGroup.rotation.z;

        (pointerNeedle.material as THREE.MeshBasicMaterial).color.set(
          hasError ? '#ef4444' : '#34d399'
        );
      } else {
        // Smooth Elimination Chamber animations
        const shakeX = hasError ? Math.sin(t * 28) * 0.14 : 0;
        elimTray1.position.x = shakeX;
        elimTray2.position.x = -shakeX;
        elimTray1.position.y = 2.65 + Math.sin(t * 1.8) * 0.04;
        elimTray2.position.y = 1.05 + Math.sin(t * 1.8 + 1.2) * 0.04;

        if (cancelBeam.visible) {
          const mat = cancelBeam.material as THREE.MeshBasicMaterial;
          mat.opacity = 0.14 + Math.sin(t * 4) * 0.08;
          mat.color.set(hasError ? '#ef4444' : '#34d399');
        }

        if (elimResultGroup.visible) {
          const mergeBounce =
            fly.dir === 'elim_merge' && flyAge < 0.8
              ? Math.sin(flyAge * 14) * Math.exp(-flyAge * 4.5) * 0.16
              : 0;
          elimResultGroup.position.y =
            0.52 + (evs === 8 ? Math.sin(t * 2.2) * 0.07 : 0) + mergeBounce;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftware) {
        setTimeout(() => {
          rafId = requestAnimationFrame(tick);
        }, 16);
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      clearDynamicTextures();
      xFaceTex.dispose();
      negXFaceTex.dispose();
      yFaceTex.dispose();
      negYFaceTex.dispose();
      numFaceTex.dispose();
      dialTex.dispose();
      controls.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, []);

  const onDragStartToken = (token: string) => (e: React.DragEvent) => {
    setPickedToken(token);
    e.dataTransfer.setData('text/plain', token);
    e.dataTransfer.effectAllowed = 'move';
  };
  const allowDrop = (e: React.DragEvent) => e.preventDefault();

  const { iv, ov } = math;

  const customDet = cA1 * cB2 - cA2 * cB1;
  const customValid = customDet !== 0;

  const customEq1PreviewTex = `${texVarFrac(makeFrac(cA1), 'x', true)} ${texVarFrac(makeFrac(cB1), 'y', false)} = ${texFrac(makeFrac(cC1))}`;
  const customEq2PreviewTex = `${texVarFrac(makeFrac(cA2), 'x', true)} ${texVarFrac(makeFrac(cB2), 'y', false)} = ${texFrac(makeFrac(cC2))}`;

  const applyCustomEquations = () => {
    if (!customValid) return;
    let isolateFromEq: 0 | 1 = 0;
    let isolatedVar: 'y' | 'x' = 'y';

    if (customIsolateChoice === 'y_eq1' && cB1 !== 0) {
      isolateFromEq = 0;
      isolatedVar = 'y';
    } else if (customIsolateChoice === 'x_eq1' && cA1 !== 0) {
      isolateFromEq = 0;
      isolatedVar = 'x';
    } else {
      const smart = pickSmartIsolation(cA1, cB1, cA2, cB2);
      isolateFromEq = smart.isolateFromEq;
      isolatedVar = smart.isolatedVar;
    }

    const smartElim = pickSmartElimVar(cA1, cB1, cA2, cB2);

    const nextSpec: SystemSpec = {
      key: 'custom',
      label: 'Custom',
      a1: cA1,
      b1: cB1,
      c1: cC1,
      a2: cA2,
      b2: cB2,
      c2: cC2,
      isolateFromEq,
      isolatedVar,
      startInStandardForm: true,
      preferredElimVar: smartElim,
    };
    setCustomSpec(nextSpec);
    setSubPresetKey('custom');
    setElimPresetKey('custom');
    if (method === 'substitution') {
      resetSubProblem('custom', nextSpec);
    } else {
      resetElimProblem('custom', nextSpec, smartElim);
    }
    setCustomModalOpen(false);
  };

  const handleNextElimLevel = () => {
    const order: Exclude<ElimPresetKey, 'custom'>[] = ['e1', 'e2', 'e3', 'e4', 'e5'];
    const idx = elimPresetKey === 'custom' ? 0 : (order.indexOf(elimPresetKey) + 1) % order.length;
    const next = order[idx];
    setElimPresetKey(next);
    resetElimProblem(next);
  };

  const isCustomActive =
    (method === 'substitution' && subPresetKey === 'custom') ||
    (method === 'elimination' && elimPresetKey === 'custom');

  return (
    <div
      ref={rootContainerRef}
      className={`sim-no-scrollbars ${
        isFullscreen
          ? 'fixed inset-0 z-50 w-screen h-screen bg-[#070b15] text-slate-100 flex flex-col overflow-hidden'
          : 'w-full rounded-3xl overflow-hidden border border-slate-800 bg-[#070b15] text-slate-100 shadow-2xl flex flex-col'
      }`}
    >
      {/* ===================================================================== */}
      {/* 1. COMPACT TOP TOOLBAR: METHOD SWITCHER + PRESETS + ACTIONS           */}
      {/* ===================================================================== */}
      <div className="px-3.5 py-2.5 bg-[#0c1324] border-b border-white/10 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex flex-wrap items-center gap-2">
          {/* Interactive Method Switcher: Substitution vs Elimination */}
          <div
            role="tablist"
            aria-label="Simultaneous Equations Method"
            className="flex items-center gap-1 p-1 rounded-xl bg-[#070b15] border border-white/15 shrink-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={method === 'substitution'}
              onClick={() => switchMethod('substitution')}
              className={`px-3 py-1 rounded-lg text-xs font-extrabold cursor-pointer transition-colors whitespace-nowrap ${
                method === 'substitution'
                  ? 'bg-cyan-400 text-slate-950 shadow-sm'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Substitution
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={method === 'elimination'}
              onClick={() => switchMethod('elimination')}
              className={`px-3 py-1 rounded-lg text-xs font-extrabold cursor-pointer transition-colors whitespace-nowrap ${
                method === 'elimination'
                  ? 'bg-emerald-400 text-slate-950 shadow-sm'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Elimination
            </button>
          </div>

          {/* Preset Level Buttons for Active Method */}
          <div className="flex flex-wrap items-center gap-1.5">
            {method === 'substitution'
              ? (Object.keys(SUB_PRESETS) as Exclude<SubPresetKey, 'custom'>[]).map((k) => {
                  const active = subPresetKey === k;
                  return (
                    <button
                      key={k}
                      type="button"
                      onClick={() => {
                        setSubPresetKey(k);
                        resetSubProblem(k);
                      }}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer transition-colors border whitespace-nowrap ${
                        active
                          ? 'bg-cyan-400 text-slate-950 border-cyan-200 shadow-sm'
                          : 'bg-white/[0.05] text-slate-300 border-white/10 hover:bg-white/[0.12]'
                      }`}
                    >
                      {SUB_PRESETS[k].label}
                    </button>
                  );
                })
              : (Object.keys(ELIM_PRESETS) as Exclude<ElimPresetKey, 'custom'>[]).map((k) => {
                  const active = elimPresetKey === k;
                  return (
                    <button
                      key={k}
                      type="button"
                      onClick={() => {
                        setElimPresetKey(k);
                        resetElimProblem(k);
                      }}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer transition-colors border whitespace-nowrap ${
                        active
                          ? 'bg-emerald-400 text-slate-950 border-emerald-200 shadow-sm'
                          : 'bg-white/[0.05] text-slate-300 border-white/10 hover:bg-white/[0.12]'
                      }`}
                    >
                      {ELIM_PRESETS[k].label}
                    </button>
                  );
                })}

            <button
              type="button"
              onClick={() => setCustomModalOpen(true)}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1 cursor-pointer border transition-colors whitespace-nowrap ${
                isCustomActive
                  ? 'bg-amber-400 text-slate-950 border-amber-200 shadow-sm'
                  : 'bg-white/[0.05] text-emerald-300 border-emerald-400/30 hover:bg-emerald-500/15'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Custom (ax + by = c)</span>
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setAutoDemo((v) => !v)}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1 cursor-pointer border transition-colors whitespace-nowrap ${
              autoDemo
                ? 'bg-amber-400 text-slate-950 border-amber-200'
                : 'bg-white/[0.06] text-amber-300 border-amber-400/30 hover:bg-amber-500/15'
            }`}
          >
            <Play className="w-3.5 h-3.5" />
            <span>{autoDemo ? 'Playing…' : 'Auto Demo'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowLabels((v) => !v)}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer border whitespace-nowrap ${
              showLabels
                ? 'bg-cyan-500/20 border-cyan-400/40 text-cyan-200'
                : 'bg-white/[0.05] border-white/10 text-slate-400'
            }`}
          >
            {showLabels ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">3D Labels</span>
          </button>

          <button
            type="button"
            onClick={() => setSoundOn((v) => !v)}
            className="p-1.5 rounded-xl bg-white/[0.06] border border-white/10 text-slate-300 hover:text-white cursor-pointer"
            title={soundOn ? 'Mute sound' : 'Unmute sound'}
          >
            {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => {
              if (method === 'substitution') resetSubProblem();
              else resetElimProblem();
            }}
            className="px-2.5 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.14] border border-white/10 text-xs font-bold text-slate-200 flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer border transition-colors whitespace-nowrap ${
              isFullscreen
                ? 'bg-rose-500/25 border-rose-400 text-rose-200 hover:bg-rose-500/35'
                : 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200 hover:bg-cyan-500/30'
            }`}
            title={isFullscreen ? 'Exit Full Screen (Esc)' : 'Enter Full Screen'}
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="w-3.5 h-3.5" />
                <span>Exit Full Screen</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Full Screen</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* 2. WIDE-OPEN 3D VISUALIZATION STAGE (SUBSTITUTION OR ELIMINATION)     */}
      {/* ===================================================================== */}
      <div
        className={`relative w-full bg-[#070b15] ${
          isFullscreen ? 'flex-1 min-h-[220px]' : 'h-[320px] sm:h-[360px]'
        }`}
      >
        <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
        <div className="absolute bottom-2 right-3 pointer-events-none text-[11px] font-semibold text-slate-400/80">
          {method === 'substitution'
            ? 'Drag to orbit 3D scale · Click 3D blocks or drag MathJax tokens below'
            : 'Drag to orbit 3D chamber · Click 3D cubes or pick actions below'}
        </div>
      </div>

      {/* ===================================================================== */}
      {/* 3. HANDS-ON MATHJAX WORKSPACE (ZERO INNER SCROLLBARS / SLIDE BARS)    */}
      {/* ===================================================================== */}
      <div
        className={`bg-[#0c1324] border-t border-cyan-500/25 p-4 sm:p-5 shrink-0 ${
          isFullscreen ? 'no-scrollbar overflow-y-auto max-h-[52vh]' : ''
        }`}
      >
        {method === 'elimination' ? (
          <SimultaneousEliminationBoard
            spec={activeSpec}
            elimMath={elimMath}
            elimStage={elimStage}
            elimVar={elimVar}
            onChangeElimVar={(nextV) => {
              resetElimProblem(elimPresetKey, activeSpec, nextV);
            }}
            onAdvance={advanceElimFrom}
            onWrong={triggerWrong}
            wrongMsg={wrongMsg}
            showHint={showHint}
            onToggleHint={() => setShowHint((h) => !h)}
            onNextLevel={handleNextElimLevel}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* LEFT: LIVE DRAG-AND-DROP INTERACTIVE MATHJAX EQUATION STAGE (8 COLS) */}
            <div className="lg:col-span-8 space-y-3.5">
              {/* 1-Line Action Prompt with MathJax */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 text-xs font-black flex items-center gap-1 whitespace-nowrap">
                    <Hand className="w-3.5 h-3.5" />
                    <span>
                      {stage === 'done'
                        ? 'DONE'
                        : `STEP ${Math.min(visualStepNum + (activeSpec.startInStandardForm ? 1 : 0), 7)}`}
                    </span>
                  </span>
                  <div className="text-sm sm:text-base font-black text-white flex flex-wrap items-center gap-1.5">
                    <span>{actionCue.prefix}</span>
                    <span className="px-2 py-0.5 rounded-lg bg-white/[0.07] border border-cyan-400/30 text-cyan-200">
                      <MathFormula tex={actionCue.tex} />
                    </span>
                    {actionCue.suffix && <span>{actionCue.suffix}</span>}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowHint((h) => !h)}
                    className="px-2.5 py-1 rounded-lg bg-white/[0.07] hover:bg-white/[0.14] text-xs font-bold text-cyan-300 flex items-center gap-1 cursor-pointer whitespace-nowrap"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>Hint</span>
                  </button>
                  {stage !== 'done' && (
                    <button
                      type="button"
                      onClick={() => advanceSubFrom(stage)}
                      className="px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-xs font-extrabold text-cyan-200 cursor-pointer whitespace-nowrap"
                    >
                      Do Step →
                    </button>
                  )}
                </div>
              </div>

              {showHint && (
                <div className="px-3.5 py-2 rounded-xl bg-cyan-950/60 border border-cyan-400/30 text-xs font-semibold text-cyan-100 flex flex-wrap items-center gap-2">
                  <span>Hint:</span>
                  <MathFormula tex={actionCue.hintTex} />
                </div>
              )}

              {wrongMsg && (
                <div className="px-3 py-2 rounded-xl bg-rose-500/20 border border-rose-400 text-xs font-extrabold text-rose-200">
                  {wrongMsg}
                </div>
              )}

              {/* LIVE INTERACTIVE MATHJAX EQUATION BOARD */}
              <div className="rounded-2xl bg-[#070b15] border border-white/10 p-4 sm:p-5 space-y-5">
                {/* EQUATION (1) ROW */}
                <div className="flex flex-wrap items-center gap-2.5 text-lg sm:text-xl font-black">
                  <span className="text-xs font-sans font-extrabold px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 mr-1">
                    Eq (1)
                  </span>

                  {stage === 'rearrange_move' ? (
                    <>
                      <button
                        type="button"
                        draggable
                        onDragStart={onDragStartToken('move_other')}
                        onClick={() =>
                          setPickedToken(pickedToken === 'move_other' ? null : 'move_other')
                        }
                        className={`px-3 py-1 rounded-xl border-2 cursor-grab active:cursor-grabbing transition-all ${
                          pickedToken === 'move_other'
                            ? 'bg-cyan-400 text-slate-950 border-white scale-105 shadow-lg'
                            : 'bg-cyan-500/25 text-cyan-200 border-cyan-400 hover:bg-cyan-500/40'
                        }`}
                      >
                        <MathFormula tex={texVarFrac(math.srcOtherCoeff, ov, true)} />
                      </button>
                      <span className="px-2.5 py-1 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-300">
                        <MathFormula tex={texVarFrac(math.srcIsoCoeff, iv, false)} />
                      </span>
                      <span className="text-slate-400">
                        <MathFormula tex="=" />
                      </span>
                      <button
                        type="button"
                        onDragOver={allowDrop}
                        onDrop={(e) => {
                          e.preventDefault();
                          advanceSubFrom('rearrange_move');
                        }}
                        onClick={() => advanceSubFrom('rearrange_move')}
                        className={`px-3.5 py-1 rounded-xl border-2 border-dashed cursor-pointer transition-all ${
                          pickedToken === 'move_other'
                            ? 'bg-emerald-500/30 border-emerald-300 text-white scale-105'
                            : 'bg-emerald-500/15 border-emerald-400/60 text-emerald-300 hover:bg-emerald-500/25'
                        }`}
                      >
                        <MathFormula tex={texFrac(math.srcRHS)} />
                      </button>
                    </>
                  ) : stage === 'rearrange_div' ? (
                    <>
                      <button
                        type="button"
                        draggable
                        onDragStart={onDragStartToken('div_iso')}
                        onClick={() => advanceSubFrom('rearrange_div')}
                        className="px-3 py-1 rounded-xl bg-amber-400 text-slate-950 border-2 border-white cursor-grab"
                      >
                        <MathFormula tex={texFrac(math.srcIsoCoeff)} />
                      </button>
                      <span className="text-amber-300">
                        <MathFormula tex={iv} />
                      </span>
                      <span className="text-slate-400">
                        <MathFormula tex="=" />
                      </span>
                      <button
                        type="button"
                        onDragOver={allowDrop}
                        onDrop={(e) => {
                          e.preventDefault();
                          advanceSubFrom('rearrange_div');
                        }}
                        onClick={() => advanceSubFrom('rearrange_div')}
                        className="px-3.5 py-1 rounded-xl bg-emerald-500/20 border-2 border-dashed border-emerald-300 text-emerald-200 hover:bg-emerald-500/35 cursor-pointer"
                      >
                        <MathFormula
                          tex={`${texFrac(math.srcRHS)} ${texVarFrac(math.movedOtherCoeff, ov, false)}`}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => advanceSubFrom('rearrange_div')}
                        className="ml-1 px-3 py-1.5 rounded-xl bg-amber-400 text-slate-950 text-xs font-sans font-black cursor-pointer flex items-center gap-1"
                      >
                        <MathFormula tex={`\\div ${texFrac(math.srcIsoCoeff)}`} />
                      </button>
                    </>
                  ) : stage === 'back_sub' ? (
                    <>
                      <span className="px-2.5 py-1 rounded-xl bg-amber-500/20 border border-amber-400/50 text-amber-300">
                        <MathFormula tex={iv} />
                      </span>
                      <span className="text-slate-400">
                        <MathFormula tex="=" />
                      </span>
                      {math.isFlippedExpr ? (
                        <>
                          <span className="text-slate-100">
                            <MathFormula
                              tex={`${texFrac(math.k)} ${math.m.n < 0 ? '-' : '+'} ${fIsOne(fAbs(math.m)) ? '' : texFracAbs(math.m)}`}
                            />
                          </span>
                          <button
                            type="button"
                            onDragOver={allowDrop}
                            onDrop={(e) => {
                              e.preventDefault();
                              advanceSubFrom('back_sub');
                            }}
                            onClick={() => advanceSubFrom('back_sub')}
                            className="px-3.5 py-1 rounded-xl bg-cyan-500/25 border-2 border-dashed border-cyan-300 text-cyan-200 hover:bg-cyan-500/40 cursor-pointer"
                          >
                            <MathFormula tex={ov} />
                          </button>
                        </>
                      ) : (
                        <>
                          {!fIsOne(math.m) && (
                            <span className="text-slate-100">
                              <MathFormula tex={texFrac(math.m)} />
                            </span>
                          )}
                          <button
                            type="button"
                            onDragOver={allowDrop}
                            onDrop={(e) => {
                              e.preventDefault();
                              advanceSubFrom('back_sub');
                            }}
                            onClick={() => advanceSubFrom('back_sub')}
                            className="px-3.5 py-1 rounded-xl bg-cyan-500/25 border-2 border-dashed border-cyan-300 text-cyan-200 hover:bg-cyan-500/40 cursor-pointer"
                          >
                            <MathFormula tex={ov} />
                          </button>
                          {!fIsZero(math.k) && (
                            <span className="text-slate-100">
                              <MathFormula tex={texConstFrac(math.k, false)} />
                            </span>
                          )}
                        </>
                      )}
                    </>
                  ) : stage === 'done' ? (
                    <>
                      <span className="px-3 py-1 rounded-xl bg-amber-500/25 border border-amber-400 text-amber-300">
                        <MathFormula tex={`${iv} = ${texFrac(math.isolatedVal)}`} />
                      </span>
                      <span className="text-xs font-sans font-bold text-emerald-300 flex items-center gap-1.5">
                        <span>Check Eq (1):</span>
                        <MathFormula tex={`${math.eqSrcStandardTex} \\;\\checkmark`} />
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="px-2.5 py-1 rounded-xl bg-amber-500/20 border border-amber-400/50 text-amber-300">
                        <MathFormula tex={iv} />
                      </span>
                      <span className="text-slate-400">
                        <MathFormula tex="=" />
                      </span>
                      {stage === 'substitute' ? (
                        <button
                          type="button"
                          draggable
                          onDragStart={onDragStartToken('tray')}
                          onClick={() => setPickedToken(pickedToken === 'tray' ? null : 'tray')}
                          className={`px-3.5 py-1.5 rounded-xl border-2 cursor-grab active:cursor-grabbing transition-all ${
                            pickedToken === 'tray'
                              ? 'bg-amber-400 text-slate-950 border-white scale-105 shadow-lg shadow-amber-500/30'
                              : 'bg-amber-500/25 text-amber-200 border-amber-400 hover:bg-amber-500/40'
                          }`}
                        >
                          <MathFormula tex={`\\left(${math.exprTex}\\right)`} />
                        </button>
                      ) : (
                        <span className="text-slate-400 text-base">
                          <MathFormula tex={`\\left(${math.exprTex}\\right)`} />
                        </span>
                      )}
                    </>
                  )}
                </div>

                {/* EQUATION (2) WORKING ROW */}
                <div className="pt-4 border-t border-white/10 flex flex-wrap items-center gap-2 text-lg sm:text-xl font-black">
                  <span className="text-xs font-sans font-extrabold px-2 py-0.5 rounded-md bg-cyan-500/20 text-cyan-300 mr-1">
                    Eq (2)
                  </span>

                  {(stage === 'rearrange_move' || stage === 'rearrange_div') && (
                    <span className="text-slate-400">
                      <MathFormula tex={math.eqTgtStandardTex} />
                    </span>
                  )}

                  {stage === 'substitute' && (
                    <>
                      <button
                        type="button"
                        onDragOver={allowDrop}
                        onDrop={(e) => {
                          e.preventDefault();
                          triggerWrong(`Drop onto ${iv}, NOT onto ${ov}!`);
                        }}
                        onClick={() => {
                          if (pickedToken === 'tray')
                            triggerWrong(`Drop onto ${iv}, NOT onto ${ov}!`);
                        }}
                        className="px-2.5 py-1 rounded-xl bg-white/[0.04] text-cyan-200 hover:bg-rose-500/15 cursor-pointer"
                      >
                        <MathFormula tex={texVarFrac(math.a, ov, true)} />
                      </button>
                      <span className="text-slate-300">
                        <MathFormula
                          tex={`${math.b.n < 0 ? '-' : '+'} ${fIsOne(fAbs(math.b)) ? '' : texFracAbs(math.b)}`}
                        />
                      </span>
                      <button
                        type="button"
                        onDragOver={allowDrop}
                        onDrop={(e) => {
                          e.preventDefault();
                          advanceSubFrom('substitute');
                        }}
                        onClick={() => advanceSubFrom('substitute')}
                        className={`px-4 py-1.5 rounded-xl border-2 border-dashed cursor-pointer transition-all ${
                          pickedToken === 'tray'
                            ? 'bg-amber-400/35 border-amber-200 text-white scale-110 shadow-lg'
                            : 'bg-amber-500/20 border-amber-400 text-amber-200 hover:bg-amber-500/35'
                        }`}
                      >
                        <MathFormula tex={iv} />
                      </button>
                      <span className="text-slate-400">
                        <MathFormula tex="=" />
                      </span>
                      <span className="text-emerald-300">
                        <MathFormula tex={texFrac(math.c)} />
                      </span>
                    </>
                  )}

                  {(stage === 'expand_term1' || stage === 'expand_term2') && (
                    <>
                      <span className="text-cyan-200">
                        <MathFormula tex={texVarFrac(math.a, ov, true)} />
                      </span>
                      <button
                        type="button"
                        draggable
                        onDragStart={onDragStartToken('mult')}
                        onClick={() => setPickedToken('mult')}
                        className="px-3 py-1 rounded-xl bg-amber-400 text-slate-950 border-2 border-white cursor-grab shadow-md"
                      >
                        <MathFormula
                          tex={math.b.n < 0 ? `-${texFracAbs(math.b)}` : `+ ${texFracAbs(math.b)}`}
                        />
                      </button>
                      <span className="text-slate-400">(</span>
                      {stage === 'expand_term1' ? (
                        <button
                          type="button"
                          onDragOver={allowDrop}
                          onDrop={(e) => {
                            e.preventDefault();
                            advanceSubFrom('expand_term1');
                          }}
                          onClick={() => advanceSubFrom('expand_term1')}
                          className="px-3 py-1 rounded-xl bg-cyan-500/25 border-2 border-dashed border-cyan-300 text-cyan-100 hover:bg-cyan-500/40 cursor-pointer"
                        >
                          <MathFormula tex={math.term1Tex} />
                        </button>
                      ) : (
                        <span className="px-2.5 py-1 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-400/40">
                          <MathFormula tex={math.term1ExpandedTex} />
                        </span>
                      )}
                      {stage === 'expand_term2' ? (
                        <button
                          type="button"
                          onDragOver={allowDrop}
                          onDrop={(e) => {
                            e.preventDefault();
                            advanceSubFrom('expand_term2');
                          }}
                          onClick={() => advanceSubFrom('expand_term2')}
                          className="px-3 py-1 rounded-xl bg-amber-500/25 border-2 border-dashed border-amber-300 text-amber-100 hover:bg-amber-500/40 cursor-pointer"
                        >
                          <MathFormula tex={math.term2Tex} />
                        </button>
                      ) : (
                        <span className="text-slate-400">
                          <MathFormula tex={math.term2Tex} />
                        </span>
                      )}
                      <span className="text-slate-400">)</span>
                      <span className="text-slate-400">
                        <MathFormula tex="=" />
                      </span>
                      <span className="text-emerald-300">
                        <MathFormula tex={texFrac(math.c)} />
                      </span>
                    </>
                  )}

                  {stage === 'combine_like' && (
                    <>
                      <button
                        type="button"
                        draggable
                        onDragStart={onDragStartToken('termA')}
                        onClick={() => advanceSubFrom('combine_like')}
                        className="px-3 py-1 rounded-xl bg-cyan-500/30 border-2 border-cyan-300 text-cyan-100 cursor-grab hover:bg-cyan-400 hover:text-slate-950 transition-all"
                      >
                        <MathFormula tex={texVarFrac(math.a, ov, true)} />
                      </button>
                      <button
                        type="button"
                        onDragOver={allowDrop}
                        onDrop={(e) => {
                          e.preventDefault();
                          advanceSubFrom('combine_like');
                        }}
                        onClick={() => advanceSubFrom('combine_like')}
                        className="px-3 py-1 rounded-xl bg-cyan-500/25 border-2 border-dashed border-cyan-300 text-cyan-100 hover:bg-cyan-500/40 cursor-pointer"
                      >
                        <MathFormula tex={texVarFrac(math.expandedOther, ov, false)} />
                      </button>
                      {!fIsZero(math.expandedConst) && (
                        <button
                          type="button"
                          onDragOver={allowDrop}
                          onDrop={(e) => {
                            e.preventDefault();
                            triggerWrong(`Only combine ${ov}-terms with ${ov}-terms!`);
                          }}
                          onClick={() => triggerWrong(`Only combine ${ov}-terms with ${ov}-terms!`)}
                          className="px-2 py-1 rounded-xl text-slate-300 hover:bg-rose-500/15 cursor-pointer"
                        >
                          <MathFormula tex={texConstFrac(math.expandedConst, false)} />
                        </button>
                      )}
                      <span className="text-slate-400">
                        <MathFormula tex="=" />
                      </span>
                      <span className="text-emerald-300">
                        <MathFormula tex={texFrac(math.c)} />
                      </span>
                    </>
                  )}

                  {stage === 'move_const' && (
                    <>
                      <span className="px-2.5 py-1 rounded-xl bg-cyan-500/20 text-cyan-200 border border-cyan-400/30">
                        <MathFormula tex={texVarFrac(math.combinedCoeff, ov, true)} />
                      </span>
                      <button
                        type="button"
                        draggable
                        onDragStart={onDragStartToken('const')}
                        onClick={() => setPickedToken('const')}
                        className={`px-3 py-1 rounded-xl border-2 cursor-grab transition-all ${
                          pickedToken === 'const'
                            ? 'bg-amber-400 text-slate-950 border-white scale-105'
                            : 'bg-amber-500/25 border-amber-400 text-amber-200 hover:bg-amber-500/40'
                        }`}
                      >
                        <MathFormula tex={texConstFrac(math.expandedConst, false)} />
                      </button>
                      <span className="text-slate-400">
                        <MathFormula tex="=" />
                      </span>
                      <button
                        type="button"
                        onDragOver={allowDrop}
                        onDrop={(e) => {
                          e.preventDefault();
                          advanceSubFrom('move_const');
                        }}
                        onClick={() => advanceSubFrom('move_const')}
                        className="px-3.5 py-1 rounded-xl bg-emerald-500/25 border-2 border-dashed border-emerald-300 text-emerald-200 hover:bg-emerald-500/40 cursor-pointer"
                      >
                        <MathFormula tex={texFrac(math.c)} />
                      </button>
                    </>
                  )}

                  {stage === 'divide_coeff' && (
                    <>
                      <button
                        type="button"
                        draggable
                        onDragStart={onDragStartToken('div')}
                        onClick={() => advanceSubFrom('divide_coeff')}
                        className="px-3 py-1 rounded-xl bg-amber-400 text-slate-950 border-2 border-white cursor-grab"
                      >
                        <MathFormula tex={texFrac(math.combinedCoeff)} />
                      </button>
                      <span className="text-cyan-200">
                        <MathFormula tex={ov} />
                      </span>
                      <span className="text-slate-400">
                        <MathFormula tex="=" />
                      </span>
                      <button
                        type="button"
                        onDragOver={allowDrop}
                        onDrop={(e) => {
                          e.preventDefault();
                          advanceSubFrom('divide_coeff');
                        }}
                        onClick={() => advanceSubFrom('divide_coeff')}
                        className="px-3.5 py-1 rounded-xl bg-emerald-500/25 border-2 border-dashed border-emerald-300 text-emerald-200 hover:bg-emerald-500/40 cursor-pointer"
                      >
                        <MathFormula tex={texFrac(math.rhsAfterConst)} />
                      </button>
                      <button
                        type="button"
                        onClick={() => advanceSubFrom('divide_coeff')}
                        className="ml-2 px-3 py-1.5 rounded-xl bg-cyan-500 text-slate-950 text-xs font-sans font-black cursor-pointer flex items-center gap-1"
                      >
                        <MathFormula tex={`\\div ${texFrac(math.combinedCoeff)}`} />
                      </button>
                    </>
                  )}

                  {stage === 'back_sub' && (
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        draggable
                        onDragStart={onDragStartToken('solvedVal')}
                        onClick={() => advanceSubFrom('back_sub')}
                        className="px-4 py-1.5 rounded-xl bg-emerald-400 text-slate-950 border-2 border-white cursor-grab shadow-lg shadow-emerald-500/30 hover:scale-105 transition-transform"
                      >
                        <MathFormula tex={`${ov} = ${texFrac(math.otherVal)}`} />
                      </button>
                      <span className="text-xs font-sans font-bold text-slate-300">
                        ↑ Drag or tap into Eq (1) above!
                      </span>
                    </div>
                  )}

                  {stage === 'done' && (
                    <div className="w-full flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2.5 text-emerald-300">
                        <CheckCircle2 className="w-6 h-6 shrink-0" />
                        <MathFormula
                          tex={`x = ${texFrac(math.xSol)}, \\quad y = ${texFrac(math.ySol)}`}
                        />
                        <span className="text-xs font-sans font-semibold text-slate-400 flex items-center gap-1">
                          <span>Check Eq (2):</span>
                          <MathFormula tex={`${math.eqTgtStandardTex} \\;\\checkmark`} />
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const order: Exclude<SubPresetKey, 'custom'>[] = [
                            'l1',
                            'l2',
                            'l3',
                            'l4',
                            'l5',
                          ];
                          const idx =
                            subPresetKey === 'custom'
                              ? 0
                              : (order.indexOf(subPresetKey) + 1) % order.length;
                          const next = order[idx];
                          setSubPresetKey(next);
                          resetSubProblem(next);
                        }}
                        className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 text-xs font-sans font-black flex items-center gap-1.5 cursor-pointer shadow-md"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Next Level</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* RIGHT: MATHJAX TYPESET NOTEBOOK DERIVATION TRAIL (4 COLS — ZERO SCROLLBARS) */}
            <div className="lg:col-span-4 rounded-2xl bg-[#070b15] border border-white/10 p-3.5 space-y-2">
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <span className="text-xs font-bold text-cyan-300">
                  Substitution Notebook Steps
                </span>
                <span className="text-xs font-semibold text-slate-400 tabular-nums">
                  {historyTexLines.length} lines
                </span>
              </div>
              <div className="space-y-1.5 text-xs sm:text-sm">
                {historyTexLines.map((item, i) => {
                  const isLatest = i === historyTexLines.length - 1;
                  return (
                    <div
                      key={i}
                      className={`px-2.5 py-1.5 rounded-lg flex flex-wrap items-center justify-between gap-2 ${
                        isLatest
                          ? 'bg-cyan-500/15 border border-cyan-400/40 text-white font-black'
                          : 'text-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-[11px] font-sans font-bold text-slate-500 w-4 shrink-0 tabular-nums">
                          {i + 1}.
                        </span>
                        <MathFormula tex={item.tex} />
                      </div>
                      <span className="text-[10px] font-sans font-bold text-cyan-300 shrink-0">
                        {item.tag}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ===================================================================== */}
      {/* CUSTOM STANDARD-FORM EQUATION MODAL WITH LIVE MATHJAX PREVIEW         */}
      {/* ===================================================================== */}
      {customModalOpen && (
        <div className="fixed inset-0 z-[60] bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl bg-[#0e1629] border border-cyan-400/40 p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-emerald-300">
                  Standard Form · Both Equations as ax + by = c
                </div>
                <h3 className="text-base font-black text-white">
                  Enter Your Two Simultaneous Equations
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCustomModalOpen(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              {/* Equation (1): a1*x + b1*y = c1 */}
              <div className="flex flex-wrap items-center gap-2 bg-[#070b15] p-3.5 rounded-xl border border-amber-400/30">
                <span className="text-xs font-extrabold text-amber-300 w-12">Eq (1)</span>
                <input
                  type="number"
                  value={cA1}
                  onChange={(e) => setCA1(Number(e.target.value) || 0)}
                  className="w-16 px-2 py-1.5 rounded-lg bg-slate-900 border border-cyan-400/40 text-cyan-200 text-center font-bold font-mono"
                />
                <MathFormula tex="x +" className="text-cyan-300 font-bold" />
                <input
                  type="number"
                  value={cB1}
                  onChange={(e) => setCB1(Number(e.target.value) || 0)}
                  className="w-16 px-2 py-1.5 rounded-lg bg-slate-900 border border-amber-400/40 text-amber-200 text-center font-bold font-mono"
                />
                <MathFormula tex="y =" className="text-amber-300 font-bold" />
                <input
                  type="number"
                  value={cC1}
                  onChange={(e) => setCC1(Number(e.target.value) || 0)}
                  className="w-16 px-2 py-1.5 rounded-lg bg-slate-900 border border-emerald-400/40 text-emerald-200 text-center font-bold font-mono"
                />
              </div>

              {/* Equation (2): a2*x + b2*y = c2 */}
              <div className="flex flex-wrap items-center gap-2 bg-[#070b15] p-3.5 rounded-xl border border-cyan-400/30">
                <span className="text-xs font-extrabold text-cyan-300 w-12">Eq (2)</span>
                <input
                  type="number"
                  value={cA2}
                  onChange={(e) => setCA2(Number(e.target.value) || 0)}
                  className="w-16 px-2 py-1.5 rounded-lg bg-slate-900 border border-cyan-400/40 text-cyan-200 text-center font-bold font-mono"
                />
                <MathFormula tex="x +" className="text-cyan-300 font-bold" />
                <input
                  type="number"
                  value={cB2}
                  onChange={(e) => setCB2(Number(e.target.value) || 0)}
                  className="w-16 px-2 py-1.5 rounded-lg bg-slate-900 border border-amber-400/40 text-amber-200 text-center font-bold font-mono"
                />
                <MathFormula tex="y =" className="text-amber-300 font-bold" />
                <input
                  type="number"
                  value={cC2}
                  onChange={(e) => setCC2(Number(e.target.value) || 0)}
                  className="w-16 px-2 py-1.5 rounded-lg bg-slate-900 border border-emerald-400/40 text-emerald-200 text-center font-bold font-mono"
                />
              </div>
            </div>

            {/* Live MathJax System Preview */}
            <div className="rounded-xl bg-[#070b15] border border-white/10 px-4 py-3 flex items-center justify-between">
              <span className="text-xs font-bold text-cyan-300">MathJax Preview:</span>
              <div className="text-sm text-white font-bold">
                <MathFormula
                  tex={`\\begin{cases} ${customEq1PreviewTex} \\\\ ${customEq2PreviewTex} \\end{cases}`}
                />
              </div>
            </div>

            {/* Choose Subject Variable (shown for Substitution) */}
            {method === 'substitution' && (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="text-slate-400 font-bold">Make subject:</span>
                {(
                  [
                    { id: 'auto', label: 'Smart Pick (Easiest)' },
                    { id: 'y_eq1', label: 'Isolate y from Eq (1)' },
                    { id: 'x_eq1', label: 'Isolate x from Eq (1)' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setCustomIsolateChoice(opt.id)}
                    className={`px-2.5 py-1 rounded-lg font-bold border cursor-pointer transition-colors ${
                      customIsolateChoice === opt.id
                        ? 'bg-cyan-500/25 border-cyan-400 text-cyan-200'
                        : 'bg-white/[0.05] border-white/10 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}

            {!customValid ? (
              <div className="p-2.5 rounded-xl bg-rose-500/20 border border-rose-400 text-xs font-bold text-rose-200">
                These two lines are parallel or identical (no single intersection). Change one coefficient.
              </div>
            ) : (
              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] font-mono text-slate-400">
                  Tip: Use negatives like −2 for subtraction.
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCustomModalOpen(false)}
                    className="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-bold text-slate-300 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={applyCustomEquations}
                    className="px-4 py-1.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-xs font-black cursor-pointer shadow-md"
                  >
                    Start Step-by-Step Solve
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SimultaneousSubstitution3DSimulation;
