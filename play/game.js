/* MECATECH PLAY - game.js
   Motor do jogo: telas, progresso (salvo no navegador), XP, conquistas, som e apoio para as missoes. */
(function () {
  var app = document.getElementById("app"), A = PLAY.arte, CHAVE = "mecatechplay1";
  var NIVEIS = [["Aprendiz", 0], ["Auxiliar técnico", 60], ["Técnico", 250], ["Especialista", 500], ["Mestre da automação", 800]];
  var CONQ = {
    primeiro: ["Primeiro conserto", "Conclua uma missão", "chave"], sozinho: ["Sem cola", "Conclua uma missão sem dica", "check"],
    cem: ["Mão certeira", "Termine uma missão com 100 pontos", "raio"], seguro: ["Energia zero", "Troque a peça do motor sem errar a segurança", "cad"],
    meio: ["Corta pela metade", "Ache o defeito do motor em até 3 medidas", "meio"], cod: ["Mente de robô", "Acerte o robô em até 2 tentativas", "cod"],
    fabrica: ["Luzes acesas", "Conserte a fábrica inteira", "fab"], estrelas: ["Lenda da manutenção", "3 estrelas em todas as missões", "est"]
  };
  var fab = PLAY.fabricas[0], M = fab.missoes, saida = null, acende = null;

  /* ---------- progresso ---------- */
  var G = { m: {}, c: {}, som: true, mus: true, hist: false, rk: null };
  try { var g0 = JSON.parse(localStorage.getItem(CHAVE)); if (g0 && g0.m) G = Object.assign(G, g0); } catch (e) {}
  function salva() { try { localStorage.setItem(CHAVE, JSON.stringify(G)); } catch (e) {} }
  function xp() { return M.reduce(function (s, m) { return s + (G.m[m.id] ? G.m[m.id].xp : 0); }, 0); }
  function nivel(x) { var n = 0; NIVEIS.forEach(function (k, i) { if (x >= k[1]) n = i; }); return n; }
  function feita(i) { return !!G.m[M[i].id]; }
  function livre(i) { return i === 0 || feita(i - 1); }
  function atual() { for (var i = 0; i < M.length; i++) if (!feita(i)) return i; return -1; }
  function estrelas(p) { return p >= 90 ? 3 : p >= 70 ? 2 : 1; }
  function ests(n) { return '<span class="ests" role="img" aria-label="' + n + ' de 3 estrelas">' + [1, 2, 3].map(function (i) { return A.estrela(i <= n); }).join("") + '</span>'; }

  /* ---------- som (gerado na hora, sem arquivo) ---------- */
  var ac = null;
  function nota(f, t, d, tipo, v, f2) { var o = ac.createOscillator(), g = ac.createGain(), q = ac.currentTime + t; o.type = tipo || "square"; o.frequency.setValueAtTime(f, q); if (f2) o.frequency.exponentialRampToValueAtTime(f2, q + d); g.gain.setValueAtTime(v || .05, q); g.gain.exponentialRampToValueAtTime(.0008, q + d); o.connect(g); g.connect(ac.destination); o.start(q); o.stop(q + d + .02); }
  function abreAudio() { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== "running") ac.resume(); }
  /* a musica so comeca depois do primeiro toque (regra dos navegadores) e para quando a aba some */
  function musica() { try { if (G.mus && G.som && !document.hidden) { abreAudio(); PLAY.musica.salas(M.filter(function (_, i) { return feita(i) && i !== acende; }).length); PLAY.musica.toca(ac); } else PLAY.musica.para(); } catch (e) {} }
  addEventListener("pointerup", function p() { removeEventListener("pointerup", p); musica(); });
  addEventListener("keyup", function p() { removeEventListener("keyup", p); musica(); });
  document.addEventListener("visibilitychange", function () { if (!ac) return; if (document.hidden) { PLAY.musica.para(); ac.suspend(); } else { ac.resume(); musica(); } });
  function som(n) {
    if (!G.som) return;
    try {
      abreAudio();
      ({ bip: function () { nota(620, 0, .06); }, passo: function () { nota(300, 0, .05, "triangle", .08); }, clac: function () { nota(180, 0, .07, "square", .07, 90); nota(900, .02, .03); }, bom: function () { nota(660, 0, .09); nota(990, .09, .14); },
        ruim: function () { nota(190, 0, .16, "sawtooth", .06, 120); nota(140, .14, .2, "sawtooth", .06, 90); }, motor: function () { nota(60, 0, .9, "sawtooth", .05, 210); }, ar: function () { nota(2400, 0, .16, "sawtooth", .015, 800); },
        luz: function () { nota(110, 0, .25, "square", .08, 60); nota(440, .18, .3, "triangle", .06, 880); }, fim: function () { [523, 659, 784, 1047].forEach(function (f, i) { nota(f, i * .12, .24, "square", .05); }); } })[n]();
    } catch (e) {}
  }
  function treme(ms) { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} }
  var tAv; function aviso(t) { var a = document.getElementById("aviso"); a.textContent = t; a.classList.add("on"); clearTimeout(tAv); tAv = setTimeout(function () { a.classList.remove("on"); }, 2800); }

  /* ---------- telas ---------- */
  function vai(h) { if (location.hash === "#" + h) rota(); else location.hash = h; }
  function tela(h) { if (saida) { saida(); saida = null; } app.innerHTML = h; window.scrollTo(0, 0); app.querySelectorAll("[data-vai]").forEach(function (b) { b.onclick = function () { som("bip"); vai(b.dataset.vai); }; }); }
  // o botao de som tem 3 posicoes: tudo, so efeitos, mudo
  function iconeSom() {
    var e = !G.som ? 2 : G.mus ? 0 : 1, nota8 = '<path d="M9 18V6l11-2v12" /><circle cx="6.500" cy="18" r="2.500" fill="currentColor"/><circle cx="17.500" cy="16" r="2.500" fill="currentColor"/>', cx = '<path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/>';
    return '<button class="b ico" id="som" aria-label="' + ["Som: música e efeitos", "Som: só efeitos", "Som desligado"][e] + '. Toque para mudar"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">' + [nota8, cx + '<path d="M16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/>', cx + '<path d="M17 9.500l5 5M22 9.500l-5 5"/>'][e] + '</svg></button>';
  }
  function ligaSom() { var b = document.getElementById("som"); if (b) b.onclick = function () { if (G.som && G.mus) G.mus = false; else if (G.som) G.som = false; else G.som = G.mus = true; salva(); b.outerHTML = iconeSom(); ligaSom(); musica(); som("bom"); aviso(!G.som ? "Som desligado" : G.mus ? "Música e efeitos" : "Só efeitos"); }; }
  function menu(at) { return '<nav class="menu" aria-label="Menu">' + [["painel", "Painel", "painel"], ["fabrica", "Fábrica", "fabrica"], ["ranking", "Ranking", "rank"], ["evolucao", "Evolução", "evol"]].map(function (x) { return '<a href="#' + x[0] + '"' + (x[0] === at ? ' aria-current="page"' : '') + '>' + A.ico[x[2]] + x[1] + '</a>'; }).join("") + '</nav>'; }
  function cab(t, s) { return '<header class="cab"><img src="assets/logo.svg" width="42" height="42" alt=""><div class="nm"><b>' + t + '</b><small>' + s + '</small></div>' + iconeSom() + '</header>'; }

  /* mesmo padrao do LAB e do KIDS: voltar e redes */
  var LAB = "https://mecatechexploralab.github.io/mecatech-lab/";
  var REDES = [
    ['YouTube', 'https://www.youtube.com/@mecatechexplora', '#D92D23', '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="4.500" fill="#fff"/><path d="M10 8.500v7l6-3.500z" fill="#D92D23"/></svg>'],
    ['TikTok', 'https://www.tiktok.com/@mecatechexplora', '#10131C', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4v11a4 4 0 1 1-4-4M14 4c.4 3 2.500 4.700 5 4.800" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>'],
    ['Instagram', 'https://www.instagram.com/mecatechexplora/', 'linear-gradient(45deg,#F9A03F,#E1306C 50%,#8A3AB9)', '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.500" y="3.500" width="17" height="17" rx="5" fill="none" stroke="#fff" stroke-width="2.600"/><circle cx="12" cy="12" r="4" fill="none" stroke="#fff" stroke-width="2.600"/><circle cx="16.800" cy="7.200" r="1.400" fill="#fff"/></svg>']];
  function redes(voltar) { return '<div class="redes">' + (voltar ? '<a class="b lab" href="' + LAB + '">Voltar a explorar</a>' : '') + REDES.map(function (r) { return '<a class="b ico" style="background:' + r[2] + '" href="' + r[1] + '" target="_blank" rel="noopener" aria-label="' + r[0] + ' do MecaTechExplora">' + r[3] + '</a>'; }).join("") + '</div>'; }
  function rodape() { return '<footer class="rod"><p>Siga o MecaTechExplora</p>' + redes(true) + '</footer>'; }

  function inicio() {
    var ja = atual() !== 0;
    var cheio = atual() < 0, hz = A.horizonte(M.filter(function (_, k) { return feita(k); }).length);
    tela('<div class="ini"><div class="barra"><a class="b volta" href="' + LAB + '"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M14 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>Voltar a explorar</a>' + iconeSom() + '</div><div class="topo"><h1 class="marca" aria-label="MECATECH PLAY"><small><img src="assets/logo.svg" alt="" width="34" height="34">MECATECH</small><b>PLAY</b></h1><p class="sub">Missão Manutenção</p></div><div class="meio">' + hz + PLAY.pino(cheio ? "feliz" : "normal", "corpo") + '</div><div class="pe"><div><button class="b lar cheio" data-vai="' + (G.hist ? "painel" : "historia") + '">' + (ja ? "Continuar" : "Pegar no serviço") + '</button><p>' + (cheio ? "A fábrica está de pé. Dá para buscar 3 estrelas em tudo." : ja ? "A fábrica ainda precisa de você." : "A fábrica apagou. Só sobraram você e o Pino.") + '</p>' + redes(false) + '</div></div></div>'); ligaSom();
  }

  var HIST = [
    ["Lembra dele?", "O Pino, aquele robozinho laranja do Mecatroninha, cresceu. Trocou o balanço pela caixa de ferramentas.", function () { return '<svg viewBox="0 -50 360 440"><rect y="-300" width="360" height="1000" fill="#7CC9FF"/><path d="M0 270h360v400H0z" fill="#7CC576"/><circle cx="180" cy="170" r="132" fill="#FFD23F"/><g>' + PLAY.pino("feliz", "corpo").replace("<svg ", '<svg x="80" y="20" width="205" height="297" ') + '</g></svg>'; }],
    ["Primeiro emprego", "Agora ele é aprendiz na Fábrica MecaTech. E você também: crachá novo, mesma turma.", function () { return '<svg viewBox="0 -50 360 440"><rect y="-300" width="360" height="1000" fill="#A9D6F8"/><path d="M120-150l44 220h32L240-150" fill="#FF8A1F" stroke="#071226" stroke-width="5"/><g transform="rotate(-4 180 190)"><rect x="70" y="66" width="220" height="250" rx="20" fill="#EAF6FF" stroke="#071226" stroke-width="6"/><rect x="155" y="78" width="50" height="12" rx="6" fill="#071226"/><rect x="90" y="106" width="180" height="128" rx="12" fill="#1E9BFF"/>' + PLAY.pino("normal").replace("<svg ", '<svg x="100" y="100" width="150" height="134" ') + '<text x="180" y="266" text-anchor="middle" font-family="Chakra" font-weight="700" font-size="25" fill="#071226">APRENDIZ</text><rect x="100" y="282" width="160" height="16" fill="#FF8A1F"/></g></svg>'; }],
    ["14h03: apagou tudo", "O motor parou, o sensor ficou cego e o robô perdeu o rumo. A produção morreu em menos de um minuto.", function () { return '<svg viewBox="0 -50 360 440"><rect y="-300" width="360" height="1000" fill="#0A1730"/><g opacity=".45">' + A.painel(26, 60, false) + A.braco(250, 190, 1.1) + A.esteira(-10, 236, 380, false) + A.caixa(70, 200, 44) + '</g><circle cx="180" cy="52" r="70" fill="#FF5C5C" opacity=".16" class="pisca"/><path d="M158 62q0-32 22-32t22 32z" fill="#FF5C5C" stroke="#071226" stroke-width="5"/><rect x="150" y="60" width="60" height="14" rx="4" fill="#9DB4D0" stroke="#071226" stroke-width="5"/></svg>'; }],
    ["Sobrou pra vocês", "A equipe está longe, atendendo outra unidade. Você mede, monta e decide. O Pino segura a chave e avisa quando der ruim.", function () { return '<svg viewBox="0 -50 360 440"><rect y="-300" width="360" height="1000" fill="#0A1730"/><path d="M196 150L-60 0v340z" fill="#FFE9A8" opacity=".22"/><g opacity=".8">' + A.motor(20, 190, false) + '</g><path d="M0 278h360v400H0z" fill="#1B2F52"/>' + PLAY.pino("alerta", "corpo").replace("<svg ", '<svg x="152" y="52" width="180" height="261" ') + '</svg>'; }]];
  function historia() {
    var i = 0;
    (function p() {
      var h = HIST[i]; tela('<div class="hist"><div class="quadro">' + h[2]().replace("<svg ", '<svg preserveAspectRatio="xMidYMid slice" ') + '</div><div class="txt"><div><h2>' + h[0] + '</h2><p>' + h[1] + '</p><div class="lin" style="align-items:center"><span class="pontos">' + HIST.map(function (_, j) { return '<i class="' + (j === i ? "on" : "") + '"></i>'; }).join("") + '</span><button class="b lar" id="px">' + (i < HIST.length - 1 ? "Continuar" : "Entrar na fábrica") + '</button></div></div></div></div>');
      document.getElementById("px").onclick = function () { som("bip"); if (++i < HIST.length) p(); else { G.hist = true; salva(); vai("painel"); } };
    })();
  }

  function sala(m, i, extra) { var f = feita(i), w = m.sala === "linha" ? 380 : 180; return '<svg viewBox="0 0 ' + w + ' 190" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + A.salas[m.sala](f) + '</svg>' + (extra || ""); }
  function xpBarra() { var x = xp(), n = nivel(x), a = NIVEIS[n][1], b = NIVEIS[n + 1] ? NIVEIS[n + 1][1] : null; return '<div class="xp"><i style="width:' + (b ? Math.round((x - a) / (b - a) * 100) : 100) + '%"></i></div><small>' + (b ? x + " XP. Faltam " + (b - x) + " para " + NIVEIS[n + 1][0] : x + " XP. Nível máximo!") + '</small>'; }

  function painel() {
    var i = atual(), m = i < 0 ? null : M[i], n = nivel(xp());
    tela(cab("Seu painel", fab.nome) + '<main class="larg tela"><section class="cracha"><div>' + PLAY.pino(i < 0 ? "feliz" : "normal") + '</div><div><small>Nível ' + (n + 1) + ' de 5</small><h2>' + NIVEIS[n][0] + '</h2>' + xpBarra() + '</div></section>' +
      (m ? '<section class="cham"><div class="sala off">' + sala(m, i) + '</div><div class="c"><h3>' + m.titulo + '</h3><p>' + m.historia + '</p><button class="b lar cheio" data-vai="missao-' + m.id + '">Atender chamado</button></div></section>' :
        '<section class="cham"><div class="sala">' + sala(M[4], 4) + '</div><div class="c"><h3>Fábrica de pé</h3><p>Todos os chamados resolvidos. Refaça as missões para chegar a 3 estrelas: os defeitos do motor e do painel mudam de lugar.</p><button class="b lar cheio" data-vai="fabrica">Escolher missão</button></div></section>') + '' + rodape() + '</main>' + menu("painel")); ligaSom();
  }

  function fabrica() {
    var a = atual(), qtd = M.filter(function (_, i) { return feita(i); }).length;
    var ord = [4, 2, 3, 0, 1];  // de cima para baixo: linha, robo+painel, motor+sensor
    tela(cab("Fábrica", qtd === M.length ? "Todas as salas acesas" : qtd + " de " + M.length + " salas acesas") + '<main class="larg tela" style="gap:0"><div class="telhado"><svg viewBox="0 0 600 54" preserveAspectRatio="none"><path d="M0 54V34l90-24v24l90-24v24l90-24v24h90V4h34v30h60V14h34v20h112v20z" fill="#071226"/></svg></div><div class="predio">' + ord.map(function (i) {
      var m = M[i], f = feita(i), l = livre(i), d = f ? G.m[m.id] : null;
      return '<button class="sala ' + (m.sala === "linha" ? "g " : "") + (f ? "feita" : l ? "agora off" : "off") + '" data-i="' + i + '" aria-label="Missão ' + (i + 1) + ', ' + m.titulo + (l ? "" : ", bloqueada") + '">' + sala(m, i, (f ? '<span class="est">' + ests(estrelas(d.pts)) + '</span>' : l ? '<span class="selo">CHAMADO</span>' : '') + '<span class="rot"><i>' + (l ? i + 1 : '<svg viewBox="0 0 24 24" width="17" fill="none" stroke="currentColor" stroke-width="3"><rect x="5" y="11" width="14" height="9" rx="2" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>') + '</i>' + m.curto + '</span>') + '</button>';
    }).join("") + '</div>' + rodape() + '</main>' + menu("fabrica")); ligaSom();
    app.querySelectorAll(".predio .sala").forEach(function (b) { b.onclick = function () { var i = +b.dataset.i; if (livre(i)) { som("bip"); vai("missao-" + M[i].id); } else { som("ruim"); aviso("Sala trancada. Resolva antes: " + M[i - 1].titulo); } }; });
    var alvo = app.querySelector('.sala[data-i="' + (acende !== null ? acende : a < 0 ? 4 : a) + '"]'); if (alvo) alvo.scrollIntoView({ block: "nearest" });
    if (acende !== null && alvo) { var el = alvo; el.animate && el.animate([{ filter: "brightness(.25)" }, { filter: "brightness(1.6)", offset: .15 }, { filter: "brightness(.3)", offset: .25 }, { filter: "brightness(1.7)", offset: .45 }, { filter: "none" }], { duration: 1100 }); setTimeout(function () { som("luz"); }, 100); acende = null; if (ac) setTimeout(function () { musica(); PLAY.musica.salas(qtd); }, 700); }
  }

  /* ---------- ranking ---------- */
  function tempo() { return M.reduce(function (s, m) { return s + (G.m[m.id] ? G.m[m.id].t || 900 : 0); }, 0); }
  function relog(s) { return Math.floor(s / 60) + ":" + ("0" + s % 60).slice(-2); }
  function limpo(t) { var d = document.createElement("i"); d.textContent = t; return d.innerHTML; }
  /** manda a pontuacao de quem ja entrou no ranking; se estiver sem internet, tenta na proxima vez */
  function sobePlacar() { if (!G.rk) return Promise.resolve(); G.rk.falta = 1; salva(); var r = G.rk; return PLAY.ranking.envia(r.id, r.nome, xp(), tempo()).then(function () { if (G.rk === r) { r.falta = 0; salva(); } }); }
  function ranking() {
    var x = xp();
    tela(cab("Ranking", "Fábrica MecaTech") + '<main class="larg tela"><section id="eu"></section><section id="lst" aria-live="polite"><p class="carrega">Buscando o placar...</p></section>' + rodape() + '</main>' + menu("ranking")); ligaSom();
    var eu = document.getElementById("eu"), lst = document.getElementById("lst");
    function meu(pos) {
      if (G.rk) {
        eu.innerHTML = '<div class="placa meu"><div>' + PLAY.pinoRosto(pos && pos <= 3 ? "feliz" : "normal") + '</div><div><b class="t">' + limpo(G.rk.nome) + '</b><p>' + x + ' XP em ' + relog(tempo()) + '</p></div>' + (pos ? '<strong>' + pos + 'º</strong>' : '') + '</div><button class="lk" id="sai">Sair do ranking</button>';
        document.getElementById("sai").onclick = function () { var b = this, id = G.rk.id; b.disabled = true; b.textContent = "Saindo..."; PLAY.ranking.sai(id).then(function () { G.rk = null; salva(); ranking(); aviso("Você saiu do ranking"); }, function () { b.disabled = false; b.textContent = "Sair do ranking"; aviso("Sem conexão. Tente de novo."); }); };
      } else if (!x) eu.innerHTML = '<div class="placa"><b class="t">Faça o primeiro conserto</b><p>Depois da primeira missão você já pode entrar no ranking.</p></div>';
      else {
        eu.innerHTML = '<div class="placa entra"><label class="t" for="ap">Seu nome no ranking</label><input id="ap" maxlength="16" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="Nome ou apelido"><p id="apm" role="alert" hidden></p><div class="lin"><button class="b" id="outro">Sortear apelido</button><button class="b lar" id="ent">Entrar com ' + x + ' XP</button></div><p>Todo mundo vê o nome, o XP e o tempo. Use só o primeiro nome ou um apelido.</p></div>';
        var ap = document.getElementById("ap"), apm = document.getElementById("apm"); ap.value = PLAY.ranking.doLab() || PLAY.ranking.apelido();   // ja vem preenchido: ninguem e obrigado a escrever
        function ruim(t) { apm.textContent = t; apm.hidden = false; som("ruim"); }
        ap.oninput = function () { apm.hidden = true; }; ap.onkeydown = function (e) { if (e.key === "Enter") document.getElementById("ent").click(); };
        document.getElementById("outro").onclick = function () { ap.value = PLAY.ranking.apelido(); apm.hidden = true; som("bip"); };
        document.getElementById("ent").onclick = function () {
          var b = this, n = PLAY.ranking.nome(ap.value); if (!n) { ruim(ap.value.trim().length < 2 ? "Escreva seu nome ou sorteie um apelido." : "Esse nome não dá. Use letras, até 4 números, sem palavrão."); return; }
          b.disabled = true; b.textContent = "Entrando..."; G.rk = { id: PLAY.ranking.codigo(), nome: n, falta: 1 };
          sobePlacar().then(function () { som("fim"); if (location.hash === "#ranking") ranking(); }, function (e) { G.rk = null; salva(); b.disabled = false; b.textContent = "Entrar com " + x + " XP"; ruim(e.message === "nome" ? "Esse nome não dá. Tente outro." : "Não consegui conectar. Tente de novo."); });
        };
      }
    }
    meu(0);
    function busca() {
      PLAY.ranking.lista().then(function (r) {
        if (!lst.isConnected) return; var l = r.lista || [], pos = 0;
        if (G.rk) l.forEach(function (j, i) { if (!pos && j.nome === G.rk.nome && j.xp === x) pos = i + 1; });
        if (G.rk) meu(pos);
        if (!l.length) { lst.innerHTML = '<div class="vaz">' + PLAY.pino("pensa") + '<h2>O pódio está vazio</h2><p>Quem entrar agora fica em primeiro.</p></div>'; return; }
        var pod = [1, 0, 2].map(function (i) { var j = l[i]; return '<li class="d' + (i + 1) + (pos === i + 1 ? " eu" : "") + '">' + (j ? (i === 0 ? '<div class="pin">' + PLAY.pinoRosto("feliz") + '</div>' : '') + '<b>' + limpo(j.nome) + '</b><small>' + (+j.xp) + ' XP</small><small>' + relog(+j.tempo) + '</small>' : '<b>Vaga aberta</b>') + '<i>' + (i + 1) + '</i></li>'; }).join("");
        lst.innerHTML = '<ol class="podio">' + pod + '</ol>' + (l.length > 3 ? '<ol class="placar">' + l.slice(3).map(function (j, i) { return '<li class="' + (pos === i + 4 ? "eu" : "") + '"><i>' + (i + 4) + '</i><b>' + limpo(j.nome) + '</b><span>' + (+j.xp) + ' XP</span><small>' + relog(+j.tempo) + '</small></li>'; }).join("") + '</ol>' : '') + '<p class="regra">Ganha quem tem mais XP. Empatou, ganha quem consertou em menos tempo.</p>';
      }, function () { if (lst.isConnected && PLAY.ranking.previa) { lst.innerHTML = '<div class="vaz">' + PLAY.pino("pensa") + '<h2>Aqui é só a prévia</h2><p>O ranking funciona quando o jogo está no site do MecaTech LAB.</p></div>'; } else if (lst.isConnected) { lst.innerHTML = '<div class="vaz"><h2>Sem sinal da fábrica</h2><p>O placar precisa de internet. Suas missões funcionam sem ela.</p><button class="b lar" id="dn">Tentar de novo</button></div>'; document.getElementById("dn").onclick = ranking; } });
    }
    if (G.rk && G.rk.falta) sobePlacar().then(busca, busca); else busca();
  }

  function evolucao() {
    var x = xp(), n = nivel(x), f = M.filter(function (_, i) { return feita(i); }).length, c = Object.keys(CONQ).filter(function (k) { return G.c[k]; }).length;
    tela(cab("Evolução", NIVEIS[n][0]) + '<main class="larg tela"><div class="nums"><div><b>' + x + '</b><small>XP</small></div><div><b>' + f + '/' + M.length + '</b><small>missões</small></div><div><b>' + c + '/' + Object.keys(CONQ).length + '</b><small>conquistas</small></div></div>' +
      '<section class="placa"><ol class="trilha">' + NIVEIS.map(function (k, i) { return '<li class="' + (i < n ? "ja" : i === n ? "ja at" : "") + '"><i>' + (i + 1) + '</i><b>' + k[0] + '</b><span>' + k[1] + ' XP</span></li>'; }).join("") + '</ol></section><section><h2 style="font-size:23px;margin-bottom:10px">Conquistas</h2><div class="conq">' + Object.keys(CONQ).map(function (k) { var q = CONQ[k]; return '<div class="' + (G.c[k] ? "on" : "") + '">' + A.medalha[q[2]] + '<b>' + q[0] + '</b><small>' + q[1] + '</small></div>'; }).join("") + '</div></section><button class="b" id="zera">Apagar meu progresso</button>' + rodape() + '</main>' + menu("evolucao")); ligaSom();
    var z = document.getElementById("zera"), conf = false; z.onclick = function () { if (!conf) { conf = true; z.textContent = "Toque de novo para apagar tudo"; z.classList.add("al"); setTimeout(function () { conf = false; z.textContent = "Apagar meu progresso"; z.classList.remove("al"); }, 4000); return; } if (G.rk) PLAY.ranking.sai(G.rk.id).catch(function () {}); G = { m: {}, c: {}, som: G.som, mus: G.mus, hist: false, rk: null }; salva(); vai("inicio"); };
  }

  /* ---------- missao ---------- */
  function missao(id) {
    var i = M.findIndex(function (m) { return m.id === id; }); if (i < 0 || !livre(i)) { vai("fabrica"); return; }
    var m = M[i], viva = true, erros = 0, dicas = 0, marcas = {}, acabou = false, relogs = [], ini = 0, fora = 0, saiu = 0;
    tela('<div class="mis"><header class="cab"><button class="b ico" id="volta" aria-label="Voltar para a fábrica"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button><div class="nm"><b>' + m.titulo + '</b><small id="pts">100 pontos</small></div>' + iconeSom() + '<button class="b am" id="dica" style="min-height:48px;padding:8px 16px">Dica</button></header><div class="fala" id="fala" role="status" aria-live="polite"><div id="cara">' + PLAY.pinoRosto("normal") + '</div><p id="ft"></p></div><div class="area"><div class="palco"></div><div class="ctl"></div></div></div>');
    // o tempo da missao so corre com o jogo na tela
    function pausa() { if (document.hidden) saiu = Date.now(); else if (saiu) { fora += Date.now() - saiu; saiu = 0; } }
    document.addEventListener("visibilitychange", pausa);
    var fala = document.getElementById("fala"), ft = document.getElementById("ft"), cara = document.getElementById("cara");
    function pts() { return Math.max(40, 100 - erros * 15 - dicas * 10); }
    function mostra() { document.getElementById("pts").textContent = pts() + " pontos"; }
    function diz(t, h, cl) { if (!viva) return; ft.textContent = t; cara.innerHTML = PLAY.pinoRosto(h || "normal"); fala.className = "fala " + (cl || ""); }
    var ctx = {
      palco: app.querySelector(".palco"), ctl: app.querySelector(".ctl"), som: som,
      fala: function (t, h) { diz(t, h); },
      bom: function (t) { diz(t, "feliz", "bom"); som("bom"); },
      erro: function (t) { if (acabou) return; erros++; mostra(); diz(t, "alerta", "ruim"); som("ruim"); treme(60); },
      marca: function (k) { marcas[k] = 1; }, vivo: function () { return viva; },
      espera: function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); },
      cada: function (ms, f) { relogs.push(setInterval(f, ms)); },
      quadro: function (f) { requestAnimationFrame(function q(t) { if (viva && f(t)) requestAnimationFrame(q); }); },
      /** garante que um controle aberto agora apareca na tela pequena */
      ve: function (el) { setTimeout(function () { if (!viva || !el || !el.isConnected) return; var r = el.getBoundingClientRect(), f = r.bottom + 14 - innerHeight; if (f > 0) window.scrollBy({ top: Math.min(f, r.top - 8), behavior: "smooth" }); }, 30); },
      rola: function (el) { var r = el.getBoundingClientRect(); if (r.top < 0) window.scrollTo({ top: 0, behavior: "smooth" }); },
      /** arrastar com dedo ou mouse. Movimento curto conta como toque. */
      arrasta: function (el, o) {
        el.addEventListener("pointerdown", function (e) {
          if (e.button) return; var x = e.clientX, y = e.clientY, moveu = false, pid = e.pointerId;
          function mv(v) { if (v.pointerId !== pid) return; if (!moveu && Math.hypot(v.clientX - x, v.clientY - y) < 9) return; moveu = true; v.preventDefault(); o.move && o.move(v); }
          function up(v) { if (v.pointerId !== pid) return; tira(); if (moveu) o.fim && o.fim(v); else if (v.type === "pointerup") o.toque && o.toque(v); }
          function tira() { removeEventListener("pointermove", mv); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); }
          addEventListener("pointermove", mv, { passive: false }); addEventListener("pointerup", up); addEventListener("pointercancel", up);
        });
      },
      vence: function () { if (acabou) return; acabou = true; var seg = Math.max(1, Math.min(3600, Math.round((Date.now() - (ini || Date.now()) - fora) / 1000))); setTimeout(function () { if (viva) resultado(m, i, pts(), erros, dicas, marcas, seg); }, 1900); }
    };
    // teclado: Enter e espaco valem como clique nos desenhos
    ctx.palco.addEventListener("keydown", function (e) { if ((e.key === "Enter" || e.key === " ") && e.target.onclick) { e.preventDefault(); e.target.onclick(e); } });
    document.getElementById("volta").onclick = function () { vai("fabrica"); };
    document.getElementById("dica").onclick = function () { if (acabou) return; var k = Math.min(dicas, m.dicas.length - 1); if (dicas < m.dicas.length) dicas++; mostra(); diz(m.dicas[k], "pensa"); som("bip"); if (dicas >= m.dicas.length) this.textContent = "Rever dica"; window.scrollTo({ top: 0, behavior: "smooth" }); };
    ligaSom(); PLAY.musica.emMissao(true); diz(m.objetivo, "normal"); m.montar(ctx); PLAY._ctx = ctx;
    var fo = document.createElement("div"); fo.className = "folha"; fo.innerHTML = '<div role="dialog" aria-modal="true" aria-labelledby="fh"><div class="pt"><div>' + PLAY.pinoRosto(i === 3 ? "alerta" : "pensa") + '</div><h2 id="fh">' + m.titulo + '</h2></div><p>' + m.historia + '</p><dl><dt>Sua missão</dt><dd>' + m.objetivo + '</dd><dt>Você tem</dt><dd>' + m.ferramentas + '</dd></dl><button class="b lar cheio">Vamos lá</button></div>';
    app.appendChild(fo); var bt = fo.querySelector("button"); bt.onclick = function () { ini = Date.now(); fora = 0; som("clac"); fo.remove(); }; bt.focus({ preventScroll: true });
    saida = function () { viva = false; PLAY.musica.emMissao(false); relogs.forEach(clearInterval); document.removeEventListener("visibilitychange", pausa); var ft = document.querySelector(".fant"); if (ft) ft.remove(); };
  }

  function resultado(m, i, p, erros, dicas, marcas, seg) {
    var antes = xp(), nA = nivel(antes), g = Math.round(m.xp * p / 100), v = G.m[m.id], primeira = !v, novas = [];
    if (!v || g > v.xp) G.m[m.id] = { pts: p, xp: g, t: seg }; else if (g === v.xp && seg < (v.t || 9999)) v.t = seg;
    var x = xp(), nD = nivel(x);
    function ganha(k, c) { if (c && !G.c[k]) { G.c[k] = 1; novas.push(k); } }
    ganha("primeiro", true); ganha("sozinho", dicas === 0); ganha("cem", p === 100); ganha("seguro", m.id === "motor" && !marcas.choque); ganha("meio", marcas.meio && !dicas); ganha("cod", marcas.cod);
    ganha("fabrica", atual() < 0); ganha("estrelas", M.every(function (q) { return G.m[q.id] && estrelas(G.m[q.id].pts) === 3; })); salva();
    if (primeira) acende = i; var px = M[i + 1], n = estrelas(p), tudo = primeira && atual() < 0;
    tela('<div class="res">' + ests(n) + '<h1>' + (tudo ? "A fábrica voltou!" : n === 3 ? "Serviço limpo!" : n === 2 ? "Máquina rodando!" : "Resolvido, no sufoco!") + '</h1>' + PLAY.pino("feliz") + '</div><main class="larg tela">' +
      (nD > nA ? '<div class="sobeniv">Subiu de nível<b>' + NIVEIS[nD][0] + '</b></div>' : '') +
      '<div class="conta"><div><span>Pontuação</span><b>' + p + ' de 100</b></div><div><span>Tentativas erradas</span><b>' + erros + '</b></div><div><span>Dicas usadas</span><b>' + dicas + '</b></div><div><span>Tempo</span><b>' + relog(seg) + '</b></div><div><span>XP ganho</span><b>+' + (x - antes) + '</b></div></div>' + (!primeira && x === antes ? '<p style="color:var(--mut)">Seu melhor resultado aqui continua valendo. Só ganha XP quem supera a própria marca.</p>' : '') +
      (novas.length ? '<div class="conq">' + novas.map(function (k) { return '<div class="on">' + A.medalha[CONQ[k][2]] + '<b>' + CONQ[k][0] + '</b><small>Conquista nova</small></div>'; }).join("") + '</div>' : '') +
      '<section class="expl"><h2>O que rolou aqui</h2>' + m.aprendeu.map(function (t) { return '<p>' + t + '</p>'; }).join("") + '<p>Quer ir mais fundo? <a href="' + m.lab.url + '" target="_blank" rel="noopener">' + m.lab.nome + '</a>, grátis no MecaTech LAB.</p></section>' +
      '<div class="lin"><button class="b lar" data-vai="fabrica">' + (primeira ? "Acender a sala" : "Voltar para a fábrica") + '</button><button class="b" id="dnv">Jogar de novo</button><button class="b" data-vai="ranking">' + (G.rk ? "Ver o ranking" : "Entrar no ranking") + '</button></div></main>'); sobePlacar().catch(function () {});
    document.getElementById("dnv").onclick = function () { acende = null; missao(m.id); }; som("fim"); if (nD > nA) treme([40, 60, 40]);
  }

  /* ---------- rotas (o botao voltar do celular funciona) ---------- */
  function rota() { var h = location.hash.slice(1); if (h.indexOf("missao-") === 0) missao(h.slice(7)); else ({ historia: historia, painel: painel, fabrica: fabrica, ranking: ranking, evolucao: evolucao })[h] ? ({ historia: historia, painel: painel, fabrica: fabrica, ranking: ranking, evolucao: evolucao })[h]() : inicio(); }
  addEventListener("hashchange", rota); rota();
})();
