/* Plantão 1: a mesa que travava */
{
function cena(c,th,sh,fre,pisca){const k=kit(c),{rr,el,ln}=k;c.save();c.translate(sh,0);
 /* cabo do painel ao freio */
 c.beginPath();c.moveTo(330,770);c.bezierCurveTo(430,860,500,830,566,775);c.lineWidth=9;c.strokeStyle=fre?R:N;c.stroke();
 /* base e coluna */
 rr(60,478,470,62,14,D);rr(235,255,110,230,8,'#8FA0B8');
 /* polia grande, correia, polia pequena */
 rr(110,352,360,76,10,S);c.save();c.beginPath();c.rect(115,357,350,66);c.clip();for(let i=0;i<14;i++){const a=th+i*Math.PI/7,z=Math.cos(a);if(z>0)ln([[290+178*Math.sin(a),358],[290+178*Math.sin(a),422]],5,'#8FA0B8')}c.restore();
 ln([[650,420],[650,480]],30,N);ln([[650,420],[650,480]],14,S);rr(590,345,120,90,10,B3);
 rr(106,368,608,42,18,N,0);c.setLineDash([20,18]);c.lineDashOffset=-th*180;ln([[122,389],[698,389]],10,B3);c.setLineDash([]);
 /* acoplamento, motor, freio */
 rr(608,474,84,28,6,B2,8);rr(618,500,64,14,3,Y,6);rr(608,512,84,28,6,B2,8);
 rr(562,556,176,164,16,B1);for(let i=0;i<5;i++)ln([[594+i*28,584],[594+i*28,694]],9,B2);rr(580,722,140,74,14,fre?R:Y);
 /* mesa */
 c.beginPath();c.moveTo(40,185);c.lineTo(40,232);c.ellipse(290,232,250,68,0,Math.PI,0,true);c.lineTo(540,185);c.closePath();c.fillStyle=B1;c.fill();c.lineWidth=10;c.strokeStyle=N;c.stroke();
 el(290,185,250,68,S,10);for(let i=0;i<4;i++){const a=th+i*Math.PI/2;ln([[290+70*Math.cos(a),185+19*Math.sin(a)],[290+215*Math.cos(a),185+58*Math.sin(a)]],9,N)}
 const pc=[0,Math.PI].map(d=>({x:290+150*Math.cos(th+d+.78),y:185+40*Math.sin(th+d+.78)})).sort((a,b)=>a.y-b.y);pc.forEach((p,i)=>rr(p.x-34,p.y-62,68,66,8,i?B2:B3,8));
 /* painel aberto */
 rr(40,590,320,250,12,'#EEF2F7',11);rr(66,618,150,150,8,D,8);rr(84,636,114,44,5,pisca?R:'#D9F2E3',0);c.fillStyle=pisca?'#fff':N;c.font='800 30px Inter,sans-serif';c.textAlign='center';c.fillText(pisca?'ALARME':'50 Hz',141,669);for(let i=0;i<4;i++)el(98+i*29,722,9,9,'#9FB0C6',0);
 rr(240,618,94,92,8,S,8);c.fillStyle=N;c.font='800 28px Inter,sans-serif';c.fillText('24 V',287,674);for(let i=0;i<9;i++)rr(70+i*29,790,22,30,4,'#9FB0C6',5);
 c.restore();
 /* operador */
 const x=470;rr(x-38,690,76,96,20,Y,8);ln([[x-18,790],[x-18,836]],22,N);ln([[x+18,790],[x+18,836]],22,N);el(x,650,32,34,'#B9794F',8);c.beginPath();c.arc(x,642,40,Math.PI,0);c.closePath();c.fillStyle='#fff';c.fill();c.lineWidth=8;c.strokeStyle=N;c.stroke();ln([[x-46,642],[x+46,642]],9,N);ln([[x-30,712],[x-64,pisca?640:748]],17,N);ln([[x+30,712],[x+58,748]],17,N)}
let TH=.4;
window.CASO={video:'o0apsBUTERE',capaV:'exp-1.jpg',pagina:'plantao.html',lab:'Jogo 1: mesa',chave:'plantao1',chamada:'Plantão, 2h47 da madrugada',titulo:'A máquina parou. O técnico é você.',
 fala:'“A mesa travou de novo no meio do giro! Vem rápido, a produção está parada!”',desafio:'A equipe de verdade levou <b>2 dias</b> para achar esse defeito. Em quanto tempo você acha?',
 denovo:'Travou de novo',real:[2880,'2 dias'],provoca:'A equipe real levou 2 dias.',metas:[100,240,720],prova:f=>f.has('saida')&&f.has('fonte'),
 outro:['plantao-2.html','A garra que não fechava'],guia:['https://mecatechexploralab.github.io/loja/panes.html','Ver o guia com 30 panes'],
 explica:`<h2>O que estava acontecendo</h2><p>O freio do servomotor precisa de 24 V para ficar solto. A saída do inversor perdia esses 24 V por um instante, e o freio fechava com o motor girando.</p><p style="margin-top:10px"><b>No caso real:</b> o inversor foi para reparo em uma empresa especializada. O que falhou dentro dele a equipe não ficou sabendo, mas a medição já mostrava qual peça tirar da máquina.</p>
 <h2>O caminho mais curto</h2><ol><li>Ouvir o operador: o defeito vai e volta.</li><li>Medir o freio <b>com a máquina rodando</b>, até travar.</li><li>Medir a saída do inversor e a fonte na hora da trava.</li><li>A fonte segura e a saída cai: achou.</li></ol>
 <h2>Leve para a fábrica</h2><p>Medir com a máquina parada pode enganar em defeito que vai e volta. Medição com máquina rodando é só para pessoa autorizada, fora da área de giro.</p>`,
 partes:{
 operador:{n:'Operador',x:47,y:94,a:['perg']},
 mesa:{n:'Mesa',x:29,y:9,a:['obs','eixos']},
 correia:{n:'Correia',x:50,y:43.5,a:['vercor','trocor']},
 acop:{n:'Acoplamento',x:85,y:55.5,a:['acop']},
 motor:{n:'Servomotor',x:85,y:71,a:['corr']},
 freio:{n:'Freio',x:81,y:86,a:['fpar','frod','fbob']},
 painel:{n:'Painel',x:20,y:94,a:['alarme','borne','saida','fonte']}},
 acoes:{
 perg:{t:'Perguntar o que acontece',m:3,h:'O operador contou',x:'“Gira umas 4 ou 5 vezes normal. Aí trava no meio. Espera um pouco e ela volta a girar.”',n:'O defeito vai e volta: gira 4 ou 5 vezes e trava.',p:1},
 obs:{t:'Rodar a mesa e observar',m:5,r:1,h:'Travou no sexto giro',x:'Parou seco, com um estalo. O barulho veio do lado do motor, e não da mesa.',n:'Trava seco, com estalo do lado do motor.',p:1},
 eixos:{t:'Desmontar e conferir os eixos',m:180,h:'Eixos livres',x:'Três horas depois: rolamentos bons, nada raspando. Você montou tudo de volta.',n:'Eixos e rolamentos estão livres.'},
 vercor:{t:'Conferir tensão e dentes',m:10,h:'Correia em ordem',x:'Dentes inteiros e tensão certa. Só o desgaste normal.',n:'Correia em ordem.'},
 trocor:{t:'Trocar a correia',m:90,c:600,r:1,h:'Correia nova, defeito velho',x:'Rodou 5 vezes e travou de novo. O dinheiro da correia já foi.',n:'Trocou a correia e o defeito continuou.',e:1},
 acop:{t:'Soltar e girar na mão',m:60,h:'Gira livre',x:'Com o acoplamento solto, a mesa gira na mão sem esforço. Do lado da mesa não tem nada segurando.',n:'Com o acoplamento solto, a mesa gira livre.'},
 corr:{t:'Ver a corrente durante o giro',m:10,r:1,v:['Corrente do motor',['3,1 A','3,0 A','3,2 A'],'11,8 A'],h:'A corrente disparou',x:'Ficou normal nos giros e subiu de uma vez na trava. O motor está fazendo força contra alguma coisa.',l:['11,8 A','no momento da trava',1],n:'A corrente dispara na trava: algo segura o motor.',p:1},
 fpar:{t:'Medir os 24 V com a máquina parada',m:10,h:'Tem 24 V no freio',x:'Parada, a tensão está certa. Mas o defeito só aparece com ela rodando.',l:['24,0 V','no conector, máquina parada'],n:'Freio com 24 V, máquina parada.'},
 frod:{t:'Medir os 24 V rodando, até travar',m:20,r:1,v:['No conector do freio',['24,1 V','24,0 V','23,9 V'],'3,2 V'],h:'Os 24 V sumiram!',x:'A tensão caiu na mesma hora da trava. Sem 24 V, o freio fecha com o motor girando. Agora falta saber quem está cortando.',l:['3,2 V','no conector, na hora da trava',1],n:'Na trava, os 24 V somem no conector do freio.',p:1},
 fbob:{t:'Medir a resistência da bobina',m:15,h:'Bobina boa',x:'O valor bate com o do manual, fria e quente. A bobina não está aberta nem em curto.',l:['28 Ω','bobina do freio'],n:'Bobina do freio boa: 28 Ω, fria e quente.'},
 alarme:{t:'Ler os alarmes do inversor',m:5,h:'Sobrecorrente no eixo da mesa',x:'O alarme aparece junto com a trava. Ele mostra que o motor sofreu, mas não diz quem segurou.',n:'Alarme de sobrecorrente no eixo da mesa.'},
 borne:{t:'Desligar, bloquear e reapertar os bornes',m:20,h:'Bornes firmes',x:'Nenhum fio solto e nenhum sinal de aquecimento. O cabo do freio também tem continuidade.',n:'Bornes firmes e cabo do freio com continuidade.'},
 saida:{t:'Medir a saída de freio do inversor, rodando',m:20,r:1,v:['Na saída do inversor',['24,1 V','24,0 V','24,0 V'],'3,2 V'],h:'Cai aqui também',x:'A tensão some já na saída do inversor, antes do cabo. O problema está daqui para trás.',l:['3,2 V','na saída, na hora da trava',1],n:'Na trava, os 24 V somem já na saída do inversor.',p:1},
 fonte:{t:'Medir a fonte de 24 V, rodando',m:10,r:1,v:['Na fonte de 24 V',['24,1 V','24,1 V','24,0 V'],'24,1 V'],h:'A fonte segura firme',x:'A mesa travou e a fonte nem se mexeu. Os 24 V chegam até o inversor.',l:['24,1 V','na fonte, na hora da trava'],n:'A fonte continua em 24,1 V na hora da trava.',p:1}},
 diagnosticos:[
 ['Correia gasta',90,600,'A correia nova travou igual. Correia ruim patina ou pula dente, e não trava seco.'],
 ['Eixo ou rolamento travando',240,2500,'Desmontou, trocou e travou de novo. Rolamento ruim costuma dar barulho e calor antes.'],
 ['Servomotor queimado',240,8000,'Motor novo no lugar e o mesmo estalo no sexto giro. Motor queimado não gira 5 vezes normal.'],
 ['Saída de freio do inversor',0,0,''],
 ['Bobina do freio',150,2000,'Freio novo, e travou de novo. Bobina ruim não derruba a tensão da saída para 3,2 V se a fonte está boa e não há curto.'],
 ['Fonte de 24 V',60,400,'Fonte nova e nada mudou. Se fosse ela, tudo que usa 24 V cairia junto.'],
 ['Cabo do freio rompido',90,300,'Cabo novo, defeito velho. Compare a tensão nas duas pontas do cabo na hora da trava.']],
 /* gira 5 vezes e trava na sexta */
 passo(t,v){const g=.3,tr=5*g+.5,i=Math.floor(t/g);if(t<tr)return{tique:i,h:v?`${v[0]}<b>${v[1][Math.floor(t*7)%v[1].length]}</b>`:`Girando<b>${Math.min(6,i+1)}ª vez</b>`};
  return{bate:1,mau:!(v&&v[1].includes(v[2])),h:v?`${v[0]}<b>${v[2]}</b>`:'Mesa<b>TRAVOU!</b>',fim:t>tr+1.1}},
 pinta(c,t,calmo){const g=.3,tr=5*g+.5;let th=TH,sh=0,f=0,p=1;
  if(t>=0){const i=Math.floor(t/g),q=Math.min(1,(t%g)/(g*.85)),e=q*q*(3-2*q);p=0;if(t<tr)th=TH+(i<5?(i+e)*Math.PI/2:5*Math.PI/2+(t-5*g)*2.2);else{th=TH+5*Math.PI/2+1.1;const j=t-tr;f=p=1;sh=j<.4&&!calmo?Math.sin(j*90)*12*(1-j/.4):0}}
  c.save();c.translate(60,0);cena(c,th,sh,f,p);c.restore()},
 capa(c,t){c.save();c.translate(110,-62);c.scale(1.12,1.12);const q=t%3.4,j=q-1.7;cena(c,q<1.7?q*3.2:5.44,j>0&&j<.4?Math.sin(j*90)*12*(1-j/.4):0,j>0,j>0);c.restore();if(j>.05)carimbo(c,400,290,'TRAVOU!')}};
}
