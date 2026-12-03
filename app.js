/* ZetUp: shared SPA navigation and backend bridge. */
(function () {
  'use strict';

  var tg = window.Telegram && window.Telegram.WebApp;
  var screenNames = ['home', 'cases', 'profile', 'rocket'];
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav a[data-screen]'));
  var api = window.ZetUp = window.ZetUp || {};
  var currentBalance = Number(api.balance) || 0;

  function formatBalance(value) {
    var number = Number(value);
    if (!Number.isFinite(number)) number = 0;
    return String(parseFloat(number.toFixed(2)));
  }

  function updateBalanceDisplays(value) {
    var formatted = formatBalance(value);
    document.querySelectorAll(
      '#screen-home .balance-top strong,' +
      '#screen-cases #topBalance,' +
      '#screen-profile #topBalance,' +
      '#screen-rocket #topBalance'
    ).forEach(function (node) {
      node.textContent = formatted;
    });
  }

  function setBalance(value) {
    var number = Number(value);
    if (!Number.isFinite(number)) number = 0;
    currentBalance = number;
    api.balance = number;
    updateBalanceDisplays(number);
    // Rocket owns its in-game balance state; keep it synchronized with the app.
    if (api.rocket && typeof api.rocket.setBalance === 'function') {
      api.rocket.setBalance(number);
    }
  }

  function showScreen(name) {
    if (screenNames.indexOf(name) === -1) name = 'home';

    screenNames.forEach(function (key) {
      var screen = document.getElementById('screen-' + key);
      if (screen) screen.classList.toggle('active', key === name);
    });

    // Rocket is opened from Home, so Home remains the active navigation tab.
    var navName = name === 'rocket' ? 'home' : name;
    navLinks.forEach(function (link) {
      var active = link.getAttribute('data-screen') === navName;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });

    if (tg && tg.HapticFeedback) {
      try { tg.HapticFeedback.selectionChanged(); } catch (error) {}
    }
    window.scrollTo(0, 0);
  }

  navLinks.forEach(function (link) {
    link.addEventListener('click', function (event) {
      event.preventDefault();
      showScreen(link.getAttribute('data-screen'));
    });
  });

  document.querySelectorAll('#screen-home .btn-play, #screen-home [data-open-rocket]')
    .forEach(function (button) {
      button.addEventListener('click', function (event) {
        event.preventDefault();
        showScreen('rocket');
      });
    });

  api.showScreen = showScreen;
  api.setBalance = setBalance;
  api.getBalance = function () { return currentBalance; };
  api.updateBalanceDisplays = updateBalanceDisplays;

  // Existing backend endpoint: this frontend bridge does not change backend.py.
  api.onBet = async function (amount) {
    var initData = tg && tg.initData ? tg.initData : '';
    var response = await fetch('http://localhost:8000/api/rocket/bet', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Init-Data': initData
      },
      body: JSON.stringify({ amount: Number(amount) })
    });
    if (!response.ok) {
      throw new Error('Не удалось отправить ставку: HTTP ' + response.status);
    }
    return response.json();
  };

  // Empty hooks reserved for the existing server/WebSocket integration.
  api.onSocketOpen = function () {};
  api.onSocketMessage = function () {};
  api.onSocketClose = function () {};
  api.onSocketError = function () {};

  if (tg) {
    try {
      tg.ready();
      tg.expand();
      tg.setHeaderColor('#060A12');
      tg.setBackgroundColor('#060A12');
    } catch (error) {}
  }

  // Loading screen: wait 2.5 seconds, then fade it out.
  var loader = document.getElementById('loader');
  window.setTimeout(function () {
    if (!loader) return;
    loader.classList.add('hidden');
    window.setTimeout(function () {
      if (loader.parentNode) loader.parentNode.removeChild(loader);
    }, 850);
  }, 2500);
})();
