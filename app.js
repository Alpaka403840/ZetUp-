// Точка входа: запуск, навигация, связка модулей.
const App = (() => {
  let me = null;

  function go(page) {
    $$('.page').forEach((p) => p.classList.remove('active'));
    $('page-' + page).classList.add('active');
    $$('.nav a').forEach((a) => a.classList.toggle('active', a.dataset.page === page));
    window.scrollTo(0, 0);
  }

  async function refreshBalance() {
    try {
      me = await Api.profile();
      Screens.renderProfile(me);
    } catch (e) { console.error(e); }
  }

  async function login() {
    try {
      me = await Api.login();
      Screens.renderHome(me);
      Screens.renderProfile(me);
      Screens.loadTransactions();
      Screens.loadGifts();
    } catch (e) {
      console.error('login', e);
      if (!window.Telegram?.WebApp?.initData) {
        toast('Открой через Telegram');
      }
    }
  }

  async function start() {
    const tg = window.Telegram?.WebApp;
    if (tg) { tg.ready(); tg.expand(); }

    // Навигация
    $$('.nav a').forEach((a) => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        go(a.dataset.page);
      });
    });

    // Экраны, которые не требуют логина
    Screens.renderCases();

    // Логин + данные
    await login();

    // Rocket
    Rocket.init();

    // Периодическое обновление баланса
    setInterval(refreshBalance, window.ZETUP_CONFIG.REFRESH_MS);
  }

  return { start, go, refreshBalance };
})();

// Экспортируем go глобально для onclick в HTML
window.go = App.go;
window.refreshBalance = App.refreshBalance;

document.addEventListener('DOMContentLoaded', App.start);