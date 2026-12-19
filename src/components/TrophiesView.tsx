import React, { useMemo, useState } from 'react';
import {
  Award,
  Brain,
  CheckCircle2,
  Crown,
  Gem,
  Layers,
  Lock,
  Shield,
  Sparkles,
  Star,
  Target,
  Trophy,
  Zap,
} from 'lucide-react';
import type {
  GamificationState,
  Language,
  RewardId,
  SaveState,
  TrophyDef,
  TrophyRarity,
} from '../types/game';
import { ACHIEVEMENTS_CATALOG } from '../data/achievements';
import {
  getArcadeText,
  MEMORY_LEVELS,
  REWARDS_CATALOG,
  TROPHIES_CATALOG,
} from '../data/minigamesData';
import {
  canClaimReward,
  computePlayerRank,
  getTrophyProgress,
} from '../engine/minigamesEngine';
import { soundEngine } from '../audio/SoundEngine';

interface TrophiesViewProps {
  lang: Language;
  saveState: SaveState;
  gamification: GamificationState;
  onClaimReward: (rewardId: RewardId) => void;
  onEquipReward: (rewardId: RewardId) => void;
}

const RARITY_STYLES: Record<TrophyRarity, { border: string; text: string; glow: string }> = {
  bronze: {
    border: 'border-amber-700/45 dark:border-amber-600/45',
    text: 'text-amber-700 dark:text-amber-400',
    glow: '#d97706',
  },
  silver: {
    border: 'border-slate-400/60 dark:border-slate-400/50',
    text: 'text-slate-600 dark:text-slate-300',
    glow: '#94a3b8',
  },
  gold: {
    border: 'border-amber-400/70',
    text: 'text-amber-600 dark:text-amber-300',
    glow: '#fbbf24',
  },
  platinum: {
    border: 'border-cyan-400/70',
    text: 'text-cyan-700 dark:text-cyan-300',
    glow: '#22d3ee',
  },
  mythic: {
    border: 'border-fuchsia-400/75',
    text: 'text-fuchsia-700 dark:text-fuchsia-300',
    glow: '#e879f9',
  },
};

function renderTrophyIcon(name: TrophyDef['iconName'], color: string) {
  const cls = 'w-6 h-6';
  switch (name) {
    case 'brain':
      return <Brain className={cls} style={{ color }} />;
    case 'layers':
      return <Layers className={cls} style={{ color }} />;
    case 'sparkles':
      return <Sparkles className={cls} style={{ color }} />;
    case 'zap':
      return <Zap className={cls} style={{ color }} />;
    case 'target':
      return <Target className={cls} style={{ color }} />;
    case 'crown':
      return <Crown className={cls} style={{ color }} />;
    case 'gem':
      return <Gem className={cls} style={{ color }} />;
    case 'star':
      return <Star className={cls} style={{ color }} />;
    case 'award':
      return <Award className={cls} style={{ color }} />;
    default:
      return <Trophy className={cls} style={{ color }} />;
  }
}

export const TrophiesView: React.FC<TrophiesViewProps> = ({
  lang,
  saveState,
  gamification,
  onClaimReward,
  onEquipReward,
}) => {
  const t = getArcadeText(lang);
  const [filter, setFilter] = useState<'all' | 'unlocked' | 'locked'>('all');
  const rank = computePlayerRank(gamification.xp, lang);

  const equippedAura = REWARDS_CATALOG.find((r) => r.id === gamification.equippedAura);
  const equippedTitle = REWARDS_CATALOG.find((r) => r.id === gamification.equippedTitle);
  const auraColor = equippedAura?.accentHex ?? rank.badgeHex;

  const totalUnlockedCount =
    gamification.unlockedTrophies.length + saveState.achievements.length;
  const totalTrophiesCount =
    TROPHIES_CATALOG.length + ACHIEVEMENTS_CATALOG.length;

  const filteredArcadeTrophies = useMemo(() => {
    return TROPHIES_CATALOG.filter((item) => {
      const unlocked = gamification.unlockedTrophies.includes(item.id);
      if (filter === 'unlocked') return unlocked;
      if (filter === 'locked') return !unlocked;
      return true;
    });
  }, [filter, gamification.unlockedTrophies]);

  const filteredLabAchievements = useMemo(() => {
    return ACHIEVEMENTS_CATALOG.filter((item) => {
      const unlocked = saveState.achievements.includes(item.id);
      if (filter === 'unlocked') return unlocked;
      if (filter === 'locked') return !unlocked;
      return true;
    });
  }, [filter, saveState.achievements]);

  return (
    <section className="space-y-8" aria-label={t.trophies.title}>
      {/* Hero Prestige Crest with Dynamic Soft Aura */}
      <div
        style={{
          boxShadow: `0 0 60px -20px ${auraColor}`,
        }}
        className="relative overflow-hidden glass-panel rounded-3xl border border-slate-200 dark:border-cyan-500/40 bg-white/90 dark:bg-slate-900/85 p-6 sm:p-8"
      >
        <div
          aria-hidden="true"
          style={{
            background: `radial-gradient(circle at 20% 25%, ${auraColor}30, transparent 52%), radial-gradient(circle at 85% 75%, #f59e0b22, transparent 50%)`,
          }}
          className="pointer-events-none absolute inset-0 animate-soft-aura"
        />

        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div
              style={{
                borderColor: auraColor,
                boxShadow: `0 0 34px -4px ${auraColor}aa`,
              }}
              className="relative w-20 h-20 rounded-3xl border-2 bg-slate-950 flex items-center justify-center shrink-0 overflow-hidden"
            >
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent animate-trophy-sheen" />
              <Crown className="w-10 h-10" style={{ color: auraColor }} />
            </div>

            <div className="space-y-1.5">
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white text-balance">
                {t.trophies.title}
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                {saveState.playerCallsign ?? 'Kael-01'} · {equippedTitle ? equippedTitle.title[lang] : rank.title}
              </p>
            </div>
          </div>

          {/* 4-Stat Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white/80 dark:bg-slate-950/70 px-4 py-3 text-center">
              <div className="text-slate-500 dark:text-slate-400 text-[11px]">
                {t.trophies.statsCards.level}
              </div>
              <div className="text-xl font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                {rank.level}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white/80 dark:bg-slate-950/70 px-4 py-3 text-center">
              <div className="text-slate-500 dark:text-slate-400 text-[11px]">
                {t.trophies.statsCards.trophies}
              </div>
              <div className="text-xl font-bold text-amber-500 tabular-nums mt-0.5">
                {totalUnlockedCount}/{totalTrophiesCount}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white/80 dark:bg-slate-950/70 px-4 py-3 text-center">
              <div className="text-slate-500 dark:text-slate-400 text-[11px]">
                {t.trophies.statsCards.memory}
              </div>
              <div className="text-xl font-bold text-cyan-500 tabular-nums mt-0.5">
                {Object.keys(gamification.memoryLevelStars).length}/{MEMORY_LEVELS.length}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white/80 dark:bg-slate-950/70 px-4 py-3 text-center">
              <div className="text-slate-500 dark:text-slate-400 text-[11px]">
                {t.trophies.statsCards.pyramid}
              </div>
              <div className="text-xl font-bold text-emerald-500 tabular-nums mt-0.5">
                {gamification.pyramidHighestTier}/10
              </div>
            </div>
          </div>
        </div>

        <div className="relative mt-6 space-y-1.5">
          <div className="flex justify-between text-xs font-mono text-slate-600 dark:text-slate-300">
            <span>{rank.title} · {gamification.xp} XP</span>
            <span className="tabular-nums">{rank.progressPct}%</span>
          </div>
          <div className="h-3 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              style={{
                width: `${rank.progressPct}%`,
                backgroundColor: auraColor,
                boxShadow: `0 0 18px ${auraColor}`,
              }}
              className="h-full rounded-full transition-all duration-500"
            />
          </div>
        </div>
      </div>

      {/* Rewards & Auras Vault */}
      <div className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            {t.trophies.rewardsTitle}
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {t.trophies.rewardsSub}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {REWARDS_CATALOG.map((reward) => {
            const claimed = gamification.claimedRewards.includes(reward.id);
            const equipped =
              gamification.equippedAura === reward.id ||
              gamification.equippedTitle === reward.id;
            const check = canClaimReward(reward.id, gamification);
            const rarity = RARITY_STYLES[reward.rarity];

            return (
              <article
                key={reward.id}
                style={
                  claimed
                    ? { boxShadow: `0 0 28px -12px ${reward.accentHex}` }
                    : undefined
                }
                className={`rounded-2xl border p-4 flex flex-col justify-between gap-4 bg-white/85 dark:bg-slate-900/80 ${rarity.border}`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className={rarity.text}>
                      {t.trophies.rarityLabels[reward.rarity]}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                      {reward.xpCost} XP
                    </span>
                  </div>
                  <div
                    className="w-10 h-10 rounded-xl border flex items-center justify-center bg-slate-950"
                    style={{ borderColor: `${reward.accentHex}80` }}
                  >
                    {reward.kind === 'aura' ? (
                      <Sparkles className="w-5 h-5" style={{ color: reward.accentHex }} />
                    ) : reward.kind === 'title' ? (
                      <Crown className="w-5 h-5" style={{ color: reward.accentHex }} />
                    ) : (
                      <Gem className="w-5 h-5" style={{ color: reward.accentHex }} />
                    )}
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {reward.title[lang]}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {reward.description[lang]}
                  </p>
                </div>

                {claimed ? (
                  reward.kind === 'aura' || reward.kind === 'title' ? (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.play('powerup');
                        onEquipReward(reward.id);
                      }}
                      className={`w-full py-2 rounded-xl text-xs font-bold cursor-pointer ${
                        equipped
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-cyan-600 hover:text-white'
                      }`}
                    >
                      {equipped ? t.trophies.equippedLabel : t.trophies.equipBtn}
                    </button>
                  ) : (
                    <div className="inline-flex items-center justify-center gap-1.5 py-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{t.trophies.unlockedLabel}</span>
                    </div>
                  )
                ) : (
                  <button
                    type="button"
                    data-testid={`claim-reward-${reward.id}`}
                    disabled={!check.allowed}
                    onClick={() => {
                      soundEngine.play('victory');
                      onClaimReward(reward.id);
                    }}
                    className="w-full py-2 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-400 disabled:bg-slate-200 dark:disabled:bg-slate-800 text-slate-950 disabled:text-slate-500 cursor-pointer disabled:cursor-not-allowed"
                  >
                    {check.allowed
                      ? t.trophies.claimBtn
                      : check.reason === 'trophy'
                        ? t.trophies.needsTrophy
                        : t.trophies.needsXp}
                  </button>
                )}
              </article>
            );
          })}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200/80 dark:border-slate-800">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          {t.trophies.arcadeSection}
        </h2>
        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/80 dark:bg-slate-800/80">
          {(['all', 'unlocked', 'locked'] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                soundEngine.play('click');
                setFilter(key);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                filter === key
                  ? 'bg-white dark:bg-cyan-600 text-cyan-700 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {key === 'all'
                ? t.trophies.filterAll
                : key === 'unlocked'
                  ? t.trophies.filterUnlocked
                  : t.trophies.filterLocked}
            </button>
          ))}
        </div>
      </div>

      {/* Arcade & Prestige Trophies Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredArcadeTrophies.map((tr) => {
          const unlocked = gamification.unlockedTrophies.includes(tr.id);
          const progress = Math.min(tr.target, getTrophyProgress(tr.id, gamification));
          const pct = Math.round((progress / tr.target) * 100);
          const rarity = RARITY_STYLES[tr.rarity];

          return (
            <article
              key={tr.id}
              style={
                unlocked
                  ? { boxShadow: `0 0 32px -12px ${rarity.glow}` }
                  : undefined
              }
              className={`relative overflow-hidden rounded-2xl border p-5 space-y-3 bg-white/85 dark:bg-slate-900/80 ${
                unlocked ? rarity.border : 'border-slate-200/70 dark:border-slate-800 opacity-80'
              }`}
            >
              {unlocked && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent animate-trophy-sheen"
                />
              )}
              <div className="relative flex items-start justify-between gap-3">
                <div
                  className="w-12 h-12 rounded-2xl border flex items-center justify-center bg-slate-950 shrink-0"
                  style={{ borderColor: unlocked ? rarity.glow : '#334155' }}
                >
                  {renderTrophyIcon(tr.iconName, unlocked ? rarity.glow : '#64748b')}
                </div>
                <div className="text-right font-mono text-[11px]">
                  <div className={rarity.text}>{t.trophies.rarityLabels[tr.rarity]}</div>
                  <div className="text-slate-500 dark:text-slate-400">+{tr.xpBonus} XP</div>
                </div>
              </div>

              <div className="relative space-y-1">
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <span>{tr.title[lang]}</span>
                  {unlocked ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  )}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {tr.description[lang]}
                </p>
              </div>

              <div className="relative space-y-1">
                <div className="flex justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  <span>{unlocked ? t.trophies.unlockedLabel : t.trophies.lockedLabel}</span>
                  <span className="tabular-nums">
                    {progress}/{tr.target}
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    style={{
                      width: `${pct}%`,
                      backgroundColor: unlocked ? rarity.glow : '#64748b',
                    }}
                    className="h-full rounded-full transition-all duration-300"
                  />
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Existing Laboratory Achievements */}
      <div className="space-y-4 pt-2 border-t border-slate-200/80 dark:border-slate-800">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          {t.trophies.labSection}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredLabAchievements.map((ach) => {
            const unlocked = saveState.achievements.includes(ach.id);
            return (
              <article
                key={ach.id}
                className={`rounded-2xl border p-4 space-y-2 bg-white/80 dark:bg-slate-900/75 ${
                  unlocked
                    ? 'border-cyan-500/50 shadow-[0_0_24px_-12px_rgba(34,211,238,0.8)]'
                    : 'border-slate-200/70 dark:border-slate-800 opacity-75'
                }`}
              >
                <div className="flex items-center justify-between">
                  <Shield
                    className={`w-5 h-5 ${
                      unlocked ? 'text-cyan-400' : 'text-slate-400'
                    }`}
                  />
                  {unlocked ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-slate-400" />
                  )}
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {ach.title[lang]}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {ach.description[lang]}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
