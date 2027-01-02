/* MecaTech LAB: registro das boas-vindas e do tempo de uso. Grava na PRIMEIRA aba da planilha, colunas:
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
    if (d.tipo === 'ping') return resp({ ok: atualizar(planilha().getSheets()[0], d) });
    var nome = limpa(d.nome);
    if (!nome) return resp({ ok: false });               /* só o nome é obrigatório */
    var sobrenome = limpa(d.sobrenome), cidade = limpa(d.cidade);
    var estado = String(d.estado || '').toUpperCase().trim();
    if (UFS.indexOf(estado) < 0) estado = '';
    var idade = parseInt(d.idade, 10);
    if (!(idade >= 5 && idade <= 99)) idade = '';
    var sh = planilha().getSheets()[0];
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
      var n = planilha().getSheets()[0].getLastRow() - 1;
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
