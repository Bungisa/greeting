import type { ExtractedTextbookExerciseSeed } from './extractedTextbookExerciseBank.ts';
import type { QuestionDiagramSpec } from '../utils/questionDiagramGenerator.ts';

export type MathStd5SeedTuple = [
  chapterTopic: string,
  subTopic: string,
  exerciseRef: string,
  questionText: string,
  correctAnswer: string,
  explanation: string,
];

const MATH_STD5_TEXTBOOK_TITLE =
  "Mathematics Pupil's Book Standard Five (TIE 2023 Syllabus)";

const STD5_CH2_EX1_Q8_SVG = `<svg viewBox="0 0 280 130" class="w-full max-w-[320px] h-auto mx-auto" xmlns="http://www.w3.org/2000/svg">
  <rect width="280" height="130" rx="10" fill="#ffffff" stroke="#e2e8f0" stroke-width="1.5" />
  <line x1="25" y1="65" x2="255" y2="65" stroke="#0f172a" stroke-width="1.6" />
  <path d="M 25,65 A 57.5,57.5 0 0,0 140,65" fill="none" stroke="#0f172a" stroke-width="2.1" />
  <path d="M 140,65 A 57.5,57.5 0 0,1 255,65" fill="none" stroke="#0f172a" stroke-width="2.1" />
  <circle cx="82.5" cy="65" r="3" fill="#0f172a" />
  <circle cx="197.5" cy="65" r="3" fill="#0f172a" />
  <text x="82.5" y="50" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">20 cm</text>
  <text x="197.5" y="84" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">20 cm</text>
</svg>`;

const STD5_CH2_EX1_Q9_SVG = `<svg viewBox="0 0 300 130" class="w-full max-w-[340px] h-auto mx-auto" xmlns="http://www.w3.org/2000/svg">
  <rect width="300" height="130" rx="10" fill="#ffffff" stroke="#e2e8f0" stroke-width="1.5" />
  <path d="M 70,22 L 210,22 A 40,40 0 0,1 210,102 L 70,102 A 40,40 0 0,1 70,22 Z" fill="#f8fafc" stroke="#0f172a" stroke-width="2" />
  <line x1="70" y1="22" x2="70" y2="102" stroke="#64748b" stroke-width="1.2" stroke-dasharray="4,3" />
  <line x1="210" y1="22" x2="210" y2="102" stroke="#64748b" stroke-width="1.2" stroke-dasharray="4,3" />
  <text x="140" y="120" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">200 m</text>
  <text x="274" y="66" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a" transform="rotate(-90 274 66)">100 m</text>
</svg>`;

const STD5_CH2_EX2_Q8_SVG = `<svg viewBox="0 0 210 150" class="w-full max-w-[260px] h-auto mx-auto" xmlns="http://www.w3.org/2000/svg">
  <rect width="210" height="150" rx="10" fill="#ffffff" stroke="#e2e8f0" stroke-width="1.5" />
  <circle cx="85" cy="75" r="56" fill="#e67c24" stroke="#0f172a" stroke-width="1.6" />
  <circle cx="85" cy="75" r="28" fill="#ffffff" stroke="#0f172a" stroke-width="1.6" />
  <circle cx="85" cy="75" r="3" fill="#1d4ed8" />
  <line x1="85" y1="75" x2="113" y2="75" stroke="#1d4ed8" stroke-width="1.8" />
  <line x1="85" y1="75" x2="125" y2="35" stroke="#1d4ed8" stroke-width="1.8" />
  <text x="150" y="80" font-size="11.5" font-weight="700" fill="#0f172a">1.4 cm</text>
  <text x="134" y="34" font-size="11.5" font-weight="700" fill="#0f172a">2.8 cm</text>
</svg>`;

const STD5_CH2_REV_Q1_SVG = `<svg viewBox="0 0 180 155" class="w-full max-w-[240px] h-auto mx-auto" xmlns="http://www.w3.org/2000/svg">
  <rect width="180" height="155" rx="10" fill="#ffffff" stroke="#e2e8f0" stroke-width="1.5" />
  <path d="M 90,18 A 60,60 0 0,0 90,138 L 90,118 A 40,40 0 0,1 90,38 Z" fill="#f4a595" stroke="#0f172a" stroke-width="1.6" />
  <line x1="115" y1="38" x2="115" y2="118" stroke="#1d4ed8" stroke-width="1.4" />
  <line x1="145" y1="18" x2="145" y2="138" stroke="#1d4ed8" stroke-width="1.4" />
  <text x="108" y="78" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a" transform="rotate(-90 108 78)">20 m</text>
  <text x="138" y="78" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a" transform="rotate(-90 138 78)">30 m</text>
</svg>`;

const STD5_CH2_REV_Q8_SVG = `<svg viewBox="0 0 160 155" class="w-full max-w-[220px] h-auto mx-auto" xmlns="http://www.w3.org/2000/svg">
  <rect width="160" height="155" rx="10" fill="#ffffff" stroke="#e2e8f0" stroke-width="1.5" />
  <rect x="25" y="22" width="110" height="110" fill="#a88c5d" stroke="#0f172a" stroke-width="1.6" />
  <circle cx="80" cy="77" r="55" fill="#ffffff" stroke="#0f172a" stroke-width="1.4" />
  <circle cx="80" cy="77" r="3" fill="#1d4ed8" />
  <line x1="80" y1="77" x2="135" y2="77" stroke="#1d4ed8" stroke-width="1.8" />
  <text x="108" y="71" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">14 cm</text>
</svg>`;

const STD5_CH3_EX5_Q5_SVG = `<svg viewBox="0 0 460 180" class="w-full max-w-[460px] h-auto mx-auto" xmlns="http://www.w3.org/2000/svg">
  <rect width="460" height="180" rx="10" fill="#ffffff" stroke="#e2e8f0" stroke-width="1.5" />
  <!-- (a) 30 -->
  <text x="14" y="28" font-size="12" font-weight="700" fill="#0f172a">(a)</text>
  <line x1="62" y1="28" x2="40" y2="68" stroke="#d93025" stroke-width="1.7" />
  <line x1="62" y1="28" x2="88" y2="68" stroke="#d93025" stroke-width="1.7" />
  <line x1="88" y1="68" x2="66" y2="118" stroke="#d93025" stroke-width="1.7" />
  <line x1="88" y1="68" x2="114" y2="118" stroke="#d93025" stroke-width="1.7" />
  <circle cx="62" cy="28" r="14" fill="#fff" stroke="#d93025" stroke-width="1.6" /><text x="62" y="32" text-anchor="middle" font-size="11.5" font-weight="700">30</text>
  <circle cx="40" cy="68" r="14" fill="#fff" stroke="#d93025" stroke-width="1.6" /><text x="40" y="72" text-anchor="middle" font-size="11.5" font-weight="700">2</text>
  <circle cx="88" cy="68" r="14" fill="#fff" stroke="#d93025" stroke-width="1.6" />
  <circle cx="66" cy="118" r="14" fill="#fff" stroke="#d93025" stroke-width="1.6" /><text x="66" y="122" text-anchor="middle" font-size="11.5" font-weight="700">3</text>
  <circle cx="114" cy="118" r="14" fill="#fff" stroke="#d93025" stroke-width="1.6" />
  <!-- (b) 60 -->
  <text x="158" y="28" font-size="12" font-weight="700" fill="#0f172a">(b)</text>
  <line x1="210" y1="28" x2="184" y2="63" stroke="#d93025" stroke-width="1.7" />
  <line x1="210" y1="28" x2="236" y2="63" stroke="#d93025" stroke-width="1.7" />
  <line x1="236" y1="63" x2="210" y2="108" stroke="#d93025" stroke-width="1.7" />
  <line x1="236" y1="63" x2="262" y2="108" stroke="#d93025" stroke-width="1.7" />
  <line x1="262" y1="108" x2="236" y2="153" stroke="#d93025" stroke-width="1.7" />
  <line x1="262" y1="108" x2="288" y2="153" stroke="#d93025" stroke-width="1.7" />
  <circle cx="210" cy="28" r="14" fill="#fff" stroke="#d93025" stroke-width="1.6" /><text x="210" y="32" text-anchor="middle" font-size="11.5" font-weight="700">60</text>
  <circle cx="184" cy="63" r="14" fill="#fff" stroke="#d93025" stroke-width="1.6" />
  <circle cx="236" cy="63" r="14" fill="#fff" stroke="#d93025" stroke-width="1.6" /><text x="236" y="67" text-anchor="middle" font-size="11.5" font-weight="700">30</text>
  <circle cx="210" cy="108" r="14" fill="#fff" stroke="#d93025" stroke-width="1.6" /><text x="210" y="112" text-anchor="middle" font-size="11.5" font-weight="700">2</text>
  <circle cx="262" cy="108" r="14" fill="#fff" stroke="#d93025" stroke-width="1.6" />
  <circle cx="236" cy="153" r="14" fill="#fff" stroke="#d93025" stroke-width="1.6" /><text x="236" y="157" text-anchor="middle" font-size="11.5" font-weight="700">3</text>
  <circle cx="288" cy="153" r="14" fill="#fff" stroke="#d93025" stroke-width="1.6" /><text x="288" y="157" text-anchor="middle" font-size="11.5" font-weight="700">5</text>
  <!-- (c) 51 -->
  <text x="328" y="28" font-size="12" font-weight="700" fill="#0f172a">(c)</text>
  <line x1="380" y1="28" x2="354" y2="68" stroke="#d93025" stroke-width="1.7" />
  <line x1="380" y1="28" x2="406" y2="68" stroke="#d93025" stroke-width="1.7" />
  <circle cx="380" cy="28" r="14" fill="#fff" stroke="#d93025" stroke-width="1.6" /><text x="380" y="32" text-anchor="middle" font-size="11.5" font-weight="700">51</text>
  <circle cx="354" cy="68" r="14" fill="#fff" stroke="#d93025" stroke-width="1.6" /><text x="354" y="72" text-anchor="middle" font-size="11.5" font-weight="700">3</text>
  <circle cx="406" cy="68" r="14" fill="#fff" stroke="#d93025" stroke-width="1.6" />
</svg>`;

export function getMathStd5DiagramSvg(
  questionText: string,
  _topic?: string,
  _subTopic?: string
): QuestionDiagramSpec | null {
  const q = String(questionText || '');

  // Chapter 2 & Chapter 3 Textbook SVG Figures
  if (q.includes('[Ch.2 Exercise 1 Q8]')) {
    return {
      title: 'Two Semicircles Figure (Ch.2 Exercise 1 Q8)',
      caption: 'Two opposite semicircles with diameters 20 cm and 20 cm (π = 3.14)',
      svgHtml: STD5_CH2_EX1_Q8_SVG,
    };
  }
  if (q.includes('[Ch.2 Exercise 1 Q9]')) {
    return {
      title: 'Playing Ground Circumference (Ch.2 Exercise 1 Q9)',
      caption: 'Rectangular section (200 m) with two semicircular ends of diameter 100 m (π = 3.14)',
      svgHtml: STD5_CH2_EX1_Q9_SVG,
    };
  }
  if (q.includes('[Ch.2 Exercise 2 Q8]')) {
    return {
      title: 'Shaded Concentric Disc (Ch.2 Exercise 2 Q8)',
      caption: 'Inner radius 1.4 cm, outer radius 2.8 cm (π = 3.14)',
      svgHtml: STD5_CH2_EX2_Q8_SVG,
    };
  }
  if (q.includes('[Ch.2 Revision exercise Q1]')) {
    return {
      title: 'Semicircular Shaded Ring (Ch.2 Revision Exercise Q1)',
      caption: 'Inner diameter 20 m, outer diameter 30 m',
      svgHtml: STD5_CH2_REV_Q1_SVG,
    };
  }
  if (q.includes('[Ch.2 Revision exercise Q8]')) {
    return {
      title: 'Square with Inscribed Circle (Ch.2 Revision Exercise Q8)',
      caption: 'Circle of radius 14 cm inscribed inside a square (π = 3.14)',
      svgHtml: STD5_CH2_REV_Q8_SVG,
    };
  }
  if (q.includes('[Ch.3 Exercise 5 Q5]')) {
    return {
      title: 'Prime Factor Tree Diagrams (Ch.3 Exercise 5 Q5)',
      caption: 'Complete the missing factors for (a) 30, (b) 60, and (c) 51',
      svgHtml: STD5_CH3_EX5_Q5_SVG,
    };
  }

  return null;
}

export const MATH_STD5_TUPLES: MathStd5SeedTuple[] = [
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Multiplication of metric units of length",
    "Ch.1 Exercise 1 Q1",
    "Multiply the following measurements:\n$$\\begin{array}{c r r r} & \\quad\\mathbf{km} & \\qquad\\quad\\mathbf{m} & \\qquad\\quad\\mathbf{cm} \\\\[7pt] & \\quad 1 & \\qquad\\quad 510 & \\qquad\\quad 21 \\\\[6pt] \\times &  &  & \\qquad\\quad 9 \\\\[7pt] \\hline \\end{array}$$",
    "$13\\text{ km}\\quad 591\\text{ m}\\quad 89\\text{ cm}$",
    "Multiply each unit column of (1 km  510 m  21 cm) by 9 starting from the smallest unit (cm) and regrouping/carrying into the next larger unit gives $13\\text{ km}\\quad 591\\text{ m}\\quad 89\\text{ cm}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Multiplication of metric units of length",
    "Ch.1 Exercise 1 Q2",
    "Multiply the following measurements:\n$$\\begin{array}{c r r r} & \\quad\\mathbf{km} & \\qquad\\quad\\mathbf{m} & \\qquad\\quad\\mathbf{cm} \\\\[7pt] & \\quad 10 & \\qquad\\quad 133 & \\qquad\\quad 44 \\\\[6pt] \\times &  &  & \\qquad\\quad 14 \\\\[7pt] \\hline \\end{array}$$",
    "$141\\text{ km}\\quad 868\\text{ m}\\quad 16\\text{ cm}$",
    "Multiply each unit column of (10 km  133 m  44 cm) by 14 starting from the smallest unit (cm) and regrouping/carrying into the next larger unit gives $141\\text{ km}\\quad 868\\text{ m}\\quad 16\\text{ cm}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Multiplication of metric units of length",
    "Ch.1 Exercise 1 Q3",
    "Multiply the following measurements:\n$$\\begin{array}{c r r r} & \\quad\\mathbf{m} & \\qquad\\quad\\mathbf{cm} & \\qquad\\quad\\mathbf{mm} \\\\[7pt] & \\quad 17 & \\qquad\\quad 72 & \\qquad\\quad 9 \\\\[6pt] \\times &  &  & \\qquad\\quad 2 \\\\[7pt] \\hline \\end{array}$$",
    "$35\\text{ m}\\quad 45\\text{ cm}\\quad 8\\text{ mm}$",
    "Multiply each unit column of (17 m  72 cm  9 mm) by 2 starting from the smallest unit (mm) and regrouping/carrying into the next larger unit gives $35\\text{ m}\\quad 45\\text{ cm}\\quad 8\\text{ mm}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Multiplication of metric units of length",
    "Ch.1 Exercise 1 Q4",
    "Multiply the following measurements:\n$$\\begin{array}{c r r r} & \\quad\\mathbf{km} & \\qquad\\quad\\mathbf{dam} & \\qquad\\quad\\mathbf{dm} \\\\[7pt] & \\quad 15 & \\qquad\\quad 95 & \\qquad\\quad 62 \\\\[6pt] \\times &  &  & \\qquad\\quad 8 \\\\[7pt] \\hline \\end{array}$$",
    "$127\\text{ km}\\quad 64\\text{ dam}\\quad 96\\text{ dm}$",
    "Multiply each unit column of (15 km  95 dam  62 dm) by 8 starting from the smallest unit (dm) and regrouping/carrying into the next larger unit gives $127\\text{ km}\\quad 64\\text{ dam}\\quad 96\\text{ dm}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Multiplication of metric units of length",
    "Ch.1 Exercise 1 Q5",
    "Multiply the following measurements:\n$$\\begin{array}{c r r r} & \\quad\\mathbf{km} & \\qquad\\quad\\mathbf{m} & \\qquad\\quad\\mathbf{cm} \\\\[7pt] & \\quad 8 & \\qquad\\quad 2 & \\qquad\\quad 9 \\\\[6pt] \\times &  &  & \\qquad\\quad 5 \\\\[7pt] \\hline \\end{array}$$",
    "$40\\text{ km}\\quad 10\\text{ m}\\quad 45\\text{ cm}$",
    "Multiply each unit column of (8 km  2 m  9 cm) by 5 starting from the smallest unit (cm) and regrouping/carrying into the next larger unit gives $40\\text{ km}\\quad 10\\text{ m}\\quad 45\\text{ cm}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Multiplication of metric units of length",
    "Ch.1 Exercise 1 Q6",
    "Multiply the following measurements:\n$$\\begin{array}{c r r r} & \\quad\\mathbf{dm} & \\qquad\\quad\\mathbf{cm} & \\qquad\\quad\\mathbf{mm} \\\\[7pt] & \\quad 7 & \\qquad\\quad 1 & \\qquad\\quad 4 \\\\[6pt] \\times &  &  & \\qquad\\quad 8 \\\\[7pt] \\hline \\end{array}$$",
    "$57\\text{ dm}\\quad 1\\text{ cm}\\quad 2\\text{ mm}$",
    "Multiply each unit column of (7 dm  1 cm  4 mm) by 8 starting from the smallest unit (mm) and regrouping/carrying into the next larger unit gives $57\\text{ dm}\\quad 1\\text{ cm}\\quad 2\\text{ mm}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Multiplication of metric units of length",
    "Ch.1 Exercise 1 Q7",
    "Multiply the following measurements:\n$$\\begin{array}{c r r r} & \\quad\\mathbf{km} & \\qquad\\quad\\mathbf{dam} & \\qquad\\quad\\mathbf{dm} \\\\[7pt] & \\quad 27 & \\qquad\\quad 42 & \\qquad\\quad 31 \\\\[6pt] \\times &  &  & \\qquad\\quad 18 \\\\[7pt] \\hline \\end{array}$$",
    "$493\\text{ km}\\quad 61\\text{ dam}\\quad 58\\text{ dm}$",
    "Multiply each unit column of (27 km  42 dam  31 dm) by 18 starting from the smallest unit (dm) and regrouping/carrying into the next larger unit gives $493\\text{ km}\\quad 61\\text{ dam}\\quad 58\\text{ dm}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Multiplication of metric units of length",
    "Ch.1 Exercise 1 Q8",
    "Multiply the following measurements:\n$$\\begin{array}{c r r r} & \\quad\\mathbf{km} & \\qquad\\quad\\mathbf{m} & \\qquad\\quad\\mathbf{cm} \\\\[7pt] & \\quad 38 & \\qquad\\quad 31 & \\qquad\\quad 4 \\\\[6pt] \\times &  &  & \\qquad\\quad 29 \\\\[7pt] \\hline \\end{array}$$",
    "$1102\\text{ km}\\quad 900\\text{ m}\\quad 16\\text{ cm}$",
    "Multiply each unit column of (38 km  31 m  4 cm) by 29 starting from the smallest unit (cm) and regrouping/carrying into the next larger unit gives $1102\\text{ km}\\quad 900\\text{ m}\\quad 16\\text{ cm}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Multiplication of metric units of length",
    "Ch.1 Exercise 1 Q9",
    "Multiply the following measurements:\n$$\\begin{array}{c r r r} & \\quad\\mathbf{km} & \\qquad\\quad\\mathbf{m} & \\qquad\\quad\\mathbf{cm} \\\\[7pt] & \\quad 4 & \\qquad\\quad 18 & \\qquad\\quad 42 \\\\[6pt] \\times &  &  & \\qquad\\quad 10 \\\\[7pt] \\hline \\end{array}$$",
    "$40\\text{ km}\\quad 184\\text{ m}\\quad 20\\text{ cm}$",
    "Multiply each unit column of (4 km  18 m  42 cm) by 10 starting from the smallest unit (cm) and regrouping/carrying into the next larger unit gives $40\\text{ km}\\quad 184\\text{ m}\\quad 20\\text{ cm}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Multiplication of metric units of length",
    "Ch.1 Exercise 1 Q10",
    "Multiply the following measurements:\n$$\\begin{array}{c r r r} & \\quad\\mathbf{km} & \\qquad\\quad\\mathbf{m} & \\qquad\\quad\\mathbf{cm} \\\\[7pt] & \\quad 57 & \\qquad\\quad 82 & \\qquad\\quad 92 \\\\[6pt] \\times &  &  & \\qquad\\quad 5 \\\\[7pt] \\hline \\end{array}$$",
    "$285\\text{ km}\\quad 414\\text{ m}\\quad 60\\text{ cm}$",
    "Multiply each unit column of (57 km  82 m  92 cm) by 5 starting from the smallest unit (cm) and regrouping/carrying into the next larger unit gives $285\\text{ km}\\quad 414\\text{ m}\\quad 60\\text{ cm}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Multiplication of metric units of length",
    "Ch.1 Exercise 1 Q11",
    "In Makanya town there are two roads, the first road is 257 kilometres and 625 metres long and the second road is 5 times longer than the first road. What is the length of the second road?",
    "$1,288\\text{ km}\\quad 125\\text{ m}$",
    "Multiply $257\\text{ km}\\ 625\\text{ m}$ by $5$: $625\\text{ m} \\times 5 = 3,125\\text{ m} = 3\\text{ km}\\ 125\\text{ m}$; $257\\text{ km} \\times 5 + 3\\text{ km} = 1,288\\text{ km}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Multiplication of metric units of length",
    "Ch.1 Exercise 1 Q12",
    "The bus travelled from Dodoma region to Morogoro region with an average speed of 75 kilometres per hour. How long did the bus travel after 4 hours?",
    "$300\\text{ km}$",
    "Distance $= \\text{speed} \\times \\text{time} = 75\\text{ km/h} \\times 4\\text{ hours} = 300\\text{ km}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Multiplication of metric units of length",
    "Ch.1 Exercise 1 Q13",
    "Nine books of the same type have the same width. Find the total width of those books in cm and mm, if the width of each book is 3 cm and 8 mm.",
    "$34\\text{ cm}\\quad 2\\text{ mm}$",
    "Multiply $3\\text{ cm}\\ 8\\text{ mm}$ by $9$: $8\\text{ mm} \\times 9 = 72\\text{ mm} = 7\\text{ cm}\\ 2\\text{ mm}$; $3\\text{ cm} \\times 9 + 7\\text{ cm} = 34\\text{ cm}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Multiplication of metric units of mass",
    "Ch.1 Exercise 2 Q1",
    "Multiply the following measurements:\n$$\\begin{array}{c r r r} & \\quad\\mathbf{t} & \\qquad\\quad\\mathbf{kg} & \\qquad\\quad\\mathbf{dag} \\\\[7pt] & \\quad 30 & \\qquad\\quad 104 & \\qquad\\quad 34 \\\\[6pt] \\times &  &  & \\qquad\\quad 5 \\\\[7pt] \\hline \\end{array}$$",
    "$150\\text{ t}\\quad 521\\text{ kg}\\quad 70\\text{ dag}$",
    "Multiply each unit column of (30 t  104 kg  34 dag) by 5 starting from the smallest unit (dag) and regrouping/carrying into the next larger unit gives $150\\text{ t}\\quad 521\\text{ kg}\\quad 70\\text{ dag}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Multiplication of metric units of mass",
    "Ch.1 Exercise 2 Q2",
    "Multiply the following measurements:\n$$\\begin{array}{c r r r} & \\quad\\mathbf{dag} & \\qquad\\quad\\mathbf{dg} & \\qquad\\quad\\mathbf{mg} \\\\[7pt] & \\quad 8 & \\qquad\\quad 23 & \\qquad\\quad 21 \\\\[6pt] \\times &  &  & \\qquad\\quad 14 \\\\[7pt] \\hline \\end{array}$$",
    "$115\\text{ dag}\\quad 24\\text{ dg}\\quad 94\\text{ mg}$",
    "Multiply each unit column of (8 dag  23 dg  21 mg) by 14 starting from the smallest unit (mg) and regrouping/carrying into the next larger unit gives $115\\text{ dag}\\quad 24\\text{ dg}\\quad 94\\text{ mg}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Multiplication of metric units of mass",
    "Ch.1 Exercise 2 Q3",
    "Multiply the following measurements:\n$$\\begin{array}{c r r r} & \\quad\\mathbf{dag} & \\qquad\\quad\\mathbf{dg} & \\qquad\\quad\\mathbf{mg} \\\\[7pt] & \\quad 9 & \\qquad\\quad 41 & \\qquad\\quad 35 \\\\[6pt] \\times &  &  & \\qquad\\quad 11 \\\\[7pt] \\hline \\end{array}$$",
    "$103\\text{ dag}\\quad 54\\text{ dg}\\quad 85\\text{ mg}$",
    "Multiply each unit column of (9 dag  41 dg  35 mg) by 11 starting from the smallest unit (mg) and regrouping/carrying into the next larger unit gives $103\\text{ dag}\\quad 54\\text{ dg}\\quad 85\\text{ mg}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Multiplication of metric units of mass",
    "Ch.1 Exercise 2 Q4",
    "Multiply the following measurements:\n$$\\begin{array}{c r r r} & \\quad\\mathbf{dag} & \\qquad\\quad\\mathbf{dg} & \\qquad\\quad\\mathbf{mg} \\\\[7pt] & \\quad 12 & \\qquad\\quad 51 & \\qquad\\quad 15 \\\\[6pt] \\times &  &  & \\qquad\\quad 6 \\\\[7pt] \\hline \\end{array}$$",
    "$75\\text{ dag}\\quad 6\\text{ dg}\\quad 90\\text{ mg}$",
    "Multiply each unit column of (12 dag  51 dg  15 mg) by 6 starting from the smallest unit (mg) and regrouping/carrying into the next larger unit gives $75\\text{ dag}\\quad 6\\text{ dg}\\quad 90\\text{ mg}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Multiplication of metric units of mass",
    "Ch.1 Exercise 2 Q5",
    "Multiply the following measurements:\n$$\\begin{array}{c r r r} & \\quad\\mathbf{t} & \\qquad\\quad\\mathbf{kg} & \\qquad\\quad\\mathbf{dag} \\\\[7pt] & \\quad 26 & \\qquad\\quad 73 & \\qquad\\quad 62 \\\\[6pt] \\times &  &  & \\qquad\\quad 7 \\\\[7pt] \\hline \\end{array}$$",
    "$182\\text{ t}\\quad 515\\text{ kg}\\quad 34\\text{ dag}$",
    "Multiply each unit column of (26 t  73 kg  62 dag) by 7 starting from the smallest unit (dag) and regrouping/carrying into the next larger unit gives $182\\text{ t}\\quad 515\\text{ kg}\\quad 34\\text{ dag}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Multiplication of metric units of mass",
    "Ch.1 Exercise 2 Q6",
    "Multiply the following measurements:\n$$\\begin{array}{c r r r} & \\quad\\mathbf{dag} & \\qquad\\quad\\mathbf{dg} & \\qquad\\quad\\mathbf{mg} \\\\[7pt] & \\quad 11 & \\qquad\\quad 62 & \\qquad\\quad 25 \\\\[6pt] \\times &  &  & \\qquad\\quad 2 \\\\[7pt] \\hline \\end{array}$$",
    "$23\\text{ dag}\\quad 24\\text{ dg}\\quad 50\\text{ mg}$",
    "Multiply each unit column of (11 dag  62 dg  25 mg) by 2 starting from the smallest unit (mg) and regrouping/carrying into the next larger unit gives $23\\text{ dag}\\quad 24\\text{ dg}\\quad 50\\text{ mg}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Multiplication of metric units of mass",
    "Ch.1 Exercise 2 Q7",
    "Multiply the following measurements:\n$$\\begin{array}{c r r r} & \\quad\\mathbf{dag} & \\qquad\\quad\\mathbf{dg} & \\qquad\\quad\\mathbf{mg} \\\\[7pt] & \\quad 35 & \\qquad\\quad 53 & \\qquad\\quad 32 \\\\[6pt] \\times &  &  & \\qquad\\quad 16 \\\\[7pt] \\hline \\end{array}$$",
    "$568\\text{ dag}\\quad 53\\text{ dg}\\quad 12\\text{ mg}$",
    "Multiply each unit column of (35 dag  53 dg  32 mg) by 16 starting from the smallest unit (mg) and regrouping/carrying into the next larger unit gives $568\\text{ dag}\\quad 53\\text{ dg}\\quad 12\\text{ mg}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Multiplication of metric units of mass",
    "Ch.1 Exercise 2 Q8",
    "Multiply the following measurements:\n$$\\begin{array}{c r r r} & \\quad\\mathbf{t} & \\qquad\\quad\\mathbf{kg} & \\qquad\\quad\\mathbf{dag} \\\\[7pt] & \\quad 64 & \\qquad\\quad 48 & \\qquad\\quad 60 \\\\[6pt] \\times &  &  & \\qquad\\quad 10 \\\\[7pt] \\hline \\end{array}$$",
    "$640\\text{ t}\\quad 486\\text{ kg}\\quad 0\\text{ dag}$",
    "Multiply each unit column of (64 t  48 kg  60 dag) by 10 starting from the smallest unit (dag) and regrouping/carrying into the next larger unit gives $640\\text{ t}\\quad 486\\text{ kg}\\quad 0\\text{ dag}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Multiplication of metric units of mass",
    "Ch.1 Exercise 2 Q9",
    "Multiply the following measurements:\n$$\\begin{array}{c r r r} & \\quad\\mathbf{t} & \\qquad\\quad\\mathbf{kg} & \\qquad\\quad\\mathbf{dag} \\\\[7pt] & \\quad 45 & \\qquad\\quad 81 & \\qquad\\quad 31 \\\\[6pt] \\times &  &  & \\qquad\\quad 9 \\\\[7pt] \\hline \\end{array}$$",
    "$405\\text{ t}\\quad 731\\text{ kg}\\quad 79\\text{ dag}$",
    "Multiply each unit column of (45 t  81 kg  31 dag) by 9 starting from the smallest unit (dag) and regrouping/carrying into the next larger unit gives $405\\text{ t}\\quad 731\\text{ kg}\\quad 79\\text{ dag}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Multiplication of metric units of mass",
    "Ch.1 Exercise 2 Q10",
    "Multiply the following measurements:\n$$\\begin{array}{c r r r} & \\quad\\mathbf{dag} & \\qquad\\quad\\mathbf{dg} & \\qquad\\quad\\mathbf{mg} \\\\[7pt] & \\quad 65 & \\qquad\\quad 44 & \\qquad\\quad 57 \\\\[6pt] \\times &  &  & \\qquad\\quad 15 \\\\[7pt] \\hline \\end{array}$$",
    "$981\\text{ dag}\\quad 68\\text{ dg}\\quad 55\\text{ mg}$",
    "Multiply each unit column of (65 dag  44 dg  57 mg) by 15 starting from the smallest unit (mg) and regrouping/carrying into the next larger unit gives $981\\text{ dag}\\quad 68\\text{ dg}\\quad 55\\text{ mg}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Multiplication of metric units of mass",
    "Ch.1 Exercise 2 Q11",
    "A can of oil weighs 16 kg and 130 g. What is the mass of a crate with 22 such cans if the mass of the empty crate is ignored?",
    "$354\\text{ kg}\\quad 860\\text{ g}$",
    "Multiply $16\\text{ kg}\\ 130\\text{ g}$ by $22$: $130\\text{ g} \\times 22 = 2,860\\text{ g} = 2\\text{ kg}\\ 860\\text{ g}$; $16\\text{ kg} \\times 22 + 2\\text{ kg} = 354\\text{ kg}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Multiplication of metric units of mass",
    "Ch.1 Exercise 2 Q12",
    "A goat weighs 20 kg and 15 g. What is the total mass in kilograms and grams of 16 goats of the same mass?",
    "$320\\text{ kg}\\quad 240\\text{ g}$",
    "Multiply $20\\text{ kg}\\ 15\\text{ g}$ by $16$: $15\\text{ g} \\times 16 = 240\\text{ g}$; $20\\text{ kg} \\times 16 = 320\\text{ kg}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Multiplication of metric units of mass",
    "Ch.1 Exercise 2 Q13",
    "Forty-five cattle hides had the same mass. Find the total mass of all the hides in kg and g if each hide weighed 10 kg and 24 g.",
    "$451\\text{ kg}\\quad 80\\text{ g}$",
    "Multiply $10\\text{ kg}\\ 24\\text{ g}$ by $45$: $24\\text{ g} \\times 45 = 1,080\\text{ g} = 1\\text{ kg}\\ 80\\text{ g}$; $10\\text{ kg} \\times 45 + 1\\text{ kg} = 451\\text{ kg}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Multiplication of metric units of volume",
    "Ch.1 Exercise 3 Q1",
    "Multiply the following measurements:\n$$\\begin{array}{c r r} & \\quad\\mathbf{L} & \\qquad\\quad\\mathbf{mL} \\\\[7pt] & \\quad 50 & \\qquad\\quad 600 \\\\[6pt] \\times &  & \\qquad\\quad 2 \\\\[7pt] \\hline \\end{array}$$",
    "$101\\text{ L}\\quad 200\\text{ mL}$",
    "Multiply each unit column of (50 L  600 mL) by 2 starting from the smallest unit (mL) and regrouping/carrying into the next larger unit gives $101\\text{ L}\\quad 200\\text{ mL}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Multiplication of metric units of volume",
    "Ch.1 Exercise 3 Q2",
    "Multiply the following measurements:\n$$\\begin{array}{c r r} & \\quad\\mathbf{L} & \\qquad\\quad\\mathbf{mL} \\\\[7pt] & \\quad 12 & \\qquad\\quad 81 \\\\[6pt] \\times &  & \\qquad\\quad 10 \\\\[7pt] \\hline \\end{array}$$",
    "$120\\text{ L}\\quad 810\\text{ mL}$",
    "Multiply each unit column of (12 L  81 mL) by 10 starting from the smallest unit (mL) and regrouping/carrying into the next larger unit gives $120\\text{ L}\\quad 810\\text{ mL}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Multiplication of metric units of volume",
    "Ch.1 Exercise 3 Q3",
    "Multiply the following measurements:\n$$\\begin{array}{c r r} & \\quad\\mathbf{L} & \\qquad\\quad\\mathbf{mL} \\\\[7pt] & \\quad 12 & \\qquad\\quad 707 \\\\[6pt] \\times &  & \\qquad\\quad 14 \\\\[7pt] \\hline \\end{array}$$",
    "$177\\text{ L}\\quad 898\\text{ mL}$",
    "Multiply each unit column of (12 L  707 mL) by 14 starting from the smallest unit (mL) and regrouping/carrying into the next larger unit gives $177\\text{ L}\\quad 898\\text{ mL}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Multiplication of metric units of volume",
    "Ch.1 Exercise 3 Q4",
    "Multiply the following measurements:\n$$\\begin{array}{c r r} & \\quad\\mathbf{L} & \\qquad\\quad\\mathbf{mL} \\\\[7pt] & \\quad 421 & \\qquad\\quad 21 \\\\[6pt] \\times &  & \\qquad\\quad 5 \\\\[7pt] \\hline \\end{array}$$",
    "$2105\\text{ L}\\quad 105\\text{ mL}$",
    "Multiply each unit column of (421 L  21 mL) by 5 starting from the smallest unit (mL) and regrouping/carrying into the next larger unit gives $2105\\text{ L}\\quad 105\\text{ mL}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Multiplication of metric units of volume",
    "Ch.1 Exercise 3 Q5",
    "Multiply the following measurements:\n$$\\begin{array}{c r r} & \\quad\\mathbf{L} & \\qquad\\quad\\mathbf{mL} \\\\[7pt] & \\quad 223 & \\qquad\\quad 104 \\\\[6pt] \\times &  & \\qquad\\quad 10 \\\\[7pt] \\hline \\end{array}$$",
    "$2231\\text{ L}\\quad 40\\text{ mL}$",
    "Multiply each unit column of (223 L  104 mL) by 10 starting from the smallest unit (mL) and regrouping/carrying into the next larger unit gives $2231\\text{ L}\\quad 40\\text{ mL}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Multiplication of metric units of volume",
    "Ch.1 Exercise 3 Q6",
    "Multiply the following measurements:\n$$\\begin{array}{c r r} & \\quad\\mathbf{L} & \\qquad\\quad\\mathbf{mL} \\\\[7pt] & \\quad 6 & \\qquad\\quad 3 \\\\[6pt] \\times &  & \\qquad\\quad 200 \\\\[7pt] \\hline \\end{array}$$",
    "$1200\\text{ L}\\quad 600\\text{ mL}$",
    "Multiply each unit column of (6 L  3 mL) by 200 starting from the smallest unit (mL) and regrouping/carrying into the next larger unit gives $1200\\text{ L}\\quad 600\\text{ mL}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Multiplication of metric units of volume",
    "Ch.1 Exercise 3 Q7",
    "Multiply the following measurements:\n$$\\begin{array}{c r r} & \\quad\\mathbf{L} & \\qquad\\quad\\mathbf{mL} \\\\[7pt] & \\quad 82 & \\qquad\\quad 22 \\\\[6pt] \\times &  & \\qquad\\quad 5 \\\\[7pt] \\hline \\end{array}$$",
    "$410\\text{ L}\\quad 110\\text{ mL}$",
    "Multiply each unit column of (82 L  22 mL) by 5 starting from the smallest unit (mL) and regrouping/carrying into the next larger unit gives $410\\text{ L}\\quad 110\\text{ mL}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Multiplication of metric units of volume",
    "Ch.1 Exercise 3 Q8",
    "Multiply the following measurements:\n$$\\begin{array}{c r r} & \\quad\\mathbf{L} & \\qquad\\quad\\mathbf{mL} \\\\[7pt] & \\quad 47 & \\qquad\\quad 64 \\\\[6pt] \\times &  & \\qquad\\quad 15 \\\\[7pt] \\hline \\end{array}$$",
    "$705\\text{ L}\\quad 960\\text{ mL}$",
    "Multiply each unit column of (47 L  64 mL) by 15 starting from the smallest unit (mL) and regrouping/carrying into the next larger unit gives $705\\text{ L}\\quad 960\\text{ mL}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Multiplication of metric units of volume",
    "Ch.1 Exercise 3 Q9",
    "Multiply the following measurements:\n$$\\begin{array}{c r r} & \\quad\\mathbf{L} & \\qquad\\quad\\mathbf{mL} \\\\[7pt] & \\quad 161 & \\qquad\\quad 61 \\\\[6pt] \\times &  & \\qquad\\quad 14 \\\\[7pt] \\hline \\end{array}$$",
    "$2254\\text{ L}\\quad 854\\text{ mL}$",
    "Multiply each unit column of (161 L  61 mL) by 14 starting from the smallest unit (mL) and regrouping/carrying into the next larger unit gives $2254\\text{ L}\\quad 854\\text{ mL}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Multiplication of metric units of volume",
    "Ch.1 Exercise 3 Q10",
    "Multiply the following measurements:\n$$\\begin{array}{c r r} & \\quad\\mathbf{L} & \\qquad\\quad\\mathbf{mL} \\\\[7pt] & \\quad 78 & \\qquad\\quad 38 \\\\[6pt] \\times &  & \\qquad\\quad 32 \\\\[7pt] \\hline \\end{array}$$",
    "$2497\\text{ L}\\quad 216\\text{ mL}$",
    "Multiply each unit column of (78 L  38 mL) by 32 starting from the smallest unit (mL) and regrouping/carrying into the next larger unit gives $2497\\text{ L}\\quad 216\\text{ mL}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Multiplication of metric units of volume",
    "Ch.1 Exercise 3 Q11",
    "Multiply the following measurements:\n$$\\begin{array}{c r r} & \\quad\\mathbf{L} & \\qquad\\quad\\mathbf{mL} \\\\[7pt] & \\quad 62 & \\qquad\\quad 416 \\\\[6pt] \\times &  & \\qquad\\quad 6 \\\\[7pt] \\hline \\end{array}$$",
    "$374\\text{ L}\\quad 496\\text{ mL}$",
    "Multiply each unit column of (62 L  416 mL) by 6 starting from the smallest unit (mL) and regrouping/carrying into the next larger unit gives $374\\text{ L}\\quad 496\\text{ mL}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Multiplication of metric units of volume",
    "Ch.1 Exercise 3 Q12",
    "Multiply the following measurements:\n$$\\begin{array}{c r r} & \\quad\\mathbf{L} & \\qquad\\quad\\mathbf{mL} \\\\[7pt] & \\quad 54 & \\qquad\\quad 100 \\\\[6pt] \\times &  & \\qquad\\quad 10 \\\\[7pt] \\hline \\end{array}$$",
    "$541\\text{ L}\\quad 0\\text{ mL}$",
    "Multiply each unit column of (54 L  100 mL) by 10 starting from the smallest unit (mL) and regrouping/carrying into the next larger unit gives $541\\text{ L}\\quad 0\\text{ mL}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Multiplication of metric units of volume",
    "Ch.1 Exercise 3 Q13",
    "Multiply the following measurements:\n$$\\begin{array}{c r r} & \\quad\\mathbf{L} & \\qquad\\quad\\mathbf{mL} \\\\[7pt] & \\quad 23 & \\qquad\\quad 100 \\\\[6pt] \\times &  & \\qquad\\quad 6 \\\\[7pt] \\hline \\end{array}$$",
    "$138\\text{ L}\\quad 600\\text{ mL}$",
    "Multiply each unit column of (23 L  100 mL) by 6 starting from the smallest unit (mL) and regrouping/carrying into the next larger unit gives $138\\text{ L}\\quad 600\\text{ mL}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Multiplication of metric units of volume",
    "Ch.1 Exercise 3 Q14",
    "Multiply the following measurements:\n$$\\begin{array}{c r r} & \\quad\\mathbf{L} & \\qquad\\quad\\mathbf{mL} \\\\[7pt] & \\quad 23 & \\qquad\\quad 90 \\\\[6pt] \\times &  & \\qquad\\quad 5 \\\\[7pt] \\hline \\end{array}$$",
    "$115\\text{ L}\\quad 450\\text{ mL}$",
    "Multiply each unit column of (23 L  90 mL) by 5 starting from the smallest unit (mL) and regrouping/carrying into the next larger unit gives $115\\text{ L}\\quad 450\\text{ mL}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Multiplication of metric units of volume",
    "Ch.1 Exercise 3 Q15",
    "In a group of 60 people, each person used 25 litres and 750 millilitres of water. How many litres were used by all people?",
    "$1,545\\text{ L}$",
    "Multiply $25\\text{ L}\\ 750\\text{ mL}$ by $60$: $750\\text{ mL} \\times 60 = 45,000\\text{ mL} = 45\\text{ L}$; $25\\text{ L} \\times 60 + 45\\text{ L} = 1,545\\text{ L}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Division of metric units of length, mass and volume",
    "Ch.1 Exercise 4 Q1",
    "Divide the following measurements:\n$$\\begin{array}{r l} \\begin{array}{r} \\phantom{0} \\\\[7pt] 6\\;\\Big) \\end{array} & \\begin{array}{r r r} \\quad\\mathbf{m} & \\qquad\\quad\\mathbf{cm} & \\qquad\\quad\\mathbf{mm}\\; \\\\[7pt] \\hline \\quad 6 & \\qquad\\quad 56 & \\qquad\\quad 60\\; \\end{array} \\end{array}$$",
    "$1\\text{ m}\\quad 10\\text{ cm}\\quad 3.3333\\text{ mm}$",
    "Divide (6 m  56 cm  60 mm) by 6 starting from the largest unit (m), converting each remainder into the next smaller unit column, to obtain $1\\text{ m}\\quad 10\\text{ cm}\\quad 3.3333\\text{ mm}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Division of metric units of length, mass and volume",
    "Ch.1 Exercise 4 Q2",
    "Divide the following measurements:\n$$\\begin{array}{r l} \\begin{array}{r} \\phantom{0} \\\\[7pt] 9\\;\\Big) \\end{array} & \\begin{array}{r r r} \\quad\\mathbf{m} & \\qquad\\quad\\mathbf{dm} & \\qquad\\quad\\mathbf{cm}\\; \\\\[7pt] \\hline \\quad 3 & \\qquad\\quad 65 & \\qquad\\quad 22\\; \\end{array} \\end{array}$$",
    "$1\\text{ m}\\quad 0\\text{ dm}\\quad 8\\text{ cm}$",
    "Divide (3 m  65 dm  22 cm) by 9 starting from the largest unit (m), converting each remainder into the next smaller unit column, to obtain $1\\text{ m}\\quad 0\\text{ dm}\\quad 8\\text{ cm}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Division of metric units of length, mass and volume",
    "Ch.1 Exercise 4 Q3",
    "Divide the following measurements:\n$$\\begin{array}{r l} \\begin{array}{r} \\phantom{0} \\\\[7pt] 20\\;\\Big) \\end{array} & \\begin{array}{r r r} \\quad\\mathbf{km} & \\qquad\\quad\\mathbf{hm} & \\qquad\\quad\\mathbf{dam}\\; \\\\[7pt] \\hline \\quad 5 & \\qquad\\quad 200 & \\qquad\\quad 20\\; \\end{array} \\end{array}$$",
    "$1\\text{ km}\\quad 2\\text{ hm}\\quad 6\\text{ dam}$",
    "Divide (5 km  200 hm  20 dam) by 20 starting from the largest unit (km), converting each remainder into the next smaller unit column, to obtain $1\\text{ km}\\quad 2\\text{ hm}\\quad 6\\text{ dam}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Division of metric units of length, mass and volume",
    "Ch.1 Exercise 4 Q4",
    "Divide the following measurements:\n$$\\begin{array}{r l} \\begin{array}{r} \\phantom{0} \\\\[7pt] 8\\;\\Big) \\end{array} & \\begin{array}{r r r} \\quad\\mathbf{km} & \\qquad\\quad\\mathbf{dam} & \\qquad\\quad\\mathbf{m}\\; \\\\[7pt] \\hline \\quad 18 & \\qquad\\quad 45 & \\qquad\\quad 230\\; \\end{array} \\end{array}$$",
    "$2\\text{ km}\\quad 33\\text{ dam}\\quad 5\\text{ m}$",
    "Divide (18 km  45 dam  230 m) by 8 starting from the largest unit (km), converting each remainder into the next smaller unit column, to obtain $2\\text{ km}\\quad 33\\text{ dam}\\quad 5\\text{ m}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Division of metric units of length, mass and volume",
    "Ch.1 Exercise 4 Q5",
    "Divide the following measurements:\n$$\\begin{array}{r l} \\begin{array}{r} \\phantom{0} \\\\[7pt] 11\\;\\Big) \\end{array} & \\begin{array}{r r r} \\quad\\mathbf{km} & \\qquad\\quad\\mathbf{hm} & \\qquad\\quad\\mathbf{dam}\\; \\\\[7pt] \\hline \\quad 6 & \\qquad\\quad 4 & \\qquad\\quad 9\\; \\end{array} \\end{array}$$",
    "$0\\text{ km}\\quad 5\\text{ hm}\\quad 9\\text{ dam}$",
    "Divide (6 km  4 hm  9 dam) by 11 starting from the largest unit (km), converting each remainder into the next smaller unit column, to obtain $0\\text{ km}\\quad 5\\text{ hm}\\quad 9\\text{ dam}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Division of metric units of length, mass and volume",
    "Ch.1 Exercise 4 Q6",
    "Divide the following measurements:\n$$\\begin{array}{r l} \\begin{array}{r} \\phantom{0} \\\\[7pt] 6\\;\\Big) \\end{array} & \\begin{array}{r r r} \\quad\\mathbf{dm} & \\qquad\\quad\\mathbf{cm} & \\qquad\\quad\\mathbf{mm}\\; \\\\[7pt] \\hline \\quad 6 & \\qquad\\quad 10 & \\qquad\\quad 2\\; \\end{array} \\end{array}$$",
    "$1\\text{ dm}\\quad 1\\text{ cm}\\quad 7\\text{ mm}$",
    "Divide (6 dm  10 cm  2 mm) by 6 starting from the largest unit (dm), converting each remainder into the next smaller unit column, to obtain $1\\text{ dm}\\quad 1\\text{ cm}\\quad 7\\text{ mm}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Division of metric units of length, mass and volume",
    "Ch.1 Exercise 4 Q7",
    "Divide the following measurements:\n$$\\begin{array}{r l} \\begin{array}{r} \\phantom{0} \\\\[7pt] 2\\;\\Big) \\end{array} & \\begin{array}{r r r} \\quad\\mathbf{t} & \\qquad\\quad\\mathbf{kg} & \\qquad\\quad\\mathbf{g}\\; \\\\[7pt] \\hline \\quad 8 & \\qquad\\quad 20 & \\qquad\\quad 128\\; \\end{array} \\end{array}$$",
    "$4\\text{ t}\\quad 10\\text{ kg}\\quad 64\\text{ g}$",
    "Divide (8 t  20 kg  128 g) by 2 starting from the largest unit (t), converting each remainder into the next smaller unit column, to obtain $4\\text{ t}\\quad 10\\text{ kg}\\quad 64\\text{ g}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Division of metric units of length, mass and volume",
    "Ch.1 Exercise 4 Q8",
    "Divide the following measurements:\n$$\\begin{array}{r l} \\begin{array}{r} \\phantom{0} \\\\[7pt] 9\\;\\Big) \\end{array} & \\begin{array}{r r} \\quad\\mathbf{kg} & \\qquad\\quad\\mathbf{g}\\; \\\\[7pt] \\hline \\quad 7 & \\qquad\\quad 200\\; \\end{array} \\end{array}$$",
    "$0\\text{ kg}\\quad 800\\text{ g}$",
    "Divide (7 kg  200 g) by 9 starting from the largest unit (kg), converting each remainder into the next smaller unit column, to obtain $0\\text{ kg}\\quad 800\\text{ g}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Division of metric units of length, mass and volume",
    "Ch.1 Exercise 4 Q9",
    "Divide the following measurements:\n$$\\begin{array}{r l} \\begin{array}{r} \\phantom{0} \\\\[7pt] 3\\;\\Big) \\end{array} & \\begin{array}{r r r} \\quad\\mathbf{t} & \\qquad\\quad\\mathbf{kg} & \\qquad\\quad\\mathbf{g}\\; \\\\[7pt] \\hline \\quad 6 & \\qquad\\quad 4 & \\qquad\\quad 20\\; \\end{array} \\end{array}$$",
    "$2\\text{ t}\\quad 1\\text{ kg}\\quad 340\\text{ g}$",
    "Divide (6 t  4 kg  20 g) by 3 starting from the largest unit (t), converting each remainder into the next smaller unit column, to obtain $2\\text{ t}\\quad 1\\text{ kg}\\quad 340\\text{ g}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Division of metric units of length, mass and volume",
    "Ch.1 Exercise 4 Q10",
    "Divide the following measurements:\n$$\\begin{array}{r l} \\begin{array}{r} \\phantom{0} \\\\[7pt] 2\\;\\Big) \\end{array} & \\begin{array}{r r r} \\quad\\mathbf{t} & \\qquad\\quad\\mathbf{kg} & \\qquad\\quad\\mathbf{g}\\; \\\\[7pt] \\hline \\quad 15 & \\qquad\\quad 26 & \\qquad\\quad 245\\; \\end{array} \\end{array}$$",
    "$7\\text{ t}\\quad 513\\text{ kg}\\quad 122.5\\text{ g}$",
    "Divide (15 t  26 kg  245 g) by 2 starting from the largest unit (t), converting each remainder into the next smaller unit column, to obtain $7\\text{ t}\\quad 513\\text{ kg}\\quad 122.5\\text{ g}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Division of metric units of length, mass and volume",
    "Ch.1 Exercise 4 Q11",
    "Divide the following measurements:\n$$\\begin{array}{r l} \\begin{array}{r} \\phantom{0} \\\\[7pt] 9\\;\\Big) \\end{array} & \\begin{array}{r r} \\quad\\mathbf{kg} & \\qquad\\quad\\mathbf{g}\\; \\\\[7pt] \\hline \\quad 28 & \\qquad\\quad 25\\; \\end{array} \\end{array}$$",
    "$3\\text{ kg}\\quad 113.8889\\text{ g}$",
    "Divide (28 kg  25 g) by 9 starting from the largest unit (kg), converting each remainder into the next smaller unit column, to obtain $3\\text{ kg}\\quad 113.8889\\text{ g}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Division of metric units of length, mass and volume",
    "Ch.1 Exercise 4 Q12",
    "Divide the following measurements:\n$$\\begin{array}{r l} \\begin{array}{r} \\phantom{0} \\\\[7pt] 17\\;\\Big) \\end{array} & \\begin{array}{r r} \\quad\\mathbf{kg} & \\qquad\\quad\\mathbf{g}\\; \\\\[7pt] \\hline \\quad 34 & \\qquad\\quad 850\\; \\end{array} \\end{array}$$",
    "$2\\text{ kg}\\quad 50\\text{ g}$",
    "Divide (34 kg  850 g) by 17 starting from the largest unit (kg), converting each remainder into the next smaller unit column, to obtain $2\\text{ kg}\\quad 50\\text{ g}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Division of metric units of length, mass and volume",
    "Ch.1 Exercise 4 Q13",
    "Divide the following measurements:\n$$\\begin{array}{r l} \\begin{array}{r} \\phantom{0} \\\\[7pt] 21\\;\\Big) \\end{array} & \\begin{array}{r r r} \\quad\\mathbf{t} & \\qquad\\quad\\mathbf{kg} & \\qquad\\quad\\mathbf{g}\\; \\\\[7pt] \\hline \\quad 2 & \\qquad\\quad 100 & \\qquad\\quad 63\\; \\end{array} \\end{array}$$",
    "$0\\text{ t}\\quad 100\\text{ kg}\\quad 3\\text{ g}$",
    "Divide (2 t  100 kg  63 g) by 21 starting from the largest unit (t), converting each remainder into the next smaller unit column, to obtain $0\\text{ t}\\quad 100\\text{ kg}\\quad 3\\text{ g}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Division of metric units of length, mass and volume",
    "Ch.1 Exercise 4 Q14",
    "Divide the following measurements:\n$$\\begin{array}{r l} \\begin{array}{r} \\phantom{0} \\\\[7pt] 50\\;\\Big) \\end{array} & \\begin{array}{r r} \\quad\\mathbf{kg} & \\qquad\\quad\\mathbf{g}\\; \\\\[7pt] \\hline \\quad 120 & \\qquad\\quad 800\\; \\end{array} \\end{array}$$",
    "$2\\text{ kg}\\quad 416\\text{ g}$",
    "Divide (120 kg  800 g) by 50 starting from the largest unit (kg), converting each remainder into the next smaller unit column, to obtain $2\\text{ kg}\\quad 416\\text{ g}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Division of metric units of length, mass and volume",
    "Ch.1 Exercise 4 Q15",
    "Divide the following measurements:\n$$\\begin{array}{r l} \\begin{array}{r} \\phantom{0} \\\\[7pt] 25\\;\\Big) \\end{array} & \\begin{array}{r r} \\quad\\mathbf{L} & \\qquad\\quad\\mathbf{mL}\\; \\\\[7pt] \\hline \\quad 101 & \\qquad\\quad 250\\; \\end{array} \\end{array}$$",
    "$4\\text{ L}\\quad 50\\text{ mL}$",
    "Divide (101 L  250 mL) by 25 starting from the largest unit (L), converting each remainder into the next smaller unit column, to obtain $4\\text{ L}\\quad 50\\text{ mL}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Division of metric units of length, mass and volume",
    "Ch.1 Exercise 4 Q16",
    "Divide the following measurements:\n$$\\begin{array}{r l} \\begin{array}{r} \\phantom{0} \\\\[7pt] 6\\;\\Big) \\end{array} & \\begin{array}{r r} \\quad\\mathbf{L} & \\qquad\\quad\\mathbf{mL}\\; \\\\[7pt] \\hline \\quad 720 & \\qquad\\quad 198\\; \\end{array} \\end{array}$$",
    "$120\\text{ L}\\quad 33\\text{ mL}$",
    "Divide (720 L  198 mL) by 6 starting from the largest unit (L), converting each remainder into the next smaller unit column, to obtain $120\\text{ L}\\quad 33\\text{ mL}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Division of metric units of length, mass and volume",
    "Ch.1 Exercise 4 Q17",
    "Divide the following measurements:\n$$\\begin{array}{r l} \\begin{array}{r} \\phantom{0} \\\\[7pt] 14\\;\\Big) \\end{array} & \\begin{array}{r r} \\quad\\mathbf{L} & \\qquad\\quad\\mathbf{mL}\\; \\\\[7pt] \\hline \\quad 30 & \\qquad\\quad 520\\; \\end{array} \\end{array}$$",
    "$2\\text{ L}\\quad 180\\text{ mL}$",
    "Divide (30 L  520 mL) by 14 starting from the largest unit (L), converting each remainder into the next smaller unit column, to obtain $2\\text{ L}\\quad 180\\text{ mL}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Division of metric units of length, mass and volume",
    "Ch.1 Exercise 4 Q18",
    "The book shelf is 2 m and 10 cm long. A shelf consists of 15 books of the same thickness. Find the thickness of each book in m, dm and cm.",
    "$0\\text{ m}\\quad 1\\text{ dm}\\quad 4\\text{ cm}$ (or $14\\text{ cm}$)",
    "Convert $2\\text{ m}\\ 10\\text{ cm} = 210\\text{ cm}$. Divide by $15$: $210 \\div 15 = 14\\text{ cm} = 0\\text{ m}\\ 1\\text{ dm}\\ 4\\text{ cm}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Division of metric units of length, mass and volume",
    "Ch.1 Exercise 4 Q19",
    "The total height of 235 children is 282 m. If all children have the same height, find the height of each child in m and dm.",
    "$1\\text{ m}\\quad 2\\text{ dm}$",
    "Divide $282\\text{ m}$ by $235$: $282 \\div 235 = 1.2\\text{ m} = 1\\text{ m}\\ 2\\text{ dm}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Division of metric units of length, mass and volume",
    "Ch.1 Exercise 4 Q20",
    "The total width of 24 houses of the same width is 1,644 m. What is the width of each house in m and cm?",
    "$68\\text{ m}\\quad 50\\text{ cm}$",
    "Divide $1,644\\text{ m}$ by $24$: $1,644 \\div 24 = 68.5\\text{ m} = 68\\text{ m}\\ 50\\text{ cm}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Division of metric units of length, mass and volume",
    "Ch.1 Exercise 4 Q21",
    "A total of 24,450 litres of milk were equally shared among 150 villages. How many litres of milk were received by each village?",
    "$163\\text{ L}$",
    "Divide $24,450\\text{ L}$ by $150$: $24,450 \\div 150 = 163\\text{ litres}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Division of metric units of length, mass and volume",
    "Ch.1 Exercise 4 Q22",
    "A total of 85,995 kilograms of meat were equally shared among 105 schools. How many kilograms did each school get?",
    "$819\\text{ kg}$",
    "Divide $85,995\\text{ kg}$ by $105$: $85,995 \\div 105 = 819\\text{ kg}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Division of metric units of length, mass and volume",
    "Ch.1 Exercise 4 Q23",
    "Two hundred bags of groundnuts weighs 16,000 kg. Find the mass of each bag if all the bags have the same mass.",
    "$80\\text{ kg}$",
    "Divide $16,000\\text{ kg}$ by $200$: $16,000 \\div 200 = 80\\text{ kg}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Division of metric units of length, mass and volume",
    "Ch.1 Exercise 4 Q24",
    "A total of 1,520 tonnes of finger millet were carried by 76 lorries. If each lorry carried the same mass, how many tonnes of finger millet were carried by each lorry?",
    "$20\\text{ tonnes}$",
    "Divide $1,520\\text{ tonnes}$ by $76$: $1,520 \\div 76 = 20\\text{ tonnes}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Division of metric units of length, mass and volume",
    "Ch.1 Exercise 4 Q25",
    "Thirty five residents of a certain town are supposed to share 250 litres and 740 millilitres of water equally. How many litres of water will each resident get?",
    "$7\\text{ L}\\quad 164\\text{ mL}$ (or $7.164\\text{ L}$)",
    "Convert $250\\text{ L}\\ 740\\text{ mL} = 250,740\\text{ mL}$. Divide by $35$: $250,740 \\div 35 = 7,164\\text{ mL} = 7\\text{ L}\\ 164\\text{ mL}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Measurements of length, mass and volume revision",
    "Ch.1 Revision exercise Q1",
    "Multiply the following measurements:\n$$\\begin{array}{c r r} & \\quad\\mathbf{m} & \\qquad\\quad\\mathbf{cm} \\\\[7pt] & \\quad 25 & \\qquad\\quad 20 \\\\[6pt] \\times &  & \\qquad\\quad 3 \\\\[7pt] \\hline \\end{array}$$",
    "$75\\text{ m}\\quad 60\\text{ cm}$",
    "Multiply each unit column of (25 m  20 cm) by 3 starting from the smallest unit (cm) and regrouping/carrying into the next larger unit gives $75\\text{ m}\\quad 60\\text{ cm}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Measurements of length, mass and volume revision",
    "Ch.1 Revision exercise Q2",
    "Multiply the following measurements:\n$$\\begin{array}{c r r r} & \\quad\\mathbf{m} & \\qquad\\quad\\mathbf{cm} & \\qquad\\quad\\mathbf{mm} \\\\[7pt] & \\quad 25 & \\qquad\\quad 20 & \\qquad\\quad 50 \\\\[6pt] \\times &  &  & \\qquad\\quad 3 \\\\[7pt] \\hline \\end{array}$$",
    "$75\\text{ m}\\quad 75\\text{ cm}\\quad 0\\text{ mm}$",
    "Multiply each unit column of (25 m  20 cm  50 mm) by 3 starting from the smallest unit (mm) and regrouping/carrying into the next larger unit gives $75\\text{ m}\\quad 75\\text{ cm}\\quad 0\\text{ mm}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Measurements of length, mass and volume revision",
    "Ch.1 Revision exercise Q3",
    "Multiply the following measurements:\n$$\\begin{array}{c r r} & \\quad\\mathbf{hm} & \\qquad\\quad\\mathbf{dam} \\\\[7pt] & \\quad 21 & \\qquad\\quad 38 \\\\[6pt] \\times &  & \\qquad\\quad 4 \\\\[7pt] \\hline \\end{array}$$",
    "$99\\text{ hm}\\quad 2\\text{ dam}$",
    "Multiply each unit column of (21 hm  38 dam) by 4 starting from the smallest unit (dam) and regrouping/carrying into the next larger unit gives $99\\text{ hm}\\quad 2\\text{ dam}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Measurements of length, mass and volume revision",
    "Ch.1 Revision exercise Q4",
    "Multiply the following measurements:\n$$\\begin{array}{c r r r} & \\quad\\mathbf{m} & \\qquad\\quad\\mathbf{cm} & \\qquad\\quad\\mathbf{mm} \\\\[7pt] & \\quad 15 & \\qquad\\quad 40 & \\qquad\\quad 25 \\\\[6pt] \\times &  &  & \\qquad\\quad 6 \\\\[7pt] \\hline \\end{array}$$",
    "$92\\text{ m}\\quad 55\\text{ cm}\\quad 0\\text{ mm}$",
    "Multiply each unit column of (15 m  40 cm  25 mm) by 6 starting from the smallest unit (mm) and regrouping/carrying into the next larger unit gives $92\\text{ m}\\quad 55\\text{ cm}\\quad 0\\text{ mm}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Measurements of length, mass and volume revision",
    "Ch.1 Revision exercise Q5",
    "Multiply the following measurements:\n$$\\begin{array}{c r r r} & \\quad\\mathbf{kg} & \\qquad\\quad\\mathbf{dag} & \\qquad\\quad\\mathbf{g} \\\\[7pt] & \\quad 3 & \\qquad\\quad 16 & \\qquad\\quad 42 \\\\[6pt] \\times &  &  & \\qquad\\quad 8 \\\\[7pt] \\hline \\end{array}$$",
    "$25\\text{ kg}\\quad 61\\text{ dag}\\quad 6\\text{ g}$",
    "Multiply each unit column of (3 kg  16 dag  42 g) by 8 starting from the smallest unit (g) and regrouping/carrying into the next larger unit gives $25\\text{ kg}\\quad 61\\text{ dag}\\quad 6\\text{ g}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Measurements of length, mass and volume revision",
    "Ch.1 Revision exercise Q6",
    "Multiply the following measurements:\n$$\\begin{array}{c r r} & \\quad\\mathbf{dag} & \\qquad\\quad\\mathbf{g} \\\\[7pt] & \\quad 51 & \\qquad\\quad 7 \\\\[6pt] \\times &  & \\qquad\\quad 3 \\\\[7pt] \\hline \\end{array}$$",
    "$155\\text{ dag}\\quad 1\\text{ g}$",
    "Multiply each unit column of (51 dag  7 g) by 3 starting from the smallest unit (g) and regrouping/carrying into the next larger unit gives $155\\text{ dag}\\quad 1\\text{ g}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Measurements of length, mass and volume revision",
    "Ch.1 Revision exercise Q7",
    "Multiply the following measurements:\n$$\\begin{array}{c r r} & \\quad\\mathbf{t} & \\qquad\\quad\\mathbf{kg} \\\\[7pt] & \\quad 14 & \\qquad\\quad 210 \\\\[6pt] \\times &  & \\qquad\\quad 5 \\\\[7pt] \\hline \\end{array}$$",
    "$71\\text{ t}\\quad 50\\text{ kg}$",
    "Multiply each unit column of (14 t  210 kg) by 5 starting from the smallest unit (kg) and regrouping/carrying into the next larger unit gives $71\\text{ t}\\quad 50\\text{ kg}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Measurements of length, mass and volume revision",
    "Ch.1 Revision exercise Q8",
    "Multiply the following measurements:\n$$\\begin{array}{c r r r} & \\quad\\mathbf{kg} & \\qquad\\quad\\mathbf{dag} & \\qquad\\quad\\mathbf{g} \\\\[7pt] & \\quad 1 & \\qquad\\quad 62 & \\qquad\\quad 5 \\\\[6pt] \\times &  &  & \\qquad\\quad 4 \\\\[7pt] \\hline \\end{array}$$",
    "$6\\text{ kg}\\quad 50\\text{ dag}\\quad 0\\text{ g}$",
    "Multiply each unit column of (1 kg  62 dag  5 g) by 4 starting from the smallest unit (g) and regrouping/carrying into the next larger unit gives $6\\text{ kg}\\quad 50\\text{ dag}\\quad 0\\text{ g}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Measurements of length, mass and volume revision",
    "Ch.1 Revision exercise Q9",
    "Multiply the following measurements:\n$$\\begin{array}{c r r} & \\quad\\mathbf{L} & \\qquad\\quad\\mathbf{mL} \\\\[7pt] & \\quad 6 & \\qquad\\quad 12 \\\\[6pt] \\times &  & \\qquad\\quad 8 \\\\[7pt] \\hline \\end{array}$$",
    "$48\\text{ L}\\quad 96\\text{ mL}$",
    "Multiply each unit column of (6 L  12 mL) by 8 starting from the smallest unit (mL) and regrouping/carrying into the next larger unit gives $48\\text{ L}\\quad 96\\text{ mL}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Measurements of length, mass and volume revision",
    "Ch.1 Revision exercise Q10",
    "Multiply the following measurements:\n$$\\begin{array}{c r r} & \\quad\\mathbf{L} & \\qquad\\quad\\mathbf{mL} \\\\[7pt] & \\quad 8 & \\qquad\\quad 14 \\\\[6pt] \\times &  & \\qquad\\quad 17 \\\\[7pt] \\hline \\end{array}$$",
    "$136\\text{ L}\\quad 238\\text{ mL}$",
    "Multiply each unit column of (8 L  14 mL) by 17 starting from the smallest unit (mL) and regrouping/carrying into the next larger unit gives $136\\text{ L}\\quad 238\\text{ mL}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Measurements of length, mass and volume revision",
    "Ch.1 Revision exercise Q11",
    "Divide the following measurements:\n$$\\begin{array}{r l} \\begin{array}{r} \\phantom{0} \\\\[7pt] 4\\;\\Big) \\end{array} & \\begin{array}{r r r} \\quad\\mathbf{m} & \\qquad\\quad\\mathbf{cm} & \\qquad\\quad\\mathbf{mm}\\; \\\\[7pt] \\hline \\quad 8 & \\qquad\\quad 14 & \\qquad\\quad 24\\; \\end{array} \\end{array}$$",
    "$2\\text{ m}\\quad 4\\text{ cm}\\quad 1\\text{ mm}$",
    "Divide (8 m  14 cm  24 mm) by 4 starting from the largest unit (m), converting each remainder into the next smaller unit column, to obtain $2\\text{ m}\\quad 4\\text{ cm}\\quad 1\\text{ mm}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Measurements of length, mass and volume revision",
    "Ch.1 Revision exercise Q12",
    "Divide the following measurements:\n$$\\begin{array}{r l} \\begin{array}{r} \\phantom{0} \\\\[7pt] 9\\;\\Big) \\end{array} & \\begin{array}{r r} \\quad\\mathbf{dam} & \\qquad\\quad\\mathbf{cm}\\; \\\\[7pt] \\hline \\quad 48 & \\qquad\\quad 51\\; \\end{array} \\end{array}$$",
    "$5\\text{ dam}\\quad 339\\text{ cm}$",
    "Divide (48 dam  51 cm) by 9 starting from the largest unit (dam), converting each remainder into the next smaller unit column, to obtain $5\\text{ dam}\\quad 339\\text{ cm}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Measurements of length, mass and volume revision",
    "Ch.1 Revision exercise Q13",
    "Divide the following measurements:\n$$\\begin{array}{r l} \\begin{array}{r} \\phantom{0} \\\\[7pt] 2\\;\\Big) \\end{array} & \\begin{array}{r r r} \\quad\\mathbf{hm} & \\qquad\\quad\\mathbf{dam} & \\qquad\\quad\\mathbf{cm}\\; \\\\[7pt] \\hline \\quad 7 & \\qquad\\quad 8 & \\qquad\\quad 52\\; \\end{array} \\end{array}$$",
    "$3\\text{ hm}\\quad 9\\text{ dam}\\quad 26\\text{ cm}$",
    "Divide (7 hm  8 dam  52 cm) by 2 starting from the largest unit (hm), converting each remainder into the next smaller unit column, to obtain $3\\text{ hm}\\quad 9\\text{ dam}\\quad 26\\text{ cm}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Measurements of length, mass and volume revision",
    "Ch.1 Revision exercise Q14",
    "Divide the following measurements:\n$$\\begin{array}{r l} \\begin{array}{r} \\phantom{0} \\\\[7pt] 20\\;\\Big) \\end{array} & \\begin{array}{r r} \\quad\\mathbf{km} & \\qquad\\quad\\mathbf{m}\\; \\\\[7pt] \\hline \\quad 10 & \\qquad\\quad 120\\; \\end{array} \\end{array}$$",
    "$0\\text{ km}\\quad 506\\text{ m}$",
    "Divide (10 km  120 m) by 20 starting from the largest unit (km), converting each remainder into the next smaller unit column, to obtain $0\\text{ km}\\quad 506\\text{ m}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Measurements of length, mass and volume revision",
    "Ch.1 Revision exercise Q15",
    "Divide the following measurements:\n$$\\begin{array}{r l} \\begin{array}{r} \\phantom{0} \\\\[7pt] 3\\;\\Big) \\end{array} & \\begin{array}{r r r} \\quad\\mathbf{t} & \\qquad\\quad\\mathbf{kg} & \\qquad\\quad\\mathbf{g}\\; \\\\[7pt] \\hline \\quad 3 & \\qquad\\quad 450 & \\qquad\\quad 600\\; \\end{array} \\end{array}$$",
    "$1\\text{ t}\\quad 150\\text{ kg}\\quad 200\\text{ g}$",
    "Divide (3 t  450 kg  600 g) by 3 starting from the largest unit (t), converting each remainder into the next smaller unit column, to obtain $1\\text{ t}\\quad 150\\text{ kg}\\quad 200\\text{ g}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Measurements of length, mass and volume revision",
    "Ch.1 Revision exercise Q16",
    "Divide the following measurements:\n$$\\begin{array}{r l} \\begin{array}{r} \\phantom{0} \\\\[7pt] 23\\;\\Big) \\end{array} & \\begin{array}{r r} \\quad\\mathbf{kg} & \\qquad\\quad\\mathbf{g}\\; \\\\[7pt] \\hline \\quad 7 & \\qquad\\quad 360\\; \\end{array} \\end{array}$$",
    "$0\\text{ kg}\\quad 320\\text{ g}$",
    "Divide (7 kg  360 g) by 23 starting from the largest unit (kg), converting each remainder into the next smaller unit column, to obtain $0\\text{ kg}\\quad 320\\text{ g}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Measurements of length, mass and volume revision",
    "Ch.1 Revision exercise Q17",
    "Divide the following measurements:\n$$\\begin{array}{r l} \\begin{array}{r} \\phantom{0} \\\\[7pt] 5\\;\\Big) \\end{array} & \\begin{array}{r r} \\quad\\mathbf{kg} & \\qquad\\quad\\mathbf{dag}\\; \\\\[7pt] \\hline \\quad 46 & \\qquad\\quad 5\\; \\end{array} \\end{array}$$",
    "$9\\text{ kg}\\quad 21\\text{ dag}$",
    "Divide (46 kg  5 dag) by 5 starting from the largest unit (kg), converting each remainder into the next smaller unit column, to obtain $9\\text{ kg}\\quad 21\\text{ dag}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Measurements of length, mass and volume revision",
    "Ch.1 Revision exercise Q18",
    "Divide the following measurements:\n$$\\begin{array}{r l} \\begin{array}{r} \\phantom{0} \\\\[7pt] 12\\;\\Big) \\end{array} & \\begin{array}{r r} \\quad\\mathbf{t} & \\qquad\\quad\\mathbf{kg}\\; \\\\[7pt] \\hline \\quad 18 & \\qquad\\quad 240\\; \\end{array} \\end{array}$$",
    "$1\\text{ t}\\quad 520\\text{ kg}$",
    "Divide (18 t  240 kg) by 12 starting from the largest unit (t), converting each remainder into the next smaller unit column, to obtain $1\\text{ t}\\quad 520\\text{ kg}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Measurements of length, mass and volume revision",
    "Ch.1 Revision exercise Q19",
    "Divide the following measurements:\n$$\\begin{array}{r l} \\begin{array}{r} \\phantom{0} \\\\[7pt] 3\\;\\Big) \\end{array} & \\begin{array}{r r} \\quad\\mathbf{L} & \\qquad\\quad\\mathbf{mL}\\; \\\\[7pt] \\hline \\quad 33 & \\qquad\\quad 540\\; \\end{array} \\end{array}$$",
    "$11\\text{ L}\\quad 180\\text{ mL}$",
    "Divide (33 L  540 mL) by 3 starting from the largest unit (L), converting each remainder into the next smaller unit column, to obtain $11\\text{ L}\\quad 180\\text{ mL}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Measurements of length, mass and volume revision",
    "Ch.1 Revision exercise Q20",
    "Divide the following measurements:\n$$\\begin{array}{r l} \\begin{array}{r} \\phantom{0} \\\\[7pt] 50\\;\\Big) \\end{array} & \\begin{array}{r r} \\quad\\mathbf{L} & \\qquad\\quad\\mathbf{mL}\\; \\\\[7pt] \\hline \\quad 24 & \\qquad\\quad 800\\; \\end{array} \\end{array}$$",
    "$0\\text{ L}\\quad 496\\text{ mL}$",
    "Divide (24 L  800 mL) by 50 starting from the largest unit (L), converting each remainder into the next smaller unit column, to obtain $0\\text{ L}\\quad 496\\text{ mL}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Measurements of length, mass and volume revision",
    "Ch.1 Revision exercise Q21",
    "Divide the following measurements:\n$$\\begin{array}{r l} \\begin{array}{r} \\phantom{0} \\\\[7pt] 10\\;\\Big) \\end{array} & \\begin{array}{r r} \\quad\\mathbf{L} & \\qquad\\quad\\mathbf{mL}\\; \\\\[7pt] \\hline \\quad 149 & \\qquad\\quad 500\\; \\end{array} \\end{array}$$",
    "$14\\text{ L}\\quad 950\\text{ mL}$",
    "Divide (149 L  500 mL) by 10 starting from the largest unit (L), converting each remainder into the next smaller unit column, to obtain $14\\text{ L}\\quad 950\\text{ mL}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Measurements of length, mass and volume revision",
    "Ch.1 Revision exercise Q22",
    "Divide the following measurements:\n$$\\begin{array}{r l} \\begin{array}{r} \\phantom{0} \\\\[7pt] 7\\;\\Big) \\end{array} & \\begin{array}{r r} \\quad\\mathbf{L} & \\qquad\\quad\\mathbf{mL}\\; \\\\[7pt] \\hline \\quad 12 & \\qquad\\quad 110\\; \\end{array} \\end{array}$$",
    "$1\\text{ L}\\quad 730\\text{ mL}$",
    "Divide (12 L  110 mL) by 7 starting from the largest unit (L), converting each remainder into the next smaller unit column, to obtain $1\\text{ L}\\quad 730\\text{ mL}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Measurements of length, mass and volume revision",
    "Ch.1 Revision exercise Q23",
    "A brick has a length of 12 centimetres and 30 millimetres. What is the total length of 50 bricks of the same kind?",
    "$7\\text{ m}\\quad 50\\text{ cm}$ (or $750\\text{ cm}$)",
    "One brick $= 12\\text{ cm}\\ 30\\text{ mm} = 15\\text{ cm}$. Total for $50$ bricks $= 15\\text{ cm} \\times 50 = 750\\text{ cm} = 7\\text{ m}\\ 50\\text{ cm}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Measurements of length, mass and volume revision",
    "Ch.1 Revision exercise Q24",
    "A bunch of onions weighs 1 kilogram and 500 grams. What will be the mass of 30 bunches of onions of the same type in kg and g?",
    "$45\\text{ kg}\\quad 0\\text{ g}$",
    "Multiply $1\\text{ kg}\\ 500\\text{ g}$ by $30$: $500\\text{ g} \\times 30 = 15,000\\text{ g} = 15\\text{ kg}$; $1\\text{ kg} \\times 30 + 15\\text{ kg} = 45\\text{ kg}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Measurements of length, mass and volume revision",
    "Ch.1 Revision exercise Q25",
    "A water supply company sells an average of 5,500 litres and 760 millilitres of water per day. How many litres of water will this company sell in 30 days?",
    "$165,022\\text{ L}\\quad 800\\text{ mL}$ (or $165,022.8\\text{ L}$)",
    "Multiply $5,500\\text{ L}\\ 760\\text{ mL}$ by $30$: $760\\text{ mL} \\times 30 = 22,800\\text{ mL} = 22\\text{ L}\\ 800\\text{ mL}$; $5,500 \\times 30 + 22 = 165,022\\text{ L}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Measurements of length, mass and volume revision",
    "Ch.1 Revision exercise Q26",
    "A container with goods weighs 29 tonnes and 700 kilograms without its mass. If the container carries 45 items of the same kind, what is the mass of each item?",
    "$660\\text{ kg}$",
    "Convert $29\\text{ t}\\ 700\\text{ kg} = 29,700\\text{ kg}$. Divide by $45$: $29,700 \\div 45 = 660\\text{ kg}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Measurements of length, mass and volume revision",
    "Ch.1 Revision exercise Q27",
    "A farm has length 225 m and 90 cm and width 50 m. A farm is to be shared equally among 5 people considering the length. What length in metres of the portion will each person get?",
    "$45.18\\text{ m}$ (or $45\\text{ m}\\ 18\\text{ cm}$)",
    "Divide $225\\text{ m}\\ 90\\text{ cm} = 225.90\\text{ m}$ by $5$: $225.90 \\div 5 = 45.18\\text{ m}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Measurements of length, mass and volume revision",
    "Ch.1 Revision exercise Q28",
    "A milk processing company supplied 2,500 litres and 500 millilitres of milk to 250 villagers. If the milk was supplied equally among the villagers, how much milk did each villager get?",
    "$10\\text{ L}\\quad 2\\text{ mL}$ (or $10.002\\text{ L}$)",
    "Convert $2,500\\text{ L}\\ 500\\text{ mL} = 2,500,500\\text{ mL}$. Divide by $250$: $2,500,500 \\div 250 = 10,002\\text{ mL} = 10\\text{ L}\\ 2\\text{ mL}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Measurements of length, mass and volume revision",
    "Ch.1 Revision exercise Q29",
    "A total of 60,000 kilograms of beans were equally shared among 25 secondary schools. How many kilograms of beans were received by each school?",
    "$2,400\\text{ kg}$",
    "Divide $60,000\\text{ kg}$ by $25$: $60,000 \\div 25 = 2,400\\text{ kg}$."
  ],
  [
    "Chapter 1: Measurements of Length, Mass and Volume",
    "Measurements of length, mass and volume revision",
    "Ch.1 Revision exercise Q30",
    "125 kilograms of rice were distributed equally to 8 people. How much rice in kilogram and gram, did each person get?",
    "$15\\text{ kg}\\quad 625\\text{ g}$",
    "Divide $125\\text{ kg}$ by $8$: $125 \\div 8 = 15.625\\text{ kg} = 15\\text{ kg}\\ 625\\text{ g}$."
  ],
  [
    "Chapter 2: Circumference and Area of a Circle",
    "Circumference of a circle",
    "Ch.2 Exercise 1 Q1",
    "Answer the following questions. Use $\\pi = \\frac{22}{7}$ unless stated otherwise: Find the circumference of the circle using each of the following diameters:\n(a) 98 cm (b) 56 cm (c) 9.1 dm (d) 7 dm",
    "(a) $308\\text{ cm}$, (b) $176\\text{ cm}$, (c) $28.6\\text{ dm}$, (d) $22\\text{ dm}$",
    "Using $C = \\pi d$ with $\\pi = \\frac{22}{7}$: (a) $\\frac{22}{7} \\times 98 = 308\\text{ cm}$, (b) $\\frac{22}{7} \\times 56 = 176\\text{ cm}$, (c) $\\frac{22}{7} \\times 9.1 = 28.6\\text{ dm}$, (d) $\\frac{22}{7} \\times 7 = 22\\text{ dm}$."
  ],
  [
    "Chapter 2: Circumference and Area of a Circle",
    "Circumference of a circle",
    "Ch.2 Exercise 1 Q2",
    "Answer the following questions. Use $\\pi = \\frac{22}{7}$ unless stated otherwise: Find the diameter of the circle for each of the given circumferences:\n(a) 44 m (b) 132 m (c) 220 mm",
    "(a) $14\\text{ m}$, (b) $42\\text{ m}$, (c) $70\\text{ mm}$",
    "Using $d = C \\div \\frac{22}{7} = C \\times \\frac{7}{22}$: (a) $44 \\times \\frac{7}{22} = 14\\text{ m}$, (b) $132 \\times \\frac{7}{22} = 42\\text{ m}$, (c) $220 \\times \\frac{7}{22} = 70\\text{ mm}$."
  ],
  [
    "Chapter 2: Circumference and Area of a Circle",
    "Circumference of a circle",
    "Ch.2 Exercise 1 Q3",
    "Answer the following questions. Use $\\pi = \\frac{22}{7}$ unless stated otherwise: In each of the following circumferences, find the radius of each circle:\n(a) 968 dm (b) 616 dm",
    "(a) $154\\text{ dm}$, (b) $98\\text{ dm}$",
    "Using $r = \\frac{C}{2\\pi} = C \\times \\frac{7}{44}$: (a) $968 \\times \\frac{7}{44} = 154\\text{ dm}$, (b) $616 \\times \\frac{7}{44} = 98\\text{ dm}$."
  ],
  [
    "Chapter 2: Circumference and Area of a Circle",
    "Circumference of a circle",
    "Ch.2 Exercise 1 Q4",
    "Answer the following questions. Use $\\pi = \\frac{22}{7}$ unless stated otherwise: Find the circumference of three-quarters circle whose radius is 35 cm.",
    "$235\\text{ cm}$ (closed) or $165\\text{ cm}$ (arc only)",
    "Arc length $= \\frac{3}{4} \\times 2 \\times \\frac{22}{7} \\times 35 = 165\\text{ cm}$. Including the two radii ($2 \\times 35 = 70\\text{ cm}$), perimeter $= 165 + 70 = 235\\text{ cm}$."
  ],
  [
    "Chapter 2: Circumference and Area of a Circle",
    "Circumference of a circle",
    "Ch.2 Exercise 1 Q5",
    "Answer the following questions. Use $\\pi = \\frac{22}{7}$ unless stated otherwise: Find the circumference of each circle with the following measurements:\n(a) $\\text{diameter} = 80.5\\text{ cm}$ (b) $\\text{radius} = 210\\text{ mm}$",
    "(a) $253\\text{ cm}$, (b) $1,320\\text{ mm}$",
    "(a) $C = \\frac{22}{7} \\times 80.5 = 253\\text{ cm}$; (b) $C = 2 \\times \\frac{22}{7} \\times 210 = 1,320\\text{ mm}$."
  ],
  [
    "Chapter 2: Circumference and Area of a Circle",
    "Circumference of a circle",
    "Ch.2 Exercise 1 Q6",
    "Answer the following questions. Use $\\pi = \\frac{22}{7}$ unless stated otherwise: The diameter of a car tyre is 63 cm. If the tyre rotates to cover a distance of 63.36 metres, how many complete rotations will the tyre make?",
    "$32$ rotations",
    "One rotation $= \\frac{22}{7} \\times 63 = 198\\text{ cm} = 1.98\\text{ m}$. Number of rotations $= 63.36 \\div 1.98 = 32$."
  ],
  [
    "Chapter 2: Circumference and Area of a Circle",
    "Circumference of a circle",
    "Ch.2 Exercise 1 Q7",
    "Answer the following questions. Use $\\pi = \\frac{22}{7}$ unless stated otherwise: Mr Baraka constructed a well with a diameter 7 m. During the early stages of its construction, there were pillars placed 2.2 m apart to strengthen the well. How many pillars were used in the construction of the well?",
    "$10$ pillars",
    "Circumference of well $= \\frac{22}{7} \\times 7 = 22\\text{ m}$. Pillars placed $2.2\\text{ m}$ apart around a closed circle $= 22 \\div 2.2 = 10$ pillars."
  ],
  [
    "Chapter 2: Circumference and Area of a Circle",
    "Circumference of a circle",
    "Ch.2 Exercise 1 Q8",
    "Answer the following questions. Use $\\pi = \\frac{22}{7}$ unless stated otherwise: Find the circumference of the following figure. Use $\\pi = 3.14$.",
    "$102.8\\text{ cm}$ (closed) or $62.8\\text{ cm}$ (curved arcs)",
    "Two semicircles of diameter $20\\text{ cm}$ form one full circle: $\\pi d = 3.14 \\times 20 = 62.8\\text{ cm}$. Adding the straight diameters ($20 + 20 = 40\\text{ cm}$) gives $102.8\\text{ cm}$."
  ],
  [
    "Chapter 2: Circumference and Area of a Circle",
    "Circumference of a circle",
    "Ch.2 Exercise 1 Q9",
    "Answer the following questions. Use $\\pi = \\frac{22}{7}$ unless stated otherwise: Find the circumferences of the following playing ground. Use $\\pi = 3.14$.",
    "$714\\text{ m}$",
    "Two straight sides ($2 \\times 200 = 400\\text{ m}$) plus two semicircular ends of diameter $100\\text{ m}$ ($3.14 \\times 100 = 314\\text{ m}$): $400 + 314 = 714\\text{ m}$."
  ],
  [
    "Chapter 2: Circumference and Area of a Circle",
    "Circumference of a circle",
    "Ch.2 Exercise 1 Q10",
    "Answer the following questions. Use $\\pi = \\frac{22}{7}$ unless stated otherwise: Find the circumference of the semi-circular figures with the following diameters:\n(a) 21 m (b) 84 cm",
    "(a) $54\\text{ m}$ (closed) / $33\\text{ m}$ (arc), (b) $216\\text{ cm}$ (closed) / $132\\text{ cm}$ (arc)",
    "Using $P = \\frac{1}{2}\\pi d + d$: (a) $\\frac{1}{2} \\times \\frac{22}{7} \\times 21 + 21 = 33 + 21 = 54\\text{ m}$; (b) $\\frac{1}{2} \\times \\frac{22}{7} \\times 84 + 84 = 132 + 84 = 216\\text{ cm}$."
  ],
  [
    "Chapter 2: Circumference and Area of a Circle",
    "Circumference of a circle",
    "Ch.2 Exercise 1 Q11",
    "Answer the following questions. Use $\\pi = \\frac{22}{7}$ unless stated otherwise: Find the circumference of a quarter circle with a radius 49 cm.",
    "$175\\text{ cm}$ (closed) or $77\\text{ cm}$ (arc)",
    "Quarter-circle arc $= \\frac{1}{4} \\times 2 \\times \\frac{22}{7} \\times 49 = 77\\text{ cm}$. Adding two radii ($2 \\times 49 = 98\\text{ cm}$) gives $77 + 98 = 175\\text{ cm}$."
  ],
  [
    "Chapter 2: Circumference and Area of a Circle",
    "Circumference of a circle",
    "Ch.2 Exercise 1 Q12",
    "Answer the following questions. Use $\\pi = \\frac{22}{7}$ unless stated otherwise: The circumference of the circular base of a bowl is 110 mm. Find its diameter.",
    "$35\\text{ mm}$",
    "$d = C \\div \\frac{22}{7} = 110 \\times \\frac{7}{22} = 35\\text{ mm}$."
  ],
  [
    "Chapter 2: Circumference and Area of a Circle",
    "Area of a circle",
    "Ch.2 Exercise 2 Q1",
    "For each of the following radii, find the area of the circle.\n(a) 80 mm (b) 2 dm (c) 3.5 cm (d) 2.52 m",
    "(a) $20,114.29\\text{ mm}^2$, (b) $12.57\\text{ dm}^2$, (c) $38.5\\text{ cm}^2$, (d) $19.9584\\text{ m}^2$",
    "Using $A = \\pi r^2$ with $\\pi = \\frac{22}{7}$: (a) $\\frac{22}{7} \\times 80^2 = 20,114\\frac{2}{7}\\text{ mm}^2$, (b) $\\frac{22}{7} \\times 4 = 12\\frac{4}{7}\\text{ dm}^2$, (c) $\\frac{22}{7} \\times 3.5^2 = 38.5\\text{ cm}^2$, (d) $\\frac{22}{7} \\times 2.52^2 = 19.9584\\text{ m}^2$."
  ],
  [
    "Chapter 2: Circumference and Area of a Circle",
    "Area of a circle",
    "Ch.2 Exercise 2 Q2",
    "Use each of the following diameters to find the area of the circle. Use $\\pi = 3.14$.\n(a) 8 m (b) 6 cm (c) 2 dm (d) 3.5 cm (e) 22 dm (f) 3 cm",
    "(a) $50.24\\text{ m}^2$, (b) $28.26\\text{ cm}^2$, (c) $3.14\\text{ dm}^2$, (d) $9.61625\\text{ cm}^2$, (e) $379.94\\text{ dm}^2$, (f) $7.065\\text{ cm}^2$",
    "Using $r = d/2$ and $A = 3.14 \\times r^2$: (a) $3.14 \\times 16 = 50.24$, (b) $3.14 \\times 9 = 28.26$, (c) $3.14 \\times 1 = 3.14$, (d) $3.14 \\times 1.75^2 = 9.61625$, (e) $3.14 \\times 11^2 = 379.94$, (f) $3.14 \\times 1.5^2 = 7.065$."
  ],
  [
    "Chapter 2: Circumference and Area of a Circle",
    "Area of a circle",
    "Ch.2 Exercise 2 Q3",
    "Find the area of the opening part of a circular-shaped fish pond having a diameter of 98 m.",
    "$7,546\\text{ m}^2$",
    "Radius $r = 98 \\div 2 = 49\\text{ m}$. Area $= \\frac{22}{7} \\times 49 \\times 49 = 7,546\\text{ m}^2$."
  ],
  [
    "Chapter 2: Circumference and Area of a Circle",
    "Area of a circle",
    "Ch.2 Exercise 2 Q4",
    "Two circular playgrounds have radii of 6 m and 8 m, respectively. Without calculating exact values of their areas, which playground has larger area? Why?",
    "The playground with radius $8\\text{ m}$ has the larger area.",
    "Because $A = \\pi r^2$ increases as the radius $r$ increases, and $8\\text{ m} > 6\\text{ m}$."
  ],
  [
    "Chapter 2: Circumference and Area of a Circle",
    "Area of a circle",
    "Ch.2 Exercise 2 Q5",
    "Find the area of a circle with a radius of 8 cm. Use $\\pi = 3.14$.",
    "$200.96\\text{ cm}^2$",
    "$A = 3.14 \\times 8 \\times 8 = 200.96\\text{ cm}^2$."
  ],
  [
    "Chapter 2: Circumference and Area of a Circle",
    "Area of a circle",
    "Ch.2 Exercise 2 Q6",
    "A bucket lid has a radius of 16 cm. Find its area. Use $\\pi = 3.14$.",
    "$803.84\\text{ cm}^2$",
    "$A = 3.14 \\times 16 \\times 16 = 803.84\\text{ cm}^2$."
  ],
  [
    "Chapter 2: Circumference and Area of a Circle",
    "Area of a circle",
    "Ch.2 Exercise 2 Q7",
    "Compare the area of a square with a side length of 10 cm to the area of a circle with the radius of 10 cm. Which area is larger? By how much?",
    "The circle is larger by $214\\text{ cm}^2$ (using $\\pi = 3.14$) or $214\\frac{2}{7}\\text{ cm}^2$.",
    "Area of square $= 10 \\times 10 = 100\\text{ cm}^2$. Area of circle $= 3.14 \\times 10^2 = 314\\text{ cm}^2$. Difference $= 314 - 100 = 214\\text{ cm}^2$."
  ],
  [
    "Chapter 2: Circumference and Area of a Circle",
    "Area of a circle",
    "Ch.2 Exercise 2 Q8",
    "In the following disc, find the area of the shaded region. Use $\\pi = 3.14$.",
    "$18.4632\\text{ cm}^2$",
    "Shaded area $= \\pi(R^2 - r^2) = 3.14 \\times (2.8^2 - 1.4^2) = 3.14 \\times (7.84 - 1.96) = 3.14 \\times 5.88 = 18.4632\\text{ cm}^2$."
  ],
  [
    "Chapter 2: Circumference and Area of a Circle",
    "Area of a circle",
    "Ch.2 Exercise 2 Q9",
    "If the circumference of a circle is 88 dm, find its area.",
    "$616\\text{ dm}^2$",
    "$r = 88 \\div (2 \\times \\frac{22}{7}) = 14\\text{ dm}$. Area $= \\frac{22}{7} \\times 14 \\times 14 = 616\\text{ dm}^2$."
  ],
  [
    "Chapter 2: Circumference and Area of a Circle",
    "Area of a circle",
    "Ch.2 Exercise 2 Q10",
    "A villager built a circular house of a diameter 28 m. The mason constructed the floor at a cost of 5,000 shillings per square metre. How much money did the villager pay the mason? Use $\\pi = \\frac{22}{7}$.",
    "Tshs $3,080,000$",
    "Radius $r = 14\\text{ m}$, Area $= \\frac{22}{7} \\times 14^2 = 616\\text{ m}^2$. Cost $= 616 \\times 5,000 = 3,080,000\\text{ shillings}$."
  ],
  [
    "Chapter 2: Circumference and Area of a Circle",
    "Circumference and area of a circle revision",
    "Ch.2 Revision exercise Q1",
    "Consider the following figure:\n(a) find its circumference.\n(b) find its area.",
    "(a) $88.5\\text{ m}$ (using $\\pi = 3.14$), (b) $196.25\\text{ m}^2$",
    "Outer diameter $D = 30\\text{ m}$ ($R = 15\\text{ m}$), inner diameter $d = 20\\text{ m}$ ($r = 10\\text{ m}$). (a) Perimeter $= \\frac{1}{2}\\pi(30 + 20) + 2(15 - 10) = 25\\pi + 10 \\approx 78.5 + 10 = 88.5\\text{ m}$. (b) Area $= \\frac{1}{2}\\pi(15^2 - 10^2) = \\frac{1}{2}(3.14)(125) = 196.25\\text{ m}^2$."
  ],
  [
    "Chapter 2: Circumference and Area of a Circle",
    "Circumference and area of a circle revision",
    "Ch.2 Revision exercise Q2",
    "The circumference of a quarter-circular is 50 cm. Find its area.",
    "$154\\text{ cm}^2$ (if closed perimeter $50\\text{ cm}$, $r = 14\\text{ cm}$)",
    "Closed quarter-circle perimeter: $\\frac{1}{2}\\pi r + 2r = r(\\frac{11}{7} + 2) = \\frac{25}{7}r = 50 \\Rightarrow r = 14\\text{ cm}$. Area $= \\frac{1}{4} \\times \\frac{22}{7} \\times 14^2 = 154\\text{ cm}^2$."
  ],
  [
    "Chapter 2: Circumference and Area of a Circle",
    "Circumference and area of a circle revision",
    "Ch.2 Revision exercise Q3",
    "If the diameter of a circle is 7 cm, find its area. Use $\\pi = 3.14$.",
    "$38.465\\text{ cm}^2$",
    "Radius $r = 3.5\\text{ cm}$. Area $= 3.14 \\times 3.5 \\times 3.5 = 38.465\\text{ cm}^2$."
  ],
  [
    "Chapter 2: Circumference and Area of a Circle",
    "Circumference and area of a circle revision",
    "Ch.2 Revision exercise Q4",
    "A student measures a plate and finds the diameter to be 20 cm. Find its circumference.",
    "$62.8\\text{ cm}$ (using $\\pi = 3.14$) or $62\\frac{6}{7}\\text{ cm}$",
    "$C = \\pi d = 3.14 \\times 20 = 62.8\\text{ cm}$."
  ],
  [
    "Chapter 2: Circumference and Area of a Circle",
    "Circumference and area of a circle revision",
    "Ch.2 Revision exercise Q5",
    "If the circumference of a wheel is 62.8 cm, find its diameter. Use $\\pi = 3.14$.",
    "$20\\text{ cm}$",
    "$d = C \\div \\pi = 62.8 \\div 3.14 = 20\\text{ cm}$."
  ],
  [
    "Chapter 2: Circumference and Area of a Circle",
    "Circumference and area of a circle revision",
    "Ch.2 Revision exercise Q6",
    "James has a round plate with a diameter of 12 cm. Find the radius of the plate.",
    "$6\\text{ cm}$",
    "Radius $r = \\frac{d}{2} = \\frac{12}{2} = 6\\text{ cm}$."
  ],
  [
    "Chapter 2: Circumference and Area of a Circle",
    "Circumference and area of a circle revision",
    "Ch.2 Revision exercise Q7",
    "A circular clock has a radius of 4 cm. Find its area and circumference. Use $\\pi = 3.14$.",
    "Area $= 50.24\\text{ cm}^2$, Circumference $= 25.12\\text{ cm}$",
    "$A = 3.14 \\times 4^2 = 50.24\\text{ cm}^2$; $C = 2 \\times 3.14 \\times 4 = 25.12\\text{ cm}$."
  ],
  [
    "Chapter 2: Circumference and Area of a Circle",
    "Circumference and area of a circle revision",
    "Ch.2 Revision exercise Q8",
    "Find the area of the shaded part in the following figure. Use $\\pi = 3.14$.",
    "$168.56\\text{ cm}^2$",
    "Side of square $= 2 \\times 14 = 28\\text{ cm}$, Area of square $= 28^2 = 784\\text{ cm}^2$. Area of circle $= 3.14 \\times 14^2 = 615.44\\text{ cm}^2$. Shaded area $= 784 - 615.44 = 168.56\\text{ cm}^2$."
  ],
  [
    "Chapter 2: Circumference and Area of a Circle",
    "Circumference and area of a circle revision",
    "Ch.2 Revision exercise Q9",
    "The circumference of a quarter circle is 11 cm. Find its radius. Use $\\pi = 3.14$.",
    "$7\\text{ cm}$ (arc) or $3.08\\text{ cm}$ (closed)",
    "If arc length $= 11\\text{ cm}$: $\\frac{1}{2}\\pi r = 11 \\Rightarrow r \\approx 7\\text{ cm}$. If closed perimeter: $r(\\frac{3.14}{2} + 2) = 3.57r = 11 \\Rightarrow r \\approx 3.08\\text{ cm}$."
  ],
  [
    "Chapter 2: Circumference and Area of a Circle",
    "Circumference and area of a circle revision",
    "Ch.2 Revision exercise Q10",
    "The circumference of a three quarter circle is 37.68 m, find its radius.",
    "$8\\text{ m}$ (arc) or $5.61\\text{ m}$ (closed)",
    "Using $\\pi = 3.14$: three-quarter arc $\\frac{3}{4}(2\\pi r) = 4.71r = 37.68 \\Rightarrow r = 8\\text{ m}$."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Even numbers",
    "Ch.3 Exercise 1 Q1",
    "List all even numbers between:\n(a) 25 and 35 (b) 50 and 60 (c) 81 and 99",
    "(a) $26, 28, 30, 32, 34$; (b) $52, 54, 56, 58$; (c) $82, 84, 86, 88, 90, 92, 94, 96, 98$",
    "Even numbers are whole numbers exactly divisible by $2$ (ending in $0, 2, 4, 6,$ or $8$)."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Even numbers",
    "Ch.3 Exercise 1 Q2",
    "Identify and write all even numbers from the following list:\n(a) 43, 52, 56, 59, 60 (b) 71, 78, 82, 83, 87 (c) 92, 97, 96, 98, 99",
    "(a) $52, 56, 60$; (b) $78, 82$; (c) $92, 96, 98$",
    "Select the numbers whose last digit is $0, 2, 4, 6,$ or $8$."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Even numbers",
    "Ch.3 Exercise 1 Q3",
    "Which among the following numbers are not even?\n(a) 52, 55, 56, 57, 59, 60, 62 (b) 18, 33, 36, 37, 40, 58, 70",
    "(a) $55, 57, 59$; (b) $33, 37$",
    "Numbers not divisible by $2$ (ending in $1, 3, 5, 7,$ or $9$) are odd, not even."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Even numbers",
    "Ch.3 Exercise 1 Q4",
    "Fill in the blanks in the following pattern:\n$22, 24, 26, \\_\\_\\_, \\_\\_\\_, \\_\\_\\_, \\_\\_\\_$",
    "$28, 30, 32, 34$",
    "Each consecutive even number increases by $2$: $26 + 2 = 28, 30, 32, 34$."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Even numbers",
    "Ch.3 Exercise 1 Q5",
    "How many even numbers are there between 45 and 63?",
    "$9$ even numbers",
    "The even numbers between $45$ and $63$ are $46, 48, 50, 52, 54, 56, 58, 60, 62$ ($9$ numbers)."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Even numbers",
    "Ch.3 Exercise 1 Q6",
    "Write all even numbers between 73 and 93 which are exactly divisible by 4.",
    "$76, 80, 84, 88, 92$",
    "Multiples of $4$ between $73$ and $93$ are $76, 80, 84, 88, 92$."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Even numbers",
    "Ch.3 Exercise 1 Q7",
    "Write the missing even numbers in the following pattern:\n$5, 10, 15, \\_\\_\\_, \\_\\_\\_, \\_\\_\\_, \\_\\_\\_$",
    "$20, 30$ (pattern terms: $20, 25, 30, 35$)",
    "The pattern increases by $5$ ($5, 10, 15, 20, 25, 30, 35$); the even terms among the blanks are $20$ and $30$."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Even numbers",
    "Ch.3 Exercise 1 Q8",
    "Write even numbers from 4 up to 10.",
    "$4, 6, 8, 10$",
    "List all multiples of $2$ starting from $4$ up to $10$."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Odd numbers",
    "Ch.3 Exercise 2 Q1",
    "Given the following list of numbers:\n$4, 5, 8, 11, 13, 14, 16, 19, 21, 22, 25, 27, 29, 31, 32, 34, 35.$\n(a) Write all odd numbers.\n(b) Write all odd numbers between 8 and 22.",
    "(a) $5, 11, 13, 19, 21, 25, 27, 29, 31, 35$; (b) $11, 13, 19, 21$",
    "Odd numbers leave a remainder of $1$ when divided by $2$."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Odd numbers",
    "Ch.3 Exercise 2 Q2",
    "Write down only missing odd numbers in the following pattern:\n$9, 12, 15, \\_\\_\\_, 21, \\_\\_\\_, \\_\\_\\_, 33, 36, \\_\\_\\_$",
    "$27, 39$ (full sequence: $9, 12, 15, 18, 21, 24, 27, 30, 33, 36, 39$)",
    "The pattern increases by $3$; the missing odd terms are $27$ and $39$ (while $18, 24, 30$ are even)."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Odd numbers",
    "Ch.3 Exercise 2 Q3",
    "How many odd numbers are there in the first 10 counting numbers?",
    "$5$ odd numbers ($1, 3, 5, 7, 9$)",
    "Among $1, 2, 3, 4, 5, 6, 7, 8, 9, 10$, exactly $5$ are odd."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Odd numbers",
    "Ch.3 Exercise 2 Q4",
    "Write odd numbers from 13 to 31.",
    "$13, 15, 17, 19, 21, 23, 25, 27, 29, 31$",
    "Count up by $2$ starting at $13$ through $31$."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Odd numbers",
    "Ch.3 Exercise 2 Q5",
    "List all odd numbers between 31 and 50 that are exactly divisible by 5.",
    "$35, 45$",
    "Odd multiples of $5$ end in $5$; between $31$ and $50$ these are $35$ and $45$."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Prime numbers",
    "Ch.3 Exercise 3 Q1",
    "Write all the prime numbers in the following list:\n$4, 7, 10, 12, 13, 15, 16, 17.$",
    "$7, 13, 17$",
    "Prime numbers have exactly two factors: $1$ and themselves."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Prime numbers",
    "Ch.3 Exercise 3 Q2",
    "List three prime numbers between 14 and 25.",
    "$17, 19, 23$",
    "Between $14$ and $25$, only $17, 19,$ and $23$ are divisible solely by $1$ and themselves."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Prime numbers",
    "Ch.3 Exercise 3 Q3",
    "Write a prime number which is also an even number.",
    "$2$",
    "$2$ is the only even prime number (its factors are $1$ and $2$)."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Prime numbers",
    "Ch.3 Exercise 3 Q4",
    "How many prime numbers are there between 10 and 20?",
    "$4$ prime numbers ($11, 13, 17, 19$)",
    "There are $4$ primes between $10$ and $20$."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Prime numbers",
    "Ch.3 Exercise 3 Q5",
    "I have a prime number from which when I substract an even number the answer is zero. What number is that?",
    "$2$",
    "Since $p - e = 0 \\Rightarrow p = e$, the number must be both prime and even, which is $2$."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Prime numbers",
    "Ch.3 Exercise 3 Q6",
    "List all prime numbers between 30 and 80.",
    "$31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79$",
    "These $12$ numbers between $30$ and $80$ have no divisors other than $1$ and themselves."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Prime numbers",
    "Ch.3 Exercise 3 Q7",
    "Write the missing prime numbers in the following pattern:\n$31, \\_\\_\\_, \\_\\_\\_, 47.$",
    "$37, 41, 43$",
    "The consecutive prime numbers between $31$ and $47$ are $37, 41, 43$."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Prime numbers",
    "Ch.3 Exercise 3 Q8",
    "Write all the prime numbers from the following list:\n$80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94 \\text{ and } 95.$",
    "$83, 89$",
    "Among $80$ to $95$, only $83$ and $89$ are prime ($91 = 7 \\times 13$)."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Prime numbers",
    "Ch.3 Exercise 3 Q9",
    "Write the sum of prime numbers from 19 to 31.",
    "$102$",
    "Prime numbers from $19$ to $31$ are $19, 23, 29, 31$. Their sum is $19 + 23 + 29 + 31 = 102$."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Factors of numbers",
    "Ch.3 Exercise 4 Q1",
    "Write all the factors of the following numbers:\n(a) 20 (b) 7",
    "(a) $1, 2, 4, 5, 10, 20$; (b) $1, 7$",
    "List all whole numbers that divide each number exactly without remainder."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Factors of numbers",
    "Ch.3 Exercise 4 Q2",
    "Find all the factors of the following numbers:\n(a) 8 (b) 15 (c) 24 (d) 49 (e) 10 (f) 81",
    "(a) $1, 2, 4, 8$; (b) $1, 3, 5, 15$; (c) $1, 2, 3, 4, 6, 8, 12, 24$; (d) $1, 7, 49$; (e) $1, 2, 5, 10$; (f) $1, 3, 9, 27, 81$",
    "Find every factor pair whose product equals each given number."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Factors of numbers",
    "Ch.3 Exercise 4 Q3",
    "Fill in the boxes with the missing factor:\n(a) $40 = 2 \\times \\Box \\times 5$ (b) $72 = 1 \\times 2 \\times 3 \\times \\Box$ (c) $100 = 2 \\times \\Box \\times 10$\n(d) $90 = 3 \\times \\Box \\times 6$ (e) $56 = \\Box \\times 4 \\times 7$",
    "(a) $4$, (b) $12$, (c) $5$, (d) $5$, (e) $2$",
    "Divide the product on the left by the product of the known factors on the right."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Factors of numbers",
    "Ch.3 Exercise 4 Q4",
    "Fill in the boxes with the missing number:\n(a) $120 \\div \\Box = 20$ (b) $\\Box \\div 5 = 30$ (c) $160 \\div \\Box = 80$",
    "(a) $6$, (b) $150$, (c) $2$",
    "(a) $120 \\div 20 = 6$; (b) $30 \\times 5 = 150$; (c) $160 \\div 80 = 2$."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Prime factors and factor trees",
    "Ch.3 Exercise 5 Q1",
    "Find the prime factors of the following numbers:\n(a) 12 (b) 28 (c) 15 (d) 24 (e) 14 (f) 154",
    "(a) $2, 3$; (b) $2, 7$; (c) $3, 5$; (d) $2, 3$; (e) $2, 7$; (f) $2, 7, 11$",
    "Factorize each number into primes: $12=2^2\\times 3$, $28=2^2\\times 7$, $15=3\\times 5$, $24=2^3\\times 3$, $14=2\\times 7$, $154=2\\times 7\\times 11$."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Prime factors and factor trees",
    "Ch.3 Exercise 5 Q2",
    "How many prime factors does 9 have?",
    "$1$ distinct prime factor ($3$, since $9 = 3 \\times 3$)",
    "The only prime factor of $9$ is $3$ (appearing twice as $3 \\times 3$)."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Prime factors and factor trees",
    "Ch.3 Exercise 5 Q3",
    "List all prime factors of 100.",
    "$2$ and $5$ ($100 = 2 \\times 2 \\times 5 \\times 5$)",
    "Repeatedly divide $100$ by $2$ and $5$: $100 = 2^2 \\times 5^2$."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Prime factors and factor trees",
    "Ch.3 Exercise 5 Q4",
    "Write 45 as a product of prime factors.",
    "$3 \\times 3 \\times 5$",
    "$45 = 9 \\times 5 = 3 \\times 3 \\times 5$."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Prime factors and factor trees",
    "Ch.3 Exercise 5 Q5",
    "Fill the missing factors in the following tree diagrams:",
    "(a) $15$ and $5$; (b) $2$ and $15$; (c) $17$",
    "(a) $30 = 2 \\times 15$ and $15 = 3 \\times 5$; (b) $60 = 2 \\times 30$ and $30 = 2 \\times 15$; (c) $51 = 3 \\times 17$."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Greatest Common Factor (GCF)",
    "Ch.3 Exercise 6 Q1",
    "Use listing method to find the factors of the following numbers and identify the GCF.\n(a) 10 and 12 (b) 8 and 16 (c) 15 and 27 (d) 96 and 36\n(e) 42 and 72 (f) 7 and 15 (g) 20 and 22 (h) 18 and 45",
    "(a) $2$, (b) $8$, (c) $3$, (d) $12$, (e) $6$, (f) $1$, (g) $2$, (h) $9$",
    "List all factors of each pair and select the Greatest Common Factor (GCF)."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Greatest Common Factor (GCF)",
    "Ch.3 Exercise 6 Q2",
    "Use prime factors to find the GCF of the following pairs of numbers:\n(a) 12 and 42 (b) 15 and 20 (c) 30 and 90\n(d) 8 and 24 (e) 4 and 8 (f) 16 and 24",
    "(a) $6$, (b) $5$, (c) $30$, (d) $8$, (e) $4$, (f) $8$",
    "Multiply the common prime factors shared by each pair."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Greatest Common Factor (GCF)",
    "Ch.3 Exercise 6 Q3",
    "Use the method of tree diagram to find the GCF of the following pairs of numbers:\n(a) 42 and 48 (b) 36 and 54 (c) 72 and 144",
    "(a) $6$, (b) $18$, (c) $72$",
    "(a) $42=2\\times 3\\times 7, 48=2^4\\times 3 \\Rightarrow 6$; (b) $36=2^2\\times 3^2, 54=2\\times 3^3 \\Rightarrow 18$; (c) $72$ divides $144 \\Rightarrow 72$."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Greatest Common Factor (GCF)",
    "Ch.3 Exercise 6 Q4",
    "Use common prime factors to find the GCF of the following pairs of numbers:\n(a) 23 and 5 (b) 24 and 156 (c) 24 and 180\n(d) 35 and 245 (e) 36 and 162",
    "(a) $1$, (b) $12$, (c) $12$, (d) $35$, (e) $18$",
    "Multiply all common prime divisors of each pair ($23$ and $5$ are coprime so GCF $= 1$)."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Multiples of numbers",
    "Ch.3 Exercise 7 Q1",
    "Write all the multiples of 4 between 2 and 30.",
    "$4, 8, 12, 16, 20, 24, 28$",
    "Multiply $4$ by $1, 2, 3, 4, 5, 6, 7$."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Multiples of numbers",
    "Ch.3 Exercise 7 Q2",
    "Write all the multiples of 11 between 9 and 45.",
    "$11, 22, 33, 44$",
    "Multiples of $11$ between $9$ and $45$ are $11, 22, 33, 44$."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Multiples of numbers",
    "Ch.3 Exercise 7 Q3",
    "List the first ten multiples of 9.",
    "$9, 18, 27, 36, 45, 54, 63, 72, 81, 90$",
    "Multiply $9$ by $1$ through $10$."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Multiples of numbers",
    "Ch.3 Exercise 7 Q4",
    "Write all the multiples of 7 between 45 and 100.",
    "$49, 56, 63, 70, 77, 84, 91, 98$",
    "Start at $7 \\times 7 = 49$ and add $7$ until $98$."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Multiples of numbers",
    "Ch.3 Exercise 7 Q5",
    "List all the multiples of the following numbers which do not exceed 60:\n(a) 5 (b) 8 (c) 10 (d) 17",
    "(a) $5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60$; (b) $8, 16, 24, 32, 40, 48, 56$; (c) $10, 20, 30, 40, 50, 60$; (d) $17, 34, 51$",
    "List positive multiples $\\le 60$ for each number."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Multiples of numbers",
    "Ch.3 Exercise 7 Q6",
    "List all multiples of 6 between 5 and 62.",
    "$6, 12, 18, 24, 30, 36, 42, 48, 54, 60$",
    "Multiples of $6$ from $6 \\times 1 = 6$ up to $6 \\times 10 = 60$."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Multiples of numbers",
    "Ch.3 Exercise 7 Q7",
    "Use the following figures to answer the questions that follow:\n0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22\n(a) circle all multiples of 5.\n(b) mark all multiples of 2 by X.\n(c) list the first 5 multiples of 1.",
    "(a) $5, 10, 15, 20$; (b) $2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22$; (c) $1, 2, 3, 4, 5$",
    "Identify positive multiples of $5$, $2$, and $1$ from the number list."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Lowest Common Multiple (LCM)",
    "Ch.3 Exercise 8 Q1",
    "List all multiples of 9 between 20 and 60.",
    "$27, 36, 45, 54$",
    "Multiples of $9$ strictly between $20$ and $60$."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Lowest Common Multiple (LCM)",
    "Ch.3 Exercise 8 Q2",
    "Write all multiples of 5 between 30 and 47.",
    "$35, 40, 45$",
    "Multiples of $5$ strictly between $30$ and $47$."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Lowest Common Multiple (LCM)",
    "Ch.3 Exercise 8 Q3",
    "List all common multiples of 5, 8 and 20 between 10 and 100.",
    "$40, 80$",
    "$\\text{LCM}(5, 8, 20) = 40$; its multiples between $10$ and $100$ are $40$ and $80$."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Lowest Common Multiple (LCM)",
    "Ch.3 Exercise 8 Q4",
    "List the first 5 multiples of each of the following numbers:\n(a) 6 (b) 35 (c) 13 (d) 24",
    "(a) $6, 12, 18, 24, 30$; (b) $35, 70, 105, 140, 175$; (c) $13, 26, 39, 52, 65$; (d) $24, 48, 72, 96, 120$",
    "Multiply each number by $1, 2, 3, 4,$ and $5$."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Lowest Common Multiple (LCM)",
    "Ch.3 Exercise 8 Q5",
    "Find the LCM of the following pairs of numbers:\n(a) 5 and 7 (b) 12 and 40 (c) 8 and 12",
    "(a) $35$, (b) $120$, (c) $24$",
    "Find the smallest positive number divisible by both numbers in each pair."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Lowest Common Multiple (LCM)",
    "Ch.3 Exercise 8 Q6",
    "Find the LCM of the following pairs of numbers using product of prime factors:\n(a) 18 and 30 (b) 45 and 60 (c) 23 and 46\n(d) 25 and 85 (e) 150 and 225 (f) 96 and 128",
    "(a) $90$, (b) $180$, (c) $46$, (d) $425$, (e) $450$, (f) $384$",
    "Multiply the highest power of every prime factor occurring in either number."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Types, factors and multiples revision",
    "Ch.3 Revision exercise Q1",
    "List all the factors for each of the following numbers:\n(a) 70 (b) 95 (c) 224 (d) 250 (e) 729",
    "(a) $1,2,5,7,10,14,35,70$; (b) $1,5,19,95$; (c) $1,2,4,7,8,14,16,28,32,56,112,224$; (d) $1,2,5,10,25,50,125,250$; (e) $1,3,9,27,81,243,729$",
    "List all exact divisors of each number."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Types, factors and multiples revision",
    "Ch.3 Revision exercise Q2",
    "Write the prime factors for each of the following numbers:\n(a) 108 (b) 120 (c) 840",
    "(a) $2, 3$ ($2^2 \\times 3^3$); (b) $2, 3, 5$ ($2^3 \\times 3 \\times 5$); (c) $2, 3, 5, 7$ ($2^3 \\times 3 \\times 5 \\times 7$)",
    "Express each number as a product of prime numbers."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Types, factors and multiples revision",
    "Ch.3 Revision exercise Q3",
    "Write the common factors of each of the following pairs of numbers by listing:\n(a) 9 and 15 (b) 12 and 72 (c) 8 and 32",
    "(a) $1, 3$; (b) $1, 2, 3, 4, 6, 12$; (c) $1, 2, 4, 8$",
    "List factors of both numbers and collect the ones they share."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Types, factors and multiples revision",
    "Ch.3 Revision exercise Q4",
    "Find the common factors of each of the following pairs of numbers:\n(a) 60 and 200 (b) 28 and 32",
    "(a) $1, 2, 4, 5, 10, 20$; (b) $1, 2, 4$",
    "Common factors are all divisors of the GCF ($\\text{GCF}(60,200)=20$; $\\text{GCF}(28,32)=4$)."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Types, factors and multiples revision",
    "Ch.3 Revision exercise Q5",
    "List the first 8 multiples for each of the following numbers:\n(a) 7 (b) 9 (c) 20 (d) 13 (e) 34",
    "(a) $7,14,21,28,35,42,49,56$; (b) $9,18,27,36,45,54,63,72$; (c) $20,40,60,80,100,120,140,160$; (d) $13,26,39,52,65,78,91,104$; (e) $34,68,102,136,170,204,238,272$",
    "Multiply each number by $1, 2, 3, 4, 5, 6, 7,$ and $8$."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Types, factors and multiples revision",
    "Ch.3 Revision exercise Q6",
    "Find the LCM of 24 and 27 by using prime factors.",
    "$216$",
    "$24 = 2^3 \\times 3$ and $27 = 3^3$, so $\\text{LCM} = 2^3 \\times 3^3 = 8 \\times 27 = 216$."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Types, factors and multiples revision",
    "Ch.3 Revision exercise Q7",
    "List all prime numbers between 30 and 40.",
    "$31, 37$",
    "Between $30$ and $40$, only $31$ and $37$ are prime."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Types, factors and multiples revision",
    "Ch.3 Revision exercise Q8",
    "Write the type of a number which results from adding:\n(a) two even numbers\n(b) an odd number and even number\n(c) two odd numbers",
    "(a) Even number, (b) Odd number, (c) Even number",
    "Even $+$ Even $=$ Even; Odd $+$ Even $=$ Odd; Odd $+$ Odd $=$ Even."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Types, factors and multiples revision",
    "Ch.3 Revision exercise Q9",
    "Find the GCF of each of the following pairs of numbers:\n(a) $(8, 12)$ (b) $(6, 18)$ (c) $(14, 28)$ (d) $(15, 30)$",
    "(a) $4$, (b) $6$, (c) $14$, (d) $15$",
    "Find the largest common divisor of each pair."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Types, factors and multiples revision",
    "Ch.3 Revision exercise Q10",
    "Find the LCM of each of the following pairs of numbers:\n(a) $(2, 3)$ (b) $(4, 6)$ (c) $(7, 4)$ (d) $(5, 7)$",
    "(a) $6$, (b) $12$, (c) $28$, (d) $35$",
    "Find the smallest common multiple of each pair."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Types, factors and multiples revision",
    "Ch.3 Revision exercise Q11",
    "Draw a chart of numbers from 1 to 100 and use it to write the first five multiples for each of the following numbers:\n(a) 11 (b) 29 (c) 33",
    "(a) $11, 22, 33, 44, 55$; (b) $29, 58, 87, 116, 145$; (c) $33, 66, 99, 132, 165$",
    "On the 1–100 chart (and continuing to the 5th multiple), multiply each number by $1, 2, 3, 4, 5$."
  ],
  [
    "Chapter 3: Types, Factors and Multiples of Numbers",
    "Types, factors and multiples revision",
    "Ch.3 Revision exercise Q12",
    "(a) Write all even numbers between 70 and 83.\n(b) Write all prime numbers between 50 and 99.\n(c) List all odd numbers between 85 and 100.",
    "(a) $72, 74, 76, 78, 80, 82$; (b) $53, 59, 61, 67, 71, 73, 79, 83, 89, 97$; (c) $87, 89, 91, 93, 95, 97, 99$",
    "Apply the definitions of even, prime, and odd numbers strictly within each range."
  ],
  [
    "Chapter 4: Fractions",
    "Addition of fractions",
    "Ch.4 Exercise 1 Q1",
    "$\\frac{3}{5} + \\frac{1}{6} =$",
    "$\\frac{23}{30}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $\\frac{23}{30}$."
  ],
  [
    "Chapter 4: Fractions",
    "Addition of fractions",
    "Ch.4 Exercise 1 Q2",
    "$\\frac{3}{4} + \\frac{1}{5} =$",
    "$\\frac{19}{20}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $\\frac{19}{20}$."
  ],
  [
    "Chapter 4: Fractions",
    "Addition of fractions",
    "Ch.4 Exercise 1 Q3",
    "$\\frac{3}{7} + \\frac{4}{21} =$",
    "$\\frac{13}{21}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $\\frac{13}{21}$."
  ],
  [
    "Chapter 4: Fractions",
    "Addition of fractions",
    "Ch.4 Exercise 1 Q4",
    "$\\frac{30}{36} + \\frac{1}{18} =$",
    "$\\frac{8}{9}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $\\frac{8}{9}$."
  ],
  [
    "Chapter 4: Fractions",
    "Addition of fractions",
    "Ch.4 Exercise 1 Q5",
    "$\\frac{1}{5} + \\frac{5}{7} =$",
    "$\\frac{32}{35}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $\\frac{32}{35}$."
  ],
  [
    "Chapter 4: Fractions",
    "Addition of fractions",
    "Ch.4 Exercise 1 Q6",
    "$\\frac{1}{2} + \\frac{1}{4} + \\frac{1}{5} =$",
    "$\\frac{19}{20}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $\\frac{19}{20}$."
  ],
  [
    "Chapter 4: Fractions",
    "Addition of fractions",
    "Ch.4 Exercise 1 Q7",
    "$\\frac{5}{20} + \\frac{7}{60} =$",
    "$\\frac{11}{30}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $\\frac{11}{30}$."
  ],
  [
    "Chapter 4: Fractions",
    "Addition of fractions",
    "Ch.4 Exercise 1 Q8",
    "$\\frac{2}{3} + \\frac{5}{9} =$",
    "$1\\frac{2}{9}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $1\\frac{2}{9}$."
  ],
  [
    "Chapter 4: Fractions",
    "Addition of fractions",
    "Ch.4 Exercise 1 Q9",
    "$\\frac{1}{7} + \\frac{2}{5} =$",
    "$\\frac{19}{35}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $\\frac{19}{35}$."
  ],
  [
    "Chapter 4: Fractions",
    "Addition of fractions",
    "Ch.4 Exercise 1 Q10",
    "$\\frac{8}{20} + \\frac{24}{40} =$",
    "$1$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $1$."
  ],
  [
    "Chapter 4: Fractions",
    "Addition of fractions",
    "Ch.4 Exercise 1 Q11",
    "$\\frac{5}{65} + \\frac{1}{13} =$",
    "$\\frac{2}{13}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $\\frac{2}{13}$."
  ],
  [
    "Chapter 4: Fractions",
    "Addition of fractions",
    "Ch.4 Exercise 1 Q12",
    "$\\frac{1}{2} + \\frac{1}{3} + \\frac{1}{8} =$",
    "$\\frac{23}{24}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $\\frac{23}{24}$."
  ],
  [
    "Chapter 4: Fractions",
    "Addition of fractions",
    "Ch.4 Exercise 1 Q13",
    "$\\frac{3}{8} + \\frac{2}{6} =$",
    "$\\frac{17}{24}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $\\frac{17}{24}$."
  ],
  [
    "Chapter 4: Fractions",
    "Addition of fractions",
    "Ch.4 Exercise 1 Q14",
    "$\\frac{2}{3} + \\frac{1}{9} + \\frac{1}{18} =$",
    "$\\frac{5}{6}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $\\frac{5}{6}$."
  ],
  [
    "Chapter 4: Fractions",
    "Addition of fractions",
    "Ch.4 Exercise 1 Q15",
    "$\\frac{2}{15} + \\frac{10}{27} =$",
    "$\\frac{68}{135}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $\\frac{68}{135}$."
  ],
  [
    "Chapter 4: Fractions",
    "Addition of fractions",
    "Ch.4 Exercise 1 Q16",
    "$\\frac{20}{50} + \\frac{3}{25} =$",
    "$\\frac{13}{25}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $\\frac{13}{25}$."
  ],
  [
    "Chapter 4: Fractions",
    "Addition of fractions",
    "Ch.4 Exercise 1 Q17",
    "$\\frac{3}{4} + \\frac{1}{7} + \\frac{1}{4} =$",
    "$1\\frac{1}{7}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $1\\frac{1}{7}$."
  ],
  [
    "Chapter 4: Fractions",
    "Addition of fractions",
    "Ch.4 Exercise 1 Q18",
    "$\\frac{7}{9} + \\frac{10}{27} =$",
    "$1\\frac{4}{27}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $1\\frac{4}{27}$."
  ],
  [
    "Chapter 4: Fractions",
    "Addition of fractions",
    "Ch.4 Exercise 1 Q19",
    "$\\frac{12}{25} + \\frac{13}{100} =$",
    "$\\frac{61}{100}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $\\frac{61}{100}$."
  ],
  [
    "Chapter 4: Fractions",
    "Addition of fractions",
    "Ch.4 Exercise 1 Q20",
    "$\\frac{15}{30} + \\frac{45}{90} =$",
    "$1$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $1$."
  ],
  [
    "Chapter 4: Fractions",
    "Subtraction of fractions",
    "Ch.4 Exercise 2 Q1",
    "$\\frac{8}{9} - \\frac{2}{6} =$",
    "$\\frac{5}{9}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $\\frac{5}{9}$."
  ],
  [
    "Chapter 4: Fractions",
    "Subtraction of fractions",
    "Ch.4 Exercise 2 Q2",
    "$\\frac{4}{8} - \\frac{2}{10} =$",
    "$\\frac{3}{10}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $\\frac{3}{10}$."
  ],
  [
    "Chapter 4: Fractions",
    "Subtraction of fractions",
    "Ch.4 Exercise 2 Q3",
    "$\\frac{1}{2} - \\frac{1}{3} =$",
    "$\\frac{1}{6}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $\\frac{1}{6}$."
  ],
  [
    "Chapter 4: Fractions",
    "Subtraction of fractions",
    "Ch.4 Exercise 2 Q4",
    "$\\frac{15}{20} - \\frac{14}{40} =$",
    "$\\frac{2}{5}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $\\frac{2}{5}$."
  ],
  [
    "Chapter 4: Fractions",
    "Subtraction of fractions",
    "Ch.4 Exercise 2 Q5",
    "$\\frac{25}{30} - \\frac{15}{90} =$",
    "$\\frac{2}{3}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $\\frac{2}{3}$."
  ],
  [
    "Chapter 4: Fractions",
    "Subtraction of fractions",
    "Ch.4 Exercise 2 Q6",
    "$\\frac{3}{7} - \\frac{2}{14} =$",
    "$\\frac{2}{7}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $\\frac{2}{7}$."
  ],
  [
    "Chapter 4: Fractions",
    "Subtraction of fractions",
    "Ch.4 Exercise 2 Q7",
    "$\\frac{3}{4} - \\frac{4}{9} =$",
    "$\\frac{11}{36}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $\\frac{11}{36}$."
  ],
  [
    "Chapter 4: Fractions",
    "Subtraction of fractions",
    "Ch.4 Exercise 2 Q8",
    "$\\frac{6}{8} - \\frac{2}{5} =$",
    "$\\frac{7}{20}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $\\frac{7}{20}$."
  ],
  [
    "Chapter 4: Fractions",
    "Subtraction of fractions",
    "Ch.4 Exercise 2 Q9",
    "$\\frac{54}{60} - \\frac{9}{20} =$",
    "$\\frac{9}{20}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $\\frac{9}{20}$."
  ],
  [
    "Chapter 4: Fractions",
    "Subtraction of fractions",
    "Ch.4 Exercise 2 Q10",
    "$\\frac{5}{9} - \\frac{1}{3} =$",
    "$\\frac{2}{9}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $\\frac{2}{9}$."
  ],
  [
    "Chapter 4: Fractions",
    "Subtraction of fractions",
    "Ch.4 Exercise 2 Q11",
    "$\\frac{8}{15} - \\frac{10}{30} =$",
    "$\\frac{1}{5}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $\\frac{1}{5}$."
  ],
  [
    "Chapter 4: Fractions",
    "Subtraction of fractions",
    "Ch.4 Exercise 2 Q12",
    "$\\frac{6}{7} - \\frac{4}{14} =$",
    "$\\frac{4}{7}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $\\frac{4}{7}$."
  ],
  [
    "Chapter 4: Fractions",
    "Subtraction of fractions",
    "Ch.4 Exercise 2 Q13",
    "$\\frac{9}{20} - \\frac{3}{10} =$",
    "$\\frac{3}{20}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $\\frac{3}{20}$."
  ],
  [
    "Chapter 4: Fractions",
    "Subtraction of fractions",
    "Ch.4 Exercise 2 Q14",
    "$\\frac{8}{12} - \\frac{1}{5} =$",
    "$\\frac{7}{15}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $\\frac{7}{15}$."
  ],
  [
    "Chapter 4: Fractions",
    "Subtraction of fractions",
    "Ch.4 Exercise 2 Q15",
    "$\\frac{3}{5} - \\frac{3}{8} =$",
    "$\\frac{9}{40}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $\\frac{9}{40}$."
  ],
  [
    "Chapter 4: Fractions",
    "Subtraction of fractions",
    "Ch.4 Exercise 2 Q16",
    "$\\frac{20}{22} - \\frac{8}{11} =$",
    "$\\frac{2}{11}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $\\frac{2}{11}$."
  ],
  [
    "Chapter 4: Fractions",
    "Subtraction of fractions",
    "Ch.4 Exercise 2 Q17",
    "$\\frac{24}{28} - \\frac{19}{56} =$",
    "$\\frac{29}{56}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $\\frac{29}{56}$."
  ],
  [
    "Chapter 4: Fractions",
    "Subtraction of fractions",
    "Ch.4 Exercise 2 Q18",
    "$\\frac{10}{13} - \\frac{5}{39} =$",
    "$\\frac{25}{39}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $\\frac{25}{39}$."
  ],
  [
    "Chapter 4: Fractions",
    "Subtraction of fractions",
    "Ch.4 Exercise 2 Q19",
    "$\\frac{46}{50} - \\frac{40}{100} =$",
    "$\\frac{13}{25}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $\\frac{13}{25}$."
  ],
  [
    "Chapter 4: Fractions",
    "Subtraction of fractions",
    "Ch.4 Exercise 2 Q20",
    "$\\frac{18}{30} - \\frac{7}{60} =$",
    "$\\frac{29}{60}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $\\frac{29}{60}$."
  ],
  [
    "Chapter 4: Fractions",
    "Addition of mixed numbers",
    "Ch.4 Exercise 3 Q1",
    "$1\\frac{1}{3} + 2\\frac{1}{3} =$",
    "$3\\frac{2}{3}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $3\\frac{2}{3}$."
  ],
  [
    "Chapter 4: Fractions",
    "Addition of mixed numbers",
    "Ch.4 Exercise 3 Q2",
    "$4\\frac{2}{5} + 3\\frac{1}{5} =$",
    "$7\\frac{3}{5}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $7\\frac{3}{5}$."
  ],
  [
    "Chapter 4: Fractions",
    "Addition of mixed numbers",
    "Ch.4 Exercise 3 Q3",
    "$1\\frac{3}{5} + 2\\frac{2}{5} =$",
    "$4$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $4$."
  ],
  [
    "Chapter 4: Fractions",
    "Addition of mixed numbers",
    "Ch.4 Exercise 3 Q4",
    "$3\\frac{12}{20} + \\frac{4}{14} =$",
    "$3\\frac{31}{35}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $3\\frac{31}{35}$."
  ],
  [
    "Chapter 4: Fractions",
    "Addition of mixed numbers",
    "Ch.4 Exercise 3 Q5",
    "$2\\frac{3}{4} + 1\\frac{1}{2} =$",
    "$4\\frac{1}{4}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $4\\frac{1}{4}$."
  ],
  [
    "Chapter 4: Fractions",
    "Addition of mixed numbers",
    "Ch.4 Exercise 3 Q6",
    "$5\\frac{1}{3} + 1\\frac{2}{5} =$",
    "$6\\frac{11}{15}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $6\\frac{11}{15}$."
  ],
  [
    "Chapter 4: Fractions",
    "Addition of mixed numbers",
    "Ch.4 Exercise 3 Q7",
    "$3\\frac{2}{9} + 4\\frac{5}{9} =$",
    "$7\\frac{7}{9}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $7\\frac{7}{9}$."
  ],
  [
    "Chapter 4: Fractions",
    "Addition of mixed numbers",
    "Ch.4 Exercise 3 Q8",
    "$3\\frac{1}{7} + 3\\frac{3}{7} =$",
    "$6\\frac{4}{7}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $6\\frac{4}{7}$."
  ],
  [
    "Chapter 4: Fractions",
    "Addition of mixed numbers",
    "Ch.4 Exercise 3 Q9",
    "$1\\frac{3}{8} + 2\\frac{5}{8} =$",
    "$4$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $4$."
  ],
  [
    "Chapter 4: Fractions",
    "Addition of mixed numbers",
    "Ch.4 Exercise 3 Q10",
    "$3\\frac{10}{15} + \\frac{10}{30} =$",
    "$4$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $4$."
  ],
  [
    "Chapter 4: Fractions",
    "Addition of mixed numbers",
    "Ch.4 Exercise 3 Q11",
    "$6\\frac{4}{7} + 2\\frac{5}{14} =$",
    "$8\\frac{13}{14}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $8\\frac{13}{14}$."
  ],
  [
    "Chapter 4: Fractions",
    "Addition of mixed numbers",
    "Ch.4 Exercise 3 Q12",
    "$\\frac{8}{9} + 7\\frac{12}{18} =$",
    "$8\\frac{5}{9}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $8\\frac{5}{9}$."
  ],
  [
    "Chapter 4: Fractions",
    "Subtraction of mixed numbers",
    "Ch.4 Exercise 4 Q1",
    "$2\\frac{2}{5} - \\frac{1}{3} =$",
    "$2\\frac{1}{15}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $2\\frac{1}{15}$."
  ],
  [
    "Chapter 4: Fractions",
    "Subtraction of mixed numbers",
    "Ch.4 Exercise 4 Q2",
    "$6\\frac{4}{7} - 3\\frac{2}{7} =$",
    "$3\\frac{2}{7}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $3\\frac{2}{7}$."
  ],
  [
    "Chapter 4: Fractions",
    "Subtraction of mixed numbers",
    "Ch.4 Exercise 4 Q3",
    "$7\\frac{2}{9} - 4\\frac{5}{9} =$",
    "$2\\frac{2}{3}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $2\\frac{2}{3}$."
  ],
  [
    "Chapter 4: Fractions",
    "Subtraction of mixed numbers",
    "Ch.4 Exercise 4 Q4",
    "$8\\frac{14}{30} - 1\\frac{6}{18} =$",
    "$7\\frac{2}{15}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $7\\frac{2}{15}$."
  ],
  [
    "Chapter 4: Fractions",
    "Subtraction of mixed numbers",
    "Ch.4 Exercise 4 Q5",
    "$2\\frac{5}{9} - \\frac{4}{13} =$",
    "$2\\frac{29}{117}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $2\\frac{29}{117}$."
  ],
  [
    "Chapter 4: Fractions",
    "Subtraction of mixed numbers",
    "Ch.4 Exercise 4 Q6",
    "$7\\frac{1}{5} - 2\\frac{4}{9} =$",
    "$4\\frac{34}{45}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $4\\frac{34}{45}$."
  ],
  [
    "Chapter 4: Fractions",
    "Subtraction of mixed numbers",
    "Ch.4 Exercise 4 Q7",
    "$4\\frac{5}{8} - 1\\frac{1}{4} =$",
    "$3\\frac{3}{8}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $3\\frac{3}{8}$."
  ],
  [
    "Chapter 4: Fractions",
    "Subtraction of mixed numbers",
    "Ch.4 Exercise 4 Q8",
    "$3\\frac{4}{9} - 2\\frac{1}{9} =$",
    "$1\\frac{1}{3}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $1\\frac{1}{3}$."
  ],
  [
    "Chapter 4: Fractions",
    "Subtraction of mixed numbers",
    "Ch.4 Exercise 4 Q9",
    "$9\\frac{3}{8} - 2\\frac{5}{8} =$",
    "$6\\frac{3}{4}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $6\\frac{3}{4}$."
  ],
  [
    "Chapter 4: Fractions",
    "Subtraction of mixed numbers",
    "Ch.4 Exercise 4 Q10",
    "$7\\frac{3}{7} - 3\\frac{1}{7} =$",
    "$4\\frac{2}{7}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $4\\frac{2}{7}$."
  ],
  [
    "Chapter 4: Fractions",
    "Subtraction of mixed numbers",
    "Ch.4 Exercise 4 Q11",
    "$5\\frac{12}{15} - \\frac{10}{30} =$",
    "$5\\frac{7}{15}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $5\\frac{7}{15}$."
  ],
  [
    "Chapter 4: Fractions",
    "Subtraction of mixed numbers",
    "Ch.4 Exercise 4 Q12",
    "$12\\frac{8}{18} - 7\\frac{2}{9} =$",
    "$5\\frac{2}{9}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $5\\frac{2}{9}$."
  ],
  [
    "Chapter 4: Fractions",
    "Operations on fractions revision",
    "Ch.4 Revision exercise Q1",
    "$8\\frac{1}{5} - 2\\frac{4}{15} =$",
    "$5\\frac{14}{15}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $5\\frac{14}{15}$."
  ],
  [
    "Chapter 4: Fractions",
    "Operations on fractions revision",
    "Ch.4 Revision exercise Q2",
    "$\\frac{2}{5} - \\frac{3}{8} =$",
    "$\\frac{1}{40}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $\\frac{1}{40}$."
  ],
  [
    "Chapter 4: Fractions",
    "Operations on fractions revision",
    "Ch.4 Revision exercise Q3",
    "$6\\frac{7}{12} - 3\\frac{1}{4} =$",
    "$3\\frac{1}{3}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $3\\frac{1}{3}$."
  ],
  [
    "Chapter 4: Fractions",
    "Operations on fractions revision",
    "Ch.4 Revision exercise Q4",
    "$\\frac{1}{4} + \\frac{5}{6} =$",
    "$1\\frac{1}{12}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $1\\frac{1}{12}$."
  ],
  [
    "Chapter 4: Fractions",
    "Operations on fractions revision",
    "Ch.4 Revision exercise Q5",
    "$\\frac{11}{12} - \\frac{2}{9} =$",
    "$\\frac{25}{36}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $\\frac{25}{36}$."
  ],
  [
    "Chapter 4: Fractions",
    "Operations on fractions revision",
    "Ch.4 Revision exercise Q6",
    "$\\frac{5}{12} + \\frac{1}{3} =$",
    "$\\frac{3}{4}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $\\frac{3}{4}$."
  ],
  [
    "Chapter 4: Fractions",
    "Operations on fractions revision",
    "Ch.4 Revision exercise Q7",
    "$2\\frac{1}{4} + 1\\frac{3}{8} =$",
    "$3\\frac{5}{8}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $3\\frac{5}{8}$."
  ],
  [
    "Chapter 4: Fractions",
    "Operations on fractions revision",
    "Ch.4 Revision exercise Q8",
    "$9\\frac{3}{10} - 4\\frac{7}{10} =$",
    "$4\\frac{3}{5}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $4\\frac{3}{5}$."
  ],
  [
    "Chapter 4: Fractions",
    "Operations on fractions revision",
    "Ch.4 Revision exercise Q9",
    "$\\frac{7}{9} - \\frac{1}{3} =$",
    "$\\frac{4}{9}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $\\frac{4}{9}$."
  ],
  [
    "Chapter 4: Fractions",
    "Operations on fractions revision",
    "Ch.4 Revision exercise Q10",
    "$10\\frac{3}{4} - 6\\frac{2}{5} =$",
    "$4\\frac{7}{20}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $4\\frac{7}{20}$."
  ],
  [
    "Chapter 4: Fractions",
    "Operations on fractions revision",
    "Ch.4 Revision exercise Q11",
    "$\\frac{3}{7} + \\frac{2}{9} =$",
    "$\\frac{41}{63}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $\\frac{41}{63}$."
  ],
  [
    "Chapter 4: Fractions",
    "Operations on fractions revision",
    "Ch.4 Revision exercise Q12",
    "$12\\frac{5}{6} - 7\\frac{1}{3} =$",
    "$5\\frac{1}{2}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $5\\frac{1}{2}$."
  ],
  [
    "Chapter 4: Fractions",
    "Operations on fractions revision",
    "Ch.4 Revision exercise Q13",
    "$\\frac{5}{6} - \\frac{1}{4} =$",
    "$\\frac{7}{12}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $\\frac{7}{12}$."
  ],
  [
    "Chapter 4: Fractions",
    "Operations on fractions revision",
    "Ch.4 Revision exercise Q14",
    "$4\\frac{2}{7} + 5\\frac{5}{14} =$",
    "$9\\frac{9}{14}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $9\\frac{9}{14}$."
  ],
  [
    "Chapter 4: Fractions",
    "Operations on fractions revision",
    "Ch.4 Revision exercise Q15",
    "$7\\frac{5}{8} - 3\\frac{2}{8} =$",
    "$4\\frac{3}{8}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $4\\frac{3}{8}$."
  ],
  [
    "Chapter 4: Fractions",
    "Operations on fractions revision",
    "Ch.4 Revision exercise Q16",
    "$\\frac{7}{10} + \\frac{3}{8} =$",
    "$1\\frac{3}{40}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $1\\frac{3}{40}$."
  ],
  [
    "Chapter 4: Fractions",
    "Operations on fractions revision",
    "Ch.4 Revision exercise Q17",
    "$3\\frac{2}{5} + 4\\frac{1}{10} =$",
    "$7\\frac{1}{2}$",
    "Find the common denominator (LCM) of the fractions, perform the operation, and simplify to lowest terms to get $7\\frac{1}{2}$."
  ],
  [
    "Chapter 4: Fractions",
    "Operations on fractions revision",
    "Ch.4 Revision exercise Q18",
    "Ashura used $1\\frac{1}{2}$ kg of flour in the morning and $2\\frac{1}{4}$ kg in the afternoon. How much flour did she use in total?",
    "$3\\frac{3}{4}\\text{ kg}$",
    "$1\\frac{1}{2} + 2\\frac{1}{4} = 1\\frac{2}{4} + 2\\frac{1}{4} = 3\\frac{3}{4}\\text{ kg}$."
  ],
  [
    "Chapter 4: Fractions",
    "Operations on fractions revision",
    "Ch.4 Revision exercise Q19",
    "A jug contains $3\\frac{2}{3}$ litres of water. Musa poured out $1\\frac{1}{6}$ litres. How many litres of water remained in the jug?",
    "$2\\frac{1}{2}\\text{ litres}$",
    "$3\\frac{2}{3} - 1\\frac{1}{6} = 3\\frac{4}{6} - 1\\frac{1}{6} = 2\\frac{3}{6} = 2\\frac{1}{2}\\text{ litres}$."
  ],
  [
    "Chapter 4: Fractions",
    "Operations on fractions revision",
    "Ch.4 Revision exercise Q20",
    "Mussa put $4\\frac{1}{2}$ litres of milk into a container and he later used $2\\frac{2}{5}$ litres. How many litres of milk remained?",
    "$2\\frac{1}{10}\\text{ litres}$",
    "$4\\frac{1}{2} - 2\\frac{2}{5} = 4\\frac{5}{10} - 2\\frac{4}{10} = 2\\frac{1}{10}\\text{ litres}$."
  ],
  [
    "Chapter 5: Decimals",
    "Multiplication of decimals by decimals",
    "Ch.5 Exercise 1 Q1",
    "$0.11 \\times 1.1 =$",
    "$0.121$",
    "Multiply $0.11$ by $1.1$ and place the decimal point according to the total decimal places: $0.121$."
  ],
  [
    "Chapter 5: Decimals",
    "Multiplication of decimals by decimals",
    "Ch.5 Exercise 1 Q2",
    "$0.05 \\times 3.5 =$",
    "$0.175$",
    "Multiply $0.05$ by $3.5$ and place the decimal point according to the total decimal places: $0.175$."
  ],
  [
    "Chapter 5: Decimals",
    "Multiplication of decimals by decimals",
    "Ch.5 Exercise 1 Q3",
    "$10.25 \\times 4.1 =$",
    "$42.025$",
    "Multiply $10.25$ by $4.1$ and place the decimal point according to the total decimal places: $42.025$."
  ],
  [
    "Chapter 5: Decimals",
    "Multiplication of decimals by decimals",
    "Ch.5 Exercise 1 Q4",
    "$55.22 \\times 3.4 =$",
    "$187.748$",
    "Multiply $55.22$ by $3.4$ and place the decimal point according to the total decimal places: $187.748$."
  ],
  [
    "Chapter 5: Decimals",
    "Multiplication of decimals by decimals",
    "Ch.5 Exercise 1 Q5",
    "$66.63 \\times 4.7 =$",
    "$313.161$",
    "Multiply $66.63$ by $4.7$ and place the decimal point according to the total decimal places: $313.161$."
  ],
  [
    "Chapter 5: Decimals",
    "Multiplication of decimals by decimals",
    "Ch.5 Exercise 1 Q6",
    "$345.11 \\times 0.2 =$",
    "$69.022$",
    "Multiply $345.11$ by $0.2$ and place the decimal point according to the total decimal places: $69.022$."
  ],
  [
    "Chapter 5: Decimals",
    "Multiplication of decimals by decimals",
    "Ch.5 Exercise 1 Q7",
    "$4321.02 \\times 0.8 =$",
    "$3456.816$",
    "Multiply $4321.02$ by $0.8$ and place the decimal point according to the total decimal places: $3456.816$."
  ],
  [
    "Chapter 5: Decimals",
    "Multiplication of decimals by decimals",
    "Ch.5 Exercise 1 Q8",
    "$22345.24 \\times 0.4 =$",
    "$8938.096$",
    "Multiply $22345.24$ by $0.4$ and place the decimal point according to the total decimal places: $8938.096$."
  ],
  [
    "Chapter 5: Decimals",
    "Multiplication of decimals by decimals",
    "Ch.5 Exercise 1 Q9",
    "$10100.12 \\times 0.5 =$",
    "$5050.06$",
    "Multiply $10100.12$ by $0.5$ and place the decimal point according to the total decimal places: $5050.06$."
  ],
  [
    "Chapter 5: Decimals",
    "Multiplication of decimals by decimals",
    "Ch.5 Exercise 1 Q10",
    "$33333.36 \\times 0.9 =$",
    "$30000.024$",
    "Multiply $33333.36$ by $0.9$ and place the decimal point according to the total decimal places: $30000.024$."
  ],
  [
    "Chapter 5: Decimals",
    "Multiplication of decimals by decimals",
    "Ch.5 Exercise 1 Q11",
    "$213.21 \\times 5.5 =$",
    "$1172.655$",
    "Multiply $213.21$ by $5.5$ and place the decimal point according to the total decimal places: $1172.655$."
  ],
  [
    "Chapter 5: Decimals",
    "Multiplication of decimals by decimals",
    "Ch.5 Exercise 1 Q12",
    "$196.22 \\times 7.1 =$",
    "$1393.162$",
    "Multiply $196.22$ by $7.1$ and place the decimal point according to the total decimal places: $1393.162$."
  ],
  [
    "Chapter 5: Decimals",
    "Multiplication of decimals by decimals",
    "Ch.5 Exercise 1 Q13",
    "$423.12 \\times 2.0 =$",
    "$846.24$",
    "Multiply $423.12$ by $2.0$ and place the decimal point according to the total decimal places: $846.24$."
  ],
  [
    "Chapter 5: Decimals",
    "Multiplication of decimals by decimals",
    "Ch.5 Exercise 1 Q14",
    "$711.30 \\times 1.3 =$",
    "$924.69$",
    "Multiply $711.30$ by $1.3$ and place the decimal point according to the total decimal places: $924.69$."
  ],
  [
    "Chapter 5: Decimals",
    "Multiplication of decimals by decimals",
    "Ch.5 Exercise 1 Q15",
    "$32.45 \\times 2.3 =$",
    "$74.635$",
    "Multiply $32.45$ by $2.3$ and place the decimal point according to the total decimal places: $74.635$."
  ],
  [
    "Chapter 5: Decimals",
    "Multiplication of decimals by decimals",
    "Ch.5 Exercise 1 Q16",
    "$94.72 \\times 4.2 =$",
    "$397.824$",
    "Multiply $94.72$ by $4.2$ and place the decimal point according to the total decimal places: $397.824$."
  ],
  [
    "Chapter 5: Decimals",
    "Multiplication of decimals by decimals",
    "Ch.5 Exercise 1 Q17",
    "$18.62 \\times 2.2 =$",
    "$40.964$",
    "Multiply $18.62$ by $2.2$ and place the decimal point according to the total decimal places: $40.964$."
  ],
  [
    "Chapter 5: Decimals",
    "Multiplication of decimals by decimals",
    "Ch.5 Exercise 1 Q18",
    "$111.11 \\times 9.3 =$",
    "$1033.323$",
    "Multiply $111.11$ by $9.3$ and place the decimal point according to the total decimal places: $1033.323$."
  ],
  [
    "Chapter 5: Decimals",
    "Multiplication of decimals by decimals",
    "Ch.5 Exercise 1 Q19",
    "$26.23 \\times 1.1 =$",
    "$28.853$",
    "Multiply $26.23$ by $1.1$ and place the decimal point according to the total decimal places: $28.853$."
  ],
  [
    "Chapter 5: Decimals",
    "Multiplication of decimals by decimals",
    "Ch.5 Exercise 1 Q20",
    "The length and width of a rectangle are 12.5 centimetres and 4.6 centimetres, respectively. Find its area.",
    "$57.5\\text{ cm}^2$",
    "Area $= 12.5 \\times 4.6 = 57.5\\text{ cm}^2$."
  ],
  [
    "Chapter 5: Decimals",
    "Multiplication of decimals by whole numbers",
    "Ch.5 Exercise 2 Q1",
    "$50.101 \\times 5 =$",
    "$250.505$",
    "Multiply $50.101$ by $5$ and place the decimal point according to the total decimal places: $250.505$."
  ],
  [
    "Chapter 5: Decimals",
    "Multiplication of decimals by whole numbers",
    "Ch.5 Exercise 2 Q2",
    "$1010.014 \\times 7 =$",
    "$7070.098$",
    "Multiply $1010.014$ by $7$ and place the decimal point according to the total decimal places: $7070.098$."
  ],
  [
    "Chapter 5: Decimals",
    "Multiplication of decimals by whole numbers",
    "Ch.5 Exercise 2 Q3",
    "$560.222 \\times 16 =$",
    "$8963.552$",
    "Multiply $560.222$ by $16$ and place the decimal point according to the total decimal places: $8963.552$."
  ],
  [
    "Chapter 5: Decimals",
    "Multiplication of decimals by whole numbers",
    "Ch.5 Exercise 2 Q4",
    "$90.32 \\times 222 =$",
    "$20051.04$",
    "Multiply $90.32$ by $222$ and place the decimal point according to the total decimal places: $20051.04$."
  ],
  [
    "Chapter 5: Decimals",
    "Multiplication of decimals by whole numbers",
    "Ch.5 Exercise 2 Q5",
    "$78.545 \\times 6 =$",
    "$471.27$",
    "Multiply $78.545$ by $6$ and place the decimal point according to the total decimal places: $471.27$."
  ],
  [
    "Chapter 5: Decimals",
    "Multiplication of decimals by whole numbers",
    "Ch.5 Exercise 2 Q6",
    "$1000.001 \\times 9 =$",
    "$9000.009$",
    "Multiply $1000.001$ by $9$ and place the decimal point according to the total decimal places: $9000.009$."
  ],
  [
    "Chapter 5: Decimals",
    "Multiplication of decimals by whole numbers",
    "Ch.5 Exercise 2 Q7",
    "$20.075 \\times 20 =$",
    "$401.5$",
    "Multiply $20.075$ by $20$ and place the decimal point according to the total decimal places: $401.5$."
  ],
  [
    "Chapter 5: Decimals",
    "Multiplication of decimals by whole numbers",
    "Ch.5 Exercise 2 Q8",
    "$250.404 \\times 15 =$",
    "$3756.06$",
    "Multiply $250.404$ by $15$ and place the decimal point according to the total decimal places: $3756.06$."
  ],
  [
    "Chapter 5: Decimals",
    "Multiplication of decimals by whole numbers",
    "Ch.5 Exercise 2 Q9",
    "$415.999 \\times 24 =$",
    "$9983.976$",
    "Multiply $415.999$ by $24$ and place the decimal point according to the total decimal places: $9983.976$."
  ],
  [
    "Chapter 5: Decimals",
    "Multiplication of decimals by whole numbers",
    "Ch.5 Exercise 2 Q10",
    "$300.059 \\times 37 =$",
    "$11102.183$",
    "Multiply $300.059$ by $37$ and place the decimal point according to the total decimal places: $11102.183$."
  ],
  [
    "Chapter 5: Decimals",
    "Multiplication of decimals by whole numbers",
    "Ch.5 Exercise 2 Q11",
    "$100.670 \\times 5 =$",
    "$503.35$",
    "Multiply $100.670$ by $5$ and place the decimal point according to the total decimal places: $503.35$."
  ],
  [
    "Chapter 5: Decimals",
    "Multiplication of decimals by whole numbers",
    "Ch.5 Exercise 2 Q12",
    "$33.724 \\times 9 =$",
    "$303.516$",
    "Multiply $33.724$ by $9$ and place the decimal point according to the total decimal places: $303.516$."
  ],
  [
    "Chapter 5: Decimals",
    "Multiplication of decimals by whole numbers",
    "Ch.5 Exercise 2 Q13",
    "$421.162 \\times 2 =$",
    "$842.324$",
    "Multiply $421.162$ by $2$ and place the decimal point according to the total decimal places: $842.324$."
  ],
  [
    "Chapter 5: Decimals",
    "Multiplication of decimals by whole numbers",
    "Ch.5 Exercise 2 Q14",
    "$72.435 \\times 7 =$",
    "$507.045$",
    "Multiply $72.435$ by $7$ and place the decimal point according to the total decimal places: $507.045$."
  ],
  [
    "Chapter 5: Decimals",
    "Multiplication of decimals by whole numbers",
    "Ch.5 Exercise 2 Q15",
    "$2000.227 \\times 4 =$",
    "$8000.908$",
    "Multiply $2000.227$ by $4$ and place the decimal point according to the total decimal places: $8000.908$."
  ],
  [
    "Chapter 5: Decimals",
    "Multiplication of decimals by whole numbers",
    "Ch.5 Exercise 2 Q16",
    "$360.116 \\times 7 =$",
    "$2520.812$",
    "Multiply $360.116$ by $7$ and place the decimal point according to the total decimal places: $2520.812$."
  ],
  [
    "Chapter 5: Decimals",
    "Multiplication of decimals by whole numbers",
    "Ch.5 Exercise 2 Q17",
    "The speed of an airplane is 732.73 kilometres per hour. How many kilometres will the plane travel in seven hours?",
    "$5,129.11\\text{ km}$",
    "Distance $= 732.73 \\times 7 = 5,129.11\\text{ km}$."
  ],
  [
    "Chapter 5: Decimals",
    "Multiplication of decimals by whole numbers",
    "Ch.5 Exercise 2 Q18",
    "Bernad's cow produces 18.5 litres of milk per day. If he has 22 such cows, how many litres of milk will he get in one week?",
    "$2,849\\text{ litres}$",
    "Daily milk $= 18.5 \\times 22 = 407\\text{ litres}$. In $7$ days: $407 \\times 7 = 2,849\\text{ litres}$."
  ],
  [
    "Chapter 5: Decimals",
    "Multiplication of decimals by whole numbers",
    "Ch.5 Exercise 2 Q19",
    "A train wagon carries 16.8 tonnes. If the train has 13 such wagons, how many tonnes will the train carry?",
    "$218.4\\text{ tonnes}$",
    "Total mass $= 16.8 \\times 13 = 218.4\\text{ tonnes}$."
  ],
  [
    "Chapter 5: Decimals",
    "Multiplication of decimals by whole numbers",
    "Ch.5 Exercise 2 Q20",
    "Subira and Bahati bought a bicycle for 85,000 shillings. If Subira contributed 0.75 of the buying price, how much did Bahati contribute?",
    "$21,250\\text{ shillings}$",
    "Bahati contributed $1 - 0.75 = 0.25$ of $85,000$: $0.25 \\times 85,000 = 21,250\\text{ shillings}$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of decimals by whole numbers",
    "Ch.5 Exercise 3 Q1",
    "The total scores of 25 pupils in a Mathematics examination is 1412.5. Find their average score.",
    "$56.5$",
    "Average $= 1,412.5 \\div 25 = 56.5$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of decimals by whole numbers",
    "Ch.5 Exercise 3 Q2",
    "Standard Six class has 50 pupils. A teacher gave the pupils a rope that measures 8.5 metres. If the pupils shared the rope equally, how long in centimetres did each pupil get?",
    "$17\\text{ cm}$",
    "Convert $8.5\\text{ m} = 850\\text{ cm}$. Divide by $50$: $850 \\div 50 = 17\\text{ cm}$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of decimals by whole numbers",
    "Ch.5 Exercise 3 Q3",
    "Asha has 25.5 shillings which is to be shared equally among 5 friends. How much will each friend get?",
    "$5.1\\text{ shillings}$",
    "$25.5 \\div 5 = 5.1\\text{ shillings}$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of decimals by whole numbers",
    "Ch.5 Exercise 3 Q4",
    "$6.30 \\div 9 =$",
    "$0.7$",
    "Divide $6.30$ by $9$ (converting the divisor to a whole number when needed) to obtain $0.7$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of decimals by whole numbers",
    "Ch.5 Exercise 3 Q5",
    "$94.8 \\div 12 =$",
    "$7.9$",
    "Divide $94.8$ by $12$ (converting the divisor to a whole number when needed) to obtain $7.9$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of decimals by whole numbers",
    "Ch.5 Exercise 3 Q6",
    "$625.9 \\div 50 =$",
    "$12.518$",
    "Divide $625.9$ by $50$ (converting the divisor to a whole number when needed) to obtain $12.518$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of decimals by whole numbers",
    "Ch.5 Exercise 3 Q7",
    "$800.08 \\div 20 =$",
    "$40.004$",
    "Divide $800.08$ by $20$ (converting the divisor to a whole number when needed) to obtain $40.004$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of decimals by whole numbers",
    "Ch.5 Exercise 3 Q8",
    "$12.36 \\div 6 =$",
    "$2.06$",
    "Divide $12.36$ by $6$ (converting the divisor to a whole number when needed) to obtain $2.06$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of decimals by whole numbers",
    "Ch.5 Exercise 3 Q9",
    "$78.8 \\div 8 =$",
    "$9.85$",
    "Divide $78.8$ by $8$ (converting the divisor to a whole number when needed) to obtain $9.85$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of decimals by whole numbers",
    "Ch.5 Exercise 3 Q10",
    "$436.5 \\div 9 =$",
    "$48.5$",
    "Divide $436.5$ by $9$ (converting the divisor to a whole number when needed) to obtain $48.5$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of whole numbers by decimals",
    "Ch.5 Exercise 4 Q1",
    "$5 \\div 0.2 =$",
    "$25$",
    "Divide $5$ by $0.2$ (converting the divisor to a whole number when needed) to obtain $25$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of whole numbers by decimals",
    "Ch.5 Exercise 4 Q2",
    "$31 \\div 15.5 =$",
    "$2$",
    "Divide $31$ by $15.5$ (converting the divisor to a whole number when needed) to obtain $2$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of whole numbers by decimals",
    "Ch.5 Exercise 4 Q3",
    "$12 \\div 0.24 =$",
    "$50$",
    "Divide $12$ by $0.24$ (converting the divisor to a whole number when needed) to obtain $50$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of whole numbers by decimals",
    "Ch.5 Exercise 4 Q4",
    "$9 \\div 0.003 =$",
    "$3000$",
    "Divide $9$ by $0.003$ (converting the divisor to a whole number when needed) to obtain $3000$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of whole numbers by decimals",
    "Ch.5 Exercise 4 Q5",
    "$40 \\div 8.00 =$",
    "$5$",
    "Divide $40$ by $8.00$ (converting the divisor to a whole number when needed) to obtain $5$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of whole numbers by decimals",
    "Ch.5 Exercise 4 Q6",
    "$364 \\div 0.2 =$",
    "$1820$",
    "Divide $364$ by $0.2$ (converting the divisor to a whole number when needed) to obtain $1820$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of whole numbers by decimals",
    "Ch.5 Exercise 4 Q7",
    "$456 \\div 0.6 =$",
    "$760$",
    "Divide $456$ by $0.6$ (converting the divisor to a whole number when needed) to obtain $760$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of whole numbers by decimals",
    "Ch.5 Exercise 4 Q8",
    "$789 \\div 0.05 =$",
    "$15780$",
    "Divide $789$ by $0.05$ (converting the divisor to a whole number when needed) to obtain $15780$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of whole numbers by decimals",
    "Ch.5 Exercise 4 Q9",
    "$1250 \\div 0.4 =$",
    "$3125$",
    "Divide $1250$ by $0.4$ (converting the divisor to a whole number when needed) to obtain $3125$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of whole numbers by decimals",
    "Ch.5 Exercise 4 Q10",
    "$450 \\div 1.25 =$",
    "$360$",
    "Divide $450$ by $1.25$ (converting the divisor to a whole number when needed) to obtain $360$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of whole numbers by decimals",
    "Ch.5 Exercise 4 Q11",
    "$5 \\div 0.125 =$",
    "$40$",
    "Divide $5$ by $0.125$ (converting the divisor to a whole number when needed) to obtain $40$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of whole numbers by decimals",
    "Ch.5 Exercise 4 Q12",
    "$77 \\div 0.022 =$",
    "$3500$",
    "Divide $77$ by $0.022$ (converting the divisor to a whole number when needed) to obtain $3500$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of whole numbers by decimals",
    "Ch.5 Exercise 4 Q13",
    "$969 \\div 0.323 =$",
    "$3000$",
    "Divide $969$ by $0.323$ (converting the divisor to a whole number when needed) to obtain $3000$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of whole numbers by decimals",
    "Ch.5 Exercise 4 Q14",
    "$17 \\div 2.125 =$",
    "$8$",
    "Divide $17$ by $2.125$ (converting the divisor to a whole number when needed) to obtain $8$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of whole numbers by decimals",
    "Ch.5 Exercise 4 Q15",
    "$616 \\div 0.014 =$",
    "$44000$",
    "Divide $616$ by $0.014$ (converting the divisor to a whole number when needed) to obtain $44000$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of whole numbers by decimals",
    "Ch.5 Exercise 4 Q16",
    "$848 \\div 0.212 =$",
    "$4000$",
    "Divide $848$ by $0.212$ (converting the divisor to a whole number when needed) to obtain $4000$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of whole numbers by decimals",
    "Ch.5 Exercise 4 Q17",
    "$3850 \\div 0.154 =$",
    "$25000$",
    "Divide $3850$ by $0.154$ (converting the divisor to a whole number when needed) to obtain $25000$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of whole numbers by decimals",
    "Ch.5 Exercise 4 Q18",
    "$121 \\div 0.011 =$",
    "$11000$",
    "Divide $121$ by $0.011$ (converting the divisor to a whole number when needed) to obtain $11000$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of whole numbers by decimals",
    "Ch.5 Exercise 4 Q19",
    "$441 \\div 0.021 =$",
    "$21000$",
    "Divide $441$ by $0.021$ (converting the divisor to a whole number when needed) to obtain $21000$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of whole numbers by decimals",
    "Ch.5 Exercise 4 Q20",
    "$200 \\div 3.125 =$",
    "$64$",
    "Divide $200$ by $3.125$ (converting the divisor to a whole number when needed) to obtain $64$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of whole numbers by decimals",
    "Ch.5 Exercise 4 Q21",
    "$175 \\div 0.32 =$",
    "$546.875$",
    "Divide $175$ by $0.32$ (converting the divisor to a whole number when needed) to obtain $546.875$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of decimals by decimals",
    "Ch.5 Exercise 5 Q1",
    "$7.15 \\div 0.013 =$",
    "$550$",
    "Divide $7.15$ by $0.013$ (converting the divisor to a whole number when needed) to obtain $550$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of decimals by decimals",
    "Ch.5 Exercise 5 Q2",
    "$3.8 \\div 0.076 =$",
    "$50$",
    "Divide $3.8$ by $0.076$ (converting the divisor to a whole number when needed) to obtain $50$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of decimals by decimals",
    "Ch.5 Exercise 5 Q3",
    "$4.08 \\div 0.2 =$",
    "$20.4$",
    "Divide $4.08$ by $0.2$ (converting the divisor to a whole number when needed) to obtain $20.4$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of decimals by decimals",
    "Ch.5 Exercise 5 Q4",
    "$0.213 \\div 0.012 =$",
    "$17.75$",
    "Divide $0.213$ by $0.012$ (converting the divisor to a whole number when needed) to obtain $17.75$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of decimals by decimals",
    "Ch.5 Exercise 5 Q5",
    "$0.919 \\div 0.0919 =$",
    "$10$",
    "Divide $0.919$ by $0.0919$ (converting the divisor to a whole number when needed) to obtain $10$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of decimals by decimals",
    "Ch.5 Exercise 5 Q6",
    "$2.147 \\div 0.1 =$",
    "$21.47$",
    "Divide $2.147$ by $0.1$ (converting the divisor to a whole number when needed) to obtain $21.47$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of decimals by decimals",
    "Ch.5 Exercise 5 Q7",
    "$6.5 \\div 0.05 =$",
    "$130$",
    "Divide $6.5$ by $0.05$ (converting the divisor to a whole number when needed) to obtain $130$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of decimals by decimals",
    "Ch.5 Exercise 5 Q8",
    "$1.55 \\div 0.310 =$",
    "$5$",
    "Divide $1.55$ by $0.310$ (converting the divisor to a whole number when needed) to obtain $5$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of decimals by decimals",
    "Ch.5 Exercise 5 Q9",
    "$12.5 \\div 0.25 =$",
    "$50$",
    "Divide $12.5$ by $0.25$ (converting the divisor to a whole number when needed) to obtain $50$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of decimals by decimals",
    "Ch.5 Exercise 5 Q10",
    "$19.12 \\div 0.2 =$",
    "$95.6$",
    "Divide $19.12$ by $0.2$ (converting the divisor to a whole number when needed) to obtain $95.6$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of decimals by decimals",
    "Ch.5 Exercise 5 Q11",
    "$6.25 \\div 0.025 =$",
    "$250$",
    "Divide $6.25$ by $0.025$ (converting the divisor to a whole number when needed) to obtain $250$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of decimals by decimals",
    "Ch.5 Exercise 5 Q12",
    "$1.7 \\div 0.136 =$",
    "$12.5$",
    "Divide $1.7$ by $0.136$ (converting the divisor to a whole number when needed) to obtain $12.5$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of decimals by decimals",
    "Ch.5 Exercise 5 Q13",
    "$0.25 \\div 0.125 =$",
    "$2$",
    "Divide $0.25$ by $0.125$ (converting the divisor to a whole number when needed) to obtain $2$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of decimals by decimals",
    "Ch.5 Exercise 5 Q14",
    "$0.375 \\div 0.015 =$",
    "$25$",
    "Divide $0.375$ by $0.015$ (converting the divisor to a whole number when needed) to obtain $25$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of decimals by decimals",
    "Ch.5 Exercise 5 Q15",
    "$14.4 \\div 0.12 =$",
    "$120$",
    "Divide $14.4$ by $0.12$ (converting the divisor to a whole number when needed) to obtain $120$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of decimals by decimals",
    "Ch.5 Exercise 5 Q16",
    "$2.248 \\div 11.24 =$",
    "$0.2$",
    "Divide $2.248$ by $11.24$ (converting the divisor to a whole number when needed) to obtain $0.2$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of decimals by decimals",
    "Ch.5 Exercise 5 Q17",
    "$5.6 \\div 0.007 =$",
    "$800$",
    "Divide $5.6$ by $0.007$ (converting the divisor to a whole number when needed) to obtain $800$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of decimals by decimals",
    "Ch.5 Exercise 5 Q18",
    "$15.625 \\div 0.125 =$",
    "$125$",
    "Divide $15.625$ by $0.125$ (converting the divisor to a whole number when needed) to obtain $125$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of decimals by decimals",
    "Ch.5 Exercise 5 Q19",
    "$11.5 \\div 0.092 =$",
    "$125$",
    "Divide $11.5$ by $0.092$ (converting the divisor to a whole number when needed) to obtain $125$."
  ],
  [
    "Chapter 5: Decimals",
    "Division of decimals by decimals",
    "Ch.5 Exercise 5 Q20",
    "$99.99 \\div 0.303 =$",
    "$330$",
    "Divide $99.99$ by $0.303$ (converting the divisor to a whole number when needed) to obtain $330$."
  ],
  [
    "Chapter 5: Decimals",
    "Converting decimals to fractions",
    "Ch.5 Exercise 6 Q1",
    "Convert the following decimals into fractions: $0.45$",
    "$\\frac{9}{20}$",
    "Write $0.45$ as a fraction over a power of $10$ and divide numerator and denominator by their GCF to get $\\frac{9}{20}$."
  ],
  [
    "Chapter 5: Decimals",
    "Converting decimals to fractions",
    "Ch.5 Exercise 6 Q2",
    "Convert the following decimals into fractions: $0.154$",
    "$\\frac{77}{500}$",
    "Write $0.154$ as a fraction over a power of $10$ and divide numerator and denominator by their GCF to get $\\frac{77}{500}$."
  ],
  [
    "Chapter 5: Decimals",
    "Converting decimals to fractions",
    "Ch.5 Exercise 6 Q3",
    "Convert the following decimals into fractions: $0.05$",
    "$\\frac{1}{20}$",
    "Write $0.05$ as a fraction over a power of $10$ and divide numerator and denominator by their GCF to get $\\frac{1}{20}$."
  ],
  [
    "Chapter 5: Decimals",
    "Converting decimals to fractions",
    "Ch.5 Exercise 6 Q4",
    "Convert the following decimals into fractions: $0.015$",
    "$\\frac{3}{200}$",
    "Write $0.015$ as a fraction over a power of $10$ and divide numerator and denominator by their GCF to get $\\frac{3}{200}$."
  ],
  [
    "Chapter 5: Decimals",
    "Converting decimals to fractions",
    "Ch.5 Exercise 6 Q5",
    "Convert the following decimals into fractions: $9.564$",
    "$9\\frac{141}{250}$",
    "Write $9.564$ as a fraction over a power of $10$ and divide numerator and denominator by their GCF to get $9\\frac{141}{250}$."
  ],
  [
    "Chapter 5: Decimals",
    "Converting decimals to fractions",
    "Ch.5 Exercise 6 Q6",
    "Convert the following decimals into fractions: $16.25$",
    "$16\\frac{1}{4}$",
    "Write $16.25$ as a fraction over a power of $10$ and divide numerator and denominator by their GCF to get $16\\frac{1}{4}$."
  ],
  [
    "Chapter 5: Decimals",
    "Converting decimals to fractions",
    "Ch.5 Exercise 6 Q7",
    "Convert the following decimals into fractions: $50.75$",
    "$50\\frac{3}{4}$",
    "Write $50.75$ as a fraction over a power of $10$ and divide numerator and denominator by their GCF to get $50\\frac{3}{4}$."
  ],
  [
    "Chapter 5: Decimals",
    "Converting decimals to fractions",
    "Ch.5 Exercise 6 Q8",
    "Convert the following decimals into fractions: $25.125$",
    "$25\\frac{1}{8}$",
    "Write $25.125$ as a fraction over a power of $10$ and divide numerator and denominator by their GCF to get $25\\frac{1}{8}$."
  ],
  [
    "Chapter 5: Decimals",
    "Converting decimals to fractions",
    "Ch.5 Exercise 6 Q9",
    "Convert the following decimals into fractions: $55.32$",
    "$55\\frac{8}{25}$",
    "Write $55.32$ as a fraction over a power of $10$ and divide numerator and denominator by their GCF to get $55\\frac{8}{25}$."
  ],
  [
    "Chapter 5: Decimals",
    "Converting decimals to fractions",
    "Ch.5 Exercise 6 Q10",
    "Convert the following decimals into fractions: $96.24$",
    "$96\\frac{6}{25}$",
    "Write $96.24$ as a fraction over a power of $10$ and divide numerator and denominator by their GCF to get $96\\frac{6}{25}$."
  ],
  [
    "Chapter 5: Decimals",
    "Converting decimals to fractions",
    "Ch.5 Exercise 6 Q11",
    "Convert the following decimals into fractions: $0.375$",
    "$\\frac{3}{8}$",
    "Write $0.375$ as a fraction over a power of $10$ and divide numerator and denominator by their GCF to get $\\frac{3}{8}$."
  ],
  [
    "Chapter 5: Decimals",
    "Converting decimals to fractions",
    "Ch.5 Exercise 6 Q12",
    "Convert the following decimals into fractions: $0.175$",
    "$\\frac{7}{40}$",
    "Write $0.175$ as a fraction over a power of $10$ and divide numerator and denominator by their GCF to get $\\frac{7}{40}$."
  ],
  [
    "Chapter 5: Decimals",
    "Converting decimals to fractions",
    "Ch.5 Exercise 6 Q13",
    "Convert the following decimals into fractions: $40.375$",
    "$40\\frac{3}{8}$",
    "Write $40.375$ as a fraction over a power of $10$ and divide numerator and denominator by their GCF to get $40\\frac{3}{8}$."
  ],
  [
    "Chapter 5: Decimals",
    "Converting decimals to fractions",
    "Ch.5 Exercise 6 Q14",
    "Convert the following decimals into fractions: $220.08$",
    "$220\\frac{2}{25}$",
    "Write $220.08$ as a fraction over a power of $10$ and divide numerator and denominator by their GCF to get $220\\frac{2}{25}$."
  ],
  [
    "Chapter 5: Decimals",
    "Converting decimals to fractions",
    "Ch.5 Exercise 6 Q15",
    "Convert the following decimals into fractions: $1000.625$",
    "$1000\\frac{5}{8}$",
    "Write $1000.625$ as a fraction over a power of $10$ and divide numerator and denominator by their GCF to get $1000\\frac{5}{8}$."
  ],
  [
    "Chapter 5: Decimals",
    "Converting fractions to decimals",
    "Ch.5 Exercise 7 Q1",
    "Convert the following fractions into decimals: $\\frac{3}{8}$",
    "$0.375$",
    "Convert the fraction part of $\\frac{3}{8}$ by dividing numerator by denominator to obtain $0.375$."
  ],
  [
    "Chapter 5: Decimals",
    "Converting fractions to decimals",
    "Ch.5 Exercise 7 Q2",
    "Convert the following fractions into decimals: $\\frac{3}{4}$",
    "$0.75$",
    "Convert the fraction part of $\\frac{3}{4}$ by dividing numerator by denominator to obtain $0.75$."
  ],
  [
    "Chapter 5: Decimals",
    "Converting fractions to decimals",
    "Ch.5 Exercise 7 Q3",
    "Convert the following fractions into decimals: $7\\frac{1}{8}$",
    "$7.125$",
    "Convert the fraction part of $7\\frac{1}{8}$ by dividing numerator by denominator to obtain $7.125$."
  ],
  [
    "Chapter 5: Decimals",
    "Converting fractions to decimals",
    "Ch.5 Exercise 7 Q4",
    "Convert the following fractions into decimals: $\\frac{51}{100}$",
    "$0.51$",
    "Convert the fraction part of $\\frac{51}{100}$ by dividing numerator by denominator to obtain $0.51$."
  ],
  [
    "Chapter 5: Decimals",
    "Converting fractions to decimals",
    "Ch.5 Exercise 7 Q5",
    "Convert the following fractions into decimals: $\\frac{39}{40}$",
    "$0.975$",
    "Convert the fraction part of $\\frac{39}{40}$ by dividing numerator by denominator to obtain $0.975$."
  ],
  [
    "Chapter 5: Decimals",
    "Converting fractions to decimals",
    "Ch.5 Exercise 7 Q6",
    "Convert the following fractions into decimals: $\\frac{13}{50}$",
    "$0.26$",
    "Convert the fraction part of $\\frac{13}{50}$ by dividing numerator by denominator to obtain $0.26$."
  ],
  [
    "Chapter 5: Decimals",
    "Converting fractions to decimals",
    "Ch.5 Exercise 7 Q7",
    "Convert the following fractions into decimals: $105\\frac{3}{4}$",
    "$105.75$",
    "Convert the fraction part of $105\\frac{3}{4}$ by dividing numerator by denominator to obtain $105.75$."
  ],
  [
    "Chapter 5: Decimals",
    "Converting fractions to decimals",
    "Ch.5 Exercise 7 Q8",
    "Convert the following fractions into decimals: $345\\frac{1}{8}$",
    "$345.125$",
    "Convert the fraction part of $345\\frac{1}{8}$ by dividing numerator by denominator to obtain $345.125$."
  ],
  [
    "Chapter 5: Decimals",
    "Converting fractions to decimals",
    "Ch.5 Exercise 7 Q9",
    "Convert the following fractions into decimals: $1567\\frac{29}{50}$",
    "$1567.58$",
    "Convert the fraction part of $1567\\frac{29}{50}$ by dividing numerator by denominator to obtain $1567.58$."
  ],
  [
    "Chapter 5: Decimals",
    "Converting fractions to decimals",
    "Ch.5 Exercise 7 Q10",
    "Convert the following fractions into decimals: $23954\\frac{7}{250}$",
    "$23954.028$",
    "Convert the fraction part of $23954\\frac{7}{250}$ by dividing numerator by denominator to obtain $23954.028$."
  ],
  [
    "Chapter 5: Decimals",
    "Converting fractions to decimals",
    "Ch.5 Exercise 7 Q11",
    "Convert the following fractions into decimals: $36\\frac{277}{500}$",
    "$36.554$",
    "Convert the fraction part of $36\\frac{277}{500}$ by dividing numerator by denominator to obtain $36.554$."
  ],
  [
    "Chapter 5: Decimals",
    "Converting percentages to fractions",
    "Ch.5 Exercise 8 Q1",
    "Change the following percentages into fractions:\n(a) 14% (b) 40% (c) 120% (d) 90%",
    "(a) $\\frac{7}{50}$, (b) $\\frac{2}{5}$, (c) $1\\frac{1}{5}$ (or $\\frac{6}{5}$), (d) $\\frac{9}{10}$",
    "Divide each percentage by $100$ and simplify to lowest terms."
  ],
  [
    "Chapter 5: Decimals",
    "Converting percentages to fractions",
    "Ch.5 Exercise 8 Q2",
    "In a certain class, 75% of the pupils attended. What is the fraction of the pupils who attended the class?",
    "$\\frac{3}{4}$",
    "$75\\% = \\frac{75}{100} = \\frac{3}{4}$."
  ],
  [
    "Chapter 5: Decimals",
    "Converting percentages to fractions",
    "Ch.5 Exercise 8 Q3",
    "Linda has fulfilled 40% of her goals. Express the fullfilled goals as a fraction.",
    "$\\frac{2}{5}$",
    "$40\\% = \\frac{40}{100} = \\frac{2}{5}$."
  ],
  [
    "Chapter 5: Decimals",
    "Converting percentages to decimals",
    "Ch.5 Exercise 9 Q1",
    "Change the following percentages into decimals:\n(a) 35% (b) 70% (c) 7% (d) 57% (e) 170%",
    "(a) $0.35$, (b) $0.7$, (c) $0.07$, (d) $0.57$, (e) $1.7$",
    "Divide each percentage by $100$ (move the decimal point $2$ places left)."
  ],
  [
    "Chapter 5: Decimals",
    "Converting percentages to decimals",
    "Ch.5 Exercise 9 Q2",
    "Maria scored 75% in the Mathematics test. Write her score in the decimal.",
    "$0.75$",
    "$75\\% = \\frac{75}{100} = 0.75$."
  ],
  [
    "Chapter 5: Decimals",
    "Converting percentages to decimals",
    "Ch.5 Exercise 9 Q3",
    "A bottle of water is filled to 60% of its volume. Express the amount as a decimal.",
    "$0.6$",
    "$60\\% = \\frac{60}{100} = 0.6$."
  ],
  [
    "Chapter 5: Decimals",
    "Converting percentages to decimals",
    "Ch.5 Exercise 9 Q4",
    "A shop is offering a 25% discount on the selling price of shoes. What is this discount as a decimal?",
    "$0.25$",
    "$25\\% = \\frac{25}{100} = 0.25$."
  ],
  [
    "Chapter 5: Decimals",
    "Converting percentages to decimals",
    "Ch.5 Exercise 9 Q5",
    "Amani attended school for 90 percent of the first term. Write the percentage in decimal form.",
    "$0.9$",
    "$90\\% = \\frac{90}{100} = 0.9$."
  ],
  [
    "Chapter 5: Decimals",
    "Converting percentages to decimals",
    "Ch.5 Exercise 9 Q6",
    "John saved 40% of his pocket money, write the percentage as a decimal to show how much he saved.",
    "$0.4$",
    "$40\\% = \\frac{40}{100} = 0.4$."
  ],
  [
    "Chapter 5: Decimals",
    "Decimals and percentages revision",
    "Ch.5 Revision exercise Q1",
    "Calculate the following:\n(a) $0.26 \\times 12 =$ (b) $157.23 \\times 25 =$ (c) $729.126 \\times 33 =$\n(d) $0.115 \\times 1026 =$ (e) $8 \\div 0.5 =$ (f) $147.6 \\div 4 =$\n(g) $8345.91 \\div 153.7 =$ (h) $123.99 \\div 0.03 =$",
    "(a) $3.12$, (b) $3,930.75$, (c) $24,061.158$, (d) $117.99$, (e) $16$, (f) $36.9$, (g) $54.3$, (h) $4,133$",
    "Compute each decimal multiplication or division carefully by aligning place values."
  ],
  [
    "Chapter 5: Decimals",
    "Decimals and percentages revision",
    "Ch.5 Revision exercise Q2",
    "Convert the following decimals into fractions:\n(a) $0.125$ (b) $15.01$ (c) $560.225$ (d) $17.675$",
    "(a) $\\frac{1}{8}$, (b) $15\\frac{1}{100}$, (c) $560\\frac{9}{40}$, (d) $17\\frac{27}{40}$",
    "Write each decimal over a power of $10$ and reduce to simplest fraction form."
  ],
  [
    "Chapter 5: Decimals",
    "Decimals and percentages revision",
    "Ch.5 Revision exercise Q3",
    "Convert the following fractions into decimals:\n(a) $\\frac{35}{56}$ (b) $460\\frac{49}{50}$ (c) $215\\frac{39}{40}$ (d) $\\frac{132}{165}$",
    "(a) $0.625$, (b) $460.98$, (c) $215.975$, (d) $0.8$",
    "Divide numerator by denominator for each fractional part."
  ],
  [
    "Chapter 5: Decimals",
    "Decimals and percentages revision",
    "Ch.5 Revision exercise Q4",
    "Three businessmen bought sugar as follows; 9.5 tonnes, 14.75 tonnes and 23.015 tonnes. How many kilograms of sugar did the businessmen buy in total?",
    "$47,265\\text{ kg}$",
    "Total tonnes $= 9.5 + 14.75 + 23.015 = 47.265\\text{ tonnes} = 47,265\\text{ kg}$."
  ],
  [
    "Chapter 5: Decimals",
    "Decimals and percentages revision",
    "Ch.5 Revision exercise Q5",
    "A representative of farmers distributed agricultural inputs to 42 farmers. Each farmer received one bag of inputs weighing 12.5 kilograms. How many kilograms did the representative distribute to the farmers?",
    "$525\\text{ kg}$",
    "$42 \\times 12.5 = 525\\text{ kg}$."
  ],
  [
    "Chapter 5: Decimals",
    "Decimals and percentages revision",
    "Ch.5 Revision exercise Q6",
    "The lengths of two pieces of sugarcane are 84.785 centimetres and 54.7 centimetres, respectively. What is the ratio of the first sugarcane to the second?",
    "$1.55$ (or $31 : 20$)",
    "Divide $84.785 \\div 54.7 = 1.55 = \\frac{31}{20}$."
  ],
  [
    "Chapter 5: Decimals",
    "Decimals and percentages revision",
    "Ch.5 Revision exercise Q7",
    "The area of a rectangle is 1502.55 square centimetres. If the width of the rectangle is 26.5 centimetres, find its length.",
    "$56.7\\text{ cm}$",
    "Length $= \\text{Area} \\div \\text{Width} = 1,502.55 \\div 26.5 = 56.7\\text{ cm}$."
  ],
  [
    "Chapter 5: Decimals",
    "Decimals and percentages revision",
    "Ch.5 Revision exercise Q8",
    "A crate of soda contains 12 bottles with a mass of 1.5 kilograms each. What is the total mass of the bottles?",
    "$18\\text{ kg}$",
    "Total mass $= 12 \\times 1.5 = 18\\text{ kg}$."
  ],
  [
    "Chapter 6: Algebra",
    "Variables and coefficients",
    "Ch.6 Exercise 1 Q1",
    "Write the variables in each of the following terms.\n(a) $7mn$ (b) $5p$ (c) $n$ (d) $10tp$ (e) $3yw$",
    "(a) $m, n$; (b) $p$; (c) $n$; (d) $t, p$; (e) $y, w$",
    "Variables are the letters representing unknown values in each algebraic term."
  ],
  [
    "Chapter 6: Algebra",
    "Variables and coefficients",
    "Ch.6 Exercise 1 Q2",
    "Write the coefficient in each of the following terms.\n(a) $3pq$ (b) $4ab$ (c) $pk$ (d) $m$ (e) $a$",
    "(a) $3$, (b) $4$, (c) $1$, (d) $1$, (e) $1$",
    "The numerical coefficient is the number multiplying the variables (an unwritten coefficient is $1$)."
  ],
  [
    "Chapter 6: Algebra",
    "Addition and subtraction of algebraic terms",
    "Ch.6 Exercise 2 Q1",
    "Simplify the following expressions: $3p + 4p + 5p$",
    "$12p$",
    "$3p + 4p + 5p = (3 + 4 + 5)p = 12p$."
  ],
  [
    "Chapter 6: Algebra",
    "Addition and subtraction of algebraic terms",
    "Ch.6 Exercise 2 Q2",
    "Simplify the following expressions: $2p + q + b + 3b + 2q$",
    "$2p + 3q + 4b$",
    "Collect like terms: $2p + (q + 2q) + (b + 3b) = 2p + 3q + 4b$."
  ],
  [
    "Chapter 6: Algebra",
    "Addition and subtraction of algebraic terms",
    "Ch.6 Exercise 2 Q3",
    "Simplify the following expressions: $6gh + 6gh + 6gh$",
    "$18gh$",
    "$(6 + 6 + 6)gh = 18gh$."
  ],
  [
    "Chapter 6: Algebra",
    "Addition and subtraction of algebraic terms",
    "Ch.6 Exercise 2 Q4",
    "Simplify the following expressions: $x + 4w + 2w + 2w + x + 3x$",
    "$5x + 8w$",
    "Collect like terms: $(x + x + 3x) + (4w + 2w + 2w) = 5x + 8w$."
  ],
  [
    "Chapter 6: Algebra",
    "Addition and subtraction of algebraic terms",
    "Ch.6 Exercise 2 Q5",
    "Simplify the following expressions: $6t - t - 2t$",
    "$3t$",
    "$(6 - 1 - 2)t = 3t$."
  ],
  [
    "Chapter 6: Algebra",
    "Addition and subtraction of algebraic terms",
    "Ch.6 Exercise 2 Q6",
    "Simplify the following expressions: $8xy + xy + 5xy$",
    "$14xy$",
    "$(8 + 1 + 5)xy = 14xy$."
  ],
  [
    "Chapter 6: Algebra",
    "Addition and subtraction of algebraic terms",
    "Ch.6 Exercise 2 Q7",
    "Simplify the following expressions: $7mk - 4mk - mk$",
    "$2mk$",
    "$(7 - 4 - 1)mk = 2mk$."
  ],
  [
    "Chapter 6: Algebra",
    "Addition and subtraction of algebraic terms",
    "Ch.6 Exercise 2 Q8",
    "Simplify the following expressions: $8ad - ad - 2ad$",
    "$5ad$",
    "$(8 - 1 - 2)ad = 5ad$."
  ],
  [
    "Chapter 6: Algebra",
    "Addition and subtraction of algebraic terms",
    "Ch.6 Exercise 2 Q9",
    "Simplify the following expressions: $15k - 4k + 3k - k$",
    "$13k$",
    "$(15 - 4 + 3 - 1)k = 13k$."
  ],
  [
    "Chapter 6: Algebra",
    "Addition and subtraction of algebraic terms",
    "Ch.6 Exercise 2 Q10",
    "Simplify the following expressions: $16xy - 14xy + 8$",
    "$2xy + 8$",
    "$(16 - 14)xy + 8 = 2xy + 8$."
  ],
  [
    "Chapter 6: Algebra",
    "Addition and subtraction of algebraic terms",
    "Ch.6 Exercise 2 Q11",
    "Simplify the following expressions: $10b + 2a - 5b$",
    "$5b + 2a$",
    "$(10 - 5)b + 2a = 5b + 2a$."
  ],
  [
    "Chapter 6: Algebra",
    "Addition and subtraction of algebraic terms",
    "Ch.6 Exercise 2 Q12",
    "Simplify the following expressions: $16pa + 4q - 6pa - 3q$",
    "$10pa + q$",
    "$(16 - 6)pa + (4 - 3)q = 10pa + q$."
  ],
  [
    "Chapter 6: Algebra",
    "Addition and subtraction of algebraic terms",
    "Ch.6 Exercise 2 Q13",
    "Simplify the following expressions: $16y - 10y + 2a + 11y$",
    "$17y + 2a$",
    "$(16 - 10 + 11)y + 2a = 17y + 2a$."
  ],
  [
    "Chapter 6: Algebra",
    "Addition and subtraction of algebraic terms",
    "Ch.6 Exercise 2 Q14",
    "Simplify the following expressions: $8wz + 8wy - wz - 2wy$",
    "$7wz + 6wy$",
    "$(8 - 1)wz + (8 - 2)wy = 7wz + 6wy$."
  ],
  [
    "Chapter 6: Algebra",
    "Addition and subtraction of algebraic terms",
    "Ch.6 Exercise 2 Q15",
    "Simplify the following expressions: $6e - 4f + 6f - e$",
    "$5e + 2f$",
    "$(6 - 1)e + (-4 + 6)f = 5e + 2f$."
  ],
  [
    "Chapter 6: Algebra",
    "Addition and subtraction of algebraic terms",
    "Ch.6 Exercise 2 Q16",
    "Simplify the following expressions: $4w + 6z - 2w - 2z$",
    "$2w + 4z$",
    "$(4 - 2)w + (6 - 2)z = 2w + 4z$."
  ],
  [
    "Chapter 6: Algebra",
    "Addition and subtraction of algebraic terms",
    "Ch.6 Exercise 2 Q17",
    "Simplify the following expressions: $4n + 2n + n$",
    "$7n$",
    "$(4 + 2 + 1)n = 7n$."
  ],
  [
    "Chapter 6: Algebra",
    "Addition and subtraction of algebraic terms",
    "Ch.6 Exercise 2 Q18",
    "Simplify the following expressions: $9m + 6n - m + n$",
    "$8m + 7n$",
    "$(9 - 1)m + (6 + 1)n = 8m + 7n$."
  ],
  [
    "Chapter 6: Algebra",
    "Addition and subtraction of algebraic terms",
    "Ch.6 Exercise 2 Q19",
    "Simplify the following expressions: $10a - 10b - 10a + 10b$",
    "$0$",
    "$(10a - 10a) + (-10b + 10b) = 0$."
  ],
  [
    "Chapter 6: Algebra",
    "Addition and subtraction of algebraic terms",
    "Ch.6 Exercise 2 Q20",
    "Simplify the following expressions: $xy + 3xy + 2xy - xy$",
    "$5xy$",
    "$(1 + 3 + 2 - 1)xy = 5xy$."
  ],
  [
    "Chapter 6: Algebra",
    "Multiplication of algebraic terms",
    "Ch.6 Exercise 3 Q1",
    "Simplify the following expressions: $b \\times b$",
    "$b^2$",
    "$b \\times b = b^2$."
  ],
  [
    "Chapter 6: Algebra",
    "Multiplication of algebraic terms",
    "Ch.6 Exercise 3 Q2",
    "Simplify the following expressions: $2n \\times 2n$",
    "$4n^2$",
    "$(2 \\times 2)(n \\times n) = 4n^2$."
  ],
  [
    "Chapter 6: Algebra",
    "Multiplication of algebraic terms",
    "Ch.6 Exercise 3 Q3",
    "Simplify the following expressions: $3p \\times p$",
    "$3p^2$",
    "$3 \\times (p \\times p) = 3p^2$."
  ],
  [
    "Chapter 6: Algebra",
    "Multiplication of algebraic terms",
    "Ch.6 Exercise 3 Q4",
    "Simplify the following expressions: $3y \\times 3y$",
    "$9y^2$",
    "$(3 \\times 3)(y \\times y) = 9y^2$."
  ],
  [
    "Chapter 6: Algebra",
    "Multiplication of algebraic terms",
    "Ch.6 Exercise 3 Q5",
    "Simplify the following expressions: $t \\times k \\times r$",
    "$tkr$",
    "Multiply variables together: $tkr$."
  ],
  [
    "Chapter 6: Algebra",
    "Multiplication of algebraic terms",
    "Ch.6 Exercise 3 Q6",
    "Simplify the following expressions: $4a \\times 3b \\times 2c$",
    "$24abc$",
    "$(4 \\times 3 \\times 2)abc = 24abc$."
  ],
  [
    "Chapter 6: Algebra",
    "Multiplication of algebraic terms",
    "Ch.6 Exercise 3 Q7",
    "Simplify the following expressions: $3a \\times 3b \\times a$",
    "$9a^2b$",
    "$(3 \\times 3)(a \\times a)b = 9a^2b$."
  ],
  [
    "Chapter 6: Algebra",
    "Multiplication of algebraic terms",
    "Ch.6 Exercise 3 Q8",
    "Simplify the following expressions: $m \\times m$",
    "$m^2$",
    "$m \\times m = m^2$."
  ],
  [
    "Chapter 6: Algebra",
    "Multiplication of algebraic terms",
    "Ch.6 Exercise 3 Q9",
    "Simplify the following expressions: $4k \\times 4t$",
    "$16kt$",
    "$(4 \\times 4)kt = 16kt$."
  ],
  [
    "Chapter 6: Algebra",
    "Multiplication of algebraic terms",
    "Ch.6 Exercise 3 Q10",
    "Simplify the following expressions: $3a \\times 2e \\times 4$",
    "$24ae$",
    "$(3 \\times 2 \\times 4)ae = 24ae$."
  ],
  [
    "Chapter 6: Algebra",
    "Multiplication of algebraic terms",
    "Ch.6 Exercise 3 Q11",
    "Simplify the following expressions: $2p \\times t \\times 3p$",
    "$6p^2t$",
    "$(2 \\times 3)(p \\times p)t = 6p^2t$."
  ],
  [
    "Chapter 6: Algebra",
    "Multiplication of algebraic terms",
    "Ch.6 Exercise 3 Q12",
    "Simplify the following expressions: $y \\times w \\times 2y \\times 3w$",
    "$6y^2w^2$",
    "$(2 \\times 3)(y \\times y)(w \\times w) = 6y^2w^2$."
  ],
  [
    "Chapter 6: Algebra",
    "Multiplication of algebraic terms",
    "Ch.6 Exercise 3 Q13",
    "Simplify the following expressions: $4a \\times b \\times a \\times b$",
    "$4a^2b^2$",
    "$4(a \\times a)(b \\times b) = 4a^2b^2$."
  ],
  [
    "Chapter 6: Algebra",
    "Multiplication of algebraic terms",
    "Ch.6 Exercise 3 Q14",
    "Simplify the following expressions: $10t \\times 10p$",
    "$100tp$",
    "$(10 \\times 10)tp = 100tp$."
  ],
  [
    "Chapter 6: Algebra",
    "Multiplication of algebraic terms",
    "Ch.6 Exercise 3 Q15",
    "Simplify the following expressions: $6p \\times q \\times 6p$",
    "$36p^2q$",
    "$(6 \\times 6)(p \\times p)q = 36p^2q$."
  ],
  [
    "Chapter 6: Algebra",
    "Multiplication of algebraic terms",
    "Ch.6 Exercise 3 Q16",
    "Simplify the following expressions: $3b \\times 3 \\times 4b$",
    "$36b^2$",
    "$(3 \\times 3 \\times 4)(b \\times b) = 36b^2$."
  ],
  [
    "Chapter 6: Algebra",
    "Multiplication of algebraic terms",
    "Ch.6 Exercise 3 Q17",
    "Simplify the following expressions: $3na \\times 4 \\times 2n$",
    "$24n^2a$",
    "$(3 \\times 4 \\times 2)(n \\times n)a = 24n^2a$."
  ],
  [
    "Chapter 6: Algebra",
    "Multiplication of algebraic terms",
    "Ch.6 Exercise 3 Q18",
    "Simplify the following expressions: $p \\times q \\times 5q \\times 5w$",
    "$25pq^2w$",
    "$(5 \\times 5)p(q \\times q)w = 25pq^2w$."
  ],
  [
    "Chapter 6: Algebra",
    "Multiplication of algebraic terms",
    "Ch.6 Exercise 3 Q19",
    "Simplify the following expressions: $3tp \\times 0$",
    "$0$",
    "Any expression multiplied by $0$ equals $0$."
  ],
  [
    "Chapter 6: Algebra",
    "Multiplication of algebraic terms",
    "Ch.6 Exercise 3 Q20",
    "Simplify the following expressions: $7vfk \\times kp$",
    "$7vfk^2p$",
    "$7vf(k \\times k)p = 7vfk^2p$."
  ],
  [
    "Chapter 6: Algebra",
    "Division of algebraic terms",
    "Ch.6 Exercise 4 Q1",
    "Simplify the following expressions: $6 \\div 2$",
    "$3$",
    "$6 \\div 2 = 3$."
  ],
  [
    "Chapter 6: Algebra",
    "Division of algebraic terms",
    "Ch.6 Exercise 4 Q2",
    "Simplify the following expressions: $3b \\div b$",
    "$3$",
    "$\\frac{3b}{b} = 3$."
  ],
  [
    "Chapter 6: Algebra",
    "Division of algebraic terms",
    "Ch.6 Exercise 4 Q3",
    "Simplify the following expressions: $4c \\div 4c$",
    "$1$",
    "$\\frac{4c}{4c} = 1$."
  ],
  [
    "Chapter 6: Algebra",
    "Division of algebraic terms",
    "Ch.6 Exercise 4 Q4",
    "Simplify the following expressions: $8b \\div 2b$",
    "$4$",
    "$\\frac{8b}{2b} = 4$."
  ],
  [
    "Chapter 6: Algebra",
    "Division of algebraic terms",
    "Ch.6 Exercise 4 Q5",
    "Simplify the following expressions: $6b \\div 3b$",
    "$2$",
    "$\\frac{6b}{3b} = 2$."
  ],
  [
    "Chapter 6: Algebra",
    "Division of algebraic terms",
    "Ch.6 Exercise 4 Q6",
    "Simplify the following expressions: $10y \\div y$",
    "$10$",
    "$\\frac{10y}{y} = 10$."
  ],
  [
    "Chapter 6: Algebra",
    "Division of algebraic terms",
    "Ch.6 Exercise 4 Q7",
    "Simplify the following expressions: $15a \\div 5a$",
    "$3$",
    "$\\frac{15a}{5a} = 3$."
  ],
  [
    "Chapter 6: Algebra",
    "Division of algebraic terms",
    "Ch.6 Exercise 4 Q8",
    "Simplify the following expressions: $5a^2 \\div a$",
    "$5a$",
    "$\\frac{5a^2}{a} = 5a$."
  ],
  [
    "Chapter 6: Algebra",
    "Division of algebraic terms",
    "Ch.6 Exercise 4 Q9",
    "Simplify the following expressions: $8k^2 \\div 8$",
    "$k^2$",
    "$\\frac{8k^2}{8} = k^2$."
  ],
  [
    "Chapter 6: Algebra",
    "Division of algebraic terms",
    "Ch.6 Exercise 4 Q10",
    "Simplify the following expressions: $10p^2 \\div 2p$",
    "$5p$",
    "$\\frac{10p^2}{2p} = 5p$."
  ],
  [
    "Chapter 6: Algebra",
    "Division of algebraic terms",
    "Ch.6 Exercise 4 Q11",
    "Simplify the following expressions: $t^2 \\div t$",
    "$t$",
    "$\\frac{t^2}{t} = t$."
  ],
  [
    "Chapter 6: Algebra",
    "Division of algebraic terms",
    "Ch.6 Exercise 4 Q12",
    "Simplify the following expressions: $4m^2 \\div 2m^2$",
    "$2$",
    "$\\frac{4m^2}{2m^2} = 2$."
  ],
  [
    "Chapter 6: Algebra",
    "Division of algebraic terms",
    "Ch.6 Exercise 4 Q13",
    "Simplify the following expressions: $6k^2p \\div 2p$",
    "$3k^2$",
    "$\\frac{6k^2p}{2p} = 3k^2$."
  ],
  [
    "Chapter 6: Algebra",
    "Division of algebraic terms",
    "Ch.6 Exercise 4 Q14",
    "Simplify the following expressions: $10n^2 \\div 10n$",
    "$n$",
    "$\\frac{10n^2}{10n} = n$."
  ],
  [
    "Chapter 6: Algebra",
    "Division of algebraic terms",
    "Ch.6 Exercise 4 Q15",
    "Simplify the following expressions: $18x^2 \\div 9x$",
    "$2x$",
    "$\\frac{18x^2}{9x} = 2x$."
  ],
  [
    "Chapter 6: Algebra",
    "Division of algebraic terms",
    "Ch.6 Exercise 4 Q16",
    "Simplify the following expressions: $10y^2p \\div 10yp$",
    "$y$",
    "$\\frac{10y^2p}{10yp} = y$."
  ],
  [
    "Chapter 6: Algebra",
    "Division of algebraic terms",
    "Ch.6 Exercise 4 Q17",
    "Simplify the following expressions: $12nm^2 \\div 12m$",
    "$nm$",
    "$\\frac{12nm^2}{12m} = nm$."
  ],
  [
    "Chapter 6: Algebra",
    "Division of algebraic terms",
    "Ch.6 Exercise 4 Q18",
    "Simplify the following expressions: $10a^2b^2 \\div 10ab$",
    "$ab$",
    "$\\frac{10a^2b^2}{10ab} = ab$."
  ],
  [
    "Chapter 6: Algebra",
    "Division of algebraic terms",
    "Ch.6 Exercise 4 Q19",
    "Simplify the following expressions: $12m^2n \\div 3m^2$",
    "$4n$",
    "$\\frac{12m^2n}{3m^2} = 4n$."
  ],
  [
    "Chapter 6: Algebra",
    "Division of algebraic terms",
    "Ch.6 Exercise 4 Q20",
    "Simplify the following expressions: $8y^2w^2 \\div 4yw^2$",
    "$2y$",
    "$\\frac{8y^2w^2}{4yw^2} = 2y$."
  ],
  [
    "Chapter 6: Algebra",
    "Identifying simple equations",
    "Ch.6 Exercise 5 Q1",
    "Which of the following are simple equations?: $x - 3 = 3$",
    "Yes, it is a simple equation.",
    "It has one variable ($x$) to the power $1$."
  ],
  [
    "Chapter 6: Algebra",
    "Identifying simple equations",
    "Ch.6 Exercise 5 Q2",
    "Which of the following are simple equations?: $a^2 - 1 = 10$",
    "No, it is not a simple equation.",
    "The variable $a$ has power $2$ ($a^2$), so it is quadratic."
  ],
  [
    "Chapter 6: Algebra",
    "Identifying simple equations",
    "Ch.6 Exercise 5 Q3",
    "Which of the following are simple equations?: $9(y + 5) = 4(y - 1)$",
    "Yes, it is a simple equation.",
    "It contains only one variable ($y$) to the first power."
  ],
  [
    "Chapter 6: Algebra",
    "Identifying simple equations",
    "Ch.6 Exercise 5 Q4",
    "Which of the following are simple equations?: $x - 37 = 2x - 3$",
    "Yes, it is a simple equation.",
    "It contains only one variable ($x$) to the first power."
  ],
  [
    "Chapter 6: Algebra",
    "Identifying simple equations",
    "Ch.6 Exercise 5 Q5",
    "Which of the following are simple equations?: $3x^2y - 1 = 16$",
    "No, it is not a simple equation.",
    "It contains two variables ($x, y$) and a squared term $x^2$."
  ],
  [
    "Chapter 6: Algebra",
    "Identifying simple equations",
    "Ch.6 Exercise 5 Q6",
    "Which of the following are simple equations?: $y + 5 = 0$",
    "Yes, it is a simple equation.",
    "It contains one variable ($y$) to the first power."
  ],
  [
    "Chapter 6: Algebra",
    "Identifying simple equations",
    "Ch.6 Exercise 5 Q7",
    "Which of the following are simple equations?: $2c - 7c = 2a + 3$",
    "No, it is not a simple equation in one variable.",
    "It contains two different variables ($c$ and $a$)."
  ],
  [
    "Chapter 6: Algebra",
    "Identifying simple equations",
    "Ch.6 Exercise 5 Q8",
    "Which of the following are simple equations?: $k - 16 = 3k - 3$",
    "Yes, it is a simple equation.",
    "It contains one variable ($k$) to the first power."
  ],
  [
    "Chapter 6: Algebra",
    "Identifying simple equations",
    "Ch.6 Exercise 5 Q9",
    "Which of the following are simple equations?: $4 = 3(y - 1)$",
    "Yes, it is a simple equation.",
    "It contains one variable ($y$) to the first power."
  ],
  [
    "Chapter 6: Algebra",
    "Identifying simple equations",
    "Ch.6 Exercise 5 Q10",
    "Which of the following are simple equations?: $w + 5 = 3(w - 1)$",
    "Yes, it is a simple equation.",
    "It contains one variable ($w$) to the first power."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving addition",
    "Ch.6 Exercise 6 Q1",
    "Find the value of each variable in the following equations: $t + 2 = 12$",
    "$t = 10$",
    "$t = 12 - 2 = 10$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving addition",
    "Ch.6 Exercise 6 Q2",
    "Find the value of each variable in the following equations: $a + 13 = 43$",
    "$a = 30$",
    "$a = 43 - 13 = 30$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving addition",
    "Ch.6 Exercise 6 Q3",
    "Find the value of each variable in the following equations: $9 = 4 + n$",
    "$n = 5$",
    "$n = 9 - 4 = 5$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving addition",
    "Ch.6 Exercise 6 Q4",
    "Find the value of each variable in the following equations: $7 = y + 3$",
    "$y = 4$",
    "$y = 7 - 3 = 4$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving addition",
    "Ch.6 Exercise 6 Q5",
    "Find the value of each variable in the following equations: $x + 5 = 15$",
    "$x = 10$",
    "$x = 15 - 5 = 10$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving addition",
    "Ch.6 Exercise 6 Q6",
    "Find the value of each variable in the following equations: $m + 8 = 9$",
    "$m = 1$",
    "$m = 9 - 8 = 1$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving addition",
    "Ch.6 Exercise 6 Q7",
    "Find the value of each variable in the following equations: $n + 2n - 11 = 4$",
    "$n = 5$",
    "$3n - 11 = 4 \\Rightarrow 3n = 15 \\Rightarrow n = 5$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving addition",
    "Ch.6 Exercise 6 Q8",
    "Find the value of each variable in the following equations: $a - 8 + 3a = 4$",
    "$a = 3$",
    "$4a - 8 = 4 \\Rightarrow 4a = 12 \\Rightarrow a = 3$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving addition",
    "Ch.6 Exercise 6 Q9",
    "Find the value of each variable in the following equations: $60y + 40 + 59y = 170$",
    "$y = \\frac{130}{119} = 1\\frac{11}{119}$",
    "$119y + 40 = 170 \\Rightarrow 119y = 130 \\Rightarrow y = \\frac{130}{119}$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving addition",
    "Ch.6 Exercise 6 Q10",
    "Find the value of each variable in the following equations: $21 = 6p + 8p + 7$",
    "$p = 1$",
    "$21 - 7 = 14p \\Rightarrow 14 = 14p \\Rightarrow p = 1$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving addition",
    "Ch.6 Exercise 6 Q11",
    "Find the value of each variable in the following equations: $0.2x + 22 = 88$",
    "$x = 330$",
    "$0.2x = 66 \\Rightarrow x = 66 \\div 0.2 = 330$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving addition",
    "Ch.6 Exercise 6 Q12",
    "Find the value of each variable in the following equations: $5.5n + 55 + 10.5n = 311$",
    "$n = 16$",
    "$16n + 55 = 311 \\Rightarrow 16n = 256 \\Rightarrow n = 16$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving addition",
    "Ch.6 Exercise 6 Q13",
    "Find the value of each variable in the following equations: $6.25t + 0.05 = 6.3$",
    "$t = 1$",
    "$6.25t = 6.25 \\Rightarrow t = 1$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving addition",
    "Ch.6 Exercise 6 Q14",
    "Find the value of each variable in the following equations: $\\frac{4}{5}w + \\frac{1}{5} = \\frac{21}{5}$",
    "$w = 5$",
    "$\\frac{4}{5}w = \\frac{20}{5} = 4 \\Rightarrow w = 5$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving addition",
    "Ch.6 Exercise 6 Q15",
    "Find the value of each variable in the following equations: $\\frac{1}{3} + \\frac{1}{3}c = \\frac{6}{7}$",
    "$c = \\frac{11}{7} = 1\\frac{4}{7}$",
    "$\\frac{1}{3}c = \\frac{6}{7} - \\frac{1}{3} = \\frac{11}{21} \\Rightarrow c = \\frac{11}{7}$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving addition",
    "Ch.6 Exercise 6 Q16",
    "Find the value of each variable in the following equations: $\\frac{9}{s} + \\frac{2}{5} = \\frac{7}{4}$",
    "$s = \\frac{20}{3} = 6\\frac{2}{3}$",
    "$\\frac{9}{s} = \\frac{7}{4} - \\frac{2}{5} = \\frac{27}{20} \\Rightarrow s = \\frac{180}{27} = \\frac{20}{3}$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving addition",
    "Ch.6 Exercise 6 Q17",
    "Find the value of each variable in the following equations: $\\frac{x}{3} + \\frac{1}{5} + \\frac{4x}{3} = \\frac{16}{5}$",
    "$x = \\frac{9}{5} = 1\\frac{4}{5}$",
    "$\\frac{5x}{3} = \\frac{15}{5} = 3 \\Rightarrow x = \\frac{9}{5} = 1\\frac{4}{5}$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving addition",
    "Ch.6 Exercise 6 Q18",
    "Find the value of each variable in the following equations: $775000 = 55000r + 225000$",
    "$r = 10$",
    "$55,000r = 550,000 \\Rightarrow r = 10$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving addition",
    "Ch.6 Exercise 6 Q19",
    "Find the value of each variable in the following equations: $400000m + 800000 = 1200000$",
    "$m = 1$",
    "$400,000m = 400,000 \\Rightarrow m = 1$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving addition",
    "Ch.6 Exercise 6 Q20",
    "Find the value of each variable in the following equations: $\\frac{250000}{5}p + \\frac{100000}{7} = \\frac{450000}{7}$",
    "$p = 1$",
    "$50,000p = \\frac{350,000}{7} = 50,000 \\Rightarrow p = 1$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving addition",
    "Ch.6 Exercise 6 Q21",
    "Find the value of each variable in the following equations: Think of a number, multiply it by 3 and add 5 to the product. If the answer is 20, what is the number?",
    "$5$",
    "$3x + 5 = 20 \\Rightarrow 3x = 15 \\Rightarrow x = 5$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving addition",
    "Ch.6 Exercise 6 Q22",
    "Find the value of each variable in the following equations: Think of a number, multiply it by 8, and add 15 to the product. If the answer is 22, what is the number?",
    "$\\frac{7}{8}$ (or $0.875$)",
    "$8x + 15 = 22 \\Rightarrow 8x = 7 \\Rightarrow x = \\frac{7}{8}$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving subtraction",
    "Ch.6 Exercise 7 Q1",
    "Find the value of the variable in each of the following equations: $c - 7 = 2$",
    "$c = 9$",
    "$c = 2 + 7 = 9$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving subtraction",
    "Ch.6 Exercise 7 Q2",
    "Find the value of the variable in each of the following equations: $f - 14 = 12$",
    "$f = 26$",
    "$f = 12 + 14 = 26$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving subtraction",
    "Ch.6 Exercise 7 Q3",
    "Find the value of the variable in each of the following equations: $w - 3 = 12$",
    "$w = 15$",
    "$w = 12 + 3 = 15$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving subtraction",
    "Ch.6 Exercise 7 Q4",
    "Find the value of the variable in each of the following equations: $y - 3 = 1$",
    "$y = 4$",
    "$y = 1 + 3 = 4$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving subtraction",
    "Ch.6 Exercise 7 Q5",
    "Find the value of the variable in each of the following equations: $x - 48 = 2$",
    "$x = 50$",
    "$x = 2 + 48 = 50$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving subtraction",
    "Ch.6 Exercise 7 Q6",
    "Find the value of the variable in each of the following equations: $q - 0.3 = 0.2$",
    "$q = 0.5$",
    "$q = 0.2 + 0.3 = 0.5$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving subtraction",
    "Ch.6 Exercise 7 Q7",
    "Find the value of the variable in each of the following equations: $n - 40 = 20$",
    "$n = 60$",
    "$n = 20 + 40 = 60$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving subtraction",
    "Ch.6 Exercise 7 Q8",
    "Find the value of the variable in each of the following equations: $7a - 21 - 6a = 10$",
    "$a = 31$",
    "$a - 21 = 10 \\Rightarrow a = 31$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving subtraction",
    "Ch.6 Exercise 7 Q9",
    "Find the value of the variable in each of the following equations: $14y - 5 - 13y = 30$",
    "$y = 35$",
    "$y - 5 = 30 \\Rightarrow y = 35$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving subtraction",
    "Ch.6 Exercise 7 Q10",
    "Find the value of the variable in each of the following equations: $a - \\frac{1}{2} = 13$",
    "$a = 13\\frac{1}{2}$ (or $13.5$)",
    "$a = 13 + \\frac{1}{2} = 13\\frac{1}{2}$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving subtraction",
    "Ch.6 Exercise 7 Q11",
    "Find the value of the variable in each of the following equations: $0.4x - 4.4 = 17.6$",
    "$x = 55$",
    "$0.4x = 22 \\Rightarrow x = 22 \\div 0.4 = 55$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving subtraction",
    "Ch.6 Exercise 7 Q12",
    "Find the value of the variable in each of the following equations: $31.5p - 165 - 16.5p = 1335$",
    "$p = 100$",
    "$15p - 165 = 1,335 \\Rightarrow 15p = 1,500 \\Rightarrow p = 100$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving subtraction",
    "Ch.6 Exercise 7 Q13",
    "Find the value of the variable in each of the following equations: $0.5a - 1 = 6.50$",
    "$a = 15$",
    "$0.5a = 7.5 \\Rightarrow a = 15$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving subtraction",
    "Ch.6 Exercise 7 Q14",
    "Find the value of the variable in each of the following equations: $\\frac{8}{5}x - \\frac{2}{5} = \\frac{46}{5}$",
    "$x = 6$",
    "$\\frac{8}{5}x = \\frac{48}{5} \\Rightarrow x = 6$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving subtraction",
    "Ch.6 Exercise 7 Q15",
    "Find the value of the variable in each of the following equations: $\\frac{9}{3} - \\frac{5}{3}z = \\frac{4}{3}$",
    "$z = 1$",
    "$\\frac{5}{3}z = \\frac{9}{3} - \\frac{4}{3} = \\frac{5}{3} \\Rightarrow z = 1$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving subtraction",
    "Ch.6 Exercise 7 Q16",
    "Find the value of the variable in each of the following equations: $\\frac{9}{c} - \\frac{2}{5} = \\frac{1}{2}$",
    "$c = 10$",
    "$\\frac{9}{c} = \\frac{1}{2} + \\frac{2}{5} = \\frac{9}{10} \\Rightarrow c = 10$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving subtraction",
    "Ch.6 Exercise 7 Q17",
    "Find the value of the variable in each of the following equations: $\\frac{19}{5} = \\frac{a}{3} - \\frac{1}{5} + \\frac{2a}{3}$",
    "$a = 4$",
    "$\\frac{3a}{3} - \\frac{1}{5} = \\frac{19}{5} \\Rightarrow a = \\frac{20}{5} = 4$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving subtraction",
    "Ch.6 Exercise 7 Q18",
    "Find the value of the variable in each of the following equations: $775 = 25k - 225$",
    "$k = 40$",
    "$25k = 1,000 \\Rightarrow k = 40$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving subtraction",
    "Ch.6 Exercise 7 Q19",
    "Find the value of the variable in each of the following equations: $500m - 800 = 200$",
    "$m = 2$",
    "$500m = 1,000 \\Rightarrow m = 2$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving subtraction",
    "Ch.6 Exercise 7 Q20",
    "Find the value of the variable in each of the following equations: $19.5 - 7x = 12.5x$",
    "$x = 1$",
    "$19.5 = 19.5x \\Rightarrow x = 1$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving subtraction",
    "Ch.6 Exercise 7 Q21",
    "Find the value of the variable in each of the following equations: Joseph bought a pen at 200 shillings and remained with 2,300 shillings. How much money did he have before buying the pen?",
    "$2,500\\text{ shillings}$",
    "$x - 200 = 2,300 \\Rightarrow x = 2,500\\text{ shillings}$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving subtraction",
    "Ch.6 Exercise 7 Q22",
    "Find the value of the variable in each of the following equations: Amina sold 800 trees from her farm and 324 trees remained in the farm. How many trees were there in the farm?",
    "$1,124$ trees",
    "$t - 800 = 324 \\Rightarrow t = 1,124$ trees."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving subtraction",
    "Ch.6 Exercise 7 Q23",
    "Find the value of the variable in each of the following equations: Think of a number and subtract $\\frac{1}{8}$ from it. If the answer is 41, what number is that?",
    "$41\\frac{1}{8}$",
    "$x - \\frac{1}{8} = 41 \\Rightarrow x = 41\\frac{1}{8}$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving multiplication",
    "Ch.6 Exercise 8 Q1",
    "Find the value of the variable in each of the following equations: $x \\times 4 = 36$",
    "$x = 9$",
    "$x = 36 \\div 4 = 9$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving multiplication",
    "Ch.6 Exercise 8 Q2",
    "Find the value of the variable in each of the following equations: $7 = 3y$",
    "$y = \\frac{7}{3} = 2\\frac{1}{3}$",
    "$y = \\frac{7}{3} = 2\\frac{1}{3}$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving multiplication",
    "Ch.6 Exercise 8 Q3",
    "Find the value of the variable in each of the following equations: $4w \\times 20 = 8$",
    "$w = \\frac{1}{10} = 0.1$",
    "$80w = 8 \\Rightarrow w = \\frac{8}{80} = 0.1$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving multiplication",
    "Ch.6 Exercise 8 Q4",
    "Find the value of the variable in each of the following equations: $3 = 81k$",
    "$k = \\frac{1}{27}$",
    "$k = \\frac{3}{81} = \\frac{1}{27}$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving multiplication",
    "Ch.6 Exercise 8 Q5",
    "Find the value of the variable in each of the following equations: $6v \\times \\frac{1}{5} = \\frac{12}{5}$",
    "$v = 2$",
    "$\\frac{6}{5}v = \\frac{12}{5} \\Rightarrow v = 2$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving multiplication",
    "Ch.6 Exercise 8 Q6",
    "Find the value of the variable in each of the following equations: $\\frac{1}{2}r \\times \\frac{8}{6} = \\frac{9}{4}$",
    "$r = \\frac{27}{8} = 3\\frac{3}{8}$",
    "$\\frac{2}{3}r = \\frac{9}{4} \\Rightarrow r = \\frac{27}{8} = 3\\frac{3}{8}$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving multiplication",
    "Ch.6 Exercise 8 Q7",
    "Find the value of the variable in each of the following equations: $1\\frac{3}{7} = \\frac{20}{7v}$",
    "$v = 2$",
    "$\\frac{10}{7} = \\frac{20}{7v} \\Rightarrow 10v = 20 \\Rightarrow v = 2$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving multiplication",
    "Ch.6 Exercise 8 Q8",
    "Find the value of the variable in each of the following equations: $0.3p \\times 0.1 = 0.01$",
    "$p = \\frac{1}{3}$",
    "$0.03p = 0.01 \\Rightarrow p = \\frac{1}{3}$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving multiplication",
    "Ch.6 Exercise 8 Q9",
    "Find the value of the variable in each of the following equations: $0.5t \\times 0.25 = 500$",
    "$t = 4,000$",
    "$0.125t = 500 \\Rightarrow t = 4,000$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving multiplication",
    "Ch.6 Exercise 8 Q10",
    "Find the value of the variable in each of the following equations: $100 = n \\times 0.5$",
    "$n = 200$",
    "$n = 100 \\div 0.5 = 200$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving multiplication",
    "Ch.6 Exercise 8 Q11",
    "Find the value of the variable in each of the following equations: $\\frac{2}{3p} \\times \\frac{2}{3} = \\frac{4}{9}$",
    "$p = 1$",
    "$\\frac{4}{9p} = \\frac{4}{9} \\Rightarrow p = 1$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving multiplication",
    "Ch.6 Exercise 8 Q12",
    "Find the value of the variable in each of the following equations: $300y \\times \\frac{2}{3} = 900$",
    "$y = 4.5$ (or $4\\frac{1}{2}$)",
    "$200y = 900 \\Rightarrow y = 4.5$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving multiplication",
    "Ch.6 Exercise 8 Q13",
    "Find the value of the variable in each of the following equations: $\\frac{2}{3z} \\times 450 = 900$",
    "$z = \\frac{1}{3}$",
    "$\\frac{300}{z} = 900 \\Rightarrow z = \\frac{1}{3}$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving multiplication",
    "Ch.6 Exercise 8 Q14",
    "Find the value of the variable in each of the following equations: $\\frac{k}{3} \\times 240 = 720$",
    "$k = 9$",
    "$80k = 720 \\Rightarrow k = 9$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving multiplication",
    "Ch.6 Exercise 8 Q15",
    "Find the value of the variable in each of the following equations: A school has 249 girls. If the number of girls is $\\frac{3}{4}$ of all the pupils, how many pupils are at the school?",
    "$332$ pupils",
    "$\\frac{3}{4}n = 249 \\Rightarrow n = 249 \\times \\frac{4}{3} = 332$ pupils."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving multiplication",
    "Ch.6 Exercise 8 Q16",
    "Find the value of the variable in each of the following equations: The area of a rectangle is $30\\text{ m}^2$. If its width is $P$ metres and its length is 8 metres, find the width of the rectangle.",
    "$P = 3.75\\text{ m}$ (or $3\\frac{3}{4}\\text{ m}$)",
    "$8P = 30 \\Rightarrow P = 3.75\\text{ m}$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving multiplication",
    "Ch.6 Exercise 8 Q17",
    "Find the value of the variable in each of the following equations: The height of a triangle is $k\\text{ cm}$. If its area is $30\\text{ cm}^2$ and its base is 6 cm, what is the value of $k$?",
    "$k = 10\\text{ cm}$",
    "$\\frac{1}{2} \\times 6 \\times k = 30 \\Rightarrow 3k = 30 \\Rightarrow k = 10\\text{ cm}$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving multiplication",
    "Ch.6 Exercise 8 Q18",
    "Find the value of the variable in each of the following equations: The number of pupils who attended school is $0.8$ of all the pupils. If 720 pupils attended to school, what is the total number of pupils at the school?",
    "$900$ pupils",
    "$0.8n = 720 \\Rightarrow n = 720 \\div 0.8 = 900$ pupils."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving multiplication",
    "Ch.6 Exercise 8 Q19",
    "Find the value of the variable in each of the following equations: The price of a chicken is 8,000 shillings. How many chickens will be sold to get 72,000 shillings?",
    "$9$ chickens",
    "$8,000c = 72,000 \\Rightarrow c = 9$ chickens."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving multiplication",
    "Ch.6 Exercise 8 Q20",
    "If $5n + 15$ children ate 350 oranges, find the value of $n$ if every child ate one orange.",
    "$n = 67$",
    "$5n + 15 = 350 \\Rightarrow 5n = 335 \\Rightarrow n = 67$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving division",
    "Ch.6 Exercise 9 Q1",
    "Find the value of the variable in each of the following equations: $x \\div 4 = 5$",
    "$x = 20$",
    "$x = 5 \\times 4 = 20$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving division",
    "Ch.6 Exercise 9 Q2",
    "Find the value of the variable in each of the following equations: $3 = 2y \\div 1$",
    "$y = 1.5$ (or $1\\frac{1}{2}$)",
    "$2y = 3 \\Rightarrow y = 1.5$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving division",
    "Ch.6 Exercise 9 Q3",
    "Find the value of the variable in each of the following equations: $4w \\div 20 = 8$",
    "$w = 40$",
    "$\\frac{w}{5} = 8 \\Rightarrow w = 40$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving division",
    "Ch.6 Exercise 9 Q4",
    "Find the value of the variable in each of the following equations: $k \\div 3 = 81$",
    "$k = 243$",
    "$k = 81 \\times 3 = 243$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving division",
    "Ch.6 Exercise 9 Q5",
    "Find the value of the variable in each of the following equations: $625 \\div \\frac{t}{5} = 125$",
    "$t = 25$",
    "$\\frac{3,125}{t} = 125 \\Rightarrow t = 25$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving division",
    "Ch.6 Exercise 9 Q6",
    "Find the value of the variable in each of the following equations: $\\frac{1}{2}r \\div \\frac{2}{8} = \\frac{1}{4}$",
    "$r = \\frac{1}{8}$",
    "$2r = \\frac{1}{4} \\Rightarrow r = \\frac{1}{8}$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving division",
    "Ch.6 Exercise 9 Q7",
    "Find the value of the variable in each of the following equations: $\\frac{3}{4} = \\frac{1}{5}v \\div \\frac{2}{5}$",
    "$v = 1\\frac{1}{2}$ (or $1.5$)",
    "$\\frac{1}{2}v = \\frac{3}{4} \\Rightarrow v = \\frac{3}{2} = 1\\frac{1}{2}$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving division",
    "Ch.6 Exercise 9 Q8",
    "Find the value of the variable in each of the following equations: $0.3x \\div 0.1 = 4$",
    "$x = \\frac{4}{3} = 1\\frac{1}{3}$",
    "$3x = 4 \\Rightarrow x = \\frac{4}{3}$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving division",
    "Ch.6 Exercise 9 Q9",
    "Find the value of the variable in each of the following equations: $2.5t \\div 1.25 = 500$",
    "$t = 250$",
    "$2t = 500 \\Rightarrow t = 250$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving simple equations involving division",
    "Ch.6 Exercise 9 Q10",
    "Find the value of the variable in each of the following equations: $\\frac{2}{3p} \\div \\frac{2}{3} = 1$",
    "$p = 1$",
    "$\\frac{1}{p} = 1 \\Rightarrow p = 1$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving mixed simple equations",
    "Ch.6 Exercise 10 Q1",
    "Find the value of the variable in each of the following equations: $3x + 5 = 29 - 5x$",
    "$x = 3$",
    "$8x = 24 \\Rightarrow x = 3$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving mixed simple equations",
    "Ch.6 Exercise 10 Q2",
    "Find the value of the variable in each of the following equations: $3y + 1 = y + 7$",
    "$y = 3$",
    "$2y = 6 \\Rightarrow y = 3$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving mixed simple equations",
    "Ch.6 Exercise 10 Q3",
    "Find the value of the variable in each of the following equations: $w + 3 = 4 - 2w$",
    "$w = \\frac{1}{3}$",
    "$3w = 1 \\Rightarrow w = \\frac{1}{3}$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving mixed simple equations",
    "Ch.6 Exercise 10 Q4",
    "Find the value of the variable in each of the following equations: $7(k - 1) = 9 - k$",
    "$k = 2$",
    "$7k - 7 = 9 - k \\Rightarrow 8k = 16 \\Rightarrow k = 2$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving mixed simple equations",
    "Ch.6 Exercise 10 Q5",
    "Find the value of the variable in each of the following equations: $22r + 4 = 52 + 14r$",
    "$r = 6$",
    "$8r = 48 \\Rightarrow r = 6$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving mixed simple equations",
    "Ch.6 Exercise 10 Q6",
    "Find the value of the variable in each of the following equations: $7c + 2 = 5c + 18$",
    "$c = 8$",
    "$2c = 16 \\Rightarrow c = 8$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving mixed simple equations",
    "Ch.6 Exercise 10 Q7",
    "Find the value of the variable in each of the following equations: $12y - 22 = y$",
    "$y = 2$",
    "$11y = 22 \\Rightarrow y = 2$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving mixed simple equations",
    "Ch.6 Exercise 10 Q8",
    "Find the value of the variable in each of the following equations: $20r - 7 = 2r + 23$",
    "$r = \\frac{5}{3} = 1\\frac{2}{3}$",
    "$18r = 30 \\Rightarrow r = \\frac{5}{3} = 1\\frac{2}{3}$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving mixed simple equations",
    "Ch.6 Exercise 10 Q9",
    "Find the value of the variable in each of the following equations: $3(t - 1) = 2t + 1$",
    "$t = 4$",
    "$3t - 3 = 2t + 1 \\Rightarrow t = 4$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving mixed simple equations",
    "Ch.6 Exercise 10 Q10",
    "Find the value of the variable in each of the following equations: $\\frac{1}{2}r - 1 = \\frac{1}{4}r + 2$",
    "$r = 12$",
    "$\\frac{1}{4}r = 3 \\Rightarrow r = 12$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving mixed simple equations",
    "Ch.6 Exercise 10 Q11",
    "Find the value of the variable in each of the following equations: $\\frac{3}{4}(v - 1) = \\frac{1}{5}v \\div \\frac{2}{5}$",
    "$v = 3$",
    "$\\frac{3}{4}v - \\frac{3}{4} = \\frac{1}{2}v \\Rightarrow \\frac{1}{4}v = \\frac{3}{4} \\Rightarrow v = 3$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving mixed simple equations",
    "Ch.6 Exercise 10 Q12",
    "Find the value of the variable in each of the following equations: $0.3x \\div 0.1 = 0.9$",
    "$x = 0.3$",
    "$3x = 0.9 \\Rightarrow x = 0.3$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving mixed simple equations",
    "Ch.6 Exercise 10 Q13",
    "Find the value of the variable in each of the following equations: $2.5t - 1.25 = 0.5t + 2.75$",
    "$t = 2$",
    "$2t = 4 \\Rightarrow t = 2$."
  ],
  [
    "Chapter 6: Algebra",
    "Solving mixed simple equations",
    "Ch.6 Exercise 10 Q14",
    "Find the value of the variable in each of the following equations: $10 - 6b = 7b - 29$",
    "$b = 3$",
    "$39 = 13b \\Rightarrow b = 3$."
  ],
  [
    "Chapter 7: Financial Mathematics",
    "Profit and loss",
    "Ch.7 Exercise 1 Q1",
    "A gas cooker was bought at 180,000 shillings and sold at 225,000 shillings:\n(a) what was the profit?\n(b) what was the percentage profit?",
    "(a) $45,000\\text{ shillings}$, (b) $25\\%$",
    "Profit $= 225,000 - 180,000 = 45,000\\text{ shs}$. Percentage profit $= \\frac{45,000}{180,000} \\times 100\\% = 25\\%$."
  ],
  [
    "Chapter 7: Financial Mathematics",
    "Profit and loss",
    "Ch.7 Exercise 1 Q2",
    "If Halima would have sold her cupboard for 1,200,000 shillings, there would be a loss of 240,000 shillings. Find the price value of her cupboard.",
    "$1,440,000\\text{ shillings}$",
    "Buying price $= \\text{Selling price} + \\text{Loss} = 1,200,000 + 240,000 = 1,440,000\\text{ shillings}$."
  ],
  [
    "Chapter 7: Financial Mathematics",
    "Profit and loss",
    "Ch.7 Exercise 1 Q3",
    "Find the selling price of a book if the buying price is:\n(a) 15,000 shillings and it is sold at a profit of 5%\n(b) 9,000 shillings and it is sold at a loss of 10%\n(c) 2,400 shillings and it is sold at a profit of 25%\n(d) 12,000 shillings and it is sold at a loss of 10%\n(e) 4,000 shillings and it is sold at a profit of 5%",
    "(a) $15,750\\text{ shs}$, (b) $8,100\\text{ shs}$, (c) $3,000\\text{ shs}$, (d) $10,800\\text{ shs}$, (e) $4,200\\text{ shs}$",
    "Add profit percentage or subtract loss percentage from each buying price."
  ],
  [
    "Chapter 7: Financial Mathematics",
    "Profit and loss",
    "Ch.7 Exercise 1 Q4",
    "Find the buying price of commodities if the selling price is:\n(a) 16,000 shillings and it is sold at a loss of 20%\n(b) 84,000 shillings and it is sold at a profit of 5%\n(c) 5,700,000 shillings and it is sold at a loss of 5%\n(d) 1,140,000 shillings and it is sold at a loss of 5%\n(e) 6,900,000 shillings and it is sold at a profit of 15%",
    "(a) $20,000\\text{ shs}$, (b) $80,000\\text{ shs}$, (c) $6,000,000\\text{ shs}$, (d) $1,200,000\\text{ shs}$, (e) $6,000,000\\text{ shs}$",
    "Use $\\text{Buying Price} = \\frac{\\text{Selling Price} \\times 100}{100 \\pm \\text{\\%}}$."
  ],
  [
    "Chapter 7: Financial Mathematics",
    "Profit and loss",
    "Ch.7 Exercise 1 Q5",
    "John bought twenty chickens at 100,000 shillings and fifteen ducks at 126,500 shillings. He sold chickens at a profit of 25% and ducks at a profit of 15%. Find the total profit obtained.",
    "$43,975\\text{ shillings}$",
    "Chicken profit $= 25\\% \\times 100,000 = 25,000$; Duck profit $= 15\\% \\times 126,500 = 18,975$. Total $= 43,975\\text{ shs}$."
  ],
  [
    "Chapter 7: Financial Mathematics",
    "Profit and loss",
    "Ch.7 Exercise 1 Q6",
    "Asia bought two hundred holiday cards at 3,000 shillings each. She sold the cards at 3,600 shillings each:\n(a) find the profit from the sales of all the cards\n(b) what is the percentage profit?",
    "(a) $120,000\\text{ shillings}$, (b) $20\\%$",
    "Total buying $= 600,000$, selling $= 720,000$, profit $= 120,000\\text{ shs}$, $\\frac{120,000}{600,000}\\times 100\\% = 20\\%$."
  ],
  [
    "Chapter 7: Financial Mathematics",
    "Profit and loss",
    "Ch.7 Exercise 1 Q7",
    "Mshamu bought one hundred pawpaws from a farmer at 750 shillings each. He sold each pawpaw at 1,000 shillings. If all pawpaws were sold, what profit did Mshamu get?",
    "$25,000\\text{ shillings}$",
    "Profit per pawpaw $= 1,000 - 750 = 250\\text{ shs}$. For $100$ pawpaws: $250 \\times 100 = 25,000\\text{ shs}$."
  ],
  [
    "Chapter 7: Financial Mathematics",
    "Profit and loss",
    "Ch.7 Exercise 1 Q8",
    "Doto was charged 12% of his business capital as a penalty for failure to issue sales receipts to customers. If his capital was 8,800,000 shillings, what was the amount payed as penalty?",
    "$1,056,000\\text{ shillings}$",
    "$12\\% \\times 8,800,000 = 1,056,000\\text{ shillings}$."
  ],
  [
    "Chapter 7: Financial Mathematics",
    "Profit and loss",
    "Ch.7 Exercise 1 Q9",
    "Jane bought an air ticket to Mwanza at a price of 350,000 shillings. If 14% of the air ticket price was paid as penalty for rescheduling her flight, how much money did she pay as penalty?",
    "$49,000\\text{ shillings}$",
    "$14\\% \\times 350,000 = 49,000\\text{ shillings}$."
  ],
  [
    "Chapter 7: Financial Mathematics",
    "Profit and loss",
    "Ch.7 Exercise 1 Q10",
    "A businessman bought some commodities and allocated profit for each commodity as follows:\n(a) one bag of beans; buying price of 240,000 shillings and a profit of 20%\n(b) one bag of rice; buying price of 165,200 shillings and a profit of 18%\n(c) one bag of maize; buying price of 77,000 shillings and a profit of 10%\n(d) one bag of cowpeas; buying price 89,600 shillings and a profit of 12%\nHow much profit did he get after selling all commodities?",
    "$96,188\\text{ shillings}$",
    "Profits: (a) $48,000$, (b) $29,736$, (c) $7,700$, (d) $10,752$. Sum $= 96,188\\text{ shillings}$."
  ],
  [
    "Chapter 7: Financial Mathematics",
    "Invoices and shopping bills",
    "Ch.7 Exercise 2 Q1",
    "Rose was given 23,000 shillings on 18th March, 2025. She bought 2 litres of milk @ shs 1,500, 2 kilograms of beans @ shs 2,500 and 2 trays of eggs @ shs 7,500. Write an invoice for these items.",
    "Invoice Total $= 23,000\\text{ shs}$ (Balance $= 0\\text{ shs}$)",
    "Milk: $3,000$; Beans: $5,000$; Eggs: $15,000$. Total $= 3,000 + 5,000 + 15,000 = 23,000\\text{ shs}$."
  ],
  [
    "Chapter 7: Financial Mathematics",
    "Invoices and shopping bills",
    "Ch.7 Exercise 2 Q2",
    "Atupele received a salary of 129,569 shillings on 23rd April, 2025 and bought the following items:\n3 pairs of trousers @ shs 15,000\n3 shirts @ shs 12,400\n1 belt @ shs 7,000 and\n2 bedsheets @ shs 3,000. Write an invoice of these items.",
    "Invoice Total $= 95,200\\text{ shs}$",
    "Trousers: $45,000$; Shirts: $37,200$; Belt: $7,000$; Bedsheets: $6,000$. Total $= 95,200\\text{ shs}$."
  ],
  [
    "Chapter 7: Financial Mathematics",
    "Invoices and shopping bills",
    "Ch.7 Exercise 2 Q3",
    "Subira bought the following items on 4th September, 2023:\n2 pairs of khanga @ shs 7,500\n1 pair of shoes @ shs 14,000\n3 pairs of socks @ sh 1,500\n3 tins of shoe polish @ shs 2,000 and\n2 airtime vouchers @ shs 1,000. If she had 100,000 shillings, what will her balance be?",
    "Balance $= 58,500\\text{ shillings}$ (Total spent $= 41,500\\text{ shs}$)",
    "Items: $15,000 + 14,000 + 4,500 + 6,000 + 2,000 = 41,500$. Balance $= 100,000 - 41,500 = 58,500\\text{ shs}$."
  ],
  [
    "Chapter 7: Financial Mathematics",
    "Invoices and shopping bills",
    "Ch.7 Exercise 2 Q4",
    "On 20th May, 2025, John received 20,000 shillings from her sister for purchasing the following items:\n2 shoe brushes @ shs 400\n3 pieces of soap bar @ shs 250\n10 airtime vouchers @ shs 500\n10 bottles of soda @ shs 500\n5 kilograms of maize flour @ shs 1,000\n(a) write an invoice of these items\n(b) find the amount of money he remained with.",
    "(a) Invoice Total $= 16,550\\text{ shs}$; (b) Balance $= 3,450\\text{ shs}$",
    "Items: $800 + 750 + 5,000 + 5,000 + 5,000 = 16,550$. Balance $= 20,000 - 16,550 = 3,450\\text{ shs}$."
  ],
  [
    "Chapter 7: Financial Mathematics",
    "Invoices and shopping bills",
    "Ch.7 Exercise 2 Q5",
    "Hamisi had 25,000 shillings on 1st November, 2024. He used some amount to buy the following items:\nfour cans of tomatoes at shs 600 each\n3 pairs of slippers at shs 1,300 each\n10 kilograms of wheat flour at shs 1,200 per kilogram\n5 kilograms of cowpeas at shs 600 per kilogram and\n2 kilograms of groundnuts at shs 800 per kilogram:\n(a) prepare an invoice for these items\n(b) find the amount of money Hamisi remained with.",
    "(a) Invoice Total $= 22,900\\text{ shs}$; (b) Balance $= 2,100\\text{ shs}$",
    "Items: $2,400 + 3,900 + 12,000 + 3,000 + 1,600 = 22,900$. Balance $= 25,000 - 22,900 = 2,100\\text{ shs}$."
  ],
  [
    "Chapter 7: Financial Mathematics",
    "Invoices and shopping bills",
    "Ch.7 Exercise 2 Q6",
    "On 14th July, 2025 the treasurer of a wedding committee collected 8,000,000 shillings for Juma's wedding ceremony. The budget for the ceremony was as follows:\ndrinks for 200 people @ shs 8,000\nfood for 200 people @ shs 10,000\nreception hall shs 1,500,000\n3 cars for transport @ shs 150,000:\n(a) write an invoice for these items\n(b) find the amount of money that remained after the ceremony.",
    "(a) Invoice Total $= 5,550,000\\text{ shs}$; (b) Remaining $= 2,450,000\\text{ shs}$",
    "Items: $1,600,000 + 2,000,000 + 1,500,000 + 450,000 = 5,550,000$. Remaining $= 8,000,000 - 5,550,000 = 2,450,000\\text{ shs}$."
  ],
  [
    "Chapter 7: Financial Mathematics",
    "Invoices and shopping bills",
    "Ch.7 Exercise 2 Q7",
    "On 20th May, 2025 a father bought the following items:\n5 kilograms of sugar @ shs 2,500\n10 litres of cooking oil @ shs 3,500\n20 kilograms of rice @ shs 2,000 and\n6 packets of salt @ shs 500:\n(a) write an invoice of these items\n(b) if the father had one hundred thousand shillings, how much money was he left with?",
    "(a) Invoice Total $= 90,500\\text{ shs}$; (b) Balance $= 9,500\\text{ shs}$",
    "Items: $12,500 + 35,000 + 40,000 + 3,000 = 90,500$. Balance $= 100,000 - 90,500 = 9,500\\text{ shs}$."
  ],
  [
    "Chapter 7: Financial Mathematics",
    "Invoices and shopping bills",
    "Ch.7 Exercise 2 Q8",
    "Write an invoice of the following purchases done by the head teacher of a certain primary school on 7th January, 2025:\n25 seedlings of flowers @ shs 700\n12 counter books @ shs 3,000\n12 rulers @ shs 250\n2 thermos flasks @ shs 18,000 and\n3 office curtains @ shs 8,000. How much money was paid for the purchases?",
    "Total paid $= 116,500\\text{ shillings}$",
    "Items: $17,500 + 36,000 + 3,000 + 36,000 + 24,000 = 116,500\\text{ shs}$."
  ],
  [
    "Chapter 7: Financial Mathematics",
    "Invoices and shopping bills",
    "Ch.7 Exercise 2 Q9",
    "On 12th May, 2025 the sales of a fruits vendor were as follows:\n55 oranges @ shs 200\n10 watermelons @ shs 3,000\n22 pawpaws @ shs 1,500\nripe bananas at shs 3,000\n70 avocados @ shs 500 and\n31 pineapples @ shs 1,000. How much money was collected by the fruits vendor?",
    "Total collected $= 143,000\\text{ shillings}$",
    "Sales: $11,000 + 30,000 + 33,000 + 3,000 + 35,000 + 31,000 = 143,000\\text{ shs}$."
  ],
  [
    "Chapter 7: Financial Mathematics",
    "Invoices and shopping bills",
    "Ch.7 Exercise 2 Q10",
    "On 14th May, 2025 a mother had 25,000 shillings. She used some of her money to buy the following items:\n3 bunches of green vegetables @ shs 500\n2 kilograms of meat @ shs 7,500\n$\\frac{1}{2}$ litre of cooking oil @ shs 3,500 and\n$3\\frac{1}{2}$ kilograms of maize flour @ shs 600:\n(a) write an invoice for these items\n(b) how much money did she remain with?",
    "(a) Invoice Total $= 20,350\\text{ shs}$; (b) Balance $= 4,650\\text{ shs}$",
    "Items: $1,500 + 15,000 + 1,750 + 2,100 = 20,350$. Balance $= 25,000 - 20,350 = 4,650\\text{ shs}$."
  ],
  [
    "Chapter 7: Financial Mathematics",
    "Financial mathematics revision",
    "Ch.7 Revision exercise Q1",
    "Find the selling price of certain commodities if the buying price was:\n(a) 75,000 shillings and sold at a profit of 15%\n(b) 36,000 shillings and sold at a profit of 20%\n(c) 2,400,000 shillings and sold at a profit of 24%.",
    "(a) $86,250\\text{ shs}$, (b) $43,200\\text{ shs}$, (c) $2,976,000\\text{ shs}$",
    "(a) $75,000 \\times 1.15 = 86,250$; (b) $36,000 \\times 1.20 = 43,200$; (c) $2,400,000 \\times 1.24 = 2,976,000$."
  ],
  [
    "Chapter 7: Financial Mathematics",
    "Financial mathematics revision",
    "Ch.7 Revision exercise Q2",
    "Find the buying price of a commodity if the selling price was:\n(a) 32,000 shillings and sold at a loss of 20%\n(b) 840,000 shillings and sold at a profit of 12%.",
    "(a) $40,000\\text{ shs}$, (b) $750,000\\text{ shs}$",
    "(a) $32,000 \\div 0.80 = 40,000$; (b) $840,000 \\div 1.12 = 750,000$."
  ],
  [
    "Chapter 7: Financial Mathematics",
    "Financial mathematics revision",
    "Ch.7 Revision exercise Q3",
    "Tumaini purchased a car at 7,250,000 shillings and sold it at 9,820,000 shillings:\n(a) how much profit did he get?\n(b) what was the percentage of the profit?",
    "(a) $2,570,000\\text{ shillings}$, (b) $35.45\\%$",
    "Profit $= 9,820,000 - 7,250,000 = 2,570,000$. Percentage $= \\frac{2,570,000}{7,250,000} \\times 100\\% \\approx 35.45\\%$."
  ],
  [
    "Chapter 7: Financial Mathematics",
    "Financial mathematics revision",
    "Ch.7 Revision exercise Q4",
    "Anna was given 30,000 shillings on 17th April, 2025.\nShe bought 4 litres of milk @ 2,000 shillings\n3 kilograms of beans @ 2,200 shillings and\n2 kilograms of rice @ 1,900 shillings.\nWrite an invoice of these items.",
    "Invoice Total $= 18,400\\text{ shs}$ (Balance $= 11,600\\text{ shs}$)",
    "Milk: $8,000$; Beans: $6,600$; Rice: $3,800$. Total $= 18,400\\text{ shs}$."
  ],
  [
    "Chapter 7: Financial Mathematics",
    "Financial mathematics revision",
    "Ch.7 Revision exercise Q5",
    "Issa received a salary of 450,000 shillings on 25th May, 2025 and bought the following items:\n3 shirts @ shs 20,000\n2 pairs of trousers @ shs 32,400\n1 hat @ shs 4,500 and\n1 belt @ shs 3,000. Write an invoice of these items.",
    "Invoice Total $= 132,300\\text{ shs}$",
    "Shirts: $60,000$; Trousers: $64,800$; Hat: $4,500$; Belt: $3,000$. Total $= 132,300\\text{ shs}$."
  ],
  [
    "Chapter 7: Financial Mathematics",
    "Financial mathematics revision",
    "Ch.7 Revision exercise Q6",
    "On 9th January, 2025, Thomas bought the following items:\n1 pair of shoes @ shs 14,000\n3 pairs of khanga @ shs 12,000\n3 pairs of socks @ shs 1,500\n2 tins of shoe polish @ shs 2,000 and\n2 airtime vouchers @ shs 1,000. If he had 90,000 shillings, how much money did he remain with?",
    "Balance $= 29,500\\text{ shillings}$ (Total spent $= 60,500\\text{ shs}$)",
    "Items: $14,000 + 36,000 + 4,500 + 4,000 + 2,000 = 60,500$. Balance $= 90,000 - 60,500 = 29,500\\text{ shs}$."
  ],
  [
    "Chapter 7: Financial Mathematics",
    "Financial mathematics revision",
    "Ch.7 Revision exercise Q7",
    "On 14th May, 2025 Kabibi was given 20,000 shillings by her sister to buy the following requirements:\n2 bathing soaps @ shs 800\n3 washing soaps @ shs 250\n3 airtime vouchers @ shs 1,000\n1 tube of toothpaste @ shs 1,500\n(a) write an invoice of these items\n(b) find the remaining amount of money.",
    "(a) Invoice Total $= 6,850\\text{ shs}$; (b) Remaining $= 13,150\\text{ shs}$",
    "Items: $1,600 + 750 + 3,000 + 1,500 = 6,850$. Remaining $= 20,000 - 6,850 = 13,150\\text{ shs}$."
  ],
  [
    "Chapter 7: Financial Mathematics",
    "Financial mathematics revision",
    "Ch.7 Revision exercise Q8",
    "On 22nd December, 2025 Mwajuma bought the following items:\n3 kilograms of flour @ shs 1,200\n5 litres of cooking oil @ shs 1,500\n10 kilograms of sugar @ shs 2,000 and\n3 packets of salt @ shs 500.\n(a) write an invoice of these items\n(b) if Mwajuma had 50,000 shillings, how much money did she remain with?",
    "(a) Invoice Total $= 32,600\\text{ shs}$; (b) Balance $= 17,400\\text{ shs}$",
    "Items: $3,600 + 7,500 + 20,000 + 1,500 = 32,600$. Balance $= 50,000 - 32,600 = 17,400\\text{ shs}$."
  ],
  [
    "Chapter 7: Financial Mathematics",
    "Financial mathematics revision",
    "Ch.7 Revision exercise Q9",
    "Write an invoice of the following purchases done by a farmer on 2nd September, 2025:\n20 kg seeds of maize @ shs 2,000\n12 kg seeds of beans @ shs 2,000\n12 kg seeds of pumpkin @ shs 500\n2 pairs of gumboots @ shs 12,000 and\n3 hoes @ shs 8,000. How much money was paid for purchases?",
    "Total paid $= 118,000\\text{ shillings}$",
    "Items: $40,000 + 24,000 + 6,000 + 24,000 + 24,000 = 118,000\\text{ shs}$."
  ],
  [
    "Chapter 7: Financial Mathematics",
    "Financial mathematics revision",
    "Ch.7 Revision exercise Q10",
    "On 2nd January, 2025, an entrepreneur sold a variety of fruits as follows:\n50 mangoes @ shs 500\n10 watermelons @ shs 2,000\n20 pineapples @ shs 1,000\n3 bunches of bananas @ shs 15,000\n70 avocados @ shs 800 and\n30 oranges @ shs 200. How much money did the entrepreneur get?",
    "Total earned $= 172,000\\text{ shillings}$",
    "Sales: $25,000 + 20,000 + 20,000 + 45,000 + 56,000 + 6,000 = 172,000\\text{ shs}$."
  ]
];

function buildMathStd5Distractors(
  topic: string,
  answer: string,
  idx: number
): [string, string, string] {
  const numMatch = answer.match(/^\$?(-?\d+(?:\.\d+)?)\$?$/);
  if (numMatch) {
    const val = parseFloat(numMatch[1]);
    if (!Number.isNaN(val)) {
      const a = Math.round((val + 2) * 1000) / 1000;
      const b = Math.round((val + 5) * 1000) / 1000;
      const c = Math.round(Math.abs(val - 1 || val + 10) * 1000) / 1000;
      return [`$${a}$`, `$${b}$`, `$${c}$`];
    }
  }
  if (topic.includes('Chapter 1')) {
    const pool = [
      '$12\text{ km}\quad 450\text{ m}$ (forgetting to carry into the larger unit)',
      '$4\text{ kg}\quad 200\text{ g}$ (regrouping by $100$ instead of $1,000$)',
      '$18\text{ L}\quad 50\text{ mL}$ (omitting remainder conversion)',
      '$6\text{ m}\quad 25\text{ cm}$ (dividing only the first unit column)',
    ];
    return [pool[idx % 4], pool[(idx + 1) % 4], pool[(idx + 2) % 4]];
  }
  if (topic.includes('Chapter 2')) {
    const pool = [
      '$154\text{ cm}^2$ (using diameter instead of radius)',
      '$88\text{ cm}$ (forgetting the factor $2$ in $2\pi r$)',
      '$314\text{ cm}^2$ (adding instead of subtracting inner area)',
      '$44\text{ m}$ (computing semi-circumference without straight edges)',
    ];
    return [pool[idx % 4], pool[(idx + 1) % 4], pool[(idx + 2) % 4]];
  }
  if (topic.includes('Chapter 3')) {
    const pool = [
      '$2, 4, 6, 9$ (including an odd composite number)',
      '$1, 3, 5, 15$ (listing factors instead of multiples)',
      '$\text{GCF} = 1, \text{LCM} = 12$',
      '$2 \times 3 \times 7$ (missing a repeated prime factor)',
    ];
    return [pool[idx % 4], pool[(idx + 1) % 4], pool[(idx + 2) % 4]];
  }
  if (topic.includes('Chapter 4')) {
    const pool = [
      '$\frac{5}{12}$ (adding denominators directly)',
      '$2\frac{3}{8}$ (forgetting to borrow $1$ from the whole number)',
      '$1\frac{1}{4}$ (not reducing the fraction to lowest terms)',
      '$\frac{7}{10}$ (using the wrong common denominator)',
    ];
    return [pool[idx % 4], pool[(idx + 1) % 4], pool[(idx + 2) % 4]];
  }
  if (topic.includes('Chapter 5')) {
    const pool = [
      '$0.025$ (misplacing the decimal point by one place)',
      '$12.5$ (forgetting to shift decimal places in division)',
      '$\frac{3}{20}$ (dividing by $10$ instead of $100$)',
      '$1.45$ (rounding prematurely)',
    ];
    return [pool[idx % 4], pool[(idx + 1) % 4], pool[(idx + 2) % 4]];
  }
  if (topic.includes('Chapter 6')) {
    const pool = [
      '$x = 0$ (sign error when moving terms across the equals sign)',
      '$6ab$ (combining unlike algebraic terms)',
      '$2n$ (forgetting to add exponents when multiplying variables)',
      '$y = 12$ (multiplying instead of dividing both sides)',
    ];
    return [pool[idx % 4], pool[(idx + 1) % 4], pool[(idx + 2) % 4]];
  }
  const pool = [
    '$25,000\text{ shillings}$ (subtracting instead of adding items)',
    '$15\%$ (dividing profit by selling price instead of buying price)',
    '$48,000\text{ shillings}$ (omitting one item from the invoice)',
    '$10,500\text{ shillings}$ (miscalculating the remaining balance)',
  ];
  return [pool[idx % 4], pool[(idx + 1) % 4], pool[(idx + 2) % 4]];
}

export const MATH_STD5_BANK: ExtractedTextbookExerciseSeed[] = MATH_STD5_TUPLES.map(
  ([topic, subTopic, exerciseRef, questionText, correctAnswer, explanation], idx) => {
    const distractors = buildMathStd5Distractors(topic, correctAnswer, idx);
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
      id: `math_std5_2023_${idx + 1}`,
      cls: 'Standard 5',
      subject: 'Hisabati (Mathematics)',
      topic,
      subTopic,
      exerciseRef,
      textbookTitle: MATH_STD5_TEXTBOOK_TITLE,
      question: questionText.startsWith('[') ? questionText : `[${exerciseRef}] ${questionText}`,
      options: orderedOptions,
      correctIndex,
      explanation: `${correctAnswer} — ${explanation}`,
      hint: explanation,
      isMultipleChoice: false,
    };
  }
);
