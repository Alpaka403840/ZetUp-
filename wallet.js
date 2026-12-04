/* ZetUp gift-only balance panel */
(function () {
  'use strict';
  var cfg = window.ZETUP_CONFIG || {};
  var receiver = String(cfg.GIFT_RECEIVER_USERNAME || '').replace(/^@/, '').trim();
  var modal;

  function createModal() {
    if (modal) return modal;
    modal = document.createElement('div');
    modal.className = 'wallet-overlay';
    modal.id = 'zetup-wallet';
    modal.hidden = true;
    modal.innerHTML = `
      <button class="wallet-backdrop" type="button" aria-label="Закрыть окно"></button>
      <section class="wallet-sheet" role="dialog" aria-modal="true" aria-labelledby="wallet-title">
        <div class="wallet-grabber"></div>
        <header class="wallet-head">
          <div><span class="wallet-eyebrow">ZETUP WALLET</span><h2 id="wallet-title">Пополнение</h2></div>
          <button class="wallet-close" type="button" aria-label="Закрыть">×</button>
        </header>
        <div class="wallet-balance-card">
          <span class="wallet-balance-label">ТВОЙ БАЛАНС</span>
          <div class="wallet-balance-value"><strong id="wallet-balance-value">0</strong><span class="wallet-gram">G</span></div>
          <span class="wallet-balance-note">Баланс ZetUp</span>
        </div>
        <div class="wallet-section-title">Способ пополнения</div>
        <article class="wallet-method">
          <div class="wallet-method-icon" aria-hidden="true">🎁</div>
          <div class="wallet-method-copy">
            <strong>Telegram-подарки</strong>
            <span>Отправь подарок на аккаунт проекта. После проверки мы зачислим пополнение.</span>
          </div>
          <span class="wallet-method-check">✓</span>
        </article>
        <div class="wallet-notice"><span class="wallet-notice-dot"></span><div><strong>Только подарки</strong><p>Пополнение криптовалютой пока недоступно. Мы сообщим, когда появятся новые способы.</p></div></div>
        <a class="wallet-action" id="wallet-send-gift" href="#" target="_blank" rel="noopener">Отправить подарок <span aria-hidden="true">↗</span></a>
        <p class="wallet-footnote" id="wallet-footnote">Зачисление выполняется после проверки подарка администратором. Не отправляй подарок до подтверждения условий.</p>
      </section>`;
    document.body.appendChild(modal);
    modal.querySelector('.wallet-backdrop').addEventListener('click', close);
    modal.querySelector('.wallet-close').addEventListener('click', close);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) close(); });
    var action = modal.querySelector('#wallet-send-gift');
    if (receiver) {
      action.href = 'https://t.me/' + encodeURIComponent(receiver);
    } else {
      action.classList.add('is-disabled');
      action.removeAttribute('href');
      action.addEventListener('click', function (e) {
        e.preventDefault();
        modal.querySelector('#wallet-footnote').textContent = 'Сначала укажи GIFT_RECEIVER_USERNAME в config.js — тогда здесь появится ссылка на аккаунт для отправки подарка.';
      });
    }
    return modal;
  }
  function open() {
    var el = createModal();
    var top = document.getElementById('topBalance');
    var value = top ? top.textContent.trim() : '0';
    var balance = el.querySelector('#wallet-balance-value');
    if (balance) balance.textContent = value || '0';
    el.hidden = false;
    document.body.classList.add('wallet-open');
    var closeButton = el.querySelector('.wallet-close');
    if (closeButton) closeButton.focus();
  }
  function close() {
    if (!modal) return;
    modal.hidden = true;
    document.body.classList.remove('wallet-open');
  }
  document.addEventListener('click', function (e) {
    var trigger = e.target.closest('.balance-top, .gram-icon');
    if (!trigger) return;
    e.preventDefault();
    open();
  });
  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.balance-top').forEach(function (node) {
      node.setAttribute('role', 'button');
      node.setAttribute('tabindex', '0');
      node.setAttribute('aria-label', 'Открыть пополнение подарками');
      node.setAttribute('title', 'Пополнить подарками');
      node.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
      });
    });
  });
})();
