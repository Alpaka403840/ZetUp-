/* Load all ZetUp screen templates before their per-screen scripts. */
(async function () {
  'use strict';
  var root = document.getElementById('screens-root');
  var screens = ['home', 'cases', 'profile', 'rocket'];
  var scripts = ['app.js', 'home.js', 'cases.js', 'profile.js', 'rocket.js'];

  try {
    for (var i = 0; i < screens.length; i++) {
      var name = screens[i];
      var response = await fetch('screens/' + name + '.html');
      if (!response.ok) throw new Error('Не удалось загрузить экран ' + name + ': HTTP ' + response.status);
      root.insertAdjacentHTML('beforeend', await response.text());
    }

    for (var j = 0; j < scripts.length; j++) {
      await new Promise(function (resolve, reject) {
        var script = document.createElement('script');
        script.src = 'assets/js/' + scripts[j];
        script.onload = resolve;
        script.onerror = function () { reject(new Error('Не удалось загрузить assets/js/' + scripts[j])); };
        document.body.appendChild(script);
      });
    }

    // Re-apply a balance supplied before screen modules finished loading.
    if (window.ZetUp && typeof window.ZetUp.setBalance === 'function') {
      window.ZetUp.setBalance(window.ZetUp.getBalance());
    }
  } catch (error) {
    console.error('[ZetUp]', error);
    var loader = document.getElementById('loader');
    if (loader) {
      loader.classList.add('load-error');
      var note = document.createElement('div');
      note.className = 'load-error-message';
      note.textContent = 'Не удалось загрузить ZetUp. Запустите проект через локальный сервер.';
      loader.appendChild(note);
    }
  }
})();
