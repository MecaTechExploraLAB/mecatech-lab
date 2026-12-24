/* MecaTech LAB: a mesa do jogo 1 animada na página inicial (só em tela larga) */
(function () {
  'use strict';
  var c = document.getElementById('heroj'), K = window.CASO;
  if (!c || !K || !K.capa || !window.matchMedia('(min-width:861px)').matches) return;
  var x = c.getContext('2d'), calmo = window.matchMedia('(prefers-reduced-motion:reduce)').matches, vis = true;
  function q(t) { x.clearRect(0, 0, 1000, 560); K.capa(x, t / 1000); if (!calmo && vis) requestAnimationFrame(q); }
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { var a = e[0].isIntersecting; if (a && !vis) { vis = true; requestAnimationFrame(q); } vis = a; }).observe(c);
  q(2300);
})();
