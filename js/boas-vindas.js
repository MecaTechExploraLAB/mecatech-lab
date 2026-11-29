/* MecaTech LAB: conversa de boas-vindas com o assistente (só na página inicial).
   Pergunta nome, idade, sobrenome, cidade e estado; guarda no navegador e envia à planilha. */
(function () {
  'use strict';
  var MTA = window.MTA, C = window.MT_CONFIG || {};
  if (!MTA) return;
  function saudar() { var n = MTA.nome(), d = MTA.dados() || {}, el = document.getElementById('saud'); if (el && n) { el.textContent = 'Boas-vindas, ' + n + '.'; el.hidden = false; } ligarCorredor(); }
  ligarCorredor(); /* o passeio 3D é opcional e fica disponível para todos */
  function ligarCorredor() {
    var b = document.getElementById('btn-corredor'); if (!b) return;
    b.hidden = false; b.onclick = function () { var d = MTA.dados() || {}; if (window.MTCorredor) window.MTCorredor.abrir({ nome: d.nome }); };
  }
  /* modo administrador (neste aparelho): não registra nada na planilha. ?adm=off desliga. */
  var ADM = '**rudson';
  try { if (/[?&]adm=off\b/.test(location.search)) localStorage.removeItem('mt_adm'); } catch (e) {}
  function ehAdm() { try { return localStorage.getItem('mt_adm') === '1'; } catch (e) { return false; } }
  function entrarAdm() { try { localStorage.setItem('mt_adm', '1'); } catch (e) {} MTA.salvar({ nome: 'MecaTech', sobrenome: '', idade: '', cidade: '', estado: '', adm: 1, ts: new Date().toISOString() }); saudar(); }
  var pulou = false; try { pulou = sessionStorage.getItem('mt_pulou') === '1'; } catch (e) {}
  if (ehAdm()) { if (!MTA.dados()) entrarAdm(); else saudar(); return; }
  if (MTA.dados()) { saudar(); return; }
  if (pulou) return;
  /* nova entrada: esquece quem usou antes neste aparelho e cadastra de novo */
  try { localStorage.removeItem('mt_visitante'); } catch (e) {}

  var UFS = { AC: 'Acre', AL: 'Alagoas', AP: 'Amapá', AM: 'Amazonas', BA: 'Bahia', CE: 'Ceará', DF: 'Distrito Federal', ES: 'Espírito Santo', GO: 'Goiás', MA: 'Maranhão', MT: 'Mato Grosso', MS: 'Mato Grosso do Sul', MG: 'Minas Gerais', PA: 'Pará', PB: 'Paraíba', PR: 'Paraná', PE: 'Pernambuco', PI: 'Piauí', RJ: 'Rio de Janeiro', RN: 'Rio Grande do Norte', RS: 'Rio Grande do Sul', RO: 'Rondônia', RR: 'Roraima', SC: 'Santa Catarina', SP: 'São Paulo', SE: 'Sergipe', TO: 'Tocantins' };
  var PEQ = ['da', 'de', 'do', 'das', 'dos', 'e'], esc = MTA.esc;
  var reduz = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var espera = function (ms) { return new Promise(function (r) { setTimeout(r, window.__rapido || reduz ? 0 : ms); }); };
  function limpa(t) { return String(t || '').replace(/\s+/g, ' ').trim(); }
  function palavra(w) { return w.toLocaleLowerCase('pt-BR').replace(/(^|['’-])(\p{L})/gu, function (m, a, c) { return a + c.toLocaleUpperCase('pt-BR'); }); }
  function bonito(t) { var p = limpa(t).split(' '); return p.map(function (w) { return p.length > 1 && PEQ.indexOf(w.toLowerCase()) >= 0 ? w.toLowerCase() : palavra(w); }).join(' '); }
  var NOME = /^\p{L}[\p{L}'’ -]{1,59}$/u, CIDADE = /^\p{L}[\p{L}'’ .-]{1,59}$/u;
  function agoraSP() { var m = new Date().toLocaleString('sv-SE', { timeZone: 'America/Sao_Paulo' }).match(/(\d{4})-(\d{2})-(\d{2}) (\d{2}:\d{2}:\d{2})/); return m ? m[3] + '/' + m[2] + '/' + m[1] + ' ' + m[4] : ''; }
  function enviar(d) {
    if (!C.urlPlanilha) { console.warn('urlPlanilha não configurada: a entrada não foi enviada.'); return; }
    fetch(C.urlPlanilha, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(d), keepalive: true }).catch(function () {});
  }

  /* janela */
  var ov = document.createElement('div'); ov.id = 'bv'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Boas-vindas ao MecaTech LAB');
  ov.innerHTML = '<div class="bv-card"><div class="bv-h"><i></i><span>Assistente MecaTech LAB</span><em>online</em></div><div id="bv-chat" role="log" aria-live="polite"></div>' +
    '<form id="bv-f" novalidate><input id="bv-in" type="text" maxlength="60" autocomplete="off" aria-label="Sua resposta" disabled><select id="bv-uf" aria-label="Estado" hidden></select>' +
    '<button class="btn btn-primary" id="bv-env" type="submit" disabled>Enviar</button></form>' +
    '<button class="btn" id="bv-pular" type="button">Prefiro não informar</button><button class="btn btn-primary" id="bv-ok" type="button">OK, entendi</button>' +
    '<p class="bv-priv">A cada entrada, suas respostas são registradas, com data e hora, e também o tempo de uso e os laboratórios que você abrir, para personalizar a experiência e conhecer o público do MecaTech LAB. <a href="privacidade.html" target="_blank" rel="noopener">Política de privacidade</a>.' +
    (C.permitirPular !== false ? ' <button id="bv-sair" type="button">Prefiro não me identificar</button>' : '') + '</p></div>';
  document.body.appendChild(ov); ov.classList.add('on'); document.body.style.overflow = 'hidden';
  var $ = function (i) { return document.getElementById(i); };
  var chat = $('bv-chat'), f = $('bv-f'), inp = $('bv-in'), uf = $('bv-uf'), env = $('bv-env'), pularBt = $('bv-pular'), okBt = $('bv-ok');
  var UFOPT = '<option value="">Selecione o estado</option>' + Object.keys(UFS).map(function (k) { return '<option value="' + k + '">' + UFS[k] + ' (' + k + ')</option>'; }).join('');
  function fechar() { ov.classList.remove('on'); document.body.style.overflow = ''; }
  if ($('bv-sair')) $('bv-sair').onclick = function () { try { sessionStorage.setItem('mt_pulou', '1'); } catch (e) {} fechar(); };

  function bolha(cls, html) { var d = document.createElement('div'); d.className = 'bv-b ' + cls; d.innerHTML = html; chat.appendChild(d); chat.scrollTop = chat.scrollHeight; return d; }
  function ia(html) {
    var d = bolha('ia bv-dig', '<span></span><span></span><span></span>');
    return espera(650).then(function () { d.className = 'bv-b ia'; d.innerHTML = html; chat.scrollTop = chat.scrollHeight; });
  }
  /* faz uma pergunta e devolve o valor (ou null, se a pessoa preferir não informar) */
  function perguntar(texto, op) {
    return ia(texto).then(function () {
      return new Promise(function (res) {
        var ehUf = op.tipo === 'uf';
        if (ehUf) uf.innerHTML = UFOPT;
        inp.hidden = ehUf; uf.hidden = !ehUf; inp.value = ''; uf.value = ''; inp.placeholder = op.ph || ''; inp.inputMode = op.tipo === 'numero' ? 'numeric' : 'text';
        inp.disabled = false; env.disabled = false;
        pularBt.style.display = (op.pular && !C.exigirTudo) ? 'block' : 'none';
        (ehUf ? uf : inp).focus();
        function limparUi() { f.removeEventListener('submit', enviarFn); pularBt.onclick = null; inp.disabled = true; env.disabled = true; pularBt.style.display = 'none'; }
        function enviarFn(e) {
          e.preventDefault(); var v;
          if (op.adm && inp.value.trim().toLowerCase() === ADM) { limparUi(); res({ adm: true }); return; }
          if (ehUf) { v = uf.value; if (!v) { bolha('ia', 'Escolha uma opção da lista.'); return; } }
          else { v = op.fmt ? op.fmt(inp.value) : bonito(inp.value); if (!op.valida(v)) { bolha('ia', op.erro); return; } }
          limparUi(); bolha('eu', esc(ehUf ? uf.options[uf.selectedIndex].text : v)); res(v);
        }
        f.addEventListener('submit', enviarFn);
        pularBt.onclick = function () { limparUi(); bolha('eu', '<i>Prefiro não informar</i>'); res(null); };
      });
    });
  }
  function instrucoes(n) {
    return '<p><b>Tudo certo, ' + esc(n) + '!</b> Veja como funciona o MecaTech LAB:</p><ol class="mta-passos">' +
      '<li><b>Escolha um laboratório:</b> Multímetro, Circuitos, Robótica industrial, CLP ou Motor trifásico.</li>' +
      '<li><b>Desafios e modo livre:</b> cada laboratório tem desafios guiados e um modo livre para você explorar.</li>' +
      '<li><b>Ajuda:</b> nos botões <b>Dica</b> você encontra apoio quando travar. No robô, toque em <b>HABILITAR</b> antes de mover.</li></ol>' +
      '<p class="nota">Ao concluir os desafios de um laboratório, você recebe um certificado de conclusão.</p>';
  }
  var idadeFmt = function (v) { var m = String(v).match(/^\s*(\d{1,3})\s*(anos?)?\s*$/i); return m ? m[1] : String(v).trim(); };
  var idadeOk = function (v) { return /^\d{1,2}$/.test(v) && +v >= 5 && +v <= 99; };

  (async function () {
    await ia(/[?&]conv=1/.test(location.search) ? 'Olá! Um amigo convidou você para conhecer o <b>MecaTech LAB</b>, laboratórios virtuais gratuitos. Para personalizar a sua experiência, preciso de algumas informações.' : 'Olá! Seja bem-vindo ao <b>MecaTech LAB</b>. Para personalizar a sua experiência, preciso de algumas informações.');
    var nomeCompleto = await perguntar('Como posso chamar você? Pode digitar nome e sobrenome.', { adm: true, ph: 'Nome e sobrenome', valida: function (v) { return NOME.test(v); }, erro: 'Pode digitar o seu nome, usando letras?' });
    if (nomeCompleto && nomeCompleto.adm) { fechar(); entrarAdm(); return; }
    var partes = nomeCompleto.split(' '), nome = partes[0], sobrenome = partes.slice(1).join(' ');
    await ia('Prazer, <b>' + esc(nome) + '</b>!');
    var idadeTxt = await perguntar('Quantos anos você tem?', { ph: 'Sua idade', pular: true, fmt: idadeFmt, valida: idadeOk, erro: 'Pode digitar só o número da sua idade?' });
    var idade = idadeTxt === null ? null : +idadeTxt, cidade = null, estado = null;
    if (idade !== null && idade >= 18) {
      cidade = await perguntar('De qual cidade você fala?', { ph: 'Sua cidade', pular: true, valida: function (v) { return CIDADE.test(v); }, erro: 'Pode digitar o nome da sua cidade, usando letras?' });
      estado = await perguntar('E em qual estado?', { tipo: 'uf', pular: true });
    } else {
      sobrenome = ''; /* menores de 18 ou idade não informada: só o primeiro nome */
      await ia(idade !== null ? 'Tudo bem, ' + esc(nome) + '! Por aqui eu registro apenas o seu primeiro nome e a idade.' : 'Sem problemas, ' + esc(nome) + '! Vou registrar apenas o seu primeiro nome.');
    }
    var id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    var dados = { nome: nome, sobrenome: sobrenome || '', idade: idade === null ? '' : idade, cidade: cidade || '', estado: estado || '' };
    MTA.salvar({ nome: dados.nome, sobrenome: dados.sobrenome, idade: dados.idade, cidade: dados.cidade, estado: dados.estado, id: id, ts: new Date().toISOString() });
    enviar({ nome: dados.nome, sobrenome: dados.sobrenome, idade: dados.idade, cidade: dados.cidade, estado: dados.estado, id: id, dataHora: agoraSP() });
    await ia('Pronto, ' + esc(nome) + '. Suas respostas foram registradas.');
    await ia(instrucoes(nome));
    f.style.display = 'none'; okBt.style.display = 'block'; okBt.focus();
    okBt.onclick = function () {
      fechar(); saudar(); window.scrollTo(0, 0);
    };
  })();
})();
