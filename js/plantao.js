/* Plantão MecaTech: motor dos jogos de diagnóstico.
   Cada caso é um arquivo js/caso-N.js que define window.CASO (partes, ações, diagnósticos, desenho e textos). */
(function(){
'use strict';
const $=i=>document.getElementById(i),K=window.CASO,PARTES=K.partes,AC=K.acoes,DG=K.diagnosticos,PMIN=30,calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
const LINK='https://mecatechexploralab.github.io/mecatech-lab/laboratorios/'+K.pagina+'?de=zap';
const JG='J'+K.chave.slice(-1),evt=p=>{try{window.MTSessao&&MTSessao.passo(JG,p)}catch(e){}};
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a');if(!a)return;const h=a.href;evt(h.includes('wa.me')?'zap':h.includes('/loja/')?'loja':h.includes('youtube')?'yt':a.classList.contains('outro')?'prox':/index\.html$/.test(h)?'lab':'rede')});
const fora='target="_blank" rel="noopener"',REDES=`<a class="bl" href="../index.html">Voltar a explorar</a><a class="bl" href="https://mecatechexploralab.github.io/loja/" ${fora}>Loja</a><span><a class="rd youtube" href="https://www.youtube.com/@mecatechexplora" ${fora} aria-label="YouTube do MecaTechExplora"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="4.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10 9v6l5-3z" fill="currentColor"/></svg></a><a class="rd instagram" href="https://www.instagram.com/mecatechexplora" ${fora} aria-label="Instagram do MecaTechExplora"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="16.8" cy="7.2" r="1.3" fill="currentColor"/></svg></a><a class="rd tiktok" href="https://www.tiktok.com/@mecatechexplora" ${fora} aria-label="TikTok do MecaTechExplora"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4v11a4 4 0 1 1-4-4M14 4c.4 3 2.5 4.700 5 4.800" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></a></span>`;
window.__mtLab=K.lab+' (capa)';
document.body.innerHTML=`<section class="w" id="ini"><div class="top"><a href="../index.html"><img src="../imagens/logo.svg" alt="">MecaTech LAB</a></div>
 <div class="ch">${K.chamada}</div><h1>${K.titulo}</h1><canvas id="c0" width="1000" height="560" aria-hidden="true"></canvas>
 <div class="fala">${K.fala}</div><p>${K.desafio}</p><button class="bt v" id="vai" type="button">Assumir o plantão</button><nav class="redes" aria-label="MecaTech">${REDES}</nav></section>
<main class="w" id="jogo" hidden><div class="top"><a href="../index.html"><img src="../imagens/logo.svg" alt="">Plantão</a><button id="som" type="button" aria-pressed="true">Som ligado</button></div>
 <div class="pl" id="pl"><div><small>Máquina parada</small><b id="hr">0 min</b></div><div><small>Prejuízo</small><b id="rs">R$ 0</b></div></div>
 <div class="pal" id="pal"><canvas id="c1" width="1000" height="900" aria-hidden="true"></canvas><div id="vivo" hidden></div></div>
 <h2>O que você já sabe</h2><p id="dica">Toque em uma parte da máquina para investigar. Cada ação gasta tempo.</p><ul id="notas" aria-live="polite"></ul>
 <div class="rod"><button class="tv" id="tv" type="button" hidden>Travou? Veja a explicação</button><button class="bt" id="diag" type="button">Já sei qual é o defeito</button></div></main>
<section class="w" id="fim" hidden></section><div class="fundo" id="fundo" hidden><div class="folha" id="folha" role="dialog" aria-modal="true" tabindex="-1"></div></div>`;
const c1=$('c1').getContext('2d'),c0=$('c0').getContext('2d');let liga=1;
const pinta=t=>{c1.clearRect(0,0,1000,900);K.pinta(c1,t,calmo)};
function capa(t){c0.clearRect(0,0,1000,560);K.capa(c0,t/1000);if(!$('ini').hidden&&!calmo)requestAnimationFrame(capa)}
capa(2300);
/* ---------- vídeo com a explicação (só nos casos que têm K.video) ---------- */
const cardV=()=>K.video?`<div class="exv"><b>Assista à explicação</b><button type="button" class="exb" aria-label="Assistir ao vídeo com a explicação do defeito"><img src="../imagens/${K.capaV}" alt="" width="768" height="432"><i aria-hidden="true"></i></button></div>`:'';
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.exb');if(!b)return;evt('yt');const f=document.createElement('iframe');f.src=`https://www.youtube-nocookie.com/embed/${K.video}?autoplay=1&rel=0&playsinline=1`;f.title='Explicação do defeito';f.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';b.replaceWith(f)});
const travou=()=>{$('folha').dataset.solta='1';folha('<h2>Ver a resposta?</h2><p>O vídeo mostra qual é o defeito e como achar. Se quiser tentar mais um pouco, é só voltar.</p>'+cardV()+'<button class="fechar" type="button">Voltar para a máquina</button>');$('folha').querySelector('.fechar').onclick=fecha};
/* ---------- som ---------- */
let ac=null;const som=()=>{if(!liga)return null;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume();return ac}catch(e){return null}};
function tom(f,d,g=.12,tp='sine',f2){const a=som();if(!a)return;const o=a.createOscillator(),v=a.createGain(),t=a.currentTime;o.type=tp;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(v).connect(a.destination);o.start();o.stop(t+d)}
const baque=()=>{tom(150,.45,.5,'triangle',45);tom(900,.08,.12,'square',300)},clique=()=>tom(620,.07,.08),bip=()=>{tom(880,.12,.1);setTimeout(()=>tom(1175,.18,.1),130)};
$('som').onclick=()=>{liga=!liga;$('som').textContent=liga?'Som ligado':'Som desligado';$('som').setAttribute('aria-pressed',!!liga)};
/* ---------- estado ---------- */
let min=0,grana=0,feitas,erros,ocup=false,mMin=0,mGr=0;
const hrs=m=>{m=Math.round(m);const d=Math.floor(m/1440),h=Math.floor(m%1440/60),r=m%60;return d?`${d}d ${h}h`:h?`${h}h${String(r).padStart(2,'0')}`:`${r} min`},rs=v=>'R$ '+Math.round(v).toLocaleString('pt-BR');
const mostra=()=>{$('hr').textContent=hrs(mMin);$('rs').textContent=rs(mGr)};
function gasta(m,c,ms){const a=mMin,b=mGr;min+=m;grana+=m*PMIN+(c||0);const t0=performance.now();$('pl').classList.add('sobe');(function f(t){const q=Math.min(1,Math.max(0,(t-t0)/ms));mMin=a+(min-a)*q;mGr=b+(grana-b)*q;mostra();if(q<1)requestAnimationFrame(f);else $('pl').classList.remove('sobe')})(t0)}
function nota(x,cl){const l=document.createElement('li');l.textContent=x;if(cl)l.className=cl;$('notas').prepend(l);$('dica').hidden=true}
let volta=null;
function folha(html){if($('fundo').hidden)volta=document.activeElement;$('folha').innerHTML=html;$('fundo').hidden=false;$('folha').scrollTop=0;$('folha').focus({preventScroll:true})}
function fecha(){$('fundo').hidden=true;$('folha').innerHTML='';volta&&volta.focus&&volta.focus({preventScroll:true})}
$('fundo').onclick=e=>{if(e.target===$('fundo')&&$('folha').dataset.solta)fecha()};addEventListener('keydown',e=>{if(e.key==='Escape'&&$('folha').dataset.solta)fecha()});
/* roda a máquina: K.passo(t, visor, ok) devolve {h: texto do visor, mau, bate, tique, fim} */
function rodar(v,ok,fim){K._ok=ok;const L=$('vivo'),t0=performance.now();let bateu=false,tq=-1;L.hidden=false;L.className='';
 (function f(now){const t=Math.max(0,now-t0)/1000,p=K.passo(t,v,ok);if(p.h)L.innerHTML=p.h;L.className=p.mau?'mau':'';
  if(p.tique!==undefined&&p.tique!==tq){tq=p.tique;tom(260+tq*20,.12,.05,'triangle')}
  if(p.bate&&!bateu){bateu=true;ok?bip():(baque(),navigator.vibrate&&navigator.vibrate(120))}
  pinta(t);if(!p.fim)requestAnimationFrame(f);else{L.hidden=true;fim()}})(t0)}
/* multímetro apitando enquanto o cabo balança */
function mede(fim){const L=$('vivo'),t0=performance.now();let q=-1;L.hidden=false;(function f(n){const t=(n-t0)/1000,ab=t>1.6||(t>.9&&t<1.1);L.className=ab?'mau':'';L.innerHTML='Fio do sinal<b>'+(ab?'Aberto':'0,3 Ω')+'</b>';const b=Math.floor(t*6);if(b!==q){q=b;ab||tom(1900,.12,.05)}if(t<2.6)requestAnimationFrame(f);else{L.hidden=true;fim()}})(t0)}
function espera(m,fim){const L=$('vivo');L.hidden=false;L.className='';L.innerHTML=`Trabalhando<b>+${hrs(m)}</b>`;setTimeout(()=>{L.hidden=true;fim()},m>=60?1500:850)}
function abre(id){if(ocup)return;clique();const p=PARTES[id];$('folha').dataset.solta='1';
 folha(`<h2>${p.n}</h2>`+p.a.map(a=>`<button class="op" type="button" data-a="${a}" ${feitas.has(a)?'disabled':''}><span>${AC[a].t}</span><em>${feitas.has(a)?'feito':'+'+hrs(AC[a].m)+(AC[a].c?'<br>+'+rs(AC[a].c):'')}</em></button>`).join('')+'<button class="fechar" type="button">Voltar</button>');
 $('folha').querySelectorAll('.op').forEach(b=>b.onclick=()=>faz(b.dataset.a,id));$('folha').querySelector('.fechar').onclick=fecha}
function faz(a,id){const x=AC[a];fecha();ocup=true;feitas.add(a);$('pal').classList.add('roda');scrollTo({top:0,behavior:calmo?'auto':'smooth'});gasta(x.m,x.c,x.r||x.m2?2400:x.m>=60?1400:750);
 const fim=()=>{ocup=false;$('pal').classList.remove('roda');pinta(-1);if(PARTES[id].a.every(q=>feitas.has(q)))$('p-'+id).classList.add('visto');nota(x.n,x.e?'erro':x.p?'pista':'');x.p?bip():clique();delete $('folha').dataset.solta;
  folha(`<h2>${x.h}</h2>${x.l?`<div class="leit ${x.l[2]?'mau':''}">${x.l[0]}<small>${x.l[1]}</small></div>`:''}<p>${x.x}</p><button class="bt" type="button">Continuar</button>`);$('folha').querySelector('.bt').onclick=fecha};
 K.mao=x.mao;x.m2?mede(fim):x.r?rodar(x.v,x.ok,fim):espera(x.m,fim)}
$('tv').onclick=()=>{if(!ocup){clique();travou()}};
$('diag').onclick=()=>{if(ocup)return;clique();$('folha').dataset.solta='1';
 folha('<h2>Qual é o defeito?</h2><p>Se errar, você troca a peça à toa e perde tempo.</p>'+DG.map((d,i)=>`<button class="op" type="button" data-i="${i}" ${erros.has(i)?'disabled':''}><span>${d[0]}</span>${erros.has(i)?'<em>não era</em>':''}</button>`).join('')+'<button class="fechar" type="button">Investigar mais</button>');
 $('folha').querySelectorAll('.op').forEach(b=>b.onclick=()=>resp(+b.dataset.i));$('folha').querySelector('.fechar').onclick=fecha};
function resp(i){const d=DG[i];fecha();ocup=true;$('pal').classList.add('roda');scrollTo({top:0});
 if(!d[1]&&K.ajuste){ocup=false;$('pal').classList.remove('roda');nota('Achou: '+d[0].toLowerCase()+'.','pista');gasta(20,0,1400);return K.ajuste({el:$('folha'),folha,fecha,tom,bip,roda:f=>{ocup=true;$('pal').classList.add('roda');rodar(null,1,()=>{ocup=false;$('pal').classList.remove('roda');f()})}},vence)}
 if(!d[1]){gasta(30,0,1400);return espera(30,()=>{ocup=false;$('pal').classList.remove('roda');vence()})}
 erros.add(i);if(K.video&&erros.size>1)$('tv').hidden=false;gasta(d[1],d[2],2400);rodar(null,0,()=>{ocup=false;$('pal').classList.remove('roda');pinta(-1);nota('Trocou à toa: '+d[0].toLowerCase()+'.','erro');delete $('folha').dataset.solta;
  folha(`<h2>${K.denovo}</h2><div class="leit mau">+${hrs(d[1])}<small>e ${rs(d[2])} em peça</small></div><p>${d[3]}</p><button class="bt" type="button">Voltar para a máquina</button>`);$('folha').querySelector('.bt').onclick=fecha})}
function vence(){evt('terminou');window.__mtLab=K.lab+' (fim)';[523,659,784,1047].forEach((f,i)=>setTimeout(()=>tom(f,.3,.12),i*120));
 const prova=K.prova(feitas),[a,b,c]=K.metas,s=!prova?['Acertou no palpite','Achou, mas sem medir tudo. Na fábrica, palpite custa caro.']:min<=a?['Fera do plantão','Mediu no lugar certo, na hora certa.']:min<=b?['Técnico de confiança','Achou com prova na mão.']:min<=c?['Suou, mas achou','Trocou ou desmontou coisa demais antes de medir.']:['Virou a noite','Chegou lá. Na próxima, mede antes de desmontar.'];
 let rec=null;try{rec=+localStorage.getItem(K.chave)||null;if(!rec||min<rec)localStorage.setItem(K.chave,min)}catch(e){}
 const t=`Achei o defeito em ${hrs(min)}. ${K.provoca} Duvido você fazer em menos:`;
 $('jogo').hidden=true;$('fim').hidden=false;$('fim').innerHTML=`<div class="top"><a href="../index.html"><img src="../imagens/logo.svg" alt="">Plantão MecaTech</a></div>
 <div class="sel"><h1>${s[0]}</h1><div class="t">${hrs(min)}</div><p>${s[1]}</p></div>
 ${K.real?`<div class="cmp"><div><span><b>Você</b>${hrs(min)}</span><i style="width:${Math.min(100,min/K.real[0]*100)}%"></i></div><div><span><b>Equipe real</b>${K.real[1]}</span><i style="width:100%"></i></div></div>`:''}
 ${cardV()}<a class="bt v" id="desa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(t+' '+LINK)}">Desafiar no WhatsApp</a><button class="bt c" id="dnv" type="button">Jogar de novo</button>
 <a class="outro" href="${K.outro[0]}"><span><small>Próximo plantão</small><b>${K.outro[1]}</b></span><strong>Jogar</strong></a>
 <a class="bt c lab" href="../index.html">Conhecer o MecaTech LAB grátis</a>
 ${K.explica}
 <div class="canal"><b>Já pegou um defeito desses?</b><p>Conta nos comentários do canal. O próximo plantão pode ser o seu.</p><a class="bt c" href="https://www.youtube.com/@mecatechexplora?sub_confirmation=1" ${fora}>Seguir no YouTube</a></div>
 <p style="margin-top:18px"><a class="bt" href="${K.guia[0]}" target="_blank" rel="noopener">${K.guia[1]}</a></p>
 <nav class="redes" aria-label="MecaTech">${REDES}</nav>
 <p class="peq">${rec&&rec<min?'Seu melhor tempo: '+hrs(rec)+'. ':''}Seu prejuízo foi de ${rs(grana)}. Tempos, valores e medidas são exemplos. Simulação educativa: na máquina real, siga o bloqueio e as normas da sua fábrica.${K.inventado?'':' Caso adaptado de um defeito real.'}</p>`;scrollTo(0,0);
 $('dnv').onclick=comeca}
function comeca(){evt('começou');min=grana=mMin=mGr=0;feitas=new Set;erros=new Set;$('tv').hidden=true;ocup=false;window.__mtLab=K.lab;$('notas').innerHTML='';$('dica').hidden=false;$('ini').hidden=$('fim').hidden=true;$('jogo').hidden=false;document.querySelectorAll('.pin').forEach(p=>p.classList.remove('visto'));mostra();pinta(-1);scrollTo(0,0)}
for(const id in PARTES){const p=PARTES[id],b=document.createElement('button');b.type='button';b.className='pin';b.id='p-'+id;b.style.left=p.x+'%';b.style.top=p.y+'%';b.innerHTML=`<span>${p.n}</span>`;b.onclick=()=>abre(id);$('pal').append(b)}
$('vai').onclick=()=>{comeca();baque()};
document.fonts&&document.fonts.ready.then(()=>{if(!$('jogo').hidden)pinta(-1)});
})();
