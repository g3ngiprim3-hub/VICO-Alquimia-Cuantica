import test from 'node:test';
import assert from 'node:assert/strict';
import {
  appendSequenceStep,
  buildMemoryDeck,
  buildPyramidRun,
  canClaimReward,
  computeMemoryStars,
  computeMemoryXp,
  computePlayerRank,
  createDefaultGamificationState,
  evaluateGamificationTrophies,
  getEliminatedOptionIndices,
  getMemoryLevelConfig,
  getPyramidSafeCheckpointXp,
  getSwapQuestionForTier,
  sanitizeGamificationState,
} from './minigamesEngine';
import { MEMORY_LEVELS, PYRAMID_CATEGORIES } from '../data/minigamesData';

function makeRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

test('Memory: has 20 progressive levels and generates balanced paired decks', () => {
  assert.equal(MEMORY_LEVELS.length, 20);
  const rng = makeRng(42);

  for (const cfg of MEMORY_LEVELS) {
    const deck = buildMemoryDeck(cfg.level, 'es', rng);
    assert.equal(deck.length, cfg.pairs * 2);
    const pairCounts = new Map<string, number>();
    for (const card of deck) {
      pairCounts.set(card.pairId, (pairCounts.get(card.pairId) ?? 0) + 1);
    }
    assert.equal(pairCounts.size, cfg.pairs);
    for (const count of pairCounts.values()) {
      assert.equal(count, 2);
    }
  }
});

test('Memory: star scoring and XP reward scale accurately', () => {
  const lvl5 = getMemoryLevelConfig(5);
  assert.equal(computeMemoryStars(lvl5.targetMoves, lvl5), 3);
  assert.equal(computeMemoryStars(lvl5.targetMoves + 2, lvl5), 2);
  assert.equal(computeMemoryStars(lvl5.targetMoves + 10, lvl5), 1);

  const xp3 = computeMemoryXp(lvl5, 3, 50);
  const xp1 = computeMemoryXp(lvl5, 1, 0);
  assert.ok(xp3 > xp1);
});

test('Pyramid: builds 10-tier runs for all 5 categories and mixed mode', () => {
  assert.equal(PYRAMID_CATEGORIES.length, 5);
  const rng = makeRng(7);

  for (const cat of PYRAMID_CATEGORIES) {
    const run = buildPyramidRun(cat.id, rng);
    assert.equal(run.length, 10);
    run.forEach((q, idx) => {
      assert.equal(q.tier, idx + 1);
      assert.equal(q.category, cat.id);
    });
  }

  const mixed = buildPyramidRun('mixed', rng);
  assert.equal(mixed.length, 10);
  mixed.forEach((q, idx) => {
    assert.equal(q.tier, idx + 1);
  });

  const eliminated = getEliminatedOptionIndices(2, rng);
  assert.equal(eliminated.length, 2);
  assert.ok(!eliminated.includes(2));

  const swap = getSwapQuestionForTier(3, mixed[2].id, rng);
  assert.ok(swap !== null);
  assert.equal(swap?.tier, 3);
  assert.notEqual(swap?.id, mixed[2].id);

  assert.equal(getPyramidSafeCheckpointXp(3), 0);
  assert.equal(getPyramidSafeCheckpointXp(4), 295);
  assert.equal(getPyramidSafeCheckpointXp(7), 705);
  assert.equal(getPyramidSafeCheckpointXp(10), 2295);
});

test('Sequence, Rank, Trophies, Rewards, and Sanitization work deterministically', () => {
  const rng = makeRng(99);
  const seq = appendSequenceStep([0, 2], 4, rng);
  assert.equal(seq.length, 3);
  assert.ok(seq[2] >= 0 && seq[2] < 4);

  const rank0 = computePlayerRank(0, 'es');
  assert.equal(rank0.level, 1);
  const rankHigh = computePlayerRank(3600, 'en');
  assert.ok(rankHigh.level >= 15);

  const base = createDefaultGamificationState();
  const progressed = {
    ...base,
    xp: 600,
    memoryLevelStars: { 1: 3, 2: 3, 3: 3, 4: 2, 5: 3 },
    memoryPerfectLevels: [1, 2, 3, 5],
    pyramidHighestTier: 5,
    sequenceBestRound: 6,
    isotopeBestScore: 150,
  };

  const { nextState, newlyUnlocked } = evaluateGamificationTrophies(progressed);
  assert.ok(newlyUnlocked.includes('memory_spark'));
  assert.ok(newlyUnlocked.includes('memory_adept_5'));
  assert.ok(newlyUnlocked.includes('memory_flawless'));
  assert.ok(newlyUnlocked.includes('pyramid_climber_5'));
  assert.ok(newlyUnlocked.includes('sequence_conductor'));
  assert.ok(newlyUnlocked.includes('isotope_hunter'));
  assert.ok(nextState.xp > progressed.xp);

  const crownCheck = canClaimReward('crest_memory_crown', nextState);
  assert.equal(crownCheck.allowed, true);

  const lockedCheck = canClaimReward('title_grandmaster', base);
  assert.equal(lockedCheck.allowed, false);

  const sanitized = sanitizeGamificationState({
    xp: 420,
    memoryHighestLevel: 99,
    pyramidHighestTier: 15,
    unlockedTrophies: ['memory_spark', 'fake_trophy'],
  });
  assert.equal(sanitized.xp, 420);
  assert.equal(sanitized.memoryHighestLevel, 20);
  assert.equal(sanitized.pyramidHighestTier, 10);
  assert.deepEqual(sanitized.unlockedTrophies, ['memory_spark']);
});
