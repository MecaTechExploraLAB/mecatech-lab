/* MECATECH PLAY - musica.js
   Trilha original tocada pelo proprio navegador (nenhum arquivo de audio).
   Comeca so com baixo e clima; cada sala consertada acrescenta um instrumento. */
window.PLAY = window.PLAY || {};
(function () {
  var BPM = 104, P = 60 / BPM / 4, VOL = .95;              // P = duracao de um passo (1/16)
  function hz(n) { return 440 * Math.pow(2, (n - 69) / 12); }
  // 8 compassos: Am F C G | Am F Dm E
  var BAIXO = [45, 41, 48, 43, 45, 41, 50, 40];
  var ACORDE = [[57, 60, 64], [57, 60, 65], [55, 60, 64], [55, 59, 62], [57, 60, 64], [57, 60, 65], [57, 62, 65], [56, 59, 64]];
  // melodia: [passo dentro dos 128, nota, passos]
  var MEL = [[0, 76, 3], [3, 74, 3], [6, 72, 2], [8, 69, 6], [16, 72, 3], [19, 74, 3], [22, 77, 2], [24, 76, 6], [32, 79, 3], [35, 76, 3], [38, 72, 2], [40, 74, 6], [48, 74, 3], [51, 71, 3], [54, 74, 2], [56, 67, 6],
    [64, 76, 3], [67, 74, 3], [70, 72, 2], [72, 81, 6], [80, 77, 3], [83, 76, 3], [86, 72, 2], [88, 74, 6], [96, 77, 4], [100, 74, 4], [104, 69, 6], [112, 71, 4], [116, 76, 4], [120, 80, 7]];
  var RUIDO = null;
  function ruido(c) { if (!RUIDO || RUIDO.sampleRate !== c.sampleRate) { RUIDO = c.createBuffer(1, c.sampleRate * .12, c.sampleRate); var d = RUIDO.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return RUIDO; }
  function tom(c, s, f, t, dur, tipo, v, f2) { var o = c.createOscillator(), g = c.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0006, t + dur); o.connect(g); g.connect(s); o.start(t); o.stop(t + dur + .02); }
  function bate(c, s, t, dur, v, corte) { var b = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(); b.buffer = ruido(c); f.type = "highpass"; f.frequency.value = corte; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0006, t + dur); b.connect(f); f.connect(g); g.connect(s); b.start(t); b.stop(t + dur); }
  /** um passo da musica; n = quantas salas acesas (0 a 5) */
  function passo(c, s, i, t, n) {
    var k = i % 128, comp = k >> 4, q = k % 16;
    if (q === 0) ACORDE[comp].forEach(function (x) { tom(c, s, hz(x), t, P * 15, "triangle", .045); });
    if ([0, 6, 8, 14].indexOf(q) >= 0) tom(c, s, hz(BAIXO[comp] + (q === 14 ? 12 : 0)), t, P * 2.6, "triangle", .15);
    if (n >= 1 && q % 4 === 2) bate(c, s, t, .045, .07, 7000);
    if (n >= 2 && (q === 0 || q === 8 || (q === 10 && comp % 2))) tom(c, s, 130, t, .16, "sine", .34, 42);
    if (n >= 3 && q % 2 === 0) tom(c, s, hz(ACORDE[comp][[0, 1, 2, 1][(q / 2) % 4]] + 12), t, P * 1.7, "square", .022);
    if (n >= 4 && (q === 4 || q === 12)) bate(c, s, t, .11, .13, 1800);
    if (n >= 5) MEL.forEach(function (m) { if (m[0] === k) { tom(c, s, hz(m[1]), t, P * m[2] * 1.15, "square", .042); tom(c, s, hz(m[1]) * 1.004, t, P * m[2] * 1.15, "triangle", .05); } });
  }
  var ac = null, saida = null, rel = null, i = 0, prox = 0, salas = 0, baixo = false;
  function agenda() { if (ac.state !== "running") return; if (prox < ac.currentTime) prox = ac.currentTime + .06; while (prox < ac.currentTime + .3) { passo(ac, saida, i, prox, salas); prox += P; i++; } }
  function volume() { if (saida) saida.gain.setTargetAtTime(baixo ? VOL * .55 : VOL, ac.currentTime, .4); }
  PLAY.musica = {
    toca: function (c) { if (rel) return; ac = c; if (!saida) { saida = ac.createGain(); saida.gain.value = 0; saida.connect(ac.destination); } volume(); prox = ac.currentTime + .1; i = 0; rel = setInterval(agenda, 100); },
    para: function () { if (!rel) return; clearInterval(rel); rel = null; saida.gain.cancelScheduledValues(ac.currentTime); saida.gain.setTargetAtTime(0, ac.currentTime, .08); },
    salas: function (n) { salas = n; }, emMissao: function (v) { baixo = v; volume(); }, passo: passo, P: P, VOL: VOL
  };
})();
