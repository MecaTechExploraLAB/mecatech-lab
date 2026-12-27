/* Fábrica MecaTech, célula 2: centro de usinagem + robô. Recebe a polia torneada e faz os furos e o rasgo.
   Falhas próprias: cavaco no berço (furo fora do lugar), cabo do sensor solto, esteira de cavaco travada. */
(function(){'use strict';
function ru(n,x,z){if(window.FABRICA)FABRICA.toca(n,x,z)}
var T=THREE,M=MOLDE,W=CIDADE,PI=Math.PI,S0={e:0};
var AZ=0x0068C9,CL=0x5CC3FF,LA=0xFF8A1F,NV=0x24406E,AM=0xFFC83D,BR=0xF9FBFE,CZ=0xB9C6D8,CE=0x7F93B3,VD=0x3FA66B,VM=0xE2483D,PR=0x0B1F45;
var X=24,ZE=-6,YE=1.08,ZB=-8.55,IN=X-3.2,SA=X+3.2;W.X2=X;
var K=W.cel2={modo:'auto',chave:1,travaEl:0,pecas:[],feitas:0,ref:0,cav:0,cabo:0,bolo:0,puxa:0,chips:[],motivo:'',cor:2,giro:0,usina:0};
/* robô de dois elos, igual ao da célula 1 */
function robo(cena,x,z){var G=new T.Group();G.position.set(x,0,z);cena.add(G);G.add(M.novo().add('c',[.62,.72,.8,20],AZ,0,.9,0).add('r',[.9,.9,.8,.2],AZ,0,1.4,0).fim());var a=1.95,b=1.95,A=new T.Group(),B=new T.Group(),H=new T.Group();A.position.y=1.65;G.add(A);
 A.add(M.novo().add('r',[a+.5,.5,.46,.22],AZ,a/2,0,0).add('c',[.34,.34,.7,18],NV,0,0,0,{x:PI/2}).add('c',[.3,.3,.66,18],NV,a,0,0,{x:PI/2}).fim());B.position.x=a;A.add(B);B.add(M.novo().add('r',[b+.36,.38,.36,.17],AZ,b/2,0,0).add('c',[.24,.24,.54,18],NV,b,0,0,{x:PI/2}).fim());H.position.x=b;B.add(H);
 H.add(M.novo().add('c',[.13,.13,.3],CZ,0,-.24,0).add('b',[1.2,.16,.34],NV,0,-.46,0).fim());var d=[-1,1].map(function(s){var g=M.novo().add('b',[.12,.44,.26],CZ,0,-.2,0).add('b',[.06,.12,.28],PR,-s*.06,-.36,0,{e:.01}).fim();g.position.set(s*.52,-.54,0);H.add(g);return g});
 var R={f:PI/2,r:1.4,h:2.5,g:0};R.pose=function(){G.rotation.y=R.f;var h=R.h+.94-1.65,q=Math.min(a+b-.02,Math.hypot(R.r,h)),t1=Math.atan2(h,R.r)+Math.acos((a*a+q*q-b*b)/(2*a*q)),t2=Math.atan2(h-a*Math.sin(t1),R.r-a*Math.cos(t1));A.rotation.z=t1;B.rotation.z=t2-t1;H.rotation.z=-t2;var o=R.g?.455:.62;d[0].position.x=-o;d[1].position.x=o};return R}
W.monta2=function(k){var c=k.c,cx=k.cx,poe=k.poe,cena=k.cena,placa=k.placa,i;
 k.piso(10.6,6.2,0xDDEBFF,X,-5.8,.046);poe(placa('CÉLULA 2',' centro + robô','#E8730C',7,1),X,5.9,-12.35);
 k.esteira(SA-.5,37);k.caixa(X+9.9,ZE+2.5,VM,'REFUGO','#C6281C');
 /* medição da saída */
 cx(1.1,.2,1.7,NV,X+8.4,2.3,ZE);[-.75,.75].forEach(function(z){c.add('b',[.2,1.2,.16],NV,X+8.4,1.7,ZE+z)});c.add('c',[.2,.26,.4],PR,X+8.4,2.05,ZE);var lm=poe(new T.Mesh(new T.SphereGeometry(.18,14,10),k.luz(CE)),X+8.4,2.55,ZE);
 /* ---- centro de usinagem ---- */
 cx(5.4,4.6,3.9,CE,X,2.3,-11);c.add('b',[5.5,.5,4],LA,X,4.4,-11).add('b',[5.45,.35,3.95],NV,X,.2,-11).add('b',[2.7,2.7,.2],PR,X,2.1,-9.02,S0).add('b',[2.3,2.4,.06],0x33435F,X,2.1,-8.88,S0);
 c.add('b',[1.6,.6,1.1],NV,X,.6,-8.5).add('b',[1.3,.22,1.0],CZ,X,1.02,ZB).add('b',[5.4,.2,.3],NV,X,3.66,-7.85).add('b',[5.4,.14,.3],NV,X,.68,-7.85);k.col(X,4.5,-8.5,2.4,9,1.2,false);
 c.add('b',[1.2,1.5,.1],PR,X-1.98,2.3,-9.0,S0).add('b',[.95,.6,.05],CL,X-1.98,2.6,-8.94,S0);
 /* magazine de ferramentas, à vista no lado direito */
 var mz=M.novo().add('c',[.72,.72,.14,28],BR,0,0,0,{x:PI/2}).add('c',[.18,.18,.2,16],NV,0,0,.04,{x:PI/2});for(i=0;i<8;i++){var a=i*PI/4;mz.add('c',[.1,.1,.2,12],LA,.52*Math.cos(a),.52*Math.sin(a),.1,{x:PI/2}).add('c',[.035,.05,.22,8],CZ,.52*Math.cos(a),.52*Math.sin(a),.28,{x:PI/2,e:.01})}mz=mz.fim();poe(mz,X+2.0,2.75,-8.95);
 var fuso=M.novo().add('b',[.7,.9,.6],LA,0,1.15,0).add('c',[.24,.2,.4,20],CZ,0,.55,0).add('c',[.1,.12,.18,14],NV,0,.28,0).add('c',[.045,.045,.4,10],PR,0,.02,0,{e:.008}).fim();poe(fuso,X,2.7,ZB);
 var pt=poe(M.novo().add('b',[2.7,2.8,.1],AZ,0,.1,0).add('b',[1.9,1.4,.06],0xA9DBF7,0,.3,.04,{e:.02}).add('b',[.1,.8,.12],PR,1.15,-.4,.05,S0).fim(),X,2.0,-7.85);
 /* berço: três apoios e dois grampos */
 for(i=0;i<3;i++)c.add('c',[.07,.07,.08,12],NV,X+.3*Math.cos(i*2.094+.5),1.16,ZB+.3*Math.sin(i*2.094+.5));
 var gr=[-1,1].map(function(s){c.add('c',[.12,.14,.24,16],AZ,X+s*.62,1.2,ZB);var g=M.novo().add('c',[.06,.06,.36,10],CZ,0,.05,0).add('b',[.34,.09,.16],AM,-s*.12,.24,0).fim();return poe(g,X+s*.62,1.32,ZB)});
 /* sensor do grampo e o cabo com conector */
 var SX=X+.62,SY=1.02,SZ=ZB+.62;c.add('b',[.3,.24,.16],LA,SX,SY,SZ-.02).add('c',[.075,.075,.08,14],PR,SX,SY,SZ+.08,{x:PI/2,e:.008});var ls=poe(new T.Mesh(new T.SphereGeometry(.035,10,8),k.luz(VD)),SX+.1,SY+.15,SZ+.05);
 var plg=poe(M.novo().add('c',[.085,.085,.14,8],AM,0,0,0,{x:PI/2,e:.014}).add('c',[.05,.05,.12,10],PR,0,0,.12,{x:PI/2,e:.01}).add('b',[.03,.2,.04],PR,0,0,.02,{e:.004}).fim(),SX,SY,SZ+.16),SOL=new T.Vector3(SX-.55,.8,SZ+.22);K.plug=plg.position;
 var fio=[];for(i=0;i<9;i++)fio.push(poe(new T.Mesh(new T.SphereGeometry(.036,8,6),k.luz(PR)),0,0,0));
 /* cavacos no berço */
 function cavaco(n,r,s){var m=M.novo(),j;for(j=0;j<n;j++)m.add('t',[r*(.6+j%3*.22),.016*s,12,5],j%2?0xD8A24A:0xA9B4C4,(j%3-1)*r*.3,(j%2)*r*.3,(j%4-1.5)*r*.2,{x:j*1.1,y:j*2,z:j,e:.007});return m.fim(false)}
 var lug=[[-.3,.2],[.02,-.02],[.3,.24],[-.12,.36],[.22,-.18]],ch=lug.map(function(q){var m=poe(cavaco(4,.11,1),X+q[0],1.24,ZB+q[1]);m.visible=false;m.userData.o=m.position.clone();return m});
 /* ---- esteira de cavaco: sobe até a caçamba ---- */
 var RX=X+3.45,RZ=-8.1,RI=.5;c.add('b',[1.95,.2,.86],PR,RX,.86,RZ,{z:RI}).add('b',[2,.34,.08],CE,RX,.93,RZ+.45,{z:RI}).add('b',[2,.34,.08],CE,RX,.93,RZ-.45,{z:RI}).add('b',[.16,.9,.7],NV,RX+.5,.45,RZ);k.col(RX,4.5,RZ,2,9,1,false);
 var rip=[];for(i=0;i<6;i++)rip.push(poe(M.novo().add('b',[.07,.07,.78],CZ,0,0,0,{e:.008}).fim(false),RX,1,RZ));
 [[0,.4],[0,-.4],[.42,0],[-.42,0]].forEach(function(q){c.add('b',[q[0]?.06:.9,.62,q[0]?.86:.06],VM,X+4.78+q[0],.4,RZ+q[1])});c.add('b',[.8,.3,.76],0xA9B4C4,X+4.78,.4,RZ,S0);k.col(X+4.78,.4,RZ,.9,.8,.9,false);
 var pc=placa('CAVACO','','#fff',.8,.24,'#C6281C',1);poe(pc,X+4.78,.44,RZ+.45);
 var bolo=poe(cavaco(16,.3,1.5),RX-.12,1.12,RZ);bolo.visible=false;var BO=bolo.position.clone();
 /* torre */
 c.add('c',[.06,.06,.6],CE,X+2.2,4.95,-9.4);var tw=[VM,AM,VD].map(function(q,n){var m=poe(new T.Mesh(new T.CylinderGeometry(.2,.2,.32,16),k.luz(q)),X+2.2,5.95-n*.34,-9.4);m.userData.k=q;return m});
 /* cerca e portão */
 [[-5.4,-2.7,-1,-2.7],[1,-2.7,5.4,-2.7],[-5.4,-5.1,-5.4,-2.7],[5.4,-5.1,5.4,-2.7],[-5.4,-9,-5.4,-6.9],[5.4,-9,5.4,-6.9],[-5.4,-9,-2.8,-9],[2.8,-9,5.4,-9]].forEach(function(q){k.cerca(X+q[0],q[1],X+q[2],q[3])});
 var gp=W.portao();gp=gp.fim();poe(gp,X-.95,0,-2.7);var cg={a:X-1,b:X+1,c:0,d:9,e:-2.78,f:-2.62,v:false};W.cols.push(cg);
 c.add('c',[.85,1,.5,20],CE,X,.25,ZE).add('b',[1.9,.12,1.9],NV,X,.08,ZE);k.col(X,4.5,ZE,1.5,9,1.5,false);var R=robo(cena,X,ZE);
 /* sensor da entrada (este não dá defeito) */
 c.add('b',[.1,.9,.1],CE,IN+.15,.75,ZE+.86).add('b',[.24,.3,.22],AZ,IN+.15,YE+.26,ZE+.86);
 /* ---- painel ---- */
 var PX=X+3.5,PZ=-2.05;cx(1.9,2.5,.45,BR,PX,1.35,PZ);c.add('b',[1.6,.95,.05],PR,PX,2.0,PZ+.24,{e:.015});var tc=document.createElement('canvas');tc.width=512;tc.height=300;var g=tc.getContext('2d'),tt=new T.CanvasTexture(tc);poe(new T.Mesh(new T.PlaneGeometry(1.52,.89),new T.MeshBasicMaterial({map:tt})),PX,2.0,PZ+.272);
 var bP=poe(M.novo().add('c',[.13,.13,.1,20],AM,0,0,0,{x:PI/2}).fim(),PX-.6,1.2,PZ+.28),bG=poe(M.novo().add('c',[.13,.13,.1,20],VD,0,0,0,{x:PI/2}).fim(),PX-.18,1.2,PZ+.28);
 c.add('c',[.27,.27,.05,24],AM,PX+.5,1.12,PZ+.25,{x:PI/2}).add('b',[.2,.2,.08],CZ,PX+.5,.7,PZ+.28).add('c',[.045,.045,.1,12],PR,PX+.5,.72,PZ+.3,{x:PI/2,e:0});var ck=poe(M.novo().add('b',[.12,.46,.12],VM,0,0,0).fim(),PX+.5,1.12,PZ+.34);poe(W.marca(.92),PX-.34,.62,PZ+.236);k.rot('PARAR',PX-.6,.98,PZ+.24);k.rot('PARTIR',PX-.18,.98,PZ+.24);k.rot('GERAL',PX+.5,1.5,PZ+.24);var c1=k.cad();poe(c1,PX+.5,.7,PZ+.4);
 /* Nina, da célula 2 */
 W.gente.nina=W.pessoa(AZ,AM);W.gente.nina.position.set(X-1.9,.05,1.2);cena.add(W.gente.nina);k.col(X-1.9,.9,1.2,.6,1.8,.5,false);
 /* ---- pontos do dedo e câmeras ---- */
 var L=W.lugar;L.painel2={cam:[PX,1.5,PZ+2.7],ve:[PX,1.4,PZ]};L.berco={cam:[X+1.05,2.75,ZB+2.0],ve:[X+.12,.86,ZB+.36]};L.cavaco={cam:[RX-.5,2.5,RZ+2.3],ve:[RX-.1,.95,RZ]};
 var v0=new T.Vector3(),a0=W.ponto;W.ponto=function(n,j){if(n==='parar2')return v0.copy(bP.position);if(n==='partir2')return v0.copy(bG.position);if(n==='geral2')return v0.copy(ck.position);if(n==='cad12')return v0.set(PX+.5,.62,PZ+.4);if(n==='chip')return v0.copy(ch[j].userData.o);if(n==='plugue')return v0.copy(plg.position);if(n==='tomada')return v0.set(SX,SY,SZ+.16);if(n==='bolo')return v0.copy(BO);return a0(n,j)};
 var g0=W.gira;W.gira=function(n,a,j){if(n==='plugue')plg.rotation.z+=a;else g0(n,a,j)};
 K.solta=function(){K.cabo=1;plg.position.copy(SOL)};K.encaixa=function(){plg.position.set(SX,SY,SZ+.16)};K.suja=function(){K.cav=5;K.chips=[1,1,1,1,1]};K.tiraChip=function(j){K.chips[j]=0;K.cav--;ch[j].userData.v=.6};
 /* ---- sequência ---- */
 var m2=W.peca(2),mt=W.peca(2,1,.085),ALT=1.02,wp={casa:[PI/2,1.4,2.5],ent:[PI,3.2,YE],saida:[0,3.2,YE],berco:[PI/2,2.55,1.2]},Q=[],mao=null,mesa=null,abre=1,corte=-1,prende=0,ut=-1;
 function troca(p,v){cena.remove(p.m);p.m=v.clone();p.m.position.copy(p.p);cena.add(p.m)}
 function vai(w,alto,t){return{t:t||.7,p:{f:wp[w][0],r:wp[w][1],h:wp[w][2]+(alto?ALT:0)}}}function faz(fn){return{t:0,fn:fn}}function esp(t,fn){return{t:t,cada:fn}}
 K.recebe=function(p){p.e='meio';K.pecas.push(p)};K.nova=function(x){var p={p:new T.Vector3(x,YE,ZE),e:'meio',m:W.peca(1)};cena.add(p.m);p.m.position.copy(p.p);K.pecas.push(p)};[0,1.3,2.6].forEach(function(d){K.nova(IN-d)});
 function entrada(){for(var j=0;j<K.pecas.length;j++)if(K.pecas[j].e==='meio'&&K.pecas[j].p.x>IN-.06)return K.pecas[j];return null}
 function ciclo(){var p=entrada();Q=[vai('ent',1,.8),vai('ent',0,.4),faz(function(){R.g=1;ru('fecha',IN,ZE);mao=p;p.e='robo'}),esp(.2),vai('ent',1,.4),vai('berco',1,.8),vai('berco',0,.45),faz(function(){R.g=0;ru('abre',X,ZB);mesa=p;mao=null;p.p.set(X,1.2,ZB);p.torto=K.cav>0}),esp(.2),vai('berco',1,.4),vai('casa',0,.4),faz(function(){ru('grampo',X,ZB)}),esp(.4,function(q){prende=q}),faz(function(){ru('porta',X,-8)}),esp(.45,function(q){abre=1-q}),esp(3,function(q){corte=q<1?q:-1;if(q>.5&&!p.us2){p.us2=1;p.furo=p.torto;troca(p,p.torto?mt:m2)}}),faz(function(){ru('porta',X,-8)}),esp(.45,function(q){corte=-1;abre=q}),faz(function(){ru('grampo',X,ZB)}),esp(.3,function(q){prende=1-q}),vai('berco',1,.4),vai('berco',0,.4),faz(function(){R.g=1;ru('fecha',X,ZB);mao=p;mesa=null}),esp(.2),vai('berco',1,.4),vai('saida',1,.8),vai('saida',0,.4),faz(function(){R.g=0;ru('abre',SA,ZE);ru('pousa',SA,ZE);mao=null;p.e='sai';p.p.set(SA,YE,ZE);K.feitas++}),esp(.15),vai('saida',1,.35),vai('casa',0,.6)]}
 var pz=function(q){return q*q*(3-2*q)};
 W.roda2=function(t,dt,som){var lig=K.chave&&!K.travaEl,C1=W.cel,ok={peca:!!entrada(),fix:!K.cabo,cav:K.bolo<=0};K.motivo='';
  if(K.modo==='auto'){if(!lig)K.modo='parada';else if(!Q.length){if(K.pedeParar){K.modo='parada';K.pedeParar=0;som('bip')}else if(!ok.fix)K.motivo='fix';else if(!ok.cav)K.motivo='cav';else if(!ok.peca||K.pecas.some(function(p){return p.e==='sai'&&p.p.x<SA+1.35}))K.motivo='falta';else ciclo()}}
  if(Q.length&&lig){var q=Q[0];if(q.fn){q.fn();Q.shift()}else{if(q.k==null){q.k=0;if(q.p)q.d={f:R.f,r:R.r,h:R.h}}q.k=Math.min(1,q.k+dt/q.t);var u=pz(q.k);if(q.p){R.f=q.d.f+(q.p.f-q.d.f)*u;R.r=q.d.r+(q.p.r-q.d.r)*u;R.h=q.d.h+(q.p.h-q.d.h)*u}else if(q.cada)q.cada(q.k);if(q.k>=1)Q.shift()}}
  if(dt>0){var gi=(Math.abs(R.f-K.f0)*1.2+Math.abs(R.h-K.h0)*.9+Math.abs(R.r-K.r0)*.6)/dt;K.giro+=((gi||0)-K.giro)*.3;K.f0=R.f;K.h0=R.h;K.r0=R.r}K.usina=corte>=0&&lig?.25+.75*Math.sin((corte*5%1)*PI):0;R.pose();if(mao)mao.p.set(X+Math.cos(R.f)*R.r,R.h,ZE-Math.sin(R.f)*R.r);K.produz=!!Q.length;
  if(W.turnoOn&&!Q.length&&(K.modo!=='auto'||K.motivo&&K.motivo!=='falta'))C1.parado+=dt;
  /* peças */
  var f=K.pecas.filter(function(p){return p.e==='meio'}).sort(function(a,b){return b.p.x-a.p.x});if(lig)f.forEach(function(p,j){var l=j?f[j-1].p.x-1.3:IN;if(p.p.x<l)p.p.x=Math.min(l,p.p.x+dt*1.5)});
  K.pecas.forEach(function(p){if(p.e==='sai'&&lig){var fr=99;K.pecas.concat(W.cel3.pecas).forEach(function(q){if(q!==p&&(q.e==='sai'||q.e==='lin')&&q.p.x>p.p.x&&q.p.x<fr)fr=q.p.x});if(p.p.x<fr-1.25)p.p.x+=dt*1.5;if(!p.med2&&p.p.x>X+8.4){p.med2=1;lm.material.color.setHex(p.furo?0xff4a3d:0x35F08F);K.lt=t+1.2;som(p.furo?'no':'ok')}if(!p.furo&&p.p.x>X+11){p.e='foi';W.cel3.recebe(p)}else if(p.furo&&p.p.x>X+9.9){p.e='cai';p.v=0;var n=K.ref;p.x0=p.p.x;p.nx=X+9.9+(n%3-1)*.42;p.nz=ZE+2.5+(n%2-.5)*.6;p.ny=.16+Math.floor(n%12/6)*.2}}
   else if(p.e==='cai'){p.v+=dt;var a=Math.min(1,p.v/.7);p.p.set(p.x0+(p.nx-p.x0)*a,YE+(p.ny-YE)*a*a+.6*Math.sin(a*PI)*(1-a),ZE+(p.nz-ZE)*a);if(a>=1){p.e='fim';K.ref++;ru('cai',p.p.x,p.p.z);if(W.aoSair)W.aoSair(false)}}p.m.position.copy(p.p)});K.pecas=K.pecas.filter(function(p){return p.e!=='foi'});
  var vel=K.pecas.filter(function(p){return p.e==='fim'});if(vel.length>16){cena.remove(vel[0].m);K.pecas.splice(K.pecas.indexOf(vel[0]),1)}if(K.lt&&t>K.lt){lm.material.color.setHex(CE);K.lt=0}
  /* máquina */
  pt.position.x=X-2.5*abre;pt.position.z=-7.85-.12*(abre>.02?1:0);gr.forEach(function(m,j){m.rotation.y=(1-prende)*(j?-1.5:1.5);m.position.y=1.32+.1*(1-prende)});
  if(corte>=0){var h=Math.min(4,Math.floor(corte*5)),s=corte*5-h,an=h*PI*2/5+.3;fuso.position.set(X+.26*Math.cos(an),2.05-.42*Math.sin(s*PI),ZB+.26*Math.sin(an));fuso.rotation.y=t*30;mz.rotation.z+=dt*1.2}else{fuso.position.y+=(2.75-fuso.position.y)*Math.min(1,dt*5);fuso.rotation.y=0}
  /* esteira de cavaco */
  rip.forEach(function(m,j){if(lig&&K.bolo<=0)m.userData.u=((m.userData.u==null?j/6:m.userData.u)+dt*.25)%1;var w=m.userData.u==null?j/6:m.userData.u;w=w*1.8-.9;m.position.set(RX+w*Math.cos(RI)-.11*Math.sin(RI),.86+w*Math.sin(RI)+.11*Math.cos(RI),RZ);m.rotation.z=RI});
  bolo.visible=K.bolo>0;if(bolo.visible){bolo.scale.setScalar(.55+.55*K.bolo);bolo.position.set(BO.x-K.puxa*.3,BO.y+K.puxa*.42,BO.z+K.puxa*.25);bolo.rotation.z=K.puxa*.8+(lig?.05*Math.sin(t*30):0)}
  /* cavacos do berço, cabo e luz do sensor */
  ch.forEach(function(m,j){var o=m.userData;if(o.v>0){o.v-=dt;m.visible=o.v>0;m.position.x+=dt*1.6;m.position.y=o.o.y+1.2*Math.sin((.6-o.v)/.6*2.4);m.rotation.z+=dt*9}else{m.visible=!!K.chips[j];m.position.copy(o.o)}});
  ls.material.color.setHex(lig&&!K.cabo?0x35F08F:K.cabo?0x7a2a22:0x33435f);var p0=plg.position;fio.forEach(function(m,j){var u=j/8;m.position.set(p0.x+(X+.95-p0.x)*u,p0.y+(.45-p0.y)*u-.12*Math.sin(u*PI),p0.z+.2*(1-u)+(ZB+.35-p0.z)*u)});
  /* torre, chave, cadeado, portão */
  var cor=!lig?-1:K.modo!=='auto'?1:K.motivo&&K.motivo!=='falta'?0:2;K.cor=cor;tw.forEach(function(m,j){var on=j===cor&&(j!==0||t%.8<.5);m.material.color.setHex(on?m.userData.k:[0x5a2420,0x5c4c1e,0x1d4a33][j]);m.scale.setScalar(on?1.08:1)});
  ck.rotation.z+=((K.chave?0:PI/2)-ck.rotation.z)*Math.min(1,dt*14);c1.visible=!!K.travaEl;gp.rotation.y+=((K.travaEl?1.9:0)-gp.rotation.y)*Math.min(1,dt*5);cg.d=K.travaEl?0:9;bP.position.z=PZ+(K.pedeParar?.24:.28);
  var n=Math.floor(t*4);if(n!==ut){ut=n;g.fillStyle='#0B1F45';g.fillRect(0,0,512,300);g.textBaseline='middle';if(!lig){g.fillStyle='#8fa6c6';g.textAlign='center';g.font='700 44px Barlow,sans-serif';g.fillText('DESLIGADO',256,150)}else{g.font='700 30px Barlow,sans-serif';g.textAlign='left';[['Peça na entrada',ok.peca||!!Q.length],['Fixação da peça',ok.fix],['Esteira de cavaco',ok.cav],['Robô em home',!Q.length]].forEach(function(q,j){g.fillStyle=q[1]?'#35F08F':j===3||j===0?'#FFC83D':'#FF5A4D';g.beginPath();g.arc(46,46+j*52,15,0,7);g.fill();g.fillStyle='#fff';g.fillText(q[0],82,47+j*52)});var m=K.modo!=='auto'?(Q.length?'PARANDO':'PARADA'):!K.motivo?'PRODUZINDO':K.motivo==='falta'?'SEM PEÇA':'ESPERANDO';g.fillStyle=m==='PRODUZINDO'?'#17864f':m==='ESPERANDO'?'#C6281C':'#B07A00';g.fillRect(0,250,512,50);g.fillStyle='#fff';g.textAlign='center';g.fillText(m,256,276)}tt.needsUpdate=true}
 }};
})();
