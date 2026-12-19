import type { Language, VoiceProfileId, VoiceSettings } from '../types/game';

export interface VoiceProfileDefinition {
  id: VoiceProfileId;
  pitchFactor: number;
  rateFactor: number;
  preferredGenderHint: 'female' | 'male' | 'neutral';
  name: Record<Language, string>;
  subtitle: Record<Language, string>;
  sampleLine: Record<Language, string>;
}

/**
 * 5 distinct voice profiles available for each supported language (ES / EN / ZH).
 */
export const VOICE_PROFILES: VoiceProfileDefinition[] = [
  {
    id: 'lux_standard',
    pitchFactor: 1.05,
    rateFactor: 1.0,
    preferredGenderHint: 'female',
    name: {
      es: 'LUX-7 Estándar',
      en: 'LUX-7 Standard',
      zh: 'LUX-7 标准型',
    },
    subtitle: {
      es: 'Equilibrada / Analítica',
      en: 'Balanced / Analytical',
      zh: '平衡 / 分析型',
    },
    sampleLine: {
      es: 'Sistemas cuánticos calibrados. Listos para sintetizar.',
      en: 'Quantum systems calibrated. Ready for synthesis.',
      zh: '量子系统已校准，准备开始合成。',
    },
  },
  {
    id: 'lux_sarcastic',
    pitchFactor: 1.18,
    rateFactor: 1.12,
    preferredGenderHint: 'female',
    name: {
      es: 'LUX-7 Sarcástica',
      en: 'LUX-7 Sarcastic',
      zh: 'LUX-7 毒舌型',
    },
    subtitle: {
      es: 'Ágil / Expresiva',
      en: 'Quick / Expressive',
      zh: '敏捷 / 富有表现力',
    },
    sampleLine: {
      es: 'Por favor, intenta no volar el laboratorio antes del almuerzo.',
      en: 'Please try not to blow up the lab before lunch.',
      zh: '请尽量别在午饭前把实验室炸上天。',
    },
  },
  {
    id: 'dr_vance',
    pitchFactor: 0.78,
    rateFactor: 0.92,
    preferredGenderHint: 'male',
    name: {
      es: 'Dr. Aris Vance',
      en: 'Dr. Aris Vance',
      zh: '阿里斯·万斯博士',
    },
    subtitle: {
      es: 'Grave / Veterano',
      en: 'Deep / Veteran',
      zh: '低沉 / 资深专家',
    },
    sampleLine: {
      es: 'Recuerda revisar los puntos de fusión antes de abrir la válvula.',
      en: 'Remember to check melting points before opening the valve.',
      zh: '打开阀门前，务必先核对熔点数据。',
    },
  },
  {
    id: 'ai_central',
    pitchFactor: 0.68,
    rateFactor: 0.88,
    preferredGenderHint: 'neutral',
    name: {
      es: 'IA Central',
      en: 'Central AI',
      zh: '中央主脑',
    },
    subtitle: {
      es: 'Profunda / Cinemática',
      en: 'Profound / Cinematic',
      zh: '深邃 / 电影质感',
    },
    sampleLine: {
      es: 'Contención del Sector Nueve en estado crítico. Estabilización requerida.',
      en: 'Sector Nine containment critical. Stabilization required.',
      zh: '九号扇区收容处于临界状态，请立即稳定核心。',
    },
  },
  {
    id: 'cadet_assistant',
    pitchFactor: 1.24,
    rateFactor: 1.04,
    preferredGenderHint: 'female',
    name: {
      es: 'Asistente Cadete',
      en: 'Cadet Assistant',
      zh: '见习助理',
    },
    subtitle: {
      es: 'Clara / Didáctica',
      en: 'Clear / Didactic',
      zh: '清晰 / 教学引导',
    },
    sampleLine: {
      es: 'Paso a paso: mide primero la densidad antes de inyectar gases.',
      en: 'Step by step: measure gas density before injecting anything.',
      zh: '一步一步来：注入气体前先测量密度。',
    },
  },
];

const LANG_LOCALES: Record<Language, string[]> = {
  es: ['es-ES', 'es-MX', 'es-419', 'es-US', 'es'],
  en: ['en-US', 'en-GB', 'en-AU', 'en'],
  zh: ['zh-CN', 'zh-HK', 'zh-TW', 'zh'],
};

class VoiceEngine {
  private speakingListeners = new Set<(speaking: boolean) => void>();
  private voicesCache: SpeechSynthesisVoice[] = [];
  private fallbackTimer: number | null = null;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.refreshVoices();
      window.speechSynthesis.addEventListener?.('voiceschanged', () => {
        this.refreshVoices();
      });
    }
  }

  private refreshVoices(): void {
    try {
      this.voicesCache = window.speechSynthesis.getVoices() || [];
    } catch {
      this.voicesCache = [];
    }
  }

  public onSpeakingChange(cb: (speaking: boolean) => void): () => void {
    this.speakingListeners.add(cb);
    return () => {
      this.speakingListeners.delete(cb);
    };
  }

  private notifySpeaking(speaking: boolean): void {
    this.speakingListeners.forEach((cb) => cb(speaking));
  }

  public getAvailableVoicesForLanguage(lang: Language): SpeechSynthesisVoice[] {
    if (this.voicesCache.length === 0 && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.refreshVoices();
    }
    const prefixes = LANG_LOCALES[lang];
    return this.voicesCache.filter((v) =>
      prefixes.some((p) => v.lang.toLowerCase().startsWith(p.toLowerCase())),
    );
  }

  public selectBestVoice(lang: Language, profileId: VoiceProfileId): SpeechSynthesisVoice | null {
    const candidates = this.getAvailableVoicesForLanguage(lang);
    if (candidates.length === 0) return null;

    const profileIndex = VOICE_PROFILES.findIndex((p) => p.id === profileId);
    const profile = VOICE_PROFILES[profileIndex] ?? VOICE_PROFILES[0];

    // Prefer local / natural / neural / google voices first, then distribute across profiles
    const scored = [...candidates].sort((a, b) => {
      const scoreVoice = (v: SpeechSynthesisVoice) => {
        let s = 0;
        const n = v.name.toLowerCase();
        if (n.includes('natural') || n.includes('neural') || n.includes('google')) s += 4;
        if (profile.preferredGenderHint === 'female' && /(female|monica|paulina|helena|sabina|samantha|aria|jenny|xiaoxiao|tingting|huihui)/i.test(n)) {
          s += 3;
        }
        if (profile.preferredGenderHint === 'male' && /(male|jorge|diego|raul|daniel|david|guy|yunxi|kangkang)/i.test(n)) {
          s += 3;
        }
        return s;
      };
      return scoreVoice(b) - scoreVoice(a);
    });

    if (scored.length >= 3 && profileIndex >= 0) {
      return scored[profileIndex % scored.length];
    }
    return scored[0];
  }

  public stop(): void {
    if (this.fallbackTimer !== null) {
      globalThis.clearTimeout(this.fallbackTimer);
      this.fallbackTimer = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    this.notifySpeaking(false);
  }

  public speak(
    text: string,
    lang: Language,
    settings: VoiceSettings,
    overridePitchShift = 1.0,
  ): void {
    this.stop();
    if (!settings.ttsEnabled || !text.trim()) return;

    const profileId = settings.profileByLang[lang] || 'lux_standard';
    const profile = VOICE_PROFILES.find((p) => p.id === profileId) ?? VOICE_PROFILES[0];

    // Simulated wave pulse even if speechSynthesis is unavailable in headless environments
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      this.notifySpeaking(true);
      this.fallbackTimer = globalThis.setTimeout(() => this.notifySpeaking(false), 1800) as unknown as number;
      return;
    }

    try {
      const utter = new SpeechSynthesisUtterance(text);
      const voice = this.selectBestVoice(lang, profileId);
      if (voice) {
        utter.voice = voice;
        utter.lang = voice.lang;
      } else {
        utter.lang = LANG_LOCALES[lang][0];
      }

      const rawPitch = settings.pitch * profile.pitchFactor * overridePitchShift;
      const rawRate = settings.rate * profile.rateFactor;
      utter.pitch = Math.max(0.4, Math.min(2.0, rawPitch));
      utter.rate = Math.max(0.5, Math.min(2.0, rawRate));
      utter.volume = Math.max(0, Math.min(1, settings.volume));

      utter.onstart = () => this.notifySpeaking(true);
      utter.onend = () => this.notifySpeaking(false);
      utter.onerror = () => this.notifySpeaking(false);

      this.notifySpeaking(true);
      window.speechSynthesis.speak(utter);

      // Safety fallback timeout in case browser speechSynthesis does not fire onend
      const estMs = Math.min(9000, Math.max(1500, text.length * 65));
      this.fallbackTimer = globalThis.setTimeout(() => {
        this.notifySpeaking(false);
      }, estMs) as unknown as number;
    } catch {
      this.notifySpeaking(false);
    }
  }

  public speakProfileSample(lang: Language, settings: VoiceSettings): void {
    const profileId = settings.profileByLang[lang] || 'lux_standard';
    const profile = VOICE_PROFILES.find((p) => p.id === profileId) ?? VOICE_PROFILES[0];
    this.speak(profile.sampleLine[lang], lang, { ...settings, ttsEnabled: true });
  }
}

export const voiceEngine = new VoiceEngine();
