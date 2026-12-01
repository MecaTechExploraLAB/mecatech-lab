/* Comandos elétricos: módulo Botoeira (contato NA e NF, mola e trava). */
(function () {
  'use strict';
  var S = CMD.s, el = S.el, T = S.T2, fio = S.fio;
  var p = false, modo = 'mola', visto = {}, timer = null, R = function () { };
  function lamp(x, y, on, cor, rot) {
    return (on ? el('circle', { cx: x, cy: y, r: 46, fill: cor, opacity: .22 }) : '') + el('circle', { cx: x, cy: y, r: 26, fill: on ? cor : '#0a1226', stroke: on ? cor : '#51607a', 'stroke-width': 3 }) + T(x, y + 62, rot, on ? cor : '#9fb2d0', 12);
  }
  function contato(x, y, fechado, rot, abaixo) {
    var s = el('circle', { cx: x, cy: y, r: 6, fill: '#9fb2d0' }) + el('circle', { cx: x + 100, cy: y, r: 6, fill: '#9fb2d0' });
    s += fechado ? '<path d="M' + (x + 4) + ' ' + y + 'H' + (x + 96) + '" stroke="#ffd23f" stroke-width="5" stroke-linecap="round"/>' : '<path d="M' + (x + 4) + ' ' + y + 'L' + (x + 80) + ' ' + (y - 28) + '" stroke="#9fb2d0" stroke-width="5" stroke-linecap="round"/>';
    return s + T(x + 50, abaixo ? y + 44 : y - 42, rot + (fechado ? ' fechado' : ' aberto'), fechado ? '#ffd23f' : '#9fb2d0', 12);
  }
  function draw() {
    var s = '', na = p, nf = !p;
    s += el('rect', { x: 30, y: 130, width: 110, height: 170, rx: 10, fill: '#13203F', stroke: '#2d4a7a', 'stroke-width': 2 }) + T(85, 200, 'FONTE', '#9fb2d0', 13) + T(85, 236, '24 V', '#e6edf7', 17);
    s += fio('M140 170H200V330', true) + fio('M200 170H260', true) + fio('M200 330H260', true);
    s += fio('M360 170H574', na) + fio('M626 170H700V250', na) + fio('M360 330H574', nf) + fio('M626 330H700V250', nf);
    s += fio('M700 250V400H100V260H140', true);
    s += contato(260, 170, na, '13-14 NA') + contato(260, 330, nf, '21-22 NF', true);
    s += lamp(600, 170, na, '#7ef2be', 'Verde') + lamp(600, 330, nf, '#ff6b6b', 'Vermelha');
    /* ligação mecânica e botão */
    s += '<path d="M310 222V182M310 288V324" stroke="#51607a" stroke-width="3" stroke-dasharray="5 5"/>';
    s += '<g data-act="P" role="button" tabindex="0" aria-label="Botão: apertar">' + el('rect', { x: 268, y: 266, width: 84, height: 22, rx: 5, fill: '#1a2745', stroke: '#4a6fa8', 'stroke-width': 2 }) + el('rect', { x: 284, y: p ? 238 : 220, width: 52, height: 34, rx: 17, fill: p ? '#1f7a58' : '#2ea372', stroke: '#fff', 'stroke-width': 2 }) + '<rect x="250" y="205" width="120" height="95" fill="transparent"/></g>';
    s += T(400, 256, p ? 'apertado' : 'solto', p ? '#7ef2be' : '#9fb2d0', 12, 'start');
    return s;
  }
  function solta() { return setTimeout(function () { p = false; timer = null; visto.mola = 1; R(); }, 900); }
  var m = {
    id: 'botoeira', nome: 'Botoeira', titulo: 'Botoeira: o botão do comando',
    sub: 'Um botão com dois contatos: um NA (normalmente aberto) e um NF (normalmente fechado). Aperte e veja cada um mudar.',
    h1: 'Botoeira',
    cenas: ['1 NA e NF', '2 Mola e trava'],
    coach: '{n}, aperte o botão e compare as duas lâmpadas.',
    livre: 'Experimente à vontade: aperte, solte e troque entre mola e trava.',
    explicaT: 'Entenda a botoeira',
    explica: '<p><b>O que é:</b> um botão que abre ou fecha contatos. A botoeira clássica tem um contato <b>NA</b> (normalmente aberto, <b>13-14</b>) e um <b>NF</b> (normalmente fechado, <b>21-22</b>). "Normalmente" quer dizer: <b>sem ninguém apertando</b>.</p><p><b>Ao apertar:</b> o NA fecha e o NF abre. Por isso o botão verde de ligar usa o NA e o vermelho de desligar usa o NF: se o fio do botão vermelho se soltar, o circuito abre e a máquina para (falha segura).</p><p><b>Mola ou trava:</b> o botão comum volta sozinho por mola quando você solta (impulso). O de trava (como o cogumelo de emergência) fica apertado até ser destravado.</p><p>A botoeira não liga o motor direto: ela comanda a bobina da contatora (veja o laboratório da Contatora, com o selo).</p>',
    cert: { titulo: 'Laboratório de Comandos Elétricos: Botoeira', texto: 'concluiu os 3 desafios do módulo Botoeira: contatos NA e NF, botão com mola e botão com trava.' },
    aula: { passos: [
      { t: 'Um botão, dois contatos', d: 'Esta botoeira tem um contato <b>NA</b> (13-14), em cima, e um <b>NF</b> (21-22), embaixo. Sem ninguém apertando, o NA está <b>aberto</b> e o NF está <b>fechado</b>. Por isso só a lâmpada vermelha está acesa.', cena: 1, acoes: [] },
      { t: 'Apertando', d: 'Ao apertar, as duas coisas se invertem ao mesmo tempo: o NA <b>fecha</b> e acende a verde, o NF <b>abre</b> e apaga a vermelha.', cena: 1, acoes: ['P'] },
      { t: 'Por que o vermelho é NF?', d: 'O botão de desligar usa o NF: apertar <b>corta</b> o circuito. E se o fio se soltar sozinho, o circuito também abre e a máquina para. É a <b>falha segura</b>.', cena: 1, acoes: [] },
      { t: 'Botão com trava', d: 'Alguns botões <b>ficam apertados</b> até serem destravados, como o cogumelo de emergência. Aqui ele foi apertado e continua assim.', cena: 2, acoes: ['M:trava', 'P'] },
      { t: 'Botão com mola', d: 'O botão comum tem mola: ao soltar ele <b>volta sozinho</b>, e os contatos voltam junto. Chamamos de botão de impulso. É o que liga a contatora com selo.', cena: 2, acoes: ['M:mola', 'P'] }
    ] },
    CH: [
      { t: 'Aperte e observe.', d: 'Aperte o botão e veja o NA fechar e o NF abrir.', h: 'Toque no botão do desenho (ou em "Apertar").', cena: 1, ok: function () { return !!visto.apertou; } },
      { t: 'Botão com mola.', d: 'Aperte o botão no modo mola e veja os contatos voltarem sozinhos.', h: 'Vá à aba "2 Mola e trava", deixe em "Mola" e toque em "Apertar". Espere soltar.', cena: 2, ok: function () { return !!visto.mola; } },
      { t: 'Botão com trava.', d: 'Troque para trava, aperte e veja o botão ficar apertado até destravar.', h: 'Escolha "Trava", toque em "Apertar" e depois em "Destravar".', cena: 2, ok: function () { return !!(visto.trava && visto.destravou); } }
    ],
    vb: function () { return '10 90 740 340'; },
    sig: function () { return p + '|' + modo; },
    draw: function () { return draw(); },
    acoes: function (c) {
      if (c === 1) return '<button class="btn btn-primary" data-act="P" type="button" aria-pressed="' + p + '">' + (p ? 'Soltar' : 'Apertar') + '</button>';
      var rot = modo === 'trava' ? (p ? 'Destravar' : 'Apertar (trava)') : 'Apertar (mola)';
      return '<button class="btn btn-primary" data-act="P" type="button">' + rot + '</button>' + CMD.s.grp('Tipo de botão', '<button class="btn sm" data-act="M:mola" type="button" aria-pressed="' + (modo === 'mola') + '">Mola</button><button class="btn sm" data-act="M:trava" type="button" aria-pressed="' + (modo === 'trava') + '">Trava</button>');
    },
    status: function (c) {
      if (c === 1) return p ? 'Apertado: o contato NA (13-14) fechou e acendeu a lâmpada verde. O NF (21-22) abriu e apagou a vermelha.' : 'Solto: o NA está aberto (verde apagada) e o NF fechado (vermelha acesa). É o estado normal, sem ninguém apertando.';
      if (modo === 'trava') return p ? 'Botão travado apertado: os contatos continuam trocados até você destravar.' : 'Botão com trava: ao apertar ele fica preso. Aperte e depois destrave.';
      return p ? 'Apertado: segurando por um instante. Ao soltar, a mola devolve o botão e os contatos voltam sozinhos.' : 'Botão com mola: aperte e solte, ele volta sozinho ao estado normal.';
    },
    act: function (a) {
      if (a === 'P') {
        if (m.cena === 1 || modo === 'trava') {
          if (modo === 'trava' && m.cena === 2) { if (p) visto.destravou = 1; else visto.trava = 1; }
          p = !p; if (p) visto.apertou = 1;
        } else { p = true; visto.apertou = 1; if (timer) clearTimeout(timer); timer = solta(); }
      } else if (a.indexOf('M:') === 0) { modo = a.slice(2); p = false; if (timer) { clearTimeout(timer); timer = null; } }
    },
    enter: function (c) { p = false; if (c === 1) modo = 'mola'; if (timer) { clearTimeout(timer); timer = null; } },
    reset: function () { p = false; modo = 'mola'; visto = {}; if (timer) { clearTimeout(timer); timer = null; } },
    bind: function (stage, refresh) { R = refresh; }
  };
  CMD.reg(m);
})();
