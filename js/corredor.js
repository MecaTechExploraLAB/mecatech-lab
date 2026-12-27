/* MecaTech LAB: corredor 3D em primeira pessoa para escolher o laboratório (só na página inicial).
   Carrega o Three.js sob demanda. Sem WebGL, não abre: o menu normal da página continua valendo.
   Tem também uma TV do canal no YouTube e a vitrine "Projetos para TCC" (Hotmart), ambas abrindo em nova aba. */
(function () {
  'use strict';
  var BASE = new URL('./', document.currentScript.src).href;
  var ROOT = new URL('../', document.currentScript.src).href;
  var YOUTUBE = 'https://youtube.com/@mecatechexplora?si=Xlm0DWXoSkHV9nT5';
  var HOTMART = 'https://mecatechexploralab.github.io/loja/';
  /* itens do corredor: lado -1 = parede esquerda, 1 = direita */
  var ITENS = [
    { tipo: 'lab', n: 'Robótica industrial', sala: 'robotica', url: 'laboratorios/robotica.html', cor: 0xff6a00, lado: -1, z: -8 },
    { tipo: 'lab', n: 'Multímetro', sala: 'multimetro', url: 'laboratorios/multimetro.html', cor: 0xffd23f, lado: 1, z: -8 },
    { tipo: 'lab', n: 'Circuitos', sala: 'circuitos', url: 'laboratorios/circuitos.html', cor: 0x00d4ff, lado: -1, z: -16 },
    { tipo: 'lab', n: 'CLP', sala: 'clp', url: 'laboratorios/clp.html', cor: 0x4cd964, lado: 1, z: -16 },
    { tipo: 'lab', n: 'Motor trifásico', sala: 'motor', url: 'laboratorios/motor.html', cor: 0xb388ff, lado: -1, z: -24 },
    { tipo: 'tv', n: 'YouTube', cor: 0xff2d2d, lado: 1, z: -24, rotulo: 'Assistir no YouTube' },
    { tipo: 'loja', n: 'Projetos para TCC', sala: 'tcc', cor: 0xffc400, lado: -1, z: -31, rotulo: 'Ver projetos para TCC' },
    { tipo: 'lab', n: 'Comandos elétricos', sala: 'comandos', url: 'laboratorios/comandos.html', cor: 0x5cc3ff, lado: 1, z: -31 }
  ], NS = ITENS.filter(function (i) { return i.tipo === 'lab'; }).length;
  var W = 3, H = 4, FIM = -34, aberto = null;
  var reduz = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function temWebGL() { try { var c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl'))); } catch (e) { return false; } }
  function carregar(cb, erro) {
    if (window.THREE) return cb();
    var s = document.createElement('script'); s.src = BASE + 'vendor/three.min.js'; s.onload = function () { if (window.PINO) return cb(); var q = document.createElement('script'); q.src = BASE + 'pino.js?v=1'; q.onload = q.onerror = cb; document.head.appendChild(q); }; s.onerror = erro; document.head.appendChild(s);
  }
  function sairDaConta() {
    try { if (window.MTSessao) window.MTSessao.fim(); sessionStorage.removeItem('mt_seg_lab'); } catch (e) {}
    try { localStorage.removeItem('mt_visitante'); sessionStorage.removeItem('mt_sessao'); sessionStorage.removeItem('mt_pulou'); } catch (e) {}
    location.href = ROOT + 'index.html';
  }
  function abrirLink(u) { var a = document.createElement('a'); a.href = u; a.target = '_blank'; a.rel = 'noopener noreferrer'; document.body.appendChild(a); a.click(); a.remove(); }

  function abrir(op) {
    op = op || {};
    if (aberto) return;
    if (!temWebGL()) { if (op.semGL) op.semGL(); return; }
    carregar(function () { try { montar(op); } catch (e) { console.warn(e); if (aberto) fechar(); if (op.semGL) op.semGL(); } }, function () { if (op.semGL) op.semGL(); });
  }
  function fechar() {
    if (!aberto) return;
    var a = aberto; aberto = null; a.parar();
    if (a.el.parentNode) a.el.parentNode.removeChild(a.el);
    document.body.style.overflow = '';
  }

  /* ---------- desenhos (texturas) ---------- */
  function canvasTex(T, w, h, desenha) { var c = document.createElement('canvas'); c.width = w; c.height = h; desenha(c.getContext('2d'), w, h, c); var t = new T.CanvasTexture(c); t.anisotropy = 4; return t; }
  var hex = function (n) { return '#' + ('000000' + n.toString(16)).slice(-6); };
  function diorama(T, d, g, vivos) {
    var L = function (c) { return new T.MeshLambertMaterial({ color: c }); };
    function bx(p, w, h, dp, c, x, y, z) { var m = new T.Mesh(new T.BoxGeometry(w, h, dp), L(c)); m.position.set(x, y, z); p.add(m); return m; }
    function cil(p, r, h, c, x, y, z, rx, rz) { var m = new T.Mesh(new T.CylinderGeometry(r, r, h, 20), L(c)); m.position.set(x, y, z); m.rotation.x = rx || 0; m.rotation.z = rz || 0; p.add(m); return m; }
    var escuro = d.sala === 'tcc';
    var R = new T.Group(); R.position.set(0, 0, -0.12); g.add(R);
    var caixa = new T.Mesh(new T.BoxGeometry(3.0, 3.1, 3.8), new T.MeshLambertMaterial({ color: escuro ? 0x3a2f12 : 0x3e4f74, emissive: escuro ? 0x2a1f06 : 0x0a1228, side: T.BackSide })); caixa.position.set(0, 1.55, -1.9); R.add(caixa);
    var chao = new T.Mesh(new T.PlaneGeometry(3.0, 3.8), L(escuro ? 0x1c1608 : 0x3b4868)); chao.rotation.x = -Math.PI / 2; chao.position.set(0, 0.01, -1.9); R.add(chao);
    var luz = new T.Mesh(new T.PlaneGeometry(1.8, 2.4), new T.MeshBasicMaterial({ color: escuro ? 0xffe9a0 : 0xffffff })); luz.rotation.x = Math.PI / 2; luz.position.set(0, 3.07, -1.9); R.add(luz);
    var on = new T.MeshBasicMaterial({ color: 0x3dff6a }), off = new T.MeshBasicMaterial({ color: 0x1b3a26 });
    if (d.sala === 'robotica') {
      bx(R, 0.5, 0.5, 0.5, 0x3a4560, 0, 0.25, -2.0);
      var turret = new T.Group(); turret.position.set(0, 0.5, -2.0); R.add(turret);
      cil(turret, 0.2, 0.2, 0x3a3f4a, 0, 0.1, 0);
      var low = new T.Group(); low.position.set(0, 0.2, 0); turret.add(low); bx(low, 0.16, 0.85, 0.16, 0xff6a00, 0, 0.42, 0);
      var elb = new T.Group(); elb.position.set(0, 0.85, 0); low.add(elb); bx(elb, 0.13, 0.75, 0.13, 0xff6a00, 0, 0.37, 0);
      var wr = new T.Group(); wr.position.set(0, 0.75, 0); elb.add(wr); bx(wr, 0.2, 0.1, 0.12, 0x444a58, 0, 0.05, 0); bx(wr, 0.03, 0.14, 0.1, 0xd0d4dc, -0.07, 0.17, 0); bx(wr, 0.03, 0.14, 0.1, 0xd0d4dc, 0.07, 0.17, 0);
      bx(R, 0.4, 0.4, 0.4, 0x3a4560, 0.95, 0.2, -2.3); bx(R, 0.14, 0.14, 0.14, 0x4aa3ff, 0.95, 0.47, -2.3);
      vivos.push(function (t) { turret.rotation.y = Math.sin(t * 0.55) * 0.9; low.rotation.z = -0.3 + Math.sin(t * 0.9) * 0.25; elb.rotation.z = 1.0 + Math.sin(t * 1.1) * 0.35; });
    } else if (d.sala === 'circuitos') {
      bx(R, 2.0, 0.85, 0.9, 0x2f3850, 0, 0.425, -2.0); bx(R, 2.0, 0.06, 0.9, 0x51607f, 0, 0.88, -2.0);
      bx(R, 1.1, 0.04, 0.55, 0x1f8a4c, 0, 0.93, -2.0);
      bx(R, 0.22, 0.05, 0.06, 0xe8d8a8, -0.25, 0.97, -2.05); bx(R, 0.14, 0.2, 0.09, 0x222222, -0.75, 1.0, -1.95);
      bx(R, 0.6, 0.012, 0.012, 0xdddddd, 0.0, 0.96, -1.9); bx(R, 0.012, 0.012, 0.4, 0xdddddd, 0.3, 0.96, -2.0);
      var ledM = new T.MeshBasicMaterial({ color: 0xff3b3b }), led = new T.Mesh(new T.SphereGeometry(0.07, 12, 10), ledM); led.position.set(0.3, 1.0, -2.0); R.add(led);
      vivos.push(function (t) { var k = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 3)); ledM.color.setRGB(k, 0.12 * k, 0.12 * k); led.scale.setScalar(0.85 + 0.25 * k); });
    } else if (d.sala === 'multimetro') {
      bx(R, 1.7, 0.7, 0.8, 0x3a4560, 0, 0.35, -2.0);
      var mm = new T.Group(); mm.position.set(0, 1.18, -2.1); mm.rotation.x = -0.18; R.add(mm);
      bx(mm, 0.55, 0.9, 0.12, 0xffd23f, 0, 0, 0);
      var lc = document.createElement('canvas'); lc.width = 256; lc.height = 128; var lg = lc.getContext('2d'), lt = new T.CanvasTexture(lc);
      function lcd(v) { lg.fillStyle = '#a8e6a8'; lg.fillRect(0, 0, 256, 128); lg.fillStyle = '#1b3a1b'; lg.font = 'bold 84px monospace'; lg.textAlign = 'right'; lg.fillText(v, 244, 98); lt.needsUpdate = true; }
      lcd('9.00'); var tela = new T.Mesh(new T.PlaneGeometry(0.4, 0.2), new T.MeshBasicMaterial({ map: lt })); tela.position.set(0, 0.25, 0.062); mm.add(tela);
      var dial = new T.Group(); dial.position.set(0, -0.12, 0.07); mm.add(dial); cil(dial, 0.15, 0.04, 0x1d1d22, 0, 0, 0, Math.PI / 2); bx(dial, 0.025, 0.13, 0.03, 0xffd23f, 0, 0.07, 0.03);
      bx(R, 0.02, 0.02, 0.8, 0xd42222, -0.3, 0.72, -1.55).rotation.y = 0.25; bx(R, 0.02, 0.02, 0.8, 0x111111, 0.3, 0.72, -1.55).rotation.y = -0.25;
      var ult = -1; vivos.push(function (t) { dial.rotation.z = Math.sin(t * 0.7) * 0.9; var q = Math.floor(t / 0.7); if (q !== ult) { ult = q; lcd((8.94 + (q * 37 % 13) / 100).toFixed(2)); } });
    } else if (d.sala === 'clp') {
      bx(R, 1.9, 0.9, 0.3, 0xcfd6e2, 0, 1.3, -3.4); var leds = [];
      for (var i = 0; i < 4; i++) { bx(R, 0.38, 0.72, 0.05, 0xeef1f7, -0.66 + i * 0.44, 1.3, -3.23); bx(R, 0.28, 0.14, 0.05, 0x556070, -0.66 + i * 0.44, 1.0, -3.2); for (var k = 0; k < 4; k++) { var m = new T.Mesh(new T.BoxGeometry(0.05, 0.05, 0.03), off); m.position.set(-0.66 + i * 0.44, 1.6 - k * 0.1, -3.2); R.add(m); leds.push(m); } }
      bx(R, 1.9, 0.1, 0.5, 0x3a4560, 0, 0.7, -3.3); bx(R, 1.6, 0.7, 0.4, 0x2f3850, 0, 0.35, -3.3);
      vivos.push(function (t) { leds.forEach(function (m, n) { m.material = (Math.floor(t * 3 + n * 0.7) % 3 === 0) ? on : off; }); });
    } else if (d.sala === 'motor') {
      bx(R, 1.4, 0.4, 0.6, 0x556070, 0, 0.2, -2.1);
      var corpo = new T.Group(); corpo.position.set(0, 0.8, -2.1); R.add(corpo);
      cil(corpo, 0.35, 0.9, 0x2f6fb3, 0, 0, 0, 0, Math.PI / 2); for (var f = -3; f <= 3; f++) cil(corpo, 0.37, 0.04, 0x245a93, f * 0.12, 0, 0, 0, Math.PI / 2);
      bx(corpo, 0.3, 0.2, 0.3, 0x444a58, 0, 0.4, 0);
      var eixo = new T.Group(); eixo.position.set(0.65, 0, 0); corpo.add(eixo); cil(eixo, 0.06, 0.5, 0xb6bcc8, 0.05, 0, 0, 0, Math.PI / 2); bx(eixo, 0.1, 0.02, 0.02, 0xd33, 0.2, 0.065, 0);
      vivos.push(function (t) { eixo.rotation.x = t * 14; corpo.position.y = 0.8 + Math.sin(t * 70) * 0.0025; });
    } else if (d.sala === 'comandos') {
      bx(R, 1.9, 1.9, 0.2, 0xdfe6ef, 0, 1.35, -3.3); bx(R, 1.6, 0.06, 0.06, 0x8593a6, 0, 1.75, -3.17); bx(R, 1.9, 0.4, 0.5, 0x3a4560, 0, 0.2, -3.2);
      var arm = []; for (var z1 = 0; z1 < 3; z1++) { bx(R, 0.42, 0.5, 0.22, 0x2a3b57, -0.55 + z1 * 0.55, 1.75, -3.08); arm.push(bx(R, 0.2, 0.2, 0.08, 0xff8a1f, -0.55 + z1 * 0.55, 1.75, -2.94)); [0xe5342b, 0xf5b700, 0x3b82f6].forEach(function (c, n) { bx(R, 0.03, 0.45, 0.03, c, -0.67 + z1 * 0.55 + n * 0.12, 1.28, -3.1); }); }
      var vd = new T.MeshBasicMaterial({ color: 0x1b3a26 }), vm = new T.MeshBasicMaterial({ color: 0xe5342b }); [vd, vm].forEach(function (m, n) { var c = new T.Mesh(new T.CylinderGeometry(0.1, 0.1, 0.08, 18), m); c.rotation.x = Math.PI / 2; c.position.set(-0.25 + n * 0.5, 0.85, -3.15); R.add(c); });
      vivos.push(function (t) { var on1 = Math.floor(t / 1.4) % 2; arm.forEach(function (a) { a.position.z = on1 ? -2.98 : -2.93; }); vd.color.setHex(on1 ? 0x3dff6a : 0x1b3a26); vm.color.setHex(on1 ? 0x4a1512 : 0xe5342b); });
    } else if (d.sala === 'tcc') {
      bx(R, 1.8, 0.8, 0.9, 0x2a2418, 0, 0.4, -2.0);
      bx(R, 0.95, 0.04, 0.62, 0x0b7a82, 0.1, 0.82, -2.0); bx(R, 0.32, 0.05, 0.12, 0x111111, 0.15, 0.86, -2.0);
      for (var q = 0; q < 10; q++) bx(R, 0.025, 0.04, 0.02, 0xd8c26a, -0.28 + q * 0.07, 0.86, -2.28);
      var ledA = new T.MeshBasicMaterial({ color: 0xffa000 }), l13 = new T.Mesh(new T.SphereGeometry(0.03, 8, 8), ledA); l13.position.set(0.45, 0.87, -1.8); R.add(l13);
      var pap = bx(R, 0.5, 0.03, 0.7, 0xf4efe2, -0.7, 0.82, -1.8); pap.rotation.y = 0.3; bx(R, 0.5, 0.03, 0.7, 0xe3dcc8, -0.68, 0.85, -1.78).rotation.y = 0.15;
      var tc = document.createElement('canvas'); tc.width = 256; tc.height = 128; var tg = tc.getContext('2d'); tg.fillStyle = '#0000'; tg.clearRect(0, 0, 256, 128); tg.fillStyle = '#ffc400'; tg.font = 'bold 100px system-ui,Arial'; tg.textAlign = 'center'; tg.fillText('TCC', 128, 100);
      var tcc = new T.Mesh(new T.PlaneGeometry(1.2, 0.6), new T.MeshBasicMaterial({ map: new T.CanvasTexture(tc), transparent: true, side: T.DoubleSide })); tcc.position.set(0, 1.9, -2.0); R.add(tcc);
      vivos.push(function (t) { tcc.rotation.y = Math.sin(t * 0.8) * 0.7; tcc.position.y = 1.9 + Math.sin(t * 1.6) * 0.06; var k = (Math.floor(t * 2) % 2) ? 1 : 0.15; ledA.color.setRGB(k, 0.63 * k, 0); });
    }
  }
  function placa(T, txt, cor, larg, sub) {
    var t = canvasTex(T, 512, 128, function (g, w, h) {
      g.fillStyle = '#0B1F45'; g.fillRect(0, 0, w, h); g.fillStyle = hex(cor); g.fillRect(0, 0, w, 8); g.fillRect(0, h - 8, w, 8);
      g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
      var f = 56; g.font = 'bold ' + f + 'px system-ui,Arial'; while (g.measureText(txt).width > w - 40 && f > 20) { f -= 4; g.font = 'bold ' + f + 'px system-ui,Arial'; }
      g.fillText(txt, w / 2, sub ? h / 2 - 8 : h / 2 + 2);
      if (sub) { g.font = '24px system-ui,Arial'; g.fillStyle = '#9fb4d8'; g.fillText(sub, w / 2, h - 26); }
    });
    return new T.Mesh(new T.PlaneGeometry(larg, larg / 4), new T.MeshBasicMaterial({ map: t }));
  }

  function criarSom() {
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    var ctx = null, mestre = null, ligado = false, ruidoBuf = null;
    function ruido() { if (!ruidoBuf) { var n = ctx.sampleRate * 2, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; ruidoBuf = b; } return ruidoBuf; }
    function init() {
      if (ctx) return; ctx = new AC(); mestre = ctx.createGain(); mestre.gain.value = 0; mestre.connect(ctx.destination);
      var f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 190; var g = ctx.createGain(); g.gain.value = 0.09; f.connect(g); g.connect(mestre);
      [55, 55.7].forEach(function (fr) { var o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = fr; o.connect(f); o.start(); });
      var sr = ctx.createBufferSource(); sr.buffer = ruido(); sr.loop = true; var nf = ctx.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 1200; nf.Q.value = 0.6; var ng = ctx.createGain(); ng.gain.value = 0.012; sr.connect(nf); nf.connect(ng); ng.connect(mestre); sr.start();
      [220, 277.2, 329.6].forEach(function (fr, i) {
        var o = ctx.createOscillator(), gg = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain();
        o.type = 'sine'; o.frequency.value = fr; gg.gain.value = 0.03; l.frequency.value = 0.1 + i * 0.07; lg.gain.value = 0.02; l.connect(lg); lg.connect(gg.gain); o.connect(gg); gg.connect(mestre); o.start(); l.start();
      });
    }
    function env(g, t, a, d, pico) { pico *= 2.6; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(pico, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
    function tom(tipo, f1, f2, dur, pico, atraso) {
      if (!ligado) return; var t = ctx.currentTime + (atraso || 0), o = ctx.createOscillator(), g = ctx.createGain();
      o.type = tipo; o.frequency.setValueAtTime(f1, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur); env(g, t, 0.01, dur, pico); o.connect(g); g.connect(mestre); o.start(t); o.stop(t + dur + 0.05);
    }
    /* iPhone: o áudio da web fica mudo com a chave de silêncio ligada, a menos que a página toque "mídia" de verdade */
    var silencio = null;
    function destravaIOS() {
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
      try {
        if (!silencio) { silencio = new Audio('data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='); silencio.loop = true; silencio.setAttribute('playsinline', ''); }
        var pr = silencio.play(); if (pr && pr.catch) pr.catch(function () {});
      } catch (e) {}
    }
    return {
      ativo: function () { return ligado; },
      ligar: function (v) { init(); ligado = !!v; destravaIOS(); if (ctx.resume) ctx.resume(); mestre.gain.cancelScheduledValues(ctx.currentTime); mestre.gain.setTargetAtTime(v ? 1 : 0, ctx.currentTime, 0.15); if (v) this.bip(); },
      passo: function () {
        if (!ligado) return; var t = ctx.currentTime, sr = ctx.createBufferSource(); sr.buffer = ruido(); var f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 380 + Math.random() * 140; var g = ctx.createGain(); env(g, t, 0.005, 0.09, 0.16); sr.connect(f); f.connect(g); g.connect(mestre); sr.start(t, Math.random()); sr.stop(t + 0.15);
      },
      porta: function () {
        if (!ligado) return; var t = ctx.currentTime, sr = ctx.createBufferSource(); sr.buffer = ruido(); var f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(350, t); f.frequency.exponentialRampToValueAtTime(2400, t + 0.45);
        var g = ctx.createGain(); env(g, t, 0.06, 0.4, 0.13); sr.connect(f); f.connect(g); g.connect(mestre); sr.start(t, Math.random()); sr.stop(t + 0.6); tom('sine', 140, 60, 0.18, 0.1);
      },
      bip: function () { tom('sine', 880, 1320, 0.14, 0.07); },
      acorde: function () { tom('triangle', 523, 0, 0.35, 0.07, 0); tom('triangle', 659, 0, 0.35, 0.07, 0.09); tom('triangle', 784, 0, 0.5, 0.07, 0.18); },
      fala: function () { tom('square', 520 + Math.random() * 120, 0, 0.05, 0.015); }
    };
  }
  function montar(op) {
    var T = window.THREE, nome = (op.nome || '').trim();
    var el = document.createElement('div'); el.id = 'cor'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Corredor dos laboratórios do MecaTech LAB');
    el.innerHTML = '<canvas id="cor-cv" aria-label="Corredor 3D"></canvas>' +
      '<div id="cor-top"><div class="cor-id"><i></i><span class="cor-nm"></span></div>' +
      '<div class="cor-dir"><button id="cor-som" type="button" class="cor-bt cor-ic" aria-label="Ligar o som" aria-pressed="false">🔇</button><button id="cor-lista" type="button" class="cor-bt"><span class="cor-l1">Ver lista de laboratórios</span><span class="cor-l2">☰ Lista</span></button></div></div>' +
      '<div id="cor-missao" title="Missão: conhecer as ' + NS + ' salas">★ <b>0</b>/' + NS + ' salas</div><div id="cor-guia" hidden>' + (window.PINO ? PINO.tecnico('feliz').replace('<svg', '<svg class="cor-av"') : '') + '<div><b>Pino</b><span></span></div></div>' +
      '<div id="cor-ajuda"><p><b>Andar:</b> setas ou W A S D</p><p><b>Olhar:</b> arraste o mouse</p><p><b>Entrar:</b> tecla E ou o botão que aparece perto da porta</p></div>' +
      '<div id="cor-dica"></div>' +
      '<div id="cor-pad" aria-hidden="true"><i></i></div>' +
      '<div id="cor-btns"><button type="button" data-k="w" aria-label="Andar para frente">▲</button><button type="button" data-k="ArrowLeft" aria-label="Girar para a esquerda">◀</button><button type="button" data-k="s" aria-label="Andar para trás">▼</button><button type="button" data-k="ArrowRight" aria-label="Girar para a direita">▶</button></div>' +
      '<button id="cor-ent" type="button" hidden></button>' +
      '<div id="cor-flash"></div><div id="cor-conf" hidden><div><p><b>Projetos para TCC</b></p><p>Isto abre a loja MecaTech, em uma nova aba.</p>' +
      '<div class="cor-acts"><button type="button" id="cor-conf-ok" class="cor-bt cor-pri">Abrir em nova aba</button><button type="button" id="cor-conf-no" class="cor-bt">Voltar ao corredor</button></div></div></div>';
    el.querySelector('.cor-nm').textContent = nome || 'Visitante';
    document.body.appendChild(el); document.body.style.overflow = 'hidden';
    var cv = el.querySelector('#cor-cv'), dica = el.querySelector('#cor-dica'), ent = el.querySelector('#cor-ent'), pad = el.querySelector('#cor-pad'), conf = el.querySelector('#cor-conf');
    var toque = window.matchMedia && window.matchMedia('(pointer:coarse)').matches;
    dica.textContent = toque ? 'Use as setas ▲▼◀▶ para andar e girar, ou arraste o dedo na tela para olhar.' : 'Clique e arraste para olhar. Ande com W A S D ou as setas.';
    if (toque) el.classList.add('cor-toque'); pad.style.display = toque ? 'block' : 'none'; el.querySelector('#cor-btns').style.display = toque ? 'grid' : 'none'; el.querySelector('#cor-ajuda').style.display = toque ? 'none' : 'block';

    var leve = (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
    var R = new T.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' });
    R.setPixelRatio(leve ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));
    var S = new T.Scene(); S.background = new T.Color(0xdfe8f2); S.fog = new T.Fog(0xdfe8f2, 18, 46);
    var cam = new T.PerspectiveCamera(68, 1, 0.1, 60);
    function tam() { var w = el.clientWidth || innerWidth, h = el.clientHeight || innerHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); if (typeof posDrone === 'function' && drone) posDrone(); }

    S.add(new T.HemisphereLight(0xffffff, 0xb9c7d8, .95));
    [-5, -13, -21, -29].forEach(function (z) { var p = new T.PointLight(0xffffff, 0.18, 16); p.position.set(0, H - 0.6, z); S.add(p); });

    var brilho = []; /* objetos que também aparecem refletidos no piso */
    function neon(w, h, d, x, y, z, cor) { var m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: cor })); m.position.set(x, y, z); S.add(m); brilho.push(m); return m; }

    /* piso (translúcido, para mostrar o reflexo), teto e paredes */
    var piso = canvasTex(T, 256, 256, function (g, w, h) {
      g.fillStyle = '#D3DDE9'; g.fillRect(0, 0, w, h); g.fillStyle = '#E9EFF6'; g.fillRect(0, 0, w / 2, h / 2); g.fillRect(w / 2, h / 2, w / 2, h / 2);
      g.strokeStyle = '#AEBCCD'; g.lineWidth = 3; g.strokeRect(0, 0, w, h);
    });
    piso.wrapS = piso.wrapT = T.RepeatWrapping; piso.repeat.set(3, 18);
    var matPiso = new T.MeshLambertMaterial({ map: piso, transparent: true, opacity: leve ? 1 : 0.82 });
    var floor = new T.Mesh(new T.PlaneGeometry(W * 2, 36), matPiso); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, -17); S.add(floor);
    var teto = new T.Mesh(new T.PlaneGeometry(W * 2, 36), new T.MeshLambertMaterial({ color: 0xf4f7fb })); teto.rotation.x = Math.PI / 2; teto.position.set(0, H, -17); S.add(teto);
    var matParede = new T.MeshLambertMaterial({ color: 0xe6edf5 });
    function parede(s) { /* parede com um vão para cada porta, para enxergar a sala atrás */
      var sh = new T.Shape(); sh.moveTo(-18, -H / 2); sh.lineTo(18, -H / 2); sh.lineTo(18, H / 2); sh.lineTo(-18, H / 2); sh.lineTo(-18, -H / 2);
      ITENS.forEach(function (d) {
        if (d.lado !== s || d.tipo === 'tv') return;
        var c = s < 0 ? -(d.z + 17) : (d.z + 17), h = new T.Path(), x0 = c - 1.1, x1 = c + 1.1, y0 = 0.05 - H / 2, y1 = 2.65 - H / 2;
        h.moveTo(x0, y0); h.lineTo(x0, y1); h.lineTo(x1, y1); h.lineTo(x1, y0); h.lineTo(x0, y0); sh.holes.push(h);
      });
      return new T.ShapeGeometry(sh);
    }
    [-1, 1].forEach(function (s) {
      var p = new T.Mesh(parede(s), matParede); p.position.set(s * W, H / 2, -17); p.rotation.y = -s * Math.PI / 2; S.add(p);
      neon(0.06, 0.14, 36, s * (W - 0.03), 0.08, -17, 0x0068c9);
      neon(0.06, 0.1, 36, s * (W - 0.03), 3.05, -17, 0x5cc3ff);
      neon(0.06, 0.06, 36, s * (W - 0.03), 3.55, -17, 0x0068c9);
      neon(0.14, 0.05, 36, s * 1.5, H - 0.03, -17, 0x0068c9);
    });
    var fundo = new T.Mesh(new T.PlaneGeometry(W * 2, H), matParede); fundo.position.set(0, H / 2, FIM); S.add(fundo);
    var ini = new T.Mesh(new T.PlaneGeometry(W * 2, H), matParede); ini.position.set(0, H / 2, 2); ini.rotation.y = Math.PI; S.add(ini);
    for (var z = -3; z > -34; z -= 4) neon(1.8, 0.05, 0.32, 0, H - 0.03, z, 0xeaf3ff);
    /* tapete luminoso e setas no chão */
    var tap = new T.Mesh(new T.PlaneGeometry(1.5, 34), new T.MeshLambertMaterial({ color: 0x9cc8ef })); tap.rotation.x = -Math.PI / 2; tap.position.set(0, 0.01, -17); S.add(tap);
    neon(0.05, 0.02, 34, -0.75, 0.02, -17, 0x0068c9); neon(0.05, 0.02, 34, 0.75, 0.02, -17, 0x0068c9);
    var seta = canvasTex(T, 128, 128, function (g) { g.strokeStyle = '#0B1F45'; g.lineWidth = 12; g.lineCap = 'round'; g.lineJoin = 'round'; [30, 62, 94].forEach(function (y, i) { g.globalAlpha = 1 - i * 0.28; g.beginPath(); g.moveTo(24, y + 14); g.lineTo(64, y - 14); g.lineTo(104, y + 14); g.stroke(); }); });
    for (var za = -4; za > -33; za -= 6) { var sm = new T.Mesh(new T.PlaneGeometry(1.1, 1.1), new T.MeshBasicMaterial({ map: seta, transparent: true })); sm.rotation.x = -Math.PI / 2; sm.position.set(0, 0.03, za); S.add(sm); }

    /* plantas */
    function planta(x, z) {
      var g = new T.Group(); var vaso = new T.Mesh(new T.BoxGeometry(0.55, 0.6, 0.55), new T.MeshLambertMaterial({ color: 0xcfd6e2 })); vaso.position.y = 0.3; g.add(vaso);
      var verde = new T.MeshLambertMaterial({ color: 0x2f9e4f });
      for (var i = 0; i < 7; i++) { var f = new T.Mesh(new T.ConeGeometry(0.11, 0.95, 5), verde); var a = i / 7 * Math.PI * 2; f.position.set(Math.cos(a) * 0.16, 1.0, Math.sin(a) * 0.16); f.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); g.add(f); }
      var c = new T.Mesh(new T.ConeGeometry(0.1, 1.1, 5), verde); c.position.y = 1.15; g.add(c);
      g.position.set(x, 0, z); S.add(g);
    }
    [-12, -20, -28].forEach(function (zz) { planta(-2.6, zz); planta(2.6, zz); }); planta(-2.6, -3); planta(2.6, -3);

    /* itens: portas dos laboratórios, vitrine e TV */
    var itens = [];
    function lado(d) { var g = new T.Group(); g.position.set(d.lado * (W - 0.02), 0, d.z); g.rotation.y = -d.lado * Math.PI / 2; S.add(g); return g; }
    function moldura(g, larg, alt, cor) {
      [[0, alt, larg + 0.16, 0.08], [0, 0, larg + 0.16, 0.08]].forEach(function (b) { var m = new T.Mesh(new T.BoxGeometry(b[2], b[3], 0.1), new T.MeshBasicMaterial({ color: cor })); m.position.set(b[0], b[1], 0.02); g.add(m); });
      [-1, 1].forEach(function (s) { var m = new T.Mesh(new T.BoxGeometry(0.08, alt + 0.08, 0.1), new T.MeshBasicMaterial({ color: cor })); m.position.set(s * (larg / 2 + 0.04), alt / 2, 0.02); g.add(m); });
    }
    var salas = [], vivos = null, t0 = performance.now();
    function porta(d) {
      var g = lado(d), LW = 2.2, LH = 2.55;
      vivos = []; diorama(T, d, g, vivos); vivos.forEach(function (f) { salas.push({ z: d.z, f: f }); });
      moldura(g, LW, LH + 0.1, d.cor);
      var pivo = new T.Group(); pivo.position.set(0, 0, 0.05); g.add(pivo);
      var vidro = new T.Mesh(new T.BoxGeometry(LW, LH, 0.05), new T.MeshBasicMaterial({ color: d.cor, transparent: true, opacity: 0.2 })); vidro.position.set(0, LH / 2 + 0.05, 0.03); pivo.add(vidro);
      var barra = new T.Mesh(new T.BoxGeometry(0.05, 0.5, 0.07), new T.MeshBasicMaterial({ color: 0xe6ecf7 })); barra.position.set(LW / 2 - 0.15, 1.3, 0.06); pivo.add(barra);
      var topo = new T.Mesh(new T.BoxGeometry(LW, 0.07, 0.07), new T.MeshBasicMaterial({ color: d.cor })); topo.position.set(0, LH + 0.05, 0.05); pivo.add(topo);
      var pl = placa(T, d.n, d.cor, 2.7); pl.position.set(0, LH + 0.62, 0.02); g.add(pl); brilho.push(pl);
      d.grupo = g; d.pivo = pivo; d.desl = LW - 0.15; d.ang = 0; d.alvo = 0; d.x = d.lado * (W - 0.02); d.rotulo = d.rotulo || (d.tipo === 'lab' ? 'Entrar: ' + d.n : d.rotulo);
      itens.push(d);
    }
    function tv(d) {
      var g = lado(d);
      var cx = new T.Mesh(new T.BoxGeometry(2.8, 1.65, 0.12), new T.MeshLambertMaterial({ color: 0x0a0d18 })); cx.position.set(0, 1.9, -0.04); g.add(cx);
      var tela = canvasTex(T, 640, 360, function (c, w, h) {
        var gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#1b0a0a'); gr.addColorStop(1, '#3a0d12'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
        c.fillStyle = '#ff0000'; c.fillRect(w / 2 - 70, 70, 140, 100); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(w / 2 - 20, 95); c.lineTo(w / 2 + 28, 120); c.lineTo(w / 2 - 20, 145); c.fill();
        c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = 'bold 44px system-ui,Arial'; c.fillText('MecaTechExplora', w / 2, 240); c.font = '28px system-ui,Arial'; c.fillStyle = '#ffb3b3'; c.fillText('Assistir no YouTube', w / 2, 290);
      });
      var tm = new T.Mesh(new T.PlaneGeometry(2.6, 1.46), new T.MeshBasicMaterial({ map: tela })); tm.position.set(0, 1.9, 0.03); g.add(tm);
      var luz = new T.Mesh(new T.BoxGeometry(2.8, 0.06, 0.14), new T.MeshBasicMaterial({ color: 0xff2d2d })); luz.position.set(0, 1.04, 0); g.add(luz); brilho.push(luz);
      var pl = placa(T, 'Nosso canal', 0xff2d2d, 2.2); pl.position.set(0, 3.2, 0.02); g.add(pl); brilho.push(pl);
      d.x = d.lado * W; itens.push(d);
    }
    ITENS.forEach(function (d) { d = Object.assign({}, d); if (d.tipo === 'tv') tv(d); else porta(d); });

    /* saída e logo no fundo do corredor */
    var saida = { tipo: 'saida', n: 'SAÍDA', cor: 0xe04040, lado: 0, z: FIM, rotulo: 'Sair do MecaTech LAB' };
    (function () {
      var g = new T.Group(); g.position.set(0, 0, FIM + 0.02); S.add(g);
      var mold = new T.Mesh(new T.BoxGeometry(2.5, 2.7, 0.1), new T.MeshBasicMaterial({ color: 0xe04040 })); mold.position.set(0, 1.35, 0.03); g.add(mold);
      var luz = new T.Mesh(new T.PlaneGeometry(2.2, 2.55), new T.MeshBasicMaterial({ color: 0xf4fbff })); luz.position.set(0, 1.28, 0.09); g.add(luz);
      var pv = new T.Group(); pv.position.set(0, 0, 0.12); g.add(pv);
      var pn = new T.Mesh(new T.BoxGeometry(2.2, 2.55, 0.05), new T.MeshBasicMaterial({ color: 0x9fc8ff, transparent: true, opacity: 0.35 })); pn.position.set(0, 1.28, 0.03); pv.add(pn);
      var pl = placa(T, 'SAÍDA', 0xe04040, 1.3); pl.position.set(0, 2.86, 0.1); g.add(pl); brilho.push(pl);
      var logo = new T.Mesh(new T.PlaneGeometry(4.2, 0.933), new T.MeshBasicMaterial({ transparent: true }));
      var lc = document.createElement('canvas'); lc.width = 1080; lc.height = 240; var lg = lc.getContext('2d'), lt = new T.CanvasTexture(lc);
      function desenhaLogo(img) {
        lg.clearRect(0, 0, 1080, 240); lg.fillStyle = '#070d1ce6'; lg.fillRect(0, 0, 1080, 240); lg.strokeStyle = '#1e90ff'; lg.lineWidth = 6; lg.strokeRect(3, 3, 1074, 234);
        var x0 = 70; if (img) { lg.drawImage(img, 40, 30, 180, 180); x0 = 250; }
        lg.textBaseline = 'middle'; lg.font = 'bold 110px system-ui,Arial'; lg.fillStyle = '#ffffff'; lg.fillText('MECA', x0, 100); var w1 = lg.measureText('MECA ').width;
        lg.fillStyle = '#29b6ff'; lg.fillText('TECH', x0 + w1, 100); var w2 = lg.measureText('TECH ').width; lg.font = 'bold 70px system-ui,Arial'; lg.fillText('LAB', x0 + w1 + w2 + 10, 112);
        lg.font = '36px system-ui,Arial'; lg.fillStyle = '#cfe3ff'; lg.fillText('Aprender  •  Explorar  •  Inovar', x0 + 4, 196);
        lt.needsUpdate = true;
      }
      desenhaLogo(null); logo.material.map = lt;
      var im = new Image(); im.onload = function () { try { desenhaLogo(im); } catch (e) {} }; im.src = ROOT + 'imagens/logo.svg';
      logo.position.set(0, 3.52, 0.04); g.add(logo); brilho.push(logo);
      saida.grupo = g; saida.pivo = pv; saida.desl = 2.05; saida.ang = 0; saida.alvo = 0; saida.x = 0; itens.push(saida);
    })();

    /* reflexo no piso: cópias espelhadas dos objetos brilhantes */
    var esp = new T.Group(); esp.scale.y = -1; S.add(esp);
    S.updateMatrixWorld(true);
    brilho.forEach(function (o) { var c = o.clone(); o.getWorldPosition(c.position); o.getWorldQuaternion(c.quaternion); esp.add(c); });
    if (leve) esp.visible = false;

    /* câmera dentro da cena, para o drone-guia acompanhar a tela */
    S.add(cam);
    var drone = new T.Group(); cam.add(drone); drone.visible = false;
    var orbe = new T.Mesh(new T.SphereGeometry(0.075, 16, 12), new T.MeshBasicMaterial({ color: 0x00d4ff })); drone.add(orbe);
    var anel = new T.Mesh(new T.TorusGeometry(0.12, 0.012, 8, 28), new T.MeshBasicMaterial({ color: 0xbff3ff })); anel.rotation.x = 1.2; drone.add(anel);
    var halo = new T.Mesh(new T.SphereGeometry(0.115, 14, 10), new T.MeshBasicMaterial({ color: 0x00d4ff, transparent: true, opacity: 0.18 })); drone.add(halo);
    function posDrone() { var hh = Math.tan(34 * Math.PI / 180) * 1.4; drone.userData.bx = -hh * cam.aspect * 0.8; drone.userData.by = hh * 0.66; }
    posDrone();

    /* som (começa desligado; a pessoa liga no botão) */
    var som = null; try { som = criarSom(); } catch (e) { som = null; }
    var btSom = el.querySelector('#cor-som');
    function pintaSom() { var on = !!(som && som.ativo()); btSom.textContent = on ? '🔊' : '🔇'; btSom.setAttribute('aria-pressed', String(on)); btSom.setAttribute('aria-label', on ? 'Desligar o som' : 'Ligar o som'); }
    function tocar(f) { try { if (som) som[f](); } catch (e) {} }
    if (!som) btSom.style.display = 'none';
    btSom.onclick = function () { if (!som) return; try { som.ligar(!som.ativo()); localStorage.setItem('mt_som', som.ativo() ? '1' : '0'); } catch (e) {} pintaSom(); };
    try { if (som && localStorage.getItem('mt_som') === '1') { var armar = function (ev) { if (ev && ev.target && ev.target.closest && ev.target.closest('#cor-som')) return; el.removeEventListener('pointerdown', armar, true); el.removeEventListener('touchend', armar, true); try { if (!som.ativo()) { som.ligar(true); pintaSom(); } } catch (e) {} }; el.addEventListener('pointerdown', armar, true); el.addEventListener('touchend', armar, true); } } catch (e) {}
    pintaSom();

    /* guia MECA: balões que aparecem letra por letra */
    var guia = el.querySelector('#cor-guia'), fila = [], falando = false, temp = null, digita = null;
    var atualFixa = false;
    function prox() {
      clearTimeout(temp); if (digita) { clearInterval(digita); digita = null; }
      var m = fila.shift(); if (!m) { falando = false; atualFixa = false; guia.hidden = true; return; }
      falando = true; atualFixa = !!m[2]; guia.hidden = false; var sp = guia.querySelector('span'), i = 0; sp.textContent = '';
      if (reduz) { sp.textContent = m[0]; } else {
        digita = setInterval(function () { i += 4; sp.textContent = m[0].slice(0, i); if (i % 8 === 0) tocar('fala'); if (i >= m[0].length) { sp.textContent = m[0]; clearInterval(digita); digita = null; } }, 22);
      }
      guia.classList.toggle('fala', true); setTimeout(function () { guia.classList.remove('fala'); }, Math.min(2200, m[0].length * 14));
      temp = setTimeout(prox, m[1] + (reduz ? 0 : m[0].length * 6));
    }
    /* mensagem nova substitui a anterior (sem fila acumulada), exceto as marcadas como fixas (apresentação e parabéns) */
    function dizer(txt, ms, fixa) {
      if (!txt) return;
      fila = fila.filter(function (x) { return x[2]; });
      fila.push([txt, ms || 3200, fixa]);
      if (!falando || !atualFixa) prox();
    }
    guia.onclick = function () { prox(); };
    var DICAS = {
      robotica: 'Robótica industrial: mova os 6 eixos, pegue a peça e trate um alarme.',
      multimetro: 'Multímetro: meça tensão e teste continuidade sem queimar nada.',
      circuitos: 'Circuitos: ligue pilha, resistor e LED e veja a corrente passar.',
      clp: 'CLP: ligue botão e lâmpada e ache o fio solto.',
      motor: 'Motor trifásico: ligue, inverta o giro e descubra a falta de fase.',
      comandos: 'Comandos elétricos: contatora, disjuntor, relé e os defeitos que eles dão.',
      tv: 'Este é o nosso canal no YouTube, o MecaTechExplora.',
      tcc: 'Aqui ficam projetos prontos de Arduino, com lista de componentes, para o seu TCC.',
      saida: 'Esta é a saída. Ela volta ao início, para outra pessoa entrar.'
    };
    var ditas = {};

    /* missão: conhecer as 5 salas (chegar perto de cada porta) */
    var selos; try { selos = JSON.parse(sessionStorage.getItem('mt_selos') || '[]'); } catch (e) { selos = []; }
    var miss = el.querySelector('#cor-missao'), dwell = 0;
    function pintaMissao() { miss.querySelector('b').textContent = selos.length; miss.classList.toggle('ok', selos.length >= NS); }
    function salvaSelos() { try { sessionStorage.setItem('mt_selos', JSON.stringify(selos)); } catch (e) {} }
    function ganhaSelo(d) {
      selos.push(d.sala); salvaSelos(); pintaMissao(); tocar('acorde');
      if (selos.length >= NS) { try { localStorage.setItem('mt_selo_ok', '1'); if (window.mtChip) window.mtChip(); } catch (e) {} }
      if (selos.length >= NS) {
        dizer('Parabéns! Você conheceu todas as salas e ganhou o Selo de Explorador.', 5000, true);
        var jaDeu = false; try { jaDeu = sessionStorage.getItem('mt_selo_cert') === '1'; sessionStorage.setItem('mt_selo_cert', '1'); } catch (e) {}
        if (!jaDeu) setTimeout(function () { if (aberto && window.MTA) window.MTA.certificado({ titulo: 'Selo de Explorador', texto: 'Percorreu o corredor do MecaTech LAB e conheceu os laboratórios virtuais.' }); }, 3000);
      } else fila.push(['Sala conhecida: ' + d.n + '! ' + selos.length + ' de ' + NS + '.', 1800, true]); if (!falando) prox();
    }
    pintaMissao();
    var conv = /[?&]conv=1/.test(location.search);
    dizer((conv ? 'Que bom que você veio pelo convite, ' : 'Oi, ') + (nome || 'visitante') + '! Eu sou o Pino, técnico aqui. Ande pelo corredor e chegue perto das portas.', 3500, true);
    if (selos.length > 0 && selos.length < NS) dizer('Você já conheceu ' + selos.length + ' de ' + NS + ' salas. Faltam ' + (NS - selos.length) + '.', 3000, true);

    /* jogador */
    var P = { x: 0, z: -1.2, yaw: 0, pit: 0 };
    var teclas = {}, joy = { x: 0, y: 0 }, perto = null, indo = null, vivo = true, pausa = false;
    var VEL = 3.0;
    function perto_() {
      var m = null, md = 1e9;
      itens.forEach(function (d) {
        var dz = d.z - P.z, dist, lim;
        if (d.tipo === 'saida') { dist = Math.abs(dz) + Math.abs(P.x) * 0.5; lim = 2.6; }
        else { dist = Math.sqrt(Math.pow(Math.abs(d.x - P.x) - 1.5, 2) * 0.5 + dz * dz); lim = 1.6; if ((d.lado < 0 && P.x > 0.6) || (d.lado > 0 && P.x < -0.6)) dist = 99; }
        if (dist < lim && dist < md) { md = dist; m = d; }
      });
      return m;
    }
    function acionar() {
      if (indo || pausa || !perto) return;
      var d = perto;
      if (d.tipo === 'tv') { tocar('bip'); abrirLink(YOUTUBE); return; }
      if (d.tipo === 'loja') { pausa = true; conf.hidden = false; ent.hidden = true; el.querySelector('#cor-conf-ok').focus(); return; }
      indo = { d: d, t: 0 }; ent.hidden = true; tocar('acorde');
    }
    ent.onclick = acionar;
    el.querySelector('#cor-conf-ok').onclick = function () { abrirLink(HOTMART); conf.hidden = true; pausa = false; };
    el.querySelector('#cor-conf-no').onclick = function () { conf.hidden = true; pausa = false; };

    function tecla(e, v) {
      var k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (e.target && (e.target.tagName === 'BUTTON') && (k === 'Enter' || k === ' ')) return;
      if ('wasd'.indexOf(k) >= 0 && k.length === 1 || /^Arrow/.test(k)) { teclas[k] = v; e.preventDefault(); }
      if (v && (k === 'e' || k === 'Enter')) { acionar(); e.preventDefault(); }
      if (v && k === 'Escape') { if (pausa) { conf.hidden = true; pausa = false; } else fechar(); }
    }
    var kd = function (e) { tecla(e, true); }, ku = function (e) { tecla(e, false); };
    document.addEventListener('keydown', kd); document.addEventListener('keyup', ku);
    /* botões de seta na tela (funcionam em qualquer celular) */
    Array.prototype.forEach.call(el.querySelectorAll('#cor-btns button'), function (b) {
      var k = b.getAttribute('data-k');
      function liga(e) { e.preventDefault(); e.stopPropagation(); teclas[k] = true; b.classList.add('on'); }
      function desl(e) { e.preventDefault(); e.stopPropagation(); teclas[k] = false; b.classList.remove('on'); }
      b.addEventListener('touchstart', liga, { passive: false }); b.addEventListener('touchend', desl, { passive: false }); b.addEventListener('touchcancel', desl, { passive: false });
      b.addEventListener('mousedown', liga); b.addEventListener('mouseup', desl); b.addEventListener('mouseleave', desl);
    });
    var olhar = null, ptsJoy = null, ox = 0, oy = 0;
    function iniJoy(id, x, y) { ptsJoy = { id: id, x: x, y: y }; pad.style.left = (x - 55) + 'px'; pad.style.top = (y - 55) + 'px'; pad.style.bottom = 'auto'; }
    function movJoy(x, y) {
      var dx = x - ptsJoy.x, dy = y - ptsJoy.y, m = Math.min(1, Math.hypot(dx, dy) / 50), a = Math.atan2(dy, dx);
      joy.x = Math.cos(a) * m; joy.y = Math.sin(a) * m; pad.firstChild.style.transform = 'translate(' + (joy.x * 40) + 'px,' + (joy.y * 40) + 'px)';
    }
    function fimJoy() { ptsJoy = null; joy.x = joy.y = 0; pad.firstChild.style.transform = ''; pad.style.left = ''; pad.style.top = ''; pad.style.bottom = ''; }
    function movOlhar(x, y) { P.yaw -= (x - ox) * 0.005; P.pit = Math.max(-0.9, Math.min(0.9, P.pit - (y - oy) * 0.005)); ox = x; oy = y; }
    /* mouse e caneta: eventos de ponteiro */
    cv.addEventListener('pointerdown', function (e) { if (e.pointerType === 'touch') return; cv.setPointerCapture(e.pointerId); olhar = { id: e.pointerId }; ox = e.clientX; oy = e.clientY; });
    cv.addEventListener('pointermove', function (e) { if (e.pointerType === 'touch' || !olhar || e.pointerId !== olhar.id) return; movOlhar(e.clientX, e.clientY); });
    function soltaP(e) { if (e.pointerType !== 'touch' && olhar && e.pointerId === olhar.id) olhar = null; }
    cv.addEventListener('pointerup', soltaP); cv.addEventListener('pointercancel', soltaP);
    /* celular: eventos de toque (o Safari do iPhone cancela o gesto de ponteiro e trata como rolagem) */
    cv.addEventListener('touchstart', function (e) {
      e.preventDefault();
      for (var i = 0; i < e.changedTouches.length; i++) {
        var t = e.changedTouches[i];
        if (!ptsJoy && t.clientX < innerWidth * 0.45) iniJoy(t.identifier, t.clientX, t.clientY);
        else if (!olhar) { olhar = { id: t.identifier, toque: true }; ox = t.clientX; oy = t.clientY; }
      }
    }, { passive: false });
    cv.addEventListener('touchmove', function (e) {
      e.preventDefault();
      for (var i = 0; i < e.changedTouches.length; i++) {
        var t = e.changedTouches[i];
        if (ptsJoy && t.identifier === ptsJoy.id) movJoy(t.clientX, t.clientY);
        else if (olhar && olhar.toque && t.identifier === olhar.id) movOlhar(t.clientX, t.clientY);
      }
    }, { passive: false });
    function fimToque(e) {
      e.preventDefault();
      for (var i = 0; i < e.changedTouches.length; i++) {
        var t = e.changedTouches[i];
        if (ptsJoy && t.identifier === ptsJoy.id) fimJoy();
        if (olhar && olhar.toque && t.identifier === olhar.id) olhar = null;
      }
    }
    cv.addEventListener('touchend', fimToque, { passive: false }); cv.addEventListener('touchcancel', fimToque, { passive: false });
    el.addEventListener('touchmove', function (e) { if (e.target === el || e.target === cv) e.preventDefault(); }, { passive: false });
    el.querySelector('#cor-lista').onclick = function () { fechar(); if (op.aoFechar) op.aoFechar(); var s = document.getElementById('laboratorios'); if (s) s.scrollIntoView(); };

    var ultimo = performance.now(), raf = 0, nq = 0, soma = 0, V = { x: 0, z: 0 }, roll = 0, fase = 0, fake = false, semNeg = false, fov = 68, flash = el.querySelector('#cor-flash');
    function quadro(now) {
      if (!vivo) return; raf = requestAnimationFrame(quadro);
      if (window.__fakeNow !== undefined) { now = window.__fakeNow; if (!fake) { fake = true; ultimo = now; } } /* relógio controlado (gravação de vídeo) */
      var dt = Math.max(0, Math.min(0.05, (now - ultimo) / 1000)); ultimo = now;
      /* se o aparelho estiver lento, liga o modo leve sozinho */
      if (!leve && ++nq > 20) { soma += dt; if (nq === 110) { if (soma / 90 > 0.04) { leve = true; esp.visible = false; matPiso.opacity = 1; R.setPixelRatio(1); tam(); } } }
      var fw = 0, st = 0, giro = 0, mov = 0;
      if (!indo) {
        if (!pausa) {
          if (teclas.w || teclas.ArrowUp) fw += 1; if (teclas.s || teclas.ArrowDown) fw -= 1;
          if (teclas.d) st += 1; if (teclas.a) st -= 1;
          if (teclas.ArrowLeft) giro += 1; if (teclas.ArrowRight) giro -= 1;
          fw -= joy.y; st += joy.x;
        }
        P.yaw += giro * 1.8 * dt;
        var n = Math.hypot(fw, st); if (n > 1) { fw /= n; st /= n; }
        var sy = Math.sin(P.yaw), cy = Math.cos(P.yaw), k = 1 - Math.exp(-dt * 9);
        /* aceleração e frenagem suaves */
        V.x += ((-sy * fw + cy * st) * VEL - V.x) * k; V.z += ((-cy * fw - sy * st) * VEL - V.z) * k;
        P.x += V.x * dt; P.z += V.z * dt;
        P.x = Math.max(-W + 0.55, Math.min(W - 0.55, P.x)); P.z = Math.max(FIM + 0.7, Math.min(-0.6, P.z));
        mov = Math.hypot(V.x, V.z) / VEL;
        var alvoRoll = -st * 0.025; roll += (alvoRoll - roll) * Math.min(1, dt * 6);
      } else {
        var d = indo.d, tx, tz;
        if (d.tipo === 'saida') { tx = 0; tz = d.z + 0.2; } else { tx = d.x - d.lado * 0.6; tz = d.z; }
        var dx = tx - P.x, dz = tz - P.z, dist = Math.hypot(dx, dz);
        var alvoYaw = d.tipo === 'saida' ? 0 : (d.lado < 0 ? Math.PI / 2 : -Math.PI / 2);
        var dy = Math.atan2(Math.sin(alvoYaw - P.yaw), Math.cos(alvoYaw - P.yaw)); P.yaw += dy * Math.min(1, dt * 6);
        P.pit *= 0.9; V.x = V.z = 0; roll *= 0.9;
        if (dist > 0.05 && indo.t > 0.3) { var ease = Math.min(1, (indo.t - 0.3) / 0.8), pp = Math.min(1, (0.8 + 1.6 * ease) * dt / dist); P.x += dx * pp; P.z += dz * pp; mov = 0.6; }
        indo.t += dt;
        if (indo.t > 1.0) flash.style.opacity = 1;
        if (indo.t > (reduz ? 0.2 : 1.7) && !indo.fim) { indo.fim = true; vivo = false; if (d.tipo === 'saida') sairDaConta(); else location.href = ROOT + d.url; }
      }
      /* portas de correr: abrem sozinhas quando a pessoa se aproxima */
      itens.forEach(function (d) {
        if (!d.pivo) return;
        var novoAlvo = (indo && indo.d === d) || Math.hypot(P.x - d.x, P.z - d.z) < 4.2 ? 1 : 0;
        if (novoAlvo !== d.alvo) { d.alvo = novoAlvo; if (Math.hypot(P.x - d.x, P.z - d.z) < 9) tocar('porta'); }
        d.ang += (d.alvo - d.ang) * Math.min(1, dt * 4); d.pivo.position.x = -d.desl * d.ang;
      });
      /* salas animadas (só as próximas) */
      var tt = (now - t0) / 1000; salas.forEach(function (sv) { if (Math.abs(sv.z - P.z) < 14) sv.f(tt); });
      /* câmera com peso: balanço dos passos, abertura de campo ao correr e zoom ao se aproximar */
      fase += mov * dt * 8.5;
      if (mov > 0.35 && (Math.sin(fase) < 0) !== semNeg) { semNeg = Math.sin(fase) < 0; tocar('passo'); }
      var fovAlvo = 68 + mov * 3.5 - (perto ? 5 : 0); fov += (fovAlvo - fov) * Math.min(1, dt * 5);
      if (Math.abs(cam.fov - fov) > 0.01) { cam.fov = fov; cam.updateProjectionMatrix(); }
      cam.position.set(P.x, 1.65 + Math.sin(fase) * 0.035 * mov, P.z); cam.rotation.set(P.pit, P.yaw, roll + Math.cos(fase * 0.5) * 0.004 * mov, 'YXZ');
      if (!indo && !pausa) itens.forEach(function (d) { var ch = d.sala || d.tipo; if (d.tipo === 'saida' || ditas[ch] || Math.abs(d.z - P.z) > 4 || (d.lado < 0 && P.x > 0.6) || (d.lado > 0 && P.x < -0.6)) return; ditas[ch] = 1; dizer(DICAS[ch] || '', 2800); });
      var pr = (indo || pausa) ? null : perto_();
      if (pr !== perto) {
        perto = pr; dwell = 0;
        if (pr) { ent.textContent = pr.rotulo; ent.hidden = false; var ch = pr.sala || pr.tipo; if (!ditas[ch]) { ditas[ch] = 1; dizer(DICAS[ch] || '', 3200); tocar('bip'); } } else ent.hidden = true;
      }
      if (perto && perto.tipo === 'lab') { dwell += dt; if (dwell > 1.2 && selos.indexOf(perto.sala) < 0) ganhaSelo(perto); }
      /* drone-guia flutuando no canto da tela */
      drone.position.set(drone.userData.bx, drone.userData.by + Math.sin(now / 420) * 0.025, -1.4); anel.rotation.z += dt * 2.2; halo.scale.setScalar(1 + (falando ? 0.18 * Math.sin(now / 90) : 0.05 * Math.sin(now / 500)));
      R.render(S, cam);
    }
    window.addEventListener('resize', tam); tam(); raf = requestAnimationFrame(quadro);
    aberto = { el: el, parar: function () { vivo = false; clearTimeout(temp); clearInterval(digita); try { if (som && som.ativo()) som.ligar(false); } catch (e) {} cancelAnimationFrame(raf); document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku); window.removeEventListener('resize', tam); try { R.dispose(); } catch (e) {} } };
    window.__cor = { P: P, itens: itens, acionar: acionar, teclas: teclas, V: V, drone: drone };
    if (op.aoAbrir) op.aoAbrir();
  }
  window.MTCorredor = { abrir: abrir, fechar: fechar };
})();
