/* Fábrica MecaTech, fim da linha: lavadora, mesa de medição, caminhão da expedição e oficina.
   Falhas próprias: filtro entupido (o jato perde pressão) e bico entupido (a peça sai suja). */
(function(){'use strict';
function ru(n,x,z){if(window.FABRICA)FABRICA.toca(n,x,z)}
var T=THREE,M=MOLDE,W=CIDADE,PI=Math.PI,S0={e:0};
var AZ=0x0068C9,CL=0x5CC3FF,LA=0xFF8A1F,NV=0x24406E,AM=0xFFC83D,BR=0xF9FBFE,CZ=0xB9C6D8,CE=0x7F93B3,VD=0x3FA66B,VM=0xE2483D,PR=0x0B1F45,MD=0xC98F54;
var ZE=-6,YE=1.08,LX=39.7,MX=48.6,CX=57.2,FX=41.35,FZ=-3.95;
var K=W.cel3={modo:'auto',chave:1,travaEl:0,pecas:[],mesa:[],ref:0,fora:0,n:0,filt:0,sac:0,bico:-1,bar:4,motivo:'',cor:2,giro:0,saiu:0};
W.monta3=function(k){var c=k.c,cx=k.cx,poe=k.poe,cena=k.cena,placa=k.placa,i;
 k.esteira(37,CX);
 /* ---- lavadora em túnel, com janela ---- */
 c.add('b',[5,.95,.12],CE,LX,.5,-4.7).add('b',[5,1.0,.12],AZ,LX,2.75,-4.7).add('b',[5,3.2,.12],CE,LX,1.65,-7.4).add('b',[5.1,.16,2.9],AZ,LX,3.3,-6.05).add('b',[5.1,.12,2.8],NV,LX,.07,-6.05);
 [-2.5,2.5].forEach(function(s){c.add('b',[.14,1.5,2.7],CE,LX+s,2.5,-6.05).add('b',[.14,1.0,.5],CE,LX+s,1.3,-4.95).add('b',[.14,1.0,.5],CE,LX+s,1.3,-7.15);for(var j=-3;j<=3;j++)c.add('b',[.03,.42,.2],CL,LX+s*1.03,1.62,ZE+j*.23,S0)});
 [-2.42,-.85,.85,2.42].forEach(function(s){c.add('b',[.12,1.35,.14],NV,LX+s,1.6,-4.7)});var vd=poe(new T.Mesh(new T.PlaneGeometry(4.8,1.3),new T.MeshBasicMaterial({color:0xBFE9FF,transparent:true,opacity:.22,depthWrite:false})),LX,1.62,-4.66);vd.renderOrder=3;
 k.col(LX,4.5,-6,5.2,9,2.8);poe(placa('LAVADORA','','#fff',2.6,.5,'#0B1F45'),LX-1,2.98,-4.62);poe(placa('FIM DA LINHA',' lavar, medir e enviar','#E8730C',8,.95),46.5,5.9,-12.35);
 c.add('c',[.07,.07,4.4,10],CL,LX-.3,2.5,-4.55,{z:PI/2});var bx=[-1.9,-1.05,-.2,.65].map(function(s){c.add('c',[.05,.05,.3,8],CL,LX+s,2.5,-4.75,{x:PI/2});return poe(M.novo().add('c',[.15,.15,.16,6],AM,0,0,0,{x:PI/2,e:.018}).add('b',[.2,.04,.03],PR,0,0,.09,S0).fim(),LX+s,2.5,-4.42)});
 var NG=16,jato=new T.InstancedMesh(new T.IcosahedronGeometry(.04,0),new T.MeshBasicMaterial({color:0x37B6FF}),NG*4),mm=new T.Matrix4(),zero=new T.Matrix4().makeScale(0,0,0);jato.frustumCulled=false;cena.add(jato);
 /* manômetro e filtro */
 c.add('c',[.3,.3,.1,24],BR,FX,2.62,-4.58,{x:PI/2});for(i=0;i<7;i++){var a=PI*1.25-i*PI*1.5/6;c.add('b',[.03,.07,.02],i<3?VM:VD,FX+.22*Math.cos(a),2.62+.22*Math.sin(a),-4.52,{z:a-PI/2,e:0})}var ag=poe(M.novo().add('b',[.03,.2,.02],VM,0,.08,0,S0).add('c',[.04,.04,.03,10],PR,0,0,0,{x:PI/2,e:0}).fim(false),FX,2.62,-4.5);
 c.add('c',[.33,.33,.95,20],CZ,FX,.78,FZ).add('t',[.33,.035,24],NV,FX,1.24,FZ,{x:PI/2}).add('c',[.08,.08,.5,10],CL,FX,.6,FZ-.45,{x:PI/2}).add('c',[.29,.29,.03,20],PR,FX,1.245,FZ,S0);k.col(FX,4.5,FZ,.7,9,.7,false);poe(placa('FILTRO','','#fff',.62,.17,'#0B1F45',1),FX,.8,FZ+.345);
 var tp=poe(M.novo().add('c',[.35,.35,.12,20],VM,0,0,0).add('b',[.56,.1,.1],PR,0,.1,0,{e:.012}).add('b',[.1,.1,.56],PR,0,.1,0,{e:.012}).fim(),FX,1.33,FZ);
 var ces=M.novo();ces.add('c',[.25,.2,.72,16],CE,0,0,0).add('t',[.25,.03,20],AM,0,.36,0,{x:PI/2}).add('t',[.12,.022,12,PI],AM,0,.38,0);for(i=0;i<8;i++)ces.add('b',[.02,.6,.02],PR,.235*Math.cos(i*PI/4),0,.235*Math.sin(i*PI/4),S0);ces=ces.fim();poe(ces,FX,.85,FZ);
 var lod=[];for(i=0;i<10;i++){var q=M.novo().add('s',[.075,0],i%2?0x7a5a33:0xA9B4C4,0,0,0,{e:.008}).fim(false);ces.add(q);q.position.set(.23*Math.cos(i*.63+1),-.25+(i%4)*.16,.23*Math.sin(i*.63+1));lod.push(q)}
 /* câmera da saída, caixa das sujas e torre */
 cx(1.0,.2,1.7,NV,43.4,2.3,ZE);[-.75,.75].forEach(function(z){c.add('b',[.2,1.2,.16],NV,43.4,1.7,ZE+z)});c.add('c',[.2,.26,.4],PR,43.4,2.05,ZE);var lm=poe(new T.Mesh(new T.SphereGeometry(.18,14,10),k.luz(CE)),43.4,2.55,ZE);k.caixa(44.9,-3.5,AM,'RELAVAR','#B07A00');
 c.add('c',[.06,.06,.6],CE,42,3.6,-5);var tw=[VM,AM,VD].map(function(q,n){var m=poe(new T.Mesh(new T.CylinderGeometry(.2,.2,.32,16),k.luz(q)),42,4.75-n*.34,-5);m.userData.k=q;return m});
 /* ---- mesa de medição ---- */
 cx(2.8,.1,1.2,MD,MX,.95,-3.4);k.col(MX,4.5,-3.4,2.8,9,1.2,false);[-1.25,1.25].forEach(function(s){[-.45,.45].forEach(function(z){c.add('b',[.1,.9,.1],NV,MX+s,.45,-3.4+z)})});c.add('b',[2.9,.9,.08],PR,MX,2.35,-3.95,S0);[-1.35,1.35].forEach(function(s){c.add('b',[.08,1.9,.08],NV,MX+s,1.85,-3.95)});poe(placa('MEDIÇÃO ','84,00 mm','#0068C9',2.8,.8,0,1),MX,2.35,-3.9);
 W.gente.lia=W.pessoa(VD,BR);W.gente.lia.position.set(51.2,.05,-2.6);cena.add(W.gente.lia);k.col(51.2,.9,-2.6,.6,1.8,.5,false);
 /* ---- caminhão ---- */
 var cam=new T.Group();cena.add(cam);cam.position.set(57,0,ZE);var m=M.novo();m.add('b',[5.6,.16,2.5],NV,2.8,.92,0).add('b',[5.6,2.7,.12],BR,2.8,2.3,1.2).add('b',[5.6,2.7,.12],BR,2.8,2.3,-1.2).add('b',[5.6,.12,2.5],BR,2.8,3.66,0).add('b',[.12,2.7,2.3],PR,5.5,2.3,0).add('b',[.14,2.8,.14],LA,0,2.3,1.2).add('b',[.14,2.8,.14],LA,0,2.3,-1.2).add('b',[.14,.14,2.5],LA,0,3.68,0);
 m.add('r',[1.9,2.2,2.4,.2],AZ,6.7,1.75,0).add('b',[.1,.8,2],0xA9DBF7,7.66,2.1,0,{e:.015}).add('b',[.8,.7,.06],0xA9DBF7,6.9,2.15,1.21,{e:.015}).add('b',[.3,.35,2.4],LA,7.6,.8,0);[1.2,2.2,6.6].forEach(function(x){[-1,1].forEach(function(z){m.add('c',[.5,.5,.35,20],0x26324a,x,.5,z*1.02,{x:PI/2}).add('c',[.22,.22,.37,14],CZ,x,.5,z*1.03,{x:PI/2})})});cam.add(m.fim());
 var pl=placa('Fábrica ','MecaTech','#E8730C',4.6,1.1);pl.position.set(2.8,2.45,1.275);cam.add(pl);k.col(60.9,4.5,ZE,7.8,9,2.6);
 var ec=document.createElement('canvas');ec.width=512;ec.height=128;var eg=ec.getContext('2d'),et=new T.CanvasTexture(ec),eu=-1;poe(new T.Mesh(new T.PlaneGeometry(4,1),new T.MeshBasicMaterial({map:et})),55.93,5.2,ZE,-PI/2);
 /* ---- painel ---- */
 var PX=36.2,PZ=-2.05;cx(1.9,2.5,.45,BR,PX,1.35,PZ);c.add('b',[1.6,.95,.05],PR,PX,2.0,PZ+.24,{e:.015});var tc=document.createElement('canvas');tc.width=512;tc.height=300;var g=tc.getContext('2d'),tt=new T.CanvasTexture(tc);poe(new T.Mesh(new T.PlaneGeometry(1.52,.89),new T.MeshBasicMaterial({map:tt})),PX,2.0,PZ+.272);
 var bP=poe(M.novo().add('c',[.13,.13,.1,20],AM,0,0,0,{x:PI/2}).fim(),PX-.6,1.2,PZ+.28),bG=poe(M.novo().add('c',[.13,.13,.1,20],VD,0,0,0,{x:PI/2}).fim(),PX-.18,1.2,PZ+.28);
 c.add('c',[.27,.27,.05,24],AM,PX+.5,1.12,PZ+.25,{x:PI/2}).add('b',[.2,.2,.08],CZ,PX+.5,.7,PZ+.28).add('c',[.045,.045,.1,12],PR,PX+.5,.72,PZ+.3,{x:PI/2,e:0});var ck=poe(M.novo().add('b',[.12,.46,.12],VM,0,0,0).fim(),PX+.5,1.12,PZ+.34);poe(W.marca(.92),PX-.34,.62,PZ+.236);k.rot('PARAR',PX-.6,.98,PZ+.24);k.rot('PARTIR',PX-.18,.98,PZ+.24);k.rot('GERAL',PX+.5,1.5,PZ+.24);var c1=k.cad();poe(c1,PX+.5,.7,PZ+.4);
 /* ---- máquina de café ---- */
 var QX=16,QZ=5.7;cx(1.5,2.3,.9,VM,QX,1.15,QZ);c.add('b',[1.56,.14,.96],NV,QX,2.34,QZ).add('b',[1.56,.12,.96],NV,QX,.06,QZ).add('b',[.86,.8,.06],PR,QX-.12,1.3,QZ-.45,S0).add('b',[.86,.08,.4],CZ,QX-.12,.94,QZ-.56).add('b',[.24,.16,.2],CZ,QX-.12,1.6,QZ-.52).add('b',[.09,.1,.09],PR,QX-.12,1.5,QZ-.55,{e:.008});var pf=placa('CAFÉ ','DO MANUTENTOR','#FFC83D',1.36,.34,'#0B1F45');poe(pf,QX,2.05,QZ-.47,PI);poe(W.marca(1.2,1),QX,.5,QZ-.456,PI);poe(W.logo(.15),QX-.12,1.13,QZ-.77,PI);[-1,1].forEach(function(s){poe(W.marca(.8,1),QX+s*.756,1.3,QZ,s*PI/2)});
 var bq=poe(M.novo().add('c',[.12,.12,.08,20],VD,0,0,0,{x:PI/2}).fim(),QX-.6,1.36,QZ-.5),cop=new T.Group();cop.add(M.novo().add('c',[.15,.11,.26,18],BR,0,.13,0,{e:.014}).add('t',[.075,.02,12],BR,-.17,.14,0,{e:.012}).fim());var caf=new T.Mesh(new T.CircleGeometry(1,20),k.luz(0x5a3216));caf.rotation.x=-PI/2;cop.add(caf);poe(cop,QX-.12,.98,QZ-.6);
 var cg0=poe(new T.Mesh(new T.CylinderGeometry(.018,.018,1,8),k.luz(0x5a3216)),QX-.12,1.2,QZ-.6),vap=[0,1,2].map(function(){return poe(new T.Mesh(new T.IcosahedronGeometry(.045,1),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.6})),QX-.12,1.4,QZ-.6)});
 c.add('c',[.5,.5,.06,22],MD,QX+1.9,1.05,QZ-.3).add('c',[.06,.08,1.05,10],NV,QX+1.9,.52,QZ-.3).add('c',[.09,.07,.16,14],BR,QX+1.75,1.16,QZ-.35).add('c',[.09,.07,.16,14],AM,QX+2.1,1.16,QZ-.2);k.col(QX+1.9,.6,QZ-.3,.8,1.2,.8,false);
 K.cafe=0;K.serve=0;
 /* ---- pontos do dedo e câmeras ---- */
 var L=W.lugar;L.painel3={cam:[PX,1.5,PZ+2.7],ve:[PX,1.4,PZ]};L.cafe={cam:[QX-.1,2.15,QZ-2.5],ve:[QX-.1,1.35,QZ-.5]};L.bico={cam:[LX-.6,2.3,-1.6],ve:[LX-.6,2.0,-4.7]};L.filtro={cam:[FX+.25,2.45,-1.7],ve:[FX,1.5,FZ]};
 var v0=new T.Vector3(),a0=W.ponto;W.ponto=function(n,j){if(n==='parar3')return v0.copy(bP.position);if(n==='partir3')return v0.copy(bG.position);if(n==='geral3')return v0.copy(ck.position);if(n==='cad13')return v0.set(PX+.5,.62,PZ+.4);if(n==='bico')return v0.copy(bx[j].position);if(n==='bcafe')return v0.copy(bq.position);if(n==='caneca')return v0.set(QX-.12,1.14,QZ-.6);if(n==='tampa')return v0.set(FX,1.4,FZ);if(n==='cesto')return v0.copy(ces.position);return a0(n,j)};
 var g0=W.gira;W.gira=function(n,a,j){if(n==='bico')bx[j].rotation.z+=a;else if(n==='tampa')tp.rotation.y+=a;else g0(n,a,j)};
 /* ---- peças ---- */
 var m2=W.peca(2);function suja(){var h=W.peca(2),b=M.novo();for(var j=0;j<9;j++){var a=j*2.4,r=.13+.028*j;b.add('s',[.05+.012*(j%3),0],0x7a5227,r*Math.cos(a),.31,r*Math.sin(a),{e:0,y:j})}for(j=0;j<5;j++)b.add('b',[.02,.09,.13],0x7a5227,.42*Math.cos(j*1.2),.24,.42*Math.sin(j*1.2),{e:0,y:-j*1.2});h.add(b.fim(false));return h}W.suja=suja;var ms=suja();
 function troca(p,v){cena.remove(p.m);p.m=v.clone();p.m.position.copy(p.p);cena.add(p.m)}
 K.medida=function(){var seco=W.baixo('gui')<.25;return 84+(seco||Math.random()<.08?(.08+Math.random()*.07)*(seco||Math.random()<.5?1:-1):Math.random()*.08-.04)};
 K.recebe=function(p){p.e='lin';if(p.mm==null)p.mm=K.medida();K.pecas.push(p)};
 K.zera=function(){K.pecas.forEach(function(p){cena.remove(p.m)});K.pecas=[];K.mesa=[];K.ref=K.fora=K.n=0;K.filt=0;K.sac=0;K.bico=-1;K.saiu=0;cam.position.x=57;cam.userData.v=0;[54.6,46.2].forEach(function(x){var p={p:new T.Vector3(x,YE,ZE),e:'lin',m:m2.clone(),lav:1,am:1,vis:1,mm:84};cena.add(p.m);K.pecas.push(p)})};K.zera();
 K.decide=function(ok){var p=K.mesa.shift(),bom=Math.abs(p.mm-84)<=.055;if(ok){p.e='volta';p.v=0;p.x0=p.p.x;p.z0=p.p.z}else{K.ref++;cena.remove(p.m);K.pecas.splice(K.pecas.indexOf(p),1)}return bom};
 var ut=-1;
 W.roda3=function(t,dt,som){var lig=K.chave&&!K.travaEl,C1=W.cel;K.motivo='';
  K.bar+=((lig?(K.filt>0?1.5:4):0)-K.bar)*Math.min(1,dt*(lig?1:1.6));
  if(K.modo==='auto'){if(!lig)K.modo='parada';else if(K.bar<2.6)K.motivo=K.filt>0?'jato':'falta';if(K.pedeParar){K.pedeParar=0;K.modo='parada'}}
  var anda=lig&&K.modo==='auto'&&!K.motivo;K.anda=anda;K.produz=false;if(W.turnoOn&&(K.modo!=='auto'||K.motivo==='jato'))C1.parado+=dt;
  var f=K.pecas.filter(function(p){return p.e==='lin'}).sort(function(a,b){return b.p.x-a.p.x});
  f.forEach(function(p,j){if(!anda)return;var l=j?f[j-1].p.x-1.2:99;if(p.p.x<l)p.p.x=Math.min(l,p.p.x+dt*1.7);var x=p.p.x;
   if(!p.lav&&x>LX){p.lav=1;p.sujo=K.bico>=0;troca(p,p.sujo?ms:m2)}
   if(!p.vis&&x>43.4){p.vis=1;lm.material.color.setHex(p.sujo?0xff4a3d:0x35F08F);K.lt=t+1.2;if(p.sujo)som('no')}
   if(p.sujo&&x>44.9){p.e='suja';p.v=0;p.x0=x;p.z0=ZE;p.i=K.ref}
   else if(!p.am&&x>MX){p.am=1;if(K.n++%3===0&&K.mesa.length<3){p.e='mesa';p.v=0;p.x0=x;p.z0=ZE;p.i=K.mesa.length;K.mesa.push(p)}}
   if(x>58.6){p.e='fim';cena.remove(p.m);K.pecas.splice(K.pecas.indexOf(p),1);C1.boas++;if(Math.abs(p.mm-84)>.055)K.fora++;ru('cai',58,ZE);if(W.aoSair)W.aoSair(true)}});
  K.pecas.slice().forEach(function(p){if(p.e==='suja'||p.e==='mesa'||p.e==='volta'){p.v=Math.min(1,p.v+dt/.7);var a=p.v,nx,nz,ny;if(p.e==='suja'){nx=44.9+(p.i%3-1)*.42;nz=-3.5+(p.i%2-.5)*.6;ny=.16+Math.floor(p.i%12/6)*.2}else if(p.e==='mesa'){nx=MX-.9+K.mesa.indexOf(p)*.9;nz=-3.4;ny=1.0}else{nx=50.4;nz=ZE;ny=YE}
    p.p.set(p.x0+(nx-p.x0)*a,YE+(ny-YE)*a*a+.5*Math.sin(a*PI),p.z0+(nz-p.z0)*a);if(a>=1&&p.e==='suja'){p.e='parou';K.ref++;ru('cai',44.9,-3.5);if(W.aoSair)W.aoSair(false)}else if(a>=1&&p.e==='volta')p.e='lin'}p.m.position.copy(p.p)});
  var vel=K.pecas.filter(function(p){return p.e==='parou'});if(vel.length>10){cena.remove(vel[0].m);K.pecas.splice(K.pecas.indexOf(vel[0]),1)}if(K.lt&&t>K.lt){lm.material.color.setHex(CE);K.lt=0}
  /* jatos */
  var fo=Math.min(1,K.bar/4),liga=lig&&K.bar>.4;K.agua=liga?fo:0;for(var b=0;b<4;b++)for(var j=0;j<NG;j++){if(!liga||b===K.bico){jato.setMatrixAt(b*NG+j,zero);continue}var u=(t*2.6+j/NG+b*.13)%1,s=.6+.6*u;mm.makeScale(s,s*1.8,s);mm.setPosition(bx[b].position.x+Math.sin(j*2.4)*.34*u*fo,2.25-(.95*u*u+.05*u),-5.0-u*(1.1+Math.cos(j*1.9)*.4)*fo);jato.setMatrixAt(b*NG+j,mm)}jato.instanceMatrix.needsUpdate=true;
  ag.rotation.z=PI*.75-Math.min(6,K.bar+(lig?.05*Math.sin(t*20):0))/6*PI*1.5;
  /* filtro: 1 fechado sujo, .75 aberto, .5 cesto fora, .25 limpo, .1 de volta */
  var F=K.filt,ab=F>0&&F<.8,al=ab?(F>.6?0:F>.15?1.05:0):0;tp.position.x+=((ab?FX+.85:FX)-tp.position.x)*Math.min(1,dt*8);tp.position.y+=((ab?1.12:1.33)-tp.position.y)*Math.min(1,dt*8);if(!K.puxando)ces.position.y+=(.85+al-ces.position.y)*Math.min(1,dt*9);ces.visible=ab;lod.forEach(function(m,j){m.visible=F>.3&&K.sac<(j+1)/10});
  /* torre, chave, cadeado, tela */
  var cor=!lig?-1:K.modo!=='auto'?1:K.motivo==='jato'?0:2;K.cor=cor;tw.forEach(function(m,j){var on=j===cor&&(j!==0||t%.8<.5);m.material.color.setHex(on?m.userData.k:[0x5a2420,0x5c4c1e,0x1d4a33][j]);m.scale.setScalar(on?1.08:1)});
  ck.rotation.z+=((K.chave?0:PI/2)-ck.rotation.z)*Math.min(1,dt*14);c1.visible=!!K.travaEl;
  var n=Math.floor(t*4);if(n!==ut){ut=n;g.fillStyle='#0B1F45';g.fillRect(0,0,512,300);g.textBaseline='middle';if(!lig){g.fillStyle='#8fa6c6';g.textAlign='center';g.font='700 44px Barlow,sans-serif';g.fillText('DESLIGADO',256,150)}else{g.font='700 30px Barlow,sans-serif';g.textAlign='left';[['Pressão do jato',K.bar>2.6],['Esteira da linha',anda],['Mesa de medição '+K.mesa.length+'/3',K.mesa.length<1],['Caminhão',!K.saiu]].forEach(function(q,j){g.fillStyle=q[1]?'#35F08F':j===2?'#FFC83D':'#FF5A4D';g.beginPath();g.arc(46,46+j*52,15,0,7);g.fill();g.fillStyle='#fff';g.fillText(q[0],82,47+j*52)});var tx=K.modo!=='auto'?'PARADA':K.motivo?'ESPERANDO':'PRODUZINDO';g.fillStyle=tx==='PRODUZINDO'?'#17864f':tx==='ESPERANDO'?'#C6281C':'#B07A00';g.fillRect(0,250,512,50);g.fillStyle='#fff';g.textAlign='center';g.fillText(tx,256,276)}tt.needsUpdate=true}
  var bo=Math.min(10,C1.boas);if(bo!==eu){eu=bo;eg.fillStyle='#0B1F45';eg.fillRect(0,0,512,128);eg.fillStyle='#fff';eg.textAlign='center';eg.textBaseline='middle';eg.font='700 56px Barlow,sans-serif';eg.fillText('EXPEDIÇÃO  '+bo+'/10',256,66);et.needsUpdate=true}
  /* café */
  var cn=Math.min(1,K.cafe);caf.visible=cn>.02;caf.scale.setScalar(.105+.035*cn);caf.position.y=.03+.215*cn;cg0.visible=!!K.serve;if(K.serve){var tp0=1.45,ba=1.01+.215*cn;cg0.scale.y=tp0-ba;cg0.position.y=(tp0+ba)/2}bq.position.z=QZ-(K.serve?.47:.5);vap.forEach(function(m,j){m.visible=cn>.3;var u=(t*.5+j/3)%1;m.position.y=1.26+u*.4;m.position.x=QX-.12+.05*Math.sin(t*2+j*2);m.material.opacity=.55*(1-u);m.scale.setScalar(.6+u)});
  /* caminhão vai embora no fim do turno */
  if(K.saiu){cam.userData.v=(cam.userData.v||0)+dt*2.2;cam.position.x=Math.min(110,cam.position.x+cam.userData.v*dt)}
 }};
})();
