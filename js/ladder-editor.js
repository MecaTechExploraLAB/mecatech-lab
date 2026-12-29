/* MecaTech LAB: editor de Ladder no toque. Desenha as redes, insere peças e mostra o monitoramento (verde passa, azul tracejado não passa). */
(function () {
  'use strict';
  var L = Ladder, G = 32, WC = 60, WB = 116, VD = '#0B8A43', AZ = '#2F6FD0', NV = '#0B1F45', ED = window.LadEd = { P: null, run: false, sel: null, arma: null, pal: [], tags: [], pisca: null };
  var cxR, cxP, mapa, muda = function () { }, hist = [], E = null, ultR = '', ultP = '';
  var PECA = { na: 'Contato NA', nf: 'Contato NF', bob: 'Bobina', set: 'Set', rst: 'Reset', ton: 'Atraso ao ligar', tof: 'Atraso ao desligar', ctu: 'Contador', ramo: 'Em paralelo', linha: 'Puxar linha', sobe: 'Puxar linha' };
  var IC = { na: '<path d="M2 14h13M15 5v18M27 5v18M27 14h13"/>', nf: '<path d="M2 14h13M15 5v18M27 5v18M27 14h13M12 23 30 5"/>', bob: '<path d="M2 14h9M31 14h9M16 4q-10 10 0 20M26 4q10 10 0 20"/>', ramo: '<path d="M2 7h38M9 7v14h8M25 21h8V7M17 16v10M25 16v10"/>', linha: '<path d="M2 5h38M14 5v19M7 17l7 7 7-7"/>', sobe: '<path d="M2 5h38M4 23h24V6M21 13l7-7 7 7"/>' };
  ['set:S', 'rst:R'].forEach(function (q) { q = q.split(':'); IC[q[0]] = IC.bob + '<text x="21" y="19" text-anchor="middle">' + q[1] + '</text>'; });
  ['ton:TON', 'tof:TOF', 'ctu:CTU'].forEach(function (q) { q = q.split(':'); IC[q[0]] = '<path d="M1 14h5M36 14h5M6 3h30v22H6z"/><text x="21" y="18.500" text-anchor="middle" style="font-size:12px">' + q[1] + '</text>'; });
  function saida(t) { return t === 'bob' || t === 'set' || t === 'rst'; }
  function seg(s) { return 'T#' + (s < 1 ? Math.round(s * 1000) + 'ms' : (Math.round(s * 10) / 10 + '').replace('.', ',') + 's'); }
  /* ---------- medidas ---------- */
  function med(e) { if (e.t === 'par') { var w = 0, d = 0, up = 0; e._y = []; e.r.forEach(function (S, i) { var m = medS(S); w = Math.max(w, m.w); if (i) d += m.up; else up = m.up; e._y.push(d); d += m.dn; }); return { w: w, up: up, dn: d }; } return L.bloco(e) ? { w: WB, up: 48, dn: e.t === 'ctu' ? 92 : 68 } : { w: WC, up: 48, dn: 24 }; }
  function medS(S) { var r = { w: G, up: 48, dn: 24 }; S.forEach(function (e) { var m = med(e); r.w += m.w + G; r.up = Math.max(r.up, m.up); r.dn = Math.max(r.dn, m.dn); }); return r; }
  /* ---------- desenho ---------- */
  function fio(x1, y1, x2, y2, p) { return '<path d="M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + '" ' + cor(p) + '/>'; }
  function cor(p) { return ED.run ? (p ? 'stroke="' + VD + '" stroke-width="4"' : 'stroke="' + AZ + '" stroke-width="2.200" stroke-dasharray="5 4"') : 'stroke="' + NV + '" stroke-width="2.600"'; }
  function reg(o) { mapa.push(o); return mapa.length - 1; }
  function rot(e, x, y) { return e.g ? '<text x="' + x + '" y="' + (y - 34) + '" class="ad">' + L.TAGS[e.g] + '</text><text x="' + x + '" y="' + (y - 19) + '" class="tg">"' + e.g + '"</text>' : '<text x="' + x + '" y="' + (y - 20) + '" class="tg er">&lt;??.?&gt;</text>'; }
  function vao(x, y, o) {
    if (ED.run) return ''; var s = ED.sel, on = s && s.k === 'v' && s.S === o.S && s.i === o.i && s.O === o.O, ar = ED.arma && saida(ED.arma) === !!o.O, rm = ED.ruim && ED.ruim.S === o.S && ED.ruim.i === o.i && o.S, i = reg(o);
    
    return '<g class="vao' + (on ? ' on' : '') + (ar ? ' ar' : '') + (rm ? ' ruim' : '') + '" data-i="' + i + '" role="button" tabindex="0" aria-label="Colocar peça aqui"><rect x="' + (x - 19) + '" y="' + (y - 24) + '" width="38" height="48" fill="transparent"/><circle cx="' + x + '" cy="' + y + '" r="' + (on || ar ? 12 : 9) + '"/><path d="M' + (x - 5) + ' ' + y + 'h10M' + x + ' ' + (y - 5) + 'v10"/></g>';
  }
  function caixa(e, x, y, w, up, dn, dentro, nome) { var on = ED.sel && ED.sel.k === 'e' && ED.sel.e === e; return '<g class="el' + (on ? ' on' : '') + '" data-i="' + reg({ k: 'e', e: e }) + '"' + (ED.run ? '' : ' role="button" tabindex="0"') + ' aria-label="' + nome + '"><rect class="fd" x="' + (x - 13) + '" y="' + (y - up + 2) + '" width="' + (w + 26) + '" height="' + (up + dn - 4) + '" rx="8"/>' + dentro + '</g>'; }
  function el(e, x, y, S, p) {
    var h = '', m = med(e);
    if (e.t === 'par') {
      var ult = y + e._y[e._y.length - 1]; h += fio(x, y, x, ult, p) + fio(x + m.w, y, x + m.w, ult, e._o);
      e.r.forEach(function (B, i) { var yy = y + e._y[i], r = serie(B, x, yy, p); h += r.h; if (r.x < x + m.w) h += fio(r.x, yy, x + m.w, yy, B.length ? B[B.length - 1]._o : p); }); return h;
    }
    if (L.bloco(e)) {
      var T = E && E.T[e.n], C = E && E.C[e.n], b = '<rect x="' + x + '" y="' + (y - 28) + '" width="' + WB + '" height="' + (m.dn + 20) + '" rx="3" fill="#fff" ' + (ED.run && e._o ? 'stroke="' + VD + '" stroke-width="3.500"' : 'stroke="' + NV + '" stroke-width="2.400"') + '/><text x="' + (x + WB / 2) + '" y="' + (y - 34) + '" class="tg">"' + e.n + '"</text><text x="' + (x + WB / 2) + '" y="' + (y - 11) + '" class="nb">' + e.t.toUpperCase() + '</text>';
      var li = function (a, v, k) { return '<text x="' + (x + 8) + '" y="' + (y + 5 + k * 22) + '" class="pn">' + a + '</text>' + (v == null ? '' : '<text x="' + (x + WB - 8) + '" y="' + (y + 5 + k * 22) + '" class="vl' + (/^\?/.test(v) ? ' er' : '') + '">' + v + '</text>'); };
      if (e.t === 'ctu') b += li('CU', 'Q', 0) + li('R', e.g ? '"' + e.g + '"' : '—', 1) + li('PV', e.pv, 2) + li('CV', ED.run && C ? C.cv : 0, 3);
      else b += li('IN', 'Q', 0) + li('PT', seg(e.pt), 1) + li('ET', seg(ED.run && T ? T.et : 0).replace('T#0ms', 'T#0s'), 2) + (ED.run && T ? '<rect x="' + (x + 3) + '" y="' + (y + 55) + '" width="' + (WB - 6) * T.et / e.pt + '" height="4" fill="#FF8A1F"/>' : '');
      return caixa(e, x, y, WB, 46, m.dn, b, PECA[e.t]);
    }
    var c = x + WC / 2, at = ED.run && E && (e.t === 'na') === !!E.v[e.g], cc = ED.run ? (at ? VD : AZ) : NV, d = fio(x, y, c - 8, y, p) + fio(c + 8, y, x + WC, y, e._o) + '<path d="M' + (c - 8) + ' ' + (y - 13) + 'v26M' + (c + 8) + ' ' + (y - 13) + 'v26' + (e.t === 'nf' ? 'M' + (c - 11) + ' ' + (y + 12) + 'L' + (c + 11) + ' ' + (y - 12) : '') + '" stroke="' + cc + '" stroke-width="' + (at ? 4 : 3) + '" fill="none"/>';
    return caixa(e, x, y, WC, 48, 22, rot(e, c, y) + d, PECA[e.t] + ' ' + (e.g || 'sem endereço'));
  }
  function serie(S, x, y, p) { var h = '', x0 = x; S.forEach(function (e, i) { h += fio(x, y, x + G, y, p); h += '\u0001' + i + ',' + (x + G / 2) + ';'; x += G; var m = med(e); h += el(e, x, y, S, p); x += m.w; p = e._o; }); h += fio(x, y, x + G, y, p); var hv = ''; h = h.replace(/\u0001(\d+),([\d.]+);/g, function (_, i, xx) { hv += vao(+xx, y, { k: 'v', S: S, i: +i }); return ''; }); hv += vao(x + G / 2, y, { k: 'v', S: S, i: S.length }); return { h: h + hv, x: x + G, p: p }; }
  function bob(b, x, y) { var c = x + WC / 2, v = ED.run && b._v, k = ED.run ? (v ? VD : AZ) : NV; return caixa(b, x, y, WC, 48, 22, rot(b, c, y) + fio(x, y, c - 15, y, b._i) + '<path d="M' + (c - 9) + ' ' + (y - 14) + 'q-13 14 0 28M' + (c + 9) + ' ' + (y - 14) + 'q13 14 0 28" fill="none" stroke="' + k + '" stroke-width="' + (v ? 4 : 3) + '"/>' + (b.t === 'bob' ? '' : '<text x="' + c + '" y="' + (y + 6) + '" class="nb">' + (b.t === 'set' ? 'S' : 'R') + '</text>') + fio(c + 15, y, x + WC, y, b._i), PECA[b.t] + ' ' + (b.g || 'sem endereço')); }
  function vazia(O, x, y) { var c = x + WC / 2, i = reg({ k: 'v', O: O, i: 0 }), s = ED.sel, on = s && s.k === 'v' && s.O === O, ar = ED.arma && saida(ED.arma); return '<g class="vao sa' + (on ? ' on' : '') + (ar ? ' ar' : '') + '" data-i="' + i + '" role="button" tabindex="0" aria-label="Colocar bobina aqui"><rect x="' + (x - 4) + '" y="' + (y - 26) + '" width="70" height="52" fill="transparent"/><path d="M' + x + ' ' + y + 'h13M' + (c - 9) + ' ' + (y - 14) + 'q-13 14 0 28M' + (c + 9) + ' ' + (y - 14) + 'q13 14 0 28" class="gh"/><path d="M' + (c - 5) + ' ' + y + 'h10M' + c + ' ' + (y - 5) + 'v10"/></g>'; }
  function rede(R, n) {
    var m = medS(R.s), y = m.up + 6, r = serie(R.s, 12, y, true), x = r.x, h = r.h, D = R.d || [], gx = D.map(function (l) { for (var a = 14, j = 0; j < l.i; j++) a += G + med(R.s[j]).w; return a; });
    D.forEach(function (l, i) { x = Math.max(x, gx[i] + medS(l.s).w); }); if (x > r.x) h += fio(r.x, y, x, y, R._o); var alt = y + m.dn, no = Math.max(1, R.o.length), mais = !ED.run && ED.arma && saida(ED.arma) && R.o.length && R.o.length < 3;
    R.o.forEach(function (b, i) { var yy = y + i * 72; if (i) h += fio(x, yy - 72, x, yy, R._o); h += bob(b, x, yy); });
    if (!R.o.length && !ED.run) h += vazia(R.o, x, y);
    if (mais) { var ym = y + no * 72 - 14; h += fio(x, ym - 58, x, ym) + vao(x + 20, ym, { k: 'v', O: R.o, i: R.o.length }); no += .6; }
    alt = Math.max(alt, y + (no - 1) * 72 + 28) + 4; 
    D.forEach(function (l, i) { var ml = medS(l.s), yl = alt + ml.up + 2, q = serie(l.s, gx[i], yl, l._i); h += fio(gx[i], ant0(i), gx[i], yl, l._i) + q.h + (l.o.length || ED.run ? fio(q.x, yl, x, yl, l._o) : ''); l.o.forEach(function (b) { h += bob(b, x, yl); }); l._y = yl; alt = yl + Math.max(ml.dn, 28) + 4; });
    function ant0(i) { return i && D[i - 1].i === D[i].i ? D[i - 1]._y : y; }
    var w = x + WC + 14;
    h = '<path d="M12 4V' + alt + '" stroke="' + (ED.run ? VD : NV) + '" stroke-width="4"/>' + h;
    return '<svg viewBox="0 0 ' + w + ' ' + alt + '" style="width:' + Math.round(w * Math.max(.84, Math.min(innerWidth > 1100 && innerHeight > 720 ? 1.35 : 1, (cxR.clientWidth - 18) / w))) + 'px" fill="none" role="group" aria-label="Rede ' + n + '">' + h + '</svg>';
  }
  ED.desenha = function (est) {
    E = est; mapa = []; if (!ED.P) return;
    var h = ED.P.redes.map(function (R, i) { var ab = !R.f; return '<section class="rd' + (ab ? '' : ' fe') + '"><button type="button" class="rh" data-r="' + i + '" aria-expanded="' + ab + '"><i></i><b>Rede ' + (i + 1) + '</b><span>' + (R.t || '') + '</span>' + (ED.run && L.outs(R).length ? '<em class="' + (L.outs(R).some(function (b) { return b._v; }) ? 'li' : '') + '"></em>' : '') + '</button>' + (ab ? '<div class="rs">' + rede(R, i + 1) + '</div>' : '') + '</section>'; }).join('');
    if (ED.livre && !ED.run) h += '<button type="button" class="mr" data-m="1">+ Nova rede</button>';
    if (h !== ultR) { var a = document.activeElement, k = a && cxR.contains(a) && a.getAttribute('data-i'), rol = [].map.call(cxR.querySelectorAll('.rs'), function (q) { return q.scrollLeft; }); ultR = h; cxR.innerHTML = h; [].forEach.call(cxR.querySelectorAll('.rs'), function (q, i) { q.scrollLeft = rol[i] || 0; }); if (k) { var f = cxR.querySelector('[data-i="' + k + '"]'); if (f && f.focus) f.focus({ preventScroll: true }); } }
    painel(); cxP.classList.toggle('mon', ED.run);
  };
  /* deixa a peça escolhida (ou a última rede) à vista na lista, sem mexer na página */
  ED.mostra = function () { var a = cxR.querySelector('.el.on,.vao.on') || cxR.querySelector('.rd:not(.fe):last-of-type .rs') || cxR.lastElementChild; if (!a || cxR.scrollHeight <= cxR.clientHeight + 2) return; var r = a.getBoundingClientRect(), c = cxR.getBoundingClientRect(); if (r.bottom > c.bottom) cxR.scrollTop += r.bottom - c.bottom + 8; else if (r.top < c.top) cxR.scrollTop -= c.top - r.top + 8; };
  /* ---------- painel de baixo: peças ou opções da peça escolhida ---------- */
  function ch(k, t, on, cl) { return '<button type="button" class="ch' + (on ? ' on' : '') + (cl ? ' ' + cl : '') + (ED.pisca === k ? ' pi' : '') + '" data-k="' + k + '">' + t + '</button>'; }
  function painel() {
    var h = '', s = ED.sel;
    if (ED.run) h = '<p class="lg"><span><i class="v"></i>passa energia</span><span><i class="a"></i>não passa</span></p>';
    else if (s && s.k === 'e') {
      var e = s.e, ct = e.t === 'na' || e.t === 'nf';
      if (e.t === 'ton' || e.t === 'tof') h = '<p>Tempo do ' + e.t.toUpperCase() + ' (PT)</p><div>' + [.5, 1, 2, 3, 5].map(function (v) { return ch('pt:' + v, (v + '').replace('.', ',') + ' s', e.pt === v); }).join('') + '</div>';
      else if (e.t === 'ctu') h = '<p>Contar até (PV)</p><div>' + [2, 3, 5, 10].map(function (v) { return ch('pv:' + v, v, e.pv === v); }).join('') + '</div><p>Zerar com (R)</p><div>' + ED.tags.filter(function (t) { return t !== 'Verde'; }).map(function (t) { return ch('t:' + t, t, e.g === t); }).join('') + '</div>';
      else h = '<p>' + PECA[e.t] + (ct ? ' de quem?' : ': liga o quê?') + '</p><div>' + ED.tags.filter(function (t) { return ct || !/I/.test(L.TAGS[t]); }).map(function (t) { return ch('t:' + t, t + '<small>' + L.TAGS[t] + '</small>', e.g === t); }).join('') + '</div>';
      h += '<div class="ac">' + (ct && ED.pal.indexOf('nf') >= 0 ? ch('troca', e.t === 'na' ? 'Trocar para NF' : 'Trocar para NA') : '') + (ct && ED.pal.indexOf('ramo') >= 0 ? ch('p:ramo', 'Colocar em paralelo') : '') + ch('apaga', 'Apagar', 0, 'ap') + ch('ok', 'Pronto', 0, 'pr') + '</div>';
    } else h = '<div class="pc' + (ED.pal.length > 6 ? ' td' : '') + '">' + ED.pal.map(function (t) { return ch('p:' + t, '<svg viewBox="0 0 42 28" aria-hidden="true">' + IC[t] + '</svg><small>' + PECA[t] + (t === 'na' ? '<u>passa com 1</u>' : t === 'nf' ? '<u>passa com 0</u>' : t === 'set' ? '<u>liga e fica</u>' : t === 'rst' ? '<u>desliga</u>' : t === 'ramo' ? '<u>selo</u>' : t === 'linha' ? '<u>para baixo</u>' : t === 'sobe' ? '<u>para cima</u>' : '') + '</small>', ED.arma === t); }).join('') + (hist.length ? ch('desfaz', '<svg viewBox="0 0 42 28" aria-hidden="true"><path d="M14 5 7 12l7 7M7 12h18a7 7 0 0 1 0 14"/></svg><small>Desfazer</small>') : '') + '</div>';
    if (!ED.run && s && s.k === 'v' && s.S && !s.S.length && dono(s.S)) h += '<div class="ac">' + ch('tira', 'Tirar o paralelo', 0, 'ap') + '</div>';
    if (!ED.run && s && s.k === 'v' && linhaDe(s.S || s.O)) h += '<div class="ac">' + ch('tiral', 'Tirar a linha', 0, 'ap') + '</div>';
    if (h !== ultP) { var a = document.activeElement, k = a && cxP.contains(a) && a.getAttribute('data-k'); ultP = h; cxP.innerHTML = h; if (k) { var f = [].filter.call(cxP.querySelectorAll('.ch'), function (b) { return b.getAttribute('data-k') === k; })[0] || cxP.querySelector('.ch'); if (f) f.focus({ preventScroll: true }); } }
  }
  /* ---------- edição ---------- */
  function guarda() { hist.push(L.texto(ED.P)); if (hist.length > 60) hist.shift(); }
  function nome(p) { var u = {}, i = 1; L.cada(ED.P, function (e) { if (e.n) u[e.n] = 1; }); while (u[p + i]) i++; return p + i; }
  function cria(t) { return t === 'ctu' ? { t: t, n: nome('C'), pv: 3, g: null } : t === 'ton' || t === 'tof' ? { t: t, n: nome('T'), pt: 1 } : { t: t, g: null }; }
  /* linhas puxadas para baixo na mesma rede */
  function topo(S) { return S && ED.P.redes.filter(function (R) { return R.s === S; })[0]; }
  function linhaDe(S) { var r = null; ED.P.redes.forEach(function (R) { (R.d || []).forEach(function (l) { if (l.s === S || l.o === S) r = [l, R]; }); }); return r; }
  function aj(S, i, rem, add) { var R = topo(S); if (R) (R.d || []).forEach(function (l) { if (l.i > i) l.i = l.i >= i + rem ? l.i + add - rem : i + add; }); }
  function nega(o) { ED.arma = null; ED.ruimT = ''; ED.ruim = o; clearTimeout(nega.t); nega.t = setTimeout(function () { ED.ruim = null; muda(); }, 2600); }
  /* a ponta da linha de baixo sobe reto e fecha em paralelo com o que está em cima dela */
  function sobe(o) {
    var q = o && linhaDe(o.S || o.O), t = [], l, R; if (!q) { ED.P.redes.forEach(function (N) { (N.d || []).forEach(function (a) { if (!a.o.length) t.push([a, N]); }); }); if (t.length === 1) q = t[0]; }
    if (!q || q[0].o.length || q[0].i >= q[1].s.length) { nega(o || {}); ED.ruimT = q ? (q[0].o.length ? 'bob' : 'nada') : 'sem'; return; }
    l = q[0]; R = q[1]; guarda(); R.d.splice(R.d.indexOf(l), 1); var i = l.i, n = 0, a = 0, b = medS(l.s).w - G, u = R.s[i], v = !l.s.length;
    do { a += G + med(R.s[i + n]).w; n++; } while (a < b && i + n < R.s.length);
    if (n === 1 && u.t === 'par' && u.r.length < 4) u.r.push(l.s); else { aj(R.s, i, n, 1); R.s.splice(i, n, { t: 'par', r: [R.s.slice(i, i + n), l.s] }); }
    ED.arma = null; ED.sel = v ? { k: 'v', S: l.s, i: 0 } : null;
  }
  function puxa(o) { var R = topo(o.S), i = o.i, q = R ? null : linhaDe(o.S), x = o.S, d; if (q) { R = q[1]; i = q[0].i; } else while (!R && x && (d = dono(x))) { i = d[1].indexOf(d[0]) + (o.i && o.i === o.S.length ? 1 : 0); x = d[1]; R = topo(x); if (!R && (q = linhaDe(x))) { R = q[1]; i = q[0].i; } } if (!R || !R.s.length || (R.d || []).length > 2) return nega(o); guarda(); var l = { i: i, s: [], o: [] }; R.d = R.d || []; R.d.push(l); R.d.sort(function (a, b) { return b.i - a.i; }); ED.arma = null; ED.sel = { k: 'v', S: l.s, i: 0 }; }
  function selo(o) { var S = o.S, j = o.i < S.length ? o.i : o.i - 1, e = S && S[j]; if (!e) return nega(o); if (e.t === 'par') { if (e.r.length > 2) return nega(o); guarda(); var n = []; e.r.push(n); ED.arma = null; ED.sel = { k: 'v', S: n, i: 0 }; } else if (!ramo(e)) nega(o); }
  function poe(t, o) { guarda(); var e = cria(t); if (o.S) aj(o.S, o.i, 0, 1); (o.O || o.S).splice(o.i, 0, e); ED.arma = null; ED.sel = { k: 'e', e: e }; }
  function vaos() { var r = []; ED.P.redes.forEach(function (R) { if (R.f) return; r.push({ k: 'v', O: R.o, i: R.o.length }); var s = function (S) { for (var i = 0; i <= S.length; i++) r.push({ k: 'v', S: S, i: i }); S.forEach(function (e) { if (e.t === 'par') e.r.forEach(s); }); }; s(R.s); (R.d || []).forEach(function (l) { r.push({ k: 'v', O: l.o, i: l.o.length }); s(l.s); }); }); return r; }
  function acha(e, f) { var r = null; ED.P.redes.forEach(function (R) { var s = function (S, pai, avo) { var i = S.indexOf(e); if (i >= 0) r = [S, i, pai, avo, R]; S.forEach(function (q) { if (q.t === 'par') q.r.forEach(function (B) { s(B, q, S); }); }); }; s(R.s, null, null); [R.o].concat((R.d || []).map(function (l) { s(l.s, null, null); return l.o; })).forEach(function (O) { var j = O.indexOf(e); if (j >= 0) r = [O, j, null, null, R]; }); }); if (r) f.apply(null, r); }
  function ramo(e) { var ok = false; acha(e, function (S, i, pai) { var n = []; if (pai && S.length === 1) { if (pai.r.length > 2) return; guarda(); pai.r.push(n); } else { guarda(); S.splice(i, 1, { t: 'par', r: [[e], n] }); } ok = true; ED.sel = { k: 'v', S: n, i: 0 }; }); ED.arma = null; return ok; }
  function limpa(S, pai, avo) { if (!pai || S.length) return; pai.r.splice(pai.r.indexOf(S), 1); if (pai.r.length === 1) { aj(avo, avo.indexOf(pai), 1, pai.r[0].length); var a = [avo, avo.indexOf(pai), 1].concat(pai.r[0]); avo.splice.apply(avo, a.slice(1)); } }
  function dono(B) { var r = null; ED.P.redes.forEach(function (R) { var s = function (S) { S.forEach(function (q) { if (q.t === 'par') q.r.forEach(function (x) { if (x === B) r = [q, S]; else s(x); }); }); }; s(R.s); (R.d || []).forEach(function (l) { s(l.s); }); }); return r; }
  function apaga(e) { guarda(); acha(e, function (S, i, pai, avo) { aj(S, i, 1, 0); S.splice(i, 1); limpa(S, pai, avo); }); ED.sel = null; }
  function clicaP(k) {
    var s = ED.sel, e = s && s.k === 'e' && s.e, q = k.split(':'), v = q[1];
    if (k === 'desfaz') { ED.P = JSON.parse(hist.pop()); ED.sel = ED.arma = null; }
    else if (k === 'tira') { guarda(); e = dono(s.S); limpa(s.S, e[0], e[1]); ED.sel = null; }
    else if (k === 'tiral') { guarda(); e = linhaDe(s.S || s.O); e[1].d.splice(e[1].d.indexOf(e[0]), 1); ED.sel = null; }
    else if (k === 'ok') ED.sel = null; else if (k === 'apaga') apaga(e); else if (k === 'troca') { guarda(); e.t = e.t === 'na' ? 'nf' : 'na'; }
    else if (q[0] === 'pt') { guarda(); e.pt = +v; ED.sel = null; } else if (q[0] === 'pv') { guarda(); e.pv = +v; }
    else if (q[0] === 't') { guarda(); if (e.t === 'ctu' && e.g === v) e.g = null; else e.g = v; ED.sel = null; }
    else if (v === 'sobe') sobe(s && s.k === 'v' ? s : null);
    else if (v === 'ramo' || v === 'linha') { if (e && v === 'ramo') ramo(e); else if (s && s.k === 'v' && s.S) (v === 'ramo' ? selo : puxa)(s); else { ED.arma = ED.arma === v ? null : v; ED.sel = null; } }
    else { var ok = s && s.k === 'v' && !!s.O === saida(v), l = vaos().filter(function (o) { return !!o.O === saida(v) && !(o.O && o.O.length); }); if (!ok && saida(v) && s && s.k === 'v' && s.S) { var fO = topo(s.S) || (linhaDe(s.S) || [])[0]; if (fO && !fO.o.length) { s = { k: 'v', O: fO.o, i: 0 }; ok = true; } } if (ok) poe(v, s); else if (l.length === 1 && !(saida(v) && ED.livre && ED.P.redes.length > 1)) poe(v, l[0]); else { ED.arma = ED.arma === v ? null : v; ED.sel = null; } }
    ED.som && ED.som(); ED.desenha(E); muda(); ED.mostra();
  }
  function clicaR(o) {
    if (ED.run) { muda('run'); return; }
    var li = ED.arma && saida(ED.arma) && o.S && linhaDe(o.S);
    if (li && !li[0].o.length) poe(ED.arma, { k: 'v', O: li[0].o, i: 0 });
    else if (o.k === 'e') { if (ED.arma === 'ramo' && (o.e.t === 'na' || o.e.t === 'nf')) ramo(o.e); else { ED.arma = null; ED.sel = ED.sel && ED.sel.e === o.e ? null : o; } }
    else if ((ED.arma === 'ramo' || ED.arma === 'linha') && o.S) (ED.arma === 'ramo' ? selo : puxa)(o);
    else if (ED.arma && ED.arma !== 'ramo' && ED.arma !== 'linha' && saida(ED.arma) === !!o.O) poe(ED.arma, o); else { ED.arma = null; ED.sel = o; }
    ED.som && ED.som(); ED.desenha(E); muda(); ED.mostra();
  }
  ED.carrega = function (P, pal, tags, livre) { ED.P = P; ED.pal = pal; ED.tags = tags; ED.livre = !!livre; ED.run = false; ED.sel = ED.arma = null; hist = []; ultR = ultP = ''; ED.desenha(null); };
  ED.monta = function (r, p, f) {
    cxR = r; cxP = p; muda = f;
    r.addEventListener('click', function (v) {
      var b = v.target.closest('[data-r],[data-m],[data-i]'); if (!b) { if (!ED.run && (ED.sel || ED.arma)) { ED.sel = ED.arma = null; ED.desenha(E); muda(); } return; }
      if (b.dataset.m) { guarda(); ED.P.redes.push({ t: '', s: [], o: [] }); ED.desenha(E); return; }
      if (b.dataset.r) { var R = ED.P.redes[b.dataset.r]; R.f = !R.f; ED.sel = null; ED.desenha(E); return; }
      clicaR(mapa[+b.getAttribute('data-i')]);
    });
    r.addEventListener('keydown', function (v) { var g = v.target.closest('[data-i]'); if (g && (v.key === 'Enter' || v.key === ' ')) { v.preventDefault(); clicaR(mapa[+g.getAttribute('data-i')]); } });
    p.addEventListener('click', function (v) { var b = v.target.closest('[data-k]'); if (b) clicaP(b.dataset.k); });
    document.addEventListener('keydown', function (v) { if ((v.key === 'Delete' || v.key === 'Backspace') && !ED.run && ED.sel && ED.sel.k === 'e') { v.preventDefault(); clicaP('apaga'); } });
  };
})();
