/* MecaTech LAB: registro das boas-vindas e do tempo de uso. Grava na aba "Visitas" da planilha, colunas:
   A Nome | B Sobrenome | C Idade | D Cidade | E Estado | F Data e Hora (entrada)
   G Último sinal | H Tempo ativo (min) | I Laboratórios (tempo em cada) | J Saiu pelo botão | K Código da visita | L Compartilhou
   As linhas antigas (A a F) continuam valendo. Cole este código em Extensões > Apps Script, na própria planilha,
   e publique de novo (Implantar > Gerenciar implantações > lápis > Nova versão > Implantar). */

/* Só preencha se este script NÃO foi criado por Extensões > Apps Script dentro da planilha. */
var ID_PLANILHA = '';
var CAB2 = ['Último sinal', 'Tempo ativo (min)', 'Laboratórios (tempo em cada)', 'Saiu pelo botão', 'Código da visita', 'Compartilhou'];
var UFS = ['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'];

function planilha() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss && ID_PLANILHA) ss = SpreadsheetApp.openById(ID_PLANILHA);
  return ss;
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var d = JSON.parse(e.postData.contents);
    if (d.tipo === 'placar') return resp(placar(d));     /* ranking do MECATECH PLAY */
    if (d.tipo === 'certificado') return resp(certificar(d));   /* prova do MecaTech Treinamentos */
    if (d.tipo === 'ping') { var at = atualizar(abaVisitas(), d); resumoSePuder(60); return resp({ ok: at }); }
    var nome = limpa(d.nome);
    if (!nome) return resp({ ok: false });               /* só o nome é obrigatório */
    var sobrenome = limpa(d.sobrenome), cidade = limpa(d.cidade);
    var estado = String(d.estado || '').toUpperCase().trim();
    if (UFS.indexOf(estado) < 0) estado = '';
    var idade = parseInt(d.idade, 10);
    if (!(idade >= 5 && idade <= 99)) idade = '';
    var sh = abaVisitas();
    if (sh.getLastRow() === 0) sh.getRange(1, 1, 1, 6).setValues([['Nome', 'Sobrenome', 'Idade', 'Cidade', 'Estado', 'Data e Hora']]);
    if (sh.getRange(1, 7).getValue() !== CAB2[0] || sh.getRange(1, 11).getValue() !== CAB2[4] || sh.getRange(1, 12).getValue() !== CAB2[5]) sh.getRange(1, 7, 1, 6).setNumberFormat('@').setValues([CAB2]);
    var id = codigo(d.id);
    var dataHora = Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'dd/MM/yyyy HH:mm:ss');
    var linha = sh.getLastRow() + 1;
    sh.getRange(linha, 1, 1, 11).setNumberFormat('@');  /* texto: nunca interpretado como fórmula */
    sh.getRange(linha, 3).setNumberFormat('0');          /* a idade fica como número, para médias */
    sh.getRange(linha, 1, 1, 11).setValues([[nome, sobrenome, idade, cidade, estado, dataHora, dataHora, '', '', '', id]]);
    if (id) CacheService.getScriptCache().put('r' + id, String(linha), 21600);
    try { CacheService.getScriptCache().remove('total'); } catch (x) {}
    resumoSePuder(0);
    return resp({ ok: true });
  } catch (err) {
    return resp({ ok: false });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

/* atualiza a linha da visita com os valores acumulados: último sinal, tempo ativo, tempo por laboratório, saída */
function atualizar(sh, d) {
  var id = codigo(d.id);
  if (!id) return false;
  var linha = achar(sh, id);
  if (!linha) return false;
  var seg = Math.max(0, Math.min(Number(d.ativoSeg) || 0, 86400));
  var dataHora = Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'dd/MM/yyyy HH:mm:ss');
  var lista = [];
  var labs = d.labs && typeof d.labs === 'object' ? d.labs : {};
  Object.keys(labs).slice(0, 12).forEach(function (k) {
    var s = Math.max(0, Math.min(Number(labs[k]) || 0, 86400));
    if (s >= 5) lista.push([limpa(k).slice(0, 30), s]);
  });
  lista.sort(function (a, b) { return b[1] - a[1]; });
  var txt = lista.map(function (x) { return x[0] + ' ' + (x[1] < 60 ? '<1' : Math.round(x[1] / 60)) + ' min'; }).join(' · ');
  sh.getRange(linha, 7, 1, 3).setNumberFormat('@').setValues([[dataHora, '', txt]]);
  sh.getRange(linha, 8).setNumberFormat('0.0').setValue(Math.round(seg / 6) / 10);
  if (d.fim) sh.getRange(linha, 10).setNumberFormat('@').setValue('Sim');
  if (d.compart && d.compart.length) sh.getRange(linha, 12).setNumberFormat('@').setValue(d.compart.slice(0, 6).map(function (x) { return limpa(x).slice(0, 40); }).join(' · '));
  return true;
}

function achar(sh, id) {
  var cache = CacheService.getScriptCache(), r = cache.get('r' + id);
  if (r) return Number(r);
  var n = sh.getLastRow() - 1;
  if (n < 1) return 0;
  var f = sh.getRange(2, 11, n, 1).createTextFinder(id).matchEntireCell(true).findNext();
  if (!f) return 0;
  cache.put('r' + id, String(f.getRow()), 21600);
  return f.getRow();
}
function codigo(v) { var s = String(v || '').toLowerCase(); return /^[a-z0-9]{6,30}$/.test(s) ? s : ''; }

/* doGet: sem parâmetros só confirma que está no ar; ?acao=contagem devolve o total de entradas (guardado 5 min em cache) */
function doGet(e) {
  if (e && e.parameter && e.parameter.acao === 'certificado') return resp(conferir(e.parameter.cod));
  if (e && e.parameter && e.parameter.acao === 'ranking') return resp({ ok: true, lista: ranking() });
  if (e && e.parameter && e.parameter.acao === 'contagem') {
    var cache = CacheService.getScriptCache(), t = cache.get('total');
    if (t === null) {
      var n = abaVisitas().getLastRow() - 1;
      t = String(Math.max(0, n)); cache.put('total', t, 300);
    }
    return resp({ ok: true, total: parseInt(t, 10) });
  }
  return resp({ ok: true, servico: 'registro de entradas e tempo de uso' });
}
function limpa(v) { return String(v || '').replace(/\s+/g, ' ').trim().slice(0, 60); }
function resp(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }


/* ---------- MECATECH PLAY: ranking ----------
   Aba "Ranking PLAY" (criada sozinha, no fim): A Código | B Apelido | C XP | D Tempo (s) | E Atualizado
   O apelido é o que a pessoa escreveu para aparecer no placar. O código nunca é devolvido pelo site.
   Para tirar alguém do placar, apague a linha dele nesta aba. */
var PLAY_ABA = 'Ranking PLAY', PLAY_XP_MAX = 1000;
/* nome do placar: letras e números, 2 a 16 caracteres, sem telefone, link nem palavrão */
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
function abaPlay() {
  var ss = planilha(), sh = ss.getSheetByName(PLAY_ABA);
  if (!sh) { sh = ss.insertSheet(PLAY_ABA, ss.getSheets().length); sh.getRange(1, 1, 1, 5).setValues([['Código', 'Apelido', 'XP', 'Tempo (s)', 'Atualizado']]); }
  return sh;
}
function placar(d) {
  var id = codigo(d.id); if (id.length < 12) return { ok: false };
  var sh = abaPlay(), n = sh.getLastRow() - 1, linha = 0;
  if (n > 0) { var f = sh.getRange(2, 1, n, 1).createTextFinder(id).matchEntireCell(true).findNext(); if (f) linha = f.getRow(); }
  if (d.sair) { if (linha) sh.deleteRow(linha); CacheService.getScriptCache().remove('rkplay'); return { ok: true }; }
  var nome = nomePlacar(d.nome); if (!nome) return { ok: false, motivo: 'nome' };
  var xp = Math.round(Number(d.xp)), t = Math.round(Number(d.tempo));
  if (!(xp >= 1 && xp <= PLAY_XP_MAX) || !(t >= 5 && t <= 18000) || t < xp / 20) return { ok: false };   /* rápido demais: não aceita */
  if (linha) { var v = sh.getRange(linha, 3, 1, 2).getValues()[0]; if (Number(v[0]) > xp || (Number(v[0]) === xp && Number(v[1]) <= t)) return { ok: true }; }
  else { if (n >= 5000) return { ok: false }; linha = sh.getLastRow() + 1; }
  sh.getRange(linha, 1, 1, 2).setNumberFormat('@');
  sh.getRange(linha, 1, 1, 5).setValues([[id, nome, xp, t, Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'dd/MM/yyyy HH:mm:ss')]]);
  CacheService.getScriptCache().remove('rkplay');
  return { ok: true };
}
/* os 50 primeiros: mais XP; no empate, menos tempo */
function ranking() {
  var cache = CacheService.getScriptCache(), g = cache.get('rkplay'); if (g) return JSON.parse(g);
  var sh = planilha().getSheetByName(PLAY_ABA), n = sh ? sh.getLastRow() - 1 : 0;
  var l = n > 0 ? sh.getRange(2, 2, n, 3).getValues().filter(function (r) { return r[0] && Number(r[1]) > 0; }).map(function (r) { return { nome: String(r[0]), xp: Number(r[1]), tempo: Number(r[2]) }; }) : [];
  l.sort(function (a, b) { return b.xp - a.xp || a.tempo - b.tempo; }); l = l.slice(0, 50);
  cache.put('rkplay', JSON.stringify(l), 60); return l;
}


/* ---------- MECATECH TREINAMENTOS: certificados com código e QR Code ----------
   Aba "Certificados" (criada sozinha, no fim): A Código | B Nome | C Curso | D Carga horária | E Acertos | F Concluído em | G Pedido
   A prova é corrigida aqui: só ganha código quem acertou o mínimo. Para cancelar um certificado, apague a linha dele. */
var CERT_ABA = 'Certificados', CERT_LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
var CURSOS = { pneu: { nome: 'Pneumática e Hidráulica Industrial', horas: '5 horas', minimo: 14, gabarito: [0,2,1,0,3,1,3,1,0,1,2,3,0,0,2,2,2,3,1,2] } };
function abaCert() {
  var ss = planilha(), sh = ss.getSheetByName(CERT_ABA);
  if (!sh) { sh = ss.insertSheet(CERT_ABA, ss.getSheets().length); sh.getRange(1, 1, 1, 7).setValues([['Código', 'Nome', 'Curso', 'Carga horária', 'Acertos', 'Concluído em', 'Pedido']]); }
  return sh;
}
function nomeCert(v) {
  var s = limpa(v);
  return s.length >= 5 && /^[A-Za-zÀ-ÖØ-öø-ÿ.'’ -]+$/.test(s) && /[A-Za-zÀ-ÖØ-öø-ÿ]{2}.* .*[A-Za-zÀ-ÖØ-öø-ÿ]{2}/.test(s) ? s : '';
}
function certificar(d) {
  var c = Object.prototype.hasOwnProperty.call(CURSOS, d.curso) ? CURSOS[d.curso] : null, nome = nomeCert(d.nome), ped = codigo(d.pedido), r = d.respostas;
  if (!c || ped.length < 12 || !Array.isArray(r) || r.length !== c.gabarito.length) return { ok: false };
  if (!nome) return { ok: false, motivo: 'nome' };
  var ac = c.gabarito.filter(function (g, i) { return r[i] === g; }).length;
  if (ac < c.minimo) return { ok: false, motivo: 'nota' };
  var sh = abaCert(), n = sh.getLastRow() - 1;
  if (n > 0) {   /* mesmo pedido enviado de novo: devolve o mesmo certificado */
    var f = sh.getRange(2, 7, n, 1).createTextFinder(ped).matchEntireCell(true).findNext();
    if (f) { var v = sh.getRange(f.getRow(), 1, 1, 6).getDisplayValues()[0]; return { ok: true, codigo: v[0], nome: v[1], data: v[5] }; }
  }
  if (n >= 20000) return { ok: false };
  var cod = novoCodigo(sh, n), data = Utilities.formatDate(new Date(), 'America/Sao_Paulo', 'dd/MM/yyyy'), l = sh.getLastRow() + 1;
  sh.getRange(l, 1, 1, 7).setNumberFormat('@').setValues([[cod, nome, c.nome, c.horas, ac + '/' + c.gabarito.length, data, ped]]);
  return { ok: true, codigo: cod, nome: nome, data: data };
}
function novoCodigo(sh, n) {
  for (var t = 0; t < 5; t++) {
    var b = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Math.random()), s = 'MT';
    for (var i = 0; i < 8; i++) s += CERT_LETRAS.charAt((b[i] + 256) % 32);
    if (n < 1 || !sh.getRange(2, 1, n, 1).createTextFinder(s).matchEntireCell(true).findNext()) return s;
  }
  throw new Error('codigo');
}
function conferir(v) {
  var c = String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!/^MT[A-Z2-9]{8}$/.test(c)) return { ok: true, achou: false };
  var sh = planilha().getSheetByName(CERT_ABA), n = sh ? sh.getLastRow() - 1 : 0;
  var f = n > 0 ? sh.getRange(2, 1, n, 1).createTextFinder(c).matchEntireCell(true).findNext() : null;
  if (!f) return { ok: true, achou: false };
  var l = sh.getRange(f.getRow(), 1, 1, 6).getDisplayValues()[0];
  return { ok: true, achou: true, codigo: l[0], nome: l[1], curso: l[2], horas: l[3], data: l[5] };
}


/* ---------- ABA "RESUMO": o que está acontecendo, para ler de uma olhada ----------
   É refeita sozinha a cada visita e quando a planilha é aberta no computador. Não escreva nada nela: tudo sai da aba "Visitas". */
var RES_ABA = 'RESUMO', VIS_ABA = 'Visitas', COR = { n: '#0B1F45', l: '#FF8A1F', c: '#EAF2FC', g: '#5B6B86' };
function abaVisitas() {
  var ss = planilha(), sh = ss.getSheetByName(VIS_ABA) || ss.getSheetByName('Página1');
  if (sh) return sh;
  return ss.getSheets().filter(function (x) { return x.getRange('A1').getValue() === 'Nome' && x.getRange('F1').getValue() === 'Data e Hora'; })[0] || ss.getSheets()[0];
}
function onOpen() { if (!planilha().getSheetByName(RES_ABA)) arrumar(); else resumo(); grade(); gradeNova(); }
/* mudou algo na aba VÍDEOS: redesenha a grade */
function onEdit(e) { if (e && e.range && e.range.getSheet().getName() === VID_ABA) grade(); }
/* nunca atrapalha o registro: se der erro, a visita já foi gravada */
function resumoSePuder(seg) {
  try {
    var c = CacheService.getScriptCache(); if (seg && c.get('resumo')) return;
    if (seg) c.put('resumo', '1', seg);
    if (planilha().getSheetByName(RES_ABA)) resumo();
  } catch (x) {}
}
function dataDe(t) { var m = String(t).match(/^(\d\d)\/(\d\d)\/(\d{4}) (\d\d):(\d\d)/); return m ? { dia: m[3] + m[2] + m[1], curto: m[1] + '/' + m[2], hora: m[4] + ':' + m[5], sem: ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'][new Date(+m[3], m[2] - 1, +m[1], 12).getDay()] } : null; }
function diaMenos(n) { var d = new Date(); d.setDate(d.getDate() - n); return Utilities.formatDate(d, 'America/Sao_Paulo', 'yyyyMMdd'); }
/* "Jogo 2: garra (capa) <1 min · LAB 3 min" vira { 'Plantão': 0.5, 'LAB': 3 } */
function usos(t, junta) {
  var o = {};
  String(t || '').split(' · ').forEach(function (p) {
    var m = p.match(/^(.+) (<?\d+) min$/); if (!m) return;
    var n = m[1].replace(/ \((capa|fim)\)$/, '').replace(/^Jogo \d+: /, 'Plantão: ');
    if (junta) n = n.replace(/^Plantão: .*|^PLANTÃO$|^Plantão \d.*/, 'Plantão').replace(/^Comandos: .*/, 'Comandos elétricos').replace(/^Loja .*/, 'Loja');
    o[n] = (o[n] || 0) + (m[2].charAt(0) === '<' ? 0.5 : Number(m[2]));
  });
  return o;
}
function maiores(o, n) { return Object.keys(o).map(function (k) { return [k, o[k]]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, n); }
/* os números do topo são fórmulas: viram sozinhos quando muda o dia, também no celular */
function numeros(r, aba) {
  var f = "'" + aba + "'!F2:F", h = "'" + aba + "'!H2:H", d = 'TEXT(TODAY();"dd/mm/yyyy")&" *"', d7 = 'ARRAYFORMULA(TEXT(TODAY()-SEQUENCE(7;1;0);"dd/mm/yyyy")&" *")', m = 'SUMPRODUCT(SUMIF(' + f + ';' + d7 + ';' + h + '))/B4';
  abaCert();
  r.getRange('A4').setFormula('=COUNTIF(' + f + ';' + d + ')');
  r.getRange('B4').setFormula('=SUMPRODUCT(COUNTIF(' + f + ';' + d7 + '))');
  r.getRange('C4').setFormula('=COUNTIF(' + f + ';"*/*")');
  r.getRange('D4').setFormula('=IF(B4=0;"—";IF(' + m + '<1;"menos de 1 min";ROUND(' + m + ';0)&" min"))');
  r.getRange('E4').setFormula('=COUNTIF(' + "'" + CERT_ABA + "'!A2:A" + ';"MT*")');
}
function resumo() {
  var ss = planilha(), r = ss.getSheetByName(RES_ABA), v = abaVisitas(); if (!r || r.getSheetId() === v.getSheetId()) return;
  var n = v.getLastRow() - 1, L = (n > 0 ? v.getRange(2, 1, n, 12).getDisplayValues() : []).map(function (x) {
    return { nome: [x[0], x[1]].join(' ').trim(), d: dataDe(x[5]), min: x[7] === '' ? null : Number(x[7].replace(/\./g, '').replace(',', '.')), labs: x[8], extra: x[11] };
  }).filter(function (x) { return x.d; });
  var d30 = diaMenos(29), dia = {}, top = {}, de = {};
  L.forEach(function (x) {
    dia[x.d.dia] = (dia[x.d.dia] || 0) + 1; if (x.d.dia < d30) return;
    var u = usos(x.labs, true); delete u['Início']; Object.keys(u).forEach(function (k) { top[k] = (top[k] || 0) + u[k]; });
    var m = x.extra.match(/veio: ([^·]+)/), o = m ? m[1].trim() : 'Direto ou Google'; de[o] = (de[o] || 0) + 1;
  });
  r.getRange('A2').setValue('Atualizado em ' + Utilities.formatDate(new Date(), 'America/Sao_Paulo', "dd/MM 'às' HH:mm"));
  if (!r.getRange('A4').getFormula()) numeros(r, v.getName());
  var ult = L.slice(-40).reverse().map(function (x) {
    var saiu = x.nome === 'Saiu na entrada', u = usos(x.labs, false), m = x.extra.match(/veio: ([^·]+)/); if (Object.keys(u).length > 1) delete u['Início'];
    return [x.d.sem + ' ' + x.d.curto + ' • ' + x.d.hora, saiu ? 'Alguém (saiu na entrada)' : x.nome.replace('Visitante KIDS', 'Visitante do KIDS'),
      saiu || x.min === null ? 'só abriu' : x.min < 1 ? 'menos de 1 min' : Math.round(x.min) + ' min', maiores(u, 2).map(function (k) { return k[0]; }).join(' e ') || '—', m ? m[1].trim() : '—'];
  });
  while (ult.length < 40) ult.push(['', '', '', '', '']);
  r.getRange(8, 1, 40, 5).setNumberFormat('@').setValues(ult);
  function bloco(l, q, lista, un) {
    var mx = lista.reduce(function (m, x) { return Math.max(m, x[1]); }, 0), t = [];
    for (var i = 0; i < q; i++) { var x = lista[i]; t.push(x ? [x[0], x[1] ? new Array(Math.max(1, Math.round(x[1] / mx * 14)) + 1).join('█') + '  ' + Math.max(1, Math.round(x[1])) + un : '0'] : ['', '']); }
    r.getRange(l, 7, q, 2).setNumberFormat('@').setValues(t);
  }
  r.getRangeList(['H17', 'H28']).setFontColor('#FFFFFF');
  bloco(8, 7, [0, 1, 2, 3, 4, 5, 6].map(function (i) { var k = diaMenos(i), x = dataDe(k.slice(6) + '/' + k.slice(4, 6) + '/' + k.slice(0, 4) + ' 00:00'); return [x.sem + ' ' + x.curto, dia[k] || 0]; }), '');
  bloco(18, 8, maiores(top, 8), ' min');
  bloco(29, 6, maiores(de, 6), '');
}
/* cria o RESUMO e deixa as outras abas legíveis; não apaga nenhum registro */
function arrumar() {
  var ss = planilha(), v = abaVisitas(), r = ss.getSheetByName(RES_ABA);
  if (v.getName() !== VIS_ABA) v.setName(VIS_ABA);
  if (!r) r = ss.insertSheet(RES_ABA, 0);
  r.clear(); r.setHiddenGridlines(true); r.setTabColor(COR.l);
  [150, 200, 130, 260, 130, 24, 170, 230].forEach(function (w, i) { r.setColumnWidth(i + 1, w); });
  if (r.getMaxColumns() > 8) r.deleteColumns(9, r.getMaxColumns() - 8);
  r.getRange(1, 1, r.getMaxRows(), 8).setFontFamily('Barlow').setFontSize(11).setFontColor(COR.n).setVerticalAlignment('middle');
  r.getRange('A1:H1').setBackground(COR.n); r.getRange('A1').setValue('MecaTech: quem está entrando').setFontSize(18).setFontWeight('bold').setFontColor('#FFFFFF'); r.setRowHeight(1, 44);
  r.getRange('A2').setFontColor(COR.g).setFontSize(10);
  r.getRange('A3:E3').setValues([['HOJE', '7 DIAS', 'DESDE O COMEÇO', 'TEMPO MÉDIO (7 DIAS)', 'CERTIFICADOS']]).setFontSize(10).setFontWeight('bold').setFontColor(COR.g).setBackground(COR.c).setHorizontalAlignment('center');
  r.getRange('A4:E4').setFontSize(24).setFontWeight('bold').setBackground(COR.c).setHorizontalAlignment('center'); r.setRowHeight(4, 52); r.getRange('D4').setFontSize(18); r.getRange('A4').setFontColor('#C85A00');
  function tit(a, t) { r.getRange(a).setValue(t).setFontSize(13).setFontWeight('bold'); }
  tit('A6', 'Últimas visitas'); tit('G6', 'Visitas por dia'); tit('G16', 'O que mais usam (30 dias)'); tit('G27', 'De onde vieram (30 dias)');
  function cab(a, x) { r.getRange(a).setValues([x]).setBackground(COR.n).setFontColor('#FFFFFF').setFontWeight('bold').setFontSize(10); }
  cab('A7:E7', ['Quando', 'Quem', 'Ficou', 'O que mais usou', 'Veio de']); cab('G7:H7', ['Dia', 'Visitas']); cab('G17:H17', ['Lugar', 'Tempo somado']); cab('G28:H28', ['Origem', 'Visitas']);
  for (var i = 8; i < 48; i++) if (i % 2) r.getRange(i, 1, 1, 5).setBackground('#F5F8FD');
  ['H8:H14', 'H18:H25', 'H29:H34'].forEach(function (x) { r.getRange(x).setFontColor('#0B66D0').setFontSize(10); }); r.getRange('B8:B47').setFontWeight('bold');
  var c8 = r.getRange('C8:C47'), re = function (f, b, t) { return SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied(f).setBackground(b).setFontColor(t).setRanges([c8]).build(); };
  r.setConditionalFormatRules([re('=REGEXMATCH($C8;"^([5-9]|[0-9][0-9]+) min")', '#CDEFD6', '#0B5A2A'), re('=REGEXMATCH($C8;"^[1-4] min")', '#FFF0C2', '#6B4A00'), re('=$C8<>""', '#F1F3F6', '#5B6B86')]);
  r.setFrozenRows(1);
  /* demais abas: cabeçalho fixo, colunas do tamanho certo, códigos escondidos */
  [[v, 12, [130, 120, 60, 120, 60, 150, 150, 120, 420, 120, 120, 300], [3, 4, 5, 11]], [ss.getSheetByName(PLAY_ABA), 5, [120, 180, 80, 100, 160], [1]], [ss.getSheetByName(CERT_ABA), 7, [130, 240, 260, 120, 90, 120, 120], [7]]].forEach(function (x) {
    var s = x[0]; if (!s) return; s.setFrozenRows(1); s.setRowHeight(1, 32);
    s.getRange(1, 1, 1, x[1]).setBackground(COR.n).setFontColor('#FFFFFF').setFontWeight('bold').setVerticalAlignment('middle');
    x[2].forEach(function (w, i) { s.setColumnWidth(i + 1, w); });
    if (!s.getBandings().length) s.getRange(1, 1, s.getMaxRows(), x[1]).applyRowBanding(SpreadsheetApp.BandingTheme.LIGHT_GREY, true, false).setHeaderRowColor(COR.n).setFirstRowColor('#FFFFFF').setSecondRowColor('#F5F8FD');
    x[3].forEach(function (k) { s.hideColumns(k); });
  });
  resumo(); ss.setActiveSheet(r);
}


/* ---------- ABA "GRADE YOUTUBE": a programação do canal, em formato de emissora ----------
   Sai da aba "VÍDEOS" (Data | Dia | Hora | Tipo | Programa | Título | Link). Mudou lá, a grade se redesenha sozinha.
   Isto é só o mapa: mudar a data aqui NÃO muda a data no YouTube. */
var VID_ABA = 'VÍDEOS', GRA_ABA = 'GRADE YOUTUBE', NOV_ABA = 'GRADE NOVA (sugestão)';
var PROG = {
  'Mecatroninha aula': ['#FFB366', '#3A1B00'], 'Mecatroninha música': ['#FF9CCB', '#4A0728'], 'Aula técnica': ['#2F6FD6', '#FFFFFF'], 'Plantão': ['#D9443A', '#FFFFFF'],
  'Arduino do zero': ['#8FDCD0', '#053B34'], 'Curiosidade técnica': ['#DCD6FA', '#2A1A66'], 'Dica de bancada': ['#FFE38A', '#4A3600'], 'TCC': ['#D5DBE4', '#1E2B45']
};
var DIAS = ['SEGUNDA', 'TERÇA', 'QUARTA', 'QUINTA', 'SEXTA', 'SÁBADO', 'DOMINGO'];
function listaVideos() {
  var v = planilha().getSheetByName(VID_ABA); if (!v || v.getLastRow() < 2) return [];
  return v.getRange(2, 1, v.getLastRow() - 1, 7).getDisplayValues().map(function (x) {
    var m = x[0].match(/^(\d\d?)\/(\d\d?)\/(\d{4})/), h = x[2].match(/^(\d\d?):(\d\d)/); if (!m || !h) return null;
    return { d: new Date(+m[3], m[2] - 1, +m[1], 12), hh: +h[1], hora: ('0' + h[1]).slice(-2) + ':' + h[2], longo: x[3] === 'LONGO', prog: x[4], t: x[5].replace(/ \| (Mecatroninha|Música infantil).*$/, '').replace(/ (Música infantil|Marchinha).*$/, '') };
  }).filter(function (x) { return x; }).sort(function (a, b) { return a.d - b.d || (a.hora < b.hora ? -1 : 1); });
}
function segunda(d) { var x = new Date(d); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return x; }
function dm(d) { return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2); }
function novaAba(nome, pos) { var ss = planilha(), g = ss.getSheetByName(nome); if (!g) g = ss.insertSheet(nome, Math.min(pos, ss.getSheets().length)); return g; }
function grade() {
  var L = listaVideos(); if (!L.length) return;
  var ss = planilha(), g = novaAba(GRA_ABA, 1); g.clear(); g.clearConditionalFormatRules(); g.setHiddenGridlines(true); g.setTabColor('#D9443A');
  g.setColumnWidth(1, 92); for (var i = 2; i <= 8; i++) g.setColumnWidth(i, 168);
  var hj = new Date(); hj.setHours(0, 0, 0, 0); var F = L.filter(function (x) { return x.d >= hj; });
  var porDia = {}, d28 = new Date(hj.getTime() + 28 * 864e5), P = F.filter(function (x) { return x.d < d28; }), nl = P.filter(function (x) { return x.longo; }).length;
  P.forEach(function (x) { var k = x.d.toDateString(); porDia[k] = (porDia[k] || 0) + 1; });
  var cheios = Object.keys(porDia).filter(function (k) { return porDia[k] >= 3; }).length;
  var V = [], B = [], C = [], W = [], Z = [], T = [], linha = function (v, b, c, w, z, h) { V.push(v); B.push(b); C.push(c); W.push(w); Z.push(z); T.push(h); }, oito = function (x) { return [x, x, x, x, x, x, x, x]; };
  linha(['Grade do YouTube: o que já está programado', '', '', '', '', '', '', ''], oito(COR.n), oito('#FFFFFF'), oito('bold'), oito(18), 44);
  linha(['Próximas 4 semanas: ' + Math.round(P.length / 4) + ' vídeos por semana (' + nl + ' longos e ' + (P.length - nl) + ' Shorts no total). Em ' + cheios + ' dias saem 3 ou mais no mesmo dia.', '', '', '', '', '', '', ''], oito('#FFF4D6'), oito('#6B4A00'), oito('bold'), oito(12), 32);
  var pn = Object.keys(PROG).slice(0, 7); linha(['CORES'].concat(pn.map(function (k) { return k; })), [COR.c].concat(pn.map(function (k) { return PROG[k][0]; })), [COR.g].concat(pn.map(function (k) { return PROG[k][1]; })), oito('bold'), oito(10), 26);
  var s0 = segunda(F.length ? F[0].d : L[0].d), fim = L[L.length - 1].d, S = [['MANHÃ', 0, 12], ['TARDE', 12, 17], ['NOITE', 17, 20], ['20 H', 20, 24]];
  for (var s = s0; s <= fim; s = new Date(s.getTime() + 7 * 864e5)) {
    var dias = [0, 1, 2, 3, 4, 5, 6].map(function (k) { return new Date(s.getTime() + k * 864e5); });
    linha(['SEMANA'].concat(dias.map(function (d, k) { return DIAS[k] + ' ' + dm(d); })), oito(COR.n), oito('#FFFFFF'), oito('bold'), oito(10), 26);
    S.forEach(function (p) {
      var v = [p[0]], b = [COR.c], c = [COR.n], w = ['bold'], n = 0;
      dias.forEach(function (d) {
        var q = F.filter(function (x) { return x.d.toDateString() === d.toDateString() && x.hh >= p[1] && x.hh < p[2]; }); n = Math.max(n, q.length);
        q.sort(function (a, z) { return z.longo - a.longo; }); var cor = q.length ? PROG[q[0].prog] || ['#D5DBE4', '#1E2B45'] : ['#FFFFFF', COR.n];
        v.push(q.map(function (x) { return x.hora + (x.longo ? '  ▶ LONGO' : '  ⚡ Short') + '\n' + (x.t.length > 52 ? x.t.slice(0, 50) + '…' : x.t); }).join('\n')); b.push(cor[0]); c.push(cor[1]); w.push(q.length && q[0].longo ? 'bold' : 'normal');
      });
      if (n) linha(v, b, c, w, oito(9), n > 1 ? 104 : 62);
    });
  }
  var R = g.getRange(1, 1, V.length, 8); if (g.getMaxRows() < V.length) g.insertRowsAfter(g.getMaxRows(), V.length - g.getMaxRows());
  R.setNumberFormat('@').setValues(V).setBackgrounds(B).setFontColors(C).setFontWeights(W).setFontSizes(Z).setFontFamily('Barlow').setVerticalAlignment('middle').setWrap(true).setBorder(true, true, true, true, true, true, '#FFFFFF', SpreadsheetApp.BorderStyle.SOLID_MEDIUM);
  g.getRange(1, 1, 2, 8).setWrap(false).setBorder(false, false, false, false, false, false); g.getRange(3, 1, V.length - 2, 8).setHorizontalAlignment('center');
  var h0 = T[0], ini = 0; for (var r = 1; r <= T.length; r++) if (r === T.length || T[r] !== h0) { g.setRowHeights(ini + 1, r - ini, h0); ini = r; h0 = T[r]; }
  g.setFrozenRows(3);
}
/* a proposta de grade fixa. Só aparece se a aba ainda não existir: pode editar à vontade. */
function gradeNova() {
  var ss = planilha(); if (ss.getSheetByName(NOV_ABA) || !ss.getSheetByName(VID_ABA)) return;
  var g = novaAba(NOV_ABA, 2), n = COR.n; g.setHiddenGridlines(true); g.setTabColor('#22A06B'); g.setColumnWidth(1, 92); for (var i = 2; i <= 8; i++) g.setColumnWidth(i, 168);
  g.getRange(1, 1, 40, 8).setFontFamily('Barlow').setFontSize(11).setFontColor(n).setVerticalAlignment('middle').setWrap(true).setNumberFormat('@');
  g.getRange('A1:H1').setBackground(n).setFontColor('#FFFFFF').setWrap(false); g.getRange('A1').setValue('Grade nova: um vídeo por dia, sempre no mesmo lugar').setFontSize(18).setFontWeight('bold'); g.setRowHeight(1, 44);
  g.getRange('A2:H2').setBackground('#DFF5E8').setWrap(false); g.getRange('A2').setValue('SUGESTÃO. Nada foi mudado no canal ainda.').setFontWeight('bold').setFontColor('#0B5A2A'); g.setRowHeight(2, 30);
  var c = function (p) { return PROG[p]; }, q = [['18:00  ⚡ Short\nCuriosidade técnica', c('Curiosidade técnica')], ['20:00  ▶ LONGO\nAula técnica', c('Aula técnica')], ['09:00  ⚡ Short\nMecatroninha: versão em pé da aula de sábado', c('Mecatroninha aula')], ['18:00  ⚡ Short\nArduino do zero ou dica de bancada', c('Arduino do zero')], ['19:00  ⚡ ou ▶\nPlantão: ache o defeito', c('Plantão')], ['09:00  ▶ LONGO\nMecatroninha: aula da semana', c('Mecatroninha aula')], ['Sem vídeo\n(descanso do canal)', ['#F1F3F6', COR.g]]];
  g.getRange(4, 1, 1, 8).setValues([['SEMANA'].concat(DIAS)]).setBackground(n).setFontColor('#FFFFFF').setFontWeight('bold').setHorizontalAlignment('center'); g.setRowHeight(4, 28);
  g.getRange(5, 1, 1, 8).setValues([['TODA\nSEMANA'].concat(q.map(function (x) { return x[0]; }))]).setBackgrounds([[COR.c].concat(q.map(function (x) { return x[1][0]; }))]).setFontColors([[n].concat(q.map(function (x) { return x[1][1]; }))]).setFontWeight('bold').setHorizontalAlignment('center'); g.setRowHeight(5, 96);
  g.getRange('A6:H6').merge().setValue('MÚSICA DO MECATRONINHA: a cada 10 dias, às 09:00. Nesse dia ela sai sozinha, no lugar do vídeo do dia.').setBackground(PROG['Mecatroninha música'][0]).setFontColor(PROG['Mecatroninha música'][1]).setFontWeight('bold').setHorizontalAlignment('center'); g.setRowHeight(6, 36);
  var L = listaVideos(), hj = new Date(); hj.setHours(0, 0, 0, 0); L = L.filter(function (x) { return x.d >= hj; }); var J = L.filter(function (x) { return x.d < new Date(hj.getTime() + 28 * 864e5); });
  var ct = function (f) { return L.filter(f).length; }, mes = function (sem) { var d = new Date(hj.getTime() + sem * 7 * 864e5); return ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'][d.getMonth()] + ' de ' + d.getFullYear(); };
  var at = ct(function (x) { return x.longo && x.prog === 'Aula técnica'; }), ma = ct(function (x) { return x.longo && x.prog === 'Mecatroninha aula'; }), mu = ct(function (x) { return x.longo && x.prog === 'Mecatroninha música'; }), sh = ct(function (x) { return !x.longo && !/Mecatroninha/.test(x.prog) && x.prog !== 'Plantão'; }), pl = ct(function (x) { return x.prog === 'Plantão'; });
  var tb = [['HOJE x SUGESTÃO', 'Hoje', 'Sugestão'], ['Vídeos por semana', String(Math.round(J.length / 4)), '6'], ['Longos por semana', String(Math.round(J.filter(function (x) { return x.longo; }).length / 4)), '2 (+ música)'], ['Máximo no mesmo dia', '3', '1']];
  var es = [['O QUE JÁ ESTÁ PRONTO', 'Vídeos', 'Dura até'], ['Aula técnica (1 por semana)', String(at), mes(at)], ['Aula do Mecatroninha (1 por semana)', String(ma), mes(ma)], ['Música (a cada 10 dias)', String(mu), mes(mu * 10 / 7)], ['Shorts técnicos (2 por semana)', String(sh), mes(sh / 2)], ['Plantão (1 por semana)', String(pl), mes(pl)]];
  [[9, tb], [15, es]].forEach(function (x) { x[1].forEach(function (r, k) { var l = x[0] + k; g.getRange(l, 1, 1, 3).merge().setValue(r[0]); g.getRange(l, 4).setValue(r[1]); g.getRange(l, 5).setValue(r[2]); var z = g.getRange(l, 1, 1, 5); z.setBackground(k ? (k % 2 ? '#FFFFFF' : '#F5F8FD') : n).setFontColor(k ? n : '#FFFFFF').setFontWeight(k ? 'normal' : 'bold'); g.getRange(l, 4, 1, 2).setHorizontalAlignment('center').setFontWeight('bold'); g.setRowHeight(l, 30); }); });
  g.setFrozenRows(1);
}
/* deixa a lista "VÍDEOS" legível (roda uma vez, pelo montarGrades) */
function arrumaVideos() {
  var g = planilha().getSheetByName(VID_ABA); if (!g) return; var n = g.getLastRow();
  [96, 56, 64, 80, 170, 520, 230].forEach(function (w, i) { g.setColumnWidth(i + 1, w); });
  g.getRange(1, 1, n, 7).setFontFamily('Barlow').setFontSize(11).setVerticalAlignment('middle'); g.getRange(1, 1, n, 4).setHorizontalAlignment('center');
  g.getRange(1, 1, 1, 7).setBackground(COR.n).setFontColor('#FFFFFF').setFontWeight('bold'); g.setFrozenRows(1); if (!g.getFilter()) g.getRange(1, 1, n, 7).createFilter();
  var t = g.getRange('A2:G'), R = [SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=AND($A2<>"";$A2<TODAY())').setFontColor('#9AA5B5').setRanges([t]).build()];
  R.push(SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo('LONGO').setBackground(COR.n).setFontColor('#FFFFFF').setBold(true).setRanges([g.getRange('D2:D')]).build());
  Object.keys(PROG).forEach(function (k) { R.push(SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(k).setBackground(PROG[k][0]).setFontColor(PROG[k][1]).setRanges([g.getRange('E2:E')]).build()); });
  g.setConditionalFormatRules(R);
}
function montarGrades() { arrumaVideos(); grade(); gradeNova(); }
