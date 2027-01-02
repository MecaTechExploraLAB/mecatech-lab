/* Mundo MecaTech: junta muitas peças em poucas malhas (roda leve no celular) e faz o contorno de desenho. */
(function(){'use strict';
var T=THREE,NAVY=0x0B1F45,M=window.MOLDE={};
var gr=new Uint8Array([150,150,150,255,215,215,215,255,255,255,255,255]);
var gm=new T.DataTexture(gr,3,1,T.RGBAFormat);gm.minFilter=gm.magFilter=T.NearestFilter;gm.needsUpdate=true;
M.tom=new T.MeshToonMaterial({vertexColors:true,gradientMap:gm,shadowSide:T.FrontSide});
M.traco=new T.MeshBasicMaterial({color:NAVY,side:T.BackSide});
M.tracos=[];var real=!!window.VISUAL_REAL;
function rr(w,h,r){var s=new T.Shape(),x=w/2,y=h/2;r=Math.min(r,x,y);s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.absarc(x-r,-y+r,r,-Math.PI/2,0);s.lineTo(x,y-r);s.absarc(x-r,y-r,r,0,Math.PI/2);s.lineTo(-x+r,y);s.absarc(-x+r,y-r,r,Math.PI/2,Math.PI);s.lineTo(-x,-y+r);s.absarc(-x+r,-y+r,r,Math.PI,Math.PI*1.5);return s}
var F={
 b:function(p,e){return new T.BoxGeometry(p[0]+2*e,p[1]+2*e,p[2]+2*e)},
 c:function(p,e){return new T.CylinderGeometry(p[0]+(p[0]?e:0),p[1]+e,p[2]+2*e,p[3]||14)},
 s:function(p,e){return new T.IcosahedronGeometry(p[0]+e,p[1]==null?2:p[1])},
 t:function(p,e){return new T.TorusGeometry(p[0],p[1]+e,8,p[2]||20,p[3]||6.2832)},
 r:function(p,e){var d=p[2]+2*e,g=new T.ExtrudeGeometry(rr(p[0]+2*e,p[1]+2*e,(p[3]||.1)+e),{depth:d,bevelEnabled:false,curveSegments:5});g.translate(0,0,-d/2);return g}};
M.F=F;M.rr=rr;
var m4=new T.Matrix4(),eu=new T.Euler(),q=new T.Quaternion(),um=new T.Vector3(1,1,1),ve=new T.Vector3(),cor=new T.Color();
function junta(L,cores){if(real)return M.juntaReal(L);var n=0,k,i;for(k=0;k<L.length;k++)n+=L[k][0].attributes.position.count;var P=new Float32Array(n*3),N=cores?new Float32Array(n*3):null,C=cores?new Float32Array(n*3):null,o=0;
 for(k=0;k<L.length;k++){var g=L[k][0],a=g.attributes.position.array;P.set(a,o*3);if(cores){N.set(g.attributes.normal.array,o*3);cor.setHex(L[k][1]);for(i=0;i<a.length/3;i++){C[(o+i)*3]=cor.r;C[(o+i)*3+1]=cor.g;C[(o+i)*3+2]=cor.b}}o+=a.length/3;g.dispose()}
 var G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(P,3));if(cores){G.setAttribute('normal',new T.BufferAttribute(N,3));G.setAttribute('color',new T.BufferAttribute(C,3))}G.computeBoundingSphere();return G}
M.novo=function(cel){var D={},me={};
 me.add=function(t,p,c,x,y,z,o){o=o||{};var k=cel?Math.floor(x/cel)+'_'+Math.floor(z/cel):'0',d=D[k]||(D[k]={a:[],b:[]}),e=o.e==null?.035:o.e;
  eu.set(o.x||0,o.y||0,o.z||0);q.setFromEuler(eu);m4.compose(ve.set(x,y,z),q,um);
  var g=F[t](p,0);if(g.index)g=g.toNonIndexed();if(real)g=M.molda(g,t,p,c);g.applyMatrix4(m4);d.a.push([g,c,real?M.tipo(t,p,c,x,y,z):0]);
  if(e>0&&!real){var h=F[t](p,e);if(h.index)h=h.toNonIndexed();h.applyMatrix4(m4);d.b.push([h,0])}return me};
 me.fim=function(som){var G=new T.Group();Object.keys(D).forEach(function(k){var d=D[k],a=new T.Mesh(junta(d.a,true),M.tom);a.castShadow=som!==false;a.receiveShadow=true;G.add(a);if(d.b.length){var b=new T.Mesh(junta(d.b,false),M.traco);G.add(b);M.tracos.push(b)}});return G};return me};
/* placa com texto */
M.placa=function(txt,w,h,fundo,letra,o){o=o||{};var c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w);var g=c.getContext('2d');g.fillStyle=fundo;g.fillRect(0,0,c.width,c.height);g.strokeStyle='#0B1F45';g.lineWidth=16;g.strokeRect(8,8,c.width-16,c.height-16);var L=txt.split('\n'),z=c.height/(L.length+.55);g.textAlign='center';g.textBaseline='middle';g.fillStyle=letra;L.forEach(function(s,i){var f=z*.8;do{g.font='700 '+f+'px Chakra,Barlow,sans-serif';f*=.95}while(g.measureText(s).width>c.width*.9);g.fillText(s,c.width/2,c.height/2+(i-(L.length-1)/2)*z*.95+z*.04)});
 var t=new T.CanvasTexture(c);t.anisotropy=4;return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t}))};
})();
