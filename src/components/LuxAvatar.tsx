import React from 'react';
import type { LuxEmotion, ReactorSeverity } from '../types/game';

interface LuxAvatarProps {
  emotion: LuxEmotion;
  severity: ReactorSeverity;
  isSpeaking: boolean;
  glitchActive: boolean;
}

export const LuxAvatar: React.FC<LuxAvatarProps> = ({
  emotion,
  severity,
  isSpeaking,
  glitchActive,
}) => {
  const accentColor =
    emotion === 'shocked' || severity === 'critical'
      ? '#ef4444'
      : emotion === 'alert' || emotion === 'sarcastic' || severity === 'alert'
        ? '#f59e0b'
        : emotion === 'happy'
          ? '#10b981'
          : '#22d3ee';

  const glowBg =
    emotion === 'shocked' || severity === 'critical'
      ? 'from-rose-500/25 via-red-500/10 to-transparent'
      : emotion === 'alert' || severity === 'alert'
        ? 'from-amber-500/25 via-orange-500/10 to-transparent'
        : emotion === 'happy'
          ? 'from-emerald-400/25 via-cyan-500/10 to-transparent'
          : 'from-cyan-400/25 via-sky-500/10 to-transparent';

  return (
    <div
      data-testid="lux-avatar"
      data-emotion={emotion}
      className={`relative flex flex-col items-center justify-center select-none ${
        glitchActive ? 'animate-chromatic-glitch' : ''
      }`}
    >
      {/* Holographic Ambient Halo */}
      <div
        className={`absolute inset-2 rounded-full bg-radial ${glowBg} blur-xl pointer-events-none transition-colors duration-500`}
      />

      <svg
        viewBox="0 0 180 190"
        className="w-28 h-28 sm:w-32 sm:h-32 animate-lux-float relative z-10 drop-shadow-lg"
        role="img"
        aria-label={`LUX-7 Avatar (${emotion})`}
      >
        <defs>
          <linearGradient id="luxShell" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1e293b" />
            <stop offset="50%" stopColor="#0f172a" />
            <stop offset="100%" stopColor="#020617" />
          </linearGradient>
          <linearGradient id="luxVisor" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0b1528" />
            <stop offset="100%" stopColor="#030712" />
          </linearGradient>
          <radialGradient id="luxCoreGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="45%" stopColor={accentColor} stopOpacity="0.9" />
            <stop offset="100%" stopColor={accentColor} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Orbital Quantum Ring */}
        <ellipse
          cx="90"
          cy="94"
          rx="76"
          ry="22"
          fill="none"
          stroke={accentColor}
          strokeOpacity="0.28"
          strokeWidth="1.5"
          strokeDasharray="6 4"
          transform="rotate(-14 90 94)"
        />

        {/* Antenna / Sensor Fins */}
        <path d="M40 74 L28 54 L36 52 L48 68 Z" fill="#334155" stroke={accentColor} strokeWidth="1.2" />
        <path d="M140 74 L152 54 L144 52 L132 68 Z" fill="#334155" stroke={accentColor} strokeWidth="1.2" />
        <circle cx="31" cy="51" r="3" fill={accentColor} />
        <circle cx="149" cy="51" r="3" fill={accentColor} />

        {/* Outer Android Helmet */}
        <path
          d="M44 74 C44 42 64 26 90 26 C116 26 136 42 136 74 L134 114 C132 132 114 142 90 142 C66 142 48 132 46 114 Z"
          fill="url(#luxShell)"
          stroke={accentColor}
          strokeOpacity="0.65"
          strokeWidth="2"
        />

        {/* Top Metallic Crest Highlight */}
        <path
          d="M66 32 Q90 24 114 32"
          fill="none"
          stroke="#94a3b8"
          strokeOpacity="0.45"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Expressive Face Visor */}
        <rect
          x="52"
          y="60"
          width="76"
          height="50"
          rx="18"
          fill="url(#luxVisor)"
          stroke={accentColor}
          strokeOpacity="0.45"
          strokeWidth="1.5"
        />

        {/* Eyes by Emotional State */}
        {emotion === 'neutral' && (
          <g fill={accentColor}>
            <rect x="65" y="76" width="14" height="10" rx="5" />
            <rect x="101" y="76" width="14" height="10" rx="5" />
          </g>
        )}

        {emotion === 'happy' && (
          <g fill="none" stroke={accentColor} strokeWidth="3.5" strokeLinecap="round">
            <path d="M64 84 Q72 72 80 84" />
            <path d="M100 84 Q108 72 116 84" />
          </g>
        )}

        {emotion === 'sarcastic' && (
          <g fill={accentColor}>
            {/* Left half-lidded eye, right raised arch */}
            <path d="M63 79 L81 82 L81 87 Q72 89 63 86 Z" />
            <path d="M100 74 Q109 68 117 76 L117 82 Q108 79 100 82 Z" />
            <line x1="62" y1="73" x2="80" y2="77" stroke={accentColor} strokeWidth="2" strokeLinecap="round" />
          </g>
        )}

        {emotion === 'alert' && (
          <g fill={accentColor}>
            <polygon points="64,74 81,79 79,86 64,85" />
            <polygon points="116,74 99,79 101,86 116,85" />
          </g>
        )}

        {emotion === 'shocked' && (
          <g fill="none" stroke={accentColor} strokeWidth="3">
            <circle cx="72" cy="82" r="8" />
            <circle cx="108" cy="82" r="8" />
            <circle cx="72" cy="82" r="2.5" fill={accentColor} />
            <circle cx="108" cy="82" r="2.5" fill={accentColor} />
          </g>
        )}

        {/* Voice Waveform Mouth Sync */}
        <g stroke={accentColor} strokeWidth="2.2" strokeLinecap="round">
          {isSpeaking ? (
            <>
              <line x1="72" y1="98" x2="72" y2="103">
                <animate attributeName="y1" values="100;94;100" dur="0.32s" repeatCount="indefinite" />
                <animate attributeName="y2" values="101;106;101" dur="0.32s" repeatCount="indefinite" />
              </line>
              <line x1="81" y1="95" x2="81" y2="105">
                <animate attributeName="y1" values="95;100;93;95" dur="0.26s" repeatCount="indefinite" />
                <animate attributeName="y2" values="105;101;107;105" dur="0.26s" repeatCount="indefinite" />
              </line>
              <line x1="90" y1="93" x2="90" y2="107">
                <animate attributeName="y1" values="92;98;93;92" dur="0.22s" repeatCount="indefinite" />
                <animate attributeName="y2" values="108;102;107;108" dur="0.22s" repeatCount="indefinite" />
              </line>
              <line x1="99" y1="95" x2="99" y2="105">
                <animate attributeName="y1" values="96;93;99;96" dur="0.28s" repeatCount="indefinite" />
                <animate attributeName="y2" values="104;107;101;104" dur="0.28s" repeatCount="indefinite" />
              </line>
              <line x1="108" y1="98" x2="108" y2="103">
                <animate attributeName="y1" values="100;95;100" dur="0.34s" repeatCount="indefinite" />
                <animate attributeName="y2" values="101;105;101" dur="0.34s" repeatCount="indefinite" />
              </line>
            </>
          ) : (
            <line x1="76" y1="100" x2="104" y2="100" strokeOpacity="0.65" />
          )}
        </g>

        {/* Torso Collar & Pulsing Quantum Core */}
        <path
          d="M64 143 L116 143 L126 168 L54 168 Z"
          fill="#0f172a"
          stroke={accentColor}
          strokeOpacity="0.5"
          strokeWidth="1.5"
        />
        <circle cx="90" cy="156" r="14" fill="url(#luxCoreGlow)">
          <animate attributeName="r" values="11;15;11" dur="2.2s" repeatCount="indefinite" />
        </circle>
        <circle cx="90" cy="156" r="5" fill="#ecfeff" />
      </svg>
    </div>
  );
};
