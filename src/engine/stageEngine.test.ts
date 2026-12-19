import test from 'node:test';
import assert from 'node:assert/strict';
import {
  STAGE_BOUNDS,
  clampStagePos,
  createInitialKael,
  createInitialLux,
  findNearestStation,
  stepKaelPhysics,
  stepLuxPhysics,
} from './stageEngine';
import type { StationDefinition } from '../types/game';

const SAMPLE_STATIONS: StationDefinition[] = [
  { id: 'storage', kind: 'storage', x: 0.14, y: 0.72, label: { es: 'Depósito', en: 'Vault', zh: '库' } },
  { id: 'reactor', kind: 'reactor', x: 0.56, y: 0.56, label: { es: 'Reactor', en: 'Reactor', zh: '核心' } },
];

test('clampStagePos keeps Kael within walkable floor bounds', () => {
  assert.deepEqual(clampStagePos(-0.2, 0.1), {
    x: STAGE_BOUNDS.minX,
    y: STAGE_BOUNDS.minY,
  });
  assert.deepEqual(clampStagePos(1.5, 1.2), {
    x: STAGE_BOUNDS.maxX,
    y: STAGE_BOUNDS.maxY,
  });
});

test('stepKaelPhysics moves Kael rightward and advances walkPhase & step triggers', () => {
  const kael = createInitialKael();
  const startX = kael.x;
  let steppedCount = 0;

  for (let i = 0; i < 30; i++) {
    const res = stepKaelPhysics(kael, { moveX: 1, moveY: 0 }, 0.03);
    if (res.stepped) steppedCount++;
  }

  assert.ok(kael.x > startX + 0.1);
  assert.equal(kael.facing, 1);
  assert.ok(kael.walkPhase > 0);
  assert.ok(steppedCount >= 1);
});

test('stepKaelPhysics walks automatically toward click-to-move target and clears target on arrival', () => {
  const kael = createInitialKael();
  kael.targetX = 0.45;
  kael.targetY = 0.62;

  for (let i = 0; i < 120; i++) {
    stepKaelPhysics(kael, { moveX: 0, moveY: 0 }, 0.03);
  }

  assert.ok(Math.hypot(kael.x - 0.45, kael.y - 0.62) < 0.03);
  assert.equal(kael.targetX, null);
  assert.equal(kael.targetY, null);
});

test('findNearestStation detects proximity when Kael approaches reactor', () => {
  const kael = createInitialKael();
  assert.equal(findNearestStation(kael.x, kael.y, SAMPLE_STATIONS), SAMPLE_STATIONS[0]);
  kael.x = 0.55;
  kael.y = 0.58;
  assert.equal(findNearestStation(kael.x, kael.y, SAMPLE_STATIONS)?.id, 'reactor');
});

test('stepLuxPhysics follows Kael and adjusts tilt by emotion', () => {
  const kael = createInitialKael();
  kael.x = 0.72;
  kael.y = 0.6;
  const lux = createInitialLux();

  for (let i = 0; i < 60; i++) {
    stepLuxPhysics(lux, kael, null, 'sarcastic', 0.03);
  }

  assert.ok(lux.x > 0.5);
  assert.ok(lux.tilt < -0.1);
  assert.ok(lux.hoverPhase > 0);
});
