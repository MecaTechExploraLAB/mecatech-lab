/* MecaTech LAB: cabeçalho, menu, rodapé e página atual (compartilhados). */
(function () {
  'use strict';
  var HOTMART = 'https://mecatechexploralab.github.io/loja/';
  var YOUTUBE = 'https://youtube.com/@mecatechexplora?si=Xlm0DWXoSkHV9nT5';
  var ROOT = new URL('../', document.currentScript.src).href; /* raiz do portal, em qualquer subpasta */
  /* tempo de uso por laboratório (anônimo para quem não disse o nome) */
  (function () { var a = document.createElement('script'); a.src = new URL('sessao.js?v=5', document.currentScript.src).href; a.defer = true; function ok() { document.head.appendChild(a); } if (window.MT_CONFIG) ok(); else { var c = document.createElement('script'); c.src = new URL('config.js', document.currentScript.src).href; c.onload = ok; document.head.appendChild(c); } })();
  var PAGES = [
    ['inicio', 'index.html', 'Início'],
    ['jogos', 'index.html#jogos', 'Jogos'],
    ['multimetro', 'laboratorios/multimetro.html', 'Multímetro'],
    ['circuitos', 'laboratorios/circuitos.html', 'Circuitos'],
    ['comandos', 'laboratorios/comandos.html', 'Comandos'],
    ['robotica', 'laboratorios/robotica.html', 'Robótica'],
    ['clp', 'laboratorios/clp.html', 'CLP'],
    ['motor', 'laboratorios/motor.html', 'Motor']
  ];
  var current = document.body.getAttribute('data-page');

  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (html != null) e.innerHTML = html;
    return e;
  }
  function logo(size) {
    var img = el('img', { alt: 'Logo MecaTech LAB', width: size, height: size });
    img.onerror = function () { img.onerror = null; img.src = ROOT + 'imagens/logo.svg'; };
    img.src = ROOT + 'imagens/logo.png'; /* se logo.png não existir, usa logo.svg */
    return img;
  }
  function ext(a) { a.target = '_blank'; a.rel = 'noopener noreferrer'; return a; }

  /* cabeçalho */
  var header = el('header', { 'class': 'mt-header' });
  var bar = el('div', { 'class': 'mt-bar' });
  var brand = el('a', { 'class': 'mt-brand', href: ROOT + 'index.html', 'aria-label': 'MecaTech LAB, página inicial' });
  brand.appendChild(logo(42));
  brand.appendChild(el('span', {}, 'MecaTech <b>LAB</b>'));
  var burger = el('button', { 'class': 'mt-burger', type: 'button', 'aria-label': 'Abrir menu', 'aria-expanded': 'false', 'aria-controls': 'mtNav' }, '<span></span>');
  var nav = el('nav', { 'class': 'mt-nav', id: 'mtNav', 'aria-label': 'Navegação principal' });
  PAGES.forEach(function (p) {
    var a = el('a', { href: ROOT + p[1] }, p[2]);
    if (p[0] === current) a.setAttribute('aria-current', 'page');
    nav.appendChild(a);
  });
  nav.appendChild(ext(el('a', { 'class': 'mt-ext', href: HOTMART }, 'Loja ↗')));
  var yt = ext(el('a', { 'class': 'mt-yt', href: YOUTUBE, 'aria-label': 'Canal MecaTechExplora no YouTube (abre em nova aba)' }, '<span aria-hidden="true">▶</span><span class="mt-yt-t">YouTube</span>'));
  var left = el('div', { 'class': 'mt-left' });
  left.appendChild(brand); left.appendChild(yt);
  bar.appendChild(left); bar.appendChild(burger); bar.appendChild(nav);
  header.appendChild(bar);
  document.body.insertBefore(header, document.body.firstChild);

  function setMenu(open) {
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  }
  burger.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  document.addEventListener('click', function (e) { if (!header.contains(e.target)) setMenu(false); });
  window.addEventListener('resize', function () { if (window.innerWidth > 1060) setMenu(false); });

  /* quem está na sessão + botão Sair */
  var chip = el('div', { 'class': 'mt-chip', hidden: '' });
  bar.appendChild(chip);
  window.mtChip = function () {
    var n = '';
    try { if (sessionStorage.getItem('mt_sessao') === '1') n = (JSON.parse(localStorage.getItem('mt_visitante') || 'null') || {}).nome || ''; } catch (e) {}
    chip.innerHTML = '';
    if (!n) { chip.hidden = true; return; }
    var s = el('span', {}); var medalha = false; try { medalha = localStorage.getItem('mt_selo_ok') === '1'; } catch (e) {} s.textContent = (medalha ? '🏅 ' : '') + n; if (medalha) s.title = 'Selo de Explorador conquistado';
    var b = el('button', { type: 'button', 'class': 'mt-sair', 'aria-label': 'Sair e trocar de pessoa' }, 'Sair');
    b.onclick = function () {
      try { if (window.MTSessao) window.MTSessao.fim(); sessionStorage.removeItem('mt_seg_lab'); } catch (e) {}
      try { localStorage.removeItem('mt_visitante'); sessionStorage.removeItem('mt_sessao'); sessionStorage.removeItem('mt_pulou'); sessionStorage.removeItem('mt_anon'); } catch (e) {}
      location.href = ROOT + 'index.html';
    };
    chip.appendChild(s); chip.appendChild(b); chip.hidden = false;
  };
  window.mtChip();

  /* rodapé */
  var footer = el('footer', { 'class': 'mt-footer' });
  var labs = PAGES.slice(1).map(function (p) { return '<a href="' + ROOT + p[1] + '">' + p[2] + '</a>'; }).join('');
  footer.innerHTML =
    '<div class="mt-foot">' +
    '<div><strong>MecaTech LAB</strong><p>Laboratórios virtuais gratuitos de eletrônica e mecatrônica, do canal MecaTechExplora.</p></div>' +
    '<div><h4>Laboratórios</h4><a href="' + ROOT + 'index.html">Início</a>' + labs + '</div>' +
    '<div><h4>TCC e projetos</h4><a href="' + ROOT + 'produtos/index.html">Como funcionam os projetos</a>' +
    '<a href="' + HOTMART + '" target="_blank" rel="noopener noreferrer">Loja ↗</a></div>' +
    '<div><h4>Escolas e empresas</h4><a href="' + ROOT + 'professores.html">Para professores</a><a href="' + ROOT + 'privacidade.html">Privacidade</a></div>' +
    '<div><h4>Siga o MecaTech</h4><a href="' + YOUTUBE + '" target="_blank" rel="noopener noreferrer">MecaTechExplora no YouTube ↗</a><a href="https://www.instagram.com/mecatechexplora" target="_blank" rel="noopener noreferrer">Instagram ↗</a><a href="https://www.tiktok.com/@mecatechexplora" target="_blank" rel="noopener noreferrer">TikTok ↗</a></div>' +
    '</div><div class="mt-copy">© ' + new Date().getFullYear() + ' MecaTech LAB · MecaTechExplora. Os laboratórios são gratuitos.</div>';
  document.body.appendChild(footer);
})();
