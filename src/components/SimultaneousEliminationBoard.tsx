import React, { useMemo, useState } from 'react';
import { CheckCircle2, Hand, HelpCircle, Minus, Plus, Sparkles } from 'lucide-react';
import { MathFormula } from './MathFormula';
import {
  type EliminationMath,
  type ElimStageId,
  fAbs,
  fAdd,
  fIsOne,
  fIsZero,
  fmtFrac,
  fmtVarFrac,
  fNeg,
  fSub,
  type Frac,
  type SystemSpec,
  texConstFrac,
  texFrac,
  texFracAbs,
  texVarFrac,
} from './simultaneousMathEngine';

export interface SimultaneousEliminationBoardProps {
  spec: SystemSpec;
  elimMath: EliminationMath;
  elimStage: ElimStageId;
  elimVar: 'x' | 'y';
  onChangeElimVar: (v: 'x' | 'y') => void;
  onAdvance: (from: ElimStageId) => void;
  onWrong: (msg: string) => void;
  wrongMsg: string | null;
  showHint: boolean;
  onToggleHint: () => void;
  onNextLevel: () => void;
}

export const SimultaneousEliminationBoard: React.FC<SimultaneousEliminationBoardProps> = ({
  spec,
  elimMath,
  elimStage,
  elimVar,
  onChangeElimVar,
  onAdvance,
  onWrong,
  wrongMsg,
  showHint,
  onToggleHint,
  onNextLevel,
}) => {
  const [pickedToken, setPickedToken] = useState<string | null>(null);

  const canElimY = spec.b1 !== 0 && spec.b2 !== 0;
  const canElimX = spec.a1 !== 0 && spec.a2 !== 0;

  const elimStepNum = useMemo(() => {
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

  const eq1IsScaled = elimStepNum >= 2;
  const eq2IsScaled = elimStepNum >= 3;
  const isEliminated = elimStepNum >= 4;

  const dispA1 = eq1IsScaled ? elimMath.sA1 : elimMath.a1;
  const dispB1 = eq1IsScaled ? elimMath.sB1 : elimMath.b1;
  const dispC1 = eq1IsScaled ? elimMath.sC1 : elimMath.c1;

  const dispA2 = eq2IsScaled ? elimMath.sA2 : elimMath.a2;
  const dispB2 = eq2IsScaled ? elimMath.sB2 : elimMath.b2;
  const dispC2 = eq2IsScaled ? elimMath.sC2 : elimMath.c2;

  const actionCue = useMemo(() => {
    const { keepVar, elimVar: ev } = elimMath;
    const eqLabel = elimMath.backEqIdx === 0 ? 'Eq (1)' : 'Eq (2)';
    switch (elimStage) {
      case 'elim_scale_eq1':
        return {
          prefix: 'Multiply Eq (1) by a factor to match',
          tex: `${ev}\\text{-terms}`,
          suffix: '',
          hintTex: `${texFrac(elimMath.k1)} \\times (${elimMath.eq1OrigTex}) \\implies ${elimMath.eq1ScaledTex}`,
        };
      case 'elim_scale_eq2':
        return {
          prefix: 'Now multiply Eq (2) to match',
          tex: `${texVarFrac(elimMath.matchedP1, ev, true)}`,
          suffix: '',
          hintTex: `${texFrac(elimMath.k2)} \\times (${elimMath.eq2OrigTex}) \\implies ${elimMath.eq2ScaledTex}`,
        };
      case 'elim_add_or_sub':
        return {
          prefix: 'Choose Add (+) or Subtract (−) to eliminate',
          tex: ev,
          suffix: '',
          hintTex:
            elimMath.correctOp === 'add'
              ? `\\text{Opposite signs } (${texVarFrac(elimMath.matchedP1, ev, true)}\\text{ and }${texVarFrac(elimMath.matchedP2, ev, true)}) \\implies \\text{Add (+)}`
              : `\\text{Same signs } (${texVarFrac(elimMath.matchedP1, ev, true)}\\text{ and }${texVarFrac(elimMath.matchedP2, ev, true)}) \\implies \\text{Subtract (-)}`,
        };
      case 'elim_divide':
        return {
          prefix: 'Divide both sides by',
          tex: texFrac(elimMath.remCoeff),
          suffix: `to find ${keepVar}`,
          hintTex: `${keepVar} = \\frac{${texFrac(elimMath.remRHS)}}{${texFrac(elimMath.remCoeff)}} = ${texFrac(elimMath.keepVal)}`,
        };
      case 'elim_back_sub':
        return {
          prefix: 'Drag or tap',
          tex: `${keepVar} = ${texFrac(elimMath.keepVal)}`,
          suffix: `into ${eqLabel} to find ${ev}`,
          hintTex: `${texVarFrac(elimMath.backKeepCoeff, keepVar, true)} \\to ${texFrac(elimMath.backKeepCoeff)} \\cdot (${texFrac(elimMath.keepVal)}) = ${texFrac(elimMath.backKnownProduct)}`,
        };
      case 'elim_move_const':
        return {
          prefix: 'Move constant',
          tex: texFrac(elimMath.backKnownProduct),
          suffix: `across = onto ${fmtFrac(elimMath.backRHS)}`,
          hintTex: `${texVarFrac(elimMath.backElimCoeff, ev, true)} = ${texFrac(elimMath.backRHS)} ${texConstFrac(fNeg(elimMath.backKnownProduct), false)} = ${texFrac(elimMath.backAfterMove)}`,
        };
      case 'elim_divide_second':
        return {
          prefix: 'Divide both sides by',
          tex: texFrac(elimMath.backElimCoeff),
          suffix: `to solve for ${ev}`,
          hintTex: `${ev} = \\frac{${texFrac(elimMath.backAfterMove)}}{${texFrac(elimMath.backElimCoeff)}} = ${texFrac(elimMath.elimVal)}`,
        };
      case 'elim_done':
        return {
          prefix: 'Solved by Elimination:',
          tex: `x = ${texFrac(elimMath.xSol)}, \\quad y = ${texFrac(elimMath.ySol)}`,
          suffix: '',
          hintTex: `\\left(${texFrac(elimMath.xSol)},\\; ${texFrac(elimMath.ySol)}\\right)`,
        };
    }
  }, [elimStage, elimMath]);

  // Live MathJax Notebook Steps for Elimination
  const historyTexLines = useMemo(() => {
    const lines: { tag: string; tex: string }[] = [
      { tag: 'Eq (1)', tex: elimMath.eq1OrigTex },
      { tag: 'Eq (2)', tex: elimMath.eq2OrigTex },
    ];

    if (eq1IsScaled && !fIsOne(elimMath.k1)) {
      lines.push({
        tag: `×${fmtFrac(elimMath.k1)} Eq(1)`,
        tex: elimMath.eq1ScaledTex,
      });
    }
    if (eq2IsScaled && !fIsOne(elimMath.k2)) {
      lines.push({
        tag: `×${fmtFrac(elimMath.k2)} Eq(2)`,
        tex: elimMath.eq2ScaledTex,
      });
    }
    if (isEliminated) {
      lines.push({
        tag: elimMath.correctOp === 'add' ? 'Add (+)' : 'Sub (−)',
        tex: `${texVarFrac(elimMath.remCoeff, elimMath.keepVar, true)} = ${texFrac(elimMath.remRHS)}`,
      });
    }
    if (elimStepNum >= 5) {
      lines.push({
        tag: `Find ${elimMath.keepVar}`,
        tex: `${elimMath.keepVar} = ${texFrac(elimMath.keepVal)}`,
      });
    }
    if (elimStepNum >= 6) {
      const prodTex = texFrac(elimMath.backKnownProduct);
      const evTerm = texVarFrac(elimMath.backElimCoeff, elimMath.elimVar, false);
      lines.push({
        tag: `Sub Eq(${elimMath.backEqIdx + 1})`,
        tex: `${prodTex} ${evTerm} = ${texFrac(elimMath.backRHS)}`,
      });
    }
    if (elimStepNum >= 7 && !fIsZero(elimMath.backKnownProduct)) {
      lines.push({
        tag: 'Isolate',
        tex: `${texVarFrac(elimMath.backElimCoeff, elimMath.elimVar, true)} = ${texFrac(elimMath.backAfterMove)}`,
      });
    }
    if (elimStepNum >= 8) {
      lines.push({
        tag: `Find ${elimMath.elimVar}`,
        tex: `${elimMath.elimVar} = ${texFrac(elimMath.elimVal)} \\quad \\checkmark`,
      });
    }
    return lines;
  }, [elimMath, eq1IsScaled, eq2IsScaled, isEliminated, elimStepNum]);

  const handleScalePick = (eqIdx: 0 | 1, chosen: Frac) => {
    const expected = eqIdx === 0 ? elimMath.k1 : elimMath.k2;
    if (chosen.n === expected.n && chosen.d === expected.d) {
      onAdvance(eqIdx === 0 ? 'elim_scale_eq1' : 'elim_scale_eq2');
    } else {
      const targetCoeff = eqIdx === 0 ? elimMath.matchedP1 : elimMath.matchedP2;
      onWrong(
        `Multiplying Eq (${eqIdx + 1}) by ${fmtFrac(chosen)} does not match the ${elimMath.elimVar}-term (${fmtVarFrac(targetCoeff, elimMath.elimVar, true)}). Try another factor.`
      );
    }
  };

  const handleOpPick = (chosenOp: 'add' | 'sub') => {
    if (chosenOp === elimMath.correctOp) {
      onAdvance('elim_add_or_sub');
    } else {
      const p1 = elimMath.matchedP1;
      const p2 = elimMath.matchedP2;
      const wrongRes = chosenOp === 'add' ? fAdd(p1, p2) : fSub(p1, p2);
      const opWord = chosenOp === 'add' ? 'Adding' : 'Subtracting';
      const ruleTip =
        elimMath.correctOp === 'add'
          ? 'Opposite signs → Add (+) to cancel!'
          : 'Same signs → Subtract (−) to cancel!';
      onWrong(
        `${opWord} gives ${fmtVarFrac(wrongRes, elimMath.elimVar, true)} (didn't cancel!). ${ruleTip}`
      );
    }
  };

  const allowDrop = (e: React.DragEvent) => e.preventDefault();
  const onDragStartToken = (token: string) => (e: React.DragEvent) => {
    setPickedToken(token);
    e.dataTransfer.setData('text/plain', token);
    e.dataTransfer.effectAllowed = 'move';
  };

  const activeStepDisplay =
    elimStage === 'elim_done'
      ? 'DONE'
      : `STEP ${Math.min(
          1 +
            (elimStepNum > 1 && !fIsOne(elimMath.k1) ? 1 : 0) +
            (elimStepNum > 2 && !fIsOne(elimMath.k2) ? 1 : 0) +
            (elimStepNum > 3 ? 1 : 0) +
            (elimStepNum > 4 && !fIsOne(elimMath.remCoeff) ? 1 : 0) +
            (elimStepNum > 5 ? 1 : 0) +
            (elimStepNum > 6 && !fIsZero(elimMath.backKnownProduct) ? 1 : 0) +
            (elimStepNum > 7 && !fIsOne(elimMath.backElimCoeff) ? 1 : 0),
          7
        )}`;

  const backEqTag = elimMath.backEqIdx === 0 ? 'Eq (1)' : 'Eq (2)';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      {/* LEFT: INTERACTIVE COLUMN-ALIGNED ELIMINATION BOARD (8 COLS) */}
      <div className="lg:col-span-8 space-y-3.5">
        {/* 1-Line Action Prompt + Target Variable Selector */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 rounded-lg bg-emerald-400 text-slate-950 text-xs font-black flex items-center gap-1 whitespace-nowrap">
              <Hand className="w-3.5 h-3.5" />
              <span>{activeStepDisplay}</span>
            </span>
            <div className="text-sm sm:text-base font-black text-white flex flex-wrap items-center gap-1.5">
              <span>{actionCue.prefix}</span>
              <span className="px-2 py-0.5 rounded-lg bg-white/[0.07] border border-cyan-400/30 text-cyan-200">
                <MathFormula tex={actionCue.tex} />
              </span>
              {actionCue.suffix && <span>{actionCue.suffix}</span>}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Variable to eliminate toggle */}
            {canElimX && canElimY && (
              <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-white/[0.06] border border-white/10 text-xs">
                <button
                  type="button"
                  onClick={() => onChangeElimVar('y')}
                  className={`px-2 py-1 rounded-md font-bold cursor-pointer transition-colors whitespace-nowrap ${
                    elimVar === 'y'
                      ? 'bg-amber-400 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Eliminate y
                </button>
                <button
                  type="button"
                  onClick={() => onChangeElimVar('x')}
                  className={`px-2 py-1 rounded-md font-bold cursor-pointer transition-colors whitespace-nowrap ${
                    elimVar === 'x'
                      ? 'bg-cyan-400 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Eliminate x
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onToggleHint}
              className="px-2.5 py-1 rounded-lg bg-white/[0.07] hover:bg-white/[0.14] text-xs font-bold text-cyan-300 flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Hint</span>
            </button>
            {elimStage !== 'elim_done' && (
              <button
                type="button"
                onClick={() => onAdvance(elimStage)}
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

        {/* STACKED COLUMN-ALIGNED ELIMINATION EQUATION BOARD */}
        <div className="rounded-2xl bg-[#070b15] border border-white/10 p-4 sm:p-5 space-y-4">
          {/* STAGE 1-4: STACKED EQUATIONS FOR SCALING & ELIMINATING */}
          {elimStepNum <= 4 && (
            <div className="space-y-3">
              {/* Equation (1) Row */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5 text-lg sm:text-xl font-black">
                  <span className="text-xs font-sans font-extrabold px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 min-w-[54px] text-center">
                    {eq1IsScaled && !fIsOne(elimMath.k1)
                      ? `×${fmtFrac(elimMath.k1)} (1)`
                      : 'Eq (1)'}
                  </span>

                  {/* x-term */}
                  <span
                    className={`px-2.5 py-1 rounded-xl border transition-colors ${
                      elimVar === 'x'
                        ? isEliminated
                          ? 'bg-slate-800/60 border-slate-700 text-slate-500 line-through'
                          : 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                        : 'bg-white/[0.04] border-white/10 text-cyan-200'
                    }`}
                  >
                    <MathFormula tex={texVarFrac(dispA1, 'x', true) || '0x'} />
                  </span>

                  {/* y-term */}
                  <span
                    className={`px-2.5 py-1 rounded-xl border transition-colors ${
                      elimVar === 'y'
                        ? isEliminated
                          ? 'bg-slate-800/60 border-slate-700 text-slate-500 line-through'
                          : 'bg-amber-500/20 border-amber-400/60 text-amber-200'
                        : 'bg-white/[0.04] border-white/10 text-amber-200'
                    }`}
                  >
                    <MathFormula tex={texVarFrac(dispB1, 'y', false) || '+ 0y'} />
                  </span>

                  <span className="text-slate-400">
                    <MathFormula tex="=" />
                  </span>

                  <span className="px-2.5 py-1 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300">
                    <MathFormula tex={texFrac(dispC1)} />
                  </span>
                </div>

                {/* Multiplier Picker for Eq (1) */}
                {elimStage === 'elim_scale_eq1' && (
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-slate-400 mr-1">Multiply Eq (1):</span>
                    {elimMath.scale1Choices.map((factor) => (
                      <button
                        key={`${factor.n}/${factor.d}`}
                        type="button"
                        onClick={() => handleScalePick(0, factor)}
                        className="px-3 py-1.5 rounded-xl bg-amber-400/20 hover:bg-amber-400 hover:text-slate-950 border border-amber-400/70 text-amber-200 text-xs font-black cursor-pointer transition-colors"
                      >
                        × {fmtFrac(factor)}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Equation (2) Row */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5 text-lg sm:text-xl font-black">
                  <span className="text-xs font-sans font-extrabold px-2 py-0.5 rounded-md bg-cyan-500/20 text-cyan-300 min-w-[54px] text-center">
                    {eq2IsScaled && !fIsOne(elimMath.k2)
                      ? `×${fmtFrac(elimMath.k2)} (2)`
                      : 'Eq (2)'}
                  </span>

                  {/* x-term */}
                  <span
                    className={`px-2.5 py-1 rounded-xl border transition-colors ${
                      elimVar === 'x'
                        ? isEliminated
                          ? 'bg-slate-800/60 border-slate-700 text-slate-500 line-through'
                          : 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                        : 'bg-white/[0.04] border-white/10 text-cyan-200'
                    }`}
                  >
                    <MathFormula tex={texVarFrac(dispA2, 'x', true) || '0x'} />
                  </span>

                  {/* y-term */}
                  <span
                    className={`px-2.5 py-1 rounded-xl border transition-colors ${
                      elimVar === 'y'
                        ? isEliminated
                          ? 'bg-slate-800/60 border-slate-700 text-slate-500 line-through'
                          : 'bg-amber-500/20 border-amber-400/60 text-amber-200'
                        : 'bg-white/[0.04] border-white/10 text-amber-200'
                    }`}
                  >
                    <MathFormula tex={texVarFrac(dispB2, 'y', false) || '+ 0y'} />
                  </span>

                  <span className="text-slate-400">
                    <MathFormula tex="=" />
                  </span>

                  <span className="px-2.5 py-1 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300">
                    <MathFormula tex={texFrac(dispC2)} />
                  </span>
                </div>

                {/* Multiplier Picker for Eq (2) */}
                {elimStage === 'elim_scale_eq2' && (
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-slate-400 mr-1">Multiply Eq (2):</span>
                    {elimMath.scale2Choices.map((factor) => (
                      <button
                        key={`${factor.n}/${factor.d}`}
                        type="button"
                        onClick={() => handleScalePick(1, factor)}
                        className="px-3 py-1.5 rounded-xl bg-cyan-400/20 hover:bg-cyan-400 hover:text-slate-950 border border-cyan-400/70 text-cyan-200 text-xs font-black cursor-pointer transition-colors"
                      >
                        × {fmtFrac(factor)}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* ADD OR SUBTRACT ACTION BAR */}
              {elimStage === 'elim_add_or_sub' && (
                <div className="pt-3 border-t-2 border-dashed border-cyan-400/40 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs font-bold text-slate-300 flex flex-wrap items-center gap-1.5">
                    <span>Matched column:</span>
                    <span className="text-amber-300 font-black">
                      <MathFormula
                        tex={`${texVarFrac(elimMath.matchedP1, elimVar, true)} \\;\\text{and}\\; ${texVarFrac(elimMath.matchedP2, elimVar, true)}`}
                      />
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpPick('add')}
                      className="px-4 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-400 hover:text-slate-950 border-2 border-emerald-400 text-emerald-200 text-xs font-black flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Equations (+)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpPick('sub')}
                      className="px-4 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-400 hover:text-slate-950 border-2 border-amber-400 text-amber-200 text-xs font-black flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Minus className="w-4 h-4" />
                      <span>Subtract Equations (−)</span>
                    </button>
                  </div>
                </div>
              )}

              {/* RESULT ROW AFTER ELIMINATION (DIVIDE STEP) */}
              {elimStage === 'elim_divide' && (
                <div className="pt-3 border-t-2 border-emerald-400/50 flex flex-wrap items-center gap-2.5 text-lg sm:text-xl font-black">
                  <span className="text-xs font-sans font-extrabold px-2 py-0.5 rounded-md bg-emerald-500/25 text-emerald-300">
                    {elimMath.correctOp === 'add' ? 'Added (+)' : 'Sub (−)'}
                  </span>
                  <span className="text-xs font-sans font-bold text-slate-400">
                    ({elimVar} cancelled → 0)
                  </span>
                  <button
                    type="button"
                    draggable
                    onDragStart={onDragStartToken('elim_div')}
                    onClick={() => onAdvance('elim_divide')}
                    className="px-3 py-1 rounded-xl bg-amber-400 text-slate-950 border-2 border-white cursor-grab"
                  >
                    <MathFormula tex={texFrac(elimMath.remCoeff)} />
                  </button>
                  <span className="text-cyan-200">
                    <MathFormula tex={elimMath.keepVar} />
                  </span>
                  <span className="text-slate-400">
                    <MathFormula tex="=" />
                  </span>
                  <button
                    type="button"
                    onDragOver={allowDrop}
                    onDrop={(e) => {
                      e.preventDefault();
                      onAdvance('elim_divide');
                    }}
                    onClick={() => onAdvance('elim_divide')}
                    className="px-3.5 py-1 rounded-xl bg-emerald-500/25 border-2 border-dashed border-emerald-300 text-emerald-200 hover:bg-emerald-500/40 cursor-pointer"
                  >
                    <MathFormula tex={texFrac(elimMath.remRHS)} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onAdvance('elim_divide')}
                    className="ml-1 px-3 py-1.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-sans font-black cursor-pointer flex items-center gap-1"
                  >
                    <MathFormula tex={`\\div ${texFrac(elimMath.remCoeff)}`} />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* STAGE 5: BACK-SUBSTITUTE FOUND VARIABLE INTO EQ (1) OR EQ (2) */}
          {elimStage === 'elim_back_sub' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2.5 text-lg sm:text-xl font-black">
                <span className="text-xs font-sans font-extrabold px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300">
                  {backEqTag}
                </span>

                {elimMath.keepVar === 'x' ? (
                  <>
                    {!fIsOne(elimMath.backKeepCoeff) && (
                      <span className="text-cyan-200">
                        <MathFormula tex={texFrac(elimMath.backKeepCoeff)} />
                      </span>
                    )}
                    <button
                      type="button"
                      onDragOver={allowDrop}
                      onDrop={(e) => {
                        e.preventDefault();
                        onAdvance('elim_back_sub');
                      }}
                      onClick={() => onAdvance('elim_back_sub')}
                      className={`px-3.5 py-1 rounded-xl border-2 border-dashed cursor-pointer transition-all ${
                        pickedToken === 'keepVal'
                          ? 'bg-emerald-400/35 border-emerald-200 text-white scale-105'
                          : 'bg-cyan-500/25 border-cyan-300 text-cyan-100 hover:bg-cyan-500/40'
                      }`}
                    >
                      <MathFormula tex="x" />
                    </button>
                    <span className="text-amber-200">
                      <MathFormula tex={texVarFrac(elimMath.backElimCoeff, 'y', false)} />
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-cyan-200">
                      <MathFormula tex={texVarFrac(elimMath.backElimCoeff, 'x', true)} />
                    </span>
                    <span className="text-amber-200">
                      <MathFormula
                        tex={`${elimMath.backKeepCoeff.n < 0 ? '-' : '+'} ${fIsOne(fAbs(elimMath.backKeepCoeff)) ? '' : texFracAbs(elimMath.backKeepCoeff)}`}
                      />
                    </span>
                    <button
                      type="button"
                      onDragOver={allowDrop}
                      onDrop={(e) => {
                        e.preventDefault();
                        onAdvance('elim_back_sub');
                      }}
                      onClick={() => onAdvance('elim_back_sub')}
                      className={`px-3.5 py-1 rounded-xl border-2 border-dashed cursor-pointer transition-all ${
                        pickedToken === 'keepVal'
                          ? 'bg-emerald-400/35 border-emerald-200 text-white scale-105'
                          : 'bg-amber-500/25 border-amber-300 text-amber-100 hover:bg-amber-500/40'
                      }`}
                    >
                      <MathFormula tex="y" />
                    </button>
                  </>
                )}

                <span className="text-slate-400">
                  <MathFormula tex="=" />
                </span>
                <span className="text-emerald-300">
                  <MathFormula tex={texFrac(elimMath.backRHS)} />
                </span>
              </div>

              <div className="pt-3 border-t border-white/10 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  draggable
                  onDragStart={onDragStartToken('keepVal')}
                  onClick={() => onAdvance('elim_back_sub')}
                  className="px-4 py-1.5 rounded-xl bg-emerald-400 text-slate-950 border-2 border-white cursor-grab shadow-lg shadow-emerald-500/25 hover:scale-105 transition-transform font-black text-base"
                >
                  <MathFormula tex={`${elimMath.keepVar} = ${texFrac(elimMath.keepVal)}`} />
                </button>
                <span className="text-xs font-bold text-slate-300">
                  ↑ Drag or tap into {backEqTag} above to find {elimMath.elimVar}
                </span>
              </div>
            </div>
          )}

          {/* STAGE 6: MOVE KNOWN CONSTANT ACROSS = */}
          {elimStage === 'elim_move_const' && (
            <div className="flex flex-wrap items-center gap-2.5 text-lg sm:text-xl font-black">
              <span className="text-xs font-sans font-extrabold px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300">
                {backEqTag}
              </span>
              <button
                type="button"
                draggable
                onDragStart={onDragStartToken('move_known')}
                onClick={() => setPickedToken('move_known')}
                className={`px-3 py-1 rounded-xl border-2 cursor-grab transition-all ${
                  pickedToken === 'move_known'
                    ? 'bg-amber-400 text-slate-950 border-white scale-105'
                    : 'bg-amber-500/25 border-amber-400 text-amber-200 hover:bg-amber-500/40'
                }`}
              >
                <MathFormula tex={texFrac(elimMath.backKnownProduct)} />
              </button>
              <span className="px-2.5 py-1 rounded-xl bg-cyan-500/15 border border-cyan-400/30 text-cyan-200">
                <MathFormula tex={texVarFrac(elimMath.backElimCoeff, elimMath.elimVar, false)} />
              </span>
              <span className="text-slate-400">
                <MathFormula tex="=" />
              </span>
              <button
                type="button"
                onDragOver={allowDrop}
                onDrop={(e) => {
                  e.preventDefault();
                  onAdvance('elim_move_const');
                }}
                onClick={() => onAdvance('elim_move_const')}
                className="px-3.5 py-1 rounded-xl bg-emerald-500/25 border-2 border-dashed border-emerald-300 text-emerald-200 hover:bg-emerald-500/40 cursor-pointer"
              >
                <MathFormula tex={texFrac(elimMath.backRHS)} />
              </button>
            </div>
          )}

          {/* STAGE 7: DIVIDE BY SECOND COEFFICIENT */}
          {elimStage === 'elim_divide_second' && (
            <div className="flex flex-wrap items-center gap-2.5 text-lg sm:text-xl font-black">
              <span className="text-xs font-sans font-extrabold px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300">
                {backEqTag}
              </span>
              <button
                type="button"
                draggable
                onDragStart={onDragStartToken('div_second')}
                onClick={() => onAdvance('elim_divide_second')}
                className="px-3 py-1 rounded-xl bg-amber-400 text-slate-950 border-2 border-white cursor-grab"
              >
                <MathFormula tex={texFrac(elimMath.backElimCoeff)} />
              </button>
              <span className="text-amber-200">
                <MathFormula tex={elimMath.elimVar} />
              </span>
              <span className="text-slate-400">
                <MathFormula tex="=" />
              </span>
              <button
                type="button"
                onDragOver={allowDrop}
                onDrop={(e) => {
                  e.preventDefault();
                  onAdvance('elim_divide_second');
                }}
                onClick={() => onAdvance('elim_divide_second')}
                className="px-3.5 py-1 rounded-xl bg-emerald-500/25 border-2 border-dashed border-emerald-300 text-emerald-200 hover:bg-emerald-500/40 cursor-pointer"
              >
                <MathFormula tex={texFrac(elimMath.backAfterMove)} />
              </button>
              <button
                type="button"
                onClick={() => onAdvance('elim_divide_second')}
                className="ml-1 px-3 py-1.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-sans font-black cursor-pointer flex items-center gap-1"
              >
                <MathFormula tex={`\\div ${texFrac(elimMath.backElimCoeff)}`} />
              </button>
            </div>
          )}

          {/* STAGE 8: DONE & VERIFIED */}
          {elimStage === 'elim_done' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5 text-emerald-300 text-lg sm:text-xl font-black">
                  <CheckCircle2 className="w-6 h-6 shrink-0" />
                  <MathFormula
                    tex={`x = ${texFrac(elimMath.xSol)}, \\quad y = ${texFrac(elimMath.ySol)}`}
                  />
                </div>
                <button
                  type="button"
                  onClick={onNextLevel}
                  className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 text-xs font-sans font-black flex items-center gap-1.5 cursor-pointer shadow-md"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Next Level</span>
                </button>
              </div>
              <div className="pt-2 border-t border-white/10 flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-300">
                <span className="flex items-center gap-1.5">
                  <span className="text-amber-300 font-bold">Check Eq (1):</span>
                  <MathFormula tex={`${elimMath.eq1OrigTex} \\;\\checkmark`} />
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="text-cyan-300 font-bold">Check Eq (2):</span>
                  <MathFormula tex={`${elimMath.eq2OrigTex} \\;\\checkmark`} />
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* RIGHT: MATHJAX ELIMINATION NOTEBOOK TRAIL (4 COLS — ZERO SCROLLBARS) */}
      <div className="lg:col-span-4 rounded-2xl bg-[#070b15] border border-white/10 p-3.5 space-y-2">
        <div className="flex items-center justify-between border-b border-white/10 pb-2">
          <span className="text-xs font-bold text-emerald-300">
            Elimination Notebook Steps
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
                    ? 'bg-emerald-500/15 border border-emerald-400/40 text-white font-black'
                    : 'text-slate-300'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-[11px] font-sans font-bold text-slate-500 w-4 shrink-0 tabular-nums">
                    {i + 1}.
                  </span>
                  <MathFormula tex={item.tex} />
                </div>
                <span className="text-[10px] font-sans font-bold text-emerald-300 shrink-0">
                  {item.tag}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
