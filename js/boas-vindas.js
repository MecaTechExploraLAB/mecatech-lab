/* MecaTech LAB: entrada (só na página inicial).
   Pergunta só o primeiro nome; guarda no navegador e envia à planilha. */
(function () {
  'use strict';
  var MTA = window.MTA, C = window.MT_CONFIG || {};
  if (!MTA) return;
  function saudar() { var n = MTA.nome(), d = MTA.dados() || {}, el = document.getElementById('saud'); if (el && n) { el.textContent = 'Oi, ' + n + '!'; el.hidden = false; } ligarCorredor(); }
  ligarCorredor(); /* o passeio 3D é opcional e fica disponível para todos */
  function ligarCorredor() {
    var b = document.getElementById('btn-corredor'); if (!b) return;
    b.hidden = false; b.onclick = function () { location.href = 'praca/'; };
  }
  /* modo administrador (neste aparelho): não registra nada na planilha. ?adm=off desliga. */
  var ADM = '**rudson';
  try { if (/[?&]adm=off\b/.test(location.search)) localStorage.removeItem('mt_adm'); } catch (e) {}
  function ehAdm() { try { return localStorage.getItem('mt_adm') === '1'; } catch (e) { return false; } }
  function entrarAdm() { try { localStorage.setItem('mt_adm', '1'); } catch (e) {} MTA.salvar({ nome: 'MecaTech', sobrenome: '', idade: '', cidade: '', estado: '', adm: 1, ts: new Date().toISOString() }); saudar(); }
  var pulou = false; try { pulou = sessionStorage.getItem('mt_pulou') === '1'; } catch (e) {}
  if (ehAdm()) { if (!MTA.dados()) entrarAdm(); else saudar(); return; }
  if (MTA.dados()) { saudar(); return; }
  /* a janela do nome não aparece mais sozinha: só abre com ?entrar no endereço */
  if (pulou || !/[?&]entrar\b/.test(location.search)) return;
  /* nova entrada: esquece quem usou antes neste aparelho e cadastra de novo */
  try { localStorage.removeItem('mt_visitante'); } catch (e) {}

  var PEQ = ['da', 'de', 'do', 'das', 'dos', 'e'];
  function limpa(t) { return String(t || '').replace(/\s+/g, ' ').trim(); }
  function palavra(w) { return w.toLocaleLowerCase('pt-BR').replace(/(^|['’-])(\p{L})/gu, function (m, a, c) { return a + c.toLocaleUpperCase('pt-BR'); }); }
  function bonito(t) { var p = limpa(t).split(' '); return p.map(function (w) { return p.length > 1 && PEQ.indexOf(w.toLowerCase()) >= 0 ? w.toLowerCase() : palavra(w); }).join(' '); }
  var NOME = /^\p{L}[\p{L}'’ -]{1,59}$/u;
  function agoraSP() { var m = new Date().toLocaleString('sv-SE', { timeZone: 'America/Sao_Paulo' }).match(/(\d{4})-(\d{2})-(\d{2}) (\d{2}:\d{2}:\d{2})/); return m ? m[3] + '/' + m[2] + '/' + m[1] + ' ' + m[4] : ''; }
  function enviar(d) {
    if (!C.urlPlanilha) { console.warn('urlPlanilha não configurada: a entrada não foi enviada.'); return; }
    fetch(C.urlPlanilha, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(d), keepalive: true }).catch(function () {});
  }

  /* janela: um campo só, o primeiro nome */
  var ov = document.createElement('div'); ov.id = 'bv'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-labelledby', 'bv-t');
  ov.innerHTML = '<form class="bv-card bv-um" id="bv-f1" novalidate><h2 id="bv-t">Laboratório virtual grátis</h2><p class="bv-oq">Treine defeitos de máquina, circuitos e robô industrial no celular. Aqui dá para errar sem quebrar nada.</p><label for="bv-in">Como podemos te chamar?</label>' +
    '<input id="bv-in" type="text" maxlength="40" autocomplete="given-name" aria-describedby="bv-e" placeholder="Só o primeiro nome"><p id="bv-e" role="alert"></p>' +
    '<button class="btn btn-primary" type="submit">Entrar grátis</button>' +
    (C.permitirPular !== false ? '<button id="bv-sair" type="button">Entrar sem dizer o nome</button>' : '') +
    '<p class="bv-priv">Guardamos o nome, a data, o tempo de uso e os laboratórios abertos. <a href="privacidade.html" target="_blank" rel="noopener">Privacidade</a></p></form>';
  document.body.appendChild(ov); ov.classList.add('on'); document.body.style.overflow = 'hidden'; window.__mtPorta = true;
  var $ = function (i) { return document.getElementById(i); }, inp = $('bv-in');
  function fechar() { ov.classList.remove('on'); document.body.style.overflow = ''; window.__mtPorta = false; window.scrollTo(0, 0); }
  if ($('bv-sair')) $('bv-sair').onclick = function () { try { sessionStorage.setItem('mt_pulou', '1'); } catch (e) {} fechar(); };
  if (window.matchMedia && window.matchMedia('(pointer:fine)').matches) inp.focus();
  $('bv-f1').addEventListener('submit', function (e) {
    e.preventDefault();
    if (inp.value.trim().toLowerCase() === ADM) { fechar(); entrarAdm(); return; }
    var v = bonito(inp.value);
    if (!NOME.test(v)) { $('bv-e').textContent = 'Digite seu nome só com letras.'; inp.focus(); return; }
    var p = v.split(' '), id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    var d = { nome: p[0], sobrenome: p.slice(1).join(' '), idade: '', cidade: '', estado: '', id: id };
    MTA.salvar(Object.assign({ ts: new Date().toISOString() }, d)); enviar(Object.assign({ dataHora: agoraSP() }, d));
    fechar(); saudar();
  });
})();
