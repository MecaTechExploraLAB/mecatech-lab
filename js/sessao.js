/* MecaTech LAB: tempo de uso por laboratório.
   Conta só o tempo em que a página está visível e a pessoa está ativa (toque, clique, tecla ou rolagem nos últimos
   2 minutos). A cada 1 minuto envia à planilha o total e o tempo em cada laboratório (valores acumulados da visita).
   Quem não disse o nome entra como "Visitante", com um código aleatório que vale só para aquela visita.
   No aparelho do administrador (modo adm) não envia nada. */
(function () {
  'use strict';
  var C = window.MT_CONFIG || {}, url = C.urlPlanilha; if (!url) return;
  var V = null, cam = location.pathname, pg = (cam.match(/([^\/]+)\.html$/) || [])[1] || (cam.match(/\/(fabrica|fabriquinha|parque|play|praca|produtos|loja)\/$/) || [, 'index'])[1];
  /* área KIDS: a visita é sempre anônima, em linha separada, mesmo que alguém tenha dito o nome na entrada do LAB */
  var KIDS = { kids: 'KIDS', 'corrida-do-pino': 'Corrida do Pino', 'abc-das-pecas': 'ABC das Peças', 'acende-a-luz': 'Acende a Luz', 'comanda-o-robo': 'Comanda o Robô', 'conserta-o-pino': 'Conserta o Pino', 'jogo-da-velha': 'Jogo da Velha', 'memoria-dos-componentes': 'Memória', 'pino-nos-trilhos': 'Pino nos Trilhos', parque: 'Parque das Invenções', fabriquinha: 'Fábrica de Brinquedos' }, kid = !!KIDS[pg], K = kid ? '_kids' : '';
  try {
    if (localStorage.getItem('mt_adm') === '1') return;
    if (!kid && sessionStorage.getItem('mt_sessao') === '1') V = JSON.parse(localStorage.getItem('mt_visitante') || 'null');
    if (!V) { var a = sessionStorage.getItem('mt_anon' + K); if (a) V = { id: a }; }
  } catch (e) { return; }
  function anonimo(nome) {
    var id = 'v' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    try { fetch(url, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ nome: nome, id: id }), keepalive: true }).catch(function () {}); } catch (e) {}
    return id;
  }
  /* na porta (campo do nome aberto): espera a decisão; se a pessoa for embora, registra só que saiu ali */
  if (!V) {
    var saiu = false; addEventListener('pagehide', function () { if (window.__mtPorta && !saiu) { saiu = true; anonimo('Saiu na entrada'); } });
  }
  function identifica() {
    if (V || window.__mtPorta) return;
    try { if (!kid && sessionStorage.getItem('mt_sessao') === '1') { V = JSON.parse(localStorage.getItem('mt_visitante') || 'null'); if (V && V.adm) { fim = true; } if (V) return; }
      V = { id: anonimo(kid ? 'Visitante KIDS' : 'Visitante') }; sessionStorage.setItem('mt_anon' + K, V.id); } catch (e) {}
  }
  var NOMES = { index: 'Início', multimetro: 'Multímetro', circuitos: 'Circuitos', comandos: 'Comandos elétricos', gnd: 'GND', robotica: 'Robótica industrial', clp: 'CLP', ladder: 'Ladder', motor: 'Motor trifásico', componentes: 'Componentes', diagnostico: 'Diagnóstico',
    lab: 'LAB', plantao: 'PLANTÃO', aulas: 'AULAS', play: 'PLAY', fabrica: 'Fábrica 3D', praca: 'MUNDO 3D', professores: 'Professores', produtos: 'Projetos', privacidade: 'Privacidade', 'plantao-2': 'Plantão 2 garra', 'plantao-3': 'Plantão 3 CNC', 'plantao-4': 'Plantão 4 fuso', 'plantao-5': 'Plantão 5 cilindro' };
  if (/\/laboratorios\/plantao\.html$/.test(cam)) pg = 'plantao-1';
  if (/\/play\/$/.test(cam)) pg = 'missao';
  NOMES['plantao-1'] = 'Plantão 1 mesa'; NOMES.missao = 'Missão Manutenção';
  var lab0 = KIDS[pg] || (/\/loja\//.test(cam) ? 'Loja' + (pg === 'loja' || pg === 'index' ? '' : ' ' + pg) : NOMES[pg]) || 'Outras páginas';
  function lab() { return window.__mtLab || lab0; }
  var labs = {}, total = 0, enviado = -1, ultimo = Date.now(), fim = false, compart = [];
  try { compart = JSON.parse(sessionStorage.getItem('mt_compart' + K) || '[]') || []; } catch (e) { compart = []; }
  try { labs = JSON.parse(sessionStorage.getItem('mt_seg_lab' + K) || '{}') || {}; } catch (e) { labs = {}; }
  Object.keys(labs).forEach(function (k) { total += +labs[k] || 0; });
  /* de onde a pessoa veio (?de=tiktok) e até onde foi em cada jogo; vai na mesma coluna dos compartilhamentos */
  var ORIG = { yt: 'YouTube', short: 'Shorts', tiktok: 'TikTok', insta: 'Instagram', zap: 'desafio WhatsApp', loja: 'loja' }, de = (location.search.match(/[?&]de=([a-z]+)/) || [])[1];
  function guarda() { try { sessionStorage.setItem('mt_compart' + K, JSON.stringify(compart)); } catch (e) {} enviado = -1; }
  if (ORIG[de] && !compart.some(function (x) { return x.indexOf('veio: ') === 0; })) { compart.unshift('veio: ' + ORIG[de]); guarda(); }
  function passo(jogo, p) {
    if (fim) return; var i = compart.findIndex(function (x) { return x.indexOf(jogo + ' ') === 0; });
    if (i < 0) { compart.push(jogo + ' ' + p); if (compart.length > 6) compart.splice(compart[0].indexOf('veio: ') === 0 ? 1 : 0, 1); }
    else if (compart[i].split(/[ >]/).indexOf(p) < 0) compart[i] = (compart[i] + '>' + p).slice(0, 40);
    guarda(); envia(false);
  }
  function marca() { ultimo = Date.now(); }
  ['pointerdown', 'keydown', 'touchstart', 'scroll', 'wheel'].forEach(function (t) { addEventListener(t, marca, { passive: true, capture: true }); });
  var mv = 0; addEventListener('pointermove', function () { var n = Date.now(); if (n - mv > 2000) { mv = n; marca(); } }, { passive: true });
  function envia(final) {
    if (!V || !V.id) return;
    if (!final && total === enviado) return;
    enviado = total;
    try { fetch(url, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ tipo: 'ping', id: V.id, ativoSeg: total, labs: labs, lab: lab(), compart: compart, fim: !!final }), keepalive: true }).catch(function () {}); } catch (e) {}
  }
  setInterval(function () {
    if (fim) return;
    identifica(); if (!V) return;
    if (document.visibilityState === 'visible' && Date.now() - ultimo < 120000) {
      var L = lab(); labs[L] = (+labs[L] || 0) + 1; total++;
      try { sessionStorage.setItem('mt_seg_lab' + K, JSON.stringify(labs)); } catch (e) {}
    }
  }, 1000);
  setInterval(function () { envia(false); }, 60000);
  addEventListener('pagehide', function () { if (!fim) envia(false); });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden' && !fim) envia(false); });
  setTimeout(function () { envia(false); }, 8000);
  window.MTSessao = {
    passo: passo,
    fim: function () { if (fim) return; envia(true); fim = true; },
    compartilhou: function (nome) { if (fim) return; compart.push(String(nome || 'site').slice(0, 40)); compart = compart.slice(-6); try { sessionStorage.setItem('mt_compart' + K, JSON.stringify(compart)); } catch (e) { } enviado = -1; envia(false); }
  };
})();
