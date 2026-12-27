/* MECATECH PLAY - ranking.js
   Placar publico. Envia so o apelido escolhido, o XP e o tempo.
   O endereco e o do Apps Script da planilha do LAB (aba "Ranking PLAY"). */
window.PLAY = window.PLAY || {};
(function () {
  var URL_API = "https://script.google.com/macros/s/AKfycbzRqa11jUt2xULybgixqaRiEMcT5VUs8PO7uFBzpR0h8oDOhmqxFWKfRYKzvN454Bh-/exec";
  var A = ["Turbo", "Mega", "Ultra", "Super", "Hiper", "Nitro", "Cyber", "Astro", "Neo", "Giga", "Alfa", "Delta"];
  var B = ["Relé", "Sensor", "Pistão", "Robô", "Motor", "Fusível", "Torque", "Servo", "Laser", "Chip", "Volt", "Encoder", "Rolamento", "Parafuso", "Circuito", "Cilindro"];
  /* mesmo filtro do Apps Script. nome do placar: letras e números, 2 a 16 caracteres, sem telefone, link nem palavrão */
  var FEIO = ['porra','caralh','buceta','bucet','piroc','viado','viada','merda','foder','foda','fodid','fudid','fuder','cuzao','cuzin','arromb','xoxot','xerec','punhet','boquet','siriric','vagabund','piranh','rapariga','estupr','nazis','hitler','macaco','retardad','penis','vagina','corno','otario','desgrac','broxa','babaca','bosta','cacete','fuck','shit','bitch','nigg','porn','sexo','sexy','nude'];
  var FEIO1 = ['puta','puto','putas','putinha','putao','rola','viad','cu','cuz','pau','pica','pinto','rabo','bct','fdp','pqp','vsf','vtnc','tnc','krl','crl','prr','pnc','ass','dick','cock','sex'];
  function nomePlacar(v) {
    var s = String(v || '').replace(/\s+/g, ' ').trim();
    if (!/^[A-Za-zÀ-ÖØ-öø-ÿ0-9 ]{2,16}$/.test(s) || !/[A-Za-zÀ-ÖØ-öø-ÿ]{2}/.test(s) || s.replace(/[^0-9]/g, '').length > 4) return '';
    var b = s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), l = b.replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a').replace(/5/g, 's').replace(/7/g, 't'), w = l.split(' '), u = function (x) { return x.replace(/(.)\1+/g, '$1'); };
  if (w.every(function (x) { return x.length < 2; })) w = [w.join('')];   /* p a l a v r a separada */
    if (FEIO.some(function (x) { return w.some(function (y) { return u(y).indexOf(u(x)) >= 0; }); })) return '';
    if (w.concat(b.split(' ')).some(function (p) { return FEIO1.indexOf(p) >= 0 || FEIO1.indexOf(u(p)) >= 0; })) return '';
    return s;
  }
  function s(l) { return l[Math.floor(Math.random() * l.length)]; }
  function pede(url, op) {
    return new Promise(function (ok, ruim) { var t = setTimeout(function () { ruim(new Error("tempo")); }, 15000); fetch(url, op).then(function (r) { return r.json(); }).then(function (j) { clearTimeout(t); j && j.ok ? ok(j) : ruim(new Error(j && j.motivo || "recusado")); }, function (e) { clearTimeout(t); ruim(e); }); });
  }
  function manda(d) { d.tipo = "placar"; return pede(URL_API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(d) }); }
  PLAY.ranking = {
    apelido: function () { var n; do n = s(A) + " " + s(B); while (n.length > 13); return n + " " + (10 + Math.floor(Math.random() * 90)); },
    nome: nomePlacar,
    /** primeiro nome de quem ja se identificou no LAB (fica so neste aparelho ate a pessoa tocar em Entrar) */
    doLab: function () { try { var v = JSON.parse(localStorage.getItem("mt_visitante") || "null"); return nomePlacar(String(v && v.nome || "").trim().split(" ")[0].slice(0, 16)); } catch (e) { return ""; } },
    previa: !/github\.io$|^localhost$/.test(location.hostname),
    codigo: function () { var c = "p", a = new Uint8Array(18); crypto.getRandomValues(a); a.forEach(function (x) { c += (x % 36).toString(36); }); return c; },
    envia: function (id, nome, xp, tempo) { return manda({ id: id, nome: nome, xp: xp, tempo: tempo }); },
    sai: function (id) { return manda({ id: id, sair: 1 }); },
    lista: function () { return pede(URL_API + "?acao=ranking&t=" + Date.now()); }
  };
})();
