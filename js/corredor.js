/* MecaTech LAB: corredor 3D em primeira pessoa para escolher o laboratório (só na página inicial).
   Carrega o Three.js sob demanda. Sem WebGL, não abre: o menu normal da página continua valendo.
   Tem também uma TV do canal no YouTube e a vitrine "Projetos para TCC" (Hotmart), ambas abrindo em nova aba. */
(function () {
  'use strict';
  var BASE = new URL('./', document.currentScript.src).href;
  var ROOT = new URL('../', document.currentScript.src).href;
  var YOUTUBE = 'https://youtube.com/@mecatechexplora?si=Xlm0DWXoSkHV9nT5';
  var HOTMART = 'https://mecatechexplora.hotmart.host/projetos';
  /* itens do corredor: lado -1 = parede esquerda, 1 = direita */
  var ITENS = [
    { tipo: 'lab', n: 'Robótica industrial', sala: 'robotica', url: 'laboratorios/robotica.html', cor: 0xff6a00, lado: -1, z: -8 },
    { tipo: 'lab', n: 'Multímetro', sala: 'multimetro', url: 'laboratorios/multimetro.html', cor: 0xffd23f, lado: 1, z: -8 },
    { tipo: 'lab', n: 'Circuitos', sala: 'circuitos', url: 'laboratorios/circuitos.html', cor: 0x00d4ff, lado: -1, z: -16 },
    { tipo: 'lab', n: 'CLP', sala: 'clp', url: 'laboratorios/clp.html', cor: 0x4cd964, lado: 1, z: -16 },
    { tipo: 'lab', n: 'Motor trifásico', sala: 'motor', url: 'laboratorios/motor.html', cor: 0xb388ff, lado: -1, z: -24 },
    { tipo: 'tv', n: 'YouTube', cor: 0xff2d2d, lado: 1, z: -24, rotulo: 'Assistir no YouTube' },
    { tipo: 'loja', n: 'Projetos para TCC', sala: 'tcc', cor: 0xffc400, lado: -1, z: -31, rotulo: 'Ver projetos para TCC' }
  ];
  var W = 3, H = 4, FIM = -34, aberto = null;
  var reduz = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function temWebGL() { try { var c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl'))); } catch (e) { return false; } }
  function carregar(cb, erro) {
    if (window.THREE) return cb();
    var s = document.createElement('script'); s.src = BASE + 'vendor/three.min.js'; s.onload = cb; s.onerror = erro; document.head.appendChild(s);
  }
  function sairDaConta() {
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
  function sala(T, tipo) {
    return canvasTex(T, 340, 460, function (g, w, h) {
      var gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f2f8ff'); gr.addColorStop(1, '#c4d6ee'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = '#8da3c4'; g.fillRect(0, h * 0.74, w, h * 0.26);
      g.fillStyle = '#ffffffcc'; g.fillRect(40, 16, w - 80, 10); g.fillRect(40, 60, w - 80, 6);
      g.fillStyle = '#5a6b8c'; g.fillRect(30, 330, 280, 18); g.fillRect(50, 348, 10, 70); g.fillRect(280, 348, 10, 70);
      if (tipo === 'robotica') {
        g.fillStyle = '#3a3f4a'; g.fillRect(135, 300, 70, 30);
        g.fillStyle = '#ff6a00'; g.save(); g.translate(170, 300); g.rotate(-0.35); g.fillRect(-11, -120, 22, 125);
        g.translate(0, -120); g.rotate(1.15); g.fillRect(-9, -105, 18, 110); g.translate(0, -105); g.rotate(0.6); g.fillStyle = '#444'; g.fillRect(-10, -26, 20, 28); g.fillStyle = '#ccc'; g.fillRect(-12, -40, 6, 16); g.fillRect(6, -40, 6, 16); g.restore();
        g.fillStyle = '#ff9a40'; [[170, 300], [150, 188], [225, 160]].forEach(function (c) { g.beginPath(); g.arc(c[0], c[1], 13, 0, 7); g.fill(); });
        g.fillStyle = '#ffd23f'; g.fillRect(238, 310, 26, 20);
      } else if (tipo === 'circuitos') {
        g.fillStyle = '#1f8a4c'; g.fillRect(50, 190, 240, 140); g.strokeStyle = '#d9f5e3'; g.lineWidth = 3;
        g.beginPath(); g.moveTo(70, 230); g.lineTo(150, 230); g.lineTo(150, 290); g.lineTo(270, 290); g.moveTo(70, 300); g.lineTo(200, 300); g.lineTo(200, 220); g.lineTo(270, 220); g.stroke();
        g.fillStyle = '#e8d8a8'; g.fillRect(100, 218, 40, 24); g.fillStyle = '#c33'; g.fillRect(108, 218, 5, 24); g.fillRect(122, 218, 5, 24);
        g.fillStyle = '#ff3b3b'; g.shadowColor = '#ff3b3b'; g.shadowBlur = 24; g.beginPath(); g.arc(240, 255, 16, 0, 7); g.fill(); g.shadowBlur = 0;
        g.fillStyle = '#222'; g.fillRect(70, 270, 44, 30);
      } else if (tipo === 'multimetro') {
        g.fillStyle = '#ffd23f'; g.fillRect(95, 110, 150, 240); g.fillStyle = '#222'; g.fillRect(95, 110, 150, 6);
        g.fillStyle = '#a8e6a8'; g.fillRect(110, 130, 120, 56); g.fillStyle = '#1b3a1b'; g.font = 'bold 36px monospace'; g.textAlign = 'right'; g.fillText('9.00', 222, 172);
        g.fillStyle = '#222'; g.beginPath(); g.arc(170, 262, 44, 0, 7); g.fill(); g.fillStyle = '#ffd23f'; g.fillRect(166, 222, 8, 26);
        g.strokeStyle = '#d42'; g.lineWidth = 5; g.beginPath(); g.moveTo(130, 350); g.lineTo(80, 400); g.stroke(); g.strokeStyle = '#111'; g.beginPath(); g.moveTo(210, 350); g.lineTo(262, 400); g.stroke();
      } else if (tipo === 'clp') {
        g.fillStyle = '#d3d9e4'; g.fillRect(40, 170, 260, 160); g.fillStyle = '#9aa6bb'; g.fillRect(40, 170, 260, 14);
        for (var i = 0; i < 4; i++) { g.fillStyle = '#eef1f7'; g.fillRect(56 + i * 62, 196, 54, 120); g.fillStyle = '#3aa95b'; for (var k = 0; k < 4; k++) { g.beginPath(); g.arc(70 + i * 62, 214 + k * 16, 4, 0, 7); g.fill(); } g.fillStyle = '#556'; g.fillRect(64 + i * 62, 280, 38, 24); }
        g.fillStyle = '#4cd964'; g.fillRect(250, 210, 34, 16);
      } else if (tipo === 'motor') {
        g.fillStyle = '#2f6fb3'; g.fillRect(70, 230, 190, 100);
        g.fillStyle = '#245a93'; for (var j = 0; j < 9; j++) g.fillRect(82 + j * 20, 230, 8, 100);
        g.fillStyle = '#aab'; g.fillRect(260, 268, 40, 14); g.fillStyle = '#444'; g.fillRect(120, 202, 70, 30); g.fillStyle = '#f5c518'; g.fillRect(130, 212, 8, 8); g.fillRect(146, 212, 8, 8); g.fillRect(162, 212, 8, 8);
        g.fillStyle = '#556'; g.fillRect(60, 330, 210, 10);
      } else if (tipo === 'tcc') {
        var gd = g.createLinearGradient(0, 0, 0, h); gd.addColorStop(0, '#3a2c08'); gd.addColorStop(1, '#14100a'); g.fillStyle = gd; g.fillRect(0, 0, w, h);
        g.fillStyle = '#0b7a82'; g.fillRect(50, 230, 240, 120); g.fillStyle = '#111'; g.fillRect(130, 260, 70, 38); g.fillStyle = '#d8c26a'; for (var q = 0; q < 12; q++) g.fillRect(60 + q * 19, 236, 8, 8);
        g.fillStyle = '#f4efe2'; g.fillRect(70, 84, 120, 124); g.fillStyle = '#b9a35a'; for (var m = 0; m < 6; m++) g.fillRect(84, 100 + m * 17, 92 - (m % 3) * 14, 6);
        g.fillStyle = '#ffc400'; g.font = 'bold 56px system-ui,Arial'; g.textAlign = 'left'; g.fillText('TCC', 200, 150);
        g.font = 'bold 18px system-ui,Arial'; g.fillStyle = '#ffe9a0'; g.fillText('Arduino', 202, 178);
      }
    });
  }
  function placa(T, txt, cor, larg, sub) {
    var t = canvasTex(T, 512, 128, function (g, w, h) {
      g.fillStyle = '#0a1226'; g.fillRect(0, 0, w, h); g.fillStyle = hex(cor); g.fillRect(0, 0, w, 8); g.fillRect(0, h - 8, w, 8);
      g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
      var f = 56; g.font = 'bold ' + f + 'px system-ui,Arial'; while (g.measureText(txt).width > w - 40 && f > 20) { f -= 4; g.font = 'bold ' + f + 'px system-ui,Arial'; }
      g.fillText(txt, w / 2, sub ? h / 2 - 8 : h / 2 + 2);
      if (sub) { g.font = '24px system-ui,Arial'; g.fillStyle = '#9fb4d8'; g.fillText(sub, w / 2, h - 26); }
    });
    return new T.Mesh(new T.PlaneGeometry(larg, larg / 4), new T.MeshBasicMaterial({ map: t }));
  }

  function montar(op) {
    var T = window.THREE, nome = (op.nome || '').trim();
    var el = document.createElement('div'); el.id = 'cor'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Corredor dos laboratórios do MecaTech LAB');
    el.innerHTML = '<canvas id="cor-cv" aria-label="Corredor 3D"></canvas>' +
      '<div id="cor-top"><div class="cor-id"><i></i><span class="cor-nm"></span></div>' +
      '<button id="cor-lista" type="button" class="cor-bt">Ver lista de laboratórios</button></div>' +
      '<div id="cor-ajuda"><p><b>Andar:</b> setas ou W A S D</p><p><b>Olhar:</b> arraste o mouse</p><p><b>Entrar:</b> tecla E ou o botão que aparece perto da porta</p></div>' +
      '<div id="cor-dica"></div>' +
      '<div id="cor-pad" aria-hidden="true"><i></i></div>' +
      '<button id="cor-ent" type="button" hidden></button>' +
      '<div id="cor-conf" hidden><div><p><b>Projetos para TCC</b></p><p>Isto abre a área oficial do MecaTechExplora na Hotmart, em uma nova aba.</p>' +
      '<div class="cor-acts"><button type="button" id="cor-conf-ok" class="cor-bt cor-pri">Abrir em nova aba</button><button type="button" id="cor-conf-no" class="cor-bt">Voltar ao corredor</button></div></div></div>';
    el.querySelector('.cor-nm').textContent = nome || 'Visitante';
    document.body.appendChild(el); document.body.style.overflow = 'hidden';
    var cv = el.querySelector('#cor-cv'), dica = el.querySelector('#cor-dica'), ent = el.querySelector('#cor-ent'), pad = el.querySelector('#cor-pad'), conf = el.querySelector('#cor-conf');
    var toque = window.matchMedia && window.matchMedia('(pointer:coarse)').matches;
    dica.textContent = toque ? 'Arraste a bolinha para andar e o outro lado da tela para olhar.' : 'Clique e arraste para olhar. Ande com W A S D ou as setas.';
    pad.style.display = toque ? 'block' : 'none'; el.querySelector('#cor-ajuda').style.display = toque ? 'none' : 'block';

    var leve = (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
    var R = new T.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' });
    R.setPixelRatio(leve ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));
    var S = new T.Scene(); S.background = new T.Color(0x050a18); S.fog = new T.Fog(0x08112a, 16, 40);
    var cam = new T.PerspectiveCamera(68, 1, 0.1, 60);
    function tam() { var w = el.clientWidth || innerWidth, h = el.clientHeight || innerHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }

    S.add(new T.HemisphereLight(0xdfe9ff, 0x4a5878, 1.45));
    [-5, -13, -21, -29].forEach(function (z) { var p = new T.PointLight(0xcfe3ff, 0.8, 16); p.position.set(0, H - 0.6, z); S.add(p); });

    var brilho = []; /* objetos que também aparecem refletidos no piso */
    function neon(w, h, d, x, y, z, cor) { var m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: cor })); m.position.set(x, y, z); S.add(m); brilho.push(m); return m; }

    /* piso (translúcido, para mostrar o reflexo), teto e paredes */
    var piso = canvasTex(T, 256, 256, function (g, w, h) {
      g.fillStyle = '#1a2640'; g.fillRect(0, 0, w, h); g.fillStyle = '#202d4c'; g.fillRect(0, 0, w / 2, h / 2); g.fillRect(w / 2, h / 2, w / 2, h / 2);
      g.strokeStyle = '#0a1224'; g.lineWidth = 3; g.strokeRect(0, 0, w, h);
    });
    piso.wrapS = piso.wrapT = T.RepeatWrapping; piso.repeat.set(3, 18);
    var matPiso = new T.MeshLambertMaterial({ map: piso, transparent: true, opacity: leve ? 1 : 0.82 });
    var floor = new T.Mesh(new T.PlaneGeometry(W * 2, 36), matPiso); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, -17); S.add(floor);
    var teto = new T.Mesh(new T.PlaneGeometry(W * 2, 36), new T.MeshLambertMaterial({ color: 0x1b2540 })); teto.rotation.x = Math.PI / 2; teto.position.set(0, H, -17); S.add(teto);
    var matParede = new T.MeshLambertMaterial({ color: 0x33426a });
    [-1, 1].forEach(function (s) {
      var p = new T.Mesh(new T.PlaneGeometry(36, H), matParede); p.position.set(s * W, H / 2, -17); p.rotation.y = -s * Math.PI / 2; S.add(p);
      neon(0.06, 0.14, 36, s * (W - 0.03), 0.08, -17, 0x1e90ff);
      neon(0.06, 0.1, 36, s * (W - 0.03), 3.05, -17, 0x00d4ff);
      neon(0.06, 0.06, 36, s * (W - 0.03), 3.55, -17, 0x1e90ff);
      neon(0.14, 0.05, 36, s * 1.5, H - 0.03, -17, 0x1e90ff);
    });
    var fundo = new T.Mesh(new T.PlaneGeometry(W * 2, H), matParede); fundo.position.set(0, H / 2, FIM); S.add(fundo);
    var ini = new T.Mesh(new T.PlaneGeometry(W * 2, H), matParede); ini.position.set(0, H / 2, 2); ini.rotation.y = Math.PI; S.add(ini);
    for (var z = -3; z > -34; z -= 4) neon(1.8, 0.05, 0.32, 0, H - 0.03, z, 0xeaf3ff);
    /* tapete luminoso e setas no chão */
    var tap = new T.Mesh(new T.PlaneGeometry(1.5, 34), new T.MeshLambertMaterial({ color: 0x0d3a66 })); tap.rotation.x = -Math.PI / 2; tap.position.set(0, 0.01, -17); S.add(tap);
    neon(0.05, 0.02, 34, -0.75, 0.02, -17, 0x1ec8ff); neon(0.05, 0.02, 34, 0.75, 0.02, -17, 0x1ec8ff);
    var seta = canvasTex(T, 128, 128, function (g) { g.strokeStyle = '#59d8ff'; g.lineWidth = 12; g.lineCap = 'round'; g.lineJoin = 'round'; [30, 62, 94].forEach(function (y, i) { g.globalAlpha = 1 - i * 0.28; g.beginPath(); g.moveTo(24, y + 14); g.lineTo(64, y - 14); g.lineTo(104, y + 14); g.stroke(); }); });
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
    function porta(d) {
      var g = lado(d), LW = 2.2, LH = 2.55;
      var fundoPorta = new T.Mesh(new T.BoxGeometry(LW + 0.5, LH + 0.4, 0.1), new T.MeshLambertMaterial({ color: 0x1a2340 })); fundoPorta.position.set(0, LH / 2 + 0.1, -0.05); g.add(fundoPorta);
      var img = new T.Mesh(new T.PlaneGeometry(LW, LH), new T.MeshBasicMaterial({ map: sala(T, d.sala) })); img.position.set(0, LH / 2 + 0.05, 0.02); g.add(img);
      moldura(g, LW, LH + 0.1, d.cor);
      var pivo = new T.Group(); pivo.position.set(-LW / 2, 0, 0.05); g.add(pivo);
      var vidro = new T.Mesh(new T.BoxGeometry(LW, LH, 0.05), new T.MeshBasicMaterial({ color: d.cor, transparent: true, opacity: 0.2 })); vidro.position.set(LW / 2, LH / 2 + 0.05, 0.03); pivo.add(vidro);
      var barra = new T.Mesh(new T.BoxGeometry(0.05, 0.5, 0.07), new T.MeshBasicMaterial({ color: 0xe6ecf7 })); barra.position.set(LW - 0.15, 1.3, 0.06); pivo.add(barra);
      var topo = new T.Mesh(new T.BoxGeometry(LW, 0.07, 0.07), new T.MeshBasicMaterial({ color: d.cor })); topo.position.set(LW / 2, LH + 0.05, 0.05); pivo.add(topo);
      var pl = placa(T, d.n, d.cor, 2.7); pl.position.set(0, LH + 0.62, 0.02); g.add(pl); brilho.push(pl);
      d.grupo = g; d.pivo = pivo; d.ang = 0; d.alvo = 0; d.x = d.lado * (W - 0.02); d.rotulo = d.rotulo || (d.tipo === 'lab' ? 'Entrar: ' + d.n : d.rotulo);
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
      var pv = new T.Group(); pv.position.set(-1.1, 0, 0.12); g.add(pv);
      var pn = new T.Mesh(new T.BoxGeometry(2.2, 2.55, 0.05), new T.MeshBasicMaterial({ color: 0x9fc8ff, transparent: true, opacity: 0.35 })); pn.position.set(1.1, 1.28, 0.03); pv.add(pn);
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
      saida.grupo = g; saida.pivo = pv; saida.ang = 0; saida.alvo = 0; saida.x = 0; itens.push(saida);
    })();

    /* reflexo no piso: cópias espelhadas dos objetos brilhantes */
    var esp = new T.Group(); esp.scale.y = -1; S.add(esp);
    S.updateMatrixWorld(true);
    brilho.forEach(function (o) { var c = o.clone(); o.getWorldPosition(c.position); o.getWorldQuaternion(c.quaternion); esp.add(c); });
    if (leve) esp.visible = false;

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
      if (d.tipo === 'tv') { abrirLink(YOUTUBE); return; }
      if (d.tipo === 'loja') { pausa = true; conf.hidden = false; ent.hidden = true; el.querySelector('#cor-conf-ok').focus(); return; }
      indo = { d: d, t: 0 }; d.alvo = 1.75; ent.hidden = true;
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
    var olhar = null, ptsJoy = null, ox = 0, oy = 0;
    cv.addEventListener('pointerdown', function (e) {
      cv.setPointerCapture(e.pointerId);
      if (e.pointerType === 'touch' && e.clientX < innerWidth * 0.45) { ptsJoy = { id: e.pointerId, x: e.clientX, y: e.clientY }; pad.style.left = (e.clientX - 55) + 'px'; pad.style.top = (e.clientY - 55) + 'px'; pad.style.bottom = 'auto'; }
      else { olhar = { id: e.pointerId }; ox = e.clientX; oy = e.clientY; }
    });
    cv.addEventListener('pointermove', function (e) {
      if (ptsJoy && e.pointerId === ptsJoy.id) {
        var dx = e.clientX - ptsJoy.x, dy = e.clientY - ptsJoy.y, m = Math.min(1, Math.hypot(dx, dy) / 50), a = Math.atan2(dy, dx);
        joy.x = Math.cos(a) * m; joy.y = Math.sin(a) * m; pad.firstChild.style.transform = 'translate(' + (joy.x * 40) + 'px,' + (joy.y * 40) + 'px)';
      } else if (olhar && e.pointerId === olhar.id) {
        P.yaw -= (e.clientX - ox) * 0.005; P.pit = Math.max(-0.9, Math.min(0.9, P.pit - (e.clientY - oy) * 0.005)); ox = e.clientX; oy = e.clientY;
      }
    });
    function solta(e) {
      if (ptsJoy && e.pointerId === ptsJoy.id) { ptsJoy = null; joy.x = joy.y = 0; pad.firstChild.style.transform = ''; pad.style.left = ''; pad.style.top = ''; pad.style.bottom = ''; }
      if (olhar && e.pointerId === olhar.id) olhar = null;
    }
    cv.addEventListener('pointerup', solta); cv.addEventListener('pointercancel', solta);
    el.querySelector('#cor-lista').onclick = function () { fechar(); if (op.aoFechar) op.aoFechar(); var s = document.getElementById('laboratorios'); if (s) s.scrollIntoView(); };

    var ultimo = performance.now(), raf = 0, nq = 0, soma = 0;
    function quadro(now) {
      if (!vivo) return; raf = requestAnimationFrame(quadro);
      var dt = Math.min(0.05, (now - ultimo) / 1000); ultimo = now;
      /* se o aparelho estiver lento, liga o modo leve sozinho */
      if (!leve && ++nq > 20) { soma += dt; if (nq === 110) { if (soma / 90 > 0.04) { leve = true; esp.visible = false; matPiso.opacity = 1; R.setPixelRatio(1); tam(); } } }
      var fw = 0, st = 0, giro = 0;
      if (!indo) {
        if (!pausa) {
          if (teclas.w || teclas.ArrowUp) fw += 1; if (teclas.s || teclas.ArrowDown) fw -= 1;
          if (teclas.d) st += 1; if (teclas.a) st -= 1;
          if (teclas.ArrowLeft) giro += 1; if (teclas.ArrowRight) giro -= 1;
          fw -= joy.y; st += joy.x;
        }
        P.yaw += giro * 1.8 * dt;
        var n = Math.hypot(fw, st); if (n > 1) { fw /= n; st /= n; }
        var sy = Math.sin(P.yaw), cy = Math.cos(P.yaw);
        P.x += (-sy * fw + cy * st) * VEL * dt; P.z += (-cy * fw - sy * st) * VEL * dt;
        P.x = Math.max(-W + 0.55, Math.min(W - 0.55, P.x)); P.z = Math.max(FIM + 0.7, Math.min(-0.6, P.z));
      } else {
        var d = indo.d, tx, tz;
        if (d.tipo === 'saida') { tx = 0; tz = d.z + 0.2; } else { tx = d.x - d.lado * 1.2; tz = d.z; }
        var dx = tx - P.x, dz = tz - P.z, dist = Math.hypot(dx, dz);
        var alvoYaw = d.tipo === 'saida' ? 0 : (d.lado < 0 ? Math.PI / 2 : -Math.PI / 2);
        var dy = Math.atan2(Math.sin(alvoYaw - P.yaw), Math.cos(alvoYaw - P.yaw)); P.yaw += dy * Math.min(1, dt * 6);
        P.pit *= 0.9;
        if (dist > 0.05 && indo.t > 0.35) { var p = Math.min(1, 2.2 * dt / dist); P.x += dx * p; P.z += dz * p; }
        indo.t += dt;
        if (indo.t > (reduz ? 0.2 : 1.5) && !indo.fim) { indo.fim = true; vivo = false; if (d.tipo === 'saida') sairDaConta(); else location.href = ROOT + d.url; }
      }
      itens.forEach(function (d) { if (!d.pivo) return; d.ang += (d.alvo - d.ang) * Math.min(1, dt * 5); d.pivo.rotation.y = -d.ang; });
      cam.position.set(P.x, 1.65 + Math.sin(now / 260) * (fw || st ? 0.012 : 0), P.z); cam.rotation.set(P.pit, P.yaw, 0, 'YXZ');
      var pr = (indo || pausa) ? null : perto_();
      if (pr !== perto) { perto = pr; if (pr) { ent.textContent = pr.rotulo; ent.hidden = false; } else ent.hidden = true; }
      R.render(S, cam);
    }
    window.addEventListener('resize', tam); tam(); raf = requestAnimationFrame(quadro);
    aberto = { el: el, parar: function () { vivo = false; cancelAnimationFrame(raf); document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku); window.removeEventListener('resize', tam); try { R.dispose(); } catch (e) {} } };
    window.__cor = { P: P, itens: itens, acionar: acionar };
    if (op.aoAbrir) op.aoAbrir();
  }
  window.MTCorredor = { abrir: abrir, fechar: fechar };
})();
