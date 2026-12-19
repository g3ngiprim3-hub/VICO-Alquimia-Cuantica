import React, { useMemo, useState } from 'react';
import {
  Bluetooth,
  Check,
  Copy,
  Radio,
  Share2,
  UserCheck,
  Users,
  Wifi,
  X,
} from 'lucide-react';
import type {
  AvatarId,
  CoopPlayerState,
  CoopTransportMode,
  Language,
} from '../types/game';
import { AVATARS_DATA, getAvatarById } from '../data/avatars';
import { getUiText } from '../data/i18n';
import { generateQrMatrix } from '../engine/qrSvg';
import { soundEngine } from '../audio/SoundEngine';

interface CoopModalProps {
  open: boolean;
  lang: Language;
  selectedAvatarId: AvatarId;
  callsign: string;
  coopConnected: boolean;
  coopStatusLabel: string;
  coopMode: CoopTransportMode;
  remotePartner: CoopPlayerState | null;
  hostOfferCode: string;
  guestAnswerCode: string;
  coopError: string;
  onClose: () => void;
  onSelectAvatar: (id: AvatarId) => void;
  onChangeCallsign: (name: string) => void;
  onConnectBroadcast: () => void;
  onCreateHostOffer: () => void;
  onJoinOffer: (offerCode: string) => void;
  onCompleteAnswer: (answerCode: string) => void;
  onScanBluetooth: () => void;
  onDisconnect: () => void;
  onSendPing: (emote: string, text: string) => void;
}

const QrMatrixSvg: React.FC<{ value: string }> = ({ value }) => {
  const matrix = useMemo(() => generateQrMatrix(value), [value]);
  if (!matrix) return null;
  const size = matrix.length;
  return (
    <svg
      viewBox={`-2 -2 ${size + 4} ${size + 4}`}
      className="w-36 h-36 rounded-xl bg-white p-1.5 border border-slate-300 shadow-sm shrink-0"
      aria-label="Co-Op Invite QR Code"
    >
      <rect x={-2} y={-2} width={size + 4} height={size + 4} fill="#ffffff" />
      {matrix.map((row, r) =>
        row.map((dark, c) =>
          dark ? <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#0f172a" /> : null,
        ),
      )}
    </svg>
  );
};

export const CoopModal: React.FC<CoopModalProps> = ({
  open,
  lang,
  selectedAvatarId,
  callsign,
  coopConnected,
  coopStatusLabel,
  coopMode,
  remotePartner,
  hostOfferCode,
  guestAnswerCode,
  coopError,
  onClose,
  onSelectAvatar,
  onChangeCallsign,
  onConnectBroadcast,
  onCreateHostOffer,
  onJoinOffer,
  onCompleteAnswer,
  onScanBluetooth,
  onDisconnect,
  onSendPing,
}) => {
  const t = getUiText(lang);
  const [tab, setTab] = useState<'wifi' | 'bt' | 'local'>('wifi');
  const [inputCode, setInputCode] = useState('');
  const [answerInput, setAnswerInput] = useState('');
  const [copiedWhich, setCopiedWhich] = useState<'offer' | 'answer' | null>(null);

  if (!open) return null;

  const activeQrPayload = guestAnswerCode || hostOfferCode;
  const partnerAvatar = remotePartner ? getAvatarById(remotePartner.avatarId) : null;

  const handleCopy = async (text: string, which: 'offer' | 'answer') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedWhich(which);
      soundEngine.play('click');
      window.setTimeout(() => setCopiedWhich(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleShare = async (text: string) => {
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'NÚCLEO CERO · Co-Op',
          text,
        });
      } catch {
        // user canceled share
      }
    } else {
      await handleCopy(text, 'offer');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.coop.modalTitle}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 overflow-y-auto"
    >
      <div className="glass-panel max-w-2xl w-full rounded-2xl border border-cyan-500/45 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/15 text-cyan-500 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                {t.coop.modalTitle}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {t.coop.modalSub}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 1. Avatar Specialist Selector (5 characters) */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t.coop.avatarLabel}
            </label>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 dark:text-slate-400">{t.coop.callsignLabel}:</span>
              <input
                type="text"
                maxLength={18}
                value={callsign}
                onChange={(e) => onChangeCallsign(e.target.value)}
                className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono text-slate-900 dark:text-white w-32"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {AVATARS_DATA.map((av) => {
              const active = av.id === selectedAvatarId;
              return (
                <button
                  key={av.id}
                  type="button"
                  data-testid={`avatar-select-${av.id}`}
                  onClick={() => {
                    soundEngine.play('click');
                    onSelectAvatar(av.id);
                  }}
                  className={`flex flex-col items-start gap-1 p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'border-cyan-500 bg-cyan-500/15 ring-1 ring-cyan-400'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 hover:border-cyan-400/50'
                  }`}
                >
                  <div className="flex items-center gap-1.5 w-full">
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-white/60 shrink-0"
                      style={{ backgroundColor: av.visorColor }}
                    />
                    <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {av.name[lang]}
                    </span>
                  </div>
                  <span className="text-[10px] leading-tight text-slate-600 dark:text-slate-300 line-clamp-2">
                    {av.role[lang]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Active Co-Op Status & Partner Controls */}
        {coopConnected && (
          <div className="rounded-xl border border-emerald-500/50 bg-emerald-500/10 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-emerald-700 dark:text-emerald-300">
                <UserCheck className="w-4 h-4" />
                <span>{t.coop.connectedBadge}: {coopStatusLabel} ({coopMode})</span>
              </div>
              {remotePartner && partnerAvatar && (
                <div className="text-xs text-slate-700 dark:text-slate-200">
                  {t.coop.partnerLabel}: <strong>{remotePartner.callsign}</strong> · {partnerAvatar.name[lang]} (SEC-{remotePartner.levelId})
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { emote: '👋', text: lang === 'es' ? '¡Listo!' : lang === 'zh' ? '准备就绪！' : 'Ready!' },
                { emote: '🧪', text: lang === 'es' ? '¡Mira el reactor!' : lang === 'zh' ? '注意反应堆！' : 'Check reactor!' },
                { emote: '⚡', text: lang === 'es' ? '¡Buen equipo!' : lang === 'zh' ? '干得漂亮！' : 'Great teamwork!' },
              ].map((p) => (
                <button
                  key={p.emote}
                  type="button"
                  onClick={() => onSendPing(p.emote, p.text)}
                  className="px-2.5 py-1 rounded-lg bg-white/80 dark:bg-slate-800 border border-emerald-400/50 text-xs font-semibold cursor-pointer hover:bg-emerald-500/20"
                >
                  {p.emote} {p.text}
                </button>
              ))}
              <button
                type="button"
                onClick={onDisconnect}
                className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold cursor-pointer"
              >
                {t.coop.disconnect}
              </button>
            </div>
          </div>
        )}

        {/* 3. Connection Channel Tabs (WiFi / Bluetooth / Broadcast) */}
        <div className="space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {t.coop.transportTitle}
          </div>

          <div className="grid grid-cols-3 gap-2">
            {(
              [
                ['wifi', Wifi, t.coop.wifiTab],
                ['bt', Bluetooth, t.coop.btTab],
                ['local', Radio, t.coop.localTab],
              ] as const
            ).map(([id, Icon, label]) => (
              <button
                key={id}
                type="button"
                data-testid={`coop-tab-${id}`}
                onClick={() => {
                  soundEngine.play('click');
                  setTab(id);
                }}
                className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                  tab === id
                    ? 'bg-cyan-600 text-white border-cyan-500'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{label}</span>
              </button>
            ))}
          </div>

          {tab === 'wifi' && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/50 p-4 space-y-4">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  data-testid="coop-host-btn"
                  onClick={onCreateHostOffer}
                  className="px-3.5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold cursor-pointer"
                >
                  {t.coop.createInvite}
                </button>
              </div>

              {hostOfferCode && (
                <div className="flex flex-col sm:flex-row gap-4 items-center rounded-xl bg-white dark:bg-slate-900 p-3 border border-cyan-500/30">
                  <QrMatrixSvg value={activeQrPayload} />
                  <div className="flex-1 min-w-0 space-y-2 w-full">
                    <div className="text-xs font-semibold text-cyan-700 dark:text-cyan-300">
                      {t.coop.inviteCodeLabel}
                    </div>
                    <textarea
                      readOnly
                      rows={3}
                      value={hostOfferCode}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-2 text-[10px] font-mono text-slate-700 dark:text-slate-300"
                    />
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => void handleCopy(hostOfferCode, 'offer')}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-xs font-semibold cursor-pointer"
                      >
                        {copiedWhich === 'offer' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedWhich === 'offer' ? t.coop.copied : t.coop.copyCode}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleShare(hostOfferCode)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-cyan-600/15 text-cyan-700 dark:text-cyan-300 text-xs font-semibold cursor-pointer"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>{t.coop.shareCode}</span>
                      </button>
                    </div>

                    <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex gap-2">
                      <input
                        type="text"
                        placeholder="NCO1:... (Answer)"
                        value={answerInput}
                        onChange={(e) => setAnswerInput(e.target.value)}
                        className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 text-xs font-mono"
                      />
                      <button
                        type="button"
                        disabled={!answerInput.trim()}
                        onClick={() => onCompleteAnswer(answerInput)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-xs font-semibold cursor-pointer"
                      >
                        {t.coop.pasteAnswer}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="NCO1:... (Host Invite)"
                    value={inputCode}
                    onChange={(e) => setInputCode(e.target.value)}
                    className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-mono"
                  />
                  <button
                    type="button"
                    disabled={!inputCode.trim()}
                    onClick={() => onJoinOffer(inputCode)}
                    className="px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-xs font-semibold cursor-pointer shrink-0"
                  >
                    {t.coop.joinInvite}
                  </button>
                </div>

                {guestAnswerCode && (
                  <div className="rounded-lg border border-indigo-400/50 bg-indigo-500/10 p-3 flex flex-col sm:flex-row gap-3 items-center">
                    <QrMatrixSvg value={guestAnswerCode} />
                    <div className="flex-1 space-y-1.5 w-full">
                      <textarea
                        readOnly
                        rows={2}
                        value={guestAnswerCode}
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-2 text-[10px] font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => void handleCopy(guestAnswerCode, 'answer')}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-xs font-semibold cursor-pointer"
                      >
                        <Copy className="w-3 h-3" />
                        <span>{copiedWhich === 'answer' ? t.coop.copied : t.coop.copyCode}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'bt' && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/50 p-4 space-y-3">
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {t.coop.btNote}
              </p>
              <button
                type="button"
                data-testid="coop-bt-scan-btn"
                onClick={onScanBluetooth}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold cursor-pointer"
              >
                <Bluetooth className="w-4 h-4" />
                <span>{t.coop.scanBt}</span>
              </button>
            </div>
          )}

          {tab === 'local' && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/50 p-4 space-y-3">
              <button
                type="button"
                data-testid="coop-broadcast-btn"
                onClick={onConnectBroadcast}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
              >
                <Radio className="w-4 h-4" />
                <span>{t.coop.localAutoConnect}</span>
              </button>
            </div>
          )}

          {coopError && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-700 dark:text-rose-300">
              {coopError}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
