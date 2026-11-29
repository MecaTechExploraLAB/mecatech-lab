/* MecaTech LAB: contato para escolas e empresas.
   Preencha SEU WhatsApp (com DDD, só números, ex.: '11999998888') e/ou e-mail abaixo.
   Enquanto os dois estiverem vazios, os botões levam ao seu canal no YouTube. */
window.MT_CONTATO = {
  whatsapp: '12991656656',
  email: 'rboaris@gmail.com'
};
(function () {
  'use strict';
  var CANAL = 'https://youtube.com/@mecatechexplora?si=Xlm0DWXoSkHV9nT5';
  function link(assunto) {
    var C = window.MT_CONTATO || {}, msg = 'Olá! Vi o MecaTech LAB e quero saber como usar na minha ' + (assunto || 'escola ou empresa') + '.';
    var w = String(C.whatsapp || '').replace(/\D/g, '');
    if (w.length >= 10) { if (w.length <= 11) w = '55' + w; return 'https://wa.me/' + w + '?text=' + encodeURIComponent(msg); }
    if (C.email) return 'mailto:' + C.email + '?subject=' + encodeURIComponent('MecaTech LAB') + '&body=' + encodeURIComponent(msg);
    return CANAL;
  }
  document.addEventListener('DOMContentLoaded', function () {
    Array.prototype.forEach.call(document.querySelectorAll('[data-contato]'), function (a) {
      a.href = link(a.getAttribute('data-contato')); a.target = '_blank'; a.rel = 'noopener noreferrer';
    });
  });
})();
