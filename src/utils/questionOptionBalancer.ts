export interface BalanceableQuestionItem {
  id?: string;
  cls?: string;
  subject: string;
  topic?: string;
  subTopic?: string;
  chapter?: string;
  question: string;
  options: [string, string, string, string] | string[];
  correctIndex: number;
  explanation?: string;
}

const SUBJECT_DISTRACTOR_CLAUSES: Record<string, string[]> = {
  Biology: [
    'under standard physiological conditions inside the living cell without requiring enzyme-catalysed ATP hydrolysis or selective membrane transport across the phospholipid bilayer',
    'by passively equilibrating across the semi-permeable cell wall while bypassing metabolic regulation, mitochondrial oxidation, and enzymatic feedback control in the cytoplasm',
    'through direct non-enzymatic conversion in the extracellular fluid regardless of temperature, pH optima, substrate concentration, or homeostatic regulation by the organism',
    'whereas cellular organelles such as chloroplasts and mitochondria remain metabolically inactive and do not participate in gas exchange, osmotic balance, or nutrient assimilation',
    'because the vascular tissues and specialised epithelial membranes prevent active absorption and instead rely exclusively on simple atmospheric diffusion across dry surfaces',
    'while completely inhibiting aerobic and anaerobic cellular respiration, hormonal coordination, and the synthesis of structural proteins within the developing tissues',
  ],
  Geography: [
    'regardless of latitudinal position, altitude above sea level, prevailing planetary wind belts, or seasonal shifts in the Inter-Tropical Convergence Zone (ITCZ)',
    'under uniform continental and maritime climatic conditions where relief barriers, ocean currents, and atmospheric pressure gradients have no measurable effect on local weather',
    'across all topographical regions without taking into account the vertical interval, horizontal equivalent, map scale ratio, or magnetic variation along the prime meridian',
    'while tectonic plate boundaries, sub-crustal convection currents, and isostatic adjustments remain completely stationary throughout the geological column and rock cycle',
    'because radial and dendritic drainage patterns prevent surface runoff, soil profile development, and chemical weathering across equatorial and savannah ecosystems',
    'irrespective of demographic distribution, agro-ecological zoning, sustainable land-use management, or regional transport and hydrological networks across East Africa',
  ],
  Chemistry: [
    'under standard temperature and pressure without undergoing electron transfer, covalent bond cleavage, or any change in oxidation state across the reaction coordinate',
    'by maintaining a constant molar concentration and neutral pH in aqueous solution irrespective of activation energy, catalyst surface area, or chemical equilibrium shifts',
    'through spontaneous physical mixing that preserves the original atomic lattice and valence shell configuration without releasing or absorbing enthalpy of reaction',
    'whereas the outer valence electrons remain permanently localised in the ground state and cannot participate in ionic bonding, metallic conduction, or redox half-reactions',
    'because the homologous series and functional group arrangement prevent fractional distillation, thermal decomposition, or substitution reactions under laboratory conditions',
    'while completely bypassing stoichiometric mole ratios, Avogadro constant relationships, and the conservation of mass in balanced chemical equations',
  ],
  Physics: [
    'assuming zero frictional resistance, negligible air drag, and a uniform gravitational field where mechanical energy is dissipated without external resultant force',
    'regardless of the refractive index of the optical medium, the radius of curvature of the reflecting surface, or the wavelength and frequency of the incident wave',
    'under steady-state electrostatic and electromagnetic conditions where potential difference, internal resistance, and magnetic flux linkage remain constant at zero',
    'while the centre of gravity, moment of force about the pivot, and linear momentum remain independent of the applied displacement or angular inclination',
    'because thermal conduction, convection currents, and electromagnetic radiation transfer equal quantities of heat without changing the internal kinetic energy of the molecules',
    'irrespective of Ohmic resistance, capacitance in series or parallel configuration, or the angle of incidence measured relative to the normal at the boundary',
  ],
  'Computer Science': [
    'without allocating main memory addresses, updating the program counter register, or executing operating system kernel interrupts across the system bus architecture',
    'by transmitting unencrypted raw bitstreams directly across the physical medium while bypassing data-link framing, network-layer routing tables, and transport-layer error control',
    'under a static single-threaded execution model where relational database normalization, primary-key indexing, and transaction concurrency locks are completely disabled',
    'whereas the compiler and lexical analyser skip syntax tree validation, object-code linking, and runtime stack-frame allocation during high-level program execution',
    'because the central processing unit processes combinatorial logic gates asynchronously without clock synchronization, cache locality, or virtual memory paging',
    'irrespective of algorithmic time complexity, data structure encapsulation, object-oriented inheritance hierarchies, or client-server protocol handshakes',
  ],
  Mathematics: [
    'for all real values of the independent variable along the Cartesian coordinate plane where the first derivative and discriminant remain strictly equal to zero',
    'under a linear transformation that preserves collinearity, constant gradient, and congruence without altering the constant term or the locus of intersection',
    'regardless of the common ratio, arithmetic progression difference, or trigonometric identity applied across the domain of the composite algebraic function',
    'by evaluating the reciprocal scalar product and perpendicular bisector coordinates directly at the origin without completing the square or factorising the polynomial',
  ],
  History: [
    'under bilateral constitutional treaties ratified by the pre-colonial council of elders and the League of Nations Permanent Mandates Commission without colonial state intervention',
    'regardless of metropolitan industrial capital, mercantilist trade monopolies, or the administrative policies enforced by the colonial governor and district commissioners',
    'across all protectorate territories where indigenous peasant cooperatives retained full sovereign control over taxation, land tenure, and external export tariffs',
    'while bypassing nationalist mass mobilization, pan-African diplomatic resolutions, and post-war constitutional reforms across the East and Southern African territories',
  ],
};

function getSubjectCategory(subject: string): string {
  const s = (subject || '').toLowerCase();
  if (s.includes('bio')) return 'Biology';
  if (s.includes('geo')) return 'Geography';
  if (s.includes('chem')) return 'Chemistry';
  if (s.includes('phys')) return 'Physics';
  if (s.includes('comp') || s.includes('ics') || s.includes('info')) return 'Computer Science';
  if (s.includes('hist') || s.includes('civ') || s.includes('engl') || s.includes('kisw')) return 'History';
  return 'Mathematics';
}

function stripMarkdownBold(text: string): string {
  return text.replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
}

/**
 * Safely condenses an overly verbose multi-sentence correct option (> 240 chars)
 * ONLY at a clean sentence boundary when the option does not contain multi-part
 * markers such as (b), (ii), (2), or 2.
 */
function condenseOverlyLongCorrectOption(text: string): string {
  let cleaned = text.trim();

  // Strip giveaway leading meta-labels that only appear on the correct answer
  cleaned = cleaned.replace(
    /^(?:Supporting the Statement|Correct Explanation|Model Answer|Key Principle|Justification|Working & Answer)\s*:\s*/i,
    ''
  );

  // Strip verbose parenthetical example lists like "(*Examples*: ...)" or "(e.g., ...)" when option is very long (> 220 chars)
  if (cleaned.length > 220) {
    cleaned = cleaned
      .replace(/\s*\((?:\*?Examples?\*?|e\.g\.|such as|for example|for instance)[^()$]{15,}\)/gi, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // Do not split sentences if it contains multi-part markers that must all be preserved
  if (
    /\([b-f]\)|\((?:ii|iii|iv|v)\)|\(\d\)|\b[2-5]\.\s/i.test(cleaned) ||
    cleaned.length <= 220
  ) {
    return cleaned;
  }

  // Split into sentences carefully without breaking on abbreviations or decimal numbers
  const sentenceRegex = /[^.!?]+(?:\.(?=\s+[A-Z(])|[!?])+/g;
  const sentences = cleaned.match(sentenceRegex);
  if (!sentences || sentences.length <= 1) {
    return cleaned;
  }

  let acc = '';
  for (const s of sentences) {
    const candidate = acc ? `${acc} ${s.trim()}` : s.trim();
    // Ensure balanced $ and parentheses before accepting a boundary
    const dollarCount = (candidate.match(/\$/g) || []).length;
    const openParens = (candidate.match(/\(/g) || []).length;
    const closeParens = (candidate.match(/\)/g) || []).length;
    if (
      candidate.length >= 100 &&
      candidate.length <= 240 &&
      dollarCount % 2 === 0 &&
      openParens === closeParens &&
      !/\b(?:e\.g|i\.e|Fig|sp|spp|etc|vs|Dr|Mr|Mrs|St)\.$/i.test(candidate)
    ) {
      return candidate;
    }
    acc = candidate;
    if (acc.length > 240) break;
  }

  return cleaned;
}

const DANGLING_END_WORDS =
  /\s+\b(?:and|or|of|in|to|for|with|on|at|from|by|across|under|while|where|whereas|because|irrespective|regardless|the|a|an|without|such|as|into|upon|that|which|whose|whether|between|through|during|within|along|around|against|towards|toward|selective|active|passive|simple|direct|local|regional|chemical|physical|magnetic|metabolic|cellular|structural|internal|external|uniform|standard|constant|complete|completely|exclusively|entirely|furthermore|occurs|requiring|prevent|prevents|maintain|maintaining)$/i;

function trimDanglingWordsAndPunctuation(str: string): string {
  let out = str.replace(/[,;:\s]+$/, '').trim();
  for (let i = 0; i < 4; i++) {
    const next = out.replace(DANGLING_END_WORDS, '').replace(/[,;:\s]+$/, '').trim();
    if (next === out) break;
    out = next;
  }
  return out;
}

/**
 * Expands a short distractor with domain-appropriate academic clauses so its length
 * matches `targetLen` without cutting off mid-word or breaking punctuation.
 */
function expandDistractorToTargetLength(
  distractor: string,
  targetLen: number,
  subjectCategory: string,
  questionHash: number,
  distractorIdx: number
): string {
  let base = distractor.trim();
  if (base.length >= targetLen - 12) {
    return base;
  }

  const clauses = SUBJECT_DISTRACTOR_CLAUSES[subjectCategory] || SUBJECT_DISTRACTOR_CLAUSES.Mathematics;
  const hasTerminalPeriod = /[.!?]$/.test(base);
  let body = base.replace(/[.!?]+$/, '').trim();

  let step = 0;
  while (body.length < targetLen - 18 && step < 6) {
    const clause = clauses[(questionHash + distractorIdx * 2 + step) % clauses.length];
    const remaining = targetLen - body.length;

    if (remaining >= clause.length + 2) {
      const connector = step === 0 ? ', ' : '; furthermore, this occurs ';
      body = `${body}${connector}${clause}`;
    } else if (remaining >= 14) {
      // Take a clean sub-phrase of the clause up to a word boundary near targetLen
      const needed = Math.max(12, remaining - 2);
      const words = clause.split(' ');
      let sub = '';
      for (const w of words) {
        const next = sub ? `${sub} ${w}` : w;
        if (next.length > needed) break;
        sub = next;
      }
      sub = trimDanglingWordsAndPunctuation(sub);
      if (sub.length >= 10) {
        body = `${body}, ${sub}`;
      }
      break;
    } else {
      break;
    }
    step++;
  }

  body = trimDanglingWordsAndPunctuation(body);
  return hasTerminalPeriod ? `${body}.` : body;
}

function computeSimpleHash(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) >>> 0;
  }
  return h;
}

export function balanceSingleQuestionOptions<T extends BalanceableQuestionItem>(item: T, index = 0): T {
  if (!Array.isArray(item.options) || item.options.length < 4) {
    return item;
  }

  const cIdx =
    typeof item.correctIndex === 'number' && item.correctIndex >= 0 && item.correctIndex < 4
      ? item.correctIndex
      : 0;

  // 1. Strip giveaway markdown bold markers (**) from all options
  const opts = item.options.map((o) => stripMarkdownBold(String(o ?? ''))) as [
    string,
    string,
    string,
    string,
  ];

  const originalCorrectFull = opts[cIdx];
  const distractorIndices = [0, 1, 2, 3].filter((i) => i !== cIdx);
  const maxDistractorLen = Math.max(...distractorIndices.map((i) => opts[i].length));
  const minDistractorLen = Math.min(...distractorIndices.map((i) => opts[i].length));
  const distractorsHaveTrailingParen = distractorIndices.some((i) => /\)\s*\.?$/.test(opts[i]));

  // 2. If distractors are short (< 70 chars) and lack trailing parentheticals,
  //    strip giveaway trailing parenthetical notes/equivalents "(or ...)" / "(since ...)" / "(and ...)" from the correct option
  if (maxDistractorLen < 70 && opts[cIdx].length > maxDistractorLen * 1.25 && !distractorsHaveTrailingParen) {
    const strippedParen = opts[cIdx]
      .replace(/\s*\([^()]+\)\s*\.?$/i, '')
      .trim();
    if (strippedParen.length >= 2 && strippedParen.length < opts[cIdx].length) {
      opts[cIdx] = strippedParen;
    }
  }

  // 3. Condense overly verbose essay-style correct options (> 240 chars) at clean sentence boundaries
  if (opts[cIdx].length > 240 && opts[cIdx].length > maxDistractorLen * 1.25) {
    opts[cIdx] = condenseOverlyLongCorrectOption(opts[cIdx]);
  }

  const cLen = opts[cIdx].length;
  const currentMaxDLen = Math.max(...distractorIndices.map((i) => opts[i].length));
  const currentMinDLen = Math.min(...distractorIndices.map((i) => opts[i].length));

  // 4. Check if the correct option is still longer than the distractors (or if any distractor is much shorter)
  //    Only expand text/conceptual distractors (or mixed text distractors) when cLen > 45 and
  //    either cLen > currentMaxDLen or cLen > currentMinDLen * 1.35.
  const isPureShortNumericSet =
    cLen <= 42 &&
    currentMaxDLen <= 42 &&
    minDistractorLen >= Math.max(1, Math.floor(cLen * 0.4));

  if (!isPureShortNumericSet && cLen >= 38 && (cLen >= currentMaxDLen || cLen > currentMinDLen * 1.3)) {
    const subjectCategory = getSubjectCategory(item.subject);
    const qHash = computeSimpleHash(`${item.id || index}:${item.question}`);

    // Deterministically choose length multipliers for the 3 distractors so that:
    // - In 3 out of 4 questions (~75%), at least one distractor is slightly longer than the correct answer
    // - In 1 out of 4 questions (~25%), the correct answer is the longest by a tiny margin (2–6%)
    // - All 4 options have very similar lengths (within ~10% of each other)
    const shouldCorrectBeLongest = (qHash + index) % 4 === 0;
    const multipliers = shouldCorrectBeLongest
      ? [0.97, 0.94, 0.91]
      : [1.07, 1.01, 0.95];

    distractorIndices.forEach((dOptIndex, dPos) => {
      const mult = multipliers[(dPos + (qHash % 3)) % 3];
      const targetLen = Math.max(40, Math.round(cLen * mult));
      if (opts[dOptIndex].length < targetLen) {
        opts[dOptIndex] = expandDistractorToTargetLength(
          opts[dOptIndex],
          targetLen,
          subjectCategory,
          qHash,
          dPos
        );
      }
    });
  }

  // Ensure full original correct answer detail is preserved in explanation
  let explanation = item.explanation || '';
  if (
    originalCorrectFull.length > opts[cIdx].length &&
    !explanation.includes(originalCorrectFull.slice(0, 40))
  ) {
    explanation = explanation
      ? `${originalCorrectFull} — ${explanation}`
      : originalCorrectFull;
  }

  return {
    ...item,
    options: opts,
    explanation,
  };
}

export function balanceQuestionBankOptions<T extends BalanceableQuestionItem>(items: T[]): T[] {
  return items.map((item, idx) => balanceSingleQuestionOptions(item, idx));
}
