/* ZetUp shared frontend runtime. No backend or payment processing is included. */
(function () {
  'use strict';

  var DEMO_BALANCE_KEY = 'zetup.demoBalance';
  var tg = window.Telegram && window.Telegram.WebApp;
  var balance = 0;
  try { balance = Number(localStorage.getItem(DEMO_BALANCE_KEY) || 0) || 0; } catch (e) {}

  function showBalance(value) {
    var number = Math.max(0, Number(value) || 0);
    var node = document.getElementById('topBalance') || document.querySelector('.balance-top strong');
    if (node) node.textContent = String(Number(number.toFixed(2)));
  }

  window.ZetUp = window.ZetUp || {};
  var pageSetBalance = window.ZetUp.setBalance;
  window.ZetUp.setBalance = function (value) {
    balance = Math.max(0, Number(value) || 0);
    try { localStorage.setItem(DEMO_BALANCE_KEY, String(balance)); } catch (e) {}
    if (typeof pageSetBalance === 'function') pageSetBalance(balance);
    else showBalance(balance);
  };
  window.ZetUp.setBalance(balance);

  // Keep the shared balance visible even on screens without a page-specific hook.
  showBalance(balance);

  if (tg) {
    try {
      tg.ready();
      tg.expand();
      tg.setHeaderColor('#090B08');
      tg.setBackgroundColor('#090B08');
    } catch (e) {}
  }

  // Mark the current destination in the common bottom navigation.
  var page = (document.body && document.body.dataset.page) || 'home';
  var destination = {
    cases: 'cases.html',
    home: 'index.html',
    profile: 'profile.html'
  };
  document.querySelectorAll('.nav a').forEach(function (link) {
    var href = link.getAttribute('href');
    var active = href === destination[page];
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });

  // The case page remains a front-end preview until a bot/backend is connected.
  if (page === 'cases' && typeof window.ZetUp.onOpenCase !== 'function') {
    window.ZetUp.onOpenCase = function () {
      window.alert('Предпросмотр кейсов. Открытие и выдача подарков будут подключены после интеграции Telegram-бота.');
    };
  }

  // The old standalone splash was an empty placeholder; show a short brand loader on home.
  var loader = document.getElementById('zetup-loader');
  if (loader) {
    window.setTimeout(function () {
      loader.classList.add('is-hidden');
      window.setTimeout(function () { loader.remove(); }, 260);
    }, 420);
  }
})();
