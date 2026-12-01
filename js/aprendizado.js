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
    if (nome) { var m = certEl.querySelector('#mta-msg'); if (m) m.textContent = ''; gerarCartao(nome, ultimo); }
  }

  /* cartão do certificado para compartilhar (imagem 1080x1350, desenhada no próprio aparelho) */
  var FONTE = '"Chakra Petch", Arial, sans-serif', cartaoCache = { chave: '', blob: null, pronto: null };
  function caminho(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function linhas(c, txt, larg, max) {
    var ps = String(txt).split(/\s+/), out = [], at = '';
    ps.forEach(function (p) { var t = at ? at + ' ' + p : p; if (c.measureText(t).width > larg && at) { out.push(at); at = p; } else at = t; });
    if (at) out.push(at);
    if (out.length > max) { out = out.slice(0, max); out[max - 1] = out[max - 1].replace(/\s*\S*$/, '') + '…'; }
    return out;
  }
  function carregaLogo() { return new Promise(function (res) { var i = new Image(); i.onload = function () { res(i); }; i.onerror = function () { res(null); }; i.src = RAIZ + 'imagens/logo.svg'; setTimeout(function () { res(null); }, 2500); }); }
  function desenhaCartao(logo, nome, d) {
    var cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1350; var c = cv.getContext('2d');
    var g = c.createLinearGradient(0, 0, 0, 1350); g.addColorStop(0, '#060B19'); g.addColorStop(1, '#0d2750'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1350);
    var rg = c.createRadialGradient(900, 120, 10, 900, 120, 700); rg.addColorStop(0, 'rgba(0,212,255,.22)'); rg.addColorStop(1, 'rgba(0,212,255,0)'); c.fillStyle = rg; c.fillRect(0, 0, 1080, 1350);
    c.strokeStyle = 'rgba(0,212,255,.7)'; c.lineWidth = 4; caminho(c, 40, 40, 1000, 1270, 36); c.stroke();
    c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    var y0 = 150; if (logo) c.drawImage(logo, 80, 88, 84, 84);
    c.textAlign = 'left'; c.font = '700 54px ' + FONTE; c.fillStyle = '#F1F5F9'; c.fillText('MecaTech ', logo ? 182 : 80, y0); var w1 = c.measureText('MecaTech ').width; c.fillStyle = '#00D4FF'; c.fillText('LAB', (logo ? 182 : 80) + w1, y0);
    c.textAlign = 'center'; c.fillStyle = '#00D4FF'; c.font = '700 28px ' + FONTE; if ('letterSpacing' in c) c.letterSpacing = '8px'; c.fillText('CERTIFICADO DE CONCLUSÃO', 540, 300); if ('letterSpacing' in c) c.letterSpacing = '0px';
    c.fillStyle = '#FFFFFF'; c.font = '700 66px ' + FONTE; var tl = linhas(c, d.titulo, 880, 3), y = 392; tl.forEach(function (l) { c.fillText(l, 540, y); y += 78; });
    y = Math.max(y + 30, 650); c.fillStyle = '#94A3B8'; c.font = '500 30px ' + FONTE; c.fillText('Certificamos que', 540, y); y += 100;
    var tam = 100; do { c.font = '700 ' + tam + 'px ' + FONTE; tam -= 4; } while (c.measureText(nome).width > 900 && tam > 40);
    c.fillStyle = '#00D4FF'; c.fillText(nome, 540, y); y += 76;
    c.fillStyle = '#CBD5E1'; c.font = '500 32px ' + FONTE; linhas(c, d.texto, 860, 4).forEach(function (l) { c.fillText(l, 540, y); y += 46; });
    y += 22; c.fillStyle = '#F1F5F9'; c.font = '700 30px ' + FONTE; c.fillText(dataHora(d.quando), 540, y);
    var sy = Math.min(y + 80, 1190); c.strokeStyle = '#ff6a00'; c.lineWidth = 5; c.beginPath(); c.arc(540, sy, 38, 0, 6.2832); c.stroke();
    c.beginPath(); c.moveTo(522, sy + 2); c.lineTo(535, sy + 15); c.lineTo(560, sy - 14); c.stroke();
    c.fillStyle = '#94A3B8'; c.font = '500 26px ' + FONTE; c.fillText('Laboratórios virtuais gratuitos · Canal MecaTechExplora', 540, 1250);
    c.fillStyle = '#00D4FF'; c.font = '700 28px ' + FONTE; c.fillText(RAIZ.replace(/^https?:\/\//, '').replace(/\/$/, ''), 540, 1284);
    return cv;
  }
  function gerarCartao(nome, d) {
    var chave = nome + '|' + d.titulo;
    if (cartaoCache.chave === chave && cartaoCache.pronto) return cartaoCache.pronto;
    cartaoCache.chave = chave; cartaoCache.blob = null;
    cartaoCache.pronto = (async function () {
      try { if (document.fonts && document.fonts.load) await document.fonts.load('700 60px "Chakra Petch"'); } catch (e) { }
      var logo = await carregaLogo(), cv;
      var paraBlob = function (cvs) { return new Promise(function (res) { try { cvs.toBlob(function (b) { res(b); }, 'image/png'); } catch (e) { res(null); } }); };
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
        var u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = 'certificado-mecatech-lab.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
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
      certEl.innerHTML = '<div class="mta-card"><p class="mta-k">CERTIFICADO DE CONCLUSÃO</p><h2 id="mta-t"></h2><p class="mta-c">MecaTech LAB · laboratórios virtuais gratuitos</p>' +
        '<p>Certificamos que</p><div class="mta-nome" id="mta-nome"></div>' +
        '<form id="mta-f" hidden><label for="mta-in">Como você quer que seu nome apareça no certificado?</label><input id="mta-in" maxlength="60" autocomplete="off"><button class="btn btn-primary" type="submit">Gerar certificado</button><p id="mta-e" role="alert"></p></form>' +
        '<p id="mta-txt"></p><p><b id="mta-data"></b></p><div class="mta-sel" aria-hidden="true">✓</div>' +
        '<div class="mta-act" id="mta-act"><button class="btn" id="mta-x" type="button">Fechar</button><button class="btn" id="mta-p" type="button">Imprimir</button><button class="btn btn-primary" id="mta-sh" type="button">Compartilhar certificado</button></div><p id="mta-msg" role="status" style="min-height:1.3em;font-size:13px;color:var(--mt-mut);margin:10px 0 0"></p></div>';
      document.body.appendChild(certEl);
      certEl.querySelector('#mta-x').onclick = function () { certEl.classList.remove('on'); };
      certEl.querySelector('#mta-p').onclick = function () { window.print(); };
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
