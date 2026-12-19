import React, { useEffect, useRef, useState } from 'react';
import { Compass, Eye, Maximize2, Minimize2 } from 'lucide-react';
import type {
  AvatarId,
  AvatarPowerId,
  CameraViewMode,
  CoopPlayerState,
  HintFocusData,
  Language,
  LevelMeters,
  LuxEmotion,
  LuxMode,
  ReactorSeverity,
  ResourceNodeKind,
  RtsResources,
  SectorEnvironment,
  StageChestDef,
  StageDoorDef,
  StageInteractiveItemDef,
  StageKeyDef,
  StationDefinition,
  TechAge,
  ThemeMode,
} from '../types/game';
import {
  createInitialKael,
  createInitialLux,
  findNearestStation,
  STAGE_BOUNDS,
  stepKaelPhysics,
  stepLuxPhysics,
} from '../engine/stageEngine';
import {
  demoteActiveFog,
  FOG_COLS,
  FOG_ROWS,
  getAgeSpeedMultiplier,
  getFogStateAt,
  getHarvestMultiplier,
  getVisionRadiusTiles,
  harvestNodeStep,
  revealFogAround,
  type SectorWorldState,
  tryCollectNearbyKey,
} from '../engine/rtsEngine';
import {
  computeFirstPersonMoveVector,
  findHintTargetStation,
  FP_FOV_RAD,
  isOutdoorEnvironment,
  normalizeAngleRad,
  projectWorldToFirstPerson,
} from '../engine/firstPerson360';
import {
  drawCircularPorthole,
  drawHintFocusOverlay,
  type HintBubbleBounds,
} from '../engine/portholeRenderer';
import {
  drawFantasiesSpeechBubble,
  drawOutdoorBiomeBackdrop,
} from '../engine/ecosystemRenderer';
import { drawArticulatedAvatar } from '../engine/avatarRenderer';
import { getAvatarById } from '../data/avatars';
import { createPbrPatterns, type PbrPatternSet } from '../engine/pbrTextures';
import { soundEngine } from '../audio/SoundEngine';

export interface LabStageCanvasProps {
  levelId: number;
  lang: Language;
  theme: ThemeMode;
  meters: LevelMeters;
  controls: Record<string, number | boolean>;
  selectedItems: string[];
  stations: StationDefinition[];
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
  effectKey: number;
  powerBurstKey?: number;
  severity: ReactorSeverity;
  luxEmotion: LuxEmotion;
  isVictory: boolean;
  isCinema: boolean;
  cameraMode?: CameraViewMode;
  environment?: SectorEnvironment;
  activeHint?: HintFocusData | null;
  worldRef: React.MutableRefObject<SectorWorldState>;
  techAge: TechAge;
  luxMode: LuxMode;
  activePower: AvatarPowerId | null;
  avatarId?: AvatarId;
  callsign?: string;
  coopRemotePlayer?: CoopPlayerState | null;
  localBubbleText?: string;
  onToggleCinema: () => void;
  onToggleCameraMode?: () => void;
  onDismissHint?: () => void;
  onInteractStation?: (station: StationDefinition) => void;
  onNearStationChange?: (station: StationDefinition | null) => void;
  onCollectKey?: (key: StageKeyDef) => void;
  onOpenChest?: (chest: StageChestDef) => void;
  onTriggerDoor?: (door: StageDoorDef) => void;
  onInspectItem?: (item: StageInteractiveItemDef) => void;
  onLocalMoveSync?: (pos: { x: number; y: number; facing: 1 | -1; walkPhase: number; speed: number }) => void;
  onHarvestResource?: (patch: RtsResources, kind: ResourceNodeKind) => void;
  onBeaconSync?: (count: number) => void;
  deployBeaconTrigger?: number;
}

interface StageParticle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  kind: 'dot' | 'diamond' | 'ring' | 'smoke';
}

interface FloatingText {
  active: boolean;
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

const PARTICLE_POOL_SIZE = 180;
const POPUP_POOL_SIZE = 24;

const DEFAULT_STATIONS: StationDefinition[] = [
  { id: 'storage', kind: 'storage', x: 0.14, y: 0.72, label: { es: 'Depósito', en: 'Vault', zh: '存储库' } },
  { id: 'synthesis', kind: 'synthesis', x: 0.35, y: 0.64, label: { es: 'Síntesis', en: 'Synthesis', zh: '合成台' } },
  { id: 'reactor', kind: 'reactor', x: 0.56, y: 0.56, label: { es: 'Reactor', en: 'Reactor', zh: '核心' } },
  { id: 'valve', kind: 'valve', x: 0.74, y: 0.66, label: { es: 'Válvula', en: 'Valve', zh: '阀门' } },
  { id: 'sensors', kind: 'sensors', x: 0.88, y: 0.75, label: { es: 'Sensores', en: 'Sensors', zh: '传感器' } },
];

export const LabStageCanvas: React.FC<LabStageCanvasProps> = ({
  levelId,
  lang,
  theme,
  meters,
  controls,
  selectedItems,
  stations,
  visualEffect,
  effectKey,
  powerBurstKey = 0,
  severity,
  luxEmotion,
  isVictory,
  isCinema,
  cameraMode = 'third',
  environment = 'underground',
  activeHint = null,
  worldRef,
  techAge,
  luxMode,
  activePower,
  avatarId = 'kael',
  callsign = 'Kael-01',
  coopRemotePlayer = null,
  localBubbleText = '',
  onToggleCinema,
  onToggleCameraMode,
  onDismissHint,
  onInteractStation,
  onNearStationChange,
  onCollectKey,
  onOpenChest,
  onTriggerDoor,
  onInspectItem,
  onLocalMoveSync,
  onHarvestResource,
  onBeaconSync,
  deployBeaconTrigger = 0,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isNativeFullscreen, setIsNativeFullscreen] = useState(false);

  const activeStations = stations.length > 0 ? stations : DEFAULT_STATIONS;

  const propsRef = useRef({
    levelId,
    lang,
    theme,
    meters,
    controls,
    selectedItems,
    stations: activeStations,
    visualEffect,
    severity,
    luxEmotion,
    isVictory,
    cameraMode,
    environment,
    activeHint,
    techAge,
    luxMode,
    activePower,
    avatarId,
    callsign,
    coopRemotePlayer,
    localBubbleText,
  });

  useEffect(() => {
    propsRef.current = {
      levelId,
      lang,
      theme,
      meters,
      controls,
      selectedItems,
      stations: activeStations,
      visualEffect,
      severity,
      luxEmotion,
      isVictory,
      cameraMode,
      environment,
      activeHint,
      techAge,
      luxMode,
      activePower,
      avatarId,
      callsign,
      coopRemotePlayer,
      localBubbleText,
    };
  }, [
    levelId,
    lang,
    theme,
    meters,
    controls,
    selectedItems,
    activeStations,
    visualEffect,
    severity,
    luxEmotion,
    isVictory,
    cameraMode,
    environment,
    activeHint,
    techAge,
    luxMode,
    activePower,
    avatarId,
    callsign,
    coopRemotePlayer,
    localBubbleText,
  ]);

  const callbacksRef = useRef({
    onToggleCameraMode,
    onDismissHint,
    onInteractStation,
    onNearStationChange,
    onCollectKey,
    onOpenChest,
    onTriggerDoor,
    onInspectItem,
    onLocalMoveSync,
    onHarvestResource,
    onBeaconSync,
  });

  useEffect(() => {
    callbacksRef.current = {
      onToggleCameraMode,
      onDismissHint,
      onInteractStation,
      onNearStationChange,
      onCollectKey,
      onOpenChest,
      onTriggerDoor,
      onInspectItem,
      onLocalMoveSync,
      onHarvestResource,
      onBeaconSync,
    };
  }, [
    onToggleCameraMode,
    onDismissHint,
    onInteractStation,
    onNearStationChange,
    onCollectKey,
    onOpenChest,
    onTriggerDoor,
    onInspectItem,
    onLocalMoveSync,
    onHarvestResource,
    onBeaconSync,
  ]);

  const kaelRef = useRef(createInitialKael());
  const luxRef = useRef(createInitialLux());
  const coopLerpedRef = useRef<{ x: number; y: number; walkPhase: number; facing: 1 | -1 } | null>(null);
  const coopSyncTimerRef = useRef(0);
  const yawRef = useRef(-Math.PI / 2);
  const dragLookRef = useRef({ active: false, lastX: 0, startX: 0, startY: 0, moved: false });
  const fpHitTargetsRef = useRef<
    Array<{
      screenX: number;
      screenY: number;
      radius: number;
      worldX: number;
      worldY: number;
      kind: 'door' | 'chest' | 'station' | 'item';
      id: string;
    }>
  >([]);
  const hintDismissRectRef = useRef<HintBubbleBounds | null>(null);
  const keysRef = useRef<Set<string>>(new Set());
  const joystickRef = useRef<{ active: boolean; dx: number; dy: number }>({
    active: false,
    dx: 0,
    dy: 0,
  });
  const [joyKnob, setJoyKnob] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const waypointRef = useRef<{ x: number; y: number; alpha: number }>({ x: 0.5, y: 0.7, alpha: 0 });
  const traumaRef = useRef(0);
  const effectTimerRef = useRef<{ kind: string | undefined; timer: number }>({
    kind: undefined,
    timer: 0,
  });
  const powerBurstTimerRef = useRef(0);
  const nearStationIdRef = useRef<string | null>(null);
  const hologramPhaseRef = useRef(0);
  const patternsRef = useRef<{ dark: PbrPatternSet | null; light: PbrPatternSet | null }>({
    dark: null,
    light: null,
  });
  const minimapRectRef = useRef({ x: 10, y: 10, w: 112, h: 66 });
  const fogCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fogUpdateTimerRef = useRef(0);
  const lastFogThemeRef = useRef<boolean | null>(null);

  const poolRef = useRef<StageParticle[]>(
    Array.from({ length: PARTICLE_POOL_SIZE }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 1,
      size: 2,
      color: '#22d3ee',
      kind: 'dot',
    })),
  );
  const poolCursorRef = useRef(0);

  const popupPoolRef = useRef<FloatingText[]>(
    Array.from({ length: POPUP_POOL_SIZE }, () => ({
      active: false,
      x: 0,
      y: 0,
      text: '',
      color: '#38bdf8',
      life: 0,
      maxLife: 1.2,
    })),
  );
  const popupCursorRef = useRef(0);

  const spawnParticle = (
    x: number,
    y: number,
    vx: number,
    vy: number,
    life: number,
    size: number,
    color: string,
    kind: StageParticle['kind'] = 'dot',
  ) => {
    const pool = poolRef.current;
    const p = pool[poolCursorRef.current % PARTICLE_POOL_SIZE];
    poolCursorRef.current = (poolCursorRef.current + 1) % PARTICLE_POOL_SIZE;
    p.active = true;
    p.x = x;
    p.y = y;
    p.vx = vx;
    p.vy = vy;
    p.life = life;
    p.maxLife = life;
    p.size = size;
    p.color = color;
    p.kind = kind;
  };

  const spawnPopup = (x: number, y: number, text: string, color: string) => {
    const pool = popupPoolRef.current;
    const item = pool[popupCursorRef.current % POPUP_POOL_SIZE];
    popupCursorRef.current = (popupCursorRef.current + 1) % POPUP_POOL_SIZE;
    item.active = true;
    item.x = x;
    item.y = y;
    item.text = text;
    item.color = color;
    item.life = 1.25;
    item.maxLife = 1.25;
  };

  // Reset Kael & LUX-7 gently when switching levels
  useEffect(() => {
    kaelRef.current = createInitialKael();
    luxRef.current = createInitialLux();
    yawRef.current = -Math.PI / 2;
    traumaRef.current = 0;
    effectTimerRef.current = { kind: undefined, timer: 0 };
    hologramPhaseRef.current = 0;
  }, [levelId]);

  // Sync Browser Fullscreen state
  useEffect(() => {
    const handleFsChange = () => {
      setIsNativeFullscreen(Boolean(document.fullscreenElement && document.fullscreenElement === containerRef.current));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  // Deploy Sensor Beacon when requested from HUD
  useEffect(() => {
    if (deployBeaconTrigger === 0) return;
    const kx = kaelRef.current.x;
    const ky = kaelRef.current.y;
    worldRef.current.beacons.push({
      id: `beacon_${Date.now()}`,
      x: kx,
      y: ky,
      radiusTiles: 4.5,
      builtAt: performance.now(),
    });
    soundEngine.play('beacon');
    spawnParticle(kx, ky, 0, 0, 0.85, 22, '#22d3ee', 'ring');
    spawnPopup(kx, Math.max(0.18, ky - 0.17), '+RADAR', '#22d3ee');
    callbacksRef.current.onBeaconSync?.(worldRef.current.beacons.length);
  }, [deployBeaconTrigger, worldRef]);

  // Trigger dramatic light shockwave on Avatar Power unlock/activation
  useEffect(() => {
    if (powerBurstKey === 0) return;
    powerBurstTimerRef.current = 1.8;
    const kx = kaelRef.current.x;
    const ky = kaelRef.current.y - 0.05;
    spawnParticle(kx, ky, 0, 0, 0.9, 24, '#facc15', 'ring');
    for (let i = 0; i < 28; i++) {
      const ang = (Math.PI * 2 * i) / 28;
      const spd = 0.1 + Math.random() * 0.2;
      spawnParticle(
        kx,
        ky,
        Math.cos(ang) * spd,
        Math.sin(ang) * spd * 0.75,
        0.95,
        3.5,
        i % 2 === 0 ? '#facc15' : '#38bdf8',
        'diamond',
      );
    }
  }, [powerBurstKey]);

  // Trigger particle bursts & camera trauma when a reaction occurs
  useEffect(() => {
    if (effectKey === 0 || !visualEffect) return;
    effectTimerRef.current = { kind: visualEffect, timer: 2.2 };

    const reactorSt = activeStations.find((s) => s.kind === 'reactor') ?? activeStations[2] ?? activeStations[0];
    const rx = reactorSt?.x ?? 0.55;
    const ry = reactorSt?.y ?? 0.58;

    if (visualEffect === 'explosion') {
      traumaRef.current = 1.0;
      luxRef.current.recoilX = -0.35;
      luxRef.current.recoilY = -0.25;
      for (let i = 0; i < 36; i++) {
        const ang = (Math.PI * 2 * i) / 36 + Math.random() * 0.2;
        const spd = 0.14 + Math.random() * 0.34;
        spawnParticle(
          rx,
          ry - 0.04,
          Math.cos(ang) * spd,
          Math.sin(ang) * spd * 0.7,
          0.65 + Math.random() * 0.4,
          3 + Math.random() * 4,
          i % 2 === 0 ? '#f97316' : '#ef4444',
          'dot',
        );
      }
      spawnParticle(rx, ry - 0.03, 0, 0, 0.55, 16, '#fca5a5', 'ring');
    } else if (visualEffect === 'spark') {
      traumaRef.current = 0.55;
      for (let i = 0; i < 24; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 0.15 + Math.random() * 0.28;
        spawnParticle(rx, ry - 0.04, Math.cos(ang) * spd, Math.sin(ang) * spd, 0.45, 2.5, '#fde047', 'diamond');
      }
    } else if (visualEffect === 'freeze') {
      for (let i = 0; i < 28; i++) {
        spawnParticle(
          rx + (Math.random() - 0.5) * 0.2,
          ry - 0.05 + (Math.random() - 0.5) * 0.12,
          (Math.random() - 0.5) * 0.08,
          -0.05 - Math.random() * 0.06,
          1.1,
          3.5,
          '#a5f3fc',
          'diamond',
        );
      }
    } else if (visualEffect === 'smoke' || visualEffect === 'radiation') {
      const col = visualEffect === 'radiation' ? '#a3e635' : '#94a3b8';
      for (let i = 0; i < 22; i++) {
        spawnParticle(
          rx + (Math.random() - 0.5) * 0.14,
          ry - 0.02,
          (Math.random() - 0.5) * 0.06,
          -0.08 - Math.random() * 0.08,
          1.3,
          7 + Math.random() * 6,
          col,
          'smoke',
        );
      }
    } else if (visualEffect === 'bubbles') {
      for (let i = 0; i < 24; i++) {
        spawnParticle(
          rx + (Math.random() - 0.5) * 0.18,
          ry,
          (Math.random() - 0.5) * 0.04,
          -0.1 - Math.random() * 0.1,
          1.0,
          3 + Math.random() * 3,
          '#34d399',
          'dot',
        );
      }
    } else if (visualEffect === 'melt') {
      for (let i = 0; i < 20; i++) {
        spawnParticle(
          rx + (Math.random() - 0.5) * 0.1,
          ry - 0.08,
          (Math.random() - 0.5) * 0.06,
          0.12 + Math.random() * 0.1,
          0.8,
          3.5,
          '#fb923c',
          'dot',
        );
      }
    } else if (visualEffect === 'stabilize' || visualEffect === 'fusion' || visualEffect === 'laser') {
      const col = visualEffect === 'fusion' ? '#38bdf8' : visualEffect === 'laser' ? '#c084fc' : '#10b981';
      spawnParticle(rx, ry - 0.05, 0, 0, 0.9, 18, col, 'ring');
      for (let i = 0; i < 30; i++) {
        const ang = (Math.PI * 2 * i) / 30;
        const spd = 0.09 + Math.random() * 0.16;
        spawnParticle(rx, ry - 0.05, Math.cos(ang) * spd, Math.sin(ang) * spd * 0.7, 1.0, 3, col, 'diamond');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [effectKey]);

  const tryInteractAtKael = () => {
    const kx = kaelRef.current.x;
    const ky = kaelRef.current.y;
    const w = worldRef.current;

    // 1. Check nearby Secret Door
    for (const door of w.doors) {
      if (Math.hypot(kx - door.x, (ky - door.y) * 1.15) <= 0.14) {
        callbacksRef.current.onTriggerDoor?.(door);
        return;
      }
    }

    // 2. Check nearby Armored Chest
    for (const chest of w.chests) {
      if (!chest.opened && Math.hypot(kx - chest.x, (ky - chest.y) * 1.2) <= 0.115) {
        callbacksRef.current.onOpenChest?.(chest);
        return;
      }
    }

    // 3. Check nearby Interactive Field Item (FF RPG Dialogue Item)
    for (const item of w.items) {
      if (Math.hypot(kx - item.x, (ky - item.y) * 1.2) <= 0.12) {
        callbacksRef.current.onInspectItem?.(item);
        return;
      }
    }

    // 4. Check nearby Lab Station
    const near = findNearestStation(kx, ky, propsRef.current.stations);
    if (near) {
      callbacksRef.current.onInteractStation?.(near);
    }
  };

  // Keyboard listeners on window
  useEffect(() => {
    const isTypingTarget = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName;
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (isTypingTarget(e.target)) return;
      const code = e.code;
      if (
        code === 'ArrowUp' ||
        code === 'ArrowDown' ||
        code === 'ArrowLeft' ||
        code === 'ArrowRight' ||
        code === 'KeyW' ||
        code === 'KeyA' ||
        code === 'KeyS' ||
        code === 'KeyD'
      ) {
        if (code.startsWith('Arrow')) e.preventDefault();
        keysRef.current.add(code);
      }
      if (code === 'KeyE') {
        tryInteractAtKael();
      }
      if (code === 'KeyV') {
        callbacksRef.current.onToggleCameraMode?.();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.code);
    };

    const clearKeys = () => {
      keysRef.current.clear();
      joystickRef.current = { active: false, dx: 0, dy: 0 };
      setJoyKnob({ x: 0, y: 0 });
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearKeys);
    document.addEventListener('visibilitychange', clearKeys);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearKeys);
      document.removeEventListener('visibilitychange', clearKeys);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Main 60 FPS requestAnimationFrame Canvas Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = container.clientWidth || 720;
    let height = container.clientHeight || 340;

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(300, rect.width);
      height = Math.max(220, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    updateSize();

    const ro = new ResizeObserver(() => updateSize());
    ro.observe(container);

    let rafId = 0;
    let lastTime = performance.now();

    const drawFrame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const tSec = now * 0.001;

      const {
        levelId: lvl,
        lang: curLang,
        theme: curTheme,
        meters: m,
        controls: ctrls,
        selectedItems: sel,
        stations: stList,
        severity: sev,
        luxEmotion: emo,
        isVictory: won,
        cameraMode: camMode,
        environment: curEnv,
        activeHint: curHint,
        techAge: age,
        luxMode: lMode,
        activePower: power,
        avatarId: curAvatarId,
        callsign: curCallsign,
        coopRemotePlayer: remoteP2,
        localBubbleText: localBubble,
      } = propsRef.current;

      const isDark = curTheme === 'dark';
      const world = worldRef.current;
      const outdoor = isOutdoorEnvironment(curEnv);

      // Lazy build cached procedural PBR patterns
      if (isDark && !patternsRef.current.dark) {
        patternsRef.current.dark = createPbrPatterns(ctx, true);
      } else if (!isDark && !patternsRef.current.light) {
        patternsRef.current.light = createPbrPatterns(ctx, false);
      }
      const pbr = isDark ? patternsRef.current.dark : patternsRef.current.light;

      // 1. Movement & Physics (3rd-Person planar OR 1st-Person 360° yaw)
      const keys = keysRef.current;
      let moveX = 0;
      let moveY = 0;
      if (camMode === 'first') {
        let yawDelta = 0;
        let fwdInput = 0;
        if (keys.has('ArrowLeft') || keys.has('KeyA')) yawDelta -= 1;
        if (keys.has('ArrowRight') || keys.has('KeyD')) yawDelta += 1;
        if (keys.has('ArrowUp') || keys.has('KeyW')) fwdInput += 1;
        if (keys.has('ArrowDown') || keys.has('KeyS')) fwdInput -= 1;
        if (joystickRef.current.active) {
          yawDelta += joystickRef.current.dx;
          fwdInput -= joystickRef.current.dy;
        }
        if (Math.abs(yawDelta) > 0.01) {
          yawRef.current = normalizeAngleRad(yawRef.current + yawDelta * 2.15 * dt);
        }
        const fpVec = computeFirstPersonMoveVector(yawRef.current, fwdInput, 0);
        moveX = fpVec.moveX;
        moveY = fpVec.moveY * 0.72;
      } else {
        if (keys.has('ArrowLeft') || keys.has('KeyA')) moveX -= 1;
        if (keys.has('ArrowRight') || keys.has('KeyD')) moveX += 1;
        if (keys.has('ArrowUp') || keys.has('KeyW')) moveY -= 1;
        if (keys.has('ArrowDown') || keys.has('KeyS')) moveY += 1;
        if (joystickRef.current.active) {
          moveX += joystickRef.current.dx;
          moveY += joystickRef.current.dy;
        }
      }

      const kael = kaelRef.current;
      const lux = luxRef.current;
      const speedMult = getAgeSpeedMultiplier(age, power);
      const { stepped, speed } = stepKaelPhysics(kael, { moveX, moveY }, dt, speedMult);

      if (stepped) {
        soundEngine.play('step');
        spawnParticle(
          kael.x - kael.facing * 0.012,
          kael.y + 0.016,
          -kael.vx * 0.25 + (Math.random() - 0.5) * 0.03,
          -0.02 - Math.random() * 0.02,
          0.35,
          power === 'chrono_boots' ? 3.0 : 2.2,
          power === 'chrono_boots' ? '#c084fc' : sev === 'critical' ? '#fca5a5' : '#67e8f9',
          'dot',
        );
      }

      // Check Key Collection automatically on proximity
      const pickedKey = tryCollectNearbyKey(world, kael.x, kael.y, 0.075);
      if (pickedKey) {
        soundEngine.play('key');
        spawnParticle(pickedKey.x, pickedKey.y, 0, 0, 0.75, 16, pickedKey.color, 'ring');
        spawnPopup(pickedKey.x, pickedKey.y - 0.05, `+${pickedKey.label[curLang]}`, pickedKey.color);
        callbacksRef.current.onCollectKey?.(pickedKey);
      }

      // Animate chests and doors smoothly
      for (const ch of world.chests) {
        if (ch.opened && ch.openAnim < 1) {
          ch.openAnim = Math.min(1, ch.openAnim + dt * 3.5);
        }
      }
      for (const dr of world.doors) {
        if (dr.unlocked && dr.openAnim < 1) {
          dr.openAnim = Math.min(1, dr.openAnim + dt * 2.8);
        }
      }

      // RTS Resource Gathering (either LUX-7 autonomous gather or Kael proximity harvest)
      const harvestMult = getHarvestMultiplier(age, power);
      let gatherNode = null;
      if (lMode === 'gather') {
        let bestDist = Infinity;
        for (const node of world.nodes) {
          if (node.remaining <= 0) continue;
          const d = Math.hypot(node.x - lux.x, node.y - lux.y);
          if (d < bestDist) {
            bestDist = d;
            gatherNode = node;
          }
        }
      }

      for (const node of world.nodes) {
        if (node.remaining <= 0) continue;
        if (node.harvestCooldown > 0) node.harvestCooldown = Math.max(0, node.harvestCooldown - dt);
        const kaelClose = Math.hypot(kael.x - node.x, (kael.y - node.y) * 1.2) <= 0.09;
        const luxClose = lMode === 'gather' && gatherNode?.id === node.id && Math.hypot(lux.x - node.x, lux.y - (node.y - 0.09)) <= 0.08;
        if ((kaelClose || luxClose) && node.harvestCooldown <= 0) {
          const stepRes = harvestNodeStep(node, 10 * harvestMult);
          if (stepRes.harvested > 0) {
            node.harvestCooldown = 0.95;
            soundEngine.play('gather');
            const label =
              node.kind === 'energy'
                ? `+${stepRes.harvested}⚡`
                : node.kind === 'alloy'
                  ? `+${stepRes.harvested}🔩`
                  : `+${stepRes.harvested}💠`;
            const popColor =
              node.kind === 'energy' ? '#38bdf8' : node.kind === 'alloy' ? '#fbbf24' : '#c084fc';
            spawnPopup(node.x, node.y - 0.06, label, popColor);
            spawnParticle(node.x, node.y - 0.02, 0, -0.06, 0.5, 3, popColor, 'diamond');
            callbacksRef.current.onHarvestResource?.(stepRes.resourcePatch, node.kind);
          }
        }
      }

      // Update Fog of War & offscreen raster cache (~12Hz or theme switch)
      fogUpdateTimerRef.current += dt;
      if (fogUpdateTimerRef.current >= 0.085 || lastFogThemeRef.current !== isDark || !fogCanvasRef.current) {
        fogUpdateTimerRef.current = 0;
        lastFogThemeRef.current = isDark;
        demoteActiveFog(world.fog);
        const visionR = getVisionRadiusTiles(age, power);
        revealFogAround(world.fog, kael.x, kael.y, visionR);
        revealFogAround(world.fog, lux.x, Math.max(0.45, lux.y + 0.1), 2.5);
        for (const b of world.beacons) {
          revealFogAround(world.fog, b.x, b.y, b.radiusTiles);
        }
        if (!fogCanvasRef.current) {
          const fc = document.createElement('canvas');
          fc.width = FOG_COLS;
          fc.height = FOG_ROWS;
          fogCanvasRef.current = fc;
        }
        const fCtx = fogCanvasRef.current.getContext('2d');
        if (fCtx) {
          fCtx.clearRect(0, 0, FOG_COLS, FOG_ROWS);
          for (let r = 0; r < FOG_ROWS; r++) {
            for (let c = 0; c < FOG_COLS; c++) {
              const st = world.fog[r][c];
              if (st === 2) continue;
              fCtx.fillStyle =
                st === 0
                  ? isDark
                    ? 'rgba(2, 6, 23, 0.56)'
                    : 'rgba(15, 23, 42, 0.17)'
                  : isDark
                    ? 'rgba(2, 6, 23, 0.17)'
                    : 'rgba(15, 23, 42, 0.05)';
              fCtx.fillRect(c, r, 1, 1);
            }
          }
        }
      }

      const nearSt = findNearestStation(kael.x, kael.y, stList);
      if ((nearSt?.id ?? null) !== nearStationIdRef.current) {
        nearStationIdRef.current = nearSt?.id ?? null;
        callbacksRef.current.onNearStationChange?.(nearSt);
      }

      stepLuxPhysics(lux, kael, nearSt, emo, dt, gatherNode ? { x: gatherNode.x, y: gatherNode.y } : null);

      // Smooth Co-Op partner interpolation & throttled telemetry sync (~12 Hz)
      if (remoteP2 && remoteP2.levelId === lvl) {
        if (!coopLerpedRef.current) {
          coopLerpedRef.current = { x: remoteP2.x, y: remoteP2.y, walkPhase: remoteP2.walkPhase, facing: remoteP2.facing };
        } else {
          const blend = Math.min(1, dt * 10);
          coopLerpedRef.current.x += (remoteP2.x - coopLerpedRef.current.x) * blend;
          coopLerpedRef.current.y += (remoteP2.y - coopLerpedRef.current.y) * blend;
          coopLerpedRef.current.walkPhase = remoteP2.walkPhase;
          coopLerpedRef.current.facing = remoteP2.facing;
        }
      } else {
        coopLerpedRef.current = null;
      }

      coopSyncTimerRef.current += dt;
      if (coopSyncTimerRef.current >= 0.085) {
        coopSyncTimerRef.current = 0;
        callbacksRef.current.onLocalMoveSync?.({
          x: kael.x,
          y: kael.y,
          facing: kael.facing,
          walkPhase: kael.walkPhase,
          speed,
        });
      }

      canvas.dataset.kaelX = kael.x.toFixed(2);
      canvas.dataset.kaelY = kael.y.toFixed(2);
      canvas.dataset.avatarId = curAvatarId;
      canvas.dataset.nearStation = nearSt?.id ?? '';
      canvas.dataset.cameraMode = camMode;
      canvas.dataset.cameraYaw = yawRef.current.toFixed(2);
      fpHitTargetsRef.current = [];

      if (waypointRef.current.alpha > 0) waypointRef.current.alpha = Math.max(0, waypointRef.current.alpha - dt * 1.4);
      if (traumaRef.current > 0) traumaRef.current = Math.max(0, traumaRef.current - dt * 1.8);
      if (effectTimerRef.current.timer > 0) effectTimerRef.current.timer = Math.max(0, effectTimerRef.current.timer - dt);
      if (powerBurstTimerRef.current > 0) powerBurstTimerRef.current = Math.max(0, powerBurstTimerRef.current - dt);
      if (won && lvl === 10) hologramPhaseRef.current = Math.min(1, hologramPhaseRef.current + dt * 0.7);

      // Ambient particles
      if (Math.random() < dt * 7) {
        const ambColor =
          sev === 'critical'
            ? '#f87171'
            : sev === 'alert'
              ? '#fbbf24'
              : m.temperatureC < 0
                ? '#a5f3fc'
                : '#22d3ee';
        spawnParticle(
          0.08 + Math.random() * 0.84,
          0.42 + Math.random() * 0.42,
          (Math.random() - 0.5) * 0.02,
          -0.025 - Math.random() * 0.02,
          1.4,
          1.8,
          ambColor,
          m.temperatureC < 0 ? 'diamond' : 'dot',
        );
      }

      // Camera shake
      const shakeMag = traumaRef.current * traumaRef.current * 10;
      const shakeX = shakeMag > 0.1 ? (Math.random() * 2 - 1) * shakeMag : 0;
      const shakeY = shakeMag > 0.1 ? (Math.random() * 2 - 1) * shakeMag : 0;

      ctx.save();
      ctx.clearRect(0, 0, width, height);
      ctx.translate(shakeX, shakeY);

      const accent = sev === 'critical' ? '#ef4444' : sev === 'alert' ? '#f59e0b' : '#06b6d4';
      const accentSoft =
        sev === 'critical'
          ? 'rgba(239, 68, 68, 0.24)'
          : sev === 'alert'
            ? 'rgba(245, 158, 11, 0.22)'
            : 'rgba(6, 182, 212, 0.2)';

      const horizonY = height * 0.41;
      const reactorStation = stList.find((s) => s.kind === 'reactor') ?? stList[2] ?? stList[0];
      const corePx = (reactorStation?.x ?? 0.55) * width;
      const corePy = (reactorStation?.y ?? 0.56) * height;

      if (camMode === 'first') {
        // ============================================================
        // FIRST-PERSON 360° PANORAMIC ROOM VIEW
        // ============================================================
        const fpHorizon = height * 0.54;
        const yaw = yawRef.current;

        if (outdoor) {
          // Open-Air 360° Geodesic Observation Outpost inside the Outdoor Ecosystem
          drawOutdoorBiomeBackdrop(ctx, curEnv, width, height, fpHorizon, yaw, tSec, isDark);

          // Slim glass-dome structural ribs (wide open 360° view of trees/aurora/dunes/lava/reef)
          for (let i = 0; i < 8; i++) {
            const ribAz = -Math.PI + i * (Math.PI / 4);
            const relRib = normalizeAngleRad(ribAz - yaw);
            if (Math.abs(relRib) <= FP_FOV_RAD * 0.68) {
              const rx = width * 0.5 + (relRib / (FP_FOV_RAD * 0.5)) * (width * 0.5);
              ctx.fillStyle = isDark ? 'rgba(15, 23, 42, 0.55)' : 'rgba(51, 65, 85, 0.35)';
              ctx.fillRect(rx - 4, 0, 8, fpHorizon);
            }
          }
          ctx.fillStyle = accentSoft;
          ctx.fillRect(0, fpHorizon - 5, width, 5);
        } else {
          // Cylindrical upper bulkhead & ceiling
          if (pbr?.wall) {
            ctx.fillStyle = pbr.wall;
            ctx.fillRect(0, 0, width, fpHorizon);
          }
          const fpWallShade = ctx.createLinearGradient(0, 0, 0, fpHorizon);
          if (isDark) {
            fpWallShade.addColorStop(0, 'rgba(2, 6, 23, 0.85)');
            fpWallShade.addColorStop(0.5, 'rgba(15, 23, 42, 0.25)');
            fpWallShade.addColorStop(1, 'rgba(2, 6, 23, 0.78)');
          } else {
            fpWallShade.addColorStop(0, 'rgba(100, 116, 139, 0.45)');
            fpWallShade.addColorStop(0.5, 'rgba(255, 255, 255, 0.16)');
            fpWallShade.addColorStop(1, 'rgba(71, 85, 105, 0.52)');
          }
          ctx.fillStyle = fpWallShade;
          ctx.fillRect(0, 0, width, fpHorizon);

          // 360° armored wall ribs between giant portholes (8 evenly spaced every 45°)
          for (let i = 0; i < 8; i++) {
            const ribAz = -Math.PI + i * (Math.PI / 4);
            const relRib = normalizeAngleRad(ribAz - yaw);
            if (Math.abs(relRib) <= FP_FOV_RAD * 0.68) {
              const rx = width * 0.5 + (relRib / (FP_FOV_RAD * 0.5)) * (width * 0.5);
              ctx.fillStyle = isDark ? '#0f172a' : '#64748b';
              ctx.fillRect(rx - 7, 0, 14, fpHorizon);
              ctx.fillStyle = accentSoft;
              ctx.fillRect(rx - 1.5, 18, 3, fpHorizon - 28);
            }
          }

          // Illuminated overhead ring conduit & floor hazard skirting
          ctx.fillStyle = accentSoft;
          ctx.fillRect(0, 12, width, 6);
          ctx.fillStyle = accent;
          ctx.fillRect(0, 14, width, 2);
          if (pbr?.hazard) {
            ctx.save();
            ctx.globalAlpha = 0.5;
            ctx.fillStyle = pbr.hazard;
            ctx.fillRect(0, fpHorizon - 8, width, 8);
            ctx.restore();
          }

          // 8 Giant Circular Porthole Windows Encircling the 360° Chamber
          const fpPortholeR = Math.max(24, Math.min(height * 0.165, width * 0.105));
          const fpPortholeY = Math.max(44 + fpPortholeR, fpHorizon * 0.58);
          for (let i = 0; i < 8; i++) {
            const pAz = -Math.PI + (i + 0.5) * (Math.PI / 4);
            const relAz = normalizeAngleRad(pAz - yaw);
            if (Math.abs(relAz) > FP_FOV_RAD * 0.74) continue;
            const screenX = width * 0.5 + (relAz / (FP_FOV_RAD * 0.5)) * (width * 0.5);
            const stretchX = Math.max(0.46, Math.cos(relAz * 0.75));
            drawCircularPorthole(
              ctx,
              screenX,
              fpPortholeY,
              fpPortholeR,
              pAz + Math.PI * 0.5,
              curEnv,
              tSec,
              isDark,
              stretchX,
            );
          }
        }

        // Perspective walkable floor deck rotating with yaw
        if (pbr?.floor) {
          ctx.fillStyle = pbr.floor;
          ctx.fillRect(0, fpHorizon, width, height - fpHorizon);
        }
        const fpFloorGrad = ctx.createLinearGradient(0, fpHorizon, 0, height);
        fpFloorGrad.addColorStop(0, isDark ? 'rgba(2, 6, 23, 0.78)' : 'rgba(100, 116, 139, 0.34)');
        fpFloorGrad.addColorStop(0.35, isDark ? 'rgba(15, 23, 42, 0.18)' : 'rgba(255, 255, 255, 0.12)');
        fpFloorGrad.addColorStop(1, isDark ? 'rgba(2, 6, 23, 0.65)' : 'rgba(148, 163, 184, 0.35)');
        ctx.fillStyle = fpFloorGrad;
        ctx.fillRect(0, fpHorizon, width, height - fpHorizon);

        ctx.strokeStyle = isDark ? 'rgba(56, 189, 248, 0.2)' : 'rgba(15, 23, 42, 0.16)';
        ctx.lineWidth = 1;
        for (let i = 0; i < 12; i++) {
          const seamAz = -Math.PI + (i * Math.PI * 2) / 12;
          const relSeam = normalizeAngleRad(seamAz - yaw);
          if (Math.abs(relSeam) > FP_FOV_RAD * 0.7) continue;
          const topX = width * 0.5 + (relSeam / (FP_FOV_RAD * 0.5)) * (width * 0.5);
          const botX = width * 0.5 + (relSeam / (FP_FOV_RAD * 0.5)) * width * 0.95;
          ctx.beginPath();
          ctx.moveTo(topX, fpHorizon);
          ctx.lineTo(botX, height);
          ctx.stroke();
        }
        for (let r = 1; r <= 4; r++) {
          const ringY = fpHorizon + Math.pow(r / 4, 1.7) * (height - fpHorizon);
          ctx.beginPath();
          ctx.moveTo(0, ringY);
          ctx.lineTo(width, ringY);
          ctx.stroke();
        }

        // Environmental SF6 fog for Level 2 in 1st-person
        if (lvl === 2 && (m.sf6Pct ?? 0) > 5) {
          const fogAlpha = Math.min(0.42, ((m.sf6Pct ?? 85) / 100) * 0.42);
          const fogGrad = ctx.createLinearGradient(0, height * 0.66, 0, height);
          fogGrad.addColorStop(0, 'rgba(139, 92, 246, 0)');
          fogGrad.addColorStop(1, `rgba(139, 92, 246, ${fogAlpha.toFixed(2)})`);
          ctx.fillStyle = fogGrad;
          ctx.fillRect(0, height * 0.62, width, height * 0.38);
        }

        // Depth-sort all 3D entities in first-person 360° viewport
        interface FpItem {
          dist: number;
          draw: () => void;
        }
        const fpItems: FpItem[] = [];

        // Doors
        for (const door of world.doors) {
          const proj = projectWorldToFirstPerson(door.x, door.y, kael.x, kael.y, yaw, width, height, 34);
          if (!proj.inView) continue;
          const hasKey = world.collectedKeyIds.includes(door.requiresKeyId);
          fpHitTargetsRef.current.push({
            screenX: proj.screenX,
            screenY: proj.screenY,
            radius: 34 * proj.scale,
            worldX: door.x,
            worldY: door.y,
            kind: 'door',
            id: door.id,
          });
          fpItems.push({
            dist: proj.dist,
            draw: () => {
              ctx.save();
              ctx.translate(proj.screenX, proj.screenY);
              ctx.scale(proj.scale, proj.scale);
              ctx.fillStyle = '#0f172a';
              ctx.strokeStyle = door.unlocked ? '#10b981' : hasKey ? '#facc15' : '#ef4444';
              ctx.lineWidth = 2.2;
              ctx.beginPath();
              ctx.roundRect(-28, -56, 56, 62, 5);
              ctx.fill();
              ctx.stroke();
              const slide = door.openAnim * 24;
              ctx.fillStyle = '#334155';
              ctx.fillRect(-25, -52, 25 - slide, 54);
              ctx.fillRect(slide, -52, 25 - slide, 54);
              ctx.font = 'bold 9px JetBrains Mono, monospace';
              ctx.textAlign = 'center';
              ctx.fillStyle = door.unlocked ? '#6ee7b7' : hasKey ? '#fde047' : '#fca5a5';
              ctx.fillText(door.unlocked ? '[E] OPEN' : hasKey ? '[E] UNLOCK' : '🔒 KEY REQ', 0, -64);
              ctx.restore();
            },
          });
        }

        // Keys
        for (const key of world.keys) {
          if (key.collected) continue;
          const proj = projectWorldToFirstPerson(key.x, key.y, kael.x, kael.y, yaw, width, height, 10);
          if (!proj.inView) continue;
          fpItems.push({
            dist: proj.dist,
            draw: () => {
              ctx.save();
              ctx.translate(proj.screenX, proj.screenY + Math.sin(tSec * 4) * 4 * proj.scale);
              ctx.scale(proj.scale, proj.scale);
              ctx.fillStyle = key.color;
              ctx.strokeStyle = '#ffffff';
              ctx.lineWidth = 1.4;
              ctx.beginPath();
              ctx.arc(-5, 0, 5.5, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
              ctx.fillRect(0, -2, 12, 4);
              ctx.restore();
            },
          });
        }

        // Chests
        for (const chest of world.chests) {
          const proj = projectWorldToFirstPerson(chest.x, chest.y, kael.x, kael.y, yaw, width, height, 8);
          if (!proj.inView) continue;
          const isChestNear = !chest.opened && Math.hypot(kael.x - chest.x, (kael.y - chest.y) * 1.2) <= 0.13;
          fpHitTargetsRef.current.push({
            screenX: proj.screenX,
            screenY: proj.screenY,
            radius: 26 * proj.scale,
            worldX: chest.x,
            worldY: chest.y,
            kind: 'chest',
            id: chest.id,
          });
          fpItems.push({
            dist: proj.dist,
            draw: () => {
              ctx.save();
              ctx.translate(proj.screenX, proj.screenY);
              ctx.scale(proj.scale, proj.scale);
              ctx.fillStyle = '#1e293b';
              ctx.strokeStyle = chest.opened ? '#10b981' : '#f59e0b';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.roundRect(-16, -18, 32, 18, 3);
              ctx.fill();
              ctx.stroke();
              ctx.fillStyle = '#475569';
              ctx.beginPath();
              ctx.roundRect(-17, -26 - chest.openAnim * 9, 34, 9, 3);
              ctx.fill();
              ctx.stroke();
              if (isChestNear) {
                ctx.font = 'bold 9px JetBrains Mono, monospace';
                ctx.textAlign = 'center';
                ctx.fillStyle = '#fef08a';
                ctx.fillText('[E] CHEST', 0, -34);
              }
              ctx.restore();
            },
          });
        }

        // Resource Nodes
        for (const node of world.nodes) {
          if (node.remaining <= 0) continue;
          const proj = projectWorldToFirstPerson(node.x, node.y, kael.x, kael.y, yaw, width, height, 10);
          if (!proj.inView) continue;
          fpItems.push({
            dist: proj.dist,
            draw: () => {
              ctx.save();
              ctx.translate(proj.screenX, proj.screenY);
              ctx.scale(proj.scale, proj.scale);
              ctx.fillStyle = node.kind === 'energy' ? '#38bdf8' : node.kind === 'alloy' ? '#fbbf24' : '#c084fc';
              ctx.beginPath();
              ctx.moveTo(0, -24);
              ctx.lineTo(10, -6);
              ctx.lineTo(0, 4);
              ctx.lineTo(-10, -6);
              ctx.closePath();
              ctx.fill();
              ctx.restore();
            },
          });
        }

        // Stations in 360° 1st-Person
        for (const st of stList) {
          const proj = projectWorldToFirstPerson(st.x, st.y, kael.x, kael.y, yaw, width, height, 20);
          if (!proj.inView) continue;
          const isNear = nearSt?.id === st.id;
          fpHitTargetsRef.current.push({
            screenX: proj.screenX,
            screenY: proj.screenY,
            radius: 36 * proj.scale,
            worldX: st.x,
            worldY: st.y,
            kind: 'station',
            id: st.id,
          });
          fpItems.push({
            dist: proj.dist,
            draw: () => {
              ctx.save();
              ctx.translate(proj.screenX, proj.screenY);
              ctx.scale(proj.scale, proj.scale);

              if (isNear) {
                ctx.strokeStyle = '#22d3ee';
                ctx.lineWidth = 2.2;
                ctx.beginPath();
                ctx.ellipse(0, 8, 34, 10, 0, 0, Math.PI * 2);
                ctx.stroke();
              }
              ctx.fillStyle = 'rgba(2, 6, 23, 0.45)';
              ctx.beginPath();
              ctx.ellipse(0, 8, 28, 9, 0, 0, Math.PI * 2);
              ctx.fill();

              if (st.kind === 'reactor') {
                ctx.fillStyle = '#0f172a';
                ctx.strokeStyle = accent;
                ctx.lineWidth = 2.5;
                ctx.beginPath();
                ctx.roundRect(-30, -56, 60, 60, 10);
                ctx.fill();
                ctx.stroke();
                const pulse = 1 + Math.sin(tSec * 4) * 0.1;
                const g = ctx.createRadialGradient(0, -26, 2, 0, -26, 18 * pulse);
                g.addColorStop(0, '#ffffff');
                g.addColorStop(0.45, accent);
                g.addColorStop(1, 'rgba(0,0,0,0)');
                ctx.fillStyle = g;
                ctx.beginPath();
                ctx.arc(0, -26, 18 * pulse, 0, Math.PI * 2);
                ctx.fill();
              } else if (st.kind === 'valve') {
                ctx.fillStyle = '#1e293b';
                ctx.fillRect(-10, -36, 20, 38);
                ctx.strokeStyle = Boolean(ctrls.extractorFan) || Boolean(m.coilCooled) ? '#22d3ee' : '#f59e0b';
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.arc(0, -34, 14, 0, Math.PI * 2);
                ctx.stroke();
              } else {
                ctx.fillStyle = '#1e293b';
                ctx.strokeStyle = isNear ? '#22d3ee' : '#64748b';
                ctx.lineWidth = 1.8;
                ctx.beginPath();
                ctx.roundRect(-24, -40, 48, 42, 6);
                ctx.fill();
                ctx.stroke();
                ctx.fillStyle = accentSoft;
                ctx.fillRect(-16, -33, 32, 16);
              }

              ctx.font = '600 10px "Plus Jakarta Sans", sans-serif';
              ctx.textAlign = 'center';
              ctx.fillStyle = isNear ? '#22d3ee' : '#e2e8f0';
              ctx.fillText(st.label[curLang], 0, 22);
              ctx.restore();
            },
          });
        }

        // Interactive Field Items in 360° 1st-Person
        for (const item of world.items) {
          const proj = projectWorldToFirstPerson(item.x, item.y, kael.x, kael.y, yaw, width, height, 10);
          if (!proj.inView) continue;
          const isNearItem = Math.hypot(kael.x - item.x, (kael.y - item.y) * 1.2) <= 0.12;
          fpHitTargetsRef.current.push({
            screenX: proj.screenX,
            screenY: proj.screenY,
            radius: 26 * proj.scale,
            worldX: item.x,
            worldY: item.y,
            kind: 'item',
            id: item.id,
          });
          fpItems.push({
            dist: proj.dist,
            draw: () => {
              ctx.save();
              ctx.translate(proj.screenX, proj.screenY);
              ctx.scale(proj.scale, proj.scale);
              ctx.fillStyle = '#0f172a';
              ctx.strokeStyle = item.inspected ? '#10b981' : '#38bdf8';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.roundRect(-14, -28, 28, 28, 5);
              ctx.fill();
              ctx.stroke();
              ctx.fillStyle = item.inspected ? '#34d399' : '#facc15';
              ctx.beginPath();
              ctx.arc(0, -14, 5, 0, Math.PI * 2);
              ctx.fill();
              if (isNearItem) {
                ctx.font = 'bold 9px JetBrains Mono, monospace';
                ctx.textAlign = 'center';
                ctx.fillStyle = '#fef08a';
                ctx.fillText('[E] ' + item.label[curLang].slice(0, 14), 0, -36);
              }
              ctx.restore();
            },
          });
        }

        // Co-Op Remote Partner in 1st-Person 360°
        if (remoteP2 && remoteP2.levelId === lvl && coopLerpedRef.current) {
          const p2 = coopLerpedRef.current;
          const p2Proj = projectWorldToFirstPerson(p2.x, p2.y, kael.x, kael.y, yaw, width, height, 4);
          if (p2Proj.inView) {
            fpItems.push({
              dist: p2Proj.dist,
              draw: () => {
                drawArticulatedAvatar(ctx, {
                  x: p2Proj.screenX,
                  y: p2Proj.screenY,
                  scale: p2Proj.scale,
                  facing: p2.facing,
                  lean: 0,
                  walkPhase: p2.walkPhase,
                  speed: remoteP2.speed,
                  tSec,
                  avatarId: remoteP2.avatarId,
                  severity: sev,
                  label: `${remoteP2.callsign} [P2]`,
                  isDark,
                  isRemotePartner: true,
                });
                if (remoteP2.bubbleText && (!remoteP2.bubbleUntil || remoteP2.bubbleUntil > Date.now())) {
                  drawFantasiesSpeechBubble(
                    ctx,
                    p2Proj.screenX,
                    p2Proj.screenY - 68 * p2Proj.scale,
                    remoteP2.callsign,
                    remoteP2.bubbleText,
                    '#34d399',
                    width,
                    tSec,
                  );
                }
              },
            });
          }
        }

        // LUX-7 in 1st-Person
        const luxProj = projectWorldToFirstPerson(lux.x, lux.y + 0.08, kael.x, kael.y, yaw, width, height, 32);
        if (luxProj.inView) {
          fpItems.push({
            dist: luxProj.dist,
            draw: () => {
              ctx.save();
              ctx.translate(luxProj.screenX, luxProj.screenY + Math.sin(lux.hoverPhase) * 6);
              ctx.scale(luxProj.scale, luxProj.scale);
              ctx.fillStyle = '#0f172a';
              ctx.strokeStyle = '#22d3ee';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.roundRect(-14, -12, 28, 22, 8);
              ctx.fill();
              ctx.stroke();
              ctx.fillStyle = '#22d3ee';
              ctx.fillRect(-8, -3, 5, 4);
              ctx.fillRect(3, -3, 5, 4);
              ctx.restore();
            },
          });
        }

        fpItems.sort((a, b) => b.dist - a.dist);
        for (const item of fpItems) {
          item.draw();
        }

        // Helmet Visor 360° Compass Tape (centered clear of minimap and top-right controls)
        ctx.save();
        const compW = Math.min(180, width * 0.28);
        const compCenter = width * 0.43;
        const compX = compCenter - compW * 0.5;
        ctx.fillStyle = 'rgba(2, 6, 23, 0.78)';
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(compX, 8, compW, 21, 6);
        ctx.fill();
        ctx.stroke();

        const dirs: Array<{ label: string; angle: number }> = [
          { label: 'N', angle: -Math.PI / 2 },
          { label: 'NE', angle: -Math.PI / 4 },
          { label: 'E', angle: 0 },
          { label: 'SE', angle: Math.PI / 4 },
          { label: 'S', angle: Math.PI / 2 },
          { label: 'SW', angle: (Math.PI * 3) / 4 },
          { label: 'W', angle: Math.PI },
          { label: 'NW', angle: (-Math.PI * 3) / 4 },
        ];
        ctx.font = 'bold 9.5px JetBrains Mono, monospace';
        ctx.textAlign = 'center';
        for (const d of dirs) {
          const rel = normalizeAngleRad(d.angle - yaw);
          if (Math.abs(rel) > FP_FOV_RAD * 0.55) continue;
          const dx = compCenter + (rel / (FP_FOV_RAD * 0.5)) * (compW * 0.46);
          ctx.fillStyle = d.label === 'N' ? '#38bdf8' : '#cbd5e1';
          ctx.fillText(d.label, dx, 22);
        }
        // Center lubber notch
        ctx.fillStyle = '#facc15';
        ctx.fillRect(compCenter - 1, 8, 2, 5);
        ctx.restore();
      } else {
        // ============================================================
        // THIRD-PERSON TACTICAL STAGE VIEW + CIRCULAR PORTHOLES
        // ============================================================

      if (outdoor) {
        // Open-air outdoor horizon & ecosystem vista in 3rd-person!
        drawOutdoorBiomeBackdrop(ctx, curEnv, width, height, horizonY, 0, tSec, isDark);

        // Open-air scientific deck guardrail along horizon
        ctx.strokeStyle = isDark ? 'rgba(56, 189, 248, 0.45)' : 'rgba(15, 23, 42, 0.35)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, horizonY - 12);
        ctx.lineTo(width, horizonY - 12);
        ctx.stroke();
        for (let p = 1; p < 10; p++) {
          const rx = (width * p) / 10;
          ctx.fillStyle = isDark ? '#334155' : '#64748b';
          ctx.fillRect(rx - 2, horizonY - 14, 4, 14);
        }
      } else {
        // 2. PBR Textured Bunkers & Architectural Back Wall
        if (pbr?.wall) {
          ctx.fillStyle = pbr.wall;
          ctx.fillRect(0, 0, width, horizonY);
        }
        const wallShade = ctx.createLinearGradient(0, 0, 0, horizonY);
        if (isDark) {
          wallShade.addColorStop(0, 'rgba(2, 6, 23, 0.72)');
          wallShade.addColorStop(0.55, 'rgba(15, 23, 42, 0.25)');
          wallShade.addColorStop(1, 'rgba(2, 6, 23, 0.78)');
        } else {
          wallShade.addColorStop(0, 'rgba(148, 163, 184, 0.4)');
          wallShade.addColorStop(0.55, 'rgba(255, 255, 255, 0.15)');
          wallShade.addColorStop(1, 'rgba(100, 116, 139, 0.45)');
        }
        ctx.fillStyle = wallShade;
        ctx.fillRect(0, 0, width, horizonY);

        // 3D Armored Wall Pilasters + Recessed Conduits
        for (let i = 1; i <= 7; i++) {
          const px = (width * i) / 8;
          ctx.fillStyle = isDark ? '#0f172a' : '#94a3b8';
          ctx.fillRect(px - 6, 0, 12, horizonY);
          ctx.fillStyle = isDark ? 'rgba(56, 189, 248, 0.14)' : 'rgba(255, 255, 255, 0.45)';
          ctx.fillRect(px - 5, 0, 2, horizonY);
        }

        // Giant Circular Observation Portholes embedded along back bulkhead wall
        const wallPortholes: Array<{ xFrac: number; az: number }> = [
          { xFrac: 0.27, az: -0.42 },
          { xFrac: 0.5, az: 0 },
          { xFrac: 0.73, az: 0.42 },
        ];
        const thirdPortholeR = Math.max(16, Math.min(horizonY * 0.31, width * 0.068));
        for (const wp of wallPortholes) {
          const collidesDoor = world.doors.some((d) => Math.abs(d.x - wp.xFrac) < 0.12);
          if (collidesDoor) continue;
          drawCircularPorthole(
            ctx,
            width * wp.xFrac,
            horizonY * 0.51,
            thirdPortholeR,
            wp.az,
            curEnv,
            tSec,
            isDark,
            1,
          );
        }

        // Upper glowing header conduit & lower hazard baseboard
        ctx.fillStyle = accentSoft;
        ctx.fillRect(0, 14, width, 8);
        ctx.fillStyle = accent;
        ctx.fillRect(width * 0.06, 17, width * 0.88, 2.5);

        if (pbr?.hazard) {
          ctx.save();
          ctx.globalAlpha = isDark ? 0.55 : 0.45;
          ctx.fillStyle = pbr.hazard;
          ctx.fillRect(0, horizonY - 7, width, 7);
          ctx.restore();
        }

        // Upper Surface Hatch (opens on Level 10 victory)
        const hatchOpen = won && lvl === 10 ? hologramPhaseRef.current : 0;
        const hatchW = 96;
        const hatchX = width * 0.5 - hatchW * 0.5;
        ctx.fillStyle = isDark ? '#020617' : '#64748b';
        ctx.fillRect(hatchX, 4, hatchW, 24);
        if (hatchOpen > 0.05) {
          const beamGrad = ctx.createLinearGradient(0, 4, 0, height * 0.88);
          beamGrad.addColorStop(0, `rgba(186, 230, 253, ${(0.55 * hatchOpen).toFixed(2)})`);
          beamGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
          ctx.fillStyle = beamGrad;
          ctx.beginPath();
          ctx.moveTo(hatchX + 8, 22);
          ctx.lineTo(hatchX + hatchW - 8, 22);
          ctx.lineTo(width * 0.5 + 145, height * 0.88);
          ctx.lineTo(width * 0.5 - 145, height * 0.88);
          ctx.closePath();
          ctx.fill();
        }
      }

      // 3. PBR Textured Perspective Walkable Deck Floor
      if (pbr?.floor) {
        ctx.fillStyle = pbr.floor;
        ctx.fillRect(0, horizonY, width, height - horizonY);
      }
      const floorLighting = ctx.createLinearGradient(0, horizonY, 0, height);
      if (isDark) {
        floorLighting.addColorStop(0, 'rgba(2, 6, 23, 0.72)');
        floorLighting.addColorStop(0.28, 'rgba(15, 23, 42, 0.16)');
        floorLighting.addColorStop(1, 'rgba(2, 6, 23, 0.65)');
      } else {
        floorLighting.addColorStop(0, 'rgba(100, 116, 139, 0.26)');
        floorLighting.addColorStop(0.3, 'rgba(255, 255, 255, 0.18)');
        floorLighting.addColorStop(1, 'rgba(148, 163, 184, 0.32)');
      }
      ctx.fillStyle = floorLighting;
      ctx.fillRect(0, horizonY, width, height - horizonY);

      // Perspective metallic deck seams
      ctx.strokeStyle = isDark ? 'rgba(56, 189, 248, 0.14)' : 'rgba(15, 23, 42, 0.12)';
      ctx.lineWidth = 1;
      for (let i = -5; i <= 5; i++) {
        const topX = width * 0.5 + i * (width * 0.08);
        const botX = width * 0.5 + i * (width * 0.145);
        ctx.beginPath();
        ctx.moveTo(topX, horizonY);
        ctx.lineTo(botX, height);
        ctx.stroke();
      }

      // Volumetric Floor Glow under Reactor
      const corePx = (reactorStation?.x ?? 0.55) * width;
      const corePy = (reactorStation?.y ?? 0.56) * height;
      const glowRad = ctx.createRadialGradient(corePx, corePy, 8, corePx, corePy, 175);
      glowRad.addColorStop(0, accentSoft);
      glowRad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glowRad;
      ctx.beginPath();
      ctx.arc(corePx, corePy, 175, 0, Math.PI * 2);
      ctx.fill();

      // Environmental SF6 fog for Level 2
      if (lvl === 2 && (m.sf6Pct ?? 0) > 5) {
        const fogAlpha = Math.min(0.45, ((m.sf6Pct ?? 85) / 100) * 0.45);
        const fogGrad = ctx.createLinearGradient(0, height * 0.62, 0, height);
        fogGrad.addColorStop(0, 'rgba(139, 92, 246, 0)');
        fogGrad.addColorStop(1, `rgba(139, 92, 246, ${fogAlpha.toFixed(2)})`);
        ctx.fillStyle = fogGrad;
        ctx.fillRect(0, height * 0.6, width, height * 0.4);
      }

      // 4. Mounted 3D Armored Blast Doors on Wall
      for (const door of world.doors) {
        const dx = door.x * width;
        const dy = horizonY;
        const dw = 54;
        const dh = 66;
        const isDoorNear = Math.hypot(kael.x - door.x, (kael.y - door.y) * 1.15) <= 0.14;
        const hasKey = world.collectedKeyIds.includes(door.requiresKeyId);

        ctx.save();
        // Outer blast bulkhead frame
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = door.unlocked ? '#10b981' : hasKey ? '#facc15' : '#ef4444';
        ctx.lineWidth = isDoorNear ? 2.5 : 1.5;
        ctx.beginPath();
        ctx.roundRect(dx - dw / 2 - 4, dy - dh - 4, dw + 8, dh + 6, 4);
        ctx.fill();
        ctx.stroke();

        // Portal interior glow when unlocked/opening
        const portalGrad = ctx.createRadialGradient(dx, dy - dh * 0.5, 4, dx, dy - dh * 0.5, 36);
        portalGrad.addColorStop(0, door.unlocked ? '#5eead4' : '#1e293b');
        portalGrad.addColorStop(1, door.unlocked ? '#0f766e' : '#020617');
        ctx.fillStyle = portalGrad;
        ctx.fillRect(dx - dw / 2, dy - dh, dw, dh);

        // Twin sliding steel blast leaves
        const slide = door.openAnim * (dw * 0.46);
        ctx.fillStyle = pbr?.metal ?? '#334155';
        ctx.fillRect(dx - dw / 2, dy - dh, dw / 2 - slide, dh);
        ctx.fillRect(dx + slide, dy - dh, dw / 2 - slide, dh);

        // Center seam & status LED
        if (door.openAnim < 0.85) {
          ctx.fillStyle = door.unlocked ? '#10b981' : hasKey ? '#facc15' : '#ef4444';
          ctx.beginPath();
          ctx.arc(dx, dy - dh * 0.5, 5, 0, Math.PI * 2);
          ctx.fill();
        }

        // Tag
        ctx.font = 'bold 9px JetBrains Mono, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = door.unlocked ? '#6ee7b7' : hasKey ? '#fde047' : '#fca5a5';
        ctx.fillText(
          door.unlocked
            ? `[E] ${door.label[curLang].slice(0, 18)}`
            : hasKey
              ? '[E] UNLOCK S-VAULT'
              : '🔒 KEY REQ',
          Math.max(48, Math.min(width - 48, dx)),
          dy - dh - 9,
        );
        ctx.restore();
      }

      // Click waypoint ring
      if (waypointRef.current.alpha > 0.02) {
        const wx = waypointRef.current.x * width;
        const wy = waypointRef.current.y * height;
        ctx.strokeStyle = `rgba(34, 211, 238, ${waypointRef.current.alpha.toFixed(2)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(wx, wy, 14 * (1.2 - waypointRef.current.alpha * 0.4), 6, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 5. Depth-Sorted 3D Drawables (Stations, Nodes, Chests, Keys, Beacons, Kael, LUX-7)
      type Drawable = { y: number; draw: () => void };
      const drawables: Drawable[] = [];

      // 5a. AoE Resource Nodes
      for (const node of world.nodes) {
        if (node.remaining <= 0) continue;
        const nx = node.x * width;
        const ny = node.y * height;
        drawables.push({
          y: ny,
          draw: () => {
            ctx.save();
            // Ground shadow
            ctx.fillStyle = 'rgba(2, 6, 23, 0.35)';
            ctx.beginPath();
            ctx.ellipse(nx, ny + 4, 15, 5.5, 0, 0, Math.PI * 2);
            ctx.fill();

            if (node.kind === 'energy') {
              // Faceted 3D Quantum Crystal Cluster
              const cGrad = ctx.createLinearGradient(nx - 10, ny - 26, nx + 10, ny);
              cGrad.addColorStop(0, '#67e8f9');
              cGrad.addColorStop(0.6, '#0284c7');
              cGrad.addColorStop(1, '#1e3a8a');
              ctx.fillStyle = cGrad;
              ctx.beginPath();
              ctx.moveTo(nx, ny - 26);
              ctx.lineTo(nx + 9, ny - 10);
              ctx.lineTo(nx + 5, ny + 2);
              ctx.lineTo(nx - 6, ny + 2);
              ctx.lineTo(nx - 10, ny - 12);
              ctx.closePath();
              ctx.fill();
              ctx.strokeStyle = '#bae6fd';
              ctx.lineWidth = 1;
              ctx.stroke();
            } else if (node.kind === 'alloy') {
              // Riveted 3D Titanium Alloy Ingot Stack
              ctx.fillStyle = '#475569';
              ctx.fillRect(nx - 12, ny - 10, 24, 11);
              ctx.fillStyle = '#94a3b8';
              ctx.beginPath();
              ctx.moveTo(nx - 12, ny - 10);
              ctx.lineTo(nx - 7, ny - 16);
              ctx.lineTo(nx + 16, ny - 16);
              ctx.lineTo(nx + 12, ny - 10);
              ctx.closePath();
              ctx.fill();
              ctx.fillStyle = '#f59e0b';
              ctx.fillRect(nx - 7, ny - 6, 14, 3);
            } else {
              // Glowing Holographic Data Server Node
              ctx.fillStyle = '#1e1b4b';
              ctx.strokeStyle = '#c084fc';
              ctx.lineWidth = 1.4;
              ctx.beginPath();
              ctx.roundRect(nx - 10, ny - 24, 20, 24, 3);
              ctx.fill();
              ctx.stroke();
              ctx.fillStyle = Math.sin(tSec * 6) > 0 ? '#e879f9' : '#38bdf8';
              ctx.fillRect(nx - 6, ny - 18, 12, 3);
              ctx.fillRect(nx - 6, ny - 11, 8, 3);
            }
            ctx.restore();
          },
        });
      }

      // 5b. Deployable Watchtower Sensor Beacons
      for (const beacon of world.beacons) {
        const bx = beacon.x * width;
        const by = beacon.y * height;
        drawables.push({
          y: by,
          draw: () => {
            ctx.save();
            const pulseR = 14 + ((tSec * 28) % 26);
            ctx.strokeStyle = 'rgba(34, 211, 238, 0.32)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.ellipse(bx, by + 2, pulseR, pulseR * 0.42, 0, 0, Math.PI * 2);
            ctx.stroke();

            ctx.fillStyle = '#0f172a';
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(bx - 7, by + 2);
            ctx.lineTo(bx, by - 26);
            ctx.lineTo(bx + 7, by + 2);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#22d3ee';
            ctx.beginPath();
            ctx.arc(bx, by - 28, 3.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          },
        });
      }

      // 5c. 3D Floating Keys
      for (const key of world.keys) {
        if (key.collected) continue;
        const kxPos = key.x * width;
        const kyPos = key.y * height;
        drawables.push({
          y: kyPos,
          draw: () => {
            const bob = Math.sin(tSec * 4) * 4;
            ctx.save();
            // Ground halo
            ctx.fillStyle = 'rgba(250, 204, 21, 0.22)';
            ctx.beginPath();
            ctx.ellipse(kxPos, kyPos + 4, 12, 4.5, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.translate(kxPos, kyPos - 14 + bob);
            ctx.rotate(Math.sin(tSec * 2.5) * 0.25);
            ctx.fillStyle = key.color;
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.arc(-5, 0, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillRect(0, -2, 11, 4);
            ctx.fillRect(6, 2, 2.5, 4);
            ctx.fillRect(9.5, 2, 2.5, 3);
            ctx.restore();
          },
        });
      }

      // 5d. 3D Armored Treasure Chests
      for (const chest of world.chests) {
        const cx = chest.x * width;
        const cy = chest.y * height;
        const isChestNear = !chest.opened && Math.hypot(kael.x - chest.x, (kael.y - chest.y) * 1.2) <= 0.115;
        drawables.push({
          y: cy,
          draw: () => {
            ctx.save();
            // Shadow
            ctx.fillStyle = 'rgba(2, 6, 23, 0.42)';
            ctx.beginPath();
            ctx.ellipse(cx, cy + 5, 19, 7, 0, 0, Math.PI * 2);
            ctx.fill();

            if (isChestNear) {
              ctx.strokeStyle = '#facc15';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.ellipse(cx, cy + 5, 24 + Math.sin(tSec * 6) * 2, 9, 0, 0, Math.PI * 2);
              ctx.stroke();
            }

            // Chest Base Body (3D shaded isometric box)
            const bodyGrad = ctx.createLinearGradient(cx - 15, cy - 16, cx + 15, cy + 2);
            bodyGrad.addColorStop(0, '#334155');
            bodyGrad.addColorStop(1, '#0f172a');
            ctx.fillStyle = bodyGrad;
            ctx.strokeStyle = chest.opened ? '#10b981' : '#f59e0b';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.roundRect(cx - 15, cy - 14, 30, 16, 3);
            ctx.fill();
            ctx.stroke();

            // Golden metallic trim clasps
            ctx.fillStyle = '#eab308';
            ctx.fillRect(cx - 12, cy - 14, 3, 16);
            ctx.fillRect(cx + 9, cy - 14, 3, 16);

            // Hinged 3D Lid (lifts upward when opened)
            const lidLift = chest.openAnim * 9;
            ctx.fillStyle = '#475569';
            ctx.beginPath();
            ctx.roundRect(cx - 16, cy - 22 - lidLift, 32, 9, [5, 5, 1, 1]);
            ctx.fill();
            ctx.stroke();

            if (chest.opened) {
              // Inner treasure radiance
              const g = ctx.createRadialGradient(cx, cy - 14, 2, cx, cy - 14, 18);
              g.addColorStop(0, '#fef08a');
              g.addColorStop(1, 'rgba(250, 204, 21, 0)');
              ctx.fillStyle = g;
              ctx.beginPath();
              ctx.arc(cx, cy - 14, 18, 0, Math.PI * 2);
              ctx.fill();
            } else {
              // Front padlock jewel
              ctx.fillStyle = chest.requiresKeyId && !world.collectedKeyIds.includes(chest.requiresKeyId) ? '#ef4444' : '#38bdf8';
              ctx.fillRect(cx - 3, cy - 12, 6, 6);
            }

            if (isChestNear) {
              ctx.font = 'bold 9px JetBrains Mono, monospace';
              ctx.textAlign = 'center';
              ctx.fillStyle = '#fef08a';
              ctx.fillText('[E] OPEN CHEST', cx, cy - 28);
            }
            ctx.restore();
          },
        });
      }

      // 5e. 3D Extruded Multi-Face Lab Stations
      for (const st of stList) {
        const sx = st.x * width;
        const sy = st.y * height;
        const isNear = nearSt?.id === st.id;

        drawables.push({
          y: sy,
          draw: () => {
            if (isNear) {
              ctx.strokeStyle = '#22d3ee';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.ellipse(sx, sy + 7, 38 + Math.sin(tSec * 5) * 3, 13, 0, 0, Math.PI * 2);
              ctx.stroke();
            }

            // Soft contact shadow
            ctx.fillStyle = 'rgba(2, 6, 23, 0.45)';
            ctx.beginPath();
            ctx.ellipse(sx, sy + 7, 31, 11, 0, 0, Math.PI * 2);
            ctx.fill();

            if (st.kind === 'storage') {
              // 3D Armored Cryo-Element Vault with side bevel & glass window
              const vGrad = ctx.createLinearGradient(sx - 22, sy - 48, sx + 22, sy);
              vGrad.addColorStop(0, isDark ? '#334155' : '#64748b');
              vGrad.addColorStop(1, isDark ? '#0f172a' : '#334155');
              ctx.fillStyle = vGrad;
              ctx.strokeStyle = '#38bdf8';
              ctx.lineWidth = 1.6;
              ctx.beginPath();
              ctx.roundRect(sx - 22, sy - 46, 44, 48, 6);
              ctx.fill();
              ctx.stroke();
              // Top chamfer highlight
              ctx.fillStyle = 'rgba(186, 230, 253, 0.25)';
              ctx.fillRect(sx - 18, sy - 44, 36, 4);
              // Glass bay & glowing element canisters
              ctx.fillStyle = '#020617';
              ctx.fillRect(sx - 16, sy - 37, 32, 22);
              for (let c = 0; c < 3; c++) {
                ctx.fillStyle = c === 1 ? '#fbbf24' : '#22d3ee';
                ctx.fillRect(sx - 12 + c * 9, sy - 34, 6, 16);
              }
            } else if (st.kind === 'synthesis') {
              // 3D Isometric Synthesis Pedestal with Volumetric Projector
              ctx.fillStyle = isDark ? '#1e293b' : '#475569';
              ctx.strokeStyle = sel.length > 0 ? '#22d3ee' : '#64748b';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.roundRect(sx - 28, sy - 26, 56, 26, 6);
              ctx.fill();
              ctx.stroke();
              // Glowing top surface plate
              ctx.fillStyle = 'rgba(34, 211, 238, 0.16)';
              ctx.fillRect(sx - 22, sy - 23, 44, 6);

              sel.slice(0, 4).forEach((itemId, idx) => {
                const ang = tSec * 2.2 + (idx * Math.PI * 2) / Math.max(1, Math.min(4, sel.length));
                const ox = sx + Math.cos(ang) * 18;
                const oy = sy - 42 + Math.sin(ang) * 6;
                ctx.fillStyle = '#38bdf8';
                ctx.beginPath();
                ctx.arc(ox, oy, 5.5, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#ffffff';
                ctx.font = 'bold 8px JetBrains Mono, monospace';
                ctx.textAlign = 'center';
                ctx.fillText(itemId.slice(0, 3), ox, oy - 8);
              });
            } else if (st.kind === 'valve') {
              // 3D Cryo-Turbine & Brass/Titanium Valve Housing
              ctx.fillStyle = '#1e293b';
              ctx.fillRect(sx - 11, sy - 36, 22, 38);
              ctx.fillStyle = '#475569';
              ctx.fillRect(sx - 14, sy - 6, 28, 8);
              ctx.save();
              ctx.translate(sx, sy - 36);
              const spin = Boolean(ctrls.extractorFan) || Boolean(m.coilCooled) ? tSec * 4.5 : 0;
              ctx.rotate(spin);
              ctx.strokeStyle = Boolean(ctrls.extractorFan) || Boolean(m.coilCooled) ? '#22d3ee' : '#f59e0b';
              ctx.lineWidth = 3.2;
              ctx.beginPath();
              ctx.arc(0, 0, 15, 0, Math.PI * 2);
              ctx.moveTo(-15, 0);
              ctx.lineTo(15, 0);
              ctx.moveTo(0, -15);
              ctx.lineTo(0, 15);
              ctx.stroke();
              ctx.fillStyle = '#0f172a';
              ctx.beginPath();
              ctx.arc(0, 0, 5, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            } else if (st.kind === 'sensors') {
              // Dual-screen 3D Telemetry Console
              ctx.fillStyle = isDark ? '#1e293b' : '#475569';
              ctx.beginPath();
              ctx.roundRect(sx - 20, sy - 42, 40, 42, 5);
              ctx.fill();
              ctx.fillStyle = '#020617';
              ctx.fillRect(sx - 15, sy - 37, 30, 18);
              ctx.strokeStyle = accent;
              ctx.lineWidth = 1.6;
              ctx.beginPath();
              for (let x = -12; x <= 12; x += 2) {
                const wy = sy - 28 + Math.sin(tSec * 6 + x * 0.5) * (sev === 'critical' ? 5 : 2.5);
                if (x === -12) ctx.moveTo(sx + x, wy);
                else ctx.lineTo(sx + x, wy);
              }
              ctx.stroke();
            } else {
              // Central 3D Magnetic Containment Reactor with Top Cap & Volumetric Core
              const coreColor =
                won && lvl === 10
                  ? '#38bdf8'
                  : lvl === 1 && m.temperatureC < 0
                    ? '#67e8f9'
                    : lvl === 3
                      ? (m.ph ?? 1.2) >= 6.8 && (m.ph ?? 1.2) <= 7.2
                        ? '#10b981'
                        : '#ef4444'
                      : lvl === 4 && m.temperatureC > 660
                        ? '#f97316'
                        : accent;

              const rGrad = ctx.createLinearGradient(sx - 34, sy - 60, sx + 34, sy + 4);
              rGrad.addColorStop(0, isDark ? '#334155' : '#64748b');
              rGrad.addColorStop(1, isDark ? '#0f172a' : '#334155');
              ctx.fillStyle = rGrad;
              ctx.strokeStyle = coreColor;
              ctx.lineWidth = 2.4;
              ctx.beginPath();
              ctx.roundRect(sx - 33, sy - 58, 66, 60, 11);
              ctx.fill();
              ctx.stroke();

              // Glass containment cylinder
              ctx.fillStyle = '#020617';
              ctx.beginPath();
              ctx.roundRect(sx - 22, sy - 48, 44, 40, 7);
              ctx.fill();

              const pulse = 1 + Math.sin(tSec * 4) * 0.1;
              const orbGrad = ctx.createRadialGradient(sx - 3, sy - 31, 2, sx, sy - 28, 17 * pulse);
              orbGrad.addColorStop(0, '#ffffff');
              orbGrad.addColorStop(0.4, coreColor);
              orbGrad.addColorStop(1, 'rgba(0,0,0,0)');
              ctx.fillStyle = orbGrad;
              ctx.beginPath();
              ctx.arc(sx, sy - 28, 17 * pulse, 0, Math.PI * 2);
              ctx.fill();

              if (lvl === 1 && m.temperatureC < 10) {
                ctx.fillStyle = 'rgba(165, 243, 252, 0.58)';
                ctx.beginPath();
                ctx.moveTo(sx - 22, sy - 10);
                ctx.lineTo(sx - 6, sy - 46);
                ctx.lineTo(sx + 10, sy - 40);
                ctx.lineTo(sx + 24, sy - 8);
                ctx.closePath();
                ctx.fill();
              }

              if (m.shieldInstalled || m.coilCooled) {
                ctx.strokeStyle = '#38bdf8';
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.ellipse(sx, sy - 28, 27, 11, Math.sin(tSec * 1.5) * 0.25, 0, Math.PI * 2);
                ctx.stroke();
              }
            }

            // Label plate
            const isNarrow = width < 480;
            ctx.font = isNarrow
              ? '600 8.5px "Plus Jakarta Sans", sans-serif'
              : '600 10px "Plus Jakarta Sans", sans-serif';
            ctx.textAlign = 'center';
            const label = st.label[curLang];
            const tw = ctx.measureText(label).width + (isNarrow ? 8 : 12);
            const tagX = Math.max(tw * 0.5 + 6, Math.min(width - tw * 0.5 - 6, sx));
            ctx.fillStyle = isNear
              ? 'rgba(6, 182, 212, 0.94)'
              : isDark
                ? 'rgba(15, 23, 42, 0.86)'
                : 'rgba(255, 255, 255, 0.9)';
            ctx.beginPath();
            ctx.roundRect(tagX - tw * 0.5, sy + 13, tw, 17, 5);
            ctx.fill();
            ctx.fillStyle = isNear ? '#ffffff' : isDark ? '#cbd5e1' : '#0f172a';
            ctx.fillText(label, tagX, sy + 25);
          },
        });
      }

      // 5e-bis. Interactive Field Items (Terminal, Sample Capsule, Relay Beacon)
      for (const item of world.items) {
        const ix = item.x * width;
        const iy = item.y * height;
        const nearItem = Math.hypot(kael.x - item.x, (kael.y - item.y) * 1.2) <= 0.12;
        drawables.push({
          y: iy,
          draw: () => {
            ctx.save();
            ctx.fillStyle = 'rgba(2, 6, 23, 0.38)';
            ctx.beginPath();
            ctx.ellipse(ix, iy + 5, 16, 6, 0, 0, Math.PI * 2);
            ctx.fill();

            if (nearItem) {
              ctx.strokeStyle = '#38bdf8';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.ellipse(ix, iy + 5, 22 + Math.sin(tSec * 6) * 2, 8, 0, 0, Math.PI * 2);
              ctx.stroke();
            }

            if (item.kind === 'terminal') {
              ctx.fillStyle = '#0f172a';
              ctx.strokeStyle = item.inspected ? '#10b981' : '#38bdf8';
              ctx.lineWidth = 1.6;
              ctx.beginPath();
              ctx.roundRect(ix - 12, iy - 26, 24, 26, 4);
              ctx.fill();
              ctx.stroke();
              ctx.fillStyle = item.inspected ? '#34d399' : '#22d3ee';
              ctx.fillRect(ix - 8, iy - 22, 16, 10);
            } else if (item.kind === 'sample') {
              ctx.fillStyle = '#1e293b';
              ctx.strokeStyle = item.inspected ? '#10b981' : '#fbbf24';
              ctx.lineWidth = 1.5;
              ctx.beginPath();
              ctx.roundRect(ix - 8, iy - 22, 16, 22, 6);
              ctx.fill();
              ctx.stroke();
              ctx.fillStyle = item.inspected ? '#34d399' : '#facc15';
              ctx.beginPath();
              ctx.arc(ix, iy - 12, 4.5, 0, Math.PI * 2);
              ctx.fill();
            } else {
              ctx.fillStyle = '#1e293b';
              ctx.strokeStyle = item.inspected ? '#10b981' : '#c084fc';
              ctx.lineWidth = 1.5;
              ctx.fillRect(ix - 4, iy - 24, 8, 24);
              ctx.beginPath();
              ctx.arc(ix, iy - 26, 8, Math.PI, 0);
              ctx.fill();
              ctx.stroke();
            }

            if (nearItem || !item.inspected) {
              ctx.font = 'bold 8.5px JetBrains Mono, monospace';
              ctx.textAlign = 'center';
              ctx.fillStyle = item.inspected ? '#6ee7b7' : '#fef08a';
              ctx.fillText(
                item.inspected ? `✓ ${item.label[curLang]}` : nearItem ? `[E] ${item.label[curLang]}` : `! ${item.label[curLang]}`,
                ix,
                iy - 34 - Math.sin(tSec * 4) * 1.5,
              );
            }
            ctx.restore();
          },
        });
      }

      // 5f. Hyper-Detailed Articulated Active Specialist Avatar (Kael / Lyra / Orion / Nova / Soren-X)
      const kx = kael.x * width;
      const ky = kael.y * height;
      const activeAvatarMeta = getAvatarById(curAvatarId);
      drawables.push({
        y: ky,
        draw: () => {
          drawArticulatedAvatar(ctx, {
            x: kx,
            y: ky,
            facing: kael.facing,
            lean: kael.lean,
            walkPhase: kael.walkPhase,
            speed,
            tSec,
            avatarId: curAvatarId,
            power,
            severity: sev,
            age,
            label: curCallsign || activeAvatarMeta.name[curLang],
            isDark,
            powerBurstTimer: powerBurstTimerRef.current,
          });
          if (localBubble) {
            drawFantasiesSpeechBubble(
              ctx,
              kx,
              ky - 88,
              curCallsign || activeAvatarMeta.name[curLang],
              localBubble,
              activeAvatarMeta.visorColor,
              width,
              tSec,
            );
          }
        },
      });

      // 5f-bis. Remote Co-Op Partner Avatar (WiFi P2P / Bluetooth / Broadcast)
      if (remoteP2 && remoteP2.levelId === lvl && coopLerpedRef.current) {
        const p2 = coopLerpedRef.current;
        const p2x = p2.x * width;
        const p2y = p2.y * height;
        drawables.push({
          y: p2y,
          draw: () => {
            drawArticulatedAvatar(ctx, {
              x: p2x,
              y: p2y,
              facing: p2.facing,
              lean: 0,
              walkPhase: p2.walkPhase,
              speed: remoteP2.speed,
              tSec,
              avatarId: remoteP2.avatarId,
              severity: sev,
              label: `${remoteP2.callsign} [P2]`,
              isDark,
              isRemotePartner: true,
            });
            if (remoteP2.bubbleText && (!remoteP2.bubbleUntil || remoteP2.bubbleUntil > Date.now())) {
              drawFantasiesSpeechBubble(
                ctx,
                p2x,
                p2y - 88,
                remoteP2.callsign,
                remoteP2.bubbleText,
                '#34d399',
                width,
                tSec,
              );
            }
          },
        });
      }

      // 5g. 3D Shaded Floating Copilot: LUX-7
      const lx = (lux.x + lux.spinOffset) * width;
      const ly = lux.y * height + Math.sin(lux.hoverPhase) * 6;
      drawables.push({
        y: lux.y * height + 18,
        draw: () => {
          const luxColor =
            emo === 'shocked' || sev === 'critical'
              ? '#ef4444'
              : emo === 'alert' || emo === 'sarcastic' || sev === 'alert'
                ? '#f59e0b'
                : emo === 'happy'
                  ? '#10b981'
                  : '#22d3ee';

          // Gathering harvest beam when LUX-7 is collecting resources
          if (lMode === 'gather' && gatherNode) {
            const gx = gatherNode.x * width;
            const gy = gatherNode.y * height - 10;
            if (Math.hypot(lux.x - gatherNode.x, lux.y - (gatherNode.y - 0.09)) < 0.14) {
              ctx.save();
              ctx.strokeStyle = '#38bdf8';
              ctx.lineWidth = 2.5;
              ctx.globalAlpha = 0.7;
              ctx.beginPath();
              ctx.moveTo(lx, ly + 8);
              ctx.lineTo(gx, gy);
              ctx.stroke();
              ctx.restore();
            }
          }

          ctx.fillStyle = 'rgba(2, 6, 23, 0.34)';
          ctx.beginPath();
          ctx.ellipse(lx, lux.y * height + 24, 11, 4, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.save();
          ctx.translate(lx, ly);
          ctx.rotate(lux.tilt);

          // Volumetric ion plume
          const plumeGrad = ctx.createLinearGradient(0, 12, 0, 30);
          plumeGrad.addColorStop(0, luxColor);
          plumeGrad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = plumeGrad;
          ctx.beginPath();
          ctx.moveTo(-5.5, 11);
          ctx.lineTo(5.5, 11);
          ctx.lineTo(0, 29 + Math.sin(tSec * 22) * 3);
          ctx.closePath();
          ctx.fill();

          // Rotating Gyro Ring
          ctx.strokeStyle = luxColor;
          ctx.globalAlpha = 0.45;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.ellipse(0, 0, 22, 6.5, -0.2 + Math.sin(tSec * 2) * 0.12, 0, Math.PI * 2);
          ctx.stroke();
          ctx.globalAlpha = 1;

          // Side stabilizer fins
          ctx.fillStyle = '#334155';
          ctx.fillRect(-17, -4, 4, 9);
          ctx.fillRect(13, -4, 4, 9);

          // 3D Spherical Drone Chassis
          const dGrad = ctx.createRadialGradient(-4, -5, 2, 0, 0, 17);
          dGrad.addColorStop(0, '#475569');
          dGrad.addColorStop(0.55, '#0f172a');
          dGrad.addColorStop(1, '#020617');
          ctx.fillStyle = dGrad;
          ctx.strokeStyle = luxColor;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.roundRect(-14, -13, 28, 24, 9);
          ctx.fill();
          ctx.stroke();

          // Expressive Visor Eyes
          ctx.fillStyle = luxColor;
          if (emo === 'happy') {
            ctx.strokeStyle = luxColor;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(-5, -2, 3, Math.PI, 0);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(5, -2, 3, Math.PI, 0);
            ctx.stroke();
          } else if (emo === 'sarcastic') {
            ctx.fillRect(-8, -3, 6, 2.5);
            ctx.beginPath();
            ctx.arc(5, -3, 2.6, 0, Math.PI * 2);
            ctx.fill();
          } else if (emo === 'shocked') {
            ctx.beginPath();
            ctx.arc(-5, -2, 3.2, 0, Math.PI * 2);
            ctx.arc(5, -2, 3.2, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.beginPath();
            ctx.roundRect(-8.5, -4, 5.5, 4.5, 2);
            ctx.roundRect(3, -4, 5.5, 4.5, 2);
            ctx.fill();
          }

          ctx.restore();
        },
      });

      drawables.sort((a, b) => a.y - b.y);
      for (const item of drawables) {
        item.draw();
      }

      // 6. Active Laser Beam Visualization
      const laserActive =
        (lvl === 1 && sel.includes('THERMAL_LASER')) ||
        (lvl === 8 && (sel.includes('LASER_IR') || sel.includes('LASER_GREEN') || sel.includes('LASER_UV'))) ||
        (effectTimerRef.current.timer > 0 && effectTimerRef.current.kind === 'laser');

      if (laserActive) {
        const syn = stList.find((s) => s.kind === 'synthesis') ?? stList[1];
        const beamColor =
          lvl === 8 && sel.includes('LASER_UV')
            ? '#a855f7'
            : lvl === 8 && sel.includes('LASER_GREEN')
              ? '#22c55e'
              : lvl === 8 && sel.includes('LASER_IR')
                ? '#ef4444'
                : '#f97316';
        ctx.save();
        ctx.strokeStyle = beamColor;
        ctx.lineWidth = 3 + Math.sin(tSec * 25) * 1;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.moveTo((syn?.x ?? 0.35) * width, (syn?.y ?? 0.64) * height - 24);
        ctx.lineTo(corePx, corePy - 28);
        ctx.stroke();
        ctx.restore();
      }

      // 7. Age-of-Empires Fog of War Overlay (single GPU/canvas blit)
      if (fogCanvasRef.current) {
        ctx.save();
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(fogCanvasRef.current, 0, 0, width, height);
        ctx.restore();
      }

      // Magnet Pulse Sonar Indicator (points to closest uncollected key even through fog)
      if (power === 'magnet_pulse') {
        for (const k of world.keys) {
          if (k.collected) continue;
          const pkx = k.x * width;
          const pky = k.y * height;
          ctx.strokeStyle = 'rgba(34, 211, 238, 0.8)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(pkx, pky - 12, 11 + Math.sin(tSec * 7) * 3, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // 8. Pooled Particles
      const pool = poolRef.current;
      for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
        const p = pool[i];
        if (!p.active) continue;
        p.life -= dt;
        if (p.life <= 0) {
          p.active = false;
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        const alpha = Math.max(0, p.life / p.maxLife);
        const px = p.x * width;
        const py = p.y * height;

        ctx.save();
        ctx.globalAlpha = p.kind === 'smoke' ? alpha * 0.45 : alpha * 0.9;
        if (p.kind === 'ring') {
          const r = p.size * (1 + (1 - alpha) * 4.5);
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(px, py, r, 0, Math.PI * 2);
          ctx.stroke();
        } else if (p.kind === 'diamond') {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.moveTo(px, py - p.size);
          ctx.lineTo(px + p.size, py);
          ctx.lineTo(px, py + p.size);
          ctx.lineTo(px - p.size, py);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(px, py, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 9. Floating RTS Resource / Key Popups (+15⚡, +KEY)
      const popPool = popupPoolRef.current;
      for (let i = 0; i < POPUP_POOL_SIZE; i++) {
        const pop = popPool[i];
        if (!pop.active) continue;
        pop.life -= dt;
        if (pop.life <= 0) {
          pop.active = false;
          continue;
        }
        pop.y -= dt * 0.055;
        ctx.save();
        ctx.globalAlpha = Math.min(1, pop.life / 0.4);
        ctx.font = 'bold 11px JetBrains Mono, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#020617';
        ctx.fillText(pop.text, pop.x * width + 1, pop.y * height + 1);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, pop.x * width, pop.y * height);
        ctx.restore();
      }

      // 10. Level 10 Hologram
      if (won && lvl === 10 && hologramPhaseRef.current > 0.1) {
        const hx = width * 0.5;
        const hy = corePy - 74;
        ctx.save();
        ctx.globalAlpha = hologramPhaseRef.current * 0.9;
        ctx.strokeStyle = '#38bdf8';
        ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
        ctx.beginPath();
        ctx.arc(hx, hy - 18, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.roundRect(hx - 14, hy - 4, 28, 30, 6);
        ctx.fill();
        ctx.stroke();
        ctx.font = 'bold 10px JetBrains Mono, monospace';
        ctx.fillStyle = '#e0f2fe';
        ctx.textAlign = 'center';
        ctx.fillText('DR. ARIS VANCE [HOLO]', hx, hy - 36);
        ctx.restore();
      }
      } // end third-person branch

      // 11. Interactive AoE Tactical Corner Minimap (Top-Left)
      const mmW = width < 480 ? 86 : 112;
      const mmH = width < 480 ? 52 : 66;
      const mmX = 10;
      const mmY = 10;
      minimapRectRef.current = { x: mmX, y: mmY, w: mmW, h: mmH };

      ctx.save();
      ctx.fillStyle = 'rgba(2, 6, 23, 0.82)';
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.5)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(mmX, mmY, mmW, mmH, 6);
      ctx.fill();
      ctx.stroke();

      // Minimap Fog blit
      if (fogCanvasRef.current) {
        ctx.drawImage(fogCanvasRef.current, mmX, mmY, mmW, mmH);
      }

      // Stations on minimap
      ctx.fillStyle = '#38bdf8';
      for (const s of stList) {
        ctx.fillRect(mmX + s.x * mmW - 1.5, mmY + s.y * mmH - 1.5, 3, 3);
      }
      // Revealed chests & keys on minimap
      for (const ch of world.chests) {
        if (!ch.opened && (getFogStateAt(world.fog, ch.x, ch.y) > 0 || power === 'magnet_pulse')) {
          ctx.fillStyle = '#facc15';
          ctx.fillRect(mmX + ch.x * mmW - 2, mmY + ch.y * mmH - 2, 4, 4);
        }
      }
      for (const k of world.keys) {
        if (!k.collected && (getFogStateAt(world.fog, k.x, k.y) > 0 || power === 'magnet_pulse')) {
          ctx.fillStyle = k.color;
          ctx.beginPath();
          ctx.arc(mmX + k.x * mmW, mmY + k.y * mmH, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      for (const d of world.doors) {
        ctx.fillStyle = d.unlocked ? '#10b981' : '#ef4444';
        ctx.fillRect(mmX + d.x * mmW - 2.5, mmY + d.y * mmH - 2, 5, 3.5);
      }
      // First-Person 360° Vision Wedge on Minimap
      if (camMode === 'first') {
        const kxMm = mmX + kael.x * mmW;
        const kyMm = mmY + kael.y * mmH;
        ctx.fillStyle = 'rgba(250, 204, 21, 0.25)';
        ctx.beginPath();
        ctx.moveTo(kxMm, kyMm);
        ctx.arc(kxMm, kyMm, 18, yawRef.current - FP_FOV_RAD * 0.5, yawRef.current + FP_FOV_RAD * 0.5);
        ctx.closePath();
        ctx.fill();
      }
      // Kael white dot + LUX dot + Co-Op P2 emerald dot
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(mmX + kael.x * mmW, mmY + kael.y * mmH, 3, 0, Math.PI * 2);
      ctx.fill();
      if (remoteP2 && remoteP2.levelId === lvl && coopLerpedRef.current) {
        ctx.fillStyle = '#34d399';
        ctx.beginPath();
        ctx.arc(mmX + coopLerpedRef.current.x * mmW, mmY + coopLerpedRef.current.y * mmH, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.arc(mmX + lux.x * mmW, mmY + lux.y * mmH, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 12. In-Canvas Floating Hint Focus Bubble & Bouncing Directional Arrow
      if (curHint) {
        const targetStation = findHintTargetStation(stList, curHint.targetKind);
        if (targetStation) {
          let tx = targetStation.x * width;
          let ty = targetStation.y * height - 34;
          let inView = true;
          let offDir: -1 | 0 | 1 = 0;

          if (camMode === 'first') {
            const proj = projectWorldToFirstPerson(
              targetStation.x,
              targetStation.y,
              kael.x,
              kael.y,
              yawRef.current,
              width,
              height,
              28,
            );
            inView = Math.abs(proj.relAngle) <= FP_FOV_RAD * 0.52;
            tx = proj.screenX;
            ty = proj.screenY - 12;
            if (!inView) {
              offDir = proj.relAngle < 0 ? -1 : 1;
            }
          }

          hintDismissRectRef.current = drawHintFocusOverlay(
            ctx,
            curHint.text,
            tx,
            ty,
            inView,
            offDir,
            width,
            height,
            tSec,
            curLang,
            sev,
          );
        } else {
          hintDismissRectRef.current = null;
        }
      } else {
        hintDismissRectRef.current = null;
      }

      ctx.restore();
      rafId = requestAnimationFrame(drawFrame);
    };

    rafId = requestAnimationFrame(drawFrame);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [worldRef]);

  const executeCanvasTapAt = (px: number, py: number, rect: DOMRect) => {
    // 0. Check Hint Bubble dismiss [x]
    const hClose = hintDismissRectRef.current;
    if (hClose && Math.hypot(px - hClose.closeX, py - hClose.closeY) <= hClose.closeR + 7) {
      soundEngine.play('click');
      onDismissHint?.();
      return;
    }

    // 1. Check Tactical Minimap click -> instant command
    const mm = minimapRectRef.current;
    if (px >= mm.x && px <= mm.x + mm.w && py >= mm.y && py <= mm.y + mm.h) {
      const targetX = Math.max(STAGE_BOUNDS.minX, Math.min(STAGE_BOUNDS.maxX, (px - mm.x) / mm.w));
      const targetY = Math.max(STAGE_BOUNDS.minY, Math.min(STAGE_BOUNDS.maxY, (py - mm.y) / mm.h));
      kaelRef.current.targetX = targetX;
      kaelRef.current.targetY = targetY;
      waypointRef.current = { x: targetX, y: targetY, alpha: 1 };
      return;
    }

    const world = worldRef.current;

    // 1b. First-person projected entity hit test
    if (cameraMode === 'first') {
      for (let i = fpHitTargetsRef.current.length - 1; i >= 0; i--) {
        const hit = fpHitTargetsRef.current[i];
        if (Math.hypot(px - hit.screenX, py - hit.screenY) <= Math.max(20, hit.radius)) {
          kaelRef.current.targetX = Math.max(STAGE_BOUNDS.minX, Math.min(STAGE_BOUNDS.maxX, hit.worldX));
          kaelRef.current.targetY = Math.max(STAGE_BOUNDS.minY, Math.min(STAGE_BOUNDS.maxY, hit.worldY + 0.04));
          if (hit.kind === 'door') {
            const dr = world.doors.find((d) => d.id === hit.id);
            if (dr && Math.hypot(kaelRef.current.x - dr.x, kaelRef.current.y - dr.y) <= 0.16) onTriggerDoor?.(dr);
          } else if (hit.kind === 'chest') {
            const ch = world.chests.find((c) => c.id === hit.id);
            if (ch && !ch.opened && Math.hypot(kaelRef.current.x - ch.x, kaelRef.current.y - ch.y) <= 0.14) onOpenChest?.(ch);
          } else if (hit.kind === 'item') {
            const it = world.items.find((x) => x.id === hit.id);
            if (it && Math.hypot(kaelRef.current.x - it.x, kaelRef.current.y - it.y) <= 0.14) onInspectItem?.(it);
          } else {
            const st = activeStations.find((s) => s.id === hit.id);
            if (st && findNearestStation(kaelRef.current.x, kaelRef.current.y, [st], 0.14)) onInteractStation?.(st);
          }
          return;
        }
      }
      return;
    }

    const nx = px / Math.max(1, rect.width);
    const ny = py / Math.max(1, rect.height);

    // 2. Clicked a Secret Blast Door?
    for (const door of world.doors) {
      if (Math.abs(nx - door.x) <= 0.06 && ny <= 0.45 && ny >= 0.16) {
        const destY = STAGE_BOUNDS.minY;
        kaelRef.current.targetX = door.x;
        kaelRef.current.targetY = destY;
        waypointRef.current = { x: door.x, y: destY, alpha: 1 };
        if (Math.hypot(kaelRef.current.x - door.x, kaelRef.current.y - door.y) <= 0.15) {
          onTriggerDoor?.(door);
        }
        return;
      }
    }

    // 3. Clicked a Chest?
    for (const chest of world.chests) {
      if (Math.hypot(nx - chest.x, (ny - chest.y) * 1.25) <= 0.065) {
        kaelRef.current.targetX = chest.x;
        kaelRef.current.targetY = Math.max(STAGE_BOUNDS.minY, Math.min(STAGE_BOUNDS.maxY, chest.y + 0.03));
        waypointRef.current = { x: chest.x, y: kaelRef.current.targetY, alpha: 1 };
        if (!chest.opened && Math.hypot(kaelRef.current.x - chest.x, kaelRef.current.y - chest.y) <= 0.12) {
          onOpenChest?.(chest);
        }
        return;
      }
    }

    // 3b. Clicked an Interactive Field Item?
    for (const item of world.items) {
      if (Math.hypot(nx - item.x, (ny - item.y) * 1.25) <= 0.06) {
        kaelRef.current.targetX = item.x;
        kaelRef.current.targetY = Math.max(STAGE_BOUNDS.minY, Math.min(STAGE_BOUNDS.maxY, item.y + 0.03));
        waypointRef.current = { x: item.x, y: kaelRef.current.targetY, alpha: 1 };
        if (Math.hypot(kaelRef.current.x - item.x, kaelRef.current.y - item.y) <= 0.12) {
          onInspectItem?.(item);
        }
        return;
      }
    }

    // 4. Clicked a Station?
    const clickedStation = findNearestStation(nx, ny, activeStations, 0.085);
    if (clickedStation) {
      kaelRef.current.targetX = Math.max(STAGE_BOUNDS.minX, Math.min(STAGE_BOUNDS.maxX, clickedStation.x));
      kaelRef.current.targetY = Math.max(STAGE_BOUNDS.minY, Math.min(STAGE_BOUNDS.maxY, clickedStation.y + 0.04));
      waypointRef.current = { x: kaelRef.current.targetX, y: kaelRef.current.targetY, alpha: 1 };
      if (findNearestStation(kaelRef.current.x, kaelRef.current.y, [clickedStation], 0.12)) {
        onInteractStation?.(clickedStation);
      }
      return;
    }

    // 5. Walk to clicked floor point
    const clampedY = Math.max(STAGE_BOUNDS.minY, Math.min(STAGE_BOUNDS.maxY, ny));
    const clampedX = Math.max(STAGE_BOUNDS.minX, Math.min(STAGE_BOUNDS.maxX, nx));
    kaelRef.current.targetX = clampedX;
    kaelRef.current.targetY = clampedY;
    waypointRef.current = { x: clampedX, y: clampedY, alpha: 1 };
  };

  const handlePointerDownCanvas = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

    if (cameraMode === 'first') {
      e.currentTarget.setPointerCapture(e.pointerId);
      dragLookRef.current = {
        active: true,
        lastX: e.clientX,
        startX: e.clientX,
        startY: e.clientY,
        moved: false,
      };
      return;
    }

    executeCanvasTapAt(px, py, rect);
  };

  const handlePointerMoveCanvas = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragLookRef.current.active || cameraMode !== 'first') return;
    const dx = e.clientX - dragLookRef.current.lastX;
    dragLookRef.current.lastX = e.clientX;
    if (Math.hypot(e.clientX - dragLookRef.current.startX, e.clientY - dragLookRef.current.startY) > 5) {
      dragLookRef.current.moved = true;
    }
    yawRef.current = normalizeAngleRad(yawRef.current + dx * 0.0068);
  };

  const handlePointerUpCanvas = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragLookRef.current.active) return;
    const wasMoved = dragLookRef.current.moved;
    dragLookRef.current.active = false;
    if (cameraMode === 'first' && !wasMoved) {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      executeCanvasTapAt(e.clientX - rect.left, e.clientY - rect.top, rect);
    }
  };

  // Virtual touch joystick handlers
  const joyOriginRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const handleJoyStart = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = e.currentTarget.getBoundingClientRect();
    joyOriginRef.current = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    joystickRef.current = { active: true, dx: 0, dy: 0 };
  };

  const handleJoyMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!joystickRef.current.active) return;
    e.stopPropagation();
    const maxR = 22;
    const rawX = e.clientX - joyOriginRef.current.x;
    const rawY = e.clientY - joyOriginRef.current.y;
    const dist = Math.hypot(rawX, rawY) || 1;
    const clamped = Math.min(maxR, dist);
    const nx = (rawX / dist) * (clamped / maxR);
    const ny = (rawY / dist) * (clamped / maxR);
    joystickRef.current = { active: true, dx: nx, dy: ny };
    setJoyKnob({ x: nx * maxR, y: ny * maxR });
  };

  const handleJoyEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    joystickRef.current = { active: false, dx: 0, dy: 0 };
    setJoyKnob({ x: 0, y: 0 });
  };

  const handleFullscreenToggle = async () => {
    soundEngine.play('click');
    const el = containerRef.current;
    if (!el) {
      onToggleCinema();
      return;
    }
    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch {
        // ignore exit error
      }
      if (isCinema) onToggleCinema();
      return;
    }
    if (typeof el.requestFullscreen === 'function') {
      try {
        await el.requestFullscreen();
        return;
      } catch {
        // Fallback smoothly to Cinema mode if blocked inside iframe
      }
    }
    onToggleCinema();
  };

  const isExpanded = isNativeFullscreen || isCinema;
  const fullscreenLabel =
    lang === 'es'
      ? isExpanded
        ? 'Salir Fullscreen'
        : 'Pantalla Completa'
      : lang === 'zh'
        ? isExpanded
          ? '退出全屏'
          : '全屏模式'
        : isExpanded
          ? 'Exit Fullscreen'
          : 'Fullscreen';

  const cameraLabel =
    cameraMode === 'first'
      ? lang === 'es'
        ? '3ª Persona'
        : lang === 'zh'
          ? '第三人称'
          : '3rd Person'
      : lang === 'es'
        ? '1ª Persona 360°'
        : lang === 'zh'
          ? '第一人称 360°'
          : '1st Person 360°';

  return (
    <div
      ref={containerRef}
      data-testid="chamber-visual"
      className={`relative w-full overflow-hidden bg-slate-950 select-none ${
        isNativeFullscreen
          ? 'h-screen w-screen rounded-none border-0'
          : isCinema
            ? 'h-[62vh] sm:h-[68vh] rounded-xl border border-slate-200/80 dark:border-slate-700/60'
            : 'h-72 sm:h-80 lg:h-[340px] rounded-xl border border-slate-200/80 dark:border-slate-700/60'
      }`}
    >
      <canvas
        ref={canvasRef}
        data-testid="lab-stage-canvas"
        onPointerDown={handlePointerDownCanvas}
        onPointerMove={handlePointerMoveCanvas}
        onPointerUp={handlePointerUpCanvas}
        onPointerCancel={handlePointerUpCanvas}
        aria-label={`Sector ${levelId} Interactive 60 FPS Laboratory Stage`}
        className={`w-full h-full block touch-none ${
          cameraMode === 'first' ? 'cursor-grab active:cursor-grabbing' : 'cursor-crosshair'
        }`}
      />

      {/* Top-Right Camera 360° + Browser Fullscreen Controls */}
      <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1.5">
        {onToggleCameraMode && (
          <button
            type="button"
            data-testid="camera-mode-btn"
            onClick={(e) => {
              e.stopPropagation();
              soundEngine.play('click');
              onToggleCameraMode();
            }}
            aria-label={cameraLabel}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors ${
              cameraMode === 'first'
                ? 'bg-cyan-600/90 hover:bg-cyan-500 text-white border-cyan-300/60'
                : 'bg-slate-900/85 hover:bg-slate-800 text-cyan-200 border-cyan-500/35'
            }`}
          >
            {cameraMode === 'first' ? <Eye className="w-3.5 h-3.5" /> : <Compass className="w-3.5 h-3.5" />}
            <span>{cameraLabel}</span>
          </button>
        )}

        <button
          type="button"
          data-testid="cinema-mode-btn"
          onClick={(e) => {
            e.stopPropagation();
            void handleFullscreenToggle();
          }}
          aria-label={fullscreenLabel}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900/85 hover:bg-slate-800 text-cyan-200 border border-cyan-500/35 text-[11px] font-semibold cursor-pointer transition-colors"
        >
          {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          <span>{fullscreenLabel}</span>
        </button>
      </div>

      {/* Discreet Virtual Touch Joystick (bottom-left) */}
      <div
        role="application"
        aria-label="Virtual movement joystick"
        onPointerDown={handleJoyStart}
        onPointerMove={handleJoyMove}
        onPointerUp={handleJoyEnd}
        onPointerCancel={handleJoyEnd}
        className="absolute bottom-2.5 left-2.5 z-10 w-14 h-14 rounded-full border border-cyan-400/40 bg-slate-900/55 flex items-center justify-center touch-none cursor-grab active:cursor-grabbing"
      >
        <div
          style={{ transform: `translate(${joyKnob.x}px, ${joyKnob.y}px)` }}
          className="w-6 h-6 rounded-full bg-cyan-400/75 border border-white/70 pointer-events-none"
        />
      </div>

      {/* Discreet Control Hint (bottom-right, desktop/tablet only) */}
      <div className="hidden sm:block absolute bottom-2.5 right-2.5 z-10 pointer-events-none text-[10px] font-mono text-slate-300/85 bg-slate-950/75 px-2 py-1 rounded-md border border-slate-700/40">
        {cameraMode === 'first'
          ? lang === 'es'
            ? 'Arrastra 360° / W·S / [V] Vista'
            : lang === 'zh'
              ? '拖拽 360° 环视 / W·S / [V] 切换'
              : 'Drag 360° / W·S / [V] View'
          : lang === 'es'
            ? 'WASD / Clic / [E] / [V] 360°'
            : lang === 'zh'
              ? 'WASD / 点击 / [E] / [V] 360°'
              : 'WASD / Click / [E] / [V] 360°'}
      </div>
    </div>
  );
};
