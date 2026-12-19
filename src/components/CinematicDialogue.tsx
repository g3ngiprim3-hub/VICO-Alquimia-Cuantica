import React, { useEffect, useState } from 'react';
import { Volume2, SkipForward, ChevronRight, Sparkles } from 'lucide-react';
import type { Language, LuxEmotion, StageInteractiveItemChoice } from '../types/game';
import { getUiText } from '../data/i18n';

interface CinematicDialogueProps {
  speaker: string;
  text: string;
  emotion: LuxEmotion;
  lang: Language;
  onReplayAudio: () => void;
  hasNextLine?: boolean;
  onNextLine?: () => void;
  onSkip?: () => void;
  rpgChoices?: StageInteractiveItemChoice[];
  onSelectRpgChoice?: (choice: StageInteractiveItemChoice) => void;
}

export const CinematicDialogue: React.FC<CinematicDialogueProps> = ({
  speaker,
  text,
  emotion,
  lang,
  onReplayAudio,
  hasNextLine = false,
  onNextLine,
  onSkip,
  rpgChoices,
  onSelectRpgChoice,
}) => {
  const t = getUiText(lang);
  const [revealedCount, setRevealedCount] = useState(text.length);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setRevealedCount(text.length);
      return;
    }

    setRevealedCount(0);
    let idx = 0;
    const interval = window.setInterval(() => {
      idx += 2;
      if (idx >= text.length) {
        setRevealedCount(text.length);
        window.clearInterval(interval);
      } else {
        setRevealedCount(idx);
      }
    }, 16);

    return () => window.clearInterval(interval);
  }, [text]);

  const isTyping = revealedCount < text.length;
  const displayedText = text.slice(0, revealedCount);

  const emotionTag =
    emotion === 'happy'
      ? 'text-emerald-300'
      : emotion === 'alert'
        ? 'text-amber-300'
        : emotion === 'shocked'
          ? 'text-rose-300'
          : emotion === 'sarcastic'
            ? 'text-amber-200'
            : 'text-cyan-300';

  return (
    <div className="relative flex flex-col gap-2.5 w-full rounded-xl border-2 border-slate-200/80 dark:border-cyan-300/75 bg-gradient-to-b from-[#0b1f54]/95 to-[#060d28]/95 text-slate-100 p-3.5 shadow-[inset_0_0_0_1px_rgba(34,211,238,0.35)]">
      {/* Classic Final Fantasy Corner Flourishes */}
      <span aria-hidden="true" className="pointer-events-none absolute top-1 left-1 w-2 h-2 border-t-2 border-l-2 border-cyan-300/90" />
      <span aria-hidden="true" className="pointer-events-none absolute top-1 right-1 w-2 h-2 border-t-2 border-r-2 border-cyan-300/90" />
      <span aria-hidden="true" className="pointer-events-none absolute bottom-1 left-1 w-2 h-2 border-b-2 border-l-2 border-cyan-300/90" />
      <span aria-hidden="true" className="pointer-events-none absolute bottom-1 right-1 w-2 h-2 border-b-2 border-r-2 border-cyan-300/90" />

      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="inline-block w-2 h-2 rounded-sm bg-amber-300 rotate-45" aria-hidden="true" />
          <span className={`font-bold tracking-wider uppercase ${emotionTag}`}>{speaker}</span>
          <span className="text-slate-400" aria-hidden="true">·</span>
          <span className="text-slate-300 capitalize">{emotion}</span>
        </div>

        <button
          type="button"
          onClick={onReplayAudio}
          aria-label={t.lab.repeatAudio}
          title={t.lab.repeatAudio}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-900/70 hover:bg-slate-800 border border-cyan-400/40 text-cyan-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Volume2 className="w-3.5 h-3.5" />
          <span>{t.lab.repeatAudio}</span>
        </button>
      </div>

      <p
        onClick={() => {
          if (isTyping) setRevealedCount(text.length);
        }}
        className="text-sm sm:text-[15px] leading-relaxed text-slate-50 min-h-[3.5rem] cursor-pointer"
      >
        {displayedText}
        {isTyping ? (
          <span className="inline-block w-1.5 h-4 ml-1 align-middle bg-amber-300 animate-pulse" />
        ) : (
          <span aria-hidden="true" className="inline-block ml-1.5 text-amber-300 text-xs animate-bounce">
            ▼
          </span>
        )}
      </p>

      {rpgChoices && rpgChoices.length > 0 && onSelectRpgChoice && (
        <div className="flex flex-wrap gap-2 pt-1 border-t border-cyan-400/25">
          {rpgChoices.map((ch) => (
            <button
              key={ch.id}
              type="button"
              data-testid={`rpg-choice-${ch.id}`}
              onClick={() => onSelectRpgChoice(ch)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500/20 hover:bg-amber-500/35 border border-amber-300/70 text-amber-100 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3 h-3 text-amber-300" />
              <span>{ch.label[lang]}</span>
            </button>
          ))}
        </div>
      )}

      {(hasNextLine || onSkip) && (
        <div className="flex items-center justify-end gap-2 pt-1">
          {onSkip && (
            <button
              type="button"
              onClick={onSkip}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800/80 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <SkipForward className="w-3.5 h-3.5" />
              <span>{t.lab.skipDialogue}</span>
            </button>
          )}
          {hasNextLine && onNextLine && (
            <button
              type="button"
              onClick={() => {
                if (isTyping) {
                  setRevealedCount(text.length);
                } else {
                  onNextLine();
                }
              }}
              className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>{t.lab.nextLine}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
};
