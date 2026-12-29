// Вставьте этот скрипт в Google Таблицу:
// Расширения -> Apps Script -> вставьте код -> Начать развёртывание -> Веб-приложение
// Доступ: «Все» (Anyone) -> Скопируйте URL и вставьте его в game.js (переменная GOOGLE_SHEETS_WEBHOOK_URL).

function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

  // Создаём заголовки при первом обращении
  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      'Дата и время',
      'ID задания',
      'Раздел',
      'Вещество А',
      'Вещество Б',
      'Последний реактив',
      'Причина',
      'Комментарий'
    ]);
  }

  var data = JSON.parse(e.postData.contents);
  sheet.appendRow([
    new Date(),
    data.taskId || '',
    data.category || '',
    data.substanceA || '',
    data.substanceB || '',
    data.lastReagent || '',
    data.reason || '',
    data.comment || ''
  ]);

  return ContentService
    .createTextOutput(JSON.stringify({ status: 'ok' }))
    .setMimeType(ContentService.MimeType.JSON);
}
