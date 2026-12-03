
(function(){
  var root = document.getElementById('screen-cases');
  var tg = window.Telegram && window.Telegram.WebApp;
  function $(id){ return root.querySelector('#' + id); }

  function putPhoto(box, url){
    var img = new Image(); img.alt = ''; img.src = url;
    img.onload = function(){ box.innerHTML = ''; box.appendChild(img); };
  }

  if (tg) {
    try { tg.ready(); tg.expand(); tg.setHeaderColor('#060A12'); tg.setBackgroundColor('#060A12'); } catch(e){}
    var u = tg.initDataUnsafe && tg.initDataUnsafe.user;
    if (u) {
      $('initial').textContent = (u.first_name || 'И').charAt(0).toUpperCase();
      if (u.photo_url) putPhoto($('avatar'), u.photo_url);
    }
  }

  /* Хуки для бэкенда */
  window.ZetUp = window.ZetUp || {};
  /* Подключи открытие кейса: window.ZetUp.onOpenCase = function(id, price){ ... } */
  root.querySelectorAll('[data-case]').forEach(function(b){
    b.addEventListener('click', function(){
      if (tg && tg.HapticFeedback) tg.HapticFeedback.impactOccurred('medium');
      if (window.ZetUp.onOpenCase) window.ZetUp.onOpenCase(b.dataset.case, Number(b.dataset.price));
    });
  });
})();
