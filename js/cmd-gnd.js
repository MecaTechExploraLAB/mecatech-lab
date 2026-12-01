/* Comandos elétricos: módulo GND ("O que é GND?"). */
(function () {
  'use strict';
  var S = CMD.s, el = S.el, T = S.T, fio = S.fio, gsym = S.gsym, led = S.led, resistor = S.resistor, bateria = S.bateria, f1 = S.f1;
  var ret = false, gnd = 'N', visit = { N: 1 }, gw = false, moved = false, drag = null;
  var VOLT = { P: 9, M: 2, N: 0 }, POS = { P: [162, 120], M: [560, 90], N: [162, 340] };
  function aula() { return !!(CMD.cur && CMD.cur._modo === 'aula'); }
  function cena1() {
    var on = ret, s = '';
    s += bateria(140, 150);
    s += fio('M162 150V90H210', on) + resistor(210, 90) + fio('M338 90H560V150', on) + T(274, 60, 'Resistor', '#9fb2d0', 14) + led(560, 150, on) + fio('M560 206V250', on) + T(620, 200, 'LED', '#9fb2d0', 14);
    s += fio('M162 300V340', on);
    if (on) { s += fio('M560 250V340H162', on); }
    else { s += '<g data-act="ret" role="button" tabindex="0" aria-label="Ligar o fio de retorno ao GND"><path d="M560 250V292" stroke="#9fb2d0" stroke-width="4" stroke-linecap="round" fill="none"/><circle cx="560" cy="300" r="12" fill="#ffb454" stroke="#fff" stroke-width="2"/><circle cx="560" cy="300" r="34" fill="none" stroke="#ffb454" stroke-width="2" stroke-dasharray="5 5"/><circle cx="162" cy="340" r="30" fill="none" stroke="#7ec8ff" stroke-width="2" stroke-dasharray="5 5"/><rect x="520" y="270" width="80" height="60" fill="transparent"/></g>' + T(560, 372, aula() ? 'linha aberta' : 'ponta solta', '#ffb454', 14); }
    s += gsym(162, 346, '#7ec8ff') + T(162, 404, 'GND (retorno)', '#7ec8ff', 14);
    return s;
  }
  function cena2() {
    var s = '';
    s += bateria(140, 150);
    s += fio('M162 150V90H210', 1) + resistor(210, 90) + fio('M338 90H560V150', 1) + led(560, 150, 1) + fio('M560 206V250V340H162V300', 1) + T(274, 60, 'Resistor', '#9fb2d0', 14) + T(620, 200, 'LED', '#9fb2d0', 14);
    var lab = { P: 'Pilha +', M: 'Resistor/LED', N: 'Pilha −' }, lx = { P: [84, 46], M: [700, 74], N: [84, 380] };
    Object.keys(POS).forEach(function (k) {
      var v = VOLT[k] - VOLT[gnd], at = k === gnd, q = POS[k];
      s += '<g data-act="g' + k + '" role="button" tabindex="0" aria-label="Colocar o GND em ' + lab[k] + '"><circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + (at ? 9 : 13) + '" fill="' + (at ? '#00D4FF' : '#0a1226') + '" stroke="#00D4FF" stroke-width="2" ' + (at ? '' : 'stroke-dasharray="4 4"') + '/><circle cx="' + q[0] + '" cy="' + q[1] + '" r="30" fill="transparent"/></g>';
      s += el('rect', { x: lx[k][0] - 62, y: lx[k][1] - 30, width: 124, height: 62, rx: 8, fill: '#0D162C', stroke: at ? '#00D4FF' : '#2d4a7a' }) + T(lx[k][0], lx[k][1] - 10, lab[k], '#9fb2d0', 12) + T(lx[k][0], lx[k][1] + 20, v === 0 ? '0,0 V' : f1(v), v === 0 ? '#00D4FF' : (v > 0 ? '#7ef2be' : '#ffb4b0'), 17);
    });
    var g = POS[gnd], rot = gnd === 'N' ? '' : gnd === 'M' ? 'rotate(180 ' + g[0] + ' ' + g[1] + ')' : 'rotate(90 ' + g[0] + ' ' + g[1] + ')';
    s += '<g id="gsym" role="img" aria-label="Símbolo de GND, arraste até um ponto" transform="' + rot + '"><circle cx="' + g[0] + '" cy="' + (g[1] + 22) + '" r="40" fill="transparent"/>' + gsym(g[0], g[1], '#00D4FF') + '</g>';
    if (!aula()) s += T(480, 428, 'Toque num ponto para colocar o GND lá, ou arraste o símbolo.', '#7e92b8', 12);
    return s;
  }
  function cena3() {
    var s = '';
    s += el('rect', { x: 50, y: 90, width: 230, height: 230, rx: 12, fill: '#13203F', stroke: '#2d4a7a', 'stroke-width': 2 }) + T(165, 122, 'PLACA A (fonte 5 V)', '#9fb2d0', 15);
    s += el('rect', { x: 520, y: 90, width: 230, height: 230, rx: 12, fill: '#13203F', stroke: '#2d4a7a', 'stroke-width': 2 }) + T(635, 122, 'MÓDULO B (LED)', '#9fb2d0', 15);
    s += fio('M280 170H520', 0) + T(400, 152, 'sinal 5 V', '#ffb454', 14);
    s += el('circle', { cx: 280, cy: 170, r: 7, fill: '#ffb454' }) + el('circle', { cx: 520, cy: 170, r: 7, fill: '#ffb454' });
    s += T(165, 170, 'saída', '#e6edf7', 14) + T(635, 170, 'entrada', '#e6edf7', 14);
    s += led(635, 185, gw) + (gw ? '' : T(690, 230, 'apagado', '#7e92b8', 13));
    s += el('circle', { cx: 165, cy: 320, r: 8, fill: '#7ec8ff' }) + el('circle', { cx: 635, cy: 320, r: 8, fill: '#7ec8ff' }) + T(165, 348, 'GND', '#7ec8ff', 15) + T(635, 348, 'GND', '#7ec8ff', 15);
    if (gw) { s += fio('M165 328V390H635V328', 1); }
    else { s += '<g data-act="gw" role="button" tabindex="0" aria-label="Ligar o fio de GND entre a placa e o módulo"><path d="M165 328V362" stroke="#9fb2d0" stroke-width="4" stroke-linecap="round" fill="none"/><circle cx="165" cy="372" r="12" fill="#ffb454" stroke="#fff" stroke-width="2"/><circle cx="635" cy="372" r="34" fill="none" stroke="#7ec8ff" stroke-width="2" stroke-dasharray="5 5"/><circle cx="165" cy="372" r="34" fill="none" stroke="#ffb454" stroke-width="2" stroke-dasharray="5 5"/><rect x="120" y="340" width="560" height="70" fill="transparent"/></g>' + T(400, 410, aula() ? 'GND separados' : 'GND separados: toque para ligar o fio', '#ffb454', 14); }
    return s;
  }
  var m = {
    id: 'gnd', nome: 'GND', titulo: 'O que é GND?',
    sub: 'GND é o que fecha toda linha: o caminho de volta da corrente e o ponto zero de referência. Veja isso funcionando. Tudo simulado, sem risco.',
    h1: 'O que é GND?',
    cenas: ['1 Linha', '2 Zero', '3 Em comum'],
    coach: '{n}, siga os desafios abaixo ou use o modo livre. Comece fechando a linha.',
    livre: 'Experimente à vontade: feche a linha, mude o GND e una os GND.',
    explicaT: 'Entenda o GND',
    explica: '<p><b>GND fecha a linha:</b> a corrente precisa de um caminho de ida e volta. O GND é o caminho de volta ao negativo da fonte. Sem ele, a linha fica aberta e nada funciona.</p><p><b>GND é o zero de referência:</b> toda tensão é medida entre dois pontos. Ao escolher um ponto como GND, você diz "aqui é 0 V" e os outros pontos passam a ser medidos a partir dele. Mudar o GND muda os números, mas não muda a corrente.</p><p><b>GND em comum:</b> quando dois circuitos conversam, como um Arduino e um sensor, os GND precisam estar ligados entre si. Sem isso, o sinal não tem referência nem caminho de volta.</p><p><b>GND, massa e terra:</b> em eletrônica de baixa tensão, GND e massa costumam significar o mesmo ponto de referência do circuito. O terra da instalação elétrica é outra coisa: é uma ligação de segurança à terra. Nem sempre o GND do circuito está ligado ao terra.</p>',
    cert: { titulo: 'Laboratório de GND', texto: 'concluiu os 3 desafios do laboratório de GND: fechar a linha pelo retorno, mudar o ponto de referência e unir o GND de circuitos diferentes.' },
    aula: { passos: [
      { t: 'O fim que fecha toda linha', d: 'Esta pilha alimenta um LED. A corrente sai do positivo, passa pelo resistor e pelo LED e <b>precisa voltar</b> ao negativo. Agora a linha está aberta: sem caminho de volta, o LED fica apagado.', cena: 1, acoes: [] },
      { t: 'Fechando a linha', d: 'O fio de retorno ao <b>GND</b> fecha o caminho. A corrente volta ao negativo da pilha e o LED acende. GND, primeiro de tudo, é o caminho de volta.', cena: 1, acoes: ['ret'] },
      { t: 'GND também é o zero', d: 'Toda tensão é medida entre dois pontos. Escolher um ponto como GND é dizer "aqui é <b>0 V</b>". Com o GND no negativo, o positivo da pilha mede +9 V.', cena: 2, acoes: [] },
      { t: 'Mudando o zero', d: 'Colocando o GND no meio do circuito, os números mudam, mas o LED continua aceso igual. <b>Mudar o GND muda a medida, não a corrente.</b>', cena: 2, acoes: ['gM'] },
      { t: 'GND em comum', d: 'Quando dois circuitos conversam, como uma placa e um módulo, o sinal precisa de caminho de volta. Com os GND separados, o LED do módulo não acende.', cena: 3, acoes: [] },
      { t: 'Unindo os GND', d: 'Ligando o GND da placa ao GND do módulo, o sinal ganha referência e retorno. O LED acende. Por isso se diz: <b>sempre una os GND</b>.', cena: 3, acoes: ['gw'] },
      { t: 'GND, massa e terra', d: 'Em baixa tensão, <b>GND e massa</b> são o ponto de referência do circuito. O <b>terra</b> da instalação é outra coisa: uma ligação de segurança à terra. Nem sempre são o mesmo ponto.', cena: 3, acoes: [] }
    ] },
    CH: [
      { t: 'Feche a linha.', d: 'Ligue o fio de retorno do LED ao GND, no negativo da pilha, para o LED acender.', h: 'Toque no botão "Ligar fio de retorno" (ou na ponta solta do fio, no desenho) e veja a corrente fazer o caminho de volta.', cena: 1, ok: function () { return ret; } },
      { t: 'Mude o zero.', d: 'Coloque o GND nos três pontos (negativo, meio e positivo) e veja as tensões mudarem, com o LED sempre aceso igual.', h: 'Use os botões abaixo do desenho ou arraste o símbolo de GND. Passe pelos três pontos para concluir.', cena: 2, ok: function () { return Object.keys(visit).length >= 3; } },
      { t: 'Una os GND.', d: 'Ligue o GND da placa ao GND do módulo para o sinal ter caminho de volta e o LED do módulo acender.', h: 'Toque em "Ligar fio de GND". O sinal só funciona quando os dois GND estão ligados entre si.', cena: 3, ok: function () { return gw; } }
    ],
    sig: function () { return ret + '|' + gnd + '|' + gw; },
    draw: function (c) { return c === 1 ? cena1() : c === 2 ? cena2() : cena3(); },
    acoes: function (c) {
      if (c === 1) return '<button class="btn btn-primary" data-act="ret" type="button">' + (ret ? 'Remover fio de retorno' : 'Ligar fio de retorno') + '</button>';
      if (c === 2) return CMD.s.grp('Colocar o GND', ['N', 'M', 'P'].map(function (k) { return '<button class="btn sm" data-act="g' + k + '" type="button" aria-pressed="' + (gnd === k) + '">' + ({ N: 'No negativo', M: 'No meio', P: 'No positivo' })[k] + '</button>'; }).join(''));
      return '<button class="btn btn-primary" data-act="gw" type="button">' + (gw ? 'Remover fio de GND' : 'Ligar fio de GND') + '</button>';
    },
    status: function (c) {
      if (c === 1) return ret ? 'Linha fechada pelo GND: a corrente sai do positivo, passa pelo resistor e pelo LED e volta ao negativo. O LED acende.' : 'A linha está aberta: a corrente não tem caminho de volta para a pilha, então o LED fica apagado. Ligue o fio de retorno ao GND.';
      if (c === 2) { var nm = { N: 'negativo da pilha', M: 'meio, entre resistor e LED', P: 'positivo da pilha' }[gnd]; return 'GND no ' + nm + ' (0,0 V). Repare: os números mudam conforme o zero que você escolhe, mas o LED continua aceso do mesmo jeito. Pontos visitados: ' + Object.keys(visit).length + ' de 3.'; }
      return gw ? 'GND em comum: o sinal tem referência e caminho de volta. O LED do módulo acende.' : 'Os dois circuitos não compartilham o GND, então o sinal não tem caminho de volta. O LED do módulo fica apagado.';
    },
    act: function (a) {
      if (a === 'ret') ret = !ret;
      else if (a === 'gw') gw = !gw;
      else if (a && a[0] === 'g' && a.length === 2) { gnd = a[1]; visit[gnd] = 1; }
    },
    reset: function () { ret = false; gnd = 'N'; visit = { N: 1 }; gw = false; },
    swallow: function () { if (moved) { moved = false; return true; } return false; },
    bind: function (stage, refresh) {
      function pt(e) { var r = stage.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 800, (e.clientY - r.top) / r.height * 440]; }
      stage.addEventListener('pointerdown', function (e) { var s = e.target.closest('#gsym'); if (!s || CMD.cur !== m || m.cena !== 2) return; drag = { x: e.clientX, y: e.clientY }; try { s.setPointerCapture(e.pointerId); } catch (_) { } });
      stage.addEventListener('pointermove', function (e) { if (!drag) return; if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 8) moved = true; });
      stage.addEventListener('pointerup', function (e) {
        if (!drag) return; var was = moved; drag = null; if (!was) return;
        var p = pt(e), b = 'N', bd = 1e9;
        Object.keys(POS).forEach(function (k) { var d = Math.hypot(p[0] - POS[k][0], p[1] - POS[k][1]); if (d < bd) { bd = d; b = k; } });
        gnd = b; visit[b] = 1; refresh(); setTimeout(function () { moved = false; }, 50);
      });
      stage.addEventListener('pointercancel', function () { drag = null; moved = false; });
    }
  };
  CMD.reg(m);
})();
