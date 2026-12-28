/* Fábrica de Brinquedos do Pino: as máquinas. Cada uma: entra, sai, baixa/move/solta (coordenadas do painel), quadro(dt). */
(function(){'use strict';
var T=THREE,M=MOLDE,W=PARQUE,PI=Math.PI,K=COR,E0={e:0},S=W.S;
function lim(v,a,b){return Math.max(a,Math.min(b,v))}
function some(o){o.traverse(function(q){if(q.isMesh){var i=M.tracos.indexOf(q);if(i>=0)M.tracos.splice(i,1);if(q.geometry)q.geometry.dispose()}});if(o.parent)o.parent.remove(o)}W.some=some;
function quadroP(w,h,cor,fundo,pe){pe=pe||1.2;/* painel de madeira com pés */var m=M.novo().add('r',[w+.7,h+.7,.3,.25],cor,0,h/2,-.42).add('b',[.3,pe,.5],K.NV,-w/2+.6,-.15-pe/2,-.42).add('b',[.3,pe,.5],K.NV,w/2-.6,-.15-pe/2,-.42);var g=m.fim(),f=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshLambertMaterial({color:fundo}));f.position.set(0,h/2,-.262);f.receiveShadow=true;g.add(f);
 var P=[],i,j;for(i=0;i<=w*2;i++)for(j=0;j<=h*2;j++)P.push(-w/2+i/2,j/2,-.25);var q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));g.add(new T.Points(q,new T.PointsMaterial({color:K.AZ,size:.05,transparent:true,opacity:.35})));return g}
W.junta=function(cena){S=W.S;
/* ================= MÁQUINA MALUCA ================= */
var MQ=(function(){var w=8,h=6.4,A={id:'separa',x:-11.5,z:8.3,r:2.9,w:w,h:h,y0:1.15,ajuda:'sep0',nome:'Separar peças',fo:[-4.4,4.4,-.8,6.7]},g=new T.Group();W.po(g,-11.5,1.15,12.6,PI);A.g=g;g.add(quadroP(w,h,K.LA,0xEAF5FF));W.col(-11.5,13,8.8,1,8);
 /* duas caixas: ferro na cinza, borracha na rosa */
 g.add(M.novo().add('b',[3.96,.62,.12],0x9AA8BD,-2.02,-.32,.55).add('b',[3.96,.62,.12],K.RO,2.02,-.32,.55).add('b',[w+.2,.1,.95],K.NV,0,-.6,.1).add('b',[.12,.6,.9],0x9AA8BD,-w/2-.05,-.3,.1).add('b',[.12,.6,.9],K.RO,w/2+.05,-.3,.1).add('b',[.12,1.1,.7],K.NV,0,-.05,.1).fim());
 var LP=[[],[]];[0,1].forEach(function(q){for(var i=0;i<3;i++){var l=new T.Mesh(new T.CircleGeometry(.17,20),new T.MeshBasicMaterial({color:0x33435F})),x=(q?1.55:-2.5)+i*.68;l.position.set(x,-.3,.625);var ar=new T.Mesh(new T.CircleGeometry(.215,20),new T.MeshBasicMaterial({color:K.PR}));ar.position.set(x,-.3,.62);g.add(ar,l);LP[q].push(l)}var bo=new T.Mesh(new T.SphereGeometry(.2,20,14),new T.MeshPhongMaterial({color:q?0xFF5FA2:0x8A97AB,shininess:q?20:110}));bo.position.set(q?.85:-3.25,-.3,.68);g.add(bo)});
 var funil=M.novo().add('c',[.42,.2,.4,18],K.VM,0,.3,0).add('c',[.2,.2,.24,16],K.CZ,0,0,0).fim();g.add(funil);var fx=S.fx==null?.6:S.fx;funil.position.set(fx,h-.35,.1);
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
 var EX=[[.6,[['ima',-.75,3.6,0],['ima',-.75,1.7,0],['rampa',1.7,1.1,2]]],[1.37,[['rampa',1.5,4.7,1],['ima',-2.1,3.2,0],['rampa',-.4,1.5,2]]]];
 A.limpa=function(){while(L.length)A.tira(L[0])};
 var nx=0;A.magica=function(){A.limpa();var ex=EX[nx++%EX.length];fx=ex[0];funil.position.x=fx;ex[1].forEach(function(q){A.poe(q[0],q[1],q[2],q[3])});A.guarda()};
 if(S.mq&&S.mq.length)S.mq.forEach(function(q){if(TI[q[0]])A.poe(q[0],q[1],q[2],q[3])});else{A.poe('ima',-.9,3.4,0);A.poe('sino',2.6,2.2,0)}
 var ct=[0,0];function lampa(){LP.forEach(function(l,q){l.forEach(function(m,i){m.material.color.setHex(i<ct[q]?0x5CF08A:0x33435F)})})}
 var geo=new T.IcosahedronGeometry(.17,2);
 A.bola=function(ferro){if(bolas.length>13)morre(bolas[0]);var b={x:fx+(Math.random()-.5)*.06,y:h-.5,vx:(Math.random()-.5)*.3,vy:0,f:ferro,p:0,m:new T.Mesh(geo,new T.MeshPhongMaterial({color:ferro?0x8A97AB:[0xFF5FA2,0x8B6BE0,0x34C7A0][Math.floor(Math.random()*3)],shininess:ferro?110:20}))};b.m.castShadow=true;g.add(b.m);bolas.push(b);funil.k=1;W.som('poc')};
 function morre(b){var i=bolas.indexOf(b);if(i>=0)bolas.splice(i,1);g.remove(b.m)}
 function segm(b,p,ax,ay,bx,by,th,e,su){var dx=bx-ax,dy=by-ay,u=lim(((b.x-ax)*dx+(b.y-ay)*dy)/(dx*dx+dy*dy),0,1),qx=ax+dx*u,qy=ay+dy*u,nx1=b.x-qx,ny=b.y-qy,d=Math.hypot(nx1,ny),R=.17+th;if(d>=R||d<1e-5)return 0;nx1/=d;ny/=d;b.x=qx+nx1*R;b.y=qy+ny*R;var vn=b.vx*nx1+b.vy*ny,tx=ny,ty=-nx1,vt=b.vx*tx+b.vy*ty;if(vn<0){var v2=-vn*e;if(v2<.35)v2=0;b.vx+=nx1*(v2-vn);b.vy+=ny*(v2-vn)}if(su!=null){var k=su*(ny>0?1:-1);b.vx+=tx*(k-vt)*.09;b.vy+=ty*(k-vt)*.09}return vn<-.8?-vn:.001}
 function fisica(dt){var GR=-8.5,i,j;for(i=bolas.length-1;i>=0;i--){var b=bolas[i],ag=0;
   for(j=0;j<L.length;j++){var p=L[j];if(p.pg)continue;var dx=b.x-p.x,dy=b.y-p.y,d2=dx*dx+dy*dy;
    if(p.t==='ima'&&b.f&&p.on&&d2<2.4){var d=Math.sqrt(d2)||.01,ty=dy+.42,tx=dx,dd=Math.hypot(tx,ty)||.01;b.vx+=(-tx/dd*34*Math.min(1,dd*3)-b.vx*5)*dt;b.vy+=(-ty/dd*34*Math.min(1,dd*3)-b.vy*5-GR)*dt;ag=1;if(!p.pego){p.pego=1;W.som('clac');W.usa('ima')}if(dd<.6)p.h=(p.h||0)+dt}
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
   segm(b,null,0,-.5,0,.42,.07,.4);
   if(v<.12){b.p+=dt;if(b.p>2.2){b.vx=(Math.random()-.5)*4;b.vy=2.6;b.p=0}}else b.p=0;
   if(b.y<-.28){var lado=b.x>0?1:0;W.som('cai');if((b.f?0:1)===lado&&ft<=0){if(ct[lado]<3){ct[lado]++;W.nota(6+ct[lado],.3)}lampa();if(ct[0]+ct[1]===6)festa()}else if(ft<=0)W.som('no');morre(b)}}}
 var ft=0;function festa(){ft=4;W.festa(g,0,h/2);W.fala('sep1');S.fm=(S.fm||0)+1;W.salva()}
 var rel=0,peg=null,px=0,py=0,mv=0;
 A.quadro=function(dt,t){rel+=Math.min(dt,.05);var mu0=W.mudo;W.mudo=mu0||!A.on;while(rel>1/120){fisica(1/120);rel-=1/120}W.mudo=mu0;
  bolas.forEach(function(b){b.m.position.set(b.x,b.y,.05);b.m.rotation.z-=b.vx*dt*4});
  L.forEach(function(p){p.k*=Math.pow(.004,dt);p.cd-=dt;if(p.t==='mola')p.m.t.position.y=.32*Math.sin(p.k*PI)*p.k-.1*p.k;if(p.t==='sino')p.m.t.rotation.z=.5*p.k*Math.sin(t*34);if(p.t==='roda')p.m.t.rotation.z-=p.v*dt*4;if(p.t==='esteira')p.m.s.forEach(function(u,i){var q=((t*2.2*p.v/1.7+i/5)%1+1)%1;u.position.set(-.85+q*1.7,.18,0)});
   if(p.t==='ima'){if(p.h>.8){p.h=0;p.of=.75}p.of=(p.of||0)-dt;var on=!(p.of>0);if(!on)p.pego=0;p.on=on;p.m.o.forEach(function(u,i){u.visible=on;var q=((t*1.4+i*.5)%1);u.scale.setScalar(1.45-q*.95);u.material.opacity=.55*q})}
   if(p.t==='vento'){p.m.h.rotation.y=t*22;p.m.v.forEach(function(u,i){var q=(t*1.5+i*.37)%1;u.position.y=.3+q*2.3;u.material.opacity=.6*(1-q)})}});
  if(ft>0){ft-=dt;LP.forEach(function(l){l.forEach(function(m,i){m.material.color.setHex((t*6+i)%2<1?0x5CF08A:K.AM)})});if(ft<=0){ct=[0,0];lampa()}}
  funil.k=(funil.k||0)*Math.pow(.01,dt);funil.scale.set(1+.2*funil.k,1-.2*funil.k,1);if(!A.bolasM.length&&!A.on&&L.length){A.auto=(A.auto||0)+dt;if(A.auto>5&&W.longe(-11.5,12.6)<16){A.auto=0;A.au=!A.au;var s=W.mudo;W.mudo=1;A.bola(A.au?1:0);W.mudo=s}}};
 function acha(x,y){var m=null,d0=1.02;L.forEach(function(p){var d=Math.hypot((p.x-x)*(p.t==='rampa'||p.t==='esteira'?.75:1),p.y-y);if(d<d0){d0=d;m=p}});return m}
 A.nova=function(t){if(L.length>25){W.som('no');return null}var p=A.poe(t,0,0,0);p.pg=1;peg=p;mv=1;px=py=0;return p};
 A.livreEm=function(){for(var i=0;i<60;i++){var x=-3+(i*2.7%6),y=1.2+(i*1.3%3.8);if(L.every(function(p){return Math.hypot(p.x-x,p.y-y)>1.1}))return[x,y]}return[0,3]};
 A.baixa=function(x,y){if(Math.abs(x-fx)<.7&&y>h-1){peg='f';mv=0;return}peg=acha(x,y);mv=0;if(peg){px=peg.x-x;py=peg.y-y;A.x0=x;A.y0=y}};
 A.move=function(x,y){if(!peg)return;if(peg==='f'){fx=lim(x,-w/2+.5,w/2-.5);funil.position.x=fx;return}if(!mv&&Math.hypot(x-A.x0,y-A.y0)<.16)return;mv=1;peg.pg=1;peg.x=x+px;peg.y=y+py;pos(peg)};
 A.solta=function(fora){var p=peg;peg=null;if(!p)return;if(p==='f'){A.guarda();return}if(!mv){p.r++;W.som('clac');pos(p);p.k=.4;if(!S.vq){S.vq=1}A.guarda();return}p.pg=0;if(fora||p.y<-.15||p.y>h+.3||Math.abs(p.x)>w/2+.5){A.tira(p);W.som('some');A.guarda();return}p.x=lim(Math.round(p.x*4)/4,-w/2+.5,w/2-.5);p.y=lim(Math.round(p.y*4)/4,.35,h-1);pos(p);W.som('poe');W.usa(TI[p.t].n);A.guarda();if(!S.vq){S.vq=1;W.fala('maq1')}};
 A.tem=function(){return peg&&peg!=='f'&&mv};A.cancela=function(){peg=null};return A})();
/* ================= ENGRENAGENS ================= */
var EN=(function(){var w=8,h=5,A={id:'eng',x:-5,z:-3.4,r:2.9,w:w,h:h,ajuda:'eng0',nome:'Engrenagens',fo:[-4.4,4.4,-1.75,7.1]},g=new T.Group(),ry=0;W.po(g,-5,2.15,-9.4,ry);A.g=g;g.add(quadroP(w,h,K.RX,0xF3EEFF,2.1));W.col(-5,-9.8,8.8,1,8);
 var N=[8,12,18],CR=[K.AM,K.AZ,K.VM],L=[],on=0,te=0,travou=0;
 function add(n,cor,x,y,fixo,mi){var o={n:n,r:n*.0625,x:x,y:y,f:fixo,m:W.dentada(n,cor,.26,mi),a:0};o.m.position.set(x,y,-.1);g.add(o.m);L.push(o);return o}
 var mot=add(12,K.LA,-3,1,'motor',K.AM);g.add(M.novo().add('r',[.8,.5,.4,.1],K.NV,-3,.1,.1).fim());
 var al=new T.Group();al.position.set(-3.95,.35,.3);al.add(M.novo().add('b',[.12,.9,.12],K.CZ,0,.45,0).add('s',[.18],K.VM,0,.95,0).fim());g.add(al);
 var alvo=[add(12,K.VD,2.7,1,'esteira',K.AM),add(12,K.VD,-2.7,4.05,'mesa'),add(12,K.VD,2.9,4,'vento')];
 /* eixo que desce até a esteira de verdade */
 g.add(M.novo().add('b',[.1,1.7,.1],K.NV,2.45,.1,.3,{e:.02}).add('b',[.1,1.7,.1],K.NV,2.95,.1,.3,{e:.02}).fim());var rol=W.dentada(8,K.LA,.2);rol.position.set(2.7,-.75,1.55);g.add(rol);g.add(M.novo().add('c',[.08,.08,1.5,8],K.CZ,2.7,-.75,.85,{x:PI/2}).fim());
 /* mesa giratória e ventilador da fábrica */
 var mesa=new T.Group();mesa.position.set(-2.7,5.45,-.5);g.add(mesa);g.add(M.novo().add('c',[.5,.7,.4,16],K.NV,-2.7,5.15,-.5).fim());mesa.add(M.novo().add('c',[1.35,1.35,.16,26],K.CZ,0,0,0).fim());['robo','dino','gato','fog'].forEach(function(k,i){var b=W.brinq(k,[K.VM,K.VD,K.AM,K.AZ][i]);b.scale.setScalar(.72);b.position.set(.85*Math.cos(i*PI/2),.1,.85*Math.sin(i*PI/2));mesa.add(b)});
 g.add(M.novo().add('c',[.08,.08,1.2,8],K.CZ,2.9,5.2,-.4).add('t',[.8,.08,26],K.AZ,2.9,6.2,0,{e:.02}).add('b',[1.5,.05,.05],K.AZ,2.9,6.2,-.14,E0).add('b',[.05,1.5,.05],K.AZ,2.9,6.2,-.14,E0).fim());var hel=M.novo();for(var i=0;i<4;i++)hel.add('b',[.26,.6,.05],K.AM,.36*Math.sin(i*PI/2),.36*Math.cos(i*PI/2),0,{z:-i*PI/2});hel.add('c',[.13,.13,.2,12],K.NV,0,0,0,{x:PI/2});hel=hel.fim();hel.position.set(2.9,6.2,0);g.add(hel);
 A.icone=function(i){return W.dentada(N[i],CR[i],.26)};
 (S.en||[[2,-1.275,1.735]]).forEach(function(q){if(N[q[0]])add(N[q[0]],CR[q[0]],q[1],q[2]).i=q[0]});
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
 A.nova=function(i){if(trancado())return null;if(L.length>18){W.som('no');return null}var o=add(N[i],CR[i],0,-3);o.i=i;o.pg=1;peg=o;mv=1;px=py=0;return o};
 function boa(i,x,y){/* cabe e não trava a corrente */var o={r:N[i]*.0625};if(!livre(o,x,y))return false;var z={r:o.r,x:x,y:y};L.push(z);rede();var ok=!travou;L.splice(L.indexOf(z),1);rede();return ok}
 A.livreEm=function(i){/* toque simples: fecha a corrente quando dá, senão encaixa na última */var r=N[i]*.0625,o={r:r},b=null;alvo.forEach(function(q){if(b||q.lig)return;ord.forEach(function(e){if(b)return;var p=e.o,ra=p.r+r,rb=q.r+r,dx=q.x-p.x,dy=q.y-p.y,D=Math.hypot(dx,dy);if(D>ra+rb||D<Math.abs(ra-rb))return;var u=(ra*ra-rb*rb+D*D)/(2*D),H=Math.sqrt(Math.max(0,ra*ra-u*u));[1,-1].forEach(function(s){var x=p.x+(u*dx-s*H*dy)/D,y=p.y+(u*dy+s*H*dx)/D;if(!b&&boa(i,x,y))b=[x,y]})})});for(var k=ord.length-1;k>=0&&!b;k--){var p=ord[k].o;for(var a=0;a<24&&!b;a++){var t=.35+(a%2?-1:1)*a*.13,x=p.x+(p.r+r)*Math.cos(t),y=p.y+(p.r+r)*Math.sin(t);if(boa(i,x,y))b=[x,y]}}return b||[0,3]};
 function trancado(){if(on&&!travou){W.som('no');W.fala('eng7');return 1}return 0}
 A.baixa=function(x,y){if(Math.hypot(x+3.95,y-.9)<.75){A.liga();return}peg=null;var b=9;L.forEach(function(o){if(o.f)return;var d=Math.hypot(o.x-x,o.y-y);if(d<o.r+.15&&d<b){b=d;peg=o}});if(!peg&&Math.hypot(x+3,y-1)<.8){A.liga();return}mv=0;if(peg&&trancado())peg=null;if(peg){px=peg.x-x;py=peg.y-y;ult=[peg.x,peg.y]}};
 A.move=function(x,y){if(!peg)return;mv=1;peg.pg=1;peg.x=x+px;peg.y=y+py;peg.m.position.set(peg.x,peg.y,.35)};
 A.solta=function(fora){var o=peg;peg=null;if(!o)return;o.pg=0;if(!mv)return;if(fora||o.y<-.1){var i=L.indexOf(o);L.splice(i,1);some(o.m);W.som('some')}else{var m=encaixa(o);if(!m){var k=L.indexOf(o);L.splice(k,1);some(o.m);W.som('some')}else{o.x=m[0];o.y=m[1];o.m.position.set(o.x,o.y,-.1);W.som('poe');W.usa('eng')}}rede();if(travou&&on){W.som('no');W.fala('eng5')}A.guarda()};
 A.tem=function(){return peg&&mv};A.cancela=function(){peg=null};
 A.liga=function(){on=!on;S.lig=on?1:0;if(!on)W.usa('cadeado');W.som('clac');W.usa('alavanca');W.usa('motor');rede();if(on&&travou){W.som('no');W.fala('eng5')}A.mudou&&A.mudou(on)};A.ligada=function(){return on};
 A.limpa=function(){if(trancado())return;L.slice().forEach(function(o){if(!o.f){L.splice(L.indexOf(o),1);some(o.m)}});rede();A.guarda()};
 A.magica=function(){if(trancado())return;A.limpa();[[2,-2.35,2.76],[1,-.62,3.55]].forEach(function(){});var o;[[2,-1.275,1.735],[2,.975,1.735]].forEach(function(q){o=add(N[q[0]],CR[q[0]],q[1],q[2]);o.i=q[0]});rede();[1,0,1,2,0].forEach(function(i){var p=A.livreEm(i);if(p[0]===0&&p[1]===3)return;o=add(N[i],CR[i],p[0],p[1]);o.i=i;rede()});A.guarda()};
 /* a esteira de verdade depende daqui */
 A.dica=function(){if(A.anda())return'';if(alvo[0].lig)return'lig';if(on&&!travou)return'lig';for(var i=2;i>=0;i--){var p=A.livreEm(i),z={r:N[i]*.0625,x:p[0],y:p[1]};L.push(z);rede();var ok=alvo[0].lig&&!travou;L.splice(L.indexOf(z),1);rede();if(ok)return i}return'mag'};
 A.anda=function(){return on&&!travou&&alvo[0].lig?1:0};A.falta=function(){return!alvo[0].lig};var cai=[];
 A.quebra=function(){var o=null;for(var i=L.length-1;i>=0&&!o;i--){if(L[i].i==null)continue;var k=L.splice(i,1)[0];rede();if(!alvo[0].lig)o=k;else{L.splice(i,0,k);rede()}}if(!o)return 0;cai.push({m:o.m,v:1.5});W.som('no');rede();A.guarda();return 1};
 on=!!S.lig;rede();
 A.quadro=function(dt,t){al.rotation.z+=((on?-.75:.55)-al.rotation.z)*Math.min(1,dt*9);var roda=on&&!travou,k=roda?1:0;A.v=(A.v||0)+(k-(A.v||0))*Math.min(1,dt*2.5);te+=dt*A.v*1.5;
  ord.forEach(function(q){var o=q.o;if(!q.d)o.a=te;else{var d=q.d,f=Math.atan2(o.y-d.y,o.x-d.x);o.a=f+PI+PI/o.n-(d.n/o.n)*(d.a-f)}o.m.rotation.z=o.a+(travou&&on?.05*Math.sin(t*55):0)});
  alvo.forEach(function(o,i){var v=o.lig?A.v*1:0;o.w=(o.w||0)+(v-(o.w||0))*Math.min(1,dt*3);if(o.w>.6&&!o.fez){o.fez=1;if(A.on)W.festa(g,o.x,o.y+1.5);if(A.on)W.fala(i===0&&LI.b?'eng8':['eng1','eng2','eng3'][i]);if(alvo.every(function(q){return q.fez})&&!S.e3){S.e3=1;W.salva();setTimeout(function(){W.fala('eng4')},3400)}}if(o.w<.05)o.fez=0});
  rol.rotation.z-=dt*2.2*alvo[0].w;mesa.rotation.y+=dt*1.5*alvo[1].w;hel.rotation.z-=dt*13*alvo[2].w;A.vel=Math.min(1,Math.abs(alvo[0].w));for(var i=cai.length-1;i>=0;i--){var c=cai[i];c.v-=9*dt;c.m.position.y+=c.v*dt;c.m.position.z+=dt*1.2;c.m.rotation.z+=dt*4;if(c.m.position.y<-3){some(c.m);cai.splice(i,1)}}};return A})();
/* ================= LINHA: esteira principal, brinquedo e pedido ================= */
var LI=W.linha={b:null},andaE=W.esteira(W.molde0,-13.6,7.4,-7,1,1.15,K.AZ);W.col(-3.1,-7,21,1.3,1.1,false);
var CP=W.cores=[0xE2483D,0xFFC83D,0x34B36A,0x2F80ED,0x8B6BE0,0xFF8FB8];
function novoPed(){var o=S.pd||[],a,b,i=0;do{a=Math.floor(Math.random()*5);b=Math.floor(Math.random()*6)}while(++i<20&&(a===o[0]||b===o[1]));S.pd=[a,b];W.salva()}if(!S.pd)S.pd=[0,3];LI.novoPed=novoPed;
LI.solta=function(m,c,k){var g=W.brinq(W.moldes[m],CP[c]);g.scale.setScalar(k);g.position.set(-11.9,1.02,-7);W.cena.add(g);LI.b={m:m,c:c,k:k,g:g,x:-11.9,f:'esteira'};if((S.np||0)>2&&S.np%2===1&&S.qb!==S.np&&EN.anda()){S.qb=S.np;LI.qt=1}S.bq=[m,c,k];W.salva()};
/* ================= CÉLULA DO BRAÇO ================= */
var DA=(function(){var A={id:'braco',x:8,z:-3.3,r:2.8,ajuda:'bra0',nome:'Programar o Braço',fo:[-3.3,3.3,.25,6.1]},g=new T.Group();W.po(g,8,0,-7,0);A.g=g;var XS=[-2.2,-1.1,0,1.1,2.2],m=W.molde0;
 /* mesa e grade de proteção */
 m.add('b',[3.5,.16,1.4],K.CZ,9.35,.92,-7).add('b',[.16,.86,1.1],K.CE,8.2,.43,-7).add('b',[.16,.86,1.1],K.CE,10.8,.43,-7);XS.forEach(function(x,i){m.add('b',[.8,.03,.8],i<2?K.AM:K.AC,8+x,1.012+(i<2?.004:0),-7,E0)});
 W.grade(m,4.3,-10.4,11.9,-10.4,2.2);W.grade(m,4.3,-10.4,4.3,-7.9,2.2);W.grade(m,11.9,-10.4,11.9,-5.4,2.2);m.add('b',[7.7,.5,.18],K.AM,8.1,.28,-5.5);for(var i=0;i<12;i++)m.add('b',[.3,.5,.19],K.PR,4.6+i*.64,.28,-5.5,{e:0,z:-.5});W.col(8.1,-5.5,7.8,.4,1.4,false);W.col(8,-8.6,7.6,3.4,2.2,false);
 var to=W.torre(11.9,2.2,-5.4),b=W.braco();b.position.set(0,.35,-1.35);b.scale.setScalar(1.5);g.add(b);g.add(M.novo().add('b',[2.9,.36,1.9],K.NV,0,.18,-1.35).fim());var j=b.j,L1=1.25*1.5,L2=1.05*1.5,OY=.35+.87*1.5,GA=1.62;
 var col=2,hx=0,hy=3.75,gr=0,gg=0,tem=null,act=null,fe=0,cc=3,dito={},par=0;
 var cx=new T.Group();cx.add(W.caixa());var mc=W.marca('m',.3,0,.17,.49);cx.add(mc);g.add(cx);function poeCaixa(){cc=(S.np||0)<1?3:3+Math.floor(Math.random()*2);cx.position.set(XS[cc],1.02,0)}poeCaixa();
 /* seta que mostra para onde ir: brinquedo, depois caixa */
 var set=M.novo().add('c',[.0001,.3,.36,4],K.AM,0,0,0,{x:PI}).add('b',[.2,.34,.2],K.AM,0,.32,0).fim(false);g.add(set);
 A.chegou=function(b,c){A.bq={g:b.g,col:c,b:b};dito={};par=0;g.updateMatrixWorld();g.attach(b.g);b.g.position.set(XS[c],1.02,0);b.g.rotation.y=0;if(A.on)W.fala('bra0');A.mudou&&A.mudou()};
 A.temBrinq=function(){return!!A.bq};A.pecaEm=function(){return A.bq?A.bq.col:-1};A.caixaEm=function(){return cc};A.segurando=function(){return!!tem};A.festa=function(){return fe>0};
 A.alvo=function(){return!A.bq||fe>0?-1:tem?cc:A.bq.col};A.dica=function(){var a=A.alvo();return a<0||act?'':a<col?'esq':a>col?'dir':'mao'};
 A.vai=function(n){n=Math.max(0,Math.min(4,n));if(act||fe>0||n===col)return;col=n;par=0;W.som('bip');W.usa('robo')};A.mexe=function(d){A.vai(col+d)};
 A.mao=function(){if(act||fe>0)return;act={t:0,s:!!tem};par=0;W.usa('robo')};
 function diz(k){if(!dito[k]&&A.on){dito[k]=1;W.fala(k)}}
 function ik(x,y){var dy=y-OY,d=Math.min(Math.hypot(x,dy),L1+L2-.02),a=Math.atan2(-x,dy),c1=(L1*L1+d*d-L2*L2)/(2*L1*d),c2=(L1*L1+L2*L2-d*d)/(2*L1*L2),s=x>=0?1:-1,q=function(v){return Math.acos(Math.max(-1,Math.min(1,v)))};return[a+s*q(c1),-s*(PI-q(c2))]}
 A.quadro=function(dt,t){to.cor(act?1:0,t);var ty=3.75,al=A.alvo();
  if(act){act.t+=dt/1.05;var f=act.t,base=1.02+GA+(tem&&col===cc?.1:0);if(f<.42)ty=3.75-(3.75-base)*Math.sin(f/.42*PI/2);else{ty=f<.6?base:base+(3.75-base)*Math.sin(Math.min(1,(f-.6)/.4)*PI/2);
   if(!act.f){act.f=1;if(!act.s){gr=1;W.som('clac');if(A.bq&&A.bq.col===col){tem=A.bq;dito.bra4=1;diz('bra5')}else W.fala('bra2')}else{gr=0;W.som('poe');tem.col=col;tem.g.position.set(XS[col],col===cc?1.1:1.02,0);tem=null;if(col===cc)act.ok=1;else dito.bra4=0}A.mudou&&A.mudou()}}
   if(f>=1){var ok=act.ok;act=null;gr=tem?1:0;if(ok){fe=3.2;W.festa(g,XS[cc],2.4);W.fala('bra1')}}}
  else if(al>=0&&al===col&&Math.abs(XS[col]-hx)<.1)diz(tem?'bra6':'bra4');
  var da=0;if(fe>0){da=Math.sin(t*9);hx=hx*.8+.2*Math.sin(t*4.5)*1.1;ty=3.5+.25*Math.abs(da)}else hx+=(XS[col]-hx)*Math.min(1,dt*8);if(!act&&fe<=0)ty=3.75+.05*Math.sin(t*2);hy+=(ty-hy)*Math.min(1,dt*18);
  var a=ik(hx,hy);j.o.rotation.z=a[0];j.c.rotation.z=a[1];j.h.rotation.z=-a[0]-a[1]+da*.25;gg+=((gr?1:0)-gg)*Math.min(1,dt*14);j.d[0].rotation.z=-.38+.42*gg;j.d[1].rotation.z=.38-.42*gg;if(tem)tem.g.position.set(hx,hy-GA,0);
  set.visible=al>=0&&!act;if(set.visible)set.position.set(XS[al],(tem?2:2.35)+.14*Math.sin(t*6),.62);
  var hu=fe>0||tem?'feliz':t%4<.13?'pisca':'n';if(hu!==A.hu){A.hu=hu;b.face(hu)}
  if(fe>0){fe-=dt;var o=A.bq;if(fe<1.9){cx.position.x+=dt*2.6;o.g.position.x=cx.position.x}if(fe<=0){fe=0;W.cena.attach(o.g);A.bq=null;LI.chega(o.b);poeCaixa();A.mudou&&A.mudou()}}};
 /* dedo direto no Braço: arrasta para o lado, toca no brinquedo ou na caixa */
 var dx0=null,mex=0;function perto(x){var m=0;XS.forEach(function(v,i){if(Math.abs(v-x)<Math.abs(XS[m]-x))m=i});return m}
 A.baixa=function(x){dx0=x;mex=0;if(perto(x)===col&&A.alvo()===col)mex=2;else A.vai(perto(x))};A.move=function(x){if(dx0===null)return;if(Math.abs(x-dx0)>.5)mex=1;if(mex===1)A.vai(perto(x))};A.solta=function(){if(mex===2)A.mao();dx0=null};A.cancela=function(){dx0=null};A.tem=function(){return 0};A.limpa=A.magica=function(){};return A})();
W.celula=DA;W.marca('k',1.9,8,.62,-7.4,0);
/* ================= INJETORA ================= */
var IN=(function(){var A={id:'inj',x:-15.6,z:-3.4,r:2.7,ajuda:'inj0',nome:'Fazer brinquedo',fo:[-2.5,5,.3,5.6]},g=new T.Group();W.po(g,-15.6,0,-7.4,0);A.g=g;
 g.add(M.novo().add('r',[6,1.1,2.2,.14],K.AZ,0,.55,0).add('b',[6.2,.14,2.4],K.NV,0,1.14,0).add('r',[6,1,1.6,.16],K.AZ,0,4.1,-.3).add('b',[.4,2.6,1.6],K.NV,-2.8,2.5,-.3).add('b',[.4,2.6,1.6],K.NV,2.8,2.5,-.3).add('b',[5.4,2.4,.1],0xEAF5FF,0,2.4,-1,E0).add('c',[.09,.09,5.2,10],K.CZ,0,3.3,-.5,{z:PI/2}).add('c',[.09,.09,5.2,10],K.CZ,0,1.6,-.5,{z:PI/2}).add('c',[.55,.24,.9,16],K.AM,1.5,5.1,-.3).add('c',[.2,.2,.3,12],K.CZ,1.5,4.65,-.3).fim());W.col(-15.6,-7.4,6.2,2.4,4.6);var to=W.torre(-18.2,4.6,-7.7);
 var gra=[];for(var i=0;i<14;i++){var q=new T.Mesh(new T.SphereGeometry(.1,8,6),new T.MeshLambertMaterial({color:0xffffff}));q.position.set(1.5+(Math.random()-.5)*.7,5.5+Math.random()*.16,-.3+(Math.random()-.5)*.7);g.add(q);gra.push(q)}
 function meta(s){var q=new T.Group();q.add(M.novo().add('r',[1.15,1.75,1.3,.1],K.CZ,s*.66,0,0).add('b',[.2,1.95,1.5],K.CE,s*1.34,0,0).fim());q.position.set(s*1.25,2.4,-.1);g.add(q);return q}
 var ma=meta(-1),mb=meta(1),por=new T.Mesh(new T.PlaneGeometry(4,2.3),new T.MeshBasicMaterial({color:0x9BD8FF,transparent:true,opacity:.32}));por.position.set(0,2.4,.86);por.visible=false;g.add(por);
 var bar=new T.Group();bar.position.set(-1.7,4.1,.55);g.add(bar);bar.add(M.novo().add('r',[3.6,.5,.1,.12],K.PR,1.7,0,0,{e:.03}).fim());var ch=new T.Mesh(new T.PlaneGeometry(3.3,.3),new T.MeshBasicMaterial({color:K.VD}));ch.geometry.translate(1.65,0,0);ch.position.set(.05,0,.07);bar.add(ch);
 var mo=S.pdm==null?1:S.pdm,co=S.pdc==null?0:S.pdc,fase='livre',k=0,seg=0,tt=0,pre=null;A.escolhe=function(q,v){if(fase!=='livre')return;if(q==='m')mo=v;else co=v;S.pdm=mo;S.pdc=co;W.som('bip');mostra();W.salva()};A.sel=function(){return[mo,co]};
 function mostra(){if(pre)some(pre);pre=W.brinq(W.moldes[mo],CP[co]);pre.position.set(0,1.6,-.1);g.add(pre);gra.forEach(function(q){q.material.color.setHex(CP[co])});A.mudou&&A.mudou()}mostra();
 A.ocupada=function(){return!!LI.b||fase!=='livre'};A.pronto=function(){return fase==='pronto'};
 var alvoE=new T.Mesh(new T.RingGeometry(.42,.6,28),new T.MeshBasicMaterial({color:K.AM,side:T.DoubleSide}));alvoE.rotation.x=-PI/2;alvoE.position.set(3.7,1.06,.4);g.add(alvoE);var sE=M.novo().add('c',[.0001,.36,.42,4],K.AM,0,0,0,{x:PI}).add('b',[.24,.4,.24],K.AM,0,.38,0).fim(false);g.add(sE);alvoE.visible=sE.visible=false;var pg=null,mv=0;
 function manda(){var p=new T.Vector3();pre.getWorldPosition(p);LI.solta(mo,co,pre.k);LI.b.f='pulo';LI.b.p0=p;LI.b.g.position.copy(p);W.som('boing');fase='livre';k=0;pre.position.set(0,1.6,-.1);A.mudou&&A.mudou()}
 A.segura=function(v){if(v&&fase==='pronto'){W.fala('inj1');return}if(v&&fase==='livre'){if(LI.b){W.som('no');W.fala('inj2');return}fase='fecha';tt=0;k=0;W.usa('injetora');W.som('clac')}seg=v};
 A.quadro=function(dt,t){tt+=dt;to.cor(fase==='livre'?0:1,t);var ab=1.25,px=-4;pre.visible=fase==='livre'||fase==='abre'||fase==='pronto';pre.rotation.y=fase==='livre'?.5*Math.sin(t*1.2):0;pre.scale.setScalar(fase==='livre'?1.1+.03*Math.sin(t*3):pre.k||.01);
  if(fase==='fecha'){var f=Math.min(1,tt/.6);ab=1.25-1.2*f;px=-4+4*f;if(f>=1){fase='enche';tt=0;W.som('cai')}}
  if(fase==='enche'){ab=.05;px=0;if(seg&&k<1){k=Math.min(1,k+dt/2.1);W.motorzinho(1);gra.forEach(function(q){q.position.y=5.5+Math.random()*.16})}else W.motorzinho(0);if((!seg&&k>.12)||k>=1){fase='abre';tt=0;pre.k=.6+.65*k;W.motorzinho(0);W.som('ok')}else if(!seg&&tt>1.2)fase='livre'}
  if(fase==='abre'){var h=Math.min(1,tt/.6);ab=.05+1.2*h;px=-4*h;if(tt>.7){fase='pronto';tt=0;W.fala('inj1');A.mudou&&A.mudou()}}
  var pn=fase==='pronto';alvoE.visible=sE.visible=pn;if(pn){alvoE.scale.setScalar(1+.14*Math.sin(t*6));sE.position.set(3.7,2.5+.2*Math.sin(t*6),.4);if(!pg){pre.position.x+=(0-pre.position.x)*Math.min(1,dt*8);pre.position.y+=(1.6+.28*Math.abs(Math.sin(t*4))-pre.position.y)*Math.min(1,dt*12);pre.position.z+=(.5-pre.position.z)*Math.min(1,dt*8);if(tt>9&&A.on){tt=0;W.fala('inj1')}}}
  ma.position.x=-ab;mb.position.x=ab;por.visible=px>-3.9;por.scale.x=Math.max(.01,1+px/4);por.position.x=px/2;ch.scale.x=Math.max(.001,k);ch.material.color.setHex(k>.98?K.VM:K.VD)};
 A.baixa=function(x,y){if(fase!=='pronto')return;if(Math.hypot(x-pre.position.x,y-pre.position.y-.6)<1.25){pg=[pre.position.x-x,pre.position.y-y,x,y];mv=0;W.som('bip')}else if(x>2.6&&y<3)manda()};A.move=function(x,y){if(!pg)return;if(Math.hypot(x-pg[2],y-pg[3])>.25)mv=1;pre.position.set(x+pg[0],Math.max(.9,y+pg[1]),1.1)};A.solta=function(){if(!pg)return;pg=null;tt=0;/* soltou perto da esteira, ou só tocou nele: vai */if(!mv||pre.position.x>1.9)manda();else W.som('no')};A.limpa=A.magica=function(){};A.tem=function(){return 0};A.cancela=function(){seg=0;pg=null};return A})();
/* a marca em cada parada */
W.marca('k',3.4,-15.6,.6,-6.28);W.marca('k',2.3,-8.2,.42,-6.36);W.marca('k',2.3,-1.4,.42,-6.36);
/* ================= PRATELEIRA E ANDAMENTO DA LINHA ================= */
(function(){var m=W.molde0,i;for(i=0;i<4;i++)m.add('b',[5.2,.12,1.3],K.MD,15.9,.5+i*1.12,-13.3);m.add('b',[.14,4.6,1.4],K.AZ,13.25,2.3,-13.3).add('b',[.14,4.6,1.4],K.AZ,18.55,2.3,-13.3);W.col(15.9,-13.3,5.5,1.6,4.6);var L=[],v=null;S.pr=S.pr||[];
 function onde(i){return[13.95+(i%6)*.78,.57+[2,1,3,0][Math.floor(i/6)%4]*1.12,-13.15]}function por(q,i){var g=W.brinq(W.moldes[q[0]],CP[q[1]]),p=onde(i);g.scale.setScalar(.62*q[2]);g.position.set(p[0],p[1],p[2]);W.cena.add(g);return g}S.pr.forEach(function(q,i){L.push(por(q,i))});
 LI.chega=function(b){if(S.pr.length>23){S.pr.shift();some(L.shift());L.forEach(function(g,i){var p=onde(i);g.position.set(p[0],p[1],p[2])})}S.pr.push([b.m,b.c,+b.k.toFixed(2)]);var p=onde(S.pr.length-1);v={g:b.g,a:b.g.position.clone(),b:new T.Vector3(p[0],p[1],p[2]),s:b.k,t:0,e:.62*b.k};L.push(b.g);LI.b=null;S.bq=null;var ok=b.m===S.pd[0]&&b.c===S.pd[1];S.np=(S.np||0)+1;if(ok){S.est=(S.est||0)+1;novoPed()}W.fala(ok?'fim1':'fim2');W.salva();W.pedido&&W.pedido(ok)};
 var to1=W.torre(-.4,2.6,-10.1);m.add('b',[.3,2.6,.3],K.NV,-.4,1.3,-10.1);W.vivos.push(function(t,dt){var vl=EN.vel||0;andaE(dt*3*vl);
  if(v){v.t+=dt/1.5;var f=Math.min(1,v.t);v.g.position.lerpVectors(v.a,v.b,f);v.g.position.y+=2.6*Math.sin(f*PI);v.g.scale.setScalar(v.s+(v.e-v.s)*f);v.g.rotation.set(0,f*PI*4,0);if(f>=1){v.g.rotation.y=0;v=null}}
  var b=LI.b;to1.cor(EN.anda()?0:b&&b.f==='esteira'?2:1,t);if(!b)return;
  if(b.f==='pulo'){b.t=(b.t||0)+dt/.55;var q=Math.min(1,b.t);b.g.position.lerpVectors(b.p0,new T.Vector3(-11.9,1.02,-7),q);b.g.position.y+=.7*Math.sin(q*PI);b.g.rotation.y=0;if(q>=1){b.f='esteira';b.x=-11.9;W.som('poe');W.fala(EN.anda()?'inj4':'inj3')}}
  if(b.f==='esteira'){b.x+=dt*3*vl;b.g.position.x=b.x;b.g.position.y=1.02+(vl>.3?.02*Math.abs(Math.sin(t*14)):0);if(LI.qt&&EN.anda()&&b.x>-9){LI.qt=0;if(EN.quebra()){W.fala('eng6');W.usa('torre')}}if(!LI.fx)LI.fx=(S.np||0)<1||Math.random()<.5?6.9:5.8;if(b.x>=LI.fx){var c=LI.fx<6?0:1;b.x=LI.fx;b.f='braco';LI.fx=0;W.usa('esteira');DA.chegou(b,c)}}});
 if(S.bq){LI.solta(S.bq[0],S.bq[1],S.bq[2]);LI.qt=0}
 /* próxima parada da produção */
 LI.onde=function(){return!LI.b?IN:LI.b.f==='braco'||EN.anda()?DA:EN};LI.st=[IN,EN,DA]})();
/* ================= SORVETERIA ================= */
var SO=(function(){var A={id:'sorvete',x:12.6,z:7,r:2.5,w:3.6,h:4.4,y0:.75,ajuda:'sor0',nome:'Hora do sorvete',fo:[-2.1,2.5,.6,4.6]},g=new T.Group(),ry=PI;W.po(g,12.6,0,11.6,ry);A.g=g;
 var m=M.novo().add('r',[3.6,1.1,1.5,.12],K.AC,0,.55,0).add('b',[3.9,.14,1.8],K.BR,0,1.16,0).add('b',[.16,3.6,.16],K.VM,-1.8,2.4,-.6).add('b',[.16,3.6,.16],K.VM,1.8,2.4,-.6).add('r',[1.5,1.7,.9,.16],K.RO,0,2.5,-.45).add('c',[.5,.5,.5,18],K.BR,-.42,3.55,-.45).add('c',[.5,.5,.5,18],0xFFE1EC,.42,3.55,-.45);for(var i=0;i<7;i++)m.add('b',[.62,.12,2.2],i%2?K.BR:K.VM,-1.86+i*.62,4.45,.1,{x:.26,e:.02});g.add(m.fim());W.col(12.6,11.7,3.8,2,3.4);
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
W.at.push(IN,EN,DA,MQ,SO);W.cena.add(W.molde0.fim())};
})();
