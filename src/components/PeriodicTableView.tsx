import React, { useMemo, useState } from 'react';
import { Atom, AlertOctagon, Wrench, Sparkles } from 'lucide-react';
import type { ElementItem, Language } from '../types/game';
import { ELEMENTS_CATALOG } from '../data/elements';
import { getUiText } from '../data/i18n';
import { soundEngine } from '../audio/SoundEngine';

interface PeriodicTableViewProps {
  lang: Language;
  onInspectElement: (id: string) => void;
}

export const PeriodicTableView: React.FC<PeriodicTableViewProps> = ({
  lang,
  onInspectElement,
}) => {
  const t = getUiText(lang);
  const [filter, setFilter] = useState<'all' | 'element' | 'compound' | 'tool'>('all');
  const [selected, setSelected] = useState<ElementItem>(ELEMENTS_CATALOG[0]);

  const filteredItems = useMemo(() => {
    if (filter === 'all') return ELEMENTS_CATALOG;
    return ELEMENTS_CATALOG.filter((item) => item.kind === filter);
  }, [filter]);

  const handleSelect = (item: ElementItem) => {
    soundEngine.play('click');
    setSelected(item);
    onInspectElement(item.id);
  };

  return (
    <section aria-label={t.periodic.title} className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white text-balance">
            {t.periodic.title}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
            {t.periodic.subtitle}
          </p>
        </div>

        <div
          role="tablist"
          aria-label={t.periodic.title}
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-200/80 dark:bg-slate-800/80 border border-slate-300/60 dark:border-slate-700/60 self-start"
        >
          {(
            [
              ['all', t.periodic.filterAll],
              ['element', t.periodic.filterElements],
              ['compound', t.periodic.filterCompounds],
              ['tool', t.periodic.filterTools],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={filter === key}
              onClick={() => {
                soundEngine.play('click');
                setFilter(key);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                filter === key
                  ? 'bg-white dark:bg-slate-900 text-cyan-700 dark:text-cyan-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Interactive Element Grid */}
        <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
          {filteredItems.map((item) => {
            const isSelected = selected.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                data-testid={`periodic-card-${item.id}`}
                onClick={() => handleSelect(item)}
                className={`glass-panel rounded-xl border p-3 text-left transition-all cursor-pointer flex flex-col justify-between gap-2 min-h-[104px] ${
                  isSelected
                    ? 'border-cyan-500 bg-cyan-500/15 dark:bg-cyan-500/20 shadow-md'
                    : 'border-slate-200/90 dark:border-slate-700/70 bg-white/80 dark:bg-slate-900/70 hover:border-cyan-400/60'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  <span>{item.atomicNumber !== null ? `Z=${item.atomicNumber}` : item.kind.toUpperCase()}</span>
                  {item.kind === 'tool' && <Wrench className="w-3.5 h-3.5 text-amber-500" />}
                </div>
                <div className="text-xl font-mono font-bold text-slate-900 dark:text-cyan-200">
                  {item.symbol}
                </div>
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">
                  {item.name[lang]}
                </div>
              </button>
            );
          })}
        </div>

        {/* Detailed Scientific Inspector */}
        <aside className="lg:col-span-5 glass-panel rounded-2xl border border-slate-200/90 dark:border-cyan-500/25 bg-white/85 dark:bg-slate-900/80 p-5 space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-cyan-600/15 dark:bg-cyan-500/20 border border-cyan-500/40 flex flex-col items-center justify-center shrink-0">
              <span className="text-xl font-mono font-bold text-cyan-700 dark:text-cyan-300">
                {selected.symbol}
              </span>
              {selected.atomicNumber !== null && (
                <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                  #{selected.atomicNumber}
                </span>
              )}
            </div>
            <div>
              <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                {selected.state[lang]}
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {selected.name[lang]}
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            {selected.molarMass && (
              <div className="rounded-xl bg-slate-100/80 dark:bg-slate-800/70 p-3">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {t.periodic.molarMass}
                </div>
                <div className="text-sm font-mono font-semibold text-slate-900 dark:text-white mt-0.5">
                  {selected.molarMass}
                </div>
              </div>
            )}
            {selected.meltingPointC !== undefined && (
              <div className="rounded-xl bg-slate-100/80 dark:bg-slate-800/70 p-3">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {t.periodic.meltingPoint}
                </div>
                <div className="text-sm font-mono font-semibold text-slate-900 dark:text-white mt-0.5">
                  {selected.meltingPointC}°C
                </div>
              </div>
            )}
          </div>

          <div className="space-y-3 pt-1">
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
                <AlertOctagon className="w-3.5 h-3.5" />
                <span>{t.periodic.hazardLabel}</span>
              </div>
              <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                {selected.hazard[lang]}
              </p>
            </div>

            <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-3.5 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-cyan-700 dark:text-cyan-300">
                {selected.kind === 'tool' ? (
                  <Sparkles className="w-3.5 h-3.5" />
                ) : (
                  <Atom className="w-3.5 h-3.5" />
                )}
                <span>{t.periodic.realUseLabel}</span>
              </div>
              <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                {selected.realUse[lang]}
              </p>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
};
