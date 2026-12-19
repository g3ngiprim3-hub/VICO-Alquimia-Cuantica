import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { HardDriveDownload, Moon, Sun, WifiOff } from 'lucide-react';
import type {
  AvatarId,
  AvatarPowerId,
  Language,
  LevelMeters,
  NavTab,
  ReactorSeverity,
  SaveState,
  VoiceProfileId,
  VoiceSettings,
} from './types/game';
import { getUiText } from './data/i18n';
import { getLevelById, LEVELS_DATA } from './data/levels';
import {
  STORAGE_KEY,
  computeUnlockedAchievements,
  createDefaultSaveState,
  validateSaveData,
} from './engine/simulation';
import { soundEngine } from './audio/SoundEngine';
import { voiceEngine } from './audio/VoiceEngine';
import { useOnlineStatus, usePWAInstall } from './hooks/usePWAInstall';
import { QuantumParticlesCanvas } from './components/QuantumParticlesCanvas';
import { LabPlayView } from './components/LabPlayView';
import { LevelsView } from './components/LevelsView';
import { PeriodicTableView } from './components/PeriodicTableView';
import { GuideManualView } from './components/GuideManualView';
import { SettingsView } from './components/SettingsView';
import { FloatingDock } from './components/FloatingDock';
import { FooterCredits } from './components/FooterCredits';

function loadInitialSave(): SaveState {
  if (typeof window === 'undefined') return createDefaultSaveState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultSaveState();
    const parsed = JSON.parse(raw);
    return validateSaveData(parsed) ?? createDefaultSaveState();
  } catch {
    return createDefaultSaveState();
  }
}

export default function App() {
  const [saveState, setSaveState] = useState<SaveState>(loadInitialSave);
  const [activeTab, setActiveTab] = useState<NavTab>('play');
  const [activeLevelId, setActiveLevelId] = useState<number>(() =>
    Math.min(saveState.highestUnlockedLevel, LEVELS_DATA.length),
  );
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [particleTempC, setParticleTempC] = useState<number>(-40);
  const [particleSeverity, setParticleSeverity] = useState<ReactorSeverity>('alert');
  const [burstKey, setBurstKey] = useState(0);

  const autostart = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('autostart') === '1';
  }, []);

  const isOnline = useOnlineStatus();
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [pwaHelpOpen, setPwaHelpOpen] = useState(false);

  const lang = saveState.language;
  const theme = saveState.theme;
  const t = getUiText(lang);
  const activeLevel = useMemo(() => getLevelById(activeLevelId), [activeLevelId]);

  // Persist saveState to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(saveState));
    } catch {
      // ignore quota errors
    }
  }, [saveState]);

  // Sync theme class & HTML lang attribute
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.lang = lang;
    document.body.dataset.state = activeTab === 'play' ? 'playing' : activeTab;
  }, [theme, lang, activeTab]);

  // Sync audio & voice engines
  useEffect(() => {
    soundEngine.setSfxEnabled(saveState.voice.sfxEnabled);
    soundEngine.setHumEnabled(saveState.voice.humEnabled);
    soundEngine.setMusicEnabled(saveState.voice.musicEnabled);
  }, [saveState.voice.sfxEnabled, saveState.voice.humEnabled, saveState.voice.musicEnabled]);

  useEffect(() => {
    return voiceEngine.onSpeakingChange(setIsSpeaking);
  }, []);

  const handleSetLanguage = (newLang: Language) => {
    soundEngine.play('click');
    voiceEngine.stop();
    setSaveState((prev) => ({ ...prev, language: newLang }));
  };

  const handleToggleTheme = () => {
    soundEngine.play('click');
    setSaveState((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  };

  const handleTelemetryChange = useCallback(
    (temperatureC: number, severity: ReactorSeverity) => {
      setParticleTempC(temperatureC);
      setParticleSeverity(severity);
    },
    [],
  );

  const handleLevelComplete = (levelId: number, finalMeters: LevelMeters) => {
    setSaveState((prev) => {
      const existing = prev.completedLevels[levelId];
      const bestIntegrity = Math.max(existing?.bestIntegrity ?? 0, finalMeters.integrityPct);
      const nextCompleted = {
        ...prev.completedLevels,
        [levelId]: {
          bestIntegrity,
          attempts: (existing?.attempts ?? 0) + 1,
        },
      };
      const isSecretLvl = levelId >= 100;
      const nextHighest = isSecretLvl
        ? prev.highestUnlockedLevel
        : Math.min(LEVELS_DATA.length, Math.max(prev.highestUnlockedLevel, levelId + 1));
      const achievements = computeUnlockedAchievements(
        { ...prev, completedLevels: nextCompleted },
        { levelIdCompleted: levelId, finalMeters },
      );

      return {
        ...prev,
        highestUnlockedLevel: nextHighest,
        completedLevels: nextCompleted,
        achievements,
      };
    });
  };

  const handleUnlockPower = (powerId: AvatarPowerId) => {
    setSaveState((prev) => {
      if (prev.unlockedPowers.includes(powerId)) return prev;
      return {
        ...prev,
        unlockedPowers: [...prev.unlockedPowers, powerId],
      };
    });
  };

  const handleSelectPower = (powerId: AvatarPowerId | null) => {
    setSaveState((prev) => ({
      ...prev,
      activePower: powerId,
    }));
  };

  const handleEnterSecretLevel = (secretLevelId: number) => {
    setSaveState((prev) => ({
      ...prev,
      unlockedSecretLevels: prev.unlockedSecretLevels.includes(secretLevelId)
        ? prev.unlockedSecretLevels
        : [...prev.unlockedSecretLevels, secretLevelId],
    }));
    setActiveLevelId(secretLevelId);
  };

  const handleTrapTriggered = () => {
    setSaveState((prev) => {
      const nextCount = prev.trapTriggersCount + 1;
      const achievements = computeUnlockedAchievements(prev, { trapTriggered: true });
      return {
        ...prev,
        trapTriggersCount: nextCount,
        achievements,
      };
    });
  };

  const handleInspectElement = (id: string) => {
    setSaveState((prev) => {
      if (prev.inspectedElementIds.includes(id)) return prev;
      const nextInspected = [...prev.inspectedElementIds, id];
      const achievements = computeUnlockedAchievements(prev, {
        inspectedElementIds: nextInspected,
      });
      return {
        ...prev,
        inspectedElementIds: nextInspected,
        achievements,
      };
    });
  };

  const handleUpdateVoice = (patch: Partial<VoiceSettings>) => {
    setSaveState((prev) => ({
      ...prev,
      voice: { ...prev.voice, ...patch },
    }));
  };

  const handleSelectVoiceProfile = (profileId: VoiceProfileId) => {
    setSaveState((prev) => ({
      ...prev,
      voice: {
        ...prev.voice,
        profileByLang: {
          ...prev.voice.profileByLang,
          [prev.language]: profileId,
        },
      },
    }));
  };

  const handleSelectAvatar = (avatarId: AvatarId) => {
    setSaveState((prev) => ({
      ...prev,
      selectedAvatarId: avatarId,
    }));
  };

  const handleChangeCallsign = (callsign: string) => {
    setSaveState((prev) => ({
      ...prev,
      playerCallsign: callsign.slice(0, 18),
    }));
  };

  const handleResetProgress = () => {
    voiceEngine.stop();
    const fresh = createDefaultSaveState();
    setSaveState(fresh);
    setActiveLevelId(1);
    setActiveTab('play');
  };

  return (
    <div className="min-h-screen relative bg-[#F4F7FB] dark:bg-[#050914] text-slate-900 dark:text-slate-100">
      {/* Real-time Quantum Particles Backdrop */}
      <QuantumParticlesCanvas
        temperatureC={particleTempC}
        severity={particleSeverity}
        theme={theme}
        burstKey={burstKey}
      />

      {/* Top Glass Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-cyan-500/20 bg-white/80 dark:bg-slate-950/75 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Brand Title */}
          <button
            type="button"
            onClick={() => setActiveTab('play')}
            className="flex items-center gap-2.5 text-left cursor-pointer whitespace-nowrap shrink-0"
          >
            <img
              src="/icon.svg"
              alt=""
              className="w-8 h-8 rounded-lg shrink-0"
            />
            <span className="font-display font-bold text-base sm:text-lg tracking-wide text-slate-900 dark:text-white">
              {t.appTitle}
              <span className="hidden md:inline font-sans font-medium text-xs text-cyan-700 dark:text-cyan-400 ml-2">
                {t.appSubtitle}
              </span>
            </span>
          </button>

          {/* Controls: Language Selector (ES/EN/ZH) + Dark/Light + PWA Install */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div
              role="group"
              aria-label="Language"
              className="flex items-center p-0.5 rounded-xl bg-slate-200/80 dark:bg-slate-800/80 border border-slate-300/60 dark:border-slate-700/60"
            >
              {(
                [
                  ['es', 'ES'],
                  ['en', 'EN'],
                  ['zh', '中文'],
                ] as const
              ).map(([code, label]) => (
                <button
                  key={code}
                  type="button"
                  data-testid={`lang-${code}`}
                  onClick={() => handleSetLanguage(code)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    lang === code
                      ? 'bg-white dark:bg-cyan-600 text-cyan-700 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <button
              type="button"
              data-testid="theme-toggle-btn"
              onClick={handleToggleTheme}
              aria-label={theme === 'dark' ? t.header.themeLight : t.header.themeDark}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/80 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-4 h-4 text-amber-400" />
                  <span className="hidden sm:inline">{t.header.themeLight}</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-sky-600" />
                  <span className="hidden sm:inline">{t.header.themeDark}</span>
                </>
              )}
            </button>

            {!isInstalled && (
              <button
                type="button"
                data-testid="pwa-install-btn"
                onClick={() => {
                  soundEngine.play('click');
                  if (isInstallable) {
                    void install();
                  } else {
                    setPwaHelpOpen(true);
                  }
                }}
                aria-label={t.header.installPwa}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-[11px] font-semibold cursor-pointer whitespace-nowrap shrink-0 shadow-sm"
              >
                <HardDriveDownload className="w-3.5 h-3.5" />
                <span className="hidden xs:inline sm:inline">{t.header.installPwa}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-24">
        {activeTab === 'play' && (
          <LabPlayView
            level={activeLevel}
            lang={lang}
            theme={theme}
            voiceSettings={saveState.voice}
            isSpeaking={isSpeaking}
            autostart={autostart}
            hasNextLevel={!activeLevel.isSecret && activeLevel.id < LEVELS_DATA.length}
            unlockedPowers={saveState.unlockedPowers}
            activePower={saveState.activePower}
            selectedAvatarId={saveState.selectedAvatarId ?? 'kael'}
            playerCallsign={saveState.playerCallsign ?? 'Kael-01'}
            onSelectAvatar={handleSelectAvatar}
            onChangeCallsign={handleChangeCallsign}
            onTelemetryChange={handleTelemetryChange}
            onBurst={() => setBurstKey((k) => k + 1)}
            onLevelComplete={handleLevelComplete}
            onTrapTriggered={handleTrapTriggered}
            onUnlockPower={handleUnlockPower}
            onSelectPower={handleSelectPower}
            onEnterSecretLevel={handleEnterSecretLevel}
            onGoNextLevel={() => {
              const next = Math.min(LEVELS_DATA.length, activeLevel.id + 1);
              setActiveLevelId(next);
            }}
            onGoLevels={() => setActiveTab('levels')}
          />
        )}

        {activeTab === 'levels' && (
          <LevelsView
            lang={lang}
            saveState={saveState}
            activeLevelId={activeLevelId}
            onSelectLevel={(id) => {
              setActiveLevelId(id);
              setActiveTab('play');
              window.scrollTo({ top: 0, behavior: 'auto' });
            }}
          />
        )}

        {activeTab === 'periodic' && (
          <PeriodicTableView
            lang={lang}
            onInspectElement={handleInspectElement}
          />
        )}

        {activeTab === 'guide' && (
          <GuideManualView lang={lang} saveState={saveState} />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            lang={lang}
            saveState={saveState}
            onUpdateVoice={handleUpdateVoice}
            onSelectVoiceProfile={handleSelectVoiceProfile}
            onImportSave={(imported) => {
              setSaveState(imported);
              setActiveLevelId(Math.min(imported.highestUnlockedLevel, LEVELS_DATA.length));
            }}
            onResetProgress={handleResetProgress}
          />
        )}

        <FooterCredits lang={lang} />
      </main>

      {/* Offline Status Indicator */}
      {!isOnline && (
        <div className="fixed top-20 right-4 z-40 flex items-center gap-2 rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-semibold text-white shadow-lg">
          <WifiOff className="w-3.5 h-3.5" />
          <span>{t.header.offlineBadge}</span>
        </div>
      )}

      {/* Compact PWA Install Help Modal (iOS / Desktop Fallback) */}
      {pwaHelpOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.header.installPwa}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4"
          onClick={() => setPwaHelpOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-cyan-500/40 bg-white dark:bg-slate-900 p-5 shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 text-cyan-600 dark:text-cyan-300 font-bold text-sm">
              <HardDriveDownload className="w-4 h-4 shrink-0" />
              <span>{isIOS ? t.settings.iosTitle : t.header.installPwa}</span>
            </div>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 whitespace-pre-line">
              {isIOS
                ? t.settings.iosSteps
                : lang === 'es'
                  ? '1. Abre el menú de tu navegador (Chrome / Edge / Safari).\n2. Pulsa "Instalar aplicación" o "Añadir a pantalla de inicio" para jugar offline en pantalla completa.'
                  : lang === 'zh'
                    ? '1. 打开浏览器右上角菜单（Chrome / Edge / Safari）。\n2. 选择“安装应用”或“添加到主屏幕”，即可全屏离线畅玩。'
                    : '1. Open your browser menu (Chrome / Edge / Safari).\n2. Choose "Install app" or "Add to Home Screen" to launch offline in standalone mode.'}
            </p>
            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setPwaHelpOpen(false)}
                className="px-3 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold cursor-pointer"
              >
                {t.settings.close}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Console Navigation Dock */}
      <FloatingDock activeTab={activeTab} lang={lang} onChangeTab={setActiveTab} />
    </div>
  );
}
