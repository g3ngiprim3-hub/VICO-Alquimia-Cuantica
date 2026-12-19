import type { AvatarId, AvatarProfileDef } from '../types/game';

export const AVATARS_DATA: AvatarProfileDef[] = [
  {
    id: 'kael',
    name: { es: 'Kael Vance', en: 'Kael Vance', zh: '凯尔·万斯' },
    role: {
      es: 'Técnico Cuántico Sector 9',
      en: 'Sector 9 Quantum Tech',
      zh: '第9扇区量子技师',
    },
    bio: {
      es: 'Especialista en contención térmica, reacciones críticas y despliegue rápido en búnkeres.',
      en: 'Specialist in thermal containment, critical reactions, and bunker rapid deployment.',
      zh: '热控收容、临界反应与地下掩体快速响应专家。',
    },
    suitPrimary: '#0f2744',
    suitSecondary: '#1e3a8a',
    visorColor: '#22d3ee',
    accentColor: '#38bdf8',
    crestStyle: 'visor',
  },
  {
    id: 'lyra',
    name: { es: 'Dra. Lyra Chen', en: 'Dr. Lyra Chen', zh: '陈莱拉博士' },
    role: {
      es: 'Bióloga de Biosfera & pH',
      en: 'Biosphere & pH Biologist',
      zh: '生物圈与酸碱生态学家',
    },
    bio: {
      es: 'Experta en remediación amazónica, equilibrio iónico marino y filtros de biocarbón.',
      en: 'Expert in rainforest remediation, ocean alkalinity, and biochar bio-filters.',
      zh: '精通雨林酸雨修复、海洋缓冲体系与生物炭吸附过滤。',
    },
    suitPrimary: '#064e3b',
    suitSecondary: '#047857',
    visorColor: '#6ee7b7',
    accentColor: '#fbbf24',
    crestStyle: 'scanner',
  },
  {
    id: 'orion',
    name: { es: 'Ing. Orion Vex', en: 'Eng. Orion Vex', zh: '奥里昂·维克斯工程师' },
    role: {
      es: 'Maestro en Criogenia & Glaciares',
      en: 'Cryo & Glacial Engineer',
      zh: '低温超导与极地工程师',
    },
    bio: {
      es: 'Diseñador de imanes superconductores NbTi y escudos de albedo en el Ártico.',
      en: 'Architect of NbTi superconducting magnets and Arctic permafrost albedo shields.',
      zh: 'NbTi 超导磁体与北极永冻层反照率护盾核心架构师。',
    },
    suitPrimary: '#1e1b4b',
    suitSecondary: '#312e81',
    visorColor: '#c4b5fd',
    accentColor: '#818cf8',
    crestStyle: 'cryo',
  },
  {
    id: 'nova',
    name: { es: 'Comandante Nova', en: 'Commander Nova', zh: '诺娃指挥官' },
    role: {
      es: 'Piloto Orbital & Energía Solar',
      en: 'Orbital Pilot & Solar Grid',
      zh: '轨道领航员与聚光能源专家',
    },
    bio: {
      es: 'Comanda maniobras en órbita lunar y torres de sales fundidas en desiertos extremos.',
      en: 'Leads lunar orbital maneuvers and concentrated molten-salt solar towers.',
      zh: '负责地月轨道机动与极端荒漠熔盐光热塔调度。',
    },
    suitPrimary: '#881337',
    suitSecondary: '#be123c',
    visorColor: '#fde047',
    accentColor: '#fda4af',
    crestStyle: 'solar',
  },
  {
    id: 'soren',
    name: { es: 'Soren-X', en: 'Soren-X', zh: '索伦-X' },
    role: {
      es: 'Especialista Geotérmico Pesado',
      en: 'Heavy Geothermal Specialist',
      zh: '重装地热与材料合成专家',
    },
    bio: {
      es: 'Exotraje de titanio preparado para calderas volcánicas, SO₂ y síntesis de alta presión.',
      en: 'Titanium exosuit engineered for volcanic calderas, SO₂ scrubbing, and high-pressure synthesis.',
      zh: '配备钛合金重装外骨骼，专攻火山口脱硫与高压合成任务。',
    },
    suitPrimary: '#1e293b',
    suitSecondary: '#334155',
    visorColor: '#fb923c',
    accentColor: '#f59e0b',
    crestStyle: 'heavy',
  },
];

export function getAvatarById(id?: AvatarId): AvatarProfileDef {
  return AVATARS_DATA.find((a) => a.id === id) ?? AVATARS_DATA[0];
}
