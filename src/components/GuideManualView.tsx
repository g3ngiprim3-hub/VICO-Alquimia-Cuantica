import React, { useState } from 'react';
import { Atom, Award, BookOpen, FlaskConical, Flame, ShieldCheck, Trophy, Zap } from 'lucide-react';
import type { AchievementDef, Language, SaveState } from '../types/game';
import { getUiText } from '../data/i18n';
import { ELEMENTS_CATALOG } from '../data/elements';
import { LEVELS_DATA } from '../data/levels';
import { ACHIEVEMENTS_CATALOG } from '../data/achievements';
import { soundEngine } from '../audio/SoundEngine';

interface GuideManualViewProps {
  lang: Language;
  saveState: SaveState;
}

type GuideTab = 'survival' | 'encyclopedia' | 'glossary' | 'achievements';

export const GuideManualView: React.FC<GuideManualViewProps> = ({ lang, saveState }) => {
  const t = getUiText(lang);
  const [activeTab, setActiveTab] = useState<GuideTab>('survival');

  const achievementIcon = (iconName: AchievementDef['iconName']) => {
    switch (iconName) {
      case 'shield':
        return <ShieldCheck className="w-5 h-5" />;
      case 'flask':
        return <FlaskConical className="w-5 h-5" />;
      case 'flame':
        return <Flame className="w-5 h-5" />;
      case 'book':
        return <BookOpen className="w-5 h-5" />;
      case 'zap':
        return <Zap className="w-5 h-5" />;
      case 'atom':
        return <Atom className="w-5 h-5" />;
      case 'award':
        return <Award className="w-5 h-5" />;
      case 'trophy':
      default:
        return <Trophy className="w-5 h-5" />;
    }
  };

  return (
    <section aria-label={t.guide.title} className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white text-balance">
          {t.guide.title}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
          {t.guide.subtitle}
        </p>
      </div>

      {/* 4 Guide Tabs */}
      <div
        role="tablist"
        aria-label={t.guide.title}
        className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-slate-200/80 dark:bg-slate-800/80 border border-slate-300/60 dark:border-slate-700/60 w-fit"
      >
        {(
          [
            ['survival', t.guide.tabs.survival],
            ['encyclopedia', t.guide.tabs.encyclopedia],
            ['glossary', t.guide.tabs.glossary],
            ['achievements', t.guide.tabs.achievements],
          ] as const
        ).map(([tabKey, label]) => (
          <button
            key={tabKey}
            type="button"
            role="tab"
            data-testid={`guide-tab-${tabKey}`}
            aria-selected={activeTab === tabKey}
            onClick={() => {
              soundEngine.play('click');
              setActiveTab(tabKey);
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === tabKey
                ? 'bg-white dark:bg-slate-900 text-cyan-700 dark:text-cyan-300 shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Tab 1: Survival Manual */}
      {activeTab === 'survival' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {t.guide.survivalSections.map((sec, idx) => (
            <article
              key={idx}
              className="glass-panel rounded-2xl border border-slate-200/90 dark:border-slate-700/70 bg-white/80 dark:bg-slate-900/75 p-5 space-y-2.5"
            >
              <h2 className="text-base font-bold text-slate-900 dark:text-white">{sec.title}</h2>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {sec.body}
              </p>
            </article>
          ))}
        </div>
      )}

      {/* Tab 2: 10-Level Encyclopedia + Quick Element Encyclopedia */}
      {activeTab === 'encyclopedia' && (
        <div className="space-y-6">
          <div className="space-y-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {t.guide.levelsEncyclopediaTitle}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {LEVELS_DATA.map((lvl) => (
                <article
                  key={lvl.id}
                  className="glass-panel rounded-2xl border border-slate-200/90 dark:border-slate-700/70 bg-white/80 dark:bg-slate-900/75 p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-mono">
                    <span className="text-cyan-700 dark:text-cyan-300 font-semibold">
                      {lvl.code} · {lvl.concept[lang]}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {lvl.targetConditionLabel[lang]}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {lvl.title[lang]}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {lvl.debriefing.scientificPrinciple[lang]}
                  </p>
                  {lvl.debriefing.formula && (
                    <div className="text-[11px] font-mono text-cyan-700 dark:text-cyan-300 pt-1 border-t border-slate-200/70 dark:border-slate-800">
                      {lvl.debriefing.formula}
                    </div>
                  )}
                </article>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {t.guide.elementsCatalogTitle}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {ELEMENTS_CATALOG.map((el) => (
                <article
                  key={el.id}
                  className="glass-panel rounded-2xl border border-slate-200/90 dark:border-slate-700/70 bg-white/80 dark:bg-slate-900/75 p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="w-9 h-9 rounded-lg bg-cyan-600/15 text-cyan-700 dark:text-cyan-300 font-mono text-xs font-bold flex items-center justify-center">
                        {el.symbol}
                      </span>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                          {el.name[lang]}
                        </h3>
                        <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                          {el.atomicNumber ? `Z=${el.atomicNumber} · ` : ''}
                          {el.state[lang]}
                        </div>
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-amber-700 dark:text-amber-300 leading-relaxed">
                    {el.hazard[lang]}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {el.realUse[lang]}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Scientific Glossary */}
      {activeTab === 'glossary' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {t.guide.glossaryItems.map((item, idx) => (
            <article
              key={idx}
              className="glass-panel rounded-2xl border border-slate-200/90 dark:border-slate-700/70 bg-white/80 dark:bg-slate-900/75 p-5 space-y-1.5"
            >
              <h2 className="text-base font-bold text-cyan-700 dark:text-cyan-300">
                {item.term}
              </h2>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {item.definition}
              </p>
            </article>
          ))}
        </div>
      )}

      {/* Tab 4: Achievements Table */}
      {activeTab === 'achievements' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ACHIEVEMENTS_CATALOG.map((ach) => {
            const unlocked = saveState.achievements.includes(ach.id);
            return (
              <article
                key={ach.id}
                className={`glass-panel rounded-2xl border p-5 flex items-start gap-4 transition-all ${
                  unlocked
                    ? 'border-emerald-500/60 bg-emerald-500/10 dark:bg-emerald-500/15'
                    : 'border-slate-200/90 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 opacity-75'
                }`}
              >
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                    unlocked
                      ? 'bg-emerald-500 text-white'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {achievementIcon(ach.iconName)}
                </div>
                <div className="space-y-1 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                      {ach.title[lang]}
                    </h2>
                    <span
                      className={`text-[11px] font-mono font-semibold ${
                        unlocked
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {unlocked ? t.guide.unlockedLabel : t.guide.lockedLabel}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {ach.description[lang]}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
