/* MecaTech LAB: Comandos elétricos.
   Motor comum dos módulos (disjuntor, GND, contatora...). Cada módulo se registra com CMD.reg({...}) e fornece:
   id, nome, titulo, sub, cenas[], CH[], cert, explica, sig(), draw(cena), acoes(cena), status(cena), act(a), reset(), enter(cena) e, se quiser, bind(stage, refresh), swallow().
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
    f1: function (v) { return (v < 0 ? '−' : '+') + Math.abs(v).toFixed(1).replace('.', ',') + ' V'; },
    n1: function (v) { return v.toFixed(1).replace('.', ','); },
    gsym: function (x, y, cor) { return '<g stroke="' + cor + '" stroke-width="3" fill="none" stroke-linecap="round"><path d="M' + x + ' ' + y + 'v18"/><path d="M' + (x - 18) + ' ' + (y + 18) + 'h36"/><path d="M' + (x - 11) + ' ' + (y + 26) + 'h22"/><path d="M' + (x - 5) + ' ' + (y + 34) + 'h10"/></g>'; },
    led: function (x, y, on) { var c = on ? '#ffd23f' : '#51607a'; return (on ? el('circle', { cx: x, cy: y + 40, r: 46, fill: '#ffd23f', opacity: .22 }) : '') + '<g stroke="' + c + '" stroke-width="3" fill="' + (on ? '#ffd23f' : 'none') + '" stroke-linejoin="round"><path d="M' + (x - 22) + ' ' + (y + 14) + 'h44l-22 38z"/><path d="M' + (x - 22) + ' ' + (y + 56) + 'h44" fill="none"/></g>'; },
    resistor: function (x, y) { return '<path d="M' + x + ' ' + y + 'h14l8-14 14 28 14-28 14 28 14-28 14 28 8-14h14" stroke="#9fb2d0" stroke-width="3" fill="none" stroke-linejoin="round"/>'; },
    bateria: function (x, y) { return el('rect', { x: x - 34, y: y, width: 68, height: 150, rx: 8, fill: '#13203F', stroke: '#2d4a7a', 'stroke-width': 2 }) + T(x, y + 60, '9 V', '#e6edf7', 22) + T(x, y + 88, 'PILHA', '#7e92b8', 12) + T(x + 22, y + 22, '+', '#ff8a8a', 22) + T(x + 22, y + 138, '−', '#7ec8ff', 26); }
  };
  /* ---------- módulos ---------- */
  var MODS = [], BY = {}, M = null, sig = '', chSig = '', coachTxt = '', tabSig = '', started = false;
  var PROXIMOS = ['Relé de interface', 'Botoeira e selo', 'Relé térmico', 'Montar circuitos'];
  function refreshFor(m) { return function () { if (M === m) atualizar(); }; }
  function setT(e, v) { if (e.textContent !== v) e.textContent = v; }
  function coach(t) { if (coachTxt !== t) { coachTxt = t; $('coach').textContent = t; } }
  function tudoFeito(m) { return m._p.done.every(Boolean); }
  function tabs() {
    var sg = M.id + '|' + MODS.map(function (m) { return tudoFeito(m) ? 1 : 0; }).join('');
    if (sg === tabSig) return; tabSig = sg;
    var b = $('mods'); b.innerHTML = '';
    MODS.forEach(function (m) {
      var e = document.createElement('button'); e.type = 'button'; e.className = 'btn'; e.setAttribute('data-mod', m.id);
      e.setAttribute('aria-pressed', String(m === M)); e.textContent = m.nome + (tudoFeito(m) ? ' ✓' : ''); b.appendChild(e);
    });
    PROXIMOS.forEach(function (n) { var e = document.createElement('button'); e.type = 'button'; e.className = 'btn soon'; e.disabled = true; e.textContent = n + ' (em breve)'; b.appendChild(e); });
  }
  function draw() {
    var s = M.id + '|' + M.cena + '|' + M.sig();
    if (s === sig) return; sig = s;
    var vb = M.vb ? M.vb(M.cena) : '0 0 800 440', sg = $('stage'); if (sg.getAttribute('viewBox') !== vb) sg.setAttribute('viewBox', vb);
    sg.innerHTML = M.draw(M.cena);
    $('acoes').innerHTML = M.acoes(M.cena);
    document.querySelectorAll('#cenas button').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.cena === M.cena)); });
    if (M.after) M.after();
  }
  function atualizar() { draw(); setT($('status'), M.status(M.cena)); challenge(); }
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
    setT($('hint'), c.h); chips(); tabs();
    if (!p.free && p.done[p.ch] && !p.ann[p.ch]) { p.ann[p.ch] = 1; coach(F('Muito bem, {n}! Desafio ' + (p.ch + 1) + ' concluído.')); }
    var todos = tudoFeito(M); $('cCert').style.display = todos ? '' : 'none';
    if (todos && !p.cert && !p.free) { p.cert = true; (function (mm) { setTimeout(function () { cert(mm); }, 600); })(M); }
  }
  function cert(m) { m = m || M; MTA.certificado({ titulo: m.cert.titulo, texto: m.cert.texto }); }
  function irCena(n) { M.cena = n; if (M.enter) M.enter(n); atualizar(); }
  function pick(i) { var p = M._p; p.ch = i; $('hint').style.display = 'none'; M.cena = M.CH[i].cena; if (M.enter) M.enter(M.cena); coach(F('{n}, próxima etapa: ' + M.CH[i].t)); atualizar(); }
  function show(id) {
    var m = BY[id] || MODS[0]; if (!m) return;
    M = m; sig = ''; chSig = ''; tabSig = '';
    $('mTitulo').textContent = m.titulo; $('mSub').textContent = m.sub;
    document.title = m.titulo + ' | Comandos elétricos | MecaTech LAB';
    var cs = $('cenas'); cs.innerHTML = '';
    m.cenas.forEach(function (nm, i) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn sm'; b.setAttribute('data-cena', i + 1); b.setAttribute('aria-pressed', String(i + 1 === m.cena)); b.textContent = nm; cs.appendChild(b); });
    $('explT').textContent = m.explicaT || ('Entenda: ' + m.nome); $('explB').innerHTML = m.explica;
    $('hint').style.display = 'none';
    window.__mtLab = 'Comandos: ' + m.nome;
    try { history.replaceState(null, '', '#' + m.id); } catch (e) { }
    coach(F(m.coach || '{n}, siga os desafios abaixo ou use o modo livre.'));
    atualizar();
  }
  window.CMD = {
    s: S, get cur() { return M; },
    reg: function (m) { m.cena = m.cena || 1; m._p = { ch: 0, free: false, done: m.CH.map(function () { return 0; }), ann: m.CH.map(function () { return 0; }), cert: false }; MODS.push(m); BY[m.id] = m; },
    start: function () {
      if (started) return; started = true;
      var stage = $('stage');
      MODS.forEach(function (m) { if (m.bind) m.bind(stage, refreshFor(m)); });
      $('mods').addEventListener('click', function (e) { var b = e.target.closest('button[data-mod]'); if (b && BY[b.dataset.mod] !== M) show(b.dataset.mod); });
      $('cenas').onclick = function (e) { var b = e.target.closest('button'); if (b) irCena(+b.dataset.cena); };
      $('rst').onclick = function () { M.reset(); sig = ''; atualizar(); coach(F('{n}, laboratório reiniciado.')); };
      $('cHint').onclick = function () { var h = $('hint'); h.style.display = h.style.display === 'block' ? 'none' : 'block'; };
      $('cNext').onclick = function () { pick((M._p.ch + 1) % M.CH.length); };
      var modo = function (v) { var p = M._p; if (p.free === v) return; p.free = v; $('hint').style.display = 'none'; atualizar(); coach(v ? F('{n}, modo livre ativado. Experimente à vontade.') : F('{n}, de volta aos desafios.')); };
      $('cFree').onclick = function () { modo(true); }; $('cDes').onclick = function () { modo(false); }; $('cCert').onclick = function () { cert(); };
      document.addEventListener('click', function (e) {
        var t = e.target.closest && e.target.closest('[data-act]');
        if (!t || !(stage.contains(t) || $('acoes').contains(t))) return;
        if (M.swallow && M.swallow()) return;
        M.act(t.getAttribute('data-act')); atualizar();
      });
      stage.addEventListener('keydown', function (e) { if (e.key !== 'Enter' && e.key !== ' ') return; var t = e.target.closest('[data-act]'); if (t) { e.preventDefault(); M.act(t.getAttribute('data-act')); atualizar(); } });
      window.addEventListener('hashchange', function () { var id = location.hash.slice(1); if (BY[id] && BY[id] !== M) show(id); });
      show(location.hash.slice(1));
    }
  };
})();
