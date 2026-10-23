/* Campus Travail — widgets : onglets extensibles, assistant IA, connexion */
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

  /* ---------- Assistant IA (démonstration) ---------- */
  var form = document.getElementById('aiForm');
  if (form) {
    var ta = document.getElementById('aiPrompt');
    var send = document.getElementById('aiSend');
    var micBtn = document.getElementById('aiMic');
    var attachBtn = document.getElementById('aiAttach');
    var fileInput = document.getElementById('aiFile');
    var chips = document.getElementById('aiChips');
    var thread = document.getElementById('aiThread');
    var modes = {};
    var audioBlob = null, fileName = null;
    var recorder = null, recChunks = [];

    form.querySelectorAll('.ai-mode').forEach(function (btn) {
      modes[btn.dataset.mode] = false;
      btn.addEventListener('click', function () {
        modes[btn.dataset.mode] = !modes[btn.dataset.mode];
        btn.classList.toggle('active', modes[btn.dataset.mode]);
        btn.setAttribute('aria-pressed', modes[btn.dataset.mode]);
      });
    });

    function syncSend() {
      send.disabled = !ta.value.trim() && !audioBlob && !fileName;
    }
    ta.addEventListener('input', syncSend);

    function addChip(label, onRemove) {
      var chip = document.createElement('span');
      chip.className = 'ai-chip';
      var txt = document.createElement('span');
      txt.textContent = label;
      var x = document.createElement('button');
      x.type = 'button'; x.textContent = '×'; x.setAttribute('aria-label', 'Retirer');
      x.addEventListener('click', onRemove);
      chip.appendChild(txt); chip.appendChild(x);
      chips.appendChild(chip);
    }

    attachBtn.addEventListener('click', function () { fileInput.click(); });
    fileInput.addEventListener('change', function () {
      var f = fileInput.files && fileInput.files[0];
      if (!f) return;
      fileName = f.name;
      addChip('Fichier : ' + fileName, function () {
        fileName = null; fileInput.value = ''; syncSend();
      });
      syncSend();
    });

    if (navigator.mediaDevices && window.MediaRecorder) {
      micBtn.addEventListener('click', function () {
        if (recorder && recorder.state === 'recording') {
          recorder.stop();
          return;
        }
        navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
          recorder = new MediaRecorder(stream);
          recChunks = [];
          recorder.ondataavailable = function (e) {
            if (e.data && e.data.size > 0) recChunks.push(e.data);
          };
          recorder.onstop = function () {
            stream.getTracks().forEach(function (t) { t.stop(); });
            audioBlob = new Blob(recChunks, { type: 'audio/webm' });
            micBtn.classList.remove('recording');
            micBtn.setAttribute('title', 'Enregistrer un message vocal');
            addChip('Message vocal', function () {
              audioBlob = null; syncSend();
            });
            syncSend();
          };
          recorder.start();
          micBtn.classList.add('recording');
          micBtn.setAttribute('title', "Arrêter l'enregistrement");
        }).catch(function () {
          micBtn.setAttribute('title', 'Micro indisponible');
        });
      });
    } else {
      micBtn.disabled = true;
      micBtn.setAttribute('title', 'Enregistrement non pris en charge');
    }

    function msg(kind, html) {
      var d = document.createElement('div');
      d.className = 'ai-msg ' + kind;
      d.innerHTML = html;
      return d;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var text = ta.value.trim();
      if (!text && !audioBlob && !fileName) return;

      thread.hidden = false;
      var userHtml = '';
      if (text) userHtml += '<p style="margin:0">' + text.replace(/</g, '&lt;') + '</p>';
      if (audioBlob) userHtml += '<p style="margin:6px 0 0;opacity:.8">Message vocal joint</p>';
      if (fileName) userHtml += '<p style="margin:6px 0 0;opacity:.8">Fichier joint : ' + fileName.replace(/</g, '&lt;') + '</p>';
      thread.appendChild(msg('user', userHtml || '<p>Message vide</p>'));

      var typing = msg('bot', '<span class="ai-typing"><i></i><i></i><i></i></span>');
      thread.appendChild(typing);
      thread.scrollTop = thread.scrollHeight;

      var labels = { search: 'Recherche', think: 'Penser', canvas: 'Canevas' };
      var active = Object.keys(modes).filter(function (k) { return modes[k]; });
      var intro = active.length
        ? 'Modes actifs : <b>' + active.map(function (k) { return labels[k]; }).join(', ') + '</b>. '
        : '';
      var body;
      if (modes.canvas) {
        body = 'Je prépare un espace canevas de démonstration : vous pourrez y organiser votre parcours (profil, offres, candidatures) sous forme de tableaux visuels.';
      } else if (modes.search) {
        body = "Avec la recherche activée, je parcours les offres de démonstration de la plateforme. Essayez la section « Offres de démonstration » avec un poste, une compétence ou une ville.";
      } else if (modes.think) {
        body = "Mode réflexion activé : je structure une réponse en plusieurs étapes. Sur la plateforme réelle, cela permettrait d'analyser votre profil et de suggérer les offres les plus compatibles.";
      } else {
        body = "Bonjour ! Je suis l'assistant de démonstration de Campus Travail. Activez « Recherche », « Penser » ou « Canevas » pour explorer les modes, ou décrivez votre projet : par exemple « trouver un stage en cybersécurité à Alger ».";
      }

      var reply = intro + body + (audioBlob ? ' Votre message vocal a bien été reçu (démonstration).' : '') + (fileName ? ' Votre fichier « ' + fileName.replace(/</g, '&lt;') + ' » a bien été reçu (démonstration).' : '');
      var delay = reduced ? 60 : 900;
      setTimeout(function () {
        typing.innerHTML = '<p style="margin:0">' + reply + '</p>' +
          (active.length ? '<span class="modes">' + active.map(function (k) { return '<span>' + labels[k] + '</span>'; }).join('') + '</span>' : '');
        thread.scrollTop = thread.scrollHeight;
      }, delay);

      ta.value = '';
      chips.innerHTML = '';
      audioBlob = null; fileName = null; fileInput.value = '';
      syncSend();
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
