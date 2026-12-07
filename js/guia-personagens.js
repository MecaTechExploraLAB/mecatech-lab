/* MecaTech LAB: guia com os personagens Volt e Ohm.
   Uso: Guia.say('volt'|'ohm', 'happy'|'think'|'surprise'|'alert'|'worry', 'texto')
   Só observa o estado público do simulador; não altera a lógica dele. */
(function () {
  'use strict';
  var base = (document.currentScript && document.currentScript.src || '').replace(/js\/[^\/]*$/, '');
  var KEY = 'mtGuiaOff', off = false;
  try { off = localStorage.getItem(KEY) === '1'; } catch (e) {}
  var css = '#guia{position:fixed;left:12px;bottom:12px;z-index:50;display:flex;align-items:flex-end;gap:8px;max-width:min(92vw,430px);font-family:inherit;pointer-events:none}' +
    '#guia img{width:130px;height:auto;flex:none;filter:drop-shadow(0 4px 6px #0008);pointer-events:auto}' +
    '#guia .bal{position:relative;pointer-events:auto;background:#0a1a3d;color:#fff;border:2px solid #00c8ff;border-radius:14px;padding:8px 28px 8px 12px;font-size:14px;line-height:1.35;margin-bottom:44px;box-shadow:0 6px 18px #0006}' +
    '#guia.ohm .bal{border-color:#ffd45a}#guia .quem{display:block;font-weight:800;font-size:11px;letter-spacing:1px;color:#00c8ff;margin-bottom:2px}#guia.ohm .quem{color:#ffd45a}' +
    '#guia .x{position:absolute;top:2px;right:4px;background:none;border:0;color:#8fd6ff;font-size:18px;line-height:1;cursor:pointer;padding:2px 6px}' +
    '#guiaBtn{position:fixed;left:12px;bottom:12px;z-index:50;width:48px;height:48px;border-radius:50%;border:2px solid #00c8ff;background:#0a1a3d url(' + base + 'imagens/personagens/volt-happy.png) center 20%/84px auto no-repeat;cursor:pointer;display:none}' +
    '@media(max-width:560px){#guia img{width:64px}#guia .bal{font-size:13px;margin-bottom:22px}}' +
    '@media(prefers-reduced-motion:no-preference){#guia img{animation:gpop .35s ease-out}@keyframes gpop{from{transform:translateY(14px) scale(.9);opacity:0}}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var box = document.createElement('div'); box.id = 'guia'; box.setAttribute('role', 'status'); box.setAttribute('aria-live', 'polite'); box.style.display = 'none';
  var img = document.createElement('img'); img.alt = '';
  var bal = document.createElement('div'); bal.className = 'bal';
  var quem = document.createElement('span'); quem.className = 'quem';
  var tx = document.createElement('span');
  var x = document.createElement('button'); x.className = 'x'; x.type = 'button'; x.setAttribute('aria-label', 'Esconder o guia'); x.textContent = '×';
  bal.appendChild(quem); bal.appendChild(tx); bal.appendChild(x); box.appendChild(img); box.appendChild(bal);
  var btn = document.createElement('button'); btn.id = 'guiaBtn'; btn.type = 'button'; btn.setAttribute('aria-label', 'Mostrar o guia Volt e Ohm');
  document.body.appendChild(box); document.body.appendChild(btn);
  var ultimo = '', timer = 0;
  function setOff(v) { off = v; try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) {} box.style.display = 'none'; btn.style.display = v ? 'block' : 'none'; }
  x.onclick = function () { setOff(true); };
  btn.onclick = function () { setOff(false); say('volt', 'happy', 'Voltei! Vou te ajudando por aqui.'); };
  if (off) btn.style.display = 'block';
  function say(quemId, expr, texto, ms) {
    if (!texto || off) return;
    var k = quemId + expr + texto; if (k === ultimo) return; ultimo = k;
    img.src = base + 'imagens/personagens/' + quemId + '-' + expr + '.png';
    box.className = quemId; quem.textContent = quemId === 'ohm' ? 'OHM' : 'VOLT'; tx.textContent = texto;
    box.style.display = 'flex'; clearTimeout(timer);
    if (ms !== 0) timer = setTimeout(function () { box.style.display = 'none'; }, ms || 14000);
  }
  window.Guia = { say: say };
})();
