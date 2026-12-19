import React, { useEffect, useState } from 'react';
import { ArrowLeft, Flame, Heart, Play, RotateCcw, Shield, Target } from 'lucide-react';
import type { GamificationState, IsotopeToken, Language } from '../../types/game';
import { getArcadeText } from '../../data/minigamesData';
import { soundEngine } from '../../audio/SoundEngine';

interface IsotopeGameViewProps {
  lang: Language;
  gamification: GamificationState;
  onBack: () => void;
  onRecordIsotopeResult: (params: { score: number; bestCombo: number; xpEarned: number }) => void;
}

const TARGET_SYMBOLS = [
  { symbol: '²H', name: 'D', color: '#22d3ee' },
  { symbol: '⁴He', name: 'He', color: '#34d399' },
  { symbol: '¹⁰B', name: 'B', color: '#38bdf8' },
  { symbol: '¹²C', name: 'C', color: '#2dd4bf' },
] as const;

const TRAP_SYMBOLS = [
  { symbol: 'Na*', name: 'Boom', color: '#f43f5e' },
  { symbol: 'SF₆!', name: 'Gas', color: '#fb7185' },
  { symbol: 'γ!', name: 'Rad', color: '#f97316' },
] as const;

export const IsotopeGameView: React.FC<IsotopeGameViewProps> = ({
  lang,
  gamification,
  onBack,
  onRecordIsotopeResult,
}) => {
  const t = getArcadeText(lang);
  const [phase, setPhase] = useState<'idle' | 'playing' | 'gameover'>('idle');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [timeLeft, setTimeLeft] = useState(35);
  const [tokens, setTokens] = useState<IsotopeToken[]>([]);

  const startGame = () => {
    soundEngine.play('powerup');
    setScore(0);
    setLives(3);
    setCombo(0);
    setBestCombo(0);
    setTimeLeft(35);
    setTokens([]);
    setPhase('playing');
  };

  useEffect(() => {
    if (phase !== 'playing') return;
    if (timeLeft <= 0 || lives <= 0) {
      soundEngine.play(score >= 120 ? 'victory' : 'alarm');
      setPhase('gameover');
      onRecordIsotopeResult({
        score,
        bestCombo,
        xpEarned: Math.max(25, Math.round(score * 0.9) + bestCombo * 15),
      });
      return;
    }

    const countdown = window.setTimeout(() => {
      setTimeLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearTimeout(countdown);
  }, [phase, timeLeft, lives, score, bestCombo, onRecordIsotopeResult]);

  useEffect(() => {
    if (phase !== 'playing') return;
    const spawnMs = Math.max(520, 880 - Math.min(300, score));
    const spawner = window.setInterval(() => {
      const now = Date.now();
      const isTrap = Math.random() < 0.3;
      const pick = isTrap
        ? TRAP_SYMBOLS[Math.floor(Math.random() * TRAP_SYMBOLS.length)]
        : TARGET_SYMBOLS[Math.floor(Math.random() * TARGET_SYMBOLS.length)];
      const nextToken: IsotopeToken = {
        id: `${now}-${Math.random().toString(36).slice(2, 6)}`,
        symbol: pick.symbol,
        name: pick.name,
        isTarget: !isTrap,
        isTrap,
        xPct: 10 + Math.random() * 80,
        yPct: 14 + Math.random() * 72,
        spawnedAt: now,
        ttlMs: isTrap ? 2100 : 2500,
        accentHex: pick.color,
      };
      setTokens((prev) => [
        ...prev.filter((tok) => now - tok.spawnedAt < tok.ttlMs).slice(-6),
        nextToken,
      ]);
    }, spawnMs);

    const cleaner = window.setInterval(() => {
      const now = Date.now();
      setTokens((prev) => prev.filter((tok) => now - tok.spawnedAt < tok.ttlMs));
    }, 250);

    return () => {
      window.clearInterval(spawner);
      window.clearInterval(cleaner);
    };
  }, [phase, score]);

  const handleTapToken = (tok: IsotopeToken) => {
    if (phase !== 'playing') return;
    setTokens((prev) => prev.filter((item) => item.id !== tok.id));
    if (tok.isTrap) {
      soundEngine.play('zap');
      setCombo(0);
      setLives((l) => Math.max(0, l - 1));
    } else {
      soundEngine.play('bubble');
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setBestCombo((b) => Math.max(b, nextCombo));
      setScore((s) => s + 15 + Math.min(25, nextCombo * 3));
    }
  };

  return (
    <section className="space-y-6" aria-label={t.isotope.title}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/75 text-slate-700 dark:text-slate-200 hover:border-cyan-400 cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{t.backToHub}</span>
        </button>

        <div className="text-right">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            {t.isotope.title}
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300">{t.isotope.subtitle}</p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto space-y-4">
        <div className="glass-panel rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white/80 dark:bg-slate-900/80 px-5 py-3 flex flex-wrap items-center justify-between gap-4 font-mono text-xs">
          <div className="inline-flex items-center gap-1.5">
            <Target className="w-4 h-4 text-cyan-500" />
            <span className="text-base font-bold text-slate-900 dark:text-white tabular-nums">
              {score}
            </span>
          </div>
          <div className="inline-flex items-center gap-1.5">
            <Shield className="w-4 h-4 text-emerald-500" />
            <span className="text-emerald-600 dark:text-emerald-300 font-bold tabular-nums">
              ×{Math.max(1, combo)}
            </span>
          </div>
          <div className="inline-flex items-center gap-1" aria-label={`${lives} ${t.isotope.lives}`}>
            {[1, 2, 3].map((i) => (
              <Heart
                key={i}
                className={`w-4 h-4 ${
                  i <= lives ? 'text-rose-500 fill-rose-500' : 'text-slate-300 dark:text-slate-700'
                }`}
              />
            ))}
          </div>
          <div className="text-base font-bold text-amber-500 tabular-nums">{timeLeft}s</div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-slate-600 dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
            {t.isotope.targetHint} ²H · ⁴He · ¹⁰B · ¹²C
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
            {t.isotope.avoidHint} Na* · SF₆! · γ!
          </span>
        </div>

        <div className="relative h-[380px] sm:h-[420px] rounded-3xl border border-slate-200 dark:border-cyan-500/30 bg-gradient-to-br from-slate-100 via-white to-cyan-50 dark:from-slate-950 dark:via-slate-900 dark:to-cyan-950/60 overflow-hidden shadow-inner">
          {phase === 'playing' &&
            tokens.map((tok) => (
              <button
                key={tok.id}
                type="button"
                onClick={() => handleTapToken(tok)}
                style={{
                  left: `${tok.xPct}%`,
                  top: `${tok.yPct}%`,
                  borderColor: tok.accentHex,
                  boxShadow: `0 0 28px -4px ${tok.accentHex}`,
                }}
                className="absolute -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full border-2 bg-white/95 dark:bg-slate-900/95 flex flex-col items-center justify-center cursor-pointer transition-transform hover:scale-110 active:scale-95"
              >
                {tok.isTrap && <Flame className="w-3 h-3 text-rose-500 -mb-0.5" />}
                <span
                  style={{ color: tok.accentHex }}
                  className="font-display text-sm font-bold leading-none"
                >
                  {tok.symbol}
                </span>
              </button>
            ))}

          {(phase === 'idle' || phase === 'gameover') && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-white/70 dark:bg-slate-950/70 p-6 text-center">
              {phase === 'gameover' && (
                <div className="space-y-1">
                  <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                    {t.isotope.gameoverTitle}
                  </h3>
                  <p className="text-sm font-mono text-cyan-600 dark:text-cyan-300 font-bold">
                    {t.isotope.score}: {score} · Best: {Math.max(score, gamification.isotopeBestScore)}
                  </p>
                </div>
              )}
              <button
                type="button"
                onClick={startGame}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-bold shadow-lg cursor-pointer"
              >
                {phase === 'idle' ? <Play className="w-4 h-4" /> : <RotateCcw className="w-4 h-4" />}
                <span>{phase === 'idle' ? t.isotope.startBtn : t.replayBtn}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
