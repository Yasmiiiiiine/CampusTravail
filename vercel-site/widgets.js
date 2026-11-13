/* Campus Travail — widgets : onglets extensibles et connexion */
(function () {
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Onglets extensibles ---------- */
  var xtabs = document.querySelector('.xtabs');
  if (xtabs) {
    var tabs = Array.prototype.slice.call(xtabs.querySelectorAll('.xtab'));
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (t) { if (t !== tab) t.classList.remove('open'); });
        tab.classList.toggle('open');
      });
    });
    document.addEventListener('click', function (e) {
      if (!xtabs.contains(e.target)) tabs.forEach(function (t) { t.classList.remove('open'); });
    });
    tabs.forEach(function (tab) {
      tab.addEventListener('mouseenter', function () {
        tab.style.transitionDuration = '.38s';
      });
    });
  }

  /* ---------- Page connexion ---------- */
  var signIn = document.getElementById('signInForm');
  if (signIn) {
    var toast = document.getElementById('authToast');
    var showToast = function (text) {
      if (!toast) return;
      toast.textContent = text;
      toast.classList.add('show');
      clearTimeout(showToast._t);
      showToast._t = setTimeout(function () { toast.classList.remove('show'); }, 3200);
    };
    var pwd = document.getElementById('authPassword');
    var eye = document.getElementById('togglePassword');
    if (pwd && eye) {
      eye.addEventListener('click', function () {
        var show = pwd.type === 'password';
        pwd.type = show ? 'text' : 'password';
        eye.querySelector('.i-eye').style.display = show ? 'none' : '';
        eye.querySelector('.i-eye-off').style.display = show ? '' : 'none';
      });
    }
    signIn.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = signIn.querySelector('.signin-submit');
      var label = btn.querySelector('span');
      btn.disabled = true;
      label.textContent = 'Connexion…';
      setTimeout(function () {
        btn.disabled = false;
        label.textContent = 'Se connecter';
        showToast('Connexion de démonstration réussie — aucun compte réel n\u2019est utilisé.');
      }, 900);
    });
    document.querySelectorAll('[data-demo]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.preventDefault();
        showToast(el.getAttribute('data-demo'));
      });
    });
  }
})();
