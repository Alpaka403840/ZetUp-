
(function(){
  var root = document.getElementById('screen-profile');
  /* ↓↓↓ ЗАМЕНИ на username своего бота (без @) ↓↓↓ */
  var BOT_USERNAME = 'ZetUpBot';

  var tg = window.Telegram && window.Telegram.WebApp;
  var userId = '123456';
  var refUrl = '';

  function $(id){ return root.querySelector('#' + id); }

  function putPhoto(box, url){
    var img = new Image(); img.alt = ''; img.src = url;
    img.onload = function(){ box.innerHTML = ''; box.appendChild(img); };
  }

  if (tg) {
    try { tg.ready(); tg.expand(); tg.setHeaderColor('#060A12'); tg.setBackgroundColor('#060A12'); } catch(e){}
    var u = tg.initDataUnsafe && tg.initDataUnsafe.user;
    if (u) {
      var first = u.first_name || 'Игрок';
      var full = (first + ' ' + (u.last_name || '')).trim();
      var letter = first.charAt(0).toUpperCase();
      userId = u.id || userId;
      $('name').textContent = full;
      $('initial').textContent = letter;
      $('initialLg').textContent = letter;
      if (u.username) { $('username').textContent = '@' + u.username; } else { $('username').hidden = true; }
      if (u.photo_url) { putPhoto($('avatar'), u.photo_url); putPhoto($('avatarLg'), u.photo_url); }
    }
  }

  /* Реферальная ссылка */
  refUrl = 'https://t.me/' + BOT_USERNAME + '?startapp=ref_' + userId;
  $('refLink').textContent = refUrl.replace('https://', '');

  /* Хуки для бэкенда */
  window.ZetUp = window.ZetUp || {};
  window.ZetUp.setReferral = function(count, earned){
    $('refCount').textContent = String(Number(count) || 0);
    $('refEarned').textContent = (Number(earned) || 0).toFixed(2);
  };

  window.ZetUp.setGifts = function(list){
    list = list || [];
    var grid = $('giftsGrid'); grid.innerHTML = '';
    list.forEach(function(g){
      var d = document.createElement('div'); d.className = 'gift glass';
      if (g.img) { var im = new Image(); im.alt = ''; im.src = g.img; d.appendChild(im); }
      var n = document.createElement('span'); n.textContent = g.name || ''; d.appendChild(n);
      grid.appendChild(d);
    });
    $('giftsCount').textContent = String(list.length);
    grid.hidden = !list.length; $('giftsEmpty').hidden = !!list.length;
  };

  /* Копирование */
  function legacyCopy(text){
    var ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly','');
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    document.body.appendChild(ta); ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch(e){}
    document.body.removeChild(ta);
    return ok;
  }
  function copyText(text){
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function(){
        if (!legacyCopy(text)) throw new Error('copy');
      });
    }
    return legacyCopy(text) ? Promise.resolve() : Promise.reject(new Error('copy'));
  }

  var copyBtn = $('copyBtn'), copyLabel = copyBtn.querySelector('.btn-label'), copyTimer;
  copyBtn.addEventListener('click', function(){
    copyText(refUrl).then(function(){
      if (tg && tg.HapticFeedback) tg.HapticFeedback.notificationOccurred('success');
      copyLabel.textContent = 'Скопировано'; copyBtn.classList.add('done');
      clearTimeout(copyTimer);
      copyTimer = setTimeout(function(){ copyLabel.textContent = 'Копировать'; copyBtn.classList.remove('done'); }, 1600);
    }).catch(function(){
      if (tg && tg.HapticFeedback) tg.HapticFeedback.notificationOccurred('error');
    });
  });

  /* Поделиться */
  $('shareBtn').addEventListener('click', function(){
    if (tg && tg.HapticFeedback) tg.HapticFeedback.impactOccurred('light');
    var text = 'Залетай в ZetUp — играй, открывай кейсы, собирай подарки!';
    if (tg && tg.openTelegramLink) {
      tg.openTelegramLink('https://t.me/share/url?url=' + encodeURIComponent(refUrl) + '&text=' + encodeURIComponent(text));
    } else if (navigator.share) {
      navigator.share({ title: 'ZetUp', text: text, url: refUrl }).catch(function(){});
    } else {
      copyBtn.click();
    }
  });
})();
