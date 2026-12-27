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
    ['jogos', 'index.html#jogos', 'Plantão'],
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
  var css = el('style', {}, '.mt-ft{max-width:1180px;margin:0 auto;padding:0 16px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px 28px}.mt-ft b{font-size:18px;color:#fff}.mt-ft nav{display:flex;flex-wrap:wrap;gap:2px 20px}.mt-ft nav a{color:#D9E4F5;text-decoration:none;font-size:15px;padding:8px 0}.mt-ft nav a:hover{color:#5CC3FF;text-decoration:underline}.mt-rd{display:flex;gap:10px}.mt-rd a{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;border:1px solid #33507F;color:#fff;background:#ffffff12}.mt-rd a:hover{background:#ffffff2b}.mt-rd svg{width:23px;height:23px}.mt-ft a:focus-visible{outline:3px solid #5CC3FF;outline-offset:2px}.mt-dir{max-width:1180px;margin:18px auto 0;padding:14px 16px 0;border-top:1px solid #33507F;color:#C9D6E8;font-size:14px;line-height:1.5}@media(max-width:560px){.mt-ft{gap:12px}.mt-ft>div:first-child{flex:1}.mt-ft nav{order:3;width:100%}}');
  document.head.appendChild(css);
  var footer = el('footer', { 'class': 'mt-footer' });
  var lk = [['index.html#laboratorios', 'Laboratórios'], ['index.html#jogos', 'Plantão'], ['play/', 'PLAY'], ['kids.html', 'KIDS'], ['produtos/index.html', 'Projetos e TCC'], ['professores.html', 'Escolas e empresas'], ['privacidade.html', 'Privacidade']].map(function (l) { return '<a href="' + ROOT + l[0] + '">' + l[1] + '</a>'; }).join('') + '<a href="' + HOTMART + '" target="_blank" rel="noopener noreferrer">Loja</a>';
  var rd = [[YOUTUBE, 'YouTube', '<rect x="2" y="5" width="20" height="14" rx="4.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10 9v6l5-3z" fill="currentColor"/>'], ['https://www.instagram.com/mecatechexplora', 'Instagram', '<rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="16.8" cy="7.2" r="1.3" fill="currentColor"/>'], ['https://www.tiktok.com/@mecatechexplora', 'TikTok', '<path d="M14 4v11a4 4 0 1 1-4-4M14 4c.4 3 2.5 4.700 5 4.800" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>']].map(function (l) { return '<a href="' + l[0] + '" target="_blank" rel="noopener noreferrer" aria-label="' + l[1] + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + l[2] + '</svg></a>'; }).join('');
  footer.innerHTML = '<div class="mt-ft"><div><b>MecaTechExplora</b></div><nav aria-label="Rodapé">' + lk + '</nav><div class="mt-rd">' + rd + '</div></div>' +
    '<div class="mt-dir">No ar desde 2025. © 2025-' + new Date().getFullYear() + ' MecaTechExplora. Todos os direitos reservados.</div>';
  document.body.appendChild(footer);
})();
