// Единственное место, где меняешь адрес бэкенда.
// В проде — твой ngrok/VPS URL. Локально — http://localhost:8000
window.ZETUP_CONFIG = {
  API: 'http://localhost:8000',
  APP_NAME: 'ZetUp',
  REFRESH_MS: 10000,          // как часто обновлять баланс
  ROCKET_WS_PATH: '/api/rocket/ws',
};