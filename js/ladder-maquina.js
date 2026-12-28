/* MecaTech LAB: esteira com sensor e empurrador, em 3D. Medidas em metros. A máquina só obedece às saídas do CLP e devolve as entradas. */
(function () {
  'use strict';
  var T = THREE, M = MOLDE, PI = Math.PI, C = { NV: 0x24406E, PR: 0x0B1F45, AZ: 0x0068C9, CL: 0x5CC3FF, LA: 0xFF8A1F, AM: 0xFFC83D, BR: 0xF7FAFD, CZ: 0xB9C6D8, CE: 0x7F93B3, PT: 0x39424F, CX: 0xD9A566, FI: 0xF3DDB3, VD: 0x2FAE66, VM: 0xE2483D };
  var XS = .6, XP = .42, ZP = -.42, CUR = .84, VEL = .9;
  var W = window.LadMaq = { cx: [], pos: 0, vel: 0, gira: 0, preso: false, caixote: 0, passou: 0, passo: 1.7, falta: .2, val: 0, corrida: 0 }, R, cena, cam, cv, el = {}, sombra = true, az = 0, alvoAz = 0, lento = 0;
  W.zera = function (o) { o = o || {}; W.cx.forEach(function (c) { cena.remove(c.g); }); W.cx = []; W.pos = W.vel = W.val = 0; W.cmd = W.ar = false; W.preso = false; W.caixote = W.passou = W.corrida = 0; W.passo = o.passo || 1.7; W.falta = 0; [-2.6].concat(o.cheia ? [-2.6 + W.passo] : []).forEach(function (x) { nova(x); }); W.falta = W.passo - .65; };
  function nova(x) { var g = el.caixa.clone(); cena.add(g); W.cx.push({ x: x, z: 0, y: .93, vz: 0, f: 'esteira', g: g }); }
  W.tira = function () { W.cx = W.cx.filter(function (c) { if (c.f === 'esteira' && Math.abs(c.x - XP) < 1) { cena.remove(c.g); return false; } return true; }); W.preso = false; };
  /* v = tabela do CLP; escreve Sensor e Recuado, lê Motor e Empurra */
  W.sim = function (v, dt) {
    /* duplo solenoide: o pulso troca a válvula e ela fica na posição; com os dois lados ligados, não troca */
    if (W.duplo) { if (v.Empurra && !v.Recua) W.cmd = true; else if (v.Recua && !v.Empurra) W.cmd = false; } else W.cmd = !!v.Empurra;
    if (W.cmd !== W.ar) { W.ar = W.cmd; sopra(W.ar ? -1.86 : -.9); } var alvo = v.Motor && !W.preso ? VEL : 0; W.vel += Math.max(-9 * dt, Math.min(9 * dt, alvo - W.vel)); if (W.preso) W.vel = 0;
    W.val = Math.max(0, Math.min(1, W.val + (W.cmd ? dt : -dt) / .12)); var ant = W.pos;
    if (W.val >= 1) W.pos = Math.min(1, W.pos + 1.7 * dt); else if (W.val <= 0) W.pos = Math.max(0, W.pos - (W.duplo ? 1.6 : 1) * dt); else if (W.pos > .03 && W.pos < 1) W.pos = Math.min(1, W.pos + (W.cmd ? 0 : 1.7) * dt);
    var pf = ZP + .02 + CUR * W.pos, dx = W.vel * dt, av = W.pos > ant, det = false; W.gira += dx; W.corrida += dx;
    W.cx.forEach(function (c) {
      if (c.f === 'esteira') {
        if (Math.abs(c.x - XP) < .44 && pf > c.z - .25) { if (av) { c.z = pf + .25; c.vz = 1.2; } }
        else if (c.vz > 0) { c.z += c.vz * dt; c.vz = Math.max(0, c.vz - 5 * dt); }
        c.x += dx;
        if (dx > 0 && c.z < .1 && pf > -.2 && c.x + .25 > XP - .22 && c.x < XP - .3) { W.preso = true; c.x -= dx; }
        if (c.z > .4) { c.f = 'rampa'; c.t = 0; } else if (c.x > 3.45) { c.f = 'fora'; c.vy = 0; W.passou++; }
        if (Math.abs(c.x - XS) < .25 && c.z - .25 < 0) det = true;
      } else if (c.f === 'rampa') { c.t += dt * 1.5; c.z = .42 + c.t * .95; c.y = .93 - c.t * .42; if (c.t >= 1) { c.f = 'queda'; c.vy = 0; } }
      else if (c.f === 'queda') { c.vy += 9 * dt; c.y -= c.vy * dt; c.z += .5 * dt; var ch = .07 + (Math.floor(W.caixote / 2) % 2) * .43; if (c.y <= ch) { c.y = ch; c.z = 1.62; c.x = XP + (W.caixote % 2 ? .3 : -.3); c.f = W.filme ? 'some' : 'caixote'; c.n = W.caixote++; W.cx.forEach(function (q) { if (q.f === 'caixote' && W.caixote % 4 === 1 && q.n < c.n) q.f = 'some'; }); } }
      else if (c.f === 'fora') { c.x += .7 * dt; c.vy += 9 * dt; c.y -= c.vy * dt; if (c.y < .07) c.f = 'some'; }
    });
    W.cx = W.cx.filter(function (c) { if (c.f !== 'some') return true; cena.remove(c.g); return false; });
    W.falta -= dx; if (W.falta <= 0) { nova(-3.5); W.falta += W.passo; }
    v.Sensor = det; v.Recuado = W.pos < .03; v['Avançado'] = W.pos > .97;
  };
  /* vapor de ar saindo do cilindro */
  function sopra(z) { if (!el.pf) return; el.pf.forEach(function (p, i) { p.t = -i * .03; p.position.set(XP, 1.26, z); p.vx = (i % 3 - 1) * .5; p.vy = .5 + (i % 2) * .35; p.vz = (z < -1.5 ? -.3 : .1); }); }
  /* letreiro da parede: a marca do LAB com a etiqueta da área, igual ao card do site */
  function letreiro() {
    var c = document.createElement('canvas'), L = 1200, A = 372, g; c.width = L; c.height = A; g = c.getContext('2d'); var t = new T.CanvasTexture(c); t.anisotropy = 8;
    function rr(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
    function pinta(marca) {
      var i, z = g.createLinearGradient(0, 0, L, A); z.addColorStop(0, '#0D3A82'); z.addColorStop(1, '#0B2A5E'); g.fillStyle = z; g.fillRect(0, 0, L, A); g.strokeStyle = '#ffffff1f'; g.lineWidth = 2; for (i = 0; i < L; i += 46) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, A); g.stroke(); } for (i = 0; i < A; i += 46) { g.beginPath(); g.moveTo(0, i); g.lineTo(L, i); g.stroke(); }
      if (marca) g.drawImage(marca, 110, 34, 980, 980 * marca.height / marca.width);
      g.fillStyle = '#5FE0A6'; g.strokeStyle = '#0B1F45'; g.lineWidth = 9; rr(330, 246, 540, 96, 24); g.fill(); g.stroke();
      g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(368, 294); g.lineTo(394, 294); g.moveTo(394, 270); g.lineTo(394, 318); g.moveTo(424, 270); g.lineTo(424, 318); g.moveTo(424, 294); g.lineTo(450, 294); g.stroke();
      g.fillStyle = '#0B1F45'; g.font = '700 62px Chakra,Barlow,sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('AUTOMAÇÃO', 474, 297, 376); g.lineWidth = 20; g.strokeRect(10, 10, L - 20, A - 20); t.needsUpdate = true;
    }
    pinta(); var im = new Image(); im.onload = function () { pinta(im); if (document.fonts && document.fonts.load) document.fonts.load('700 62px Chakra').then(function () { pinta(im); }); }; im.src = (document.getElementById('mkI') || {}).src || '';
    return new T.Mesh(new T.PlaneGeometry(3.4, 3.4 * A / L), new T.MeshBasicMaterial({ map: t }));
  }
  function luz(cor, x, y, z, r, h) { var m = new T.Mesh(new T.CylinderGeometry(r, r, h, 18), new T.MeshBasicMaterial({ color: cor })), c = new T.Color(cor), ap = c.clone().multiplyScalar(.32), br = new T.Mesh(new T.SphereGeometry(r * 1.9, 14, 10), new T.MeshBasicMaterial({ color: cor, transparent: true, opacity: .28, depthWrite: false })); m.position.set(x, y, z); br.position.copy(m.position); cena.add(m, br); return function (on) { m.material.color.copy(on ? c : ap); br.visible = !!on; }; }
  W.monta = function (tela) {
    cv = tela; R = new T.WebGLRenderer({ canvas: cv, antialias: true }); R.shadowMap.enabled = true; cena = new T.Scene(); cena.background = new T.Color(0xDCE8F4); cam = new T.PerspectiveCamera(30, 2, .1, 60);
    cena.add(new T.HemisphereLight(0xffffff, 0xe6edf5, .86)); var sol = new T.DirectionalLight(0xfff6e6, .3); sol.position.set(-4, 9, 6); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); var sc = sol.shadow.camera; sc.left = -5; sc.right = 5; sc.top = 5; sc.bottom = -5; sol.shadow.bias = -.002; sol.shadow.normalBias = .05; cena.add(sol);
    var m = M.novo(), x, i;
    m.add('b', [14, .1, 9], 0xA9BACD, 0, -.05, 1, { e: 0 }).add('b', [14, 4, .1], 0xCFDEED, 0, 2, -2.9, { e: 0 }).add('b', [14, .5, .06], C.NV, 0, .25, -2.82, { e: 0 });
    [[0, -2.1, 9.4, .07], [0, 2.7, 9.4, .07]].forEach(function (q) { m.add('b', [q[2], .012, q[3]], C.AM, q[0], .006, q[1], { e: 0 }); }); [-4.7, 4.7].forEach(function (q) { m.add('b', [.07, .012, 4.87], C.AM, q, .006, .3, { e: 0 }); });
    /* esteira */
    m.add('b', [6.5, .14, .06], C.CZ, 0, .84, -.43, { e: .02 }).add('b', [6.5, .14, .06], C.CZ, 0, .84, .43, { e: .02 }).add('b', [6.4, .05, .8], C.PT, 0, .895, 0, { e: 0 }).add('c', [.09, .09, .82, 16], C.CE, -3.25, .84, 0, { x: PI / 2, e: .015 }).add('c', [.09, .09, .82, 16], C.CE, 3.25, .84, 0, { x: PI / 2, e: .015 });
    [-2.8, 0, 2.8].forEach(function (q) { [-.4, .4].forEach(function (z) { m.add('b', [.09, .8, .09], C.CE, q, .4, z, { e: .015 }).add('b', [.2, .04, .2], C.PT, q, .02, z, { e: .01 }); }); m.add('b', [.06, .06, .74], C.CE, q, .28, 0, { e: .01 }); });
    /* túnel de entrada */
    m.add('r', [1.1, 1.5, 1.3, .08], C.AZ, -3.55, 1.05, 0, { y: PI / 2, e: .03 }).add('b', [.02, .62, .74], C.PR, -2.89, 1.22, 0, { e: 0 });
    /* motorredutor */
    m.add('r', [.34, .34, .3, .05], C.AZ, 2.95, .62, .62, { e: .02 }).add('c', [.15, .15, .46, 18], C.AZ, 2.6, .62, .62, { z: PI / 2, e: .02 }).add('b', [.16, .1, .14], C.PT, 2.6, .8, .62, { e: .015 });
    /* pórtico do sensor */
    m.add('b', [.06, .95, .06], C.CZ, XS + .32, 1.32, -.46, { e: .015 }).add('b', [.06, .06, .52], C.CZ, XS + .32, 1.8, -.22, { e: .015 }).add('b', [.34, .05, .06], C.CZ, XS + .16, 1.8, 0, { e: .015 }).add('r', [.13, .2, .13, .03], C.LA, XS, 1.72, 0, { e: .018 });
    /* cilindro do empurrador */
    m.add('b', [.5, .06, .9], C.CE, XP, .93, -1.35, { e: .015 }).add('b', [.1, .9, .1], C.CE, XP, .45, -1.7, { e: .015 }).add('b', [.1, .9, .1], C.CE, XP, .45, -1.05, { e: .015 }).add('c', [.11, .11, .9, 20], C.BR, XP, 1.14, -1.38, { x: PI / 2, e: .02 }).add('b', [.28, .28, .1], C.CZ, XP, 1.14, -.93, { e: .015 }).add('b', [.28, .28, .1], C.CZ, XP, 1.14, -1.83, { e: .015 }).add('r', [.3, .14, .2, .03], C.PT, XP - .42, 1.05, -1.45, { e: .015 });
    /* mangueiras de ar */
    m.add('t', [.17, .018, 14, PI], C.AZ, XP - .2, 1.28, -.95, { e: 0 }).add('t', [.17, .018, 14, PI], C.AZ, XP - .2, 1.28, -1.8, { e: 0 });
    /* rampa e caixote */
    m.add('b', [.86, .04, 1.08], C.CZ, XP, .67, .92, { x: .41, e: .012 }).add('b', [.04, .14, 1.08], C.CE, XP - .43, .74, .92, { x: .41, e: .01 }).add('b', [.04, .14, 1.08], C.CE, XP + .43, .74, .92, { x: .41, e: .01 });
    m.add('b', [1.3, .06, .8], C.LA, XP, .03, 1.7, { e: .015 }).add('b', [1.3, .34, .05], C.LA, XP, .2, 2.1, { e: .015 }).add('b', [.05, .34, .8], C.LA, XP - .65, .2, 1.7, { e: .015 }).add('b', [.05, .34, .8], C.LA, XP + .65, .2, 1.7, { e: .015 });
    /* caixa de refugo no fim */
    m.add('b', [.8, .06, 1], C.CE, 4, .03, 0, { e: .015 }).add('b', [.05, .5, 1], C.CE, 4.4, .28, 0, { e: .015 }).add('b', [.8, .5, .05], C.CE, 4, .28, -.5, { e: .015 }).add('b', [.8, .3, .05], C.CE, 4, .18, .5, { e: .015 });
    /* painel e torre de sinal */
    m.add('r', [1.2, 1.7, .4, .05], C.BR, -1.55, 1.05, -2.45, { e: .025 }).add('b', [1.2, .2, .4], C.PT, -1.55, .1, -2.45, { e: .02 }).add('c', [.05, .05, 1.3, 10], C.CZ, 2.1, .65, -1.5, { e: .015 }).add('c', [.2, .2, .06, 20], C.PT, 2.1, 1.3, -1.5, { e: .015 }).add('c', [.2, .2, .06, 20], C.PT, 2.1, 1.99, -1.5, { e: .015 });
    cena.add(m.fim());
    el.verm = luz(C.VM, 2.1, 1.8, -1.5, .19, .31); el.verd = luz(0x21C063, 2.1, 1.48, -1.5, .19, .31); el.led = luz(0xFFD23F, XS, 1.84, .05, .03, .03);
    var p = letreiro(); p.position.set(.92, 2.42, -2.82); cena.add(p); el.nome = p; p = M.placa('CLP', .62, .3, '#0068C9', '#ffffff'); p.position.set(-1.55, 1.6, -2.21); cena.add(p); p = M.placa('SENSOR', .56, .17, '#FF8A1F', '#0B1F45'); p.position.set(XS - .02, 2.0, .02); cena.add(p); p = M.placa('BOAS', .7, .2, '#ffffff', '#0B1F45'); p.position.set(XP, .2, 2.142); cena.add(p); p = M.placa('MecaTech', .84, .24, '#ffffff', '#0068C9'); p.position.set(-3.52, 1.4, .672); cena.add(p);
    /* ventilador do motor, exaustor da parede e sopro de ar */
    m = M.novo(); [0, 1, 2].forEach(function (k) { m.add('b', [.03, .27, .06], C.AM, 0, 0, 0, { x: k * PI / 3, e: .008 }); }); el.vent = m.fim(false); el.vent.position.set(2.33, .62, .62); cena.add(el.vent);
    m = M.novo().add('t', [.4, .05, 24], C.NV, 0, 0, .02, { e: .012 }).add('c', [.4, .4, .02, 24], C.PT, 0, 0, -.03, { x: PI / 2, e: 0 }); var ex = m.fim(false); ex.position.set(3.25, 2.3, -2.78); cena.add(ex); m = M.novo(); [0, 1, 2, 3].forEach(function (k) { m.add('b', [.12, .34, .02], C.CZ, Math.sin(k * PI / 2) * .18, Math.cos(k * PI / 2) * .18, 0, { z: -k * PI / 2, y: .5, e: .008 }); }); m.add('c', [.07, .07, .06, 14], C.AM, 0, 0, .02, { x: PI / 2, e: .008 }); el.exa = m.fim(false); el.exa.position.set(3.25, 2.3, -2.74); cena.add(el.exa);
    el.pf = [0, 1, 2, 3, 4, 5].map(function () { var p = new T.Mesh(new T.SphereGeometry(.075, 10, 8), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); p.t = 9; p.visible = false; cena.add(p); return p; });
    /* feixe */
    el.feixe = new T.Mesh(new T.CylinderGeometry(.013, .03, .7, 8), new T.MeshBasicMaterial({ color: 0xFF3B2F, transparent: true, opacity: .75 })); el.feixe.position.set(XS, 1.27, 0); cena.add(el.feixe);
    /* correia, haste e caixa */
    var b = M.novo(); for (i = 0; i < 13; i++) b.add('b', [.05, .012, .76], 0x5B6878, -3.1 + i * .5, .925, 0, { e: 0 }); el.cor = b.fim(false); cena.add(el.cor);
    var h = M.novo().add('c', [.045, .045, .9, 14], 0xE4ECF5, 0, 0, -.47, { x: PI / 2, e: .012 }).add('r', [.42, .3, .06, .03], C.LA, 0, 0, 0, { e: .02 }); el.haste = h.fim(); cena.add(el.haste);
    el.caixa = M.novo().add('b', [.5, .4, .5], C.CX, 0, .2, 0, { e: .018 }).add('b', [.1, .012, .505], C.FI, 0, .402, 0, { e: 0 }).add('b', [.1, .14, .512], C.FI, 0, .33, 0, { e: 0 }).add('b', [.2, .1, .516], C.BR, .1, .1, 0, { e: 0 }).fim();
    var px = null; cv.addEventListener('pointerdown', function (e) { px = e.clientX; }); window.addEventListener('pointermove', function (e) { if (px === null) return; alvoAz = Math.max(-.7, Math.min(.7, alvoAz - (e.clientX - px) * .005)); px = e.clientX; }); ['pointerup', 'pointercancel'].forEach(function (t) { window.addEventListener(t, function () { px = null; }); });
    W.tam(); new ResizeObserver(W.tam).observe(cv.parentNode); W.zera();
  };
  W.tam = function () { var p = cv.parentNode, w = p.clientWidth, h = p.clientHeight; if (!w || !h) return; R.setPixelRatio(Math.min(window.devicePixelRatio || 1, lento > 1 ? 1 : 2)); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  W.desenha = function (v, dt) {
    if (dt > .045 && dt < .3) { if ((el.ruim = (el.ruim || 0) + 1) > 50 && lento < 2) { lento++; el.ruim = 0; if (lento === 1) R.shadowMap.autoUpdate = false; else W.tam(); } } else if (el.ruim) el.ruim -= .5;
    W.cx.forEach(function (c) { c.g.position.set(c.x, c.y + (c.f === 'esteira' && W.vel > .1 ? Math.abs(Math.sin(W.gira * 13 + c.x * 5)) * .007 : 0), c.z); c.g.rotation.x = c.f === 'rampa' ? .41 : 0; c.g.rotation.z = c.f === 'fora' ? -Math.min(1, (c.x - 3.45) * 2) : 0; });
    el.cor.position.x = W.gira % .5 - .1; el.haste.position.set(XP, 1.14, ZP + CUR * W.pos); el.verm(v.Vermelha); el.verd(v.Verde); el.led(v.Sensor); el.feixe.scale.y = v.Sensor ? .42 : 1; el.feixe.position.y = v.Sensor ? 1.48 : 1.27;
    el.vent.rotation.x += W.vel * dt * 22; el.exa.rotation.z -= dt * 2.4;
    el.pf.forEach(function (p) { p.t += dt; var k = p.t / .55; p.visible = k > 0 && k < 1; if (p.visible) { p.position.x += p.vx * dt; p.position.y += p.vy * dt; p.position.z += p.vz * dt; p.scale.setScalar(.6 + k * 1.9); p.material.opacity = .75 * (1 - k); } });
    az += (alvoAz - az) * .15; var a = cam.aspect, d = a > 1.75 ? 9.6 : a > 1.3 ? 9.6 * 1.75 / a : 13, s = .1 + az; cam.position.set(.35 + Math.sin(s) * d, 1.0 + d * .4, .1 + Math.cos(s) * d * .92); el.nome.visible = cv.clientWidth > 560; cam.lookAt(.35, cv.clientWidth > 560 ? 1.0 : .78, -.1); R.render(cena, cam);
  };
})();
