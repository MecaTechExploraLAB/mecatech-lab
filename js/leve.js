/* MecaTechExplora: modo leve. Em celular fraco, internet lenta ou economia de dados, os videos dao lugar a foto. */
(function(){
var K='mt_leve2',D=document,H=D.documentElement,on=false;
function ler(){try{var t=+localStorage.getItem(K);return t&&Date.now()-t<6048e5}catch(e){return false}}
function gravar(v){try{v?localStorage.setItem(K,Date.now()):localStorage.removeItem(K)}catch(e){}}
function tira(v){if(v.dataset.foto||!v.hasAttribute('data-auto'))return;v.dataset.foto=1;v.removeAttribute('autoplay');v.preload='none';try{v.pause()}catch(e){}v.removeAttribute('src');v.play=function(){return Promise.resolve()};v.load()}
function todos(){[].forEach.call(D.querySelectorAll('video[data-auto]'),tira)}
function liga(por){if(on)return;on=true;window.MT_LEVE=por;H.classList.add('leve');
 var s=D.createElement('style');s.textContent='html.leve *,html.leve *:before,html.leve *:after{animation:none!important}';(D.head||H).appendChild(s);todos();
 if(D.readyState==='loading'){var o=new MutationObserver(todos);o.observe(H,{childList:true,subtree:true});D.addEventListener('DOMContentLoaded',function(){todos();o.disconnect()})}}
var q=(location.search.match(/[?&]leve=([01])/)||[])[1];
if(q==='0'){gravar(false);return}
if(q==='1')return liga('teste');
var n=navigator,c=n.connection||{},mem=n.deviceMemory||0,nuc=n.hardwareConcurrency||0;
if(c.saveData)return liga('economia de dados');
if(/2g/.test(c.effectiveType||''))return liga('internet lenta');
if(mem&&mem<=2)return liga('pouca memoria');
if(nuc&&nuc<=2)return liga('processador fraco');
if(ler())return liga('travou antes');
/* passou nos dados do aparelho: mede de verdade se a tela esta travando. So troca depois de 2 medidas ruins seguidas */
if(!window.requestAnimationFrame)return;
function mede(ruins,vez){
 if(D.hidden)return setTimeout(function(){mede(0,vez)},3000);
 var a=[],u=0,ini=0;
 function f(t){if(D.hidden)return setTimeout(function(){mede(0,vez)},3000);if(!ini)ini=t;if(u)a.push(t-u);u=t;
  if(t-ini<2500)return requestAnimationFrame(f);
  a.sort(function(x,y){return x-y});
  var m=a[a.length>>1]||999;
  /* acima de 300 ms nao e aparelho fraco: e janela coberta, o navegador segura a pagina de proposito */
  if(m>300)return setTimeout(function(){mede(0,vez)},6000);
  if(m>55){if(ruins){gravar(true);return liga('travando')}return setTimeout(function(){mede(1,vez)},1500)}
  if(vez<3)setTimeout(function(){mede(0,vez+1)},5000)}
 requestAnimationFrame(f)}
window.addEventListener('load',function(){setTimeout(function(){mede(0,0)},3500)});
})();
