/**
 * Shared TIE Competence-Based Curriculum (CBC) lesson-sized Specific Learning Activity
 * decomposition engine.
 *
 * Pedagogical rule:
 * - In Tanzania's TIE Scheme of Work & Lesson Plan system, each Lesson Plan covers at most
 *   1 single period (40 min) or 1 double period (80 min = 2 periods max).
 * - Therefore, every Specific Learning Activity row in a Scheme of Work (and selectable item
 *   in the Lesson Plan Generator) should carry ONLY 1 or 2 periods — never 4, 6, 8, or 16+.
 */

export interface LessonSizedSpecificActivity {
  /** 1-based lesson index within this Main Learning Activity. */
  lessonIndex: number;
  /** Numbered Specific Learning Activity text (e.g. "i. ..."). */
  text: string;
  /** Exact number of periods for this lesson: always 1 (40 min) or 2 (80 min). */
  periods: 1 | 2;
  /** Recommended lesson duration in minutes (40 or 80). */
  durationMinutes: 40 | 80;
}

export function toRomanLower(num: number): string {
  const n = Math.max(1, Math.floor(num));
  const pairs: Array<[number, string]> = [
    [100, 'c'],
    [90, 'xc'],
    [50, 'l'],
    [40, 'xl'],
    [10, 'x'],
    [9, 'ix'],
    [5, 'v'],
    [4, 'iv'],
    [1, 'i'],
  ];
  let rem = n;
  let out = '';
  for (const [val, sym] of pairs) {
    while (rem >= val) {
      out += sym;
      rem -= val;
    }
  }
  return out;
}

/**
 * Splits a weekly or block period count into realistic single (1p = 40m) and double (2p = 80m)
 * classroom lesson slots. Example:
 * - 1 -> [1]
 * - 2 -> [2]
 * - 3 -> [2, 1]
 * - 4 -> [2, 2]
 * - 5 -> [2, 2, 1]
 * - 6 -> [2, 2, 2]
 */
export function splitPeriodsIntoLessonSlots(totalPeriods: number): Array<1 | 2> {
  const safe = Math.max(1, Math.round(totalPeriods));
  const slots: Array<1 | 2> = [];
  let rem = safe;
  while (rem >= 2) {
    slots.push(2);
    rem -= 2;
  }
  if (rem === 1) {
    slots.push(1);
  }
  return slots;
}

/**
 * Splits raw syllabus specActs strings into individual base items, removing leading numbering.
 */
export function extractBaseSpecificParts(specActs: string[]): string[] {
  const parts: string[] = [];
  for (const raw of specActs) {
    const lines = String(raw || '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    for (const line of lines) {
      parts.push(line);
    }
  }
  return parts.length > 0 ? parts : [''];
}

function stripLeadingMarker(text: string): string {
  return String(text || '')
    .trim()
    .replace(/^[ivxlcdm]+\.\s*/i, '')
    .replace(/^\([a-z0-9]+\)\s*/i, '')
    .replace(/^\d+\.\s*/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripTrailingPeriod(text: string): string {
  return text.replace(/\.+$/, '').trim();
}

function lowerFirstPreservingAcronyms(text: string): string {
  if (!text) return '';
  if (/^[A-Z]{2,}/.test(text)) return text;
  return text.charAt(0).toLowerCase() + text.slice(1);
}

/**
 * Extracts clean focus noun phrase by removing common leading English/Swahili syllabus verbs
 * so secondary lesson phases read naturally without double verbs.
 */
function extractFocusPhrase(cleanSentence: string, isSwahili: boolean): string {
  const noDot = stripTrailingPeriod(cleanSentence);
  if (isSwahili) {
    const stripped = noDot
      .replace(
        /^(kuwaongoza wanafunzi\s+)?(ku[a-z']+\s+(juu ya|kuhusu|kwa|katika|namna ya|jinsi ya)\s+|ku[a-z']+\s+)/i,
        ''
      )
      .trim();
    return stripped.length >= 6 ? lowerFirstPreservingAcronyms(stripped) : lowerFirstPreservingAcronyms(noDot);
  }

  let stripped = noDot
    .replace(
      /^(guide students (to|through)\s+|in manageable groups,?\s*)?/i,
      ''
    )
    .replace(
      /^use\s+[^,.;]{3,40}?\s+to\s+/i,
      ''
    )
    .replace(
      /^(analyse|analyze|examine|explore|study)\s+(group\s+)?scenarios?\s+showing\s+[^,.;]{3,55}?\s+to\s+/i,
      ''
    )
    .replace(
      /^(explain|describe|identify|analyse|analyze|discuss|demonstrate|perform|apply|evaluate|assess|compare|contrast|classify|calculate|compute|solve|construct|prepare|write|read|listen to|speak|use|create|design|develop|investigate|examine|explore|interpret|justify|illustrate|carry out|play|relate|outline|state|define|differentiate|distinguish|determine|measure|observe|draw|sketch|form|pronounce|narrate|participate in|conduct|present|search for|brainstorm|practise|practice|role-play|debate|dramatise|dramatize|simulate|summarise|summarize|compile|record|collect|verify|test|check|predict|select|choose|match|organise|organize|plan|visit|watch|share|reflect on|derive)\s+/i,
      ''
    )
    .replace(/^(in manageable groups,?\s*|on\s+|about\s+|through\s+|how to\s+)/i, '')
    .replace(/^(and engage in guided practice\s+|and practise\s+|and practice\s+)/i, '')
    .trim();

  if (stripped.length < 6) {
    stripped = noDot;
  }
  return lowerFirstPreservingAcronyms(stripped);
}

/**
 * Extracts explicit sub-aspects listed inside parentheses or semicolons when present,
 * e.g. "(meaning, importance and practice)" -> ["meaning", "importance", "practice"]
 * or "(football and track events)" -> ["football", "track events"].
 */
function extractNaturalSubAspects(cleanText: string): { stem: string; aspects: string[] } | null {
  // 1. Check semicolon-separated distinct clauses
  if (cleanText.includes(';')) {
    const semiParts = cleanText
      .split(';')
      .map((s) => s.trim().replace(/^and\s+/i, '').replace(/\.$/, ''))
      .filter((s) => s.length >= 5);
    if (semiParts.length >= 2 && semiParts.length <= 6) {
      return { stem: '', aspects: semiParts };
    }
  }

  // 2. Check trailing parenthetical list like "... (meaning, importance and practice)"
  const parenMatch = cleanText.match(/^(.*?)\s*\(([^()]{6,120})\)\.?$/);
  if (parenMatch) {
    const stem = parenMatch[1].trim();
    const inner = parenMatch[2].trim();
    // Skip pure abbreviation or "e.g., ..." examples unless clean aspect list
    if (!/^(e\.g\.|i\.e\.|mfano|k\.m\.)/i.test(inner) && stem.length >= 12) {
      const normalized = inner
        .replace(/;\s*optional\s+/gi, ', ')
        .replace(/;\s*/g, ', ')
        .replace(/\s+(and|or|na|au)\s+/gi, ', ');
      const items = normalized
        .split(',')
        .map((s) => s.trim())
        .filter((s) => s.length >= 3 && s.length <= 45);
      if (items.length >= 2 && items.length <= 5) {
        return { stem, aspects: items };
      }
    }
  }

  return null;
}

function buildEnglishPhasedLessons(cleanBase: string, count: number, partOffset = 0): string[] {
  const baseNoDot = stripTrailingPeriod(cleanBase);
  const focus = extractFocusPhrase(cleanBase, false);

  if (count <= 1) {
    return [baseNoDot];
  }

  // Check if the syllabus activity itself lists concrete sub-aspects (e.g. meaning, importance, practice)
  const extracted = extractNaturalSubAspects(baseNoDot);
  if (extracted && extracted.aspects.length >= 2) {
    if (!extracted.stem) {
      return distributeLessonsAcrossItems(extracted.aspects, count, false);
    }
    const stemFocus = extractFocusPhrase(extracted.stem, false);
    if (count === extracted.aspects.length) {
      return extracted.aspects.map((asp) => `${extracted.stem}: focus on ${asp}`);
    }
    if (count === extracted.aspects.length + 1) {
      return [
        ...extracted.aspects.map((asp) => `${extracted.stem}: focus on ${asp}`),
        `Apply and assess mastery of ${stemFocus} through guided practical/group tasks`,
      ];
    }
    if (count > extracted.aspects.length) {
      const aspectSubTargets = extracted.aspects.map(
        (asp) => `${extracted.stem} (${asp})`
      );
      return distributeLessonsAcrossItems(aspectSubTargets, count, false);
    }
  }

  if (count === 2) {
    const pairStyles: Array<[string, string]> = [
      [
        `${baseNoDot} — meaning, key terms, and core principles`,
        `Apply ${focus} through guided group tasks and structured exercises`,
      ],
      [
        `${baseNoDot} — worked examples and step-by-step demonstration`,
        `Practise and verify ${focus} through hands-on activities and peer review`,
      ],
      [
        `${baseNoDot} — core features and real-life connections`,
        `Solve applied problems on ${focus} and complete a formative check`,
      ],
      [
        `${baseNoDot} — foundational concepts and analysis`,
        `Demonstrate competence in ${focus} through practical tasks and reflection`,
      ],
    ];
    return pairStyles[partOffset % pairStyles.length];
  }

  if (count === 3) {
    const tripleStyles: Array<[string, string, string]> = [
      [
        `${baseNoDot} — introduction, key concepts, and core principles`,
        `Demonstrate and practise ${focus} using guided examples and group activities`,
        `Apply ${focus} to real-life tasks and complete formative assessment`,
      ],
      [
        `${baseNoDot} — foundational definitions and everyday context`,
        `Investigate procedures and worked cases of ${focus} in pairs`,
        `Synthesize and evaluate ${focus} through practical outputs and feedback`,
      ],
      [
        `${baseNoDot} — core structure, rules, and principles`,
        `Conduct guided practice and peer collaboration on ${focus}`,
        `Solve novel applied challenges on ${focus} with formative review`,
      ],
    ];
    return tripleStyles[partOffset % tripleStyles.length];
  }

  if (count === 4) {
    return [
      `${baseNoDot} — meaning, foundational concepts, and significance`,
      `Analyse key components, principles, and worked examples of ${focus}`,
      `Perform guided group/practical tasks to practise ${focus}`,
      `Consolidate and assess mastery of ${focus} through applied exercises and feedback`,
    ];
  }

  const progressiveTemplates = [
    `${baseNoDot} — foundational concepts, definitions, and overview`,
    `Explore core principles, structure, and rules related to ${focus}`,
    `Demonstrate step-by-step procedures and guided examples on ${focus}`,
    `Conduct guided group practice and peer collaboration on ${focus}`,
    `Apply ${focus} to structured problem-solving and real-world scenarios`,
    `Perform hands-on practical/skill drills to strengthen competence in ${focus}`,
    `Create outputs, presentations, or applied tasks demonstrating ${focus}`,
    `Review challenging areas and conduct formative assessment on ${focus}`,
  ];

  if (count <= progressiveTemplates.length) {
    const out: string[] = [progressiveTemplates[0]];
    const innerNeeded = count - 2;
    const innerPool = progressiveTemplates.slice(1, progressiveTemplates.length - 1);
    for (let i = 0; i < innerNeeded; i += 1) {
      const idx = Math.floor((i * innerPool.length) / innerNeeded);
      out.push(innerPool[idx]);
    }
    out.push(progressiveTemplates[progressiveTemplates.length - 1]);
    return out;
  }

  const stageCycle = [
    (s: number) => `${baseNoDot} — Session ${s}: concept exploration & guided demonstration`,
    (s: number) => `Practise core techniques and guided tasks on ${focus} (Session ${s})`,
    (s: number) => `Apply ${focus} in small-group practical / problem-solving tasks (Session ${s})`,
    (s: number) => `Refine skills and conduct peer/formative check on ${focus} (Session ${s})`,
  ];
  const results: string[] = [];
  for (let i = 0; i < count; i += 1) {
    if (i === 0) {
      results.push(`${baseNoDot} — foundational overview, principles, and safety/rules`);
    } else if (i === count - 1) {
      results.push(`Conduct comprehensive practical/formative assessment and reflection on ${focus}`);
    } else {
      const fn = stageCycle[(i - 1) % stageCycle.length];
      results.push(fn(i));
    }
  }
  return results;
}

function buildSwahiliPhasedLessons(cleanBase: string, count: number, partOffset = 0): string[] {
  const baseNoDot = stripTrailingPeriod(cleanBase);
  const focus = extractFocusPhrase(cleanBase, true);

  if (count <= 1) {
    return [baseNoDot];
  }

  const extracted = extractNaturalSubAspects(baseNoDot);
  if (extracted && extracted.aspects.length >= 2) {
    if (!extracted.stem) {
      return distributeLessonsAcrossItems(extracted.aspects, count, true);
    }
    if (count === extracted.aspects.length) {
      return extracted.aspects.map((asp) => `${extracted.stem}: kipengele cha ${asp}`);
    }
    if (count > extracted.aspects.length) {
      const aspectSubTargets = extracted.aspects.map((asp) => `${extracted.stem} (${asp})`);
      return distributeLessonsAcrossItems(aspectSubTargets, count, true);
    }
  }

  if (count === 2) {
    const swPairs: Array<[string, string]> = [
      [
        `${baseNoDot} — utangulizi, maana na misingi mikuu`,
        `Kufanya mazoezi ya vitendo na tathmini kuhusu ${focus}`,
      ],
      [
        `${baseNoDot} — uchambuzi wa mifano na kanuni muhimu`,
        `Kutumia stadi za ${focus} katika vikundi na kutoa uwasilishaji`,
      ],
      [
        `${baseNoDot} — vipengele vikuu na muktadha wa maisha halisi`,
        `Kutatua changamoto za vitendo na kujipima kuhusu ${focus}`,
      ],
    ];
    return swPairs[partOffset % swPairs.length];
  }

  if (count === 3) {
    const swTriples: Array<[string, string, string]> = [
      [
        `${baseNoDot} — utangulizi, dhana na misingi mikuu`,
        `Kuchambua mifano na kushiriki mazoezi ya vikundi kuhusu ${focus}`,
        `Kutumia stadi za ${focus} katika mazingira halisi na kufanya tathmini`,
      ],
      [
        `${baseNoDot} — maana, muundo na umuhimu wake`,
        `Kuonesha hatua kwa hatua na kujadiliana kwa jozi kuhusu ${focus}`,
        `Kuwasilisha kazi bunifu na kufanya marudio ya upimaji juu ya ${focus}`,
      ],
    ];
    return swTriples[partOffset % swTriples.length];
  }

  if (count === 4) {
    return [
      `${baseNoDot} — utangulizi, maana na umuhimu`,
      `Kuchambua vipengele vikuu, kanuni na mifano ya ${focus}`,
      `Kufanya mazoezi ya vikundi na kazi za vitendo kuhusu ${focus}`,
      `Kuwasilisha, kuhitimisha na kufanya tathmini ya umahiri kuhusu ${focus}`,
    ];
  }

  const templates = [
    `${baseNoDot} — utangulizi, maana na misingi mikuu`,
    `Kuchambua kanuni, muundo na vipengele vikuu vya ${focus}`,
    `Kuonesha mifano ya hatua kwa hatua kuhusu ${focus}`,
    `Kufanya majadiliano ya vikundi na mazoezi ya pamoja kuhusu ${focus}`,
    `Kutumia stadi za ${focus} kutatua changamoto za mazingira halisi`,
    `Kufanya kazi za vitendo na kuimarisha umahiri katika ${focus}`,
    `Kuwasilisha matokeo ya kazi na kutoa mrejesho kuhusu ${focus}`,
    `Kufanya marudio na tathmini ya umahiri kuhusu ${focus}`,
  ];

  if (count <= templates.length) {
    const out: string[] = [templates[0]];
    const innerNeeded = count - 2;
    const innerPool = templates.slice(1, templates.length - 1);
    for (let i = 0; i < innerNeeded; i += 1) {
      const idx = Math.floor((i * innerPool.length) / innerNeeded);
      out.push(innerPool[idx]);
    }
    out.push(templates[templates.length - 1]);
    return out;
  }

  const results: string[] = [];
  for (let i = 0; i < count; i += 1) {
    if (i === 0) {
      results.push(`${baseNoDot} — utangulizi, dhana na misingi mikuu`);
    } else if (i === count - 1) {
      results.push(`Kufanya tathmini ya mwisho na marudio ya umahiri kuhusu ${focus}`);
    } else {
      const mod = (i - 1) % 3;
      if (mod === 0) {
        results.push(`Kuchambua na kuonesha mifano ya ${focus} (Kipindi cha ${i})`);
      } else if (mod === 1) {
        results.push(`Kufanya mazoezi ya vikundi na vitendo kuhusu ${focus} (Kipindi cha ${i})`);
      } else {
        results.push(`Kutumia stadi na kutoa mrejesho wa umahiri kuhusu ${focus} (Kipindi cha ${i})`);
      }
    }
  }
  return results;
}

function distributeLessonsAcrossItems(
  items: string[],
  totalLessons: number,
  isSwahili: boolean
): string[] {
  const n = items.length;
  if (n === 0) return [];
  if (totalLessons <= n) {
    return items.slice(0, totalLessons);
  }
  const base = Math.floor(totalLessons / n);
  const rem = totalLessons % n;
  const out: string[] = [];
  items.forEach((item, idx) => {
    const k = base + (idx < rem ? 1 : 0);
    const expanded = isSwahili
      ? buildSwahiliPhasedLessons(item, k, idx)
      : buildEnglishPhasedLessons(item, k, idx);
    out.push(...expanded);
  });
  return out;
}

/**
 * Generates an exact sequence of lesson-sized Specific Learning Activities matching
 * the exact array of `lessonSlots` (each slot is 1 or 2 periods).
 *
 * Guarantees:
 * - Output length === lessonSlots.length
 * - Every lesson has periods === 1 or 2 (NEVER > 2)
 * - Sum of periods === sum(lessonSlots)
 * - Clean Roman numeral numbering: i., ii., iii., iv., ...
 */
export function buildLessonSizedActivitiesForSlots(
  rawSpecActs: string[],
  lessonSlots: Array<1 | 2>,
  isSwahili: boolean
): LessonSizedSpecificActivity[] {
  const safeSlots: Array<1 | 2> = lessonSlots.length > 0 ? lessonSlots : [2];
  const baseParts = extractBaseSpecificParts(rawSpecActs).map(stripLeadingMarker).filter(Boolean);
  const parts = baseParts.length > 0 ? baseParts : [isSwahili ? 'Shughuli ya ujifunzaji' : 'Learning activity'];

  const totalLessons = safeSlots.length;
  let lessonTexts: string[] = [];

  if (totalLessons === parts.length) {
    lessonTexts = parts;
  } else if (totalLessons > parts.length) {
    lessonTexts = distributeLessonsAcrossItems(parts, totalLessons, isSwahili);
  } else {
    // Fewer lesson slots than base parts (e.g., compact/low-ppw schedule): combine adjacent parts cleanly
    const basePerSlot = Math.floor(parts.length / totalLessons);
    const rem = parts.length % totalLessons;
    let cursor = 0;
    for (let s = 0; s < totalLessons; s += 1) {
      const take = basePerSlot + (s < rem ? 1 : 0);
      const group = parts.slice(cursor, cursor + take).map(stripTrailingPeriod);
      cursor += take;
      lessonTexts.push(group.join('; '));
    }
  }

  return safeSlots.map((periods, idx) => {
    const body = stripTrailingPeriod(lessonTexts[idx] || parts[0]);
    return {
      lessonIndex: idx + 1,
      text: `${toRomanLower(idx + 1)}. ${body}`,
      periods,
      durationMinutes: periods === 1 ? 40 : 80,
    };
  });
}

/**
 * Builds lesson-sized Specific Learning Activities directly from an activity's total period budget
 * (used in the standalone Lesson Plan Generator when not opened from a specific Scheme row).
 */
export function buildLessonSizedActivitiesForPeriods(
  rawSpecActs: string[],
  totalPeriods: number,
  isSwahili: boolean,
  ppw = 4
): LessonSizedSpecificActivity[] {
  const safeTotal = Math.max(1, Math.round(totalPeriods));
  const safePpw = Math.max(1, Math.round(ppw));

  // Mirror real school timetable rhythm week-by-week (e.g., 3p/wk -> [2, 1], 4p/wk -> [2, 2])
  const slots: Array<1 | 2> = [];
  let rem = safeTotal;
  while (rem > 0) {
    const weekChunk = Math.min(rem, safePpw);
    slots.push(...splitPeriodsIntoLessonSlots(weekChunk));
    rem -= weekChunk;
  }

  return buildLessonSizedActivitiesForSlots(rawSpecActs, slots, isSwahili);
}

/**
 * Generates realistic 1–2 period lesson-sized Revision Specific Learning Activities for revision weeks.
 */
export function buildRevisionLessonActivities(
  lessonSlots: Array<1 | 2>,
  isSwahili: boolean,
  phase: number
): LessonSizedSpecificActivity[] {
  const swPhase1 = [
    'Kuwaongoza wanafunzi katika vikundi kufanya marudio ya dhana kuu za Muhula wa I na kuandaa muhtasari',
    'Kujadili mada zenye changamoto za Muhula wa I na kutatua maswali elekezi darasani',
    'Kufanya marudio ya umahiri na stadi za vitendo za Muhula wa II kwa kutumia chati na mifano',
    'Kutatua maswali ya muundo (Sehemu A na B) kwa vikundi na kutoa mrejesho wa papo kwa papo',
    'Kujadili maswali ya insha na matumizi halisi (Sehemu C) na mbinu za kujibu kwa ufasaha',
    'Kufanya jaribio fupi la marudio na kurekebisha makosa yanayojirudia',
  ];
  const swPhase2 = [
    'Kutoa maswali ya mitihani ya NECTA/TET ya miaka iliyopita (Sehemu A na B) kwa muda maalum',
    'Kufanya mjadala wa mwongozo wa usahihishaji na mbinu bora za kufaulu mtihani',
    'Kufanya zoezi la maswali ya vitendo/insha ya mitihani iliyopita na kuwasilisha majibu',
    'Kutoa mtihani wa majaribio wa muda maalum na kusimamia tathmini ya wanafunzi',
    'Kuchambua matokeo ya mtihani wa majaribio na kutoa marekebisho kwa maeneo yenye upungufu',
    'Kukamilisha kliniki ya maswali na majibu na kuimarisha utayari wa mtihani',
  ];
  const enPhase1 = [
    'Guide students in groups to review core Term I competences and prepare summary mind-maps',
    'Address challenging Term I concepts through guided worked examples and Q&A clinics',
    'Review Term II key competences and practical skills using revision charts and models',
    'Solve structured past examination questions (Sections A & B) with peer discussion',
    'Practise applied and essay-type questions (Section C) focusing on clear reasoning',
    'Administer a short diagnostic revision quiz and provide targeted feedback',
  ];
  const enPhase2 = [
    'Administer timed NECTA/TIE past paper questions (Sections A & B) under exam conditions',
    'Guide marking-scheme review and examiner-tip discussions on common mistakes',
    'Practise practical/applied past paper tasks in groups and present solutions',
    'Conduct a timed mock practice session covering mixed syllabus competences',
    'Analyse mock performance and deliver targeted remediation on weak areas',
    'Hold a final Q&A readiness clinic to consolidate key concepts and exam confidence',
  ];

  const pool = isSwahili
    ? phase === 1
      ? swPhase1
      : swPhase2
    : phase === 1
    ? enPhase1
    : enPhase2;

  return lessonSlots.map((periods, idx) => ({
    lessonIndex: idx + 1,
    text: `${toRomanLower(idx + 1)}. ${pool[idx % pool.length]}`,
    periods,
    durationMinutes: periods === 1 ? 40 : 80,
  }));
}
