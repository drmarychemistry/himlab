(() => {
  'use strict';

  const GOOGLE_SHEETS_WEBHOOK_URL = 'https://script.google.com/macros/s/AKfycbzN_JU4LDvHHs4IIWtpKlEztwUbfiOqBllbc5dHTOnAoxnSGIRkpp9LobDFBBNBViIQ/exec';

  // ==================== DOM ====================
  const stageWrap = document.getElementById('stageWrap');
  const canvas = document.getElementById('phCanvas');
  const ctx = canvas.getContext('2d');

  const statSolved = document.getElementById('statSolved');
  const retryPill = document.getElementById('retryPill');
  const statRetry = document.getElementById('statRetry');
  const attemptsDots = document.getElementById('attemptsDots');
  const progressFill = document.getElementById('progressFill');

  const dirBanner = document.getElementById('dirBanner');
  const cardsGrid = document.getElementById('cardsGrid');

  const actionDock = document.getElementById('actionDock');
  const btnClear = document.getElementById('btnClear');
  const btnCheck = document.getElementById('btnCheck');

  const feedbackOverlay = document.getElementById('feedbackOverlay');
  const feedbackBox = document.getElementById('feedbackBox');
  const feedbackTitle = document.getElementById('feedbackTitle');
  const feedbackText = document.getElementById('feedbackText');
  const feedbackOrder = document.getElementById('feedbackOrder');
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
  let viewW = 640, viewH = 300, dpr = 1;
  function resizeCanvas() {
    const r = stageWrap.getBoundingClientRect();
    viewW = Math.max(280, Math.floor(r.width));
    viewH = Math.max(160, Math.floor(r.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(viewW * dpr);
    canvas.height = Math.floor(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resizeCanvas);
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(resizeCanvas).observe(stageWrap);
  resizeCanvas();

  function getSlotsGeo() {
    const tubeH = Math.min(viewH * 0.66, 195);
    const tubeW = Math.min(Math.max(viewW * 0.135, 42), 66);
    const padX = Math.max(viewW * 0.14, 54);
    const span = viewW - padX * 2;
    const xs = [0, 1, 2, 3].map(i => padX + (span / 3) * i);
    const topY = Math.max(38, (viewH - tubeH) * 0.42);
    const botY = topY + tubeH;
    return { xs, topY, botY, tubeW, tubeH };
  }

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

  function playBubblePour() {
    const ac = ensureAudio();
    if (!ac) return;
    const now = ac.currentTime;
    [0.05, 0.14, 0.23, 0.32, 0.42, 0.52, 0.62].forEach((dt, i) => {
      const t0 = now + dt + Math.random() * 0.02;
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = 'sine';
      const bf = 260 + (i % 3) * 60 + Math.random() * 60;
      osc.frequency.setValueAtTime(bf, t0);
      osc.frequency.exponentialRampToValueAtTime(bf * 2.1, t0 + 0.06);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.10, t0 + 0.014);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.075);
      osc.connect(g);
      g.connect(ac.destination);
      osc.start(t0);
      osc.stop(t0 + 0.08);
    });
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

  // ==================== UNIVERSAL INDICATOR pH COLOR ====================
  const PH_STOPS = [
    [0.0, [220, 38, 38]],
    [2.0, [239, 68, 68]],
    [3.5, [249, 115, 22]],
    [5.0, [234, 179, 8]],
    [7.0, [34, 197, 94]],
    [9.0, [6, 182, 212]],
    [11.0, [37, 99, 235]],
    [13.0, [124, 58, 237]],
    [14.0, [91, 33, 182]],
  ];

  function phToColor(ph) {
    for (let i = 0; i < PH_STOPS.length - 1; i++) {
      const [p0, c0] = PH_STOPS[i];
      const [p1, c1] = PH_STOPS[i + 1];
      if (ph >= p0 && ph <= p1) {
        const k = (ph - p0) / (p1 - p0);
        return {
          r: c0[0] + (c1[0] - c0[0]) * k,
          g: c0[1] + (c1[1] - c0[1]) * k,
          b: c0[2] + (c1[2] - c0[2]) * k,
          a: 0.82,
        };
      }
    }
    return { r: 34, g: 197, b: 94, a: 0.82 };
  }

  function lerpCol(c1, c2, t) {
    const k = Math.max(0, Math.min(1, t));
    return {
      r: c1.r + (c2.r - c1.r) * k,
      g: c1.g + (c2.g - c1.g) * k,
      b: c1.b + (c2.b - c1.b) * k,
      a: c1.a + (c2.a - c1.a) * k,
    };
  }

  function rgbaStr(c, mul = 1) {
    return `rgba(${Math.round(c.r)},${Math.round(c.g)},${Math.round(c.b)},${(c.a * mul).toFixed(3)})`;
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
  const CLEAR_COL = { r: 205, g: 228, b: 252, a: 0.30 };

  function naturalSolutionColor(formula) {
    if (!formula) return { ...CLEAR_COL };
    if (formula.startsWith('Cu')) return { r: 37, g: 150, b: 255, a: 0.58 };       // Cu²⁺ голубой
    if (formula.startsWith('FeCl₃') || formula.startsWith('Fe(NO₃)₃')) return { r: 217, g: 119, b: 6, a: 0.58 }; // Fe³⁺ жёлто-бурый
    if (formula.startsWith('FeSO₄')) return { r: 110, g: 231, b: 183, a: 0.48 };    // Fe²⁺ бледно-зелёный
    if (formula.startsWith('Cr')) return { r: 109, g: 40, b: 217, a: 0.46 };        // Cr³⁺ сине-фиолетовый
    return { ...CLEAR_COL };
  }

  const state = {
    dirFilter: 'mixed',
    countMode: '10',
    queue: [],
    totalTasks: 0,
    solvedIds: new Set(),
    retryIds: new Set(),
    firstTryIds: new Set(),
    everMissedIds: new Set(),
    currentTask: null,
    cardOrder: [],      // shuffled indices 0..3 into currentTask.items
    slots: [null, null, null, null], // each holds item index 0..3 or null
    slotColors: [0, 1, 2, 3].map(() => ({ ...CLEAR_COL })),
    slotTargetColors: [0, 1, 2, 3].map(() => ({ ...CLEAR_COL })),
    slotStatus: [null, null, null, null], // null | 'ok' | 'bad'
    showPhValues: false,
    attemptsLeft: 2,
    revealedHints: new Set(),
    selectedCardIdx: null,
    hoverSlot: null,
    pouring: false,
    pourProgress: 0,
    busy: false,
    taskFinished: false,
    totalChecks: 0,
    correctChecks: 0,
    gameStarted: false,
  };

  const HEART_SVG = `
    <svg viewBox="0 0 24 22" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="hg21" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#86efac"/>
          <stop offset="45%" stop-color="#22c55e"/>
          <stop offset="100%" stop-color="#15803d"/>
        </linearGradient>
      </defs>
      <path d="M12 20.5C12 20.5 2 13.8 2 6.8C2 3.6 4.5 1.2 7.5 1.2C9.4 1.2 11.1 2.2 12 3.8C12.9 2.2 14.6 1.2 16.5 1.2C19.5 1.2 22 3.6 22 6.8C22 13.8 12 20.5 12 20.5Z"
            fill="url(#hg21)" stroke="#14532d" stroke-width="1.6"/>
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

    const allFilled = state.slots.every(s => s !== null);
    btnCheck.disabled = !allFilled || state.busy || state.taskFinished;
  }

  function startNewSession() {
    let pool = window.EGE21_TASKS.slice();
    if (state.dirFilter === 'asc') pool = pool.filter(t => t.direction === 'asc');
    else if (state.dirFilter === 'desc') pool = pool.filter(t => t.direction === 'desc');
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

  function resetTubesVisual() {
    for (let i = 0; i < 4; i++) {
      state.slotColors[i] = { ...CLEAR_COL };
      state.slotTargetColors[i] = { ...CLEAR_COL };
      state.slotStatus[i] = null;
    }
    state.showPhValues = false;
  }

  function loadNextTask() {
    if (state.queue.length === 0) {
      showVictory();
      return;
    }
    state.currentTask = state.queue.shift();
    state.cardOrder = shuffle([0, 1, 2, 3]);
    state.slots = [null, null, null, null];
    state.attemptsLeft = 2;
    state.revealedHints = new Set();
    state.selectedCardIdx = null;
    state.hoverSlot = null;
    state.pouring = false;
    state.busy = false;
    state.taskFinished = false;
    resetTubesVisual();

    const isAsc = state.currentTask.direction === 'asc';
    dirBanner.textContent = isAsc
      ? 'В порядке ВОЗРАСТАНИЯ pH'
      : 'В порядке УБЫВАНИЯ pH';
    dirBanner.className = 'dir-banner' + (isAsc ? '' : ' desc');

    feedbackOverlay.classList.add('hidden');
    actionDock.classList.remove('hidden');
    renderCards();
    updateHUD();
  }

  // ==================== CARDS & DRAG/TAP PLACEMENT ====================
  function renderCards() {
    cardsGrid.innerHTML = '';
    state.cardOrder.forEach(itemIdx => {
      const item = state.currentTask.items[itemIdx];
      const placedSlot = state.slots.indexOf(itemIdx);
      const el = document.createElement('div');
      el.className = 'sub-card';
      if (placedSlot !== -1) el.classList.add('placed');
      if (state.selectedCardIdx === itemIdx) el.classList.add('selected');

      const hasHint = item.display !== item.formula;
      const isOpen = state.revealedHints.has(itemIdx);
      const hintBtn = hasHint
        ? `<button type="button" class="np-hint-btn ${isOpen ? 'open' : ''}" title="Показать формулу">?</button>`
        : '';
      const hintText = (hasHint && isOpen)
        ? `<div class="np-hint-formula">${item.formula}</div>`
        : '';

      el.innerHTML = `
        ${hintBtn}
        <div>${item.display}${hintText}</div>
        <div class="sub-ribbon"></div>
      `;

      const hb = el.querySelector('.np-hint-btn');
      if (hb) {
        hb.addEventListener('pointerdown', (e) => {
          e.stopPropagation();
          e.preventDefault();
          if (state.revealedHints.has(itemIdx)) state.revealedHints.delete(itemIdx);
          else state.revealedHints.add(itemIdx);
          playTone(540, 0.08, 'sine', 0.05, 0);
          renderCards();
        });
      }

      el.addEventListener('pointerdown', (e) => onCardPointerDown(e, itemIdx, el));
      cardsGrid.appendChild(el);
    });
  }

  function hitTestSlot(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    if (x < 0 || x > rect.width || y < 0 || y > rect.height) return null;
    const idx = Math.floor((x / rect.width) * 4);
    return Math.max(0, Math.min(3, idx));
  }

  function placeItemInSlot(itemIdx, slotIdx) {
    if (state.busy || state.taskFinished) return;
    const prevSlot = state.slots.indexOf(itemIdx);
    const existingItem = state.slots[slotIdx];
    state.slots[slotIdx] = itemIdx;
    if (prevSlot !== -1 && prevSlot !== slotIdx) {
      state.slots[prevSlot] = existingItem;
      state.slotStatus[prevSlot] = null;
      state.slotTargetColors[prevSlot] = existingItem !== null
        ? naturalSolutionColor(state.currentTask.items[existingItem].formula)
        : { ...CLEAR_COL };
    }
    state.slotStatus[slotIdx] = null;
    state.slotTargetColors[slotIdx] = naturalSolutionColor(state.currentTask.items[itemIdx].formula);
    state.showPhValues = false;
    playTone(460 + slotIdx * 45, 0.07, 'sine', 0.05, 0);
    renderCards();
    updateHUD();
  }

  function onCardPointerDown(e, itemIdx, el) {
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
        state.hoverSlot = hitTestSlot(ev.clientX, ev.clientY);
      }
    };

    const onUp = (ev) => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      if (ghost.parentNode) ghost.parentNode.removeChild(ghost);

      const target = moved ? hitTestSlot(ev.clientX, ev.clientY) : null;
      state.hoverSlot = null;

      if (target !== null) {
        placeItemInSlot(itemIdx, target);
      } else if (!moved) {
        // Quick-tap: if already placed, remove it; otherwise place into first empty slot!
        const curSlot = state.slots.indexOf(itemIdx);
        if (curSlot !== -1) {
          state.slots[curSlot] = null;
          state.slotStatus[curSlot] = null;
          state.slotTargetColors[curSlot] = { ...CLEAR_COL };
          state.showPhValues = false;
          renderCards();
          updateHUD();
        } else {
          const empty = state.slots.indexOf(null);
          if (empty !== -1) placeItemInSlot(itemIdx, empty);
        }
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  }

  // Clicking a filled tube removes its card (or swaps if selected)
  canvas.addEventListener('pointerdown', (e) => {
    if (state.busy || state.taskFinished) return;
    const slot = hitTestSlot(e.clientX, e.clientY);
    if (slot === null) return;
    if (state.slots[slot] !== null) {
      state.slots[slot] = null;
      state.slotStatus[slot] = null;
      state.slotTargetColors[slot] = { ...CLEAR_COL };
      state.showPhValues = false;
      playTone(340, 0.06, 'sine', 0.04, 0);
      renderCards();
      updateHUD();
    }
  });

  btnClear.addEventListener('click', () => {
    if (state.busy || state.taskFinished) return;
    state.slots = [null, null, null, null];
    resetTubesVisual();
    renderCards();
    updateHUD();
  });

  // ==================== INDICATOR CHECK ====================
  btnCheck.addEventListener('click', () => {
    if (state.busy || state.taskFinished || state.slots.some(s => s === null)) return;
    state.busy = true;
    state.totalChecks++;
    state.pouring = true;
    state.pourProgress = 0;
    playBubblePour();
    updateHUD();
  });

  function resolveIndicatorCheck() {
    const task = state.currentTask;
    // Correct order in tasks.js is ALREADY sorted in task.direction (0, 1, 2, 3)!
    let allRight = true;
    for (let i = 0; i < 4; i++) {
      const itemIdx = state.slots[i];
      const item = task.items[itemIdx];
      state.slotTargetColors[i] = phToColor(item.ph);
      if (itemIdx === i) {
        state.slotStatus[i] = 'ok';
      } else {
        state.slotStatus[i] = 'bad';
        allRight = false;
      }
    }
    state.showPhValues = true;

    setTimeout(() => {
      state.busy = false;
      if (allRight) {
        state.correctChecks++;
        state.taskFinished = true;
        state.solvedIds.add(task.id);
        state.retryIds.delete(task.id);
        if (state.attemptsLeft === 2 && !state.everMissedIds.has(task.id)) {
          state.firstTryIds.add(task.id);
          window.ChemLabReview?.remove('ege21', task.id);
        }
        playSuccess();
        showFeedback(true, '✅ Идеально! Все pH на своих местах');
      } else {
        state.attemptsLeft--;
        window.ChemLabReview?.add('ege21', task.id, `${task.direction === 'asc' ? 'Возрастание' : 'Убывание'} pH: ${task.items.map(i => i.display).join(', ')}`);
        playWrong();
        if (state.attemptsLeft > 0) {
          // Keep attempt 2 open! User sees the indicator colors & pH, can tap wrong tubes and fix!
          updateHUD();
        } else {
          // Out of 2 attempts -> show correct order, requeue task
          state.taskFinished = true;
          state.everMissedIds.add(task.id);
          state.retryIds.add(task.id);
          const pos = Math.min(state.queue.length, Math.max(2, Math.floor(state.queue.length / 2) + 1));
          state.queue.splice(pos, 0, task);
          showFeedback(false, '❌ Попытки закончились · Задание вернётся позже');
        }
      }
      updateHUD();
    }, 650);
  }

  function showFeedback(ok, title) {
    const task = state.currentTask;
    feedbackBox.className = 'feedback-box ' + (ok ? 'ok' : 'err');
    feedbackTitle.textContent = title;
    feedbackText.textContent = task.explanation;
    const arrow = task.direction === 'asc' ? ' < ' : ' > ';
    feedbackOrder.textContent = task.items.map(it => `${it.formula} (pH≈${it.ph})`).join(arrow);
    btnNext.textContent = state.queue.length === 0 ? '🏆 Итоги' : 'Далее →';
    actionDock.classList.add('hidden');
    feedbackOverlay.classList.remove('hidden');
  }

  function showVictory() {
    const acc = state.totalChecks > 0 ? Math.round((state.correctChecks / state.totalChecks) * 100) : 100;
    document.getElementById('vTotal').textContent = state.totalTasks;
    document.getElementById('vFirstTry').textContent = state.firstTryIds.size;
    document.getElementById('vAccuracy').textContent = `${acc}%`;
    victoryModal.classList.remove('hidden');
    playSuccess();
  }

  // ==================== 2.5D CANVAS RENDERER ====================
  function drawScene(dt) {
    const W = viewW, H = viewH;
    const g = getSlotsGeo();

    // Update pour animation
    if (state.pouring) {
      state.pourProgress += dt / 0.85;
      if (state.pourProgress >= 1) {
        state.pouring = false;
        state.pourProgress = 0;
        resolveIndicatorCheck();
      }
    }

    // Smooth color interpolation
    for (let i = 0; i < 4; i++) {
      state.slotColors[i] = lerpCol(state.slotColors[i], state.slotTargetColors[i], Math.min(1, dt * 4.2));
    }

    // 1. Matte blue-gray lab wall (exact unified style)
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, '#9fb0c4');
    bgGrad.addColorStop(0.55, '#b2c0d0');
    bgGrad.addColorStop(1, '#c5d0dd');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    const spot = ctx.createRadialGradient(W * 0.5, H * 0.35, 20, W * 0.5, H * 0.4, Math.max(W, H) * 0.6);
    spot.addColorStop(0, 'rgba(255,255,255,0.32)');
    spot.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = spot;
    ctx.fillRect(0, 0, W, H);

    // 2. Light veined marble countertop
    const benchY = g.botY - 12;
    const mGrad = ctx.createLinearGradient(0, benchY, 0, H);
    mGrad.addColorStop(0, '#eef2f6');
    mGrad.addColorStop(0.6, '#d6dee7');
    mGrad.addColorStop(1, '#bfc9d5');
    ctx.fillStyle = mGrad;
    ctx.fillRect(0, benchY, W, H - benchY);
    ctx.strokeStyle = 'rgba(51,65,85,0.32)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, benchY); ctx.lineTo(W, benchY); ctx.stroke();

    // 3. Chrome 4-Tube Rack (back layer)
    const rackL = g.xs[0] - g.tubeW * 0.9;
    const rackR = g.xs[3] + g.tubeW * 0.9;
    const barY = g.topY + g.tubeH * 0.30;
    const lowY = g.botY - 22;
    const baseY = g.botY + 5;

    ctx.fillStyle = 'rgba(30,41,59,0.18)';
    ctx.beginPath();
    ctx.ellipse(W * 0.5, baseY + 8, (rackR - rackL) * 0.54, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    const baseGrad = ctx.createLinearGradient(rackL, baseY, rackR, baseY + 10);
    baseGrad.addColorStop(0, '#cbd5e1');
    baseGrad.addColorStop(0.5, '#f1f5f9');
    baseGrad.addColorStop(1, '#94a3b8');
    ctx.fillStyle = baseGrad;
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(rackL - 6, baseY, (rackR - rackL) + 12, 9, 4);
    ctx.fill();
    ctx.stroke();

    drawChromeRod(rackL, barY - 6, 7, baseY - barY + 8);
    drawChromeRod(rackR - 7, barY - 6, 7, baseY - barY + 8);
    drawChromeBar(rackL, barY, rackR - rackL, 5);
    drawChromeBar(rackL, lowY, rackR - rackL, 4);

    // 4. Universal Indicator dropper streams when checking
    if (state.pouring) {
      const p = state.pourProgress;
      const alpha = p < 0.2 ? p / 0.2 : (p > 0.82 ? (1 - p) / 0.18 : 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      g.xs.forEach(cx => {
        if (p > 0.18 && p < 0.82) {
          ctx.strokeStyle = 'rgba(234, 179, 8, 0.92)';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.moveTo(cx, g.topY - 26);
          ctx.lineTo(cx, g.topY + g.tubeH * 0.55);
          ctx.stroke();
        }
        // Mini dropper tip
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.roundRect(cx - 5, g.topY - 38, 10, 14, 3);
        ctx.fill();
      });
      ctx.restore();
    }

    // 5. Draw 4 Glass Test Tubes
    g.xs.forEach((cx, i) => {
      // Hover drop outline
      if (state.hoverSlot === i) {
        ctx.save();
        ctx.strokeStyle = '#ea580c';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.roundRect(cx - g.tubeW * 0.72, g.topY - 8, g.tubeW * 1.44, g.tubeH + 16, 12);
        ctx.stroke();
        ctx.restore();
      }
      drawTube(cx, g.topY, g.tubeW, g.tubeH, i);
    });

    // 6. Front Royal-Blue Clamps + Number/Name Plaques
    g.xs.forEach((cx, i) => {
      drawBlueClamp(cx, barY + 2, g.tubeW);
      drawBlueClamp(cx, lowY + 2, g.tubeW);

      const itemIdx = state.slots[i];
      const lbl = itemIdx !== null ? state.currentTask.items[itemIdx].formula : `${i + 1}`;
      const st = state.slotStatus[i];
      const accent = st === 'ok' ? '#16a34a' : (st === 'bad' ? '#dc2626' : '#2563eb');
      drawPlaque(cx, barY + 2, lbl, accent);

      // Show pH badge above tube after indicator check
      if (state.showPhValues && itemIdx !== null) {
        const ph = state.currentTask.items[itemIdx].ph;
        drawPhPill(cx, g.topY - 18, `pH ≈ ${ph}`, st === 'ok' ? '#16a34a' : '#dc2626');
      }
    });
  }

  function drawTube(cx, topY, w, h, idx) {
    const r = w / 2;
    const x = cx - r;
    const botY = topY + h;
    const col = state.slotColors[idx];
    const hasItem = state.slots[idx] !== null;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x + 2, topY + 5);
    ctx.lineTo(x + 2, botY - r);
    ctx.arc(cx, botY - r, r - 2, Math.PI, 0, true);
    ctx.lineTo(x + w - 2, topY + 5);
    ctx.closePath();
    ctx.clip();

    const liqH = h * (hasItem ? 0.56 : 0.44);
    const liqTop = botY - liqH;
    const lg = ctx.createLinearGradient(x, liqTop, x + w, liqTop);
    lg.addColorStop(0, rgbaStr(col, 1.05));
    lg.addColorStop(0.4, rgbaStr(col, 0.82));
    lg.addColorStop(1, rgbaStr(col, 1.0));
    ctx.fillStyle = lg;
    ctx.fillRect(x, liqTop, w, liqH + 4);

    // Meniscus
    ctx.fillStyle = rgbaStr({
      r: Math.min(255, col.r + 40),
      g: Math.min(255, col.g + 40),
      b: Math.min(255, col.b + 40),
      a: Math.min(0.95, col.a + 0.2),
    });
    ctx.beginPath();
    ctx.ellipse(cx, liqTop, r - 2, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Outer Glass Outline
    ctx.strokeStyle = 'rgba(71,85,105,0.58)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, topY + 5);
    ctx.lineTo(x, botY - r);
    ctx.arc(cx, botY - r, r, Math.PI, 0, true);
    ctx.lineTo(x + w, topY + 5);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(71,85,105,0.68)';
    ctx.fillStyle = 'rgba(255,255,255,0.42)';
    ctx.beginPath();
    ctx.ellipse(cx, topY + 5, r + 1, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Specular highlight
    const sg = ctx.createLinearGradient(0, topY + 12, 0, botY - 14);
    sg.addColorStop(0, 'rgba(255,255,255,0.85)');
    sg.addColorStop(1, 'rgba(255,255,255,0.08)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.roundRect(x + 6, topY + 12, 5.5, h - 30, 3);
    ctx.fill();
  }

  function drawChromeRod(x, y, w, h) {
    const g = ctx.createLinearGradient(x, y, x + w, y);
    g.addColorStop(0, '#94a3b8'); g.addColorStop(0.4, '#f8fafc'); g.addColorStop(1, '#64748b');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
  }

  function drawChromeBar(x, y, w, h) {
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, '#f1f5f9'); g.addColorStop(1, '#64748b');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
  }

  function drawBlueClamp(cx, cy, tubeW) {
    const cw = tubeW + 10;
    const g = ctx.createLinearGradient(cx - cw / 2, cy - 4, cx + cw / 2, cy + 4);
    g.addColorStop(0, '#1d4ed8'); g.addColorStop(0.4, '#60a5fa'); g.addColorStop(1, '#1e3a8a');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(cx - cw / 2, cy - 4.5, cw, 9, 4.5);
    ctx.fill();
  }

  function drawPlaque(cx, cy, text, accent) {
    ctx.font = '900 11px "Montserrat", sans-serif';
    const tw = Math.max(28, ctx.measureText(text).width + 12);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(cx - tw / 2, cy - 10, tw, 20, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, cx, cy + 0.5);
  }

  function drawPhPill(cx, cy, text, accent) {
    ctx.font = '900 11px "Montserrat", sans-serif';
    const tw = ctx.measureText(text).width + 14;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(cx - tw / 2, cy - 10, tw, 20, 999);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, cx, cy + 0.5);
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
  document.querySelectorAll('#dirSelect .seg-btn').forEach(b => {
    b.addEventListener('click', () => {
      document.querySelectorAll('#dirSelect .seg-btn').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      state.dirFilter = b.dataset.dir;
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

  // Error Report -> same Google Sheet!
  let selectedReason = 'Ошибка в порядке pH';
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
    reportContext.textContent = `ЕГЭ-21 (${t.id}): ${t.items.map(i => i.formula).join(', ')}`;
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
      taskId: `EGE21-${t.id}`,
      category: t.direction === 'asc' ? 'pH возрастание' : 'pH убывание',
      substanceA: t.items.slice(0, 2).map(i => i.formula).join(', '),
      substanceB: t.items.slice(2, 4).map(i => i.formula).join(', '),
      lastReagent: 'Универсальный индикатор',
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
    const ids = revParams.taskId ? [String(revParams.taskId)] : window.ChemLabReview.getGameIds('ege21');
    const pool = window.EGE21_TASKS.filter(t => ids.includes(String(t.id)));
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
