import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ALL_SYLLABI,
  TieAtomicActivity,
  TieEducationLevel,
  TieFormKey,
  TiePrimaryMedium,
  TieSubjectKey,
  getPrimaryMediumForSubject,
  getTieFormsForLevel,
  getTieLevelForForm,
  getTieSubjectsForLevel,
  isPrimaryForm,
  isSharedPrimarySubject,
  isSwahiliTieSubject,
  mapElimikaContextToTie,
  mapPrimarySubjectAcrossMedium,
} from '../data/tieSchemeSyllabi2027';
import { downloadDocumentFile, type DownloadResult } from '../utils/mobileFileDownload';
import {
  buildLessonSizedActivitiesForSlots,
  buildRevisionLessonActivities,
  splitPeriodsIntoLessonSlots,
} from '../utils/tieLessonBreakdown';
import { generateTieSchemePdfBytes } from '../utils/tieSchemePdf';
import type { SchemeLessonPlanLink } from './TieLessonPlanGenerator';

type RevisionMode = 'auto4' | 'auto8' | 'natural';

type CalendarSlot =
  | { type: 'banner'; text: string }
  | { type: 'week'; month: string; week: number };

type MergeableColKey =
  | 'mainComp'
  | 'specComp'
  | 'mainAct'
  | 'specAct'
  | 'month'
  | 'week'
  | 'methods'
  | 'resources'
  | 'assessment'
  | 'ref';

interface ScheduleDataRow {
  type: 'data';
  isRevision: boolean;
  actId: number | string;
  actCode?: string;
  mainComp: string;
  specComp: string;
  mainAct: string;
  specActsArray: string[];
  specAct: string;
  month: string;
  week: string;
  periods: number;
  methods: string;
  resources: string;
  assessment: string;
  ref: string;
  remarks: string;
  _spans: Record<MergeableColKey, number>;
}

type ScheduleItem = { type: 'banner'; text: string } | ScheduleDataRow;

export interface TieSchemeOfWorkGeneratorProps {
  initialClass?: string;
  initialSubject?: string;
  initialSchool?: string;
  initialTeacher?: string;
  linkedSubject?: TieSubjectKey;
  linkedForm?: TieFormKey;
  onPrepareLessonPlan?: (link: SchemeLessonPlanLink) => void;
}

const MERGE_COLS: { key: MergeableColKey; parentKey: MergeableColKey | null }[] = [
  { key: 'mainComp', parentKey: null },
  { key: 'specComp', parentKey: 'mainComp' },
  { key: 'mainAct', parentKey: 'specComp' },
  { key: 'specAct', parentKey: 'mainAct' },
  { key: 'month', parentKey: null },
  { key: 'week', parentKey: 'month' },
  { key: 'methods', parentKey: 'specComp' },
  { key: 'resources', parentKey: 'specComp' },
  { key: 'assessment', parentKey: 'specComp' },
  { key: 'ref', parentKey: null },
];

function escapeHtml(text: string): string {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const SWAHILI_FORM_LABELS: Record<TieFormKey, string> = {
  'STANDARD THREE': 'DARASA LA TATU',
  'STANDARD FOUR': 'DARASA LA NNE',
  'STANDARD FIVE': 'DARASA LA TANO',
  'STANDARD SIX': 'DARASA LA SITA',
  'FORM ONE': 'KIDATO CHA KWANZA',
  'FORM TWO': 'KIDATO CHA PILI',
  'FORM THREE': 'KIDATO CHA TATU',
  'FORM FOUR': 'KIDATO CHA NNE',
  'FORM FIVE': 'KIDATO CHA TANO',
  'FORM SIX': 'KIDATO CHA SITA',
};

function buildCalendar(
  includeOrient: boolean,
  yearLabel: string,
  isSwahili = false,
  formKey?: TieFormKey
): CalendarSlot[] {
  const yr = yearLabel.trim() || '2027';
  const isALevel = formKey === 'FORM FIVE' || formKey === 'FORM SIX';

  if (isALevel) {
    const startYearNum = Number.parseInt(yr, 10);
    const nextYr = Number.isFinite(startYearNum) ? String(startYearNum + 1) : yr;
    const aMonths = isSwahili
      ? [
          'JULAI',
          'AGOSTI',
          'SEPTEMBA',
          'OKTOBA',
          'NOVEMBA',
          'DESEMBA',
          'JANUARI',
          'FEBRUARI',
          'MACHI',
          'APRILI',
          'MEI',
        ]
      : [
          'JULY',
          'AUGUST',
          'SEPTEMBER',
          'OCTOBER',
          'NOVEMBER',
          'DECEMBER',
          'JANUARY',
          'FEBRUARY',
          'MARCH',
          'APRIL',
          'MAY',
        ];
    const cal: CalendarSlot[] = [];

    if (includeOrient && formKey === 'FORM FIVE') {
      cal.push({
        type: 'banner',
        text: isSwahili
          ? `USAJILI NA MAANDALIZI YA KIDATO CHA TANO (WIKI YA 1 JULAI ${yr})`
          : `FORM V REGISTRATION & ORIENTATION (1ST WEEK OF JULY ${yr})`,
      });
    }

    for (let m = 0; m < aMonths.length; m++) {
      for (let w = 1; w <= 4; w++) {
        // July Wk 1 orientation for Form V
        if (includeOrient && formKey === 'FORM FIVE' && m === 0 && w === 1) continue;
        // Mid-Term I Break: September Week 3
        if (m === 2 && w === 3) {
          cal.push({
            type: 'banner',
            text: isSwahili
              ? `MTIHANI WA KATI YA MUHULA WA KWANZA NA LIKIZO FUPI (SEPTEMBA ${yr})`
              : `FIRST-TERM MID-TERM ASSESSMENT & BREAK (SEPTEMBER ${yr})`,
          });
          continue;
        }
        // Terminal Exams & Holiday: December Weeks 1-4
        if (m === 5) {
          if (w === 1) {
            cal.push({
              type: 'banner',
              text: isSwahili
                ? `MTIHANI WA MUHULA WA KWANZA NA LIKIZO (DESEMBA ${yr})`
                : `TERMINAL EXAMINATIONS & FIRST-TERM HOLIDAY (DECEMBER ${yr})`,
            });
          }
          continue;
        }
        // Opening week in Jan (Wk 1 travel/opening)
        if (m === 6 && w === 1) continue;
        // Mid-Term II / Form VI Mock Exams: March Week 4
        if (m === 8 && w === 4) {
          cal.push({
            type: 'banner',
            text:
              formKey === 'FORM SIX'
                ? isSwahili
                  ? `MTIHANI WA UTAMILIFU (MOCK) NA LIKIZO FUPI (MACHI – APRILI ${nextYr})`
                  : `FORM VI MOCK EXAMINATIONS & SHORT BREAK (MARCH – APRIL ${nextYr})`
                : isSwahili
                ? `MTIHANI WA KATI YA MUHULA WA PILI NA LIKIZO FUPI (MACHI – APRILI ${nextYr})`
                : `SECOND-TERM MID-TERM TEST & BREAK (MARCH – APRIL ${nextYr})`,
          });
          continue;
        }
        // Form VI stops after May Week 1 for ACSEE; Form V stops after May Week 3 for Annual Exams
        if (m === 10 && formKey === 'FORM SIX' && w >= 2) continue;
        if (m === 10 && formKey === 'FORM FIVE' && w >= 4) continue;

        cal.push({ type: 'week', month: aMonths[m], week: w });
      }
    }

    cal.push({
      type: 'banner',
      text:
        formKey === 'FORM SIX'
          ? isSwahili
            ? `MTIHANI WA TAIFA WA KIDATO CHA SITA — ACSEE (MEI ${nextYr})`
            : `ADVANCED CERTIFICATE OF SECONDARY EDUCATION EXAMINATION — ACSEE (MAY ${nextYr})`
          : isSwahili
          ? `MTIHANI WA MWISHO WA MWAKA NA LIKIZO KUU (MEI – JUNI ${nextYr})`
          : `ANNUAL EXAMINATIONS & END OF YEAR HOLIDAY (MAY – JUNE ${nextYr})`,
    });
    return cal;
  }
  const months = isSwahili
    ? [
        'JANUARI',
        'FEBRUARI',
        'MACHI',
        'APRILI',
        'MEI',
        'JUNI',
        'JULAI',
        'AGOSTI',
        'SEPTEMBA',
        'OKTOBA',
        'NOVEMBA',
      ]
    : [
        'JANUARY',
        'FEBRUARY',
        'MARCH',
        'APRIL',
        'MAY',
        'JUNE',
        'JULY',
        'AUGUST',
        'SEPTEMBER',
        'OCTOBER',
        'NOVEMBER',
      ];
  const cal: CalendarSlot[] = [];

  if (includeOrient) {
    cal.push({
      type: 'banner',
      text: isSwahili
        ? `USAJILI NA KOZI YA MAANDALIZI YA KIDATO CHA KWANZA (WIKI YA 2 JANUARI HADI WIKI YA 2 FEBRUARI ${yr})`
        : `REGISTRATION & ORIENTATION COURSE (2ND WEEK OF JANUARY TO 2ND WEEK OF FEBRUARY ${yr})`,
    });
  }

  for (let m = 0; m < months.length; m++) {
    for (let w = 1; w <= 4; w++) {
      if (includeOrient && (m === 0 || (m === 1 && w <= 2))) continue;
      if (m === 2 && w === 4) {
        cal.push({
          type: 'banner',
          text: isSwahili
            ? `MTIHANI WA KATI YA MUHULA WA KWANZA NA LIKIZO FUPI (MACHI – APRILI ${yr})`
            : `MID-TERM ASSESSMENT & MID-TERM BREAK (MARCH – APRIL ${yr})`,
        });
        continue;
      }
      if (m === 3 && w === 1) continue;
      if (m === 5) {
        if (w === 1) {
          cal.push({
            type: 'banner',
            text: isSwahili
              ? `MTIHANI WA MUHULA WA KWANZA NA LIKIZO (JUNI – JULAI ${yr})`
              : `TERMINAL EXAMINATIONS & FIRST-TERM BREAK (JUNE – JULY ${yr})`,
          });
        }
        continue;
      }
      if (m === 6 && w === 1) continue;
      if (m === 8 && w === 1) {
        cal.push({
          type: 'banner',
          text: isSwahili
            ? `MTIHANI WA KATI YA MUHULA WA PILI NA LIKIZO FUPI (SEPTEMBA ${yr})`
            : `MID-TERM TEST & MID-TERM BREAK (SEPTEMBER ${yr})`,
        });
        continue;
      }
      cal.push({ type: 'week', month: months[m], week: w });
    }
  }

  cal.push({
    type: 'banner',
    text:
      formKey === 'STANDARD SIX'
        ? isSwahili
          ? `UPIMAJI WA TAIFA WA DARASA LA SITA NA LIKIZO KUU (NOVEMBA – DESEMBA ${yr})`
          : `STANDARD VI NATIONAL ASSESSMENT & END OF YEAR HOLIDAY (NOVEMBER – DECEMBER ${yr})`
        : isSwahili
        ? `MTIHANI WA MWISHO WA MWAKA NA LIKIZO KUU (NOVEMBA – DESEMBA ${yr})`
        : `ANNUAL EXAMINATIONS & END OF YEAR HOLIDAY (NOVEMBER – DECEMBER ${yr})`,
  });
  return cal;
}

function buildRawScheduleRows(
  cal: CalendarSlot[],
  ppw: number,
  revMode: RevisionMode,
  subj: TieSubjectKey,
  formKey: TieFormKey,
  activities: TieAtomicActivity[],
  activeBook: string
): ScheduleItem[] {
  const safePpw = Math.max(1, Math.round(ppw));
  const totalWeekSlots = cal.filter((c) => c.type === 'week').length;
  const minRevWeeks = revMode === 'auto8' ? 8 : revMode === 'auto4' ? 4 : 0;
  const maxTeachingWeeks = Math.max(1, totalWeekSlots - minRevWeeks);
  const maxTeachingPeriods = maxTeachingWeeks * safePpw;
  const rawTotalPeriods = activities.reduce((s, a) => s + a.periods, 0);
  const isSw = isSwahiliTieSubject(subj);

  // Keep syllabus periods strictly FIXED whenever the syllabus fits in the teaching year.
  // Increasing periods/week NEVER fabricates extra Specific Learning Activities — it packs the
  // same syllabus lessons into fewer weeks so the teacher finishes teaching earlier.
  // Only compress proportionally when the user sets an unusually low ppw that cannot fit the year.
  const workingActs = activities.map((a, idx) => {
    let effPeriods = Math.max(1, Math.round(a.periods));
    if (rawTotalPeriods > maxTeachingPeriods && rawTotalPeriods > 0) {
      effPeriods = Math.max(1, Math.round((a.periods / rawTotalPeriods) * maxTeachingPeriods));
    }
    return { ...a, effPeriods, actId: idx };
  });

  if (rawTotalPeriods > maxTeachingPeriods) {
    let sumEff = workingActs.reduce((s, a) => s + a.effPeriods, 0);
    while (sumEff > maxTeachingPeriods) {
      let bestIdx = -1;
      for (let i = 0; i < workingActs.length; i++) {
        if (
          workingActs[i].effPeriods > 1 &&
          (bestIdx === -1 || workingActs[i].effPeriods > workingActs[bestIdx].effPeriods)
        ) {
          bestIdx = i;
        }
      }
      if (bestIdx === -1) break;
      workingActs[bestIdx].effPeriods -= 1;
      sumEff -= 1;
    }
  }

  // Build a FIXED chronological queue of 1–2 period classroom lessons strictly from the syllabus.
  interface QueuedLesson {
    act: (typeof workingActs)[number];
    text: string;
    periods: 1 | 2;
  }

  const lessonQueue: QueuedLesson[] = [];
  for (const act of workingActs) {
    const fixedSlots = splitPeriodsIntoLessonSlots(act.effPeriods);
    const lessonActivities = buildLessonSizedActivitiesForSlots(act.specActs, fixedSlots, isSw);
    for (const lesson of lessonActivities) {
      lessonQueue.push({
        act,
        text: lesson.text,
        periods: lesson.periods,
      });
    }
  }

  // Pack the fixed lesson queue chronologically into calendar weeks at `safePpw` periods/week.
  const rawItems: ScheduleItem[] = [];
  let qIdx = 0;
  let remLessonP = lessonQueue[0]?.periods ?? 0;
  let remainingQueuePeriods = lessonQueue.reduce((s, l) => s + l.periods, 0);
  let usedTeachingWeeks = 0;
  let finishSlotIdx = -1;

  for (let slotIdx = 0; slotIdx < cal.length; slotIdx++) {
    const slot = cal[slotIdx];
    if (qIdx >= lessonQueue.length) {
      break;
    }

    if (slot.type === 'banner') {
      rawItems.push({ type: 'banner', text: slot.text });
      continue;
    }

    usedTeachingWeeks += 1;
    const remainingTeachingWeekSlots = Math.max(0, maxTeachingWeeks - usedTeachingWeeks);
    const nextSlot = cal[slotIdx + 1];
    let remWeekP = safePpw;

    while (remWeekP > 0 && qIdx < lessonQueue.length) {
      // Avoid splitting a 2-period lesson across a holiday/exam banner when there is room later
      if (
        remWeekP < safePpw &&
        remWeekP === 1 &&
        remLessonP === 2 &&
        nextSlot?.type === 'banner' &&
        remainingQueuePeriods <= remainingTeachingWeekSlots * safePpw
      ) {
        break;
      }

      const currentLesson = lessonQueue[qIdx];
      const take = Math.min(remWeekP, remLessonP);
      const act = currentLesson.act;

      rawItems.push({
        type: 'data',
        isRevision: false,
        actId: act.actId,
        actCode: act.code,
        mainComp: act.mainComp,
        specComp: act.specComp,
        mainAct: act.mainAct,
        specActsArray: [currentLesson.text],
        specAct: currentLesson.text,
        month: slot.month,
        week: String(slot.week),
        periods: take,
        methods: act.methods,
        resources: act.resources,
        assessment: act.assessment,
        ref: activeBook,
        remarks: '',
        _spans: {
          mainComp: 1,
          specComp: 1,
          mainAct: 1,
          specAct: 1,
          month: 1,
          week: 1,
          methods: 1,
          resources: 1,
          assessment: 1,
          ref: 1,
        },
      });

      remWeekP -= take;
      remLessonP -= take;
      remainingQueuePeriods -= take;

      if (remLessonP <= 0) {
        qIdx += 1;
        remLessonP = lessonQueue[qIdx]?.periods ?? 0;
      }
    }

    if (qIdx >= lessonQueue.length) {
      finishSlotIdx = slotIdx;
      break;
    }
  }

  // Handle remaining calendar slots after syllabus teaching finishes
  if (finishSlotIdx >= 0 && finishSlotIdx < cal.length - 1) {
    const trailingSlots = cal.slice(finishSlotIdx + 1);
    const trailingWeekIndices: number[] = [];
    trailingSlots.forEach((slot, idx) => {
      if (slot.type === 'week') trailingWeekIndices.push(idx);
    });

    const revWeeksToEmit =
      revMode === 'natural' ? 0 : Math.min(minRevWeeks, trailingWeekIndices.length);
    const reservedRevLocalIdx = new Set<number>(
      revWeeksToEmit > 0 ? trailingWeekIndices.slice(trailingWeekIndices.length - revWeeksToEmit) : []
    );
    const earlyWeeksCount = trailingWeekIndices.length - reservedRevLocalIdx.size;

    if (earlyWeeksCount > 0) {
      rawItems.push({
        type: 'banner',
        text: isSw
          ? `MUHTASARI UMEKAMILIKA MAPEMA — WIKI ${earlyWeeksCount} ZILIZOBAKI NI ZA MARUDIO, MSAADA KWA WANAFUNZI NA MITIHANI`
          : `SYLLABUS COMPLETED EARLY — ${earlyWeeksCount} EXTRA WEEK${earlyWeeksCount === 1 ? '' : 'S'} AVAILABLE FOR REVISION, REMEDIAL TEACHING & EXAMINATIONS`,
      });
    }

    // Group trailing banners and reserved end-of-year revision weeks chronologically
    type TrailingSeg =
      | { kind: 'banner'; text: string }
      | { kind: 'revWeeks'; weeks: { month: string; week: number }[] };

    const trailingSegs: TrailingSeg[] = [];
    trailingSlots.forEach((slot, idx) => {
      if (slot.type === 'banner') {
        trailingSegs.push({ kind: 'banner', text: slot.text });
      } else if (reservedRevLocalIdx.has(idx)) {
        const last = trailingSegs[trailingSegs.length - 1];
        if (last && last.kind === 'revWeeks') {
          last.weeks.push({ month: slot.month, week: slot.week });
        } else {
          trailingSegs.push({ kind: 'revWeeks', weeks: [{ month: slot.month, week: slot.week }] });
        }
      }
    });

    const swFormName = SWAHILI_FORM_LABELS[formKey] || formKey;
    let revPhase = 1;

    for (const seg of trailingSegs) {
      if (seg.kind === 'banner') {
        rawItems.push({ type: 'banner', text: seg.text });
        continue;
      }

      const revMonthGroups: { month: string; weeks: number[] }[] = [];
      for (const wSlot of seg.weeks) {
        const lastGrp = revMonthGroups[revMonthGroups.length - 1];
        if (lastGrp && lastGrp.month === wSlot.month) {
          lastGrp.weeks.push(wSlot.week);
        } else {
          revMonthGroups.push({ month: wSlot.month, weeks: [wSlot.week] });
        }
      }

      for (const grp of revMonthGroups) {
        const isPhase1 = revPhase === 1;
        // Emit 1 concise revision row per reserved revision week (never duplicating rows as ppw increases)
        const revLessons = buildRevisionLessonActivities(
          grp.weeks.map(() => 2 as const),
          isSw,
          isPhase1 ? 1 : 2
        );

        revLessons.forEach((revLesson, rIdx) => {
          const wk = grp.weeks[rIdx];
          if (wk === undefined) return;
          rawItems.push({
            type: 'data',
            isRevision: true,
            actId: `rev_${revPhase}`,
            mainComp: isSw
              ? `Marudio ya Kina na Maandalizi ya Mtihani (${subj})`
              : `Comprehensive Revision & Examination Preparation (${subj})`,
            specComp: isSw
              ? isPhase1
                ? `Kuimarisha umahiri wa Muhula wa I na wa II katika somo la ${subj}`
                : `Kuonesha utayari wa mtihani kupitia mitihani ya NECTA/TET ya miaka iliyopita na mazoezi ya majaribio`
              : isPhase1
              ? `Consolidate mastery of Term I & Term II competences in ${subj}`
              : `Demonstrate examination readiness through NECTA/TIE past papers and timed mock drills`,
            mainAct: isSw
              ? isPhase1
                ? `(a) Kufanya marudio ya dhana kuu, stadi na mada zenye changamoto katika muhtasari wa ${swFormName}`
                : `(b) Kufanya mitihani ya miaka iliyopita, mazoezi ya muda maalum na kuchambua miongozo ya usahihishaji`
              : isPhase1
              ? `(a) Review core concepts, theories, practical skills, and challenging topics across the ${formKey} syllabus`
              : `(b) Solve past examination papers, conduct timed assessment drills, and review marking schemes`,
            specActsArray: [revLesson.text],
            specAct: revLesson.text,
            month: grp.month,
            week: String(wk),
            periods: safePpw,
            methods: isSw
              ? 'Majadiliano ya vikundi, Kujibu maswali ya mitihani iliyopita, Ufundishaji rika, Maswali na majibu'
              : 'Group discussion, Past paper problem solving, Peer teaching, Q&A clinics',
            resources: isSw
              ? `Mitihani ya ${subj} ya Miaka Iliyopita, Miongozo ya Usahihishaji, Kitabu cha Mwanafunzi TET (${swFormName}), Chati za Muhtasari`
              : `${subj} Past Examination Papers, Marking Schemes, TIE Student's Book (${formKey}), Summary Charts`,
            assessment: isSw
              ? 'Majaribio ya Marudio ya Muda Maalum, Mazoezi ya Mitihani Iliyopita, Mtihani wa Majiribio/Mwaka'
              : 'Timed Revision Tests, Past Paper Drills, Mock/Annual Exam Practice',
            ref: activeBook,
            remarks: '',
            _spans: {
              mainComp: 1,
              specComp: 1,
              mainAct: 1,
              specAct: 1,
              month: 1,
              week: 1,
              methods: 1,
              resources: 1,
              assessment: 1,
              ref: 1,
            },
          });
        });
        revPhase += 1;
      }
    }
  }

  return rawItems;
}

function applyCellMerging(scheduleItems: ScheduleItem[]): ScheduleItem[] {
  scheduleItems.forEach((item) => {
    if (item.type === 'data') {
      MERGE_COLS.forEach((c) => {
        item._spans[c.key] = 1;
      });
    }
  });

  MERGE_COLS.forEach(({ key, parentKey }) => {
    let anchorIdx = -1;
    for (let i = 0; i < scheduleItems.length; i++) {
      const row = scheduleItems[i];
      if (row.type !== 'data') {
        anchorIdx = -1;
        continue;
      }
      if (anchorIdx === -1) {
        anchorIdx = i;
        continue;
      }
      const prev = scheduleItems[anchorIdx] as ScheduleDataRow;
      const sameValue = Boolean(row[key] && row[key] === prev[key]);
      const sameParent = !parentKey || row[parentKey] === prev[parentKey];

      if (sameValue && sameParent) {
        prev._spans[key] += 1;
        row._spans[key] = 0;
      } else {
        anchorIdx = i;
      }
    }
  });

  return scheduleItems;
}

function formatVerticalMonth(month: string): string {
  const cleaned = (month || '').trim().replace(/\s+/g, '');
  if (!cleaned) return '';
  return cleaned.split('').join('\n');
}

function renderWordCell(
  row: ScheduleDataRow,
  key: MergeableColKey,
  content: string,
  alignCenter = false,
  preLine = false,
  extraStyle = ''
): string {
  const span = row._spans[key];
  if (span === 0) return '';
  const spanAttr = span > 1 ? ` rowspan="${span}"` : '';
  const styles: string[] = [];
  if (alignCenter) styles.push('text-align:center; vertical-align:middle;');
  if (preLine) styles.push('white-space:pre-line;');
  if (extraStyle) styles.push(extraStyle);
  const styleAttr = styles.length ? ` style="${styles.join(' ')}"` : '';
  return `<td${spanAttr}${styleAttr}>${escapeHtml(content).replace(/\n/g, '<br/>')}</td>`;
}

export const TieSchemeOfWorkGenerator: React.FC<TieSchemeOfWorkGeneratorProps> = ({
  initialClass,
  initialSubject,
  initialSchool,
  initialTeacher,
  linkedSubject,
  linkedForm,
  onPrepareLessonPlan,
}) => {
  const initialMapping = useMemo(
    () =>
      linkedSubject && linkedForm
        ? { subject: linkedSubject, form: linkedForm }
        : mapElimikaContextToTie(initialClass, initialSubject),
    // Only seed on mount; subject/form controls drive state after mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const [educationLevel, setEducationLevel] = useState<TieEducationLevel>(() =>
    getTieLevelForForm(initialMapping.form)
  );
  const [primaryMedium, setPrimaryMedium] = useState<TiePrimaryMedium>(() =>
    getPrimaryMediumForSubject(initialMapping.subject)
  );
  const [subject, setSubject] = useState<TieSubjectKey>(initialMapping.subject);
  const [formKey, setFormKey] = useState<TieFormKey>(initialMapping.form);
  const [schoolName, setSchoolName] = useState<string>(
    initialSchool?.trim() || '....................................'
  );
  const [teacherName, setTeacherName] = useState<string>(
    initialTeacher?.trim() || '....................................'
  );
  const [yearVal, setYearVal] = useState<string>('2027');
  const [revisionMode, setRevisionMode] = useState<RevisionMode>('auto4');

  const levelSubjectOptions = useMemo(
    () =>
      getTieSubjectsForLevel(
        educationLevel,
        educationLevel === 'PRIMARY' ? primaryMedium : undefined
      ),
    [educationLevel, primaryMedium]
  );

  const formKeys = useMemo(
    () => getTieFormsForLevel(subject, educationLevel),
    [subject, educationLevel]
  );

  const currentSyllabus =
    ALL_SYLLABI[subject][formKey] ||
    ALL_SYLLABI[subject][formKeys[0]] ||
    Object.values(ALL_SYLLABI[subject])[0]!;

  const [ppwVal, setPpwVal] = useState<number>(currentSyllabus.ppw);
  const [orientToggle, setOrientToggle] = useState<boolean>(Boolean(currentSyllabus.orient));
  const [activeBook, setActiveBook] = useState<string>(currentSyllabus.book);
  const [currentActivities, setCurrentActivities] = useState<TieAtomicActivity[]>(() =>
    currentSyllabus.activities.map((a) => ({ ...a, specActs: [...a.specActs] }))
  );

  const loadSyllabusData = (
    nextSubj: TieSubjectKey,
    nextForm: TieFormKey,
    targetLevel?: TieEducationLevel,
    targetPrimaryMedium?: TiePrimaryMedium
  ) => {
    const lvl = targetLevel || getTieLevelForForm(nextForm);
    const forms = getTieFormsForLevel(nextSubj, lvl);
    const fallbackForms = Object.keys(ALL_SYLLABI[nextSubj]) as TieFormKey[];
    const pool = forms.length > 0 ? forms : fallbackForms;
    const resolvedForm = pool.includes(nextForm) ? nextForm : pool[0];
    const resolvedLevel = getTieLevelForForm(resolvedForm);
    const data = ALL_SYLLABI[nextSubj][resolvedForm]!;
    setEducationLevel(resolvedLevel);
    if (resolvedLevel === 'PRIMARY') {
      if (targetPrimaryMedium) {
        setPrimaryMedium(targetPrimaryMedium);
      } else if (!isSharedPrimarySubject(nextSubj)) {
        setPrimaryMedium(getPrimaryMediumForSubject(nextSubj));
      }
    }
    setSubject(nextSubj);
    setFormKey(resolvedForm);
    setPpwVal(data.ppw);
    setOrientToggle(Boolean(data.orient));
    setActiveBook(data.book);
    setCurrentActivities(data.activities.map((a) => ({ ...a, specActs: [...a.specActs] })));
  };

  const handleLevelChange = (nextLevel: TieEducationLevel) => {
    setEducationLevel(nextLevel);
    const nextSubjects = getTieSubjectsForLevel(
      nextLevel,
      nextLevel === 'PRIMARY' ? primaryMedium : undefined
    );
    const keepSubj = nextSubjects.some((o) => o.key === subject)
      ? subject
      : nextSubjects[0]?.key || subject;
    const nextForms = getTieFormsForLevel(keepSubj, nextLevel);
    const nextForm = nextForms[0] || formKey;
    loadSyllabusData(
      keepSubj,
      nextForm,
      nextLevel,
      nextLevel === 'PRIMARY' ? primaryMedium : undefined
    );
  };

  const handlePrimaryMediumChange = (nextMedium: TiePrimaryMedium) => {
    if (nextMedium === primaryMedium && educationLevel === 'PRIMARY') return;
    setPrimaryMedium(nextMedium);
    const mappedSubj = mapPrimarySubjectAcrossMedium(subject, nextMedium);
    const nextForms = getTieFormsForLevel(mappedSubj, 'PRIMARY');
    const nextForm = nextForms.includes(formKey) ? formKey : nextForms[0] || 'STANDARD THREE';
    loadSyllabusData(mappedSubj, nextForm, 'PRIMARY', nextMedium);
  };

  useEffect(() => {
    if (linkedSubject && linkedForm) {
      loadSyllabusData(linkedSubject, linkedForm);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [linkedSubject, linkedForm]);

  useEffect(() => {
    const cleanAfterPrint = () => {
      document.body.classList.remove('tie-scheme-print-mode');
    };
    window.addEventListener('afterprint', cleanAfterPrint);
    return () => {
      window.removeEventListener('afterprint', cleanAfterPrint);
      document.body.classList.remove('tie-scheme-print-mode');
    };
  }, []);

  const handleSubjectChange = (nextSubj: TieSubjectKey) => {
    loadSyllabusData(nextSubj, formKey, educationLevel);
  };

  const handleFormChange = (nextForm: TieFormKey) => {
    loadSyllabusData(subject, nextForm, educationLevel);
  };

  // Group atomic subtopic activities into syllabus Topics so switching/reordering operates ONLY on Topics
  const getActivityTopicMeta = (
    subj: TieSubjectKey,
    fKey: TieFormKey,
    act: TieAtomicActivity
  ): { topicKey: string; topicCode: string; topicTitle: string } => {
    if (subj === 'BUSINESS STUDIES' && fKey === 'FORM ONE') {
      if (act.code.startsWith('1.1(a')) {
        return {
          topicKey: 'BS1_1.1A',
          topicCode: '1.1 (Topic 1)',
          topicTitle: 'Concept & Scope of Business Studies & School Business Club',
        };
      }
      if (act.code.startsWith('1.1(b')) {
        return {
          topicKey: 'BS1_1.1B',
          topicCode: '1.1 (Topic 2)',
          topicTitle: 'Concept, Characteristics & Theories of Entrepreneurship',
        };
      }
      return {
        topicKey: 'BS1_1.1C',
        topicCode: '1.1 (Topic 3)',
        topicTitle: 'Sole Proprietorship (Features, Registration & Start-Up)',
      };
    }

    if (subj === 'GEOGRAPHY' && fKey === 'FORM ONE') {
      if (act.code === '1.1(a)') {
        return {
          topicKey: 'GEO1_1.1A',
          topicCode: '1.1 (Topic 1)',
          topicTitle: 'Concept and Scope of Geography',
        };
      }
      if (act.code.startsWith('1.1(b')) {
        return {
          topicKey: 'GEO1_1.1B',
          topicCode: '1.1 (Topic 2)',
          topicTitle: 'The Earth, Solar System, Movements, Parallels & Meridians',
        };
      }
    }

    if (subj === 'GEOGRAPHY' && fKey === 'FORM TWO') {
      if (act.code.startsWith('2.1(a')) {
        return {
          topicKey: 'GEO2_2.1A',
          topicCode: '2.1 (Topic 1)',
          topicTitle: 'Map Reading & Topographical / Statistical Map Interpretation',
        };
      }
      if (act.code === '2.1(b)' || act.code === '2.1(c)') {
        return {
          topicKey: 'GEO2_2.1B',
          topicCode: '2.1 (Topic 2)',
          topicTitle: 'Concept & Principles of Photograph Interpretation',
        };
      }
    }

    if (subj === 'GEOGRAPHY' && fKey === 'FORM FOUR') {
      if (act.code.startsWith('1.1(a')) {
        return {
          topicKey: 'GEO4_1.1A',
          topicCode: '1.1 (Topic 1)',
          topicTitle: 'Geographical Factors Influencing Population, Settlements & Economy',
        };
      }
      if (act.code.startsWith('1.1(b')) {
        return {
          topicKey: 'GEO4_1.1B',
          topicCode: '1.1 (Topic 2)',
          topicTitle: 'Impacts of Population Distribution on Economy & Environment',
        };
      }
    }

    if (subj === 'HISTORY' && fKey === 'FORM TWO') {
      if (act.code === '1.2(a)' || act.code === '1.2(b)') {
        return {
          topicKey: 'HIST2_1.2A',
          topicCode: '1.2 (Topic 1)',
          topicTitle: 'Early Afro-Middle Eastern, Far Eastern & European Contacts (1st–18th C)',
        };
      }
      if (act.code === '1.2(c)') {
        return {
          topicKey: 'HIST2_1.2B',
          topicCode: '1.2 (Topic 2)',
          topicTitle: 'Origin, Development & Effects of the Slave Trade (15th–19th C)',
        };
      }
    }

    if (subj === 'CHEMISTRY' && fKey === 'FORM ONE') {
      if (act.code === '1.1(a)' || act.code === '1.1(b)') {
        return {
          topicKey: 'CHEM1_1.1A',
          topicCode: '1.1 (Topic 1)',
          topicTitle: 'Concept of Chemistry & Contribution to Modern Society',
        };
      }
      if (act.code.startsWith('1.1(')) {
        return {
          topicKey: 'CHEM1_1.1B',
          topicCode: '1.1 (Topic 2)',
          topicTitle: 'Matter, Elements, Compounds, Mixtures & the Periodic Table',
        };
      }
    }

    if (subj === 'COMPUTER SCIENCE' && fKey === 'FORM TWO') {
      if (
        act.code === '2.2(a)' ||
        act.code === '2.2(b)' ||
        act.code === '2.2(c)' ||
        act.code === '2.2(d)'
      ) {
        return {
          topicKey: 'CS2_2.2A',
          topicCode: '2.2 (Topic 1)',
          topicTitle: 'Concept of Programming Languages & Programming Tools (IDE/Compiler)',
        };
      }
      if (act.code.startsWith('2.2(')) {
        return {
          topicKey: 'CS2_2.2B',
          topicCode: '2.2 (Topic 2)',
          topicTitle: 'Variables, Data Types, Conditional Branching & Debugging Programs',
        };
      }
    }

    // Default: group by Specific Competence (Topic)
    const match = act.specComp.match(/^(\d+\.\d+)\s+(.*)$/);
    const codeNum = match ? match[1] : act.code.split('(')[0];
    const rawDesc = match ? match[2] : act.specComp;
    const cleanTitle = rawDesc
      .replace(/^Demonstrate (an understanding|mastery|the mastery) of (the )?/i, '')
      .replace(/^(basic )?(concepts|principles|theories|skills)( and (theories|principles|techniques))? (of|in) /i, '')
      .replace(/^([a-z])/, (c) => c.toUpperCase());

    return {
      topicKey: `SPEC_${act.specComp}`,
      topicCode: codeNum,
      topicTitle: cleanTitle,
    };
  };

  const topicGroups = useMemo(() => {
    const groups: {
      topicKey: string;
      topicCode: string;
      topicTitle: string;
      activities: TieAtomicActivity[];
      totalPeriods: number;
    }[] = [];

    currentActivities.forEach((act) => {
      const meta = getActivityTopicMeta(subject, formKey, act);
      const last = groups[groups.length - 1];
      if (last && last.topicKey === meta.topicKey) {
        last.activities.push(act);
        last.totalPeriods += act.periods;
      } else {
        groups.push({
          topicKey: meta.topicKey,
          topicCode: meta.topicCode,
          topicTitle: meta.topicTitle,
          activities: [act],
          totalPeriods: act.periods,
        });
      }
    });
    return groups;
  }, [currentActivities, subject, formKey]);

  const updateTopicPeriods = (topicIdx: number, raw: string) => {
    const grp = topicGroups[topicIdx];
    if (!grp) return;
    const minPeriods = grp.activities.length;
    const parsedTotal = Math.max(minPeriods, parseInt(raw, 10) || minPeriods);
    const oldTotal = grp.totalPeriods || minPeriods;

    const updatedGroups = topicGroups.map((g, idx) => {
      if (idx !== topicIdx) return g.activities;
      let allocated = 0;
      return g.activities.map((a, aIdx) => {
        if (aIdx === g.activities.length - 1) {
          return { ...a, periods: Math.max(1, parsedTotal - allocated) };
        }
        const scaled = Math.max(1, Math.round((a.periods / oldTotal) * parsedTotal));
        allocated += scaled;
        return { ...a, periods: scaled };
      });
    });

    setCurrentActivities(updatedGroups.flat());
  };

  const moveTopicStep = (topicIdx: number, dir: -1 | 1) => {
    const target = topicIdx + dir;
    if (target < 0 || target >= topicGroups.length) return;
    const nextGroups = [...topicGroups];
    const temp = nextGroups[topicIdx];
    nextGroups[topicIdx] = nextGroups[target];
    nextGroups[target] = temp;
    setCurrentActivities(nextGroups.flatMap((g) => g.activities));
  };

  const moveTopicFirst = (topicIdx: number) => {
    if (topicIdx <= 0 || topicIdx >= topicGroups.length) return;
    const nextGroups = [...topicGroups];
    const [picked] = nextGroups.splice(topicIdx, 1);
    nextGroups.unshift(picked);
    setCurrentActivities(nextGroups.flatMap((g) => g.activities));
  };

  const effectiveYear = yearVal.trim() || '2027';
  const isSwahiliDoc = isSwahiliTieSubject(subject);
  const displayClassLabel = isSwahiliDoc ? SWAHILI_FORM_LABELS[formKey] || formKey : formKey;

  const mergedItems = useMemo(() => {
    const effectivePpw = Math.max(1, Number(ppwVal) || 2);
    const cal = buildCalendar(orientToggle, effectiveYear, isSwahiliDoc, formKey);
    const rawItems = buildRawScheduleRows(
      cal,
      effectivePpw,
      revisionMode,
      subject,
      formKey,
      currentActivities,
      activeBook
    );
    return applyCellMerging(rawItems);
  }, [
    orientToggle,
    ppwVal,
    revisionMode,
    subject,
    formKey,
    currentActivities,
    activeBook,
    effectiveYear,
    isSwahiliDoc,
  ]);

  const scheduleSummary = useMemo(() => {
    let teachingPeriods = 0;
    let revisionPeriods = 0;
    let teachingLessons = 0;
    const teachingWeekSet = new Set<string>();
    const revisionWeekSet = new Set<string>();
    let prevTeachingLessonKey = '';

    mergedItems.forEach((item) => {
      if (item.type === 'data') {
        const wkKey = `${item.month}|${item.week}`;
        if (item.isRevision) {
          revisionPeriods += item.periods;
          revisionWeekSet.add(wkKey);
          prevTeachingLessonKey = '';
        } else {
          teachingPeriods += item.periods;
          teachingWeekSet.add(wkKey);
          const lessonKey = `${item.actId}|${item.specAct}`;
          if (lessonKey !== prevTeachingLessonKey) {
            teachingLessons += 1;
            prevTeachingLessonKey = lessonKey;
          }
        }
      } else {
        prevTeachingLessonKey = '';
      }
    });

    return {
      activities: currentActivities.length,
      lessons: teachingLessons,
      teachingWeeks: teachingWeekSet.size,
      revisionWeeks: revisionWeekSet.size,
      totalPeriods: teachingPeriods + revisionPeriods,
    };
  }, [mergedItems, currentActivities.length]);

  const [downloadNotice, setDownloadNotice] = useState<{
    message: string;
    downloadUrl?: string;
  } | null>(null);
  const [downloadingFormat, setDownloadingFormat] = useState<'pdf' | 'word' | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  const flashDownloadNotice = (message: string, downloadUrl?: string) => {
    setDownloadNotice({ message, downloadUrl });
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = window.setTimeout(() => {
      setDownloadNotice(null);
      noticeTimerRef.current = null;
    }, downloadUrl ? 9000 : 5000);
  };

  const formatDownloadNoticeMessage = (result: DownloadResult): string => {
    if (result.method === 'native-android') {
      return isSwahiliDoc
        ? `Imepakuliwa ${result.filename} kwenye folda ya Downloads.`
        : `Saved ${result.filename} to your Downloads folder.`;
    }
    if (result.method === 'external-browser-download') {
      return isSwahiliDoc
        ? `Inafungua kivinjari kupakua ${result.filename} — angalia folda ya Downloads.`
        : `Opening browser to download ${result.filename} — check your Downloads folder.`;
    }
    if (result.method === 'web-share') {
      return isSwahiliDoc
        ? `${result.filename} iko tayari kuhifadhiwa.`
        : `${result.filename} is ready to save or share.`;
    }
    return isSwahiliDoc
      ? `Inapakua ${result.filename} — angalia folda ya Downloads kwenye simu yako.`
      : `Downloading ${result.filename} — check your Downloads / Files folder.`;
  };

  const handleDownloadScheme = async (format: 'pdf' | 'word') => {
    if (downloadingFormat !== null) return;
    setDownloadingFormat(format);

    const baseName = isSwahiliDoc
      ? `${subject.replace(/\s+/g, '_')}_${displayClassLabel.replace(/\s+/g, '_')}_AZIMIO_LA_KAZI_${effectiveYear}`
      : `${subject.replace(/\s+/g, '_')}_${formKey.replace(/\s+/g, '_')}_SCHEME_OF_WORK_${effectiveYear}`;

    if (format === 'pdf') {
      try {
        const pdfBytes = generateTieSchemePdfBytes({
          isSwahili: isSwahiliDoc,
          isPrimary: isPrimaryForm(formKey),
          schoolName,
          teacherName,
          subject,
          classLabel: displayClassLabel,
          effectiveYear,
          items: mergedItems,
        });

        const filename = `${baseName}.pdf`;
        const result = await downloadDocumentFile({
          content: pdfBytes,
          filename,
          mimeType: 'application/pdf',
        });
        if (result !== 'cancelled') {
          flashDownloadNotice(formatDownloadNoticeMessage(result), result.downloadUrl);
        }
      } catch (err) {
        console.error('Scheme of work PDF export failed:', err);
        flashDownloadNotice('Could not prepare the PDF right now. Please try Word (.doc) or try again.');
      } finally {
        setDownloadingFormat(null);
      }
      return;
    }

    try {
      let tbodyHtml = '';
      mergedItems.forEach((item) => {
        if (item.type === 'banner') {
          tbodyHtml += `<tr><td colspan="12" class="break-row" style="background:#e2e8f0; text-align:center; font-weight:bold; border:1px solid #000000; padding:6px;">${escapeHtml(item.text)}</td></tr>`;
        } else {
          const trClass = item.isRevision ? ' class="revision-row"' : '';
          const rowBg = item.isRevision ? ' background:#fefce8;' : '';
          tbodyHtml += `
            <tr${trClass} style="${rowBg}">
              ${renderWordCell(item, 'mainComp', item.mainComp, false, true)}
              ${renderWordCell(item, 'specComp', item.specComp, false, true)}
              ${renderWordCell(item, 'mainAct', item.mainAct, false, true)}
              ${renderWordCell(item, 'specAct', item.specAct, false, true)}
              ${renderWordCell(
                item,
                'month',
                formatVerticalMonth(item.month),
                true,
                true,
                'width:3.2%; padding:4px 2px; line-height:1.1; font-weight:bold;'
              )}
              ${renderWordCell(item, 'week', item.week, true, false, "mso-number-format:'\\@';")}
              <td style="text-align:center; border:1px solid #000000;">${item.periods}</td>
              ${renderWordCell(item, 'methods', item.methods)}
              ${renderWordCell(item, 'resources', item.resources)}
              ${renderWordCell(item, 'assessment', item.assessment)}
              ${renderWordCell(item, 'ref', item.ref)}
              <td style="border:1px solid #000000;">${escapeHtml(item.remarks)}</td>
            </tr>
          `;
        }
      });

      const docHeaders = isSwahiliDoc
        ? [
            'Umahiri Mkuu',
            'Umahiri Mahususi',
            'Shughuli Kuu za Ujifunzaji',
            'Shughuli Ndogo za Ujifunzaji',
            'Mwezi',
            'Wiki',
            'Idadi ya Vipindi',
            'Mbinu za Ufundishaji na Ujifunzaji',
            'Zana za Ufundishaji na Ujifunzaji',
            'Zana za Upimaji',
            'Rejea',
            'Maoni',
          ]
        : [
            'Main Competence',
            'Specific Competence',
            'Main Learning Activities',
            'Specific Learning Activities',
            'Month',
            'Week',
            'No. of Periods',
            'Teaching and Learning Methods',
            'Teaching and Learning Resources',
            'Assessment Tools',
            'References',
            'Remarks',
          ];

      const docFile = `
        <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
        <head>
          <meta charset='utf-8'>
          <title>${escapeHtml(subject)} ${escapeHtml(displayClassLabel)} ${isSwahiliDoc ? 'AZIMIO LA KAZI' : 'SCHEME OF WORK'} ${escapeHtml(effectiveYear)}</title>
          <!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>90</w:Zoom></w:WordDocument></xml><![endif]-->
          <style>
            @page Section1 { size: 841.9pt 595.3pt; mso-page-orientation: landscape; margin: 1.2cm; }
            div.Section1 { page: Section1; font-family: 'Times New Roman', Times, serif; font-size: 11pt; color: #000000; }
            .doc-title { text-align: center; font-family: 'Times New Roman', Times, serif; font-weight: bold; text-transform: uppercase; line-height: 1.35; margin-bottom: 10pt; font-size: 12pt; color: #000000; }
            table.meta-table { width: 100%; border-collapse: collapse; margin-bottom: 10pt; font-family: 'Times New Roman', Times, serif; font-size: 11pt; font-weight: bold; }
            table.meta-table td { border: none !important; padding: 3pt 4pt; text-align: left; vertical-align: middle; color: #000000; }
            table.tie-scheme { width: 100%; border-collapse: collapse; font-family: 'Times New Roman', Times, serif; font-size: 10pt; }
            table.tie-scheme th, table.tie-scheme td { border: 1px solid #000000; padding: 5px; vertical-align: top; text-align: left; color: #000000; }
            table.tie-scheme th { background: #f1f5f9; font-weight: bold; text-align: center; }
            table.tie-scheme th.month-col { width: 3.2%; padding: 4px 2px; font-size: 9pt; text-align: center; vertical-align: middle; }
            .break-row { background: #e2e8f0; text-align: center !important; font-weight: bold; padding: 6px; }
            .revision-row td { background: #fefce8; }
          </style>
        </head>
        <body>
          <div class="Section1">
            <div class="doc-title">
              <div>${
                isSwahiliDoc
                  ? 'OFISI YA RAIS – TAWALA ZA MIKOA NA SERIKALI ZA MITAA (TAMISEMI)'
                  : 'PRESIDENT’S OFFICE – REGIONAL ADMINISTRATION AND LOCAL GOVERNMENT'
              }</div>
              <div>${isSwahiliDoc ? 'AZIMIO LA KAZI' : 'SCHEME OF WORK'} – ${escapeHtml(effectiveYear)}</div>
            </div>
            <table class="meta-table">
              <tr>
                <td style="width:36%;">${isSwahiliDoc ? 'JINA LA SHULE' : 'NAME OF SCHOOL'}: ${escapeHtml(schoolName)}</td>
                <td style="width:36%;">${isSwahiliDoc ? 'JINA LA MWALIMU' : "TEACHER'S NAME"}: ${escapeHtml(teacherName)}</td>
                <td style="width:28%;">${isSwahiliDoc ? 'SOMO' : 'SUBJECT'}: ${escapeHtml(subject)}</td>
              </tr>
              <tr>
                <td>${isSwahiliDoc ? (isPrimaryForm(formKey) ? 'DARASA' : 'KIDATO') : 'CLASS'}: ${escapeHtml(displayClassLabel)}</td>
                <td>${isSwahiliDoc ? 'MUHULA' : 'TERM'}: I &amp; II</td>
                <td>${isSwahiliDoc ? 'MWAKA' : 'YEAR'}: ${escapeHtml(effectiveYear)}</td>
              </tr>
            </table>
            <table class="tie-scheme">
              <thead>
                <tr>${docHeaders
                  .map((h, idx) =>
                    idx === 4
                      ? `<th class="month-col" style="width:3.2%; padding:4px 2px; font-size:9pt;">${escapeHtml(h)}</th>`
                      : `<th>${escapeHtml(h)}</th>`
                  )
                  .join('')}</tr>
              </thead>
              <tbody>${tbodyHtml}</tbody>
            </table>
          </div>
        </body>
        </html>
      `;

      const filename = `${baseName}.doc`;
      const result = await downloadDocumentFile({
        content: docFile,
        filename,
        mimeType: 'application/msword',
        includeUtf8Bom: true,
      });
      if (result !== 'cancelled') {
        flashDownloadNotice(formatDownloadNoticeMessage(result), result.downloadUrl);
      }
    } catch (err) {
      console.error('Scheme of work Word export failed:', err);
      flashDownloadNotice('Could not prepare the Word file right now. Please try PDF (.pdf) or try again.');
    } finally {
      setDownloadingFormat(null);
    }
  };

  return (
    <div className="tie-scheme-generator-root w-full max-w-[1600px] mx-auto space-y-3">
      {/* Main Layout: Sidebar Controls + 12-Column Live Preview */}
      <div className="tie-scheme-layout grid grid-cols-1 xl:grid-cols-[410px_minmax(0,1fr)] gap-4 items-start">
        {/* Left Control Card (Hidden on Print) */}
        <aside className="no-print print:hidden elimika-glass-panel rounded-xl p-4 space-y-3 block">
          <div className="text-xs font-extrabold text-blue-700 dark:text-sky-400 uppercase border-b-2 border-slate-200/60 dark:border-slate-700/60 pb-1.5">
            1. Select Subject, Class &amp; School Details
          </div>

          <div className="space-y-2.5 text-xs">
            <div>
              <div className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                Education Level
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => handleLevelChange('PRIMARY')}
                  className={`py-1.5 px-1.5 rounded-md text-[11px] font-extrabold cursor-pointer transition-colors ${
                    educationLevel === 'PRIMARY'
                      ? 'bg-indigo-600 text-white shadow-2xs'
                      : 'elimika-glass-card text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-slate-800'
                  }`}
                >
                  Primary (III–VI)
                </button>
                <button
                  type="button"
                  onClick={() => handleLevelChange('O-LEVEL')}
                  className={`py-1.5 px-1.5 rounded-md text-[11px] font-extrabold cursor-pointer transition-colors ${
                    educationLevel === 'O-LEVEL'
                      ? 'bg-indigo-600 text-white shadow-2xs'
                      : 'elimika-glass-card text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-slate-800'
                  }`}
                >
                  O-Level (I–IV)
                </button>
                <button
                  type="button"
                  onClick={() => handleLevelChange('A-LEVEL')}
                  className={`py-1.5 px-1.5 rounded-md text-[11px] font-extrabold cursor-pointer transition-colors ${
                    educationLevel === 'A-LEVEL'
                      ? 'bg-indigo-600 text-white shadow-2xs'
                      : 'elimika-glass-card text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-slate-800'
                  }`}
                >
                  A-Level (V–VI)
                </button>
              </div>
            </div>

            {educationLevel === 'PRIMARY' && (
              <div>
                <div className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Primary Medium of Instruction
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => handlePrimaryMediumChange('ENGLISH')}
                    className={`py-1.5 px-2 rounded-md text-[11px] font-extrabold cursor-pointer transition-colors ${
                      primaryMedium === 'ENGLISH'
                        ? 'bg-emerald-600 text-white shadow-2xs'
                        : 'elimika-glass-card text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    English Medium
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePrimaryMediumChange('SWAHILI')}
                    className={`py-1.5 px-2 rounded-md text-[11px] font-extrabold cursor-pointer transition-colors ${
                      primaryMedium === 'SWAHILI'
                        ? 'bg-emerald-600 text-white shadow-2xs'
                        : 'elimika-glass-card text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    Swahili Medium (Kiswahili)
                  </button>
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="tie-subject-selector"
                className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1"
              >
                TIE Subject ({levelSubjectOptions.length}{' '}
                {educationLevel === 'PRIMARY'
                  ? primaryMedium === 'SWAHILI'
                    ? 'Swahili Medium'
                    : 'English Medium'
                  : educationLevel === 'A-LEVEL'
                  ? 'A-Level'
                  : 'O-Level'}{' '}
                Syllabi)
              </label>
              <select
                id="tie-subject-selector"
                value={subject}
                onChange={(e) => handleSubjectChange(e.target.value as TieSubjectKey)}
                className="elimika-glass-card w-full px-2.5 py-1.5 rounded-md font-semibold text-xs bg-transparent text-slate-900 dark:text-white"
              >
                {levelSubjectOptions.map((opt) => (
                  <option key={opt.key} value={opt.key} className="bg-white dark:bg-slate-900">
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="tie-form-selector"
                className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1"
              >
                {educationLevel === 'PRIMARY' ? 'Standard / Class' : 'Form Level'}
              </label>
              <select
                id="tie-form-selector"
                value={formKey}
                onChange={(e) => handleFormChange(e.target.value as TieFormKey)}
                className="elimika-glass-card w-full px-2.5 py-1.5 rounded-md font-semibold text-xs bg-transparent text-slate-900 dark:text-white"
              >
                {formKeys.map((fk) => (
                  <option key={fk} value={fk} className="bg-white dark:bg-slate-900">
                    {isSwahiliDoc ? SWAHILI_FORM_LABELS[fk] : fk}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <label
                  htmlFor="tie-school-name"
                  className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1"
                >
                  Name of School
                </label>
                <input
                  id="tie-school-name"
                  type="text"
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  className="elimika-glass-card w-full px-2.5 py-1.5 rounded-md font-semibold text-xs bg-transparent text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label
                  htmlFor="tie-teacher-name"
                  className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1"
                >
                  Teacher&apos;s Name
                </label>
                <input
                  id="tie-teacher-name"
                  type="text"
                  value={teacherName}
                  onChange={(e) => setTeacherName(e.target.value)}
                  className="elimika-glass-card w-full px-2.5 py-1.5 rounded-md font-semibold text-xs bg-transparent text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label
                  htmlFor="tie-year-val"
                  className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1"
                >
                  Academic Year
                </label>
                <input
                  id="tie-year-val"
                  type="number"
                  value={yearVal}
                  onChange={(e) => setYearVal(e.target.value)}
                  className="elimika-glass-card w-full px-2.5 py-1.5 rounded-md font-semibold text-xs bg-transparent text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label
                  htmlFor="tie-ppw-val"
                  className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1"
                >
                  Periods Per Week
                </label>
                <input
                  id="tie-ppw-val"
                  type="number"
                  min={1}
                  max={12}
                  value={ppwVal}
                  onChange={(e) => setPpwVal(Math.max(1, parseInt(e.target.value, 10) || 1))}
                  className="elimika-glass-card w-full px-2.5 py-1.5 rounded-md font-semibold text-xs bg-transparent text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="tie-revision-mode"
                className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1"
              >
                End-of-Year Exam Revision Reserve (Oct / Nov)
              </label>
              <select
                id="tie-revision-mode"
                value={revisionMode}
                onChange={(e) => setRevisionMode(e.target.value as RevisionMode)}
                className="elimika-glass-card w-full px-2.5 py-1.5 rounded-md font-semibold text-xs bg-transparent text-slate-900 dark:text-white"
              >
                <option value="auto4" className="bg-white dark:bg-slate-900">
                  Reserve At Least 1 Month (4 Weeks in November) for Exam Revision
                </option>
                <option value="auto8" className="bg-white dark:bg-slate-900">
                  Reserve At Least 2 Months (8 Weeks in Oct &amp; Nov) for Exam Revision
                </option>
                <option value="natural" className="bg-white dark:bg-slate-900">
                  Finish Syllabus Early (No Forced Revision Reserve)
                </option>
              </select>
            </div>

            {educationLevel !== 'PRIMARY' && (
              <label className="flex items-center gap-2 text-[11px] font-bold text-slate-700 dark:text-slate-300 cursor-pointer select-none pt-0.5">
                <input
                  type="checkbox"
                  checked={orientToggle}
                  onChange={(e) => setOrientToggle(e.target.checked)}
                  className="w-3.5 h-3.5 rounded border-slate-300 accent-blue-600"
                />
                <span>Include Form 1 Orientation Course (Jan W2 – Feb W2 {effectiveYear})</span>
              </label>
            )}

            <div className="grid grid-cols-3 gap-1.5 pt-1 text-center">
              <div className="elimika-glass-card rounded-md px-2 py-1.5">
                <div className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
                  Teaching
                </div>
                <div className="text-xs font-black text-slate-900 dark:text-white tabular-nums">
                  {scheduleSummary.teachingWeeks} wks
                </div>
              </div>
              <div className="elimika-glass-card rounded-md px-2 py-1.5">
                <div className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
                  Revision
                </div>
                <div className="text-xs font-black text-amber-600 dark:text-amber-400 tabular-nums">
                  {scheduleSummary.revisionWeeks} wks
                </div>
              </div>
              <div className="elimika-glass-card rounded-md px-2 py-1.5">
                <div className="text-[10px] font-bold uppercase text-slate-500 dark:text-slate-400">
                  Periods / Lessons
                </div>
                <div className="text-xs font-black text-blue-700 dark:text-sky-400 tabular-nums">
                  {scheduleSummary.totalPeriods}p ({scheduleSummary.lessons} lessons · ≤2p)
                </div>
              </div>
            </div>

          </div>

          <div className="flex items-center justify-between gap-2 border-b-2 border-slate-200/60 dark:border-slate-700/60 pb-1.5 pt-2">
            <div className="text-xs font-extrabold text-blue-700 dark:text-sky-400 uppercase">
              2. Switch Topic Teaching Order
            </div>
            <button
              type="button"
              onClick={() => loadSyllabusData(subject, formKey)}
              className="text-[10px] font-bold text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-sky-400 cursor-pointer underline"
            >
              Reset Default
            </button>
          </div>
          <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
            Switch which <strong>Topic</strong> to start teaching using <strong>1st</strong>,{' '}
            <strong>↑</strong>, or <strong>↓</strong>. All subtopics inside a topic move together.
          </p>

          <ul className="space-y-1.5 max-h-[430px] overflow-y-auto pr-1">
            {topicGroups.map((grp, tIdx) => (
              <li
                key={`${subject}-${formKey}-${grp.topicKey}-${tIdx}`}
                className="elimika-glass-card border-l-4 border-l-blue-600 rounded-md px-2.5 py-2 flex items-center justify-between gap-2"
              >
                <div className="flex-1 min-w-0 text-[11px]">
                  <strong className="block text-slate-900 dark:text-white leading-tight mb-0.5">
                    Topic #{tIdx + 1} [{grp.topicCode}]: {grp.topicTitle}
                  </strong>
                  <span className="block text-[10px] text-slate-500 dark:text-slate-400 mb-1">
                    Includes {grp.activities.length} subtopic{grp.activities.length > 1 ? 's' : ''}{' '}
                    ({grp.activities.map((a) => a.code).join(', ')})
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 font-medium">
                    Topic Periods:
                    <input
                      type="number"
                      min={grp.activities.length}
                      max={250}
                      value={grp.totalPeriods}
                      onChange={(e) => updateTopicPeriods(tIdx, e.target.value)}
                      className="elimika-glass-card w-14 px-1.5 py-0.5 rounded text-xs font-bold bg-transparent text-slate-900 dark:text-white"
                    />
                  </span>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => moveTopicFirst(tIdx)}
                    title="Start teaching with this Topic"
                    className="elimika-glass-card px-1.5 py-1 text-[10px] font-bold hover:bg-blue-600 hover:text-white text-slate-800 dark:text-slate-200 rounded cursor-pointer transition-colors"
                  >
                    1st
                  </button>
                  <button
                    type="button"
                    onClick={() => moveTopicStep(tIdx, -1)}
                    title="Move Topic up"
                    className="elimika-glass-card px-1.5 py-1 text-[10px] font-bold hover:bg-blue-600 hover:text-white text-slate-800 dark:text-slate-200 rounded cursor-pointer transition-colors"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    onClick={() => moveTopicStep(tIdx, 1)}
                    title="Move Topic down"
                    className="elimika-glass-card px-1.5 py-1 text-[10px] font-bold hover:bg-blue-600 hover:text-white text-slate-800 dark:text-slate-200 rounded cursor-pointer transition-colors"
                  >
                    ↓
                  </button>
                </div>
              </li>
            ))}
          </ul>

          {/* 3. Download Scheme of Work (right inside controls — no long scrolling needed) */}
          <div className="border-t-2 border-slate-200/60 dark:border-slate-700/60 pt-3 space-y-2.5">
            <div>
              <div className="text-xs font-extrabold text-blue-700 dark:text-sky-400 uppercase tracking-wide">
                {isSwahiliDoc ? '3. Pakua Azimio la Kazi' : '3. Download Scheme of Work'}
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                {isSwahiliDoc
                  ? 'Ukimaliza kujaza taarifa na kupanga mada, pakua Azimio la Kazi moja kwa moja hapa.'
                  : 'Download your ready Scheme of Work right here without scrolling to the bottom.'}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={downloadingFormat !== null}
                onClick={() => handleDownloadScheme('pdf')}
                className="px-3 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-60 disabled:cursor-wait text-white font-black text-xs shadow-xs cursor-pointer transition-colors"
              >
                {downloadingFormat === 'pdf'
                  ? isSwahiliDoc
                    ? '⏳ Inaandaa PDF...'
                    : '⏳ Preparing PDF...'
                  : '⬇ Download PDF (.pdf)'}
              </button>
              <button
                type="button"
                disabled={downloadingFormat !== null}
                onClick={() => handleDownloadScheme('word')}
                className="px-3 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-60 disabled:cursor-wait text-white font-black text-xs shadow-xs cursor-pointer transition-colors"
              >
                {downloadingFormat === 'word'
                  ? isSwahiliDoc
                    ? '⏳ Inaandaa Word...'
                    : '⏳ Preparing Word...'
                  : '⬇ Download Word (.doc)'}
              </button>
            </div>

            {downloadNotice && (
              <div
                role="status"
                className="px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-100 text-[11px] font-bold flex items-start justify-between gap-2"
              >
                <div className="min-w-0 flex-1 break-words [overflow-wrap:anywhere] leading-snug">
                  <span>✅ {downloadNotice.message}</span>
                  {downloadNotice.downloadUrl && (
                    <a
                      href={downloadNotice.downloadUrl}
                      className="inline-block underline font-extrabold text-emerald-800 dark:text-emerald-200 ml-1.5"
                    >
                      {isSwahiliDoc
                        ? 'Bofya hapa kama haikupakua'
                        : "Tap here if download didn't start"}
                    </a>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setDownloadNotice(null)}
                  className="text-emerald-700 dark:text-emerald-300 hover:opacity-75 font-black cursor-pointer shrink-0 leading-none pt-0.5"
                  aria-label="Dismiss download notice"
                >
                  ✕
                </button>
              </div>
            )}
          </div>
        </aside>

        {/* Right Preview Sheet: Crisp White Paper + 12-Column TIE Table */}
        <main className="tie-sheet-container bg-white border border-slate-300 rounded-xl p-4 sm:p-6 overflow-x-auto shadow-xs">
          <div id="schemeDoc" className="min-w-[920px]">
            <div className="tie-doc-title">
              <div>
                {isSwahiliDoc
                  ? 'OFISI YA RAIS – TAWALA ZA MIKOA NA SERIKALI ZA MITAA (TAMISEMI)'
                  : 'PRESIDENT’S OFFICE – REGIONAL ADMINISTRATION AND LOCAL GOVERNMENT'}
              </div>
              <div>
                {isSwahiliDoc ? 'AZIMIO LA KAZI' : 'SCHEME OF WORK'} – {effectiveYear}
              </div>
            </div>

            <div className="tie-doc-meta">
              <div>
                {isSwahiliDoc ? 'JINA LA SHULE' : 'NAME OF SCHOOL'}: {schoolName}
              </div>
              <div>
                {isSwahiliDoc ? 'JINA LA MWALIMU' : "TEACHER'S NAME"}: {teacherName}
              </div>
              <div>
                {isSwahiliDoc ? 'SOMO' : 'SUBJECT'}: {subject}
              </div>
              <div>
                {isSwahiliDoc ? (isPrimaryForm(formKey) ? 'DARASA' : 'KIDATO') : 'CLASS'}:{' '}
                {displayClassLabel}
              </div>
              <div>{isSwahiliDoc ? 'MUHULA' : 'TERM'}: I &amp; II</div>
              <div>
                {isSwahiliDoc ? 'MWAKA' : 'YEAR'}: {effectiveYear}
              </div>
            </div>

            <table className="tie-scheme">
              <thead>
                <tr>
                  <th>{isSwahiliDoc ? 'Umahiri Mkuu' : 'Main Competence'}</th>
                  <th>{isSwahiliDoc ? 'Umahiri Mahususi' : 'Specific Competence'}</th>
                  <th>{isSwahiliDoc ? 'Shughuli Kuu za Ujifunzaji' : 'Main Learning Activities'}</th>
                  <th>
                    {isSwahiliDoc ? 'Shughuli Ndogo za Ujifunzaji' : 'Specific Learning Activities'}
                  </th>
                  <th className="tie-month-col">{isSwahiliDoc ? 'Mwezi' : 'Month'}</th>
                  <th>{isSwahiliDoc ? 'Wiki' : 'Week'}</th>
                  <th>{isSwahiliDoc ? 'Idadi ya Vipindi' : 'No. of Periods'}</th>
                  <th>
                    {isSwahiliDoc
                      ? 'Mbinu za Ufundishaji na Ujifunzaji'
                      : 'Teaching and Learning Methods'}
                  </th>
                  <th>
                    {isSwahiliDoc
                      ? 'Zana za Ufundishaji na Ujifunzaji'
                      : 'Teaching and Learning Resources'}
                  </th>
                  <th>{isSwahiliDoc ? 'Zana za Upimaji' : 'Assessment Tools'}</th>
                  <th>{isSwahiliDoc ? 'Rejea' : 'References'}</th>
                  <th>{isSwahiliDoc ? 'Maoni' : 'Remarks'}</th>
                </tr>
              </thead>
              <tbody>
                {mergedItems.map((item, idx) => {
                  if (item.type === 'banner') {
                    return (
                      <tr key={`banner-${idx}`}>
                        <td colSpan={12} className="tie-break-row">
                          {item.text}
                        </td>
                      </tr>
                    );
                  }

                  return (
                    <tr
                      key={`row-${idx}-${item.actId}-${item.month}-${item.week}`}
                      className={item.isRevision ? 'tie-revision-row' : undefined}
                    >
                      {item._spans.mainComp > 0 && (
                        <td
                          rowSpan={item._spans.mainComp > 1 ? item._spans.mainComp : undefined}
                          style={{ whiteSpace: 'pre-line' }}
                        >
                          {item.mainComp}
                        </td>
                      )}
                      {item._spans.specComp > 0 && (
                        <td
                          rowSpan={item._spans.specComp > 1 ? item._spans.specComp : undefined}
                          style={{ whiteSpace: 'pre-line' }}
                        >
                          {item.specComp}
                        </td>
                      )}
                      {item._spans.mainAct > 0 && (
                        <td
                          rowSpan={item._spans.mainAct > 1 ? item._spans.mainAct : undefined}
                          style={{ whiteSpace: 'pre-line' }}
                        >
                          {item.mainAct}
                        </td>
                      )}
                      {item._spans.specAct > 0 && (
                        <td
                          rowSpan={item._spans.specAct > 1 ? item._spans.specAct : undefined}
                          style={{ whiteSpace: 'pre-line' }}
                        >
                          {item.specAct}
                        </td>
                      )}
                      {item._spans.month > 0 && (
                        <td
                          rowSpan={item._spans.month > 1 ? item._spans.month : undefined}
                          className="tie-month-col"
                        >
                          {formatVerticalMonth(item.month)}
                        </td>
                      )}
                      {item._spans.week > 0 && (
                        <td
                          rowSpan={item._spans.week > 1 ? item._spans.week : undefined}
                          style={{ textAlign: 'center', verticalAlign: 'middle' }}
                        >
                          {item.week}
                        </td>
                      )}
                      <td style={{ textAlign: 'center' }}>{item.periods}</td>
                      {item._spans.methods > 0 && (
                        <td rowSpan={item._spans.methods > 1 ? item._spans.methods : undefined}>
                          {item.methods}
                        </td>
                      )}
                      {item._spans.resources > 0 && (
                        <td rowSpan={item._spans.resources > 1 ? item._spans.resources : undefined}>
                          {item.resources}
                        </td>
                      )}
                      {item._spans.assessment > 0 && (
                        <td rowSpan={item._spans.assessment > 1 ? item._spans.assessment : undefined}>
                          {item.assessment}
                        </td>
                      )}
                      {item._spans.ref > 0 && (
                        <td rowSpan={item._spans.ref > 1 ? item._spans.ref : undefined}>
                          {item.ref}
                        </td>
                      )}
                      <td>
                        {item.remarks}
                        {!item.isRevision && onPrepareLessonPlan && (
                          <button
                            type="button"
                            onClick={() =>
                              onPrepareLessonPlan({
                                subject,
                                form: formKey,
                                activityCode: item.actCode,
                                specificActivityText: item.specAct,
                                schoolName: schoolName.includes('...') ? undefined : schoolName,
                                teacherName: teacherName.includes('...') ? undefined : teacherName,
                                monthLabel: item.month,
                                weekLabel: item.week,
                                periodsInRow: item.periods,
                              })
                            }
                            title={
                              isSwahiliDoc
                                ? 'Andaa Andalio la Somo kutoka kwenye safu hii ya Azimio la Kazi'
                                : 'Prepare TIE 4-Stage Lesson Plan directly from this Scheme row'
                            }
                            className="print:hidden mt-1 w-full px-1.5 py-1 rounded bg-teal-50 hover:bg-teal-600 text-teal-800 hover:text-white border border-teal-200 text-[10px] font-sans font-bold cursor-pointer transition-colors leading-tight"
                          >
                            {isSwahiliDoc ? '📝 Andalio' : '📝 Lesson Plan'}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </main>
      </div>
    </div>
  );
};

export default TieSchemeOfWorkGenerator;
