import React, { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Crown, HelpCircle, Layers, RefreshCw, ShieldCheck, XCircle } from 'lucide-react';
import type {
  GamificationState,
  Language,
  PyramidCategoryId,
  PyramidQuestionDef,
} from '../../types/game';
import { getArcadeText, PYRAMID_CATEGORIES } from '../../data/minigamesData';
import {
  buildPyramidRun,
  getEliminatedOptionIndices,
  getPyramidSafeCheckpointXp,
  getSwapQuestionForTier,
} from '../../engine/minigamesEngine';
import { soundEngine } from '../../audio/SoundEngine';

interface PyramidGameViewProps {
  lang: Language;
  gamification: GamificationState;
  onBack: () => void;
  onRecordPyramidResult: (params: {
    category: PyramidCategoryId | 'mixed';
    highestTierReached: number;
    won: boolean;
    xpEarned: number;
    correctCount: number;
  }) => void;
}

type Phase = 'setup' | 'playing' | 'victory' | 'gameover';

export const PyramidGameView: React.FC<PyramidGameViewProps> = ({
  lang,
  gamification,
  onBack,
  onRecordPyramidResult,
}) => {
  const t = getArcadeText(lang);
  const [phase, setPhase] = useState<Phase>('setup');
  const [selectedCategory, setSelectedCategory] = useState<PyramidCategoryId | 'mixed'>('mixed');
  const [questions, setQuestions] = useState<PyramidQuestionDef[]>([]);
  const [currentTierIndex, setCurrentTierIndex] = useState(0);
  const [earnedXp, setEarnedXp] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [eliminatedIndices, setEliminatedIndices] = useState<number[]>([]);
  const [hintVisible, setHintVisible] = useState(false);
  const [used5050, setUsed5050] = useState(false);
  const [usedHint, setUsedHint] = useState(false);
  const [usedSwap, setUsedSwap] = useState(false);
  const [answerFeedback, setAnswerFeedback] = useState<{
    selectedIndex: number;
    isCorrect: boolean;
  } | null>(null);

  const currentQuestion = questions[currentTierIndex] ?? null;

  const tiersDesc = useMemo(() => [10, 9, 8, 7, 6, 5, 4, 3, 2, 1], []);
  const tierRewards = [40, 60, 85, 110, 150, 200, 260, 340, 440, 600];

  const startClimb = (cat: PyramidCategoryId | 'mixed') => {
    soundEngine.play('powerup');
    setSelectedCategory(cat);
    setQuestions(buildPyramidRun(cat));
    setCurrentTierIndex(0);
    setEarnedXp(0);
    setCorrectCount(0);
    setEliminatedIndices([]);
    setHintVisible(false);
    setUsed5050(false);
    setUsedHint(false);
    setUsedSwap(false);
    setAnswerFeedback(null);
    setPhase('playing');
  };

  const handleAnswer = (optionIdx: number) => {
    if (phase !== 'playing' || !currentQuestion || answerFeedback) return;
    const isCorrect = optionIdx === currentQuestion.correctIndex;
    setAnswerFeedback({ selectedIndex: optionIdx, isCorrect });

    if (isCorrect) {
      soundEngine.play('victory');
      const nextXp = earnedXp + currentQuestion.xpReward;
      const nextCorrect = correctCount + 1;
      setEarnedXp(nextXp);
      setCorrectCount(nextCorrect);

      window.setTimeout(() => {
        if (currentTierIndex >= 9) {
          setPhase('victory');
          onRecordPyramidResult({
            category: selectedCategory,
            highestTierReached: 10,
            won: true,
            xpEarned: nextXp,
            correctCount: nextCorrect,
          });
        } else {
          setCurrentTierIndex((i) => i + 1);
          setEliminatedIndices([]);
          setHintVisible(false);
          setAnswerFeedback(null);
        }
      }, 820);
    } else {
      soundEngine.play('alarm');
      const safeTier = currentTierIndex;
      const checkpointXp = getPyramidSafeCheckpointXp(safeTier);
      window.setTimeout(() => {
        setEarnedXp(checkpointXp);
        setPhase('gameover');
        onRecordPyramidResult({
          category: selectedCategory,
          highestTierReached: safeTier,
          won: false,
          xpEarned: checkpointXp,
          correctCount,
        });
      }, 980);
    }
  };

  const handle5050 = () => {
    if (used5050 || !currentQuestion || answerFeedback) return;
    soundEngine.play('click');
    setUsed5050(true);
    setEliminatedIndices(getEliminatedOptionIndices(currentQuestion.correctIndex));
  };

  const handleHint = () => {
    if (usedHint || !currentQuestion || answerFeedback) return;
    soundEngine.play('hologram');
    setUsedHint(true);
    setHintVisible(true);
  };

  const handleSwap = () => {
    if (usedSwap || !currentQuestion || answerFeedback) return;
    const swapped = getSwapQuestionForTier(currentQuestion.tier, currentQuestion.id);
    if (!swapped) return;
    soundEngine.play('bubble');
    setUsedSwap(true);
    setEliminatedIndices([]);
    setHintVisible(false);
    setQuestions((prev) =>
      prev.map((q, idx) => (idx === currentTierIndex ? swapped : q)),
    );
  };

  return (
    <section className="space-y-6" aria-label={t.games.pyramid.title}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={phase === 'setup' ? onBack : () => setPhase('setup')}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/75 text-slate-700 dark:text-slate-200 hover:border-amber-400 cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{phase === 'setup' ? t.backToHub : t.games.pyramid.title}</span>
        </button>

        <div className="text-right">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            {t.games.pyramid.title}
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {t.pyramid.levelPrefix} {gamification.pyramidHighestTier}/10 · {gamification.pyramidClearedCategories.length}/5
          </p>
        </div>
      </div>

      {phase === 'setup' && (
        <div className="space-y-5">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {t.pyramid.chooseCategory}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <button
              type="button"
              data-testid="pyramid-cat-mixed"
              onClick={() => startClimb('mixed')}
              className="rounded-2xl border-2 border-amber-400/60 bg-gradient-to-br from-amber-500/15 via-white to-cyan-500/10 dark:from-amber-500/15 dark:via-slate-900 dark:to-cyan-500/15 p-5 text-left hover:-translate-y-0.5 transition-transform cursor-pointer shadow-lg"
            >
              <div className="flex items-center justify-between mb-2">
                <Crown className="w-6 h-6 text-amber-500" />
                <span className="font-mono text-xs font-semibold text-amber-600 dark:text-amber-300">
                  1–10
                </span>
              </div>
              <div className="text-base font-bold text-slate-900 dark:text-white">
                {t.pyramid.allMixed}
              </div>
              <div className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                {t.games.pyramid.subtitle}
              </div>
            </button>

            {PYRAMID_CATEGORIES.map((cat) => {
              const cleared = gamification.pyramidClearedCategories.includes(cat.id);
              return (
                <button
                  key={cat.id}
                  type="button"
                  data-testid={`pyramid-cat-${cat.id}`}
                  onClick={() => startClimb(cat.id)}
                  style={{ boxShadow: `0 0 24px -14px ${cat.accentHex}` }}
                  className="rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white/85 dark:bg-slate-900/80 p-5 text-left hover:-translate-y-0.5 hover:border-cyan-400 transition-transform cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-2">
                    <Layers className="w-5 h-5" style={{ color: cat.accentHex }} />
                    {cleared && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                  </div>
                  <div className="text-base font-bold text-slate-900 dark:text-white">
                    {cat.title[lang]}
                  </div>
                  <div className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    {cat.subtitle[lang]}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {phase !== 'setup' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Question Arena */}
          <div className="lg:col-span-8 space-y-4">
            {currentQuestion && (
              <div className="glass-panel rounded-3xl border border-slate-200 dark:border-amber-500/35 bg-white/85 dark:bg-slate-900/85 p-6 space-y-5 shadow-xl">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                  <span className="text-amber-600 dark:text-amber-300 font-bold">
                    {t.pyramid.levelPrefix} {currentQuestion.tier}/10 ·{' '}
                    {PYRAMID_CATEGORIES.find((c) => c.id === currentQuestion.category)?.title[lang]}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">
                    {t.pyramid.prizeLabel}: +{currentQuestion.xpReward} XP
                  </span>
                </div>

                {/* Lifelines */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={used5050 || Boolean(answerFeedback)}
                    onClick={handle5050}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/80 hover:border-cyan-400 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    {t.pyramid.lifeline5050}
                  </button>
                  <button
                    type="button"
                    disabled={usedHint || Boolean(answerFeedback)}
                    onClick={handleHint}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/80 hover:border-amber-400 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>{t.pyramid.lifelineHint}</span>
                  </button>
                  <button
                    type="button"
                    disabled={usedSwap || Boolean(answerFeedback)}
                    onClick={handleSwap}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/80 hover:border-emerald-400 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>{t.pyramid.lifelineSkip}</span>
                  </button>
                </div>

                <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug">
                  {currentQuestion.prompt[lang]}
                </h3>

                {hintVisible && (
                  <div className="rounded-xl border border-amber-400/50 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-200">
                    {t.pyramid.hintLabel}: {currentQuestion.hint[lang]}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {currentQuestion.options.map((opt, idx) => {
                    const eliminated = eliminatedIndices.includes(idx);
                    const isPicked = answerFeedback?.selectedIndex === idx;
                    const isCorrectOpt = idx === currentQuestion.correctIndex;
                    const revealCorrect = Boolean(answerFeedback) && isCorrectOpt;
                    const revealWrong = isPicked && !answerFeedback?.isCorrect;

                    return (
                      <button
                        key={idx}
                        type="button"
                        data-testid={`pyramid-option-${idx}`}
                        disabled={eliminated || Boolean(answerFeedback)}
                        onClick={() => handleAnswer(idx)}
                        className={`rounded-2xl border p-4 text-left text-sm font-semibold transition-all cursor-pointer disabled:cursor-not-allowed flex items-center gap-3 ${
                          eliminated
                            ? 'opacity-25 border-slate-300 dark:border-slate-800'
                            : revealCorrect
                              ? 'border-emerald-500 bg-emerald-500/20 text-emerald-900 dark:text-emerald-100 shadow-[0_0_24px_-6px_rgba(16,185,129,0.75)]'
                              : revealWrong
                                ? 'border-rose-500 bg-rose-500/20 text-rose-900 dark:text-rose-100'
                                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/75 text-slate-900 dark:text-slate-100 hover:border-amber-400 hover:-translate-y-0.5'
                        }`}
                      >
                        <span className="w-7 h-7 rounded-lg bg-slate-200/80 dark:bg-slate-700/80 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span className="flex-1">{opt[lang]}</span>
                        {revealCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
                        {revealWrong && <XCircle className="w-4 h-4 text-rose-500 shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {answerFeedback && (
                  <p
                    className={`text-xs font-bold ${
                      answerFeedback.isCorrect
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {answerFeedback.isCorrect ? t.pyramid.correctFeedback : t.pyramid.wrongFeedback}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Visual Glowing Pyramid Ladder */}
          <aside className="lg:col-span-4 rounded-3xl border border-slate-200 dark:border-slate-700/80 bg-white/80 dark:bg-slate-900/80 p-4 space-y-1.5">
            {tiersDesc.map((tierNum) => {
              const isCurrent = tierNum === currentTierIndex + 1 && phase === 'playing';
              const isCleared = tierNum <= currentTierIndex || phase === 'victory';
              const isSafe = tierNum === 4 || tierNum === 7 || tierNum === 10;
              const widthPct = 46 + (10 - tierNum) * 6;
              return (
                <div key={tierNum} className="flex justify-center">
                  <div
                    style={{
                      width: `${widthPct}%`,
                      boxShadow: isCurrent
                        ? '0 0 22px -4px rgba(245,158,11,0.75)'
                        : undefined,
                    }}
                    className={`flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-mono border transition-colors ${
                      isCurrent
                        ? 'border-amber-400 bg-amber-500/20 text-amber-900 dark:text-amber-100 font-bold'
                        : isCleared
                          ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : isSafe
                            ? 'border-cyan-500/35 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300'
                            : 'border-slate-200/70 dark:border-slate-800 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1">
                      {isSafe && <ShieldCheck className="w-3 h-3 shrink-0" />}
                      <span>{tierNum}</span>
                    </span>
                    <span className="tabular-nums">+{tierRewards[tierNum - 1]}</span>
                  </div>
                </div>
              );
            })}
          </aside>
        </div>
      )}

      {(phase === 'victory' || phase === 'gameover') && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4">
          <div className="w-full max-w-md rounded-3xl border border-amber-500/45 bg-white dark:bg-slate-900 p-6 text-center space-y-5 shadow-2xl">
            <Crown
              className={`w-12 h-12 mx-auto ${
                phase === 'victory' ? 'text-amber-400' : 'text-slate-400'
              }`}
            />
            <div className="space-y-1">
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                {phase === 'victory' ? t.pyramid.victoryTitle : t.pyramid.gameoverTitle}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.pyramid.levelPrefix} {phase === 'victory' ? 10 : currentTierIndex}/10
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 font-mono text-xs">
              <div className="rounded-xl bg-slate-100 dark:bg-slate-800 p-3">
                <div className="text-slate-500 dark:text-slate-400">{t.pyramid.securedXp}</div>
                <div className="text-xl font-bold text-amber-600 dark:text-amber-300 tabular-nums">
                  +{earnedXp}
                </div>
              </div>
              <div className="rounded-xl bg-slate-100 dark:bg-slate-800 p-3">
                <div className="text-slate-500 dark:text-slate-400">{t.pyramid.questionProgress}</div>
                <div className="text-xl font-bold text-emerald-600 dark:text-emerald-300 tabular-nums">
                  {correctCount}/10
                </div>
              </div>
            </div>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setPhase('setup')}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                {t.backToHub}
              </button>
              <button
                type="button"
                onClick={() => startClimb(selectedCategory)}
                className="px-5 py-2.5 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer"
              >
                {t.replayBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
