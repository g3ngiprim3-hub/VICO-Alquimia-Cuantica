import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Play, RotateCcw, Zap } from 'lucide-react';
import type { GamificationState, Language } from '../../types/game';
import { getArcadeText } from '../../data/minigamesData';
import { appendSequenceStep } from '../../engine/minigamesEngine';
import { soundEngine } from '../../audio/SoundEngine';

interface SequenceGameViewProps {
  lang: Language;
  gamification: GamificationState;
  onBack: () => void;
  onRecordSequenceResult: (params: { roundReached: number; score: number; xpEarned: number }) => void;
}

const PAD_CONFIG = [
  { id: 0, color: '#22d3ee', freq: 330, ring: 'shadow-[0_0_45px_8px_rgba(34,211,238,0.65)]' },
  { id: 1, color: '#f59e0b', freq: 392, ring: 'shadow-[0_0_45px_8px_rgba(245,158,11,0.65)]' },
  { id: 2, color: '#10b981', freq: 494, ring: 'shadow-[0_0_45px_8px_rgba(16,185,129,0.65)]' },
  { id: 3, color: '#a855f7', freq: 587, ring: 'shadow-[0_0_45px_8px_rgba(168,85,247,0.65)]' },
] as const;

function playTone(freq: number) {
  try {
    const AudioCtx = window.AudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.28);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.3);
    window.setTimeout(() => void ctx.close(), 360);
  } catch {
    // ignore audio block
  }
}

export const SequenceGameView: React.FC<SequenceGameViewProps> = ({
  lang,
  gamification,
  onBack,
  onRecordSequenceResult,
}) => {
  const t = getArcadeText(lang);
  const [phase, setPhase] = useState<'idle' | 'watch' | 'input' | 'gameover'>('idle');
  const [sequence, setSequence] = useState<number[]>([]);
  const [inputIndex, setInputIndex] = useState(0);
  const [activePad, setActivePad] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const playSequence = useCallback(
    (seq: number[]) => {
      clearTimers();
      setPhase('watch');
      setInputIndex(0);
      const stepDelay = Math.max(360, 620 - seq.length * 18);

      seq.forEach((padId, i) => {
        const tOn = window.setTimeout(() => {
          setActivePad(padId);
          playTone(PAD_CONFIG[padId].freq);
        }, 320 + i * stepDelay);
        const tOff = window.setTimeout(() => {
          setActivePad(null);
        }, 320 + i * stepDelay + Math.round(stepDelay * 0.62));
        timersRef.current.push(tOn, tOff);
      });

      const tDone = window.setTimeout(() => {
        setPhase('input');
      }, 380 + seq.length * stepDelay);
      timersRef.current.push(tDone);
    },
    [clearTimers],
  );

  const startGame = () => {
    soundEngine.play('powerup');
    setScore(0);
    const initial = appendSequenceStep([], 4);
    setSequence(initial);
    playSequence(initial);
  };

  const handlePadPress = (padId: number) => {
    if (phase !== 'input') return;
    setActivePad(padId);
    playTone(PAD_CONFIG[padId].freq);
    const tOff = window.setTimeout(() => setActivePad(null), 200);
    timersRef.current.push(tOff);

    if (sequence[inputIndex] !== padId) {
      soundEngine.play('alarm');
      clearTimers();
      setPhase('gameover');
      const roundsCleared = Math.max(0, sequence.length - 1);
      onRecordSequenceResult({
        roundReached: roundsCleared,
        score,
        xpEarned: roundsCleared * 35 + Math.round(score * 0.5),
      });
      return;
    }

    const nextIdx = inputIndex + 1;
    setScore((s) => s + 25);

    if (nextIdx >= sequence.length) {
      const nextSeq = appendSequenceStep(sequence, 4);
      setSequence(nextSeq);
      soundEngine.play('bubble');
      const tNext = window.setTimeout(() => playSequence(nextSeq), 520);
      timersRef.current.push(tNext);
    } else {
      setInputIndex(nextIdx);
    }
  };

  return (
    <section className="space-y-6" aria-label={t.sequence.title}>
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
            {t.sequence.title}
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300">{t.sequence.subtitle}</p>
        </div>
      </div>

      <div className="max-w-xl mx-auto space-y-5">
        <div className="glass-panel rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white/80 dark:bg-slate-900/80 px-5 py-3 flex items-center justify-between font-mono text-xs">
          <div>
            <span className="text-slate-500 mr-1.5">{t.sequence.round}</span>
            <span className="text-base font-bold text-slate-900 dark:text-white tabular-nums">
              {sequence.length}
            </span>
          </div>
          <div className="font-sans font-bold text-cyan-600 dark:text-cyan-300">
            {phase === 'watch'
              ? t.sequence.watchPhase
              : phase === 'input'
                ? t.sequence.yourTurn
                : phase === 'gameover'
                  ? t.sequence.gameoverTitle
                  : t.sequence.title}
          </div>
          <div>
            <span className="text-slate-500 mr-1.5">{t.sequence.bestRound}</span>
            <span className="text-base font-bold text-amber-500 tabular-nums">
              {gamification.sequenceBestRound}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {PAD_CONFIG.map((pad) => {
            const lit = activePad === pad.id;
            return (
              <button
                key={pad.id}
                type="button"
                data-testid={`sequence-pad-${pad.id}`}
                disabled={phase !== 'input'}
                onClick={() => handlePadPress(pad.id)}
                style={{
                  borderColor: lit ? pad.color : `${pad.color}55`,
                  backgroundColor: lit ? `${pad.color}38` : `${pad.color}14`,
                }}
                className={`h-36 sm:h-40 rounded-3xl border-2 flex flex-col items-center justify-center gap-2 transition-all duration-150 cursor-pointer disabled:cursor-default ${
                  lit ? `${pad.ring} scale-[1.03]` : 'hover:scale-[1.01]'
                }`}
              >
                <Zap className="w-8 h-8" style={{ color: pad.color }} />
                <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                  {t.sequence.pads[pad.id]}
                </span>
              </button>
            );
          })}
        </div>

        {(phase === 'idle' || phase === 'gameover') && (
          <div className="text-center space-y-3 pt-1">
            {phase === 'gameover' && (
              <p className="text-sm font-mono font-bold text-slate-700 dark:text-slate-200">
                {t.sequence.score}: {score} · {t.sequence.round}: {Math.max(0, sequence.length - 1)}
              </p>
            )}
            <button
              type="button"
              onClick={startGame}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-bold shadow-lg cursor-pointer"
            >
              {phase === 'idle' ? <Play className="w-4 h-4" /> : <RotateCcw className="w-4 h-4" />}
              <span>{phase === 'idle' ? t.sequence.startBtn : t.replayBtn}</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
