/* MecaTech LAB: corredor 3D em primeira pessoa para escolher o laboratório (só na página inicial).
   Carrega o Three.js sob demanda. Sem WebGL, não abre: o menu normal da página continua valendo. */
(function () {
  'use strict';
  var BASE = new URL('./', document.currentScript.src).href;
  var ROOT = new URL('../', document.currentScript.src).href;
  var LABS = [
    { n: 'Robótica industrial', url: 'laboratorios/robotica.html', cor: 0xff6a00, lado: -1, z: -8 },
    { n: 'Multímetro', url: 'laboratorios/multimetro.html', cor: 0xffd23f, lado: 1, z: -8 },
    { n: 'Circuitos', url: 'laboratorios/circuitos.html', cor: 0x00d4ff, lado: -1, z: -16 },
    { n: 'CLP', url: 'laboratorios/clp.html', cor: 0x4cd964, lado: 1, z: -16 },
    { n: 'Motor trifásico', url: 'laboratorios/motor.html', cor: 0xb388ff, lado: -1, z: -24 }
  ];
  var W = 3, FIM = -34, aberto = null;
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
  var AVATAR = {
    m: '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="26" r="13" fill="#f1c9a5"/><path d="M10 24c0-11 8-15 15-15s13 5 13 15c-3-5-6-7-13-7s-10 2-15 7z" fill="#3b2a20"/><circle cx="19" cy="27" r="1.6" fill="#222"/><circle cx="29" cy="27" r="1.6" fill="#222"/><path d="M20 33q4 3 8 0" stroke="#7a3b2e" stroke-width="1.6" fill="none"/></svg>',
    f: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 40c-3-16 0-31 16-31s19 15 16 31c-3-3-5-6-5-14H13c0 8-2 11-5 14z" fill="#5a2e1a"/><circle cx="24" cy="26" r="12" fill="#f1c9a5"/><path d="M12 24c4-1 8-5 10-9 3 5 8 8 14 9 0-8-5-13-12-13S12 16 12 24z" fill="#5a2e1a"/><circle cx="19.5" cy="27" r="1.6" fill="#222"/><circle cx="28.5" cy="27" r="1.6" fill="#222"/><path d="M20 33q4 3 8 0" stroke="#b0453a" stroke-width="1.6" fill="none"/></svg>',
    n: '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="26" r="13" fill="#e8c4a0"/><path d="M11 25c0-10 6-14 13-14s13 4 13 14c-4-4-7-6-13-6s-9 2-13 6z" fill="#2f3a4a"/><circle cx="19" cy="27" r="1.6" fill="#222"/><circle cx="29" cy="27" r="1.6" fill="#222"/><path d="M20 33q4 3 8 0" stroke="#7a3b2e" stroke-width="1.6" fill="none"/></svg>'
  };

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

  function montar(op) {
    var T = window.THREE, nome = (op.nome || '').trim(), gen = op.genero === 'f' ? 'f' : op.genero === 'm' ? 'm' : 'n';
    var el = document.createElement('div'); el.id = 'cor'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Corredor dos laboratórios do MecaTech LAB');
    el.innerHTML = '<canvas id="cor-cv" aria-label="Corredor 3D"></canvas>' +
      '<div id="cor-top"><div class="cor-id"><span class="cor-av">' + AVATAR[gen] + '</span><span class="cor-nm"></span></div>' +
      '<button id="cor-lista" type="button" class="cor-bt">Ver lista de laboratórios</button></div>' +
      '<div id="cor-dica"></div>' +
      '<div id="cor-pad" aria-hidden="true"><i></i></div>' +
      '<button id="cor-ent" type="button" hidden></button>';
    el.querySelector('.cor-nm').textContent = nome || 'Visitante';
    document.body.appendChild(el); document.body.style.overflow = 'hidden';
    var cv = el.querySelector('#cor-cv'), dica = el.querySelector('#cor-dica'), ent = el.querySelector('#cor-ent'), pad = el.querySelector('#cor-pad');
    var toque = window.matchMedia && window.matchMedia('(pointer:coarse)').matches;
    dica.textContent = toque ? 'Arraste a bolinha para andar e o outro lado da tela para olhar.' : 'W A S D ou setas para andar · arraste o mouse para olhar · E para entrar na porta.';
    pad.style.display = toque ? 'block' : 'none';

    var R = new T.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' });
    R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    var S = new T.Scene(); S.background = new T.Color(0x070d1c); S.fog = new T.Fog(0x0b1224, 14, 38);
    var cam = new T.PerspectiveCamera(68, 1, 0.1, 60);
    function tam() { var w = el.clientWidth || innerWidth, h = el.clientHeight || innerHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }

    /* luzes */
    S.add(new T.HemisphereLight(0xdfe9ff, 0x4a5878, 1.5));
    [-5, -13, -21, -29].forEach(function (z) { var p = new T.PointLight(0xdfeaff, 0.8, 16); p.position.set(0, 2.9, z); S.add(p); });

    /* materiais e texturas */
    function canvasTex(w, h, desenha) { var c = document.createElement('canvas'); c.width = w; c.height = h; desenha(c.getContext('2d'), w, h); var t = new T.CanvasTexture(c); t.anisotropy = 4; return t; }
    var piso = canvasTex(256, 256, function (g, w, h) {
      g.fillStyle = '#1b2438'; g.fillRect(0, 0, w, h); g.fillStyle = '#212c44'; g.fillRect(0, 0, w / 2, h / 2); g.fillRect(w / 2, h / 2, w / 2, h / 2);
      g.strokeStyle = '#0c1220'; g.lineWidth = 3; g.strokeRect(0, 0, w, h);
    });
    piso.wrapS = piso.wrapT = T.RepeatWrapping; piso.repeat.set(3, 18);
    var floor = new T.Mesh(new T.PlaneGeometry(W * 2, 36), new T.MeshLambertMaterial({ map: piso }));
    floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, -17); S.add(floor);
    var teto = new T.Mesh(new T.PlaneGeometry(W * 2, 36), new T.MeshLambertMaterial({ color: 0x242f4a }));
    teto.rotation.x = Math.PI / 2; teto.position.set(0, 3.2, -17); S.add(teto);
    var matParede = new T.MeshLambertMaterial({ color: 0x3b4a6e });
    [-1, 1].forEach(function (s) {
      var p = new T.Mesh(new T.PlaneGeometry(36, 3.2), matParede); p.position.set(s * W, 1.6, -17); p.rotation.y = -s * Math.PI / 2; S.add(p);
      var rodape = new T.Mesh(new T.BoxGeometry(0.06, 0.18, 36), new T.MeshBasicMaterial({ color: s < 0 ? 0xff6a00 : 0x00d4ff })); rodape.position.set(s * (W - 0.03), 0.09, -17); S.add(rodape);
    });
    var fundo = new T.Mesh(new T.PlaneGeometry(W * 2, 3.2), matParede); fundo.position.set(0, 1.6, FIM + 0.0); S.add(fundo);
    var ini = new T.Mesh(new T.PlaneGeometry(W * 2, 3.2), matParede); ini.position.set(0, 1.6, 2); ini.rotation.y = Math.PI; S.add(ini);
    /* luminárias no teto */
    var lum = new T.MeshBasicMaterial({ color: 0xeaf3ff });
    for (var z = -3; z > -34; z -= 4) { var l = new T.Mesh(new T.BoxGeometry(1.6, 0.05, 0.3), lum); l.position.set(0, 3.17, z); S.add(l); }
    /* tapete central */
    var tap = new T.Mesh(new T.PlaneGeometry(1.5, 34), new T.MeshLambertMaterial({ color: 0x0f3b57 })); tap.rotation.x = -Math.PI / 2; tap.position.set(0, 0.01, -17); S.add(tap);

    /* portas */
    var portas = [];
    function placa(txt, cor, larg) {
      var t = canvasTex(512, 128, function (g, w, h) {
        g.fillStyle = '#0a1020'; g.fillRect(0, 0, w, h); g.fillStyle = '#' + ('000000' + cor.toString(16)).slice(-6); g.fillRect(0, 0, w, 10); g.fillRect(0, h - 10, w, 10);
        g.fillStyle = '#ffffff'; g.font = 'bold 54px system-ui,Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
        var f = 54; while (g.measureText(txt).width > w - 40 && f > 20) { f -= 4; g.font = 'bold ' + f + 'px system-ui,Arial'; }
        g.fillText(txt, w / 2, h / 2 + 2);
      });
      return new T.Mesh(new T.PlaneGeometry(larg || 1.9, (larg || 1.9) / 4), new T.MeshBasicMaterial({ map: t }));
    }
    function porta(d) {
      var g = new T.Group(); var s = d.lado;
      g.position.set(s * (W - 0.02), 0, d.z); g.rotation.y = -s * Math.PI / 2; /* de frente para o corredor */
      var moldura = new T.Mesh(new T.BoxGeometry(2.0, 2.5, 0.12), new T.MeshLambertMaterial({ color: d.cor })); moldura.position.set(0, 1.25, -0.05); g.add(moldura);
      var luz = new T.Mesh(new T.PlaneGeometry(1.7, 2.3), new T.MeshBasicMaterial({ color: 0xeaf6ff })); luz.position.set(0, 1.15, 0.02); g.add(luz);
      var pivo = new T.Group(); pivo.position.set(-0.85, 0, 0.04); g.add(pivo);
      var painel = new T.Mesh(new T.BoxGeometry(1.7, 2.3, 0.07), new T.MeshLambertMaterial({ color: 0x3a4766 })); painel.position.set(0.85, 1.15, 0.035); pivo.add(painel);
      var faixa = new T.Mesh(new T.BoxGeometry(1.3, 0.1, 0.09), new T.MeshBasicMaterial({ color: d.cor })); faixa.position.set(0.85, 1.7, 0.04); pivo.add(faixa);
      var macan = new T.Mesh(new T.BoxGeometry(0.06, 0.06, 0.16), new T.MeshBasicMaterial({ color: 0xd8dde8 })); macan.position.set(1.55, 1.1, 0.08); pivo.add(macan);
      var pl = placa(d.nome || d.n, d.cor); pl.position.set(0, 2.78, 0.02); g.add(pl);
      S.add(g); d.grupo = g; d.pivo = pivo; d.ang = 0; d.alvo = 0; d.x = s * (W - 0.02); portas.push(d);
    }
    LABS.forEach(function (d) { porta({ n: d.n, url: d.url, cor: d.cor, lado: d.lado, z: d.z }); });
    var saida = { n: 'SAÍDA', saida: true, cor: 0xe04040, lado: 0, z: FIM };
    (function () {
      var g = new T.Group(); g.position.set(0, 0, FIM + 0.02); S.add(g);
      var mold = new T.Mesh(new T.BoxGeometry(2.1, 2.6, 0.1), new T.MeshLambertMaterial({ color: 0xe04040 })); mold.position.set(0, 1.3, 0.04); g.add(mold);
      var luz = new T.Mesh(new T.PlaneGeometry(1.8, 2.4), new T.MeshBasicMaterial({ color: 0xffffff })); luz.position.set(0, 1.2, 0.1); g.add(luz);
      var pv = new T.Group(); pv.position.set(-0.9, 0, 0.12); g.add(pv);
      var pn = new T.Mesh(new T.BoxGeometry(1.8, 2.4, 0.07), new T.MeshLambertMaterial({ color: 0x3a4766 })); pn.position.set(0.9, 1.2, 0.035); pv.add(pn);
      var pl = placa('SAÍDA', 0xe04040, 1.6); pl.position.set(0, 2.9, 0.12); g.add(pl);
      saida.grupo = g; saida.pivo = pv; saida.ang = 0; saida.alvo = 0; saida.x = 0; portas.push(saida);
    })();
    /* cartaz no lado vazio */
    var cart = placa('Mais laboratórios em breve', 0x8aa0c8, 2.2); cart.position.set(W - 0.03, 1.6, -24); cart.rotation.y = -Math.PI / 2; S.add(cart);

    /* jogador */
    var P = { x: 0, z: -1.2, yaw: 0, pit: 0 };
    var teclas = {}, joy = { x: 0, y: 0 }, perto = null, indo = null, vivo = true;
    var VEL = 3.0;
    function perto_() {
      var m = null, md = 1e9;
      portas.forEach(function (d) {
        var dx = d.saida ? 0 : (d.x - P.x), dz = d.z - P.z;
        var dist = d.saida ? Math.abs(dz) + Math.abs(P.x) * 0.5 : Math.sqrt(Math.pow(Math.abs(dx) - 1.5, 2) * 0.5 + dz * dz);
        var lim = d.saida ? 2.6 : 1.5;
        if (dist < lim && dist < md) { md = dist; m = d; }
      });
      return m;
    }
    function acionar() {
      if (indo || !perto) return;
      indo = { d: perto, t: 0 }; perto.alvo = 1.75; ent.hidden = true;
    }
    ent.onclick = acionar;

    /* controles */
    function tecla(e, v) {
      var k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if ('wasdWASD'.indexOf(e.key) >= 0 || /^Arrow/.test(k)) { teclas[k] = v; e.preventDefault(); }
      if (v && (k === 'e' || k === 'Enter' || k === ' ')) { if (e.target === ent || e.target.id === 'cor-lista') return; acionar(); e.preventDefault(); }
      if (v && k === 'Escape') { fechar(); }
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

    /* laço */
    var ultimo = performance.now(), raf = 0;
    function quadro(now) {
      if (!vivo) return; raf = requestAnimationFrame(quadro);
      var dt = Math.min(0.05, (now - ultimo) / 1000); ultimo = now;
      var fw = 0, st = 0, giro = 0;
      if (!indo) {
        if (teclas.w || teclas.ArrowUp) fw += 1; if (teclas.s || teclas.ArrowDown) fw -= 1;
        if (teclas.d) st += 1; if (teclas.a) st -= 1;
        if (teclas.ArrowLeft) giro += 1; if (teclas.ArrowRight) giro -= 1;
        fw -= joy.y; st += joy.x;
        P.yaw += giro * 1.8 * dt;
        var n = Math.hypot(fw, st); if (n > 1) { fw /= n; st /= n; }
        var sy = Math.sin(P.yaw), cy = Math.cos(P.yaw);
        P.x += (-sy * fw + cy * st) * VEL * dt; P.z += (-cy * fw - sy * st) * VEL * dt;
        P.x = Math.max(-W + 0.55, Math.min(W - 0.55, P.x)); P.z = Math.max(FIM + 0.7, Math.min(-0.6, P.z));
      } else {
        /* caminha até a porta enquanto ela abre */
        var d = indo.d, tx = d.saida ? 0 : d.x - d.lado * 1.2, tz = d.z, ang = Math.atan2(-(tx - P.x), -(tz - P.z));
        var dx = tx - P.x, dz = tz - P.z, dist = Math.hypot(dx, dz);
        if (d.saida) { tx = 0; tz = d.z + 0.2; dx = tx - P.x; dz = tz - P.z; dist = Math.hypot(dx, dz); }
        var alvoYaw = d.saida ? 0 : (d.lado < 0 ? Math.PI / 2 : -Math.PI / 2);
        var dy = Math.atan2(Math.sin(alvoYaw - P.yaw), Math.cos(alvoYaw - P.yaw)); P.yaw += dy * Math.min(1, dt * 6);
        P.pit *= 0.9;
        if (dist > 0.05 && indo.t > 0.35) { var p = Math.min(1, 2.2 * dt / dist); P.x += dx * p; P.z += dz * p; }
        indo.t += dt;
        if (indo.t > (reduz ? 0.2 : 1.5) && !indo.fim) { indo.fim = true; vivo = false; if (d.saida) sairDaConta(); else location.href = ROOT + d.url; }
      }
      portas.forEach(function (d) { d.ang += (d.alvo - d.ang) * Math.min(1, dt * 5); d.pivo.rotation.y = d.lado === 0 ? -d.ang : -d.ang; });
      cam.position.set(P.x, 1.65 + Math.sin(now / 260) * (fw || st ? 0.012 : 0), P.z); cam.rotation.set(P.pit, P.yaw, 0, 'YXZ');
      var pr = indo ? null : perto_();
      if (pr !== perto) {
        perto = pr;
        if (pr) { ent.textContent = pr.saida ? 'Sair do MecaTech LAB' : 'Entrar: ' + pr.n; ent.hidden = false; } else ent.hidden = true;
      }
      R.render(S, cam);
    }
    window.addEventListener('resize', tam); tam(); raf = requestAnimationFrame(quadro);
    aberto = {
      el: el, parar: function () { vivo = false; cancelAnimationFrame(raf); document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku); window.removeEventListener('resize', tam); try { R.dispose(); } catch (e) {} }
    };
    window.__cor = { P: P, portas: portas, acionar: acionar };
    if (op.aoAbrir) op.aoAbrir();
  }
  window.MTCorredor = { abrir: abrir, fechar: fechar };
})();
