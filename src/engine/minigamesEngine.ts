import type {
  GamificationState,
  Language,
  MemoryCardDef,
  MemoryLevelConfig,
  PyramidCategoryId,
  PyramidQuestionDef,
  RewardId,
  TrophyId,
} from '../types/game';
import {
  MEMORY_CONCEPT_POOL,
  MEMORY_LEVELS,
  RANK_TIERS,
  REWARDS_CATALOG,
  TROPHIES_CATALOG,
} from '../data/minigamesData';
import { PYRAMID_QUESTIONS } from '../data/pyramidQuestions';

export function createDefaultGamificationState(): GamificationState {
  return {
    xp: 0,
    bestStreak: 0,
    currentStreak: 0,
    totalMatches: 0,
    totalCorrectAnswers: 0,
    memoryHighestLevel: 1,
    memoryLevelStars: {},
    memoryLevelBestMoves: {},
    memoryPerfectLevels: [],
    pyramidHighestTier: 0,
    pyramidClearedCategories: [],
    pyramidWins: 0,
    sequenceBestRound: 0,
    sequenceBestScore: 0,
    isotopeBestScore: 0,
    isotopeBestCombo: 0,
    unlockedTrophies: [],
    claimedRewards: [],
    equippedAura: null,
    equippedTitle: null,
  };
}

export function sanitizeGamificationState(raw: unknown): GamificationState {
  const def = createDefaultGamificationState();
  if (!raw || typeof raw !== 'object') return def;
  const obj = raw as Partial<GamificationState>;
  const validCategories: readonly PyramidCategoryId[] = [
    'chemistry',
    'physics',
    'biology',
    'space',
    'quantum',
  ];

  const sanitizeNumberMap = (src: unknown): Record<number, number> => {
    const out: Record<number, number> = {};
    if (!src || typeof src !== 'object') return out;
    for (const [key, val] of Object.entries(src as Record<string, unknown>)) {
      const k = Number(key);
      if (Number.isInteger(k) && k >= 1 && typeof val === 'number' && Number.isFinite(val)) {
        out[k] = val;
      }
    }
    return out;
  };

  return {
    xp: typeof obj.xp === 'number' && obj.xp >= 0 ? Math.floor(obj.xp) : 0,
    bestStreak: typeof obj.bestStreak === 'number' && obj.bestStreak >= 0 ? Math.floor(obj.bestStreak) : 0,
    currentStreak: typeof obj.currentStreak === 'number' && obj.currentStreak >= 0 ? Math.floor(obj.currentStreak) : 0,
    totalMatches: typeof obj.totalMatches === 'number' && obj.totalMatches >= 0 ? Math.floor(obj.totalMatches) : 0,
    totalCorrectAnswers:
      typeof obj.totalCorrectAnswers === 'number' && obj.totalCorrectAnswers >= 0
        ? Math.floor(obj.totalCorrectAnswers)
        : 0,
    memoryHighestLevel:
      typeof obj.memoryHighestLevel === 'number' && obj.memoryHighestLevel >= 1
        ? Math.min(MEMORY_LEVELS.length, Math.floor(obj.memoryHighestLevel))
        : 1,
    memoryLevelStars: sanitizeNumberMap(obj.memoryLevelStars),
    memoryLevelBestMoves: sanitizeNumberMap(obj.memoryLevelBestMoves),
    memoryPerfectLevels: Array.isArray(obj.memoryPerfectLevels)
      ? obj.memoryPerfectLevels.filter((n): n is number => typeof n === 'number' && Number.isInteger(n))
      : [],
    pyramidHighestTier:
      typeof obj.pyramidHighestTier === 'number' && obj.pyramidHighestTier >= 0
        ? Math.min(10, Math.floor(obj.pyramidHighestTier))
        : 0,
    pyramidClearedCategories: Array.isArray(obj.pyramidClearedCategories)
      ? obj.pyramidClearedCategories.filter((c): c is PyramidCategoryId =>
          validCategories.includes(c as PyramidCategoryId),
        )
      : [],
    pyramidWins: typeof obj.pyramidWins === 'number' && obj.pyramidWins >= 0 ? Math.floor(obj.pyramidWins) : 0,
    sequenceBestRound:
      typeof obj.sequenceBestRound === 'number' && obj.sequenceBestRound >= 0
        ? Math.floor(obj.sequenceBestRound)
        : 0,
    sequenceBestScore:
      typeof obj.sequenceBestScore === 'number' && obj.sequenceBestScore >= 0
        ? Math.floor(obj.sequenceBestScore)
        : 0,
    isotopeBestScore:
      typeof obj.isotopeBestScore === 'number' && obj.isotopeBestScore >= 0
        ? Math.floor(obj.isotopeBestScore)
        : 0,
    isotopeBestCombo:
      typeof obj.isotopeBestCombo === 'number' && obj.isotopeBestCombo >= 0
        ? Math.floor(obj.isotopeBestCombo)
        : 0,
    unlockedTrophies: Array.isArray(obj.unlockedTrophies)
      ? obj.unlockedTrophies.filter((id): id is TrophyId =>
          TROPHIES_CATALOG.some((t) => t.id === id),
        )
      : [],
    claimedRewards: Array.isArray(obj.claimedRewards)
      ? obj.claimedRewards.filter((id): id is RewardId =>
          REWARDS_CATALOG.some((r) => r.id === id),
        )
      : [],
    equippedAura:
      obj.equippedAura && REWARDS_CATALOG.some((r) => r.id === obj.equippedAura && r.kind === 'aura')
        ? obj.equippedAura
        : null,
    equippedTitle:
      obj.equippedTitle && REWARDS_CATALOG.some((r) => r.id === obj.equippedTitle && r.kind === 'title')
        ? obj.equippedTitle
        : null,
  };
}

export interface RankInfo {
  level: number;
  title: string;
  badgeHex: string;
  xpIntoLevel: number;
  xpForNextLevel: number;
  progressPct: number;
}

export function computePlayerRank(xp: number, lang: Language): RankInfo {
  const safeXp = Math.max(0, Math.floor(xp));
  const level = Math.floor(safeXp / 250) + 1;
  const xpIntoLevel = safeXp % 250;
  const xpForNextLevel = 250;
  const progressPct = Math.min(100, Math.round((xpIntoLevel / xpForNextLevel) * 100));

  let activeTier = RANK_TIERS[0];
  for (const tier of RANK_TIERS) {
    if (safeXp >= tier.minXp) {
      activeTier = tier;
    }
  }

  return {
    level,
    title: activeTier.title[lang],
    badgeHex: activeTier.badgeHex,
    xpIntoLevel,
    xpForNextLevel,
    progressPct,
  };
}

export function deterministicShuffle<T>(items: readonly T[], rng: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

export function getMemoryLevelConfig(level: number): MemoryLevelConfig {
  const clamped = Math.max(1, Math.min(MEMORY_LEVELS.length, Math.floor(level)));
  return MEMORY_LEVELS[clamped - 1];
}

export function buildMemoryDeck(
  level: number,
  lang: Language,
  rng: () => number = Math.random,
): MemoryCardDef[] {
  const config = getMemoryLevelConfig(level);
  const preferred = MEMORY_CONCEPT_POOL.filter((item) => item.theme === config.theme);
  const rest = MEMORY_CONCEPT_POOL.filter((item) => item.theme !== config.theme);
  const pool = [...deterministicShuffle(preferred, rng), ...deterministicShuffle(rest, rng)];
  const chosen = pool.slice(0, config.pairs);

  const cards: MemoryCardDef[] = [];
  for (const concept of chosen) {
    const nameText = concept.name[lang];
    const detailText = concept.detail[lang];

    if (config.matchMode === 'symbol_symbol') {
      cards.push(
        {
          uid: `${concept.id}-a`,
          pairId: concept.id,
          displayText: concept.symbol,
          subText: nameText,
          symbolTag: concept.symbol,
          accentHex: concept.accentHex,
          flipped: false,
          matched: false,
        },
        {
          uid: `${concept.id}-b`,
          pairId: concept.id,
          displayText: concept.symbol,
          subText: nameText,
          symbolTag: concept.symbol,
          accentHex: concept.accentHex,
          flipped: false,
          matched: false,
        },
      );
    } else if (config.matchMode === 'symbol_name') {
      cards.push(
        {
          uid: `${concept.id}-a`,
          pairId: concept.id,
          displayText: concept.symbol,
          subText: '',
          symbolTag: concept.symbol,
          accentHex: concept.accentHex,
          flipped: false,
          matched: false,
        },
        {
          uid: `${concept.id}-b`,
          pairId: concept.id,
          displayText: nameText,
          subText: detailText,
          symbolTag: concept.symbol,
          accentHex: concept.accentHex,
          flipped: false,
          matched: false,
        },
      );
    } else {
      cards.push(
        {
          uid: `${concept.id}-a`,
          pairId: concept.id,
          displayText: concept.symbol,
          subText: nameText,
          symbolTag: concept.symbol,
          accentHex: concept.accentHex,
          flipped: false,
          matched: false,
        },
        {
          uid: `${concept.id}-b`,
          pairId: concept.id,
          displayText: detailText,
          subText: concept.theme,
          symbolTag: concept.symbol,
          accentHex: concept.accentHex,
          flipped: false,
          matched: false,
        },
      );
    }
  }

  return deterministicShuffle(cards, rng);
}

export function computeMemoryStars(moves: number, levelConfig: MemoryLevelConfig): 1 | 2 | 3 {
  if (moves <= levelConfig.targetMoves) return 3;
  if (moves <= levelConfig.targetMoves + Math.max(2, Math.ceil(levelConfig.pairs * 0.6))) return 2;
  return 1;
}

export function computeMemoryXp(
  levelConfig: MemoryLevelConfig,
  stars: 1 | 2 | 3,
  comboBonus: number,
): number {
  const starMult = stars === 3 ? 1.45 : stars === 2 ? 1.15 : 0.85;
  return Math.round(levelConfig.xpReward * starMult) + Math.max(0, Math.round(comboBonus));
}

export function buildPyramidRun(
  category: PyramidCategoryId | 'mixed',
  rng: () => number = Math.random,
): PyramidQuestionDef[] {
  const run: PyramidQuestionDef[] = [];
  for (let tier = 1; tier <= 10; tier++) {
    const candidates = PYRAMID_QUESTIONS.filter((q) =>
      category === 'mixed' ? q.tier === tier : q.tier === tier && q.category === category,
    );
    const chosen = candidates[Math.floor(rng() * candidates.length)] ?? candidates[0];
    if (chosen) run.push(chosen);
  }
  return run;
}

export function getPyramidSafeCheckpointXp(reachedTier: number): number {
  if (reachedTier >= 10) return 2295;
  if (reachedTier >= 7) return 705;
  if (reachedTier >= 4) return 295;
  return 0;
}

export function getEliminatedOptionIndices(
  correctIndex: 0 | 1 | 2 | 3,
  rng: () => number = Math.random,
): number[] {
  const wrong = [0, 1, 2, 3].filter((idx) => idx !== correctIndex);
  const shuffled = deterministicShuffle(wrong, rng);
  return shuffled.slice(0, 2);
}

export function getSwapQuestionForTier(
  tier: number,
  excludeId: string,
  rng: () => number = Math.random,
): PyramidQuestionDef | null {
  const pool = PYRAMID_QUESTIONS.filter((q) => q.tier === tier && q.id !== excludeId);
  if (pool.length === 0) return null;
  return pool[Math.floor(rng() * pool.length)] ?? pool[0];
}

export function appendSequenceStep(
  prev: readonly number[],
  padCount = 4,
  rng: () => number = Math.random,
): number[] {
  const nextPad = Math.floor(rng() * padCount);
  return [...prev, nextPad];
}

export function getTrophyProgress(
  trophyId: TrophyId,
  g: GamificationState,
): number {
  const memoryClearedCount = Object.keys(g.memoryLevelStars).length;
  switch (trophyId) {
    case 'memory_spark':
      return memoryClearedCount;
    case 'memory_adept_5':
      return memoryClearedCount;
    case 'memory_master_10':
      return memoryClearedCount;
    case 'memory_legend_20':
      return memoryClearedCount;
    case 'memory_flawless':
      return g.memoryPerfectLevels.filter((lvl) => lvl >= 3).length;
    case 'pyramid_climber_5':
      return g.pyramidHighestTier;
    case 'pyramid_apex_10':
      return g.pyramidHighestTier;
    case 'pyramid_polymath':
      return g.pyramidClearedCategories.length;
    case 'sequence_conductor':
      return g.sequenceBestRound;
    case 'sequence_virtuoso':
      return g.sequenceBestRound;
    case 'isotope_hunter':
      return g.isotopeBestScore;
    case 'isotope_ace':
      return g.isotopeBestScore;
    case 'xp_rising_star':
      return g.xp;
    case 'xp_quantum_icon':
      return g.xp;
  }
}

export function evaluateGamificationTrophies(
  prev: GamificationState,
): { nextState: GamificationState; newlyUnlocked: TrophyId[] } {
  const existing = new Set<TrophyId>(prev.unlockedTrophies);
  const newlyUnlocked: TrophyId[] = [];
  let bonusXp = 0;

  for (const def of TROPHIES_CATALOG) {
    if (existing.has(def.id)) continue;
    const progress = getTrophyProgress(def.id, prev);
    if (progress >= def.target) {
      existing.add(def.id);
      newlyUnlocked.push(def.id);
      bonusXp += def.xpBonus;
    }
  }

  if (newlyUnlocked.length === 0) {
    return { nextState: prev, newlyUnlocked: [] };
  }

  const nextState: GamificationState = {
    ...prev,
    xp: prev.xp + bonusXp,
    unlockedTrophies: Array.from(existing),
  };

  // Re-check XP trophies once bonus XP is granted
  for (const def of TROPHIES_CATALOG) {
    if (existing.has(def.id)) continue;
    if (getTrophyProgress(def.id, nextState) >= def.target) {
      existing.add(def.id);
      newlyUnlocked.push(def.id);
      nextState.xp += def.xpBonus;
    }
  }

  nextState.unlockedTrophies = Array.from(existing);
  return { nextState, newlyUnlocked };
}

export function canClaimReward(
  rewardId: RewardId,
  g: GamificationState,
): { allowed: boolean; reason: 'already' | 'trophy' | 'xp' | null } {
  const def = REWARDS_CATALOG.find((r) => r.id === rewardId);
  if (!def) return { allowed: false, reason: 'xp' };
  if (g.claimedRewards.includes(rewardId)) return { allowed: false, reason: 'already' };
  if (def.requiredTrophyId && !g.unlockedTrophies.includes(def.requiredTrophyId)) {
    return { allowed: false, reason: 'trophy' };
  }
  if (g.xp < def.xpCost) {
    return { allowed: false, reason: 'xp' };
  }
  return { allowed: true, reason: null };
}
