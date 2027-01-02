/* MecaTechExplora: o rodape unico de todas as telas (site e loja).
   Uso: <footer class="mtr"></footer><script src="js/rodape.js" defer></script>. data-nota="..." poe um aviso a mais na ultima linha. Mudou aqui, muda em todo lugar. */
(function () {
  'use strict';
  if (window.MTRodape) { window.MTRodape(); return; }
  var R = new URL('../', document.currentScript.src).href, F = 'footer.mtr.mtr.mtr';
  var AREAS = [['aulas.html', 'AULAS', '#FF7A70', 'aulas'], ['treinamentos/', 'TREINAMENTOS', '#0068C9', 'treinamentos'], ['lab.html', 'LAB', '#0D3A82', 'lab'], ['kids.html', 'KIDS', '#fff', 'kids'], ['play.html', 'PLAY', '#8FD3FF', 'play'], ['plantao.html', 'PLANTÃO', '#121A2E', 'plantao'], ['praca/', 'MUNDO 3D', '#0E7F73', 'mundo3d'], ['../loja/', 'LOJA', '#FF8A1F', 'loja']];
  var MAIS = [['index.html', 'Voltar a explorar', '<path d="M14 5l-7 7 7 7"/>', 'vo'], ['produtos/index.html', 'Projetos e TCC', '<path d="M6 3h9l4 4v14H6zM14.5 3v5H19M9.5 13h6M9.5 17h6"/>'], ['professores.html', 'Escolas e empresas', '<path d="M2 9l10-5 10 5-10 5zM6 11.5V17q6 4 12 0v-5.5"/>'], ['privacidade.html', 'Privacidade', '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7.500a4 4 0 0 1 8 0V11"/>']];
  var REDES = [['https://www.youtube.com/@mecatechexplora', 'YouTube', '#D92D23', '<rect x="2" y="5" width="20" height="14" rx="4.500"/><path d="M10 9v6l5-3z" fill="currentColor" stroke="none"/>'], ['https://www.instagram.com/mecatechexplora/', 'Instagram', 'linear-gradient(45deg,#F9A03F,#E1306C 50%,#8A3AB9)', '<rect x="3.500" y="3.500" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="16.800" cy="7.200" r="1.300" fill="currentColor" stroke="none"/>'], ['https://www.tiktok.com/@mecatechexplora', 'TikTok', '#10131C', '<path d="M14 4v11a4 4 0 1 1-4-4M14 4c.4 3 2.500 4.700 5 4.800"/>']];
  var css = '@font-face{font-family:MtR;font-weight:500;font-display:swap;src:url(' + R + 'play/assets/barlow-latin-500-normal.woff2)}@font-face{font-family:MtR;font-weight:700;font-display:swap;src:url(' + R + 'play/assets/barlow-latin-700-normal.woff2)}' +
    '{F}{display:block;position:relative;background:#0B1F45;color:#fff;border:0;text-align:left;margin:0;max-width:none;width:auto;padding:30px 16px calc(24px + env(safe-area-inset-bottom,0px));font:500 16px/1.4 MtR,Barlow,sans-serif}' +
    '{F} *{box-sizing:border-box}{F}>div{max-width:1180px;margin:0 auto}' +
    '{F} a{margin:0;letter-spacing:0;text-transform:none;text-decoration:none;text-shadow:none;box-shadow:none}{F} svg{display:block;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;margin:0}' +
    '{F} .r1{display:flex;align-items:center;justify-content:space-between;gap:10px}{F} .r1 b{font:700 18px/1.2 MtR,Barlow,sans-serif;color:#fff}{F} .r1 span{display:flex;gap:10px}' +
    '{F} .r1 a{width:46px;height:46px;padding:0;border-radius:50%;display:grid;place-items:center;border:2px solid #fff;color:#fff;background:var(--b)}{F} .r1 svg{width:23px;height:23px}' +
    '{F} nav{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:20px 0 0;padding:0;background:none;position:static;width:auto}{F} nav+nav{margin-top:10px}' +
    '{F} .r2 a{display:flex;align-items:center;justify-content:center;height:54px;padding:0 10px;border:3px solid #fff;border-radius:14px;background:var(--b);transition:transform .15s}{F} .r2 a:hover{transform:translateY(-3px)}' +
    '{F} .r2 img{display:block;height:27px;width:auto;max-width:100%;margin:0;border:0;border-radius:0;object-fit:contain}{F} .r2 .m-kids img{height:31px}' +
    '{F} .r3 a{display:flex;align-items:center;gap:10px;min-height:54px;padding:6px 12px;border:0;border-radius:14px;background:#fff;color:#0B1F45;font:700 16px/1.15 MtR,Barlow,sans-serif;transition:background .15s}{F} .r3 a:hover{background:#DCEBFA}{F} .r3 svg{width:25px;height:25px;flex:none;color:#0068C9}' +
    '{F} .r3 .vo{background:#5CC3FF}{F} .r3 .vo:hover{background:#8FD8FF}{F} .r3 .vo svg{color:#0B1F45;stroke-width:3.4}' +
    '{F} p{margin:22px 0 0;max-width:none;border-top:1px solid #33507F;padding:14px 0 0;color:#C9D6E8;font:500 14px/1.5 MtR,Barlow,sans-serif;text-align:left}{F} p a{display:inline;padding:0;color:inherit;text-decoration:underline}' +
    '{F} a:focus-visible{outline:3px solid #5CC3FF;outline-offset:2px}' +
    '@media(min-width:700px){{F} nav{grid-template-columns:repeat(4,minmax(0,1fr))}}@media(max-width:350px){{F}{padding-left:12px;padding-right:12px}{F} .r1 b{font-size:16px}{F} .r1 span{gap:6px}{F} .r1 a{width:44px;height:44px}{F} nav{gap:8px}{F} .r3 a{padding:6px 8px;gap:7px;font-size:14px}{F} .r3 svg{width:22px;height:22px}}' +
    '@media(prefers-reduced-motion:reduce){{F} a{transition:none}}@media print{{F}{display:none}}';
  var st = document.createElement('style'); st.textContent = css.split('{F}').join(F); document.head.appendChild(st);
  function enche(f) {
    var u = function (a) { return new URL(a, R).href; }, sv = function (d) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>'; }, nota = f.getAttribute('data-nota');
    f.innerHTML = '<div><div class="r1"><b>MecaTechExplora</b><span>' + REDES.map(function (r) { return '<a href="' + r[0] + '" style="--b:' + r[2] + '" target="_blank" rel="noopener noreferrer" aria-label="MecaTechExplora no ' + r[1] + '">' + sv(r[3]) + '</a>'; }).join('') + '</span></div>' +
      '<nav class="r2" aria-label="Áreas do MecaTechExplora">' + AREAS.map(function (m) { return '<a class="m-' + m[3] + '" href="' + u(m[0]) + '" style="--b:' + m[2] + '"><img src="' + R + 'imagens/nome-' + m[3] + '.svg?v=1" alt="' + m[1] + '" loading="lazy"></a>'; }).join('') + '</nav>' +
      '<nav class="r3" aria-label="Mais">' + MAIS.map(function (m) { return '<a class="' + (m[3] || '') + '" href="' + u(m[0]) + '">' + sv(m[2]) + m[1] + '</a>'; }).join('') + '</nav>' +
      '<p>' + (nota ? '<span></span><br>' : '') + 'No ar desde 2025. © 2025-' + new Date().getFullYear() + ' MecaTechExplora. Todos os direitos reservados. <a href="' + R + 'termos.html">Termos de uso</a></p></div>';
    if (nota) f.querySelector('p span').textContent = nota;
  }
  window.MTRodape = function () { Array.prototype.forEach.call(document.querySelectorAll('footer.mtr'), function (f) { if (!f.firstElementChild) enche(f); }); };
  window.MTRodape();
})();
