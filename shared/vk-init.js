// Безопасная инициализация VK Mini Apps (VK Bridge).
// Внутри ВКонтакте убирает экран загрузки; в обычном браузере ничего не ломает.
(function () {
  function initVK() {
    try {
      if (window.vkBridge && typeof window.vkBridge.send === 'function') {
        window.vkBridge.send('VKWebAppInit');
      }
    } catch (_) {}
  }

  // Если vkBridge уже загружен — вызываем сразу; иначе подгружаем официальный CDN
  if (window.vkBridge) {
    initVK();
  } else {
    const s = document.createElement('script');
    s.src = 'https://unpkg.com/@vkontakte/vk-bridge/dist/browser.min.js';
    s.async = true;
    s.onload = initVK;
    document.head.appendChild(s);
  }
})();
