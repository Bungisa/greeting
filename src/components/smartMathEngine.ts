import { naturalMathToLatex } from './mathFormulaParser';

export type AngleUnit = 'rad' | 'deg';
export type InequalityOp = '<=' | '>=' | '<' | '>';

export type ExpressionKind =
  | 'explicit'   // y = f(x) or bare f(x)
  | 'implicit'   // F(x, y) = 0, e.g. x^2 + y^2 = 9, 2x + 3y = 12
  | 'inequality' // LHS <, <=, >, >= RHS
  | 'polar'      // r = f(theta)
  | 'point'      // (x0, y0)
  | 'empty'
  | 'error';

export interface MathExpressionItem {
  id: string;
  raw: string;
  color: string;
  visible: boolean;
}

export interface ParameterSlider {
  name: string;
  value: number;
  min: number;
  max: number;
  step: number;
  playing: boolean;
  direction: 1 | -1;
}

export interface Point2D {
  x: number;
  y: number;
}

export interface LinearInequality {
  a: number; // ax + by op c
  b: number;
  op: InequalityOp;
  c: number;
  raw: string;
  color: string;
  id: string;
}

export interface CompiledExpression {
  id: string;
  raw: string;
  color: string;
  visible: boolean;
  kind: ExpressionKind;
  latex: string;
  error?: string;
  /** Free parameter names discovered in this expression (e.g. ['a', 'b', 'c']) */
  paramsUsed: string[];
  /** Explicit y = f(x, params) */
  evalExplicit?: (x: number, params: Record<string, number>) => number;
  /** Implicit F(x, y, params) = LHS - RHS */
  evalImplicit?: (x: number, y: number, params: Record<string, number>) => number;
  /** Inequality operator when kind === 'inequality' */
  ineqOp?: InequalityOp;
  /** Whether the inequality is linear (for Linear Programming corner solver) */
  linearIneq?: (params: Record<string, number>) => LinearInequality | null;
  /** Polar r = f(thetaRad, params) */
  evalPolar?: (thetaRad: number, params: Record<string, number>) => number;
  /** Point (px, py) */
  evalPoint?: (params: Record<string, number>) => Point2D | null;
  /** If point is defined directly as (paramX, paramY), stores those parameter names for canvas dragging */
  draggablePointParams?: { xParam: string | null; yParam: string | null };
  /** True if expression involves sin/cos/tan */
  hasTrig: boolean;
}

export interface KeyPoint {
  id: string;
  x: number;
  y: number;
  kind: 'root' | 'yintercept' | 'min' | 'max' | 'inflection' | 'intersection' | 'corner' | 'point';
  label: string;
  color: string;
  exprId?: string;
}

export interface CurveInsights {
  classification: string;
  summary: string;
  details: Array<{ label: string; value: string; tex?: string }>;
  roots: number[];
  yIntercept: number | null;
  extrema: Array<{ x: number; y: number; kind: 'min' | 'max' }>;
  verticalAsymptotes: number[];
  horizontalAsymptote: number | null;
}

export interface LPCornerResult {
  label: string;
  x: number;
  y: number;
  z: number;
}

export interface LPSystemAnalysis {
  active: LinearInequality[];
  feasiblePoly: Point2D[];
  isBounded: boolean;
  isEmpty: boolean;
  corners: LPCornerResult[];
  optimal: LPCornerResult | null;
}

export interface CalculusReadout {
  x0: number;
  y0: number;
  slope: number;
  normalSlope: number | null;
  tangentEq: string;
  normalEq: string;
  signedIntegral: number;
  totalArea: number;
}

export const EPS = 1e-7;

export const CURVE_PALETTE = [
  '#2563eb', // Royal Blue
  '#ea580c', // Vivid Orange
  '#059669', // Emerald
  '#9333ea', // Violet
  '#e11d48', // Crimson Rose
  '#0891b2', // Cyan Teal
  '#d97706', // Amber
];

const KNOWN_FUNCTIONS = new Set([
  'arcsin',
  'arccos',
  'arctan',
  'asin',
  'acos',
  'atan',
  'sinh',
  'cosh',
  'tanh',
  'sin',
  'cos',
  'tan',
  'sec',
  'csc',
  'cot',
  'sqrt',
  'cbrt',
  'abs',
  'log10',
  'log2',
  'log',
  'ln',
  'exp',
  'floor',
  'ceil',
  'round',
  'sign',
  'max',
  'min',
]);

// ============================================================================
// FORMATTING HELPERS
// ============================================================================

export function fmtNum(n: number, maxDecimals = 2): string {
  if (!Number.isFinite(n)) return '—';
  const rounded = Math.abs(n) < 1e-8 ? 0 : n;
  if (Math.abs(rounded - Math.round(rounded)) < 1e-5) {
    return String(Math.round(rounded));
  }
  return Number(rounded.toFixed(maxDecimals)).toString();
}

export function formatPiMultiple(val: number): string {
  const ratio = val / Math.PI;
  if (Math.abs(ratio) < 1e-5) return '0';
  const denoms = [1, 2, 3, 4, 6];
  for (const d of denoms) {
    const n = Math.round(ratio * d);
    if (Math.abs(ratio - n / d) < 1e-3 && n !== 0) {
      const sign = n < 0 ? '−' : '';
      const an = Math.abs(n);
      if (d === 1) return an === 1 ? `${sign}π` : `${sign}${an}π`;
      return an === 1 ? `${sign}π/${d}` : `${sign}${an}π/${d}`;
    }
  }
  return fmtNum(val);
}

export function niceGridStep(span: number): number {
  const target = Math.max(span, 1e-6) / 9;
  const pow = Math.pow(10, Math.floor(Math.log10(target)));
  const norm = target / pow;
  if (norm <= 1.2) return pow;
  if (norm <= 2.5) return 2 * pow;
  if (norm <= 5.5) return 5 * pow;
  return 10 * pow;
}

function smartToLatex(input: string, defaultPrefix = ''): string {
  const raw = (input || '').trim();
  if (!raw) return '';
  let tex = naturalMathToLatex(raw, defaultPrefix);
  tex = tex
    .replace(/\blog2\b/gi, '\\log_2')
    .replace(/\blog10\b/gi, '\\log_{10}')
    .replace(/\bexp\b/gi, '\\exp')
    .replace(/\bcbrt\b/gi, '\\sqrt[3]');
  return tex;
}

// Lanczos approximation for Gamma(n+1) so both integer & continuous x! work seamlessly
function factorialGamma(z: number): number {
  if (!Number.isFinite(z)) return NaN;
  if (z < 0 && Math.abs(z - Math.round(z)) < 1e-9) return NaN;
  if (z >= 0 && Math.abs(z - Math.round(z)) < 1e-9 && z <= 170) {
    let res = 1;
    const n = Math.round(z);
    for (let i = 2; i <= n; i++) res *= i;
    return res;
  }
  const g = 7;
  const p = [
    0.99999999999980993,
    676.5203681218851,
    -1259.1392167224028,
    771.32342877765313,
    -176.61502916214059,
    12.507343278686905,
    -0.13857109526572012,
    9.9843695780195716e-6,
    1.5056327351493116e-7,
  ];
  const n = z + 1;
  if (n < 0.5) {
    return Math.PI / (Math.sin(Math.PI * n) * factorialGamma(-z - 1));
  }
  const t = n - 1;
  let x = p[0];
  for (let i = 1; i < g + 2; i++) x += p[i] / (t + i);
  const w = t + g + 0.5;
  return Math.sqrt(2 * Math.PI) * Math.pow(w, t + 0.5) * Math.exp(-w) * x;
}

// ============================================================================
// TRUE LEXER + RECURSIVE-DESCENT PARSER + AST EVALUATOR
// (Zero regex fragility, zero eval/Function, exact math operator precedence!)
// ============================================================================

type Token =
  | { type: 'num'; value: number }
  | { type: 'ident'; name: string }
  | { type: 'fn'; name: string }
  | { type: 'op'; op: '+' | '-' | '*' | '/' | '^' | '!' }
  | { type: 'lparen' }
  | { type: 'rparen' }
  | { type: 'pipe' }
  | { type: 'comma' };

type ASTNode =
  | { type: 'num'; value: number }
  | { type: 'var'; name: string }
  | { type: 'unary'; op: '-'; arg: ASTNode }
  | { type: 'fact'; arg: ASTNode }
  | { type: 'binary'; op: '+' | '-' | '*' | '/' | '^'; left: ASTNode; right: ASTNode }
  | { type: 'call'; name: string; args: ASTNode[] };

const SORTED_FUNC_NAMES = Array.from(KNOWN_FUNCTIONS).sort((a, b) => b.length - a.length);

function tokenizeMath(rawInput: string): { tokens: Token[]; hasTrig: boolean; error?: string } {
  // Normalize unicode symbols cleanly
  let s = rawInput
    .replace(/−/g, '-')
    .replace(/–/g, '-')
    .replace(/×/g, '*')
    .replace(/·/g, '*')
    .replace(/÷/g, '/')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/⁴/g, '^4')
    .replace(/π/g, 'pi')
    .replace(/θ/g, 'theta');

  // Convert √(...) or √x into sqrt(...)
  s = s.replace(/√\s*\(/g, 'sqrt(').replace(/√\s*([a-zA-Z0-9.]+)/g, 'sqrt($1)');

  const rawTokens: Token[] = [];
  let hasTrig = false;
  let i = 0;

  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    // Numbers (including decimals like .5 or 3.14)
    if (/[0-9]/.test(ch) || (ch === '.' && i + 1 < s.length && /[0-9]/.test(s[i + 1]))) {
      let start = i;
      let sawDot = ch === '.';
      i++;
      while (i < s.length && (/[0-9]/.test(s[i]) || (!sawDot && s[i] === '.'))) {
        if (s[i] === '.') sawDot = true;
        i++;
      }
      const val = parseFloat(s.slice(start, i));
      if (!Number.isFinite(val)) return { tokens: [], hasTrig, error: 'Invalid number' };
      rawTokens.push({ type: 'num', value: val });
      continue;
    }

    // Operators & punctuation
    if (ch === '+' || ch === '-' || ch === '*' || ch === '/' || ch === '^' || ch === '!') {
      rawTokens.push({ type: 'op', op: ch });
      i++;
      continue;
    }
    if (ch === '(' || ch === '[') {
      rawTokens.push({ type: 'lparen' });
      i++;
      continue;
    }
    if (ch === ')' || ch === ']') {
      rawTokens.push({ type: 'rparen' });
      i++;
      continue;
    }
    if (ch === '|') {
      rawTokens.push({ type: 'pipe' });
      i++;
      continue;
    }
    if (ch === ',') {
      rawTokens.push({ type: 'comma' });
      i++;
      continue;
    }

    // Identifiers & function names (smart greedy prefix matching so "2sin(x)", "log2(x)", "4cos(3theta)", "ax^2" all work!)
    if (/[a-zA-Z]/.test(ch)) {
      const restLower = s.slice(i).toLowerCase();

      // 1. Check multi-char special constants: theta, pi
      if (restLower.startsWith('theta')) {
        rawTokens.push({ type: 'ident', name: 'theta' });
        i += 5;
        continue;
      }
      if (restLower.startsWith('pi')) {
        rawTokens.push({ type: 'ident', name: 'pi' });
        i += 2;
        continue;
      }

      // 2. Check known functions (longest first: arcsin before sin, log10/log2 before log, etc.)
      let matchedFn: string | null = null;
      for (const fn of SORTED_FUNC_NAMES) {
        if (restLower.startsWith(fn)) {
          // Ensure "sin" doesn't hijack something if followed by unrelated letters — except e.g. sin(x) or sinx or sin^2(x)
          matchedFn = fn;
          break;
        }
      }
      if (matchedFn) {
        if (['sin', 'cos', 'tan', 'sec', 'csc', 'cot', 'asin', 'acos', 'atan', 'arcsin', 'arccos', 'arctan'].includes(matchedFn)) {
          hasTrig = true;
        }
        rawTokens.push({ type: 'fn', name: matchedFn });
        i += matchedFn.length;
        continue;
      }

      // 3. Single-letter variable or constant (splits "ax^2" into "a", "x", "^", "2" automatically!)
      rawTokens.push({ type: 'ident', name: ch.toLowerCase() });
      i++;
      continue;
    }

    return { tokens: [], hasTrig, error: `Unsupported symbol "${ch}"` };
  }

  // Insert implicit multiplication tokens cleanly:
  // Between [num | ident | rparen | op('!')] and [num | ident | fn | lparen]
  const tokens: Token[] = [];
  let pipeOpenDepth = 0;

  for (let idx = 0; idx < rawTokens.length; idx++) {
    const cur = rawTokens[idx];
    const prev = tokens.length > 0 ? tokens[tokens.length - 1] : null;

    const prevEndsValue =
      prev !== null &&
      (prev.type === 'num' ||
        prev.type === 'ident' ||
        prev.type === 'rparen' ||
        (prev.type === 'op' && prev.op === '!'));

    // Determine whether a pipe `|` is closing or opening
    const curIsOpeningPipe =
      cur.type === 'pipe' &&
      (pipeOpenDepth === 0 || !prevEndsValue);

    const curStartsValue =
      cur.type === 'num' ||
      cur.type === 'ident' ||
      cur.type === 'fn' ||
      cur.type === 'lparen' ||
      curIsOpeningPipe;

    // Do NOT insert implicit `*` after a function exponent like `sin^2(x)`, `cos^2 x`, or `sin^-1(x)`
    const isFnPowerPrefix =
      (tokens.length >= 3 &&
        tokens[tokens.length - 3].type === 'fn' &&
        tokens[tokens.length - 2].type === 'op' &&
        (tokens[tokens.length - 2] as { type: 'op'; op: string }).op === '^') ||
      (tokens.length >= 4 &&
        tokens[tokens.length - 4].type === 'fn' &&
        tokens[tokens.length - 3].type === 'op' &&
        (tokens[tokens.length - 3] as { type: 'op'; op: string }).op === '^' &&
        tokens[tokens.length - 2].type === 'op' &&
        (tokens[tokens.length - 2] as { type: 'op'; op: string }).op === '-');

    if (
      prevEndsValue &&
      curStartsValue &&
      !(isFnPowerPrefix && (cur.type === 'lparen' || cur.type === 'ident'))
    ) {
      tokens.push({ type: 'op', op: '*' });
    }

    if (cur.type === 'pipe') {
      if (curIsOpeningPipe) pipeOpenDepth++;
      else pipeOpenDepth = Math.max(0, pipeOpenDepth - 1);
    }

    tokens.push(cur);
  }

  return { tokens, hasTrig };
}

function parseMathAST(tokens: Token[]): { ast: ASTNode | null; error?: string } {
  let pos = 0;

  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  const parseAddSub = (): ASTNode => {
    let left = parseMulDiv();
    while (peek()?.type === 'op' && (peek() as { type: 'op'; op: string }).op.match(/^[+-]$/)) {
      const op = (consume() as { type: 'op'; op: '+' | '-' }).op;
      const right = parseMulDiv();
      left = { type: 'binary', op, left, right };
    }
    return left;
  };

  const parseMulDiv = (): ASTNode => {
    let left = parseUnary();
    while (peek()?.type === 'op' && (peek() as { type: 'op'; op: string }).op.match(/^[*/]$/)) {
      const op = (consume() as { type: 'op'; op: '*' | '/' }).op;
      const right = parseUnary();
      left = { type: 'binary', op, left, right };
    }
    return left;
  };

  // Standard mathematical precedence: unary minus has LOWER precedence than power (`-x^2` = `-(x^2)`!)
  const parseUnary = (): ASTNode => {
    const t = peek();
    if (t?.type === 'op' && t.op === '+') {
      consume();
      return parseUnary();
    }
    if (t?.type === 'op' && t.op === '-') {
      consume();
      return { type: 'unary', op: '-', arg: parseUnary() };
    }
    return parsePower();
  };

  const parsePower = (): ASTNode => {
    let left = parsePostfix();
    if (peek()?.type === 'op' && (peek() as { type: 'op'; op: string }).op === '^') {
      consume();
      // Right-associative: 2^3^2 = 2^(3^2), and e^-x^2 = e^(-(x^2))
      const right = parseUnary();
      return { type: 'binary', op: '^', left, right };
    }
    return left;
  };

  const parsePostfix = (): ASTNode => {
    let node = parsePrimary();
    while (peek()?.type === 'op' && (peek() as { type: 'op'; op: string }).op === '!') {
      consume();
      node = { type: 'fact', arg: node };
    }
    return node;
  };

  const parsePrimary = (): ASTNode => {
    const t = peek();
    if (!t) throw new Error('Unexpected end of expression');

    if (t.type === 'num') {
      consume();
      return { type: 'num', value: t.value };
    }

    if (t.type === 'ident') {
      consume();
      return { type: 'var', name: t.name };
    }

    if (t.type === 'fn') {
      consume();
      const fnName = t.name;

      // Support sin^2(x) / cos^2(x) / sin^-1(x) notation!
      let fnExponent: ASTNode | null = null;
      if (peek()?.type === 'op' && (peek() as { type: 'op'; op: string }).op === '^') {
        consume();
        if (peek()?.type === 'op' && (peek() as { type: 'op'; op: string }).op === '-') {
          consume();
          fnExponent = { type: 'unary', op: '-', arg: parsePrimary() };
        } else {
          fnExponent = parsePrimary();
        }
      }

      let args: ASTNode[] = [];
      if (peek()?.type === 'lparen') {
        consume();
        if (peek()?.type !== 'rparen') {
          args.push(parseAddSub());
          while (peek()?.type === 'comma') {
            consume();
            args.push(parseAddSub());
          }
        }
        if (peek()?.type !== 'rparen') {
          throw new Error(`Missing ")" after ${fnName}(...)`);
        }
        consume();
      } else {
        // Allow shorthand like `sin x` or `sin 2x` without parens
        args.push(parseUnary());
      }

      const callNode: ASTNode = { type: 'call', name: fnName, args };
      return fnExponent ? { type: 'binary', op: '^', left: callNode, right: fnExponent } : callNode;
    }

    if (t.type === 'lparen') {
      consume();
      const inner = parseAddSub();
      if (peek()?.type !== 'rparen') {
        throw new Error('Missing closing ")"');
      }
      consume();
      return inner;
    }

    if (t.type === 'pipe') {
      consume();
      const inner = parseAddSub();
      if (peek()?.type !== 'pipe') {
        throw new Error('Missing closing "|"');
      }
      consume();
      return { type: 'call', name: 'abs', args: [inner] };
    }

    throw new Error('Unexpected token in expression');
  };

  try {
    if (tokens.length === 0) return { ast: null, error: 'Empty expression' };
    const ast = parseAddSub();
    if (pos < tokens.length) {
      return { ast: null, error: 'Check formula syntax' };
    }
    return { ast };
  } catch (err) {
    return {
      ast: null,
      error: err instanceof Error ? err.message : 'Check formula syntax',
    };
  }
}

function collectVariables(node: ASTNode, out: Set<string>) {
  switch (node.type) {
    case 'var':
      out.add(node.name);
      break;
    case 'unary':
    case 'fact':
      collectVariables(node.arg, out);
      break;
    case 'binary':
      collectVariables(node.left, out);
      collectVariables(node.right, out);
      break;
    case 'call':
      node.args.forEach((a) => collectVariables(a, out));
      break;
    default:
      break;
  }
}

function evalAST(
  node: ASTNode,
  vars: Record<string, number>,
  toRad: (v: number) => number
): number {
  switch (node.type) {
    case 'num':
      return node.value;
    case 'var': {
      if (node.name === 'pi') return Math.PI;
      if (node.name === 'e') return Math.E;
      const val = vars[node.name];
      return typeof val === 'number' ? val : NaN;
    }
    case 'unary':
      return -evalAST(node.arg, vars, toRad);
    case 'fact':
      return factorialGamma(evalAST(node.arg, vars, toRad));
    case 'binary': {
      const l = evalAST(node.left, vars, toRad);
      const r = evalAST(node.right, vars, toRad);
      switch (node.op) {
        case '+':
          return l + r;
        case '-':
          return l - r;
        case '*':
          return l * r;
        case '/':
          return r === 0 ? NaN : l / r;
        case '^': {
          // Handle odd rational roots of negative numbers cleanly (e.g. x^(1/3) for x < 0!)
          if (l < 0 && !Number.isInteger(r)) {
            const inv = 1 / r;
            if (Math.abs(inv - Math.round(inv)) < 1e-6 && Math.round(inv) % 2 !== 0) {
              return -Math.pow(-l, r);
            }
          }
          return Math.pow(l, r);
        }
      }
    }
    case 'call': {
      const a0 = node.args.length > 0 ? evalAST(node.args[0], vars, toRad) : NaN;
      const a1 = node.args.length > 1 ? evalAST(node.args[1], vars, toRad) : NaN;
      switch (node.name) {
        case 'sin':
          return Math.sin(toRad(a0));
        case 'cos':
          return Math.cos(toRad(a0));
        case 'tan':
          return Math.tan(toRad(a0));
        case 'sec':
          return 1 / Math.cos(toRad(a0));
        case 'csc':
          return 1 / Math.sin(toRad(a0));
        case 'cot':
          return 1 / Math.tan(toRad(a0));
        case 'asin':
        case 'arcsin':
          return Math.asin(a0);
        case 'acos':
        case 'arccos':
          return Math.acos(a0);
        case 'atan':
        case 'arctan':
          return Math.atan(a0);
        case 'sinh':
          return Math.sinh(a0);
        case 'cosh':
          return Math.cosh(a0);
        case 'tanh':
          return Math.tanh(a0);
        case 'sqrt':
          return Math.sqrt(a0);
        case 'cbrt':
          return Math.cbrt(a0);
        case 'abs':
          return Math.abs(a0);
        case 'ln':
          return Math.log(a0);
        case 'log':
        case 'log10':
          return Math.log10(a0);
        case 'log2':
          return Math.log2(a0);
        case 'exp':
          return Math.exp(a0);
        case 'floor':
          return Math.floor(a0);
        case 'ceil':
          return Math.ceil(a0);
        case 'round':
          return Math.round(a0);
        case 'sign':
          return Math.sign(a0);
        case 'max':
          return node.args.length >= 2 ? Math.max(a0, a1) : a0;
        case 'min':
          return node.args.length >= 2 ? Math.min(a0, a1) : a0;
        default:
          return NaN;
      }
    }
  }
}

/**
 * Public safe formula evaluator reusable across 2D and 3D simulations (e.g. SolidFigures3DSimulation).
 */
export function evaluateSafeFormula(
  rawExpr: string,
  variables: Record<string, number>,
  angleUnit: AngleUnit = 'rad'
): number | null {
  const cleaned = (rawExpr || '').trim().replace(/^[a-zA-Z_]+\s*=\s*/, '');
  if (!cleaned) return null;
  const { tokens, error: tokErr } = tokenizeMath(cleaned);
  if (tokErr || tokens.length === 0) return null;
  const { ast, error: parseErr } = parseMathAST(tokens);
  if (parseErr || !ast) return null;
  const toRad = angleUnit === 'deg' ? (v: number) => (v * Math.PI) / 180 : (v: number) => v;
  const val = evalAST(ast, variables, toRad);
  return Number.isFinite(val) ? val : null;
}

/**
 * Compiles an algebraic expression into an AST evaluator and returns all discovered free parameters.
 */
function compileAlgebraicExpr(
  rawExpr: string,
  allowedPrimaryVars: string[],
  angleUnit: AngleUnit,
  forceRad = false
): {
  fn: ((vars: { x?: number; y?: number; theta?: number }, params: Record<string, number>) => number) | null;
  paramsUsed: string[];
  hasTrig: boolean;
  error?: string;
} {
  const trimmed = (rawExpr || '').trim();
  if (!trimmed) return { fn: null, paramsUsed: [], hasTrig: false, error: 'Empty expression' };

  const { tokens, hasTrig, error: tokErr } = tokenizeMath(trimmed);
  if (tokErr) return { fn: null, paramsUsed: [], hasTrig, error: tokErr };

  const { ast, error: parseErr } = parseMathAST(tokens);
  if (parseErr || !ast) {
    return { fn: null, paramsUsed: [], hasTrig, error: parseErr || 'Check formula syntax' };
  }

  const allVars = new Set<string>();
  collectVariables(ast, allVars);

  const primarySet = new Set(allowedPrimaryVars);
  const paramsUsed: string[] = [];
  for (const v of allVars) {
    if (v === 'pi' || v === 'e') continue;
    if (primarySet.has(v)) continue;
    if (v.length === 1) paramsUsed.push(v);
  }
  paramsUsed.sort();

  const toRad = !forceRad && angleUnit === 'deg' ? (v: number) => (v * Math.PI) / 180 : (v: number) => v;

  const fn = (
    vars: { x?: number; y?: number; theta?: number },
    params: Record<string, number>
  ): number => {
    const scope: Record<string, number> = { ...params };
    if (vars.x !== undefined) scope.x = vars.x;
    if (vars.y !== undefined) scope.y = vars.y;
    if (vars.theta !== undefined) scope.theta = vars.theta;
    return evalAST(ast, scope, toRad);
  };

  return { fn, paramsUsed, hasTrig };
}

/**
 * Optional Desmos-style domain restriction parser: e.g. `y = x^2 {-2 <= x <= 3}` or `y = sin(x) {x >= 0}`
 */
function parseDomainRestriction(
  rawInput: string,
  angleUnit: AngleUnit
): {
  body: string;
  guard: ((x: number, params: Record<string, number>) => boolean) | null;
  paramsUsed: string[];
  latexSuffix: string;
} {
  const match = rawInput.match(/^(.*)\{\s*([^}]+)\s*\}$/);
  if (!match) return { body: rawInput, guard: null, paramsUsed: [], latexSuffix: '' };

  const body = match[1].trim();
  const condRaw = match[2].trim().replace(/≤/g, '<=').replace(/≥/g, '>=');

  // Chained inequality: A <= x <= B
  const chainMatch = condRaw.match(/^(.+?)\s*(<=|<)\s*x\s*(<=|<)\s*(.+)$/);
  if (chainMatch) {
    const loC = compileAlgebraicExpr(chainMatch[1], [], angleUnit);
    const hiC = compileAlgebraicExpr(chainMatch[4], [], angleUnit);
    if (loC.fn && hiC.fn) {
      const op1 = chainMatch[2];
      const op2 = chainMatch[3];
      const guard = (x: number, params: Record<string, number>) => {
        const lo = loC.fn!({}, params);
        const hi = hiC.fn!({}, params);
        const ok1 = op1 === '<=' ? x >= lo - EPS : x > lo;
        const ok2 = op2 === '<=' ? x <= hi + EPS : x < hi;
        return ok1 && ok2;
      };
      const l1 = op1 === '<=' ? '\\le' : '<';
      const l2 = op2 === '<=' ? '\\le' : '<';
      return {
        body,
        guard,
        paramsUsed: [...loC.paramsUsed, ...hiC.paramsUsed],
        latexSuffix: `\\;\\left\\{${smartToLatex(chainMatch[1])} ${l1} x ${l2} ${smartToLatex(chainMatch[4])}\\right\\}`,
      };
    }
  }

  // Single inequality: x >= A or x < B
  const singleMatch = condRaw.match(/^x\s*(<=|>=|<|>)\s*(.+)$/);
  if (singleMatch) {
    const boundC = compileAlgebraicExpr(singleMatch[2], [], angleUnit);
    if (boundC.fn) {
      const op = singleMatch[1];
      const guard = (x: number, params: Record<string, number>) => {
        const b = boundC.fn!({}, params);
        if (op === '<=') return x <= b + EPS;
        if (op === '<') return x < b;
        if (op === '>=') return x >= b - EPS;
        return x > b;
      };
      const lop = op === '<=' ? '\\le' : op === '>=' ? '\\ge' : op;
      return {
        body,
        guard,
        paramsUsed: boundC.paramsUsed,
        latexSuffix: `\\;\\left\\{x ${lop} ${smartToLatex(singleMatch[2])}\\right\\}`,
      };
    }
  }

  return { body: rawInput, guard: null, paramsUsed: [], latexSuffix: '' };
}

/**
 * Checks whether an implicit F(x, y) = LHS - RHS is linear in (x, y)
 * and extracts ax + by op c so Linear Programming corner-point solver works seamlessly.
 */
function buildLinearIneqExtractor(
  evalImplicit: (x: number, y: number, params: Record<string, number>) => number,
  op: InequalityOp,
  raw: string,
  color: string,
  id: string
): (params: Record<string, number>) => LinearInequality | null {
  return (params: Record<string, number>) => {
    const f00 = evalImplicit(0, 0, params);
    const f10 = evalImplicit(1, 0, params);
    const f01 = evalImplicit(0, 1, params);
    const f11 = evalImplicit(1, 1, params);
    const f23 = evalImplicit(2, 3, params);
    if (![f00, f10, f01, f11, f23].every((v) => Number.isFinite(v))) return null;

    const a = f10 - f00;
    const b = f01 - f00;
    const c = -f00;

    const err11 = Math.abs(f11 - (a + b - c));
    const err23 = Math.abs(f23 - (2 * a + 3 * b - c));
    if (err11 > 1e-4 || err23 > 1e-4) return null;
    if (Math.abs(a) < EPS && Math.abs(b) < EPS) return null;

    return { a, b, op, c, raw, color, id };
  };
}

/**
 * Compiles any natural user math input into a unified CompiledExpression.
 */
export function compileExpression(
  item: MathExpressionItem,
  angleUnit: AngleUnit
): CompiledExpression {
  const raw = (item.raw || '').trim();
  const base: CompiledExpression = {
    id: item.id,
    raw,
    color: item.color,
    visible: item.visible,
    kind: 'empty',
    latex: '',
    paramsUsed: [],
    hasTrig: false,
  };

  if (!raw) return base;

  // Check optional domain restriction `{...}` at end of expression
  const domain = parseDomainRestriction(raw, angleUnit);
  const body = domain.body;

  // 1. Point syntax: (xExpr, yExpr)
  const pointMatch = body.match(/^\(\s*([^,()]+)\s*,\s*([^,()]+)\s*\)$/);
  if (pointMatch) {
    const xRaw = pointMatch[1].trim();
    const yRaw = pointMatch[2].trim();
    const cx = compileAlgebraicExpr(xRaw, [], angleUnit);
    const cy = compileAlgebraicExpr(yRaw, [], angleUnit);
    const paramsUsed = Array.from(new Set([...cx.paramsUsed, ...cy.paramsUsed])).sort();
    if (cx.fn && cy.fn) {
      const xParam = /^[a-z]$/i.test(xRaw) && xRaw.toLowerCase() !== 'e' ? xRaw.toLowerCase() : null;
      const yParam = /^[a-z]$/i.test(yRaw) && yRaw.toLowerCase() !== 'e' ? yRaw.toLowerCase() : null;
      return {
        ...base,
        kind: 'point',
        latex: `\\left(${smartToLatex(xRaw)},\\; ${smartToLatex(yRaw)}\\right)`,
        paramsUsed,
        hasTrig: cx.hasTrig || cy.hasTrig,
        draggablePointParams: xParam || yParam ? { xParam, yParam } : undefined,
        evalPoint: (params) => {
          const px = cx.fn!({}, params);
          const py = cy.fn!({}, params);
          return Number.isFinite(px) && Number.isFinite(py) ? { x: px, y: py } : null;
        },
      };
    }
  }

  // 2. Inequality syntax: <=, >=, <, >, ≤, ≥
  const normIneq = body.replace(/≤/g, '<=').replace(/≥/g, '>=');
  const ineqMatch = normIneq.match(/^(.+?)\s*(<=|>=|<|>)\s*(.+)$/);
  if (ineqMatch) {
    const lhsStr = ineqMatch[1].trim();
    const op = ineqMatch[2] as InequalityOp;
    const rhsStr = ineqMatch[3].trim();

    const combined = `(${lhsStr}) - (${rhsStr})`;
    const compiled = compileAlgebraicExpr(combined, ['x', 'y'], angleUnit);
    const latexOp = op === '<=' ? '\\le' : op === '>=' ? '\\ge' : op;
    const latex = `${smartToLatex(lhsStr)} ${latexOp} ${smartToLatex(rhsStr)}${domain.latexSuffix}`;

    if (!compiled.fn) {
      return { ...base, kind: 'error', latex, paramsUsed: compiled.paramsUsed, error: compiled.error };
    }

    const evalImplicit = (x: number, y: number, params: Record<string, number>) => {
      if (domain.guard && !domain.guard(x, params)) return NaN;
      return compiled.fn!({ x, y }, params);
    };

    return {
      ...base,
      kind: 'inequality',
      latex,
      paramsUsed: Array.from(new Set([...compiled.paramsUsed, ...domain.paramsUsed])).sort(),
      hasTrig: compiled.hasTrig,
      ineqOp: op,
      evalImplicit,
      linearIneq: domain.guard
        ? undefined
        : buildLinearIneqExtractor(evalImplicit, op, raw, item.color, item.id),
    };
  }

  // 3. Polar syntax: r = f(theta) or expression containing theta/θ
  const polarEqMatch = body.match(/^(?:r|r\s*\(\s*(?:theta|θ)\s*\))\s*=\s*(.+)$/i);
  if (polarEqMatch || (/\btheta\b|θ/i.test(body) && !body.includes('='))) {
    const exprBody = polarEqMatch ? polarEqMatch[1].trim() : body;
    const compiled = compileAlgebraicExpr(exprBody, ['theta'], angleUnit, true);
    const latex = `r = ${smartToLatex(exprBody)}`;
    if (!compiled.fn) {
      return { ...base, kind: 'error', latex, paramsUsed: compiled.paramsUsed, error: compiled.error };
    }
    return {
      ...base,
      kind: 'polar',
      latex,
      paramsUsed: compiled.paramsUsed,
      hasTrig: true,
      evalPolar: (thetaRad, params) => compiled.fn!({ theta: thetaRad }, params),
    };
  }

  // 4. Explicit y = f(x) or f(x) = ... or g(x) = ...
  const explicitMatch = body.match(/^(?:y|[fgh]\s*\(\s*x\s*\))\s*=\s*(.+)$/i);
  if (explicitMatch) {
    const rhs = explicitMatch[1].trim();
    if (!/\by\b/i.test(rhs)) {
      const compiled = compileAlgebraicExpr(rhs, ['x'], angleUnit);
      const latex = `${smartToLatex(body)}${domain.latexSuffix}`;
      if (!compiled.fn) {
        return { ...base, kind: 'error', latex, paramsUsed: compiled.paramsUsed, error: compiled.error };
      }
      return {
        ...base,
        kind: 'explicit',
        latex,
        paramsUsed: Array.from(new Set([...compiled.paramsUsed, ...domain.paramsUsed])).sort(),
        hasTrig: compiled.hasTrig,
        evalExplicit: (x, params) => {
          if (domain.guard && !domain.guard(x, params)) return NaN;
          return compiled.fn!({ x }, params);
        },
      };
    }
  }

  // 5. General equation LHS = RHS (implicit, e.g. x^2 + y^2 = 9, 2x + 3y = 12, x = 4)
  if (body.includes('=')) {
    const parts = body.split('=');
    if (parts.length === 2 && parts[0].trim() && parts[1].trim()) {
      const lhsStr = parts[0].trim();
      const rhsStr = parts[1].trim();
      const combined = `(${lhsStr}) - (${rhsStr})`;
      const compiled = compileAlgebraicExpr(combined, ['x', 'y'], angleUnit);
      const latex = `${smartToLatex(lhsStr)} = ${smartToLatex(rhsStr)}${domain.latexSuffix}`;
      if (!compiled.fn) {
        return { ...base, kind: 'error', latex, paramsUsed: compiled.paramsUsed, error: compiled.error };
      }
      return {
        ...base,
        kind: 'implicit',
        latex,
        paramsUsed: Array.from(new Set([...compiled.paramsUsed, ...domain.paramsUsed])).sort(),
        hasTrig: compiled.hasTrig,
        evalImplicit: (x, y, params) => {
          if (domain.guard && !domain.guard(x, params)) return NaN;
          return compiled.fn!({ x, y }, params);
        },
      };
    }
  }

  // 6. Bare expression: treat as explicit y = expr(x)
  const compiled = compileAlgebraicExpr(body, ['x'], angleUnit);
  const latex = `${smartToLatex(body, 'y = ')}${domain.latexSuffix}`;
  if (!compiled.fn) {
    return { ...base, kind: 'error', latex, paramsUsed: compiled.paramsUsed, error: compiled.error };
  }
  return {
    ...base,
    kind: 'explicit',
    latex,
    paramsUsed: Array.from(new Set([...compiled.paramsUsed, ...domain.paramsUsed])).sort(),
    hasTrig: compiled.hasTrig,
    evalExplicit: (x, params) => {
      if (domain.guard && !domain.guard(x, params)) return NaN;
      return compiled.fn!({ x }, params);
    },
  };
}

// ============================================================================
// NUMERICAL ANALYSIS & AUTO-INTELLIGENCE ENGINE
// ============================================================================

export function numericalDerivative(fn: (x: number) => number, x: number, h = 1e-4): number {
  const yPlus = fn(x + h);
  const yMinus = fn(x - h);
  if (!Number.isFinite(yPlus) || !Number.isFinite(yMinus)) return NaN;
  return (yPlus - yMinus) / (2 * h);
}

export function numericalIntegral(
  fn: (x: number) => number,
  a: number,
  b: number,
  steps = 240
): { signed: number; totalArea: number } {
  if (Math.abs(b - a) < 1e-9) return { signed: 0, totalArea: 0 };
  const n = steps % 2 === 0 ? steps : steps + 1;
  const h = (b - a) / n;
  let signedSum = 0;
  let absSum = 0;

  for (let i = 0; i <= n; i++) {
    const x = a + i * h;
    const y = fn(x);
    if (!Number.isFinite(y)) continue;
    const w = i === 0 || i === n ? 1 : i % 2 === 1 ? 4 : 2;
    signedSum += w * y;
    absSum += w * Math.abs(y);
  }

  const signed = (signedSum * h) / 3;
  const totalArea = Math.abs((absSum * h) / 3);
  return { signed, totalArea };
}

function refineRoot(fn: (x: number) => number, lo: number, hi: number): number | null {
  let a = lo;
  let b = hi;
  let fa = fn(a);
  if (!Number.isFinite(fa)) return null;
  for (let i = 0; i < 28; i++) {
    const mid = 0.5 * (a + b);
    const fm = fn(mid);
    if (!Number.isFinite(fm)) return null;
    if (Math.abs(fm) < 1e-10) return mid;
    if (fa * fm <= 0) {
      b = mid;
    } else {
      a = mid;
      fa = fm;
    }
  }
  const root = 0.5 * (a + b);
  const check = fn(root);
  return Number.isFinite(check) && Math.abs(check) < 0.08 ? root : null;
}

/**
 * Analyzes explicit, implicit (lines/circles/ellipses/hyperbolas), or polar curves automatically!
 */
export function analyzeSelectedCurve(
  expr: CompiledExpression | undefined,
  params: Record<string, number>,
  xMin: number,
  xMax: number
): CurveInsights | null {
  if (!expr || !expr.visible) return null;
  if (expr.kind === 'explicit' && expr.evalExplicit) {
    return analyzeExplicitCurve(expr, params, xMin, xMax);
  }
  if (expr.kind === 'implicit' && expr.evalImplicit) {
    return analyzeImplicitCurve(expr, params);
  }
  if (expr.kind === 'polar' && expr.evalPolar) {
    return analyzePolarCurve(expr, params);
  }
  return null;
}

function analyzeImplicitCurve(
  expr: CompiledExpression,
  params: Record<string, number>
): CurveInsights | null {
  if (!expr.evalImplicit) return null;
  const F = (x: number, y: number) => expr.evalImplicit!(x, y, params);

  const f00 = F(0, 0);
  const f10 = F(1, 0);
  const fm10 = F(-1, 0);
  const f01 = F(0, 1);
  const f0m1 = F(0, -1);
  const f11 = F(1, 1);
  const f21 = F(2, 1);
  if (![f00, f10, fm10, f01, f0m1, f11, f21].every((v) => Number.isFinite(v))) {
    return {
      classification: 'Implicit Curve',
      summary: 'General implicit relation F(x, y) = 0 plotted via marching contours.',
      details: [],
      roots: [],
      yIntercept: null,
      extrema: [],
      verticalAsymptotes: [],
      horizontalAsymptote: null,
    };
  }

  // Fit general conic: A x^2 + B xy + C y^2 + D x + E y + G = 0
  const G = f00;
  const A = (f10 + fm10) / 2 - G;
  const D = (f10 - fm10) / 2;
  const C = (f01 + f0m1) / 2 - G;
  const E = (f01 - f0m1) / 2;
  const B = f11 - (A + C + D + E + G);

  // Verify quadratic fit at (2, 1)
  const pred21 = 4 * A + 2 * B + C + 2 * D + E + G;
  if (Math.abs(f21 - pred21) > 1e-3) {
    return {
      classification: 'Implicit Curve',
      summary: 'Non-polynomial implicit relation F(x, y) = 0.',
      details: [],
      roots: [],
      yIntercept: null,
      extrema: [],
      verticalAsymptotes: [],
      horizontalAsymptote: null,
    };
  }

  // Case 1: Straight line Dx + Ey + G = 0
  if (Math.abs(A) < 1e-5 && Math.abs(B) < 1e-5 && Math.abs(C) < 1e-5) {
    const details: Array<{ label: string; value: string; tex?: string }> = [];
    const roots: number[] = [];
    let yIntercept: number | null = null;

    if (Math.abs(E) < 1e-5 && Math.abs(D) > 1e-5) {
      const xVal = -G / D;
      roots.push(xVal);
      details.push({ label: 'Equation', value: `x = ${fmtNum(xVal)}`, tex: `x = ${fmtNum(xVal)}` });
      details.push({ label: 'Slope', value: 'Undefined (Vertical)' });
      return {
        classification: 'Vertical Line',
        summary: `Vertical line crossing the x-axis at (${fmtNum(xVal)}, 0).`,
        details,
        roots,
        yIntercept: null,
        extrema: [],
        verticalAsymptotes: [],
        horizontalAsymptote: null,
      };
    }

    const m = -D / E;
    const c = -G / E;
    yIntercept = c;
    if (Math.abs(m) > 1e-5) roots.push(-c / m);
    details.push({ label: 'Gradient (Slope)', value: `m = ${fmtNum(m)}`, tex: `m = ${fmtNum(m)}` });
    details.push({ label: 'y-Intercept', value: `(0, ${fmtNum(c)})` });
    if (roots.length > 0) details.push({ label: 'x-Intercept', value: `(${fmtNum(roots[0])}, 0)` });
    return {
      classification: 'Implicit Linear Equation',
      summary: `Straight line equivalent to y = ${fmtNum(m)}x ${c >= 0 ? '+' : '−'} ${fmtNum(Math.abs(c))}.`,
      details,
      roots,
      yIntercept,
      extrema: [],
      verticalAsymptotes: [],
      horizontalAsymptote: null,
    };
  }

  // Case 2: Axis-aligned Circle / Ellipse / Hyperbola (B ≈ 0, A ≠ 0, C ≠ 0)
  if (Math.abs(B) < 1e-4 && Math.abs(A) > 1e-5 && Math.abs(C) > 1e-5) {
    const h = -D / (2 * A);
    const k = -E / (2 * C);
    const rhs = A * h * h + C * k * k - G;
    const a2 = rhs / A;
    const b2 = rhs / C;

    // Circle: A ≈ C and a2 > 0
    if (Math.abs(A - C) < 1e-4 * Math.max(Math.abs(A), 1) && a2 > 0) {
      const r = Math.sqrt(a2);
      const area = Math.PI * r * r;
      const circ = 2 * Math.PI * r;
      return {
        classification: 'Circle',
        summary: `Circle centered at (${fmtNum(h)}, ${fmtNum(k)}) with radius r = ${fmtNum(r)}.`,
        details: [
          { label: 'Center (h, k)', value: `(${fmtNum(h)}, ${fmtNum(k)})` },
          { label: 'Radius', value: `r = ${fmtNum(r)}`, tex: `r = ${fmtNum(r)}` },
          { label: 'Diameter', value: `${fmtNum(2 * r)}` },
          { label: 'Area (πr²)', value: `${fmtNum(area)} sq u` },
          { label: 'Circumference', value: `${fmtNum(circ)} u` },
        ],
        roots: [],
        yIntercept: null,
        extrema: [],
        verticalAsymptotes: [],
        horizontalAsymptote: null,
      };
    }

    // Ellipse: a2 > 0 && b2 > 0
    if (a2 > 0 && b2 > 0) {
      const rx = Math.sqrt(a2);
      const ry = Math.sqrt(b2);
      const major = Math.max(rx, ry);
      const minor = Math.min(rx, ry);
      const ecc = Math.sqrt(1 - (minor * minor) / (major * major));
      return {
        classification: 'Ellipse',
        summary: `Ellipse centered at (${fmtNum(h)}, ${fmtNum(k)}) with semi-axes ${fmtNum(rx)} and ${fmtNum(ry)}.`,
        details: [
          { label: 'Center (h, k)', value: `(${fmtNum(h)}, ${fmtNum(k)})` },
          { label: 'Semi-axes (a, b)', value: `a = ${fmtNum(rx)}, b = ${fmtNum(ry)}` },
          { label: 'Eccentricity', value: `e = ${fmtNum(ecc, 3)}` },
          { label: 'Area (πab)', value: `${fmtNum(Math.PI * rx * ry)} sq u` },
        ],
        roots: [],
        yIntercept: null,
        extrema: [],
        verticalAsymptotes: [],
        horizontalAsymptote: null,
      };
    }

    // Hyperbola: a2 * b2 < 0
    if (a2 * b2 < 0) {
      const rx = Math.sqrt(Math.abs(a2));
      const ry = Math.sqrt(Math.abs(b2));
      const horizontal = a2 > 0;
      const ecc = horizontal
        ? Math.sqrt(1 + (ry * ry) / (rx * rx))
        : Math.sqrt(1 + (rx * rx) / (ry * ry));
      return {
        classification: horizontal ? 'Horizontal Hyperbola' : 'Vertical Hyperbola',
        summary: `Hyperbola centered at (${fmtNum(h)}, ${fmtNum(k)}) opening ${horizontal ? 'left & right' : 'up & down'}.`,
        details: [
          { label: 'Center (h, k)', value: `(${fmtNum(h)}, ${fmtNum(k)})` },
          { label: 'Semi-axes', value: `a = ${fmtNum(rx)}, b = ${fmtNum(ry)}` },
          { label: 'Eccentricity', value: `e = ${fmtNum(ecc, 3)}` },
          { label: 'Asymptote Slopes', value: `±${fmtNum(ry / rx)}` },
        ],
        roots: [],
        yIntercept: null,
        extrema: [],
        verticalAsymptotes: [],
        horizontalAsymptote: null,
      };
    }
  }

  return {
    classification: 'Conic / Implicit Curve',
    summary: 'Implicit quadratic relation F(x, y) = 0.',
    details: [],
    roots: [],
    yIntercept: null,
    extrema: [],
    verticalAsymptotes: [],
    horizontalAsymptote: null,
  };
}

function analyzePolarCurve(
  expr: CompiledExpression,
  params: Record<string, number>
): CurveInsights | null {
  if (!expr.evalPolar) return null;
  let maxR = 0;
  let symX = true;
  let symY = true;
  const N = 180;
  for (let i = 0; i <= N; i++) {
    const th = (i / N) * Math.PI * 2;
    const r = expr.evalPolar(th, params);
    if (Number.isFinite(r) && Math.abs(r) < 500) {
      maxR = Math.max(maxR, Math.abs(r));
      const rNeg = expr.evalPolar(-th, params);
      const rPi = expr.evalPolar(Math.PI - th, params);
      if (Number.isFinite(rNeg) && Math.abs(r - rNeg) > 0.08) symX = false;
      if (Number.isFinite(rPi) && Math.abs(r - rPi) > 0.08) symY = false;
    }
  }
  const symmetry =
    symX && symY
      ? 'Both x-axis & y-axis'
      : symX
      ? 'Symmetric about polar axis (x-axis)'
      : symY
      ? 'Symmetric about θ = π/2 (y-axis)'
      : 'General polar curve';

  return {
    classification: 'Polar Curve r = f(θ)',
    summary: `Plotted over 0 ≤ θ ≤ 4π with maximum distance r_max = ${fmtNum(maxR)} from the pole.`,
    details: [
      { label: 'Max Radius', value: `r = ${fmtNum(maxR)}` },
      { label: 'Symmetry', value: symmetry },
      { label: 'Conversion', value: 'x = r cos θ, y = r sin θ' },
    ],
    roots: [],
    yIntercept: null,
    extrema: [],
    verticalAsymptotes: [],
    horizontalAsymptote: null,
  };
}

export function analyzeExplicitCurve(
  expr: CompiledExpression,
  params: Record<string, number>,
  xMin: number,
  xMax: number
): CurveInsights | null {
  if (expr.kind !== 'explicit' || !expr.evalExplicit) return null;
  const fn = (x: number) => expr.evalExplicit!(x, params);

  const scanMin = Math.min(xMin, -12);
  const scanMax = Math.max(xMax, 12);
  const N = 480;
  const dx = (scanMax - scanMin) / N;

  const roots: number[] = [];
  const extrema: Array<{ x: number; y: number; kind: 'min' | 'max' }> = [];
  const verticalAsymptotes: number[] = [];

  let prevX = scanMin;
  let prevY = fn(prevX);
  let prevDy = numericalDerivative(fn, prevX);

  for (let i = 1; i <= N; i++) {
    const x = scanMin + i * dx;
    const y = fn(x);
    const dy = numericalDerivative(fn, x);

    if (
      Number.isFinite(prevY) &&
      Number.isFinite(y) &&
      prevY * y < 0 &&
      Math.abs(y - prevY) > 16
    ) {
      const mid = 0.5 * (prevX + x);
      const yMid = fn(mid);
      if (!Number.isFinite(yMid) || Math.abs(yMid) > Math.max(Math.abs(prevY), Math.abs(y)) * 0.9) {
        if (!verticalAsymptotes.some((va) => Math.abs(va - mid) < 0.15)) {
          verticalAsymptotes.push(Math.round(mid * 20) / 20);
        }
      }
    } else {
      if (Number.isFinite(y) && Math.abs(y) < 1e-6) {
        if (!roots.some((r) => Math.abs(r - x) < 0.04)) roots.push(x);
      } else if (
        Number.isFinite(prevY) &&
        Number.isFinite(y) &&
        prevY * y < 0 &&
        Math.abs(y - prevY) < 16
      ) {
        const r = refineRoot(fn, prevX, x);
        if (r !== null && !roots.some((ex) => Math.abs(ex - r) < 0.04)) {
          roots.push(r);
        }
      }
    }

    if (
      Number.isFinite(prevDy) &&
      Number.isFinite(dy) &&
      prevDy * dy < 0 &&
      Math.abs(dy - prevDy) < 50
    ) {
      const df = (t: number) => numericalDerivative(fn, t);
      const tx = refineRoot(df, prevX, x);
      if (tx !== null) {
        const ty = fn(tx);
        if (Number.isFinite(ty) && Math.abs(ty) < 500) {
          const kind: 'min' | 'max' = prevDy < 0 && dy > 0 ? 'min' : 'max';
          if (!extrema.some((e) => Math.abs(e.x - tx) < 0.06)) {
            extrema.push({ x: tx, y: ty, kind });
          }
          if (Math.abs(ty) < 1e-3 && !roots.some((r) => Math.abs(r - tx) < 0.05)) {
            roots.push(tx);
          }
        }
      }
    }

    prevX = x;
    prevY = y;
    prevDy = dy;
  }

  roots.sort((a, b) => a - b);

  const y0 = fn(0);
  const yIntercept = Number.isFinite(y0) && Math.abs(y0) < 1e5 ? y0 : null;

  let horizontalAsymptote: number | null = null;
  const fPos1 = fn(500);
  const fPos2 = fn(1500);
  if (
    Number.isFinite(fPos1) &&
    Number.isFinite(fPos2) &&
    Math.abs(fPos2 - fPos1) < 0.02 &&
    Math.abs(fPos2) < 1000 &&
    !expr.hasTrig
  ) {
    if (verticalAsymptotes.length > 0 || Math.abs(fn(1) - fPos2) > 0.05) {
      horizontalAsymptote = Math.round(fPos2 * 100) / 100;
    }
  }

  const details: Array<{ label: string; value: string; tex?: string }> = [];
  let classification = 'Continuous Function';
  let summary = 'Hover or click any highlighted point on the curve to inspect exact coordinates.';

  const f0 = fn(0);
  const f1 = fn(1);
  const fm1 = fn(-1);
  const f2 = fn(2);
  const fm2 = fn(-2);
  const f3 = fn(3);

  const finitePolyProbe = [f0, f1, fm1, f2, fm2, f3].every((v) => Number.isFinite(v));

  if (finitePolyProbe && !expr.hasTrig) {
    // Check Linear: y = mx + c
    const m = f1 - f0;
    const c = f0;
    if (
      Math.abs(fm1 - (-m + c)) < 1e-4 &&
      Math.abs(f2 - (2 * m + c)) < 1e-4 &&
      Math.abs(f3 - (3 * m + c)) < 1e-4
    ) {
      const angleDeg = (Math.atan(m) * 180) / Math.PI;
      classification = Math.abs(m) < EPS ? 'Constant Horizontal Line' : 'Linear Function';
      summary = `Straight line with gradient m = ${fmtNum(m)} and y-intercept (0, ${fmtNum(c)}).`;
      details.push({ label: 'Gradient (Slope)', value: `m = ${fmtNum(m)}`, tex: `m = ${fmtNum(m)}` });
      details.push({ label: 'Inclination Angle', value: `${fmtNum(angleDeg, 1)}°` });
      details.push({ label: 'y-Intercept', value: `(0, ${fmtNum(c)})` });
      if (Math.abs(m) > EPS) {
        details.push({ label: 'x-Intercept', value: `(${fmtNum(-c / m)}, 0)` });
      }
      return {
        classification,
        summary,
        details,
        roots: roots.slice(0, 8),
        yIntercept,
        extrema: [],
        verticalAsymptotes: [],
        horizontalAsymptote: null,
      };
    }

    // Check Quadratic: y = ax^2 + bx + c
    const qc = f0;
    const qa = (f1 + fm1) / 2 - qc;
    const qb = (f1 - fm1) / 2;
    if (
      Math.abs(qa) > 1e-4 &&
      Math.abs(f2 - (4 * qa + 2 * qb + qc)) < 1e-3 &&
      Math.abs(f3 - (9 * qa + 3 * qb + qc)) < 1e-3 &&
      Math.abs(fm2 - (4 * qa - 2 * qb + qc)) < 1e-3
    ) {
      const h = -qb / (2 * qa);
      const k = qa * h * h + qb * h + qc;
      const disc = qb * qb - 4 * qa * qc;
      classification = qa > 0 ? 'Quadratic Parabola (Opens Up)' : 'Quadratic Parabola (Opens Down)';
      summary =
        disc > 1e-4
          ? `Crosses the x-axis at 2 real roots (Δ = ${fmtNum(disc)} > 0).`
          : Math.abs(disc) <= 1e-4
          ? 'Touches the x-axis at 1 repeated root (Δ = 0).'
          : `Does not cross the x-axis (Δ = ${fmtNum(disc)} < 0).`;
      const hSign = h >= 0 ? `- ${fmtNum(Math.abs(h))}` : `+ ${fmtNum(Math.abs(h))}`;
      const kSign = k >= 0 ? `+ ${fmtNum(Math.abs(k))}` : `- ${fmtNum(Math.abs(k))}`;
      const aCoeff = Math.abs(qa - 1) < 1e-3 ? '' : Math.abs(qa + 1) < 1e-3 ? '-' : fmtNum(qa);
      details.push({
        label: qa > 0 ? 'Vertex (Minimum)' : 'Vertex (Maximum)',
        value: `(${fmtNum(h)}, ${fmtNum(k)})`,
      });
      details.push({
        label: 'Vertex Form',
        value: `y = ${aCoeff}(x ${hSign})² ${kSign}`,
        tex: `y = ${aCoeff}(x ${hSign})^2 ${kSign}`,
      });
      details.push({
        label: 'Axis of Symmetry',
        value: `x = ${fmtNum(h)}`,
        tex: `x = ${fmtNum(h)}`,
      });
      details.push({
        label: 'Discriminant (b² − 4ac)',
        value: `Δ = ${fmtNum(disc)}`,
        tex: `\\Delta = ${fmtNum(disc)}`,
      });
      details.push({
        label: 'Range',
        value: qa > 0 ? `y ≥ ${fmtNum(k)}` : `y ≤ ${fmtNum(k)}`,
      });

      return {
        classification,
        summary,
        details,
        roots: roots.slice(0, 8),
        yIntercept,
        extrema: [{ x: h, y: k, kind: qa > 0 ? 'min' : 'max' }],
        verticalAsymptotes: [],
        horizontalAsymptote: null,
      };
    }

    // Check Cubic
    const cd = f0;
    const cb = (f1 + fm1) / 2 - cd;
    const aPlusC = (f1 - fm1) / 2;
    const ca = (f2 - 4 * cb - 2 * aPlusC - cd) / 6;
    const cc = aPlusC - ca;
    if (
      Math.abs(ca) > 1e-4 &&
      Math.abs(fm2 - (-8 * ca + 4 * cb - 2 * cc + cd)) < 1e-2 &&
      Math.abs(f3 - (27 * ca + 9 * cb + 3 * cc + cd)) < 1e-2
    ) {
      const ix = -cb / (3 * ca);
      const iy = fn(ix);
      classification = 'Cubic Polynomial';
      summary = `Inflection point at (${fmtNum(ix)}, ${fmtNum(iy)}) with ${extrema.length} turning point${extrema.length === 1 ? '' : 's'}.`;
      details.push({ label: 'Inflection Point', value: `(${fmtNum(ix)}, ${fmtNum(iy)})` });
      details.push({
        label: 'End Behaviour',
        value: ca > 0 ? '−∞ → +∞ (rises right)' : '+∞ → −∞ (falls right)',
      });
    }
  }

  if (expr.hasTrig) {
    classification = 'Trigonometric Function';
    const vals: number[] = [];
    for (let i = 0; i <= 140; i++) {
      const v = fn(scanMin + ((scanMax - scanMin) * i) / 140);
      if (Number.isFinite(v) && Math.abs(v) < 500) vals.push(v);
    }
    if (vals.length > 0 && verticalAsymptotes.length === 0) {
      const lo = Math.min(...vals);
      const hi = Math.max(...vals);
      const amp = (hi - lo) / 2;
      const mid = (hi + lo) / 2;
      summary = `Periodic wave oscillating between y = ${fmtNum(lo)} and y = ${fmtNum(hi)}.`;
      details.push({ label: 'Amplitude', value: fmtNum(amp) });
      details.push({ label: 'Midline', value: `y = ${fmtNum(mid)}` });
      details.push({ label: 'Range', value: `[${fmtNum(lo)}, ${fmtNum(hi)}]` });
    } else {
      summary = 'Periodic trigonometric curve with vertical asymptotes.';
    }
  } else if (verticalAsymptotes.length > 0) {
    classification = 'Rational / Discontinuous Function';
    summary = `Has ${verticalAsymptotes.length} vertical asymptote${verticalAsymptotes.length > 1 ? 's' : ''}${
      horizontalAsymptote !== null ? ` and horizontal asymptote y = ${fmtNum(horizontalAsymptote)}` : ''
    }.`;
  }

  if (yIntercept !== null && !details.some((d) => d.label === 'y-Intercept')) {
    details.push({ label: 'y-Intercept', value: `(0, ${fmtNum(yIntercept)})` });
  }
  if (verticalAsymptotes.length > 0) {
    details.push({
      label: 'Vertical Asymptote(s)',
      value: verticalAsymptotes.map((v) => `x = ${fmtNum(v)}`).join(', '),
    });
  }
  if (horizontalAsymptote !== null) {
    details.push({ label: 'Horizontal Asymptote', value: `y = ${fmtNum(horizontalAsymptote)}` });
  }

  return {
    classification,
    summary,
    details,
    roots: roots.slice(0, 8),
    yIntercept,
    extrema: extrema.slice(0, 8),
    verticalAsymptotes: verticalAsymptotes.slice(0, 6),
    horizontalAsymptote,
  };
}

/**
 * Finds pairwise intersections between all visible explicit curves AND between explicit + implicit curves!
 */
export function findCurveIntersections(
  compiled: CompiledExpression[],
  params: Record<string, number>,
  xMin: number,
  xMax: number
): KeyPoint[] {
  const explicits = compiled.filter((c) => c.visible && c.kind === 'explicit' && c.evalExplicit);
  const implicits = compiled.filter((c) => c.visible && c.kind === 'implicit' && c.evalImplicit);

  const points: KeyPoint[] = [];
  const N = 320;
  const dx = (xMax - xMin) / N;

  const pushUnique = (id: string, x: number, y: number) => {
    if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(y) > 1e4) return;
    if (points.some((p) => Math.hypot(p.x - x, p.y - y) < 0.08)) return;
    points.push({
      id,
      x,
      y,
      kind: 'intersection',
      label: `(${fmtNum(x)}, ${fmtNum(y)})`,
      color: '#10b981',
    });
  };

  // 1. Explicit vs Explicit: f(x) - g(x) = 0
  for (let i = 0; i < explicits.length; i++) {
    for (let j = i + 1; j < explicits.length; j++) {
      const f = (x: number) => explicits[i].evalExplicit!(x, params);
      const g = (x: number) => explicits[j].evalExplicit!(x, params);
      const diff = (x: number) => f(x) - g(x);

      let prevX = xMin;
      let prevD = diff(prevX);

      for (let k = 1; k <= N; k++) {
        const x = xMin + k * dx;
        const d = diff(x);
        if (Number.isFinite(prevD) && Number.isFinite(d) && prevD * d <= 0 && Math.abs(d - prevD) < 30) {
          const rx = Math.abs(d) < 1e-7 ? x : refineRoot(diff, prevX, x);
          if (rx !== null) {
            pushUnique(`inter-ee-${explicits[i].id}-${explicits[j].id}-${points.length}`, rx, f(rx));
          }
        }
        prevX = x;
        prevD = d;
      }
    }
  }

  // 2. Explicit vs Implicit (e.g. Circle x^2 + y^2 = r^2 intersected with line y = mx + 2!): F(x, f(x)) = 0
  for (const exp of explicits) {
    for (const imp of implicits) {
      const f = (x: number) => exp.evalExplicit!(x, params);
      const g = (x: number) => {
        const y = f(x);
        return Number.isFinite(y) ? imp.evalImplicit!(x, y, params) : NaN;
      };

      let prevX = xMin;
      let prevV = g(prevX);
      for (let k = 1; k <= N; k++) {
        const x = xMin + k * dx;
        const v = g(x);
        if (Number.isFinite(prevV) && Number.isFinite(v) && prevV * v <= 0 && Math.abs(v - prevV) < 60) {
          const rx = Math.abs(v) < 1e-7 ? x : refineRoot(g, prevX, x);
          if (rx !== null) {
            pushUnique(`inter-ei-${exp.id}-${imp.id}-${points.length}`, rx, f(rx));
          }
        }
        prevX = x;
        prevV = v;
      }
    }
  }

  return points.slice(0, 14);
}

// ============================================================================
// LINEAR PROGRAMMING HALF-PLANE CLIPPER (Sutherland-Hodgman)
// ============================================================================

export function clipPolygonHalfPlane(
  poly: Point2D[],
  a: number,
  b: number,
  c: number
): Point2D[] {
  if (poly.length === 0) return [];
  const inside = (p: Point2D) => a * p.x + b * p.y <= c + 1e-7;
  const intersect = (p1: Point2D, p2: Point2D): Point2D => {
    const v1 = a * p1.x + b * p1.y - c;
    const v2 = a * p2.x + b * p2.y - c;
    const denom = v1 - v2;
    const t = Math.abs(denom) < 1e-12 ? 0.5 : v1 / denom;
    return { x: p1.x + t * (p2.x - p1.x), y: p1.y + t * (p2.y - p1.y) };
  };

  const out: Point2D[] = [];
  for (let i = 0; i < poly.length; i++) {
    const cur = poly[i];
    const prev = poly[(i + poly.length - 1) % poly.length];
    const curIn = inside(cur);
    const prevIn = inside(prev);
    if (curIn) {
      if (!prevIn) out.push(intersect(prev, cur));
      out.push(cur);
    } else if (prevIn) {
      out.push(intersect(prev, cur));
    }
  }
  return out;
}

export function computePolygonAreaAndCentroid(poly: Point2D[]): {
  area: number;
  centroid: Point2D | null;
} {
  if (poly.length < 3) return { area: 0, centroid: null };
  let twiceArea = 0;
  let cx = 0;
  let cy = 0;
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i];
    const q = poly[(i + 1) % poly.length];
    const cross = p.x * q.y - q.x * p.y;
    twiceArea += cross;
    cx += (p.x + q.x) * cross;
    cy += (p.y + q.y) * cross;
  }
  const area = Math.abs(twiceArea) / 2;
  if (area < 1e-6) return { area: 0, centroid: null };
  return {
    area,
    centroid: { x: cx / (3 * twiceArea), y: cy / (3 * twiceArea) },
  };
}

export function analyzeLinearProgrammingSystem(
  compiled: CompiledExpression[],
  params: Record<string, number>,
  objP: number,
  objQ: number,
  objGoal: 'max' | 'min'
): LPSystemAnalysis | null {
  const active: LinearInequality[] = [];
  for (const expr of compiled) {
    if (!expr.visible || expr.kind !== 'inequality' || !expr.linearIneq) continue;
    const lin = expr.linearIneq(params);
    if (lin) active.push(lin);
  }
  if (active.length === 0) return null;

  const BOUND = 400;
  let poly: Point2D[] = [
    { x: -BOUND, y: -BOUND },
    { x: BOUND, y: -BOUND },
    { x: BOUND, y: BOUND },
    { x: -BOUND, y: BOUND },
  ];

  for (const ct of active) {
    if (ct.op === '<=' || ct.op === '<') {
      poly = clipPolygonHalfPlane(poly, ct.a, ct.b, ct.c);
    } else {
      poly = clipPolygonHalfPlane(poly, -ct.a, -ct.b, -ct.c);
    }
  }

  const isBounded =
    poly.length >= 3 &&
    poly.every((p) => Math.abs(p.x) < BOUND * 0.75 && Math.abs(p.y) < BOUND * 0.75);
  const rawCorners = poly.filter(
    (p) => Math.abs(p.x) < BOUND * 0.75 && Math.abs(p.y) < BOUND * 0.75
  );

  const corners: Point2D[] = [];
  for (const pt of rawCorners) {
    if (!corners.some((c) => Math.hypot(c.x - pt.x, c.y - pt.y) < 1e-3)) {
      corners.push(pt);
    }
  }

  const evaluated: LPCornerResult[] = corners.map((pt, idx) => ({
    label: String.fromCharCode(65 + idx),
    x: pt.x,
    y: pt.y,
    z: objP * pt.x + objQ * pt.y,
  }));

  let optimal: LPCornerResult | null = null;
  if (evaluated.length > 0) {
    optimal = evaluated.reduce((best, cur) =>
      objGoal === 'max' ? (cur.z > best.z ? cur : best) : cur.z < best.z ? cur : best
    );
  }

  return {
    active,
    feasiblePoly: poly,
    isBounded,
    isEmpty: poly.length < 3,
    corners: evaluated,
    optimal,
  };
}

export function computeCalculusReadout(
  expr: CompiledExpression | undefined,
  params: Record<string, number>,
  x0: number,
  intA: number,
  intB: number
): CalculusReadout | null {
  if (!expr || expr.kind !== 'explicit' || !expr.evalExplicit) return null;
  const fn = (x: number) => expr.evalExplicit!(x, params);
  const y0 = fn(x0);
  if (!Number.isFinite(y0)) return null;
  const slope = numericalDerivative(fn, x0);
  if (!Number.isFinite(slope)) return null;

  const tanC = y0 - slope * x0;
  const formatLine = (m: number, c: number) => {
    if (Math.abs(m) < 1e-4) return `y = ${fmtNum(c)}`;
    const mStr = Math.abs(m - 1) < 1e-3 ? 'x' : Math.abs(m + 1) < 1e-3 ? '−x' : `${fmtNum(m)}x`;
    if (Math.abs(c) < 1e-4) return `y = ${mStr}`;
    return `y = ${mStr} ${c > 0 ? '+' : '−'} ${fmtNum(Math.abs(c))}`;
  };

  const normalSlope = Math.abs(slope) < 1e-4 ? null : -1 / slope;
  const normalEq =
    normalSlope === null ? `x = ${fmtNum(x0)}` : formatLine(normalSlope, y0 - normalSlope * x0);

  const { signed, totalArea } = numericalIntegral(fn, Math.min(intA, intB), Math.max(intA, intB));

  return {
    x0,
    y0,
    slope,
    normalSlope,
    tangentEq: formatLine(slope, tanC),
    normalEq,
    signedIntegral: intA <= intB ? signed : -signed,
    totalArea,
  };
}
