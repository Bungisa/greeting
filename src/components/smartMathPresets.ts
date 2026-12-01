import type { AngleUnit, MathExpressionItem } from './smartMathEngine';
import { CURVE_PALETTE } from './smartMathEngine';

export interface SmartMathPreset {
  id: string;
  label: string;
  category: string;
  description: string;
  expressions: Array<{ raw: string; color?: string }>;
  params?: Record<string, number>;
  viewCenter?: { x: number; y: number };
  pxPerUnit?: number;
  angleUnit?: AngleUnit;
  enableCalculus?: boolean;
  enableUnitCircle?: boolean;
  inequalityMode?: 'relation' | 'lp';
  lpUnwantedMode?: boolean;
  lpObj?: { p: number; q: number; goal: 'max' | 'min' };
}

export const SMART_MATH_PRESETS: SmartMathPreset[] = [
  {
    id: 'quadratic-explorer',
    label: 'Quadratic & Auto-Sliders',
    category: 'Algebra',
    description: 'Sculpt y = ax² + bx + c with auto-detected vertex, roots, and discriminant.',
    expressions: [
      { raw: 'y = a*x^2 + b*x + c', color: CURVE_PALETTE[0] },
    ],
    params: { a: 1, b: -2, c: -3 },
    viewCenter: { x: 1, y: -1 },
    pxPerUnit: 46,
    angleUnit: 'rad',
  },
  {
    id: 'relations-linear',
    label: 'Relations: Linear Wanted Region',
    category: 'Relations',
    description: 'Shades the wanted region satisfying all relations (solid ≤/≥, dashed </>) — strictly separate from Linear Programming.',
    expressions: [
      { raw: 'y >= 2x - 2', color: CURVE_PALETTE[0] },
      { raw: 'y < -0.5x + 3', color: CURVE_PALETTE[2] },
    ],
    viewCenter: { x: 1, y: 1.5 },
    pxPerUnit: 48,
    angleUnit: 'rad',
    inequalityMode: 'relation',
  },
  {
    id: 'relations-nonlinear',
    label: 'Relations: Parabola & Line Region',
    category: 'Relations',
    description: 'Shades the wanted region between a curve and a line directly inside the solution set.',
    expressions: [
      { raw: 'y >= x^2 - 3', color: CURVE_PALETTE[0] },
      { raw: 'y <= x + 1', color: CURVE_PALETTE[1] },
    ],
    viewCenter: { x: 0.5, y: 0 },
    pxPerUnit: 48,
    angleUnit: 'rad',
    inequalityMode: 'relation',
  },
  {
    id: 'simultaneous',
    label: 'Simultaneous Intersections',
    category: 'Algebra',
    description: 'Solve systems visually — intersections highlight automatically.',
    expressions: [
      { raw: 'y = x^2 - 2x - 2', color: CURVE_PALETTE[0] },
      { raw: 'y = x + 2', color: CURVE_PALETTE[1] },
    ],
    viewCenter: { x: 1, y: 1.5 },
    pxPerUnit: 44,
    angleUnit: 'rad',
  },
  {
    id: 'trig-unit-circle',
    label: 'Trigonometry & Unit Circle',
    category: 'Trigonometry',
    description: 'Explore sine & cosine waves linked live to the rotating unit circle.',
    expressions: [
      { raw: 'y = a*sin(b*x)', color: CURVE_PALETTE[0] },
      { raw: 'y = a*cos(b*x)', color: CURVE_PALETTE[3] },
    ],
    params: { a: 2, b: 1 },
    viewCenter: { x: 2.2, y: 0 },
    pxPerUnit: 56,
    angleUnit: 'rad',
    enableUnitCircle: true,
  },
  {
    id: 'linear-programming',
    label: 'Linear Programming (Feasible Region)',
    category: 'Optimization',
    description: 'Unwanted regions shaded (NECTA style) with automatic corner points & Z optimizer.',
    expressions: [
      { raw: '2x + y <= 8', color: CURVE_PALETTE[0] },
      { raw: 'x + 2y <= 8', color: CURVE_PALETTE[1] },
      { raw: 'x >= 0', color: CURVE_PALETTE[2] },
      { raw: 'y >= 0', color: CURVE_PALETTE[3] },
    ],
    viewCenter: { x: 3.5, y: 3.5 },
    pxPerUnit: 48,
    angleUnit: 'rad',
    inequalityMode: 'lp',
    lpUnwantedMode: true,
    lpObj: { p: 3, q: 2, goal: 'max' },
  },
  {
    id: 'calculus-tangent-area',
    label: 'Calculus: Tangent & Integral ∫',
    category: 'Calculus',
    description: 'Drag the tangent handle & shaded integral bounds directly on the graph.',
    expressions: [
      { raw: 'y = 0.5x^3 - 2x', color: CURVE_PALETTE[0] },
    ],
    viewCenter: { x: 0.5, y: 0 },
    pxPerUnit: 52,
    angleUnit: 'rad',
    enableCalculus: true,
  },
  {
    id: 'rational-asymptotes',
    label: 'Rational & Asymptotes',
    category: 'Functions',
    description: 'Auto-detected vertical & horizontal asymptotes with clean branch splitting.',
    expressions: [
      { raw: 'y = (2x + 1)/(x - 2)', color: CURVE_PALETTE[0] },
    ],
    viewCenter: { x: 2, y: 2 },
    pxPerUnit: 42,
    angleUnit: 'rad',
  },
  {
    id: 'circle-conics',
    label: 'Circle & Conic Sections',
    category: 'Conics',
    description: 'Plot implicit circles, ellipses & hyperbolas natively alongside lines.',
    expressions: [
      { raw: 'x^2 + y^2 = r^2', color: CURVE_PALETTE[0] },
      { raw: 'y = m*x + 2', color: CURVE_PALETTE[1] },
    ],
    params: { r: 3, m: 0.5 },
    viewCenter: { x: 0, y: 0 },
    pxPerUnit: 48,
    angleUnit: 'rad',
  },
  {
    id: 'polar-rose',
    label: 'Polar Curves (r, θ)',
    category: 'Polar',
    description: 'Polar coordinate rings activate automatically for r = f(θ) curves.',
    expressions: [
      { raw: 'r = a*cos(n*theta)', color: CURVE_PALETTE[4] },
    ],
    params: { a: 4, n: 3 },
    viewCenter: { x: 0, y: 0 },
    pxPerUnit: 46,
    angleUnit: 'rad',
  },
  {
    id: 'exp-log-inverse',
    label: 'Exponential & Log Inverse',
    category: 'Functions',
    description: 'Compare y = 2^x and its mirror inverse y = log2(x) across y = x.',
    expressions: [
      { raw: 'y = 2^x', color: CURVE_PALETTE[0] },
      { raw: 'y = log2(x)', color: CURVE_PALETTE[2] },
      { raw: 'y = x', color: '#64748b' },
    ],
    viewCenter: { x: 1.5, y: 1.5 },
    pxPerUnit: 48,
    angleUnit: 'rad',
  },
];

export function buildPresetExpressions(preset: SmartMathPreset): MathExpressionItem[] {
  return preset.expressions.map((item, idx) => ({
    id: `expr-${preset.id}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
    raw: item.raw,
    color: item.color || CURVE_PALETTE[idx % CURVE_PALETTE.length],
    visible: true,
  }));
}

export const MATH_KEYPAD_KEYS: Array<{ label: string; insert: string; title: string }> = [
  { label: 'x²', insert: '^2', title: 'Square' },
  { label: 'aᵇ', insert: '^', title: 'Exponent' },
  { label: '√', insert: 'sqrt()', title: 'Square root' },
  { label: 'a/b', insert: '()/()', title: 'Fraction' },
  { label: '|x|', insert: '|x|', title: 'Absolute value' },
  { label: '≤', insert: ' <= ', title: 'Less than or equal' },
  { label: '≥', insert: ' >= ', title: 'Greater than or equal' },
  { label: 'π', insert: 'pi', title: 'Pi' },
  { label: 'θ', insert: 'theta', title: 'Theta (Polar)' },
  { label: 'sin', insert: 'sin()', title: 'Sine' },
  { label: 'cos', insert: 'cos()', title: 'Cosine' },
  { label: 'tan', insert: 'tan()', title: 'Tangent' },
  { label: 'ln', insert: 'ln()', title: 'Natural log' },
  { label: 'eˣ', insert: 'e^x', title: 'Exponential' },
];
