import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeFirstPersonMoveVector,
  detectHintTargetKind,
  isOutdoorEnvironment,
  normalizeAngleRad,
  projectWorldToFirstPerson,
  resolveSectorEnvironment,
  wrapHintLines,
} from './firstPerson360';

test('normalizeAngleRad wraps angles smoothly into (-PI, PI]', () => {
  assert.ok(Math.abs(normalizeAngleRad(Math.PI * 3) - Math.PI) < 1e-6);
  assert.ok(Math.abs(normalizeAngleRad(-Math.PI * 2)) < 1e-6);
});

test('projectWorldToFirstPerson centers target directly ahead and hides behind', () => {
  const ahead = projectWorldToFirstPerson(0.8, 0.7, 0.3, 0.7, 0, 1000, 500);
  assert.equal(ahead.inView, true);
  assert.ok(Math.abs(ahead.screenX - 500) < 1);

  const behind = projectWorldToFirstPerson(0.1, 0.7, 0.3, 0.7, 0, 1000, 500);
  assert.equal(behind.inView, false);
});

test('computeFirstPersonMoveVector aligns forward with camera yaw', () => {
  const east = computeFirstPersonMoveVector(0, 1, 0);
  assert.ok(east.moveX > 0.99 && Math.abs(east.moveY) < 1e-6);

  const north = computeFirstPersonMoveVector(-Math.PI / 2, 1, 0);
  assert.ok(north.moveY < -0.99 && Math.abs(north.moveX) < 1e-6);
});

test('resolveSectorEnvironment distinguishes underground, orbital, space, and 5 outdoor ecosystems', () => {
  assert.equal(resolveSectorEnvironment(1), 'underground');
  assert.equal(resolveSectorEnvironment(10), 'orbital_ascension');
  assert.equal(resolveSectorEnvironment(11), 'space_earth_moon');
  assert.equal(resolveSectorEnvironment(15), 'space_earth_moon');
  assert.equal(resolveSectorEnvironment(16), 'eco_rainforest');
  assert.equal(resolveSectorEnvironment(17), 'eco_arctic');
  assert.equal(resolveSectorEnvironment(18), 'eco_desert');
  assert.equal(resolveSectorEnvironment(19), 'eco_volcanic');
  assert.equal(resolveSectorEnvironment(20), 'eco_coral_reef');
  assert.equal(resolveSectorEnvironment(21), 'env_deep_trench');
  assert.equal(resolveSectorEnvironment(22), 'env_mars_canyon');
  assert.equal(resolveSectorEnvironment(23), 'env_europa_ice');
  assert.equal(resolveSectorEnvironment(24), 'env_titan_lakes');
  assert.equal(resolveSectorEnvironment(25), 'env_dyson_corona');
  assert.equal(resolveSectorEnvironment(101), 'space_earth_moon');

  assert.equal(isOutdoorEnvironment('underground'), false);
  assert.equal(isOutdoorEnvironment('eco_rainforest'), true);
  assert.equal(isOutdoorEnvironment('eco_coral_reef'), true);
  assert.equal(isOutdoorEnvironment('env_deep_trench'), true);
  assert.equal(isOutdoorEnvironment('env_mars_canyon'), true);
  assert.equal(isOutdoorEnvironment('env_europa_ice'), true);
  assert.equal(isOutdoorEnvironment('env_titan_lakes'), true);
  assert.equal(isOutdoorEnvironment('env_dyson_corona'), true);
});

test('detectHintTargetKind & wrapHintLines resolve focus targets and wrap cleanly', () => {
  assert.equal(detectHintTargetKind('Usa primero la Bomba de Vacío Inferior', 0), 'valve');
  assert.equal(detectHintTargetKind('Combina Láser Térmico Controlado', 1), 'synthesis');
  const lines = wrapHintLines('Ajusta el regulador a 18V para proteger los capacitores del puente.', 28);
  assert.ok(lines.length >= 2);
  assert.ok(lines.every((l) => l.length <= 28));
});
