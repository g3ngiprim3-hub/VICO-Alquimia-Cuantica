import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, Lock, RotateCcw, Sparkles, Star, Timer } from 'lucide-react';
import type { GamificationState, Language, MemoryCardDef } from '../../types/game';
import { getArcadeText, MEMORY_LEVELS } from '../../data/minigamesData';
import {
  buildMemoryDeck,
  computeMemoryStars,
  computeMemoryXp,
  getMemoryLevelConfig,
} from '../../engine/minigamesEngine';
import { soundEngine } from '../../audio/SoundEngine';

interface MemoryGameViewProps {
  lang: Language;
  gamification: GamificationState;
  onBack: () => void;
  onRecordMemoryWin: (params: {
    level: number;
    moves: number;
    stars: 1 | 2 | 3;
    xpEarned: number;
    matchesFound: number;
    bestCombo: number;
  }) => void;
}

type Phase = 'select' | 'playing' | 'victory' | 'timeout';

export const MemoryGameView: React.FC<MemoryGameViewProps> = ({
  lang,
  gamification,
  onBack,
  onRecordMemoryWin,
}) => {
  const t = getArcadeText(lang);
  const [phase, setPhase] = useState<Phase>('select');
  const [activeLevel, setActiveLevel] = useState<number>(() =>
    Math.min(gamification.memoryHighestLevel, MEMORY_LEVELS.length),
  );
  const [deck, setDeck] = useState<MemoryCardDef[]>([]);
  const [selectedUids, setSelectedUids] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [burstPairIds, setBurstPairIds] = useState<Record<string, number>>({});
  const [softToast, setSoftToast] = useState<{ key: number; accent: string; xp: number } | null>(null);
  const [lastResult, setLastResult] = useState<{ stars: 1 | 2 | 3; xp: number } | null>(null);
  const [lockedBoard, setLockedBoard] = useState(false);

  const levelConfig = useMemo(() => getMemoryLevelConfig(activeLevel), [activeLevel]);
  const mismatchTimerRef = useRef<number | null>(null);

  const clearMismatchTimer = useCallback(() => {
    if (mismatchTimerRef.current !== null) {
      window.clearTimeout(mismatchTimerRef.current);
      mismatchTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearMismatchTimer, [clearMismatchTimer]);

  const startLevel = useCallback(
    (levelNum: number) => {
      clearMismatchTimer();
      const cfg = getMemoryLevelConfig(levelNum);
      setActiveLevel(cfg.level);
      setDeck(buildMemoryDeck(cfg.level, lang));
      setSelectedUids([]);
      setMoves(0);
      setCombo(0);
      setBestCombo(0);
      setTimeLeft(cfg.timeLimitSec);
      setBurstPairIds({});
      setSoftToast(null);
      setLastResult(null);
      setLockedBoard(false);
      setPhase('playing');
      soundEngine.play('click');
    },
    [clearMismatchTimer, lang],
  );

  // Countdown timer when active level has a limit
  useEffect(() => {
    if (phase !== 'playing' || timeLeft === null) return;
    if (timeLeft <= 0) {
      soundEngine.play('alarm');
      setPhase('timeout');
      return;
    }
    const id = window.setTimeout(() => {
      setTimeLeft((prev) => (prev !== null ? Math.max(0, prev - 1) : null));
    }, 1000);
    return () => window.clearTimeout(id);
  }, [phase, timeLeft]);

  const matchedPairs = useMemo(
    () => deck.filter((c) => c.matched).length / 2,
    [deck],
  );

  const handleCardFlip = (uid: string) => {
    if (phase !== 'playing' || lockedBoard) return;
    const card = deck.find((c) => c.uid === uid);
    if (!card || card.flipped || card.matched) return;
    if (selectedUids.includes(uid)) return;

    soundEngine.play('bubble');
    const nextDeck = deck.map((c) => (c.uid === uid ? { ...c, flipped: true } : c));
    const nextSelected = [...selectedUids, uid];
    setDeck(nextDeck);
    setSelectedUids(nextSelected);

    if (nextSelected.length < 2) return;

    const nextMoves = moves + 1;
    setMoves(nextMoves);
    const first = nextDeck.find((c) => c.uid === nextSelected[0]);
    const second = nextDeck.find((c) => c.uid === nextSelected[1]);
    if (!first || !second) return;

    if (first.pairId === second.pairId) {
      const nextCombo = combo + 1;
      const nextBestCombo = Math.max(bestCombo, nextCombo);
      setCombo(nextCombo);
      setBestCombo(nextBestCombo);
      soundEngine.play('powerup');

      const matchedDeck = nextDeck.map((c) =>
        c.pairId === first.pairId ? { ...c, matched: true, flipped: true } : c,
      );
      setDeck(matchedDeck);
      setSelectedUids([]);
      const burstKey = Date.now();
      setBurstPairIds((prev) => ({ ...prev, [first.pairId]: burstKey }));
      setSoftToast({ key: burstKey, accent: first.accentHex, xp: 15 + nextCombo * 10 });

      const allMatched = matchedDeck.every((c) => c.matched);
      if (allMatched) {
        const stars = computeMemoryStars(nextMoves, levelConfig);
        const xpEarned = computeMemoryXp(levelConfig, stars, nextBestCombo * 20);
        setLastResult({ stars, xp: xpEarned });
        window.setTimeout(() => {
          soundEngine.play('victory');
          setPhase('victory');
          onRecordMemoryWin({
            level: levelConfig.level,
            moves: nextMoves,
            stars,
            xpEarned,
            matchesFound: levelConfig.pairs,
            bestCombo: nextBestCombo,
          });
        }, 520);
      }
    } else {
      setCombo(0);
      setLockedBoard(true);
      mismatchTimerRef.current = window.setTimeout(() => {
        setDeck((curr) =>
          curr.map((c) =>
            nextSelected.includes(c.uid) && !c.matched ? { ...c, flipped: false } : c,
          ),
        );
        setSelectedUids([]);
        setLockedBoard(false);
        mismatchTimerRef.current = null;
      }, 720);
    }
  };

  const gridColsClass =
    levelConfig.cols === 2
      ? 'grid-cols-2 max-w-sm mx-auto'
      : levelConfig.cols === 3
        ? 'grid-cols-3 max-w-lg mx-auto'
        : levelConfig.cols === 5
          ? 'grid-cols-4 sm:grid-cols-5 max-w-4xl mx-auto'
          : levelConfig.cols === 6
            ? 'grid-cols-4 sm:grid-cols-6 max-w-5xl mx-auto'
            : 'grid-cols-4 max-w-3xl mx-auto';

  const modeLabel = (mode: typeof levelConfig.matchMode) =>
    mode === 'symbol_symbol'
      ? t.memory.modeSymbol
      : mode === 'symbol_name'
        ? t.memory.modeName
        : t.memory.modeFormula;

  return (
    <section className="space-y-6" aria-label={t.games.memory.title}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={phase === 'select' ? onBack : () => setPhase('select')}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/75 text-slate-700 dark:text-slate-200 hover:border-cyan-400 cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{phase === 'select' ? t.backToHub : t.memory.levelSelectTitle}</span>
        </button>

        <div className="text-right">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            {t.games.memory.title}
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {phase === 'select'
              ? `${Object.keys(gamification.memoryLevelStars).length} / 20 · ${t.memory.levelSelectTitle}`
              : `${t.memory.levelPrefix} ${levelConfig.level} · ${levelConfig.label[lang]} · ${modeLabel(levelConfig.matchMode)}`}
          </p>
        </div>
      </div>

      {phase === 'select' && (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3.5">
          {MEMORY_LEVELS.map((lvl) => {
            const unlocked = lvl.level <= gamification.memoryHighestLevel;
            const stars = gamification.memoryLevelStars[lvl.level] ?? 0;
            return (
              <button
                key={lvl.level}
                type="button"
                data-testid={`memory-level-${lvl.level}`}
                disabled={!unlocked}
                onClick={() => startLevel(lvl.level)}
                style={
                  unlocked
                    ? { boxShadow: `0 0 22px -12px ${lvl.accentHex}` }
                    : undefined
                }
                className={`relative overflow-hidden rounded-2xl border p-4 text-left transition-transform duration-150 cursor-pointer disabled:cursor-not-allowed ${
                  unlocked
                    ? 'border-slate-200 dark:border-slate-700/80 bg-white/85 dark:bg-slate-900/80 hover:-translate-y-0.5 hover:border-cyan-400'
                    : 'border-slate-200/60 dark:border-slate-800/80 bg-slate-100/60 dark:bg-slate-900/40 opacity-60'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span
                    className="font-mono text-xs font-bold"
                    style={{ color: unlocked ? lvl.accentHex : undefined }}
                  >
                    {String(lvl.level).padStart(2, '0')}
                  </span>
                  {unlocked ? (
                    stars > 0 ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5" style={{ color: lvl.accentHex }} />
                    )
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-slate-400" />
                  )}
                </div>
                <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                  {lvl.label[lang]}
                </div>
                <div className="mt-1 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  {lvl.pairs} {t.memory.pairs} · +{lvl.xpReward} XP
                </div>
                <div className="mt-2.5 flex items-center gap-1" aria-label={`${stars} ${t.memory.starsLabel}`}>
                  {[1, 2, 3].map((s) => (
                    <Star
                      key={s}
                      className={`w-3.5 h-3.5 ${
                        s <= stars
                          ? 'text-amber-400 fill-amber-400'
                          : 'text-slate-300 dark:text-slate-700'
                      }`}
                    />
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {phase !== 'select' && (
        <div className="space-y-5">
          {/* Unified Perimeter Stats Strip */}
          <div className="glass-panel rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white/80 dark:bg-slate-900/75 px-4 py-3 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-5 text-xs font-mono">
              <div>
                <span className="text-slate-500 dark:text-slate-400 mr-1.5">{t.memory.pairs}</span>
                <span className="text-base font-bold text-slate-900 dark:text-white tabular-nums">
                  {matchedPairs}/{levelConfig.pairs}
                </span>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400 mr-1.5">{t.memory.moves}</span>
                <span className="text-base font-bold text-slate-900 dark:text-white tabular-nums">
                  {moves}
                </span>
                <span className="text-slate-400 ml-1">/ {levelConfig.targetMoves}</span>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400 mr-1.5">{t.memory.combo}</span>
                <span className="text-base font-bold text-cyan-600 dark:text-cyan-300 tabular-nums">
                  ×{Math.max(1, combo)}
                </span>
              </div>
              {timeLeft !== null && (
                <div className="inline-flex items-center gap-1.5">
                  <Timer
                    className={`w-4 h-4 ${
                      timeLeft <= 15 ? 'text-rose-500' : 'text-amber-500'
                    }`}
                  />
                  <span
                    className={`text-base font-bold tabular-nums ${
                      timeLeft <= 15
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {timeLeft}s
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              {softToast && (
                <div
                  key={softToast.key}
                  style={{ color: softToast.accent }}
                  className="animate-float-up-fade text-xs font-bold whitespace-nowrap"
                >
                  {t.memory.pairMatchedToast} +{softToast.xp} XP
                </div>
              )}
              <button
                type="button"
                onClick={() => startLevel(levelConfig.level)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-300 dark:border-slate-700 hover:border-cyan-400 text-slate-700 dark:text-slate-200 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.replayBtn}</span>
              </button>
            </div>
          </div>

          {/* Playing Card Grid with Dynamic Soft Lights */}
          <div className={`relative grid ${gridColsClass} gap-3 sm:gap-4 p-2`}>
            {deck.map((card, index) => {
              const burstKey = burstPairIds[card.pairId];
              return (
                <div key={card.uid} className="relative perspective-1000 aspect-[3/4] min-h-[108px]">
                  {burstKey !== undefined && (
                    <div
                      key={burstKey}
                      aria-hidden="true"
                      style={{
                        boxShadow: `0 0 38px 10px ${card.accentHex}88`,
                        borderColor: card.accentHex,
                      }}
                      className="pointer-events-none absolute inset-0 rounded-2xl border-2 animate-pair-burst z-20"
                    />
                  )}
                  <button
                    type="button"
                    data-testid={`memory-card-${index}`}
                    data-pair-id={card.pairId}
                    data-matched={card.matched ? 'true' : 'false'}
                    aria-label={
                      card.flipped || card.matched
                        ? `${card.displayText} ${card.subText}`
                        : `${t.games.memory.title} ${index + 1}`
                    }
                    onClick={() => handleCardFlip(card.uid)}
                    className={`relative w-full h-full preserve-3d cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-2xl ${
                      card.flipped || card.matched ? 'rotate-y-180' : ''
                    }`}
                  >
                    {/* Card Back */}
                    <div className="backface-hidden absolute inset-0 rounded-2xl border border-cyan-500/35 bg-gradient-to-br from-slate-800 via-slate-900 to-cyan-950 dark:from-slate-800 dark:via-slate-900 dark:to-slate-950 flex flex-col items-center justify-center p-2 shadow-lg hover:border-cyan-400/80 transition-colors">
                      <div
                        className="w-10 h-10 rounded-full border border-cyan-400/40 flex items-center justify-center"
                        style={{ boxShadow: `0 0 24px -6px ${levelConfig.accentHex}` }}
                      >
                        <Sparkles className="w-4 h-4 text-cyan-300" />
                      </div>
                      <span className="mt-2 font-mono text-[10px] tracking-widest text-cyan-200/70">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                    </div>

                    {/* Card Face */}
                    <div
                      style={
                        card.matched
                          ? {
                              borderColor: card.accentHex,
                              boxShadow: `0 0 28px -4px ${card.accentHex}aa, inset 0 0 20px -10px ${card.accentHex}88`,
                            }
                          : { borderColor: `${card.accentHex}88` }
                      }
                      className="backface-hidden rotate-y-180 absolute inset-0 rounded-2xl border-2 bg-white dark:bg-slate-900 flex flex-col items-center justify-center p-2.5 text-center shadow-xl"
                    >
                      <span
                        style={{ color: card.accentHex }}
                        className={`font-display font-bold leading-tight ${
                          card.displayText.length > 6 ? 'text-xs sm:text-sm' : 'text-xl sm:text-2xl'
                        }`}
                      >
                        {card.displayText}
                      </span>
                      {card.subText && (
                        <span className="mt-1 text-[10px] sm:text-xs font-medium text-slate-600 dark:text-slate-300 line-clamp-2">
                          {card.subText}
                        </span>
                      )}
                      {card.matched && (
                        <CheckCircle2
                          style={{ color: card.accentHex }}
                          className="w-3.5 h-3.5 mt-1.5"
                        />
                      )}
                    </div>
                  </button>
                </div>
              );
            })}
          </div>

          {/* Victory / Timeout Modal */}
          {(phase === 'victory' || phase === 'timeout') && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4">
              <div
                style={
                  phase === 'victory'
                    ? { boxShadow: `0 0 60px -12px ${levelConfig.accentHex}` }
                    : undefined
                }
                className="w-full max-w-md rounded-3xl border border-slate-200 dark:border-cyan-500/45 bg-white dark:bg-slate-900 p-6 text-center space-y-5 shadow-2xl"
              >
                <div className="space-y-1">
                  <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                    {phase === 'victory' ? t.memory.victoryTitle : t.memory.timeoutTitle}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t.memory.levelPrefix} {levelConfig.level} · {levelConfig.label[lang]}
                  </p>
                </div>

                {phase === 'victory' && lastResult && (
                  <>
                    <div className="flex items-center justify-center gap-2">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          className={`w-8 h-8 ${
                            s <= lastResult.stars
                              ? 'text-amber-400 fill-amber-400 drop-shadow-[0_0_12px_rgba(251,191,36,0.7)]'
                              : 'text-slate-300 dark:text-slate-700'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="grid grid-cols-3 gap-2 font-mono text-xs">
                      <div className="rounded-xl bg-slate-100 dark:bg-slate-800/80 p-3">
                        <div className="text-slate-500 dark:text-slate-400">{t.memory.moves}</div>
                        <div className="text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                          {moves}
                        </div>
                      </div>
                      <div className="rounded-xl bg-slate-100 dark:bg-slate-800/80 p-3">
                        <div className="text-slate-500 dark:text-slate-400">{t.memory.combo}</div>
                        <div className="text-lg font-bold text-cyan-600 dark:text-cyan-300 tabular-nums">
                          ×{Math.max(1, bestCombo)}
                        </div>
                      </div>
                      <div className="rounded-xl bg-slate-100 dark:bg-slate-800/80 p-3">
                        <div className="text-slate-500 dark:text-slate-400">XP</div>
                        <div className="text-lg font-bold text-amber-600 dark:text-amber-300 tabular-nums">
                          +{lastResult.xp}
                        </div>
                      </div>
                    </div>
                  </>
                )}

                <div className="flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => startLevel(levelConfig.level)}
                    className="px-4 py-2.5 rounded-xl text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-cyan-400 cursor-pointer"
                  >
                    {t.replayBtn}
                  </button>
                  {phase === 'victory' && levelConfig.level < MEMORY_LEVELS.length && (
                    <button
                      type="button"
                      onClick={() => startLevel(levelConfig.level + 1)}
                      className="px-5 py-2.5 rounded-xl text-xs font-bold bg-cyan-600 hover:bg-cyan-500 text-white shadow-lg cursor-pointer"
                    >
                      {t.nextLevelBtn}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
