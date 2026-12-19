import type { LuxEmotion, StationDefinition } from '../types/game';

export const STAGE_BOUNDS = {
  minX: 0.06,
  maxX: 0.94,
  minY: 0.44,
  maxY: 0.88,
} as const;

export interface KaelState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  walkPhase: number;
  lean: number;
  targetX: number | null;
  targetY: number | null;
  stepAccum: number;
}

export interface LuxState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  hoverPhase: number;
  tilt: number;
  spinOffset: number;
  recoilX: number;
  recoilY: number;
}

export interface MovementInput {
  moveX: number;
  moveY: number;
}

export function createInitialKael(): KaelState {
  return {
    x: 0.22,
    y: 0.72,
    vx: 0,
    vy: 0,
    facing: 1,
    walkPhase: 0,
    lean: 0,
    targetX: null,
    targetY: null,
    stepAccum: 0,
  };
}

export function createInitialLux(): LuxState {
  return {
    x: 0.27,
    y: 0.54,
    vx: 0,
    vy: 0,
    hoverPhase: 0,
    tilt: 0,
    spinOffset: 0,
    recoilX: 0,
    recoilY: 0,
  };
}

export function clampStagePos(x: number, y: number): { x: number; y: number } {
  return {
    x: Math.max(STAGE_BOUNDS.minX, Math.min(STAGE_BOUNDS.maxX, x)),
    y: Math.max(STAGE_BOUNDS.minY, Math.min(STAGE_BOUNDS.maxY, y)),
  };
}

export function stepKaelPhysics(
  kael: KaelState,
  input: MovementInput,
  dt: number,
  speedMultiplier = 1,
): { stepped: boolean; speed: number } {
  const manualActive = Math.abs(input.moveX) > 0.05 || Math.abs(input.moveY) > 0.05;
  let dirX = 0;
  let dirY = 0;

  if (manualActive) {
    kael.targetX = null;
    kael.targetY = null;
    const len = Math.hypot(input.moveX, input.moveY) || 1;
    dirX = input.moveX / len;
    dirY = input.moveY / len;
  } else if (kael.targetX !== null && kael.targetY !== null) {
    const dx = kael.targetX - kael.x;
    const dy = kael.targetY - kael.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 0.015) {
      kael.targetX = null;
      kael.targetY = null;
    } else {
      dirX = dx / dist;
      dirY = dy / dist;
    }
  }

  const maxSpeedX = 0.28 * speedMultiplier;
  const maxSpeedY = 0.20 * speedMultiplier;
  const desiredVx = dirX * maxSpeedX;
  const desiredVy = dirY * maxSpeedY;
  const accel = 1 - Math.exp(-14 * dt);

  kael.vx += (desiredVx - kael.vx) * accel;
  kael.vy += (desiredVy - kael.vy) * accel;

  const next = clampStagePos(kael.x + kael.vx * dt, kael.y + kael.vy * dt);
  const actualDx = next.x - kael.x;
  const actualDy = next.y - kael.y;
  kael.x = next.x;
  kael.y = next.y;

  const distMoved = Math.hypot(actualDx, actualDy);
  const speed = distMoved / Math.max(dt, 0.0001);

  if (Math.abs(kael.vx) > 0.02) {
    kael.facing = kael.vx >= 0 ? 1 : -1;
  }

  kael.lean += ((kael.vx / maxSpeedX) * 0.16 - kael.lean) * (1 - Math.exp(-10 * dt));

  let stepped = false;
  if (distMoved > 0.0005) {
    kael.walkPhase += distMoved * 44;
    kael.stepAccum += distMoved;
    if (kael.stepAccum >= 0.075) {
      kael.stepAccum = 0;
      stepped = true;
    }
  } else {
    // Gently settle legs back to neutral standing pose
    kael.vx *= 0.8;
    kael.vy *= 0.8;
  }

  return { stepped, speed };
}

export function stepLuxPhysics(
  lux: LuxState,
  kael: KaelState,
  nearStation: StationDefinition | null,
  emotion: LuxEmotion,
  dt: number,
  gatherTarget: { x: number; y: number } | null = null,
): void {
  lux.hoverPhase += dt * (emotion === 'alert' || emotion === 'shocked' ? 6.2 : 3.1);

  const followOffsetX = kael.facing === 1 ? -0.065 : 0.065;
  const anchorX = gatherTarget
    ? gatherTarget.x
    : nearStation
      ? (kael.x + nearStation.x) * 0.5 + followOffsetX * 0.5
      : kael.x + followOffsetX;
  const anchorY = gatherTarget
    ? Math.max(0.28, gatherTarget.y - 0.09)
    : nearStation
      ? Math.max(0.28, Math.min(kael.y, nearStation.y) - 0.13)
      : Math.max(0.28, kael.y - 0.14);

  const spring = 1 - Math.exp(-(gatherTarget ? 3.8 : 5.5) * dt);
  lux.x += (anchorX - lux.x + lux.recoilX * dt) * spring;
  lux.y += (anchorY - lux.y + lux.recoilY * dt) * spring;

  lux.recoilX *= Math.exp(-6 * dt);
  lux.recoilY *= Math.exp(-6 * dt);

  const targetTilt = emotion === 'sarcastic' ? -0.18 : emotion === 'alert' ? 0.1 : (anchorX - lux.x) * 1.4;
  lux.tilt += (targetTilt - lux.tilt) * (1 - Math.exp(-8 * dt));

  if (emotion === 'happy') {
    lux.spinOffset = Math.sin(lux.hoverPhase * 1.5) * 0.012;
  } else {
    lux.spinOffset *= Math.exp(-8 * dt);
  }
}

export function findNearestStation(
  kaelX: number,
  kaelY: number,
  stations: StationDefinition[],
  maxDist = 0.115,
): StationDefinition | null {
  let closest: StationDefinition | null = null;
  let bestDist = maxDist;
  for (const st of stations) {
    const d = Math.hypot(kaelX - st.x, (kaelY - st.y) * 1.25);
    if (d <= bestDist) {
      bestDist = d;
      closest = st;
    }
  }
  return closest;
}
