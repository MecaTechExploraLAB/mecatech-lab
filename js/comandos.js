/* MecaTech LAB: Comandos elétricos.
   Estante de componentes + página de cada componente, com duas abas: Aula (lousa passo a passo) e Bancada (experimentos e desafios).
   Cada módulo se registra com CMD.reg({...}) e fornece:
   id, nome, titulo, sub, cenas[], CH[], cert, explica, aula:{passos:[{t,d,cena,acoes[]}]}, sig(), draw(cena), acoes(cena), status(cena),
   act(a), reset(), enter(cena) e, se quiser, bind(stage, refresh), swallow(), vb(cena).
   O desenho só é refeito em eventos (nunca em laço): isso mantém os toques confiáveis no celular. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, F = function (s) { return MTA.fmt(s); };
  /* ---------- peças de desenho (SVG) compartilhadas ---------- */
  function el(t, a, x) { return '<' + t + ' ' + Object.keys(a || {}).map(function (k) { return k + '="' + a[k] + '"'; }).join(' ') + '>' + (x || '') + '</' + t + '>'; }
  function T(x, y, s, c, a, an) { return el('text', { x: x, y: y, fill: c || '#e6edf7', 'font-size': Math.round((a || 16) * 1.3), 'font-family': 'Chakra Petch,Arial,sans-serif', 'text-anchor': an || 'middle' }, s); }
  function T2(x, y, s, c, a, an) { return el('text', { x: x, y: y, fill: c || '#e6edf7', 'font-size': Math.max(18, Math.round((a || 16) * 1.6)), 'font-family': 'Chakra Petch,Arial,sans-serif', 'text-anchor': an || 'middle' }, s); }
  function fio(d, on) { return el('path', { d: d, stroke: on ? '#ffd23f' : '#9fb2d0', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }) + (on ? el('path', { d: d, stroke: '#fff7cc', 'stroke-width': 3, fill: 'none', 'class': 'corrente', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }) : ''); }
  var S = {
    el: el, T: T, T2: T2, fio: fio,
    grp: function (cap, h) { return '<div class="grp"><span class="cap">' + cap + '</span><div class="row">' + h + '</div></div>'; },
    f1: function (v) { return (v < 0 ? '−' : '+') + Math.abs(v).toFixed(1).replace('.', ',') + ' V'; },
    n1: function (v) { return v.toFixed(1).replace('.', ','); },
    gsym: function (x, y, cor) { return '<g stroke="' + cor + '" stroke-width="3" fill="none" stroke-linecap="round"><path d="M' + x + ' ' + y + 'v18"/><path d="M' + (x - 18) + ' ' + (y + 18) + 'h36"/><path d="M' + (x - 11) + ' ' + (y + 26) + 'h22"/><path d="M' + (x - 5) + ' ' + (y + 34) + 'h10"/></g>'; },
    led: function (x, y, on) { var c = on ? '#ffd23f' : '#51607a'; return (on ? el('circle', { cx: x, cy: y + 40, r: 46, fill: '#ffd23f', opacity: .22 }) : '') + '<g stroke="' + c + '" stroke-width="3" fill="' + (on ? '#ffd23f' : 'none') + '" stroke-linejoin="round"><path d="M' + (x - 22) + ' ' + (y + 14) + 'h44l-22 38z"/><path d="M' + (x - 22) + ' ' + (y + 56) + 'h44" fill="none"/></g>'; },
    resistor: function (x, y) { return '<path d="M' + x + ' ' + y + 'h14l8-14 14 28 14-28 14 28 14-28 14 28 8-14h14" stroke="#9fb2d0" stroke-width="3" fill="none" stroke-linejoin="round"/>'; },
    bateria: function (x, y) { return el('rect', { x: x - 34, y: y, width: 68, height: 150, rx: 8, fill: '#13203F', stroke: '#2d4a7a', 'stroke-width': 2 }) + T(x, y + 60, '9 V', '#e6edf7', 22) + T(x, y + 88, 'PILHA', '#7e92b8', 12) + T(x + 22, y + 22, '+', '#ff8a8a', 22) + T(x + 22, y + 138, '−', '#7ec8ff', 26); }
  };
  /* ---------- catálogo (estante) ---------- */
  var IC = {
    gnd: '<path d="M24 8v14M10 22h28M16 30h16M21 38h6"/>',
    disjuntor: '<rect x="12" y="6" width="24" height="36" rx="4"/><rect x="19" y="22" width="10" height="12" rx="2"/><path d="M24 6V2M24 42v4"/>',
    fusivel: '<rect x="8" y="17" width="32" height="14" rx="3"/><path d="M2 24h6M40 24h6M14 24h20"/>',
    termico: '<rect x="8" y="8" width="32" height="32" rx="4"/><path d="M14 30q5-14 10 0t10 0"/><path d="M16 8V3M32 8V3"/>',
    botoeira: '<rect x="12" y="26" width="24" height="14" rx="3"/><rect x="16" y="14" width="16" height="12" rx="6"/><path d="M24 14V8"/>',
    seletora: '<circle cx="24" cy="26" r="14"/><path d="M24 26l7-9"/><path d="M8 8l4 4M40 8l-4 4M24 4v5"/>',
    emergencia: '<circle cx="24" cy="20" r="13"/><rect x="14" y="34" width="20" height="8" rx="2"/><path d="M18 14l12 12M30 14L18 26"/>',
    contatora: '<rect x="6" y="6" width="36" height="36" rx="4"/><rect x="26" y="14" width="10" height="20" rx="2"/><path d="M13 12v8M13 28v8M13 20l5 8"/>',
    rele: '<rect x="8" y="12" width="32" height="24" rx="4"/><rect x="13" y="18" width="9" height="12" rx="1"/><path d="M28 18v12M28 24l6-5"/>',
    temporizador: '<circle cx="24" cy="26" r="15"/><path d="M24 26V16M24 26l7 4M20 6h8"/>',
    sinaleiro: '<circle cx="24" cy="24" r="14"/><path d="M14 14l20 20M34 14L14 34"/>'
  };
  var CAT = [
    { g: 'Base', i: [['gnd', 'GND', 'O que fecha toda linha: retorno e referência.']] },
    { g: 'Proteção', i: [['disjuntor', 'Disjuntor', 'Protege a fiação contra sobrecarga e curto.'], ['fusivel', 'Fusível', 'O elo que queima para proteger o circuito.'], ['termico', 'Relé térmico', 'Protege o motor contra sobrecarga.']] },
    { g: 'Comando', i: [['botoeira', 'Botoeira', 'Liga e desliga: contatos NA e NF.'], ['seletora', 'Seletora e fim de curso', 'Escolhe o modo e avisa o limite do movimento.'], ['emergencia', 'Botão de emergência', 'Para tudo na hora.']] },
    { g: 'Acionamento', i: [['contatora', 'Contatora', 'Chave comandada por bobina.'], ['rele', 'Relé de interface', 'Liga cargas pequenas e isola o comando.'], ['temporizador', 'Relé temporizador', 'Liga ou desliga depois de um tempo.']] },
    { g: 'Sinalização', i: [['sinaleiro', 'Sinaleiro', 'Mostra o estado da máquina.']] }
  ];
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function estanteHTML() {
    var h = '';
    CAT.forEach(function (g) {
      h += '<h2 class="gt">' + g.g + '</h2><div class="grade">';
      g.i.forEach(function (x) {
        var m = BY[x[0]], ic = '<span class="ic" aria-hidden="true"><svg viewBox="0 0 48 48" width="44" height="44" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">' + (IC[x[0]] || '') + '</svg></span>';
        var tx = '<span class="nm">' + esc(x[1]) + '</span><span class="ds">' + esc(x[2]) + '</span>';
        if (m) h += '<a class="comp" href="#' + x[0] + '">' + ic + tx + '<span class="bd on">' + (tudoFeito(m) ? 'Concluído ✓' : 'Disponível') + '</span></a>';
        else h += '<div class="comp soon" aria-disabled="true">' + ic + tx + '<span class="bd">Em breve</span></div>';
      });
      h += '</div>';
    });
    h += '<div class="comp livre soon" aria-disabled="true"><span class="nm">Bancada livre</span><span class="ds">Escolha vários componentes, ligue os fios e monte o circuito completo: partida direta, selo, intertravamento.</span><span class="bd">Em breve</span></div>';
    return h;
  }
  /* ---------- módulos ---------- */
  var MODS = [], BY = {}, M = null, sig = '', chSig = '', coachTxt = '', started = false, ai = 0;
  function refreshFor(m) { return function () { if (M === m) atualizar(); }; }
  function setT(e, v) { if (e.textContent !== v) e.textContent = v; }
  function coach() { }
  function tudoFeito(m) { return m._p.done.every(Boolean); }
  function draw() {
    var s = M.id + '|' + M.cena + '|' + M.sig();
    if (s === sig) return; sig = s;
    var vb = M.vb ? M.vb(M.cena) : '0 0 800 440', sg = $('stage'); if (sg.getAttribute('viewBox') !== vb) sg.setAttribute('viewBox', vb);
    sg.innerHTML = M.draw(M.cena);
    $('acoes').innerHTML = M.acoes(M.cena);
    document.querySelectorAll('#cenas button').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.cena === M.cena)); });
    if (M.after) M.after();
  }
  function atualizar() { if (!M) return; draw(); if (M._modo === 'aula') return; setT($('status'), M.status(M.cena)); challenge(); }
  function chips() {
    var p = M._p, sg = M.id + '|' + p.free + '|' + p.ch + '|' + p.done.join(''); if (sg === chSig) return; chSig = sg;
    var b = $('cChips'); b.innerHTML = ''; b.style.display = p.free ? 'none' : '';
    M.CH.forEach(function (x, i) {
      var e = document.createElement('button'); e.type = 'button'; e.className = 'btn' + (p.done[i] ? ' ok' : ''); e.textContent = i + 1;
      e.setAttribute('aria-label', 'Desafio ' + (i + 1)); if (i === p.ch) e.setAttribute('aria-current', 'true');
      e.onclick = function () { pick(i); }; b.appendChild(e);
    });
  }
  function challenge() {
    var p = M._p, c = M.CH[p.ch], n = M.CH.length;
    if (!p.free && !p.done[p.ch] && c.ok()) p.done[p.ch] = 1;
    setT($('cBadge'), p.free ? 'Modo livre' : 'Desafio ' + (p.ch + 1) + '/' + n + (p.done[p.ch] ? ' ✓' : ''));
    var cn = 'badge' + (p.free || p.done[p.ch] ? ' ok' : ''); if ($('cBadge').className !== cn) $('cBadge').className = cn;
    setT($('cText'), p.free ? M.livre : c.t + ' ' + c.d);
    $('cNext').style.display = p.free ? 'none' : ''; $('cHint').style.display = p.free ? 'none' : '';
    $('cFree').setAttribute('aria-pressed', String(p.free)); $('cDes').setAttribute('aria-pressed', String(!p.free));
    setT($('hint'), c.h); chips();
    if (!p.free && p.done[p.ch] && !p.ann[p.ch]) { p.ann[p.ch] = 1; coach(F('Muito bem, {n}! Desafio ' + (p.ch + 1) + ' concluído.')); }
    var todos = tudoFeito(M); $('cCert').style.display = todos ? '' : 'none';
    if (todos && !p.cert && !p.free) { p.cert = true; (function (mm) { setTimeout(function () { cert(mm); }, 600); })(M); }
  }
  function cert(m) { m = m || M; MTA.certificado({ titulo: m.cert.titulo, texto: m.cert.texto }); }
  function irCena(n) { M.cena = n; if (M.enter) M.enter(n); atualizar(); }
  function pick(i) { var p = M._p; p.ch = i; $('hint').style.display = 'none'; M.cena = M.CH[i].cena; if (M.enter) M.enter(M.cena); coach(F('{n}, próxima etapa: ' + M.CH[i].t)); atualizar(); }
  /* ---------- aula (lousa) ---------- */
  function aplica(p) { if (p.cena && p.cena !== M.cena) { M.cena = p.cena; if (M.enter) M.enter(p.cena); } (p.acoes || []).forEach(function (a) { M.act(a); }); }
  function lousa() {
    var P = M.aula.passos, p = P[ai], last = ai === P.length - 1, d = '';
    for (var k = 0; k < P.length; k++) d += '<i' + (k === ai ? ' class="on"' : k < ai ? ' class="ok"' : '') + '></i>';
    $('lousa').innerHTML = '<div class="lh"><span>' + esc(M.nome) + '</span><span class="pts" aria-label="Passo ' + (ai + 1) + ' de ' + P.length + '">' + d + '</span></div><h2 class="lt">' + esc(p.t) + '</h2><p class="lf">' + p.d + '</p>';
    $('aulaPrev').disabled = ai === 0; $('aulaNext').style.display = last ? 'none' : ''; $('aulaFim').style.display = last ? '' : 'none';
  }
  function aulaIr(i, inc) {
    var P = M.aula.passos; i = Math.max(0, Math.min(P.length - 1, i));
    if (!inc) { M.reset(); M.cena = 1; if (M.enter) M.enter(1); for (var k = 0; k <= i; k++) aplica(P[k]); } else aplica(P[i]);
    ai = i; sig = ''; lousa(); atualizar();
  }
  function setModo(modo) {
    M._modo = modo; $('vComp').className = modo; sig = ''; chSig = '';
    document.querySelectorAll('#abas button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.modo === modo)); });
    M.reset(); M.cena = 1; if (M.enter) M.enter(1);
    var cs = $('cenas'); cs.innerHTML = '';
    M.cenas.forEach(function (nm, i) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn sm'; b.setAttribute('data-cena', i + 1); b.setAttribute('aria-pressed', String(i === 0)); b.textContent = nm; cs.appendChild(b); });
    $('hint').style.display = 'none';
    if (modo === 'aula') { aulaIr(0, false); }
    else { coach(F(M.coach || '{n}, siga os desafios abaixo ou use o modo livre.')); atualizar(); }
  }
  /* ---------- telas ---------- */
  function mostrarEstante() {
    M = null; window.__mtLab = undefined;
    $('vComp').hidden = true; $('vEstante').hidden = false; $('estante').innerHTML = estanteHTML();
    document.title = 'Comandos elétricos: disjuntor, GND e contatora | MecaTech LAB';
  }
  function abrir(id) {
    M = BY[id]; $('vEstante').hidden = true; $('vComp').hidden = false;
    $('mTitulo').textContent = M.h1 || M.nome;
    document.title = M.titulo + ' | Comandos elétricos | MecaTech LAB';
    $('explT').textContent = M.explicaT || ('Entenda: ' + M.nome); $('explB').innerHTML = M.explica;
    window.__mtLab = 'Comandos: ' + M.nome;
    setModo('aula'); window.scrollTo(0, 0);
  }
  function route() { var id = location.hash.slice(1); if (BY[id]) abrir(id); else mostrarEstante(); }
  window.CMD = {
    s: S, get cur() { return M; },
    reg: function (m) { m.cena = m.cena || 1; m._p = { ch: 0, free: false, done: m.CH.map(function () { return 0; }), ann: m.CH.map(function () { return 0; }), cert: false }; MODS.push(m); BY[m.id] = m; },
    start: function () {
      if (started) return; started = true;
      var stage = $('stage');
      MODS.forEach(function (m) { if (m.bind) m.bind(stage, refreshFor(m)); });
      $('abas').addEventListener('click', function (e) { var b = e.target.closest('button[data-modo]'); if (b && M && M._modo !== b.dataset.modo) setModo(b.dataset.modo); });
      $('aulaPrev').onclick = function () { aulaIr(ai - 1, false); };
      $('aulaNext').onclick = function () { aulaIr(ai + 1, true); };
      $('aulaFim').onclick = function () { setModo('bancada'); window.scrollTo(0, 0); };
      $('cenas').onclick = function (e) { var b = e.target.closest('button'); if (b && M) irCena(+b.dataset.cena); };
      $('rst').onclick = function () { M.reset(); sig = ''; atualizar(); coach(F('{n}, laboratório reiniciado.')); };
      $('cHint').onclick = function () { var h = $('hint'); h.style.display = h.style.display === 'block' ? 'none' : 'block'; };
      $('cNext').onclick = function () { pick((M._p.ch + 1) % M.CH.length); };
      var modo = function (v) { var p = M._p; if (p.free === v) return; p.free = v; $('hint').style.display = 'none'; atualizar(); coach(v ? F('{n}, modo livre ativado. Experimente à vontade.') : F('{n}, de volta aos desafios.')); };
      $('cFree').onclick = function () { modo(true); }; $('cDes').onclick = function () { modo(false); }; $('cCert').onclick = function () { cert(); };
      document.addEventListener('click', function (e) {
        if (!M || M._modo !== 'bancada') return;
        var t = e.target.closest && e.target.closest('[data-act]');
        if (!t || !(stage.contains(t) || $('acoes').contains(t))) return;
        if (M.swallow && M.swallow()) return;
        M.act(t.getAttribute('data-act')); atualizar();
      });
      stage.addEventListener('keydown', function (e) { if (!M || M._modo !== 'bancada') return; if (e.key !== 'Enter' && e.key !== ' ') return; var t = e.target.closest('[data-act]'); if (t) { e.preventDefault(); M.act(t.getAttribute('data-act')); atualizar(); } });
      window.addEventListener('hashchange', route);
      route();
    }
  };
})();
