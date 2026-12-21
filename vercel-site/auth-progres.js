/* Authentification & demande d'inscription (modèle PROGRES) — Campus Travail */
(function () {
  'use strict';

  var REQ_KEY = 'ct-reg-requests';
  var SESSION_KEY = 'ct-auth-session';

  var DEMO_ACCOUNTS = [
    { role: 'student', email: 'amine@univ-bouira.dz', matricule: '33142605', name: 'Amine B.', status: 'verified', url: 'etudiant.html' },
    { role: 'company', email: 'rh@techalger.dz', matricule: 'RC-16-0094821', name: 'TechAlger Solutions', status: 'verified', url: 'entreprise.html' }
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

  function esc(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function renderPendingSummary() {
    var host = $('regStatusBox');
    if (!host) return;
    var reqs = readReqs();
    if (!reqs.length) { host.innerHTML = ''; return; }
    var last = reqs[reqs.length - 1];
    var isOk = last.status === 'verified';
    var isCo = last.role === 'company';
    var headline = isOk
      ? (isCo ? '✓ Compte entreprise vérifié et activé' : '✓ Compte vérifié et activé par l’université')
      : (isCo ? '⏳ En attente de vérification du Registre de Commerce' : '⏳ En attente de vérification universitaire (PROGRES)');
    host.innerHTML = '<div class="ct-progres-status ' + (isOk ? 'ok' : 'wait') + '">' +
      '<b>' + headline + '</b>' +
      '<small>' + esc(last.name) + ' · ' + esc(last.matricule) + ' (' + esc(last.university) + ')</small>' +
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

    function syncLoginRole() {
      var isCo = $('loginRole') && $('loginRole').value === 'company';
      if ($('loginIdLabel')) $('loginIdLabel').textContent = isCo ? 'N° Registre de Commerce (RC) ou e-mail RH' : 'N° d’inscription PROGRES ou e-mail';
      if ($('authEmail')) $('authEmail').placeholder = isCo ? 'RC-16-0094821 ou rh@techalger.dz' : '33142605 ou nom@univ-bouira.dz';
    }
    function syncRegRole() {
      var isCo = $('regRole') && $('regRole').value === 'company';
      if ($('regUniField')) $('regUniField').hidden = isCo;
      if ($('regWilayaField')) $('regWilayaField').hidden = !isCo;
      if ($('regNameLabel')) $('regNameLabel').textContent = isCo ? 'Raison sociale de l’entreprise' : 'Nom complet';
      if ($('regName')) $('regName').placeholder = isCo ? 'Ex. TechAlger Solutions' : 'Ex. Yasmine R.';
      if ($('regMatLabel')) $('regMatLabel').textContent = isCo ? 'N° Registre de Commerce (RC / NIF)' : 'N° d’inscription PROGRES / BAC';
      if ($('regMatricule')) $('regMatricule').placeholder = isCo ? 'Ex. RC-16-0094821' : 'Ex. 2024matricule';
      if ($('regSpecLabel')) $('regSpecLabel').textContent = isCo ? 'Secteur & spécialités recherchées' : 'Spécialité / Diplôme';
      if ($('regSpecialty')) $('regSpecialty').placeholder = isCo ? 'Ex. Informatique, Data Science, Réseaux' : 'Ex. Master Génie logiciel, Data Science…';
      if ($('regEmailLabel')) $('regEmailLabel').textContent = isCo ? 'E-mail professionnel RH' : 'Adresse e-mail';
      if ($('regEmail')) $('regEmail').placeholder = isCo ? 'rh@techalger.dz' : 'nom@univ-bouira.dz';
      if ($('regSubmitBtn')) $('regSubmitBtn').textContent = isCo ? 'Envoyer la demande de compte entreprise' : 'Envoyer la demande à l’université';
      if ($('regInfoNote')) {
        $('regInfoNote').innerHTML = isCo
          ? '<b>Validation du compte entreprise</b><span>Votre entreprise est vérifiée via son Registre de Commerce (RC/NIF) avant l’accès aux profils diplômés.</span>'
          : '<b>Ouverture soumise à validation universitaire</b><span>Votre compte sur l’application est activé uniquement après vérification de votre dossier par l’université (système PROGRES).</span>';
      }
    }

    if ($('loginRole')) $('loginRole').addEventListener('change', syncLoginRole);
    if ($('regRole')) $('regRole').addEventListener('change', syncRegRole);
    syncLoginRole();
    syncRegRole();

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
        return r.role === role && (r.email.toLowerCase() === idVal || r.matricule.toLowerCase() === idVal);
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
      var isCo = role === 'company';
      var name = ($('regName').value || '').trim();
      var matricule = ($('regMatricule').value || '').trim();
      var university = isCo ? ($('regWilaya') ? $('regWilaya').value : 'Alger') : $('regUniversity').value;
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
        specialty: specialty || (isCo ? 'Informatique' : 'Génie logiciel'),
        email: email,
        status: 'pending',
        createdAt: new Date().toISOString()
      });
      saveReqs(reqs);
      renderPendingSummary();
      notify(isCo
        ? 'Demande entreprise enregistrée ! En attente de vérification du Registre de Commerce.'
        : 'Demande enregistrée ! Elle doit être vérifiée par l’université avant l’ouverture du compte (modèle PROGRES).');
    });

    renderPendingSummary();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
