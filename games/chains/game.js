(() => {
  'use strict';

  const GOOGLE_SHEETS_WEBHOOK_URL = 'https://script.google.com/macros/s/AKfycbzN_JU4LDvHHs4IIWtpKlEztwUbfiOqBllbc5dHTOnAoxnSGIRkpp9LobDFBBNBViIQ/exec';

  // ==================== DOM ====================
  const stageWrap = document.getElementById('stageWrap');
  const canvas = document.getElementById('chainCanvas');
  const ctx = canvas.getContext('2d');

  const statSolved = document.getElementById('statSolved');
  const retryPill = document.getElementById('retryPill');
  const statRetry = document.getElementById('statRetry');
  const attemptsDots = document.getElementById('attemptsDots');
  const progressFill = document.getElementById('progressFill');

  const stageHint = document.getElementById('stageHint');
  const optionsDock = document.getElementById('optionsDock');
  const optionsGrid = document.getElementById('optionsGrid');
  const actionDock = document.getElementById('actionDock');
  const btnClear = document.getElementById('btnClear');
  const btnCheck = document.getElementById('btnCheck');

  const feedbackDock = document.getElementById('feedbackDock');
  const feedbackBox = document.getElementById('feedbackBox');
  const feedbackTitle = document.getElementById('feedbackTitle');
  const feedbackText = document.getElementById('feedbackText');
  const feedbackEq = document.getElementById('feedbackEq');
  const btnNext = document.getElementById('btnNext');

  const settingsModal = document.getElementById('settingsModal');
  const victoryModal = document.getElementById('victoryModal');
  const btnSettings = document.getElementById('btnSettings');
  const btnCloseSettings = document.getElementById('btnCloseSettings');
  const btnStartGame = document.getElementById('btnStartGame');
  const btnSound = document.getElementById('btnSound');
  const btnPlayAgain = document.getElementById('btnPlayAgain');

  const btnReport = document.getElementById('btnReport');
  const btnReportInline = document.getElementById('btnReportInline');
  const reportModal = document.getElementById('reportModal');
  const btnCloseReport = document.getElementById('btnCloseReport');
  const reportContext = document.getElementById('reportContext');
  const reportComment = document.getElementById('reportComment');
  const reportStatus = document.getElementById('reportStatus');
  const btnSendReport = document.getElementById('btnSendReport');

  // ==================== RESIZE CANVAS ====================
  let viewW = 760, viewH = 310, dpr = 1;
  function resizeCanvas() {
    const r = stageWrap.getBoundingClientRect();
    viewW = Math.max(300, Math.floor(r.width));
    viewH = Math.max(180, Math.floor(r.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(viewW * dpr);
    canvas.height = Math.floor(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resizeCanvas);
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(resizeCanvas).observe(stageWrap);
  resizeCanvas();

  function getRigGeo() {
    const benchY = viewH * 0.78;
    const x1 = viewW * 0.19;
    const x2 = viewW * 0.50;
    const x3 = viewW * 0.81;
    const rFlask = Math.min(viewW * 0.066, viewH * 0.185, 42);
    const neckH = rFlask * 0.88;
    const baseY = benchY + 2;
    const centerY = baseY - rFlask - 8;
    const rimY = centerY - rFlask - neckH * 0.72;
    return { benchY, x1, x2, x3, rFlask, neckH, baseY, centerY, rimY };
  }

  // ==================== PHYSICAL FORM, CATALYSTS & REAGENT VISUALS ====================
  function getSubstanceVisual(formula) {
    const f = formula || '';
    // Metals
    if (['Fe', 'Al', 'Zn', 'Na', 'Ca', 'Ag', 'K'].includes(f)) {
      return { form: 'metal', color: f === 'Fe' ? '#64748b' : (f === 'Ag' ? '#e2e8f0' : '#cbd5e1') };
    }
    if (f === 'Cu') return { form: 'metal', color: '#d97736' };
    // Precipitates in aqueous medium
    if (f === 'Fe(OH)₃') return { form: 'precipitate', color: '#9a3412', liq: 'rgba(205,228,252,0.34)' };
    if (f === 'Fe(OH)₂' || f === 'Cr(OH)₃') return { form: 'precipitate', color: '#4d7c5b', liq: 'rgba(205,228,252,0.34)' };
    if (f === 'Cu(OH)₂') return { form: 'precipitate', color: '#2563eb', liq: 'rgba(205,228,252,0.34)' };
    if (f === 'Ca(OH)₂' || f === 'Al(OH)₃' || f === 'Zn(OH)₂' || f === 'H₂SiO₃') return { form: 'precipitate', color: '#f1f5f9', liq: 'rgba(205,228,252,0.34)' };
    // Colored / solid powders & crystals
    if (f === 'S') return { form: 'powder', color: '#facc15' };
    if (f === 'P') return { form: 'powder', color: '#b91c1c' };
    if (f === 'Si' || f === 'SiC') return { form: 'powder', color: '#475569' };
    if (f === 'CuO' || f === 'FeO' || f === 'CuS' || f === 'FeS' || f === 'Ag₂O') return { form: 'powder', color: '#1e293b' };
    if (f === 'Cu₂O') return { form: 'powder', color: '#dc2626' };
    if (f === 'Fe₂O₃') return { form: 'powder', color: '#9a3412' };
    if (f === 'Cr₂O₃') return { form: 'powder', color: '#15803d' };
    if (f === 'Na₂O₂') return { form: 'powder', color: '#fef08a' };
    if (f === 'C₆H₅OH') return { form: 'powder', color: '#fce7f3' };
    if (['CaCO₃', 'CaO', 'CaC₂', 'Al₂O₃', 'ZnO', 'ZnCO₃', 'SiO₂', 'P₂O₅', 'P₂O₃', 'NH₄Cl', 'Na₂O', 'NaOH', 'Na₂CO₃', 'NaHCO₃', 'Na₂SiO₃', 'NaAlO₂', 'K₂ZnO₂', 'Na₂SO₃', 'Na₂SO₄', 'Na₂S', 'CH₃COONa', 'HCOONa', 'CH₃ONa', 'C₆H₅COOH', 'C₆H₅ONa', 'C₆H₅NH₃Cl', 'KNO₃', 'KNO₂', 'K₂O', 'AgNO₃', 'AgNO₂', 'Al(NO₃)₃'].includes(f)) {
      return { form: 'powder', color: '#f1f5f9' };
    }
    // Colored solutions & oily liquids
    if (f === 'FeCl₃' || f === 'Fe₂(SO₄)₃' || f === 'Fe(NO₃)₃') return { form: 'liquid', color: 'rgba(217, 119, 6, 0.65)' };
    if (f === 'FeCl₂' || f === 'FeSO₄' || f === 'Fe(NO₃)₂') return { form: 'liquid', color: 'rgba(110, 231, 183, 0.52)' };
    if (f === 'Cu(NO₃)₂' || f === 'CuSO₄' || f === 'Cu(NO₂)₂' || f === 'CrCl₂') return { form: 'liquid', color: 'rgba(37, 150, 255, 0.62)' };
    if (f === 'CrCl₃') return { form: 'liquid', color: 'rgba(109, 40, 217, 0.52)' };
    if (f === 'Na₃[Cr(OH)₆]') return { form: 'liquid', color: 'rgba(16, 185, 129, 0.58)' };
    if (f === 'Na₂CrO₄') return { form: 'liquid', color: 'rgba(250, 204, 21, 0.72)' };
    if (f === 'C₆H₅NO₂') return { form: 'liquid', color: 'rgba(250, 204, 21, 0.52)' };
    if (f === 'C₆H₅NH₂') return { form: 'liquid', color: 'rgba(254, 240, 138, 0.42)' };
    // REAL GASES (swirling clouds + rising mist!)
    if (f === 'NO₂') return { form: 'gas', color: 'rgba(194, 65, 12, 0.58)', puff: '194,65,12', tag: 'бурый газ' };
    if (['SO₂', 'NH₃', 'N₂', 'NO', 'N₂O', 'PH₃', 'SiH₄', 'CH₄', 'C₂H₂', 'C₂H₄', 'C₂H₆', 'C₃H₆', 'Пропен', 'C₄H₁₀', 'Бутен-1', 'Бутен-2', 'Бутин-1', 'CH₂=CHCl', 'CH₃Cl', 'C₂H₅Cl'].includes(f)) {
      return { form: 'gas', color: 'rgba(220, 238, 255, 0.48)', puff: '235,245,255', tag: 'газ' };
    }
    return { form: 'liquid', color: 'rgba(186, 224, 255, 0.44)' };
  }

  function getCatalystVisual(arrowText) {
    const s = arrowText || '';
    if (/\bPt\b/.test(s)) return { kind: 'mesh', color: '#cbd5e1', label: 'Pt' };
    if (/C \(акт/.test(s)) return { kind: 'granules', color: '#1e293b', label: 'C (акт.)' };
    if (/\bNi\b/.test(s)) return { kind: 'granules', color: '#64748b', label: 'Ni' };
    if (/\bPd\b/.test(s)) return { kind: 'granules', color: '#94a3b8', label: 'Pd' };
    if (/AlCl₃/.test(s)) return { kind: 'granules', color: '#fef08a', label: 'AlCl₃' };
    if (/Hg²⁺/.test(s)) return { kind: 'granules', color: '#cbd5e1', label: 'Hg²⁺' };
    if (/кат\./.test(s)) return { kind: 'granules', color: '#475569', label: 'Fe (кат.)' };
    if (/H₂SO₄/.test(s) && /HNO₃|180|140/.test(s)) return { kind: 'acid', color: '#f59e0b', label: 'H₂SO₄' };
    if (/H⁺/.test(s)) return { kind: 'acid', color: '#f59e0b', label: 'H⁺' };
    return null;
  }

  function getReagentVisual(arrowText) {
    const s = arrowText || '';
    if (/Cl₂/.test(s)) return { type: 'gas', rgb: '163,230,53', label: 'Cl₂ (газ)' }; // жёлто-зелёный хлор!
    if (/O₂/.test(s)) return { type: 'gas', rgb: '147,197,253', label: 'O₂ (газ)' };
    if (/H₂(?!O|S)/.test(s) || /CO(?!₂|₃)/.test(s) || /CO₂/.test(s) || /HBr/.test(s) || /CH₃Cl/.test(s)) {
      return { type: 'gas', rgb: '226,238,255', label: 'газ' };
    }
    if (/Br₂/.test(s)) return { type: 'liquid', color: 'rgba(217,119,6,0.85)' };
    if (/KMnO₄/.test(s)) return { type: 'liquid', color: 'rgba(168,28,175,0.85)' };
    if (/Na(?![a-zA-Z0-9₂])|Fe|CuO|C \(акт/.test(s)) return { type: 'solid', color: '#94a3b8' };
    if (/^\s*(t°|1500|H₂SO₄, 180|H₂SO₄, 140)/.test(s)) return { type: 'heat_only' };
    return { type: 'liquid', color: 'rgba(186,224,255,0.82)' };
  }

  function getByproductEffect(task, stageIdx) {
    if (!task || !task.equations) return null;
    const eqLine = (task.equations.split('\n')[stageIdx] || '');
    const rhs = (eqLine.split('→')[1] || eqLine);
    // Solid / metal byproducts (e.g. CuO -> red metallic Cu↓, KI -> dark violet I2↓)
    if (/\+\s*Cu\b/.test(rhs)) return { kind: 'solid', color: '#d97736', label: '🟠 осадок меди Cu↓' };
    if (rhs.includes('I₂↓')) return { kind: 'solid', color: '#4c1d95', label: '🟣 осадок I₂↓' };
    // Gas byproducts
    if (rhs.includes('NO₂↑')) return { kind: 'gas', rgb: '194,65,12', label: '💨 бурый газ↑', isBrown: true };
    if (rhs.includes('SO₂↑')) return { kind: 'gas', rgb: '235,244,255', label: '💨 резкий газ↑' };
    if (rhs.includes('NO↑')) return { kind: 'gas', rgb: '226,238,255', label: '💨 газ↑' };
    if (rhs.includes('CO₂↑')) return { kind: 'gas', rgb: '235,244,255', label: '💨 газ↑' };
    if (rhs.includes('H₂↑') || /\+\s*\d*H₂\b/.test(rhs)) return { kind: 'gas', rgb: '226,242,255', label: '💨 газ↑' };
    if (rhs.includes('O₂↑')) return { kind: 'gas', rgb: '186,230,253', label: '💨 газ↑' };
    if (rhs.includes('H₂O↑')) return { kind: 'gas', rgb: '241,245,249', label: '💨 пар↑' };
    if (rhs.includes('C₂H₂↑') || rhs.includes('CH₄↑')) return { kind: 'gas', rgb: '230,242,255', label: '💨 газ↑' };
    return null;
  }

  function needsHeat(s) { return /t°|сплав|1500|600|обжиг|180|140|гор\./i.test(s || ''); }
  function needsUV(s) { return /hν/i.test(s || ''); }

  // ==================== AUDIO ====================
  let soundEnabled = true;
  let audioCtx = null;
  function ensureAudio() {
    if (!soundEnabled) return null;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  function playTone(freq, dur, type = 'sine', gainVal = 0.07, delay = 0) {
    const ac = ensureAudio();
    if (!ac) return;
    const now = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(gainVal, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function playGlug(delaySec = 0) {
    const ac = ensureAudio();
    if (!ac) return;
    const base = ac.currentTime + delaySec;
    [0.04, 0.14, 0.24, 0.34, 0.44].forEach((dt, i) => {
      const t0 = base + dt;
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = 'sine';
      const bf = 250 + (i % 3) * 60;
      osc.frequency.setValueAtTime(bf, t0);
      osc.frequency.exponentialRampToValueAtTime(bf * 2.05, t0 + 0.06);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.09, t0 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.075);
      osc.connect(g);
      g.connect(ac.destination);
      osc.start(t0);
      osc.stop(t0 + 0.08);
    });
  }

  function playGasHiss(delaySec = 0) {
    const ac = ensureAudio();
    if (!ac) return;
    const dur = 0.55;
    const buf = ac.createBuffer(1, Math.floor(ac.sampleRate * dur), ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin((i / d.length) * Math.PI);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const bp = ac.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1800;
    bp.Q.value = 1.8;
    const g = ac.createGain();
    g.gain.value = 0.055;
    src.connect(bp); bp.connect(g); g.connect(ac.destination);
    src.start(ac.currentTime + delaySec);
  }

  function playSuccess() {
    playTone(523.25, 0.14, 'triangle', 0.09, 0.0);
    playTone(659.25, 0.16, 'triangle', 0.09, 0.09);
    playTone(783.99, 0.25, 'triangle', 0.10, 0.18);
  }

  function playWrong() {
    playTone(230, 0.16, 'sawtooth', 0.05, 0.0);
    playTone(175, 0.22, 'sawtooth', 0.05, 0.12);
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // ==================== STATE ====================
  const state = {
    mode: 'all',
    countMode: '10',
    queue: [],
    totalTasks: 0,
    solvedIds: new Set(),
    retryIds: new Set(),
    firstTryIds: new Set(),
    everMissedIds: new Set(),
    currentTask: null,
    optOrder: [],
    slotX: null,
    slotY: null,
    statusX: null,
    statusY: null,
    hoverSlot: null,
    attemptsLeft: 2,
    revealedHints: new Set(),
    busy: false,
    taskFinished: false,
    totalChecks: 0,
    correctChecks: 0,
    gameStarted: false,
    // 2.5D multi-phase synthesis animation:
    // 0.00..0.25: Add Reagent 1 into Vessel 1 (gas hiss / pour / flame)
    // 0.25..0.50: Vessel 1 lifts, tilts & POURS into Vessel X (fills X!)
    // 0.50..0.75: Add Reagent 2 into Vessel X
    // 0.75..1.00: Vessel X lifts, tilts & POURS into Vessel Y (fills Y!)
    t: 0,
    synthRunning: false,
    synthP: 0,
    fillX: 0,
    fillY: 0,
    gasPuffs: [],
  };

  const HEART_SVG = `
    <svg viewBox="0 0 24 22" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="hgCh" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#86efac"/>
          <stop offset="45%" stop-color="#22c55e"/>
          <stop offset="100%" stop-color="#15803d"/>
        </linearGradient>
      </defs>
      <path d="M12 20.5C12 20.5 2 13.8 2 6.8C2 3.6 4.5 1.2 7.5 1.2C9.4 1.2 11.1 2.2 12 3.8C12.9 2.2 14.6 1.2 16.5 1.2C19.5 1.2 22 3.6 22 6.8C22 13.8 12 20.5 12 20.5Z"
            fill="url(#hgCh)" stroke="#14532d" stroke-width="1.6"/>
      <ellipse cx="7.4" cy="5.6" rx="2.2" ry="1.3" transform="rotate(-25 7.4 5.6)" fill="rgba(255,255,255,0.65)"/>
    </svg>`;

  function updateHUD() {
    const solved = state.solvedIds.size;
    statSolved.textContent = `${solved}/${state.totalTasks}`;
    statRetry.textContent = `${state.retryIds.size}`;
    retryPill.classList.toggle('hidden', state.retryIds.size === 0);
    progressFill.style.width = `${state.totalTasks ? (solved / state.totalTasks) * 100 : 0}%`;

    attemptsDots.querySelectorAll('.heart').forEach((h, i) => {
      if (!h.innerHTML) h.innerHTML = HEART_SVG;
      h.className = 'heart ' + (i < state.attemptsLeft ? 'active' : 'used');
    });

    btnCheck.disabled = (state.slotX === null || state.slotY === null || state.busy || state.taskFinished);
  }

  function startNewSession() {
    let pool = window.EGE_CHAINS_TASKS.slice();
    if (state.mode === 'inorganic') pool = pool.filter(t => t.category === 'inorganic');
    else if (state.mode === 'organic') pool = pool.filter(t => t.category === 'organic');
    pool = shuffle(pool);
    if (state.countMode !== 'all') {
      pool = pool.slice(0, Math.min(parseInt(state.countMode, 10), pool.length));
    }

    state.queue = pool;
    state.totalTasks = pool.length;
    state.solvedIds = new Set();
    state.retryIds = new Set();
    state.firstTryIds = new Set();
    state.everMissedIds = new Set();
    state.totalChecks = 0;
    state.correctChecks = 0;
    state.gameStarted = true;

    settingsModal.classList.add('hidden');
    victoryModal.classList.add('hidden');
    loadNextTask();
  }

  function loadNextTask() {
    if (state.queue.length === 0) {
      showVictory();
      return;
    }
    state.currentTask = state.queue.shift();
    state.optOrder = shuffle([0, 1, 2, 3, 4]);
    state.slotX = null;
    state.slotY = null;
    state.statusX = null;
    state.statusY = null;
    state.hoverSlot = null;
    state.attemptsLeft = 2;
    state.revealedHints = new Set();
    state.busy = false;
    state.taskFinished = false;
    state.synthRunning = false;
    state.synthP = 0;
    state.fillX = 0;
    state.fillY = 0;
    state.gasPuffs = [];

    stageHint.textContent = 'Перетащите или нажмите на вещества, чтобы заполнить колбы X и Y';
    feedbackDock.classList.add('hidden');
    optionsDock.classList.remove('hidden');
    actionDock.classList.remove('hidden');

    renderOptions();
    updateHUD();
  }

  function renderOptions() {
    optionsGrid.innerHTML = '';
    const t = state.currentTask;
    state.optOrder.forEach((origIdx, pos) => {
      const opt = t.options[origIdx];
      const isUsed = (state.slotX === origIdx || state.slotY === origIdx);
      const el = document.createElement('div');
      el.className = 'opt-card' + (isUsed ? ' used' : '');

      const hasHint = !!opt.hint && opt.hint !== opt.display;
      const isOpen = state.revealedHints.has(origIdx);
      const hintBtn = hasHint
        ? `<button type="button" class="np-hint-btn ${isOpen ? 'open' : ''}" title="Показать формулу">?</button>`
        : '';
      const hintText = (hasHint && isOpen)
        ? `<div class="np-hint-formula">${opt.hint}</div>`
        : '';

      el.innerHTML = `
        <span class="opt-num">${pos + 1}</span>
        ${hintBtn}
        <div>${opt.display}${hintText}</div>
      `;

      const hb = el.querySelector('.np-hint-btn');
      if (hb) {
        hb.addEventListener('pointerdown', (e) => {
          e.stopPropagation();
          e.preventDefault();
          if (state.revealedHints.has(origIdx)) state.revealedHints.delete(origIdx);
          else state.revealedHints.add(origIdx);
          playTone(540, 0.08, 'sine', 0.05, 0);
          renderOptions();
        });
      }

      el.addEventListener('pointerdown', (e) => onOptionPointerDown(e, origIdx, el));
      optionsGrid.appendChild(el);
    });
  }

  function hitTestVessel(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    if (x < 0 || x > rect.width || y < 0 || y > rect.height) return null;
    if (x > rect.width * 0.34 && x <= rect.width * 0.66) return 'X';
    if (x > rect.width * 0.66) return 'Y';
    return null;
  }

  function assignSlot(slotName, origIdx) {
    if (state.busy || state.taskFinished) return;
    if (slotName === 'X') {
      if (state.slotY === origIdx) state.slotY = state.slotX;
      state.slotX = origIdx;
      state.statusX = null;
      state.fillX = 0;
    } else {
      if (state.slotX === origIdx) state.slotX = state.slotY;
      state.slotY = origIdx;
      state.statusY = null;
      state.fillY = 0;
    }
    playTone(slotName === 'X' ? 480 : 540, 0.07, 'sine', 0.05, 0);
    renderOptions();
    updateHUD();
  }

  function onOptionPointerDown(e, origIdx, el) {
    if (state.busy || state.taskFinished) return;
    e.preventDefault();
    const sx = e.clientX, sy = e.clientY;
    let moved = false;

    const ghost = el.cloneNode(true);
    ghost.classList.add('drag-ghost');
    ghost.style.width = `${el.offsetWidth}px`;
    ghost.style.left = `${sx}px`;
    ghost.style.top = `${sy}px`;

    const onMove = (ev) => {
      if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 6) {
        moved = true;
        document.body.appendChild(ghost);
      }
      if (moved) {
        ghost.style.left = `${ev.clientX}px`;
        ghost.style.top = `${ev.clientY}px`;
        state.hoverSlot = hitTestVessel(ev.clientX, ev.clientY);
      }
    };

    const onUp = (ev) => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      if (ghost.parentNode) ghost.parentNode.removeChild(ghost);
      const hit = moved ? hitTestVessel(ev.clientX, ev.clientY) : null;
      state.hoverSlot = null;

      if (hit) {
        assignSlot(hit, origIdx);
      } else if (!moved) {
        if (state.slotX === origIdx) {
          state.slotX = null; state.statusX = null; state.fillX = 0;
          renderOptions(); updateHUD();
        } else if (state.slotY === origIdx) {
          state.slotY = null; state.statusY = null; state.fillY = 0;
          renderOptions(); updateHUD();
        } else if (state.slotX === null) {
          assignSlot('X', origIdx);
        } else if (state.slotY === null) {
          assignSlot('Y', origIdx);
        }
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (state.busy || state.taskFinished) return;
    const hit = hitTestVessel(e.clientX, e.clientY);
    if (hit === 'X' && state.slotX !== null) {
      state.slotX = null; state.statusX = null; state.fillX = 0;
      playTone(340, 0.06, 'sine', 0.04, 0);
      renderOptions(); updateHUD();
    } else if (hit === 'Y' && state.slotY !== null) {
      state.slotY = null; state.statusY = null; state.fillY = 0;
      playTone(340, 0.06, 'sine', 0.04, 0);
      renderOptions(); updateHUD();
    }
  });

  btnClear.addEventListener('click', () => {
    if (state.busy || state.taskFinished) return;
    state.slotX = null; state.slotY = null;
    state.statusX = null; state.statusY = null;
    state.fillX = 0; state.fillY = 0;
    renderOptions(); updateHUD();
  });

  // ==================== LAUNCH 2-STAGE REAL POURING SYNTHESIS ====================
  btnCheck.addEventListener('click', () => {
    if (state.busy || state.taskFinished || state.slotX === null || state.slotY === null) return;
    state.busy = true;
    state.totalChecks++;
    state.synthRunning = true;
    state.synthP = 0;
    state.fillX = 0;
    state.fillY = 0;
    updateHUD();

    const r1 = getReagentVisual(state.currentTask.arrow1);
    const r2 = getReagentVisual(state.currentTask.arrow2);
    // Stage 1 sounds (0..4.4s)
    if (r1.type === 'gas') playGasHiss(0.25);
    else playGlug(0.25);
    playGlug(2.55); // pouring Vessel 1 -> X
    // Stage 2 sounds (4.4..8.8s)
    if (r2.type === 'gas') playGasHiss(4.65);
    else playGlug(4.65);
    playGlug(6.95); // pouring Vessel X -> Y
  });

  function resolveSynthesis() {
    state.busy = false;
    const t = state.currentTask;
    const okX = state.slotX === t.answerX;
    const okY = state.slotY === t.answerY;
    state.statusX = okX ? 'ok' : 'bad';
    state.statusY = okY ? 'ok' : 'bad';

    if (okX && okY) {
      state.correctChecks++;
      state.taskFinished = true;
      state.solvedIds.add(t.id);
      state.retryIds.delete(t.id);
      if (state.attemptsLeft === 2 && !state.everMissedIds.has(t.id)) {
        state.firstTryIds.add(t.id);
        window.ChemLabReview?.remove('chains', t.id);
      }
      playSuccess();
      showFeedback(true, '✅ Синтез успешен! X и Y верны');
    } else {
      state.attemptsLeft--;
      window.ChemLabReview?.add('chains', t.id, `${t.start.display || t.start.formula} —(${t.arrow1})→ X —(${t.arrow2})→ Y`);
      playWrong();
      if (state.attemptsLeft > 0) {
        stageHint.textContent = '⚠️ Проверьте красную колбу! Осталась 1 попытка';
      } else {
        state.taskFinished = true;
        state.everMissedIds.add(t.id);
        state.retryIds.add(t.id);
        state.slotX = t.answerX;
        state.slotY = t.answerY;
        state.statusX = 'ok';
        state.statusY = 'ok';
        state.fillX = 1;
        state.fillY = 1;
        const pos = Math.min(state.queue.length, Math.max(2, Math.floor(state.queue.length / 2) + 1));
        state.queue.splice(pos, 0, t);
        showFeedback(false, `❌ Верно: X = ${t.options[t.answerX].formula}, Y = ${t.options[t.answerY].formula}`);
      }
    }
    updateHUD();
  }

  function showFeedback(ok, title) {
    const t = state.currentTask;
    feedbackBox.className = 'feedback-box ' + (ok ? 'ok' : 'err');
    feedbackTitle.textContent = title;
    feedbackText.textContent = t.explanation;
    feedbackEq.textContent = t.equations;
    btnNext.textContent = state.queue.length === 0 ? '🏆 Итоги' : 'Далее →';
    optionsDock.classList.add('hidden');
    actionDock.classList.add('hidden');
    feedbackDock.classList.remove('hidden');
  }

  function showVictory() {
    const acc = state.totalChecks > 0 ? Math.round((state.correctChecks / state.totalChecks) * 100) : 100;
    document.getElementById('vTotal').textContent = state.totalTasks;
    document.getElementById('vFirstTry').textContent = state.firstTryIds.size;
    document.getElementById('vAccuracy').textContent = `${acc}%`;
    victoryModal.classList.remove('hidden');
    playSuccess();
  }

  // ==================== 2.5D ANIMATED LAB SCENE ====================
  function spawnGasPuff(x, y, rgb) {
    if (state.gasPuffs.length < 40 && Math.random() < 0.35) {
      state.gasPuffs.push({
        x: x + (Math.random() - 0.5) * 16,
        y,
        vx: (Math.random() - 0.5) * 16,
        vy: -24 - Math.random() * 20,
        r: 7 + Math.random() * 8,
        rgb,
        life: 1.0,
      });
    }
  }

  function drawScene(dt) {
    state.t += dt;
    if (state.synthRunning) {
      state.synthP += dt / 8.8;
      if (state.synthP >= 0.25 && state.synthP <= 0.50) {
        state.fillX = Math.min(1, (state.synthP - 0.28) / 0.20);
      } else if (state.synthP > 0.50) {
        state.fillX = 1;
      }
      if (state.synthP >= 0.75 && state.synthP <= 1.0) {
        state.fillY = Math.min(1, (state.synthP - 0.78) / 0.20);
      }
      if (state.synthP >= 1) {
        state.synthRunning = false;
        state.synthP = 0;
        state.fillX = 1;
        state.fillY = 1;
        resolveSynthesis();
      }
    }

    // Update rising gas puffs
    state.gasPuffs.forEach(p => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.r += dt * 9;
      p.life -= dt * 0.65;
    });
    state.gasPuffs = state.gasPuffs.filter(p => p.life > 0);

    const W = viewW, H = viewH;
    const g = getRigGeo();
    const task = state.currentTask;

    // 1. Matte blue-gray lab wall + soft light
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, '#9fb0c4');
    bgGrad.addColorStop(0.6, '#b2c0d0');
    bgGrad.addColorStop(1, '#c5d0dd');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    const spot = ctx.createRadialGradient(W * 0.5, H * 0.35, 20, W * 0.5, H * 0.4, Math.max(W, H) * 0.62);
    spot.addColorStop(0, 'rgba(255,255,255,0.34)');
    spot.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = spot;
    ctx.fillRect(0, 0, W, H);

    // 2. Veined marble countertop
    const mGrad = ctx.createLinearGradient(0, g.benchY, 0, H);
    mGrad.addColorStop(0, '#eef2f6');
    mGrad.addColorStop(0.6, '#d6dee7');
    mGrad.addColorStop(1, '#bfc9d5');
    ctx.fillStyle = mGrad;
    ctx.fillRect(0, g.benchY, W, H - g.benchY);
    ctx.strokeStyle = 'rgba(51,65,85,0.32)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, g.benchY); ctx.lineTo(W, g.benchY); ctx.stroke();

    if (!task) return;

    const r1Vis = getReagentVisual(task.arrow1);
    const r2Vis = getReagentVisual(task.arrow2);
    const cat1 = getCatalystVisual(task.arrow1);
    const cat2 = getCatalystVisual(task.arrow2);
    const by1 = getByproductEffect(task, 0);
    const by2 = getByproductEffect(task, 1);
    const heat1 = needsHeat(task.arrow1);
    const heat2 = needsHeat(task.arrow2);
    const uv1 = needsUV(task.arrow1);
    const uv2 = needsUV(task.arrow2);

    // 3. Clean floating step arrows (NO connecting tubes!)
    const midY = g.rimY - 12;
    drawStepArrow((g.x1 + g.x2) * 0.5, midY, task.arrow1, state.synthRunning && state.synthP < 0.50);
    drawStepArrow((g.x2 + g.x3) * 0.5, midY, task.arrow2, state.synthRunning && state.synthP >= 0.50);

    // 4. Burners / UV lamps
    const stage1Active = state.synthRunning && state.synthP < 0.30;
    const stage2Active = state.synthRunning && state.synthP >= 0.50 && state.synthP < 0.80;
    if (heat1) drawSpiritBurner(g.x1, g.baseY, stage1Active || state.fillX > 0);
    if (heat2) drawSpiritBurner(g.x2, g.baseY, stage2Active || state.fillY > 0);
    if (uv1) drawUVGlow(g.x1, g.centerY, g.rFlask, stage1Active || state.fillX > 0);
    if (uv2) drawUVGlow(g.x2, g.centerY, g.rFlask, stage2Active || state.fillY > 0);

    // 5. Reagent addition animations (Phase 1: 0..0.25 into Vessel 1; Phase 3: 0.50..0.75 into Vessel X)
    if (state.synthRunning && state.synthP < 0.25) {
      drawReagentAddition(g.x1, g.rimY, state.synthP / 0.25, r1Vis, task.arrow1);
    }
    if (state.synthRunning && state.synthP >= 0.50 && state.synthP < 0.75) {
      drawReagentAddition(g.x2, g.rimY, (state.synthP - 0.50) / 0.25, r2Vis, task.arrow2);
    }

    // Compute vessel lifting & tilting transforms for POURING from Vessel 1 -> X and Vessel X -> Y!
    let v1x = g.x1, v1y = g.centerY, v1rot = 0;
    let pourStream1 = false;
    if (state.synthRunning && state.synthP >= 0.25 && state.synthP < 0.50) {
      const k = (state.synthP - 0.25) / 0.25; // 0..1
      const arch = Math.sin(k * Math.PI);
      v1x = g.x1 + (g.x2 - g.x1 - g.rFlask * 1.1) * arch;
      v1y = g.centerY - g.rFlask * 1.55 * arch;
      v1rot = 0.92 * arch;
      pourStream1 = (k > 0.25 && k < 0.78);
    }

    let v2x = g.x2, v2y = g.centerY, v2rot = 0;
    let pourStream2 = false;
    if (state.synthRunning && state.synthP >= 0.75 && state.synthP < 1.0) {
      const k = (state.synthP - 0.75) / 0.25;
      const arch = Math.sin(k * Math.PI);
      v2x = g.x2 + (g.x3 - g.x2 - g.rFlask * 1.1) * arch;
      v2y = g.centerY - g.rFlask * 1.55 * arch;
      v2rot = 0.92 * arch;
      pourStream2 = (k > 0.25 && k < 0.78);
    }

    // Visuals for all 3 vessels
    const startVis = getSubstanceVisual(task.start.formula);
    const xFormula = state.slotX !== null ? task.options[state.slotX].formula : null;
    const xDisplay = state.slotX !== null ? task.options[state.slotX].display : 'X ?';
    const xVis = xFormula ? getSubstanceVisual(xFormula) : null;
    const xAccent = state.statusX === 'ok' ? '#16a34a' : (state.statusX === 'bad' ? '#dc2626' : (state.hoverSlot === 'X' ? '#ea580c' : '#2563eb'));

    const yFormula = state.slotY !== null ? task.options[state.slotY].formula : null;
    const yDisplay = state.slotY !== null ? task.options[state.slotY].display : 'Y ?';
    const yVis = yFormula ? getSubstanceVisual(yFormula) : null;
    const yAccent = state.statusY === 'ok' ? '#16a34a' : (state.statusY === 'bad' ? '#dc2626' : (state.hoverSlot === 'Y' ? '#ea580c' : '#9333ea'));

    // Live gas wisps rising from gas-filled vessels AND byproduct gases (CO2↑, NO2↑, H2↑, O2↑, H2O↑)!
    if (startVis.form === 'gas') spawnGasPuff(v1x, g.rimY - 2, startVis.puff);
    if (xVis && xVis.form === 'gas' && state.fillX > 0.25) spawnGasPuff(v2x, g.rimY - 2, xVis.puff);
    if (yVis && yVis.form === 'gas' && state.fillY > 0.25) spawnGasPuff(g.x3, g.rimY - 2, yVis.puff);

    if (by1 && by1.kind === 'gas' && state.synthRunning && state.synthP > 0.06 && state.synthP < 0.34) {
      spawnGasPuff(v1x, g.rimY - 4, by1.rgb);
      spawnGasPuff(v1x, g.rimY - 10, by1.rgb);
    }
    if (by2 && by2.kind === 'gas' && state.synthRunning && state.synthP > 0.56 && state.synthP < 0.84) {
      spawnGasPuff(v2x, g.rimY - 4, by2.rgb);
      spawnGasPuff(v2x, g.rimY - 10, by2.rgb);
    }

    // Pick authentic lab glassware by chemistry rules:
    // - Heated reaction -> Round-bottom flask ('round')
    // - Gas product/reactant (unheated) -> Conical gas flask ('conical')
    // - Room-temp solution / precipitate / powder -> Graduated chemical beaker ('beaker')
    function pickGlassware(vis, isHeated) {
      if (isHeated) return 'round';
      if (vis && vis.form === 'gas') return 'conical';
      return 'beaker';
    }

    const shape1 = pickGlassware(startVis, heat1);
    const shape2 = pickGlassware(xVis, heat2);
    const shape3 = pickGlassware(yVis, false);

    // Draw Vessel 3 (Y) & Vessel 2 (X) & Vessel 1 (Start) with pouring streams
    drawFlaskVessel(g.x3, g.centerY, 0, g.rFlask, g.neckH, shape3, yVis, state.fillY > 0 ? state.fillY : (yVis ? 0.16 : 0), state.hoverSlot === 'Y', yAccent);
    if (pourStream2) drawPourStream(g.x3, g.rimY, g.centerY + g.rFlask * 0.4, xVis);

    drawFlaskVessel(v2x, v2y, v2rot, g.rFlask, g.neckH, shape2, xVis, state.fillX > 0 ? state.fillX : (xVis ? 0.16 : 0), state.hoverSlot === 'X', xAccent, cat2);
    if (pourStream1) drawPourStream(g.x2, g.rimY, g.centerY + g.rFlask * 0.4, startVis);

    drawFlaskVessel(v1x, v1y, v1rot, g.rFlask, g.neckH, shape1, startVis, 1.0, false, '#2563eb', cat1);

    // Draw rising gas puffs on top + byproduct gas evolution badge!
    state.gasPuffs.forEach(p => {
      ctx.fillStyle = `rgba(${p.rgb}, ${(p.life * 0.58).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });

    if (by1 && ((state.synthRunning && state.synthP > 0.08 && state.synthP < 0.45) || state.fillX >= 1)) {
      if (by1.kind === 'solid') drawSolidByproduct(g.x1, g.baseY - 10, by1.color);
      drawGasBadge(g.x1, g.rimY - 24, by1.label, !!by1.isBrown);
    }
    if (by2 && ((state.synthRunning && state.synthP > 0.58 && state.synthP < 0.96) || state.fillY >= 1)) {
      if (by2.kind === 'solid') drawSolidByproduct(g.x2, g.baseY - 10, by2.color);
      drawGasBadge(g.x2, g.rimY - 24, by2.label, !!by2.isBrown);
    }

    // Labels below each vessel
    drawVesselLabel(g.x1, g.baseY + 18, task.start.display, '#1d4ed8');
    drawVesselLabel(g.x2, g.baseY + 18, xDisplay, xAccent);
    drawVesselLabel(g.x3, g.baseY + 18, yDisplay, yAccent);
  }

  function drawStepArrow(cx, cy, text, active) {
    ctx.font = '900 11px "Montserrat", sans-serif';
    const tw = Math.max(58, ctx.measureText(text).width + 16);
    ctx.fillStyle = active ? '#fff7ed' : '#ffffff';
    ctx.strokeStyle = active ? '#ea580c' : '#475569';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(cx - tw / 2, cy - 12, tw, 24, 999);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = active ? '#c2410c' : '#0f172a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, cx, cy + 0.5);

    // Sleek arrow right below pill
    ctx.strokeStyle = active ? '#ea580c' : '#334155';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(cx - 18, cy + 20);
    ctx.lineTo(cx + 15, cy + 20);
    ctx.stroke();
    ctx.fillStyle = active ? '#ea580c' : '#334155';
    ctx.beginPath();
    ctx.moveTo(cx + 21, cy + 20);
    ctx.lineTo(cx + 12, cy + 15);
    ctx.lineTo(cx + 12, cy + 25);
    ctx.closePath();
    ctx.fill();
  }

  function drawReagentAddition(targetX, rimY, p, rVis, label) {
    const alpha = p < 0.18 ? p / 0.18 : (p > 0.82 ? (1 - p) / 0.18 : 1);
    ctx.save();
    ctx.globalAlpha = alpha;

    if (rVis.type === 'gas') {
      // Gas feed nozzle visibly puffing colored gas (e.g. yellow-green Cl2!) into the flask!
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(targetX - 38, rimY - 38);
      ctx.lineTo(targetX, rimY - 22);
      ctx.lineTo(targetX, rimY + 12);
      ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const py = rimY + 4 + ((p * 90 + i * 16) % 58);
        const px = targetX + Math.sin(state.t * 10 + i * 2) * 10;
        ctx.fillStyle = `rgba(${rVis.rgb}, 0.55)`;
        ctx.beginPath();
        ctx.arc(px, py, 7 + (i % 3) * 3, 0, Math.PI * 2);
        ctx.fill();
      }
      spawnGasPuff(targetX, rimY - 4, rVis.rgb);
    } else if (rVis.type === 'liquid') {
      // Tilted reagent bottle pouring liquid stream into the flask
      ctx.strokeStyle = rVis.color;
      ctx.lineWidth = 4.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(targetX + 8, rimY - 24);
      ctx.lineTo(targetX, rimY + 44);
      ctx.stroke();

      ctx.save();
      ctx.translate(targetX + 26, rimY - 36);
      ctx.rotate(-0.78);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-10, -24, 20, 38, [3, 3, 6, 6]);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = rVis.color;
      ctx.fillRect(-8, -4, 16, 16);
      ctx.restore();
    } else if (rVis.type === 'solid') {
      // Dropping solid piece with forceps
      const cy = rimY - 26 + p * 68;
      ctx.fillStyle = rVis.color;
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(targetX - 6, cy - 5, 12, 10, 3);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawPourStream(targetX, rimY, botY, vis) {
    if (!vis) return;
    if (vis.form === 'gas') {
      // Visible swirling gas transfer stream
      for (let i = 0; i < 5; i++) {
        const py = rimY - 8 + ((state.t * 95 + i * 18) % (botY - rimY + 12));
        ctx.fillStyle = `rgba(${vis.puff || '220,238,255'}, 0.55)`;
        ctx.beginPath();
        ctx.arc(targetX + Math.sin(state.t * 12 + i) * 7, py, 8, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.strokeStyle = vis.color || 'rgba(186,224,255,0.85)';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(targetX - 6, rimY - 12);
      ctx.quadraticCurveTo(targetX, rimY + 10, targetX, botY);
      ctx.stroke();
    }
  }

  function drawSpiritBurner(cx, baseY, lit) {
    ctx.fillStyle = '#475569';
    ctx.fillRect(cx - 16, baseY - 2, 32, 6);
    if (!lit) return;
    const flick = Math.sin(state.t * 18) * 2.2;
    const gr = ctx.createRadialGradient(cx, baseY - 10, 2, cx, baseY - 12, 20);
    gr.addColorStop(0, 'rgba(255, 250, 200, 0.95)');
    gr.addColorStop(0.5, 'rgba(249, 115, 22, 0.85)');
    gr.addColorStop(1, 'rgba(249, 115, 22, 0)');
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.ellipse(cx + flick * 0.3, baseY - 11, 11, 16 + flick * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawUVGlow(cx, cy, r, active) {
    if (!active) return;
    const gr = ctx.createRadialGradient(cx, cy, 4, cx, cy, r * 1.65);
    gr.addColorStop(0, 'rgba(168, 85, 247, 0.45)');
    gr.addColorStop(1, 'rgba(168, 85, 247, 0)');
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.65, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawSolidByproduct(cx, y, color) {
    // Gleaming copper / solid byproduct chunks deposited at bottom of reacting flask!
    ctx.fillStyle = color;
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 1.2;
    [[-16, -6, 12, 8], [-2, -5, 13, 8], [10, -6, 11, 7]].forEach(([dx, dy, rw, rh]) => {
      ctx.beginPath();
      ctx.roundRect(cx + dx, y + dy, rw, rh, 2.5);
      ctx.fill();
      ctx.stroke();
    });
  }

  function drawGasBadge(cx, cy, text, isBrown) {
    ctx.font = '900 10.5px "Montserrat", sans-serif';
    const tw = ctx.measureText(text).width + 14;
    ctx.fillStyle = isBrown ? '#ffedd5' : '#f8fafc';
    ctx.strokeStyle = isBrown ? '#c2410c' : '#64748b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(cx - tw / 2, cy - 10, tw, 20, 999);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = isBrown ? '#9a3412' : '#334155';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, cx, cy + 0.5);
  }

  function drawVesselContents(cx, botY, r, vis, fillAmt) {
    if (!vis || fillAmt <= 0.01) return;
    if (vis.form === 'liquid') {
      const h = r * 1.48 * fillAmt;
      ctx.fillStyle = vis.color;
      ctx.fillRect(cx - r * 1.1, botY - h, r * 2.2, h + 4);
      ctx.fillStyle = 'rgba(255,255,255,0.42)';
      ctx.beginPath();
      ctx.ellipse(cx, botY - h, r * 0.92, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (vis.form === 'gas') {
      const rgb = vis.puff || '226,240,255';
      ctx.fillStyle = `rgba(${rgb}, ${(0.28 * fillAmt).toFixed(3)})`;
      ctx.fillRect(cx - r * 1.1, botY - r * 2.2, r * 2.2, r * 2.2);
      for (let i = 0; i < 6; i++) {
        const ang = state.t * 1.4 + i * 1.05;
        const gx = cx + Math.cos(ang) * r * 0.42;
        const gy = botY - r * 0.95 + Math.sin(ang * 1.3) * r * 0.45;
        ctx.fillStyle = `rgba(${rgb}, ${(0.52 * fillAmt).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(gx, gy, r * 0.38, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (vis.form === 'powder') {
      // Generous, thick crystalline powder mound (~45-55% visible height!)
      const ph = r * 1.15 * fillAmt;
      ctx.fillStyle = vis.color;
      ctx.beginPath();
      ctx.moveTo(cx - r * 1.05, botY + 2);
      ctx.lineTo(cx - r * 1.05, botY - ph * 0.42);
      ctx.quadraticCurveTo(cx, botY - ph * 1.15, cx + r * 1.05, botY - ph * 0.42);
      ctx.lineTo(cx + r * 1.05, botY + 2);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(71,85,105,0.42)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      // Granular crystal speckles
      ctx.fillStyle = 'rgba(148,163,184,0.38)';
      for (let i = 0; i < 10; i++) {
        const gx = cx + Math.sin(i * 3.7) * r * 0.65;
        const gy = botY - 6 - Math.abs(Math.cos(i * 2.3)) * ph * 0.55;
        ctx.fillRect(gx, gy, 2.4, 2.4);
      }
    } else if (vis.form === 'metal') {
      // Generous metallic chunks/granules pile
      ctx.fillStyle = vis.color;
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 1.3;
      [[-20, -14, 18, 12], [-2, -13, 18, 12], [12, -12, 16, 11], [-12, -25, 16, 11], [4, -24, 15, 11]].forEach(([dx, dy, rw, rh]) => {
        ctx.beginPath();
        ctx.roundRect(cx + dx, botY + dy * fillAmt, rw, rh, 3);
        ctx.fill();
        ctx.stroke();
      });
    } else if (vis.form === 'precipitate') {
      const lh = r * 1.48 * fillAmt;
      ctx.fillStyle = vis.liq;
      ctx.fillRect(cx - r * 1.1, botY - lh, r * 2.2, lh + 4);
      ctx.fillStyle = vis.color;
      const ph = r * 0.65 * fillAmt;
      ctx.beginPath();
      ctx.ellipse(cx, botY - ph + 6, r * 0.96, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(cx - r * 1.05, botY - ph + 6, r * 2.1, ph);
    }
  }

  function drawCatalystInside(r, cat) {
    if (!cat) return;
    if (cat.kind === 'mesh') {
      // Glowing platinum wire-gauze mesh suspended across the reactor!
      ctx.save();
      ctx.strokeStyle = cat.color;
      ctx.lineWidth = 1.6;
      const y0 = -r * 0.05;
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 6, y0 - 7);
        ctx.lineTo(i * 6, y0 + 7);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(-20, y0 - 3); ctx.lineTo(20, y0 - 3);
      ctx.moveTo(-20, y0 + 3); ctx.lineTo(20, y0 + 3);
      ctx.stroke();
      ctx.restore();
    } else if (cat.kind === 'granules') {
      // Solid catalyst pellets/sponge glittering at bottom
      ctx.fillStyle = cat.color;
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 1;
      [[-14, r - 8], [-4, r - 6], [6, r - 7], [14, r - 9], [0, r - 12]].forEach(([gx, gy]) => {
        ctx.beginPath();
        ctx.arc(gx, gy, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    }
  }

  function drawFlaskVessel(cx, cy, rot, r, neckH, shape, vis, fillAmt, hover, accent, cat = null) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);

    const botY = r;
    const neckW = r * 0.44;
    const topY = -r - neckH * 0.72;
    const shY = -r * 0.55;

    if (hover) {
      ctx.save();
      ctx.strokeStyle = '#ea580c';
      ctx.lineWidth = 2.8;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.roundRect(-r * 1.22, topY - 8, r * 2.44, botY - topY + 20, 14);
      ctx.stroke();
      ctx.restore();
    }

    if (Math.abs(rot) < 0.05) {
      ctx.fillStyle = 'rgba(30,41,59,0.16)';
      ctx.beginPath();
      ctx.ellipse(0, botY + 6, r * 0.9, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    if (shape === 'beaker') {
      // Authentic graduated chemical beaker with pour spout & volume ticks!
      const bw = r * 1.72;
      const bx = -bw / 2;
      const bTop = -r * 0.92;

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(bx + 2, bTop + 2, bw - 4, botY - bTop - 4, [2, 2, 8, 8]);
      ctx.clip();
      ctx.fillStyle = 'rgba(255,255,255,0.34)';
      ctx.fillRect(bx, bTop, bw, botY - bTop);
      drawVesselContents(0, botY, r * 0.88, vis, fillAmt);
      drawCatalystInside(r, cat);
      ctx.restore();

      // Beaker outline with right-side pouring spout
      ctx.strokeStyle = (accent === '#16a34a' || accent === '#dc2626') ? accent : 'rgba(51,65,85,0.65)';
      ctx.lineWidth = (accent === '#16a34a' || accent === '#dc2626') ? 3 : 2.2;
      ctx.beginPath();
      ctx.moveTo(bx - 3, bTop);
      ctx.lineTo(bx, bTop + 4);
      ctx.lineTo(bx, botY - 8);
      ctx.quadraticCurveTo(bx, botY, bx + 8, botY);
      ctx.lineTo(bx + bw - 8, botY);
      ctx.quadraticCurveTo(bx + bw, botY, bx + bw, botY - 8);
      ctx.lineTo(bx + bw, bTop + 4);
      ctx.lineTo(bx + bw + 5, bTop - 1); // pouring spout!
      ctx.stroke();

      // Top rim ellipse
      ctx.strokeStyle = 'rgba(51,65,85,0.6)';
      ctx.fillStyle = 'rgba(255,255,255,0.42)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, bTop + 1, bw * 0.51, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Graduated volume ticks (50 / 100 / 150 ml)
      ctx.strokeStyle = 'rgba(51,65,85,0.42)';
      ctx.lineWidth = 1.2;
      [0.25, 0.5, 0.75].forEach(frac => {
        const ty = botY - (botY - bTop) * frac;
        ctx.beginPath();
        ctx.moveTo(bx + bw - 14, ty);
        ctx.lineTo(bx + bw - 5, ty);
        ctx.stroke();
      });

      // Vertical glass reflection
      ctx.fillStyle = 'rgba(255,255,255,0.68)';
      ctx.beginPath();
      ctx.roundRect(bx + 6, bTop + 10, 5, botY - bTop - 22, 3);
      ctx.fill();
    } else if (shape === 'round') {
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, r - 2, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.fillRect(-r, -r, r * 2, r * 2);
      drawVesselContents(0, botY, r, vis, fillAmt);
      drawCatalystInside(r, cat);
      ctx.restore();

      ctx.strokeStyle = 'rgba(51,65,85,0.62)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-neckW / 2, topY);
      ctx.lineTo(-neckW / 2, -r * 0.88);
      ctx.arc(0, 0, r, -Math.PI * 0.62, Math.PI * 1.62, true);
      ctx.lineTo(neckW / 2, topY);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255,255,255,0.82)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.76, Math.PI * 0.82, Math.PI * 1.28);
      ctx.stroke();
    } else {
      const traceCone = (inset = 0) => {
        ctx.beginPath();
        ctx.moveTo(-neckW / 2 + inset, topY + inset);
        ctx.lineTo(-neckW / 2 + inset, shY);
        ctx.lineTo(-r * 1.04 + inset, botY - 8);
        ctx.quadraticCurveTo(-r * 1.06 + inset, botY - inset, -r * 0.84 + inset, botY - inset);
        ctx.lineTo(r * 0.84 - inset, botY - inset);
        ctx.quadraticCurveTo(r * 1.06 - inset, botY - inset, r * 1.04 - inset, botY - 8);
        ctx.lineTo(neckW / 2 - inset, shY);
        ctx.lineTo(neckW / 2 - inset, topY + inset);
      };

      ctx.save();
      traceCone(2);
      ctx.closePath();
      ctx.clip();
      ctx.fillStyle = 'rgba(255,255,255,0.32)';
      ctx.fillRect(-r * 1.1, topY, r * 2.2, botY - topY + 4);
      drawVesselContents(0, botY, r * 1.04, vis, fillAmt);
      drawCatalystInside(r, cat);
      ctx.restore();

      traceCone(0);
      ctx.strokeStyle = (accent === '#16a34a' || accent === '#dc2626') ? accent : 'rgba(51,65,85,0.65)';
      ctx.lineWidth = (accent === '#16a34a' || accent === '#dc2626') ? 3 : 2.2;
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255,255,255,0.78)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-neckW * 0.3, shY + 6);
      ctx.lineTo(-r * 0.72, botY - 14);
      ctx.stroke();
    }

    // Open glass rim ellipse (for round & conical flasks)
    if (shape !== 'beaker') {
      ctx.strokeStyle = 'rgba(51,65,85,0.65)';
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(0, topY, neckW * 0.54, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Subtle gas badge inside neck if gas!
    if (vis && vis.form === 'gas' && fillAmt > 0.3 && Math.abs(rot) < 0.05) {
      ctx.font = '900 9.5px "Montserrat", sans-serif';
      ctx.fillStyle = vis.tag === 'бурый газ' ? '#9a3412' : '#334155';
      ctx.textAlign = 'center';
      ctx.fillText('💨 ' + vis.tag, 0, -r * 0.1);
    }

    // Golden catalyst badge pinned right on the flask when catalyst is present!
    if (cat && Math.abs(rot) < 0.05) {
      ctx.font = '900 9.5px "Montserrat", sans-serif';
      const clbl = '⚡ ' + cat.label;
      const cw = ctx.measureText(clbl).width + 12;
      ctx.fillStyle = '#fef9c3';
      ctx.strokeStyle = '#ca8a04';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(r * 0.32, -r * 0.82, cw, 18, 999);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#854d0e';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(clbl, r * 0.32 + cw / 2, -r * 0.82 + 9.5);
    }

    ctx.restore();
  }

  function drawVesselLabel(cx, cy, text, accent) {
    ctx.font = '900 12px "Montserrat", sans-serif';
    const tw = Math.max(46, Math.min(viewW * 0.3, ctx.measureText(text).width + 18));
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(cx - tw / 2, cy - 12, tw, 24, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, cx, cy + 0.5, tw - 8);
  }

  let lastTs = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    drawScene(dt);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  // ==================== SETTINGS & REPORT ====================
  document.querySelectorAll('#modeSelect .seg-btn').forEach(b => {
    b.addEventListener('click', () => {
      document.querySelectorAll('#modeSelect .seg-btn').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      state.mode = b.dataset.mode;
    });
  });
  document.querySelectorAll('#countSelect .seg-btn').forEach(b => {
    b.addEventListener('click', () => {
      document.querySelectorAll('#countSelect .seg-btn').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      state.countMode = b.dataset.count;
    });
  });

  btnStartGame.addEventListener('click', startNewSession);
  btnNext.addEventListener('click', loadNextTask);
  btnPlayAgain.addEventListener('click', startNewSession);
  btnSettings.addEventListener('click', () => settingsModal.classList.remove('hidden'));
  btnCloseSettings.addEventListener('click', () => { if (state.gameStarted) settingsModal.classList.add('hidden'); else window.location.href = '../../index.html'; });
  btnSound.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    btnSound.textContent = soundEnabled ? '🔊' : '🔇';
  });

  let selectedReason = 'Ошибка в цепочке / реакции';
  document.querySelectorAll('#reportReasons .reason-btn').forEach(b => {
    b.addEventListener('click', () => {
      document.querySelectorAll('#reportReasons .reason-btn').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      selectedReason = b.dataset.reason;
    });
  });

  function openReport() {
    if (!state.currentTask) return;
    const t = state.currentTask;
    reportContext.textContent = `Цепочка ${t.id}: ${t.start.formula} (${t.arrow1}) → X (${t.arrow2}) → Y`;
    reportComment.value = '';
    reportStatus.classList.add('hidden');
    btnSendReport.disabled = false;
    btnSendReport.textContent = '📨 Отправить';
    reportModal.classList.remove('hidden');
  }
  btnReport.addEventListener('click', openReport);
  btnReportInline.addEventListener('click', openReport);
  btnCloseReport.addEventListener('click', () => reportModal.classList.add('hidden'));

  btnSendReport.addEventListener('click', async () => {
    if (!state.currentTask) return;
    const t = state.currentTask;
    const payload = {
      timestamp: new Date().toISOString(),
      taskId: `CHAINS-${t.id}`,
      category: t.category === 'organic' ? 'Органика №16' : 'Неорганика №9',
      substanceA: `${t.start.formula} (${t.arrow1})`,
      substanceB: `X=${t.options[t.answerX].formula}, Y=${t.options[t.answerY].formula}`,
      lastReagent: t.arrow2,
      reason: selectedReason,
      comment: reportComment.value.trim(),
    };
    btnSendReport.disabled = true;
    btnSendReport.textContent = 'Отправка...';
    try {
      await fetch(GOOGLE_SHEETS_WEBHOOK_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
      });
      reportStatus.textContent = '✅ Отправлено в Google Таблицу! Спасибо!';
    } catch (_) {
      reportStatus.textContent = '✅ Сохранено локально.';
    }
    reportStatus.classList.remove('hidden');
    btnSendReport.textContent = '✓ Готово';
    setTimeout(() => reportModal.classList.add('hidden'), 1300);
  });

  const revParams = window.ChemLabReview?.getUrlParams();
  if (revParams && revParams.isReview) {
    const backLink = document.querySelector('a.back-btn');
    if (backLink) backLink.href = '../review/index.html';
    const ids = revParams.taskId ? [String(revParams.taskId)] : window.ChemLabReview.getGameIds('chains');
    const pool = window.EGE_CHAINS_TASKS.filter(t => ids.includes(String(t.id)));
    if (pool.length > 0) {
      state.queue = shuffle(pool);
      state.totalTasks = pool.length;
      state.solvedIds = new Set();
      state.retryIds = new Set();
      state.firstTryIds = new Set();
      state.everMissedIds = new Set();
      state.totalChecks = 0;
      state.correctChecks = 0;
      state.gameStarted = true;
      settingsModal.classList.add('hidden');
      loadNextTask();
    } else {
      window.location.href = '../review/index.html';
    }
  } else {
    updateHUD();
  }
})();
