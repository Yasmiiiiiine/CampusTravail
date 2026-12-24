/* Campus Travail — Interactions inspirées de la vidéo (3 piliers & réseau Algérie) */
(function () {
  'use strict';

  function initPillars() {
    var btns = document.querySelectorAll('.pillar-btn[data-pillar]');
    var panes = document.querySelectorAll('.vw-pane[data-pane]');
    if (!btns.length || !panes.length) return;

    var order = ['universite', 'diplome', 'entreprise'];
    var idx = 0;
    var timer = null;

    function activate(key) {
      btns.forEach(function (b) {
        var on = b.getAttribute('data-pillar') === key;
        b.classList.toggle('active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      panes.forEach(function (p) {
        p.classList.toggle('active', p.getAttribute('data-pane') === key);
      });
      var pos = order.indexOf(key);
      if (pos >= 0) idx = pos;
    }

    var links = {
      universite: 'universite.html',
      diplome: 'etudiant.html',
      entreprise: 'entreprise.html'
    };

    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        var key = b.getAttribute('data-pillar');
        if (b.classList.contains('active') && links[key]) {
          window.location.href = links[key];
          return;
        }
        activate(key);
        if (timer) { clearInterval(timer); timer = null; }
      });
    });

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      timer = setInterval(function () {
        idx = (idx + 1) % order.length;
        activate(order[idx]);
      }, 4200);
    }
  }

  function initAlgeriaNetwork() {
    var cities = document.querySelectorAll('.dz-city[data-city]');
    var items = document.querySelectorAll('.feed-item[data-city]');
    if (cities.length && items.length) {
      var list = ['Alger', 'Bouira', 'Ghardaïa', 'Tamanrasset'];
      var i = 0;
      var cityTimer = null;
      function focusCity(name) {
        var cardKey = name === 'Bouira' ? 'Alger' : name;
        cities.forEach(function (c) { c.classList.toggle('active', c.getAttribute('data-city') === name); });
        items.forEach(function (it) { it.classList.toggle('active', it.getAttribute('data-city') === cardKey); });
        var pos = list.indexOf(name);
        if (pos >= 0) i = pos;
      }
      function selectManually(name) {
        focusCity(name);
        if (cityTimer) { clearInterval(cityTimer); cityTimer = null; }
      }
      items.forEach(function (it) {
        it.addEventListener('click', function () { selectManually(it.getAttribute('data-city')); });
      });
      cities.forEach(function (c) {
        c.addEventListener('click', function () { selectManually(c.getAttribute('data-city')); });
      });
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        cityTimer = setInterval(function () {
          i = (i + 1) % list.length;
          focusCity(list[i]);
        }, 3200);
      }
    }

    var dots = document.querySelectorAll('.quota-dot[data-step]');
    var label = document.getElementById('quotaLabel');
    if (dots.length && label) {
      dots.forEach(function (d) {
        d.addEventListener('click', function () {
          var n = parseInt(d.getAttribute('data-step'), 10) || 1;
          dots.forEach(function (x) {
            var v = parseInt(x.getAttribute('data-step'), 10) || 0;
            x.classList.toggle('on', v <= n);
          });
          label.textContent = n + ' / 5';
        });
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      initPillars();
      initAlgeriaNetwork();
    });
  } else {
    initPillars();
    initAlgeriaNetwork();
  }
})();
