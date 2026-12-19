import test from 'node:test';
import assert from 'node:assert/strict';
import { getLevelById, LEVELS_DATA } from '../data/levels';
import {
  computeReactorSeverity,
  computeUnlockedAchievements,
  createDefaultSaveState,
  createInitialControls,
  createInitialMeters,
  evaluateReaction,
  validateSaveData,
} from './simulation';

test('Level 1: Na + H2O trap deducts 25% integrity and triggers explosion', () => {
  const lvl1 = getLevelById(1);
  const meters = createInitialMeters(lvl1);
  const controls = createInitialControls(lvl1);

  const res = evaluateReaction(lvl1, ['Na', 'H2O'], controls, meters);
  assert.equal(res.outcome, 'trap');
  assert.equal(res.nextMeters.integrityPct, 75);
  assert.equal(res.visualEffect, 'explosion');
  assert.equal(res.emotion, 'sarcastic');
});

test('Level 1: Thermal laser (50%) + Extractor Fan ON stabilizes at 22°C', () => {
  const lvl1 = getLevelById(1);
  const meters = createInitialMeters(lvl1);
  const controls = { ...createInitialControls(lvl1), laserPower: 50, extractorFan: true };

  const res = evaluateReaction(lvl1, ['THERMAL_LASER'], controls, meters);
  assert.equal(res.outcome, 'win');
  assert.equal(res.nextMeters.temperatureC, 22);
  assert.equal(res.nextMeters.integrityPct, 100);
});

test('Level 2: Helium trap returns high pitch shift and does not win', () => {
  const lvl2 = getLevelById(2);
  const meters = createInitialMeters(lvl2);
  const controls = createInitialControls(lvl2);

  const res = evaluateReaction(lvl2, ['He'], controls, meters);
  assert.equal(res.outcome, 'trap');
  assert.equal(res.overridePitchShift, 1.45);
});

test('Level 2: Two-step vacuum purge then 78% N2 / 21% O2 at 1.0 atm wins', () => {
  const lvl2 = getLevelById(2);
  const meters = createInitialMeters(lvl2);
  const controls = createInitialControls(lvl2);

  const step1 = evaluateReaction(lvl2, ['VACUUM_PUMP'], controls, meters);
  assert.equal(step1.outcome, 'step');
  assert.equal(step1.nextMeters.sf6Pct, 0);

  const step2 = evaluateReaction(lvl2, ['N2', 'O'], controls, step1.nextMeters);
  assert.equal(step2.outcome, 'win');
  assert.equal(step2.nextMeters.n2Pct, 78);
  assert.equal(step2.nextMeters.o2Pct, 21);
  assert.equal(step2.nextMeters.pressureAtm, 1.0);
});

test('Level 3: Excess NaOH causes caustic trap at pH 13.5, NaHCO3 at 80g hits pH 7.0', () => {
  const lvl3 = getLevelById(3);
  const meters = createInitialMeters(lvl3);

  const trap = evaluateReaction(lvl3, ['NaOH'], { dosageGrams: 90 }, meters);
  assert.equal(trap.outcome, 'trap');
  assert.equal(trap.nextMeters.ph, 13.5);

  const win = evaluateReaction(lvl3, ['NaHCO3'], { dosageGrams: 80 }, meters);
  assert.equal(win.outcome, 'win');
  assert.equal(win.nextMeters.ph, 7.0);
});

test('Level 4: HeL without W+C shield causes thermal shock; W+C then HeL cools to 300°C', () => {
  const lvl4 = getLevelById(4);
  const meters = createInitialMeters(lvl4);
  const controls = createInitialControls(lvl4);

  const shock = evaluateReaction(lvl4, ['HeL'], controls, meters);
  assert.equal(shock.outcome, 'trap');
  assert.equal(shock.nextMeters.integrityPct, 70);

  const shieldStep = evaluateReaction(lvl4, ['W', 'C'], controls, meters);
  assert.equal(shieldStep.outcome, 'step');
  assert.equal(shieldStep.nextMeters.shieldInstalled, true);

  const coolWin = evaluateReaction(lvl4, ['HeL'], controls, shieldStep.nextMeters);
  assert.equal(coolWin.outcome, 'win');
  assert.equal(coolWin.nextMeters.temperatureC, 300);
});

test('Level 5: CH4 emits toxic CO trap; H + O + Pt + IGNITION_SPARK at 2:1 wins cleanly', () => {
  const lvl5 = getLevelById(5);
  const meters = createInitialMeters(lvl5);

  const coTrap = evaluateReaction(lvl5, ['CH4'], { h2Ratio: 2, o2Ratio: 1 }, meters);
  assert.equal(coTrap.outcome, 'trap');
  assert.equal(coTrap.nextMeters.coPpm, 450);

  const win = evaluateReaction(
    lvl5,
    ['H', 'O', 'Pt', 'IGNITION_SPARK'],
    { h2Ratio: 2, o2Ratio: 1 },
    meters,
  );
  assert.equal(win.outcome, 'win');
  assert.equal(win.nextMeters.coPpm, 0);
  assert.equal(win.nextMeters.powerOutputKw, 950);
});

test('Reactor severity & achievements & save validation work deterministically', () => {
  assert.equal(
    computeReactorSeverity({ temperatureC: 22, pressureAtm: 1.0, integrityPct: 100 }),
    'stable',
  );
  assert.equal(
    computeReactorSeverity({ temperatureC: -40, pressureAtm: 1.0, integrityPct: 100 }),
    'alert',
  );
  assert.equal(
    computeReactorSeverity({ temperatureC: 1450, pressureAtm: 2.5, integrityPct: 25 }),
    'critical',
  );

  const save = createDefaultSaveState();
  const unlocked = computeUnlockedAchievements(save, {
    levelIdCompleted: 1,
    finalMeters: { temperatureC: 22, pressureAtm: 1.0, integrityPct: 95 },
  });
  assert.ok(unlocked.includes('first_day_no_boom'));

  const valid = validateSaveData(save);
  assert.ok(valid !== null);
  assert.equal(validateSaveData({ invalid: true }), null);

  const highUnlock = validateSaveData({ ...save, highestUnlockedLevel: 10 });
  assert.equal(highUnlock?.highestUnlockedLevel, 10);
});

test('Level 6: Sulfur blocks current, Cu alone arcs, Si+Cu+Regulator at 18V wins', () => {
  const lvl6 = getLevelById(6);
  const meters = createInitialMeters(lvl6);

  const sTrap = evaluateReaction(lvl6, ['S'], { targetVoltage: 18 }, meters);
  assert.equal(sTrap.outcome, 'trap');

  const cuTrap = evaluateReaction(lvl6, ['Cu'], { targetVoltage: 18 }, meters);
  assert.equal(cuTrap.outcome, 'trap');
  assert.equal(cuTrap.visualEffect, 'spark');

  const win = evaluateReaction(lvl6, ['Si', 'Cu', 'VOLTAGE_REGULATOR'], { targetVoltage: 18 }, meters);
  assert.equal(win.outcome, 'win');
  assert.equal(win.nextMeters.circuitStable, true);
});

test('Level 7: Pure H2O causes lysis trap; H2O+C6H12O6+Membrane+Sensor at 0.9% wins', () => {
  const lvl7 = getLevelById(7);
  const meters = createInitialMeters(lvl7);

  const lysis = evaluateReaction(lvl7, ['H2O'], { osmolarityTarget: 0.9 }, meters);
  assert.equal(lysis.outcome, 'trap');

  const win = evaluateReaction(
    lvl7,
    ['H2O', 'C6H12O6', 'SEMIPERMEABLE_MEMBRANE', 'OSMOLARITY_SENSOR'],
    { osmolarityTarget: 0.9 },
    meters,
  );
  assert.equal(win.outcome, 'win');
  assert.equal(win.nextMeters.osmolarityPct, 0.9);
});

test('Level 8: IR laser yields 0 mA trap; UV+Polarizer+Cs yields clean photoelectric win', () => {
  const lvl8 = getLevelById(8);
  const meters = createInitialMeters(lvl8);

  const irTrap = evaluateReaction(lvl8, ['LASER_IR'], { laserIntensity: 100 }, meters);
  assert.equal(irTrap.outcome, 'trap');
  assert.equal(irTrap.nextMeters.photocurrentMa, 0);

  const win = evaluateReaction(lvl8, ['LASER_UV', 'POLARIZER_FILTER', 'Cs'], { laserIntensity: 60 }, meters);
  assert.equal(win.outcome, 'win');
  assert.ok((win.nextMeters.photocurrentMa ?? 0) >= 25);
});

test('Level 9: Aluminum fails against gamma; Arm+D2O+C then Pb seals radiation <0.5 mSv/h', () => {
  const lvl9 = getLevelById(9);
  const meters = createInitialMeters(lvl9);

  const alTrap = evaluateReaction(lvl9, ['Al'], {}, meters);
  assert.equal(alTrap.outcome, 'trap');

  const step1 = evaluateReaction(lvl9, ['ROBOTIC_ARM', 'D2O', 'C'], {}, meters);
  assert.equal(step1.outcome, 'step');
  assert.equal(step1.nextMeters.moderated, true);

  const win = evaluateReaction(lvl9, ['Pb'], {}, step1.nextMeters);
  assert.equal(win.outcome, 'win');
  assert.ok((win.nextMeters.radiationMsv ?? 99) < 0.5);
});

test('Level 10: D2+T3+LASER without cooled coils collapses; NbTi+HeL then D2+T3+LASER ignites fusion', () => {
  const lvl10 = getLevelById(10);
  const meters = createInitialMeters(lvl10);

  const collapse = evaluateReaction(lvl10, ['D2', 'T3', 'LASER_IGNITION'], {}, meters);
  assert.equal(collapse.outcome, 'trap');

  const coolStep = evaluateReaction(lvl10, ['NbTi', 'HeL'], {}, meters);
  assert.equal(coolStep.outcome, 'step');
  assert.equal(coolStep.nextMeters.coilCooled, true);

  const fusionWin = evaluateReaction(lvl10, ['D2', 'T3', 'LASER_IGNITION'], {}, coolStep.nextMeters);
  assert.equal(fusionWin.outcome, 'win');
  assert.equal(fusionWin.visualEffect, 'fusion');
  assert.equal(fusionWin.nextMeters.plasmaTempMk, 150);

  const save = createDefaultSaveState();
  const completedAll: Record<number, { bestIntegrity: number; attempts: number }> = {};
  for (let i = 1; i <= 10; i++) completedAll[i] = { bestIntegrity: 100, attempts: 1 };
  const unlockedAll = computeUnlockedAchievements(
    { ...save, completedLevels: completedAll },
    { levelIdCompleted: 10, finalMeters: fusionWin.nextMeters },
  );
  assert.ok(unlockedAll.includes('plasma_physicist'));
  assert.ok(unlockedAll.includes('quantum_master_10'));
});

test('Pack 3 (Levels 16-20): Outdoor biosphere reactions, severity, and 5-avatar save validation', () => {
  assert.equal(LEVELS_DATA.length, 25);

  // Level 16: Amazon acid rain
  const lvl16 = getLevelById(16);
  const m16 = createInitialMeters(lvl16);
  assert.equal(evaluateReaction(lvl16, ['NaOH'], { rainwaterFlowPct: 60 }, m16).outcome, 'trap');
  const win16 = evaluateReaction(lvl16, ['CaCO3', 'BIOCHAR'], { rainwaterFlowPct: 60 }, m16);
  assert.equal(win16.outcome, 'win');
  assert.equal(win16.nextMeters.ph, 6.9);

  // Level 17: Arctic glacier
  const lvl17 = getLevelById(17);
  const win17 = evaluateReaction(
    lvl17,
    ['TiO2', 'CRYSTAL_SEED', 'HeL'],
    { cryoBrinePct: 70 },
    createInitialMeters(lvl17),
  );
  assert.equal(win17.outcome, 'win');
  assert.equal(win17.nextMeters.albedoPct, 86);

  // Level 18: Atacama solar tower
  const lvl18 = getLevelById(18);
  const win18 = evaluateReaction(
    lvl18,
    ['MOLTEN_SALT', 'HELIOSTAT', 'H2O'],
    { heliostatAimPct: 84 },
    createInitialMeters(lvl18),
  );
  assert.equal(win18.outcome, 'win');
  assert.ok((win18.nextMeters.mwOutput ?? 0) >= 180);

  // Level 19: Volcanic SO2 scrubber
  const lvl19 = getLevelById(19);
  const m19 = createInitialMeters(lvl19);
  assert.equal(evaluateReaction(lvl19, ['NaOH_MIST', 'BASALT_DUST'], { steamReliefOpen: false }, m19).outcome, 'trap');
  const win19 = evaluateReaction(lvl19, ['NaOH_MIST', 'BASALT_DUST', 'W'], { steamReliefOpen: true }, m19);
  assert.equal(win19.outcome, 'win');
  assert.ok((win19.nextMeters.so2Ppm ?? 999) < 25);

  // Level 20: Coral reef equilibrium
  const lvl20 = getLevelById(20);
  const win20 = evaluateReaction(
    lvl20,
    ['ALKALINE_BUFFER', 'CaCO3', 'TIDAL_CELL'],
    { laminarFlowPct: 45 },
    createInitialMeters(lvl20),
  );
  assert.equal(win20.outcome, 'win');
  assert.equal(win20.nextMeters.carbonateSatPct, 98);

  // Save validation preserves 5-avatar choice & callsign
  const base = createDefaultSaveState();
  const validated = validateSaveData({
    ...base,
    highestUnlockedLevel: 25,
    selectedAvatarId: 'lyra',
    playerCallsign: 'Lyra-Bio',
  });
  assert.equal(validated?.selectedAvatarId, 'lyra');
  assert.equal(validated?.playerCallsign, 'Lyra-Bio');
  assert.equal(validated?.highestUnlockedLevel, 25);
});

test('Pack 4 (Levels 21-25): Extreme planetary & Dyson reactions and severity thresholds', () => {
  // Level 21: Abyssal trench H2S
  const lvl21 = getLevelById(21);
  const m21 = createInitialMeters(lvl21);
  assert.equal(computeReactorSeverity(m21), 'critical');
  assert.equal(evaluateReaction(lvl21, ['Na'], { hydroPurgeOpen: true }, m21).outcome, 'trap');
  const win21 = evaluateReaction(lvl21, ['FeS_TRAP', 'CaSO4', 'VACUUM_PUMP'], { hydroPurgeOpen: true }, m21);
  assert.equal(win21.outcome, 'win');
  assert.ok((win21.nextMeters.h2sPpm ?? 999) < 15);

  // Level 22: Mars Canyon MOXIE
  const lvl22 = getLevelById(22);
  const m22 = createInitialMeters(lvl22);
  assert.equal(evaluateReaction(lvl22, ['MOXIE_SOEC'], { moxieDrivePct: 80 }, m22).outcome, 'trap');
  const win22 = evaluateReaction(
    lvl22,
    ['HEPA_CYCLONE', 'MOXIE_SOEC', 'VOLTAGE_REGULATOR'],
    { moxieDrivePct: 80 },
    m22,
  );
  assert.equal(win22.outcome, 'win');
  assert.ok((win22.nextMeters.dustPct ?? 99) < 10);
  assert.ok((win22.nextMeters.o2Pct ?? 0) >= 21);

  // Level 23: Europa subglacial ice ocean
  const lvl23 = getLevelById(23);
  const m23 = createInitialMeters(lvl23);
  assert.equal(evaluateReaction(lvl23, ['THERMAL_LASER'], { meltDrillPct: 50 }, m23).outcome, 'trap');
  const win23 = evaluateReaction(lvl23, ['B10_SHIELD', 'Pb', 'THERMAL_PROBE'], { meltDrillPct: 50 }, m23);
  assert.equal(win23.outcome, 'win');
  assert.ok((win23.nextMeters.radiationMsv ?? 99) < 0.5);

  // Level 24: Titan methane lakes
  const lvl24 = getLevelById(24);
  const m24 = createInitialMeters(lvl24);
  assert.equal(evaluateReaction(lvl24, ['O'], { inertBlanketOn: true }, m24).outcome, 'trap');
  const win24 = evaluateReaction(lvl24, ['CH4_CRYO', 'N2_CRYO_JET', 'HeL'], { inertBlanketOn: true }, m24);
  assert.equal(win24.outcome, 'win');
  assert.equal(win24.nextMeters.o2Pct, 0);

  // Level 25: Dyson Solar Corona Finale
  const lvl25 = getLevelById(25);
  const m25 = createInitialMeters(lvl25);
  assert.equal(evaluateReaction(lvl25, ['Al'], { magneticDrivePct: 90 }, m25).outcome, 'trap');
  const win25 = evaluateReaction(
    lvl25,
    ['DYSON_LATTICE', 'PLASMA_DIVERTOR', 'NbTi'],
    { magneticDrivePct: 90 },
    m25,
  );
  assert.equal(win25.outcome, 'win');
  assert.ok((win25.nextMeters.mwOutput ?? 0) >= 900);
  assert.ok((win25.nextMeters.magneticFieldTesla ?? 0) >= 20);
});
