(() => {
  'use strict';

  // Вставьте сюда URL веб-приложения Google Apps Script (инструкция в google_sheets_script.gs):
  const GOOGLE_SHEETS_WEBHOOK_URL = 'https://script.google.com/macros/s/AKfycbzN_JU4LDvHHs4IIWtpKlEztwUbfiOqBllbc5dHTOnAoxnSGIRkpp9LobDFBBNBViIQ/exec';

  // ==================== DOM ELEMENTS ====================
  const stageWrap = document.getElementById('stageWrap');
  const canvas = document.getElementById('labCanvas');
  const ctx = canvas.getContext('2d');

  const statSolved = document.getElementById('statSolved');
  const retryPill = document.getElementById('retryPill');
  const statRetry = document.getElementById('statRetry');
  const attemptsDots = document.getElementById('attemptsDots');
  const progressFill = document.getElementById('progressFill');

  const reactionStrip = document.getElementById('reactionStrip');
  const readoutLeft = document.getElementById('readoutLeft');
  const readoutRight = document.getElementById('readoutRight');

  const feedbackOverlay = document.getElementById('feedbackOverlay');
  const feedbackBox = document.getElementById('feedbackBox');
  const feedbackTitle = document.getElementById('feedbackTitle');
  const feedbackText = document.getElementById('feedbackText');
  const feedbackEq = document.getElementById('feedbackEq');
  const btnNext = document.getElementById('btnNext');

  const dockHint = document.getElementById('dockHint');
  const labelsRow = document.getElementById('labelsRow');
  const reagentRack = document.getElementById('reagentRack');

  const settingsModal = document.getElementById('settingsModal');
  const victoryModal = document.getElementById('victoryModal');
  const btnSettings = document.getElementById('btnSettings');
  const btnCloseSettings = document.getElementById('btnCloseSettings');
  const btnStartGame = document.getElementById('btnStartGame');
  const btnSound = document.getElementById('btnSound');
  const btnReport = document.getElementById('btnReport');
  const btnReportInline = document.getElementById('btnReportInline');
  const reportModal = document.getElementById('reportModal');
  const btnCloseReport = document.getElementById('btnCloseReport');
  const reportContext = document.getElementById('reportContext');
  const reportComment = document.getElementById('reportComment');
  const reportStatus = document.getElementById('reportStatus');
  const btnSendReport = document.getElementById('btnSendReport');
  const btnPlayAgain = document.getElementById('btnPlayAgain');
  const btnVictorySettings = document.getElementById('btnVictorySettings');

  // ==================== CANVAS RESIZE (ZERO SCROLL + HIDPI) ====================
  let viewW = 640;
  let viewH = 340;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resizeCanvas() {
    const rect = stageWrap.getBoundingClientRect();
    viewW = Math.max(280, Math.floor(rect.width));
    viewH = Math.max(180, Math.floor(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(viewW * dpr);
    canvas.height = Math.floor(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resizeCanvas);
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(resizeCanvas).observe(stageWrap);
  }
  resizeCanvas();

  function getTubeGeometry() {
    const tubeH = Math.min(viewH * 0.62, 225);
    const tubeW = Math.min(Math.max(tubeH * 0.34, 46), 78);
    const gap = Math.min(viewW * 0.36, 250);
    const leftX = viewW * 0.5 - gap * 0.5;
    const rightX = viewW * 0.5 + gap * 0.5;
    const topY = Math.max(46, (viewH - tubeH) * 0.40);
    const botY = topY + tubeH;
    return { leftX, rightX, topY, botY, tubeW, tubeH };
  }

  // ==================== WEB AUDIO SFX ====================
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

  function playTone(freq, dur, type = 'sine', gainVal = 0.08, delay = 0) {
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

  function playPourSound(isMetal) {
    const ac = ensureAudio();
    if (!ac) return;
    if (isMetal) {
      // Metallic clink + splash
      playTone(1250, 0.08, 'triangle', 0.08, 0.12);
      playTone(920, 0.10, 'sine', 0.06, 0.20);
      return;
    }
    // Realistic liquid glugging / bubbling ("бульк-бульк-бульк")!
    const now = ac.currentTime;
    const bubbleTimes = [0.06, 0.15, 0.23, 0.33, 0.42, 0.53, 0.62, 0.72];
    bubbleTimes.forEach((dt, i) => {
      const t0 = now + dt + (Math.random() * 0.02);
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = 'sine';
      const baseF = 240 + (i % 3) * 55 + Math.random() * 65;
      osc.frequency.setValueAtTime(baseF, t0);
      osc.frequency.exponentialRampToValueAtTime(baseF * 2.15, t0 + 0.065);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.11, t0 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.08);
      osc.connect(g);
      g.connect(ac.destination);
      osc.start(t0);
      osc.stop(t0 + 0.085);
    });

    // Soft water stream trickle underneath the glugs
    const dur = 0.72;
    const buf = ac.createBuffer(1, Math.floor(ac.sampleRate * dur), ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / data.length) * Math.PI);
    }
    const src = ac.createBufferSource();
    src.buffer = buf;
    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(750, now);
    filter.frequency.exponentialRampToValueAtTime(1350, now + dur);
    filter.Q.value = 2.6;
    const g2 = ac.createGain();
    g2.gain.value = 0.045;
    src.connect(filter);
    filter.connect(g2);
    g2.connect(ac.destination);
    src.start(now);
  }

  function playExplosionSound() {
    const ac = ensureAudio();
    if (!ac) return;
    const dur = 0.85;
    const buf = ac.createBuffer(1, Math.floor(ac.sampleRate * dur), ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ac.sampleRate * 0.22));
    }
    const src = ac.createBufferSource();
    src.buffer = buf;
    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(900, ac.currentTime);
    lp.frequency.exponentialRampToValueAtTime(95, ac.currentTime + dur);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.32, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    src.connect(lp);
    lp.connect(g);
    g.connect(ac.destination);
    src.start();
  }

  function playSuccessSound() {
    playTone(523.25, 0.14, 'triangle', 0.09, 0.0);
    playTone(659.25, 0.16, 'triangle', 0.09, 0.09);
    playTone(783.99, 0.25, 'triangle', 0.10, 0.18);
  }

  function playWrongSound() {
    playTone(230, 0.16, 'sawtooth', 0.05, 0.0);
    playTone(175, 0.22, 'sawtooth', 0.05, 0.12);
  }

  // ==================== COLOR HELPERS ====================
  function parseColor(str) {
    if (!str) return { r: 210, g: 232, b: 255, a: 0.28 };
    if (str.startsWith('#')) {
      const hex = str.slice(1);
      const n = parseInt(hex.length === 3 ? hex.split('').map(c => c + c).join('') : hex, 16);
      return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255, a: 0.94 };
    }
    const m = str.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/);
    if (m) return { r: +m[1], g: +m[2], b: +m[3], a: m[4] !== undefined ? +m[4] : 1 };
    return { r: 210, g: 232, b: 255, a: 0.28 };
  }

  function lerpColor(c1, c2, t) {
    const k = Math.max(0, Math.min(1, t));
    return {
      r: c1.r + (c2.r - c1.r) * k,
      g: c1.g + (c2.g - c1.g) * k,
      b: c1.b + (c2.b - c1.b) * k,
      a: c1.a + (c2.a - c1.a) * k,
    };
  }

  function rgbaStr(c, alphaMul = 1) {
    return `rgba(${Math.round(c.r)}, ${Math.round(c.g)}, ${Math.round(c.b)}, ${(c.a * alphaMul).toFixed(3)})`;
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // ==================== GAME STATE ====================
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
    // Randomized tube mapping: leftSide is 'a' or 'b', rightSide is the other!
    leftKey: 'a',
    rightKey: 'b',
    currentReagents: [],
    attemptsLeft: 2,
    triedIndices: new Set(),
    distinguished: false,
    busy: false,
    taskFinished: false,
    // Label assignment: null or 'a' / 'b'
    assignedLeft: null,
    assignedRight: null,
    selectedLabelKey: null,
    revealedHints: new Set(),
    hoverTube: null, // 'left' | 'right' | null
    totalChecks: 0,
    correctChecks: 0,
    gameStarted: false,
  };

  // ==================== 2.5D TUBE ANIMATION STATE ====================
  function makeTubeState(sub) {
    const base = parseColor(sub.color);
    const isPowder = sub.form === 'powder' || !!sub.solid;
    return {
      baseColor: base,
      curColor: isPowder ? { r: 210, g: 232, b: 255, a: 0.0 } : { ...base },
      targetColor: isPowder ? { r: 210, g: 232, b: 255, a: 0.0 } : { ...base },
      liquidLevel: isPowder ? 0.0 : 0.45,
      targetLevel: isPowder ? 0.0 : 0.45,
      isPowder,
      powderColor: isPowder ? parseColor(sub.color) : null,
      powderAmount: isPowder ? 1.0 : 0.0,
      effect: null,
      effectTime: 0,
      precipLevel: 0,
      precipColor: { r: 248, g: 250, b: 252, a: 0.95 },
      mirrorAmount: 0,
      cracked: false,
      metalChunks: [],
      bubbles: [],
      particles: [],
      vapor: [],
      sparks: [],
      smoke: [],
      flash: 0,
      smellText: '',
    };
  }

  const labAnim = {
    t: 0,
    shake: 0,
    tubeLeft: null,
    tubeRight: null,
    pouring: false,
    pourProgress: 0,
    pourForm: 'liquid', // 'liquid' | 'metal' | 'suspension'
    pourColor: { r: 200, g: 230, b: 255, a: 0.5 },
    pourFormula: '',
    heatActive: false,
    pendingResolve: null,
  };

  function getSub(key) {
    return key === 'a' ? state.currentTask.a : state.currentTask.b;
  }

  function resetTubesForCurrentTask() {
    if (!state.currentTask) return;
    labAnim.tubeLeft = makeTubeState(getSub(state.leftKey));
    labAnim.tubeRight = makeTubeState(getSub(state.rightKey));
    labAnim.pouring = false;
    labAnim.pourProgress = 0;
    labAnim.heatActive = false;
    labAnim.shake = 0;
  }

  function applyEffectToTube(tube, effect, reagent) {
    tube.effect = effect.type;
    tube.effectTime = 0;
    tube.smellText = effect.smell || '';
    tube.bubbles = [];
    tube.particles = [];
    tube.vapor = [];
    tube.sparks = [];
    tube.smoke = [];
    tube.mirrorAmount = 0;

    // If liquid/suspension reagent added to dry powder -> liquid fills up
    if (reagent.form !== 'metal') {
      tube.targetLevel = tube.isPowder ? 0.52 : 0.64;
      if (tube.isPowder && tube.curColor.a < 0.05) {
        tube.curColor = { r: 210, g: 232, b: 255, a: 0.24 };
        tube.targetColor = { r: 210, g: 232, b: 255, a: 0.28 };
      }
    } else {
      // Metal chunk sits inside the tube!
      const mc = parseColor(reagent.metalColor || '#cbd5e1');
      tube.metalChunks = [
        { x: -0.18, y: 0.88, r: 7, color: mc },
        { x: 0.16, y: 0.92, r: 5.5, color: mc },
      ];
    }

    if (effect.type === 'explosion') {
      tube.flash = 1.0;
      tube.cracked = true;
      tube.metalChunks = [];
      labAnim.shake = 1.0;
      for (let i = 0; i < 34; i++) {
        const ang = -Math.PI * 0.85 + Math.random() * Math.PI * 0.7;
        const spd = 90 + Math.random() * 210;
        tube.sparks.push({
          x: (Math.random() - 0.5) * 20,
          y: 0,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 60,
          life: 0.55 + Math.random() * 0.45,
          r: 2.5 + Math.random() * 3,
          col: Math.random() < 0.5 ? '#fde047' : '#f97316',
        });
      }
      for (let i = 0; i < 16; i++) {
        tube.smoke.push({
          x: (Math.random() - 0.5) * 32,
          y: -10 - Math.random() * 20,
          vx: (Math.random() - 0.5) * 28,
          vy: -35 - Math.random() * 35,
          r: 12 + Math.random() * 14,
          life: 1.0,
        });
      }
      playExplosionSound();
    } else if (effect.type === 'color' || effect.type === 'color_gas') {
      tube.targetColor = parseColor(effect.color);
    } else if (effect.type === 'color_precipitate') {
      tube.targetColor = parseColor(effect.color);
      tube.precipColor = parseColor(effect.precipColor || '#78350f');
    } else if (effect.type === 'precipitate' || effect.type === 'precipitate_dissolve' || effect.type === 'precipitate_gas') {
      tube.precipColor = parseColor(effect.color || '#f8fafc');
    } else if (effect.type === 'dissolve') {
      tube.targetColor = parseColor(effect.color || 'rgba(210, 232, 255, 0.30)');
    } else if (effect.type === 'none') {
      if (reagent.form === 'suspension') {
        // Unreacted Cu(OH)2 suspension settles as blue precipitate!
        tube.effect = 'precipitate';
        tube.precipColor = parseColor('#38bdf8');
      } else if (reagent.form === 'liquid') {
        const rc = parseColor(reagent.color);
        if (rc.a > 0.45) tube.targetColor = lerpColor(tube.baseColor, rc, 0.52);
      }
    }
  }

  // ==================== SESSION & TASK LOADING ====================
  function startNewSession() {
    let pool = window.EGE24_TASKS.slice();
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
    // Randomly swap left/right so tubes are TRUE mystery tubes!
    if (Math.random() < 0.5) {
      state.leftKey = 'a';
      state.rightKey = 'b';
    } else {
      state.leftKey = 'b';
      state.rightKey = 'a';
    }

    state.currentReagents = shuffle(state.currentTask.reagents);
    state.attemptsLeft = 2;
    state.triedIndices = new Set();
    state.lastReagentFormula = '';
    state.distinguished = false;
    state.busy = false;
    state.taskFinished = false;
    state.assignedLeft = null;
    state.assignedRight = null;
    state.selectedLabelKey = null;
    state.labelOrder = null;
    state.revealedHints = new Set();
    state.hoverTube = null;

    reactionStrip.classList.add('hidden');
    feedbackOverlay.classList.add('hidden');
    dockHint.textContent = '1) Прилейте реактив · 2) Перетащите табличку на пробирку';
    dockHint.classList.remove('highlight');

    resetTubesForCurrentTask();
    renderNameplates(true);
    renderReagents();
    updateHUD();
  }

  const HEART_SVG = `
    <svg viewBox="0 0 24 22" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="hg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#86efac"/>
          <stop offset="45%" stop-color="#22c55e"/>
          <stop offset="100%" stop-color="#15803d"/>
        </linearGradient>
      </defs>
      <path d="M12 20.5C12 20.5 2 13.8 2 6.8C2 3.6 4.5 1.2 7.5 1.2C9.4 1.2 11.1 2.2 12 3.8C12.9 2.2 14.6 1.2 16.5 1.2C19.5 1.2 22 3.6 22 6.8C22 13.8 12 20.5 12 20.5Z"
            fill="url(#hg)" stroke="#14532d" stroke-width="1.6"/>
      <ellipse cx="7.4" cy="5.6" rx="2.2" ry="1.3" transform="rotate(-25 7.4 5.6)" fill="rgba(255,255,255,0.65)"/>
    </svg>`;

  function updateHUD() {
    const solved = state.solvedIds.size;
    statSolved.textContent = `${solved}/${state.totalTasks}`;
    statRetry.textContent = `${state.retryIds.size}`;
    retryPill.classList.toggle('hidden', state.retryIds.size === 0);
    const pct = state.totalTasks > 0 ? (solved / state.totalTasks) * 100 : 0;
    progressFill.style.width = `${pct.toFixed(1)}%`;

    const hearts = attemptsDots.querySelectorAll('.heart');
    hearts.forEach((h, idx) => {
      if (!h.innerHTML) h.innerHTML = HEART_SVG;
      h.className = 'heart ' + (idx < state.attemptsLeft ? 'active' : 'used');
    });
  }

  // ==================== REAGENT RACK (TRUE PHYSICAL FORMS!) ====================
  function renderReagents() {
    reagentRack.innerHTML = '';
    state.currentReagents.forEach((r, idx) => {
      const btn = document.createElement('button');
      btn.className = 'reagent-btn';

      if (state.triedIndices.has(idx)) {
        btn.disabled = true;
        btn.classList.add(r.correct ? 'used-correct' : 'used-wrong');
      } else if (state.taskFinished || state.busy || state.distinguished) {
        btn.disabled = true;
      }

      let iconHtml = '';
      let formTag = '';
      if (r.form === 'metal') {
        const mc = r.metalColor || '#cbd5e1';
        iconHtml = `
          <div class="mini-jar">
            <div class="mini-jar-cap"></div>
            <div class="mini-jar-body">
              <div class="mini-jar-metal" style="background:linear-gradient(135deg,#f8fafc 0%,${mc} 55%,#475569 100%)"></div>
            </div>
          </div>`;
        formTag = 'металл';
      } else if (r.form === 'suspension') {
        iconHtml = `
          <div class="mini-jar">
            <div class="mini-jar-cap"></div>
            <div class="mini-jar-body">
              <div class="mini-jar-suspension"></div>
            </div>
          </div>`;
        formTag = 'осадок';
      } else {
        iconHtml = `
          <div class="mini-bottle">
            <div class="mini-bottle-neck"></div>
            <div class="mini-bottle-body">
              <div class="mini-bottle-liq" style="background:${r.color}"></div>
              <div class="mini-bottle-lbl"></div>
            </div>
          </div>`;
        formTag = 'р-р';
      }

      const heatHtml = r.heat ? `<span class="heat-chip">🔥t°</span>` : '';
      btn.innerHTML = `
        ${heatHtml}
        <div class="reagent-icon-box">${iconHtml}</div>
        <div class="reagent-formula">${r.formula}</div>
        <div class="reagent-sub">${formTag}</div>
      `;
      btn.addEventListener('click', () => handleReagentPick(idx));
      reagentRack.appendChild(btn);
    });
  }

  function handleReagentPick(idx) {
    if (state.busy || state.taskFinished || state.distinguished || state.triedIndices.has(idx)) return;
    const reagent = state.currentReagents[idx];
    state.busy = true;
    state.triedIndices.add(idx);
    state.lastReagentFormula = reagent.formula;

    resetTubesForCurrentTask();
    renderReagents();
    reactionStrip.classList.add('hidden');
    feedbackOverlay.classList.add('hidden');

    labAnim.pouring = true;
    labAnim.pourProgress = 0;
    labAnim.pourForm = reagent.form || 'liquid';
    labAnim.pourColor = parseColor(reagent.form === 'metal' ? (reagent.metalColor || '#cbd5e1') : reagent.color);
    labAnim.pourFormula = reagent.formula;
    labAnim.heatActive = !!reagent.heat;
    playPourSound(reagent.form === 'metal');

    labAnim.pendingResolve = () => {
      const effLeft = state.leftKey === 'a' ? reagent.effectA : reagent.effectB;
      const effRight = state.rightKey === 'a' ? reagent.effectA : reagent.effectB;
      applyEffectToTube(labAnim.tubeLeft, effLeft, reagent);
      applyEffectToTube(labAnim.tubeRight, effRight, reagent);

      readoutLeft.textContent = effLeft.text;
      readoutRight.textContent = effRight.text;
      reactionStrip.classList.remove('hidden');

      setTimeout(() => evaluateReagent(reagent), 620);
    };
  }

  function evaluateReagent(reagent) {
    state.busy = false;
    const task = state.currentTask;

    if (reagent.correct) {
      state.distinguished = true;
      playTone(620, 0.14, 'triangle', 0.08, 0);
      dockHint.textContent = '✨ Реакция прошла! Теперь перетащите табличку на нужную пробирку';
      dockHint.classList.add('highlight');
      renderNameplates(true);
    } else {
      state.attemptsLeft--;
      window.ChemLabReview?.add('ege24', task.id, `${task.a.display || task.a.formula} и ${task.b.display || task.b.formula}`);
      playWrongSound();
      if (state.attemptsLeft > 0) {
        dockHint.textContent = '⚠️ Не различили! Осталась 1 попытка — выберите другой реактив';
        dockHint.classList.add('highlight');
      } else {
        // Out of 2 attempts -> reveal answer, requeue task!
        failAndRequeue(`Попытки закончились! Нужный реактив: ${task.reagents.find(r => r.correct).formula}`);
      }
    }
    renderReagents();
    updateHUD();
  }

  // ==================== DRAGGABLE & TAPPABLE NAMEPLATES ====================
  let dragInfo = null;

  function getSubstanceClass(sub, cat) {
    if (cat === 'organic') return 'cls-org';
    const f = sub.formula;
    if (f.startsWith('HCl') || f.startsWith('H₂SO₄') || f.startsWith('HNO₃')) return 'cls-acid';
    if (f.includes('OH') || f === 'Al₂O₃' || f === 'MgO') return 'cls-base';
    return 'cls-salt';
  }

  function renderNameplates(keepOrder = false) {
    if (!keepOrder || !state.labelOrder) {
      state.labelOrder = shuffle(['a', 'b']);
    }
    labelsRow.innerHTML = '';
    state.labelOrder.forEach(key => {
      const sub = getSub(key);
      const cls = getSubstanceClass(sub, state.currentTask.category);
      const el = document.createElement('div');
      el.className = `nameplate ${cls}`;
      el.dataset.key = key;
      if (state.selectedLabelKey === key) el.classList.add('selected');
      if (state.assignedLeft === key || state.assignedRight === key) el.classList.add('placed');

      const hasHint = !!sub.hintFormula;
      const isOpen = state.revealedHints.has(key);
      const hintBtnHtml = hasHint
        ? `<button type="button" class="np-hint-btn ${isOpen ? 'open' : ''}" title="Показать формулу">?</button>`
        : '';
      const hintTextHtml = (hasHint && isOpen)
        ? `<div class="np-hint-formula">${sub.hintFormula}</div>`
        : '';

      el.innerHTML = `
        ${hintBtnHtml}
        <div class="np-formula">${sub.display || sub.formula}${hintTextHtml}</div>
        <div class="np-ribbon"></div>
      `;

      const hintBtn = el.querySelector('.np-hint-btn');
      if (hintBtn) {
        hintBtn.addEventListener('pointerdown', (e) => {
          e.stopPropagation();
          e.preventDefault();
          if (state.revealedHints.has(key)) state.revealedHints.delete(key);
          else state.revealedHints.add(key);
          playTone(540, 0.08, 'sine', 0.05, 0);
          renderNameplates(true);
        });
      }

      el.addEventListener('pointerdown', (e) => onLabelPointerDown(e, key, el));
      labelsRow.appendChild(el);
    });
  }

  function hitTestTube(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    if (y < 0 || y > rect.height || x < 0 || x > rect.width) return null;
    return x < rect.width * 0.5 ? 'left' : 'right';
  }

  function onLabelPointerDown(e, key, el) {
    if (state.busy || state.taskFinished) return;
    e.preventDefault();
    if (!state.distinguished) {
      playTone(210, 0.12, 'sawtooth', 0.04, 0);
      dockHint.textContent = '🔒 Сначала выберите правильный реактив, чтобы различить пробирки!';
      dockHint.classList.add('highlight');
      return;
    }

    const startX = e.clientX;
    const startY = e.clientY;
    let moved = false;

    const ghost = el.cloneNode(true);
    ghost.classList.add('drag-ghost');
    ghost.style.width = `${el.offsetWidth}px`;
    ghost.style.left = `${startX}px`;
    ghost.style.top = `${startY}px`;

    const onMove = (ev) => {
      if (!moved && Math.hypot(ev.clientX - startX, ev.clientY - startY) > 6) {
        moved = true;
        document.body.appendChild(ghost);
      }
      if (moved) {
        ghost.style.left = `${ev.clientX}px`;
        ghost.style.top = `${ev.clientY}px`;
        state.hoverTube = hitTestTube(ev.clientX, ev.clientY);
      }
    };

    const onUp = (ev) => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      if (ghost.parentNode) ghost.parentNode.removeChild(ghost);

      const target = moved ? hitTestTube(ev.clientX, ev.clientY) : null;
      state.hoverTube = null;

      if (target) {
        placeLabelOnTube(key, target);
      } else if (!moved) {
        // Tap-to-select mode for phones!
        state.selectedLabelKey = state.selectedLabelKey === key ? null : key;
        renderNameplates(true);
        if (state.selectedLabelKey) {
          const s = getSub(state.selectedLabelKey);
          dockHint.textContent = `Нажмите на пробирку, в которой ${s.display || s.formula}`;
          dockHint.classList.add('highlight');
        }
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  }

  // Allow tapping directly on Left / Right tube when a nameplate is selected!
  canvas.addEventListener('pointerdown', (e) => {
    if (state.busy || state.taskFinished || !state.selectedLabelKey) return;
    const target = hitTestTube(e.clientX, e.clientY);
    if (target) {
      const k = state.selectedLabelKey;
      state.selectedLabelKey = null;
      placeLabelOnTube(k, target);
    }
  });

  function placeLabelOnTube(key, side) {
    if (!state.distinguished) return;
    const otherKey = key === 'a' ? 'b' : 'a';
    if (side === 'left') {
      state.assignedLeft = key;
      state.assignedRight = otherKey;
    } else {
      state.assignedRight = key;
      state.assignedLeft = otherKey;
    }
    state.totalChecks++;

    const isCorrect = (state.assignedLeft === state.leftKey && state.assignedRight === state.rightKey);
    const task = state.currentTask;

    if (isCorrect) {
      state.correctChecks++;
      state.taskFinished = true;
      state.solvedIds.add(task.id);
      state.retryIds.delete(task.id);
      if (state.attemptsLeft === 2 && !state.everMissedIds.has(task.id)) {
        state.firstTryIds.add(task.id);
        window.ChemLabReview?.remove('ege24', task.id);
      }
      playSuccessSound();

      feedbackBox.className = 'feedback-box ok';
      feedbackTitle.textContent = '✅ Верно! Пробирки определены';
      feedbackText.textContent = task.explanation;
      feedbackEq.textContent = task.equations;
      btnNext.textContent = state.queue.length === 0 ? '🏆 Итоги' : 'Далее →';
      feedbackOverlay.classList.remove('hidden');
    } else {
      window.ChemLabReview?.add('ege24', task.id, `${task.a.display || task.a.formula} и ${task.b.display || task.b.formula}`);
      playWrongSound();
      failAndRequeue('❌ Пробирки перепутаны!');
    }

    renderNameplates(true);
    renderReagents();
    updateHUD();
  }

  function failAndRequeue(titleText) {
    const task = state.currentTask;
    state.taskFinished = true;
    state.everMissedIds.add(task.id);
    state.retryIds.add(task.id);
    state.assignedLeft = state.leftKey;
    state.assignedRight = state.rightKey;

    const insertPos = Math.min(state.queue.length, Math.max(2, Math.floor(state.queue.length / 2) + 1));
    state.queue.splice(insertPos, 0, task);

    feedbackBox.className = 'feedback-box err';
    feedbackTitle.textContent = titleText;
    feedbackText.textContent = `Слева: ${getSub(state.leftKey).formula}, справа: ${getSub(state.rightKey).formula}. ${task.explanation}`;
    feedbackEq.textContent = task.equations;
    btnNext.textContent = 'Далее →';
    feedbackOverlay.classList.remove('hidden');
  }

  function showVictory() {
    const acc = state.totalChecks > 0 ? Math.round((state.correctChecks / state.totalChecks) * 100) : 100;
    document.getElementById('vTotal').textContent = state.totalTasks;
    document.getElementById('vFirstTry').textContent = state.firstTryIds.size;
    document.getElementById('vAccuracy').textContent = `${acc}%`;
    victoryModal.classList.remove('hidden');
    playSuccessSound();
  }

  // ==================== 2.5D LAB RENDERER ====================
  function drawScene(dt) {
    labAnim.t += dt;
    if (labAnim.shake > 0) labAnim.shake = Math.max(0, labAnim.shake - dt * 2.4);

    const W = viewW;
    const H = viewH;
    const g = getTubeGeometry();

    ctx.save();
    if (labAnim.shake > 0.01) {
      const mag = labAnim.shake * 8;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    // 1. MESH-style Matte Blue-Gray Plaster Lab Wall
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, '#9fb0c4');
    bgGrad.addColorStop(0.55, '#b2c0d0');
    bgGrad.addColorStop(1, '#c5d0dd');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Subtle soft spotlight glow behind test tubes
    const spotGrad = ctx.createRadialGradient(W * 0.5, H * 0.36, 20, W * 0.5, H * 0.42, Math.max(W, H) * 0.58);
    spotGrad.addColorStop(0, 'rgba(255, 255, 255, 0.32)');
    spotGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = spotGrad;
    ctx.fillRect(0, 0, W, H);

    // Subtle architectural wall seam on right
    const benchY = g.botY - 14;
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.18)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W - 44, 0);
    ctx.lineTo(W - 44, benchY);
    ctx.stroke();

    // 2. 2.5D Light Veined Marble Lab Countertop (MESH style!)
    const marbleGrad = ctx.createLinearGradient(0, benchY, 0, H);
    marbleGrad.addColorStop(0, '#eef2f6');
    marbleGrad.addColorStop(0.55, '#d6dee7');
    marbleGrad.addColorStop(1, '#bfc9d5');
    ctx.fillStyle = marbleGrad;
    ctx.fillRect(0, benchY, W, H - benchY);

    // Subtle marble stone veins
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.16)';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 6; i++) {
      const vx = (W / 6) * i + 20;
      ctx.beginPath();
      ctx.moveTo(vx, benchY + 6);
      ctx.quadraticCurveTo(vx + 45, benchY + 22, vx + 95, benchY + 12 + (i % 2) * 14);
      ctx.stroke();
    }

    // Crisp wall-to-bench shadow seam
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.32)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, benchY); ctx.lineTo(W, benchY); ctx.stroke();

    // 3. 2.5D Chrome Steel Test-Tube Rack with Royal-Blue Clamps (matching reference!)
    const rackPad = g.tubeW * 1.05;
    const rackL = g.leftX - rackPad;
    const rackR = g.rightX + rackPad;
    const barY = g.topY + g.tubeH * 0.30;
    const lowBarY = g.botY - 26;
    const baseTopY = g.botY + 5;

    // Soft cast shadow on marble bench
    ctx.fillStyle = 'rgba(30, 41, 59, 0.18)';
    ctx.beginPath();
    ctx.ellipse(W * 0.5, baseTopY + 10, (rackR - rackL) * 0.56, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Brushed chrome base plate
    const baseGrad = ctx.createLinearGradient(rackL, baseTopY, rackR, baseTopY + 12);
    baseGrad.addColorStop(0, '#cbd5e1');
    baseGrad.addColorStop(0.5, '#f1f5f9');
    baseGrad.addColorStop(1, '#94a3b8');
    ctx.fillStyle = baseGrad;
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(rackL - 10, baseTopY, (rackR - rackL) + 20, 10, 4);
    ctx.fill();
    ctx.stroke();

    // Brushed steel vertical side rods
    drawChromeRod(rackL, barY - 6, 8, baseTopY - barY + 8);
    drawChromeRod(rackR - 8, barY - 6, 8, baseTopY - barY + 8);

    // Horizontal chrome back rail (upper + lower)
    drawChromeHBar(rackL, barY, rackR - rackL, 6);
    drawChromeHBar(rackL, lowBarY, rackR - rackL, 5);

    // Drop target hover glow
    if (state.hoverTube === 'left' || state.selectedLabelKey) {
      drawDropGlow(g.leftX, g.topY + g.tubeH * 0.5, g.tubeW, g.tubeH, state.hoverTube === 'left');
    }
    if (state.hoverTube === 'right' || state.selectedLabelKey) {
      drawDropGlow(g.rightX, g.topY + g.tubeH * 0.5, g.tubeW, g.tubeH, state.hoverTube === 'right');
    }

    // Heat flames under tubes
    if (labAnim.heatActive) {
      drawHeatFlame(g.leftX, g.botY + 8, labAnim.t);
      drawHeatFlame(g.rightX, g.botY + 8, labAnim.t + 1.4);
    }

    // 4. Pouring / Dropping reagent animation
    if (labAnim.pouring) {
      labAnim.pourProgress += dt / 0.88;
      if (labAnim.pourProgress >= 1) {
        labAnim.pouring = false;
        labAnim.pourProgress = 0;
        if (labAnim.pendingResolve) {
          const fn = labAnim.pendingResolve;
          labAnim.pendingResolve = null;
          fn();
        }
      } else {
        drawReagentDelivery(g.leftX, g.topY, labAnim.pourProgress, labAnim.pourForm, labAnim.pourColor, labAnim.pourFormula);
        drawReagentDelivery(g.rightX, g.topY, labAnim.pourProgress, labAnim.pourForm, labAnim.pourColor, labAnim.pourFormula);
      }
    }

    // 5. Update & Draw Mystery Tubes
    if (labAnim.tubeLeft && labAnim.tubeRight) {
      updateTubePhysics(labAnim.tubeLeft, dt);
      updateTubePhysics(labAnim.tubeRight, dt);
      drawTestTube25D(g.leftX, g.topY, g.tubeW, g.tubeH, labAnim.tubeLeft);
      drawTestTube25D(g.rightX, g.topY, g.tubeW, g.tubeH, labAnim.tubeRight);
    }

    // 6. Front Royal-Blue Clamps + Chrome Front Rail (2.5D overlap!)
    drawBlueClamp(g.leftX, barY + 3, g.tubeW);
    drawBlueClamp(g.rightX, barY + 3, g.tubeW);
    drawBlueClamp(g.leftX, lowBarY + 2, g.tubeW);
    drawBlueClamp(g.rightX, lowBarY + 2, g.tubeW);

    // Plaques mounted on upper blue clamps: '?' until identified!
    const leftText = state.assignedLeft ? getSub(state.assignedLeft).formula : '?';
    const rightText = state.assignedRight ? getSub(state.assignedRight).formula : '?';
    drawRackPlaque(g.leftX, barY + 3, leftText, state.assignedLeft ? '#16a34a' : '#2563eb');
    drawRackPlaque(g.rightX, barY + 3, rightText, state.assignedRight ? '#16a34a' : '#2563eb');

    ctx.restore();
  }

  function drawChromeRod(x, y, w, h) {
    const g = ctx.createLinearGradient(x, y, x + w, y);
    g.addColorStop(0, '#94a3b8');
    g.addColorStop(0.35, '#f8fafc');
    g.addColorStop(0.7, '#cbd5e1');
    g.addColorStop(1, '#64748b');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
  }

  function drawChromeHBar(x, y, w, h) {
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, '#f1f5f9');
    g.addColorStop(0.5, '#cbd5e1');
    g.addColorStop(1, '#64748b');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
  }

  function drawBlueClamp(cx, cy, tubeW) {
    const cw = tubeW + 14;
    const g = ctx.createLinearGradient(cx - cw / 2, cy - 5, cx + cw / 2, cy + 5);
    g.addColorStop(0, '#1d4ed8');
    g.addColorStop(0.35, '#60a5fa');
    g.addColorStop(0.65, '#3b82f6');
    g.addColorStop(1, '#1e3a8a');
    ctx.fillStyle = g;
    ctx.strokeStyle = '#1e3a8a';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(cx - cw / 2, cy - 5, cw, 10, 5);
    ctx.fill();
    ctx.stroke();
  }

  function drawDropGlow(cx, cy, w, h, strong) {
    ctx.save();
    ctx.strokeStyle = strong ? 'rgba(217, 119, 6, 0.95)' : 'rgba(2, 132, 199, 0.42)';
    ctx.lineWidth = strong ? 3 : 1.6;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.roundRect(cx - w * 0.72, cy - h * 0.56, w * 1.44, h * 1.12, 16);
    ctx.stroke();
    ctx.restore();
  }

  function drawWoodBlock(x, y, w, h) {
    const g = ctx.createLinearGradient(x, y, x + w, y);
    g.addColorStop(0, '#d8ad80');
    g.addColorStop(0.5, '#ba8a5c');
    g.addColorStop(1, '#94673d');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
  }

  function drawRackPlaque(cx, cy, text, accent) {
    ctx.font = '900 12.5px "Montserrat", "Segoe UI", sans-serif';
    const tw = Math.max(34, ctx.measureText(text).width + 18);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(cx - tw / 2, cy - 11, tw, 22, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, cx, cy + 0.5);
  }

  function drawHeatFlame(cx, cy, t) {
    const flick = Math.sin(t * 16) * 2 + Math.cos(t * 23) * 1.4;
    const gr = ctx.createRadialGradient(cx, cy - 5, 2, cx, cy - 9, 22);
    gr.addColorStop(0, 'rgba(255, 245, 180, 0.95)');
    gr.addColorStop(0.45, 'rgba(249, 115, 22, 0.8)');
    gr.addColorStop(1, 'rgba(249, 115, 22, 0)');
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.ellipse(cx + flick * 0.35, cy - 8, 12, 19 + flick * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawReagentDelivery(targetX, tubeTopY, p, form, color, formula) {
    let alpha = 1;
    if (p < 0.2) alpha = p / 0.2;
    else if (p > 0.82) alpha = (1 - p) / 0.18;

    ctx.save();
    ctx.globalAlpha = alpha;

    if (form === 'metal') {
      // Forceps / tweezers dropping a real metallic chunk into the tube!
      const dropK = Math.max(0, Math.min(1, (p - 0.18) / 0.62));
      const chunkY = tubeTopY - 34 + dropK * 125;
      ctx.fillStyle = rgbaStr(color, 0.98);
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.roundRect(targetX - 7, chunkY - 6, 14, 12, 3);
      ctx.fill();
      ctx.stroke();

      // Forceps above tube
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(targetX + 34, tubeTopY - 62);
      ctx.lineTo(targetX + 6, tubeTopY - 34);
      ctx.moveTo(targetX + 38, tubeTopY - 56);
      ctx.lineTo(targetX - 4, tubeTopY - 30);
      ctx.stroke();
    } else {
      // Tilted tube pouring liquid or thick curdled suspension
      const tilt = p < 0.22 ? -0.25 - (p / 0.22) * 0.55 : (p > 0.82 ? -0.8 + ((p - 0.82) / 0.18) * 0.55 : -0.8);
      if (p >= 0.20 && p <= 0.80) {
        ctx.strokeStyle = form === 'suspension' ? 'rgba(56, 189, 248, 0.92)' : rgbaStr(color, 0.9);
        ctx.lineWidth = form === 'suspension' ? 6 : 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(targetX + 6, tubeTopY - 28);
        ctx.quadraticCurveTo(targetX + 1, tubeTopY + 12, targetX, tubeTopY + 95);
        ctx.stroke();
      }
      ctx.translate(targetX + 30, tubeTopY - 42);
      ctx.rotate(tilt);
      ctx.fillStyle = 'rgba(215, 238, 255, 0.14)';
      ctx.strokeStyle = 'rgba(226, 240, 255, 0.65)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(-11, -34, 22, 52, [3, 3, 11, 11]);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = form === 'suspension' ? 'rgba(14, 165, 233, 0.9)' : rgbaStr(color, 0.85);
      ctx.beginPath();
      ctx.roundRect(-9, -8, 18, 24, [2, 2, 9, 9]);
      ctx.fill();
    }
    ctx.restore();
  }

  function updateTubePhysics(tube, dt) {
    tube.liquidLevel += (tube.targetLevel - tube.liquidLevel) * Math.min(1, dt * 4.5);
    tube.curColor = lerpColor(tube.curColor, tube.targetColor, Math.min(1, dt * 3.2));
    if (tube.flash > 0) tube.flash = Math.max(0, tube.flash - dt * 2.2);

    if (!tube.effect) return;
    tube.effectTime += dt;

    if (tube.effect === 'explosion') {
      tube.sparks.forEach(sp => {
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vy += 320 * dt;
        sp.life -= dt;
      });
      tube.sparks = tube.sparks.filter(sp => sp.life > 0);
      tube.smoke.forEach(sm => {
        sm.x += sm.vx * dt;
        sm.y += sm.vy * dt;
        sm.r += dt * 16;
        sm.life -= dt * 0.72;
      });
      tube.smoke = tube.smoke.filter(sm => sm.life > 0);
    } else if (tube.effect === 'precipitate' || tube.effect === 'color_precipitate' || tube.effect === 'precipitate_gas') {
      tube.precipLevel = Math.min(1, tube.precipLevel + dt * 0.65);
      if (tube.effectTime < 2.2 && tube.particles.length < 44) {
        tube.particles.push({
          x: (Math.random() - 0.5) * 0.78,
          y: Math.random() * 0.45,
          vy: 0.2 + Math.random() * 0.25,
          r: 1.8 + Math.random() * 2.2,
        });
      }
      tube.particles.forEach(pt => { pt.y = Math.min(0.94, pt.y + pt.vy * dt); });
    } else if (tube.effect === 'precipitate_dissolve') {
      if (tube.effectTime < 1.15) tube.precipLevel = Math.min(0.85, tube.effectTime / 1.15 * 0.85);
      else tube.precipLevel = Math.max(0, 0.85 - (tube.effectTime - 1.15) * 0.55);
    } else if (tube.effect === 'dissolve') {
      tube.powderAmount = Math.max(0, tube.powderAmount - dt * 0.58);
    } else if (tube.effect === 'mirror') {
      tube.mirrorAmount = Math.min(1, tube.mirrorAmount + dt * 0.58);
    }

    if (tube.effect === 'gas' || tube.effect === 'color_gas' || tube.effect === 'precipitate_gas') {
      if (Math.random() < 0.65 && tube.bubbles.length < 34) {
        tube.bubbles.push({
          x: (Math.random() - 0.5) * 0.72, y: 0.92,
          vy: 0.44 + Math.random() * 0.42, r: 1.8 + Math.random() * 2.8,
          wob: Math.random() * Math.PI * 2,
        });
      }
      tube.bubbles.forEach(b => {
        b.y -= b.vy * dt;
        b.x += Math.sin(labAnim.t * 8 + b.wob) * 0.004;
      });
      tube.bubbles = tube.bubbles.filter(b => b.y > 0.02);

      if (Math.random() < 0.35 && tube.vapor.length < 16) {
        tube.vapor.push({ x: (Math.random() - 0.5) * 20, y: 0, vy: 26 + Math.random() * 20, r: 7 + Math.random() * 8, life: 1.0 });
      }
      tube.vapor.forEach(v => { v.y -= v.vy * dt; v.r += dt * 9; v.life -= dt * 0.6; });
      tube.vapor = tube.vapor.filter(v => v.life > 0);
    }
  }

  function drawTestTube25D(cx, topY, w, h, tube) {
    const r = w / 2;
    const x = cx - r;
    const botY = topY + h;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x + 2, topY + 6);
    ctx.lineTo(x + 2, botY - r);
    ctx.arc(cx, botY - r, r - 2, Math.PI, 0, true);
    ctx.lineTo(x + w - 2, topY + 6);
    ctx.closePath();
    ctx.clip();

    // Glass inner tint
    const glassBg = ctx.createLinearGradient(x, topY, x + w, topY);
    glassBg.addColorStop(0, 'rgba(255,255,255,0.16)');
    glassBg.addColorStop(0.25, 'rgba(200,225,255,0.04)');
    glassBg.addColorStop(0.75, 'rgba(15,23,42,0.18)');
    glassBg.addColorStop(1, 'rgba(255,255,255,0.12)');
    ctx.fillStyle = glassBg;
    ctx.fillRect(x, topY, w, h);

    // Liquid column
    const liqH = h * tube.liquidLevel;
    const liqTop = botY - liqH;
    if (tube.liquidLevel > 0.02 && tube.curColor.a > 0.02) {
      const liqGrad = ctx.createLinearGradient(x, liqTop, x + w, liqTop);
      liqGrad.addColorStop(0, rgbaStr(tube.curColor, 1.05));
      liqGrad.addColorStop(0.38, rgbaStr(tube.curColor, 0.84));
      liqGrad.addColorStop(0.85, rgbaStr(tube.curColor, 1.15));
      liqGrad.addColorStop(1, rgbaStr(tube.curColor, 0.95));
      ctx.fillStyle = liqGrad;
      ctx.fillRect(x, liqTop, w, liqH + 4);

      ctx.fillStyle = rgbaStr({
        r: Math.min(255, tube.curColor.r + 45),
        g: Math.min(255, tube.curColor.g + 45),
        b: Math.min(255, tube.curColor.b + 45),
        a: Math.min(0.95, tube.curColor.a + 0.22),
      });
      ctx.beginPath();
      ctx.ellipse(cx, liqTop, r - 2, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Dry solid powder mound with granular crystal texture
    if (tube.isPowder && tube.powderAmount > 0.02) {
      const pa = tube.powderAmount;
      ctx.fillStyle = rgbaStr(tube.powderColor, 0.96 * pa);
      ctx.beginPath();
      ctx.moveTo(x + 2, botY);
      ctx.quadraticCurveTo(cx, botY - 40 * pa, x + w - 2, botY);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = `rgba(255,255,255,${0.45 * pa})`;
      for (let i = 0; i < 12; i++) {
        const gx = cx + Math.sin(i * 4.3) * (r * 0.65);
        const gy = botY - 6 - Math.abs(Math.cos(i * 2.9)) * 18 * pa;
        ctx.fillRect(gx, gy, 2.2, 2.2);
      }
    }

    // Metal chunks resting at bottom
    tube.metalChunks.forEach(mc => {
      const mx = cx + mc.x * (r - 6);
      const my = botY - 12 - (1 - mc.y) * 40;
      ctx.fillStyle = rgbaStr(mc.color, 0.98);
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(mx - mc.r, my - mc.r * 0.8, mc.r * 2, mc.r * 1.6, 3);
      ctx.fill();
      ctx.stroke();
    });

    // Precipitate particles + granular mound (with crisp edge for light theme)
    if (tube.precipLevel > 0.01) {
      ctx.fillStyle = rgbaStr(tube.precipColor, 0.96);
      const pH = Math.min(38, h * 0.20) * tube.precipLevel;
      ctx.beginPath();
      ctx.ellipse(cx, botY - pH + 7, r - 3, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(100, 116, 139, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillRect(x, botY - pH + 7, w, pH);

      tube.particles.forEach(pt => {
        const px = cx + pt.x * (r - 6);
        const py = liqTop + pt.y * Math.max(20, liqH);
        ctx.beginPath();
        ctx.arc(px, py, pt.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    }

    // Silver Mirror
    if (tube.mirrorAmount > 0.01) {
      const mGrad = ctx.createLinearGradient(x, liqTop, x + w, botY);
      mGrad.addColorStop(0, `rgba(226,232,240,${0.88 * tube.mirrorAmount})`);
      mGrad.addColorStop(0.3, `rgba(255,255,255,${0.96 * tube.mirrorAmount})`);
      mGrad.addColorStop(0.6, `rgba(148,163,184,${0.88 * tube.mirrorAmount})`);
      mGrad.addColorStop(1, `rgba(248,250,252,${0.94 * tube.mirrorAmount})`);
      ctx.fillStyle = mGrad;
      ctx.fillRect(x, liqTop - 6, w, liqH + 10);
    }

    // Gas bubbles (high contrast on light background!)
    if (tube.bubbles.length > 0) {
      const gCol = (tube.effect === 'color_gas' && tube.smellText.includes('Бурый газ'))
        ? 'rgba(180, 68, 16, 0.9)'
        : 'rgba(51, 65, 85, 0.55)';
      ctx.strokeStyle = gCol;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = 1.2;
      tube.bubbles.forEach(b => {
        ctx.beginPath();
        ctx.arc(cx + b.x * (r - 7), liqTop + b.y * Math.max(20, liqH), b.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    }

    // Cracked glass lines after Na + H2O explosion!
    if (tube.cracked) {
      ctx.strokeStyle = 'rgba(51, 65, 85, 0.72)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(cx, botY - h * 0.45);
      ctx.lineTo(cx - 14, botY - h * 0.58);
      ctx.lineTo(cx - 24, botY - h * 0.52);
      ctx.moveTo(cx, botY - h * 0.45);
      ctx.lineTo(cx + 16, botY - h * 0.36);
      ctx.lineTo(cx + 22, botY - h * 0.24);
      ctx.moveTo(cx, botY - h * 0.45);
      ctx.lineTo(cx + 8, botY - h * 0.64);
      ctx.stroke();
    }

    ctx.restore();

    // Explosion fiery flash + sparks + smoke cloud!
    if (tube.flash > 0.01) {
      const fg = ctx.createRadialGradient(cx, topY + h * 0.4, 4, cx, topY + h * 0.4, w * 1.4);
      fg.addColorStop(0, `rgba(255, 255, 240, ${tube.flash})`);
      fg.addColorStop(0.45, `rgba(249, 115, 22, ${tube.flash * 0.85})`);
      fg.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(cx, topY + h * 0.4, w * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
    tube.smoke.forEach(sm => {
      ctx.fillStyle = `rgba(100, 116, 139, ${(sm.life * 0.52).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(cx + sm.x, topY + sm.y, sm.r, 0, Math.PI * 2);
      ctx.fill();
    });
    tube.sparks.forEach(sp => {
      ctx.fillStyle = sp.col;
      ctx.beginPath();
      ctx.arc(cx + sp.x, topY + 25 + sp.y, sp.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Vapor above rim
    if (tube.vapor.length > 0) {
      const isBrown = tube.smellText.includes('Бурый газ');
      tube.vapor.forEach(v => {
        ctx.fillStyle = isBrown
          ? `rgba(194, 65, 12, ${(v.life * 0.48).toFixed(3)})`
          : `rgba(148, 163, 184, ${(v.life * 0.32).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(cx + v.x, topY - 4 + v.y, v.r, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // Smell badge
    if (tube.smellText && tube.effectTime > 0.25) {
      ctx.font = '700 11px "Segoe UI", sans-serif';
      const bw = Math.max(96, ctx.measureText(tube.smellText).width + 24);
      ctx.fillStyle = '#fffbeb';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(cx - bw / 2, topY - 30, bw, 22, 999);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#92400e';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('💨 ' + tube.smellText, cx, topY - 19);
    }

    // Outer Glass Outline + 2.5D Rim + Specular Highlight (crisp on light lab!)
    ctx.strokeStyle = 'rgba(71, 85, 105, 0.56)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(x, topY + 6);
    ctx.lineTo(x, botY - r);
    ctx.arc(cx, botY - r, r, Math.PI, 0, true);
    ctx.lineTo(x + w, topY + 6);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(71, 85, 105, 0.68)';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.beginPath();
    ctx.ellipse(cx, topY + 6, r + 1.5, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const specGrad = ctx.createLinearGradient(0, topY + 14, 0, botY - 16);
    specGrad.addColorStop(0, 'rgba(255,255,255,0.85)');
    specGrad.addColorStop(0.5, 'rgba(255,255,255,0.35)');
    specGrad.addColorStop(1, 'rgba(255,255,255,0.08)');
    ctx.fillStyle = specGrad;
    ctx.beginPath();
    ctx.roundRect(x + 7, topY + 14, 6.5, h - 36, 4);
    ctx.fill();
  }

  let lastTs = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    drawScene(dt);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  // ==================== UI CONTROLS ====================
  document.querySelectorAll('#modeSelect .seg-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#modeSelect .seg-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.mode = btn.dataset.mode;
    });
  });

  document.querySelectorAll('#countSelect .seg-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#countSelect .seg-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.countMode = btn.dataset.count;
    });
  });

  btnStartGame.addEventListener('click', startNewSession);
  btnNext.addEventListener('click', loadNextTask);
  btnPlayAgain.addEventListener('click', startNewSession);
  btnSettings.addEventListener('click', () => settingsModal.classList.remove('hidden'));
  btnCloseSettings.addEventListener('click', () => {
    if (state.gameStarted) settingsModal.classList.add('hidden');
    else window.location.href = '../../index.html';
  });
  btnVictorySettings.addEventListener('click', () => {
    victoryModal.classList.add('hidden');
    settingsModal.classList.remove('hidden');
  });
  btnSound.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    btnSound.textContent = soundEnabled ? '🔊' : '🔇';
  });

  // ==================== ERROR REPORT -> GOOGLE SHEETS ====================
  let selectedReason = 'Ошибка в химической реакции';

  document.querySelectorAll('#reportReasons .reason-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#reportReasons .reason-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      selectedReason = btn.dataset.reason;
    });
  });

  function openReportModal() {
    if (!state.currentTask) return;
    const t = state.currentTask;
    const subA = `${t.a.display || t.a.formula} (${t.a.formula})`;
    const subB = `${t.b.display || t.b.formula} (${t.b.formula})`;
    const reag = state.lastReagentFormula || 'ещё не выбран';
    reportContext.textContent = `Задание ${t.id}: ${subA} / ${subB} · Реактив: ${reag}`;
    reportComment.value = '';
    reportStatus.classList.add('hidden');
    btnSendReport.disabled = false;
    btnSendReport.textContent = '📨 Отправить';
    reportModal.classList.remove('hidden');
  }

  btnReport.addEventListener('click', openReportModal);
  btnReportInline.addEventListener('click', openReportModal);
  btnCloseReport.addEventListener('click', () => reportModal.classList.add('hidden'));

  btnSendReport.addEventListener('click', async () => {
    if (!state.currentTask) return;
    const t = state.currentTask;
    const payload = {
      timestamp: new Date().toISOString(),
      taskId: t.id,
      category: t.category === 'organic' ? 'Органика' : 'Неорганика',
      substanceA: `${t.a.display || t.a.formula} (${t.a.formula})`,
      substanceB: `${t.b.display || t.b.formula} (${t.b.formula})`,
      lastReagent: state.lastReagentFormula || '—',
      reason: selectedReason,
      comment: reportComment.value.trim(),
    };

    btnSendReport.disabled = true;
    btnSendReport.textContent = 'Отправка...';

    // Always save a local backup copy
    try {
      const saved = JSON.parse(localStorage.getItem('ege24_error_reports') || '[]');
      saved.push(payload);
      localStorage.setItem('ege24_error_reports', JSON.stringify(saved));
    } catch (_) {}

    if (GOOGLE_SHEETS_WEBHOOK_URL) {
      try {
        await fetch(GOOGLE_SHEETS_WEBHOOK_URL, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(payload),
        });
        reportStatus.textContent = '✅ Отправлено в Google Таблицу! Спасибо за помощь!';
      } catch (err) {
        reportStatus.textContent = '✅ Сохранено локально (проверьте интернет или URL таблицы).';
      }
    } else {
      reportStatus.textContent = '✅ Отчёт сохранён! Подключите URL Google Таблицы в game.js для автоотправки.';
    }

    reportStatus.classList.remove('hidden');
    btnSendReport.textContent = '✓ Готово';
    setTimeout(() => reportModal.classList.add('hidden'), 1350);
  });

  // Auto-start Review Mode if opened from «Нужно повторить»
  const revParams = window.ChemLabReview?.getUrlParams();
  if (revParams && revParams.isReview) {
    const backLink = document.querySelector('a.back-btn');
    if (backLink) backLink.href = '../review/index.html';
    const ids = revParams.taskId ? [String(revParams.taskId)] : window.ChemLabReview.getGameIds('ege24');
    const pool = window.EGE24_TASKS.filter(t => ids.includes(String(t.id)));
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
    // Render glossy green hearts immediately on initial load
    updateHUD();
  }
})();
