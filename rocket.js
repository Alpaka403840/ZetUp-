
(function(){
  /* Rocket receives round state and other players only from the server. Demo mode is disabled. */
  var DEMO = false, MIN_BET = 0.1, MAX_MULT = 50;

  var tg = window.Telegram && window.Telegram.WebApp;
  var root = document.getElementById('screen-rocket');
  function $(id){ return root.querySelector('#' + id); }
  function fmt(n){ return n.toFixed(2); }
  function haptic(k, t){ try { if (tg && tg.HapticFeedback) tg.HapticFeedback[k](t); } catch(e){} }
  function el(tag, cls, text){ var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  var GRAM_SVG = '<svg viewBox="0 0 24 24"><path d="M4.2 8.2 8.1 3.5h7.8l3.9 4.7L12 20.5 4.2 8.2Z"/><path d="M4.2 8.2h15.6M8.1 3.5 12 20.5l3.9-17"/></svg>';
  function gramIcon(){ var s = el('span', 'gram-icon'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = GRAM_SVG; return s; }

  var myName = 'Ты';
  if (tg) {
    try { tg.ready(); tg.expand(); tg.setHeaderColor('#060A12'); tg.setBackgroundColor('#060A12'); } catch(e){}
    var u = tg.initDataUnsafe && tg.initDataUnsafe.user;
    if (u) {
      myName = u.first_name || myName;
      $('initial').textContent = myName.charAt(0).toUpperCase();
      if (u.photo_url) { var im = new Image(); im.alt = ''; im.src = u.photo_url; im.onload = function(){ $('avatar').innerHTML = ''; $('avatar').appendChild(im); }; }
    }
  }

  var game = $('game'), multNum = $('multNum'), arcA = $('arcA'), arcB = $('arcB'), arcC = $('arcC'), rk = $('rk'), bst = $('bst'),
      timerBar = $('timerBar'), btn = $('betBtn'), hist = $('hist'), list = $('betList'),
      sheet = $('sheet'), sheetBg = $('sheetBg'), sbtn = $('sheetBtn'),
      amt = $('amount'), field = $('field'), half = $('half'), dbl = $('dbl');
  var balance = (window.ZetUp && typeof window.ZetUp.getBalance === 'function') ? Number(window.ZetUp.getBalance()) || 0 : 0,
      state = 'wait', cur = 1, bet = null, mine = null, bets = [], rid = 0, queued = null,
      tab = 'gram', auto = { on: false, at: 2.0 };

  function showBalance(){
    $('topBalance').textContent = String(parseFloat(balance.toFixed(2)));
    $('sheetBal').textContent = fmt(balance);
    if (window.ZetUp && typeof window.ZetUp.updateBalanceDisplays === 'function') {
      window.ZetUp.updateBalanceDisplays(balance);
    }
  }
  showBalance();

  /* ----- главная кнопка ----- */
  function setBtn(b, cls, text, disabled){ b.className = 'btn ' + cls; b.textContent = text; b.disabled = !!disabled; }
  function canBet(){ return !queued && (!bet || (state === 'fly' && bet.out !== null)); }
  function renderBtn(){
    var c = 'btn-muted ';
    if (queued || (state === 'wait' && bet)) setBtn(btn, 'btn-cancel big', 'Отмена');
    else if (state === 'fly' && bet && bet.out === null) setBtn(btn, 'btn-cash big', 'Забрать (' + fmt(bet.amount * cur) + ' Gram)');
    else if (state === 'crash' && bet) setBtn(btn, c + (bet.out === null ? 'btn-lose big' : 'btn-win big'), bet.out === null ? 'Проигрыш −' + fmt(bet.amount) + ' Gram' : 'Выигрыш +' + fmt(bet.out) + ' Gram', true);
    else setBtn(btn, 'btn-primary big', 'Сделать ставку');
    renderSheetBtn();
  }

  /* ----- UI-функции (их же дёргает сервер) ----- */
  function multText(m){ multNum.textContent = (state === 'wait' ? 'РАУНД' : fmt(m) + 'x'); }
  /* дуга за ракетой: ракета едет по кривой Безье, 50x = конец дуги */
  var P = [[32,230],[165,228],[252,186],[304,40]], fx = 32, fy = 230;
  function lp(a, b, t){ return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
  function drawArc(m){
    var p = m > 1 ? Math.min(1, Math.log(m) / Math.log(MAX_MULT)) : 0,
        a = lp(P[0], P[1], p), b = lp(P[1], P[2], p), c = lp(P[2], P[3], p), d = lp(a, b, p), e = lp(b, c, p), f = lp(d, e, p),
        dd = 'M' + P[0] + ' C' + a + ' ' + d + ' ' + f;
    fx = f[0]; fy = f[1];
    arcC.setAttribute('d', dd); arcB.setAttribute('d', '');
    arcA.setAttribute('d', '');
    rk.setAttribute('transform', 'translate(' + fx.toFixed(1) + ' ' + fy.toFixed(1) + ') rotate(' + (18 + 0.45 * Math.atan2(e[0] - d[0], d[1] - e[1]) * 180 / Math.PI).toFixed(1) + ')');
  }
  function uiWait(hash){
    state = 'wait'; cur = 1; bet = null; mine = null; bets = []; rid++;
    if (queued) { bet = { amount: queued, out: null, mult: null }; mine = { id: 'me', me: true, name: myName, amount: queued, mult: null, out: null, lost: false }; bets = [mine]; queued = null; }
    game.dataset.state = 'wait';
    multText(1); drawArc(1);
    renderBets(); renderBtn();
  }
  function uiFly(m){
    m = Math.min(m, MAX_MULT); cur = m;
    if (state !== 'fly') { state = 'fly'; game.dataset.state = 'fly'; renderBtn(); haptic('impactOccurred', 'light'); }
    multText(m); drawArc(m);
    if (bet && bet.out === null) {
      if (auto.on && m >= auto.at) doCashout(auto.at);
      else btn.textContent = 'Забрать (' + fmt(bet.amount * m) + ' Gram)';
    }
  }
  function uiCrash(m){
    m = Math.min(m, MAX_MULT); state = 'crash'; cur = m;
    game.dataset.state = 'crash'; multText(m); drawArc(m); bst.setAttribute('cx', fx); bst.setAttribute('cy', fy);
    bets.forEach(function(b){ if (b.out == null) b.lost = true; });
    addRound(m, true); renderBets(); renderBtn();
    haptic('notificationOccurred', bet && bet.out === null ? 'error' : 'warning');
  }

  /* ----- история ----- */
  function addRound(m, isNew){
    var d = el('div', 'rd ' + (m < 1.5 ? 'r' : m < 2 ? 'g' : m < 5 ? 'b' : m < 10 ? 'p' : 'y') + (isNew ? ' new' : ''), fmt(m) + 'x');
    hist.insertBefore(d, hist.firstChild);
    while (hist.children.length > 24) hist.removeChild(hist.lastChild);
    hist.scrollLeft = 0;
  }
  

  /* ----- ставки игроков ----- */
  function tint(name){ var h = 0; for (var i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % 360;
    return 'linear-gradient(145deg,hsl(' + h + ' 55% 38%),hsl(' + ((h + 40) % 360) + ' 55% 20%))'; }
  function renderBets(){
    list.innerHTML = '';
    $('betsCard').hidden = !bets.length;
    bets.slice(0, 40).forEach(function(b){
      var row = el('div', 'pl' + (b.me ? ' me' : '')), av = el('div', 'pav'), name = b.name || 'Игрок';
      if (b.photo) { var im = new Image(); im.alt = ''; im.src = b.photo; av.appendChild(im); }
      else { av.textContent = name.charAt(0).toUpperCase(); av.style.background = tint(name); }
      var info = el('div', 'pinfo'), pill = el('div', 'pamt');
      info.appendChild(el('div', 'pname', name));
      pill.appendChild(gramIcon()); pill.appendChild(document.createTextNode(fmt(b.amount)));
      if (b.mult) pill.appendChild(el('span', 'pmul', '×' + fmt(b.mult)));
      info.appendChild(pill); row.appendChild(av); row.appendChild(info);
      if (b.out != null || b.lost) {
        var out = el('div', 'pout ' + (b.out != null ? 'win' : 'lose'));
        out.appendChild(gramIcon());
        out.appendChild(document.createTextNode(b.out != null ? fmt(b.out) : '−' + fmt(b.amount)));
        row.appendChild(out);
      }
      list.appendChild(row);
    });
  }
  /* ----- ставка / вывод ----- */
  function readAmount(){ return parseFloat(String(amt.value).replace(',', '.')); }
  function clampAmount(v){ var hi = Math.max(balance, MIN_BET); return Math.floor(Math.max(MIN_BET, Math.min(v, hi)) * 100) / 100; }
  function placeBet(a){
    var later = state !== 'wait';
    balance -= a; showBalance();
    if (later) queued = a;
    else {
      bet = { amount: a, out: null, mult: null };
      mine = { id: 'me', me: true, name: myName, amount: a, mult: null, out: null, lost: false };
      bets.unshift(mine); renderBets();
    }
    renderBtn(); haptic('impactOccurred', 'medium');
    if (window.ZetUp.onBet) window.ZetUp.onBet(a, auto.on ? auto.at : null, later);
  }
  function cancelBet(){
    var a = 0;
    if (queued) { a = queued; queued = null; }
    else if (state === 'wait' && bet) { a = bet.amount; bet = null; mine = null; bets = bets.filter(function(b){ return !b.me; }); renderBets(); }
    else return;
    balance += a; showBalance(); renderBtn(); haptic('impactOccurred', 'light');
    if (window.ZetUp.onCancel) window.ZetUp.onCancel();
  }
  function doCashout(m){
    if (!bet || bet.out !== null) return;
    bet.out = bet.amount * m; bet.mult = m; balance += bet.out; showBalance();
    if (mine) { mine.out = bet.out; mine.mult = m; }
    renderBets(); renderBtn(); haptic('notificationOccurred', 'success');
    if (window.ZetUp.onCashout) window.ZetUp.onCashout(m);
  }
  btn.addEventListener('click', function(){
    if (queued || (state === 'wait' && bet)) cancelBet();
    else if (state === 'fly' && bet && bet.out === null) doCashout(cur);
    else if (canBet()) openSheet();
  });

  /* ----- bottom sheet ----- */
  function renderSheetBtn(){
    var a = readAmount();
    if (tab === 'gifts' || a > balance) setBtn(sbtn, 'btn-primary', 'Пополнить');
    else if (!canBet()) setBtn(sbtn, 'btn-muted', 'Ставка уже сделана', true);
    else if (a >= MIN_BET) setBtn(sbtn, 'btn-primary', (state === 'wait' ? 'Поставить ' : 'На след. раунд · ') + fmt(a) + ' Gram');
    else setBtn(sbtn, 'btn-primary', 'Введи сумму');
  }
  function openSheet(){ sheet.classList.add('open'); sheetBg.classList.add('open'); sheet.setAttribute('aria-hidden', 'false'); renderSheetBtn(); haptic('impactOccurred', 'light'); }
  function closeSheet(){ sheet.classList.remove('open'); sheetBg.classList.remove('open'); sheet.setAttribute('aria-hidden', 'true'); }
  sheetBg.addEventListener('click', closeSheet);
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape') closeSheet(); });

  var sy = null, dy = 0, grab = $('grab');
  grab.addEventListener('touchstart', function(e){ sy = e.touches[0].clientY; dy = 0; sheet.classList.add('drag'); }, { passive: true });
  grab.addEventListener('touchmove', function(e){ if (sy == null) return; dy = Math.max(0, e.touches[0].clientY - sy); sheet.style.transform = 'translateY(' + dy + 'px)'; }, { passive: true });
  grab.addEventListener('touchend', function(){ sheet.classList.remove('drag'); sheet.style.transform = ''; if (dy > 90) closeSheet(); sy = null; dy = 0; });

  document.querySelectorAll('.seg button').forEach(function(b){
    b.addEventListener('click', function(){
      tab = b.dataset.tab;
      document.querySelectorAll('.seg button').forEach(function(x){ x.classList.toggle('on', x === b); });
      $('panGram').hidden = tab !== 'gram'; $('panGifts').hidden = tab !== 'gifts';
      haptic('selectionChanged'); renderSheetBtn();
    });
  });
  amt.addEventListener('input', function(){ amt.value = amt.value.replace(/[^0-9.,]/g, ''); renderSheetBtn(); });
  half.addEventListener('click', function(){ amt.value = String(clampAmount((readAmount() || MIN_BET) / 2)); haptic('selectionChanged'); renderSheetBtn(); });
  dbl.addEventListener('click', function(){ amt.value = String(clampAmount((readAmount() || MIN_BET) * 2)); haptic('selectionChanged'); renderSheetBtn(); });

  /* авто-вывод */
  var sw = $('autoSw'), stp = $('stp');
  function showAuto(){ $('autoVal').textContent = 'x' + auto.at.toFixed(1); }
  sw.addEventListener('click', function(){ auto.on = !auto.on; sw.setAttribute('aria-checked', String(auto.on)); stp.classList.toggle('off', !auto.on); haptic('selectionChanged'); });
  function stepAuto(dir){
    var v = auto.at, st = dir > 0 ? (v < 2 ? 0.1 : v < 10 ? 0.5 : 1) : (v <= 2 ? 0.1 : v <= 10 ? 0.5 : 1);
    auto.at = Math.min(MAX_MULT, Math.max(1.1, Math.round((v + dir * st) * 10) / 10)); showAuto(); haptic('selectionChanged');
  }
  $('aMinus').addEventListener('click', function(){ stepAuto(-1); });
  $('aPlus').addEventListener('click', function(){ stepAuto(1); });
  showAuto();

  function deposit(){
    haptic('impactOccurred', 'light');
    if (window.ZetUp.onDeposit) window.ZetUp.onDeposit(tab);
    
  }
  sbtn.addEventListener('click', function(){
    var a = readAmount();
    if (tab === 'gifts' || a > balance) return deposit();
    if (!canBet()) return;
    if (!(a >= MIN_BET)) { haptic('notificationOccurred', 'error'); field.animate([{transform:'translateX(-5px)'},{transform:'translateX(5px)'},{transform:'translateX(0)'}], { duration: 220 }); return; }
    placeBet(a); closeSheet();
  });

  /* ----- хуки ----- */
  window.ZetUp = window.ZetUp || {};
  window.ZetUp.rocket = {
    setBalance: function(g){ balance = Number(g) || 0; showBalance(); renderSheetBtn(); },
    wait: uiWait, fly: uiFly, crash: uiCrash,
    pushHistory: function(m){ addRound(Number(m) || 1, true); },
    setTimer: function(p){ timerBar.style.transform = 'scaleX(' + Math.max(0, Math.min(1, p)) + ')'; },
    setOnline: function(){},
    setBets: function(arr){ bets = (arr || []).map(function(b){ return { id: b.id, name: b.name, photo: b.photo, me: !!b.me, amount: Number(b.amount) || 0,
        mult: b.mult || null, out: b.out != null ? Number(b.out) : null, lost: !!b.lost }; }); mine = bets.filter(function(b){ return b.me; })[0] || null; renderBets(); }
  };

  /* Раунды и состояние поступают только от сервера/WebSocket. */
  uiWait('');

  
})();
