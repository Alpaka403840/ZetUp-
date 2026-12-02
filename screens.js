// Рендер и логика Home, Cases, Profile.
// Rocket — в rocket.js (там своя логика).

const Screens = {
  // ===== HOME =====
  renderHome(user) {
    const first = user?.first_name || 'друг';
    const photo = user?.photo_url;
    $('name-home').textContent = first;
    const av = $('av-home');
    if (photo) av.innerHTML = `<img src="${esc(photo)}">`;
    else av.textContent = (first || '?')[0].toUpperCase();

    // История раундов подтягивается из rocket.js через событие
    document.addEventListener('rocket:history', (e) => {
      const list = e.detail || [];
      $('home-history').innerHTML = list.length
        ? list.map((h) => pillHtml(h.crash)).join('')
        : '<span class="pill muted">Пока пусто</span>';
    }, { once: true });
  },

  // ===== CASES =====
  renderCases() {
    const items = [
      { emoji: '🧸', name: 'Мишка', rarity: 'common', color: '#8996B2' },
      { emoji: '🎩', name: 'Цилиндр', rarity: 'rare', color: '#4C7DFF' },
      { emoji: '💎', name: 'Кристалл', rarity: 'epic', color: '#72F0C0' },
      { emoji: '👑', name: 'Корона', rarity: 'legendary', color: '#FFB547' },
      { emoji: '🌟', name: 'Звезда', rarity: 'rare', color: '#4C7DFF' },
      { emoji: '🍀', name: 'Клевер', rarity: 'common', color: '#8996B2' },
      { emoji: '🔥', name: 'Пламя', rarity: 'epic', color: '#72F0C0' },
      { emoji: '🪐', name: 'Планета', rarity: 'legendary', color: '#FFB547' },
    ];
    $('cases-grid').innerHTML = items.map((i) => `
      <div class="glass tile">
        <div style="font-size:48px;margin-bottom:8px">${i.emoji}</div>
        <div style="font-weight:600;font-size:14px;margin-bottom:4px">${i.name}</div>
        <span class="badge" style="background:${i.color}22;color:${i.color}">${i.rarity}</span>
      </div>`).join('');
  },

  // ===== PROFILE =====
  renderProfile(user) {
    const first = user?.first_name || 'друг';
    const uname = user?.username;
    const photo = user?.photo_url;

    $('name-prof').textContent = first;
    $('tag-prof').textContent = uname ? '@' + uname : '';
    const av = $('av-prof');
    if (photo) av.innerHTML = `<img src="${esc(photo)}">`;
    else av.textContent = (first || '?')[0].toUpperCase();

    $('bal-ton').textContent = fmt(user?.balance_ton);
    $('bal-usdt').textContent = fmt(user?.balance_usdt);
    $('bal-points').textContent = user?.balance_points ?? 0;
  },

  async loadTransactions() {
    try {
      const txs = await Api.transactions();
      $('tx-list').innerHTML = txs.length
        ? txs.slice(0, 20).map((t) => `
          <div class="glass tx-row">
            <div>
              <div class="tx-type">${esc(t.type)}</div>
              <div class="muted-sm">${esc(t.currency)} · ${esc(t.status)}</div>
            </div>
            <div class="font-d tx-amt ${t.amount >= 0 ? 'mint' : 'pink'}">
              ${t.amount >= 0 ? '+' : ''}${fmt(t.amount)}
            </div>
          </div>`).join('')
        : '<div class="empty">Пока пусто</div>';
    } catch (e) { console.error(e); }
  },

  async loadGifts() {
    try {
      const inv = await Api.giftsInventory();
      $('gifts-grid').innerHTML = inv.length
        ? inv.map((g) => `
          <div class="glass tile">
            <div style="font-size:36px;margin-bottom:6px">${esc(g.emoji || '🎁')}</div>
            <div style="font-size:12px;font-weight:600;margin-bottom:8px">${esc(g.name || 'Gift')}</div>
            <button class="btn sec btn-sm" data-gift="${esc(g.gift_id)}">Вывести</button>
          </div>`).join('')
        : '<div class="empty" style="grid-column:1/-1">Нет подарков</div>';

      // Обработчики кнопок вывода
      $$('#gifts-grid [data-gift]').forEach((btn) => {
        btn.onclick = () => {
          window._selectedGift = btn.dataset.gift;
          $('gift-chat').value = '';
          openModal('modal-gift');
        };
      });
    } catch (e) { console.error(e); }
  },
};

// ===== ДЕЙСТВИЯ ПРОФИЛЯ (вызываются из HTML onclick) =====
function openDeposit() { openModal('modal-dep'); }
function openWithdraw() { openModal('modal-with'); }

async function doDeposit() {
  const amount = parseFloat($('dep-amount').value);
  if (!(amount > 0)) return toast('Сумма > 0');
  try {
    const r = await Api.depositIntent('TON', amount);
    alert(
      'Отправь ' + amount + ' TON на адрес:\n\n' + r.wallet +
      '\n\nКомментарий (обязательно!):\n' + r.comment +
      '\n\nПосле отправки tx_hash нужно подтвердить.'
    );
    closeModal('modal-dep');
  } catch (e) { toast(e.message); }
}

async function doWithdraw() {
  const amount = parseFloat($('with-amount').value);
  const addr = $('with-addr').value.trim();
  if (!(amount > 0)) return toast('Сумма > 0');
  if (!addr) return toast('Введи адрес');
  try {
    await Api.withdrawRequest('TON', amount, addr);
    toast('Запрос создан, ожидает подтверждения');
    closeModal('modal-with');
    await Screens.loadTransactions();
  } catch (e) { toast(e.message); }
}

async function syncGifts() {
  try {
    const r = await Api.giftsSync();
    toast('Синхронизировано: +' + (r.added || 0));
    await Screens.loadGifts();
  } catch (e) { toast(e.message); }
}

async function doWithdrawGift() {
  const chat = parseInt($('gift-chat').value);
  if (!chat || !window._selectedGift) return toast('Введи chat_id');
  try {
    await Api.giftWithdraw(window._selectedGift, chat);
    toast('Подарок передан');
    closeModal('modal-gift');
    await Screens.loadGifts();
  } catch (e) { toast(e.message); }
}