/* Pistola de ar: pontos com carretel, mangueira que segue o Pino e o jato que limpa sensor e berço. */
(function(){'use strict';
var T=THREE,W=window.CIDADE,M=MOLDE,V=T.Vector3,PI=Math.PI,NV=0x0B1F45,AZ=0x0068C9,LA=0xFF8A1F,AM=0xFFC83D,CZ=0xD5DDE8,CE=0x8FA0BA,PR=0x24324f,CL=0x9BE3FF,S0={e:0};
var K=W.cel;K.pist=0;K.sopro=0;
/* pistola apontando para +z, com o bico protegido */
function modelo(){var g=new T.Group();g.add(M.novo().add('r',[.12,.15,.3,.04],LA,0,.02,.02,{e:.014}).add('r',[.1,.27,.12,.035],LA,0,-.15,-.05,{x:.22,e:.014}).add('b',[.03,.13,.03],AM,0,-.09,.075,{x:-.2,e:.01}).add('c',[.026,.034,.26,12],CZ,0,.05,.28,{x:PI/2,e:.01}).add('c',[.085,.085,.02,18],AM,0,.05,.31,{x:PI/2,e:.01}).add('c',[.016,.02,.07,10],NV,0,.05,.43,{x:PI/2,e:.006}).add('c',[.035,.035,.08,10],NV,0,-.31,-.085,{x:.22,e:.008}).fim(false));
 [-1,1].forEach(function(s){var l=W.logo(.1);l.position.set(s*.078,.025,.02);l.rotation.y=s*PI/2;g.add(l)});var a=new T.Object3D(),b=new T.Object3D();a.position.set(0,-.35,-.095);b.position.set(0,.05,.47);g.add(a,b);g.userData={cabo:a,bico:b};return g}
/* mangueira: um tubo só, com contorno, que muda de forma a cada quadro */
var N=44,LD=7;function tubo(r,cor){var n=N*LD,ix=[],i,j;for(i=0;i<N-1;i++)for(j=0;j<LD;j++){var a=i*LD+j,b=i*LD+(j+1)%LD;ix.push(a,b,a+LD,b,b+LD,a+LD)}
 function m(mat,rr){var g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));g.setIndex(ix);var o=new T.Mesh(g,mat);o.frustumCulled=false;o.userData.r=rr;return o}
 var G=new T.Group();G.add(m(new T.MeshBasicMaterial({color:cor,side:T.DoubleSide}),r),m(new T.MeshBasicMaterial({color:NV,side:T.BackSide}),r+.02));G.visible=false;return G}
var p=new V(),tg=new V(),u=new V(),w=new V(),up=new V(0,1,0);
function dobra(G,pts){var c=new T.CatmullRomCurve3(pts,false,'centripetal'),P=[],i,j;for(i=0;i<N;i++){P.push(c.getPoint(i/(N-1)));P[i].y=Math.max(.085,P[i].y)}G.children.forEach(function(o){var a=o.geometry.attributes.position,r=o.userData.r;for(i=0;i<N;i++){tg.copy(P[Math.min(N-1,i+1)]).sub(P[Math.max(0,i-1)]).normalize();u.crossVectors(Math.abs(tg.y)>.95?p.set(1,0,0):up,tg).normalize();w.crossVectors(tg,u);for(j=0;j<LD;j++){var an=j/LD*2*PI,x=Math.cos(an)*r,y=Math.sin(an)*r;a.setXYZ(i*LD+j,P[i].x+u.x*x+w.x*y,Math.max(.02,P[i].y+u.y*x+w.y*y),P[i].z+u.z*x+w.z*y)}}a.needsUpdate=true})}
/* ---- pontos de ar, na frente de cada célula ---- */
var PA=[],G,mao,perto,cena,oculos;
W.montaAr=function(k){cena=k.cena;var c=k.c;[[-3.5,0],[W.X2-3.5,W.X2]].forEach(function(q,i){var x=q[0],z=-2.3;
 c.add('c',[.07,.08,2.5,12],CE,x,1.25,z).add('b',[.5,.08,.42],PR,x,.05,z).add('r',[.92,.92,.08,.12],0xffffff,x,1.5,z+.1).add('c',[.045,.045,1,10],0x5CC3FF,x-.62,2.0,z,{e:.012}).add('c',[.045,.045,.6,10],0x5CC3FF,x-.33,1.5,z,{z:PI/2,e:.012}).add('b',[.12,.06,.16],AM,x+.62,1.25,z+.16).add('b',[.34,.06,.06],CE,x+.42,1.25,z+.1);
 var pl=k.placa('PISTOLA ','DE AR','#0068C9',1.6,.34);k.poe(pl,x,2.42,z+.1);c.add('b',[1.68,.42,.08],0xffffff,x,2.42,z+.05);
 var r=M.novo().add('c',[.36,.36,.06,26],AZ,0,0,0,{x:PI/2}).add('c',[.36,.36,.06,26],AZ,0,0,.24,{x:PI/2}).add('c',[.09,.09,.32,14],AM,0,0,.13,{x:PI/2});for(var j=0;j<4;j++)r.add('t',[.27,.032,26],0x1E9BFF,0,0,.05+j*.05,{e:.012});for(j=0;j<3;j++)r.add('b',[.62,.05,.03],CZ,0,0,.28,{z:j*PI/3,e:.008});r=r.fim(false);k.poe(r,x,1.5,z+.16);
 var g=modelo();g.position.set(x+.62,1.42,z+.2);g.rotation.set(.1,.5,0);cena.add(g);k.col(x,1.2,z+.05,1.1,2.4,.5,false);
 PA.push({x:x,z:z,cx:q[1],rolo:r,g:g,s:new V(x+.2,1.22,z+.34)})});
 G=tubo(.046,0x1E9BFF);cena.add(G);mao=modelo();perto=modelo();perto.scale.setScalar(.62);perto.traverse(function(o){o.castShadow=o.receiveShadow=false})};
W.pontosAr=PA;
/* ---- jato ---- */
var jato=[],cisco=[];function criaJato(){var g=new T.BoxGeometry(.02,.02,.2),b=new T.IcosahedronGeometry(.03,0);for(var i=0;i<20;i++){var m=new T.Mesh(i<14?g:b,new T.MeshBasicMaterial({color:i<14?0xffffff:0xE8F7FF,transparent:true,opacity:.85}));m.visible=false;m.userData.u=i/14;cena.add(m);jato.push(m)}var cg=new T.CylinderGeometry(.11,.016,1,16,1,true);cg.translate(0,.5,0);cg.rotateX(PI/2);cone=new T.Mesh(cg,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.34,side:T.DoubleSide,depthWrite:false}));cone.visible=false;cena.add(cone)}var cone=null;
var tr=null,ult=0,H=new V(),A=new V(),B=new V(),gira=0;
var P=W.pist={
 pega:function(i,J,pos){K.pist=i;P.J=J;var q=PA[i-1];q.g.visible=false;mao.position.set(0,-.5,.05);mao.rotation.set(PI/2,0,0);J.userData.bD.add(mao);G.visible=true;tr=new V(pos.x,.05,pos.z);
  if(!oculos){oculos=M.novo().add('r',[.7,.05,.05,.02],LA,0,.17,0,{e:.012}).add('r',[.7,.05,.05,.02],LA,0,-.15,0,{e:.012}).add('r',[.05,.34,.05,.02],LA,-.35,.01,0,{e:.012}).add('r',[.05,.34,.05,.02],LA,.35,.01,0,{e:.012}).fim(false);var l=new T.Mesh(new T.PlaneGeometry(.68,.3),new T.MeshBasicMaterial({color:CL,transparent:true,opacity:.34}));l.position.z=.005;oculos.add(l);oculos.position.set(0,.33,.3);J.userData.cab.add(oculos)}oculos.visible=true},
 guarda:function(){if(!K.pist)return;PA[K.pist-1].g.visible=true;if(mao.parent)mao.parent.remove(mao);if(perto.parent)perto.parent.remove(perto);G.visible=false;if(oculos)oculos.visible=false;K.pist=0;K.sopro=0;if(cone)cone.visible=false;jato.forEach(function(m){m.visible=false})},
 /* comprimento do caminho da mangueira até o Pino, passando pelo portão */
 longe:function(pos){var q=PA[K.pist-1],d=pos.z<-2.7;return d?Math.hypot(q.cx-q.x,.6)+Math.hypot(pos.x-q.cx,pos.z+2.7):Math.hypot(pos.x-q.x,pos.z-q.z)},
 quadro:function(dt,pos,rot,cam,foco,alvo){if(!K.pist)return;var q=PA[K.pist-1],d;
  /* ponta que se arrasta no chão atrás dele */
  d=Math.hypot(pos.x-tr.x,pos.z-tr.z);if(d>.95){var f=(d-.95)/d;tr.x+=(pos.x-tr.x)*f;tr.z+=(pos.z-tr.z)*f}var L=P.longe(pos);gira+=((L*1.6)-gira)*Math.min(1,dt*6);q.rolo.rotation.z=-gira;
  if(foco){if(perto.parent!==cam)cam.add(perto);mao.visible=false;G.visible=perto.visible=K.arFoco!==false;var e=cam.aspect<1;A.set(e?.15:.42,e?-.3:-.34,-.98);if(alvo){B.copy(alvo).project(cam);A.x+=Math.max(-1,Math.min(1,B.x))*(e?.1:.25);A.y+=Math.max(-1,Math.min(1,B.y))*.08}perto.position.lerp(A,Math.min(1,dt*10));cam.updateMatrixWorld();if(alvo){H.lerp(alvo,Math.min(1,dt*16));perto.lookAt(H)}if(K.sopro)perto.position.z=-.98+.006*Math.sin(performance.now()*.09);perto.updateMatrixWorld(true);
   perto.userData.cabo.getWorldPosition(A);dobra(G,[A.clone(),cam.localToWorld(B.set(e?.24:.6,-.62,-.86)).clone(),cam.localToWorld(B.set(e?.3:.72,-1.25,-.7)).clone()]);G.scale.setScalar(1)}
  else{if(perto.parent)perto.parent.remove(perto);mao.visible=G.visible=true;P.J.updateMatrixWorld(true);mao.userData.cabo.getWorldPosition(A);var pts=[q.s.clone(),new V(q.x+.32,.5,q.z+.62),new V(q.x+.5,.06,q.z+.85)];if(pos.z<-2.7){var gx=q.cx+Math.max(-.6,Math.min(.6,(pos.x-q.cx)*.4)),mx=(q.x+.5+gx)/2;pts.push(new V(mx,.06,-1.62));pts.push(new V(gx-.25,.06,-2.1));pts.push(new V(gx,.06,-3.1))}else{var ax=(q.x+.5+tr.x)/2,az=(q.z+.85+tr.z)/2;if(Math.hypot(tr.x-q.x-.5,tr.z-q.z-.85)>1.2)pts.push(new V(ax+.18*Math.sin(tr.z*1.3),.06,Math.max(-1.75,az+.18*Math.sin(tr.x*1.3))))}
   if(Math.hypot(pts[pts.length-1].x-tr.x,pts[pts.length-1].z-tr.z)>.25)pts.push(new V(tr.x,.06,tr.z));pts.push(new V((tr.x*.4+A.x*.6),Math.max(.12,A.y*.35),(tr.z*.4+A.z*.6)));pts.push(A.clone());dobra(G,pts)}
  /* jato */
  if(!jato.length)criaJato();var on=K.sopro&&foco&&alvo;if(on){perto.userData.bico.getWorldPosition(A);d=A.distanceTo(H);cone.position.copy(A);cone.lookAt(H);cone.scale.set(1+.08*Math.sin(gira+performance.now()*.05),1,d)}cone.visible=!!on;jato.forEach(function(m,i){m.visible=!!on;if(!on)return;var o=m.userData;if(i<14){o.u=(o.u+dt*4.5)%1;m.position.copy(A).lerp(H,o.u);var s=.05*o.u;m.position.x+=Math.sin(i*2.4)*s;m.position.y+=Math.cos(i*3.1)*s;m.lookAt(H);m.scale.setScalar(.5+o.u);m.material.opacity=.9-.45*o.u}else{o.v=((o.v||i/6)+dt*2.4)%1;var an=i*1.05;m.position.copy(H).addScaledVector(p.set(Math.cos(an),Math.sin(an),.25).applyQuaternion(cam.quaternion),.05+.2*o.v);m.scale.setScalar(.7+1.5*o.v);m.material.opacity=.6*(1-o.v)}});
  /* sujeira voando */
  for(var i=cisco.length-1;i>=0;i--){var m=cisco[i],o=m.userData;o.t+=dt;o.v.y-=5*dt;m.position.addScaledVector(o.v,dt);m.rotation.x+=dt*12;m.rotation.z+=dt*9;if(o.t>.9){cena.remove(m);m.material.dispose();cisco.splice(i,1)}}},
 solta:function(o,cam,cor){var m=new T.Mesh(gc,new T.MeshBasicMaterial({color:cor}));m.position.copy(o);m.userData={t:0,v:new V((Math.random()-.5)*1.8,.6+Math.random()*1.4,-1.2-Math.random()).applyQuaternion(cam.quaternion)};cena.add(m);cisco.push(m)}};
var gc=new T.BoxGeometry(.045,.018,.03);
})();
