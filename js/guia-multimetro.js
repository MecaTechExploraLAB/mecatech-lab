/* MecaTech LAB: liga o guia Volt e Ohm ao laboratório de multímetro (só observa o estado público). */
(function () {
  'use strict';
  if (!window.Guia || typeof CHALLENGES === 'undefined') return;
  var feito = {}, antes = '', cur = -1;
  Guia.say('volt', 'happy', 'Oi! Eu sou o Volt. Vou te guiar nos desafios. Se eu ficar no caminho, é só tocar no ×.', 9000);
  setInterval(function () {
    try {
      if (typeof chlIdx !== 'undefined' && chlIdx !== cur && chlActive) {
        cur = chlIdx; Guia.say('volt', 'think', 'Desafio ' + (chlIdx + 1) + ' de ' + CHALLENGES.length + ': ' + CHALLENGES[chlIdx].title, 16000); return;
      }
      if (chlActive && chlSolved && !feito[chlIdx]) {
        feito[chlIdx] = 1; var n = Object.keys(feito).length;
        Guia.say('volt', 'happy', n >= CHALLENGES.length ? 'Você terminou todos os desafios! Mandou muito bem!' : 'Mandou bem! Desafio ' + (chlIdx + 1) + ' concluído. Toque em próximo.', 9000); return;
      }
      var s = (document.getElementById('status') || {}).textContent || '';
      if (s === antes) return; antes = s;
      if (/^Curto-circuito/.test(s)) Guia.say('ohm', 'alert', 'Curto-circuito! Na vida real isso esquenta e pode até incendiar. Desfaça essa ligação antes de continuar.', 12000);
      else if (/^Tensão alternada/.test(s)) Guia.say('ohm', 'worry', 'Cuidado: em AC a leitura de uma pilha é zero. Pilha é corrente contínua (DC).', 10000);
      else if (/^Circuito fechado/.test(s)) Guia.say('volt', 'surprise', 'Acendeu! A corrente passa pelo LED porque o circuito está fechado.', 9000);
    } catch (e) {}
  }, 400);
})();
