/* Inclinaison 3D légère + reflet au survol, sur les cartes de chiffres et le bandeau titre. */
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || matchMedia("(hover: none)").matches) return;
  var SEL = ".stat-card, .space-banner, .supporting-stats > *, .secondary-stats > *, .university-metrics .stats > *, .card";
  function bind(el) {
    if (el.dataset.tilt) return;
    el.dataset.tilt = "1";
    el.addEventListener("mousemove", function (e) {
      var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      var max = r.width > 700 ? 1.2 : 4;
      el.style.transform = "perspective(1200px) rotateX(" + ((0.5 - y) * max).toFixed(2) + "deg) rotateY(" + ((x - 0.5) * max).toFixed(2) + "deg)";
      el.style.setProperty("--gx", (x * 100).toFixed(1) + "%"); el.style.setProperty("--gy", (y * 100).toFixed(1) + "%");
      el.classList.add("tilting");
    });
    el.addEventListener("mouseleave", function () { el.style.transform = ""; el.classList.remove("tilting"); });
  }
  function scan() { document.querySelectorAll(SEL).forEach(bind); }
  scan();
  new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
})();
