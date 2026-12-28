/* Parque das Invenções: as quatro atrações. Cada uma: entra, sai, baixa/move/solta (coordenadas do painel), quadro(dt). */
(function(){'use strict';
var T=THREE,M=MOLDE,W=PARQUE,PI=Math.PI,K=COR,E0={e:0},S=W.S;
function lim(v,a,b){return Math.max(a,Math.min(b,v))}
function some(o){o.traverse(function(q){if(q.isMesh){var i=M.tracos.indexOf(q);if(i>=0)M.tracos.splice(i,1);if(q.geometry)q.geometry.dispose()}});if(o.parent)o.parent.remove(o)}W.some=some;
function quadroP(w,h,cor,fundo){/* painel de madeira com pés */var m=M.novo().add('r',[w+.7,h+.7,.3,.25],cor,0,h/2,-.42).add('b',[.3,1.2,.5],K.NV,-w/2+.6,-.75,-.42).add('b',[.3,1.2,.5],K.NV,w/2-.6,-.75,-.42);var g=m.fim(),f=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshLambertMaterial({color:fundo}));f.position.set(0,h/2,-.262);f.receiveShadow=true;g.add(f);
 var P=[],i,j;for(i=0;i<=w*2;i++)for(j=0;j<=h*2;j++)P.push(-w/2+i/2,j/2,-.25);var q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));g.add(new T.Points(q,new T.PointsMaterial({color:K.AZ,size:.05,transparent:true,opacity:.35})));return g}
W.junta=function(cena){S=W.S;
/* ================= MÁQUINA MALUCA ================= */
var MQ=(function(){var w=8,h=6.4,A={id:'maquina',x:0,z:-10.8,r:3.7,w:w,h:h,y0:1.15,ajuda:'maq0',nome:'Máquina maluca',fo:[-4.4,4.4,-.7,6.7]},g=new T.Group();W.po(g,0,1.15,-14,0);A.g=g;g.add(quadroP(w,h,K.LA,0xEAF5FF));W.col(0,-14.4,8.8,1,8);
 /* caixa de baixo */
 g.add(M.novo().add('b',[w+.2,.5,.12],K.AM,0,-.3,.55).add('b',[w+.2,.1,.95],K.NV,0,-.5,.1).add('b',[.12,.5,.9],K.AM,-w/2-.05,-.3,.1).add('b',[.12,.5,.9],K.AM,w/2+.05,-.3,.1).fim());
 var funil=M.novo().add('c',[.42,.2,.4,18],K.VM,0,.3,0).add('c',[.2,.2,.24,16],K.CZ,0,0,0).fim();g.add(funil);var fx=S.fx==null?-2.5:S.fx;funil.position.set(fx,h-.35,.1);
 var TI=A.tipos={rampa:{n:'rampa',a:[-.38,.38,-.2,.2]},mola:{n:'mola',a:[0,.45,-.45]},esteira:{n:'esteira',a:[1,-1]},ima:{n:'ima',a:[0]},vento:{n:'vento',a:[0,.5,-.5]},sino:{n:'sino',a:[0]},roda:{n:'eng',a:[1,-1]}};
 A.faz=function(t){var q=new T.Group(),m;
  if(t==='rampa')q.add(M.novo().add('r',[1.9,.2,.5,.09],K.MD,0,0,0).add('c',[.09,.09,.56,12],K.NV,0,0,0,{x:PI/2,e:.02}).fim());
  if(t==='mola'){m=M.novo();for(var i=0;i<4;i++)m.add('t',[.24,.045,16],K.CZ,0,-.36+i*.1,0,{x:PI/2,e:.015});q.add(m.add('b',[.8,.1,.5],K.NV,0,-.45,0).fim());q.t=M.novo().add('r',[1,.14,.5,.06],K.VM,0,0,0).fim();q.add(q.t)}
  if(t==='esteira'){q.add(M.novo().add('r',[2.1,.34,.5,.17],K.PR,0,0,0,{e:.02}).add('c',[.1,.1,.54,12],K.CZ,-.86,0,0,{x:PI/2,e:0}).add('c',[.1,.1,.54,12],K.CZ,.86,0,0,{x:PI/2,e:0}).fim());q.s=[0,1,2,3,4].map(function(){var u=M.novo().add('b',[.09,.05,.52],K.AM,0,0,0,E0).fim(false);q.add(u);return u});q.f=M.novo().add('c',[.0001,.13,.24,3],K.BR,.12,0,.28,{z:-PI/2,y:0,e:0}).add('b',[.24,.07,.03],K.BR,-.08,0,.28,E0).fim(false);q.add(q.f)}
  if(t==='ima'){q.add(M.novo().add('t',[.34,.13,18,PI],K.VM,0,.05,0).add('b',[.26,.26,.26],K.VM,-.34,-.06,0).add('b',[.26,.26,.26],K.VM,.34,-.06,0).add('b',[.27,.16,.27],K.CZ,-.34,-.26,0).add('b',[.27,.16,.27],K.CZ,.34,-.26,0).fim());q.o=[0,1].map(function(i){var u=new T.Mesh(new T.RingGeometry(.94,1,36),new T.MeshBasicMaterial({color:K.VM,transparent:true,opacity:.5}));u.position.z=-.2;q.add(u);return u})}
  if(t==='vento'){q.add(M.novo().add('c',[.5,.56,.26,20],K.AZ,0,-.12,0).add('c',[.42,.42,.28,20],K.AC,0,-.11,0,E0).fim());q.h=M.novo().add('b',[.76,.03,.13],K.BR,0,.05,0,{e:.012}).add('b',[.13,.03,.76],K.BR,0,.05,0,{e:.012}).fim();q.add(q.h);q.v=[0,1,2,3,4].map(function(i){var u=new T.Mesh(new T.PlaneGeometry(.05,.42),new T.MeshBasicMaterial({color:K.CL,transparent:true,opacity:.6}));u.position.x=-.32+i*.16;q.add(u);return u})}
  if(t==='sino'){q.t=M.novo().add('c',[.12,.38,.46,20],K.AM,0,0,0).add('c',[.4,.4,.08,20],K.AM,0,-.24,0).add('s',[.1],K.NV,0,-.32,0).add('t',[.09,.03,12],K.NV,0,.3,0).fim();q.add(q.t)}
  if(t==='roda')q.add(q.t=W.dentada(10,K.VD,.36));if(t==='roda')q.t.position.z=-.12;
  return q};
 var L=A.pecas=[],bolas=A.bolasM=[],id=1;
 function pos(p){p.m.position.set(p.x,p.y,p.pg?.55:.05);p.m.scale.setScalar(p.pg?1.12:1);var v=TI[p.t].a[p.r%TI[p.t].a.length];p.v=v;if(p.t==='esteira'){p.m.f.rotation.y=v<0?PI:0;p.m.f.position.z=v<0?.56:0}else if(p.t!=='roda')p.m.rotation.z=v}
 A.poe=function(t,x,y,r){var p={id:id++,t:t,x:x,y:y,r:r||0,m:A.faz(t),k:0};g.add(p.m);L.push(p);pos(p);return p};
 A.tira=function(p){var i=L.indexOf(p);if(i>=0)L.splice(i,1);some(p.m)};
 A.guarda=function(){S.mq=L.map(function(p){return[p.t,+p.x.toFixed(2),+p.y.toFixed(2),p.r]});S.fx=fx;W.salva()};
 var EX=[[['rampa',-2.2,5,0],['rampa',.1,3.9,1],['mola',-1.9,2.2,2],['roda',2.4,3.2,1],['sino',2.7,1.5,0],['esteira',.2,1.2,1]],[['rampa',-1.9,4.9,0],['esteira',.7,3.9,0],['vento',3,1.1,0],['ima',.4,2.6,0],['rampa',1.4,1.7,1],['sino',-2.4,2.4,0],['mola',-.8,.6,1]],[['mola',-2.5,2.6,2],['mola',-.4,1.6,2],['mola',1.7,2.4,1],['rampa',3.1,4.5,0],['sino',.6,4.4,0],['roda',-3.1,.8,0]]];
 A.limpa=function(){while(L.length)A.tira(L[0])};
 var nx=0;A.magica=function(){A.limpa();fx=-2.5;EX[nx++%EX.length].forEach(function(q){A.poe(q[0],q[1],q[2],q[3])});A.guarda()};
 if(S.mq&&S.mq.length)S.mq.forEach(function(q){if(TI[q[0]])A.poe(q[0],q[1],q[2],q[3])});else{A.poe('rampa',-2.1,4.9,0);A.poe('sino',1.6,1.6,0)}
 /* três sinos-estrela: a meta sem pressa */
 var LY=[[[-3,2.6],[1.1,3.1],[3.1,1]],[[-3.1,1],[0,3.4],[3.1,4]],[[-1.2,.8],[2.9,2.6],[-3.2,3.8]],[[3.2,5],[-.3,2.2],[-3.2,1]],[[-2.2,2],[2.2,2],[0,4.4]]];var ES=[0,1,2].map(function(i){var e=new T.Group(),s=new T.Shape();for(var j=0;j<10;j++){var a=PI/2+j*PI/5,r=j%2?.17:.38;j?s.lineTo(r*Math.cos(a),r*Math.sin(a)):s.moveTo(r*Math.cos(a),r*Math.sin(a))}s.closePath();var ge=new T.ExtrudeGeometry(s,{depth:.16,bevelEnabled:false}),me=new T.Mesh(ge,new T.MeshLambertMaterial({color:0xD5DDE8}));e.add(me,new T.LineSegments(new T.EdgesGeometry(ge,30),new T.LineBasicMaterial({color:K.PR})));g.add(e);return{g:e,m:me,on:0,k:0}});
 function poeE(){var l=LY[(S.ly||0)%LY.length];ES.forEach(function(e,i){e.x=l[i][0];e.y=l[i][1];e.on=0;e.m.material.color.setHex(0xD5DDE8);e.g.position.set(e.x,e.y,0)})}poeE();
 var geo=new T.IcosahedronGeometry(.17,2);
 A.bola=function(ferro){if(bolas.length>13)morre(bolas[0]);var b={x:fx+(Math.random()-.5)*.06,y:h-.5,vx:(Math.random()-.5)*.3,vy:0,f:ferro,p:0,m:new T.Mesh(geo,new T.MeshPhongMaterial({color:ferro?0x8A97AB:[0xFF5FA2,0x8B6BE0,0x34C7A0][Math.floor(Math.random()*3)],shininess:ferro?110:20}))};b.m.castShadow=true;g.add(b.m);bolas.push(b);funil.k=1;W.som('poc')};
 function morre(b){var i=bolas.indexOf(b);if(i>=0)bolas.splice(i,1);g.remove(b.m)}
 function segm(b,p,ax,ay,bx,by,th,e,su){var dx=bx-ax,dy=by-ay,u=lim(((b.x-ax)*dx+(b.y-ay)*dy)/(dx*dx+dy*dy),0,1),qx=ax+dx*u,qy=ay+dy*u,nx1=b.x-qx,ny=b.y-qy,d=Math.hypot(nx1,ny),R=.17+th;if(d>=R||d<1e-5)return 0;nx1/=d;ny/=d;b.x=qx+nx1*R;b.y=qy+ny*R;var vn=b.vx*nx1+b.vy*ny,tx=ny,ty=-nx1,vt=b.vx*tx+b.vy*ty;if(vn<0){var v2=-vn*e;if(v2<.35)v2=0;b.vx+=nx1*(v2-vn);b.vy+=ny*(v2-vn)}if(su!=null){var k=su*(ny>0?1:-1);b.vx+=tx*(k-vt)*.09;b.vy+=ty*(k-vt)*.09}return vn<-.8?-vn:.001}
 function fisica(dt){var GR=-8.5,i,j;for(i=bolas.length-1;i>=0;i--){var b=bolas[i],ag=0;
   for(j=0;j<L.length;j++){var p=L[j];if(p.pg)continue;var dx=b.x-p.x,dy=b.y-p.y,d2=dx*dx+dy*dy;
    if(p.t==='ima'&&b.f&&p.on&&d2<2.4){var d=Math.sqrt(d2)||.01,ty=dy+.42,tx=dx,dd=Math.hypot(tx,ty)||.01;b.vx+=(-tx/dd*34*Math.min(1,dd*3)-b.vx*5)*dt;b.vy+=(-ty/dd*34*Math.min(1,dd*3)-b.vy*5-GR)*dt;ag=1;if(!p.pego){p.pego=1;W.som('clac');W.usa('ima')}}
    if(p.t==='vento'){var c=Math.cos(p.v),s=Math.sin(p.v),lx=dx*c+dy*s,ly=-dx*s+dy*c;if(Math.abs(lx)<.6&&ly>-.1&&ly<2.9){var f=(1-ly/3.4)*17.5;b.vx+=(-s*f-lx*c*5)*dt;b.vy+=(c*f-b.vy*1.1-lx*s*5)*dt;b.vx*=1-1.2*dt;W.usa('vento')}}}
   if(!ag)b.vy+=GR*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;var v=Math.hypot(b.vx,b.vy);if(v>11){b.vx*=11/v;b.vy*=11/v}
   if(b.x<-w/2+.17){b.x=-w/2+.17;b.vx=Math.abs(b.vx)*.6}if(b.x>w/2-.17){b.x=w/2-.17;b.vx=-Math.abs(b.vx)*.6}if(b.y>h-.17){b.y=h-.17;b.vy=-Math.abs(b.vy)*.5}
   var er=b.f?.3:.62;
   for(j=0;j<L.length;j++){p=L[j];if(p.pg||Math.abs(b.x-p.x)>1.5||Math.abs(b.y-p.y)>1.5)continue;var co=Math.cos(p.v),si=Math.sin(p.v),z;
    if(p.t==='rampa'){z=segm(b,p,p.x-.86*co,p.y-.86*si,p.x+.86*co,p.y+.86*si,.1,er);if(z){W.usa('rampa');if(z>1.5)W.som('toc',z)}}
    else if(p.t==='mola'){z=segm(b,p,p.x-.42*co,p.y-.42*si,p.x+.42*co,p.y+.42*si,.08,.2);if(z&&(-si*(b.x-p.x)+co*(b.y-p.y))>0&&-si*b.vx+co*b.vy<3){var vt=co*b.vx+si*b.vy;b.vx=co*vt*.5-si*7.4;b.vy=si*vt*.5+co*7.4;p.k=1;W.som('boing');W.usa('mola')}}
    else if(p.t==='esteira'){z=segm(b,p,p.x-.86,p.y,p.x+.86,p.y,.18,er*.4,p.v*2.6);if(z)W.usa('esteira')}
    else if(p.t==='sino'){z=segm(b,p,p.x,p.y-.08,p.x,p.y+.08,.33,.95);if(z>.4&&!(p.cd>0)){p.k=1;p.cd=.12;W.nota(Math.round(p.y*1.6),.3);W.usa('sino')}}
    else if(p.t==='roda'){z=segm(b,p,p.x,p.y,p.x+.001,p.y,.62,.5,null);if(z){var ddx=b.x-p.x,ddy=b.y-p.y,l=Math.hypot(ddx,ddy),wx=-ddy/l*-p.v,wy=ddx/l*-p.v;b.vx+=(wx*3.6-b.vx)*.25+ddx/l*.5;b.vy+=(wy*3.6-b.vy)*.25+ddy/l*.5;W.usa('eng');if(z>1)W.som('toc',z)}}
    else if(p.t==='ima')segm(b,p,p.x-.3,p.y+.05,p.x+.3,p.y+.05,.2,.2)}
   ES.forEach(function(e,i){if(Math.hypot(b.x-e.x,b.y-e.y)<.52){if(!e.on){e.on=1;e.k=1;e.m.material.color.setHex(K.AM);W.nota(8+i*2,.35);if(ES.every(function(q){return q.on}))festa()}}});
   if(v<.12){b.p+=dt;if(b.p>2.2){b.vx=(Math.random()-.5)*4;b.vy=2.6;b.p=0}}else b.p=0;
   if(b.y<-.25){W.som('cai');if(!A.caiu&&A.on){A.caiu=1;W.fala('maq3')}morre(b)}}}
 var ft=0;function festa(){ft=3.2;W.festa(g,0,h/2);W.fala('maq2');S.ly=(S.ly||0)+1;S.fm=(S.fm||0)+1;W.salva()}
 var rel=0,peg=null,px=0,py=0,mv=0;
 A.quadro=function(dt,t){rel+=Math.min(dt,.05);var mu0=W.mudo;W.mudo=mu0||!A.on;while(rel>1/120){fisica(1/120);rel-=1/120}W.mudo=mu0;
  bolas.forEach(function(b){b.m.position.set(b.x,b.y,.05);b.m.rotation.z-=b.vx*dt*4});
  L.forEach(function(p){p.k*=Math.pow(.004,dt);p.cd-=dt;if(p.t==='mola')p.m.t.position.y=.32*Math.sin(p.k*PI)*p.k-.1*p.k;if(p.t==='sino')p.m.t.rotation.z=.5*p.k*Math.sin(t*34);if(p.t==='roda')p.m.t.rotation.z-=p.v*dt*4;if(p.t==='esteira')p.m.s.forEach(function(u,i){var q=((t*2.2*p.v/1.7+i/5)%1+1)%1;u.position.set(-.85+q*1.7,.18,0)});
   if(p.t==='ima'){var c=(t+p.id*.7)%2.8,on=c<1.9;if(!on)p.pego=0;p.on=on;p.m.o.forEach(function(u,i){u.visible=on;var q=((t*1.4+i*.5)%1);u.scale.setScalar(1.45-q*.95);u.material.opacity=.55*q})}
   if(p.t==='vento'){p.m.h.rotation.y=t*22;p.m.v.forEach(function(u,i){var q=(t*1.5+i*.37)%1;u.position.y=.3+q*2.3;u.material.opacity=.6*(1-q)})}});
  ES.forEach(function(e,i){e.k*=Math.pow(.05,dt);e.g.scale.setScalar(1+.5*e.k+.05*Math.sin(t*3+i));e.g.rotation.z=e.on?Math.sin(t*4+i)*.25:0});if(ft>0){ft-=dt;if(ft<=0)poeE()}
  funil.k=(funil.k||0)*Math.pow(.01,dt);funil.scale.set(1+.2*funil.k,1-.2*funil.k,1);if(!A.bolasM.length&&!A.on&&L.length){A.auto=(A.auto||0)+dt;if(A.auto>5&&W.longe(0,-14)<20){A.auto=0;var s=W.mudo;W.mudo=1;A.bola(1);W.mudo=s}}};
 function acha(x,y){var m=null,d0=1.02;L.forEach(function(p){var d=Math.hypot((p.x-x)*(p.t==='rampa'||p.t==='esteira'?.75:1),p.y-y);if(d<d0){d0=d;m=p}});return m}
 A.nova=function(t){if(L.length>25){W.som('no');return null}var p=A.poe(t,0,0,0);p.pg=1;peg=p;mv=1;px=py=0;return p};
 A.livreEm=function(){for(var i=0;i<60;i++){var x=-3+(i*2.7%6),y=1.2+(i*1.3%3.8);if(L.every(function(p){return Math.hypot(p.x-x,p.y-y)>1.1}))return[x,y]}return[0,3]};
 A.baixa=function(x,y){if(Math.abs(x-fx)<.7&&y>h-1){peg='f';mv=0;return}peg=acha(x,y);mv=0;if(peg){px=peg.x-x;py=peg.y-y;A.x0=x;A.y0=y}};
 A.move=function(x,y){if(!peg)return;if(peg==='f'){fx=lim(x,-w/2+.5,w/2-.5);funil.position.x=fx;return}if(!mv&&Math.hypot(x-A.x0,y-A.y0)<.16)return;mv=1;peg.pg=1;peg.x=x+px;peg.y=y+py;pos(peg)};
 A.solta=function(fora){var p=peg;peg=null;if(!p)return;if(p==='f'){A.guarda();return}if(!mv){p.r++;W.som('clac');pos(p);p.k=.4;if(!S.vq){S.vq=1}A.guarda();return}p.pg=0;if(fora||p.y<-.15||p.y>h+.3||Math.abs(p.x)>w/2+.5){A.tira(p);W.som('some');A.guarda();return}p.x=lim(Math.round(p.x*4)/4,-w/2+.5,w/2-.5);p.y=lim(Math.round(p.y*4)/4,.35,h-1);pos(p);W.som('poe');W.usa(TI[p.t].n);A.guarda();if(!S.vq){S.vq=1;W.fala('maq1')}};
 A.tem=function(){return peg&&peg!=='f'&&mv};A.cancela=function(){peg=null};return A})();
/* ================= ENGRENAGENS ================= */
var EN=(function(){var w=8,h=6,A={id:'eng',x:-11.2,z:-3.1,r:3.3,w:w,h:h,y0:1.15,ajuda:'eng0',nome:'Engrenagens gigantes',fo:[-4.4,5.9,-.4,9.1]},g=new T.Group(),ry=1.32;W.po(g,-14.9,1.15,-4,ry);A.g=g;g.add(quadroP(w,h,K.RX,0xF3EEFF));for(var q=-3.6;q<=3.6;q+=1.2)W.col(-15.2+q*Math.cos(ry),-4.1-q*Math.sin(ry),1.3,1.3,8);
 var N=[8,12,18],CR=[K.AM,K.AZ,K.VM],L=[],on=0,te=0,travou=0;
 function add(n,cor,x,y,fixo,mi){var o={n:n,r:n*.0625,x:x,y:y,f:fixo,m:W.dentada(n,cor,.26,mi),a:0};o.m.position.set(x,y,-.1);g.add(o.m);L.push(o);return o}
 var mot=add(12,K.LA,-3,1,'motor',K.AM);g.add(M.novo().add('r',[.8,.5,.4,.1],K.NV,-3,.1,.1).fim());
 var al=new T.Group();al.position.set(-3.95,.35,.3);al.add(M.novo().add('b',[.12,.9,.12],K.CZ,0,.45,0).add('s',[.18],K.VM,0,.95,0).fim());g.add(al);
 var alvo=[add(12,K.VD,-2.7,5,'moinho'),add(12,K.VD,3.1,4.7,'carrossel'),add(12,K.VD,3.1,1.1,'caixa')];
 /* brinquedos em cima e ao lado */
 g.add(M.novo().add('c',[.05,.05,1.2,8],K.CZ,-2.7,6.2,-.5).add('c',[.75,1.05,1.9,14],K.BR,-2.7,7.5,-.8).add('c',[.02,.9,.9,14],K.VM,-2.7,8.85,-.8).add('b',[.36,.6,.1],K.AZ,-2.7,7,.12,{e:.02}).fim());
 var pas=M.novo();for(var i=0;i<4;i++){var a=i*PI/2;pas.add('b',[.36,1.35,.07],i%2?K.AM:K.LA,-.85*Math.sin(a),.85*Math.cos(a),0,{z:a})}pas.add('c',[.17,.17,.2,14],K.NV,0,0,.05,{x:PI/2});var moi=pas.fim();moi.position.set(-2.7,8.3,.32);g.add(moi);
 var car=new T.Group();car.position.set(3.1,6.45,-.9);g.add(car);car.add(M.novo().add('c',[1.5,1.5,.16,24],K.AM,0,.1,0).add('c',[.09,.09,2,10],K.CZ,0,1.1,0).add('c',[.05,1.65,.75,14],K.RO,0,2.45,0).add('s',[.14],K.AM,0,2.95,0).fim());var cav=[0,1,2,3].map(function(i){var v=W.dentada(8,[K.VM,K.AZ,K.VD,K.RX][i],.14),u=new T.Group();v.scale.setScalar(.62);v.position.z=-.07;u.add(v,M.novo().add('c',[.03,.03,1.7,6],K.BR,0,.2,0,{e:.01}).fim());u.position.set(1.1*Math.cos(i*PI/2),.95,1.1*Math.sin(i*PI/2));car.add(u);return u});
 var cx=new T.Group();cx.position.set(5.15,.1,-.2);g.add(cx);cx.add(M.novo().add('r',[1.35,1,1,.12],K.RX,0,-.1,0).add('b',[1.35,.1,1],K.AM,0,.45,0).fim());var bai=M.novo().add('c',[.24,.05,.5,14],K.RO,0,.75,0).add('s',[.17],0xF6C9A0,0,1.12,0).add('s',[.09],K.MD,0,1.3,0).add('c',[.42,.42,.04,16],K.BR,0,.62,0).fim();cx.add(bai);W.col(-15.2+5.1*Math.cos(ry),-4.1-5.1*Math.sin(ry),1.4,1.4,1.6,false);
 g.add(M.novo().add('b',[.9,.08,.08],K.CZ,4.2,1.1,-.1).fim());
 A.icone=function(i){return W.dentada(N[i],CR[i],.26)};
 (S.en||[]).forEach(function(q){if(N[q[0]])add(N[q[0]],CR[q[0]],q[1],q[2]).i=q[0]});
 A.guarda=function(){S.en=L.filter(function(o){return!o.f}).map(function(o){return[o.i,+o.x.toFixed(3),+o.y.toFixed(3)]});W.salva()};
 var ord=[],vi={};
 function rede(){ord=[{o:mot,s:1}];travou=0;var seen=new Map([[mot,1]]);for(var i=0;i<ord.length;i++){var o=ord[i].o;L.forEach(function(p){if(p===o||p.pg||o.pg)return;var d=Math.hypot(p.x-o.x,p.y-o.y);if(Math.abs(d-o.r-p.r)>.085)return;if(seen.has(p)){if(seen.get(p)===seen.get(o))travou=1;return}seen.set(p,-seen.get(o));ord.push({o:p,s:seen.get(p),d:o})})}L.forEach(function(o){o.lig=seen.has(o)})}
 var peg=null,px,py,mv,ult=null;
 function livre(o,x,y,ex){return L.every(function(p){return p===o||p===ex||Math.hypot(p.x-x,p.y-y)>=p.r+o.r-.05})&&Math.abs(x)<w/2-.1&&y>.1&&y<h+.2}
 function encaixa(o){var viz=L.filter(function(p){return p!==o}).map(function(p){var d=Math.hypot(p.x-o.x,p.y-o.y)||.001;return{p:p,d:d,e:Math.abs(d-p.r-o.r)}}).sort(function(a,b){return a.e-b.e}),c=[],i,j;
  viz=viz.filter(function(v){return v.e<.8});
  for(i=0;i<Math.min(4,viz.length);i++)for(j=i+1;j<Math.min(4,viz.length);j++){var A1=viz[i].p,B=viz[j].p,ra=A1.r+o.r,rb=B.r+o.r,dx=B.x-A1.x,dy=B.y-A1.y,D=Math.hypot(dx,dy);if(D>ra+rb||D<Math.abs(ra-rb)||D<.01)continue;var u=(ra*ra-rb*rb+D*D)/(2*D),H=Math.sqrt(Math.max(0,ra*ra-u*u));[1,-1].forEach(function(s){c.push([A1.x+(u*dx-s*H*dy)/D,A1.y+(u*dy+s*H*dx)/D,-.35])})}
  viz.forEach(function(v){var k=(v.p.r+o.r)/v.d;c.push([v.p.x+(o.x-v.p.x)*k,v.p.y+(o.y-v.p.y)*k,0])});c.push([o.x,o.y,.6]);
  var m=null,b=9;c.forEach(function(q){if(!livre(o,q[0],q[1]))return;var d=Math.hypot(q[0]-o.x,q[1]-o.y)+q[2];if(d<b&&d<1.4){b=d;m=q}});return m}
 A.nova=function(i){if(L.length>18){W.som('no');return null}var o=add(N[i],CR[i],0,-3);o.i=i;o.pg=1;peg=o;mv=1;px=py=0;return o};
 A.livreEm=function(i){/* toque simples: já encaixa na última da corrente */var r=N[i]*.0625,o={r:r},b=null;for(var k=ord.length-1;k>=0&&!b;k--){var p=ord[k].o;for(var a=0;a<24&&!b;a++){var t=.35+(a%2?-1:1)*a*.13,x=p.x+(p.r+r)*Math.cos(t),y=p.y+(p.r+r)*Math.sin(t);if(livre(o,x,y))b=[x,y]}}return b||[0,3]};
 A.baixa=function(x,y){if(Math.hypot(x+3.95,y-.9)<.75){A.liga();return}peg=null;var b=9;L.forEach(function(o){if(o.f)return;var d=Math.hypot(o.x-x,o.y-y);if(d<o.r+.15&&d<b){b=d;peg=o}});if(!peg&&Math.hypot(x+3,y-1)<.8){A.liga();return}mv=0;if(peg){px=peg.x-x;py=peg.y-y;ult=[peg.x,peg.y]}};
 A.move=function(x,y){if(!peg)return;mv=1;peg.pg=1;peg.x=x+px;peg.y=y+py;peg.m.position.set(peg.x,peg.y,.35)};
 A.solta=function(fora){var o=peg;peg=null;if(!o)return;o.pg=0;if(!mv)return;if(fora||o.y<-.1){var i=L.indexOf(o);L.splice(i,1);some(o.m);W.som('some')}else{var m=encaixa(o);if(!m){var k=L.indexOf(o);L.splice(k,1);some(o.m);W.som('some')}else{o.x=m[0];o.y=m[1];o.m.position.set(o.x,o.y,-.1);W.som('poe');W.usa('eng')}}rede();if(travou&&on){W.som('no');W.fala('eng5')}A.guarda()};
 A.tem=function(){return peg&&mv};A.cancela=function(){peg=null};
 A.liga=function(){on=!on;W.som('clac');W.usa('alavanca');W.usa('motor');rede();if(on&&travou){W.som('no');W.fala('eng5')}A.mudou&&A.mudou(on)};A.ligada=function(){return on};
 A.limpa=function(){L.slice().forEach(function(o){if(!o.f){L.splice(L.indexOf(o),1);some(o.m)}});rede();A.guarda()};
 A.magica=function(){A.limpa();[[2,-2.35,2.76],[1,-.62,3.55]].forEach(function(){});var o,seq=[[2,-3+1.875*Math.cos(.5),1+1.875*Math.sin(.5)]];seq.forEach(function(q){o=add(N[q[0]],CR[q[0]],q[1],q[2]);o.i=q[0]});rede();for(var k=0;k<5;k++){var i=[1,0,2,1,0][k],p=A.livreEm(i);if(p[0]!==0||p[1]!==3){o=add(N[i],CR[i],p[0],p[1]);o.i=i;rede()}}A.guarda()};
 rede();var ci=0,ct=0,MU=[0,2,4,7,4,2,5,4,2,0,1,2,4,2,0,0];
 A.quadro=function(dt,t){al.rotation.z+=((on?-.75:.55)-al.rotation.z)*Math.min(1,dt*9);var roda=on&&!travou,k=roda?1:0;A.v=(A.v||0)+(k-(A.v||0))*Math.min(1,dt*2.5);te+=dt*A.v*1.5;
  ord.forEach(function(q){var o=q.o;if(!q.d)o.a=te;else{var d=q.d,f=Math.atan2(o.y-d.y,o.x-d.x);o.a=f+PI+PI/o.n-(d.n/o.n)*(d.a-f)}o.m.rotation.z=o.a+(travou&&on?.05*Math.sin(t*55):0)});
  alvo.forEach(function(o,i){var v=o.lig?A.v*1:0;o.w=(o.w||0)+(v-(o.w||0))*Math.min(1,dt*3);if(o.w>.6&&!o.fez){o.fez=1;W.festa(g,o.x,o.y+1.5);W.fala(['eng1','eng2','eng3'][i]);if(alvo.every(function(q){return q.fez})&&!S.e3){S.e3=1;W.salva();setTimeout(function(){W.fala('eng4')},3400)}}if(o.w<.05)o.fez=0});
  moi.rotation.z-=dt*3*alvo[0].w;car.rotation.y+=dt*1.7*alvo[1].w;cav.forEach(function(u,i){u.position.y=.95+.22*Math.sin(t*3+i*1.6)*alvo[1].w});bai.rotation.y+=dt*4*alvo[2].w;
  if(alvo[2].w>.5){ct-=dt;if(ct<=0){ct=.27;W.nota(MU[ci++%16]+7,.13*W.perto(-14,-3))}}};return A})();
/* ================= BRAÇO DANÇARINO ================= */
var DA=(function(){var A={id:'danca',x:11,z:-3.1,r:3.3,w:6.2,h:5.6,y0:.75,ajuda:'dan0',nome:'Braço dançarino',fo:[-3.5,3.5,.3,5.9]},g=new T.Group(),ry=-1.32;W.po(g,14.6,0,-4,ry);A.g=g;
 var pl=M.novo().add('c',[3.4,3.6,.6,28],K.RX,0,.3,0).add('c',[3.1,3.1,.1,28],0xF3EEFF,0,.62,0).add('b',[.24,5.6,.24],K.NV,-3.3,2.8,-1.4).add('b',[.24,5.6,.24],K.NV,3.3,2.8,-1.4).add('b',[7,.5,.4],K.LA,0,5.6,-1.4);for(var i=0;i<11;i++)pl.add('b',[.62,4.6,.18],i%2?K.RO:K.VM,-3.1+i*.62,2.9,-1.75,{e:.02});g.add(pl.fim());W.col(14.6,-4,6.4,6.4,.67,true);W.cols[W.cols.length-1].v=false;for(i=-3;i<=3;i+=1.5)W.col(14.6+1.6+i*.24,-4+-.4+i,1,1.7,5.6);
 var lu=[0,1,2,3,4,5,6].map(function(i){var q=new T.Mesh(new T.SphereGeometry(.15,12,8),new T.MeshBasicMaterial({color:K.AM}));q.position.set(-3+i,5.6,-1.12);g.add(q);return q});
 var b=W.braco();b.position.set(0,.67,0);b.scale.setScalar(1.18);g.add(b);var j=b.j;
 var PA=A.passos=['gira','alto','baixo','esq','dir','garra','onda','pula'],seq=A.seq=(S.sq||['alto','baixo','garra']).slice(0,8),toca=0,tp=0,ip=-1,BT=60/116;
 var al={b:0,o:0,c:0,h:0,g:0,y:0},at={b:0,o:0,c:0,h:0,g:0,y:0},vb=0;
 A.guarda=function(){S.sq=seq.slice();W.salva()};A.toca=function(v){toca=v;tp=0;ip=-1;if(v){W.usa('robo');A.vz=0}A.mudou&&A.mudou()};A.tocando=function(){return toca};
 A.mostra=function(p){if(!toca){A.dem=p;A.dt=0}};
 A.quadro=function(dt,t){var p=null,f=0;if(toca&&seq.length){tp+=dt/BT;var n=Math.floor(tp/2);if(n!==ip){ip=n;W.passoNota(seq[n%seq.length],n);A.passou&&A.passou(n%seq.length);if(n===seq.length*2&&!A.vz){A.vz=1;W.fala('dan1');W.festa(g,0,3)}}p=seq[n%seq.length];f=(tp%2)/2;if(Math.floor(tp*2)!==A.bt){A.bt=Math.floor(tp*2);W.batida(A.bt)}}else if(A.dem){A.dt+=dt/BT;f=A.dt/2;p=A.dem;if(f>=1){A.dem=null;p=null}}
  var s=Math.sin(f*PI),s2=Math.sin(f*2*PI),q={b:0,o:.12*Math.sin(t*1.6),c:-.2+.1*Math.sin(t*1.6+1),h:0,g:0,y:0};
  if(p){var bo=.06*Math.abs(Math.sin(f*2*PI));if(p==='gira')q.b=f*2*PI;if(p==='alto'){q.o=0;q.c=0;q.y=.25*s;q.g=s}if(p==='baixo'){q.o=1.15*s;q.c=-2.1*s;q.h=.9*s}if(p==='esq'){q.o=.75*s;q.c=.35*s;q.h=-.7*s}if(p==='dir'){q.o=-.75*s;q.c=-.35*s;q.h=.7*s}if(p==='garra')q.g=Math.abs(Math.sin(f*4*PI));if(p==='onda'){q.o=.55*Math.sin(f*2*PI);q.c=.8*Math.sin(f*2*PI-1);q.h=.8*Math.sin(f*2*PI-2)}if(p==='pula')q.y=1.1*Math.abs(s2);q.y+=bo}
  if(p==='gira')j.b.rotation.y=q.b;else j.b.rotation.y+=(0-j.b.rotation.y%(2*PI))*Math.min(1,dt*10);var k=Math.min(1,dt*16);al.o+=(q.o-al.o)*k;al.c+=(q.c-al.c)*k;al.h+=(q.h-al.h)*k;al.g+=(q.g-al.g)*k;j.o.rotation.z=al.o;j.c.rotation.z=al.c;j.h.rotation.z=al.h;j.d[0].rotation.z=.12-.6*al.g;j.d[1].rotation.z=-.12+.6*al.g;b.position.y=.67+q.y;
  if(p!==A.hu){A.hu=p;b.face(p?'feliz':'n')}lu.forEach(function(l,i){l.material.color.setHex(toca?[K.AM,K.VM,K.CL,K.VD][(i+Math.floor(tp*2))%4]:K.AM)})};
 A.baixa=A.move=A.solta=function(){};A.tem=function(){return 0};A.cancela=function(){};return A})();
/* ================= SORVETERIA ================= */
var SO=(function(){var A={id:'sorvete',x:9.6,z:9,r:2.8,w:3.6,h:4.4,y0:.75,ajuda:'sor0',nome:'Sorveteria',fo:[-2.1,2.5,.6,4.6]},g=new T.Group(),ry=-2.35;/* o balcão olha para o centro */W.po(g,11.6,0,10.8+-.2,ry);A.g=g;A.x=9.7;A.z=8.8;
 var m=M.novo().add('r',[3.6,1.1,1.5,.12],K.AC,0,.55,0).add('b',[3.9,.14,1.8],K.BR,0,1.16,0).add('b',[.16,3.6,.16],K.VM,-1.8,2.4,-.6).add('b',[.16,3.6,.16],K.VM,1.8,2.4,-.6).add('r',[1.5,1.7,.9,.16],K.RO,0,2.5,-.45).add('c',[.5,.5,.5,18],K.BR,-.42,3.55,-.45).add('c',[.5,.5,.5,18],0xFFE1EC,.42,3.55,-.45);for(var i=0;i<7;i++)m.add('b',[.62,.12,2.2],i%2?K.BR:K.VM,-1.86+i*.62,4.45,.1,{x:.26,e:.02});g.add(m.fim());W.col(11.6,10.6,3.4,3.4,3.4);
 /* casquinha gigante no telhado */
 var gi=W.casquinha();gi.scale.setScalar(1.5);gi.position.set(0,5.9,0);g.add(gi);gi.add(M.novo().add('s',[.36],K.RO,0,.25,0).add('s',[.27],0xFFF3C9,0,.62,0).add('s',[.12],K.VM,0,.92,0).fim());W.vivos.push(function(t){gi.rotation.y=t*.8});
 var al=new T.Group();al.position.set(.95,2.6,-.1);al.add(M.novo().add('b',[.1,.7,.1],K.CZ,0,.35,0).add('s',[.15],K.AM,0,.75,0).fim());g.add(al);
 var SA=A.sabores=[0xFF7FAE,0xFFF1C4,0x8A5A3A,0x9BE08A,0x7CC8FF,0xB79BF0],cor=0,seg=0,ac=0,cam=[],fase=0,tt=0,gr=[];
 var bi=M.novo().add('c',[.24,.12,.34,16],K.CZ,0,0,0).add('b',[.3,.2,.75],K.CZ,0,.24,-.3).fim();bi.position.set(0,2.62,.2);g.add(bi);var co=new T.Group();co.position.set(0,1.98,.2);g.add(co);var cs=W.casquinha();co.add(cs);
 function camada(i,c){var r=.33*(i>6?Math.max(.55,1-(i-6)*.06):1),q=M.novo().add('t',[r*.62,r*.42,16],c,0,0,0,{x:PI/2+.08}).add('s',[r*.62,1],c,0,0,0,E0).fim();q.position.set(.03*Math.sin(i*2),.1+i*.17,.03*Math.cos(i*2));q.rotation.y=i;return q}
 A.sabor=function(i){cor=i;W.som('bip')};A.segura=function(v){if(fase)return;seg=v;if(v)W.usa('sorvete')};A.tam=function(){return cam.length};
 A.granula=function(){if(fase||!cam.length)return;W.som('chuva');for(var i=0;i<16;i++){var k=cam[Math.floor(Math.random()*cam.length)],a=Math.random()*6.28,q=new T.Mesh(new T.CapsuleGeometry(.018,.06,2,5),new T.MeshBasicMaterial({color:[K.VM,K.AM,K.AZ,K.VD,K.RX][i%5]}));q.position.set(.33*Math.cos(a),k.position.y+.03,.33*Math.sin(a));q.rotation.set(a,a*2,a*3);co.add(q);gr.push(q)}};
 A.come=function(){if(fase||!cam.length){W.som('no');return}fase=1;tt=0;seg=0;W.comeu(cam.length)};
 function zera(){cam.forEach(some);gr.forEach(function(q){co.remove(q)});cam=[];gr=[];co.rotation.set(0,0,0);co.position.set(0,1.98,.2);cs.visible=true;fase=0;A.mudou&&A.mudou()}A.zera=zera;
 A.quadro=function(dt,t){al.rotation.z+=((seg?-1:0)-al.rotation.z)*Math.min(1,dt*12);if(seg&&!fase){ac+=dt;W.motorzinho(1);if(ac>.17){ac=0;var c=camada(cam.length,SA[cor]);co.add(c);cam.push(c);c.scale.setScalar(.3);W.nota(cam.length+2,.06);if(cam.length>12){fase=2;tt=0;seg=0;W.fala('sor2');W.som('cai')}A.mudou&&A.mudou()}}else W.motorzinho(0);
  cam.forEach(function(c){var s=c.scale.x+(1-c.scale.x)*Math.min(1,dt*12);c.scale.setScalar(s)});
  if(!fase){var L=cam.length;co.rotation.z=L>6?.02*(L-6)*Math.sin(t*3):0;bi.position.y+=(Math.max(2.62,2.5+L*.17)-bi.position.y)*Math.min(1,dt*8)}
  if(fase===2){tt+=dt;co.rotation.z=Math.min(1.9,tt*tt*3);co.position.y-=dt*tt*3;if(tt>1.5)zera()}
  if(fase===1){tt+=dt;co.position.x+=(1.15-co.position.x)*Math.min(1,dt*5);co.position.z+=(1.1-co.position.z)*Math.min(1,dt*5);co.position.y+=(1.5-co.position.y)*Math.min(1,dt*5);var n=Math.floor((tt-.6)/.16);if(tt>.6&&cam.length&&n>=(A.nh||0)){A.nh=n+1;some(cam.pop());gr.splice(0,4).forEach(function(q){co.remove(q)});W.som('nham')}if(!cam.length&&tt>.8){cs.visible=false;A.nh=0;W.comeuTudo();zera()}}};
 A.baixa=function(x,y){if(x>.5&&y>1.6)A.segura(1)};A.move=function(){};A.solta=function(){A.segura(0)};A.tem=function(){return 0};A.cancela=function(){seg=0};A.lado=function(){return g.localToWorld(new T.Vector3(1.75,0,1.5))};return A})();
W.at.push(MQ,EN,DA,SO)};
})();
