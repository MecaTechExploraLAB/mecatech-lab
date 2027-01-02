/* MecaTech LAB: as pecas da bancada de comandos eletricos (desenho, comportamento e roteiro). Didatico: sem tensao real. */
(function () {
  'use strict';
  var N1 = function (v) { return v.toFixed(1).replace('.', ','); }, $ = function (i) { return document.getElementById(i); };
  function txt(id, v) { var e = $(id); if (e && e.textContent !== v) e.textContent = v; }
  function barra(id, v, w) { var e = $(id); if (e) { e.setAttribute('width', Math.max(0, w * Math.min(1, v))); e.setAttribute('fill', v > .7 ? '#E5342B' : v > .35 ? '#FF8A1F' : '#22A35A'); } }
  var AM = '#F5B700', VM = '#E5342B', AZ = '#5DB4FF', LA = '#FF9B40', VD = '#22A35A', BR = '#E3EBF4';

  /* ================= 1. GND ================= */
  function terra(D, x, y, c) { return '<path d="M' + x + ' ' + y + 'v10m-13 0h26m-21 7h16m-11 7h6" stroke="' + c + '" stroke-width="3.5" fill="none" stroke-linecap="round"/>'; }
  CMD.reg({
    id: 'gnd', nome: 'GND', ds: 'O caminho de volta da corrente', ic: '<path d="M24 8v14M10 22h28M16 30h16M21 38h6"/>',
    novo: function () { return { c: 1, volta: false, g: 'N', v: { N: 1 }, gw: false }; },
    act: { volta: function (s) { s.volta = !s.volta; }, g: function (s, v) { s.g = v; s.v[v] = 1; }, gw: function (s) { s.gw = !s.gw; }, c: function (s, v) { s.c = +v; if (s.c === 2) s.volta = true; } },
    des: function (s, D) {
      var h = '';
      if (s.c < 3) {
        var on = s.volta, vN = { P: 9, M: 2, N: 0 }, tag = function (k, x, y) { var v = vN[k] - vN[s.g], at = k === s.g; return '<g data-a="g" data-v="' + k + '" role="button" tabindex="0" aria-label="Colocar o GND aqui" style="cursor:pointer">' + D.r(x - 46, y - 20, 92, 40, 9, at ? '#0068C9' : '#10231A') + D.t(x + (at ? 12 : 0), y + 7, (v > 0 ? '+' : v < 0 ? '−' : '') + N1(Math.abs(v)) + ' V', 18, at ? '#fff' : '#8CF0B4') + (at ? terra(D, x - 30, y - 13, '#fff') : '') + '</g>'; };
        h += D.pilha(20, 110);
        h += D.fio('M98 134V94Q98 78 114 78H262Q278 78 278 94V262', VM, on);
        h += on ? D.fio('M46 134V50Q46 34 62 34H392Q408 34 408 50V262', '#39424C', on) : D.fio('M46 134V50Q46 34 62 34H176', '#39424C') + D.fio('M408 262V50Q408 34 392 34H286', '#39424C') + '<g data-a="volta" role="button" tabindex="0" aria-label="Ligar o fio de volta" style="cursor:pointer">' + D.c(176, 34, 9, LA) + D.c(286, 34, 9, LA) + '<path d="M194 34H268" stroke="' + LA + '" stroke-width="5" stroke-dasharray="3 11" stroke-linecap="round"/>' + D.r(150, 6, 164, 58, 10, 'transparent', 0) + '</g>' + D.aro(231, 34, 24);
        h += D.r(240, 236, 206, 176, 14, '#17684a') + '<path d="M278 262V376H408V262" stroke="#c9a24a" stroke-width="6" fill="none" stroke-linejoin="round"/>' + D.r(267, 292, 22, 48, 6, '#d9c7a0', 2) + '<path d="M267 302h22M267 312h22M267 322h22" stroke="#7a3b12" stroke-width="4"/>' + D.t(322, 322, '330 Ω', 14, '#fff');
        h += (on ? '<circle cx="408" cy="322" r="52" fill="url(#gGlow)"/>' : '') + D.c(408, 322, 22, on ? '#ff6a5c' : '#8c1c28') + '<ellipse cx="400" cy="313" rx="6" ry="4" fill="#fff" opacity=".5"/>' + D.b(278, 262, '+', -26, 5, '#fff') + D.b(408, 262, '−', -26, 5, '#fff');
        h += D.b(46, 134, '−', 0, 38, '#fff') + D.b(98, 134, '+', 0, 38, '#fff');
        if (s.c === 2) h += tag('P', 188, 78) + tag('N', 231, 34).replace(/x="/g, 'x="') + tag('M', 340, 376); else h += D.t(72, 324, 'Pilha', 16) + D.t(343, 434, 'Placa com LED', 16);
        return h;
      }
      h += D.r(20, 24, 416, 130, 14, '#0E5A8A') + D.t(228, 66, 'PLACA', 22, '#fff') + D.t(228, 90, 'manda um sinal de 5 V', 15, '#CBE6FC');
      h += D.r(20, 268, 416, 144, 14, '#17684a') + D.t(200, 366, 'MÓDULO', 22, '#fff') + D.t(200, 390, 'recebe e acende', 15, '#C9F5DC');
      h += (s.gw ? '<circle cx="372" cy="366" r="52" fill="url(#gGlow)"/>' : '') + D.c(372, 366, 24, s.gw ? '#ff6a5c' : '#8c1c28') + '<ellipse cx="363" cy="356" rx="7" ry="4.500" fill="#fff" opacity=".5"/>';
      h += D.fio('M330 130V292', LA, s.gw) + (s.gw ? D.fio('M116 130V292', '#39424C', 1) : D.fio('M116 130V178', '#39424C') + D.fio('M116 292V244', '#39424C') + '<g data-a="gw" role="button" tabindex="0" aria-label="Unir os GND" style="cursor:pointer">' + D.c(116, 178, 9, LA) + D.c(116, 244, 9, LA) + D.r(70, 160, 92, 102, 10, 'transparent', 0) + '</g>' + D.aro(116, 211, 24));
      h += D.b(116, 130, 'GND', 0, -24, '#fff') + D.b(330, 130, '5 V', 0, -24, '#fff') + D.b(116, 292, 'GND', 0, 34, '#fff') + D.b(330, 292, 'sinal', 0, 34, '#fff');
      return h;
    },
    passos: [
      { fala: 'Pilha boa, LED bom, e ele não acende. Falta o fio <b>de volta</b>. Ligue.', dica: 'Toque nas duas pontas soltas, lá em cima.', b: function (s) { return [['Ligar o fio', 'volta', { cl: 'lar' }]]; }, pronto: function (s) { return s.volta; }, ok: '<b>Acendeu.</b> A corrente sai do +, faz o serviço e precisa voltar. Esse caminho é o <b>GND</b>.' },
      { fala: 'GND também é o <b>zero</b> da medida. Toque nos três visores e veja os números mudarem.', dica: 'Toque em cada visor preto. O que virar azul passa a ser o 0 V.', arma: function (s) { s.c = 2; s.volta = true; }, pronto: function (s) { return Object.keys(s.v).length > 2; }, diz: function (s) { var n = Object.keys(s.v).length; return n === 2 ? ['Mudou o número, mas o LED <b>continua igual</b>. Falta um visor.', 'feliz'] : null; }, ok: 'Mudar o zero muda <b>a leitura</b>, não a corrente. Tensão é sempre entre dois pontos.' },
      { fala: 'A placa manda 5 V e o módulo não responde. <b>Una os GND</b> dos dois.', dica: 'As pontas soltas estão do lado esquerdo.', arma: function (s) { s.c = 3; }, b: function () { return [['Unir os GND', 'gw', { cl: 'lar' }]]; }, pronto: function (s) { return s.gw; }, ok: '<b>Agora conversam.</b> Sem GND em comum, o sinal não tem volta. Erro clássico com Arduino.', humor: 'surpreso' }
    ],
    livre: { fala: 'Mexa à vontade: abra a volta, mude o zero e separe os GND.', arma: function (s) { s.volta = true; }, b: function (s) { return [s.c === 1 ? [s.volta ? 'Soltar a volta' : 'Ligar a volta', 'volta', { cl: 'lar', larga: 1 }] : s.c === 3 ? [s.gw ? 'Separar os GND' : 'Unir os GND', 'gw', { cl: 'lar', larga: 1 }] : null, ['Fio de volta', 'c', { p: 1, on: s.c === 1, v: 1 }], ['O zero', 'c', { p: 1, on: s.c === 2, v: 2 }], ['Em comum', 'c', { p: 1, on: s.c === 3, v: 3 }]]; } },
    fim: { fala: 'Isso, {n}! GND é o primeiro fio que eu confiro.', itens: ['<b>GND é a volta:</b> sem ele, a corrente não circula.', '<b>GND é o zero:</b> o ponto de onde a gente mede.', '<b>Dois equipamentos conversando?</b> Una os GND.', '<b>Terra da instalação é outra coisa:</b> é proteção contra choque.'], cert: 'fechou o circuito pelo retorno, mudou o ponto de referência e uniu o GND de dois circuitos no simulador.' }
  });

  /* ================= 2. BOTOEIRA ================= */
  CMD.reg({
    id: 'botoeira', nome: 'Botoeira', ds: 'Contato NA, NF e emergência', ic: '<rect x="12" y="26" width="24" height="14" rx="3"/><rect x="16" y="14" width="16" height="12" rx="6"/><path d="M24 14V8"/>',
    novo: function () { return { tipo: 'mola', p: false, viu: 0, travou: 0, partido: false }; },
    act: { P: function (s, v) { if (s.tipo !== 'mola') return; s.p = v; if (v) s.viu = 1; else if (s.viu) s.viu = 2; }, E: function (s) { if (s.tipo === 'mola') return; s.p = !s.p; if (s.p) s.travou = 1; else if (s.travou) s.travou = 2; }, tipo: function (s) { s.tipo = s.tipo === 'mola' ? 'emerg' : 'mola'; s.p = false; }, corta: function (s) { s.partido = !s.partido; } },
    des: function (s, D) {
      var na = s.p, nf = !s.p, h = '', em = s.tipo === 'emerg', nl = nf && !s.partido;
      h += D.r(108, 10, 240, 138, 14, 'url(#gBl)');
      if (em) h += D.c(228, 80, 62, AM) + '<g data-a="E" role="button" tabindex="0" aria-label="Botão de emergência" style="cursor:pointer">' + D.c(228, s.p ? 84 : 78, 46, VM) + (s.p ? '<path d="M206 72a26 26 0 0 1 42 -2m2 -12l-1 13l-13 -2" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' : D.t(228, 85, 'STOP', 20, '#fff')) + '</g>' + D.aro(228, 79, 54);
      else h += D.tecla(228, 80, 40, VD, s.p, 'P', 'Botão verde') + D.aro(228, 80, 54);
      /* haste */
      h += D.r(220, 148, 16, s.p ? 46 : 32, 3, '#8593A6') + D.r(76, (s.p ? 194 : 180), 304, 12, 4, '#8593A6');
      [[112, 'NA', '13', '14', na, na, VD], [344, 'NF', '21', '22', nf, nl, VM]].forEach(function (q) {
        var x = q[0]; h += D.r(x - 76, 212, 152, 96, 10, '#39424C') + D.t(x, 300, q[1], 20, '#fff');
        h += D.fio('M' + (x - 46) + ' 176V250', LA, q[5]);
        var y = q[4] ? 250 : q[1] === 'NA' ? 232 : 268; h += '<path d="M' + x + ' ' + (s.p ? 206 : 192) + 'V' + y + '" stroke="#8593A6" stroke-width="6"/><path d="M' + (x - 40) + ' ' + y + 'H' + (x + 40) + '" stroke="' + D.INK + '" stroke-width="12" stroke-linecap="round"/><path d="M' + (x - 40) + ' ' + y + 'H' + (x + 40) + '" stroke="' + (q[5] ? LA : '#DCE4EC') + '" stroke-width="7" stroke-linecap="round"/>';
        h += D.fio(q[1] === 'NF' && s.partido ? 'M' + (x + 46) + ' 250V322' : 'M' + (x + 46) + ' 250V340Q' + (x + 46) + ' 368 ' + (x + 20) + ' 368', LA, q[5]);
        if (q[1] === 'NF' && s.partido) h += D.t(x + 24, 342, 'fio partido', 14, VM);
        h += D.b(x - 46, 250, q[2], 0, 32, '#fff') + D.b(x + 46, 250, q[3], -22, 32, '#fff');
        h += D.lamp(x, 372, 30, q[6], q[5], q[1] === 'NA' ? 'Verde' : 'Vermelha', 52);
      });
      return h;
    },
    passos: [
      { fala: 'Dois contatos no mesmo botão. <b>Segure o verde</b> e olhe as lâmpadas.', dica: 'Segure o botão do desenho por um instante e depois solte.', b: function () { return [['Segurar o botão', 'P', { cl: 'lar', seg: 1 }]]; }, pronto: function (s) { return s.viu === 2; }, diz: function (s) { return s.p ? ['O <b>NA fechou</b> e acendeu a verde. O <b>NF abriu</b> e apagou a vermelha.', 'surpreso'] : null; }, ok: '<b>NA</b> em repouso está aberto. <b>NF</b> em repouso está fechado. Soltou, a mola devolve.' },
      { fala: 'Este é o de <b>emergência</b>. Bata nele, e depois destrave.', dica: 'Um toque aperta. Outro toque gira e destrava.', arma: function (s) { s.tipo = 'emerg'; }, b: function (s) { return [[s.p ? 'Girar e destravar' : 'Bater no botão', 'E', { cl: 'lar' }]]; }, pronto: function (s) { return s.travou === 2; }, diz: function (s) { return s.p ? ['Ficou <b>preso lá embaixo</b>. Enquanto estiver assim, ninguém liga a máquina.', 'feliz'] : null; }, ok: 'Emergência <b>trava</b> de propósito. E destravar <b>não religa</b>: a máquina só parte com um novo Liga.' },
      { fala: 'Para <b>parar</b> uma máquina, qual contato você usa?', dica: 'Pense: se o fio do botão partir sozinho, a máquina tem que parar.', perg: [['NA (13-14)', 0], ['NF (21-22)', 1]], err: 'Com NA, se o fio partir você aperta e <b>nada acontece</b>. Tente o outro.', pronto: function () { return false; }, ok: '<b>NF!</b> Apertar corta o circuito. E se o fio partir, corta também: a máquina para. É a falha segura.' }
    ],
    livre: { fala: 'Troque o botão, segure e parta o fio do NF para ver o que acontece.', b: function (s) { return [s.tipo === 'mola' ? ['Segurar o botão', 'P', { cl: 'lar', seg: 1, larga: 1 }] : [s.p ? 'Destravar' : 'Bater no botão', 'E', { cl: 'lar', larga: 1 }], [s.tipo === 'mola' ? 'Usar emergência' : 'Usar botão com mola', 'tipo', { p: 1 }], [s.partido ? 'Emendar o fio' : 'Partir o fio do NF', 'corta', { p: 1 }]]; }, diz: function (s) { return s.partido ? ['Fio do NF partido: é como se alguém tivesse <b>apertado o parar</b>.', 'surpreso'] : null; } },
    fim: { fala: 'Boa, {n}! Agora você lê qualquer botão de painel.', itens: ['<b>NA:</b> fecha quando aperta. É o do ligar.', '<b>NF:</b> abre quando aperta. É o do parar.', '<b>Emergência:</b> usa NF e trava apertado.', '<b>Números:</b> final 3 e 4 é NA. Final 1 e 2 é NF.'], cert: 'testou contatos NA e NF, usou o botão de emergência com trava e escolheu o contato certo para parar a máquina.' }
  });

  /* ================= 3. CONTATORA ================= */
  var FA = [VM, AM, '#3B82F6'];
  CMD.reg({
    id: 'contatora', nome: 'Contatora', ds: 'Botão pequeno liga motor grande', ic: '<rect x="6" y="6" width="36" height="36" rx="4"/><rect x="26" y="14" width="10" height="20" rx="2"/><path d="M13 12v8M13 28v8M13 20l5 8"/>',
    /* w = fios do comando, puxados pela pessoa. Base: +24, S0, S1, A1 e A2 no 0 V. Selo: 13-14 da contatora em paralelo com o S1 */
    novo: function () { return { s1: false, s0: false, w: [], selo: false, K: false, def: '', cola: false, geral: true, med: '', ap: 0, viuS0: 0, viuK: 0, curto: false, preso: false, dentro: false }; },
    act: { S1: function (s, v) { s.s1 = v; if (v) { s.ap++; s.med = ''; } this_(s); }, S0: function (s, v) { s.s0 = v; if (v) s.viuS0 = 1; this_(s); }, w: function (s) { this_(s); }, auto: function (s) { s.w = (BC.passo === 1 ? BASE : BASE.concat(SELO)).slice(); this_(s); }, geral: function (s) { s.geral = !s.geral; if (s.geral) s.med = ''; this_(s); }, mbob: function (s) { s.med = 'bob'; }, mpot: function (s) { s.med = 'pot'; }, dentro: function (s) { s.dentro = !s.dentro; }, def: function (s) { s.def = s.def === '' ? 'bobina' : s.def === 'bobina' ? 'colado' : ''; s.cola = false; s.med = ''; s.K = false; this_(s); } },
    cor: function (s, w) { var f = nos(s, 0, 0, 0), a = f(w[0]); return a === f('V0') ? 0x3E93D8 : a === f('P24') ? 0xC4161C : 0xE8750C; },
    falta: function (s, k) { var f = nos(s, 0, 0, 0), l = k === 1 ? BASE : BASE.concat(SELO), i; for (i = 0; i < l.length; i++) if (f(l[i][0]) !== f(l[i][1])) return l[i]; return null; },
    gira: function (s) { return s.geral && (s.K || s.cola) ? 1 : 0; },
    des: function (s, D) {
      var pot = s.K || s.cola, v = s.geral && pot, h = '', X = [94, 142, 190], cb = s.K;
      X.forEach(function (x, i) { h += D.fio('M' + x + ' -4V66', FA[i], v) + D.fio('M' + x + ' 222V268Q' + x + ' 280 ' + (142 + (x - 142) * .5) + ' 292', FA[i], v); });
      h += D.r(62, 30, 262, 230, 12, '#E9EDF2') + D.r(74, 98, 144, 96, 8, '#13233F') + D.r(226, 98, 88, 96, 8, '#2A3B57');
      X.forEach(function (x, i) { h += D.cont(x, 86, 206, pot, v, s.geral ? FA[i] : '#8593A6') + D.b(x, 70, ['1', '3', '5'][i], -23, 5) + D.b(x, 222, ['2', '4', '6'][i], -23, 5); });
      /* bobina e contato auxiliar */
      h += '<path d="M248 86V112M248 180V206" stroke="' + (cb ? LA : '#8593A6') + '" stroke-width="5"/>' + D.r(234, cb ? 116 : 110, 28, 70, 5, cb ? LA : '#C77B3A') + '<path d="M234 ' + (cb ? 126 : 120) + 'h28m-28 10h28m-28 10h28m-28 10h28m-28 10h28" stroke="' + D.INK + '" stroke-width="2"/>';
      if (s.def === 'bobina' && s.med === 'bob') h += '<path d="M236 134l24 24m0 -24l-24 24" stroke="' + VM + '" stroke-width="6" stroke-linecap="round"/>';
      h += D.cont(294, 86, 206, s.K, s.K && s.selo) + D.b(248, 70, 'A1', 0, -21) + D.b(248, 222, 'A2', 0, 34) + D.b(294, 70, '13', 0, -21) + D.b(294, 222, '14', 0, 34);
      /* comando */
      h += D.r(350, 40, 98, 208, 12, 'url(#gBl)') + D.tecla(399, 90, 23, VD, s.s1, 'S1', 'Botão S1, liga') + D.t(399, 136, 'S1 liga', 14) + D.tecla(399, 184, 23, VM, s.s0, 'S0', 'Botão S0, para') + D.t(399, 230, 'S0 para', 14);
      if (s.selo) h += D.fio('M310 70H334V74H350', LA, s.K) + D.fio('M310 222H334V214H350', LA, s.K);
      else h += '<path d="M310 70H350M310 222H350" stroke="#8593A6" stroke-width="4" stroke-dasharray="5 7" fill="none"/>';
      h += D.motor(142, 350, 58) + D.r(238, 282, 210, 134, 12, '#fff') + D.t(254, 308, 'Bobina', 14, '#465672', 'start') + D.t(434, 308, s.def === 'bobina' && s.s1 ? 'sem força' : cb ? 'puxou' : 'solta', 16, cb ? '#15803D' : D.INK, 'end') + D.t(254, 336, 'Selo 13-14', 14, '#465672', 'start') + D.t(434, 336, !s.selo ? 'sem fio' : s.K ? 'fechado' : 'aberto', 16, D.INK, 'end') + D.t(254, 364, 'Rede', 14, '#465672', 'start') + D.t(434, 364, s.geral ? 'ligada' : 'desligada', 16, s.geral ? D.INK : '#15803D', 'end');
      h += s.med ? D.r(250, 376, 186, 32, 7, '#10231A') + D.t(343, 398, s.med === 'bob' ? 'A1-A2: ' + (s.def === 'bobina' ? 'OL' : '1,3 kΩ') : '1-2: ' + (s.cola ? '0,0 Ω' : 'OL'), 18, '#8CF0B4') : D.t(254, 392, 'Motor', 14, '#465672', 'start') + D.t(434, 392, v ? 'girando' : 'parado', 16, v ? '#15803D' : D.INK, 'end');
      if (BC.passo === 0 && !s.s1) h += D.aro(399, 90, 36); if (BC.passo === 3 && !s.s0) h += D.aro(399, 184, 36);
      return h;
    },
    passos: [
      { fala: 'Motor grande não passa pelo botão. Ele passa por aqui. <b>Segure o S1</b> e veja por dentro.', dica: 'Segure o botão laranja e olhe o desenho da direita: o núcleo desce e fecha o contato.', arma: function (s) { s.w = BASE.slice(); s.preso = true; s.dentro = true; }, b: function () { return [['Segurar o S1', 'S1', { cl: 'lar', seg: 1 }]]; }, pronto: function (s) { return s.ap && !s.s1; }, diz: function (s) { return s.K ? ['<b>Clac!</b> A bobina virou ímã, puxou o núcleo e fechou o contato.', 'surpreso'] : null; }, ok: 'Pouca corrente na <b>bobina</b> comanda muita corrente no <b>motor</b>. Soltou, parou.' },
      { fala: 'Agora é você que liga. O 24 V já chega no S1. Puxe dois fios: <b>14 do S1 no A1</b> e <b>A2 no 0 V</b>.', dica: 'Arraste de um parafuso até o outro. O fio se arruma sozinho. Para tirar, toque nele.', arma: function (s) { s.w = BASE.slice(0, 2); }, b: function (s) { return [CMD.sem3d && falta_(s, 1) ? ['Ligar os fios', 'auto', { cl: 'lar' }] : ['Segurar o S1', 'S1', { cl: 'lar', seg: 1 }]]; }, pronto: function (s) { return s.viuK && !s.s1 && !s.K; }, diz: function (s) { return curto_(s) || (s.K ? ['<b>Puxou!</b> Agora solte.', 'surpreso'] : falta_(s, 1) ? s.ap ? ['A bobina não puxou. Ela precisa dos <b>dois lados</b>: A1 e A2.', 'surpreso'] : null : ['Fios no lugar. <b>Segure o S1</b>.', 'feliz']); }, ok: 'Ligou com o <b>seu fio</b>! O S1 manda 24 V no A1, e o A2 volta no 0 V.' },
      { fala: 'Ninguém fica segurando botão. Faça o <b>selo</b>: 13 da contatora no <b>13 do S1</b>, e 14 no <b>14 do S1</b>. Depois dê um toque no S1.', dica: 'O selo é um contato da própria contatora, ligado em paralelo com o S1.', arma: function (s) { s.w = BASE.slice(); }, b: function (s) { return [CMD.sem3d && falta_(s, 2) ? ['Ligar o selo', 'auto', { cl: 'lar' }] : ['Tocar no S1', 'S1', { cl: 'lar', seg: 1 }]]; }, pronto: function (s) { return s.viuK && s.K && !s.s1 && selo_(s); }, diz: function (s) { return curto_(s) || (s.K && !s.s1 && !selo_(s) ? ['Ficou ligada, mas assim o <b>S0 não para</b> a máquina. O 13 entra depois do S0.', 'alerta', 'ruim'] : !falta_(s, 2) ? s.s1 ? ['Agora solte...', 'feliz'] : ['Selo no lugar. Dê <b>um toque no S1</b>.', 'feliz'] : s.viuK && !s.s1 ? ['Sem o selo completo, soltou, parou.', 'surpreso'] : null); }, ok: '<b>Ficou ligada sozinha!</b> O contato 13-14 fechou e segura a bobina. Isso é o selo.', humor: 'surpreso' },
      { fala: 'Agora <b>pare</b> o motor pelo S0.', dica: 'O S0 é o botão vermelho. Ele é NF: apertar corta a bobina.', arma: function (s) { s.w = BASE.concat(SELO); s.preso = true; s.K = true; this_(s); }, b: function () { return [['Apertar o S0', 'S0', { cl: 'lar', seg: 1 }]]; }, pronto: function (s) { return s.viuS0 && !s.s0 && !s.K; }, ok: 'O S0 abriu, a bobina soltou e o <b>selo caiu</b> junto. Para voltar, só com o S1.' },
      { fala: 'Chamado: aperta o S1 e <b>nada acontece</b>. Teste e meça a bobina.', dica: 'Aperte o S1, desligue a rede e meça. Bobina boa tem resistência. <b>OL</b> é caminho interrompido.', arma: function (s) { s.w = BASE.concat(SELO); s.preso = true; s.def = 'bobina'; this_(s); }, b: function (s) { return [s.geral ? ['Apertar o S1', 'S1', { cl: 'lar', seg: 1 }] : null, s.ap && s.geral ? ['Desligar a rede', 'geral', { cl: 'lar' }] : null, !s.geral ? ['Medir A1-A2', 'mbob', { cl: 'lar' }] : null]; }, perg: [['Contato colado', 0], ['Bobina queimada', 1]], quando: function (s) { return s.med === 'bob'; }, titulo: 'Deu <b>OL</b> entre A1 e A2. Qual é o defeito?', err: 'Contato colado deixa o motor <b>sempre ligado</b>. Aqui ele nem parte.', pronto: function () { return false; }, diz: function (s) { return s.s1 ? ['Chegou tensão e a bobina <b>não puxou</b>.', 'surpreso'] : !s.geral ? ['Rede desligada, agora é seguro. <b>Meça a bobina</b>.', 'feliz'] : s.ap ? ['Resistência só se mede sem energia. <b>Desligue a rede</b>.', 'normal'] : null; }, ok: '<b>Bobina queimada.</b> OL direto em A1 e A2 é fio interno partido: a bobina abriu. Troca a bobina.' },
      { fala: 'Outro chamado, esse é sério: aperta o S0 e o motor <b>não para</b>.', dica: 'Primeiro o S0. Depois corte a rede e meça entre 1 e 2.', arma: function (s) { s.w = BASE.concat(SELO); s.preso = true; s.def = 'colado'; s.K = true; s.cola = true; this_(s); }, b: function (s) { return [s.geral ? ['Apertar o S0', 'S0', { cl: 'lar', seg: 1 }] : null, s.viuS0 && s.geral ? ['Desligar a rede', 'geral', { cl: 'lar' }] : null, !s.geral ? ['Medir 1-2', 'mpot', { cl: 'lar' }] : null]; }, perg: [['Contato colado', 1], ['Bobina queimada', 0]], quando: function (s) { return s.med === 'pot'; }, titulo: 'Bobina solta e <b>0,0 Ω</b> entre 1 e 2. Qual é o defeito?', err: 'Bobina queimada <b>não deixa ligar</b>. Aqui o motor não desliga.', pronto: function () { return false; }, diz: function (s) { return !s.geral ? ['Rede desligada, agora é seguro. <b>Meça entre 1 e 2</b>.', 'feliz'] : s.viuS0 ? ['A bobina soltou e o motor <b>continua</b>! Corte a rede.', 'alerta', 'ruim'] : null; }, ok: '<b>Contato colado:</b> o arco soldou o metal. O botão não resolve, só cortando a rede.', humor: 'alerta' }
    ],
    livre: { fala: 'Bancada livre! <b>Arraste de um parafuso a outro</b> para ligar. Toque no fio para tirar.', b: function (s) { return [['S1 liga', 'S1', { cl: 'lar', seg: 1 }], ['S0 para', 'S0', { cl: 'lar', seg: 1 }], CMD.sem3d ? ['Ligar os fios', 'auto', { p: 1 }] : [s.dentro ? 'Ver os fios' : 'Ver por dentro', 'dentro', { p: 1, on: s.dentro }], [s.geral ? 'Desligar a rede' : 'Ligar a rede', 'geral', { p: 1 }], [s.def === 'bobina' ? 'Defeito: bobina' : s.def ? 'Defeito: contato' : 'Pôr um defeito', 'def', { p: 1, on: !!s.def }], s.def && !s.geral ? ['Medir A1-A2', 'mbob', { p: 1 }] : null, s.def && !s.geral ? ['Medir 1-2', 'mpot', { p: 1 }] : null]; }, diz: function (s) { return curto_(s) || (s.cola && !s.K && s.geral ? ['Bobina solta e motor girando: <b>contato colado</b>.', 'alerta', 'ruim'] : !s.geral ? [s.def ? 'Rede desligada: agora dá para <b>medir com segurança</b>.' : 'Rede desligada.', 'feliz'] : s.K ? ['Contatora puxada, motor girando.', 'feliz', 'bom'] : s.s1 ? ['Apertou e a bobina não puxou. Siga o caminho: <b>+24, S0, S1, A1, A2 e 0 V</b>.', 'surpreso'] : null); } },
    fim: { fala: 'Mandou bem, {n}! Isso é uma partida direta.', itens: ['<b>A1 e A2:</b> bobina. <b>1 a 6:</b> força do motor.', '<b>13-14:</b> o selo, que mantém ligada depois do toque.', '<b>Não liga e deu OL:</b> bobina queimada.', '<b>Não desliga e deu 0 Ω:</b> contato colado. Corte a rede.', '<b>Resistência só se mede</b> com o circuito desligado.'], cert: 'ligou uma contatora com selo, parou pelo botão NF e diagnosticou bobina queimada e contato colado com o multímetro.' }
  });
  /* comando da contatora: quem esta ligado com quem, com os contatos abertos ou fechados */
  var BASE = [['P24', 'S0a'], ['S0b', 'S1a'], ['S1b', 'A1'], ['A2', 'V0']], SELO = [['K13', 'S1a'], ['K14', 'S1b']];
  function nos(s, s0, s1, k) { var p = {}, f = function (x) { while (p[x] !== undefined) x = p[x]; return x; }, u = function (a, b) { a = f(a); b = f(b); if (a !== b) p[a] = b; }; s.w.forEach(function (w) { u(w[0], w[1]); }); if (s0) u('S0a', 'S0b'); if (s1) u('S1a', 'S1b'); if (k) u('K13', 'K14'); return f; }
  function forca(s, s0, s1, k) { var f = nos(s, s0, s1, k), P = f('P24'), V = f('V0'), a = f('A1'), b = f('A2'); return P === V ? -1 : (a === P && b === V) || (a === V && b === P) ? 1 : 0; }
  function falta_(s, k) { var f = nos(s, 0, 0, 0), l = k === 1 ? BASE : BASE.concat(SELO); return l.some(function (w) { return f(w[0]) !== f(w[1]); }); }
  /* selo de verdade: segura pelo 13-14, nao parte sozinho e o S0 derruba */
  function selo_(s) { return forca(s, 1, 0, 1) === 1 && forca(s, 1, 0, 0) !== 1 && forca(s, 0, 0, 1) !== 1; }
  function curto_(s) { return s.curto ? ['<b>Curto!</b> O +24 foi direto no 0 V. Toque no fio para tirar.', 'alerta', 'ruim'] : null; }
  function this_(s) {
    var r = s.geral ? forca(s, !s.s0, s.s1, s.K) : 0; if (r === 1 && s.def !== 'bobina' && !s.K) { s.K = true; r = forca(s, !s.s0, s.s1, true); }
    s.curto = s.geral && r === -1; s.K = r === 1 && s.def !== 'bobina'; if (s.K && s.s1) s.viuK = 1; if (s.K && s.def === 'colado') s.cola = true; s.selo = !falta_(s, 2);
  }

  /* ================= 4. RELE TERMICO ================= */
  var TC = { livre: 4, forcado: 9, travado: 32 };
  CMD.reg({
    id: 'termico', nome: 'Relé térmico', ds: 'Protege o motor de queimar', ic: '<rect x="8" y="8" width="32" height="32" rx="4"/><path d="M14 30q5-14 10 0t10 0"/><path d="M16 8V3M32 8V3"/>',
    novo: function () { return { aj: 5, on: false, eixo: 'livre', q: 0, trip: false, dis: 0, rearm: 0, tOn: 0 }; },
    I: function (s) { return s.on ? TC[s.eixo] : 0; },
    act: { liga: function (s) { if (!s.trip) { s.on = !s.on; s.tOn = 0; } }, mais: function (s) { s.aj = Math.min(9, s.aj + 1); }, menos: function (s) { s.aj = Math.max(3, s.aj - 1); }, eixo: function (s, v) { s.eixo = v; }, rearma: function (s) { if (s.trip && s.q < .25) { s.trip = false; s.rearm = 1; } } },
    tick: function (s, dt) { var I = s.on ? TC[s.eixo] : 0, k = I / s.aj, a = s.trip + '|' + (s.q < .25); if (s.on) s.tOn += dt; s.q = k > 1.05 ? Math.min(1, s.q + Math.min(4, k * k - 1) * .11 * dt) : Math.max(0, s.q - (s.on ? .1 : .22) * dt); if (s.q >= 1 && !s.trip) { s.trip = true; s.on = false; s.dis = 1; } return a !== s.trip + '|' + (s.q < .25) || (s.on && s.tOn < 2.2 && s.tOn > 1.9); },
    gira: function (s) { return s.on ? s.eixo === 'travado' ? 0 : s.eixo === 'forcado' ? .55 : 1 : 0; },
    vivo: function (s) { txt('vI', N1(s.on ? TC[s.eixo] : 0) + ' A'); barra('bq', s.q, 136); },
    des: function (s, D) {
      var h = '', X = [96, 144, 192], v = s.on, a = (s.aj - 6) * 32;
      X.forEach(function (x, i) { h += D.fio('M' + x + ' -4V30', FA[i], v) + D.fio('M' + x + ' 96V134', FA[i], v) + D.fio('M' + x + ' 236V262Q' + x + ' 274 ' + (144 + (x - 144) * .5) + ' 286', FA[i], v); });
      h += D.r(60, 14, 170, 94, 10, '#E9EDF2') + D.r(72, 36, 146, 50, 6, '#13233F'); X.forEach(function (x, i) { h += D.cont(x, 32, 92, v, v, FA[i]); }); h += D.r(104, 91, 82, 18, 4, '#E9EDF2', 1.5) + D.t(145, 105, 'Contatora', 13);
      h += D.r(60, 122, 170, 126, 10, '#3A4657') + D.t(145, 142, 'Térmico', 14, '#fff');
      h += D.c(106, 192, 32, '#E9EDF2') + '<g transform="rotate(' + a + ' 106 192)">' + D.c(106, 192, 21, AM) + '<path d="M106 192V175" stroke="' + D.INK + '" stroke-width="5" stroke-linecap="round"/></g>' + D.t(106, 240, s.aj + ' A', 16, '#fff');
      h += '<g data-a="rearma" role="button" tabindex="0" aria-label="Rearmar" style="cursor:pointer">' + D.c(186, 176, 17, '#3B82F6') + D.t(186, 182, 'R', 16, '#fff') + '</g>' + D.r(164, 206, 46, 24, 5, s.trip ? VM : VD) + D.t(187, 224, s.trip ? 'OFF' : 'OK', 14, '#fff');
      h += D.motor(144, 346, 58, s.eixo === 'travado' && s.on ? '#B0483F' : '');
      h += D.r(256, 14, 188, 234, 12, 'url(#gBl)') + D.vis(268, 26, 164, 64, 'CORRENTE', 'vI', '0,0 A') + D.t(268, 116, 'Placa do motor', 14, '#465672', 'start') + D.t(432, 116, '5 A', 18, D.INK, 'end') + D.t(268, 144, 'Ajuste', 14, '#465672', 'start') + D.t(432, 144, s.aj + ' A', 18, s.aj === 5 ? '#15803D' : '#C2410C', 'end') + D.t(268, 176, 'Bimetal', 14, '#465672', 'start') + D.t(432, 176, s.trip ? s.q < .25 ? 'esfriou' : 'quente' : '', 15, D.INK, 'end') + D.r(268, 186, 164, 22, 8, '#E3EBF4', 2) + '<rect id="bq" x="282" y="191" width="0" height="12" rx="5"/>' + D.t(350, 236, 'Contato 95-96: ' + (s.trip ? 'aberto' : 'fechado'), 13, s.trip ? '#C2410C' : '#465672');
      h += D.r(256, 290, 188, 104, 12, '#fff') + D.t(350, 318, 'Eixo do motor', 14, '#465672') + D.t(350, 346, { livre: 'livre', forcado: 'forçado', travado: 'TRAVADO' }[s.eixo], 21, s.eixo === 'livre' ? '#15803D' : '#C2410C') + D.t(350, 376, v ? 'motor ligado' : s.trip ? 'desarmou' : 'motor parado', 15);
      if (BC.passo === 3 && s.trip && s.q < .25) h += D.aro(186, 176, 27);
      return h;
    },
    passos: [
      { fala: 'A placa do motor diz <b>5 A</b> e o térmico está em 8. <b>Ajuste para 5 A</b>.', dica: 'Toque no − até o ajuste marcar 5 A.', arma: function (s) { s.aj = 8; }, b: function () { return [['−', 'menos', { cl: 'lar', nome: 'Diminuir o ajuste' }], ['+', 'mais', { cl: 'lar', nome: 'Aumentar o ajuste' }]]; }, pronto: function (s) { return s.aj === 5; }, ok: 'Certo: ajuste igual à <b>corrente da placa</b>. Maior que isso, o motor fica sem proteção.' },
      { fala: 'Agora <b>ligue o motor</b> e confira a corrente.', dica: 'Toque em Ligar o motor e olhe o visor verde.', b: function (s) { return s.on ? [] : [['Ligar o motor', 'liga', { cl: 'lar' }]]; }, pronto: function (s) { return s.on && s.tOn > 2; }, diz: function (s) { return s.on ? ['Partiu. Deixe estabilizar...', 'feliz'] : null; }, ok: '<b>4 A</b>, abaixo do ajuste. O bimetal fica frio e o motor segue tranquilo.' },
      { fala: 'Rolamento travou! <b>Trave o eixo</b> e olhe a corrente e o bimetal.', dica: 'Toque em Travar o eixo e espere uns segundos.', arma: function (s) { s.on = true; s.tOn = 9; }, b: function (s) { return s.eixo === 'livre' ? [['Travar o eixo', 'eixo', { cl: 'lar', v: 'travado' }]] : []; }, pronto: function (s) { return s.trip; }, diz: function (s) { return s.eixo !== 'livre' ? ['<b>32 A!</b> A corrente disparou e o bimetal está esquentando.', 'alerta', 'ruim'] : null; }, ok: '<b>Desarmou.</b> O bimetal entortou, abriu o 95-96 e derrubou a contatora. Motor salvo.' },
      { fala: 'Já troquei o rolamento. Espere <b>esfriar</b> e aperte o botão azul <b>RESET</b>.', dica: 'O RESET só funciona com o bimetal frio. Espere a barra baixar.', arma: function (s) { s.trip = true; s.q = 1; s.dis = 1; }, b: function (s) { return [['Rearmar', 'rearma', { cl: 'lar', off: s.q >= .25 }]]; }, pronto: function (s) { return s.rearm; }, diz: function (s) { return s.q < .25 ? ['Esfriou. Agora <b>rearme</b>.', 'feliz'] : null; }, ok: 'Rearmado. Primeiro <b>acha a causa</b>, depois rearma. Nunca aumente o ajuste para ele parar de cair.' }
    ],
    livre: { fala: 'Mude o ajuste, force o eixo e veja em quanto tempo ele desarma.', b: function (s) { return [s.trip ? ['Rearmar', 'rearma', { cl: 'lar', larga: 1, off: s.q >= .25 }] : [s.on ? 'Desligar' : 'Ligar o motor', 'liga', { cl: 'lar', larga: 1 }], ['Ajuste −', 'menos', { p: 1 }], ['Ajuste +', 'mais', { p: 1 }], ['Eixo livre', 'eixo', { p: 1, on: s.eixo === 'livre', v: 'livre' }], ['Forçado', 'eixo', { p: 1, on: s.eixo === 'forcado', v: 'forcado' }], ['Travado', 'eixo', { p: 1, on: s.eixo === 'travado', v: 'travado' }]]; }, diz: function (s) { var I = TC[s.eixo]; return s.trip ? ['Desarmou por <b>sobrecarga</b>. Espere esfriar para rearmar.', 'surpreso'] : s.on && I > s.aj * 1.05 ? [I + ' A com ajuste em ' + s.aj + ' A: <b>vai desarmar</b>.', 'alerta', 'ruim'] : s.on && I > 5 ? ['Passou da placa e o térmico <b>não vê</b>: ajuste alto demais.', 'alerta', 'ruim'] : null; } },
    fim: { fala: 'Perfeito, {n}! Esse motor vai durar.', itens: ['<b>Ajuste</b> igual à corrente da placa do motor.', '<b>95-96</b> abre e derruba a contatora.', '<b>Desarmou?</b> Procure carga pesada, eixo travado ou falta de fase.', '<b>Curto não é com ele:</b> para isso existe disjuntor ou fusível.'], cert: 'ajustou um relé térmico pela placa do motor, provocou o desarme por rotor travado e rearmou depois de esfriar.' }
  });

  /* ================= 5. DISJUNTOR ================= */
  var CG = { lamp: ['Lâmpada', 1], chuv: ['Chuveiro', 18], curto: ['Curto', 400] };
  CMD.reg({
    id: 'disjuntor', nome: 'Disjuntor', ds: 'Protege o fio de pegar fogo', ic: '<rect x="12" y="6" width="24" height="36" rx="4"/><rect x="19" y="22" width="10" height="12" rx="2"/><path d="M24 6V2M24 42v4"/>',
    novo: function () { return { al: 0, c: 'lamp', q: 0, trip: '', ligou: 0, rearm: 0, pico: 0, certo: 0 }; },
    act: { al: function (s) { if (s.al === 1) { s.al = 0; return; } s.al = s.al ? 0 : 1; if (s.al === 1) { if (s.c === 'curto') { s.al = 2; s.trip = 'curto'; s.pico = 1; } else { if (s.trip) s.rearm = 1; s.trip = ''; s.ligou = 1; s.certo = s.c === 'lamp' ? 1 : 0; } } }, c: function (s, v) { s.c = v; if (v === 'curto' && s.al === 1) { s.al = 2; s.trip = 'curto'; s.pico = 1; } } },
    tick: function (s, dt) { var I = s.al === 1 ? CG[s.c][1] : 0; s.q = I > 10 ? s.q + .24 * dt : Math.max(0, s.q - .25 * dt); s.pico = Math.max(0, s.pico - dt * .7); if (s.q >= 1) { s.al = 2; s.trip = 'sobre'; s.q = 1; return true; } return false; },
    vivo: function (s) { txt('vI', s.pico > 0 ? '400 A!' : N1(s.al === 1 ? CG[s.c][1] : 0) + ' A'); barra('bq', s.q, 136); },
    des: function (s, D) {
      var on = s.al === 1, h = '', ly = [160, 120, 140][s.al];
      h += D.fio('M126 -4V44', VM, on) + D.fio('M126 262V318', VM, on);
      h += D.r(70, 30, 112, 246, 12, '#F2F5F8') + D.r(70, 92, 112, 122, 4, '#DCE4EC') + D.b(126, 58) + D.b(126, 248) + D.t(126, 108, 'C10', 19) + '<g data-a="al" role="button" tabindex="0" aria-label="Alavanca do disjuntor" style="cursor:pointer">' + D.r(98, 116, 56, 90, 8, '#13233F') + D.r(102, ly, 48, 42, 7, on ? VD : s.al ? AM : '#5B6878') + D.t(126, ly + 29, on ? 'I' : s.al ? '' : 'O', 21, '#fff') + '</g>';
      h += D.r(214, 30, 230, 184, 12, 'url(#gBl)') + D.vis(228, 44, 202, 66, 'CORRENTE', 'vI', '0,0 A') + D.t(228, 138, 'Limite', 14, '#465672', 'start') + D.t(430, 138, '10 A', 18, D.INK, 'end') + D.t(228, 168, 'Aquecimento', 14, '#465672', 'start') + D.r(228, 178, 202, 22, 8, '#E3EBF4', 2) + '<rect id="bq" x="234" y="183" width="0" height="12" rx="5" transform="translate(234 0) scale(1.4 1) translate(-234 0)"/>';
      if (s.c === 'lamp') h += D.r(108, 312, 36, 26, 5, '#8593A6') + (on ? '<circle cx="126" cy="374" r="66" fill="#FFD23F" opacity=".35"/>' : '') + D.c(126, 374, 38, on ? '#FFE27A' : '#E9EFF5') + '<path d="M112 372l7 12 7 -12 7 12 7 -12" stroke="' + D.INK + '" stroke-width="3" fill="none" stroke-linejoin="round"/>';
      else if (s.c === 'chuv') h += D.r(104, 312, 44, 30, 6, '#8593A6') + '<path d="M76 380Q76 338 126 338Q176 338 176 380Z" fill="#fff" stroke="' + D.INK + '" stroke-width="3"/>' + (on ? '<g stroke="' + AZ + '" stroke-width="5" stroke-linecap="round"><path d="M90 392v24M108 392v32M126 392v24M144 392v32M162 392v24"/></g>' : '');
      else h += D.fio('M126 318V344L100 372', VM) + D.fio('M160 420V396L112 370', '#39424C') + '<path d="M106 330l-12 30 16 -4 -10 32 34 -42 -17 3 10 -19z" fill="' + AM + '" stroke="' + D.INK + '" stroke-width="3" stroke-linejoin="round"' + (s.pico > 0 || s.al === 2 ? '' : ' opacity=".4"') + '/>';
      h += D.r(214, 312, 230, 96, 12, '#fff') + D.t(329, 344, CG[s.c][0] === 'Curto' ? 'Fios encostados' : CG[s.c][0], 20) + D.t(329, 376, on ? 'ligado: ' + CG[s.c][1] + ' A' : s.trip === 'sobre' ? 'desarmou por sobrecarga' : s.trip === 'curto' ? 'desarmou por curto' : 'desligado', 16, s.trip ? '#C2410C' : '#465672');
      if (BC.passo === 0 && !on) h += D.aro(126, 161, 56);
      return h;
    },
    passos: [
      { fala: 'Disjuntor de <b>10 A</b> com uma lâmpada. <b>Suba a alavanca</b>.', dica: 'Toque na alavanca do disjuntor.', b: function (s) { return [['Ligar o disjuntor', 'al', { cl: 'lar' }]]; }, pronto: function (s) { return s.al === 1; }, ok: 'Lâmpada puxa <b>1 A</b>. Folga grande até os 10 A.' },
      { fala: 'Alguém ligou um <b>chuveiro</b> no mesmo circuito. Ligue e espere.', dica: 'Olhe o visor passar de 10 A e a barra de aquecimento subir.', arma: function (s) { s.al = 1; }, b: function (s) { return s.c === 'lamp' ? [['Ligar o chuveiro', 'c', { cl: 'lar', v: 'chuv' }]] : []; }, pronto: function (s) { return s.trip === 'sobre'; }, diz: function (s) { return s.c === 'chuv' ? ['<b>18 A</b> num fio para 10. Ele está esquentando...', 'alerta', 'ruim'] : null; }, ok: '<b>Caiu por sobrecarga.</b> Demora uns segundos: quem dispara é o calor.' },
      { fala: 'Religue do jeito certo: <b>tire o chuveiro</b>, desça a alavanca e suba.', dica: 'No meio a alavanca não arma. Tem que descer até o fim e depois subir.', arma: function (s) { s.c = 'chuv'; s.al = 2; s.trip = 'sobre'; s.q = .6; }, b: function (s) { return [s.c === 'chuv' ? ['Tirar o chuveiro', 'c', { cl: 'lar', v: 'lamp' }] : null, [s.al ? 'Descer a alavanca' : 'Subir a alavanca', 'al', { cl: 'lar' }]]; }, pronto: function (s) { return s.al === 1 && s.c === 'lamp' && s.certo; }, diz: function (s) { return s.al === 1 && s.c === 'chuv' ? ['Religou com o chuveiro junto: <b>vai cair de novo</b>.', 'surpreso', 'ruim'] : s.al === 1 ? ['Agora a causa saiu, mas você religou <b>antes</b> de tirar. Desça e suba de novo.', 'surpreso'] : s.al === 0 ? s.c === 'chuv' ? ['Armado. Mas a causa ainda está lá: <b>tire o chuveiro</b>.', 'surpreso'] : ['Armado. Agora <b>suba</b>.', 'feliz'] : null; }, ok: '<b>Tirou a causa, desceu, subiu.</b> Nessa ordem, sempre.' },
      { fala: 'Agora o pior: fase encostando no neutro. <b>Provoque o curto</b>.', dica: 'Só aqui no simulador. Olhe o visor e a velocidade.', arma: function (s) { s.al = 1; }, b: function (s) { return s.c === 'curto' ? [] : [['Provocar o curto', 'c', { cl: 'lar', v: 'curto' }]]; }, pronto: function (s) { return s.trip === 'curto'; }, ok: '<b>400 A e caiu na hora.</b> No curto quem dispara é um ímã, em milésimos de segundo.', humor: 'surpreso' }
    ],
    livre: { fala: 'Troque a carga, religue e provoque um curto.', b: function (s) { return [[s.al === 1 ? 'Desligar' : s.al === 2 ? 'Descer a alavanca' : 'Ligar', 'al', { cl: 'lar', larga: 1 }], ['Lâmpada', 'c', { p: 1, on: s.c === 'lamp', v: 'lamp' }], ['Chuveiro', 'c', { p: 1, on: s.c === 'chuv', v: 'chuv' }], ['Curto', 'c', { p: 1, on: s.c === 'curto', v: 'curto' }]]; }, diz: function (s) { return s.al === 2 ? [s.trip === 'curto' ? '<b>Curto:</b> disparou na hora. Tire o defeito antes de religar.' : '<b>Sobrecarga:</b> o fio esquentou e ele desarmou.', 'surpreso'] : s.al === 1 && s.c === 'chuv' ? ['18 A em 10: <b>vai desarmar</b>.', 'alerta', 'ruim'] : null; } },
    fim: { fala: 'É isso, {n}! Disjuntor caindo é aviso, não defeito.', itens: ['<b>Sobrecarga:</b> demora um pouco, dispara pelo calor.', '<b>Curto:</b> na hora, dispara pelo ímã.', '<b>Religar:</b> tire a causa, desça até o fim e suba.', '<b>Nunca troque por um maior</b> só para ele parar de cair: o fio é que esquenta.', '<b>Contra choque é o DR.</b> O disjuntor protege o fio.'], cert: 'ligou um disjuntor, provocou sobrecarga e curto-circuito e religou do jeito certo no simulador.' }
  });

  /* ================= 6. RELE DE INTERFACE ================= */
  CMD.reg({
    id: 'rele', nome: 'Relé', ds: 'O CLP fala, o relé obedece', ic: '<rect x="8" y="12" width="32" height="24" rx="4"/><rect x="13" y="18" width="9" height="12" rx="1"/><path d="M28 18v12M28 24l6-5"/>',
    novo: function () { return { sw: false, def: '', cola: false, liga: 0, solta: 0 }; },
    act: { sw: function (s) { s.sw = !s.sw; if (s.sw) { s.liga = 1; if (s.def === 'colado') s.cola = true; } else if (s.liga) s.solta = 1; }, def: function (s, v) { s.def = v; s.cola = false; s.sw = false; } },
    des: function (s, D) {
      var b = s.sw && s.def !== 'bobina', a = b || s.cola, h = '';
      h += D.r(8, 296, 176, 122, 12, 'url(#gClp)') + D.t(96, 322, 'SAÍDA DO CLP', 15, '#fff') + '<g data-a="sw" role="button" tabindex="0" aria-label="Ligar a saída" style="cursor:pointer">' + D.r(56, 336, 80, 38, 19, s.sw ? VD : '#5B6878') + D.c(s.sw ? 117 : 75, 355, 15, '#fff') + '</g>' + D.t(96, 402, s.sw ? '24 V ligado' : '0 V', 15, s.sw ? '#8CF0B4' : '#C9D6E8');
      h += D.fio('M52 296V262', LA, b) + D.fio('M140 296V262', BR, b);
      h += D.fio('M218 -4V24Q218 40 218 56', VM, 1) + D.fio('M330 246V270Q330 284 304 284V306', a ? '#8593A6' : VM, !a) + D.fio('M404 246V306', a ? VM : '#8593A6', a);
      h += D.r(16, 40, 432, 212, 14, 'rgba(214,232,248,.92)') + '<path d="M190 48V244" stroke="' + D.INK + '" stroke-width="3" stroke-dasharray="7 7" opacity=".5"/>' + D.t(100, 66, 'lado 24 V', 15, '#465672') + D.t(350, 66, 'lado 127 V', 15, '#465672');
      h += '<path d="M52 246V200H66M140 246V200H126" stroke="' + (b ? LA : '#8593A6') + '" stroke-width="5" fill="none"/>' + D.r(66, 104, 60, 118, 6, b ? LA : '#C77B3A') + '<path d="M66 122h60m-60 16h60m-60 16h60m-60 16h60m-60 16h60m-60 16h60" stroke="' + D.INK + '" stroke-width="2.500"/>' + D.r(84, 90, 24, 18, 3, '#8593A6');
      if (s.def === 'bobina') h += '<path d="M78 146l36 36m0 -36l-36 36" stroke="' + VM + '" stroke-width="7" stroke-linecap="round"/>';
      /* contato reversivel */
      var tx = a ? 392 : 342; h += '<path d="M218 56V120" stroke="' + D.INK + '" stroke-width="10"/><path d="M218 56V120" stroke="' + VM + '" stroke-width="6"/><path d="M330 246V' + 176 + 'M404 246V176" stroke="' + D.INK + '" stroke-width="10"/><path d="M330 246V176" stroke="' + (a ? '#8593A6' : VM) + '" stroke-width="6"/><path d="M404 246V176" stroke="' + (a ? VM : '#8593A6') + '" stroke-width="6"/>';
      h += '<path d="M218 120L' + tx + ' 164" stroke="' + D.INK + '" stroke-width="13" stroke-linecap="round"/><path d="M218 120L' + tx + ' 164" stroke="' + VM + '" stroke-width="8" stroke-linecap="round"/>' + D.c(218, 120, 9, '#E9EDF2') + D.c(330, 172, 9, a ? '#E9EDF2' : LA) + D.c(404, 172, 9, a ? LA : '#E9EDF2');
      h += D.t(248, 100, 'COM', 15) + D.t(300, 222, 'NF', 16) + D.t(430, 222, 'NA', 16) + D.b(52, 246) + D.b(140, 246) + D.t(30, 226, 'A1', 14) + D.t(164, 226, 'A2', 14) + D.b(330, 246) + D.b(404, 246);
      h += D.lamp(304, 346, 32, VM, !a, 'B', 54) + D.lamp(404, 346, 32, VD, a, 'A', 54);
      if (BC.passo === 0 && !s.sw) h += D.aro(96, 355, 50);
      return h;
    },
    passos: [
      { fala: 'O CLP só manda <b>24 V fraquinho</b>. Ligue a saída e veja quem faz a força.', dica: 'Toque na chave da saída do CLP.', b: function () { return [['Ligar a saída', 'sw', { cl: 'lar' }]]; }, pronto: function (s) { return s.sw; }, ok: 'A bobina puxou e o contato <b>trocou de lado</b>: saiu do NF e foi para o NA. Lâmpada A acesa.' },
      { fala: 'Agora <b>desligue a saída</b>. O que a mola faz?', dica: 'Toque de novo na chave.', arma: function (s) { s.sw = true; s.liga = 1; }, b: function () { return [['Desligar a saída', 'sw', { cl: 'lar' }]]; }, pronto: function (s) { return !s.sw; }, ok: 'A mola devolve para o <b>NF</b>. E repare: os 24 V e os 127 V <b>nunca se tocam</b>.' },
      { fala: 'Chamado: a lâmpada A <b>não apaga</b>. Desligue a saída e descubra.', dica: 'Sem bobina, o contato deveria voltar para o NF. Voltou?', arma: function (s) { s.def = 'colado'; s.cola = true; s.sw = true; s.liga = 1; }, b: function (s) { return s.sw ? [['Desligar a saída', 'sw', { cl: 'lar' }]] : []; }, perg: [['Bobina queimada', 0], ['Contato colado', 1]], quando: function (s) { return !s.sw; }, titulo: 'Saída desligada e a lâmpada A <b>continua acesa</b>. O que é?', err: 'Com a bobina queimada, a A <b>nem acenderia</b>.', pronto: function () { return false; }, ok: '<b>Contato colado.</b> O CLP fez a parte dele, o relé é que não soltou. Troca o relé.' }
    ],
    livre: { fala: 'Ligue, desligue e provoque os dois defeitos.', b: function (s) { return [[s.sw ? 'Desligar a saída' : 'Ligar a saída', 'sw', { cl: 'lar', larga: 1 }], ['Sem defeito', 'def', { p: 1, on: !s.def, v: '' }], ['Bobina queimada', 'def', { p: 1, on: s.def === 'bobina', v: 'bobina' }], ['Contato colado', 'def', { p: 1, on: s.def === 'colado', v: 'colado' }]]; }, diz: function (s) { return s.def === 'bobina' && s.sw ? ['Tem 24 V, mas a <b>bobina está aberta</b>: não puxa.', 'surpreso', 'ruim'] : s.cola && !s.sw ? ['Sem sinal e a A acesa: <b>contato colado</b>.', 'alerta', 'ruim'] : null; } },
    fim: { fala: 'Muito bom, {n}! Relé é a ponte entre o CLP e a máquina.', itens: ['<b>Separa:</b> 24 V do comando de um lado, 127 V da carga do outro.', '<b>COM</b> é o comum. Vai do <b>NF</b> para o <b>NA</b> quando a bobina puxa.', '<b>Luz do CLP acesa e carga parada?</b> Suspeite do relé.', '<b>Motor grande</b> não vai no relé: vai na contatora.'], cert: 'acionou um relé de interface por uma saída de 24 V e identificou um contato colado no simulador.' }
  });

  /* ================= 7. SELETORA ================= */
  CMD.reg({
    id: 'seletora', nome: 'Seletora', ds: 'Manual, desligado ou automático', ic: '<circle cx="24" cy="26" r="14"/><path d="M24 26l7-9"/><path d="M8 8l4 4M40 8l-4 4M24 4v5"/>',
    novo: function () { return { c: 1, pos: 0, vM: 0, vA: 0 }; },
    act: { pos: function (s, v) { s.pos = +v; if (s.pos < 0) s.vM = 1; if (s.pos > 0) s.vA = 1; } },
    des: function (s, D) {
      var h = '';
        var M = s.pos < 0, A = s.pos > 0;
        h += D.r(88, 10, 280, 190, 14, 'url(#gBl)') + D.t(134, 66, 'M', 24, M ? '#0068C9' : D.INK) + D.t(228, 38, '0', 24, s.pos ? D.INK : '#0068C9') + D.t(322, 66, 'A', 24, A ? '#0068C9' : D.INK);
        [[-1, 90, 'Manual'], [0, 190, 'Desligado'], [1, 290, 'Automático']].forEach(function (q) { h += '<g data-a="pos" data-v="' + q[0] + '" role="button" tabindex="0" aria-label="' + q[2] + '" style="cursor:pointer">' + D.r(q[1], 14, 76, 62, 8, 'transparent', 0) + '</g>'; });
        h += D.c(228, 122, 60, '#C9D3DF') + '<g transform="rotate(' + s.pos * 45 + ' 228 122)">' + D.c(228, 122, 46, '#1B222B') + D.r(215, 72, 26, 100, 10, '#3A4657') + '<path d="M228 80V104" stroke="#fff" stroke-width="7" stroke-linecap="round"/></g>';
        [[112, M, '13', '14', 'Manual'], [344, A, '23', '24', 'Automático']].forEach(function (q) { var x = q[0]; h += D.fio('M' + (x - 46) + ' 204V262', LA, q[1]) + D.r(x - 74, 220, 148, 84, 10, '#39424C'); var y = q[1] ? 262 : 244; h += '<path d="M' + (x - 38) + ' ' + y + 'H' + (x + 38) + '" stroke="' + D.INK + '" stroke-width="12" stroke-linecap="round"/><path d="M' + (x - 38) + ' ' + y + 'H' + (x + 38) + '" stroke="' + (q[1] ? LA : '#DCE4EC') + '" stroke-width="7" stroke-linecap="round"/>' + D.fio('M' + (x + 46) + ' 262V338Q' + (x + 46) + ' 362 ' + (x + 24) + ' 362', LA, q[1]) + D.b(x - 46, 262, q[2], 0, 33, '#fff') + D.b(x + 46, 262, q[3], -22, 33, '#fff') + D.lamp(x, 364, 30, q[0] < 200 ? AZ : VD, q[1], q[4], 54); });
      return h;
    },
    passos: [
      { fala: 'A seletora fica <b>onde você deixa</b>. Passe por <b>manual</b> e <b>automático</b>.', dica: 'Toque no M e depois no A, no desenho.', b: function (s) { return [['Manual', 'pos', { on: s.pos < 0, v: -1 }], ['0', 'pos', { on: !s.pos, v: 0 }], ['Automático', 'pos', { on: s.pos > 0, v: 1 }]]; }, pronto: function (s) { return s.vM && s.vA; }, diz: function (s) { return s.vM || s.vA ? ['Um contato fechou e o outro abriu. <b>Falta o outro lado</b>.', 'feliz'] : null; }, ok: 'Ou <b>manual</b>, ou <b>automático</b>. Nunca os dois juntos: por isso uma chave só.' }
    ],
    livre: { fala: 'Gire a seletora e veja qual contato fecha em cada posição.', b: function (s) { return [['Manual', 'pos', { p: 1, on: s.pos < 0, v: -1 }], ['0', 'pos', { p: 1, on: !s.pos, v: 0 }], ['Automático', 'pos', { p: 1, on: s.pos > 0, v: 1 }]]; } },
    fim: { fala: 'Isso aí, {n}! Seletora não tem segredo.', itens: ['<b>Seletora</b> mantém a posição. Botão com mola não.', '<b>Cada lado fecha um contato:</b> 13-14 no manual, 23-24 no automático.', '<b>No 0</b> nenhum contato fecha.'], cert: 'usou uma chave seletora e viu qual contato fecha no manual e no automático.' }
  });

  /* ================= 8. MICRO FIM DE CURSO ================= */
  CMD.reg({
    id: 'fimdecurso', nome: 'Micro fim de curso', ds: 'Para a máquina antes de bater', ic: '<rect x="8" y="6" width="22" height="26" rx="3"/><path d="M19 32l11 7"/><circle cx="33" cy="40" r="4"/><path d="M15 14h8M15 21h8"/>',
    novo: function () { return { c: 2, x: 40, dir: 0, fc: true, bateu: false, parou: 0, dentro: false }; },
    act: { vai: function (s) { if (!(s.fc && s.x >= 286)) { s.dir = 1; s.bateu = false; } }, volta: function (s) { s.dir = -1; s.bateu = false; }, fc: function (s) { s.fc = !s.fc; }, dentro: function (s) { s.dentro = !s.dentro; } },
    tick: function (s, dt) { if (s.c !== 2 || !s.dir) return false; s.x += s.dir * 85 * dt; if (s.dir < 0 && s.x <= 40) { s.x = 40; s.dir = 0; return true; } if (s.dir > 0) { if (s.fc && s.x >= 288) { s.x = 288; s.dir = 0; s.parou = 1; return true; } if (s.x >= 336) { s.x = 336; s.dir = 0; s.bateu = true; return true; } } return false; },
    vivo: function (s) { var e = $('carro'); if (e) e.setAttribute('transform', 'translate(' + s.x.toFixed(1) + ' 0)'); }, gira: function (s) { return s.dir; },
    des: function (s, D) {
      var h = '';
      var ab = s.fc && s.x >= 286;
      h += D.motor(62, 78, 44) + D.t(62, 158, s.dir ? 'motor ligado' : 'motor parado', 14, s.dir ? '#15803D' : D.INK);
      h += D.r(136, 20, 308, 126, 12, 'url(#gBl)') + D.t(290, 44, 'Contato do fim de curso (NF)', 14, '#465672') + D.fio('M152 96H206', LA, !!s.dir) + D.fio('M374 96H430', LA, !!s.dir) + D.b(214, 96, '11', 0, 36) + D.b(366, 96, '12', 0, 36);
      h += s.fc ? '<path d="M230 96L' + (ab ? '344 66' : '350 96') + '" stroke="' + D.INK + '" stroke-width="12" stroke-linecap="round"/><path d="M230 96L' + (ab ? '344 66' : '350 96') + '" stroke="' + (s.dir ? LA : '#DCE4EC') + '" stroke-width="7" stroke-linecap="round"/>' : D.fio('M230 96H350', VM, !!s.dir) + D.t(290, 82, 'sem proteção', 14, '#C2410C');
      /* trilho e carro */
      h += D.r(18, 312, 420, 18, 5, '#8593A6') + D.r(26, 330, 24, 62, 3, '#5B6878') + D.r(396, 330, 24, 62, 3, '#5B6878') + D.r(418, 232, 24, 84, 4, s.bateu ? VM : '#5B6878') + '<path d="M18 288H418" stroke="' + D.INK + '" stroke-width="9"/><path d="M18 288H418" stroke="#DCE4EC" stroke-width="5" stroke-dasharray="7 5"/>';
      h += '<g id="carro" transform="translate(' + s.x.toFixed(1) + ' 0)">' + D.r(0, 246, 80, 54, 8, LA) + D.t(40, 280, 'CARRO', 16) + D.c(18, 304, 10, '#39424C') + D.c(62, 304, 10, '#39424C') + '</g>';
      if (s.fc) h += D.r(366, 178, 46, 42, 6, AM) + D.t(389, 205, 'FC', 16) + '<path d="M380 220L' + (ab ? '378 256' : '360 256') + '" stroke="' + D.INK + '" stroke-width="7" stroke-linecap="round"/>' + D.c(ab ? 378 : 360, 258, 8, '#39424C'); else h += D.t(380, 206, 'FC retirado', 15, '#C2410C');
      if (s.bateu) h += '<path d="M416 212l6 16 16 -6 -4 16 14 8 -16 6 4 16 -16 -8 -10 14 -4 -18 -16 2 10 -14 -12 -12 16 0z" fill="' + AM + '" stroke="' + D.INK + '" stroke-width="3" stroke-linejoin="round"/>';
      return h;
    },
    passos: [
      { fala: 'O carro anda no trilho. Mande <b>avançar</b> e olhe a ponta.', dica: 'A peça amarela é o fim de curso. O carro vai empurrar a haste dela.', b: function (s) { return [s.dir ? null : ['Avançar', 'vai', { cl: 'lar' }], dentro_(s)]; }, pronto: function (s) { return s.parou; }, diz: function (s) { return s.dir ? ['Lá vai ele...', 'normal'] : null; }, ok: 'O carro empurrou a haste, o contato <b>NF abriu</b> e o motor parou antes de bater.' },
      { fala: 'Tem quem retire o fim de curso “para agilizar”. Faça isso e <b>avance</b>.', dica: 'Primeiro retire o fim de curso. Depois avance.', b: function (s) { return s.dir ? [] : [s.fc ? ['Retirar o FC', 'fc', { cl: 'lar' }] : null, s.x > 200 ? ['Voltar', 'volta', { cl: 'lar' }] : ['Avançar', 'vai', { cl: 'lar' }], dentro_(s)]; }, pronto: function (s) { return s.bateu; }, diz: function (s) { return s.dir ? null : s.parou && s.fc ? ['O fim de curso salvou de novo. <b>Retire</b> e volte o carro.', 'feliz'] : !s.fc ? ['Sem proteção. Agora <b>avance</b>.', 'alerta'] : null; }, ok: '<b>Bateu.</b> Peça quebrada e máquina parada. Nunca pule um fim de curso.', humor: 'alerta' }
    ],
    livre: { fala: 'Brinque com o carro: com o fim de curso e sem ele.', b: function (s) { return [['Voltar', 'volta', { cl: 'lar' }], ['Avançar', 'vai', { cl: 'lar' }], [s.fc ? 'Retirar o FC' : 'Recolocar o FC', 'fc', { p: 1 }], dentro_(s)]; }, diz: function (s) { return s.bateu ? ['<b>Bateu!</b> Sem fim de curso, nada corta o motor.', 'alerta', 'ruim'] : null; } },
    fim: { fala: 'Fechou, {n}! Você passou por todas as peças de um painel.', itens: ['<b>Fim de curso</b> de segurança usa NF: abriu, parou.', '<b>Máquina parada no fim do trilho?</b> Veja se a haste está presa ou torta.', '<b>Fim de curso pulado</b> é acidente marcado.'], cert: 'parou um carro pelo micro fim de curso e viu o que acontece sem essa proteção.' }
  });
  /* mostra o contato do micro por dentro (so no desenho 3D e com o fim de curso no lugar) */
  function dentro_(s) { return s.fc && !CMD.sem3d ? [s.dentro ? 'Fechar o micro' : 'Ver por dentro', 'dentro', { p: 1, on: s.dentro }] : null; }
})();
