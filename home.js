
(function(){
  var root = document.getElementById('screen-home');
  var tg = window.Telegram && window.Telegram.WebApp;
  if (tg) {
    try { tg.ready(); tg.expand(); tg.setHeaderColor('#060A12'); tg.setBackgroundColor('#060A12'); } catch(e){}
    var u = tg.initDataUnsafe && tg.initDataUnsafe.user;
    if (u) {
      var n = u.first_name || 'Игрок';
      root.querySelector('#name').textContent = n;
      root.querySelector('#initial').textContent = n.charAt(0).toUpperCase();
      if (u.photo_url) {
        var img = new Image(); img.alt = ''; img.src = u.photo_url;
        img.onload = function(){ var av = root.querySelector('#avatar'); av.innerHTML = ''; av.appendChild(img); };
      }
    }
  }
})();
