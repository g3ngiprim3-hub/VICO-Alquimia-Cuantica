import type { AchievementDef } from '../types/game';

export const ACHIEVEMENTS_CATALOG: AchievementDef[] = [
  {
    id: 'first_day_no_boom',
    iconName: 'shield',
    title: {
      es: 'Sin Rasguños',
      en: 'Without a Scratch',
      zh: '毫发无伤',
    },
    description: {
      es: 'Estabiliza el Sector 1 conservando al menos 85% de integridad del núcleo.',
      en: 'Stabilize Sector 1 while keeping at least 85% core integrity.',
      zh: '在保持至少 85% 核心完整度的情况下稳定第 1 扇区。',
    },
  },
  {
    id: 'ph_master',
    iconName: 'flask',
    title: {
      es: 'Maestro del pH',
      en: 'Master of pH',
      zh: '酸碱平衡大师',
    },
    description: {
      es: 'Neutraliza el conducto ácido del Sector 3 exactamente entre pH 6.8 y 7.2.',
      en: 'Neutralize the Sector 3 acid duct precisely within pH 6.8 to 7.2.',
      zh: '将第 3 扇区酸性管道精确中和至 pH 6.8–7.2。',
    },
  },
  {
    id: 'reckless_chemist',
    iconName: 'flame',
    title: {
      es: 'Científico Temerario',
      en: 'Reckless Scientist',
      zh: '无畏科学家',
    },
    description: {
      es: 'Activa al menos 3 trampas experimentales divertidas en el laboratorio.',
      en: 'Trigger at least 3 experimental lab traps during your containment runs.',
      zh: '在实验过程中累计触发至少 3 次趣味化学陷阱。',
    },
  },
  {
    id: 'sector9_savior',
    iconName: 'trophy',
    title: {
      es: 'Salvador del Sector 9',
      en: 'Savior of Sector 9',
      zh: '九号扇区拯救者',
    },
    description: {
      es: 'Completa los primeros 5 sectores y enciende el portal de hidrógeno limpio.',
      en: 'Complete the first 5 sectors and ignite the clean hydrogen portal.',
      zh: '完成前 5 个危机扇区并点燃清洁氢能源传送门。',
    },
  },
  {
    id: 'quantum_scholar',
    iconName: 'book',
    title: {
      es: 'Erudito Cuántico',
      en: 'Quantum Scholar',
      zh: '量子百科学者',
    },
    description: {
      es: 'Inspecciona al menos 8 fichas distintas en la Tabla Periódica del laboratorio.',
      en: 'Inspect at least 8 different entries in the Periodic Table catalog.',
      zh: '在实验室元素周期表中查阅至少 8 种不同条目的详情。',
    },
  },
  {
    id: 'photon_architect',
    iconName: 'zap',
    title: {
      es: 'Arquitecto de Fotones',
      en: 'Photon Architect',
      zh: '光子架构师',
    },
    description: {
      es: 'Desbloquea la cerradura fotoeléctrica del Sector 8 usando luz UV polarizada sobre Cesio.',
      en: 'Unlock the Sector 8 photoelectric lock using polarized UV light on Cesium.',
      zh: '使用偏振紫外光照射铯板，成功开启第 8 扇区光电锁。',
    },
  },
  {
    id: 'plasma_physicist',
    iconName: 'atom',
    title: {
      es: 'Físico del Plasma',
      en: 'Plasma Physicist',
      zh: '等离子体物理学家',
    },
    description: {
      es: 'Logra la fusión magnética Deuterio-Tritio estable en el Sector 10.',
      en: 'Achieve stable Deuterium-Tritium magnetic fusion in Sector 10.',
      zh: '在第 10 扇区成功实现稳定的氘-氚磁约束核聚变。',
    },
  },
  {
    id: 'quantum_master_10',
    iconName: 'award',
    title: {
      es: 'Maestro Cuántico 10/10',
      en: 'Quantum Master 10/10',
      zh: '量子大师 10/10',
    },
    description: {
      es: 'Completa los 10 sectores del Núcleo Cero y reproduce el mensaje final del Dr. Vance.',
      en: 'Complete all 10 Zero Core sectors and unlock Dr. Vance’s final transmission.',
      zh: '通关全部 10 个零号核心扇区并解锁万斯博士的最终全息通讯。',
    },
  },
];
