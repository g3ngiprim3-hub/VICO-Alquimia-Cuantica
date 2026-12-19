import type { PyramidQuestionDef } from '../types/game';

/**
 * 50 structured trilingual questions: 5 categories × 10 escalating pyramid tiers (1..10).
 */
export const PYRAMID_QUESTIONS: PyramidQuestionDef[] = [
  // CHEMISTRY (1..10)
  {
    id: 'chem-1', tier: 1, category: 'chemistry', xpReward: 40, correctIndex: 1,
    prompt: { es: '¿Cuál es el símbolo químico del agua?', en: 'What is the chemical formula for water?', zh: '水的化学式是什么？' },
    options: [
      { es: 'CO₂', en: 'CO₂', zh: 'CO₂' },
      { es: 'H₂O', en: 'H₂O', zh: 'H₂O' },
      { es: 'O₂', en: 'O₂', zh: 'O₂' },
      { es: 'NaCl', en: 'NaCl', zh: 'NaCl' },
    ],
    hint: { es: 'Dos átomos de hidrógeno y uno de oxígeno.', en: 'Two hydrogen atoms bonded to one oxygen.', zh: '两个氢原子与一个氧原子结合。' },
  },
  {
    id: 'chem-2', tier: 2, category: 'chemistry', xpReward: 60, correctIndex: 2,
    prompt: { es: '¿Qué valor indica un pH exactamente neutro?', en: 'Which pH value represents exact neutrality?', zh: '哪一个 pH 值表示完全中性？' },
    options: [
      { es: '0.0', en: '0.0', zh: '0.0' },
      { es: '4.5', en: '4.5', zh: '4.5' },
      { es: '7.0', en: '7.0', zh: '7.0' },
      { es: '14.0', en: '14.0', zh: '14.0' },
    ],
    hint: { es: 'Está justo en la mitad de la escala de 0 a 14.', en: 'Right in the middle of the 0–14 scale.', zh: '位于 0 到 14 标尺的正中央。' },
  },
  {
    id: 'chem-3', tier: 3, category: 'chemistry', xpReward: 85, correctIndex: 0,
    prompt: { es: '¿Qué gas representa cerca del 78% del aire?', en: 'Which gas makes up roughly 78% of Earth’s air?', zh: '哪种气体约占地球大气的 78%？' },
    options: [
      { es: 'Nitrógeno (N₂)', en: 'Nitrogen (N₂)', zh: '氮气 (N₂)' },
      { es: 'Oxígeno (O₂)', en: 'Oxygen (O₂)', zh: '氧气 (O₂)' },
      { es: 'Argón (Ar)', en: 'Argon (Ar)', zh: '氩气 (Ar)' },
      { es: 'Helio (He)', en: 'Helium (He)', zh: '氦气 (He)' },
    ],
    hint: { es: 'Es un gas inerte muy abundante.', en: 'An abundant largely inert diatomic gas.', zh: '一种非常丰富且性质稳定的双原子气体。' },
  },
  {
    id: 'chem-4', tier: 4, category: 'chemistry', xpReward: 110, correctIndex: 3,
    prompt: { es: '¿Qué metal alcalino reacciona violentamente con agua?', en: 'Which alkali metal reacts violently with water?', zh: '哪种碱金属遇水会剧烈反应？' },
    options: [
      { es: 'Oro (Au)', en: 'Gold (Au)', zh: '金 (Au)' },
      { es: 'Cobre (Cu)', en: 'Copper (Cu)', zh: '铜 (Cu)' },
      { es: 'Platino (Pt)', en: 'Platinum (Pt)', zh: '铂 (Pt)' },
      { es: 'Sodio (Na)', en: 'Sodium (Na)', zh: '钠 (Na)' },
    ],
    hint: { es: 'Su símbolo proviene del latín Natrium.', en: 'Its symbol comes from Latin Natrium.', zh: '它的元素符号是 Na。' },
  },
  {
    id: 'chem-5', tier: 5, category: 'chemistry', xpReward: 150, correctIndex: 1,
    prompt: { es: '¿Cómo se llama el paso directo de sólido a gas?', en: 'What is the direct transition from solid to gas called?', zh: '物质直接从固态变为气态叫什么？' },
    options: [
      { es: 'Condensación', en: 'Condensation', zh: '凝结' },
      { es: 'Sublimación', en: 'Sublimation', zh: '升华' },
      { es: 'Fusión', en: 'Melting', zh: '熔化' },
      { es: 'Decantación', en: 'Decantation', zh: '倾析' },
    ],
    hint: { es: 'Lo hace el hielo seco (CO₂ sólido).', en: 'Dry ice (solid CO₂) does this.', zh: '干冰（固态二氧化碳）会发生这种现象。' },
  },
  {
    id: 'chem-6', tier: 6, category: 'chemistry', xpReward: 200, correctIndex: 2,
    prompt: { es: '¿Qué compuesto neutraliza suavemente un ácido fuerte?', en: 'Which compound safely buffers a strong acid spill?', zh: '哪种化合物能温和安全地中和强酸泄漏？' },
    options: [
      { es: 'H₂SO₄', en: 'H₂SO₄', zh: 'H₂SO₄' },
      { es: 'HCl', en: 'HCl', zh: 'HCl' },
      { es: 'NaHCO₃', en: 'NaHCO₃', zh: 'NaHCO₃' },
      { es: 'Cl₂', en: 'Cl₂', zh: 'Cl₂' },
    ],
    hint: { es: 'Es el bicarbonato de sodio.', en: 'Commonly known as baking soda.', zh: '俗称小苏打。' },
  },
  {
    id: 'chem-7', tier: 7, category: 'chemistry', xpReward: 260, correctIndex: 0,
    prompt: { es: '¿Por qué el SF₆ se acumula en el suelo del laboratorio?', en: 'Why does SF₆ pool near the laboratory floor?', zh: '为什么六氟化硫 (SF₆) 会沉积在地面？' },
    options: [
      { es: 'Es ~5× más denso que el aire', en: 'It is ~5× denser than air', zh: '密度约为空气的 5 倍' },
      { es: 'Se congela a 40 °C', en: 'It freezes at 40 °C', zh: '它在 40°C 结冰' },
      { es: 'Es magnético', en: 'It is ferromagnetic', zh: '它具有铁磁性' },
      { es: 'Reacciona con vidrio', en: 'It reacts with glass', zh: '它与玻璃反应' },
    ],
    hint: { es: 'Su masa molar es altísima (146 g/mol).', en: 'Its molar mass is very high (146 g/mol).', zh: '它的摩尔质量高达 146 g/mol。' },
  },
  {
    id: 'chem-8', tier: 8, category: 'chemistry', xpReward: 340, correctIndex: 3,
    prompt: { es: '¿Qué metal resiste hasta ~3,422 °C sin fundirse?', en: 'Which metal withstands ~3,422 °C before melting?', zh: '哪种金属能耐受高达约 3,422°C 才熔化？' },
    options: [
      { es: 'Aluminio (Al)', en: 'Aluminum (Al)', zh: '铝 (Al)' },
      { es: 'Plomo (Pb)', en: 'Lead (Pb)', zh: '铅 (Pb)' },
      { es: 'Sodio (Na)', en: 'Sodium (Na)', zh: '钠 (Na)' },
      { es: 'Tungsteno (W)', en: 'Tungsten (W)', zh: '钨 (W)' },
    ],
    hint: { es: 'Se usa en filamentos y desviadores de plasma.', en: 'Used in filaments and plasma divertors.', zh: '广泛用于灯丝和等离子偏滤器。' },
  },
  {
    id: 'chem-9', tier: 9, category: 'chemistry', xpReward: 440, correctIndex: 1,
    prompt: { es: '¿Qué catalizador acelera la celda de hidrógeno limpia?', en: 'Which catalyst accelerates clean hydrogen fuel cells?', zh: '哪种催化剂能加速清洁氢燃料电池反应？' },
    options: [
      { es: 'Azufre (S)', en: 'Sulfur (S)', zh: '硫 (S)' },
      { es: 'Platino (Pt)', en: 'Platinum (Pt)', zh: '铂 (Pt)' },
      { es: 'Mercurio (Hg)', en: 'Mercury (Hg)', zh: '汞 (Hg)' },
      { es: 'Fósforo (P)', en: 'Phosphorus (P)', zh: '磷 (P)' },
    ],
    hint: { es: 'Metal noble de símbolo Pt.', en: 'A noble metal with symbol Pt.', zh: '符号为 Pt 的贵金属。' },
  },
  {
    id: 'chem-10', tier: 10, category: 'chemistry', xpReward: 600, correctIndex: 2,
    prompt: { es: '¿Qué divide la electrólisis SOEC tipo MOXIE en Marte?', en: 'What does Mars MOXIE SOEC electrolysis split?', zh: '火星 MOXIE 高温电解将什么分解为氧气？' },
    options: [
      { es: 'CH₄ en C y O₂', en: 'CH₄ into C and O₂', zh: '将甲烷分解为碳和氧' },
      { es: 'N₂ en NO y O₂', en: 'N₂ into NO and O₂', zh: '将氮气分解' },
      { es: 'CO₂ en O₂ y CO', en: 'CO₂ into O₂ and CO', zh: '将 CO₂ 分解为 O₂ 和 CO' },
      { es: 'Ar en He y O₂', en: 'Ar into He and O₂', zh: '将氩气分解' },
    ],
    hint: { es: 'Aprovecha la atmósfera marciana rica en dióxido de carbono.', en: 'Uses the carbon-dioxide-rich Martian atmosphere.', zh: '利用火星富含二氧化碳的大气。' },
  },

  // PHYSICS (1..10)
  {
    id: 'phys-1', tier: 1, category: 'physics', xpReward: 40, correctIndex: 0,
    prompt: { es: '¿En qué unidad se mide la corriente eléctrica?', en: 'What SI unit measures electric current?', zh: '电流的国际单位是什么？' },
    options: [
      { es: 'Amperio (A)', en: 'Ampere (A)', zh: '安培 (A)' },
      { es: 'Tesla (T)', en: 'Tesla (T)', zh: '特斯拉 (T)' },
      { es: 'Pascal (Pa)', en: 'Pascal (Pa)', zh: '帕斯卡 (Pa)' },
      { es: 'Kelvin (K)', en: 'Kelvin (K)', zh: '开尔文 (K)' },
    ],
    hint: { es: 'Su símbolo es la letra A.', en: 'Its symbol is the letter A.', zh: '单位符号为 A。' },
  },
  {
    id: 'phys-2', tier: 2, category: 'physics', xpReward: 60, correctIndex: 2,
    prompt: { es: '¿Qué material es un excelente semiconductor?', en: 'Which element is the classic computer semiconductor?', zh: '哪种元素是最经典的半导体材料？' },
    options: [
      { es: 'Plomo (Pb)', en: 'Lead (Pb)', zh: '铅 (Pb)' },
      { es: 'Helio (He)', en: 'Helium (He)', zh: '氦 (He)' },
      { es: 'Silicio (Si)', en: 'Silicon (Si)', zh: '硅 (Si)' },
      { es: 'Azufre (S)', en: 'Sulfur (S)', zh: '硫 (S)' },
    ],
    hint: { es: 'Da nombre al valle tecnológico de California.', en: 'It named California’s tech valley.', zh: '硅谷因它而得名。' },
  },
  {
    id: 'phys-3', tier: 3, category: 'physics', xpReward: 85, correctIndex: 1,
    prompt: { es: '¿En qué unidad se mide la intensidad de un campo magnético?', en: 'Which unit measures magnetic flux density?', zh: '磁感应强度的国际单位是什么？' },
    options: [
      { es: 'Julio (J)', en: 'Joule (J)', zh: '焦耳 (J)' },
      { es: 'Tesla (T)', en: 'Tesla (T)', zh: '特斯拉 (T)' },
      { es: 'Ohm (Ω)', en: 'Ohm (Ω)', zh: '欧姆 (Ω)' },
      { es: 'Hercio (Hz)', en: 'Hertz (Hz)', zh: '赫兹 (Hz)' },
    ],
    hint: { es: 'Lleva el apellido de Nikola Tesla.', en: 'Named after Nikola Tesla.', zh: '以科学家尼古拉·特斯拉命名。' },
  },
  {
    id: 'phys-4', tier: 4, category: 'physics', xpReward: 110, correctIndex: 3,
    prompt: { es: '¿Qué radiación es más fácil de frenar con plomo denso?', en: 'Which radiation requires dense lead shielding?', zh: '哪种辐射需要高密度铅板进行屏蔽？' },
    options: [
      { es: 'Ondas de radio', en: 'Radio waves', zh: '无线电波' },
      { es: 'Sonido audible', en: 'Audible sound', zh: '声波' },
      { es: 'Luz infrarroja', en: 'Infrared light', zh: '红外光' },
      { es: 'Rayos gamma (γ)', en: 'Gamma rays (γ)', zh: '伽马射线 (γ)' },
    ],
    hint: { es: 'Son fotones de altísima energía nuclear.', en: 'Ultra-high-energy nuclear photons.', zh: '超高能量的核辐射光子。' },
  },
  {
    id: 'phys-5', tier: 5, category: 'physics', xpReward: 150, correctIndex: 0,
    prompt: { es: '¿Qué relación describe la Ley de Ohm?', en: 'Which formula expresses Ohm’s Law?', zh: '哪个公式表示欧姆定律？' },
    options: [
      { es: 'V = I · R', en: 'V = I · R', zh: 'V = I · R' },
      { es: 'E = m · g', en: 'E = m · g', zh: 'E = m · g' },
      { es: 'P = V / T', en: 'P = V / T', zh: 'P = V / T' },
      { es: 'F = m / a', en: 'F = m / a', zh: 'F = m / a' },
    ],
    hint: { es: 'Voltaje igual a corriente por resistencia.', en: 'Voltage equals current times resistance.', zh: '电压等于电流乘以电阻。' },
  },
  {
    id: 'phys-6', tier: 6, category: 'physics', xpReward: 200, correctIndex: 2,
    prompt: { es: '¿Qué tipo de luz arranca electrones del Cesio (efecto fotoeléctrico)?', en: 'Which light ejects electrons from Cesium cleanly?', zh: '哪种光线能顺利激发铯板的光电效应？' },
    options: [
      { es: 'Microondas', en: 'Microwaves', zh: '微波' },
      { es: 'Infrarrojo lejano', en: 'Far infrared', zh: '远红外' },
      { es: 'Ultravioleta (UV)', en: 'Ultraviolet (UV)', zh: '紫外光 (UV)' },
      { es: 'Ondas largas AM', en: 'AM radio', zh: 'AM 长波' },
    ],
    hint: { es: 'Necesita frecuencia mayor que la energía umbral.', en: 'Needs photon frequency above work function.', zh: '需要高于金属逸出功的频率。' },
  },
  {
    id: 'phys-7', tier: 7, category: 'physics', xpReward: 260, correctIndex: 1,
    prompt: { es: '¿Qué aleación se enfría con helio líquido para crear imanes?', en: 'Which alloy is cooled with liquid helium for magnets?', zh: '哪种合金常经液氦冷却用于超导磁体？' },
    options: [
      { es: 'Bronce común', en: 'Standard bronze', zh: '普通青铜' },
      { es: 'Niobio-Titanio (NbTi)', en: 'Niobium-Titanium (NbTi)', zh: '铌钛合金 (NbTi)' },
      { es: 'Aluminio puro', en: 'Pure aluminum', zh: '纯铝' },
      { es: 'Estaño blando', en: 'Soft tin', zh: '软锡' },
    ],
    hint: { es: 'Superconductor clásico de reactores tokamak.', en: 'Classic tokamak superconductor.', zh: '托卡马克经典的超导材料。' },
  },
  {
    id: 'phys-8', tier: 8, category: 'physics', xpReward: 340, correctIndex: 0,
    prompt: { es: '¿Qué es un divertor magnético en fusión nuclear?', en: 'What does a magnetic divertor do in fusion?', zh: '磁力偏滤器在聚变装置中的作用是什么？' },
    options: [
      { es: 'Desvía plasma lejos de las paredes', en: 'Deflects plasma away from walls', zh: '偏转高温等离子体保护内壁' },
      { es: 'Produce lluvia ácida', en: 'Creates acid rain', zh: '制造酸雨' },
      { es: 'Enfría agua salada', en: 'Chills seawater', zh: '冷却海水' },
      { es: 'Convierte luz en sonido', en: 'Turns light to sound', zh: '光转声' },
    ],
    hint: { es: 'Evita que millones de grados fundan el revestimiento.', en: 'Prevents extreme heat from melting vessel walls.', zh: '防止上亿度高温熔化反应室壁。' },
  },
  {
    id: 'phys-9', tier: 9, category: 'physics', xpReward: 440, correctIndex: 3,
    prompt: { es: '¿Aproximadamente qué es el cero absoluto?', en: 'What is absolute zero in Celsius?', zh: '绝对零度约等于多少摄氏度？' },
    options: [
      { es: '0 °C', en: '0 °C', zh: '0 °C' },
      { es: '-78.5 °C', en: '-78.5 °C', zh: '-78.5 °C' },
      { es: '-196 °C', en: '-196 °C', zh: '-196 °C' },
      { es: '-273.15 °C', en: '-273.15 °C', zh: '-273.15 °C' },
    ],
    hint: { es: 'Corresponde a 0 Kelvin.', en: 'Corresponds to 0 Kelvin.', zh: '对应 0 开尔文。' },
  },
  {
    id: 'phys-10', tier: 10, category: 'physics', xpReward: 600, correctIndex: 1,
    prompt: { es: '¿Qué principio explica la conservación de energía en un sistema aislado?', en: 'Which law states total energy stays constant in an isolated system?', zh: '哪条定律表明孤立系统的总能量保持守恒？' },
    options: [
      { es: 'Ley de Boyle', en: 'Boyle’s Law', zh: '波义耳定律' },
      { es: '1ª Ley de la Termodinámica', en: 'First Law of Thermodynamics', zh: '热力学第一定律' },
      { es: 'Efecto Doppler', en: 'Doppler Effect', zh: '多普勒效应' },
      { es: 'Ley de Snell', en: 'Snell’s Law', zh: '斯涅耳定律' },
    ],
    hint: { es: 'La energía ni se crea ni se destruye.', en: 'Energy can neither be created nor destroyed.', zh: '能量既不能凭空产生，也不能凭空消失。' },
  },

  // BIOLOGY (1..10)
  {
    id: 'bio-1', tier: 1, category: 'biology', xpReward: 40, correctIndex: 2,
    prompt: { es: '¿Qué proceso permite a las plantas producir oxígeno?', en: 'Which process lets plants release oxygen?', zh: '植物释放氧气的过程叫什么？' },
    options: [
      { es: 'Fermentación', en: 'Fermentation', zh: '发酵' },
      { es: 'Sublimación', en: 'Sublimation', zh: '升华' },
      { es: 'Fotosíntesis', en: 'Photosynthesis', zh: '光合作用' },
      { es: 'Oxidación', en: 'Oxidation', zh: '氧化' },
    ],
    hint: { es: 'Usa luz solar, agua y CO₂.', en: 'Uses sunlight, water, and CO₂.', zh: '利用阳光、水和二氧化碳。' },
  },
  {
    id: 'bio-2', tier: 2, category: 'biology', xpReward: 60, correctIndex: 1,
    prompt: { es: '¿Qué concentración de sal es isotónica para células humanas?', en: 'What saline level is isotonic with human cells?', zh: '多少浓度的盐水与人体细胞等渗？' },
    options: [
      { es: '0.0%', en: '0.0%', zh: '0.0%' },
      { es: '0.9%', en: '0.9%', zh: '0.9%' },
      { es: '5.5%', en: '5.5%', zh: '5.5%' },
      { es: '12.0%', en: '12.0%', zh: '12.0%' },
    ],
    hint: { es: 'Es la del suero fisiológico estándar.', en: 'Standard physiological saline.', zh: '标准生理盐水的浓度。' },
  },
  {
    id: 'bio-3', tier: 3, category: 'biology', xpReward: 85, correctIndex: 0,
    prompt: { es: '¿De qué mineral dependen los arrecifes de coral?', en: 'Which mineral forms stony coral skeletons?', zh: '珊瑚礁骨骼主要依赖哪种矿物？' },
    options: [
      { es: 'Carbonato de calcio (CaCO₃)', en: 'Calcium carbonate (CaCO₃)', zh: '碳酸钙 (CaCO₃)' },
      { es: 'Sodio metálico (Na)', en: 'Metallic sodium (Na)', zh: '金属钠 (Na)' },
      { es: 'Azufre puro (S)', en: 'Pure sulfur (S)', zh: '纯硫 (S)' },
      { es: 'Plomo (Pb)', en: 'Lead (Pb)', zh: '铅 (Pb)' },
    ],
    hint: { es: 'En forma de aragonito marino.', en: 'Specifically marine aragonite.', zh: '以海洋文石形式存在。' },
  },
  {
    id: 'bio-4', tier: 4, category: 'biology', xpReward: 110, correctIndex: 3,
    prompt: { es: '¿Qué órgano produce insulina en el cuerpo humano?', en: 'Which organ produces insulin?', zh: '人体哪个器官分泌胰岛素？' },
    options: [
      { es: 'Pulmón', en: 'Lung', zh: '肺' },
      { es: 'Corazón', en: 'Heart', zh: '心脏' },
      { es: 'Bazo', en: 'Spleen', zh: '脾脏' },
      { es: 'Páncreas', en: 'Pancreas', zh: '胰腺' },
    ],
    hint: { es: 'Regula la glucosa en sangre.', en: 'Regulates blood glucose levels.', zh: '负责调节血糖水平。' },
  },
  {
    id: 'bio-5', tier: 5, category: 'biology', xpReward: 150, correctIndex: 1,
    prompt: { es: '¿Qué amenaza principalmente la acidificación oceánica?', en: 'What threatens marine calcifiers during ocean acidification?', zh: '海洋酸化主要威胁哪类生物机制？' },
    options: [
      { es: 'Flotabilidad aérea', en: 'Air buoyancy', zh: '空气浮力' },
      { es: 'Formación de conchas y corales', en: 'Shell & coral calcification', zh: '贝壳与珊瑚钙化' },
      { es: 'Velocidad del sonido', en: 'Sound speed', zh: '声速' },
      { es: 'Color de las nubes', en: 'Cloud color', zh: '云层颜色' },
    ],
    hint: { es: 'Baja la saturación de aragonito.', en: 'Lowers aragonite saturation.', zh: '导致文石饱和度下降。' },
  },
  {
    id: 'bio-6', tier: 6, category: 'biology', xpReward: 200, correctIndex: 2,
    prompt: { es: '¿Qué ayuda a filtrar metales y ácidos en suelos de selva?', en: 'Which carbon-rich material traps toxins in rainforest soils?', zh: '哪种富碳材料能吸附雨林土壤毒素？' },
    options: [
      { es: 'Plástico PVC', en: 'PVC plastic', zh: 'PVC 塑料' },
      { es: 'Gas metano', en: 'Methane gas', zh: '甲烷气体' },
      { es: 'Biocarbón (Biochar)', en: 'Biochar', zh: '生物炭' },
      { es: 'Mercurio líquido', en: 'Liquid mercury', zh: '液态汞' },
    ],
    hint: { es: 'Carbón poroso obtenido de biomasa.', en: 'Porous carbon made from biomass.', zh: '由生物质热解制成的多孔炭。' },
  },
  {
    id: 'bio-7', tier: 7, category: 'biology', xpReward: 260, correctIndex: 0,
    prompt: { es: '¿Qué molécula almacena energía rápida en la célula?', en: 'Which molecule stores immediate cellular energy?', zh: '细胞内直接供能的能量货币分子是什么？' },
    options: [
      { es: 'ATP', en: 'ATP', zh: 'ATP' },
      { es: 'CO₂', en: 'CO₂', zh: 'CO₂' },
      { es: 'N₂', en: 'N₂', zh: 'N₂' },
      { es: 'SF₆', en: 'SF₆', zh: 'SF₆' },
    ],
    hint: { es: 'Adenosín trifosfato.', en: 'Adenosine triphosphate.', zh: '三磷酸腺苷。' },
  },
  {
    id: 'bio-8', tier: 8, category: 'biology', xpReward: 340, correctIndex: 3,
    prompt: { es: '¿Qué refleja la luz solar en el Ártico para evitar el deshielo?', en: 'What Arctic property reflects solar radiation back to space?', zh: '北极哪项特性把阳光反射回太空以减缓融化？' },
    options: [
      { es: 'Osmolaridad', en: 'Osmolarity', zh: '渗透压' },
      { es: 'Fisión', en: 'Fission', zh: '裂变' },
      { es: 'Refracción sonora', en: 'Acoustic shift', zh: '声波偏移' },
      { es: 'Albedo polar', en: 'Polar albedo', zh: '极地反照率' },
    ],
    hint: { es: 'El hielo blanco tiene un porcentaje muy alto.', en: 'Bright snow and ice have a high percentage.', zh: '明亮的冰雪拥有极高的反射比例。' },
  },
  {
    id: 'bio-9', tier: 9, category: 'biology', xpReward: 440, correctIndex: 1,
    prompt: { es: '¿Cómo se llaman los organismos de ventilas abisales que viven de H₂S?', en: 'How do abyssal vent microbes survive without sunlight?', zh: '深海热泉微生物如何在无光环境下获取能量？' },
    options: [
      { es: 'Fotosíntesis UV', en: 'UV photosynthesis', zh: '紫外光合作用' },
      { es: 'Quimiosíntesis', en: 'Chemosynthesis', zh: '化能合成作用' },
      { es: 'Electrólisis', en: 'Electrolysis', zh: '电解作用' },
      { es: 'Sublimación', en: 'Sublimation', zh: '升华作用' },
    ],
    hint: { es: 'Usan energía química en vez de luz solar.', en: 'Uses chemical energy instead of sunlight.', zh: '利用化学能而非太阳能。' },
  },
  {
    id: 'bio-10', tier: 10, category: 'biology', xpReward: 600, correctIndex: 2,
    prompt: { es: '¿Qué ocurre a una célula si se coloca en agua pura (hipotónica)?', en: 'What happens to a blood cell in pure hypotonic water?', zh: '动物细胞放入纯水（低渗环境）会发生什么？' },
    options: [
      { es: 'Se congela al instante', en: 'It freezes immediately', zh: '立即结冰' },
      { es: 'Se vuelve metálica', en: 'It turns metallic', zh: '金属化' },
      { es: 'Absorbe agua y puede estallar (lisis)', en: 'Swells and may burst (lysis)', zh: '吸水膨胀甚至破裂（溶血）' },
      { es: 'No cambia nunca', en: 'Nothing ever happens', zh: '无任何变化' },
    ],
    hint: { es: 'El agua entra por ósmosis para equilibrar la sal.', en: 'Water rushes inward by osmosis.', zh: '水分子因渗透作用大量涌入。' },
  },

  // SPACE (1..10)
  {
    id: 'space-1', tier: 1, category: 'space', xpReward: 40, correctIndex: 1,
    prompt: { es: '¿Cuál es el planeta conocido como el Planeta Rojo?', en: 'Which planet is called the Red Planet?', zh: '哪颗行星被称为红色星球？' },
    options: [
      { es: 'Venus', en: 'Venus', zh: '金星' },
      { es: 'Marte', en: 'Mars', zh: '火星' },
      { es: 'Saturno', en: 'Saturn', zh: '土星' },
      { es: 'Mercurio', en: 'Mercury', zh: '水星' },
    ],
    hint: { es: 'Su polvo contiene abundante óxido de hierro.', en: 'Rich in iron oxide dust.', zh: '表面富含氧化铁尘埃。' },
  },
  {
    id: 'space-2', tier: 2, category: 'space', xpReward: 60, correctIndex: 0,
    prompt: { es: '¿Qué estrella ocupa el centro del sistema solar?', en: 'Which star sits at the center of our solar system?', zh: '太阳系中心的恒星是什么？' },
    options: [
      { es: 'El Sol', en: 'The Sun', zh: '太阳' },
      { es: 'Sirio', en: 'Sirius', zh: '天狼星' },
      { es: 'Vega', en: 'Vega', zh: '织女星' },
      { es: 'Betelgeuse', en: 'Betelgeuse', zh: '参宿四' },
    ],
    hint: { es: 'Es una estrella enana amarilla tipo G2V.', en: 'A G2V yellow dwarf star.', zh: '一颗 G2V 型黄矮星。' },
  },
  {
    id: 'space-3', tier: 3, category: 'space', xpReward: 85, correctIndex: 2,
    prompt: { es: '¿Qué luna de Júpiter oculta un océano líquido bajo hielo?', en: 'Which Jupiter moon hides a subsurface liquid ocean?', zh: '木星哪颗卫星冰层下隐藏着液态海洋？' },
    options: [
      { es: 'Fobos', en: 'Phobos', zh: '火卫一' },
      { es: 'Luna', en: 'The Moon', zh: '月球' },
      { es: 'Europa', en: 'Europa', zh: '木卫二' },
      { es: 'Deimos', en: 'Deimos', zh: '火卫二' },
    ],
    hint: { es: 'Comparte nombre con un continente.', en: 'Named after a mythological figure and continent.', zh: '英文名是 Europa。' },
  },
  {
    id: 'space-4', tier: 4, category: 'space', xpReward: 110, correctIndex: 3,
    prompt: { es: '¿Qué luna de Saturno tiene lagos de metano líquido?', en: 'Which Saturn moon features liquid methane lakes?', zh: '土星哪颗卫星拥有液态甲烷湖泊？' },
    options: [
      { es: 'Ío', en: 'Io', zh: '木卫一' },
      { es: 'Caronte', en: 'Charon', zh: '卡戎' },
      { es: 'Ceres', en: 'Ceres', zh: '谷神星' },
      { es: 'Titán', en: 'Titan', zh: '土卫六' },
    ],
    hint: { es: 'Es la luna más grande de Saturno.', en: 'Saturn’s largest moon.', zh: '土星最大的卫星。' },
  },
  {
    id: 'space-5', tier: 5, category: 'space', xpReward: 150, correctIndex: 0,
    prompt: { es: '¿Qué gas compone ~95% de la atmósfera de Marte?', en: 'Which gas forms ~95% of Mars’s atmosphere?', zh: '火星大气约 95% 是哪种气体？' },
    options: [
      { es: 'Dióxido de carbono (CO₂)', en: 'Carbon dioxide (CO₂)', zh: '二氧化碳 (CO₂)' },
      { es: 'Oxígeno (O₂)', en: 'Oxygen (O₂)', zh: '氧气 (O₂)' },
      { es: 'Helio (He)', en: 'Helium (He)', zh: '氦气 (He)' },
      { es: 'Neón (Ne)', en: 'Neon (Ne)', zh: '氖气 (Ne)' },
    ],
    hint: { es: 'Materia prima del experimento MOXIE.', en: 'Feedstock for the MOXIE instrument.', zh: 'MOXIE 制氧仪器的原料气体。' },
  },
  {
    id: 'space-6', tier: 6, category: 'space', xpReward: 200, correctIndex: 1,
    prompt: { es: '¿Qué es una Esfera de Dyson teórica?', en: 'What is a theoretical Dyson Swarm/Sphere?', zh: '理论上的戴森球/戴森云是什么？' },
    options: [
      { es: 'Un asteroide hueco', en: 'A hollow asteroid', zh: '空心小行星' },
      { es: 'Megaestructura que capta energía estelar', en: 'Megastructure harvesting star energy', zh: '采集恒星能量的巨型结构' },
      { es: 'Un satélite de lluvia', en: 'A rain satellite', zh: '降雨卫星' },
      { es: 'Un telescopio submarino', en: 'An ocean telescope', zh: '海底望远镜' },
    ],
    hint: { es: 'Propuesta por Freeman Dyson.', en: 'Proposed by Freeman Dyson.', zh: '由弗里曼·戴森提出。' },
  },
  {
    id: 'space-7', tier: 7, category: 'space', xpReward: 260, correctIndex: 2,
    prompt: { es: '¿Qué polvo tóxico hay en el regolito marciano?', en: 'Which toxic dust salts coat Martian regolith?', zh: '火星土壤中含有哪类有毒氧化盐？' },
    options: [
      { es: 'Azúcar', en: 'Sucrose', zh: '蔗糖' },
      { es: 'Harina mineral', en: 'Mineral flour', zh: '矿粉' },
      { es: 'Percloratos (ClO₄⁻)', en: 'Perchlorates (ClO₄⁻)', zh: '高氯酸盐 (ClO₄⁻)' },
      { es: 'Yeso dulce', en: 'Sweet gypsum', zh: '石膏' },
    ],
    hint: { es: 'Contiene cloro y cuatro oxígenos.', en: 'Contains chlorine and four oxygens.', zh: '化学式含有一个氯和四个氧。' },
  },
  {
    id: 'space-8', tier: 8, category: 'space', xpReward: 340, correctIndex: 0,
    prompt: { es: '¿Qué escudo protege mejor contra neutrones térmicos en Europa?', en: 'Which isotope strongly absorbs thermal neutrons?', zh: '哪种同位素擅长吸收热中子用于辐射防护？' },
    options: [
      { es: 'Boro-10 (¹⁰B)', en: 'Boron-10 (¹⁰B)', zh: '硼-10 (¹⁰B)' },
      { es: 'Oxígeno-16', en: 'Oxygen-16', zh: '氧-16' },
      { es: 'Neón-20', en: 'Neon-20', zh: '氖-20' },
      { es: 'Helio-4', en: 'Helium-4', zh: '氦-4' },
    ],
    hint: { es: 'Forma parte de los compuestos B10-HD.', en: 'Core element of B10-HD shields.', zh: 'B10-HD 复合屏蔽的核心元素。' },
  },
  {
    id: 'space-9', tier: 9, category: 'space', xpReward: 440, correctIndex: 3,
    prompt: { es: '¿Por qué es peligrosa la fuga de O₂ en un tanque de metano de Titán?', en: 'Why must free oxygen be purged near Titan methane?', zh: '为什么土卫六甲烷储罐附近必须置换氧气？' },
    options: [
      { es: 'Lo congela', en: 'It freezes it solid', zh: '会让甲烷结冰' },
      { es: 'Cambia su color', en: 'It shifts its color', zh: '会改变颜色' },
      { es: 'Aumenta su densidad', en: 'Increases density', zh: '会增加密度' },
      { es: 'Forma mezcla explosiva/ignición', en: 'Creates explosive combustion risk', zh: '形成易燃易爆混合气' },
    ],
    hint: { es: 'El metano es combustible y el O₂ comburente.', en: 'Methane is fuel and O₂ is the oxidizer.', zh: '甲烷是燃料，氧气是助燃剂。' },
  },
  {
    id: 'space-10', tier: 10, category: 'space', xpReward: 600, correctIndex: 1,
    prompt: { es: '¿Cómo se llama el límite donde la gravedad impide escapar hasta a la luz?', en: 'What boundary prevents even light from escaping a black hole?', zh: '连光都无法逃逸的黑洞边界叫什么？' },
    options: [
      { es: 'Cinturón de Kuiper', en: 'Kuiper Belt', zh: '柯伊伯带' },
      { es: 'Horizonte de sucesos', en: 'Event horizon', zh: '事件视界' },
      { es: 'Heliopausa', en: 'Heliopause', zh: '日球层顶' },
      { es: 'Termosfera', en: 'Thermosphere', zh: '热层' },
    ],
    hint: { es: 'Radio de Schwarzschild.', en: 'Defined by the Schwarzschild radius.', zh: '由史瓦西半径定义。' },
  },

  // QUANTUM (1..10)
  {
    id: 'q-1', tier: 1, category: 'quantum', xpReward: 40, correctIndex: 0,
    prompt: { es: '¿Cómo se llama la unidad básica de información cuántica?', en: 'What is the basic unit of quantum information?', zh: '量子信息的基本单位叫什么？' },
    options: [
      { es: 'Qubit', en: 'Qubit', zh: '量子比特' },
      { es: 'Píxel', en: 'Pixel', zh: '像素' },
      { es: 'Vatio', en: 'Watt', zh: '瓦特' },
      { es: 'Mol', en: 'Mole', zh: '摩尔' },
    ],
    hint: { es: 'Equivalente cuántico del bit clásico.', en: 'Quantum analog of a classical bit.', zh: '经典比特的量子对应物。' },
  },
  {
    id: 'q-2', tier: 2, category: 'quantum', xpReward: 60, correctIndex: 2,
    prompt: { es: '¿Qué propiedad permite a un qubit estar en 0 y 1 a la vez?', en: 'Which property lets a qubit be in a mix of 0 and 1?', zh: '哪种特性让量子比特同时处于 0 和 1？' },
    options: [
      { es: 'Fricción', en: 'Friction', zh: '摩擦' },
      { es: 'Inercia', en: 'Inertia', zh: '惯性' },
      { es: 'Superposición', en: 'Superposition', zh: '叠加态' },
      { es: 'Gravedad', en: 'Gravity', zh: '重力' },
    ],
    hint: { es: 'Combina estados hasta medir.', en: 'Linear combination prior to measurement.', zh: '测量前处于多个态的线性组合。' },
  },
  {
    id: 'q-3', tier: 3, category: 'quantum', xpReward: 85, correctIndex: 1,
    prompt: { es: '¿Qué dos isótopos de hidrógeno impulsan la fusión tipo tokamak?', en: 'Which two hydrogen isotopes fuel tokamak fusion?', zh: '哪种氢同位素组合驱动托卡马克核聚变？' },
    options: [
      { es: 'Sodio y Cloro', en: 'Sodium & Chlorine', zh: '钠和氯' },
      { es: 'Deuterio (²H) y Tritio (³H)', en: 'Deuterium (²H) & Tritium (³H)', zh: '氘 (²H) 和 氚 (³H)' },
      { es: 'Helio y Neón', en: 'Helium & Neon', zh: '氦和氖' },
      { es: 'Cobre y Oro', en: 'Copper & Gold', zh: '铜和金' },
    ],
    hint: { es: 'Se abrevian D-T.', en: 'Abbreviated as D–T.', zh: '简称 D-T 反应。' },
  },
  {
    id: 'q-4', tier: 4, category: 'quantum', xpReward: 110, correctIndex: 3,
    prompt: { es: '¿Cómo se llama el vínculo inseparable entre dos partículas cuánticas?', en: 'What links two quantum particles regardless of distance?', zh: '两个量子粒子间超越距离的关联叫什么？' },
    options: [
      { es: 'Evaporación', en: 'Evaporation', zh: '蒸发' },
      { es: 'Refracción', en: 'Refraction', zh: '折射' },
      { es: 'Combustión', en: 'Combustion', zh: '燃烧' },
      { es: 'Entrelazamiento cuántico', en: 'Quantum entanglement', zh: '量子纠缠' },
    ],
    hint: { es: 'Einstein lo llamó “acción fantasmal a distancia”.', en: 'Called “spooky action at a distance”.', zh: '爱因斯坦称之为“幽灵般的超距作用”。' },
  },
  {
    id: 'q-5', tier: 5, category: 'quantum', xpReward: 150, correctIndex: 0,
    prompt: { es: '¿Qué partícula transporta la luz y la radiación electromagnética?', en: 'Which particle carries light and electromagnetic waves?', zh: '传递光与电磁波的基本粒子是什么？' },
    options: [
      { es: 'Fotón', en: 'Photon', zh: '光子' },
      { es: 'Neutrón', en: 'Neutron', zh: '中子' },
      { es: 'Protón', en: 'Proton', zh: '质子' },
      { es: 'Positrón', en: 'Positron', zh: '正电子' },
    ],
    hint: { es: 'No tiene masa en reposo.', en: 'It has zero rest mass.', zh: '静止质量为零。' },
  },
  {
    id: 'q-6', tier: 6, category: 'quantum', xpReward: 200, correctIndex: 2,
    prompt: { es: '¿Qué mide la fidelidad cuántica (%)?', en: 'What does quantum fidelity (%) measure?', zh: '量子保真度（%）衡量什么？' },
    options: [
      { es: 'El peso de un imán', en: 'Weight of a magnet', zh: '磁体重量' },
      { es: 'La temperatura solar', en: 'Solar temperature', zh: '太阳温度' },
      { es: 'Cercanía al estado cuántico ideal', en: 'Closeness to target quantum state', zh: '实际态与理想量子态的吻合程度' },
      { es: 'Presión atmosférica', en: 'Air pressure', zh: '大气压力' },
    ],
    hint: { es: '100% significa cero errores de decoherencia.', en: '100% means zero decoherence errors.', zh: '100% 表示零退相干误差。' },
  },
  {
    id: 'q-7', tier: 7, category: 'quantum', xpReward: 260, correctIndex: 1,
    prompt: { es: '¿Qué pierde información un qubit al interactuar con el ruido térmico?', en: 'What phenomenon erodes quantum states via environment noise?', zh: '环境噪声破坏量子叠加态的现象叫什么？' },
    options: [
      { es: 'Sublimación', en: 'Sublimation', zh: '升华' },
      { es: 'Decoherencia', en: 'Decoherence', zh: '退相干' },
      { es: 'Difusión salina', en: 'Saline drift', zh: '盐扩散' },
      { es: 'Corrosión', en: 'Corrosion', zh: '腐蚀' },
    ],
    hint: { es: 'Por eso los chips cuánticos se enfrían a milikelvin.', en: 'Why quantum chips run at millikelvin.', zh: '因此量子芯片需要在毫开尔文下运行。' },
  },
  {
    id: 'q-8', tier: 8, category: 'quantum', xpReward: 340, correctIndex: 3,
    prompt: { es: '¿Qué partícula descubierta en el CERN otorga masa a otras partículas?', en: 'Which boson explains how fundamental particles gain mass?', zh: '哪一种玻色子赋予基本粒子质量？' },
    options: [
      { es: 'Electrón', en: 'Electron', zh: '电子' },
      { es: 'Gluón', en: 'Gluon', zh: '胶子' },
      { es: 'Muon', en: 'Muon', zh: '缪子' },
      { es: 'Bosón de Higgs', en: 'Higgs boson', zh: '希格斯玻色子' },
    ],
    hint: { es: 'Confirmado en 2012 en el LHC.', en: 'Confirmed at CERN LHC in 2012.', zh: '2012 年在 CERN 大型强子对撞机被证实。' },
  },
  {
    id: 'q-9', tier: 9, category: 'quantum', xpReward: 440, correctIndex: 0,
    prompt: { es: '¿Qué principio impide conocer con precisión exacta posición y momento a la vez?', en: 'Which principle limits simultaneous position and momentum precision?', zh: '哪条原理限制同时精确测量位置和动量？' },
    options: [
      { es: 'Incertidumbre de Heisenberg', en: 'Heisenberg Uncertainty Principle', zh: '海森堡不确定性原理' },
      { es: 'Principio de Arquímedes', en: 'Archimedes Principle', zh: '阿基米德原理' },
      { es: 'Ley de Hooke', en: 'Hooke’s Law', zh: '胡克定律' },
      { es: 'Ley de Faraday', en: 'Faraday’s Law', zh: '法拉第定律' },
    ],
    hint: { es: 'Involucra la constante reducida de Planck ℏ.', en: 'Bound by reduced Planck constant ℏ.', zh: '涉及约化普朗克常数 ℏ。' },
  },
  {
    id: 'q-10', tier: 10, category: 'quantum', xpReward: 600, correctIndex: 2,
    prompt: { es: '¿Qué temperatura aproximada alcanza el plasma de fusión D-T estable?', en: 'Roughly how hot is a stable D–T fusion reactor plasma?', zh: '稳定的 D-T 核聚变反应堆等离子体约达多少温度？' },
    options: [
      { es: '1,000 °C', en: '1,000 °C', zh: '1,000 °C' },
      { es: '50,000 °C', en: '50,000 °C', zh: '50,000 °C' },
      { es: '150 millones K', en: '150 million K', zh: '1.5 亿开尔文' },
      { es: '273 K', en: '273 K', zh: '273 K' },
    ],
    hint: { es: 'Más de diez veces la temperatura del núcleo del Sol.', en: 'Over ten times hotter than the Sun’s core.', zh: '比太阳核心温度高出约十倍。' },
  },
];
