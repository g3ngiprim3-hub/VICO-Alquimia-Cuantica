import React, { useRef, useState } from 'react';
import {
  Download,
  HardDriveDownload,
  KeyRound,
  RotateCcw,
  Square,
  Upload,
  Volume2,
} from 'lucide-react';
import type { Language, SaveState, VoiceProfileId, VoiceSettings } from '../types/game';
import { getUiText } from '../data/i18n';
import { VOICE_PROFILES, voiceEngine } from '../audio/VoiceEngine';
import { soundEngine } from '../audio/SoundEngine';
import { validateSaveData } from '../engine/simulation';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface SettingsViewProps {
  lang: Language;
  saveState: SaveState;
  onUpdateVoice: (patch: Partial<VoiceSettings>) => void;
  onSelectVoiceProfile: (profileId: VoiceProfileId) => void;
  onImportSave: (newState: SaveState) => void;
  onResetProgress: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  lang,
  saveState,
  onUpdateVoice,
  onSelectVoiceProfile,
  onImportSave,
  onResetProgress,
}) => {
  const t = getUiText(lang);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);

  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const activeProfile = saveState.voice.profileByLang[lang] ?? 'lux_standard';

  const handleExport = () => {
    soundEngine.play('click');
    const blob = new Blob([JSON.stringify(saveState, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nucleo-cero-save-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const validated = validateSaveData(parsed);
      if (validated) {
        onImportSave(validated);
        setStatusMessage(t.settings.importSuccess);
      } else {
        setStatusMessage(t.settings.importError);
      }
    } catch {
      setStatusMessage(t.settings.importError);
    }
    e.target.value = '';
  };

  return (
    <section aria-label={t.settings.title} className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white text-balance">
          {t.settings.title}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
          {t.settings.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Audio Engine Panel */}
        <div className="glass-panel rounded-2xl border border-slate-200/90 dark:border-slate-700/70 bg-white/80 dark:bg-slate-900/75 p-5 space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            {t.settings.audioSection}
          </h2>

          <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-100/80 dark:bg-slate-800/60 cursor-pointer">
            <span className="text-sm text-slate-700 dark:text-slate-200">
              {t.settings.sfxLabel}
            </span>
            <input
              type="checkbox"
              checked={saveState.voice.sfxEnabled}
              onChange={(e) => {
                onUpdateVoice({ sfxEnabled: e.target.checked });
                if (e.target.checked) soundEngine.play('click');
              }}
              className="w-4 h-4 accent-cyan-500"
            />
          </label>

          <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-100/80 dark:bg-slate-800/60 cursor-pointer">
            <span className="text-sm text-slate-700 dark:text-slate-200">
              {t.settings.humLabel}
            </span>
            <input
              type="checkbox"
              checked={saveState.voice.humEnabled}
              onChange={(e) => {
                onUpdateVoice({ humEnabled: e.target.checked });
              }}
              className="w-4 h-4 accent-cyan-500"
            />
          </label>

          <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-100/80 dark:bg-slate-800/60 cursor-pointer">
            <span className="text-sm text-slate-700 dark:text-slate-200">
              {t.settings.musicLabel}
            </span>
            <input
              type="checkbox"
              data-testid="music-toggle-checkbox"
              checked={saveState.voice.musicEnabled}
              onChange={(e) => {
                onUpdateVoice({ musicEnabled: e.target.checked });
                if (e.target.checked) soundEngine.play('click');
              }}
              className="w-4 h-4 accent-cyan-500"
            />
          </label>

          {/* Persistence & JSON Export/Import */}
          <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 space-y-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {t.settings.persistenceSection}
            </h2>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 cursor-pointer transition-colors"
              >
                <Download className="w-4 h-4 text-cyan-500" />
                <span>{t.settings.exportJson}</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 cursor-pointer transition-colors"
              >
                <Upload className="w-4 h-4 text-cyan-500" />
                <span>{t.settings.importJson}</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleImportFile}
                className="hidden"
              />
            </div>

            {statusMessage && (
              <p className="text-xs font-medium text-cyan-700 dark:text-cyan-300">
                {statusMessage}
              </p>
            )}

            <div className="pt-1">
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-rose-500/40 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 text-xs font-semibold cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t.settings.resetProgress}</span>
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-2 p-3 rounded-xl border border-rose-500/40 bg-rose-500/10">
                  <span className="text-xs font-semibold text-rose-700 dark:text-rose-300">
                    {t.settings.resetConfirm}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onResetProgress();
                      setConfirmReset(false);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    {t.settings.resetYes}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer"
                  >
                    {t.settings.resetNo}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* PWA Install Section */}
          {!isInstalled && (isInstallable || isIOS) && (
            <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 space-y-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {t.settings.pwaSection}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300">{t.settings.pwaReady}</p>
              <button
                type="button"
                onClick={() => {
                  if (isInstallable) {
                    void install();
                  } else if (isIOS) {
                    setShowIosGuide(true);
                  }
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold cursor-pointer"
              >
                <HardDriveDownload className="w-4 h-4" />
                <span>{t.header.installPwa}</span>
              </button>
            </div>
          )}
        </div>

        {/* Voice Engine (5 Profiles per Language) */}
        <div className="glass-panel rounded-2xl border border-slate-200/90 dark:border-slate-700/70 bg-white/80 dark:bg-slate-900/75 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {t.settings.voiceSection}
            </h2>
            <input
              type="checkbox"
              aria-label={t.settings.ttsLabel}
              checked={saveState.voice.ttsEnabled}
              onChange={(e) => onUpdateVoice({ ttsEnabled: e.target.checked })}
              className="w-4 h-4 accent-cyan-500"
            />
          </div>

          <div className="space-y-2">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {t.settings.profileLabel} ({lang.toUpperCase()})
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {VOICE_PROFILES.map((prof) => {
                const selected = activeProfile === prof.id;
                return (
                  <button
                    key={prof.id}
                    type="button"
                    data-testid={`voice-profile-${prof.id}`}
                    onClick={() => {
                      soundEngine.play('click');
                      onSelectVoiceProfile(prof.id);
                    }}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      selected
                        ? 'border-cyan-500 bg-cyan-500/15 dark:bg-cyan-500/20 text-slate-900 dark:text-white'
                        : 'border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-800/50 text-slate-700 dark:text-slate-200 hover:border-cyan-400/50'
                    }`}
                  >
                    <div className="text-xs font-bold">{prof.name[lang]}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {prof.subtitle[lang]}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sliders: Rate, Pitch, Volume */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <div className="rounded-xl bg-slate-100/80 dark:bg-slate-800/60 p-3">
              <div className="flex justify-between text-xs mb-1">
                <label htmlFor="voice-rate" className="text-slate-700 dark:text-slate-200 font-medium">
                  {t.settings.rateLabel}
                </label>
                <span className="font-mono text-cyan-700 dark:text-cyan-300">
                  {saveState.voice.rate.toFixed(2)}x
                </span>
              </div>
              <input
                id="voice-rate"
                type="range"
                min={0.6}
                max={1.6}
                step={0.05}
                value={saveState.voice.rate}
                onChange={(e) => onUpdateVoice({ rate: Number(e.target.value) })}
                className="w-full accent-cyan-500"
              />
            </div>

            <div className="rounded-xl bg-slate-100/80 dark:bg-slate-800/60 p-3">
              <div className="flex justify-between text-xs mb-1">
                <label htmlFor="voice-pitch" className="text-slate-700 dark:text-slate-200 font-medium">
                  {t.settings.pitchLabel}
                </label>
                <span className="font-mono text-cyan-700 dark:text-cyan-300">
                  {saveState.voice.pitch.toFixed(2)}
                </span>
              </div>
              <input
                id="voice-pitch"
                type="range"
                min={0.5}
                max={1.6}
                step={0.05}
                value={saveState.voice.pitch}
                onChange={(e) => onUpdateVoice({ pitch: Number(e.target.value) })}
                className="w-full accent-cyan-500"
              />
            </div>

            <div className="rounded-xl bg-slate-100/80 dark:bg-slate-800/60 p-3">
              <div className="flex justify-between text-xs mb-1">
                <label htmlFor="voice-volume" className="text-slate-700 dark:text-slate-200 font-medium">
                  {t.settings.volumeLabel}
                </label>
                <span className="font-mono text-cyan-700 dark:text-cyan-300">
                  {Math.round(saveState.voice.volume * 100)}%
                </span>
              </div>
              <input
                id="voice-volume"
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={saveState.voice.volume}
                onChange={(e) => onUpdateVoice({ volume: Number(e.target.value) })}
                className="w-full accent-cyan-500"
              />
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              data-testid="test-voice-btn"
              onClick={() => voiceEngine.speakProfileSample(lang, saveState.voice)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold cursor-pointer transition-colors"
            >
              <Volume2 className="w-4 h-4" />
              <span>{t.settings.testVoiceBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => voiceEngine.stop()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer transition-colors"
            >
              <Square className="w-3.5 h-3.5" />
              <span>{t.settings.stopVoiceBtn}</span>
            </button>
          </div>

          {/* Optional BYOK Neural Voice API Key */}
          <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 space-y-1.5">
            <label
              htmlFor="byok-voice-key"
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              <KeyRound className="w-3.5 h-3.5 text-cyan-500" />
              <span>{t.settings.byokLabel}</span>
            </label>
            <input
              id="byok-voice-key"
              type="password"
              value={saveState.voice.byokVoiceApiKey}
              onChange={(e) => onUpdateVoice({ byokVoiceApiKey: e.target.value })}
              placeholder={t.settings.byokPlaceholder}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950/70 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
            />
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {t.settings.byokHint}
            </p>
          </div>
        </div>
      </div>

      {showIosGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-6 space-y-3 shadow-xl">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {t.settings.iosTitle}
            </h3>
            <p className="text-xs whitespace-pre-line text-slate-600 dark:text-slate-300 leading-relaxed">
              {t.settings.iosSteps}
            </p>
            <button
              type="button"
              onClick={() => setShowIosGuide(false)}
              className="w-full py-2 rounded-xl bg-cyan-600 text-white text-xs font-semibold cursor-pointer"
            >
              {t.settings.close}
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
