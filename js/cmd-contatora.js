/* Comandos elétricos: módulo Contatora (bobina, contatos de potência, selo e defeitos). */
(function () {
  'use strict';
  var S = CMD.s, el = S.el, T = S.T2, fio = S.fio;
  var sw = false, s0p = false, s1p = false, selo = true, K = false, defeito = 'nenhum', stuck = false, med = null, visto = {}, R = function () { };
  function bobinaE(c) { return c === 2 ? (!s0p && (s1p || (selo && K))) : sw; }
  function calc() {
    var c = m.cena, e = bobinaE(c);
    K = e && defeito !== 'bobina';
    if (K) visto.puxou = 1;
    if (defeito === 'colado' && K) stuck = true;
    if (defeito !== 'colado') stuck = false;
  }
  function potencia() { return K || (defeito === 'colado' && stuck); }
  function bobinaLig(c) { return bobinaE(c); }
  var PONTOS = { bob: ['A1', 'A2', [500, 90], [500, 270]], p1: ['1', '2', [290, 90], [290, 270]], p2: ['3', '4', [350, 90], [350, 270]], p3: ['5', '6', [410, 90], [410, 270]] };
  function leitura() {
    if (!med) return null;
    var P = PONTOS[med], par = P[0] + ' e ' + P[1];
    if (sw) return { v: '---', t: 'Para medir resistência ou continuidade, desenergize a bobina antes. Nunca meça assim com tensão aplicada.' };
    if (med === 'bob') return defeito === 'bobina' ? { v: 'OL', t: 'Multímetro entre ' + par + ': OL (infinito). A bobina está aberta, o fio interno rompeu. Ela precisa ser trocada.' } : { v: '1,3 kΩ', t: 'Multímetro entre ' + par + ': 1,3 kΩ. A bobina está inteira (tem resistência).' };
    return potencia() ? { v: '0,0 Ω', t: 'Multímetro entre ' + par + ': 0,0 Ω, com continuidade. Mas a bobina está desligada, então o contato deveria estar aberto: ele está colado.' } : { v: 'OL', t: 'Multímetro entre ' + par + ': OL, sem continuidade. Com a bobina desligada, o contato está aberto, como deve ser.' };
  }
  function motor(x, y, w, h, run) {
    var s = el('rect', { x: x, y: y, width: w, height: h, rx: 12, fill: run ? '#0b3d2a' : '#13203F', stroke: run ? '#2ea372' : '#2d4a7a', 'stroke-width': 3 });
    var cx = x + w / 2, cy = y + h / 2;
    s += '<g ' + (run ? 'class="gira" ' : '') + 'style="transform-box:fill-box;transform-origin:center"><circle cx="' + cx + '" cy="' + cy + '" r="' + (h / 2 - 10) + '" fill="none" stroke="' + (run ? '#7ef2be' : '#51607a') + '" stroke-width="3" stroke-dasharray="14 8"/></g>';
    s += T(cx, cy + 7, 'M 3~', run ? '#7ef2be' : '#9fb2d0', 15);
    return s;
  }
  /* partes 1 e 3: potência + bobina */
  function drawPot(c) {
    var s = '', cl = potencia(), e = bobinaLig(c), xs = [290, 350, 410], nl = ['L1', 'L2', 'L3'], top = ['1', '3', '5'], bot = ['2', '4', '6'];
    s += el('rect', { x: 230, y: 90, width: 340, height: 180, rx: 12, fill: '#1a2745', stroke: '#4a6fa8', 'stroke-width': 3 });
    xs.forEach(function (x, i) {
      s += T(x, 24, nl[i], '#ff8a8a', 14) + fio('M' + x + ' 34V90', cl) + fio('M' + x + ' 270V318', cl);
      s += T(x + 16, 112, top[i], '#9fb2d0', 11) + T(x + 16, 258, bot[i], '#9fb2d0', 11);
      s += '<path d="M' + x + ' 90V150" stroke="' + (cl ? '#ffd23f' : '#9fb2d0') + '" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M' + x + ' 270V210" stroke="' + (cl ? '#ffd23f' : '#9fb2d0') + '" stroke-width="5" stroke-linecap="round" fill="none"/>';
      s += cl ? '<path d="M' + x + ' 150V210" stroke="#ffd23f" stroke-width="5" stroke-linecap="round"/>' : '<path d="M' + x + ' 210L' + (x + 16) + ' 168" stroke="#9fb2d0" stroke-width="5" stroke-linecap="round" fill="none"/>';
      if (defeito === 'colado') s += '<circle cx="' + x + '" cy="180" r="9" fill="none" stroke="#ff5d5d" stroke-width="2" stroke-dasharray="3 3"/>';
    });
    /* bobina */
    var bx = 500, aberta = defeito === 'bobina';
    s += el('rect', { x: bx - 24, y: 140, width: 48, height: 80, rx: 6, fill: K ? '#0e3a5c' : '#0a1226', stroke: aberta ? '#ff5d5d' : K ? '#00D4FF' : '#51607a', 'stroke-width': 3 });
    s += T(bx, 188, 'K1', K ? '#7ec8ff' : '#9fb2d0', 14) + T(bx - 30, 124, 'A1', '#9fb2d0', 11) + T(bx - 30, 256, 'A2', '#9fb2d0', 11);
    s += fio('M' + bx + ' 90V140', e && !aberta) + fio('M' + bx + ' 220V270', e && !aberta);
    if (aberta) s += '<path d="M' + (bx - 14) + ' 154l28 52M' + (bx + 14) + ' 154l-28 52" stroke="#ff5d5d" stroke-width="4" stroke-linecap="round"/>' + T(bx, 242, 'aberta', '#ff8a8a', 10);
    /* armadura (núcleo) */
    s += el('rect', { x: 262, y: K ? 186 : 176, width: 176, height: 8, rx: 3, fill: K ? '#00D4FF' : '#51607a', opacity: .9 });
    /* comando: fonte e chave */
    s += fio('M500 90V50H610', e) + fio('M690 50H730V120', e) + fio('M730 200V360H500V270', e);
    s += el('rect', { x: 690, y: 120, width: 80, height: 80, rx: 8, fill: '#13203F', stroke: '#2d4a7a', 'stroke-width': 2 }) + T(730, 154, 'COMANDO', '#9fb2d0', 10) + T(730, 184, '220 V', '#e6edf7', 14);
    s += '<g data-act="sw" role="button" tabindex="0" aria-label="Chave que energiza a bobina"><circle cx="610" cy="50" r="6" fill="#9fb2d0"/><circle cx="690" cy="50" r="6" fill="#9fb2d0"/><path d="M610 50L' + (sw ? '690 50' : '680 22') + '" stroke="' + (sw ? '#ffd23f' : '#9fb2d0') + '" stroke-width="5" stroke-linecap="round"/><rect x="590" y="10" width="120" height="70" fill="transparent"/></g>';
    s += T(650, 88, sw ? 'chave fechada' : 'chave aberta', sw ? '#7ef2be' : '#9fb2d0', 11);
    if (c === 3 && med) { var Q = PONTOS[med]; s += el('circle', { cx: Q[2][0], cy: Q[2][1], r: 11, fill: '#ff4d4d', stroke: '#fff', 'stroke-width': 2 }) + el('circle', { cx: Q[3][0], cy: Q[3][1], r: 11, fill: '#111', stroke: '#fff', 'stroke-width': 2 }); }
    /* motor */
    s += motor(270, 318, 160, 80, cl);
    s += T(620, 336, cl ? 'motor ligado' : 'motor parado', cl ? '#7ef2be' : '#9fb2d0', 13);
    return s;
  }
  /* parte 2: comando com selo */
  function nabot(x, y, closed, label, cor, act, nf) {
    /* contato com botão/haste. closed = condução */
    var s = '<circle cx="' + x + '" cy="' + y + '" r="5" fill="#9fb2d0"/><circle cx="' + (x + 70) + '" cy="' + y + '" r="5" fill="#9fb2d0"/>';
    s += '<path d="M' + x + ' ' + y + 'L' + (closed ? (x + 70) + ' ' + y : (x + 62) + ' ' + (y - 24)) + '" stroke="' + (closed ? '#ffd23f' : '#9fb2d0') + '" stroke-width="5" stroke-linecap="round"/>';
    if (nf) s += '<path d="M' + (x + 36) + ' ' + (y - 22) + 'v-18" stroke="#9fb2d0" stroke-width="3"/>';
    s += T(x + 35, y + 30, label, cor || '#e6edf7', 12);
    return s;
  }
  function drawSelo() {
    var s = '', E = bobinaLig(2), c0 = !s0p, ramo1 = c0 && s1p, ramo2 = c0 && selo && K;
    s += T(40, 118, 'F', '#ff8a8a', 15) + T(760, 118, 'N', '#7ec8ff', 15);
    s += fio('M60 120H180', true) + fio('M250 120H330', c0) + fio('M330 120H360', c0) + fio('M430 120H520', ramo1 || ramo2) + fio('M520 120H562', E) + fio('M618 120H760', E);
    /* S0 NF */
    s += '<g data-act="S0" role="button" tabindex="0" aria-label="Botão S0, desliga">' + nabot(180, 120, c0, 'S0 (NF) desliga', '#ffb4b0', 'S0', true) + (s0p ? '<path d="M215 78v14" stroke="#ff8a8a" stroke-width="6" stroke-linecap="round"/>' : '') + '<rect x="170" y="60" width="90" height="90" fill="transparent"/></g>';
    /* S1 NA */
    s += '<g data-act="S1" role="button" tabindex="0" aria-label="Botão S1, liga">' + nabot(360, 120, s1p, 'S1 (NA) liga', '#7ef2be', 'S1', true) + '<rect x="350" y="60" width="90" height="90" fill="transparent"/></g>';
    /* ramo do selo */
    if (selo) {
      s += fio('M330 120V230H360', ramo2 || false) + fio('M430 230H520V120', ramo2) + nabot(360, 230, K, 'K1 13-14 (selo)', '#7ec8ff', '', false);
    } else {
      s += '<path d="M330 120V230H360M430 230H520V120" stroke="#51607a" stroke-width="3" stroke-dasharray="5 6" fill="none"/>' + T(395, 214, 'selo removido', '#ff8a8a', 12);
    }
    /* bobina */
    s += el('circle', { cx: 590, cy: 120, r: 28, fill: K ? '#0e3a5c' : '#0a1226', stroke: K ? '#00D4FF' : '#51607a', 'stroke-width': 3 }) + T(590, 126, 'K1', K ? '#7ec8ff' : '#9fb2d0', 14) + T(590, 172, 'bobina', '#7e92b8', 11);
    /* motor */
    s += motor(560, 270, 190, 100, potencia());
    s += T(655, 400, K ? 'K1 puxada: motor ligado' : 'K1 solta: motor parado', K ? '#7ef2be' : '#9fb2d0', 12);
    s += T(200, 330, s1p ? 'S1 pressionado' : s0p ? 'S0 pressionado' : 'ninguém apertando', '#7e92b8', 13);
    return s;
  }
  var timer0 = null, timer1 = null;
  function soltar(which) {
    return setTimeout(function () {
      if (which === 1) { s1p = false; timer1 = null; calc(); if (selo && K) visto.selou = 1; }
      else { s0p = false; timer0 = null; calc(); }
      R();
    }, 450);
  }
  var m = {
    id: 'contatora', nome: 'Contatora', titulo: 'Contatora: a chave comandada por bobina',
    sub: 'Uma bobina pequena comanda contatos grossos que ligam o motor. Energize a bobina, monte o selo com a botoeira e teste os defeitos clássicos. Tudo simulado.',
    cenas: ['1. Bobina e contatos', '2. O selo', '3. Defeitos'],
    coach: '{n}, comece energizando a bobina: toque na chave.',
    livre: 'Experimente à vontade: energize a bobina, aperte S1 e S0, remova o selo e teste os defeitos.',
    explicaT: 'Entenda a contatora',
    explica: '<p><b>O que é:</b> uma chave liga-desliga acionada por eletroímã. Quando a <b>bobina</b> (terminais A1 e A2) recebe tensão, ela vira um ímã, puxa o núcleo e fecha os <b>contatos de potência</b> (1-2, 3-4, 5-6), que levam a corrente do motor.</p><p><b>Circuito de potência e de comando:</b> o motor usa fios grossos nos contatos de potência. A bobina usa fios finos e pouca corrente, comandada por botões. Assim, um botão pequeno liga um motor grande com segurança.</p><p><b>Selo:</b> um contato auxiliar normalmente aberto (13-14) em paralelo com o botão liga (S1). Quando a contatora puxa, esse contato fecha e mantém a bobina energizada mesmo depois de soltar S1. O botão desliga (S0, normalmente fechado) corta o circuito e solta tudo.</p><p><b>Defeitos comuns:</b> bobina queimada (aberta): tem tensão mas não puxa. Contato colado (soldado por arco): a bobina desliga, mas o contato continua fechado e o motor não para, o que é perigoso. Com o multímetro (sempre com a bobina desenergizada): bobina aberta dá resistência infinita (OL); contato colado dá continuidade (0,0 Ω) entre 1 e 2. Quer treinar o multímetro em si? Veja o <a href="multimetro.html">laboratório de multímetro</a>.</p><p>Este laboratório é uma simplificação didática: não mostra partida de motor, nem sobrecorrente.</p>',
    cert: { titulo: 'Laboratório de Comandos Elétricos: Contatora', texto: 'concluiu os 3 desafios do módulo Contatora: fechar os contatos pela bobina, montar o selo com a botoeira e diagnosticar com o multímetro os defeitos de bobina aberta e contato colado.' },
    aula: { passos: [
      { t: 'Uma chave comandada por bobina', d: 'Dois circuitos: o de <b>potência</b>, com fios grossos, leva a corrente do motor pelos contatos 1-2, 3-4 e 5-6. O de <b>comando</b> alimenta a bobina (A1 e A2) com pouca corrente. Agora a bobina está sem energia e o motor parado.', cena: 1, acoes: [] },
      { t: 'Energizando a bobina', d: 'Com tensão em A1 e A2, a bobina vira um <b>eletroímã</b>, puxa o núcleo e fecha os três contatos de uma vez. O motor liga.', cena: 1, acoes: ['sw'] },
      { t: 'Desenergizando', d: 'Tirando a tensão, o campo some, o núcleo solta e os contatos abrem. O motor para. Uma chave pequena comanda um motor grande com segurança.', cena: 1, acoes: ['sw'] },
      { t: 'Comando com botoeiras', d: '<b>S1</b> (normalmente aberto) liga. <b>S0</b> (normalmente fechado) desliga. Repare no contato <b>13-14</b> da própria contatora, em paralelo com S1: ele é o segredo do selo.', cena: 2, acoes: [] },
      { t: 'O selo', d: 'Aperto S1: a bobina energiza, a contatora puxa e o contato 13-14 fecha, segurando a bobina por conta própria. Solto o botão e o motor <b>continua ligado</b>. Isso é o selo.', cena: 2, acoes: ['S1'] },
      { t: 'Desligando', d: 'S0 abre o circuito, a bobina perde a energia, o contato 13-14 abre e tudo solta. Para ligar de novo, só apertando S1.', cena: 2, acoes: ['S0'] },
      { t: 'Defeito: bobina aberta', d: 'A bobina queimou e abriu. Tem tensão, mas sem corrente ela não vira ímã: os contatos <b>não fecham</b> e o motor não liga.', cena: 3, acoes: ['D:bobina', 'sw'] },
      { t: 'Defeito: contato colado', d: 'Depois de muitos arcos, um contato pode soldar. A bobina desliga, mas o contato <b>continua fechado</b> e o motor não para. Perigoso: o botão desliga não adianta.', cena: 3, acoes: ['sw', 'D:colado', 'sw', 'sw'] },
      { t: 'Achando o defeito', d: 'Com a bobina <b>desenergizada</b>, use o multímetro: bobina aberta dá <b>OL</b> entre A1 e A2. Contato colado dá <b>0,0 Ω</b> entre 1 e 2. Na aba Bancada, faça você mesmo.', cena: 3, acoes: ['M:p1'] }
    ] },
    CH: [
      { t: 'Feche os contatos.', d: 'Energize a bobina e veja os contatos de potência fecharem e o motor ligar.', h: 'Toque na chave do desenho (ou no botão "Energizar a bobina").', cena: 1, ok: function () { return !!visto.puxou; } },
      { t: 'Faça o selo.', d: 'Aperte S1, solte, e veja o motor continuar ligado sozinho. Depois aperte S0 para desligar.', h: 'Deixe o selo ligado, toque em "Apertar S1 (liga)" e espere soltar. O contato 13-14 mantém a bobina.', cena: 2, ok: function () { return !!visto.selou; } },
      { t: 'Ache os dois defeitos.', d: 'Reproduza a bobina aberta e o contato colado e confirme cada um medindo com o multímetro.', h: 'Escolha "Bobina queimada", energize, desenergize e meça A1–A2 (dá OL). Depois escolha "Contato colado", energize, desenergize e meça 1–2 (dá 0,0 Ω).', cena: 3, ok: function () { return !!(visto.bob && visto.col && visto.medBob && visto.medCol); } }
    ],
    vb: function (c) { return c === 2 ? '0 50 800 370' : '200 0 580 410'; },
    sig: function () { return [sw, s0p, s1p, selo, K, defeito, stuck, med].join('|'); },
    draw: function (c) { return c === 2 ? drawSelo() : drawPot(c); },
    acoes: function (c) {
      if (c === 1) return '<button class="btn btn-primary" data-act="sw" type="button">' + (sw ? 'Desenergizar a bobina' : 'Energizar a bobina') + '</button>';
      if (c === 2) return '<button class="btn btn-primary" data-act="S1" type="button" aria-pressed="' + s1p + '">Apertar S1 (liga)</button><button class="btn" data-act="S0" type="button" aria-pressed="' + s0p + '">Apertar S0 (desliga)</button><button class="btn sm" data-act="selo" type="button" aria-pressed="' + selo + '">Selo (fio 13-14): ' + (selo ? 'ligado' : 'removido') + '</button>';
      var L = leitura(), btM = [['bob', 'Bobina A1–A2'], ['p1', 'Contato 1–2'], ['p2', 'Contato 3–4'], ['p3', 'Contato 5–6']].map(function (x) { return '<button class="btn sm" data-act="M:' + x[0] + '" type="button" aria-pressed="' + (med === x[0]) + '">' + x[1] + '</button>'; }).join('');
      return ['nenhum:Sem defeito', 'bobina:Bobina queimada', 'colado:Contato colado'].map(function (x) { var p = x.split(':'); return '<button class="btn sm" data-act="D:' + p[0] + '" type="button" aria-pressed="' + (defeito === p[0]) + '">' + p[1] + '</button>'; }).join('') + '<button class="btn btn-primary" data-act="sw" type="button">' + (sw ? 'Desenergizar a bobina' : 'Energizar a bobina') + '</button>'
        + '<div class="mmrow"><b>Multímetro (ohms / continuidade):</b> ' + btM + '<output class="mmd" aria-live="polite">' + (L ? L.v : '— — —') + '</output></div>';
    },
    status: function (c) {
      var cl = potencia();
      if (c === 2) {
        if (s0p) return 'S0 pressionado: ele é normalmente fechado, então ao apertar abre o circuito, a bobina perde a energia e a contatora solta.';
        if (s1p) return 'S1 pressionado: a corrente chega à bobina, a contatora puxa, o contato 13-14 fecha' + (selo ? ' (selo) e vai segurar a bobina depois que você soltar.' : ', mas o selo foi removido: ao soltar, a bobina desliga.');
        if (K) return 'A contatora segue puxada sozinha: o contato 13-14 (selo) está em paralelo com S1 e mantém a bobina energizada. Aperte S0 para desligar.';
        return selo ? 'Tudo parado. Aperte S1 para ligar: com o selo ligado, o motor continua depois de soltar o botão.' : 'Sem selo, o motor só funciona enquanto você segura S1. Ligue o selo e compare.';
      }
      var L = leitura(); if (c === 3 && L) return L.t;
      if (defeito === 'bobina') return sw ? 'Bobina queimada (aberta): tem tensão na chave, mas a bobina aberta não vira ímã. Os contatos não fecham e o motor fica parado. No multímetro, a bobina daria resistência infinita.' : 'Defeito escolhido: bobina queimada. Energize para ver o sintoma.';
      if (defeito === 'colado') {
        if (!sw && cl) return 'Contato colado: a bobina está desligada, mas o contato continua fechado e o motor segue ligado. O botão desliga não adianta. No multímetro, há continuidade entre 1 e 2 mesmo sem energia na bobina.';
        return sw ? 'Bobina energizada: contatos fecham e o motor liga. Agora desenergize e observe o que acontece.' : 'Defeito escolhido: contato colado. Energize e depois desenergize.';
      }
      if (sw) return 'Bobina energizada: vira um eletroímã, puxa o núcleo e fecha os contatos de potência. O motor liga.';
      return 'Bobina sem energia: o núcleo solta, os contatos ficam abertos e o motor para. Energize a bobina pela chave.';
    },
    act: function (a) {
      var c = m.cena;
      if (a === 'sw') { sw = !sw; med = null; }
      else if (a.indexOf('M:') === 0) { med = a.slice(2); }
      else if (a === 'S1') { s1p = true; if (timer1) clearTimeout(timer1); timer1 = soltar(1); }
      else if (a === 'S0') { s0p = true; if (timer0) clearTimeout(timer0); timer0 = soltar(0); }
      else if (a === 'selo') selo = !selo;
      else if (a.indexOf('D:') === 0) { defeito = a.slice(2); stuck = false; med = null; }
      calc();
      if (c === 3) { if (defeito === 'bobina' && sw) visto.bob = 1; if (defeito === 'colado' && !sw && potencia()) visto.col = 1; if (med && !sw) { if (med === 'bob' && defeito === 'bobina') visto.medBob = 1; if (med !== 'bob' && defeito === 'colado' && potencia()) visto.medCol = 1; } }
    },
    enter: function (c) { sw = false; s0p = false; s1p = false; K = false; stuck = false; med = null; if (c !== 3) defeito = 'nenhum'; if (timer0) clearTimeout(timer0); if (timer1) clearTimeout(timer1); timer0 = timer1 = null; calc(); },
    reset: function () { sw = false; s0p = false; s1p = false; selo = true; K = false; defeito = 'nenhum'; stuck = false; med = null; visto = {}; if (timer0) clearTimeout(timer0); if (timer1) clearTimeout(timer1); timer0 = timer1 = null; },
    bind: function (stage, refresh) { R = refresh; }
  };
  CMD.reg(m);
})();
