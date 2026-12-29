(() => {
  'use strict';

  const GOOGLE_SHEETS_WEBHOOK_URL = 'https://script.google.com/macros/s/AKfycbzN_JU4LDvHHs4IIWtpKlEztwUbfiOqBllbc5dHTOnAoxnSGIRkpp9LobDFBBNBViIQ/exec';

  const stageWrap = document.getElementById('stageWrap');
  const canvas = document.getElementById('lab25Canvas');
  const ctx = canvas.getContext('2d');

  const statSolved = document.getElementById('statSolved');
  const retryPill = document.getElementById('retryPill');
  const statRetry = document.getElementById('statRetry');
  const attemptsDots = document.getElementById('attemptsDots');
  const progressFill = document.getElementById('progressFill');

  const promptCard = document.getElementById('promptCard');
  const liveCaption = document.getElementById('liveCaption');
  const toolsDock = document.getElementById('toolsDock');
  const toolsGrid = document.getElementById('toolsGrid');

  const feedbackDock = document.getElementById('feedbackDock');
  const feedbackBox = document.getElementById('feedbackBox');
  const feedbackTitle = document.getElementById('feedbackTitle');
  const feedbackText = document.getElementById('feedbackText');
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

  // ==================== CANVAS RESIZE ====================
  let viewW = 760, viewH = 340, dpr = 1;
  function resizeCanvas() {
    const r = stageWrap.getBoundingClientRect();
    viewW = Math.max(300, Math.floor(r.width));
    viewH = Math.max(190, Math.floor(r.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(viewW * dpr);
    canvas.height = Math.floor(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resizeCanvas);
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(resizeCanvas).observe(stageWrap);
  resizeCanvas();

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
    osc.connect(g); g.connect(ac.destination);
    osc.start(now); osc.stop(now + dur + 0.02);
  }

  function playGlug() {
    const ac = ensureAudio();
    if (!ac) return;
    const now = ac.currentTime;
    [0.08, 0.24, 0.42, 0.62, 0.82].forEach((dt, i) => {
      const t0 = now + dt;
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = 'sine';
      const bf = 260 + (i % 3) * 55;
      osc.frequency.setValueAtTime(bf, t0);
      osc.frequency.exponentialRampToValueAtTime(bf * 2.1, t0 + 0.065);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.09, t0 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.08);
      osc.connect(g); g.connect(ac.destination);
      osc.start(t0); osc.stop(t0 + 0.085);
    });
  }

  function playMagnetClick() {
    [0.35, 0.48, 0.62, 0.74, 0.88, 1.02].forEach((d, i) => {
      playTone(900 + i * 95, 0.05, 'triangle', 0.06, d);
    });
  }

  function playSplashBoom() {
    const ac = ensureAudio();
    if (!ac) return;
    const dur = 0.65;
    const buf = ac.createBuffer(1, Math.floor(ac.sampleRate * dur), ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ac.sampleRate * 0.2));
    const src = ac.createBufferSource(); src.buffer = buf;
    const g = ac.createGain(); g.gain.value = 0.24;
    src.connect(g); g.connect(ac.destination); src.start();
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
    currentTools: [],
    triedIndices: new Set(),
    attemptsLeft: 2,
    busy: false,
    taskFinished: false,
    totalClicks: 0,
    correctClicks: 0,
    gameStarted: false,
    // 2.5D experiment animation state
    t: 0,
    shake: 0,
    activeToolId: null,
    activeToolCorrect: false,
    animProgress: 0, // 0..1 while running
    animDone: false,
    lastToolLabel: '',
  };

  const IRON_FILINGS = Array.from({ length: 28 }, (_, i) => ({
    sx: -64 + (i / 27) * 128 + Math.sin(i * 4.3) * 6,
    sy: -8 - (i % 5) * 6,
    pole: i % 2 === 0 ? -1 : 1,
    delay: (i % 9) * 0.055,
    ox: ((i * 7) % 17) - 8,
    oy: ((i * 5) % 11) - 3,
    rot: (i * 0.7) % 3.14,
  }));

  const HEART_SVG = `
    <svg viewBox="0 0 24 22" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="hg25" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#86efac"/>
          <stop offset="45%" stop-color="#22c55e"/>
          <stop offset="100%" stop-color="#15803d"/>
        </linearGradient>
      </defs>
      <path d="M12 20.5C12 20.5 2 13.8 2 6.8C2 3.6 4.5 1.2 7.5 1.2C9.4 1.2 11.1 2.2 12 3.8C12.9 2.2 14.6 1.2 16.5 1.2C19.5 1.2 22 3.6 22 6.8C22 13.8 12 20.5 12 20.5Z"
            fill="url(#hg25)" stroke="#14532d" stroke-width="1.6"/>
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
  }

  function startNewSession() {
    let pool = window.EGE25_TASKS.slice();
    if (state.mode !== 'all') pool = pool.filter(t => t.group === state.mode);
    pool = shuffle(pool);

    state.queue = pool;
    state.totalTasks = pool.length;
    state.solvedIds = new Set();
    state.retryIds = new Set();
    state.firstTryIds = new Set();
    state.everMissedIds = new Set();
    state.totalClicks = 0;
    state.correctClicks = 0;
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
    state.currentTools = shuffle(state.currentTask.tools);
    state.triedIndices = new Set();
    state.attemptsLeft = 2;
    state.busy = false;
    state.taskFinished = false;
    state.activeToolId = null;
    state.activeToolCorrect = false;
    state.animProgress = 0;
    state.animDone = false;
    state.shake = 0;
    state.lastToolLabel = '';

    promptCard.textContent = state.currentTask.title;
    liveCaption.classList.add('hidden');
    feedbackDock.classList.add('hidden');
    toolsDock.classList.remove('hidden');

    renderTools();
    updateHUD();
  }

  // Crisp custom 2.5D SVG illustrations of REAL lab & industrial equipment (no silly emojis!)
  function getToolSvg(id) {
    const map = {
      // --- ЛАБОРАТОРИЯ ---
      magnet: `<svg viewBox="0 0 48 44"><path d="M12 36 V18 A12 12 0 0 1 36 18 V36" fill="none" stroke="#dc2626" stroke-width="7.5" stroke-linecap="butt"/><path d="M12 28 V36" stroke="#cbd5e1" stroke-width="7.5"/><path d="M36 28 V36" stroke="#cbd5e1" stroke-width="7.5"/><path d="M24 6 A12 12 0 0 1 36 18 V28" fill="none" stroke="#2563eb" stroke-width="7.5"/><text x="12" y="34.5" font-size="6.5" font-weight="900" fill="#1e293b" text-anchor="middle">N</text><text x="36" y="34.5" font-size="6.5" font-weight="900" fill="#1e293b" text-anchor="middle">S</text></svg>`,

      filter: `<svg viewBox="0 0 48 44"><rect x="13" y="26" width="22" height="15" rx="2.5" fill="#e0f2fe" stroke="#334155" stroke-width="2"/><rect x="14.5" y="33" width="19" height="7" rx="1.5" fill="#38bdf8" opacity="0.65"/><polygon points="10,6 38,6 26.5,21 26.5,29 21.5,29 21.5,21" fill="#ffffff" stroke="#334155" stroke-width="2" stroke-linejoin="round"/><polygon points="14,7.5 34,7.5 24,19.5" fill="#fef3c7" stroke="#d97706" stroke-width="1.3"/><circle cx="24" cy="31.5" r="2" fill="#0284c7"/></svg>`,

      sep_funnel: `<svg viewBox="0 0 48 44"><path d="M14,5 H34 L27,26 V39 H21 V26 Z" fill="#ffffff" stroke="#334155" stroke-width="2" stroke-linejoin="round"/><polygon points="16.2,9 31.8,9 29.8,15.5 18.2,15.5" fill="#facc15"/><polygon points="18.2,15.5 29.8,15.5 26.8,25 21.2,25" fill="#38bdf8"/><line x1="18" y1="15.5" x2="30" y2="15.5" stroke="#ffffff" stroke-width="1.2"/><rect x="16" y="30" width="16" height="4.2" rx="2" fill="#dc2626"/><circle cx="24" cy="32.1" r="2.2" fill="#991b1b"/><rect x="20" y="2" width="8" height="3.5" rx="1" fill="#64748b"/></svg>`,

      distill: `<svg viewBox="0 0 48 44"><circle cx="13" cy="29" r="9" fill="#e0f2fe" stroke="#334155" stroke-width="1.9"/><path d="M5,30 A8,8 0 0 0 21,30 Z" fill="#38bdf8" opacity="0.75"/><rect x="10.5" y="10" width="5" height="11" fill="#ffffff" stroke="#334155" stroke-width="1.7"/><line x1="13" y1="5" x2="13" y2="17" stroke="#dc2626" stroke-width="1.8"/><line x1="15.5" y1="13" x2="37" y2="23" stroke="#334155" stroke-width="2.4"/><line x1="19" y1="14.6" x2="33" y2="21.2" stroke="#38bdf8" stroke-width="6.5" opacity="0.55"/><rect x="33" y="26" width="11" height="14" rx="2" fill="#e0f2fe" stroke="#334155" stroke-width="1.8"/><rect x="34.5" y="33" width="8" height="6" rx="1" fill="#38bdf8"/><path d="M10,41 Q13,34 16,41 Z" fill="#f97316"/></svg>`,

      evaporate: `<svg viewBox="0 0 48 44"><path d="M11,17 A13,11 0 0 0 37,17 Z" fill="#ffffff" stroke="#334155" stroke-width="2"/><path d="M14,17 A10,7 0 0 0 34,17 Z" fill="#38bdf8" opacity="0.65"/><line x1="12" y1="26" x2="36" y2="26" stroke="#475569" stroke-width="2.4"/><line x1="15" y1="26" x2="11" y2="41" stroke="#475569" stroke-width="2.4"/><line x1="33" y1="26" x2="37" y2="41" stroke="#475569" stroke-width="2.4"/><path d="M24,28 Q29,34 24,41 Q19,34 24,28 Z" fill="#f97316"/><path d="M24,32 Q26.5,35.5 24,39.5 Q21.5,35.5 24,32 Z" fill="#fde047"/><path d="M19,12 Q17,7 20,4 M25,11 Q23,6 26,3 M30,12 Q28,7 31,4" fill="none" stroke="#94a3b8" stroke-width="1.7" stroke-linecap="round"/></svg>`,

      tube_up: `<svg viewBox="0 0 48 44"><rect x="17" y="4" width="14" height="30" rx="7" fill="#e0f2fe" stroke="#334155" stroke-width="2"/><rect x="17" y="24" width="14" height="10" fill="#e0f2fe" stroke="none"/><line x1="17" y1="24" x2="17" y2="34" stroke="#334155" stroke-width="2"/><line x1="31" y1="24" x2="31" y2="34" stroke="#334155" stroke-width="2"/><line x1="16" y1="34" x2="32" y2="34" stroke="#334155" stroke-width="2"/><path d="M24,39 V16 M19.5,20.5 L24,15 L28.5,20.5" fill="none" stroke="#0284c7" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,

      tube_down: `<svg viewBox="0 0 48 44"><rect x="17" y="10" width="14" height="30" rx="7" fill="#ecfccb" stroke="#334155" stroke-width="2"/><rect x="17" y="10" width="14" height="10" fill="#ecfccb" stroke="none"/><line x1="17" y1="10" x2="17" y2="20" stroke="#334155" stroke-width="2"/><line x1="31" y1="10" x2="31" y2="20" stroke="#334155" stroke-width="2"/><line x1="16" y1="10" x2="32" y2="10" stroke="#334155" stroke-width="2"/><path d="M24,5 V28 M19.5,23.5 L24,29 L28.5,23.5" fill="none" stroke="#65a30d" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,

      over_water: `<svg viewBox="0 0 48 44"><rect x="6" y="24" width="36" height="16" rx="2.5" fill="#bae6fd" stroke="#334155" stroke-width="2"/><rect x="17" y="6" width="14" height="24" rx="6" fill="#ffffff" stroke="#334155" stroke-width="2"/><rect x="18.5" y="18" width="11" height="12" fill="#38bdf8" opacity="0.6"/><circle cx="22" cy="24" r="1.8" fill="#ffffff"/><circle cx="26" cy="21" r="1.5" fill="#ffffff"/><path d="M6,36 H22 V27" fill="none" stroke="#475569" stroke-width="2.2"/></svg>`,

      acid_to_water: `<svg viewBox="0 0 48 44"><rect x="7" y="22" width="18" height="18" rx="2.5" fill="#e0f2fe" stroke="#334155" stroke-width="2"/><rect x="8.5" y="29" width="15" height="9.5" rx="1.5" fill="#38bdf8" opacity="0.7"/><g transform="translate(33,15) rotate(-36)"><rect x="-7" y="-9" width="14" height="16" rx="2" fill="#fef9c3" stroke="#334155" stroke-width="1.8"/><rect x="-5.5" y="-1" width="11" height="7" fill="#facc15"/></g><path d="M23,13 Q17,18 16,29" fill="none" stroke="#eab308" stroke-width="2.6" stroke-linecap="round"/></svg>`,

      water_to_acid: `<svg viewBox="0 0 48 44"><rect x="7" y="22" width="18" height="18" rx="2.5" fill="#fef9c3" stroke="#334155" stroke-width="2"/><rect x="8.5" y="29" width="15" height="9.5" rx="1.5" fill="#facc15"/><g transform="translate(33,15) rotate(-36)"><rect x="-7" y="-9" width="14" height="16" rx="2" fill="#e0f2fe" stroke="#334155" stroke-width="1.8"/><rect x="-5.5" y="-1" width="11" height="7" fill="#38bdf8"/></g><path d="M23,13 Q17,18 16,29" fill="none" stroke="#0284c7" stroke-width="2.6" stroke-linecap="round"/></svg>`,

      lamp_cap: `<svg viewBox="0 0 48 44"><polygon points="12,40 16,24 32,24 36,40" fill="#dbeafe" stroke="#334155" stroke-width="2" stroke-linejoin="round"/><rect x="20" y="20" width="8" height="4" fill="#64748b"/><path d="M17,17 V10 A7,7 0 0 1 31,10 V17 Z" fill="#475569" stroke="#1e293b" stroke-width="1.8"/><circle cx="24" cy="5" r="2.2" fill="#94a3b8"/></svg>`,

      blow_out: `<svg viewBox="0 0 48 44"><path d="M6,16 H22 A3,3 0 1 0 19,13 M6,22 H26 A3,3 0 1 1 23,25 M6,28 H19" fill="none" stroke="#38bdf8" stroke-width="2.4" stroke-linecap="round"/><path d="M33,12 Q42,20 35,34 Q27,24 33,12 Z" fill="#f97316"/><path d="M34,19 Q38,24 34.5,31 Q30.5,25 34,19 Z" fill="#fde047"/></svg>`,

      water_pour: `<svg viewBox="0 0 48 44"><g transform="translate(30,15) rotate(-38)"><rect x="-8" y="-10" width="16" height="18" rx="2.5" fill="#e0f2fe" stroke="#334155" stroke-width="2"/><rect x="-6.5" y="-2" width="13" height="8.5" fill="#38bdf8"/></g><path d="M19,14 Q13,22 14,38" fill="none" stroke="#0284c7" stroke-width="3.2" stroke-linecap="round"/><ellipse cx="14" cy="39" rx="7" ry="2.2" fill="#38bdf8" opacity="0.7"/></svg>`,

      // --- ПРОМЫШЛЕННОСТЬ ---
      contact: `<svg viewBox="0 0 48 44"><rect x="13" y="6" width="22" height="33" rx="6" fill="#dbeafe" stroke="#334155" stroke-width="2"/><line x1="15" y1="15" x2="33" y2="15" stroke="#2563eb" stroke-width="3" stroke-dasharray="3 2"/><line x1="15" y1="23" x2="33" y2="23" stroke="#2563eb" stroke-width="3" stroke-dasharray="3 2"/><line x1="15" y1="31" x2="33" y2="31" stroke="#2563eb" stroke-width="3" stroke-dasharray="3 2"/></svg>`,

      furnace: `<svg viewBox="0 0 48 44"><rect x="12" y="7" width="24" height="32" rx="5" fill="#ffedd5" stroke="#334155" stroke-width="2"/><rect x="14" y="23" width="20" height="14" rx="2" fill="#f97316"/><circle cx="19" cy="18" r="2.2" fill="#ea580c"/><circle cx="25" cy="15" r="2.4" fill="#ea580c"/><circle cx="29" cy="19" r="2" fill="#ea580c"/></svg>`,

      absorber: `<svg viewBox="0 0 48 44"><rect x="15" y="5" width="18" height="34" rx="5" fill="#dcfce7" stroke="#334155" stroke-width="2"/><path d="M18,12 H30 M19,17 L21,21 M24,17 L24,22 M29,17 L27,21" stroke="#16a34a" stroke-width="2" stroke-linecap="round"/><rect x="17" y="27" width="14" height="10" fill="#22c55e" opacity="0.55"/></svg>`,

      blast: `<svg viewBox="0 0 48 44"><polygon points="18,6 30,6 35,30 32,39 16,39 13,30" fill="#e2e8f0" stroke="#334155" stroke-width="2" stroke-linejoin="round"/><polygon points="16,28 32,28 30,37 18,37" fill="#ef4444"/><path d="M24,26 Q28,31 24,36 Q20,31 24,26 Z" fill="#fde047"/></svg>`,

      rectify: `<svg viewBox="0 0 48 44"><rect x="16" y="4" width="16" height="36" rx="5" fill="#f1f5f9" stroke="#334155" stroke-width="2"/><rect x="18" y="9" width="12" height="7" fill="#facc15"/><rect x="18" y="19" width="12" height="7" fill="#fb923c"/><rect x="18" y="29" width="12" height="9" fill="#475569"/><line x1="32" y1="12" x2="40" y2="12" stroke="#334155" stroke-width="2"/><line x1="32" y1="22" x2="40" y2="22" stroke="#334155" stroke-width="2"/><line x1="32" y1="33" x2="40" y2="33" stroke="#334155" stroke-width="2"/></svg>`,

      electrolyzer: `<svg viewBox="0 0 48 44"><rect x="7" y="16" width="34" height="23" rx="3" fill="#e0f2fe" stroke="#334155" stroke-width="2"/><rect x="9" y="24" width="30" height="13" fill="#38bdf8" opacity="0.55"/><rect x="14" y="9" width="5" height="22" rx="1" fill="#334155"/><rect x="29" y="9" width="5" height="22" rx="1" fill="#334155"/><text x="16.5" y="7" font-size="8" font-weight="900" fill="#dc2626" text-anchor="middle">+</text><text x="31.5" y="7" font-size="9" font-weight="900" fill="#2563eb" text-anchor="middle">−</text></svg>`,

      hydro: `<svg viewBox="0 0 48 44"><rect x="7" y="16" width="34" height="23" rx="3" fill="#dbeafe" stroke="#334155" stroke-width="2"/><rect x="9" y="22" width="30" height="15" fill="#60a5fa" opacity="0.6"/><rect x="15" y="10" width="4" height="20" fill="#475569"/><rect x="29" y="10" width="4" height="20" fill="#475569"/><circle cx="31" cy="19" r="2" fill="#ffffff"/><circle cx="34" cy="15" r="1.8" fill="#ffffff"/></svg>`,

      cracking: `<svg viewBox="0 0 48 44"><circle cx="9" cy="22" r="4.5" fill="#3b82f6"/><circle cx="19" cy="22" r="4.5" fill="#3b82f6"/><circle cx="30" cy="22" r="4.5" fill="#10b981"/><circle cx="40" cy="22" r="4.5" fill="#10b981"/><line x1="13.5" y1="22" x2="14.5" y2="22" stroke="#334155" stroke-width="2.4"/><line x1="34.5" y1="20.5" x2="35.5" y2="20.5" stroke="#334155" stroke-width="2"/><line x1="34.5" y1="23.5" x2="35.5" y2="23.5" stroke="#334155" stroke-width="2"/><line x1="24.5" y1="9" x2="24.5" y2="35" stroke="#dc2626" stroke-width="2.2" stroke-dasharray="3 2.5"/></svg>`,

      reforming: `<svg viewBox="0 0 48 44"><polygon points="24,6 37,14 37,30 24,38 11,30 11,14" fill="#eff6ff" stroke="#2563eb" stroke-width="2.6"/><circle cx="24" cy="22" r="7.5" fill="none" stroke="#2563eb" stroke-width="2.2"/></svg>`,

      // --- РЕАКТИВЫ, ГАЗЫ, ПОЛИМЕРЫ ---
      conc_h2so4: `<svg viewBox="0 0 48 44"><path d="M18,7 H30 V13 L35,19 V38 A3,3 0 0 1 32,41 H16 A3,3 0 0 1 13,38 V19 L18,13 Z" fill="#fef9c3" stroke="#334155" stroke-width="2"/><rect x="15" y="25" width="18" height="14" rx="1.5" fill="#facc15"/><rect x="17" y="4" width="14" height="3.5" rx="1" fill="#dc2626"/></svg>`,
      h2so4: `<svg viewBox="0 0 48 44"><path d="M18,7 H30 V13 L35,19 V38 A3,3 0 0 1 32,41 H16 A3,3 0 0 1 13,38 V19 L18,13 Z" fill="#fef9c3" stroke="#334155" stroke-width="2"/><rect x="15" y="25" width="18" height="14" rx="1.5" fill="#facc15"/><rect x="17" y="4" width="14" height="3.5" rx="1" fill="#dc2626"/></svg>`,
      alkali: `<svg viewBox="0 0 48 44"><path d="M18,7 H30 V13 L35,19 V38 A3,3 0 0 1 32,41 H16 A3,3 0 0 1 13,38 V19 L18,13 Z" fill="#e0f2fe" stroke="#334155" stroke-width="2"/><rect x="15" y="25" width="18" height="14" rx="1.5" fill="#38bdf8" opacity="0.6"/><rect x="17" y="4" width="14" height="3.5" rx="1" fill="#2563eb"/></svg>`,
      naoh: `<svg viewBox="0 0 48 44"><path d="M18,7 H30 V13 L35,19 V38 A3,3 0 0 1 32,41 H16 A3,3 0 0 1 13,38 V19 L18,13 Z" fill="#e0f2fe" stroke="#334155" stroke-width="2"/><rect x="15" y="25" width="18" height="14" rx="1.5" fill="#38bdf8" opacity="0.6"/><rect x="17" y="4" width="14" height="3.5" rx="1" fill="#2563eb"/></svg>`,
      hcl: `<svg viewBox="0 0 48 44"><path d="M18,7 H30 V13 L35,19 V38 A3,3 0 0 1 32,41 H16 A3,3 0 0 1 13,38 V19 L18,13 Z" fill="#f0fdf4" stroke="#334155" stroke-width="2"/><rect x="15" y="25" width="18" height="14" rx="1.5" fill="#86efac" opacity="0.7"/><rect x="17" y="4" width="14" height="3.5" rx="1" fill="#16a34a"/></svg>`,
      sand: `<svg viewBox="0 0 48 44"><path d="M6,37 Q24,14 42,37 Z" fill="#fde68a" stroke="#b45309" stroke-width="2"/><circle cx="18" cy="31" r="1.6" fill="#b45309"/><circle cx="25" cy="26" r="1.6" fill="#b45309"/><circle cx="30" cy="32" r="1.6" fill="#b45309"/></svg>`,
      sulfur: `<svg viewBox="0 0 48 44"><path d="M6,37 Q24,13 42,37 Z" fill="#facc15" stroke="#a16207" stroke-width="2"/><circle cx="20" cy="30" r="1.8" fill="#ca8a04"/><circle cx="27" cy="26" r="1.8" fill="#ca8a04"/></svg>`,
      salt: `<svg viewBox="0 0 48 44"><rect x="12" y="22" width="11" height="11" fill="#ffffff" stroke="#64748b" stroke-width="1.8"/><rect x="25" y="24" width="10" height="10" fill="#f8fafc" stroke="#64748b" stroke-width="1.8"/><rect x="18" y="12" width="11" height="11" fill="#ffffff" stroke="#64748b" stroke-width="1.8"/></svg>`,
      nacl: `<svg viewBox="0 0 48 44"><rect x="12" y="22" width="11" height="11" fill="#ffffff" stroke="#64748b" stroke-width="1.8"/><rect x="25" y="24" width="10" height="10" fill="#f8fafc" stroke="#64748b" stroke-width="1.8"/><rect x="18" y="12" width="11" height="11" fill="#ffffff" stroke="#64748b" stroke-width="1.8"/></svg>`,
      cuso4: `<svg viewBox="0 0 48 44"><polygon points="10,36 22,12 36,36" fill="#38bdf8" stroke="#0369a1" stroke-width="2" stroke-linejoin="round"/><polygon points="22,36 31,18 40,36" fill="#0284c7" stroke="#0c4a6e" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
      nahco3: `<svg viewBox="0 0 48 44"><path d="M8,36 Q24,15 40,36 Z" fill="#ffffff" stroke="#64748b" stroke-width="2"/><circle cx="20" cy="30" r="1.4" fill="#94a3b8"/><circle cx="28" cy="29" r="1.4" fill="#94a3b8"/></svg>`,
      na2co3: `<svg viewBox="0 0 48 44"><path d="M8,36 Q24,15 40,36 Z" fill="#f1f5f9" stroke="#475569" stroke-width="2"/><circle cx="24" cy="27" r="1.6" fill="#64748b"/></svg>`,
      nh4no3: `<svg viewBox="0 0 48 44"><circle cx="16" cy="31" r="5" fill="#ffffff" stroke="#64748b" stroke-width="1.8"/><circle cx="26" cy="32" r="5" fill="#f8fafc" stroke="#64748b" stroke-width="1.8"/><circle cx="33" cy="26" r="4.5" fill="#ffffff" stroke="#64748b" stroke-width="1.8"/><circle cx="22" cy="22" r="5" fill="#ffffff" stroke="#64748b" stroke-width="1.8"/></svg>`,
      nh4cl: `<svg viewBox="0 0 48 44"><path d="M8,36 Q24,15 40,36 Z" fill="#ffffff" stroke="#475569" stroke-width="2"/></svg>`,
      acetylene: `<svg viewBox="0 0 48 44"><rect x="16" y="10" width="16" height="30" rx="6" fill="#f8fafc" stroke="#334155" stroke-width="2"/><rect x="20" y="5" width="8" height="5" fill="#dc2626"/><rect x="16" y="21" width="16" height="6" fill="#ef4444"/></svg>`,
      co2: `<svg viewBox="0 0 48 44"><rect x="16" y="10" width="16" height="30" rx="6" fill="#334155" stroke="#0f172a" stroke-width="2"/><rect x="20" y="5" width="8" height="5" fill="#64748b"/><rect x="16" y="21" width="16" height="5" fill="#facc15"/></svg>`,
      helium: `<svg viewBox="0 0 48 44"><rect x="16" y="10" width="16" height="30" rx="6" fill="#b45309" stroke="#451a03" stroke-width="2"/><rect x="20" y="5" width="8" height="5" fill="#64748b"/></svg>`,
      ammonia: `<svg viewBox="0 0 48 44"><rect x="16" y="10" width="16" height="30" rx="6" fill="#facc15" stroke="#713f12" stroke-width="2"/><rect x="20" y="5" width="8" height="5" fill="#334155"/></svg>`,

      // --- DISTINCT POLYMER MONOMERS & FIBERS ---
      pvc: `<svg viewBox="0 0 48 44"><line x1="15" y1="22" x2="31" y2="22" stroke="#1e293b" stroke-width="2.4"/><line x1="15" y1="26" x2="31" y2="26" stroke="#1e293b" stroke-width="2.4"/><line x1="31" y1="22" x2="31" y2="10" stroke="#1e293b" stroke-width="2.2"/><circle cx="14" cy="24" r="6" fill="#334155"/><circle cx="31" cy="24" r="6" fill="#334155"/><circle cx="31" cy="10" r="6" fill="#22c55e" stroke="#15803d" stroke-width="1.4"/><text x="31" y="12.5" font-size="7" font-weight="900" fill="#ffffff" text-anchor="middle">Cl</text></svg>`,
      ethane: `<svg viewBox="0 0 48 44"><line x1="15" y1="24" x2="31" y2="24" stroke="#1e293b" stroke-width="3"/><line x1="31" y1="24" x2="31" y2="11" stroke="#1e293b" stroke-width="2.2"/><circle cx="14" cy="24" r="6" fill="#64748b"/><circle cx="31" cy="24" r="6" fill="#64748b"/><circle cx="31" cy="11" r="5.5" fill="#22c55e"/><text x="31" y="13.5" font-size="6.8" font-weight="900" fill="#ffffff" text-anchor="middle">Cl</text></svg>`,
      ethene: `<svg viewBox="0 0 48 44"><line x1="14" y1="20" x2="34" y2="20" stroke="#1e293b" stroke-width="2.4"/><line x1="14" y1="24" x2="34" y2="24" stroke="#1e293b" stroke-width="2.4"/><circle cx="14" cy="22" r="6.5" fill="#2563eb"/><circle cx="34" cy="22" r="6.5" fill="#2563eb"/></svg>`,
      propene: `<svg viewBox="0 0 48 44"><line x1="10" y1="24" x2="24" y2="24" stroke="#1e293b" stroke-width="2.2"/><line x1="10" y1="28" x2="24" y2="28" stroke="#1e293b" stroke-width="2.2"/><line x1="24" y1="26" x2="37" y2="16" stroke="#1e293b" stroke-width="2.5"/><circle cx="10" cy="26" r="5.5" fill="#2563eb"/><circle cx="24" cy="26" r="5.5" fill="#2563eb"/><circle cx="37" cy="16" r="5.5" fill="#f97316"/></svg>`,
      isoprene: `<svg viewBox="0 0 48 44"><line x1="7" y1="26" x2="18" y2="26" stroke="#1e293b" stroke-width="2"/><line x1="7" y1="30" x2="18" y2="30" stroke="#1e293b" stroke-width="2"/><line x1="18" y1="28" x2="30" y2="28" stroke="#1e293b" stroke-width="2.2"/><line x1="30" y1="26" x2="41" y2="26" stroke="#1e293b" stroke-width="2"/><line x1="30" y1="30" x2="41" y2="30" stroke="#1e293b" stroke-width="2"/><line x1="18" y1="28" x2="18" y2="13" stroke="#1e293b" stroke-width="2.2"/><circle cx="7" cy="28" r="4.5" fill="#334155"/><circle cx="18" cy="28" r="4.5" fill="#334155"/><circle cx="30" cy="28" r="4.5" fill="#334155"/><circle cx="41" cy="28" r="4.5" fill="#334155"/><circle cx="18" cy="13" r="5" fill="#f97316"/></svg>`,
      butadiene: `<svg viewBox="0 0 48 44"><line x1="7" y1="20" x2="18" y2="20" stroke="#1e293b" stroke-width="2"/><line x1="7" y1="24" x2="18" y2="24" stroke="#1e293b" stroke-width="2"/><line x1="18" y1="22" x2="30" y2="22" stroke="#1e293b" stroke-width="2.2"/><line x1="30" y1="20" x2="41" y2="20" stroke="#1e293b" stroke-width="2"/><line x1="30" y1="24" x2="41" y2="24" stroke="#1e293b" stroke-width="2"/><circle cx="7" cy="22" r="4.5" fill="#334155"/><circle cx="18" cy="22" r="4.5" fill="#334155"/><circle cx="30" cy="22" r="4.5" fill="#334155"/><circle cx="41" cy="22" r="4.5" fill="#334155"/></svg>`,
      styrene: `<svg viewBox="0 0 48 44"><polygon points="16,11 25,16 25,27 16,32 7,27 7,16" fill="#eff6ff" stroke="#2563eb" stroke-width="2.2"/><circle cx="16" cy="21.5" r="4.5" fill="none" stroke="#2563eb" stroke-width="1.6"/><line x1="25" y1="21.5" x2="33" y2="21.5" stroke="#1e293b" stroke-width="2.2"/><line x1="33" y1="19.5" x2="42" y2="14" stroke="#1e293b" stroke-width="1.8"/><line x1="34.5" y1="22.5" x2="43.5" y2="17" stroke="#1e293b" stroke-width="1.8"/><circle cx="33" cy="21.5" r="3.5" fill="#334155"/><circle cx="42" cy="15.5" r="3.5" fill="#334155"/></svg>`,
      isobutane: `<svg viewBox="0 0 48 44"><line x1="24" y1="24" x2="24" y2="10" stroke="#475569" stroke-width="2.5"/><line x1="24" y1="24" x2="11" y2="33" stroke="#475569" stroke-width="2.5"/><line x1="24" y1="24" x2="37" y2="33" stroke="#475569" stroke-width="2.5"/><circle cx="24" cy="24" r="5" fill="#64748b"/><circle cx="24" cy="10" r="4.5" fill="#94a3b8"/><circle cx="11" cy="33" r="4.5" fill="#94a3b8"/><circle cx="37" cy="33" r="4.5" fill="#94a3b8"/></svg>`,
      teflon: `<svg viewBox="0 0 48 44"><line x1="16" y1="20" x2="32" y2="20" stroke="#1e293b" stroke-width="2.2"/><line x1="16" y1="24" x2="32" y2="24" stroke="#1e293b" stroke-width="2.2"/><line x1="16" y1="9" x2="16" y2="35" stroke="#1e293b" stroke-width="2"/><line x1="32" y1="9" x2="32" y2="35" stroke="#1e293b" stroke-width="2"/><circle cx="16" cy="22" r="5" fill="#334155"/><circle cx="32" cy="22" r="5" fill="#334155"/><circle cx="16" cy="9" r="5" fill="#06b6d4"/><circle cx="16" cy="35" r="5" fill="#06b6d4"/><circle cx="32" cy="9" r="5" fill="#06b6d4"/><circle cx="32" cy="35" r="5" fill="#06b6d4"/><text x="16" y="11.5" font-size="6.8" font-weight="900" fill="#fff" text-anchor="middle">F</text><text x="32" y="11.5" font-size="6.8" font-weight="900" fill="#fff" text-anchor="middle">F</text></svg>`,
      viscose: `<svg viewBox="0 0 48 44"><rect x="14" y="10" width="20" height="24" rx="2" fill="#38bdf8" stroke="#0369a1" stroke-width="2"/><rect x="10" y="7" width="28" height="4" rx="2" fill="#92400e"/><rect x="10" y="33" width="28" height="4" rx="2" fill="#92400e"/><line x1="15" y1="16" x2="33" y2="16" stroke="#bae6fd" stroke-width="2"/><line x1="15" y1="22" x2="33" y2="22" stroke="#bae6fd" stroke-width="2"/><line x1="15" y1="28" x2="33" y2="28" stroke="#bae6fd" stroke-width="2"/></svg>`,
      kapron: `<svg viewBox="0 0 48 44"><circle cx="24" cy="22" r="14" fill="#c084fc" stroke="#6b21a8" stroke-width="2"/><path d="M12,18 Q24,10 36,18 M12,26 Q24,34 36,26 M16,12 Q24,22 16,32 M32,12 Q24,22 32,32" fill="none" stroke="#ffffff" stroke-width="1.8"/></svg>`,
      wool: `<svg viewBox="0 0 48 44"><circle cx="17" cy="22" r="8" fill="#fef3c7" stroke="#b45309" stroke-width="1.8"/><circle cx="27" cy="18" r="9" fill="#fef3c7" stroke="#b45309" stroke-width="1.8"/><circle cx="32" cy="26" r="8" fill="#fef3c7" stroke="#b45309" stroke-width="1.8"/><circle cx="22" cy="28" r="8" fill="#fef3c7" stroke="#b45309" stroke-width="1.8"/></svg>`,
      cotton: `<svg viewBox="0 0 48 44"><circle cx="18" cy="19" r="7.5" fill="#ffffff" stroke="#64748b" stroke-width="1.8"/><circle cx="30" cy="19" r="7.5" fill="#ffffff" stroke="#64748b" stroke-width="1.8"/><circle cx="24" cy="14" r="7.5" fill="#ffffff" stroke="#64748b" stroke-width="1.8"/><path d="M14,27 Q24,35 34,27 L24,38 Z" fill="#16a34a" stroke="#14532d" stroke-width="1.6"/></svg>`,
    };
    if (map[id]) return map[id];

    // Clean reagent bottle for remaining life liquids (glycol, glycerol, acetone, phenol)
    return `<svg viewBox="0 0 48 44"><path d="M18,7 H30 V13 L35,19 V38 A3,3 0 0 1 32,41 H16 A3,3 0 0 1 13,38 V19 L18,13 Z" fill="#e0f2fe" stroke="#334155" stroke-width="2"/><rect x="15" y="25" width="18" height="14" rx="1.5" fill="#38bdf8" opacity="0.72"/><rect x="17" y="4" width="14" height="3.5" rx="1" fill="#475569"/></svg>`;
  }

  function renderTools() {
    toolsGrid.innerHTML = '';
    state.currentTools.forEach((tool, idx) => {
      const btn = document.createElement('button');
      btn.className = 'tool-btn';
      if (state.triedIndices.has(idx)) {
        btn.disabled = true;
        btn.classList.add(tool.correct ? 'used-correct' : 'used-wrong');
      } else if (state.busy || state.taskFinished) {
        btn.disabled = true;
      }
      btn.innerHTML = `
        <span class="tool-icon">${getToolSvg(tool.id)}</span>
        <span class="tool-label">${tool.label}</span>
      `;
      btn.addEventListener('click', () => handleToolClick(idx));
      toolsGrid.appendChild(btn);
    });
  }

  function handleToolClick(idx) {
    if (state.busy || state.taskFinished || state.triedIndices.has(idx)) return;
    const tool = state.currentTools[idx];
    state.busy = true;
    state.triedIndices.add(idx);
    state.totalClicks++;
    state.lastToolLabel = tool.label;

    state.activeToolId = tool.id;
    state.activeToolCorrect = !!tool.correct;
    state.animProgress = 0;
    state.animDone = false;
    liveCaption.classList.add('hidden');
    renderTools();

    if (tool.id === 'magnet' && tool.correct) playMagnetClick();
    else if (tool.id === 'water_to_acid') { playSplashBoom(); state.shake = 1.0; }
    else playGlug();
  }

  function onExperimentFinished() {
    state.busy = false;
    state.animDone = true;
    const t = state.currentTask;
    const tool = state.currentTools.find(x => x.id === state.activeToolId);

    if (state.activeToolCorrect) {
      state.correctClicks++;
      state.taskFinished = true;
      state.solvedIds.add(t.id);
      state.retryIds.delete(t.id);
      if (state.attemptsLeft === 2 && !state.everMissedIds.has(t.id)) {
        state.firstTryIds.add(t.id);
        window.ChemLabReview?.remove('ege25', t.id);
      }
      playSuccess();
      showFeedback(true, `✅ Верно! ${tool.label}`);
    } else {
      state.attemptsLeft--;
      window.ChemLabReview?.add('ege25', t.id, t.title);
      playWrong();
      liveCaption.textContent = tool.failText || 'Этот способ здесь не подходит!';
      liveCaption.className = 'live-caption err';
      liveCaption.classList.remove('hidden');

      if (state.attemptsLeft === 0) {
        state.taskFinished = true;
        state.everMissedIds.add(t.id);
        state.retryIds.add(t.id);
        const right = t.tools.find(x => x.correct);
        // Play the correct visualization so the student sees how it REALLY works!
        state.activeToolId = right.id;
        state.activeToolCorrect = true;
        state.animProgress = 1;
        const pos = Math.min(state.queue.length, Math.max(2, Math.floor(state.queue.length / 2) + 1));
        state.queue.splice(pos, 0, t);
        showFeedback(false, `❌ Верный способ: ${right.label}`);
      }
    }
    renderTools();
    updateHUD();
  }

  function showFeedback(ok, title) {
    liveCaption.classList.add('hidden');
    feedbackBox.className = 'feedback-box ' + (ok ? 'ok' : 'err');
    feedbackTitle.textContent = title;
    feedbackText.textContent = state.currentTask.explanation;
    btnNext.textContent = state.queue.length === 0 ? '🏆 Итоги' : 'Далее →';
    toolsDock.classList.add('hidden');
    feedbackDock.classList.remove('hidden');
  }

  function showVictory() {
    const acc = state.totalClicks > 0 ? Math.round((state.correctClicks / state.totalClicks) * 100) : 100;
    document.getElementById('vTotal').textContent = state.totalTasks;
    document.getElementById('vFirstTry').textContent = state.firstTryIds.size;
    document.getElementById('vAccuracy').textContent = `${acc}%`;
    victoryModal.classList.remove('hidden');
    playSuccess();
  }

  // ==================== FULL-SCREEN 2.5D LAB BENCH RENDERER ====================
  function drawScene(dt) {
    state.t += dt;
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 2.2);

    if (state.busy && state.activeToolId) {
      state.animProgress += dt / 3.8;
      if (state.animProgress >= 1) {
        state.animProgress = 1;
        onExperimentFinished();
      }
    }

    const W = viewW, H = viewH;
    const benchY = H * 0.78;
    const cx = W * 0.5;

    ctx.save();
    if (state.shake > 0.01) {
      const m = state.shake * 8;
      ctx.translate((Math.random() - 0.5) * m, (Math.random() - 0.5) * m);
    }

    // 1. Matte blue-gray lab wall + soft spotlight
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, '#9fb0c4');
    bgGrad.addColorStop(0.6, '#b2c0d0');
    bgGrad.addColorStop(1, '#c5d0dd');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    const spot = ctx.createRadialGradient(cx, H * 0.36, 20, cx, H * 0.42, Math.max(W, H) * 0.6);
    spot.addColorStop(0, 'rgba(255,255,255,0.36)');
    spot.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = spot;
    ctx.fillRect(0, 0, W, H);

    // 2. Veined marble countertop
    const mGrad = ctx.createLinearGradient(0, benchY, 0, H);
    mGrad.addColorStop(0, '#eef2f6');
    mGrad.addColorStop(0.6, '#d6dee7');
    mGrad.addColorStop(1, '#bfc9d5');
    ctx.fillStyle = mGrad;
    ctx.fillRect(0, benchY, W, H - benchY);
    ctx.strokeStyle = 'rgba(51,65,85,0.32)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, benchY); ctx.lineTo(W, benchY); ctx.stroke();

    if (!state.currentTask) { ctx.restore(); return; }

    const subj = state.currentTask.subject;
    const p = state.animProgress;
    const tool = state.activeToolId;
    const ok = state.activeToolCorrect;

    // 3. Draw the REAL physical object on the bench + active tool animation!
    if (subj === 'iron_sulfur') {
      drawIronSulfurExperiment(cx, benchY, tool, ok, p);
    } else if (subj === 'sand_water' || subj === 'chalk_water') {
      drawSuspensionExperiment(cx, benchY, subj === 'chalk_water', tool, ok, p);
    } else if (subj === 'salt_water') {
      drawSaltWaterExperiment(cx, benchY, tool, ok, p);
    } else if (subj === 'oil_water') {
      drawOilWaterExperiment(cx, benchY, tool, ok, p);
    } else if (subj === 'ethanol_water') {
      drawEthanolWaterExperiment(cx, benchY, tool, ok, p);
    } else if (subj === 'gas_light' || subj === 'gas_heavy') {
      drawGasCollectionExperiment(cx, benchY, subj === 'gas_heavy', tool, ok, p);
    } else if (subj === 'dilute_acid') {
      drawDiluteAcidExperiment(cx, benchY, tool, ok, p);
    } else if (subj === 'spirit_lamp') {
      drawSpiritLampExperiment(cx, benchY, tool, ok, p);
    } else if (subj === 'factory_h2so4') {
      drawFactoryH2SO4(cx, benchY, tool, ok, p);
    } else if (subj === 'oil_tower') {
      drawOilTower(cx, benchY, tool, ok, p);
    } else if (subj === 'blast_furnace') {
      drawBlastFurnace(cx, benchY, tool, ok, p);
    } else if (subj === 'electrolyzer_al') {
      drawElectrolyzer(cx, benchY, tool, ok, p);
    } else if (subj === 'polymer_chain') {
      drawPolymerAssembly(cx, benchY, tool, ok, p);
    } else {
      drawLifeScene(cx, benchY, tool, ok, p);
    }

    // When a WRONG apparatus is chosen, visibly show THAT apparatus tinted RED with a prohibition ✕
    // (skip when a custom full-bench danger animation like fire, acid splash, or acid mist is already playing!)
    const hasCustomDangerAnim =
      (subj === 'oil_water' && tool === 'evaporate') ||
      (subj === 'dilute_acid' && tool === 'evaporate') ||
      (subj === 'factory_h2so4' && tool === 'water_pour') ||
      (subj === 'electrolyzer_al' && tool === 'hydro');
    const wrongOverlayTools = [
      'magnet', 'filter', 'evaporate', 'sep_funnel', 'distill', 'over_water',
      'furnace', 'absorber', 'blast', 'electrolyzer', 'contact', 'rectify', 'cracking', 'reforming', 'alkali', 'sand'
    ];
    if (tool && !ok && !hasCustomDangerAnim && wrongOverlayTools.includes(tool)) {
      drawWrongApparatusOverlay(cx, benchY, tool, p);
    }

    ctx.restore();
  }

  function drawWrongApparatusOverlay(cx, benchY, tool, p) {
    const a = Math.min(1, p * 3.5);
    const ox = cx + 122;
    const oy = benchY - 96;

    ctx.save();
    ctx.globalAlpha = a;

    // Red-tinted forbidden equipment card floating beside the mixture
    ctx.fillStyle = 'rgba(254, 226, 226, 0.94)';
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(ox - 58, oy - 62, 116, 118, 16);
    ctx.fill();
    ctx.stroke();

    // Draw the actual chosen wrong equipment inside in red tint!
    ctx.strokeStyle = '#991b1b';
    ctx.fillStyle = 'rgba(239, 68, 68, 0.25)';
    ctx.lineWidth = 2.4;

    if (tool === 'distill') {
      // Distillation flask + Liebig condenser
      ctx.beginPath(); ctx.arc(ox - 24, oy + 12, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(ox - 24, oy - 4); ctx.lineTo(ox - 24, oy - 24); ctx.lineTo(ox + 26, oy - 4); ctx.stroke();
      ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(220, 38, 38, 0.32)';
      ctx.beginPath(); ctx.moveTo(ox - 10, oy - 18); ctx.lineTo(ox + 16, oy - 8); ctx.stroke();
      ctx.lineWidth = 2.2; ctx.strokeStyle = '#991b1b';
      ctx.strokeRect(ox + 16, oy + 4, 20, 22);
    } else if (tool === 'sep_funnel') {
      ctx.beginPath();
      ctx.moveTo(ox - 20, oy - 34); ctx.lineTo(ox + 20, oy - 34);
      ctx.lineTo(ox + 5, oy + 4); ctx.lineTo(ox + 5, oy + 22);
      ctx.lineTo(ox - 5, oy + 22); ctx.lineTo(ox - 5, oy + 4);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#dc2626'; ctx.fillRect(ox - 10, oy + 8, 20, 5);
    } else if (tool === 'filter') {
      ctx.beginPath();
      ctx.moveTo(ox - 22, oy - 32); ctx.lineTo(ox + 22, oy - 32);
      ctx.lineTo(ox + 4, oy - 2); ctx.lineTo(ox + 4, oy + 14);
      ctx.lineTo(ox - 4, oy + 14); ctx.lineTo(ox - 4, oy - 2);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeRect(ox - 18, oy + 10, 36, 20);
    } else if (tool === 'evaporate') {
      ctx.beginPath(); ctx.arc(ox, oy - 6, 24, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(ox - 22, oy + 26); ctx.lineTo(ox - 16, oy + 18); ctx.moveTo(ox + 22, oy + 26); ctx.lineTo(ox + 16, oy + 18); ctx.stroke();
    } else if (tool === 'magnet') {
      ctx.lineWidth = 10; ctx.strokeStyle = '#dc2626';
      ctx.beginPath(); ctx.arc(ox, oy - 8, 16, Math.PI, 0); ctx.lineTo(ox + 16, oy + 18); ctx.moveTo(ox - 16, oy - 8); ctx.lineTo(ox - 16, oy + 18); ctx.stroke();
    } else if (tool === 'over_water') {
      ctx.fillRect(ox - 28, oy + 6, 56, 20); ctx.strokeRect(ox - 28, oy + 6, 56, 20);
      ctx.beginPath(); ctx.roundRect(ox - 10, oy - 30, 20, 42, [10, 10, 2, 2]); ctx.fill(); ctx.stroke();
    } else if (tool === 'blast' || tool === 'furnace') {
      ctx.beginPath();
      ctx.moveTo(ox - 14, oy - 34); ctx.lineTo(ox + 14, oy - 34);
      ctx.lineTo(ox + 24, oy + 12); ctx.lineTo(ox + 18, oy + 26);
      ctx.lineTo(ox - 18, oy + 26); ctx.lineTo(ox - 24, oy + 12);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (tool === 'contact' || tool === 'absorber' || tool === 'rectify') {
      ctx.beginPath(); ctx.roundRect(ox - 18, oy - 34, 36, 60, 8); ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ox - 14, oy - 14); ctx.lineTo(ox + 14, oy - 14);
      ctx.moveTo(ox - 14, oy); ctx.lineTo(ox + 14, oy);
      ctx.moveTo(ox - 14, oy + 14); ctx.lineTo(ox + 14, oy + 14);
      ctx.stroke();
    } else if (tool === 'electrolyzer') {
      ctx.fillRect(ox - 28, oy - 6, 56, 30); ctx.strokeRect(ox - 28, oy - 6, 56, 30);
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(ox - 16, oy - 24, 8, 28); ctx.fillRect(ox + 8, oy - 24, 8, 28);
    } else {
      // Generic forbidden beaker / process icon
      ctx.beginPath(); ctx.roundRect(ox - 20, oy - 24, 40, 46, [4, 4, 10, 10]); ctx.fill(); ctx.stroke();
    }

    // Big bold red prohibition slash / ✕ badge in corner!
    ctx.fillStyle = '#dc2626';
    ctx.beginPath(); ctx.arc(ox + 44, oy - 48, 15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ox + 38, oy - 54); ctx.lineTo(ox + 50, oy - 42);
    ctx.moveTo(ox + 50, oy - 54); ctx.lineTo(ox + 38, oy - 42);
    ctx.stroke();

    // Label at bottom of red box
    ctx.font = '900 10.5px "Montserrat", sans-serif';
    ctx.fillStyle = '#991b1b';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('НЕ ПОДХОДИТ', ox, oy + 42);

    ctx.restore();
  }

  // ---------- 1. IRON FILINGS + SULFUR + REAL HORSESHOE MAGNET! ----------
  function drawIronSulfurExperiment(cx, benchY, tool, ok, p) {
    // Shadow
    ctx.fillStyle = 'rgba(30,41,59,0.18)';
    ctx.beginPath(); ctx.ellipse(cx, benchY + 8, 108, 11, 0, 0, Math.PI * 2); ctx.fill();

    // Big white porcelain evaporating dish sitting right on the marble bench
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(cx - 102, benchY - 30);
    ctx.quadraticCurveTo(cx - 94, benchY + 4, cx - 56, benchY + 4);
    ctx.lineTo(cx + 56, benchY + 4);
    ctx.quadraticCurveTo(cx + 94, benchY + 4, cx + 102, benchY - 30);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Rich bright-yellow sulfur mound (S)
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(cx - 84, benchY - 24);
    ctx.quadraticCurveTo(cx, benchY - 76, cx + 84, benchY - 24);
    ctx.quadraticCurveTo(cx, benchY - 8, cx - 84, benchY - 24);
    ctx.fill();
    ctx.strokeStyle = '#ca8a04'; ctx.lineWidth = 1.4; ctx.stroke();

    // Magnet motion when 'magnet' is chosen!
    let magY = benchY - 190;
    let pull = 0;
    const showMagnet = (tool === 'magnet');
    if (showMagnet) {
      if (p < 0.28) {
        magY = benchY - 190 + (p / 0.28) * 72; // lowers smoothly over dish
      } else if (p < 0.72) {
        magY = benchY - 118;
        pull = (p - 0.28) / 0.44; // iron filings leap up & cling!
      } else {
        const lift = (p - 0.72) / 0.28;
        magY = benchY - 118 - lift * 58; // lifts away with iron cluster!
        pull = 1;
      }
    }

    const poleY = magY + 44;

    if (showMagnet) {
      // Subtle magnetic field lines
      if (pull > 0.05 && pull < 0.95) {
        ctx.save();
        ctx.strokeStyle = 'rgba(37, 99, 235, 0.35)';
        ctx.lineWidth = 1.8;
        ctx.setLineDash([5, 5]);
        [-30, 30].forEach(px => {
          ctx.beginPath(); ctx.moveTo(cx + px, poleY); ctx.lineTo(cx + px * 1.45, benchY - 30); ctx.stroke();
        });
        ctx.restore();
      }
      drawBigHorseshoeMagnet(cx, magY, poleY);
    }

    // 28 Iron filings (Fe): sitting in yellow sulfur -> leaping onto magnet poles!
    IRON_FILINGS.forEach(f => {
      const fk = showMagnet ? Math.max(0, Math.min(1, (pull - f.delay) / 0.42)) : 0;
      const ease = fk * fk * (3 - 2 * fk);
      const sx = cx + f.sx;
      const sy = benchY - 26 + f.sy;
      const ex = cx + f.pole * 30 + f.ox;
      const ey = poleY + 4 + f.oy;
      const ix = sx + (ex - sx) * ease;
      const iy = sy + (ey - sy) * ease - Math.sin(ease * Math.PI) * 14;

      ctx.save();
      ctx.translate(ix, iy);
      ctx.rotate(f.rot + ease * 1.2);
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 0.9;
      ctx.fillRect(-5.5, -2.2, 11, 4.4);
      ctx.strokeRect(-5.5, -2.2, 11, 4.4);
      ctx.restore();
    });

    // Dish label
    drawBenchTag(cx, benchY + 24, pull > 0.85 ? 'Чистая сера (S) — железо отделено!' : 'Чашка со смесью: Fe + S');
  }

  function drawBigHorseshoeMagnet(cx, magY, poleY) {
    ctx.save();
    ctx.lineCap = 'butt';
    ctx.lineWidth = 20;
    ctx.strokeStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(cx, magY + 10, 30, Math.PI, Math.PI * 1.5);
    ctx.moveTo(cx - 30, magY + 10); ctx.lineTo(cx - 30, poleY);
    ctx.stroke();

    ctx.strokeStyle = '#2563eb';
    ctx.beginPath();
    ctx.arc(cx, magY + 10, 30, Math.PI * 1.5, 0);
    ctx.moveTo(cx + 30, magY + 10); ctx.lineTo(cx + 30, poleY);
    ctx.stroke();

    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(cx - 40, poleY - 10, 20, 10);
    ctx.fillRect(cx + 20, poleY - 10, 20, 10);
    ctx.restore();
  }

  // ---------- 2. SAND / CHALK + WATER + REAL POURING FILTRATION ----------
  function drawSuspensionExperiment(cx, benchY, isChalk, tool, ok, p) {
    const partCol = isChalk ? '#f8fafc' : '#d97706';
    const liqCol = isChalk ? 'rgba(226, 232, 240, 0.78)' : 'rgba(180, 140, 90, 0.48)';

    if (tool === 'filter') {
      const fx = cx + 38;
      // Chrome ring stand holding funnel
      ctx.fillStyle = '#64748b';
      ctx.fillRect(fx - 76, benchY - 172, 7, 174);
      ctx.fillRect(fx - 96, benchY - 2, 54, 7);
      ctx.fillRect(fx - 70, benchY - 134, 48, 5);

      // Clean lower beaker filling with crystal-clear filtrate!
      const filtFill = Math.max(0, (p - 0.25) / 0.75) * 0.62;
      drawGlassBeaker(fx, benchY, 76, 82, 'rgba(147, 197, 253, 0.52)', filtFill);

      // Glass funnel
      ctx.fillStyle = 'rgba(226, 232, 240, 0.45)'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(fx - 38, benchY - 166); ctx.lineTo(fx + 38, benchY - 166);
      ctx.lineTo(fx + 8, benchY - 104); ctx.lineTo(fx + 8, benchY - 76);
      ctx.lineTo(fx - 8, benchY - 76); ctx.lineTo(fx - 8, benchY - 104);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Warm cream folded filter paper cone inside funnel (so white chalk is clearly visible!)
      ctx.fillStyle = '#fde68a';
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(fx - 33, benchY - 164); ctx.lineTo(fx + 33, benchY - 164);
      ctx.lineTo(fx, benchY - 106);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Trapped sand/chalk residue building up visibly inside filter cone
      const resK = Math.min(1, p * 1.15);
      if (resK > 0.08) {
        ctx.fillStyle = isChalk ? '#ffffff' : '#b45309';
        ctx.strokeStyle = isChalk ? '#475569' : '#78350f';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(fx - 24 * resK, benchY - 118 - resK * 24);
        ctx.quadraticCurveTo(fx, benchY - 126 - resK * 30, fx + 24 * resK, benchY - 118 - resK * 24);
        ctx.lineTo(fx, benchY - 107);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        // Granular texture dots on the filter cake
        ctx.fillStyle = isChalk ? '#cbd5e1' : '#fde68a';
        for (let i = 0; i < 6; i++) {
          const gx = fx + (i - 2.5) * 6 * resK;
          const gy = benchY - 118 - (i % 3) * 5 * resK;
          ctx.beginPath(); ctx.arc(gx, gy, 1.8, 0, Math.PI * 2); ctx.fill();
        }
      }

      // Tilted original murky beaker pouring down a glass rod into the funnel!
      if (p < 0.85) {
        const tilt = Math.min(0.85, p * 2.5);
        ctx.save();
        ctx.translate(fx - 64, benchY - 188);
        ctx.rotate(tilt);
        drawGlassBeaker(0, 32, 54, 62, liqCol, Math.max(0.08, 0.72 * (1 - p)));
        ctx.restore();
        // Murky pour stream with suspended grains
        ctx.strokeStyle = liqCol; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(fx - 30, benchY - 178); ctx.lineTo(fx - 4, benchY - 134); ctx.stroke();
      }

      // Crystal-clear filtrate droplets dripping into lower beaker
      if (p > 0.22) {
        const dy = (state.t * 88) % 44;
        ctx.fillStyle = '#0284c7';
        ctx.beginPath(); ctx.arc(fx, benchY - 74 + dy, 3.8, 0, Math.PI * 2); ctx.fill();
      }
      drawBenchTag(cx, benchY + 24, isChalk ? 'Мел задерживается фильтром · Чистая вода капает в стакан' : 'Песок задерживается фильтром · Чистая вода капает в стакан');
    } else {
      drawGlassBeaker(cx, benchY, 96, 114, liqCol, 0.68);
      ctx.fillStyle = partCol;
      ctx.beginPath();
      ctx.moveTo(cx - 44, benchY - 2);
      ctx.quadraticCurveTo(cx, benchY - 38, cx + 44, benchY - 2);
      ctx.closePath(); ctx.fill();
      if (tool === 'magnet') drawBigHorseshoeMagnet(cx, benchY - 175, benchY - 135);
      drawBenchTag(cx, benchY + 24, isChalk ? 'Стакан со смесью: мел + вода' : 'Стакан со смесью: песок + вода');
    }
  }

  // ---------- 3. SALT + WATER + REAL BOILING & CRYSTALLIZATION ----------
  function drawSaltWaterExperiment(cx, benchY, tool, ok, p) {
    if (tool === 'evaporate') {
      // Metal tripod + asbestos wire gauze under porcelain dish!
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx - 56, benchY + 2); ctx.lineTo(cx - 44, benchY - 62);
      ctx.moveTo(cx + 56, benchY + 2); ctx.lineTo(cx + 44, benchY - 62);
      ctx.moveTo(cx - 52, benchY - 62); ctx.lineTo(cx + 52, benchY - 62);
      ctx.stroke();
      drawFlame(cx, benchY - 2, 1.3);

      // Porcelain evaporating dish
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(cx, benchY - 102, 56, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();

      // Boiling brine shrinking away
      const waterH = Math.max(0, 1 - p * 0.94);
      if (waterH > 0.04) {
        ctx.fillStyle = 'rgba(147, 197, 253, 0.65)';
        ctx.fillRect(cx - 44, benchY - 94 + (1 - waterH) * 26, 88, waterH * 28);
        // Boiling bubbles!
        for (let i = 0; i < 6; i++) {
          const by = benchY - 70 - ((state.t * 45 + i * 7) % (waterH * 24 + 4));
          ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.arc(cx - 28 + i * 11, by, 2.5, 0, Math.PI * 2); ctx.stroke();
        }
      }

      // Sparkling cubic white NaCl crystals growing as water evaporates!
      if (p > 0.25) {
        const ck = (p - 0.25) / 0.75;
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1;
        for (let i = 0; i < 12; i++) {
          const sz = (4 + (i % 3) * 2.5) * ck;
          ctx.fillRect(cx - 34 + i * 6, benchY - 62 - sz - (i % 2) * 3, sz, sz);
          ctx.strokeRect(cx - 34 + i * 6, benchY - 62 - sz - (i % 2) * 3, sz, sz);
        }
      }

      // Rising white steam plumes
      for (let i = 0; i < 7; i++) {
        const sy = (state.t * 52 + i * 16) % 92;
        ctx.fillStyle = `rgba(255,255,255,${(1 - sy / 92) * 0.72})`;
        ctx.beginPath(); ctx.arc(cx - 34 + i * 11 + Math.sin(state.t * 4 + i) * 6, benchY - 104 - sy, 9 + sy * 0.14, 0, Math.PI * 2); ctx.fill();
      }
      drawBenchTag(cx, benchY + 24, 'Вода кипит и уходит паром · Кристаллы NaCl выпадают на дне');
    } else {
      drawGlassBeaker(cx, benchY, 96, 114, 'rgba(186, 224, 255, 0.48)', 0.68);
      if (tool === 'magnet') drawBigHorseshoeMagnet(cx, benchY - 175, benchY - 135);
      drawBenchTag(cx, benchY + 24, 'Прозрачный раствор: NaCl + H₂O');
    }
  }

  // ---------- 4. OIL + WATER + REAL STOPCOCK SEPARATORY FUNNEL ----------
  function drawOilWaterExperiment(cx, benchY, tool, ok, p) {
    if (tool === 'sep_funnel') {
      // Ring stand
      ctx.fillStyle = '#64748b';
      ctx.fillRect(cx - 84, benchY - 205, 7, 207);
      ctx.fillRect(cx - 102, benchY - 2, 52, 7);
      ctx.fillRect(cx - 78, benchY - 150, 44, 5);

      const draining = p > 0.12 && p < 0.88;
      const drainK = Math.max(0, Math.min(1, (p - 0.12) / 0.76));

      drawGlassBeaker(cx, benchY, 76, 66, 'rgba(56, 189, 248, 0.62)', 0.08 + drainK * 0.68);

      // Glass separatory funnel body
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - 44, benchY - 200); ctx.lineTo(cx + 44, benchY - 200);
      ctx.lineTo(cx + 9, benchY - 100); ctx.lineTo(cx - 9, benchY - 100);
      ctx.closePath(); ctx.clip();
      const splitY = benchY - 150 + drainK * 46;
      ctx.fillStyle = 'rgba(250, 204, 21, 0.92)'; ctx.fillRect(cx - 48, splitY - 36, 96, 36); // oil top!
      ctx.fillStyle = 'rgba(56, 189, 248, 0.74)'; ctx.fillRect(cx - 48, splitY, 96, 64); // water bottom!
      // Meniscus line between oil & water
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx - 46, splitY); ctx.lineTo(cx + 46, splitY); ctx.stroke();
      ctx.restore();

      ctx.strokeStyle = '#334155'; ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cx - 44, benchY - 200); ctx.lineTo(cx + 44, benchY - 200);
      ctx.lineTo(cx + 9, benchY - 100); ctx.lineTo(cx + 9, benchY - 68);
      ctx.lineTo(cx - 9, benchY - 68); ctx.lineTo(cx - 9, benchY - 100);
      ctx.closePath(); ctx.stroke();

      // Rotating stopcock valve (horizontal = closed, vertical = open!)
      ctx.save();
      ctx.translate(cx, benchY - 86);
      ctx.rotate(draining ? Math.PI * 0.5 : 0);
      ctx.fillStyle = draining ? '#16a34a' : '#dc2626';
      ctx.beginPath(); ctx.roundRect(-16, -4, 32, 8, 4); ctx.fill();
      ctx.restore();

      if (draining) {
        ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 4.2;
        ctx.beginPath(); ctx.moveTo(cx, benchY - 68); ctx.lineTo(cx, benchY - 10); ctx.stroke();
      }
      drawBenchTag(cx, benchY + 24, draining ? 'Кран открыт: нижний слой воды сливается' : 'Кран закрыт на границе фаз: масло осталось сверху!');
    } else if (tool === 'evaporate') {
      // DANGEROUS: Heating oil/benzene over open flame -> IT CATCHES FIRE!
      // Metal tripod & burner under beaker
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx - 56, benchY); ctx.lineTo(cx - 44, benchY - 46);
      ctx.moveTo(cx + 56, benchY); ctx.lineTo(cx + 44, benchY - 46);
      ctx.moveTo(cx - 52, benchY - 46); ctx.lineTo(cx + 52, benchY - 46);
      ctx.stroke();
      drawFlame(cx, benchY - 2, 1.15);

      // Beaker with water + oil sitting on tripod
      const by = benchY - 48;
      drawGlassBeaker(cx, by, 92, 108, 'rgba(56, 189, 248, 0.58)', 0.42);
      ctx.fillStyle = 'rgba(250, 204, 21, 0.9)';
      ctx.fillRect(cx - 43, by - 78, 86, 30);

      // Roaring fire & dark smoke erupting from the oil surface!
      const fireK = Math.min(1, p * 2.4);
      if (fireK > 0.05) {
        // Billowing dark-gray smoke clouds rising high
        for (let i = 0; i < 8; i++) {
          const sy = ((state.t * 68 + i * 18) % 98) * fireK;
          const sx = cx + Math.sin(state.t * 3.8 + i * 1.4) * (18 + sy * 0.18);
          ctx.fillStyle = `rgba(51, 65, 85, ${(1 - sy / 100) * 0.52 * fireK})`;
          ctx.beginPath(); ctx.arc(sx, by - 115 - sy, 14 + sy * 0.22, 0, Math.PI * 2); ctx.fill();
        }
        // Multiple roaring tongues of flame out of the beaker!
        drawFlame(cx - 22, by - 76, 1.45 * fireK);
        drawFlame(cx + 20, by - 76, 1.4 * fireK);
        drawFlame(cx, by - 80, 2.05 * fireK);
        // Glowing sparks flying out
        for (let i = 0; i < 10; i++) {
          const sp = (state.t * 1.8 + i * 0.37) % 1;
          const ang = -Math.PI * 0.85 + (i / 9) * Math.PI * 0.7;
          const dist = 28 + sp * 88;
          ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#f97316';
          ctx.beginPath(); ctx.arc(cx + Math.cos(ang) * dist, by - 95 + Math.sin(ang) * dist, 3.2 * (1 - sp * 0.5), 0, Math.PI * 2); ctx.fill();
        }
      }
      drawBenchTag(cx, benchY + 24, '🔥 ПОЖАР! При нагревании масло вспыхивает!');
    } else {
      drawGlassBeaker(cx, benchY, 96, 120, 'rgba(56, 189, 248, 0.62)', 0.44);
      ctx.fillStyle = 'rgba(250, 204, 21, 0.88)';
      ctx.fillRect(cx - 45, benchY - 88, 90, 34);
      drawBenchTag(cx, benchY + 24, 'Два несмешивающихся слоя: масло сверху, вода снизу');
    }
  }

  // ---------- 5. ETHANOL + WATER + REAL LIEBIG CONDENSER DISTILLATION ----------
  function drawEthanolWaterExperiment(cx, benchY, tool, ok, p) {
    if (tool === 'distill') {
      const fx = cx - 95, rx = cx + 95;
      drawFlame(fx, benchY - 2, 1.05);
      // Round-bottom distillation flask (proper glassware for heating!)
      ctx.save();
      ctx.beginPath(); ctx.arc(fx, benchY - 62, 34, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(fx - 36, benchY - 98, 72, 72);
      ctx.fillStyle = 'rgba(147, 197, 253, 0.65)';
      ctx.fillRect(fx - 36, benchY - 68 + p * 14, 72, 44);
      // Boiling bubbles inside flask
      for (let i = 0; i < 5; i++) {
        const by = benchY - 34 - ((state.t * 48 + i * 9) % 30);
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(fx - 16 + i * 8, by, 2.6, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(fx, benchY - 62, 34, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeRect(fx - 9, benchY - 134, 18, 40);

      // Thermometer reading 78°C!
      ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(fx, benchY - 160); ctx.lineTo(fx, benchY - 102); ctx.stroke();
      drawBenchTag(fx - 46, benchY - 144, '78°C');

      // Liebig condenser + cooling water jacket
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(fx + 9, benchY - 124); ctx.lineTo(rx, benchY - 76); ctx.stroke();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.52)'; ctx.lineWidth = 18;
      ctx.beginPath(); ctx.moveTo(fx + 32, benchY - 117); ctx.lineTo(rx - 22, benchY - 83); ctx.stroke();
      // Animated vapor moving along condenser
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3; ctx.setLineDash([8, 8]); ctx.lineDashOffset = -state.t * 60;
      ctx.beginPath(); ctx.moveTo(fx + 12, benchY - 123); ctx.lineTo(rx - 4, benchY - 77); ctx.stroke();
      ctx.restore();

      // Receiving flask filling with pure ethanol
      drawGlassBeaker(rx, benchY, 60, 68, 'rgba(186, 230, 253, 0.85)', 0.08 + p * 0.58);
      const dy = (state.t * 72) % 44;
      ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(rx, benchY - 72 + dy, 3.6, 0, Math.PI * 2); ctx.fill();
      drawBenchTag(cx, benchY + 24, 'Спирт кипит при 78°C, охлаждается в холодильнике Либиха и капает в приёмник');
    } else {
      drawGlassBeaker(cx, benchY, 96, 114, 'rgba(186, 224, 255, 0.45)', 0.68);
      drawBenchTag(cx, benchY + 24, 'Однородная смесь: этанол + вода');
    }
  }

  // ---------- 6. GAS COLLECTION WITH REAL BUOYANCY PHYSICS ----------
  function drawGasCollectionExperiment(cx, benchY, isHeavy, tool, ok, p) {
    const rgb = isHeavy ? '163, 230, 53' : '219, 234, 254';
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 2.6;

    if (tool === 'tube_up') {
      // Upside-down test tube + glass delivery tube entering from below
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.beginPath(); ctx.roundRect(cx - 30, benchY - 175, 60, 134, [30, 30, 4, 4]); ctx.fill();
      if (!isHeavy) {
        // Light NH3 fills cleanly from top down!
        ctx.fillStyle = `rgba(${rgb}, 0.65)`;
        ctx.beginPath(); ctx.roundRect(cx - 28, benchY - 173, 56, 20 + p * 105, [28, 28, 2, 2]); ctx.fill();
      } else {
        // Heavy Cl2 spills DOWN out of the bottom!
        for (let i = 0; i < 8; i++) {
          const gy = benchY - 50 + ((state.t * 55 + i * 11) % 52);
          ctx.fillStyle = `rgba(${rgb}, 0.65)`;
          ctx.beginPath(); ctx.arc(cx + Math.sin(state.t * 4 + i) * 24, gy, 13, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.strokeRect(cx - 30, benchY - 175, 60, 134);
      // Gas feed tube
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(cx - 95, benchY - 14); ctx.lineTo(cx, benchY - 14); ctx.lineTo(cx, benchY - 140); ctx.stroke();
      drawBenchTag(cx, benchY + 24, isHeavy ? 'Тяжёлый Cl₂ вытекает вниз из перевёрнутой пробирки!' : 'Лёгкий NH₃ скапливается вверху, вытесняя воздух вниз!');
    } else if (tool === 'tube_down') {
      // Upright test tube + delivery tube reaching bottom
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.beginPath(); ctx.roundRect(cx - 30, benchY - 142, 60, 136, [4, 4, 30, 30]); ctx.fill();
      if (isHeavy) {
        // Heavy Cl2 fills cleanly from bottom up!
        const fh = 18 + p * 110;
        ctx.fillStyle = `rgba(${rgb}, 0.68)`;
        ctx.beginPath(); ctx.roundRect(cx - 28, benchY - 8 - fh, 56, fh, [2, 2, 28, 28]); ctx.fill();
      } else {
        // Light NH3 escapes straight UP out of the open top!
        for (let i = 0; i < 8; i++) {
          const gy = benchY - 135 - ((state.t * 58 + i * 11) % 62);
          ctx.fillStyle = `rgba(${rgb}, 0.65)`;
          ctx.beginPath(); ctx.arc(cx + Math.sin(state.t * 4 + i) * 20, gy, 12, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.roundRect(cx - 30, benchY - 142, 60, 136, [4, 4, 30, 30]); ctx.stroke();
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(cx - 95, benchY - 165); ctx.lineTo(cx, benchY - 165); ctx.lineTo(cx, benchY - 22); ctx.stroke();
      drawBenchTag(cx, benchY + 24, isHeavy ? 'Тяжёлый Cl₂ оседает на дно, вытесняя воздух вверх!' : 'Лёгкий NH₃ улетает вверх из открытой пробирки!');
    } else {
      for (let i = 0; i < 8; i++) {
        const ang = state.t * 1.5 + i * 0.8;
        ctx.fillStyle = `rgba(${rgb}, 0.58)`;
        ctx.beginPath(); ctx.arc(cx + Math.cos(ang) * 34, benchY - 92 + Math.sin(ang * 1.2) * 24, 22, 0, Math.PI * 2); ctx.fill();
      }
      drawBenchTag(cx, benchY + 24, isHeavy ? 'Тяжёлый жёлто-зелёный газ Cl₂ (M = 71)' : 'Лёгкий бесцветный газ NH₃ (M = 17)');
    }
  }

  // ---------- 7. DILUTE CONC H2SO4 (Real tilted beakers + boiling splash!) ----------
  function drawLabeledMiniBeaker(x, y, w, h, liquidColor, fillFrac, label, tiltRad) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tiltRad || 0);
    // Glass body
    ctx.fillStyle = 'rgba(255,255,255,0.48)';
    ctx.beginPath(); ctx.roundRect(-w / 2, -h, w, h, [3, 3, 10, 10]); ctx.fill();
    // Liquid inside
    if (fillFrac > 0.02) {
      const lh = (h - 8) * fillFrac;
      ctx.fillStyle = liquidColor;
      ctx.beginPath(); ctx.roundRect(-w / 2 + 3, -lh - 3, w - 6, lh, [2, 2, 8, 8]); ctx.fill();
    }
    // Rim & spout
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.moveTo(-w / 2 - 4, -h); ctx.lineTo(-w / 2, -h + 4); ctx.lineTo(-w / 2, -10);
    ctx.quadraticCurveTo(-w / 2, 0, -w / 2 + 10, 0);
    ctx.lineTo(w / 2 - 10, 0);
    ctx.quadraticCurveTo(w / 2, 0, w / 2, -10);
    ctx.lineTo(w / 2, -h);
    ctx.stroke();
    // Specular highlight
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillRect(-w / 2 + 6, -h + 8, 5, h - 18);
    // Label pill on beaker
    if (label) {
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.beginPath(); ctx.roundRect(-w / 2 + 4, -h * 0.56, w - 8, 20, 6); ctx.fill();
      ctx.font = '900 10.5px "Montserrat", sans-serif';
      ctx.fillStyle = '#0f172a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(label, 0, -h * 0.56 + 10);
    }
    ctx.restore();
  }

  function drawDiluteAcidExperiment(cx, benchY, tool, ok, p) {
    if (tool === 'acid_to_water') {
      // SAFE: Big water beaker on bench + tilted acid beaker pouring thin golden stream into water!
      const waterLevel = 0.52 + p * 0.22;
      drawGlassBeaker(cx - 24, benchY, 96, 108, 'rgba(56, 189, 248, 0.54)', waterLevel);
      // Label on water beaker
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.beginPath(); ctx.roundRect(cx - 50, benchY - 46, 52, 20, 6); ctx.fill();
      ctx.font = '900 11px "Montserrat", sans-serif'; ctx.fillStyle = '#0369a1';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('H₂O', cx - 24, benchY - 36);

      // Tilted beaker with H2SO4 pouring smoothly
      const lift = Math.min(1, p * 3.5);
      const tilt = -0.68 * lift;
      const ax = cx + 62 - lift * 16;
      const ay = benchY - lift * 134;
      drawLabeledMiniBeaker(ax, ay, 58, 72, 'rgba(250, 204, 21, 0.85)', Math.max(0.18, 0.72 - p * 0.52), 'H₂SO₄', tilt);

      // Thin controlled acid stream pouring from spout into water!
      if (p > 0.14 && p < 0.94) {
        ctx.strokeStyle = 'rgba(234, 179, 8, 0.92)'; ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(ax - 34, ay - 38);
        ctx.quadraticCurveTo(cx - 8, ay + 12, cx - 18, benchY - 102 * waterLevel);
        ctx.stroke();
        // Gentle concentric ripple at surface
        ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.ellipse(cx - 18, benchY - 102 * waterLevel, 10 + (state.t * 28) % 14, 3.5, 0, 0, Math.PI * 2); ctx.stroke();
      }
      drawBenchTag(cx, benchY + 24, 'Безопасно! Стаканчик с H₂SO₄ льёт кислоту тонкой струйкой в воду');
    } else if (tool === 'water_to_acid') {
      // DANGEROUS: Acid beaker on bench + tilted water beaker pouring onto acid -> VIOLENT SPLASH!
      const shake = p > 0.18 ? Math.sin(state.t * 48) * 3.5 : 0;
      drawGlassBeaker(cx - 20 + shake, benchY, 96, 108, 'rgba(250, 204, 21, 0.76)', 0.58);
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.beginPath(); ctx.roundRect(cx - 50 + shake, benchY - 46, 60, 20, 6); ctx.fill();
      ctx.font = '900 10.5px "Montserrat", sans-serif'; ctx.fillStyle = '#b45309';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('H₂SO₄', cx - 20 + shake, benchY - 36);

      const lift = Math.min(1, p * 3.5);
      const wx = cx + 62 - lift * 14;
      const wy = benchY - lift * 134;
      drawLabeledMiniBeaker(wx, wy, 58, 72, 'rgba(56, 189, 248, 0.72)', Math.max(0.2, 0.7 - p * 0.45), 'H₂O', -0.65 * lift);

      if (p > 0.12) {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(wx - 34, wy - 38); ctx.lineTo(cx - 14, benchY - 62); ctx.stroke();
      }
      if (p > 0.18) {
        // Violent boiling splash + hot droplets flying everywhere!
        for (let i = 0; i < 18; i++) {
          const cycle = (state.t * 2.1 + i * 0.23) % 1;
          const a = -Math.PI * 0.92 + (i / 17) * Math.PI * 0.84;
          const r = 24 + cycle * 96;
          ctx.fillStyle = i % 3 === 0 ? 'rgba(239, 68, 68, 0.9)' : 'rgba(250, 204, 21, 0.92)';
          ctx.beginPath(); ctx.arc(cx - 20 + Math.cos(a) * r, benchY - 88 + Math.sin(a) * r + cycle * cycle * 32, 5.5 * (1 - cycle * 0.3), 0, Math.PI * 2); ctx.fill();
        }
        // Thick scalding steam cloud
        for (let i = 0; i < 6; i++) {
          const sy = (state.t * 60 + i * 16) % 72;
          ctx.fillStyle = `rgba(255,255,255,${(1 - sy / 72) * 0.75})`;
          ctx.beginPath(); ctx.arc(cx - 38 + i * 12, benchY - 104 - sy, 10 + sy * 0.16, 0, Math.PI * 2); ctx.fill();
        }
      }
      drawBenchTag(cx, benchY + 24, '💥 ОПАСНО! Вода мгновенно вскипела и разбрызгала кислоту!');
    } else if (tool === 'evaporate') {
      // DANGEROUS: Heating conc. H2SO4 on a burner -> furious boiling & splashing everywhere!
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx - 56, benchY); ctx.lineTo(cx - 44, benchY - 46);
      ctx.moveTo(cx + 56, benchY); ctx.lineTo(cx + 44, benchY - 46);
      ctx.moveTo(cx - 52, benchY - 46); ctx.lineTo(cx + 52, benchY - 46);
      ctx.stroke();
      drawFlame(cx, benchY - 2, 1.25);

      const by = benchY - 48;
      const shake = Math.sin(state.t * 44) * 2.8;
      drawGlassBeaker(cx + shake, by, 92, 106, 'rgba(250, 204, 21, 0.78)', 0.62);
      // Violent boiling bubbles inside acid
      for (let i = 0; i < 8; i++) {
        const bby = by - 12 - ((state.t * 85 + i * 12) % 52);
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(cx + shake - 30 + i * 8.5, bby, 3.8, 0, Math.PI * 2); ctx.stroke();
      }
      // Splashing droplets flying out of the beaker!
      for (let i = 0; i < 16; i++) {
        const cycle = (state.t * 2.3 + i * 0.19) % 1;
        const a = -Math.PI * 0.88 + (i / 15) * Math.PI * 0.76;
        const r = 18 + cycle * 86;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(239, 68, 68, 0.92)' : 'rgba(250, 204, 21, 0.95)';
        ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r, by - 96 + Math.sin(a) * r + cycle * cycle * 36, 5.2 * (1 - cycle * 0.35), 0, Math.PI * 2); ctx.fill();
      }
      // Scalding vapor plumes
      for (let i = 0; i < 6; i++) {
        const sy = (state.t * 64 + i * 15) % 68;
        ctx.fillStyle = `rgba(255,255,255,${(1 - sy / 68) * 0.72})`;
        ctx.beginPath(); ctx.arc(cx - 26 + i * 10, by - 110 - sy, 9 + sy * 0.15, 0, Math.PI * 2); ctx.fill();
      }
      drawBenchTag(cx, benchY + 24, '💥 ОПАСНО! Кислота бурно закипает и разбрызгивается!');
    } else {
      // Idle: TWO clearly labeled vessels side by side — Water beaker + Conc. H2SO4 beaker!
      drawLabeledMiniBeaker(cx - 56, benchY, 82, 102, 'rgba(56, 189, 248, 0.56)', 0.62, 'H₂O', 0);
      drawLabeledMiniBeaker(cx + 56, benchY, 64, 82, 'rgba(250, 204, 21, 0.82)', 0.7, 'H₂SO₄', 0);
      drawBenchTag(cx, benchY + 24, 'Стакан с водой (H₂O) и стаканчик с конц. H₂SO₄');
    }
  }

  // ---------- 8. SPIRIT LAMP ----------
  function drawSpiritLampExperiment(cx, benchY, tool, ok, p) {
    // Glass spirit lamp body
    ctx.fillStyle = 'rgba(219, 234, 254, 0.75)'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx - 48, benchY); ctx.lineTo(cx - 32, benchY - 62);
    ctx.lineTo(cx + 32, benchY - 62); ctx.lineTo(cx + 48, benchY);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#475569'; ctx.fillRect(cx - 12, benchY - 74, 24, 14);

    if (tool === 'lamp_cap') {
      const capY = benchY - 155 + p * 68;
      if (p < 0.7) drawFlame(cx, benchY - 74, 1.3 * (1 - p));
      ctx.fillStyle = '#334155';
      ctx.beginPath(); ctx.roundRect(cx - 18, capY, 36, 26, [12, 12, 2, 2]); ctx.fill();
      drawBenchTag(cx, benchY + 24, 'Колпачок перекрыл кислород — пламя безопасно погасло!');
    } else if (tool === 'water_pour') {
      // DANGEROUS: Pouring water onto burning alcohol spreads a flaming puddle on the bench!
      const spread = Math.min(1, p * 2.2);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.45)';
      ctx.beginPath(); ctx.ellipse(cx, benchY + 2, 55 + spread * 85, 10, 0, 0, Math.PI * 2); ctx.fill();
      drawFlame(cx, benchY - 74, 1.5);
      drawFlame(cx - 58 * spread, benchY - 2, 1.2 * spread);
      drawFlame(cx + 62 * spread, benchY - 2, 1.25 * spread);
      drawFlame(cx - 26 * spread, benchY - 4, 1.0 * spread);
      drawFlame(cx + 30 * spread, benchY - 4, 1.05 * spread);
      drawBenchTag(cx, benchY + 24, '🔥 ОПАСНО! Горящий спирт растёкся огненной лужей по столу!');
    } else {
      drawFlame(cx, benchY - 74, tool === 'blow_out' ? 2.4 : 1.35);
      drawBenchTag(cx, benchY + 24, tool === 'blow_out' ? '🔥 ОПАСНО! Пламя вспыхнуло от струи воздуха!' : 'Горящая лабораторная спиртовка');
    }
  }

  // Helper: Draw a clean "Сырьё → [ ? ] → Целевой продукт" goal preview (NO spoilers before answering!)
  function drawGoalArrow(cx, y, subLabel) {
    ctx.save();
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - 46, y); ctx.lineTo(cx + 38, y); ctx.stroke();
    ctx.fillStyle = '#334155';
    ctx.beginPath(); ctx.moveTo(cx + 46, y); ctx.lineTo(cx + 32, y - 9); ctx.lineTo(cx + 32, y + 9); ctx.closePath(); ctx.fill();
    // Mystery badge "?"
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(cx, y - 28, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.font = '900 18px "Montserrat", sans-serif'; ctx.fillStyle = '#1d4ed8';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('?', cx, y - 27);
    if (subLabel) {
      ctx.font = '900 11px "Montserrat", sans-serif'; ctx.fillStyle = '#475569';
      ctx.fillText(subLabel, cx, y + 18);
    }
    ctx.restore();
  }

  function drawMetalIngot(x, y, fillTop, fillFront, strokeCol, label) {
    ctx.save();
    ctx.fillStyle = fillFront; ctx.strokeStyle = strokeCol; ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(x - 42, y); ctx.lineTo(x + 42, y);
    ctx.lineTo(x + 32, y - 26); ctx.lineTo(x - 32, y - 26);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Metallic top sheen
    ctx.fillStyle = fillTop;
    ctx.beginPath();
    ctx.moveTo(x - 32, y - 26); ctx.lineTo(x + 32, y - 26);
    ctx.lineTo(x + 24, y - 34); ctx.lineTo(x - 24, y - 34);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.font = '900 12px "Montserrat", sans-serif'; ctx.fillStyle = '#0f172a';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label, x, y - 12);
    ctx.restore();
  }

  // ---------- 9. INDUSTRY (Spoiler-free Goal -> Live Cutaway Plant on Answer!) ----------
  function drawFactoryH2SO4(cx, benchY, tool, ok, p) {
    const isAbsorbTask = state.currentTask.id === 'ind-5';

    // For ind-1 (which apparatus oxidizes SO2 -> SO3?), show ONLY raw gas -> ? -> SO3 until answered!
    if (!isAbsorbTask && tool !== 'contact') {
      // Left: SO2 + O2 gas flask
      drawGlassBeaker(cx - 120, benchY, 82, 94, 'rgba(254, 240, 138, 0.52)', 0.72);
      ctx.font = '900 13px "Montserrat", sans-serif'; ctx.fillStyle = '#854d0e'; ctx.textAlign = 'center';
      ctx.fillText('SO₂ + O₂', cx - 120, benchY - 46);
      drawGoalArrow(cx, benchY - 48, 'V₂O₅ (катализатор)');
      // Right: Target SO3 gas flask
      drawGlassBeaker(cx + 120, benchY, 82, 94, 'rgba(186, 230, 253, 0.65)', 0.78);
      ctx.font = '900 14px "Montserrat", sans-serif'; ctx.fillStyle = '#0369a1'; ctx.textAlign = 'center';
      ctx.fillText('SO₃', cx + 120, benchY - 46);
      drawBenchTag(cx, benchY + 24, 'Цель: каталитическое окисление SO₂ → SO₃');
      return;
    }

    const xs = [cx - 178, cx, cx + 178];

    // Connecting steel gas pipelines between the 3 units
    ctx.strokeStyle = '#64748b'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(xs[0] + 40, benchY - 102); ctx.lineTo(xs[1] - 40, benchY - 102);
    ctx.moveTo(xs[1] + 40, benchY - 58); ctx.lineTo(xs[2] - 40, benchY - 58);
    ctx.stroke();

    // Pipe gas labels
    ctx.font = '900 10.5px "Montserrat", sans-serif'; ctx.fillStyle = '#334155'; ctx.textAlign = 'center';
    ctx.fillText('SO₂ + O₂ →', (xs[0] + xs[1]) / 2, benchY - 114);
    ctx.fillText('SO₃ →', (xs[1] + xs[2]) / 2, benchY - 70);

    // Animated gas flow dots moving through pipes (SO2 -> SO3)
    const pipeFlow = (state.t * 58) % 92;
    ctx.fillStyle = '#fef08a';
    ctx.beginPath(); ctx.arc(xs[0] + 44 + pipeFlow, benchY - 102, 3.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#bae6fd';
    ctx.beginPath(); ctx.arc(xs[1] + 44 + pipeFlow, benchY - 58, 3.8, 0, Math.PI * 2); ctx.fill();

    // --- UNIT 1: Roasting furnace (boiling bed of pyrite FeS2 + O2) ---
    const x1 = xs[0];
    ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.roundRect(x1 - 40, benchY - 138, 80, 138, [16, 16, 3, 3]); ctx.fill(); ctx.stroke();
    // Glowing boiling pyrite bed
    ctx.fillStyle = 'rgba(249, 115, 22, 0.85)';
    ctx.fillRect(x1 - 34, benchY - 68, 68, 62);
    for (let i = 0; i < 9; i++) {
      const py = benchY - 22 - ((state.t * 54 + i * 11) % 68);
      const px = x1 - 24 + (i % 5) * 12 + Math.sin(state.t * 5 + i) * 3;
      ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#ea580c';
      ctx.beginPath(); ctx.arc(px, py, 3.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.font = '900 10.5px "Montserrat", sans-serif'; ctx.fillStyle = '#1e293b'; ctx.textAlign = 'center';
    ctx.fillText('Обжиг пирита', x1, benchY - 166);
    ctx.fillStyle = '#b45309';
    ctx.fillText('FeS₂ + O₂ → SO₂', x1, benchY - 150);
    drawBenchTag(x1, benchY + 22, 'Печь кипящего слоя');

    // --- UNIT 2: Contact apparatus with V2O5 catalyst shelves ---
    const x2 = xs[1];
    const highlightContact = !isAbsorbTask && tool === 'contact';
    ctx.fillStyle = highlightContact ? '#dcfce7' : '#e2e8f0';
    ctx.strokeStyle = highlightContact ? '#16a34a' : '#334155';
    ctx.lineWidth = highlightContact ? 3.5 : 2.4;
    ctx.beginPath(); ctx.roundRect(x2 - 40, benchY - 146, 80, 146, [16, 16, 3, 3]); ctx.fill(); ctx.stroke();

    // 3 glowing V2O5 catalyst shelves
    [benchY - 106, benchY - 74, benchY - 42].forEach((sy, idx) => {
      ctx.fillStyle = highlightContact ? '#f59e0b' : '#94a3b8';
      ctx.fillRect(x2 - 32, sy, 64, 8);
      // Catalyst granules
      ctx.fillStyle = highlightContact ? '#fef08a' : '#475569';
      for (let g = 0; g < 6; g++) {
        ctx.beginPath(); ctx.arc(x2 - 25 + g * 10, sy + 4, 2.2, 0, Math.PI * 2); ctx.fill();
      }
      // Animated oxidation glow when chosen!
      if (highlightContact && p > 0.1) {
        const pulse = 0.45 + 0.4 * Math.sin(state.t * 8 + idx);
        ctx.fillStyle = `rgba(34, 197, 94, ${pulse * 0.45})`;
        ctx.fillRect(x2 - 32, sy - 10, 64, 12);
      }
    });
    ctx.font = '900 10.5px "Montserrat", sans-serif'; ctx.fillStyle = highlightContact ? '#15803d' : '#1e293b'; ctx.textAlign = 'center';
    ctx.fillText('Окисление (V₂O₅)', x2, benchY - 172);
    ctx.fillText('2SO₂ + O₂ ⇌ 2SO₃', x2, benchY - 156);
    ctx.fillStyle = '#0f172a';
    ctx.fillText('V₂O₅', x2, benchY - 126);
    drawBenchTag(x2, benchY + 22, 'Контактный аппарат');

    // --- UNIT 3: Absorption tower (counter-current SO3 up, liquid spray down!) ---
    const x3 = xs[2];
    const okOleum = isAbsorbTask && tool === 'conc_h2so4';
    const badMist = isAbsorbTask && tool === 'water_pour';
    ctx.fillStyle = okOleum ? '#dcfce7' : (badMist ? '#fee2e2' : '#e2e8f0');
    ctx.strokeStyle = okOleum ? '#16a34a' : (badMist ? '#dc2626' : '#334155');
    ctx.lineWidth = (okOleum || badMist) ? 3.5 : 2.4;
    ctx.beginPath(); ctx.roundRect(x3 - 40, benchY - 152, 80, 152, [16, 16, 3, 3]); ctx.fill(); ctx.stroke();

    // Top spray nozzle
    ctx.fillStyle = '#475569';
    ctx.fillRect(x3 - 18, benchY - 144, 36, 6);

    if (okOleum) {
      // Golden conc. H2SO4 shower absorbing SO3 -> clean oleum pool at bottom!
      for (let i = 0; i < 12; i++) {
        const dy = (state.t * 95 + i * 15) % 104;
        ctx.fillStyle = '#eab308';
        ctx.beginPath(); ctx.arc(x3 - 22 + (i % 5) * 11, benchY - 134 + dy, 3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = 'rgba(234, 179, 8, 0.85)';
      ctx.fillRect(x3 - 36, benchY - 34 * Math.min(1, 0.25 + p), 72, 34 * Math.min(1, 0.25 + p));
      ctx.font = '900 10.5px "Montserrat", sans-serif'; ctx.fillStyle = '#15803d'; ctx.textAlign = 'center';
      ctx.fillText('Олеум', x3, benchY - 14);
      ctx.fillText('SO₃ + H₂SO₄ → олеум', x3, benchY - 166);
    } else if (badMist) {
      // DANGEROUS: Water + SO3 produces thick choking white-gray sulfuric acid mist billowing out!
      for (let i = 0; i < 16; i++) {
        const my = (state.t * 58 + i * 14) % 145;
        const mx = x3 + Math.sin(state.t * 4 + i * 1.3) * (18 + my * 0.16);
        ctx.fillStyle = `rgba(226, 232, 240, ${(1 - my / 160) * 0.9})`;
        ctx.beginPath(); ctx.arc(mx, benchY - 40 - my, 12 + my * 0.14, 0, Math.PI * 2); ctx.fill();
      }
      ctx.font = '900 10.5px "Montserrat", sans-serif'; ctx.fillStyle = '#b91c1c'; ctx.textAlign = 'center';
      ctx.fillText('ЕДКИЙ ТУМАН!', x3, benchY - 166);
    } else {
      // Rising SO3 gas bubbles waiting for absorbent
      for (let i = 0; i < 6; i++) {
        const gy = (state.t * 45 + i * 18) % 96;
        ctx.fillStyle = 'rgba(147, 197, 253, 0.7)';
        ctx.beginPath(); ctx.arc(x3 - 18 + (i % 4) * 12, benchY - 20 - gy, 4.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.font = '900 10.5px "Montserrat", sans-serif'; ctx.fillStyle = '#1e293b'; ctx.textAlign = 'center';
      ctx.fillText('Поглощение SO₃', x3, benchY - 172);
      ctx.fillStyle = '#0369a1';
      ctx.fillText(isAbsorbTask ? 'SO₃ ↑ (выберите орошение)' : 'SO₃ + H₂SO₄ → олеум', x3, benchY - 156);
    }
    drawBenchTag(x3, benchY + 22, 'Поглотительная башня');
  }

  function drawOilTower(cx, benchY, tool, ok, p) {
    const running = tool === 'rectify';
    if (!running) {
      // Spoiler-free goal: Crude oil barrel -> [ ? ] -> 3 separated fuel products!
      const lx = cx - 126;
      // Black crude oil drum
      ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.roundRect(lx - 34, benchY - 96, 68, 96, 8); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(lx - 34, benchY - 68); ctx.lineTo(lx + 34, benchY - 68); ctx.moveTo(lx - 34, benchY - 30); ctx.lineTo(lx + 34, benchY - 30); ctx.stroke();
      ctx.font = '900 12px "Montserrat", sans-serif'; ctx.fillStyle = '#f8fafc'; ctx.textAlign = 'center';
      ctx.fillText('НЕФТЬ', lx, benchY - 46);

      drawGoalArrow(cx - 12, benchY - 48, 'разделение');

      // 3 target product vessels (Бензин, Керосин, Мазут)
      const prods = [
        { x: cx + 76,  c: 'rgba(250,204,21,0.88)', l: 'Бензин' },
        { x: cx + 132, c: 'rgba(249,115,22,0.82)', l: 'Керосин' },
        { x: cx + 188, c: 'rgba(51,65,85,0.9)',    l: 'Мазут' },
      ];
      prods.forEach(pr => {
        drawGlassBeaker(pr.x, benchY, 46, 74, pr.c, 0.7);
        ctx.font = '900 10px "Montserrat", sans-serif'; ctx.fillStyle = '#0f172a'; ctx.textAlign = 'center';
        ctx.fillText(pr.l, pr.x, benchY - 84);
      });
      drawBenchTag(cx, benchY + 24, 'Цель: разделить сырую нефть на бензин, керосин и мазут');
      return;
    }

    const tx = cx - 44;

    // Furnace heating crude oil on the left
    ctx.fillStyle = '#475569'; ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.roundRect(tx - 112, benchY - 68, 62, 68, 8); ctx.fill(); ctx.stroke();
    drawFlame(tx - 81, benchY - 6, running ? 1.35 : 0.85);
    ctx.font = '900 10px "Montserrat", sans-serif'; ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
    ctx.fillText('Нефть', tx - 81, benchY - 48);

    // Feed pipe into tower
    ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(tx - 50, benchY - 34); ctx.lineTo(tx - 40, benchY - 34); ctx.stroke();

    // Tall metallic distillation tower
    ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = running ? '#16a34a' : '#334155'; ctx.lineWidth = running ? 3 : 2.4;
    ctx.beginPath(); ctx.roundRect(tx - 40, benchY - 178, 80, 178, [22, 22, 4, 4]); ctx.fill(); ctx.stroke();

    // Boiling crude oil at bottom of tower
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(tx - 36, benchY - 42, 72, 38);

    // Fraction zones & bubble-cap trays
    const fracs = [
      { y: benchY - 156, h: 32, c: 'rgba(250,204,21,0.88)', l: 'Бензин (40–180°C)', stream: '#eab308' },
      { y: benchY - 114, h: 32, c: 'rgba(249,115,22,0.82)', l: 'Керосин (180–240°C)', stream: '#f97316' },
      { y: benchY - 72,  h: 30, c: 'rgba(71,85,105,0.88)',  l: 'Мазут (>350°C)',    stream: '#475569' },
    ];

    fracs.forEach((b, idx) => {
      // Tray plate
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(tx - 35, b.y + b.h, 70, 4);

      // Liquid fraction fills cleanly as rectification runs!
      const fillK = running ? Math.min(1, Math.max(0.15, p * 1.4 - idx * 0.15)) : 0.28;
      ctx.fillStyle = b.c;
      ctx.fillRect(tx - 35, b.y + b.h * (1 - fillK), 70, b.h * fillK);

      // Side outlet pipe to right
      const py = b.y + b.h * 0.5;
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(tx + 40, py); ctx.lineTo(tx + 82, py); ctx.stroke();

      if (running) {
        // Animated flowing stream inside outlet pipe!
        ctx.save();
        ctx.strokeStyle = b.stream; ctx.lineWidth = 3.5; ctx.setLineDash([7, 6]); ctx.lineDashOffset = -state.t * 48;
        ctx.beginPath(); ctx.moveTo(tx + 42, py); ctx.lineTo(tx + 82, py); ctx.stroke();
        ctx.restore();
      }
      // Fraction label pill
      ctx.font = '900 11px "Montserrat", sans-serif'; ctx.fillStyle = '#0f172a'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(b.l, tx + 90, py);
    });

    // Rising vapor bubbles inside column when rectifying!
    if (running) {
      for (let i = 0; i < 10; i++) {
        const vy = (state.t * 68 + i * 17) % 140;
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.beginPath(); ctx.arc(tx - 22 + (i % 5) * 11, benchY - 24 - vy, 3.2, 0, Math.PI * 2); ctx.fill();
      }
    }
    drawBenchTag(cx, benchY + 24, running ? 'Ректификация: нефть разделяется на фракции по t кипения!' : 'Переработка сырой нефти на фракции');
  }

  function drawBlastFurnace(cx, benchY, tool, ok, p) {
    const running = tool === 'blast';
    if (!running) {
      // Spoiler-free goal: Iron ore (Fe2O3) + Coke (C) -> [ ? ] -> Pig iron ingot!
      const lx = cx - 124;
      ctx.fillStyle = '#991b1b'; ctx.strokeStyle = '#7f1d1d'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(lx - 46, benchY); ctx.quadraticCurveTo(lx - 12, benchY - 58, lx + 16, benchY); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#0f172a';
      ctx.beginPath(); ctx.moveTo(lx - 6, benchY); ctx.quadraticCurveTo(lx + 24, benchY - 46, lx + 48, benchY); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.font = '900 11px "Montserrat", sans-serif'; ctx.fillStyle = '#0f172a'; ctx.textAlign = 'center';
      ctx.fillText('Руда Fe₂O₃ + Кокс C', lx, benchY - 58);

      drawGoalArrow(cx, benchY - 44, 'выплавка');

      // Right: Target metallic pig iron ingot!
      drawMetalIngot(cx + 124, benchY, '#94a3b8', '#475569', '#1e293b', 'ЧУГУН (Fe+C)');
      drawBenchTag(cx, benchY + 24, 'Цель: получить чугун из железной руды');
      return;
    }

    // Tall blast furnace cutaway
    ctx.fillStyle = '#475569'; ctx.strokeStyle = running ? '#16a34a' : '#1e293b'; ctx.lineWidth = running ? 3.2 : 2.5;
    ctx.beginPath();
    ctx.moveTo(cx - 34, benchY - 172); ctx.lineTo(cx + 34, benchY - 172);
    ctx.lineTo(cx + 64, benchY - 42); ctx.lineTo(cx + 54, benchY);
    ctx.lineTo(cx - 54, benchY); ctx.lineTo(cx - 64, benchY - 42);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Inner cutaway chamber
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(cx - 24, benchY - 162); ctx.lineTo(cx + 24, benchY - 162);
    ctx.lineTo(cx + 48, benchY - 44); ctx.lineTo(cx + 40, benchY - 8);
    ctx.lineTo(cx - 40, benchY - 8); ctx.lineTo(cx - 48, benchY - 44);
    ctx.closePath(); ctx.fill();

    // Alternating charge layers of iron ore (rust red) + coke (dark gray) descending!
    const drop = running ? (state.t * 18) % 24 : 0;
    for (let i = 0; i < 4; i++) {
      const ly = benchY - 148 + i * 24 + drop * 0.5;
      ctx.fillStyle = i % 2 === 0 ? '#b91c1c' : '#334155';
      ctx.fillRect(cx - 24 - i * 4, ly, 48 + i * 8, 12);
    }

    // Roaring hot hearth fire & molten pig iron pool
    ctx.fillStyle = '#f97316';
    ctx.fillRect(cx - 40, benchY - 36, 80, 28);
    drawFlame(cx, benchY - 26, running ? 2.1 : 1.15);

    if (running) {
      // Glowing molten pig iron pouring out of tap hole into crucible on the right!
      ctx.strokeStyle = '#fb923c'; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx + 46, benchY - 22);
      ctx.quadraticCurveTo(cx + 88, benchY - 22, cx + 104, benchY - 8);
      ctx.stroke();
      ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 2.8;
      ctx.stroke();

      // Receiving ladle/crucible
      ctx.fillStyle = '#334155'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx + 84, benchY - 32); ctx.lineTo(cx + 134, benchY - 32);
      ctx.lineTo(cx + 126, benchY); ctx.lineTo(cx + 92, benchY);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f97316';
      ctx.fillRect(cx + 90, benchY - 26 * Math.min(1, p * 1.2), 38, 22 * Math.min(1, p * 1.2));

      // Flying orange sparks from molten iron!
      for (let i = 0; i < 8; i++) {
        const sp = (state.t * 2.2 + i * 0.31) % 1;
        const ang = -Math.PI * 0.9 + (i / 7) * Math.PI * 0.8;
        ctx.fillStyle = '#fde047';
        ctx.beginPath(); ctx.arc(cx + 106 + Math.cos(ang) * sp * 42, benchY - 22 + Math.sin(ang) * sp * 44, 2.4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.font = '900 10.5px "Montserrat", sans-serif'; ctx.fillStyle = '#b45309'; ctx.textAlign = 'center';
      ctx.fillText('Чугун (Fe+C)', cx + 109, benchY - 42);
    }
    drawBenchTag(cx, benchY + 24, running ? 'Доменная печь: Fe₂O₃ + 3CO → 2Fe + 3CO₂ (выплавка чугуна)!' : 'Сырьё: железная руда (Fe₂O₃) + кокс (C) + горячий воздух');
  }

  function drawElectrolyzer(cx, benchY, tool, ok, p) {
    const running = tool === 'electrolyzer';
    const wrongHydro = tool === 'hydro';

    if (!running && !wrongHydro) {
      // Spoiler-free goal: Bauxite ore (Al2O3) -> [ ? ] -> Shiny silver Aluminum ingot (Al)!
      const lx = cx - 124;
      ctx.fillStyle = '#c2410c'; ctx.strokeStyle = '#7c2d12'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(lx - 42, benchY); ctx.lineTo(lx - 26, benchY - 42);
      ctx.lineTo(lx + 4, benchY - 50); ctx.lineTo(lx + 34, benchY - 34);
      ctx.lineTo(lx + 44, benchY); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fed7aa';
      ctx.beginPath(); ctx.arc(lx - 10, benchY - 22, 6, 0, Math.PI * 2); ctx.arc(lx + 14, benchY - 18, 5, 0, Math.PI * 2); ctx.fill();
      ctx.font = '900 11.5px "Montserrat", sans-serif'; ctx.fillStyle = '#0f172a'; ctx.textAlign = 'center';
      ctx.fillText('Бокситы (Al₂O₃)', lx, benchY - 62);

      drawGoalArrow(cx, benchY - 44, 'получение Al');

      // Right: Shiny silver Aluminum ingot!
      drawMetalIngot(cx + 124, benchY, '#ffffff', '#cbd5e1', '#475569', 'Алюминий (Al)');
      drawBenchTag(cx, benchY + 24, 'Цель: получить чистый алюминий из бокситов (Al₂O₃)');
      return;
    }

    // Industrial electrolytic bath
    ctx.fillStyle = '#cbd5e1'; ctx.strokeStyle = running ? '#16a34a' : (wrongHydro ? '#dc2626' : '#334155');
    ctx.lineWidth = (running || wrongHydro) ? 3.2 : 2.4;
    ctx.beginPath(); ctx.roundRect(cx - 102, benchY - 98, 204, 98, 8); ctx.fill(); ctx.stroke();

    // Electrolyte inside: orange molten cryolite+Al2O3 OR blue aqueous solution if wrongHydro!
    ctx.fillStyle = wrongHydro ? 'rgba(56, 189, 248, 0.72)' : 'rgba(249, 115, 22, 0.78)';
    ctx.fillRect(cx - 94, benchY - 78, 188, 70);

    // Carbon anodes (+) dipping in from top busbar
    ctx.fillStyle = '#475569'; ctx.fillRect(cx - 80, benchY - 154, 160, 10);
    ctx.fillStyle = '#1e293b';
    [-48, 0, 48].forEach(dx => ctx.fillRect(cx + dx - 11, benchY - 144, 22, 92));
    ctx.font = '900 13px "Montserrat", sans-serif'; ctx.fillStyle = '#dc2626'; ctx.textAlign = 'center';
    ctx.fillText('Аноды (+)', cx, benchY - 166);

    if (running) {
      // Glowing molten silvery Aluminum layer accumulating on bottom cathode (-)!
      const alH = 4 + Math.min(1, p * 1.15) * 20;
      const alGr = ctx.createLinearGradient(cx - 94, benchY - 8 - alH, cx + 94, benchY - 8);
      alGr.addColorStop(0, '#e2e8f0'); alGr.addColorStop(0.5, '#ffffff'); alGr.addColorStop(1, '#94a3b8');
      ctx.fillStyle = alGr;
      ctx.fillRect(cx - 94, benchY - 8 - alH, 188, alH);

      // Electric sparks / current flow + O2/CO2 bubbles rising along anodes!
      for (let i = 0; i < 9; i++) {
        const ax = cx + (i % 3 - 1) * 48 + (i % 2 === 0 ? -14 : 14);
        const by = benchY - 46 - ((state.t * 56 + i * 13) % 52);
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.beginPath(); ctx.arc(ax, by, 3.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.font = '900 11px "Montserrat", sans-serif'; ctx.fillStyle = '#0f172a'; ctx.textAlign = 'center';
      ctx.fillText('Жидкий Al (катод −)', cx, benchY - 16);
      drawBenchTag(cx, benchY + 24, 'Электролиз расплава Al₂O₃ в криолите (950°C): на катоде оседает Al!');
    } else if (wrongHydro) {
      // Wrong: aqueous solution -> lots of H2 gas bubbles escaping, NO aluminum!
      for (let i = 0; i < 12; i++) {
        const by = benchY - 18 - ((state.t * 82 + i * 14) % 95);
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        ctx.beginPath(); ctx.arc(cx - 72 + i * 13, by, 4.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.font = '900 12px "Montserrat", sans-serif'; ctx.fillStyle = '#b91c1c'; ctx.textAlign = 'center';
      ctx.fillText('H₂ ↑ (алюминий не выделяется!)', cx, benchY - 116);
      drawBenchTag(cx, benchY + 24, '✕ В водном растворе на катоде выделяется водород H₂, а не Al!');
    } else {
      drawBenchTag(cx, benchY + 24, 'Сырьё: бокситы (Al₂O₃) в расплавленном криолите');
    }
  }

  // ---------- 10. POLYMERS (Real-time Polymerization & Vulcanization Animations!) ----------
  function drawAtomSphere(x, y, r, colLight, colDark, label) {
    const gr = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 1.5, x, y, r);
    gr.addColorStop(0, '#ffffff');
    gr.addColorStop(0.35, colLight);
    gr.addColorStop(1, colDark);
    ctx.fillStyle = gr;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = colDark; ctx.lineWidth = 1.4; ctx.stroke();
    if (label) {
      ctx.fillStyle = '#ffffff';
      ctx.font = `900 ${Math.max(9, Math.round(r * 0.82))}px "Montserrat", sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(label, x, y + 0.5);
    }
  }

  function drawPolymerAssembly(cx, benchY, tool, ok, p) {
    const tid = state.currentTask.id;
    const cy = benchY - 94;

    // --- POL-4: VULCANIZATION OF RUBBER WITH SULFUR (S-S bridges!) ---
    if (tid === 'pol-4') {
      const vulcanizing = tool === 'sulfur';
      const bridgeK = vulcanizing ? Math.min(1, Math.max(0, (p - 0.18) / 0.65)) : 0;
      const wobble = vulcanizing ? (1 - bridgeK * 0.82) : 1;

      // Two horizontal rubber chains (top & bottom)
      const yTop = cy - 34;
      const yBot = cy + 30;
      [yTop, yBot].forEach((baseY, ci) => {
        ctx.strokeStyle = vulcanizing && bridgeK > 0.5 ? '#15803d' : '#334155';
        ctx.lineWidth = 6.5; ctx.lineCap = 'round';
        ctx.beginPath();
        for (let i = 0; i <= 20; i++) {
          const px = cx - 170 + i * 17;
          const py = baseY + Math.sin(state.t * 3.5 + i * 0.7 + ci * 2) * 8 * wobble;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
      });

      if (vulcanizing) {
        // Yellow sulfur atoms falling from above and locking in as –S–S– disulfide bridges!
        const bridgeXs = [cx - 108, cx - 36, cx + 36, cx + 108];
        bridgeXs.forEach((bx, idx) => {
          const drop = Math.min(1, Math.max(0, (p * 1.45) - idx * 0.1));
          const sy1 = (cy - 108) + drop * (yTop + 20 - (cy - 108));
          const sy2 = (cy - 92) + drop * (yBot - 20 - (cy - 92));
          if (drop > 0.75) {
            // Solid disulfide bridge connecting the two chains!
            ctx.strokeStyle = '#ca8a04'; ctx.lineWidth = 4.5;
            ctx.beginPath(); ctx.moveTo(bx, yTop); ctx.lineTo(bx, yBot); ctx.stroke();
          }
          drawAtomSphere(bx, sy1, 11, '#fde047', '#ca8a04', 'S');
          drawAtomSphere(bx, sy2, 11, '#fde047', '#ca8a04', 'S');
        });
        drawFlame(cx, benchY - 2, 0.95);
        drawBenchTag(cx, benchY + 24, bridgeK > 0.6 ? 'Вулканизация! Мостики –S–S– сшили цепи каучука в прочную резину!' : 'Сера S при нагревании встраивается между цепями каучука...');
      } else if (tool && !ok) {
        // Wrong reagent bounces harmlessly past the chains
        for (let i = 0; i < 6; i++) {
          const ry = cy - 90 + ((state.t * 95 + i * 26) % 150);
          ctx.fillStyle = 'rgba(239, 68, 68, 0.75)';
          ctx.beginPath(); ctx.arc(cx - 100 + i * 40, ry, 7, 0, Math.PI * 2); ctx.fill();
        }
        drawBenchTag(cx, benchY + 24, '✕ Цепи каучука не сшиваются — резина не образуется!');
      } else {
        drawBenchTag(cx, benchY + 24, 'Мягкие несшитые цепи каучука — чем их сшить в резину?');
      }
      return;
    }

    // --- POL-5: ARTIFICIAL FIBER (VISCOSE FROM CELLULOSE) ---
    if (tid === 'pol-5') {
      const okViscose = tool === 'viscose';
      // Left: Natural wood / cellulose block
      const lx = cx - 135;
      ctx.fillStyle = '#92400e'; ctx.strokeStyle = '#451a03'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.roundRect(lx - 38, benchY - 76, 76, 76, 10); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#d97706'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(lx, benchY - 38, 22, 0, Math.PI * 2); ctx.arc(lx, benchY - 38, 12, 0, Math.PI * 2); ctx.stroke();
      ctx.font = '900 11px "Montserrat", sans-serif'; ctx.fillStyle = '#0f172a'; ctx.textAlign = 'center';
      ctx.fillText('Целлюлоза', lx, benchY - 88);

      if (okViscose) {
        // Spinneret drawing silky artificial viscose fibers to spool on the right!
        const rx = cx + 135;
        ctx.fillStyle = '#475569';
        ctx.fillRect(cx - 18, benchY - 66, 36, 56);
        for (let i = 0; i < 4; i++) {
          const fy = benchY - 56 + i * 12;
          ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(lx + 38, fy); ctx.lineTo(rx - 28, fy); ctx.stroke();
          // Shimmering fiber pull pulse
          const px = cx + 18 + ((state.t * 85 + i * 24) % 90);
          ctx.fillStyle = '#bae6fd'; ctx.beginPath(); ctx.arc(px, fy, 3.2, 0, Math.PI * 2); ctx.fill();
        }
        // Silky spool on right
        ctx.fillStyle = '#38bdf8'; ctx.strokeStyle = '#0369a1'; ctx.lineWidth = 2.2;
        ctx.fillRect(rx - 24, benchY - 72, 48, 64); ctx.strokeRect(rx - 24, benchY - 72, 48, 64);
        ctx.fillStyle = '#78350f';
        ctx.fillRect(rx - 32, benchY - 78, 64, 8); ctx.fillRect(rx - 32, benchY - 8, 64, 8);
        ctx.font = '900 11.5px "Montserrat", sans-serif'; ctx.fillStyle = '#0369a1';
        ctx.fillText('Вискоза', rx, benchY - 90);
        drawBenchTag(cx, benchY + 24, 'Вискоза — искусственное волокно из переработанной целлюлозы!');
      } else {
        drawGoalArrow(cx, benchY - 40, 'хим. переработка');
        const rx = cx + 135;
        ctx.fillStyle = tool && !ok ? '#fee2e2' : '#e0f2fe';
        ctx.strokeStyle = tool && !ok ? '#dc2626' : '#0369a1'; ctx.lineWidth = 2.4;
        ctx.fillRect(rx - 24, benchY - 72, 48, 64); ctx.strokeRect(rx - 24, benchY - 72, 48, 64);
        ctx.fillStyle = '#78350f';
        ctx.fillRect(rx - 32, benchY - 78, 64, 8); ctx.fillRect(rx - 32, benchY - 8, 64, 8);
        ctx.font = '900 11.5px "Montserrat", sans-serif'; ctx.fillStyle = '#0f172a';
        ctx.fillText('Волокно (?)', rx, benchY - 90);
        drawBenchTag(cx, benchY + 24, tool && !ok ? '✕ Это волокно не относится к искусственным!' : 'Цель: получить искусственное волокно из природной целлюлозы');
      }
      return;
    }

    // --- POL-1 (ПВХ), POL-2 (ИЗОПРЕНОВЫЙ КАУЧУК), POL-3 (ТЕФЛОН): LIVE MONOMER -> POLYMER ANIMATION! ---
    const cfg = tid === 'pol-1'
      ? { target: 'Поливинилхлорид (ПВХ)', formula: '[ –CH₂–CH(Cl)– ]ₙ', subCol: '#22c55e', subDark: '#15803d', subLbl: 'Cl', mode: 'pvc' }
      : tid === 'pol-2'
      ? { target: 'Изопреновый каучук', formula: '[ –CH₂–C(CH₃)=CH–CH₂– ]ₙ', subCol: '#f97316', subDark: '#c2410c', subLbl: 'CH₃', mode: 'isoprene' }
      : { target: 'Тефлон', formula: '[ –CF₂–CF₂– ]ₙ', subCol: '#06b6d4', subDark: '#0e7490', subLbl: 'F', mode: 'teflon' };

    // BEFORE ANSWER: Show target polymer material + "?" (no monomer spoiler!)
    if (!tool) {
      if (cfg.mode === 'pvc') {
        // PVC pipe + cable insulation
        ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.roundRect(cx - 72, benchY - 64, 144, 46, 12); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#94a3b8'; ctx.beginPath(); ctx.ellipse(cx - 72, benchY - 41, 12, 23, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#475569'; ctx.beginPath(); ctx.ellipse(cx - 72, benchY - 41, 6, 13, 0, 0, Math.PI * 2); ctx.fill();
      } else if (cfg.mode === 'isoprene') {
        // Elastic black rubber tire
        ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 22;
        ctx.beginPath(); ctx.arc(cx, benchY - 56, 42, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(cx, benchY - 56, 26, 0, Math.PI * 2); ctx.stroke();
      } else {
        // Non-stick Teflon frying pan with bouncing water drops!
        ctx.fillStyle = '#334155'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.roundRect(cx - 78, benchY - 34, 132, 26, [4, 4, 14, 14]); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#1e293b'; ctx.fillRect(cx + 54, benchY - 30, 56, 10);
        // Hydrophobic droplets sliding cleanly!
        for (let i = 0; i < 3; i++) {
          const dx = cx - 44 + i * 32 + Math.sin(state.t * 3 + i) * 6;
          ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(dx, benchY - 40, 6, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.font = '900 14px "Montserrat", sans-serif'; ctx.fillStyle = '#1d4ed8'; ctx.textAlign = 'center';
      ctx.fillText(`Цель: ${cfg.target}`, cx, benchY - 122);
      drawBenchTag(cx, benchY + 24, 'Выберите правильный мономер для запуска полимеризации');
      return;
    }

    // WRONG ANSWER: Molecules bounce apart (alkanes have no double bond, or wrong polymer!)
    if (!ok) {
      const noDoubleBond = tool === 'ethane' || tool === 'isobutane';
      const bounce = Math.abs(Math.sin(state.t * 5)) * 26;
      [-1, 1].forEach(dir => {
        const mx = cx + dir * (48 + bounce);
        ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(mx - 18, cy); ctx.lineTo(mx + 18, cy); ctx.stroke();
        drawAtomSphere(mx - 18, cy, 14, '#94a3b8', '#475569', 'C');
        drawAtomSphere(mx + 18, cy, 14, '#94a3b8', '#475569', 'C');
      });
      ctx.font = '900 15px "Montserrat", sans-serif'; ctx.fillStyle = '#dc2626'; ctx.textAlign = 'center';
      ctx.fillText(noDoubleBond ? '✕ Нет двойной связи — молекулы отскакивают!' : '✕ Получится другой полимер!', cx, cy - 52);
      drawBenchTag(cx, benchY + 24, noDoubleBond ? 'Полимеризация невозможна без кратной связи C=C!' : 'Неподходящий мономер для данного полимера');
      return;
    }

    // CORRECT ANSWER: REAL-TIME POLYMERIZATION!
    const snap = Math.min(1, Math.max(0, (p - 0.25) / 0.5));
    const bondOpened = p > 0.42;

    // Special 4-carbon 1,4-polymerization for ISOPRENE: CH2=C(CH3)-CH=CH2 -> [ -CH2-C(CH3)=CH-CH2- ]n!
    if (cfg.mode === 'isoprene') {
      const unitStep = 36;
      const unitW = unitStep * 3; // 108px per 4-carbon unit
      const gap = 196 - snap * 52; // 2 four-carbon units approach & link C4—C1!
      const centers = [cx - gap / 2, cx + gap / 2];

      if (snap > 0.65) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, (snap - 0.65) / 0.35);
        ctx.strokeStyle = '#16a34a'; ctx.lineWidth = 5;
        // Single C4—C1 bond linking the 2 units
        ctx.beginPath(); ctx.moveTo(centers[0] + unitW / 2, cy); ctx.lineTo(centers[1] - unitW / 2, cy); ctx.stroke();
        // Open chain ends
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.moveTo(centers[0] - unitW / 2 - 34, cy); ctx.lineTo(centers[0] - unitW / 2, cy);
        ctx.moveTo(centers[1] + unitW / 2, cy); ctx.lineTo(centers[1] + unitW / 2 + 34, cy);
        ctx.stroke();
        ctx.restore();
      }

      centers.forEach((ux, ui) => {
        const my = cy + Math.sin(state.t * 3 + ui * 1.4) * (1 - snap * 0.65) * 7;
        const c = [ux - 54, ux - 18, ux + 18, ux + 54]; // C1, C2, C3, C4
        const drawBond = (xa, xb, isDouble, col) => {
          ctx.strokeStyle = col;
          if (isDouble) {
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(xa, my - 3.8); ctx.lineTo(xb, my - 3.8); ctx.moveTo(xa, my + 3.8); ctx.lineTo(xb, my + 3.8); ctx.stroke();
          } else {
            ctx.lineWidth = 4.5;
            ctx.beginPath(); ctx.moveTo(xa, my); ctx.lineTo(xb, my); ctx.stroke();
          }
        };
        if (!bondOpened) {
          // Monomer: C1=C2—C3=C4
          drawBond(c[0], c[1], true, '#2563eb');
          drawBond(c[1], c[2], false, '#475569');
          drawBond(c[2], c[3], true, '#2563eb');
        } else {
          // Polymer (1,4-addition): —C1—C2=C3—C4— (only ONE double bond per 4 carbons!)
          drawBond(c[0], c[1], false, '#16a34a');
          drawBond(c[1], c[2], true, '#16a34a');
          drawBond(c[2], c[3], false, '#16a34a');
        }
        // Methyl group CH3 attached to C2
        ctx.strokeStyle = '#475569'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(c[1], my); ctx.lineTo(c[1], my - 34); ctx.stroke();
        drawAtomSphere(c[1], my - 34, 14, cfg.subCol, cfg.subDark, 'CH₃');

        // 4 carbon backbone spheres
        c.forEach(cxPos => drawAtomSphere(cxPos, my, 13, '#475569', '#1e293b', 'C'));
      });

      ctx.font = '900 14px "Montserrat", sans-serif';
      ctx.fillStyle = bondOpened ? '#15803d' : '#1d4ed8';
      ctx.textAlign = 'center';
      ctx.fillText(bondOpened ? `1,4-полимеризация! ${cfg.formula}` : 'Раскрытие связей C=C в диене...', cx, cy - 72);
      drawBenchTag(cx, benchY + 24, bondOpened ? `Собрана макромолекула: ${cfg.target}` : 'Молекулы изопрена сближаются для 1,4-полимеризации...');
      return;
    }

    const count = 3;
    const gap = 152 - snap * 56; // monomers smoothly approach & snap together!

    // Draw intermolecular new C-C bonds once they snap together!
    if (snap > 0.65) {
      const a = Math.min(1, (snap - 0.65) / 0.35);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = '#16a34a'; ctx.lineWidth = 6;
      for (let i = 0; i < count - 1; i++) {
        const xLeft = cx + (i - 1) * gap + 22;
        const xRight = cx + i * gap - 22;
        ctx.beginPath(); ctx.moveTo(xLeft, cy); ctx.lineTo(xRight, cy); ctx.stroke();
      }
      // Open chain ends – ... –
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(cx - gap - 56, cy); ctx.lineTo(cx - gap - 22, cy);
      ctx.moveTo(cx + gap + 22, cy); ctx.lineTo(cx + gap + 56, cy);
      ctx.stroke();
      ctx.restore();
    }

    // Draw each monomer unit with its REAL distinct side groups!
    for (let i = 0; i < count; i++) {
      const mx = cx + (i - 1) * gap;
      const my = cy + Math.sin(state.t * 3 + i * 1.1) * (1 - snap * 0.65) * 8;
      const x1 = mx - 22, x2 = mx + 22;

      // Internal C=C double bond opens into single C-C bond (or shifts to center in isoprene)!
      ctx.strokeStyle = bondOpened ? '#16a34a' : '#2563eb';
      if (!bondOpened || cfg.mode === 'isoprene') {
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(x1, my - 4.5); ctx.lineTo(x2, my - 4.5);
        ctx.moveTo(x1, my + 4.5); ctx.lineTo(x2, my + 4.5);
        ctx.stroke();
      } else {
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(x1, my); ctx.lineTo(x2, my); ctx.stroke();
      }

      // Side substituent bonds & distinct colored atoms!
      ctx.strokeStyle = '#475569'; ctx.lineWidth = 3;
      if (cfg.mode === 'pvc') {
        ctx.beginPath(); ctx.moveTo(x2, my); ctx.lineTo(x2, my - 34); ctx.stroke();
        drawAtomSphere(x2, my - 34, 14, cfg.subCol, cfg.subDark, 'Cl');
      } else if (cfg.mode === 'isoprene') {
        ctx.beginPath(); ctx.moveTo(x1, my); ctx.lineTo(x1, my - 34); ctx.stroke();
        drawAtomSphere(x1, my - 34, 15, cfg.subCol, cfg.subDark, 'CH₃');
      } else if (cfg.mode === 'teflon') {
        ctx.beginPath();
        ctx.moveTo(x1, my - 32); ctx.lineTo(x1, my + 32);
        ctx.moveTo(x2, my - 32); ctx.lineTo(x2, my + 32);
        ctx.stroke();
        drawAtomSphere(x1, my - 32, 12, cfg.subCol, cfg.subDark, 'F');
        drawAtomSphere(x1, my + 32, 12, cfg.subCol, cfg.subDark, 'F');
        drawAtomSphere(x2, my - 32, 12, cfg.subCol, cfg.subDark, 'F');
        drawAtomSphere(x2, my + 32, 12, cfg.subCol, cfg.subDark, 'F');
      }

      // Backbone carbon atoms
      drawAtomSphere(x1, my, 15, '#475569', '#1e293b', 'C');
      drawAtomSphere(x2, my, 15, '#475569', '#1e293b', 'C');
    }

    // Polymer formula header appearing once chains link!
    ctx.font = '900 14px "Montserrat", sans-serif';
    ctx.fillStyle = bondOpened ? '#15803d' : '#1d4ed8';
    ctx.textAlign = 'center';
    ctx.fillText(bondOpened ? `Полимеризация! ${cfg.formula}` : 'Разрыв двойных связей C=C...', cx, cy - 72);
    drawBenchTag(cx, benchY + 24, bondOpened ? `Собрана макромолекула: ${cfg.target}` : 'Мономеры сближаются для полимеризации...');
  }

  // ---------- 11. CHEMISTRY & LIFE (5 Animated Real-Life Scenes!) ----------
  function drawLifeScene(cx, benchY, tool, ok, p) {
    const tid = state.currentTask.id;

    // --- LIFE-1: CAR RADIATOR ANTIFREEZE (Ethylene glycol in -30°C winter!) ---
    if (tid === 'life-1') {
      const running = tool === 'glycol';
      const carY = benchY - 6;

      // Falling winter snowflakes around the car (-30°C!)
      for (let i = 0; i < 14; i++) {
        const sx = cx - 190 + ((i * 59 + state.t * 18) % 380);
        const sy = benchY - 190 + ((state.t * 36 + i * 27) % 185);
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.beginPath(); ctx.arc(sx, sy, 2.8, 0, Math.PI * 2); ctx.fill();
      }
      ctx.font = '900 12px "Montserrat", sans-serif'; ctx.fillStyle = '#0369a1'; ctx.textAlign = 'left';
      ctx.fillText('❄️ −30°C', cx - 185, benchY - 165);

      // Car body (side-front 2.5D silhouette with open hood!)
      const purr = running && p > 0.5 ? Math.sin(state.t * 36) * 1.4 : 0;
      ctx.save();
      ctx.translate(0, purr);
      // Shadow
      ctx.fillStyle = 'rgba(30,41,59,0.2)';
      ctx.beginPath(); ctx.ellipse(cx, benchY + 6, 138, 10, 0, 0, Math.PI * 2); ctx.fill();
      // Main car chassis
      ctx.fillStyle = '#2563eb'; ctx.strokeStyle = '#1e3a8a'; ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(cx - 122, carY - 64, 244, 48, [14, 18, 8, 8]);
      ctx.fill(); ctx.stroke();
      // Cabin & windshield
      ctx.fillStyle = '#3b82f6';
      ctx.beginPath();
      ctx.moveTo(cx - 20, carY - 64); ctx.lineTo(cx + 8, carY - 108);
      ctx.lineTo(cx + 82, carY - 108); ctx.lineTo(cx + 104, carY - 64);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath();
      ctx.moveTo(cx - 10, carY - 68); ctx.lineTo(cx + 12, carY - 101);
      ctx.lineTo(cx + 76, carY - 101); ctx.lineTo(cx + 94, carY - 68);
      ctx.closePath(); ctx.fill();
      // Open front hood propped up!
      ctx.strokeStyle = '#1e3a8a'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx - 22, carY - 64); ctx.lineTo(cx - 108, carY - 108); ctx.stroke();
      // Exposed radiator tank under the open hood
      ctx.fillStyle = running ? '#0ea5e9' : (tool && !ok ? '#ef4444' : '#cbd5e1');
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 2;
      ctx.fillRect(cx - 106, carY - 62, 54, 26); ctx.strokeRect(cx - 106, carY - 62, 54, 26);
      // Headlight (glows bright yellow when engine starts!)
      ctx.fillStyle = running && p > 0.5 ? '#fef08a' : '#e2e8f0';
      ctx.beginPath(); ctx.roundRect(cx - 124, carY - 52, 12, 16, 4); ctx.fill(); ctx.stroke();
      if (running && p > 0.5) {
        ctx.fillStyle = 'rgba(254, 240, 138, 0.35)';
        ctx.beginPath(); ctx.moveTo(cx - 124, carY - 50); ctx.lineTo(cx - 195, carY - 70); ctx.lineTo(cx - 195, carY - 22); ctx.lineTo(cx - 124, carY - 38); ctx.closePath(); ctx.fill();
      }
      // Wheels
      [-74, 72].forEach(dx => {
        ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(cx + dx, carY - 14, 22, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#cbd5e1'; ctx.beginPath(); ctx.arc(cx + dx, carY - 14, 10, 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();

      if (running) {
        // Tilted antifreeze bottle pouring cyan ethylene glycol into radiator!
        const lift = Math.min(1, p * 3);
        drawLabeledMiniBeaker(cx - 56, carY - 118, 46, 56, '#06b6d4', Math.max(0.15, 0.8 - p * 0.6), '', -0.68 * lift);
        if (p < 0.88) {
          ctx.strokeStyle = '#06b6d4'; ctx.lineWidth = 4.5;
          ctx.beginPath(); ctx.moveTo(cx - 82, carY - 142); ctx.lineTo(cx - 82, carY - 62); ctx.stroke();
        }
        drawBenchTag(cx, benchY + 24, 'Этиленгликоль не замерзает в мороз — двигатель работает исправно!');
      } else if (tool && !ok) {
        // Frozen / wrong liquid warning over radiator!
        ctx.font = '900 13px "Montserrat", sans-serif'; ctx.fillStyle = '#dc2626'; ctx.textAlign = 'center';
        ctx.fillText(tool === 'acetone' ? '🔥 Испаряется / опасно!' : '✕ Не подходит для радиатора!', cx - 76, carY - 124);
        drawBenchTag(cx, benchY + 24, '✕ Это вещество нельзя заливать в систему охлаждения авто!');
      } else {
        drawBenchTag(cx, benchY + 24, 'Автомобиль на морозе −30°C · Что залить в радиатор?');
      }
      return;
    }

    // --- LIFE-2: GAS WELDING & CUTTING STEEL (Acetylene C2H2 ~3000°C!) ---
    if (tid === 'life-2') {
      const welding = tool === 'acetylene';
      // Thick steel plate on bench
      ctx.fillStyle = '#64748b'; ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 2.4;
      ctx.fillRect(cx - 110, benchY - 26, 220, 26); ctx.strokeRect(cx - 110, benchY - 26, 220, 26);

      // Gas welding torch nozzle angled down toward steel
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 10; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx - 110, benchY - 130); ctx.lineTo(cx - 32, benchY - 78); ctx.stroke();
      ctx.strokeStyle = '#d97706'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(cx - 32, benchY - 78); ctx.lineTo(cx - 8, benchY - 52); ctx.stroke();

      if (welding) {
        // White-blue super-hot 3000°C acetylene flame + glowing molten cut + spark shower!
        const fl = 0.8 + Math.sin(state.t * 42) * 0.2;
        ctx.fillStyle = 'rgba(56, 189, 248, 0.78)';
        ctx.beginPath(); ctx.moveTo(cx - 8, benchY - 52); ctx.lineTo(cx + 22 * fl, benchY - 24); ctx.lineTo(cx - 2, benchY - 24); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.moveTo(cx - 6, benchY - 50); ctx.lineTo(cx + 12 * fl, benchY - 28); ctx.lineTo(cx + 1, benchY - 28); ctx.closePath(); ctx.fill();
        // Red-hot molten spot on steel
        ctx.fillStyle = '#f97316';
        ctx.beginPath(); ctx.ellipse(cx + 10, benchY - 25, 22, 6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath(); ctx.ellipse(cx + 10, benchY - 25, 10, 3, 0, 0, Math.PI * 2); ctx.fill();
        // Bright welding spark shower!
        for (let i = 0; i < 18; i++) {
          const sp = (state.t * 2.5 + i * 0.17) % 1;
          const ang = -Math.PI * 0.85 + (i / 17) * Math.PI * 0.75;
          const dist = 16 + sp * 108;
          ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#f97316';
          ctx.beginPath(); ctx.arc(cx + 10 + Math.cos(ang) * dist, benchY - 28 + Math.sin(ang) * dist + sp * sp * 42, 3 * (1 - sp * 0.4), 0, Math.PI * 2); ctx.fill();
        }
        ctx.font = '900 13px "Montserrat", sans-serif'; ctx.fillStyle = '#ea580c'; ctx.textAlign = 'center';
        ctx.fillText('🔥 ~3000°C (Сварка и резка стали!)', cx + 32, benchY - 122);
        drawBenchTag(cx, benchY + 24, 'Ацетилен (C₂H₂) сгорает в O₂ с температурой ~3000°C!');
      } else if (tool && !ok) {
        // Cold puff of non-flammable gas — no flame!
        for (let i = 0; i < 6; i++) {
          const gp = (state.t * 1.4 + i * 0.25) % 1;
          ctx.fillStyle = `rgba(148, 163, 184, ${(1 - gp) * 0.7})`;
          ctx.beginPath(); ctx.arc(cx - 4 + gp * 55, benchY - 48 + gp * 16, 7 + gp * 10, 0, Math.PI * 2); ctx.fill();
        }
        ctx.font = '900 13px "Montserrat", sans-serif'; ctx.fillStyle = '#dc2626'; ctx.textAlign = 'center';
        ctx.fillText('✕ Пламя не зажигается!', cx + 28, benchY - 102);
        drawBenchTag(cx, benchY + 24, '✕ Этот газ не подходит для газовой сварки металлов!');
      } else {
        drawBenchTag(cx, benchY + 24, 'Стальной лист и сварочная горелка · Какой газ подать?');
      }
      return;
    }

    // --- LIFE-3: LEAD-ACID CAR BATTERY (H2SO4 lights up the 12V bulb!) ---
    if (tid === 'life-3') {
      const lit = tool === 'h2so4';
      // Battery case cutaway
      ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = lit ? '#16a34a' : (tool && !ok ? '#dc2626' : '#1e293b');
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(cx - 90, benchY - 94, 180, 94, 10); ctx.fill(); ctx.stroke();

      // Liquid electrolyte fill
      if (tool) {
        const fillH = Math.min(1, p * 1.5) * 66;
        ctx.fillStyle = lit ? 'rgba(250, 204, 21, 0.55)' : 'rgba(148, 163, 184, 0.5)';
        ctx.fillRect(cx - 86, benchY - 4 - fillH, 172, fillH);
      }
      // Lead plates (Pb / PbO2) inside battery
      ctx.fillStyle = '#334155';
      [-58, -28, 2, 32, 62].forEach(dx => ctx.fillRect(cx + dx - 6, benchY - 82, 12, 68));
      // Terminals + and -
      ctx.fillStyle = '#dc2626'; ctx.fillRect(cx - 66, benchY - 108, 18, 14);
      ctx.fillStyle = '#2563eb'; ctx.fillRect(cx + 48, benchY - 108, 18, 14);
      ctx.font = '900 13px "Montserrat", sans-serif'; ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
      ctx.fillText('+', cx - 57, benchY - 100); ctx.fillText('−', cx + 57, benchY - 100);

      // Wires going up to a test light bulb!
      ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(cx - 57, benchY - 108); ctx.lineTo(cx - 57, benchY - 148); ctx.lineTo(cx - 16, benchY - 148); ctx.stroke();
      ctx.strokeStyle = '#2563eb';
      ctx.beginPath(); ctx.moveTo(cx + 57, benchY - 108); ctx.lineTo(cx + 57, benchY - 148); ctx.lineTo(cx + 16, benchY - 148); ctx.stroke();

      // Light bulb!
      const bulbOn = lit && p > 0.35;
      if (bulbOn) {
        const g = ctx.createRadialGradient(cx, benchY - 154, 4, cx, benchY - 154, 46);
        g.addColorStop(0, 'rgba(254, 240, 138, 0.95)'); g.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, benchY - 154, 46, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = bulbOn ? '#fde047' : '#f1f5f9'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(cx, benchY - 154, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#64748b'; ctx.fillRect(cx - 8, benchY - 138, 16, 10);

      drawBenchTag(cx, benchY + 24, bulbOn ? 'Раствор H₂SO₄ (~30%) — электролит заработал, ток пошёл (12 В)!' : (tool && !ok ? '✕ С этим раствором свинцовый аккумулятор не работает!' : 'Свинцовый автомобильный аккумулятор · Что залить внутрь?'));
      return;
    }

    // --- LIFE-4: BAKING DOUGH RISING WITH CO2 BUBBLES (NaHCO3!) ---
    if (tid === 'life-4') {
      const rising = tool === 'nahco3';
      const riseH = rising ? 24 + Math.min(1, p * 1.25) * 64 : 24;

      // Baking tin
      ctx.fillStyle = '#475569'; ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(cx - 82, benchY - 46); ctx.lineTo(cx + 82, benchY - 46);
      ctx.lineTo(cx + 70, benchY); ctx.lineTo(cx - 70, benchY);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      // Dough dome rising smoothly into fluffy golden muffin/cake!
      ctx.fillStyle = rising ? '#f59e0b' : (tool === 'cuso4' ? '#38bdf8' : '#fde68a');
      ctx.strokeStyle = rising ? '#b45309' : '#92400e'; ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cx - 76, benchY - 46);
      ctx.quadraticCurveTo(cx, benchY - 46 - riseH * 1.35, cx + 76, benchY - 46);
      ctx.closePath(); ctx.fill(); ctx.stroke();

      if (rising) {
        // CO2 bubbles escaping from rising fluffy dough!
        for (let i = 0; i < 10; i++) {
          const by = (state.t * 48 + i * 16) % 72;
          ctx.strokeStyle = '#ffffff'; ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.arc(cx - 48 + i * 10, benchY - 62 - riseH * 0.5 - by, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        ctx.font = '900 13px "Montserrat", sans-serif'; ctx.fillStyle = '#15803d'; ctx.textAlign = 'center';
        ctx.fillText('CO₂ ↑ Тесто стало пышным!', cx, benchY - 156);
        drawBenchTag(cx, benchY + 24, 'Пищевая сода (NaHCO₃) выделяет газ CO₂ — выпечка поднимается!');
      } else if (tool && !ok) {
        ctx.font = '900 13px "Montserrat", sans-serif'; ctx.fillStyle = '#dc2626'; ctx.textAlign = 'center';
        ctx.fillText(tool === 'cuso4' ? '☠️ ЯДОВИТО! Нельзя в пищу!' : '✕ Тесто не поднялось / несъедобно!', cx, benchY - 110);
        drawBenchTag(cx, benchY + 24, '✕ Это вещество нельзя использовать как разрыхлитель теста!');
      } else {
        drawBenchTag(cx, benchY + 24, 'Форма с тестом в духовке · Какую соль добавить для пышности?');
      }
      return;
    }

    // --- LIFE-5: WINDOW GLASS FURNACE (Na2CO3 + CaCO3 + SiO2 -> Crystal Glass!) ---
    const okGlass = tool === 'na2co3';
    const fx = cx - 124;
    // Glass melting furnace on left
    ctx.fillStyle = '#475569'; ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.roundRect(fx - 52, benchY - 96, 104, 96, [18, 18, 4, 4]); ctx.fill(); ctx.stroke();
    ctx.fillStyle = okGlass ? '#f97316' : '#334155';
    ctx.beginPath(); ctx.arc(fx, benchY - 38, 26, Math.PI, 0); ctx.lineTo(fx + 26, benchY - 10); ctx.lineTo(fx - 26, benchY - 10); ctx.closePath(); ctx.fill();
    drawFlame(fx, benchY - 10, okGlass ? 1.55 : 0.9);
    ctx.font = '900 10.5px "Montserrat", sans-serif'; ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center';
    ctx.fillText('1400°C', fx, benchY - 76);

    // Output window glass pane on the right (cleanly spaced!)
    const rx = cx + 114;
    if (okGlass) {
      const gw = 112 * Math.min(1, p * 1.3);
      ctx.fillStyle = 'rgba(186, 230, 253, 0.72)'; ctx.strokeStyle = '#0284c7'; ctx.lineWidth = 3;
      ctx.fillRect(rx - 56, benchY - 124, gw, 120); ctx.strokeRect(rx - 56, benchY - 124, gw, 120);
      // Sparkling diagonal glass reflections
      if (gw > 45) {
        ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(rx - 38, benchY - 94); ctx.lineTo(rx - 8, benchY - 116); ctx.moveTo(rx - 38, benchY - 66); ctx.lineTo(rx + 14, benchY - 112); ctx.stroke();
      }
      ctx.font = '900 12px "Montserrat", sans-serif'; ctx.fillStyle = '#0369a1';
      ctx.fillText('Оконное стекло', rx, benchY - 136);
      drawBenchTag(cx, benchY + 24, 'Сплавление Na₂CO₃ + CaCO₃ + SiO₂ даёт прозрачное оконное стекло!');
    } else if (tool && !ok) {
      // Smoke / failed melt
      for (let i = 0; i < 6; i++) {
        const sy = (state.t * 52 + i * 16) % 72;
        ctx.fillStyle = `rgba(148, 163, 184, ${(1 - sy / 72) * 0.75})`;
        ctx.beginPath(); ctx.arc(fx + Math.sin(state.t * 4 + i) * 14, benchY - 104 - sy, 10 + sy * 0.14, 0, Math.PI * 2); ctx.fill();
      }
      ctx.font = '900 13px "Montserrat", sans-serif'; ctx.fillStyle = '#dc2626';
      ctx.fillText('✕ Стекло не образуется!', rx, benchY - 64);
      drawBenchTag(cx, benchY + 24, '✕ Из этой смеси невозможно сварить оконное стекло!');
    } else {
      drawGoalArrow(cx - 2, benchY - 52, 'варка стекла');
      ctx.fillStyle = 'rgba(186, 230, 253, 0.45)'; ctx.strokeStyle = '#64748b'; ctx.lineWidth = 2.4;
      ctx.setLineDash([6, 4]);
      ctx.fillRect(rx - 44, benchY - 110, 88, 106); ctx.strokeRect(rx - 44, benchY - 110, 88, 106);
      ctx.setLineDash([]);
      ctx.font = '900 11.5px "Montserrat", sans-serif'; ctx.fillStyle = '#334155';
      ctx.fillText('Стекло (?)', rx, benchY - 122);
      drawBenchTag(cx, benchY + 24, 'Стекловаренная печь · Из какой смеси делают оконное стекло?');
    }
  }

  // ---------- SHARED 2.5D GLASSWARE HELPERS ----------
  function drawGlassBeaker(cx, botY, w, h, col, fill) {
    const x = cx - w / 2, topY = botY - h;
    ctx.fillStyle = 'rgba(30,41,59,0.16)';
    ctx.beginPath(); ctx.ellipse(cx, botY + 6, w * 0.52, 7, 0, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.42)';
    ctx.beginPath(); ctx.roundRect(x, topY, w, h, [2, 2, 10, 10]); ctx.fill();
    if (fill > 0.01) {
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.roundRect(x + 2, botY - h * fill, w - 4, h * fill - 1, [0, 0, 8, 8]); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(51,65,85,0.68)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.roundRect(x, topY, w, h, [2, 2, 10, 10]); ctx.stroke();
    // Specular highlight
    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.beginPath(); ctx.roundRect(x + 8, topY + 12, 6, h - 26, 3); ctx.fill();
  }

  function drawFlame(cx, baseY, scale = 1) {
    const flick = Math.sin(state.t * 18) * 2.5;
    const gr = ctx.createRadialGradient(cx, baseY - 14 * scale, 2, cx, baseY - 16 * scale, 26 * scale);
    gr.addColorStop(0, '#fef9c3'); gr.addColorStop(0.5, 'rgba(249,115,22,0.88)'); gr.addColorStop(1, 'rgba(249,115,22,0)');
    ctx.fillStyle = gr;
    ctx.beginPath(); ctx.ellipse(cx + flick * 0.3, baseY - 15 * scale, 13 * scale, (22 + flick * 0.5) * scale, 0, 0, Math.PI * 2); ctx.fill();
  }

  function drawBenchTag(cx, cy, text) {
    ctx.font = '900 12px "Montserrat", sans-serif';
    const tw = Math.min(viewW - 24, ctx.measureText(text).width + 20);
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect(cx - tw / 2, cy - 12, tw, 24, 999); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0f172a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, cx, cy + 0.5, tw - 12);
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

  btnStartGame.addEventListener('click', startNewSession);
  btnNext.addEventListener('click', loadNextTask);
  btnPlayAgain.addEventListener('click', startNewSession);
  btnSettings.addEventListener('click', () => settingsModal.classList.remove('hidden'));
  btnCloseSettings.addEventListener('click', () => { if (state.gameStarted) settingsModal.classList.add('hidden'); else window.location.href = '../../index.html'; });
  btnSound.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    btnSound.textContent = soundEnabled ? '🔊' : '🔇';
  });

  let selectedReason = 'Ошибка в химии / способе';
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
    reportContext.textContent = `ЕГЭ-25 (${t.id}): ${t.title}`;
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
      taskId: `EGE25-${t.id}`,
      category: `ЕГЭ-25 (${t.group})`,
      substanceA: t.title,
      substanceB: state.lastToolLabel || '—',
      lastReagent: state.lastToolLabel || '—',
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
    const ids = revParams.taskId ? [String(revParams.taskId)] : window.ChemLabReview.getGameIds('ege25');
    const pool = window.EGE25_TASKS.filter(t => ids.includes(String(t.id)));
    if (pool.length > 0) {
      state.queue = shuffle(pool);
      state.totalTasks = pool.length;
      state.solvedIds = new Set();
      state.retryIds = new Set();
      state.firstTryIds = new Set();
      state.everMissedIds = new Set();
      state.totalClicks = 0;
      state.correctClicks = 0;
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
