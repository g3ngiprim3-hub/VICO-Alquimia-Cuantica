import React from 'react';
import { CheckCircle2, Lock, Play, RotateCcw } from 'lucide-react';
import type { Language, SaveState } from '../types/game';
import { LEVELS_DATA, SECRET_LEVELS_DATA } from '../data/levels';
import { getUiText } from '../data/i18n';
import { soundEngine } from '../audio/SoundEngine';

interface LevelsViewProps {
  lang: Language;
  saveState: SaveState;
  activeLevelId: number;
  onSelectLevel: (levelId: number) => void;
}

export const LevelsView: React.FC<LevelsViewProps> = ({
  lang,
  saveState,
  activeLevelId,
  onSelectLevel,
}) => {
  const t = getUiText(lang);

  return (
    <section aria-label={t.levels.title} className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white text-balance">
          {t.levels.title}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
          {t.levels.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {LEVELS_DATA.map((lvl) => {
          const unlocked = lvl.id <= saveState.highestUnlockedLevel;
          const record = saveState.completedLevels[lvl.id];
          const isCompleted = Boolean(record);
          const isActive = lvl.id === activeLevelId;

          return (
            <article
              key={lvl.id}
              className={`glass-panel rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-all ${
                !unlocked
                  ? 'border-slate-200/70 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/45 opacity-75'
                  : isActive
                    ? 'border-cyan-500/70 bg-white/85 dark:bg-slate-900/80 shadow-lg'
                    : 'border-slate-200/90 dark:border-slate-700/70 bg-white/80 dark:bg-slate-900/70 hover:border-cyan-400/60'
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs font-mono">
                  <span className="text-slate-500 dark:text-slate-400">
                    {lvl.code} · {t.lab.sectorPrefix} {lvl.id}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 font-semibold ${
                      isCompleted
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : unlocked
                          ? 'text-cyan-700 dark:text-cyan-300'
                          : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {isCompleted ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{t.levels.completed}</span>
                      </>
                    ) : unlocked ? (
                      <span>{t.levels.unlocked}</span>
                    ) : (
                      <>
                        <Lock className="w-3.5 h-3.5" />
                        <span>{t.levels.locked}</span>
                      </>
                    )}
                  </span>
                </div>

                <h2 className="text-lg font-bold text-slate-900 dark:text-white leading-snug">
                  {lvl.title[lang]}
                </h2>

                <div className="text-xs font-medium text-cyan-700 dark:text-cyan-300">
                  {lvl.concept[lang]}
                </div>

                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {lvl.situation[lang]}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3">
                <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  {record ? (
                    <span>
                      {t.levels.bestIntegrity}: {record.bestIntegrity}%
                    </span>
                  ) : (
                    <span>{lvl.targetConditionLabel[lang]}</span>
                  )}
                </div>

                <button
                  type="button"
                  disabled={!unlocked}
                  onClick={() => {
                    soundEngine.play('click');
                    onSelectLevel(lvl.id);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-300 dark:disabled:bg-slate-800 text-white disabled:text-slate-500 transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap shrink-0"
                >
                  {isCompleted ? <RotateCcw className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{isCompleted ? t.levels.replaySector : t.levels.playSector}</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Discovered Secret Chambers behind Blast Doors */}
      {saveState.unlockedSecretLevels.length > 0 && (
        <div className="pt-4 space-y-3 border-t border-slate-200/80 dark:border-slate-800">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-amber-600 dark:text-amber-300">
              {t.levels.secretChambersTitle}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {t.levels.secretChambersSub}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {SECRET_LEVELS_DATA.filter((s) => saveState.unlockedSecretLevels.includes(s.id)).map((sec) => {
              const record = saveState.completedLevels[sec.id];
              const isDone = Boolean(record);
              return (
                <article
                  key={sec.id}
                  className="glass-panel rounded-2xl border border-amber-500/45 bg-white/85 dark:bg-slate-900/80 p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-mono text-amber-600 dark:text-amber-300">
                      <span>{sec.code}</span>
                      <span>{isDone ? t.levels.completed : t.levels.unlocked}</span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {sec.title[lang]}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                      {sec.situation[lang]}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.play('door');
                      onSelectLevel(sec.id);
                    }}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-amber-600 hover:bg-amber-500 text-white cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>{isDone ? t.levels.replaySector : t.levels.playSector}</span>
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      )}

      <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
        {t.levels.extensibleNote}
      </p>
    </section>
  );
};
