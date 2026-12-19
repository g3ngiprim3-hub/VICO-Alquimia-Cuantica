import type { SectorEnvironment, StationDefinition, StationKind } from '../types/game';

export const FP_FOV_RAD = (84 * Math.PI) / 180; // ~84° horizontal FOV

export function normalizeAngleRad(angle: number): number {
  let a = angle % (Math.PI * 2);
  if (a > Math.PI) a -= Math.PI * 2;
  if (a <= -Math.PI) a += Math.PI * 2;
  return a;
}

export interface Projected360Point {
  screenX: number;
  screenY: number;
  scale: number;
  dist: number;
  relAngle: number;
  inView: boolean;
}

/**
 * Projects a normalized stage floor coordinate (worldX, worldY) into a 360°
 * cylindrical first-person viewport given Kael's position and look yaw.
 */
export function projectWorldToFirstPerson(
  worldX: number,
  worldY: number,
  camX: number,
  camY: number,
  camYaw: number,
  viewWidth: number,
  viewHeight: number,
  heightOffset = 0,
): Projected360Point {
  const dx = worldX - camX;
  const dy = (worldY - camY) * 1.35; // scale vertical stage depth to match horizontal aspect
  const dist = Math.max(0.055, Math.hypot(dx, dy));
  const targetAngle = Math.atan2(dy, dx);
  const relAngle = normalizeAngleRad(targetAngle - camYaw);
  const halfFov = FP_FOV_RAD * 0.5;
  const inView = Math.abs(relAngle) <= halfFov * 1.22;

  const horizonY = viewHeight * 0.48;
  const screenX = viewWidth * 0.5 + (relAngle / halfFov) * (viewWidth * 0.5);
  const scale = Math.min(2.6, Math.max(0.28, 0.34 / dist));
  const floorDrop = Math.min(viewHeight * 0.46, 34 / dist);
  const screenY = horizonY + floorDrop - heightOffset * scale;

  return { screenX, screenY, scale, dist, relAngle, inView };
}

/**
 * Computes first-person WASD world velocity relative to current 360° camera yaw.
 * forwardInput: +1 = W/Up, -1 = S/Down
 * strafeInput: +1 = Right, -1 = Left
 */
export function computeFirstPersonMoveVector(
  camYaw: number,
  forwardInput: number,
  strafeInput: number,
): { moveX: number; moveY: number } {
  const fx = Math.cos(camYaw);
  const fy = Math.sin(camYaw);
  const rx = -Math.sin(camYaw);
  const ry = Math.cos(camYaw);
  const moveX = fx * forwardInput + rx * strafeInput;
  const moveY = fy * forwardInput + ry * strafeInput;
  return { moveX, moveY };
}

export function isOutdoorEnvironment(env?: SectorEnvironment): boolean {
  return (
    env === 'eco_rainforest' ||
    env === 'eco_arctic' ||
    env === 'eco_desert' ||
    env === 'eco_volcanic' ||
    env === 'eco_coral_reef' ||
    env === 'env_deep_trench' ||
    env === 'env_mars_canyon' ||
    env === 'env_europa_ice' ||
    env === 'env_titan_lakes' ||
    env === 'env_dyson_corona'
  );
}

/**
 * Resolves the appropriate sector scenery environment for circular porthole windows and panoramas.
 */
export function resolveSectorEnvironment(
  levelId: number,
  explicit?: SectorEnvironment,
): SectorEnvironment {
  if (explicit) return explicit;
  if (levelId === 16) return 'eco_rainforest';
  if (levelId === 17) return 'eco_arctic';
  if (levelId === 18) return 'eco_desert';
  if (levelId === 19) return 'eco_volcanic';
  if (levelId === 20) return 'eco_coral_reef';
  if (levelId === 21) return 'env_deep_trench';
  if (levelId === 22) return 'env_mars_canyon';
  if (levelId === 23) return 'env_europa_ice';
  if (levelId === 24) return 'env_titan_lakes';
  if (levelId === 25) return 'env_dyson_corona';
  if (levelId >= 11 || levelId >= 100) return 'space_earth_moon';
  if (levelId === 10) return 'orbital_ascension';
  return 'underground';
}

/**
 * Picks which laboratory station a hint text refers to so the in-game hint bubble
 * and focus arrow point directly at the right machine.
 */
export function detectHintTargetKind(hintText: string, hintIndex: number): StationKind {
  const low = hintText.toLowerCase();
  if (low.includes('válvula') || low.includes('valve') || low.includes('bomba') || low.includes('vacuum') || low.includes('vacío') || low.includes('helio') || low.includes('helium') || low.includes('真空') || low.includes('液氦')) {
    return 'valve';
  }
  if (low.includes('sensor') || low.includes('ph') || low.includes('osmolar') || low.includes('geiger') || low.includes('传感器') || low.includes('监测')) {
    return 'sensors';
  }
  if (low.includes('síntesis') || low.includes('synthesis') || low.includes('láser') || low.includes('laser') || low.includes('combina') || low.includes('combine') || low.includes('催化') || low.includes('组合')) {
    return 'synthesis';
  }
  if (low.includes('depósito') || low.includes('vault') || low.includes('sodio') || low.includes('sodium') || low.includes('钨') || low.includes('石墨')) {
    return 'storage';
  }
  const cycle: StationKind[] = ['synthesis', 'valve', 'reactor', 'sensors'];
  return cycle[hintIndex % cycle.length];
}

export function findHintTargetStation(
  stations: StationDefinition[],
  kind: StationKind,
): StationDefinition | undefined {
  return stations.find((s) => s.kind === kind) ?? stations.find((s) => s.kind === 'reactor') ?? stations[0];
}

/**
 * Simple deterministic line wrapper for floating in-canvas hint callout bubbles.
 */
export function wrapHintLines(text: string, maxCharsPerLine = 34): string[] {
  if (!text) return [];
  const words = text.trim().split(/\s+/);
  // Handle CJK strings without spaces
  if (words.length === 1 && text.length > maxCharsPerLine) {
    const chunks: string[] = [];
    for (let i = 0; i < text.length; i += maxCharsPerLine) {
      chunks.push(text.slice(i, i + maxCharsPerLine));
    }
    return chunks;
  }
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxCharsPerLine) {
      current += ` ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}
