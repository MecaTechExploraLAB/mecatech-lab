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
var css = el('style', {}, '.mt-ft,.mt-dir{max-width:1180px;margin:0 auto;padding:0 16px}.mt-ft .ln{display:flex;align-items:center;justify-content:space-between;gap:12px}.mt-ft b{font-size:18px;color:#fff}.mt-ft nav{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;padding:20px 0 22px}.mt-ft nav a{display:flex;align-items:center;gap:10px;min-height:52px;padding:6px 12px;border:1px solid #3B639C;border-radius:10px;background:#14305F;color:#fff;text-decoration:none;font-weight:700;font-size:15px;line-height:1.15;transition:background .15s}.mt-ft nav a:hover{background:#1D4280}.mt-ft nav svg{width:25px;height:25px;flex:none;fill:none;stroke:var(--c);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.mt-rd{display:flex;gap:10px}.mt-rd a{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;border:1px solid #33507F;color:#fff;background:#ffffff12}.mt-rd a:hover{background:#ffffff2b}.mt-rd svg{width:23px;height:23px}.mt-ft a:focus-visible{outline:3px solid #5CC3FF;outline-offset:2px}.mt-dir p{margin:0;border-top:1px solid #33507F;padding-top:14px;color:#C9D6E8;font-size:14px;line-height:1.5}@media(min-width:700px){.mt-ft nav{grid-template-columns:repeat(4,minmax(0,1fr))}}@media(max-width:350px){.mt-ft,.mt-dir{padding:0 12px}.mt-ft b{font-size:16px}.mt-rd{gap:6px}.mt-rd a{width:44px;height:44px}.mt-ft nav{gap:8px}.mt-ft nav a{padding:6px 8px;gap:7px;font-size:13.5px}.mt-ft nav svg{width:21px;height:21px}}');
  document.head.appendChild(css);
  var footer = el('footer', { 'class': 'mt-footer' });
  var ATALHOS = [
    ['index.html#laboratorios', 'Laboratórios', '#5DB4FF', '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M8 15h8"/>'],
    ['index.html#jogos', 'Plantão', '#FFD23F', '<path d="M6 17v-5a6 6 0 0 1 12 0v5M4 20h16M12 3V1.5M4.5 6L3 5M19.5 6L21 5"/>'],
    ['play/', 'PLAY', '#FF9B40', '<rect x="2.5" y="7" width="19" height="11" rx="5"/><path d="M8 10.5v4M6 12.5h4M15.5 11.5h.1M18 13.5h.1"/>'],
    ['kids.html', 'KIDS', '#FF9AC8', '<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 8V4M9 13v1M15 13v1M9.5 17h5M12 3.5h.1"/>'],
    ['produtos/index.html', 'Projetos e TCC', '#8CF0B4', '<path d="M6 3h9l4 4v14H6zM14.5 3v5H19M9.5 13h6M9.5 17h6"/>'],
    ['https://mecatechexploralab.github.io/loja/', 'Loja', '#FFD23F', '<path d="M5 8h14l-1 13H6zM9 8V6.5a3 3 0 0 1 6 0V8"/>'],
    ['professores.html', 'Escolas e empresas', '#5DB4FF', '<path d="M2 9l10-5 10 5-10 5zM6 11.5V17q6 4 12 0v-5.5"/>'],
    ['privacidade.html', 'Privacidade', '#C9D6E8', '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11"/>']];
  var lk = ATALHOS.map(function (l) { var f = /^https/.test(l[0]); return '<a href="' + (f ? l[0] : ROOT + l[0]) + '"' + (f ? ' target="_blank" rel="noopener noreferrer"' : '') + ' style="--c:' + l[2] + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + l[3] + '</svg>' + l[1] + '</a>'; }).join('');
  var rd = [[YOUTUBE, 'YouTube', '<rect x="2" y="5" width="20" height="14" rx="4.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10 9v6l5-3z" fill="currentColor"/>'], ['https://www.instagram.com/mecatechexplora', 'Instagram', '<rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="16.8" cy="7.2" r="1.3" fill="currentColor"/>'], ['https://www.tiktok.com/@mecatechexplora', 'TikTok', '<path d="M14 4v11a4 4 0 1 1-4-4M14 4c.4 3 2.5 4.700 5 4.800" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>']].map(function (l) { return '<a href="' + l[0] + '" target="_blank" rel="noopener noreferrer" aria-label="' + l[1] + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + l[2] + '</svg></a>'; }).join('');
  footer.innerHTML = '<div class="mt-ft"><div class="ln"><b>MecaTechExplora</b><div class="mt-rd">' + rd + '</div></div><nav aria-label="Rodapé">' + lk + '</nav></div>' +
    '<div class="mt-dir"><p>No ar desde 2025. © 2025-' + new Date().getFullYear() + ' MecaTechExplora. Todos os direitos reservados.</p></div>';
  document.body.appendChild(footer);
})();
