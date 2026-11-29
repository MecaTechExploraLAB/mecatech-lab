/* MecaTech LAB: contador de entradas registradas (só aparece com número real e acima do mínimo). */
(function () {
  'use strict';
  var C = window.MT_CONFIG || {}, alvo = null;
  document.addEventListener('DOMContentLoaded', function () {
    alvo = document.getElementById('contador'); if (!alvo || !C.urlPlanilha || !window.fetch) return;
    var min = C.minContador || 50;
    try { var c = JSON.parse(sessionStorage.getItem('mt_cont') || 'null'); if (c && Date.now() - c.t < 600000) return pinta(c.n, min); } catch (e) {}
    fetch(C.urlPlanilha + (C.urlPlanilha.indexOf('?') < 0 ? '?' : '&') + 'acao=contagem', { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (j && typeof j.total === 'number') { try { sessionStorage.setItem('mt_cont', JSON.stringify({ n: j.total, t: Date.now() })); } catch (e) {} pinta(j.total, min); } })
      .catch(function () {});
  });
  function pinta(n, min) { if (n >= min) { alvo.textContent = '🚀 ' + n.toLocaleString('pt-BR') + ' entradas já registradas no laboratório'; alvo.hidden = false; } }
})();
