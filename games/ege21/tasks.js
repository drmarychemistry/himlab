// 25 оригинальных заданий формата ЕГЭ (Задание 21 — Гидролиз и шкала pH, 0,1 М водные растворы).
// Все 4 раствора в каждом задании имеют строго различимые значения pH по правилам ФИПИ.

window.EGE21_TASKS = [
  {
    id: 'ph-1',
    direction: 'asc', // возрастание pH (от кислой -> к щелочной)
    items: [
      { formula: 'HCl', display: 'Соляная кислота', ph: 1.0, medium: 'сильная кислота' },
      { formula: 'AlCl₃', display: 'AlCl₃', ph: 3.1, medium: 'гидролиз по катиону (слабокислая)' },
      { formula: 'KNO₃', display: 'Калийная селитра', ph: 7.0, medium: 'нейтральная среда (не гидролизуется)' },
      { formula: 'Na₂CO₃', display: 'Кальцинированная сода', ph: 11.6, medium: 'гидролиз по аниону (щелочная)' },
    ],
    explanation: 'HCl — сильная кислота (pH ≈ 1) → AlCl₃ гидролизуется по катиону Al³⁺ (кислая, pH ≈ 3) → KNO₃ не гидролизуется (нейтральная, pH = 7) → Na₂CO₃ гидролизуется по аниону CO₃²⁻ (щелочная, pH ≈ 11,6).',
  },
  {
    id: 'ph-2',
    direction: 'desc', // убывание pH (от щелочной -> к кислой)
    items: [
      { formula: 'KOH', display: 'Едкое кали', ph: 13.0, medium: 'сильная щёлочь' },
      { formula: 'CH₃COONa', display: 'Ацетат натрия', ph: 8.9, medium: 'гидролиз по аниону (слабощелочная)' },
      { formula: 'BaCl₂', display: 'BaCl₂', ph: 7.0, medium: 'нейтральная среда' },
      { formula: 'HNO₃', display: 'Азотная кислота', ph: 1.0, medium: 'сильная кислота' },
    ],
    explanation: 'От самой щелочной к самой кислой: KOH (щёлочь, pH ≈ 13) → CH₃COONa (гидролиз по аниону, pH ≈ 9) → BaCl₂ (нейтральная, pH = 7) → HNO₃ (сильная кислота, pH ≈ 1).',
  },
  {
    id: 'ph-3',
    direction: 'asc',
    items: [
      { formula: 'H₂SO₄', display: 'Серная кислота', ph: 0.9, medium: 'сильная двухосновная кислота (2 H⁺)' },
      { formula: 'HNO₃', display: 'Азотная кислота', ph: 1.0, medium: 'сильная одноосновная кислота (1 H⁺)' },
      { formula: 'CH₃COOH', display: 'Уксусная кислота', ph: 2.9, medium: 'слабая кислота' },
      { formula: 'NaCl', display: 'Поваренная соль', ph: 7.0, medium: 'нейтральная среда' },
    ],
    explanation: 'При равной молярности двухосновная H₂SO₄ даёт больше ионов H⁺, чем одноосновная HNO₃ (pH ниже) → далее слабая уксусная кислота CH₃COOH → нейтральный NaCl (pH = 7).',
  },
  {
    id: 'ph-4',
    direction: 'desc',
    items: [
      { formula: 'Ba(OH)₂', display: 'Баритовая вода', ph: 13.3, medium: 'сильная двукислотная щёлочь (2 OH⁻)' },
      { formula: 'NaOH', display: 'Едкий натр', ph: 13.0, medium: 'сильная однокислотная щёлочь (1 OH⁻)' },
      { formula: 'NH₃·H₂O', display: 'Нашатырный спирт', ph: 11.1, medium: 'слабое основание' },
      { formula: 'NH₄Cl', display: 'Нашатырь', ph: 5.1, medium: 'гидролиз по катиону (слабокислая)' },
    ],
    explanation: 'Ba(OH)₂ даёт 2 OH⁻ на формульную единицу, поэтому его pH выше, чем у NaOH → далее слабое основание NH₃·H₂O (pH ≈ 11) → NH₄Cl гидролизуется по катиону NH₄⁺ (слабокислая, pH ≈ 5).',
  },
  {
    id: 'ph-5',
    direction: 'asc',
    items: [
      { formula: 'NaHSO₄', display: 'NaHSO₄', ph: 1.6, medium: 'кислая соль сильной кислоты (диссоциирует на H⁺)' },
      { formula: 'NaCl', display: 'Поваренная соль', ph: 7.0, medium: 'нейтральная среда' },
      { formula: 'NaHCO₃', display: 'Пищевая сода', ph: 8.3, medium: 'слабощелочная (гидролиз преобладает над диссоциацией)' },
      { formula: 'Na₂CO₃', display: 'Кальцинированная сода', ph: 11.6, medium: 'щелочная (сильный гидролиз по CO₃²⁻)' },
    ],
    explanation: 'Классическая ловушка ЕГЭ! NaHSO₄ — сильнокислая среда (HSO₄⁻ диссоциирует) → NaCl (pH = 7) → NaHCO₃ (слабощелочная, pH ≈ 8,3) → Na₂CO₃ (сильнее гидролиз, pH ≈ 11,6).',
  },
  {
    id: 'ph-6',
    direction: 'asc',
    items: [
      { formula: 'NaH₂PO₄', display: 'NaH₂PO₄', ph: 4.7, medium: 'слабокислая (диссоциация H₂PO₄⁻ сильнее гидролиза)' },
      { formula: 'Na₂SO₄', display: 'Глауберова соль', ph: 7.0, medium: 'нейтральная среда' },
      { formula: 'Na₂HPO₄', display: 'Na₂HPO₄', ph: 9.6, medium: 'слабощелочная (гидролиз HPO₄²⁻)' },
      { formula: 'Na₃PO₄', display: 'Na₃PO₄', ph: 12.4, medium: 'сильнощелочная (глубокий гидролиз по PO₄³⁻)' },
    ],
    explanation: 'Ряд фосфатов натрия (частая задача ФИПИ!): дигидрофосфат NaH₂PO₄ даёт слабокислую среду → Na₂SO₄ нейтрален → гидрофосфат Na₂HPO₄ слабощелочной → средний фосфат Na₃PO₄ самый щелочной.',
  },
  {
    id: 'ph-7',
    direction: 'desc',
    items: [
      { formula: 'K₂S', display: 'K₂S', ph: 12.6, medium: 'щелочная (сильный гидролиз по S²⁻)' },
      { formula: 'NaF', display: 'NaF', ph: 8.1, medium: 'слабощелочная (гидролиз по F⁻)' },
      { formula: 'CuSO₄', display: 'Медный купорос', ph: 4.2, medium: 'слабокислая (гидролиз по Cu²⁺)' },
      { formula: 'HBr', display: 'HBr', ph: 1.0, medium: 'сильная кислота' },
    ],
    explanation: 'H₂S слабее HF, поэтому K₂S гидролизуется гораздо сильнее, чем NaF (pH выше) → CuSO₄ даёт кислую среду по катиону Cu²⁺ → HBr — сильная кислота (pH ≈ 1).',
  },
  {
    id: 'ph-8',
    direction: 'asc',
    items: [
      { formula: 'HClO₄', display: 'HClO₄', ph: 1.0, medium: 'сильнейшая кислота' },
      { formula: 'Zn(NO₃)₂', display: 'Zn(NO₃)₂', ph: 4.6, medium: 'гидролиз по катиону Zn²⁺ (кислая)' },
      { formula: 'KBr', display: 'KBr', ph: 7.0, medium: 'нейтральная среда' },
      { formula: 'Na₂SiO₃', display: 'Жидкое стекло', ph: 12.1, medium: 'щелочная (сильный гидролиз по SiO₃²⁻)' },
    ],
    explanation: 'HClO₄ (сильная кислота, pH ≈ 1) → Zn(NO₃)₂ (гидролиз по катиону, кислая) → KBr (нейтральная, pH = 7) → Na₂SiO₃ (сильный гидролиз по силикат-иону, щелочная).',
  },
  {
    id: 'ph-9',
    direction: 'desc',
    items: [
      { formula: 'NaOH', display: 'Едкий натр', ph: 13.0, medium: 'сильная щёлочь' },
      { formula: 'K₂CO₃', display: 'Поташ', ph: 11.6, medium: 'щелочная (гидролиз по CO₃²⁻)' },
      { formula: 'NaNO₃', display: 'Чилийская селитра', ph: 7.0, medium: 'нейтральная среда' },
      { formula: 'FeCl₃', display: 'FeCl₃', ph: 2.2, medium: 'кислая (сильный гидролиз по Fe³⁺)' },
    ],
    explanation: 'NaOH (щёлочь, pH ≈ 13) → K₂CO₃ (гидролиз по аниону, pH ≈ 11,6) → NaNO₃ (нейтральная, pH = 7) → FeCl₃ (гидролиз по Fe³⁺, заметно кислая среда).',
  },
  {
    id: 'ph-10',
    direction: 'asc',
    items: [
      { formula: 'HNO₃', display: 'Азотная кислота', ph: 1.0, medium: 'сильная кислота' },
      { formula: 'HCOOH', display: 'Муравьиная кислота', ph: 2.4, medium: 'слабая органическая кислота' },
      { formula: 'NH₄NO₃', display: 'Аммиачная селитра', ph: 5.1, medium: 'слабокислая (гидролиз по NH₄⁺)' },
      { formula: 'KOH', display: 'Едкое кали', ph: 13.0, medium: 'сильная щёлочь' },
    ],
    explanation: 'Сильная кислота HNO₃ (pH ≈ 1) → слабая муравьиная кислота HCOOH (pH ≈ 2,4) → соль слабого основания NH₄NO₃ (слабокислая, pH ≈ 5,1) → сильная щёлочь KOH (pH ≈ 13).',
  },
  {
    id: 'ph-11',
    direction: 'asc',
    items: [
      { formula: 'H₂SO₄', display: 'Серная кислота', ph: 0.9, medium: 'сильная двухосновная кислота' },
      { formula: 'Fe(NO₃)₃', display: 'Fe(NO₃)₃', ph: 2.2, medium: 'гидролиз по катиону Fe³⁺ (кислая)' },
      { formula: 'Ca(NO₃)₂', display: 'Ca(NO₃)₂', ph: 7.0, medium: 'нейтральная среда' },
      { formula: 'K₂SO₃', display: 'K₂SO₃', ph: 9.9, medium: 'щелочная (гидролиз по SO₃²⁻)' },
    ],
    explanation: 'H₂SO₄ (pH < 1) → Fe(NO₃)₃ (кислая по Fe³⁺) → Ca(NO₃)₂ (соль сильного основания и сильной кислоты, pH = 7) → K₂SO₃ (гидролиз по сульфит-иону, щелочная).',
  },
  {
    id: 'ph-12',
    direction: 'desc',
    items: [
      { formula: 'Ba(OH)₂', display: 'Баритовая вода', ph: 13.3, medium: 'сильная щёлочь (2 OH⁻)' },
      { formula: 'Na₂SiO₃', display: 'Жидкое стекло', ph: 12.1, medium: 'щелочная (гидролиз по SiO₃²⁻)' },
      { formula: 'LiCl', display: 'LiCl', ph: 7.0, medium: 'нейтральная среда' },
      { formula: 'Al(NO₃)₃', display: 'Al(NO₃)₃', ph: 3.1, medium: 'кислая (гидролиз по Al³⁺)' },
    ],
    explanation: 'Ba(OH)₂ (щёлочь, pH ≈ 13,3) → Na₂SiO₃ (щелочная по аниону) → LiCl (нейтральная, pH = 7) → Al(NO₃)₃ (кислая по катиону Al³⁺).',
  },
  {
    id: 'ph-13',
    direction: 'asc',
    items: [
      { formula: 'HCl', display: 'Соляная кислота', ph: 1.0, medium: 'сильная кислота' },
      { formula: 'H₂S', display: 'Сероводородная кислота', ph: 4.0, medium: 'очень слабая кислота' },
      { formula: 'Na₂SO₄', display: 'Глауберова соль', ph: 7.0, medium: 'нейтральная среда' },
      { formula: 'Na₂S', display: 'Na₂S', ph: 12.6, medium: 'сильнощелочная (гидролиз по S²⁻)' },
    ],
    explanation: 'HCl (сильная кислота) → H₂S (слабая кислота, pH ≈ 4) → Na₂SO₄ (нейтральная, pH = 7) → Na₂S (сильный гидролиз по S²⁻, pH ≈ 12,6).',
  },
  {
    id: 'ph-14',
    direction: 'desc',
    items: [
      { formula: 'Na₃PO₄', display: 'Na₃PO₄', ph: 12.4, medium: 'сильнощелочная (гидролиз по PO₄³⁻)' },
      { formula: 'CH₃COOK', display: 'Ацетат калия', ph: 8.9, medium: 'слабощелочная (гидролиз по CH₃COO⁻)' },
      { formula: 'Cu(NO₃)₂', display: 'Cu(NO₃)₂', ph: 4.2, medium: 'кислая (гидролиз по Cu²⁺)' },
      { formula: 'HI', display: 'HI', ph: 1.0, medium: 'сильная кислота' },
    ],
    explanation: 'Na₃PO₄ гидролизуется гораздо сильнее ацетата калия (pH ≈ 12,4 > 8,9) → Cu(NO₃)₂ кислая по Cu²⁺ → HI сильная кислота (pH ≈ 1).',
  },
  {
    id: 'ph-15',
    direction: 'asc',
    items: [
      { formula: 'KHSO₄', display: 'KHSO₄', ph: 1.6, medium: 'кислая соль сильной H₂SO₄' },
      { formula: 'NH₄Cl', display: 'Нашатырь', ph: 5.1, medium: 'слабокислая (гидролиз по NH₄⁺)' },
      { formula: 'KClO₄', display: 'KClO₄', ph: 7.0, medium: 'нейтральная среда' },
      { formula: 'K₂CO₃', display: 'Поташ', ph: 11.6, medium: 'щелочная (гидролиз по CO₃²⁻)' },
    ],
    explanation: 'KHSO₄ диссоциирует с отщеплением H⁺ (pH ≈ 1,6) → NH₄Cl даёт слабокислую среду (pH ≈ 5,1) → KClO₄ нейтрален (pH = 7) → K₂CO₃ щелочной (pH ≈ 11,6).',
  },
  {
    id: 'ph-16',
    direction: 'desc',
    items: [
      { formula: 'KOH', display: 'Едкое кали', ph: 13.0, medium: 'сильная щёлочь' },
      { formula: 'NaHCO₃', display: 'Пищевая сода', ph: 8.3, medium: 'слабощелочная среда' },
      { formula: 'KCl', display: 'KCl', ph: 7.0, medium: 'нейтральная среда' },
      { formula: 'CH₃COOH', display: 'Уксусная кислота', ph: 2.9, medium: 'слабая кислота' },
    ],
    explanation: 'KOH (щёлочь, pH ≈ 13) → NaHCO₃ (слабощелочная, pH ≈ 8,3) → KCl (нейтральная, pH = 7) → CH₃COOH (слабая кислота, pH ≈ 2,9).',
  },
  {
    id: 'ph-17',
    direction: 'asc',
    items: [
      { formula: 'HF', display: 'Плавиковая кислота', ph: 2.1, medium: 'слабая кислота (сильнее NH₄⁺)' },
      { formula: 'NH₄Br', display: 'NH₄Br', ph: 5.1, medium: 'слабокислая (гидролиз по NH₄⁺)' },
      { formula: 'NaNO₃', display: 'Чилийская селитра', ph: 7.0, medium: 'нейтральная среда' },
      { formula: 'NH₃·H₂O', display: 'Нашатырный спирт', ph: 11.1, medium: 'слабое основание' },
    ],
    explanation: 'Даже слабая кислота HF кислее соли NH₄Br (pH ≈ 2,1 < 5,1) → NaNO₃ нейтрален (pH = 7) → раствор аммиака NH₃·H₂O имеет щелочную среду (pH ≈ 11,1).',
  },
  {
    id: 'ph-18',
    direction: 'desc',
    items: [
      { formula: 'LiOH', display: 'LiOH', ph: 13.0, medium: 'сильная щёлочь' },
      { formula: 'Na₂SO₃', display: 'Na₂SO₃', ph: 9.9, medium: 'щелочная (гидролиз по SO₃²⁻)' },
      { formula: 'CH₃COONH₄', display: 'CH₃COONH₄', ph: 7.0, medium: 'нейтральная (слабая к-та ≈ слабое осн.)' },
      { formula: 'Cr(NO₃)₃', display: 'Cr(NO₃)₃', ph: 3.1, medium: 'кислая (гидролиз по Cr³⁺)' },
    ],
    explanation: 'LiOH (щёлочь) → Na₂SO₃ (щелочная по аниону) → CH₃COONH₄ имеет среду близкую к нейтральной (pH ≈ 7, т.к. Kₐ(CH₃COOH) ≈ Kb(NH₃)) → Cr(NO₃)₃ (кислая по Cr³⁺).',
  },
  {
    id: 'ph-19',
    direction: 'asc',
    items: [
      { formula: 'H₃PO₄', display: 'Фосфорная кислота', ph: 1.7, medium: 'кислота средней силы' },
      { formula: 'CuCl₂', display: 'CuCl₂', ph: 4.2, medium: 'кислая (гидролиз по Cu²⁺)' },
      { formula: 'Ba(NO₃)₂', display: 'Ba(NO₃)₂', ph: 7.0, medium: 'нейтральная среда' },
      { formula: 'Na₂CO₃', display: 'Кальцинированная сода', ph: 11.6, medium: 'щелочная (гидролиз по CO₃²⁻)' },
    ],
    explanation: 'H₃PO₄ (кислота средней силы, pH ≈ 1,7) → CuCl₂ (гидролиз по Cu²⁺, pH ≈ 4,2) → Ba(NO₃)₂ (нейтральная, pH = 7) → Na₂CO₃ (щелочная, pH ≈ 11,6).',
  },
  {
    id: 'ph-20',
    direction: 'desc',
    items: [
      { formula: 'NaOH', display: 'Едкий натр', ph: 13.0, medium: 'сильная щёлочь' },
      { formula: 'K₂S', display: 'K₂S', ph: 12.6, medium: 'сильнощелочная соль' },
      { formula: 'KNO₂', display: 'KNO₂', ph: 8.2, medium: 'слабощелочная (гидролиз по NO₂⁻)' },
      { formula: 'Al₂(SO₄)₃', display: 'Al₂(SO₄)₃', ph: 3.0, medium: 'кислая (гидролиз по Al³⁺)' },
    ],
    explanation: 'Щёлочь NaOH всегда щелочнее любой соли → K₂S (сильный гидролиз по S²⁻) → KNO₂ (слабощелочная, т.к. HNO₂ сильнее H₂S) → Al₂(SO₄)₃ (кислая по Al³⁺).',
  },
  {
    id: 'ph-21',
    direction: 'asc',
    items: [
      { formula: 'H₂SO₄', display: 'Серная кислота', ph: 0.9, medium: 'сильная двухосновная кислота' },
      { formula: 'NaH₂PO₄', display: 'NaH₂PO₄', ph: 4.7, medium: 'слабокислая кислая соль' },
      { formula: 'CH₃COONa', display: 'Ацетат натрия', ph: 8.9, medium: 'слабощелочная (гидролиз по аниону)' },
      { formula: 'Ba(OH)₂', display: 'Баритовая вода', ph: 13.3, medium: 'сильная щёлочь' },
    ],
    explanation: 'H₂SO₄ (pH < 1) → NaH₂PO₄ (слабокислая, pH ≈ 4,7) → CH₃COONa (слабощелочная, pH ≈ 8,9) → Ba(OH)₂ (сильная щёлочь, pH ≈ 13,3).',
  },
  {
    id: 'ph-22',
    direction: 'desc',
    items: [
      { formula: 'Na₂CO₃', display: 'Кальцинированная сода', ph: 11.6, medium: 'щелочная (гидролиз по CO₃²⁻)' },
      { formula: 'NaHCO₃', display: 'Пищевая сода', ph: 8.3, medium: 'слабощелочная среда' },
      { formula: 'NaCl', display: 'Поваренная соль', ph: 7.0, medium: 'нейтральная среда' },
      { formula: 'HCl', display: 'Соляная кислота', ph: 1.0, medium: 'сильная кислота' },
    ],
    explanation: 'Средний карбонат Na₂CO₃ всегда щелочнее гидрокарбоната NaHCO₃ (pH ≈ 11,6 > 8,3) → NaCl нейтрален (pH = 7) → HCl сильная кислота (pH ≈ 1).',
  },
  {
    id: 'ph-23',
    direction: 'asc',
    items: [
      { formula: 'HNO₃', display: 'Азотная кислота', ph: 1.0, medium: 'сильная кислота' },
      { formula: 'FeSO₄', display: 'Железный купорос', ph: 4.5, medium: 'кислая (гидролиз по Fe²⁺)' },
      { formula: 'K₂SO₄', display: 'K₂SO₄', ph: 7.0, medium: 'нейтральная среда' },
      { formula: 'Na₃PO₄', display: 'Na₃PO₄', ph: 12.4, medium: 'сильнощелочная (гидролиз по PO₄³⁻)' },
    ],
    explanation: 'HNO₃ (сильная кислота) → FeSO₄ (гидролиз по катиону Fe²⁺, кислая) → K₂SO₄ (нейтральная, pH = 7) → Na₃PO₄ (сильный гидролиз по фосфат-иону, щелочная).',
  },
  {
    id: 'ph-24',
    direction: 'desc',
    items: [
      { formula: 'KOH', display: 'Едкое кали', ph: 13.0, medium: 'сильная щёлочь' },
      { formula: 'Na₂HPO₄', display: 'Na₂HPO₄', ph: 9.6, medium: 'слабощелочная кислая соль' },
      { formula: 'NH₄Cl', display: 'Нашатырь', ph: 5.1, medium: 'слабокислая (гидролиз по NH₄⁺)' },
      { formula: 'HBr', display: 'HBr', ph: 1.0, medium: 'сильная кислота' },
    ],
    explanation: 'KOH (щёлочь, pH ≈ 13) → Na₂HPO₄ (слабощелочная, pH ≈ 9,6) → NH₄Cl (слабокислая, pH ≈ 5,1) → HBr (сильная кислота, pH ≈ 1).',
  },
  {
    id: 'ph-25',
    direction: 'asc',
    items: [
      { formula: 'HCl', display: 'Соляная кислота', ph: 1.0, medium: 'сильная кислота' },
      { formula: 'ZnCl₂', display: 'ZnCl₂', ph: 4.6, medium: 'кислая (гидролиз по Zn²⁺)' },
      { formula: 'NaBr', display: 'NaBr', ph: 7.0, medium: 'нейтральная среда' },
      { formula: 'NaOH', display: 'Едкий натр', ph: 13.0, medium: 'сильная щёлочь' },
    ],
    explanation: 'Классическая четвёрка: сильная кислота HCl (pH ≈ 1) → соль с гидролизом по катиону ZnCl₂ (pH ≈ 4,6) → нейтральная соль NaBr (pH = 7) → сильная щёлочь NaOH (pH ≈ 13).',
  },
];
