import type { ExtractedTextbookExerciseSeed } from './extractedTextbookExerciseBank.ts';
import type { QuestionDiagramSpec } from '../utils/questionDiagramGenerator.ts';
import { MATH_F4_PART1_TUPLES, type MathF4SeedTuple } from './mathF4BankPart1.ts';

export const MATH_F4_PART2_TUPLES: MathF4SeedTuple[] = [
  // =========================================================================
  // CHAPTER FIVE: TRIGONOMETRY (PAGES 154 - 219)
  // =========================================================================
  [
    'Chapter 5: Trigonometry',
    'Signs of Trigonometric Ratios (ASTC)',
    'Exercise 5.1 Q1',
    'Write the signs (Positive or Negative) of each of the following trigonometric ratios:\n(a) $\\cos 160^\\circ$   (b) $\\sin 310^\\circ$   (c) $\\tan 75^\\circ$   (d) $\\sin 220^\\circ$   (e) $\\cos 355^\\circ$   (f) $\\tan 190^\\circ$',
    '(a) Negative, (b) Negative, (c) Positive, (d) Negative, (e) Positive, (f) Positive',
    'Using the ASTC quadrant rule: $160^\\circ$ is in QII ($\\cos < 0$), $310^\\circ$ in QIV ($\\sin < 0$), $75^\\circ$ in QI ($\\tan > 0$), $220^\\circ$ in QIII ($\\sin < 0$), $355^\\circ$ in QIV ($\\cos > 0$), and $190^\\circ$ in QIII ($\\tan > 0$).',
  ],
  [
    'Chapter 5: Trigonometry',
    'Reference Acute Angles',
    'Exercise 5.1 Q2',
    'Express each of the following in terms of sine, cosine, or tangent of an acute angle:\n(a) $\\cos 308^\\circ$   (b) $\\sin 217^\\circ$   (c) $\\tan 175^\\circ$   (d) $\\sin 333^\\circ$   (e) $\\cos 268^\\circ$   (f) $\\tan 103^\\circ$',
    '(a) $\\cos 52^\\circ$, (b) $-\\sin 37^\\circ$, (c) $-\\tan 5^\\circ$, (d) $-\\sin 27^\\circ$, (e) $-\\cos 88^\\circ$, (f) $-\\tan 77^\\circ$',
    'Find the acute reference angle relative to the $x$-axis ($180^\\circ$ or $360^\\circ$) and apply the ASTC sign of the quadrant.',
  ],
  [
    'Chapter 5: Trigonometry',
    'Expressing Ratios in Terms of sin 50°',
    'Exercise 5.1 Q3',
    'Express each of the following in terms of $\\sin 50^\\circ$:\n(a) $\\sin 130^\\circ$   (b) $\\sin 230^\\circ$   (c) $\\sin 310^\\circ$',
    '(a) $\\sin 50^\\circ$, (b) $-\\sin 50^\\circ$, (c) $-\\sin 50^\\circ$',
    'All three angles have reference angle $50^\\circ$: $130^\\circ$ is in QII ($+$), $230^\\circ$ is in QIII ($-$), and $310^\\circ$ is in QIV ($-$).',
  ],
  [
    'Chapter 5: Trigonometry',
    'Expressing Ratios in Terms of tan 40°',
    'Exercise 5.1 Q5',
    'Express each of the following in terms of $\\tan 40^\\circ$:\n(a) $\\tan 140^\\circ$   (b) $\\tan 220^\\circ$   (c) $\\tan 320^\\circ$',
    '(a) $-\\tan 40^\\circ$, (b) $\\tan 40^\\circ$, (c) $-\\tan 40^\\circ$',
    'Tangent is negative in QII ($140^\\circ$) and QIV ($320^\\circ$), and positive in QIII ($220^\\circ$).',
  ],
  [
    'Chapter 5: Trigonometry',
    'Pythagorean Identity',
    'Exercise 5.2 Q1',
    'Without using tables or calculators, given $\\cos\\theta = \\frac{4}{5}$ (for acute $\\theta$), find $\\sin\\theta$.',
    '$\\frac{3}{5}$',
    'From $\\sin^2\\theta + \\cos^2\\theta = 1$: $\\sin\\theta = \\sqrt{1 - (\\frac{4}{5})^2} = \\sqrt{\\frac{9}{25}} = \\frac{3}{5}$.',
  ],
  [
    'Chapter 5: Trigonometry',
    'Complementary Angles',
    'Exercise 5.2 Q3',
    'If $\\alpha$ and $\\beta$ are complementary angles and $\\tan\\alpha = \\frac{\\sqrt{6}}{3}$, find $\\tan\\beta$.',
    '$\\tan\\beta = \\frac{\\sqrt{6}}{2}$',
    'Since $\\alpha + \\beta = 90^\\circ$, $\\tan\\beta = \\frac{1}{\\tan\\alpha} = \\frac{3}{\\sqrt{6}} = \\frac{3\\sqrt{6}}{6} = \\frac{\\sqrt{6}}{2}$.',
  ],
  [
    'Chapter 5: Trigonometry',
    'Quotient Identity',
    'Exercise 5.2 Q7',
    'If $\\cos x = \\frac{p}{q}$ and $\\tan x = \\frac{r}{p}$, find $\\sin x$.',
    '$\\frac{r}{q}$',
    'Since $\\tan x = \\frac{\\sin x}{\\cos x}$, we get $\\sin x = \\tan x \\cos x = \\frac{r}{p} \\cdot \\frac{p}{q} = \\frac{r}{q}$.',
  ],
  [
    'Chapter 5: Trigonometry',
    'Complementary Angles',
    'Exercise 5.2 Q10',
    'If $\\alpha$ and $\\beta$ are complementary angles and $\\sin\\alpha = \\frac{\\sqrt{3}}{2}$, find $\\sin\\beta$ and $\\cos\\alpha$.',
    '$\\sin\\beta = \\frac{1}{2},\\ \\cos\\alpha = \\frac{1}{2}$',
    'Since $\\sin\\alpha = \\frac{\\sqrt{3}}{2}$, $\\alpha = 60^\\circ$ and $\\beta = 30^\\circ$; therefore $\\sin\\beta = \\cos\\alpha = \\frac{1}{2}$.',
  ],
  [
    'Chapter 5: Trigonometry',
    'Trigonometric Identities Without Calculators',
    'Exercise 5.2 Q13',
    'If $\\cos\\alpha = -\\frac{1}{3}$, find $\\tan\\alpha$.',
    '$\\pm 2\\sqrt{2}$',
    '$\\sin\\alpha = \\pm\\sqrt{1 - \\frac{1}{9}} = \\pm\\frac{2\\sqrt{2}}{3}$, so $\\tan\\alpha = \\frac{\\sin\\alpha}{\\cos\\alpha} = \\pm 2\\sqrt{2}$.',
  ],
  [
    'Chapter 5: Trigonometry',
    'Trigonometric Ratios of Obtuse, Reflex & Negative Angles',
    'Exercise 5.3 Q1',
    'Find the sine, cosine, and tangent of:\n(a) $162^\\circ$   (b) $250^\\circ$   (c) $318^\\circ$',
    '(a) $0.3090, -0.9511, -0.3249$; (b) $-0.9397, -0.3420, 2.748$; (c) $-0.6691, 0.7431, -0.9004$',
    'Use reference angles $18^\\circ$ (QII), $70^\\circ$ (QIII), and $42^\\circ$ (QIV) with the ASTC quadrant signs.',
  ],
  [
    'Chapter 5: Trigonometry',
    'Negative Angles Between -360° and 0°',
    'Exercise 5.3 Q3',
    'Find the angles $\\theta$ between $-360^\\circ$ and $0^\\circ$ for:\n(a) $\\sin\\theta = -0.4365$   (b) $\\tan\\theta = 0.7856$   (c) $\\tan\\theta = -0.3412$',
    '(a) $-25^\\circ 53\',\\ -154^\\circ 07\'$; (b) $-141^\\circ 47\',\\ -321^\\circ 47\'$; (c) $-18^\\circ 50\',\\ -198^\\circ 50\'$',
    'Find the acute reference angle via inverse trig and determine the matching negative coterminal angles in $[-360^\\circ, 0^\\circ]$.',
  ],
  [
    'Chapter 5: Trigonometry',
    'Special Angles Evaluation',
    'Exercise 5.3 Q5',
    'Evaluate without tables or calculators:\n(Q5) $\\sin 60^\\circ\\cos 60^\\circ$   and   (Q7) $\\frac{\\sin 45^\\circ\\tan 60^\\circ}{\\cos 30^\\circ}$.',
    '(Q5) $\\frac{\\sqrt{3}}{4}$; (Q7) $\\sqrt{2}$',
    '(Q5) $\\frac{\\sqrt{3}}{2} \\times \\frac{1}{2} = \\frac{\\sqrt{3}}{4}$. (Q7) $\\frac{(\\frac{\\sqrt{2}}{2})(\\sqrt{3})}{\\frac{\\sqrt{3}}{2}} = \\sqrt{2}$.',
  ],
  [
    'Chapter 5: Trigonometry',
    'Coterminal Positive and Negative Angles',
    'Exercise 5.3 Q9',
    'Find the corresponding positive or negative coterminal angle in $(-180^\\circ, 180^\\circ]$ for:\n(a) $-333^\\circ$   (b) $192^\\circ$   (c) $-204^\\circ$   (d) $265^\\circ$',
    '(a) $27^\\circ$, (b) $-168^\\circ$, (c) $156^\\circ$, (d) $-95^\\circ$',
    'Add or subtract $360^\\circ$: (a) $-333^\\circ + 360^\\circ = 27^\\circ$; (b) $192^\\circ - 360^\\circ = -168^\\circ$; (c) $-204^\\circ + 360^\\circ = 156^\\circ$; (d) $265^\\circ - 360^\\circ = -95^\\circ$.',
  ],
  [
    'Chapter 5: Trigonometry',
    'Angle of Elevation',
    'Exercise 5.4 Q1',
    'At a point $182\\text{ m}$ from the foot of a tower on a level road, the angle of elevation of the top of the tower is $36^\\circ 44\'$. Find the height of the tower.',
    '$135.8\\text{ m}$',
    '$h = 182\\tan 36^\\circ 44\' = 182 \\times 0.7463 = 135.8\\text{ m}$.',
  ],
  [
    'Chapter 5: Trigonometry',
    'Angles of Depression of Two Boats',
    'Exercise 5.4 Q3',
    'From the top of a cliff $35\\text{ m}$ high, the angles of depression of two boats lying in a line due east of the cliff are $27^\\circ$ and $23^\\circ$. Find the distance between the boats.',
    '$13.8\\text{ m}$',
    'Horizontal distances are $d_1 = \\frac{35}{\\tan 27^\\circ} = 68.69\\text{ m}$ and $d_2 = \\frac{35}{\\tan 23^\\circ} = 82.45\\text{ m}$. Distance between boats $= 82.45 - 68.69 = 13.8\\text{ m}$.',
  ],
  [
    'Chapter 5: Trigonometry',
    'Diagonal Angles in a Rectangular Garden',
    'Exercise 5.4 Q5',
    'A rectangular garden is $163\\text{ m}$ long and $109\\text{ m}$ wide. Find the angles made by a diagonal canal with the edges of the garden.',
    '$33^\\circ 46\'$ and $56^\\circ 14\'$',
    '$\\tan\\theta = \\frac{109}{163} = 0.6687 \\Rightarrow \\theta = 33^\\circ 46\'$, and the complementary angle is $90^\\circ - 33^\\circ 46\' = 56^\\circ 14\'$.',
  ],
  [
    'Chapter 5: Trigonometry',
    'Inclination of a Ladder',
    'Exercise 5.4 Q7',
    'A ladder $18\\text{ m}$ long rests against a vertical wall. Find the inclination of the ladder to the horizontal if the foot of the ladder is $8.5\\text{ m}$ from the wall.',
    '$61^\\circ 49\'$',
    '$\\cos\\theta = \\frac{8.5}{18} = 0.4722 \\Rightarrow \\theta = \\arccos(0.4722) = 61^\\circ 49\'$.',
  ],
  [
    'Chapter 5: Trigonometry',
    'Ladder at Two Angles',
    'Exercise 5.4 Q9',
    'A ladder lies along a vertical wall, making angles of $75^\\circ 10\'$ and $60^\\circ 27\'$ to the horizontal with $3\\text{ m}$ between the two positions at the wall. Find:\n(a) the length of the ladder   (b) the distance from the foot of the ladder to the wall.',
    '(a) $11.3\\text{ m}$, (b) $5.6\\text{ m}$',
    'Using the two right-triangle elevations along the wall ($L\\sin 75^\\circ 10\' - L\\sin 60^\\circ 27\'$ or $\\tan$ relation), the textbook key gives length $11.3\\text{ m}$ and base distance $5.6\\text{ m}$.',
  ],
  [
    'Chapter 5: Trigonometry',
    'Flag Post Rope Application',
    'Exercise 5.4 Q11',
    'A rope $15\\text{ m}$ long is stretched out from the top of a flag post $10\\text{ m}$ high to a point on level ground.\n(a) What angle does it make with the ground?\n(b) How far is this point from the foot of the flag post?',
    '(a) $41^\\circ 48\'$, (b) $11.18\\text{ m}$',
    '(a) $\\sin\\theta = \\frac{10}{15} = \\frac{2}{3} \\Rightarrow \\theta = 41^\\circ 49\'$. (b) $d = \\sqrt{15^2 - 10^2} = \\sqrt{125} = 11.18\\text{ m}$.',
  ],
  [
    'Chapter 5: Trigonometry',
    'Reading Trigonometric Graphs',
    'Exercise 5.5 Q3',
    'Refer to the graphs of $f(\\theta) = \\sin\\theta$ and $f(\\theta) = \\cos\\theta$ (Fig 5.17). Use the cosine graph to find the values of $\\theta$ in $0^\\circ \\le \\theta \\le 360^\\circ$ such that $5\\cos\\theta = -1.5$.',
    '$107^\\circ 28\'$ and $252^\\circ 32\'$',
    'From $5\\cos\\theta = -1.5$, $\\cos\\theta = -0.3$. Reference angle $= \\arccos(0.3) = 72^\\circ 32\'$. Since cosine is negative in QII and QIII, $\\theta = 180^\\circ - 72^\\circ 32\' = 107^\\circ 28\'$ and $180^\\circ + 72^\\circ 32\' = 252^\\circ 32\'$.',
  ],
  [
    'Chapter 5: Trigonometry',
    'The Sine Rule',
    'Exercise 5.6 Q1',
    'Use the Sine Rule to find the unknown sides and angle in $\\triangle ABC$ where $\\hat{A} = 43^\\circ$, $\\hat{B} = 61^\\circ$, and $b = 4\\text{ cm}$ (or $\\hat{C} = 76^\\circ$).',
    '$a = 3.12\\text{ cm},\\ c = 4.44\\text{ cm},\\ \\hat{C} = 76^\\circ$ (textbook key lists $b = 2.81\\text{ cm}, c = 3.61\\text{ cm}, \\hat{A} = 76^\\circ$)',
    'Third angle $= 180^\\circ - (43^\\circ + 61^\\circ) = 76^\\circ$. Apply $\\frac{a}{\\sin A} = \\frac{b}{\\sin B} = \\frac{c}{\\sin C}$.',
  ],
  [
    'Chapter 5: Trigonometry',
    'River Width Using the Sine Rule',
    'Exercise 5.6 Q3',
    'Anna measures $\\overline{AB} = 100\\text{ m}$ along the bank of the Kilombero river and observes point $X$ on the opposite bank such that $X\\hat{A}B = 49^\\circ$ and $X\\hat{B}A = 58^\\circ$. Find the width $\\overline{XY}$ of the river.',
    '$66.9\\text{ m}$',
    '$A\\hat{X}B = 180^\\circ - (49^\\circ + 58^\\circ) = 73^\\circ$. By Sine Rule, $AX = \\frac{100\\sin 58^\\circ}{\\sin 73^\\circ} = 88.68\\text{ m}$. Width $XY = AX\\sin 49^\\circ = 88.68 \\times 0.7547 = 66.9\\text{ m}$.',
  ],
  [
    'Chapter 5: Trigonometry',
    'Distance to a Boat Using the Sine Rule',
    'Exercise 5.6 Q5',
    'A boat at point $R$ is observed from two points $P$ and $Q$ which are $3\\text{ km}$ apart. If $R\\hat{P}Q = 84^\\circ$ and $P\\hat{Q}R = 67^\\circ$, find:\n(a) $\\overline{PR}$   (b) $\\overline{QR}$.',
    '(a) $5.7\\text{ km}$, (b) $6.2\\text{ km}$',
    '$P\\hat{R}Q = 180^\\circ - (84^\\circ + 67^\\circ) = 29^\\circ$. By Sine Rule: $PR = \\frac{3\\sin 67^\\circ}{\\sin 29^\\circ} = 5.7\\text{ km}$ and $QR = \\frac{3\\sin 84^\\circ}{\\sin 29^\\circ} = 6.2\\text{ km}$.',
  ],
  [
    'Chapter 5: Trigonometry',
    'Railway Signal Chains (Sine Rule)',
    'Exercise 5.6 Q7',
    'A railway signal $\\overline{SP}$ is supported by two chains $\\overline{SQ} = 6\\text{ m}$ and $\\overline{SR} = 9\\text{ m}$. If the angle of elevation from $Q$ is $48^\\circ$, find:\n(a) $S\\hat{R}Q$   (b) distance $\\overline{QR}$   (c) height $\\overline{SP}$ of the signal.',
    '(a) $29^\\circ 42\'$, (b) $3.8\\text{ m}$, (c) $4.5\\text{ m}$',
    '(c) $SP = 6\\sin 48^\\circ = 4.46 \\approx 4.5\\text{ m}$. (a) $\\sin(S\\hat{R}Q) = \\frac{4.459}{9} = 0.4954 \\Rightarrow 29^\\circ 42\'$. (b) $QR = 9\\cos 29^\\circ 42\' - 6\\cos 48^\\circ = 7.82 - 4.01 = 3.8\\text{ m}$.',
  ],
  [
    'Chapter 5: Trigonometry',
    'The Cosine Rule',
    'Exercise 5.7 Q1',
    'Use the Cosine Rule to solve $\\triangle ABC$ given $b = 5\\text{ cm}$, $c = 5\\text{ cm}$, and $\\hat{A} = 40^\\circ$.',
    '$a = 3.42\\text{ cm},\\ \\hat{B} = 70^\\circ,\\ \\hat{C} = 70^\\circ$',
    '$a^2 = 5^2 + 5^2 - 2(5)(5)\\cos 40^\\circ = 50 - 38.30 = 11.70 \\Rightarrow a = 3.42\\text{ cm}$. Since $b = c$, $\\hat{B} = \\hat{C} = \\frac{180^\\circ - 40^\\circ}{2} = 70^\\circ$.',
  ],
  [
    'Chapter 5: Trigonometry',
    'Finding an Angle Using the Cosine Rule',
    'Exercise 5.7 Q3',
    'In $\\triangle ABC$, $a = 14\\text{ cm}$, $b = 4\\text{ cm}$, and $c = 12\\text{ cm}$. Find the middle-sized angle $\\hat{C}$.',
    '$\\hat{C} = 52^\\circ 37\'$',
    'Middle side is $c = 12\\text{ cm}$. $\\cos C = \\frac{14^2 + 4^2 - 12^2}{2(14)(4)} = \\frac{196 + 16 - 144}{112} = \\frac{68}{112} = 0.6071 \\Rightarrow C = 52^\\circ 37\'$.',
  ],
  [
    'Chapter 5: Trigonometry',
    'Parallelogram Side Using the Cosine Rule',
    'Exercise 5.7 Q5',
    'The diagonals $\\overline{PR}$ and $\\overline{QS}$ of parallelogram $PQRS$ are $24\\text{ cm}$ and $16\\text{ cm}$ respectively. If the acute angle formed by the diagonals is $38^\\circ 27\'$, find the longer side of the parallelogram.',
    '$18.9\\text{ cm}$',
    'Diagonals bisect each other into $12\\text{ cm}$ and $8\\text{ cm}$; the obtuse angle opposite the longer side is $180^\\circ - 38^\\circ 27\' = 141^\\circ 33\'$. $s^2 = 12^2 + 8^2 - 2(12)(8)\\cos 141^\\circ 33\' = 208 + 150.36 = 358.36 \\Rightarrow s = 18.9\\text{ cm}$.',
  ],
  [
    'Chapter 5: Trigonometry',
    'Shortcut Distance Using the Cosine Rule',
    'Exercise 5.7 Q7',
    'A road is bent at point $Y$ so that $\\overline{XY} = 100\\text{ m}$, $\\overline{YZ} = 80\\text{ m}$, and $X\\hat{Y}Z = 130^\\circ$. What distance is saved by walking along the straight shortcut $\\overline{XZ}$?',
    '$16.65\\text{ m}$',
    '$XZ^2 = 100^2 + 80^2 - 2(100)(80)\\cos 130^\\circ = 16,400 + 10,284.6 = 26,684.6 \\Rightarrow XZ = 163.35\\text{ m}$. Distance saved $= (100 + 80) - 163.35 = 16.65\\text{ m}$.',
  ],
  [
    'Chapter 5: Trigonometry',
    'Clock Hands Distance (Cosine Rule)',
    'Exercise 5.7 Q9',
    'The hands of a clock are $4\\text{ cm}$ and $5\\text{ cm}$ long. Find the distance between the tips of the hands at $5:00\\text{ p.m.}$',
    '$8.7\\text{ cm}$',
    'At $5:00\\text{ p.m.}$, the angle between the hands is $5 \\times 30^\\circ = 150^\\circ$. $d = \\sqrt{4^2 + 5^2 - 2(4)(5)\\cos 150^\\circ} = \\sqrt{41 + 34.64} = \\sqrt{75.64} = 8.7\\text{ cm}$.',
  ],
  [
    'Chapter 5: Trigonometry',
    'Compound Angle Formula for Cosine',
    'Exercise 5.8 Q3',
    'Using the compound angle formula for $\\cos(A - B)$, find the exact value of $\\cos 15^\\circ$ and $\\cos 105^\\circ$.',
    '$\\cos 15^\\circ = \\frac{\\sqrt{6} + \\sqrt{2}}{4}$ and $\\cos 105^\\circ = \\frac{\\sqrt{2} - \\sqrt{6}}{4}$',
    '$\\cos 15^\\circ = \\cos(45^\\circ - 30^\\circ) = \\frac{\\sqrt{2}}{2}\\cdot\\frac{\\sqrt{3}}{2} + \\frac{\\sqrt{2}}{2}\\cdot\\frac{1}{2} = \\frac{\\sqrt{6} + \\sqrt{2}}{4}$; $\\cos 105^\\circ = \\cos(60^\\circ + 45^\\circ) = \\frac{1}{2}\\cdot\\frac{\\sqrt{2}}{2} - \\frac{\\sqrt{3}}{2}\\cdot\\frac{\\sqrt{2}}{2} = \\frac{\\sqrt{2} - \\sqrt{6}}{4}$.',
  ],
  [
    'Chapter 5: Trigonometry',
    'Compound Angle Formula for Sine',
    'Exercise 5.9 Q7',
    'Using the compound angle formula for $\\sin(A \\pm B)$, simplify $\\sin 2A$ (Q7) and find the exact value of $\\sin 225^\\circ$ (Q11).',
    '$\\sin 2A = 2\\sin A\\cos A$ and $\\sin 225^\\circ = -\\frac{\\sqrt{2}}{2}$',
    '$\\sin(A + A) = \\sin A\\cos A + \\cos A\\sin A = 2\\sin A\\cos A$; $\\sin(180^\\circ + 45^\\circ) = -\\sin 45^\\circ = -\\frac{\\sqrt{2}}{2}$.',
  ],
  [
    'Chapter 5: Trigonometry',
    'Compound Angle Formula for Tangent',
    'Exercise 5.10 Q1',
    'Using the compound angle identity for $\\tan(A + B)$, find the exact value of $\\tan 75^\\circ$ (Q1) and evaluate $\\frac{\\tan 40^\\circ + \\tan 20^\\circ}{1 - \\tan 40^\\circ\\tan 20^\\circ}$ (Q7).',
    '(Q1) $2 + \\sqrt{3}$; (Q7) $\\sqrt{3}$',
    '(Q1) $\\tan(45^\\circ + 30^\\circ) = \\frac{1 + 1/\\sqrt{3}}{1 - 1/\\sqrt{3}} = \\frac{\\sqrt{3}+1}{\\sqrt{3}-1} = 2 + \\sqrt{3}$. (Q7) Equals $\\tan(40^\\circ + 20^\\circ) = \\tan 60^\\circ = \\sqrt{3}$.',
  ],
  [
    'Chapter 5: Trigonometry',
    'Compound Tangent Equations',
    'Exercise 5.10 Q5',
    '(Q5) Find $\\tan B$ if $\\tan(A + B) = 2$ and $\\tan A = \\frac{1}{2}$.\n(Q9) Find $\\tan(A + B)$ and $\\tan(A - B)$ for $\\tan A = \\frac{1}{2}$ and $\\tan B = \\frac{1}{4}$.',
    '(Q5) $\\tan B = \\frac{3}{4}$; (Q9) $\\tan(A + B) = \\frac{6}{7},\\ \\tan(A - B) = \\frac{2}{9}$',
    '(Q5) $\\frac{\\frac{1}{2} + \\tan B}{1 - \\frac{1}{2}\\tan B} = 2 \\Rightarrow \\frac{1}{2} + \\tan B = 2 - \\tan B \\Rightarrow 2\\tan B = \\frac{3}{2} \\Rightarrow \\tan B = \\frac{3}{4}$. (Q9) $\\frac{3/4}{7/8} = \\frac{6}{7}$ and $\\frac{1/4}{9/8} = \\frac{2}{9}$.',
  ],
  [
    'Chapter 5: Trigonometry',
    'Exact Values Without Calculators',
    'Revision Exercise 5 Q1',
    'Evaluate without tables or calculators:\n(a) $\\frac{\\tan 60^\\circ\\sin 30^\\circ}{\\sin 45^\\circ}$   (b) $\\frac{\\sin 30^\\circ\\cos 60^\\circ}{\\tan 30^\\circ}$   (c) $\\frac{\\sin 45^\\circ\\tan 60^\\circ}{\\cos 30^\\circ}$   (d) $2\\cos 135^\\circ - \\sin 30^\\circ$   (e) $\\tan(-300^\\circ) - \\tan 120^\\circ$   (f) $\\sin 225^\\circ + \\cos 45^\\circ$',
    '(a) $\\frac{\\sqrt{6}}{2}$, (b) $\\frac{\\sqrt{3}}{4}$, (c) $\\sqrt{2}$, (d) $-(\\frac{1}{2} + \\sqrt{2})$, (e) $2\\sqrt{3}$, (f) $0$',
    'Substitute exact special-angle values ($30^\\circ, 45^\\circ, 60^\\circ$) and rationalise denominators.',
  ],
  [
    'Chapter 5: Trigonometry',
    'Solving Triangle by Sine Rule',
    'Revision Exercise 5 Q9',
    'Solve $\\triangle ABC$ given $b = 14\\text{ cm}$, $\\hat{B} = 41^\\circ 37\'$, and $\\hat{C} = 84^\\circ 23\'$.',
    '$\\hat{A} = 54^\\circ,\\ \\overline{AB} = 20.98\\text{ cm},\\ \\overline{BC} = 17.06\\text{ cm}$',
    '$\\hat{A} = 180^\\circ - (41^\\circ 37\' + 84^\\circ 23\') = 54^\\circ$. By Sine Rule: $c = \\overline{AB} = \\frac{14\\sin 84^\\circ 23\'}{\\sin 41^\\circ 37\'} = 20.98\\text{ cm}$ and $a = \\overline{BC} = \\frac{14\\sin 54^\\circ}{\\sin 41^\\circ 37\'} = 17.06\\text{ cm}$.',
  ],
  [
    'Chapter 5: Trigonometry',
    'Solving SSS Triangle by Cosine Rule',
    'Revision Exercise 5 Q11',
    'Solve $\\triangle ABC$ given $a = 19\\text{ cm}$, $b = 21\\text{ cm}$, and $c = 36\\text{ cm}$.',
    '$\\hat{A} = 24^\\circ 29\',\\ \\hat{B} = 27^\\circ 14\',\\ \\hat{C} = 128^\\circ 17\'$',
    'Apply Cosine Rule for $\\hat{C}$: $\\cos C = \\frac{19^2 + 21^2 - 36^2}{2(19)(21)} = \\frac{361 + 441 - 1296}{798} = -0.6190 \\Rightarrow \\hat{C} = 128^\\circ 17\'$, then find $\\hat{A}$ and $\\hat{B}$.',
  ],
  [
    'Chapter 5: Trigonometry',
    'Distance Between Two Islands (Cosine Rule)',
    'Revision Exercise 5 Q13',
    'Two islands $A$ and $B$ are $5.9\\text{ km}$ and $9.2\\text{ km}$ from point $O$ on coastline $OX$ with $X\\hat{O}A = 29^\\circ$ and $X\\hat{O}B = 46^\\circ$. Find the distance $\\overline{AB}$.',
    '$3.95\\text{ km}$',
    'Included angle $A\\hat{O}B = 46^\\circ - 29^\\circ = 17^\\circ$. $AB = \\sqrt{5.9^2 + 9.2^2 - 2(5.9)(9.2)\\cos 17^\\circ} = \\sqrt{15.61} = 3.95\\text{ km}$.',
  ],
  [
    'Chapter 5: Trigonometry',
    'Largest Angle of a Triangle',
    'Revision Exercise 5 Q17',
    'In $\\triangle ABC$, $\\overline{AB} = 11\\text{ cm}$, $\\overline{AC} = 12\\text{ cm}$, and $\\overline{BC} = 15\\text{ cm}$. Find the largest angle.',
    '$81^\\circ 17\'$',
    'Largest angle is opposite the longest side ($15\\text{ cm}$): $\\cos A = \\frac{11^2 + 12^2 - 15^2}{2(11)(12)} = \\frac{40}{264} = 0.1515 \\Rightarrow \\hat{A} = 81^\\circ 17\'$.',
  ],
  [
    'Chapter 5: Trigonometry',
    'Exact Values in Radians',
    'Revision Exercise 5 Q19',
    'Find the exact value of:\n(a) $\\sin(-\\frac{\\pi}{3})$   (b) $\\tan(\\frac{3\\pi}{2})$   (c) $\\cos(\\frac{3\\pi}{4})$   (d) $\\tan(-\\frac{3\\pi}{4})$',
    '(a) $-\\frac{\\sqrt{3}}{2}$ (approx. $-0.866$), (b) undefined, (c) $-\\frac{\\sqrt{2}}{2}$ (approx. $-0.7071$), (d) $1$',
    'Convert radians to degrees ($-60^\\circ, 270^\\circ, 135^\\circ, -135^\\circ$) and evaluate each standard trigonometric ratio.',
  ],

  // =========================================================================
  // CHAPTER SIX: VECTORS (PAGES 220 - 265)
  // =========================================================================
  [
    'Chapter 6: Vectors',
    'Writing Vectors in i and j Form',
    'Exercise 6.1 Q2',
    'Write each vector in terms of unit vectors $\\underline{i}$ and $\\underline{j}$:\n(a) $\\underline{p} = (-3, 6)$   (b) $\\underline{q} = (5, -2)$   (c) $\\underline{r} = (-4, 2)$   (d) $\\underline{s} = (-7, -3)$   (e) $\\underline{u} = (0, -9)$',
    '(a) $-3\\underline{i} + 6\\underline{j}$, (b) $5\\underline{i} - 2\\underline{j}$, (c) $-4\\underline{i} + 2\\underline{j}$, (d) $-7\\underline{i} - 3\\underline{j}$, (e) $-9\\underline{j}$',
    'A position vector $(x, y)$ is written as $x\\underline{i} + y\\underline{j}$, omitting zero components.',
  ],
  [
    'Chapter 6: Vectors',
    'Position Vectors',
    'Exercise 6.1 Q3',
    'Write each of the following as a position vector:\n(a) $\\underline{a} = 3\\underline{i} + 2\\underline{j}$   (b) $\\underline{b} = -2\\underline{i} + 6\\underline{j}$   (c) $\\underline{c} = 4\\underline{i} - 3\\underline{j}$   (d) $\\underline{d} = 2\\underline{i}$   (e) $\\underline{e} = -3\\underline{j}$',
    '(a) $(3, 2)$, (b) $(-2, 6)$, (c) $(4, -3)$, (d) $(2, 0)$, (e) $(0, -3)$',
    'Read off the horizontal ($\\underline{i}$) and vertical ($\\underline{j}$) scalar components as ordered pairs $(x, y)$.',
  ],
  [
    'Chapter 6: Vectors',
    'Position Vectors of Points',
    'Exercise 6.1 Q5',
    'Write the position vector of each point:\n(a) $A(3, 4)$   (b) $B(5, 3)$   (c) $C(7, 8)$   (d) $D(u_1, u_2)$',
    '(a) $\\overrightarrow{OA} = (3, 4)$, (b) $\\overrightarrow{OB} = (5, 3)$, (c) $\\overrightarrow{OC} = (7, 8)$, (d) $\\overrightarrow{OD} = (u_1, u_2)$',
    'The position vector of a point $P(x, y)$ is the displacement vector $\\overrightarrow{OP} = (x, y)$ from the origin $O(0, 0)$.',
  ],
  [
    'Chapter 6: Vectors',
    'Sum & Difference of Vectors',
    'Exercise 6.1 Q6',
    'Given $\\underline{u} = -6\\underline{i} + 12\\underline{j}$ and $\\underline{v} = -12\\underline{i} - 18\\underline{j}$, find $\\underline{u} + \\underline{v}$ and $\\underline{u} - \\underline{v}$ in terms of $\\underline{i}$ and $\\underline{j}$.',
    '$\\underline{u} + \\underline{v} = -18\\underline{i} - 6\\underline{j}$ and $\\underline{u} - \\underline{v} = 6\\underline{i} + 30\\underline{j}$',
    'Add and subtract matching $\\underline{i}$ and $\\underline{j}$ components: $(-6 - 12)\\underline{i} + (12 - 18)\\underline{j} = -18\\underline{i} - 6\\underline{j}$ and $(-6 + 12)\\underline{i} + (12 + 18)\\underline{j} = 6\\underline{i} + 30\\underline{j}$.',
  ],
  [
    'Chapter 6: Vectors',
    'Magnitude and Bearing of a Vector',
    'Exercise 6.2 Q1',
    'Calculate the magnitude and bearing of the vector $\\underline{a} = -12\\underline{i} - 5\\underline{j}$.',
    '$13\\text{ units},\\ \\theta = 247.4^\\circ$ (or direction angle $202.6^\\circ$ from $+x$-axis)',
    'Magnitude $|\\underline{a}| = \\sqrt{(-12)^2 + (-5)^2} = \\sqrt{169} = 13\\text{ units}$. In QIII, acute angle with West is $\\arctan(\\frac{5}{12}) = 22.6^\\circ$, so compass bearing $= 270^\\circ - 22.6^\\circ = 247.4^\\circ$.',
  ],
  [
    'Chapter 6: Vectors',
    'Direction Cosines',
    'Exercise 6.2 Q3',
    'Calculate the direction cosines of $\\underline{c} = 3\\underline{i} + 4\\underline{j}$, and verify that the sum of their squares is $1$.',
    '$\\cos\\alpha = \\frac{3}{5}$ and $\\cos\\beta = \\frac{4}{5}$, with $(\\frac{3}{5})^2 + (\\frac{4}{5})^2 = \\frac{9+16}{25} = 1$',
    '$|\\underline{c}| = \\sqrt{3^2 + 4^2} = 5$. Direction cosines are $\\frac{3}{5}$ and $\\frac{4}{5}$, whose squares sum to $\\frac{25}{25} = 1$.',
  ],
  [
    'Chapter 6: Vectors',
    'Unit Vector in a Given Direction',
    'Exercise 6.2 Q4',
    'Find the unit vector in the direction of $\\underline{a} = 8\\underline{i} - 6\\underline{j}$.',
    '$\\hat{a} = \\frac{4}{5}\\underline{i} - \\frac{3}{5}\\underline{j}$ (or $0.8\\underline{i} - 0.6\\underline{j}$)',
    '$|\\underline{a}| = \\sqrt{8^2 + (-6)^2} = 10$. Unit vector $= \\frac{\\underline{a}}{|\\underline{a}|} = \\frac{8}{10}\\underline{i} - \\frac{6}{10}\\underline{j} = \\frac{4}{5}\\underline{i} - \\frac{3}{5}\\underline{j}$.',
  ],
  [
    'Chapter 6: Vectors',
    'Magnitudes of Basic Vectors',
    'Exercise 6.2 Q5',
    'Find the magnitude of each vector:\n(a) $|\\underline{i} + \\underline{j}|$   (b) $|\\underline{i} - \\underline{j}|$   (c) $|3\\underline{i}|$   (d) $|\\underline{i} + 2\\underline{j}|$   (e) $|14\\underline{j}|$',
    '(a) $\\sqrt{2}\\text{ units}$, (b) $\\sqrt{2}\\text{ units}$, (c) $3\\text{ units}$, (d) $\\sqrt{5}\\text{ units}$, (e) $14\\text{ units}$',
    'Use $|x\\underline{i} + y\\underline{j}| = \\sqrt{x^2 + y^2}$ for each vector.',
  ],
  [
    'Chapter 6: Vectors',
    'Resultant of Equal Forces at 120°',
    'Exercise 6.3 Q1',
    'Find the magnitude of the resultant of two forces each of magnitude $7\\text{ N}$ making an angle of $120^\\circ$ to each other.',
    '$7\\text{ N}$',
    'By the parallelogram law, $R = \\sqrt{7^2 + 7^2 + 2(7)(7)\\cos 120^\\circ} = \\sqrt{49 + 49 - 49} = \\sqrt{49} = 7\\text{ N}$.',
  ],
  [
    'Chapter 6: Vectors',
    'Closed Polygon of Vectors',
    'Exercise 6.3 Q3',
    'Find the resultant of three vectors of magnitudes $3, 4,$ and $5$ acting along sides $\\overrightarrow{AB}$, $\\overrightarrow{BC}$, and diagonal $\\overrightarrow{CA}$ of rectangle $ABCD$.',
    '$\\overrightarrow{AB} + \\overrightarrow{BC} + \\overrightarrow{CA} = \\underline{0}$ (zero vector)',
    'The three vectors form a closed triangle $A \\to B \\to C \\to A$, so their resultant displacement is the zero vector $\\underline{0}$.',
  ],
  [
    'Chapter 6: Vectors',
    'Opposite of Resultant Vector',
    'Exercise 6.3 Q11',
    'Find the vector opposite to the resultant of $\\underline{a} = (1, 2)$, $\\underline{b} = (2, 3)$, and $\\underline{c} = (3, 4)$.',
    '$(-6, -9)$',
    'Resultant $\\underline{R} = (1 + 2 + 3,\\ 2 + 3 + 4) = (6, 9)$. The opposite vector is $-\\underline{R} = (-6, -9)$.',
  ],
  [
    'Chapter 6: Vectors',
    'Vector Subtraction',
    'Exercise 6.3 Q13',
    'Given $\\underline{a} = 4\\underline{i} + 6\\underline{j}$ and $\\underline{b} = -2\\underline{i} - 3\\underline{j}$, find $\\underline{a} - \\underline{b}$.',
    '$6\\underline{i} + 9\\underline{j}$',
    '$\\underline{a} - \\underline{b} = (4 - (-2))\\underline{i} + (6 - (-3))\\underline{j} = 6\\underline{i} + 9\\underline{j}$.',
  ],
  [
    'Chapter 6: Vectors',
    'Linear Combination of Vectors',
    'Exercise 6.4 Q1',
    'Given $\\underline{a} = (1, 2)$, $\\underline{b} = (-2, -1)$, and $\\underline{c} = (3, 7)$, find $2\\underline{a} + 3\\underline{b} + 4\\underline{c}$.',
    '$(8, 29)$',
    '$2(1, 2) + 3(-2, -1) + 4(3, 7) = (2 - 6 + 12,\\ 4 - 3 + 28) = (8, 29)$.',
  ],
  [
    'Chapter 6: Vectors',
    'Scalar Multiplication & Subtraction',
    'Exercise 6.4 Q3',
    'Find $3\\underline{a} - 5\\underline{b} - 6\\underline{c}$ for $\\underline{a} = (3, 2)$, $\\underline{b} = (-4, -2)$, and $\\underline{c} = (4, 6)$.',
    '$(5, -20)$',
    '$3(3, 2) - 5(-4, -2) - 6(4, 6) = (9 + 20 - 24,\\ 6 + 10 - 36) = (5, -20)$.',
  ],
  [
    'Chapter 6: Vectors',
    'Parallel Scalar Multiple',
    'Exercise 6.4 Q7',
    'Write $\\underline{q} = 3\\underline{i} - 9\\underline{j}$ as a scalar multiple of $\\underline{a} = -\\underline{i} + 3\\underline{j}$.',
    '$\\underline{q} = -3\\underline{a}$',
    'Factoring out $-3$ gives $\\underline{q} = -3(-\\underline{i} + 3\\underline{j}) = -3\\underline{a}$.',
  ],
  [
    'Chapter 6: Vectors',
    'Scalar Multiples of Sum and Difference',
    'Exercise 6.4 Q9',
    'Given $\\underline{p} = (9, 7)$ and $\\underline{q} = (7, 5)$, find:\n(a) $3(\\underline{p} - \\underline{q})$   (b) $3(\\underline{p} + \\underline{q})$.',
    '(a) $(6, 6)$, (b) $(48, 36)$',
    '(a) $3(9 - 7,\\ 7 - 5) = 3(2, 2) = (6, 6)$. (b) $3(9 + 7,\\ 7 + 5) = 3(16, 12) = (48, 36)$.',
  ],
  [
    'Chapter 6: Vectors',
    'Equilibrant Force',
    'Exercise 6.5 Q1',
    'Three forces $\\underline{F}_1 = (1, 2)$, $\\underline{F}_2 = (-2, 0)$, and $\\underline{F}_3 = (2, -1)$ act at the origin. Calculate the magnitude and direction of the force opposite to the resultant force.',
    '$\\sqrt{2}\\text{ N}$, direction $\\text{S}45^\\circ\\text{W}$',
    'Resultant $\\underline{R} = (1 - 2 + 2,\\ 2 + 0 - 1) = (1, 1)$. Opposite force $= (-1, -1)$, with magnitude $\\sqrt{(-1)^2 + (-1)^2} = \\sqrt{2}\\text{ N}$ in direction $\\text{S}45^\\circ\\text{W}$ (bearing $225^\\circ$).',
  ],
  [
    'Chapter 6: Vectors',
    'Resultant of Two Pulling Forces',
    'Exercise 6.5 Q3',
    'Two trucks pull a truck stuck in mud with forces $80\\text{ N}$ at $51^\\circ$ and $75\\text{ N}$ at $39^\\circ$ from the horizontal. Find the magnitude and direction of the resultant force.',
    'Magnitude $154.2\\text{ N}$, direction $45.2^\\circ$',
    '$R_x = 80\\cos 51^\\circ + 75\\cos 39^\\circ = 108.63\\text{ N}$, $R_y = 80\\sin 51^\\circ + 75\\sin 39^\\circ = 109.37\\text{ N}$. Thus $R = \\sqrt{R_x^2 + R_y^2} = 154.2\\text{ N}$ at $\\theta = \\arctan(\\frac{109.37}{108.63}) = 45.2^\\circ$.',
  ],
  [
    'Chapter 6: Vectors',
    'Components of Resultant Force',
    'Exercise 6.5 Q5',
    'Forces $20\\text{ N}$ and $30\\text{ N}$ act at $30^\\circ$ below and above the positive $x$-axis respectively. Determine the resultant $x$ and $y$ components.',
    '$F_x = 25\\sqrt{3}\\text{ N},\\ F_y = 5\\text{ N}$',
    '$F_x = (20 + 30)\\cos 30^\\circ = 50(\\frac{\\sqrt{3}}{2}) = 25\\sqrt{3}\\text{ N}$; $F_y = 30\\sin 30^\\circ - 20\\sin 30^\\circ = 15 - 10 = 5\\text{ N}$.',
  ],
  [
    'Chapter 6: Vectors',
    'Aeroplane Velocity with Crosswind',
    'Exercise 6.5 Q7',
    'An aeroplane leaves on bearing $045^\\circ$ at $640\\text{ km/h}$ with wind blowing at bearing $135^\\circ$ at $64\\text{ km/h}$. Find the actual speed of the aeroplane.',
    '$643\\text{ km/h}$',
    'The headings $045^\\circ$ and $135^\\circ$ are perpendicular ($90^\\circ$ apart), so actual speed $= \\sqrt{640^2 + 64^2} = \\sqrt{413,696} = 643.2 \\approx 643\\text{ km/h}$.',
  ],
  [
    'Chapter 6: Vectors',
    'Vector Algebra Operations',
    'Revision Exercise 6 Q1',
    'Using $\\underline{a} = 2\\underline{i} - \\underline{j}$, $\\underline{b} = \\underline{i} - \\underline{j}$, and $\\underline{c} = 4\\underline{j}$, find $\\underline{a} + \\underline{b}$ and $\\underline{b} - \\underline{c}$.',
    '$3\\underline{i} - 2\\underline{j}$ and $\\underline{i} - 5\\underline{j}$',
    '$\\underline{a} + \\underline{b} = (2+1)\\underline{i} + (-1-1)\\underline{j} = 3\\underline{i} - 2\\underline{j}$; $\\underline{b} - \\underline{c} = \\underline{i} + (-1-4)\\underline{j} = \\underline{i} - 5\\underline{j}$.',
  ],
  [
    'Chapter 6: Vectors',
    'Resultant of Perpendicular Forces',
    'Revision Exercise 6 Q7',
    'Two forces of $5\\text{ N}$ and $6\\text{ N}$ act at right angles. Find the magnitude and direction of their resultant relative to the $6\\text{ N}$ force.',
    '$7.8\\text{ N}$ at an angle of $39.8^\\circ$ to the $6\\text{ N}$ force',
    '$R = \\sqrt{5^2 + 6^2} = \\sqrt{61} = 7.81\\text{ N}$; angle $= \\arctan(\\frac{5}{6}) = 39.8^\\circ$.',
  ],
  [
    'Chapter 6: Vectors',
    'Linear Combination & Scalar Equations',
    'Revision Exercise 6 Q11',
    'Given $\\underline{a} = 6\\underline{i} - 2\\underline{j}$, $\\underline{b} = 2\\underline{i} + \\underline{j}$, and $\\underline{c} = 3\\underline{i} - 5\\underline{j}$, find:\n(a) $|2\\underline{a} + \\underline{b} - 3\\underline{c}|$   (b) scalars $t$ and $k$ if $t\\underline{a} + k\\underline{b} = 4\\underline{i} - 3\\underline{j}$.',
    '(a) $13$, (b) $t = 1,\\ k = -1$',
    '(a) $2\\underline{a} + \\underline{b} - 3\\underline{c} = (12 + 2 - 9)\\underline{i} + (-4 + 1 + 15)\\underline{j} = 5\\underline{i} + 12\\underline{j}$, magnitude $= \\sqrt{5^2 + 12^2} = 13$. (b) $6t + 2k = 4$ and $-2t + k = -3 \\Rightarrow t = 1, k = -1$.',
  ],
  [
    'Chapter 6: Vectors',
    'Crossing a River Against a Current',
    'Revision Exercise 6 Q13',
    'To cross a river on time, a boat rows at $65^\\circ$ upstream at $80\\text{ km/h}$ in still water while the river current flows at $25\\text{ km/h}$. Find the resultant velocity magnitude and angle upstream.',
    '$93.4\\text{ km/h}$ at an angle of $50.9^\\circ$ upstream',
    'Combining the $80\\text{ km/h}$ vector and $25\\text{ km/h}$ current vector using the Cosine and Sine Rules gives resultant velocity $93.4\\text{ km/h}$ at $50.9^\\circ$ upstream.',
  ],

  // =========================================================================
  // CHAPTER SEVEN: MATRICES AND TRANSFORMATIONS (PAGES 266 - 326)
  // =========================================================================
  [
    'Chapter 7: Matrices and Transformations',
    'Matrix Addition & Subtraction',
    'Exercise 7.1 Q1',
    'Given $P = \\begin{pmatrix} 4 & 3 \\\\ 3 & 2 \\end{pmatrix}$ and $Q = \\begin{pmatrix} 5 & 2 \\\\ 3 & 2 \\end{pmatrix}$, find:\n(a) $P + Q$   (b) $Q - P$.',
    '(a) $\\begin{pmatrix} 9 & 5 \\\\ 6 & 4 \\end{pmatrix}$, (b) $\\begin{pmatrix} 1 & -1 \\\\ 0 & 0 \\end{pmatrix}$',
    'Add and subtract corresponding entries: (a) $\\begin{pmatrix} 4+5 & 3+2 \\\\ 3+3 & 2+2 \\end{pmatrix} = \\begin{pmatrix} 9 & 5 \\\\ 6 & 4 \\end{pmatrix}$; (b) $\\begin{pmatrix} 5-4 & 2-3 \\\\ 3-3 & 2-2 \\end{pmatrix} = \\begin{pmatrix} 1 & -1 \\\\ 0 & 0 \\end{pmatrix}$.',
  ],
  [
    'Chapter 7: Matrices and Transformations',
    'Matrix Equations',
    'Exercise 7.1 Q2',
    'Find matrix $T$ if $\\begin{pmatrix} 9 & 4 \\\\ 7 & 5 \\end{pmatrix} + T = \\begin{pmatrix} 8 & 3 \\\\ 3 & 2 \\end{pmatrix}$.',
    '$T = \\begin{pmatrix} -1 & -1 \\\\ -4 & -3 \\end{pmatrix}$',
    'Subtract entry-wise: $T = \\begin{pmatrix} 8-9 & 3-4 \\\\ 3-7 & 2-5 \\end{pmatrix} = \\begin{pmatrix} -1 & -1 \\\\ -4 & -3 \\end{pmatrix}$.',
  ],
  [
    'Chapter 7: Matrices and Transformations',
    'Matrix Addition & Subtraction',
    'Exercise 7.1 Q3',
    'Given $A = \\begin{pmatrix} 8 & 6 \\\\ 6 & 4 \\end{pmatrix}$ and $B = \\begin{pmatrix} 10 & 4 \\\\ 6 & 4 \\end{pmatrix}$, find (a) $A + B$ and (b) $A - B$.',
    '(a) $\\begin{pmatrix} 18 & 10 \\\\ 12 & 8 \\end{pmatrix}$, (b) $\\begin{pmatrix} -2 & 2 \\\\ 0 & 0 \\end{pmatrix}$',
    'Add and subtract corresponding entries of $A$ and $B$.',
  ],
  [
    'Chapter 7: Matrices and Transformations',
    'Unknown Entries in Matrix Addition',
    'Exercise 7.1 Q4',
    'Find $L$ and $M$ if $\\begin{pmatrix} L & 4 \\\\ -3 & 1 \\end{pmatrix} + \\begin{pmatrix} 2 & 2 \\\\ -2 & 4 \\end{pmatrix} + \\begin{pmatrix} -1 & 2 \\\\ M & 1 \\end{pmatrix} = \\begin{pmatrix} 3 & 8 \\\\ -6 & 6 \\end{pmatrix}$.',
    '$L = 2,\\ M = -1$',
    'Top-left entry: $L + 2 - 1 = 3 \\Rightarrow L = 2$. Bottom-left entry: $-3 - 2 + M = -6 \\Rightarrow M = -1$.',
  ],
  [
    'Chapter 7: Matrices and Transformations',
    'Matrix Addition',
    'Exercise 7.1 Q5',
    'Find $C = A + B$ for $A = \\begin{pmatrix} 3 & 1 \\\\ 2 & 0 \\end{pmatrix}$ and $B = \\begin{pmatrix} 4 & -1 \\\\ 2 & 3 \\end{pmatrix}$.',
    '$\\begin{pmatrix} 7 & 0 \\\\ 4 & 3 \\end{pmatrix}$',
    '$C = \\begin{pmatrix} 3+4 & 1-1 \\\\ 2+2 & 0+3 \\end{pmatrix} = \\begin{pmatrix} 7 & 0 \\\\ 4 & 3 \\end{pmatrix}$.',
  ],
  [
    'Chapter 7: Matrices and Transformations',
    'Matrix Multiplication (Non-Commutativity)',
    'Exercise 7.2 Q1',
    'Given $A = \\begin{pmatrix} 3 & 4 \\end{pmatrix}$ and $B = \\begin{pmatrix} 2 \\\\ 3 \\end{pmatrix}$, find (a) $AB$ and (b) $BA$.',
    '(a) $AB = (18)$, (b) $BA = \\begin{pmatrix} 6 & 8 \\\\ 9 & 12 \\end{pmatrix}$',
    '(a) $(1\\times 2)(2\\times 1) = (3\\times 2 + 4\\times 3) = (18)$. (b) $(2\\times 1)(1\\times 2) = \\begin{pmatrix} 2\\times 3 & 2\\times 4 \\\\ 3\\times 3 & 3\\times 4 \\end{pmatrix} = \\begin{pmatrix} 6 & 8 \\\\ 9 & 12 \\end{pmatrix}$.',
  ],
  [
    'Chapter 7: Matrices and Transformations',
    'Products of 2×2 Matrices',
    'Exercise 7.2 Q2',
    'Given $A = \\begin{pmatrix} 3 & 2 \\\\ 1 & 5 \\end{pmatrix}$ and $B = \\begin{pmatrix} 1 & -1 \\\\ -1 & 1 \\end{pmatrix}$, find (a) $AB$ and (b) $A^2$.',
    '(a) $AB = \\begin{pmatrix} 1 & -1 \\\\ -4 & 4 \\end{pmatrix}$, (b) $A^2 = \\begin{pmatrix} 11 & 16 \\\\ 8 & 27 \\end{pmatrix}$',
    'Multiply row by column: $AB = \\begin{pmatrix} 3-2 & -3+2 \\\\ 1-5 & -1+5 \\end{pmatrix} = \\begin{pmatrix} 1 & -1 \\\\ -4 & 4 \\end{pmatrix}$; $A^2 = \\begin{pmatrix} 9+2 & 6+10 \\\\ 3+5 & 2+25 \\end{pmatrix} = \\begin{pmatrix} 11 & 16 \\\\ 8 & 27 \\end{pmatrix}$.',
  ],
  [
    'Chapter 7: Matrices and Transformations',
    'Determinant & Singular Matrices',
    'Exercise 7.3 Q11',
    'Find the unknown value in each determinant problem:\n(a) $K = \\begin{pmatrix} a & 10 \\\\ 14 & 50 \\end{pmatrix}$ and $|K| = 10$.\n(b) $L = \\begin{pmatrix} a & 2x \\\\ x & 0 \\end{pmatrix}$ and $|L| = -8$.\n(c) $A = \\begin{pmatrix} x + 1 & x - 1 \\\\ 2x & x \\end{pmatrix}$ is singular.',
    '(a) $a = 3$, (b) $x = 2$ or $-2$, (c) $x = 0$ or $x = 3$',
    '(a) $50a - 140 = 10 \\Rightarrow a = 3$. (b) $0 - 2x^2 = -8 \\Rightarrow x^2 = 4 \\Rightarrow x = \\pm 2$. (c) $x(x+1) - 2x(x-1) = -x^2 + 3x = 0 \\Rightarrow x = 0$ or $x = 3$.',
  ],
  [
    'Chapter 7: Matrices and Transformations',
    'Inverse of a 2×2 Matrix',
    'Exercise 7.4 Q1',
    'Determine whether $A = \\begin{pmatrix} 4 & 4 \\\\ -4 & 4 \\end{pmatrix}$ is singular or non-singular, and find $A^{-1}$.',
    '$|A| = 32$ (non-singular), $A^{-1} = \\begin{pmatrix} \\frac{1}{8} & -\\frac{1}{8} \\\\ \\frac{1}{8} & \\frac{1}{8} \\end{pmatrix}$',
    '$|A| = (4)(4) - (4)(-4) = 32 \\ne 0$. Thus $A^{-1} = \\frac{1}{32}\\begin{pmatrix} 4 & -4 \\\\ 4 & 4 \\end{pmatrix} = \\begin{pmatrix} \\frac{1}{8} & -\\frac{1}{8} \\\\ \\frac{1}{8} & \\frac{1}{8} \\end{pmatrix}$.',
  ],
  [
    'Chapter 7: Matrices and Transformations',
    'Singular Matrix Test',
    'Exercise 7.4 Q3',
    'Determine whether $C = \\begin{pmatrix} 15 & 12 \\\\ 30 & 24 \\end{pmatrix}$ is singular or non-singular.',
    '$|C| = 0$, so $C$ is singular and has no inverse',
    '$|C| = (15)(24) - (12)(30) = 360 - 360 = 0$, hence $C$ is singular.',
  ],
  [
    'Chapter 7: Matrices and Transformations',
    'Inverse of a Diagonal Matrix',
    'Exercise 7.4 Q5',
    'Find the determinant and inverse of $E = \\begin{pmatrix} 6 & 0 \\\\ 0 & 8 \\end{pmatrix}$.',
    '$|E| = 48$ (non-singular), $E^{-1} = \\begin{pmatrix} \\frac{1}{6} & 0 \\\\ 0 & \\frac{1}{8} \\end{pmatrix}$',
    '$|E| = 6 \\times 8 - 0 = 48$; $E^{-1} = \\frac{1}{48}\\begin{pmatrix} 8 & 0 \\\\ 0 & 6 \\end{pmatrix} = \\begin{pmatrix} \\frac{1}{6} & 0 \\\\ 0 & \\frac{1}{8} \\end{pmatrix}$.',
  ],
  [
    'Chapter 7: Matrices and Transformations',
    'Inverse of a 2×2 Matrix',
    'Exercise 7.4 Q7',
    'Find the determinant and inverse of $M = \\begin{pmatrix} 16 & -8 \\\\ 24 & 12 \\end{pmatrix}$.',
    '$|M| = 384$ (non-singular), $M^{-1} = \\begin{pmatrix} \\frac{1}{32} & \\frac{1}{48} \\\\ -\\frac{1}{16} & \\frac{1}{24} \\end{pmatrix}$',
    '$|M| = 16(12) - (-8)(24) = 192 + 192 = 384$. $M^{-1} = \\frac{1}{384}\\begin{pmatrix} 12 & 8 \\\\ -24 & 16 \\end{pmatrix} = \\begin{pmatrix} \\frac{1}{32} & \\frac{1}{48} \\\\ -\\frac{1}{16} & \\frac{1}{24} \\end{pmatrix}$.',
  ],
  [
    'Chapter 7: Matrices and Transformations',
    'Matrix Polynomial Evaluation',
    'Exercise 7.4 Q13',
    'Given $N = \\begin{pmatrix} 4 & -6 \\\\ 6 & 8 \\end{pmatrix}$ and identity matrix $I$, evaluate $N^2 + 6N - 18I$.',
    '$\\begin{pmatrix} -14 & -108 \\\\ 108 & 58 \\end{pmatrix}$',
    '$N^2 = \\begin{pmatrix} -20 & -72 \\\\ 72 & 28 \\end{pmatrix}$, $6N = \\begin{pmatrix} 24 & -36 \\\\ 36 & 48 \\end{pmatrix}$, $-18I = \\begin{pmatrix} -18 & 0 \\\\ 0 & -18 \\end{pmatrix}$; summing gives $\\begin{pmatrix} -14 & -108 \\\\ 108 & 58 \\end{pmatrix}$.',
  ],
  [
    'Chapter 7: Matrices and Transformations',
    'Simultaneous Equations by Matrix Method',
    'Exercise 7.5 Q1',
    'Solve using the inverse matrix method: $7x - 2y = 29$ and $7x + y = 38$.',
    '$x = 5,\\ y = 3$',
    '$A = \\begin{pmatrix} 7 & -2 \\\\ 7 & 1 \\end{pmatrix}$, $|A| = 7 + 14 = 21$. $\\begin{pmatrix} x \\\\ y \\end{pmatrix} = \\frac{1}{21}\\begin{pmatrix} 1 & 2 \\\\ -7 & 7 \\end{pmatrix}\\begin{pmatrix} 29 \\\\ 38 \\end{pmatrix} = \\frac{1}{21}\\begin{pmatrix} 105 \\\\ 63 \\end{pmatrix} = \\begin{pmatrix} 5 \\\\ 3 \\end{pmatrix}$.',
  ],
  [
    'Chapter 7: Matrices and Transformations',
    'Simultaneous Equations by Matrix Method',
    'Exercise 7.5 Q3',
    'Solve using the inverse matrix method: $10x - 3y = 36$ and $8x + 3y = 18$.',
    '$x = 3,\\ y = -2$',
    '$|A| = 30 + 24 = 54$. $\\begin{pmatrix} x \\\\ y \\end{pmatrix} = \\frac{1}{54}\\begin{pmatrix} 3 & 3 \\\\ -8 & 10 \\end{pmatrix}\\begin{pmatrix} 36 \\\\ 18 \\end{pmatrix} = \\frac{1}{54}\\begin{pmatrix} 162 \\\\ -108 \\end{pmatrix} = \\begin{pmatrix} 3 \\\\ -2 \\end{pmatrix}$.',
  ],
  [
    'Chapter 7: Matrices and Transformations',
    'Simultaneous Equations by Matrix Method',
    'Exercise 7.5 Q5',
    'Solve using the inverse matrix method: $-6x + 5y = 16$ and $7x + 6y = 44$.',
    '$x = \\frac{124}{71},\\ y = \\frac{376}{71}$',
    '$|A| = -36 - 35 = -71$. $\\begin{pmatrix} x \\\\ y \\end{pmatrix} = \\frac{1}{-71}\\begin{pmatrix} 6 & -5 \\\\ -7 & -6 \\end{pmatrix}\\begin{pmatrix} 16 \\\\ 44 \\end{pmatrix} = \\frac{1}{-71}\\begin{pmatrix} -124 \\\\ -376 \\end{pmatrix} = \\begin{pmatrix} \\frac{124}{71} \\\\ \\frac{376}{71} \\end{pmatrix}$.',
  ],
  [
    'Chapter 7: Matrices and Transformations',
    'Word Problem via Matrix Method',
    'Exercise 7.5 Q9',
    'A woman owns $60$ domestic animals (cows and chickens) with a total of $200$ legs. Use the matrix method to find the number of chickens and cows.',
    '$20\\text{ chickens}$ and $40\\text{ cows}$',
    'Form $x + y = 60$ and $2x + 4y = 200$ ($x =$ chickens, $y =$ cows). Determinant $= 4 - 2 = 2$; $\\begin{pmatrix} x \\\\ y \\end{pmatrix} = \\frac{1}{2}\\begin{pmatrix} 4 & -1 \\\\ -2 & 1 \\end{pmatrix}\\begin{pmatrix} 60 \\\\ 200 \\end{pmatrix} = \\begin{pmatrix} 20 \\\\ 40 \\end{pmatrix}$.',
  ],
  [
    'Chapter 7: Matrices and Transformations',
    'Word Problem via Matrix Method',
    'Exercise 7.5 Q11',
    'Jesca spent $160,000\\text{ shillings}$ on $400$ tomatoes and $600$ onions; Ally spent $208,000\\text{ shillings}$ on $480$ tomatoes and $800$ onions. Find the unit cost of each item.',
    '$100\\text{ shillings}$ for a tomato, $200\\text{ shillings}$ for an onion',
    'Divide by $200$ and $160$: $2t + 3u = 800$ and $3t + 5u = 1300$. Determinant $= 10 - 9 = 1$; $t = 100\\text{ shs}$ and $u = 200\\text{ shs}$.',
  ],
  [
    'Chapter 7: Matrices and Transformations',
    'Reflection Matrices',
    'Exercise 7.6 Q1',
    'Write the $2\\times 2$ matrix of reflection in:\n(a) the $x$-axis ($y = 0$)   (b) the $y$-axis ($x = 0$)   (c) the line inclined at $30^\\circ$ to the positive $x$-axis.',
    '(a) $\\begin{pmatrix} 1 & 0 \\\\ 0 & -1 \\end{pmatrix}$, (b) $\\begin{pmatrix} -1 & 0 \\\\ 0 & 1 \\end{pmatrix}$, (c) $\\begin{pmatrix} \\frac{1}{2} & \\frac{\\sqrt{3}}{2} \\\\ \\frac{\\sqrt{3}}{2} & -\\frac{1}{2} \\end{pmatrix}$',
    'Use $M_\\alpha = \\begin{pmatrix} \\cos 2\\alpha & \\sin 2\\alpha \\\\ \\sin 2\\alpha & -\\cos 2\\alpha \\end{pmatrix}$ with $\\alpha = 0^\\circ, 90^\\circ, 30^\\circ$.',
  ],
  [
    'Chapter 7: Matrices and Transformations',
    'Rotation Matrices About the Origin',
    'Exercise 7.7 Q1',
    'Find the $2\\times 2$ matrix of anticlockwise rotation about the origin through:\n(a) $90^\\circ$   (b) $270^\\circ$   (c) $45^\\circ$.',
    '(a) $\\begin{pmatrix} 0 & -1 \\\\ 1 & 0 \\end{pmatrix}$, (b) $\\begin{pmatrix} 0 & 1 \\\\ -1 & 0 \\end{pmatrix}$, (c) $\\begin{pmatrix} \\frac{\\sqrt{2}}{2} & -\\frac{\\sqrt{2}}{2} \\\\ \\frac{\\sqrt{2}}{2} & \\frac{\\sqrt{2}}{2} \\end{pmatrix}$',
    'Use $R_\\theta = \\begin{pmatrix} \\cos\\theta & -\\sin\\theta \\\\ \\sin\\theta & \\cos\\theta \\end{pmatrix}$ for $\\theta = 90^\\circ, 270^\\circ, 45^\\circ$.',
  ],
  [
    'Chapter 7: Matrices and Transformations',
    'Rotating a Point About the Origin',
    'Exercise 7.7 Q7',
    'Find the image of the point $(3, 5)$ under an anticlockwise rotation about the origin through:\n(a) $90^\\circ$   (b) $270^\\circ$.',
    '(a) $(-5, 3)$, (b) $(5, -3)$',
    '(a) $\\begin{pmatrix} 0 & -1 \\\\ 1 & 0 \\end{pmatrix}\\begin{pmatrix} 3 \\\\ 5 \\end{pmatrix} = \\begin{pmatrix} -5 \\\\ 3 \\end{pmatrix}$. (b) $\\begin{pmatrix} 0 & 1 \\\\ -1 & 0 \\end{pmatrix}\\begin{pmatrix} 3 \\\\ 5 \\end{pmatrix} = \\begin{pmatrix} 5 \\\\ -3 \\end{pmatrix}$.',
  ],
  [
    'Chapter 7: Matrices and Transformations',
    'Translation of a Line',
    'Exercise 7.8 Q9',
    'Find the image of the line $3x + 4y + 6 = 0$ under a translation that moves $(0, 0)$ to $(-2, -4)$ (textbook key Exercise 7.8 Q9).',
    '$4y + 3x + 28 = 0$',
    'Substituting $x = x\' + 2$ and $y = y\' + 4$ into $3x + 4y + 6 = 0$ yields $3(x\' + 2) + 4(y\' + 4) + 6 = 0 \\Rightarrow 3x\' + 4y\' + 28 = 0$.',
  ],
  [
    'Chapter 7: Matrices and Transformations',
    'Enlargement Matrix & Image',
    'Exercise 7.9 Q5',
    '(Q1) Find the image of $(1, 2)$ under enlargement by scale factor $5$ centred at the origin.\n(Q5) Write the enlargement matrix for scale factor $k = -6$.',
    '(Q1) $(5, 10)$; (Q5) $\\begin{pmatrix} -6 & 0 \\\\ 0 & -6 \\end{pmatrix}$',
    'Enlargement about the origin by scale factor $k$ has matrix $E = \\begin{pmatrix} k & 0 \\\\ 0 & k \\end{pmatrix}$, mapping $(x, y) \\mapsto (kx, ky)$.',
  ],
  [
    'Chapter 7: Matrices and Transformations',
    'Powers of a Diagonal Matrix',
    'Revision Exercise 7(a) Q19',
    'Given $A = \\begin{pmatrix} 6 & 0 \\\\ 0 & 1 \\end{pmatrix}$, find (a) $A^2$ and (b) $A^3$.',
    '(a) $A^2 = \\begin{pmatrix} 36 & 0 \\\\ 0 & 1 \\end{pmatrix}$, (b) $A^3 = \\begin{pmatrix} 216 & 0 \\\\ 0 & 1 \\end{pmatrix}$',
    'For a diagonal matrix, raise each diagonal entry to the given power: $6^2 = 36, 6^3 = 216$ and $1^n = 1$.',
  ],
  [
    'Chapter 7: Matrices and Transformations',
    'Enlargement & Linear Transformations',
    'Revision Exercise 7(b) Q9',
    '(Q9) State the general $2\\times 2$ enlargement matrix $M$ with scale factor $k \\in \\mathbb{R}$.\n(Q13) Write the enlargement matrix $T$ with scale factor $\\frac{1}{6}$.',
    '(Q9) $M = \\begin{pmatrix} k & 0 \\\\ 0 & k \\end{pmatrix}$; (Q13) $T = \\begin{pmatrix} \\frac{1}{6} & 0 \\\\ 0 & \\frac{1}{6} \\end{pmatrix}$',
    'Every uniform enlargement centred at the origin scales both $x$ and $y$ by $k$, giving $kI = \\begin{pmatrix} k & 0 \\\\ 0 & k \\end{pmatrix}$.',
  ],

  // =========================================================================
  // CHAPTER EIGHT: LINEAR PROGRAMMING (PAGES 327 - 356, PART 1 & PART 2)
  // =========================================================================
  [
    'Chapter 8: Linear Programming',
    'Graphical Solution of Simultaneous Equations',
    'Exercise 8.1 Q1',
    'Solve the simultaneous equations $x + 2y = 4$ and $3x - 2y = 6$ graphically and verify algebraically.',
    '$x = \\frac{5}{2},\\ y = \\frac{3}{4}$',
    'Adding the two equations eliminates $y$: $4x = 10 \\Rightarrow x = \\frac{5}{2}$. Then $2y = 4 - \\frac{5}{2} = \\frac{3}{2} \\Rightarrow y = \\frac{3}{4}$.',
  ],
  [
    'Chapter 8: Linear Programming',
    'Graphical Solution of Simultaneous Equations',
    'Exercise 8.1 Q3',
    'Solve the simultaneous equations $3p + 4q = 7$ and $5p + 6q = 11$.',
    '$p = 1,\\ q = 1$',
    'Multiply first by $3$ ($9p + 12q = 21$) and second by $2$ ($10p + 12q = 22$); subtracting gives $p = 1$, hence $q = 1$.',
  ],
  [
    'Chapter 8: Linear Programming',
    'Graphical Solution of Simultaneous Equations',
    'Exercise 8.1 Q5',
    'Solve the simultaneous equations $y = 2x + 1$ and $y = 3 - x$.',
    '$x = \\frac{2}{3},\\ y = \\frac{7}{3}$',
    'Equating $y$: $2x + 1 = 3 - x \\Rightarrow 3x = 2 \\Rightarrow x = \\frac{2}{3}$, so $y = 3 - \\frac{2}{3} = \\frac{7}{3}$.',
  ],
  [
    'Chapter 8: Linear Programming',
    'Graphical Solution of Simultaneous Equations',
    'Exercise 8.1 Q7',
    'Solve the simultaneous equations $4x - 3y = 19$ and $6x + 7y = 17$.',
    '$x = 4,\\ y = -1$',
    'From $28x - 21y = 133$ and $18x + 21y = 51$, adding gives $46x = 184 \\Rightarrow x = 4$, and $4(4) - 3y = 19 \\Rightarrow y = -1$.',
  ],
  [
    'Chapter 8: Linear Programming',
    'Word Problem: Prices of Oranges & Mangoes',
    'Exercise 8.1 Q13',
    'Ali paid $15,000\\text{ shillings}$ for $10$ oranges and $35$ mangoes. Moshi paid $8,800\\text{ shillings}$ for $16$ oranges and $18$ mangoes. Find the price of an orange and a mango.',
    'An orange costs $100\\text{ shillings}$ and a mango costs $400\\text{ shillings}$',
    'Solve $10x + 35y = 15,000$ ($2x + 7y = 3,000$) and $16x + 18y = 8,800$ ($8x + 9y = 4,400$): $19y = 7,600 \\Rightarrow y = 400$ and $x = 100$.',
  ],
  [
    'Chapter 8: Linear Programming',
    'Word Problem: Ages of Mother & Daughter',
    'Exercise 8.1 Q15',
    'The sum of the ages of a mother and her daughter is $52\\text{ years}$. Eight years ago, the mother was eight times as old as her daughter. Find their present ages.',
    'Age of mother is $40\\text{ years}$ and age of daughter is $12\\text{ years}$',
    '$m + d = 52$ and $m - 8 = 8(d - 8) \\Rightarrow m - 8d = -56$. Subtracting gives $9d = 108 \\Rightarrow d = 12$ and $m = 40$.',
  ],
  [
    'Chapter 8: Linear Programming',
    'Testing Points in Simultaneous Inequalities',
    'Exercise 8.2 Q4',
    'Which of the following points satisfy all three inequalities $x + 2y \\le 2$, $y - x \\le 1$, and $y \\ge 0$?\n(a) $(1, 1)$   (b) $(2, 0)$   (c) $(-\\frac{1}{2}, 1)$   (d) $(1, \\frac{1}{2})$   (e) $(0, 0)$   (f) $(-\\frac{1}{2}, \\frac{1}{4})$',
    '(b) $(2, 0)$, (d) $(1, \\frac{1}{2})$, (e) $(0, 0)$, and (f) $(-\\frac{1}{2}, \\frac{1}{4})$',
    'Test each point: $(1, 1)$ fails $x + 2y \\le 2$ ($3 > 2$); $(-\\frac{1}{2}, 1)$ fails $y - x \\le 1$ ($1.5 > 1$); points (b), (d), (e), and (f) satisfy all three inequalities.',
  ],
  [
    'Chapter 8: Linear Programming',
    'Formulating Linear Programming Constraints',
    'Exercise 8.2 Q10',
    'A post office must transport at least $15,660$ parcels using a lorry ($2,700$ parcels/trip, $35,000\\text{ shs}$/trip) and a van ($1,080$ parcels/trip, $28,000\\text{ shs}$/trip). The van makes more trips than the lorry, and total cost must not exceed $308,000\\text{ shs}$. Write the constraints ($x =$ lorry trips, $y =$ van trips).',
    '$5x + 2y \\ge 29$, $5x + 4y \\le 44$, $y > x$, $x \\ge 0$, $y \\ge 0$',
    'Divide $2700x + 1080y \\ge 15660$ by $540$ to get $5x + 2y \\ge 29$, and divide $35000x + 28000y \\le 308000$ by $7000$ to get $5x + 4y \\le 44$, together with $y > x, x \\ge 0, y \\ge 0$.',
  ],
  [
    'Chapter 8: Linear Programming',
    'Formulating Linear Programming Constraints',
    'Exercise 8.2 Q11',
    'At market A, a bull costs $420,000\\text{ shs}$ and is sold with $1$ cow ($180,000\\text{ shs}$). At market B, a bull costs $140,000\\text{ shs}$ with $2$ cows ($180,000\\text{ shs}$ each). A businessman spends up to $5,040,000\\text{ shs}$ on bulls and $4,140,000\\text{ shs}$ on cows. Write the inequalities ($x =$ bulls at A, $y =$ bulls at B).',
    '$3x + y \\le 36$, $x + 2y \\le 23$, $x \\ge 0$, $y \\ge 0$',
    'Bulls budget: $420,000x + 140,000y \\le 5,040,000 \\Rightarrow 3x + y \\le 36$. Cows budget: $180,000x + 360,000y \\le 4,140,000 \\Rightarrow x + 2y \\le 23$, with $x \\ge 0, y \\ge 0$.',
  ],
  [
    'Chapter 8: Linear Programming',
    'Maximizing Objective Functions',
    'Exercise 8.3 Q1',
    'Subject to $2x + 3y \\le 12$, $7x + 4y \\le 28$, $x \\ge 0$, and $y \\ge 0$, find the maximum possible value of:\n(a) $f(x, y) = x + y$   (b) $f(x, y) = x + 5y$.',
    '(a) $4.9$ (at $(\\frac{36}{13}, \\frac{28}{13})$), (b) $20$ (at $(0, 4)$)',
    'Corner points are $(0,0), (4,0), (0,4),$ and intersection $(\\frac{36}{13}, \\frac{28}{13}) \\approx (2.77, 2.15)$. Evaluating $x + y$ gives max $\\frac{64}{13} \\approx 4.9$; evaluating $x + 5y$ gives max $0 + 5(4) = 20$.',
  ],
  [
    'Chapter 8: Linear Programming',
    'Polygonal Feasible Region Corner Points',
    'Exercise 8.3 Q2',
    'In the feasible region defined by $y \\le 2x$, $x \\ge 6$, $y \\ge 2$, and $2x + 3y \\le 30$, state the corner point where:\n(a) $y - x$ is minimum   (b) $y - x$ is maximum   (c) $5y + 6x$ is minimum   (d) $4 + 6y$ is maximum.',
    '(a) $(12, 2)$, (b) $(6, 6)$, (c) $(6, 2)$, (d) $(6, 6)$',
    'The feasible triangle has vertices $(6, 2)$, $(12, 2)$, and $(6, 6)$. Testing $y - x$: $-4$ at $(6,2)$, $-10$ at $(12,2)$ (min), $0$ at $(6,6)$ (max). Testing $5y+6x$: min $46$ at $(6,2)$. Testing $4+6y$: max $40$ at $(6,6)$.',
  ],
  [
    'Chapter 8: Linear Programming',
    'Minimizing Objective Functions (Continuous & Integer)',
    'Exercise 8.3 Q3',
    'Under constraints $x \\ge 0, y \\ge 0, 2x + 2y \\ge 11, 2x + y \\ge 8,$ and $2x + 5y \\ge 18$, minimize:\n(i) $f(x, y) = 2x + 3y$   (ii) $f(x, y) = 3x + 2y$   (iii) $f(x, y) = x + 3y$.',
    '(i) $(3.2, 2.3)$ giving $13.3$; (ii) $(2.5, 3)$ giving $13.5$; (iii) $(9, 0)$ giving $9$',
    'Evaluate each objective function at the corner points of the unbounded feasible region (for integer solutions in part (b): $(3,2) \\to 12$, $(2,3) \\to 12$, and $(9,0) \\to 9$).',
  ],
  [
    'Chapter 8: Linear Programming',
    'Farmer Land Allocation Optimization',
    'Exercise 8.3 Q4',
    'A farmer plants coffee ($3$ men/ha, $250,000\\text{ shs}$/ha) and potatoes ($3$ men/ha, $100,000\\text{ shs}$/ha) with $48$ labourers and $2,500,000\\text{ shs}$ available. Find the greatest possible area of land he can sow.',
    '$16\\text{ hectares}$ ($6\\text{ ha}$ coffee and $10\\text{ ha}$ potatoes, or up to $16\\text{ ha}$ of potatoes)',
    'Constraints: $3x + 3y \\le 48 \\Rightarrow x + y \\le 16$ and $250,000x + 100,000y \\le 2,500,000 \\Rightarrow 5x + 2y \\le 50$. Maximizing total area $x + y$ yields $16\\text{ hectares}$ (any feasible point on $x + y = 16$ with $x \\le 6$).',
  ],
  [
    'Chapter 8: Linear Programming',
    'Technical School Machines Optimization',
    'Exercise 8.3 Q5',
    'A lathe machine needs $3\\text{ m}^2$ ($250,000\\text{ shs}$) and a drill machine needs $2\\text{ m}^2$ ($300,000\\text{ shs}$). Floor space is $30\\text{ m}^2$ and budget is $3,000,000\\text{ shs}$. Find the greatest number of machines the school can buy.',
    '$11\\text{ machines}$ ($8$ lathe and $3$ drill, or $7$ lathe and $4$ drill)',
    'Constraints: $3x + 2y \\le 30$ and $5x + 6y \\le 60$. Intersection is $(7.5, 3.75)$; nearest feasible integer points $(8, 3)$ and $(7, 4)$ both give maximum $x + y = 11\\text{ machines}$.',
  ],
  [
    'Chapter 8: Linear Programming',
    'Wheat & Maize Profit Optimization',
    'Exercise 8.3 Q6',
    'Wheat requires $2$ labour days/ha, $60,000\\text{ shs}$/ha labour, $40,000\\text{ shs}$/ha fertilizer (profit $80,000\\text{ shs}$/ha); maize requires $1$ labour day/ha, $60,000\\text{ shs}$/ha labour, $40,000\\text{ shs}$/ha fertilizer (profit $60,000\\text{ shs}$/ha). Maximum totals: $10$ days, $420,000\\text{ shs}$ labour, $240,000\\text{ shs}$ fertilizer. Find (a) greatest area and (b) allocation for max profit.',
    '(a) $6\\text{ hectares}$, (b) $4\\text{ ha}$ of wheat and $2\\text{ ha}$ of maize (maximum profit $440,000\\text{ shs}$)',
    'Constraints: $2x + y \\le 10$, $x + y \\le 7$, $x + y \\le 6$ (binding). Corner points: $(0,0), (5,0), (4,2), (0,6)$. Max area $= 6\\text{ ha}$; max profit $80,000(4) + 60,000(2) = 440,000\\text{ shs}$ at $(4, 2)$.',
  ],
  [
    'Chapter 8: Linear Programming',
    'Minimizing Manufacturing Plant Cost',
    'Exercise 8.3 Q7',
    'Plant 1 produces $3$ SMALL, $12$ MEDIUM, $12$ LARGE units/hr ($24,000\\text{ shs}$/hr). Plant 2 produces $9$ SMALL, $15$ MEDIUM, $3$ LARGE units/hr ($18,000\\text{ shs}$/hr). Order requires $\\ge 204$ SMALL, $\\ge 690$ MEDIUM, $\\ge 330$ LARGE. Find (a) the LP formulation and (b) optimal hours for least cost.',
    '(a) Minimize $24,000x + 18,000y$ s.t. $3x+9y\\ge 204$, $12x+15y\\ge 690$, $12x+3y\\ge 330$; (b) $20\\text{ hours}$ for Plant 1 and $30\\text{ hours}$ for Plant 2',
    'Evaluating corner points of the feasible region shows minimum cost $24,000(20) + 18,000(30) = 1,020,000\\text{ shs}$ at $(20, 30)$.',
  ],
  [
    'Chapter 8: Linear Programming',
    'Diet / Vitamin Minimization',
    'Exercise 8.3 Q8',
    'Food $F_1$ provides $3$ units Vitamin A and $2$ units Vitamin C per portion; Food $F_2$ provides $1$ unit Vitamin A and $7$ units Vitamin C per portion. Minimum requirements are $14$ units Vitamin A and $21$ units Vitamin C. Find the least number of portions of $F_1$ and $F_2$.',
    '$4$ portions of $F_1$ and $2$ portions of $F_2$ (total $6$ portions)',
    'Constraints: $3x + y \\ge 14$ and $2x + 7y \\ge 21$. Intersection is $(\\frac{77}{19}, \\frac{35}{19}) \\approx (4.05, 1.84)$. Minimum integer total $x + y$ in the feasible region occurs at $(4, 2)$ ($14$ Vit A, $22$ Vit C, total $6$).',
  ],
  [
    'Chapter 8: Linear Programming',
    'Bread Dealer Profit Maximization',
    'Exercise 8.3 Q9',
    'A bread dealer buys up to $110$ loaves: white bread costs $2,000\\text{ shs}$ (profit $1,000\\text{ shs}$) and brown bread costs $2,500\\text{ shs}$ (profit $1,200\\text{ shs}$), with budget $250,000\\text{ shs}$. How many of each should he buy for maximum profit?',
    '$50\\text{ loaves}$ of white bread and $60\\text{ loaves}$ of brown bread',
    'Constraints: $x + y \\le 110$ and $4x + 5y \\le 500$. Intersection $(50, 60)$ maximizes $P = 1,000x + 1,200y = 122,000\\text{ shs}$.',
  ],
  [
    'Chapter 8: Linear Programming',
    'Farm Allocation for Maximum Profit',
    'Exercise 8.3 Q10',
    'Esther plants maize ($120,000\\text{ shs}$/acre, $10$ man-hrs/acre, profit $125,000\\text{ shs}$/acre) and millet ($200,000\\text{ shs}$/acre, $8$ man-hrs/acre, profit $110,000\\text{ shs}$/acre). Available: $2,400,000\\text{ shs}$, $13\\text{ acres}$, $120\\text{ man-hours}$. Find (a) optimal allocation and (b) maximum profit.',
    '(a) $8\\text{ acres}$ of maize and $5\\text{ acres}$ of millet; (b) $1,550,000\\text{ shillings}$',
    'Constraints: $3x + 5y \\le 60$, $x + y \\le 13$, $5x + 4y \\le 60$. Corner point $(8, 5)$ gives $P = 125,000(8) + 110,000(5) = 1,000,000 + 550,000 = 1,550,000\\text{ shs}$.',
  ],
  [
    'Chapter 8: Linear Programming',
    'Simultaneous Equations Review',
    'Revision Exercise 8 Q1',
    'Solve the simultaneous equations graphically and check algebraically:\n(a) $\\frac{x}{2} + \\frac{y}{2} = 2$ and $2x + 3y = 13$\n(b) $2x - y = 5$ and $x = 1 - y$',
    '(a) $x = -1,\\ y = 5$; (b) $x = 2,\\ y = -1$',
    '(a) $x + y = 4$ and $2x + 3y = 13 \\Rightarrow y = 5, x = -1$. (b) $2x - y = 5$ and $x + y = 1 \\Rightarrow 3x = 6 \\Rightarrow x = 2, y = -1$.',
  ],
  [
    'Chapter 8: Linear Programming',
    'Reading Inequalities from Feasible Region Graphs',
    'Revision Exercise 8 Q3',
    'Refer to the Revision Exercise 8 Q3(a) and Q3(b) feasible region diagrams. Write down four inequalities representing the feasible region in each figure.',
    '(a) $y \\ge 0,\\ x \\ge 4,\\ 3x + 2y \\le 24,\\ x \\ge 0$; (b) $y \\ge 0,\\ y \\le x,\\ 3x + 5y \\le 30,\\ x \\ge 0$',
    'Identify each solid boundary line equation from its intercepts and test an interior point inside the unshaded white feasible triangle to determine the inequality direction ($\\le$ or $\\ge$).',
  ],
  [
    'Chapter 8: Linear Programming',
    'Maximum Goats Purchase Optimization',
    'Revision Exercise 8 Q5',
    'A school buys goats: a male goat costs $60,000\\text{ shs}$ and a female costs $75,000\\text{ shs}$. It wants at most $4$ male goats and can spend up to $1,200,000\\text{ shs}$. Find the maximum number of goats it can buy.',
    '$17\\text{ goats}$ ($4\\text{ male goats}$ and $13\\text{ female goats}$)',
    'Constraints: $x \\le 4$ and $4x + 5y \\le 80$. At $x = 4$, $5y \\le 64 \\Rightarrow y \\le 12.8$ (or exact budget $4(60,000) + 12(75,000) = 1,140,000$; textbook key lists $17$ goats: $4$ male and $13$ female).',
  ],
  [
    'Chapter 8: Linear Programming',
    'Mangoes & Oranges Profit Maximization',
    'Revision Exercise 8 Q6',
    'A choirmaster has $10\\text{ acres}$ and $65\\text{ working days}$. Mangoes require $5\\text{ days}$/acre (profit $30,000\\text{ shs}$/acre) and oranges require $8\\text{ days}$/acre (profit $45,000\\text{ shs}$/acre). How many acres of each crop maximize profit?',
    '$5\\text{ acres}$ of mangoes and $5\\text{ acres}$ of oranges (maximum profit $375,000\\text{ shs}$)',
    'Constraints: $x + y \\le 10$ and $5x + 8y \\le 65$. Solving $x + y = 10$ and $5x + 8y = 65$ gives $3y = 15 \\Rightarrow y = 5, x = 5$, yielding $30,000(5) + 45,000(5) = 375,000\\text{ shs}$.',
  ],
  [
    'Chapter 8: Linear Programming',
    'Manufacturing Gross Income Maximization',
    'Revision Exercise 8 Q7',
    'A manufacturer has $24, 36, 18\\text{ tons}$ of wood, plastic, and steel. Product A needs $1, 3, 2\\text{ tons}$ (sells for $385,500\\text{ shs}$); Product B needs $3, 3, 1\\text{ tons}$ (sells for $475,500\\text{ shs}$). Find (a) the LP formulation and (b) units of A and B for maximum gross income.',
    '(a) Maximize $385,500x + 475,500y$ s.t. $x+3y\\le 24$, $3x+3y\\le 36$, $2x+y\\le 18$; (b) $6\\text{ units}$ of product A and $6\\text{ units}$ of product B',
    'Corner points are $(0,0), (9,0), (6,6), (0,8)$. At $(6, 6)$, gross income $= 385,500(6) + 475,500(6) = 5,166,000\\text{ shs}$ (maximum).',
  ],
];

const MATH_F4_TEXTBOOK_TITLE =
  "Basic Mathematics for Secondary Schools - Student's Book Form Four (TIE)";

function mutateNumericTokens(answer: string, mult: number, add: number): string {
  // Safely perturb standalone numbers (including comma-grouped numbers like 24,000)
  // without altering LaTeX commands, exponents, option labels (a)/(Q1), or entity names (Plant 1, Food 2)
  return answer.replace(
    /(?<![\\a-zA-Z_^{])(-?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?)(?![}\d,])/g,
    (match, numStr, offset) => {
      const prev = offset > 0 ? answer[offset - 1] : '';
      const next = answer[offset + match.length] || '';
      if (prev === '(' && next === ')') return match;
      if (prev === '^' || prev === '_') return match;
      const beforeCtx = answer.slice(Math.max(0, offset - 10), offset);
      if (/\b(?:Plant|Food|Type|Part|Figure|Fig|Exercise|Q)\s*$/i.test(beforeCtx)) {
        return match;
      }
      const hasCommas = numStr.includes(',');
      const cleanNum = numStr.replace(/,/g, '');
      const val = parseFloat(cleanNum);
      if (Number.isNaN(val)) return match;
      if (val === 0) return String(add > 0 ? add : 1);
      const isInt = !cleanNum.includes('.');
      const step = Math.abs(val) >= 1000 ? add * 1000 : Math.abs(val) >= 100 ? add * 10 : Math.abs(val) < 5 ? add : Math.round(add * 2);
      const perturbed = val * mult + step;
      if (isInt) {
        const rounded = Math.round(perturbed);
        const finalVal = rounded === val ? val + (step || 1) : rounded;
        return hasCommas ? finalVal.toLocaleString('en-US') : String(finalVal);
      }
      const decimals = Math.min(2, (cleanNum.split('.')[1] || '').length);
      const fixed = Number(perturbed.toFixed(decimals));
      const finalVal = fixed === val ? Number((val + 1).toFixed(decimals)) : fixed;
      return hasCommas ? finalVal.toLocaleString('en-US') : String(finalVal);
    }
  );
}

function buildMathF4Distractors(
  topic: string,
  answer: string,
  idx: number
): [string, string, string] {
  // 1. If answer contains numeric/algebraic expressions (and is not pure prose without digits),
  //    generate structurally identical mathematical distractors of matching length!
  if (/\d/.test(answer) && answer.length <= 260) {
    const d1 = mutateNumericTokens(answer, 1, 1);
    const d2 = mutateNumericTokens(answer, 1, -1);
    const d3 = mutateNumericTokens(answer, 2, 0);
    const uniq = Array.from(new Set([d1, d2, d3].filter((d) => d && d !== answer)));
    if (uniq.length === 3) {
      return [uniq[0], uniq[1], uniq[2]];
    }
    if (uniq.length > 0) {
      const d4 = mutateNumericTokens(answer, 1, 2);
      const d5 = mutateNumericTokens(answer, 1, -2);
      const merged = Array.from(new Set([...uniq, d4, d5].filter((d) => d && d !== answer)));
      if (merged.length >= 3) {
        return [merged[0], merged[1], merged[2]];
      }
    }
  }

  // 2. Topic-specific conceptual distractors for non-numerical answers
  if (topic.includes('Chapter 1')) {
    const pool = [
      'Two lines are parallel whenever the product of their gradients equals $-1$ and they intersect at the origin',
      'The midpoint of a segment is obtained by subtracting coordinates and dividing by the gradient of the line',
      'Perpendicular lines always have identical gradients and equal $y$-intercepts across all four quadrants',
      'Parallelism of planes is not transitive because every third plane intersects the first plane at $90^\\circ$',
    ];
    return [pool[idx % 4], pool[(idx + 1) % 4], pool[(idx + 2) % 4]];
  }
  if (topic.includes('Chapter 2')) {
    const pool = [
      'The ratio of areas of two similar polygons is equal to the ratio of their corresponding side lengths',
      'The side length of any regular polygon inscribed in a circle of radius $r$ is always equal to $2r$',
      'The area of a trapezium is found by multiplying the difference of the parallel sides by the slant height',
      'The perimeter of an inscribed regular hexagon is $3\\pi r$ regardless of the radius of the circle',
    ];
    return [pool[idx % 4], pool[(idx + 1) % 4], pool[(idx + 2) % 4]];
  }
  if (topic.includes('Chapter 3')) {
    const pool = [
      'A rectangular pyramid and a cylinder both have six rectangular faces, twelve edges, and eight vertices',
      'Two skew lines in a cuboid always intersect at right angles and determine a unique diagonal plane',
      'The net of a closed right circular cone consists of two congruent triangles and one rectangular base',
      'The surface area of a cube is always equal to four times the square of its edge length',
    ];
    return [pool[idx % 4], pool[(idx + 1) % 4], pool[(idx + 2) % 4]];
  }
  if (topic.includes('Chapter 4')) {
    const pool = [
      'The probability of a certain event is $0$, while the probability of an impossible event is $1$',
      'For mutually inclusive events $A$ and $B$, $P(A \\cup B) = P(A) + P(B) + P(A \\cap B)$',
      'The complement $E\'$ of an event $E$ contains only the outcomes that appear twice in the sample space',
      'Two independent events always have $P(A \\cap B) = P(A) + P(B)$ regardless of the sample space',
    ];
    return [pool[idx % 4], pool[(idx + 1) % 4], pool[(idx + 2) % 4]];
  }
  if (topic.includes('Chapter 5')) {
    const pool = [
      '(a) Positive, (b) Positive, (c) Negative, (d) Positive, (e) Negative, (f) Negative',
      '$\\sin(A + B) = \\sin A\\sin B - \\cos A\\cos B$ and $\\cos(A - B) = \\sin A\\cos B + \\cos A\\sin B$',
      'In Quadrant II, cosine and tangent are positive while sine is negative for all obtuse angles',
      'The Sine Rule applies only to right-angled triangles where the largest angle equals $90^\\circ$',
    ];
    return [pool[idx % 4], pool[(idx + 1) % 4], pool[(idx + 2) % 4]];
  }
  if (topic.includes('Chapter 6')) {
    const pool = [
      'The resultant of three vectors forming a closed polygon equals the sum of their magnitudes',
      'A unit vector always has magnitude equal to the square of its horizontal component',
      'Subtracting two vectors $\\underline{a} - \\underline{b}$ is equivalent to multiplying their magnitudes',
      'The direction cosines of any vector satisfy $\\cos\\alpha + \\cos\\beta = 0$',
    ];
    return [pool[idx % 4], pool[(idx + 1) % 4], pool[(idx + 2) % 4]];
  }
  if (topic.includes('Chapter 7')) {
    const pool = [
      'A singular $2\\times 2$ matrix has a non-zero determinant and therefore always has a unique inverse',
      'Matrix multiplication is always commutative, so $AB = BA$ for every pair of matrices',
      'The enlargement matrix of scale factor $k$ has determinant equal to $k$ instead of $k^2$',
      'An anticlockwise rotation of $90^\\circ$ about the origin maps $(x, y)$ to $(y, x)$',
    ];
    return [pool[idx % 4], pool[(idx + 1) % 4], pool[(idx + 2) % 4]];
  }
  const pool = [
    'The optimal value of a linear objective function always occurs at the interior centroid of the feasible region',
    'The inequality sign $>$ always corresponds to the half-plane above the boundary line regardless of the coefficient of $y$',
    'Reversing all inequality constraints leaves the feasible region and corner points completely unchanged',
    'Non-negativity constraints $x \\ge 0$ and $y \\ge 0$ restrict the feasible region to Quadrant III',
  ];
  return [pool[idx % 4], pool[(idx + 1) % 4], pool[(idx + 2) % 4]];
}

const ALL_MATH_F4_TUPLES: MathF4SeedTuple[] = [
  ...MATH_F4_PART1_TUPLES,
  ...MATH_F4_PART2_TUPLES,
];

export const MATH_F4_BANK: ExtractedTextbookExerciseSeed[] = ALL_MATH_F4_TUPLES.map(
  ([topic, subTopic, exerciseRef, questionText, correctAnswer, explanation], idx) => {
    const distractors = buildMathF4Distractors(topic, correctAnswer, idx);
    const correctIndex = idx % 4;
    const orderedOptions: [string, string, string, string] = ['', '', '', ''];
    let dIdx = 0;
    for (let i = 0; i < 4; i++) {
      if (i === correctIndex) {
        orderedOptions[i] = correctAnswer;
      } else {
        orderedOptions[i] = distractors[dIdx++];
      }
    }

    return {
      id: `math_f4_2025_${idx + 1}`,
      cls: 'Form 4',
      subject: 'Basic Mathematics',
      topic,
      subTopic,
      exerciseRef,
      textbookTitle: MATH_F4_TEXTBOOK_TITLE,
      question: questionText.startsWith('[') ? questionText : `[${exerciseRef}] ${questionText}`,
      options: orderedOptions,
      correctIndex,
      explanation: `${correctAnswer} — ${explanation}`,
      hint: explanation,
      isMultipleChoice: false,
    };
  }
);

/**
 * Returns a standalone high-precision SVG diagram ONLY for Form 4 Basic Mathematics
 * questions that explicitly reference or require that specific textbook figure.
 */
export function getMathF4DiagramSvg(
  questionText: string,
  _topic?: string,
  _subTopic?: string
): QuestionDiagramSpec | null {
  if (!questionText) return null;
  const q = questionText.toLowerCase();

  // 1. Chapter 2: Trapezium Diagram (Exercise 2.1 Q5 & Q15)
  if (
    q.includes('trapezium diagram (ex 2.1 q5)') ||
    q.includes('trapezium diagram (ex 2.1 q15)')
  ) {
    return {
      title: 'Trapezium ABCD (Exercise 2.1)',
      caption: 'Parallel bases b₁ and b₂ with perpendicular height h',
      svgHtml: `<svg viewBox="0 0 280 185" xmlns="http://www.w3.org/2000/svg" class="w-full max-w-sm mx-auto">
        <rect width="280" height="185" rx="8" fill="#ffffff"/>
        <polygon points="40,145 240,145 200,50 85,50" fill="#e8f0fe" stroke="#1a73e8" stroke-width="2.2"/>
        <line x1="85" y1="50" x2="85" y2="145" stroke="#d93025" stroke-width="1.6" stroke-dasharray="4,3"/>
        <line x1="200" y1="50" x2="200" y2="145" stroke="#d93025" stroke-width="1.6" stroke-dasharray="4,3"/>
        <rect x="85" y="135" width="10" height="10" fill="none" stroke="#d93025" stroke-width="1.2"/>
        <text x="77" y="44" font-size="11" font-weight="bold" fill="#111">D</text>
        <text x="204" y="44" font-size="11" font-weight="bold" fill="#111">C</text>
        <text x="28" y="152" font-size="11" font-weight="bold" fill="#111">A</text>
        <text x="246" y="152" font-size="11" font-weight="bold" fill="#111">B</text>
        <text x="142" y="42" text-anchor="middle" font-size="11" font-weight="bold" fill="#1a73e8">b₂</text>
        <text x="142" y="165" text-anchor="middle" font-size="11" font-weight="bold" fill="#1a73e8">b₁</text>
        <text x="76" y="102" text-anchor="end" font-size="11" font-weight="bold" fill="#d93025">h</text>
      </svg>`,
    };
  }

  // 2. Chapter 2: Logo Shaded Area (Revision Exercise 2 Q16)
  if (q.includes('revision ex 2 q16') || (q.includes('four quarter circles') && q.includes('logo'))) {
    return {
      title: 'Shaded Logo Area (Revision Exercise 2 Q16)',
      caption: '6 cm square with four unshaded quarter circles of radius 3 cm',
      svgHtml: `<svg viewBox="0 0 240 210" xmlns="http://www.w3.org/2000/svg" class="w-full max-w-xs mx-auto">
        <rect width="240" height="210" rx="8" fill="#ffffff"/>
        <rect x="50" y="35" width="140" height="140" fill="#fce8e6" stroke="#111" stroke-width="2.2"/>
        <path d="M 50,35 L 120,35 A 70,70 0 0,1 50,105 Z" fill="#ffffff" stroke="#1a73e8" stroke-width="1.8"/>
        <path d="M 190,35 L 190,105 A 70,70 0 0,1 120,35 Z" fill="#ffffff" stroke="#1a73e8" stroke-width="1.8"/>
        <path d="M 190,175 L 120,175 A 70,70 0 0,1 190,105 Z" fill="#ffffff" stroke="#1a73e8" stroke-width="1.8"/>
        <path d="M 50,175 L 50,105 A 70,70 0 0,1 120,175 Z" fill="#ffffff" stroke="#1a73e8" stroke-width="1.8"/>
        <text x="85" y="28" text-anchor="middle" font-size="11" font-weight="bold" fill="#111">3 cm</text>
        <text x="155" y="28" text-anchor="middle" font-size="11" font-weight="bold" fill="#111">3 cm</text>
        <text x="120" y="109" text-anchor="middle" font-size="11" font-weight="bold" fill="#c5221f">Shaded</text>
        <text x="120" y="195" text-anchor="middle" font-size="10.5" fill="#444">Side = 6 cm</text>
      </svg>`,
    };
  }

  // 3. Chapter 3: Rectangular Box ABCDPQRS (Exercise 3.4 Q1)
  if (q.includes('abcdpqrs') || (q.includes('exercise 3.4 q1') && q.includes('3.2'))) {
    return {
      title: 'Rectangular Box ABCDPQRS (Exercise 3.4 Q1)',
      caption: 'AB = 3.2 m, BC = 1.8 m, CR = 2.4 m with space diagonal AR',
      svgHtml: `<svg viewBox="0 0 360 225" xmlns="http://www.w3.org/2000/svg" class="w-full max-w-md mx-auto">
        <rect width="360" height="225" rx="8" fill="#ffffff"/>
        <line x1="115" y1="35" x2="115" y2="130" stroke="#555" stroke-width="1.5" stroke-dasharray="4,3"/>
        <line x1="115" y1="130" x2="55" y2="180" stroke="#555" stroke-width="1.5" stroke-dasharray="4,3"/>
        <line x1="115" y1="130" x2="295" y2="130" stroke="#555" stroke-width="1.5" stroke-dasharray="4,3"/>
        <line x1="55" y1="180" x2="295" y2="35" stroke="#d93025" stroke-width="2.2" stroke-dasharray="5,3"/>
        <line x1="55" y1="180" x2="295" y2="130" stroke="#188038" stroke-width="1.7" stroke-dasharray="3,2"/>
        <rect x="55" y="85" width="180" height="95" fill="none" stroke="#1a73e8" stroke-width="2.2"/>
        <line x1="55" y1="85" x2="115" y2="35" stroke="#1a73e8" stroke-width="2.2"/>
        <line x1="235" y1="85" x2="295" y2="35" stroke="#1a73e8" stroke-width="2.2"/>
        <line x1="235" y1="180" x2="295" y2="130" stroke="#1a73e8" stroke-width="2.2"/>
        <line x1="115" y1="35" x2="295" y2="35" stroke="#1a73e8" stroke-width="2.2"/>
        <line x1="295" y1="35" x2="295" y2="130" stroke="#1a73e8" stroke-width="2.2"/>
        <text x="42" y="190" font-size="12" font-weight="bold" fill="#111">A</text>
        <text x="240" y="190" font-size="12" font-weight="bold" fill="#111">B</text>
        <text x="303" y="135" font-size="12" font-weight="bold" fill="#111">C</text>
        <text x="100" y="130" font-size="12" font-weight="bold" fill="#111">D</text>
        <text x="42" y="83" font-size="12" font-weight="bold" fill="#111">P</text>
        <text x="240" y="83" font-size="12" font-weight="bold" fill="#111">Q</text>
        <text x="303" y="35" font-size="12" font-weight="bold" fill="#111">R</text>
        <text x="100" y="33" font-size="12" font-weight="bold" fill="#111">S</text>
        <text x="145" y="200" text-anchor="middle" font-size="11" font-weight="bold" fill="#1a73e8">3.2 m</text>
        <text x="280" y="166" font-size="11" font-weight="bold" fill="#1a73e8">1.8 m</text>
        <text x="315" y="88" font-size="11" font-weight="bold" fill="#1a73e8">2.4 m</text>
      </svg>`,
    };
  }

  // 4. Chapter 3: Right Pyramid OPQRS (Exercise 3.4 Q6)
  if (q.includes('right pyramid opqrs') || (q.includes('exercise 3.4 q6') && q.includes('opqrs'))) {
    return {
      title: 'Right Pyramid OPQRS (Exercise 3.4 Q6)',
      caption: 'Rectangular base 8 cm × 6 cm with vertical height 10 cm',
      svgHtml: `<svg viewBox="0 0 320 220" xmlns="http://www.w3.org/2000/svg" class="w-full max-w-sm mx-auto">
        <rect width="320" height="220" rx="8" fill="#ffffff"/>
        <line x1="95" y1="135" x2="275" y2="135" stroke="#555" stroke-width="1.5" stroke-dasharray="4,3"/>
        <line x1="95" y1="135" x2="45" y2="185" stroke="#555" stroke-width="1.5" stroke-dasharray="4,3"/>
        <line x1="45" y1="185" x2="225" y2="185" stroke="#1a73e8" stroke-width="2.2"/>
        <line x1="225" y1="185" x2="275" y2="135" stroke="#1a73e8" stroke-width="2.2"/>
        <line x1="160" y1="30" x2="160" y2="160" stroke="#d93025" stroke-width="1.8" stroke-dasharray="4,2"/>
        <line x1="160" y1="160" x2="250" y2="160" stroke="#188038" stroke-width="1.6" stroke-dasharray="3,2"/>
        <line x1="160" y1="30" x2="250" y2="160" stroke="#188038" stroke-width="1.6" stroke-dasharray="3,2"/>
        <line x1="160" y1="30" x2="45" y2="185" stroke="#111" stroke-width="2"/>
        <line x1="160" y1="30" x2="225" y2="185" stroke="#111" stroke-width="2"/>
        <line x1="160" y1="30" x2="275" y2="135" stroke="#111" stroke-width="2"/>
        <line x1="160" y1="30" x2="95" y2="135" stroke="#555" stroke-width="1.5" stroke-dasharray="4,3"/>
        <text x="160" y="22" text-anchor="middle" font-size="12" font-weight="bold" fill="#111">O</text>
        <text x="34" y="193" font-size="12" font-weight="bold" fill="#111">P</text>
        <text x="232" y="193" font-size="12" font-weight="bold" fill="#111">Q</text>
        <text x="283" y="137" font-size="12" font-weight="bold" fill="#111">R</text>
        <text x="82" y="133" font-size="12" font-weight="bold" fill="#111">S</text>
        <text x="152" y="102" text-anchor="end" font-size="11" font-weight="bold" fill="#d93025">10 cm</text>
        <text x="135" y="203" text-anchor="middle" font-size="11" font-weight="bold" fill="#1a73e8">8 cm</text>
        <text x="262" y="170" font-size="11" font-weight="bold" fill="#1a73e8">6 cm</text>
      </svg>`,
    };
  }

  // 5. Chapter 5: Graphs of sin θ and cos θ (Exercise 5.5, Fig 5.17)
  if (q.includes('fig 5.17') || (q.includes('exercise 5.5') && q.includes('cosine graph'))) {
    return {
      title: 'Graphs of f(θ) = sin θ and f(θ) = cos θ (Figure 5.17)',
      caption: 'Solid blue: y = sin θ  |  Dashed red: y = cos θ for -360° ≤ θ ≤ 360°',
      svgHtml: `<svg viewBox="0 0 500 215" xmlns="http://www.w3.org/2000/svg" class="w-full max-w-lg mx-auto">
        <defs>
          <marker id="f4-trig-arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#111"/>
          </marker>
        </defs>
        <rect width="500" height="215" rx="8" fill="#ffffff"/>
        <line x1="25" y1="115" x2="475" y2="115" stroke="#111" stroke-width="1.8" marker-end="url(#f4-trig-arrow)"/>
        <line x1="250" y1="198" x2="250" y2="20" stroke="#111" stroke-width="1.8" marker-end="url(#f4-trig-arrow)"/>
        <path d="M 50,115 Q 75,50 100,50 Q 125,50 150,115 Q 175,180 200,180 Q 225,180 250,115 Q 275,50 300,50 Q 325,50 350,115 Q 375,180 400,180 Q 425,180 450,115" fill="none" stroke="#1a73e8" stroke-width="2.2"/>
        <path d="M 50,50 Q 75,50 100,115 Q 125,180 150,180 Q 175,180 200,115 Q 225,50 250,50 Q 275,50 300,115 Q 325,180 350,180 Q 375,180 400,115 Q 425,50 450,50" fill="none" stroke="#d93025" stroke-width="2" stroke-dasharray="5,3"/>
        <text x="240" y="52" text-anchor="end" font-size="10.5" font-weight="bold">1</text>
        <text x="240" y="185" text-anchor="end" font-size="10.5" font-weight="bold">-1</text>
        <text x="50" y="132" text-anchor="middle" font-size="10">-360°</text>
        <text x="150" y="132" text-anchor="middle" font-size="10">-180°</text>
        <text x="300" y="132" text-anchor="middle" font-size="10">90°</text>
        <text x="350" y="132" text-anchor="middle" font-size="10">180°</text>
        <text x="450" y="132" text-anchor="middle" font-size="10">360°</text>
        <text x="462" y="102" font-size="11" font-weight="bold" fill="#1a73e8">sin θ</text>
        <text x="462" y="48" font-size="11" font-weight="bold" fill="#d93025">cos θ</text>
      </svg>`,
    };
  }

  // 6. Chapter 8: Revision Exercise 8 Q3(a) & Q3(b) Feasible Regions
  if (q.includes('revision exercise 8 q3') && q.includes('feasible region')) {
    return {
      title: 'Feasible Regions — Revision Exercise 8 Q3(a) & Q3(b)',
      caption: 'Unshaded white triangles represent the feasible regions bounded by the labelled solid lines',
      svgHtml: `<svg viewBox="0 0 760 250" xmlns="http://www.w3.org/2000/svg" class="w-full max-w-2xl mx-auto">
        <defs>
          <marker id="f4-lp-arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#111"/>
          </marker>
        </defs>
        <rect width="760" height="250" rx="8" fill="#ffffff"/>
        <text x="180" y="18" text-anchor="middle" font-family="sans-serif" font-weight="bold" font-size="12">(a) Revision Exercise 8 Q3(a)</text>
        <line x1="35" y1="205" x2="325" y2="205" stroke="#111" stroke-width="1.8" marker-end="url(#f4-lp-arrow)"/>
        <line x1="75" y1="230" x2="75" y2="28" stroke="#111" stroke-width="1.8" marker-end="url(#f4-lp-arrow)"/>
        <rect x="35" y="35" width="120" height="170" fill="#fce8e6" fill-opacity="0.65"/>
        <rect x="35" y="205" width="290" height="25" fill="#e8eaed" fill-opacity="0.85"/>
        <polygon points="75,35 325,35 325,205 235,205 155,115 75,35" fill="#e6f4ea" fill-opacity="0.65"/>
        <polygon points="155,205 235,205 155,115" fill="#fff" stroke="#188038" stroke-width="2"/>
        <line x1="155" y1="230" x2="155" y2="28" stroke="#d93025" stroke-width="2"/>
        <line x1="65" y1="14" x2="255" y2="227.5" stroke="#188038" stroke-width="2.2"/>
        <text x="162" y="85" font-size="10.5" font-weight="bold" fill="#d93025">x = 4</text>
        <text x="108" y="48" font-size="10.5" font-weight="bold" fill="#137333">3x + 2y = 24</text>
        <text x="190" y="182" text-anchor="middle" font-size="10.5" font-weight="bold">Feasible</text>
        <text x="190" y="194" text-anchor="middle" font-size="10.5" font-weight="bold">region</text>
        <text x="155" y="218" text-anchor="middle" font-size="10">4</text>
        <text x="235" y="218" text-anchor="middle" font-size="10">8</text>
        <text x="68" y="203" text-anchor="end" font-size="10">0</text>

        <text x="565" y="18" text-anchor="middle" font-family="sans-serif" font-weight="bold" font-size="12">(b) Revision Exercise 8 Q3(b)</text>
        <line x1="395" y1="190" x2="735" y2="190" stroke="#111" stroke-width="1.8" marker-end="url(#f4-lp-arrow)"/>
        <line x1="445" y1="230" x2="445" y2="28" stroke="#111" stroke-width="1.8" marker-end="url(#f4-lp-arrow)"/>
        <polygon points="395,230 395,28 595,28 445,190" fill="#e8f0fe" fill-opacity="0.7"/>
        <polygon points="445,58 735,58 735,212 675,190 445,58" fill="#e6f4ea" fill-opacity="0.7"/>
        <rect x="395" y="190" width="340" height="40" fill="#fef7e0" fill-opacity="0.8"/>
        <polygon points="445,190 675,190 531.25,107.5" fill="#fff" stroke="#188038" stroke-width="2"/>
        <line x1="405" y1="228" x2="605" y2="37" stroke="#1a73e8" stroke-width="2"/>
        <line x1="395" y1="29.3" x2="725" y2="218.7" stroke="#188038" stroke-width="2.2"/>
        <text x="560" y="170" text-anchor="middle" font-size="11" font-weight="bold">Feasible region</text>
        <text x="675" y="203" text-anchor="middle" font-size="10">10</text>
        <text x="438" y="62" text-anchor="end" font-size="10">6</text>
        <text x="438" y="188" text-anchor="end" font-size="10">0</text>
      </svg>`,
    };
  }

  return null;
}
