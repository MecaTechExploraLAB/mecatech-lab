/* MecaTech LAB: cabeçalho, menu, rodapé e página atual (compartilhados). */
(function () {
  'use strict';
  var HOTMART = 'https://mecatechexploralab.github.io/loja/';
  var YOUTUBE = 'https://youtube.com/@mecatechexplora?si=Xlm0DWXoSkHV9nT5';
  var ROOT = new URL('../', document.currentScript.src).href; /* raiz do portal, em qualquer subpasta */
  /* tempo de uso por laboratório (anônimo para quem não disse o nome) */
  (function () { var a = document.createElement('script'); a.src = new URL('sessao.js?v=6', document.currentScript.src).href; a.defer = true; function ok() { document.head.appendChild(a); } if (window.MT_CONFIG) ok(); else { var c = document.createElement('script'); c.src = new URL('config.js', document.currentScript.src).href; c.onload = ok; document.head.appendChild(c); } })();
  var current = document.body.getAttribute('data-page');

  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (html != null) e.innerHTML = html;
    return e;
  }
  function logo(size) {
    var img = el('img', { alt: '', width: size, height: size });
    img.onerror = function () { img.onerror = null; img.src = ROOT + 'imagens/logo.svg'; };
    img.src = ROOT + 'imagens/logo.png'; /* se logo.png não existir, usa logo.svg */
    return img;
  }
  function ext(a) { a.target = '_blank'; a.rel = 'noopener noreferrer'; return a; }

  /* cabeçalho */
  var header = el('header', { 'class': 'mt-header' });
  var bar = el('div', { 'class': 'mt-bar' });
  var brand = el('a', { 'class': 'mt-brand', href: ROOT + 'index.html', 'aria-label': 'MecaTechExplora, página inicial' });
  brand.appendChild(logo(42));
  brand.appendChild(el('span', {}, 'MecaTech<b>Explora</b>'));
  var burger = el('button', { 'class': 'mt-burger', type: 'button', 'aria-label': 'Abrir menu', 'aria-expanded': 'false', 'aria-controls': 'mtNav' }, '<span></span>');
  var nav = el('nav', { 'class': 'mt-nav', id: 'mtNav', 'aria-label': 'Navegação principal' });
  /* menu do computador: as divisoes, cada uma com a sua cor */
  [['aulas.html', 'AULAS', '#FF7A70', 'aulas', 'au'], ['treinamentos/', 'TREINAMENTOS', '#0068C9', 'treinamentos', 'tr'], ['lab.html', 'LAB', '#0D3A82', 'lab', 'lab'], ['kids.html', 'KIDS', '#fff', 'kids', 'kd'], ['play.html', 'PLAY', '#8FD3FF', 'play', 'py'], ['plantao.html', 'PLANTÃO', '#121A2E', 'plantao', 'pl'], ['praca/', 'MUNDO 3D', '#0E7F73', 'mundo3d', 'm3']].forEach(function (p) {
    var a = el('a', { 'class': 'mt-mu m-' + p[3], href: ROOT + p[0], style: '--b:' + p[2] }, '<img src="' + ROOT + 'imagens/nome-' + p[3] + '.svg?v=1" alt="' + p[1] + '">');
    if (p[4] === current) a.setAttribute('aria-current', 'page');
    nav.appendChild(a);
  });
  nav.appendChild(ext(el('a', { 'class': 'mt-ext', href: HOTMART }, 'Loja')));
  var REDES = [[YOUTUBE, 'YouTube', '<rect x="2" y="5" width="20" height="14" rx="4.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10 9v6l5-3z" fill="currentColor"/>'], ['https://www.instagram.com/mecatechexplora', 'Instagram', '<rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="16.8" cy="7.2" r="1.3" fill="currentColor"/>'], ['https://www.tiktok.com/@mecatechexplora', 'TikTok', '<path d="M14 4v11a4 4 0 1 1-4-4M14 4c.4 3 2.5 4.700 5 4.800" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>']];
  var yt = el('div', { 'class': 'mt-rt' }, REDES.map(function (r) { return '<a class="' + r[1].toLowerCase() + '" href="' + r[0] + '" target="_blank" rel="noopener noreferrer" aria-label="MecaTechExplora no ' + r[1] + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + r[2] + '</svg></a>'; }).join(''));
  var left = el('div', { 'class': 'mt-left' });
  left.appendChild(brand); left.appendChild(yt);
  /* menu do celular: um cartao por assunto. [endereco, nome, desenho, pagina] */
  var MENU = [
    ['O que você quer fazer?', '#0B1F45', [
      ['aulas.html', 'AULAS', '<rect x="2.500" y="6" width="19" height="13" rx="3"/><path d="M10 10v5l4.500-2.500zM8 2.500l4 3.500 4-3.500"/>', 'au', '--b:#FF7A70;--t:#0B1F45'],
      ['treinamentos/', 'TREINAMENTOS', '<path d="M2 9l10-5 10 5-10 5zM6 11.5V17q6 4 12 0v-5.5M22 9v6"/>', 'tr', '--b:#0068C9;--t:#FFFFFF'],
      ['lab.html', 'LAB', '<rect x="2.500" y="4" width="19" height="13" rx="2.500"/><path d="M5.500 11h3l2-4 3 7 2-3h3M8 21h8M12 17v4"/>', 'lab', '--b:#0D3A82;--t:#8CCBFF'],
      ['kids.html', 'KIDS', '<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 8V4M9 13v1M15 13v1M9.500 17h5M12 3.500h.1"/>', 'kd', '--b:#FFD957;--t:#0B1F45'],
      ['play.html', 'PLAY', '<rect x="2.500" y="7" width="19" height="11" rx="5"/><path d="M8 10.500v4M6 12.500h4M15.500 11.500h.1M18 13.500h.1"/>', 'py', '--b:#8FD3FF;--t:#0B1F45'],
      ['plantao.html', 'PLANTÃO', '<path d="M6 17v-5a6 6 0 0 1 12 0v5M4 20h16M12 3V1.500M4.500 6L3 5M19.500 6L21 5"/>', 'pl', '--b:#121A2E;--t:#FFC53D'],
      ['praca/', 'MUNDO 3D', '<path d="M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9"/>', 'm3', '--b:#0E7F73;--t:#FFFFFF']]],
    ['Laboratórios', '#0068C9', [
      ['laboratorios/circuitos.html', 'Circuitos', '<path d="M9 18h6M10 21h4M8 14a6 6 0 1 1 8 0c-1 1-1 2-1 4H9c0-2 0-3-1-4z"/>', 'circuitos'],
      ['laboratorios/multimetro.html', 'Multímetro', '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M9 6h6v3H9z"/><circle cx="12" cy="15" r="3"/><path d="M12 15l1.5-1.500"/>', 'multimetro'],
      ['laboratorios/comandos.html', 'Comandos', '<rect x="4" y="4" width="16" height="16" rx="2"/><circle cx="9" cy="10" r="1.500"/><circle cx="15" cy="10" r="1.500"/><path d="M8 16h8"/>', 'comandos'],
      ['laboratorios/motor.html', 'Motor', '<circle cx="12" cy="11" r="7.500"/><path d="M12 11l4-3M12 11l-4-3M12 11v5M5 21h14M8 17.500L6 21M16 17.500l2 3.500"/>', 'motor'],
      ['laboratorios/clp.html', 'CLP', '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 9v.1M11 9v.1M15 9v.1M3 13h18M7 16v.1M11 16v.1"/>', 'clp'],
      ['laboratorios/robotica.html', 'Robô 3D', '<path d="M4 21h8M8 21v-6l-2-5 8-5 4 5M18 10v3M16 15v-2h4v2"/><circle cx="6" cy="10" r="1.500"/><circle cx="14" cy="5" r="1.500"/>', 'robotica']]],
    ['Mais', '#465672', [
      [HOTMART, 'Loja', '<path d="M5 8h14l-1 13H6zM9 8V6.500a3 3 0 0 1 6 0V8"/>', ''],
      ['index.html', 'Início', '<path d="M3 11l9-8 9 8M6 9v11h12V9M10 20v-6h4v6"/>', 'inicio'],
      ['produtos/index.html', 'Projetos e TCC', '<path d="M6 3h9l4 4v14H6zM14.500 3v5H19M9.500 13h6M9.500 17h6"/>', 'produtos'],
      ['professores.html', 'Escolas e empresas', '<path d="M2 9l10-5 10 5-10 5zM6 11.500V17q6 4 12 0v-5.500"/>', 'professores']]]];
  var pn = el('nav', { 'class': 'mt-pn', id: 'mtPn', 'aria-label': 'Menu' }, MENU.map(function (g, i) {
    return '<section class="g' + i + '" style="--c:' + g[1] + '"><h2>' + g[0] + '</h2><div>' + g[2].map(function (l) { var f = /^https/.test(l[0]); return '<a href="' + (f ? l[0] : ROOT + l[0]) + '"' + (f ? ' target="_blank" rel="noopener noreferrer"' : '') + (l[3] && l[3] === current ? ' aria-current="page"' : '') + (l[4] ? ' style="' + l[4] + '"' : '') + '><svg viewBox="0 0 24 24" aria-hidden="true">' + l[2].replace(/(\d)\.500/g, '$1.5') + '</svg>' + l[1] + '</a>'; }).join('') + '</div></section>'; }).join(''));
  document.head.appendChild(el('style', {}, '@media(max-width:1060px){.mt-pn .g0 a[href$="treinamentos/"]{grid-column:1/-1;flex-direction:row;gap:12px;min-height:60px}.mt-pn .g0>div{grid-auto-flow:dense}}@media(min-width:1061px) and (max-width:1200px){.mt-rt{display:none}}.mt-brand b{display:inline}.mt-rt{display:flex;gap:7px}.mt-rt a{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;color:#fff}.mt-rt a.youtube,.mt-rd a.youtube{background:#D92D23}.mt-rt a.tiktok,.mt-rd a.tiktok{background:#10131C}.mt-rt a.instagram,.mt-rd a.instagram{background:linear-gradient(45deg,#F9A03F,#E1306C 50%,#8A3AB9)}.mt-rt a:hover,.mt-rd a:hover{filter:brightness(1.12)}.mt-rt svg{width:20px;height:20px}@media(max-width:520px){.mt-left{flex:1;justify-content:space-between}.mt-brand{gap:8px;font-size:17px;line-height:1.02}.mt-brand b{display:block}.mt-rt a{width:40px;height:40px}}@media(max-width:350px){.mt-bar{padding-left:10px;padding-right:10px;gap:8px}.mt-brand{font-size:15px;gap:6px}.mt-brand img{width:36px;height:36px}.mt-rt{gap:5px}.mt-rt a{width:35px;height:35px}}@media(max-width:620px){.mt-bar .mt-chip{display:none!important}}.mt-sx{min-height:50px;border:2px solid #0068C9;border-radius:12px;background:#fff;color:#0B1F45;font:700 16px/1.2 inherit;font-family:inherit;cursor:pointer}@media(max-width:620px){.mt-bar .mt-chip{display:none!important}}.mt-sx{min-height:50px;border:3px solid #0B1F45;border-radius:14px;background:#fff;color:#0B1F45;font:700 17px/1.1 Barlow,sans-serif;cursor:pointer}.mt-pn{display:none}@media(max-width:1060px){.mt-nav{display:none!important}.mt-pn.open{display:grid;gap:10px;position:absolute;left:0;right:0;top:100%;background:#DCE5F0;border-bottom:2px solid #0B1F45;padding:12px 12px 16px;max-height:calc(100svh - 70px);overflow-y:auto;box-shadow:0 18px 30px #0b1f4540}.mt-pn section{padding:2px 2px 6px}.mt-pn h2{margin:4px 2px 8px;font:700 19px/1.2 Chakra,Barlow,sans-serif;color:#0B1F45}.mt-pn section>div{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.mt-pn .g2>div{grid-template-columns:repeat(2,minmax(0,1fr))}.mt-pn a{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;min-height:72px;padding:8px 4px;border:3px solid #0B1F45;border-radius:14px;background:#fff;color:#0B1F45;text-decoration:none;text-align:center;font:700 15px/1.15 Barlow,sans-serif}.mt-pn .g0 a{background:var(--b);color:var(--t);font:700 16px/1.1 Chakra,Barlow,sans-serif;min-height:80px}.mt-pn .g0 svg{width:32px;height:32px;stroke:currentColor}.mt-pn .g2 a{flex-direction:row;justify-content:flex-start;text-align:left;gap:9px;min-height:52px;padding:6px 10px}.mt-pn svg{width:26px;height:26px;flex:none;fill:none;stroke:#0068C9;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.mt-pn a:active{transform:translateY(2px)}.mt-pn a[aria-current]{box-shadow:inset 0 0 0 3px #FFD43B}.mt-pn a:focus-visible{outline:3px solid #1E9BFF;outline-offset:2px}}@media(max-width:350px){.mt-pn a{font-size:13px}}@media(min-width:1061px){.mt-header .mt-bar{max-width:1420px;padding-top:11px;padding-bottom:11px;gap:16px}.mt-brand{font-size:20px}.mt-nav{gap:8px;margin-left:auto}.mt-nav a{display:inline-flex;align-items:center;justify-content:center;height:48px;border:3px solid #0B1F45;border-radius:14px;font:700 18px/1 Barlow,sans-serif;color:#0B1F45;transition:transform .15s,box-shadow .15s}.mt-nav a.mt-mu{padding:0 13px;background:var(--b)}.mt-nav a.mt-mu img{display:block;height:26px;width:auto}.mt-nav a.m-kids img{height:28px}.mt-nav a:hover,.mt-nav a:focus-visible{transform:translateY(-3px);box-shadow:0 5px 0 #0B1F45}.mt-nav a.mt-mu:hover{background:var(--b)}.mt-nav a.mt-ext{padding:0 16px;margin:0;background:#FF8A1F}.mt-nav a.mt-ext:hover{background:#FF8A1F;color:#0B1F45}.mt-bar .mt-chip{font-size:15px;max-width:180px;margin-left:0}.mt-bar .mt-sair{font-size:15px}}@media(min-width:1061px) and (max-width:1299px){.mt-rt{display:none}}@media(min-width:1061px) and (max-width:1449px){.mt-chip span{display:none}.mt-bar .mt-chip{padding:0;border:0}}@media(min-width:1061px) and (max-width:1200px){.mt-nav{gap:5px}.mt-nav a.mt-mu{padding:0 8px}.mt-nav a.mt-mu img{height:22px}.mt-nav a.m-kids img{height:24px}.mt-nav a.mt-ext{padding:0 11px}.mt-bar{gap:9px!important}.mt-brand{font-size:17px}}@media(min-width:1061px){.mt-nav{gap:6px}.mt-nav a{height:38px;border-width:2px;border-radius:10px;font-size:16px}.mt-nav a.mt-mu{padding:0 10px}.mt-nav a.mt-mu img{height:18px}.mt-nav a.m-kids img{height:22px}.mt-nav a.mt-ext{padding:0 12px}}'));
  burger.setAttribute('aria-controls', 'mtPn');
  bar.appendChild(left); bar.appendChild(burger); bar.appendChild(nav); header.appendChild(pn);
  header.appendChild(bar);
  document.body.insertBefore(header, document.body.firstChild);

  function setMenu(open) {
    pn.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  }
  burger.addEventListener('click', function () { setMenu(!pn.classList.contains('open')); });
  pn.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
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
    var sx = pn.querySelector('.mt-sx') || pn.appendChild(el('button', { type: 'button', 'class': 'mt-sx' })); sx.textContent = 'Sair (' + n + ')'; sx.onclick = b.onclick;
  };
  window.mtChip();

  /* rodapé */
var css = el('style', {}, '.mt-ft,.mt-dir{max-width:1180px;margin:0 auto;padding:0 16px}.mt-ft .ln{display:flex;align-items:center;justify-content:space-between;gap:12px}.mt-ft b{font-size:18px;color:#fff}.mt-ft .mai{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;padding:20px 0 22px}.mt-ft .mai a{display:flex;align-items:center;gap:10px;min-height:52px;padding:6px 12px;border:3px solid #0B1F45;border-radius:14px;background:#fff;color:#0B1F45;text-decoration:none;font:700 16px/1.15 Barlow,sans-serif;transition:background .15s}.mt-ft .mai a:hover{background:#DCEBFA}.mt-ft .mai svg{width:25px;height:25px;flex:none;fill:none;stroke:#0068C9;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.mt-rd{display:flex;gap:10px}.mt-rd a{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;border:2px solid #fff;color:#fff}.mt-rd svg{width:23px;height:23px}.mt-ft a:focus-visible{outline:3px solid #5CC3FF;outline-offset:2px}.mt-dir p{margin:0;border-top:1px solid #33507F;padding-top:14px;color:#C9D6E8;font-size:14px;line-height:1.5}.mt-ft .mus{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;padding:20px 0 0}.mt-ft .mus a{display:flex;align-items:center;justify-content:center;height:54px;border:3px solid #fff;border-radius:14px;background:var(--b);transition:transform .15s}.mt-ft .mus a:hover{transform:translateY(-3px)}.mt-ft .mus img{display:block;height:27px;width:auto}.mt-ft .mus .m-kids img{height:31px}.mt-ft .mus{grid-auto-flow:dense}.mt-ft .mus .m-treinamentos{grid-column:1/-1}@media(min-width:700px){.mt-ft .mus .m-treinamentos{grid-column:auto}.mt-ft .mus{grid-template-columns:repeat(7,minmax(0,1fr))}.mt-ft .mus img{height:auto!important;max-height:27px;max-width:86%}}@media(min-width:700px) and (max-width:1000px){.mt-ft .mus{grid-template-columns:repeat(3,minmax(0,1fr))}}.mt-ft .mai{padding-top:10px}.mt-ft .mai a[href*="/loja/"]{background:#FF8A1F}.mt-ft .mai a[href*="/loja/"] svg{stroke:#0B1F45}@media(min-width:700px){.mt-ft .mai{grid-template-columns:repeat(4,minmax(0,1fr))}}@media(max-width:350px){.mt-ft,.mt-dir{padding:0 12px}.mt-ft b{font-size:16px}.mt-rd{gap:6px}.mt-rd a{width:44px;height:44px}.mt-ft .mai{gap:8px}.mt-ft .mai a{padding:6px 8px;gap:7px;font-size:13.5px}.mt-ft .mai svg{width:21px;height:21px}}');
  document.head.appendChild(css);
  var footer = el('footer', { 'class': 'mt-footer' });
  var MUNDOS = [['aulas.html', 'AULAS', '#FF7A70', 'aulas'], ['treinamentos/', 'TREINAMENTOS', '#0068C9', 'treinamentos'], ['lab.html', 'LAB', '#0D3A82', 'lab'], ['kids.html', 'KIDS', '#fff', 'kids'], ['play.html', 'PLAY', '#8FD3FF', 'play'], ['plantao.html', 'PLANTÃO', '#121A2E', 'plantao'], ['praca/', 'MUNDO 3D', '#0E7F73', 'mundo3d']];
  var ATALHOS = [
    ['https://mecatechexploralab.github.io/loja/', 'Loja', '#FFD23F', '<path d="M5 8h14l-1 13H6zM9 8V6.5a3 3 0 0 1 6 0V8"/>'],
    ['produtos/index.html', 'Projetos e TCC', '#8CF0B4', '<path d="M6 3h9l4 4v14H6zM14.5 3v5H19M9.5 13h6M9.5 17h6"/>'],
    ['professores.html', 'Escolas e empresas', '#5DB4FF', '<path d="M2 9l10-5 10 5-10 5zM6 11.5V17q6 4 12 0v-5.5"/>'],
    ['privacidade.html', 'Privacidade', '#C9D6E8', '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11"/>']];
  var mu = MUNDOS.map(function (m) { return '<a class="m-' + m[3] + '" href="' + ROOT + m[0] + '" style="--b:' + m[2] + '"><img src="' + ROOT + 'imagens/nome-' + m[3] + '.svg?v=1" alt="' + m[1] + '" loading="lazy"></a>'; }).join('');
  var lk = ATALHOS.map(function (l) { var f = /^https/.test(l[0]); return '<a href="' + (f ? l[0] : ROOT + l[0]) + '"' + (f ? ' target="_blank" rel="noopener noreferrer"' : '') + ' style="--c:' + l[2] + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + l[3] + '</svg>' + l[1] + '</a>'; }).join('');
  var rd = REDES.map(function (l) { return '<a class="' + l[1].toLowerCase() + '" href="' + l[0] + '" target="_blank" rel="noopener noreferrer" aria-label="' + l[1] + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + l[2] + '</svg></a>'; }).join('');
  footer.innerHTML = '<div class="mt-ft"><div class="ln"><b>MecaTechExplora</b><div class="mt-rd">' + rd + '</div></div><nav class="mus" aria-label="Mundos do MecaTech">' + mu + '</nav><nav class="mai" aria-label="Mais">' + lk + '</nav></div>' +
    '<div class="mt-dir"><p>No ar desde 2025. © 2025-' + new Date().getFullYear() + ' MecaTechExplora. Todos os direitos reservados. <a href="' + ROOT + 'termos.html" style="color:inherit;text-decoration:underline">Termos de uso</a></p></div>';
  document.body.appendChild(footer);
})();
