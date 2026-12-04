/* ZetUp shared runtime. Telegram identity is accepted only after server-side initData validation. */
(function () {
  'use strict';
  var cfg = window.ZETUP_CONFIG || {};
  var tg = window.Telegram && window.Telegram.WebApp;
  var page = (document.body && document.body.dataset.page) || 'home';
  var loader = document.getElementById('zetup-loader');
  var balance = 0;
  function showBalance(value) {
    var node = document.getElementById('topBalance') || document.querySelector('.balance-top strong');
    if (node) node.textContent = String(Number((Math.max(0, Number(value) || 0)).toFixed(2)));
  }
  window.ZetUp = window.ZetUp || {};
  var pageSetBalance = window.ZetUp.setBalance;
  window.ZetUp.setBalance = function (value) {
    balance = Math.max(0, Number(value) || 0);
    if (typeof pageSetBalance === 'function') pageSetBalance(balance); else showBalance(balance);
  };
  window.ZetUp.setBalance(balance);
  showBalance(balance);

  if (tg) {
    try { tg.ready(); tg.expand(); tg.setHeaderColor('#090B08'); tg.setBackgroundColor('#090B08'); } catch (e) {}
  }
  function gate(message, retry) {
    var el = document.getElementById('zetup-auth');
    if (!el) {
      el = document.createElement('div'); el.id = 'zetup-auth';
      el.innerHTML = '<div class="auth-card"><div class="auth-logo">Z</div><h1>ZetUp</h1><p id="zetup-auth-message"></p><button id="zetup-auth-retry" type="button">Повторить</button></div>';
      document.body.appendChild(el);
    }
    el.hidden = false;
    var msg = document.getElementById('zetup-auth-message'); if (msg) msg.textContent = message;
    var btn = document.getElementById('zetup-auth-retry');
    if (btn) { btn.hidden = !retry; btn.onclick = retry || null; }
  }
  function authenticate() {
    if (!tg || !tg.initData) {
      gate('Открой ZetUp из Telegram через кнопку меню бота. Авторизация выполняется автоматически.', false);
      return;
    }
    var base = cfg.API_BASE || '';
    fetch(base + '/api/auth', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ init_data: tg.initData }) })
      .then(function (r) { if (!r.ok) throw new Error('auth'); return r.json(); })
      .then(function (data) {
        if (!data || !data.ok || !data.user) throw new Error('auth');
        window.ZetUp.user = data.user;
        window.ZetUp.setBalance(data.user.balance);
        document.dispatchEvent(new CustomEvent('zetup:me', {detail: data.user}));
        document.documentElement.dataset.authenticated = 'true';
        var auth = document.getElementById('zetup-auth'); if (auth) auth.remove();
        if (loader) { loader.classList.add('is-hidden'); window.setTimeout(function(){loader.remove();},260); }
      })
      .catch(function () {
        gate('Не удалось подтвердить Telegram-аккаунт. Проверь, что бот и API запущены, затем повтори вход.', authenticate);
      });
  }
  authenticate();

  var destination = { cases:'cases.html', home:'index.html', profile:'profile.html' };
  document.querySelectorAll('.nav a').forEach(function (link) {
    var active = link.getAttribute('href') === destination[page];
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current','page'); else link.removeAttribute('aria-current');
  });
  if (page === 'cases' && typeof window.ZetUp.onOpenCase !== 'function') {
    window.ZetUp.onOpenCase = function () { window.alert('Открытие кейсов подключается к серверу после настройки выдачи подарков.'); };
  }
})();
