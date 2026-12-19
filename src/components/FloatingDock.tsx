import React from 'react';
import { Atom, BookOpen, FlaskConical, Gamepad2, Layers, Settings, Trophy } from 'lucide-react';
import type { Language, NavTab } from '../types/game';
import { getUiText } from '../data/i18n';
import { getArcadeText } from '../data/minigamesData';
import { soundEngine } from '../audio/SoundEngine';

interface FloatingDockProps {
  activeTab: NavTab;
  lang: Language;
  onChangeTab: (tab: NavTab) => void;
}

export const FloatingDock: React.FC<FloatingDockProps> = ({
  activeTab,
  lang,
  onChangeTab,
}) => {
  const t = getUiText(lang);
  const ta = getArcadeText(lang);

  const items: { id: NavTab; label: string; icon: React.ReactNode }[] = [
    { id: 'play', label: t.nav.play, icon: <FlaskConical className="w-4 h-4" /> },
    { id: 'levels', label: t.nav.levels, icon: <Layers className="w-4 h-4" /> },
    { id: 'arcade', label: ta.dockArcade, icon: <Gamepad2 className="w-4 h-4" /> },
    { id: 'trophies', label: ta.dockTrophies, icon: <Trophy className="w-4 h-4" /> },
    { id: 'periodic', label: t.nav.periodic, icon: <Atom className="w-4 h-4" /> },
    { id: 'guide', label: t.nav.guide, icon: <BookOpen className="w-4 h-4" /> },
    { id: 'settings', label: t.nav.settings, icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <nav
      aria-label="Navegación principal"
      className="fixed bottom-3 left-1/2 -translate-x-1/2 z-40 max-w-[96vw]"
    >
      <div className="glass-panel flex items-center gap-1 sm:gap-1.5 px-2 py-1.5 rounded-2xl border border-slate-300/80 dark:border-cyan-500/30 bg-white/88 dark:bg-slate-900/85 shadow-2xl">
        {items.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              data-testid={`dock-${item.id}`}
              aria-current={isActive ? 'page' : undefined}
              onClick={() => {
                soundEngine.play('click');
                onChangeTab(item.id);
              }}
              className={`group relative flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl text-xs font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-cyan-600 text-white shadow-[0_0_18px_-2px_rgba(6,182,212,0.7)]'
                  : 'text-slate-700 dark:text-slate-300 hover:text-cyan-700 dark:hover:text-cyan-300 hover:bg-cyan-500/10'
              }`}
            >
              {item.icon}
              <span className="hidden sm:inline">{item.label}</span>
              <span className="sr-only sm:hidden">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
