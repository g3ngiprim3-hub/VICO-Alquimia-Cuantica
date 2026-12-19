export type Language = 'es' | 'en' | 'zh';
export type ThemeMode = 'dark' | 'light';
export type NavTab = 'play' | 'levels' | 'arcade' | 'trophies' | 'periodic' | 'guide' | 'settings';
export type LuxEmotion = 'neutral' | 'happy' | 'sarcastic' | 'alert' | 'shocked';
export type ReactorSeverity = 'stable' | 'alert' | 'critical';
export type CameraViewMode = 'third' | 'first';
export type SectorEnvironment =
  | 'underground'
  | 'orbital_ascension'
  | 'space_earth_moon'
  | 'eco_rainforest'
  | 'eco_arctic'
  | 'eco_desert'
  | 'eco_volcanic'
  | 'eco_coral_reef'
  | 'env_deep_trench'
  | 'env_mars_canyon'
  | 'env_europa_ice'
  | 'env_titan_lakes'
  | 'env_dyson_corona';

export type AvatarId = 'kael' | 'lyra' | 'orion' | 'nova' | 'soren';

export interface AvatarProfileDef {
  id: AvatarId;
  name: LocalizedText;
  role: LocalizedText;
  bio: LocalizedText;
  suitPrimary: string;
  suitSecondary: string;
  visorColor: string;
  accentColor: string;
  crestStyle: 'visor' | 'scanner' | 'cryo' | 'solar' | 'heavy';
}

export interface StageInteractiveItemChoice {
  id: string;
  label: LocalizedText;
  reply: LocalizedText;
  resourceBonus?: RtsResources;
  integrityBonus?: number;
}

export interface StageInteractiveItemDef {
  id: string;
  kind: 'terminal' | 'sample' | 'relay' | 'relic';
  x: number;
  y: number;
  inspected: boolean;
  label: LocalizedText;
  speaker: LocalizedText;
  dialogue: LocalizedText;
  choices?: StageInteractiveItemChoice[];
  rewardResources: RtsResources;
}

export interface SideMissionDef {
  id: string;
  kind: 'inspect_items' | 'collect_keys' | 'open_chests' | 'deploy_beacon';
  title: LocalizedText;
  targetCount: number;
  currentCount: number;
  completed: boolean;
  rewardResources: RtsResources;
}

export type CoopTransportMode = 'wifi_webrtc' | 'bluetooth_ble' | 'broadcast';

export interface CoopPlayerState {
  peerId: string;
  callsign: string;
  avatarId: AvatarId;
  levelId: number;
  x: number;
  y: number;
  facing: 1 | -1;
  walkPhase: number;
  speed: number;
  bubbleText?: string;
  bubbleUntil?: number;
  updatedAt: number;
}

export type CoopMessage =
  | { type: 'hello'; peerId: string; callsign: string; avatarId: AvatarId; levelId: number }
  | { type: 'state'; player: CoopPlayerState }
  | { type: 'ping'; peerId: string; callsign: string; avatarId: AvatarId; emote: string; text: string; x: number; y: number }
  | { type: 'reaction'; peerId: string; callsign: string; levelId: number; summary: string };

export type LocalizedText = Record<Language, string>;

export type VoiceProfileId =
  | 'lux_standard'
  | 'lux_sarcastic'
  | 'dr_vance'
  | 'ai_central'
  | 'cadet_assistant';

export type AvatarPowerId =
  | 'cryo_aegis'
  | 'chrono_boots'
  | 'magnet_pulse'
  | 'quantum_overdrive';

export type TechAge = 1 | 2 | 3;
export type LuxMode = 'escort' | 'gather';
export type ResourceNodeKind = 'energy' | 'alloy' | 'data';

export interface RtsResources {
  energy: number;
  alloy: number;
  data: number;
}

export interface StageKeyDef {
  id: string;
  x: number;
  y: number;
  collected: boolean;
  label: LocalizedText;
  color: string;
}

export interface StageChestDef {
  id: string;
  x: number;
  y: number;
  opened: boolean;
  openAnim: number; // 0 to 1 lid hinge angle
  requiresKeyId?: string;
  rewardPower?: AvatarPowerId;
  rewardResources: RtsResources;
  label: LocalizedText;
}

export interface StageDoorDef {
  id: string;
  x: number;
  y: number;
  requiresKeyId: string;
  unlocked: boolean;
  openAnim: number; // 0 to 1 sliding door panels
  targetSecretLevelId: number;
  label: LocalizedText;
}

export interface StageResourceNodeDef {
  id: string;
  kind: ResourceNodeKind;
  x: number;
  y: number;
  remaining: number;
  maxAmount: number;
  harvestCooldown: number;
}

export interface StageBeaconDef {
  id: string;
  x: number;
  y: number;
  radiusTiles: number;
  builtAt: number;
}

export interface AvatarPowerDef {
  id: AvatarPowerId;
  name: LocalizedText;
  description: LocalizedText;
  color: string;
}

export interface VoiceSettings {
  profileByLang: Record<Language, VoiceProfileId>;
  rate: number; // 0.6 - 1.6
  pitch: number; // 0.5 - 1.7
  volume: number; // 0 - 1
  ttsEnabled: boolean;
  sfxEnabled: boolean;
  humEnabled: boolean;
  musicEnabled: boolean;
  byokVoiceApiKey: string;
}

export interface DialogueLine {
  speaker: LocalizedText;
  emotion: LuxEmotion;
  text: LocalizedText;
}

export type SoundEffectType =
  | 'click'
  | 'bubble'
  | 'ignition'
  | 'freeze'
  | 'zap'
  | 'alarm'
  | 'victory'
  | 'vacuum'
  | 'step'
  | 'laser'
  | 'hologram'
  | 'chest'
  | 'key'
  | 'door'
  | 'powerup'
  | 'gather'
  | 'ageup'
  | 'beacon';

export type StationKind = 'synthesis' | 'valve' | 'reactor' | 'sensors' | 'storage';

export interface StationDefinition {
  id: string;
  kind: StationKind;
  /** Normalized stage floor X (0.08 to 0.92) */
  x: number;
  /** Normalized stage floor Y (0.44 to 0.86) */
  y: number;
  label: LocalizedText;
}

export interface HintFocusData {
  text: string;
  targetKind: StationKind;
  hintIndex: number;
  key: number;
}

export interface ElementItem {
  id: string;
  symbol: string;
  atomicNumber: number | null; // null for compounds or physical tools
  kind: 'element' | 'compound' | 'tool';
  category:
    | 'nonmetal'
    | 'alkali'
    | 'noble'
    | 'metalloid'
    | 'metal'
    | 'compound'
    | 'equipment';
  name: LocalizedText;
  state: LocalizedText;
  hazard: LocalizedText;
  realUse: LocalizedText;
  meltingPointC?: number;
  molarMass?: string;
}

export interface LevelControl {
  id: string;
  type: 'slider' | 'toggle';
  label: LocalizedText;
  unit?: string;
  min?: number;
  max?: number;
  step?: number;
  defaultValue: number | boolean;
}

export interface LevelMeters {
  temperatureC: number;
  pressureAtm: number;
  integrityPct: number;
  ph?: number;
  sf6Pct?: number;
  o2Pct?: number;
  n2Pct?: number;
  shieldInstalled?: boolean;
  powerOutputKw?: number;
  coPpm?: number;
  voltageV?: number;
  circuitStable?: boolean;
  osmolarityPct?: number;
  photocurrentMa?: number;
  radiationMsv?: number;
  moderated?: boolean;
  magneticFieldTesla?: number;
  coilCooled?: boolean;
  plasmaTempMk?: number;
  h2o2Pct?: number;
  capacitanceKf?: number;
  entanglementFidelityPct?: number;
  anomalyEnergyTeV?: number;
  albedoPct?: number;
  mwOutput?: number;
  so2Ppm?: number;
  carbonateSatPct?: number;
  h2sPpm?: number;
  dustPct?: number;
}

export interface ReactionRule {
  id: string;
  /** Matches when required items are in the active mix (order-independent) and optional control check passes */
  matchItems: string[];
  matchExact?: boolean;
  /** Optional predicate on controls & meters */
  controlCheck?: (controls: Record<string, number | boolean>, meters: LevelMeters) => boolean;
  isWin?: boolean;
  isTrap?: boolean;
  integrityDelta?: number;
  temperatureDelta?: number;
  pressureDelta?: number;
  setMeters?: Partial<LevelMeters>;
  emotion: LuxEmotion;
  sound: SoundEffectType;
  visualEffect?:
    | 'explosion'
    | 'freeze'
    | 'spark'
    | 'smoke'
    | 'melt'
    | 'stabilize'
    | 'bubbles'
    | 'laser'
    | 'radiation'
    | 'fusion';
  feedback: LocalizedText;
  overridePitchShift?: number; // e.g., helium high pitch simulation
}

export interface LevelDefinition {
  id: number;
  code: string;
  isSecret?: boolean;
  environment?: SectorEnvironment;
  title: LocalizedText;
  concept: LocalizedText;
  situation: LocalizedText;
  objectiveSummary: LocalizedText;
  briefing: DialogueLine[];
  hints: LocalizedText[];
  stations?: StationDefinition[];
  availableElementIds: string[];
  controls: LevelControl[];
  initialMeters: LevelMeters;
  targetConditionLabel: LocalizedText;
  reactionMatrix: ReactionRule[];
  defaultFailureFeedback: LocalizedText;
  debriefing: {
    scientificPrinciple: LocalizedText;
    formula?: string;
    closingDialogue: DialogueLine[];
  };
}

export type AchievementId =
  | 'first_day_no_boom'
  | 'ph_master'
  | 'reckless_chemist'
  | 'sector9_savior'
  | 'quantum_scholar'
  | 'photon_architect'
  | 'plasma_physicist'
  | 'quantum_master_10';

export interface AchievementDef {
  id: AchievementId;
  title: LocalizedText;
  description: LocalizedText;
  iconName: 'shield' | 'flask' | 'flame' | 'trophy' | 'book' | 'zap' | 'atom' | 'award';
}

export type MiniGameId = 'memory' | 'pyramid' | 'sequence' | 'isotope';

export type PyramidCategoryId =
  | 'chemistry'
  | 'physics'
  | 'biology'
  | 'space'
  | 'quantum';

export type TrophyRarity = 'bronze' | 'silver' | 'gold' | 'platinum' | 'mythic';

export type TrophyId =
  | 'memory_spark'
  | 'memory_adept_5'
  | 'memory_master_10'
  | 'memory_legend_20'
  | 'memory_flawless'
  | 'pyramid_climber_5'
  | 'pyramid_apex_10'
  | 'pyramid_polymath'
  | 'sequence_conductor'
  | 'sequence_virtuoso'
  | 'isotope_hunter'
  | 'isotope_ace'
  | 'xp_rising_star'
  | 'xp_quantum_icon';

export type RewardId =
  | 'aura_cyan_pulse'
  | 'aura_gold_solar'
  | 'aura_prism_nova'
  | 'title_alchemist'
  | 'title_pyramid_sage'
  | 'title_grandmaster'
  | 'crest_memory_crown'
  | 'crest_plasma_star';

export type RewardKind = 'aura' | 'title' | 'crest';

export interface RewardDef {
  id: RewardId;
  kind: RewardKind;
  rarity: TrophyRarity;
  xpCost: number;
  requiredTrophyId?: TrophyId;
  accentHex: string;
  title: LocalizedText;
  description: LocalizedText;
}

export interface TrophyDef {
  id: TrophyId;
  rarity: TrophyRarity;
  category: 'memory' | 'pyramid' | 'sequence' | 'isotope' | 'prestige';
  xpBonus: number;
  target: number;
  iconName: 'brain' | 'layers' | 'sparkles' | 'zap' | 'target' | 'crown' | 'gem' | 'star' | 'trophy' | 'award';
  title: LocalizedText;
  description: LocalizedText;
}

export interface MemoryLevelConfig {
  level: number;
  pairs: number;
  cols: number;
  theme: 'elements' | 'compounds' | 'cosmic' | 'energy' | 'quantum';
  matchMode: 'symbol_symbol' | 'symbol_name' | 'formula_pair';
  targetMoves: number;
  timeLimitSec: number | null;
  xpReward: number;
  accentHex: string;
  label: LocalizedText;
}

export interface MemoryCardDef {
  uid: string;
  pairId: string;
  displayText: string;
  subText: string;
  symbolTag: string;
  accentHex: string;
  flipped: boolean;
  matched: boolean;
}

export interface PyramidQuestionDef {
  id: string;
  tier: number; // 1..10
  category: PyramidCategoryId;
  prompt: LocalizedText;
  options: [LocalizedText, LocalizedText, LocalizedText, LocalizedText];
  correctIndex: 0 | 1 | 2 | 3;
  hint: LocalizedText;
  xpReward: number;
}

export interface IsotopeToken {
  id: string;
  symbol: string;
  name: string;
  isTarget: boolean;
  isTrap: boolean;
  xPct: number;
  yPct: number;
  spawnedAt: number;
  ttlMs: number;
  accentHex: string;
}

export interface GamificationState {
  xp: number;
  bestStreak: number;
  currentStreak: number;
  totalMatches: number;
  totalCorrectAnswers: number;
  memoryHighestLevel: number;
  memoryLevelStars: Record<number, number>;
  memoryLevelBestMoves: Record<number, number>;
  memoryPerfectLevels: number[];
  pyramidHighestTier: number;
  pyramidClearedCategories: PyramidCategoryId[];
  pyramidWins: number;
  sequenceBestRound: number;
  sequenceBestScore: number;
  isotopeBestScore: number;
  isotopeBestCombo: number;
  unlockedTrophies: TrophyId[];
  claimedRewards: RewardId[];
  equippedAura: RewardId | null;
  equippedTitle: RewardId | null;
}

export interface SaveState {
  version: number;
  language: Language;
  theme: ThemeMode;
  highestUnlockedLevel: number;
  completedLevels: Record<number, { bestIntegrity: number; attempts: number }>;
  achievements: AchievementId[];
  trapTriggersCount: number;
  inspectedElementIds: string[];
  unlockedSecretLevels: number[];
  unlockedPowers: AvatarPowerId[];
  activePower: AvatarPowerId | null;
  selectedAvatarId?: AvatarId;
  playerCallsign?: string;
  gamification?: GamificationState;
  voice: VoiceSettings;
}

