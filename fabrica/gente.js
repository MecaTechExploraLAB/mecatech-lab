/* Mundo MecaTech: personagens. Medidas em metros. */
(function(){'use strict';
var T=THREE,M=MOLDE,W=window.CIDADE={cols:[],vivos:[],engs:[]};
var AZ=0x0068C9,CL=0x5CC3FF,LA=0xFF8A1F,NV=0x24406E,AM=0xFFC83D,BR=0xFFFFFF,CZ=0xB9C6D8,CE=0x7F93B3,VD=0x3FA66B,VM=0xE2483D,MD=0xC98F54,PE=0xE9B48C;
function col(x,y,z,w,h,d,v){W.cols.push({a:x-w/2,b:x+w/2,c:y-h/2,d:y+h/2,e:z-d/2,f:z+d/2,v:v!==false&&h>1.8})}
W.col=col;
/* logo da marca: uma imagem só, usada em tudo */
var lgm=null;W.logo=function(t){if(!lgm){var c=document.createElement('canvas');c.width=c.height=512;var g=c.getContext('2d');if(W.logoImg)g.drawImage(W.logoImg,0,0,512,512);var x=new T.CanvasTexture(c);x.anisotropy=8;lgm=new T.MeshBasicMaterial({map:x,transparent:true})}return new T.Mesh(new T.PlaneGeometry(t,t),lgm)};
/* assinatura: logo + MecaTech, fundo transparente (cl=1: letra branca) */
var mrm={};W.marca=function(w,cl){cl=cl?1:0;if(!mrm[cl]){var c=document.createElement('canvas');c.width=1024;c.height=256;var g=c.getContext('2d');if(W.logoImg)g.drawImage(W.logoImg,8,18,220,220);g.font='700 164px Chakra,Barlow,sans-serif';g.textBaseline='middle';g.fillStyle=cl?'#fff':'#0B1F45';g.fillText('Meca',258,136);g.fillStyle=cl?'#FFC83D':'#0068C9';g.fillText('Tech',258+g.measureText('Meca').width,136);var x=new T.CanvasTexture(c);x.anisotropy=8;mrm[cl]=new T.MeshBasicMaterial({map:x,transparent:true})}return new T.Mesh(new T.PlaneGeometry(w,w/4),mrm[cl])};
/* bandeira com o logo dos dois lados */
W.bandeira=function(cor){var g=new T.Group(),p=new T.Group();g.add(M.novo().add('c',[.08,.11,5.4,10],NV,0,2.7,0).add('s',[.2],AM,0,5.5,0).add('b',[1.7,.09,.09],NV,.8,5.1,0).fim());p.add(M.novo().add('b',[1.45,2.3,.06],cor,0,-1.2,0).fim());[1,-1].forEach(function(s){var l=W.logo(1.14);l.position.set(0,-1.1,s*.075);if(s<0)l.rotation.y=Math.PI;p.add(l)});p.position.set(.86,5.05,0);g.add(p);g.userData.pano=p;return g};
W.pino=function(){
 var g=new T.Group(),corpo=M.novo(),cab=M.novo();
 corpo.add('r',[.5,.56,.34,.09],LA,0,.98,0).add('r',[.17,.6,.42,.06],NV,-.24,.97,0).add('r',[.17,.6,.42,.06],NV,.24,.97,0)
 .add('r',[.32,.2,.03,.03],0x12305F,0,1.05,.19,{e:.02}).add('b',[.07,.025,.01],CL,-.1,1.05,.215,{e:0}).add('b',[.025,.1,.01],CL,-.03,1.06,.215,{e:0,z:-.4}).add('b',[.025,.1,.01],CL,.025,1.04,.215,{e:0,z:.4}).add('b',[.09,.025,.01],CL,.09,1.05,.215,{e:0})
 .add('b',[.6,.09,.44],0x33435F,0,.72,0,{e:.02}).add('b',[.1,.1,.04],AM,0,.72,.23,{e:.02}).add('c',[.07,.07,.12],CZ,0,1.32,0);
 g.add(corpo.fim());
 cab.add('r',[.82,.6,.5,.17],LA,0,.3,0,{e:.045}).add('c',[.12,.12,.14],0x1E9BFF,-.46,.3,0,{z:Math.PI/2}).add('c',[.12,.12,.14],0x1E9BFF,.46,.3,0,{z:Math.PI/2}).add('c',[.02,.02,.2,8],CZ,.04,.68,0,{z:-.3}).add('s',[.07],AM,.08,.8,0);
 var C=cab.fim();C.position.y=1.38;g.add(C);
 var ls=W.logo(.36);ls.position.set(0,1.0,-.213);ls.rotation.y=Math.PI;g.add(ls);
 var cv=document.createElement('canvas');cv.width=512;cv.height=360;var x=cv.getContext('2d'),tx=new T.CanvasTexture(cv);
 var rosto=new T.Mesh(new T.PlaneGeometry(.68,.478),new T.MeshBasicMaterial({map:tx,transparent:true}));rosto.position.set(0,.3,.262);C.add(rosto);
 function face(tipo){x.clearRect(0,0,512,360);x.fillStyle='#12305F';x.beginPath();x.roundRect(6,6,500,348,84);x.fill();x.lineCap='round';
  if(tipo==='pisca'||tipo==='feliz'){x.strokeStyle='#fff';x.lineWidth=20;[150,362].forEach(function(a){x.beginPath();if(tipo==='feliz')x.arc(a,190,42,Math.PI*1.12,Math.PI*1.88);else{x.moveTo(a-40,170);x.lineTo(a+40,170)}x.stroke()})}
  else [150,362].forEach(function(a){x.fillStyle='#fff';x.beginPath();x.arc(a,168,50,0,7);x.fill();x.fillStyle='#0B1F45';x.beginPath();x.arc(a+10,172,25,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(a+18,162,9,0,7);x.fill()});
  x.strokeStyle='#38BDF8';x.lineWidth=20;x.beginPath();x.moveTo(100,84);x.lineTo(196,84);x.moveTo(316,92);x.lineTo(408,66);x.stroke();
  x.strokeStyle='#fff';x.lineWidth=17;if(tipo==='feliz'){x.fillStyle=LA;x.fillStyle='#FF8A1F';x.beginPath();x.arc(256,248,50,0,Math.PI);x.closePath();x.fill()}else{x.beginPath();x.arc(256,218,64,.5,2.5);x.stroke()}tx.needsUpdate=true}
 face('n');
 function perna(s){var p=M.novo();p.add('c',[.075,.075,.5],0xA9BCD6,0,-.27,0).add('b',[.17,.05,.17],CE,0,-.25,0,{e:0}).add('r',[.22,.18,.36,.07],LA,0,-.55,.06).add('b',[.24,.05,.4],BR,0,-.645,.06,{e:.02});var q=p.fim();q.position.set(s*.15,.68,0);g.add(q);return q}
 function braco(s){var p=M.novo();p.add('c',[.085,.08,.36],NV,0,-.16,0).add('s',[.1],NV,0,0,0).add('c',[.082,.082,.05],AM,0,-.3,0,{e:0}).add('s',[.1],AM,0,-.42,0);var q=p.fim();q.position.set(s*.4,1.2,0);q.rotation.z=s*.16;g.add(q);return q}
 g.userData={cab:C,face:face,pE:perna(-1),pD:perna(1),bE:braco(-1),bD:braco(1)};g.traverse(function(o){o.receiveShadow=false});return g};
W.pessoa=gente;function gente(cor,cap,cabelo,solto){var g=new T.Group(),m=M.novo();m.add('c',[.09,.1,.75],0x33435F,-.12,.38,0).add('c',[.09,.1,.75],0x33435F,.12,.38,0).add('r',[.2,.13,.32,.05],0x3a2a20,-.12,.07,.04).add('r',[.2,.13,.32,.05],0x3a2a20,.12,.07,.04)
 .add('r',[.5,.62,.3,.12],cor,0,1.05,0).add('b',[.52,.06,.32],AM,0,1.0,0,{e:0});if(!solto)m.add('c',[.07,.075,.55],cor,-.32,1.06,0,{z:-.18}).add('c',[.07,.075,.55],cor,.32,1.06,0,{z:.18}).add('s',[.085],PE,-.37,.76,0).add('s',[.085],PE,.37,.76,0);m
 .add('s',[.23],PE,0,1.6,0).add('s',[.035,1],0x0B1F45,-.085,1.62,.215,{e:0}).add('s',[.035,1],0x0B1F45,.085,1.62,.215,{e:0}).add('t',[.07,.014,10,2.6],0x8a3b2a,0,1.555,.2,{e:0,z:Math.PI+.27});
 if(cap)m.add('c',[.2,.27,.2],cap,0,1.77,0).add('c',[.3,.3,.03],cap,0,1.68,.04);else m.add('s',[.245],cabelo,0,1.67,-.05).add('s',[.12],cabelo,0,1.75,-.25);
 g.add(m.fim());if(solto)g.userData.b=[-1,1].map(function(s){var p=M.novo().add('c',[.075,.08,.52],cor,0,-.26,0).add('s',[.1],PE,0,-.56,0).fim();p.position.set(s*.32,1.3,0);g.add(p);return p});return g}
})();
