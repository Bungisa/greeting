import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Check,
  Database,
  Edit3,
  FolderOpen,
  Layers,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Save,
  Search,
  Shuffle,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { PaperRecord, TIE_CURRICULUM_SUBJECTS } from '../../data/curriculumData';
import {
  ClassroomGameQuestion,
  ClassroomQuestionDifficulty,
  filterQuestionBank,
  getAvailableSubjectsForClass,
  getDistinctBankTopics,
  getUnifiedElimikaQuestionBank,
  loadSavedTeacherGames,
  MATH_NOTATION_SNIPPETS,
  PLAY_CLASSES,
  QuestionBankFilterCriteria,
  SavedTeacherClassroomGame,
} from '../../games/teacherClassroomGameEngine';
import { MathText } from '../../utils/mathRenderer';

export interface ArenaQuestion {
  id: string;
  prompt: string;
  correctAnswer: string;
  distractors: string[];
  source: 'default' | 'bank' | 'custom' | 'ai';
  difficulty?: ClassroomQuestionDifficulty;
  cls?: string;
  subject?: string;
  topic?: string;
}

export interface SavedArenaQuestionSet {
  id: string;
  title: string;
  questions: ArenaQuestion[];
  shuffleOrder: boolean;
  createdAt: string;
  updatedAt: string;
}

const ARENA_SAVED_SETS_KEY = 'elimika_math_arena_custom_sets_v1';
const ARENA_ACTIVE_SET_KEY = 'elimika_math_arena_active_roster_v1';

export const DEFAULT_ARENA_CHALLENGES: ArenaQuestion[] = [
  { id: 'def-1', prompt: 'log₁₀(100) + 3 =', correctAnswer: '5', distractors: ['4', '7', '12'], source: 'default', difficulty: 'Easy', subject: 'Basic Mathematics' },
  { id: 'def-2', prompt: 'Solve 2x - 4 = 10 → x =', correctAnswer: '7', distractors: ['3', '5', '9'], source: 'default', difficulty: 'Easy', subject: 'Basic Mathematics' },
  { id: 'def-3', prompt: 'Determinant of [[4, 1], [2, 3]] =', correctAnswer: '10', distractors: ['6', '14', '8'], source: 'default', difficulty: 'Medium', subject: 'Basic Mathematics' },
  { id: 'def-4', prompt: '2 sin(30°) + 8 =', correctAnswer: '9', distractors: ['6', '10', '11'], source: 'default', difficulty: 'Medium', subject: 'Basic Mathematics' },
  { id: 'def-5', prompt: '√81 + √16 =', correctAnswer: '13', distractors: ['11', '15', '17'], source: 'default', difficulty: 'Easy', subject: 'Basic Mathematics' },
  { id: 'def-6', prompt: 'Gradient through (1,2) & (3,14) =', correctAnswer: '6', distractors: ['4', '8', '12'], source: 'default', difficulty: 'Medium', subject: 'Basic Mathematics' },
  { id: 'def-7', prompt: '3² + 4² =', correctAnswer: '25', distractors: ['14', '21', '49'], source: 'default', difficulty: 'Easy', subject: 'Basic Mathematics' },
  { id: 'def-8', prompt: 'log₂(32) =', correctAnswer: '5', distractors: ['4', '6', '8'], source: 'default', difficulty: 'Medium', subject: 'Basic Mathematics' },
  { id: 'def-9', prompt: 'Solve 5x + 3 = 23 → x =', correctAnswer: '4', distractors: ['3', '5', '6'], source: 'default', difficulty: 'Easy', subject: 'Basic Mathematics' },
  { id: 'def-10', prompt: 'Sum of interior angles of triangle ÷ 10 =', correctAnswer: '18', distractors: ['9', '36', '12'], source: 'default', difficulty: 'Easy', subject: 'Basic Mathematics' },
  { id: 'def-11', prompt: 'If f(x) = x² - 1, find f(4) =', correctAnswer: '15', distractors: ['17', '12', '8'], source: 'default', difficulty: 'Medium', subject: 'Basic Mathematics' },
  { id: 'def-12', prompt: 'LCM of 4 and 6 =', correctAnswer: '12', distractors: ['24', '8', '18'], source: 'default', difficulty: 'Easy', subject: 'Basic Mathematics' },
  { id: 'def-13', prompt: '2³ × 3 =', correctAnswer: '24', distractors: ['18', '12', '36'], source: 'default', difficulty: 'Easy', subject: 'Basic Mathematics' },
  { id: 'def-14', prompt: 'cos(0°) + tan(45°) =', correctAnswer: '2', distractors: ['1', '0', '3'], source: 'default', difficulty: 'Medium', subject: 'Basic Mathematics' },
  { id: 'def-15', prompt: 'Solve x/3 + 2 = 6 → x =', correctAnswer: '12', distractors: ['9', '15', '18'], source: 'default', difficulty: 'Easy', subject: 'Basic Mathematics' },
  { id: 'def-16', prompt: 'Area of circle (r=7, π=22/7) ÷ 11 =', correctAnswer: '14', distractors: ['7', '22', '28'], source: 'default', difficulty: 'Hard', subject: 'Basic Mathematics' },
  { id: 'def-17', prompt: '7! ÷ 6! =', correctAnswer: '7', distractors: ['6', '42', '1'], source: 'default', difficulty: 'Medium', subject: 'Advanced Mathematics' },
  { id: 'def-18', prompt: 'Mean of 4, 8, 12, 16 =', correctAnswer: '10', distractors: ['8', '12', '14'], source: 'default', difficulty: 'Easy', subject: 'Basic Mathematics' },
  { id: 'def-19', prompt: 'Kinetic Energy (m=2kg, v=4m/s) =', correctAnswer: '16', distractors: ['8', '32', '12'], source: 'default', difficulty: 'Medium', subject: 'Physics' },
  { id: 'def-20', prompt: 'Ohm’s Law: V = I×R (I=3A, R=7Ω) =', correctAnswer: '21', distractors: ['10', '14', '28'], source: 'default', difficulty: 'Easy', subject: 'Physics' },
];

export function formatArenaOrbLabel(raw: string): string {
  if (!raw) return '';
  let text = String(raw).trim();
  // Strip wrapping $ or $$ delimiters
  text = text.replace(/\$\$/g, '').replace(/\$/g, '');
  // Convert common LaTeX commands to clean readable unicode for canvas orbs
  text = text
    .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '$1/$2')
    .replace(/\\sqrt\[([^{}]+)\]\{([^{}]+)\}/g, '$1√($2)')
    .replace(/\\sqrt\{([^{}]+)\}/g, '√$1')
    .replace(/\\times/g, '×')
    .replace(/\\cdot/g, '·')
    .replace(/\\div/g, '÷')
    .replace(/\\pm/g, '±')
    .replace(/\\pi/g, 'π')
    .replace(/\\theta/g, 'θ')
    .replace(/\\alpha/g, 'α')
    .replace(/\\beta/g, 'β')
    .replace(/\\Delta/g, 'Δ')
    .replace(/\\Omega/g, 'Ω')
    .replace(/\\le/g, '≤')
    .replace(/\\ge/g, '≥')
    .replace(/\\neq/g, '≠')
    .replace(/\\approx/g, '≈')
    .replace(/\\infty/g, '∞')
    .replace(/\^\\circ/g, '°')
    .replace(/\\circ/g, '°')
    .replace(/\\log_\{([^{}]+)\}/g, 'log_$1')
    .replace(/\\text\{([^{}]+)\}/g, '$1')
    .replace(/\\mathrm\{([^{}]+)\}/g, '$1')
    .replace(/\\left|\\right/g, '')
    .replace(/\^2\b/g, '²')
    .replace(/\^3\b/g, '³')
    .replace(/\{([^{}]+)\}/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
  return text;
}

export function convertClassroomQuestionToArenaQuestion(
  q: ClassroomGameQuestion,
  sourceOverride?: ArenaQuestion['source']
): ArenaQuestion | null {
  if (!q || !q.question?.trim()) return null;

  let options: string[] = [];
  let correctIdx = 0;

  if (q.questionType === 'true_false') {
    options = ['True', 'False'];
    correctIdx = q.correctIndex === 1 ? 1 : 0;
  } else if (Array.isArray(q.options) && q.options.filter((o) => String(o || '').trim()).length >= 2) {
    const cleaned = q.options.map((o) => String(o || '').trim()).filter(Boolean);
    const rawTarget = String(q.options[q.correctIndex] || q.shortAnswer || cleaned[0] || '').trim();
    const unique: string[] = [];
    const seen = new Set<string>();
    for (const opt of cleaned) {
      const key = opt.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(opt);
      }
    }
    if (unique.length < 2) return null;
    options = unique.slice(0, 4);
    const foundIdx = options.findIndex((o) => o.toLowerCase() === rawTarget.toLowerCase());
    correctIdx = foundIdx >= 0 ? foundIdx : 0;
  } else {
    // Short-answer without choices cannot spawn distractor orbs cleanly unless numeric
    const numVal = Number(String(q.shortAnswer || '').trim());
    if (Number.isFinite(numVal) && String(q.shortAnswer || '').trim() !== '') {
      const step = Math.max(1, Math.round(Math.abs(numVal) * 0.25) || 2);
      options = [
        String(numVal),
        String(numVal + step),
        String(numVal - step),
        String(numVal + step * 2),
      ];
      correctIdx = 0;
    } else {
      return null;
    }
  }

  const correctAnswer = options[correctIdx];
  const distractors = options.filter((_, idx) => idx !== correctIdx);
  if (!correctAnswer || distractors.length === 0) return null;

  return {
    id: q.id || `arena-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    prompt: q.question.trim(),
    correctAnswer,
    distractors,
    source: sourceOverride || (q.source === 'ai' ? 'ai' : q.source === 'custom' ? 'custom' : 'bank'),
    difficulty: q.difficulty,
    cls: q.cls,
    subject: q.subject,
    topic: q.topic,
  };
}

function getArenaQuestionSignature(prompt: string, correctAnswer: string): string {
  return `${prompt.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()}::${correctAnswer.toLowerCase().trim()}`;
}

export function loadActiveArenaRoster(): {
  questions: ArenaQuestion[];
  setTitle: string;
  shuffleOrder: boolean;
} {
  try {
    const raw = window.localStorage.getItem(ARENA_ACTIVE_SET_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.questions) && parsed.questions.length > 0) {
        return {
          questions: parsed.questions,
          setTitle: typeof parsed.setTitle === 'string' && parsed.setTitle.trim() ? parsed.setTitle : 'Custom Arena Set',
          shuffleOrder: Boolean(parsed.shuffleOrder),
        };
      }
    }
  } catch {
    // ignore storage errors
  }
  return {
    questions: DEFAULT_ARENA_CHALLENGES,
    setTitle: 'Default STEM Arena (20 Qns)',
    shuffleOrder: false,
  };
}

export function saveActiveArenaRoster(payload: {
  questions: ArenaQuestion[];
  setTitle: string;
  shuffleOrder: boolean;
}): void {
  try {
    window.localStorage.setItem(ARENA_ACTIVE_SET_KEY, JSON.stringify(payload));
  } catch {
    // ignore storage errors
  }
}

export function loadSavedArenaSets(): SavedArenaQuestionSet[] {
  try {
    const raw = window.localStorage.getItem(ARENA_SAVED_SETS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveArenaSetToStorage(item: SavedArenaQuestionSet): SavedArenaQuestionSet[] {
  const existing = loadSavedArenaSets();
  const next = [item, ...existing.filter((s) => s.id !== item.id)].slice(0, 30);
  try {
    window.localStorage.setItem(ARENA_SAVED_SETS_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  return next;
}

export function deleteSavedArenaSet(id: string): SavedArenaQuestionSet[] {
  const next = loadSavedArenaSets().filter((s) => s.id !== id);
  try {
    window.localStorage.setItem(ARENA_SAVED_SETS_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  return next;
}

type CustomizerTab = 'roster' | 'bank' | 'custom' | 'ai_saved';

interface MathArenaQuestionCustomizerProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyAndPlay: (questions: ArenaQuestion[], setTitle: string, shuffleOrder: boolean) => void;
  questions: ArenaQuestion[];
  setQuestions: React.Dispatch<React.SetStateAction<ArenaQuestion[]>>;
  setTitle: string;
  setSetTitle: React.Dispatch<React.SetStateAction<string>>;
  shuffleOrder: boolean;
  setShuffleOrder: React.Dispatch<React.SetStateAction<boolean>>;
  initialClass?: string;
  initialSubject?: string;
  initialTopic?: string;
  allPapers?: PaperRecord[];
}

export const MathArenaQuestionCustomizer: React.FC<MathArenaQuestionCustomizerProps> = ({
  isOpen,
  onClose,
  onApplyAndPlay,
  questions,
  setQuestions,
  setTitle,
  setSetTitle,
  shuffleOrder,
  setShuffleOrder,
  initialClass = 'Form 4',
  initialSubject = 'Basic Mathematics',
  initialTopic = 'ALL',
  allPapers,
}) => {
  const [activeTab, setActiveTab] = useState<CustomizerTab>('roster');
  const [toast, setToast] = useState<{ text: string; tone: 'success' | 'info' | 'error' } | null>(null);
  const toastTimer = useRef<number | null>(null);

  const showToast = (text: string, tone: 'success' | 'info' | 'error' = 'success') => {
    setToast({ text, tone });
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2800);
  };

  // Unified Elimika Question Bank (same repository as Elimika Classroom Battle)
  const fullQuestionBank = useMemo(() => (isOpen ? getUnifiedElimikaQuestionBank() : []), [isOpen]);

  const [bankFilter, setBankFilter] = useState<QuestionBankFilterCriteria>({
    cls: initialClass || 'Form 4',
    subject: initialSubject || 'Basic Mathematics',
    topic: initialTopic && initialTopic !== 'ALL' ? initialTopic : 'ALL',
    subTopic: 'ALL',
    difficulty: 'ALL',
    questionType: 'ALL',
    searchQuery: '',
  });
  const [bankPickCount, setBankPickCount] = useState<number>(8);

  const bankSubjectsForClass = useMemo(() => {
    if (bankFilter.cls === 'ALL') {
      const allSubs = new Set<string>();
      Object.values(TIE_CURRICULUM_SUBJECTS).forEach((arr) => arr.forEach((s) => allSubs.add(s)));
      return Array.from(allSubs).sort();
    }
    return (
      getAvailableSubjectsForClass(bankFilter.cls, allPapers) ||
      TIE_CURRICULUM_SUBJECTS[bankFilter.cls] || ['Basic Mathematics']
    );
  }, [bankFilter.cls, allPapers]);

  const bankTopics = useMemo(
    () => getDistinctBankTopics(fullQuestionBank, bankFilter.cls, bankFilter.subject, allPapers),
    [fullQuestionBank, bankFilter.cls, bankFilter.subject, allPapers]
  );

  const filteredBankArenaQuestions = useMemo(() => {
    const rawMatches = filterQuestionBank(fullQuestionBank, bankFilter);
    const converted: ArenaQuestion[] = [];
    for (const q of rawMatches) {
      const arenaQ = convertClassroomQuestionToArenaQuestion(q, 'bank');
      if (arenaQ) converted.push(arenaQ);
    }
    return converted;
  }, [fullQuestionBank, bankFilter]);

  const existingSignatures = useMemo(
    () => new Set(questions.map((q) => getArenaQuestionSignature(q.prompt, q.correctAnswer))),
    [questions]
  );

  // Custom question form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [customType, setCustomType] = useState<'multiple_choice' | 'true_false'>('multiple_choice');
  const [draftPrompt, setDraftPrompt] = useState<string>('');
  const [draftOptions, setDraftOptions] = useState<string[]>(['', '', '', '']);
  const [draftCorrectIndex, setDraftCorrectIndex] = useState<number>(0);
  const [draftDifficulty, setDraftDifficulty] = useState<ClassroomQuestionDifficulty>('Medium');
  const [draftError, setDraftError] = useState<string | null>(null);
  const [mathToolbarOpen, setMathToolbarOpen] = useState<boolean>(false);
  const promptInputRef = useRef<HTMLTextAreaElement | null>(null);

  // AI Question Generator state
  const [aiClass, setAiClass] = useState<string>(initialClass || 'Form 4');
  const [aiSubject, setAiSubject] = useState<string>(initialSubject || 'Basic Mathematics');
  const [aiTopic, setAiTopic] = useState<string>(initialTopic && initialTopic !== 'ALL' ? initialTopic : '');
  const [aiDifficulty, setAiDifficulty] = useState<'Mixed' | ClassroomQuestionDifficulty>('Mixed');
  const [aiCount, setAiCount] = useState<number>(6);
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiGenerated, setAiGenerated] = useState<ArenaQuestion[]>([]);

  // Saved Arena Sets & Classroom Battle Saved Games
  const [savedSets, setSavedSets] = useState<SavedArenaQuestionSet[]>(() => loadSavedArenaSets());
  const classroomBattleGames = useMemo<SavedTeacherClassroomGame[]>(
    () => (isOpen ? loadSavedTeacherGames() : []),
    [isOpen]
  );

  const aiSubjectsForClass = useMemo(
    () =>
      getAvailableSubjectsForClass(aiClass, allPapers) ||
      TIE_CURRICULUM_SUBJECTS[aiClass] || ['Basic Mathematics'],
    [aiClass, allPapers]
  );

  if (!isOpen) return null;

  const addUniqueArenaQuestions = (incoming: ArenaQuestion[], label = 'question') => {
    let added = 0;
    let skipped = 0;
    setQuestions((prev) => {
      const next = [...prev];
      const sigs = new Set(next.map((q) => getArenaQuestionSignature(q.prompt, q.correctAnswer)));
      for (const item of incoming) {
        const sig = getArenaQuestionSignature(item.prompt, item.correctAnswer);
        if (sigs.has(sig)) {
          skipped += 1;
          continue;
        }
        sigs.add(sig);
        next.push(item);
        added += 1;
      }
      return next;
    });
    if (added > 0) {
      if (setTitle === 'Default STEM Arena (20 Qns)') {
        setSetTitle(`Custom ${bankFilter.cls === 'ALL' ? '' : bankFilter.cls + ' '}${bankFilter.subject === 'ALL' ? 'Arena' : bankFilter.subject} Set`.trim());
      }
      showToast(
        `Added ${added} ${label}${added === 1 ? '' : 's'}${skipped > 0 ? ` (${skipped} duplicate skipped)` : ''}.`,
        'success'
      );
    } else if (skipped > 0) {
      showToast('Already in your Arena set (duplicates skipped).', 'info');
    }
  };

  const handleToggleBankItem = (item: ArenaQuestion) => {
    const sig = getArenaQuestionSignature(item.prompt, item.correctAnswer);
    if (existingSignatures.has(sig)) {
      setQuestions((prev) => prev.filter((q) => getArenaQuestionSignature(q.prompt, q.correctAnswer) !== sig));
      showToast('Removed from Arena set.', 'info');
    } else {
      addUniqueArenaQuestions([item], 'bank question');
    }
  };

  const handleAddMatchingFromBank = (randomPick: boolean) => {
    const notAdded = filteredBankArenaQuestions.filter(
      (q) => !existingSignatures.has(getArenaQuestionSignature(q.prompt, q.correctAnswer))
    );
    if (notAdded.length === 0) {
      showToast('All matching questions are already in your Arena set.', 'info');
      return;
    }
    const pool = [...notAdded];
    if (randomPick) {
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
    }
    const count = Math.max(1, Math.min(pool.length, bankPickCount || 8));
    addUniqueArenaQuestions(pool.slice(0, count), randomPick ? 'random question' : 'bank question');
  };

  const handleReplaceWithBankSelection = () => {
    if (filteredBankArenaQuestions.length === 0) {
      showToast('No matching bank questions found for this filter.', 'error');
      return;
    }
    const pool = [...filteredBankArenaQuestions];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const count = Math.max(1, Math.min(pool.length, bankPickCount || 12));
    const picked = pool.slice(0, count);
    setQuestions(picked);
    const labelCls = bankFilter.cls === 'ALL' ? '' : `${bankFilter.cls} `;
    const labelSub = bankFilter.subject === 'ALL' ? 'Mixed Subjects' : bankFilter.subject;
    const labelTopic = bankFilter.topic && bankFilter.topic !== 'ALL' ? ` — ${bankFilter.topic}` : '';
    setSetTitle(`${labelCls}${labelSub}${labelTopic}`);
    showToast(`Replaced roster with ${picked.length} questions from Bank.`, 'success');
    setActiveTab('roster');
  };

  const resetCustomDraft = () => {
    setEditingId(null);
    setCustomType('multiple_choice');
    setDraftPrompt('');
    setDraftOptions(['', '', '', '']);
    setDraftCorrectIndex(0);
    setDraftDifficulty('Medium');
    setDraftError(null);
  };

  const handleInsertMathSnippet = (snippet: string) => {
    const textarea = promptInputRef.current;
    if (!textarea) {
      setDraftPrompt((p) => `${p}${p ? ' ' : ''}${snippet}`);
      return;
    }
    const start = textarea.selectionStart ?? draftPrompt.length;
    const end = textarea.selectionEnd ?? draftPrompt.length;
    const updated = draftPrompt.slice(0, start) + snippet + draftPrompt.slice(end);
    setDraftPrompt(updated);
    window.requestAnimationFrame(() => {
      textarea.focus();
      const pos = start + snippet.length;
      textarea.setSelectionRange(pos, pos);
    });
  };

  const handleSaveCustomQuestion = (keepAdding: boolean) => {
    setDraftError(null);
    const prompt = draftPrompt.trim();
    if (prompt.length < 3) {
      setDraftError('Please enter a question prompt (at least 3 characters).');
      return;
    }

    let correctAnswer = '';
    let distractors: string[] = [];

    if (customType === 'true_false') {
      correctAnswer = draftCorrectIndex === 1 ? 'False' : 'True';
      distractors = [draftCorrectIndex === 1 ? 'True' : 'False'];
    } else {
      const targetRaw = (draftOptions[draftCorrectIndex] || '').trim();
      if (!targetRaw) {
        setDraftError('Please fill in the option marked as the correct orb answer.');
        return;
      }
      const uniqueClean: string[] = [];
      const seen = new Set<string>();
      for (const raw of draftOptions) {
        const clean = raw.trim();
        if (!clean) continue;
        const key = clean.toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          uniqueClean.push(clean);
        }
      }
      if (uniqueClean.length < 2) {
        setDraftError('Enter at least 2 distinct answer choices (1 correct + at least 1 distractor orb).');
        return;
      }
      correctAnswer = targetRaw;
      distractors = uniqueClean.filter((o) => o.toLowerCase() !== targetRaw.toLowerCase());
      if (distractors.length === 0) {
        setDraftError('Add at least one wrong distractor answer different from the correct answer.');
        return;
      }
    }

    const newQ: ArenaQuestion = {
      id: editingId || `arena-custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      prompt,
      correctAnswer,
      distractors,
      source: 'custom',
      difficulty: draftDifficulty,
      cls: bankFilter.cls !== 'ALL' ? bankFilter.cls : initialClass,
      subject: bankFilter.subject !== 'ALL' ? bankFilter.subject : initialSubject,
    };

    if (editingId) {
      setQuestions((prev) => prev.map((q) => (q.id === editingId ? newQ : q)));
      showToast('Question updated.', 'success');
      resetCustomDraft();
      setActiveTab('roster');
      return;
    }

    const sig = getArenaQuestionSignature(newQ.prompt, newQ.correctAnswer);
    if (existingSignatures.has(sig)) {
      setDraftError('This exact question is already in your Arena set.');
      return;
    }

    setQuestions((prev) => [...prev, newQ]);
    if (setTitle === 'Default STEM Arena (20 Qns)') {
      setSetTitle('My Custom Arena Set');
    }
    showToast('Custom question added to your Arena set.', 'success');
    resetCustomDraft();
    if (!keepAdding) {
      setActiveTab('roster');
    }
  };

  const handleStartEditQuestion = (q: ArenaQuestion) => {
    setEditingId(q.id);
    setDraftPrompt(q.prompt);
    setDraftDifficulty(q.difficulty || 'Medium');
    const isTF =
      q.distractors.length === 1 &&
      ((q.correctAnswer.toLowerCase() === 'true' && q.distractors[0].toLowerCase() === 'false') ||
        (q.correctAnswer.toLowerCase() === 'false' && q.distractors[0].toLowerCase() === 'true'));
    if (isTF) {
      setCustomType('true_false');
      setDraftCorrectIndex(q.correctAnswer.toLowerCase() === 'false' ? 1 : 0);
      setDraftOptions(['', '', '', '']);
    } else {
      setCustomType('multiple_choice');
      const opts = [q.correctAnswer, ...q.distractors, '', '', ''].slice(0, 4);
      setDraftOptions(opts);
      setDraftCorrectIndex(0);
    }
    setDraftError(null);
    setActiveTab('custom');
  };

  const handleMoveQuestion = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= questions.length) return;
    setQuestions((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
  };

  const handleGenerateAiQuestions = async () => {
    setAiError(null);
    setAiLoading(true);
    try {
      const res = await fetch('/api/classroom-games/generate-ai-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cls: aiClass,
          subject: aiSubject,
          topic: aiTopic.trim() || aiSubject,
          difficulty: aiDifficulty,
          questionType: 'multiple_choice',
          count: Math.max(1, Math.min(12, aiCount)),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Could not generate AI questions right now.');
      }
      const list: ClassroomGameQuestion[] = Array.isArray(data?.questions) ? data.questions : [];
      const converted = list
        .map((q) => convertClassroomQuestionToArenaQuestion(q, 'ai'))
        .filter((x): x is ArenaQuestion => Boolean(x));
      if (converted.length === 0) {
        setAiError('No multiple-choice questions returned. Try a more specific topic.');
      } else {
        setAiGenerated(converted);
      }
    } catch (err: any) {
      setAiError(err?.message || 'AI generation failed. Please try again.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSaveCurrentSet = () => {
    if (questions.length === 0) {
      showToast('Add at least 1 question before saving.', 'error');
      return;
    }
    const cleanTitle = setTitle.trim() || `Custom Arena Set (${questions.length} Qns)`;
    const now = new Date().toISOString();
    const payload: SavedArenaQuestionSet = {
      id: `arena-set-${Date.now()}`,
      title: cleanTitle,
      questions,
      shuffleOrder,
      createdAt: now,
      updatedAt: now,
    };
    const updated = saveArenaSetToStorage(payload);
    setSavedSets(updated);
    setSetTitle(cleanTitle);
    showToast(`Saved "${cleanTitle}" (${questions.length} questions).`, 'success');
  };

  const handleImportClassroomBattleGame = (game: SavedTeacherClassroomGame) => {
    const converted = (game.questions || [])
      .map((q) => convertClassroomQuestionToArenaQuestion(q))
      .filter((x): x is ArenaQuestion => Boolean(x));
    if (converted.length === 0) {
      showToast('This Classroom Battle set has no compatible multiple-choice / True-False questions.', 'error');
      return;
    }
    setQuestions(converted);
    setSetTitle(game.title || `${game.cls} ${game.subject}`);
    showToast(`Imported ${converted.length} questions from "${game.title}".`, 'success');
    setActiveTab('roster');
  };

  const handleResetToDefault = () => {
    setQuestions(DEFAULT_ARENA_CHALLENGES);
    setSetTitle('Default STEM Arena (20 Qns)');
    showToast('Restored default 20 STEM Arena questions.', 'info');
  };

  return (
    <div
      className="fixed inset-0 z-[120] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-hidden"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-4xl max-h-[92dvh] bg-slate-900 border border-slate-700/90 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-white">
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-800 bg-slate-900/95 flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono uppercase tracking-widest text-sky-400 font-bold">
                Math Challenge Arena
              </span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-sky-500/15 border border-sky-500/30 text-sky-300 font-bold">
                {questions.length} Qns
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-black tracking-tight truncate">
              Customize Arena Questions
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleSaveCurrentSet}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-200 flex items-center gap-1.5 cursor-pointer"
              title="Save this custom question set"
            >
              <Save className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline">Save Set</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close customizer"
              className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Toast notification */}
        {toast && (
          <div
            className={`px-4 py-2 text-xs font-bold border-b flex items-center justify-between shrink-0 ${
              toast.tone === 'success'
                ? 'bg-emerald-950/80 border-emerald-700/60 text-emerald-200'
                : toast.tone === 'error'
                ? 'bg-rose-950/80 border-rose-700/60 text-rose-200'
                : 'bg-sky-950/80 border-sky-700/60 text-sky-200'
            }`}
          >
            <span>{toast.text}</span>
            <button type="button" onClick={() => setToast(null)} className="opacity-70 hover:opacity-100 cursor-pointer">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="px-3 sm:px-5 pt-3 pb-2 border-b border-slate-800/90 flex flex-wrap items-center gap-1.5 shrink-0 bg-slate-950/40">
          <button
            type="button"
            onClick={() => setActiveTab('roster')}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-colors ${
              activeTab === 'roster'
                ? 'bg-sky-500 text-slate-950'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Active Set ({questions.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('bank')}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-colors ${
              activeTab === 'bank'
                ? 'bg-sky-500 text-slate-950'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>Question Bank</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('custom')}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-colors ${
              activeTab === 'custom'
                ? 'bg-sky-500 text-slate-950'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>{editingId ? 'Edit Question' : 'Write Custom'}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('ai_saved')}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-colors ${
              activeTab === 'ai_saved'
                ? 'bg-sky-500 text-slate-950'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI &amp; Saved Sets</span>
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* TAB 1: ACTIVE ROSTER */}
          {activeTab === 'roster' && (
            <div className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center bg-slate-950/60 border border-slate-800 rounded-xl p-3">
                <div className="sm:col-span-6">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Set Name
                  </label>
                  <input
                    type="text"
                    value={setTitle}
                    onChange={(e) => setSetTitle(e.target.value)}
                    placeholder="e.g. Form 4 Quadratic Equations"
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-bold text-white focus:outline-none focus:border-sky-500"
                  />
                </div>
                <div className="sm:col-span-6 flex flex-wrap items-center sm:justify-end gap-2 pt-1 sm:pt-4">
                  <button
                    type="button"
                    onClick={() => setShuffleOrder((prev) => !prev)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border flex items-center gap-1.5 cursor-pointer ${
                      shuffleOrder
                        ? 'bg-violet-600/30 border-violet-500 text-violet-200'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                    <span>Shuffle: {shuffleOrder ? 'ON' : 'OFF'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleResetToDefault}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Default 20</span>
                  </button>
                  {questions.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setQuestions([]);
                        showToast('Cleared Arena roster. Add questions from Bank, Custom, or AI.', 'info');
                      }}
                      className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-rose-950/60 hover:bg-rose-900/70 border border-rose-800/70 text-rose-300 flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Clear</span>
                    </button>
                  )}
                </div>
              </div>

              {questions.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-950/40 p-8 text-center space-y-3">
                  <div className="text-sm font-extrabold text-slate-200">
                    Your Arena question set is empty
                  </div>
                  <p className="text-xs text-slate-400 max-w-md mx-auto">
                    Pick questions from the Elimika Question Bank, write your own custom orb questions, generate with AI, or import a Classroom Battle set.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setActiveTab('bank')}
                      className="px-3.5 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-black cursor-pointer"
                    >
                      Pick from Bank
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('custom')}
                      className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black cursor-pointer"
                    >
                      Write Custom Question
                    </button>
                    <button
                      type="button"
                      onClick={handleResetToDefault}
                      className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold cursor-pointer"
                    >
                      Load Default 20
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  {questions.map((q, idx) => (
                    <div
                      key={q.id}
                      className="rounded-xl bg-slate-950/70 border border-slate-800 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                    >
                      <div className="min-w-0 space-y-1.5 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
                          <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-bold">
                            #{idx + 1}
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-300 uppercase font-bold">
                            {q.source}
                          </span>
                          {q.difficulty && (
                            <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 font-bold">
                              {q.difficulty}
                            </span>
                          )}
                          {q.subject && (
                            <span className="text-slate-400 truncate max-w-[180px]">{q.subject}</span>
                          )}
                        </div>
                        <div className="text-xs sm:text-sm font-bold text-white leading-snug break-words">
                          <MathText text={q.prompt} />
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                          <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold">
                            ✓ {formatArenaOrbLabel(q.correctAnswer)}
                          </span>
                          {q.distractors.map((d, dIdx) => (
                            <span
                              key={dIdx}
                              className="px-2 py-0.5 rounded-md bg-slate-800/90 border border-slate-700 text-slate-300"
                            >
                              {formatArenaOrbLabel(d)}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0 self-end sm:self-center">
                        <button
                          type="button"
                          onClick={() => handleMoveQuestion(idx, -1)}
                          disabled={idx === 0}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-slate-300 cursor-pointer"
                          title="Move up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveQuestion(idx, 1)}
                          disabled={idx === questions.length - 1}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-slate-300 cursor-pointer"
                          title="Move down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStartEditQuestion(q)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-sky-600 text-slate-200 cursor-pointer"
                          title="Edit question"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setQuestions((prev) => prev.filter((item) => item.id !== q.id));
                            showToast('Question removed.', 'info');
                          }}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-600 text-slate-200 cursor-pointer"
                          title="Remove question"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: ELIMIKA QUESTION BANK */}
          {activeTab === 'bank' && (
            <div className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 bg-slate-950/60 border border-slate-800 rounded-xl p-3 text-xs">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Class</label>
                  <select
                    value={bankFilter.cls}
                    onChange={(e) => {
                      const nextCls = e.target.value;
                      const validSubs =
                        nextCls === 'ALL'
                          ? ['ALL']
                          : getAvailableSubjectsForClass(nextCls, allPapers) ||
                            TIE_CURRICULUM_SUBJECTS[nextCls] || ['Basic Mathematics'];
                      const nextSub =
                        nextCls === 'ALL'
                          ? 'ALL'
                          : validSubs.includes(bankFilter.subject)
                          ? bankFilter.subject
                          : validSubs[0] || 'Basic Mathematics';
                      setBankFilter((prev) => ({
                        ...prev,
                        cls: nextCls,
                        subject: nextSub,
                        topic: 'ALL',
                        subTopic: 'ALL',
                      }));
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-bold focus:outline-none focus:border-sky-500"
                  >
                    <option value="ALL">All Classes</option>
                    {PLAY_CLASSES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Subject</label>
                  <select
                    value={bankFilter.subject}
                    onChange={(e) =>
                      setBankFilter((prev) => ({
                        ...prev,
                        subject: e.target.value,
                        topic: 'ALL',
                        subTopic: 'ALL',
                      }))
                    }
                    className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-bold focus:outline-none focus:border-sky-500"
                  >
                    <option value="ALL">All Subjects</option>
                    {bankSubjectsForClass.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Topic</label>
                  <select
                    value={bankFilter.topic}
                    onChange={(e) => setBankFilter((prev) => ({ ...prev, topic: e.target.value }))}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-bold focus:outline-none focus:border-sky-500"
                  >
                    <option value="ALL">All Topics ({bankTopics.length})</option>
                    {bankTopics.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">Difficulty</label>
                  <select
                    value={bankFilter.difficulty}
                    onChange={(e) =>
                      setBankFilter((prev) => ({
                        ...prev,
                        difficulty: e.target.value as QuestionBankFilterCriteria['difficulty'],
                      }))
                    }
                    className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-bold focus:outline-none focus:border-sky-500"
                  >
                    <option value="ALL">All Levels</option>
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>

                <div className="sm:col-span-2 lg:col-span-4 flex flex-wrap items-center gap-2 pt-1">
                  <div className="relative flex-1 min-w-[180px]">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={bankFilter.searchQuery}
                      onChange={(e) => setBankFilter((prev) => ({ ...prev, searchQuery: e.target.value }))}
                      placeholder="Search questions or keywords..."
                      className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-sky-500"
                    />
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] text-slate-400 font-bold">Count:</span>
                    <input
                      type="number"
                      min={1}
                      max={40}
                      value={bankPickCount}
                      onChange={(e) => setBankPickCount(Math.max(1, Math.min(40, Number(e.target.value) || 8)))}
                      className="w-14 px-2 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono font-bold text-center text-white"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAddMatchingFromBank(true)}
                    className="px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-black text-xs cursor-pointer"
                  >
                    + Add Random {bankPickCount}
                  </button>
                  <button
                    type="button"
                    onClick={handleReplaceWithBankSelection}
                    className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs cursor-pointer"
                    title="Replace your entire Arena roster with random questions from this filter"
                  >
                    Use Only These ({bankPickCount})
                  </button>
                </div>
              </div>

              <div className="text-[11px] font-bold text-slate-400 flex items-center justify-between">
                <span>
                  Showing {Math.min(60, filteredBankArenaQuestions.length)} of {filteredBankArenaQuestions.length} Arena-ready questions
                </span>
                {filteredBankArenaQuestions.length > 0 && (
                  <button
                    type="button"
                    onClick={() => handleAddMatchingFromBank(false)}
                    className="text-sky-400 hover:text-sky-300 font-bold cursor-pointer"
                  >
                    + Add Top {bankPickCount}
                  </button>
                )}
              </div>

              {filteredBankArenaQuestions.length === 0 ? (
                <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-6 text-center text-xs text-slate-400">
                  No Arena-compatible questions matched this filter. Try switching Topic to &quot;All Topics&quot; or Class to &quot;All Classes&quot;.
                </div>
              ) : (
                <div className="space-y-2 max-h-[42vh] overflow-y-auto pr-1">
                  {filteredBankArenaQuestions.slice(0, 60).map((item) => {
                    const added = existingSignatures.has(
                      getArenaQuestionSignature(item.prompt, item.correctAnswer)
                    );
                    return (
                      <div
                        key={item.id}
                        onClick={() => handleToggleBankItem(item)}
                        className={`rounded-xl border p-3 flex items-start justify-between gap-3 cursor-pointer transition-colors ${
                          added
                            ? 'bg-emerald-950/35 border-emerald-500/60'
                            : 'bg-slate-950/70 border-slate-800 hover:border-sky-500/50'
                        }`}
                      >
                        <div className="min-w-0 space-y-1 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono text-slate-400">
                            {item.cls && <span>{item.cls}</span>}
                            {item.subject && <span>· {item.subject}</span>}
                            {item.topic && <span className="truncate max-w-[200px]">· {item.topic}</span>}
                          </div>
                          <div className="text-xs font-bold text-white break-words">
                            <MathText text={item.prompt} />
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                            <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">
                              ✓ {formatArenaOrbLabel(item.correctAnswer)}
                            </span>
                            {item.distractors.map((d, di) => (
                              <span key={di} className="px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                                {formatArenaOrbLabel(d)}
                              </span>
                            ))}
                          </div>
                        </div>

                        <button
                          type="button"
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-extrabold shrink-0 flex items-center gap-1 ${
                            added
                              ? 'bg-emerald-500 text-slate-950'
                              : 'bg-slate-800 text-slate-200 hover:bg-sky-500 hover:text-slate-950'
                          }`}
                        >
                          {added ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Added</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5" />
                              <span>Add</span>
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: WRITE CUSTOM QUESTION */}
          {activeTab === 'custom' && (
            <div className="space-y-4 max-w-2xl mx-auto">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setCustomType('multiple_choice');
                      setDraftCorrectIndex(0);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer ${
                      customType === 'multiple_choice'
                        ? 'bg-sky-500 text-slate-950'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    Multiple Choice (Up to 4 Orbs)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCustomType('true_false');
                      setDraftCorrectIndex(0);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer ${
                      customType === 'true_false'
                        ? 'bg-sky-500 text-slate-950'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    True / False (2 Orbs)
                  </button>
                </div>

                <select
                  value={draftDifficulty}
                  onChange={(e) => setDraftDifficulty(e.target.value as ClassroomQuestionDifficulty)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs font-bold text-white"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-extrabold text-slate-200">Question Prompt</label>
                  <button
                    type="button"
                    onClick={() => setMathToolbarOpen((v) => !v)}
                    className="text-[11px] font-bold text-sky-400 hover:text-sky-300 cursor-pointer"
                  >
                    {mathToolbarOpen ? 'Hide Math Symbols' : '+ Math Symbols'}
                  </button>
                </div>

                {mathToolbarOpen && (
                  <div className="mb-2 p-2 rounded-xl bg-slate-950 border border-slate-800 flex flex-wrap gap-1.5">
                    {MATH_NOTATION_SNIPPETS.map((snip) => (
                      <button
                        key={snip.label}
                        type="button"
                        onClick={() => handleInsertMathSnippet(snip.snippet)}
                        title={snip.label}
                        className="px-2 py-1 rounded-md bg-slate-800 hover:bg-sky-600 text-[11px] font-mono font-bold text-slate-100 cursor-pointer"
                      >
                        {snip.display}
                      </button>
                    ))}
                  </div>
                )}

                <textarea
                  ref={promptInputRef}
                  rows={2}
                  value={draftPrompt}
                  onChange={(e) => setDraftPrompt(e.target.value)}
                  placeholder="e.g. Solve 3x + 5 = 20 → x = ?"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-sky-500"
                />
                {draftPrompt.trim() && (
                  <div className="mt-1.5 px-3 py-1.5 rounded-lg bg-slate-950/70 border border-slate-800 text-xs text-slate-300">
                    <span className="text-[10px] uppercase font-mono text-slate-500 mr-2">Preview:</span>
                    <MathText text={draftPrompt} />
                  </div>
                )}
              </div>

              {customType === 'true_false' ? (
                <div className="space-y-2">
                  <label className="block text-xs font-extrabold text-slate-200">
                    Select Correct Orb Answer
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {(['True', 'False'] as const).map((label, idx) => (
                      <button
                        key={label}
                        type="button"
                        onClick={() => setDraftCorrectIndex(idx)}
                        className={`p-3 rounded-xl border text-sm font-black cursor-pointer transition-colors ${
                          draftCorrectIndex === idx
                            ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-600'
                        }`}
                      >
                        {draftCorrectIndex === idx ? '✓ ' : ''}
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <label className="block text-xs font-extrabold text-slate-200">
                    Orb Answer Choices (click the circle to mark the Correct Answer)
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {draftOptions.map((opt, idx) => {
                      const isCorrect = draftCorrectIndex === idx;
                      return (
                        <div
                          key={idx}
                          className={`flex items-center gap-2 p-2 rounded-xl border ${
                            isCorrect
                              ? 'bg-emerald-950/30 border-emerald-500/70'
                              : 'bg-slate-950 border-slate-800'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setDraftCorrectIndex(idx)}
                            title="Mark as correct orb"
                            className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black shrink-0 cursor-pointer ${
                              isCorrect
                                ? 'bg-emerald-500 text-slate-950'
                                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                            }`}
                          >
                            {isCorrect ? <Check className="w-4 h-4" /> : String.fromCharCode(65 + idx)}
                          </button>
                          <input
                            type="text"
                            value={opt}
                            onChange={(e) => {
                              const next = [...draftOptions];
                              next[idx] = e.target.value;
                              setDraftOptions(next);
                            }}
                            placeholder={
                              isCorrect ? 'Correct orb answer' : `Distractor orb ${idx + 1}`
                            }
                            className="w-full bg-transparent text-xs sm:text-sm font-bold text-white focus:outline-none"
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {draftError && (
                <div className="p-2.5 rounded-xl bg-rose-950/70 border border-rose-700/70 text-xs font-bold text-rose-200">
                  {draftError}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleSaveCustomQuestion(false)}
                  className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs cursor-pointer"
                >
                  {editingId ? 'Update Question' : 'Add to Arena Set'}
                </button>
                {!editingId && (
                  <button
                    type="button"
                    onClick={() => handleSaveCustomQuestion(true)}
                    className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-black text-xs cursor-pointer"
                  >
                    Save &amp; Add Another
                  </button>
                )}
                {editingId && (
                  <button
                    type="button"
                    onClick={resetCustomDraft}
                    className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs cursor-pointer"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: AI GENERATOR + SAVED SETS + CLASSROOM BATTLE IMPORT */}
          {activeTab === 'ai_saved' && (
            <div className="space-y-5">
              {/* AI Question Generator */}
              <div className="rounded-xl bg-slate-950/70 border border-violet-500/40 p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-violet-400" />
                  <h3 className="text-sm font-black text-white">Generate Arena Questions with AI</h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
                  <select
                    value={aiClass}
                    onChange={(e) => {
                      const nextCls = e.target.value;
                      setAiClass(nextCls);
                      const subs =
                        getAvailableSubjectsForClass(nextCls, allPapers) ||
                        TIE_CURRICULUM_SUBJECTS[nextCls] || ['Basic Mathematics'];
                      if (!subs.includes(aiSubject)) setAiSubject(subs[0] || 'Basic Mathematics');
                    }}
                    className="px-2.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white font-bold"
                  >
                    {PLAY_CLASSES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>

                  <select
                    value={aiSubject}
                    onChange={(e) => setAiSubject(e.target.value)}
                    className="px-2.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white font-bold"
                  >
                    {aiSubjectsForClass.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>

                  <input
                    type="text"
                    value={aiTopic}
                    onChange={(e) => setAiTopic(e.target.value)}
                    placeholder="Topic (e.g. Logarithms, Cells)"
                    className="px-2.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white font-bold"
                  />

                  <div className="flex items-center gap-1.5">
                    <select
                      value={aiDifficulty}
                      onChange={(e) => setAiDifficulty(e.target.value as 'Mixed' | ClassroomQuestionDifficulty)}
                      className="flex-1 px-2 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white font-bold"
                    >
                      <option value="Mixed">Mixed</option>
                      <option value="Easy">Easy</option>
                      <option value="Medium">Medium</option>
                      <option value="Hard">Hard</option>
                    </select>
                    <input
                      type="number"
                      min={1}
                      max={12}
                      value={aiCount}
                      onChange={(e) => setAiCount(Math.max(1, Math.min(12, Number(e.target.value) || 6)))}
                      className="w-14 px-2 py-2 rounded-lg bg-slate-900 border border-slate-700 text-center font-mono font-bold text-white"
                    />
                  </div>
                </div>

                {aiError && (
                  <div className="p-2 rounded-lg bg-rose-950/70 border border-rose-700/60 text-xs text-rose-200 font-bold">
                    {aiError}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={aiLoading}
                    onClick={handleGenerateAiQuestions}
                    className="px-4 py-2 rounded-xl bg-violet-500 hover:bg-violet-400 disabled:opacity-50 text-white font-black text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{aiLoading ? 'Generating...' : `Generate ${aiCount} Questions`}</span>
                  </button>
                  {aiGenerated.length > 0 && (
                    <button
                      type="button"
                      onClick={() => addUniqueArenaQuestions(aiGenerated, 'AI question')}
                      className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs cursor-pointer"
                    >
                      + Add All {aiGenerated.length} to Arena
                    </button>
                  )}
                </div>

                {aiGenerated.length > 0 && (
                  <div className="space-y-1.5 pt-2 max-h-44 overflow-y-auto">
                    {aiGenerated.map((item) => (
                      <div
                        key={item.id}
                        className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0">
                          <div className="font-bold text-white truncate">
                            <MathText text={item.prompt} />
                          </div>
                          <div className="text-[11px] text-emerald-300">
                            ✓ {formatArenaOrbLabel(item.correctAnswer)}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => addUniqueArenaQuestions([item], 'AI question')}
                          className="px-2.5 py-1 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-black text-[11px] shrink-0 cursor-pointer"
                        >
                          + Add
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Saved Custom Arena Sets */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-300">
                  <FolderOpen className="w-4 h-4 text-sky-400" />
                  <span>Saved Arena Sets ({savedSets.length})</span>
                </div>
                {savedSets.length === 0 ? (
                  <div className="p-4 rounded-xl bg-slate-950/50 border border-slate-800 text-xs text-slate-400">
                    No saved Arena sets yet. Customize your questions and click &quot;Save Set&quot; above to keep them for reuse.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {savedSets.map((s) => (
                      <div
                        key={s.id}
                        className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-extrabold text-white truncate">{s.title}</div>
                          <div className="text-[11px] text-slate-400 font-mono">
                            {s.questions.length} questions
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setQuestions(s.questions);
                              setSetTitle(s.title);
                              setShuffleOrder(Boolean(s.shuffleOrder));
                              showToast(`Loaded "${s.title}".`, 'success');
                              setActiveTab('roster');
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-black text-[11px] cursor-pointer"
                          >
                            Load
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSavedSets(deleteSavedArenaSet(s.id));
                              showToast('Saved set deleted.', 'info');
                            }}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-600 text-slate-300 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Import from Elimika Classroom Battle */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-300">
                  <BookOpen className="w-4 h-4 text-amber-400" />
                  <span>Import from Elimika Classroom Battle ({classroomBattleGames.length})</span>
                </div>
                {classroomBattleGames.length === 0 ? (
                  <div className="p-4 rounded-xl bg-slate-950/50 border border-slate-800 text-xs text-slate-400">
                    Any games you save inside Elimika Classroom Battle will appear here for 1-click import into Math Challenge Arena.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {classroomBattleGames.map((g) => (
                      <div
                        key={g.id}
                        className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-extrabold text-white truncate">{g.title}</div>
                          <div className="text-[11px] text-slate-400">
                            {g.cls} · {g.subject} · {g.questions.length} qns
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleImportClassroomBattleGame(g)}
                          className="px-2.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-[11px] shrink-0 cursor-pointer"
                        >
                          Import
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-5 py-3 border-t border-slate-800 bg-slate-950/80 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="text-[11px] text-slate-400 font-mono">
            Active: <strong className="text-white">{questions.length}</strong> waves ·{' '}
            <span>{shuffleOrder ? 'Shuffled' : 'In Order'}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold cursor-pointer"
            >
              Done
            </button>
            <button
              type="button"
              disabled={questions.length === 0}
              onClick={() => onApplyAndPlay(questions, setTitle, shuffleOrder)}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 text-xs font-black flex items-center gap-1.5 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Play With These Questions</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
