/* MecaTech LAB: casca dos laboratorios (molde).
   BC.monta({ nome, passos:[{ fala, dica, arma(), diz(r), pronto(r), ok, humor, botoes }], livre(), livreFala, fim:{ titulo, itens:[], cert:{titulo,texto}, prox:{nome,url} } })
   A pagina chama BC.olha(estado) sempre que a bancada muda. O simulador nao precisa saber nada da casca. */
(function () {
  'use strict';
  var RAIZ = new URL('../', document.currentScript.src).href;
  var o, at = -1, feito = false, livre = false, mudo = false, fEl, fImg, fP, act, dots, fimEl, chave = '', tDica = 0, kb = '', perg = false, preso = null;
  var SOM = '<path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/>';
  function $(s) { return document.querySelector(s); }
  function svg(p) { return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; }
  /* humor: normal, feliz, surpreso ou alerta (desenho em pino.js) */
  function fala(t, humor, tom) {
    var k = t + humor + tom; if (k === chave) return; chave = k;
    fP.innerHTML = t; fImg.innerHTML = PINO.tecnico(humor);
    fEl.className = 'bc-fala' + (tom ? ' ' + tom : '');
  }
  function bot(txt, cl, fn) { var b = document.createElement('button'); b.type = 'button'; b.className = 'bt ' + (cl || ''); b.textContent = txt; b.onclick = fn; act.appendChild(b); return b; }
  function pontos() { dots.innerHTML = o.passos.map(function (_, i) { return '<i class="' + (livre || i < at || (i === at && feito) ? 'ja' : i === at ? 'at' : '') + '"></i>'; }).join(''); dots.setAttribute('aria-label', livre ? 'Modo livre' : 'Passo ' + (at + 1) + ' de ' + o.passos.length); }
  /* botao: [texto, funcao, { cl:'lar', on:ligado, seg:segurar, larga:1 }]. p.botoes(r) e o.livreBotoes(r) devolvem a lista; so redesenha se ela mudar */
  function lista() { var f = livre ? o.livreBotoes : o.passos[at] && o.passos[at].botoes; return f ? f().filter(Boolean) : []; }
  function chaveB(l) { return l.map(function (b) { var q = b[2] || {}; return b[0] + '|' + (q.on === undefined ? '' : q.on) + '|' + (q.cl || '') + (q.off ? 1 : 0); }).join('~'); }
  function poe(b) {
    var q = b[2] || {}, e = bot(b[0], (q.cl || '') + (q.p ? ' p' : '') + (q.larga ? ' larga' : ''), q.seg ? null : b[1]);
    if (q.on !== undefined) e.setAttribute('aria-pressed', String(!!q.on)); if (q.off) e.disabled = true; if (q.nome) e.setAttribute('aria-label', q.nome);
    if (q.seg) { e.style.touchAction = 'none'; e.addEventListener('pointerdown', function (v) { v.preventDefault(); preso = b[1]; b[1](true); }); e.addEventListener('contextmenu', function (v) { v.preventDefault(); });
      e.addEventListener('keydown', function (v) { if ((v.key === ' ' || v.key === 'Enter') && !v.repeat) { v.preventDefault(); preso = b[1]; b[1](true); } }); }
    return e;
  }
  /* botao de segurar: solta em qualquer lugar da tela, mesmo se o botao ja sumiu */
  function larga() { if (preso) { var f = preso; preso = null; f(false); } }
  ['pointerup', 'pointercancel', 'blur', 'keyup'].forEach(function (t) { window.addEventListener(t, larga); });
  function acoes(extra) {
    act.innerHTML = ''; perg = !!extra;
    if (livre) { var l = lista(); kb = chaveB(l); l.forEach(poe); bot('Recomeçar', 'p', function () { o.livre(); acoes(); }); bot('Voltar aos passos', 'p', function () { livre = false; $('.bc-li').hidden = false; vai(0); }); return; }
    if (feito) { bot(at < o.passos.length - 1 ? 'Próximo' : 'Terminar', 'lar', function () { at < o.passos.length - 1 ? vai(at + 1) : fim(); }); return; }
    if (extra) { extra.forEach(function (b) { bot(b[0], 'lar', b[1]); }); return; }
    var m = lista(); kb = chaveB(m); m.forEach(poe);
    bot('Dica', 'dica', function () { BC.dica = true; tDica = Date.now() + 9000; o.muda && o.muda(); });
  }
  function vai(i) { at = i; feito = false; BC.dica = !!o.passos[i].mostra; tDica = 0; chave = ''; fimEl.hidden = true; BC.passo = i; pontos(); o.passos[i].arma && o.passos[i].arma(); acoes(); o.muda && o.muda(); try { window.MTSessao && MTSessao.passo(o.nome, 'p' + (i + 1)); } catch (e) {} }
  function fim() {
    $('.bc-li').hidden = true;
    act.innerHTML = ''; fala(window.MTA ? MTA.fmt(o.fim.fala) : o.fim.fala, 'feliz', 'bom');
    fimEl.innerHTML = '<h2>' + o.fim.titulo + '</h2><ul>' + o.fim.itens.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul><div class="lin"><button type="button" class="bt lar" id="bcCert">Pegar meu certificado</button><a class="bt" href="' + RAIZ + o.fim.prox.url + '">Próximo: ' + o.fim.prox.nome + '</a><button type="button" class="bt am" id="bcLivre">Mexer à vontade</button></div>';
    fimEl.hidden = false; $('#bcCert').onclick = function () { MTA.certificado(o.fim.cert); }; $('#bcLivre').onclick = solta;
    fimEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function solta() { livre = true; $('.bc-li').hidden = true; BC.dica = false; BC.passo = -1; fimEl.hidden = true; pontos(); fala(o.livreFala, 'feliz'); o.livre(); acoes(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  var BC = window.BC = {
    dica: false, passo: -1,
    monta: function (op) {
      o = op; document.body.classList.add('bc');
      var bar = document.createElement('header'); bar.className = 'bc-bar';
      bar.innerHTML = '<a class="bt vol" href="' + (o.volta ? o.volta[1] : RAIZ + 'lab.html') + '" aria-label="Voltar' + (o.volta ? '' : ' ao LAB') + '">' + svg('<path d="M14 5l-7 7 7 7" stroke-width="4"/>') + (o.volta ? o.volta[0] : 'LAB') + '</a><div class="nm"><h1>' + o.nome + '</h1><div class="dots" role="img"></div></div><button type="button" class="bt ico" id="bcSom" aria-label="Desligar o som">' + svg(SOM + '<path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/>') + '</button>';
      document.body.insertBefore(bar, document.body.firstChild);
      var c = $('.bc-corpo'), pal = $('.bc-palco');
      fEl = document.createElement('div'); fEl.className = 'bc-fala'; fEl.setAttribute('role', 'status'); fEl.setAttribute('aria-live', 'polite'); fEl.innerHTML = '<div class="cara"></div><p></p>'; c.insertBefore(fEl, pal); fImg = fEl.firstChild; fP = fEl.lastChild;
      act = document.createElement('div'); act.className = 'bc-act'; pal.after(act); fimEl = document.createElement('section'); fimEl.className = 'bc-fim'; fimEl.hidden = true; act.after(fimEl);
      var li = document.createElement('p'); li.className = 'bc-li'; li.innerHTML = '<button type="button" class="bt" id="bcL2">Já sei usar: bancada livre</button>'; c.appendChild(li); $('#bcL2').onclick = solta;
      /* rodape igual ao do LAB (js/global.js) */
c.after(BC.rodape());
      dots = $('.dots'); $('#bcSom').onclick = function () { mudo = !mudo; this.setAttribute('aria-label', mudo ? 'Ligar o som' : 'Desligar o som'); this.innerHTML = svg(SOM + (mudo ? '<path d="M17 9.5l5 5M22 9.5l-5 5"/>' : '<path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/>')); o.som && o.som(mudo); };
      vai(0);
    },
    rodape: function () {
      /* o rodape de todas as telas mora em rodape.js */
      var pe = document.createElement('footer'); pe.className = 'mtr';
      if (window.MTRodape) setTimeout(window.MTRodape, 0); else { var e = document.createElement('script'); e.src = RAIZ + 'js/rodape.js?v=1'; document.head.appendChild(e); }
      return pe;
    },
    /* aro e seta da dica */
    aro: function (g, x, y, r) { var e = document.createElementNS('http://www.w3.org/2000/svg', 'circle'), a = { cx: x, cy: y, r: r || 23, fill: 'none', stroke: '#FF8A1F', 'stroke-width': 5, 'class': 'aro' }; for (var k in a) e.setAttribute(k, a[k]); g.appendChild(e); },
    seta: function (g, a, b, r) { var e = document.createElementNS('http://www.w3.org/2000/svg', 'path'), q = { d: 'M' + a.x + ' ' + a.y + 'L' + b.x + ' ' + b.y, fill: 'none', stroke: '#FF8A1F', 'stroke-width': 5, 'stroke-dasharray': '3 11', 'stroke-linecap': 'round' }; for (var k in q) e.setAttribute(k, q[k]); g.appendChild(e); BC.aro(g, b.x, b.y, r); },
    /** r = estado da bancada, parado = ninguem arrastando agora */
    olha: function (r, parado) {
      if ((livre || (at >= 0 && !feito && !perg)) && fimEl.hidden && chaveB(lista()) !== kb) acoes();
      if (livre) { var l = o.livreDiz && o.livreDiz(r); l ? fala(l[0], l[1], l[2]) : fala(o.livreFala, 'feliz'); return; }
      if (at < 0 || feito) return; var p = o.passos[at];
      if (parado && p.pronto(r)) { BC.certo(); return; }
      var d = p.diz && p.diz(r); if (d) { fala(d[0], d[1], d[2]); return; }
      if (tDica > Date.now()) fala(p.dica, 'feliz'); else fala(p.fala, 'normal');
    },
    certo: function () { if (feito) return; feito = true; BC.dica = false; fala(o.passos[at].ok, o.passos[at].humor || 'feliz', 'bom'); pontos(); acoes(); o.muda && o.muda(); var b = act.querySelector('.bt'); if (b && b.getBoundingClientRect().bottom > innerHeight) b.scrollIntoView({ block: 'end', behavior: 'smooth' }); },
    botoes: function (l) { if (!feito && !livre) acoes(l); }, fala: fala
  };
})();
