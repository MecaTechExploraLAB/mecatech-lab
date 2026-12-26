/* Plantão 2: a garra que não fechava */
{
/* robô de lado: u = 0 (alto) a 1 (na peça), g = garra 0 a 1, sen/ent = LED do sensor e da entrada, al = alarme, pr = cabo provisório */
function cena(c,o){const k=kit(c),{rr,el,ln}=k,u=o.u||0,g=o.g||0;c.save();c.translate(o.sh||0,0);
 const O=[640,470],W=[330-58*u,250+175*u],a1=235,a2=250,dx=W[0]-O[0],dy=W[1]-O[1],d=Math.hypot(dx,dy),ang=Math.atan2(dy,dx)+Math.acos((a1*a1+d*d-a2*a2)/(2*a1*d)),J=[O[0]+a1*Math.cos(ang),O[1]+a1*Math.sin(ang)];
 /* piso e mesa da peça */
 ln([[30,690],[970,690]],9,N);rr(150,592,245,92,10,D);
 const px=W[0],py=o.leva?W[1]+138:548;
 rr(px-27,py-4,54,48,8,Y);
 /* base */
 rr(545,640,190,48,10,D);rr(585,480,110,165,12,'#FF7A1A');
 /* cabo do sensor: garra, braço, base, módulo */
 const cor=o.falha?R:N,cb=(w,s)=>{c.beginPath();c.moveTo(W[0]+34,W[1]+74);c.quadraticCurveTo(W[0]+72,W[1]-20,W[0]+40,W[1]-34);c.lineTo(J[0]+10,J[1]-44);c.quadraticCurveTo(J[0]+66,J[1]-40,J[0]+58,J[1]+10);c.lineTo(O[0]+52,O[1]-10);c.quadraticCurveTo(760,560,752,690);c.quadraticCurveTo(745,745,600,772);c.lineWidth=w;c.strokeStyle=s;c.stroke()};
 /* braço */
 ln([O,J],78,N);ln([O,J],60,'#FF7A1A');ln([J,W],66,N);ln([J,W],49,'#FF7A1A');[[O,34],[J,30],[W,25]].forEach(([p,r])=>el(p[0],p[1],r,r,'#fff',9));
 if(!o.pr)cb(9,cor);else{cb(5,'#8FA0B8');c.beginPath();c.moveTo(W[0]+34,W[1]+74);c.bezierCurveTo(W[0]+190,W[1]+190,470,640,520,745);c.lineWidth=10;c.strokeStyle=G;c.stroke()}
 /* garra */
 rr(W[0]-19,W[1]+20,38,34,6,S);rr(W[0]-56,W[1]+50,112,38,8,B1);const ab=lp(27,8,g);
 rr(W[0]-40-ab,W[1]+88,20,70,5,'#8FA0B8',8);rr(W[0]+20+ab,W[1]+88,20,70,5,'#8FA0B8',8);
 rr(W[0]+30,W[1]+58,32,24,5,'#fff',7);el(W[0]+46,W[1]+70,8,8,o.sen?Y:'#9FB0C6',0);
 /* IHM */
 rr(742,70,222,168,14,D);rr(760,88,186,112,6,o.al?R:o.ok?'#D9F2E3':'#EEF2F7',7);c.textAlign='center';c.fillStyle=o.al?'#fff':N;c.font='800 27px Inter,sans-serif';(o.al?['FALHA','FECHAR GARRA']:o.ok?['Garra','fechada']:['Produção','rodando']).forEach((t,i)=>{c.font=(o.al&&i?'800 21px':'800 27px')+' Inter,sans-serif';c.fillText(t,853,138+i*33)});rr(838,238,30,40,2,D,7);
 /* painel do CLP, módulo de entradas e válvula */
 rr(40,725,280,130,12,'#EEF2F7',10);rr(62,746,72,88,6,D,7);c.fillStyle='#fff';c.font='800 24px Inter,sans-serif';c.fillText('CLP',98,798);for(let i=0;i<8;i++)rr(152+(i%4)*38,752+Math.floor(i/4)*40,26,26,4,i===2&&o.ent?G:'#9FB0C6',5);
 ln([[320,795],[430,795]],9,B1);
 rr(430,742,178,112,12,S,10);for(let i=0;i<4;i++){el(462+i*38,775,12,12,'#fff',7);el(462+i*38,822,8,8,i===3&&o.ent?Y:'#8FA0B8',4)}
 rr(720,755,170,92,10,B3,9);el(765,800,28,28,'#fff',8);ln([[765,800],[782,784]],7,R);rr(812,776,58,48,6,D,7);
 c.restore()}
const lp=(a,b,x)=>a+(b-a)*x,cl=x=>Math.max(0,Math.min(1,x)),io=x=>x*x*(3-2*x);
/* um ciclo: desce, fecha, sinal, sobe com a peça */
const CIC=.95;
function pose(t,ok){const n=ok?4:2,i=Math.floor(t/CIC),q=(t%CIC)/CIC;
 if(i<n){const u=q<.3?io(q/.3):q<.62?1:1-io(cl((q-.62)/.38)),g=cl((q-.32)/.12);return{u,g,sen:g>=1,ent:g>=1,ok:g>=1,leva:q>.62,pr:ok}}
 if(ok)return{u:0,g:0,ok:1,pr:1};
 const f=t-n*CIC,u=io(cl(f/.3)),g=cl((f-.32)/.12),j=f-.95;return{u,g,sen:g>=1,ent:0,al:j>0,falha:j>0,sh:j>0&&j<.35?Math.sin(j*90)*9*(1-j/.35):0}}
const TF=2*CIC+.95;
window.CASO={video:'bpsgv9H9qOM',capaV:'exp-2.jpg',pagina:'plantao-2.html',lab:'Jogo 2: garra',chave:'plantao2',chamada:'Plantão, 4h12 da madrugada',titulo:'O robô parou com a peça na garra.',
 fala:'“Deu alarme na IHM: falha ao fechar a garra do robô. Mas eu estou vendo a garra fechada!”',desafio:'A equipe de verdade <b>trocou o sensor</b> e a falha continuou. Um defeito desses pode deixar o robô <b>horas parado</b>. Você acha sem trocar peça à toa?',
 denovo:'A falha voltou',real:null,provoca:'A equipe real trocou o sensor e a falha continuou.',metas:[60,150,420],prova:f=>f.has('balanca')||f.has('prov'),
 outro:['plantao-3.html','A CNC que não achava o zero'],guia:['https://mecatechexploralab.github.io/loja/sensores.html','Ver o guia de sensores'],
 explica:`<h2>O que estava acontecendo</h2><p>A garra fechava e o sensor enxergava. O fio do sinal estava rompido <b>por dentro do cabo</b>, entre o sensor e o módulo de entradas. Quando o braço se mexia, o contato abria, e o CLP achava que a garra não tinha fechado.</p><p style="margin-top:10px"><b>No caso real:</b> trocaram o sensor primeiro, e a falha continuou. O defeito estava no cabo que liga o módulo até o conector M8 do sensor.</p>
 <h2>O caminho mais curto</h2><ol><li>Ler o alarme: o CLP mandou fechar e não recebeu a resposta.</li><li>Olhar o LED do sensor: aceso.</li><li>Olhar o LED da entrada no módulo: apagado.</li><li>Entre um e outro só tem o cabo. Medir <b>balançando</b>.</li></ol>
 <h2>Leve para a fábrica</h2><p>LED aceso no sensor e apagado na entrada aponta para o que está no meio. Cabo que se mexe com o robô pode romper por dentro com a capa inteira. Antes de entrar na célula, pare o robô e faça o bloqueio.</p>`,
 partes:{ihm:{n:'IHM',x:85,y:31,a:['alarme','oper']},garra:{n:'Garra',x:12,y:31,a:['ver','limpa']},sensor:{n:'Sensor',x:13,y:47,a:['leds','ajusta','trocas']},cabo:{n:'Cabo',x:48,y:14,a:['fora','contp','balanca','prov']},modulo:{n:'Módulo',x:52,y:92,a:['lede','porta']},clp:{n:'CLP',x:18,y:92,a:['online','tempo']},ar:{n:'Ar',x:81,y:92,a:['pressao','valvula']}},
 acoes:{
 alarme:{t:'Ler o alarme completo',m:2,h:'Faltou a resposta',x:'O CLP mandou fechar e esperou o sinal de garra fechada. O tempo acabou e o sinal não chegou.',n:'O CLP manda fechar e não recebe o sinal de garra fechada.',p:1},
 oper:{t:'Perguntar ao operador',m:3,h:'O operador contou',x:'“Tem hora que passa direto, tem hora que para. Já trocaram peça aí no outro turno.”',n:'A falha vai e volta.',p:1},
 ver:{t:'Olhar a garra fechando',m:5,r:1,h:'A garra fecha de verdade',x:'Os dedos seguram a peça com firmeza. Mesmo assim, o alarme aparece.',n:'A garra fecha e segura a peça.',p:1},
 limpa:{t:'Desmontar e limpar a garra',m:90,h:'Garra em ordem',x:'Uma hora e meia depois: sem folga e sem sujeira. Você montou tudo de volta.',n:'Garra limpa, sem folga.'},
 leds:{t:'Olhar o LED do sensor na hora da falha',m:5,r:1,v:['LED do sensor',['aceso'],'aceso'],h:'O sensor enxerga',x:'Com a garra fechada, o LED acende. E continua aceso quando o alarme aparece.',l:['LED aceso','no sensor, na hora da falha'],n:'Na falha, o LED do sensor está aceso.',p:1},
 ajusta:{t:'Ajustar a posição do sensor',m:15,r:1,h:'Continua igual',x:'O sensor já estava na distância certa. Mexer nele não mudou nada.',n:'Posição do sensor estava certa.'},
 trocas:{t:'Trocar o sensor',m:30,c:400,r:1,h:'Sensor novo, falha velha',x:'Foi isso que a equipe real fez. O robô rodou duas vezes e parou de novo.',n:'Trocou o sensor e a falha continuou.',e:1},
 fora:{t:'Olhar o cabo por fora',m:5,h:'Por fora, parece novo',x:'Capa inteira, conector M8 bem rosqueado. Só que fio pode romper por dentro.',n:'Cabo sem marca por fora.'},
 contp:{t:'Medir a continuidade com o cabo parado',m:15,h:'Parado, deu bom',x:'O multímetro apitou nos três fios. Mas na máquina esse cabo não fica parado.',l:['0,3 Ω','cabo parado'],n:'Cabo com continuidade, parado.'},
 balanca:{t:'Medir a continuidade balançando o cabo',m:20,m2:1,h:'O fio abriu!',x:'Quando você dobra perto do conector, o fio do sinal abre. Soltou, volta. É o mesmo movimento que o braço faz.',l:['Aberto','fio do sinal, dobrando o cabo',1],n:'Dobrando o cabo, o fio do sinal abre.',p:1},
 prov:{t:'Ligar um cabo provisório por fora',m:20,r:1,ok:1,h:'Rodou sem falhar',x:'Mesmo sensor, mesmo módulo, outro cabo. O alarme não voltou.',n:'Com cabo provisório, a falha sumiu.',p:1},
 lede:{t:'Olhar o LED da entrada na hora da falha',m:5,r:1,v:['LED da entrada',['aceso'],'apagado'],h:'O sinal não chega',x:'Nos ciclos bons, o LED da entrada acende. Na falha, ele fica apagado.',l:['LED apagado','no módulo, na hora da falha',1],n:'Na falha, o LED da entrada está apagado.',p:1},
 porta:{t:'Passar o sensor para outra porta',m:15,r:1,h:'A falha foi junto',x:'Outra porta, mesmo cabo, mesmo alarme. A porta não era o problema.',n:'Em outra porta do módulo, a falha continua.',p:1},
 online:{t:'Ver a entrada no programa',m:10,r:1,v:['Entrada no CLP',['1'],'0'],h:'A entrada fica em 0',x:'O programa está certo: ele espera o sinal, e o sinal não vem.',l:['0','entrada do sensor, na falha',1],n:'No programa, a entrada fica em 0 na falha.'},
 tempo:{t:'Aumentar o tempo do alarme',m:10,r:1,h:'Só demorou mais',x:'O alarme voltou, alguns segundos depois. Esticar o tempo esconde o defeito e não resolve.',n:'Aumentou o tempo do alarme e a falha voltou.',e:1},
 pressao:{t:'Conferir a pressão do ar',m:5,h:'Pressão certa',x:'O manômetro marca o valor de trabalho, e não cai quando a garra fecha.',l:['6 bar','na entrada da garra'],n:'Pressão do ar certa: 6 bar.'},
 valvula:{t:'Trocar a válvula da garra',m:60,c:700,r:1,h:'Válvula nova, falha velha',x:'A garra já fechava antes. A válvula estava fazendo o trabalho dela.',n:'Trocou a válvula e a falha continuou.',e:1}},
 diagnosticos:[
 ['Sensor com defeito',30,400,'Sensor novo e a falha voltou. Se o LED acende com a garra fechada, ele está enxergando.'],
 ['Garra com folga',120,1500,'Garra nova e o mesmo alarme. Ela já segurava a peça antes.'],
 ['Válvula da garra',60,700,'Válvula nova e nada mudou. O ar já chegava.'],
 ['Cabo entre o sensor e o módulo',0,0,''],
 ['Módulo de entradas',90,2500,'Módulo novo e a falha continuou. Teste outra porta antes de condenar o módulo.'],
 ['Programa do CLP',60,0,'Uma hora olhando o programa. Ele está certo: o sinal é que não chega.'],
 ['Pressão de ar baixa',20,0,'Você subiu a pressão e a falha voltou. A garra já fechava com força.']],
 passo(t,v,ok){const n=ok?4:2,i=Math.floor(t/CIC),q=(t%CIC)/CIC;if(i<n)return{tique:i,h:v?`${v[0]}<b>${q>.45?v[1][0]:'...'}</b>`:`Ciclo<b>${i+1}</b>`};
  if(ok)return{bate:1,h:'4 ciclos<b>sem falha</b>',fim:t>n*CIC+1};
  if(t<TF)return{tique:2,h:v?`${v[0]}<b>...</b>`:'Ciclo<b>3</b>'};return{bate:1,mau:!(v&&v[2]===v[1][0]),h:v?`${v[0]}<b>${v[2]}</b>`:'IHM<b>FALHA!</b>',fim:t>TF+1.1}},
 pinta(c,t,calmo){const p=t<0?{u:1,g:1,sen:1,al:1}:pose(t,this._ok);if(calmo)p.sh=0;cena(c,p)},
 capa(c,t){const q=t%4.6,p=pose(q,0);c.save();c.translate(40,-28);c.scale(.8,.8);cena(c,p);c.restore();if(p.al)carimbo(c,560,470,'FALHA!')}};
}
