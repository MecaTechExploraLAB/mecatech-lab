/* Comandos elétricos: módulo Disjuntor (térmico por sobrecarga, magnético por curto). */
(function () {
  'use strict';
  var S = CMD.s, el = S.el, T = S.T2, fio = S.fio, n1 = S.n1;
  var LIM = 10;
  var CARGAS = { lamp: { n: 'Lâmpada', a: 1 }, ferro: { n: 'Ferro de passar', a: 8 }, forno: { n: 'Forno elétrico', a: 12 }, chuv: { n: 'Chuveiro', a: 18 }, curto: { n: 'Curto-circuito', a: 400 } };
  var on = false, trip = null, load = 'lamp', heat = 0, ultimoTrip = null, cargaTrip = 'lamp', visto = {}, timer = null, R = function () { }, barW = -1;
  function fechado() { return on && !trip; }
  function amp() { return fechado() ? CARGAS[load].a : 0; }
  function precisaTimer() { return heat > 0 || (fechado() && CARGAS[load].a > LIM && load !== 'curto'); }
  function parar() { if (timer) { clearInterval(timer); timer = null; } }
  function garantir() { if (precisaTimer()) { if (!timer) timer = setInterval(tick, 100); } else parar(); }
  function tick() {
    var I = amp(), dt = 0.1;
    if (I > LIM) heat = Math.min(100, heat + (25 * (I / LIM) * (I / LIM) - 25) * dt); else heat = Math.max(0, heat - 15 * dt);
    if (heat >= 100 && fechado()) { trip = 'sobre'; ultimoTrip = 'sobre'; cargaTrip = load; visto.sobre = 1; R(); garantir(); return; }
    var w = Math.round(heat * 0.66), b = document.getElementById('hbar');
    if (b && w !== barW) { barW = w; b.setAttribute('width', w); b.setAttribute('fill', heat > 75 ? '#ff5d5d' : heat > 40 ? '#ffb454' : '#7ef2be'); }
    garantir();
  }
  function fecharOuAbrir() {
    if (trip) { ultimoTrip = trip; trip = null; on = false; return; } /* rearme, passo 1: puxar para baixo */
    if (on) { on = false; return; }
    if (load === 'curto') { trip = 'curto'; ultimoTrip = 'curto'; visto.curto = 1; on = true; return; }
    on = true; visto.ligou = 1;
    if (ultimoTrip === 'curto') { visto.rearm = 1; ultimoTrip = null; }
  }
  function carga(x, y) {
    var c = CARGAS[load], I = amp(), s = '';
    if (load === 'curto') {
      s += el('rect', { x: x - 50, y: y - 50, width: 100, height: 100, rx: 10, fill: '#13203F', stroke: trip === 'curto' ? '#ff5d5d' : '#2d4a7a', 'stroke-width': 2 });
      s += '<path d="M' + (x - 30) + ' ' + (y - 24) + 'l20 18-14 6 24 20-8-22 18-4z" fill="#ffd23f" stroke="#ff8a3d" stroke-width="2" stroke-linejoin="round"/>';
      s += T(x, y + 44, 'fios encostados', '#ff8a8a', 12);
    } else if (load === 'lamp') {
      s += (I ? el('circle', { cx: x, cy: y - 6, r: 62, fill: '#ffd23f', opacity: .2 }) : '') + el('circle', { cx: x, cy: y - 8, r: 30, fill: I ? '#ffd23f' : 'none', stroke: I ? '#ffd23f' : '#51607a', 'stroke-width': 3 }) + el('rect', { x: x - 14, y: y + 20, width: 28, height: 22, rx: 3, fill: 'none', stroke: '#9fb2d0', 'stroke-width': 3 });
    } else {
      s += el('rect', { x: x - 50, y: y - 50, width: 100, height: 100, rx: 10, fill: I ? '#3d2210' : '#13203F', stroke: I ? '#ff8a3d' : '#2d4a7a', 'stroke-width': 3 });
      s += '<path d="M' + (x - 28) + ' ' + (y - 14) + 'q9-12 18 0t18 0t18 0M' + (x - 28) + ' ' + (y + 10) + 'q9-12 18 0t18 0t18 0" fill="none" stroke="' + (I ? '#ff8a3d' : '#51607a') + '" stroke-width="3" stroke-linecap="round"/>';
    }
    s += T(x, y + 76, c.n, '#9fb2d0', 14);
    return s;
  }
  function draw() {
    var s = '', cl = fechado(), I = amp();
    /* rede */
    s += el('rect', { x: 30, y: 120, width: 120, height: 190, rx: 10, fill: '#13203F', stroke: '#2d4a7a', 'stroke-width': 2 }) + T(90, 160, 'REDE', '#9fb2d0', 14) + T(90, 196, '127 V', '#e6edf7', 18);
    s += el('circle', { cx: 150, cy: 170, r: 6, fill: '#ff8a8a' }) + T(176, 150, 'F', '#ff8a8a', 12) + el('circle', { cx: 150, cy: 260, r: 6, fill: '#7ec8ff' }) + T(176, 240, 'N', '#7ec8ff', 12);
    /* fios: fase e neutro */
    s += fio('M150 170H330', cl) + fio('M420 170H640V200', cl) + fio('M150 260H200V385H640V322', cl);
    /* disjuntor */
    s += el('rect', { x: 330, y: 100, width: 90, height: 230, rx: 10, fill: '#1a2745', stroke: trip ? '#ff5d5d' : '#4a6fa8', 'stroke-width': 3 });
    s += T(375, 130, LIM + ' A', '#e6edf7', 17);
    s += el('circle', { cx: 330, cy: 170, r: 6, fill: '#9fb2d0' }) + el('circle', { cx: 420, cy: 170, r: 6, fill: '#9fb2d0' });
    s += cl ? '<path d="M336 170H414" stroke="#ffd23f" stroke-width="5" stroke-linecap="round"/>' : '<path d="M336 170H368L396 148" stroke="#9fb2d0" stroke-width="5" stroke-linecap="round" fill="none"/><circle cx="414" cy="170" r="3" fill="#9fb2d0"/>';
    /* bimetal */
    s += T(375, 198, 'bimetal', '#7e92b8', 10) + el('rect', { x: 342, y: 206, width: 66, height: 10, rx: 3, fill: '#0a1226', stroke: '#2d4a7a' }) + el('rect', { id: 'hbar', x: 342, y: 206, width: Math.round(heat * 0.66), height: 10, rx: 3, fill: heat > 75 ? '#ff5d5d' : heat > 40 ? '#ffb454' : '#7ef2be' });
    /* alavanca */
    var ly = trip ? 262 : on ? 246 : 284;
    s += el('rect', { x: 350, y: 238, width: 50, height: 74, rx: 8, fill: '#0a1226', stroke: '#2d4a7a' });
    s += '<g data-act="lever" role="button" tabindex="0" aria-label="Alavanca do disjuntor">' + el('rect', { x: 356, y: ly, width: 38, height: 24, rx: 5, fill: trip ? '#ffb454' : on ? '#2ea372' : '#51607a', stroke: '#fff', 'stroke-width': 1.5 }) + '<rect x="330" y="230" width="90" height="90" fill="transparent"/></g>';
    s += T(375, 346, trip ? 'DESARMADO' : on ? 'LIGADO' : 'DESLIGADO', trip ? '#ffb454' : on ? '#7ef2be' : '#9fb2d0', 11);
    /* amperímetro no fio fase */
    s += el('circle', { cx: 520, cy: 170, r: 26, fill: '#0a1226', stroke: '#9fb2d0', 'stroke-width': 3 }) + T(520, 178, 'A', '#e6edf7', 17) + T(520, 218, n1(I) + ' A', I > LIM ? '#ff8a8a' : '#7ef2be', 15);
    /* carga */
    s += carga(640, 262);
    if (trip === 'curto') s += T(540, 124, 'disparo magnético', '#ff8a8a', 12);
    if (trip === 'sobre') s += T(540, 124, 'disparo térmico', '#ffb454', 12);
    return s;
  }
  var m = {
    id: 'disjuntor', nome: 'Disjuntor', titulo: 'Disjuntor: a proteção do circuito',
    sub: 'Ele fica no fio fase e abre o circuito quando a corrente passa do limite. Ligue cargas, force uma sobrecarga e provoque um curto. Tudo simulado.',
    h1: 'Disjuntor',
    cenas: ['1 Ligar', '2 Sobrecarga', '3 Curto'],
    coach: '{n}, comece ligando o disjuntor. Toque na alavanca.',
    livre: 'Experimente à vontade: troque a carga, ligue, provoque o curto e rearme o disjuntor.',
    explicaT: 'Entenda o disjuntor',
    explica: '<p><b>Para que serve:</b> o disjuntor protege a fiação e a instalação contra corrente maior do que ela aguenta. Fio esquentando demais pode derreter a isolação e causar incêndio. Ele <b>não protege uma pessoa contra choque</b>: para isso existe o DR.</p><p><b>Disparo térmico (sobrecarga):</b> uma lâmina de dois metais (bimetal) esquenta com a corrente e dobra. Quanto maior a corrente acima do limite, mais rápido ele desarma, de segundos a minutos. Por isso um forno ligeiramente acima do limite demora a desarmar e um chuveiro bem acima desarma logo.</p><p><b>Disparo magnético (curto-circuito):</b> uma bobina reage à corrente enorme de um curto e abre o circuito em milésimos de segundo.</p><p><b>Rearme:</b> depois de desarmar, a alavanca fica no meio. Primeiro puxe para baixo (desligado), depois suba. Antes de rearmar, descubra a causa: se o defeito continua, ele desarma de novo.</p><p><b>Escolha do valor:</b> o disjuntor é dimensionado pelo fio, não pelo aparelho. Trocar por um maior para "parar de desarmar" deixa o fio sem proteção. Este laboratório é uma simplificação didática.</p>',
    cert: { titulo: 'Laboratório de Comandos Elétricos: Disjuntor', texto: 'concluiu os 3 desafios do módulo Disjuntor: ligar o circuito, provocar o desarme por sobrecarga e rearmar corretamente após um curto-circuito.' },
    aula: { passos: [
      { t: 'O guardião da instalação', d: 'O <b>disjuntor</b> fica no fio fase e abre o circuito quando a corrente passa do limite. Este é de <b>10 A</b>. Agora ele está desligado: o contato está aberto e a lâmpada apagada.', cena: 1, acoes: [] },
      { t: 'Ligando', d: 'Alavanca para cima: o contato fecha e a corrente passa. O amperímetro mostra <b>1 A</b>, bem abaixo do limite, e a lâmpada acende.', cena: 1, acoes: ['lever'] },
      { t: 'Sobrecarga: o disparo térmico', d: 'Ao ligar algo que puxa mais de 10 A, como o chuveiro com <b>18 A</b>, uma lâmina de dois metais (o <b>bimetal</b>) esquenta, dobra e abre o contato. Quanto maior a corrente, mais rápido desarma.', cena: 2, acoes: ['L:chuv'] },
      { t: 'Rearmando', d: 'Depois de desarmar, a alavanca fica no meio. Primeiro <b>tire a causa</b> (o chuveiro), depois puxe a alavanca para baixo e suba de novo. Se o defeito continuar, ele desarma outra vez.', cena: 2, acoes: ['L:lamp', 'lever', 'lever'] },
      { t: 'Curto-circuito: o disparo magnético', d: 'No curto, a corrente vai a <b>centenas de ampères</b>. Uma bobina interna age em milésimos de segundo e abre o circuito na hora, antes dos fios derreterem.', cena: 3, acoes: ['curto'] },
      { t: 'O que lembrar', d: 'O disjuntor protege <b>o fio</b>, não a pessoa: para choque existe o DR. E nunca troque por um maior só para parar de desarmar. Isso deixa o fio sem proteção.', cena: 3, acoes: [] }
    ] },
    CH: [
      { t: 'Ligue o disjuntor.', d: 'Feche o circuito e veja a lâmpada acender e o amperímetro marcar a corrente.', h: 'Toque na alavanca do disjuntor (ou no botão "Ligar").', cena: 1, ok: function () { return !!visto.ligou; } },
      { t: 'Provoque uma sobrecarga.', d: 'Ligue uma carga que passe do limite de 10 A e espere o disjuntor desarmar sozinho.', h: 'Escolha o chuveiro (18 A) com o disjuntor ligado. Veja a barra do bimetal encher até desarmar.', cena: 2, ok: function () { return !!visto.sobre; } },
      { t: 'Curto e rearme.', d: 'Provoque um curto-circuito, veja o desarme instantâneo e rearme só depois de remover o curto.', h: 'Com o disjuntor ligado, toque em "Provocar curto". Depois remova o curto, puxe a alavanca para baixo e ligue de novo.', cena: 3, ok: function () { return !!visto.rearm; } }
    ],
    vb: function () { return '10 80 740 330'; },
    sig: function () { return on + '|' + trip + '|' + load; },
    draw: function () { return draw(); },
    after: function () { barW = Math.round(heat * 0.66); },
    acoes: function (c) {
      var rot = trip ? 'Rearmar: passo 1, desligar' : on ? 'Desligar disjuntor' : 'Ligar disjuntor';
      var bt = '<button class="btn btn-primary" data-act="lever" type="button">' + rot + '</button>';
      if (c === 2) return bt + CMD.s.grp('Carga', Object.keys(CARGAS).filter(function (k) { return k !== 'curto'; }).map(function (k) { return '<button class="btn sm" data-act="L:' + k + '" type="button" aria-pressed="' + (load === k) + '">' + CARGAS[k].n + ' (' + CARGAS[k].a + ' A)</button>'; }).join(''));
      if (c === 3) return bt + CMD.s.grp('Defeito', '<button class="btn sm" data-act="curto" type="button" aria-pressed="' + (load === 'curto') + '">' + (load === 'curto' ? 'Remover o curto' : 'Provocar curto') + '</button>');
      return bt;
    },
    status: function (c) {
      var I = amp(), nm = CARGAS[load].n;
      if (trip === 'curto') return 'Desarmou por curto-circuito: a corrente subiu a centenas de ampères e o disparo magnético abriu o circuito na hora. Remova o curto antes de rearmar; se não, desarma de novo.';
      if (trip === 'sobre') return 'Desarmou por sobrecarga: a carga (' + CARGAS[cargaTrip].n.toLowerCase() + ') puxava ' + CARGAS[cargaTrip].a + ' A e o limite é ' + LIM + ' A. O bimetal esquentou e abriu o circuito. Troque a carga, desligue (alavanca para baixo) e ligue de novo.';
      if (!on) return c === 1 ? 'Disjuntor desligado: o contato está aberto e nenhuma corrente passa. A lâmpada fica apagada.' : 'Disjuntor desligado. Ligue para aplicar a carga: ' + nm.toLowerCase() + '.';
      if (load === 'curto') return 'Curto-circuito: o disparo é imediato.';
      if (I > LIM) return nm + ': ' + I + ' A, acima do limite de ' + LIM + ' A. O bimetal está esquentando (barra do disjuntor). Quanto maior a corrente, mais rápido desarma.';
      return nm + ': ' + I + ' A, dentro do limite de ' + LIM + ' A. O disjuntor não desarma, a corrente passa normalmente.';
    },
    act: function (a) {
      if (a === 'lever') fecharOuAbrir();
      else if (a === 'curto') { load = load === 'curto' ? 'lamp' : 'curto'; if (load === 'curto' && fechado()) { trip = 'curto'; ultimoTrip = 'curto'; visto.curto = 1; } }
      else if (a.indexOf('L:') === 0) { load = a.slice(2); }
      garantir();
    },
    enter: function (c) { if (c === 3 && load !== 'curto') load = 'lamp'; if (c === 1) load = 'lamp'; },
    reset: function () { on = false; trip = null; load = 'lamp'; heat = 0; ultimoTrip = null; visto = {}; barW = -1; garantir(); },
    bind: function (stage, refresh) { R = refresh; }
  };
  CMD.reg(m);
})();
