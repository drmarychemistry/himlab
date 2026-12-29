// Общее хранилище заданий «Нужно повторить» для всех мини-игр ХимЛаб ЕГЭ.
// Задание попадает сюда, если не получилось с первой попытки.
// Удаляется отсюда ТОЛЬКО когда ученик решит его с ПЕРВОЙ попытки!
(function () {
  const STORAGE_KEY = 'chemlab_ege_review_v1';
  const GAMES = ['ege24', 'ege21', 'chains', 'ege25'];

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      const out = {};
      GAMES.forEach(g => {
        out[g] = Array.isArray(parsed[g]) ? parsed[g] : [];
      });
      return out;
    } catch (_) {
      return { ege24: [], ege21: [], chains: [], ege25: [] };
    }
  }

  function save(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (_) {}
  }

  window.ChemLabReview = {
    add(gameKey, taskId, title) {
      if (!GAMES.includes(gameKey)) return;
      const sid = String(taskId);
      const data = load();
      const idx = data[gameKey].findIndex(x => String(x.id) === sid);
      const entry = { id: sid, title: title || sid, updatedAt: Date.now() };
      if (idx >= 0) data[gameKey][idx] = entry;
      else data[gameKey].unshift(entry);
      save(data);
    },

    remove(gameKey, taskId) {
      if (!GAMES.includes(gameKey)) return;
      const sid = String(taskId);
      const data = load();
      const next = data[gameKey].filter(x => String(x.id) !== sid);
      if (next.length !== data[gameKey].length) {
        data[gameKey] = next;
        save(data);
      }
    },

    getGameItems(gameKey) {
      return load()[gameKey] || [];
    },

    getGameIds(gameKey) {
      return (load()[gameKey] || []).map(x => String(x.id));
    },

    getAll() {
      return load();
    },

    count() {
      const data = load();
      return GAMES.reduce((sum, g) => sum + data[g].length, 0);
    },

    getUrlParams() {
      const sp = new URLSearchParams(window.location.search);
      return {
        isReview: sp.get('review') === '1',
        taskId: sp.get('taskId') || null,
      };
    },
  };
})();
