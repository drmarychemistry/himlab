// 100% оригинальная база из 40 заданий формата ЕГЭ (Задание 24):
// 20 по неорганической химии + 20 по органической химии (кодификатор ФИПИ).
// Каждый реактив показывает реальный химический эффект в пробирках А и Б.

const CLEAR = 'rgba(210, 232, 255, 0.28)';
const WATER_BLUE = 'rgba(186, 224, 255, 0.30)';
const PALE_GREEN = 'rgba(134, 239, 172, 0.42)';
const YELLOW_BROWN = 'rgba(217, 119, 6, 0.62)';
const BLUE_CUSO4 = 'rgba(37, 150, 255, 0.60)';
const BROMINE_ORANGE = 'rgba(217, 119, 6, 0.72)';
const KMNO4_PURPLE = 'rgba(168, 28, 175, 0.78)';
const IODINE_BROWN = 'rgba(146, 64, 14, 0.76)';
const LITMUS_PURPLE = 'rgba(126, 34, 206, 0.58)';
const CUOH2_BLUE = 'rgba(56, 189, 248, 0.78)';

window.EGE24_TASKS = [
  // ==================== НЕОРГАНИЧЕСКАЯ ХИМИЯ (20) ====================
  {
    id: 'inorg-1',
    category: 'inorganic',
    a: { formula: 'NaCl', name: 'Хлорид натрия (р-р)', color: CLEAR },
    b: { formula: 'NaI', name: 'Иодид натрия (р-р)', color: CLEAR },
    reagents: [
      {
        formula: 'AgNO₃', name: 'Нитрат серебра', color: CLEAR, correct: true,
        effectA: { type: 'precipitate', color: '#f8fafc', text: 'Белый творожистый осадок' },
        effectB: { type: 'precipitate', color: '#facc15', text: 'Жёлтый осадок' },
      },
      {
        formula: 'Na', name: 'Металлический натрий', color: '#cbd5e1', correct: false,
        effectA: { type: 'explosion', text: '💥 Взрыв! Бурная реакция с водой!' },
        effectB: { type: 'explosion', text: '💥 Взрыв! Бурная реакция с водой!' },
      },
      {
        formula: 'NaOH', name: 'Гидроксид натрия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Реакция не идёт' },
        effectB: { type: 'none', text: 'Реакция не идёт' },
      },
      {
        formula: 'H₂SO₄', name: 'Серная кислота (разб.)', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
    ],
    explanation: 'Катионы Ag⁺ — качественный реактив на галогенид-ионы: с Cl⁻ выпадает белый творожистый осадок AgCl, а с I⁻ — ярко-жёлтый осадок AgI.',
    equations: 'NaCl + AgNO₃ → AgCl↓ (белый) + NaNO₃\nNaI + AgNO₃ → AgI↓ (жёлтый) + NaNO₃',
  },
  {
    id: 'inorg-2',
    category: 'inorganic',
    a: { formula: 'Na₂SO₄', name: 'Сульфат натрия (р-р)', color: CLEAR },
    b: { formula: 'NaNO₃', name: 'Нитрат натрия (р-р)', color: CLEAR },
    reagents: [
      {
        formula: 'BaCl₂', name: 'Хлорид бария', color: CLEAR, correct: true,
        effectA: { type: 'precipitate', color: '#f8fafc', text: 'Белый мелкокристаллический осадок' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
      {
        formula: 'HCl', name: 'Соляная кислота', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Реакция не идёт' },
        effectB: { type: 'none', text: 'Реакция не идёт' },
      },
      {
        formula: 'KOH', name: 'Гидроксид калия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
      {
        formula: 'Na₂CO₃', name: 'Карбонат натрия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
    ],
    explanation: 'Ионы Ba²⁺ образуют с сульфат-ионами SO₄²⁻ нерастворимый в воде и кислотах белый осадок BaSO₄. С нитратом натрия реакция не идёт.',
    equations: 'Na₂SO₄ + BaCl₂ → BaSO₄↓ (белый) + 2NaCl',
  },
  {
    id: 'inorg-3',
    category: 'inorganic',
    a: { formula: 'K₂CO₃', name: 'Карбонат калия (р-р)', color: CLEAR },
    b: { formula: 'K₂SO₄', name: 'Сульфат калия (р-р)', color: CLEAR },
    reagents: [
      {
        formula: 'HCl', name: 'Соляная кислота', color: CLEAR, correct: true,
        effectA: { type: 'gas', gasColor: 'rgba(255,255,255,0.85)', text: 'Бурное выделение бесцветного газа без запаха' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
      {
        formula: 'Ba(NO₃)₂', name: 'Нитрат бария', color: CLEAR, correct: false,
        effectA: { type: 'precipitate', color: '#f8fafc', text: 'Белый осадок' },
        effectB: { type: 'precipitate', color: '#f8fafc', text: 'Белый осадок' },
      },
      {
        formula: 'NaOH', name: 'Гидроксид натрия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
      {
        formula: 'NaCl', name: 'Хлорид натрия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
    ],
    explanation: 'Важная ловушка ЕГЭ! Ba(NO₃)₂ даст одинаковый белый осадок в обеих пробирках (BaCO₃ и BaSO₄). А вот кислота HCl вытеснит газ CO₂ только из карбоната.',
    equations: 'K₂CO₃ + 2HCl → 2KCl + H₂O + CO₂↑',
  },
  {
    id: 'inorg-4',
    category: 'inorganic',
    a: { formula: 'NH₄Cl', name: 'Хлорид аммония (р-р)', color: CLEAR },
    b: { formula: 'KCl', name: 'Хлорид калия (р-р)', color: CLEAR },
    reagents: [
      {
        formula: 'NaOH', name: 'Гидроксид натрия (t°)', color: CLEAR, heat: true, correct: true,
        effectA: { type: 'gas', gasColor: 'rgba(220,245,255,0.8)', smell: 'Резкий запах', text: 'Выделение бесцветного газа с резким запахом' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
      {
        formula: 'AgNO₃', name: 'Нитрат серебра', color: CLEAR, correct: false,
        effectA: { type: 'precipitate', color: '#f8fafc', text: 'Белый творожистый осадок' },
        effectB: { type: 'precipitate', color: '#f8fafc', text: 'Белый творожистый осадок' },
      },
      {
        formula: 'H₂SO₄', name: 'Серная кислота (разб.)', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
      {
        formula: 'Na', name: 'Металлический натрий', color: '#cbd5e1', correct: false,
        effectA: { type: 'explosion', text: '💥 Взрыв! Бурная реакция с водой!' },
        effectB: { type: 'explosion', text: '💥 Взрыв! Бурная реакция с водой!' },
      },
    ],
    explanation: 'Качественная реакция на ион аммония NH₄⁺ — нагревание со щёлочью: выделяется аммиак NH₃ с характерным резким запахом.',
    equations: 'NH₄Cl + NaOH —(t°)→ NaCl + NH₃↑ + H₂O',
  },
  {
    id: 'inorg-5',
    category: 'inorganic',
    a: { formula: 'FeCl₂', name: 'Хлорид железа(II) (р-р)', color: PALE_GREEN },
    b: { formula: 'FeCl₃', name: 'Хлорид железа(III) (р-р)', color: YELLOW_BROWN },
    reagents: [
      {
        formula: 'NaOH', name: 'Гидроксид натрия', color: CLEAR, correct: true,
        effectA: { type: 'precipitate', color: '#4d7c5b', text: 'Серо-зелёный осадок' },
        effectB: { type: 'precipitate', color: '#9a3412', text: 'Бурый осадок' },
      },
      {
        formula: 'AgNO₃', name: 'Нитрат серебра', color: CLEAR, correct: false,
        effectA: { type: 'precipitate', color: '#f8fafc', text: 'Белый творожистый осадок' },
        effectB: { type: 'precipitate', color: '#f8fafc', text: 'Белый творожистый осадок' },
      },
      {
        formula: 'HCl', name: 'Соляная кислота', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
      {
        formula: 'Ba(NO₃)₂', name: 'Нитрат бария', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
    ],
    explanation: 'Щёлочь различает катионы железа: Fe²⁺ даёт серо-зелёный осадок Fe(OH)₂ (постепенно буреющий на воздухе), а Fe³⁺ сразу образует бурый осадок Fe(OH)₃.',
    equations: 'FeCl₂ + 2NaOH → Fe(OH)₂↓ (серо-зелёный) + 2NaCl\nFeCl₃ + 3NaOH → Fe(OH)₃↓ (бурый) + 3NaCl',
  },
  {
    id: 'inorg-6',
    category: 'inorganic',
    a: { formula: 'AlCl₃', name: 'Хлорид алюминия (р-р)', color: CLEAR },
    b: { formula: 'MgCl₂', name: 'Хлорид магния (р-р)', color: CLEAR },
    reagents: [
      {
        formula: 'NaOH (изб.)', name: 'Гидроксид натрия (избыток)', color: CLEAR, correct: true,
        effectA: { type: 'precipitate_dissolve', color: '#f1f5f9', text: 'Белый осадок выпадает и растворяется в избытке!' },
        effectB: { type: 'precipitate', color: '#f8fafc', text: 'Белый осадок (не растворяется в избытке)' },
      },
      {
        formula: 'AgNO₃', name: 'Нитрат серебра', color: CLEAR, correct: false,
        effectA: { type: 'precipitate', color: '#f8fafc', text: 'Белый творожистый осадок' },
        effectB: { type: 'precipitate', color: '#f8fafc', text: 'Белый творожистый осадок' },
      },
      {
        formula: 'H₂SO₄', name: 'Серная кислота', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
      {
        formula: 'KNO₃', name: 'Нитрат калия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
    ],
    explanation: 'Амфотерный гидроксид Al(OH)₃ растворяется в избытке щёлочи с образованием комплекса Na[Al(OH)₄], а основный Mg(OH)₂ остаётся в осадке.',
    equations: 'AlCl₃ + 4NaOH (изб.) → Na[Al(OH)₄] (прозрачный р-р) + 3NaCl\nMgCl₂ + 2NaOH → Mg(OH)₂↓ (белый) + 2NaCl',
  },
  {
    id: 'inorg-7',
    category: 'inorganic',
    a: { formula: 'Na₂SiO₃', name: 'Силикат натрия (р-р)', color: CLEAR },
    b: { formula: 'Na₂CO₃', name: 'Карбонат натрия (р-р)', color: CLEAR },
    reagents: [
      {
        formula: 'HCl', name: 'Соляная кислота', color: CLEAR, correct: true,
        effectA: { type: 'precipitate', color: '#e2e8f0', text: 'Белый студенистый (гелеобразный) осадок' },
        effectB: { type: 'gas', gasColor: 'rgba(255,255,255,0.85)', text: 'Выделение бесцветного газа' },
      },
      {
        formula: 'CaCl₂', name: 'Хлорид кальция', color: CLEAR, correct: false,
        effectA: { type: 'precipitate', color: '#f8fafc', text: 'Белый осадок' },
        effectB: { type: 'precipitate', color: '#f8fafc', text: 'Белый осадок' },
      },
      {
        formula: 'KOH', name: 'Гидроксид калия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
      {
        formula: 'NaNO₃', name: 'Нитрат натрия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
    ],
    explanation: 'Соляная кислота сразу даёт два разных признака: с силикатом выпадает студенистый осадок кремниевой кислоты H₂SiO₃, а с карбонатом бурно выделяется газ CO₂.',
    equations: 'Na₂SiO₃ + 2HCl → H₂SiO₃↓ (гель) + 2NaCl\nNa₂CO₃ + 2HCl → 2NaCl + H₂O + CO₂↑',
  },
  {
    id: 'inorg-8',
    category: 'inorganic',
    a: { formula: 'Na₂S', name: 'Сульфид натрия (р-р)', color: CLEAR },
    b: { formula: 'Na₂SO₃', name: 'Сульфит натрия (р-р)', color: CLEAR },
    reagents: [
      {
        formula: 'CuSO₄', name: 'Сульфат меди(II)', color: BLUE_CUSO4, correct: true,
        effectA: { type: 'precipitate', color: '#111827', text: 'Чёрный осадок' },
        effectB: { type: 'precipitate_gas', color: '#2563eb', smell: 'Резкий запах', text: 'Голубой осадок и газ с резким запахом' },
      },
      {
        formula: 'NaOH', name: 'Гидроксид натрия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
      {
        formula: 'KCl', name: 'Хлорид калия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
      {
        formula: 'NaNO₃', name: 'Нитрат натрия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
    ],
    explanation: 'С сульфидом Na₂S выпадает чёрный осадок CuS. А сульфит меди(II) CuSO₃ в воде подвергается полному совместному гидролизу (в таблице растворимости ЕГЭ стоит прочерк): выпадает голубой осадок Cu(OH)₂ и выделяется газ SO₂ с резким запахом.',
    equations: 'Na₂S + CuSO₄ → CuS↓ (чёрный) + Na₂SO₄\nNa₂SO₃ + CuSO₄ + H₂O → Cu(OH)₂↓ (голубой) + SO₂↑ + Na₂SO₄',
  },
  {
    id: 'inorg-9',
    category: 'inorganic',
    a: { formula: 'HNO₃ (конц.)', name: 'Азотная кислота конц.', color: CLEAR },
    b: { formula: 'H₂SO₄ (разб.)', name: 'Серная кислота разб.', color: CLEAR },
    reagents: [
      {
        formula: 'Cu', name: 'Медь (стружка)', color: '#c26d3a', correct: true,
        effectA: { type: 'color_gas', color: 'rgba(37, 150, 255, 0.65)', gasColor: 'rgba(180, 68, 16, 0.85)', smell: 'Бурый газ', text: 'Голубой раствор и выделение бурого газа!' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
      {
        formula: 'NaOH', name: 'Гидроксид натрия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
      {
        formula: 'Na₂CO₃', name: 'Карбонат натрия', color: CLEAR, correct: false,
        effectA: { type: 'gas', gasColor: 'rgba(255,255,255,0.85)', text: 'Выделение бесцветного газа' },
        effectB: { type: 'gas', gasColor: 'rgba(255,255,255,0.85)', text: 'Выделение бесцветного газа' },
      },
      {
        formula: 'Лакмус', name: 'Индикатор лакмус', color: LITMUS_PURPLE, correct: false,
        effectA: { type: 'color', color: 'rgba(239, 68, 68, 0.72)', text: 'Раствор становится красным' },
        effectB: { type: 'color', color: 'rgba(239, 68, 68, 0.72)', text: 'Раствор становится красным' },
      },
    ],
    explanation: 'Медь стоит после водорода, поэтому с разбавленной H₂SO₄ не реагирует. С концентрированной HNO₃ медь растворяется с образованием голубого раствора и бурого газа NO₂ («лисий хвост»).',
    equations: 'Cu + 4HNO₃ (конц.) → Cu(NO₃)₂ (голубой) + 2NO₂↑ (бурый) + 2H₂O',
  },
  {
    id: 'inorg-10',
    category: 'inorganic',
    a: { formula: 'Ba(OH)₂', name: 'Гидроксид бария (р-р)', color: CLEAR },
    b: { formula: 'KOH', name: 'Гидроксид калия (р-р)', color: CLEAR },
    reagents: [
      {
        formula: 'Na₂SO₄', name: 'Сульфат натрия', color: CLEAR, correct: true,
        effectA: { type: 'precipitate', color: '#f8fafc', text: 'Белый осадок' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
      {
        formula: 'Фенолфталеин', name: 'Индикатор фенолфталеин', color: CLEAR, correct: false,
        effectA: { type: 'color', color: 'rgba(236, 72, 153, 0.78)', text: 'Малиновое окрашивание раствора' },
        effectB: { type: 'color', color: 'rgba(236, 72, 153, 0.78)', text: 'Малиновое окрашивание раствора' },
      },
      {
        formula: 'HCl', name: 'Соляная кислота', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
      {
        formula: 'NaNO₃', name: 'Нитрат натрия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
    ],
    explanation: 'Обе пробирки содержат щёлочи, поэтому индикатор их не различит. Сульфат-ион SO₄²⁻ осаждает ионы Ba²⁺ в виде белого BaSO₄.',
    equations: 'Ba(OH)₂ + Na₂SO₄ → BaSO₄↓ (белый) + 2NaOH',
  },
  {
    id: 'inorg-11',
    category: 'inorganic',
    a: { formula: 'Fe(NO₃)₃', name: 'Нитрат железа(III) (р-р)', color: YELLOW_BROWN },
    b: { formula: 'Al(NO₃)₃', name: 'Нитрат алюминия (р-р)', color: CLEAR },
    reagents: [
      {
        formula: 'KSCN', name: 'Роданид калия', color: CLEAR, correct: true,
        effectA: { type: 'color', color: 'rgba(185, 28, 28, 0.88)', text: 'Кроваво-красное окрашивание раствора!' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
      {
        formula: 'HNO₃', name: 'Азотная кислота', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
      {
        formula: 'Na', name: 'Металлический натрий', color: '#cbd5e1', correct: false,
        effectA: { type: 'explosion', text: '💥 Взрыв! Бурная реакция с водой!' },
        effectB: { type: 'explosion', text: '💥 Взрыв! Бурная реакция с водой!' },
      },
      {
        formula: 'Na₂SO₄', name: 'Сульфат натрия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
    ],
    explanation: 'Роданид калия KSCN — классический сверхчувствительный реактив на катионы Fe³⁺: раствор мгновенно становится кроваво-красным.',
    equations: 'Fe(NO₃)₃ + 3KSCN ⇌ Fe(SCN)₃ (кроваво-красный) + 3KNO₃',
  },
  {
    id: 'inorg-12',
    category: 'inorganic',
    a: { formula: 'KHCO₃', name: 'Гидрокарбонат калия (р-р)', color: CLEAR },
    b: { formula: 'K₂CO₃', name: 'Карбонат калия (р-р)', color: CLEAR },
    reagents: [
      {
        formula: 'CaCl₂', name: 'Хлорид кальция', color: CLEAR, correct: true,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'precipitate', color: '#f8fafc', text: 'Выпадает белый осадок' },
      },
      {
        formula: 'HCl', name: 'Соляная кислота', color: CLEAR, correct: false,
        effectA: { type: 'gas', gasColor: 'rgba(255,255,255,0.85)', text: 'Выделение бесцветного газа' },
        effectB: { type: 'gas', gasColor: 'rgba(255,255,255,0.85)', text: 'Выделение бесцветного газа' },
      },
      {
        formula: 'NaOH', name: 'Гидроксид натрия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
      {
        formula: 'KNO₃', name: 'Нитрат калия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
    ],
    explanation: 'Любимая ловушка ЕГЭ-24! Кислота HCl даст газ CO₂ в обеих пробирках. Чтобы отличить карбонат от гидрокарбоната, берут CaCl₂ или BaCl₂: осадок выпадет только со средней солью K₂CO₃.',
    equations: 'K₂CO₃ + CaCl₂ → CaCO₃↓ (белый) + 2KCl',
  },
  {
    id: 'inorg-13',
    category: 'inorganic',
    a: { formula: 'Na₃PO₄', name: 'Фосфат натрия (р-р)', color: CLEAR },
    b: { formula: 'NaCl', name: 'Хлорид натрия (р-р)', color: CLEAR },
    reagents: [
      {
        formula: 'AgNO₃', name: 'Нитрат серебра', color: CLEAR, correct: true,
        effectA: { type: 'precipitate', color: '#fde047', text: 'Жёлтый осадок' },
        effectB: { type: 'precipitate', color: '#f8fafc', text: 'Белый творожистый осадок' },
      },
      {
        formula: 'KOH', name: 'Гидроксид калия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
      {
        formula: 'Na₂SO₄', name: 'Сульфат натрия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
      {
        formula: 'HCl', name: 'Соляная кислота', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
    ],
    explanation: 'AgNO₃ — качественный реактив и на фосфат-ион (жёлтый осадок Ag₃PO₄), и на хлорид-ион (белый осадок AgCl). Цвета осадков чётко различаются.',
    equations: 'Na₃PO₄ + 3AgNO₃ → Ag₃PO₄↓ (жёлтый) + 3NaNO₃\nNaCl + AgNO₃ → AgCl↓ (белый) + NaNO₃',
  },
  {
    id: 'inorg-14',
    category: 'inorganic',
    a: { formula: 'HCl', name: 'Соляная кислота (р-р)', color: CLEAR },
    b: { formula: 'NaCl', name: 'Хлорид натрия (р-р)', color: CLEAR },
    reagents: [
      {
        formula: 'Na₂CO₃', name: 'Карбонат натрия', color: CLEAR, correct: true,
        effectA: { type: 'gas', gasColor: 'rgba(255,255,255,0.85)', text: 'Бурное выделение бесцветного газа' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
      {
        formula: 'AgNO₃', name: 'Нитрат серебра', color: CLEAR, correct: false,
        effectA: { type: 'precipitate', color: '#f8fafc', text: 'Белый творожистый осадок' },
        effectB: { type: 'precipitate', color: '#f8fafc', text: 'Белый творожистый осадок' },
      },
      {
        formula: 'NaOH', name: 'Гидроксид натрия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
      {
        formula: 'Na', name: 'Металлический натрий', color: '#cbd5e1', correct: false,
        effectA: { type: 'explosion', text: '💥 Взрыв! Бурная реакция с водой!' },
        effectB: { type: 'explosion', text: '💥 Взрыв! Бурная реакция с водой!' },
      },
    ],
    explanation: 'Обе пробирки содержат Cl⁻, поэтому AgNO₃ не поможет. Карбонат натрия реагирует с кислотой HCl с бурным выделением пузырьков CO₂.',
    equations: '2HCl + Na₂CO₃ → 2NaCl + H₂O + CO₂↑',
  },
  {
    id: 'inorg-15',
    category: 'inorganic',
    a: { formula: 'CuSO₄', name: 'Сульфат меди(II) (р-р)', color: BLUE_CUSO4 },
    b: { formula: 'ZnSO₄', name: 'Сульфат цинка (р-р)', color: CLEAR },
    reagents: [
      {
        formula: 'NaOH', name: 'Гидроксид натрия', color: CLEAR, correct: true,
        effectA: { type: 'precipitate', color: '#2563eb', text: 'Голубой студенистый осадок' },
        effectB: { type: 'precipitate', color: '#f8fafc', text: 'Белый студенистый осадок' },
      },
      {
        formula: 'BaCl₂', name: 'Хлорид бария', color: CLEAR, correct: false,
        effectA: { type: 'precipitate', color: '#f8fafc', text: 'Белый осадок' },
        effectB: { type: 'precipitate', color: '#f8fafc', text: 'Белый осадок' },
      },
      {
        formula: 'H₂SO₄', name: 'Серная кислота', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
      {
        formula: 'KNO₃', name: 'Нитрат калия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
    ],
    explanation: 'С щёлочью катион Cu²⁺ даёт ярко-голубой осадок Cu(OH)₂, а Zn²⁺ — белый осадок Zn(OH)₂ (растворимый в избытке щёлочи). BaCl₂ даст одинаковый белый BaSO₄ в обеих пробирках.',
    equations: 'CuSO₄ + 2NaOH → Cu(OH)₂↓ (голубой) + Na₂SO₄\nZnSO₄ + 2NaOH → Zn(OH)₂↓ (белый) + Na₂SO₄',
  },
  {
    id: 'inorg-16',
    category: 'inorganic',
    a: { formula: 'NaOH', name: 'Гидроксид натрия (р-р)', color: CLEAR },
    b: { formula: 'Na₂CO₃', name: 'Карбонат натрия (р-р)', color: CLEAR },
    reagents: [
      {
        formula: 'HCl', name: 'Соляная кислота', color: CLEAR, correct: true,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'gas', gasColor: 'rgba(255,255,255,0.85)', text: 'Бурное выделение бесцветного газа' },
      },
      {
        formula: 'Фенолфталеин', name: 'Фенолфталеин', color: CLEAR, correct: false,
        effectA: { type: 'color', color: 'rgba(236, 72, 153, 0.78)', text: 'Малиновое окрашивание раствора' },
        effectB: { type: 'color', color: 'rgba(236, 72, 153, 0.78)', text: 'Малиновое окрашивание раствора' },
      },
      {
        formula: 'KCl', name: 'Хлорид калия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
      {
        formula: 'NaNO₃', name: 'Нитрат натрия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
    ],
    explanation: 'Важно помнить: Na₂CO₃ гидролизуется по аниону, поэтому фенолфталеин малиновый в обеих пробирках! А соляная кислота выделит газ CO₂ только с карбонатом.',
    equations: 'Na₂CO₃ + 2HCl → 2NaCl + H₂O + CO₂↑\nNaOH + HCl → NaCl + H₂O (без видимых признаков)',
  },
  {
    id: 'inorg-17',
    category: 'inorganic',
    a: { formula: 'H₂SO₄', name: 'Серная кислота (р-р)', color: CLEAR },
    b: { formula: 'HCl', name: 'Соляная кислота (р-р)', color: CLEAR },
    reagents: [
      {
        formula: 'Ba(NO₃)₂', name: 'Нитрат бария', color: CLEAR, correct: true,
        effectA: { type: 'precipitate', color: '#f8fafc', text: 'Белый осадок' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
      {
        formula: 'Zn', name: 'Цинк (гранулы)', color: '#94a3b8', correct: false,
        effectA: { type: 'gas', gasColor: 'rgba(255,255,255,0.85)', text: 'Выделение пузырьков газа' },
        effectB: { type: 'gas', gasColor: 'rgba(255,255,255,0.85)', text: 'Выделение пузырьков газа' },
      },
      {
        formula: 'Лакмус', name: 'Лакмус', color: LITMUS_PURPLE, correct: false,
        effectA: { type: 'color', color: 'rgba(239, 68, 68, 0.72)', text: 'Раствор становится красным' },
        effectB: { type: 'color', color: 'rgba(239, 68, 68, 0.72)', text: 'Раствор становится красным' },
      },
      {
        formula: 'Na₂CO₃', name: 'Карбонат натрия', color: CLEAR, correct: false,
        effectA: { type: 'gas', gasColor: 'rgba(255,255,255,0.85)', text: 'Выделение бесцветного газа' },
        effectB: { type: 'gas', gasColor: 'rgba(255,255,255,0.85)', text: 'Выделение бесцветного газа' },
      },
    ],
    explanation: 'Различить две сильные кислоты можно по аниону: ионы Ba²⁺ осаждают SO₄²⁻ в виде белого BaSO₄, а с HCl видимых изменений нет.',
    equations: 'H₂SO₄ + Ba(NO₃)₂ → BaSO₄↓ (белый) + 2HNO₃',
  },
  {
    id: 'inorg-18',
    category: 'inorganic',
    a: { formula: 'Al₂O₃', name: 'Оксид алюминия (тв.)', color: '#e2e8f0', solid: true },
    b: { formula: 'MgO', name: 'Оксид магния (тв.)', color: '#f1f5f9', solid: true },
    reagents: [
      {
        formula: 'NaOH', name: 'Гидроксид натрия (р-р)', color: CLEAR, correct: true,
        effectA: { type: 'dissolve', color: CLEAR, text: 'Порошок полностью растворяется!' },
        effectB: { type: 'none', text: 'Порошок не растворяется' },
      },
      {
        formula: 'HCl', name: 'Соляная кислота', color: CLEAR, correct: false,
        effectA: { type: 'dissolve', color: CLEAR, text: 'Порошок растворяется' },
        effectB: { type: 'dissolve', color: CLEAR, text: 'Порошок растворяется' },
      },
      {
        formula: 'H₂O', name: 'Вода', color: WATER_BLUE, correct: false,
        effectA: { type: 'none', text: 'Порошок не растворяется' },
        effectB: { type: 'none', text: 'Порошок не растворяется' },
      },
      {
        formula: 'NaCl', name: 'Хлорид натрия (р-р)', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Реакция не идёт' },
        effectB: { type: 'none', text: 'Реакция не идёт' },
      },
    ],
    explanation: 'Оба оксида растворяются в кислотах, но только амфотерный Al₂O₃ реагирует и растворяется в растворе щёлочи с образованием гидроксокомплекса.',
    equations: 'Al₂O₃ + 2NaOH + 3H₂O → 2Na[Al(OH)₄] (раствор)',
  },
  {
    id: 'inorg-19',
    category: 'inorganic',
    a: { formula: 'AgNO₃', name: 'Нитрат серебра (р-р)', color: CLEAR },
    b: { formula: 'Ba(NO₃)₂', name: 'Нитрат бария (р-р)', color: CLEAR },
    reagents: [
      {
        formula: 'NaCl', name: 'Хлорид натрия', color: CLEAR, correct: true,
        effectA: { type: 'precipitate', color: '#f8fafc', text: 'Белый творожистый осадок' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
      {
        formula: 'NaNO₃', name: 'Нитрат натрия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
      {
        formula: 'HNO₃', name: 'Азотная кислота', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
      {
        formula: 'KNO₃', name: 'Нитрат калия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
    ],
    explanation: 'Хлорид-ионы Cl⁻ образуют нерастворимый белый творожистый осадок только с Ag⁺, а хлорид бария хорошо растворим в воде.',
    equations: 'AgNO₃ + NaCl → AgCl↓ (белый) + NaNO₃',
  },
  {
    id: 'inorg-20',
    category: 'inorganic',
    a: { formula: 'Na₂S', name: 'Сульфид натрия (р-р)', color: CLEAR },
    b: { formula: 'NaCl', name: 'Хлорид натрия (р-р)', color: CLEAR },
    reagents: [
      {
        formula: 'Pb(NO₃)₂', name: 'Нитрат свинца(II)', color: CLEAR, correct: true,
        effectA: { type: 'precipitate', color: '#0f172a', text: 'Чёрный осадок' },
        effectB: { type: 'precipitate', color: '#f8fafc', text: 'Белый кристаллический осадок' },
      },
      {
        formula: 'NaOH', name: 'Гидроксид натрия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
      {
        formula: 'K₂SO₄', name: 'Сульфат калия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
      {
        formula: 'Na', name: 'Металлический натрий', color: '#cbd5e1', correct: false,
        effectA: { type: 'explosion', text: '💥 Взрыв! Бурная реакция с водой!' },
        effectB: { type: 'explosion', text: '💥 Взрыв! Бурная реакция с водой!' },
      },
    ],
    explanation: 'Соли свинца(II) — классический качественный реактив на сульфид-ионы S²⁻: выпадает интенсивный чёрный осадок PbS.',
    equations: 'Na₂S + Pb(NO₃)₂ → PbS↓ (чёрный) + 2NaNO₃',
  },

  // ==================== ОРГАНИЧЕСКАЯ ХИМИЯ (20) ====================
  {
    id: 'org-1',
    category: 'organic',
    a: { formula: 'Гексан', name: 'C₆H₁₄ (алкан)', color: CLEAR },
    b: { formula: 'Гексен-1', name: 'C₆H₁₂ (алкен)', color: CLEAR },
    reagents: [
      {
        formula: 'Br₂ (водн.)', name: 'Бромная вода', color: BROMINE_ORANGE, correct: true,
        effectA: { type: 'color', color: BROMINE_ORANGE, text: 'Окраска сохраняется' },
        effectB: { type: 'color', color: CLEAR, text: 'Быстрое обесцвечивание раствора!' },
      },
      {
        formula: 'NaOH', name: 'Гидроксид натрия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Реакция не идёт' },
        effectB: { type: 'none', text: 'Реакция не идёт' },
      },
      {
        formula: '[Ag(NH₃)₂]OH', name: 'Аммиачный р-р Ag₂O', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Реакция не идёт' },
        effectB: { type: 'none', text: 'Реакция не идёт' },
      },
      {
        formula: 'Na', name: 'Металлический натрий', color: '#cbd5e1', correct: false,
        effectA: { type: 'none', text: 'Реакция не идёт' },
        effectB: { type: 'none', text: 'Реакция не идёт' },
      },
    ],
    explanation: 'Бромная вода — качественный реактив на кратную (двойную или тройную) связь: алкен присоединяет бром и быстро обесцвечивает буро-оранжевый раствор.',
    equations: 'CH₂=CH–C₄H₉ + Br₂ → CH₂Br–CHBr–C₄H₉ (обесцвечивание)',
  },
  {
    id: 'org-2',
    category: 'organic',
    a: { formula: 'Бутин-1', name: 'HC≡C–CH₂–CH₃', color: CLEAR },
    b: { formula: 'Бутин-2', name: 'CH₃–C≡C–CH₃', color: CLEAR },
    reagents: [
      {
        formula: '[Ag(NH₃)₂]OH', name: 'Аммиачный р-р Ag₂O', color: CLEAR, correct: true,
        effectA: { type: 'precipitate', color: '#f1f5f9', text: 'Выпадает белый осадок' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
      {
        formula: 'Br₂ (водн.)', name: 'Бромная вода', color: BROMINE_ORANGE, correct: false,
        effectA: { type: 'color', color: CLEAR, text: 'Обесцвечивание раствора' },
        effectB: { type: 'color', color: CLEAR, text: 'Обесцвечивание раствора' },
      },
      {
        formula: 'KMnO₄', name: 'Перманганат калия', color: KMNO4_PURPLE, correct: false,
        effectA: { type: 'color', color: CLEAR, text: 'Обесцвечивание раствора' },
        effectB: { type: 'color', color: CLEAR, text: 'Обесцвечивание раствора' },
      },
      {
        formula: 'NaHCO₃', name: 'Гидрокарбонат натрия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Реакция не идёт' },
        effectB: { type: 'none', text: 'Реакция не идёт' },
      },
    ],
    explanation: 'Оба алкина обесцвечивают бромную воду и KMnO₄. Но только терминальный алкин (бутин-1, с тройной связью на конце) реагирует с [Ag(NH₃)₂]OH с выпадением осадка ацетиленида.',
    equations: 'HC≡C–C₂H₅ + [Ag(NH₃)₂]OH → AgC≡C–C₂H₅↓ (белый) + 2NH₃ + H₂O',
  },
  {
    id: 'org-3',
    category: 'organic',
    a: { formula: 'Этанол', name: 'CH₃CH₂OH (одноатомный)', color: CLEAR },
    b: { formula: 'Глицерин', name: 'HOCH₂–CH(OH)–CH₂OH', color: CLEAR },
    reagents: [
      {
        formula: 'Cu(OH)₂', name: 'Свежеосажд. Cu(OH)₂', color: CUOH2_BLUE, correct: true,
        effectA: { type: 'precipitate', color: '#38bdf8', text: 'Голубой осадок не растворяется' },
        effectB: { type: 'color', color: 'rgba(29, 78, 216, 0.88)', text: 'Осадок растворяется — ярко-синий раствор!' },
      },
      {
        formula: 'Na', name: 'Металлический натрий', color: '#cbd5e1', correct: false,
        effectA: { type: 'gas', gasColor: 'rgba(255,255,255,0.85)', text: 'Выделение пузырьков газа' },
        effectB: { type: 'gas', gasColor: 'rgba(255,255,255,0.85)', text: 'Выделение пузырьков газа' },
      },
      {
        formula: 'NaHCO₃', name: 'Гидрокарбонат натрия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Реакция не идёт' },
        effectB: { type: 'none', text: 'Реакция не идёт' },
      },
      {
        formula: 'Br₂ (водн.)', name: 'Бромная вода', color: BROMINE_ORANGE, correct: false,
        effectA: { type: 'none', text: 'Реакция не идёт' },
        effectB: { type: 'none', text: 'Реакция не идёт' },
      },
    ],
    explanation: 'Свежеосаждённый Cu(OH)₂ без нагревания — главная качественная реакция на многоатомные спирты (глицерин, этиленгликоль): осадок растворяется с образованием васильково-синего раствора.',
    equations: 'Глицерин + Cu(OH)₂ → глицерат меди(II) (ярко-синий раствор)',
  },
  {
    id: 'org-4',
    category: 'organic',
    a: { formula: 'Фенол', name: 'C₆H₅OH', color: CLEAR },
    b: { formula: 'Этанол', name: 'C₂H₅OH', color: CLEAR },
    reagents: [
      {
        formula: 'FeCl₃', name: 'Хлорид железа(III)', color: YELLOW_BROWN, correct: true,
        effectA: { type: 'color', color: 'rgba(109, 40, 217, 0.86)', text: 'Фиолетовое окрашивание раствора!' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
      {
        formula: 'Na', name: 'Металлический натрий', color: '#cbd5e1', correct: false,
        effectA: { type: 'gas', gasColor: 'rgba(255,255,255,0.85)', text: 'Выделение пузырьков газа' },
        effectB: { type: 'gas', gasColor: 'rgba(255,255,255,0.85)', text: 'Выделение пузырьков газа' },
      },
      {
        formula: 'NaHCO₃', name: 'Гидрокарбонат натрия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Реакция не идёт' },
      },
      {
        formula: 'Cu(OH)₂', name: 'Гидроксид меди(II)', color: CUOH2_BLUE, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
    ],
    explanation: 'Хлорид железа(III) даёт с фенолом характерное тёмно-фиолетовое комплексное соединение. С этанолом такая реакция не идёт.',
    equations: 'C₆H₅OH + FeCl₃ → фиолетовый комплекс Fe(III) с фенолом',
  },
  {
    id: 'org-5',
    category: 'organic',
    a: { formula: 'Этаналь', name: 'CH₃CHO (альдегид)', color: CLEAR },
    b: { formula: 'Ацетон', name: 'CH₃COCH₃ (кетон)', color: CLEAR },
    reagents: [
      {
        formula: '[Ag(NH₃)₂]OH', name: 'Аммиачный р-р Ag₂O (t°)', color: CLEAR, heat: true, correct: true,
        effectA: { type: 'mirror', text: 'Блестящий зеркальный налёт на стенках!' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
      {
        formula: 'NaHCO₃', name: 'Гидрокарбонат натрия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Реакция не идёт' },
        effectB: { type: 'none', text: 'Реакция не идёт' },
      },
      {
        formula: 'FeCl₃', name: 'Хлорид железа(III)', color: YELLOW_BROWN, correct: false,
        effectA: { type: 'none', text: 'Реакция не идёт' },
        effectB: { type: 'none', text: 'Реакция не идёт' },
      },
      {
        formula: 'NaOH', name: 'Гидроксид натрия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
    ],
    explanation: 'Альдегиды легко окисляются аммиачным раствором оксида серебра при нагревании, покрывая стенки пробирки блестящим «серебряным зеркалом». Кетоны так не реагируют.',
    equations: 'CH₃CHO + 2[Ag(NH₃)₂]OH —(t°)→ CH₃COONH₄ + 2Ag↓ (зеркало) + 3NH₃ + H₂O',
  },
  {
    id: 'org-6',
    category: 'organic',
    a: { formula: 'HCOOH', name: 'Муравьиная кислота', color: CLEAR },
    b: { formula: 'CH₃COOH', name: 'Уксусная кислота', color: CLEAR },
    reagents: [
      {
        formula: 'Cu(OH)₂ (t°)', name: 'Гидроксид меди(II) при t°', color: CUOH2_BLUE, heat: true, correct: true,
        effectA: { type: 'precipitate', color: '#dc2626', text: 'Кирпично-красный осадок!' },
        effectB: { type: 'color', color: 'rgba(56, 189, 248, 0.55)', text: 'Голубой раствор, красного осадка нет' },
      },
      {
        formula: 'Na₂CO₃', name: 'Карбонат натрия', color: CLEAR, correct: false,
        effectA: { type: 'gas', gasColor: 'rgba(255,255,255,0.85)', text: 'Выделение бесцветного газа' },
        effectB: { type: 'gas', gasColor: 'rgba(255,255,255,0.85)', text: 'Выделение бесцветного газа' },
      },
      {
        formula: 'Лакмус', name: 'Лакмус', color: LITMUS_PURPLE, correct: false,
        effectA: { type: 'color', color: 'rgba(239, 68, 68, 0.72)', text: 'Раствор становится красным' },
        effectB: { type: 'color', color: 'rgba(239, 68, 68, 0.72)', text: 'Раствор становится красным' },
      },
      {
        formula: 'Mg', name: 'Магний', color: '#cbd5e1', correct: false,
        effectA: { type: 'gas', gasColor: 'rgba(255,255,255,0.85)', text: 'Выделение пузырьков газа' },
        effectB: { type: 'gas', gasColor: 'rgba(255,255,255,0.85)', text: 'Выделение пузырьков газа' },
      },
    ],
    explanation: 'Муравьиная кислота H–COOH уникальна: она содержит альдегидную группу и при нагревании с Cu(OH)₂ даёт кирпично-красный осадок Cu₂O (и реакцию «серебряного зеркала»).',
    equations: 'HCOOH + 2Cu(OH)₂ —(t°)→ CO₂↑ + Cu₂O↓ (красный) + 3H₂O',
  },
  {
    id: 'org-7',
    category: 'organic',
    a: { formula: 'CH₃COOH', name: 'Уксусная кислота', color: CLEAR },
    b: { formula: 'C₂H₅OH', name: 'Этанол', color: CLEAR },
    reagents: [
      {
        formula: 'NaHCO₃', name: 'Гидрокарбонат натрия', color: CLEAR, correct: true,
        effectA: { type: 'gas', gasColor: 'rgba(255,255,255,0.85)', text: 'Бурное выделение пузырьков газа' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
      {
        formula: 'Na', name: 'Металлический натрий', color: '#cbd5e1', correct: false,
        effectA: { type: 'gas', gasColor: 'rgba(255,255,255,0.85)', text: 'Выделение пузырьков газа' },
        effectB: { type: 'gas', gasColor: 'rgba(255,255,255,0.85)', text: 'Выделение пузырьков газа' },
      },
      {
        formula: 'Br₂ (водн.)', name: 'Бромная вода', color: BROMINE_ORANGE, correct: false,
        effectA: { type: 'none', text: 'Реакция не идёт' },
        effectB: { type: 'none', text: 'Реакция не идёт' },
      },
      {
        formula: 'FeCl₃', name: 'Хлорид железа(III)', color: YELLOW_BROWN, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Реакция не идёт' },
      },
    ],
    explanation: 'Карбоновые кислоты сильнее угольной кислоты, поэтому бурно вытесняют CO₂ из гидрокарбоната натрия. Этанол с NaHCO₃ не реагирует.',
    equations: 'CH₃COOH + NaHCO₃ → CH₃COONa + H₂O + CO₂↑',
  },
  {
    id: 'org-8',
    category: 'organic',
    a: { formula: 'Бензол', name: 'C₆H₆', color: CLEAR },
    b: { formula: 'Толуол', name: 'C₆H₅–CH₃', color: CLEAR },
    reagents: [
      {
        formula: 'KMnO₄ (H⁺, t°)', name: 'Подкисленный KMnO₄ при t°', color: KMNO4_PURPLE, heat: true, correct: true,
        effectA: { type: 'color', color: KMNO4_PURPLE, text: 'Фиолетовая окраска сохраняется' },
        effectB: { type: 'color', color: CLEAR, text: 'Обесцвечивание раствора!' },
      },
      {
        formula: 'Br₂ (водн.)', name: 'Бромная вода', color: BROMINE_ORANGE, correct: false,
        effectA: { type: 'none', text: 'Окраска сохраняется' },
        effectB: { type: 'none', text: 'Окраска сохраняется' },
      },
      {
        formula: 'NaOH', name: 'Гидроксид натрия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Реакция не идёт' },
        effectB: { type: 'none', text: 'Реакция не идёт' },
      },
      {
        formula: 'Na', name: 'Металлический натрий', color: '#cbd5e1', correct: false,
        effectA: { type: 'none', text: 'Реакция не идёт' },
        effectB: { type: 'none', text: 'Реакция не идёт' },
      },
    ],
    explanation: 'Ни бензол, ни толуол не обесцвечивают бромную воду! Но гомологи бензола (толуол) окисляются горячим подкисленным KMnO₄ с обесцвечиванием раствора, а бензол — нет.',
    equations: '5C₆H₅CH₃ + 6KMnO₄ + 9H₂SO₄ —(t°)→ 5C₆H₅COOH + 6MnSO₄ + 3K₂SO₄ + 14H₂O',
  },
  {
    id: 'org-9',
    category: 'organic',
    a: { formula: 'Бензол', name: 'C₆H₆', color: CLEAR },
    b: { formula: 'Стирол', name: 'C₆H₅–CH=CH₂', color: CLEAR },
    reagents: [
      {
        formula: 'Br₂ (водн.)', name: 'Бромная вода', color: BROMINE_ORANGE, correct: true,
        effectA: { type: 'color', color: BROMINE_ORANGE, text: 'Окраска сохраняется' },
        effectB: { type: 'color', color: CLEAR, text: 'Быстрое обесцвечивание раствора!' },
      },
      {
        formula: 'NaOH', name: 'Гидроксид натрия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Реакция не идёт' },
        effectB: { type: 'none', text: 'Реакция не идёт' },
      },
      {
        formula: 'NaHCO₃', name: 'Гидрокарбонат натрия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Реакция не идёт' },
        effectB: { type: 'none', text: 'Реакция не идёт' },
      },
      {
        formula: 'FeCl₃', name: 'Хлорид железа(III)', color: YELLOW_BROWN, correct: false,
        effectA: { type: 'none', text: 'Реакция не идёт' },
        effectB: { type: 'none', text: 'Реакция не идёт' },
      },
    ],
    explanation: 'В боковой цепи стирола есть двойная связь –CH=CH₂, поэтому он моментально обесцвечивает бромную воду, в отличие от бензола.',
    equations: 'C₆H₅–CH=CH₂ + Br₂ → C₆H₅–CHBr–CH₂Br (обесцвечивание)',
  },
  {
    id: 'org-10',
    category: 'organic',
    a: { formula: 'Глюкоза', name: 'C₆H₁₂O₆ (альдегидоспирт)', color: CLEAR },
    b: { formula: 'Сахароза', name: 'C₁₂H₂₂O₁₁ (дисахарид)', color: CLEAR },
    reagents: [
      {
        formula: '[Ag(NH₃)₂]OH', name: 'Аммиачный р-р Ag₂O (t°)', color: CLEAR, heat: true, correct: true,
        effectA: { type: 'mirror', text: 'Блестящий зеркальный налёт на стенках!' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
      {
        formula: 'Cu(OH)₂ (хол.)', name: 'Cu(OH)₂ без нагревания', color: CUOH2_BLUE, correct: false,
        effectA: { type: 'color', color: 'rgba(29, 78, 216, 0.85)', text: 'Ярко-синий раствор' },
        effectB: { type: 'color', color: 'rgba(29, 78, 216, 0.85)', text: 'Ярко-синий раствор' },
      },
      {
        formula: 'I₂', name: 'Раствор иода', color: IODINE_BROWN, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
      {
        formula: 'NaHCO₃', name: 'Гидрокарбонат натрия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Реакция не идёт' },
        effectB: { type: 'none', text: 'Реакция не идёт' },
      },
    ],
    explanation: 'На холоду с Cu(OH)₂ и глюкоза, и сахароза дают одинаковый ярко-синий раствор! Но альдегидная группа есть только у глюкозы, поэтому она даёт «серебряное зеркало» с [Ag(NH₃)₂]OH.',
    equations: 'C₅H₁₁O₅–CHO + 2[Ag(NH₃)₂]OH —(t°)→ C₅H₁₁O₅–COONH₄ + 2Ag↓ + 3NH₃ + H₂O',
  },
  {
    id: 'org-11',
    category: 'organic',
    a: { formula: 'Глюкоза', name: 'C₆H₁₂O₆', color: CLEAR },
    b: { formula: 'Глицерин', name: 'C₃H₅(OH)₃', color: CLEAR },
    reagents: [
      {
        formula: 'Cu(OH)₂ (t°)', name: 'Cu(OH)₂ при нагревании', color: CUOH2_BLUE, heat: true, correct: true,
        effectA: { type: 'precipitate', color: '#dc2626', text: 'Синий раствор → при нагревании красный осадок!' },
        effectB: { type: 'color', color: 'rgba(29, 78, 216, 0.85)', text: 'Ярко-синий раствор остаётся без красного осадка' },
      },
      {
        formula: 'Na', name: 'Металлический натрий', color: '#cbd5e1', correct: false,
        effectA: { type: 'gas', gasColor: 'rgba(255,255,255,0.85)', text: 'Выделение пузырьков газа' },
        effectB: { type: 'gas', gasColor: 'rgba(255,255,255,0.85)', text: 'Выделение пузырьков газа' },
      },
      {
        formula: 'I₂', name: 'Раствор иода', color: IODINE_BROWN, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
      {
        formula: 'NaHCO₃', name: 'Гидрокарбонат натрия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Реакция не идёт' },
        effectB: { type: 'none', text: 'Реакция не идёт' },
      },
    ],
    explanation: 'И глюкоза, и глицерин — многоатомные спирты, но у глюкозы есть ещё и альдегидная группа. При нагревании с Cu(OH)₂ только глюкоза даёт кирпично-красный осадок Cu₂O.',
    equations: 'C₅H₁₁O₅–CHO + 2Cu(OH)₂ —(t°)→ C₅H₁₁O₅–COOH + Cu₂O↓ (красный) + 2H₂O',
  },
  {
    id: 'org-12',
    category: 'organic',
    a: { formula: 'Крахмал', name: '(C₆H₁₀O₅)ₙ (клейстер)', color: 'rgba(241, 245, 249, 0.48)' },
    b: { formula: 'Глюкоза', name: 'C₆H₁₂O₆ (р-р)', color: CLEAR },
    reagents: [
      {
        formula: 'I₂', name: 'Раствор иода', color: IODINE_BROWN, correct: true,
        effectA: { type: 'color', color: 'rgba(30, 58, 138, 0.92)', text: 'Интенсивное тёмно-синее окрашивание!' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
      {
        formula: 'NaHCO₃', name: 'Гидрокарбонат натрия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Реакция не идёт' },
        effectB: { type: 'none', text: 'Реакция не идёт' },
      },
      {
        formula: 'FeCl₃', name: 'Хлорид железа(III)', color: YELLOW_BROWN, correct: false,
        effectA: { type: 'none', text: 'Реакция не идёт' },
        effectB: { type: 'none', text: 'Реакция не идёт' },
      },
      {
        formula: 'NaOH', name: 'Гидроксид натрия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
    ],
    explanation: 'Классическая иод-крахмальная проба: молекулы иода встраиваются в спираль амилозы крахмала, давая насыщенное тёмно-синее окрашивание.',
    equations: 'Крахмал + I₂ → тёмно-синий комплекс',
  },
  {
    id: 'org-13',
    category: 'organic',
    a: { formula: 'Анилин', name: 'C₆H₅NH₂', color: CLEAR },
    b: { formula: 'Бензол', name: 'C₆H₆', color: CLEAR },
    reagents: [
      {
        formula: 'Br₂ (водн.)', name: 'Бромная вода', color: BROMINE_ORANGE, correct: true,
        effectA: { type: 'precipitate', color: '#f8fafc', text: 'Белый осадок и обесцвечивание раствора!' },
        effectB: { type: 'color', color: BROMINE_ORANGE, text: 'Окраска сохраняется' },
      },
      {
        formula: 'NaOH', name: 'Гидроксид натрия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Реакция не идёт' },
        effectB: { type: 'none', text: 'Реакция не идёт' },
      },
      {
        formula: 'NaHCO₃', name: 'Гидрокарбонат натрия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Реакция не идёт' },
        effectB: { type: 'none', text: 'Реакция не идёт' },
      },
      {
        formula: 'Cu(OH)₂', name: 'Гидроксид меди(II)', color: CUOH2_BLUE, correct: false,
        effectA: { type: 'none', text: 'Реакция не идёт' },
        effectB: { type: 'none', text: 'Реакция не идёт' },
      },
    ],
    explanation: 'Аминогруппа сильно активирует бензольное кольцо анилина: с бромной водой сразу выпадает белый осадок 2,4,6-триброманилина.',
    equations: 'C₆H₅NH₂ + 3Br₂ → C₆H₂Br₃NH₂↓ (белый) + 3HBr',
  },
  {
    id: 'org-14',
    category: 'organic',
    a: { formula: 'Белок', name: 'Раствор яичного белка', color: 'rgba(254, 249, 195, 0.35)' },
    b: { formula: 'Глицерин', name: 'C₃H₅(OH)₃', color: CLEAR },
    reagents: [
      {
        formula: 'Cu(OH)₂ + NaOH', name: 'Биуретовый реактив', color: CUOH2_BLUE, correct: true,
        effectA: { type: 'color', color: 'rgba(126, 34, 206, 0.85)', text: 'Красно-фиолетовое окрашивание раствора!' },
        effectB: { type: 'color', color: 'rgba(29, 78, 216, 0.85)', text: 'Ярко-синее окрашивание раствора' },
      },
      {
        formula: 'NaCl', name: 'Хлорид натрия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
      {
        formula: 'I₂', name: 'Раствор иода', color: IODINE_BROWN, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
      {
        formula: 'NaHCO₃', name: 'Гидрокарбонат натрия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
    ],
    explanation: 'Биуретовая реакция (Cu(OH)₂ в щелочной среде) — качественная реакция на пептидные связи –CO–NH– в белках: появляется ярко-фиолетовое окрашивание (у глицерина — синее).',
    equations: 'Белок (пептидные связи) + Cu(OH)₂ / NaOH → фиолетовый комплекс',
  },
  {
    id: 'org-15',
    category: 'organic',
    a: { formula: 'Этиламин', name: 'CH₃CH₂NH₂ (р-р)', color: CLEAR },
    b: { formula: 'Этанол', name: 'CH₃CH₂OH (р-р)', color: CLEAR },
    reagents: [
      {
        formula: 'Фенолфталеин', name: 'Индикатор фенолфталеин', color: CLEAR, correct: true,
        effectA: { type: 'color', color: 'rgba(236, 72, 153, 0.80)', text: 'Малиновое окрашивание раствора!' },
        effectB: { type: 'none', text: 'Раствор остаётся бесцветным' },
      },
      {
        formula: 'NaHCO₃', name: 'Гидрокарбонат натрия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Реакция не идёт' },
        effectB: { type: 'none', text: 'Реакция не идёт' },
      },
      {
        formula: 'Br₂ (водн.)', name: 'Бромная вода', color: BROMINE_ORANGE, correct: false,
        effectA: { type: 'none', text: 'Белого осадка нет' },
        effectB: { type: 'none', text: 'Реакция не идёт' },
      },
      {
        formula: 'Na', name: 'Металлический натрий', color: '#cbd5e1', correct: false,
        effectA: { type: 'explosion', text: '💥 Взрыв! Бурная реакция с водой!' },
        effectB: { type: 'explosion', text: '💥 Взрыв! Бурная реакция с водой!' },
      },
    ],
    explanation: 'Алифатические амины (этиламин) — сильные органические основания: в воде они дают ионы OH⁻ и окрашивают фенолфталеин в малиновый цвет (лакмус — в синий).',
    equations: 'C₂H₅NH₂ + H₂O ⇌ [C₂H₅NH₃]⁺ + OH⁻ (щелочная среда)',
  },
  {
    id: 'org-16',
    category: 'organic',
    a: { formula: 'Фенол', name: 'C₆H₅OH', color: CLEAR },
    b: { formula: 'Уксусная к-та', name: 'CH₃COOH', color: CLEAR },
    reagents: [
      {
        formula: 'NaHCO₃', name: 'Гидрокарбонат натрия', color: CLEAR, correct: true,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'gas', gasColor: 'rgba(255,255,255,0.85)', text: 'Бурное выделение бесцветного газа' },
      },
      {
        formula: 'NaOH', name: 'Гидроксид натрия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
      {
        formula: 'Na', name: 'Металлический натрий', color: '#cbd5e1', correct: false,
        effectA: { type: 'gas', gasColor: 'rgba(255,255,255,0.85)', text: 'Выделение пузырьков газа' },
        effectB: { type: 'gas', gasColor: 'rgba(255,255,255,0.85)', text: 'Выделение пузырьков газа' },
      },
      {
        formula: 'KCl', name: 'Хлорид калия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Реакция не идёт' },
        effectB: { type: 'none', text: 'Реакция не идёт' },
      },
    ],
    explanation: 'Классика ЕГЭ! И фенол, и уксусная кислота реагируют с Na и NaOH, но фенол слабее угольной кислоты, поэтому газ CO₂ с содой NaHCO₃ выделит только уксусная кислота.',
    equations: 'CH₃COOH + NaHCO₃ → CH₃COONa + H₂O + CO₂↑',
  },
  {
    id: 'org-17',
    category: 'organic',
    a: { formula: 'Олеиновая к-та', name: 'C₁₇H₃₃COOH (непредельная)', color: 'rgba(254, 240, 138, 0.36)' },
    b: { formula: 'Стеариновая к-та', name: 'C₁₇H₃₅COOH (предельная)', color: '#f8fafc', solid: true },
    reagents: [
      {
        formula: 'Br₂ (водн.)', name: 'Бромная вода', color: BROMINE_ORANGE, correct: true,
        effectA: { type: 'color', color: CLEAR, text: 'Обесцвечивание раствора!' },
        effectB: { type: 'color', color: BROMINE_ORANGE, text: 'Окраска сохраняется' },
      },
      {
        formula: 'NaOH', name: 'Гидроксид натрия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
      {
        formula: 'FeCl₃', name: 'Хлорид железа(III)', color: YELLOW_BROWN, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
      {
        formula: 'I₂', name: 'Раствор иода', color: IODINE_BROWN, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
    ],
    explanation: 'В радикале олеиновой кислоты (C₁₇H₃₃–) есть одна двойная связь C=C, поэтому она обесцвечивает бромную воду, а предельная стеариновая кислота — нет.',
    equations: 'C₁₇H₃₃COOH + Br₂ → C₁₇H₃₃Br₂COOH (обесцвечивание)',
  },
  {
    id: 'org-18',
    category: 'organic',
    a: { formula: 'Этанол', name: 'CH₃CH₂OH', color: CLEAR },
    b: { formula: 'Диэтиловый эфир', name: 'C₂H₅–O–C₂H₅', color: CLEAR },
    reagents: [
      {
        formula: 'Na', name: 'Металлический натрий', color: '#cbd5e1', correct: true,
        effectA: { type: 'gas', gasColor: 'rgba(255,255,255,0.85)', text: 'Выделение пузырьков бесцветного газа!' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
      {
        formula: 'NaOH', name: 'Гидроксид натрия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Реакция не идёт' },
      },
      {
        formula: 'Br₂ (водн.)', name: 'Бромная вода', color: BROMINE_ORANGE, correct: false,
        effectA: { type: 'none', text: 'Реакция не идёт' },
        effectB: { type: 'none', text: 'Реакция не идёт' },
      },
      {
        formula: 'NaHCO₃', name: 'Гидрокарбонат натрия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Реакция не идёт' },
        effectB: { type: 'none', text: 'Реакция не идёт' },
      },
    ],
    explanation: 'У спиртов есть подвижный атом водорода в группе –OH, поэтому этанол реагирует с металлическим натрием с выделением H₂. Простые эфиры с натрием не взаимодействуют.',
    equations: '2C₂H₅OH + 2Na → 2C₂H₅ONa + H₂↑',
  },
  {
    id: 'org-19',
    category: 'organic',
    a: { formula: 'Пропен', name: 'CH₂=CH–CH₃', color: CLEAR },
    b: { formula: 'Пропан', name: 'CH₃–CH₂–CH₃', color: CLEAR },
    reagents: [
      {
        formula: 'KMnO₄ (водн.)', name: 'Перманганат калия (р-р)', color: KMNO4_PURPLE, correct: true,
        effectA: { type: 'color_precipitate', color: CLEAR, precipColor: '#78350f', text: 'Обесцвечивание раствора и бурый осадок!' },
        effectB: { type: 'color', color: KMNO4_PURPLE, text: 'Фиолетовая окраска сохраняется' },
      },
      {
        formula: 'NaOH', name: 'Гидроксид натрия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Реакция не идёт' },
        effectB: { type: 'none', text: 'Реакция не идёт' },
      },
      {
        formula: '[Ag(NH₃)₂]OH', name: 'Аммиачный р-р Ag₂O', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Реакция не идёт' },
      },
      {
        formula: 'Cu(OH)₂', name: 'Гидроксид меди(II)', color: CUOH2_BLUE, correct: false,
        effectA: { type: 'none', text: 'Реакция не идёт' },
        effectB: { type: 'none', text: 'Реакция не идёт' },
      },
    ],
    explanation: 'Реакция Вагнера (мягкое окисление водным раствором KMnO₄) — качественная реакция на алкены: фиолетовый раствор обесцвечивается и выпадает бурый осадок MnO₂.',
    equations: '3CH₂=CH–CH₃ + 2KMnO₄ + 4H₂O → 3CH₂(OH)–CH(OH)–CH₃ + 2MnO₂↓ (бурый) + 2KOH',
  },
  {
    id: 'org-20',
    category: 'organic',
    a: { formula: 'Белок', name: 'Раствор белка (с ароматич. АК)', color: 'rgba(254, 249, 195, 0.35)' },
    b: { formula: 'Крахмал', name: 'Крахмальный клейстер', color: 'rgba(241, 245, 249, 0.48)' },
    reagents: [
      {
        formula: 'HNO₃ (конц.)', name: 'Азотная кислота конц. (t°)', color: CLEAR, heat: true, correct: true,
        effectA: { type: 'color', color: 'rgba(250, 204, 21, 0.85)', text: 'Ярко-жёлтое окрашивание раствора!' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
      {
        formula: 'NaCl', name: 'Хлорид натрия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
      {
        formula: 'NaHCO₃', name: 'Гидрокарбонат натрия', color: CLEAR, correct: false,
        effectA: { type: 'none', text: 'Видимых изменений нет' },
        effectB: { type: 'none', text: 'Видимых изменений нет' },
      },
      {
        formula: 'Na', name: 'Металлический натрий', color: '#cbd5e1', correct: false,
        effectA: { type: 'explosion', text: '💥 Взрыв! Бурная реакция с водой!' },
        effectB: { type: 'explosion', text: '💥 Взрыв! Бурная реакция с водой!' },
      },
    ],
    explanation: 'Ксантопротеиновая реакция: при действии концентрированной HNO₃ на белки, содержащие ароматические аминокислоты (фенилаланин, тирозин), появляется ярко-жёлтое окрашивание.',
    equations: 'Белок (ароматич. кольца) + HNO₃ (конц.) → жёлтое окрашивание',
  },
];

// ==================== PHYSICAL FORMS & WATER-EXPLOSION METADATA ====================
(() => {
  const METALS = new Set(['Na', 'Cu', 'Zn', 'Mg']);
  const ANHYDROUS_ORGANICS = new Set([
    'Гексан', 'Гексен-1', 'Бутин-1', 'Бутин-2', 'Этанол', 'C₂H₅OH',
    'Глицерин', 'Бензол', 'Толуол', 'Стирол', 'Диэтиловый эфир',
    'Пропен', 'Пропан', 'Ацетон', 'Этаналь', 'Анилин', 'Олеиновая к-та', 'Стеариновая к-та',
  ]);

  function enrichSub(sub, cat) {
    if (sub.solid) {
      sub.form = 'powder';
      sub.aqueous = false;
    } else {
      sub.form = 'liquid';
      sub.aqueous = cat === 'inorganic' ? true : !ANHYDROUS_ORGANICS.has(sub.formula);
    }
  }

  window.EGE24_TASKS.forEach(task => {
    enrichSub(task.a, task.category);
    enrichSub(task.b, task.category);

    task.reagents.forEach(r => {
      if (METALS.has(r.formula)) {
        r.form = 'metal';
        r.metalColor = r.formula === 'Cu' ? '#d97736' : '#cbd5e1';
      } else if (r.formula.includes('Cu(OH)₂')) {
        r.form = 'suspension';
      } else {
        r.form = 'liquid';
      }

      // If metallic Sodium (Na) is added to ANY aqueous solution -> EXPLOSION!
      if (r.formula === 'Na') {
        if (task.a.aqueous) {
          r.effectA = { type: 'explosion', text: '💥 Взрыв! Бурная реакция с водой!' };
        }
        if (task.b.aqueous) {
          r.effectB = { type: 'explosion', text: '💥 Взрыв! Бурная реакция с водой!' };
        }
      }
    });
  });
})();

// ==================== TRIVIAL & SINGLE-LABEL DISPLAY NAMES FOR EGE-24 ====================
(() => {
  const TRIVIAL_MAP = {
    'NaCl': 'Поваренная соль',
    'Na₂SO₄': 'Глауберова соль',
    'NaNO₃': 'Чилийская селитра',
    'K₂CO₃': 'Поташ',
    'Na₂CO₃': 'Кальцинированная сода',
    'NH₄Cl': 'Нашатырь',
    'Na₂SiO₃': 'Жидкое стекло',
    'CuSO₄': 'Медный купорос',
    'NaOH': 'Едкий натр',
    'KOH': 'Едкое кали',
    'Ba(OH)₂': 'Баритовая вода',
    'Al₂O₃': 'Глинозём',
    'MgO': 'Жжёная магнезия',
    'AgNO₃': 'Ляпис',
    'HCl': 'Соляная кислота',
    'H₂SO₄': 'Серная кислота',
    'HCOOH': 'Муравьиная кислота',
    'CH₃COOH': 'Уксусная кислота',
    'C₂H₅OH': 'Винный спирт',
    'Фенол': 'Карболовая кислота',
    'Этаналь': 'Уксусный альдегид',
    'Глюкоза': 'Виноградный сахар',
    'Сахароза': 'Тростниковый сахар',
    'Стирол': 'Винилбензол',
    'Толуол': 'Метилбензол',
    'Ацетон': 'Диметилкетон',
    'Глицерин': 'Глицерин',
    'Крахмал': 'Крахмал',
    'Анилин': 'Анилин',
    'Бензол': 'Бензол',
    'Гексан': 'Гексан',
    'Гексен-1': 'Гексен-1',
    'Бутин-1': 'Бутин-1',
    'Бутин-2': 'Бутин-2',
    'Пропен': 'Пропилен',
    'Пропан': 'Пропан',
    'Этанол': 'Этанол',
    'Этиламин': 'Этиламин',
    'Белок': 'Белок',
    'Олеиновая к-та': 'Олеиновая кислота',
    'Стеариновая к-та': 'Стеариновая кислота',
    'Диэтиловый эфир': 'Диэтиловый эфир',
    'Уксусная к-та': 'Уксусная кислота',
  };

  const HINT_FORMULA = {
    'Фенол': 'C₆H₅OH',
    'Этаналь': 'CH₃CHO',
    'Глюкоза': 'C₆H₁₂O₆',
    'Сахароза': 'C₁₂H₂₂O₁₁',
    'Стирол': 'C₆H₅–CH=CH₂',
    'Толуол': 'C₆H₅–CH₃',
    'Ацетон': 'CH₃COCH₃',
    'Глицерин': 'C₃H₅(OH)₃',
    'Крахмал': '(C₆H₁₀O₅)ₙ',
    'Анилин': 'C₆H₅NH₂',
    'Бензол': 'C₆H₆',
    'Гексан': 'C₆H₁₄',
    'Гексен-1': 'C₆H₁₂',
    'Бутин-1': 'HC≡C–CH₂–CH₃',
    'Бутин-2': 'CH₃–C≡C–CH₃',
    'Пропен': 'CH₂=CH–CH₃',
    'Пропан': 'C₃H₈',
    'Этанол': 'C₂H₅OH',
    'Этиламин': 'C₂H₅NH₂',
    'Олеиновая к-та': 'C₁₇H₃₃COOH',
    'Стеариновая к-та': 'C₁₇H₃₅COOH',
    'Диэтиловый эфир': 'C₂H₅–O–C₂H₅',
    'Уксусная к-та': 'CH₃COOH',
  };

  window.EGE24_TASKS.forEach(task => {
    [task.a, task.b].forEach(sub => {
      sub.display = TRIVIAL_MAP[sub.formula] || sub.formula;
      sub.hintFormula = HINT_FORMULA[sub.formula] || (sub.display !== sub.formula ? sub.formula : null);
    });
  });
})();
