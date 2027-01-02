/* MecaTech LAB: modelo 3D do robô didático, da bancada e da peça (usa Three.js e RoboCin).
   O robô é montado em milímetros/1000 (metros), com o eixo Z para cima, como na cinemática. */
(function (root) {
  'use strict';
  var H = Math.PI / 2;
  if (root.THREE) THREE.ColorManagement.legacyMode = false;

  /* monta a célula (sem WebGL): piso, bancada, peça, robô com garra */
  function cena(opt) {
    opt = opt || {};
    var K = root.RoboCin, sc = new THREE.Scene(), W = new THREE.Group();
    W.rotation.x = -Math.PI / 2; sc.add(W);
    sc.background = new THREE.Color(opt.bg || 0x93a7bd); sc.fog = new THREE.Fog(opt.bg || 0x93a7bd, 5, 12);
    var M = function (c, m, r) { return new THREE.MeshStandardMaterial({ color: c, metalness: m, roughness: r }); };
    var P = function (c, r, o) { return new THREE.MeshPhysicalMaterial(Object.assign({ color: c, roughness: r, metalness: 0, clearcoat: .7, clearcoatRoughness: .2, envMapIntensity: .8 }, o || {})); };
    var BR = P(0xdce2ea, .32), NV = P(0x0e2450, .34), AZ = P(0x0a6ad0, .3), LA = P(0xf07a1a, .36), DK = M(0x22272f, .2, .5), GR = M(0xb9bec6, .9, .3), AR = new THREE.MeshBasicMaterial({ color: 0x7fd6ff });
    var tela = function (w, h, f) { var c = document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext && c.getContext('2d'); if (g) f(g, w, h); var t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t; };
    var LOGO = new THREE.MeshStandardMaterial({ roughness: .4, map: tela(256, 256, function (c) { c.fillStyle = '#0A6AD0'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#fff'; c.lineWidth = 30; c.lineJoin = c.lineCap = 'round'; c.beginPath(); c.moveTo(66, 184); c.lineTo(66, 78); c.lineTo(128, 146); c.lineTo(190, 78); c.lineTo(190, 184); c.stroke(); }) });
    var escreve = function (c, w, h) { c.fillStyle = '#0A6AD0'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '700 92px Chakra,"Chakra Petch",Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MecaTech', w / 2, h / 2 + 6); };
    var NOME = new THREE.MeshStandardMaterial({ roughness: .45, map: tela(640, 128, escreve) });
    if (document.fonts && document.fonts.load) document.fonts.load('700 92px Chakra').then(function () { var i = NOME.map.image; escreve(i.getContext('2d'), i.width, i.height); NOME.map.needsUpdate = true; }).catch(function () {});
    var add = function (g, m, p, x, y, z, rx, ry, rz) {
      var o = new THREE.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.rotation.set(rx || 0, ry || 0, rz || 0);
      o.castShadow = o.receiveShadow = true; p.add(o); return o;
    };
    var cy = function (a, b, h, n) { return new THREE.CylinderGeometry(a, b, h, n || 48); }, bx = function (x, y, z) { return new THREE.BoxGeometry(x, y, z); };
    var labels = [], rings = [];
    var ring = function (p, ax, r, len, x, y, z) {
      var m = new THREE.Mesh(cy(r, r, len), new THREE.MeshBasicMaterial({ color: 0x00d4ff, transparent: true, opacity: .35, depthWrite: false }));
      m.position.set(x || 0, y || 0, z || 0); if (ax === 'x') m.rotation.z = H; if (ax === 'z') m.rotation.x = H; m.visible = false; p.add(m); return m;
    };
    var lab = function (t, p, x, y, z, col) {
      if (opt.labels === false) return null;
      var c = document.createElement('canvas'); c.width = c.height = 128; var g = c.getContext && c.getContext('2d'); if (!g) return null;
      g.fillStyle = 'rgba(6,11,25,.85)'; g.beginPath(); g.arc(64, 64, 56, 0, 7); g.fill(); g.lineWidth = 7; g.strokeStyle = col || '#00D4FF'; g.stroke();
      g.fillStyle = '#F1F5F9'; g.font = 'bold 52px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 64, 68);
      var s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, transparent: true }));
      s.scale.set(.1, .1, 1); s.position.set(x, y, z); s.renderOrder = 9; p.add(s); labels.push(s); return s;
    };
    /* junta: cilindro azul com anel de luz e o M da marca (eixo Y) */
    var junta = function (p, r, len, giro) {
      add(cy(r, r, len, 48), NV, p);
      [-1, 1].forEach(function (k) { var a = new THREE.Mesh(new THREE.TorusGeometry(r * .84, r * .055, 10, 56), AR); a.rotation.x = H; a.position.y = k * (len / 2 + .002); p.add(a); add(cy(r * .7, r * .74, .014), AZ, p, 0, k * (len / 2 + .006), 0);
        var m = new THREE.Mesh(new THREE.CircleGeometry(r * .6, 40), LOGO); m.rotation.set(-k * H, 0, (giro || 0) * k * H); m.position.y = k * (len / 2 + .0145); p.add(m); });
    };
    /* braço: perfil no plano XZ com a borda arredondada, largura em Y */
    var braco = function (p, pts, w, mat) {
      var q = new THREE.Shape(); pts.forEach(function (a, n) { q[n ? 'lineTo' : 'moveTo'](a[0], a[1]); }); q.closePath();
      var g = new THREE.ExtrudeGeometry(q, { depth: w - .03, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelOffset: -.015, bevelSegments: 5 }); g.rotateX(H); g.translate(0, (w - .03) / 2, 0);
      return add(g, mat, p);
    };
    var anel = function (p, ax, r, x, y, z) { var t = new THREE.Mesh(new THREE.TorusGeometry(r, .0055, 10, 64), AR); if (ax === 'x') t.rotation.y = H; t.position.set(x, y, z); p.add(t); };
    /* célula: piso, faixa de segurança, bancada e área de destino */
    var PT = tela(1024, 1024, function (g, n) { g.fillStyle = '#8b9db2'; g.fillRect(0, 0, n, n); for (var i = 0; i < 260; i++) { g.fillStyle = (i % 2 ? 'rgba(255,255,255,' : 'rgba(30,45,70,') + (Math.random() * .03) + ')'; g.beginPath(); g.arc(Math.random() * n, Math.random() * n, 15 + Math.random() * 90, 0, 7); g.fill(); } g.strokeStyle = 'rgba(255,255,255,.3)'; for (i = 0; i <= 10; i++) { g.lineWidth = i % 5 ? 1.5 : 3.5; g.beginPath(); g.moveTo(i * n / 10, 0); g.lineTo(i * n / 10, n); g.moveTo(0, i * n / 10); g.lineTo(n, i * n / 10); g.stroke(); } });
    PT.wrapS = PT.wrapT = THREE.RepeatWrapping; PT.repeat.set(12, 12);
    var fl = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), new THREE.MeshStandardMaterial({ map: PT, roughness: .6 })); fl.receiveShadow = true; W.add(fl);
    var hz = new THREE.Mesh(new THREE.RingGeometry(1.02, 1.08, 96), M(0xf2b70b, 0, .6)); hz.position.z = .003; hz.receiveShadow = true; W.add(hz);
    var B = K.BENCH, bw = (B.max[0] - B.min[0]) / 1000, bd = (B.max[1] - B.min[1]) / 1000, bcx = (B.max[0] + B.min[0]) / 2000, bcy = (B.max[1] + B.min[1]) / 2000;
    var BH = (B.max[2] - 30) / 1000;
    add(bx(bw, bd, BH), M(0x4a5563, .1, .55), W, bcx, bcy, BH / 2); add(bx(bw + .02, bd + .02, .03), P(0x8f99a5, .6, { clearcoat: 0, specularIntensity: .35 }), W, bcx, bcy, B.max[2] / 1000 - .015);
    var dz = new THREE.Mesh(bx(.09, .09, .002), new THREE.MeshBasicMaterial({ color: 0x1fbf7c, transparent: true, opacity: .85 }));
    dz.position.set(K.PEC.dest[0] / 1000, K.PEC.dest[1] / 1000, B.max[2] / 1000 + .001); W.add(dz);
    var piece = add(bx(.04, .04, .04), new THREE.MeshStandardMaterial({ color: 0x0068c9, metalness: .1, roughness: .4, emissive: 0x001a33 }), W);
    if (opt.axes !== false) {
      var ax = new THREE.AxesHelper(.3); ax.position.set(-.32, -.32, .032); W.add(ax);
      lab('X', W, 0, -.32, .032, '#ff5a5a'); lab('Y', W, -.32, -.02, .032, '#59f0a8'); lab('Z', W, -.32, -.32, .34, '#6fa8ff');
    }
    /* base e A1 */
    var bs = new THREE.Shape(), bq = .28, br = .07; bs.moveTo(-bq + br, -bq); bs.lineTo(bq - br, -bq); bs.absarc(bq - br, -bq + br, br, -H, 0); bs.lineTo(bq, bq - br); bs.absarc(bq - br, bq - br, br, 0, H); bs.lineTo(-bq + br, bq); bs.absarc(-bq + br, bq - br, br, H, Math.PI); bs.lineTo(-bq, -bq + br); bs.absarc(-bq + br, -bq + br, br, Math.PI, 3 * H);
    add(new THREE.ExtrudeGeometry(bs, { depth: .022, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, bevelOffset: -.008, bevelSegments: 3 }), P(0x0e2450, .6, { clearcoat: 0, specularIntensity: .25 }), W, 0, 0, .008);
    [-1, 1].forEach(function (a) { [-1, 1].forEach(function (b) { add(new THREE.CylinderGeometry(.02, .02, .016, 6), GR, W, a * .22, b * .22, .044, H); }); });
    add(cy(.19, .215, .1), BR, W, 0, 0, .088, H); anel(W, 'z', .192, 0, 0, .14);
    var g1 = new THREE.Group(); W.add(g1);
    add(cy(.18, .18, .05), NV, g1, 0, 0, .168, H); add(cy(.165, .178, .09), BR, g1, 0, 0, .238, H);
    [-1, 1].forEach(function (k) { var o = braco(g1, [[-.11, .25], [.15, .25], [.15, .41], [.1, .5], [-.05, .5], [-.1, .41]], .055, BR); o.position.y = k * .125; });
    rings[0] = ring(g1, 'z', .225, .2, 0, 0, .2); lab('A1', g1, 0, -.27, .2);
    /* A2: ombro */
    var g2 = new THREE.Group(); g2.position.set(.025, 0, .4); g1.add(g2);
    junta(g2, .1, .33, 1); braco(g2, [[0, -.07], [.15, -.05], [.3, -.05], [.44, -.068], [.44, .068], [.3, .05], [.15, .05], [0, .07]], .13, BR);
    [-1, 1].forEach(function (k) { var n = new THREE.Mesh(new THREE.PlaneGeometry(.2, .04), NOME); n.rotation.set(-k * H, 0, k > 0 ? Math.PI : 0); n.position.set(.225, k * .0665, 0); g2.add(n); });
    rings[1] = ring(g2, 'y', .15, .38); lab('A2', g2, 0, -.24, 0);
    /* A3: cotovelo */
    var g3 = new THREE.Group(); g3.position.set(.44, 0, 0); g2.add(g3);
    junta(g3, .085, .225); braco(g3, [[-.07, -.06], [.1, -.072], [.17, -.06], [.17, .06], [.1, .095], [-.03, .095], [-.07, .06]], .14, BR);
    add(cy(.066, .066, .03), NV, g3, .186, 0, 0, 0, 0, -H); anel(g3, 'x', .066, .204, 0, 0); add(cy(.045, .058, .18), BR, g3, .295, 0, 0, 0, 0, -H);
    rings[2] = ring(g3, 'y', .125, .27); lab('A3', g3, 0, -.2, 0);
    /* A4, A5, A6: punho esférico */
    var g4 = new THREE.Group(); g4.position.set(.42, 0, 0); g3.add(g4);
    add(cy(.054, .054, .05), NV, g4, -.03, 0, 0, 0, 0, H); [-1, 1].forEach(function (k) { add(bx(.07, .016, .07), BR, g4, .0, k * .058, 0); }); rings[3] = ring(g4, 'x', .09, .1, -.03); lab('A4', g4, -.03, -.14, .08);
    var g5 = new THREE.Group(); g4.add(g5);
    junta(g5, .05, .14, -1); add(bx(.07, .085, .075), BR, g5, .055, 0, 0); rings[4] = ring(g5, 'y', .08, .18); lab('A5', g5, 0, -.15, -.05);
    var g6 = new THREE.Group(); g5.add(g6);
    add(cy(.042, .042, .03), GR, g6, .105, 0, 0, 0, 0, H); anel(g6, 'x', .042, .121, 0, 0); add(bx(.035, .125, .055), NV, g6, .142, 0, 0);
    var f1 = add(bx(.06, .012, .035), LA, g6, .19, .05, 0), f2 = add(bx(.06, .012, .035), LA, g6, .19, -.05, 0);
    rings[5] = ring(g6, 'x', .065, .07, .1); lab('A6', g6, .12, -.13, 0);
    /* cabo do braço, por trás */
    var cabo = function (p, pts) { var t = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(function (a) { return new THREE.Vector3(a[0], a[1], a[2]); })), 40, .011, 10), DK); t.castShadow = true; p.add(t); };
    cabo(g2, [[.05, .1, .08], [.1, .085, .1], [.22, .08, .078], [.34, .085, .09], [.4, .1, .075]]);
    var tg = new THREE.Mesh(new THREE.SphereGeometry(.022, 20, 20), new THREE.MeshBasicMaterial({ color: 0x2ee59d, transparent: true, opacity: .55 }));
    tg.position.set(.6, .15, .6); tg.visible = false; W.add(tg);
    var dl = new THREE.DirectionalLight(0xfff3e2, 2.2); dl.position.set(1.4, 4, 2.2); dl.castShadow = true; dl.shadow.mapSize.set(2048, 2048); dl.shadow.radius = 3; dl.shadow.bias = -.0005; dl.shadow.normalBias = .004;
    Object.assign(dl.shadow.camera, { left: -1.6, right: 1.6, top: 1.6, bottom: -1.6, near: .5, far: 9 }); sc.add(dl);
    return { scene: sc, model: { j: [g1, g2, g3, g4, g5, g6], rings: rings, labels: labels, target: tg, piece: piece, fingers: [f1, f2], dest: dz } };
  }

  /* luz de estúdio refletida nas peças */
  function estudio(rd, sc) {
    var e = new THREE.Scene(); e.background = new THREE.Color(0x3a434f);
    [[-10, 10, -10, 13, 5, 8, 0xffffff], [13, 7, -3, 3, 12, 3.5, 0xdfeaff], [0, 13, 9, 16, 2.5, 1.5, 0xffffff], [0, -10, 0, 40, 40, .25, 0x8890a0]].forEach(function (q) { var m = new THREE.Mesh(new THREE.PlaneGeometry(q[3], q[4]), new THREE.MeshBasicMaterial({ color: new THREE.Color(q[6]).multiplyScalar(q[5]), side: 2 })); m.position.set(q[0], q[1], q[2]); m.lookAt(0, 0, 0); e.add(m); });
    var p = new THREE.PMREMGenerator(rd); sc.environment = p.fromScene(e, .02).texture; p.dispose();
  }

  /* câmera, renderizador e (opcionalmente) controles de órbita; precisa de WebGL */
  function render(cv, S, opt) {
    opt = opt || {};
    var cam = new THREE.PerspectiveCamera(40, 1, .05, 30), rd = new THREE.WebGLRenderer({ antialias: true });
    rd.setPixelRatio(Math.min(window.devicePixelRatio || 1, opt.pixelMax || 2)); rd.shadowMap.enabled = true; rd.shadowMap.type = THREE.PCFSoftShadowMap; rd.outputEncoding = THREE.sRGBEncoding; rd.toneMapping = THREE.ACESFilmicToneMapping; rd.toneMappingExposure = .9; estudio(rd, S.scene); cv.appendChild(rd.domElement);
    var oc = null;
    if (opt.controls) {
      oc = new THREE.OrbitControls(cam, rd.domElement); oc.enableDamping = true; oc.enablePan = false; oc.minDistance = .9; oc.maxDistance = 5; oc.maxPolarAngle = Math.PI / 2 - .03;
    }
    var views = { pad: [1.9, 1.35, 1.7, .4, .55, .1], frente: [3, .9, 0, .35, .55, 0], lado: [.4, .9, 3, .35, .55, 0], topo: [.4, 4.2, .01, .35, 0, 0] };
    var look = [.4, .55, .1];
    function setView(n) {
      var v = views[n]; cam.position.set(v[0], v[1], v[2]); look = [v[3], v[4], v[5]];
      if (oc) { oc.target.set(v[3], v[4], v[5]); oc.update(); } else cam.lookAt(v[3], v[4], v[5]);
    }
    function resize() {
      var w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
      rd.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    }
    if (window.ResizeObserver) new ResizeObserver(resize).observe(cv); window.addEventListener('resize', resize);
    setView('pad'); resize();
    return { cam: cam, renderer: rd, setView: setView, resize: resize, look: function () { return look; },
      render: function () { if (oc) oc.update(); rd.render(S.scene, cam); } };
  }

  /* aplica a pose (ângulos em graus), a abertura da garra (mm) e a peça ao modelo */
  function aplicar(m, q, gw, pc) {
    var d = Math.PI / 180, K = root.RoboCin;
    m.j[0].rotation.z = q[0] * d; m.j[1].rotation.y = q[1] * d; m.j[2].rotation.y = q[2] * d;
    m.j[3].rotation.x = q[3] * d; m.j[4].rotation.y = q[4] * d; m.j[5].rotation.x = q[5] * d;
    m.fingers[0].position.y = gw / 1000; m.fingers[1].position.y = -gw / 1000;
    var P = K.pieceWorld(q, pc), R = P.R;
    m.piece.position.set(P.c[0] / 1000, P.c[1] / 1000, P.c[2] / 1000);
    m.piece.quaternion.setFromRotationMatrix(new THREE.Matrix4().set(R[0][0], R[0][1], R[0][2], 0, R[1][0], R[1][1], R[1][2], 0, R[2][0], R[2][1], R[2][2], 0, 0, 0, 0, 1));
    m.piece.material.emissive.setHex(K.graspReady(q, pc) ? 0x00aa66 : 0x001a33);
  }
  root.RoboModelo = { cena: cena, render: render, aplicar: aplicar };
})(typeof window !== 'undefined' ? window : this);
