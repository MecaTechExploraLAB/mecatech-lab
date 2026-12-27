/* MECATECH PLAY - arte.js
   Desenhos do jogo em SVG (sem imagens pesadas).
   Para usar uma imagem oficial no lugar do desenho do Pino, preencha PLAY.imagensPino:
   PLAY.imagensPino = { normal:"assets/pino.png", feliz:"...", pensa:"...", alerta:"..." }  */
window.PLAY = window.PLAY || {};
PLAY.imagensPino = null;

(function () {
  var N = "#071226";                       // contorno
  function olho(x, y, h) {
    // h: normal | feliz | pensa | alerta
    if (h === "feliz") return '<path d="M' + (x - 11) + ' ' + (y + 4) + 'q11 -15 22 0" fill="none" stroke="#EAF6FF" stroke-width="6" stroke-linecap="round"/>';
    var dx = h === "pensa" ? 4 : 2, dy = h === "pensa" ? -4 : 1, r = h === "alerta" ? 13.5 : 12.5;
    var s = '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#EAF6FF"/><circle cx="' + (x + dx) + '" cy="' + (y + dy) + '" r="' + (h === "alerta" ? 5 : 6.5) + '" fill="' + N + '"/><circle cx="' + (x + dx + 2.4) + '" cy="' + (y + dy - 2.6) + '" r="2.2" fill="#fff"/>';
    // palpebra: da o ar de adolescente tranquilo
    if (h === "normal") s += '<path d="M' + (x - 14) + ' ' + (y - 5) + 'h28v-10h-28z" fill="#0E2A55"/>';
    return s;
  }
  function rosto(h) {
    var sob = { normal: '<path d="M64 47l22 1M116 43l20-5"/>', feliz: '<path d="M62 42q12-7 24-1M114 41q12-6 24 1"/>', pensa: '<path d="M64 46l22 2M115 38q11-6 21-1"/>', alerta: '<path d="M63 40l23-6M114 34l23 6"/>' }[h];
    var boca = { normal: '<path d="M88 88q14 8 28-4" fill="none"/>', feliz: '<path d="M84 82h32q-2 17-16 17t-16-17z" fill="#FF8A1F" stroke="none"/>', pensa: '<path d="M90 90h20" fill="none"/>', alerta: '<ellipse cx="100" cy="90" rx="7" ry="8" fill="#FF8A1F" stroke="none"/>' }[h];
    return olho(75, 64, h) + olho(125, 64, h) + '<g stroke="#35C2FF" stroke-width="5" stroke-linecap="round" fill="none">' + sob + '</g><g stroke="#EAF6FF" stroke-width="5" stroke-linecap="round">' + boca + '</g>';
  }
  function cabeca(h) {
    return '<g transform="rotate(-3 100 66)">' +
      // antena torta, igual cabelo
      '<path d="M104 24q2-16 20-18" fill="none" stroke="' + N + '" stroke-width="10" stroke-linecap="round"/><path d="M104 24q2-16 20-18" fill="none" stroke="#9DB4D0" stroke-width="4" stroke-linecap="round"/>' +
      '<circle class="p-led" cx="129" cy="6" r="8.5" fill="#FFD23F" stroke="' + N + '" stroke-width="4"/>' +
      '<rect x="40" y="22" width="120" height="88" rx="24" fill="#FF8A1F" stroke="' + N + '" stroke-width="5"/>' +
      '<path d="M46 74v14q0 17 18 17h72q18 0 18-17V74" fill="#E56F0B"/>' +
      '<rect x="51" y="32" width="98" height="68" rx="16" fill="#0E2A55" stroke="' + N + '" stroke-width="4"/>' +
      '<path d="M60 38h26l-22 30h-9V46q0-6 5-8z" fill="#1B417C" opacity=".7"/>' +
      rosto(h) +
      // fone
      '<path d="M36 52Q34 12 100 12t64 40" fill="none" stroke="' + N + '" stroke-width="13" stroke-linecap="round" opacity="0"/>' +
      '<rect x="25" y="46" width="21" height="40" rx="9" fill="#1E9BFF" stroke="' + N + '" stroke-width="5"/><rect x="154" y="46" width="21" height="40" rx="9" fill="#1E9BFF" stroke="' + N + '" stroke-width="5"/>' +
      '<path d="M31 56v18M169 56v18" stroke="#BFE4FF" stroke-width="4" stroke-linecap="round"/></g>';
  }
  /** Pino, inteiro ("corpo") ou so o busto ("busto") */
  PLAY.pino = function (humor, corte) {
    humor = humor || "normal";
    if (PLAY.imagensPino && PLAY.imagensPino[humor]) return '<img class="pino" alt="Pino" src="' + PLAY.imagensPino[humor] + '">';
    var busto = corte !== "corpo";
    var braE = humor === "feliz"
      ? '<path d="M50 146Q14 138 16 104" fill="none" stroke="' + N + '" stroke-width="29" stroke-linecap="round"/><path d="M50 146Q14 138 16 104" fill="none" stroke="#21508F" stroke-width="19" stroke-linecap="round"/><circle cx="16" cy="92" r="13" fill="#FFD23F" stroke="' + N + '" stroke-width="5"/>'
      : '<path d="M52 146Q26 166 30 208" fill="none" stroke="' + N + '" stroke-width="29" stroke-linecap="round"/><path d="M52 146Q26 166 30 208" fill="none" stroke="#21508F" stroke-width="19" stroke-linecap="round"/><circle cx="31" cy="224" r="13" fill="#FFD23F" stroke="' + N + '" stroke-width="5"/>';
    var braD = '<g><path d="M176 188l22-34" stroke="' + N + '" stroke-width="17" stroke-linecap="round"/><path d="M176 188l22-34" stroke="#B8C9DE" stroke-width="8" stroke-linecap="round"/><path d="M190 152a14 14 0 1 1 20 12l-5-10-9 1z" fill="#B8C9DE" stroke="' + N + '" stroke-width="4.5" stroke-linejoin="round"/></g>' +
      '<path d="M148 146Q176 162 170 186" fill="none" stroke="' + N + '" stroke-width="29" stroke-linecap="round"/><path d="M148 146Q176 162 170 186" fill="none" stroke="#21508F" stroke-width="19" stroke-linecap="round"/><circle cx="174" cy="194" r="13" fill="#FFD23F" stroke="' + N + '" stroke-width="5"/>';
    var pernas = busto ? "" :
      '<path d="M78 236v56M122 236v56" stroke="' + N + '" stroke-width="27"/><path d="M78 236v56M122 236v56" stroke="#9DB4D0" stroke-width="17"/>' +
      '<path d="M69 262h18M113 262h18" stroke="#6C88AB" stroke-width="5"/>' +
      '<path d="M50 316q0-24 24-26h20v26zM106 316v-26h20q24 2 24 26z" fill="#FF8A1F" stroke="' + N + '" stroke-width="5" stroke-linejoin="round"/><path d="M50 317h42M108 317h42" stroke="#EAF6FF" stroke-width="8" stroke-linecap="round"/>';
    return '<svg class="pino" viewBox="' + (busto ? "-2 -10 232 218" : "-2 -10 232 336") + '" role="img" aria-label="Pino">' + pernas + braE +
      '<rect x="88" y="106" width="24" height="22" fill="#9DB4D0" stroke="' + N + '" stroke-width="5"/>' +
      // tronco laranja com o painel do batimento, igual ao Pino crianca
      '<rect x="48" y="124" width="104" height="118" rx="18" fill="#FF8A1F" stroke="' + N + '" stroke-width="5"/>' +
      '<rect x="70" y="150" width="60" height="38" rx="7" fill="#0E2A55" stroke="' + N + '" stroke-width="4"/><path class="p-ecg" d="M74 170h12l5-11 8 20 6-13 4 4h17" fill="none" stroke="#35C2FF" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>' +
      // jaqueta aberta
      '<path d="M66 124h12l-8 24v94H64q-16 0-16-18v-82q0-16 18-18zM134 124h-12l8 24v94h6q16 0 16-18v-82q0-16-18-18z" fill="#21508F" stroke="' + N + '" stroke-width="5" stroke-linejoin="round"/>' +
      '<path d="M70 126l22 0-10 22zM130 126l-22 0 10 22z" fill="#35C2FF" stroke="' + N + '" stroke-width="4" stroke-linejoin="round"/>' +
      '<path d="M51 214h18M131 214h18" stroke="#FFD23F" stroke-width="6"/>' +
      '<rect x="66" y="222" width="68" height="16" rx="4" fill="#33435E" stroke="' + N + '" stroke-width="4"/><rect x="92" y="219" width="17" height="21" rx="4" fill="#FFD23F" stroke="' + N + '" stroke-width="4"/>' +
      braD + cabeca(humor) + '</svg>';
  };
  PLAY.pinoRosto = function (h) { return '<svg class="pino" viewBox="18 -8 164 126" aria-hidden="true">' + cabeca(h || "normal") + '</svg>'; };
})();

/* ---------- pecas de cenario (mesmo contorno do Pino) ---------- */
(function () {
  var N = "#071226", S = ' stroke="' + N + '" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
  var A = PLAY.arte = {};
  A.motor = function (x, y, on) {
    return '<g transform="translate(' + x + ' ' + y + ')"><path d="M14 74h70l8 14H6z" fill="#33435E"' + S + '/><rect x="0" y="14" width="98" height="62" rx="14" fill="#1E9BFF"' + S + '/><path d="M22 18v54M38 18v54M54 18v54M70 18v54" stroke="#0D5FA8" stroke-width="5"/><rect x="26" y="0" width="38" height="18" rx="4" fill="#9DB4D0"' + S + '/><rect x="98" y="38" width="20" height="13" fill="#B8C9DE"' + S + '/>' +
      '<g class="' + (on ? "gira" : "") + '"><circle cx="128" cy="44" r="25" fill="#FF8A1F"' + S + '/><path d="M128 23v42M107 44h42" stroke="' + N + '" stroke-width="6"/><circle cx="128" cy="44" r="7" fill="#EAF6FF"' + S + '/></g></g>';
  };
  A.engrenagem = function (x, y, r, cor) {
    var d = "", n = 8, i, a;
    for (i = 0; i < n; i++) { a = i * 360 / n; d += '<rect x="' + (-r * .2) + '" y="' + (-r * 1.25) + '" width="' + r * .4 + '" height="' + r * .5 + '" rx="2" transform="rotate(' + a + ')" fill="' + (cor || "#B8C9DE") + '" stroke="' + N + '" stroke-width="3"/>'; }
    return '<g transform="translate(' + x + ' ' + y + ')">' + d + '<circle r="' + r + '" fill="' + (cor || "#B8C9DE") + '" stroke="' + N + '" stroke-width="3.5"/><circle r="' + r * .38 + '" fill="#33435E" stroke="' + N + '" stroke-width="3"/></g>';
  };
  A.caixa = function (x, y, w) { return '<g transform="translate(' + x + ' ' + y + ')"><rect width="' + w + '" height="' + w * .78 + '" rx="3" fill="#D9A05B"' + S + '/><path d="M' + w * .4 + ' 2h' + w * .2 + 'v' + w * .3 + 'h-' + w * .2 + 'z" fill="#F3D29B"/></g>'; };
  A.esteira = function (x, y, w, on) {
    var r = "", i, n = Math.floor(w / 34);
    for (i = 0; i <= n; i++) r += '<g class="' + (on ? "gira" : "") + '"><circle cx="' + (x + 12 + i * (w - 24) / n) + '" cy="' + (y + 13) + '" r="8" fill="#9DB4D0"' + S + '/><path d="M' + (x + 7 + i * (w - 24) / n) + ' ' + (y + 13) + 'h10" stroke="' + N + '" stroke-width="2.5"/></g>';
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="26" rx="13" fill="#33435E"' + S + '/>' + r;
  };
  A.sensor = function (tipo) {   // viewBox 0 0 62 50
    var cor = { indutivo: "#1E9BFF", capacitivo: "#FFD23F", optico: "#FF5C5C" }[tipo];
    if (tipo === "optico") return '<rect x="14" y="8" width="26" height="34" rx="6" fill="#33435E"' + S + '/><circle cx="40" cy="25" r="9" fill="' + cor + '"' + S + '/><circle cx="21" cy="15" r="3" fill="#3FD98B"/><path d="M2 25h12" stroke="' + N + '" stroke-width="6"/>';
    return '<path d="M2 25h12" stroke="' + N + '" stroke-width="6"/><rect x="10" y="14" width="34" height="22" rx="3" fill="#B8C9DE"' + S + '/><path d="M18 15v20M25 15v20M32 15v20" stroke="#6C88AB" stroke-width="3"/><rect x="42" y="12" width="12" height="26" rx="4" fill="' + cor + '"' + S + '/>';
  };
  A.braco = function (x, y, c) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (c || 1) + ')"><g class="balanca"><path d="M0 0L-24-58 40-92" fill="none" stroke="' + N + '" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/><path d="M0 0L-24-58 40-92" fill="none" stroke="#FF8A1F" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/><circle cx="-24" cy="-58" r="9" fill="#EAF6FF"' + S + '/><path d="M32-88v22M50-88v22M32-88h18" fill="none" stroke="' + N + '" stroke-width="11"/><path d="M32-88v22M50-88v22M32-88h18" fill="none" stroke="#B8C9DE" stroke-width="5"/></g><path d="M-30 26q0-28 30-28t30 28z" fill="#1E9BFF"' + S + '/></g>';
  };
  A.painel = function (x, y, on) {
    return '<g transform="translate(' + x + ' ' + y + ')"><rect width="92" height="104" rx="7" fill="#9DB4D0"' + S + '/><rect x="10" y="10" width="72" height="84" rx="4" fill="#33435E"' + S + '/><rect x="17" y="17" width="26" height="28" rx="3" fill="#EAF6FF"' + S + '/><rect x="49" y="17" width="26" height="28" rx="3" fill="#EAF6FF"' + S + '/><path d="M30 48q0 16 16 16t16 22M62 48q0 12-24 14t-14 26" fill="none" stroke="#FF8A1F" stroke-width="4"/><circle cx="30" cy="31" r="5" fill="' + (on ? "#3FD98B" : "#FF5C5C") + '"/><circle cx="62" cy="31" r="5" fill="' + (on ? "#3FD98B" : "#5A6B85") + '"/></g>';
  };
  // fundo das salas do predio (viewBox 180x190)
  function parede(on, w) { return '<rect width="' + w + '" height="190" fill="' + (on ? "#A9D6F8" : "#122848") + '"/><path d="M0 60h' + w + 'M0 110h' + w + 'M45 0v60M120 0v60M80 60v50M155 60v50" stroke="' + (on ? "#8FC2EA" : "#17345C") + '" stroke-width="3"/><rect y="132" width="' + w + '" height="58" fill="' + (on ? "#7C98BC" : "#22395B") + '"/>' + (on ? '<path d="M' + (w / 2 - 14) + ' 0h28l52 132h-132z" fill="#fff" opacity=".45"/><rect x="' + (w / 2 - 18) + '" width="36" height="9" rx="3" fill="#FFD23F" stroke="#071226" stroke-width="3"/>' : ''); }
  A.salas = {
    motor: function (on) { return parede(on, 180) + '<g class="arte"><g transform="translate(16 48)">' + A.motor(0, 0, on) + '</g></g>'; },
    sensor: function (on) { return parede(on, 180) + '<g class="arte">' + (on ? '<g class="anda">' : '<g>') + A.engrenagem(40, 92, 14) + A.engrenagem(100, 92, 14) + '</g>' + A.esteira(-8, 108, 196, on) + '</g>'; },
    robo: function (on) { return parede(on, 180) + '<g class="arte">' + A.braco(84, 110, 1) + '</g>'; },
    painel: function (on) { return parede(on, 180) + '<g class="arte">' + A.painel(44, 28, on) + '</g>'; },
    linha: function (on) { return parede(on, 380) + '<g class="arte">' + A.painel(18, 24, on) + (on ? '<g class="anda">' : '<g>') + A.caixa(150, 78, 34) + A.caixa(210, 78, 34) + '</g>' + A.esteira(126, 106, 262, on) + A.braco(318, 98, .72) + '</g>'; }
  };
  A.estrela = function (on) { return '<svg viewBox="0 0 24 24"><path d="M12 2l3 6.6 7 .8-5.200 4.900 1.400 7L12 17.800 5.800 21.300l1.400-7L2 9.400l7-.8z" fill="' + (on ? "#FFD23F" : "#C3D0E0") + '" stroke="' + N + '" stroke-width="1.6" stroke-linejoin="round"/></svg>'; };
  // horizonte da tela inicial
  /** horizonte da tela inicial: n = salas consertadas (0 a 5). Janela apagada acende conforme o conserto. */
  A.horizonte = function (n) {
    var J = [[292, 170], [330, 170], [368, 170], [512, 170], [550, 170], [588, 170], [292, 206], [330, 206], [368, 206], [512, 206], [550, 206], [588, 206], [292, 242], [330, 242], [368, 242], [512, 242], [550, 242], [588, 242]], luz = Math.round(J.length * n / 5), ord = [4, 13, 7, 0, 16, 10, 2, 15, 5, 11, 8, 1, 17, 6, 12, 3, 14, 9], s = "";
    ord.forEach(function (k, i) { s += '<rect x="' + J[k][0] + '" y="' + J[k][1] + '" width="24" height="19" rx="2" fill="' + (i < luz ? "#FFD23F" : "#33435E") + '" stroke="#0B1F45" stroke-width="3"/>'; });
    var fum = n >= 5 ? '<g fill="#fff" class="pisca2"><circle cx="318" cy="34" r="17"/><circle cx="342" cy="16" r="22"/><circle cx="374" cy="66" r="12"/><circle cx="391" cy="50" r="16"/></g>' : "";
    return '<svg class="fundo" viewBox="0 0 900 380" aria-hidden="true"><circle cx="606" cy="92" r="28" fill="#FFD23F" stroke="#0B1F45" stroke-width="5"/><g fill="#fff"><path d="M90 96a22 22 0 0 1 42-10 18 18 0 0 1 30 10zM700 74a26 26 0 0 1 50-12 20 20 0 0 1 34 12zM590 130a16 16 0 0 1 30-8 14 14 0 0 1 24 8z"/></g><path d="M0 250h110v-60h90v60h90v130H0zM610 250h80v-90h70v90h140v130H610z" fill="#A9D6F8"/>' + fum + '<g fill="#E9EFF7" stroke="#0B1F45" stroke-width="5" stroke-linejoin="round"><path d="M302 150V62h32v88zM352 150V88h28v62z"/><path d="M262 380V140l66-42v42l66-42v42l66-42v42l66-42v42h112v240z"/></g><path d="M304 78h28M354 102h24" stroke="#FF8A1F" stroke-width="10"/><path d="M265 312h370v40H265z" fill="#1E9BFF"/>' + s + '<path d="M-1500 350h3900v40H-1500z" fill="#7CC576"/><path d="M-1500 350h3900" stroke="#0B1F45" stroke-width="5"/></svg>';
  };
  A.ico = {
    painel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linejoin="round" stroke-linecap="round"><rect x="4" y="3" width="16" height="18" rx="3"/><circle cx="12" cy="10" r="3"/><path d="M8 17h8"/></svg>',
    fabrica: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linejoin="round" stroke-linecap="round"><path d="M3 21V10l6 4v-4l6 4V4h5v17zM8 17.500h2M14 17.500h2"/></svg>',
    rank: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="M7 4h10v6a5 5 0 0 1-10 0zM7 6H3.500q0 5 4 5M17 6h3.500q0 5-4 5M12 15v5M8 20h8"/></svg>',
    evol: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linejoin="round" stroke-linecap="round"><path d="M4 20v-5M10 20v-9M16 20V6M21 9l-5-5-5 5"/></svg>'
  };
  function c(p) { return '<svg viewBox="0 0 48 48"><path d="M24 3l18 7v14q0 14-18 21Q6 38 6 24V10z" fill="#FF8A1F" stroke="' + N + '" stroke-width="3.500" stroke-linejoin="round"/><g fill="none" stroke="' + N + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' + p + '</g></svg>'; }
  A.medalha = { chave: c('<path d="M16 32l12-12M26 14a6 6 0 1 0 8 8l-5 0-3-3z"/>'), check: c('<path d="M15 24l7 7 12-14"/>'), raio: c('<path d="M26 11l-9 14h7l-2 11 10-15h-7z" fill="#FFD23F"/>'), cad: c('<rect x="15" y="22" width="18" height="13" rx="2" fill="#FFD23F"/><path d="M18 22v-4a6 6 0 0 1 12 0v4"/>'), meio: c('<path d="M14 24h20M24 14v20M14 19v10M34 19v10"/>'), cod: c('<path d="M18 17l-6 7 6 7M30 17l6 7-6 7"/>'), fab: c('<path d="M13 34V21l7 5v-5l7 5V15h7v19z" fill="#FFD23F"/>'), est: c('<path d="M24 13l3.500 7 7.500 1-5.500 5 1.500 8-7-4-7 4 1.500-8-5.500-5 7.500-1z" fill="#FFD23F"/>') };
})();
