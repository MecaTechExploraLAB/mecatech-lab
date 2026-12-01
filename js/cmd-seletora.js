/* Comandos elétricos: módulo Chave seletora e fim de curso. */
(function () {
  'use strict';
  var S = CMD.s, el = S.el, T = S.T2, fio = S.fio;
  var X0 = 100, X1 = 610, W = 90, XS = 260;
  var pos = '0', x = XS, dir = 0, fcOn = true, bateu = false, visto = {}, timer = null, R = function () { };
  function lamp(cx, cy, on, cor, rot) {
    return (on ? el('circle', { cx: cx, cy: cy, r: 44, fill: cor, opacity: .22 }) : '') + el('circle', { cx: cx, cy: cy, r: 26, fill: on ? cor : '#0a1226', stroke: on ? cor : '#51607a', 'stroke-width': 3 }) + T(cx, cy + 60, rot, on ? cor : '#9fb2d0', 12);
  }
  function contato(cx, cy, f, rot) {
    return el('circle', { cx: cx, cy: cy, r: 6, fill: '#9fb2d0' }) + el('circle', { cx: cx + 90, cy: cy, r: 6, fill: '#9fb2d0' }) + (f ? '<path d="M' + (cx + 4) + ' ' + cy + 'H' + (cx + 86) + '" stroke="#ffd23f" stroke-width="5" stroke-linecap="round"/>' : '<path d="M' + (cx + 4) + ' ' + cy + 'L' + (cx + 72) + ' ' + (cy - 26) + '" stroke="#9fb2d0" stroke-width="5" stroke-linecap="round"/>') + T(cx + 45, cy - 38, rot, f ? '#ffd23f' : '#9fb2d0', 11);
  }
  function seletora() {
    var s = '', M = pos === 'M', A = pos === 'A';
    s += el('rect', { x: 20, y: 130, width: 100, height: 160, rx: 10, fill: '#13203F', stroke: '#2d4a7a', 'stroke-width': 2 }) + T(70, 200, 'FONTE', '#9fb2d0', 12) + T(70, 232, '24 V', '#e6edf7', 15);
    s += fio('M120 170H170V320', true) + fio('M170 170H230', true) + fio('M170 320H230', true);
    s += contato(230, 170, M, '13-14') + contato(230, 320, A, '23-24');
    s += fio('M320 170H574', M) + fio('M626 170H700V260', M) + fio('M320 320H574', A) + fio('M626 320H700V260', A);
    s += fio('M700 260V400H70V290', true);
    s += lamp(600, 170, M, '#7ef2be', 'Manual') + lamp(600, 320, A, '#7ec8ff', 'Automático');
    /* botão giratório */
    var ang = M ? -50 : A ? 50 : 0;
    s += '<g data-act="girar" role="button" tabindex="0" aria-label="Girar a seletora">' + el('circle', { cx: 275, cy: 245, r: 44, fill: '#1a2745', stroke: '#4a6fa8', 'stroke-width': 3 }) + '<g transform="rotate(' + ang + ' 275 245)"><path d="M275 245V210" stroke="#e6edf7" stroke-width="8" stroke-linecap="round"/></g><circle cx="275" cy="245" r="9" fill="#4a6fa8"/><rect x="225" y="195" width="100" height="100" fill="transparent"/></g>';
    s += T(215, 236, 'M', '#9fb2d0', 11, 'end') + T(335, 236, 'A', '#9fb2d0', 11, 'start') + T(275, 190, '0', '#9fb2d0', 11);
    s += '<path d="M275 245L' + (M ? '237 213' : A ? '313 213' : '275 214') + '" stroke="#51607a" stroke-width="2" stroke-dasharray="4 4"/>'.slice(0, 0);
    return s;
  }
  function fim(cx, y, ativo, lado) {
    /* corpo do fim de curso com alavanca */
    var s = el('rect', { x: cx - 12, y: y - 30, width: 24, height: 60, rx: 5, fill: '#1a2745', stroke: ativo ? '#ff8a8a' : '#4a6fa8', 'stroke-width': 3 });
    var dx = lado === 'D' ? -1 : 1, tip = ativo ? 8 : 24;
    s += '<path d="M' + cx + ' ' + y + 'L' + (cx + dx * -1 * 0 + (lado === 'D' ? -tip : tip)) + ' ' + (y - 24) + '" stroke="' + (ativo ? '#ff8a8a' : '#e6edf7') + '" stroke-width="5" stroke-linecap="round"/>' + el('circle', { cx: cx + (lado === 'D' ? -tip : tip), cy: y - 24, r: 6, fill: ativo ? '#ff8a8a' : '#e6edf7' });
    return s;
  }
  function carrinho() {
    return '<g id="cart" transform="translate(' + Math.round(x) + ',0)">' + el('rect', { x: 0, y: 192, width: W, height: 50, rx: 8, fill: bateu ? '#4a1f1f' : '#13203F', stroke: bateu ? '#ff5d5d' : '#00D4FF', 'stroke-width': 3 }) + el('circle', { cx: 20, cy: 250, r: 10, fill: '#51607a' }) + el('circle', { cx: 70, cy: 250, r: 10, fill: '#51607a' }) + T(45, 224, 'carro', '#9fb2d0', 11) + '</g>';
  }
  function fimcurso() {
    var s = '', dd = dir === 1 ? 'avançando' : dir === -1 ? 'recuando' : 'parado', noFim = x >= X1 - 1, noIni = x <= X0 + 1;
    s += '<path d="M60 262H740" stroke="#4a6fa8" stroke-width="6" stroke-linecap="round"/>';
    s += el('rect', { x: 20, y: 40, width: 150, height: 80, rx: 10, fill: dir ? '#0f3d2e' : '#13203F', stroke: dir ? '#7ef2be' : '#2d4a7a', 'stroke-width': 2 }) + T(95, 72, 'MOTOR', '#9fb2d0', 11) + T(95, 102, (dir === 1 ? '→ ' : dir === -1 ? '← ' : '') + dd, dir ? '#7ef2be' : '#9fb2d0', 12);
    if (fcOn) {
      s += fim(60, 224, noIni, 'E') + fim(740, 224, noFim, 'D');
      s += T(60, 162, 'FC1', '#9fb2d0', 11) + T(740, 162, 'FC2', '#9fb2d0', 11);
      s += T(480, 84, 'FC1 e FC2 (NF) em série com o comando', '#7e92b8', 10);
      s += T(480, 112, noFim ? 'FC2 aberto: o avanço foi cortado' : noIni ? 'FC1 aberto: o recuo foi cortado' : 'FC1 e FC2 fechados', noFim || noIni ? '#ff8a8a' : '#7ef2be', 11);
    } else {
      s += el('rect', { x: 724, y: 214, width: 24, height: 60, rx: 4, fill: '#2a2a35', stroke: '#51607a', 'stroke-width': 2 }) + el('rect', { x: 52, y: 214, width: 24, height: 60, rx: 4, fill: '#2a2a35', stroke: '#51607a', 'stroke-width': 2 });
      s += T(480, 84, 'Sem fim de curso: nada corta o comando', '#ffb454', 11);
      if (bateu) s += T(660, 190, 'BATEU!', '#ff8a8a', 16) + '<path d="M714 214l-16-12M714 232h-20M714 250l-16 12" stroke="#ff8a8a" stroke-width="3" stroke-linecap="round"/>';
    }
    s += carrinho();
    return s;
  }
  function draw() { return m.cena === 1 ? seletora() : fimcurso(); }
  function pararT() { if (timer) { clearInterval(timer); timer = null; } }
  function tick() {
    if (!dir) { pararT(); return; }
    x += dir * 6;
    if (dir === 1 && x >= X1) { x = X1; if (fcOn) visto.parou = 1; else { bateu = true; visto.bateu = 1; } dir = 0; pararT(); R(); return; }
    if (dir === -1 && x <= X0) { x = X0; if (fcOn) visto.parou = 1; else { bateu = true; visto.bateu = 1; } dir = 0; pararT(); R(); return; }
    var c = document.getElementById('cart'); if (c) c.setAttribute('transform', 'translate(' + Math.round(x) + ',0)');
  }
  function mover(d) {
    if (d === 0) { dir = 0; pararT(); return; }
    if ((d === 1 && x >= X1 - 1 && fcOn) || (d === -1 && x <= X0 + 1 && fcOn)) return; /* fim de curso aberto corta */
    bateu = false; dir = d; if (!timer) timer = setInterval(tick, 40);
  }
  var m = {
    id: 'seletora', nome: 'Seletora e fim de curso', titulo: 'Chave seletora e fim de curso',
    sub: 'A seletora escolhe o modo de operação. O fim de curso avisa que uma peça chegou ao limite do movimento.',
    h1: 'Seletora e fim de curso',
    cenas: ['1 Seletora', '2 Fim de curso'],
    coach: '{n}, gire a seletora e veja qual lâmpada acende.',
    livre: 'Experimente à vontade: gire a seletora, mova o carro e tire o fim de curso.',
    explicaT: 'Entenda os dois componentes',
    explica: '<p><b>Chave seletora:</b> um botão giratório com 2 ou 3 posições que fica na posição escolhida. Serve para selecionar o modo: <b>manual</b>, <b>desligado</b> ou <b>automático</b>, ou escolher qual motor ou máquina usar. Cada posição fecha um contato diferente.</p><p><b>Fim de curso:</b> uma chave com alavanca que é acionada quando uma peça em movimento chega ao limite. Normalmente usa um contato <b>NF</b> em série com o comando: ao ser empurrado, ele abre, o motor para e a peça não bate no batente.</p><p><b>Segurança:</b> o fim de curso protege a máquina, não a pessoa. Em máquinas que podem machucar, usa-se também botão de emergência e proteções próprias.</p>',
    cert: { titulo: 'Laboratório de Comandos Elétricos: Seletora e fim de curso', texto: 'concluiu os 3 desafios do módulo Seletora e fim de curso: escolher o modo de operação, parar o movimento com o fim de curso e ver o que acontece sem ele.' },
    aula: { passos: [
      { t: 'A chave seletora', d: 'A <b>seletora</b> é um botão giratório que fica onde você deixa. Esta tem 3 posições: <b>M</b> (manual), <b>0</b> (desligado) e <b>A</b> (automático). No meio, nenhum contato está fechado e as duas lâmpadas ficam apagadas.', cena: 1, acoes: [] },
      { t: 'Posição manual', d: 'Girando para <b>M</b>, o contato <b>13-14</b> fecha e acende a lâmpada do modo manual. O automático continua aberto.', cena: 1, acoes: ['girar'] },
      { t: 'Posição automática', d: 'Girando para <b>A</b>, o contato 13-14 abre e o <b>23-24</b> fecha: agora é o automático que está ativo. Nunca os dois ao mesmo tempo.', cena: 1, acoes: ['girar', 'girar'] },
      { t: 'O fim de curso', d: 'Aqui um carro anda sobre um trilho, empurrado por um motor. Nas pontas há <b>fins de curso</b>: chaves com alavanca, de contato <b>NF</b>, em série com o comando. O motor está parado e o carro está no início.', cena: 2, acoes: [] },
      { t: 'Chegando ao limite', d: 'O carro avança até empurrar a alavanca do fim de curso. O contato <b>abre</b>, o comando é cortado e o motor <b>para</b> antes de bater.', cena: 2, acoes: ['avancar'] }
    ] },
    CH: [
      { t: 'Gire a seletora.', d: 'Coloque a seletora em manual e depois em automático e veja qual lâmpada acende.', h: 'Toque na seletora do desenho, ou nos botões Manual e Automático.', cena: 1, ok: function () { return !!(visto.m && visto.a); } },
      { t: 'Pare no fim de curso.', d: 'Mande o carro avançar e veja o fim de curso parar o motor sozinho.', h: 'Na aba "2 Fim de curso", toque em "Avançar" e espere o carro chegar na ponta.', cena: 2, ok: function () { return !!visto.parou; } },
      { t: 'E sem fim de curso?', d: 'Retire o fim de curso e veja o carro bater no batente.', h: 'Toque em "Retirar o fim de curso", recue o carro e mande avançar de novo.', cena: 2, ok: function () { return !!visto.bateu; } }
    ],
    vb: function (c) { return c === 1 ? '0 90 740 350' : '0 20 790 300'; },
    sig: function () { return pos + '|' + dir + '|' + fcOn + '|' + bateu + '|' + (dir ? '' : Math.round(x)); },
    draw: function () { return draw(); },
    acoes: function (c) {
      if (c === 1) return '<button class="btn btn-primary" data-act="girar" type="button">Girar a seletora</button>' + CMD.s.grp('Posição', [['M', 'Manual'], ['0', 'Desligado'], ['A', 'Automático']].map(function (q) { return '<button class="btn sm" data-act="pos:' + q[0] + '" type="button" aria-pressed="' + (pos === q[0]) + '">' + q[1] + '</button>'; }).join(''));
      return '<button class="btn btn-primary" data-act="avancar" type="button">Avançar</button><button class="btn" data-act="recuar" type="button">Recuar</button><button class="btn" data-act="parar" type="button">Parar</button>' + CMD.s.grp('Fim de curso', '<button class="btn sm" data-act="fc" type="button" aria-pressed="' + !fcOn + '">' + (fcOn ? 'Retirar o fim de curso' : 'Recolocar o fim de curso') + '</button>');
    },
    status: function (c) {
      if (c === 1) return pos === 'M' ? 'Posição manual: o contato 13-14 está fechado e a lâmpada Manual acende. O 23-24 está aberto.' : pos === 'A' ? 'Posição automática: o contato 23-24 fechou e o 13-14 abriu. Só a lâmpada Automático acende.' : 'Posição 0 (desligado): nenhum contato fechado, as duas lâmpadas apagadas. A seletora fica na posição em que você deixa.';
      if (bateu && !fcOn) return 'Sem fim de curso nada cortou o comando: o carro bateu no batente. Em uma máquina real isso quebra peças.';
      if (dir) return 'O motor está ' + (dir === 1 ? 'avançando' : 'recuando') + '. Quando o carro empurrar a alavanca do fim de curso, o contato NF abre e o motor para.';
      if (fcOn && (x >= X1 - 1 || x <= X0 + 1)) return 'O carro empurrou a alavanca do fim de curso: o contato NF abriu, o comando foi cortado e o motor parou antes de bater. Para sair, mande o carro no outro sentido.';
      return fcOn ? 'O carro está parado. Mande avançar ou recuar e veja o fim de curso agir na ponta do trilho.' : 'Sem fim de curso. Mande o carro até a ponta e veja o que acontece.';
    },
    act: function (a) {
      if (a === 'girar') pos = pos === '0' ? 'M' : pos === 'M' ? 'A' : '0';
      else if (a.indexOf('pos:') === 0) pos = a.slice(4);
      if (pos === 'M') visto.m = 1; if (pos === 'A') visto.a = 1;
      if (a === 'avancar') mover(1); else if (a === 'recuar') mover(-1); else if (a === 'parar') mover(0);
      else if (a === 'fc') { fcOn = !fcOn; bateu = false; }
    },
    enter: function (c) { pararT(); dir = 0; x = XS; bateu = false; if (c === 1) { pos = '0'; } fcOn = true; },
    reset: function () { pararT(); pos = '0'; x = XS; dir = 0; fcOn = true; bateu = false; visto = {}; },
    bind: function (stage, refresh) { R = refresh; }
  };
  CMD.reg(m);
})();
