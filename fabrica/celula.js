/* Fábrica MecaTech: o galpão e a célula 1 (esteira + robô + torno vertical).
   Tudo que a célula faz está em W.cel; jogo.js só cuida do Pino, da câmera e dos gestos. */
(function(){'use strict';
function ru(n,x,z){if(window.FABRICA)FABRICA.toca(n,x,z)}
var T=THREE,M=MOLDE,W=CIDADE,PI=Math.PI,S0={e:0};
var AZ=0x0068C9,CL=0x5CC3FF,LA=0xFF8A1F,NV=0x24406E,AM=0xFFC83D,BR=0xF9FBFE,CZ=0xB9C6D8,CE=0x7F93B3,VD=0x3FA66B,VM=0xE2483D,MD=0xC98F54,TI=0x12305F,PR=0x0B1F45,FE=0x8b95a5;
var luz=function(k){return new T.MeshBasicMaterial({color:k})};
function placa(a,b,cb,w,h,fundo,semLogo){var c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w);var g=c.getContext('2d'),z=c.height*.6,lg=!semLogo&&W.logoImg,L,e;g.fillStyle=fundo||'#fff';g.fillRect(0,0,1024,c.height);g.strokeStyle='#0B1F45';g.lineWidth=16;g.strokeRect(8,8,1008,c.height-16);g.textBaseline='middle';do{g.font='700 '+z+'px Chakra,Barlow,sans-serif';L=g.measureText(a+b).width;e=lg?z*1.32:0;z*=.96}while(L+e>930);var x=(1024-L-e)/2,y=c.height*.53;if(lg){g.drawImage(lg,x,(c.height-e*.86)/2,e*.86,e*.86);x+=e}g.fillStyle=fundo?'#fff':'#0B1F45';g.fillText(a,x,y);g.fillStyle=cb;g.fillText(b,x+g.measureText(a).width,y);var t=new T.CanvasTexture(c);t.anisotropy=8;return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t}))}
/* ---- a peça: polia de correia em V ---- */
/* 0 = bruta, 1 = torneada, 2 = furada; off desloca os furos (defeito) */
W.peca=function(pronta,k,off){off=off||0;var m=M.novo(),e={e:.012},i,a;k=k||1;
 if(!pronta)m.add('c',[.42,.43,.27,30],0x8a7f78,0,.135,0,e).add('c',[.17,.19,.08,22],0x9a8f87,0,.3,0,e);
 else{var A=0xD5DDE8,L=0xEEF2F7,V=0x8FA3BD;m.add('c',[.42,.42,.07,40],A,0,.035,0,e).add('c',[.31,.42,.08,40],V,0,.11,0,S0).add('c',[.42,.31,.08,40],V,0,.19,0,S0).add('c',[.42,.42,.07,40],A,0,.265,0,e);
  m.add('t',[.37,.01,40],0xffffff,0,.302,0,{e:0,x:PI/2}).add('c',[.17,.17,.07,24],L,0,.33,0,e).add('c',[.09,.09,.012,20],PR,0,.368,0,S0);if(pronta>1)m.add('b',[.05,.012,.06],PR,0,.368,.1,S0);
  if(pronta>1)for(i=0;i<5;i++){a=i*PI*2/5+.3;m.add('c',[.062,.062,.012,16],PR,off+.262*Math.cos(a),.302,off*.6+.262*Math.sin(a),S0)}}
 var g=new T.Group();g.add(m.fim());g.scale.setScalar(k);return g};
/* riscos: 'garra' deixa dois, um de cada lado; 'guia' deixa um só, comprido */
W.risca=function(g,tipo){var m=M.novo(),i;if(tipo==='garra')[0,PI].forEach(function(b){for(i=0;i<4;i++){let a=b+(i-1.5)*.075;[.035,.265].forEach(function(y){m.add('b',[.02,.07,.02],0x5a1f1a,.424*Math.cos(a),y,.424*Math.sin(a),{e:0,y:-a})})}});else for(i=0;i<15;i++){var a=PI/2+(i-7)*.085;m.add('b',[.018,.026+.012*(i%3),.05],0x5a1f1a,.424*Math.cos(a),.265,.424*Math.sin(a),{e:0,y:-a})}g.add(m.fim(false));g.userData.risco=tipo;return g};
var IN=-3.2,SA=3.2,ZE=-6,YE=1.08;
/* ---- estado da célula ---- */
var K=W.cel={modo:'parada',falha:null,sujo:0,garra:0,guia:0,vaza:-1,bar:6.2,valv:1,travaAr:0,chave:1,travaEl:0,fechada:1,pecas:[],feitas:0,boas:0,ref:0,parado:0,fila:0,seq:null,espera:0,msg:'',
 fl:{hid:{n:'Hidráulico',cap:30,v:20,g:1.7,c:0xF0A429,x:'#F0A429'},gui:{n:'Óleo de guia',cap:10,v:7,g:.55,c:0x3FA66B,x:'#3FA66B'},ref:{n:'Refrigerante',cap:10,v:7,g:.5,k:.42,pc:1,c:0x9BE3FF,x:'#5CC3FF'}},galao:null,chao:0,giro:0,usina:0};
W.FL=['hid','gui','ref'];W.baixo=function(k){var f=K.fl[k];return f.v/f.cap};
W.portao=function(){var g=M.novo(),i;[2.82,1.5,.18].forEach(function(y){g.add('b',[1.9,.08,.08],LA,.95,y,0)});[.62,1.06,1.95,2.4].forEach(function(y){g.add('b',[1.9,.022,.022],PR,.95,y,0,S0)});[0,1.9].forEach(function(x){g.add('b',[.1,2.76,.1],LA,x,1.48,0)});for(i=1;i<6;i++)g.add('b',[.026,2.66,.026],PR,i*.317,1.5,0,S0);return g};
W.monta=function(cena){
 var c=M.novo(30),col=W.col,vivos=W.vivos;
 function cx(w,h,d,cor,x,y,z,o){c.add('b',[w,h,d],cor,x,y,z,o);col(x,y,z,w,h,d)}
 function piso(w,d,cor,x,z,y){c.add('b',[w,.02,d],cor,x,y||.03,z,S0)}
 function poe(m,x,y,z,ry){m.position.set(x,y,z);if(ry)m.rotation.y=ry;cena.add(m);return m}
 var ch=new T.Mesh(new T.PlaneGeometry(240,240),new T.MeshToonMaterial({color:0x9BD48A,gradientMap:M.tom.gradientMap,shadowSide:T.FrontSide}));ch.rotation.x=-PI/2;ch.receiveShadow=true;cena.add(ch);
 /* galpão: x -20..56, z -16..8 */
 piso(76,24,0xE3E9F1,18,-4,.03);piso(80,7,0xCBD5E2,18,11.4,.028);piso(40,5,0x66758F,76,ZE,.026);piso(9,22,0x66758F,0,25,.026);for(var i=0;i<5;i++)piso(.24,2.4,0xFFE28A,0,17+i*4,.04);
 cx(76,7,.4,BR,18,3.5,-16.2);cx(.4,7,24,BR,-20.2,3.5,-4);cx(.4,7,8.2,BR,56.2,3.5,-12);cx(.4,7,12,BR,56.2,3.5,2);c.add('b',[.4,2.7,4],BR,56.2,5.6,ZE).add('b',[.5,.2,4.1],LA,56.2,4.2,ZE).add('b',[76.8,.5,.9],AZ,18,7.2,-16.2);[-20.2,56.2].forEach(function(x){c.add('b',[.9,.5,24.8],AZ,x,7.2,-4)});
 [-20.2,-7,7,18.5,30.5,43,56.2].forEach(function(x){cx(.8,8,.8,AZ,x,4,8.2)});c.add('b',[77.2,1.9,.6],PR,18,8.4,8.2,S0);poe(placa('FÁBRICA ','MECATECH','#E8730C',15,1.7),0,8.4,8.52);
 [-12,-4,4,12,20,28,36,44,52].forEach(function(x){c.add('b',[.3,.4,24],NV,x,8.3,-4);for(var k=0;k<4;k++)c.add('b',[.14,.14,5.2],CE,x,7.7,-13+k*6,{x:k%2?.18:-.18,e:.02})});
 [-15,-9,-3,3,9,15,21,27,33,39,45,51].forEach(function(x){c.add('b',[4,1.6,.12],0xA9DBF7,x,5.4,-15.95)});
 [[19,-1.6,68]].forEach(function(q){piso(q[2],.16,AM,q[0],q[1],.05);piso(q[2],.16,AM,q[0],q[1]+3.2,.05)});piso(68,3,0xD3F0DD,19,0,.042);
 poe(placa('CÉLULA 1',' torno + robô','#0068C9',7,1),0,5.9,-12.35);
 /* depósito e bancada */
 [-17.4].forEach(function(x){[0,1,2].forEach(function(k){c.add('b',[1.6,.12,3.6],LA,x,.7+k*1.2,-4.6)});[-6.2,-3].forEach(function(z){c.add('b',[1.5,3.6,.12],AZ,x,1.8,z)});col(x,1.8,-4.6,1.7,3.6,3.6);for(var k=0;k<6;k++)c.add('c',[.4,.4,.3,18],0x8a7f78,x,.92+Math.floor(k/2)*1.2,-5.4+(k%2)*1.6)});
 cx(4.4,1,1.3,MD,-14.6,.5,4.6);c.add('b',[1,.5,.6],VM,-15.8,1.25,4.6).add('r',[.7,.9,.3,.1],AM,-13.4,1.45,4.6);/* oficina */
 [-2.2,2.2].forEach(function(k){c.add('b',[.14,3.3,.14],NV,-14.6+k,1.65,5.3)});c.add('b',[4.4,1.1,.1],CE,-14.6,2.0,5.3).add('b',[4.6,.7,.12],PR,-14.6,3.1,5.3,S0);[-1.7,-1.1,-.5,.1,.7,1.3,1.8].forEach(function(k,i){c.add('b',[.1,.55,.06],[LA,CZ,VM,AM][i%4],-14.6+k,1.95,5.2,{e:.012}).add('b',[.24,.12,.06],CZ,-14.6+k,2.26,5.2,{e:.012})});poe(placa('OFICINA ','DO PINO','#E8730C',4.5,.6),-14.6,3.1,5.22,PI);poe(placa('OFICINA ','DO PINO','#E8730C',4.5,.6),-14.6,3.1,5.38);
 /* ---- esteiras ---- */
 function esteira(x1,x2){var L=x2-x1,x=(x1+x2)/2;c.add('b',[L,.16,1.15],TI,x,YE-.09,ZE);[-.62,.62].forEach(function(z){c.add('b',[L,.12,.09],AM,x,YE+.02,ZE+z)});for(var k=x1+.6;k<x2;k+=2.6)c.add('b',[.18,.95,1],CE,k,.48,ZE);c.add('c',[.12,.12,1.2],CZ,x1,YE-.09,ZE,{x:PI/2}).add('c',[.12,.12,1.2],CZ,x2,YE-.09,ZE,{x:PI/2});col(x,4.5,ZE,L,9,1.3,false)}
 esteira(-14.6,IN+.5);esteira(SA-.5,W.X2-2.7);
 /* guia da esteira de saída (pode entortar) */
 c.add('b',[1.9,.2,.1],CZ,6.95,YE+.2,ZE-.56);var guia=M.novo().add('b',[1.9,.2,.1],LA,.95,0,0).fim();poe(guia,6,YE+.2,ZE+.56);var pg=M.novo().add('c',[.1,.1,.09,6],CZ,0,0,0,{x:PI/2,e:.018}).add('b',[.12,.03,.02],PR,0,0,.055,S0).fim();poe(pg,6.2,YE+.2,ZE+.68);
 /* câmera de medição e caixas */
 cx(1.1,.2,1.7,NV,8.4,2.3,ZE);[-.75,.75].forEach(function(z){c.add('b',[.2,1.2,.16],NV,8.4,1.7,ZE+z)});c.add('c',[.2,.26,.4],PR,8.4,2.05,ZE);var lm=poe(new T.Mesh(new T.SphereGeometry(.18,14,10),luz(CE)),8.4,2.55,ZE);
 function caixa(x,z,cor,nome,cn){c.add('b',[1.7,.08,1.7],cor,x,.1,z);[[.8,0,.1,1.7],[-.8,0,.1,1.7],[0,.8,1.7,.1],[0,-.8,1.7,.1]].forEach(function(q){c.add('b',[q[2],.8,q[3]],cor,x+q[0],.5,z+q[1])});col(x,.45,z,1.8,.9,1.8,false);var p=placa(nome,'','#fff',1.5,.42,cn,1);poe(p,x,.55,z+.87)}
 caixa(9.9,ZE+2.5,VM,'REFUGO','#C6281C');
 /* ---- torno vertical ---- */
 cx(5.4,4.6,3.9,BR,0,2.3,-11);c.add('b',[5.5,.5,4],AZ,0,4.4,-11).add('b',[5.45,.35,3.95],NV,0,.2,-11);
 c.add('b',[2.7,2.5,.2],PR,0,2.0,-9.02,S0);c.add('b',[2.3,2.2,.06],0x33435F,0,2,-8.88,S0);/* dentro */
 c.add('c',[.75,.85,.5,26],CE,0,.85,-8.55).add('b',[2.4,.3,1.3],NV,0,.55,-8.5);col(0,4.5,-8.5,2.4,9,1.2,false);
 var plt=M.novo().add('c',[.62,.62,.12,26],CZ,0,0,0);for(i=0;i<3;i++)plt.add('b',[.3,.16,.18],NV,.52*Math.cos(i*2.094),.1,.52*Math.sin(i*2.094),{y:-i*2.094});plt=plt.fim();poe(plt,0,1.16,-8.55);
 var tor=M.novo().add('b',[.5,1.1,.5],AZ,0,.75,0).add('b',[.16,.5,.16],PR,.1,.05,0).fim();poe(tor,.35,2.35,-8.75);
 var pt=[-1,1].map(function(s){return poe(M.novo().add('b',[1.35,2.8,.1],LA,0,.1,0).add('b',[.9,1.3,.06],0xA9DBF7,0,.3,.04,{e:.02}).add('b',[.1,.7,.12],PR,-s*.52,-.4,.05,S0).fim(),s*2,2.0,-7.85)});c.add('b',[5.4,.2,.3],NV,0,3.66,-7.85).add('b',[5.4,.14,.3],NV,0,.68,-7.85);
 cx(1.5,1.7,.3,NV,-1.95,2.1,-8.9);
 /* torre de sinal */
 c.add('c',[.06,.06,.6],CE,2.2,4.95,-9.4);var tw=[VM,AM,VD].map(function(k,n){var m=poe(new T.Mesh(new T.CylinderGeometry(.2,.2,.32,16),luz(k)),2.2,5.95-n*.34,-9.4);m.userData.k=k;return m});
 /* ---- cerca e portão ---- */
 function cerca(x1,z1,x2,z2){var h=Math.abs(x2-x1)>.1,L=h?Math.abs(x2-x1):Math.abs(z2-z1),x=(x1+x2)/2,z=(z1+z2)/2;[2.86,1.5,.18].forEach(function(y){c.add('b',h?[L,.08,.08]:[.08,.08,L],AM,x,y,z,{e:.02})});[.62,1.06,1.95,2.4].forEach(function(y){c.add('b',h?[L,.022,.022]:[.022,.022,L],PR,x,y,z,S0)});for(var k=0;k<=L+.01;k+=.34)c.add('b',[.026,2.7,.026],PR,h?x-L/2+k:x,1.5,h?z:z-L/2+k,S0);[[x1,z1],[x2,z2]].forEach(function(q){c.add('b',[.14,3,.14],AM,q[0],1.5,q[1])});col(x,4.5,z,h?L:.14,9,h?.14:L,false)}
 /* túnel: a peça passa pela cerca, gente não */
 function tunel(x){[2.86,1.68].forEach(function(y){c.add('b',[.1,.09,1.8],AM,x,y,ZE,{e:.02})});for(var k=-4;k<=4;k++)c.add('b',[.026,1.15,.026],PR,x,2.27,ZE+k*.2,S0);c.add('b',[.022,.022,1.7],PR,x,2.27,ZE,S0);[-.78,.78].forEach(function(z){c.add('b',[.08,1.68,.08],AM,x,.84,ZE+z,{e:.02})});col(x,4.5,ZE,.3,9,1.8,false)}tunel(-5.4);tunel(5.4);tunel(W.X2-5.4);tunel(W.X2+5.4);
 cerca(-5.4,-2.7,-1,-2.7);cerca(1,-2.7,5.4,-2.7);cerca(-5.4,-5.1,-5.4,-2.7);cerca(5.4,-5.1,5.4,-2.7);cerca(-5.4,-9,-5.4,-6.9);cerca(5.4,-9,5.4,-6.9);cerca(-5.4,-9,-2.8,-9);cerca(2.8,-9,5.4,-9);
 var gp=W.portao();gp=gp.fim();poe(gp,-.95,0,-2.7);var cg={a:-1,b:1,c:0,d:9,e:-2.78,f:-2.62,v:false};W.cols.push(cg);
 piso(10.6,6.2,0xFFF0B8,0,-5.8,.046);
 /* ---- robô ---- */
 c.add('c',[.85,1,.5,20],CE,0,.25,ZE).add('b',[1.9,.12,1.9],NV,0,.08,ZE);col(0,4.5,ZE,1.5,9,1.5,false);
 var RB=new T.Group();poe(RB,0,0,ZE);RB.add(M.novo().add('c',[.62,.72,.8,20],LA,0,.9,0).add('r',[.9,.9,.8,.2],LA,0,1.4,0).fim());var a1=1.95,b1=1.95,A=new T.Group(),B=new T.Group(),H=new T.Group();A.position.y=1.65;RB.add(A);A.add(M.novo().add('r',[a1+.5,.5,.46,.22],LA,a1/2,0,0).add('c',[.34,.34,.7,18],NV,0,0,0,{x:PI/2}).add('c',[.3,.3,.66,18],NV,a1,0,0,{x:PI/2}).fim());B.position.x=a1;A.add(B);B.add(M.novo().add('r',[b1+.36,.38,.36,.17],LA,b1/2,0,0).add('c',[.24,.24,.54,18],NV,b1,0,0,{x:PI/2}).fim());H.position.x=b1;B.add(H);
 H.add(M.novo().add('c',[.13,.13,.3],CZ,0,-.24,0).add('b',[1.2,.16,.34],NV,0,-.46,0).fim());var dd=[-1,1].map(function(s){var g=M.novo().add('b',[.12,.44,.26],CZ,0,-.2,0).add('b',[.06,.12,.28],PR,-s*.06,-.36,0,{e:.01}).fim();g.position.set(s*.52,-.54,0);H.add(g);return g});
 var pf=M.novo().add('c',[.075,.075,.08,6],AM,0,0,0,{x:PI/2,e:.016}).add('b',[.1,.026,.02],PR,0,0,.05,S0).fim();pf.position.set(.52,-.6,.16);H.add(pf);
 /* sensor da garra: amplificador com barrinha e parafuso pequeno (chave de borne) */
 H.add(M.novo().add('r',[.4,.3,.16,.03],AZ,-.1,-.2,-.26).add('b',[.3,.1,.03],PR,-.1,-.13,-.345,{e:.008}).add('c',[.05,.05,.2,12],AM,-.1,-.62,-.26,{e:.012}).add('b',[.03,.3,.03],PR,-.1,-.44,-.28,S0).add('b',[.06,.16,.1],CZ,-.1,-.4,-.2,{e:.01}).fim());
 var sgB=[];for(var sb=0;sb<8;sb++){var sm=new T.Mesh(new T.PlaneGeometry(.028,.065),luz(0x33435f));sm.rotation.y=PI;sm.position.set(.025-sb*.036,-.13,-.366);H.add(sm);sgB.push(sm)}
 var tr=M.novo().add('c',[.05,.05,.03,18],AM,0,0,0,{x:PI/2,e:.01}).add('b',[.075,.016,.02],PR,0,0,-.014,S0).fim();tr.position.set(-.1,-.265,-.35);H.add(tr);
 var R={f:PI/2,r:1.4,h:2.5,g:0},alvo=null;function pose(){RB.rotation.y=R.f;var h=R.h+.94-1.65,d=Math.min(a1+b1-.02,Math.hypot(R.r,h)),al=Math.acos((a1*a1+d*d-b1*b1)/(2*a1*d)),t1=Math.atan2(h,R.r)+al,ex=a1*Math.cos(t1),ey=a1*Math.sin(t1),t2=Math.atan2(h-ey,R.r-ex);A.rotation.z=t1;B.rotation.z=t2-t1;H.rotation.z=-t2;var o=R.g?.455:.62;dd[0].position.x=-o;dd[1].position.x=o;pf.position.x=o;dd[1].rotation.z=K.garra?.3+.05*Math.sin(W.t*9):0;pf.position.z=K.garra?.21:.16}
 /* ---- painel da célula ---- */
 var PX=3.5,PZ=-2.05;cx(1.9,2.5,.45,BR,PX,1.35,PZ);c.add('b',[1.6,.95,.05],PR,PX,2.0,PZ+.24,{e:.015});var tc=document.createElement('canvas');tc.width=512;tc.height=300;var tg=tc.getContext('2d'),tt=new T.CanvasTexture(tc);poe(new T.Mesh(new T.PlaneGeometry(1.52,.89),new T.MeshBasicMaterial({map:tt})),PX,2.0,PZ+.272);
 var bP=poe(M.novo().add('c',[.13,.13,.1,20],AM,0,0,0,{x:PI/2}).fim(),PX-.6,1.2,PZ+.28),bG=poe(M.novo().add('c',[.13,.13,.1,20],VD,0,0,0,{x:PI/2}).fim(),PX-.18,1.2,PZ+.28);
 c.add('c',[.27,.27,.05,24],AM,PX+.5,1.12,PZ+.25,{x:PI/2});var ck=poe(M.novo().add('b',[.12,.46,.12],VM,0,0,0).fim(),PX+.5,1.12,PZ+.34);c.add('b',[.2,.2,.08],CZ,PX+.5,.7,PZ+.28).add('c',[.045,.045,.1,12],PR,PX+.5,.72,PZ+.3,{x:PI/2,e:0});
 function rot(tx,x,y,z,w){var p=placa(tx,'','#fff',w||.4,.13,'#0B1F45',1);poe(p,x,y,z)}poe(W.marca(.92),PX-.34,.62,PZ+.236);rot('PARAR',PX-.6,.98,PZ+.24);rot('PARTIR',PX-.18,.98,PZ+.24);rot('GERAL',PX+.5,1.5,PZ+.24);
 function cad(){var m=M.novo().add('r',[.26,.22,.12,.04],VM,0,-.13,0).add('t',[.075,.022,14,PI],CZ,0,-.02,0).add('b',[.03,.07,.02],PR,0,-.13,.065,S0).fim();m.visible=false;return m}
 var c1=cad();poe(c1,PX+.5,.7,PZ+.4);
 /* ---- quadro de ar ---- */
 var QX=-7.6,QZ=-2.2;cx(3.4,2.3,.25,CZ,QX,1.35,QZ);[-1.5,1.5].forEach(function(k){c.add('b',[.16,2.6,.2],NV,QX+k,1.3,QZ)});c.add('c',[.075,.075,3,12],CL,QX,1.25,QZ+.3,{z:PI/2});var jn=[-1.05,-.4,.25,.9].map(function(k){var g=M.novo().add('c',[.14,.14,.24,6],AM,0,0,0,{z:PI/2,e:.018}).fim();poe(g,QX+k,1.25,QZ+.3);return g});
 c.add('c',[.34,.34,.1,26],BR,QX+.7,2.05,QZ+.2,{x:PI/2});var mc=document.createElement('canvas');mc.width=mc.height=256;var mg=mc.getContext('2d'),mt=new T.CanvasTexture(mc);poe(new T.Mesh(new T.CircleGeometry(.32,28),new T.MeshBasicMaterial({map:mt})),QX+.7,2.05,QZ+.262);
 var vl=poe(M.novo().add('t',[.2,.035,20],VM,0,0,0).add('b',[.4,.05,.05],VM,0,0,0).add('b',[.05,.4,.05],VM,0,0,0).add('c',[.05,.05,.12],PR,0,0,0,{x:PI/2}).fim(),QX-.75,2.0,QZ+.3);c.add('c',[.04,.04,.7,8],CL,QX-.75,1.6,QZ+.25).add('b',[.2,.2,.08],CZ,QX-.2,1.95,QZ+.18).add('c',[.045,.045,.1,12],PR,QX-.2,1.97,QZ+.2,{x:PI/2,e:0});var c2=cad();poe(c2,QX-.2,1.95,QZ+.3);
 poe(W.marca(1.5),QX,.72,QZ+.62);var ps=placa('AR ','COMPRIMIDO','#0068C9',3.2,.5);poe(ps,QX,2.95,QZ+.05);c.add('b',[3.3,.6,.08],PR,QX,2.95,QZ,S0);
 [[QX+1.5,1.25,QZ+.3,QX+1.5,3.3,QZ+.3],[QX+1.5,3.3,QZ+.3,QX+1.5,3.3,-10],[QX+1.5,3.3,-10,-2.7,3.3,-10]].forEach(function(q){var d=[q[3]-q[0],q[4]-q[1],q[5]-q[2]],L=Math.hypot(d[0],d[1],d[2]);c.add('c',[.075,.075,L+.1,10],CL,(q[0]+q[3])/2,(q[1]+q[4])/2,(q[2]+q[5])/2,Math.abs(d[0])>.1?{z:PI/2}:Math.abs(d[2])>.1?{x:PI/2}:{})});
 var bol=[],spr=[];for(i=0;i<12;i++){var b=new T.Mesh(new T.IcosahedronGeometry(.05,1),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.9}));b.visible=false;cena.add(b);bol.push(b)}for(i=0;i<8;i++){b=new T.Mesh(new T.IcosahedronGeometry(.035,0),new T.MeshBasicMaterial({color:0xE6F6FF,transparent:true,opacity:.7}));b.visible=false;cena.add(b);spr.push(b)}
 /* ---- central de fluidos do torno: três visores com mínimo e máximo ---- */
 var UX=-12.2,UZ=-2.4;cx(3.5,2.2,.7,CE,UX,1.2,UZ);c.add('b',[3.6,.12,.8],NV,UX,.08,UZ);c.add('b',[3.5,.55,.08],PR,UX,2.75,UZ+.3,S0);poe(placa('FLUIDOS ','DO TORNO','#E8730C',3.4,.46),UX,2.75,UZ+.36);[-1.5,1.5].forEach(function(k){c.add('b',[.1,.6,.1],NV,UX+k,2.5,UZ+.25)});
 poe(W.marca(1.05),UX,.3,UZ+.36);[[0,10.6],[8.8,1.6],[21,1.6],[33.5,1.6],[47,1.6]].forEach(function(q,i){var m=W.logo(i?1.5:3);m.rotation.x=-PI/2;m.position.set(q[0],.075,q[1]);m.renderOrder=1;cena.add(m)});var viso={},tamp={},jor={};W.FL.forEach(function(k,i){var x=UX-1.12+i*1.12,f=K.fl[k];c.add('r',[.44,1.24,.08,.12],PR,x-.2,1.05,UZ+.37,S0);var m=poe(new T.Mesh(new T.PlaneGeometry(.32,1.1),luz(f.c)),x-.2,1.05,UZ+.425);viso[k]=m;[[.25,VM],[.92,VD]].forEach(function(q){c.add('b',[.5,.03,.02],q[1],x-.2,.5+1.1*q[0],UZ+.44,S0)});c.add('c',[.15,.17,.16,16],f.c,x+.24,1.5,UZ+.44,{x:PI/2.6});c.add('c',[.1,.1,.06,14],PR,x+.24,1.56,UZ+.53,{x:PI/2.6,e:0});tamp[k]=new T.Vector3(x+.24,1.57,UZ+.55);var p=placa(f.n,'','#fff',1.02,.24,'#0B1F45',1);poe(p,x,2.0,UZ+.37);p=placa(f.pc?'concentração':'cabem '+f.cap+' L','','#fff',.56,.16,'#42587C',1);poe(p,x+.34,.62,UZ+.37)});
 [[-10.45,.4,-2.4,-10.45,.4,-3.2],[-10.45,.4,-3.2,-10.45,3.05,-3.2],[-10.45,3.05,-3.2,-10.45,3.05,-10.6],[-10.45,3.05,-10.6,-2.7,3.05,-10.6]].forEach(function(q){var L=Math.hypot(q[3]-q[0],q[4]-q[1],q[5]-q[2]);c.add('c',[.09,.09,L+.1,10],LA,(q[0]+q[3])/2,(q[1]+q[4])/2,(q[2]+q[5])/2,Math.abs(q[3]-q[0])>.1?{z:PI/2}:Math.abs(q[5]-q[2])>.1?{x:PI/2}:{})});
 /* ---- ilha de lubrificação: três tambores ---- */
 var IX=8,IZ=6;c.add('b',[5,.2,1.9],AM,IX,.1,IZ);for(i=0;i<9;i++)c.add('b',[.3,.21,1.91],PR,IX-2.3+i*.58,.1,IZ,S0);col(IX,.8,IZ,5,1.6,1.9,false);c.add('b',[4.8,.7,.1],PR,IX,3.05,IZ+.5,S0);[-2.3,2.3].forEach(function(k){c.add('c',[.07,.07,3.2,8],NV,IX+k,1.6,IZ+.5)});poe(placa('ILHA DE ','LUBRIFICAÇÃO','#E8730C',4.7,.6),IX,3.05,IZ+.43,PI);poe(placa('ILHA DE ','LUBRIFICAÇÃO','#E8730C',4.7,.6),IX,3.05,IZ+.57);
 var tor3={};W.FL.forEach(function(k,i){var x=IX+1.5-i*1.5,f=K.fl[k];c.add('c',[.52,.52,1.45,26],f.c,x,.95,IZ).add('t',[.52,.03,28],CZ,x,.7,IZ,{x:PI/2}).add('t',[.52,.03,28],CZ,x,1.2,IZ,{x:PI/2}).add('c',[.05,.05,.3,10],CZ,x,.5,IZ-.62,{x:PI/2}).add('b',[.18,.06,.06],VM,x,.6,IZ-.7);tor3[k]=new T.Vector3(x,.95,IZ-.6);var p=placa(f.n,'','#fff',.94,.26,'#0B1F45',1);poe(p,x,1.42,IZ-.535,PI)});
 function galao(cor){var m=M.novo().add('r',[.36,.42,.24,.06],cor,0,0,0,{e:.02}).add('t',[.1,.026,12,PI],PR,-.02,.2,0,{e:.01}).add('c',[.035,.05,.2,10],PR,.17,.26,0,{z:-.7});return m.fim()}W.galoes={};W.FL.forEach(function(k){W.galoes[k]=galao(K.fl[k].c)});
 var gota=[];for(i=0;i<9;i++){b=new T.Mesh(new T.IcosahedronGeometry(.045,0),luz(0xffffff));b.visible=false;cena.add(b);gota.push(b)}var poca=new T.Mesh(new T.CircleGeometry(.5,24),new T.MeshBasicMaterial({color:0xD9962A,transparent:true,opacity:.85}));poca.rotation.x=-PI/2;poca.position.set(UX,.06,UZ+1.1);poca.visible=false;cena.add(poca);
 /* ---- sensor da entrada ---- */
 var SX=IN+.15,SZ=ZE+.86;c.add('b',[.1,.9,.1],CE,SX,.75,SZ).add('b',[.24,.3,.22],AZ,SX,YE+.26,SZ);poe(new T.Mesh(new T.CircleGeometry(.085,18),luz(0x9BE3FF)),SX+.13,YE+.27,SZ,PI/2);var led=poe(new T.Mesh(new T.SphereGeometry(.045,10,8),luz(VD)),SX,YE+.45,SZ);var cav=[];for(i=0;i<9;i++){var q=M.novo().add('t',[.05,.013,10,4.6],i%2?0xD8A24A:0xA9B4C4,0,0,0,{e:.006}).fim(false);poe(q,SX+.15+(i%3)*.02,YE+.2+(i%4)*.045,SZ-.08+(i*5%9)*.02);q.rotation.set(i,i*2,i*3);q.visible=false;cav.push(q)}
 /* paisagem */
 [[-26,10],[26,10],[-24,20],[24,20],[-12,28],[12,28],[-30,-2],[70,2],[-28,-14],[69,-16],[-16,-24],[0,-25],[16,-24],[-20,30],[20,31],[-9,16],[9,16],[-32,24],[32,26],[40,16],[50,24],[36,-22]].forEach(function(q,k){var s=.9+(k*37%10)/22,v=[0x4FB06A,0x62BE6B,0x3FA06A][k%3];c.add('c',[.2*s,.28*s,1.9*s,8],0x9c6a36,q[0],.95*s,q[1]).add('s',[1.5*s,1],v,q[0],2.9*s,q[1],{y:k}).add('s',[1.05*s,1],v,q[0]+.6*s,4*s,q[1]+.2,{y:k});col(q[0],1.5,q[1],.6,3,.6,false)});
 [[18,36,108,1.6],[18,-30,108,1.6],[-36,3,1.6,66],[72,-19,1.6,22],[72,16,1.6,40]].forEach(function(q){c.add('b',[q[2],1.6,q[3]],0x4FB06A,q[0],.8,q[1]);col(q[0],2,q[1],q[2],4,q[3],false)});
 [[-5.6,13,AZ],[4,13,LA]].forEach(function(q){var b=W.bandeira(q[2]);poe(b,q[0],0,q[1]);col(q[0],2.6,q[1],.3,5,.3,false);vivos.push(function(t){b.userData.pano.rotation.x=.09*Math.sin(t*1.8+q[0])})});
 W.gente={rita:W.pessoa(LA,BR)};W.gente.rita.position.set(-1.9,.05,1.2);cena.add(W.gente.rita);col(-1.9,.9,1.2,.6,1.8,.5,false);
 for(i=0;i<7;i++){var nv=new T.Group();for(var k=0;k<4;k++){var s=new T.Mesh(new T.IcosahedronGeometry(3+((i*7+k*3)%4),1),new T.MeshBasicMaterial({color:k%2?0xffffff:0xf1f8ff,fog:false}));s.position.set(k*4-6,((k*5)%3),(k%2)*2);s.scale.y=.6;nv.add(s)}nv.position.set(-110+i*33,40+(i*13%14),-80+((i*53)%150));cena.add(nv);vivos.push((function(n){return function(t,dt){n.position.x+=dt*.7;if(n.position.x>130)n.position.x=-130}})(nv))}
 /* moldes das peças (reaproveitados) */
 var mb=W.peca(0),mu=W.peca(1),mg1=W.risca(W.peca(1),'garra'),mg2=W.risca(W.peca(1),'guia');
 function troca(p,v){if(p.m)cena.remove(p.m);p.m=v.clone();p.m.position.copy(p.p);p.m.rotation.y=p.ry||0;cena.add(p.m)}
 function nova(x){var p={p:new T.Vector3(x,YE,ZE),e:'entra',ry:0,id:++K.fila};troca(p,mb);K.pecas.push(p);return p}
 for(i=0;i<5;i++)nova(IN-i*1.35-(i?.2:0));
 /* ---- o que cada lugar tem para a câmera e o dedo ---- */
 W.lugar={painel:{cam:[PX,1.5,PZ+2.7],ve:[PX,1.4,PZ]},ar:{cam:[QX,1.65,QZ+3.5],ve:[QX,1.55,QZ]},fluidos:{cam:[-12.2,1.7,1.4],ve:[-12.2,1.5,-2.2]},ilha:{cam:[8,1.9,1.9],ve:[8,1.35,5.6]},sensor:{cam:[SX+1.35,YE+.75,SZ+.7],ve:[SX+.05,YE+.25,SZ]},garra:{cam:null},guia:{cam:[7.3,YE+1.3,ZE+3.1],ve:[6.75,YE+.1,ZE+.5]}};
 var v0=new T.Vector3();W.ponto=function(n,i){if(n==='parar')return v0.copy(bP.position);if(n==='partir')return v0.copy(bG.position);if(n==='geral')return v0.copy(ck.position);if(n==='cad1')return v0.set(PX+.5,.62,PZ+.4);if(n==='valvula')return v0.copy(vl.position);if(n==='cad2')return v0.set(QX-.2,1.86,QZ+.3);if(n==='junta')return v0.copy(jn[i].position);if(n==='sensor')return v0.set(SX+.1,YE+.27,SZ);if(n==='pfgarra')return pf.getWorldPosition(v0);if(n==='trim')return tr.getWorldPosition(v0);if(n==='pfguia')return v0.copy(pg.position);if(n==='boca')return v0.copy(tamp[i]);if(n==='tambor')return v0.copy(tor3[i]);if(n==='poca')return v0.set(poca.position.x,.1,poca.position.z);return v0};
 W.camGarra=function(){var g=pf.getWorldPosition(new T.Vector3());return{cam:[g.x+1.7,g.y+.35,g.z+1.7],ve:[g.x-.05,g.y-.05,g.z]}};
 W.camSG=function(){var g=tr.getWorldPosition(new T.Vector3());return{cam:[g.x+.16,g.y+.16,g.z+1.5],ve:[g.x,g.y-.06,g.z]}};
 W.gira=function(n,a,i){if(n==='trim'){tr.rotation.z+=a;return}(n==='pfgarra'?pf:n==='pfguia'?pg:n==='junta'?jn[i]:vl).rotation[n==='junta'?'x':'z']+=a};
 /* ---- célula 2 usa as mesmas peças de montar ---- */
 var kit={cena:cena,c:c,cx:cx,poe:poe,piso:piso,esteira:esteira,caixa:caixa,cerca:cerca,cad:cad,rot:rot,placa:placa,luz:luz,col:col};W.monta2(kit);W.monta3(kit);W.montaAr(kit);cena.add(c.fim());
 /* ---- sequência do robô ---- */
 var ALT=1.02,wp={casa:{f:PI/2,r:1.4,h:2.5},ent:{f:PI,r:3.2,h:YE},saida:{f:0,r:3.2,h:YE},torno:{f:PI/2,r:2.55,h:1.24}},naMao=null,noTorno=null,Q=[],mv=null,abre=1,corte=0;
 function vai(w,alto,t){return{t:t||.75,de:null,p:{f:wp[w].f,r:wp[w].r,h:wp[w].h+(alto?ALT:0)}}}
 function faz(fn){return{t:0,fn:fn}}function espera(t,fn){return{t:t,cada:fn}}
 function entrada(){var m=null;K.pecas.forEach(function(p){if(p.e==='entra'&&p.p.x>IN-.06)m=p});return m}W.entrada=entrada;
 function condicoes(){return{porta:!Q.length||1,ar:K.bar>=5,casa:!Q.length,peca:!!entrada()&&!K.sujo,oleo:W.FL.every(function(k){return W.baixo(k)>.08})}}W.cond=condicoes;
 function ciclo(){var p=entrada();Q=[vai('ent',1,.9),vai('ent',0,.45),faz(function(){R.g=1;naMao=p;p.e='robo';ru('fecha',IN,ZE)}),espera(.25),{t:0,chk:1},vai('ent',1,.4),vai('torno',1,.9),vai('torno',0,.5),faz(function(){if(K.garra)p.risco='garra';R.g=0;ru('abre',0,-8.5);noTorno=p;naMao=null;p.p.set(0,1.24,-8.55)}),espera(.3),vai('torno',1,.4),vai('casa',0,.4),faz(function(){ru('porta',0,-8)}),espera(.5,function(k){abre=1-k}),espera(3,function(k){corte=k<1?1:0;if(k>.55&&!p.us){p.us=1;troca(p,p.risco==='garra'?mg1:mu)}}),faz(function(){ru('porta',0,-8)}),espera(.5,function(k){corte=0;abre=k}),vai('torno',1,.4),vai('torno',0,.45),faz(function(){R.g=1;ru('fecha',0,-8.5);naMao=p;noTorno=null;if(K.garra&&p.risco!=='garra'){p.risco='garra';troca(p,mg1)}}),espera(.25),vai('torno',1,.4),vai('saida',1,.9),vai('saida',0,.45),faz(function(){R.g=0;ru('abre',SA,ZE);ru('pousa',SA,ZE);naMao=null;p.e='sai';p.p.set(SA,YE,ZE);K.feitas++;W.FL.forEach(function(q){var f=K.fl[q];f.v=Math.max(0,f.v-f.g)});p.mm=W.cel3.medida();if(W.aoFazer)W.aoFazer()}),espera(.2),vai('saida',1,.35),vai('casa',0,.7)]}
 var pz=function(k){k=k<0?0:k>1?1:k;return k*k*(3-2*k)};
 W.t=0;var ut=-1,um=-1;
 W.roda=function(t,dt,som){W.t=t;W.roda2(t,dt,som);W.roda3(t,dt,som);
  /* ar */
  var al=K.valv?(K.vaza>=0?3.1:6.2):0;K.bar+=(al-K.bar)*Math.min(1,dt*(K.valv?1.1:2.2));
  /* partida e parada */
  var C=condicoes(),lig=K.chave&&!K.travaEl;K.motivo='';
  if(K.modo==='auto'){if(!lig)K.modo='parada';else if(!Q.length){if(K.pedeParar){K.modo='parada';K.pedeParar=0;som('bip')}else if(!C.ar)K.motivo='ar';else if(!C.oleo)K.motivo='oleo';else if(!C.peca)K.motivo=entrada()?'sensor':'falta';else if(K.pecas.some(function(p){return p.e==='sai'&&p.p.x<SA+1.35}))K.motivo='falta';else{ciclo();K.espera=0}}}
  if(Q.length&&lig&&(!K.preso||K.modo==='auto')){var q=Q[0];if(q.chk){if(K.sgf){K.preso=1;K.motivo='pgarra'}else{K.preso=0;Q.shift()}}else if(q.fn){q.fn();Q.shift()}else{if(q.k==null){q.k=0;if(q.p)q.de={f:R.f,r:R.r,h:R.h}}q.k+=dt/q.t;var k=pz(q.k);if(q.p){R.f=q.de.f+(q.p.f-q.de.f)*k;R.r=q.de.r+(q.p.r-q.de.r)*k;R.h=q.de.h+(q.p.h-q.de.h)*k}else if(q.cada)q.cada(Math.min(1,q.k));if(q.k>=1)Q.shift()}}
  if(dt>0){var gi=(Math.abs(R.f-K.f0)*1.2+Math.abs(R.h-K.h0)*.9+Math.abs(R.r-K.r0)*.6)/dt;K.giro+=((gi||0)-K.giro)*.3;K.f0=R.f;K.h0=R.h;K.r0=R.r}K.usina=corte&&lig?1:0;pose();if(naMao)naMao.p.set(Math.cos(R.f)*R.r,R.h,ZE-Math.sin(R.f)*R.r);
  var prod=K.modo==='auto'&&!K.preso&&(Q.length||0);K.produz=!!prod;if(!prod&&W.turnoOn&&K.motivo!=='falta'){K.espera+=dt;if(K.espera>1.4)K.parado+=dt}
  /* esteiras */
  var fil=K.pecas.filter(function(p){return p.e==='entra'}).sort(function(a,b){return b.p.x-a.p.x});if(lig)fil.forEach(function(p,i){var lim=i?fil[i-1].p.x-1.3:IN;if(p.p.x<lim)p.p.x=Math.min(lim,p.p.x+dt*1.5)});if(fil.length<5&&(!fil.length||fil[fil.length-1].p.x>-12.9))nova(-14.2);
  K.pecas.slice().forEach(function(p){if(p.e==='sai'&&lig){var fr=99;K.pecas.concat(W.cel2.pecas).forEach(function(q){if(q!==p&&(q.e==='sai'||q.e==='meio')&&q.p.x>p.p.x&&q.p.x<fr)fr=q.p.x});if(p.p.x<fr-1.3)p.p.x+=dt*1.5;if(K.guia&&!p.risco&&p.p.x>6.6){p.risco='guia';troca(p,mg2)}if(!p.med&&p.p.x>8.4){p.med=1;lm.material.color.setHex(p.risco?0xff4a3d:0x35F08F);K.lmt=t+1.2;if(p.risco)som('no')}if(p.risco&&p.p.x>9.9){p.e='ref';p.v=0}else if(p.p.x>11){K.pecas.splice(K.pecas.indexOf(p),1);W.cel2.recebe(p)}}
   else if(p.e==='ref'||p.e==='boa'){p.v+=dt;var a=Math.min(1,p.v/.7),nx=p.e==='ref'?9.9+((K.ref%3)-1)*.42:12.5+((K.boas%3)-1)*.42,nz=p.e==='ref'?ZE+2.5+(K.ref%2-.5)*.6:ZE+(K.boas%2-.5)*.6,ny=.16+Math.floor((p.e==='ref'?K.ref:K.boas)%12/6)*.2;if(p.x0==null){p.x0=p.p.x;p.z0=p.p.z;p.nx=nx;p.nz=nz;p.ny=ny}p.p.set(p.x0+(p.nx-p.x0)*a,YE+(p.ny-YE)*a*a+.6*Math.sin(a*PI)*(1-a),p.z0+(p.nz-p.z0)*a);if(a>=1){var boa=p.e==='boa';p.e='fim';if(boa)K.boas++;else{K.ref++;K.ult=p.risco}ru('cai',p.p.x,p.p.z);if(W.aoSair)W.aoSair(boa)}}
   p.m.position.copy(p.p)});
  var vel=K.pecas.filter(function(p){return p.e==='fim'});if(vel.length>16){var o=vel[0];cena.remove(o.m);K.pecas.splice(K.pecas.indexOf(o),1)}
  if(K.lmt&&t>K.lmt){lm.material.color.setHex(CE);K.lmt=0}
  /* torno */
  pt[0].position.x=-.68-1.32*abre;pt[1].position.x=.68+1.32*abre;if(corte){plt.rotation.y+=dt*22;tor.position.y=1.95+.12*Math.sin(t*3);tor.position.x=.35-.2*Math.sin(t*1.6)}else tor.position.y+=(2.6-tor.position.y)*Math.min(1,dt*4);if(noTorno&&corte)noTorno.m.rotation.y=plt.rotation.y;
  /* torre */
  var cor=!lig?-1:K.modo!=='auto'?1:K.motivo&&K.motivo!=='falta'?0:2;K.cor=cor;tw.forEach(function(m,i){var on=i===cor&&(i!==0||t%.8<.5)||i===1&&K.aviso&&lig&&t%1<.6;m.material.color.setHex(on?m.userData.k:[0x5a2420,0x5c4c1e,0x1d4a33][i]);m.scale.setScalar(on?1.08:1)});
  var sv=K.sgf?K.sgv:R.g?.53:0;sgB.forEach(function(m,i){var on=sv>(i+.5)/8;m.material.color.setHex(on?(sv>=.44&&sv<=.62?0x35F08F:0xFF5A4D):0x33435f)});
  /* sensor, chave, cadeados, portão */
  led.material.color.setHex(lig&&entrada()&&!K.sujo?0x35F08F:0x33435f);cav.forEach(function(q,i){q.visible=K.sujo>i/9});guia.rotation.y=K.guia?.16:0;pg.position.z=ZE+(K.guia?.76:.68);
  ck.rotation.z+=((K.chave?0:PI/2)-ck.rotation.z)*Math.min(1,dt*14);c1.visible=!!K.travaEl;c2.visible=!!K.travaAr;K.fechada=!K.travaEl;gp.rotation.y+=((K.travaEl?1.9:0)-gp.rotation.y)*Math.min(1,dt*5);cg.d=K.travaEl?0:9;
  bP.position.z=PZ+(K.pedeParar?.24:.28);
  /* níveis */
  K.aviso=W.FL.some(function(k){return W.baixo(k)<.25});W.FL.forEach(function(k){var q=Math.min(1,W.baixo(k)),m=viso[k];m.scale.y=Math.max(.01,q);m.position.y=.5+.55*q;m.visible=q>.25||t%.8<.55});
  var pj=K.jorro;gota.forEach(function(m,i){m.visible=!!pj;if(pj){var u=(t*3+i/9)%1,d=pj.enche?tor3[pj.k]:tamp[pj.k];m.material.color.setHex(K.fl[pj.cor].c);if(pj.enche)m.position.set(d.x,.46-u*.3,d.z-.16);else m.position.set(d.x+.05*Math.sin(i),d.y+.32*(1-u),d.z+.03)}});poca.visible=K.chao>.02;if(poca.visible){poca.scale.setScalar(.5+Math.min(1.3,K.chao*.35));if(K.chaoCor)poca.material.color.setHex(K.chaoCor)}
  /* vazamento */
  var fv=K.vaza>=0&&K.bar>.6;spr.forEach(function(m,i){m.visible=fv;if(fv){var u=(t*2.2+i/8)%1,p=jn[K.vaza].position;m.position.set(p.x+Math.sin(i*2.4)*u*.16,p.y+u*.42,p.z+.1+Math.cos(i)*u*.1);m.material.opacity=.7*(1-u)}});bol.forEach(function(m,i){var j=K.sabao!=null?K.sabao:-1,on=j>=0;m.visible=on;if(on){var viva=j===K.vaza&&K.bar>.6,p=jn[j].position,u=viva?(t*(.7+i%4*.2)+i*.13)%1:.35+.1*(i%3),s=viva?.6+u*2.2:.55;m.scale.setScalar(s);m.position.set(p.x-.13+(i*7%12)*.024,p.y+.1+(viva?(i%5)*.035*(1+u):0),p.z+.12+(i%3)*.03);m.material.opacity=viva?.95*(1-u*.5):.8}});
  /* telas */
  var n=Math.floor(t*4);if(n!==ut){ut=n;tg.fillStyle='#0B1F45';tg.fillRect(0,0,512,300);tg.textBaseline='middle';tg.font='700 30px Barlow,sans-serif';if(!lig){tg.fillStyle='#8fa6c6';tg.textAlign='center';tg.font='700 44px Barlow,sans-serif';tg.fillText('DESLIGADO',256,150)}else{tg.textAlign='left';[['Peça na entrada',C.peca||(!!naMao)],['Pressão do ar',C.ar],[K.preso?'Peça na garra':'Robô em home',!Q.length],['Níveis de óleo',C.oleo]].forEach(function(q,i){tg.fillStyle=i===3&&q[1]&&K.aviso?'#FFC83D':q[1]?'#35F08F':(i===2&&!K.preso?'#FFC83D':'#FF5A4D');tg.beginPath();tg.arc(46,46+i*52,15,0,7);tg.fill();tg.fillStyle='#fff';tg.fillText(q[0],82,47+i*52)});var m=K.modo!=='auto'?(Q.length&&!K.preso?'PARANDO':'PARADA'):K.motivo&&K.motivo!=='falta'?'ESPERANDO':'PRODUZINDO';tg.fillStyle=m==='PRODUZINDO'?'#17864f':m==='ESPERANDO'?'#C6281C':'#B07A00';tg.fillRect(0,250,512,50);tg.fillStyle='#fff';tg.textAlign='center';tg.fillText(m,256,276)}tt.needsUpdate=true;
   if(Math.abs(K.bar-um)>.04){um=K.bar;mg.fillStyle='#fff';mg.fillRect(0,0,256,256);mg.font='700 30px Barlow,sans-serif';mg.textAlign='center';mg.textBaseline='middle';for(var i=0;i<=10;i+=2){var a=PI*.75+i/10*PI*1.5;mg.fillStyle=i===6?'#17864f':'#0B1F45';mg.fillText(i,128+88*Math.cos(a),128+88*Math.sin(a))}var a=PI*.75+K.bar/10*PI*1.5;mg.strokeStyle='#E2483D';mg.lineWidth=12;mg.lineCap='round';mg.beginPath();mg.moveTo(128,128);mg.lineTo(128+66*Math.cos(a),128+66*Math.sin(a));mg.stroke();mg.fillStyle='#0B1F45';mg.beginPath();mg.arc(128,128,13,0,7);mg.fill();mg.font='700 24px Barlow,sans-serif';mg.fillText('bar',128,206);mt.needsUpdate=true}}
 };
};
W.planta=function(x,e){function r(a,b,w,h,c){x.fillStyle=c;x.fillRect(a*e,b*e,w*e,h*e)}r(-60,-60,160,120,'#a9dc98');r(-20,-16,76,24,'#E3E9F1');r(-4.5,8,9,28,'#66758F');r(-22,8,80,7,'#cbd5e2');r(56,-8.500,40,5,'#66758F');r(-15,-6.7,12,1.4,'#12305F');r(3,-6.7,18,1.4,'#12305F');r(26.7,-6.7,30,1.4,'#12305F');r(37.2,-7.5,5,2.900,'#0068C9');r(47.2,-4,2.800,1.2,'#C98F54');r(57,-7.2,7.500,2.500,'#FF8A1F');r(35.2,-2.4,1.900,.9,'#fff');r(-16.800,4,4.4,1.3,'#C98F54');r(18.6,-9,10.8,6.3,'#BFD8FF');r(21.3,-13,5.4,4,'#FF8A1F');r(23,-7,2,2,'#0068C9');r(26.6,-2.4,1.9,.9,'#fff');r(33,-4.4,1.8,1.8,'#E2483D');r(-5.4,-9,10.8,6.3,'#FFE28A');r(-2.7,-13,5.4,4,'#0068C9');r(-1,-7,2,2,'#FF8A1F');r(-9.3,-2.5,3.4,.8,'#5CC3FF');r(-14,-2.8,3.5,.9,'#F0A429');r(5.5,5,5,1.900,'#F0A429');r(2.6,-2.4,1.9,.9,'#fff');r(9,-4.4,1.8,1.8,'#E2483D');r(44,-4.4,1.800,1.8,'#FFC83D');r(15.2,5.2,1.6,1,'#E2483D')};
})();
