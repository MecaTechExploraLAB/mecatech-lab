/* MecaTech: Pino adulto, tecnico de manutencao (guia dos laboratorios).
   Cronologia: crianca no KIDS, aprendiz no PLAY (play/arte.js), tecnico no LAB (aqui).
   PINO.tecnico(humor, corte)  humor: normal | feliz | surpreso | alerta   corte: rosto | corpo */
(function () {
  'use strict';
  var N = '#0B1F45';
  function olho(x, h) {
    if (h === 'feliz') return '<path d="M' + (x - 11) + ' 88q11-14 22 0" fill="none" stroke="#EAF6FF" stroke-width="6" stroke-linecap="round"/>';
    var r = h === 'normal' ? 12 : 13, p = h === 'alerta' ? 5 : 6.5;
    return '<circle cx="' + x + '" cy="84" r="' + r + '" fill="#EAF6FF"/><circle cx="' + (x + 1.5) + '" cy="85" r="' + p + '" fill="' + N + '"/><circle cx="' + (x + 4) + '" cy="82.5" r="2.2" fill="#fff"/>' + (h === 'normal' ? '<path d="M' + (x - 13) + ' 78h26v-9h-26z" fill="#0E2A55"/>' : '');
  }
  function cabeca(h) {
    var sob = { normal: 'M63 70h23M114 70h23', feliz: 'M62 68q12-6 24 0M114 68q12-6 24 0', surpreso: 'M62 64q12-8 24-1M114 63q12-7 24 1', alerta: 'M63 63l24 7M113 70l24-7' }[h];
    var boca = { normal: '<path d="M87 105q13 7 27-1" fill="none"/>', feliz: '<path d="M84 101h32q-2 15-16 15t-16-15z" fill="#FF8A1F" stroke="none"/>', surpreso: '<ellipse cx="100" cy="107" rx="7" ry="7.5" fill="#FF8A1F" stroke="none"/>', alerta: '<path d="M88 110q12-9 24 0" fill="none"/>' }[h];
    return '<path d="M100 22V4" stroke="' + N + '" stroke-width="10" stroke-linecap="round"/><path d="M100 22V4" stroke="#9DB4D0" stroke-width="4"/><circle cx="100" cy="1" r="8" fill="#FFD23F" stroke="' + N + '" stroke-width="4"/>' +
      '<rect x="42" y="44" width="116" height="86" rx="20" fill="#FF8A1F" stroke="' + N + '" stroke-width="5"/><path d="M46 96v12q0 19 17 19h74q17 0 17-19V96" fill="#E56F0B"/>' +
      '<rect x="53" y="58" width="94" height="62" rx="13" fill="#0E2A55" stroke="' + N + '" stroke-width="4"/><path d="M60 63h22l-18 24h-7V70q0-5 3-7z" fill="#1B417C" opacity=".7"/>' +
      // marcas de quem ja trabalhou muito: risco na tela e remendo parafusado
      '<path d="M133 108l8-9M129 110l4-5" stroke="#4C78B5" stroke-width="2.5" stroke-linecap="round"/><path d="M141 121l14-2 1-15" fill="#FFB061" stroke="' + N + '" stroke-width="2.5" stroke-linejoin="round"/>' +
      olho(76, h) + olho(124, h) + '<path d="' + sob + '" stroke="#35C2FF" stroke-width="5.5" stroke-linecap="round" fill="none"/><g stroke="#EAF6FF" stroke-width="5" stroke-linecap="round">' + boca + '</g>' +
      // capacete e abafador
      '<path d="M46 50q-2-36 54-36t54 36z" fill="#fff" stroke="' + N + '" stroke-width="5" stroke-linejoin="round"/><path d="M84 16v32M116 16v32" stroke="#C3D0E0" stroke-width="5"/><path d="M90 14h20v36H90z" fill="#1E9BFF"/><path d="M90 14v36M110 14v36" stroke="' + N + '" stroke-width="3"/><path d="M34 52h132" stroke="' + N + '" stroke-width="13" stroke-linecap="round"/><path d="M35 51h130" stroke="#E3EBF5" stroke-width="5" stroke-linecap="round"/>' +
      '<rect x="27" y="66" width="21" height="42" rx="9" fill="#1E9BFF" stroke="' + N + '" stroke-width="5"/><rect x="152" y="66" width="21" height="42" rx="9" fill="#1E9BFF" stroke="' + N + '" stroke-width="5"/><path d="M33 78v18M167 78v18" stroke="#BFE4FF" stroke-width="4" stroke-linecap="round"/>';
  }
  function braco(d, cor) { return '<path d="' + d + '" fill="none" stroke="' + N + '" stroke-width="31" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="' + (cor || '#1D4E94') + '" stroke-width="21" stroke-linecap="round"/>'; }
  function tronco() {
    return '<rect x="88" y="126" width="24" height="24" fill="#9DB4D0" stroke="' + N + '" stroke-width="5"/>' +
      '<path d="M44 178q0-32 30-32h52q30 0 30 32v92H44z" fill="#1D4E94" stroke="' + N + '" stroke-width="5" stroke-linejoin="round"/><path d="M80 146l20 24 20-24z" fill="#FF8A1F" stroke="' + N + '" stroke-width="4" stroke-linejoin="round"/><path d="M100 170v98" stroke="' + N + '" stroke-width="3"/>' +
      '<path d="M46 232h108" stroke="#FFD23F" stroke-width="14"/><path d="M46 232h108" stroke="#EAF6FF" stroke-width="5"/>' +
      '<rect x="110" y="182" width="36" height="24" rx="5" fill="#0E2A55" stroke="' + N + '" stroke-width="3.5"/><path d="M113 194h7l3-6 5 11 4-7 2 2h8" fill="none" stroke="#35C2FF" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>' +
      '<rect x="55" y="182" width="34" height="24" rx="4" fill="#fff" stroke="' + N + '" stroke-width="3.5"/><path d="M61 201v-13l11 9 11-9v13" fill="none" stroke="#1E9BFF" stroke-width="4.5" stroke-linejoin="round"/>';
  }
  function tecnico(h, corte) {
    h = h || 'normal';
    if (corte !== 'corpo') return '<svg viewBox="18 -12 164 172" role="img" aria-label="Pino">' + tronco().split('<path d="M46 232')[0] + cabeca(h) + '</svg>';
    return '<svg viewBox="-4 -12 226 396" role="img" aria-label="Pino, técnico de manutenção">' +
      '<path d="M76 280v66M124 280v66" stroke="' + N + '" stroke-width="42"/><path d="M76 280v66M124 280v66" stroke="#1D4E94" stroke-width="32"/><path d="M60 326h32M108 326h32" stroke="#FFD23F" stroke-width="9"/>' +
      '<path d="M46 372q0-26 26-28h26v28zM102 372v-28h26q26 2 26 28z" fill="#33435E" stroke="' + N + '" stroke-width="5" stroke-linejoin="round"/><path d="M46 373h50M104 373h50" stroke="' + N + '" stroke-width="8" stroke-linecap="round"/>' +
      braco('M56 168Q22 190 26 238') + '<circle cx="27" cy="256" r="14" fill="#FFD23F" stroke="' + N + '" stroke-width="5"/>' + tronco() +
      '<rect x="46" y="262" width="108" height="22" rx="4" fill="#33435E" stroke="' + N + '" stroke-width="4"/><rect x="90" y="259" width="20" height="28" rx="4" fill="#FFD23F" stroke="' + N + '" stroke-width="4"/>' +
      // multimetro na mao
      braco('M146 168Q192 196 180 232') + '<g transform="translate(160 152) rotate(6)"><rect width="46" height="74" rx="8" fill="#FFD23F" stroke="' + N + '" stroke-width="5"/><rect x="8" y="9" width="30" height="19" rx="2" fill="#C9DDB8" stroke="' + N + '" stroke-width="3"/><circle cx="23" cy="47" r="11" fill="#33435E" stroke="' + N + '" stroke-width="3"/><path d="M23 47l5-8" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>' +
      '<circle cx="178" cy="230" r="14" fill="#FFD23F" stroke="' + N + '" stroke-width="5"/>' + cabeca(h) + '</svg>';
  }
  window.PINO = { tecnico: tecnico };
})();
