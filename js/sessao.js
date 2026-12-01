/* MecaTech LAB: tempo de uso por laboratório.
   Conta só o tempo em que a página está visível e a pessoa está ativa (toque, clique, tecla ou rolagem nos últimos
   2 minutos). A cada 1 minuto envia à planilha o total e o tempo em cada laboratório (valores acumulados da visita).
   Só funciona para quem se identificou nesta visita; no aparelho do administrador (modo adm) não envia nada. */
(function () {
  'use strict';
  var C = window.MT_CONFIG || {}, url = C.urlPlanilha; if (!url) return;
  var V = null;
  try {
    if (localStorage.getItem('mt_adm') === '1') return;
    if (sessionStorage.getItem('mt_sessao') !== '1') return;
    V = JSON.parse(localStorage.getItem('mt_visitante') || 'null');
  } catch (e) { return; }
  if (!V || !V.id) return;
  var NOMES = { index: 'Início', multimetro: 'Multímetro', circuitos: 'Circuitos', comandos: 'Comandos elétricos', gnd: 'GND', robotica: 'Robótica industrial', clp: 'CLP', motor: 'Motor trifásico', componentes: 'Componentes', diagnostico: 'Diagnóstico' };
  var pg = (location.pathname.match(/([^\/]+)\.html$/) || [, 'index'])[1], lab0 = NOMES[pg] || 'Outras páginas';
  function lab() { return window.__mtLab || lab0; }
  var labs = {}, total = 0, enviado = -1, ultimo = Date.now(), fim = false, compart = [];
  try { compart = JSON.parse(sessionStorage.getItem('mt_compart') || '[]') || []; } catch (e) { compart = []; }
  try { labs = JSON.parse(sessionStorage.getItem('mt_seg_lab') || '{}') || {}; } catch (e) { labs = {}; }
  Object.keys(labs).forEach(function (k) { total += +labs[k] || 0; });
  function marca() { ultimo = Date.now(); }
  ['pointerdown', 'keydown', 'touchstart', 'scroll', 'wheel'].forEach(function (t) { addEventListener(t, marca, { passive: true, capture: true }); });
  var mv = 0; addEventListener('pointermove', function () { var n = Date.now(); if (n - mv > 2000) { mv = n; marca(); } }, { passive: true });
  function envia(final) {
    if (!final && total === enviado) return;
    enviado = total;
    try { fetch(url, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ tipo: 'ping', id: V.id, ativoSeg: total, labs: labs, lab: lab(), compart: compart, fim: !!final }), keepalive: true }).catch(function () {}); } catch (e) {}
  }
  setInterval(function () {
    if (fim) return;
    if (document.visibilityState === 'visible' && Date.now() - ultimo < 120000) {
      var L = lab(); labs[L] = (+labs[L] || 0) + 1; total++;
      try { sessionStorage.setItem('mt_seg_lab', JSON.stringify(labs)); } catch (e) {}
    }
  }, 1000);
  setInterval(function () { envia(false); }, 60000);
  addEventListener('pagehide', function () { if (!fim) envia(false); });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden' && !fim) envia(false); });
  setTimeout(function () { envia(false); }, 8000);
  window.MTSessao = {
    fim: function () { if (fim) return; envia(true); fim = true; },
    compartilhou: function (nome) { if (fim) return; compart.push(String(nome || 'site').slice(0, 40)); compart = compart.slice(-6); try { sessionStorage.setItem('mt_compart', JSON.stringify(compart)); } catch (e) { } enviado = -1; envia(false); }
  };
})();
