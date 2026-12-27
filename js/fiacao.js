/* MecaTech LAB: fios arrastáveis entre terminais (usado nas bancadas de CLP e de motor).
   Arraste de um terminal ao outro, ou toque em um terminal e depois em outro. Toque num fio para apagá-lo. */
(function (root) {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var CORES = ['#ffd23f', '#1E9BFF', '#ff7a7a', '#7bffb0', '#ff9a52', '#c4a1ff', '#f1f5f9', '#5aa8ff'];
  function el(t, a, p) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function Fiacao(svg, opt) {
    var me = this; me.svg = svg; me.layer = opt.layer; me.onChange = opt.onChange || function () {};
    me.terms = []; me.pos = {}; me.wires = []; me.sel = null; me.drag = null; me.bloqueado = false; me.max = opt.max || 40; me.raio = opt.raio || 26; me.caminho = opt.caminho; me.cor = opt.cor; me.fino = opt.fino || 5;
    me.gf = el('g', {}, me.layer); me.rb = el('line', { stroke: '#1E9BFF', 'stroke-width': 4, 'stroke-dasharray': '6 5', 'stroke-linecap': 'round', opacity: 0 }, me.layer);
    me.gr = el('g', {}, me.layer); me.rings = {}; me.marcas = {};
    svg.style.touchAction = 'pan-y';
    svg.addEventListener('pointerdown', function (e) { me.down(e); });
    svg.addEventListener('pointermove', function (e) { me.move(e); });
    svg.addEventListener('pointerup', function () { me.up(); }); svg.addEventListener('pointercancel', function () { me.up(); });
  }
  var P = Fiacao.prototype;
  P.setTerminals = function (lista) {
    var me = this; me.terms = lista; me.pos = {}; me.gr.textContent = ''; me.rings = {};
    lista.forEach(function (t) {
      me.pos[t.id] = t;
      var hit = el('circle', { cx: t.x, cy: t.y, r: me.raio, fill: 'transparent', style: 'touch-action:none;cursor:pointer', 'data-t': t.id }, me.gr);
      me.rings[t.id] = el('circle', { cx: t.x, cy: t.y, r: 17, fill: 'none', 'stroke-width': 3, opacity: 0, 'pointer-events': 'none' }, me.gr); hit.setAttribute('data-t', t.id);
    });
    me.render();
  };
  P.pt = function (e) { var q = new DOMPoint(e.clientX, e.clientY).matrixTransform(this.svg.getScreenCTM().inverse()); return q; };
  P.achar = function (p) {
    var best = null, d = this.raio; this.terms.forEach(function (t) { var k = Math.hypot(t.x - p.x, t.y - p.y); if (k < d) { d = k; best = t.id; } }); return best;
  };
  P.addWire = function (a, b) {
    if (this.bloqueado || a === b || !this.pos[a] || !this.pos[b] || this.wires.length >= this.max) return false;
    if (this.wires.some(function (w) { return (w[0] === a && w[1] === b) || (w[0] === b && w[1] === a); })) return false;
    this.wires.push([a, b]); this.sel = null; this.render(); this.onChange(); return true;
  };
  P.remove = function (i) { if (this.bloqueado) return; this.wires.splice(i, 1); this.sel = null; this.render(); this.onChange(); };
  P.clear = function () { this.wires = []; this.sel = null; this.render(); this.onChange(); };
  P.load = function (l) { this.wires = l.map(function (w) { return [w[0], w[1]]; }); this.render(); this.onChange(); };
  P.setMarcas = function (m) { this.marcas = m || {}; this.render(); };
  P.down = function (e) {
    var me = this, p = me.pt(e), t = me.achar(p);
    if (t) {
      if (me.bloqueado) return;
      if (me.sel && me.sel !== t) { me.addWire(me.sel, t); me.drag = null; }
      else { me.drag = { a: t, x: p.x, y: p.y, moved: false }; me.sel = t; try { me.svg.setPointerCapture(e.pointerId); } catch (x) {} }
      me.render(); return;
    }
    var w = e.target && e.target.getAttribute && e.target.getAttribute('data-w');
    if (w !== null && w !== undefined && w !== '') { me.remove(+w); return; }
    if (me.sel) { me.sel = null; me.render(); }
  };
  P.move = function (e) { var me = this; if (!me.drag) return; var p = me.pt(e); me.drag.x = p.x; me.drag.y = p.y; me.drag.moved = true; me.render(); };
  P.up = function () {
    var me = this; if (!me.drag) return; var d = me.drag; me.drag = null;
    if (d.moved) { var t = me.achar(d); if (t && t !== d.a) me.addWire(d.a, t); else me.sel = null; }
    me.render();
  };
  P.render = function () {
    var me = this; me.gf.textContent = '';
    me.wires.forEach(function (w, i) {
      var a = me.pos[w[0]], b = me.pos[w[1]]; if (!a || !b) return;
      var k = 36 + 0.22 * Math.hypot(a.x - b.x, a.y - b.y) + (i % 4) * 9, d = me.caminho ? me.caminho(a, b, i, w) : 'M' + a.x + ' ' + a.y + 'C' + a.x + ' ' + (a.y + k) + ' ' + b.x + ' ' + (b.y + k) + ' ' + b.x + ' ' + b.y;
      el('path', { d: d, fill: 'none', stroke: '#0B1F45', 'stroke-width': me.fino + 4, 'stroke-linecap': 'round' }, me.gf);
      el('path', { d: d, fill: 'none', stroke: me.cor ? me.cor(w, i) : CORES[i % CORES.length], 'stroke-width': me.fino, 'stroke-linecap': 'round' }, me.gf);
      el('path', { d: d, fill: 'none', stroke: 'transparent', 'stroke-width': 20, 'stroke-linecap': 'round', 'data-w': i, style: 'cursor:pointer' }, me.gf);
    });
    me.terms.forEach(function (t) {
      var r = me.rings[t.id], m = me.marcas[t.id];
      if (me.sel === t.id) { r.setAttribute('stroke', '#FF8A00'); r.setAttribute('opacity', 1); }
      else if (m) { r.setAttribute('stroke', m); r.setAttribute('opacity', .9); } else r.setAttribute('opacity', 0);
    });
    if (me.drag && me.drag.moved && me.pos[me.drag.a]) { var a = me.pos[me.drag.a]; me.rb.setAttribute('x1', a.x); me.rb.setAttribute('y1', a.y); me.rb.setAttribute('x2', me.drag.x); me.rb.setAttribute('y2', me.drag.y); me.rb.setAttribute('opacity', 1); }
    else me.rb.setAttribute('opacity', 0);
  };
  root.Fiacao = Fiacao;
})(window);
