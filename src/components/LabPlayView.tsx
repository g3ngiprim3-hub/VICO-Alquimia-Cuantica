import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpCircle,
  CheckCircle2,
  Compass,
  FlaskConical,
  HelpCircle,
  KeyRound,
  Play,
  Radar,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Thermometer,
  Gauge,
  HeartPulse,
  Users,
  Wrench,
  Atom,
  Trash2,
  Zap,
  Pickaxe,
} from 'lucide-react';
import type {
  AvatarId,
  AvatarPowerId,
  CameraViewMode,
  CoopPlayerState,
  CoopTransportMode,
  HintFocusData,
  Language,
  LevelDefinition,
  LevelMeters,
  LuxEmotion,
  LuxMode,
  ResourceNodeKind,
  RtsResources,
  SideMissionDef,
  StageChestDef,
  StageDoorDef,
  StageInteractiveItemChoice,
  StageInteractiveItemDef,
  StageKeyDef,
  StationDefinition,
  TechAge,
  ThemeMode,
  VoiceSettings,
} from '../types/game';
import { getUiText } from '../data/i18n';
import { getAvatarById } from '../data/avatars';
import { getElementById } from '../data/elements';
import {
  computeReactorSeverity,
  createInitialControls,
  createInitialMeters,
  evaluateReaction,
} from '../engine/simulation';
import {
  AGE_ADVANCE_COSTS,
  AVATAR_POWERS,
  BEACON_COST,
  INITIAL_RTS_RESOURCES,
  REPAIR_COST,
  addResources,
  canAdvanceAge,
  createSectorWorld,
  hasEnoughResources,
  spendResources,
  syncSideMissions,
  tryInspectFieldItem,
  tryOpenChest,
  tryOpenSecretDoor,
  type SectorWorldState,
} from '../engine/rtsEngine';
import { detectHintTargetKind, resolveSectorEnvironment } from '../engine/firstPerson360';
import { CoopSessionController, isSameCoopPlayerFresh } from '../engine/coopEngine';
import { soundEngine } from '../audio/SoundEngine';
import { voiceEngine } from '../audio/VoiceEngine';
import { LuxAvatar } from './LuxAvatar';
import { CinematicDialogue } from './CinematicDialogue';
import { LabStageCanvas } from './LabStageCanvas';
import { CoopModal } from './CoopModal';

interface LabPlayViewProps {
  level: LevelDefinition;
  lang: Language;
  theme: ThemeMode;
  voiceSettings: VoiceSettings;
  isSpeaking: boolean;
  autostart: boolean;
  hasNextLevel: boolean;
  unlockedPowers: AvatarPowerId[];
  activePower: AvatarPowerId | null;
  selectedAvatarId: AvatarId;
  playerCallsign: string;
  onSelectAvatar: (avatarId: AvatarId) => void;
  onChangeCallsign: (callsign: string) => void;
  onTelemetryChange: (temperatureC: number, severity: 'stable' | 'alert' | 'critical') => void;
  onBurst: () => void;
  onLevelComplete: (levelId: number, finalMeters: LevelMeters) => void;
  onTrapTriggered: () => void;
  onUnlockPower: (powerId: AvatarPowerId) => void;
  onSelectPower: (powerId: AvatarPowerId | null) => void;
  onEnterSecretLevel: (secretLevelId: number) => void;
  onGoNextLevel: () => void;
  onGoLevels: () => void;
}

export const LabPlayView: React.FC<LabPlayViewProps> = ({
  level,
  lang,
  theme,
  voiceSettings,
  isSpeaking,
  autostart,
  hasNextLevel,
  unlockedPowers,
  activePower,
  selectedAvatarId,
  playerCallsign,
  onSelectAvatar,
  onChangeCallsign,
  onTelemetryChange,
  onBurst,
  onLevelComplete,
  onTrapTriggered,
  onUnlockPower,
  onSelectPower,
  onEnterSecretLevel,
  onGoNextLevel,
  onGoLevels,
}) => {
  const t = getUiText(lang);
  const currentAvatar = useMemo(() => getAvatarById(selectedAvatarId), [selectedAvatarId]);

  const [phase, setPhase] = useState<'briefing' | 'playing' | 'victory' | 'defeat'>(
    autostart ? 'playing' : 'briefing',
  );
  const [briefingIdx, setBriefingIdx] = useState(0);
  const [meters, setMeters] = useState<LevelMeters>(() => createInitialMeters(level));
  const [controls, setControls] = useState<Record<string, number | boolean>>(() =>
    createInitialControls(level),
  );
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [hintsRevealed, setHintsRevealed] = useState(0);
  const [luxEmotion, setLuxEmotion] = useState<LuxEmotion>(
    level.briefing[0]?.emotion ?? 'neutral',
  );
  const [dialogueText, setDialogueText] = useState<string>(
    autostart ? level.situation[lang] : level.briefing[0]?.text[lang] ?? level.situation[lang],
  );
  const [dialogueSpeaker, setDialogueSpeaker] = useState<string>(
    level.briefing[0]?.speaker[lang] ?? 'LUX-7',
  );
  const [dialogueLocalized, setDialogueLocalized] = useState<Record<Language, string>>(
    autostart ? level.situation : level.briefing[0]?.text ?? level.situation,
  );
  const [visualEffect, setVisualEffect] = useState<
    | 'explosion'
    | 'freeze'
    | 'spark'
    | 'smoke'
    | 'melt'
    | 'stabilize'
    | 'bubbles'
    | 'laser'
    | 'radiation'
    | 'fusion'
    | undefined
  >(undefined);
  const [effectKey, setEffectKey] = useState(0);
  const [isCinema, setIsCinema] = useState(false);
  const [cameraMode, setCameraMode] = useState<CameraViewMode>('third');
  const [activeHint, setActiveHint] = useState<HintFocusData | null>(null);
  const [nearStation, setNearStation] = useState<StationDefinition | null>(null);
  const [shakeActive, setShakeActive] = useState(false);
  const [glitchActive, setGlitchActive] = useState(false);

  const worldRef = useRef<SectorWorldState>(createSectorWorld(level.id, unlockedPowers));
  const [rtsResources, setRtsResources] = useState<RtsResources>({ ...INITIAL_RTS_RESOURCES });
  const [techAge, setTechAge] = useState<TechAge>(1);
  const [luxMode, setLuxMode] = useState<LuxMode>('escort');
  const [keysCollectedCount, setKeysCollectedCount] = useState(0);
  const [beaconsCount, setBeaconsCount] = useState(0);
  const [deployBeaconTrigger, setDeployBeaconTrigger] = useState(0);
  const [powerBurstKey, setPowerBurstKey] = useState(0);

  const [missionsState, setMissionsState] = useState<SideMissionDef[]>(() =>
    worldRef.current.missions.map((m) => ({ ...m })),
  );
  const [activeRpgChoices, setActiveRpgChoices] = useState<
    StageInteractiveItemChoice[] | undefined
  >(undefined);
  const [localBubbleText, setLocalBubbleText] = useState<string | undefined>(undefined);
  const bubbleTimerRef = useRef<number | null>(null);

  const [coopOpen, setCoopOpen] = useState(false);
  const [coopConnected, setCoopConnected] = useState(false);
  const [coopStatusLabel, setCoopStatusLabel] = useState('Offline');
  const [coopMode, setCoopMode] = useState<CoopTransportMode>('broadcast');
  const [remotePartner, setRemotePartner] = useState<CoopPlayerState | null>(null);
  const [hostOfferCode, setHostOfferCode] = useState('');
  const [guestAnswerCode, setGuestAnswerCode] = useState('');
  const [coopError, setCoopError] = useState('');

  const coopRef = useRef<CoopSessionController | null>(null);
  const lastSyncAtRef = useRef(0);
  const avatarRef = useRef<AvatarId>(selectedAvatarId);
  const callsignRef = useRef<string>(playerCallsign);
  const levelIdRef = useRef<number>(level.id);

  avatarRef.current = selectedAvatarId;
  callsignRef.current = playerCallsign;
  levelIdRef.current = level.id;

  const pushLocalBubble = useCallback((msg: string, durationMs = 4200) => {
    setLocalBubbleText(msg);
    if (bubbleTimerRef.current !== null) {
      window.clearTimeout(bubbleTimerRef.current);
    }
    bubbleTimerRef.current = window.setTimeout(() => {
      setLocalBubbleText(undefined);
      bubbleTimerRef.current = null;
    }, durationMs);
  }, []);

  const refreshMissions = useCallback(() => {
    const res = syncSideMissions(worldRef.current);
    if (
      res.bonusResources.energy > 0 ||
      res.bonusResources.alloy > 0 ||
      res.bonusResources.data > 0
    ) {
      setRtsResources((prev) => addResources(prev, res.bonusResources));
      soundEngine.play('powerup');
    }
    setMissionsState(worldRef.current.missions.map((m) => ({ ...m })));
    return res;
  }, []);

  // Initialize P2P Co-Op controller lifecycle
  useEffect(() => {
    const ctrl = new CoopSessionController();
    coopRef.current = ctrl;
    ctrl.setListeners(
      (msg) => {
        if (msg.type === 'hello') {
          setRemotePartner({
            peerId: msg.peerId,
            callsign: msg.callsign,
            avatarId: msg.avatarId,
            levelId: msg.levelId,
            x: 0.28,
            y: 0.72,
            facing: 1,
            walkPhase: 0,
            speed: 0,
            updatedAt: Date.now(),
            bubbleText: 'Co-Op Ready!',
            bubbleUntil: Date.now() + 3600,
          });
          ctrl.send({
            type: 'hello',
            peerId: ctrl.localPeerId,
            callsign: callsignRef.current,
            avatarId: avatarRef.current,
            levelId: levelIdRef.current,
          });
        } else if (msg.type === 'state') {
          setRemotePartner((prev) => ({
            ...msg.player,
            bubbleText: prev?.bubbleText,
            bubbleUntil: prev?.bubbleUntil,
          }));
        } else if (msg.type === 'ping') {
          soundEngine.play('hologram');
          setRemotePartner((prev) =>
            prev
              ? {
                  ...prev,
                  bubbleText: `${msg.emote} ${msg.text}`.trim(),
                  bubbleUntil: Date.now() + 4500,
                  updatedAt: Date.now(),
                }
              : null,
          );
        } else if (msg.type === 'reaction') {
          soundEngine.play('click');
          setRemotePartner((prev) =>
            prev
              ? {
                  ...prev,
                  bubbleText: msg.summary || '⚡ Telemetry Sync',
                  bubbleUntil: Date.now() + 3400,
                  updatedAt: Date.now(),
                }
              : null,
          );
        }
      },
      (connected, label, mode) => {
        setCoopConnected(connected);
        setCoopStatusLabel(label);
        setCoopMode(mode);
        if (!connected) {
          setRemotePartner(null);
        }
      },
    );

    return () => {
      ctrl.disconnectAll();
      if (bubbleTimerRef.current !== null) {
        window.clearTimeout(bubbleTimerRef.current);
      }
    };
  }, []);

  // Re-broadcast hello whenever avatar or callsign changes while linked
  useEffect(() => {
    if (!coopConnected || !coopRef.current) return;
    coopRef.current.send({
      type: 'hello',
      peerId: coopRef.current.localPeerId,
      callsign: playerCallsign,
      avatarId: selectedAvatarId,
      levelId: level.id,
    });
  }, [coopConnected, selectedAvatarId, playerCallsign, level.id]);

  // Reset level state whenever level.id changes
  useEffect(() => {
    const initialM = createInitialMeters(level);
    setMeters(initialM);
    setControls(createInitialControls(level));
    setSelectedItems([]);
    setHintsRevealed(0);
    setActiveHint(null);
    setVisualEffect(undefined);
    setEffectKey(0);
    setNearStation(null);
    setShakeActive(false);
    setGlitchActive(false);
    setActiveRpgChoices(undefined);
    setLocalBubbleText(undefined);
    worldRef.current = createSectorWorld(level.id, unlockedPowers);
    setMissionsState(worldRef.current.missions.map((m) => ({ ...m })));
    setKeysCollectedCount(0);
    setBeaconsCount(0);

    if (autostart) {
      setPhase('playing');
      setLuxEmotion('neutral');
      setDialogueSpeaker('LUX-7');
      setDialogueLocalized(level.situation);
      setDialogueText(level.situation[lang]);
    } else {
      setPhase('briefing');
      setBriefingIdx(0);
      const first = level.briefing[0];
      setLuxEmotion(first?.emotion ?? 'neutral');
      setDialogueSpeaker(first?.speaker[lang] ?? 'LUX-7');
      setDialogueLocalized(first?.text ?? level.situation);
      setDialogueText(first?.text[lang] ?? level.situation[lang]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level.id]);

  // Update dialogue & active in-canvas hint text on language switch
  useEffect(() => {
    if (activeHint) {
      const hintObj = level.hints[activeHint.hintIndex];
      if (hintObj) {
        setActiveHint((prev) => (prev ? { ...prev, text: hintObj[lang] } : null));
      }
    }
    if (phase === 'briefing') {
      const line = level.briefing[briefingIdx];
      if (line) {
        setDialogueSpeaker(line.speaker[lang]);
        setDialogueText(line.text[lang]);
        return;
      }
    }
    setDialogueText(dialogueLocalized[lang]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, phase, briefingIdx, level, dialogueLocalized]);

  const severity = useMemo(() => computeReactorSeverity(meters), [meters]);

  useEffect(() => {
    onTelemetryChange(meters.temperatureC, severity);
    soundEngine.updateHumIntensity(meters.temperatureC, meters.integrityPct);
  }, [meters.temperatureC, meters.integrityPct, severity, onTelemetryChange]);

  const reactorBorderClass =
    severity === 'critical'
      ? 'reactor-critical'
      : severity === 'alert'
        ? 'reactor-alert'
        : 'reactor-stable';

  const triggerExplosionEffects = () => {
    setShakeActive(true);
    setGlitchActive(true);
    onBurst();
    window.setTimeout(() => setShakeActive(false), 520);
    window.setTimeout(() => setGlitchActive(false), 620);
  };

  const handleToggleItem = (id: string) => {
    soundEngine.play('click');
    setSelectedItems((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleControlChange = (id: string, value: number | boolean) => {
    soundEngine.play('click');
    setControls((prev) => ({ ...prev, [id]: value }));
  };

  const handleNextBriefing = () => {
    soundEngine.play('click');
    setActiveRpgChoices(undefined);
    const nextIdx = briefingIdx + 1;
    if (nextIdx < level.briefing.length) {
      setBriefingIdx(nextIdx);
      const line = level.briefing[nextIdx];
      setLuxEmotion(line.emotion);
      setDialogueSpeaker(line.speaker[lang]);
      setDialogueLocalized(line.text);
      setDialogueText(line.text[lang]);
      voiceEngine.speak(line.text[lang], lang, voiceSettings);
    } else {
      setPhase('playing');
      setLuxEmotion('neutral');
      setDialogueSpeaker('LUX-7');
      setDialogueLocalized(level.objectiveSummary);
      setDialogueText(level.objectiveSummary[lang]);
    }
  };

  const handleSkipBriefing = () => {
    soundEngine.play('click');
    voiceEngine.stop();
    setActiveRpgChoices(undefined);
    setPhase('playing');
    setLuxEmotion('neutral');
    setDialogueSpeaker('LUX-7');
    setDialogueLocalized(level.objectiveSummary);
    setDialogueText(level.objectiveSummary[lang]);
  };

  const handleExecute = () => {
    setActiveRpgChoices(undefined);
    const result = evaluateReaction(level, selectedItems, controls, meters);
    let nextMeters = result.nextMeters;
    if (result.outcome === 'trap' && activePower === 'cryo_aegis' && nextMeters.integrityPct < meters.integrityPct) {
      const absorbed = Math.round((meters.integrityPct - nextMeters.integrityPct) * 0.45);
      nextMeters = { ...nextMeters, integrityPct: Math.min(100, nextMeters.integrityPct + absorbed) };
    }

    setMeters(nextMeters);
    setLuxEmotion(result.emotion);
    setDialogueSpeaker('LUX-7');
    setDialogueLocalized(result.feedback);
    setDialogueText(result.feedback[lang]);
    setVisualEffect(result.visualEffect);
    setEffectKey((k) => k + 1);
    pushLocalBubble(
      result.outcome === 'win'
        ? `★ ${level.code} OK!`
        : result.outcome === 'trap'
          ? '⚠ Alert!'
          : '⚡ Synthesis...',
      3000,
    );

    if (coopConnected && coopRef.current) {
      coopRef.current.send({
        type: 'reaction',
        peerId: coopRef.current.localPeerId,
        callsign: playerCallsign,
        levelId: level.id,
        summary: result.outcome === 'win' ? `★ ${level.code} OK!` : `⚡ ${level.code}`,
      });
    }

    soundEngine.play(result.sound);
    voiceEngine.speak(
      result.feedback[lang],
      lang,
      voiceSettings,
      result.overridePitchShift ?? 1.0,
    );

    if (result.outcome === 'trap') {
      onTrapTriggered();
      if (result.visualEffect === 'explosion' || result.visualEffect === 'spark') {
        triggerExplosionEffects();
      }
    }

    if (nextMeters.integrityPct <= 0) {
      setActiveHint(null);
      setPhase('defeat');
      soundEngine.play('alarm');
      return;
    }

    if (result.outcome === 'win') {
      setActiveHint(null);
      setPhase('victory');
      if (level.id === 10) {
        soundEngine.play('hologram');
      }
      onLevelComplete(level.id, nextMeters);
      return;
    }

    if (result.outcome === 'step') {
      setSelectedItems([]);
    }
  };

  const handleCollectKey = (picked: StageKeyDef) => {
    setKeysCollectedCount(worldRef.current.collectedKeyIds.length);
    refreshMissions();
    setActiveRpgChoices(undefined);
    const msg = {
      es: `¡Llave encontrada: ${picked.label.es}! Acércate a un cofre sellado o a la Compuerta Secreta y pulsa [E].`,
      en: `Key acquired: ${picked.label.en}! Approach a locked chest or Secret Blast Door and press [E].`,
      zh: `获得钥匙：${picked.label.zh}！靠近装甲宝箱或隐藏密室门并按 [E] 开启。`,
    };
    setLuxEmotion('happy');
    setDialogueSpeaker('LUX-7');
    setDialogueLocalized(msg);
    setDialogueText(msg[lang]);
    pushLocalBubble(`🔑 ${picked.label[lang]}`, 3600);
  };

  const handleOpenChest = (chest: StageChestDef) => {
    const res = tryOpenChest(worldRef.current, chest.id);
    setActiveRpgChoices(undefined);
    if (res.status === 'locked') {
      soundEngine.play('alarm');
      const lockedMsg = {
        es: `El ${chest.label.es} requiere su llave dorada. Explora las esquinas del laboratorio para encontrarla.`,
        en: `${chest.label.en} requires its golden key. Explore the sector corners through the Fog of War.`,
        zh: `${chest.label.zh} 已上锁！请穿过战争迷雾在实验室角落寻找金色钥匙。`,
      };
      setLuxEmotion('alert');
      setDialogueSpeaker('LUX-7');
      setDialogueLocalized(lockedMsg);
      setDialogueText(lockedMsg[lang]);
      return;
    }
    if (res.status === 'opened') {
      soundEngine.play('chest');
      setRtsResources((prev) => addResources(prev, res.chest.rewardResources));
      if (res.chest.rewardPower) {
        soundEngine.play('powerup');
        onUnlockPower(res.chest.rewardPower);
        onSelectPower(res.chest.rewardPower);
        setPowerBurstKey((k) => k + 1);
      }
      refreshMissions();
      const pDef = res.chest.rewardPower ? AVATAR_POWERS[res.chest.rewardPower] : null;
      const openMsg = {
        es: pDef
          ? `¡Cofre abierto! Poder oculto desbloqueado: ${pDef.name.es} + recursos tácticos.`
          : '¡Cofre abierto! Recursos cuánticos añadidos a tu reserva.',
        en: pDef
          ? `Chest opened! Hidden Power unlocked: ${pDef.name.en} + tactical resources.`
          : 'Chest opened! Quantum resources added to your stockpile.',
        zh: pDef
          ? `宝箱已开启！解锁隐藏觉醒技能：${pDef.name.zh}，并获得大量战术资源！`
          : '宝箱已开启！科研战术资源已入库。',
      };
      setLuxEmotion('happy');
      setDialogueSpeaker('LUX-7');
      setDialogueLocalized(openMsg);
      setDialogueText(openMsg[lang]);
      pushLocalBubble(pDef ? `★ ${pDef.name[lang]}` : '★ Relic Loot!', 3800);
    }
  };

  const handleInspectItem = (item: StageInteractiveItemDef) => {
    const res = tryInspectFieldItem(worldRef.current, item.id);
    if (res.status === 'not_found') return;

    soundEngine.play('hologram');
    setLuxEmotion('happy');
    setDialogueSpeaker(item.speaker[lang]);
    setDialogueLocalized(item.dialogue);
    setDialogueText(item.dialogue[lang]);
    setActiveRpgChoices(item.choices);
    pushLocalBubble(item.label[lang], 4200);
    voiceEngine.speak(item.dialogue[lang], lang, voiceSettings);

    if (res.status === 'first_inspect') {
      setRtsResources((prev) => addResources(prev, item.rewardResources));
      refreshMissions();
    }
  };

  const handleSelectRpgChoice = (choice: StageInteractiveItemChoice) => {
    soundEngine.play('powerup');
    if (choice.resourceBonus) {
      setRtsResources((prev) => addResources(prev, choice.resourceBonus!));
    }
    if (choice.integrityBonus) {
      setMeters((prev) => ({
        ...prev,
        integrityPct: Math.min(100, prev.integrityPct + choice.integrityBonus!),
      }));
    }
    setActiveRpgChoices(undefined);
    setLuxEmotion('happy');
    setDialogueLocalized(choice.reply);
    setDialogueText(choice.reply[lang]);
    pushLocalBubble(choice.label[lang], 3200);
  };

  const handleLocalMoveSync = useCallback(
    (pos: { x: number; y: number; facing: 1 | -1; walkPhase: number; speed: number }) => {
      const now = Date.now();
      if (!coopConnected || !coopRef.current || now - lastSyncAtRef.current < 80) return;
      lastSyncAtRef.current = now;
      coopRef.current.send({
        type: 'state',
        player: {
          peerId: coopRef.current.localPeerId,
          callsign: callsignRef.current,
          avatarId: avatarRef.current,
          levelId: levelIdRef.current,
          x: pos.x,
          y: pos.y,
          facing: pos.facing,
          walkPhase: pos.walkPhase,
          speed: pos.speed,
          updatedAt: now,
        },
      });
    },
    [coopConnected],
  );

  const handleTriggerDoor = (door: StageDoorDef) => {
    const res = tryOpenSecretDoor(worldRef.current, door.id);
    if (res.status === 'locked') {
      soundEngine.play('alarm');
      const lockMsg = {
        es: `Compuerta Secreta sellada. Busca la Llave Cámara Secreta entre la niebla del sector.`,
        en: `Secret Blast Door locked. Search the sector Fog of War for the Secret Vault Key.`,
        zh: `隐藏装甲秘门已锁。请在扇区迷雾中寻找“密室门禁钥匙”。`,
      };
      setLuxEmotion('alert');
      setDialogueSpeaker('LUX-7');
      setDialogueLocalized(lockMsg);
      setDialogueText(lockMsg[lang]);
      return;
    }
    if (res.status === 'unlocked') {
      soundEngine.play('door');
      onEnterSecretLevel(res.door.targetSecretLevelId);
    }
  };

  const handleHarvestResource = (patch: RtsResources, _kind: ResourceNodeKind) => {
    setRtsResources((prev) => addResources(prev, patch));
  };

  const handleAdvanceAge = () => {
    const cost = AGE_ADVANCE_COSTS[techAge];
    if (!cost || !canAdvanceAge(rtsResources, techAge)) return;
    soundEngine.play('ageup');
    setRtsResources((prev) => spendResources(prev, cost));
    const nextAge = (techAge + 1) as TechAge;
    setTechAge(nextAge);
    setPowerBurstKey((k) => k + 1);
    const ageMsg = {
      es: `¡Avance de Era Tecnológica a Era ${nextAge}! Velocidad de equipo, visión y eficiencia aumentadas.`,
      en: `Tech Age Advanced to Era ${nextAge}! Team speed, vision radius, and harvest efficiency boosted.`,
      zh: `科技时代升级至 Era ${nextAge}！小队移速、战争迷雾视野与采集效率大幅提升！`,
    };
    setLuxEmotion('happy');
    setDialogueSpeaker('LUX-7');
    setDialogueLocalized(ageMsg);
    setDialogueText(ageMsg[lang]);
  };

  const handleDeployBeacon = () => {
    if (!hasEnoughResources(rtsResources, BEACON_COST)) return;
    setRtsResources((prev) => spendResources(prev, BEACON_COST));
    setDeployBeaconTrigger((c) => c + 1);
  };

  const handleRepairCore = () => {
    if (meters.integrityPct >= 100 || !hasEnoughResources(rtsResources, REPAIR_COST)) return;
    soundEngine.play('powerup');
    setRtsResources((prev) => spendResources(prev, REPAIR_COST));
    setMeters((prev) => ({ ...prev, integrityPct: Math.min(100, prev.integrityPct + 20) }));
  };

  const handleInteractStation = (station: StationDefinition) => {
    setActiveRpgChoices(undefined);
    if (phase === 'briefing') {
      handleSkipBriefing();
      return;
    }
    if (phase !== 'playing') return;

    if ((station.kind === 'reactor' || station.kind === 'synthesis') && selectedItems.length > 0) {
      handleExecute();
      return;
    }

    soundEngine.play('click');
    const promptMsg = {
      es: `Estación detectada: ${station.label.es}. Selecciona elementos o controles del Sintetizador para operar aquí.`,
      en: `Station locked: ${station.label.en}. Select elements or Synthesizer controls to operate here.`,
      zh: `已连接工作站：${station.label.zh}。请在下方选择元素或物理控制后执行实验。`,
    };
    setLuxEmotion('neutral');
    setDialogueSpeaker('LUX-7');
    setDialogueLocalized(promptMsg);
    setDialogueText(promptMsg[lang]);
  };

  const handleResetLevel = () => {
    soundEngine.play('click');
    voiceEngine.stop();
    setActiveRpgChoices(undefined);
    setLocalBubbleText(undefined);
    setMeters(createInitialMeters(level));
    setControls(createInitialControls(level));
    setSelectedItems([]);
    setActiveHint(null);
    setVisualEffect(undefined);
    setEffectKey(0);
    setPhase('playing');
    setLuxEmotion('neutral');
    setDialogueSpeaker('LUX-7');
    setDialogueLocalized(level.situation);
    setDialogueText(level.situation[lang]);
  };

  const handleRequestHint = () => {
    soundEngine.play('click');
    if (hintsRevealed < level.hints.length) {
      const nextCount = hintsRevealed + 1;
      setHintsRevealed(nextCount);
      const hintObj = level.hints[nextCount - 1];
      const hintText = hintObj[lang];
      setActiveHint({
        text: hintText,
        targetKind: detectHintTargetKind(hintText, nextCount - 1),
        hintIndex: nextCount - 1,
        key: Date.now(),
      });
      setDialogueLocalized(hintObj);
      setDialogueText(hintText);
      setLuxEmotion('neutral');
      voiceEngine.speak(hintText, lang, voiceSettings);
    }
  };

  const statusText =
    severity === 'critical'
      ? t.meters.statusCritical
      : severity === 'alert'
        ? t.meters.statusAlert
        : t.meters.statusStable;

  const statusColorClass =
    severity === 'critical'
      ? 'text-rose-600 dark:text-rose-400'
      : severity === 'alert'
        ? 'text-amber-600 dark:text-amber-400'
        : 'text-emerald-600 dark:text-cyan-400';

  return (
    <section
      aria-label={level.title[lang]}
      className={`w-full flex flex-col gap-5 ${shakeActive ? 'animate-lab-shake' : ''}`}
    >
      {/* Top Sector Banner & Live Vital Meters */}
      <div
        className={`glass-panel rounded-2xl border p-3.5 sm:p-4 bg-white/80 dark:bg-slate-900/75 ${reactorBorderClass}`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
              <span>{t.lab.sectorPrefix} {level.id}</span>
              <span aria-hidden="true">·</span>
              <span>{level.code}</span>
              <span aria-hidden="true">·</span>
              <span>{level.concept[lang]}</span>
              <span aria-hidden="true">·</span>
              <span data-testid="reactor-status" className={`font-semibold ${statusColorClass}`}>
                {statusText}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
              {level.title[lang]}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-3xl">
              {level.situation[lang]}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-3 shrink-0">
            {/* Temperature Meter */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-700/70 bg-slate-50/90 dark:bg-slate-950/60 px-2.5 sm:px-3 py-2 min-w-[88px]">
              <div className="flex items-center gap-1 text-[10px] sm:text-[11px] font-medium text-slate-500 dark:text-slate-400 leading-tight">
                <Thermometer className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>{t.meters.temperature}</span>
              </div>
              <div
                data-testid="meter-temp"
                className="mt-0.5 text-base sm:text-xl font-mono font-semibold text-slate-900 dark:text-white"
              >
                {meters.temperatureC}°C
              </div>
            </div>

            {/* Pressure / pH / SF6 / Osmolarity / Photocurrent / Radiation / Magnetic Field / Voltage / Pack 3 */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-700/70 bg-slate-50/90 dark:bg-slate-950/60 px-2.5 sm:px-3 py-2 min-w-[88px]">
              <div className="flex items-center gap-1 text-[10px] sm:text-[11px] font-medium text-slate-500 dark:text-slate-400 leading-tight">
                <Gauge className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
                <span>
                  {meters.ph !== undefined
                    ? t.meters.ph
                    : meters.albedoPct !== undefined
                      ? t.meters.albedo
                      : meters.mwOutput !== undefined
                        ? t.meters.mwOutput
                        : meters.so2Ppm !== undefined
                          ? t.meters.so2
                          : meters.h2sPpm !== undefined
                            ? t.meters.h2s
                            : meters.dustPct !== undefined
                              ? t.meters.dust
                              : meters.sf6Pct !== undefined
                                ? t.meters.sf6
                                : meters.osmolarityPct !== undefined
                                  ? t.meters.osmolarity
                                  : meters.photocurrentMa !== undefined
                                    ? t.meters.photocurrent
                                    : meters.radiationMsv !== undefined
                                      ? t.meters.radiation
                                      : meters.magneticFieldTesla !== undefined
                                        ? t.meters.magneticField
                                        : meters.h2o2Pct !== undefined
                                          ? t.meters.h2o2
                                          : meters.capacitanceKf !== undefined
                                            ? t.meters.capacitance
                                            : meters.entanglementFidelityPct !== undefined
                                              ? t.meters.fidelity
                                              : meters.anomalyEnergyTeV !== undefined
                                                ? t.meters.anomaly
                                                : meters.voltageV !== undefined
                                                  ? t.meters.voltage
                                                  : t.meters.pressure}
                </span>
              </div>
              <div
                data-testid="meter-secondary"
                className="mt-0.5 text-base sm:text-xl font-mono font-semibold text-slate-900 dark:text-white"
              >
                {meters.ph !== undefined
                  ? meters.carbonateSatPct !== undefined
                    ? meters.ph.toFixed(2)
                    : meters.ph.toFixed(1)
                  : meters.albedoPct !== undefined
                    ? `${meters.albedoPct}%`
                    : meters.mwOutput !== undefined
                      ? `${meters.mwOutput} MW`
                      : meters.so2Ppm !== undefined
                        ? `${meters.so2Ppm} ppm`
                        : meters.h2sPpm !== undefined
                          ? `${meters.h2sPpm} ppm`
                          : meters.dustPct !== undefined
                            ? `${meters.dustPct}%`
                            : meters.sf6Pct !== undefined
                              ? `${meters.sf6Pct}%`
                              : meters.osmolarityPct !== undefined
                                ? `${meters.osmolarityPct.toFixed(1)}%`
                                : meters.photocurrentMa !== undefined
                                  ? `${meters.photocurrentMa} mA`
                                  : meters.radiationMsv !== undefined
                                    ? `${meters.radiationMsv} mSv/h`
                                    : meters.magneticFieldTesla !== undefined
                                      ? `${meters.magneticFieldTesla.toFixed(1)} T`
                                      : meters.h2o2Pct !== undefined
                                        ? `${meters.h2o2Pct}%`
                                        : meters.capacitanceKf !== undefined
                                          ? `${meters.capacitanceKf} kF`
                                          : meters.entanglementFidelityPct !== undefined
                                            ? `${meters.entanglementFidelityPct}%`
                                            : meters.anomalyEnergyTeV !== undefined
                                              ? `${meters.anomalyEnergyTeV} TeV`
                                              : meters.voltageV !== undefined
                                                ? `${meters.voltageV} V`
                                                : `${meters.pressureAtm.toFixed(1)} atm`}
              </div>
            </div>

            {/* Integrity Meter */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-700/70 bg-slate-50/90 dark:bg-slate-950/60 px-2.5 sm:px-3 py-2 min-w-[88px]">
              <div className="flex items-center gap-1 text-[10px] sm:text-[11px] font-medium text-slate-500 dark:text-slate-400 leading-tight">
                <HeartPulse className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                <span>{t.meters.integrity}</span>
              </div>
              <div
                data-testid="meter-integrity"
                className={`mt-0.5 text-base sm:text-xl font-mono font-semibold ${
                  meters.integrityPct <= 35
                    ? 'text-rose-600 dark:text-rose-400'
                    : meters.integrityPct <= 70
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-emerald-600 dark:text-emerald-400'
                }`}
              >
                {meters.integrityPct}%
              </div>
            </div>
          </div>
        </div>

        {/* Secondary Live Telemetry Strip for specialized levels */}
        {(meters.sf6Pct !== undefined ||
          meters.shieldInstalled !== undefined ||
          meters.powerOutputKw !== undefined ||
          meters.coilCooled !== undefined ||
          meters.radiationMsv !== undefined ||
          meters.osmolarityPct !== undefined ||
          meters.h2o2Pct !== undefined ||
          meters.capacitanceKf !== undefined ||
          meters.entanglementFidelityPct !== undefined ||
          meters.anomalyEnergyTeV !== undefined ||
          meters.albedoPct !== undefined ||
          meters.mwOutput !== undefined ||
          meters.so2Ppm !== undefined ||
          meters.carbonateSatPct !== undefined ||
          meters.h2sPpm !== undefined ||
          meters.dustPct !== undefined) && (
          <div className="mt-3 pt-3 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center gap-4 text-xs font-mono text-slate-600 dark:text-slate-300">
            {meters.sf6Pct !== undefined && (
              <>
                <span>
                  {t.meters.pressure}: {meters.pressureAtm.toFixed(1)} atm
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {t.meters.n2}: {meters.n2Pct ?? 0}%
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {t.meters.o2}: {meters.o2Pct ?? 0}%
                </span>
              </>
            )}
            {meters.shieldInstalled !== undefined && (
              <span
                className={
                  meters.shieldInstalled
                    ? 'text-emerald-600 dark:text-cyan-400 font-semibold'
                    : 'text-amber-600 dark:text-amber-400'
                }
              >
                {meters.shieldInstalled ? t.lab.shieldReady : t.lab.shieldMissing}
              </span>
            )}
            {meters.powerOutputKw !== undefined && (
              <span>
                {t.meters.power}: {meters.powerOutputKw} kW
              </span>
            )}
            {meters.coPpm !== undefined && (
              <>
                <span aria-hidden="true">·</span>
                <span
                  className={
                    (meters.coPpm ?? 0) > 0
                      ? 'text-rose-600 dark:text-rose-400 font-semibold'
                      : ''
                  }
                >
                  {t.meters.co}: {meters.coPpm ?? 0} ppm
                </span>
              </>
            )}
            {meters.coilCooled !== undefined && (
              <>
                <span aria-hidden="true">·</span>
                <span
                  className={
                    meters.coilCooled
                      ? 'text-emerald-600 dark:text-cyan-400 font-semibold'
                      : 'text-amber-600 dark:text-amber-400'
                  }
                >
                  {meters.coilCooled ? t.meters.coilsReady : t.meters.coilsWarm}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {t.meters.plasmaTemp}: {meters.plasmaTempMk ?? 0} MK
                </span>
              </>
            )}
            {meters.carbonateSatPct !== undefined && (
              <span className="text-cyan-700 dark:text-cyan-300 font-semibold">
                {t.meters.carbonateSat}: {meters.carbonateSatPct}%
              </span>
            )}
            {meters.h2sPpm !== undefined && (
              <span className="text-amber-600 dark:text-amber-300 font-semibold">
                {t.meters.h2s}: {meters.h2sPpm} ppm
              </span>
            )}
            {meters.dustPct !== undefined && (
              <span className="text-orange-600 dark:text-orange-300 font-semibold">
                {t.meters.dust}: {meters.dustPct}%
              </span>
            )}
            {(meters.osmolarityPct !== undefined ||
              meters.radiationMsv !== undefined ||
              meters.h2o2Pct !== undefined ||
              meters.capacitanceKf !== undefined ||
              meters.entanglementFidelityPct !== undefined ||
              meters.anomalyEnergyTeV !== undefined ||
              meters.albedoPct !== undefined ||
              meters.mwOutput !== undefined ||
              meters.so2Ppm !== undefined ||
              meters.carbonateSatPct !== undefined ||
              meters.h2sPpm !== undefined ||
              meters.dustPct !== undefined) && (
              <span>
                {t.meters.pressure}: {meters.pressureAtm.toFixed(1)} atm
              </span>
            )}
          </div>
        )}
      </div>

      {/* Main Split Workspace: Left Interactive Canvas Stage + Right LUX-7 & Hints */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left/Center Interactive Stage */}
        <div
          className={`${
            isCinema ? 'lg:col-span-12' : 'lg:col-span-7'
          } glass-panel rounded-2xl border p-4 bg-white/80 dark:bg-slate-900/75 ${reactorBorderClass} flex flex-col gap-3`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <FlaskConical className="w-4 h-4 text-cyan-500 shrink-0" />
              <span>{t.lab.synthesizerTray}</span>
            </h2>
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              {nearStation && (
                <span className="text-cyan-600 dark:text-cyan-300 font-semibold">
                  [{nearStation.label[lang]}]
                </span>
              )}
              <span className="text-cyan-700 dark:text-cyan-300">
                {level.targetConditionLabel[lang]}
              </span>
              <button
                type="button"
                data-testid="coop-open-btn"
                onClick={() => {
                  soundEngine.play('click');
                  setCoopOpen(true);
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors ${
                  coopConnected
                    ? 'bg-emerald-600/20 border-emerald-400/60 text-emerald-700 dark:text-emerald-300'
                    : 'bg-indigo-600/15 hover:bg-indigo-600/25 border-indigo-400/50 text-indigo-700 dark:text-indigo-200'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: currentAvatar.accentColor }}
                />
                <span>
                  {currentAvatar.name[lang]
                    .replace(/^(Dr\.|Dra\.|Ing\.|Comandante|Commander|Eng\.)\s*/i, '')
                    .split(/[\s·]/)[0]}
                </span>
                <Users className="w-3.5 h-3.5" />
                <span>{t.coop.btnOpen}</span>
                {coopConnected && remotePartner && (
                  <span className="px-1 rounded bg-emerald-500 text-slate-950 font-bold">
                    +P2
                  </span>
                )}
              </button>
            </div>
          </div>

          <LabStageCanvas
            levelId={level.id}
            lang={lang}
            theme={theme}
            meters={meters}
            controls={controls}
            selectedItems={selectedItems}
            stations={level.stations ?? []}
            visualEffect={visualEffect}
            effectKey={effectKey}
            powerBurstKey={powerBurstKey}
            severity={severity}
            luxEmotion={luxEmotion}
            isVictory={phase === 'victory'}
            isCinema={isCinema}
            cameraMode={cameraMode}
            environment={resolveSectorEnvironment(level.id, level.environment)}
            activeHint={activeHint}
            worldRef={worldRef}
            techAge={techAge}
            luxMode={luxMode}
            activePower={activePower}
            avatarId={selectedAvatarId}
            callsign={playerCallsign}
            coopRemotePlayer={
              remotePartner && isSameCoopPlayerFresh(remotePartner) ? remotePartner : null
            }
            localBubbleText={localBubbleText}
            onToggleCinema={() => setIsCinema((v) => !v)}
            onToggleCameraMode={() => setCameraMode((m) => (m === 'third' ? 'first' : 'third'))}
            onDismissHint={() => setActiveHint(null)}
            onInteractStation={handleInteractStation}
            onNearStationChange={setNearStation}
            onCollectKey={handleCollectKey}
            onOpenChest={handleOpenChest}
            onTriggerDoor={handleTriggerDoor}
            onInspectItem={handleInspectItem}
            onLocalMoveSync={handleLocalMoveSync}
            onHarvestResource={handleHarvestResource}
            onBeaconSync={(cnt) => {
              setBeaconsCount(cnt);
              refreshMissions();
            }}
            deployBeaconTrigger={deployBeaconTrigger}
          />

          {/* Age-of-Empires Style Tactical Command Strip & Avatar Powers */}
          <div className="rounded-xl border border-slate-200/80 dark:border-slate-700/70 bg-slate-100/80 dark:bg-slate-950/65 px-3 py-2.5 flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
              <div className="flex flex-wrap items-center gap-3 text-slate-700 dark:text-slate-200">
                <span className="inline-flex items-center gap-1 font-semibold text-cyan-600 dark:text-cyan-300">
                  <Zap className="w-3.5 h-3.5" /> {rtsResources.energy}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-300">
                  <Wrench className="w-3.5 h-3.5" /> {rtsResources.alloy}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-purple-600 dark:text-purple-300">
                  <Atom className="w-3.5 h-3.5" /> {rtsResources.data}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-yellow-600 dark:text-yellow-300">
                  <KeyRound className="w-3.5 h-3.5" /> {keysCollectedCount}/{worldRef.current.keys.length}
                </span>
                <span className="text-slate-500 dark:text-slate-400">
                  ERA {techAge} · RADAR {beaconsCount}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {AGE_ADVANCE_COSTS[techAge] && (
                  <button
                    type="button"
                    data-testid="rts-age-btn"
                    disabled={!canAdvanceAge(rtsResources, techAge)}
                    onClick={handleAdvanceAge}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-semibold cursor-pointer transition-colors"
                  >
                    <ArrowUpCircle className="w-3 h-3" />
                    <span>
                      {lang === 'es' ? `Era ${techAge + 1}` : lang === 'zh' ? `升级时代 ${techAge + 1}` : `Age ${techAge + 1}`}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  data-testid="rts-beacon-btn"
                  disabled={!hasEnoughResources(rtsResources, BEACON_COST)}
                  onClick={handleDeployBeacon}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white font-semibold cursor-pointer transition-colors"
                >
                  <Radar className="w-3 h-3" />
                  <span>{lang === 'es' ? 'Baliza' : lang === 'zh' ? '部署信标' : 'Beacon'}</span>
                </button>

                <button
                  type="button"
                  data-testid="rts-lux-mode-btn"
                  onClick={() => {
                    soundEngine.play('click');
                    setLuxMode((m) => (m === 'escort' ? 'gather' : 'escort'));
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-semibold cursor-pointer transition-colors ${
                    luxMode === 'gather'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <Pickaxe className="w-3 h-3" />
                  <span>
                    LUX:{' '}
                    {luxMode === 'gather'
                      ? lang === 'es'
                        ? 'Recolectar'
                        : lang === 'zh'
                          ? '自动采集'
                          : 'Gather'
                      : lang === 'es'
                        ? 'Escolta'
                        : lang === 'zh'
                          ? '护航'
                          : 'Escort'}
                  </span>
                </button>

                <button
                  type="button"
                  data-testid="rts-repair-btn"
                  disabled={meters.integrityPct >= 100 || !hasEnoughResources(rtsResources, REPAIR_COST)}
                  onClick={handleRepairCore}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-semibold cursor-pointer transition-colors"
                >
                  <HeartPulse className="w-3 h-3" />
                  <span>+20%</span>
                </button>
              </div>
            </div>

            {unlockedPowers.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-200/70 dark:border-slate-800/80 text-[11px]">
                <span className="font-mono text-amber-600 dark:text-amber-300 font-semibold mr-1">
                  {lang === 'es' ? 'Poderes:' : lang === 'zh' ? '觉醒技能:' : 'Powers:'}
                </span>
                {unlockedPowers.map((pid) => {
                  const p = AVATAR_POWERS[pid];
                  const isAct = activePower === pid;
                  return (
                    <button
                      key={pid}
                      type="button"
                      onClick={() => {
                        soundEngine.play('powerup');
                        onSelectPower(isAct ? null : pid);
                        setPowerBurstKey((k) => k + 1);
                      }}
                      className={`px-2 py-0.5 rounded-md font-semibold cursor-pointer border transition-colors ${
                        isAct
                          ? 'bg-amber-500 text-slate-950 border-amber-300'
                          : 'bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700'
                      }`}
                    >
                      {p.name[lang]}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Side Field Missions Progress Bar */}
            {missionsState.length > 0 && (
              <div
                data-testid="field-missions-bar"
                className="flex flex-wrap items-center gap-2 pt-1.5 border-t border-slate-200/70 dark:border-slate-800/80 text-[11px]"
              >
                <span className="inline-flex items-center gap-1 font-mono font-semibold text-cyan-700 dark:text-cyan-300">
                  <Compass className="w-3.5 h-3.5" />
                  {t.missions.title}:
                </span>
                {missionsState.map((m) => (
                  <span
                    key={m.id}
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-mono border ${
                      m.completed
                        ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-700 dark:text-emerald-300'
                        : 'bg-slate-200/70 dark:bg-slate-800/80 border-slate-300/70 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {m.completed && <CheckCircle2 className="w-3 h-3 text-emerald-400" />}
                    <span>{m.title[lang]}</span>
                    <span className="font-bold">
                      {m.currentCount}/{m.targetCount}
                    </span>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Available Elements & Tools Deck */}
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
              {t.lab.availableResources}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-2">
              {level.availableElementIds.map((elId) => {
                const item = getElementById(elId);
                if (!item) return null;
                const active = selectedItems.includes(item.id);
                const isTool = item.kind === 'tool';
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-testid={`element-btn-${item.id}`}
                    disabled={phase !== 'playing'}
                    onClick={() => handleToggleItem(item.id)}
                    className={`group flex items-center gap-2 p-2 rounded-xl border text-left transition-colors duration-150 cursor-pointer disabled:opacity-50 ${
                      active
                        ? 'border-cyan-500 bg-cyan-500/15 dark:bg-cyan-500/20 text-slate-900 dark:text-white shadow-sm'
                        : 'border-slate-200 dark:border-slate-700/80 bg-slate-50/80 dark:bg-slate-800/50 text-slate-700 dark:text-slate-200 hover:border-cyan-400/60'
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-lg flex items-center justify-center font-mono text-[11px] font-bold shrink-0 ${
                        active
                          ? 'bg-cyan-600 text-white'
                          : isTool
                            ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                            : 'bg-slate-200/80 dark:bg-slate-700/80 text-slate-800 dark:text-cyan-200'
                      }`}
                    >
                      {isTool ? <Wrench className="w-3.5 h-3.5" /> : item.symbol}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-semibold leading-tight line-clamp-2">
                        {item.name[lang]}
                      </div>
                      <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                        {isTool ? item.symbol : item.atomicNumber ? `Z=${item.atomicNumber}` : item.symbol}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Physical Controls */}
          {level.controls.length > 0 && (
            <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 space-y-3">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t.lab.physicalControls}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {level.controls.map((ctrl) => {
                  const val = controls[ctrl.id];
                  if (ctrl.type === 'toggle') {
                    const checked = Boolean(val);
                    return (
                      <button
                        key={ctrl.id}
                        type="button"
                        data-testid={`control-toggle-${ctrl.id}`}
                        disabled={phase !== 'playing'}
                        onClick={() => handleControlChange(ctrl.id, !checked)}
                        className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer disabled:opacity-50 ${
                          checked
                            ? 'border-emerald-500/70 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200'
                            : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <span className="truncate">{ctrl.label[lang]}</span>
                        <span className="font-mono font-bold shrink-0">
                          {checked ? t.lab.on : t.lab.off}
                        </span>
                      </button>
                    );
                  }
                  const numVal = Number(val ?? ctrl.defaultValue);
                  return (
                    <div
                      key={ctrl.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/50 px-3.5 py-2.5"
                    >
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <label
                          htmlFor={`ctrl-${ctrl.id}`}
                          className="font-medium text-slate-700 dark:text-slate-200"
                        >
                          {ctrl.label[lang]}
                        </label>
                        <span className="font-mono font-semibold text-cyan-700 dark:text-cyan-300">
                          {numVal} {ctrl.unit ?? ''}
                        </span>
                      </div>
                      <input
                        id={`ctrl-${ctrl.id}`}
                        data-testid={`control-slider-${ctrl.id}`}
                        type="range"
                        disabled={phase !== 'playing'}
                        min={ctrl.min}
                        max={ctrl.max}
                        step={ctrl.step}
                        value={numVal}
                        onChange={(e) => handleControlChange(ctrl.id, Number(e.target.value))}
                        className="w-full accent-cyan-500 cursor-pointer"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Action Bar */}
          <div className="pt-2 flex flex-wrap items-center gap-2.5">
            {phase === 'briefing' ? (
              <button
                type="button"
                data-start="true"
                data-testid="start-mission-btn"
                onClick={handleSkipBriefing}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                <Play className="w-4 h-4" />
                <span>{t.lab.startMission}</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  data-testid="execute-reaction-btn"
                  disabled={phase !== 'playing'}
                  onClick={handleExecute}
                  className="flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Atom className="w-4 h-4" />
                  <span>{t.lab.executeReaction}</span>
                </button>
                <button
                  type="button"
                  disabled={phase !== 'playing' || selectedItems.length === 0}
                  onClick={() => {
                    soundEngine.play('click');
                    setSelectedItems([]);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors cursor-pointer disabled:opacity-40 whitespace-nowrap"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{t.lab.clearTray}</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetLevel}
                  className="inline-flex items-center gap-1.5 px-3.5 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t.lab.resetLevel}</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Right Column: LUX-7 Avatar + Dialogue + Progressive Hints */}
        <div className={`${isCinema ? 'lg:col-span-12' : 'lg:col-span-5'} flex flex-col gap-5`}>
          <div
            className={`glass-panel rounded-2xl border p-4 sm:p-5 bg-white/80 dark:bg-slate-900/75 ${reactorBorderClass} flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-4`}
          >
            <LuxAvatar
              emotion={luxEmotion}
              severity={severity}
              isSpeaking={isSpeaking}
              glitchActive={glitchActive}
            />
            <CinematicDialogue
              speaker={dialogueSpeaker}
              text={dialogueText}
              emotion={luxEmotion}
              lang={lang}
              onReplayAudio={() => voiceEngine.speak(dialogueText, lang, voiceSettings)}
              hasNextLine={phase === 'briefing'}
              onNextLine={handleNextBriefing}
              onSkip={phase === 'briefing' ? handleSkipBriefing : undefined}
              rpgChoices={activeRpgChoices}
              onSelectRpgChoice={handleSelectRpgChoice}
            />
          </div>

          {/* Progressive Hints Card */}
          <div className="glass-panel rounded-2xl border border-slate-200/80 dark:border-slate-700/60 p-4 sm:p-5 bg-white/80 dark:bg-slate-900/75 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-cyan-500" />
                <span>{t.lab.hintsTitle}</span>
              </h3>
              <button
                type="button"
                data-testid="request-hint-btn"
                disabled={hintsRevealed >= level.hints.length}
                onClick={handleRequestHint}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-cyan-700 dark:text-cyan-300 disabled:opacity-45 transition-colors cursor-pointer whitespace-nowrap"
              >
                {t.lab.showNextHint} ({hintsRevealed}/{level.hints.length})
              </button>
            </div>

            {hintsRevealed === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {level.objectiveSummary[lang]}
              </p>
            ) : (
              <ul className="space-y-2">
                {level.hints.slice(0, hintsRevealed).map((hint, idx) => (
                  <li
                    key={idx}
                    className="text-xs leading-relaxed text-slate-700 dark:text-slate-200 rounded-lg bg-slate-100/80 dark:bg-slate-800/70 px-3 py-2"
                  >
                    {hint[lang]}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Victory Debriefing Modal */}
      {phase === 'victory' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.lab.victoryTitle}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75"
        >
          <div className="glass-panel max-w-lg w-full rounded-2xl border border-emerald-500/50 bg-white dark:bg-slate-900 p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <div className="text-xs font-mono text-emerald-600 dark:text-emerald-400">
                  {level.code} · {t.meters.integrity}: {meters.integrityPct}%
                </div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  {t.lab.victoryTitle}
                </h2>
              </div>
            </div>

            <div className="rounded-xl bg-slate-100 dark:bg-slate-800/80 p-4 space-y-2">
              <div className="text-xs font-semibold text-cyan-700 dark:text-cyan-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{t.lab.scientificDebrief}</span>
              </div>
              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                {level.debriefing.scientificPrinciple[lang]}
              </p>
              {level.debriefing.formula && (
                <div className="pt-1 font-mono text-xs text-slate-600 dark:text-cyan-200">
                  {level.debriefing.formula}
                </div>
              )}
            </div>

            {level.debriefing.closingDialogue[0] && (
              <p className="text-sm italic text-slate-600 dark:text-slate-300">
                “{level.debriefing.closingDialogue[0].text[lang]}” —{' '}
                {level.debriefing.closingDialogue[0].speaker[lang]}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={handleResetLevel}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                {t.lab.replayLevelBtn}
              </button>
              <button
                type="button"
                onClick={onGoLevels}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                {t.lab.backToLevelsBtn}
              </button>
              {hasNextLevel && (
                <button
                  type="button"
                  data-testid="next-level-btn"
                  onClick={onGoNextLevel}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
                >
                  {t.lab.nextLevelBtn}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Critical Defeat Modal */}
      {phase === 'defeat' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.lab.defeatTitle}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80"
        >
          <div className="glass-panel max-w-md w-full rounded-2xl border border-rose-500/60 bg-white dark:bg-slate-900 p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-rose-500/15 text-rose-500 flex items-center justify-center shrink-0">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div>
                <div className="text-xs font-mono text-rose-600 dark:text-rose-400">
                  {level.code} · {t.meters.integrity}: 0%
                </div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  {t.lab.defeatTitle}
                </h2>
              </div>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {dialogueText}
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={handleResetLevel}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold cursor-pointer"
              >
                <AlertTriangle className="w-4 h-4" />
                <span>{t.lab.tryAgainBtn}</span>
              </button>
            </div>
          </div>
        </div>
      )}
      <CoopModal
        open={coopOpen}
        lang={lang}
        selectedAvatarId={selectedAvatarId}
        callsign={playerCallsign}
        coopConnected={coopConnected}
        coopStatusLabel={coopStatusLabel}
        coopMode={coopMode}
        remotePartner={remotePartner}
        hostOfferCode={hostOfferCode}
        guestAnswerCode={guestAnswerCode}
        coopError={coopError}
        onClose={() => setCoopOpen(false)}
        onSelectAvatar={(id) => {
          onSelectAvatar(id);
          pushLocalBubble(getAvatarById(id).name[lang], 2600);
        }}
        onChangeCallsign={onChangeCallsign}
        onConnectBroadcast={() => {
          if (!coopRef.current) return;
          setCoopError('');
          const ok = coopRef.current.connectBroadcast({
            type: 'hello',
            peerId: coopRef.current.localPeerId,
            callsign: playerCallsign,
            avatarId: selectedAvatarId,
            levelId: level.id,
          });
          if (!ok) {
            setCoopError('BroadcastChannel unavailable');
          } else {
            soundEngine.play('powerup');
            pushLocalBubble('📡 Broadcast LAN', 3000);
          }
        }}
        onCreateHostOffer={() => {
          if (!coopRef.current) return;
          setCoopError('');
          void coopRef.current
            .createWifiHostOffer(playerCallsign)
            .then((code) => {
              setHostOfferCode(code);
              setGuestAnswerCode('');
            })
            .catch((err: unknown) => {
              setCoopError(err instanceof Error ? err.message : 'Offer error');
            });
        }}
        onJoinOffer={(offerCode) => {
          if (!coopRef.current) return;
          setCoopError('');
          void coopRef.current
            .acceptWifiOfferAndCreateAnswer(offerCode, playerCallsign)
            .then((answer) => {
              setGuestAnswerCode(answer);
              soundEngine.play('powerup');
            })
            .catch((err: unknown) => {
              setCoopError(err instanceof Error ? err.message : 'Invalid invite code');
            });
        }}
        onCompleteAnswer={(answerCode) => {
          if (!coopRef.current) return;
          setCoopError('');
          void coopRef.current
            .completeWifiHostHandshake(answerCode)
            .then(() => {
              soundEngine.play('victory');
              coopRef.current?.send({
                type: 'hello',
                peerId: coopRef.current.localPeerId,
                callsign: playerCallsign,
                avatarId: selectedAvatarId,
                levelId: level.id,
              });
            })
            .catch((err: unknown) => {
              setCoopError(err instanceof Error ? err.message : 'Handshake error');
            });
        }}
        onScanBluetooth={() => {
          if (!coopRef.current) return;
          setCoopError('');
          void coopRef.current
            .scanAndConnectBluetooth({
              type: 'hello',
              peerId: coopRef.current.localPeerId,
              callsign: playerCallsign,
              avatarId: selectedAvatarId,
              levelId: level.id,
            })
            .then(() => {
              soundEngine.play('powerup');
            })
            .catch((err: unknown) => {
              setCoopError(err instanceof Error ? err.message : 'Bluetooth scan cancelled/unavailable');
            });
        }}
        onDisconnect={() => {
          coopRef.current?.disconnectAll();
          setHostOfferCode('');
          setGuestAnswerCode('');
          setCoopError('');
        }}
        onSendPing={(emote, text) => {
          if (!coopRef.current) return;
          soundEngine.play('hologram');
          pushLocalBubble(`${emote} ${text}`.trim(), 3200);
          coopRef.current.send({
            type: 'ping',
            peerId: coopRef.current.localPeerId,
            callsign: playerCallsign,
            avatarId: selectedAvatarId,
            emote,
            text,
            x: 0.5,
            y: 0.7,
          });
        }}
      />
    </section>
  );
};
