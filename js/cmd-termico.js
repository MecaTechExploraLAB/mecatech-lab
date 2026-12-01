/* Comandos elétricos: módulo Relé térmico (protege o motor contra sobrecarga). */
(function () {
  'use strict';
  var S = CMD.s, el = S.el, T = S.T2, fio = S.fio, n1 = S.n1;
  var CARGAS = { normal: { n: 'Carga normal', a: 4 }, sobre: { n: 'Sobrecarga', a: 7 }, trav: { n: 'Rotor travado', a: 15 } };
  var on = false, trip = false, load = 'normal', aj = 5, heat = 0, visto = {}, timer = null, R = function () { }, barW = -1;
  function roda() { return on && !trip; }
  function amp() { return roda() ? CARGAS[load].a : 0; }
  function precisaTimer() { return heat > 0 || (roda() && CARGAS[load].a / aj > 1.05); }
  function parar() { if (timer) { clearInterval(timer); timer = null; } }
  function garantir() { if (precisaTimer()) { if (!timer) timer = setInterval(tick, 100); } else parar(); }
  function tick() {
    var I = amp(), r = I / aj, dt = 0.1;
    if (r > 1.05) heat = Math.min(100, heat + (25 * r * r - 25) * dt); else heat = Math.max(0, heat - 12 * dt);
    if (heat >= 100 && roda()) { trip = true; on = false; visto.disparou = 1; R(); garantir(); return; }
    var w = Math.round(heat * 1.0), b = document.getElementById('hbar2');
    if (b && w !== barW) { barW = w; b.setAttribute('width', w); b.setAttribute('fill', heat > 75 ? '#ff5d5d' : heat > 40 ? '#ffb454' : '#7ef2be'); }
    garantir();
  }
  function draw() {
    var s = '', r = roda(), I = amp();
    /* potência */
    s += el('rect', { x: 20, y: 70, width: 90, height: 80, rx: 8, fill: '#13203F', stroke: '#2d4a7a', 'stroke-width': 2 }) + T(65, 104, 'REDE', '#9fb2d0', 12) + T(65, 132, '3~', '#e6edf7', 15);
    s += fio('M110 110H190', r) + fio('M270 110H330', r) + fio('M470 110H570', r);
    s += el('rect', { x: 190, y: 74, width: 80, height: 72, rx: 8, fill: r ? '#0e3a5c' : '#1a2745', stroke: r ? '#00D4FF' : '#4a6fa8', 'stroke-width': 3 }) + T(230, 104, 'K1', r ? '#7ec8ff' : '#9fb2d0', 14) + T(230, 132, r ? 'fechada' : 'aberta', r ? '#7ec8ff' : '#9fb2d0', 10);
    /* relé térmico */
    s += el('rect', { x: 330, y: 62, width: 140, height: 96, rx: 8, fill: '#1a2745', stroke: trip ? '#ff5d5d' : '#4a6fa8', 'stroke-width': 3 }) + T(400, 88, 'TÉRMICO', '#9fb2d0', 11) + T(400, 114, 'ajuste ' + aj + ' A', '#e6edf7', 12);
    s += el('rect', { x: 345, y: 128, width: 110, height: 12, rx: 3, fill: '#0a1226', stroke: '#2d4a7a' }) + el('rect', { id: 'hbar2', x: 345, y: 128, width: Math.round(heat), height: 12, rx: 3, fill: heat > 75 ? '#ff5d5d' : heat > 40 ? '#ffb454' : '#7ef2be' });
    /* motor */
    s += el('circle', { cx: 625, cy: 110, r: 52, fill: r ? '#0f3d2e' : '#13203F', stroke: r ? '#7ef2be' : '#51607a', 'stroke-width': 3, 'stroke-dasharray': r ? '' : '8 6' }) + T(625, 118, 'M 3~', r ? '#7ef2be' : '#9fb2d0', 16);
    s += T(625, 186, 'corrente: ' + n1(I) + ' A', I > aj ? '#ff8a8a' : '#7ef2be', 13);
    /* comando */
    s += T(20, 232, 'COMANDO', '#7e92b8', 10, 'start');
    s += el('rect', { x: 20, y: 250, width: 90, height: 70, rx: 8, fill: '#13203F', stroke: '#2d4a7a', 'stroke-width': 2 }) + T(65, 292, '24 V', '#e6edf7', 14);
    var bob = r;
    s += fio('M110 270H150', bob) + '<g data-act="on" role="button" tabindex="0" aria-label="Chave liga motor"><circle cx="150" cy="270" r="6" fill="#9fb2d0"/><circle cx="230" cy="270" r="6" fill="#9fb2d0"/><path d="M150 270L' + (on || r ? '230 270' : '220 242') + '" stroke="' + (on ? '#ffd23f' : '#9fb2d0') + '" stroke-width="5" stroke-linecap="round"/><rect x="130" y="230" width="120" height="70" fill="transparent"/></g>';
    s += T(190, 316, on ? 'chave ligada' : 'chave liga', on ? '#ffd23f' : '#9fb2d0', 10);
    s += fio('M230 270H330', bob);
    /* contato 95-96 do térmico */
    s += el('circle', { cx: 330, cy: 270, r: 6, fill: '#9fb2d0' }) + el('circle', { cx: 430, cy: 270, r: 6, fill: '#9fb2d0' });
    s += trip ? '<path d="M334 270L410 244" stroke="#ff8a8a" stroke-width="5" stroke-linecap="round"/>' + T(380, 308, '95-96 aberto', '#ff8a8a', 10) : '<path d="M334 270H426" stroke="#ffd23f" stroke-width="5" stroke-linecap="round"/>' + T(380, 308, '95-96 fechado', '#ffd23f', 10);
    s += fio('M430 270H520', bob) + el('rect', { x: 520, y: 238, width: 70, height: 64, rx: 8, fill: r ? '#0e3a5c' : '#0a1226', stroke: r ? '#00D4FF' : '#51607a', 'stroke-width': 3 }) + T(555, 276, 'K1', r ? '#7ec8ff' : '#9fb2d0', 14) + T(555, 232, 'bobina', '#9fb2d0', 10);
    s += fio('M590 270H640V340H65V320', bob);
    /* ligação mecânica do térmico ao contato 95-96 */
    s += '<path d="M380 158V244" stroke="#51607a" stroke-width="3" stroke-dasharray="5 5"/>';
    if (trip) s += T(400, 52, 'DISPAROU', '#ff8a8a', 12);
    return s;
  }
  var m = {
    id: 'termico', nome: 'Relé térmico', titulo: 'Relé térmico: a proteção do motor',
    sub: 'Fica depois da contatora e mede a corrente do motor. Se passar do ajuste por tempo demais, ele abre o comando e a contatora solta.',
    h1: 'Relé térmico',
    cenas: ['1 Proteção', '2 Ajuste'],
    coach: '{n}, ligue o motor e depois force uma sobrecarga.',
    livre: 'Experimente à vontade: troque a carga e o ajuste, ligue o motor e rearme.',
    explicaT: 'Entenda o relé térmico',
    explica: '<p><b>Para que serve:</b> proteger o <b>motor</b> contra sobrecarga (trabalhando forçado, travado ou com falta de fase). O disjuntor protege a fiação, o relé térmico protege o motor.</p><p><b>Como funciona:</b> a corrente do motor passa por lâminas de bimetal. Se ela passar do <b>ajuste</b>, as lâminas esquentam e dobram. Quanto maior a sobrecarga, mais rápido. Ao dobrar, abrem o contato <b>95-96</b> (NF), que está em série com a bobina da contatora. A bobina perde energia, a contatora solta e o motor para.</p><p><b>Ajuste:</b> deve ser a corrente nominal do motor, que está na placa. Ajustar alto demais deixa o motor sem proteção. Ajustar baixo demais faz disparar à toa.</p><p><b>Rearme:</b> depois de disparar, é preciso esperar o bimetal esfriar e rearmar com o botão do térmico. Descubra a causa antes de ligar de novo.</p>',
    cert: { titulo: 'Laboratório de Comandos Elétricos: Relé térmico', texto: 'concluiu os 3 desafios do módulo Relé térmico: ligar o motor, provocar o disparo por sobrecarga e rearmar depois que o bimetal esfriou.' },
    aula: { passos: [
      { t: 'Protegendo o motor', d: 'Depois da contatora fica o <b>relé térmico</b>, que mede a corrente do motor. Está ajustado em <b>5 A</b>. O contato <b>95-96</b> dele está em série com a bobina da contatora.', cena: 1, acoes: [] },
      { t: 'Funcionando normal', d: 'Com a carga normal, o motor puxa <b>4 A</b>, abaixo do ajuste. O bimetal fica frio e o motor segue ligado.', cena: 1, acoes: ['on'] },
      { t: 'Sobrecarga', d: 'Com o motor forçado, a corrente sobe para <b>7 A</b>, acima do ajuste. O bimetal esquenta (veja a barra) até <b>dobrar</b> e abrir o contato 95-96.', cena: 1, acoes: ['L:sobre'] },
      { t: 'Disparo e rearme', d: 'Se piorar, como no <b>rotor travado</b> (15 A), o disparo é quase imediato. Aberto o 95-96, a bobina perde a energia, a contatora solta e o motor <b>para</b>. Para voltar, é preciso esperar o bimetal <b>esfriar</b> e rearmar o térmico, depois de achar a causa.', cena: 1, acoes: ['L:trav'] },
      { t: 'Ajuste errado', d: 'Com o ajuste em <b>8 A</b> e o mesmo motor puxando 7 A, o térmico <b>não dispara</b>: o motor segue forçado e esquentando sem proteção. Por isso o ajuste deve ser a corrente da placa do motor.', cena: 2, acoes: ['A:8', 'L:sobre', 'on'] }
    ] },
    CH: [
      { t: 'Ligue o motor.', d: 'Ligue o motor com carga normal e veja que o térmico não dispara.', h: 'Deixe "Carga normal" e toque em "Ligar o motor".', cena: 1, ok: function () { return !!visto.ligou; } },
      { t: 'Provoque o disparo.', d: 'Escolha uma sobrecarga e espere o bimetal esquentar e o motor parar.', h: 'Com o motor ligado, escolha "Sobrecarga" ou "Rotor travado" e observe a barra do térmico encher.', cena: 1, ok: function () { return !!visto.disparou; } },
      { t: 'Rearme o térmico.', d: 'Troque para carga normal, espere o bimetal esfriar e rearme.', h: 'Escolha "Carga normal", espere a barra baixar e toque em "Rearmar o térmico".', cena: 1, ok: function () { return !!visto.rearm; } }
    ],
    vb: function () { return '0 20 700 350'; },
    sig: function () { return on + '|' + trip + '|' + load + '|' + aj; },
    draw: function () { return draw(); },
    after: function () { barW = Math.round(heat); },
    acoes: function (c) {
      var b = '<button class="btn btn-primary" data-act="on" type="button" aria-pressed="' + on + '">' + (on ? 'Desligar o motor' : 'Ligar o motor') + '</button>';
      b += '<button class="btn" data-act="rearm" type="button">Rearmar o térmico</button>';
      b += CMD.s.grp('Carga do motor', Object.keys(CARGAS).map(function (k) { return '<button class="btn sm" data-act="L:' + k + '" type="button" aria-pressed="' + (load === k) + '">' + CARGAS[k].n + ' (' + CARGAS[k].a + ' A)</button>'; }).join(''));
      if (c === 2) b += CMD.s.grp('Ajuste do térmico', [5, 8].map(function (v) { return '<button class="btn sm" data-act="A:' + v + '" type="button" aria-pressed="' + (aj === v) + '">' + v + ' A</button>'; }).join(''));
      return b;
    },
    status: function (c) {
      var I = CARGAS[load].a;
      if (trip) return heat > 20 ? 'O térmico disparou: o contato 95-96 abriu, a contatora soltou e o motor parou. O bimetal ainda está quente. Espere a barra baixar para rearmar.' : 'O térmico disparou e já esfriou. Descubra a causa, troque a carga se precisar e rearme.';
      if (!on) return heat > 0 ? 'Motor desligado. O bimetal está esfriando.' : 'Motor desligado. Ligue para aplicar a carga: ' + CARGAS[load].n.toLowerCase() + ' (' + I + ' A).';
      if (I / aj > 1.05) return CARGAS[load].n + ': ' + I + ' A, acima do ajuste de ' + aj + ' A. O bimetal está esquentando. Quanto maior a corrente, mais rápido dispara.';
      return CARGAS[load].n + ': ' + I + ' A, dentro do ajuste de ' + aj + ' A. O bimetal fica frio e o motor segue ligado.' + (I > 5 && aj > 5 ? ' Atenção: a corrente passa de 5 A e nada protege o motor.' : '');
    },
    act: function (a) {
      if (a === 'on') { if (trip) return; on = !on; if (on && CARGAS[load].a / aj <= 1.05 && load === 'normal') visto.ligou = 1; }
      else if (a === 'rearm') { if (trip && heat <= 20) { trip = false; visto.rearm = 1; } }
      else if (a.indexOf('L:') === 0) load = a.slice(2);
      else if (a.indexOf('A:') === 0) aj = +a.slice(2);
      garantir();
    },
    enter: function (c) { on = false; trip = false; heat = 0; barW = -1; if (c === 1) { load = 'normal'; aj = 5; } garantir(); },
    reset: function () { on = false; trip = false; load = 'normal'; aj = 5; heat = 0; visto = {}; barW = -1; garantir(); },
    bind: function (stage, refresh) { R = refresh; }
  };
  CMD.reg(m);
})();
