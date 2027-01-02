/* MecaTech LAB: esteira com sensor e empurrador, em 3D. Medidas em metros. A máquina só obedece às saídas do CLP e devolve as entradas. */
(function () {
  'use strict';
  var T = THREE, PI = Math.PI, C = { NV: 0x24406E, PR: 0x0B1F45, AZ: 0x0068C9, CL: 0x5CC3FF, LA: 0xFF8A1F, AM: 0xFFC83D, BR: 0xF7FAFD, CZ: 0xB9C6D8, CE: 0x7F93B3, PT: 0x39424F, CX: 0xD9A566, FI: 0xF3DDB3, VD: 0x2FAE66, VM: 0xE2483D };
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
  /* luzinha de sinal: acende e apaga trocando o brilho da lente */
  function luz(cor, x, y, z, r, h) { var m = new T.Mesh(new T.CylinderGeometry(r, r, h, 32), new T.MeshPhysicalMaterial({ color: cor, roughness: .18, clearcoat: 1, emissive: cor, emissiveIntensity: 0, transparent: true, opacity: .95 })), br = brilho(cor, x, y, z + r, r * 7); m.position.set(x, y, z); m.castShadow = true; cena.add(m, br); if (r > .1) for (var i = 0; i < 7; i++) { var t = new T.Mesh(new T.TorusGeometry(r * 1.005, r * .03, 6, 40), m.material); t.rotation.x = PI / 2; t.position.set(x, y - h * .42 + i * h * .14, z); cena.add(t); } return function (on) { m.material.emissiveIntensity = on ? .95 : .02; br.visible = !!on; }; }
  var HL = null;
  function tela(w, h, f) { var c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t; }
  function brilho(cor, x, y, z, s) { HL = HL || tela(64, 64, function (g) { var q = g.createRadialGradient(32, 32, 1, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.25, 'rgba(255,255,255,.35)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }); var m = new T.Sprite(new T.SpriteMaterial({ map: HL, color: cor, blending: T.AdditiveBlending, depthWrite: false, transparent: true })); m.scale.set(s, s, 1); m.position.set(x, y, z); m.visible = false; return m; }
  W.monta = function (tl) {
    cv = tl; T.ColorManagement.legacyMode = false; R = new T.WebGLRenderer({ canvas: cv, antialias: true }); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = .92;
    cena = new T.Scene(); cena.background = new T.Color(0x93a7bd); cam = new T.PerspectiveCamera(30, 2, .1, 60);
    (function () { var e = new T.Scene(); e.background = new T.Color(0x3a434f); [[-10, 10, -10, 13, 5, 8, 0xffffff], [13, 7, -3, 3, 12, 3.5, 0xdfeaff], [0, 13, 9, 16, 2.5, 1.8, 0xffffff], [0, -10, 0, 40, 40, .25, 0x8890a0]].forEach(function (q) { var m = new T.Mesh(new T.PlaneGeometry(q[3], q[4]), new T.MeshBasicMaterial({ color: new T.Color(q[6]).multiplyScalar(q[5]), side: 2 })); m.position.set(q[0], q[1], q[2]); m.lookAt(0, 0, 0); e.add(m); }); var p = new T.PMREMGenerator(R); cena.environment = p.fromScene(e, .02).texture; p.dispose(); })();
    var sol = new T.DirectionalLight(0xfff3e2, 2.1); sol.position.set(-4, 8.5, 5.5); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); var sc = sol.shadow.camera; sc.left = -6; sc.right = 6; sc.top = 5; sc.bottom = -5; sc.near = 2; sc.far = 20; sol.shadow.bias = -.0006; sol.shadow.normalBias = .012; sol.shadow.radius = 2.6; cena.add(sol);
    var PL = function (c, r, o) { return new T.MeshPhysicalMaterial(Object.assign({ color: c, roughness: r || .55, metalness: 0, specularIntensity: .45, envMapIntensity: .75 }, o || {})); }, AC = function (c, r) { return new T.MeshStandardMaterial({ color: c, roughness: r || .34, metalness: .9 }); };
    var alu = AC(0xb4b9be), zn = AC(0xc8ccd0, .25), esc = PL(0x1d2126), az = PL(0x14498f, .42, { clearcoat: .4 }), cz = PL(0x9da3a8), lat = AC(0xc8a04a, .3), la = PL(0xd9630c, .5), az2 = PL(0x1b62c4, .42, { clearcoat: .35 });
    var add = function (g, m, x, y, z, p) { var o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; (p || cena).add(o); return o; };
    var bx = function (w, h, d, m, x, y, z, p) { return add(new T.BoxGeometry(w, h, d), m, x, y, z, p); };
    var cl = function (a, b, h, m, x, y, z, ei, p, n) { var o = add(new T.CylinderGeometry(a, b, h, n || 28), m, x, y, z, p); if (ei === 'z') o.rotation.x = PI / 2; if (ei === 'x') o.rotation.z = PI / 2; return o; };
    /* bloco com cantos arredondados */
    var ar = function (w, h, d, r, m, x, y, z, p) { var s = new T.Shape(), a = w / 2, b = h / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.absarc(a - r, -b + r, r, -PI / 2, 0); s.lineTo(a, b - r); s.absarc(a - r, b - r, r, 0, PI / 2); s.lineTo(-a + r, b); s.absarc(-a + r, b - r, r, PI / 2, PI); s.lineTo(-a, -b + r); s.absarc(-a + r, -b + r, r, PI, PI * 1.5); var q = r * .35, g = new T.ExtrudeGeometry(s, { depth: d - 2 * q, bevelEnabled: true, bevelSize: q, bevelThickness: q, bevelOffset: -q, bevelSegments: 3, curveSegments: 8 }); g.translate(0, 0, -d / 2 + q); return add(g, m, x, y, z, p); };
    var placa = function (w, h, f, x, y, z, o) { var m = new T.Mesh(new T.PlaneGeometry(w, h), PL(0xffffff, .6, Object.assign({ map: tela(Math.round(w * 420), Math.round(h * 420), f), transparent: true, specularIntensity: .15 }, o || {}))); m.position.set(x, y, z); m.receiveShadow = true; cena.add(m); return m; };
    var txt = function (g, s, x, y, z, c, fo) { g.font = '700 ' + z + 'px ' + (fo || 'Barlow') + ',sans-serif'; g.fillStyle = c; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); };
    var tubo = function (ps, r, m) { var o = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(ps.map(function (p) { return new T.Vector3(p[0], p[1], p[2]); }), false, 'centripetal'), 48, r, 10), m); o.castShadow = true; cena.add(o); return o; };
    var i, x;
    /* piso de fabrica, parede e faixas */
    var pt = tela(1024, 1024, function (g, n) { g.fillStyle = '#8796a6'; g.fillRect(0, 0, n, n); for (var k = 0; k < 320; k++) { g.fillStyle = (k % 2 ? 'rgba(255,255,255,' : 'rgba(30,42,60,') + Math.random() * .035 + ')'; g.beginPath(); g.arc(Math.random() * n, Math.random() * n, 10 + Math.random() * 90, 0, 7); g.fill(); } g.strokeStyle = 'rgba(40,52,70,.35)'; g.lineWidth = 4; g.strokeRect(0, 0, n, n); }); pt.wrapS = pt.wrapT = T.RepeatWrapping; pt.repeat.set(9, 6);
    var pi = new T.Mesh(new T.PlaneGeometry(27, 18), new T.MeshStandardMaterial({ map: pt, roughness: .5 })); pi.rotation.x = -PI / 2; pi.position.z = 4; pi.receiveShadow = true; cena.add(pi);
    bx(27, 5, .1, PL(0xa9b4bf, .8), 0, 2.5, -2.95); bx(27, .5, .04, PL(0x17305c, .7), 0, .25, -2.89); for (x = -12; x <= 12; x += 2.4) bx(.02, 4.5, .012, PL(0x7f8b98, .8), x, 2.75, -2.895);
    var am = PL(0xe0a90a, .6); [[0, -2.1, 9.4, .07], [0, 2.7, 9.4, .07]].forEach(function (q) { var m = new T.Mesh(new T.PlaneGeometry(q[2], q[3]), am); m.rotation.x = -PI / 2; m.position.set(q[0], .004, q[1]); m.receiveShadow = true; cena.add(m); }); [-4.7, 4.7].forEach(function (q) { var m = new T.Mesh(new T.PlaneGeometry(.07, 4.87), am); m.rotation.x = -PI / 2; m.position.set(q, .004, .3); m.receiveShadow = true; cena.add(m); });
    /* esteira em perfil de aluminio */
    [-1, 1].forEach(function (s) { bx(6.5, .2, .07, alu, 0, .82, s * .45); [.77, .86].forEach(function (y) { bx(6.5, .016, .006, esc, 0, y, s * .487); }); bx(6.3, .024, .024, alu, .1, 1.09, s * .47); for (x = -2.9; x < 3.2; x += .76) if (!(s > 0 && Math.abs(x - XP) < .44) && !(s < 0 && Math.abs(x - XP) < .3)) bx(.03, .2, .022, alu, x, .99, s * .48); [-3.25, 3.25].forEach(function (q) { ar(.24, .22, .05, .05, esc, q, .84, s * .51); cl(.06, .06, .03, zn, q, .84, s * .545, 'z'); }); });
    bx(6.4, .03, .78, PL(0x24272b, .85, { specularIntensity: .2 }), 0, .91, 0); [-3.25, 3.25].forEach(function (q) { cl(.088, .088, .78, AC(0x9aa0a5, .3), q, .84, 0, 'z'); });
    [-2.5, -.35, 1.35, 2.75].forEach(function (q) { [-.44, .44].forEach(function (z) { bx(.1, .7, .1, alu, q, .38, z); cl(.1, .12, .035, esc, q, .018, z); cl(.025, .025, .1, zn, q, .06, z); }); bx(.08, .08, .8, alu, q, .28, 0); });
    /* maquina que solta as caixas */
    ar(1.5, 2.15, 1.45, .06, az, -3.85, 1.12, 0); bx(1.52, .12, 1.47, esc, -3.85, .06, 0); bx(.03, .66, .84, PL(0x07090b, .9), -3.1, 1.26, 0); for (i = 0; i < 8; i++) bx(.012, .6, .1, PL(0x3a3f45, .35, { transparent: true, opacity: .93 }), -3.075, 1.27, -.37 + i * .106);
    bx(.86, 1.3, .03, az, -4.08, .92, .735); bx(.6, .5, .02, PL(0x0a1420, .06, { clearcoat: 1, specularIntensity: 1 }), -4.08, 1.22, .755); bx(.045, .3, .06, zn, -3.74, .78, .77); [.45, 1.4].forEach(function (y) { bx(.06, .14, .04, esc, -4.5, y, .75); });
    placa(1.2, .3, function (g, w, h) { txt(g, 'MecaTech', w / 2, h / 2, h * .85, '#fff', 'Chakra'); }, -3.86, 1.94, .732);
    bx(.38, .66, .05, cz, -3.4, 1.35, .74); placa(.3, .22, function (g, w, h) { g.fillStyle = '#08131f'; g.fillRect(0, 0, w, h); g.fillStyle = '#29e070'; g.fillRect(w * .08, h * .12, w * .45, h * .14); g.fillStyle = '#5CC3FF'; for (var k = 0; k < 5; k++) { var a = (k * 3 % 4 + 1) * h * .1; g.fillRect(w * (.1 + k * .17), h * .88 - a, w * .11, a); } }, -3.4, 1.52, .768, { emissive: 0xffffff, emissiveIntensity: 0 });
    [[0x1e8e46, -.08], [0xb3130f, .08]].forEach(function (q) { cl(.055, .055, .02, zn, -3.4 + q[1], 1.25, .77, 'z'); cl(.04, .04, .035, PL(q[0], .4), -3.4 + q[1], 1.25, .78, 'z'); });
    /* motorredutor */
    ar(.34, .34, .28, .05, az2, 2.95, .62, .66); cl(.13, .13, .46, az2, 2.56, .62, .66, 'x'); var fi = new T.InstancedMesh(new T.BoxGeometry(.4, .05, .012), az2, 26), ob = new T.Object3D(); for (i = 0; i < 26; i++) { var a = i / 26 * 2 * PI; ob.position.set(2.56, .62 + Math.cos(a) * .15, .66 + Math.sin(a) * .15); ob.rotation.set(a, 0, 0); ob.updateMatrix(); fi.setMatrixAt(i, ob.matrix); } fi.castShadow = true; cena.add(fi); ar(.18, .13, .18, .025, az2, 2.6, .83, .66); cl(.17, .17, .03, az2, 2.34, .62, .66, 'x'); cl(.07, .07, .05, zn, 2.95, .62, .815, 'z'); tubo([[2.6, .88, .7], [2.5, .8, .9], [2.3, .15, .85], [2, .03, .4], [1.2, .03, -1.9], [-1, .03, -2.35]], .024, esc);
    /* portico e sensor optico */
    bx(.05, 1.06, .05, alu, XS + .34, 1.34, -.5); bx(.05, .05, .56, alu, XS + .34, 1.86, -.24); bx(.36, .05, .05, alu, XS + .18, 1.86, 0); ar(.13, .24, .15, .025, la, XS, 1.74, 0); cl(.045, .045, .02, PL(0x200606, .08, { clearcoat: 1 }), XS, 1.615, 0); tubo([[XS, 1.86, -.04], [XS - .05, 1.98, -.15], [XS + .1, 1.95, -.5], [XS + .1, 1.2, -1], [XS - .5, .9, -2], [-.9, .9, -2.4]], .014, esc); placa(.13, .05, function (g, w, h) { txt(g, 'SENSOR', w / 2, h / 2, h * .85, '#fff'); }, XS, 1.72, .077);
    /* cilindro pneumatico com tirantes, conexoes e valvula */
    bx(.44, .05, 1.06, alu, XP, .9, -1.38); [-1.76, -1.02].forEach(function (z) { [-.15, .15].forEach(function (d) { bx(.08, .88, .08, alu, XP + d, .44, z); cl(.08, .1, .03, esc, XP + d, .015, z); }); });
    cl(.115, .115, .78, AC(0xc2c7cb, .28), XP, 1.13, -1.4, 'z', null, 40); [-.95, -1.84].forEach(function (z) { ar(.29, .29, .12, .035, esc, XP, 1.13, z); [-.1, .1].forEach(function (d) { [-.1, .1].forEach(function (e) { cl(.022, .022, .02, zn, XP + d, 1.13 + e, z + .068, 'z', null, 6); }); }); cl(.036, .036, .04, lat, XP, 1.295, z, 0, null, 6); cl(.026, .03, .05, esc, XP, 1.335, z); }); [-.1, .1].forEach(function (d) { [-.1, .1].forEach(function (e) { cl(.011, .011, .8, zn, XP + d, 1.13 + e, -1.4, 'z', null, 8); }); });
    ar(.2, .3, .42, .025, esc, XP - .5, 1.08, -1.4); bx(.07, .09, .1, PL(0x1b6fe0, .4), XP - .5, 1.27, -1.5); var mg = PL(0x1e6fe0, .35); tubo([[XP, 1.35, -.95], [XP - .03, 1.47, -.97], [XP - .28, 1.48, -1.15], [XP - .46, 1.24, -1.27]], .019, mg); tubo([[XP, 1.35, -1.84], [XP - .03, 1.47, -1.82], [XP - .28, 1.48, -1.7], [XP - .46, 1.24, -1.55]], .019, mg); tubo([[XP - .6, 1.05, -1.4], [XP - .8, 1, -1.5], [XP - .95, .5, -2.1], [XP - 1, .1, -2.7]], .024, mg);
    /* rampa de chapa e caixote */
    bx(.86, .018, 1.1, alu, XP, .67, .93).rotation.x = .41; [-.43, .43].forEach(function (d) { bx(.02, .15, 1.1, alu, XP + d, .735, .93).rotation.x = .41; }); [-.36, .36].forEach(function (d) { bx(.05, .42, .05, alu, XP + d, .21, 1.24); });
    bx(1.3, .04, .8, la, XP, .03, 1.7); [[1.3, .36, .035, 0, .2, .4], [1.3, .36, .035, 0, .2, -.4], [.035, .36, .8, -.65, .2, 0], [.035, .36, .8, .65, .2, 0]].forEach(function (q) { bx(q[0], q[1], q[2], la, XP + q[3], q[4], 1.7 + q[5]); }); [[1.36, .05, .07, 0, .4], [1.36, .05, .07, 0, -.4]].forEach(function (q) { bx(q[0], q[1], q[2], la, XP, .375, 1.7 + q[4]); }); [-.65, .65].forEach(function (d) { bx(.07, .05, .8, la, XP + d, .375, 1.7); }); placa(.62, .17, function (g, w, h) { g.fillStyle = '#F4F6F8'; g.fillRect(0, 0, w, h); txt(g, 'BOAS', w / 2, h * .53, h * .8, '#0B1F45'); }, XP, .2, 2.12);
    /* caixote do fim */
    var c2 = PL(0x56616d, .55); bx(.8, .04, 1, c2, 4, .03, 0); bx(.035, .5, 1, c2, 4.4, .28, 0); bx(.8, .5, .035, c2, 4, .28, -.5); bx(.8, .32, .035, c2, 4, .19, .5); bx(.035, .32, 1, c2, 3.6, .19, 0);
    /* quadro eletrico */
    ar(1.2, 1.85, .45, .03, cz, -1.55, 1.05, -2.5); bx(1.2, .14, .46, esc, -1.55, .07, -2.5); bx(1.08, 1.7, .03, cz, -1.55, 1.07, -2.265); bx(.05, .26, .05, esc, -1.1, 1.02, -2.235); [.5, 1.65].forEach(function (y) { bx(.035, .12, .035, zn, -2.1, y, -2.25); });
    placa(.7, .38, function (g, w, h) { g.fillStyle = '#14181d'; g.fillRect(0, 0, w, h); g.fillStyle = '#0B1F45'; g.fillRect(w * .04, h * .07, w * .92, h * .86); txt(g, 'CLP', w / 2, h * .4, h * .5, '#fff', 'Chakra'); ['#29e070', '#29e070', '#24402f', '#ffa020'].forEach(function (q, k) { g.fillStyle = q; g.fillRect(w * (.2 + k * .16), h * .74, w * .1, h * .1); }); }, -1.58, 1.58, -2.247);
    placa(.26, .24, function (g, w, h) { g.fillStyle = '#F2C200'; g.beginPath(); g.moveTo(w / 2, 2); g.lineTo(w - 2, h - 3); g.lineTo(2, h - 3); g.closePath(); g.fill(); g.strokeStyle = '#111'; g.lineWidth = 5; g.stroke(); g.fillStyle = '#111'; g.beginPath(); [[.56, .28], [.36, .58], [.5, .58], [.43, .84], [.66, .5], [.52, .5]].forEach(function (q, k) { g[k ? 'lineTo' : 'moveTo'](q[0] * w, q[1] * h); }); g.closePath(); g.fill(); }, -1.6, 1.12, -2.247);
    /* torre de sinal */
    cl(.13, .15, .05, esc, 2.1, .025, -1.5); cl(.03, .03, 1.26, zn, 2.1, .66, -1.5); cl(.19, .19, .08, esc, 2.1, 1.28, -1.5); cl(.2, .2, .03, esc, 2.1, 1.64, -1.5); cl(.12, .2, .06, esc, 2.1, 1.985, -1.5);
    el.verm = luz(0xe02a1e, 2.1, 1.8, -1.5, .185, .29); el.verd = luz(0x1fae50, 2.1, 1.475, -1.5, .185, .29); el.led = luz(0xffb020, XS + .04, 1.865, .05, .018, .02);
    var p = letreiro(); p.material.toneMapped = false; p.material.map.encoding = T.sRGBEncoding; p.position.set(.92, 2.42, -2.88); cena.add(p); el.nome = p;
    /* ventilador do motor e exaustor da parede */
    el.vent = new T.Group(); [0, 1, 2].forEach(function (k) { bx(.02, .25, .04, am, 0, 0, 0, el.vent).rotation.x = k * PI / 3; }); el.vent.position.set(2.31, .62, .66); cena.add(el.vent);
    var ex = new T.Mesh(new T.TorusGeometry(.4, .045, 12, 48), esc); ex.position.set(3.25, 2.3, -2.84); cena.add(ex); cl(.4, .4, .02, PL(0x14181d, .9), 3.25, 2.3, -2.89, 'z', null, 40); el.exa = new T.Group(); [0, 1, 2, 3].forEach(function (k) { var q = bx(.13, .34, .015, alu, Math.sin(k * PI / 2) * .18, Math.cos(k * PI / 2) * .18, 0, el.exa); q.rotation.order = 'ZYX'; q.rotation.z = -k * PI / 2; q.rotation.y = .5; }); cl(.06, .06, .05, zn, 0, 0, .02, 'z', el.exa); el.exa.position.set(3.25, 2.3, -2.82); cena.add(el.exa);
    el.pf = [0, 1, 2, 3, 4, 5].map(function () { var q = new T.Mesh(new T.SphereGeometry(.075, 12, 8), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); q.t = 9; q.visible = false; cena.add(q); return q; });
    el.feixe = new T.Mesh(new T.CylinderGeometry(.009, .02, .7, 8), new T.MeshBasicMaterial({ color: 0xFF3B2F, transparent: true, opacity: .7 })); el.feixe.position.set(XS, 1.27, 0); cena.add(el.feixe);
    /* emendas da correia, haste e caixa de papelao */
    el.cor = new T.Group(); var fx = PL(0x3d4248, .8, { specularIntensity: .2 }); for (i = 0; i < 13; i++) { var q = new T.Mesh(new T.BoxGeometry(.03, .006, .74), fx); q.position.set(-3.1 + i * .5, .927, 0); q.receiveShadow = true; el.cor.add(q); } cena.add(el.cor);
    el.haste = new T.Group(); cl(.036, .036, .94, AC(0xe0e4e8, .1), 0, 0, -.49, 'z', el.haste); cl(.06, .06, .05, zn, 0, 0, -.045, 'z', el.haste, 6); ar(.42, .3, .04, .03, az2, 0, 0, 0, el.haste); cena.add(el.haste);
    var pp = tela(256, 256, function (g) { g.fillStyle = '#a87c4a'; g.fillRect(0, 0, 256, 256); for (var k = 0; k < 900; k++) { g.fillStyle = (k % 2 ? 'rgba(255,230,190,' : 'rgba(70,40,15,') + Math.random() * .1 + ')'; g.fillRect(Math.random() * 256, Math.random() * 256, 10 + Math.random() * 30, 1); } }); el.caixa = new T.Group(); bx(.5, .4, .5, new T.MeshStandardMaterial({ map: pp, roughness: .85 }), 0, .2, 0, el.caixa); bx(.11, .402, .503, PL(0xc9a877, .3, { transparent: true, opacity: .85 }), 0, .2, 0, el.caixa); var et = new T.Mesh(new T.PlaneGeometry(.17, .13), PL(0xffffff, .7, { map: tela(170, 130, function (g, w, h) { g.fillStyle = '#f2f2ee'; g.fillRect(0, 0, w, h); g.fillStyle = '#111'; for (var k = 0; k < 18; k++) g.fillRect(14 + k * 8, 58, 2 + k * 7 % 3 * 2, 54); txt(g, 'MecaTech', w / 2, 30, 30, '#0B1F45'); }), specularIntensity: .15 })); et.position.set(.145, .16, .253); el.caixa.add(et);
    var px = null; cv.addEventListener('pointerdown', function (e) { px = e.clientX; }); window.addEventListener('pointermove', function (e) { if (px === null) return; alvoAz = Math.max(-.7, Math.min(.7, alvoAz - (e.clientX - px) * .005)); px = e.clientX; }); ['pointerup', 'pointercancel'].forEach(function (t) { window.addEventListener(t, function () { px = null; }); });
    W.tam(); new ResizeObserver(W.tam).observe(cv.parentNode); W.zera();
  };
  W.tam = function () { var p = cv.parentNode, w = p.clientWidth, h = p.clientHeight; if (!w || !h) return; R.setPixelRatio(Math.min(window.devicePixelRatio || 1, lento > 1 ? 1 : 2)); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  W.desenha = function (v, dt) {
    if (dt > .045 && dt < .3) { if ((el.ruim = (el.ruim || 0) + 1) > 50 && lento < 2) { lento++; el.ruim = 0; if (lento === 1) R.shadowMap.autoUpdate = false; else W.tam(); } } else if (el.ruim) el.ruim -= .5;
    W.cx.forEach(function (c) { c.g.position.set(c.x, c.y + (c.f === 'esteira' && W.vel > .1 ? Math.abs(Math.sin(W.gira * 13 + c.x * 5)) * .007 : 0), c.z); c.g.rotation.x = c.f === 'rampa' ? .41 : 0; c.g.rotation.z = c.f === 'fora' ? -Math.min(1, (c.x - 3.45) * 2) : 0; });
    el.cor.position.x = W.gira % .5 - .1; el.haste.position.set(XP, 1.14, ZP + CUR * W.pos); el.verm(v.Vermelha); el.verd(v.Verde); el.led(v.Sensor); el.feixe.scale.y = v.Sensor ? .42 : 1; el.feixe.position.y = v.Sensor ? 1.47 : 1.27;
    el.vent.rotation.x += W.vel * dt * 22; el.exa.rotation.z -= dt * 2.4;
    el.pf.forEach(function (p) { p.t += dt; var k = p.t / .55; p.visible = k > 0 && k < 1; if (p.visible) { p.position.x += p.vx * dt; p.position.y += p.vy * dt; p.position.z += p.vz * dt; p.scale.setScalar(.6 + k * 1.9); p.material.opacity = .75 * (1 - k); } });
    az += (alvoAz - az) * .15; var a = cam.aspect, d = a > 1.75 ? 9.6 : a > 1.3 ? 9.6 * 1.75 / a : 13, s = .1 + az; cam.position.set(.35 + Math.sin(s) * d, 1.0 + d * .4, .1 + Math.cos(s) * d * .92); el.nome.visible = cv.clientWidth > 560; cam.lookAt(.35, cv.clientWidth > 560 ? 1.0 : .78, -.1); R.render(cena, cam);
  };
})();
