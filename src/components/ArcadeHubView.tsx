import React, { useState } from 'react';
import { Brain, Crown, Layers, Play, Target, Trophy, Zap } from 'lucide-react';
import type {
  GamificationState,
  Language,
  MiniGameId,
  PyramidCategoryId,
} from '../types/game';
import { getArcadeText, MEMORY_LEVELS, REWARDS_CATALOG } from '../data/minigamesData';
import { computePlayerRank } from '../engine/minigamesEngine';
import { soundEngine } from '../audio/SoundEngine';
import { MemoryGameView } from './minigames/MemoryGameView';
import { PyramidGameView } from './minigames/PyramidGameView';
import { SequenceGameView } from './minigames/SequenceGameView';
import { IsotopeGameView } from './minigames/IsotopeGameView';

interface ArcadeHubViewProps {
  lang: Language;
  gamification: GamificationState;
  onGoTrophies: () => void;
  onRecordMemoryWin: (params: {
    level: number;
    moves: number;
    stars: 1 | 2 | 3;
    xpEarned: number;
    matchesFound: number;
    bestCombo: number;
  }) => void;
  onRecordPyramidResult: (params: {
    category: PyramidCategoryId | 'mixed';
    highestTierReached: number;
    won: boolean;
    xpEarned: number;
    correctCount: number;
  }) => void;
  onRecordSequenceResult: (params: {
    roundReached: number;
    score: number;
    xpEarned: number;
  }) => void;
  onRecordIsotopeResult: (params: {
    score: number;
    bestCombo: number;
    xpEarned: number;
  }) => void;
}

export const ArcadeHubView: React.FC<ArcadeHubViewProps> = ({
  lang,
  gamification,
  onGoTrophies,
  onRecordMemoryWin,
  onRecordPyramidResult,
  onRecordSequenceResult,
  onRecordIsotopeResult,
}) => {
  const t = getArcadeText(lang);
  const rank = computePlayerRank(gamification.xp, lang);
  const [activeGame, setActiveGame] = useState<MiniGameId | null>(null);

  const equippedAura = REWARDS_CATALOG.find((r) => r.id === gamification.equippedAura);
  const auraColor = equippedAura?.accentHex ?? rank.badgeHex;

  if (activeGame === 'memory') {
    return (
      <MemoryGameView
        lang={lang}
        gamification={gamification}
        onBack={() => setActiveGame(null)}
        onRecordMemoryWin={onRecordMemoryWin}
      />
    );
  }
  if (activeGame === 'pyramid') {
    return (
      <PyramidGameView
        lang={lang}
        gamification={gamification}
        onBack={() => setActiveGame(null)}
        onRecordPyramidResult={onRecordPyramidResult}
      />
    );
  }
  if (activeGame === 'sequence') {
    return (
      <SequenceGameView
        lang={lang}
        gamification={gamification}
        onBack={() => setActiveGame(null)}
        onRecordSequenceResult={onRecordSequenceResult}
      />
    );
  }
  if (activeGame === 'isotope') {
    return (
      <IsotopeGameView
        lang={lang}
        gamification={gamification}
        onBack={() => setActiveGame(null)}
        onRecordIsotopeResult={onRecordIsotopeResult}
      />
    );
  }

  const cards: Array<{
    id: MiniGameId;
    title: string;
    subtitle: string;
    progress: string;
    accentHex: string;
    icon: React.ReactNode;
  }> = [
    {
      id: 'memory',
      title: t.games.memory.title,
      subtitle: t.games.memory.subtitle,
      progress: `${Object.keys(gamification.memoryLevelStars).length}/${MEMORY_LEVELS.length}`,
      accentHex: '#22d3ee',
      icon: <Brain className="w-7 h-7" />,
    },
    {
      id: 'pyramid',
      title: t.games.pyramid.title,
      subtitle: t.games.pyramid.subtitle,
      progress: `${gamification.pyramidHighestTier}/10`,
      accentHex: '#f59e0b',
      icon: <Layers className="w-7 h-7" />,
    },
    {
      id: 'sequence',
      title: t.games.sequence.title,
      subtitle: t.games.sequence.subtitle,
      progress: `${t.sequence.bestRound}: ${gamification.sequenceBestRound}`,
      accentHex: '#a855f7',
      icon: <Zap className="w-7 h-7" />,
    },
    {
      id: 'isotope',
      title: t.games.isotope.title,
      subtitle: t.games.isotope.subtitle,
      progress: `${gamification.isotopeBestScore} pts`,
      accentHex: '#10b981',
      icon: <Target className="w-7 h-7" />,
    },
  ];

  return (
    <section className="space-y-6" aria-label={t.hubTitle}>
      {/* Luminous Rank & XP Banner */}
      <div
        style={{
          boxShadow: `0 0 42px -18px ${auraColor}`,
        }}
        className="relative overflow-hidden glass-panel rounded-3xl border border-slate-200 dark:border-cyan-500/35 bg-white/85 dark:bg-slate-900/80 p-6 flex flex-col md:flex-row md:items-center justify-between gap-6"
      >
        <div
          aria-hidden="true"
          style={{
            background: `radial-gradient(circle at 12% 30%, ${auraColor}28, transparent 58%)`,
          }}
          className="pointer-events-none absolute inset-0 animate-soft-aura"
        />

        <div className="relative flex items-center gap-4">
          <div
            style={{ borderColor: auraColor, color: auraColor }}
            className="w-14 h-14 rounded-2xl border-2 bg-slate-900/90 flex items-center justify-center shadow-lg shrink-0"
          >
            <Crown className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white text-balance">
              {t.hubTitle}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              {rank.title} · {t.trophies.statsCards.level} {rank.level} · {gamification.xp} XP
            </p>
          </div>
        </div>

        <div className="relative flex flex-col sm:flex-row items-stretch sm:items-center gap-4 md:min-w-[300px]">
          <div className="flex-1 space-y-1.5">
            <div className="flex justify-between text-[11px] font-mono text-slate-600 dark:text-slate-300">
              <span>{t.rankLabel} {rank.level}</span>
              <span className="tabular-nums">{rank.xpIntoLevel}/{rank.xpForNextLevel} XP</span>
            </div>
            <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                style={{ width: `${rank.progressPct}%`, backgroundColor: auraColor }}
                className="h-full rounded-full transition-all duration-500"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.play('click');
              onGoTrophies();
            }}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer whitespace-nowrap shadow-md"
          >
            <Trophy className="w-4 h-4" />
            <span>{t.dockTrophies}</span>
          </button>
        </div>
      </div>

      {/* 4 Interactive Mini-Games Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {cards.map((game) => (
          <article
            key={game.id}
            style={{ boxShadow: `0 0 32px -18px ${game.accentHex}` }}
            className="group relative overflow-hidden glass-panel rounded-3xl border border-slate-200 dark:border-slate-700/80 bg-white/85 dark:bg-slate-900/80 p-6 flex flex-col justify-between gap-5 transition-transform duration-150 hover:-translate-y-0.5 hover:border-cyan-400/70"
          >
            <div
              aria-hidden="true"
              style={{
                background: `radial-gradient(circle at 90% 10%, ${game.accentHex}22, transparent 55%)`,
              }}
              className="pointer-events-none absolute inset-0"
            />
            <div className="relative space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div
                  style={{ color: game.accentHex, borderColor: `${game.accentHex}55` }}
                  className="w-12 h-12 rounded-2xl border bg-slate-900/90 flex items-center justify-center"
                >
                  {game.icon}
                </div>
                <span className="font-mono text-xs font-bold text-slate-600 dark:text-slate-300 tabular-nums">
                  {game.progress}
                </span>
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {game.title}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {game.subtitle}
              </p>
            </div>

            <div className="relative flex justify-end">
              <button
                type="button"
                data-testid={`launch-game-${game.id}`}
                onClick={() => {
                  soundEngine.play('click');
                  setActiveGame(game.id);
                }}
                style={{ backgroundColor: game.accentHex }}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold text-slate-950 shadow-md cursor-pointer transition-transform active:scale-95 whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{t.playBtn}</span>
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};
