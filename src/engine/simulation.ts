import type {
  AchievementId,
  Language,
  LevelDefinition,
  LevelMeters,
  LuxEmotion,
  ReactorSeverity,
  ReactionRule,
  SaveState,
  SoundEffectType,
} from '../types/game';

import {
  createDefaultGamificationState,
  sanitizeGamificationState,
} from './minigamesEngine';

export const STORAGE_KEY = 'nucleo_cero_vico_save_v1';

export function createDefaultSaveState(): SaveState {
  return {
    version: 1,
    language: 'es',
    theme: 'dark',
    highestUnlockedLevel: 1,
    completedLevels: {},
    achievements: [],
    trapTriggersCount: 0,
    inspectedElementIds: [],
    unlockedSecretLevels: [],
    unlockedPowers: [],
    activePower: null,
    selectedAvatarId: 'kael',
    playerCallsign: 'Kael-01',
    gamification: createDefaultGamificationState(),
    voice: {
      profileByLang: {
        es: 'lux_standard',
        en: 'lux_standard',
        zh: 'lux_standard',
      },
      rate: 1.0,
      pitch: 1.0,
      volume: 0.85,
      ttsEnabled: true,
      sfxEnabled: true,
      humEnabled: false,
      musicEnabled: false,
      byokVoiceApiKey: '',
    },
  };
}

export function createInitialMeters(level: LevelDefinition): LevelMeters {
  return { ...level.initialMeters };
}

export function createInitialControls(level: LevelDefinition): Record<string, number | boolean> {
  const map: Record<string, number | boolean> = {};
  for (const ctrl of level.controls) {
    map[ctrl.id] = ctrl.defaultValue;
  }
  return map;
}

export function computeReactorSeverity(meters: LevelMeters): ReactorSeverity {
  if (
    meters.integrityPct <= 35 ||
    meters.temperatureC >= 900 ||
    meters.pressureAtm >= 2.2 ||
    (meters.coPpm !== undefined && meters.coPpm >= 200) ||
    (meters.radiationMsv !== undefined && meters.radiationMsv >= 50) ||
    (meters.ph !== undefined && (meters.ph <= 1.0 || meters.ph >= 12.5)) ||
    (meters.so2Ppm !== undefined && meters.so2Ppm >= 300) ||
    (meters.albedoPct !== undefined && meters.albedoPct <= 25) ||
    (meters.carbonateSatPct !== undefined && meters.carbonateSatPct <= 25) ||
    (meters.h2sPpm !== undefined && meters.h2sPpm >= 180) ||
    (meters.dustPct !== undefined && meters.dustPct >= 75)
  ) {
    return 'critical';
  }
  if (
    meters.integrityPct <= 70 ||
    meters.temperatureC < 0 ||
    meters.temperatureC >= 200 ||
    meters.pressureAtm >= 1.5 ||
    (meters.sf6Pct !== undefined && meters.sf6Pct > 20) ||
    (meters.radiationMsv !== undefined && meters.radiationMsv > 2) ||
    (meters.osmolarityPct !== undefined &&
      (meters.osmolarityPct > 1.5 || meters.osmolarityPct < 0.5)) ||
    (meters.ph !== undefined && (meters.ph < 6.2 || meters.ph > 8.3)) ||
    (meters.so2Ppm !== undefined && meters.so2Ppm > 25) ||
    (meters.albedoPct !== undefined && meters.albedoPct < 75) ||
    (meters.carbonateSatPct !== undefined && meters.carbonateSatPct < 80) ||
    (meters.mwOutput !== undefined && meters.mwOutput < 150) ||
    (meters.h2sPpm !== undefined && meters.h2sPpm > 15) ||
    (meters.dustPct !== undefined && meters.dustPct > 15)
  ) {
    return 'alert';
  }
  return 'stable';
}

export interface EvaluationResult {
  matchedRuleId: string | null;
  outcome: 'win' | 'step' | 'trap' | 'miss';
  nextMeters: LevelMeters;
  emotion: LuxEmotion;
  sound: SoundEffectType;
  visualEffect?: ReactionRule['visualEffect'];
  feedback: Record<Language, string>;
  overridePitchShift?: number;
  defeated: boolean;
}

function matchesItems(selected: string[], rule: ReactionRule): boolean {
  const uniqueSelected = Array.from(new Set(selected));
  if (rule.matchExact) {
    if (uniqueSelected.length !== rule.matchItems.length) return false;
  }
  return rule.matchItems.every((req) => uniqueSelected.includes(req));
}

export function evaluateReaction(
  level: LevelDefinition,
  selectedItems: string[],
  controls: Record<string, number | boolean>,
  currentMeters: LevelMeters,
): EvaluationResult {
  const matched = level.reactionMatrix.find((rule) => {
    if (!matchesItems(selectedItems, rule)) return false;
    if (rule.controlCheck && !rule.controlCheck(controls, currentMeters)) return false;
    return true;
  });

  if (!matched) {
    const nextIntegrity = Math.max(0, currentMeters.integrityPct - 5);
    return {
      matchedRuleId: null,
      outcome: 'miss',
      nextMeters: { ...currentMeters, integrityPct: nextIntegrity },
      emotion: 'neutral',
      sound: 'click',
      feedback: level.defaultFailureFeedback,
      defeated: nextIntegrity <= 0,
    };
  }

  const nextMeters: LevelMeters = {
    ...currentMeters,
    ...(matched.setMeters ?? {}),
    integrityPct: Math.max(
      0,
      Math.min(100, currentMeters.integrityPct + (matched.integrityDelta ?? 0)),
    ),
    temperatureC:
      matched.setMeters?.temperatureC !== undefined
        ? matched.setMeters.temperatureC
        : currentMeters.temperatureC + (matched.temperatureDelta ?? 0),
    pressureAtm:
      matched.setMeters?.pressureAtm !== undefined
        ? matched.setMeters.pressureAtm
        : Number(
            Math.max(0.2, currentMeters.pressureAtm + (matched.pressureDelta ?? 0)).toFixed(2),
          ),
  };

  const outcome = matched.isWin ? 'win' : matched.isTrap ? 'trap' : 'step';

  return {
    matchedRuleId: matched.id,
    outcome,
    nextMeters,
    emotion: matched.emotion,
    sound: matched.sound,
    visualEffect: matched.visualEffect,
    feedback: matched.feedback,
    overridePitchShift: matched.overridePitchShift,
    defeated: nextMeters.integrityPct <= 0,
  };
}

export function computeUnlockedAchievements(
  prev: SaveState,
  params: {
    levelIdCompleted?: number;
    finalMeters?: LevelMeters;
    trapTriggered?: boolean;
    inspectedElementIds?: string[];
  },
): AchievementId[] {
  const set = new Set<AchievementId>(prev.achievements);

  if (
    params.levelIdCompleted === 1 &&
    params.finalMeters &&
    params.finalMeters.integrityPct >= 85
  ) {
    set.add('first_day_no_boom');
  }

  if (
    params.levelIdCompleted === 3 &&
    params.finalMeters?.ph !== undefined &&
    params.finalMeters.ph >= 6.8 &&
    params.finalMeters.ph <= 7.2
  ) {
    set.add('ph_master');
  }

  const totalTraps = prev.trapTriggersCount + (params.trapTriggered ? 1 : 0);
  if (totalTraps >= 3) {
    set.add('reckless_chemist');
  }

  const completedIds = new Set(Object.keys(prev.completedLevels).map(Number));
  if (params.levelIdCompleted !== undefined) {
    completedIds.add(params.levelIdCompleted);
  }
  if ([1, 2, 3, 4, 5].every((id) => completedIds.has(id))) {
    set.add('sector9_savior');
  }

  const inspectedCount = params.inspectedElementIds
    ? params.inspectedElementIds.length
    : prev.inspectedElementIds.length;
  if (inspectedCount >= 8) {
    set.add('quantum_scholar');
  }

  if (params.levelIdCompleted === 8) {
    set.add('photon_architect');
  }

  if (params.levelIdCompleted === 10) {
    set.add('plasma_physicist');
  }

  if ([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].every((id) => completedIds.has(id))) {
    set.add('quantum_master_10');
  }

  return Array.from(set);
}

export function validateSaveData(raw: unknown): SaveState | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Partial<SaveState>;
  const def = createDefaultSaveState();
  if (obj.version !== 1) return null;
  const validLang = obj.language === 'es' || obj.language === 'en' || obj.language === 'zh' ? obj.language : def.language;
  const validTheme = obj.theme === 'dark' || obj.theme === 'light' ? obj.theme : def.theme;
  const highest =
    typeof obj.highestUnlockedLevel === 'number' && obj.highestUnlockedLevel >= 1
      ? Math.min(25, Math.floor(obj.highestUnlockedLevel))
      : 1;

  const validAvatars = ['kael', 'lyra', 'orion', 'nova', 'soren'] as const;
  const selectedAvatarId =
    obj.selectedAvatarId && (validAvatars as readonly string[]).includes(obj.selectedAvatarId)
      ? obj.selectedAvatarId
      : 'kael';
  const playerCallsign =
    typeof obj.playerCallsign === 'string' && obj.playerCallsign.trim().length > 0
      ? obj.playerCallsign.trim().slice(0, 18)
      : 'Kael-01';

  return {
    version: 1,
    language: validLang,
    theme: validTheme,
    highestUnlockedLevel: highest,
    completedLevels:
      obj.completedLevels && typeof obj.completedLevels === 'object' ? obj.completedLevels : {},
    achievements: Array.isArray(obj.achievements) ? obj.achievements : [],
    trapTriggersCount: typeof obj.trapTriggersCount === 'number' ? obj.trapTriggersCount : 0,
    inspectedElementIds: Array.isArray(obj.inspectedElementIds) ? obj.inspectedElementIds : [],
    unlockedSecretLevels: Array.isArray(obj.unlockedSecretLevels)
      ? obj.unlockedSecretLevels.filter((n): n is number => typeof n === 'number')
      : [],
    unlockedPowers: Array.isArray(obj.unlockedPowers) ? obj.unlockedPowers : [],
    activePower: obj.activePower ?? null,
    selectedAvatarId,
    playerCallsign,
    gamification: sanitizeGamificationState(obj.gamification),
    voice: {
      ...def.voice,
      ...(obj.voice && typeof obj.voice === 'object' ? obj.voice : {}),
      profileByLang: {
        ...def.voice.profileByLang,
        ...(obj.voice?.profileByLang ?? {}),
      },
    },
  };
}
