/* MecaTech LAB: Comandos eletricos na casca nova. Este arquivo tem a estante, as pecas de desenho e a ponte com a bancada (bancada.js).
   Cada componente vem de comandos-pecas.js: CMD.reg({ id, nome, ds, ic, novo(), des(s), vivo(s,dt), tick(s,dt), act:{}, passos:[], livre:{}, fim:{} }) */
(function () {
  'use strict';
  var INK = '#0B1F45', L = [], BY = {}, FT = 'font-family="Chakra,Arial,sans-serif" font-weight="700"';
  var D = {
    INK: INK,
    t: function (x, y, s, sz, f, a) { return '<text x="' + x + '" y="' + y + '" text-anchor="' + (a || 'middle') + '" font-size="' + (sz || 15) + '" fill="' + (f || INK) + '" ' + FT + '>' + s + '</text>'; },
    r: function (x, y, w, h, rx, f, sw, ex) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + rx + '" fill="' + f + '"' + (sw === 0 ? '' : ' stroke="' + INK + '" stroke-width="' + (sw || 2.5) + '"') + (ex || '') + '/>'; },
    c: function (x, y, r, f, sw, ex) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + (sw === 0 ? '' : ' stroke="' + INK + '" stroke-width="' + (sw || 2.5) + '"') + (ex || '') + '/>'; },
    /* fio com contorno; aceso = corrente andando */
    fio: function (d, cor, on) { return '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="' + d + '" fill="none" stroke="' + cor + '" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>' + (on ? '<path class="cor" d="' + d + '" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="3 15" stroke-linecap="round" opacity=".9"/>' : ''); },
    b: function (x, y, lab, dx, dy, cor) { return D.r(x - 16, y - 16, 32, 32, 6, '#5B6878', 1.5) + '<circle cx="' + x + '" cy="' + y + '" r="12" fill="url(#gMetal)" stroke="#20262b" stroke-width="1.8"/><path d="M' + (x - 7) + ' ' + (y + 3) + 'l14 -6" stroke="#39424C" stroke-width="3" stroke-linecap="round"/>' + (lab ? D.t(x + (dx || 0), y + (dy === undefined ? -22 : dy), lab, 14, cor) : ''); },
    lamp: function (x, y, r, cor, on, lab, dy) { return (on ? '<circle cx="' + x + '" cy="' + y + '" r="' + r * 1.75 + '" fill="' + cor + '" opacity=".3"/>' : '') + D.c(x, y, r, '#C9D3DF') + D.c(x, y, r * .76, on ? cor : '#5B6878') + '<ellipse cx="' + (x - r * .25) + '" cy="' + (y - r * .3) + '" rx="' + r * .22 + '" ry="' + r * .14 + '" fill="#fff" opacity=".6"/>' + (lab ? D.t(x, y + (dy || r + 20), lab, 15) : ''); },
    /* contato na vertical: dois fixos e a ponte movel */
    cont: function (x, y1, y2, fech, viva, cor) { var a = y1 + (y2 - y1) * .3, b = y1 + (y2 - y1) * .7, c = viva ? (cor || '#FF8A1F') : '#8593A6', p = 'stroke-linecap="round" fill="none"'; return '<path d="M' + x + ' ' + y1 + 'V' + a + 'M' + x + ' ' + b + 'V' + y2 + '" stroke="' + INK + '" stroke-width="9" ' + p + '/><path d="M' + x + ' ' + y1 + 'V' + a + '" stroke="' + (viva || cor ? cor || '#FF8A1F' : c) + '" stroke-width="5" ' + p + '/><path d="M' + x + ' ' + b + 'V' + y2 + '" stroke="' + (fech ? c : '#8593A6') + '" stroke-width="5" ' + p + '/><path d="M' + (x + (fech ? 0 : 13)) + ' ' + (a - 3) + 'V' + (b + 3) + '" stroke="' + INK + '" stroke-width="12" ' + p + '/><path d="M' + (x + (fech ? 0 : 13)) + ' ' + (a - 3) + 'V' + (b + 3) + '" stroke="' + (fech ? c : '#DCE4EC') + '" stroke-width="7" ' + p + '/>'; },
    motor: function (x, y, R, cor) {
      var s = '<path d="M' + (x - R * .85) + ' ' + (y + R * .7) + 'L' + (x - R) + ' ' + (y + R * 1.2) + 'H' + (x + R) + 'L' + (x + R * .85) + ' ' + (y + R * .7) + 'Z" fill="#3D5273" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/>' + D.r(x - R * 1.12, y + R * 1.16, R * 2.24, 9, 3, '#2C3E5C') + D.r(x - 24, y - R - 14, 48, 22, 5, '#4E6489');
      s += '<circle cx="' + x + '" cy="' + y + '" r="' + (R + 3) + '" fill="none" stroke="' + INK + '" stroke-width="7" stroke-dasharray="4 ' + ((2 * Math.PI * (R + 3)) / 28 - 4).toFixed(2) + '"/>' + D.c(x, y, R, cor || '#4E6489') + D.c(x, y, R * .83, '#13233F', 0) + '<g id="fan" data-x="' + x + '" data-y="' + y + '" transform="translate(' + x + ',' + y + ') rotate(' + ang + ')">';
      for (var i = 0; i < 7; i++) s += '<path d="M0 0Q' + R * .34 + ' ' + -R * .28 + ' ' + R * .76 + ' ' + -R * .12 + 'Q' + R * .6 + ' ' + R * .2 + ' 0 0Z" fill="' + (i ? '#8FB4DE' : '#FF8A1F') + '" stroke="' + INK + '" stroke-width="1.3" transform="rotate(' + (i * 360 / 7).toFixed(1) + ')"/>';
      s += '<circle r="' + R * .17 + '" fill="#D9E2EC" stroke="' + INK + '" stroke-width="2"/></g>'; [.4, .63].forEach(function (k) { s += '<circle cx="' + x + '" cy="' + y + '" r="' + R * k + '" fill="none" stroke="' + INK + '" stroke-width="2" opacity=".75"/>'; });
      return s;
    },
    pilha: function (x, y) { return D.r(x, y, 104, 170, 10, 'url(#gBat)') + D.r(x, y, 104, 48, 10, '#3a4753') + D.t(x + 52, y + 112, '9V', 36, '#f9c823') + D.t(x + 52, y + 142, 'Alcalina', 12, '#9fb0bd'); },
    /* tecla: botao de painel que aperta no desenho */
    tecla: function (x, y, r, cor, ap, a, lab) { return '<g data-h="' + a + '" role="button" tabindex="0" aria-label="' + lab + '" style="cursor:pointer;touch-action:none">' + D.c(x, y, r + 7, '#C9D3DF') + D.c(x, y, ap ? r - 4 : r, cor) + '<ellipse cx="' + (x - r * .25) + '" cy="' + (y - r * .35) + '" rx="' + r * .3 + '" ry="' + r * .16 + '" fill="#fff" opacity=".45"/></g>'; },
    /* mostrador digital */
    vis: function (x, y, w, h, tit, id, v) { return D.r(x, y, w, h, 10, '#10231A') + D.t(x + w / 2, y + 18, tit, 13, '#8CF0B4') + '<text id="' + id + '" x="' + (x + w / 2) + '" y="' + (y + h - 13) + '" text-anchor="middle" font-size="24" fill="#8CF0B4" ' + FT + '>' + v + '</text>'; },
    aro: function (x, y, r) { return BC.dica ? '<circle class="aro" cx="' + x + '" cy="' + y + '" r="' + r + '" fill="none" stroke="#FF8A1F" stroke-width="5" pointer-events="none"/>' : ''; }
  };
  var ang = 0, s = null, P = null, ant = '', mudo = false, ac = null, pronto = false, solta = {}, svg;
  function clique(f) { if (mudo) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = 'square'; o.frequency.value = f || 170; g.gain.setValueAtTime(.06, t); g.gain.exponentialRampToValueAtTime(.0001, t + .06); o.connect(g); g.connect(ac.destination); o.start(); o.stop(t + .07); } catch (e) {} }
  function pinta() { if (!pronto) return; if (C3) C3.pinta(s); else if (!espera) { var h = P.des(s, D); if (h !== ant) { ant = h; document.getElementById('sc').innerHTML = h; } if (P.vivo) P.vivo(s); } BC.olha(s, true); aros(); }
  /* pele 3D da peca: troca so o desenho; estado, missoes e textos continuam os mesmos. Sem 3D, volta o desenho antigo */
  var C3 = null, espera = true, al = null, ua = '';
  function aros() { if (!al || !C3) return; var h = ''; if (BC.dica && BC.passo >= 0) C3.aros(s, BC.passo).forEach(function (q) { var p = C3.B.tela(q[0][0], q[0][1], q[0][2]), r = Math.abs(C3.B.tela(q[0][0] + q[1], q[0][1], q[0][2]).x - p.x), c = '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="' + r.toFixed(1) + '" fill="none" '; h += c + 'stroke="#fff" stroke-width="8" opacity=".7"/>' + c + 'stroke="#FF6A00" stroke-width="4.5" class="aro"/>'; }); 
    function rd(p, r, cor) { return '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="' + r + '" fill="none" stroke="#fff" stroke-width="7" opacity=".75"/><circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="' + r + '" fill="none" stroke="' + cor + '" stroke-width="4"/>'; }
    var F = C3.fios, T = function (q) { return C3.B.tela(q[0], q[1], q[2]); };
    if (F) { if (F.sel && F.pos[F.sel] && !F.bloqueado) h += rd(T(F.pos[F.sel].alvo), 15, '#0068C9'); if (F.drag && F.drag.alvo) h += rd(T(F.pos[F.drag.alvo].alvo), 17, '#1E9E4A');
      var st = BC.dica && !F.drag && BC.passo >= 0 && !acabou() && C3.seta(s, BC.passo); if (st) { var a = T(st[0]), b = T(st[1]), d = 'M' + a.x.toFixed(1) + ' ' + a.y.toFixed(1) + 'L' + b.x.toFixed(1) + ' ' + b.y.toFixed(1); h += '<path d="' + d + '" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".6"/><path d="' + d + '" stroke="#FF6A00" stroke-width="4.5" stroke-dasharray="2 10" stroke-linecap="round"/>' + rd(a, 15, '#FF6A00') + rd(b, 15, '#FF6A00'); } }
    if (h !== ua) { ua = h; al.innerHTML = h; } }
  function carrega3d(fila, ok, nao) { (function q() { if (fila.length) { var e = document.createElement('script'); e.src = '../js/' + fila.shift(); e.onload = q; e.onerror = nao; document.body.appendChild(e); return; }
    Promise.race([Promise.all([document.fonts.load('700 40px Chakra'), document.fonts.load('700 40px Barlow')]), new Promise(function (k) { setTimeout(k, 2500); })]).catch(function () {}).then(function () { try { ok(); } catch (e) { console.warn(e); nao(); } }); })(); }
  function acabou() { return !s.livre && !!document.querySelector('.bc-fala.bom'); }
  function pele(p) {
    var mm = document.createElement('div'); mm.className = 'mm'; mm.style.borderTop = 0; mm.innerHTML = '<div class="car">Montando a bancada…</div>'; svg.parentNode.insertBefore(mm, svg); svg.style.display = 'none';
    carrega3d(['vendor/three.min.js', 'bancada3d.js?v=6', 'comandos-aulas.js?v=6'], function () {
      var c = ComandosPeca(mm, p.id, { a: function (a, v) { if (!acabou()) A(a, v); }, fim: acabou, w: function () { A('w'); }, cor: function (w) { return P.cor(s, w); }, falta: function (k) { return P.falta(s, k); }, h: H, quadro: function () { aros(); } }); mm.querySelector('.car').remove(); al = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); al.setAttribute('aria-hidden', 'true'); mm.appendChild(al); c.B.R.domElement.setAttribute('aria-label', 'Bancada 3D: ' + p.nome + '. Use os botões ao lado para mexer.'); C3 = c; espera = false; window.PECA3D = c; pinta();
    }, function () { espera = false; C3 = null; CMD.sem3d = true; mm.remove(); svg.style.display = ''; ant = ''; pinta(); });
  }
  function A(a, v) { if (P.act[a]) { P.act[a](s, v); clique(v === false ? 130 : 0); } pinta(); }
  /* botao de segurar: garante um tempinho apertado para dar para ver */
  function H(a, v) { clearTimeout(solta[a]); if (v) A(a, true); else solta[a] = setTimeout(function () { A(a, false); }, 650); }
  function lista(f) { return function () { return (f ? f(s) : []).filter(Boolean).map(function (b) { var q = b[2] || {}; return [b[0], q.seg ? function (v) { H(b[1], v); } : function () { A(b[1], q.v); }, q]; }); }; }
  var perg = false, errou = 0;
  function pergunta(q) {
    if (!q.perg || (q.quando && !q.quando(s))) return null;
    if (!perg) { perg = true; setTimeout(function () { BC.botoes(q.perg.map(function (o) { return [o[0], function () { if (o[1]) BC.certo(); else { errou = Date.now() + 5000; pinta(); setTimeout(pinta, 5100); } }]; })); }, 0); }
    return errou > Date.now() ? [q.err, 'surpreso', 'ruim'] : q.titulo ? [q.titulo, 'normal'] : null;
  }
  function feitos() { try { return JSON.parse(localStorage.getItem('mt_cmd') || '{}'); } catch (e) { return {}; } }
  function abre(p) {
    P = p; svg = document.getElementById('stage'); svg.setAttribute('viewBox', p.vb || '0 0 456 440'); svg.setAttribute('aria-label', 'Bancada: ' + p.nome); s = p.novo();
    document.title = p.nome + ' | Comandos elétricos | MecaTech LAB';
    var volta = location.pathname, prox = L[(L.indexOf(p) + 1) % L.length], ult = L.indexOf(p) === L.length - 1;
    BC.monta({
      nome: p.nome, volta: ['Peças', volta],
      passos: p.passos.map(function (q, i) { return { fala: q.fala, dica: q.dica, ok: q.ok, humor: q.humor, mostra: i === 0, botoes: lista(q.b), pronto: function () { return q.pronto(s); }, diz: function () { return pergunta(q) || (q.diz && q.diz(s)); }, arma: function () { errou = 0; perg = false; for (var k in solta) clearTimeout(solta[k]); s = p.novo(); q.arma && q.arma(s); ant = ''; pinta(); } }; }),
      muda: function () { pronto = true; ant = ''; pinta(); }, som: function (m) { mudo = m; },
      livre: function () { s = p.novo(); s.livre = 1; p.livre.arma && p.livre.arma(s); ant = ''; pinta(); }, livreFala: p.livre.fala, livreBotoes: lista(p.livre.b), livreDiz: function () { return p.livre.diz && p.livre.diz(s); },
      fim: { fala: p.fim.fala, titulo: 'O que levar daqui', itens: p.fim.itens, cert: { titulo: 'Comandos Elétricos: ' + p.nome, texto: p.fim.cert }, prox: ult ? { nome: 'Motor trifásico', url: 'laboratorios/motor.html' } : { nome: prox.nome, url: 'laboratorios/comandos.html#' + prox.id } }
    });
    var fimEl = document.querySelector('.bc-fim'); new MutationObserver(function () { if (!fimEl.hidden) { try { var f = feitos(); f[p.id] = 1; localStorage.setItem('mt_cmd', JSON.stringify(f)); } catch (e) {} } }).observe(fimEl, { attributes: true });
    svg.addEventListener('click', function (e) { var g = e.target.closest('[data-a]'); if (g) A(g.dataset.a, g.dataset.v); });
    svg.addEventListener('pointerdown', function (e) { var g = e.target.closest('[data-h]'); if (!g) return; e.preventDefault(); var a = g.dataset.h; H(a, true); function f() { H(a, false); ['pointerup', 'pointercancel'].forEach(function (t) { window.removeEventListener(t, f); }); } ['pointerup', 'pointercancel'].forEach(function (t) { window.addEventListener(t, f); }); });
    svg.addEventListener('keydown', function (e) { if (e.key !== 'Enter' && e.key !== ' ') return; var g = e.target.closest('[data-a],[data-h]'); if (!g) return; e.preventDefault(); if (g.dataset.a) A(g.dataset.a, g.dataset.v); else { H(g.dataset.h, true); H(g.dataset.h, false); } });
    pele(p);
    var last = performance.now(), v = 0;
    (function q(t) { var dt = Math.min(.05, Math.max(0, (t - last) / 1000)); last = t; if (P.tick && P.tick(s, dt)) pinta(); else if (C3) C3.vivo(s); else if (P.vivo && !espera) P.vivo(s); var al = P.gira ? P.gira(s) : 0; v += (al - v) * Math.min(1, dt * 2.5); if (Math.abs(v) > .01) { ang = (ang + v * 700 * dt) % 360; if (C3) C3.gira(ang * Math.PI / 180); var f = document.getElementById('fan'); if (f) f.setAttribute('transform', 'translate(' + f.dataset.x + ',' + f.dataset.y + ') rotate(' + ang.toFixed(1) + ')'); } requestAnimationFrame(q); })(last);
  }
  function estante() {
    var c = document.querySelector('.bc-corpo'), f = feitos(), sv = function (p) { return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; };
    var bar = document.createElement('header'); bar.className = 'bc-bar'; bar.innerHTML = '<a class="bt vol" href="../lab.html" aria-label="Voltar a explorar">' + sv('<path d="M14 5l-7 7 7 7"/>') + 'Explorar</a><div class="nm"><h1>Comandos elétricos</h1></div><span style="width:46px"></span>'; document.body.insertBefore(bar, document.body.firstChild);
    c.innerHTML = '<div class="bc-fala"><div class="cara">' + PINO.tecnico('feliz') + '</div><p><b>Toque numa peça</b> do painel. Eu mostro como funciona e que defeito ela dá. Começando? Siga os números.</p></div><nav class="pecas" aria-label="Peças">' + L.map(function (p, i) { return '<a href="#' + p.id + '"><svg viewBox="0 0 48 48" aria-hidden="true">' + p.ic + '</svg><span><b>' + (i + 1) + '. ' + p.nome + '</b><small>' + p.ds + '</small></span>' + (f[p.id] ? '<i aria-label="Concluído">✓</i>' : '') + '</a>'; }).join('') + '</nav>';
    c.after(BC.rodape());
    /* painel 3D por cima da lista; sem 3D, fica so a lista */
    var mm = document.createElement('div'); mm.className = 'mm'; mm.innerHTML = '<div class="car">Montando o painel…</div>'; c.insertBefore(mm, c.querySelector('.pecas'));
    carrega3d(['vendor/three.min.js', 'bancada3d.js?v=6', 'comandos-cena.js?v=4'], function () { window.PAINEL = ComandosCena(mm, function (id) { location.hash = id; }); mm.firstChild.remove(); }, function () { mm.remove(); });
  }
  window.CMD = {
    reg: function (p) { L.push(p); BY[p.id] = p; },
    start: function () { var id = location.hash.slice(1); /* abre sempre pelo topo: sem isto o navegador devolve a pagina na altura em que a lista estava */ try { history.scrollRestoration = 'manual'; } catch (e) {} window.scrollTo(0, 0); window.addEventListener('pageshow', function () { window.scrollTo(0, 0); }); window.addEventListener('hashchange', function () { window.scrollTo(0, 0); location.reload(); }); if (BY[id]) abre(BY[id]); else estante(); },
    get s() { return s; }
  };
})();
