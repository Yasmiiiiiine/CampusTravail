/* Enregistrement du Service Worker et installation PWA de l'application Campus Travail */
(function () {
  'use strict';

  var deferredPrompt = null;

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredPrompt = e;
    document.querySelectorAll('[data-install-app]').forEach(function (btn) {
      btn.classList.add('pwa-ready');
    });
  });

  function showInstallMessage(text) {
    var toast = document.getElementById('authToast');
    if (toast) {
      toast.textContent = text;
      toast.classList.add('show');
      clearTimeout(toast._t);
      toast._t = setTimeout(function () { toast.classList.remove('show'); }, 4000);
      return;
    }
    var t = document.createElement('div');
    t.className = 'toast';
    t.style.cssText = 'position:fixed;bottom:20px;right:20px;z-index:200;background:#0f2a47;color:#fff;padding:12px 18px;border-radius:12px;font-size:13px;box-shadow:0 12px 30px rgba(15,42,71,.28);max-width:340px';
    t.textContent = text;
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 4200);
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('[data-install-app]');
    if (!btn) return;
    if (deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then(function () { deferredPrompt = null; });
      return;
    }
    var isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
    showInstallMessage(isIos
      ? 'Sur iOS : appuyez sur Partager puis « Sur l’écran d’accueil » pour installer Campus Travail.'
      : 'Dans Chrome ou Edge : cliquez sur l’icône « Installer » dans la barre d’adresse (ou Menu ⋮ → Installer Campus Travail).');
  });
})();
