/* Campus Travail — widgets : onglets extensibles et connexion */
(function () {
  'use strict';

  function tr(map) {
    var lang = (window.ctPreferences && window.ctPreferences.getLang()) || 'fr';
    return map[lang] || map.fr;
  }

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
        var eyeOn = eye.querySelector('.i-eye');
        var eyeOff = eye.querySelector('.i-eye-off');
        if (eyeOn) eyeOn.style.display = show ? 'none' : '';
        if (eyeOff) eyeOff.style.display = show ? '' : 'none';
      });
    }
    if (signIn.querySelector('.signin-submit')) {
      signIn.addEventListener('submit', function (e) {
        e.preventDefault();
        var btn = signIn.querySelector('.signin-submit');
        var label = btn ? btn.querySelector('span') : null;
        if (!btn || !label) return;
        btn.disabled = true;
        label.textContent = tr({ fr: 'Connexion…', en: 'Signing in…', ar: 'جاري تسجيل الدخول…' });
        setTimeout(function () {
          btn.disabled = false;
          label.textContent = tr({ fr: 'Se connecter', en: 'Sign in', ar: 'تسجيل الدخول' });
          showToast(tr({
            fr: 'Connexion de démonstration réussie — aucun compte réel n\u2019est utilisé.',
            en: 'Demo sign-in succeeded — no real account is used.',
            ar: 'نجح تسجيل الدخول التجريبي — لم يُستخدم أي حساب حقيقي.'
          }));
        }, 900);
      });
    }
    var demoMsgMap = {
      "Google : démonstration uniquement, aucun compte réel n'est utilisé.": {
        en: 'Google: demo only, no real account is used.',
        ar: 'Google: للعرض التجريبي فقط، لا يُستخدم أي حساب حقيقي.'
      },
      "GitHub : démonstration uniquement, aucun compte réel n'est utilisé.": {
        en: 'GitHub: demo only, no real account is used.',
        ar: 'GitHub: للعرض التجريبي فقط، لا يُستخدم أي حساب حقيقي.'
      },
      "Mot de passe oublié : démonstration uniquement.": {
        en: 'Forgot password: demo only.',
        ar: 'نسيت كلمة المرور: للعرض التجريبي فقط.'
      },
      "Inscription : passez par les espaces Diplômé, Entreprise ou Université (démonstration).": {
        en: 'Sign up: use the Graduate, Company or University demo portals.',
        ar: 'إنشاء حساب: انتقل عبر فضاء الخريج أو المؤسسة أو الجامعة (عرض تجريبي).'
      }
    };
    document.querySelectorAll('[data-demo]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.preventDefault();
        var raw = el.getAttribute('data-demo');
        var lang = (window.ctPreferences && window.ctPreferences.getLang()) || 'fr';
        var msg = (demoMsgMap[raw] && demoMsgMap[raw][lang]) || raw;
        showToast(msg);
      });
    });
  }
})();
