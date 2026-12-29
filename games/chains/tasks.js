// 30 оригинальных цепочек превращений формата ЕГЭ:
// 15 по неорганической химии (Задание 9) + 15 по органической химии (Задание 16).
// В каждом задании: цепочка A —(r1)→ [ X ] —(r2)→ [ Y ] и 5 вариантов ответа (как на ЕГЭ).

window.EGE_CHAINS_TASKS = [
  // ==================== ЗАДАНИЕ 9 · НЕОРГАНИКА (15) ====================
  {
    id: 'ch-inorg-1',
    category: 'inorganic',
    start: { formula: 'Fe', display: 'Железо' },
    arrow1: '+ Cl₂, t°',
    arrow2: '+ NaOH (р-р)',
    options: [
      { formula: 'FeCl₂', display: 'FeCl₂' },
      { formula: 'FeCl₃', display: 'FeCl₃' },
      { formula: 'Fe(OH)₂', display: 'Fe(OH)₂' },
      { formula: 'Fe(OH)₃', display: 'Fe(OH)₃' },
      { formula: 'Fe₂O₃', display: 'Fe₂O₃' },
    ],
    answerX: 1, // FeCl3
    answerY: 3, // Fe(OH)3
    explanation: 'Хлор — сильный окислитель, поэтому окисляет железо сразу до степени окисления +3 (FeCl₃). При действии щёлочи на FeCl₃ выпадает бурый осадок Fe(OH)₃.',
    equations: '2Fe + 3Cl₂ —(t°)→ 2FeCl₃\nFeCl₃ + 3NaOH → Fe(OH)₃↓ + 3NaCl',
  },
  {
    id: 'ch-inorg-2',
    category: 'inorganic',
    start: { formula: 'Fe', display: 'Железо' },
    arrow1: '+ HCl (р-р)',
    arrow2: '+ KOH (р-р)',
    options: [
      { formula: 'FeCl₃', display: 'FeCl₃' },
      { formula: 'FeCl₂', display: 'FeCl₂' },
      { formula: 'Fe(OH)₂', display: 'Fe(OH)₂' },
      { formula: 'Fe(OH)₃', display: 'Fe(OH)₃' },
      { formula: 'FeO', display: 'FeO' },
    ],
    answerX: 1, // FeCl2
    answerY: 2, // Fe(OH)2
    explanation: 'Соляная кислота (кислота-неокислитель) окисляет железо только до +2 (FeCl₂). Далее со щёлочью образуется серо-зелёный осадок Fe(OH)₂.',
    equations: 'Fe + 2HCl → FeCl₂ + H₂↑\nFeCl₂ + 2KOH → Fe(OH)₂↓ + 2KCl',
  },
  {
    id: 'ch-inorg-3',
    category: 'inorganic',
    start: { formula: 'Cu', display: 'Медь' },
    arrow1: '+ HNO₃ (конц.)',
    arrow2: 't° (разложение)',
    options: [
      { formula: 'Cu(NO₃)₂', display: 'Cu(NO₃)₂' },
      { formula: 'CuO', display: 'CuO' },
      { formula: 'Cu(OH)₂', display: 'Cu(OH)₂' },
      { formula: 'Cu(NO₂)₂', display: 'Cu(NO₂)₂' },
      { formula: 'Cu₂O', display: 'Cu₂O' },
    ],
    answerX: 0, // Cu(NO3)2
    answerY: 1, // CuO
    explanation: 'Медь растворяется в конц. HNO₃ с образованием Cu(NO₃)₂ (и бурого газа NO₂). Нитраты металлов от Mg до Cu при нагревании разлагаются до оксида металла (CuO), NO₂ и O₂.',
    equations: 'Cu + 4HNO₃ → Cu(NO₃)₂ + 2NO₂↑ + 2H₂O\n2Cu(NO₃)₂ —(t°)→ 2CuO + 4NO₂↑ + O₂↑',
  },
  {
    id: 'ch-inorg-4',
    category: 'inorganic',
    start: { formula: 'Al', display: 'Алюминий' },
    arrow1: '+ O₂, t°',
    arrow2: '+ NaOH (р-р)',
    options: [
      { formula: 'Al(OH)₃', display: 'Al(OH)₃' },
      { formula: 'Al₂O₃', display: 'Глинозём', hint: 'Al₂O₃' },
      { formula: 'NaAlO₂', display: 'NaAlO₂' },
      { formula: 'Na[Al(OH)₄]', display: 'Na[Al(OH)₄]' },
      { formula: 'AlCl₃', display: 'AlCl₃' },
    ],
    answerX: 1, // Al2O3
    answerY: 3, // Na[Al(OH)4]
    explanation: 'При горении алюминия образуется амфотерный оксид Al₂O₃ (глинозём). В водном растворе щёлочи он образует гидроксокомплекс Na[Al(OH)₄] (а NaAlO₂ получается только при сплавлении!).',
    equations: '4Al + 3O₂ —(t°)→ 2Al₂O₃\nAl₂O₃ + 2NaOH + 3H₂O → 2Na[Al(OH)₄]',
  },
  {
    id: 'ch-inorg-5',
    category: 'inorganic',
    start: { formula: 'S', display: 'Сера' },
    arrow1: '+ O₂, t°',
    arrow2: '+ NaOH (изб.)',
    options: [
      { formula: 'SO₃', display: 'SO₃' },
      { formula: 'SO₂', display: 'Сернистый газ', hint: 'SO₂' },
      { formula: 'Na₂SO₄', display: 'Глауберова соль', hint: 'Na₂SO₄' },
      { formula: 'Na₂SO₃', display: 'Na₂SO₃' },
      { formula: 'Na₂S', display: 'Na₂S' },
    ],
    answerX: 1, // SO2
    answerY: 3, // Na2SO3
    explanation: 'Сера сгорает в кислороде ВСЕГДА до SO₂ (SO₃ напрямую не образуется!). Кислотный оксид SO₂ с избытком щёлочи даёт среднюю соль — сульфит натрия Na₂SO₃.',
    equations: 'S + O₂ —(t°)→ SO₂\nSO₂ + 2NaOH → Na₂SO₃ + H₂O',
  },
  {
    id: 'ch-inorg-6',
    category: 'inorganic',
    start: { formula: 'NH₃', display: 'Аммиак', hint: 'NH₃' },
    arrow1: '+ O₂ (Pt, t°)',
    arrow2: '+ O₂',
    options: [
      { formula: 'N₂', display: 'N₂' },
      { formula: 'NO', display: 'NO' },
      { formula: 'NO₂', display: 'NO₂' },
      { formula: 'N₂O', display: 'Веселящий газ', hint: 'N₂O' },
      { formula: 'HNO₃', display: 'HNO₃' },
    ],
    answerX: 1, // NO
    answerY: 2, // NO2
    explanation: 'Каталитическое окисление аммиака на платине даёт NO (без катализатора — N₂!). Затем NO легко окисляется кислородом воздуха до бурого газа NO₂.',
    equations: '4NH₃ + 5O₂ —(Pt, t°)→ 4NO + 6H₂O\n2NO + O₂ → 2NO₂',
  },
  {
    id: 'ch-inorg-7',
    category: 'inorganic',
    start: { formula: 'CaCO₃', display: 'Мел', hint: 'CaCO₃' },
    arrow1: 't° (обжиг)',
    arrow2: '+ H₂O',
    options: [
      { formula: 'CaO', display: 'Негашёная известь', hint: 'CaO' },
      { formula: 'Ca(OH)₂', display: 'Гашёная известь', hint: 'Ca(OH)₂' },
      { formula: 'Ca(HCO₃)₂', display: 'Ca(HCO₃)₂' },
      { formula: 'CaC₂', display: 'Карбид кальция', hint: 'CaC₂' },
      { formula: 'Ca', display: 'Ca' },
    ],
    answerX: 0, // CaO
    answerY: 1, // Ca(OH)2
    explanation: 'При обжиге известняка/мела CaCO₃ получается негашёная известь CaO и CO₂. При гашении CaO водой образуется гашёная известь Ca(OH)₂.',
    equations: 'CaCO₃ —(t°)→ CaO + CO₂↑\nCaO + H₂O → Ca(OH)₂',
  },
  {
    id: 'ch-inorg-8',
    category: 'inorganic',
    start: { formula: 'Si', display: 'Кремний' },
    arrow1: '+ O₂, t°',
    arrow2: '+ Na₂CO₃ (сплав.)',
    options: [
      { formula: 'SiO₂', display: 'Кварц', hint: 'SiO₂' },
      { formula: 'H₂SiO₃', display: 'H₂SiO₃' },
      { formula: 'Na₂SiO₃', display: 'Жидкое стекло', hint: 'Na₂SiO₃' },
      { formula: 'SiH₄', display: 'Силан', hint: 'SiH₄' },
      { formula: 'SiC', display: 'Карборунд', hint: 'SiC' },
    ],
    answerX: 0, // SiO2
    answerY: 2, // Na2SiO3
    explanation: 'Кремний сгорает в O₂ до SiO₂. Нелетучий оксид SiO₂ при сплавлении вытесняет летучий CO₂ из карбоната натрия, образуя силикат натрия Na₂SiO₃.',
    equations: 'Si + O₂ —(t°)→ SiO₂\nSiO₂ + Na₂CO₃ —(t°)→ Na₂SiO₃ + CO₂↑',
  },
  {
    id: 'ch-inorg-9',
    category: 'inorganic',
    start: { formula: 'P', display: 'Фосфор' },
    arrow1: '+ O₂ (изб.)',
    arrow2: '+ H₂O (гор.)',
    options: [
      { formula: 'P₂O₃', display: 'P₂O₃' },
      { formula: 'P₂O₅', display: 'P₂O₅' },
      { formula: 'H₃PO₃', display: 'H₃PO₃' },
      { formula: 'H₃PO₄', display: 'Фосфорная к-та', hint: 'H₃PO₄' },
      { formula: 'PH₃', display: 'Фосфин', hint: 'PH₃' },
    ],
    answerX: 1, // P2O5
    answerY: 3, // H3PO4
    explanation: 'В избытке кислорода фосфор сгорает до оксида фосфора(V) P₂O₅, который при растворении в горячей воде даёт ортофосфорную кислоту H₃PO₄.',
    equations: '4P + 5O₂ → 2P₂O₅\nP₂O₅ + 3H₂O —(t°)→ 2H₃PO₄',
  },
  {
    id: 'ch-inorg-10',
    category: 'inorganic',
    start: { formula: 'Na', display: 'Натрий' },
    arrow1: '+ O₂ (на воздухе)',
    arrow2: '+ CO₂',
    options: [
      { formula: 'Na₂O', display: 'Na₂O' },
      { formula: 'Na₂O₂', display: 'Пероксид натрия', hint: 'Na₂O₂' },
      { formula: 'NaOH', display: 'Едкий натр', hint: 'NaOH' },
      { formula: 'Na₂CO₃', display: 'Кальц. сода', hint: 'Na₂CO₃' },
      { formula: 'NaHCO₃', display: 'Пищевая сода', hint: 'NaHCO₃' },
    ],
    answerX: 1, // Na2O2
    answerY: 3, // Na2CO3
    explanation: 'Классическая ловушка ЕГЭ! Натрий сгорает в кислороде до ПЕРОКСИДА Na₂O₂ (не Na₂O!). Пероксид натрия поглощает CO₂ с выделением кислорода и образованием Na₂CO₃ (регенерация воздуха на подлодках).',
    equations: '2Na + O₂ → Na₂O₂\n2Na₂O₂ + 2CO₂ → 2Na₂CO₃ + O₂↑',
  },
  {
    id: 'ch-inorg-11',
    category: 'inorganic',
    start: { formula: 'N₂', display: 'Азот', hint: 'N₂' },
    arrow1: '+ H₂ (кат., t°, p)',
    arrow2: '+ HCl',
    options: [
      { formula: 'NH₃', display: 'Аммиак', hint: 'NH₃' },
      { formula: 'NH₄Cl', display: 'Нашатырь', hint: 'NH₄Cl' },
      { formula: 'NH₄OH', display: 'NH₃·H₂O' },
      { formula: 'N₂H₄', display: 'Гидразин', hint: 'N₂H₄' },
      { formula: 'NO', display: 'NO' },
    ],
    answerX: 0, // NH3
    answerY: 1, // NH4Cl
    explanation: 'Из азота и водорода синтезируется аммиак NH₃, который как основание присоединяет HCl с образованием хлорида аммония NH₄Cl (нашатыря).',
    equations: 'N₂ + 3H₂ ⇌ 2NH₃\nNH₃ + HCl → NH₄Cl',
  },
  {
    id: 'ch-inorg-12',
    category: 'inorganic',
    start: { formula: 'Zn', display: 'Цинк' },
    arrow1: '+ O₂, t°',
    arrow2: '+ KOH (сплав.)',
    options: [
      { formula: 'ZnO', display: 'ZnO' },
      { formula: 'Zn(OH)₂', display: 'Zn(OH)₂' },
      { formula: 'K₂ZnO₂', display: 'K₂ZnO₂' },
      { formula: 'K₂[Zn(OH)₄]', display: 'K₂[Zn(OH)₄]' },
      { formula: 'ZnCO₃', display: 'ZnCO₃' },
    ],
    answerX: 0, // ZnO
    answerY: 2, // K2ZnO2
    explanation: 'Цинк окисляется до амфотерного ZnO. При СПЛАВЛЕНИИ (без воды!) амфотерного оксида со щёлочью образуется средняя соль — цинкат калия K₂ZnO₂ (а в растворе был бы комплекс K₂[Zn(OH)₄]).',
    equations: '2Zn + O₂ —(t°)→ 2ZnO\nZnO + 2KOH —(сплав.)→ K₂ZnO₂ + H₂O↑',
  },
  {
    id: 'ch-inorg-13',
    category: 'inorganic',
    start: { formula: 'CuO', display: 'CuO' },
    arrow1: '+ H₂SO₄ (р-р)',
    arrow2: '+ KOH (р-р)',
    options: [
      { formula: 'CuSO₄', display: 'Медный купорос', hint: 'CuSO₄' },
      { formula: 'Cu(OH)₂', display: 'Cu(OH)₂' },
      { formula: 'CuS', display: 'CuS' },
      { formula: 'Cu', display: 'Cu' },
      { formula: 'Cu₂O', display: 'Cu₂O' },
    ],
    answerX: 0, // CuSO4
    answerY: 1, // Cu(OH)2
    explanation: 'Основный оксид CuO растворяется в серной кислоте с образованием голубого раствора CuSO₄, из которого щёлочь осаждает голубой Cu(OH)₂.',
    equations: 'CuO + H₂SO₄ → CuSO₄ + H₂O\nCuSO₄ + 2KOH → Cu(OH)₂↓ + K₂SO₄',
  },
  {
    id: 'ch-inorg-14',
    category: 'inorganic',
    start: { formula: 'Cr₂O₃', display: 'Cr₂O₃' },
    arrow1: '+ HCl',
    arrow2: '+ NaOH (недост.)',
    options: [
      { formula: 'CrCl₂', display: 'CrCl₂' },
      { formula: 'CrCl₃', display: 'CrCl₃' },
      { formula: 'Cr(OH)₃', display: 'Cr(OH)₃' },
      { formula: 'Na₃[Cr(OH)₆]', display: 'Na₃[Cr(OH)₆]' },
      { formula: 'Na₂CrO₄', display: 'Na₂CrO₄' },
    ],
    answerX: 1, // CrCl3
    answerY: 2, // Cr(OH)3
    explanation: 'Cr₂O₃ растворяется в HCl с сохранением степени окисления +3 (CrCl₃). При добавлении недостатка щёлочи выпадает серо-зелёный осадок Cr(OH)₃.',
    equations: 'Cr₂O₃ + 6HCl → 2CrCl₃ + 3H₂O\nCrCl₃ + 3NaOH → Cr(OH)₃↓ + 3NaCl',
  },
  {
    id: 'ch-inorg-15',
    category: 'inorganic',
    start: { formula: 'Fe₂O₃', display: 'Fe₂O₃' },
    arrow1: '+ CO (изб., t°)',
    arrow2: '+ H₂SO₄ (разб.)',
    options: [
      { formula: 'Fe', display: 'Железо', hint: 'Fe' },
      { formula: 'FeO', display: 'FeO' },
      { formula: 'FeSO₄', display: 'Железный купорос', hint: 'FeSO₄' },
      { formula: 'Fe₂(SO₄)₃', display: 'Fe₂(SO₄)₃' },
      { formula: 'FeS', display: 'FeS' },
    ],
    answerX: 0, // Fe
    answerY: 2, // FeSO4
    explanation: 'Угарный газ в избытке восстанавливает Fe₂O₃ до чистого железа Fe. С разбавленной H₂SO₄ железо даёт соль железа(II) — FeSO₄ и H₂.',
    equations: 'Fe₂O₃ + 3CO —(t°)→ 2Fe + 3CO₂↑\nFe + H₂SO₄ (разб.) → FeSO₄ + H₂↑',
  },
  {
    id: 'ch-inorg-16',
    category: 'inorganic',
    start: { formula: 'Cu', display: 'Медь' },
    arrow1: '+ H₂SO₄ (конц., t°)',
    arrow2: '+ NaOH (р-р)',
    options: [
      { formula: 'CuSO₄', display: 'Медный купорос', hint: 'CuSO₄' },
      { formula: 'Cu(OH)₂', display: 'Cu(OH)₂' },
      { formula: 'CuO', display: 'CuO' },
      { formula: 'Cu₂O', display: 'Cu₂O' },
      { formula: 'CuS', display: 'CuS' },
    ],
    answerX: 0, // CuSO4
    answerY: 1, // Cu(OH)2
    explanation: 'С разбавленной H₂SO₄ медь не реагирует, но с КОНЦЕНТРИРОВАННОЙ H₂SO₄ при нагревании образует голубой раствор CuSO₄ и сернистый газ SO₂↑. Далее щёлочь осаждает голубой Cu(OH)₂.',
    equations: 'Cu + 2H₂SO₄ (конц.) —(t°)→ CuSO₄ + SO₂↑ + 2H₂O\nCuSO₄ + 2NaOH → Cu(OH)₂↓ + Na₂SO₄',
  },
  {
    id: 'ch-inorg-17',
    category: 'inorganic',
    start: { formula: 'Fe', display: 'Железо' },
    arrow1: '+ H₂SO₄ (конц., t°)',
    arrow2: '+ NaOH (р-р)',
    options: [
      { formula: 'FeSO₄', display: 'Железный купорос', hint: 'FeSO₄' },
      { formula: 'Fe₂(SO₄)₃', display: 'Fe₂(SO₄)₃' },
      { formula: 'Fe(OH)₂', display: 'Fe(OH)₂' },
      { formula: 'Fe(OH)₃', display: 'Fe(OH)₃' },
      { formula: 'Fe₂O₃', display: 'Fe₂O₃' },
    ],
    answerX: 1, // Fe2(SO4)3
    answerY: 3, // Fe(OH)3
    explanation: 'Важная ловушка ЕГЭ! На холоду конц. H₂SO₄ пассивирует железо, а при НАГРЕВАНИИ окисляет его до +3 — Fe₂(SO₄)₃ с выделением SO₂↑. Щёлочь осаждает бурый Fe(OH)₃.',
    equations: '2Fe + 6H₂SO₄ (конц.) —(t°)→ Fe₂(SO₄)₃ + 3SO₂↑ + 6H₂O\nFe₂(SO₄)₃ + 6NaOH → 2Fe(OH)₃↓ + 3Na₂SO₄',
  },
  {
    id: 'ch-inorg-18',
    category: 'inorganic',
    start: { formula: 'Fe', display: 'Железо' },
    arrow1: '+ HNO₃ (конц., t°)',
    arrow2: 't° (разложение)',
    options: [
      { formula: 'Fe(NO₃)₂', display: 'Fe(NO₃)₂' },
      { formula: 'Fe(NO₃)₃', display: 'Fe(NO₃)₃' },
      { formula: 'FeO', display: 'FeO' },
      { formula: 'Fe₂O₃', display: 'Fe₂O₃' },
      { formula: 'Fe(OH)₃', display: 'Fe(OH)₃' },
    ],
    answerX: 1, // Fe(NO3)3
    answerY: 3, // Fe2O3
    explanation: 'Горячая конц. HNO₃ окисляет железо до +3 — Fe(NO₃)₃ с выделением бурого газа NO₂↑. Нитрат железа(III) при нагревании разлагается до бурого оксида Fe₂O₃, NO₂↑ и O₂↑.',
    equations: 'Fe + 6HNO₃ (конц.) —(t°)→ Fe(NO₃)₃ + 3NO₂↑ + 3H₂O\n4Fe(NO₃)₃ —(t°)→ 2Fe₂O₃ + 12NO₂↑ + 3O₂↑',
  },
  {
    id: 'ch-inorg-19',
    category: 'inorganic',
    start: { formula: 'Ag', display: 'Серебро', hint: 'Ag' },
    arrow1: '+ HNO₃ (конц.)',
    arrow2: 't° (разложение)',
    options: [
      { formula: 'AgNO₃', display: 'Ляпис', hint: 'AgNO₃' },
      { formula: 'Ag₂O', display: 'Ag₂O' },
      { formula: 'Ag', display: 'Серебро', hint: 'Ag' },
      { formula: 'AgNO₂', display: 'AgNO₂' },
      { formula: 'AgOH', display: 'AgOH' },
    ],
    answerX: 0, // AgNO3
    answerY: 2, // Ag
    explanation: 'Серебро растворяется в конц. HNO₃ до AgNO₃ и бурого газа NO₂↑. Нитраты металлов правее Cu (Ag, Hg) при нагревании разлагаются до ЧИСТОГО МЕТАЛЛА Ag, бурого NO₂↑ и O₂↑!',
    equations: 'Ag + 2HNO₃ (конц.) → AgNO₃ + NO₂↑ + H₂O\n2AgNO₃ —(t°)→ 2Ag + 2NO₂↑ + O₂↑',
  },
  {
    id: 'ch-inorg-20',
    category: 'inorganic',
    start: { formula: 'KNO₃', display: 'Калийная селитра', hint: 'KNO₃' },
    arrow1: 't° (разложение)',
    arrow2: '+ H₂SO₄ (разб.) + KI',
    options: [
      { formula: 'KNO₂', display: 'Нитрит калия', hint: 'KNO₂' },
      { formula: 'K₂O', display: 'K₂O' },
      { formula: 'NO', display: 'NO' },
      { formula: 'NO₂', display: 'NO₂' },
      { formula: 'K', display: 'K' },
    ],
    answerX: 0, // KNO2
    answerY: 2, // NO
    explanation: 'Нитраты активных металлов (левее Mg, кроме Li!) при нагревании разлагаются до НИТРИТА (KNO₂) и кислорода O₂↑! Нитрит в кислой среде окисляет иодид, восстанавливаясь до бесцветного газа NO↑.',
    equations: '2KNO₃ —(t°)→ 2KNO₂ + O₂↑\n2KNO₂ + 2KI + 2H₂SO₄ → I₂↓ + 2NO↑ + 2K₂SO₄ + 2H₂O',
  },
  {
    id: 'ch-inorg-21',
    category: 'inorganic',
    start: { formula: 'Cu', display: 'Медь' },
    arrow1: '+ HNO₃ (разб.)',
    arrow2: '+ KOH (р-р)',
    options: [
      { formula: 'Cu(NO₃)₂', display: 'Cu(NO₃)₂' },
      { formula: 'Cu(NO₂)₂', display: 'Cu(NO₂)₂' },
      { formula: 'Cu(OH)₂', display: 'Cu(OH)₂' },
      { formula: 'CuO', display: 'CuO' },
      { formula: 'Cu₂O', display: 'Cu₂O' },
    ],
    answerX: 0, // Cu(NO3)2
    answerY: 2, // Cu(OH)2
    explanation: 'С разбавленной HNO₃ медь также даёт голубой раствор Cu(NO₃)₂, но вместо бурого NO₂ выделяется бесцветный газ NO↑ (буреющий на воздухе). Щёлочь осаждает голубой Cu(OH)₂.',
    equations: '3Cu + 8HNO₃ (разб.) → 3Cu(NO₃)₂ + 2NO↑ + 4H₂O\nCu(NO₃)₂ + 2KOH → Cu(OH)₂↓ + 2KNO₃',
  },
  {
    id: 'ch-inorg-22',
    category: 'inorganic',
    start: { formula: 'Fe(NO₃)₂', display: 'Fe(NO₃)₂' },
    arrow1: 't° (разложение)',
    arrow2: '+ HCl (р-р)',
    options: [
      { formula: 'FeO', display: 'FeO' },
      { formula: 'Fe₂O₃', display: 'Fe₂O₃' },
      { formula: 'FeCl₂', display: 'FeCl₂' },
      { formula: 'FeCl₃', display: 'FeCl₃' },
      { formula: 'Fe', display: 'Fe' },
    ],
    answerX: 1, // Fe2O3
    answerY: 3, // FeCl3
    explanation: 'Классическая ловушка ЕГЭ! При разложении нитрата железа(II) выделяющийся кислород окисляет железо до +3 — образуется бурый Fe₂O₃ (НЕ FeO!) и бурый газ NO₂↑. С HCl он даёт FeCl₃.',
    equations: '4Fe(NO₃)₂ —(t°)→ 2Fe₂O₃ + 8NO₂↑ + O₂↑\nFe₂O₃ + 6HCl → 2FeCl₃ + 3H₂O',
  },
  {
    id: 'ch-inorg-23',
    category: 'inorganic',
    start: { formula: 'Al(NO₃)₃', display: 'Al(NO₃)₃' },
    arrow1: 't° (разложение)',
    arrow2: '+ NaOH (р-р)',
    options: [
      { formula: 'Al₂O₃', display: 'Глинозём', hint: 'Al₂O₃' },
      { formula: 'Al(OH)₃', display: 'Al(OH)₃' },
      { formula: 'Na[Al(OH)₄]', display: 'Na[Al(OH)₄]' },
      { formula: 'NaAlO₂', display: 'NaAlO₂' },
      { formula: 'Al', display: 'Al' },
    ],
    answerX: 0, // Al2O3
    answerY: 2, // Na[Al(OH)4]
    explanation: 'Нитрат алюминия разлагается до белого оксида Al₂O₃, бурого газа NO₂↑ и O₂↑. В водном растворе щёлочи амфотерный Al₂O₃ растворяется с образованием комплекса Na[Al(OH)₄].',
    equations: '4Al(NO₃)₃ —(t°)→ 2Al₂O₃ + 12NO₂↑ + 3O₂↑\nAl₂O₃ + 2NaOH + 3H₂O → 2Na[Al(OH)₄]',
  },

  // ==================== ЗАДАНИЕ 16 · ОРГАНИКА (15) ====================
  {
    id: 'ch-org-1',
    category: 'organic',
    start: { formula: 'C₂H₄', display: 'Этилен', hint: 'CH₂=CH₂' },
    arrow1: '+ H₂O (H⁺)',
    arrow2: '+ CuO, t°',
    options: [
      { formula: 'C₂H₅OH', display: 'Этанол', hint: 'C₂H₅OH' },
      { formula: 'CH₃CHO', display: 'Этаналь', hint: 'CH₃CHO' },
      { formula: 'CH₃COOH', display: 'Уксусная к-та', hint: 'CH₃COOH' },
      { formula: 'C₂H₆', display: 'Этан', hint: 'C₂H₆' },
      { formula: 'C₂H₅OC₂H₅', display: 'Диэтиловый эфир' },
    ],
    answerX: 0, // Этанол
    answerY: 1, // Этаналь
    explanation: 'Гидратация этилена даёт этанол, а мягкое окисление первичного спирта оксидом меди(II) при нагревании даёт альдегид — этаналь.',
    equations: 'CH₂=CH₂ + H₂O —(H⁺)→ CH₃CH₂OH\nCH₃CH₂OH + CuO —(t°)→ CH₃CHO + Cu + H₂O',
  },
  {
    id: 'ch-org-2',
    category: 'organic',
    start: { formula: 'CH₄', display: 'Метан', hint: 'CH₄' },
    arrow1: '1500°C (пиролиз)',
    arrow2: 'C (акт.), 600°C',
    options: [
      { formula: 'C₂H₄', display: 'Этилен', hint: 'C₂H₄' },
      { formula: 'C₂H₂', display: 'Ацетилен', hint: 'HC≡CH' },
      { formula: 'C₆H₆', display: 'Бензол', hint: 'C₆H₆' },
      { formula: 'C₆H₅CH₃', display: 'Толуол', hint: 'C₆H₅CH₃' },
      { formula: 'C₂H₆', display: 'Этан', hint: 'C₂H₆' },
    ],
    answerX: 1, // Ацетилен
    answerY: 2, // Бензол
    explanation: 'При быстром нагреве метана до 1500°C образуется ацетилен. Тримеризация ацетилена над активированным углём (реакция Зелинского) даёт бензол!',
    equations: '2CH₄ —(1500°C)→ C₂H₂ + 3H₂\n3C₂H₂ —(C акт., t°)→ C₆H₆',
  },
  {
    id: 'ch-org-3',
    category: 'organic',
    start: { formula: 'C₆H₆', display: 'Бензол', hint: 'C₆H₆' },
    arrow1: '+ CH₃Cl (AlCl₃)',
    arrow2: '+ KMnO₄, H⁺, t°',
    options: [
      { formula: 'C₆H₅CH₃', display: 'Толуол', hint: 'C₆H₅CH₃' },
      { formula: 'C₆H₅Cl', display: 'Хлорбензол', hint: 'C₆H₅Cl' },
      { formula: 'C₆H₅COOH', display: 'Бензойная к-та', hint: 'C₆H₅COOH' },
      { formula: 'C₆H₅OH', display: 'Фенол', hint: 'C₆H₅OH' },
      { formula: 'C₆H₅CHO', display: 'Бензальдегид' },
    ],
    answerX: 0, // Толуол
    answerY: 2, // Бензойная кислота
    explanation: 'Алкилирование бензола по Фриделю–Крафтсу даёт толуол. При жёстком окислении гомологов бензола подкисленным KMnO₄ боковая цепь окисляется до карбоксильной группы (бензойная кислота).',
    equations: 'C₆H₆ + CH₃Cl —(AlCl₃)→ C₆H₅CH₃ + HCl\n5C₆H₅CH₃ + 6KMnO₄ + 9H₂SO₄ → 5C₆H₅COOH + 6MnSO₄ + 3K₂SO₄ + 14H₂O',
  },
  {
    id: 'ch-org-4',
    category: 'organic',
    start: { formula: 'C₂H₂', display: 'Ацетилен', hint: 'HC≡CH' },
    arrow1: '+ H₂O (Hg²⁺, H⁺)',
    arrow2: '+ H₂ (Ni, t°)',
    options: [
      { formula: 'CH₃CHO', display: 'Этаналь', hint: 'CH₃CHO' },
      { formula: 'C₂H₅OH', display: 'Этанол', hint: 'C₂H₅OH' },
      { formula: 'CH₃COOH', display: 'Уксусная к-та', hint: 'CH₃COOH' },
      { formula: 'C₂H₄', display: 'Этилен', hint: 'C₂H₄' },
      { formula: 'CH₃COCH₃', display: 'Ацетон', hint: 'CH₃COCH₃' },
    ],
    answerX: 0, // Этаналь
    answerY: 1, // Этанол
    explanation: 'Реакция Кучерова (гидратация ацетилена в присутствии солей ртути) даёт этаналь! При гидрировании альдегид восстанавливается обратно в первичный спирт — этанол.',
    equations: 'C₂H₂ + H₂O —(Hg²⁺)→ CH₃CHO\nCH₃CHO + H₂ —(Ni, t°)→ CH₃CH₂OH',
  },
  {
    id: 'ch-org-5',
    category: 'organic',
    start: { formula: 'C₆H₆', display: 'Бензол', hint: 'C₆H₆' },
    arrow1: '+ HNO₃ (H₂SO₄)',
    arrow2: '+ Fe, HCl',
    options: [
      { formula: 'C₆H₅NO₂', display: 'Нитробензол', hint: 'C₆H₅NO₂' },
      { formula: 'C₆H₅NH₂', display: 'Анилин', hint: 'C₆H₅NH₂' },
      { formula: 'C₆H₅OH', display: 'Фенол', hint: 'C₆H₅OH' },
      { formula: 'C₆H₅CH₃', display: 'Толуол', hint: 'C₆H₅CH₃' },
      { formula: 'C₆H₅NH₃Cl', display: 'Хлорид фениламмония' },
    ],
    answerX: 0, // Нитробензол
    answerY: 4, // Хлорид фениламмония (ВНИМАНИЕ: в HCl образуется соль!)
    explanation: 'Внимание на ловушку ЕГЭ! Нитрование бензола даёт нитробензол. При восстановлении железом в КИСЛОЙ среде (Fe + HCl) образуется не свободный анилин, а его соль — хлорид фениламмония [C₆H₅NH₃]Cl!',
    equations: 'C₆H₆ + HNO₃ —(H₂SO₄)→ C₆H₅NO₂ + H₂O\nC₆H₅NO₂ + 3Fe + 7HCl → [C₆H₅NH₃]Cl + 3FeCl₂ + 2H₂O',
  },
  {
    id: 'ch-org-6',
    category: 'organic',
    start: { formula: 'C₂H₅OH', display: 'Этанол', hint: 'C₂H₅OH' },
    arrow1: 'H₂SO₄, 180°C',
    arrow2: '+ Br₂ (водн.)',
    options: [
      { formula: 'C₂H₄', display: 'Этилен', hint: 'CH₂=CH₂' },
      { formula: 'C₂H₅OC₂H₅', display: 'Диэтиловый эфир' },
      { formula: 'C₂H₄Br₂', display: '1,2-дибромэтан', hint: 'CH₂Br–CH₂Br' },
      { formula: 'C₂H₅Br', display: 'Бромэтан', hint: 'C₂H₅Br' },
      { formula: 'C₂H₂', display: 'Ацетилен', hint: 'C₂H₂' },
    ],
    answerX: 0, // Этилен
    answerY: 2, // 1,2-дибромэтан
    explanation: 'Внутримолекулярная дегидратация этанола при 180°C даёт этилен (а при 140°C — диэтиловый эфир). Этилен присоединяет бром, давая 1,2-дибромэтан.',
    equations: 'C₂H₅OH —(H₂SO₄, 180°C)→ CH₂=CH₂ + H₂O\nCH₂=CH₂ + Br₂ → CH₂Br–CH₂Br',
  },
  {
    id: 'ch-org-7',
    category: 'organic',
    start: { formula: 'C₃H₆', display: 'Пропен', hint: 'CH₂=CH–CH₃' },
    arrow1: '+ HBr',
    arrow2: '+ NaOH (водн.)',
    options: [
      { formula: '1-бромпропан', display: '1-бромпропан' },
      { formula: '2-бромпропан', display: '2-бромпропан' },
      { formula: 'Пропанол-1', display: 'Пропанол-1' },
      { formula: 'Пропанол-2', display: 'Пропанол-2' },
      { formula: 'Ацетон', display: 'Ацетон' },
    ],
    answerX: 1, // 2-бромпропан
    answerY: 3, // Пропанол-2
    explanation: 'По правилу Марковникова HBr присоединяется к пропену с образованием 2-бромпропана. Водный раствор щёлочи замещает бром на –OH, давая вторичный спирт пропанол-2.',
    equations: 'CH₂=CH–CH₃ + HBr → CH₃–CHBr–CH₃\nCH₃–CHBr–CH₃ + NaOH (водн.) → CH₃–CH(OH)–CH₃ + NaBr',
  },
  {
    id: 'ch-org-8',
    category: 'organic',
    start: { formula: 'Бутен-1', display: 'Бутен-1', hint: 'CH₂=CH–C₂H₅' },
    arrow1: '+ HBr',
    arrow2: '+ KOH (спирт., t°)',
    options: [
      { formula: '1-бромбутан', display: '1-бромбутан' },
      { formula: '2-бромбутан', display: '2-бромбутан' },
      { formula: 'Бутен-2', display: 'Бутен-2' },
      { formula: 'Бутанол-2', display: 'Бутанол-2' },
      { formula: 'Бутин-1', display: 'Бутин-1' },
    ],
    answerX: 1, // 2-бромбутан
    answerY: 2, // Бутен-2
    explanation: 'Сначала по правилу Марковникова образуется 2-бромбутан. Затем спиртовой раствор KOH отщепляет HBr по правилу Зайцева (от наименее гидрированного атома C) — получается бутен-2!',
    equations: 'CH₂=CH–CH₂–CH₃ + HBr → CH₃–CHBr–CH₂–CH₃\nCH₃–CHBr–CH₂–CH₃ + KOH (спирт.) → CH₃–CH=CH–CH₃ + KBr + H₂O',
  },
  {
    id: 'ch-org-9',
    category: 'organic',
    start: { formula: 'CaC₂', display: 'Карбид кальция', hint: 'CaC₂' },
    arrow1: '+ H₂O',
    arrow2: '+ HCl (1 моль)',
    options: [
      { formula: 'C₂H₂', display: 'Ацетилен', hint: 'HC≡CH' },
      { formula: 'C₂H₄', display: 'Этилен', hint: 'C₂H₄' },
      { formula: 'CH₂=CHCl', display: 'Хлорэтен', hint: 'CH₂=CHCl' },
      { formula: 'C₂H₅Cl', display: 'Хлорэтан', hint: 'C₂H₅Cl' },
      { formula: 'CH₃CHO', display: 'Этаналь', hint: 'CH₃CHO' },
    ],
    answerX: 0, // Ацетилен
    answerY: 2, // Хлорэтен (винилхлорид)
    explanation: 'Гидролиз карбида кальция — главный лабораторный способ получения ацетилена. Присоединение 1 моль HCl к ацетилену даёт хлорэтен (винилхлорид — мономер ПВХ).',
    equations: 'CaC₂ + 2H₂O → C₂H₂↑ + Ca(OH)₂\nHC≡CH + HCl → CH₂=CHCl',
  },
  {
    id: 'ch-org-10',
    category: 'organic',
    start: { formula: 'C₂H₄Br₂', display: '1,2-дибромэтан', hint: 'CH₂Br–CH₂Br' },
    arrow1: '+ 2KOH (спирт.)',
    arrow2: '+ H₂ (1 моль, Pd)',
    options: [
      { formula: 'C₂H₂', display: 'Ацетилен', hint: 'HC≡CH' },
      { formula: 'C₂H₄', display: 'Этилен', hint: 'CH₂=CH₂' },
      { formula: 'C₂H₆', display: 'Этан', hint: 'C₂H₆' },
      { formula: 'Этиленгликоль', display: 'Этиленгликоль' },
      { formula: 'Этанол', display: 'Этанол' },
    ],
    answerX: 0, // Ацетилен
    answerY: 1, // Этилен
    explanation: 'Избыток спиртовой щёлочи отщепляет 2 молекулы HBr от 1,2-дибромэтана с образованием ацетилена. Присоединение 1 моль H₂ переводит тройную связь в двойную (этилен).',
    equations: 'CH₂Br–CH₂Br + 2KOH (спирт.) → HC≡CH + 2KBr + 2H₂O\nHC≡CH + H₂ → CH₂=CH₂',
  },
  {
    id: 'ch-org-11',
    category: 'organic',
    start: { formula: 'CH₃COOH', display: 'Уксусная к-та', hint: 'CH₃COOH' },
    arrow1: '+ CH₃OH (H⁺, t°)',
    arrow2: '+ NaOH (водн., t°)',
    options: [
      { formula: 'Метилацетат', display: 'Метилацетат', hint: 'CH₃COOCH₃' },
      { formula: 'Этилацетат', display: 'Этилацетат' },
      { formula: 'CH₃COONa', display: 'Ацетат натрия', hint: 'CH₃COONa' },
      { formula: 'HCOONa', display: 'Формиат натрия' },
      { formula: 'CH₃ONa', display: 'Метилат натрия' },
    ],
    answerX: 0, // Метилацетат
    answerY: 2, // Ацетат натрия
    explanation: 'Реакция этерификации уксусной кислоты с метанолом даёт сложный эфир метилацетат. Его щелочной гидролиз (омыление) даёт ацетат натрия и метанол.',
    equations: 'CH₃COOH + CH₃OH ⇌ CH₃COOCH₃ + H₂O\nCH₃COOCH₃ + NaOH → CH₃COONa + CH₃OH',
  },
  {
    id: 'ch-org-12',
    category: 'organic',
    start: { formula: 'C₂H₅Br', display: 'Бромэтан', hint: 'C₂H₅Br' },
    arrow1: '+ Na (реакция Вюрца)',
    arrow2: '+ Cl₂ (hν)',
    options: [
      { formula: 'C₄H₁₀', display: 'Бутан', hint: 'C₄H₁₀' },
      { formula: 'C₂H₄', display: 'Этилен', hint: 'C₂H₄' },
      { formula: '2-хлорбутан', display: '2-хлорбутан' },
      { formula: '1-хлорбутан', display: '1-хлорбутан' },
      { formula: 'C₂H₅OH', display: 'Этанол' },
    ],
    answerX: 0, // Бутан
    answerY: 2, // 2-хлорбутан
    explanation: 'По реакции Вюрца из бромэтана и натрия удваивается углеродная цепь — получается бутан. Радикальное хлорирование алканов на свету идёт преимущественно у вторичного атома углерода (2-хлорбутан).',
    equations: '2C₂H₅Br + 2Na → C₄H₁₀ + 2NaBr\nCH₃–CH₂–CH₂–CH₃ + Cl₂ —(hν)→ CH₃–CHCl–CH₂–CH₃ + HCl',
  },
  {
    id: 'ch-org-13',
    category: 'organic',
    start: { formula: 'Пропанол-2', display: 'Пропанол-2', hint: 'CH₃CH(OH)CH₃' },
    arrow1: '+ CuO, t°',
    arrow2: '+ H₂ (Ni, t°)',
    options: [
      { formula: 'Пропаналь', display: 'Пропаналь' },
      { formula: 'Ацетон', display: 'Ацетон', hint: 'CH₃COCH₃' },
      { formula: 'Пропен', display: 'Пропен' },
      { formula: 'Пропанол-2', display: 'Пропанол-2', hint: 'CH₃CH(OH)CH₃' },
      { formula: 'Пропионовая к-та', display: 'Пропионовая к-та' },
    ],
    answerX: 1, // Ацетон
    answerY: 3, // Пропанол-2
    explanation: 'Вторичные спирты (пропанол-2) окисляются CuO до КЕТОНОВ (ацетон, а не альдегид!). Гидрирование кетона восстанавливает его обратно в вторичный спирт пропанол-2.',
    equations: 'CH₃–CH(OH)–CH₃ + CuO —(t°)→ CH₃–CO–CH₃ + Cu + H₂O\nCH₃–CO–CH₃ + H₂ —(Ni)→ CH₃–CH(OH)–CH₃',
  },
  {
    id: 'ch-org-14',
    category: 'organic',
    start: { formula: 'C₆H₅Cl', display: 'Хлорбензол', hint: 'C₆H₅Cl' },
    arrow1: '+ 2NaOH (t°, p)',
    arrow2: '+ CO₂ + H₂O',
    options: [
      { formula: 'C₆H₅OH', display: 'Карболовая к-та', hint: 'C₆H₅OH' },
      { formula: 'C₆H₅ONa', display: 'Фенолят натрия', hint: 'C₆H₅ONa' },
      { formula: 'C₆H₆', display: 'Бензол', hint: 'C₆H₆' },
      { formula: 'C₆H₅COOH', display: 'Бензойная к-та' },
      { formula: 'C₆H₅CH₃', display: 'Толуол' },
    ],
    answerX: 1, // Фенолят натрия
    answerY: 0, // Фенол
    explanation: 'В избытке щёлочи (2NaOH) из хлорбензола образуется фенолят натрия C₆H₅ONa. Угольная кислота (CO₂ + H₂O) сильнее фенола, поэтому вытесняет свободный фенол из фенолята!',
    equations: 'C₆H₅Cl + 2NaOH —(t°, p)→ C₆H₅ONa + NaCl + H₂O\nC₆H₅ONa + CO₂ + H₂O → C₆H₅OH + NaHCO₃',
  },
  {
    id: 'ch-org-15',
    category: 'organic',
    start: { formula: 'CH₃COONa', display: 'Ацетат натрия', hint: 'CH₃COONa' },
    arrow1: '+ NaOH (сплав.)',
    arrow2: '+ Cl₂ (hν, 1 моль)',
    options: [
      { formula: 'CH₄', display: 'Метан', hint: 'CH₄' },
      { formula: 'C₂H₆', display: 'Этан', hint: 'C₂H₆' },
      { formula: 'CH₃Cl', display: 'Хлорметан', hint: 'CH₃Cl' },
      { formula: 'CH₃COOH', display: 'Уксусная к-та' },
      { formula: 'CH₃OH', display: 'Метанол' },
    ],
    answerX: 0, // Метан
    answerY: 2, // Хлорметан
    explanation: 'Декарбоксилирование (реакция Дюма): при сплавлении ацетата натрия с твёрдым NaOH отщепляется Na₂CO₃ и выделяется метан CH₄. На свету метан хлорируется до хлорметана CH₃Cl.',
    equations: 'CH₃COONa + NaOH —(t°)→ CH₄↑ + Na₂CO₃\nCH₄ + Cl₂ —(hν)→ CH₃Cl + HCl',
  },
];
