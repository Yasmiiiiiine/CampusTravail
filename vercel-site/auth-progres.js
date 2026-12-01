/* Authentification & demande d'inscription (modèle PROGRES) — Campus Travail */
(function () {
  'use strict';

  var REQ_KEY = 'ct-reg-requests';
  var SESSION_KEY = 'ct-auth-session';

  var DEMO_ACCOUNTS = [
    { role: 'student', email: 'amine@usthb.dz', matricule: '2025-USTHB-104', name: 'Amine B.', status: 'verified', url: 'etudiant.html' },
    { role: 'company', email: 'rh@techalger.dz', matricule: 'RC-16-0094821', name: 'TechAlger Solutions', status: 'verified', url: 'entreprise.html' },
    { role: 'university', email: 'scolarite@usthb.dz', matricule: 'USTHB-ADMIN', name: 'USTHB · Scolarité', status: 'verified', url: 'universite.html' }
  ];

  function $(id) { return document.getElementById(id); }
  function readReqs() {
    try { return JSON.parse(localStorage.getItem(REQ_KEY) || '[]'); } catch (e) { return []; }
  }
  function saveReqs(list) {
    try { localStorage.setItem(REQ_KEY, JSON.stringify(list)); } catch (e) {}
  }
  function notify(text, err) {
    var box = $('authFeedback');
    if (box) {
      box.textContent = text;
      box.className = 'ct-auth-msg ' + (err ? 'err' : 'ok');
    }
    var t = $('authToast');
    if (t) {
      t.textContent = text;
      t.classList.add('show');
      clearTimeout(t._tm);
      t._tm = setTimeout(function () { t.classList.remove('show'); }, 3500);
    }
  }

  function renderPendingSummary() {
    var host = $('regStatusBox');
    if (!host) return;
    var reqs = readReqs();
    if (!reqs.length) { host.innerHTML = ''; return; }
    var last = reqs[reqs.length - 1];
    var isOk = last.status === 'verified';
    host.innerHTML = '<div class="ct-progres-status ' + (isOk ? 'ok' : 'wait') + '">' +
      '<b>' + (isOk ? '✓ Compte vérifié et activé par l’université' : '⏳ En attente de vérification universitaire (PROGRES)') + '</b>' +
      '<small>' + last.name + ' · ' + last.matricule + ' (' + last.university + ')</small>' +
      (isOk ? '' : '<a href="universite.html">Simuler la validation dans l’Espace Université →</a>') +
      '</div>';
  }

  function init() {
    var tabIn = $('tabBtnLogin');
    var tabReg = $('tabBtnRegister');
    var paneIn = $('paneLogin');
    var paneReg = $('paneRegister');
    if (!tabIn || !tabReg) return;

    function switchTab(mode) {
      var isIn = mode === 'login';
      tabIn.classList.toggle('active', isIn);
      tabReg.classList.toggle('active', !isIn);
      paneIn.hidden = !isIn;
      paneReg.hidden = isIn;
      if ($('authFeedback')) $('authFeedback').textContent = '';
    }

    tabIn.addEventListener('click', function () { switchTab('login'); });
    tabReg.addEventListener('click', function () { switchTab('register'); });
    if ($('goRegisterLink')) $('goRegisterLink').addEventListener('click', function () { switchTab('register'); });
    if ($('goLoginLink')) $('goLoginLink').addEventListener('click', function () { switchTab('login'); });

    document.querySelectorAll('[data-demo-fill]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var role = btn.getAttribute('data-demo-fill');
        var acc = DEMO_ACCOUNTS.find(function (a) { return a.role === role; });
        if (!acc) return;
        $('loginRole').value = acc.role;
        $('authEmail').value = acc.email;
        $('authPassword').value = 'PROGRES-2025';
        notify('Identifiants de démonstration préremplis (' + acc.name + '). Cliquez sur Se connecter.');
      });
    });

    $('signInForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var role = $('loginRole').value;
      var idVal = ($('authEmail').value || '').trim().toLowerCase();
      var pass = ($('authPassword').value || '').trim();
      if (!idVal || !pass) { notify('Renseignez votre identifiant et mot de passe.', true); return; }

      var demo = DEMO_ACCOUNTS.find(function (a) {
        return a.role === role && (a.email.toLowerCase() === idVal || a.matricule.toLowerCase() === idVal);
      });
      if (demo) {
        localStorage.setItem(SESSION_KEY, JSON.stringify({ role: demo.role, name: demo.name, email: demo.email, verified: true }));
        window.location.href = demo.url;
        return;
      }

      var reqs = readReqs();
      var req = reqs.find(function (r) {
        return (r.email.toLowerCase() === idVal || r.matricule.toLowerCase() === idVal);
      });
      if (!req) {
        notify('Aucun compte trouvé. Envoyez d’abord une demande d’inscription pour vérification par l’université.', true);
        return;
      }
      if (req.status !== 'verified') {
        notify('Accès bloqué : votre demande est encore en attente de vérification par l’université (système PROGRES).', true);
        return;
      }
      var targetUrl = req.role === 'company' ? 'entreprise.html' : 'etudiant.html';
      localStorage.setItem(SESSION_KEY, JSON.stringify({ role: req.role, name: req.name, email: req.email, verified: true }));
      window.location.href = targetUrl;
    });

    $('registerForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var role = $('regRole').value;
      var name = ($('regName').value || '').trim();
      var matricule = ($('regMatricule').value || '').trim();
      var university = $('regUniversity').value;
      var specialty = ($('regSpecialty').value || '').trim();
      var email = ($('regEmail').value || '').trim();
      if (!name || !matricule || !email) { notify('Complétez tous les champs obligatoires.', true); return; }

      var reqs = readReqs();
      if (reqs.some(function (r) { return r.email.toLowerCase() === email.toLowerCase(); })) {
        notify('Une demande existe déjà pour cet e-mail.', true);
        renderPendingSummary();
        return;
      }
      reqs.push({
        id: Date.now(),
        role: role,
        name: name,
        matricule: matricule,
        university: university,
        specialty: specialty || 'Génie logiciel',
        email: email,
        status: 'pending',
        createdAt: new Date().toISOString()
      });
      saveReqs(reqs);
      renderPendingSummary();
      notify('Demande enregistrée ! Elle doit être vérifiée par l’université avant l’ouverture du compte (modèle PROGRES).');
    });

    renderPendingSummary();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
