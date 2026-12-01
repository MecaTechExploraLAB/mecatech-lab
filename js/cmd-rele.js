/* Comandos elétricos: módulo Relé de interface (sinal fraco comanda carga maior, com isolação). */
(function () {
  'use strict';
  var S = CMD.s, el = S.el, T = S.T2, fio = S.fio;
  var sw = false, defeito = 'nenhum', stuck = false, visto = {}, K = false;
  function calc() {
    K = sw && defeito !== 'bobina';
    if (K && defeito === 'colado') stuck = true;
    if (defeito !== 'colado') stuck = false;
    if (K) visto.acionou = 1;
    if (!K && visto.acionou && !sw) visto.soltou = 1;
    if (defeito === 'bobina' && sw) visto.bob = 1;
    if (defeito === 'colado' && !K && stuck) visto.col = 1;
  }
  function naPos() { return K || stuck; }
  function lamp(x, y, on, cor, rot) {
    return (on ? el('circle', { cx: x, cy: y, r: 46, fill: cor, opacity: .22 }) : '') + el('circle', { cx: x, cy: y, r: 26, fill: on ? cor : '#0a1226', stroke: on ? cor : '#51607a', 'stroke-width': 3 }) + T(x, y + 60, rot, on ? cor : '#9fb2d0', 12);
  }
  function draw() {
    var s = '', pos = naPos(), corr = sw && defeito !== 'bobina';
    /* lado do comando: 24 V */
    s += el('rect', { x: 20, y: 40, width: 120, height: 80, rx: 10, fill: '#13203F', stroke: '#2d4a7a', 'stroke-width': 2 }) + T(80, 74, 'SINAL', '#9fb2d0', 12) + T(80, 104, '24 V', '#e6edf7', 16);
    s += fio('M140 60H190', corr) + '<g data-act="sw" role="button" tabindex="0" aria-label="Chave do sinal de 24 volts"><circle cx="190" cy="60" r="6" fill="#9fb2d0"/><circle cx="260" cy="60" r="6" fill="#9fb2d0"/><path d="M190 60L' + (sw ? '260 60' : '250 34') + '" stroke="' + (sw ? '#ffd23f' : '#9fb2d0') + '" stroke-width="5" stroke-linecap="round"/><rect x="170" y="20" width="110" height="70" fill="transparent"/></g>';
    s += T(225, 108, sw ? 'sinal ligado' : 'sinal desligado', sw ? '#ffd23f' : '#9fb2d0', 11);
    s += fio('M260 60H345V160', corr) + fio('M345 250V350H80V100H140', corr);
    /* corpo do relé */
    s += el('rect', { x: 290, y: 160, width: 250, height: 170, rx: 12, fill: '#1a2745', stroke: K ? '#00D4FF' : '#4a6fa8', 'stroke-width': 3 });
    s += el('rect', { x: 320, y: 180, width: 50, height: 70, rx: 6, fill: K ? '#0e3a5c' : '#0a1226', stroke: defeito === 'bobina' ? '#ff5d5d' : K ? '#00D4FF' : '#51607a', 'stroke-width': 3 }) + T(345, 222, 'K', K ? '#7ec8ff' : '#9fb2d0', 14);
    s += T(318, 172, 'A1', '#9fb2d0', 9) + T(318, 270, 'A2', '#9fb2d0', 9);
    if (defeito === 'bobina') s += '<path d="M330 192l30 46M360 192l-30 46" stroke="#ff5d5d" stroke-width="4" stroke-linecap="round"/>' + T(345, 300, 'bobina aberta', '#ff8a8a', 10);
    s += '<path d="M375 216H405" stroke="#51607a" stroke-width="3" stroke-dasharray="4 4"/>';
    /* contatos: COM, NA (cima) e NF (baixo) */
    s += fio('M420 230V110', true) + T(420, 98, 'F 127 V', '#ff8a8a', 11);
    s += el('circle', { cx: 420, cy: 230, r: 6, fill: '#9fb2d0' }) + el('circle', { cx: 500, cy: 190, r: 6, fill: '#9fb2d0' }) + el('circle', { cx: 500, cy: 280, r: 6, fill: '#9fb2d0' });
    s += '<path d="M420 230L' + (pos ? '500 190' : '500 280') + '" stroke="#ffd23f" stroke-width="5" stroke-linecap="round"/>';
    s += T(455, 214, 'NA', '#9fb2d0', 10) + T(455, 316, 'NF', '#9fb2d0', 10) + T(398, 252, 'COM', '#9fb2d0', 9);
    /* cargas */
    s += fio('M500 190H574', pos) + fio('M626 190H740V235', pos) + fio('M500 280H574', !pos) + fio('M626 280H740V235', !pos);
    s += lamp(600, 190, pos, '#7ef2be', 'Lâmpada A') + lamp(600, 280, !pos, '#ffb454', 'Lâmpada B');
    s += T(740, 340, 'N', '#7ec8ff', 12) + fio('M740 235V320', true);
    if (defeito === 'colado') s += T(440, 352, 'contato colado', '#ff8a8a', 10);
    return s;
  }
  var m = {
    id: 'rele', nome: 'Relé de interface', titulo: 'Relé de interface: comando isolado',
    sub: 'Um sinal pequeno de 24 V aciona uma bobina e troca contatos de uma carga em 127 V. As duas partes não se tocam.',
    h1: 'Relé de interface',
    cenas: ['1 Acionar', '2 Defeitos'],
    coach: '{n}, ligue o sinal de 24 V e veja a carga trocar.',
    livre: 'Experimente à vontade: ligue o sinal e provoque os defeitos.',
    explicaT: 'Entenda o relé de interface',
    explica: '<p><b>Para que serve:</b> o relé de interface liga uma carga usando um sinal pequeno, como a saída de um CLP, um sensor ou uma placa Arduino. O sinal alimenta só a <b>bobina</b> (A1 e A2). A carga fica do outro lado, ligada aos <b>contatos</b>.</p><p><b>Isolação:</b> bobina e contatos são separados. O circuito de 24 V nunca encosta nos 127 V, e uma falha na carga não danifica a saída que comanda o relé.</p><p><b>Contatos:</b> <b>COM</b> é o comum. Com a bobina sem energia o COM encosta no <b>NF</b>. Energizando, ele troca para o <b>NA</b>. Um mesmo relé pode ligar uma carga e desligar outra.</p><p><b>Defeitos comuns:</b> bobina aberta (o relé nunca liga) e contato colado (o relé fica "preso" depois de desenergizar).</p>',
    cert: { titulo: 'Laboratório de Comandos Elétricos: Relé de interface', texto: 'concluiu os 3 desafios do módulo Relé de interface: acionar o relé, entender NA e NF e reconhecer bobina aberta e contato colado.' },
    aula: { passos: [
      { t: 'Dois mundos separados', d: 'À esquerda o <b>sinal de 24 V</b>, fraco, que chega à bobina. À direita a <b>carga em 127 V</b>, ligada aos contatos. Os dois lados não se tocam. Sem sinal, o COM está no <b>NF</b> e só a lâmpada B está acesa.', cena: 1, acoes: [] },
      { t: 'Acionando', d: 'Com o sinal ligado, a bobina vira um eletroímã e <b>troca o contato</b>: o COM sai do NF e vai para o NA. A lâmpada A acende, a B apaga.', cena: 1, acoes: ['sw'] },
      { t: 'Desligando o sinal', d: 'Sem energia na bobina, a mola devolve o contato ao NF. Um relé de interface pode ligar uma carga e desligar outra ao mesmo tempo.', cena: 1, acoes: ['sw'] },
      { t: 'Defeito: bobina aberta', d: 'Se a bobina queima e abre, o sinal chega mas <b>nenhuma corrente passa</b>. Sem eletroímã, o contato não troca e a lâmpada A nunca acende.', cena: 2, acoes: ['D:bobina', 'sw'] },
      { t: 'Defeito: contato colado', d: 'Depois de muito uso o contato pode colar. A bobina desliga, mas o COM <b>continua no NA</b> e a lâmpada A não apaga.', cena: 2, acoes: ['D:colado', 'sw', 'sw'] }
    ] },
    CH: [
      { t: 'Acione o relé.', d: 'Ligue o sinal de 24 V e veja o contato trocar e a lâmpada A acender.', h: 'Toque na chave do desenho (ou em "Ligar o sinal de 24 V").', cena: 1, ok: function () { return !!visto.acionou; } },
      { t: 'Solte o relé.', d: 'Desligue o sinal e veja o contato voltar para o NF.', h: 'Com o sinal ligado, toque de novo na chave para desligar.', cena: 1, ok: function () { return !!visto.soltou; } },
      { t: 'Reconheça os dois defeitos.', d: 'Veja a bobina aberta (não aciona) e o contato colado (não solta).', h: 'Na aba "2 Defeitos" escolha "Bobina aberta" e ligue o sinal. Depois "Contato colado", ligue e desligue o sinal.', cena: 2, ok: function () { return !!(visto.bob && visto.col); } }
    ],
    vb: function () { return '0 10 780 380'; },
    sig: function () { return sw + '|' + defeito + '|' + stuck; },
    draw: function () { return draw(); },
    acoes: function (c) {
      var b = '<button class="btn btn-primary" data-act="sw" type="button" aria-pressed="' + sw + '">' + (sw ? 'Desligar o sinal de 24 V' : 'Ligar o sinal de 24 V') + '</button>';
      if (c === 2) return b + CMD.s.grp('Defeito', ['nenhum:Sem defeito', 'bobina:Bobina aberta', 'colado:Contato colado'].map(function (x) { var q = x.split(':'); return '<button class="btn sm" data-act="D:' + q[0] + '" type="button" aria-pressed="' + (defeito === q[0]) + '">' + q[1] + '</button>'; }).join(''));
      return b;
    },
    status: function (c) {
      if (defeito === 'bobina') return sw ? 'Bobina aberta: o sinal chegou, mas sem corrente na bobina não há eletroímã. O contato não troca e a lâmpada A não acende.' : 'Defeito: bobina aberta. Ligue o sinal e veja que o relé não responde.';
      if (defeito === 'colado') {
        if (stuck && !sw) return 'Contato colado: o sinal foi desligado, mas o COM continua no NA e a lâmpada A segue acesa.';
        return sw ? 'Relé acionado. Agora desligue o sinal e veja o contato não voltar.' : 'Defeito: contato colado. Ligue o sinal e depois desligue.';
      }
      return sw ? 'Sinal ligado: a bobina vira ímã e o COM troca do NF para o NA. A lâmpada A acende e a B apaga.' : 'Sem sinal: o COM está no NF (lâmpada B acesa). A carga fica isolada do comando de 24 V.';
    },
    act: function (a) {
      if (a === 'sw') sw = !sw;
      else if (a.indexOf('D:') === 0) { defeito = a.slice(2); stuck = false; sw = false; }
      calc();
    },
    enter: function (c) { sw = false; stuck = false; if (c !== 2) defeito = 'nenhum'; calc(); },
    reset: function () { sw = false; defeito = 'nenhum'; stuck = false; K = false; visto = {}; },
    bind: function () { }
  };
  CMD.reg(m);
})();
