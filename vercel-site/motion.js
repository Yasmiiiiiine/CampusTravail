/* Campus Travail — orchestration motion (reveal + stagger + compteurs) */
(function () {
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* sélecteurs à révéler (accueil + espaces) */
  var SELECTORS = [
    '.trust > div', '.section-heading', '.steps article', '.offer-card',
    '.portal-copy > *', '.portal-panel', '.privacy', '.integration',
    'footer', 'main section > article', '.prompt-card', 'main > section', 'main > div',
    '.layout > *', 'main .panel', 'main .card',
    '.stat-card', '.view-heading', '.chart-col',
    '.candidate-grid > *', '.offers-list > *'
  ].join(',');

  function stagger(els, base, step) {
    els.forEach(function (el, i) {
      el.style.setProperty('--motion-delay', (base + i * step) + 'ms');
    });
  }

  /* délai de groupe : les enfants d'un même parent se suivent */
  document.querySelectorAll('.steps,.offer-grid,.trust,.hero-copy,.portal-copy,.stats,.dashboard-grid,.candidate-grid,.offers-list,.chart').forEach(function (group) {
    stagger(Array.from(group.children), 0, 70);
  });

  var targets = Array.from(document.querySelectorAll(SELECTORS))
    .filter(function (el) { return !el.classList.contains('reveal'); })
    .filter(function (el, i, arr) { return arr.indexOf(el) === i; });
  targets.forEach(function (el) { el.classList.add('reveal'); });

  if ('IntersectionObserver' in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    targets.forEach(function (el) { io.observe(el); });
  } else {
    targets.forEach(function (el) { el.classList.add('in'); });
  }

  /* compteurs animés (accueil + KPI des espaces) */
  document.querySelectorAll('.trust strong,.stat-value').forEach(function (el) {
    var end = parseInt(el.textContent, 10);
    if (isNaN(end) || reduced) return;
    if (!('IntersectionObserver' in window)) return;
    var seen = false;
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && !seen) {
          seen = true; obs.disconnect();
          var start = performance.now(), dur = 900;
          (function tick(now) {
            var p = Math.min((now - start) / dur, 1);
            el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
            if (p < 1) requestAnimationFrame(tick);
          })(start);
        }
      });
    }, { threshold: 0.4 });
    obs.observe(el);
  });

  /* barre de progression de scroll */
  var bar = document.createElement('div');
  bar.className = 'scroll-progress';
  document.body.appendChild(bar);
  var prog = function () {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
  };
  window.addEventListener('scroll', prog, { passive: true });
  prog();

  /* parallaxe légère de l'art du héro au mouvement de la souris */
  var art = document.querySelector('.hero-art');
  if (art && !reduced) {
    window.addEventListener('mousemove', function (e) {
      var x = (e.clientX / window.innerWidth - 0.5) * 14;
      var y = (e.clientY / window.innerHeight - 0.5) * 12;
      art.style.translate = x + 'px ' + y + 'px';
    }, { passive: true });
  }

  /* en-tête : ombre au scroll */
  var header = document.querySelector('.header');
  if (header) {
    var onScroll = function () { header.classList.toggle('scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* nouveau contenu injecté (offres filtrées, onglets) : entrée en cascade */
  function watch(container, childSel, step) {
    if (!container) return;
    var tag = function () {
      var kids = Array.from(container.querySelectorAll(childSel));
      kids.forEach(function (el) {
        if (!el.classList.contains('reveal')) { el.classList.add('reveal'); }
      });
      stagger(kids, 0, step);
      if (reduced) return;
      requestAnimationFrame(function () {
        kids.forEach(function (el) { el.classList.add('in'); });
      });
    };
    new MutationObserver(tag).observe(container, { childList: true, subtree: false });
  }
  watch(document.getElementById('offerGrid'), '.offer-card', 60);
  watch(document.getElementById('portalPanel'), '.application-row', 60);
  watch(document.querySelector('.candidate-grid'), '.candidate-card', 55);
  watch(document.querySelector('.offers-list'), '.offer-card', 55);
  watch(document.querySelector('.pipeline'), '.application-card', 55);

  /* onglets : petite entrée du panneau */
  document.querySelectorAll('.tab').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var panel = document.getElementById('portalPanel');
      if (!panel || reduced) return;
      panel.classList.remove('panel-enter');
      void panel.offsetWidth; /* relance l'animation */
      panel.classList.add('panel-enter');
    });
  });
})();

  /* Interactions sur les vrais contrôles de la plateforme */
  if (!reduced) {
    document.querySelectorAll('.offer-card,.candidate-card,.application-card').forEach(function(card){
      card.addEventListener('pointermove',function(e){
        if (e.pointerType !== 'mouse') return;
        var r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
        card.style.transform='perspective(700px) rotateX('+(-y*2.5)+'deg) rotateY('+(x*3)+'deg) translateY(-3px)';
      });
      card.addEventListener('pointerleave',function(){card.style.transform='';});
    });
  }
  document.querySelectorAll('.step-btn,.nav-item,.tab').forEach(function(control){
    control.addEventListener('click',function(){
      control.classList.remove('component-pulse');void control.offsetWidth;control.classList.add('component-pulse');
    });
  });
  document.querySelectorAll('input[type=range]').forEach(function(range){
    range.addEventListener('input',function(){range.style.setProperty('--range-progress',range.value+'%');});
  });
