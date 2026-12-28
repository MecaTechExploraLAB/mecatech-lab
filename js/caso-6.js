/* Plantão 6: o sensor da garra fora da faixa, com conserto na mão */
{
/* robô de lado: u = 0 (alto) a 1 (na peça), g = garra 0 a 1, sen/ent = LED do sensor e da entrada, al = alarme, pr = cabo provisório */
function cena(c,o){const k=kit(c),{rr,el,ln}=k,u=o.u||0,g=o.g||0;c.save();c.translate(o.sh||0,0);
 const O=[640,470],W=[330-58*u,250+175*u],a1=235,a2=250,dx=W[0]-O[0],dy=W[1]-O[1],d=Math.hypot(dx,dy),ang=Math.atan2(dy,dx)+Math.acos((a1*a1+d*d-a2*a2)/(2*a1*d)),J=[O[0]+a1*Math.cos(ang),O[1]+a1*Math.sin(ang)];
 /* piso e mesa da peça */
 ln([[30,690],[970,690]],9,N);rr(150,592,245,92,10,D);
 const px=W[0],py=o.leva?W[1]+138:548;
 rr(px-27,py-4,54,48,8,Y);
 /* base */
 rr(545,640,190,48,10,D);rr(585,480,110,165,12,'#2F7FE0');
 /* cabo do sensor: garra, braço, base, módulo */
 const cor=o.falha?R:N,cb=(w,s)=>{c.beginPath();c.moveTo(W[0]+98,W[1]+58);c.quadraticCurveTo(W[0]+96,W[1]-20,W[0]+40,W[1]-34);c.lineTo(J[0]+10,J[1]-44);c.quadraticCurveTo(J[0]+66,J[1]-40,J[0]+58,J[1]+10);c.lineTo(O[0]+52,O[1]-10);c.quadraticCurveTo(760,560,752,690);c.quadraticCurveTo(745,745,600,772);c.lineWidth=w;c.strokeStyle=s;c.stroke()};
 /* braço */
 ln([O,J],78,N);ln([O,J],60,'#2F7FE0');ln([J,W],66,N);ln([J,W],49,'#2F7FE0');[[O,34],[J,30],[W,25]].forEach(([p,r])=>el(p[0],p[1],r,r,'#fff',9));
 if(1)cb(9,N);else{cb(5,'#8FA0B8');c.beginPath();c.moveTo(W[0]+34,W[1]+74);c.bezierCurveTo(W[0]+190,W[1]+190,470,640,520,745);c.lineWidth=10;c.strokeStyle=G;c.stroke()}
 /* garra */
 rr(W[0]-19,W[1]+20,38,34,6,S);rr(W[0]-56,W[1]+50,112,38,8,B1);const ab=lp(27,8,g);
 rr(W[0]-40-ab,W[1]+88,20,70,5,'#8FA0B8',8);rr(W[0]+20+ab,W[1]+88,20,70,5,'#8FA0B8',8);
 rr(W[0]+30,W[1]+52,74,34,6,'#fff',7);for(let i=0;i<5;i++)rr(W[0]+38+i*9,W[1]+61,6,16,1,i<(o.br||0)?(i<2?R:G):'#C9D3E0',0);el(W[0]+93,W[1]+69,6,6,o.sen?Y:'#9FB0C6',0);
 /* IHM */
 rr(742,70,222,168,14,D);rr(760,88,186,112,6,o.al?R:o.ok?'#D9F2E3':'#EEF2F7',7);c.textAlign='center';c.fillStyle=o.al?'#fff':N;c.font='800 27px Inter,sans-serif';(o.al?['FALHA','GARRA FECHADA']:o.ok?['Garra','fechada']:['Produção','rodando']).forEach((t,i)=>{c.font=(o.al&&i?'800 20px':'800 27px')+' Inter,sans-serif';c.fillText(t,853,138+i*33)});rr(838,238,30,40,2,D,7);
 /* painel do CLP, módulo de entradas e válvula */
 rr(40,725,280,130,12,'#EEF2F7',10);rr(62,746,72,88,6,D,7);c.fillStyle='#fff';c.font='800 24px Inter,sans-serif';c.fillText('CLP',98,798);for(let i=0;i<8;i++)rr(152+(i%4)*38,752+Math.floor(i/4)*40,26,26,4,i===2&&o.ent?G:'#9FB0C6',5);
 ln([[320,795],[430,795]],9,B1);
 rr(430,742,178,112,12,S,10);for(let i=0;i<4;i++){el(462+i*38,775,12,12,'#fff',7);el(462+i*38,822,8,8,i===3&&o.ent?Y:'#8FA0B8',4)}
 rr(720,755,170,92,10,B3,9);el(765,800,28,28,'#fff',8);ln([[765,800],[782,784]],7,R);rr(812,776,58,48,6,D,7);
 c.restore()}
const lp=(a,b,x)=>a+(b-a)*x,cl=x=>Math.max(0,Math.min(1,x)),io=x=>x*x*(3-2*x),CIC=.95,TF=2*CIC+.95;
function pose(t,ok){const n=ok?4:2,i=Math.floor(t/CIC),q=(t%CIC)/CIC;
 if(i<n){const u=q<.3?io(q/.3):q<.62?1:1-io(cl((q-.62)/.38)),g=cl((q-.32)/.12),f=g>=1;return{u,g,sen:f,ent:f,ok:f,br:f?(ok?4:3):0,leva:q>.62}}
 if(ok)return{u:0,g:0,ok:1};
 const f=t-n*CIC,u=io(cl(f/.3)),g=cl((f-.32)/.12),j=f-.95;return{u,g,sen:0,ent:0,br:g>=1?2:0,al:j>0,sh:j>0&&j<.35?Math.sin(j*90)*9*(1-j/.35):0}}
/* ---------- o conserto na mão: desligar, travar e regular o sensor ---------- */
const MI=.44,MA=.62,FER={cad:['Cadeado','<path d="M15 22v-7a9 9 0 0 1 18 0v7" fill="none"/><rect x="9" y="21" width="30" height="22" rx="5" fill="#E2483D"/><path d="M24 29v7"/>'],fenda:['Fenda grande','<rect x="17" y="3" width="14" height="20" rx="5" fill="#FF8A1F"/><path d="M20 23h8v14h-8z" fill="#C9D3E0"/><path d="M18 37h12v6H18z" fill="#C9D3E0"/>'],borne:['Chave de borne','<rect x="18" y="3" width="12" height="20" rx="6" fill="#FFC53D"/><path d="M24 23v20" stroke-width="5"/>']};
function ajuste(o,fim){let et=0,v=.2,gi=0,desl=0,junto=null;const F=o.el,$=q=>F.querySelector(q);delete F.dataset.solta;
 o.folha(`<h2 id="ajt"></h2><svg id="ajs" viewBox="0 0 360 232" role="img"></svg><p id="ajm" aria-live="polite"></p><div id="ajf">${Object.keys(FER).map(k=>`<button type="button" data-f="${k}"><svg viewBox="0 0 48 48" fill="none" stroke="#0B1F45" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${FER[k][1]}</svg>${FER[k][0]}</button>`).join('')}</div><button class="bt" id="ajb" type="button" hidden></button>`);
 const diz=(t,m)=>{const e=$('#ajm');e.textContent=t;e.className=m?'mau':''};
 const chave=()=>`<rect x="95" y="8" width="170" height="216" rx="14" fill="#EEF2F7" stroke="#0B1F45" stroke-width="5"/><text x="180" y="38" text-anchor="middle" font-size="19">CHAVE GERAL</text><circle cx="180" cy="122" r="62" fill="#FFD43B" stroke="#0B1F45" stroke-width="5"/><text x="180" y="206" text-anchor="middle" font-size="19" fill="${desl?'#15803D':'#D92D23'}">${desl?'DESLIGADA':'LIGADA'}</text><g id="alvo" style="cursor:pointer"><circle cx="180" cy="122" r="50" fill="#E2483D" stroke="#0B1F45" stroke-width="5"/><g style="transition:transform .3s;transform-origin:180px 122px;transform:rotate(${desl?90:0}deg)"><rect x="166" y="70" width="28" height="104" rx="11" fill="#B4281F" stroke="#0B1F45" stroke-width="5"/><path d="M180 82v22" stroke="#fff" stroke-width="6"/></g></g>`;
 const sensor=()=>{let s='';for(let i=0;i<20;i++){const x=(i+.5)/20,no=x>=MI&&x<=MA;s+=`<rect x="${36+i*14.4}" y="52" width="11" height="34" rx="2" fill="${x<=v?(no?'#22A35A':x<MI?'#FFC53D':'#E5342B'):'#31486F'}"/>`}
  const X=36+288*MI,W=288*(MA-MI);return `<rect x="8" y="8" width="344" height="216" rx="16" fill="#1257A8" stroke="#0B1F45" stroke-width="5"/><text x="26" y="34" fill="#fff" font-size="17">SENSOR DA GARRA</text><rect x="26" y="42" width="308" height="54" rx="8" fill="#0B1F45"/>${s}<path d="M${X} 106v-8h${W}v8" fill="none" stroke="#8CF0B4" stroke-width="4"/><text x="${X+W/2}" y="124" text-anchor="middle" fill="#8CF0B4" font-size="15">FAIXA CERTA</text><circle cx="60" cy="172" r="15" fill="${v>=MI?'#FFD43B':'#6E86A8'}" stroke="#0B1F45" stroke-width="4"/><text x="60" y="208" text-anchor="middle" fill="#fff" font-size="15">SAÍDA</text><g id="alvo"><circle cx="190" cy="176" r="36" fill="#EEF2F7" stroke="#0B1F45" stroke-width="5"/><g transform="rotate(${gi} 190 176)"><circle cx="190" cy="176" r="19" fill="#C9D3E0" stroke="#0B1F45" stroke-width="4"/><path d="M176 176h28" stroke="#0B1F45" stroke-width="6"/>${et>1?'<rect x="182" y="150" width="16" height="52" rx="8" fill="#FFC53D" stroke="#0B1F45" stroke-width="4"/>':''}</g></g>${et>1?'<path d="M238 150a54 54 0 0 1-8 60m-1-13l1 14 13-5" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><rect x="0" y="100" width="360" height="132" fill="transparent"/>':`<text x="290" y="172" text-anchor="middle" fill="#fff" font-size="15">AJUSTE</text><path d="M262 178h-26m8-7l-8 7 8 7" stroke="#fff" stroke-width="4" fill="none"/>`}`};
 const pinta=()=>{$('#ajs').innerHTML=et<1?chave():sensor();const a=$('#ajs');a.style.touchAction=et>1?'none':'auto';if(et<1&&!desl)$('#alvo').onclick=()=>{desl=1;o.tom(140,.2,.3,'triangle',70);pinta();diz('Agora arraste o cadeado até a chave.')}};
 const vai=n=>{et=n;$('#ajt').textContent=n<1?'Antes de entrar, trave':'Regule o sensor';if(n===1){v=.2;diz('Ele não enxerga a peça: a barrinha está baixa. Arraste a ferramenta certa até o parafuso.')}if(n===2)diz('Arraste o dedo em círculo até a barrinha entrar na faixa certa.');$('#ajf').hidden=n>1;$('#ajm').style.minHeight=n>1?'136px':'';const b=$('#ajb');b.hidden=n<2;b.textContent='Testar';b.onclick=testa;pinta()};
 const solta=k=>{if(et<1){if(k!=='cad')return diz('Primeiro o bloqueio. Essa fica para depois.',1);if(!desl)return diz('Desligue a chave antes. Toque nela.',1);o.bip();return vai(1)}
  if(k==='borne'){o.tom(500,.06,.2,'square',300);return vai(2)}diz(k==='fenda'?'Grande demais. Esse parafuso é da chave de borne.':'O cadeado já fez a parte dele.',1)};
 const mexe=d=>{const a=v;v=Math.max(.03,Math.min(.97,v+d/900));gi+=d;if((a*20|0)!==(v*20|0))o.tom(v>=MI&&v<=MA?900:420,.04,.06);pinta()};
 function testa(){const d=$('#ajm'),fr=v<MI,ft=v>MA;d.className='';d.innerHTML=`<span class="ajr"><span class="${fr?'n':'s'}"><small>Com a peça</small>${fr?'Não vê':'Vê'}</span><span class="${ft?'n':'s'}"><small>Garra vazia</small>${ft?'Vê peça!':'Não vê'}</span></span>${fr?'Sinal fraco: a peça está lá e o sensor não avisa. Gire no sentido do relógio.':ft?'Passou do ponto: a garra está vazia e ele diz que tem peça. Volte um pouco.':'Regulado! Vê a peça, e só a peça.'}`;
  if(fr||ft)return o.tom(150,.4,.3,'triangle',60);o.bip();et=3;const b=$('#ajb');b.textContent='Tirar o cadeado e rodar';b.onclick=()=>{o.fecha();o.roda(fim)}}
 /* girar */
 const s=$('#ajs');let g=null;const ang=e=>{const r=s.getBoundingClientRect(),k=r.width/360;return Math.atan2(e.clientY-r.top-176*k,e.clientX-r.left-190*k)*180/Math.PI};
 s.onpointerdown=e=>{if(et!==2)return;g=ang(e);s.setPointerCapture(e.pointerId);e.preventDefault()};s.onpointermove=e=>{if(g===null||et!==2)return;const a=ang(e);let d=a-g;if(d>180)d-=360;if(d<-180)d+=360;g=a;mexe(d)};s.onpointerup=s.onpointercancel=()=>{g=null};
 F.onkeydown=e=>{if(et===2&&/^Arrow(Left|Right)$/.test(e.key)){mexe(e.key==='ArrowRight'?12:-12);e.preventDefault()}};
 /* arrastar ferramenta (toque simples ou teclado também servem) */
 F.querySelectorAll('#ajf button').forEach(b=>{let x0,y0,an=0;b.onpointerdown=e=>{x0=e.clientX;y0=e.clientY;an=0;junto=b;b.setPointerCapture(e.pointerId)};
  b.onpointermove=e=>{if(junto!==b)return;const x=e.clientX-x0,y=e.clientY-y0;if(Math.hypot(x,y)>8)an=1;b.style.transform=`translate(${x}px,${y}px) scale(1.08)`;b.style.zIndex=5};
  b.onpointerup=e=>{if(junto!==b)return;junto=null;b.style.transform='';b.style.zIndex='';if(!an)return;b.dataset.an=1;const r=$('#alvo').getBoundingClientRect(),m=34;if(e.clientX>r.left-m&&e.clientX<r.right+m&&e.clientY>r.top-m&&e.clientY<r.bottom+m)solta(b.dataset.f)};
  b.onpointercancel=()=>{junto=null;b.style.transform=''};b.onclick=()=>{if(b.dataset.an){delete b.dataset.an;return}solta(b.dataset.f)}});
 vai(0);diz('Toque na chave geral para desligar o robô.')}
{const e=document.createElement('style');e.textContent='#ajs{display:block;width:100%;max-width:440px;margin:0 auto 10px;user-select:none;-webkit-user-select:none}#ajs text{font-family:Barlow,sans-serif;font-weight:700}#ajm{min-height:52px;font-weight:700}#ajm.mau{color:#C22318}#ajf[hidden]{display:none}#ajf{display:grid;grid-template-columns:repeat(3,1fr);gap:9px}#ajf button{position:relative;touch-action:none;user-select:none;-webkit-user-select:none;border:3px solid var(--n);border-radius:14px;background:#fff;font-weight:700;font-size:15px;line-height:1.1;padding:8px 4px;display:grid;justify-items:center;gap:4px;cursor:grab}#ajf svg{width:46px;height:46px;pointer-events:none}.ajr{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-bottom:8px}.ajr>span{border-radius:12px;padding:7px;text-align:center;font-size:21px;line-height:1.15;color:#fff;background:#15803D}.ajr>.n{background:#D92D23}.ajr small{display:block;font-size:14px}';document.head.append(e)}
window.CASO={ajuste,inventado:1,pagina:'plantao-6.html',lab:'Jogo 6: sensor da garra',chave:'plantao6',chamada:'Plantão, 23h40',titulo:'A garra fecha e o robô não acredita.',
 fala:'“Falha de garra fechada de novo! Trocaram o sensor hoje cedo e agora para toda hora.”',desafio:'A garra segura a peça, mas o sinal não chega. Ache o motivo e <b>conserte com as suas mãos</b>.',
 denovo:'A falha voltou',real:null,provoca:'O sensor era novo e o robô continuava parando.',metas:[45,120,300],prova:f=>f.has('leds')||f.has('perto'),
 outro:['plantao-2.html','Mesmo alarme, outro defeito'],guia:['https://mecatechexploralab.github.io/loja/sensores.html','Ver o guia de sensores'],
 explica:`<h2>O que estava acontecendo</h2><p>Trocaram o sensor e ninguém regulou. A garra fechava na peça, mas o sinal ficava <b>fraco demais</b> para ligar a saída.</p>
 <h2>Por que existe uma faixa</h2><ul><li><b>Sinal fraco:</b> a peça está lá e ele não avisa. O robô para.</li><li><b>Sinal forte demais:</b> a garra está vazia e ele avisa que tem peça. O robô segue sem nada.</li></ul>
 <h2>Leve para a fábrica</h2><p>Trocou o sensor? Regule e teste dos dois jeitos: <b>com a peça</b> e com a <b>garra vazia</b>. Antes de entrar na célula, pare, desligue e trave.</p>`,
 partes:{ihm:{n:'IHM',x:85,y:31,a:['alarme','oper']},garra:{n:'Garra',x:12,y:31,a:['ver','limpa']},sensor:{n:'Sensor',x:13,y:47,a:['leds','perto','trocas']},cabo:{n:'Cabo',x:48,y:14,a:['fora','balanca']},modulo:{n:'Módulo',x:52,y:92,a:['lede','porta']},clp:{n:'CLP',x:18,y:92,a:['online','tempo']},ar:{n:'Ar',x:81,y:92,a:['pressao','valvula']}},
 acoes:{
 alarme:{t:'Ler o alarme completo',m:2,h:'Falha de garra fechada',x:'O CLP mandou fechar e ficou esperando o sinal do sensor. Ele não veio.',n:'O CLP não recebe o sinal de garra fechada.',p:1},
 oper:{t:'Perguntar ao operador',m:3,h:'O operador contou',x:'“Antes não dava isso. Começou depois que trocaram o sensor da garra.”',n:'Começou depois da troca do sensor.',p:1},
 ver:{t:'Olhar a garra fechando',m:5,r:1,h:'A garra fecha de verdade',x:'Os dedos seguram a peça com firmeza. Mesmo assim, o alarme aparece.',n:'A garra fecha e segura a peça.',p:1},
 limpa:{t:'Desmontar e limpar a garra',m:90,h:'Garra em ordem',x:'Uma hora e meia depois: sem folga e sem sujeira. Você montou tudo de volta.',n:'Garra limpa, sem folga.'},
 leds:{t:'Olhar a barrinha do sensor na hora da falha',m:5,r:1,v:['Luz do sensor',['acesa'],'apagada'],h:'Sinal fraco',x:'Com a peça na garra, a barrinha sobe só um pouco e a luz da saída não acende.',l:['Sinal fraco','barrinha abaixo da faixa',1],n:'Na falha, a barrinha fica baixa e a luz apagada.',p:1},
 perto:{t:'Chegar um metal bem perto do sensor',m:5,h:'Agora ele vê',x:'Com o metal encostado, a barrinha sobe e a luz acende. O sensor funciona: só não alcança a peça.',l:['Luz acesa','com o metal encostado'],n:'O sensor funciona, mas só de muito perto.',p:1},
 trocas:{t:'Trocar o sensor de novo',m:30,c:400,r:1,h:'Outro sensor, mesma falha',x:'Saiu da caixa e foi para a garra do mesmo jeito. Faltou alguma coisa nessa troca.',n:'Trocou o sensor e a falha continuou.',e:1},
 fora:{t:'Olhar o cabo por fora',m:5,h:'Cabo inteiro',x:'Capa sem marca e conector bem rosqueado.',n:'Cabo sem marca por fora.'},
 balanca:{t:'Medir a continuidade balançando o cabo',m:20,h:'O cabo está bom',x:'O multímetro apitou o tempo todo, mesmo dobrando perto do conector.',l:['0,3 Ω','cabo dobrando'],n:'Cabo com continuidade, até balançando.',p:1},
 lede:{t:'Olhar o LED da entrada na hora da falha',m:5,r:1,v:['LED da entrada',['aceso'],'apagado'],h:'O sinal não chega',x:'Na falha, a entrada fica apagada. E no sensor, a luz está acesa ou apagada?',l:['LED apagado','no módulo, na hora da falha',1],n:'Na falha, o LED da entrada está apagado.',p:1},
 porta:{t:'Passar o sensor para outra porta',m:15,r:1,h:'A falha foi junto',x:'Outra porta, mesmo alarme. A porta não era o problema.',n:'Em outra porta do módulo, a falha continua.'},
 online:{t:'Ver a entrada no programa',m:10,r:1,v:['Entrada no CLP',['1'],'0'],h:'A entrada fica em 0',x:'O programa está certo: ele espera o sinal, e o sinal não vem.',l:['0','entrada do sensor, na falha',1],n:'No programa, a entrada fica em 0 na falha.'},
 tempo:{t:'Aumentar o tempo do alarme',m:10,r:1,h:'Só demorou mais',x:'O alarme voltou, alguns segundos depois. Esticar o tempo esconde o defeito e não resolve.',n:'Aumentou o tempo do alarme e a falha voltou.',e:1},
 pressao:{t:'Conferir a pressão do ar',m:5,h:'Pressão certa',x:'O manômetro marca o valor de trabalho, e não cai quando a garra fecha.',l:['6 bar','na entrada da garra'],n:'Pressão do ar certa: 6 bar.'},
 valvula:{t:'Trocar a válvula da garra',m:60,c:700,r:1,h:'Válvula nova, falha velha',x:'A garra já fechava antes. A válvula estava fazendo o trabalho dela.',n:'Trocou a válvula e a falha continuou.',e:1}},
 diagnosticos:[
 ['Sensor queimado',30,400,'Outro sensor e a falha voltou. Chegue um metal bem perto dele e veja se a luz acende.'],
 ['Cabo entre o sensor e o módulo',45,300,'Cabo novo e nada mudou. Olhe a luz do próprio sensor na hora da falha.'],
 ['Garra com folga',120,1500,'Garra nova e o mesmo alarme. Ela já segurava a peça antes.'],
 ['Sensor sem regulagem',0,0,''],
 ['Módulo de entradas',90,2500,'Módulo novo e a falha continuou. O sinal nem sai do sensor.'],
 ['Programa do CLP',60,0,'Uma hora olhando o programa. Ele está certo: o sinal é que não chega.'],
 ['Pressão de ar baixa',20,0,'Você subiu a pressão e a falha voltou. A garra já fechava com força.']],
 passo(t,v,ok){const n=ok?4:2,i=Math.floor(t/CIC),q=(t%CIC)/CIC;if(i<n)return{tique:i,h:v?`${v[0]}<b>${q>.45?v[1][0]:'...'}</b>`:`Ciclo<b>${i+1}</b>`};
  if(ok)return{bate:1,h:'4 ciclos<b>sem falha</b>',fim:t>n*CIC+1};
  if(t<TF)return{tique:2,h:v?`${v[0]}<b>...</b>`:'Ciclo<b>3</b>'};return{bate:1,mau:!(v&&v[2]===v[1][0]),h:v?`${v[0]}<b>${v[2]}</b>`:'IHM<b>FALHA!</b>',fim:t>TF+1.1}},
 pinta(c,t,calmo){const p=t<0?{u:1,g:1,al:1,br:2}:pose(t,this._ok);if(calmo)p.sh=0;cena(c,p)},
 capa(c,t){const q=t%4.6,p=pose(q,0);c.save();c.translate(40,-28);c.scale(.8,.8);cena(c,p);c.restore();if(p.al)carimbo(c,560,470,'FALHA!')}};
}
