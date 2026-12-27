/* MECATECH PLAY - missions.js
   Cada fabrica tem uma lista de missoes. Para criar uma missao nova, copie o formato:
   { id, titulo, curto, sala, xp, historia, objetivo, ferramentas, dicas:[...], aprendeu:[...], lab:{nome,url}, montar(ctx) }
   ctx.palco  -> onde vai o desenho      ctx.ctl   -> onde vao os controles
   ctx.fala(texto, humor)                ctx.bom(texto)
   ctx.erro(texto)  -> tira pontos       ctx.vence() -> termina a missao
   ctx.som(nome)    ctx.espera(ms)       ctx.marca(nome) -> anota algo para as conquistas        */
window.PLAY = window.PLAY || {};
(function () {
  var A = PLAY.arte, N = "#071226", S = ' stroke="' + N + '" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
  var LAB = "https://mecatechexploralab.github.io/mecatech-lab/laboratorios/";
  function sorteia(l) { return l[Math.floor(Math.random() * l.length)]; }
  function $(r, s) { return r.querySelector(s); }
  function $$(r, s) { return [].slice.call(r.querySelectorAll(s)); }
  function txt(x, y, t, tam, cor, anc) { return '<text x="' + x + '" y="' + y + '" font-family="Chakra,sans-serif" font-weight="700" font-size="' + (tam || 15) + '" fill="' + (cor || "#EAF6FF") + '" text-anchor="' + (anc || "middle") + '">' + t + '</text>'; }
  /** ponto do toque em coordenadas do desenho */
  function ponto(svg, e) { var p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
  function perto(p, lista, raio) { var m = null, d = raio; lista.forEach(function (q) { var k = Math.hypot(q.x - p.x, q.y - p.y); if (k < d) { d = k; m = q; } }); return m; }

  /* =============== 01  O MOTOR NAO LIGA =============== */
  function missaoMotor(ctx) {
    var pecas = [
      { id: "disj", nome: "Disjuntor", x: 180, y: 78, oque: "Desarma sozinho quando a corrente passa do limite." },
      { id: "fus", nome: "Fusível", x: 290, y: 150, oque: "Tem um fio fino por dentro. Se queima, abre o circuito." },
      { id: "emer", nome: "Emergência", x: 200, y: 222, oque: "Botão vermelho que corta tudo quando alguém aperta." },
      { id: "chave", nome: "Chave liga", x: 72, y: 222, oque: "Fecha o contato e deixa a corrente passar para o motor." },
      { id: "motor", nome: "Motor", x: 150, y: 346, oque: "Vira energia elétrica em giro. Se a bobina abre, ele não anda." }];
    var pts = [{ n: 1, x: 118, y: 78 }, { n: 2, x: 290, y: 88 }, { n: 3, x: 270, y: 222 }, { n: 4, x: 136, y: 222 }, { n: 5, x: 44, y: 330 }];
    var ruim = Math.floor(Math.random() * 5), energia = true, medidas = {}, nMed = 0, sel = null, trocada = false, fim = false;
    var desenho = {
      disj: '<rect x="-26" y="-34" width="52" height="68" rx="6" fill="#EAF6FF"' + S + '/><rect x="-11" y="-16" width="22" height="26" rx="3" fill="#33435E"' + S + '/><rect x="-8" y="-13" width="16" height="11" rx="2" fill="#3FD98B"/>',
      fus: '<rect x="-20" y="-34" width="40" height="68" rx="8" fill="#9DB4D0"' + S + '/><rect x="-11" y="-20" width="22" height="40" rx="6" fill="#EAF6FF"' + S + '/><path d="M0-18v36" stroke="#6C88AB" stroke-width="3"/>',
      emer: '<rect x="-32" y="-32" width="64" height="64" rx="8" fill="#FFD23F"' + S + '/><circle r="22" fill="#FF5C5C"' + S + '/><path d="M-9-9a13 13 0 0 1 18 0" fill="none" stroke="#FFC2C2" stroke-width="4" stroke-linecap="round"/>',
      chave: '<rect x="-30" y="-32" width="60" height="64" rx="8" fill="#9DB4D0"' + S + '/><circle r="19" fill="#33435E"' + S + '/><path d="M0 4L9-15" stroke="#FFD23F" stroke-width="8" stroke-linecap="round"/>',
      motor: '<g transform="translate(-62 -44) scale(.92)" id="mot">' + A.motor(0, 0, false) + '</g>'
    };
    ctx.palco.innerHTML = '<svg viewBox="0 0 360 408"><rect x="6" y="6" width="348" height="396" rx="14" fill="#B8C9DE"' + S + '/><rect x="18" y="18" width="324" height="372" rx="8" fill="#DCE7F3" stroke="#8FA6C4" stroke-width="3"/>' +
      '<path d="M22 78h316M22 222h316" stroke="#A7BAD2" stroke-width="13"/>' +
      '<g fill="none" stroke="' + N + '" stroke-width="12" stroke-linejoin="round"><path d="M60 78H290V222H44V346H100"/><path d="M200 380H26V78H50"/></g><g fill="none" stroke-width="6" stroke-linejoin="round"><path d="M60 78H290V222H44V346H100" stroke="#FF5C5C"/><path d="M200 380H26V78H50" stroke="#1E9BFF"/></g>' +
      '<g transform="translate(62 78)"><rect x="-30" y="-38" width="60" height="76" rx="7" fill="#21508F"' + S + '/>' + txt(0, -8, "FONTE", 14) + txt(0, 14, "24 V", 18, "#FFD23F") + '<circle id="led" cx="0" cy="26" r="5" fill="#3FD98B"/></g>' +
      pecas.map(function (p, i) { return '<g class="alvo peca" data-i="' + i + '" transform="translate(' + p.x + ' ' + p.y + ')" tabindex="0" role="button" aria-label="' + p.nome + '">' + '<g class="cor">' + desenho[p.id] + '</g>' + (p.id === "motor" ? "" : p.id === "fus" ? txt(-52, 5, p.nome, 15, N) : txt(p.id === "chave" ? 20 : 0, 52, p.nome, 15, N)) + '</g>'; }).join("") + txt(256, 334, "Motor", 16, N) +
      pts.map(function (p) { return '<g class="alvo pt" data-n="' + p.n + '" tabindex="0" role="button" aria-label="Ponto de medição ' + p.n + '"><circle cx="' + p.x + '" cy="' + p.y + '" r="25" fill="transparent"/><circle cx="' + p.x + '" cy="' + p.y + '" r="14" fill="#FFD23F"' + S + '/>' + txt(p.x, p.y + 5.5, p.n, 16, N) + '</g>'; }).join("") +
      '<g id="sonda" class="pega" transform="translate(316 312)"><circle r="34" cy="16" fill="transparent"/><path d="M0 0l5 14v44h-10V14z" fill="#FF5C5C"' + S + '/><path d="M0-14V2" stroke="#33435E" stroke-width="5" stroke-linecap="round"/></g></svg>';
    var svg = $(ctx.palco, "svg"), sonda = $(svg, "#sonda");
    ctx.ctl.innerHTML = '<div class="multi"><div class="lcd" id="lcd">-- V</div><div><b class="t">Multímetro</b><small id="onde">Ponta preta no 0 V</small></div></div><div class="placa" id="info"><b class="t">Arraste a ponta vermelha até um ponto amarelo</b><p>Ou só toque no ponto. Toque numa peça para trocar.</p></div><div class="lin"><button class="b am" id="en"></button><button class="b lar" id="tr" disabled>Trocar peça</button></div>';
    var lcd = $(ctx.ctl, "#lcd"), info = $(ctx.ctl, "#info"), en = $(ctx.ctl, "#en"), tr = $(ctx.ctl, "#tr");
    function pintaEn() { en.textContent = energia ? "Desligar energia" : "Ligar energia"; $(svg, "#led").setAttribute("fill", energia ? "#3FD98B" : "#33435E"); }
    pintaEn();
    function mede(p) {
      sonda.setAttribute("transform", "translate(" + p.x + " " + (p.y + 14) + ")");
      if (!energia) { lcd.textContent = "0,0 V"; ctx.fala("Com a energia desligada tudo dá zero. Ligue para medir.", "pensa"); ctx.som("bip"); return; }
      var v = (trocada || p.n <= ruim + 1) ? 24 : 0;
      if (!medidas[p.n]) { medidas[p.n] = 1; nMed++; }
      lcd.textContent = v ? "24,0 V" : "0,0 V"; $(ctx.ctl, "#onde").textContent = "Ponto " + p.n;
      ctx.som(v ? "bom" : "bip");
      ctx.fala(v ? "Ponto " + p.n + ": 24 volts. Até aqui a energia chega." : "Ponto " + p.n + ": zero! A energia morreu antes daqui.", v ? "normal" : "alerta");
    }
    $$(svg, ".pt").forEach(function (g) { g.onclick = function () { mede(pts[+g.dataset.n - 1]); }; });
    ctx.arrasta(sonda, { move: function (e) { var p = ponto(svg, e); sonda.setAttribute("transform", "translate(" + p.x + " " + (p.y - 30) + ")"); }, fim: function (e) { var p = ponto(svg, e), q = perto({ x: p.x, y: p.y - 44 }, pts, 40) || perto(p, pts, 34); if (q) mede(q); } });
    $$(svg, ".peca").forEach(function (g) {
      g.onclick = function () {
        if (fim) return; sel = +g.dataset.i; var p = pecas[sel];
        $$(svg, ".peca .cor").forEach(function (c, i) { c.setAttribute("opacity", i === sel ? 1 : .55); });
        info.innerHTML = '<b class="t">' + p.nome + '</b><p>' + p.oque + '</p>'; tr.disabled = false; tr.textContent = "Trocar " + p.nome.toLowerCase(); ctx.som("bip"); ctx.ve(tr);
      };
    });
    en.onclick = function () {
      energia = !energia; pintaEn(); ctx.som("clac"); lcd.textContent = "-- V";
      if (energia && trocada && !fim) { fim = true; tr.disabled = en.disabled = true; $$(svg, ".peca .cor").forEach(function (c) { c.setAttribute("opacity", 1); }); $(svg, "#mot").innerHTML = A.motor(0, 0, true); if (nMed <= 3) ctx.marca("meio"); ctx.som("motor"); ctx.bom("Girou! O circuito fechou de novo."); ctx.vence(); }
      else ctx.fala(energia ? "Energia ligada. Dá para medir." : "Energia desligada. Agora dá para trocar peça sem levar choque.", "normal");
    };
    tr.onclick = function () {
      if (sel === null || fim) return;
      if (energia) { ctx.erro("Epa! Trocar peça com o painel energizado, nunca. Desligue primeiro."); ctx.marca("choque"); return; }
      if (sel === ruim) { trocada = true; tr.disabled = true; ctx.som("clac"); ctx.bom(pecas[sel].nome + " novo no lugar. O velho estava aberto por dentro. Ligue a energia!"); }
      else ctx.erro("Testei " + (pecas[sel].id === "chave" ? "a chave velha" : pecas[sel].id === "emer" ? "o botão velho" : "o " + pecas[sel].nome.toLowerCase() + " velho") + " na bancada: está bom. O defeito é outro.");
    };
    ctx.solucao = function () { return { ruim: ruim }; };
  }

  /* =============== 02  SENSOR FANTASMA =============== */
  function missaoSensor(ctx) {
    var tipos = {
      indutivo: { nome: "Indutivo", oque: "Só enxerga metal, e bem de perto: poucos milímetros. Não liga para óleo nem sujeira." },
      capacitivo: { nome: "Capacitivo", oque: "Enxerga quase tudo de perto, até líquido através de plástico. Mas também acusa respingo." },
      optico: { nome: "Óptico", oque: "Usa luz. Enxerga longe e qualquer material, mas precisa da lente limpa e do caminho livre." }
    };
    var est = [
      { nome: "Engrenagens de aço", ini: "optico", certo: "indutivo", pede: "Peça de aço passando a 3 mm, com fluido de corte espirrando o tempo todo.",
        r: { optico: [3, 0, "O fluido sujou a lente. O sensor ficou cego e a peça passou batido."], capacitivo: [3, 8, "Passaram 3 peças e ele contou 8: cada respingo virou uma peça fantasma."], indutivo: [3, 3, "Aço bem perto e fluido em volta: o indutivo só reage ao metal. Contagem certa."] } },
      { nome: "Caixas de papelão", ini: "indutivo", certo: "optico", pede: "Caixa de papelão passando a 30 cm do sensor. Lugar limpo e seco.",
        r: { indutivo: [3, 0, "Papelão não é metal. Para o indutivo, a caixa nem existe."], capacitivo: [3, 0, "Ele até sente papelão, mas só encostadinho. A 30 cm não chega."], optico: [3, 3, "A luz alcança 30 cm e a caixa interrompe o feixe. Contagem certa."] } },
      { nome: "Tanque de fluido", ini: "optico", certo: "capacitivo", pede: "Avisar quando o fluido chega na marca, sem furar o tanque de plástico opaco.",
        r: { optico: [1, 0, "A luz não atravessa o plástico opaco. Ele só vê a parede."], indutivo: [1, 0, "Nem plástico nem fluido são metal. Nada feito."], capacitivo: [1, 1, "Encostado por fora, ele sente o líquido através da parede. Nível detectado."] } }];
    var k = 0, atual = est[0].ini, testou = false, rodando = false, trocou = false;
    function cena(modo) {  // modo: parado | anda
      var e = est[k], s = '<svg viewBox="0 0 360 270"><rect width="360" height="270" fill="#A9D6F8"/><path d="M0 70h360M0 140h360M70 0v70M210 0v70M140 70v70M290 70v70" stroke="#93C4EC" stroke-width="4"/><rect y="212" width="360" height="58" fill="#7C98BC"/>';
      var led = '<circle id="led" cx="0" cy="-22" r="8" fill="#33435E"' + S + '/>';
      if (k < 2) {
        s += A.esteira(-10, 184, 380, modo === "anda") + '<g id="fila">';
        [0, 1, 2].forEach(function (i) { s += k === 0 ? A.engrenagem(-40 - i * 110, 160, 19) : A.caixa(-70 - i * 110, 141, 52); });
        s += '</g>';
      } else s += '<rect x="150" y="56" width="150" height="158" rx="12" fill="#F4F8FC"' + S + '/><clipPath id="cl"><rect x="156" y="62" width="138" height="146" rx="8"/></clipPath><g clip-path="url(#cl)"><rect id="liq" x="150" y="190" width="150" height="150" fill="#35C2FF" opacity=".8"/></g><path d="M292 112h24" stroke="#FF8A1F" stroke-width="5"/>' + txt(334, 117, "marca", 14, N) + '<path d="M225 56V26h-40" fill="none" stroke="' + N + '" stroke-width="15"/><path d="M225 56V26h-40" fill="none" stroke="#9DB4D0" stroke-width="7"/>';
      var px = k === 2 ? 88 : 180, py = k === 0 ? 106 : k === 1 ? 62 : 112;
      if (k === 0) s += '<g fill="#7FE0FF" stroke="' + N + '" stroke-width="2.500">' + [[150, 118], [214, 126], [132, 150], [228, 150], [205, 104]].map(function (p) { return '<path class="pisca" d="M' + p[0] + ' ' + p[1] + 'q8 10 0 14q-8-4 0-14z"/>'; }).join("") + '</g>';
      if (k === 1) s += '<path d="M260 82v56M252 82h16M252 138h16" stroke="#0B1F45" stroke-width="3.500"/>' + txt(292, 115, "30 cm", 16, N);
      s += '<g class="alvo" id="sup" transform="translate(' + px + ' ' + py + ')"><rect x="-48" y="-48" width="96" height="92" fill="transparent"/>' + (k === 2 ? '<path d="M-60 100V0h26" fill="none" stroke="' + N + '" stroke-width="12"/><path d="M-60 100V0h26" fill="none" stroke="#9DB4D0" stroke-width="5"/>' : '<path d="M0-' + py + 'v' + (py - 34) + '" stroke="' + N + '" stroke-width="14"/><path d="M0-' + py + 'v' + (py - 34) + '" stroke="#9DB4D0" stroke-width="6"/>');
      s += '<g transform="' + (k === 2 ? 'translate(-24 -25)' : 'rotate(90) translate(-31 -25)') + '">' + A.sensor(atual) + '</g><g transform="translate(' + (k === 2 ? "0 -14" : "36 6") + ')">' + led + '</g></g>';
      s += (atual === "optico" && k < 2 ? '<path id="feixe" d="M180 ' + (py + 28) + 'V182" stroke="#FF5C5C" stroke-width="4" stroke-dasharray="7 6" opacity="' + (k === 0 ? .3 : .9) + '"/>' : '') + '</svg>';
      ctx.palco.innerHTML = s;
    }
    function ctl() {
      var e = est[k];
      ctx.ctl.innerHTML = '<div class="placa"><b class="t">Posto ' + (k + 1) + ' de 3: ' + e.nome + '</b><p>' + e.pede + '</p></div><div class="cartas">' + Object.keys(tipos).map(function (t) { return '<button class="carta' + (t === atual ? " on" : "") + '" data-t="' + t + '"><svg viewBox="0 0 62 50">' + A.sensor(t) + '</svg>' + tipos[t].nome + '</button>'; }).join("") + '</div><div class="placa" id="info"><b class="t">No suporte: ' + tipos[atual].nome.toLowerCase() + '</b><p>' + tipos[atual].oque + '</p></div><button class="b lar cheio" id="go">Testar o posto</button>';
      $$(ctx.ctl, ".carta").forEach(function (c) {
        var fant = null;
        ctx.arrasta(c, {
          move: function (ev) { if (!fant) { fant = document.createElement("div"); fant.className = "fant"; fant.innerHTML = '<svg viewBox="0 0 62 50" width="92" height="74">' + A.sensor(c.dataset.t) + '</svg>'; document.body.appendChild(fant); } fant.style.left = ev.clientX + "px"; fant.style.top = ev.clientY + "px"; },
          fim: function (ev) { if (fant) { fant.remove(); fant = null; var r = ctx.palco.getBoundingClientRect(); if (ev.clientY < r.bottom && ev.clientY > r.top && ev.clientX > r.left && ev.clientX < r.right) poe(c.dataset.t); } },
          toque: function () { poe(c.dataset.t); }
        });
        c.onkeydown = function (e2) { if (e2.key === "Enter" || e2.key === " ") { e2.preventDefault(); poe(c.dataset.t); } };
      });
      $(ctx.ctl, "#go").onclick = testa;
    }
    function poe(t) { if (rodando) return; if (t !== atual) trocou = true; atual = t; ctx.som("clac"); cena(); ctl(); }
    function testa() {
      if (rodando) return; rodando = true; $(ctx.ctl, "#go").disabled = true; cena("anda"); ctx.rola(ctx.palco);
      var r = est[k].r[atual], ok = atual === est[k].certo, led = $(ctx.palco, "#led"), fila = $(ctx.palco, "#fila"), liq = $(ctx.palco, "#liq"), t0 = null, cont = 0, dur = 2900;
      ctx.fala("Testando com o sensor " + tipos[atual].nome.toLowerCase() + "...", "pensa"); ctx.som("motor");
      ctx.quadro(function (t) {
        if (t0 === null) t0 = t; var p = Math.min(1, (t - t0) / dur), on = false;
        if (fila) { var dx = p * 520; fila.setAttribute("transform", "translate(" + dx + " 0)"); for (var i = 0; i < 3; i++) { var cx = -40 - i * 110 + dx; if (Math.abs(cx - 180) < 26) on = ok; } if (atual === "capacitivo" && k === 0) on = Math.floor(p * 17) % 2 === 1; }
        if (liq) { liq.setAttribute("y", 190 - p * 84); on = ok && p > .9; }
        led.setAttribute("fill", on ? "#3FD98B" : "#33435E"); var f = $(ctx.palco, "#feixe"); if (f && k === 1) f.setAttribute("d", "M180 90V" + (on ? 141 : 182));
        if (p < 1) return true;
        rodando = false; if (liq) led.setAttribute("fill", ok ? "#3FD98B" : "#33435E");
        var res = k < 2 ? " Passaram " + r[0] + ", contou " + r[1] + "." : "";
        if (ok) {
          if (k < 2) { ctx.bom(r[2]); $(ctx.ctl, "#go").outerHTML = '<button class="b ok cheio" id="px">Próximo posto</button>'; $(ctx.ctl, "#px").onclick = function () { k++; atual = est[k].ini; trocou = false; cena(); ctl(); ctx.fala("Outro posto, outra peça. O sensor que está aí serve? Teste para ver.", "normal"); }; }
          else { ctx.bom(r[2]); ctx.vence(); }
        } else { $(ctx.ctl, "#go").disabled = false; if (trocou) ctx.erro(r[2]); else { ctx.fala(r[2] + " Troque o sensor.", "alerta"); ctx.som("ruim"); } trocou = false; }
        return false;
      });
    }
    cena(); ctl();
    ctx.solucao = function () { return { certo: est.map(function (e) { return e.certo; }) }; };
  }

  /* =============== 03  ROBO DESCONTROLADO =============== */
  function missaoRobo(ctx) {
    var ic = function (p) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>'; };
    var B = {
      peca: ["Ir até a peça", ic('<path d="M20 12H4M10 6l-6 6 6 6"/>')], caixa: ["Ir até a caixa", ic('<path d="M4 12h16M14 6l6 6-6 6"/>')],
      desce: ["Descer", ic('<path d="M12 4v16M6 14l6 6 6-6"/>')], sobe: ["Subir", ic('<path d="M12 20V4M6 10l6-6 6 6"/>')],
      fecha: ["Fechar garra", ic('<path d="M5 4v6l5 4v6M19 4v6l-5 4v6"/>')], abre: ["Abrir garra", ic('<path d="M8 4v6l-4 4v6M16 4v6l4 4v6"/>')],
      espera: ["Esperar sensor", ic('<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3 2"/>')], repete: ["Repetir 2 vezes", ic('<path d="M5 11a7 7 0 0 1 13-3M19 13a7 7 0 0 1-13 3M18 3v5h-5M6 21v-5h5"/>')]
    };
    var fase = 1, prog = ["peca", "fecha", "desce", "caixa", "sobe", "abre", "sobe"], sel = -1, rodando = false, mexeu = false, tent = 0;
    var X = { casa: 180, peca: 72, caixa: 288 }, Z = [92, 142], st;
    function zera() { st = { x: "casa", z: 0, px: 180, pz: 92, garra: 1, mao: false, na: fase === 1 ? 1 : 0, feitas: 0, ox: fase === 1 ? 72 : -50, queda: null }; }
    function cena() {
      ctx.palco.innerHTML = '<svg viewBox="0 0 360 262"><rect width="360" height="262" fill="#A9D6F8"/><path d="M0 66h360M0 132h360M80 0v66M250 0v66M160 66v66" stroke="#93C4EC" stroke-width="4"/><rect y="222" width="360" height="40" fill="#7C98BC"/>' +
        A.esteira(-20, 192, 136, false) + '<g id="p2"></g><rect x="106" y="176" width="9" height="18" fill="#FF5C5C"' + S + '/><circle id="led" cx="110" cy="170" r="7" fill="#33435E"' + S + '/>' +
        '<g id="dentro"></g><path d="M252 178v36h72v-36" fill="none" stroke="' + N + '" stroke-width="13" stroke-linejoin="round"/><path d="M252 178v36h72v-36" fill="none" stroke="#1E9BFF" stroke-width="6" stroke-linejoin="round"/>' + txt(288, 246, "caixa", 15, N) + txt(52, 246, "esteira", 15, N) +
        '<g id="rob"></g><path d="M146 222q0-34 34-34t34 34z" fill="#1E9BFF"' + S + '/></svg>'; pinta();
    }
    function pinta() {
      var sx = 180, sy = 186, dx = st.px - sx, dy = st.pz - sy, L = 86, d = Math.min(Math.hypot(dx, dy), 2 * L - 1), a = Math.atan2(dy, dx), b = Math.acos(d / (2 * L)), lado = dx > 0 ? -1 : 1;
      if (Math.abs(dx) < 2) lado = 1; var ex = sx + L * Math.cos(a + b * lado), ey = sy + L * Math.sin(a + b * lado); if (ey > sy) { ex = sx + L * Math.cos(a - b * lado); ey = sy + L * Math.sin(a - b * lado); }
      var g = st.garra ? 17 : 11, p = 'M' + sx + ' ' + sy + 'L' + ex + ' ' + ey + 'L' + st.px + ' ' + st.pz, q = 'M' + (st.px - g) + ' ' + (st.pz + 34) + 'v-18h' + 2 * g + 'v18M' + st.px + ' ' + st.pz + 'v16';
      $(ctx.palco, "#rob").innerHTML = (st.mao ? A.caixa(st.px - 11, st.pz + 24, 22) : "") + '<g fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="' + q + '" stroke="' + N + '" stroke-width="12"/><path d="' + q + '" stroke="#B8C9DE" stroke-width="5"/><path d="' + p + '" stroke="' + N + '" stroke-width="25"/><path d="' + p + '" stroke="#FF8A1F" stroke-width="16"/></g><circle cx="' + ex + '" cy="' + ey + '" r="8" fill="#EAF6FF"' + S + '/><circle cx="' + st.px + '" cy="' + st.pz + '" r="7" fill="#FFD23F"' + S + '/>';
      $(ctx.palco, "#p2").innerHTML = (st.na ? A.caixa(st.ox - 11, 174, 22) : "") + (st.queda ? '<g transform="rotate(24 ' + st.queda + ' 210)">' + A.caixa(st.queda - 11, 204, 22) + '</g>' : "");
      $(ctx.palco, "#led").setAttribute("fill", st.na && st.ox > 65 ? "#3FD98B" : "#33435E");
      var h = ""; for (var i = 0; i < st.feitas; i++) h += A.caixa(262 + i * 28, 190, 22); $(ctx.palco, "#dentro").innerHTML = h;
    }
    function lista() {
      var b = ["peca", "caixa", "desce", "sobe", "fecha", "abre"].concat(fase === 2 ? ["espera", "repete"] : []);
      ctx.ctl.innerHTML = '<div class="rotu">Memória do robô: arraste para mudar a ordem</div><ol class="prog">' + (prog.length ? prog.map(function (p, i) { return '<li data-i="' + i + '" tabindex="0" class="' + (i === sel ? "sel" : "") + '"><i>' + (i + 1) + '</i>' + B[p][1] + '<span>' + B[p][0] + '</span></li>'; }).join("") : '<li class="vazio">Vazia. Toque num comando abaixo.</li>') + '</ol>' +
        '<div class="lin" id="ed" ' + (sel < 0 ? "hidden" : "") + '><button class="b" data-a="-1">Antes</button><button class="b" data-a="1">Depois</button><button class="b al" data-a="0">Tirar</button></div>' +
        '<div class="rotu">' + (sel < 0 ? "Comandos: toque para pôr no fim" : "Comandos: entra depois do " + (sel + 1)) + '</div><div class="blocos">' + b.map(function (x) { return '<button data-b="' + x + '">' + B[x][1] + B[x][0] + '</button>'; }).join("") + '</div><button class="b lar cheio" id="go">Rodar programa</button>';
      $(ctx.ctl, "#go").onclick = roda;
      $$(ctx.ctl, ".blocos button").forEach(function (x) { x.onclick = function () { if (rodando) return; if (prog.length >= 12) { ctx.fala("Memória cheia: cabem 12 comandos. Tire algum.", "alerta"); return; } mexeu = true; var pos = sel < 0 ? prog.length : sel + 1; prog.splice(pos, 0, x.dataset.b); if (sel >= 0) sel++; ctx.som("bip"); lista(); }; });
      $$(ctx.ctl, "#ed button").forEach(function (x) { x.onclick = function () { if (rodando || sel < 0) return; mexeu = true; var a = +x.dataset.a; if (!a) { prog.splice(sel, 1); sel = -1; } else { var j = sel + a; if (j < 0 || j >= prog.length) return; prog.splice(j, 0, prog.splice(sel, 1)[0]); sel = j; } ctx.som("bip"); lista(); }; });
      $$(ctx.ctl, ".prog li[data-i]").forEach(function (li) {
        var i = +li.dataset.i, para = -1;
        function esc() { sel = sel === i ? -1 : i; lista(); }
        ctx.arrasta(li, {
          move: function (e) { li.classList.add("leva"); var h = document.elementFromPoint(e.clientX, e.clientY); h = h && h.closest(".prog li[data-i]"); $$(ctx.ctl, ".prog li").forEach(function (o) { o.classList.toggle("sel", o === h && o !== li); }); para = h ? +h.dataset.i : -1; },
          fim: function () { if (para >= 0 && para !== i && !rodando) { mexeu = true; prog.splice(para, 0, prog.splice(i, 1)[0]); ctx.som("clac"); } sel = -1; lista(); },
          toque: function () { if (!rodando) esc(); }
        });
        li.onkeydown = function (e) { if (e.key === "Enter") esc(); };
      });
    }
    function anda(px, pz, ms) { return new Promise(function (ok) { var x0 = st.px, z0 = st.pz, t0 = null; ctx.quadro(function (t) { if (t0 === null) t0 = t; var p = Math.min(1, (t - t0) / ms), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; st.px = x0 + (px - x0) * e; st.pz = z0 + (pz - z0) * e; pinta(); if (p < 1) return true; ok(); return false; }); }); }
    function chega(ms) { return new Promise(function (ok) { var t0 = null; st.na = 1; ctx.quadro(function (t) { if (t0 === null) t0 = t; var p = Math.min(1, (t - t0) / ms); st.ox = -50 + 122 * p; pinta(); if (p < 1) return true; ok(); return false; }); }); }
    async function roda() {
      if (rodando || !prog.length) return; rodando = true; sel = -1; lista(); $(ctx.ctl, "#go").disabled = true; if (mexeu) tent++;
      zera(); pinta(); var meta = fase, volta = 0, i = 0, falha = null, vazia = false;
      ctx.fala("Rodando...", "pensa");
      var lis = $$(ctx.ctl, ".prog li"); lis.length && ctx.palco.scrollIntoView && ctx.rola(ctx.palco);
      while (i < prog.length && !falha && ctx.vivo()) {
        lis.forEach(function (l, j) { l.classList.toggle("roda", j === i); }); var c = prog[i]; ctx.som("passo");
        if (c === "peca" || c === "caixa") { if (st.z && st.x !== c) { await anda(st.px + (X[c] - st.px) * .22, st.pz, 200); falha = "O braço andou para o lado abaixado e bateu. Antes de mudar de lugar, suba."; } else { st.x = c; await anda(X[c], Z[0], 620); } }
        else if (c === "desce") { if (st.x === "peca" && !st.garra && !st.mao && st.na && st.ox > 60) { await anda(X.peca, Z[1] - 14, 300); falha = "Desceu com a garra fechada e bateu em cima da peça."; } else { st.z = 1; await anda(X[st.x], Z[1], 420); } }
        else if (c === "sobe") { st.z = 0; await anda(X[st.x], Z[0], 420); }
        else if (c === "fecha") { if (st.x === "peca" && st.z && st.na && st.ox > 60) { st.mao = true; st.na = 0; } else if (!st.mao) vazia = true; st.garra = 0; pinta(); await ctx.espera(320); }
        else if (c === "abre") { var tinha = st.mao; st.garra = 1; if (tinha) { st.mao = false; if (st.x === "caixa" && st.z) st.feitas++; else if (st.x === "peca" && st.z) { st.na = 1; st.ox = 72; } else { st.queda = st.px; falha = st.x === "caixa" ? "Soltou a peça lá do alto e ela quebrou. Desça antes de abrir a garra." : "A peça caiu no chão. Só abra a garra dentro da caixa."; } } pinta(); await ctx.espera(320); }
        else if (c === "espera") { if (!st.na && !st.mao) { await chega(900); if (st.x === "peca" && st.z) falha = "A peça chegou e bateu na garra, que já estava abaixada. Espere primeiro, desça depois."; } else await ctx.espera(250); }
        else if (c === "repete") { volta++; if (volta < 2) { await ctx.espera(250); i = -1; } }
        if (!falha) i++;
      }
      if (!ctx.vivo()) return;
      if (!falha) {
        if (vazia && st.feitas < meta) falha = fase === 2 ? "A garra fechou no vazio: a peça ainda não tinha chegado. Falta mandar o robô esperar." : "A garra fechou no vazio. Ela precisa estar em cima da peça, abaixada.";
        else if (st.mao) falha = "O programa acabou e a peça ficou presa na garra.";
        else if (st.feitas < meta) falha = fase === 2 ? "Foi " + st.feitas + " de 2 peças. O robô precisa fazer o ciclo de novo." : "Nenhuma peça foi parar na caixa.";
        else if (st.z) falha = "Quase! Terminou com o braço dentro da caixa. Suba no final."; i = prog.length - 1;
      }
      rodando = false;
      if (falha) { lista(); var l2 = $$(ctx.ctl, ".prog li")[Math.max(0, Math.min(i, prog.length - 1))]; l2 && l2.classList.add("falha"); if (mexeu) ctx.erro(falha); else { ctx.fala(falha + " O programa está bagunçado: arrume a ordem.", "alerta"); ctx.som("ruim"); } mexeu = false; return; }
      if (fase === 1) { ctx.bom("Peça na caixa! Agora a produção de verdade: as peças demoram a chegar e são 2. Complete o programa."); fase = 2; mexeu = false; zera(); await ctx.espera(900); if (!ctx.vivo()) return; cena(); lista(); }
      else { if (tent <= 2) ctx.marca("cod"); ctx.bom("Duas peças, ciclo limpo. Isso é programa de robô de verdade."); ctx.vence(); }
    }
    zera(); cena(); lista();
    ctx.solucao = function () { return { poe: function (p) { prog = p.slice(); mexeu = true; lista(); } }; };
  }

  /* =============== 04  PAINEL MISTERIOSO =============== */
  function missaoPainel(ctx) {
    var T = { P: [50, 52, "24 V", 1], M: [312, 52, "0 V", 1], a11: [66, 118, "11", -1], a12: [66, 214, "12", 1], b23: [160, 118, "23", -1], b24: [160, 214, "24", 1], A1: [254, 118, "A1", -1], A2: [318, 118, "A2", -1], c13: [254, 214, "13", 1], c14: [318, 214, "14", 1] };
    var CERTO = [["P", "a11", "#FF5C5C"], ["a12", "b23", "#FF8A1F"], ["b24", "A1", "#FFD23F"], ["a12", "c13", "#3FD98B"], ["c14", "A1", "#D07BFF"], ["A2", "M", "#1E9BFF"]];
    var nomes = ["vermelho", "laranja", "amarelo", "verde", "roxo", "azul"], fase = 1, fios, sel = -1, K = false, s0 = false, s1 = false, mexeu = false, ocup = false, ponta = -1;
    var def1 = sorteia(["selo", "bobina"]);
    function arma() { fios = CERTO.map(function (f) { return f.slice(); }); if (fase === 1) { if (def1 === "selo") fios[4][1] = "b23"; else fios[5][1] = "P"; } else fios[3][0] = "a11"; K = false; sel = -1; ponta = -1; mexeu = false; }
    function redes(k, p0, p1) {
      var pai = {}; Object.keys(T).forEach(function (t) { pai[t] = t; }); function r(t) { while (pai[t] !== t) t = pai[t]; return t; } function u(a, b) { pai[r(a)] = r(b); }
      fios.forEach(function (f) { u(f[0], f[1]); }); if (!p0) u("a11", "a12"); if (p1) u("b23", "b24"); if (k) u("c13", "c14");
      return { curto: r("P") === r("M"), bob: (r("A1") === r("P") && r("A2") === r("M")) || (r("A2") === r("P") && r("A1") === r("M")) };
    }
    function calc(k, p0, p1) { for (var i = 0; i < 6; i++) { var n = redes(k, p0, p1); if (n.curto) return "curto"; if (n.bob === k) return k; k = n.bob; } return false; }
    function via(f, i) { var a = T[f[0]], b = T[f[1]], d = Math.min(26 + i * 7, Math.hypot(a[0] - b[0], a[1] - b[1]) * .3); return 'M' + a[0] + ' ' + a[1] + 'C' + (a[0] + (i - 2) * 5) + ' ' + (a[1] + a[3] * d * 1.500) + ' ' + (b[0] - (i - 2) * 5) + ' ' + (b[1] + b[3] * d * 1.500) + ' ' + b[0] + ' ' + b[1]; }
    function cena() {
      var s = '<svg viewBox="0 0 360 372"><rect x="5" y="5" width="350" height="362" rx="14" fill="#B8C9DE"' + S + '/><rect x="16" y="16" width="328" height="340" rx="8" fill="#E3ECF6" stroke="#8FA6C4" stroke-width="3"/><path d="M20 166h320" stroke="#A7BAD2" stroke-width="13"/>' +
        '<rect x="22" y="16" width="56" height="52" rx="6" fill="#33435E"' + S + '/><rect x="284" y="16" width="56" height="52" rx="6" fill="#33435E"' + S + '/>' +
        '<g id="s0" class="alvo" role="button" tabindex="0" aria-label="Botão desliga"><rect x="32" y="104" width="68" height="124" rx="9" fill="#9DB4D0"' + S + '/><circle cx="66" cy="166" r="' + (s0 ? 22 : 26) + '" fill="' + (s0 ? "#C23A3A" : "#FF5C5C") + '"' + S + '/>' + txt(66, 171, "O", 17, "#fff") + '</g>' +
        '<g id="s1" class="alvo" role="button" tabindex="0" aria-label="Botão liga"><rect x="126" y="104" width="68" height="124" rx="9" fill="#9DB4D0"' + S + '/><circle cx="160" cy="166" r="' + (s1 ? 22 : 26) + '" fill="' + (s1 ? "#1F9E5F" : "#3FD98B") + '"' + S + '/>' + txt(160, 172, "I", 18, N) + '</g>' +
        '<rect x="222" y="104" width="122" height="124" rx="9" fill="#33435E"' + S + '/><rect x="248" y="142" width="70" height="48" rx="6" fill="' + (K === true ? "#FF8A1F" : "#21508F") + '"' + S + '/>' + txt(266, 172, "K1", 18, K === true ? N : "#EAF6FF") +
        '<path d="M283 230v52" stroke="' + N + '" stroke-width="12"/><path d="M283 230v52" stroke="#6C88AB" stroke-width="5"/><g transform="translate(212 274) scale(.86)">' + A.motor(0, 0, K === true) + '</g>' + txt(78, 306, "Desliga", 15, N) + '<path d="M66 292V232" stroke="' + N + '" stroke-width="2"/>' + txt(160, 330, "Liga", 15, N) + '<path d="M160 316V232" stroke="' + N + '" stroke-width="2"/>';
      Object.keys(T).forEach(function (t) { var p = T[t]; s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="9" fill="#FFD23F"' + S + '/>'; });
      var ord = fios.map(function (f, i) { return i; }).sort(function (a, b) { return (a === sel) - (b === sel); });
      ord.forEach(function (i) { var d = via(fios[i], i); s += '<g class="alvo fio" data-i="' + i + '" opacity="' + (sel >= 0 && sel !== i ? .35 : 1) + '"><path d="' + d + '" fill="none" stroke="transparent" stroke-width="24"/><path d="' + d + '" fill="none" stroke="' + N + '" stroke-width="10" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="' + fios[i][2] + '" stroke-width="5" stroke-linecap="round"/></g>'; });
      Object.keys(T).forEach(function (t) { var p = T[t], g = t === "P" || t === "M", w = g ? 40 : 25, x = g ? p[0] : p[0] + (p[0] === 318 ? 20 : 22), y = g ? 29 : p[1] + (p[3] < 0 ? 15 : -15); s += '<g pointer-events="none"><rect x="' + (x - w / 2) + '" y="' + (y - 9) + '" width="' + w + '" height="18" rx="5" fill="#071226"/>' + txt(x, y + 5, p[2], 14) + '</g>'; });
      if (sel >= 0) {
        if (ponta >= 0) Object.keys(T).forEach(function (t) { s += '<circle class="alvo dest" data-t="' + t + '" cx="' + T[t][0] + '" cy="' + T[t][1] + '" r="21" fill="#FFD23F" fill-opacity=".35" stroke="#FF8A1F" stroke-width="3.500" stroke-dasharray="5 4"/>'; });
        [0, 1].forEach(function (j) { var p = T[fios[sel][j]]; s += '<g class="pega pt" data-j="' + j + '" transform="translate(' + p[0] + ' ' + p[1] + ')"><circle r="27" fill="transparent"/><circle r="' + (ponta === j ? 19 : 16) + '" fill="' + fios[sel][2] + '" stroke="' + (ponta === j ? "#EAF6FF" : N) + '" stroke-width="5"/></g>'; });
      }
      ctx.palco.innerHTML = s + '</svg>'; liga();
    }
    function aplica(t) { if (t === undefined || ponta < 0) return; if (fios[sel][ponta] !== t) { fios[sel][ponta] = t; mexeu = true; ctx.som("clac"); ctx.fala("Fio " + nomes[sel] + " agora vai de " + T[fios[sel][0]][2] + " até " + T[fios[sel][1]][2] + ".", "normal"); } ponta = -1; K = false; cena(); chips(); }
    function liga() {
      var svg = $(ctx.palco, "svg");
      [["#s0", 0], ["#s1", 1]].forEach(function (b) {
        var g = $(svg, b[0]); g.onpointerdown = function (e) {
          if (ocup || ponta >= 0) return; e.preventDefault(); aperta(b[1], true);
          var sol = function () { removeEventListener("pointerup", sol); removeEventListener("pointercancel", sol); aperta(b[1], false); }; addEventListener("pointerup", sol); addEventListener("pointercancel", sol);
        };
      });
      $$(svg, ".fio").forEach(function (g) { g.onclick = function () { if (ocup) return; escolhe(+g.dataset.i); }; });
      $$(svg, ".dest").forEach(function (g) { g.onclick = function () { aplica(g.dataset.t); }; });
      $$(svg, ".pt").forEach(function (g) {
        var j = +g.dataset.j;
        ctx.arrasta(g, { move: function (e) { var p = ponto(svg, e); g.setAttribute("transform", "translate(" + p.x + " " + p.y + ")"); }, fim: function (e) { var p = ponto(svg, e), q = perto(p, Object.keys(T).map(function (t) { return { x: T[t][0], y: T[t][1], t: t }; }), 36); ponta = j; if (q) aplica(q.t); else { ponta = -1; cena(); } }, toque: function () { ponta = ponta === j ? -1 : j; cena(); ctx.fala(ponta < 0 ? "Beleza, deixei onde estava." : "Agora toque no terminal para onde essa ponta vai.", "normal"); } });
      });
    }
    function escolhe(i) { sel = sel === i ? -1 : i; ponta = -1; ctx.som("bip"); cena(); chips(); if (sel >= 0) ctx.fala("Fio " + nomes[i] + ": sai de " + T[fios[i][0]][2] + " e chega em " + T[fios[i][1]][2] + ". Bate com o esquema?", "pensa"); }
    function aperta(b, v) { if (b) s1 = v; else s0 = v; var antes = K, r = calc(K === true, s0, s1); ctx.som("clac"); if (r === "curto") { K = false; s0 = s1 = false; cena(); ctx.erro("PÁ! Curto: o 24 V foi direto no 0 V e o disjuntor desarmou. Reveja os fios."); return; } K = r; if (K && !antes) ctx.som("motor"); cena(); }
    function chips() { var c = $(ctx.ctl, "#fs"); c.innerHTML = fios.map(function (f, i) { return '<button data-i="' + i + '" style="' + (i === sel ? "outline:3px solid #FFD23F" : "") + '" aria-label="Fio ' + nomes[i] + '"><i style="width:22px;height:22px;border-radius:7px;border:3px solid ' + N + ';background:' + f[2] + '"></i>' + T[f[0]][2] + " → " + T[f[1]][2] + '</button>'; }).join(""); $$(c, "button").forEach(function (b) { b.onclick = function () { if (!ocup) { escolhe(+b.dataset.i); ctx.rola(ctx.palco); } }; }); }
    function esquema() {
      function no(x, y, t, a) { return '<circle cx="' + x + '" cy="' + y + '" r="4" fill="#EAF6FF"/>' + txt(x + (a || 0), y - 10, t, 13, "#FFD23F"); }
      return '<svg viewBox="0 0 360 172" style="width:100%"><g fill="none" stroke="#7CC8FF" stroke-width="3.500" stroke-linecap="round"><path d="M14 20v136M346 20v136M14 60h36M50 60h0M90 60h34M164 60h70M306 60h40"/><path d="M50 60l42-12M84 44v16h6"/><path d="M124 60l38-16M164 60h-6"/><path d="M107 60v66h34M181 126h24v-66"/><path d="M141 126l38-16"/><rect x="234" y="42" width="72" height="36" rx="5"/></g>' + txt(270, 66, "K1", 17) + txt(24, 14, "24 V", 14, "#EAF6FF", "start") + txt(336, 14, "0 V", 14, "#EAF6FF", "end") +
        no(50, 60, "11", -4) + no(90, 60, "12", 12) + no(124, 60, "23", 0) + no(164, 60, "24", 6) + no(234, 60, "A1", -8) + no(306, 60, "A2", 10) + no(141, 126, "13", -8) + no(181, 126, "14", 6) + txt(70, 88, "Desliga", 14, "#B4C6DE") + txt(150, 88, "Liga", 14, "#B4C6DE") + txt(161, 150, "contato do K1 (selo)", 14, "#B4C6DE") + '</svg>';
    }
    function ctl() {
      ctx.ctl.innerHTML = '<div class="placa esc"><b class="t">Esquema elétrico (este está certo)</b>' + esquema() + '</div><div class="rotu">Fios do painel: compare com o esquema</div><div class="blocos" id="fs"></div><button class="b lar cheio" id="go">Testar a máquina</button><ul class="teste" id="ts"></ul>';
      chips(); $(ctx.ctl, "#go").onclick = testa;
    }
    async function testa() {
      if (ocup) return; ocup = true; ctx.rola(ctx.palco); sel = -1; ponta = -1; K = false; s0 = s1 = false; cena(); chips(); var ts = $(ctx.ctl, "#ts"), go = $(ctx.ctl, "#go"); go.disabled = true; ts.innerHTML = "";
      var passos = [["Parada: motor desligado", 0, 0, false], ["Aperta liga: motor gira", 0, 1, true], ["Solta o liga: continua girando", 0, 0, true], ["Aperta desliga: motor para", 1, 0, false], ["Solta o desliga: continua parado", 0, 0, false]], falhou = null, curto = false;
      for (var i = 0; i < passos.length; i++) {
        var p = passos[i]; s0 = !!p[1]; s1 = !!p[2]; var r = calc(K === true, s0, s1); curto = r === "curto"; K = curto ? false : r; cena(); ctx.som("clac");
        var ok = !curto && K === p[3]; ts.insertAdjacentHTML("beforeend", '<li class="' + (ok ? "ok" : "no") + '"><i>' + (ok ? "✓" : "!") + '</i>' + p[0] + '</li>'); await ctx.espera(620); if (!ctx.vivo()) return;
        if (!ok) { falhou = i; break; }
      }
      s0 = s1 = false; K = false; ocup = false; go.disabled = false; cena();
      if (falhou === null) { if (fase === 1) { ctx.bom("Painel 1 no jeito! O vizinho dele também está doido, e esse é perigoso. Teste antes de mexer."); fase = 2; arma(); cena(); ctl(); } else { K = true; cena(); ctx.bom("Liga, segura e desliga. Painel dominado."); ctx.vence(); } return; }
      var m = curto ? "Curto-circuito! O 24 V encostou no 0 V." : ["O motor já liga sozinho. Perigoso!", "Apertei o liga e nada: a bobina do K1 não recebe os dois lados, 24 V e 0 V.", "Soltei o liga e o motor parou. Quem devia segurar ligado é o contato 13-14.", "PERIGO: apertei o desliga e o motor não parou! Tem fio passando por fora do botão.", "Ele voltou a ligar sozinho."][falhou];
      if (mexeu) ctx.erro(m); else { ctx.fala(m, "alerta"); ctx.som("ruim"); } mexeu = false;
    }
    arma(); cena(); ctl();
    ctx.solucao = function () { return { errado: function () { for (var i = 0; i < 6; i++) for (var j = 0; j < 2; j++) if (fios[i][j] !== CERTO[i][j]) return [i, j, CERTO[i][j]]; }, T: T }; };
  }

  /* =============== 05  FABRICA PARADA =============== */
  function missaoLinha(ctx) {
    var ordem = ["porta", "ar", "sensor", "robo", "partida"], feito = 0, aberto = null, seg = 38, perd = 9, fim = false;
    var al = [["14:02:06", "Porta de segurança aberta"], ["14:02:09", "Pressão de ar baixa: 1,8 bar"], ["14:02:31", "Sensor S3 sem sinal: lente suja"], ["14:02:58", "Robô perdeu a referência"], ["14:03:00", "Linha parada"]];
    var mapa = [4, 1, 3, 0, 2];
    var porque = { ar: "A válvula de ar está travada: a segurança bloqueia tudo enquanto houver porta aberta.", sensor: "A lente é limpa com jato de ar, e não tem pressão na linha.", robo: "O robô só se referencia quando o sensor confirma que a esteira está livre.", partida: "A partida não aceita: ainda tem alarme ativo na tela." };
    function cena() {
      var ok = function (n) { return feito > n; };
      function pt(id, i, x, y, w, h, nome) { return '<g class="alvo est" data-e="' + id + '" tabindex="0" role="button" aria-label="' + nome + '"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="10" fill="' + (aberto === id ? "#FFD23F" : "transparent") + '" fill-opacity=".22" stroke="' + (aberto === id ? "#FFD23F" : "none") + '" stroke-width="3"/>'; }
      function tag(x, y, t, i) { var w = t.length * 8.200 + 30; return '<g transform="translate(' + x + ' ' + y + ')"><rect x="' + -w / 2 + '" y="-13" width="' + w + '" height="26" rx="8" fill="' + N + '"/><circle cx="' + (-w / 2 + 13) + '" r="5.500" fill="' + (ok(i) ? "#3FD98B" : "#FF5C5C") + '" class="' + (ok(i) ? "" : "pisca") + '"/>' + txt(9, 5, t, 14) + '</g>'; }
      var s = '<svg viewBox="0 0 360 318"><rect width="360" height="318" fill="' + (fim ? "#A9D6F8" : "#6F93BC") + '"/><path d="M0 70h360M0 140h360M90 0v70M250 0v70M170 70v70" stroke="' + (fim ? "#93C4EC" : "#6287B1") + '" stroke-width="4"/><rect y="252" width="360" height="66" fill="#7C98BC"/>';
      s += '<path d="M150 62h150v62" fill="none" stroke="' + N + '" stroke-width="13"/><path d="M150 62h150v62" fill="none" stroke="' + (ok(1) ? "#35C2FF" : "#5A6B85") + '" stroke-width="6"/>';
      s += pt("porta", 0, 8, 14, 96, 112, "Porta de segurança") + '<rect x="18" y="24" width="76" height="80" fill="#0A1730"' + S + '/><g transform="translate(' + (ok(0) ? 0 : 44) + ' 0)"><rect x="18" y="24" width="76" height="80" fill="#FFD23F" fill-opacity=".9"' + S + '/><path d="M18 50h76M18 78h76M44 24v80M69 24v80" stroke="' + N + '" stroke-width="3"/></g>' + tag(58, 116, "Porta", 0) + '</g>';
      s += pt("ar", 1, 160, 14, 84, 112, "Ar comprimido") + '<circle cx="202" cy="62" r="33" fill="#EAF6FF"' + S + '/><path d="M184 78a24 24 0 1 1 36 0" fill="none" stroke="#9DB4D0" stroke-width="5"/><path d="M202 62l' + (ok(1) ? "12-17" : "-17 8") + '" stroke="#FF5C5C" stroke-width="5" stroke-linecap="round"/><circle cx="202" cy="62" r="5" fill="' + N + '"/>' + tag(202, 116, "Ar", 1) + '</g>';
      s += '<g class="' + (fim ? "anda" : "") + '">' + A.caixa(20, 191, 30) + A.caixa(80, 191, 30) + (fim ? A.caixa(-40, 191, 30) : "") + '</g>' + A.esteira(-10, 216, 246, fim);
      s += pt("sensor", 2, 108, 138, 84, 78, "Sensor S3") + '<g transform="translate(181 144) rotate(90)">' + A.sensor("optico") + '</g>' + (ok(2) ? "" : '<g fill="#7A5A33" stroke="' + N + '" stroke-width="2"><circle cx="150" cy="186" r="5"/><circle cx="161" cy="183" r="4"/></g>') + tag(146, 140, "Sensor", 2) + '</g>';
      s += pt("robo", 3, 236, 122, 118, 126, "Robô") + '<g class="' + (fim ? "" : "parado") + '">' + A.braco(292, 222, .84) + '</g>' + tag(266, 134, "Robô", 3) + '</g>';
      s += pt("partida", 4, 112, 250, 136, 64, "Partida da linha") + '<rect x="130" y="258" width="100" height="34" rx="8" fill="#9DB4D0"' + S + '/><circle cx="158" cy="275" r="11" fill="#1E9BFF"' + S + '/><circle cx="200" cy="275" r="11" fill="#3FD98B"' + S + '/>' + tag(180, 302, "Partida", 4) + '</g>';
      ctx.palco.innerHTML = s + '</svg>'; $$(ctx.palco, ".parado .balanca").forEach(function (g) { g.classList.remove("balanca"); });
      $$(ctx.palco, ".est").forEach(function (g) { g.onclick = function () { abre(g.dataset.e); }; });
    }
    function ihm() { return '<div class="ihm"><header><span>ALARMES</span><span id="rel"></span></header><ul>' + mapa.map(function (i) { return '<li class="' + (feito > i ? "pronto" : "") + '"><time>' + al[i][0] + '</time><span>' + al[i][1] + '</span></li>'; }).join("") + '</ul></div>'; }
    function relogio() { var r = $(ctx.ctl, "#rel"); if (r) r.textContent = "Parada " + ("0" + Math.floor(seg / 60)).slice(-2) + ":" + ("0" + seg % 60).slice(-2) + " | " + perd + " peças a menos"; }
    function ctl(h) { ctx.ctl.innerHTML = (h || '<div class="placa"><b class="t">Por onde começa?</b><p>Leia os alarmes e toque numa parte da linha.</p></div>') + ihm(); relogio(); }
    function abre(id) {
      if (fim) return; var n = ordem.indexOf(id); if (n < feito) { ctx.fala("Esse já está resolvido. Olhe os alarmes que sobraram.", "normal"); return; }
      if (n > feito) { aberto = null; cena(); ctl(); ctx.erro(porque[id] + " Tem coisa antes."); return; }
      if (aberto === id) return; aberto = id; cena(); ctx.som("clac"); ({ porta: fPorta, ar: fAr, sensor: fSensor, robo: fRobo, partida: fPart })[id](); ctx.ve($(ctx.ctl, ".segura") || $(ctx.ctl, "#pa") || $(ctx.ctl, ".placa"));
    }
    function resolve(m) { feito++; aberto = null; cena(); ctl(); ctx.bom(m); ctx.rola(ctx.palco); }
    function fPorta() { ctl('<div class="placa"><b class="t">Porta de segurança</b><p>Deslize até travar.</p><input type="range" min="0" max="100" value="8" aria-label="Fechar a porta"></div>'); var r = $(ctx.ctl, "input"), ja; r.oninput = function () { if (!ja && +r.value > 95) { ja = 1; ctx.som("clac"); resolve("Travou. O circuito de segurança fechou. E agora?"); } }; ctx.fala("Ninguém lá dentro, conferi. Pode fechar.", "normal"); }
    function fAr() {
      ctl('<div class="placa"><b class="t">Regulador de pressão: <span id="bar">1,8</span> bar</b><p>A linha trabalha com 6 bar. Ajuste e solte entre 5,8 e 6,3.</p><input type="range" min="0" max="100" value="18" aria-label="Pressão em bar"></div>');
      var r = $(ctx.ctl, "input"), ja; r.oninput = function () { $(ctx.ctl, "#bar").textContent = (r.value / 10).toFixed(1).replace(".", ","); };
      r.onchange = function () { if (ja) return; var v = r.value / 10; if (v >= 5.8 && v <= 6.3) { ja = 1; ctx.som("ar"); resolve("Pressão boa. Tem ar na linha inteira."); } else if (v > 8) { r.value = 18; $(ctx.ctl, "#bar").textContent = "1,8"; ctx.erro("Passou de 8 bar e a válvula de alívio abriu. Calma na mão."); } else ctx.fala(v < 5.8 ? "Ainda está baixo. A garra não fecha com " + v.toFixed(1).replace(".", ",") + " bar." : "Um pouco alto. Volte até perto de 6.", "pensa"); };
      ctx.fala("O manômetro mostra 1,8 bar. Abra devagar.", "pensa");
    }
    function fSensor() {
      var man = [[88, 62, 20], [130, 44, 17], [168, 70, 22], [118, 92, 19], [150, 104, 15], [92, 102, 14]];
      ctl('<div class="placa"><b class="t">Lente do sensor S3</b><p>Passe o dedo com o jato de ar até limpar tudo.</p><svg viewBox="0 0 260 150" style="width:100%;max-height:210px;touch-action:none;cursor:crosshair"><rect x="40" y="6" width="180" height="138" rx="18" fill="#33435E"' + S + '/><circle cx="130" cy="75" r="62" fill="#FF5C5C"' + S + '/><path d="M92 50q16-24 44-24" fill="none" stroke="#FFC2C2" stroke-width="7" stroke-linecap="round"/>' + man.map(function (m) { return '<circle class="mn" cx="' + m[0] + '" cy="' + m[1] + '" r="' + m[2] + '" fill="#6B4E2B" stroke="' + N + '" stroke-width="3" data-v="5"/>'; }).join("") + '</svg></div>');
      var v = $(ctx.ctl, "svg"), ja;
      v.onpointermove = v.onpointerdown = function (e) { if (ja || (e.type === "pointermove" && !e.buttons)) return; var p = ponto(v, e), resta = 0; $$(v, ".mn").forEach(function (c) { var q = +c.dataset.v; if (q > 0 && Math.hypot(c.getAttribute("cx") - p.x, c.getAttribute("cy") - p.y) < 28) { q--; c.dataset.v = q; c.setAttribute("opacity", q / 5); if (!q) { c.style.display = "none"; ctx.som("ar"); } } if (q > 0) resta++; }); if (!resta) { ja = 1; resolve("Lente limpa, luz verde no S3. A esteira está livre."); } };
      ctx.fala("Agora que tem ar, dá para soprar essa crosta.", "normal");
    }
    function fRobo() {
      ctl('<div class="placa"><b class="t">Referência do robô</b><p>Segure o botão até o robô achar a posição zero. Se soltar antes, ele para.</p></div><button class="b lar cheio segura" id="sg"><i></i><span>Segurar para referenciar</span></button>');
      var b = $(ctx.ctl, "#sg"), i = $(b, "i"), on = false, p = 0, ult = null, ja;
      function vai(t) { if (ja) return false; if (ult === null) ult = t; p = Math.max(0, p + (on ? 1 : -2) * (t - ult) / 2200); ult = t; i.style.width = Math.min(100, p * 100) + "%"; if (p >= 1) { ja = 1; resolve("Eixos no zero. O robô sabe onde está de novo."); return false; } if (!on && p <= 0) { ult = null; return false; } return true; }
      var rod = false; function ini(e) { e.preventDefault(); on = true; ctx.som("motor"); if (!rod) { rod = true; ctx.quadro(function (t) { var r = vai(t); if (!r) rod = false; return r; }); } }
      b.onpointerdown = ini; b.onpointerup = b.onpointerleave = b.onpointercancel = function () { on = false; }; b.oncontextmenu = function (e) { e.preventDefault(); };
      b.onkeydown = function (e) { if (e.key === " " && !on) ini(e); }; b.onkeyup = function () { on = false; };
      ctx.fala("Ele se perdeu quando a linha caiu. Segure firme.", "pensa");
    }
    function fPart() {
      ctl('<div class="placa"><b class="t">Partida da linha</b><p>Dois botões, uma ordem certa.</p></div><div class="lin"><button class="b ok" id="pa">Partir</button><button class="b" id="re" style="background:#1E9BFF;color:#071226">Rearmar</button></div>');
      var rearm = false; $(ctx.ctl, "#re").onclick = function () { rearm = true; ctx.som("clac"); ctx.fala("Falha rearmada. Os alarmes sumiram da memória. Pode partir!", "feliz"); };
      $(ctx.ctl, "#pa").onclick = function () { if (fim) return; if (!rearm) { ctx.erro("Não partiu: a falha continua gravada no painel. Rearme antes."); return; } fim = true; feito = 5; aberto = null; cena(); ctl('<div class="placa"><b class="t">Linha em produção</b><p>Todos os alarmes resolvidos na ordem certa.</p></div>'); ctx.som("motor"); ctx.bom("RODOU! A fábrica inteira voltou."); ctx.vence(); };
    }
    cena(); ctl();
    ctx.cada(1000, function () { if (fim) return; seg++; if (seg % 4 === 0) perd++; relogio(); });
    ctx.solucao = function () { return { ordem: ordem }; };
  }

  /* =============== LISTA DAS FABRICAS =============== */
  PLAY.fabricas = [{
    id: "f1", nome: "Fábrica MecaTech",
    missoes: [
      { id: "motor", titulo: "O motor não liga", curto: "O motor não liga", sala: "motor", xp: 100, montar: missaoMotor,
        historia: "O exaustor da casa de máquinas parou. A fonte está acesa, o motor está mudo. Em algum lugar do caminho a energia some.",
        objetivo: "Ache a peça que está interrompendo o circuito e troque.", ferramentas: "Multímetro, peças novas e a chave geral.",
        dicas: ["O circuito é uma fila: a energia passa peça por peça até o motor.", "Meça primeiro no ponto do meio. Se deu 24, o defeito está para a frente. Se deu 0, está para trás.", "O defeito está entre o último ponto com 24 volts e o primeiro ponto com zero. Se todos deram 24, o culpado é o motor."],
        aprendeu: ["Num circuito em série a corrente só anda se o caminho estiver inteiro. Uma peça aberta para tudo, mesmo parecendo nova por fora.", "Medindo tensão em relação ao 0 V, você vê até onde a energia chega. Começar pelo meio corta o problema pela metade a cada medida.", "Na vida real: desligue, bloqueie e confirme que está sem tensão antes de tocar. Painel de verdade é só com profissional habilitado."],
        lab: { nome: "Laboratório de multímetro", url: LAB + "multimetro.html" } },
      { id: "sensor", titulo: "Sensor fantasma", curto: "Sensor fantasma", sala: "sensor", xp: 150, montar: missaoSensor,
        historia: "Depois da última reforma, a contagem de peças enlouqueceu. Tem peça que ninguém vê e peça que nunca existiu. Trocaram os sensores de lugar.",
        objetivo: "Teste cada posto e ponha o sensor certo.", ferramentas: "Sensor indutivo, capacitivo e óptico.",
        dicas: ["Pergunte sempre: de que é feita a peça, a que distância ela passa e o que mais tem em volta?", "Metal bem perto pede indutivo. Distância grande pede óptico. Líquido atrás de plástico pede capacitivo.", "A ordem dos postos é: indutivo, óptico, capacitivo."],
        aprendeu: ["O indutivo cria um campo magnético e só reage a metal bem próximo. Por isso aguenta óleo e sujeira.", "O óptico usa um feixe de luz: alcança longe, mas lente suja deixa ele cego. O capacitivo sente a mudança no campo elétrico e percebe até líquido atrás do plástico.", "Sensor não é bom nem ruim. Ele é certo ou errado para aquele lugar."],
        lab: { nome: "Laboratório de CLP", url: LAB + "clp.html" } },
      { id: "robo", titulo: "Robô descontrolado", curto: "Robô descontrolado", sala: "robo", xp: 200, montar: missaoRobo,
        historia: "O robô da célula 3 fecha a garra no vento e larga peça do alto. A memória embaralhou quando a energia caiu.",
        objetivo: "Arrume a sequência para ele levar a peça da esteira até a caixa.", ferramentas: "Memória do robô e a lista de comandos.",
        dicas: ["Faça com a sua mão: vai até o copo, desce, fecha, sobe, vai, desce, abre, sobe.", "Toda vez que mudar de lugar, o braço precisa estar em cima. Na segunda parte, o robô tem que esperar o sensor antes de descer.", "Parte 1: ir até a peça, descer, fechar, subir, ir até a caixa, descer, abrir, subir. Parte 2: ponha Esperar sensor antes do primeiro Descer e Repetir 2 vezes no final."],
        aprendeu: ["Robô não entende o que você quis dizer. Ele faz exatamente o que está escrito, na ordem em que está escrito.", "Esperar o sensor é uma condição: só continua quando o mundo real confirma. Repetir é um laço. Condição e laço estão em toda linguagem de programação.", "Subir antes de andar para o lado chama-se ponto de aproximação. É regra na programação de robô industrial."],
        lab: { nome: "Robô industrial 3D", url: LAB + "robotica.html" } },
      { id: "painel", titulo: "Painel misterioso", curto: "Painel misterioso", sala: "painel", xp: 250, montar: missaoPainel,
        historia: "Alguém refez a fiação de dois painéis com pressa e foi embora. Um não funciona direito. O outro funciona demais, e isso é pior.",
        objetivo: "Compare os fios com o esquema, ache o que está errado e religue.", ferramentas: "Esquema elétrico, seis fios e os botões do painel.",
        dicas: ["Teste a máquina antes de mexer. O passo que falhou já mostra a região do defeito.", "Pegue um fio por vez e siga no esquema: os dois números das pontas têm que estar ligados lá também.", "No esquema: 24 V com 11, 12 com 23, 24 com A1, 12 com 13, 14 com A1, A2 com 0 V. O fio que não está nessa lista é o errado."],
        aprendeu: ["Este é o comando de partida com selo. Você aperta e solta o botão, e o próprio contato do K1 segura a bobina ligada.", "O botão desliga tem que ficar antes de tudo. Se um fio passa por fora dele, a máquina liga e ninguém consegue parar.", "Fiação se confere pelo número do terminal, não pela aparência. Na vida real, com o painel desligado e um profissional habilitado."],
        lab: { nome: "Laboratório de comandos elétricos", url: LAB + "comandos.html" } },
      { id: "linha", titulo: "Fábrica parada", curto: "Fábrica parada", sala: "linha", xp: 300, montar: missaoLinha,
        historia: "Falta só a linha principal. A tela tem cinco alarmes gritando ao mesmo tempo, e consertar na ordem errada não adianta nada.",
        objetivo: "Descubra qual falha veio primeiro e resolva uma por uma.", ferramentas: "Tela de alarmes, regulador de ar, jato de limpeza e painel de partida.",
        dicas: ["Os alarmes estão fora de ordem na tela. Olhe o horário de cada um.", "O primeiro alarme costuma ser a causa. Os outros são consequência.", "Ordem: porta, ar, sensor, robô, partida. Na partida, rearme antes de partir."],
        aprendeu: ["Uma falha puxa a outra. A porta abriu, a segurança cortou, a pressão caiu, o sensor sujou, o robô se perdeu. Quem ataca o último alarme trabalha à toa.", "Achar o primeiro evento da fila chama-se buscar a causa raiz. É o que separa trocar peça de resolver problema.", "Rearmar é dizer ao painel que a falha foi vista e resolvida. Por isso a máquina nunca parte sozinha depois de um alarme."],
        lab: { nome: "Plantão: a máquina parou", url: LAB + "plantao.html" } }
    ]
  }];
})();
