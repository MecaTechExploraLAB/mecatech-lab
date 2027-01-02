/* MecaTech LAB: lógica da bancada de CLP (alimentação, entradas 24 Vcc, saídas a relé, botões e sinaleiros).
   Programa fixo e invisível: Q0.0 segue I0.0 e Q0.1 segue I0.1. O foco é a ligação elétrica. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.ClpLogica = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var NOS = ['RL', 'RN', 'FL', 'FN', 'F+', 'F0', 'PL', 'PN', '1M', 'I0', 'I1', '1L', 'Q0', '2L', 'Q1', 'B1a', 'B1b', 'B2a', 'B2b', 'S1a', 'S1b', 'S2a', 'S2b'];
  var TL = 1, TN = 2, TP = 4, TM = 8;     /* marcas de tensão: fase, neutro, +24 V, 0 V */
  var LAMPADAS = [{ id: 'SL1', a: 'S1a', b: 'S1b', q: 'Q0', c: '1L', tipo: 'DC', nome: 'SL1 (24 Vcc)' }, { id: 'SL2', a: 'S2a', b: 'S2b', q: 'Q1', c: '2L', tipo: 'AC', nome: 'SL2 (220 V)' }];
  var ENT = [{ n: 'I0', nome: 'I0.0' }, { n: 'I1', nome: 'I0.1' }];
  function novoEstado() { return { disj: false, b1: false, b2: false, desarmou: false, misturou: false, fonteProt: false, clpDanificado: false, alim220: false, l1Queimada: false, q: [false, false] }; }

  function construir(fios, o) {
    var par = {}; NOS.forEach(function (n) { par[n] = n; });
    var f = function (x) { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
    var un = function (a, b) { par[f(a)] = f(b); };
    (fios || []).forEach(function (w) { if (par[w[0]] !== undefined && par[w[1]] !== undefined) un(w[0], w[1]); });
    if (o.b1) un('B1a', 'B1b'); if (!o.b2) un('B2a', 'B2b');   /* B1 é NA (fecha ao pressionar); B2 é NF (abre ao pressionar) */
    if (o.q[0]) un('1L', 'Q0'); if (o.q[1]) un('2L', 'Q1');
    var tag = {}, add = function (n, b) { var r = f(n); tag[r] = (tag[r] || 0) | b; }, tg = function (n) { return tag[f(n)] || 0; };
    if (o.rede) { add('RL', TL); add('RN', TN); }
    var fl = tg('FL'), fn = tg('FN');
    var fonteOn = !o.fonteProt && !!(((fl & TL) && (fn & TN)) || ((fl & TN) && (fn & TL)));
    if (fonteOn) { add('F+', TP); add('F0', TM); }
    return { f: f, tg: tg, fonteOn: fonteOn };
  }
  var qualquer = function (c, fn) { return NOS.some(function (n) { return fn(c.tg(n)); }); };

  function avaliar(fios, st) {
    var res = null;
    for (var it = 0; it < 12; it++) {
      var rede = st.disj && !st.desarmou;
      var c = construir(fios, { b1: st.b1, b2: st.b2, q: st.q, rede: rede, fonteProt: st.fonteProt });
      if (rede && qualquer(c, function (t) { return (t & TL) && (t & TN); })) { st.desarmou = true; continue; }
      if (rede && qualquer(c, function (t) { return (t & (TL | TN)) && (t & (TP | TM)); })) { st.desarmou = true; st.misturou = true; continue; }
      if (c.fonteOn && qualquer(c, function (t) { return (t & TP) && (t & TM); })) { st.fonteProt = true; continue; }
      if (!st.clpDanificado && ['PL', 'PN'].some(function (n) { return c.tg(n) & (TL | TN); })) { st.clpDanificado = st.alim220 = true; continue; }
      if (!st.clpDanificado && ['I0', 'I1', '1M'].some(function (n) { return c.tg(n) & (TL | TN); })) { st.clpDanificado = true; continue; }
      var pl = c.tg('PL'), pn = c.tg('PN');
      var energ = !!((pl & TP) && (pn & TM));   /* CLP de 24 Vcc: L+ no +24 V e M no 0 V */
      var run = energ && !st.clpDanificado;
      var m1 = c.tg('1M'), ent = ENT.map(function (e) { var t = c.tg(e.n); return !!(run && (((t & TP) && (m1 & TM)) || ((t & TM) && (m1 & TP)))); });   /* entrada 24 Vcc aceita os dois sentidos: comum no 0 V ou comum no +24 */
      var mudou = ent[0] !== st.q[0] || ent[1] !== st.q[1];
      st.q = ent.slice();                     /* programa fixo: Q = I */
      if (mudou) continue;
      var l = LAMPADAS.map(function (lp) {
        var a = c.tg(lp.a), b = c.tg(lp.b);
        var ac = !!(((a & TL) && (b & TN)) || ((a & TN) && (b & TL))), dc = !!(((a & TP) && (b & TM)) || ((a & TM) && (b & TP)));
        return { ac: ac, dc: dc };
      });
      if (l[0].ac) st.l1Queimada = true;
      res = {
        rede: { ligada: rede, desarmou: st.desarmou, misturou: st.misturou }, fonte: { ligada: c.fonteOn, prot: st.fonteProt },
        clp: { energizado: energ, run: run, danificado: st.clpDanificado, invertido: !!((pl & TM) && (pn & TP)) },
        entradas: ent, saidas: st.q.slice(),
        lamp: [{ acesa: l[0].dc && !st.l1Queimada, queimada: st.l1Queimada }, { acesa: l[1].ac, queimada: false, fraca: l[1].dc }]
      };
      break;
    }
    return res;
  }

  /* diagnóstico didático: usa o potencial "se tudo estivesse fechado" para orientar mesmo sem apertar os botões */
  function diagnosticar(fios, st, res) {
    var rows = [], add = function (n, t) { rows.push({ nivel: n, texto: t }); };
    var c = construir(fios, { b1: true, b2: false, q: [true, true], rede: true, fonteProt: false });   /* B1 apertado fecha o NA; B2 solto mantém o NF fechado */
    var usa = function (n) { return (fios || []).some(function (w) { return w[0] === n || w[1] === n; }); };
    if (st.desarmou) add('perigo', st.misturou ? 'Você misturou a rede 220 V com o circuito de 24 Vcc. O disjuntor desarmou. Corrija a ligação e use "Reiniciar bancada".' : 'Curto-circuito: a fase e o neutro ficaram ligados entre si. O disjuntor desarmou. Corrija a ligação e use "Reiniciar bancada".');
    else if (!st.disj) add('aviso', 'O disjuntor geral está desligado: a rede 220 V está sem energia. Confira a fiação e ligue o disjuntor.');
    else add('ok', 'Rede 220 V energizada.');
    var fl = c.tg('FL'), fn = c.tg('FN');
    if (((fl & TL) && (fn & TN)) || ((fl & TN) && (fn & TL))) add('ok', 'Fonte 24 Vcc alimentada pelos bornes L e N.');
    else if ((fl | fn) & (TP | TM)) add('erro', 'A entrada da fonte é de 220 Vca. Você ligou 24 Vcc nela.');
    else add('erro', 'Fonte 24 Vcc sem alimentação: ligue a fase (RL) a um borne de entrada e o neutro (RN) ao outro.');
    if (st.fonteProt) add('perigo', 'A proteção da fonte atuou: +24 V e 0 V ficaram em curto. Use "Reiniciar bancada".');
    var pl = c.tg('PL'), pn = c.tg('PN');
    if ((pl & TP) && (pn & TM)) add('ok', 'CLP alimentado em 24 Vcc: +24 V no L+ e 0 V no M.');
    else if ((pl & TM) && (pn & TP)) add('erro', 'A alimentação do CLP está invertida. Em corrente contínua a polaridade importa: +24 V no L+ e 0 V no M.');
    else if ((pl | pn) & (TL | TN)) add('perigo', 'Este CLP é de 24 Vcc. A rede de 220 V direto na alimentação queima ele.');
    else add('erro', 'CLP sem alimentação: ligue o +24 V da fonte no L+ e o 0 V no M.');
    if (st.clpDanificado) add('perigo', (st.alim220 ? 'O CLP queimou: recebeu 220 V na alimentação, e ele é de 24 Vcc.' : 'O CLP foi danificado: 220 V entrou em uma entrada de 24 Vcc.') + ' Use "Reiniciar bancada".');
    var usouEnt = ENT.some(function (e) { return usa(e.n); }) || usa('1M');
    if (usouEnt) {
      if (c.tg('1M') & TM) add('ok', 'Comum das entradas (1M) ligado ao 0 V da fonte.');
      else if (c.tg('1M') & TP) add('ok', 'Comum das entradas (1M) ligado ao +24 V: também funciona. Neste caso o botão tem que levar o 0 V até a entrada.');
      else add('erro', 'Ligue 1M ao 0 V (F0) da fonte: é o retorno das entradas.');
    }
    ENT.forEach(function (e) {
      if (!usa(e.n)) return; var t = c.tg(e.n);
      if (t & (TL | TN)) add('perigo', 'Entrada ' + e.nome + ' ligada à rede de 220 V! As entradas do CLP são de 24 Vcc e podem queimar.');
      else if ((t & (TP | TM)) && (c.tg('1M') & t)) add('erro', 'Entrada ' + e.nome + ' e 1M estão no mesmo lado da fonte: não passa corrente. Um vai no +24 V e o outro no 0 V.');
      else if (t & TP) add('ok', 'Entrada ' + e.nome + ' recebe +24 V pelo contato do botão.');
      else if ((t & TM) && (c.tg('1M') & TP)) add('ok', 'Entrada ' + e.nome + ' recebe 0 V pelo contato do botão, com o 1M no +24 V.');
      else add('erro', 'Entrada ' + e.nome + ' sem caminho até +24 V: ligue F+ (+24 V) até o contato do botão e dele até ' + e.nome + '.');
    });
    LAMPADAS.forEach(function (lp) {
      if (!usa(lp.q) && !usa(lp.c)) return; var nq = lp.q === 'Q0' ? 'Q0.0' : 'Q0.1', t = c.tg(lp.q);
      if (!(t & (TL | TP | TN | TM))) { add('erro', 'O comum de saída ' + lp.c.replace('1L', '1L').replace('2L', '2L') + ' está sem tensão: ligue-o a +24 V (F+) para carga de 24 Vcc, ou à fase (RL) para carga de 220 V.'); return; }
      if (t & TN) add('aviso', 'A saída ' + nq + ' está cortando o neutro. A carga funciona, mas fica com fase mesmo desligada. O correto é o relé cortar a fase.');
      var dom = (t & (TL | TN)) ? 'AC' : 'DC', neg = !!(t & (TN | TM)), rf = c.f(lp.q), alvo = null;
      LAMPADAS.forEach(function (l2) { if (c.f(l2.a) === rf) alvo = { l: l2, outro: l2.b }; else if (c.f(l2.b) === rf) alvo = { l: l2, outro: l2.a }; });
      if (!alvo) { add('aviso', 'Saída ' + nq + ' sem carga: ligue um sinaleiro entre ' + nq + ' e o retorno.'); return; }
      var ret = c.tg(alvo.outro), retOk = dom === 'AC' ? (ret & (neg ? TL : TN)) : (ret & (neg ? TP : TM));
      if (!retOk) { add('erro', alvo.l.id + ' sem retorno: ligue o outro terminal ao ' + (dom === 'AC' ? (neg ? 'L da rede (RL)' : 'neutro (RN)') : (neg ? '+24 V (F+)' : '0 V (F0)')) + '.'); return; }
      if (dom === 'AC' && alvo.l.tipo === 'DC') add('perigo', alvo.l.id + ' é de 24 Vcc e receberia 220 V: ele queimaria! Use +24 V no comum e 0 V no retorno.');
      else if (dom === 'DC' && alvo.l.tipo === 'AC') add('aviso', alvo.l.id + ' é de 220 V e receberia só 24 Vcc: não acenderia. Use a fase no comum e o neutro no retorno.');
      else add('ok', nq + ' aciona ' + alvo.l.id + ' com a tensão correta.');
    });
    if (st.l1Queimada) add('perigo', 'O sinaleiro SL1 queimou: recebeu 220 V, mas é de 24 Vcc. Use "Reiniciar bancada".');
    if (!(fios && fios.length)) add('dica', 'Comece pela alimentação: rede de 220 V na fonte, e a saída de 24 V da fonte no CLP.');
    return rows;
  }
  return { NOS: NOS, LAMPADAS: LAMPADAS, novoEstado: novoEstado, avaliar: avaliar, diagnosticar: diagnosticar };
});
