/* Parque das Invenções: cenário, turma do Mecatroninha e brinquedos soltos. Medidas em metros. */
(function(){'use strict';
var T=THREE,M=MOLDE,PI=Math.PI,E0={e:0};
var K=window.COR={AZ:0x2F80ED,CL:0x5CC3FF,LA:0xFF8A1F,NV:0x24406E,AM:0xFFC83D,BR:0xFFFFFF,CZ:0xB9C6D8,CE:0x7F93B3,VD:0x34B36A,VM:0xE2483D,MD:0xC98F54,RO:0xFF8FB8,RX:0x8B6BE0,PR:0x0B1F45,AC:0xCFE6FB};
var W=window.PARQUE={cols:[],vivos:[],at:[],bolas:[],teclas:[]},cena;
W.col=function(x,z,w,d,h,v,y){W.cols.push({a:x-w/2,b:x+w/2,c:y||0,d:(y||0)+h,e:z-d/2,f:z+d/2,v:v!==false&&h>1.8})};
function po(g,x,y,z,ry){g.position.set(x,y,z);if(ry)g.rotation.y=ry;cena.add(g);return g}W.po=po;
function arv(m,x,z,k,c){m.add('c',[.17*k,.24*k,1.5*k,8],K.MD,x,.75*k,z).add('s',[1.05*k,1],c,x,2.1*k,z).add('s',[.72*k,1],c,x+.62*k,1.75*k,z+.2*k).add('s',[.68*k,1],c,x-.6*k,1.8*k,z-.12*k)}
function engre(m,r,n,c,x,y,z,o){m.add('c',[r,r,.24,28],c,x,y,z,o)}
/* disco dentado (de pé, eixo z) */
W.dentada=function(n,cor,esp,miolo){var r=n*.0625,s=new T.Shape(),a=2*PI/n,ri=r-.075,re=r+.07,i;for(i=0;i<n;i++){var b=i*a;[[ri,-.5],[ri,-.27],[re,-.15],[re,.15],[ri,.27]].forEach(function(q,j){var t=b+q[1]*a,x=q[0]*Math.cos(t),y=q[0]*Math.sin(t);if(!i&&!j)s.moveTo(x,y);else s.lineTo(x,y)})}s.closePath();
 var g=new T.Group(),geo=new T.ExtrudeGeometry(s,{depth:esp||.26,bevelEnabled:false}),n2=geo.attributes.position.count,C=new Float32Array(n2*3),c=new T.Color(cor);for(i=0;i<n2;i++){C[i*3]=c.r;C[i*3+1]=c.g;C[i*3+2]=c.b}geo.setAttribute('color',new T.BufferAttribute(C,3));
 var me=new T.Mesh(geo,M.tom);me.castShadow=true;g.add(me);var lin=new T.LineSegments(new T.EdgesGeometry(geo,40),new T.LineBasicMaterial({color:K.PR}));g.add(lin);
 var d=M.novo().add('c',[r*.62,r*.62,.05,24],miolo||K.BR,0,0,(esp||.26)+.02,{x:PI/2,e:.02}).add('c',[.13,.13,.2,14],K.NV,0,0,(esp||.26)+.05,{x:PI/2,e:0});for(i=0;i<3;i++)d.add('c',[r*.13,r*.13,.07,10],cor,r*.4*Math.cos(i*2.094+.5),r*.4*Math.sin(i*2.094+.5),(esp||.26)+.05,{x:PI/2,e:0});g.add(d.fim(false));return g};
/* rosto desenhado: olhos e boca, muda de humor */
function rosto(w,h,fundo,sobr){var cv=document.createElement('canvas');cv.width=256;cv.height=Math.round(256*h/w);var x=cv.getContext('2d'),tx=new T.CanvasTexture(cv),H=cv.height,me=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tx,transparent:true}));
 me.humor=function(t){x.clearRect(0,0,256,H);if(fundo){x.fillStyle='#0B1F45';x.beginPath();x.roundRect(2,2,252,H-4,46);x.fill();x.fillStyle=fundo;x.beginPath();x.roundRect(11,11,234,H-22,38);x.fill()}x.lineCap='round';var y=H*.44;
  [82,174].forEach(function(a){if(t==='feliz'||t==='pisca'||t==='sono'){x.strokeStyle='#0B1F45';x.lineWidth=9;x.beginPath();if(t==='feliz')x.arc(a,y+10,20,PI*1.1,PI*1.9);else if(t==='sono')x.arc(a,y-6,19,PI*.1,PI*.9);else{x.moveTo(a-18,y);x.lineTo(a+18,y)}x.stroke()}else{x.fillStyle='#0B1F45';x.beginPath();x.arc(a,y,26,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(a,y,20,0,7);x.fill();x.fillStyle='#0B1F45';x.beginPath();x.arc(a+3,y+2,12,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(a+7,y-3,5,0,7);x.fill()}});
  if(sobr==='vovo'){x.strokeStyle='#0B1F45';x.lineWidth=6;[82,174].forEach(function(a){x.beginPath();x.arc(a,y,36,0,7);x.stroke()});x.beginPath();x.moveTo(118,y);x.lineTo(138,y);x.stroke();x.fillStyle='#fff';x.lineWidth=5;x.beginPath();x.ellipse(100,H*.75,32,14,.25,0,7);x.ellipse(156,H*.75,32,14,-.25,0,7);x.fill();x.stroke()}
  else{x.strokeStyle='#0B1F45';x.lineWidth=8;x.beginPath();if(t==='feliz'){x.fillStyle='#E2483D';x.arc(128,H*.66,26,0,PI);x.closePath();x.fill();x.stroke()}else{x.arc(128,H*.6,24,.4,2.74);x.stroke()}}
  if(sobr==='bochecha'){x.fillStyle='#FF8A5C99';[44,212].forEach(function(a){x.beginPath();x.arc(a,H*.7,15,0,7);x.fill()})}tx.needsUpdate=true};me.humor('n');return me}
/* Pino criança */
W.pino=function(){var g=new T.Group(),co=M.novo();co.add('r',[.66,.62,.42,.12],K.LA,0,.78,0).add('r',[.46,.24,.04,.06],K.AC,0,.86,.22,{e:.025}).add('b',[.1,.022,.01],K.PR,-.15,.86,.25,E0).add('b',[.022,.13,.01],K.PR,-.07,.88,.25,{e:0,z:-.45}).add('b',[.022,.16,.01],K.PR,-.01,.86,.25,{e:0,z:.4}).add('b',[.022,.1,.01],K.PR,.05,.85,.25,{e:0,z:-.4}).add('b',[.1,.022,.01],K.PR,.13,.86,.25,E0).add('c',[.04,.04,.04,10],K.VM,-.17,.6,.22,{x:PI/2,e:.015}).add('c',[.04,.04,.04,10],K.VD,-.05,.6,.22,{x:PI/2,e:.015}).add('r',[.17,.07,.03,.03],K.AM,.13,.6,.22,{e:.015}).add('c',[.08,.08,.16],K.CZ,0,1.15,0);g.add(co.fim());
 var cb=M.novo().add('r',[.98,.66,.56,.16],K.LA,0,.33,0,{e:.045}).add('r',[.12,.3,.26,.05],K.LA,-.54,.33,0).add('r',[.12,.3,.26,.05],K.LA,.54,.33,0).add('c',[.022,.022,.2,8],K.CZ,0,.74,0).add('s',[.085],K.AM,0,.88,0),C=cb.fim();C.position.y=1.2;var r=rosto(.82,.52,'#CFE6FB');r.position.set(0,.33,.33);C.add(r);g.add(C);
 function perna(s){var q=M.novo().add('c',[.055,.055,.34],K.CZ,0,-.17,0).add('r',[.25,.17,.34,.07],K.LA,0,-.38,.05).fim();q.position.set(s*.17,.47,0);g.add(q);return q}
 function br(s){var q=M.novo().add('c',[.07,.07,.36],K.LA,0,-.18,0).add('s',[.075],K.LA,0,0,0).add('s',[.12],K.AM,0,-.42,0).fim();q.position.set(s*.42,1,0);q.rotation.z=s*.2;g.add(q);return q}
 g.userData={cab:C,face:r.humor,pE:perna(-1),pD:perna(1),bE:br(-1),bD:br(1)};return g};
/* prêmios da cabeça */
W.chapeu=[null,function(){var g=new T.Group(),h=M.novo().add('b',[.9,.03,.14],K.VM,0,0,0).add('b',[.14,.03,.9],K.AM,0,0,0).add('s',[.06],K.NV,0,.03,0).fim();g.add(M.novo().add('c',[.34,.4,.16,18],K.AZ,0,.72,0).fim(),h);h.position.y=.98;g.gira=h;return g},
 function(){return M.novo().add('t',[.19,.045,18],K.NV,-.22,.38,.36,{e:.01}).add('t',[.19,.045,18],K.NV,.22,.38,.36,{e:.01}).add('b',[.1,.05,.05],K.NV,0,.4,.38,{e:.01}).add('b',[1.02,.07,.03],K.AM,0,.4,-.3,{e:.01}).fim()},
 function(){return M.novo().add('s',[.46,2],K.AM,0,.62,0).add('c',[.62,.62,.05,22],K.AM,0,.6,.08).add('b',[.12,.5,.95],0xFFE08A,0,.86,0,E0).fim()},
 function(){var g=W.dentada(10,K.AM,.2,K.VM);g.rotation.x=-PI/2;g.scale.setScalar(.66);g.position.y=.7;var q=new T.Group();q.add(g);return q}];
W.vovo=function(){var g=M.novo().add('c',[.52,.52,1.05,22],K.VD,0,.62,0).add('c',[.525,.525,.36,22],K.LA,0,1.3,0).add('c',[.2,.2,.18,14],K.CZ,0,1.57,0).add('b',[.2,.05,.02],K.PR,0,1.3,.53,E0).add('b',[.05,.2,.02],K.PR,0,1.3,.53,E0).add('r',[.3,.14,.36,.06],K.NV,-.22,.05,.08).add('r',[.3,.14,.36,.06],K.NV,.22,.05,.08).fim(),r=rosto(.86,.62,null,'vovo');r.position.set(0,.76,.56);g.add(r);g.face=r.humor;return g};
W.luzinha=function(){var g=M.novo().add('s',[.62,3],0xFFE066,0,1.12,0).add('c',[.3,.26,.2,16],K.CZ,0,.48,0).add('c',[.4,.52,.3,20],K.VM,0,.22,0).add('b',[.16,.14,.2],K.CZ,-.56,.22,0).add('b',[.16,.14,.2],K.CZ,.56,.22,0).fim(),r=rosto(.8,.56,null,'bochecha');r.position.set(0,1.12,.63);g.add(r);g.face=r.humor;return g};
/* Braço: robô articulado de verdade (base, ombro, cotovelo, garra) */
W.braco=function(){var g=new T.Group(),b=new T.Group(),o=new T.Group(),c=new T.Group(),h=new T.Group();g.add(M.novo().add('r',[1.9,.32,1.3,.1],K.NV,0,.16,0).fim());b.position.y=.32;g.add(b);b.add(M.novo().add('c',[.42,.62,.5,20],K.LA,0,.25,0).fim());
 o.position.y=.55;b.add(o);o.add(M.novo().add('c',[.26,.26,.5,16],K.CZ,0,0,0,{x:PI/2}).add('r',[.34,1.25,.3,.12],K.AM,0,.62,0).fim());c.position.y=1.25;o.add(c);c.add(M.novo().add('c',[.25,.25,.5,16],K.CZ,0,0,0,{x:PI/2}).add('r',[.3,1,.28,.1],K.LA,0,.5,0).fim());
 h.position.y=1.05;c.add(h);h.add(M.novo().add('r',[.95,.68,.5,.15],K.LA,0,.3,0).add('c',[.022,.022,.18,8],K.CZ,0,.72,0).add('s',[.08],K.AM,0,.85,0).add('b',[.6,.14,.3],K.NV,0,-.12,.3).fim());var r=rosto(.8,.52,'#CFE6FB');r.position.set(0,.3,.3);h.add(r);
 var d=[-1,1].map(function(s){var q=M.novo().add('b',[.1,.42,.14],K.CZ,0,-.2,0).add('b',[.2,.1,.14],K.CZ,-s*.06,-.4,0).fim();q.position.set(s*.22,-.14,.42);h.add(q);return q});
 g.j={b:b,o:o,c:c,h:h,d:d};g.face=r.humor;return g};
W.casquinha=function(){return M.novo().add('c',[.3,.06,.75,18],0xE8B06A,0,-.37,0).add('c',[.33,.31,.12,18],0xD9964A,0,.02,0).fim()};
W.parafuso=function(){var g=M.novo().add('c',[.27,.27,.17,6],K.AM,0,.26,0).add('c',[.12,.09,.46,12],0xFFE08A,0,-.05,0);for(var i=0;i<4;i++)g.add('t',[.125-.008*i,.034,14],0xE09A10,0,.1-i*.105,0,{x:PI/2+.2,e:.012});return g.fim(false)};
/* ---------- montagem ---------- */
W.monta=function(c){cena=c;W.cena=c;var i,a,m=M.novo(16);
 var ch=function(r,cor,y,x,z){var q=new T.Mesh(new T.CircleGeometry(r,48),new T.MeshLambertMaterial({color:cor}));q.rotation.x=-PI/2;q.position.set(x||0,y,z||0);q.receiveShadow=true;cena.add(q);return q};
 ch(70,0x86D36F,-.02);ch(9.6,K.PR,.004);ch(9.4,0xFBE7BE,.012);ch(3.4,0xFFD67A,.02,0,0);
 var faixa=function(x0,z0,x1,z1,w){var L=Math.hypot(x1-x0,z1-z0),g=new T.Mesh(new T.PlaneGeometry(w,L),new T.MeshLambertMaterial({color:0xFBE7BE}));g.rotation.set(-PI/2,0,0);var q=new T.Group();q.add(g);q.position.set((x0+x1)/2,.008,(z0+z1)/2);q.rotation.y=Math.atan2(x1-x0,z1-z0);g.receiveShadow=true;cena.add(q)};
 faixa(0,-8,0,-12.5,4);faixa(-8,-2.5,-13,-4,4);faixa(8,-2.5,13,-4,4);faixa(6,6,9.5,9.5,3.4);faixa(-6,6,-9.5,9.5,3.4);faixa(0,8,0,23,4);
 /* engrenagem desenhada no chão */
 var eg=W.dentada(40,K.LA,.03,0xFFD67A);eg.rotation.x=-PI/2;eg.position.y=.02;cena.add(eg);W.vivos.push(function(t){eg.rotation.z=t*.12});
 for(i=0;i<44;i++){a=i/44*2*PI;if(Math.abs(Math.sin((a-PI/2)/2))<.075)continue;var cr=[K.VM,K.AM,K.VD,K.AZ,K.RO,K.LA][i%6],fx=24.5*Math.cos(a),fz=24.5*Math.sin(a);m.add('c',[.2,.2,1.25,6],cr,fx,.62,fz).add('c',[.02,.2,.35,6],0xF3D3A0,fx,1.42,fz).add('b',[3.5,.14,.1],K.BR,fx,.75,fz,{y:PI/2-a,e:.02})}
 for(i=0;i<30;i++){a=i/30*2*PI+.1;var R=29+(i*7%5)*1.7;if(Math.sin(a)>.93)continue;arv(m,R*Math.cos(a),R*Math.sin(a),1.2+(i%3)*.25,[0x4FB95A,0x3FA66B,0x6CC95F][i%3])}
 [[-6.5,-15],[6.6,-15.5],[-18.5,3],[18.8,3.5],[-16,14],[16.5,14.5],[9,21.5],[-8.5,20]].forEach(function(q,i){arv(m,q[0],q[1],1,[0x4FB95A,0x6CC95F][i%2]);W.col(q[0],q[1],.6,.6,3,false)});
 for(i=0;i<34;i++){a=i*2.4;var r2=11+(i*37%12),x=r2*Math.cos(a),z=r2*Math.sin(a);if(Math.abs(x)<2.6&&z>0)continue;m.add('c',[.02,.02,.3,5],0x2F8F4E,x,.15,z,E0).add('s',[.11,0],[K.RO,K.AM,K.BR,K.RX][i%4],x,.33,z,{e:.015}).add('s',[.05,0],K.LA,x,.42,z,E0)}
 /* portal */
 m.add('c',[.35,.42,4.4,14],K.AZ,-3.2,2.2,23.5).add('c',[.35,.42,4.4,14],K.AZ,3.2,2.2,23.5).add('b',[7.6,1.3,.4],K.LA,0,4.9,23.5);W.col(-3.2,23.5,.9,.9,4);W.col(3.2,23.5,.9,.9,4);
 [1,-1].forEach(function(s){var p=M.placa('Parque das Invenções',7,1.05,'#FF8A1F','#fff');p.position.set(0,4.9,23.5+s*.24);if(s<0)p.rotation.y=PI;cena.add(p)});[-1,1].forEach(function(s,i){var q=W.dentada(12,K.AM,.3,K.VM);po(q,s*3.2,4.95,23.75);W.vivos.push(function(t){q.rotation.z=s*t})});
 /* morros e nuvens */
 [[-40,-46,17,0x9ADB82],[0,-54,22,0x8AD173],[42,-44,18,0x9ADB82],[-54,4,16,0x8AD173],[54,8,17,0x9ADB82]].forEach(function(q){var s=new T.Mesh(new T.SphereGeometry(q[2],20,10),new T.MeshLambertMaterial({color:q[3]}));s.scale.y=.45;s.position.set(q[0],-2,q[1]);cena.add(s)});
 var nu=M.novo();for(i=0;i<9;i++){a=i/9*2*PI;var nx=48*Math.cos(a),nz=48*Math.sin(a),ny=17+(i%3)*4;nu.add('s',[2.6,1],K.BR,nx,ny,nz,E0).add('s',[2,1],K.BR,nx+2.6,ny-.5,nz,E0).add('s',[1.8,1],K.BR,nx-2.5,ny-.6,nz,E0)}var ng=nu.fim(false);cena.add(ng);W.vivos.push(function(t){ng.rotation.y=t*.006});
 /* limites */
 for(i=0;i<36;i++){a=i/36*2*PI;W.col(24.9*Math.cos(a),24.9*Math.sin(a),4.6,4.6,3,false)}
 /* trampolim: uma mola gigante */
 var tr=new T.Group();po(tr,-9.8,0,9.8);var mo=M.novo();for(i=0;i<5;i++)mo.add('t',[1.05,.07,24],K.CZ,0,.14+i*.13,0,{x:PI/2,e:.02});tr.add(mo.fim());var lona=M.novo().add('c',[1.45,1.45,.12,28],K.VM,0,0,0).add('c',[1.05,1.05,.14,28],K.AM,0,.01,0,E0).fim();lona.position.y=.82;tr.add(lona);W.mola={x:-9.8,z:9.8,r:1.35,y:.86,k:0};W.vivos.push(function(t,dt){W.mola.k*=Math.pow(.02,dt);lona.position.y=.82-.42*W.mola.k*Math.cos(t*30)});
 /* piano de pisar */
 [0xE2483D,0xFF8A1F,0xFFC83D,0x34B36A,0x2F9BD8,0x2F5FD0,0x8B6BE0,0xFF8FB8].forEach(function(c,i){var q=new T.Mesh(new T.BoxGeometry(.98,.1,1.9),new T.MeshLambertMaterial({color:c}));q.position.set(-4.2+i*1.2,.05,5.6);q.receiveShadow=true;cena.add(q);W.teclas.push({x:-4.2+i*1.2,z:5.6,m:q,n:i,k:0,c:new T.Color(c)})});
 /* bolas e golzinho */
 var re=M.novo().add('c',[.1,.1,1.95],K.BR,-2.27,.97,0).add('c',[.1,.1,1.95],K.BR,2.27,.97,0).add('b',[4.74,.2,.2],K.BR,0,1.95,0);for(i=0;i<12;i++)re.add('b',[.03,2,.03],K.BR,-2.2+i*.4,.95,1,{e:0,x:-.45});for(i=0;i<5;i++)re.add('b',[4.5,.03,.03],K.BR,0,.2+i*.42,1.35-i*.2,E0);po(re.fim(),9.6,0,17.6,PI/4);W.gol={x:9.6,z:17.6};
 [[4.6,12.6,K.VM],[6.6,12.4,K.AZ],[4.4,14.8,K.AM]].forEach(function(q){var b=M.novo().add('s',[.5,3],q[2],0,0,0).add('t',[.5,.05,28],K.BR,0,0,0,E0).add('t',[.5,.05,28],K.BR,0,0,0,{y:PI/2,e:0}).fim();po(b,q[0],.5,q[1]);W.bolas.push({m:b,p:b.position,v:new T.Vector3(),x0:q[0],z0:q[1]})});
 cena.add(m.fim());
 /* parafusos dourados */
 W.paraf=[[0,1,8.4],[-9.8,5.2,9.8],[-20.5,1,9],[20.5,1,9],[-7,1,-18],[7.2,1,-18.2],[-19,1,-14],[-20.6,1,-9],[20.8,1,-8.5],[14.8,1,13.6],[-15,1,17],[12.6,1,14.6]].map(function(q,i){var g=W.parafuso();g.rotation.z=.35;g.scale.setScalar(1.25);po(g,q[0],q[1],q[2]);return{m:g,x:q[0],y:q[1],z:q[2],i:i}})};
})();
