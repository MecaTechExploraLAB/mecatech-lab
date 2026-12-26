/* Plantão 5: o cilindro que não avançava */
{
const cl=x=>Math.max(0,Math.min(1,x)),io=x=>x*x*(3-2*x);
/* p: haste 0 a 1; q: saída do CLP e LED do conector; v: válvula deslocada; mao: botão manual apertado; al: alarme */
function cena(c,o){const k=kit(c),{rr,el,ln}=k,p=o.p||0,tx=(s,x,y,f,z,a)=>{c.font=f+' Inter,sans-serif';c.fillStyle=z;c.textAlign=a||'center';c.fillText(s,x,y)};
 c.save();c.translate(o.sh||0,0);
 const ar='#1E9BFF',ex='#9FB0C6',man=(P,on)=>{ln(P,24,N);ln(P,12,on?ar:ex)};
 /* mangueiras válvula > cilindro e rede de ar */
 man([[420,372],[420,318],[160,318],[160,236]],o.v);man([[560,372],[560,318],[520,318],[520,236]],!o.v);man([[490,470],[490,535],[800,535],[800,470]],1);
 /* cilindro */
 const x=600+p*235;rr(150+p*330,128,26,88,3,S,7);ln([[176+p*330,172],[x,172]],38,N);ln([[176+p*330,172],[x,172]],22,'#EEF2F7');
 rr(110,96,456,152,14,'#C9D3E066',0);c.beginPath();c.roundRect(110,96,456,152,14);c.lineWidth=11;c.strokeStyle=N;c.stroke();rr(92,84,44,176,8,D);rr(540,84,44,176,8,D);
 rr(x,112,34,120,6,D,8);rr(x+34,132,72,80,8,Y);
 [[190,p<.03],[486,p>.97]].forEach(([a,l])=>{rr(a-26,58,52,28,5,'#fff',7);el(a+12,72,6,6,l?'#F59E0B':ex,0)});
 /* válvula: solenoide, corpo e mola */
 rr(356,372,270,98,10,B3);ln([[491,376],[491,466]],6,N);rr(628,390,64,62,6,S,8);ln([[638,402],[648,440],[658,402],[668,440],[680,402]],6,N);
 if(o.v){ln([[420,450],[420,394]],9,N);ln([[408,410],[420,392],[432,410]],9,N)}else{ln([[560,450],[560,394]],9,N);ln([[548,410],[560,392],[572,410]],9,N)}
 rr(212,366,144,110,10,B1);for(let i=0;i<4;i++)ln([[244+i*27,388],[244+i*27,454]],10,B2);rr(322,o.mao?356:344,26,24,5,o.mao?R:Y,7);
 rr(150,392,62,58,8,'#33507F',8);el(181,421,10,10,o.q?'#3DDC84':'#6B7F9C',5);
 /* manômetro */
 rr(746,390,108,80,10,'#33507F');el(800,382,56,56,'#fff',10);for(let i=0;i<7;i++){const a=Math.PI*.75+i*Math.PI*.25;ln([[800+Math.cos(a)*42,382+Math.sin(a)*42],[800+Math.cos(a)*34,382+Math.sin(a)*34]],4,N)}ln([[800,382],[800+26,382-24]],7,R);el(800,382,6,6,N,0);
 /* cabo, CLP e IHM */
 c.beginPath();c.moveTo(150,421);c.bezierCurveTo(60,425,70,560,150,650);c.lineWidth=10;c.strokeStyle=N;c.stroke();
 rr(40,650,450,210,14,'#EEF2F7',11);rr(66,676,120,158,8,D,8);tx('CLP',126,770,'800 40px','#fff');for(let i=0;i<4;i++){const a=236+i*64;rr(a-24,690,48,120,7,'#fff',6);tx('Q'+i,a,742,'800 26px',N);el(a,782,11,11,i===1&&o.q?G:ex,5)}
 rr(560,650,400,210,16,D,11);rr(584,674,352,162,8,o.al?R:o.p>.97?'#D9F2E3':'#EEF2F7',7);(o.al?['CILINDRO','NÃO AVANÇOU']:o.p>.97?['Cilindro','avançado']:['Esperando','o cilindro']).forEach((s,i)=>tx(s,760,740+i*50,'800 38px',o.al?'#fff':N));
 c.restore()}
const FT=2.2;
function pose(t,ok){if(ok){const p=t<.4?0:t<1?io((t-.4)/.6):t<1.7?1:1-io(cl((t-1.7)/.6)),on=t>=.35&&t<1.65;return{p,v:on,q:on&&!K0.mao,mao:on&&K0.mao}}
 const j=t-FT;return{p:0,q:t>.4,al:j>0,sh:j>0&&j<.35?Math.sin(j*90)*8*(1-j/.35):0}}
const K0=window.CASO={video:'LSNz6lFk2BA',capaV:'exp-5.jpg',pagina:'plantao-5.html',lab:'Jogo 5: cilindro',chave:'plantao5',chamada:'Plantão, 1h35 da madrugada',titulo:'O CLP manda. O cilindro não vai.',mao:0,
 fala:'“O CLP manda avançar, a luz da válvula acende, tem ar na linha. E o cilindro nem se mexe!”',desafio:'Tem comando, tem 24 V e tem ar. <b>O que está faltando para o cilindro avançar?</b>',
 denovo:'O cilindro continua parado',real:null,provoca:'Tinha 24 V, tinha ar, e o cilindro não avançava.',metas:[65,140,400],prova:f=>f.has('ohm')||f.has('viz'),
 outro:['plantao-4.html','O zero depois do fuso (difícil)'],guia:['https://mecatechexploralab.github.io/loja/pneumatica.html','Ver o guia de pneumática'],
 explica:`<h2>O que estava acontecendo</h2><p>A tensão chegava no conector, mas a <b>bobina da solenoide</b> estava queimada, com o fio aberto por dentro. Sem ela, nada empurrava a válvula, e o ar não passava para o lado certo do cilindro.</p><p style="margin-top:10px"><b>No caso real:</b> era isso, a solenoide queimou. Pelo botão manual da válvula, o cilindro avançava e recuava normal.</p>
 <h2>O caminho mais curto</h2><ol><li>O CLP manda, e o LED da saída acende.</li><li>Os 24 V chegam no conector.</li><li>Pelo botão manual da válvula, o cilindro anda: ar, válvula e cilindro estão bons.</li><li>Sobrou a bobina. Desligar, tirar o conector e medir: <b>aberta</b>.</li></ol>
 <h2>Leve para a fábrica</h2><p>O LED do conector mostra que chegou tensão. Ele não mostra que a bobina funciona. E comando manual pela IHM não é a mesma coisa que o botão manual da válvula: pela IHM, a bobina também precisa funcionar.</p><p style="margin-top:10px">Antes de apertar o botão manual, tire todo mundo de perto: o cilindro anda na hora. Na bobina nova, confira a tensão e a potência da etiqueta.</p>`,
 partes:{ihm:{n:'IHM',x:76,y:94,a:['alarme','manihm']},clp:{n:'CLP',x:27,y:94,a:['saida','prog']},con:{n:'Conector',x:12,y:39.5,a:['led','v24','contc']},bob:{n:'Solenoide',x:29,y:55.5,a:['ohm','ima','viz']},val:{n:'Válvula',x:58,y:47,a:['botao','trocav']},cil:{n:'Cilindro',x:34,y:19,a:['ver','desm']},ar:{n:'Ar',x:89,y:47,a:['pressao','vaza','aum']}},
 acoes:{
 alarme:{t:'Ler o alarme completo',m:2,h:'Faltou avançar',x:'O CLP mandou avançar e esperou o sensor de avançado. O tempo acabou e o sensor não acendeu.',n:'O comando sai, e o cilindro não chega no avançado.',p:1},
 manihm:{t:'Mandar avançar em manual pela IHM',m:5,r:1,h:'Também não vai',x:'Pela IHM, o comando faz o mesmo caminho: CLP, cabo e bobina. Se um deles falhou, o manual da tela falha junto.',n:'Pelo manual da IHM, também não avança.',p:1},
 saida:{t:'Olhar a saída do CLP',m:3,r:1,v:['Saída Q1',['acesa'],'acesa'],h:'O CLP está mandando',x:'O LED da saída acende na hora do comando. O programa fez a parte dele.',l:['LED aceso','saída Q1 do CLP'],n:'A saída do CLP acende.',p:1},
 prog:{t:'Procurar erro no programa',m:40,h:'Programa certo',x:'Quarenta minutos lendo a lógica. As condições estão todas atendidas e a saída liga.',n:'Programa sem erro.'},
 led:{t:'Olhar o LED do conector',m:3,r:1,v:['LED do conector',['aceso'],'aceso'],h:'Aceso, mas cuidado',x:'O LED prova que chegou tensão no conector. Não prova que a bobina está puxando.',n:'LED do conector aceso: chegou tensão.',p:1},
 v24:{t:'Medir a tensão no conector',m:5,h:'Tem 24 V',x:'Com o comando ligado, a tensão chega inteira. CLP e cabo estão entregando.',l:['24,0 V','no conector da válvula'],n:'Chegam 24 V no conector.',p:1},
 contc:{t:'Medir a continuidade do cabo',m:15,h:'Cabo bom',x:'Os fios têm continuidade. Mas, se os 24 V chegam na ponta, o cabo já estava aprovado.',l:['0,3 Ω','do painel ao conector'],n:'Cabo com continuidade.'},
 ohm:{t:'Medir a resistência da bobina',m:10,h:'Bobina aberta!',x:'Desligada e sem o conector, a bobina não mede nada: o fio dela está rompido por dentro. Uma igual, boa, mediu 120 Ω.',l:['Aberta','bobina da solenoide',1],n:'A bobina está aberta. Uma boa mede 120 Ω.',p:1},
 ima:{t:'Ver se a bobina puxa',m:5,h:'Não vira ímã',x:'Com o comando ligado, a ponta de uma chave de fenda encostada na bobina não é atraída. Sem ímã, a válvula não troca.',n:'Com 24 V, a bobina não cria ímã.',p:1},
 viz:{t:'Testar com a bobina da válvula vizinha',m:15,r:1,ok:1,h:'Avançou!',x:'Mesma válvula, mesmo cabo, outra bobina igual. O cilindro avançou e recuou.',n:'Com outra bobina, o cilindro funciona.',p:1},
 botao:{t:'Apertar o botão manual da válvula',m:5,r:1,ok:1,mao:1,h:'No dedo, ele anda',x:'Com todo mundo longe, você aperta: avança. Solta: recua. O ar, a válvula e o cilindro estão bons.',n:'Pelo botão da válvula, avança e recua.',p:1},
 trocav:{t:'Trocar o corpo da válvula',m:45,c:600,r:1,h:'Corpo novo, cilindro parado',x:'Você montou a mesma bobina no corpo novo. O defeito veio junto.',n:'Trocou o corpo da válvula e não resolveu.',e:1},
 ver:{t:'Ver se a haste está travada',m:10,h:'Haste livre',x:'Sem ar e com a máquina bloqueada, a haste corre com a mão, sem prender.',n:'A haste do cilindro está livre.'},
 desm:{t:'Trocar as vedações do cilindro',m:90,c:180,r:1,h:'Vedação nova, nada mudou',x:'Uma hora e meia depois, o cilindro está ótimo. Ele já estava antes.',n:'Trocou as vedações e não resolveu.',e:1},
 pressao:{t:'Conferir a pressão do ar',m:2,h:'Tem ar',x:'O manômetro marca 6 bar e não cai na hora do comando.',l:['6 bar','na linha da válvula'],n:'Pressão certa: 6 bar.',p:1},
 vaza:{t:'Procurar vazamento',m:10,h:'Sem vazamento',x:'Mangueiras inteiras e conexões firmes.',n:'Sem vazamento de ar.'},
 aum:{t:'Aumentar a pressão para 7 bar',m:5,r:1,h:'Continua parado',x:'Mais ar não adianta: a válvula não abre a passagem. E você ainda teve que voltar o ajuste.',n:'Aumentou a pressão e nada mudou.',e:1}},
 diagnosticos:[
 ['Cilindro travado',90,900,'Cilindro novo, e ele continua parado. Pelo botão da válvula, o antigo já andava.'],
 ['Falta de pressão',20,0,'A linha já tinha 6 bar. O ar só não passava pela válvula.'],
 ['Saída do CLP',90,1800,'Módulo novo, mesmo defeito. A saída já acendia e entregava 24 V.'],
 ['Bobina da solenoide',0,0,''],
 ['Corpo da válvula',45,600,'Corpo novo com a mesma bobina, e nada. A válvula já trocava pelo botão manual.'],
 ['Cabo da válvula',60,150,'Cabo novo e o cilindro parado. Os 24 V já chegavam no conector.'],
 ['Programa do CLP',40,0,'O programa está certo: ele liga a saída na hora.']],
 passo(t,v,ok){if(ok)return t<.35?{h:K0.mao?'Botão manual<b>apertou</b>':'Comando<b>ligou</b>'}:{bate:t>1,h:t<1.7?'Cilindro<b>avançou</b>':'Cilindro<b>recuou</b>',fim:t>2.9};
  if(t<FT)return{tique:Math.floor(t/.55),h:v&&t>.5?`${v[0]}<b>${v[2]}</b>`:'Comando<b>AVANÇAR</b>'};return{bate:1,mau:!v,h:v?`${v[0]}<b>${v[2]}</b>`:'Cilindro<b>PARADO</b>',fim:t>FT+1.1}},
 pinta(c,t,calmo){const p=t<0?pose(9):pose(t,this._ok);if(calmo)p.sh=0;cena(c,p)},
 capa(c,t){const p=pose(t%4.6);c.save();c.translate(22,18);c.scale(.95,.95);cena(c,p);c.restore();if(p.al)carimbo(c,480,480,'NÃO AVANÇA!')}};
}
