import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  Compass,
  Crown,
  Eye,
  Gamepad2,
  Key,
  Lock,
  Play,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';

import imgTreasureHunt from '../assets/images/game_treasure_hunt_3d_1796151892469.jpg';
import imgEscapeRoom from '../assets/images/game_escape_room_3d_1796151894999.jpg';
import imgTugOfWar from '../assets/images/game_tug_of_war_3d_1796151895642.jpg';
import imgGoldBall from '../assets/images/game_gold_ball_3d_1796151896746.jpg';
import imgMathArena from '../assets/images/game_math_arena_3d_1796151898008.jpg';
import imgWrongWay from '../assets/images/game_wrong_way_maze_1796151899413.jpg';

const StemArenaGame = React.lazy(() =>
  import('./StemArenaGame').then((m) => ({ default: m.StemArenaGame }))
);
const TreasureHuntGame = React.lazy(() =>
  import('./games/TreasureHuntGame').then((m) => ({ default: m.TreasureHuntGame }))
);
const EscapeClassroomGame = React.lazy(() =>
  import('../games/EscapeClassroomGame').then((m) => ({ default: m.EscapeClassroomGame }))
);
const TugOfWarGame = React.lazy(() =>
  import('../games/TugOfWarGame').then((m) => ({ default: m.TugOfWarGame }))
);
const ElimikaGoldBallGame = React.lazy(() =>
  import('../games/ElimikaGoldBallGame').then((m) => ({ default: m.ElimikaGoldBallGame }))
);
const WrongWayGame = React.lazy(() =>
  import('../games/WrongWayGame').then((m) => ({ default: m.WrongWayGame }))
);
const TeacherClassroomGameStudio = React.lazy(() =>
  import('./games/TeacherClassroomGameStudio').then((m) => ({
    default: m.TeacherClassroomGameStudio,
  }))
);
import type { ClassroomCreationOption } from '../games/teacherClassroomGameEngine';
import {
  ElimikaPlayProgress,
  getAvailableSubjectsForClass,
  getAvailableTopicsForClassSubject,
  loadPlayProgress,
  PLAY_CLASSES,
} from '../games/gameDataAndStorage';

import { PaperRecord, TIE_CURRICULUM_SUBJECTS } from '../data/curriculumData';

export type PlayGameRoute =
  | 'hub'
  | 'gold_ball'
  | 'wrong_way'
  | 'stem_builder'
  | 'treasure_hunt'
  | 'treasure_hunt_live'
  | 'escape_classroom'
  | 'stem_arena'
  | 'tug_of_war'
  | 'classroom_studio';

interface ElimikaPlayHubProps {
  initialRoute?: PlayGameRoute;
  initialClass?: string;
  initialSubject?: string;
  initialTopic?: string;
  allPapers?: PaperRecord[];
  onExitPlay?: () => void;
}

export const ElimikaPlayHub: React.FC<ElimikaPlayHubProps> = ({
  initialRoute = 'hub',
  initialClass = 'Form 4',
  initialSubject = 'Basic Mathematics',
  initialTopic = 'ALL',
  allPapers,
  onExitPlay,
}) => {
  const [activeRoute, setActiveRoute] = useState<PlayGameRoute>(initialRoute);
  const [studioInitialOption, setStudioInitialOption] = useState<ClassroomCreationOption>('bank');
  const [progress, setProgress] = useState<ElimikaPlayProgress>(() => loadPlayProgress());
  const [selectedLaunchClass, setSelectedLaunchClass] = useState<string>(initialClass || 'Form 4');
  const [selectedLaunchSubject, setSelectedLaunchSubject] = useState<string>(
    initialSubject || 'Basic Mathematics'
  );
  const [selectedLaunchTopic, setSelectedLaunchTopic] = useState<string>(initialTopic || 'ALL');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setActiveRoute(initialRoute);
  }, [initialRoute]);

  useEffect(() => {
    const handleReturnToHub = () => setActiveRoute('hub');
    window.addEventListener('elimika-play-return-hub', handleReturnToHub);
    return () => window.removeEventListener('elimika-play-return-hub', handleReturnToHub);
  }, []);

  // Deterministic step-by-step back navigation: Active Game -> Games Hub -> Home
  useEffect(() => {
    const handlePlayStepBack = (e: Event) => {
      if (activeRoute !== 'hub') {
        e.preventDefault();
        setActiveRoute('hub');
        setProgress(loadPlayProgress());
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (onExitPlay) {
        e.preventDefault();
        onExitPlay();
      }
    };
    window.addEventListener('elimika-play-step-back', handlePlayStepBack);
    return () => window.removeEventListener('elimika-play-step-back', handlePlayStepBack);
  }, [activeRoute, onExitPlay]);

  useEffect(() => {
    if (initialClass) {
      setSelectedLaunchClass(initialClass);
      const validSubs =
        getAvailableSubjectsForClass(initialClass, allPapers) ||
        TIE_CURRICULUM_SUBJECTS[initialClass] || ['Basic Mathematics'];
      const nextSub =
        initialSubject && validSubs.includes(initialSubject)
          ? initialSubject
          : validSubs.includes(selectedLaunchSubject)
          ? selectedLaunchSubject
          : validSubs[0] || 'Basic Mathematics';
      setSelectedLaunchSubject(nextSub);
      const validTopics = getAvailableTopicsForClassSubject(initialClass, nextSub, allPapers);
      if (initialTopic && initialTopic !== 'ALL' && validTopics.includes(initialTopic)) {
        setSelectedLaunchTopic(initialTopic);
      } else {
        setSelectedLaunchTopic('ALL');
      }
    }
  }, [initialClass, initialSubject, initialTopic]);

  const availableSubjectsForClass = useMemo(
    () =>
      getAvailableSubjectsForClass(selectedLaunchClass, allPapers) ||
      TIE_CURRICULUM_SUBJECTS[selectedLaunchClass] || ['Basic Mathematics'],
    [selectedLaunchClass, allPapers]
  );

  const availableTopicsForSelection = useMemo(
    () => getAvailableTopicsForClassSubject(selectedLaunchClass, selectedLaunchSubject, allPapers),
    [selectedLaunchClass, selectedLaunchSubject, allPapers]
  );

  const handleClassChangeInHub = (nextClass: string) => {
    setSelectedLaunchClass(nextClass);
    const validSubs =
      getAvailableSubjectsForClass(nextClass, allPapers) ||
      TIE_CURRICULUM_SUBJECTS[nextClass] || ['Basic Mathematics'];
    const nextSub = validSubs.includes(selectedLaunchSubject)
      ? selectedLaunchSubject
      : validSubs[0] || 'Basic Mathematics';
    setSelectedLaunchSubject(nextSub);
    setSelectedLaunchTopic('ALL');
  };

  const handleSubjectChangeInHub = (nextSubject: string) => {
    setSelectedLaunchSubject(nextSubject);
    setSelectedLaunchTopic('ALL');
  };

  const navigateToGame = (route: PlayGameRoute) => {
    setActiveRoute(route);
    setProgress(loadPlayProgress());
    if (typeof window !== 'undefined') {
      const hashMap: Record<PlayGameRoute, string> = {
        hub: '#play',
        gold_ball: '#gold-ball',
        wrong_way: '#wrong-way',
        stem_builder: '#gold-ball',
        treasure_hunt: '#treasure-hunt',
        treasure_hunt_live: '#treasure-hunt-live',
        escape_classroom: '#escape-classroom',
        stem_arena: '#stem-arena',
        tug_of_war: '#tug-of-war',
        classroom_studio: '#classroom-studio',
      };
      try {
        window.history.pushState({ elimikaGameRoute: route }, '', hashMap[route]);
      } catch {
        // ignore sandbox history errors
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleStepBack = () => {
    if (activeRoute !== 'hub') {
      navigateToGame('hub');
    } else if (onExitPlay) {
      onExitPlay();
    }
  };

  const openTeacherClassroomStudio = (option: ClassroomCreationOption) => {
    setStudioInitialOption(option);
    navigateToGame('classroom_studio');
  };

  const gameLoadingFallback = (
    <div className="w-full min-h-[45vh] flex items-center justify-center p-6">
      <div className="w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  // Shared top step-back bar when inside any active game (steps back to Games Hub first)
  const renderActiveGameBackStrip = (gameTitle: string) => (
    <div className="sticky top-0 z-40 bg-slate-900/95 border-b border-slate-800 px-3 sm:px-5 py-2 flex items-center justify-between gap-3 text-white">
      <button
        type="button"
        onClick={() => navigateToGame('hub')}
        className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Games</span>
      </button>
      <div className="text-xs font-extrabold text-slate-300 truncate">{gameTitle}</div>
      {onExitPlay && (
        <button
          type="button"
          onClick={onExitPlay}
          className="px-2.5 py-1 rounded-lg text-[11px] font-bold text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer transition-colors"
        >
          Home
        </button>
      )}
    </div>
  );

  if (activeRoute === 'wrong_way') {
    return (
      <div className="pb-16 lg:pb-0">
        {renderActiveGameBackStrip('Wrong Way · Strategy Maze')}
        <Suspense fallback={gameLoadingFallback}>
          <WrongWayGame onBackToHub={() => navigateToGame('hub')} />
        </Suspense>
      </div>
    );
  }

  if (activeRoute === 'stem_arena') {
    return (
      <div className="pb-16 lg:pb-0">
        {renderActiveGameBackStrip('Math Challenge · STEM Arena')}
        <Suspense fallback={gameLoadingFallback}>
          <StemArenaGame onExitGame={() => navigateToGame('hub')} />
        </Suspense>
      </div>
    );
  }

  if (activeRoute === 'treasure_hunt' || activeRoute === 'treasure_hunt_live') {
    return (
      <div className="pb-16 lg:pb-0">
        {renderActiveGameBackStrip('NECTA 3D Treasure Hunt')}
        <Suspense fallback={gameLoadingFallback}>
          <TreasureHuntGame
            initialClass={selectedLaunchClass}
            initialSubject={selectedLaunchSubject}
            initialTopic={selectedLaunchTopic}
            allPapers={allPapers}
            onExitToHub={() => navigateToGame('hub')}
            onProgressUpdate={(p) => setProgress(p)}
          />
        </Suspense>
      </div>
    );
  }

  if (activeRoute === 'escape_classroom') {
    return (
      <div className="pb-16 lg:pb-0">
        {renderActiveGameBackStrip('3D Escape the Classroom')}
        <Suspense fallback={gameLoadingFallback}>
          <EscapeClassroomGame
            initialClass={selectedLaunchClass}
            initialSubject={selectedLaunchSubject}
            initialTopic={selectedLaunchTopic}
            allPapers={allPapers}
            onExitToHub={() => navigateToGame('hub')}
            onProgressUpdate={(p) => setProgress(p)}
          />
        </Suspense>
      </div>
    );
  }

  if (activeRoute === 'tug_of_war') {
    return (
      <div className="pb-16 lg:pb-0">
        {renderActiveGameBackStrip('Elimika 3D Tug of War')}
        <Suspense fallback={gameLoadingFallback}>
          <TugOfWarGame
            initialClass={selectedLaunchClass}
            initialSubject={selectedLaunchSubject}
            initialTopic={selectedLaunchTopic}
            allPapers={allPapers}
            onExitToHub={() => navigateToGame('hub')}
            onProgressUpdate={(p) => setProgress(p)}
          />
        </Suspense>
      </div>
    );
  }

  if (activeRoute === 'classroom_studio') {
    return (
      <div className="pb-16 lg:pb-0">
        {renderActiveGameBackStrip('Elimika Battle · Team Classroom Studio')}
        <Suspense fallback={gameLoadingFallback}>
          <TeacherClassroomGameStudio
            initialClass={selectedLaunchClass}
            initialSubject={selectedLaunchSubject}
            initialTopic={selectedLaunchTopic}
            initialCreationOption={studioInitialOption}
            allPapers={allPapers}
            onBackToGamesHub={() => navigateToGame('hub')}
          />
        </Suspense>
      </div>
    );
  }

  if (activeRoute === 'gold_ball' || activeRoute === 'stem_builder') {
    return (
      <div className="pb-16 lg:pb-0">
        {renderActiveGameBackStrip('Elimika Gold Ball · 3D Tracking')}
        <div className="w-full max-w-6xl min-w-0 overflow-x-hidden mx-auto p-1.5 sm:p-4">
          <Suspense fallback={gameLoadingFallback}>
            <ElimikaGoldBallGame onBackToHub={() => navigateToGame('hub')} />
          </Suspense>
        </div>
      </div>
    );
  }

  // ==================== ANIMATED VISUAL LEARNING GAMES HUB ====================
  const gamesCatalog: Array<{
    id: PlayGameRoute;
    kicker: string;
    title: string;
    tagline: string;
    cta: string;
    image: string;
    fallbackGradient: string;
    icon: React.ReactNode;
    btnClass: string;
    renderAnimatedOverlay: () => React.ReactNode;
  }> = [
    {
      id: 'treasure_hunt',
      kicker: '3D Island Adventure',
      title: 'NECTA Treasure Hunt',
      tagline: `6 3D Islands · ${selectedLaunchClass} ${selectedLaunchSubject}`,
      cta: 'Play 3D Hunt',
      image: imgTreasureHunt,
      fallbackGradient: 'from-sky-600 via-blue-700 to-amber-500',
      icon: <Crown className="w-4 h-4 text-amber-300" />,
      btnClass: 'bg-blue-600 hover:bg-blue-500 text-white',
      renderAnimatedOverlay: () => (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <motion.div
            animate={{ y: [0, -6, 0], rotate: [0, 8, -8, 0] }}
            transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-3 right-3 w-9 h-9 rounded-xl bg-slate-950/75 border border-amber-400/50 text-amber-300 flex items-center justify-center shadow-lg"
          >
            <Compass className="w-5 h-5" />
          </motion.div>
        </div>
      ),
    },
    {
      id: 'escape_classroom',
      kicker: '3D Science Lab Escape',
      title: 'Escape the Room',
      tagline: `Crack 4 Locks · ${selectedLaunchTopic === 'ALL' ? 'All Topics' : selectedLaunchTopic}`,
      cta: 'Play Escape',
      image: imgEscapeRoom,
      fallbackGradient: 'from-emerald-700 via-teal-800 to-slate-900',
      icon: <Lock className="w-4 h-4 text-emerald-300" />,
      btnClass: 'bg-emerald-600 hover:bg-emerald-500 text-white',
      renderAnimatedOverlay: () => (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <motion.div
            animate={{ scale: [1, 1.08, 1], y: [0, -5, 0] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-3 right-3 w-9 h-9 rounded-xl bg-slate-950/75 border border-emerald-400/50 text-amber-300 flex items-center justify-center shadow-lg"
          >
            <Key className="w-4.5 h-4.5" />
          </motion.div>
        </div>
      ),
    },
    {
      id: 'tug_of_war',
      kicker: '3D Team Sports Arena',
      title: 'Elimika Tug of War',
      tagline: 'Team Blue vs Orange · 2 Teams or vs AI',
      cta: 'Play Tug of War',
      image: imgTugOfWar,
      fallbackGradient: 'from-blue-700 via-slate-900 to-orange-600',
      icon: <Trophy className="w-4 h-4 text-amber-300" />,
      btnClass: 'bg-amber-500 hover:bg-amber-400 text-slate-950',
      renderAnimatedOverlay: () => (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <motion.div
            animate={{ x: [-5, 5, -5] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-3 right-3 px-2.5 py-1 rounded-xl bg-slate-950/80 border border-amber-400/50 text-amber-300 font-black text-[11px] shadow-lg"
          >
            BLUE ⚡ ORANGE
          </motion.div>
        </div>
      ),
    },
    {
      id: 'gold_ball',
      kicker: '3D Focus & Tracking',
      title: 'Elimika Gold Ball',
      tagline: '9 Cup Formations · 10 Speeds · 4 Power-Ups',
      cta: 'Play Gold Ball',
      image: imgGoldBall,
      fallbackGradient: 'from-teal-900 via-emerald-950 to-amber-700',
      icon: <Eye className="w-4 h-4 text-amber-300" />,
      btnClass: 'bg-teal-600 hover:bg-teal-500 text-white',
      renderAnimatedOverlay: () => (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <motion.div
            animate={{ x: [-8, 8, -8], y: [0, -4, 0] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-gradient-to-br from-yellow-200 via-amber-400 to-amber-600 border border-white/60 shadow-[0_0_16px_rgba(251,191,36,0.75)]"
          />
        </div>
      ),
    },
    {
      id: 'stem_arena',
      kicker: '60FPS Reflex Arena',
      title: 'Math Challenge Arena',
      tagline: '20 Arcade Waves · Fast Mental Math Orbs',
      cta: 'Play Arena',
      image: imgMathArena,
      fallbackGradient: 'from-orange-600 via-amber-600 to-slate-900',
      icon: <Sparkles className="w-4 h-4 text-amber-200" />,
      btnClass: 'bg-orange-600 hover:bg-orange-500 text-white',
      renderAnimatedOverlay: () => (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <motion.div
            animate={{ rotate: [0, 360] }}
            transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
            className="absolute top-3 right-3 w-9 h-9 rounded-xl bg-slate-950/80 border border-orange-400/50 text-amber-300 font-mono font-black text-xs flex items-center justify-center shadow-lg"
          >
            +×÷
          </motion.div>
        </div>
      ),
    },
    {
      id: 'wrong_way',
      kicker: 'Strategy & Logic Board',
      title: 'Wrong Way Maze',
      tagline: '60 Campaign Levels · Vs AI · 4-Player Race',
      cta: 'Play Maze',
      image: imgWrongWay,
      fallbackGradient: 'from-indigo-900 via-purple-900 to-slate-950',
      icon: <Gamepad2 className="w-4 h-4 text-cyan-300" />,
      btnClass: 'bg-indigo-600 hover:bg-indigo-500 text-white',
      renderAnimatedOverlay: () => (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <motion.div
            animate={{ y: [0, -5, 0], scale: [1, 1.06, 1] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-3 right-3 w-9 h-9 rounded-xl bg-slate-950/80 border border-indigo-400/50 text-indigo-300 flex items-center justify-center shadow-lg"
          >
            <Gamepad2 className="w-5 h-5" />
          </motion.div>
        </div>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#071124] text-slate-900 dark:text-slate-100 flex flex-col pb-24">
      {/* Floating Glass Header Bar with Step-by-Step Back Arrow */}
      <header className="sticky top-0 z-30 elimika-glass-panel border-b border-slate-200/80 dark:border-slate-800/80 px-4 sm:px-6 py-2.5">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={handleStepBack}
              className="h-9 px-3 rounded-xl elimika-glass-card flex items-center gap-1.5 text-xs font-extrabold text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer shrink-0 whitespace-nowrap"
              title="Back to Home"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Home</span>
            </button>

            <div className="flex items-center gap-2 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-amber-300 flex items-center justify-center shadow-xs shrink-0">
                <Gamepad2 className="w-4.5 h-4.5" />
              </div>
              <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900 dark:text-white truncate">
                Elimika <span className="text-blue-600 dark:text-blue-400">Play</span>
              </h1>
            </div>
          </div>

          {/* Unboxed Tabular Score & Wins Summary */}
          <div className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300 tabular-nums shrink-0">
            <span className="flex items-center gap-1 text-amber-600 dark:text-amber-300">
              <Trophy className="w-3.5 h-3.5" />
              <span>{progress.totalXp} XP</span>
            </span>
            <span aria-hidden="true">·</span>
            <span>{progress.adventuresCompleted.length + progress.roomsEscaped.length} Won</span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-4 space-y-4">
        {/* Compact Floating Glass Class, Subject & Topic Filter Bar */}
        <section className="elimika-glass-panel rounded-2xl p-2.5 sm:p-3 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
          <div className="flex items-center gap-2 bg-slate-100/80 dark:bg-slate-800/70 rounded-xl px-3 py-1.5 border border-slate-200/70 dark:border-slate-700/60">
            <span className="font-bold text-slate-500 dark:text-slate-400 shrink-0">Class:</span>
            <select
              aria-label="Select Game Class"
              value={selectedLaunchClass}
              onChange={(e) => handleClassChangeInHub(e.target.value)}
              className="w-full bg-transparent font-extrabold text-slate-900 dark:text-white focus:outline-none cursor-pointer"
            >
              {PLAY_CLASSES.map((cls) => (
                <option key={cls} value={cls} className="bg-white dark:bg-slate-900">
                  {cls}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 bg-slate-100/80 dark:bg-slate-800/70 rounded-xl px-3 py-1.5 border border-slate-200/70 dark:border-slate-700/60">
            <span className="font-bold text-slate-500 dark:text-slate-400 shrink-0">Subject:</span>
            <select
              aria-label="Select Game Subject"
              value={selectedLaunchSubject}
              onChange={(e) => handleSubjectChangeInHub(e.target.value)}
              className="w-full bg-transparent font-extrabold text-slate-900 dark:text-white focus:outline-none cursor-pointer truncate"
            >
              {availableSubjectsForClass.map((sub) => (
                <option key={sub} value={sub} className="bg-white dark:bg-slate-900">
                  {sub}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 bg-slate-100/80 dark:bg-slate-800/70 rounded-xl px-3 py-1.5 border border-slate-200/70 dark:border-slate-700/60">
            <span className="font-bold text-slate-500 dark:text-slate-400 shrink-0">Topic:</span>
            <select
              aria-label="Select Game Topic"
              value={selectedLaunchTopic}
              onChange={(e) => setSelectedLaunchTopic(e.target.value)}
              className="w-full bg-transparent font-extrabold text-slate-900 dark:text-white focus:outline-none cursor-pointer truncate"
            >
              <option value="ALL" className="bg-white dark:bg-slate-900">
                All Topics ({availableTopicsForSelection.length})
              </option>
              {availableTopicsForSelection.map((t) => (
                <option key={t} value={t} className="bg-white dark:bg-slate-900">
                  {t}
                </option>
              ))}
            </select>
          </div>
        </section>

        {/* Featured Animated Classroom Team Battle Card */}
        <section
          onClick={() => openTeacherClassroomStudio('bank')}
          className="elimika-glass-card relative overflow-hidden rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer group"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            {/* Animated Mystery Trophy & Team Battle Graphic */}
            <div className="relative w-16 h-16 sm:w-20 sm:h-16 rounded-xl bg-gradient-to-br from-blue-700 via-indigo-700 to-slate-900 border border-blue-400/30 flex items-center justify-center shrink-0 overflow-hidden shadow-md">
              <motion.div
                animate={{ scale: [1, 1.12, 1], rotate: [-4, 4, -4] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                className="w-9 h-9 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center shadow-md"
              >
                <Users className="w-5 h-5" />
              </motion.div>
            </div>

            <div className="min-w-0">
              <div className="text-[11px] font-bold text-blue-600 dark:text-blue-400">
                2–6 Teams · Mystery Lucky Boxes · Live Scoreboard
              </div>
              <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900 dark:text-white truncate mt-0.5">
                Elimika Classroom Battle
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              openTeacherClassroomStudio('bank');
            }}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shrink-0 cursor-pointer shadow-xs transition-colors whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Launch Battle</span>
          </button>
        </section>

        {/* Visual Animated Game Cards Grid (Minimal Text + Attractive Animated Game Pictures) */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {gamesCatalog.map((game, idx) => {
            const imgFailed = failedImages[game.id];
            return (
              <motion.div
                key={game.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: idx * 0.04 }}
                onClick={() => navigateToGame(game.id)}
                className="elimika-glass-card rounded-2xl overflow-hidden flex flex-col justify-between cursor-pointer group"
              >
                {/* Animated 16:9 Game Visual Banner */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-900">
                  {!imgFailed ? (
                    <motion.img
                      src={game.image}
                      alt={game.title}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      onError={() => setFailedImages((prev) => ({ ...prev, [game.id]: true }))}
                      animate={{ scale: [1, 1.05, 1] }}
                      transition={{
                        duration: 9 + idx * 1.2,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  ) : (
                    <div
                      className={`w-full h-full bg-gradient-to-br ${game.fallbackGradient} flex items-center justify-center`}
                    >
                      <div className="w-12 h-12 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center text-white">
                        {game.icon}
                      </div>
                    </div>
                  )}

                  {/* Measured Contrast Scrim for Overlaid Title & Kicker */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent" />

                  {/* Game-Specific Animated Floating Prop */}
                  {game.renderAnimatedOverlay()}

                  {/* Bottom-Left Overlaid Title & 1-Line Kicker */}
                  <div className="absolute inset-x-3.5 bottom-3 flex items-end justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[11px] font-bold text-amber-300 truncate">
                        {game.kicker}
                      </div>
                      <h3 className="text-base sm:text-lg font-extrabold text-white tracking-tight truncate leading-snug">
                        {game.title}
                      </h3>
                    </div>
                  </div>
                </div>

                {/* Compact Bottom Action Bar (1-Line Metadata + Play CTA) */}
                <div className="p-3.5 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 truncate">
                    {game.tagline}
                  </span>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigateToGame(game.id);
                    }}
                    className={`px-3.5 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 shrink-0 cursor-pointer shadow-xs transition-colors whitespace-nowrap ${game.btnClass}`}
                  >
                    <Play className="w-3 h-3 fill-current" />
                    <span>{game.cta}</span>
                  </button>
                </div>
              </motion.div>
            );
          })}
        </section>
      </main>
    </div>
  );
};

