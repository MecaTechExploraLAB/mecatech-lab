/* Plantão 3: a CNC que não achava o zero do X */
{
const lp=(a,b,x)=>a+(b-a)*x,cl=x=>Math.max(0,Math.min(1,x)),io=x=>x*x*(3-2*x);
/* z, y, x: 0 = longe do zero, 1 = na posição de referência */
function cena(c,o){const k=kit(c),{rr,el,ln}=k,z=o.z,y=o.y,x=o.x,tx=(s,a,b,p,f,al)=>{c.font=p+' Inter,sans-serif';c.fillStyle=f;c.textAlign=al||'center';c.fillText(s,a,b)};
 c.save();c.translate(o.sh||0,0);
 /* carenagem e área de trabalho */
 rr(40,30,660,535,26,'#fff',11);rr(40,500,660,65,20,D,11);rr(84,74,572,400,14,'#E3EBF4',9);
 /* coluna e cabeçote (Z) */
 rr(292,74,156,190,4,'#9FB0C6');ln([[322,80],[322,258]],6,'#7387A3');ln([[418,80],[418,258]],6,'#7387A3');
 const h=lp(82,0,z);rr(300,100+h,140,126,12,B2);tx('Z',370,180+h,'900 48px','#fff');rr(341,226+h,58,26,5,S,8);rr(359,252+h,22,28,2,'#fff',7);
 /* carro (Y) e mesa (X) */
 const a=lp(-34,0,y),b=lp(20,0,y),m=235+a,t=lp(-62,70,x),X0=180+t+a;
 rr(84,436,572,38,2,D);
 rr(m,390+b,270,46,8,B1);tx('Y',m+44,424+b,'900 32px','#fff');
 rr(m+270,396+b,58,34,6,N,0);rr(m+282,391+b,50,44,7,'#8FA0B8',7);
 rr(X0,336+b,380,46,8,B3);tx('X',X0+40,371+b,'900 34px',N);ln([[X0+78,359+b],[X0+356,359+b]],5,N);
 rr(X0+158,296+b,80,40,5,Y);
 /* came na mesa e micro no carro */
 const cx=X0+225;c.beginPath();c.moveTo(cx-24,382+b);c.lineTo(cx-13,396+b);c.lineTo(cx+13,396+b);c.lineTo(cx+24,382+b);c.closePath();c.fillStyle=Y;c.fill();c.lineWidth=6;c.strokeStyle=N;c.stroke();
 const mx=475+a;rr(mx-17,407+b,34,22,4,'#fff',6);
 /* painel da máquina */
 rr(738,30,222,360,18,D,11);rr(760,54,178,136,8,o.al?R:'#EEF2F7',8);
 (o.al?['EIXO X','SEM ZERO']:['Buscando','o zero']).forEach((s,i)=>tx(s,849,114+i*40,'800 30px',o.al?'#fff':N));
 [['X',o.lx],['Y',o.ly],['Z',o.lz]].forEach(([s,l],i)=>{const q=787+i*62;el(q,250,20,20,l?'#3DDC84':'#6B7F9C',8);tx(s,q,308,'900 30px','#fff')});
 rr(772,330,60,36,8,G,7);rr(866,330,60,36,8,R,7);
 /* lupa do micro */
 if(!o.capa){ln([[mx-20,436+b],[150,612]],6,N);ln([[mx+20,436+b],[430,612]],6,N)}
 rr(40,612,440,262,20,'#fff',0);c.save();c.beginPath();c.roundRect(40,612,440,262,20);c.clip();
 rr(20,620,480,66,2,B3);const v=260+(x-1)*330,d=Math.abs(260-v);
 c.beginPath();c.moveTo(v-104,686);c.lineTo(v-56,728);c.lineTo(v+56,728);c.lineTo(v+104,686);c.closePath();c.fillStyle=Y;c.fill();c.lineWidth=9;c.strokeStyle=N;c.stroke();
 const f=d<56?728:d<104?lp(728,686,(d-56)/48):0,ry=Math.max(728,f+22);
 rr(249,ry,22,92,3,S,7);el(260,ry,19,19,'#fff',9);el(260,ry,5,5,N,0);rr(196,790,128,64,10,B1);c.restore();
 /* cabo e entradas do CLP */
 ln([[324,824],[545,824],[545,745],[604,745]],10,N);
 rr(40,612,440,262,20,null,11);
 rr(604,612,356,262,16,'#EEF2F7',11);
 [['X',o.ex],['Y',o.ly],['Z',o.lz]].forEach(([s,l],i)=>{const q=678+i*104;rr(q-38,700,76,140,10,'#fff',8);tx(s,q,755,'900 36px',N);el(q,802,16,16,l?G:'#9FB0C6',7)});
 c.restore()}
const T1=.8,T2=1.6,T3=2.9;
function pose(t){const z=io(cl(t/T1)),y=io(cl((t-T1)/T1)),x=io(cl((t-T2)/1.2)),j=t-T3;return{z,y,x,lz:z>=1,ly:y>=1,al:j>0,sh:j>0&&j<.35?Math.sin(j*90)*8*(1-j/.35):0}}
window.CASO={video:'fMzSnv1LMgE',capaV:'exp-3.jpg',pagina:'plantao-3.html',lab:'Jogo 3: CNC',chave:'plantao3',chamada:'Plantão, 5h20 da madrugada',titulo:'A CNC não acha o zero do X.',
 fala:'“Mando referenciar: acende o Z, acende o Y. O X anda, chega no lugar e a luz dele não acende!”',desafio:'Sem o zero dos três eixos, a máquina não usina. O eixo se mexe normalmente. <b>O que está faltando?</b>',
 denovo:'O X continua sem zero',real:null,provoca:'O eixo X da CNC andava, mas a máquina nunca achava o zero.',metas:[90,190,480],prova:f=>f.has('contato')||f.has('ponte'),
 outro:['plantao-5.html','O cilindro que não avançava'],guia:['https://mecatechexploralab.github.io/loja/sensores.html','Ver o guia de sensores'],
 explica:`<h2>O que estava acontecendo</h2><p>Na referência, a mesa anda até o <b>came</b> (o ressalto) apertar o <b>micro fim de curso</b>. O micro avisa o CLP: “o X chegou”. Só que o contato dele estava queimado. O came apertava, e o aviso nunca saía.</p><p style="margin-top:10px"><b>No caso real:</b> era isso mesmo, o micro do eixo X queimou.</p>
 <h2>O caminho mais curto</h2><ol><li>Y e Z acham o zero: o que é comum aos três está bom.</li><li>O X se move no manual: motor e acionamento estão bons.</li><li>O came aperta o micro, e a entrada do X não acende.</li><li>Medir o contato apertando o micro: <b>não fecha</b>.</li></ol>
 <h2>Leve para a fábrica</h2><p>Separe em duas perguntas: o eixo chega? O sinal chega? Aqui o eixo chegava e o sinal não.</p><p style="margin-top:10px">O contato pode ser NA ou NF. Confira no diagrama antes de medir. Desligue e bloqueie a máquina antes de pôr a mão. Depois de trocar o micro, <b>confira o zero antes de usinar</b>: se ele ficou em outra posição, a referência pode mudar e a ferramenta pode bater.</p>`,
 partes:{painel:{n:'Painel',x:85,y:44,a:['alarme','yz','testal','lamp']},eixo:{n:'Eixo X',x:21,y:33,a:['manual','guia']},motor:{n:'Servomotor',x:58,y:54,a:['pos','trocam']},came:{n:'Came',x:13,y:73,a:['aperta','limpa','fixa']},micro:{n:'Micro',x:13,y:92,a:['mao','contato','ponte','ajusta']},cabo:{n:'Cabo',x:54,y:93,a:['fora','contc']},ent:{n:'Entradas do CLP',x:78,y:71.5,a:['lede','v24','param']}},
 acoes:{
 alarme:{t:'Ler o alarme completo',m:2,h:'Faltou o X',x:'“Eixo X sem referência.” O comando esperou o sinal do X e ele não chegou.',n:'Falta o sinal de referência do X.',p:1},
 yz:{t:'Referenciar de novo e olhar os três eixos',m:5,r:1,h:'Só o X falha',x:'Z sobe e acende. Y recua e acende. X vai até o fim do caminho e a luz não vem.',n:'Y e Z acham o zero. O defeito é só do X.',p:1},
 testal:{t:'Apertar o teste de lâmpadas',m:2,h:'As três acendem',x:'A lâmpada do X está boa. Ela só não recebe a ordem de acender.',n:'A lâmpada do X funciona.',p:1},
 lamp:{t:'Trocar a lâmpada do X',m:10,c:50,r:1,h:'Lâmpada nova, apagada',x:'O alarme continua. A lâmpada só mostra o que o comando recebeu.',n:'Trocou a lâmpada e nada mudou.',e:1},
 manual:{t:'Mover o X no manual',m:5,h:'O eixo anda bem',x:'Vai e volta liso, sem tranco e sem barulho. A força está chegando.',n:'O X se move bem para os dois lados.',p:1},
 guia:{t:'Abrir a proteção e conferir guia e fuso',m:90,h:'Mecânica em ordem',x:'Uma hora e meia depois: guia lubrificada, fuso sem folga. Você montou tudo de volta.',n:'Guia e fuso em ordem.'},
 pos:{t:'Ver se a posição do X muda na tela',m:3,h:'A posição conta certo',x:'O número acompanha o movimento da mesa. O motor e a medição de posição estão trabalhando.',n:'A posição do X muda certo na tela.',p:1},
 trocam:{t:'Trocar o servomotor',m:120,c:3500,r:1,h:'Motor novo, mesma falha',x:'O eixo já andava antes. O motor nunca foi o problema.',n:'Trocou o servomotor e a falha continuou.',e:1},
 aperta:{t:'Ver se o came aperta o micro',m:10,r:1,h:'O came aperta',x:'O ressalto passa em cima do rolete, e o rolete desce até o fim.',n:'O came aperta o rolete do micro.',p:1},
 limpa:{t:'Limpar o cavaco',m:15,r:1,h:'Limpo, e sem zero',x:'Tinha cavaco em volta, mas ele não segurava o rolete. A luz do X continua apagada.',n:'Limpou o cavaco e a falha continuou.'},
 fixa:{t:'Conferir os parafusos do came',m:10,h:'Bem preso',x:'Parafusos firmes e a marca de posição no lugar. O came não andou.',n:'Came preso e na posição.'},
 mao:{t:'Apertar o micro com a mão',m:10,h:'Nem na mão',x:'Com os eixos desabilitados, você aperta o rolete. O LED do X continua apagado.',l:['LED apagado','entrada do X, micro apertado',1],n:'Apertando na mão, a entrada do X não acende.',p:1},
 contato:{t:'Medir o contato do micro',m:15,h:'O contato não fecha',x:'Máquina desligada, fio solto do borne. Esse contato é NA: apertou, tinha que fechar. O multímetro não apita.',l:['Aberto','contato NA, micro apertado',1],n:'Apertado, o contato do micro não fecha.',p:1},
 ponte:{t:'Simular o sinal nos fios do micro',m:15,h:'A entrada acendeu',x:'Eixos desabilitados, você une os dois fios por um instante. O LED do X acende: cabo e entrada estão bons. É só para teste, nunca deixe o jumper na máquina.',l:['LED aceso','entrada do X, com os fios unidos'],n:'Unindo os fios do micro, a entrada do X acende.',p:1},
 ajusta:{t:'Aproximar o micro do came',m:20,r:1,h:'Apertou mais, e nada',x:'O rolete já descia até o fim. E agora você vai ter que voltar o micro para o lugar certo.',n:'Mudou a posição do micro sem precisar.',e:1},
 fora:{t:'Olhar o cabo por fora',m:5,h:'Sem marca',x:'Capa inteira, sem esmagamento e sem óleo dentro da caixa do micro.',n:'Cabo sem marca por fora.'},
 contc:{t:'Medir a continuidade do cabo',m:20,h:'Os fios estão bons',x:'Desligado e solto nas duas pontas, o multímetro apitou nos dois fios. Mexendo no cabo também.',l:['0,3 Ω','do micro até o painel'],n:'Fios do micro com continuidade.',p:1},
 lede:{t:'Olhar a entrada do X com o eixo no lugar',m:5,r:1,v:['Entrada do X',['acesa'],'apagada'],h:'O sinal não chega',x:'A mesa está no lugar, o came está no micro e a entrada do X segue apagada.',l:['LED apagado','entrada do X, eixo no lugar',1],n:'Com o X no lugar, a entrada fica apagada.',p:1},
 v24:{t:'Medir a alimentação do micro',m:5,h:'Tem 24 V',x:'Os 24 V chegam no micro. Eles entram por um lado e tinham que sair pelo outro.',l:['24,1 V','na entrada do micro'],n:'Chegam 24 V no micro.',p:1},
 param:{t:'Mudar o parâmetro de referência',m:30,r:1,h:'Mexeu onde não devia',x:'Não resolveu, e você teve que voltar o valor antigo. Parâmetro errado aqui pode fazer a ferramenta bater.',n:'Mudou parâmetro sem prova e teve que voltar.',e:1}},
 diagnosticos:[
 ['Lâmpada do painel',10,50,'Lâmpada nova, apagada igual. O alarme já dizia que faltava o sinal.'],
 ['Servomotor do X',120,3500,'Motor novo e o mesmo alarme. O eixo já andava antes.'],
 ['Micro fim de curso do X',0,0,''],
 ['Came gasto ou fora do lugar',60,300,'Came novo e nada mudou. Ele já apertava o rolete até o fim.'],
 ['Cabo do micro',60,200,'Cabo novo e a entrada continua apagada. Meça os fios antes de passar outro.'],
 ['Entrada do CLP',90,2500,'Módulo novo e a falha continuou. Simule o sinal antes de condenar a entrada.'],
 ['Parâmetro da máquina',60,0,'Uma hora na tela. O parâmetro estava certo: Y e Z acham o zero.']],
 passo(t,v){if(t<T1)return{tique:0,h:'Eixo<b>Z</b>'};if(t<T2)return{tique:1,h:'Eixo<b>Y</b>'};if(t<T3)return{tique:2,h:v?`${v[0]}<b>...</b>`:'Eixo<b>X</b>'};return{bate:1,mau:1,h:v?`${v[0]}<b>${v[2]}</b>`:'Eixo X<b>SEM ZERO</b>',fim:t>T3+1.1}},
 pinta(c,t,calmo){const p=pose(t<0?9:t);if(calmo)p.sh=0;cena(c,p)},
 capa(c,t){const p=pose(t%5);p.capa=1;c.save();c.translate(12,-6);c.scale(.98,.98);cena(c,p);c.restore();if(p.al)carimbo(c,372,494,'CADÊ O ZERO?')}};
}
