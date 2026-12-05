// ============================================================================
// EXACT RATIONAL ARITHMETIC, PRESETS & MATHJAX FORMATTERS
// Shared by both Substitution and Elimination interactive 3D simulations
// ============================================================================

export type SolveMethod = 'substitution' | 'elimination';
export type SubPresetKey = 'l1' | 'l2' | 'l3' | 'l4' | 'l5' | 'custom';
export type ElimPresetKey = 'e1' | 'e2' | 'e3' | 'e4' | 'e5' | 'custom';

export interface Frac {
  n: number;
  d: number;
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function makeFrac(n: number, d = 1): Frac {
  if (d === 0) return { n: 0, d: 1 };
  let num = n;
  let den = d;
  if (!Number.isInteger(num) || !Number.isInteger(den)) {
    num = Math.round(num * 100);
    den = Math.round(den * 100);
  }
  if (den < 0) {
    num = -num;
    den = -den;
  }
  if (num === 0) return { n: 0, d: 1 };
  const g = gcd(num, den);
  return { n: num / g, d: den / g };
}

export function fAdd(a: Frac, b: Frac): Frac {
  return makeFrac(a.n * b.d + b.n * a.d, a.d * b.d);
}

export function fSub(a: Frac, b: Frac): Frac {
  return makeFrac(a.n * b.d - b.n * a.d, a.d * b.d);
}

export function fMul(a: Frac, b: Frac): Frac {
  return makeFrac(a.n * b.n, a.d * b.d);
}

export function fDiv(a: Frac, b: Frac): Frac {
  return makeFrac(a.n * b.d, a.d * b.n);
}

export function fNeg(a: Frac): Frac {
  return makeFrac(-a.n, a.d);
}

export function fAbs(a: Frac): Frac {
  return makeFrac(Math.abs(a.n), a.d);
}

export function fIsZero(a: Frac): boolean {
  return a.n === 0;
}

export function fIsOne(a: Frac): boolean {
  return a.n === 1 && a.d === 1;
}

export function fVal(a: Frac): number {
  return a.n / a.d;
}

// Plain-text formatters (for 3D Canvas Sprite Labels)
export function fmtFrac(f: Frac): string {
  if (f.d === 1) return f.n < 0 ? `−${Math.abs(f.n)}` : `${f.n}`;
  return f.n < 0 ? `−${Math.abs(f.n)}/${f.d}` : `${f.n}/${f.d}`;
}

export function fmtFracAbs(f: Frac): string {
  const af = fAbs(f);
  return af.d === 1 ? `${af.n}` : `${af.n}/${af.d}`;
}

export function fmtVarFrac(coeff: Frac, v: string, isFirst: boolean): string {
  if (fIsZero(coeff)) return '';
  const abs = fAbs(coeff);
  const absStr = fIsOne(abs) ? v : abs.d === 1 ? `${abs.n}${v}` : `(${abs.n}/${abs.d})${v}`;
  if (isFirst) return coeff.n < 0 ? `−${absStr}` : absStr;
  return coeff.n < 0 ? `− ${absStr}` : `+ ${absStr}`;
}

export function fmtConstFrac(val: Frac, isFirst: boolean): string {
  if (fIsZero(val)) return isFirst ? '0' : '';
  const absStr = fmtFracAbs(val);
  if (isFirst) return val.n < 0 ? `−${absStr}` : absStr;
  return val.n < 0 ? `− ${absStr}` : `+ ${absStr}`;
}

export function fmtExprFrac(m: Frac, k: Frac, otherVar: string): string {
  if (m.n < 0 && k.n > 0) {
    return `${fmtFrac(k)} ${fmtVarFrac(m, otherVar, false)}`;
  }
  const t1 = fmtVarFrac(m, otherVar, true);
  const t2 = fmtConstFrac(k, !t1);
  return `${t1}${t1 && t2 ? ' ' : ''}${t2}`;
}

// MathJax LaTeX formatters
export function texFrac(f: Frac): string {
  if (f.d === 1) return `${f.n}`;
  return f.n < 0 ? `-\\frac{${Math.abs(f.n)}}{${f.d}}` : `\\frac{${f.n}}{${f.d}}`;
}

export function texFracAbs(f: Frac): string {
  const af = fAbs(f);
  return af.d === 1 ? `${af.n}` : `\\frac{${af.n}}{${af.d}}`;
}

export function texVarFrac(coeff: Frac, v: string, isFirst: boolean): string {
  if (fIsZero(coeff)) return '';
  const abs = fAbs(coeff);
  const absStr = fIsOne(abs) ? v : `${texFracAbs(abs)}${v}`;
  if (isFirst) return coeff.n < 0 ? `-${absStr}` : absStr;
  return coeff.n < 0 ? `- ${absStr}` : `+ ${absStr}`;
}

export function texConstFrac(val: Frac, isFirst: boolean): string {
  if (fIsZero(val)) return isFirst ? '0' : '';
  const absStr = texFracAbs(val);
  if (isFirst) return val.n < 0 ? `-${absStr}` : absStr;
  return val.n < 0 ? `- ${absStr}` : `+ ${absStr}`;
}

export function texExprFrac(m: Frac, k: Frac, otherVar: string): string {
  if (m.n < 0 && k.n > 0) {
    return `${texFrac(k)} ${texVarFrac(m, otherVar, false)}`;
  }
  const t1 = texVarFrac(m, otherVar, true);
  const t2 = texConstFrac(k, !t1);
  return `${t1}${t1 && t2 ? ' ' : ''}${t2}`;
}

export function texLinearEq(a: Frac, b: Frac, c: Frac): string {
  const xPart = texVarFrac(a, 'x', true);
  const yPart = texVarFrac(b, 'y', !xPart);
  const lhs = `${xPart}${xPart && yPart ? ' ' : ''}${yPart}` || '0';
  return `${lhs} = ${texFrac(c)}`;
}

export function fmtLinearEq(a: Frac, b: Frac, c: Frac): string {
  const xPart = fmtVarFrac(a, 'x', true);
  const yPart = fmtVarFrac(b, 'y', !xPart);
  const lhs = `${xPart}${xPart && yPart ? ' ' : ''}${yPart}` || '0';
  return `${lhs} = ${fmtFrac(c)}`;
}

export interface SystemSpec {
  key: string;
  label: string;
  a1: number;
  b1: number;
  c1: number;
  a2: number;
  b2: number;
  c2: number;
  isolateFromEq: 0 | 1;
  isolatedVar: 'y' | 'x';
  startInStandardForm: boolean;
  preferredElimVar?: 'x' | 'y';
}

export const SUB_PRESETS: Record<Exclude<SubPresetKey, 'custom'>, SystemSpec> = {
  l1: {
    key: 'l1',
    label: 'L1 · Easy',
    a1: -1,
    b1: 1,
    c1: 2,
    a2: 2,
    b2: 1,
    c2: 11,
    isolateFromEq: 0,
    isolatedVar: 'y',
    startInStandardForm: false,
    preferredElimVar: 'y',
  },
  l2: {
    key: 'l2',
    label: 'L2 · Brackets',
    a1: -2,
    b1: 1,
    c1: 1,
    a2: 3,
    b2: 2,
    c2: 16,
    isolateFromEq: 0,
    isolatedVar: 'y',
    startInStandardForm: false,
    preferredElimVar: 'y',
  },
  l3: {
    key: 'l3',
    label: 'L3 · Minus Sign',
    a1: -2,
    b1: 1,
    c1: -1,
    a2: 5,
    b2: -2,
    c2: 5,
    isolateFromEq: 0,
    isolatedVar: 'y',
    startInStandardForm: false,
    preferredElimVar: 'y',
  },
  l4: {
    key: 'l4',
    label: 'L4 · ax + by = c',
    a1: 1,
    b1: 1,
    c1: 7,
    a2: 3,
    b2: 2,
    c2: 18,
    isolateFromEq: 0,
    isolatedVar: 'y',
    startInStandardForm: true,
    preferredElimVar: 'y',
  },
  l5: {
    key: 'l5',
    label: 'L5 · Swap x',
    a1: 1,
    b1: -2,
    c1: 1,
    a2: 3,
    b2: 1,
    c2: 17,
    isolateFromEq: 0,
    isolatedVar: 'x',
    startInStandardForm: false,
    preferredElimVar: 'x',
  },
};

export const ELIM_PRESETS: Record<Exclude<ElimPresetKey, 'custom'>, SystemSpec> = {
  e1: {
    key: 'e1',
    label: 'E1 · Direct Add',
    a1: 1,
    b1: 1,
    c1: 7,
    a2: 2,
    b2: -1,
    c2: 5,
    isolateFromEq: 0,
    isolatedVar: 'y',
    startInStandardForm: true,
    preferredElimVar: 'y',
  },
  e2: {
    key: 'e2',
    label: 'E2 · Direct Subtract',
    a1: 3,
    b1: 2,
    c1: 16,
    a2: 1,
    b2: 2,
    c2: 8,
    isolateFromEq: 0,
    isolatedVar: 'y',
    startInStandardForm: true,
    preferredElimVar: 'y',
  },
  e3: {
    key: 'e3',
    label: 'E3 · Scale 1 Eq',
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
  },
  e4: {
    key: 'e4',
    label: 'E4 · Scale Both',
    a1: 2,
    b1: 3,
    c1: 13,
    a2: 3,
    b2: 2,
    c2: 12,
    isolateFromEq: 0,
    isolatedVar: 'y',
    startInStandardForm: true,
    preferredElimVar: 'y',
  },
  e5: {
    key: 'e5',
    label: 'E5 · Eliminate x',
    a1: 2,
    b1: 5,
    c1: 19,
    a2: 4,
    b2: -3,
    c2: 12,
    isolateFromEq: 0,
    isolatedVar: 'x',
    startInStandardForm: true,
    preferredElimVar: 'x',
  },
};

export function pickSmartIsolation(
  a1: number,
  b1: number,
  a2: number,
  b2: number
): { isolateFromEq: 0 | 1; isolatedVar: 'y' | 'x' } {
  if (Math.abs(b1) === 1) return { isolateFromEq: 0, isolatedVar: 'y' };
  if (Math.abs(a1) === 1) return { isolateFromEq: 0, isolatedVar: 'x' };
  if (Math.abs(b2) === 1) return { isolateFromEq: 1, isolatedVar: 'y' };
  if (Math.abs(a2) === 1) return { isolateFromEq: 1, isolatedVar: 'x' };
  if (b1 !== 0) return { isolateFromEq: 0, isolatedVar: 'y' };
  if (a1 !== 0) return { isolateFromEq: 0, isolatedVar: 'x' };
  if (b2 !== 0) return { isolateFromEq: 1, isolatedVar: 'y' };
  return { isolateFromEq: 1, isolatedVar: 'x' };
}

export function pickSmartElimVar(a1: number, b1: number, a2: number, b2: number): 'x' | 'y' {
  const canElimY = b1 !== 0 && b2 !== 0;
  const canElimX = a1 !== 0 && a2 !== 0;
  if (canElimY && !canElimX) return 'y';
  if (canElimX && !canElimY) return 'x';
  if (!canElimY && !canElimX) return 'y';

  const absB1 = Math.abs(Math.round(b1 * 100));
  const absB2 = Math.abs(Math.round(b2 * 100));
  const lcmY = (absB1 * absB2) / gcd(absB1, absB2);
  const costY = (lcmY / absB1 > 1 ? 1 : 0) + (lcmY / absB2 > 1 ? 1 : 0);

  const absA1 = Math.abs(Math.round(a1 * 100));
  const absA2 = Math.abs(Math.round(a2 * 100));
  const lcmX = (absA1 * absA2) / gcd(absA1, absA2);
  const costX = (lcmX / absA1 > 1 ? 1 : 0) + (lcmX / absA2 > 1 ? 1 : 0);

  if (costY !== costX) return costY < costX ? 'y' : 'x';
  // Prefer opposite signs (direct addition) on a tie
  const oppY = (b1 > 0 && b2 < 0) || (b1 < 0 && b2 > 0);
  const oppX = (a1 > 0 && a2 < 0) || (a1 < 0 && a2 > 0);
  if (oppY !== oppX) return oppY ? 'y' : 'x';
  return 'y';
}

export type ElimStageId =
  | 'elim_scale_eq1'
  | 'elim_scale_eq2'
  | 'elim_add_or_sub'
  | 'elim_divide'
  | 'elim_back_sub'
  | 'elim_move_const'
  | 'elim_divide_second'
  | 'elim_done';

export interface EliminationMath {
  elimVar: 'x' | 'y';
  keepVar: 'x' | 'y';
  a1: Frac;
  b1: Frac;
  c1: Frac;
  a2: Frac;
  b2: Frac;
  c2: Frac;
  k1: Frac;
  k2: Frac;
  sA1: Frac;
  sB1: Frac;
  sC1: Frac;
  sA2: Frac;
  sB2: Frac;
  sC2: Frac;
  matchedP1: Frac;
  matchedP2: Frac;
  correctOp: 'add' | 'sub';
  remCoeff: Frac;
  remRHS: Frac;
  keepVal: Frac;
  backEqIdx: 0 | 1;
  backKeepCoeff: Frac;
  backElimCoeff: Frac;
  backRHS: Frac;
  backKnownProduct: Frac;
  backAfterMove: Frac;
  elimVal: Frac;
  xSol: Frac;
  ySol: Frac;
  eq1OrigTex: string;
  eq2OrigTex: string;
  eq1ScaledTex: string;
  eq2ScaledTex: string;
  eq1OrigText: string;
  eq2OrigText: string;
  eq1ScaledText: string;
  eq2ScaledText: string;
  scale1Choices: Frac[];
  scale2Choices: Frac[];
}

function buildMultiplierChoices(correct: Frac): Frac[] {
  const list: Frac[] = [correct];
  const baseN = correct.d === 1 ? correct.n : Math.max(2, Math.round(fVal(correct)));
  const candidates = [baseN + 1, Math.max(2, baseN - 1), baseN + 2, 2, 3, 4, 5];
  for (const c of candidates) {
    if (list.length >= 3) break;
    const cf = makeFrac(c);
    if (!list.some((item) => item.n === cf.n && item.d === cf.d)) {
      list.push(cf);
    }
  }
  return list.sort((u, v) => fVal(u) - fVal(v));
}

export function computeEliminationMath(spec: SystemSpec, elimVar: 'x' | 'y'): EliminationMath {
  const keepVar: 'x' | 'y' = elimVar === 'y' ? 'x' : 'y';
  const a1 = makeFrac(spec.a1);
  const b1 = makeFrac(spec.b1);
  const c1 = makeFrac(spec.c1);
  const a2 = makeFrac(spec.a2);
  const b2 = makeFrac(spec.b2);
  const c2 = makeFrac(spec.c2);

  const p1 = elimVar === 'y' ? b1 : a1;
  const p2 = elimVar === 'y' ? b2 : a2;

  let k1 = makeFrac(1);
  let k2 = makeFrac(1);

  if (!fIsZero(p1) && !fIsZero(p2)) {
    const abs1 = fAbs(p1);
    const abs2 = fAbs(p2);
    const targetMag = makeFrac(
      (abs1.n * abs2.n) / gcd(abs1.n, abs2.n),
      gcd(abs1.d, abs2.d)
    );
    k1 = fDiv(targetMag, abs1);
    k2 = fDiv(targetMag, abs2);
  }

  const sA1 = fMul(k1, a1);
  const sB1 = fMul(k1, b1);
  const sC1 = fMul(k1, c1);

  const sA2 = fMul(k2, a2);
  const sB2 = fMul(k2, b2);
  const sC2 = fMul(k2, c2);

  const matchedP1 = elimVar === 'y' ? sB1 : sA1;
  const matchedP2 = elimVar === 'y' ? sB2 : sA2;

  const correctOp: 'add' | 'sub' = fIsZero(fAdd(matchedP1, matchedP2)) ? 'add' : 'sub';

  const sK1 = keepVar === 'x' ? sA1 : sB1;
  const sK2 = keepVar === 'x' ? sA2 : sB2;

  let remCoeff: Frac;
  let remRHS: Frac;
  if (fIsZero(p1)) {
    remCoeff = sK1;
    remRHS = sC1;
  } else if (fIsZero(p2)) {
    remCoeff = sK2;
    remRHS = sC2;
  } else {
    remCoeff = correctOp === 'add' ? fAdd(sK1, sK2) : fSub(sK1, sK2);
    remRHS = correctOp === 'add' ? fAdd(sC1, sC2) : fSub(sC1, sC2);
  }
  const keepVal = !fIsZero(remCoeff) ? fDiv(remRHS, remCoeff) : makeFrac(0);

  // Pick back-substitution equation with non-zero coefficient for elimVar (prefer Eq (1))
  const backEqIdx: 0 | 1 = !fIsZero(p1) ? 0 : 1;
  const backA = backEqIdx === 0 ? a1 : a2;
  const backB = backEqIdx === 0 ? b1 : b2;
  const backRHS = backEqIdx === 0 ? c1 : c2;

  const backKeepCoeff = keepVar === 'x' ? backA : backB;
  const backElimCoeff = elimVar === 'y' ? backB : backA;
  const backKnownProduct = fMul(backKeepCoeff, keepVal);
  const backAfterMove = fSub(backRHS, backKnownProduct);
  const elimVal = !fIsZero(backElimCoeff) ? fDiv(backAfterMove, backElimCoeff) : makeFrac(0);

  const xSol = keepVar === 'x' ? keepVal : elimVal;
  const ySol = keepVar === 'y' ? keepVal : elimVal;

  return {
    elimVar,
    keepVar,
    a1,
    b1,
    c1,
    a2,
    b2,
    c2,
    k1,
    k2,
    sA1,
    sB1,
    sC1,
    sA2,
    sB2,
    sC2,
    matchedP1,
    matchedP2,
    correctOp,
    remCoeff,
    remRHS,
    keepVal,
    backEqIdx,
    backKeepCoeff,
    backElimCoeff,
    backRHS,
    backKnownProduct,
    backAfterMove,
    elimVal,
    xSol,
    ySol,
    eq1OrigTex: texLinearEq(a1, b1, c1),
    eq2OrigTex: texLinearEq(a2, b2, c2),
    eq1ScaledTex: texLinearEq(sA1, sB1, sC1),
    eq2ScaledTex: texLinearEq(sA2, sB2, sC2),
    eq1OrigText: fmtLinearEq(a1, b1, c1),
    eq2OrigText: fmtLinearEq(a2, b2, c2),
    eq1ScaledText: fmtLinearEq(sA1, sB1, sC1),
    eq2ScaledText: fmtLinearEq(sA2, sB2, sC2),
    scale1Choices: buildMultiplierChoices(k1),
    scale2Choices: buildMultiplierChoices(k2),
  };
}

export function getInitialElimStage(em: EliminationMath): ElimStageId {
  // Edge case: if one equation already lacks elimVar (p1 === 0 or p2 === 0)
  const p1 = em.elimVar === 'y' ? em.b1 : em.a1;
  const p2 = em.elimVar === 'y' ? em.b2 : em.a2;
  if (fIsZero(p1) || fIsZero(p2)) {
    return fIsOne(em.remCoeff) ? 'elim_back_sub' : 'elim_divide';
  }
  if (!fIsOne(em.k1)) return 'elim_scale_eq1';
  if (!fIsOne(em.k2)) return 'elim_scale_eq2';
  return 'elim_add_or_sub';
}
