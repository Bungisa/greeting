import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Gauge, Maximize2, Minimize2, SlidersHorizontal, Timer } from 'lucide-react';
import type { PaperRecord } from '../data/curriculumData';
import { MathText } from '../utils/mathRenderer';
import {
  ArenaQuestion,
  DEFAULT_ARENA_CHALLENGES,
  formatArenaOrbLabel,
  loadActiveArenaRoster,
  MathArenaQuestionCustomizer,
  saveActiveArenaRoster,
} from './games/MathArenaQuestionCustomizer';

type GameState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'VICTORY' | 'GAME_OVER';

export interface StemArenaGameProps {
  onExitGame: () => void;
  initialClass?: string;
  initialSubject?: string;
  initialTopic?: string;
  allPapers?: PaperRecord[];
}

interface Orb {
  id: number;
  x: number;
  y: number;
  baseVx: number;
  baseVy: number;
  radius: number;
  label: string;
  isCorrect: boolean;
  color: string;
  trail: Array<{ x: number; y: number }>;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

const ORB_PALETTE = ['#10b981', '#38bdf8', '#f59e0b', '#a855f7'];

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function formatTimerClock(seconds: number): string {
  const whole = Math.max(0, Math.floor(seconds));
  const m = Math.floor(whole / 60);
  const s = whole % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function wrapOrbText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 3
): string[] {
  const clean = text.trim();
  if (!clean) return ['?'];
  if (ctx.measureText(clean).width <= maxWidth) return [clean];

  const words = clean.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  const pushWord = (word: string) => {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
      return;
    }
    if (current) {
      lines.push(current);
      current = '';
    }
    if (ctx.measureText(word).width <= maxWidth) {
      current = word;
    } else {
      // Break long single token
      let chunk = '';
      for (const ch of word) {
        if (ctx.measureText(chunk + ch).width <= maxWidth) {
          chunk += ch;
        } else {
          if (chunk) lines.push(chunk);
          chunk = ch;
        }
      }
      current = chunk;
    }
  };

  for (const w of words) {
    pushWord(w);
  }
  if (current) lines.push(current);

  if (lines.length <= maxLines) return lines;
  const trimmed = lines.slice(0, maxLines);
  let last = trimmed[maxLines - 1];
  while (last.length > 1 && ctx.measureText(`${last}…`).width > maxWidth) {
    last = last.slice(0, -1);
  }
  trimmed[maxLines - 1] = `${last}…`;
  return trimmed;
}

export const StemArenaGame: React.FC<StemArenaGameProps> = ({
  onExitGame,
  initialClass = 'Form 4',
  initialSubject = 'Basic Mathematics',
  initialTopic = 'ALL',
  allPapers,
}) => {
  const initialRoster = useRef(loadActiveArenaRoster());

  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [score, setScore] = useState<number>(0);
  const [wave, setWave] = useState<number>(1);
  const [lives, setLives] = useState<number>(3);
  const [challengeIdx, setChallengeIdx] = useState<number>(0);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(1);

  // Customizable question roster state (mirrors Elimika Classroom Battle workflow)
  const [questions, setQuestions] = useState<ArenaQuestion[]>(() => initialRoster.current.questions);
  const [setTitle, setSetTitle] = useState<string>(() => initialRoster.current.setTitle);
  const [shuffleOrder, setShuffleOrder] = useState<boolean>(() => initialRoster.current.shuffleOrder);
  const [runQuestions, setRunQuestions] = useState<ArenaQuestion[]>(() => initialRoster.current.questions);
  const [customizerOpen, setCustomizerOpen] = useState<boolean>(false);

  const arenaContainerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const keysRef = useRef<Record<string, boolean>>({});
  const runQuestionsRef = useRef<ArenaQuestion[]>(initialRoster.current.questions);

  useEffect(() => {
    saveActiveArenaRoster({ questions, setTitle, shuffleOrder });
  }, [questions, setTitle, shuffleOrder]);

  useEffect(() => {
    runQuestionsRef.current = runQuestions.length > 0 ? runQuestions : DEFAULT_ARENA_CHALLENGES;
  }, [runQuestions]);

  const toggleFullscreen = useCallback(() => {
    setIsFullscreen((prev) => {
      const next = !prev;
      if (typeof document !== 'undefined') {
        const targetEl = arenaContainerRef.current || document.documentElement;
        if (next && !document.fullscreenElement) {
          targetEl.requestFullscreen?.().catch(() => {});
        } else if (!next && document.fullscreenElement) {
          document.exitFullscreen?.().catch(() => {});
        }
      }
      window.setTimeout(() => {
        window.dispatchEvent(new Event('resize'));
      }, 60);
      return next;
    });
  }, []);

  const stateRef = useRef<{
    playerX: number;
    playerY: number;
    orbs: Orb[];
    particles: Particle[];
    shake: number;
    score: number;
    wave: number;
    lives: number;
    challengeIdx: number;
    elapsedSeconds: number;
    waveElapsedSeconds: number;
    speedMultiplier: number;
  }>({
    playerX: 400,
    playerY: 300,
    orbs: [],
    particles: [],
    shake: 0,
    score: 0,
    wave: 1,
    lives: 3,
    challengeIdx: 0,
    elapsedSeconds: 0,
    waveElapsedSeconds: 0,
    speedMultiplier: 1,
  });

  const playTone = (freq: number, duration = 0.12, type: OscillatorType = 'sine') => {
    try {
      if (!audioCtxRef.current) {
        const AudioCtor =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        audioCtxRef.current = new AudioCtor();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch {
      // ignore audio error
    }
  };

  const spawnOrbsForChallenge = (cIdx: number, w: number, h: number, activePool?: ArenaQuestion[]) => {
    const pool = activePool && activePool.length > 0 ? activePool : runQuestionsRef.current;
    const ch = pool[cIdx % pool.length] || DEFAULT_ARENA_CHALLENGES[0];
    const isCompact = w < 640;

    const rawChoices = [
      { label: formatArenaOrbLabel(ch.correctAnswer), isCorrect: true },
      ...ch.distractors.slice(0, 3).map((d) => ({
        label: formatArenaOrbLabel(d),
        isCorrect: false,
      })),
    ];
    const shuffledChoices = shuffleArray(rawChoices);
    const shuffledColors = shuffleArray(ORB_PALETTE);

    const maxLabelLen = Math.max(...shuffledChoices.map((c) => c.label.length), 1);
    const orbRadius = isCompact
      ? maxLabelLen <= 4
        ? 22
        : maxLabelLen <= 10
        ? 28
        : 33
      : maxLabelLen <= 4
      ? 28
      : maxLabelLen <= 10
      ? 35
      : 42;

    const topSafeY = isCompact ? 132 : 112;
    const playableH = Math.max(180, h - topSafeY - orbRadius * 2);
    const centerX = w * 0.5;
    const centerY = topSafeY + playableH * 0.5;
    const distX = Math.min(w * 0.32, Math.max(80, w * 0.5 - orbRadius - 24));
    const distY = Math.min(playableH * 0.34, Math.max(70, playableH * 0.5 - orbRadius - 16));
    const baseSpeed = isCompact ? 1.55 : 1.95;

    const playerX = stateRef.current.playerX;
    const playerY = stateRef.current.playerY;

    stateRef.current.orbs = shuffledChoices.map((choice, idx) => {
      const spawnAngle = (idx / shuffledChoices.length) * Math.PI * 2 + Math.random() * 0.65;
      let ox = centerX + Math.cos(spawnAngle) * distX;
      let oy = centerY + Math.sin(spawnAngle) * distY;

      // Ensure orb does not spawn directly on top of the player
      if (Math.hypot(ox - playerX, oy - playerY) < orbRadius + 75) {
        ox = playerX < w * 0.5 ? Math.min(w - orbRadius - 20, playerX + 140) : Math.max(orbRadius + 20, playerX - 140);
        oy = playerY < centerY ? Math.min(h - orbRadius - 20, playerY + 120) : Math.max(topSafeY + orbRadius + 16, playerY - 120);
      }

      ox = Math.max(orbRadius + 12, Math.min(w - orbRadius - 12, ox));
      oy = Math.max(topSafeY + orbRadius + 8, Math.min(h - orbRadius - 12, oy));

      const moveAngle = Math.random() * Math.PI * 2;
      const speedJitter = baseSpeed * (0.9 + Math.random() * 0.25);

      return {
        id: idx + Date.now() + Math.floor(Math.random() * 1000),
        x: ox,
        y: oy,
        baseVx: Math.cos(moveAngle) * speedJitter,
        baseVy: Math.sin(moveAngle) * speedJitter,
        radius: orbRadius,
        label: choice.label,
        isCorrect: choice.isCorrect,
        color: shuffledColors[idx % shuffledColors.length],
        trail: [],
      };
    });
  };

  const startNewGame = (overrideQuestions?: ArenaQuestion[], overrideShuffle?: boolean) => {
    const sourceList =
      overrideQuestions && overrideQuestions.length > 0
        ? overrideQuestions
        : questions.length > 0
        ? questions
        : DEFAULT_ARENA_CHALLENGES;
    const useShuffle = typeof overrideShuffle === 'boolean' ? overrideShuffle : shuffleOrder;
    const preparedRun = useShuffle ? shuffleArray(sourceList) : [...sourceList];

    runQuestionsRef.current = preparedRun;
    setRunQuestions(preparedRun);

    const canvas = canvasRef.current;
    const w = canvas ? canvas.width : window.innerWidth;
    const h = canvas ? canvas.height : window.innerHeight;

    stateRef.current = {
      playerX: w * 0.5,
      playerY: h * 0.55,
      orbs: [],
      particles: [],
      shake: 0,
      score: 0,
      wave: 1,
      lives: 3,
      challengeIdx: 0,
      elapsedSeconds: 0,
      waveElapsedSeconds: 0,
      speedMultiplier: 1,
    };
    setScore(0);
    setWave(1);
    setLives(3);
    setChallengeIdx(0);
    setElapsedSeconds(0);
    setSpeedMultiplier(1);
    spawnOrbsForChallenge(0, w, h, preparedRun);
    playTone(523.25, 0.15, 'triangle');
    setGameState('PLAYING');
  };

  const handleOpenCustomizer = () => {
    if (gameState === 'PLAYING') {
      setGameState('PAUSED');
    }
    setCustomizerOpen(true);
  };

  const handleApplyCustomQuestionsAndPlay = (
    nextQuestions: ArenaQuestion[],
    nextTitle: string,
    nextShuffle: boolean
  ) => {
    setQuestions(nextQuestions);
    setSetTitle(nextTitle);
    setShuffleOrder(nextShuffle);
    setCustomizerOpen(false);
    startNewGame(nextQuestions, nextShuffle);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (customizerOpen) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')
      ) {
        return;
      }
      keysRef.current[e.key.toLowerCase()] = true;
      if (e.key === 'Escape') {
        setGameState((prev) =>
          prev === 'PLAYING' ? 'PAUSED' : prev === 'PAUSED' ? 'PLAYING' : prev
        );
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [customizerOpen]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const parent = arenaContainerRef.current;
      canvas.width = parent ? parent.clientWidth : window.innerWidth;
      canvas.height = parent ? parent.clientHeight : window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;
    let lastTs = performance.now();
    let hudSyncAccum = 0;

    const loop = (now: number) => {
      const deltaMs = Math.min(50, Math.max(0, now - lastTs));
      lastTs = now;
      const deltaSec = deltaMs / 1000;
      const dt = deltaMs / 16.667; // 1.0 at 60fps

      const w = canvas.width;
      const h = canvas.height;
      const isCompactScreen = w < 640;
      const topSafeY = isCompactScreen ? 132 : 110;
      const playerRadius = isCompactScreen ? 13 : 18;
      const st = stateRef.current;

      ctx.save();
      if (st.shake > 0) {
        ctx.translate((Math.random() - 0.5) * st.shake, (Math.random() - 0.5) * st.shake);
        st.shake *= Math.pow(0.88, dt);
        if (st.shake < 0.5) st.shake = 0;
      }

      // Deep space arena backdrop
      ctx.fillStyle = '#090d16';
      ctx.fillRect(0, 0, w, h);

      // Subtle coordinate grid
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 64) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += 64) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      if (gameState === 'PLAYING' && !customizerOpen) {
        // Time-based speed progression: balls get continuously faster as time goes on
        st.elapsedSeconds += deltaSec;
        st.waveElapsedSeconds += deltaSec;
        const maxSpeedMult = isCompactScreen ? 3.5 : 4.4;
        const speedMult = Math.min(
          maxSpeedMult,
          1 +
            st.elapsedSeconds * 0.022 +
            (st.wave - 1) * 0.06 +
            st.waveElapsedSeconds * 0.012
        );
        st.speedMultiplier = speedMult;

        hudSyncAccum += deltaSec;
        if (hudSyncAccum >= 0.2) {
          hudSyncAccum = 0;
          setElapsedSeconds(st.elapsedSeconds);
          setSpeedMultiplier(Number(speedMult.toFixed(2)));
        }

        // Player movement scales slightly with orb speed so keyboard stays responsive
        const playerSpeed = (isCompactScreen ? 5.0 : 5.5) * (1 + (speedMult - 1) * 0.32) * dt;
        if (keysRef.current['arrowleft'] || keysRef.current['a']) st.playerX -= playerSpeed;
        if (keysRef.current['arrowright'] || keysRef.current['d']) st.playerX += playerSpeed;
        if (keysRef.current['arrowup'] || keysRef.current['w']) st.playerY -= playerSpeed;
        if (keysRef.current['arrowdown'] || keysRef.current['s']) st.playerY += playerSpeed;

        st.playerX = Math.max(playerRadius + 10, Math.min(w - playerRadius - 10, st.playerX));
        st.playerY = Math.max(topSafeY + playerRadius, Math.min(h - playerRadius - 10, st.playerY));

        // Update orbs with accelerating speed
        for (const orb of st.orbs) {
          if (speedMult >= 1.2) {
            orb.trail.push({ x: orb.x, y: orb.y });
            const maxTrail = speedMult >= 2.4 ? 9 : 6;
            if (orb.trail.length > maxTrail) orb.trail.shift();
          } else if (orb.trail.length > 0) {
            orb.trail.length = 0;
          }

          orb.x += orb.baseVx * speedMult * dt;
          orb.y += orb.baseVy * speedMult * dt;

          if (orb.x < orb.radius) {
            orb.x = orb.radius;
            orb.baseVx = Math.abs(orb.baseVx);
          } else if (orb.x > w - orb.radius) {
            orb.x = w - orb.radius;
            orb.baseVx = -Math.abs(orb.baseVx);
          }

          if (orb.y < topSafeY + orb.radius) {
            orb.y = topSafeY + orb.radius;
            orb.baseVy = Math.abs(orb.baseVy);
          } else if (orb.y > h - orb.radius) {
            orb.y = h - orb.radius;
            orb.baseVy = -Math.abs(orb.baseVy);
          }
        }

        // Gentle orb-to-orb separation so answers stay clearly readable
        for (let i = 0; i < st.orbs.length; i++) {
          for (let j = i + 1; j < st.orbs.length; j++) {
            const a = st.orbs[i];
            const b = st.orbs[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const d = Math.hypot(dx, dy);
            const minDist = a.radius + b.radius + 4;
            if (d > 0.01 && d < minDist) {
              const nx = dx / d;
              const ny = dy / d;
              const overlap = (minDist - d) * 0.5;
              a.x -= nx * overlap;
              a.y -= ny * overlap;
              b.x += nx * overlap;
              b.y += ny * overlap;
              // Elastic velocity swap along normal
              const rvx = b.baseVx - a.baseVx;
              const rvy = b.baseVy - a.baseVy;
              const velAlongNormal = rvx * nx + rvy * ny;
              if (velAlongNormal < 0) {
                a.baseVx += velAlongNormal * nx;
                a.baseVy += velAlongNormal * ny;
                b.baseVx -= velAlongNormal * nx;
                b.baseVy -= velAlongNormal * ny;
              }
            }
          }
        }

        // Collision check with player
        const totalWaves = Math.max(1, runQuestionsRef.current.length);
        for (const orb of st.orbs) {
          const dx = orb.x - st.playerX;
          const dy = orb.y - st.playerY;
          const dist = Math.hypot(dx, dy);
          if (dist < orb.radius + playerRadius + 2) {
            if (orb.isCorrect) {
              playTone(659.25, 0.16, 'triangle');
              for (let i = 0; i < 20; i++) {
                st.particles.push({
                  x: orb.x,
                  y: orb.y,
                  vx: (Math.random() - 0.5) * 7.5,
                  vy: (Math.random() - 0.5) * 7.5,
                  life: 1,
                  maxLife: 28,
                  color: '#10b981',
                  size: 4,
                });
              }
              const speedBonus = Math.round((speedMult - 1) * 50);
              st.score += 100 + speedBonus;
              setScore(st.score);
              if (st.wave >= totalWaves) {
                setElapsedSeconds(st.elapsedSeconds);
                setSpeedMultiplier(Number(speedMult.toFixed(2)));
                setGameState('VICTORY');
              } else {
                st.wave += 1;
                st.challengeIdx = (st.challengeIdx + 1) % totalWaves;
                st.waveElapsedSeconds = 0;
                setWave(st.wave);
                setChallengeIdx(st.challengeIdx);
                spawnOrbsForChallenge(st.challengeIdx, w, h);
              }
              break;
            } else {
              playTone(160, 0.22, 'sawtooth');
              st.shake = 14;
              st.lives -= 1;
              setLives(st.lives);
              orb.x = Math.max(orb.radius + 20, Math.min(w - orb.radius - 20, Math.random() * (w - 140) + 70));
              orb.y = Math.max(
                topSafeY + orb.radius + 16,
                Math.min(h - orb.radius - 20, Math.random() * Math.max(100, h - topSafeY - 80) + topSafeY + 20)
              );
              orb.trail.length = 0;
              if (st.lives <= 0) {
                setElapsedSeconds(st.elapsedSeconds);
                setSpeedMultiplier(Number(speedMult.toFixed(2)));
                setGameState('GAME_OVER');
                break;
              }
            }
          }
        }
      }

      // Draw orb speed trails + glowing orbs + wrapped answer text
      for (const orb of st.orbs) {
        if (orb.trail.length > 1) {
          for (let t = 0; t < orb.trail.length; t++) {
            const pt = orb.trail[t];
            const ratio = (t + 1) / (orb.trail.length + 1);
            ctx.save();
            ctx.globalAlpha = ratio * 0.28;
            ctx.fillStyle = orb.color;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, orb.radius * (0.45 + ratio * 0.45), 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }

        // Soft glow ring
        ctx.save();
        ctx.shadowColor = orb.color;
        ctx.shadowBlur = st.speedMultiplier >= 2.0 ? 18 : 10;
        ctx.fillStyle = orb.color;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Crisp inner highlight rim
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.radius - 1, 0, Math.PI * 2);
        ctx.stroke();

        // Dynamic typography for numeric or text orb answers
        const len = orb.label.length;
        const fontSize = isCompactScreen
          ? len <= 4
            ? 14
            : len <= 9
            ? 11
            : 9.5
          : len <= 4
          ? 18
          : len <= 9
          ? 14
          : len <= 16
          ? 11.5
          : 10;
        ctx.fillStyle = '#090d16';
        ctx.font = `800 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const lines = wrapOrbText(ctx, orb.label, orb.radius * 1.72, 3);
        const lineHeight = fontSize * 1.15;
        const startY = orb.y - ((lines.length - 1) * lineHeight) / 2;
        lines.forEach((line, lineIdx) => {
          ctx.fillText(line, orb.x, startY + lineIdx * lineHeight);
        });
      }

      // Draw player ship
      ctx.save();
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 14;
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(st.playerX, st.playerY, playerRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = isCompactScreen ? 2.5 : 3;
      ctx.stroke();
      ctx.restore();

      // Update & draw particles
      for (let i = st.particles.length - 1; i >= 0; i--) {
        const p = st.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life += dt;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, p.size, p.size);
        if (p.life >= p.maxLife) st.particles.splice(i, 1);
      }

      ctx.restore();
      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [gameState, customizerOpen]);

  const activePool = runQuestions.length > 0 ? runQuestions : DEFAULT_ARENA_CHALLENGES;
  const activeChallenge = activePool[challengeIdx % activePool.length] || DEFAULT_ARENA_CHALLENGES[0];
  const totalWaves = activePool.length;

  const speedBadgeColor =
    speedMultiplier >= 3.0
      ? 'text-rose-400'
      : speedMultiplier >= 2.2
      ? 'text-orange-400'
      : speedMultiplier >= 1.5
      ? 'text-amber-300'
      : 'text-sky-300';

  return (
    <div
      ref={arenaContainerRef}
      className={`fixed inset-x-0 top-0 ${
        isFullscreen
          ? 'bottom-0 z-[100] w-full h-[100dvh]'
          : 'bottom-14 lg:bottom-0 z-50 w-full h-[calc(100dvh-3.5rem)] lg:h-[100dvh]'
      } overflow-hidden bg-[#090d16] select-none touch-manipulation`}
    >
      <canvas
        ref={canvasRef}
        onPointerDown={(e) => {
          if (gameState !== 'PLAYING' || customizerOpen) return;
          const rect = e.currentTarget.getBoundingClientRect();
          stateRef.current.playerX = e.clientX - rect.left;
          stateRef.current.playerY = e.clientY - rect.top;
        }}
        onPointerMove={(e) => {
          if (gameState !== 'PLAYING' || customizerOpen || e.buttons === 0) return;
          const rect = e.currentTarget.getBoundingClientRect();
          stateRef.current.playerX = e.clientX - rect.left;
          stateRef.current.playerY = e.clientY - rect.top;
        }}
        className="w-full h-full block cursor-crosshair"
      />

      {/* Lightweight Translucent HUD */}
      <div className="fixed top-2.5 sm:top-4 left-2.5 sm:left-4 right-2.5 sm:right-4 flex flex-wrap items-center justify-between gap-1.5 sm:gap-2 pointer-events-none">
        <div className="bg-slate-900/85 backdrop-blur-md border border-slate-700/80 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-white font-mono text-[11px] sm:text-xs pointer-events-auto flex flex-wrap items-center gap-2 sm:gap-3 tabular-nums">
          <span>SCORE: {score}</span>
          <span>
            WAVE: {wave}/{totalWaves}
          </span>
          <span className="inline-flex items-center gap-1 text-slate-300">
            <Timer className="w-3 h-3 text-sky-400" />
            {formatTimerClock(elapsedSeconds)}
          </span>
          <span className={`inline-flex items-center gap-1 font-extrabold ${speedBadgeColor}`}>
            <Gauge className="w-3.5 h-3.5" />
            {speedMultiplier.toFixed(1)}x
          </span>
          <span>{'❤️'.repeat(Math.max(0, lives))}</span>
        </div>

        {gameState === 'PLAYING' && (
          <div className="order-3 sm:order-none w-full sm:w-auto max-w-xl text-center bg-violet-950/90 backdrop-blur-md border border-violet-500/50 px-3 sm:px-5 py-1.5 sm:py-2 rounded-xl text-white text-xs sm:text-sm font-bold shadow-lg">
            <span className="font-mono text-violet-300 mr-1.5">SOLVE:</span>
            <MathText text={activeChallenge.prompt} />
          </div>
        )}

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 pointer-events-auto">
          <button
            type="button"
            onClick={handleOpenCustomizer}
            className="px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-[11px] sm:text-xs font-black flex items-center gap-1 cursor-pointer"
            title="Customize Questions (Bank, Custom, AI, Classroom Battle)"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Customize Qns</span>
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            className="px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-[11px] sm:text-xs font-black flex items-center gap-1 cursor-pointer"
            title="Expand Canvas to Full Mobile Screen"
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Exit Fullscreen</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Fullscreen</span>
              </>
            )}
          </button>

          {gameState === 'PLAYING' && (
            <button
              type="button"
              onClick={() => setGameState('PAUSED')}
              className="px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-white border border-slate-700 text-[11px] sm:text-xs font-bold cursor-pointer"
            >
              Pause
            </button>
          )}
          <button
            type="button"
            onClick={onExitGame}
            className="px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-[11px] sm:text-xs font-bold cursor-pointer"
          >
            Exit
          </button>
        </div>
      </div>

      {/* Title Screen / Pause / Victory / Game Over Overlay */}
      {gameState !== 'PLAYING' && !customizerOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4">
          <div className="max-w-md w-full bg-slate-900 border border-slate-700 rounded-2xl p-6 text-center text-white space-y-4 shadow-2xl">
            <div className="text-xs font-mono text-sky-400 uppercase tracking-widest">
              NECTA STEM QUANTUM ARENA
            </div>
            <h2 className="text-2xl font-black">
              {gameState === 'TITLE_MENU' && 'Math Challenge Arena'}
              {gameState === 'PAUSED' && 'Game Paused'}
              {gameState === 'VICTORY' && '🏆 Arena Mastered!'}
              {gameState === 'GAME_OVER' && 'Mission Complete'}
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Use <strong>WASD / Arrow Keys</strong> or <strong>Tap/Drag</strong> to pilot your ship into the orb matching the correct answer. Orbs <strong>accelerate continuously</strong> as time passes!
            </p>

            {/* Active Question Set Summary */}
            <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-left flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[10px] font-mono uppercase text-slate-400">Active Question Set</div>
                <div className="text-xs font-extrabold text-white truncate">{setTitle}</div>
                <div className="text-[11px] text-sky-300 font-mono">
                  {questions.length} questions · {shuffleOrder ? 'Shuffled' : 'Ordered'}
                </div>
              </div>
              <button
                type="button"
                onClick={handleOpenCustomizer}
                className="px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Customize</span>
              </button>
            </div>

            {gameState !== 'TITLE_MENU' && (
              <div className="p-3 rounded-xl bg-slate-800 font-mono text-xs sm:text-sm tabular-nums flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
                <span>
                  Score: <strong>{score}</strong>
                </span>
                <span>·</span>
                <span>
                  Wave: <strong>{wave}/{totalWaves}</strong>
                </span>
                <span>·</span>
                <span>
                  Time: <strong>{formatTimerClock(elapsedSeconds)}</strong>
                </span>
                <span>·</span>
                <span className={speedBadgeColor}>
                  Peak Speed: <strong>{speedMultiplier.toFixed(1)}x</strong>
                </span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              {gameState === 'PAUSED' ? (
                <button
                  type="button"
                  onClick={() => setGameState('PLAYING')}
                  className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs sm:text-sm cursor-pointer"
                >
                  Resume Game
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => startNewGame()}
                className="px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-black text-xs sm:text-sm cursor-pointer"
              >
                {gameState === 'TITLE_MENU' ? 'Start Mission' : 'Play Again'}
              </button>
              <button
                type="button"
                onClick={onExitGame}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs sm:text-sm cursor-pointer"
              >
                Return to App
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full Question Customizer Modal (Bank, Custom Authoring, AI Generator, Saved & Classroom Battle Import) */}
      <MathArenaQuestionCustomizer
        isOpen={customizerOpen}
        onClose={() => setCustomizerOpen(false)}
        onApplyAndPlay={handleApplyCustomQuestionsAndPlay}
        questions={questions}
        setQuestions={setQuestions}
        setTitle={setTitle}
        setSetTitle={setSetTitle}
        shuffleOrder={shuffleOrder}
        setShuffleOrder={setShuffleOrder}
        initialClass={initialClass}
        initialSubject={initialSubject}
        initialTopic={initialTopic}
        allPapers={allPapers}
      />
    </div>
  );
};
