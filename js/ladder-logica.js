/* MecaTech LAB: CLP do laboratório de Ladder. Executa o programa como um CLP de verdade: lê entradas, resolve as redes de cima para baixo, escreve saídas.
   programa = { redes:[{ t:'título', s:[elementos em série], o:[bobinas] }] }
   elemento = {t:'na'|'nf',g:tag} | {t:'par',r:[série,série]} | {t:'ton'|'tof',n,pt} | {t:'ctu',n,pv,g:tag do R}     bobina = {t:'bob'|'set'|'rst',g:tag} */
(function (W) {
  'use strict';
  var TAGS = { Liga: '%I0.0', Para: '%I0.1', Sensor: '%I0.2', Recuado: '%I0.3', 'Avançado': '%I0.4', Motor: '%Q0.0', Empurra: '%Q0.1', Verde: '%Q0.2', Vermelha: '%Q0.3', Recua: '%Q0.4', Ligada: '%M0.0', Aux: '%M0.1' };
  var L = W.Ladder = { TAGS: TAGS };
  L.bloco = function (e) { return e.t === 'ton' || e.t === 'tof' || e.t === 'ctu'; };
  L.novo = function () { return { v: {}, T: {}, C: {}, n: 0 }; };
  function serie(S, p, E, dt) { for (var i = 0; i < S.length; i++) { S[i]._i = p; p = um(S[i], p, E, dt); S[i]._o = p; } return p; }
  function um(e, p, E, dt) {
    if (e.t === 'na') return p && !!E.v[e.g];
    if (e.t === 'nf') return p && !E.v[e.g];
    if (e.t === 'par') { var q = false; e.r.forEach(function (S) { if (serie(S, p, E, dt)) q = true; }); return q; }
    if (e.t === 'ctu') { var c = E.C[e.n] || (E.C[e.n] = { cv: 0, a: false }); if (e.g && E.v[e.g]) c.cv = 0; else if (p && !c.a) c.cv++; c.a = p; return c.cv >= e.pv; }
    var t = E.T[e.n] || (E.T[e.n] = { et: 0, q: false });
    if (e.t === 'ton') { t.et = p ? Math.min(e.pt, t.et + dt) : 0; t.q = p && t.et >= e.pt - 1e-6; return t.q; }
    if (p) { t.q = true; t.et = 0; } else if (t.q) { t.et = Math.min(e.pt, t.et + dt); if (t.et >= e.pt - 1e-6) t.q = false; }
    return t.q;
  }
  L.varre = function (P, E, dt) {
    E.n++;
    P.redes.forEach(function (R) { if (!R.s.length && !R.o.length) return; var p = serie(R.s, true, E, dt); R._o = p; R.o.forEach(function (b) { b._i = p; if (b.t === 'bob') E.v[b.g] = p; else if (p) E.v[b.g] = b.t === 'set'; b._v = !!E.v[b.g]; }); });
  };
  L.cada = function (P, f) { function s(S, R) { S.forEach(function (e) { f(e, R); if (e.t === 'par') e.r.forEach(function (x) { s(x, R); }); }); } P.redes.forEach(function (R) { s(R.s, R); R.o.forEach(function (b) { f(b, R); }); }); };
  L.tem = function (P, t, g) { var a = false; L.cada(P, function (e) { if (e.t === t && (g === undefined || e.g === g)) a = true; }); return a; };
  /* compila: devolve a primeira coisa que impede de carregar */
  L.erro = function (P) {
    var er = null, algo = false;
    P.redes.forEach(function (R, i) {
      if (er || (!R.s.length && !R.o.length)) return; algo = true; var n = '<b>Rede ' + (i + 1) + ':</b> ', bl = false;
      (function s(S) { S.forEach(function (e) { if (er) return; if (e.t === 'par') e.r.forEach(function (x) { if (!x.length) er = er || n + 'falta o contato no paralelo. Vazio, ele vira um fio direto.'; s(x); }); else if (L.bloco(e)) bl = true; else if (!e.g) er = n + 'tem contato sem endereço. Toque nele e escolha.'; }); })(R.s);
      R.o.forEach(function (b) { if (!er && !b.g) er = n + 'a bobina está sem endereço. Toque nela e escolha.'; });
      if (!er && !R.o.length && !bl) er = n + 'falta a <b>bobina</b> no fim.';
    });
    return er || (algo ? null : 'O programa está vazio. Coloque o primeiro contato.');
  };
  /* bobina repetida: compila, mas só a última rede manda */
  L.repetida = function (P) { var v = {}, r = null; P.redes.forEach(function (R) { R.o.forEach(function (b) { if (b.t === 'bob') { if (v[b.g]) r = b.g; v[b.g] = 1; } }); }); return r; };
  L.texto = function (P) { return JSON.stringify(P, function (k, v) { return k[0] === '_' ? undefined : v; }); };
  L.copia = function (P) { return JSON.parse(L.texto(P)); };
  if (typeof module !== 'undefined') module.exports = L;
})(typeof window === 'undefined' ? globalThis : window);
