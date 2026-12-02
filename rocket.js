// Вся логика игры Rocket: WebSocket, ставки, кэшаут, история.
const Rocket = (() => {
  let ws = null;
  let status = 'waiting';
  let betPlaced = false;
  let cashedOut = null;
  let history = [];

  function wsUrl() {
    const base = window.ZETUP_CONFIG.API;
    const proto = base.startsWith('https') ? 'wss' : 'ws';
    return base.replace(/^https?/, proto) + window.ZETUP_CONFIG.ROCKET_WS_PATH;
  }

  function setStatus(s) {
    status = s;
    const el = $('r-status');
    const map = {
      waiting: { c: 'var(--blue)', t: 'Ожидание', b: 'rgba(76,125,255,.15)' },
      flying: { c: 'var(--mint)', t: 'Полёт', b: 'rgba(114,240,192,.15)' },
      crashed: { c: 'var(--pink)', t: 'Краш', b: 'rgba(255,93,145,.15)' },
    };
    el.textContent = map[s].t;
    el.style.color = map[s].c;
    el.style.background = map[s].b;
    $('r-emoji').style.animation = s === 'flying' ? 'drift 1.5s infinite' : 'none';
    updateBtn();
  }

  function setMult(v) {
    const el = $('r-mult');
    el.textContent = '×' + parseFloat(v).toFixed(2);
    el.style.color =
      status === 'crashed' ? 'var(--pink)'
      : status === 'flying' ? 'var(--mint)'
      : 'var(--blue)';
  }

  function pushHistory(crash) {
    history.unshift({ crash });
    history = history.slice(0, 20);
    $('r-history').innerHTML = history.map((h) => pillHtml(h.crash)).join('');
    document.dispatchEvent(new CustomEvent('rocket:history', { detail: history }));
  }

  function updateBtn() {
    const b = $('bet-btn');
    if (betPlaced && status === 'flying' && cashedOut === null) {
      b.textContent = 'Забрать';
      b.className = 'btn mint';
      b.disabled = false;
      b.onclick = cashout;
    } else if (betPlaced && status === 'flying' && cashedOut !== null) {
      b.textContent = 'Выведено ×' + cashedOut;
      b.disabled = true;
    } else if (betPlaced) {
      b.textContent = 'Ожидание раунда';
      b.disabled = true;
    } else {
      b.textContent = 'Поставить';
      b.className = 'btn';
      b.disabled = false;
      b.onclick = placeBet;
    }
  }

  async function placeBet() {
    const amount = parseFloat($('bet-amount').value);
    if (!(amount > 0)) return toast('Сумма > 0');
    try {
      await Api.rocketBet(amount);
      betPlaced = true;
      toast('Ставка принята');
      updateBtn();
      if (window.refreshBalance) window.refreshBalance();
    } catch (e) { toast(e.message); }
  }

  async function cashout() {
    try {
      const r = await Api.rocketCashout();
      cashedOut = parseFloat(r.multiplier).toFixed(2);
      toast('Выведено ×' + cashedOut + ' — ' + r.win + ' TON');
      updateBtn();
      if (window.refreshBalance) window.refreshBalance();
    } catch (e) { toast(e.message); }
  }

  function connect() {
    ws = new WebSocket(wsUrl());
    ws.onmessage = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.type === 'round_start') {
        setStatus('waiting'); setMult(1);
        $('r-hash').textContent = 'hash: ' + m.hash.slice(0, 32) + '…';
        betPlaced = false; cashedOut = null; updateBtn();
      }
      if (m.type === 'flying') { setStatus('flying'); setMult(m.multiplier); }
      if (m.type === 'tick') { setMult(m.multiplier); }
      if (m.type === 'crashed') {
        setStatus('crashed'); setMult(m.crash);
        $('r-hash').textContent = 'seed: ' + m.seed.slice(0, 32) + '…';
        pushHistory(m.crash);
        betPlaced = false; cashedOut = null; updateBtn();
        if (window.refreshBalance) window.refreshBalance();
      }
    };
    ws.onclose = () => setTimeout(connect, 2000);
    ws.onerror = () => {};
  }

  async function init() {
    try {
      const s = await Api.rocketState();
      if (s.status && s.status !== 'idle') {
        setStatus(s.status);
        setMult(s.multiplier || 1);
        if (s.hash) $('r-hash').textContent = 'hash: ' + s.hash.slice(0, 32) + '…';
      }
      if (s.history) {
        history = s.history.slice();
        $('r-history').innerHTML = history.map((h) => pillHtml(h.crash)).join('');
        document.dispatchEvent(new CustomEvent('rocket:history', { detail: history }));
      }
    } catch (e) {}
    connect();
  }

  return { init };
})();