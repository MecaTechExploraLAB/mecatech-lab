/* MecaTech LAB: lógica do motor trifásico de 12 terminais (ligações, diagnóstico e efeitos).
   Bobinas (6, nominais de 220 V): U1 = 1-4, U2 = 7-10, V1 = 2-5, V2 = 8-11, W1 = 3-6, W2 = 9-12. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MotorLogica = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var NOS = []; for (var i = 1; i <= 12; i++) NOS.push('T' + i); NOS.push('L1', 'L2', 'L3');
  var BOBINAS = [
    { id: 'U1', fase: 0, a: 'T1', b: 'T4' }, { id: 'U2', fase: 0, a: 'T7', b: 'T10' },
    { id: 'V1', fase: 1, a: 'T2', b: 'T5' }, { id: 'V2', fase: 1, a: 'T8', b: 'T11' },
    { id: 'W1', fase: 2, a: 'T3', b: 'T6' }, { id: 'W2', fase: 2, a: 'T9', b: 'T12' }];
  var CONF = {
    220: { nome: 'triângulo paralelo (ΔΔ)', curto: 'ΔΔ', redes: [['L1', 'T1', 'T6', 'T7', 'T12'], ['L2', 'T2', 'T4', 'T8', 'T10'], ['L3', 'T3', 'T5', 'T9', 'T11']] },
    380: { nome: 'estrela paralela (YY)', curto: 'YY', redes: [['L1', 'T1', 'T7'], ['L2', 'T2', 'T8'], ['L3', 'T3', 'T9'], ['T4', 'T5', 'T6', 'T10', 'T11', 'T12']] },
    440: { nome: 'triângulo série (Δ)', curto: 'Δ', redes: [['L1', 'T1', 'T12'], ['L2', 'T2', 'T10'], ['L3', 'T3', 'T11'], ['T4', 'T7'], ['T5', 'T8'], ['T6', 'T9']] },
    760: { nome: 'estrela série (Y)', curto: 'Y', redes: [['L1', 'T1'], ['L2', 'T2'], ['L3', 'T3'], ['T4', 'T7'], ['T5', 'T8'], ['T6', 'T9'], ['T10', 'T11', 'T12']] }
  };
  var TENSOES = [220, 380, 440, 760];
  var VBOBINA = 220;
  /* PERMS[k][j] = fase alimentada pela linha j; as 3 primeiras são cíclicas (mesmo sentido de giro) */
  var PERMS = [[0, 1, 2], [1, 2, 0], [2, 0, 1], [0, 2, 1], [2, 1, 0], [1, 0, 2]];
  var nome = function (n) { return n[0] === 'T' ? n.slice(1) : n; };
  var lista = function (a) { var t = a.map(nome); return t.length > 1 ? t.slice(0, -1).join(', ') + ' e ' + t[t.length - 1] : t[0]; };

  function redes(fios) {
    var par = {}; NOS.forEach(function (n) { par[n] = n; });
    var f = function (x) { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
    (fios || []).forEach(function (w) { if (par[w[0]] !== undefined && par[w[1]] !== undefined) par[f(w[0])] = f(w[1]); });
    var m = {}; NOS.forEach(function (n) { (m[f(n)] = m[f(n)] || []).push(n); });
    var ls = Object.keys(m).map(function (k) { return m[k]; }), idx = {};
    ls.forEach(function (g, i) { g.forEach(function (n) { idx[n] = i; }); });
    return { lista: ls, idx: idx };
  }
  var chave = function (p) { return p.map(function (g) { return g.slice().sort().join(','); }).sort().join('|'); };
  function alvo(V, perm) {          /* partição exigida para a tensão V, com a linha j alimentando a fase PERMS[perm][j] */
    var p = PERMS[perm], inv = []; p.forEach(function (fase, j) { inv[fase] = j; });
    var nets = CONF[V].redes.map(function (r) { return r.map(function (n) { return n[0] === 'L' ? 'L' + (inv[+n[1] - 1] + 1) : n; }); });
    var usado = {}; nets.forEach(function (r) { r.forEach(function (n) { usado[n] = 1; }); });
    NOS.forEach(function (n) { if (!usado[n]) nets.push([n]); });
    return nets;
  }
  var TABELA = [];
  TENSOES.forEach(function (V) { PERMS.forEach(function (p, k) { TABELA.push({ tensao: V, perm: k, sentido: k < 3 ? 'normal' : 'invertido', chave: chave(alvo(V, k)) }); }); });
  function identificar(fios) {
    var c = chave(redes(fios).lista);
    for (var i = 0; i < TABELA.length; i++) if (TABELA[i].chave === c) return TABELA[i];
    return null;
  }
  var pares = function (ls) { var s = {}; ls.forEach(function (g) { for (var i = 0; i < g.length; i++) for (var j = i + 1; j < g.length; j++) s[[g[i], g[j]].sort().join('|')] = 1; }); return s; };
  function comparar(fios, V) {      /* escolhe a atribuição de fases mais próxima do que o aluno montou */
    var u = redes(fios), pu = pares(u.lista), melhor = null;
    PERMS.forEach(function (p, k) {
      var req = alvo(V, k), pr = pares(req), d = 0;
      Object.keys(pr).forEach(function (x) { if (!pu[x]) d++; }); Object.keys(pu).forEach(function (x) { if (!pr[x]) d++; });
      if (!melhor || d < melhor.dist) melhor = { dist: d, perm: k, req: req };
    });
    var faltam = [], sobram = [], ur = u;
    melhor.req.forEach(function (R) {
      if (R.length < 2) return; var g = {};
      R.forEach(function (n) { (g[ur.idx[n]] = g[ur.idx[n]] || []).push(n); });
      var ks = Object.keys(g); if (ks.length > 1) faltam.push('Devem ficar juntos: ' + lista(R) + '. Hoje estão separados em ' + ks.length + ' grupos: ' + ks.map(function (k) { return '(' + lista(g[k]) + ')'; }).join(' e ') + '.');
    });
    var rid = {}; melhor.req.forEach(function (R, i) { R.forEach(function (n) { rid[n] = i; }); });
    u.lista.forEach(function (U) {
      if (U.length < 2) return; var g = {};
      U.forEach(function (n) { (g[rid[n]] = g[rid[n]] || []).push(n); });
      var ks = Object.keys(g); if (ks.length > 1) sobram.push('Estão juntos e não deveriam: ' + ks.map(function (k) { return '(' + lista(g[k]) + ')'; }).join(' com ') + '.');
    });
    return { dist: melhor.dist, perm: melhor.perm, faltam: faltam, sobram: sobram };
  }

  /* ---- circuito: potenciais complexos e correntes (pu: 1,0 = corrente nominal de uma bobina de 220 V) ---- */
  var cx = { add: function (a, b) { return [a[0] + b[0], a[1] + b[1]]; }, sub: function (a, b) { return [a[0] - b[0], a[1] - b[1]]; },
    mul: function (a, b) { return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; },
    div: function (a, b) { var d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; },
    abs: function (a) { return Math.hypot(a[0], a[1]); } };
  function resolver(fios, V) {
    var r = redes(fios), vf = V / Math.sqrt(3), fonte = {};
    [['L1', 0], ['L2', -120], ['L3', 120]].forEach(function (l) { fonte[r.idx[l[0]]] = [vf * Math.cos(l[1] * Math.PI / 180), vf * Math.sin(l[1] * Math.PI / 180)]; });
    var desc = [], pos = {}; r.lista.forEach(function (g, i) { if (!fonte[i]) { pos[i] = desc.length; desc.push(i); } });
    var n = desc.length, y = 1 / VBOBINA, A = [], B = [];
    for (var i = 0; i < n; i++) { A.push([]); B.push([0, 0]); for (var j = 0; j < n; j++) A[i].push([i === j ? 1e-9 : 0, 0]); }
    BOBINAS.forEach(function (c) {
      var na = r.idx[c.a], nb = r.idx[c.b]; if (na === nb) return;
      [[na, nb], [nb, na]].forEach(function (p) {
        if (fonte[p[0]]) return; var u = pos[p[0]]; A[u][u][0] += y;
        if (fonte[p[1]]) B[u] = cx.add(B[u], [y * fonte[p[1]][0], y * fonte[p[1]][1]]); else { var v = pos[p[1]]; A[u][v][0] -= y; }
      });
    });
    for (var c = 0; c < n; c++) {
      var m = c; for (var k = c + 1; k < n; k++) if (cx.abs(A[k][c]) > cx.abs(A[m][c])) m = k;
      var t = A[c]; A[c] = A[m]; A[m] = t; t = B[c]; B[c] = B[m]; B[m] = t;
      for (k = c + 1; k < n; k++) { var q = cx.div(A[k][c], A[c][c]); for (j = c; j < n; j++) A[k][j] = cx.sub(A[k][j], cx.mul(q, A[c][j])); B[k] = cx.sub(B[k], cx.mul(q, B[c])); }
    }
    var X = []; for (i = n - 1; i >= 0; i--) { var s = B[i]; for (j = i + 1; j < n; j++) s = cx.sub(s, cx.mul(A[i][j], X[j])); X[i] = cx.div(s, A[i][i]); }
    var pot = function (no) { var i = r.idx[no]; return fonte[i] || X[pos[i]]; };
    var fases = [[0, 0], [0, 0], [0, 0]], soma = 0, p2 = 0, imax = 0, imin = Infinity;
    BOBINAS.forEach(function (c) {
      var d = cx.sub(pot(c.a), pot(c.b)), ii = [d[0] * y, d[1] * y];
      fases[c.fase] = cx.add(fases[c.fase], ii); soma += cx.abs(ii); p2 += cx.abs(ii) * cx.abs(ii); imax = Math.max(imax, cx.abs(ii)); imin = Math.min(imin, cx.abs(ii));
    });
    var a1 = [Math.cos(2 * Math.PI / 3), Math.sin(2 * Math.PI / 3)], a2 = cx.mul(a1, a1);
    var s1 = cx.add(cx.add(fases[0], cx.mul(a1, fases[1])), cx.mul(a2, fases[2]));
    var s2 = cx.add(cx.add(fases[0], cx.mul(a2, fases[1])), cx.mul(a1, fases[2]));
    return { f: cx.abs(s1) / 6, b: cx.abs(s2) / 6, P: p2 / 6, imax: imax, imin: imin, soma: soma };
  }

  /* ligação que não está na tabela, mas dá no mesmo para o motor (ex.: estrela paralela com 4-5-6 e 10-11-12 em dois pontos separados):
     as seis bobinas com a mesma corrente, somando o campo e num só sentido */
  function equivalente(fios, V) {
    var s = resolver(fios, V), g = Math.max(s.f, s.b), m = Math.min(s.f, s.b);
    if (!(g > 0.05) || m > 0.02 * g || s.imax - s.imin > 0.02 * g || Math.abs(g - s.imax) > 0.02 * g) return null;
    for (var i = 0; i < TENSOES.length; i++) if (Math.abs(V / g / TENSOES[i] - 1) < 0.02) return { tensao: TENSOES[i], perm: s.f > s.b ? 0 : 3, sentido: s.f > s.b ? 'normal' : 'invertido' };
    return null;
  }

  /* ---- diagnóstico completo ---- */
  function analisar(fios, V) {
    var r = redes(fios), res = { tensao: V, estado: null, config: null, sentido: null, f: 0, b: 0, P: 0, partida: false, risco: 'nenhum', titulo: '', texto: '', detalhes: [] };
    var cmp = comparar(fios, V);
    var linhas = ['L1', 'L2', 'L3'], conectadas = linhas.filter(function (l) { return r.lista[r.idx[l]].some(function (n) { return n[0] === 'T'; }); });
    /* curto entre fases */
    for (var i = 0; i < r.lista.length; i++) {
      var ls = r.lista[i].filter(function (n) { return n[0] === 'L'; });
      if (ls.length > 1) {
        res.estado = 'curto'; res.titulo = 'Curto-circuito entre fases'; res.risco = 'queima';
        res.texto = 'As fases ' + ls.join(' e ') + ' ficaram ligadas ao mesmo ponto. Em uma instalação real o disjuntor desarmaria na hora; no simulador, a alimentação é cortada.';
        res.detalhes = ['Cada linha (L1, L2, L3) deve ir a um conjunto de terminais diferente.']; return res;
      }
    }
    var id = identificar(fios) || (conectadas.length === 3 ? equivalente(fios, V) : null);
    if (id) {
      var Vc = id.tensao, k = V / Vc, bob = Math.round(VBOBINA * k);
      res.config = { tensao: Vc, nome: CONF[Vc].nome, curto: CONF[Vc].curto, perm: id.perm }; res.sentido = id.sentido; res.f = k; res.b = 0;
      if (Math.abs(k - 1) < 0.06) {
        res.estado = 'ok'; res.titulo = 'Ligação correta'; res.partida = true; res.P = 1;
        res.texto = 'Ligação ' + CONF[Vc].nome + ' para ' + V + ' V. Cada bobina recebe ' + VBOBINA + ' V, a tensão nominal. Sentido de giro: ' + (id.sentido === 'normal' ? 'horário' : 'anti-horário (duas fases trocadas)') + '.';
      } else if (k > 1) {
        res.estado = 'sobretensao'; res.titulo = 'Ligação perigosa: sobretensão'; res.partida = true; res.P = Math.max(k * k, 1.75); res.risco = 'queima'; /* acima da nominal o ferro satura e a corrente dispara */
        res.texto = 'Você montou ' + CONF[Vc].nome + ', própria para ' + Vc + ' V, mas alimentou com ' + V + ' V. Cada bobina recebe ' + bob + ' V (nominal: ' + VBOBINA + ' V) e a corrente chega a ' + Math.round(k * 100) + '% da nominal. Sobrecorrente aquece o enrolamento e pode queimar o motor.';
        res.detalhes = ['Para ' + V + ' V a ligação correta é ' + CONF[V].nome + '.'];
      } else {
        res.estado = 'subtensao'; res.titulo = 'Tensão insuficiente'; res.f = k; res.partida = k >= 0.7; res.P = k >= 0.7 ? 1 / k : 2.5; res.risco = 'aquece';
        res.texto = 'Você montou ' + CONF[Vc].nome + ', própria para ' + Vc + ' V. Com ' + V + ' V cada bobina recebe só ' + bob + ' V e o conjugado cai para cerca de ' + Math.round(k * k * 100) + '% do nominal. ' +
          (k >= 0.7 ? 'O motor perde força e aquece.' : 'O motor não consegue partir: o rotor trava, a corrente fica alta e o enrolamento esquenta.');
        res.detalhes = ['Para ' + V + ' V a ligação correta é ' + CONF[V].nome + '.'];
      }
      return res;
    }
    /* ligação fora do padrão */
    res.detalhes = cmp.faltam.concat(cmp.sobram);
    if (!conectadas.length) {
      res.estado = 'aberto'; res.titulo = 'Circuito aberto'; res.texto = 'Nenhuma fase chegou ao motor. Ligue L1, L2 e L3 aos terminais e feche as bobinas conforme a tensão.'; return res;
    }
    var s = resolver(fios, V); res.f = s.f; res.b = s.b; res.P = s.P;
    if (s.soma < 0.05) {
      res.estado = 'aberto'; res.titulo = 'Circuito aberto'; res.texto = 'Nenhuma corrente circula: as fases não têm caminho completo pelas bobinas. Falta fechar o circuito (por exemplo, o ponto de estrela ou as junções do triângulo).'; return res;
    }
    if (conectadas.length < 3) {
      res.estado = 'fase'; res.titulo = 'Falta de fase'; res.risco = 'queima'; res.partida = false; res.P = Math.max(s.P, 2);
      res.texto = 'Só ' + conectadas.length + ' das 3 fases chega ao motor. Com falta de fase o campo magnético não gira: o motor zumbe, não parte e esquenta até queimar.'; return res;
    }
    res.estado = 'invalida'; res.titulo = 'Ligação incorreta';
    if (s.imax > 1.25) {
      res.risco = 'queima'; res.partida = false; res.P = Math.max(s.P, 1.8);
      res.texto = 'As bobinas ficaram com sobretensão (até ' + Math.round(s.imax * 100) + '% da corrente nominal). Isso acontece quando uma bobina recebe mais tensão do que deveria. O enrolamento sobreaquece e pode queimar.';
    } else if (s.b >= 0.25 || s.f < 0.7) {
      res.risco = 'aquece'; res.partida = false; res.P = Math.max(s.P, 2.5);
      res.texto = 'O campo magnético ficou desequilibrado (as bobinas não somam seus fluxos, por exemplo, uma bobina invertida). O motor vibra, faz ruído, não gira direito e esquenta.';
    } else {
      res.risco = 'queima'; res.partida = false; res.P = Math.max(s.P, 2); /* rotor travado: esquenta ate queimar */
      res.texto = 'Essa montagem não corresponde a nenhuma ligação padrão de 12 terminais para ' + V + ' V. O motor não funciona como deveria e pode esquentar.';
    }
    return res;
  }
  function placa(V) {
    var m = {
      220: ['L1 ← 1, 6, 7 e 12', 'L2 ← 2, 4, 8 e 10', 'L3 ← 3, 5, 9 e 11'],
      380: ['L1 ← 1 e 7', 'L2 ← 2 e 8', 'L3 ← 3 e 9', 'Unir: 4, 5 e 6', 'Unir: 10, 11 e 12', 'Os dois grupos podem ficar separados ou juntos'],
      440: ['L1 ← 1 e 12', 'L2 ← 2 e 10', 'L3 ← 3 e 11', 'Unir: 4 com 7, 5 com 8 e 6 com 9'],
      760: ['L1 ← 1', 'L2 ← 2', 'L3 ← 3', 'Unir: 4 com 7, 5 com 8 e 6 com 9', 'Unir entre si: 10, 11 e 12']
    };
    return m[V] || [];
  }
  return { NOS: NOS, BOBINAS: BOBINAS, CONF: CONF, TENSOES: TENSOES, VBOBINA: VBOBINA, redes: redes, identificar: identificar, comparar: comparar, resolver: resolver, analisar: analisar, placa: placa };
});
