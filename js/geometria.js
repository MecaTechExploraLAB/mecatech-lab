/* Plantão 4 (nível difícil): recuperar o zero do eixo X depois de trocar o fuso esférico */
(function(){
'use strict';
const $=i=>document.getElementById(i),calmo=matchMedia('(prefers-reduced-motion:reduce)').matches,LINK='https://mecatechexploralab.github.io/mecatech-lab/laboratorios/plantao-4.html?de=zap';
const JG='J4',evt=p=>{try{window.MTSessao&&MTSessao.passo(JG,p)}catch(e){}};
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a');if(!a)return;const h=a.href;evt(h.includes('wa.me')?'zap':h.includes('/loja/')?'loja':h.includes('youtube')?'yt':a.classList.contains('outro')?'prox':/index\.html$/.test(h)?'lab':'rede')});
const LAB='Jogo 4: fuso',fora='target="_blank" rel="noopener"',REDES=`<a href="../index.html">LAB</a><a href="https://www.youtube.com/@mecatechexplora" ${fora}>YouTube</a><a href="https://www.instagram.com/mecatechexplora" ${fora}>Instagram</a><a href="https://www.tiktok.com/@mecatechexplora" ${fora}>TikTok</a><a href="https://mecatechexploralab.github.io/loja/" ${fora}>Loja</a>`;
window.__mtLab=LAB+' (capa)';
document.body.innerHTML=`<section class="w" id="ini"><div class="top"><a href="../index.html"><img src="../imagens/logo.svg" alt="">MecaTech LAB</a></div>
 <div class="ch">Nível difícil</div><h1>O fuso vai sair. E o zero da máquina?</h1><canvas id="c0" width="1000" height="620" aria-hidden="true"></canvas>
 <div class="fala">“O fuso esférico do X condenou, vamos trocar. Só não me perde as posições das peças!”</div><p><b>1.</b> Anote onde a mesa está. <b>2.</b> Troque o fuso. <b>3.</b> Faça a tela mostrar o mesmo número de antes.</p><button class="bt v" id="vai" type="button">Encarar a CNC</button><nav class="redes" aria-label="MecaTech">${REDES}</nav></section>
<main class="w" id="jogo" hidden><div class="top"><a href="../index.html"><img src="../imagens/logo.svg" alt="">Plantão</a><button id="som" type="button" aria-pressed="true">Som ligado</button></div>
 <div class="pl" id="pl"><div><small>Seu tempo</small><b id="hr">0 min</b></div><div><small id="rl">Anotado</small><b id="an">?</b></div></div>
 <canvas id="c1" width="1000" height="620" aria-hidden="true"></canvas><div id="pn" aria-live="polite"></div><button class="tv" id="tv" type="button" hidden style="margin-top:14px">Travou? Veja a explicação</button></main>
<section class="w" id="fim" hidden></section><div class="fundo" id="fundo" hidden><div class="folha" id="folha" role="dialog" aria-modal="true" tabindex="-1"></div></div>`;
const f3=v=>v.toFixed(3).replace('.',',').replace('-','−'),sg=v=>(v>=0?'+':'−')+Math.abs(v).toFixed(3).replace('.',','),r3=v=>Math.round(v*1000)/1000,hrs=m=>m<60?m+' min':Math.floor(m/60)+'h'+String(m%60).padStart(2,'0'),cl=x=>Math.max(0,Math.min(1,x)),io=x=>x*x*(3-2*x);
/* ---------- desenho: d = distância da peça até o zero do relógio (mm) ---------- */
function cena(c,o){const k=kit(c),{rr,el,ln}=k,d=Math.max(-9,Math.min(1.15,o.d)),fx=590+d*40;c.clearRect(0,0,1000,620);
 const tx=(s,x,y,p,f,al)=>{c.font=p+' Inter,sans-serif';c.fillStyle=f;c.textAlign=al||'center';c.fillText(s,x,y)};
 rr(30,562,940,46,10,D);
 /* fuso, mancais e motor */
 rr(30,466,70,84,8,'#8FA0B8');rr(100,488,40,40,4,N,0);
 c.save();c.beginPath();c.rect(140,490,560,36);c.fillStyle=o.velho?'#B79A7C':'#E3EBF4';c.fill();c.clip();for(let i=-1;i<24;i++){const x=140+i*26+((fx*1.0)%26);ln([[x,532],[x+20,484]],6,o.velho?'#7A5C40':B1)}
 if(o.velho)[[260,505],[322,512],[388,500]].forEach(q=>el(q[0],q[1],9,6,R,0));c.restore();rr(140,490,560,36,3,null,8);
 rr(136,470,38,92,6,D,8);rr(690,470,38,92,6,D,8);
 /* mesa, castanha e bloco de apoio */
 rr(fx-240,464,96,74,8,S);rr(fx-330,414,330,50,8,B3);tx('X',fx-292,452,'900 36px',N);ln([[fx-250,439],[fx-24,439]],5,N);rr(fx-92,282,92,132,6,Y);
 /* relógio comparador fixo na máquina */
 const toca=d>-1.05,t=toca?fx:548;rr(796,430,28,100,4,'#8FA0B8',8);rr(752,520,116,42,6,R,8);
 rr(t+8,322,800-t,16,3,S,7);el(t+8,330,11,11,'#fff',7);rr(634,312,60,36,5,'#8FA0B8',8);
 el(810,330,138,138,'#fff',12);for(let i=-10;i<=10;i++){const a=-Math.PI/2+i*.26,q=i%5?14:26;ln([[810+Math.cos(a)*118,330+Math.sin(a)*118],[810+Math.cos(a)*(118-q),330+Math.sin(a)*(118-q)]],i%5?4:7,i?N:G)}
 tx('0',810,262,'900 30px',G);tx('mm',810,414,'700 22px','#465672');
 const a=-Math.PI/2+(toca?Math.max(-1.1,d):-1.1)*2.6,zero=Math.abs(d)<.0051&&toca;ln([[810-Math.cos(a)*26,330-Math.sin(a)*26],[810+Math.cos(a)*100,330+Math.sin(a)*100]],9,zero?G:R);el(810,330,13,13,N,0);
 /* tela do comando */
 rr(40,26,470,196,18,D,11);rr(62,48,426,152,8,'#0B1F45',6);tx('Posição do eixo',84,86,'700 25px','#C9D6E8','left');tx('X',84,168,'900 62px','#fff','left');tx(o.tela===null?'...':f3(o.tela),466,168,'900 70px',o.bom?'#8CF0B4':Y,'right');
 if(o.aviso){rr(550,26,410,84,16,R,9);tx(o.aviso,755,79,'900 32px','#fff')}}
/* vídeo com a explicação */
const cardV=()=>'<div class="exv"><b>Assista à explicação</b><button type="button" class="exb" aria-label="Assistir ao vídeo com a explicação"><img src="../imagens/exp-4.jpg" alt="" width="768" height="432"><i aria-hidden="true"></i></button></div>';
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.exb');if(!b)return;evt('yt');const f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/p0w998nXPRc?autoplay=1&rel=0&playsinline=1';f.title='Explicação do defeito';f.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';b.replaceWith(f)});
const c1=$('c1').getContext('2d'),c0=$('c0').getContext('2d');
function capa(n){const t=n/1000%6,q=t<3?-4+4*io(t/3):t<5?0:-4*io(t-5);cena(c0,{d:q,tela:253.47+q,velho:1});if(!$('ini').hidden&&!calmo)requestAnimationFrame(capa)}
capa(3500);
/* ---------- som ---------- */
let ac=null,liga=1;function tom(f,d,g=.1,tp='sine'){if(!liga)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume();const o=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime;o.type=tp;o.frequency.value=f;v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(v).connect(ac.destination);o.start();o.stop(t+d)}catch(e){}}
const clique=()=>tom(620,.06,.07),bip=()=>{tom(880,.12);setTimeout(()=>tom(1175,.18),130)},ruim=()=>tom(150,.4,.3,'triangle');
$('som').onclick=()=>{liga=!liga;$('som').textContent=liga?'Som ligado':'Som desligado';$('som').setAttribute('aria-pressed',!!liga)};
/* ---------- estado ---------- */
let S0,min,erros,aj;
const passo=(n,t)=>`<div class="ps"><span>Passo ${n} de 5</span><i style="--p:${n*20}%"></i></div><h2>${t}</h2>`;
const gasta=m=>{min+=m;$('hr').textContent=hrs(min);$('pl').classList.add('sobe');setTimeout(()=>$('pl').classList.remove('sobe'),700)};
function folha(h,p,bt,fn,leit){$('folha').innerHTML=`<h2>${h}</h2>${leit||''}<p>${p}</p><button class="bt" type="button">${bt||'Continuar'}</button>`;$('fundo').hidden=false;$('folha').scrollTop=0;$('folha').focus({preventScroll:true});$('folha').querySelector('.bt').onclick=()=>{$('fundo').hidden=true;fn&&fn()}}
/* pergunta: [texto, certo?, título, explicação, minutos] */
function pergunta(k,t,ops,fn){$('pn').innerHTML=passo(k,t)+ops.map((o,i)=>[Math.random(),`<button class="op" type="button" data-i="${i}"><span>${o[0]}</span></button>`]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]).join('');
 $('pn').querySelectorAll('.op').forEach(b=>b.onclick=()=>{const o=ops[+b.dataset.i];if(o[4])gasta(o[4]);if(o[1]===1){bip();folha(o[2],o[3],'Continuar',fn)}else{if(o[1]===0){erros++;ruim();if(erros>1)$('tv').hidden=false}else bip();b.disabled=true;folha(o[2],o[3],'Voltar')}})}
function comeca(){evt('começou');$('jogo').classList.remove('p4');const V=[253.42,252.31,253.23,252.52][Math.floor(Math.random()*4)],D=[.647,-.583,.724,-.836,.569][Math.floor(Math.random()*5)],c0=[5.25,6.4,7.115][Math.floor(Math.random()*3)];
 S0={V,D,c0,s:Math.random()<.5?1:-1,c:c0,x:250,tela:250};min=erros=aj=0;$('tv').hidden=true;$('hr').textContent='0 min';$('an').textContent='?';$('ini').hidden=$('fim').hidden=true;$('jogo').hidden=false;window.__mtLab=LAB;scrollTo(0,0);cena(c1,{d:-4,tela:250,velho:1});passo1()}
function passo1(){pergunta(1,'O fuso novo chegou. O que você faz antes de soltar o velho?',[
 ['Solto logo, a máquina está parada',0,'Segura essa chave!','Sem um valor anotado, depois não dá para saber onde era o zero. Você teria que refazer o zero de todas as peças.',20],
 ['Anoto o valor que está na tela agora',0,'Valor sem lugar não serve','O número só vale se você conseguir voltar <b>exatamente</b> no mesmo lugar depois. Falta um ponto fixo.',5],
 ['Faço backup dos parâmetros',2,'Boa, sempre faça','O backup te salva se algo der errado. Mas ele não mostra onde a mesa estava. Ainda falta o ponto.',5],
 ['Encosto num ponto fixo e anoto a posição',1,'É isso','O relógio comparador fica preso na máquina. Quando o ponteiro marca zero, a mesa está sempre no mesmo lugar, com fuso velho ou novo.',10]],passo2)}
/* levar o eixo até o relógio zerar */
function passo2(){const s=S0;$('pn').innerHTML=passo(2,'Encoste a mesa no relógio')+`<p class="ap" id="ap">Aperte <b>Avançar</b> até o ponteiro do relógio parar no 0. Comece com 1 mm e vá diminuindo.</p>${[['Avançar',1],['Voltar',-1]].map(q=>`<div class="jog"><span>${q[0]}</span>${[1,.1,.01].map(v=>`<button type="button" data-v="${v*q[1]}">${String(v).replace('.',',')} mm</button>`).join('')}</div>`).join('')}<button class="bt" id="anota" type="button">Anotar o número da tela</button>`;
 const pinta=a=>cena(c1,{d:s.x-s.V,tela:s.x,velho:1,aviso:a});pinta();
 $('pn').querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{const v=+b.dataset.v,n=r3(s.x+v);if(n-s.V>1){ruim();erros++;gasta(5);pinta('CUIDADO!');$('ap').textContent='Quase esmagou o relógio! O curso dele acaba ali. Use passo menor.';return}
  if(n<246)return;s.x=n;clique();pinta();const d=r3(n-s.V);$('ap').textContent=Math.abs(d)<.001?'Ponteiro no zero.':d>0?'Passou do ponto. Volte um pouco.':d>-1.05?'Encostou! Agora use 0,1 e 0,01.':'Ainda não encostou. Continue avançando.'});
 $('anota').onclick=()=>{const d=r3(s.x-s.V);if(Math.abs(d)>.001){ruim();$('ap').textContent='O ponteiro ainda não está no zero.';return}
  bip();gasta(10);$('an').textContent=f3(s.V);folha('Anotado!','Guarde esse número. Depois da troca, a tela tem que mostrar <b>ele de novo</b> neste mesmo lugar.','Trocar o fuso',troca,`<div class="leit">${f3(s.V)}<small>com o relógio no 0</small></div>`)}}
function anda(ms,f,fim){const t0=performance.now();(function q(n){const p=cl((n-t0)/ms);f(p);p<1?requestAnimationFrame(q):fim()})(t0)}
const leit=()=>r3(S0.V+S0.D-S0.s*(S0.c-S0.c0));
function troca(){$('pn').innerHTML=passo(2,'Trocando o fuso...')+'<p class="ap">Sai o velho, entra o novo. Depois a mesa volta para o relógio.</p>';let q=-1;
 anda(calmo?600:2600,p=>{const i=Math.floor(p*9);if(i!==q){q=i;tom(180+i*14,.09,.08,'square')}cena(c1,{d:-3.5-3*Math.sin(p*Math.PI),tela:null,velho:p<.5})},()=>vai(()=>{gasta(10);const d=S0.D;folha('O número mudou!','A mesa voltou para o mesmo lugar: o relógio está no 0. Mas a tela mostra outro número. Se deixar assim, toda peça sai errada.','Corrigir isso',passo4,`<div class="dois"><div><small>Antes</small><b>${f3(S0.V)}</b></div><div class="mau"><small>Agora</small><b>${f3(leit())}</b></div></div>`)}))}
/* referencia (vai longe) e volta até o relógio zerar */
function vai(fim){const t=leit();anda(calmo?500:2400,p=>{const d=p<.4?-8*io(p/.4):p<.5?-8:-8+8*io((p-.5)/.5);cena(c1,{d,tela:p<.95?null:r3(t+d),bom:p>=1&&Math.abs(t-S0.V)<.0005,aviso:p<.45?'REFERENCIANDO':''})},()=>{tom(500,.1);fim()})}
function passo4(){pergunta(3,'A tela está mostrando o número errado. Qual parâmetro corrige isso?',[
 ['Ganho do eixo',0,'Esse não muda a posição','O ganho define como o eixo responde ao comando. Mexer nele pode deixar o eixo tremendo ou mole. Você voltou o valor original.',20],
 ['Compensação de folga (backlash)',0,'Folga é outra história','Esse compensa a folga quando o eixo inverte o sentido. A sua diferença é de zero deslocado. Você voltou o valor.',20],
 ['O zero-peça (G54) de cada programa',0,'Conserta uma, erra o resto','Você teria que corrigir peça por peça, e as posições fixas da máquina continuariam erradas.',30],
 ['Deslocamento do ponto de referência',1,'Esse mesmo','Ele desloca o ponto de referência do eixo. Corrigiu aqui, todas as posições voltam juntas. O número e o nome mudam em cada fabricante, mas a função é a mesma. Anote o valor original antes de mexer.',5]],passo5)}
function passo5(){$('jogo').classList.add('p4');const s=S0,mx=Math.abs(s.D)*2.5;let oc=0,l=0;
 $('pn').innerHTML=passo(4,'Leve o zero de volta')+`<p class="ap" id="ap">A diferença é <b id="df"></b>. Você soma ou subtrai no parâmetro?</p><div class="reg"><div class="tr"></div><div class="mk al" style="left:50%"><b>${f3(s.V)}</b><small>anotado</small></div><div class="mk ag" id="ag"><small>agora</small><b></b></div></div>
 <div class="ss"><button type="button" data-l="-1" aria-pressed="false">− Subtrair</button><button type="button" data-l="1" aria-pressed="false">+ Somar</button></div>
 <div class="ct"><small>Parâmetro de referência</small><b id="ct"></b></div><button class="bt" id="sal" type="button" disabled>Salvar e referenciar</button>`;
 const er=()=>r3(leit()-s.V),poe=v=>{const q=Math.max(-1,Math.min(1,(v-s.V)/mx)),e=$('ag');e.style.left=50+q*50+'%';e.dataset.b=q<-.55?'e':q>.55?'d':'';e.querySelector('b').textContent=f3(v)};
 const conta=()=>{const a=Math.abs(er());$('ct').innerHTML=l?`${f3(s.c)} <i>${l>0?'+':'−'} ${f3(a)}</i> = ${f3(r3(s.c+l*a))}`:`${f3(s.c)} <i>?</i>`;$('sal').disabled=!l;$('pn').querySelectorAll('[data-l]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.l===l))};
 poe(leit());$('df').textContent=f3(Math.abs(er()));conta();
 $('pn').querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{if(oc)return;l=+b.dataset.l;clique();conta()});
 $('sal').onclick=()=>{if(oc||!l)return;oc=1;const de=leit(),a0=Math.abs(er()),feito=l;s.c=r3(s.c+l*a0);aj++;gasta(10);clique();$('pn').classList.add('oc');$('sal').disabled=true;$('ap').textContent='Referenciando e voltando no relógio...';scrollTo({top:0,behavior:calmo?'auto':'smooth'});
  vai(()=>{const pa=leit(),a=Math.abs(er());let q=-1;anda(calmo?200:1100,p=>{const v=r3(de+(pa-de)*io(p));poe(v);const k=Math.floor(p*8);if(k!==q){q=k;tom(a<a0?420+k*50:420-k*30,.06,.05)}},()=>{poe(pa);
   const fim=()=>{oc=0;$('pn').classList.remove('oc')};
   if(a<.0005){$('ag').classList.add('ok');bip();return setTimeout(()=>{fim();folha('Voltou para o lugar!','Relógio no 0 e o mesmo número de antes na tela. É assim que se recupera o zero.','Continuar',passo6,`<div class="leit">${f3(s.V)}<small>igual ao anotado</small></div>`)},600)}
   ruim();l=0;fim();conta();$('ap').innerHTML=`<b>Afastou!</b> Você ${feito>0?'somou':'subtraiu'} e a diferença foi para <b>${f3(a)}</b>. O que isso te diz sobre o lado certo?`})})}}
function passo6(){$('jogo').classList.remove('p4');pergunta(5,'O número bateu. E agora?',[
 ['Libero a máquina para produção',0,'Calma, foi uma medida só','Uma referência certa pode ser sorte. Se ela não repetir, a primeira peça vira refugo, ou coisa pior.',30],
 ['Apago as anotações e fecho a ordem',0,'Guarda esse papel!','O valor do ponto e o parâmetro novo vão no registro da máquina. Na próxima troca, eles valem ouro.',10],
 ['Referencio mais vezes, confiro o ponto e usino uma peça de teste',1,'Serviço fechado','Repetiu três vezes no mesmo valor, e a peça de teste mediu certo. Agora libera.',20]],vence)}
function vence(){evt('terminou');[523,659,784,1047].forEach((f,i)=>setTimeout(()=>tom(f,.3,.12),i*120));window.__mtLab=LAB+' (fim)';
 const s=erros===0&&aj<=2?['Mestre da geometria','Pode assinar a ordem.']:erros<=2&&aj<=4?['Técnico cabuloso','Recuperou o zero com método.']:erros<=5?['Suou, mas zerou','Chegou no valor. Na próxima, com menos tentativa.']:['Aprendeu na marra','O zero voltou, e agora você sabe o caminho.'];
 let rec=null;try{rec=+localStorage.getItem('plantao4')||null;if(!rec||min<rec)localStorage.setItem('plantao4',min)}catch(e){}
 const t=`Troquei o fuso de uma CNC e recuperei o zero com ${aj} ajuste${aj>1?'s':''}, em ${hrs(min)}. Nível difícil. Duvido você fazer em menos:`;
 $('jogo').hidden=true;$('fim').hidden=false;$('fim').innerHTML=`<div class="top"><a href="../index.html"><img src="../imagens/logo.svg" alt="">Plantão MecaTech</a></div>
 <div class="sel"><h1>${s[0]}</h1><div class="t">${hrs(min)}</div><p>${aj} ajuste${aj>1?'s':''} no parâmetro e ${erros} erro${erros===1?'':'s'}. ${s[1]}</p></div>
 ${cardV()}<a class="bt v" id="desa" ${fora} href="https://wa.me/?text=${encodeURIComponent(t+' '+LINK)}">Desafiar no WhatsApp</a><button class="bt c" id="dnv" type="button">Jogar de novo com outros valores</button>
 <a class="outro" href="plantao.html"><span><small>Próximo plantão</small><b>A mesa que travava</b></span><strong>Jogar</strong></a>
 <a class="bt c lab" href="../index.html">Conhecer o MecaTech LAB grátis</a>
 <h2>O que é geometria da máquina?</h2><p>É cada parte estar na posição certa em relação às outras. O programa manda o X ir para um número, e a peça só sai certa se esse número cair sempre no mesmo lugar. Aqui você cuidou da posição do zero de um eixo.</p>
 <h2>O que você fez</h2><p>O fuso novo nunca monta na mesma posição do velho. O zero do eixo se desloca, e todas as posições vão junto. Com o ponto anotado antes, dá para medir esse deslocamento e devolver no parâmetro.</p>
 <h2>A conta desta rodada</h2><p>Tela depois da troca: ${f3(r3(S0.V+S0.D))}<br>Anotado: ${f3(S0.V)}<br>Diferença: ${sg(S0.D)}<br>Parâmetro de referência: de ${f3(S0.c0)} para <b>${f3(S0.c)}</b></p>
 <p style="margin-top:10px">O sinal muda de uma máquina para outra, conforme o encoder e o sentido de contagem. Por isso o primeiro ajuste é um teste.</p>
 <h2>E na sua máquina?</h2><p>Siemens, Fanuc, Mitsubishi, Mazak: cada comando tem o seu número e o seu nome. Procure no manual o parâmetro que <b>desloca o ponto de referência do eixo</b>. O raciocínio é sempre este.</p>
 <h2>Leve para a fábrica</h2><ol><li>Anote o ponto e faça o backup <b>antes</b> de soltar o fuso.</li><li>Deixe o relógio preso no mesmo lugar, do começo ao fim.</li><li>Mudou o parâmetro de referência, referencie de novo. Só depois leia a tela.</li><li>Com encoder absoluto, o ajuste segue outro procedimento. Vá pelo manual do fabricante.</li></ol>
 <p style="margin-top:10px">Trave o eixo e bloqueie a máquina antes de soltar o fuso, principalmente em eixo vertical, que pode cair.</p>
 <div class="canal"><b>Já trocou um fuso desses?</b><p>Conta nos comentários do canal como você fez. O próximo plantão pode ser o seu.</p><a class="bt c" href="https://www.youtube.com/@mecatechexplora?sub_confirmation=1" ${fora}>Seguir no YouTube</a></div>
 <p style="margin-top:18px"><a class="bt" href="https://mecatechexploralab.github.io/loja/metrologia.html" ${fora}>Ver o guia de metrologia</a></p>
 <nav class="redes" aria-label="MecaTech">${REDES}</nav>
 <p class="peq">${rec&&rec<min?'Seu melhor tempo: '+hrs(rec)+'. ':''}Tempos e valores são exemplos. Simulação educativa: na máquina real, siga o bloqueio e as normas da sua fábrica. Situação adaptada da fábrica.</p>`;scrollTo(0,0);
 $('dnv').onclick=comeca}
$('tv').onclick=()=>{clique();folha('Ver a resposta?','O vídeo mostra o caminho todo, do ponto anotado até o zero voltar. Se quiser tentar mais um pouco, é só voltar.','Voltar para a máquina',()=>{$('folha').innerHTML=''});$('folha').querySelector('p').insertAdjacentHTML('afterend',cardV())};
$('vai').onclick=()=>{clique();comeca()};
window.__geo=()=>S0;window.__cenaGeo=cena;
})();
