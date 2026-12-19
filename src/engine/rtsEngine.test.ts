import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BEACON_COST,
  FOG_COLS,
  FOG_ROWS,
  INITIAL_RTS_RESOURCES,
  addResources,
  canAdvanceAge,
  createSectorWorld,
  demoteActiveFog,
  getAgeSpeedMultiplier,
  getFogStateAt,
  getHarvestMultiplier,
  harvestNodeStep,
  revealFogAround,
  spendResources,
  syncSideMissions,
  tryCollectNearbyKey,
  tryInspectFieldItem,
  tryOpenChest,
  tryOpenSecretDoor,
} from './rtsEngine';

test('Fog of War initializes with 20x12 dimensions and clears around Kael spawn', () => {
  const world = createSectorWorld(1, []);
  assert.equal(world.fog.length, FOG_ROWS);
  assert.equal(world.fog[0].length, FOG_COLS);
  assert.equal(getFogStateAt(world.fog, 0.22, 0.72), 2);
  assert.equal(getFogStateAt(world.fog, 0.95, 0.1), 0);

  demoteActiveFog(world.fog);
  assert.equal(getFogStateAt(world.fog, 0.22, 0.72), 1);

  revealFogAround(world.fog, 0.87, 0.51, 3.0);
  assert.equal(getFogStateAt(world.fog, 0.87, 0.51), 2);
});

test('Collecting keys unlocks armored chest and grants Avatar Power + RTS resources', () => {
  const world = createSectorWorld(1, []);
  const lockedChest = world.chests.find((c) => Boolean(c.requiresKeyId));
  assert.ok(lockedChest);

  // Locked before finding key
  const attempt1 = tryOpenChest(world, lockedChest.id);
  assert.equal(attempt1.status, 'locked');

  // Collect matching chest key
  const chestKey = world.keys.find((k) => k.id === lockedChest.requiresKeyId);
  assert.ok(chestKey);
  const picked = tryCollectNearbyKey(world, chestKey.x, chestKey.y);
  assert.equal(picked?.id, chestKey.id);

  // Now opens cleanly
  const attempt2 = tryOpenChest(world, lockedChest.id);
  assert.equal(attempt2.status, 'opened');
  if (attempt2.status === 'opened') {
    assert.ok(attempt2.chest.rewardPower);
    assert.ok(attempt2.chest.rewardResources.energy > 0);
  }
});

test('Secret blast door requires matching key and routes to SEC-S1..S3', () => {
  const world = createSectorWorld(1, []);
  const door = world.doors[0];
  assert.ok(door);
  assert.equal(door.targetSecretLevelId, 101);

  assert.equal(tryOpenSecretDoor(world, door.id).status, 'locked');

  const doorKey = world.keys.find((k) => k.id === door.requiresKeyId);
  assert.ok(doorKey);
  tryCollectNearbyKey(world, doorKey.x, doorKey.y);

  const opened = tryOpenSecretDoor(world, door.id);
  assert.equal(opened.status, 'unlocked');
});

test('AoE Tech Age advancement, beacon costs, speed/harvest multipliers, and node harvesting', () => {
  let res = { ...INITIAL_RTS_RESOURCES };
  assert.equal(canAdvanceAge(res, 1), false);

  res = addResources(res, { energy: 40, alloy: 20, data: 20 });
  assert.equal(canAdvanceAge(res, 1), true);

  const afterBeacon = spendResources(res, BEACON_COST);
  assert.equal(afterBeacon.energy, res.energy - BEACON_COST.energy);

  assert.ok(getAgeSpeedMultiplier(3, 'chrono_boots') > getAgeSpeedMultiplier(1, null));
  assert.equal(getHarvestMultiplier(1, 'quantum_overdrive'), 2);

  const world = createSectorWorld(2, []);
  const node = world.nodes[0];
  const initialRemaining = node.remaining;
  const step = harvestNodeStep(node, 15);
  assert.equal(step.harvested, 15);
  assert.equal(node.remaining, initialRemaining - 15);
});

test('Interactive field items inspect cleanly and complete side missions', () => {
  const world = createSectorWorld(16, []);
  assert.equal(world.items.length, 3);
  assert.equal(world.missions.length, 3);

  const r1 = tryInspectFieldItem(world, world.items[0].id);
  assert.equal(r1.status, 'first_inspect');
  const r1Repeat = tryInspectFieldItem(world, world.items[0].id);
  assert.equal(r1Repeat.status, 'already_inspected');

  const r2 = tryInspectFieldItem(world, world.items[1].id);
  assert.equal(r2.status, 'first_inspect');

  const sync1 = syncSideMissions(world);
  assert.equal(sync1.newlyCompleted.length, 1);
  assert.equal(sync1.newlyCompleted[0].kind, 'inspect_items');
  assert.ok(sync1.bonusResources.energy > 0);
});
