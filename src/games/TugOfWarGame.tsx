import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Bot,
  Clock,
  Flame,
  GraduationCap,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import { PaperRecord, TIE_CURRICULUM_SUBJECTS } from '../data/curriculumData';
import {
  ElimikaPlayProgress,
  GameDifficulty,
  GameQuestion,
  getAvailableSubjectsForClass,
  getAvailableTopicsForClassSubject,
  getQuestionsForTreasureHunt,
  loadPlayProgress,
  PLAY_CLASSES,
  savePlayProgress,
} from './gameDataAndStorage';
import { soundEngine } from './gameSoundEngine';
import { TugCameraPreset, TugOfWar3DScene } from './TugOfWar3DScene';
import { MathText } from '../utils/mathRenderer';

export type TugGameMode = 'split_race' | 'classroom' | 'vs_ai' | 'teacher';
export type TugQuestionType = 'ALL' | 'multiple_choice' | 'true_false' | 'short_numerical';
export type TugScreen = '5_gameplay' | '8_results';

export interface TugFormattedQuestion {
  id: string;
  kind: 'multiple_choice' | 'true_false' | 'short_numerical';
  topic: string;
  difficulty: GameDifficulty;
  question: string;
  options: string[];
  correctIndex: number;
  numericalAnswer?: string;
  explanation: string;
  sourceLabel: string;
  xpReward: number;
}

interface TugOfWarGameProps {
  initialClass?: string;
  initialSubject?: string;
  initialTopic?: string;
  allPapers?: PaperRecord[];
  onExitToHub: () => void;
  onProgressUpdate?: (p: ElimikaPlayProgress) => void;
}

/**
 * Builds a diverse, non-repeating pool of Multiple Choice, True/False, and Short Numerical questions
 * where every single question index represents a distinct curriculum problem.
 */
function buildTugOfWarQuestionPool(
  baseQuestions: GameQuestion[],
  cls: string,
  subject: string,
  difficulty: GameDifficulty,
  filterType: TugQuestionType
): TugFormattedQuestion[] {
  const mcPool: TugFormattedQuestion[] = [];
  const tfPool: TugFormattedQuestion[] = [];
  const numPool: TugFormattedQuestion[] = [];
  const mixedDistinctPool: TugFormattedQuestion[] = [];

  baseQuestions.forEach((q, idx) => {
    const mcItem: TugFormattedQuestion = {
      id: `mc-${q.id}-${idx}`,
      kind: 'multiple_choice',
      topic: q.topic || subject,
      difficulty: q.difficulty || difficulty,
      question: q.question,
      options: q.options,
      correctIndex: q.correctIndex,
      explanation: q.explanation,
      sourceLabel: q.sourceLabel || `Sample Practice — ${cls} ${subject} Aligned`,
      xpReward: q.xpReward || 60,
    };
    mcPool.push(mcItem);

    const rightOpt = q.options[q.correctIndex] || q.options[0] || '';
    const wrongOpt = q.options[(q.correctIndex + 1) % Math.max(1, q.options.length)] || '';
    const makeTrue = idx % 2 === 0;
    const candidateStatement = makeTrue ? rightOpt : wrongOpt;
    let tfItem: TugFormattedQuestion | null = null;
    if (candidateStatement) {
      tfItem = {
        id: `tf-${q.id}-${idx}`,
        kind: 'true_false',
        topic: q.topic || subject,
        difficulty: q.difficulty || difficulty,
        question: `True or False: For "${q.question}", the correct answer is ${candidateStatement}.`,
        options: ['True', 'False'],
        correctIndex: makeTrue ? 0 : 1,
        explanation: `${makeTrue ? 'True!' : `False! The correct answer is ${rightOpt}.`} ${q.explanation}`,
        sourceLabel: q.sourceLabel || `Sample Practice — ${cls} ${subject} Aligned`,
        xpReward: 55,
      };
      tfPool.push(tfItem);
    }

    const cleanNumMatch = rightOpt
      .replace(/\$|\\text\{[^}]*\}|[a-zA-Z%=,:;()°^\s]+/g, '')
      .match(/^-?\d+(\.\d+)?$/);
    let numItem: TugFormattedQuestion | null = null;
    if (cleanNumMatch) {
      const numericVal = cleanNumMatch[0];
      numItem = {
        id: `num-${q.id}-${idx}`,
        kind: 'short_numerical',
        topic: q.topic || subject,
        difficulty: q.difficulty || difficulty,
        question: `${q.question} (Enter the numerical value only)`,
        options: [numericVal],
        correctIndex: 0,
        numericalAnswer: numericVal,
        explanation: `Numerical Answer: ${numericVal}. ${q.explanation}`,
        sourceLabel: q.sourceLabel || `Sample Practice — ${cls} ${subject} Aligned`,
        xpReward: 75,
      };
      numPool.push(numItem);
    }

    if (idx % 5 === 3 && tfItem) {
      mixedDistinctPool.push(tfItem);
    } else if (idx % 5 === 4 && numItem) {
      mixedDistinctPool.push(numItem);
    } else {
      mixedDistinctPool.push(mcItem);
    }
  });

  const sampleNumericalFallback: TugFormattedQuestion[] = [
    {
      id: `num-fallback-1-${cls}`,
      kind: 'short_numerical',
      topic: subject,
      difficulty,
      question:
        subject.toLowerCase().includes('phys')
          ? 'A resistor of $4\\,\\Omega$ carries a current of $3\\text{ A}$. Calculate the potential difference $V$ in Volts ($V = IR$).'
          : subject.toLowerCase().includes('chem')
          ? 'What is the number of neutrons in a Sodium atom $^{23}_{11}\\text{Na}$ ($A = 23, Z = 11$)?'
          : subject.toLowerCase().includes('bio')
          ? 'How many chambers does a normal mammalian heart have?'
          : subject.toLowerCase().includes('geo')
          ? 'How many degrees of longitude does the Earth rotate in $1\\text{ hour}$?'
          : 'Solve for $x$: $3x + 7 = 22$. Enter the numerical value of $x$.',
      options: [
        subject.toLowerCase().includes('phys') || subject.toLowerCase().includes('chem')
          ? '12'
          : subject.toLowerCase().includes('bio')
          ? '4'
          : subject.toLowerCase().includes('geo')
          ? '15'
          : '5',
      ],
      correctIndex: 0,
      numericalAnswer:
        subject.toLowerCase().includes('phys') || subject.toLowerCase().includes('chem')
          ? '12'
          : subject.toLowerCase().includes('bio')
          ? '4'
          : subject.toLowerCase().includes('geo')
          ? '15'
          : '5',
      explanation:
        subject.toLowerCase().includes('phys')
          ? 'By Ohm’s Law, $V = I \\times R = 3 \\times 4 = 12\\text{ V}$.'
          : subject.toLowerCase().includes('chem')
          ? 'Neutrons $N = A - Z = 23 - 11 = 12$.'
          : subject.toLowerCase().includes('bio')
          ? 'A mammalian heart has 4 chambers: left atrium, right atrium, left ventricle, and right ventricle.'
          : subject.toLowerCase().includes('geo')
          ? 'The Earth rotates $360^\\circ$ in $24\\text{ hours}$, which is $\\frac{360}{24} = 15^\\circ$ per hour.'
          : '$3x = 22 - 7 = 15 \\Rightarrow x = 5$.',
      sourceLabel: `Sample Practice — ${cls} ${subject} Curriculum Aligned`,
      xpReward: 70,
    },
    {
      id: `num-fallback-2-${cls}`,
      kind: 'short_numerical',
      topic: subject,
      difficulty,
      question:
        'In an Arithmetic Progression with first term $a_1 = 4$ and common difference $d = 3$, what is the 5th term?',
      options: ['16'],
      correctIndex: 0,
      numericalAnswer: '16',
      explanation: '$A_5 = a_1 + (5 - 1)d = 4 + 4 \\times 3 = 16$.',
      sourceLabel: `Sample Practice — ${cls} Curriculum Aligned`,
      xpReward: 70,
    },
    {
      id: `num-fallback-3-${cls}`,
      kind: 'short_numerical',
      topic: subject,
      difficulty,
      question:
        'A vehicle travels $120\\text{ km}$ in $2\\text{ hours}$. What is its average speed in $\\text{km/h}$?',
      options: ['60'],
      correctIndex: 0,
      numericalAnswer: '60',
      explanation: 'Average speed $= \\frac{\\text{Distance}}{\\text{Time}} = \\frac{120}{2} = 60\\text{ km/h}$.',
      sourceLabel: `Sample Practice — ${cls} Curriculum Aligned`,
      xpReward: 70,
    },
  ];

  numPool.push(...sampleNumericalFallback);
  mixedDistinctPool.push(...sampleNumericalFallback);

  if (filterType === 'multiple_choice') {
    return mcPool.length > 0 ? mcPool : mixedDistinctPool;
  }
  if (filterType === 'true_false') {
    return tfPool.length > 0 ? tfPool : mixedDistinctPool;
  }
  if (filterType === 'short_numerical') {
    return numPool.length > 0 ? numPool : mixedDistinctPool;
  }
  return mixedDistinctPool;
}

export const TugOfWarGame: React.FC<TugOfWarGameProps> = ({
  initialClass = 'Form 3',
  initialSubject = 'Basic Mathematics',
  initialTopic = 'ALL',
  allPapers,
  onExitToHub,
  onProgressUpdate,
}) => {
  // ==================== INSTANT-PLAY NAVIGATION & SETUP STATE ====================
  // Launches directly into '5_gameplay' with zero multi-screen setup friction!
  const [screen, setScreen] = useState<TugScreen>('5_gameplay');
  const [gameMode, setGameMode] = useState<TugGameMode>('split_race');
  const [selectedClass, setSelectedClass] = useState<string>(initialClass || 'Form 3');
  const [selectedSubject, setSelectedSubject] = useState<string>(
    initialSubject || 'Basic Mathematics'
  );
  const [selectedTopic, setSelectedTopic] = useState<string>(initialTopic || 'ALL');
  const [difficulty, setDifficulty] = useState<GameDifficulty>('Medium');
  const [questionType, setQuestionType] = useState<TugQuestionType>('ALL');
  const [showSetupDrawer, setShowSetupDrawer] = useState<boolean>(false);

  // ==================== TEAM & MATCH CONFIGURATION ====================
  const [teamBlueName, setTeamBlueName] = useState<string>('Team Blue');
  const [teamOrangeName, setTeamOrangeName] = useState<string>('Team Orange');
  const [winSteps, setWinSteps] = useState<number>(5);
  const [questionTimerSec, setQuestionTimerSec] = useState<number>(20); // 0 = untimed
  const [aiDifficulty, setAiDifficulty] = useState<GameDifficulty>('Medium');

  // ==================== LIVE MATCH GAMEPLAY STATE ====================
  /** Negative steps = pulled toward Team Blue (Left); Positive steps = pulled toward Team Orange (Right) */
  const [ropeSteps, setRopeSteps] = useState<number>(0);
  const [activeTurn, setActiveTurn] = useState<'blue' | 'orange'>('blue');
  const [blueScore, setBlueScore] = useState<number>(0);
  const [orangeScore, setOrangeScore] = useState<number>(0);
  const [blueStreak, setBlueStreak] = useState<number>(0);
  const [orangeStreak, setOrangeStreak] = useState<number>(0);
  const [maxStreakInMatch, setMaxStreakInMatch] = useState<number>(0);
  const [blueCorrectCount, setBlueCorrectCount] = useState<number>(0);
  const [orangeCorrectCount, setOrangeCorrectCount] = useState<number>(0);

  // Turn-Based / Vs AI single question state
  const [questionIdx, setQuestionIdx] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [numericalInput, setNumericalInput] = useState<string>('');
  const [isAnswerLocked, setIsAnswerLocked] = useState<boolean>(false);
  const [feedbackBanner, setFeedbackBanner] = useState<{
    type: 'correct' | 'wrong' | 'steal' | 'timeout';
    title: string;
    detail: string;
  } | null>(null);

  // Split-Screen Simultaneous Dual-Race State (MathTug / Arcademics Tug Team style)
  const [blueRaceIdx, setBlueRaceIdx] = useState<number>(0);
  const [orangeRaceIdx, setOrangeRaceIdx] = useState<number>(1);
  const [blueCooldown, setBlueCooldown] = useState<boolean>(false);
  const [orangeCooldown, setOrangeCooldown] = useState<boolean>(false);
  const [blueFlashMsg, setBlueFlashMsg] = useState<string | null>(null);
  const [orangeFlashMsg, setOrangeFlashMsg] = useState<string | null>(null);

  const [timeLeft, setTimeLeft] = useState<number>(20);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [winnerTeam, setWinnerTeam] = useState<'blue' | 'orange' | null>(null);
  const [lastPullEvent, setLastPullEvent] = useState<{
    id: number;
    pullingTeam: 'blue' | 'orange';
    type: 'correct' | 'steal';
    superPull?: boolean;
  } | null>(null);
  const [aiThinking, setAiThinking] = useState<boolean>(false);

  // ==================== 3D VIEWPORT, CAMERA & SOUND CONTROLS ====================
  const [cameraPreset, setCameraPreset] = useState<TugCameraPreset>('stadium');
  const [cameraRotateTrigger, setCameraRotateTrigger] = useState<{
    id: number;
    deltaAngle: number;
  } | null>(null);
  const [forceLite2D, setForceLite2D] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [soundMuted, setSoundMuted] = useState<boolean>(() => soundEngine.isMuted());
  const [progress, setProgress] = useState<ElimikaPlayProgress>(() => loadPlayProgress());
  const [personalBestScore, setPersonalBestScore] = useState<number>(() => {
    const p = loadPlayProgress();
    return p.treasureHighScores['tug_of_war_best'] || 0;
  });

  const containerRef = useRef<HTMLDivElement | null>(null);
  const autoAdvanceTimerRef = useRef<number | null>(null);
  const nextTurnRef = useRef<'blue' | 'orange'>('blue');

  const clearAutoAdvanceTimer = () => {
    if (autoAdvanceTimerRef.current !== null) {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearAutoAdvanceTimer();
  }, []);

  // ==================== CURRICULUM DATA MEMOS ====================
  const availableSubjects = useMemo(
    () =>
      getAvailableSubjectsForClass(selectedClass, allPapers) ||
      TIE_CURRICULUM_SUBJECTS[selectedClass] || ['Basic Mathematics'],
    [selectedClass, allPapers]
  );

  const availableTopics = useMemo(
    () => getAvailableTopicsForClassSubject(selectedClass, selectedSubject, allPapers),
    [selectedClass, selectedSubject, allPapers]
  );

  const rawQuestions = useMemo(() => {
    const combined: GameQuestion[] = [];
    const seen = new Set<string>();
    for (let roundOffset = 0; roundOffset < 4; roundOffset++) {
      const batch = getQuestionsForTreasureHunt(
        selectedSubject,
        selectedClass,
        difficulty,
        selectedTopic,
        'ALL',
        allPapers,
        'ALL',
        'ALL',
        roundOffset * 6
      );
      for (const q of batch) {
        if (!seen.has(q.question)) {
          seen.add(q.question);
          combined.push(q);
        }
      }
    }
    return combined;
  }, [selectedSubject, selectedClass, difficulty, selectedTopic, allPapers]);

  // For Split-Screen Race, use fast Multiple Choice + True/False cards so both sides can tap/hotkey at high speed
  const questionPool = useMemo(
    () =>
      buildTugOfWarQuestionPool(
        rawQuestions,
        selectedClass,
        selectedSubject,
        difficulty,
        gameMode === 'split_race' && questionType === 'short_numerical'
          ? 'multiple_choice'
          : questionType
      ),
    [rawQuestions, selectedClass, selectedSubject, difficulty, questionType, gameMode]
  );

  const raceQuestionPool = useMemo(() => {
    const fastOnly = questionPool.filter((q) => q.kind !== 'short_numerical');
    return fastOnly.length > 0 ? fastOnly : questionPool;
  }, [questionPool]);

  const currentQuestion: TugFormattedQuestion | undefined =
    questionPool[questionIdx % Math.max(1, questionPool.length)];

  const blueRaceQuestion: TugFormattedQuestion | undefined =
    raceQuestionPool[blueRaceIdx % Math.max(1, raceQuestionPool.length)];
  const orangeRaceQuestion: TugFormattedQuestion | undefined =
    raceQuestionPool[orangeRaceIdx % Math.max(1, raceQuestionPool.length)];

  // ==================== FULLSCREEN & SOUND HANDLERS ====================
  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement && isFullscreen) {
        setIsFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, [isFullscreen]);

  const handleToggleFullscreen = () => {
    soundEngine.playClick();
    const next = !isFullscreen;
    setIsFullscreen(next);
    if (next && containerRef.current && containerRef.current.requestFullscreen) {
      containerRef.current.requestFullscreen().catch(() => {});
    } else if (!next && document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  };

  const handleToggleMute = () => {
    const next = !soundMuted;
    soundEngine.setMuted(next);
    setSoundMuted(next);
    if (!next) soundEngine.playClick();
  };

  const handleRotateCamera = (deltaAngle: number) => {
    soundEngine.playClick();
    setCameraRotateTrigger((prev) => ({
      id: (prev?.id || 0) + 1,
      deltaAngle,
    }));
  };

  // ==================== START / RESET MATCH ====================
  const startMatch = (overrideMode?: TugGameMode) => {
    clearAutoAdvanceTimer();
    const activeMode = overrideMode || gameMode;
    soundEngine.playClick();
    if (activeMode === 'vs_ai') {
      setTeamOrangeName('Moha AI Bot');
    } else if (teamOrangeName === 'Moha AI Bot') {
      setTeamOrangeName('Team Orange');
    }

    nextTurnRef.current = 'blue';
    setRopeSteps(0);
    setActiveTurn('blue');
    setBlueScore(0);
    setOrangeScore(0);
    setBlueStreak(0);
    setOrangeStreak(0);
    setMaxStreakInMatch(0);
    setBlueCorrectCount(0);
    setOrangeCorrectCount(0);
    setQuestionIdx(0);
    setBlueRaceIdx(0);
    setOrangeRaceIdx(1);
    setBlueCooldown(false);
    setOrangeCooldown(false);
    setBlueFlashMsg(null);
    setOrangeFlashMsg(null);
    setSelectedOption(null);
    setNumericalInput('');
    setIsAnswerLocked(false);
    setFeedbackBanner(null);
    setWinnerTeam(null);
    setIsPaused(false);
    setAiThinking(false);
    setTimeLeft(questionTimerSec > 0 ? questionTimerSec : 0);
    setScreen('5_gameplay');
  };

  // ==================== VICTORY & REWARD PERSISTENCE ====================
  const triggerMatchVictory = (
    winningTeam: 'blue' | 'orange',
    finalBlueScore: number,
    finalOrangeScore: number,
    bestStreak: number
  ) => {
    setWinnerTeam(winningTeam);
    soundEngine.playCrowdCheer();
    soundEngine.playVictory();

    const highestTeamScore = Math.max(finalBlueScore, finalOrangeScore);
    const earnedXp = 120 + bestStreak * 20;
    const currentProg = loadPlayProgress();
    const prevBest = currentProg.treasureHighScores['tug_of_war_best'] || 0;
    const nextBest = Math.max(prevBest, highestTeamScore);

    const newBadges = [...currentProg.unlockedBadges];
    if (!newBadges.includes('Tug of War Champion')) {
      newBadges.push('Tug of War Champion');
    }
    if (bestStreak >= 3 && !newBadges.includes('Rope Master Streak')) {
      newBadges.push('Rope Master Streak');
    }
    if (gameMode === 'vs_ai' && winningTeam === 'blue' && !newBadges.includes('AI Tug Conqueror')) {
      newBadges.push('AI Tug Conqueror');
    }

    const updated = savePlayProgress({
      ...currentProg,
      totalXp: currentProg.totalXp + earnedXp,
      unlockedBadges: newBadges,
      treasureHighScores: {
        ...currentProg.treasureHighScores,
        tug_of_war_best: nextBest,
      },
    });
    setProgress(updated);
    setPersonalBestScore(nextBest);
    if (onProgressUpdate) onProgressUpdate(updated);
  };

  // ==================== SPLIT-SCREEN SIMULTANEOUS HEAD-TO-HEAD RACE HANDLER ====================
  const handleSplitRaceAnswer = (team: 'blue' | 'orange', optIndex: number) => {
    if (gameMode !== 'split_race' || winnerTeam || isPaused || showSetupDrawer) return;
    const isBlue = team === 'blue';
    if (isBlue && blueCooldown) return;
    if (!isBlue && orangeCooldown) return;

    const q = isBlue ? blueRaceQuestion : orangeRaceQuestion;
    if (!q || optIndex >= q.options.length) return;

    const isCorrect = optIndex === q.correctIndex;
    const teamLabel = isBlue ? teamBlueName : teamOrangeName;

    if (isCorrect) {
      soundEngine.playCorrect();
      soundEngine.playRopePull();

      const nextStreak = (isBlue ? blueStreak : orangeStreak) + 1;
      const isSuperPull = nextStreak > 0 && nextStreak % 3 === 0;
      const pullMagnitude = isSuperPull ? 2 : 1;
      const deltaStep = isBlue ? -pullMagnitude : pullMagnitude;
      const nextRopeSteps = Math.max(-winSteps, Math.min(winSteps, ropeSteps + deltaStep));

      setRopeSteps(nextRopeSteps);
      setActiveTurn(team);
      setLastPullEvent((prev) => ({
        id: (prev?.id || 0) + 1,
        pullingTeam: team,
        type: 'correct',
        superPull: isSuperPull,
      }));

      const nextMaxStreak = Math.max(maxStreakInMatch, nextStreak);
      setMaxStreakInMatch(nextMaxStreak);

      const pointsAwarded = (isSuperPull ? 180 : 100) + (nextStreak > 1 ? (nextStreak - 1) * 25 : 0);
      const nextBlueScore = isBlue ? blueScore + pointsAwarded : blueScore;
      const nextOrangeScore = !isBlue ? orangeScore + pointsAwarded : orangeScore;

      if (isBlue) {
        setBlueScore(nextBlueScore);
        setBlueStreak(nextStreak);
        setBlueCorrectCount((c) => c + 1);
        setBlueRaceIdx((idx) => idx + 2);
        setBlueFlashMsg(
          isSuperPull ? '🔥 3-STREAK SUPER PULL (2× STEPS!)' : `💪 +1 PULL! (+${pointsAwarded} pts)`
        );
        window.setTimeout(() => setBlueFlashMsg(null), 950);
      } else {
        setOrangeScore(nextOrangeScore);
        setOrangeStreak(nextStreak);
        setOrangeCorrectCount((c) => c + 1);
        setOrangeRaceIdx((idx) => idx + 2);
        setOrangeFlashMsg(
          isSuperPull ? '🔥 3-STREAK SUPER PULL (2× STEPS!)' : `💪 +1 PULL! (+${pointsAwarded} pts)`
        );
        window.setTimeout(() => setOrangeFlashMsg(null), 950);
      }

      if (Math.abs(nextRopeSteps) >= winSteps) {
        setFeedbackBanner({
          type: 'correct',
          title: `🏆 ${teamLabel} Pulled the Rope Over the Win Line!`,
          detail: `${teamLabel} wins the Split-Screen Race!`,
        });
        triggerMatchVictory(team, nextBlueScore, nextOrangeScore, nextMaxStreak);
        autoAdvanceTimerRef.current = window.setTimeout(() => setScreen('8_results'), 1700);
      }
    } else {
      // Brief 0.9s cooldown freeze on wrong answer so players cannot button-mash
      soundEngine.playWrong();
      if (isBlue) {
        setBlueStreak(0);
        setBlueCooldown(true);
        setBlueFlashMsg('❄️ Missed! 0.9s Lockout...');
        window.setTimeout(() => {
          setBlueCooldown(false);
          setBlueFlashMsg(null);
          setBlueRaceIdx((idx) => idx + 2);
        }, 900);
      } else {
        setOrangeStreak(0);
        setOrangeCooldown(true);
        setOrangeFlashMsg('❄️ Missed! 0.9s Lockout...');
        window.setTimeout(() => {
          setOrangeCooldown(false);
          setOrangeFlashMsg(null);
          setOrangeRaceIdx((idx) => idx + 2);
        }, 900);
      }
    }
  };

  // Keyboard Shortcuts for Split-Screen Race:
  // Team Blue (Left): 1, 2, 3, 4 or A, S, D, F
  // Team Orange (Right): 7, 8, 9, 0 or J, K, L, ;
  useEffect(() => {
    if (screen !== '5_gameplay' || gameMode !== 'split_race' || isPaused || showSetupDrawer || winnerTeam) {
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      const k = e.key.toLowerCase();
      const blueMap: Record<string, number> = { '1': 0, '2': 1, '3': 2, '4': 3, a: 0, s: 1, d: 2, f: 3 };
      const orangeMap: Record<string, number> = {
        '7': 0,
        '8': 1,
        '9': 2,
        '0': 3,
        j: 0,
        k: 1,
        l: 2,
        ';': 3,
      };
      if (k in blueMap) {
        e.preventDefault();
        handleSplitRaceAnswer('blue', blueMap[k]);
      } else if (k in orangeMap) {
        e.preventDefault();
        handleSplitRaceAnswer('orange', orangeMap[k]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  // ==================== TURN-BASED & VS AI QUESTION FLOW ====================
  const advanceToNextQuestion = (overrideNextTurn?: 'blue' | 'orange') => {
    clearAutoAdvanceTimer();
    if (winnerTeam) {
      setScreen('8_results');
      return;
    }
    const targetTurn: 'blue' | 'orange' =
      gameMode === 'vs_ai' ? 'blue' : overrideNextTurn || nextTurnRef.current;
    nextTurnRef.current = targetTurn;
    setSelectedOption(null);
    setNumericalInput('');
    setIsAnswerLocked(false);
    setFeedbackBanner(null);
    setAiThinking(false);
    setActiveTurn(targetTurn);
    setQuestionIdx((idx) => idx + 1);
    if (questionTimerSec > 0) {
      setTimeLeft(questionTimerSec);
    }
  };

  const evaluateSubmission = (isCorrect: boolean, chosenIndex: number | null) => {
    if (isAnswerLocked || !currentQuestion || winnerTeam) return;
    clearAutoAdvanceTimer();
    setIsAnswerLocked(true);
    setSelectedOption(chosenIndex);

    const answeringTeam: 'blue' | 'orange' = gameMode === 'vs_ai' ? 'blue' : activeTurn;
    const opposingTeam: 'blue' | 'orange' = answeringTeam === 'blue' ? 'orange' : 'blue';
    const teamLabel = answeringTeam === 'blue' ? teamBlueName : teamOrangeName;
    const oppLabel = opposingTeam === 'blue' ? teamBlueName : teamOrangeName;
    const nextTurn: 'blue' | 'orange' = gameMode === 'vs_ai' ? 'blue' : opposingTeam;
    nextTurnRef.current = nextTurn;

    if (isCorrect) {
      soundEngine.playCorrect();
      soundEngine.playRopePull();

      const nextStreak = (answeringTeam === 'blue' ? blueStreak : orangeStreak) + 1;
      const isSuperPull = nextStreak > 0 && nextStreak % 3 === 0;
      const pullMagnitude = isSuperPull ? 2 : 1;

      setLastPullEvent((prev) => ({
        id: (prev?.id || 0) + 1,
        pullingTeam: answeringTeam,
        type: 'correct',
        superPull: isSuperPull,
      }));

      const deltaStep = answeringTeam === 'blue' ? -pullMagnitude : pullMagnitude;
      const nextRopeSteps = Math.max(-winSteps, Math.min(winSteps, ropeSteps + deltaStep));
      setRopeSteps(nextRopeSteps);

      const nextMaxStreak = Math.max(maxStreakInMatch, nextStreak);
      setMaxStreakInMatch(nextMaxStreak);

      const pointsAwarded = (isSuperPull ? 180 : 100) + (nextStreak > 1 ? (nextStreak - 1) * 25 : 0);
      const nextBlueScore = answeringTeam === 'blue' ? blueScore + pointsAwarded : blueScore;
      const nextOrangeScore = answeringTeam === 'orange' ? orangeScore + pointsAwarded : orangeScore;

      if (answeringTeam === 'blue') {
        setBlueScore(nextBlueScore);
        setBlueStreak(nextStreak);
        setBlueCorrectCount((c) => c + 1);
      } else {
        setOrangeScore(nextOrangeScore);
        setOrangeStreak(nextStreak);
        setOrangeCorrectCount((c) => c + 1);
      }

      if (Math.abs(nextRopeSteps) >= winSteps) {
        setFeedbackBanner({
          type: 'correct',
          title: `🏆 ${teamLabel} Pulled the Rope Over the Win Line!`,
          detail: `+${pointsAwarded} pts! ${currentQuestion.explanation}`,
        });
        triggerMatchVictory(answeringTeam, nextBlueScore, nextOrangeScore, nextMaxStreak);
        autoAdvanceTimerRef.current = window.setTimeout(() => setScreen('8_results'), 1800);
        return;
      }

      const stepsRemaining = winSteps - Math.abs(nextRopeSteps);
      setFeedbackBanner({
        type: 'correct',
        title: isSuperPull
          ? `🔥 3-STREAK SUPER PULL (2× STEPS!) by ${teamLabel}! (+${pointsAwarded} pts)`
          : `💪 Great Pull by ${teamLabel}! (+${pointsAwarded} pts · Streak ×${nextStreak})`,
        detail: `${stepsRemaining} more pull${stepsRemaining === 1 ? '' : 's'} to win. ${currentQuestion.explanation}`,
      });

      if (gameMode !== 'teacher') {
        autoAdvanceTimerRef.current = window.setTimeout(() => {
          advanceToNextQuestion(nextTurn);
        }, 1250);
      }
    } else {
      soundEngine.playWrong();
      if (answeringTeam === 'blue') {
        setBlueStreak(0);
      } else {
        setOrangeStreak(0);
      }

      if (gameMode === 'vs_ai') {
        const accuracyTarget =
          aiDifficulty === 'Easy' ? 0.5 : aiDifficulty === 'Medium' ? 0.68 : 0.84;
        const aiAnswersCorrectly = Math.random() < accuracyTarget;

        if (aiAnswersCorrectly) {
          soundEngine.playRopePull();
          const nextOrangeStreak = orangeStreak + 1;
          const isAiSuper = nextOrangeStreak > 0 && nextOrangeStreak % 3 === 0;
          const aiPullMag = isAiSuper ? 2 : 1;

          setLastPullEvent((prev) => ({
            id: (prev?.id || 0) + 1,
            pullingTeam: 'orange',
            type: 'steal',
            superPull: isAiSuper,
          }));
          const nextRopeSteps = Math.max(-winSteps, Math.min(winSteps, ropeSteps + aiPullMag));
          setRopeSteps(nextRopeSteps);
          const aiPoints = 100 + (nextOrangeStreak > 1 ? (nextOrangeStreak - 1) * 25 : 0);
          const nextOrangeScore = orangeScore + aiPoints;
          setOrangeScore(nextOrangeScore);
          setOrangeStreak(nextOrangeStreak);
          setOrangeCorrectCount((c) => c + 1);

          if (Math.abs(nextRopeSteps) >= winSteps) {
            setFeedbackBanner({
              type: 'steal',
              title: `🤖 ${teamOrangeName} Answered Correctly & Pulled Over the Win Line!`,
              detail: `${currentQuestion.explanation}`,
            });
            triggerMatchVictory('orange', blueScore, nextOrangeScore, maxStreakInMatch);
            autoAdvanceTimerRef.current = window.setTimeout(() => setScreen('8_results'), 1800);
            return;
          }

          setFeedbackBanner({
            type: 'steal',
            title: `🤖 ${teamOrangeName} Answered & Pulled the Rope! (+${aiPoints} pts)`,
            detail: currentQuestion.explanation,
          });
        } else {
          setOrangeStreak(0);
          setFeedbackBanner({
            type: 'wrong',
            title: `🤝 Both Missed — Rope Holds Steady!`,
            detail: currentQuestion.explanation,
          });
        }

        autoAdvanceTimerRef.current = window.setTimeout(() => {
          advanceToNextQuestion('blue');
        }, 1400);
      } else {
        setFeedbackBanner({
          type: 'wrong',
          title: `🤝 Nice Try, ${teamLabel}! Rope Stays Steady — ${oppLabel}’s Turn Next!`,
          detail: currentQuestion.explanation,
        });
        if (gameMode !== 'teacher') {
          autoAdvanceTimerRef.current = window.setTimeout(() => {
            advanceToNextQuestion(opposingTeam);
          }, 1350);
        }
      }
    }
  };

  const handleSelectOption = (optIndex: number) => {
    if (!currentQuestion || isAnswerLocked) return;
    const isRight = optIndex === currentQuestion.correctIndex;
    evaluateSubmission(isRight, optIndex);
  };

  const handleSubmitNumerical = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!currentQuestion || isAnswerLocked || !numericalInput.trim()) return;
    const expected = (currentQuestion.numericalAnswer || currentQuestion.options[0] || '').trim();
    const userVal = numericalInput.trim();
    const isRight =
      userVal === expected ||
      (Number.isFinite(Number(userVal)) &&
        Number.isFinite(Number(expected)) &&
        Math.abs(Number(userVal) - Number(expected)) < 0.01);
    evaluateSubmission(isRight, 0);
  };

  // ==================== QUESTION COUNTDOWN TIMER (FOR TURN-BASED & VS AI) ====================
  useEffect(() => {
    if (
      screen !== '5_gameplay' ||
      gameMode === 'split_race' ||
      isPaused ||
      showSetupDrawer ||
      isAnswerLocked ||
      winnerTeam ||
      questionTimerSec <= 0
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [
    screen,
    gameMode,
    isPaused,
    showSetupDrawer,
    isAnswerLocked,
    winnerTeam,
    questionTimerSec,
    activeTurn,
    questionIdx,
  ]);

  useEffect(() => {
    if (
      screen === '5_gameplay' &&
      gameMode !== 'split_race' &&
      questionTimerSec > 0 &&
      timeLeft === 0 &&
      !isAnswerLocked &&
      !winnerTeam &&
      !isPaused &&
      !showSetupDrawer
    ) {
      clearAutoAdvanceTimer();
      setIsAnswerLocked(true);
      soundEngine.playWrong();
      const opposingTeam: 'blue' | 'orange' =
        gameMode === 'vs_ai' ? 'blue' : activeTurn === 'blue' ? 'orange' : 'blue';
      nextTurnRef.current = opposingTeam;
      const activeName = activeTurn === 'blue' ? teamBlueName : teamOrangeName;
      const oppName =
        gameMode === 'vs_ai'
          ? teamOrangeName
          : opposingTeam === 'blue'
          ? teamBlueName
          : teamOrangeName;

      if (activeTurn === 'blue') setBlueStreak(0);
      else setOrangeStreak(0);

      if (gameMode === 'vs_ai') {
        const accuracyTarget =
          aiDifficulty === 'Easy' ? 0.5 : aiDifficulty === 'Medium' ? 0.68 : 0.84;
        const aiAnswersCorrectly = Math.random() < accuracyTarget;
        if (aiAnswersCorrectly) {
          soundEngine.playRopePull();
          setLastPullEvent((prev) => ({
            id: (prev?.id || 0) + 1,
            pullingTeam: 'orange',
            type: 'steal',
          }));
          const nextRopeSteps = Math.max(-winSteps, Math.min(winSteps, ropeSteps + 1));
          setRopeSteps(nextRopeSteps);
          const nextOrangeScore = orangeScore + 100;
          setOrangeScore(nextOrangeScore);
          setOrangeCorrectCount((c) => c + 1);

          if (Math.abs(nextRopeSteps) >= winSteps) {
            triggerMatchVictory('orange', blueScore, nextOrangeScore, maxStreakInMatch);
            autoAdvanceTimerRef.current = window.setTimeout(() => setScreen('8_results'), 1800);
            return;
          }
          setFeedbackBanner({
            type: 'timeout',
            title: `⏰ Time Up! ${teamOrangeName} Answered & Pulled the Rope! (+100 pts)`,
            detail: currentQuestion?.explanation || '',
          });
        } else {
          setFeedbackBanner({
            type: 'timeout',
            title: `⏰ Time Up! Rope Holds Steady.`,
            detail: currentQuestion?.explanation || '',
          });
        }
      } else {
        setFeedbackBanner({
          type: 'timeout',
          title: `⏰ Time Up for ${activeName}! Rope Holds Steady.`,
          detail: `Switching turn to ${oppName}. ${currentQuestion?.explanation || ''}`,
        });
      }

      if (gameMode !== 'teacher') {
        autoAdvanceTimerRef.current = window.setTimeout(() => {
          advanceToNextQuestion(opposingTeam);
        }, 1350);
      }
    }
  }, [
    timeLeft,
    screen,
    gameMode,
    questionTimerSec,
    isAnswerLocked,
    winnerTeam,
    isPaused,
    showSetupDrawer,
  ]);

  // ==================== SCREEN 8: GAME RESULTS SCREEN ====================
  if (screen === '8_results') {
    const winningName = winnerTeam === 'orange' ? teamOrangeName : teamBlueName;
    const isBlueWinner = winnerTeam !== 'orange';

    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-center px-4 py-8 pb-24">
        <div className="max-w-3xl w-full mx-auto bg-slate-900 border-2 border-amber-400/50 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 text-center">
          <div className="w-16 h-16 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center mx-auto shadow-lg">
            <Trophy className="w-9 h-9" />
          </div>

          <div className="space-y-1">
            <div className="text-xs font-bold text-amber-300">
              ELIMIKA TUG OF WAR · FINAL MATCH RESULTS
            </div>
            <h2 className="text-2xl sm:text-4xl font-black">
              🎉 {winningName} Wins the Tug of War!
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              {selectedClass} · {selectedSubject} ·{' '}
              {selectedTopic === 'ALL' ? 'All Topics' : selectedTopic}
            </p>
          </div>

          {/* Team Scoreboard Comparison */}
          <div className="grid grid-cols-2 gap-4">
            <div
              className={`p-4 rounded-2xl border-2 ${
                isBlueWinner
                  ? 'bg-blue-950/70 border-sky-400'
                  : 'bg-slate-800/60 border-white/10'
              }`}
            >
              <div className="text-xs font-black text-sky-400">{teamBlueName}</div>
              <div className="text-2xl sm:text-3xl font-black tabular-nums mt-1">
                {blueScore} pts
              </div>
              <div className="text-xs text-slate-300 mt-1">
                {blueCorrectCount} Correct Pulls
              </div>
            </div>

            <div
              className={`p-4 rounded-2xl border-2 ${
                !isBlueWinner
                  ? 'bg-orange-950/70 border-orange-400'
                  : 'bg-slate-800/60 border-white/10'
              }`}
            >
              <div className="text-xs font-black text-orange-400">{teamOrangeName}</div>
              <div className="text-2xl sm:text-3xl font-black tabular-nums mt-1">
                {orangeScore} pts
              </div>
              <div className="text-xs text-slate-300 mt-1">
                {orangeCorrectCount} Correct Pulls
              </div>
            </div>
          </div>

          {/* Progression & Badges Awarded */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-wrap items-center justify-around gap-3 text-xs font-bold">
            <div className="flex items-center gap-1.5 text-amber-300">
              <Sparkles className="w-4 h-4" />
              <span>Total XP: {progress.totalXp} XP</span>
            </div>
            <div className="flex items-center gap-1.5 text-emerald-300">
              <Flame className="w-4 h-4" />
              <span>Best Streak: ×{maxStreakInMatch}</span>
            </div>
            <div className="flex items-center gap-1.5 text-sky-300">
              <Award className="w-4 h-4" />
              <span>Personal Best: {personalBestScore} pts</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <button
              type="button"
              onClick={() => startMatch()}
              className="py-3.5 px-5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs sm:text-sm cursor-pointer flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Play Instant Rematch</span>
            </button>
            <button
              type="button"
              onClick={() => {
                startMatch();
                setShowSetupDrawer(true);
              }}
              className="py-3.5 px-5 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-black text-xs sm:text-sm cursor-pointer"
            >
              Change Subject / Mode
            </button>
            <button
              type="button"
              onClick={onExitToHub}
              className="py-3.5 px-5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-black text-xs sm:text-sm cursor-pointer"
            >
              Back to Games Hub
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==================== MAIN INSTANT-PLAY 3D ARENA & GAMEPLAY HUB ====================
  const ropePercentage = Math.round(((ropeSteps + winSteps) / (2 * winSteps)) * 100);
  const activeTeamName = activeTurn === 'blue' ? teamBlueName : teamOrangeName;
  const blueHotkeys = ['A', 'S', 'D', 'F'];
  const orangeHotkeys = ['J', 'K', 'L', ';'];

  return (
    <div
      ref={containerRef}
      className={
        isFullscreen
          ? 'fixed inset-0 z-[120] w-screen h-[100dvh] bg-slate-950 text-white flex flex-col overflow-y-auto'
          : 'min-h-screen bg-slate-950 text-white flex flex-col pb-20'
      }
    >
      {/* Top Single-Bar Match Control Strip (Zero-Wizard Instant Mode & Subject Switching) */}
      <div className="bg-slate-900 border-b border-white/10 px-3 sm:px-5 py-2 shrink-0">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          {/* Left: Exit + Mode Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={onExitToHub}
              className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center gap-1 cursor-pointer"
              title="Back to Games Hub"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Exit</span>
            </button>

            {/* Instant Game Mode Selector Pills */}
            <div className="flex items-center bg-slate-950 border border-white/15 p-0.5 rounded-xl text-[11px] font-black">
              {(
                [
                  {
                    id: 'split_race',
                    label: '⚡ 2-Team Split Race',
                    icon: <Zap className="w-3 h-3" />,
                  },
                  {
                    id: 'classroom',
                    label: '👥 Turn Battle',
                    icon: <Users className="w-3 h-3" />,
                  },
                  {
                    id: 'vs_ai',
                    label: '🤖 Vs AI',
                    icon: <Bot className="w-3 h-3" />,
                  },
                  {
                    id: 'teacher',
                    label: '🎓 Teacher',
                    icon: <GraduationCap className="w-3 h-3" />,
                  },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setGameMode(m.id);
                    startMatch(m.id);
                  }}
                  className={`px-2.5 py-1 rounded-lg flex items-center gap-1 cursor-pointer transition-all ${
                    gameMode === m.id
                      ? 'bg-amber-400 text-slate-950 shadow-sm'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <span>{m.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Center: Live Team Blue vs Team Orange Scoreboard Pill */}
          <div className="flex items-center gap-2 sm:gap-3 bg-slate-950 border border-white/15 px-3 py-1 rounded-2xl text-xs font-black tabular-nums">
            <div className="flex items-center gap-1 text-sky-400">
              <span>🔵 {teamBlueName}:</span>
              <span>{blueScore}</span>
              {blueStreak > 0 && (
                <span className="px-1.5 py-0.5 rounded-md bg-sky-500/20 text-[10px] text-amber-300">
                  🔥×{blueStreak}
                </span>
              )}
            </div>
            <span className="text-slate-500">VS</span>
            <div className="flex items-center gap-1 text-orange-400">
              <span>🟠 {teamOrangeName}:</span>
              <span>{orangeScore}</span>
              {orangeStreak > 0 && (
                <span className="px-1.5 py-0.5 rounded-md bg-orange-500/20 text-[10px] text-amber-300">
                  🔥×{orangeStreak}
                </span>
              )}
            </div>
          </div>

          {/* Right: Curriculum/Rules Drawer Button, Timer, Sound, Fullscreen */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowSetupDrawer(true)}
              className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-sky-300 font-black text-xs flex items-center gap-1.5 cursor-pointer border border-sky-400/30"
              title="Customize Subject, Class, Teams & Rules"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span className="max-w-[140px] truncate">
                {selectedClass} · {selectedSubject}
              </span>
            </button>

            {gameMode !== 'split_race' && questionTimerSec > 0 && (
              <div
                className={`px-2.5 py-1.5 rounded-xl font-black text-xs flex items-center gap-1 tabular-nums ${
                  timeLeft <= 5
                    ? 'bg-rose-600 text-white animate-pulse'
                    : 'bg-white/10 text-amber-300'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>{timeLeft}s</span>
              </div>
            )}

            <button
              type="button"
              onClick={() => startMatch()}
              className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-amber-300 cursor-pointer"
              title="Reset Rope & Restart Match"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleToggleMute}
              className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              title={soundMuted ? 'Unmute' : 'Mute'}
            >
              {soundMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={handleToggleFullscreen}
              className="px-2.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1 cursor-pointer"
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            >
              {isFullscreen ? (
                <Minimize2 className="w-3.5 h-3.5" />
              ) : (
                <Maximize2 className="w-3.5 h-3.5" />
              )}
              <span className="hidden md:inline">
                {isFullscreen ? 'Exit' : 'Fullscreen'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Split: 3D Tug-of-War Stadium Viewport + Question & Answer Interface */}
      <div className="max-w-7xl w-full mx-auto px-3 sm:px-5 py-2.5 flex-1 flex flex-col gap-2.5">
        {/* 3D Sports Ground Viewport */}
        <div
          className={`relative w-full ${
            isFullscreen ? 'h-[42dvh] min-h-[240px]' : 'h-52 sm:h-64'
          } rounded-3xl overflow-hidden border-2 border-white/15 shadow-2xl bg-slate-900 shrink-0`}
        >
          <TugOfWar3DScene
            ropeSteps={ropeSteps}
            winSteps={winSteps}
            teamBlueName={teamBlueName}
            teamOrangeName={teamOrangeName}
            activeTurn={activeTurn}
            winnerTeam={winnerTeam}
            lastPullEvent={lastPullEvent}
            cameraPreset={cameraPreset}
            cameraRotateTrigger={cameraRotateTrigger}
            forceLite2D={forceLite2D}
            blueStreak={blueStreak}
            orangeStreak={orangeStreak}
          />

          {/* Top-Left 360° Camera & View Controls Overlay */}
          <div className="absolute top-2.5 left-2.5 z-10 flex flex-wrap items-center gap-1 bg-slate-950/75 backdrop-blur-xs border border-white/15 p-1 rounded-xl text-[11px] font-bold">
            {(
              [
                { id: 'stadium', label: '🏟️ Stadium' },
                { id: 'overhead', label: '🗺️ Top View' },
                { id: 'close', label: '🎥 Action' },
              ] as const
            ).map((cam) => (
              <button
                key={cam.id}
                type="button"
                onClick={() => setCameraPreset(cam.id)}
                className={`px-2 py-1 rounded-lg cursor-pointer ${
                  cameraPreset === cam.id
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-200 hover:bg-white/10'
                }`}
              >
                {cam.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleRotateCamera(-Math.PI / 3)}
              className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-amber-300 cursor-pointer"
              title="Rotate Camera Left 60°"
            >
              ↺ Left
            </button>
            <button
              type="button"
              onClick={() => handleRotateCamera(Math.PI / 3)}
              className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-amber-300 cursor-pointer"
              title="Rotate Camera Right 60°"
            >
              ↻ Right
            </button>
            <button
              type="button"
              onClick={() => setForceLite2D((v) => !v)}
              className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-emerald-300 cursor-pointer"
              title="Switch between 3D and 2D Lite mode"
            >
              {forceLite2D ? '3D' : '2D Lite'}
            </button>
          </div>

          {/* Top-Right Streak Super Pull Rule Badge */}
          <div className="absolute top-2.5 right-2.5 z-10 hidden sm:flex items-center gap-1.5 bg-slate-950/80 backdrop-blur-xs border border-amber-400/40 px-2.5 py-1 rounded-xl text-[11px] font-black text-amber-300">
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            <span>3-Streak = 🔥 SUPER PULL (2× Step!)</span>
          </div>

          {/* Bottom Rope Tug-of-War Meter Bar */}
          <div className="absolute bottom-2 inset-x-3 z-10 bg-slate-950/85 backdrop-blur-xs border border-white/15 rounded-2xl px-3.5 py-1.5 flex flex-col gap-1">
            <div className="flex items-center justify-between text-[11px] font-black">
              <span className="text-sky-400">
                ◀ {teamBlueName} Win ({Math.max(0, -ropeSteps)}/{winSteps})
              </span>
              <span className="text-amber-300">
                {ropeSteps === 0
                  ? 'CENTER HAZARD PIT (0)'
                  : ropeSteps < 0
                  ? `🔵 ${teamBlueName} Leading by ${Math.abs(ropeSteps)} Pull${
                      Math.abs(ropeSteps) === 1 ? '' : 's'
                    }`
                  : `🟠 ${teamOrangeName} Leading by ${ropeSteps} Pull${
                      ropeSteps === 1 ? '' : 's'
                    }`}
              </span>
              <span className="text-orange-400">
                ({Math.max(0, ropeSteps)}/{winSteps}) {teamOrangeName} Win ▶
              </span>
            </div>
            <div className="relative h-2.5 w-full rounded-full bg-gradient-to-r from-blue-600 via-slate-700 to-orange-600 overflow-hidden">
              <div className="absolute inset-y-0 left-1/2 w-0.5 bg-white/90 -translate-x-1/2" />
              <div
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-amber-400 border-2 border-white shadow-md transition-all duration-300"
                style={{ left: `${ropePercentage}%` }}
              />
            </div>
          </div>
        </div>

        {/* Teacher Controlled Mode Moderation Bar */}
        {gameMode === 'teacher' && (
          <div className="bg-emerald-950/60 border border-emerald-500/40 rounded-2xl px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="font-black text-emerald-300 flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4" />
              <span>
                Teacher Host Controls (Question #{questionIdx + 1} of {questionPool.length})
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setActiveTurn(activeTurn === 'blue' ? 'orange' : 'blue')}
                className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold cursor-pointer"
              >
                Switch Turn ({activeTeamName})
              </button>
              <button
                type="button"
                onClick={() =>
                  advanceToNextQuestion(activeTurn === 'blue' ? 'orange' : 'blue')
                }
                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black cursor-pointer"
              >
                Next Question →
              </button>
              <button
                type="button"
                onClick={() => {
                  triggerMatchVictory(
                    ropeSteps <= 0 ? 'blue' : 'orange',
                    blueScore,
                    orangeScore,
                    maxStreakInMatch
                  );
                  setScreen('8_results');
                }}
                className="px-2.5 py-1.5 rounded-xl bg-amber-400 text-slate-950 font-black cursor-pointer"
              >
                End &amp; Show Winner
              </button>
            </div>
          </div>
        )}

        {/* ==================== MODE A: SPLIT-SCREEN SIMULTANEOUS HEAD-TO-HEAD RACE ==================== */}
        {gameMode === 'split_race' ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 flex-1">
            {/* LEFT PANEL: TEAM BLUE LIVE CARD */}
            {blueRaceQuestion && (
              <div
                className={`rounded-3xl p-4 border-2 flex flex-col justify-between gap-3 transition-all ${
                  blueCooldown
                    ? 'bg-rose-950/40 border-rose-500/60 opacity-80'
                    : 'bg-blue-950/35 border-sky-500/50 shadow-lg'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-xl bg-blue-600 text-white font-black text-xs">
                        🔵 {teamBlueName}
                      </span>
                      <span className="text-[11px] font-bold text-sky-300">
                        Streak: 🔥×{blueStreak}
                      </span>
                    </div>
                    <span className="text-[11px] font-bold text-slate-400 hidden sm:inline">
                      Keys: A / S / D / F
                    </span>
                  </div>

                  {blueFlashMsg && (
                    <div
                      className={`px-3 py-1.5 rounded-xl text-xs font-black text-center ${
                        blueCooldown
                          ? 'bg-rose-600 text-white'
                          : 'bg-emerald-500 text-slate-950'
                      }`}
                    >
                      {blueFlashMsg}
                    </div>
                  )}

                  <div className="p-3.5 rounded-2xl bg-slate-950/90 border border-sky-500/30 text-xs sm:text-sm font-bold text-white leading-relaxed min-h-[64px] flex items-center">
                    <MathText as="div" text={blueRaceQuestion.question} />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {blueRaceQuestion.options.map((opt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      disabled={blueCooldown || !!winnerTeam}
                      onClick={() => handleSplitRaceAnswer('blue', idx)}
                      className="p-3 rounded-2xl bg-slate-900/90 hover:bg-blue-900/60 active:scale-[0.98] disabled:opacity-50 border border-sky-400/30 text-left font-bold text-xs flex items-center gap-2.5 cursor-pointer transition-all min-h-[48px]"
                    >
                      <span className="w-6 h-6 rounded-lg bg-blue-600 text-white font-black text-[11px] flex items-center justify-center shrink-0">
                        {blueHotkeys[idx] || String.fromCharCode(65 + idx)}
                      </span>
                      <span className="flex-1">
                        <MathText text={opt} />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* RIGHT PANEL: TEAM ORANGE LIVE CARD */}
            {orangeRaceQuestion && (
              <div
                className={`rounded-3xl p-4 border-2 flex flex-col justify-between gap-3 transition-all ${
                  orangeCooldown
                    ? 'bg-rose-950/40 border-rose-500/60 opacity-80'
                    : 'bg-orange-950/35 border-orange-500/50 shadow-lg'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-xl bg-orange-600 text-white font-black text-xs">
                        🟠 {teamOrangeName}
                      </span>
                      <span className="text-[11px] font-bold text-orange-300">
                        Streak: 🔥×{orangeStreak}
                      </span>
                    </div>
                    <span className="text-[11px] font-bold text-slate-400 hidden sm:inline">
                      Keys: J / K / L / ;
                    </span>
                  </div>

                  {orangeFlashMsg && (
                    <div
                      className={`px-3 py-1.5 rounded-xl text-xs font-black text-center ${
                        orangeCooldown
                          ? 'bg-rose-600 text-white'
                          : 'bg-amber-400 text-slate-950'
                      }`}
                    >
                      {orangeFlashMsg}
                    </div>
                  )}

                  <div className="p-3.5 rounded-2xl bg-slate-950/90 border border-orange-500/30 text-xs sm:text-sm font-bold text-white leading-relaxed min-h-[64px] flex items-center">
                    <MathText as="div" text={orangeRaceQuestion.question} />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {orangeRaceQuestion.options.map((opt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      disabled={orangeCooldown || !!winnerTeam}
                      onClick={() => handleSplitRaceAnswer('orange', idx)}
                      className="p-3 rounded-2xl bg-slate-900/90 hover:bg-orange-900/60 active:scale-[0.98] disabled:opacity-50 border border-orange-400/30 text-left font-bold text-xs flex items-center gap-2.5 cursor-pointer transition-all min-h-[48px]"
                    >
                      <span className="w-6 h-6 rounded-lg bg-orange-600 text-white font-black text-[11px] flex items-center justify-center shrink-0">
                        {orangeHotkeys[idx] || String.fromCharCode(65 + idx)}
                      </span>
                      <span className="flex-1">
                        <MathText text={opt} />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          /* ==================== MODE B: TURN-BY-TURN / VS AI / TEACHER SINGLE CARD ==================== */
          currentQuestion && (
            <div className="bg-slate-900 border border-white/15 rounded-3xl p-4 sm:p-5 space-y-3.5 flex-1 flex flex-col justify-between">
              <div className="space-y-3">
                {/* Turn Banner & Question Metadata */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <div
                      className={`px-3.5 py-1.5 rounded-xl font-black text-xs sm:text-sm flex items-center gap-2 ${
                        activeTurn === 'blue'
                          ? 'bg-blue-600 text-white'
                          : 'bg-orange-600 text-white'
                      }`}
                    >
                      <span>
                        {activeTurn === 'blue' ? '🔵' : '🟠'} {activeTeamName}’s Turn to Pull!
                      </span>
                    </div>
                    <span className="px-2.5 py-1 rounded-xl bg-white/10 text-amber-300 font-black text-xs tabular-nums">
                      Q#{questionIdx + 1}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="text-xs text-slate-400 font-semibold hidden sm:block">
                      <span>{currentQuestion.topic}</span>
                    </div>

                    {isAnswerLocked && (
                      <button
                        type="button"
                        onClick={() => {
                          if (winnerTeam) {
                            clearAutoAdvanceTimer();
                            setScreen('8_results');
                          } else {
                            advanceToNextQuestion(nextTurnRef.current);
                          }
                        }}
                        className="px-3.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs cursor-pointer shadow-md"
                      >
                        {winnerTeam ? 'View Winner →' : 'Next Question →'}
                      </button>
                    )}
                  </div>
                </div>

                {/* Clear Question Box */}
                <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-950 border border-white/10 text-sm sm:text-base font-bold text-white leading-relaxed">
                  <MathText as="div" text={currentQuestion.question} />
                </div>

                {/* AI Thinking Indicator */}
                {aiThinking && (
                  <div className="p-3 rounded-2xl bg-orange-950/60 border border-orange-400/40 text-orange-200 text-xs font-bold flex items-center gap-2">
                    <Bot className="w-4 h-4 animate-bounce" />
                    <span>{teamOrangeName} is calculating an answer...</span>
                  </div>
                )}

                {/* Answer Input Area */}
                {currentQuestion.kind === 'short_numerical' ? (
                  <form onSubmit={handleSubmitNumerical} className="space-y-2.5">
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        inputMode="decimal"
                        disabled={isAnswerLocked || aiThinking}
                        value={numericalInput}
                        onChange={(e) => setNumericalInput(e.target.value)}
                        placeholder="Enter numerical answer (e.g. 12)..."
                        className="flex-1 bg-slate-950 border-2 border-white/20 focus:border-amber-400 rounded-2xl px-4 py-2.5 text-base font-black text-white focus:outline-none tabular-nums"
                      />
                      <button
                        type="submit"
                        disabled={isAnswerLocked || aiThinking || !numericalInput.trim()}
                        className="px-6 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 font-black text-sm cursor-pointer shrink-0"
                      >
                        Pull Rope!
                      </button>
                    </div>

                    <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
                      {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '.', '-'].map((digit) => (
                        <button
                          key={digit}
                          type="button"
                          disabled={isAnswerLocked || aiThinking}
                          onClick={() => setNumericalInput((prev) => `${prev}${digit}`)}
                          className="py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-black text-sm cursor-pointer tabular-nums"
                        >
                          {digit}
                        </button>
                      ))}
                    </div>
                  </form>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {currentQuestion.options.map((opt, idx) => {
                      const isPicked = selectedOption === idx;
                      const isRight = idx === currentQuestion.correctIndex;
                      let btnStyle =
                        'bg-slate-800/90 hover:bg-slate-800 border-white/15 text-white';

                      if (isAnswerLocked) {
                        if (isRight) {
                          btnStyle =
                            'bg-emerald-900/80 border-emerald-400 text-emerald-100 ring-2 ring-emerald-400';
                        } else if (isPicked) {
                          btnStyle = 'bg-rose-900/70 border-rose-400 text-rose-100';
                        }
                      }

                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={isAnswerLocked || aiThinking}
                          onClick={() => handleSelectOption(idx)}
                          className={`p-3 sm:p-3.5 rounded-2xl border-2 text-left font-bold text-xs sm:text-sm flex items-center gap-3 transition-all cursor-pointer min-h-[50px] ${btnStyle}`}
                        >
                          <span
                            className={`w-7 h-7 rounded-xl font-black text-xs flex items-center justify-center shrink-0 ${
                              activeTurn === 'blue'
                                ? 'bg-blue-600 text-white'
                                : 'bg-orange-600 text-white'
                            }`}
                          >
                            {String.fromCharCode(65 + idx)}
                          </span>
                          <span className="flex-1">
                            <MathText text={opt} />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Friendly Feedback Banner */}
              {feedbackBanner && (
                <div
                  className={`p-3 rounded-2xl border text-xs sm:text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                    feedbackBanner.type === 'correct'
                      ? 'bg-emerald-950/90 border-emerald-400 text-emerald-100'
                      : feedbackBanner.type === 'steal'
                      ? 'bg-amber-950/90 border-amber-400 text-amber-100'
                      : 'bg-slate-800 border-white/20 text-slate-200'
                  }`}
                >
                  <div className="space-y-0.5">
                    <div className="font-black">{feedbackBanner.title}</div>
                    <div className="text-xs opacity-90">
                      <MathText text={feedbackBanner.detail} />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (winnerTeam) {
                        clearAutoAdvanceTimer();
                        setScreen('8_results');
                      } else {
                        advanceToNextQuestion(nextTurnRef.current);
                      }
                    }}
                    className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shrink-0 cursor-pointer shadow-md"
                  >
                    {winnerTeam ? 'See Winner →' : 'Next Question →'}
                  </button>
                </div>
              )}
            </div>
          )
        )}
      </div>

      {/* ==================== COMPACT CUSTOMIZE DRAWER MODAL (REPLACES 4-SCREEN WIZARD) ==================== */}
      {showSetupDrawer && (
        <div className="fixed inset-0 z-[130] bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border-2 border-white/20 rounded-3xl max-w-2xl w-full p-5 sm:p-6 space-y-4 shadow-2xl max-h-[90dvh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg sm:text-xl font-black text-white">
                  Match Setup &amp; Curriculum
                </h3>
                <p className="text-xs text-slate-400">
                  Changes apply immediately when you click Apply &amp; Play.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowSetupDrawer(false)}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Class Level Picker */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300 block">
                Education Level (Standard 1–7 / Form 1–6)
              </label>
              <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
                {PLAY_CLASSES.map((cls) => (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedClass(cls);
                      const subs =
                        getAvailableSubjectsForClass(cls, allPapers) ||
                        TIE_CURRICULUM_SUBJECTS[cls] || ['Basic Mathematics'];
                      if (!subs.includes(selectedSubject)) {
                        setSelectedSubject(subs[0] || 'Basic Mathematics');
                      }
                      setSelectedTopic('ALL');
                    }}
                    className={`py-1.5 px-2 rounded-xl font-bold text-xs cursor-pointer transition-colors ${
                      selectedClass === cls
                        ? 'bg-blue-600 text-white'
                        : 'bg-white/10 text-slate-300 hover:bg-white/15'
                    }`}
                  >
                    {cls}
                  </button>
                ))}
              </div>
            </div>

            {/* Subject & Topic */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300 block">Subject</label>
                <select
                  value={selectedSubject}
                  onChange={(e) => {
                    setSelectedSubject(e.target.value);
                    setSelectedTopic('ALL');
                  }}
                  className="w-full bg-slate-950 border border-white/20 rounded-xl px-3 py-2 text-xs sm:text-sm font-bold text-white cursor-pointer"
                >
                  {availableSubjects.map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300 block">Topic</label>
                <select
                  value={selectedTopic}
                  onChange={(e) => setSelectedTopic(e.target.value)}
                  className="w-full bg-slate-950 border border-white/20 rounded-xl px-3 py-2 text-xs sm:text-sm font-bold text-white cursor-pointer"
                >
                  <option value="ALL">All Topics ({availableTopics.length})</option>
                  {availableTopics.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Team Names */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-sky-400 block">
                  🔵 Left Side Team Name
                </label>
                <input
                  type="text"
                  value={teamBlueName}
                  onChange={(e) => setTeamBlueName(e.target.value)}
                  maxLength={20}
                  className="w-full bg-slate-950 border border-sky-400/40 rounded-xl px-3 py-2 text-xs sm:text-sm font-black text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-orange-400 block">
                  🟠 Right Side Team Name
                </label>
                <input
                  type="text"
                  value={teamOrangeName}
                  onChange={(e) => setTeamOrangeName(e.target.value)}
                  maxLength={20}
                  className="w-full bg-slate-950 border border-orange-400/40 rounded-xl px-3 py-2 text-xs sm:text-sm font-black text-white"
                />
              </div>
            </div>

            {/* Pulls to Win, Timer & Difficulty */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300 block">Pulls to Win</label>
                <select
                  value={winSteps}
                  onChange={(e) => setWinSteps(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-white/20 rounded-xl px-3 py-2 text-xs font-bold text-white cursor-pointer"
                >
                  <option value={3}>3 Pulls (Fast)</option>
                  <option value={5}>5 Pulls (Standard)</option>
                  <option value={7}>7 Pulls (Marathon)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300 block">Difficulty</label>
                <select
                  value={difficulty}
                  onChange={(e) => {
                    const d = e.target.value as GameDifficulty;
                    setDifficulty(d);
                    setAiDifficulty(d);
                  }}
                  className="w-full bg-slate-950 border border-white/20 rounded-xl px-3 py-2 text-xs font-bold text-white cursor-pointer"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300 block">Turn Timer</label>
                <select
                  value={questionTimerSec}
                  onChange={(e) => setQuestionTimerSec(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-white/20 rounded-xl px-3 py-2 text-xs font-bold text-white cursor-pointer"
                >
                  <option value={15}>15 Seconds</option>
                  <option value={20}>20 Seconds</option>
                  <option value={30}>30 Seconds</option>
                  <option value={0}>Untimed</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowSetupDrawer(false)}
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowSetupDrawer(false);
                  startMatch();
                }}
                className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs sm:text-sm cursor-pointer flex items-center gap-1.5"
              >
                <Play className="w-4 h-4 fill-slate-950" />
                <span>Apply &amp; Start Match</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
