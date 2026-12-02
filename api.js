// Все сетевые запросы к бэкенду. Никакой логики UI — только fetch.
const API = window.ZETUP_CONFIG.API;

function getInitData() {
  return window.Telegram?.WebApp?.initData || '';
}

async function req(path, opts = {}) {
  const r = await fetch(API + path, {
    ...opts,
    headers: {
      'Content-Type': 'application/json',
      'X-Init-Data': getInitData(),
      ...(opts.headers || {}),
    },
  });
  if (!r.ok) {
    const e = await r.json().catch(() => ({ detail: 'Ошибка сети' }));
    throw new Error(e.detail || `HTTP ${r.status}`);
  }
  return r.json();
}

const Api = {
  // --- AUTH ---
  login: () => req('/api/auth/login', { method: 'POST' }),

  // --- PROFILE ---
  profile: () => req('/api/profile'),
  transactions: () => req('/api/profile/transactions'),

  // --- ПЛАТЕЖИ ---
  depositIntent: (currency, amount) =>
    req('/api/payments/deposit-intent', { method: 'POST', body: JSON.stringify({ currency, amount }) }),
  confirmDeposit: (tx_hash) =>
    req('/api/payments/confirm', { method: 'POST', body: JSON.stringify({ tx_hash }) }),
  withdrawRequest: (currency, amount, address) =>
    req('/api/payments/withdraw-request', { method: 'POST', body: JSON.stringify({ currency, amount, address }) }),

  // --- ПОДАРКИ ---
  giftsInventory: () => req('/api/gifts/inventory'),
  giftsSync: () => req('/api/gifts/sync', { method: 'POST' }),
  giftWithdraw: (gift_id, target_chat_id) =>
    req('/api/gifts/withdraw', { method: 'POST', body: JSON.stringify({ gift_id, target_chat_id }) }),

  // --- ROCKET ---
  rocketState: () => req('/api/rocket/state'),
  rocketBet: (amount, auto_cashout = null) =>
    req('/api/rocket/bet', { method: 'POST', body: JSON.stringify({ amount, auto_cashout }) }),
  rocketCashout: () => req('/api/rocket/cashout', { method: 'POST' }),
};