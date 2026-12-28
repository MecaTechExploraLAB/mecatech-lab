/* MecaTech LAB: identidade do visitante (guardada só no navegador), mensagens pelo primeiro nome e certificado. */
(function () {
  'use strict';
  var CH = 'mt_visitante';
  /* a identidade vale só enquanto esta aba/sessão estiver aberta: ao entrar de novo, a pessoa se cadastra outra vez */
  function ativa() { try { return sessionStorage.getItem('mt_sessao') === '1'; } catch (e) { return false; } }
  function ler() { try { return ativa() ? JSON.parse(localStorage.getItem(CH) || 'null') : null; } catch (e) { return null; } }
  function gravar(d) { try { localStorage.setItem(CH, JSON.stringify(d)); sessionStorage.setItem('mt_sessao', '1'); } catch (e) {} if (window.mtChip) window.mtChip(); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var RAIZ = new URL('../', document.currentScript.src).href;
  var MTA = { dados: ler, salvar: gravar, esc: esc };
  /* compartilhar: abre o menu do celular (WhatsApp, etc.); no computador, abre o WhatsApp Web */
  MTA.compartilhar = function (texto) {
    var t = texto || 'Laboratórios virtuais gratuitos de eletrônica e robótica, direto no navegador. Teste você também:';
    var link = RAIZ + '?conv=1';
    if (navigator.share) { navigator.share({ title: 'MecaTech LAB', text: t, url: link }).catch(function () {}); return; }
    window.open('https://wa.me/?text=' + encodeURIComponent(t + ' ' + link), '_blank', 'noopener');
  };
  document.addEventListener('DOMContentLoaded', function () { var b = document.getElementById('btn-share'); if (b) b.onclick = function () { MTA.compartilhar(); }; });
  MTA.nome = function () { var d = ler(); return (d && d.nome) || ''; };
  MTA.completo = function () { var d = ler(); return d ? [d.nome, d.sobrenome].filter(Boolean).join(' ') : ''; };
  /* "Muito bem, {n}!" vira "Muito bem, Rudson!"; sem nome conhecido, vira "Muito bem!" */
  MTA.fmt = function (s) {
    var n = MTA.nome();
    if (n) return s.replace(/\{n\}/g, n);
    return s.replace(/,\s*\{n\}/g, '').replace(/\{n\},\s*(\S)/g, function (m, c) { return c.toUpperCase(); }).replace(/\{n\}/g, '');
  };
  var dataHora = function (d) { return d.toLocaleDateString('pt-BR') + ' às ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); };

  /* janela de aviso/ajuda */
  var ajudaEl = null;
  MTA.ajuda = function (titulo, html) {
    if (!ajudaEl) {
      ajudaEl = document.createElement('div'); ajudaEl.id = 'mta-ajuda'; ajudaEl.setAttribute('role', 'dialog'); ajudaEl.setAttribute('aria-modal', 'true');
      ajudaEl.innerHTML = '<div class="mta-card mta-ajuda"><h2 id="mta-at"></h2><div id="mta-ab"></div><div class="mta-act"><button class="btn btn-primary" id="mta-ax" type="button">OK</button></div></div>';
      document.body.appendChild(ajudaEl);
      ajudaEl.querySelector('#mta-ax').onclick = function () { ajudaEl.classList.remove('on'); };
      ajudaEl.addEventListener('click', function (e) { if (e.target === ajudaEl) ajudaEl.classList.remove('on'); });
    }
    ajudaEl.querySelector('#mta-at').textContent = titulo; ajudaEl.querySelector('#mta-ab').innerHTML = html;
    ajudaEl.classList.add('on'); ajudaEl.querySelector('#mta-ax').focus();
  };
  MTA.instrucoesRobo = function () {
    return '<p>' + MTA.fmt('<b>Tudo certo, {n}!</b> Veja como operar o robô:') + '</p><ol class="mta-passos">' +
      '<li><b>Habilitar:</b> toque em <b>HABILITAR</b> no Teach Pendant. Sem isso, o robô não se move.</li>' +
      '<li><b>Mover os eixos:</b> segure <b>+</b> ou <b>−</b> na linha do eixo (A1 a A6). Ao soltar, o robô para. Ajuste a <b>Velocidade</b> como quiser.</li>' +
      '<li><b>Segurança:</b> <b>STOP</b> para o robô na hora, e <b>HOME</b> leva à posição inicial.</li>' +
      '<li><b>Como continuar:</b> siga as <b>Missões</b> ou use o <b>Modo livre</b>.</li></ol>';
  };

  /* certificado de conclusão */
  var certEl = null, nomeCert = '', ultimo = null;
  function pintar() {
    var nome = MTA.completo() || nomeCert, f = certEl.querySelector('#mta-f');
    certEl.querySelector('#mta-t').textContent = ultimo.titulo;
    certEl.querySelector('#mta-txt').textContent = ultimo.texto;
    certEl.querySelector('#mta-data').textContent = dataHora(ultimo.quando);
    certEl.querySelector('#mta-nome').textContent = nome || '';
    f.hidden = !!nome; certEl.querySelector('#mta-nome').hidden = !nome;
    certEl.querySelector('#mta-act').hidden = !nome;
    certEl.classList.toggle('img', false);
    if (nome) {
      var m = certEl.querySelector('#mta-msg'); if (m) m.textContent = '';
      gerarCartao(nome, ultimo).then(function (b) {
        if (!b) return; var im = certEl.querySelector('#mta-img'); if (im.src) URL.revokeObjectURL(im.src);
        im.alt = 'Certificado de ' + nome + ': ' + ultimo.titulo + '. ' + ultimo.texto; im.src = URL.createObjectURL(b); certEl.classList.add('img');
      });
    }
  }

  /* certificado em imagem (1080x1350 em dobro, para imprimir bem), desenhado no próprio aparelho */
  var T1 = 'CertT, "Chakra Petch", Arial, sans-serif', T2 = 'CertB, Barlow, Arial, sans-serif', cartaoCache = { chave: '', blob: null, pronto: null }, fontesOk = null;
  /* QR Code que leva ao site (33x33, uma linha por número) */
  var QR = '1fce5327f|104f31941|17576385d|17510e15d|175573a5d|10564cc41|1fd55557f|1515f00|17ccc847c|7239f26d|67ef0c94|1c2191d9d|a776a5b8|140d27a4b|de5250c2|c35e3cdc|107b6a5b1|1d9b5726d|c6eecc36|14bb90bfe|eedc95ba|1e212e241|1052a19de|11b27789d|1077eb5f1|1d07917|1fc960b56|105080f1c|175cfa5f9|175552b9b|1756e4f68|104142e14|1fd4e97a2';
  function caminho(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function linhas(c, txt, larg, max) {
    var ps = String(txt).split(/\s+/), out = [], at = '';
    ps.forEach(function (p) { var t = at ? at + ' ' + p : p; if (c.measureText(t).width > larg && at) { out.push(at); at = p; } else at = t; });
    if (at) out.push(at);
    if (out.length > max) { out = out.slice(0, max); out[max - 1] = out[max - 1].replace(/\s*\S*$/, '') + '…'; }
    return out;
  }
  function fontes() {
    if (fontesOk) return fontesOk;
    var L = [['CertT', 'chakra-petch-latin-700-normal', '700'], ['CertB', 'barlow-latin-500-normal', '500'], ['CertB', 'barlow-latin-700-normal', '700'], ['CertA', 'allura-latin-400-normal', '400']];
    return fontesOk = Promise.race([Promise.all(L.map(function (q) { try { var f = new FontFace(q[0], 'url(' + RAIZ + 'play/assets/' + q[1] + '.woff2)', { weight: q[2] }); return f.load().then(function (x) { document.fonts.add(x); }).catch(function () { }); } catch (e) { return null; } })), new Promise(function (r) { setTimeout(r, 4000); })]);
  }
  function carregaLogo() { return new Promise(function (res) { var i = new Image(); i.onload = function () { res(i); }; i.onerror = function () { res(null); }; i.src = RAIZ + 'imagens/logo.svg'; setTimeout(function () { res(null); }, 2500); }); }
  function desenhaCartao(logo, nome, d) {
    var S = 2, cv = document.createElement('canvas'); cv.width = 1080 * S; cv.height = 1350 * S; var c = cv.getContext('2d'); c.scale(S, S);
    var N = '#0B1F45', A = '#0068C9', M = '#51627F', y;
    var tx = function (t, x, yy, f, cor, al) { c.font = f; c.fillStyle = cor; c.textAlign = al || 'center'; c.fillText(t, x, yy); };
    c.textBaseline = 'alphabetic'; c.fillStyle = '#F3F7FC'; c.fillRect(0, 0, 1080, 1350);
    caminho(c, 34, 34, 1012, 1282, 26); c.fillStyle = '#fff'; c.fill();
    /* faixa do topo */
    c.save(); caminho(c, 34, 34, 1012, 1282, 26); c.clip(); var g = c.createLinearGradient(420, 40, 1040, 240); g.addColorStop(0, N); g.addColorStop(1, '#0056A8'); c.fillStyle = g; c.fillRect(34, 34, 1012, 206); c.restore();
    c.font = '700 66px ' + T1; var w1 = c.measureText('MecaTech ').width, w2 = c.measureText('LAB').width, tot = (logo ? 156 : 0) + w1 + w2, x0 = 540 - tot / 2;
    if (logo) c.drawImage(logo, x0, 73, 128, 128);
    x0 += logo ? 156 : 0; tx('MecaTech ', x0, 146, '700 66px ' + T1, '#fff', 'left'); tx('LAB', x0 + w1, 146, '700 66px ' + T1, '#5CC3FF', 'left');
    tx('uma divisão do MecaTechExplora', x0 + 3, 186, '500 26px ' + T2, '#D6E6F8', 'left');
    c.strokeStyle = A; c.lineWidth = 4; caminho(c, 34, 34, 1012, 1282, 26); c.stroke();
    /* título */
    tx('CERTIFICADO', 540, 336, '700 78px ' + T1, N); tx('de treino em laboratório virtual', 540, 378, '500 30px ' + T2, M);
    var tl, tam = 46; do { c.font = '700 ' + tam + 'px ' + T1; tl = linhas(c, d.titulo, 880, 9); tam -= 2; } while (tl.length > 2 && tam > 30);
    y = tl.length > 1 ? 452 : 476; tl.forEach(function (l) { tx(l, 540, y, '700 ' + (tam + 2) + 'px ' + T1, N); y += 52; });
    tx('Certificamos que', 540, 588, '500 30px ' + T2, N);
    tam = 82; do { c.font = '700 ' + tam + 'px ' + T1; tam -= 3; } while (c.measureText(nome).width > 880 && tam > 30);
    tx(nome, 540, 680, '700 ' + (tam + 3) + 'px ' + T1, A);
    c.strokeStyle = '#8495AD'; c.lineWidth = 2; c.beginPath(); c.moveTo(150, 712); c.lineTo(930, 712); c.stroke();
    /* o que a pessoa fez */
    c.font = '500 31px ' + T2; var tt = linhas(c, d.texto, 850, 5); y = 772 + (5 - tt.length) * 14; tt.forEach(function (l) { tx(l, 540, y, '500 31px ' + T2, N); y += 42; });
    tx(d.quando.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }), 540, 1002, '700 30px ' + T2, N);
    /* assinatura e QR Code */
    tx('MecaTech Lab', 300, 1152, '400 78px CertA, "Snell Roundhand", "Segoe Script", cursive', '#123A8C'); c.strokeStyle = N; c.lineWidth = 2; c.beginPath(); c.moveTo(110, 1168); c.lineTo(490, 1168); c.stroke(); tx('assinatura institucional', 300, 1198, '500 23px ' + T2, M);
    var q = 4.6, qx = 800 - 16.5 * q, qy = 1032; c.fillStyle = N; QR.split('|').forEach(function (h, r) { var b = parseInt(h, 16).toString(2).padStart(33, '0'); for (var k = 0; k < 33; k++) if (b[k] === '1') c.fillRect(qx + k * q, qy + r * q, q + .15, q + .15); });
    tx('treine de graça também', 800, 1214, '700 23px ' + T2, A);
    tx('Treino livre e gratuito. É um registro de participação: não é diploma nem habilitação', 540, 1262, '500 21px ' + T2, M); tx('técnica, e não substitui os treinamentos de segurança exigidos por norma.', 540, 1288, '500 21px ' + T2, M);
    return cv;
  }
  function gerarCartao(nome, d) {
    var chave = nome + '|' + d.titulo + '|' + d.texto;
    if (cartaoCache.chave === chave && cartaoCache.pronto) return cartaoCache.pronto;
    cartaoCache.chave = chave; cartaoCache.blob = null;
    cartaoCache.pronto = (async function () {
      await fontes();
      var logo = await carregaLogo(), cv;
      var paraBlob = function (cvs) { try { var t = atob(cvs.toDataURL('image/png').split(',')[1]), n = t.length, u = new Uint8Array(n); while (n--) u[n] = t.charCodeAt(n); return u.length ? new Blob([u], { type: 'image/png' }) : null; } catch (e) { return null; } }; /* toBlob demorava até 4 s em PC lento */
      cv = desenhaCartao(logo, nome, d); var b = await paraBlob(cv);
      if (!b && logo) b = await paraBlob(desenhaCartao(null, nome, d));
      cartaoCache.blob = b; return b;
    })();
    return cartaoCache.pronto;
  }
  function legenda() {
    var ig = (window.MT_CONFIG && window.MT_CONFIG.instagram) || '';
    return 'Concluí o "' + ultimo.titulo + '" no MecaTech LAB! Laboratórios virtuais gratuitos de eletrônica e automação, direto no celular. Teste você também: ' + RAIZ + '?conv=1\n\n' + (ig ? 'Marque ' + ig + ' ' : '') + '#eletrica #automacaoindustrial #mecatronica #comandoseletricos';
  }
  function baixar(blob) { var u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = 'certificado-mecatech-lab.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); }
  function aviso(t) { var m = certEl.querySelector('#mta-msg'); if (m) m.textContent = t; }
  async function compartilharCartao(btn) {
    var nome = MTA.completo() || nomeCert; if (!nome) return;
    var texto = legenda();
    try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(texto).catch(function () { }); } catch (e) { }
    btn.disabled = true; var antes = btn.textContent; aviso('');
    try {
      var blob = await gerarCartao(nome, ultimo);
      if (!blob) throw new Error('sem imagem');
      var arq = new File([blob], 'certificado-mecatech-lab.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [arq] })) {
        await navigator.share({ files: [arq], text: texto, title: 'MecaTech LAB' });
        aviso('A legenda já foi copiada. Se precisar, cole no Instagram e marque o MecaTech.');
      } else {
        baixar(blob);
        aviso('Imagem salva no aparelho e legenda copiada. Publique no Instagram e cole a legenda.');
      }
      if (window.MTSessao && MTSessao.compartilhou) MTSessao.compartilhou(ultimo.titulo);
    } catch (e) {
      if (e && e.name === 'AbortError') aviso('');
      else { aviso('Não consegui gerar a imagem aqui. Enviei o link para você compartilhar.'); MTA.compartilhar('Ganhei o certificado "' + ultimo.titulo + '" no MecaTech LAB, laboratórios virtuais gratuitos de eletrônica e robótica! Teste você também:'); }
    } finally { btn.disabled = false; btn.textContent = antes; }
  }
  MTA.certificado = function (op) {
    ultimo = { titulo: op.titulo, texto: op.texto, quando: op.quando || new Date() };
    if (!certEl) {
      certEl = document.createElement('div'); certEl.id = 'mta-cert'; certEl.setAttribute('role', 'dialog'); certEl.setAttribute('aria-modal', 'true');
      var est = document.createElement('style'); est.textContent = '#mta-img{display:none;width:auto;max-width:100%;max-height:max(260px,calc(100dvh - 235px));margin:0 auto;border-radius:10px;box-shadow:0 4px 20px #0b1f4526}#mta-cert.img #mta-img{display:block}#mta-cert.img .mta-card{padding:14px}#mta-cert.img .mta-card>:not(#mta-img):not(.mta-act):not(#mta-msg){display:none}@media print{@page{size:A4 portrait;margin:0}#mta-cert.img .mta-card{border:0!important;box-shadow:none!important;padding:0;width:100%}#mta-img{width:100%!important;max-height:none!important;box-shadow:none;border-radius:0}#mta-msg{display:none}}'; document.head.appendChild(est);
      certEl.innerHTML = '<div class="mta-card"><img id="mta-img" alt=""><p class="mta-k">CERTIFICADO</p><h2 id="mta-t"></h2><p class="mta-c">MecaTech LAB · laboratórios virtuais gratuitos</p>' +
        '<p>Certificamos que</p><div class="mta-nome" id="mta-nome"></div>' +
        '<form id="mta-f" hidden><label for="mta-in">Como você quer que seu nome apareça no certificado?</label><input id="mta-in" maxlength="60" autocomplete="off"><button class="btn btn-primary" type="submit">Gerar certificado</button><p id="mta-e" role="alert"></p></form>' +
        '<p id="mta-txt"></p><p><b id="mta-data"></b></p><div class="mta-sel" aria-hidden="true">✓</div>' +
        '<div class="mta-act" id="mta-act"><button class="btn" id="mta-x" type="button">Fechar</button><button class="btn" id="mta-p" type="button">Imprimir</button><button class="btn" id="mta-b" type="button">Salvar imagem</button><button class="btn btn-primary" id="mta-sh" type="button">Compartilhar certificado</button></div><p id="mta-msg" role="status" style="min-height:1.3em;font-size:13px;color:var(--mt-mut);margin:10px 0 0"></p></div>';
      document.body.appendChild(certEl);
      certEl.querySelector('#mta-x').onclick = function () { certEl.classList.remove('on'); };
      certEl.querySelector('#mta-p').onclick = function () { window.print(); };
      certEl.querySelector('#mta-b').onclick = function () { gerarCartao(MTA.completo() || nomeCert, ultimo).then(function (b) { if (b) { baixar(b); aviso('Certificado salvo no aparelho.'); } else aviso('Não consegui gerar a imagem aqui.'); }); };
      certEl.querySelector('#mta-sh').onclick = function () { compartilharCartao(this); };
      certEl.querySelector('#mta-f').addEventListener('submit', function (e) {
        e.preventDefault(); var v = certEl.querySelector('#mta-in').value.replace(/\s+/g, ' ').trim();
        if (!/^\p{L}[\p{L}'’ .-]{1,59}$/u.test(v)) { certEl.querySelector('#mta-e').textContent = 'Digite seu nome usando apenas letras.'; return; }
        nomeCert = v; certEl.querySelector('#mta-e').textContent = ''; pintar();
      });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') certEl.classList.remove('on'); });
    }
    pintar(); certEl.classList.add('on'); var f = certEl.querySelector('#mta-f'); (f.hidden ? certEl.querySelector('#mta-x') : certEl.querySelector('#mta-in')).focus();
  };
  window.MTA = MTA;
})();
