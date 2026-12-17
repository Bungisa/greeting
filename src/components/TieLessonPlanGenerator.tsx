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
import { buildLessonSizedActivitiesForPeriods } from '../utils/tieLessonBreakdown';
import { generateTieLessonPlanPdfBytes } from '../utils/tieLessonPlanPdf';
import {
  LessonStageRow,
  generateVariedLessonStages,
  generateVariedRemarks,
} from '../utils/tieLessonStages';

export interface SchemeLessonPlanLink {
  subject: TieSubjectKey;
  form: TieFormKey;
  activityCode?: string;
  specificActivityText?: string;
  schoolName?: string;
  teacherName?: string;
  monthLabel?: string;
  weekLabel?: string;
  periodsInRow?: number;
}

export interface TieLessonPlanGeneratorProps {
  initialClass?: string;
  initialSubject?: string;
  initialSchool?: string;
  initialTeacher?: string;
  linkedFromScheme?: SchemeLessonPlanLink | null;
  onOpenSchemeOfWork?: (subject: TieSubjectKey, form: TieFormKey) => void;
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

const ENGLISH_FORM_LABELS: Record<TieFormKey, string> = {
  'STANDARD THREE': 'Standard III',
  'STANDARD FOUR': 'Standard IV',
  'STANDARD FIVE': 'Standard V',
  'STANDARD SIX': 'Standard VI',
  'FORM ONE': 'Form I',
  'FORM TWO': 'Form II',
  'FORM THREE': 'Form III',
  'FORM FOUR': 'Form IV',
  'FORM FIVE': 'Form V',
  'FORM SIX': 'Form VI',
};

function escapeHtml(text: string): string {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getTodayIso(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export const TieLessonPlanGenerator: React.FC<TieLessonPlanGeneratorProps> = ({
  initialClass,
  initialSubject,
  initialSchool,
  initialTeacher,
  linkedFromScheme,
  onOpenSchemeOfWork,
}) => {
  const initialMapped = useMemo(() => {
    if (linkedFromScheme) {
      return { subject: linkedFromScheme.subject, form: linkedFromScheme.form };
    }
    return mapElimikaContextToTie(initialClass, initialSubject);
  }, [initialClass, initialSubject, linkedFromScheme]);

  const [educationLevel, setEducationLevel] = useState<TieEducationLevel>(() =>
    getTieLevelForForm(initialMapped.form)
  );
  const [primaryMedium, setPrimaryMedium] = useState<TiePrimaryMedium>(() =>
    getPrimaryMediumForSubject(initialMapped.subject)
  );
  const [subject, setSubject] = useState<TieSubjectKey>(initialMapped.subject);
  const [formKey, setFormKey] = useState<TieFormKey>(initialMapped.form);

  const levelSubjectOptions = useMemo(
    () =>
      getTieSubjectsForLevel(
        educationLevel,
        educationLevel === 'PRIMARY' ? primaryMedium : undefined
      ),
    [educationLevel, primaryMedium]
  );

  const availableForms = useMemo(
    () => getTieFormsForLevel(subject, educationLevel),
    [subject, educationLevel]
  );

  const activeSyllabus = useMemo(() => {
    return (
      ALL_SYLLABI[subject][formKey] ||
      ALL_SYLLABI[subject][availableForms[0]] ||
      Object.values(ALL_SYLLABI[subject])[0]!
    );
  }, [subject, formKey, availableForms]);

  const [selectedActivityIdx, setSelectedActivityIdx] = useState<number>(0);
  const [selectedSpecIdx, setSelectedSpecIdx] = useState<number>(0); // -1 means combine all

  // School & Teacher metadata
  const [schoolName, setSchoolName] = useState<string>(
    linkedFromScheme?.schoolName || initialSchool || 'AZANIA SECONDARY SCHOOL'
  );
  const [teacherName, setTeacherName] = useState<string>(
    linkedFromScheme?.teacherName || initialTeacher || 'MR. J. NYERERE'
  );
  const [lessonDate, setLessonDate] = useState<string>(getTodayIso());
  const [durationPreset, setDurationPreset] = useState<40 | 80>(80);
  const [timeSlotText, setTimeSlotText] = useState<string>('08:00 AM – 09:20 AM (80 Minutes)');

  // Attendance
  const [regGirls, setRegGirls] = useState<number>(24);
  const [regBoys, setRegBoys] = useState<number>(21);
  const [presGirls, setPresGirls] = useState<number>(23);
  const [presBoys, setPresBoys] = useState<number>(20);

  // Editable official lesson plan fields
  const activeActivity: TieAtomicActivity =
    activeSyllabus.activities[selectedActivityIdx] || activeSyllabus.activities[0];

  const isSwahiliDoc = isSwahiliTieSubject(subject);

  const lessonBreakdown = useMemo(
    () =>
      buildLessonSizedActivitiesForPeriods(
        activeActivity.specActs,
        activeActivity.periods,
        isSwahiliDoc,
        activeSyllabus.ppw
      ),
    [activeActivity, isSwahiliDoc, activeSyllabus.ppw]
  );

  const recentVariantsRef = useRef<number[]>([]);
  const variationCounterRef = useRef<number>(0);

  const initialFirstLesson = lessonBreakdown[0];
  const initialStageBundle = useMemo(() => {
    const res = generateVariedLessonStages({
      activity: activeActivity,
      specificActivity:
        initialFirstLesson?.text || activeActivity.specActs[0] || activeActivity.mainAct,
      durationMins: initialFirstLesson?.durationMinutes || 80,
      isSwahili: isSwahiliTieSubject(initialMapped.subject),
      lessonSeedKey: `${initialMapped.subject}::${initialMapped.form}::${activeActivity.code}::0`,
    });
    return res;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (recentVariantsRef.current.length === 0) {
    recentVariantsRef.current = [initialStageBundle.variantIndex];
  }

  const [specificActivityText, setSpecificActivityText] = useState<string>(
    initialFirstLesson?.text || activeActivity.specActs[0] || activeActivity.mainAct
  );
  const [resourcesText, setResourcesText] = useState<string>(activeActivity.resources);
  const [referencesText, setReferencesText] = useState<string>(activeSyllabus.book);
  const [stages, setStages] = useState<LessonStageRow[]>(() => initialStageBundle.stages);
  const [remarksMode, setRemarksMode] = useState<'blank' | 'draft'>('blank');
  const [remarksText, setRemarksText] = useState<string>('');
  const [showStageEditor, setShowStageEditor] = useState<boolean>(false);
  const [showTieGuide, setShowTieGuide] = useState<boolean>(false);
  const [schemeContextNote, setSchemeContextNote] = useState<string | null>(null);

  const regTotal = (Number(regGirls) || 0) + (Number(regBoys) || 0);
  const presTotal = (Number(presGirls) || 0) + (Number(presBoys) || 0);
  const totalStageMins = stages.reduce((sum, s) => sum + (Number(s.minutes) || 0), 0);

  // Apply incoming Scheme of Work link whenever it changes
  useEffect(() => {
    if (!linkedFromScheme) return;
    const nextSubj = linkedFromScheme.subject;
    const subjForms = Object.keys(ALL_SYLLABI[nextSubj]) as TieFormKey[];
    const nextForm = subjForms.includes(linkedFromScheme.form)
      ? linkedFromScheme.form
      : subjForms[0];
    const nextSyl = ALL_SYLLABI[nextSubj][nextForm]!;
    const foundIdx = linkedFromScheme.activityCode
      ? nextSyl.activities.findIndex((a) => a.code === linkedFromScheme.activityCode)
      : 0;
    const actIdx = foundIdx >= 0 ? foundIdx : 0;
    const act = nextSyl.activities[actIdx] || nextSyl.activities[0];
    const sw = isSwahiliTieSubject(nextSubj);
    const nextLessons = buildLessonSizedActivitiesForPeriods(
      act.specActs,
      act.periods,
      sw,
      nextSyl.ppw
    );

    const linkedPeriods = linkedFromScheme.periodsInRow;
    const targetDuration: 40 | 80 =
      linkedPeriods === 1 ? 40 : linkedPeriods === 2 ? 80 : nextLessons[0]?.durationMinutes || 80;

    let specText = nextLessons[0]?.text || act.specActs[0] || act.mainAct;
    let specIdx = 0;
    if (linkedFromScheme.specificActivityText) {
      const cleanedIncoming = linkedFromScheme.specificActivityText.trim();
      const matchedLesson = nextLessons.findIndex((ls) => ls.text.trim() === cleanedIncoming);
      if (matchedLesson >= 0) {
        specIdx = matchedLesson;
        specText = nextLessons[matchedLesson].text;
      } else {
        specIdx = -1;
        specText = cleanedIncoming;
      }
    }

    const nextLevel = getTieLevelForForm(nextForm);
    setEducationLevel(nextLevel);
    if (nextLevel === 'PRIMARY' && !isSharedPrimarySubject(nextSubj)) {
      setPrimaryMedium(getPrimaryMediumForSubject(nextSubj));
    }
    setSubject(nextSubj);
    setFormKey(nextForm);
    setSelectedActivityIdx(actIdx);
    setSelectedSpecIdx(specIdx);
    setDurationPreset(targetDuration);
    setTimeSlotText(
      targetDuration === 40
        ? '08:00 AM – 08:40 AM (40 Minutes)'
        : '08:00 AM – 09:20 AM (80 Minutes)'
    );
    if (linkedFromScheme.schoolName) setSchoolName(linkedFromScheme.schoolName);
    if (linkedFromScheme.teacherName) setTeacherName(linkedFromScheme.teacherName);
    setSpecificActivityText(specText);
    setResourcesText(act.resources);
    setReferencesText(nextSyl.book);
    const generated = generateVariedLessonStages({
      activity: act,
      specificActivity: specText,
      durationMins: targetDuration,
      isSwahili: sw,
      lessonSeedKey: `${nextSubj}::${nextForm}::${act.code}::${specIdx}`,
      recentVariants: recentVariantsRef.current,
      manualVariationOffset: variationCounterRef.current,
    });
    recentVariantsRef.current = [...recentVariantsRef.current, generated.variantIndex].slice(-5);
    setStages(generated.stages);
    if (remarksMode === 'draft') {
      setRemarksText(
        generateVariedRemarks(act, specText, presTotal, sw, generated.variantIndex)
      );
    }
    if (linkedFromScheme.monthLabel || linkedFromScheme.weekLabel) {
      setSchemeContextNote(
        `${linkedFromScheme.monthLabel || ''}${
          linkedFromScheme.weekLabel ? ` · Week ${linkedFromScheme.weekLabel}` : ''
        }${
          linkedFromScheme.periodsInRow
            ? ` · ${linkedFromScheme.periodsInRow} ${
                linkedFromScheme.periodsInRow === 1 ? 'period (40 min)' : 'periods (80 min)'
              }`
            : ''
        }`
      );
    } else {
      setSchemeContextNote(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [linkedFromScheme]);

  const syncFromSelection = (
    nextSubj: TieSubjectKey,
    nextForm: TieFormKey,
    nextActIdx: number,
    nextSpecIdx: number,
    explicitDuration?: 40 | 80
  ) => {
    const syl = ALL_SYLLABI[nextSubj][nextForm];
    if (!syl) return;
    const act = syl.activities[nextActIdx] || syl.activities[0];
    const sw = isSwahiliTieSubject(nextSubj);
    const nextLessons = buildLessonSizedActivitiesForPeriods(act.specActs, act.periods, sw, syl.ppw);
    const pickedLesson = nextSpecIdx >= 0 ? nextLessons[nextSpecIdx] || nextLessons[0] : nextLessons[0];
    const specText = pickedLesson?.text || act.specActs[0] || act.mainAct;
    const resolvedDuration: 40 | 80 = explicitDuration || pickedLesson?.durationMinutes || durationPreset;

    setDurationPreset(resolvedDuration);
    setTimeSlotText(
      resolvedDuration === 40
        ? '08:00 AM – 08:40 AM (40 Minutes)'
        : '08:00 AM – 09:20 AM (80 Minutes)'
    );
    setSpecificActivityText(specText);
    setResourcesText(act.resources);
    setReferencesText(syl.book);
    const generated = generateVariedLessonStages({
      activity: act,
      specificActivity: specText,
      durationMins: resolvedDuration,
      isSwahili: sw,
      lessonSeedKey: `${nextSubj}::${nextForm}::${act.code}::${nextSpecIdx}`,
      recentVariants: recentVariantsRef.current,
      manualVariationOffset: variationCounterRef.current,
    });
    recentVariantsRef.current = [...recentVariantsRef.current, generated.variantIndex].slice(-5);
    setStages(generated.stages);
    if (remarksMode === 'draft') {
      setRemarksText(
        generateVariedRemarks(act, specText, presTotal, sw, generated.variantIndex)
      );
    }
  };

  const handleLevelChange = (nextLevel: TieEducationLevel) => {
    setEducationLevel(nextLevel);
    const nextSubjects = getTieSubjectsForLevel(
      nextLevel,
      nextLevel === 'PRIMARY' ? primaryMedium : undefined
    );
    const nextSubj = nextSubjects.some((o) => o.key === subject)
      ? subject
      : nextSubjects[0]?.key || subject;
    const nextForms = getTieFormsForLevel(nextSubj, nextLevel);
    const nextForm = nextForms[0] || formKey;
    if (nextLevel === 'PRIMARY' && !isSharedPrimarySubject(nextSubj)) {
      setPrimaryMedium(getPrimaryMediumForSubject(nextSubj));
    }
    setSubject(nextSubj);
    setFormKey(nextForm);
    setSelectedActivityIdx(0);
    setSelectedSpecIdx(0);
    setSchemeContextNote(null);
    syncFromSelection(nextSubj, nextForm, 0, 0);
  };

  const handlePrimaryMediumChange = (nextMedium: TiePrimaryMedium) => {
    if (nextMedium === primaryMedium && educationLevel === 'PRIMARY') return;
    setPrimaryMedium(nextMedium);
    const mappedSubj = mapPrimarySubjectAcrossMedium(subject, nextMedium);
    const nextForms = getTieFormsForLevel(mappedSubj, 'PRIMARY');
    const nextForm = nextForms.includes(formKey) ? formKey : nextForms[0] || 'STANDARD THREE';
    setSubject(mappedSubj);
    setFormKey(nextForm);
    setSelectedActivityIdx(0);
    setSelectedSpecIdx(0);
    setSchemeContextNote(null);
    syncFromSelection(mappedSubj, nextForm, 0, 0);
  };

  const handleSubjectChange = (newSubj: TieSubjectKey) => {
    const forms = getTieFormsForLevel(newSubj, educationLevel);
    const nextForm = forms.includes(formKey) ? formKey : forms[0] || formKey;
    setSubject(newSubj);
    setFormKey(nextForm);
    setSelectedActivityIdx(0);
    setSelectedSpecIdx(0);
    setSchemeContextNote(null);
    syncFromSelection(newSubj, nextForm, 0, 0);
  };

  const handleFormChange = (newForm: TieFormKey) => {
    setFormKey(newForm);
    setSelectedActivityIdx(0);
    setSelectedSpecIdx(0);
    setSchemeContextNote(null);
    syncFromSelection(subject, newForm, 0, 0);
  };

  const handleActivityChange = (newIdx: number) => {
    setSelectedActivityIdx(newIdx);
    setSelectedSpecIdx(0);
    setSchemeContextNote(null);
    syncFromSelection(subject, formKey, newIdx, 0);
  };

  const handleSpecActivityChoice = (newSpecIdx: number) => {
    setSelectedSpecIdx(newSpecIdx);
    syncFromSelection(subject, formKey, selectedActivityIdx, newSpecIdx);
  };

  const handleDurationPresetChange = (mins: 40 | 80) => {
    setDurationPreset(mins);
    setTimeSlotText(
      mins === 40 ? '08:00 AM – 08:40 AM (40 Minutes)' : '08:00 AM – 09:20 AM (80 Minutes)'
    );
    const nextTimes = mins === 40 ? [5, 15, 12, 8] : [10, 30, 25, 15];
    setStages((prev) =>
      prev.map((st, idx) => ({
        ...st,
        minutes: nextTimes[idx] ?? st.minutes,
      }))
    );
  };

  const handleRemarksModeToggle = (mode: 'blank' | 'draft') => {
    setRemarksMode(mode);
    if (mode === 'blank') {
      setRemarksText('');
    } else {
      const currentVariant =
        recentVariantsRef.current[recentVariantsRef.current.length - 1] ?? 0;
      setRemarksText(
        generateVariedRemarks(
          activeActivity,
          specificActivityText,
          presTotal,
          isSwahiliDoc,
          currentVariant
        )
      );
    }
  };

  const updateStageField = (
    idx: number,
    field: 'minutes' | 'teachingActivities' | 'learningActivities' | 'assessmentCriteria',
    value: string | number
  ) => {
    setStages((prev) =>
      prev.map((st, i) => (i === idx ? { ...st, [field]: value } : st))
    );
  };

  const handleResetStages = () => {
    variationCounterRef.current += 1;
    const generated = generateVariedLessonStages({
      activity: activeActivity,
      specificActivity: specificActivityText,
      durationMins: durationPreset,
      isSwahili: isSwahiliDoc,
      lessonSeedKey: `${subject}::${formKey}::${activeActivity.code}::${selectedSpecIdx}`,
      recentVariants: recentVariantsRef.current,
      manualVariationOffset: variationCounterRef.current,
    });
    recentVariantsRef.current = [...recentVariantsRef.current, generated.variantIndex].slice(-5);
    setStages(generated.stages);
    setResourcesText(activeActivity.resources);
    setReferencesText(activeSyllabus.book);
    if (remarksMode === 'draft') {
      setRemarksText(
        generateVariedRemarks(
          activeActivity,
          specificActivityText,
          presTotal,
          isSwahiliDoc,
          generated.variantIndex
        )
      );
    }
  };

  const displayFormLabel = isSwahiliDoc
    ? SWAHILI_FORM_LABELS[formKey]
    : ENGLISH_FORM_LABELS[formKey];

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

  const getLessonPlanBaseName = () =>
    isSwahiliDoc
      ? `${subject.replace(/\s+/g, '_')}_${displayFormLabel.replace(/\s+/g, '_')}_ANDALIO_LA_SOMO_${activeActivity.code.replace(/[^a-zA-Z0-9]/g, '')}`
      : `${subject.replace(/\s+/g, '_')}_${formKey.replace(/\s+/g, '_')}_LESSON_PLAN_${activeActivity.code.replace(/[^a-zA-Z0-9]/g, '')}`;

  const isPrimaryDoc = isPrimaryForm(formKey);

  const buildLessonPlanPdfBytes = () =>
    generateTieLessonPlanPdfBytes({
      isSwahili: isSwahiliDoc,
      isPrimary: isPrimaryDoc,
      schoolName,
      teacherName,
      formLabel: displayFormLabel,
      subject,
      timeSlotText,
      lessonDate,
      regGirls,
      regBoys,
      regTotal,
      presGirls,
      presBoys,
      presTotal,
      mainCompetence: activeActivity.mainComp,
      specificCompetence: activeActivity.specComp,
      mainActivity: activeActivity.mainAct,
      specificActivity: specificActivityText,
      resources: resourcesText,
      references: referencesText,
      stages: stages.map((st) => ({
        label: isSwahiliDoc ? st.labelSw : st.labelEn,
        minutes: st.minutes,
        teachingActivities: st.teachingActivities,
        learningActivities: st.learningActivities,
        assessmentCriteria: st.assessmentCriteria,
      })),
      remarksText,
    });

  const handleDownloadPdf = async () => {
    if (downloadingFormat !== null) return;
    setDownloadingFormat('pdf');
    try {
      const filename = `${getLessonPlanBaseName()}.pdf`;
      const pdfBytes = buildLessonPlanPdfBytes();
      const result = await downloadDocumentFile({
        content: pdfBytes,
        filename,
        mimeType: 'application/pdf',
      });
      if (result !== 'cancelled') {
        flashDownloadNotice(formatDownloadNoticeMessage(result), result.downloadUrl);
      }
    } catch (err) {
      console.error('Lesson plan PDF export failed:', err);
      flashDownloadNotice('Could not prepare the PDF right now. Please try Word (.doc) or try again.');
    } finally {
      setDownloadingFormat(null);
    }
  };

  const handleDownloadWord = async () => {
    if (downloadingFormat !== null) return;
    setDownloadingFormat('word');
    try {
      const baseName = getLessonPlanBaseName();

    const stageRowsHtml = stages
      .map(
        (st) => `
          <tr>
            <td style="font-weight:bold; border:1px solid #000000; padding:6px; vertical-align:top;">${escapeHtml(isSwahiliDoc ? st.labelSw : st.labelEn)}</td>
            <td style="text-align:center; border:1px solid #000000; padding:6px; vertical-align:top;">${escapeHtml(String(st.minutes))}</td>
            <td style="border:1px solid #000000; padding:6px; vertical-align:top;">${escapeHtml(st.teachingActivities)}</td>
            <td style="border:1px solid #000000; padding:6px; vertical-align:top;">${escapeHtml(st.learningActivities)}</td>
            <td style="border:1px solid #000000; padding:6px; vertical-align:top;">${escapeHtml(st.assessmentCriteria)}</td>
          </tr>
        `
      )
      .join('');

    const docFile = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta charset='utf-8'>
        <title>${escapeHtml(subject)} ${escapeHtml(displayFormLabel)} ${isSwahiliDoc ? 'ANDALIO LA SOMO' : 'LESSON PLAN'}</title>
        <!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom></w:WordDocument></xml><![endif]-->
        <style>
          @page Section1 { size: 595.3pt 841.9pt; mso-page-orientation: portrait; margin: 1.5cm; }
          div.Section1 { page: Section1; font-family: 'Times New Roman', Times, serif; font-size: 11.5pt; color: #000000; line-height: 1.35; }
          .doc-title { text-align: center; font-weight: bold; font-size: 14pt; text-transform: uppercase; margin-bottom: 10pt; color: #000000; }
          table.meta-table { width: 100%; border-collapse: collapse; margin-bottom: 8pt; font-size: 11pt; }
          table.meta-table td { border: none !important; padding: 3pt 4pt; vertical-align: top; color: #000000; }
          table.tie-grid { width: 100%; border-collapse: collapse; margin-bottom: 10pt; font-size: 10.5pt; }
          table.tie-grid th, table.tie-grid td { border: 1px solid #000000; padding: 5px 6px; vertical-align: top; color: #000000; }
          table.tie-grid th { background: #f1f5f9; font-weight: bold; text-align: center; }
          .comp-line { margin: 4pt 0; font-size: 11pt; }
          .section-heading { text-align: center; font-weight: bold; font-size: 12pt; margin: 12pt 0 6pt 0; }
          .remarks-box { margin-top: 10pt; font-size: 11pt; }
        </style>
      </head>
      <body>
        <div class="Section1">
          <div class="doc-title">${isSwahiliDoc ? 'ANDALIO LA SOMO' : 'LESSON PLAN'}</div>

          <table class="meta-table">
            <tr>
              <td style="width:52%;"><strong>${isSwahiliDoc ? 'Jina la Shule:' : 'Name of School:'}</strong> ${escapeHtml(schoolName)}</td>
              <td style="width:48%;"><strong>${isSwahiliDoc ? 'Jina la Mwalimu:' : "Teacher's Name:"}</strong> ${escapeHtml(teacherName)}</td>
            </tr>
            <tr>
              <td><strong>${isSwahiliDoc ? (isPrimaryDoc ? 'Darasa:' : 'Kidato:') : isPrimaryDoc ? 'Class:' : 'Form:'}</strong> ${escapeHtml(displayFormLabel)}</td>
              <td><strong>${isSwahiliDoc ? 'Somo:' : 'Subject:'}</strong> ${escapeHtml(subject)}</td>
            </tr>
            <tr>
              <td><strong>${isSwahiliDoc ? 'Muda:' : 'Time:'}</strong> ${escapeHtml(timeSlotText)}</td>
              <td><strong>${isSwahiliDoc ? 'Tarehe:' : 'Date:'}</strong> ${escapeHtml(lessonDate)}</td>
            </tr>
          </table>

          <table class="tie-grid">
            <thead>
              <tr><th colspan="6">${isSwahiliDoc ? 'Idadi ya Wanafunzi' : isPrimaryDoc ? 'Number of pupils' : 'Number of students'}</th></tr>
              <tr>
                <th colspan="3">${isSwahiliDoc ? 'Waliosajiliwa' : 'Registered'}</th>
                <th colspan="3">${isSwahiliDoc ? 'Waliohudhuria' : 'Present'}</th>
              </tr>
              <tr>
                <th>${isSwahiliDoc ? 'Wasichana' : 'Girls'}</th>
                <th>${isSwahiliDoc ? 'Wavulana' : 'Boys'}</th>
                <th>${isSwahiliDoc ? 'Jumla' : 'Total'}</th>
                <th>${isSwahiliDoc ? 'Wasichana' : 'Girls'}</th>
                <th>${isSwahiliDoc ? 'Wavulana' : 'Boys'}</th>
                <th>${isSwahiliDoc ? 'Jumla' : 'Total'}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style="text-align:center;">${regGirls}</td>
                <td style="text-align:center;">${regBoys}</td>
                <td style="text-align:center; font-weight:bold;">${regTotal}</td>
                <td style="text-align:center;">${presGirls}</td>
                <td style="text-align:center;">${presBoys}</td>
                <td style="text-align:center; font-weight:bold;">${presTotal}</td>
              </tr>
            </tbody>
          </table>

          <div class="comp-line"><strong>${isSwahiliDoc ? 'Umahiri Mkuu:' : 'Main Competence:'}</strong> ${escapeHtml(activeActivity.mainComp)}</div>
          <div class="comp-line"><strong>${isSwahiliDoc ? 'Umahiri Mahususi:' : 'Specific Competence:'}</strong> ${escapeHtml(activeActivity.specComp)}</div>
          <div class="comp-line"><strong>${isSwahiliDoc ? 'Shughuli Kuu ya Ujifunzaji:' : 'Main Activity:'}</strong> ${escapeHtml(activeActivity.mainAct)}</div>
          <div class="comp-line"><strong>${isSwahiliDoc ? 'Shughuli Mahususi ya Ujifunzaji:' : 'Specific Activity:'}</strong> ${escapeHtml(specificActivityText)}</div>
          <div class="comp-line"><strong>${isSwahiliDoc ? 'Zana za Kufundishia na Kujifunzia:' : 'Teaching and Learning Resources:'}</strong> ${escapeHtml(resourcesText)}</div>
          <div class="comp-line"><strong>${isSwahiliDoc ? 'Rejea:' : 'References:'}</strong> ${escapeHtml(referencesText)}</div>

          <div class="section-heading">${isSwahiliDoc ? 'Mchakato wa Ufundishaji na Ujifunzaji' : 'Teaching and Learning Process'}</div>

          <table class="tie-grid">
            <thead>
              <tr>
                <th style="width:16%;">${isSwahiliDoc ? 'Hatua' : 'Stages'}</th>
                <th style="width:10%;">${isSwahiliDoc ? 'Muda (Dakika)' : 'Time (Minutes)'}</th>
                <th style="width:26%;">${isSwahiliDoc ? 'Shughuli za Ufundishaji' : 'Teaching Activities'}</th>
                <th style="width:26%;">${isSwahiliDoc ? 'Shughuli za Ujifunzaji' : 'Learning Activities'}</th>
                <th style="width:22%;">${isSwahiliDoc ? 'Vigezo vya Upimaji' : 'Assessment Criteria'}</th>
              </tr>
            </thead>
            <tbody>
              ${stageRowsHtml}
            </tbody>
          </table>

          <div class="remarks-box">
            <strong>${isSwahiliDoc ? 'Maoni:' : 'Remarks:'}</strong>
            ${
              remarksText.trim()
                ? `<p style="margin-top:4pt;">${escapeHtml(remarksText)}</p>`
                : `<p style="margin-top:6pt; border-bottom:1px dotted #000000; height:18pt;">&nbsp;</p><p style="margin-top:6pt; border-bottom:1px dotted #000000; height:18pt;">&nbsp;</p><p style="margin-top:6pt; border-bottom:1px dotted #000000; height:18pt;">&nbsp;</p>`
            }
          </div>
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
      console.error('Lesson plan Word export failed:', err);
      flashDownloadNotice('Could not prepare the Word file right now. Please try PDF (.pdf) or try again.');
    } finally {
      setDownloadingFormat(null);
    }
  };

  return (
    <div className="tie-lp-root w-full">
      <style>{`
        .tie-lp-sheet {
          font-family: 'Times New Roman', Times, serif;
          color: #000000;
          line-height: 1.4;
        }
        .tie-lp-title {
          text-align: center;
          font-weight: 700;
          font-size: 18px;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          margin-bottom: 14px;
          color: #000000;
        }
        .tie-lp-meta-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 6px 24px;
          font-size: 13px;
          margin-bottom: 14px;
          color: #000000;
        }
        .tie-lp-meta-line {
          display: flex;
          align-items: baseline;
          gap: 6px;
        }
        .tie-lp-meta-val {
          flex: 1;
          border-bottom: 1px dotted #334155;
          padding-bottom: 1px;
          font-weight: 600;
        }
        .tie-lp-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 12.5px;
          margin-bottom: 14px;
          color: #000000;
        }
        .tie-lp-table th,
        .tie-lp-table td {
          border: 1px solid #000000;
          padding: 6px 8px;
          vertical-align: top;
          color: #000000;
        }
        .tie-lp-table th {
          background-color: #f8fafc;
          font-weight: 700;
          text-align: center;
        }
        .tie-lp-comp-block {
          font-size: 13px;
          margin-bottom: 16px;
          color: #000000;
        }
        .tie-lp-comp-block p {
          margin: 5px 0;
        }
        .tie-lp-section-title {
          text-align: center;
          font-weight: 700;
          font-size: 15px;
          margin: 14px 0 8px 0;
          color: #000000;
        }
        @media print {
          @page { size: A4 portrait; margin: 1.4cm; }
          body * { visibility: hidden; }
          #lessonPlanDoc, #lessonPlanDoc * { visibility: visible; }
          #lessonPlanDoc {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            box-shadow: none !important;
            border: none !important;
            padding: 0 !important;
          }
          .tie-lp-no-print { display: none !important; }
        }
      `}</style>

      {/* Top Utility Bar */}
      <div className="tie-lp-no-print elimika-glass-panel rounded-2xl p-3.5 sm:p-4 mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {onOpenSchemeOfWork && (
            <button
              type="button"
              onClick={() => onOpenSchemeOfWork(subject, formKey)}
              className="px-3 py-2 rounded-xl elimika-glass-card hover:bg-indigo-600 hover:text-white text-slate-800 dark:text-slate-100 text-xs font-bold cursor-pointer transition-colors"
            >
              ← View Linked Scheme of Work
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowStageEditor((v) => !v)}
            className={`px-3 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
              showStageEditor
                ? 'bg-teal-600 text-white'
                : 'elimika-glass-card text-slate-800 dark:text-slate-100 hover:bg-teal-50 dark:hover:bg-slate-800'
            }`}
          >
            {showStageEditor ? '✕ Close Stage Editor' : '✏️ Edit 4-Stage Table'}
          </button>
          <button
            type="button"
            onClick={() => setShowTieGuide((v) => !v)}
            className={`px-3 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
              showTieGuide
                ? 'bg-slate-800 text-white'
                : 'elimika-glass-card text-slate-700 dark:text-slate-200'
            }`}
          >
            {showTieGuide ? 'Hide TIE Stage Guide' : '📖 TIE 4-Stage Guide'}
          </button>
        </div>
      </div>

      {/* Optional Official TIE 4-Stage Explanation Guide (from official TIE PDF pp. 1-2) */}
      {showTieGuide && (
        <div className="tie-lp-no-print elimika-glass-panel rounded-2xl p-4 mb-4 border-l-4 border-l-teal-600 text-xs text-slate-700 dark:text-slate-200 space-y-2">
          <div className="font-black text-slate-900 dark:text-white uppercase tracking-wide">
            Official TIE 4-Stage Competence-Based Lesson Plan Guide
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            <div className="elimika-glass-card rounded-xl p-2.5">
              <strong className="block text-teal-700 dark:text-teal-300 mb-0.5">1. Introduction</strong>
              Elicit prior knowledge, arouse curiosity (discussion, KWL chart, songs, games), and identify misconceptions to connect past experience with the target lesson.
            </div>
            <div className="elimika-glass-card rounded-xl p-2.5">
              <strong className="block text-teal-700 dark:text-teal-300 mb-0.5">2. Competence Development</strong>
              Provide concrete learning experiences (reading, videos, audio, discussion, investigation, observation, peer work) and let students present and clarify what they learnt.
            </div>
            <div className="elimika-glass-card rounded-xl p-2.5">
              <strong className="block text-teal-700 dark:text-teal-300 mb-0.5">3. Design</strong>
              Guide students to apply acquired knowledge and skills in new contexts—drawing, storytelling, designing models, or solving real-life challenges.
            </div>
            <div className="elimika-glass-card rounded-xl p-2.5">
              <strong className="block text-teal-700 dark:text-teal-300 mb-0.5">4. Realisation</strong>
              Focus on self- and peer-assessment (portfolios, performance tasks, interviews, physical models, quizzes) while observing, assisting, and collecting evidence.
            </div>
            <div className="elimika-glass-card rounded-xl p-2.5">
              <strong className="block text-teal-700 dark:text-teal-300 mb-0.5">Assessment Criteria</strong>
              Prepare observable formative performance indicators for each stage before entering class (e.g., &ldquo;A picture of a cat is drawn.&rdquo;).
            </div>
            <div className="elimika-glass-card rounded-xl p-2.5">
              <strong className="block text-teal-700 dark:text-teal-300 mb-0.5">Remarks</strong>
              Write reflective post-lesson observations grounded in assessment criteria: strengths/weaknesses, areas needing support, and proposed method/material/pacing adjustments.
            </div>
          </div>
        </div>
      )}

      {/* Main Responsive Split Layout: Left Controls + Right Official TIE A4 Sheet */}
      <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-4 items-start">
        {/* Left Control Sidebar */}
        <aside className="tie-lp-no-print elimika-glass-panel rounded-2xl p-4 space-y-4">
          <div className="border-b-2 border-slate-200/70 dark:border-slate-700/70 pb-2">
            <div className="text-xs font-black text-teal-700 dark:text-teal-300 uppercase tracking-wide">
              1. Pick From Scheme of Work
            </div>
            {schemeContextNote && (
              <div className="mt-1.5 px-2.5 py-1 rounded-lg bg-teal-50 dark:bg-teal-900/40 text-teal-800 dark:text-teal-200 text-[11px] font-bold">
                Linked from Scheme: {schemeContextNote}
              </div>
            )}
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => handleLevelChange('PRIMARY')}
                className={`py-1.5 px-1.5 rounded-xl text-[11px] font-black cursor-pointer transition-colors ${
                  educationLevel === 'PRIMARY'
                    ? 'bg-teal-600 text-white shadow-2xs'
                    : 'elimika-glass-card text-slate-700 dark:text-slate-200'
                }`}
              >
                Primary (III–VI)
              </button>
              <button
                type="button"
                onClick={() => handleLevelChange('O-LEVEL')}
                className={`py-1.5 px-1.5 rounded-xl text-[11px] font-black cursor-pointer transition-colors ${
                  educationLevel === 'O-LEVEL'
                    ? 'bg-teal-600 text-white shadow-2xs'
                    : 'elimika-glass-card text-slate-700 dark:text-slate-200'
                }`}
              >
                O-Level (I–IV)
              </button>
              <button
                type="button"
                onClick={() => handleLevelChange('A-LEVEL')}
                className={`py-1.5 px-1.5 rounded-xl text-[11px] font-black cursor-pointer transition-colors ${
                  educationLevel === 'A-LEVEL'
                    ? 'bg-teal-600 text-white shadow-2xs'
                    : 'elimika-glass-card text-slate-700 dark:text-slate-200'
                }`}
              >
                A-Level (V–VI)
              </button>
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
                    className={`py-1.5 px-2 rounded-xl text-[11px] font-black cursor-pointer transition-colors ${
                      primaryMedium === 'ENGLISH'
                        ? 'bg-emerald-600 text-white shadow-2xs'
                        : 'elimika-glass-card text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    English Medium
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePrimaryMediumChange('SWAHILI')}
                    className={`py-1.5 px-2 rounded-xl text-[11px] font-black cursor-pointer transition-colors ${
                      primaryMedium === 'SWAHILI'
                        ? 'bg-emerald-600 text-white shadow-2xs'
                        : 'elimika-glass-card text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    Swahili Medium (Kiswahili)
                  </button>
                </div>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                Subject ({levelSubjectOptions.length}{' '}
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
                value={subject}
                onChange={(e) => handleSubjectChange(e.target.value as TieSubjectKey)}
                className="w-full px-2.5 py-2 rounded-xl elimika-glass-card bg-white/80 dark:bg-slate-900/70 text-slate-900 dark:text-white font-bold text-xs cursor-pointer"
              >
                {levelSubjectOptions.map((opt) => (
                  <option key={opt.key} value={opt.key}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {educationLevel === 'PRIMARY' ? 'Standard / Class' : 'Class / Form'}
                </label>
                <select
                  value={formKey}
                  onChange={(e) => handleFormChange(e.target.value as TieFormKey)}
                  className="w-full px-2.5 py-2 rounded-xl elimika-glass-card bg-white/80 dark:bg-slate-900/70 text-slate-900 dark:text-white font-bold text-xs cursor-pointer"
                >
                  {availableForms.map((fk) => (
                    <option key={fk} value={fk}>
                      {isSwahiliDoc ? SWAHILI_FORM_LABELS[fk] : fk}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Lesson Length
                </label>
                <div className="grid grid-cols-2 gap-1">
                  <button
                    type="button"
                    onClick={() => handleDurationPresetChange(40)}
                    className={`py-2 rounded-xl text-[11px] font-black cursor-pointer transition-colors ${
                      durationPreset === 40
                        ? 'bg-teal-600 text-white'
                        : 'elimika-glass-card text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    40 Min
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDurationPresetChange(80)}
                    className={`py-2 rounded-xl text-[11px] font-black cursor-pointer transition-colors ${
                      durationPreset === 80
                        ? 'bg-teal-600 text-white'
                        : 'elimika-glass-card text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    80 Min
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                Scheme Activity ({activeSyllabus.activities.length} in {formKey})
              </label>
              <select
                value={selectedActivityIdx}
                onChange={(e) => handleActivityChange(Number(e.target.value))}
                className="w-full px-2.5 py-2 rounded-xl elimika-glass-card bg-white/80 dark:bg-slate-900/70 text-slate-900 dark:text-white font-semibold text-xs cursor-pointer"
              >
                {activeSyllabus.activities.map((act, idx) => (
                  <option key={`${act.code}-${idx}`} value={idx}>
                    [{act.code}] {act.title} ({act.periods}p)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                Specific Learning Activity ({lessonBreakdown.length} lesson
                {lessonBreakdown.length > 1 ? 's' : ''} · max 2 periods each)
              </label>
              {lessonBreakdown.length > 1 && (
                <select
                  value={selectedSpecIdx >= 0 ? selectedSpecIdx : 0}
                  onChange={(e) => handleSpecActivityChoice(Number(e.target.value))}
                  className="w-full mb-1.5 px-2.5 py-1.5 rounded-xl elimika-glass-card bg-white/80 dark:bg-slate-900/70 text-slate-800 dark:text-slate-100 font-semibold text-[11px] cursor-pointer"
                >
                  {lessonBreakdown.map((ls, idx) => (
                    <option key={ls.lessonIndex} value={idx}>
                      Lesson {ls.lessonIndex} ({ls.periods}p · {ls.durationMinutes}m):{' '}
                      {ls.text.slice(0, 62)}
                      {ls.text.length > 62 ? '…' : ''}
                    </option>
                  ))}
                </select>
              )}
              <textarea
                rows={3}
                value={specificActivityText}
                onChange={(e) => setSpecificActivityText(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-xl elimika-glass-card bg-transparent text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:border-teal-600"
              />
            </div>
          </div>

          <div className="border-b-2 border-slate-200/70 dark:border-slate-700/70 pb-1.5 pt-1 text-xs font-black text-teal-700 dark:text-teal-300 uppercase tracking-wide">
            2. Lesson Header &amp; Attendance
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Name of School
                </label>
                <input
                  type="text"
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-xl elimika-glass-card bg-transparent text-slate-900 dark:text-white font-semibold text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Teacher&apos;s Name
                </label>
                <input
                  type="text"
                  value={teacherName}
                  onChange={(e) => setTeacherName(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-xl elimika-glass-card bg-transparent text-slate-900 dark:text-white font-semibold text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Time
                </label>
                <input
                  type="text"
                  value={timeSlotText}
                  onChange={(e) => setTimeSlotText(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-xl elimika-glass-card bg-transparent text-slate-900 dark:text-white font-semibold text-[11px]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Date
                </label>
                <input
                  type="date"
                  value={lessonDate}
                  onChange={(e) => setLessonDate(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-xl elimika-glass-card bg-transparent text-slate-900 dark:text-white font-semibold text-[11px]"
                />
              </div>
            </div>

            <div className="elimika-glass-card rounded-xl p-2.5 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-800 dark:text-slate-100">
                <span>{isPrimaryDoc ? 'Number of Pupils' : 'Number of Students'}</span>
                <span className="text-teal-700 dark:text-teal-300">
                  Reg: {regTotal} · Pres: {presTotal}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500">Reg G</label>
                  <input
                    type="number"
                    min={0}
                    value={regGirls}
                    onChange={(e) => setRegGirls(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full px-2 py-1 rounded-lg elimika-glass-card bg-transparent text-xs font-bold text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500">Reg B</label>
                  <input
                    type="number"
                    min={0}
                    value={regBoys}
                    onChange={(e) => setRegBoys(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full px-2 py-1 rounded-lg elimika-glass-card bg-transparent text-xs font-bold text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500">Pres G</label>
                  <input
                    type="number"
                    min={0}
                    value={presGirls}
                    onChange={(e) => setPresGirls(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full px-2 py-1 rounded-lg elimika-glass-card bg-transparent text-xs font-bold text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500">Pres B</label>
                  <input
                    type="number"
                    min={0}
                    value={presBoys}
                    onChange={(e) => setPresBoys(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full px-2 py-1 rounded-lg elimika-glass-card bg-transparent text-xs font-bold text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                Teaching &amp; Learning Resources
              </label>
              <textarea
                rows={2}
                value={resourcesText}
                onChange={(e) => setResourcesText(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-xl elimika-glass-card bg-transparent text-slate-900 dark:text-white text-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                References
              </label>
              <textarea
                rows={2}
                value={referencesText}
                onChange={(e) => setReferencesText(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-xl elimika-glass-card bg-transparent text-slate-900 dark:text-white text-xs"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300">
                  Remarks
                </label>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleRemarksModeToggle('blank')}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer ${
                      remarksMode === 'blank'
                        ? 'bg-teal-600 text-white'
                        : 'elimika-glass-card text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Blank Lines
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemarksModeToggle('draft')}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer ${
                      remarksMode === 'draft'
                        ? 'bg-teal-600 text-white'
                        : 'elimika-glass-card text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Reflective Draft
                  </button>
                </div>
              </div>
              {remarksMode === 'draft' && (
                <textarea
                  rows={3}
                  value={remarksText}
                  onChange={(e) => setRemarksText(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-xl elimika-glass-card bg-transparent text-slate-900 dark:text-white text-xs"
                />
              )}
            </div>
          </div>
        </aside>

        {/* Right Side: Optional Stage Editor + Crisp Official TIE Lesson Plan Paper */}
        <div className="space-y-4 min-w-0">
          {showStageEditor && (
            <div className="tie-lp-no-print elimika-glass-panel rounded-2xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/70 dark:border-slate-700/70 pb-2">
                <div>
                  <div className="text-xs font-black text-slate-900 dark:text-white uppercase">
                    Edit Teaching &amp; Learning Process Stages ({totalStageMins} Minutes Total)
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Customize time allocation, teaching/learning activities, and formative assessment criteria.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleResetStages}
                  className="px-2.5 py-1 rounded-lg elimika-glass-card text-[11px] font-bold text-slate-700 dark:text-slate-200 hover:text-teal-600 cursor-pointer"
                >
                  ↻ Regenerate Fresh Wording
                </button>
              </div>

              <div className="space-y-3">
                {stages.map((st, idx) => (
                  <div key={st.key} className="elimika-glass-card rounded-xl p-3 space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-black text-teal-700 dark:text-teal-300">
                        {idx + 1}. {isSwahiliDoc ? st.labelSw : st.labelEn}
                      </span>
                      <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-600 dark:text-slate-300">
                        Minutes:
                        <input
                          type="number"
                          min={1}
                          max={120}
                          value={st.minutes}
                          onChange={(e) =>
                            updateStageField(idx, 'minutes', Math.max(1, Number(e.target.value) || 1))
                          }
                          className="w-14 px-2 py-0.5 rounded-lg elimika-glass-card bg-transparent text-xs font-black text-slate-900 dark:text-white"
                        />
                      </label>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase mb-0.5">
                          Teaching Activities
                        </label>
                        <textarea
                          rows={3}
                          value={st.teachingActivities}
                          onChange={(e) => updateStageField(idx, 'teachingActivities', e.target.value)}
                          className="w-full px-2 py-1 rounded-lg elimika-glass-card bg-transparent text-xs text-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase mb-0.5">
                          Learning Activities
                        </label>
                        <textarea
                          rows={3}
                          value={st.learningActivities}
                          onChange={(e) => updateStageField(idx, 'learningActivities', e.target.value)}
                          className="w-full px-2 py-1 rounded-lg elimika-glass-card bg-transparent text-xs text-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase mb-0.5">
                          Assessment Criteria
                        </label>
                        <textarea
                          rows={3}
                          value={st.assessmentCriteria}
                          onChange={(e) => updateStageField(idx, 'assessmentCriteria', e.target.value)}
                          className="w-full px-2 py-1 rounded-lg elimika-glass-card bg-transparent text-xs text-slate-900 dark:text-white"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Crisp Official TIE A4 Paper Preview */}
          <main className="bg-white border border-slate-300 rounded-xl p-5 sm:p-8 shadow-xs overflow-x-auto">
            <div id="lessonPlanDoc" className="tie-lp-sheet min-w-[640px] max-w-[820px] mx-auto">
              <div className="tie-lp-title">
                {isSwahiliDoc ? 'ANDALIO LA SOMO' : 'LESSON PLAN'}
              </div>

              {/* Official 2-Column Dotted Metadata Grid */}
              <div className="tie-lp-meta-grid">
                <div className="tie-lp-meta-line">
                  <strong>{isSwahiliDoc ? 'Jina la Shule:' : 'Name of School:'}</strong>
                  <span className="tie-lp-meta-val">{schoolName}</span>
                </div>
                <div className="tie-lp-meta-line">
                  <strong>{isSwahiliDoc ? 'Jina la Mwalimu:' : "Teacher's Name:"}</strong>
                  <span className="tie-lp-meta-val">{teacherName}</span>
                </div>
                <div className="tie-lp-meta-line">
                  <strong>
                    {isSwahiliDoc
                      ? isPrimaryDoc
                        ? 'Darasa:'
                        : 'Kidato:'
                      : isPrimaryDoc
                      ? 'Class:'
                      : 'Form:'}
                  </strong>
                  <span className="tie-lp-meta-val">{displayFormLabel}</span>
                </div>
                <div className="tie-lp-meta-line">
                  <strong>{isSwahiliDoc ? 'Somo:' : 'Subject:'}</strong>
                  <span className="tie-lp-meta-val">{subject}</span>
                </div>
                <div className="tie-lp-meta-line">
                  <strong>{isSwahiliDoc ? 'Muda:' : 'Time:'}</strong>
                  <span className="tie-lp-meta-val">{timeSlotText}</span>
                </div>
                <div className="tie-lp-meta-line">
                  <strong>{isSwahiliDoc ? 'Tarehe:' : 'Date:'}</strong>
                  <span className="tie-lp-meta-val">{lessonDate}</span>
                </div>
              </div>

              {/* Official Number of Students / Pupils Table */}
              <table className="tie-lp-table">
                <thead>
                  <tr>
                    <th colSpan={6}>
                      {isSwahiliDoc
                        ? 'Idadi ya Wanafunzi'
                        : isPrimaryDoc
                        ? 'Number of pupils'
                        : 'Number of students'}
                    </th>
                  </tr>
                  <tr>
                    <th colSpan={3}>{isSwahiliDoc ? 'Waliosajiliwa' : 'Registered'}</th>
                    <th colSpan={3}>{isSwahiliDoc ? 'Waliohudhuria' : 'Present'}</th>
                  </tr>
                  <tr>
                    <th>{isSwahiliDoc ? 'Wasichana' : 'Girls'}</th>
                    <th>{isSwahiliDoc ? 'Wavulana' : 'Boys'}</th>
                    <th>{isSwahiliDoc ? 'Jumla' : 'Total'}</th>
                    <th>{isSwahiliDoc ? 'Wasichana' : 'Girls'}</th>
                    <th>{isSwahiliDoc ? 'Wavulana' : 'Boys'}</th>
                    <th>{isSwahiliDoc ? 'Jumla' : 'Total'}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td style={{ textAlign: 'center' }}>{regGirls}</td>
                    <td style={{ textAlign: 'center' }}>{regBoys}</td>
                    <td style={{ textAlign: 'center', fontWeight: 700 }}>{regTotal}</td>
                    <td style={{ textAlign: 'center' }}>{presGirls}</td>
                    <td style={{ textAlign: 'center' }}>{presBoys}</td>
                    <td style={{ textAlign: 'center', fontWeight: 700 }}>{presTotal}</td>
                  </tr>
                </tbody>
              </table>

              {/* 6 Official Competence & Activity Lines */}
              <div className="tie-lp-comp-block">
                <p>
                  <strong>{isSwahiliDoc ? 'Umahiri Mkuu:' : 'Main Competence:'}</strong>{' '}
                  {activeActivity.mainComp}
                </p>
                <p>
                  <strong>{isSwahiliDoc ? 'Umahiri Mahususi:' : 'Specific Competence:'}</strong>{' '}
                  {activeActivity.specComp}
                </p>
                <p>
                  <strong>{isSwahiliDoc ? 'Shughuli Kuu ya Ujifunzaji:' : 'Main Activity:'}</strong>{' '}
                  {activeActivity.mainAct}
                </p>
                <p>
                  <strong>
                    {isSwahiliDoc ? 'Shughuli Mahususi ya Ujifunzaji:' : 'Specific Activity:'}
                  </strong>{' '}
                  {specificActivityText}
                </p>
                <p>
                  <strong>
                    {isSwahiliDoc
                      ? 'Zana za Kufundishia na Kujifunzia:'
                      : 'Teaching and Learning Resources:'}
                  </strong>{' '}
                  {resourcesText}
                </p>
                <p>
                  <strong>{isSwahiliDoc ? 'Rejea:' : 'References:'}</strong> {referencesText}
                </p>
              </div>

              {/* Official 4-Stage Teaching and Learning Process Table */}
              <div className="tie-lp-section-title">
                {isSwahiliDoc
                  ? 'Mchakato wa Ufundishaji na Ujifunzaji'
                  : 'Teaching and Learning Process'}
              </div>

              <table className="tie-lp-table">
                <thead>
                  <tr>
                    <th style={{ width: '16%' }}>{isSwahiliDoc ? 'Hatua' : 'Stages'}</th>
                    <th style={{ width: '10%' }}>
                      {isSwahiliDoc ? 'Muda (Dakika)' : 'Time (Minutes)'}
                    </th>
                    <th style={{ width: '26%' }}>
                      {isSwahiliDoc ? 'Shughuli za Ufundishaji' : 'Teaching Activities'}
                    </th>
                    <th style={{ width: '26%' }}>
                      {isSwahiliDoc ? 'Shughuli za Ujifunzaji' : 'Learning Activities'}
                    </th>
                    <th style={{ width: '22%' }}>
                      {isSwahiliDoc ? 'Vigezo vya Upimaji' : 'Assessment Criteria'}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {stages.map((st) => (
                    <tr key={st.key}>
                      <td style={{ fontWeight: 700 }}>
                        {isSwahiliDoc ? st.labelSw : st.labelEn}
                      </td>
                      <td style={{ textAlign: 'center', fontWeight: 600 }}>{st.minutes}</td>
                      <td>{st.teachingActivities}</td>
                      <td>{st.learningActivities}</td>
                      <td>{st.assessmentCriteria}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Official Remarks Section */}
              <div style={{ marginTop: 14, fontSize: 13 }}>
                <strong>{isSwahiliDoc ? 'Maoni:' : 'Remarks:'}</strong>
                {remarksText.trim() ? (
                  <p style={{ marginTop: 4 }}>{remarksText}</p>
                ) : (
                  <div style={{ marginTop: 8 }}>
                    <div style={{ borderBottom: '1px dotted #475569', height: 22 }} />
                    <div style={{ borderBottom: '1px dotted #475569', height: 22 }} />
                    <div style={{ borderBottom: '1px dotted #475569', height: 22 }} />
                  </div>
                )}
              </div>
            </div>
          </main>
        </div>
      </div>

      {/* Bottom Download Section (shown after finishing details and preview) */}
      <div className="tie-lp-no-print mt-5 elimika-glass-panel rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="text-xs font-black text-teal-700 dark:text-teal-300 uppercase tracking-wide">
              {isSwahiliDoc ? '3. Pakua Andalio la Somo' : '3. Download Lesson Plan'}
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
              {isSwahiliDoc
                ? 'Ukimaliza kujaza taarifa zote, pakua Andalio la Somo kama PDF au Word.'
                : 'Once you have finished filling in all lesson details, download your Lesson Plan below.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={downloadingFormat !== null}
              onClick={handleDownloadPdf}
              className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-60 disabled:cursor-wait text-white text-xs font-black cursor-pointer shadow-xs transition-colors"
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
              onClick={handleDownloadWord}
              className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-60 disabled:cursor-wait text-white text-xs font-black cursor-pointer shadow-xs transition-colors"
            >
              {downloadingFormat === 'word'
                ? isSwahiliDoc
                  ? '⏳ Inaandaa Word...'
                  : '⏳ Preparing Word...'
                : '⬇ Download Word (.doc)'}
            </button>
          </div>
        </div>

        {downloadNotice && (
          <div
            role="status"
            className="px-3.5 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-100 text-xs font-bold flex items-start justify-between gap-2"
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
    </div>
  );
};

export default TieLessonPlanGenerator;
