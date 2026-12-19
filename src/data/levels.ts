import type { LevelDefinition } from '../types/game';

/**
 * Modular registry of laboratory crisis sectors.
 * Each level is completely self-contained with localized copy, controls,
 * initial telemetry, reaction matrix, traps, and scientific debriefing.
 */
export const LEVELS_DATA: LevelDefinition[] = [
  // =========================================================================
  // NIVEL 1: La Válvula Congelada y el Fusible Vivo
  // =========================================================================
  {
    id: 1,
    code: 'SEC-01',
    title: {
      es: 'La Válvula Congelada y el Fusible Vivo',
      en: 'The Frozen Valve & The Live Fuse',
      zh: '冰封阀门与裸露高压线',
    },
    concept: {
      es: 'Estados de la Materia y Reacciones Exotérmicas',
      en: 'States of Matter & Exothermic Reactions',
      zh: '物态变化与放热反应',
    },
    situation: {
      es: 'La escotilla del Sector 9 está bloqueada por hielo criogénico (-40°C) justo junto a un panel eléctrico con cables expuestos.',
      en: 'Sector 9 hatch is jammed by cryogenic ice (-40°C) right next to an electrical panel with exposed live wiring.',
      zh: '九号扇区舱门被 -40°C 低温冰层封死，旁边就是裸露带电的控制面板。',
    },
    objectiveSummary: {
      es: 'Despeja el hielo sin generar agua líquida conductora sobre los cables y estabiliza la cámara a 22°C.',
      en: 'Clear the ice without dripping conductive liquid water onto the wiring, stabilizing the chamber at 22°C.',
      zh: '在不产生导电液态水的前提下清除冰层，并将舱室温度稳定在 22°C。',
    },
    targetConditionLabel: {
      es: 'Meta: 22°C · Cero cortocircuitos',
      en: 'Target: 22°C · Zero short-circuits',
      zh: '目标：22°C · 零短路',
    },
    briefing: [
      {
        speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
        emotion: 'alert',
        text: {
          es: 'Bienvenido al Sector 9. La escotilla está sellada con hielo a -40°C y esos cables pelados están esperando una excusa para freírnos.',
          en: 'Welcome to Sector 9. The hatch is sealed in -40°C ice, and those exposed wires are begging for an excuse to fry us.',
          zh: '欢迎来到九号扇区。舱门被 -40°C 坚冰封死，旁边的裸露电线正等着把我们电成焦炭。',
        },
      },
      {
        speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
        emotion: 'sarcastic',
        text: {
          es: 'Si derrites el hielo en agua líquida caerá sobre el panel eléctrico. Y por favor, ni mires el Sodio cerca de la humedad.',
          en: 'Melt that ice into liquid water and it drips straight onto the live panel. And please, do not even look at the Sodium near moisture.',
          zh: '把冰融化成液态水会直接滴进电路板。还有，千万别让钠靠近任何水分。',
        },
      },
    ],
    hints: [
      {
        es: 'Pista 1: El agua líquida (H₂O) con impurezas conduce la electricidad. Necesitas pasar el hielo directo de sólido a gas (sublimación).',
        en: 'Hint 1: Liquid water with impurities conducts electricity. Transition ice directly from solid to gas (sublimation).',
        zh: '提示 1：含杂质的水会导电。你需要让冰直接从固态升华为气态。',
      },
      {
        es: 'Pista 2: Activa el Láser Térmico Controlado y el Ventilador de Extracción simultáneamente para sublimar y evacuar el vapor.',
        en: 'Hint 2: Combine the Controlled Thermal Laser and the Extraction Fan to sublimate ice and evacuate vapor safely.',
        zh: '提示 2：同时启用受控热能激光器和排风系统，升华冰层并抽走水蒸气。',
      },
      {
        es: 'Pista 3: Ajusta la potencia del láser entre 40% y 65% con el Ventilador encendido y ejecuta la intervención.',
        en: 'Hint 3: Set Thermal Laser power between 40% and 65% with the Extraction Fan ON, then execute.',
        zh: '提示 3：将激光功率调至 40%–65%，开启排风扇并执行操作。',
      },
    ],
    stations: [
      { id: 'storage', kind: 'storage', x: 0.14, y: 0.72, label: { es: 'Depósito Elementos', en: 'Element Vault', zh: '元素存储库' } },
      { id: 'synthesis', kind: 'synthesis', x: 0.34, y: 0.64, label: { es: 'Mesa de Síntesis', en: 'Synthesis Bench', zh: '量子合成台' } },
      { id: 'valve', kind: 'valve', x: 0.56, y: 0.55, label: { es: 'Válvula Criogénica', en: 'Cryo Hatch', zh: '冰封阀门' } },
      { id: 'reactor', kind: 'reactor', x: 0.74, y: 0.62, label: { es: 'Panel 480V', en: 'Live 480V Panel', zh: '480V 高压面板' } },
      { id: 'sensors', kind: 'sensors', x: 0.88, y: 0.75, label: { es: 'Consola Sensores', en: 'Sensor Console', zh: '传感器控制台' } },
    ],
    availableElementIds: ['H', 'O', 'Na', 'C', 'H2O', 'THERMAL_LASER', 'EXTRACTOR_FAN'],
    controls: [
      {
        id: 'laserPower',
        type: 'slider',
        label: { es: 'Potencia Láser Térmico', en: 'Thermal Laser Power', zh: '热能激光功率' },
        unit: '%',
        min: 0,
        max: 100,
        step: 5,
        defaultValue: 50,
      },
      {
        id: 'extractorFan',
        type: 'toggle',
        label: { es: 'Ventilador de Extracción', en: 'Extraction Fan', zh: '强力排风系统' },
        defaultValue: false,
      },
    ],
    initialMeters: {
      temperatureC: -40,
      pressureAtm: 1.0,
      integrityPct: 100,
    },
    reactionMatrix: [
      {
        id: 'trap_na_water',
        matchItems: ['Na', 'H2O'],
        isTrap: true,
        integrityDelta: -25,
        temperatureDelta: 85,
        pressureDelta: 0.6,
        emotion: 'sarcastic',
        sound: 'ignition',
        visualEffect: 'explosion',
        feedback: {
          es: '¡Fabuloso! Acabas de crear hidrógeno inflamable junto a un cable pelado. ¿Intentamos abrir la puerta o lanzar el laboratorio a órbita?',
          en: 'Fabulous! You just generated flammable hydrogen next to bare live wires. Are we opening the hatch or launching the lab into orbit?',
          zh: '干得漂亮！你在裸露电线旁制造了易燃氢气。我们是要开门，还是把实验室发射到太空？',
        },
      },
      {
        id: 'trap_na_alone',
        matchItems: ['Na'],
        isTrap: true,
        integrityDelta: -25,
        temperatureDelta: 65,
        pressureDelta: 0.5,
        emotion: 'shocked',
        sound: 'ignition',
        visualEffect: 'explosion',
        feedback: {
          es: 'El sodio metálico tocó la escarcha del hielo y detonó en una reacción exotérmica violenta. ¡Menos mal que el blindaje aguantó!',
          en: 'Metallic sodium hit the ice frost and detonated in a violent exothermic reaction. Good thing the bulkhead held!',
          zh: '金属钠接触冰霜后发生剧烈放热爆炸！幸好舱壁够结实！',
        },
      },
      {
        id: 'trap_water_short',
        matchItems: ['H2O'],
        isTrap: true,
        integrityDelta: -20,
        temperatureDelta: 12,
        emotion: 'alert',
        sound: 'zap',
        visualEffect: 'spark',
        feedback: {
          es: '¡Cortocircuito eléctrico! Verter agua sobre el hielo junto a cables expuestos creó un arco voltaico y humo denso.',
          en: 'Electrical short circuit! Pouring water onto ice beside exposed cables caused an arc flash and thick smoke.',
          zh: '电路短路！向带电面板旁的冰层注水引发了电弧和浓烟。',
        },
      },
      {
        id: 'win_sublimation',
        matchItems: ['THERMAL_LASER'],
        controlCheck: (controls) => {
          const power = Number(controls.laserPower ?? 0);
          const fanOn = Boolean(controls.extractorFan);
          return fanOn && power >= 40 && power <= 65;
        },
        isWin: true,
        setMeters: { temperatureC: 22, pressureAtm: 1.0 },
        emotion: 'happy',
        sound: 'victory',
        visualEffect: 'stabilize',
        feedback: {
          es: 'Sublimación perfecta: el hielo pasó directo a vapor y el extractor lo evacuó antes de tocar los cables. Escotilla liberada a 22°C.',
          en: 'Textbook sublimation: ice transitioned straight to vapor and the extractor cleared it away from the wiring. Hatch unlocked at 22°C.',
          zh: '完美的升华操作！冰层直接化为水蒸气并被排风抽走，未波及电路。舱门在 22°C 下顺利解锁。',
        },
      },
      {
        id: 'trap_laser_no_fan',
        matchItems: ['THERMAL_LASER'],
        controlCheck: (controls) => !Boolean(controls.extractorFan),
        isTrap: true,
        integrityDelta: -20,
        temperatureDelta: 25,
        emotion: 'alert',
        sound: 'zap',
        visualEffect: 'smoke',
        feedback: {
          es: 'Derretiste el hielo sin encender el Ventilador de Extracción: el vapor se condensó en gotas sobre el panel vivo y provocó un cortocircuito.',
          en: 'You melted the ice without the Extraction Fan: steam condensed onto the live panel and triggered a short circuit.',
          zh: '未开启排风扇就融化冰层：水蒸气在带电面板上冷凝，引发短路故障。',
        },
      },
      {
        id: 'trap_laser_too_hot',
        matchItems: ['THERMAL_LASER'],
        controlCheck: (controls) => Number(controls.laserPower ?? 0) > 65,
        isTrap: true,
        integrityDelta: -18,
        temperatureDelta: 90,
        emotion: 'shocked',
        sound: 'zap',
        visualEffect: 'spark',
        feedback: {
          es: 'Potencia excesiva en el láser: sobrecalentaste los aislantes del panel antes de estabilizar la válvula. Reduce la potencia al rango medio (40–65%).',
          en: 'Laser power too high: you scorched the panel insulation. Lower power to the medium range (40–65%).',
          zh: '激光功率过高，烧毁了面板绝缘层。请将功率降至中等范围（40–65%）。',
        },
      },
    ],
    defaultFailureFeedback: {
      es: 'Esa combinación no resuelve el bloqueo criogénico ni protege el panel eléctrico. Prueba con las herramientas térmicas y extracción de vapor.',
      en: 'That combination neither clears the cryogenic jam nor protects the live wiring. Try thermal sublimation paired with vapor extraction.',
      zh: '该组合无法清除低温冰封或保护电路。请尝试受控热升华与排风抽湿组合。',
    },
    debriefing: {
      scientificPrinciple: {
        es: 'La sublimación transfiere energía térmica controlada para convertir hielo sólido directamente en gas sin fase líquida intermedia. Así evitamos que el agua disuelva sales de la superficie y conduzca corriente eléctrica sobre los cables expuestos.',
        en: 'Sublimation applies controlled thermal energy to turn solid ice directly into gas without a liquid phase, preventing conductive water runoff across exposed electrical wiring.',
        zh: '升华利用受控热能使固态冰直接变为水蒸气，跳过液态阶段，从而避免含杂质的水导致裸露电路短路。',
      },
      formula: 'H₂O (s) + ΔH_sub → H₂O (g)   |   2Na + 2H₂O → 2NaOH + H₂↑ + Calor',
      closingDialogue: [
        {
          speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
          emotion: 'happy',
          text: {
            es: 'Impresionante. Ni una sola chispa en el fusible y seguimos vivos. Avanzamos al Sector 2.',
            en: 'Impressive. Not a single stray spark on the fuse and we are still alive. Moving to Sector 2.',
            zh: '干得漂亮，保险丝毫无火花，我们还活着。向第二扇区前进。',
          },
        },
      ],
    },
  },

  // =========================================================================
  // NIVEL 2: La Cámara de Gases Densos
  // =========================================================================
  {
    id: 2,
    code: 'SEC-02',
    title: {
      es: 'La Cámara de Gases Densos',
      en: 'The Dense Gas Chamber',
      zh: '高密度气体密室',
    },
    concept: {
      es: 'Densidad de Gases, Flotabilidad y Presión',
      en: 'Gas Density, Buoyancy & Pressure',
      zh: '气体密度、浮力与压强',
    },
    situation: {
      es: 'Una fuga llenó la sala de Hexafluoruro de Azufre (SF₆, gas ultra denso invisible que ahoga los sensores inferiores) y bloqueó la turbina superior.',
      en: 'A leak flooded the chamber with Sulfur Hexafluoride (SF₆, an invisible ultra-dense gas choking the floor sensors) and stalled the upper turbine.',
      zh: '泄漏使舱室充满六氟化硫 (SF₆)——一种沉在地面窒息传感器的无色超重气体，同时顶部涡轮受阻。',
    },
    objectiveSummary: {
      es: 'Purga primero el SF₆ desde el suelo con la Bomba de Vacío Inferior y reequilibra la atmósfera (78% N₂, 21% O₂ a 1.0 atm).',
      en: 'First purge the SF₆ from floor level with the Lower Vacuum Pump, then restore air balance (78% N₂, 21% O₂ at 1.0 atm).',
      zh: '先使用底部真空泵抽排地面沉积的 SF₆，再恢复 78% 氮气与 21% 氧气（1.0 atm）。',
    },
    targetConditionLabel: {
      es: 'Meta: SF₆ 0% · N₂ 78% / O₂ 21% · 1.0 atm',
      en: 'Target: SF₆ 0% · N₂ 78% / O₂ 21% · 1.0 atm',
      zh: '目标：SF₆ 0% · 78% N₂ / 21% O₂ · 1.0 atm',
    },
    briefing: [
      {
        speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
        emotion: 'alert',
        text: {
          es: 'Los sensores del suelo marcan asfixia total por SF₆. Como pesa cinco veces más que el aire, se queda estancado abajo como un lago invisible.',
          en: 'Floor sensors report total SF₆ suffocation. Weighing five times more than air, it pools at the bottom like an invisible lake.',
          zh: '地面传感器报警：SF₆ 导致严重缺氧。它的密度是空气的五倍，像隐形湖泊一样沉积在地面。',
        },
      },
      {
        speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
        emotion: 'neutral',
        text: {
          es: 'Purga primero la zona inferior y luego reconstruye la atmósfera estándar de la Tierra.',
          en: 'Purge the lower level first, then rebuild standard Earth atmosphere.',
          zh: '先排空底层重气体，再重建标准地球大气配比。',
        },
      },
    ],
    hints: [
      {
        es: 'Pista 1: El Helio (He) es más ligero que el aire; si lo inyectas arriba, el SF₆ seguirá atrapado abajo.',
        en: 'Hint 1: Helium (He) is lighter than air; injecting it leaves dense SF₆ trapped on the floor.',
        zh: '提示 1：氦气比空气轻，注入氦气只会浮在天花板，无法赶走地面的 SF₆。',
      },
      {
        es: 'Pista 2: Usa primero la Bomba de Vacío Inferior (VAC-B) para reducir el SF₆ a 0%.',
        en: 'Hint 2: Run the Lower Vacuum Pump (VAC-B) first to purge SF₆ down to 0%.',
        zh: '提示 2：首先运行底部真空泵 (VAC-B) 将地面 SF₆ 清零。',
      },
      {
        es: 'Pista 3: Con SF₆ en 0%, selecciona N₂ + O₂, ajusta N₂ al 78%, O₂ al 21% y la válvula de presión en 1.0 atm.',
        en: 'Hint 3: With SF₆ at 0%, select N₂ + O₂, set N₂ to 78%, O₂ to 21%, and Pressure Valve to 1.0 atm.',
        zh: '提示 3：SF₆ 清零后，选择 N₂ 与 O₂，将比例设为 78% N₂、21% O₂，压力阀调至 1.0 atm。',
      },
    ],
    stations: [
      { id: 'storage', kind: 'storage', x: 0.14, y: 0.72, label: { es: 'Depósito Gases', en: 'Gas Cylinders', zh: '高压气瓶库' } },
      { id: 'valve', kind: 'valve', x: 0.33, y: 0.78, label: { es: 'Bomba Vacío VAC-B', en: 'VAC-B Floor Pump', zh: '底部真空泵' } },
      { id: 'reactor', kind: 'reactor', x: 0.54, y: 0.58, label: { es: 'Cámara Atmosférica', en: 'Atmosphere Chamber', zh: '大气平衡腔' } },
      { id: 'synthesis', kind: 'synthesis', x: 0.73, y: 0.68, label: { es: 'Mezclador N₂/O₂', en: 'N₂/O₂ Mixer', zh: '氮氧混合台' } },
      { id: 'sensors', kind: 'sensors', x: 0.88, y: 0.74, label: { es: 'Analizador O₂', en: 'O₂ Analyzer', zh: '氧气分析台' } },
    ],
    availableElementIds: ['He', 'O', 'N2', 'VACUUM_PUMP'],
    controls: [
      {
        id: 'pressureValve',
        type: 'slider',
        label: { es: 'Válvula de Presión', en: 'Pressure Valve', zh: '压力调节阀' },
        unit: 'atm',
        min: 0.4,
        max: 3.0,
        step: 0.1,
        defaultValue: 1.0,
      },
      {
        id: 'n2Mix',
        type: 'slider',
        label: { es: 'Proporción N₂', en: 'N₂ Ratio', zh: '氮气 (N₂) 比例' },
        unit: '%',
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 78,
      },
      {
        id: 'o2Mix',
        type: 'slider',
        label: { es: 'Proporción O₂', en: 'O₂ Ratio', zh: '氧气 (O₂) 比例' },
        unit: '%',
        min: 0,
        max: 50,
        step: 1,
        defaultValue: 21,
      },
    ],
    initialMeters: {
      temperatureC: 21,
      pressureAtm: 1.3,
      integrityPct: 100,
      sf6Pct: 85,
      n2Pct: 10,
      o2Pct: 5,
    },
    reactionMatrix: [
      {
        id: 'trap_max_pressure',
        matchItems: [],
        controlCheck: (controls) => Number(controls.pressureValve ?? 1.0) >= 2.4,
        isTrap: true,
        integrityDelta: -20,
        setMeters: { pressureAtm: 2.8 },
        emotion: 'shocked',
        sound: 'alarm',
        visualEffect: 'explosion',
        feedback: {
          es: '¡Alarma de sobrepresión! Las tuberías vibran al límite por superar 2.4 atm. Reduce la válvula hacia 1.0 atm.',
          en: 'Overpressure alarm! Pipes are rattling violently past 2.4 atm. Dial the valve back toward 1.0 atm.',
          zh: '超压警报！压力超过 2.4 atm 导致管道剧烈震动，请调回 1.0 atm 附近。',
        },
      },
      {
        id: 'trap_helium_squeak',
        matchItems: ['He'],
        isTrap: true,
        integrityDelta: -15,
        overridePitchShift: 1.45,
        emotion: 'sarcastic',
        sound: 'bubble',
        visualEffect: 'bubbles',
        feedback: {
          es: 'El helio sube, genio. Ahora el techo flota y el suelo sigue asfixiado.',
          en: 'Helium rises, genius. Now the ceiling floats and the floor is still suffocating.',
          zh: '氦气是往上飘的，天才。现在天花板快飘起来了，地面依然缺氧。',
        },
      },
      {
        id: 'win_direct_purge_and_mix',
        matchItems: ['VACUUM_PUMP', 'N2', 'O'],
        controlCheck: (controls) => {
          const p = Number(controls.pressureValve ?? 1);
          const n2 = Number(controls.n2Mix ?? 0);
          const o2 = Number(controls.o2Mix ?? 0);
          return p >= 0.9 && p <= 1.1 && n2 >= 76 && n2 <= 80 && o2 >= 20 && o2 <= 23;
        },
        isWin: true,
        setMeters: { sf6Pct: 0, n2Pct: 78, o2Pct: 21, pressureAtm: 1.0 },
        emotion: 'happy',
        sound: 'victory',
        visualEffect: 'stabilize',
        feedback: {
          es: 'Purga inferior y reconstitución atmosférica completadas: 78% N₂, 21% O₂ a 1.0 atm. Sensores respirando con normalidad.',
          en: 'Lower purge and atmospheric restoration complete: 78% N₂, 21% O₂ at 1.0 atm. Sensors reading nominal air.',
          zh: '底层抽排与大气重建完成：78% N₂、21% O₂、1.0 atm，传感器恢复正常！',
        },
      },
      {
        id: 'step_vacuum_purge',
        matchItems: ['VACUUM_PUMP'],
        matchExact: true,
        setMeters: { sf6Pct: 0, pressureAtm: 0.5, n2Pct: 5, o2Pct: 2 },
        emotion: 'neutral',
        sound: 'vacuum',
        visualEffect: 'bubbles',
        feedback: {
          es: '¡SF₆ purgado desde el suelo! La cámara quedó en baja presión (0.5 atm). Ahora inyecta Nitrógeno (78%) y Oxígeno (21%) a 1.0 atm.',
          en: 'SF₆ purged from the floor! Chamber is at low pressure (0.5 atm). Now inject Nitrogen (78%) and Oxygen (21%) at 1.0 atm.',
          zh: '地面 SF₆ 已抽空！目前舱内处于低压 (0.5 atm)，请注入 78% 氮气与 21% 氧气并调至 1.0 atm。',
        },
      },
      {
        id: 'win_restore_after_purge',
        matchItems: ['N2', 'O'],
        controlCheck: (controls, meters) => {
          const sf6Cleared = (meters.sf6Pct ?? 100) <= 5;
          const p = Number(controls.pressureValve ?? 1);
          const n2 = Number(controls.n2Mix ?? 0);
          const o2 = Number(controls.o2Mix ?? 0);
          return sf6Cleared && p >= 0.9 && p <= 1.1 && n2 >= 76 && n2 <= 80 && o2 >= 20 && o2 <= 23;
        },
        isWin: true,
        setMeters: { sf6Pct: 0, n2Pct: 78, o2Pct: 21, pressureAtm: 1.0 },
        emotion: 'happy',
        sound: 'victory',
        visualEffect: 'stabilize',
        feedback: {
          es: 'Atmósfera restaurada con precisión: 78% Nitrógeno, 21% Oxígeno a 1.0 atm. Turbina superior desbloqueada.',
          en: 'Atmosphere precisely restored: 78% Nitrogen, 21% Oxygen at 1.0 atm. Upper turbine unlocked.',
          zh: '标准大气恢复成功：78% 氮气、21% 氧气、1.0 atm，顶部涡轮恢复运转。',
        },
      },
      {
        id: 'trap_mix_without_purge',
        matchItems: ['N2', 'O'],
        controlCheck: (_controls, meters) => (meters.sf6Pct ?? 100) > 10,
        isTrap: true,
        integrityDelta: -15,
        emotion: 'alert',
        sound: 'alarm',
        visualEffect: 'smoke',
        feedback: {
          es: 'Inyectaste aire nuevo encima del SF₆ denso sin purgar el suelo primero. El gas pesado sigue ahogando los sensores inferiores.',
          en: 'You injected fresh air above the dense SF₆ without purging the floor first. Heavy gas still chokes the lower sensors.',
          zh: '你没有先抽排底层的 SF₆ 就直接注入空气，重气体依然覆盖在地面。',
        },
      },
    ],
    defaultFailureFeedback: {
      es: 'Revisa los porcentajes (78% N₂, 21% O₂), la presión (1.0 atm) y asegúrate de purgar el SF₆ inferior primero.',
      en: 'Check your gas mix (78% N₂, 21% O₂), pressure (1.0 atm), and make sure SF₆ is purged from the floor first.',
      zh: '请检查气体比例（78% N₂、21% O₂）、压力（1.0 atm），并确保先用底部真空泵抽空 SF₆。',
    },
    debriefing: {
      scientificPrinciple: {
        es: 'El SF₆ tiene una masa molar de 146 g/mol (~5 veces la del aire), por lo que se acumula en el fondo por gravedad. Purgar desde abajo permite luego recomponer la mezcla respirable real de la Tierra: ~78% N₂ y ~21% O₂ a 1 atm.',
        en: 'SF₆ has a molar mass of 146 g/mol (~5x air), sinking to floor level under gravity. Purging low allows restoring Earth’s real atmosphere: ~78% N₂ and ~21% O₂ at 1 atm.',
        zh: 'SF₆ 摩尔质量高达 146 g/mol（约为空气 5 倍），受重力沉降在地面。从底部抽排后方可重建地球真实大气成分（约 78% N₂、21% O₂、1 atm）。',
      },
      formula: 'ρ(SF₆) ≈ 6.17 g/L  vs  ρ(Aire) ≈ 1.225 g/L   |   P·V = n·R·T',
      closingDialogue: [
        {
          speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
          emotion: 'happy',
          text: {
            es: 'Mi modulador vocal vuelve a sonar digno y el aire es respirable. Bajemos al conducto ácido.',
            en: 'My vocalizer sounds dignified again and the air is breathable. Heading down to the acid duct.',
            zh: '我的语音模块终于恢复正常，空气也清新了。前往酸性管道扇区吧。',
          },
        },
      ],
    },
  },

  // =========================================================================
  // NIVEL 3: Neutralización en el Conducto Ácido
  // =========================================================================
  {
    id: 3,
    code: 'SEC-03',
    title: {
      es: 'Neutralización en el Conducto Ácido',
      en: 'Acid Duct Neutralization',
      zh: '酸性管道中和危机',
    },
    concept: {
      es: 'Ácidos, Bases, Escala de pH y Sales',
      en: 'Acids, Bases, pH Scale & Salts',
      zh: '酸碱中和、pH 标尺与盐类生成',
    },
    situation: {
      es: 'Un tanque de Ácido Clorhídrico (HCl, pH 1.2) corroe la tubería principal del refrigerante. Si baja de pH 1.0, el reactor quedará expuesto.',
      en: 'A Hydrochloric Acid tank (HCl, pH 1.2) is corroding the main coolant pipe. Below pH 1.0, the reactor core becomes exposed.',
      zh: '盐酸储罐（HCl，pH 1.2）正在腐蚀主冷却管道。一旦低于 pH 1.0，反应堆将直接暴露。',
    },
    objectiveSummary: {
      es: 'Titula progresivamente el HCl hasta llevar el sensor de pH al rango neutro exacto (6.8 – 7.2) formando sal y agua.',
      en: 'Titrate the HCl carefully until the live pH sensor reaches neutral range (6.8 – 7.2), forming safe salt and water.',
      zh: '精准滴定中和盐酸，使实时 pH 传感器稳定在中性范围（6.8 – 7.2），生成安全盐类与水。',
    },
    targetConditionLabel: {
      es: 'Meta: pH entre 6.8 y 7.2',
      en: 'Target: pH between 6.8 and 7.2',
      zh: '目标：pH 6.8 – 7.2',
    },
    briefing: [
      {
        speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
        emotion: 'alert',
        text: {
          es: 'Tenemos ácido clorhídrico a pH 1.2 comiéndose la tubería. Necesitamos llevarlo a pH neutro (6.8–7.2) sin pasarnos al extremo alcalino.',
          en: 'Hydrochloric acid at pH 1.2 is eating through the coolant pipe. We need neutral pH (6.8–7.2) without overshooting into caustic territory.',
          zh: 'pH 1.2 的盐酸正在腐蚀冷却管！必须将其精确中和至 pH 6.8–7.2，切忌过量变强碱。',
        },
      },
    ],
    hints: [
      {
        es: 'Pista 1: Añadir Sodio puro (Na) a un ácido acuoso provoca una explosión violenta de hidrógeno.',
        en: 'Hint 1: Dropping pure Sodium (Na) into aqueous acid triggers a violent hydrogen explosion.',
        zh: '提示 1：向酸液投入纯钠 (Na) 会引发猛烈的氢气爆炸。',
      },
      {
        es: 'Pista 2: El Bicarbonato de Sodio (NaHCO₃) es una base suave: puedes titular en pasos de 60g o usar dosis exacta de NaOH (40–65g).',
        en: 'Hint 2: Sodium Bicarbonate (NaHCO₃) buffers safely—titrate in steps or dose NaOH precisely at 40–65g.',
        zh: '提示 2：碳酸氢钠 (NaHCO₃) 是温和缓冲碱，或使用精确剂量 40–65g 的氢氧化钠 (NaOH)。',
      },
      {
        es: 'Pista 3: Ajusta la dosis a 80g con Bicarbonato de Sodio (NaHCO₃) para alcanzar pH 7.0 de forma segura.',
        en: 'Hint 3: Set dosage to 80g with Sodium Bicarbonate (NaHCO₃) to hit pH 7.0 cleanly.',
        zh: '提示 3：选择碳酸氢钠 (NaHCO₃) 并将剂量调至 80g，即可安全达到 pH 7.0。',
      },
    ],
    stations: [
      { id: 'storage', kind: 'storage', x: 0.15, y: 0.72, label: { es: 'Depósito Reactivos', en: 'Reagent Vault', zh: '酸碱试剂库' } },
      { id: 'synthesis', kind: 'synthesis', x: 0.36, y: 0.65, label: { es: 'Estación Titulación', en: 'Titration Bench', zh: '精准滴定台' } },
      { id: 'reactor', kind: 'reactor', x: 0.56, y: 0.56, label: { es: 'Conducto Ácido HCl', en: 'HCl Coolant Duct', zh: '盐酸冷却管' } },
      { id: 'valve', kind: 'valve', x: 0.74, y: 0.68, label: { es: 'Válvula Drenaje', en: 'Drain Valve', zh: '中和排液阀' } },
      { id: 'sensors', kind: 'sensors', x: 0.88, y: 0.74, label: { es: 'Sonda de pH', en: 'Live pH Probe', zh: 'pH 监测台' } },
    ],
    availableElementIds: ['NaOH', 'NaHCO3', 'H2O', 'Na'],
    controls: [
      {
        id: 'dosageGrams',
        type: 'slider',
        label: { es: 'Dosis de Reactivo', en: 'Reagent Dosage', zh: '试剂投加剂量' },
        unit: 'g',
        min: 10,
        max: 140,
        step: 10,
        defaultValue: 80,
      },
    ],
    initialMeters: {
      temperatureC: 28,
      pressureAtm: 1.1,
      integrityPct: 100,
      ph: 1.2,
    },
    reactionMatrix: [
      {
        id: 'trap_na_acid',
        matchItems: ['Na'],
        isTrap: true,
        integrityDelta: -30,
        temperatureDelta: 95,
        setMeters: { ph: 1.0 },
        emotion: 'shocked',
        sound: 'ignition',
        visualEffect: 'explosion',
        feedback: {
          es: '¡Explosión ácida! El sodio puro reaccionó violentamente liberando hidrógeno inflamable y calor extremo.',
          en: 'Acid explosion! Pure sodium reacted violently, releasing flammable hydrogen gas and intense heat.',
          zh: '酸液爆炸！纯钠在盐酸中剧烈反应并释放大量易燃氢气与高温！',
        },
      },
      {
        id: 'trap_naoh_excess',
        matchItems: ['NaOH'],
        controlCheck: (controls, meters) => {
          const dose = Number(controls.dosageGrams ?? 0);
          return dose >= 70 || (meters.ph ?? 1.2) > 4.5;
        },
        isTrap: true,
        integrityDelta: -22,
        setMeters: { ph: 13.5 },
        emotion: 'sarcastic',
        sound: 'alarm',
        visualEffect: 'bubbles',
        feedback: {
          es: 'Pasamos de disolver metal con ácido a disolverlo con sosa cáustica (pH 13.5). Un empate técnico en destrucción.',
          en: 'We went from dissolving metal with acid to dissolving it with caustic soda (pH 13.5). A technical tie in destruction.',
          zh: '我们刚从酸腐蚀变成了强碱烧碱腐蚀 (pH 13.5)，毁灭程度打成平手。',
        },
      },
      {
        id: 'win_nahco3_exact',
        matchItems: ['NaHCO3'],
        controlCheck: (controls, meters) => {
          const dose = Number(controls.dosageGrams ?? 0);
          const currentPh = meters.ph ?? 1.2;
          const nextPh = currentPh + dose * 0.0725;
          return nextPh >= 6.8 && nextPh <= 7.25;
        },
        isWin: true,
        setMeters: { ph: 7.0, pressureAtm: 1.15 },
        emotion: 'happy',
        sound: 'victory',
        visualEffect: 'stabilize',
        feedback: {
          es: 'Neutralización perfecta (pH 7.0): el HCl y el NaHCO₃ formaron sal común (NaCl), agua (H₂O) y CO₂ controlado.',
          en: 'Perfect neutralization (pH 7.0): HCl and NaHCO₃ produced harmless salt (NaCl), water (H₂O), and gentle CO₂.',
          zh: '完美中和 (pH 7.0)！盐酸与碳酸氢钠生成了安全食盐 (NaCl)、水与温和气泡。',
        },
      },
      {
        id: 'win_naoh_exact',
        matchItems: ['NaOH'],
        controlCheck: (controls, meters) => {
          const dose = Number(controls.dosageGrams ?? 0);
          return (meters.ph ?? 1.2) < 4.5 && dose >= 40 && dose <= 60;
        },
        isWin: true,
        setMeters: { ph: 7.0 },
        emotion: 'happy',
        sound: 'victory',
        visualEffect: 'stabilize',
        feedback: {
          es: 'Titulación quirúrgica con NaOH: pH estabilizado exactamente en 7.0 formando NaCl y agua pura.',
          en: 'Surgical NaOH titration: pH stabilized right at 7.0, yielding NaCl and pure water.',
          zh: '氢氧化钠精准滴定成功：pH 精确稳定在 7.0，生成氯化钠与水。',
        },
      },
      {
        id: 'step_nahco3_progressive',
        matchItems: ['NaHCO3'],
        controlCheck: (controls, meters) => {
          const dose = Number(controls.dosageGrams ?? 0);
          const currentPh = meters.ph ?? 1.2;
          const nextPh = Math.min(8.3, Number((currentPh + dose * 0.0725).toFixed(1)));
          return nextPh < 6.8;
        },
        setMeters: { ph: 4.1 },
        emotion: 'neutral',
        sound: 'bubble',
        visualEffect: 'bubbles',
        feedback: {
          es: 'Titulación en curso: el pH subió a 4.1 con efervescencia segura de CO₂. Añade otra dosis suave de NaHCO₃ para llegar a 7.0.',
          en: 'Titration progressing: pH rose to 4.1 with safe CO₂ fizzing. Add another controlled dose of NaHCO₃ to reach 7.0.',
          zh: '滴定进行中：pH 升至 4.1 并产生安全气泡。继续投加适量碳酸氢钠即可到达 7.0。',
        },
      },
      {
        id: 'step_nahco3_over_slight',
        matchItems: ['NaHCO3'],
        controlCheck: (controls, meters) => {
          const dose = Number(controls.dosageGrams ?? 0);
          const currentPh = meters.ph ?? 1.2;
          return currentPh + dose * 0.0725 > 7.25;
        },
        isWin: true,
        setMeters: { ph: 7.1 },
        emotion: 'happy',
        sound: 'victory',
        visualEffect: 'stabilize',
        feedback: {
          es: '¡El efecto tampón del bicarbonato evitó un pico alcalino! El conducto se estabiliza en pH 7.1 seguro.',
          en: 'Bicarbonate buffering prevented an alkaline spike! The duct stabilizes safely at pH 7.1.',
          zh: '碳酸氢钠的缓冲效应避免了碱性过冲！管道安全稳定在 pH 7.1。',
        },
      },
      {
        id: 'trap_water_dilute',
        matchItems: ['H2O'],
        isTrap: false,
        integrityDelta: -10,
        setMeters: { ph: 1.5 },
        emotion: 'alert',
        sound: 'bubble',
        visualEffect: 'bubbles',
        feedback: {
          es: 'El agua destilada apenas diluyó el ácido (pH 1.5) y aumentó el volumen corrosivo. Usa una base neutralizante.',
          en: 'Distilled water barely diluted the acid (pH 1.5) while increasing corrosive volume. Use a neutralizing base.',
          zh: '纯水仅微弱稀释了酸液（pH 1.5）却增加了腐蚀液量，请使用中和碱剂。',
        },
      },
    ],
    defaultFailureFeedback: {
      es: 'El ácido sigue corroyendo la tubería. Titula con Bicarbonato de Sodio (NaHCO₃) o una dosis exacta de NaOH.',
      en: 'Acid continues eating the pipe. Titrate with Sodium Bicarbonate (NaHCO₃) or an exact dose of NaOH.',
      zh: '酸液仍在腐蚀管道，请使用碳酸氢钠或精确剂量的氢氧化钠进行中和。',
    },
    debriefing: {
      scientificPrinciple: {
        es: 'Al reaccionar un ácido (HCl) con una base o bicarbonato (NaHCO₃), los iones H⁺ y OH⁻ se neutralizan formando agua (H₂O) y una sal neutra (NaCl). El bicarbonato actúa como amortiguador evitando picos cáusticos.',
        en: 'When an acid (HCl) reacts with a base or bicarbonate (NaHCO₃), H⁺ and OH⁻ ions neutralize into water (H₂O) and neutral salt (NaCl). Bicarbonate buffers safely against caustic overshoot.',
        zh: '盐酸与碳酸氢钠反应时，氢离子被中和生成水、氯化钠以及可缓冲的二氧化碳，有效避免强碱过冲腐蚀。',
      },
      formula: 'HCl + NaHCO₃ → NaCl + H₂O + CO₂↑   |   pH = -log[H⁺]',
      closingDialogue: [
        {
          speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
          emotion: 'happy',
          text: {
            es: 'Conducto en pH neutro. Aunque el núcleo central acaba de disparar su temperatura a 1,450°C. Qué día tan tranquilo.',
            en: 'Duct at neutral pH. Though the central core just spiked to 1,450°C. What a peaceful shift.',
            zh: '管道已恢复中性。不过中央核心刚刚飙升到 1,450°C——真是“平静”的一天。',
          },
        },
      ],
    },
  },

  // =========================================================================
  // NIVEL 4: El Escudo Térmico del Núcleo
  // =========================================================================
  {
    id: 4,
    code: 'SEC-04',
    title: {
      es: 'El Escudo Térmico del Núcleo',
      en: 'The Core Thermal Shield',
      zh: '核心超高温热盾',
    },
    concept: {
      es: 'Conductividad Térmica, Aleaciones y Punto de Fusión',
      en: 'Thermal Conductivity, Alloys & Melting Points',
      zh: '导热性、耐火合金与熔点',
    },
    situation: {
      es: 'El núcleo magnético alcanzó 1,450°C. Debes sintetizar una placa aislante y refrigerante antes de que funda el soporte de aluminio (punto de fusión 660°C).',
      en: 'The magnetic core has reached 1,450°C. Synthesize an insulating refractory shield and cool it down before the aluminum mount (660°C melting point) liquefies.',
      zh: '磁约束核心已达 1,450°C！必须在 660°C 熔点的铝制支架熔化前合成耐火隔热层并安全降温。',
    },
    objectiveSummary: {
      es: 'Crea primero una matriz refractaria de Tungsteno (W) + Carbono (C) y luego circula Helio Líquido (He-L) hasta bajar a 300°C.',
      en: 'First craft a Tungsten (W) + Carbon (C) refractory barrier, then circulate Liquid Helium (He-L) to cool safely to 300°C.',
      zh: '先用钨 (W) 与碳 (C) 合成耐火隔热护盾，再循环液氦 (He-L) 将核心冷却至 300°C。',
    },
    targetConditionLabel: {
      es: 'Meta: Escudo W+C activo · ≤ 300°C',
      en: 'Target: W+C Shield active · ≤ 300°C',
      zh: '目标：W+C 护盾就位 · ≤ 300°C',
    },
    briefing: [
      {
        speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
        emotion: 'alert',
        text: {
          es: 'Alerta térmica: 1,450°C en el núcleo. No uses aluminio ni lances helio líquido a pelo sobre el metal ardiente o el choque térmico partirá la cámara.',
          en: 'Thermal alert: 1,450°C at the core. Do not mount aluminum and do not dump liquid helium directly onto glowing metal, or thermal shock will crack the chamber.',
          zh: '高温警报：核心 1,450°C！别用铝材，也千万别在没有护盾时直接浇注液氦，热震会震裂反应腔。',
        },
      },
    ],
    hints: [
      {
        es: 'Pista 1: El Tungsteno (W) funde a 3,422°C y combinado con Carbono (C) forma una cerámica refractaria ultrarresistente.',
        en: 'Hint 1: Tungsten (W) melts at 3,422°C; bonded with Carbon (C) it forms an ultra-tough refractory barrier.',
        zh: '提示 1：钨 (W) 熔点高达 3,422°C，与碳 (C) 结合可形成超耐高温碳化钨隔热屏障。',
      },
      {
        es: 'Pista 2: Primero combina W + C para instalar el escudo, y luego aplica Helio Líquido (He-L) (o combina los tres a la vez).',
        en: 'Hint 2: First combine W + C to install the shield, then circulate Liquid Helium (He-L) (or combine all three).',
        zh: '提示 2：先组合 W + C 安装护盾，再运行液氦 (He-L) 冷却（也可三者同时执行）。',
      },
    ],
    stations: [
      { id: 'storage', kind: 'storage', x: 0.14, y: 0.73, label: { es: 'Aleaciones & Cryo', en: 'Alloys & Cryo', zh: '耐火材料库' } },
      { id: 'synthesis', kind: 'synthesis', x: 0.34, y: 0.64, label: { es: 'Forja Refractaria', en: 'Refractory Forge', zh: '耐火合成台' } },
      { id: 'reactor', kind: 'reactor', x: 0.55, y: 0.56, label: { es: 'Núcleo 1,450°C', en: '1,450°C Core', zh: '1,450°C 核心' } },
      { id: 'valve', kind: 'valve', x: 0.75, y: 0.65, label: { es: 'Bucle Helio He-L', en: 'He-L Cryo Loop', zh: '液氦冷却阀' } },
      { id: 'sensors', kind: 'sensors', x: 0.89, y: 0.75, label: { es: 'Pirómetro Térmico', en: 'Thermal Pyrometer', zh: '高温测温台' } },
    ],
    availableElementIds: ['W', 'Al', 'C', 'HeL', 'Si'],
    controls: [],
    initialMeters: {
      temperatureC: 1450,
      pressureAtm: 1.4,
      integrityPct: 100,
      shieldInstalled: false,
    },
    reactionMatrix: [
      {
        id: 'trap_al_melt',
        matchItems: ['Al'],
        isTrap: true,
        integrityDelta: -25,
        emotion: 'sarcastic',
        sound: 'alarm',
        visualEffect: 'melt',
        feedback: {
          es: 'El aluminio funde a 660°C. Acabas de fabricar un charco brillante muy caro.',
          en: 'Aluminum melts at 660°C. You just manufactured a very expensive shiny puddle.',
          zh: '铝在 660°C 就会熔化。你刚刚制造了一摊非常昂贵的闪亮金属液。',
        },
      },
      {
        id: 'trap_thermal_shock',
        matchItems: ['HeL'],
        controlCheck: (_controls, meters) => !Boolean(meters.shieldInstalled),
        isTrap: true,
        integrityDelta: -30,
        temperatureDelta: -200,
        emotion: 'shocked',
        sound: 'freeze',
        visualEffect: 'explosion',
        feedback: {
          es: '¡Choque térmico! Aplicar Helio Líquido (-269°C) directo sobre el núcleo a 1,450°C sin barrera refractaria agrietó la cámara.',
          en: 'Thermal shock! Pouring Liquid Helium (-269°C) straight onto a 1,450°C core without a refractory barrier fractured the chamber.',
          zh: '严重热震！在毫无隔热护盾下将 -269°C 液氦直接浇在 1,450°C 核心上，导致反应腔开裂！',
        },
      },
      {
        id: 'win_combined_shield_cool',
        matchItems: ['W', 'C', 'HeL'],
        isWin: true,
        setMeters: { temperatureC: 300, shieldInstalled: true, pressureAtm: 1.0 },
        emotion: 'happy',
        sound: 'victory',
        visualEffect: 'stabilize',
        feedback: {
          es: 'Escudo refractario de Carburo de Tungsteno (W+C) sintetizado y circuito criogénico de Helio Líquido activo. Núcleo enfriado a 300°C sin choque térmico.',
          en: 'Tungsten Carbide (W+C) refractory shield synthesized and Liquid Helium loop active. Core cooled safely to 300°C.',
          zh: '碳化钨 (W+C) 耐火护盾合成完毕，液氦冷却回路同步启动，核心安全降温至 300°C！',
        },
      },
      {
        id: 'step_install_shield',
        matchItems: ['W', 'C'],
        matchExact: true,
        setMeters: { shieldInstalled: true, temperatureC: 1180 },
        emotion: 'neutral',
        sound: 'click',
        visualEffect: 'stabilize',
        feedback: {
          es: 'Escudo refractario W+C instalado (soporta >3,000°C). Ahora circula Helio Líquido (He-L) por el circuito secundario para bajar a 300°C.',
          en: 'W+C refractory shield installed (rated >3,000°C). Now circulate Liquid Helium (He-L) through the secondary loop to drop to 300°C.',
          zh: 'W+C 耐火护盾已就位（耐温 >3,000°C）。现在请注入液氦 (He-L) 通过二级回路降温至 300°C。',
        },
      },
      {
        id: 'win_cool_with_shield',
        matchItems: ['HeL'],
        controlCheck: (_controls, meters) => Boolean(meters.shieldInstalled),
        isWin: true,
        setMeters: { temperatureC: 300, pressureAtm: 1.0 },
        emotion: 'happy',
        sound: 'victory',
        visualEffect: 'stabilize',
        feedback: {
          es: 'Transferencia de calor estable: el Helio Líquido absorbió el exceso térmico tras la barrera W+C bajando el núcleo a 300°C.',
          en: 'Stable heat transfer: Liquid Helium absorbed excess thermal load behind the W+C shield, cooling the core to 300°C.',
          zh: '热传导稳定：液氦隔着 W+C 护盾安全带走多余热量，核心稳定在 300°C！',
        },
      },
      {
        id: 'trap_si_alone',
        matchItems: ['Si'],
        isTrap: false,
        integrityDelta: -15,
        emotion: 'alert',
        sound: 'alarm',
        visualEffect: 'melt',
        feedback: {
          es: 'El silicio funde a 1,414°C, justo por debajo de los 1,450°C actuales del núcleo. Necesitas Tungsteno (W) + Carbono (C).',
          en: 'Silicon melts at 1,414°C—just below the current 1,450°C core temperature. You need Tungsten (W) + Carbon (C).',
          zh: '硅的熔点为 1,414°C，略低于当前 1,450°C 的核心温度。你需要钨 (W) + 碳 (C)。',
        },
      },
    ],
    defaultFailureFeedback: {
      es: 'Necesitas primero una matriz refractaria capaz de resistir 1,450°C (Tungsteno + Carbono) antes de refrigerar con Helio Líquido.',
      en: 'You first need a refractory matrix capable of surviving 1,450°C (Tungsten + Carbon) before cooling with Liquid Helium.',
      zh: '必须先合成能承受 1,450°C 的耐火屏障（钨 + 碳），再循环液氦冷却。',
    },
    debriefing: {
      scientificPrinciple: {
        es: 'El Tungsteno tiene el punto de fusión más alto entre los metales puros (3,422°C), y unido al Carbono forma carburo refractario. Interponer esta barrera permite disipar calor hacia el Helio Líquido gradualmente sin fracturar la estructura por choque térmico.',
        en: 'Tungsten has the highest melting point of pure metals (3,422°C), and bonded with Carbon forms a tough refractory barrier, allowing Liquid Helium to extract heat gradually without thermal shock.',
        zh: '钨拥有纯金属中最高的熔点（3,422°C），与碳结合形成耐火碳化钨，使液氦能在无热震破裂的前提下安全导出热量。',
      },
      formula: 'T_fusión(Al) = 660°C < 1,450°C < T_fusión(W) = 3,422°C',
      closingDialogue: [
        {
          speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
          emotion: 'happy',
          text: {
            es: 'Núcleo a 300°C y sin charcos de aluminio caro. Solo falta encender el Portal de Contención en el Sector 5.',
            en: 'Core at 300°C and zero expensive aluminum puddles. One last step: igniting the Containment Portal in Sector 5.',
            zh: '核心已降至 300°C，没有浪费一滴昂贵的铝液。只剩最后一关：点燃第 5 扇区的收容传送门！',
          },
        },
      ],
    },
  },

  // =========================================================================
  // NIVEL 5: Ignición Controlada: El Portal de Contención
  // =========================================================================
  {
    id: 5,
    code: 'SEC-05',
    title: {
      es: 'Ignición Controlada: El Portal de Contención',
      en: 'Controlled Ignition: Containment Portal',
      zh: '受控点火：收容传送门',
    },
    concept: {
      es: 'Combustión Limpia, Catalizadores y Estequiometría',
      en: 'Clean Combustion, Catalysts & Stoichiometry',
      zh: '清洁能源、催化剂与化学计量比',
    },
    situation: {
      es: 'Crisis final del Sector 9. Para reiniciar el generador principal y abrir el ascensor a la superficie necesitas generar un pulso de energía limpio sin emisiones tóxicas en sala cerrada.',
      en: 'Final Sector 9 crisis. Restart the main generator and surface elevator by producing a clean energy pulse with zero toxic emissions inside a sealed room.',
      zh: '九号扇区最终危机！必须在不产生有毒废气的密闭环境中产生清洁电能脉冲，重启主发电机与地面电梯。',
    },
    objectiveSummary: {
      es: 'Combina Hidrógeno (H₂) y Oxígeno (O₂) en proporción 2:1 a través del Catalizador de Platino (Pt) y activa la Chispa de Ignición.',
      en: 'Combine Hydrogen (H₂) and Oxygen (O₂) in a 2:1 stoichiometric ratio across the Platinum (Pt) catalyst with the Ignition Spark.',
      zh: '按 2:1 化学计量比将氢气 (H₂) 与氧气 (O₂) 通入铂 (Pt) 催化剂，并触发点火电火花。',
    },
    targetConditionLabel: {
      es: 'Meta: 2 H₂ : 1 O₂ + Pt + Chispa · 0 ppm CO',
      en: 'Target: 2 H₂ : 1 O₂ + Pt + Spark · 0 ppm CO',
      zh: '目标：2 H₂ : 1 O₂ + Pt + 点火 · 零一氧化碳',
    },
    briefing: [
      {
        speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
        emotion: 'neutral',
        text: {
          es: 'Último tramo. Estamos sellados herméticamente: si quemas hidrocarburos fósiles nos intoxicaremos, y si detonas hidrógeno sin catalizador volaremos el ascensor.',
          en: 'Final stretch. We are hermetically sealed: burn fossil fuel and we suffocate in CO; detonate hydrogen without a catalyst and we blow up the elevator.',
          zh: '最后一步了！这里完全密封：烧化石燃料会一氧化碳中毒，无催化引爆氢气会炸毁电梯。',
        },
      },
    ],
    hints: [
      {
        es: 'Pista 1: El Metano (CH₄) genera CO₂ y Monóxido de Carbono (CO) mortal en un recinto cerrado.',
        en: 'Hint 1: Methane (CH₄) emits CO₂ and lethal Carbon Monoxide (CO) inside a sealed bunker.',
        zh: '提示 1：甲烷 (CH₄) 在密闭地下室燃烧会释放剧毒一氧化碳。',
      },
      {
        es: 'Pista 2: Una celda de combustible limpia sigue la ecuación 2H₂ + O₂ → 2H₂O usando Platino (Pt) como catalizador.',
        en: 'Hint 2: A clean fuel cell follows 2H₂ + O₂ → 2H₂O using Platinum (Pt) as a catalyst.',
        zh: '提示 2：清洁氢燃料电池遵循 2H₂ + O₂ → 2H₂O，且需要铂 (Pt) 作为催化剂。',
      },
      {
        es: 'Pista 3: Selecciona H + O₂ + Pt + Chispa y ajusta la proporción a 2 mol de H₂ por 1 mol de O₂ (o 4:2).',
        en: 'Hint 3: Select H + O₂ + Pt + Ignition Spark, and set stoichiometry to 2 mol H₂ : 1 mol O₂ (or 4:2).',
        zh: '提示 3：选择 H + O₂ + Pt + 点火电火花，并将比例设为 2 mol H₂ : 1 mol O₂。',
      },
    ],
    stations: [
      { id: 'storage', kind: 'storage', x: 0.14, y: 0.72, label: { es: 'Depósito H₂ / O₂', en: 'H₂ / O₂ Tanks', zh: '氢氧燃料库' } },
      { id: 'synthesis', kind: 'synthesis', x: 0.35, y: 0.64, label: { es: 'Celda Catalítica Pt', en: 'Pt Fuel Cell', zh: '铂催化合成台' } },
      { id: 'reactor', kind: 'reactor', x: 0.56, y: 0.56, label: { es: 'Portal Contención', en: 'Containment Portal', zh: '收容传送核心' } },
      { id: 'valve', kind: 'valve', x: 0.74, y: 0.66, label: { es: 'Bus Eléctrico', en: 'Power Bus Valve', zh: '能量输出阀' } },
      { id: 'sensors', kind: 'sensors', x: 0.88, y: 0.75, label: { es: 'Sensor CO & kW', en: 'CO & kW Console', zh: '气体与功率台' } },
    ],
    availableElementIds: ['H', 'O', 'CH4', 'Pt', 'IGNITION_SPARK'],
    controls: [
      {
        id: 'h2Ratio',
        type: 'slider',
        label: { es: 'Moles de Hidrógeno (H₂)', en: 'Hydrogen (H₂) Moles', zh: '氢气 (H₂) 摩尔数' },
        unit: 'mol',
        min: 1,
        max: 4,
        step: 1,
        defaultValue: 2,
      },
      {
        id: 'o2Ratio',
        type: 'slider',
        label: { es: 'Moles de Oxígeno (O₂)', en: 'Oxygen (O₂) Moles', zh: '氧气 (O₂) 摩尔数' },
        unit: 'mol',
        min: 1,
        max: 4,
        step: 1,
        defaultValue: 1,
      },
    ],
    initialMeters: {
      temperatureC: 35,
      pressureAtm: 1.0,
      integrityPct: 100,
      powerOutputKw: 0,
      coPpm: 0,
    },
    reactionMatrix: [
      {
        id: 'trap_methane_co',
        matchItems: ['CH4'],
        isTrap: true,
        integrityDelta: -30,
        setMeters: { coPpm: 450, temperatureC: 110 },
        emotion: 'sarcastic',
        sound: 'alarm',
        visualEffect: 'smoke',
        feedback: {
          es: 'Combustión fósil en un búnker sellado. Si no nos mata el reactor, lo hará el aire.',
          en: 'Fossil combustion in a sealed bunker. If the reactor does not kill us, the air will.',
          zh: '在密封地堡里烧化石燃料？就算反应堆不炸死我们，空气也把我们毒死了。',
        },
      },
      {
        id: 'win_clean_fuel_cell',
        matchItems: ['H', 'O', 'Pt', 'IGNITION_SPARK'],
        controlCheck: (controls) => {
          const h2 = Number(controls.h2Ratio ?? 0);
          const o2 = Number(controls.o2Ratio ?? 0);
          return o2 > 0 && h2 === o2 * 2;
        },
        isWin: true,
        setMeters: { powerOutputKw: 950, coPpm: 0, temperatureC: 68, pressureAtm: 1.0 },
        emotion: 'happy',
        sound: 'victory',
        visualEffect: 'stabilize',
        feedback: {
          es: '¡Celda de combustible limpia activada! 2H₂ + O₂ sobre Platino generó 950 kW dejando únicamente agua pura (H₂O). ¡Portal de Contención estabilizado!',
          en: 'Clean fuel cell ignited! 2H₂ + O₂ over Platinum yielded 950 kW with pure water (H₂O) as the sole byproduct. Containment Portal stabilized!',
          zh: '清洁氢燃料电池启动成功！2H₂ + O₂ 在铂催化下输出 950 kW 电能，唯一副产物只有纯水。零号核心已全面稳定！',
        },
      },
      {
        id: 'trap_h2_o2_no_pt',
        matchItems: ['H', 'O', 'IGNITION_SPARK'],
        controlCheck: () => true,
        isTrap: true,
        integrityDelta: -30,
        temperatureDelta: 140,
        pressureDelta: 0.9,
        emotion: 'shocked',
        sound: 'ignition',
        visualEffect: 'explosion',
        feedback: {
          es: '¡Detonación descontrolada! Encender H₂ + O₂ sin el Catalizador de Platino (Pt) o fuera de la proporción 2:1 libera energía explosiva.',
          en: 'Uncontrolled detonation! Igniting H₂ + O₂ without the Platinum (Pt) catalyst or outside 2:1 stoichiometry triggers a blast.',
          zh: '失控爆燃！缺少铂催化剂 (Pt) 或比例非 2:1 时直接点燃氢氧混合气会引发猛烈爆炸！',
        },
      },
    ],
    defaultFailureFeedback: {
      es: 'Para arrancar la celda limpia necesitas Hidrógeno (H₂) + Oxígeno (O₂) en proporción 2:1, Catalizador de Platino (Pt) y Chispa de Ignición.',
      en: 'To start the clean fuel cell, combine Hydrogen (H₂) + Oxygen (O₂) at a 2:1 ratio with Platinum (Pt) catalyst and the Ignition Spark.',
      zh: '启动清洁电池需要：2:1 的氢气与氧气、铂催化剂 (Pt) 以及点火电火花。',
    },
    debriefing: {
      scientificPrinciple: {
        es: 'La reacción estequiométrica 2H₂ + O₂ → 2H₂O catalizada por Platino (Pt) convierte energía química directamente en electricidad con cero emisiones de carbono: su único subproducto es agua pura.',
        en: 'The stoichiometric reaction 2H₂ + O₂ → 2H₂O catalyzed by Platinum (Pt) converts chemical energy into electricity with zero carbon emissions—producing only pure water.',
        zh: '在铂 (Pt) 催化下，按 2:1 计量比进行的 2H₂ + O₂ → 2H₂O 反应将化学能高效转化为电能，零碳排放，唯一产物仅为纯水。',
      },
      formula: '2H₂ + O₂ —(Pt)→ 2H₂O + Energía Eléctrica (0 CO₂)',
      closingDialogue: [
        {
          speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
          emotion: 'happy',
          text: {
            es: 'Energía al 100%, cero monóxido de carbono y ascensor a la superficie operativo. Has salvado el Sector 9, alquimista cuántico.',
            en: 'Power at 100%, zero carbon monoxide, and surface elevator operational. You saved Sector 9, quantum alchemist.',
            zh: '发电功率 100%，零一氧化碳排放，地面电梯恢复通行。你拯救了九号扇区，量子炼金师！',
          },
        },
      ],
    },
  },

  // =========================================================================
  // NIVEL 6: El Circuito de los Cristales Conductores
  // =========================================================================
  {
    id: 6,
    code: 'SEC-06',
    title: {
      es: 'El Circuito de los Cristales Conductores',
      en: 'Circuit of the Conductive Crystals',
      zh: '导电晶体能量桥',
    },
    concept: {
      es: 'Conductividad Eléctrica, Semiconductores y Aislantes',
      en: 'Electrical Conductivity, Semiconductors & Insulators',
      zh: '电导率、半导体与绝缘体',
    },
    situation: {
      es: 'Un pulso electromagnético quemó el puente de energía hacia el laboratorio de óptica. Debes reconstruir el flujo sin fundir los capacitores.',
      en: 'An electromagnetic pulse fried the power bridge to the optics lab. Rebuild current flow without blowing the delicate capacitors.',
      zh: '电磁脉冲烧毁了通往光学实验室的能量桥。必须在避免电容烧毁的前提下重建稳定电流。',
    },
    objectiveSummary: {
      es: 'Combina Silicio (Si) como semiconductor regulador con Cobre (Cu) u Oro (Au) y ajusta el Regulador de Voltaje a 12–24 V.',
      en: 'Combine Silicon (Si) semiconductor regulation with Copper (Cu) or Gold (Au) and tune the Voltage Regulator to 12–24 V.',
      zh: '将半导体硅 (Si) 与铜 (Cu) 或金 (Au) 组合，并开启稳压器至 12–24 V 安全区间。',
    },
    targetConditionLabel: {
      es: 'Meta: Si + Cu/Au + Regulador · 12–24 V',
      en: 'Target: Si + Cu/Au + Regulator · 12–24 V',
      zh: '目标：Si + Cu/Au + 稳压器 · 12–24 V',
    },
    briefing: [
      {
        speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
        emotion: 'alert',
        text: {
          es: 'El puente eléctrico del Sector Óptico está abierto. Si pasas alto voltaje por un metal puro sin semiconductor, los capacitores explotarán como palomitas.',
          en: 'The Optics Sector power bridge is severed. Push raw voltage through a pure metal without a semiconductor and the capacitors will pop like popcorn.',
          zh: '光学扇区的电力桥断开了。如果不用半导体稳压就直接通过金属导电，电容器会像爆米花一样炸裂。',
        },
      },
    ],
    hints: [
      {
        es: 'Pista 1: El Azufre (S) es un aislante eléctrico: no dejará pasar ni un electrón.',
        en: 'Hint 1: Sulfur (S) is an electrical insulator—it blocks electrons completely.',
        zh: '提示 1：硫 (S) 是绝缘体，完全无法导电。',
      },
      {
        es: 'Pista 2: El Silicio (Si) es un semiconductor capaz de modular la corriente cuando trabaja junto a Cobre (Cu) u Oro (Au).',
        en: 'Hint 2: Silicon (Si) is a semiconductor that modulates current when paired with Copper (Cu) or Gold (Au).',
        zh: '提示 2：硅 (Si) 是半导体，与铜 (Cu) 或金 (Au) 搭配可平滑调节电流。',
      },
      {
        es: 'Pista 3: Selecciona Si + Cu (o Au) + Regulador de Voltaje y ajusta el voltaje entre 12 V y 24 V.',
        en: 'Hint 3: Select Si + Cu (or Au) + Voltage Regulator and set voltage between 12 V and 24 V.',
        zh: '提示 3：选择 Si + Cu（或 Au）+ 稳压器，并将电压调至 12–24 V。',
      },
    ],
    stations: [
      { id: 'storage', kind: 'storage', x: 0.14, y: 0.72, label: { es: 'Depósito Cristales', en: 'Crystal Vault', zh: '晶体材料库' } },
      { id: 'synthesis', kind: 'synthesis', x: 0.35, y: 0.63, label: { es: 'Mesa de Circuitos', en: 'Circuit Bench', zh: '电路焊接台' } },
      { id: 'reactor', kind: 'reactor', x: 0.56, y: 0.56, label: { es: 'Puente Capacitores', en: 'Capacitor Bridge', zh: '电容能量桥' } },
      { id: 'valve', kind: 'valve', x: 0.74, y: 0.66, label: { es: 'Relé de Voltaje', en: 'Voltage Relay', zh: '稳压继电器' } },
      { id: 'sensors', kind: 'sensors', x: 0.88, y: 0.75, label: { es: 'Osciloscopio', en: 'Oscilloscope', zh: '示波器台' } },
    ],
    availableElementIds: ['Cu', 'Si', 'S', 'Au', 'VOLTAGE_REGULATOR'],
    controls: [
      {
        id: 'targetVoltage',
        type: 'slider',
        label: { es: 'Tensión del Puente', en: 'Bridge Voltage', zh: '桥接输出电压' },
        unit: 'V',
        min: 5,
        max: 48,
        step: 1,
        defaultValue: 18,
      },
    ],
    initialMeters: {
      temperatureC: 32,
      pressureAtm: 1.0,
      integrityPct: 100,
      voltageV: 0,
      powerOutputKw: 0,
      circuitStable: false,
    },
    reactionMatrix: [
      {
        id: 'trap_sulfur_insulator',
        matchItems: ['S'],
        isTrap: true,
        integrityDelta: -10,
        emotion: 'sarcastic',
        sound: 'alarm',
        visualEffect: 'smoke',
        feedback: {
          es: 'El Azufre (S) es un aislante eléctrico: sus electrones están fuertemente ligados y bloquea por completo la corriente.',
          en: 'Sulfur (S) is an electrical insulator: tightly bound electrons block current flow completely.',
          zh: '硫 (S) 是绝缘体，价电子被紧紧束缚，电流完全无法通过！',
        },
      },
      {
        id: 'trap_copper_overvoltage',
        matchItems: ['Cu'],
        controlCheck: (controls, _m) => Number(controls.targetVoltage ?? 18) > 24,
        isTrap: true,
        integrityDelta: -25,
        temperatureDelta: 60,
        emotion: 'shocked',
        sound: 'zap',
        visualEffect: 'spark',
        feedback: {
          es: '¡Sobrecarga en el relé! Pasar más de 24 V directo por el Cobre quemó un capacitor auxiliar.',
          en: 'Relay overload! Pushing over 24 V straight through Copper fried an auxiliary capacitor.',
          zh: '继电器过载！超过 24 V 的电压直接冲过铜线，烧毁了辅助电容！',
        },
      },
      {
        id: 'win_semiconductor_cu',
        matchItems: ['Si', 'Cu', 'VOLTAGE_REGULATOR'],
        controlCheck: (controls) => {
          const v = Number(controls.targetVoltage ?? 0);
          return v >= 12 && v <= 24;
        },
        isWin: true,
        setMeters: { voltageV: 18, powerOutputKw: 480, circuitStable: true, temperatureC: 26 },
        emotion: 'happy',
        sound: 'victory',
        visualEffect: 'stabilize',
        feedback: {
          es: '¡Puente reconstruido! El Silicio dopado reguló la corriente sobre el Cobre a tensión estable sin dañar los capacitores.',
          en: 'Bridge restored! Doped Silicon regulated current across Copper at steady voltage with zero capacitor damage.',
          zh: '能量桥重建成功！硅半导体精准调节了铜导线电流，电容组安全恢复供电！',
        },
      },
      {
        id: 'win_semiconductor_au',
        matchItems: ['Si', 'Au', 'VOLTAGE_REGULATOR'],
        controlCheck: (controls) => {
          const v = Number(controls.targetVoltage ?? 0);
          return v >= 12 && v <= 24;
        },
        isWin: true,
        setMeters: { voltageV: 18, powerOutputKw: 520, circuitStable: true, temperatureC: 25 },
        emotion: 'happy',
        sound: 'victory',
        visualEffect: 'stabilize',
        feedback: {
          es: '¡Conductividad óptima! Oro inoxidable + Silicio semiconductor + Regulador lograron flujo cuántico limpio.',
          en: 'Optimal conductivity! Non-oxidizing Gold + Silicon semiconductor + Regulator achieved clean quantum flow.',
          zh: '极佳导电性能！黄金触点配合硅半导体与稳压器，实现零损耗稳压传输！',
        },
      },
      {
        id: 'trap_metal_without_si',
        matchItems: ['Cu'],
        controlCheck: () => true,
        isTrap: true,
        integrityDelta: -22,
        temperatureDelta: 45,
        emotion: 'alert',
        sound: 'zap',
        visualEffect: 'spark',
        feedback: {
          es: 'El Cobre conduce demasiado rápido sin un semiconductor (Si) ni Regulador de Voltaje. ¡Chispazo en el relé!',
          en: 'Copper conducts surging current too fast without Silicon (Si) and a Voltage Regulator. Relay arc!',
          zh: '缺少硅半导体和稳压器限流，纯铜导体引发了继电器电弧火花！',
        },
      },
      {
        id: 'trap_au_without_si',
        matchItems: ['Au'],
        controlCheck: () => true,
        isTrap: true,
        integrityDelta: -22,
        temperatureDelta: 45,
        emotion: 'alert',
        sound: 'zap',
        visualEffect: 'spark',
        feedback: {
          es: 'Incluso el Oro necesita el semiconductor de Silicio (Si) y el Regulador para proteger los capacitores.',
          en: 'Even Gold requires Silicon (Si) semiconductor control and the Regulator to shield capacitors.',
          zh: '即便是黄金导线也需要硅半导体和稳压器控制才能保护光学电容。',
        },
      },
    ],
    defaultFailureFeedback: {
      es: 'El puente sigue caído. Combina Silicio (Si) + Cobre (Cu) u Oro (Au) + Regulador de Voltaje en el rango 12–24 V.',
      en: 'Power bridge still offline. Combine Silicon (Si) + Copper (Cu) or Gold (Au) + Voltage Regulator within 12–24 V.',
      zh: '电力桥尚未接通，请组合硅 (Si) + 铜/金 + 稳压器，并设定在 12–24 V。',
    },
    debriefing: {
      scientificPrinciple: {
        es: 'Los metales (Cu, Au) tienen electrones libres y conducen fácilmente; los aislantes (S) bloquean la corriente; y los semiconductores (Si) permiten controlar y modular el flujo eléctrico de forma segura.',
        en: 'Metals (Cu, Au) have free electrons and conduct readily; insulators (S) block current; and semiconductors (Si) precisely modulate and switch electrical flow.',
        zh: '金属（铜、金）拥有自由电子易于导电；绝缘体（硫）阻断电流；而半导体（硅）能够精确调制电流以保护精密器件。',
      },
      formula: 'V = I · R   |   σ(Cu) >> σ(Si) >> σ(S)',
      closingDialogue: [
        {
          speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
          emotion: 'happy',
          text: {
            es: 'Energía estable en el laboratorio de óptica. Ahora pasemos a la bóveda biológica antes de que las células del Dr. Vance colapsen.',
            en: 'Optics lab power nominal. Let’s head to the bio-vault before Dr. Vance’s cell cultures collapse.',
            zh: '光学实验室供电稳定了！接下来去生物培养库，万斯博士的细胞培养液快撑不住了。',
          },
        },
      ],
    },
  },

  // =========================================================================
  // NIVEL 7: La Bóveda de Presión Osmótica
  // =========================================================================
  {
    id: 7,
    code: 'SEC-07',
    title: {
      es: 'La Bóveda de Presión Osmótica',
      en: 'The Osmotic Pressure Vault',
      zh: '渗透压生物培养库',
    },
    concept: {
      es: 'Ósmosis, Soluciones Hipotónicas, Isotónicas e Hipertónicas',
      en: 'Osmosis, Hypotonic, Isotonic & Hypertonic Solutions',
      zh: '渗透作用、低渗/等渗/高渗溶液',
    },
    situation: {
      es: 'El tanque biológico de cultivo celular del Dr. Vance está colapsando porque las células se están deshidratando en una solución hipersalina (3.6%).',
      en: 'Dr. Vance’s cellular culture tank is failing as cells shrivel inside a hypersaline (3.6%) hypertonic bath.',
      zh: '万斯博士的细胞培养罐正在崩溃——在高渗盐溶液（3.6%）中，细胞正不断脱水皱缩。',
    },
    objectiveSummary: {
      es: 'Usa Agua Pura (H₂O) + Glucosa (C₆H₁₂O₆) con la Membrana Semipermeable y Sensor de Osmolaridad ajustando la concentración isotónica exacta (0.9%).',
      en: 'Balance with Pure Water (H₂O) + Glucose (C₆H₁₂O₆) through the Semipermeable Membrane and Osmolarity Sensor to reach isotonic 0.9%.',
      zh: '结合纯水 (H₂O)、葡萄糖 (C₆H₁₂O₆)、半透膜与渗透压传感器，将浓度精确调至等渗 0.9%。',
    },
    targetConditionLabel: {
      es: 'Meta: Solución Isotónica 0.9% · Membrana activa',
      en: 'Target: Isotonic 0.9% · Membrane active',
      zh: '目标：等渗浓度 0.9% · 半透膜就位',
    },
    briefing: [
      {
        speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
        emotion: 'alert',
        text: {
          es: 'Las células están sufriendo crenación por ósmosis hipertónica (3.6%). Si viertes agua pura de golpe sin membrana ni control, estallarán por lisis.',
          en: 'Cells are shriveling from hypertonic osmosis (3.6%). Dump pure water all at once without membrane control and they will burst from lysis.',
          zh: '高渗溶液导致细胞严重脱水皱缩。但若不加半透膜直接狂灌纯水，细胞又会因低渗吸水胀破！',
        },
      },
    ],
    hints: [
      {
        es: 'Pista 1: Añadir más Cloruro de Sodio (NaCl) empeora la hipertensión osmótica y deshidrata aún más las células.',
        en: 'Hint 1: Adding more Sodium Chloride (NaCl) worsens hypertonic dehydration.',
        zh: '提示 1：继续加氯化钠 (NaCl) 只会让高渗脱水雪上加霜。',
      },
      {
        es: 'Pista 2: La concentración isotónica fisiológica exacta es 0.9% (equilibrio entre agua y solutos).',
        en: 'Hint 2: Physiological isotonic concentration is exactly 0.9% solute-to-water balance.',
        zh: '提示 2：细胞生理等渗平衡点是精确的 0.9% 浓度。',
      },
      {
        es: 'Pista 3: Selecciona H₂O + Glucosa (C₆H₁₂O₆) + Membrana Semipermeable + Sensor de Osmolaridad con el deslizador en 0.9%.',
        en: 'Hint 3: Select H₂O + Glucose (C₆H₁₂O₆) + Semipermeable Membrane + Osmolarity Sensor with slider at 0.9%.',
        zh: '提示 3：选择 H₂O + 葡萄糖 + 半透膜 + 渗透压传感器，并将目标浓度滑块设为 0.9%。',
      },
    ],
    stations: [
      { id: 'storage', kind: 'storage', x: 0.14, y: 0.72, label: { es: 'Soluciones H₂O/Sal', en: 'Fluids & Solutes', zh: '溶液试剂库' } },
      { id: 'synthesis', kind: 'synthesis', x: 0.34, y: 0.64, label: { es: 'Mezclador Isotónico', en: 'Isotonic Mixer', zh: '等渗配比台' } },
      { id: 'reactor', kind: 'reactor', x: 0.55, y: 0.55, label: { es: 'Tanque Celular', en: 'Cell Bio-Tank', zh: '细胞培养主罐' } },
      { id: 'valve', kind: 'valve', x: 0.74, y: 0.66, label: { es: 'Membrana Osmótica', en: 'Osmotic Membrane', zh: '半透膜过滤阀' } },
      { id: 'sensors', kind: 'sensors', x: 0.88, y: 0.75, label: { es: 'Sensor Osmolaridad', en: 'Osmolarity Monitor', zh: '渗透压监测台' } },
    ],
    availableElementIds: ['H2O', 'NaCl', 'C6H12O6', 'SEMIPERMEABLE_MEMBRANE', 'OSMOLARITY_SENSOR'],
    controls: [
      {
        id: 'osmolarityTarget',
        type: 'slider',
        label: { es: 'Concentración Objetivo', en: 'Target Concentration', zh: '目标溶液浓度' },
        unit: '%',
        min: 0.0,
        max: 3.6,
        step: 0.1,
        defaultValue: 0.9,
      },
    ],
    initialMeters: {
      temperatureC: 37,
      pressureAtm: 1.0,
      integrityPct: 100,
      osmolarityPct: 3.6,
    },
    reactionMatrix: [
      {
        id: 'trap_more_nacl',
        matchItems: ['NaCl'],
        controlCheck: (controls) => Number(controls.osmolarityTarget ?? 0.9) > 1.2 || !controls,
        isTrap: true,
        integrityDelta: -22,
        setMeters: { osmolarityPct: 4.5 },
        emotion: 'sarcastic',
        sound: 'alarm',
        visualEffect: 'smoke',
        feedback: {
          es: '¡Ósmosis hipertónica extrema! Añadir más sal (NaCl) extrajo el agua de las células hasta arrugarlas por completo.',
          en: 'Extreme hypertonic shock! Adding more NaCl pulled water straight out of the cells.',
          zh: '极度高渗脱水！追加氯化钠把细胞里的水分彻底抽干了！',
        },
      },
      {
        id: 'trap_pure_water_lysis',
        matchItems: ['H2O'],
        matchExact: true,
        isTrap: true,
        integrityDelta: -25,
        setMeters: { osmolarityPct: 0.1 },
        emotion: 'shocked',
        sound: 'bubble',
        visualEffect: 'explosion',
        feedback: {
          es: '¡Lisis celular! Inyectar agua pura (H₂O) de golpe sin membrana ni solutos creó una solución hipotónica y las células estallaron.',
          en: 'Cellular lysis! Dumping pure water alone created a hypotonic surge that burst the cells.',
          zh: '细胞胀破（溶血）！未加半透膜和溶质直接灌入纯水，低渗吸水导致细胞破裂！',
        },
      },
      {
        id: 'win_isotonic_glucose',
        matchItems: ['H2O', 'C6H12O6', 'SEMIPERMEABLE_MEMBRANE', 'OSMOLARITY_SENSOR'],
        controlCheck: (controls) => {
          const c = Number(controls.osmolarityTarget ?? 0);
          return c >= 0.8 && c <= 1.0;
        },
        isWin: true,
        setMeters: { osmolarityPct: 0.9, pressureAtm: 1.0, temperatureC: 37 },
        emotion: 'happy',
        sound: 'victory',
        visualEffect: 'stabilize',
        feedback: {
          es: '¡Equilibrio isotónico (0.9%) alcanzado! El flujo neto de agua a través de la membrana semipermeable es nulo y las células están a salvo.',
          en: 'Isotonic equilibrium (0.9%) reached! Net water flux across the semipermeable membrane is balanced and cells are thriving.',
          zh: '等渗平衡（0.9%）达成！半透膜两侧水分子进出动态平衡，细胞培养恢复生机！',
        },
      },
      {
        id: 'win_isotonic_nacl_balanced',
        matchItems: ['H2O', 'NaCl', 'SEMIPERMEABLE_MEMBRANE', 'OSMOLARITY_SENSOR'],
        controlCheck: (controls) => {
          const c = Number(controls.osmolarityTarget ?? 0);
          return c >= 0.8 && c <= 1.0;
        },
        isWin: true,
        setMeters: { osmolarityPct: 0.9, pressureAtm: 1.0, temperatureC: 37 },
        emotion: 'happy',
        sound: 'victory',
        visualEffect: 'stabilize',
        feedback: {
          es: '¡Suero fisiológico isotónico al 0.9%! La membrana semipermeable y el sensor estabilizaron la presión osmótica.',
          en: '0.9% physiological isotonic saline achieved! Membrane and sensor stabilized osmotic pressure.',
          zh: '0.9% 生理盐水等渗校准成功！细胞形态完全恢复稳定。',
        },
      },
    ],
    defaultFailureFeedback: {
      es: 'La presión osmótica sigue desequilibrada. Usa H₂O + Glucosa (o NaCl) + Membrana Semipermeable + Sensor de Osmolaridad al 0.9%.',
      en: 'Osmotic pressure remains unbalanced. Combine H₂O + Glucose (or NaCl) + Semipermeable Membrane + Osmolarity Sensor at 0.9%.',
      zh: '渗透压仍失衡：请使用 H₂O + 葡萄糖（或 NaCl）+ 半透膜 + 渗透压传感器，并调至 0.9%。',
    },
    debriefing: {
      scientificPrinciple: {
        es: 'La ósmosis mueve el agua a través de una membrana semipermeable hacia la zona de mayor concentración de solutos. Al igualar el medio externo al 0.9% (isotónico), las células mantienen su volumen sin encogerse ni estallar.',
        en: 'Osmosis drives water across a semipermeable membrane toward higher solute concentration. Matching the bath at 0.9% (isotonic) keeps cells from shrinking or bursting.',
        zh: '渗透作用使水分子跨半透膜向高浓度侧移动。维持 0.9% 等渗环境可使细胞既不皱缩也不胀破。',
      },
      formula: 'Π = i · M · R · T   |   Isotónico = 0.9% m/v',
      closingDialogue: [
        {
          speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
          emotion: 'happy',
          text: {
            es: 'Cultivos salvados al 0.9%. Ahora debemos abrir la cerradura óptica de archivos del Dr. Vance con fotones cuánticos.',
            en: 'Cultures stabilized at 0.9%. Next up: unlocking Dr. Vance’s optical archive using quantum photons.',
            zh: '细胞培养在 0.9% 稳定了！下一站：用量子光子开启万斯博士的光学档案锁。',
          },
        },
      ],
    },
  },

  // =========================================================================
  // NIVEL 8: El Prisma de Fotones Cuánticos
  // =========================================================================
  {
    id: 8,
    code: 'SEC-08',
    title: {
      es: 'El Prisma de Fotones Cuánticos',
      en: 'The Quantum Photon Prism',
      zh: '量子光子光电棱镜',
    },
    concept: {
      es: 'Espectro Electromagnético y Efecto Fotoeléctrico',
      en: 'Electromagnetic Spectrum & Photoelectric Effect',
      zh: '电磁波谱与爱因斯坦光电效应',
    },
    situation: {
      es: 'La cerradura óptica del archivo secreto requiere arrancar electrones de una placa de Cesio (Cs), pero el láser rojo actual no produce corriente alguna.',
      en: 'The secret archive optical lock requires ejecting electrons from a Cesium (Cs) plate, yet the red laser triggers zero photocurrent.',
      zh: '机密档案库的光电锁需要从铯 (Cs) 金属板打出光电子，但当前的红光激光毫无反应。',
    },
    objectiveSummary: {
      es: 'Combina el Láser Ultravioleta (280 nm) con el Filtro Polarizador sobre la Placa de Cesio (Cs) para generar fotocorriente limpia.',
      en: 'Combine the Ultraviolet Laser (280 nm) with the Polarizing Filter onto the Cesium (Cs) plate for clean photocurrent.',
      zh: '将 280 nm 紫外激光器与偏振滤光片搭配照射铯 (Cs) 板，激发出稳定光电流。',
    },
    targetConditionLabel: {
      es: 'Meta: UV 280 nm + Polarizador + Cs · ≥ 25 mA',
      en: 'Target: UV 280 nm + Polarizer + Cs · ≥ 25 mA',
      zh: '目标：280 nm 紫外 + 偏振片 + Cs · ≥ 25 mA',
    },
    briefing: [
      {
        speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
        emotion: 'neutral',
        text: {
          es: 'Einstein ya demostró esto en 1905: subir el brillo de la luz roja no sirve de nada si cada fotón individual no tiene la frecuencia suficiente para vencer al Cesio.',
          en: 'Einstein proved this in 1905: cranking up red laser brightness does nothing if each individual photon lacks the frequency to liberate electrons from Cesium.',
          zh: '爱因斯坦在 1905 年就证明了：如果单个光子的频率低于金属逸出功阈值，红光再亮也打不出一个电子。',
        },
      },
    ],
    hints: [
      {
        es: 'Pista 1: Ni el Láser Rojo (700 nm) al 100% ni el Verde (532 nm) superan con suficiencia la función de trabajo limpia del sensor.',
        en: 'Hint 1: Neither Red (700 nm) at 100% intensity nor Green (532 nm) provides sufficient clean threshold energy.',
        zh: '提示 1：700 nm 红光即使开到最大功率也无法产生光电发射。',
      },
      {
        es: 'Pista 2: El Láser Ultravioleta (280 nm) tiene frecuencia alta (E = h·ν), pero sin el Filtro Polarizador satura el detector.',
        en: 'Hint 2: The Ultraviolet Laser (280 nm) carries high photon energy (E = h·ν), yet overloads the sensor without a Polarizing Filter.',
        zh: '提示 2：280 nm 紫外激光频率极高（E = h·ν），但需搭配偏振滤光片防止过载。',
      },
      {
        es: 'Pista 3: Selecciona Láser UV (280 nm) + Filtro Polarizador + Placa de Cesio (Cs).',
        en: 'Hint 3: Select UV Laser (280 nm) + Polarizing Filter + Cesium Plate (Cs).',
        zh: '提示 3：选择 紫外激光 (280 nm) + 偏振滤光片 + 铯板 (Cs)。',
      },
    ],
    stations: [
      { id: 'storage', kind: 'storage', x: 0.14, y: 0.72, label: { es: 'Banco Óptico', en: 'Optical Rack', zh: '光学器材架' } },
      { id: 'synthesis', kind: 'synthesis', x: 0.35, y: 0.64, label: { es: 'Emisor Láser', en: 'Laser Emitter', zh: '激光发射台' } },
      { id: 'reactor', kind: 'reactor', x: 0.56, y: 0.55, label: { es: 'Prisma & Placa Cs', en: 'Prism & Cs Plate', zh: '铯光电棱镜' } },
      { id: 'valve', kind: 'valve', x: 0.75, y: 0.66, label: { es: 'Filtro Polarizador', en: 'Polarizer Mount', zh: '偏振调制槽' } },
      { id: 'sensors', kind: 'sensors', x: 0.88, y: 0.75, label: { es: 'Detector Fotónico', en: 'Photon Sensor', zh: '光电流检测仪' } },
    ],
    availableElementIds: ['LASER_IR', 'LASER_GREEN', 'LASER_UV', 'Cs', 'POLARIZER_FILTER'],
    controls: [
      {
        id: 'laserIntensity',
        type: 'slider',
        label: { es: 'Intensidad del Haz', en: 'Beam Intensity', zh: '光束强度' },
        unit: '%',
        min: 10,
        max: 100,
        step: 10,
        defaultValue: 60,
      },
    ],
    initialMeters: {
      temperatureC: 24,
      pressureAtm: 1.0,
      integrityPct: 100,
      photocurrentMa: 0,
    },
    reactionMatrix: [
      {
        id: 'trap_ir_intensity_myth',
        matchItems: ['LASER_IR'],
        isTrap: true,
        integrityDelta: -10,
        setMeters: { photocurrentMa: 0 },
        emotion: 'sarcastic',
        sound: 'laser',
        visualEffect: 'laser',
        feedback: {
          es: '¡Cero electrones! En el efecto fotoeléctrico importa la frecuencia/energía de cada fotón (E = h·ν), no el brillo ni la intensidad del rojo.',
          en: 'Zero electrons! In the photoelectric effect, individual photon frequency (E = h·ν) matters—not red laser brightness.',
          zh: '零光电流！光电效应取决于单光子的频率（E = h·ν），提高红光亮度毫无作用。',
        },
      },
      {
        id: 'trap_green_weak',
        matchItems: ['LASER_GREEN'],
        isTrap: false,
        integrityDelta: -8,
        setMeters: { photocurrentMa: 4 },
        emotion: 'alert',
        sound: 'laser',
        visualEffect: 'laser',
        feedback: {
          es: 'El láser verde (532 nm) apenas genera 4 mA: necesitas fotones ultravioletas de menor longitud de onda y mayor frecuencia.',
          en: 'Green laser (532 nm) barely yields 4 mA: you need shorter-wavelength, higher-frequency UV photons.',
          zh: '532 nm 绿光仅激发 4 mA 微弱电流，需要更短波长、更高频率的紫外光子。',
        },
      },
      {
        id: 'win_uv_polarized_cs',
        matchItems: ['LASER_UV', 'POLARIZER_FILTER', 'Cs'],
        isWin: true,
        setMeters: { photocurrentMa: 34, temperatureC: 25 },
        emotion: 'happy',
        sound: 'victory',
        visualEffect: 'laser',
        feedback: {
          es: '¡Efecto fotoeléctrico perfecto! Los fotones UV (280 nm) filtrados liberaron 34 mA de electrones en el Cesio. Archivo desbloqueado.',
          en: 'Textbook photoelectric effect! Filtered 280 nm UV photons liberated 34 mA of electrons from Cesium. Archive unlocked.',
          zh: '完美的光电效应！经偏振调制的 280 nm 紫外光子从铯板打出 34 mA 光电流，档案库已解锁！',
        },
      },
      {
        id: 'trap_uv_overload',
        matchItems: ['LASER_UV'],
        controlCheck: () => true,
        isTrap: true,
        integrityDelta: -22,
        temperatureDelta: 35,
        setMeters: { photocurrentMa: 92 },
        emotion: 'shocked',
        sound: 'zap',
        visualEffect: 'spark',
        feedback: {
          es: '¡Sobrecarga fotónica! El láser UV sin Filtro Polarizador sobre la placa de Cesio saturó el receptor óptico.',
          en: 'Photon overload! Firing the UV laser onto Cesium without a Polarizing Filter saturated the optical sensor.',
          zh: '光电过载！未加偏振滤光片直接使用紫外激光烧灼了光学接收器！',
        },
      },
    ],
    defaultFailureFeedback: {
      es: 'La cerradura óptica sigue cerrada. Combina Láser Ultravioleta (280 nm) + Filtro Polarizador + Placa de Cesio (Cs).',
      en: 'Optical lock remains sealed. Combine UV Laser (280 nm) + Polarizing Filter + Cesium Plate (Cs).',
      zh: '光学锁尚未打开，请组合 280 nm 紫外激光 + 偏振滤光片 + 铯板 (Cs)。',
    },
    debriefing: {
      scientificPrinciple: {
        es: 'La energía de cada fotón es E = h·c / λ. Solo longitudes de onda suficientemente cortas (como UV 280 nm) superan la función de trabajo del Cesio para emitir electrones limpios.',
        en: 'Each photon carries energy E = h·c / λ. Only sufficiently short wavelengths (like 280 nm UV) overcome Cesium’s work function to eject photoelectrons.',
        zh: '光子能量遵循 E = h·c / λ，只有波长足够短（高频）的紫外光子才能克服铯的逸出功打出光电子。',
      },
      formula: 'E_k = h·ν - Φ   (h = 6.626×10⁻³⁴ J·s)',
      closingDialogue: [
        {
          speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
          emotion: 'happy',
          text: {
            es: 'Archivo secreto abierto. Mala noticia: el registro indica una cápsula de Cobalto-60 sin blindaje en el Sector 9.',
            en: 'Secret archive unlocked. Bad news: logs show an unshielded Cobalt-60 capsule leaking in Sector 9.',
            zh: '机密档案开启！坏消息：日志显示储藏翼有一枚无屏蔽的钴-60 放射源正在泄漏！',
          },
        },
      ],
    },
  },

  // =========================================================================
  // NIVEL 9: Contención de Isótopos Inestables
  // =========================================================================
  {
    id: 9,
    code: 'SEC-09',
    title: {
      es: 'Contención de Isótopos Inestables',
      en: 'Unstable Isotope Containment',
      zh: '不稳定同位素辐射收容',
    },
    concept: {
      es: 'Radiactividad (Alfa, Beta, Gamma), Vida Media y Blindaje Nuclear',
      en: 'Radioactivity (Alpha, Beta, Gamma), Half-Life & Shielding',
      zh: '核辐射（α、β、γ）、半衰期与屏蔽防护',
    },
    situation: {
      es: 'Una cápsula con Cobalto-60 emite radiación gamma y beta en el ala de almacenamiento. Debes moderarla y blindarla antes de que sature la sala.',
      en: 'A Cobalt-60 capsule is emitting intense gamma and beta radiation in the storage wing. Moderate and shield it before radiation saturates the room.',
      zh: '存储区一枚钴-60 胶囊正释放强伽马与贝塔射线。必须在辐射剂量饱和前完成慢化与重金属屏蔽！',
    },
    objectiveSummary: {
      es: 'Usa el Brazo Robótico para sumergir la cápsula en Agua Pesada (D₂O) + Grafito (C) y sella el perímetro con Plomo (Pb).',
      en: 'Use the Robotic Arm to submerge the capsule in Heavy Water (D₂O) + Graphite (C) and seal the perimeter with Lead (Pb).',
      zh: '利用遥控机械臂将放射源浸入重水 (D₂O) 与石墨 (C) 中，再用高密度铅 (Pb) 彻底密封。',
    },
    targetConditionLabel: {
      es: 'Meta: Brazo + D₂O + C + Blindaje Pb · < 0.5 mSv/h',
      en: 'Target: Arm + D₂O + C + Pb Shield · < 0.5 mSv/h',
      zh: '目标：机械臂 + D₂O + C + 铅屏蔽 · < 0.5 mSv/h',
    },
    briefing: [
      {
        speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
        emotion: 'alert',
        text: {
          es: 'Cobalto-60 activo. Ni se te ocurra acercar a Kael sin Brazo Robótico, y recuerda que el papel o aluminio fino no frenan los rayos gamma.',
          en: 'Live Cobalt-60 ahead. Do not move Kael close without the Robotic Arm, and remember thin aluminum cannot stop penetrating gamma rays.',
          zh: '高能钴-60 警报！千万别不用机械臂徒手靠近，薄铝片也根本挡不住伽马射线！',
        },
      },
    ],
    hints: [
      {
        es: 'Pista 1: El Aluminio (Al) fino solo frena partículas alfa/beta débiles; la radiación gamma lo atraviesa como si nada.',
        en: 'Hint 1: Thin Aluminum (Al) stops weak alpha/beta particles, but gamma rays slice straight through it.',
        zh: '提示 1：薄铝片只能阻挡部分贝塔粒子，高能伽马射线会直接穿透。',
      },
      {
        es: 'Pista 2: Primero usa el Brazo Robótico + Agua Pesada (D₂O) + Grafito (C) para moderar y enfriar la fuente (o combina todo con Plomo).',
        en: 'Hint 2: First use Robotic Arm + Heavy Water (D₂O) + Graphite (C) to moderate and cool the capsule, then seal with Lead (Pb).',
        zh: '提示 2：先用机械臂 + 重水 (D₂O) + 石墨 (C) 慢化冷却，再用铅 (Pb) 屏蔽（也可同时执行）。',
      },
      {
        es: 'Pista 3: Combina Brazo Robótico + D₂O + C + Plomo (Pb) para reducir la radiación por debajo de 0.5 mSv/h.',
        en: 'Hint 3: Combine Robotic Arm + D₂O + C + Lead (Pb) to drop radiation below 0.5 mSv/h.',
        zh: '提示 3：组合 遥控机械臂 + 重水 (D₂O) + 石墨 (C) + 铅 (Pb) 将辐射降至 0.5 mSv/h 以下。',
      },
    ],
    stations: [
      { id: 'storage', kind: 'storage', x: 0.14, y: 0.72, label: { es: 'Bóveda Pb & D₂O', en: 'Pb & D₂O Vault', zh: '铅与重水库' } },
      { id: 'synthesis', kind: 'synthesis', x: 0.35, y: 0.65, label: { es: 'Consola Brazo ARM-9', en: 'ARM-9 Telecontrol', zh: '机械臂操控台' } },
      { id: 'reactor', kind: 'reactor', x: 0.56, y: 0.55, label: { es: 'Cápsula Co-60', en: 'Co-60 Capsule', zh: '钴-60 放射源' } },
      { id: 'valve', kind: 'valve', x: 0.74, y: 0.66, label: { es: 'Tanque Blindado', en: 'Shielded Cask', zh: '铅屏蔽收容罐' } },
      { id: 'sensors', kind: 'sensors', x: 0.88, y: 0.75, label: { es: 'Contador Geiger', en: 'Geiger Counter', zh: '盖革辐射仪' } },
    ],
    availableElementIds: ['Pb', 'Al', 'D2O', 'C', 'ROBOTIC_ARM'],
    controls: [],
    initialMeters: {
      temperatureC: 85,
      pressureAtm: 1.0,
      integrityPct: 100,
      radiationMsv: 88,
      moderated: false,
    },
    reactionMatrix: [
      {
        id: 'trap_aluminum_gamma',
        matchItems: ['Al'],
        isTrap: true,
        integrityDelta: -25,
        setMeters: { radiationMsv: 94 },
        emotion: 'sarcastic',
        sound: 'alarm',
        visualEffect: 'radiation',
        feedback: {
          es: '¡El aluminio fino no detiene la radiación gamma! Los fotones gamma atraviesan láminas ligeras como si fueran transparentes.',
          en: 'Thin aluminum cannot stop gamma rays! High-energy gamma photons pass straight through light foil.',
          zh: '薄铝片根本挡不住伽马射线！高能辐射穿透铝箔，剂量仪狂响！',
        },
      },
      {
        id: 'win_isotope_full_containment',
        matchItems: ['ROBOTIC_ARM', 'D2O', 'C', 'Pb'],
        isWin: true,
        setMeters: { radiationMsv: 0.2, moderated: true, temperatureC: 28 },
        emotion: 'happy',
        sound: 'victory',
        visualEffect: 'stabilize',
        feedback: {
          es: '¡Contención nuclear sellada! El Brazo Robótico sumergió el Co-60 en D₂O + Grafito y el blindaje de Plomo redujo la radiación a 0.2 mSv/h.',
          en: 'Nuclear containment sealed! Robotic Arm submerged Co-60 in D₂O + Graphite and Lead shielding dropped radiation to 0.2 mSv/h.',
          zh: '核辐射收容完成！机械臂将钴-60 浸入重水与石墨，外层铅屏蔽将辐射降至 0.2 mSv/h 安全水平！',
        },
      },
      {
        id: 'step_moderate_isotope',
        matchItems: ['ROBOTIC_ARM', 'D2O', 'C'],
        matchExact: true,
        setMeters: { radiationMsv: 18, moderated: true, temperatureC: 42 },
        emotion: 'neutral',
        sound: 'bubble',
        visualEffect: 'bubbles',
        feedback: {
          es: 'Cápsula sumergida con seguridad en Agua Pesada (D₂O) y Grafito. Ahora sella el contenedor con Plomo (Pb) de alta densidad.',
          en: 'Capsule safely submerged in Heavy Water (D₂O) + Graphite. Now seal the cask perimeter with high-density Lead (Pb).',
          zh: '已用机械臂安全浸入重水与石墨慢化降温！现在请用高密度铅 (Pb) 密封外围。',
        },
      },
      {
        id: 'win_seal_pb_after_moderation',
        matchItems: ['Pb'],
        controlCheck: (_controls, meters) => Boolean(meters.moderated),
        isWin: true,
        setMeters: { radiationMsv: 0.2, temperatureC: 28 },
        emotion: 'happy',
        sound: 'victory',
        visualEffect: 'stabilize',
        feedback: {
          es: '¡Blindaje de Plomo (Pb) instalado! La alta densidad atómica (Z=82) atenúa los rayos gamma a 0.2 mSv/h.',
          en: 'Lead (Pb) shielding sealed! High atomic density (Z=82) attenuates gamma radiation down to 0.2 mSv/h.',
          zh: '铅屏蔽密封完成！高原子序数 (Z=82) 有效衰减伽马射线至 0.2 mSv/h！',
        },
      },
      {
        id: 'trap_manual_no_arm',
        matchItems: ['Pb'],
        controlCheck: (_controls, meters) => !Boolean(meters.moderated),
        isTrap: true,
        integrityDelta: -25,
        emotion: 'shocked',
        sound: 'alarm',
        visualEffect: 'radiation',
        feedback: {
          es: '¡Exposición directa! No manipules ni selles el isótopo caliente sin usar antes el Brazo Robótico con Agua Pesada (D₂O) y Grafito (C).',
          en: 'Direct exposure! Do not approach or seal the hot isotope without first using the Robotic Arm with D₂O and Graphite (C).',
          zh: '辐射直接暴露！请先使用遥控机械臂配合重水与石墨慢化处理，切勿直接操作！',
        },
      },
    ],
    defaultFailureFeedback: {
      es: 'La radiación sigue alta. Usa el Brazo Robótico + Agua Pesada (D₂O) + Grafito (C) + Plomo (Pb) para blindar el Cobalto-60.',
      en: 'Radiation remains critical. Use Robotic Arm + Heavy Water (D₂O) + Graphite (C) + Lead (Pb) to shield the Cobalt-60.',
      zh: '辐射剂量仍过高，请组合 遥控机械臂 + 重水 + 石墨 + 铅 进行慢化与屏蔽。',
    },
    debriefing: {
      scientificPrinciple: {
        es: 'La radiación alfa se frena con papel, la beta con aluminio, pero los rayos gamma son fotones muy penetrantes que requieren materiales de altísimo número atómico y densidad como el Plomo (Z=82), además de distancia segura.',
        en: 'Alpha radiation stops at paper, beta at aluminum, but penetrating gamma rays require high-Z dense shielding like Lead (Z=82) combined with remote distance.',
        zh: 'α 射线可被纸挡住，β 射线可被铝板阻挡，但强穿透性 γ 射线必须依靠高原子序数、高密度的铅（Z=82）配合远程操作距离来屏蔽。',
      },
      formula: 'I = I₀ · e^(-μ·x)   |   t₁/₂(⁶⁰Co) = 5.27 años',
      closingDialogue: [
        {
          speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
          emotion: 'happy',
          text: {
            es: 'Contador Geiger silencioso al fin. Solo queda el corazón final: el Reactor de Fusión Magnética en el Sector 10.',
            en: 'Geiger counter finally quiet. One final chamber left: the Magnetic Fusion Core in Sector 10.',
            zh: '盖革计数器终于安静了。只剩最后一关：第 10 扇区的磁约束核聚变核心！',
          },
        },
      ],
    },
  },

  // =========================================================================
  // NIVEL 10 (FINAL DE TEMPORADA): El Corazón de Fusión Magnética
  // =========================================================================
  {
    id: 10,
    code: 'SEC-10',
    environment: 'orbital_ascension',
    title: {
      es: 'El Corazón de Fusión Magnética',
      en: 'Heart of Magnetic Fusion',
      zh: '磁约束核聚变之心',
    },
    concept: {
      es: 'Plasma, Superconductividad, Campos Magnéticos y Fusión Limpia',
      en: 'Plasma, Superconductivity, Magnetic Fields & Clean Fusion',
      zh: '等离子体、超导磁场与清洁核聚变',
    },
    situation: {
      es: 'Crisis definitiva del Núcleo Cero. Debes enfriar las bobinas superconductoras para confinar el plasma Deuterio-Tritio e iniciar la fusión limpia que abre la salida a la superficie.',
      en: 'Final Zero Core crisis. Cryo-cool the superconducting coils to confine Deuterium-Tritium plasma and ignite clean fusion to unlock the surface lift.',
      zh: '零号核心最终决战！必须先冷却超导磁体线圈产生强磁场约束，再点燃氘-氚清洁核聚变，开启通往地面的电梯！',
    },
    objectiveSummary: {
      es: 'Paso 1: Enfría Bobinas (NbTi) con Helio Líquido (He-L). Paso 2: Inyecta Deuterio (²H) + Tritio (³H) y dispara el Pulso de Ignición Láser.',
      en: 'Step 1: Cryo-cool Coils (NbTi) with Liquid Helium (He-L). Step 2: Inject Deuterium (²H) + Tritium (³H) and fire Laser Ignition Pulse.',
      zh: '第一步：用液氦 (He-L) 冷却超导线圈 (NbTi) 启动磁场；第二步：注入氘 (²H) + 氚 (³H) 并触发激光点火脉冲。',
    },
    targetConditionLabel: {
      es: 'Meta: Campo ≥ 12 T · Fusión D-T estable (150 MK)',
      en: 'Target: Field ≥ 12 T · Stable D-T Fusion (150 MK)',
      zh: '目标：磁场 ≥ 12 T · 稳定氘-氚聚变 (150 MK)',
    },
    briefing: [
      {
        speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
        emotion: 'alert',
        text: {
          es: 'Este es el núcleo principal. El plasma alcanzará 150 millones de kelvin: si enciendes la fusión antes de enfriar las bobinas superconductoras con Helio Líquido, el campo colapsará.',
          en: 'This is the main core. Plasma will hit 150 million Kelvin—ignite fusion before cooling the superconducting coils with Liquid Helium and the magnetic bottle collapses.',
          zh: '这就是零号主核心！聚变等离子体高达 1.5 亿开尔文：如果没用液氦冷却超导磁体就强行点火，磁约束会瞬间崩溃！',
        },
      },
    ],
    hints: [
      {
        es: 'Pista 1: No uses elementos pesados como Plomo (Pb): contaminarían el plasma y apagarían la fusión por pérdida radiativa.',
        en: 'Hint 1: Avoid heavy elements like Lead (Pb)—high-Z impurities quench fusion plasma instantly.',
        zh: '提示 1：切勿投入铅 (Pb) 等重元素杂质，会瞬间熄灭聚变等离子体。',
      },
      {
        es: 'Pista 2: Primero combina Bobinas Superconductoras (NbTi) + Helio Líquido (He-L) para activar el campo magnético toroidal de 12.5 Tesla.',
        en: 'Hint 2: First combine Superconducting Coils (NbTi) + Liquid Helium (He-L) to energize the 12.5 Tesla toroidal magnetic field.',
        zh: '提示 2：先组合 超导线圈 (NbTi) + 液氦 (He-L) 建立 12.5 特斯拉强磁场。',
      },
      {
        es: 'Pista 3: Con el campo activo, combina Deuterio (²H) + Tritio (³H) + Pulso de Ignición Láser para lograr fusión limpia.',
        en: 'Hint 3: With the magnetic field active, combine Deuterium (²H) + Tritium (³H) + Laser Ignition Pulse for clean fusion.',
        zh: '提示 3：磁场建立后，组合 氘 (²H) + 氚 (³H) + 激光点火脉冲 即可点亮清洁核聚变！',
      },
    ],
    stations: [
      { id: 'storage', kind: 'storage', x: 0.14, y: 0.72, label: { es: 'Isótopos ²H / ³H', en: '²H / ³H Fuel Vault', zh: '氘氚燃料库' } },
      { id: 'valve', kind: 'valve', x: 0.34, y: 0.65, label: { es: 'Criostato He-L / NbTi', en: 'NbTi / He-L Cryostat', zh: '液氦超导低温阀' } },
      { id: 'reactor', kind: 'reactor', x: 0.55, y: 0.55, label: { es: 'Tokamak Núcleo Cero', en: 'Zero Core Tokamak', zh: '零号托卡马克核心' } },
      { id: 'synthesis', kind: 'synthesis', x: 0.75, y: 0.65, label: { es: 'Inyector Láser', en: 'Laser Pulse Bay', zh: '激光点火台' } },
      { id: 'sensors', kind: 'sensors', x: 0.88, y: 0.75, label: { es: 'Telemetría Plasma', en: 'Plasma Telemetry', zh: '等离子体监控台' } },
    ],
    availableElementIds: ['D2', 'T3', 'NbTi', 'HeL', 'LASER_IGNITION', 'Pb'],
    controls: [],
    initialMeters: {
      temperatureC: 290,
      pressureAtm: 1.0,
      integrityPct: 100,
      magneticFieldTesla: 0,
      coilCooled: false,
      plasmaTempMk: 0,
      powerOutputKw: 0,
    },
    reactionMatrix: [
      {
        id: 'trap_heavy_pb_quench',
        matchItems: ['Pb'],
        isTrap: true,
        integrityDelta: -20,
        setMeters: { plasmaTempMk: 0 },
        emotion: 'sarcastic',
        sound: 'alarm',
        visualEffect: 'smoke',
        feedback: {
          es: '¡Impureza pesada en el tokamak! El Plomo absorbe energía por radiación y apaga la reacción de fusión al instante.',
          en: 'Heavy impurity in the tokamak! Lead radiates away energy and quenches fusion plasma immediately.',
          zh: '重金属杂质进入托卡马克！铅会引发剧烈辐射散热并瞬间熄灭聚变反应。',
        },
      },
      {
        id: 'win_all_in_one_fusion',
        matchItems: ['NbTi', 'HeL', 'D2', 'T3', 'LASER_IGNITION'],
        isWin: true,
        setMeters: {
          coilCooled: true,
          magneticFieldTesla: 12.5,
          plasmaTempMk: 150,
          powerOutputKw: 500000,
          temperatureC: 24,
          pressureAtm: 1.0,
        },
        emotion: 'happy',
        sound: 'victory',
        visualEffect: 'fusion',
        feedback: {
          es: '¡FUSIÓN MAGNÉTICA ESTABLE! Campo toroidal de 12.5 T activo, plasma Deuterio-Tritio a 150 MK generando 500 MW limpios. Compuerta superior abierta.',
          en: 'STABLE MAGNETIC FUSION! 12.5 T toroidal field active, 150 MK Deuterium-Tritium plasma delivering 500 MW clean power. Surface hatch open!',
          zh: '受控核聚变点火成功！12.5 T 环形磁场稳定约束 1.5 亿度氘-氚等离子体，输出 500 MW 清洁能源，地面通道已开启！',
        },
      },
      {
        id: 'trap_ignition_without_coils',
        matchItems: ['D2', 'T3', 'LASER_IGNITION'],
        controlCheck: (_controls, meters) => !Boolean(meters.coilCooled),
        isTrap: true,
        integrityDelta: -30,
        temperatureDelta: 250,
        emotion: 'shocked',
        sound: 'ignition',
        visualEffect: 'explosion',
        feedback: {
          es: '¡Colapso de confinamiento! Encendiste el plasma D-T sin enfriar las bobinas superconductoras NbTi: el plasma golpeó las paredes.',
          en: 'Confinement collapse! You ignited D-T plasma without cooling the NbTi superconducting coils—plasma struck the chamber wall.',
          zh: '磁约束崩溃！未用液氦冷却超导线圈就直接点火，高温等离子体直接冲击了反应堆内壁！',
        },
      },
      {
        id: 'step_cool_coils',
        matchItems: ['NbTi', 'HeL'],
        matchExact: true,
        setMeters: { coilCooled: true, magneticFieldTesla: 12.5, temperatureC: 24 },
        emotion: 'neutral',
        sound: 'freeze',
        visualEffect: 'freeze',
        feedback: {
          es: '¡Superconductividad alcanzada! Bobinas NbTi enfriadas con Helio Líquido: campo magnético toroidal estable en 12.5 T. Ahora inyecta Deuterio (²H) + Tritio (³H) + Pulso Láser.',
          en: 'Superconductivity achieved! NbTi coils cooled by Liquid Helium: 12.5 T magnetic field online. Now inject Deuterium (²H) + Tritium (³H) + Laser Pulse.',
          zh: '超导态已激活！液氦将 NbTi 线圈冷却至超导态，12.5 T 强磁场稳定就位。现在注入 氘 (²H) + 氚 (³H) + 激光脉冲！',
        },
      },
      {
        id: 'win_fusion_after_cooling',
        matchItems: ['D2', 'T3', 'LASER_IGNITION'],
        controlCheck: (_controls, meters) => Boolean(meters.coilCooled),
        isWin: true,
        setMeters: {
          plasmaTempMk: 150,
          powerOutputKw: 500000,
          temperatureC: 24,
          pressureAtm: 1.0,
        },
        emotion: 'happy',
        sound: 'victory',
        visualEffect: 'fusion',
        feedback: {
          es: '¡IGNICIÓN DE FUSIÓN LIMPIA! El plasma Deuterio-Tritio brilla en azul estable dentro del toroide magnético produciendo Helio inocuo y 500 MW. ¡Núcleo Cero salvado!',
          en: 'CLEAN FUSION IGNITION! Deuterium-Tritium plasma glows steady blue inside the magnetic torus, yielding harmless Helium and 500 MW. Zero Core saved!',
          zh: '清洁核聚变点燃成功！氘-氚等离子体在磁环中绽放稳定蓝光，仅生成无害氦气并输出 500 MW 电能！零号核心全面拯救！',
        },
      },
    ],
    defaultFailureFeedback: {
      es: 'Enfría primero las Bobinas (NbTi) con Helio Líquido (He-L) y luego combina Deuterio (²H) + Tritio (³H) + Pulso de Ignición Láser.',
      en: 'First cool Coils (NbTi) with Liquid Helium (He-L), then combine Deuterium (²H) + Tritium (³H) + Laser Ignition Pulse.',
      zh: '请先用液氦 (He-L) 冷却超导线圈 (NbTi)，再组合 氘 (²H) + 氚 (³H) + 激光点火脉冲。',
    },
    debriefing: {
      scientificPrinciple: {
        es: 'La fusión nuclear Deuterio-Tritio (²H + ³H → ⁴He + n + 17.6 MeV) replica la energía de las estrellas sin emisiones de carbono ni residuos radiactivos de larga vida, confinada por imanes superconductores criogénicos.',
        en: 'Deuterium-Tritium fusion (²H + ³H → ⁴He + n + 17.6 MeV) replicates stellar power with zero carbon emissions and no long-lived fission waste, held inside cryogenic superconducting magnets.',
        zh: '氘-氚核聚变（²H + ³H → ⁴He + n + 17.6 MeV）在超导强磁场约束下模拟恒星能量，零碳排放且无长寿命高放核废料。',
      },
      formula: '²H + ³H → ⁴He (3.5 MeV) + ¹n (14.1 MeV)   |   B = 12.5 T',
      closingDialogue: [
        {
          speaker: { es: 'Dr. Aris Vance (Holograma)', en: 'Dr. Aris Vance (Hologram)', zh: '阿里斯·万斯博士（全息影像）' },
          emotion: 'happy',
          text: {
            es: '«Kael, LUX-7... si escuchan esta grabación, significa que el Corazón de Fusión brilla en azul estable y la compuerta a la superficie está abierta. Gracias por demostrar que la ciencia responsable puede salvar cualquier sector.»',
            en: '“Kael, LUX-7... if you hear this transmission, the Fusion Heart glows steady blue and the surface hatch is open. Thank you for proving responsible science can save any sector.”',
            zh: '“凯尔、LUX-7……当这段全息记录响起，说明聚变之心已稳定泛起蓝光，通往地面的通道已敞开。感谢你们用严谨的科学拯救了整个零号核心。”',
          },
        },
      ],
    },
  },

  // =========================================================================
  // PACK 2 (ESTACIÓN ORBITAL VICO-1): NIVELES 11–15
  // =========================================================================
  {
    id: 11,
    code: 'SEC-11',
    environment: 'space_earth_moon',
    title: {
      es: 'Estación VICO-1: Bio-Catálisis Enzimática',
      en: 'VICO-1 Station: Enzymatic Bio-Catalysis',
      zh: 'VICO-1 空间站：酶生物催化反应',
    },
    concept: {
      es: 'Enzimas, Catálisis Biológica y Temperatura Óptima',
      en: 'Enzymes, Biological Catalysis & Optimal Temperature',
      zh: '酶催化活性、pH 缓冲与蛋白变性温度',
    },
    situation: {
      es: 'A bordo de la nave orbital VICO-1 (sobre la Tierra y la Luna), un tanque de Peróxido de Hidrógeno (H₂O₂) gotea en la bahía biológica.',
      en: 'Aboard orbital ship VICO-1 overlooking Earth and the Moon, a pressurized Hydrogen Peroxide (H₂O₂) tank is leaking in the bio-bay.',
      zh: '在环绕地球与月球的 VICO-1 空间站内，生物舱发生过氧化氢 (H₂O₂) 高压泄漏！',
    },
    objectiveSummary: {
      es: 'Descompón el H₂O₂ en agua y oxígeno usando Enzima Catalasa + Tampón pH 7 manteniendo la cámara entre 25°C y 40°C.',
      en: 'Break down H₂O₂ into clean water and O₂ using Catalase Enzyme + Phosphate Buffer pH 7 at 25°C–40°C.',
      zh: '使用过氧化氢酶与 pH 7 缓冲液，在 25°C–40°C 安全温区内将 H₂O₂ 分解为水与氧气。',
    },
    targetConditionLabel: {
      es: 'Meta: H₂O₂ 0% · Temp 25–40°C · O₂ limpio',
      en: 'Target: H₂O₂ 0% · Temp 25–40°C · Clean O₂',
      zh: '目标：H₂O₂ 0% · 25–40°C · 洁净氧气',
    },
    briefing: [
      {
        speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
        emotion: 'happy',
        text: {
          es: '¡Bienvenidos a la órbita terrestre! Activa la vista 1ª Persona 360° para ver la Tierra y la Luna por los ventanales circulares. Pero antes, neutraliza este H₂O₂ sin hervir las enzimas.',
          en: 'Welcome to Earth orbit! Switch to 360° First-Person View to see Earth and the Moon through the circular portholes—then break down this H₂O₂ without boiling the enzymes.',
          zh: '欢迎进入地球轨道空间站！开启 360° 第一人称视角即可透过巨大圆形舷窗欣赏地球与月球——现在先别把酶煮熟，快清理过氧化氢！',
        },
      },
    ],
    hints: [
      {
        es: 'Pista 1: No uses el Láser Térmico sobre enzimas: por encima de 55°C las proteínas se desnaturalizan y pierden su función.',
        en: 'Hint 1: Never heat enzymes with the Thermal Laser—above 55°C proteins denature permanently.',
        zh: '提示 1：绝不能用热激光照射酶——超过 55°C 蛋白质会永久变性失活。',
      },
      {
        es: 'Pista 2: Combina H₂O₂ + Enzima Catalasa + Tampón Fosfato pH 7 y ajusta la temperatura térmica del reactor entre 30°C y 40°C.',
        en: 'Hint 2: Combine H₂O₂ + Catalase Enzyme + Phosphate Buffer pH 7 and set chamber temperature to 30°C–40°C.',
        zh: '提示 2：组合 过氧化氢 (H₂O₂) + 过氧化氢酶 + pH 7 缓冲液，并将反应温度设在 30°C–40°C。',
      },
    ],
    stations: [
      { id: 'storage', kind: 'storage', x: 0.14, y: 0.72, label: { es: 'Criobanco Enzimas', en: 'Enzyme Vault', zh: '生物酶冷库' } },
      { id: 'synthesis', kind: 'synthesis', x: 0.35, y: 0.64, label: { es: 'Mezclador Bio', en: 'Bio-Mixer', zh: '生物催化台' } },
      { id: 'reactor', kind: 'reactor', x: 0.56, y: 0.55, label: { es: 'Biorreactor VICO-1', en: 'VICO-1 Bioreactor', zh: '空间站生物核心' } },
      { id: 'valve', kind: 'valve', x: 0.74, y: 0.66, label: { es: 'Válvula O₂ Cabina', en: 'Cabin O₂ Valve', zh: '舱内氧气阀' } },
      { id: 'sensors', kind: 'sensors', x: 0.88, y: 0.75, label: { es: 'Espectrómetro Bio', en: 'Bio Spectrometer', zh: '生物光谱仪' } },
    ],
    availableElementIds: ['H2O2', 'CATALASE', 'BUFFER_PH7', 'THERMAL_LASER', 'NaOH'],
    controls: [
      {
        id: 'bioTempC',
        type: 'slider',
        label: { es: 'Termostato Biológico', en: 'Bio Thermostat', zh: '生物反应恒温器' },
        unit: '°C',
        min: 10,
        max: 90,
        step: 5,
        defaultValue: 35,
      },
    ],
    initialMeters: {
      temperatureC: 35,
      pressureAtm: 1.2,
      integrityPct: 100,
      h2o2Pct: 68,
    },
    reactionMatrix: [
      {
        id: 'trap_denature_heat',
        matchItems: ['THERMAL_LASER'],
        isTrap: true,
        integrityDelta: -22,
        temperatureDelta: 45,
        emotion: 'sarcastic',
        sound: 'alarm',
        visualEffect: 'smoke',
        feedback: {
          es: '¡Enzima cocinada! A más de 60°C la catalasa se desnaturalizó y el peróxido sigue burbujeando sin control.',
          en: 'Cooked enzyme! Above 60°C catalase denatured and H₂O₂ keeps boiling out of control.',
          zh: '蛋白质煮熟了！超过 60°C 导致过氧化氢酶失活，过氧化氢仍在失控！',
        },
      },
      {
        id: 'trap_naoh_enzyme',
        matchItems: ['NaOH'],
        isTrap: true,
        integrityDelta: -20,
        emotion: 'shocked',
        sound: 'alarm',
        visualEffect: 'bubbles',
        feedback: {
          es: 'La sosa cáustica (NaOH) alteró el pH extremo y destruyó la estructura activa de la catalasa.',
          en: 'Caustic NaOH spiked pH and destroyed the catalase active site.',
          zh: '强碱 NaOH 破坏了 pH 稳态，催化酶活性中心彻底失效！',
        },
      },
      {
        id: 'win_catalase_clean',
        matchItems: ['H2O2', 'CATALASE', 'BUFFER_PH7'],
        controlCheck: (controls) => {
          const t = Number(controls.bioTempC ?? 35);
          return t >= 25 && t <= 45;
        },
        isWin: true,
        setMeters: { h2o2Pct: 0, temperatureC: 35, pressureAtm: 1.0, o2Pct: 21 },
        emotion: 'happy',
        sound: 'victory',
        visualEffect: 'stabilize',
        feedback: {
          es: '¡Catálisis perfecta! 2 H₂O₂ → 2 H₂O + O₂. La estación orbital recupera oxígeno puro y agua potable.',
          en: 'Perfect catalysis! 2 H₂O₂ → 2 H₂O + O₂. VICO-1 gains pure breathable oxygen and clean water.',
          zh: '生物催化成功！2 H₂O₂ → 2 H₂O + O₂，空间站收获洁净氧气与饮用水！',
        },
      },
    ],
    defaultFailureFeedback: {
      es: 'Combina H₂O₂ + Enzima Catalasa + Tampón pH 7 manteniendo el termostato entre 25°C y 45°C.',
      en: 'Combine H₂O₂ + Catalase Enzyme + Buffer pH 7 with thermostat between 25°C and 45°C.',
      zh: '请组合 过氧化氢 + 过氧化氢酶 + pH 7 缓冲液，并将恒温器设在 25°C–45°C。',
    },
    debriefing: {
      scientificPrinciple: {
        es: 'La catalasa es una de las enzimas más rápidas de la naturaleza: descompone millones de moléculas de H₂O₂ por segundo en agua y oxígeno siempre que se mantenga en su pH y temperatura fisiológica.',
        en: 'Catalase decomposes millions of toxic H₂O₂ molecules per second into harmless water and oxygen when preserved within physiological pH and temperature.',
        zh: '过氧化氢酶能在温和生理温度与中性 pH 下每秒分解数百万分子 H₂O₂，生成无害的水与氧气。',
      },
      formula: '2 H₂O₂ —(Catalasa)→ 2 H₂O + O₂↑',
      closingDialogue: [
        {
          speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
          emotion: 'happy',
          text: {
            es: 'Bahía biológica oxigenada. Mira la curvatura azul de la Tierra allá afuera antes de pasar al módulo de baterías.',
            en: 'Bio-bay oxygenated. Take a look at Earth’s blue horizon outside before entering the battery module.',
            zh: '生物舱氧气充沛。在前往电池舱之前，透过舷窗看看外面蔚蓝的地球吧！',
          },
        },
      ],
    },
  },
  {
    id: 12,
    code: 'SEC-12',
    environment: 'space_earth_moon',
    title: {
      es: 'Celdas Ion-Litio de Estado Sólido',
      en: 'Solid-State Lithium Orbital Cells',
      zh: '轨道固态锂离子电池阵列',
    },
    concept: {
      es: 'Electroquímica, Dendritas y Fuga Térmica',
      en: 'Electrochemistry, Dendrites & Thermal Runaway',
      zh: '电化学储能、锂枝晶抑制与热失控防护',
    },
    situation: {
      es: 'Al entrar en sombra lunar, el banco principal de Litio sufre riesgo de dendritas y fuga térmica (Thermal Runaway).',
      en: 'Entering lunar eclipse shadow, VICO-1’s main Lithium bank faces dendrite shorting and thermal runaway.',
      zh: '进入月球阴影区供电切换时，VICO-1 主锂电池组面临枝晶短路与热失控爆燃风险！',
    },
    objectiveSummary: {
      es: 'Ensambla Litio (Li) + Electrolito Sólido Cerámico (LLZO) + Grafito (C) con Regulador de Voltaje bajo 24 V.',
      en: 'Assemble Lithium (Li) + Ceramic Solid Electrolyte (LLZO) + Graphite (C) with Voltage Regulator ≤ 24 V.',
      zh: '组合 锂 (Li) + 固态陶瓷电解质 (LLZO) + 石墨 (C) + 稳压器（≤ 24 V）消除热失控。',
    },
    targetConditionLabel: {
      es: 'Meta: Celda Sólida LLZO · ≤ 24 V · ≤ 45°C',
      en: 'Target: Solid LLZO Cell · ≤ 24 V · ≤ 45°C',
      zh: '目标：固态电解质电芯 · ≤ 24 V · ≤ 45°C',
    },
    briefing: [
      {
        speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
        emotion: 'alert',
        text: {
          es: 'En el espacio un incendio de baterías de litio líquido consume todo el oxígeno. Reemplaza el electrolito líquido por cerámica sólida LLZO.',
          en: 'In space, a liquid-electrolyte lithium fire devours all cabin oxygen. Replace it with flameproof LLZO ceramic electrolyte.',
          zh: '在太空中液态锂电池起火会耗尽舱内氧气！必须改用阻燃 LLZO 固态陶瓷电解质。',
        },
      },
    ],
    hints: [
      {
        es: 'Pista 1: Jamás mezcles Litio (Li) con Agua (H₂O): reacciona explosivamente liberando hidrógeno.',
        en: 'Hint 1: Never mix Lithium (Li) with Water (H₂O)—it reacts violently releasing flammable hydrogen.',
        zh: '提示 1：绝不能让锂 (Li) 接触水 (H₂O)，会发生剧烈放热燃爆。',
      },
      {
        es: 'Pista 2: Combina Litio (Li) + Electrolito Sólido (LLZO) + Grafito (C) + Regulador de Voltaje entre 14 y 24 V.',
        en: 'Hint 2: Combine Lithium (Li) + Solid Electrolyte (LLZO) + Graphite (C) + Voltage Regulator at 14–24 V.',
        zh: '提示 2：组合 锂 (Li) + 固态电解质 (LLZO) + 石墨 (C) + 稳压器（14–24 V）。',
      },
    ],
    stations: [
      { id: 'storage', kind: 'storage', x: 0.14, y: 0.72, label: { es: 'Depósito Li/LLZO', en: 'Li/LLZO Vault', zh: '锂材料库' } },
      { id: 'synthesis', kind: 'synthesis', x: 0.35, y: 0.64, label: { es: 'Ensamblador Celdas', en: 'Cell Assembler', zh: '固态电芯合成台' } },
      { id: 'reactor', kind: 'reactor', x: 0.56, y: 0.55, label: { es: 'Banco Potencia', en: 'Orbital Power Bank', zh: '空间站主电池组' } },
      { id: 'valve', kind: 'valve', x: 0.74, y: 0.66, label: { es: 'Disipador Térmico', en: 'Thermal Shunt', zh: '热分流散热阀' } },
      { id: 'sensors', kind: 'sensors', x: 0.88, y: 0.75, label: { es: 'Monitor Dendritas', en: 'Cell Telemetry', zh: '电芯监测台' } },
    ],
    availableElementIds: ['Li', 'SOLID_ELECTROLYTE', 'C', 'VOLTAGE_REGULATOR', 'H2O'],
    controls: [
      {
        id: 'chargeVoltage',
        type: 'slider',
        label: { es: 'Voltaje de Carga', en: 'Charge Voltage', zh: '充电母线电压' },
        unit: 'V',
        min: 6,
        max: 42,
        step: 2,
        defaultValue: 18,
      },
    ],
    initialMeters: {
      temperatureC: 112,
      pressureAtm: 1.0,
      integrityPct: 100,
      voltageV: 36,
      circuitStable: false,
    },
    reactionMatrix: [
      {
        id: 'trap_li_water',
        matchItems: ['Li', 'H2O'],
        isTrap: true,
        integrityDelta: -30,
        temperatureDelta: 120,
        emotion: 'shocked',
        sound: 'ignition',
        visualEffect: 'explosion',
        feedback: {
          es: '¡Explosión alcalina! El Litio reaccionó con agua liberando hidrógeno ardiente en el módulo orbital.',
          en: 'Alkali explosion! Lithium reacted violently with water inside the orbital bay.',
          zh: '碱金属爆炸！锂遇水剧烈反应释放氢气并燃爆！',
        },
      },
      {
        id: 'trap_overvoltage_dendrite',
        matchItems: ['Li', 'SOLID_ELECTROLYTE'],
        controlCheck: (controls) => Number(controls.chargeVoltage ?? 18) > 26,
        isTrap: true,
        integrityDelta: -20,
        emotion: 'alert',
        sound: 'zap',
        visualEffect: 'spark',
        feedback: {
          es: 'Sobretensión de carga (>26 V): los iones acelerados crearon sobrecalentamiento. Baja el voltaje a 14–24 V y añade Grafito y Regulador.',
          en: 'Charge overvoltage (>26 V): lower charge voltage to 14–24 V and include Graphite + Voltage Regulator.',
          zh: '充电电压过高（>26 V），请将电压调低至 14–24 V 并配合石墨与稳压器。',
        },
      },
      {
        id: 'win_solid_state_cell',
        matchItems: ['Li', 'SOLID_ELECTROLYTE', 'C', 'VOLTAGE_REGULATOR'],
        controlCheck: (controls) => {
          const v = Number(controls.chargeVoltage ?? 0);
          return v >= 12 && v <= 24;
        },
        isWin: true,
        setMeters: { temperatureC: 32, voltageV: 18, circuitStable: true, powerOutputKw: 1200 },
        emotion: 'happy',
        sound: 'victory',
        visualEffect: 'stabilize',
        feedback: {
          es: '¡Batería de Estado Sólido LLZO estable! Cero dendritas, 18 V continuos y 1.2 MW listos para el eclipse lunar.',
          en: 'Solid-State LLZO Pack online! Zero dendrites, steady 18 V, and 1.2 MW ready for lunar eclipse transit.',
          zh: 'LLZO 固态锂电池组激活！零枝晶风险，18 V 稳定输出，从容应对月球阴影期！',
        },
      },
    ],
    defaultFailureFeedback: {
      es: 'Combina Litio (Li) + Electrolito Sólido (LLZO) + Carbono/Grafito (C) + Regulador de Voltaje (12–24 V).',
      en: 'Combine Lithium (Li) + Solid Electrolyte (LLZO) + Graphite (C) + Voltage Regulator (12–24 V).',
      zh: '请组合 锂 (Li) + 固态电解质 (LLZO) + 石墨 (C) + 稳压器（12–24 V）。',
    },
    debriefing: {
      scientificPrinciple: {
        es: 'Los electrolitos sólidos cerámicos (LLZO) sustituyen disolventes orgánicos inflamables, impidiendo que las agujas metálicas de litio (dendritas) perforen el separador y causen cortocircuitos.',
        en: 'Solid ceramic electrolytes (LLZO) replace flammable organic solvents and physically block lithium dendrites from shorting electrodes.',
        zh: '固态陶瓷电解质替代了易燃有机电解液，在物理层面阻断锂枝晶穿透引发内部短路与热失控。',
      },
      formula: 'LiₓC₆ ⇄ xLi⁺ + xe⁻ + C₆   (LLZO Solid Barrier)',
      closingDialogue: [
        {
          speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
          emotion: 'happy',
          text: {
            es: 'Reserva energética orbital asegurada. Siguiente escala: el Supercondensador de Grafeno en la proa.',
            en: 'Orbital battery reserve secured. Next stop: the bow Graphene Supercapacitor bay.',
            zh: '轨道储能系统恢复稳定！下一站：船首的石墨烯超级电容舱！',
          },
        },
      ],
    },
  },
  {
    id: 13,
    code: 'SEC-13',
    environment: 'space_earth_moon',
    title: {
      es: 'Supercondensador de Grafeno 2D',
      en: '2D Graphene Orbital Supercapacitor',
      zh: '二维石墨烯轨道超级电容器',
    },
    concept: {
      es: 'Doble Capa Eléctrica, Grafeno y Alta Capacitancia',
      en: 'Electric Double-Layer, Graphene & High Capacitance',
      zh: '双电层储能、二维石墨烯与高比容电极',
    },
    situation: {
      es: 'Una llamarada solar dirige un pulso electromagnético hacia la estación VICO-1. Debes almacenar la sobrecarga en un supercondensador ultrarrápido.',
      en: 'A solar flare beams an electromagnetic surge toward VICO-1. Store the pulse inside an ultrafast supercapacitor before shields drop.',
      zh: '太阳耀斑向 VICO-1 空间站袭来！必须在护盾失效前用高比容超级电容器瞬间吸纳脉冲电能！',
    },
    objectiveSummary: {
      es: 'Construye electrodos de Grafeno 2D (C-GR) + Aerogel Dieléctrico (AERO) + Regulador de Voltaje (V-REG) calibrado a 36 V.',
      en: 'Build 2D Graphene (C-GR) + Dielectric Aerogel (AERO) + Voltage Regulator (V-REG) tuned to 36 V.',
      zh: '使用二维石墨烯 (C-GR) + 气凝胶 (AERO) + 稳压器（36 V）吸收太阳耀斑脉冲。',
    },
    targetConditionLabel: {
      es: 'Meta: ≥ 450 kF · 36 V regulados · Escudo 100%',
      en: 'Target: ≥ 450 kF · Regulated 36 V · 100% Shield',
      zh: '目标：≥ 450 kF · 36 V 稳压 · 护盾满载',
    },
    briefing: [
      {
        speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
        emotion: 'alert',
        text: {
          es: 'Las baterías químicas son demasiado lentas para absorber una tormenta solar. Necesitamos grafeno bidimensional y aerogel nanoporoso.',
          en: 'Chemical batteries charge too slowly for a solar pulse. We need 2D graphene sheets paired with nanoporous aerogel.',
          zh: '普通化学电池充电太慢，无法承受耀斑浪涌！必须使用二维石墨烯搭配纳米多孔气凝胶！',
        },
      },
    ],
    hints: [
      {
        es: 'Pista 1: El Azufre (S) es aislante y corta el banco capacitivo dejando los escudos apagados.',
        en: 'Hint 1: Sulfur (S) insulates the circuit and drops deflector shields.',
        zh: '提示 1：硫 (S) 是绝缘体，会导致储能电路彻底断路。',
      },
      {
        es: 'Pista 2: Combina Grafeno 2D + Aerogel Dieléctrico + Regulador de Voltaje y ajusta el voltaje de bus a 32–40 V.',
        en: 'Hint 2: Combine 2D Graphene + Dielectric Aerogel + Voltage Regulator and dial bus voltage to 32–40 V.',
        zh: '提示 2：组合 石墨烯 + 气凝胶 + 稳压器，并将电压调节至 32–40 V。',
      },
    ],
    stations: [
      { id: 'storage', kind: 'storage', x: 0.14, y: 0.72, label: { es: 'Banco Grafeno', en: 'Graphene Rack', zh: '石墨烯材料库' } },
      { id: 'synthesis', kind: 'synthesis', x: 0.35, y: 0.64, label: { es: 'Deposición 2D', en: '2D Layer Bench', zh: '二维薄膜沉积台' } },
      { id: 'reactor', kind: 'reactor', x: 0.56, y: 0.55, label: { es: 'Núcleo Capacitivo', en: 'Capacitor Core', zh: '超容储能核心' } },
      { id: 'valve', kind: 'valve', x: 0.74, y: 0.66, label: { es: 'Bus Solar 36V', en: '36V Solar Bus', zh: '36V 太阳能总线' } },
      { id: 'sensors', kind: 'sensors', x: 0.88, y: 0.75, label: { es: 'Osciloscopio', en: 'Capacitor Scope', zh: '电容示波器' } },
    ],
    availableElementIds: ['GRAPHENE', 'AEROGEL', 'VOLTAGE_REGULATOR', 'Cu', 'S'],
    controls: [
      {
        id: 'busVoltage',
        type: 'slider',
        label: { es: 'Tensión del Bus Capacitivo', en: 'Capacitor Bus Voltage', zh: '电容总线电压' },
        unit: 'V',
        min: 12,
        max: 60,
        step: 4,
        defaultValue: 36,
      },
    ],
    initialMeters: {
      temperatureC: 48,
      pressureAtm: 1.0,
      integrityPct: 100,
      capacitanceKf: 12,
      voltageV: 0,
    },
    reactionMatrix: [
      {
        id: 'trap_sulfur_open',
        matchItems: ['S'],
        isTrap: true,
        integrityDelta: -18,
        emotion: 'sarcastic',
        sound: 'alarm',
        visualEffect: 'smoke',
        feedback: {
          es: '¡El Azufre aisló las placas! El pulso solar rebotó contra el casco exterior.',
          en: 'Sulfur insulated the plates! The solar pulse slammed directly into the outer hull.',
          zh: '硫使极板绝缘，太阳耀斑脉冲直接轰击了船体外壳！',
        },
      },
      {
        id: 'win_graphene_supercap',
        matchItems: ['GRAPHENE', 'AEROGEL', 'VOLTAGE_REGULATOR'],
        controlCheck: (controls) => {
          const v = Number(controls.busVoltage ?? 0);
          return v >= 32 && v <= 40;
        },
        isWin: true,
        setMeters: { capacitanceKf: 520, voltageV: 36, temperatureC: 28, circuitStable: true },
        emotion: 'happy',
        sound: 'victory',
        visualEffect: 'laser',
        feedback: {
          es: '¡Supercondensador de Grafeno a 520 kF! El pulso solar quedó almacenado en milisegundos reforzando el escudo orbital.',
          en: '520 kF Graphene Supercapacitor active! Solar surge absorbed in milliseconds, reinforcing orbital deflectors.',
          zh: '520 kF 石墨烯超级电容器上线！毫秒级吸收耀斑脉冲并强化全舰护盾！',
        },
      },
    ],
    defaultFailureFeedback: {
      es: 'Combina Lámina de Grafeno 2D + Aerogel Dieléctrico + Regulador de Voltaje (32–40 V).',
      en: 'Combine 2D Graphene Sheet + Dielectric Aerogel + Voltage Regulator (32–40 V).',
      zh: '请组合 二维石墨烯 + 气凝胶隔膜 + 稳压器（32–40 V）。',
    },
    debriefing: {
      scientificPrinciple: {
        es: 'Un solo gramo de grafeno desplegado posee más de 2,600 m² de área superficial. Combinado con aerogel forma supercondensadores que almacenan energía electrostática casi instantáneamente.',
        en: 'A single gram of graphene offers over 2,600 m² of surface area, forming electric double-layer supercapacitors capable of ultrafast charge absorption.',
        zh: '仅 1 克二维石墨烯便具备超过 2,600 平方米比表面积，与气凝胶结合可实现超快静电双电层脉冲储能。',
      },
      formula: 'C = ε · A / d   |   E = ½ · C · V²',
      closingDialogue: [
        {
          speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
          emotion: 'happy',
          text: {
            es: 'Llamarada solar absorbida sin rasguños. Hora de transmitir los planos cuánticos a la Tierra mediante teletransportación fotónica.',
            en: 'Solar surge absorbed cleanly. Time to beam quantum blueprints down to Earth via photonic teleportation.',
            zh: '太阳耀斑已被完美吸纳！现在向地球量子传输核心蓝图！',
          },
        },
      ],
    },
  },
  {
    id: 14,
    code: 'SEC-14',
    environment: 'space_earth_moon',
    title: {
      es: 'Teletransportación Fotónica Órbita-Tierra',
      en: 'Orbit-to-Earth Photonic Teleportation',
      zh: '星地光子量子隐形传态',
    },
    concept: {
      es: 'Entrelazamiento Espacial, Óptica No Lineal y Enlace Satelital',
      en: 'Space Entanglement, Nonlinear Optics & Satellite Links',
      zh: '星地量子纠缠、SPDC 参量下转换与偏振校准',
    },
    situation: {
      es: 'Desde la cúpula de VICO-1 mirando el planeta azul, debes abrir un canal cuántico inviolable con el Laboratorio Subterráneo en la Tierra.',
      en: 'From VICO-1’s observatory dome overlooking the blue planet, establish an unbreakable quantum link down to the Earth bunker.',
      zh: '站在能俯瞰蓝色地球的观测穹顶中，建立空间站与地面地下实验室之间的绝对安全量子信道！',
    },
    objectiveSummary: {
      es: 'Genera pares entrelazados con Láser UV (280nm) + Cristal BBO + Par de Bell (|Φ⁺⟩) + Filtro Polarizador.',
      en: 'Generate entangled pairs with UV Laser (280nm) + BBO Crystal + Bell Pair (|Φ⁺⟩) + Polarizing Filter.',
      zh: '组合 紫外泵浦激光 + BBO 非线性晶体 + 贝尔纠缠比特对 + 偏振滤光片，完成星地信道锁定。',
    },
    targetConditionLabel: {
      es: 'Meta: Fidelidad Cuántica ≥ 98% · Enlace Tierra Activo',
      en: 'Target: Quantum Fidelity ≥ 98% · Earth Link Locked',
      zh: '目标：量子保真度 ≥ 98% · 地球信道已锁定',
    },
    briefing: [
      {
        speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
        emotion: 'happy',
        text: {
          es: 'La atmósfera terrestre distorsiona el haz si no usamos un cristal BBO y filtro polarizador. Alinea la óptica hacia la Tierra.',
          en: 'Earth’s atmosphere scrambles beams unless we pair a nonlinear BBO crystal with precise polarization filtering.',
          zh: '地球大气层会扰动光束偏振！必须利用 BBO 非线性晶体配合偏振片完成精准对接。',
        },
      },
    ],
    hints: [
      {
        es: 'Pista 1: El Láser Rojo (700nm) no tiene suficiente energía para generar conversión descendente espontánea (SPDC) en el cristal BBO.',
        en: 'Hint 1: Red Laser (700nm) lacks the photon energy needed for BBO parametric down-conversion.',
        zh: '提示 1：红光激光能量过低，无法在 BBO 晶体中激发参量下转换。',
      },
      {
        es: 'Pista 2: Combina Láser UV (280nm) + Cristal BBO + Par de Bell (|Φ⁺⟩) + Filtro Polarizador.',
        en: 'Hint 2: Combine UV Laser (280nm) + BBO Crystal + Bell Pair (|Φ⁺⟩) + Polarizing Filter.',
        zh: '提示 2：组合 280nm 紫外激光 + BBO 晶体 + 贝尔纠缠对 + 偏振滤光片。',
      },
    ],
    stations: [
      { id: 'storage', kind: 'storage', x: 0.14, y: 0.72, label: { es: 'Óptica Cuántica', en: 'Quantum Optics', zh: '光学器件库' } },
      { id: 'synthesis', kind: 'synthesis', x: 0.35, y: 0.64, label: { es: 'Banco BBO χ²', en: 'BBO Bench', zh: 'BBO 参量合成台' } },
      { id: 'reactor', kind: 'reactor', x: 0.56, y: 0.55, label: { es: 'Emisor Telescopio', en: 'Earth Link Array', zh: '星地量子发射阵' } },
      { id: 'valve', kind: 'valve', x: 0.74, y: 0.66, label: { es: 'Compensador Polar', en: 'Polarization Lock', zh: '偏振补偿器' } },
      { id: 'sensors', kind: 'sensors', x: 0.88, y: 0.75, label: { es: 'Correlador Bell', en: 'Bell Correlator', zh: '贝尔态关联仪' } },
    ],
    availableElementIds: ['LASER_UV', 'CRYSTAL_BBO', 'QUBIT_BELL', 'POLARIZER_FILTER', 'LASER_IR'],
    controls: [],
    initialMeters: {
      temperatureC: 20,
      pressureAtm: 1.0,
      integrityPct: 100,
      entanglementFidelityPct: 14,
    },
    reactionMatrix: [
      {
        id: 'trap_ir_no_spdc',
        matchItems: ['LASER_IR'],
        isTrap: true,
        integrityDelta: -15,
        setMeters: { entanglementFidelityPct: 0 },
        emotion: 'sarcastic',
        sound: 'laser',
        visualEffect: 'laser',
        feedback: {
          es: 'Los fotones infrarrojos no generan conversión SPDC en el cristal BBO. Usa Láser UV de alta energía.',
          en: 'IR photons cannot pump SPDC inside BBO crystal. Switch to high-energy UV Laser.',
          zh: '红外光子无法在 BBO 晶体中实现参量下转换，请改用高能紫外激光。',
        },
      },
      {
        id: 'win_orbit_earth_teleport',
        matchItems: ['LASER_UV', 'CRYSTAL_BBO', 'QUBIT_BELL', 'POLARIZER_FILTER'],
        isWin: true,
        setMeters: { entanglementFidelityPct: 99, temperatureC: 21 },
        emotion: 'happy',
        sound: 'hologram',
        visualEffect: 'laser',
        feedback: {
          es: '¡Canal cuántico Órbita-Tierra al 99% de fidelidad! Datos científicos transmitidos directamente al Sector 9 sin latencia ni intercepción.',
          en: 'Orbit-to-Earth quantum channel locked at 99% fidelity! Blueprints beamed to Sector 9 with zero interception.',
          zh: '星地量子信道保真度高达 99%！核心蓝图无窃听瞬时传输至地球九号扇区！',
        },
      },
    ],
    defaultFailureFeedback: {
      es: 'Combina Láser UV (280nm) + Cristal BBO + Par de Bell (|Φ⁺⟩) + Filtro Polarizador.',
      en: 'Combine UV Laser (280nm) + BBO Crystal + Bell Pair (|Φ⁺⟩) + Polarizing Filter.',
      zh: '请组合 280nm 紫外激光 + BBO 晶体 + 贝尔纠缠对 + 偏振滤光片。',
    },
    debriefing: {
      scientificPrinciple: {
        es: 'Un cristal no lineal BBO convierte un fotón UV en dos fotones infrarrojos entrelazados (SPDC). Medir la polarización de uno en órbita fija instantáneamente la correlación del otro en Tierra.',
        en: 'A nonlinear BBO crystal splits one UV photon into two entangled photons via SPDC, enabling satellite-to-ground quantum key distribution.',
        zh: '非线性 BBO 晶体可通过自发参量下转换将单紫外光子分裂为一对偏振纠缠光子，支撑真实的卫星星地量子密钥分发。',
      },
      formula: 'ω_p = ω_s + ω_i   |   S_CHSH = 2√2 > 2',
      closingDialogue: [
        {
          speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
          emotion: 'happy',
          text: {
            es: 'Enlace terrestre confirmado. Última alarma en la cubierta superior: una anomalía de energía oscura frente a la Luna.',
            en: 'Earth link confirmed. Final red alert on the upper deck: a dark-energy singularity drifting near the Moon.',
            zh: '地球信号确认收到！顶层甲板最后一次警报：月球视野前方出现高能奇点异常！',
          },
        },
      ],
    },
  },
  {
    id: 15,
    code: 'SEC-15',
    environment: 'space_earth_moon',
    title: {
      es: 'Final Orbital: Singularidad Criogénica',
      en: 'Orbital Finale: Cryogenic Singularity',
      zh: '星际终章：低温奇点收容',
    },
    concept: {
      es: 'Antimateria, Superconductividad Extrema y Contención de Energía Oscura',
      en: 'Antimatter, Extreme Superconductivity & Singularity Containment',
      zh: '反物质磁阱、超导屏蔽与宇宙奇点收容',
    },
    situation: {
      es: 'Crisis culminante en el observatorio panorámico de VICO-1. Una micro-anomalía de 14 TeV amenaza el casco mientras la Tierra y la Luna orbitan detrás.',
      en: 'Climactic crisis in VICO-1’s panoramic observatory. A 14 TeV micro-singularity strains the hull as Earth and the Moon drift behind the portholes.',
      zh: 'VICO-1 空间站全景观测舱终极危机！14 TeV 微型奇点能量在地球与月球背景前剧烈膨胀！',
    },
    objectiveSummary: {
      es: 'Sella la anomalía con Positrón (e⁺) + Trampa de Penning (TRAP-B) + Bobinas NbTi + Helio Líquido (He-L) + Cámara 15 mK.',
      en: 'Contain the anomaly using Positron (e⁺) + Penning Trap (TRAP-B) + NbTi Coils + Liquid Helium (He-L) + 15 mK Cryostat.',
      zh: '组合 正电子 (e⁺) + 彭宁阱 + NbTi 超导线圈 + 液氦 + 15 mK 稀释制冷腔，完成宇宙奇点终极平衡！',
    },
    targetConditionLabel: {
      es: 'Meta: Anomalía 0.0 TeV · Campo ≥ 15 T · -273°C',
      en: 'Target: Anomaly 0.0 TeV · Field ≥ 15 T · -273°C',
      zh: '目标：奇点 0.0 TeV · 磁场 ≥ 15 T · -273°C',
    },
    briefing: [
      {
        speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
        emotion: 'shocked',
        text: {
          es: '¡Todo lo que aprendimos desde el Sector 1 se decide aquí! Usa antimateria calibrada, magnetismo Penning y criogenia superconductora para neutralizar la anomalía.',
          en: 'Everything since Sector 1 comes down to this! Pair calibrated antimatter, Penning confinement, and superconducting cryogenics to balance the singularity.',
          zh: '从第 1 扇区学到的全部科学知识在此汇合！用反物质对称、彭宁磁阱与极低温超导彻底平衡奇点！',
        },
      },
    ],
    hints: [
      {
        es: 'Pista 1: El Sodio (Na) o el Metano (CH₄) son materia ordinaria inestable que alimentaría la explosión de la anomalía.',
        en: 'Hint 1: Ordinary unstable fuels like Sodium (Na) or Methane (CH₄) violently feed the singularity.',
        zh: '提示 1：钠或甲烷等普通燃料只会加剧奇点爆发。',
      },
      {
        es: 'Pista 2: Combina Positrón (e⁺) + Trampa Penning (TRAP-B) + Bobinas NbTi + Helio Líquido (He-L) + Cámara 15 mK.',
        en: 'Hint 2: Combine Positron (e⁺) + Penning Trap + NbTi Coils + Liquid Helium + 15 mK Dilution Cryostat.',
        zh: '提示 2：组合 正电子 (e⁺) + 彭宁磁阱 + NbTi 线圈 + 液氦 + 15 mK 制冷腔。',
      },
    ],
    stations: [
      { id: 'storage', kind: 'storage', x: 0.14, y: 0.72, label: { es: 'Bóveda Antimateria', en: 'Antimatter Bay', zh: '反物质储备库' } },
      { id: 'synthesis', kind: 'synthesis', x: 0.35, y: 0.64, label: { es: 'Inyector Penning', en: 'Penning Injector', zh: '彭宁电磁注入台' } },
      { id: 'reactor', kind: 'reactor', x: 0.56, y: 0.55, label: { es: 'Núcleo Singularidad', en: 'Singularity Core', zh: '轨道奇点核心' } },
      { id: 'valve', kind: 'valve', x: 0.74, y: 0.66, label: { es: 'Criostato 15 mK', en: '15 mK Cryo Valve', zh: '15 mK 制冷阀' } },
      { id: 'sensors', kind: 'sensors', x: 0.88, y: 0.75, label: { es: 'Detector Gravitón', en: 'Gravity Telemetry', zh: '引力遥测控制台' } },
    ],
    availableElementIds: ['POSITRON', 'PENNING_TRAP', 'NbTi', 'HeL', 'CRYO_SHIELD', 'CH4', 'Na'],
    controls: [],
    initialMeters: {
      temperatureC: 420,
      pressureAtm: 1.5,
      integrityPct: 100,
      magneticFieldTesla: 2.0,
      coilCooled: false,
      anomalyEnergyTeV: 14.0,
    },
    reactionMatrix: [
      {
        id: 'trap_singularity_fuel',
        matchItems: ['Na'],
        isTrap: true,
        integrityDelta: -30,
        emotion: 'shocked',
        sound: 'ignition',
        visualEffect: 'explosion',
        feedback: {
          es: '¡Materia reactiva absorbida por la singularidad! Aumentó el pulso gravitacional.',
          en: 'Reactive matter consumed by the singularity! Gravitational surge spiked.',
          zh: '活泼金属被奇点吞噬，引力震荡瞬间加剧！',
        },
      },
      {
        id: 'trap_singularity_ch4',
        matchItems: ['CH4'],
        isTrap: true,
        integrityDelta: -25,
        emotion: 'sarcastic',
        sound: 'alarm',
        visualEffect: 'smoke',
        feedback: {
          es: '¿Metano contra una singularidad cuántica? Solo ensuciaste los ventanales espaciales.',
          en: 'Methane against a quantum singularity? You just smudged the orbital portholes.',
          zh: '用甲烷对抗量子奇点？你只是熏黑了宇宙舷窗而已。',
        },
      },
      {
        id: 'win_cryo_singularity',
        matchItems: ['POSITRON', 'PENNING_TRAP', 'NbTi', 'HeL', 'CRYO_SHIELD'],
        isWin: true,
        setMeters: {
          anomalyEnergyTeV: 0,
          magneticFieldTesla: 16.0,
          coilCooled: true,
          temperatureC: -273,
          pressureAtm: 1.0,
        },
        emotion: 'happy',
        sound: 'hologram',
        visualEffect: 'fusion',
        feedback: {
          es: '¡SINGULARIDAD NEUTRALIZADA A 0.0 TeV! Campo superconductor de 16 T a 15 mK estabilizado. La Tierra y la órbita están a salvo.',
          en: 'SINGULARITY CONTAINED AT 0.0 TeV! 16 T superconducting field locked at 15 mK. Earth and orbital space are safe.',
          zh: '奇点归零收容（0.0 TeV）！16 T 超导磁场与 15 mK 低温完美锁定，地球与近地轨道彻底安全！',
        },
      },
    ],
    defaultFailureFeedback: {
      es: 'Combina Positrón (e⁺) + Trampa de Penning + Bobinas NbTi + Helio Líquido (He-L) + Cámara 15 mK.',
      en: 'Combine Positron (e⁺) + Penning Trap + NbTi Coils + Liquid Helium (He-L) + 15 mK Cryostat.',
      zh: '请组合 正电子 + 彭宁磁阱 + NbTi 线圈 + 液氦 + 15 mK 稀释制冷腔。',
    },
    debriefing: {
      scientificPrinciple: {
        es: 'La simetría CPT, el confinamiento electromagnético Penning y la superconductividad criogénica extrema permiten controlar campos de energía subatómica sin contacto físico con las paredes.',
        en: 'CPT symmetry, electromagnetic Penning confinement, and extreme cryogenic superconductivity stabilize high-energy particle anomalies without wall contact.',
        zh: 'CPT 对称、彭宁电磁悬浮与极低温超导技术协同实现了高能亚原子奇点的无接触稳态收容。',
      },
      formula: 'B_crit = 16 T   |   T = 15 mK   |   ΔE → 0.0 TeV',
      closingDialogue: [
        {
          speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
          emotion: 'happy',
          text: {
            es: '¡Misión Estación VICO-1 completada! Disfruta la vista 360° de la Tierra y la Luna desde nuestro laboratorio espacial.',
            en: 'VICO-1 Station mission complete! Enjoy the 360° panoramic view of Earth and the Moon from our orbital lab.',
            zh: 'VICO-1 空间站全任务胜利通关！好好欣赏 360° 舷窗外蔚蓝的地球与明月吧！',
          },
        },
      ],
    },
  },
  // === PACK 3: BIOSFERA Y ECOSISTEMAS AL AIRE LIBRE (NIVELES 16-20) ===
  {
    id: 16,
    code: 'SEC-16',
    environment: 'eco_rainforest',
    title: {
      es: 'Dosel Amazónico y Lluvia Ácida',
      en: 'Amazon Canopy & Acid Rain',
      zh: '亚马逊热带雨林与酸雨中和',
    },
    concept: {
      es: 'Química de Suelos, Amortiguadores Naturales y Terra Preta',
      en: 'Soil Chemistry, Mineral Buffers & Biochar Remediation',
      zh: '土壤化学、天然矿石缓冲与生物炭修复',
    },
    situation: {
      es: 'Nubes industriales sulfurosas precipitan lluvia ácida (pH 3.8) sobre la estación ecológica abierta en la selva amazónica.',
      en: 'Sulfuric plumes are precipitating acid rain (pH 3.8) over our open-air Amazon canopy research outpost.',
      zh: '工业酸性羽流正导致亚马逊露天生态观测站遭遇 pH 3.8 强酸雨侵袭，威胁树冠层植被！',
    },
    objectiveSummary: {
      es: 'Restaura el suelo y la cuenca de drenaje entre pH 6.6 y 7.3 usando caliza (CaCO₃) y biocarbón sin quemar las raíces.',
      en: 'Restore soil & runoff water to pH 6.6–7.3 using Limestone (CaCO₃) and Biochar without scorching roots.',
      zh: '使用碳酸钙 (CaCO₃) 与活性生物炭将雨林土壤 pH 恢复至 6.6–7.3，切勿直接倾倒强碱灼伤根系。',
    },
    briefing: [
      {
        speaker: { es: 'Dra. Lyra Chen', en: 'Dr. Lyra Chen', zh: '陈莱拉博士' },
        emotion: 'alert',
        text: {
          es: 'El pH del suelo cayó a 3.8 bajo la lluvia tropical. Las micorrizas no sobrevivirán una hora más sin mineralización amortiguadora.',
          en: 'Soil pH dropped to 3.8 under tropical downpour. Root mycorrhizae will collapse unless we buffer it safely.',
          zh: '热带暴雨下土壤 pH 已跌至 3.8，若不温和缓冲中和，共生菌根很快就会坏死！',
        },
      },
      {
        speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
        emotion: 'sarcastic',
        text: {
          es: 'Consejo botánico: el NaOH cáustico disuelve la acidez… junto con los árboles. Busca minerales de liberación gradual.',
          en: 'Botanical tip: caustic NaOH dissolves acid… along with every tree root. Use slow-release carbonate + porous carbon.',
          zh: '植物学忠告：强碱氢氧化钠确实能降酸……但顺便也会把树根烧光，请选用温和的碳酸钙与生物炭。',
        },
      },
    ],
    hints: [
      {
        es: 'Evita usar NaOH puro sobre raíces vivas: provoca un salto alcalino tóxico.',
        en: 'Avoid dumping pure caustic NaOH on living roots—it creates toxic alkaline burn.',
        zh: '切勿向雨林根系直接投放强碱 NaOH，会造成剧烈烧根。',
      },
      {
        es: 'Combina Carbonato de Calcio (CaCO₃) + Biocarbón (C-Bio) con flujo de riego moderado (45–75%).',
        en: 'Combine Calcium Carbonate (CaCO₃) + Activated Biochar (C-Bio) with irrigation flow set to 45–75%.',
        zh: '在过滤槽组合 碳酸钙 (CaCO₃) + 活性生物炭 (C-Bio)，并将喷灌流量调至 45–75%。',
      },
    ],
    stations: [
      { id: 'storage', kind: 'storage', x: 0.14, y: 0.72, label: { es: 'Depósito Botánico', en: 'Bio Vault', zh: '生态样本库' } },
      { id: 'synthesis', kind: 'synthesis', x: 0.36, y: 0.64, label: { es: 'Biofiltro Amazónico', en: 'Rainforest Filter', zh: '生物过滤槽' } },
      { id: 'reactor', kind: 'reactor', x: 0.56, y: 0.56, label: { es: 'Torre Dosel', en: 'Canopy Hub', zh: '雨林核心塔' } },
      { id: 'valve', kind: 'valve', x: 0.75, y: 0.66, label: { es: 'Compuerta Pluvial', en: 'Rain Sluice', zh: '雨水调节闸' } },
      { id: 'sensors', kind: 'sensors', x: 0.88, y: 0.75, label: { es: 'Sonda Edáfica pH', en: 'Soil pH Probe', zh: '土壤酸碱探针' } },
    ],
    availableElementIds: ['CaCO3', 'BIOCHAR', 'NaOH', 'H2O', 'THERMAL_LASER'],
    controls: [
      {
        id: 'rainwaterFlowPct',
        type: 'slider',
        label: { es: 'Flujo de Biofiltración', en: 'Bio-Filtration Flow', zh: '生物过滤流量' },
        unit: '%',
        min: 0,
        max: 100,
        step: 5,
        defaultValue: 20,
      },
    ],
    initialMeters: {
      temperatureC: 29,
      pressureAtm: 1.0,
      integrityPct: 86,
      ph: 3.8,
    },
    targetConditionLabel: {
      es: 'Meta: pH 6.6–7.3 · Filtro CaCO₃ + C-Bio estable',
      en: 'Target: pH 6.6–7.3 · CaCO₃ + Biochar steady',
      zh: '目标：土壤 pH 6.6–7.3 · 生物炭协同过滤',
    },
    reactionMatrix: [
      {
        id: 'trap_caustic_roots',
        matchItems: ['NaOH'],
        isTrap: true,
        integrityDelta: -30,
        setMeters: { ph: 12.4 },
        emotion: 'shocked',
        sound: 'alarm',
        visualEffect: 'explosion',
        feedback: {
          es: '¡QUEMADURA CÁUSTICA (pH 12.4)! La sosa destruyó los brotes del sotobosque. Usa carbonatos minerales suaves.',
          en: 'CAUSTIC ROOT BURN (pH 12.4)! Strong lye scorched the understory roots. Switch to gentle carbonate minerals.',
          zh: '强碱灼伤警报（pH 12.4）！氢氧化钠烧毁了幼苗根系，请改用温和碳酸钙缓冲。',
        },
      },
      {
        id: 'trap_laser_rainforest',
        matchItems: ['THERMAL_LASER'],
        isTrap: true,
        integrityDelta: -25,
        temperatureDelta: 80,
        emotion: 'alert',
        sound: 'ignition',
        visualEffect: 'explosion',
        feedback: {
          es: '¡CUIDADO! Un láser térmico en la selva incendia la hojarasca húmeda en segundos.',
          en: 'DANGER! Firing a thermal laser ignites dried rainforest canopy litter!',
          zh: '危险！在热带雨林启动热激光会直接点燃林下枯枝落叶！',
        },
      },
      {
        id: 'win_amazon_remediation',
        matchItems: ['CaCO3', 'BIOCHAR'],
        controlCheck: (ctrls) => {
          const flow = Number(ctrls.rainwaterFlowPct ?? 0);
          return flow >= 45 && flow <= 75;
        },
        isWin: true,
        setMeters: { ph: 6.9, temperatureC: 25, pressureAtm: 1.0 },
        emotion: 'happy',
        sound: 'victory',
        visualEffect: 'stabilize',
        feedback: {
          es: '¡BIOCUENCA RESTAURADA A pH 6.9! El biocarbón secuestró toxinas y la caliza neutralizó la lluvia ácida.',
          en: 'RAINFOREST WATERSHED RESTORED TO pH 6.9! Biochar adsorbed toxins while limestone gently buffered acid rain.',
          zh: '亚马逊水域已恢复至 pH 6.9！生物炭高效吸附毒素，碳酸钙温和中和了强酸雨。',
        },
      },
      {
        id: 'step_low_flow',
        matchItems: ['CaCO3', 'BIOCHAR'],
        controlCheck: (ctrls) => {
          const flow = Number(ctrls.rainwaterFlowPct ?? 0);
          return flow < 45 || flow > 75;
        },
        integrityDelta: -6,
        setMeters: { ph: 5.2 },
        emotion: 'neutral',
        sound: 'bubble',
        visualEffect: 'bubbles',
        feedback: {
          es: 'Mezcla perfecta (CaCO₃ + Biocarbón), pero ajusta el flujo de biofiltración entre 45% y 75% para completar el drenaje.',
          en: 'Great mineral blend, but set Bio-Filtration Flow between 45% and 75% to stabilize soil pH.',
          zh: '配方正确！请将生物过滤流量精准调节在 45% 至 75% 之间完成渗滤修复。',
        },
      },
    ],
    defaultFailureFeedback: {
      es: 'Combina Carbonato de Calcio (CaCO₃) + Biocarbón (C-Bio) con flujo entre 45% y 75%.',
      en: 'Combine Limestone (CaCO₃) + Biochar (C-Bio) at 45–75% filtration flow.',
      zh: '请组合 碳酸钙 + 活性生物炭，并设置过滤流量 45–75%。',
    },
    debriefing: {
      scientificPrinciple: {
        es: 'El CaCO₃ reacciona con H⁺ liberando bicarbonato tampón sin disparar el pH; combinado con biocarbón (Terra Preta amazónica), retiene nutrientes esenciales.',
        en: 'CaCO₃ reacts slowly with H⁺ protons into harmless bicarbonate without toxic alkalinity spikes, while porous biochar anchors nutrients like ancient Terra Preta.',
        zh: '碳酸钙与酸逐步反应生成碳酸氢盐而不过度碱化；配合多孔生物炭（亚马逊黑土原理）可牢牢锁住水分与养分。',
      },
      formula: 'CaCO₃ + 2H⁺ → Ca²⁺ + H₂O + CO₂↑',
      closingDialogue: [
        {
          speaker: { es: 'Dra. Lyra Chen', en: 'Dr. Lyra Chen', zh: '陈莱拉博士' },
          emotion: 'happy',
          text: {
            es: 'El canto de las aves vuelve al dosel. Rumbo al Polo Norte: ¡nuestro próximo puesto es el Glaciar Ártico!',
            en: 'Canopy wildlife is thriving again. Next coordinates: the Arctic Sea Ice Dome!',
            zh: '树冠层再次响起鸟鸣！下一站坐标已锁定：北极永冻冰原观测站！',
          },
        },
      ],
    },
  },
  {
    id: 17,
    code: 'SEC-17',
    environment: 'eco_arctic',
    title: {
      es: 'Glaciar Ártico y Clatratos de Metano',
      en: 'Arctic Glacier & Methane Clathrates',
      zh: '北极冰盖反照率与甲烷笼合物封存',
    },
    concept: {
      es: 'Efecto Albedo, Nucleación Nubosa y Estabilidad Criogénica',
      en: 'Albedo Feedback, Cloud Nucleation & Permafrost Stability',
      zh: '反照率正反馈、云凝结核增亮与永冻层稳态',
    },
    situation: {
      es: 'El glaciar polar perdió su capa blanca reflectante (Albedo 34%) y amenaza con liberar bolsas de metano del permafrost.',
      en: 'Melting sea ice dropped polar Albedo to 34%, warming dark ocean pools over methane clathrate pockets.',
      zh: '极地冰面融化使地表反照率跌至 34%，深色海面持续吸热并危及地下甲烷笼合物！',
    },
    objectiveSummary: {
      es: 'Eleva el Albedo por encima de 80% y sella el permafrost bajo 0°C con TiO₂ reflectante y difusión de nubes marinas.',
      en: 'Raise polar Albedo above 80% and re-freeze permafrost below 0°C using TiO₂ + Marine Cloud Brightening.',
      zh: '联合使用高折射 TiO₂ 与海盐云凝结核扩散器，将极地反照率提升至 80% 以上并重新封冻永冻层。',
    },
    briefing: [
      {
        speaker: { es: 'Ing. Orion Vex', en: 'Eng. Orion Vex', zh: '奥里昂·维克斯工程师' },
        emotion: 'alert',
        text: {
          es: 'Cada punto de albedo perdido acelera el deshielo exponencialmente. Necesitamos reflejar radiación solar de inmediato.',
          en: 'Every percent of lost albedo compounds solar warming. We must restore ice reflectivity immediately.',
          zh: '反照率每降低一点，冰面融化就会呈指数加速，我们必须立刻重建白色高反射保护层！',
        },
      },
      {
        speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
        emotion: 'neutral',
        text: {
          es: 'Evita usar Sodio o Láser Térmico sobre hielo húmedo. Usa recubrimiento de Dióxido de Titanio y aerosol de sal marina.',
          en: 'Avoid metallic Sodium or Thermal Laser over wet ice. Combine TiO₂ coating + Marine Cloud Diffuser + Cryo Cooling.',
          zh: '严禁在潮湿冰面使用钠金属或热激光。请启用二氧化钛涂覆与海盐气溶胶微云反射。',
        },
      },
    ],
    hints: [
      {
        es: 'Nunca arrojes Sodio (Na) al agua de deshielo ni enciendas el Láser Térmico sobre el permafrost.',
        en: 'Never toss Sodium (Na) onto meltwater or use the Thermal Laser near methane ice.',
        zh: '切勿向融水投放钠金属或在甲烷冰层上方发射热激光。',
      },
      {
        es: 'Combina TiO₂ + Difusor Salino (NaCl-Mist) + Helio Líquido (He-L) con bomba salmuera activa (>= 65%).',
        en: 'Combine TiO₂ + Marine Diffuser (NaCl-Mist) + Liquid Helium (He-L) with Cryo Brine Pump >= 65%.',
        zh: '组合 TiO₂ + 海盐扩散器 (NaCl-Mist) + 液氦 (He-L)，并将低温盐水泵调至 >= 65%。',
      },
    ],
    stations: [
      { id: 'storage', kind: 'storage', x: 0.14, y: 0.72, label: { es: 'Cámara Polar', en: 'Polar Cache', zh: '极地物资舱' } },
      { id: 'synthesis', kind: 'synthesis', x: 0.35, y: 0.64, label: { es: 'Dispersor Albedo', en: 'Albedo Sprayer', zh: '反照率喷洒台' } },
      { id: 'reactor', kind: 'reactor', x: 0.56, y: 0.56, label: { es: 'Domo Glacial', en: 'Glacier Dome', zh: '冰穹观测核' } },
      { id: 'valve', kind: 'valve', x: 0.74, y: 0.66, label: { es: 'Bomba Salmuera', en: 'Brine Pump', zh: '冷盐水循环阀' } },
      { id: 'sensors', kind: 'sensors', x: 0.88, y: 0.75, label: { es: 'Radar Permafrost', en: 'Clathrate Radar', zh: '冻土雷达站' } },
    ],
    availableElementIds: ['TiO2', 'CRYSTAL_SEED', 'HeL', 'Na', 'THERMAL_LASER'],
    controls: [
      {
        id: 'cryoBrinePct',
        type: 'slider',
        label: { es: 'Bomba Criogénica Polar', en: 'Cryo Brine Circulation', zh: '极地冷盐水泵' },
        unit: '%',
        min: 0,
        max: 100,
        step: 5,
        defaultValue: 30,
      },
    ],
    initialMeters: {
      temperatureC: 4,
      pressureAtm: 1.0,
      integrityPct: 84,
      albedoPct: 34,
    },
    targetConditionLabel: {
      es: 'Meta: Albedo ≥ 80% · T ≤ -8°C',
      en: 'Target: Albedo ≥ 80% · T ≤ -8°C',
      zh: '目标：反照率 ≥ 80% · 温度 ≤ -8°C',
    },
    reactionMatrix: [
      {
        id: 'trap_na_glacier',
        matchItems: ['Na'],
        isTrap: true,
        integrityDelta: -32,
        temperatureDelta: 65,
        emotion: 'shocked',
        sound: 'ignition',
        visualEffect: 'explosion',
        feedback: {
          es: '¡DETONACIÓN EN EL HIELO! El sodio encendió el hidrógeno liberado y fracturó el glaciar.',
          en: 'ICE SHEET DETONATION! Sodium reacted explosively with meltwater and ignited escaping gas!',
          zh: '冰层爆炸！金属钠与融水剧烈反应产生氢气并引爆了表层！',
        },
      },
      {
        id: 'trap_laser_methane',
        matchItems: ['THERMAL_LASER'],
        isTrap: true,
        integrityDelta: -28,
        temperatureDelta: 90,
        emotion: 'alert',
        sound: 'ignition',
        visualEffect: 'explosion',
        feedback: {
          es: '¡FUGA DE METANO INFLAMADO! Derretir el permafrost con láser libera clatratos de CH₄.',
          en: 'METHANE FLARE! Laser melting ruptured permafrost clathrate traps!',
          zh: '甲烷喷涌燃烧！激光融化冻土直接引爆了地下甲烷笼合物！',
        },
      },
      {
        id: 'win_arctic_shield',
        matchItems: ['TiO2', 'CRYSTAL_SEED', 'HeL'],
        controlCheck: (ctrls) => Number(ctrls.cryoBrinePct ?? 0) >= 65,
        isWin: true,
        setMeters: { albedoPct: 86, temperatureC: -12, pressureAtm: 1.0 },
        emotion: 'happy',
        sound: 'freeze',
        visualEffect: 'freeze',
        feedback: {
          es: '¡ALBEDO POLAR AL 86% Y GLACIAR SELLADO A -12°C! Nubes marinas brillantes y TiO₂ protegen el Ártico.',
          en: 'ALBEDO AT 86% & ICE LOCKED AT -12°C! Marine cloud brightening and TiO₂ reflect solar flux cleanly.',
          zh: '极地反照率升至 86%，温度稳定在 -12°C！增亮低云与 TiO₂ 护盾成功保护了北极冰盖！',
        },
      },
    ],
    defaultFailureFeedback: {
      es: 'Combina TiO₂ + Difusor Salino (NaCl-Mist) + Helio Líquido (He-L) con Bomba Polar >= 65%.',
      en: 'Combine TiO₂ + Marine Cloud Diffuser (NaCl-Mist) + Liquid Helium (He-L) at Cryo Brine >= 65%.',
      zh: '请组合 TiO₂ + 海盐微云扩散器 + 液氦，并将冷盐水泵调至 >= 65%。',
    },
    debriefing: {
      scientificPrinciple: {
        es: 'El hielo fresco refleja hasta 85% de la luz solar (albedo alto), mientras que el agua oscura absorbe 90%. Restaurar la reflectividad detiene la liberación de metano.',
        en: 'Fresh snow reflects ~85% of incoming sunlight (high albedo), whereas dark open ocean absorbs ~90%. Restoring reflectivity stabilizes frozen methane hydrates.',
        zh: '洁白冰雪的反照率高达 85% 以上，而深色海水吸热率超过 90%。重建光学反射屏障可有效锁住永冻层甲烷。',
      },
      formula: 'Albedo_ice ≈ 0.86  |  CH₄·5.75H₂O (Clathrate) @ T < 0°C',
      closingDialogue: [
        {
          speaker: { es: 'Ing. Orion Vex', en: 'Eng. Orion Vex', zh: '奥里昂·维克斯工程师' },
          emotion: 'happy',
          text: {
            es: 'Aurora estable en el cielo ártico. Siguiente parada: Desierto Solar de Atacama bajo luz extrema.',
            en: 'Auroras steady above the Arctic horizon. Next waypoint: the Atacama Solar Desert.',
            zh: '北极光平稳闪耀！下一站我们将前往炽热的阿塔卡马光热沙漠！',
          },
        },
      ],
    },
  },
  {
    id: 18,
    code: 'SEC-18',
    environment: 'eco_desert',
    title: {
      es: 'Salares de Atacama y Torre Solar',
      en: 'Atacama Desert & Molten Salt Tower',
      zh: '阿塔卡马沙漠与熔盐聚光塔',
    },
    concept: {
      es: 'Energía Solar Concentrada (CSP) y Almacenamiento en Sales Fundidas',
      en: 'Concentrated Solar Power & Thermal Nitrate Salt Storage',
      zh: '塔式聚光太阳能与硝酸熔盐储热发电',
    },
    situation: {
      es: 'El receptor de la torre solar en pleno desierto supera 690°C en seco sin generar potencia suficiente para la desalinizadora.',
      en: 'The desert solar receiver tower is overheating dry above 690°C without steady megawatt output.',
      zh: '沙漠正午辐射过强，吸热塔在干烧状态下突破 690°C，未能稳定输出淡水淡化所需电力！',
    },
    objectiveSummary: {
      es: 'Circula Sales Fundidas (NaNO₃-K) + Helióstatos alineados (75–92%) para lograr ≥ 180 MW estables bajo 600°C.',
      en: 'Circulate Molten Salts + aligned Heliostats (75–92%) to achieve ≥ 180 MW clean output below 600°C.',
      zh: '将定日镜聚焦率调节至 75–92% 并注入熔盐循环与水蒸汽换热，输出 ≥ 180 MW 且塔温低于 600°C。',
    },
    briefing: [
      {
        speaker: { es: 'Comandante Nova', en: 'Commander Nova', zh: '诺娃指挥官' },
        emotion: 'alert',
        text: {
          es: '¡Atención! Concentrar los espejos al 100% sin sales fundidas fundirá la corona receptora.',
          en: 'Heads up! Focusing 100% mirrors without molten nitrate thermal fluid will melt the central receiver.',
          zh: '注意！若未注入熔盐直接拉满定日镜聚焦，吸热塔金属冠部将被直接烧穿！',
        },
      },
    ],
    hints: [
      {
        es: 'No apuntes los helióstatos sin Sales Fundidas (NaNO₃-K), y evita usar combustible fósil (CH₄).',
        en: 'Do not aim heliostats dry without Molten Salts (NaNO₃-K), and avoid burning methane.',
        zh: '切勿在没有熔盐介质时单独开启定日镜聚焦，也不要用甲烷燃烧增温。',
      },
      {
        es: 'Combina Sales Fundidas (NaNO₃-K) + Helióstatos (HELIO) + Agua (H₂O) para ciclo vapor-turbina con enfoque 75–92%.',
        en: 'Combine Molten Salts (NaNO₃-K) + Heliostats (HELIO) + Water (H₂O) steam loop with Mirror Focus at 75–92%.',
        zh: '组合 熔盐 (NaNO₃-K) + 定日镜阵列 (HELIO) + 水蒸汽循环 (H₂O)，聚焦率设定在 75–92%。',
      },
    ],
    stations: [
      { id: 'storage', kind: 'storage', x: 0.14, y: 0.72, label: { es: 'Tanque Sales', en: 'Salt Silo', zh: '熔盐储罐区' } },
      { id: 'synthesis', kind: 'synthesis', x: 0.35, y: 0.64, label: { es: 'Intercambiador', en: 'Heat Exchanger', zh: '热交换中心' } },
      { id: 'reactor', kind: 'reactor', x: 0.56, y: 0.56, label: { es: 'Torre Receptor', en: 'Solar Tower', zh: '光热吸热塔' } },
      { id: 'valve', kind: 'valve', x: 0.74, y: 0.66, label: { es: 'Campo Helióstatos', en: 'Heliostat Grid', zh: '定日镜阵列' } },
      { id: 'sensors', kind: 'sensors', x: 0.88, y: 0.75, label: { es: 'Pirheliómetro', en: 'Solar Meter', zh: '辐射计站' } },
    ],
    availableElementIds: ['MOLTEN_SALT', 'HELIOSTAT', 'H2O', 'CH4', 'Al'],
    controls: [
      {
        id: 'heliostatAimPct',
        type: 'slider',
        label: { es: 'Alineación Helióstatos', en: 'Heliostat Focus Aim', zh: '定日镜聚光率' },
        unit: '%',
        min: 0,
        max: 100,
        step: 1,
        defaultValue: 96,
      },
    ],
    initialMeters: {
      temperatureC: 695,
      pressureAtm: 1.0,
      integrityPct: 82,
      mwOutput: 35,
    },
    targetConditionLabel: {
      es: 'Meta: ≥ 180 MW · Receptor 540–590°C',
      en: 'Target: ≥ 180 MW · Receiver 540–590°C',
      zh: '目标：功率 ≥ 180 MW · 塔温 540–590°C',
    },
    reactionMatrix: [
      {
        id: 'trap_dry_heliostat',
        matchItems: ['HELIOSTAT'],
        matchExact: true,
        isTrap: true,
        integrityDelta: -30,
        temperatureDelta: 220,
        emotion: 'shocked',
        sound: 'alarm',
        visualEffect: 'melt',
        feedback: {
          es: '¡SOBRECALENTAMIENTO EN SECO (915°C)! Faltaron sales fundidas para absorber los 800 soles concentrados.',
          en: 'DRY RECEIVER MELTDOWN! You concentrated mirrors without circulating Molten Nitrate Salts!',
          zh: '吸热塔干烧熔毁警报！未注入熔盐介质就强行聚光导致温度飙升！',
        },
      },
      {
        id: 'trap_ch4_desert',
        matchItems: ['CH4'],
        isTrap: true,
        integrityDelta: -25,
        temperatureDelta: 150,
        emotion: 'alert',
        sound: 'ignition',
        visualEffect: 'explosion',
        feedback: {
          es: '¡COMBUSTIÓN INNECESARIA! El metano dispara picos térmicos en un campo de espejos solares.',
          en: 'THERMAL FLASH! Burning methane inside a concentrated solar receiver causes pressure spikes.',
          zh: '多余的碳排放与闪爆！在光学聚光塔内燃烧甲烷引发热冲击。',
        },
      },
      {
        id: 'win_solar_tower',
        matchItems: ['MOLTEN_SALT', 'HELIOSTAT', 'H2O'],
        controlCheck: (ctrls) => {
          const aim = Number(ctrls.heliostatAimPct ?? 0);
          return aim >= 75 && aim <= 92;
        },
        isWin: true,
        setMeters: { mwOutput: 210, temperatureC: 565, pressureAtm: 1.0 },
        emotion: 'happy',
        sound: 'victory',
        visualEffect: 'stabilize',
        feedback: {
          es: '¡210 MW SOLARES ESTABLES A 565°C! Las sales fundidas almacenan calor limpio para iluminar y desalinizar toda la noche.',
          en: '210 MW CLEAN SOLAR OUTPUT AT 565°C! Molten salts now store daytime desert heat for 24/7 desalination.',
          zh: '光热塔稳定输出 210 MW，温度锁定在 565°C！熔盐储热实现昼夜不停洁净发电！',
        },
      },
    ],
    defaultFailureFeedback: {
      es: 'Combina Sales Fundidas (NaNO₃-K) + Helióstatos + H₂O con alineación entre 75% y 92%.',
      en: 'Combine Molten Salts + Heliostats + Water (H₂O) with Heliostat Aim between 75% and 92%.',
      zh: '请组合 熔盐 + 定日镜 + 水循环，并将定日镜聚光率调整至 75–92%。',
    },
    debriefing: {
      scientificPrinciple: {
        es: 'La mezcla eutéctica de NaNO₃ y KNO₃ funde a 221°C y permanece líquida hasta ~590°C a presión ambiente, almacenando calor solar con altísima densidad energética.',
        en: 'Eutectic NaNO₃/KNO₃ nitrate salt melts at 221°C and remains liquid up to ~590°C at ambient pressure, storing thermal energy to run steam turbines after sunset.',
        zh: '硝酸钠与硝酸钾共晶熔盐在常压下可稳定储热至近 600°C，彻底解决太阳能间歇波动难题。',
      },
      formula: 'Q = m · c_p · ΔT   (NaNO₃ 60% / KNO₃ 40% @ 565°C)',
      closingDialogue: [
        {
          speaker: { es: 'Comandante Nova', en: 'Commander Nova', zh: '诺娃指挥官' },
          emotion: 'happy',
          text: {
            es: 'Atacama brilla con energía limpia. Próxima escala: ¡la caldera activa de un volcán geotérmico!',
            en: 'Atacama desert grid locked green. Next jump: an active Volcanic Geothermal Caldera!',
            zh: '阿塔卡马聚光塔已全面点亮！下一站：活火山口地热减排实验站！',
          },
        },
      ],
    },
  },
  {
    id: 19,
    code: 'SEC-19',
    environment: 'eco_volcanic',
    title: {
      es: 'Caldera Geotérmica y Pluma de Azufre',
      en: 'Volcanic Caldera & Sulfur Scrubber',
      zh: '火山地热裂谷与二氧化硫净化',
    },
    concept: {
      es: 'Desulfuración Alcalina (SO₂) y Mineralización de Carbonatos (CarbFix)',
      en: 'Flue-Gas Desulfurization & Basalt Mineral Carbonation',
      zh: '火山烟气碱液脱硫与橄榄石玄武岩矿化固碳',
    },
    situation: {
      es: 'Fisuras basálticas expulsan vapor geotérmico cargado con 420 ppm de SO₂ tóxico sobre la plataforma exterior.',
      en: 'Basalt vents are venting geothermal steam contaminated with 420 ppm toxic SO₂ gas across the rim station.',
      zh: '玄武岩火山裂谷喷出夹带 420 ppm 剧毒二氧化硫的高温地热蒸汽！',
    },
    objectiveSummary: {
      es: 'Reduce el SO₂ a menos de 25 ppm mediante Ducha Alcalina (NaOH-Sc) + Basalto (Mg₂SiO₄) manteniendo alivio de vapor seguro.',
      en: 'Scrub SO₂ below 25 ppm using Alkaline Scrubber + Olivine Basalt while keeping pressure relief valve open.',
      zh: '启用碱液喷淋洗涤 + 橄榄石玄武岩粉矿化，并将排气泄压阀维持开启，使 SO₂ 降至 25 ppm 以下。',
    },
    briefing: [
      {
        speaker: { es: 'Soren-X', en: 'Soren-X', zh: '索伦-X' },
        emotion: 'alert',
        text: {
          es: 'Las fumarolas lanzan ácido sulfuroso corrosivo. ¡Jamás bloquees el escape de vapor o la presión reventará la plataforma!',
          en: 'Fumaroles are spewing sulfurous mist. Never seal the steam relief exhaust or pressure will rupture the caldera deck!',
          zh: '火山喷口正持续放出强腐蚀性硫氧化物，切记绝对不能完全关闭地热泄压阀！',
        },
      },
    ],
    hints: [
      {
        es: 'Mantén abierta la Válvula de Alivio Geotérmico y nunca inyectes oxígeno ni chispas al vapor ácido.',
        en: 'Keep the Geothermal Relief Valve OPEN and avoid adding sparks near sulfurous gases.',
        zh: '务必保持地热泄压阀开启，且不要在含硫废气附近产生电火花。',
      },
      {
        es: 'Combina Ducha Alcalina (NaOH-Sc) + Basalto Olivino (Mg₂SiO₄) + Escudo Tungsteno (W) con válvula ABIERTA.',
        en: 'Combine Alkaline Scrubber (NaOH-Sc) + Olivine Basalt (Mg₂SiO₄) + Tungsten (W) baffle with Relief Valve ON.',
        zh: '组合 碱液洗涤喷雾 (NaOH-Sc) + 橄榄石玄武岩 (Mg₂SiO₄) + 耐高温钨 (W)，且开启泄压阀。',
      },
    ],
    stations: [
      { id: 'storage', kind: 'storage', x: 0.14, y: 0.72, label: { es: 'Silo Mineral', en: 'Basalt Silo', zh: '玄武岩粉仓' } },
      { id: 'synthesis', kind: 'synthesis', x: 0.35, y: 0.64, label: { es: 'Torre Lavadora', en: 'Scrubber Tower', zh: '碱雾脱硫塔' } },
      { id: 'reactor', kind: 'reactor', x: 0.56, y: 0.56, label: { es: 'Pozo Geotérmico', en: 'Caldera Vent', zh: '地热主井口' } },
      { id: 'valve', kind: 'valve', x: 0.74, y: 0.66, label: { es: 'Válvula Vapor', en: 'Steam Relief', zh: '高压泄压阀' } },
      { id: 'sensors', kind: 'sensors', x: 0.88, y: 0.75, label: { es: 'Detector SO₂', en: 'SO₂ Sensor', zh: '二氧化硫传感器' } },
    ],
    availableElementIds: ['NaOH_MIST', 'BASALT_DUST', 'W', 'H2O', 'IGNITION_SPARK'],
    controls: [
      {
        id: 'steamReliefOpen',
        type: 'toggle',
        label: { es: 'Válvula Alivio Geotérmico', en: 'Steam Pressure Relief', zh: '地热蒸汽泄压阀' },
        defaultValue: false,
      },
    ],
    initialMeters: {
      temperatureC: 340,
      pressureAtm: 1.8,
      integrityPct: 82,
      so2Ppm: 420,
    },
    targetConditionLabel: {
      es: 'Meta: SO₂ < 25 ppm · Presión ≤ 1.3 atm',
      en: 'Target: SO₂ < 25 ppm · Pressure ≤ 1.3 atm',
      zh: '目标：SO₂ < 25 ppm · 压力 ≤ 1.3 atm',
    },
    reactionMatrix: [
      {
        id: 'trap_sealed_volcano',
        matchItems: ['NaOH_MIST', 'BASALT_DUST'],
        controlCheck: (ctrls) => ctrls.steamReliefOpen !== true,
        isTrap: true,
        integrityDelta: -26,
        pressureDelta: 0.8,
        emotion: 'shocked',
        sound: 'alarm',
        visualEffect: 'explosion',
        feedback: {
          es: '¡SOBREPRESIÓN VOLCÁNICA (2.6 atm)! Abre la Válvula de Alivio Geotérmico antes de lavar los gases.',
          en: 'GEOTHERMAL OVERPRESSURE! Open the Steam Pressure Relief toggle before scrubbing volcanic plumes!',
          zh: '地热超压警报！必须先开启蒸汽泄压阀再进行洗涤净化！',
        },
      },
      {
        id: 'trap_spark_sulfur',
        matchItems: ['IGNITION_SPARK'],
        isTrap: true,
        integrityDelta: -28,
        temperatureDelta: 200,
        emotion: 'alert',
        sound: 'zap',
        visualEffect: 'spark',
        feedback: {
          es: '¡ARCO ELÉCTRICO EN FUMAROLA! Las chispas inflaman trazas de sulfuro de hidrógeno volcánico.',
          en: 'FUMAROLE ARC! Sparks ignited trace volcanic hydrogen sulfide fumes!',
          zh: '火山口电弧爆燃！火花引燃了地热废气中的硫化氢气体！',
        },
      },
      {
        id: 'win_volcano_scrub',
        matchItems: ['NaOH_MIST', 'BASALT_DUST', 'W'],
        controlCheck: (ctrls) => ctrls.steamReliefOpen === true,
        isWin: true,
        setMeters: { so2Ppm: 8, temperatureC: 118, pressureAtm: 1.1 },
        emotion: 'happy',
        sound: 'victory',
        visualEffect: 'stabilize',
        feedback: {
          es: '¡SO₂ REDUCIDO A 8 ppm! Basalto mineralizó gases ácidos y las turbinas geotérmicas generan vapor blanco limpio.',
          en: 'SO₂ SCRUBBED TO 8 ppm! Olivine basalt locked acid gases into rock while turbines hum cleanly.',
          zh: '二氧化硫成功降至 8 ppm！橄榄石将酸性气体矿化封存，地热涡轮开始输出洁净蒸汽！',
        },
      },
    ],
    defaultFailureFeedback: {
      es: 'Abre Válvula de Alivio Geotérmico y combina NaOH-Sc + Basalto Olivino (Mg₂SiO₄) + Deflector de Tungsteno (W).',
      en: 'Enable Steam Pressure Relief and combine Alkaline Scrubber + Olivine Basalt + Tungsten (W).',
      zh: '请打开地热泄压阀，并组合 碱液洗涤喷雾 + 橄榄石玄武岩粉 + 钨金属耐热挡板。',
    },
    debriefing: {
      scientificPrinciple: {
        es: 'La pulverización alcalina neutraliza el SO₂ en sulfito soluble y los silicatos de magnesio del basalto mineralizan CO₂/SO₂ en roca sólida permanente.',
        en: 'Alkaline scrubbing traps toxic SO₂ into benign sulfites while magnesium-rich olivine basalt permanently petrifies acid carbon/sulfur gases.',
        zh: '碱液喷淋可快速吸收二氧化硫，而富含镁铁硅酸盐的玄武岩可将酸性碳硫气体永久矿化为固态碳酸盐岩。',
      },
      formula: '2NaOH + SO₂ → Na₂SO₃ + H₂O   |   Mg₂SiO₄ + 2CO₂ → 2MgCO₃↓ + SiO₂',
      closingDialogue: [
        {
          speaker: { es: 'Soren-X', en: 'Soren-X', zh: '索伦-X' },
          emotion: 'happy',
          text: {
            es: 'Caldera limpia y energía geotérmica verde al 100%. Última etapa de la biosfera: ¡el Arrecife Coralino Oceánico!',
            en: 'Caldera scrubbed clean. Final Biosphere Sector ahead: the Living Coral Reef Observatory!',
            zh: '火山口尾气已洁净达标！生物圈最后一站：湛蓝珊瑚礁海洋生态站！',
          },
        },
      ],
    },
  },
  {
    id: 20,
    code: 'SEC-20',
    environment: 'eco_coral_reef',
    title: {
      es: 'Arrecife Coralino y Equilibrio Oceánico',
      en: 'Coral Reef & Ocean Alkalinity Equilibrium',
      zh: '珊瑚礁海洋酸化修复与碳酸盐平衡',
    },
    concept: {
      es: 'Equilibrio Carbonato-Bicarbonato y Energía Azul Mareomotriz',
      en: 'Seawater Carbonate Equilibrium & Blue Tidal Energy',
      zh: '海水碳酸盐化学平衡与蓝色潮汐生态供电',
    },
    situation: {
      es: 'El exceso de CO₂ disuelto acidificó la laguna coralina a pH 7.45 y redujo la saturación de carbonato a 38%, blanqueando el arrecife.',
      en: 'Excess dissolved CO₂ acidified the reef lagoon to pH 7.45 and dropped aragonite saturation to 38%, threatening coral bleaching.',
      zh: '过量二氧化碳溶于海水中导致珊瑚泻湖酸化至 pH 7.45，碳酸钙饱和度仅剩 38%，珊瑚濒临白化！',
    },
    objectiveSummary: {
      es: 'Restaura el océano a pH 8.1 y Saturación de Carbonato ≥ 95% con Tampón Bicarbonato + Caliza + Turbina Mareomotriz laminar.',
      en: 'Restore ocean pH to 8.1 and Carbonate Saturation ≥ 95% using Bicarbonate Buffer + CaCO₃ + Laminar Tidal Turbine.',
      zh: '在层流低速扩散模式下结合 海洋碳酸氢盐缓冲液 + 碳酸钙 + 潮汐微涡轮，恢复海水 pH 8.1 与 ≥ 95% 钙化饱和度。',
    },
    briefing: [
      {
        speaker: { es: 'Dra. Lyra Chen', en: 'Dr. Lyra Chen', zh: '陈莱拉博士' },
        emotion: 'neutral',
        text: {
          es: 'Los corales construyen su esqueleto con aragonito (CaCO₃). Con pH bajo, sus esqueletos se disuelven literalmente en el mar.',
          en: 'Corals build skeletons from CaCO₃ aragonite. Below pH 7.6, seawater literally dissolves living reefs.',
          zh: '珊瑚骨骼由碳酸钙构成。当海水 pH 过低时，酸性海水会直接溶解珊瑚礁骨架。',
        },
      },
      {
        speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
        emotion: 'happy',
        text: {
          es: '¡Gran final de la Misión Biosfera! Ajusta la corriente laminar entre 35% y 60% y aporta iones de calcio y bicarbonato.',
          en: 'Biosphere Finale! Keep laminar reef flow between 35% and 60% and restore balanced bicarbonate and calcium ions.',
          zh: '生物圈大结局任务！请维持 35–60% 层流分散速率，温和补充钙离子与碳酸氢根！',
        },
      },
    ],
    hints: [
      {
        es: 'Evita usar sosa fuerte (NaOH) en agua viva: asfixia las algas simbióticas zooxantelas.',
        en: 'Never pour strong NaOH directly over coral—it shocks symbiotic zooxanthellae algae.',
        zh: '切勿向活珊瑚区倾倒强碱 NaOH，会冲击杀伤共生虫黄藻。',
      },
      {
        es: 'Combina Tampón Bicarbonato (HCO₃⁻) + Carbonato de Calcio (CaCO₃) + Turbina Mareomotriz (H₂-Tidal) con corriente laminar 35–60%.',
        en: 'Combine Bicarbonate Buffer (HCO₃⁻) + CaCO₃ + Tidal Turbine (H₂-Tidal) with Laminar Current set to 35–60%.',
        zh: '组合 海洋缓冲液 (HCO₃⁻) + 碳酸钙 (CaCO₃) + 潮汐微涡轮 (H₂-Tidal)，层流流速设为 35–60%。',
      },
    ],
    stations: [
      { id: 'storage', kind: 'storage', x: 0.14, y: 0.72, label: { es: 'Vivero Coral', en: 'Coral Nursery', zh: '珊瑚培育库' } },
      { id: 'synthesis', kind: 'synthesis', x: 0.35, y: 0.64, label: { es: 'Dosificador Iónico', en: 'Ion Buffer Mixer', zh: '离子缓冲混匀台' } },
      { id: 'reactor', kind: 'reactor', x: 0.56, y: 0.56, label: { es: 'Arrecife Central', en: 'Reef Beacon', zh: '海洋生态信标' } },
      { id: 'valve', kind: 'valve', x: 0.74, y: 0.66, label: { es: 'Turbina Marea', en: 'Tidal Valve', zh: '潮汐层流阀' } },
      { id: 'sensors', kind: 'sensors', x: 0.88, y: 0.75, label: { es: 'Boya Química', en: 'Ocean Buoy', zh: '海洋水质浮标' } },
    ],
    availableElementIds: ['ALKALINE_BUFFER', 'CaCO3', 'TIDAL_CELL', 'NaOH', 'H2O'],
    controls: [
      {
        id: 'laminarFlowPct',
        type: 'slider',
        label: { es: 'Corriente Laminar Arrecife', en: 'Laminar Reef Current', zh: '珊瑚礁层流强度' },
        unit: '%',
        min: 0,
        max: 100,
        step: 5,
        defaultValue: 15,
      },
    ],
    initialMeters: {
      temperatureC: 26,
      pressureAtm: 1.0,
      integrityPct: 86,
      ph: 7.45,
      carbonateSatPct: 38,
    },
    targetConditionLabel: {
      es: 'Meta: pH 8.1 · Aragonito ≥ 95%',
      en: 'Target: pH 8.1 · Aragonite ≥ 95%',
      zh: '目标：海水 pH 8.1 · 文石饱和度 ≥ 95%',
    },
    reactionMatrix: [
      {
        id: 'trap_naoh_coral',
        matchItems: ['NaOH'],
        isTrap: true,
        integrityDelta: -32,
        setMeters: { ph: 10.6, carbonateSatPct: 18 },
        emotion: 'shocked',
        sound: 'alarm',
        visualEffect: 'bubbles',
        feedback: {
          es: '¡BLANQUEAMIENTO QUÍMICO (pH 10.6)! El NaOH precipitó hidróxido de magnesio y asfixió el coral.',
          en: 'CHEMICAL BLEACHING (pH 10.6)! Strong NaOH precipitated white sludge across living coral!',
          zh: '化学白化警报（pH 10.6）！强碱促使镁盐沉淀并伤害了珊瑚礁！',
        },
      },
      {
        id: 'win_coral_reef',
        matchItems: ['ALKALINE_BUFFER', 'CaCO3', 'TIDAL_CELL'],
        controlCheck: (ctrls) => {
          const flow = Number(ctrls.laminarFlowPct ?? 0);
          return flow >= 35 && flow <= 60;
        },
        isWin: true,
        setMeters: { ph: 8.1, carbonateSatPct: 98, temperatureC: 24, pressureAtm: 1.0 },
        emotion: 'happy',
        sound: 'hologram',
        visualEffect: 'stabilize',
        feedback: {
          es: '¡ARRECIFE FLORECIENDO A pH 8.1 Y 98% ARAGONITO! Todos los ecosistemas de la Tierra están en armonía química.',
          en: 'REEF THRIVING AT pH 8.1 & 98% ARAGONITE! Every Earth Biosphere outpost is chemically restored!',
          zh: '珊瑚礁恢复至 pH 8.1 与 98% 文石饱和度！全球五大户外生态监测站已全部治愈通关！',
        },
      },
    ],
    defaultFailureFeedback: {
      es: 'Combina Tampón Bicarbonato (HCO₃⁻) + CaCO₃ + Turbina Mareomotriz (H₂-Tidal) con corriente laminar entre 35% y 60%.',
      en: 'Combine Bicarbonate Buffer + CaCO₃ + Tidal Turbine with Laminar Reef Current between 35% and 60%.',
      zh: '请组合 海洋缓冲液 + 碳酸钙 + 潮汐微涡轮，并将层流强度设为 35–60%。',
    },
    debriefing: {
      scientificPrinciple: {
        es: 'El sistema CO₂-bicarbonato-carbonato marino regula el pH planetario en torno a 8.1 y suministra el ion CO₃²⁻ indispensable para corales y conchas.',
        en: 'The ocean carbonate-bicarbonate buffer maintains planetary seawater near pH 8.1 and preserves aragonite supersaturation for marine life.',
        zh: '海洋碳酸盐-碳酸氢盐缓冲体系维持了地球海水约 8.1 的健康碱度，为珊瑚钙化与海洋生物链提供基石。',
      },
      formula: 'CO₂ + H₂O ⇌ H₂CO₃ ⇌ H⁺ + HCO₃⁻ ⇌ 2H⁺ + CO₃²⁻',
      closingDialogue: [
        {
          speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
          emotion: 'happy',
          text: {
            es: '¡Misión Completa de los 20 Sectores! De las profundidades del búnker al espacio orbital y los cinco grandes ecosistemas vivos. Ahora desbloqueamos la Expedición Extrema (Sectores 21–25).',
            en: 'All 20 Sectors Completed! From deep containment to orbital space and five living ecosystems. Extreme Frontier (Sectors 21–25) unlocked!',
            zh: '20 大扇区全部圆满通关！现在开启极端行星与恒星远征（第 21–25 扇区）！',
          },
        },
      ],
    },
  },
  // =========================================================================
  // PACK 4: EXPEDICIÓN EXTREMA (SEC-21 .. SEC-25)
  // =========================================================================
  {
    id: 21,
    code: 'SEC-21',
    environment: 'env_deep_trench',
    title: {
      es: 'Fosa Abisal y Chimenea Hidrotermal',
      en: 'Abyssal Trench & Hydrothermal Vent',
      zh: '深海海沟与热液黑烟囱净化',
    },
    concept: {
      es: 'Química de Alta Presión y Precipitación de H₂S',
      en: 'High-Pressure Chemistry & H₂S Precipitation',
      zh: '高压水化学与硫化氢 (H₂S) 矿化沉淀',
    },
    situation: {
      es: 'A 4,200 m de profundidad, una fisura hidrotermal libera gas sulfhídrico tóxico (290 ppm H₂S) y agua ácida a 280°C bajo 4.2 atm internas.',
      en: 'At 4,200 m depth, a hydrothermal black smoker leaks toxic H₂S (290 ppm) and 280°C acidic fluid against the habitat hull.',
      zh: '在 4,200 米深海，热液黑烟囱裂隙正喷涌剧毒硫化氢 (290 ppm H₂S) 与 280°C 酸性流体，逼近观测舱外壳！',
    },
    objectiveSummary: {
      es: 'Precipita el H₂S por debajo de 15 ppm usando Lecho de Hierro (Fe²⁺-S) + Anhidrita (CaSO₄) + Bomba de Vacío con purga hidráulica activa.',
      en: 'Drop H₂S below 15 ppm with Iron Sulfide Bed (Fe²⁺-S) + Anhydrite Sealant (CaSO₄) + Vacuum Pump with vent purge ON.',
      zh: '开启高压排液阀并组合 亚铁硫化沉淀床 (Fe²⁺-S) + 硬石膏密封基质 (CaSO₄) + 真空泵，将 H₂S 降至 15 ppm 以下。',
    },
    targetConditionLabel: {
      es: 'Meta: H₂S < 15 ppm · Presión ≤ 1.2 atm',
      en: 'Target: H₂S < 15 ppm · Pressure ≤ 1.2 atm',
      zh: '目标：H₂S < 15 ppm · 压力 ≤ 1.2 atm',
    },
    briefing: [
      {
        speaker: { es: 'Ing. Orion Vega', en: 'Eng. Orion Vega', zh: '奥里昂·维加工程师' },
        emotion: 'alert',
        text: {
          es: '¡El casco de titanio soporta el océano abisal, pero el H₂S corroe las juntas y envenena los sensores en segundos!',
          en: 'The titanium dome resists abyssal crushing pressure, yet H₂S eats rubber seals and fouls sensors in seconds!',
          zh: '钛合金穹顶能抗住深海巨压，但高浓度硫化氢会瞬间腐蚀密封圈并毒害传感器！',
        },
      },
      {
        speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
        emotion: 'neutral',
        text: {
          es: 'Convierte el H₂S en sulfuro de hierro sólido insoluble y sella la falda mineral con anhidrita.',
          en: 'Lock dissolved H₂S into insoluble iron sulfide mineral and seal the chimney skirt with anhydrite.',
          zh: '利用亚铁离子将硫化氢固定为不溶性硫化铁沉淀，并用硬石膏稳固封堵热液裙边。',
        },
      },
    ],
    hints: [
      {
        es: 'Evita verter sodio metálico (Na) en agua abisal: provoca explosión exotérmica y fractura del domo.',
        en: 'Never drop metallic sodium (Na) near seawater—exothermic ignition fractures the pressure hull.',
        zh: '切勿向深海热液口投入金属钠，剧烈放热会震裂耐压舱。',
      },
      {
        es: 'Combina Fe²⁺-S + CaSO₄ + Bomba de Vacío (VAC-B) con Purga Hidráulica en ACTIVO.',
        en: 'Combine Fe²⁺-S + CaSO₄ + Vacuum Pump (VAC-B) with Hydraulic Purge ON.',
        zh: '组合 亚铁沉淀床 (Fe²⁺-S) + 硬石膏 (CaSO₄) + 真空泵 (VAC-B)，并开启高压排液阀。',
      },
    ],
    stations: [
      { id: 'storage', kind: 'storage', x: 0.14, y: 0.72, label: { es: 'Silos Minerales', en: 'Mineral Hoppers', zh: '矿物吸附料仓' } },
      { id: 'synthesis', kind: 'synthesis', x: 0.35, y: 0.64, label: { es: 'Columna Fe²⁺', en: 'Fe²⁺ Reactor', zh: '硫化沉淀塔' } },
      { id: 'reactor', kind: 'reactor', x: 0.56, y: 0.56, label: { es: 'Chimenea Abisal', en: 'Vent Manifold', zh: '黑烟囱主阀' } },
      { id: 'valve', kind: 'valve', x: 0.74, y: 0.66, label: { es: 'Purga Hidráulica', en: 'Hydro Purge', zh: '高压排液泵' } },
      { id: 'sensors', kind: 'sensors', x: 0.88, y: 0.75, label: { es: 'Sonda H₂S', en: 'H₂S Sonar', zh: 'H₂S 监测仪' } },
    ],
    availableElementIds: ['FeS_TRAP', 'CaSO4', 'VACUUM_PUMP', 'Na', 'H2O'],
    controls: [
      {
        id: 'hydroPurgeOpen',
        type: 'toggle',
        label: { es: 'Purga Hidráulica Externa', en: 'Hydraulic Vent Purge', zh: '高压外排阀' },
        defaultValue: false,
      },
    ],
    initialMeters: {
      temperatureC: 280,
      pressureAtm: 2.3,
      integrityPct: 92,
      h2sPpm: 290,
      ph: 4.1,
    },
    reactionMatrix: [
      {
        id: 'trap_na_abyss',
        matchItems: ['Na'],
        isTrap: true,
        integrityDelta: -32,
        temperatureDelta: 180,
        emotion: 'shocked',
        sound: 'ignition',
        visualEffect: 'explosion',
        feedback: {
          es: '¡Explosión subacuática! El Sodio reaccionó violentamente con el agua salada cerca del domo presurizado.',
          en: 'Subsea detonation! Metallic sodium violently ignited seawater against the pressurized dome.',
          zh: '深海爆震！金属钠与海水剧烈放热反应，严重冲击了耐压穹顶！',
        },
      },
      {
        id: 'win_abyssal_vent',
        matchItems: ['FeS_TRAP', 'CaSO4', 'VACUUM_PUMP'],
        controlCheck: (ctrls) => Boolean(ctrls.hydroPurgeOpen),
        isWin: true,
        setMeters: { h2sPpm: 6, ph: 7.4, temperatureC: 34, pressureAtm: 1.1 },
        emotion: 'happy',
        sound: 'victory',
        visualEffect: 'stabilize',
        feedback: {
          es: '¡Chimenea abisal sellada! El H₂S bajó a 6 ppm en forma de pirita mineral y la fauna bioluminiscente está a salvo.',
          en: 'Hydrothermal vent stabilized! H₂S locked to 6 ppm solid pyrite and bioluminescent vent fauna is safe.',
          zh: '深海黑烟囱已稳固封堵！H₂S 降至 6 ppm 固态硫化铁，周边发光生物群落安全无虞！',
        },
      },
    ],
    defaultFailureFeedback: {
      es: 'Usa Fe²⁺-S + CaSO₄ + VAC-B y activa la Purga Hidráulica Externa.',
      en: 'Combine Fe²⁺-S + CaSO₄ + VAC-B with Hydraulic Vent Purge ON.',
      zh: '请组合 Fe²⁺-S + CaSO₄ + VAC-B 并开启高压外排阀。',
    },
    debriefing: {
      scientificPrinciple: {
        es: 'Los iones ferrosos (Fe²⁺) capturan H₂S disuelto precipitando sulfuro de hierro (FeS) insoluble, imitando los procesos minerales naturales de los ecosistemas hidrotermales.',
        en: 'Ferrous ions (Fe²⁺) precipitate dissolved H₂S into solid iron sulfide minerals, mirroring natural hydrothermal geochemistry.',
        zh: '亚铁离子与剧毒硫化氢反应生成难溶硫化铁沉淀，还原了深海热液口天然矿化自净机制。',
      },
      formula: 'Fe²⁺ + H₂S → FeS↓ + 2H⁺   |   P = ρ·g·h',
      closingDialogue: [
        {
          speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
          emotion: 'happy',
          text: {
            es: '¡Fosa Abisal asegurada! Siguiente salto planetario: los cañones oxidados de Marte.',
            en: 'Abyssal trench secured! Next planetary jump: the rusted canyons of Mars.',
            zh: '深海热液危机解除！下一站行星跳迁：火星红色峡谷！',
          },
        },
      ],
    },
  },
  {
    id: 22,
    code: 'SEC-22',
    environment: 'env_mars_canyon',
    title: {
      es: 'Cañón Marciano y Tormenta de Perclorato',
      en: 'Mars Canyon & Perchlorate Dust Storm',
      zh: '火星峡谷沙暴与 MOXIE 原位制氧',
    },
    concept: {
      es: 'Electrólisis Sólida de CO₂ (MOXIE) y Filtración de Percloratos',
      en: 'Solid-Oxide CO₂ Electrolysis (MOXIE) & Dust Scrubbing',
      zh: '固体氧化物分解制氧 (MOXIE) 与高氯酸盐除尘',
    },
    situation: {
      es: 'Una tormenta de polvo con perclorato (82% saturación) oscurece Valles Marineris mientras el oxígeno del domo cae al 11%.',
      en: 'A toxic perchlorate dust storm (82% dust density) blankets Valles Marineris while habitat O₂ drops to 11%.',
      zh: '裹挟高氯酸盐的火星沙尘暴（浓度 82%）笼罩水手号峡谷，基地氧气急剧跌至 11%！',
    },
    objectiveSummary: {
      es: 'Filtra el polvo por debajo del 10% y genera ≥ 21% O₂ combinando Separador Ciclónico (CYC-H) + Celda MOXIE + Regulador de Voltaje (70–90% potencia térmica).',
      en: 'Filter dust below 10% and produce ≥ 21% O₂ with Perchlorate Cyclone (CYC-H) + MOXIE + Voltage Regulator (70–90% thermal drive).',
      zh: '将沙尘降至 10% 以下并恢复 ≥ 21% 氧气：组合 旋风除尘器 (CYC-H) + MOXIE + 稳压器，设定热驱动 70–90%。',
    },
    targetConditionLabel: {
      es: 'Meta: Polvo < 10% · O₂ ≥ 21% · MOXIE 70–90%',
      en: 'Target: Dust < 10% · O₂ ≥ 21% · MOXIE 70–90%',
      zh: '目标：沙尘 < 10% · O₂ ≥ 21% · 热功率 70–90%',
    },
    briefing: [
      {
        speaker: { es: 'Dra. Nova Solís', en: 'Dr. Nova Solís', zh: '诺瓦·索利斯博士' },
        emotion: 'alert',
        text: {
          es: 'El 95% del aire marciano es CO₂. ¡Si encendemos MOXIE sin filtrar el polvo de perclorato, los cátodos cerámicos morirán en minutos!',
          en: 'Mars air is 95% CO₂. Fire up MOXIE without removing perchlorate dust first and the ceramic stacks will clog instantly!',
          zh: '火星大气 95% 是二氧化碳，但如果不先过滤高氯酸盐粉尘就启动 MOXIE，陶瓷电解膜会立刻报废！',
        },
      },
    ],
    hints: [
      {
        es: 'No introduzcas agua (H₂O) en la tormenta marciana: el frío y baja presión la subliman y bloquean los filtros.',
        en: 'Do not flush with liquid H₂O during a dust storm—low Martian pressure freezes and clogs filters.',
        zh: '沙暴期间切勿注入液态水，火星低压低温会导致滤网瞬间结冰堵塞。',
      },
      {
        es: 'Combina CYC-H + MOXIE + Regulador (REG-V) y ajusta el flujo MOXIE entre 70% y 90%.',
        en: 'Combine CYC-H + MOXIE + Voltage Regulator (REG-V) with MOXIE drive set to 70–90%.',
        zh: '组合 CYC-H + MOXIE + 稳压器 (REG-V)，并将制氧驱动设为 70–90%。',
      },
    ],
    stations: [
      { id: 'storage', kind: 'storage', x: 0.14, y: 0.72, label: { es: 'Esclusa Polvo', en: 'Dust Airlock', zh: '火星气闸舱' } },
      { id: 'synthesis', kind: 'synthesis', x: 0.35, y: 0.64, label: { es: 'Filtro Ciclónico', en: 'Cyclone Filter', zh: '旋风除尘台' } },
      { id: 'reactor', kind: 'reactor', x: 0.56, y: 0.56, label: { es: 'Reactor MOXIE', en: 'MOXIE Stack', zh: 'MOXIE 制氧堆' } },
      { id: 'valve', kind: 'valve', x: 0.74, y: 0.66, label: { es: 'Inyección O₂', en: 'O₂ Manifold', zh: '供氧分配阀' } },
      { id: 'sensors', kind: 'sensors', x: 0.88, y: 0.75, label: { es: 'Sensor Polvo', en: 'Dust Lidar', zh: '激光沙尘仪' } },
    ],
    availableElementIds: ['HEPA_CYCLONE', 'MOXIE_SOEC', 'VOLTAGE_REGULATOR', 'H2O', 'O'],
    controls: [
      {
        id: 'moxieDrivePct',
        type: 'slider',
        label: { es: 'Potencia Cerámica MOXIE', en: 'MOXIE Stack Drive', zh: 'MOXIE 热驱动功率' },
        unit: '%',
        min: 10,
        max: 100,
        step: 5,
        defaultValue: 35,
      },
    ],
    initialMeters: {
      temperatureC: -58,
      pressureAtm: 0.6,
      integrityPct: 88,
      dustPct: 82,
      o2Pct: 11,
    },
    reactionMatrix: [
      {
        id: 'trap_moxie_nofilter',
        matchItems: ['MOXIE_SOEC'],
        matchExact: true,
        isTrap: true,
        integrityDelta: -26,
        setMeters: { dustPct: 90 },
        emotion: 'sarcastic',
        sound: 'alarm',
        visualEffect: 'smoke',
        feedback: {
          es: '¡Obstrucción por perclorato! MOXIE aspiró polvo tóxico directamente sin Separador Ciclónico.',
          en: 'Perchlorate fouling! MOXIE ingested raw Martian dust without Cyclone HEPA filtration.',
          zh: '高氯酸盐堵塞！未加旋风除尘器直接开机损坏了 MOXIE 电极！',
        },
      },
      {
        id: 'win_mars_moxie',
        matchItems: ['HEPA_CYCLONE', 'MOXIE_SOEC', 'VOLTAGE_REGULATOR'],
        controlCheck: (ctrls) => {
          const p = Number(ctrls.moxieDrivePct ?? 0);
          return p >= 70 && p <= 90;
        },
        isWin: true,
        setMeters: { dustPct: 4, o2Pct: 21, temperatureC: 21, pressureAtm: 1.0 },
        emotion: 'happy',
        sound: 'victory',
        visualEffect: 'stabilize',
        feedback: {
          es: '¡Aire limpio y 21% O₂ respirable! MOXIE convirtió el CO₂ marciano en oxígeno con solo 4% de polvo residual.',
          en: 'Habitat breathing 21% O₂! MOXIE cleanly converted Martian CO₂ with dust cleared down to 4%.',
          zh: '舱内空气洁净且恢复 21% 氧气！MOXIE 成功将火星二氧化碳转化为生命之气！',
        },
      },
    ],
    defaultFailureFeedback: {
      es: 'Usa CYC-H + MOXIE + REG-V con potencia MOXIE entre 70% y 90%.',
      en: 'Combine CYC-H + MOXIE + REG-V with MOXIE drive between 70% and 90%.',
      zh: '请组合 CYC-H + MOXIE + REG-V，并将热驱动功率设为 70–90%。',
    },
    debriefing: {
      scientificPrinciple: {
        es: 'La electrólisis de óxido sólido (SOEC) separa 2CO₂ → 2CO + O₂ a ~800°C usando zirconia dopada con itrio, produciendo oxígeno vital sin transportar tanques pesados desde la Tierra.',
        en: 'Solid-oxide electrolysis splits 2CO₂ → 2CO + O₂ at ~800°C across ceramic membranes, enabling sustainable life support on Mars.',
        zh: '固体氧化物电解技术可在 800°C 下实现 2CO₂ → 2CO + O₂，是火星原位资源利用的核心支柱。',
      },
      formula: '2CO₂(g) → 2CO(g) + O₂(g)   (800°C SOEC)',
      closingDialogue: [
        {
          speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
          emotion: 'happy',
          text: {
            es: '¡Marte estabilizado! Rumbo al sistema joviano: el océano subglacial de Europa.',
            en: 'Mars dome breathing cleanly! Next jump: the Jovian ice moon Europa.',
            zh: '火星前哨呼吸顺畅！下一站前往木星系统：木卫二冰下海洋！',
          },
        },
      ],
    },
  },
  {
    id: 23,
    code: 'SEC-23',
    environment: 'env_europa_ice',
    title: {
      es: 'Océano Subglacial de Europa',
      en: 'Europa Subglacial Ice Ocean',
      zh: '木卫二冰下海洋与木星辐射屏蔽',
    },
    concept: {
      es: 'Atenuación de Radiación Joviana y Perforación Criotérmica',
      en: 'Jovian Radiation Attenuation & Cryo-Thermal Drilling',
      zh: '木星强辐射防护与闭环核热融冰探测',
    },
    situation: {
      es: 'Sobre la corteza congelada de Europa (-162°C), los cinturones de Júpiter bombardean el módulo con 68 mSv/h mientras la sonda debe descender sin agrietar el hielo.',
      en: 'Above Europa’s -162°C ice crust, Jupiter’s magnetosphere blasts the station at 68 mSv/h while the probe must reach the hidden ocean safely.',
      zh: '在木卫二 -162°C 的冰面上，木星辐射带正以 68 mSv/h 轰击基地，探测仪必须在不引发冰爆的前提下穿透冰壳！',
    },
    objectiveSummary: {
      es: 'Reduce la radiación a < 0.5 mSv/h con Blindaje Boro-10 (¹⁰B-HD) + Plomo (Pb) y despliega la Sonda Criotérmica (CRYO-P) con avance térmico controlado.',
      en: 'Cut radiation below 0.5 mSv/h with Boron-10 HDPE (¹⁰B-HD) + Lead (Pb) and deploy the Cryo-Thermal Probe (CRYO-P) gently.',
      zh: '组合 硼-10 聚乙烯屏蔽板 (¹⁰B-HD) + 铅 (Pb) + 核热融冰探测仪 (CRYO-P)，将辐射压低至 0.5 mSv/h 以下。',
    },
    targetConditionLabel: {
      es: 'Meta: Radiación < 0.5 mSv/h · Sonda Activa',
      en: 'Target: Radiation < 0.5 mSv/h · Probe Safe',
      zh: '目标：辐射 < 0.5 mSv/h · 安全穿冰',
    },
    briefing: [
      {
        speaker: { es: 'Dra. Lyra Chen', en: 'Dr. Lyra Chen', zh: '陈莱拉博士' },
        emotion: 'neutral',
        text: {
          es: 'El plástico rico en hidrógeno con Boro-10 frena partículas de Júpiter mucho mejor que una plancha fina de aluminio sin crear rayos X secundarios.',
          en: 'Hydrogen-rich Boron-10 HDPE absorbs Jovian particles with far less secondary bremsstrahlung than thin metal hulls.',
          zh: '富氢硼-10 复合材料能够高效吸收木星高能粒子并避免产生强烈的次级韧致辐射。',
        },
      },
    ],
    hints: [
      {
        es: 'El Láser Térmico directo agrieta el hielo criogénico y libera géiseres presurizados.',
        en: 'Firing the Thermal Laser cracks brittle cryo-ice and blasts pressurized plumes.',
        zh: '使用高能热激光会瞬间震裂极低温冰壳并诱发高压冰喷泉！',
      },
      {
        es: 'Combina ¹⁰B-HD + Pb + Sonda Criotérmica (CRYO-P) con potencia térmica entre 40% y 65%.',
        en: 'Combine ¹⁰B-HD + Pb + Cryo-Thermal Probe (CRYO-P) with drill power between 40% and 65%.',
        zh: '组合 ¹⁰B-HD + Pb + 核热融冰仪 (CRYO-P)，并将融冰功率设在 40–65%。',
      },
    ],
    stations: [
      { id: 'storage', kind: 'storage', x: 0.14, y: 0.72, label: { es: 'Placas ¹⁰B/Pb', en: 'Shield Vault', zh: '屏蔽材料库' } },
      { id: 'synthesis', kind: 'synthesis', x: 0.35, y: 0.64, label: { es: 'Acoplador Blindaje', en: 'Shield Bay', zh: '复合屏蔽台' } },
      { id: 'reactor', kind: 'reactor', x: 0.56, y: 0.56, label: { es: 'Pozo Subglacial', en: 'Ice Borehole', zh: '冰下深钻井' } },
      { id: 'valve', kind: 'valve', x: 0.74, y: 0.66, label: { es: 'Control Criotérmico', en: 'Thermal Valve', zh: '融冰控温阀' } },
      { id: 'sensors', kind: 'sensors', x: 0.88, y: 0.75, label: { es: 'Geiger Joviano', en: 'Jovian Geiger', zh: '辐射监测仪' } },
    ],
    availableElementIds: ['B10_SHIELD', 'Pb', 'THERMAL_PROBE', 'THERMAL_LASER', 'Al'],
    controls: [
      {
        id: 'meltDrillPct',
        type: 'slider',
        label: { es: 'Calor Controlado Sonda', en: 'Probe Thermal Rate', zh: '探头控温功率' },
        unit: '%',
        min: 10,
        max: 100,
        step: 5,
        defaultValue: 25,
      },
    ],
    initialMeters: {
      temperatureC: -162,
      pressureAtm: 0.4,
      integrityPct: 90,
      radiationMsv: 68,
    },
    reactionMatrix: [
      {
        id: 'trap_europa_laser',
        matchItems: ['THERMAL_LASER'],
        isTrap: true,
        integrityDelta: -28,
        emotion: 'shocked',
        sound: 'zap',
        visualEffect: 'explosion',
        feedback: {
          es: '¡Fractura criogénica! El choque térmico del láser disparó un géiser de agua subglacial.',
          en: 'Cryo-shell fracture! Rapid laser heating ruptured a pressurized subglacial plume.',
          zh: '冰盖爆裂！热激光剧烈温差击穿了高压冰下水脉！',
        },
      },
      {
        id: 'win_europa_probe',
        matchItems: ['B10_SHIELD', 'Pb', 'THERMAL_PROBE'],
        controlCheck: (ctrls) => {
          const d = Number(ctrls.meltDrillPct ?? 0);
          return d >= 40 && d <= 65;
        },
        isWin: true,
        setMeters: { radiationMsv: 0.25, temperatureC: -8, pressureAtm: 1.0 },
        emotion: 'happy',
        sound: 'victory',
        visualEffect: 'stabilize',
        feedback: {
          es: '¡Contacto con el océano de Europa! Radiación reducida a 0.25 mSv/h y telemetría submarina activa.',
          en: 'Subglacial ocean reached! Radiation down to 0.25 mSv/h and Europa sonar online.',
          zh: '成功抵达木卫二冰下海洋！辐射降至 0.25 mSv/h，水下声呐信号清晰传回！',
        },
      },
    ],
    defaultFailureFeedback: {
      es: 'Combina ¹⁰B-HD + Pb + CRYO-P con potencia térmica entre 40% y 65%.',
      en: 'Combine ¹⁰B-HD + Pb + CRYO-P with thermal rate between 40% and 65%.',
      zh: '请组合 ¹⁰B-HD + Pb + CRYO-P，并将控温功率设为 40–65%。',
    },
    debriefing: {
      scientificPrinciple: {
        es: 'El boro-10 captura neutrones térmicos con alta sección eficaz (n + ¹⁰B → ⁷Li + α), complementando materiales densos como el plomo contra radiación cósmica intensa.',
        en: 'Boron-10 absorbs thermal neutrons via high capture cross-section, complementing dense lead shielding in extreme Jovian radiation fields.',
        zh: '硼-10 具有极高的热中子吸收截面，与高密度铅层复合可大幅削弱木星强辐射危害。',
      },
      formula: '¹⁰B + n → ⁷Li + α   |   I(x) = I₀ · e^(-μx)',
      closingDialogue: [
        {
          speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
          emotion: 'happy',
          text: {
            es: '¡Océano extraterrestre detectado! Ahora volamos hacia las brumas doradas de Titán.',
            en: 'Alien ocean telemetry locked! Next stop: the golden hydrocarbon haze of Titan.',
            zh: '外星海洋探测成功！下一站飞往金色迷雾笼罩的土卫六！',
          },
        },
      ],
    },
  },
  {
    id: 24,
    code: 'SEC-24',
    environment: 'env_titan_lakes',
    title: {
      es: 'Lagos de Metano de Titán',
      en: 'Titan Liquid Methane Lakes',
      zh: '土卫六液态甲烷湖与低温惰化控制',
    },
    concept: {
      es: 'Criogenia de Hidrocarburos e Inertización con Nitrógeno',
      en: 'Cryogenic Hydrocarbons & Nitrogen Inerting',
      zh: '极低温烃类安全利用与氮气防爆惰化',
    },
    situation: {
      es: 'Bajo la neblina naranja de Titán (-179°C, 1.5 atm de N₂), una válvula del colector de metano líquido amenaza con mezclarse con oxígeno de cabina.',
      en: 'Under Titan’s amber haze (-179°C, 1.5 atm N₂), a cryogenic methane intake valve is dangerously close to cabin oxygen seepage.',
      zh: '在土卫六橘色浓雾下（-179°C，1.5 atm 氮气），液态甲烷采集阀出现氧气渗漏风险！',
    },
    objectiveSummary: {
      es: 'Estabiliza la transferencia criogénica combinando Metano Criogénico (CH₄(l)) + Inyector de Nitrógeno (N₂-Jet) + Helio Líquido (He-L) manteniendo la purga inerte activa.',
      en: 'Stabilize cryo-transfer using Liquid Methane (CH₄(l)) + Nitrogen Purge Jet (N₂-Jet) + Liquid Helium (He-L) with Inert Blanket ON.',
      zh: '开启氮气惰化幕帘，组合 液态甲烷 (CH₄(l)) + 低温氮气吹扫器 (N₂-Jet) + 液氦 (He-L) 稳定低温输送。',
    },
    targetConditionLabel: {
      es: 'Meta: Mezcla Inerte · 1.2 atm · -162°C',
      en: 'Target: Inert Blanket · 1.2 atm · -162°C',
      zh: '目标：完全惰化防爆 · 1.2 atm',
    },
    briefing: [
      {
        speaker: { es: 'Soren-X', en: 'Soren-X', zh: '索伦-X' },
        emotion: 'neutral',
        text: {
          es: 'En la Tierra el metano es gas inflamable; en Titán llueve y forma lagos enteros. ¡Mantén el oxígeno lejos del colector!',
          en: 'On Earth methane is a greenhouse gas; on Titan it rains and forms vast black seas. Keep free oxygen completely out!',
          zh: '在地球甲烷是气体，而在土卫六它汇成整片湖海。绝对不能让游离氧气混入采集回路！',
        },
      },
    ],
    hints: [
      {
        es: 'Añadir Oxígeno (O) o Chispa de Ignición provoca deflagración instantánea de hidrocarburos.',
        en: 'Adding Oxygen (O) or Ignition Spark triggers instant cryogenic hydrocarbon deflagration.',
        zh: '引入氧气或点火火花会瞬间引爆液态甲烷！',
      },
      {
        es: 'Combina CH₄(l) + N₂-Jet + He-L con Cortina Inerte de N₂ en ACTIVO.',
        en: 'Combine CH₄(l) + N₂-Jet + He-L with Inert N₂ Blanket ON.',
        zh: '组合 CH₄(l) + N₂-Jet + He-L 并开启惰性氮气幕帘。',
      },
    ],
    stations: [
      { id: 'storage', kind: 'storage', x: 0.14, y: 0.72, label: { es: 'Bodega Criogénica', en: 'Cryo Tanks', zh: '低温储罐区' } },
      { id: 'synthesis', kind: 'synthesis', x: 0.35, y: 0.64, label: { es: 'Intercambiador CH₄', en: 'CH₄ Loop', zh: '甲烷换热台' } },
      { id: 'reactor', kind: 'reactor', x: 0.56, y: 0.56, label: { es: 'Estación Saturno', en: 'Titan Intake', zh: '湖面采集站' } },
      { id: 'valve', kind: 'valve', x: 0.74, y: 0.66, label: { es: 'Inyector N₂', en: 'N₂ Purge Valve', zh: '氮气惰化阀' } },
      { id: 'sensors', kind: 'sensors', x: 0.88, y: 0.75, label: { es: 'Espectrómetro', en: 'Gas Array', zh: '气体谱仪' } },
    ],
    availableElementIds: ['CH4_CRYO', 'N2_CRYO_JET', 'HeL', 'O', 'IGNITION_SPARK'],
    controls: [
      {
        id: 'inertBlanketOn',
        type: 'toggle',
        label: { es: 'Cortina Inerte de N₂', en: 'Inert N₂ Blanket', zh: '氮气防爆幕帘' },
        defaultValue: false,
      },
    ],
    initialMeters: {
      temperatureC: -179,
      pressureAtm: 1.5,
      integrityPct: 92,
      o2Pct: 6,
    },
    reactionMatrix: [
      {
        id: 'trap_titan_o2',
        matchItems: ['O'],
        isTrap: true,
        integrityDelta: -30,
        temperatureDelta: 260,
        emotion: 'shocked',
        sound: 'ignition',
        visualEffect: 'explosion',
        feedback: {
          es: '¡Ignición metano-oxígeno! El combustible criogénico se inflamó al entrar oxidante libre.',
          en: 'Methalox ignition! Free oxygen triggered an explosive flash inside the methane intake.',
          zh: '液氧甲烷燃爆！游离氧混入甲烷管道引发剧烈爆燃！',
        },
      },
      {
        id: 'win_titan_lakes',
        matchItems: ['CH4_CRYO', 'N2_CRYO_JET', 'HeL'],
        controlCheck: (ctrls) => Boolean(ctrls.inertBlanketOn),
        isWin: true,
        setMeters: { temperatureC: -162, pressureAtm: 1.2, o2Pct: 0 },
        emotion: 'happy',
        sound: 'victory',
        visualEffect: 'freeze',
        feedback: {
          es: '¡Colector de Titán estabilizado! Cortina de nitrógeno inerte al 100% y propelente listo para rumbo solar.',
          en: 'Titan lake intake stabilized! Inert nitrogen blanket sealed and cryogenic fuel banked.',
          zh: '土卫六甲烷采集站稳定运行！氮气防爆幕帘完美隔绝氧气，低温推进剂已满仓！',
        },
      },
    ],
    defaultFailureFeedback: {
      es: 'Usa CH₄(l) + N₂-Jet + He-L con la Cortina Inerte de N₂ activa.',
      en: 'Combine CH₄(l) + N₂-Jet + He-L with Inert N₂ Blanket ON.',
      zh: '请组合 CH₄(l) + N₂-Jet + He-L 并开启氮气防爆幕帘。',
    },
    debriefing: {
      scientificPrinciple: {
        es: 'La combustión requiere combustible, oxidante y energía de activación. En Titán abunda el metano líquido pero falta O₂ libre; mantener atmósfera inerte de N₂ garantiza transferencia segura.',
        en: 'Combustion requires fuel, oxidizer, and ignition energy. Purging pipelines with inert N₂ prevents explosive vapor-air mixtures.',
        zh: '燃烧需燃料、助燃剂与点火能三要素。利用惰性氮气置换氧气可彻底消除低温烃类燃爆风险。',
      },
      formula: 'CH₄(l) + 2O₂ → CO₂ + 2H₂O   |   N₂ = Inerte',
      closingDialogue: [
        {
          speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
          emotion: 'happy',
          text: {
            es: '¡Gran Final desbloqueado! Destino final: la Corona Solar y el Colector de Dyson.',
            en: 'Grand Finale unlocked! Final destination: the Solar Corona & Dyson Collector.',
            zh: '终极大结局解锁！最终目的地：炙热日冕与戴森球能量阵列！',
          },
        },
      ],
    },
  },
  {
    id: 25,
    code: 'SEC-25',
    environment: 'env_dyson_corona',
    title: {
      es: 'Corona Solar y Esfera de Dyson',
      en: 'Solar Corona & Dyson Swarm Finale',
      zh: '日冕风暴与戴森球终极收容',
    },
    concept: {
      es: 'Confinamiento Magneto-Térmico Estelar y Captura Fotónica',
      en: 'Stellar Magneto-Thermal Containment & Solar Swarm',
      zh: '恒星级磁热偏滤与戴森光热能量捕获',
    },
    situation: {
      es: 'Una eyección coronal golpea la plataforma Dyson a 1,250°C con solo 7.5 T de blindaje magnético. ¡Debes redirigir el plasma y generar ≥ 900 MW estables!',
      en: 'A coronal mass ejection slams the Dyson platform at 1,250°C with only 7.5 T magnetic shielding. Divert the plasma and stabilize ≥ 900 MW!',
      zh: '日冕物质抛射正以 1,250°C 猛击戴森平台，当前磁盾仅剩 7.5 T！必须偏转等离子体并实现 ≥ 900 MW 稳定输出！',
    },
    objectiveSummary: {
      es: 'Instala Celosía Dyson (SiC-Φ) + Desviador de Tungsteno (W-DIV) + Bobina NbTi con campo magnético ≥ 20 T (deslizador 80–100%).',
      en: 'Combine Dyson Lattice (SiC-Φ) + Tungsten Divertor (W-DIV) + NbTi Coil with magnetic field set to 80–100% (≥ 20 T).',
      zh: '组合 碳化硅戴森晶格 (SiC-Φ) + 钨基磁偏滤器 (W-DIV) + NbTi 超导线圈，将磁约束推至 80–100%（≥ 20 T）。',
    },
    targetConditionLabel: {
      es: 'Meta: ≥ 900 MW · Campo ≥ 20 T · ≤ 550°C',
      en: 'Target: ≥ 900 MW · Field ≥ 20 T · ≤ 550°C',
      zh: '目标：≥ 900 MW · 磁场 ≥ 20 T · ≤ 550°C',
    },
    briefing: [
      {
        speaker: { es: 'IA Central', en: 'Central AI', zh: '核心中央 AI' },
        emotion: 'alert',
        text: {
          es: 'Esta es la prueba final de Núcleo Cero. Captura la energía de la estrella sin permitir que el plasma solar toque el casco estructural.',
          en: 'This is Zero Core’s ultimate trial. Harvest raw stellar irradiance while preventing solar plasma from striking the structural hull.',
          zh: '这是零号核心的终极考验：捕获恒星级澎湃能量，同时绝不让日冕等离子体烧穿框架！',
        },
      },
      {
        speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
        emotion: 'happy',
        text: {
          es: '¡Todos los avatares, búnkeres y mundos nos han traído hasta aquí! Activa la celosía SiC y el desviador magnético.',
          en: 'Every specialist, vault, and world led to this moment! Engage the SiC lattice and magnetic divertor.',
          zh: '跨越地底、海洋、行星与星海，一切凝聚于此！启动碳化硅晶格与强磁偏滤器吧！',
        },
      },
    ],
    hints: [
      {
        es: 'El Aluminio (Al) se funde a 660°C y se vaporiza en la corona solar.',
        en: 'Aluminum (Al) melts at 660°C and vaporizes instantaneously inside the solar corona.',
        zh: '铝在 660°C 便会熔化，在日冕高温下会瞬间气化！',
      },
      {
        es: 'Combina SiC-Φ + W-DIV + NbTi con el regulador magnético entre 80% y 100%.',
        en: 'Combine SiC-Φ + W-DIV + NbTi with Magnetic Containment slider at 80–100%.',
        zh: '组合 SiC-Φ + W-DIV + NbTi，并将磁约束滑块推至 80–100%。',
      },
    ],
    stations: [
      { id: 'storage', kind: 'storage', x: 0.14, y: 0.72, label: { es: 'Reserva SiC/W', en: 'SiC/W Bay', zh: '耐热材料库' } },
      { id: 'synthesis', kind: 'synthesis', x: 0.35, y: 0.64, label: { es: 'Celosía Fotónica', en: 'Dyson Lattice', zh: '戴森光热阵' } },
      { id: 'reactor', kind: 'reactor', x: 0.56, y: 0.56, label: { es: 'Núcleo Coronal', en: 'Solar Core', zh: '日冕汇聚核' } },
      { id: 'valve', kind: 'valve', x: 0.74, y: 0.66, label: { es: 'Desviador Plasma', en: 'Plasma Divertor', zh: '磁力偏滤阀' } },
      { id: 'sensors', kind: 'sensors', x: 0.88, y: 0.75, label: { es: 'Matriz GW', en: 'GW Monitor', zh: '吉瓦监控台' } },
    ],
    availableElementIds: ['DYSON_LATTICE', 'PLASMA_DIVERTOR', 'NbTi', 'Al', 'HeL'],
    controls: [
      {
        id: 'magneticDrivePct',
        type: 'slider',
        label: { es: 'Campo Magnético Dyson', en: 'Dyson Field Drive', zh: '戴森磁盾强度' },
        unit: '%',
        min: 20,
        max: 100,
        step: 5,
        defaultValue: 40,
      },
    ],
    initialMeters: {
      temperatureC: 1250,
      pressureAtm: 1.8,
      integrityPct: 90,
      mwOutput: 240,
      magneticFieldTesla: 7.5,
    },
    reactionMatrix: [
      {
        id: 'trap_dyson_al',
        matchItems: ['Al'],
        isTrap: true,
        integrityDelta: -36,
        temperatureDelta: 300,
        emotion: 'shocked',
        sound: 'alarm',
        visualEffect: 'melt',
        feedback: {
          es: '¡Vaporización instantánea! El Aluminio (fusión 660°C) no puede soportar la corona solar a 1,250°C.',
          en: 'Instant melt-through! Aluminum (660°C melting point) vaporized inside the solar corona.',
          zh: '瞬间熔毁！铝的熔点仅 660°C，无法承受日冕极热冲击！',
        },
      },
      {
        id: 'win_dyson_corona',
        matchItems: ['DYSON_LATTICE', 'PLASMA_DIVERTOR', 'NbTi'],
        controlCheck: (ctrls) => Number(ctrls.magneticDrivePct ?? 0) >= 80,
        isWin: true,
        setMeters: {
          mwOutput: 960,
          magneticFieldTesla: 22.4,
          temperatureC: 520,
          pressureAtm: 1.0,
          coilCooled: true,
        },
        emotion: 'happy',
        sound: 'victory',
        visualEffect: 'fusion',
        feedback: {
          es: '¡ENJAMBRE DE DYSON EN LÍNEA! 960 MW limpios, campo de 22.4 T y temperatura estabilizada a 520°C. ¡Leyenda de Núcleo Cero!',
          en: 'DYSON SWARM ONLINE! 960 MW clean output, 22.4 T shield, and 520°C thermal balance. Zero Core Legend!',
          zh: '戴森球光热阵列全功率上线！960 MW 恒星清洁能源，22.4 T 强磁盾稳固，温度降至 520°C！你是零号核心传奇科学家！',
        },
      },
    ],
    defaultFailureFeedback: {
      es: 'Usa SiC-Φ + W-DIV + NbTi con el campo magnético Dyson entre 80% y 100%.',
      en: 'Combine SiC-Φ + W-DIV + NbTi with Dyson Field Drive set between 80% and 100%.',
      zh: '请组合 SiC-Φ + W-DIV + NbTi，并将磁盾强度设为 80–100%。',
    },
    debriefing: {
      scientificPrinciple: {
        es: 'La escala de Kardashev Tipo II aprovecha directamente la potencia radiada por una estrella (L = 4πR²σT⁴) mediante escudos de carburo de silicio/tungsteno y desviadores magnéticos de plasma.',
        en: 'A Kardashev Type-II swarm captures stellar flux (L = 4πR²σT⁴) using silicon-carbide optics, tungsten divertors, and high-Tesla magnetic shielding.',
        zh: '卡尔达肖夫 II 型文明通过碳化硅耐热阵面、钨基偏滤器与超导强磁约束直接收集恒星辐射能量。',
      },
      formula: 'L = 4πR²σT⁴   |   B ≥ 20 T',
      closingDialogue: [
        {
          speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
          emotion: 'happy',
          text: {
            es: '¡HAS COMPLETADO LOS 25 SECTORES DE NÚCLEO CERO! Del laboratorio subterráneo a la Esfera de Dyson.',
            en: 'ALL 25 SECTORS OF ZERO CORE MASTERED! From the subterranean reactor to the Dyson Swarm!',
            zh: '你已通关零号核心全部 25 大扇区！从地下反应堆一直征服到戴森球恒星阵列！',
          },
        },
      ],
    },
  },
];

export const SECRET_LEVELS_DATA: LevelDefinition[] = [
  {
    id: 101,
    code: 'SEC-S1',
    isSecret: true,
    environment: 'space_earth_moon',
    title: {
      es: 'Cámara Secreta: Cristal de Antimateria',
      en: 'Secret Vault: Antimatter Crystal',
      zh: '隐藏密室：反物质晶体库',
    },
    concept: {
      es: 'Aniquilación Materia-Antimateria y Trampas de Penning',
      en: 'Matter-Antimatter Annihilation & Penning Traps',
      zh: '正反物质湮灭与彭宁电磁阱',
    },
    situation: {
      es: 'Has desbloqueado una cámara oculta tras la compuerta blindada. Un positrón (e⁺) inestable oscila peligrosamente cerca de la pared metálica.',
      en: 'You breached a hidden bunker behind the blast door. An unstable positron (e⁺) is oscillating dangerously close to the metallic wall.',
      zh: '你打开了装甲密室门！一颗不稳定正电子 (e⁺) 正在金属壁附近剧烈震荡，随时可能湮灭爆炸。',
    },
    objectiveSummary: {
      es: 'Activa la Trampa Magnética de Penning (TRAP-B) con Bomba de Vacío Inferior (VAC-B) para suspender el Positrón (e⁺) sin contacto.',
      en: 'Engage the Penning Magnetic Trap (TRAP-B) + Vacuum Pump (VAC-B) to suspend the Positron (e⁺) in ultra-high vacuum.',
      zh: '开启彭宁磁阱 (TRAP-B) 与真空泵 (VAC-B)，在超高真空中零接触悬浮约束正电子 (e⁺)。',
    },
    targetConditionLabel: {
      es: 'Meta: Positrón (e⁺) + Trampa Penning + Vacío',
      en: 'Target: Positron (e⁺) + Penning Trap + Vacuum',
      zh: '目标：正电子 (e⁺) + 彭宁阱 + 真空泵',
    },
    briefing: [
      {
        speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
        emotion: 'shocked',
        text: {
          es: '¡Bóveda secreta S1 descubierta! El Dr. Vance escondió antimateria real aquí. Si toca gas residual o metal, E = mc² nos convertirá en fotones gamma.',
          en: 'Secret Vault S1 discovered! Dr. Vance hid real antimatter here. If it touches residual gas or metal, E = mc² turns us into gamma rays.',
          zh: '发现 S1 秘密宝库！万斯博士在这里藏了反物质。若触碰普通气体或金属壁，E = mc² 将引发猛烈伽马湮灭！',
        },
      },
    ],
    hints: [
      {
        es: 'Pista 1: No introduzcas Hidrógeno (H) ni metales: el contacto directo con antimateria causa aniquilación instantánea.',
        en: 'Hint 1: Do not introduce Hydrogen (H) or metals—matter contact triggers instant annihilation.',
        zh: '提示 1：切勿投入氢或普通金属，正反物质接触会瞬间湮灭。',
      },
      {
        es: 'Pista 2: Combina Positrón (e⁺) + Trampa de Penning (TRAP-B) + Bomba de Vacío Inferior (VAC-B) con vacío activo.',
        en: 'Hint 2: Combine Positron (e⁺) + Penning Trap (TRAP-B) + Vacuum Pump (VAC-B) with pump active.',
        zh: '提示 2：组合 正电子 (e⁺) + 彭宁阱 (TRAP-B) + 下层真空泵 (VAC-B)。',
      },
    ],
    stations: [
      { id: 'storage', kind: 'storage', x: 0.14, y: 0.72, label: { es: 'Criogenia S1', en: 'S1 Cryo Bank', zh: 'S1 低温库' } },
      { id: 'synthesis', kind: 'synthesis', x: 0.35, y: 0.64, label: { es: 'Bobina Penning', en: 'Penning Coil', zh: '彭宁电磁台' } },
      { id: 'reactor', kind: 'reactor', x: 0.56, y: 0.56, label: { es: 'Núcleo Positrón', en: 'Positron Core', zh: '反物质约束腔' } },
      { id: 'valve', kind: 'valve', x: 0.74, y: 0.66, label: { es: 'Bomba Vacío Ultra', en: 'Ultra-Vacuum', zh: '超高真空泵' } },
      { id: 'sensors', kind: 'sensors', x: 0.88, y: 0.75, label: { es: 'Espectrómetro 511keV', en: '511keV Array', zh: '伽马谱仪' } },
    ],
    availableElementIds: ['POSITRON', 'PENNING_TRAP', 'VACUUM_PUMP', 'H', 'Cu'],
    controls: [
      {
        id: 'vacuumActive',
        type: 'toggle',
        label: { es: 'Ultra Alto Vacío', en: 'Ultra-High Vacuum', zh: '超高真空泵开关' },
        defaultValue: true,
      },
    ],
    initialMeters: {
      temperatureC: 18,
      pressureAtm: 1.0,
      integrityPct: 100,
      magneticFieldTesla: 4.0,
    },
    reactionMatrix: [
      {
        id: 'trap_antimatter_boom',
        matchItems: ['H'],
        isTrap: true,
        integrityDelta: -35,
        temperatureDelta: 420,
        emotion: 'shocked',
        sound: 'ignition',
        visualEffect: 'explosion',
        feedback: {
          es: '¡Aniquilación e⁻ + e⁺! El Hidrógeno chocó con el Positrón liberando radiación gamma de 511 keV.',
          en: 'Annihilation e⁻ + e⁺! Hydrogen collided with the Positron releasing 511 keV gamma bursts.',
          zh: '正负电子湮灭！氢原子撞击正电子引发高能伽马爆发！',
        },
      },
      {
        id: 'trap_copper_contact',
        matchItems: ['Cu'],
        isTrap: true,
        integrityDelta: -30,
        emotion: 'shocked',
        sound: 'zap',
        visualEffect: 'spark',
        feedback: {
          es: 'El Cobre es materia bariónica ordinaria: tocar el positrón dañó la pared magnética.',
          en: 'Copper is ordinary matter: contacting the positron scorched the trap walls.',
          zh: '铜属于普通物质，触碰反物质导致磁壁严重受损！',
        },
      },
      {
        id: 'win_penning_trap',
        matchItems: ['POSITRON', 'PENNING_TRAP', 'VACUUM_PUMP'],
        controlCheck: (controls) => Boolean(controls.vacuumActive),
        isWin: true,
        setMeters: { magneticFieldTesla: 9.5, pressureAtm: 0.2, temperatureC: 12 },
        emotion: 'happy',
        sound: 'victory',
        visualEffect: 'fusion',
        feedback: {
          es: '¡Confinamiento Penning perfecto! El positrón levita en ultra alto vacío sin tocar un solo átomo de materia.',
          en: 'Perfect Penning confinement! The positron levitates in ultra-high vacuum without touching a single atom.',
          zh: '彭宁电磁约束成功！正电子在超高真空中完美悬浮，零接触湮灭风险！',
        },
      },
    ],
    defaultFailureFeedback: {
      es: 'Combina Positrón (e⁺) + Trampa de Penning (TRAP-B) + Bomba de Vacío Inferior (VAC-B) con Ultra Alto Vacío activo.',
      en: 'Combine Positron (e⁺) + Penning Trap (TRAP-B) + Vacuum Pump (VAC-B) with Ultra-High Vacuum ON.',
      zh: '请组合 正电子 + 彭宁磁阱 + 真空泵，并开启超高真空。',
    },
    debriefing: {
      scientificPrinciple: {
        es: 'La antimateria posee carga opuesta a la materia ordinaria y se aniquila liberando energía E = 2mc². Las trampas de Penning combinan campos magnéticos y eléctricos en vacío extremo para suspender partículas cargadas sin contacto físico.',
        en: 'Antimatter annihilates upon touching matter via E = 2mc². Penning traps pair axial magnetic fields and quadrupole electric fields inside ultra-high vacuum to suspend charged antiparticles safely.',
        zh: '反物质与普通物质接触会遵循 E = 2mc² 完全湮灭。彭宁阱利用超高真空中的强磁场与四极电场实现无接触悬浮约束。',
      },
      formula: 'e⁺ + e⁻ → 2γ (511 keV)   |   E = mc²',
      closingDialogue: [
        {
          speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
          emotion: 'happy',
          text: {
            es: 'Antimateria asegurada y recursos extra transferidos a tu inventario táctico.',
            en: 'Antimatter secured and bonus tactical supplies transferred to your stockpile.',
            zh: '反物质库已完全稳固！额外科研资源已汇入你的战术储备。',
          },
        },
      ],
    },
  },
  {
    id: 102,
    code: 'SEC-S2',
    isSecret: true,
    environment: 'space_earth_moon',
    title: {
      es: 'Cámara Secreta: Condensado Bose-Einstein',
      en: 'Secret Vault: Bose-Einstein Condensate',
      zh: '隐藏密室：玻色-爱因斯坦凝聚态',
    },
    concept: {
      es: 'Enfriamiento Láser Doppler y Quinto Estado de la Materia',
      en: 'Doppler Laser Cooling & Fifth State of Matter',
      zh: '激光多普勒冷却与物质第五态',
    },
    situation: {
      es: 'Esta cámara criogénica oculta intenta sincronizar átomos de Rubidio-87 (⁸⁷Rb) en una sola onda cuántica coherente sin congelarlos en hielo sólido.',
      en: 'This hidden cryogenic vault aims to merge Rubidium-87 (⁸⁷Rb) atoms into a single coherent quantum wave without freezing into solid ice.',
      zh: '这座秘密极低温室正试图让铷-87 (⁸⁷Rb) 原子气同步进入单一量子波函数态。',
    },
    objectiveSummary: {
      es: 'Combina Rubidio-87 (⁸⁷Rb) + Trampa Magneto-Óptica (MOT-L) + Helio Líquido (He-L) para alcanzar superfluidez a nanokelvins.',
      en: 'Combine Rubidium-87 (⁸⁷Rb) + Magneto-Optical Trap (MOT-L) + Liquid Helium (He-L) to achieve nanokelvin superfluidity.',
      zh: '组合 铷-87 (⁸⁷Rb) + 磁光阱 (MOT-L) + 液氦 (He-L) 实现纳开尔文超流体冷凝。',
    },
    targetConditionLabel: {
      es: 'Meta: ⁸⁷Rb + MOT-L + He-L · Coherencia BEC',
      en: 'Target: ⁸⁷Rb + MOT-L + He-L · BEC Coherence',
      zh: '目标：⁸⁷Rb + MOT-L + He-L · 量子凝聚相干',
    },
    briefing: [
      {
        speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
        emotion: 'happy',
        text: {
          es: '¡Cámara S2! Aquí la temperatura roza el cero absoluto (-273°C): cientos de átomos dejan de actuar como individuos y se funden en una sola super-onda cuántica.',
          en: 'Secret Vault S2! Near absolute zero (-273°C), hundreds of atoms stop behaving individually and fuse into one macroscopic quantum wave.',
          zh: 'S2 秘密实验室！接近绝对零度时，成百上千个原子不再各自运动，而是融合成同一道宏观量子波！',
        },
      },
    ],
    hints: [
      {
        es: 'Pista 1: No uses Láser Térmico ni Agua: el calor o la humedad destruyen la longitud de onda de De Broglie.',
        en: 'Hint 1: Avoid Thermal Laser or Water—heat or moisture collapses the atomic De Broglie wavelength.',
        zh: '提示 1：绝对不能用热激光或水，热量会瞬间破坏德布罗意波相干。',
      },
      {
        es: 'Pista 2: Usa ⁸⁷Rb + Trampa Magneto-Óptica (MOT-L) + Helio Líquido (He-L).',
        en: 'Hint 2: Combine ⁸⁷Rb + Magneto-Optical Trap (MOT-L) + Liquid Helium (He-L).',
        zh: '提示 2：选择 ⁸⁷Rb + 磁光阱激光冷却器 (MOT-L) + 液氦 (He-L)。',
      },
    ],
    stations: [
      { id: 'storage', kind: 'storage', x: 0.14, y: 0.72, label: { es: 'Ampolla ⁸⁷Rb', en: '⁸⁷Rb Ampoule', zh: '铷-87 原子源' } },
      { id: 'synthesis', kind: 'synthesis', x: 0.35, y: 0.64, label: { es: 'Láseres MOT', en: 'MOT Optics', zh: '磁光阱阵列' } },
      { id: 'reactor', kind: 'reactor', x: 0.56, y: 0.56, label: { es: 'Cavidad BEC', en: 'BEC Cavity', zh: '凝聚态共振腔' } },
      { id: 'valve', kind: 'valve', x: 0.74, y: 0.66, label: { es: 'Línea He-L', en: 'He-L Cryo Line', zh: '液氦冷却阀' } },
      { id: 'sensors', kind: 'sensors', x: 0.88, y: 0.75, label: { es: 'Interferómetro', en: 'Atom Interferometer', zh: '原子干涉仪' } },
    ],
    availableElementIds: ['Rb87', 'MOT_COOLER', 'HeL', 'THERMAL_LASER', 'H2O'],
    controls: [],
    initialMeters: {
      temperatureC: -180,
      pressureAtm: 0.5,
      integrityPct: 100,
    },
    reactionMatrix: [
      {
        id: 'trap_bec_heat',
        matchItems: ['THERMAL_LASER'],
        isTrap: true,
        integrityDelta: -25,
        temperatureDelta: 220,
        emotion: 'sarcastic',
        sound: 'alarm',
        visualEffect: 'spark',
        feedback: {
          es: '¡El Láser Térmico vaporizó la nube cuántica! Para un Condensado Bose-Einstein necesitas enfriamiento Doppler MOT, no calor.',
          en: 'Thermal Laser boiled away the quantum cloud! Bose-Einstein Condensate requires MOT Doppler cooling, not heat.',
          zh: '高能热激光把原子云全蒸发了！你需要的是多普勒激光冷却，不是加热！',
        },
      },
      {
        id: 'win_bec_superfluid',
        matchItems: ['Rb87', 'MOT_COOLER', 'HeL'],
        isWin: true,
        setMeters: { temperatureC: -273, pressureAtm: 0.2, coilCooled: true },
        emotion: 'happy',
        sound: 'victory',
        visualEffect: 'freeze',
        feedback: {
          es: '¡Condensado Bose-Einstein formado a -273°C! Los átomos de Rubidio-87 oscilan al unísono como un superfluido sin fricción.',
          en: 'Bose-Einstein Condensate achieved at -273°C! Rubidium-87 atoms oscillate in unison as a frictionless superfluid.',
          zh: '在 -273°C 成功制备玻色-爱因斯坦凝聚态！铷-87 原子化作零黏滞超流体波！',
        },
      },
    ],
    defaultFailureFeedback: {
      es: 'Para formar el Condensado Bose-Einstein combina Rubidio-87 (⁸⁷Rb) + Trampa Magneto-Óptica (MOT-L) + Helio Líquido (He-L).',
      en: 'Combine Rubidium-87 (⁸⁷Rb) + Magneto-Optical Trap (MOT-L) + Liquid Helium (He-L) to create the BEC.',
      zh: '请组合 铷-87 (⁸⁷Rb) + 磁光阱 (MOT-L) + 液氦 (He-L)。',
    },
    debriefing: {
      scientificPrinciple: {
        es: 'Cuando átomos bosónicos como el ⁸⁷Rb se enfrían a nanokelvins, sus ondas cuánticas de De Broglie se superponen y colapsan en el estado de mínima energía compartiendo una única función de onda macroscópica.',
        en: 'Cooling bosonic ⁸⁷Rb atoms to nanokelvins stretches their De Broglie wavelengths until they overlap into one shared macroscopic quantum wavefunction.',
        zh: '当 ⁸⁷Rb 玻色子原子冷却至纳开尔文温区时，其德布罗意波长重叠并凝聚为同一宏观量子波函数。',
      },
      formula: 'λ_dB = h / √(2π · m · k_B · T)',
      closingDialogue: [
        {
          speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
          emotion: 'happy',
          text: {
            es: 'Superfluidez cuántica perfecta. Datos milikelvin guardados en nuestro núcleo.',
            en: 'Quantum superfluidity perfected. Millikelvin logs saved to core memory.',
            zh: '完美超流体达成！极低温数据已安全写入核心档案。',
          },
        },
      ],
    },
  },
  {
    id: 103,
    code: 'SEC-S3',
    isSecret: true,
    environment: 'space_earth_moon',
    title: {
      es: 'Cámara Secreta: Santuario de Entrelazamiento',
      en: 'Secret Vault: Quantum Entanglement Sanctuary',
      zh: '隐藏密室：量子纠缠圣殿',
    },
    concept: {
      es: 'Coherencia Cuántica, Estados de Bell y Aislamiento Criogénico',
      en: 'Quantum Coherence, Bell States & Cryo-Isolation',
      zh: '量子相干性、贝尔纠缠态与极低温隔离',
    },
    situation: {
      es: 'Has encontrado el procesador cuántico secreto del Dr. Vance. Sus cúbits sufren decoherencia por ruido térmico antes de sincronizar la clave criptográfica.',
      en: 'You discovered Dr. Vance’s secret quantum processor. Thermal noise is causing qubit decoherence before cryptographic key sync completes.',
      zh: '你发现了万斯博士的秘密量子处理圣殿。热噪声正导致纠缠量子比特退相干坍缩。',
    },
    objectiveSummary: {
      es: 'Aísla el Par Entrelazado de Bell (|Φ⁺⟩) dentro de la Cámara de Dilución 15 mK (15mK) con Plomo (Pb) y Oro (Au) superconductor.',
      en: 'Isolate the Entangled Bell Pair (|Φ⁺⟩) inside the 15 mK Dilution Cryostat (15mK) shielded by Lead (Pb) and Gold (Au) wiring.',
      zh: '将贝尔纠缠比特对 (|Φ⁺⟩) 置入 15 mK 稀释制冷腔中，配合铅 (Pb) 屏蔽与黄金 (Au) 引线维持相干。',
    },
    targetConditionLabel: {
      es: 'Meta: |Φ⁺⟩ + 15 mK + Pb + Au · Coherencia 100%',
      en: 'Target: |Φ⁺⟩ + 15 mK + Pb + Au · 100% Coherence',
      zh: '目标：|Φ⁺⟩ + 15 mK + Pb + Au · 100% 相干',
    },
    briefing: [
      {
        speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
        emotion: 'happy',
        text: {
          es: '¡El Santuario Cuántico S3! Si protegemos el par de Bell contra vibraciones térmicas y radiación externa, desbloquearás la llave criptográfica maestra del Dr. Vance.',
          en: 'Secret Vault S3! Shield this Bell qubit pair from thermal vibration and stray radiation to unlock Dr. Vance’s master cipher.',
          zh: 'S3 量子圣殿！只要屏蔽热噪声与环境辐射，就能锁定万斯博士的终极量子密钥！',
        },
      },
    ],
    hints: [
      {
        es: 'Pista 1: El Láser UV rompe la superposición cuántica provocando medición prematura.',
        en: 'Hint 1: Firing the UV Laser forces premature measurement and collapses entanglement.',
        zh: '提示 1：紫外激光光子会强行测量并破坏量子纠缠叠加态。',
      },
      {
        es: 'Pista 2: Combina Par Entrelazado (|Φ⁺⟩) + Cámara 15 mK + Plomo (Pb) + Oro (Au).',
        en: 'Hint 2: Combine Bell Pair (|Φ⁺⟩) + 15 mK Cryostat + Lead (Pb) + Gold (Au).',
        zh: '提示 2：组合 贝尔纠缠对 (|Φ⁺⟩) + 15 mK 制冷腔 + 铅 (Pb) + 金 (Au)。',
      },
    ],
    stations: [
      { id: 'storage', kind: 'storage', x: 0.14, y: 0.72, label: { es: 'Criostato 15mK', en: '15mK Rack', zh: '稀释制冷架' } },
      { id: 'synthesis', kind: 'synthesis', x: 0.35, y: 0.64, label: { es: 'Puerta Bell |Φ⁺⟩', en: 'Bell Gate |Φ⁺⟩', zh: '贝尔门合成台' } },
      { id: 'reactor', kind: 'reactor', x: 0.56, y: 0.56, label: { es: 'QPU Núcleo S3', en: 'S3 QPU Core', zh: '量子处理圣殿核心' } },
      { id: 'valve', kind: 'valve', x: 0.74, y: 0.66, label: { es: 'Escudo Pb/Au', en: 'Pb/Au Shield', zh: '铅金屏蔽阀' } },
      { id: 'sensors', kind: 'sensors', x: 0.88, y: 0.75, label: { es: 'Tomografía Qubit', en: 'Qubit Analyzer', zh: '量子态层析仪' } },
    ],
    availableElementIds: ['QUBIT_BELL', 'CRYO_SHIELD', 'Pb', 'Au', 'LASER_UV'],
    controls: [],
    initialMeters: {
      temperatureC: 12,
      pressureAtm: 0.4,
      integrityPct: 100,
    },
    reactionMatrix: [
      {
        id: 'trap_uv_decohere',
        matchItems: ['LASER_UV'],
        isTrap: true,
        integrityDelta: -25,
        emotion: 'shocked',
        sound: 'zap',
        visualEffect: 'laser',
        feedback: {
          es: '¡Decoherencia forzada! Los fotones UV midieron el cúbit antes de tiempo y destruyeron el entrelazamiento.',
          en: 'Forced decoherence! UV photons measured the qubit prematurely and collapsed entanglement.',
          zh: '强行退相干坍缩！紫外光子过早测量了量子比特，破坏了贝尔纠缠态！',
        },
      },
      {
        id: 'win_quantum_sanctuary',
        matchItems: ['QUBIT_BELL', 'CRYO_SHIELD', 'Pb', 'Au'],
        isWin: true,
        setMeters: { temperatureC: -273, coilCooled: true, circuitStable: true },
        emotion: 'happy',
        sound: 'hologram',
        visualEffect: 'fusion',
        feedback: {
          es: '¡Entrelazamiento perfecto |Φ⁺⟩ = (|00⟩+|11⟩)/√2! Coherencia cuántica al 100% dentro del criostato de 15 mK.',
          en: 'Perfect Bell entanglement |Φ⁺⟩ = (|00⟩+|11⟩)/√2! 100% quantum coherence locked inside the 15 mK cryostat.',
          zh: '完美贝尔纠缠 |Φ⁺⟩ = (|00⟩+|11⟩)/√2！15 mK 极低温内实现 100% 量子相干！',
        },
      },
    ],
    defaultFailureFeedback: {
      es: 'Combina Par Entrelazado de Bell (|Φ⁺⟩) + Cámara 15 mK + Plomo (Pb) + Oro (Au) para mantener la coherencia cuántica.',
      en: 'Combine Entangled Bell Pair (|Φ⁺⟩) + 15 mK Dilution Cryostat + Lead (Pb) + Gold (Au).',
      zh: '请组合 贝尔纠缠比特对 + 15 mK 稀释制冷腔 + 铅 (Pb) + 金 (Au)。',
    },
    debriefing: {
      scientificPrinciple: {
        es: 'El entrelazamiento cuántico correlaciona instantáneamente dos cúbits en un estado de Bell compartido. Mantenerlos aislados térmicamente a 15 mK y blindados evita que el entorno colapse su superposición.',
        en: 'Quantum entanglement correlates two qubits inside a shared Bell state. Keeping them thermally isolated at 15 mK and radiation-shielded prevents environmental decoherence.',
        zh: '量子纠缠使两个比特共享同一贝尔态波函数。通过 15 mK 极低温与辐射屏蔽隔绝环境干扰，方可维持量子计算所需的相干时间。',
      },
      formula: '|Φ⁺⟩ = (|00⟩ + |11⟩) / √2   |   T = 15 mK',
      closingDialogue: [
        {
          speaker: { es: 'LUX-7', en: 'LUX-7', zh: 'LUX-7' },
          emotion: 'happy',
          text: {
            es: 'Clave criptográfica cuántica completada. Estás listo para los futuros Sectores 11–15.',
            en: 'Quantum cipher locked in. You are ready for the upcoming Expansion Pack (Sectors 11–15).',
            zh: '量子终极密钥已锁定！你已准备好迎接未来的第 11–15 扩展扇区！',
          },
        },
      ],
    },
  },
];

export function getLevelById(id: number): LevelDefinition {
  return (
    LEVELS_DATA.find((lvl) => lvl.id === id) ??
    SECRET_LEVELS_DATA.find((lvl) => lvl.id === id) ??
    LEVELS_DATA[0]
  );
}
