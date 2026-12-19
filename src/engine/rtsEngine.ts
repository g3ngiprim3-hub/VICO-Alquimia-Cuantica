import type {
  AvatarPowerDef,
  AvatarPowerId,
  RtsResources,
  SideMissionDef,
  StageBeaconDef,
  StageChestDef,
  StageDoorDef,
  StageInteractiveItemDef,
  StageKeyDef,
  StageResourceNodeDef,
  TechAge,
} from '../types/game';

export const FOG_COLS = 20;
export const FOG_ROWS = 12;

/** 0 = unexplored black shroud, 1 = explored dim memory, 2 = active line of sight */
export type FogGrid = number[][];

export interface SectorWorldState {
  levelId: number;
  keys: StageKeyDef[];
  chests: StageChestDef[];
  doors: StageDoorDef[];
  nodes: StageResourceNodeDef[];
  beacons: StageBeaconDef[];
  items: StageInteractiveItemDef[];
  missions: SideMissionDef[];
  fog: FogGrid;
  collectedKeyIds: string[];
}

export const AVATAR_POWERS: Record<AvatarPowerId, AvatarPowerDef> = {
  cryo_aegis: {
    id: 'cryo_aegis',
    name: {
      es: 'Escudo Aegis Criogénico',
      en: 'Cryo Aegis Shield',
      zh: '低温神盾护甲',
    },
    description: {
      es: 'Genera un campo hexagonal protector que reduce en 45% el daño por trampas.',
      en: 'Projects a hexagonal energy barrier cutting trap integrity damage by 45%.',
      zh: '生成六边形能量护盾，将实验失误造成的完整度损伤降低 45%。',
    },
    color: '#38bdf8',
  },
  chrono_boots: {
    id: 'chrono_boots',
    name: {
      es: 'Propulsores Crono',
      en: 'Chrono Thruster Boots',
      zh: '时空脉冲推进靴',
    },
    description: {
      es: 'Aumenta la velocidad de Kael en +45% con alas de plasma reactivas.',
      en: 'Boosts Kael movement speed by +45% with reactive plasma wings.',
      zh: '为凯尔提供 +45% 移动速度与等离子推进尾翼特效。',
    },
    color: '#a855f7',
  },
  magnet_pulse: {
    id: 'magnet_pulse',
    name: {
      es: 'Sonar Cuántico',
      en: 'Quantum Sonar Pulse',
      zh: '量子声呐脉冲',
    },
    description: {
      es: 'Duplica el radio de visión en la Niebla de Guerra y detecta llaves ocultas.',
      en: 'Expands Fog of War vision radius and pings hidden keys and vaults.',
      zh: '大幅扩展战争迷雾视野并实时扫描隐藏钥匙与宝箱方位。',
    },
    color: '#22d3ee',
  },
  quantum_overdrive: {
    id: 'quantum_overdrive',
    name: {
      es: 'Sobrecarga Dorada',
      en: 'Golden Overdrive',
      zh: '黄金量子过载',
    },
    description: {
      es: 'Duplica la recolección de Cristales, Aleación y Núcleos de Datos.',
      en: 'Doubles harvesting yield from Energy, Alloy, and Data nodes.',
      zh: '双倍提升能量晶体、钛合金与数据核心的采集效率。',
    },
    color: '#facc15',
  },
};

export const INITIAL_RTS_RESOURCES: RtsResources = {
  energy: 25,
  alloy: 20,
  data: 10,
};

export const BEACON_COST: RtsResources = {
  energy: 25,
  alloy: 20,
  data: 10,
};

export const REPAIR_COST: RtsResources = {
  energy: 30,
  alloy: 25,
  data: 10,
};

export const AGE_ADVANCE_COSTS: Record<TechAge, RtsResources | null> = {
  1: { energy: 45, alloy: 30, data: 20 },
  2: { energy: 85, alloy: 60, data: 45 },
  3: null,
};

export function createFogGrid(initialValue = 0): FogGrid {
  return Array.from({ length: FOG_ROWS }, () =>
    Array.from({ length: FOG_COLS }, () => initialValue),
  );
}

export function demoteActiveFog(fog: FogGrid): void {
  for (let r = 0; r < FOG_ROWS; r++) {
    const row = fog[r];
    for (let c = 0; c < FOG_COLS; c++) {
      if (row[c] === 2) row[c] = 1;
    }
  }
}

export function revealFogAround(
  fog: FogGrid,
  normX: number,
  normY: number,
  radiusTiles: number,
): void {
  const cx = normX * FOG_COLS;
  const cy = normY * FOG_ROWS;
  const rSq = radiusTiles * radiusTiles;

  for (let r = 0; r < FOG_ROWS; r++) {
    const dy = r + 0.5 - cy;
    for (let c = 0; c < FOG_COLS; c++) {
      const dx = c + 0.5 - cx;
      if (dx * dx + dy * dy <= rSq) {
        fog[r][c] = 2;
      }
    }
  }
}

export function getFogStateAt(fog: FogGrid, normX: number, normY: number): number {
  const c = Math.max(0, Math.min(FOG_COLS - 1, Math.floor(normX * FOG_COLS)));
  const r = Math.max(0, Math.min(FOG_ROWS - 1, Math.floor(normY * FOG_ROWS)));
  return fog[r]?.[c] ?? 0;
}

export function hasEnoughResources(have: RtsResources, cost: RtsResources): boolean {
  return (
    have.energy >= cost.energy &&
    have.alloy >= cost.alloy &&
    have.data >= cost.data
  );
}

export function spendResources(have: RtsResources, cost: RtsResources): RtsResources {
  return {
    energy: Math.max(0, have.energy - cost.energy),
    alloy: Math.max(0, have.alloy - cost.alloy),
    data: Math.max(0, have.data - cost.data),
  };
}

export function addResources(have: RtsResources, gain: RtsResources): RtsResources {
  return {
    energy: have.energy + gain.energy,
    alloy: have.alloy + gain.alloy,
    data: have.data + gain.data,
  };
}

export function canAdvanceAge(resources: RtsResources, currentAge: TechAge): boolean {
  const cost = AGE_ADVANCE_COSTS[currentAge];
  if (!cost) return false;
  return hasEnoughResources(resources, cost);
}

export function getAgeSpeedMultiplier(age: TechAge, activePower: AvatarPowerId | null): number {
  const ageBonus = age === 3 ? 0.3 : age === 2 ? 0.15 : 0;
  const powerBonus = activePower === 'chrono_boots' ? 0.45 : 0;
  return 1 + ageBonus + powerBonus;
}

export function getHarvestMultiplier(age: TechAge, activePower: AvatarPowerId | null): number {
  const ageBonus = age === 3 ? 0.6 : age === 2 ? 0.3 : 0;
  const powerBonus = activePower === 'quantum_overdrive' ? 1.0 : 0;
  return 1 + ageBonus + powerBonus;
}

export function getVisionRadiusTiles(age: TechAge, activePower: AvatarPowerId | null): number {
  const base = 3.6 + (age - 1) * 0.7;
  return base + (activePower === 'magnet_pulse' ? 2.4 : 0);
}

export function mapLevelToSecretDoorTarget(levelId: number): number {
  if (levelId === 1 || levelId === 4 || levelId === 7) return 101;
  if (levelId === 2 || levelId === 5 || levelId === 8) return 102;
  return 103;
}

const POWER_ROTATION: AvatarPowerId[] = [
  'cryo_aegis',
  'chrono_boots',
  'magnet_pulse',
  'quantum_overdrive',
];

export function createSectorWorld(
  levelId: number,
  unlockedPowers: AvatarPowerId[] = [],
): SectorWorldState {
  const isSecret = levelId >= 100;
  const doorKeyId = `key_door_${levelId}`;
  const chestKeyId = `key_chest_${levelId}`;

  const firstPower = POWER_ROTATION[(levelId - 1) % POWER_ROTATION.length];
  const secondPower = POWER_ROTATION[(levelId + 1) % POWER_ROTATION.length];

  const missingPowerA =
    unlockedPowers.includes(firstPower)
      ? POWER_ROTATION.find((p) => !unlockedPowers.includes(p)) ?? firstPower
      : firstPower;
  const missingPowerB =
    POWER_ROTATION.find((p) => p !== missingPowerA && !unlockedPowers.includes(p)) ??
    secondPower;

  const keys: StageKeyDef[] = isSecret
    ? [
        {
          id: chestKeyId,
          x: 0.82,
          y: 0.51,
          collected: false,
          color: '#facc15',
          label: { es: 'Llave Maestra Cuántica', en: 'Quantum Master Key', zh: '量子主密钥' },
        },
      ]
    : [
        {
          id: doorKeyId,
          x: 0.87,
          y: 0.51,
          collected: false,
          color: '#22d3ee',
          label: { es: 'Llave Cámara Secreta', en: 'Secret Vault Key', zh: '密室门禁钥匙' },
        },
        {
          id: chestKeyId,
          x: 0.14,
          y: 0.83,
          collected: false,
          color: '#facc15',
          label: { es: 'Llave Cofre Blindado', en: 'Armored Chest Key', zh: '装甲宝箱钥匙' },
        },
      ];

  const chests: StageChestDef[] = [
    {
      id: `chest_supply_${levelId}`,
      x: 0.25,
      y: 0.51,
      opened: false,
      openAnim: 0,
      rewardPower: missingPowerA,
      rewardResources: { energy: 30, alloy: 25, data: 15 },
      label: { es: 'Cofre Táctico Aegis', en: 'Tactical Relic Chest', zh: '战术秘宝匣' },
    },
    {
      id: `chest_vault_${levelId}`,
      x: 0.68,
      y: 0.83,
      opened: false,
      openAnim: 0,
      requiresKeyId: chestKeyId,
      rewardPower: missingPowerB,
      rewardResources: { energy: 45, alloy: 35, data: 25 },
      label: { es: 'Cofre Sellado Cuántico', en: 'Locked Quantum Chest', zh: '加密量子宝箱' },
    },
  ];

  const targetSecretId = mapLevelToSecretDoorTarget(levelId);
  const doors: StageDoorDef[] = isSecret
    ? []
    : [
        {
          id: `door_secret_${levelId}`,
          x: 0.78,
          y: 0.42,
          requiresKeyId: doorKeyId,
          unlocked: false,
          openAnim: 0,
          targetSecretLevelId: targetSecretId,
          label: {
            es: `Compuerta Secreta SEC-S${targetSecretId - 100}`,
            en: `Secret Vault SEC-S${targetSecretId - 100}`,
            zh: `隐藏密室 SEC-S${targetSecretId - 100}`,
          },
        },
      ];

  const nodes: StageResourceNodeDef[] = [
    {
      id: `node_energy_${levelId}`,
      kind: 'energy',
      x: 0.09,
      y: 0.54,
      remaining: 90,
      maxAmount: 90,
      harvestCooldown: 0,
    },
    {
      id: `node_alloy_${levelId}`,
      kind: 'alloy',
      x: 0.46,
      y: 0.83,
      remaining: 90,
      maxAmount: 90,
      harvestCooldown: 0,
    },
    {
      id: `node_data_${levelId}`,
      kind: 'data',
      x: 0.92,
      y: 0.60,
      remaining: 60,
      maxAmount: 60,
      harvestCooldown: 0,
    },
    {
      id: `node_energy2_${levelId}`,
      kind: 'energy',
      x: 0.63,
      y: 0.49,
      remaining: 75,
      maxAmount: 75,
      harvestCooldown: 0,
    },
  ];

  const items: StageInteractiveItemDef[] = [
    {
      id: `item_terminal_${levelId}`,
      kind: 'terminal',
      x: 0.44,
      y: 0.50,
      inspected: false,
      label: { es: 'Terminal Bitácora', en: 'Field Log Terminal', zh: '科研日志终端' },
      speaker: { es: 'IA VICO-Log', en: 'VICO-Log AI', zh: 'VICO 日志系统' },
      dialogue: {
        es: `Registro del Sector ${levelId}: los sensores detectaron anomalías en la mezcla molecular. ¿Cómo calibramos la reserva auxiliar?`,
        en: `Sector ${levelId} Telemetry Log: minor drift found in molecular buffers. How should we calibrate auxiliary reserves?`,
        zh: `扇区 ${levelId} 遥测记录：传感器检测到辅助分子储备存在微弱漂移，请选择校准策略：`,
      },
      choices: [
        {
          id: 'extract_energy',
          label: { es: 'Purgar condensador (+20 Energía)', en: 'Purge Capacitor (+20 Energy)', zh: '净化电容 (+20 能量)' },
          reply: {
            es: 'Calibración completada: +20 Energía y +10 Datos en tu reserva.',
            en: 'Calibration verified: +20 Energy and +10 Data added.',
            zh: '校准完成：能量 +20，科研数据 +10 已入库。',
          },
          resourceBonus: { energy: 20, alloy: 0, data: 10 },
        },
        {
          id: 'reinforce_hull',
          label: { es: 'Reforzar blindaje (+8% Integridad)', en: 'Reinforce Hull (+8% Integrity)', zh: '加固护盾 (+8% 完整度)' },
          reply: {
            es: 'Nanopartículas selladoras activadas: +8% de Integridad estructural.',
            en: 'Nano-sealant deployed: +8% Core Integrity restored.',
            zh: '纳米密封涂层已激活：核心完整度 +8%。',
          },
          integrityBonus: 8,
        },
      ],
      rewardResources: { energy: 15, alloy: 10, data: 15 },
    },
    {
      id: `item_sample_${levelId}`,
      kind: 'sample',
      x: 0.30,
      y: 0.81,
      inspected: false,
      label: { es: 'Cápsula Muestra', en: 'Sample Capsule', zh: '样本分析胶囊' },
      speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
      dialogue: {
        es: '¡Cápsula de isótopos estables intacta! Contiene aleación de titanio puro y datos espectroscópicos listos para el sintetizador.',
        en: 'Intact isotope sample capsule recovered! Extracted pure alloy plates and clean spectral data.',
        zh: '回收完好同位素样本胶囊！已提取高纯度合金与光谱分析数据。',
      },
      rewardResources: { energy: 10, alloy: 25, data: 15 },
    },
    {
      id: `item_relay_${levelId}`,
      kind: 'relay',
      x: 0.80,
      y: 0.81,
      inspected: false,
      label: { es: 'Relé Científico', en: 'Science Relay', zh: '全息中继信标' },
      speaker: { es: 'Dr. Aris Vance', en: 'Dr. Aris Vance', zh: '范斯博士' },
      dialogue: {
        es: 'Transmisión recuperada: ¡buen trabajo explorando el perímetro! Usa estas reservas adicionales o compártelas en Co-Op.',
        en: 'Transmission restored: great perimeter sweep! Use these reserve cells or coordinate with a Co-Op partner.',
        zh: '通信中继已恢复！已向你的小队空投额外应急资源与遥测信号。',
      },
      rewardResources: { energy: 20, alloy: 15, data: 20 },
    },
  ];

  const missions: SideMissionDef[] = [
    {
      id: `mission_inspect_${levelId}`,
      kind: 'inspect_items',
      title: {
        es: 'Inspeccionar Terminales y Muestras',
        en: 'Inspect Field Terminals & Samples',
        zh: '调查现场终端与样本胶囊',
      },
      targetCount: 2,
      currentCount: 0,
      completed: false,
      rewardResources: { energy: 25, alloy: 20, data: 20 },
    },
    {
      id: `mission_chest_${levelId}`,
      kind: 'open_chests',
      title: {
        es: 'Abrir Cofre Táctico / Poder Oculto',
        en: 'Open Tactical Relic Chest',
        zh: '开启战术秘宝匣觉醒技能',
      },
      targetCount: 1,
      currentCount: 0,
      completed: false,
      rewardResources: { energy: 20, alloy: 25, data: 15 },
    },
    {
      id: `mission_key_${levelId}`,
      kind: 'collect_keys',
      title: {
        es: 'Localizar Llave Maestra en la Niebla',
        en: 'Find Master Key in Fog',
        zh: '探索迷雾寻找加密钥匙',
      },
      targetCount: 1,
      currentCount: 0,
      completed: false,
      rewardResources: { energy: 15, alloy: 15, data: 25 },
    },
  ];

  const fog = createFogGrid(0);
  revealFogAround(fog, 0.22, 0.72, 4.2);

  return {
    levelId,
    keys,
    chests,
    doors,
    nodes,
    beacons: [],
    items,
    missions,
    fog,
    collectedKeyIds: [],
  };
}

export function harvestNodeStep(
  node: StageResourceNodeDef,
  yieldAmount: number,
): { harvested: number; resourcePatch: RtsResources } {
  if (node.remaining <= 0) {
    return { harvested: 0, resourcePatch: { energy: 0, alloy: 0, data: 0 } };
  }
  const taken = Math.min(node.remaining, Math.max(1, Math.round(yieldAmount)));
  node.remaining -= taken;
  return {
    harvested: taken,
    resourcePatch: {
      energy: node.kind === 'energy' ? taken : 0,
      alloy: node.kind === 'alloy' ? taken : 0,
      data: node.kind === 'data' ? taken : 0,
    },
  };
}

export function tryCollectNearbyKey(
  world: SectorWorldState,
  x: number,
  y: number,
  maxDist = 0.065,
): StageKeyDef | null {
  for (const k of world.keys) {
    if (k.collected) continue;
    const d = Math.hypot(x - k.x, (y - k.y) * 1.25);
    if (d <= maxDist) {
      k.collected = true;
      if (!world.collectedKeyIds.includes(k.id)) {
        world.collectedKeyIds.push(k.id);
      }
      return k;
    }
  }
  return null;
}

export function tryOpenChest(
  world: SectorWorldState,
  chestId: string,
):
  | { status: 'opened'; chest: StageChestDef }
  | { status: 'locked'; chest: StageChestDef; requiredKeyId: string }
  | { status: 'already_opened'; chest: StageChestDef }
  | { status: 'not_found' } {
  const chest = world.chests.find((c) => c.id === chestId);
  if (!chest) return { status: 'not_found' };
  if (chest.opened) return { status: 'already_opened', chest };
  if (chest.requiresKeyId && !world.collectedKeyIds.includes(chest.requiresKeyId)) {
    return { status: 'locked', chest, requiredKeyId: chest.requiresKeyId };
  }
  chest.opened = true;
  return { status: 'opened', chest };
}

export function tryOpenSecretDoor(
  world: SectorWorldState,
  doorId: string,
):
  | { status: 'unlocked'; door: StageDoorDef }
  | { status: 'locked'; door: StageDoorDef; requiredKeyId: string }
  | { status: 'not_found' } {
  const door = world.doors.find((d) => d.id === doorId);
  if (!door) return { status: 'not_found' };
  if (!door.unlocked) {
    if (!world.collectedKeyIds.includes(door.requiresKeyId)) {
      return { status: 'locked', door, requiredKeyId: door.requiresKeyId };
    }
    door.unlocked = true;
  }
  return { status: 'unlocked', door };
}

export function tryInspectFieldItem(
  world: SectorWorldState,
  itemId: string,
):
  | { status: 'first_inspect'; item: StageInteractiveItemDef }
  | { status: 'already_inspected'; item: StageInteractiveItemDef }
  | { status: 'not_found' } {
  const item = world.items.find((i) => i.id === itemId);
  if (!item) return { status: 'not_found' };
  if (item.inspected) return { status: 'already_inspected', item };
  item.inspected = true;
  return { status: 'first_inspect', item };
}

export function syncSideMissions(world: SectorWorldState): {
  newlyCompleted: SideMissionDef[];
  bonusResources: RtsResources;
} {
  const inspectedCount = world.items.filter((i) => i.inspected).length;
  const openedChestsCount = world.chests.filter((c) => c.opened).length;
  const collectedKeysCount = world.collectedKeyIds.length;
  const beaconsCount = world.beacons.length;

  const newlyCompleted: SideMissionDef[] = [];
  let bonusResources: RtsResources = { energy: 0, alloy: 0, data: 0 };

  for (const m of world.missions) {
    if (m.kind === 'inspect_items') m.currentCount = Math.min(m.targetCount, inspectedCount);
    else if (m.kind === 'open_chests') m.currentCount = Math.min(m.targetCount, openedChestsCount);
    else if (m.kind === 'collect_keys') m.currentCount = Math.min(m.targetCount, collectedKeysCount);
    else if (m.kind === 'deploy_beacon') m.currentCount = Math.min(m.targetCount, beaconsCount);

    if (!m.completed && m.currentCount >= m.targetCount) {
      m.completed = true;
      newlyCompleted.push(m);
      bonusResources = addResources(bonusResources, m.rewardResources);
    }
  }

  return { newlyCompleted, bonusResources };
}

