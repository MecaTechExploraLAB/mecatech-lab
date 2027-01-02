/* Fábrica MecaTech: visual realista. Só entra quando VISUAL_REAL está ligado; o visual leve não passa por aqui.
   Ruído, relevo e rugosidade nos materiais, luz do sol pelas claraboias com sombra suave, oclusão de ambiente,
   reflexo no piso, brilho das luzes, raios de luz e tratamento de cor de câmera. */
(function(){'use strict';
if(!window.VISUAL_REAL)return;
var T=THREE,M=MOLDE,F=M.F,PI=Math.PI,RE=window.REALISTA={};
var R,cena,cam,pos,sol,S,J,Q=2,RT=null,t0=0;
/* ---------- geometria com canto quebrado ---------- */
function alisa(g,lim){/* média das normais vizinhas com ângulo pequeno */
 if(g.index)g=g.toNonIndexed();g.deleteAttribute('uv');g.computeVertexNormals();var p=g.attributes.position,n=g.attributes.normal,H={},i,k,c=Math.cos(lim||.9);
 for(i=0;i<p.count;i++){k=Math.round(p.getX(i)*2e3)+','+Math.round(p.getY(i)*2e3)+','+Math.round(p.getZ(i)*2e3);(H[k]=H[k]||[]).push(i)}
 var o=n.array.slice();for(k in H){var L=H[k];L.forEach(function(a){var x=0,y=0,z=0,ax=o[a*3],ay=o[a*3+1],az=o[a*3+2];L.forEach(function(b){var bx=o[b*3],by=o[b*3+1],bz=o[b*3+2];if(ax*bx+ay*by+az*bz>=c){x+=bx;y+=by;z+=bz}});var l=Math.hypot(x,y,z)||1;n.setXYZ(a,x/l,y/l,z/l)})}return g}
function caixa(w,h,d,b){var X=w/2,Y=h/2,Z=d/2,P=[],N=[],s=[1,-1];
 function v(p,n){P.push(p[0],p[1],p[2]);N.push(n[0],n[1],n[2])}
 function tri(a,b2,c,na,nb,nc){var ux=b2[0]-a[0],uy=b2[1]-a[1],uz=b2[2]-a[2],wx=c[0]-a[0],wy=c[1]-a[1],wz=c[2]-a[2],nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx;if(nx*na[0]+ny*na[1]+nz*na[2]+nx*nb[0]+ny*nb[1]+nz*nb[2]+nx*nc[0]+ny*nc[1]+nz*nc[2]<0){v(a,na);v(c,nc);v(b2,nb)}else{v(a,na);v(b2,nb);v(c,nc)}}
 function q(a,b2,c,d2,na,nb,nc,nd){tri(a,b2,c,na,nb,nc);tri(a,c,d2,na,nc,nd)}
 var D=[X,Y,Z];for(var e=0;e<3;e++){var u=(e+1)%3,w2=(e+2)%3;s.forEach(function(k){var n=[0,0,0];n[e]=k;function pt(a,b3){var p=[0,0,0];p[e]=k*D[e];p[u]=a*(D[u]-b);p[w2]=b3*(D[w2]-b);return p}q(pt(-1,-1),pt(1,-1),pt(1,1),pt(-1,1),n,n,n,n)});
  s.forEach(function(a){s.forEach(function(c2){var n1=[0,0,0],n2=[0,0,0];n1[u]=a;n2[w2]=c2;function p1(k){var p=[0,0,0];p[e]=k*(D[e]-b);p[u]=a*D[u];p[w2]=c2*(D[w2]-b);return p}function p2(k){var p=[0,0,0];p[e]=k*(D[e]-b);p[u]=a*(D[u]-b);p[w2]=c2*D[w2];return p}q(p1(-1),p1(1),p2(1),p2(-1),n1,n1,n2,n2)})})}
 s.forEach(function(a){s.forEach(function(c){s.forEach(function(k){tri([a*X,c*(Y-b),k*(Z-b)],[a*(X-b),c*Y,k*(Z-b)],[a*(X-b),c*(Y-b),k*Z],[a,0,0],[0,c,0],[0,0,k])})})});
 var g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));return g}
/* caixa bem arredondada (corpo do Pino, luvas, botas) */
function macia(w,h,d,r,n){n=n||7;r=Math.min(r,w/2,h/2,d/2);var g=new T.BoxGeometry(1,1,1,n,n,n).toNonIndexed(),p=g.attributes.position,nn=g.attributes.normal,a=new T.Vector3(),q=new T.Vector3();
 for(var i=0;i<p.count;i++){a.set(p.getX(i),p.getY(i),p.getZ(i));['x','y','z'].forEach(function(e,j){var D=[w,h,d][j]/2,f=r/D/2,u=a[e]*2,s=Math.sign(u),m=Math.abs(u);/* amostra mais pontos no canto */m=m<.5?m*2*(1-f*2):(1-f*2)+(m-.5)*2*f*2;a[e]=s*m*D});
  q.set(Math.max(-w/2+r,Math.min(w/2-r,a.x)),Math.max(-h/2+r,Math.min(h/2-r,a.y)),Math.max(-d/2+r,Math.min(d/2-r,a.z)));a.sub(q);if(a.lengthSq()<1e-12)a.set(nn.getX(i),nn.getY(i),nn.getZ(i));a.normalize();nn.setXYZ(i,a.x,a.y,a.z);p.setXYZ(i,q.x+a.x*r,q.y+a.y*r,q.z+a.z*r)}
 g.deleteAttribute('uv');return g}
F.b=function(p){var m=Math.min(p[0],p[1],p[2]);return m<.05||Math.max(p[0],p[1],p[2])>30?new T.BoxGeometry(p[0],p[1],p[2]):caixa(p[0],p[1],p[2],Math.min(.022,m*.16))};
F.c=function(p){return new T.CylinderGeometry(p[0],p[1],p[2],p[3]===6||p[3]===4?p[3]:p[0]<.05?Math.max(8,Math.min(p[3]||10,12)):Math.max(p[3]||14,Math.max(p[0],p[1])>.28?36:20),1)};
F.s=function(p){return new T.SphereGeometry(p[0],p[1]===1?10:20,p[1]===1?8:14)};
F.t=function(p){return new T.TorusGeometry(p[0],p[1],10,Math.max(p[2]||20,24),p[3]||6.2832)};
F.r=function(p){var b=Math.min(.018,p[2]*.18),g=new T.ExtrudeGeometry(M.rr(p[0],p[1],p[3]||.1),{depth:p[2]-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:2,curveSegments:8});g.translate(0,0,-p[2]/2+b);return alisa(g,.95)};
F.q=function(p){return macia(p[0],p[1],p[2],p[3],p[4])};
F.l=function(p){/* perfil torneado: [[r,y],...] */var g=new T.LatheGeometry(p[0].map(function(a){return new T.Vector2(a[0],a[1])}),p[1]||28);return alisa(g,.7)};
/* ---------- que material é cada cor ----------  [cor, rugosidade, metal, tipo]
   tipo: 0 pintura, 1 metal escovado, 2 piso, 3 parede, 4 borracha/plástico, 5 pele/tecido, 6 madeira */
var TAB={0xB9C6D8:[0xA9AEB2,.34,1,1],0x7F93B3:[0x707980,.5,.15,0],0x24406E:[0x1B2A44,.46,.1,0],0x0B1F45:[0x10141B,.55,.1,4],0x12305F:[0x1A1D22,.72,0,4],0x0068C9:[0x0B4C96,.38,.1,0],0xFF8A1F:[0xDD5F0B,.36,.1,0],0xFFC83D:[0xE3A30C,.4,.1,0],0xF9FBFE:[0xC9CDCC,.42,.08,0],0xffffff:[0xD5D8D8,.42,.05,0],0x5CC3FF:[0x1F6FB5,.34,.15,0],0x3FA66B:[0x1F7A45,.4,.1,0],0xE2483D:[0xB3231A,.36,.1,0],0xC98F54:[0x8A5E34,.62,0,6],0x8b95a5:[0x8A8F94,.3,1,1],0xE9B48C:[0xB98160,.58,0,5],0xD5DDE8:[0x8F9498,.36,.9,1],0xEEF2F7:[0x9DA2A5,.32,.9,1],0x8FA3BD:[0x666C71,.42,.9,1],0x5a1f1a:[0x7A0F08,.8,0,4],0x8a7f78:[0x4A423C,.72,.45,1],0x9a8f87:[0x554C45,.7,.45,1],0x33435F:[0x23282F,.6,.1,4],0xA9DBF7:[0x24323A,.08,.1,7],0xDCE2EA:[0xC4CAD1,.34,.06,0],0x0E2450:[0x0C1D42,.34,.1,0],0x0A6AD0:[0x0A55A8,.3,.1,0],0x62BE6B:[0x3F6130,.95,0,8],0x4FB06A:[0x35552B,.95,0,8],0x3FA06A:[0x2F4D28,.95,0,8],0x7a5a33:[0x4E3B26,.9,0,6],0x9c6a36:[0x6B4526,.7,0,6],0x7a5227:[0x5A3C20,.7,0,6],0xA9B4C4:[0x8F969C,.35,1,1],0x8FA0BA:[0x7C858E,.4,1,1],0xDDEBFF:[0xC2C8CC,.4,.1,0],0x66758F:[0x3A3F46,.8,0,4]};
/* copas de árvore ganham volume de folhagem */
M.molda=function(g,t,p,c){var q=TAB[c];if(!q||q[3]!==8)return g;if(t==='s'){g.dispose();g=new T.IcosahedronGeometry(p[0],6);var a=g.attributes.position,v=new T.Vector3();for(var i=0;i<a.count;i++){v.fromBufferAttribute(a,i);var n=v.clone().normalize(),k=Math.sin(n.x*9+p[0]*7)*Math.sin(n.y*8+1)*Math.sin(n.z*9+2),h=Math.sin(n.x*23)*Math.sin(n.y*21+p[0])*Math.sin(n.z*25);v.multiplyScalar(1+.14*k+.10*h);a.setXYZ(i,v.x,v.y,v.z)}g=alisa(g,.9)}return g};
M.tipo=function(t,p,c,x,y,z){var q=TAB[c],u;if(t==='b'&&p[1]<=.021&&p[0]*p[2]>.3&&y<.08){/* piso */u=c===0xE3E9F1?[0x5E6163,2]:c===0xCBD5E2?[0x6A6B69,2]:c===0x66758F?[0x2E3033,2]:c===0xFFC83D||c===0xFFE28A?[0xB98712,2.5]:c===0xD3F0DD?[0x4C665A,2.25]:c===0xFFF0B8?[0x6E6A5C,2]:c===0xDDEBFF?[0x5C6470,2]:[c,2.5];return[u[0],.3,0,u[1]]}
 if(t==='b'&&(p[1]>=7||p[1]===2.4)&&(p[0]>=8||p[2]>=8))return[0x9C9A93,.9,0,3];return q||[c,.45,.05,0]};
var co=new T.Color();
M.juntaReal=function(L){var n=0,k,i;for(k=0;k<L.length;k++)n+=L[k][0].attributes.position.count;var P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3),X=new Float32Array(n*3),o=0;
 for(k=0;k<L.length;k++){var g=L[k][0],c=g.attributes.position.count,m=L[k][2];P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);co.setHex(m[0]).convertSRGBToLinear();for(i=o;i<o+c;i++){C[i*3]=co.r;C[i*3+1]=co.g;C[i*3+2]=co.b;X[i*3]=m[1];X[i*3+1]=m[2];X[i*3+2]=m[3]}o+=c;g.dispose()}
 var G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(P,3));G.setAttribute('normal',new T.BufferAttribute(N,3));G.setAttribute('color',new T.BufferAttribute(C,3));G.setAttribute('mt',new T.BufferAttribute(X,3));G.computeBoundingSphere();return G};
/* ---------- texturas de ruído feitas aqui mesmo (repetem sem emenda) ---------- */
var N=512;
function campo(per,oct,sem){var A=new Float32Array(N*N),am=.5,so=0;for(var o=0;o<oct;o++){var p=per<<o,G=new Float32Array(p*p),s=sem+o*77.7;for(var i=0;i<p*p;i++){var v=Math.sin((i+1)*12.9898+s)*43758.5453;G[i]=v-Math.floor(v)}for(var y=0;y<N;y++){var fy=y*p/N,y0=fy|0,v1=fy-y0;v1=v1*v1*(3-2*v1);var a=y0*p,b=((y0+1)%p)*p;for(var x=0;x<N;x++){var fx=x*p/N,x0=fx|0,u=fx-x0;u=u*u*(3-2*u);var x1=(x0+1)%p;A[y*N+x]+=am*((G[a+x0]*(1-u)+G[a+x1]*u)*(1-v1)+(G[b+x0]*(1-u)+G[b+x1]*u)*v1)}}so+=am;am*=.5}for(i=0;i<A.length;i++)A[i]/=so;return A}
var tA,tB;(function(){var a=campo(4,6,1.3),b=campo(16,5,5.1),c=campo(128,2,9.7),r=new Float32Array(N*N).fill(0),i;
 /* riscos finos */for(i=0;i<150;i++){var s=Math.sin(i*91.7)*9999,f=function(k){var v=Math.sin(s+k*3.1)*43758.5;return v-Math.floor(v)},x=f(1)*N,y=f(2)*N,an=f(3)*6.283,L=10+f(4)*60,w=.3+f(5)*.7;for(var t=0;t<L;t++){var X=((x+Math.cos(an)*t)|0)+N*2&511,Y=((y+Math.sin(an)*t)|0)+N*2&511;r[Y*N+X]=Math.max(r[Y*N+X],w*Math.sin(t/L*PI))}}
 var A=new Uint8Array(N*N*4),B=new Uint8Array(N*N*4),w2=function(x){return x&511};for(var y2=0;y2<N;y2++)for(var x2=0;x2<N;x2++){i=y2*N+x2;A[i*4]=a[i]*255;A[i*4+1]=b[i]*255;A[i*4+2]=c[i]*255;A[i*4+3]=r[i]*255;var gx=b[y2*N+w2(x2+1)]-b[y2*N+w2(x2-1)],gy=b[w2(y2+1)*N+x2]-b[w2(y2-1)*N+x2],hx=c[y2*N+w2(x2+1)]-c[y2*N+w2(x2-1)],hy=c[w2(y2+1)*N+x2]-c[w2(y2-1)*N+x2];B[i*4]=128+gx*700;B[i*4+1]=128+gy*700;B[i*4+2]=128+hx*240;B[i*4+3]=128+hy*240}
 function tx(d){var t=new T.DataTexture(d,N,N,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}tA=tx(A);tB=tx(B)})();
/* ---------- material geral ---------- */
var U={tA:{value:tA},tB:{value:tB},esp:{value:null},res:{value:new T.Vector2(1,1)},ref:{value:0}};
RE.U=U;
function mat(o){o=o||{};var v=o.cor==null,m=new T.MeshStandardMaterial({vertexColors:v,color:v?0xffffff:o.cor,roughness:.5,metalness:0,side:o.side||T.FrontSide,shadowSide:o.ss||T.FrontSide});if(!v)m.color.convertSRGBToLinear();m.defines=m.defines||{};if(v)m.defines.ATR=1;var mt=o.mt||[.5,0,0];m.defines.FIXO='vec3('+mt.map(function(x){return x.toFixed(3)}).join(',')+')';m.envMapIntensity=o.env||1;
 m.onBeforeCompile=function(s){s.uniforms.tA=U.tA;s.uniforms.tB=U.tB;s.uniforms.esp=U.esp;s.uniforms.res=U.res;s.uniforms.ref=U.ref;
  s.vertexShader=('#ifdef ATR\nattribute vec3 mt;\n#endif\nvarying vec3 vOP,vON,vMT;varying float vWY;\n'+s.vertexShader).replace('#include <begin_vertex>','#include <begin_vertex>\nvOP=position;vON=normal;vWY=(modelMatrix*vec4(position,1.)).y;\n#ifdef ATR\nvMT=mt;\n#else\nvMT=FIXO;\n#endif');
  s.fragmentShader=('varying vec3 vOP,vON,vMT;varying float vWY;uniform sampler2D tA,tB,esp;uniform vec2 res;uniform float ref;float gR,gM,gP;vec3 gN;\n'+s.fragmentShader)
  .replace('#include <color_fragment>',`#include <color_fragment>
   {vec3 c=diffuseColor.rgb,an=abs(vON);float tp=vMT.z;gR=vMT.x;gM=vMT.y;gP=0.;vec2 q;vec3 tx,ty;
    if(an.y>an.x&&an.y>an.z){q=vOP.xz;tx=vec3(1,0,0);ty=vec3(0,0,1);}else if(an.x>an.z){q=vOP.zy;tx=vec3(0,0,1);ty=vec3(0,1,0);}else{q=vOP.xy;tx=vec3(1,0,0);ty=vec3(0,1,0);}
    vec4 n=texture2D(tA,q*.23),f=texture2D(tA,q*1.37+.31);vec4 d=texture2D(tB,q*.9);vec2 g=vec2(0.);
    if(tp>1.9&&tp<2.9){ /* piso de concreto polido */
      gP=1.;vec4 k=texture2D(tA,q*.047+.5);float fr=step(2.4,tp);
      c*=.62+.5*n.r+.28*f.g;c*=mix(.9,1.08,f.b);float ma=smoothstep(.5,.66,k.g*.6+n.r*.4);c*=1.-.3*ma;
      if(tp<2.4){vec2 j=abs(fract(q/5.+.5)-.5)*5.;float w=fwidth(q.x)+fwidth(q.y);float ju=smoothstep(.010,.018+w,min(j.x,j.y));c*=mix(.4,1.,ju);}
      else c=mix(c,vec3(.15,.155,.16)*(.7+.5*n.r),smoothstep(.56,.70,f.g*.65+n.g*.35)*.85);
      gR=mix(.17,.44,smoothstep(.3,.7,n.r*.6+f.g*.4))+.2*ma+.1*fr;c*=1.-.22*f.a;g=(d.xy-.5)*.10;
    }else if(tp>2.9&&tp<3.5){ /* parede de bloco */
      c*=.74+.34*n.r+.16*f.g;vec2 b=vec2(q.x/.8+.5*mod(floor(q.y/.4),2.),q.y/.4);vec2 h=abs(fract(b)-.5);float w=fwidth(b.y)*1.;float jt=max(smoothstep(.5-.022-w,.5-.006,h.x),smoothstep(.5-.045-w,.5-.012,h.y));c*=1.-.32*jt;
      c*=mix(.62,1.,smoothstep(0.,1.6,vWY+n.g*.8-.3));c*=mix(1.,.8,smoothstep(.55,.75,texture2D(tA,vec2(q.x*.3,q.y*.03)).g));gR=.92;gM=0.;g=(d.xy-.5)*.5;
    }else if(tp>.5&&tp<1.5){ /* metal escovado */
      float es=texture2D(tA,q*vec2(.35,6.)).b;c*=.72+.34*n.r+.16*es;gR=clamp(gR+.24*(f.g-.45)+.10*(es-.5)+.18*f.a,.1,1.);g=vec2(0.,(es-.5)*.22)+(d.xy-.5)*.06;c*=1.-.16*smoothstep(.52,.80,f.g*.5+n.g*.5);
    }else if(tp>3.5&&tp<4.5){c*=.75+.5*n.r;gR+=.25*(f.g-.5);g=(d.zw-.5)*.16;}
    else if(tp>4.5&&tp<5.5){c*=.86+.25*f.g;g=(d.zw-.5)*.20;}
    else if(tp>5.5&&tp<6.5){float ve=texture2D(tA,q*vec2(.12,1.6)).g;c*=.5+.9*ve;gR=.55+.3*ve;g=vec2(0.,ve-.5)*.3;}
    else if(tp>7.5){ /* folhas e grama */
      c*=.45+.75*f.g+.35*n.r;c=mix(c,c*vec3(1.35,1.15,.55),smoothstep(.45,.7,n.g)*.5);gR=.95;g=(d.xy-.5)*.9;}
    else if(tp>6.5){gR=.05+.1*n.g;c*=.7+.5*n.r;}
    else{ /* chapa pintada: casca de laranja, sujeira, poeira embaixo e riscos */
      c*=.80+.30*n.r;gR=clamp(gR+.34*(f.g-.48),.14,1.);g=(d.zw-.5)*.045+(d.xy-.5)*.03;c*=1.-.20*smoothstep(.54,.78,n.g*.6+f.g*.4);
      float su=smoothstep(.75,0.,vWY)*n.g;c=mix(c,vec3(.045,.04,.035),su*.7);float ri=f.a*f.a;c=mix(c,vec3(.45),ri*.35);gR+=.12*ri;}
    gN=tx*g.x+ty*g.y;diffuseColor.rgb=c;}`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(gR,.06,1.);').replace('#include <metalnessmap_fragment>','float metalnessFactor=gM;')
  .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(normal-normalMatrix2*gN);')
  .replace('void main() {','uniform mat3 normalMatrix;\n#define normalMatrix2 normalMatrix\nvoid main() {')
  .replace('#include <output_fragment>',`
   if(gP>.5&&ref>.5){vec2 uv=gl_FragCoord.xy/res;uv.y=1.-uv.y;float ds=length(vViewPosition),bl=gR*(.010+.03/(1.+ds*.25));vec2 dj=gN.xz*.35;vec3 r=vec3(0.);float w=0.;
     for(int i=0;i<9;i++){float a=float(i)*2.399,k=sqrt((float(i)+.5)/9.);vec2 o=vec2(cos(a),sin(a)*2.4)*k*bl;float p=1.-.5*k;r+=p*min(texture2D(esp,uv+dj+o).rgb,vec3(2.5));w+=p;}r/=w;
     float fr=.07+.80*pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),4.);outgoingLight+=r*fr*clamp(1.25-1.7*gR,0.,1.);}
   #include <output_fragment>`);
 };
 m.customProgramCacheKey=function(){return 'real'+(v?1:0)+m.defines.FIXO};return m}
RE.mat=mat;M.tom=mat();
/* o resto do jogo continua criando os materiais de sempre; aqui eles viram materiais reais */
var Basico=T.MeshBasicMaterial;
T.MeshToonMaterial=function(p){return mat({cor:p.color===0x9BD48A?0x4F6B33:p.color==null?0xffffff:p.color,mt:p.color===0x9BD48A?[.95,0,8]:[.5,0,0]})};
function lin(m,g){m.onBeforeCompile=function(s){s.fragmentShader=s.fragmentShader.replace('#include <alphatest_fragment>','diffuseColor.rgb=pow(max(diffuseColor.rgb,vec3(0.)),vec3(2.2))*'+g.toFixed(2)+';\n#include <alphatest_fragment>')};m.customProgramCacheKey=function(){return'lin'+g};return m}
T.MeshBasicMaterial=function(p){p=p||{};if(p.fog===false&&!p.map)return new Basico({visible:false});if(p.map&&!p.transparent){p.map.anisotropy=8;var m=new T.MeshStandardMaterial({map:p.map,emissiveMap:p.map,emissive:0xffffff,emissiveIntensity:.16,roughness:.42,metalness:0,side:p.side||T.FrontSide});m.onBeforeCompile=function(s){s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','vec4 sdc=texture2D(map,vUv);diffuseColor.rgb*=pow(sdc.rgb,vec3(2.2))*.86;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=pow(sdc.rgb,vec3(2.2));')};m.customProgramCacheKey=function(){return'plc'};return m}
 return lin(new Basico(p),p.map?.72:p.transparent?1:p.color===0xDDE9F6?.16:p.color===0x37B6FF?.9:p.color===0x7FD6FF?1.7:p.color===0xF0A429||p.color===0x9BE3FF||p.color===0x3FA66B&&!1?1.3:2.1)};
/* ---------- Pino e pessoas ---------- */
RE.gente=function(){var W=CIDADE,NV=0x24406E,LA=0xFF8A1F,CZ=0xB9C6D8,AM=0xFFC83D,PR=0x0B1F45,CE=0x7F93B3,FE=0x8b95a5;
 var velho=W.pino;
 W.pino=function(){var g=new T.Group(),c=M.novo(),h=M.novo(),i;
  /* tronco: peito laranja, laterais azul-escuras, faixa refletiva e base de aço */
  c.add('q',[.40,.56,.36,.05],LA,0,1.0,0);[-1,1].forEach(function(s){c.add('q',[.19,.58,.44,.06],NV,s*.235,1.0,0).add('b',[.012,.5,.372],PR,s*.128,1.0,0);[[-1,.78],[-1,1.22],[1,.78],[1,1.22]].forEach(function(q){c.add('c',[.013,.013,.012,10],CZ,s*.235,q[1],q[0]*.222,{x:PI/2})})});
  c.add('q',[.62,.085,.47,.025],FE,0,.70,0).add('b',[.64,.018,.48],PR,0,.748,0).add('q',[.13,.08,.05,.015],AM,0,.70,.235);
  c.add('q',[.33,.22,.03,.02],0x33435F,0,1.07,.185).add('q',[.34,.34,.022,.03],CZ,0,1.0,-.186);
  [[-.1,1.07,.07,.02,0],[-.03,1.08,.02,.09,-.4],[.025,1.06,.02,.09,.4],[.09,1.07,.07,.02,0]].forEach(function(q){c.add('b',[q[2],q[3],.006],0x5CC3FF,q[0],q[1],.203,{z:q[4]})});
  for(i=0;i<5;i++)c.add('t',[.062,.014,22],PR,0,1.285+i*.021,0,{x:PI/2});c.add('c',[.055,.055,.14,18],FE,0,1.33,0);g.add(c.fim());
  /* cabeça */
  h.add('q',[.86,.62,.54,.17,11],LA,0,.31,0);
  [-1,1].forEach(function(s){h.add('l',[[[0,-.075],[.13,-.075],[.145,-.055],[.145,.03],[.12,.06],[.085,.075],[0,.075]],30],0x0068C9,s*.47,.31,0,{z:-s*PI/2}).add('c',[.055,.055,.03,18],PR,s*.548,.31,0,{z:PI/2}).add('c',[.1,.1,.05,22],PR,s*.43,.31,0,{z:PI/2})});
  /* tampas aparafusadas, atrás e em cima */
  [[.13,1],[.50,1]].forEach(function(q){h.add('b',[.56,.006,.004],PR,0,q[0],-.271)});[-.28,.28].forEach(function(x){h.add('b',[.006,.37,.004],PR,x,.315,-.271);[.155,.475].forEach(function(y){h.add('c',[.014,.014,.012,12],CZ,x*.93,y,-.273,{x:PI/2}).add('b',[.018,.004,.004],PR,x*.93,y,-.281)})});
  h.add('q',[.30,.014,.26,.006],LA,0,.622,-.02);[[-.12,-.12],[.12,-.12],[-.12,.08],[.12,.08]].forEach(function(q){h.add('c',[.011,.011,.01,10],CZ,q[0],.631,q[1])});
  h.add('l',[[[0,0],[.055,0],[.05,.02],[.03,.035],[.022,.05],[0,.05]],22],FE,.02,.62,0).add('c',[.014,.014,.17,10],CZ,.045,.74,0,{z:-.24}).add('s',[.062],LA,.07,.855,0);
  /* aro do capuz */
  for(i=0;i<1;i++)h.add('r',[.76,.55,.05,.14],PR,0,.31,.25);
  var C=h.fim();C.position.y=1.38;g.add(C);
  [-1,1].forEach(function(s){var a=new T.Mesh(new T.TorusGeometry(.098,.011,10,36),new Basico({color:new T.Color(.35,2.1,4.4)}));a.rotation.y=PI/2;a.position.set(s*.542,.31,0);C.add(a)});
  var ls=W.logo(.29);ls.position.set(0,1.0,-.1985);ls.rotation.y=PI;g.add(ls);
  /* rosto: aproveita a tela do Pino de sempre */
  var v=velho(),vc=v.userData.cab,ro=null;vc.children.forEach(function(o){if(o.isMesh&&o.material.map)ro=o});ro.position.set(0,.31,.281);C.add(ro);
  function perna(s){var p=M.novo();p.add('c',[.062,.062,.1,20],PR,0,-.03,0,{z:PI/2}).add('c',[.055,.055,.17,20],CZ,0,-.12,0).add('c',[.036,.036,.14,16],0xEEF2F7,0,-.34,0).add('c',[.068,.068,.085,20],PR,0,-.24,0,{z:PI/2}).add('c',[.03,.03,.16,14],CZ,0,-.24,0,{z:PI/2}).add('c',[.058,.062,.09,20],FE,0,-.415,0).add('q',[.2,.19,.34,.07,9],LA,0,-.545,.05).add('q',[.215,.05,.36,.022],PR,0,-.64,.052).add('q',[.206,.03,.13,.012],FE,0,-.60,.17);var q=p.fim();q.position.set(s*.15,.68,0);g.add(q);return q}
  function braco(s){var p=M.novo();p.add('q',[.2,.21,.23,.085,9],NV,0,-.01,0).add('c',[.075,.08,.26,22],NV,0,-.2,0).add('c',[.084,.084,.032,24],0xffffff,0,-.215,0).add('c',[.085,.085,.018,24],AM,0,-.245,0).add('c',[.085,.085,.018,24],AM,0,-.185,0).add('c',[.088,.084,.05,24],PR,0,-.33,0).add('q',[.15,.13,.16,.05,8],LA,0,-.41,0);
   for(var k=0;k<3;k++)p.add('q',[.038,.06,.05,.017,4],0x33435F,(k-1)*.045,-.475,.03).add('q',[.036,.04,.06,.014,4],LA,(k-1)*.045,-.455,.055);p.add('q',[.04,.09,.04,.017,4],LA,-s*.085,-.43,.04,{z:s*.5});var q=p.fim();q.position.set(s*.4,1.2,0);q.rotation.z=s*.13;g.add(q);return q}
  g.userData={cab:C,face:v.userData.face,pE:perna(-1),pD:perna(1),bE:braco(-1),bD:braco(1)};return g};
 /* operadores: proporção de gente, capacete, óculos, abafador e faixa refletiva */
 W.pessoa=function(cor,cap,cabelo,solto){var g=new T.Group(),m=M.novo(),PE=0xE9B48C,CA=0x2A3446,s;
  for(s=-1;s<2;s+=2){m.add('l',[[[0,-.44],[.072,-.44],[.078,-.2],[.082,-.02],[.1,.2],[.115,.38],[0,.42]],20],CA,s*.105,.52,0).add('q',[.13,.11,.29,.045,7],0x1c1712,s*.105,.065,.045).add('q',[.135,.03,.295,.012,3],0x0B1F45,s*.105,.015,.045)
   if(!solto)m.add('l',[[[0,-.3],[.052,-.3],[.06,-.1],[.07,.1],[.085,.24],[.06,.31],[0,.33]],18],cor,s*.285,1.15,0,{z:s*.1}).add('c',[.064,.064,.03,18],0xffffff,s*.298,1.07,0,{z:s*.1}).add('q',[.085,.12,.1,.035,6],0x33435F,s*.325,.8,.01)}
  m.add('l',[[[0,-.36],[.19,-.36],[.195,-.3],[.185,-.1],[.2,.08],[.215,.2],[.19,.3],[.1,.37],[0,.38]],30],cor,0,1.19,0);
  m.add('c',[.2,.196,.035,30],0xffffff,0,1.07,0).add('c',[.207,.203,.014,30],AM,0,1.1,0).add('c',[.2,.2,.014,30],AM,0,1.04,0).add('c',[.198,.198,.045,28],0x0B1F45,0,.85,0).add('q',[.05,.05,.02,.008,3],CZ,0,.85,.195);
  m.add('q',[.1,.1,.02,.01,3],cor,-.085,1.25,.198).add('c',[.055,.06,.1,18],PE,0,1.58,0);
  m.add('l',[[[0,-.145],[.05,-.14],[.083,-.1],[.103,-.03],[.108,.05],[.095,.12],[.06,.155],[0,.165]],26],PE,0,1.745,.005).add('q',[.026,.045,.035,.011,4],PE,0,1.725,.112).add('b',[.05,.006,.01],0x8a3b2a,0,1.675,.098);
  m.add('q',[.165,.045,.05,.018,6],0xA9DBF7,0,1.765,.088).add('b',[.21,.012,.15],0x0B1F45,0,1.775,.03);
  [-1,1].forEach(function(k){m.add('l',[[[0,-.02],[.04,-.02],[.045,0],[.036,.022],[0,.025]],18],0xE2483D,k*.118,1.745,0,{z:-k*PI/2})});
  if(cap)m.add('l',[[[.0,.135],[.04,.13],[.09,.1],[.122,.045],[.132,0],[.128,-.005],[0,-.005]],30],cap,0,1.815,0).add('c',[.15,.152,.012,32],cap,0,1.815,.018).add('q',[.035,.016,.25,.008,4],cap,0,1.935,0);else m.add('s',[.116],cabelo,0,1.785,-.015).add('s',[.06],cabelo,0,1.8,-.125);
  g.add(m.fim());if(solto)g.userData.b=[-1,1].map(function(s2){var p=M.novo().add('l',[[[0,-.5],[.048,-.5],[.056,-.3],[.07,-.1],[.08,0],[.055,.06],[0,.08]],18],cor,0,0,0).add('c',[.062,.062,.03,18],0xffffff,0,-.3,0).add('q',[.085,.12,.1,.035,6],0x33435F,0,-.56,0).fim();p.position.set(s2*.27,1.42,0);g.add(p);return p});return g}};
/* ---------- luz, telhado e ar ---------- */
var fg,cl=[[-13.5,-10.9],[-5.6,-2.6],[2.4,5.4],[10.4,13.4],[18.4,21.4],[26.4,29.4],[34.4,37.4],[42.4,45.4],[50,52.6]],zz=[[-13,-8.5],[-5.5,-.5]],DI=new T.Vector3(6,-30,17).normalize();
function una(L,m){var n=0;L.forEach(function(g){n+=g.attributes.position.count});var P=new Float32Array(n*3),Nn=new Float32Array(n*3),o=0;L.forEach(function(g){P.set(g.attributes.position.array,o);Nn.set(g.attributes.normal.array,o);o+=g.attributes.position.array.length});var G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(P,3));G.setAttribute('normal',new T.BufferAttribute(Nn,3));return new T.Mesh(G,m)}
function telhado(){var X0=-20.2,X1=56.2,Z0=-16.2,Z1=8.2,L=[],V=[];function chapa(a,b,z0,z1){if(z1-z0<.05)return;var w=b-a,n=Math.max(2,Math.round(w/.42)),g=new T.PlaneGeometry(w,z1-z0,n*2,1),p=g.attributes.position;for(var i=0;i<p.count;i++)p.setZ(i,(Math.round((p.getX(i)+w/2)/(w/(n*2)))%2)*.09);g=g.toNonIndexed();g.computeVertexNormals();g.rotateX(PI/2);g.translate((a+b)/2,9.35,(z0+z1)/2);L.push(g)}
 var x=X0;cl.forEach(function(c){chapa(x,c[0],Z0,Z1);var z=Z0;zz.forEach(function(q){chapa(c[0],c[1],z,q[0]);z=q[1];var g=new T.PlaneGeometry(c[1]-c[0],q[1]-q[0]).toNonIndexed();g.rotateX(PI/2);g.translate((c[0]+c[1])/2,9.5,(q[0]+q[1])/2);V.push(g)});chapa(c[0],c[1],z,Z1);x=c[1]});chapa(x,X1,Z0,Z1);
 var a=una(L,mat({cor:0x6A737B,mt:[.5,.35,0],side:T.DoubleSide,ss:T.DoubleSide}));a.castShadow=a.receiveShadow=true;cena.add(a);cena.add(una(V,new Basico({color:new T.Color(2.5,2.85,3.3),side:T.DoubleSide})));
 var m=M.novo(30),E={};m.add('b',[76.4,2.4,.3],0xF9FBFE,18,8.2,-16.2,E).add('b',[.3,2.4,24],0xF9FBFE,-20.2,8.2,-4,E).add('b',[.3,2.4,24],0xF9FBFE,56.2,8.2,-4,E);[-14,-10,-6,-2,2,6].forEach(function(z){for(var i=0;i<3;i++)m.add('b',[25.4,.16,.12],0x24406E,-7.4+i*25.4,9.15,z,E)});
 for(var i=0;i<3;i++)m.add('c',[.42,.42,25.4,28],0xB9C6D8,-7.4+i*25.4,8.15,-13.6,{z:PI/2});for(i=-18;i<55;i+=2.4)m.add('c',[.455,.455,.08,28],0x8b95a5,i,8.15,-13.6,{z:PI/2});
 var lm=[];[-12,-4,4,12,20,28,36,44,52].forEach(function(x2){[-10,-3,4].forEach(function(z){m.add('c',[.018,.018,1.1,8],PRT,x2+2,8.6,z,E).add('l',[[[.06,.16],[.12,.14],[.2,.06],[.46,-.14],[.48,-.16],[.44,-.15],[.19,.04],[0,.1]],26],0x24406E,x2+2,7.95,z,E);var g=new T.CircleGeometry(.4,20).toNonIndexed();g.rotateX(PI/2);g.translate(x2+2,7.83,z);lm.push(g)})});
 [[-9,-15.7],[6,-15.7],[18,-15.7],[30,-15.7],[42,-15.7]].forEach(function(q){m.add('b',[.45,7.2,.4],0x7F93B3,q[0],3.6,q[1],E)});[0x5CC3FF,0xFF8A1F].forEach(function(c,k){for(var i=0;i<3;i++)m.add('c',[.07,.07,25.4,14],c,-7.4+i*25.4,6.55+k*.3,-15.6,{z:PI/2})});
 [-15,-9,-3,3,9,15,21,27,33,39,45,51].forEach(function(x3){[-1.2,-.6,0,.6,1.2].forEach(function(d){m.add('b',[.045,1.4,.05],0x24406E,x3+d,5.4,-15.84,E)});m.add('b',[3.7,.045,.05],0x24406E,x3,5.4,-15.84,E).add('b',[3.9,.09,.09],0x24406E,x3,6.12,-15.84,E).add('b',[3.9,.09,.12],0x24406E,x3,4.68,-15.84,E)});
 cena.add(m.fim());cena.add(una(lm,new Basico({color:new T.Color(4.6,3.9,2.9)})));
 var jn=[-15,-9,-3,3,9,15,21,27,33,39,45,51].map(function(x3){var g=new T.PlaneGeometry(3.7,1.4).toNonIndexed();g.translate(x3,5.4,-15.87);return g});cena.add(una(jn,new Basico({color:new T.Color(1.5,1.72,1.85)})));
 /* raios de sol no ar, numa malha só */
 var P=[],UV=[];cl.forEach(function(c){zz.forEach(function(q){for(var k=0;k<6;k++){var z=q[0]+(k+.5)*(q[1]-q[0])/6,Le=9.2/-DI.y,A=[c[0],9.3,z],B=[c[1],9.3,z],a2=[A[0]+DI.x*Le,A[1]+DI.y*Le,A[2]+DI.z*Le],b2=[B[0]+DI.x*Le,B[1]+DI.y*Le,B[2]+DI.z*Le];[[a2,0,0],[b2,1,0],[A,0,1],[b2,1,0],[B,1,1],[A,0,1]].forEach(function(v){P.push.apply(P,v[0]);UV.push(v[1],v[2])})}})});
 var g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(UV,2));
 fg=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{t:{value:0},tA:U.tA},vertexShader:'varying vec2 u;varying vec3 w;void main(){u=uv;w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;varying vec3 w;uniform float t;uniform sampler2D tA;void main(){float a=smoothstep(0.,.3,u.x)*smoothstep(1.,.7,u.x)*smoothstep(0.,.3,u.y);float n=texture2D(tA,w.xy*.05+vec2(t*.006,t*.004)+w.z*.13).r;gl_FragColor=vec4(vec3(1.,.93,.8)*.016*a*smoothstep(.25,.75,n),1.);}'}));fg.frustumCulled=false;cena.add(fg);
 }
var PRT=0x0B1F45;
function ceu(){var c=document.createElement('canvas');c.width=16;c.height=256;var x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#5f9bd0');g.addColorStop(.47,'#c9dbe6');g.addColorStop(.53,'#8d9a8a');g.addColorStop(1,'#6b7866');x.fillStyle=g;x.fillRect(0,0,16,256);var t=new T.CanvasTexture(c);var m=new T.Mesh(new T.SphereGeometry(150,20,16),lin(new Basico({map:t,side:T.BackSide,fog:false,depthWrite:false}),1.15));m.renderOrder=-5;m.onBeforeRender=function(r,s,k){};RE.ceu=m;cena.add(m)}
function ambiente(){var e=new T.Scene();e.add(new T.Mesh(new T.BoxGeometry(30,10,30),new Basico({color:new T.Color(.15,.158,.17),side:T.BackSide})));function p(w,h,x,y,z,rx,c){var m=new T.Mesh(new T.PlaneGeometry(w,h),new Basico({color:c,side:T.DoubleSide}));m.position.set(x,y,z);m.rotation.x=rx;e.add(m)}
 [-9,-3,3,9].forEach(function(x){p(2.6,8,x,4.9,-3,PI/2,new T.Color(5.4,5.9,6.6));p(4,1.6,x,1.6,-14.9,0,new T.Color(2.8,3.1,3.3))});p(30,30,0,-4.9,0,PI/2,new T.Color(.3,.29,.28));p(26,6,0,1,14.9,0,new T.Color(2.2,2.35,2.5));
 var pm=new T.PMREMGenerator(R);cena.environment=pm.fromScene(e,.03).texture;pm.dispose()}
/* ---------- câmera: passadas finais ---------- */
var qc=new T.OrthographicCamera(-1,1,1,-1,0,1),qs=new T.Scene(),qm=new T.Mesh(new T.PlaneGeometry(2,2));qs.add(qm);qm.frustumCulled=false;
function pas(fs,u,def){return new T.ShaderMaterial({uniforms:u,defines:def||{},depthTest:false,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;\n'+fs})}
function vai(m,t){qm.material=m;R.setRenderTarget(t);R.render(qs,qc)}
var un={c:{value:null},d:{value:null},b:{value:null},b2:{value:null},a:{value:null},r:{value:new T.Vector2()},ra:{value:new T.Vector2()},t:{value:new T.Vector2()},n:{value:.1},f:{value:172},dir:{value:new T.Vector2()},tp:{value:0},ao:{value:1}};
var pAO=pas(`uniform sampler2D d;uniform vec2 ra,t;uniform float n,f;float z(vec2 p){float k=texture2D(d,p).x*2.-1.;return 2.*n*f/(f+n-k*(f-n));}vec3 P(vec2 p){float q=z(p);return vec3((p*2.-1.)*t*q,-q);}
void main(){vec3 p=P(u);if(p.z<-60.){gl_FragColor=vec4(1.);return;}vec2 e=1./ra;vec3 x1=P(u+vec2(e.x,0.))-p,x0=p-P(u-vec2(e.x,0.)),y1=P(u+vec2(0.,e.y))-p,y0=p-P(u-vec2(0.,e.y));vec3 N=normalize(cross(abs(x1.z)<abs(x0.z)?x1:x0,abs(y1.z)<abs(y0.z)?y1:y0));
float o=0.,ro=fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))))*6.283;for(int i=0;i<NS;i++){float a=float(i)*2.399+ro,k=(float(i)+.5)/float(NS),R1=.75*k*k+.04;vec2 q=u+vec2(cos(a),sin(a))*R1/(t*-p.z)*.5;vec3 v=P(q)-p;float l=length(v);o+=max(0.,dot(N,v/l)-.08)*smoothstep(1.1,.15,l);}
gl_FragColor=vec4(vec3(clamp(1.-1.9*o/float(NS),0.,1.)),1.);}`,un,{NS:12});
var pCl=pas(`uniform sampler2D c;uniform vec2 r;void main(){vec2 e=1./r;vec3 s=vec3(0.);for(int i=0;i<2;i++)for(int k=0;k<2;k++)s+=min(texture2D(c,u+(vec2(float(i),float(k))*2.-1.)*e).rgb,vec3(5.));s*=.25;gl_FragColor=vec4(max(s-1.,0.),1.);}`,un);
var pBo=pas(`uniform sampler2D b;uniform vec2 dir;void main(){vec3 s=texture2D(b,u).rgb*.1964;s+=(texture2D(b,u+dir*1.411).rgb+texture2D(b,u-dir*1.411).rgb)*.2969;s+=(texture2D(b,u+dir*3.294).rgb+texture2D(b,u-dir*3.294).rgb)*.0945;s+=(texture2D(b,u+dir*5.176).rgb+texture2D(b,u-dir*5.176).rgb)*.0104;gl_FragColor=vec4(s,1.);}`,un);
var pFi=pas(`uniform sampler2D c,b,b2,a;uniform vec2 r,ra;uniform float tp,ao;vec3 aces(vec3 x){return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec3 k=texture2D(c,u).rgb;if(ao>.5){float o=0.;vec2 e=1./ra;for(int i=0;i<4;i++)for(int j=0;j<4;j++)o+=texture2D(a,u+(vec2(float(i),float(j))-1.5)*e).r;o/=16.;k*=mix(o,1.,clamp(dot(k,vec3(.2))*.35,0.,.7));}
k+=texture2D(b,u).rgb*.22+texture2D(b2,u).rgb*.30;k=aces(k*EXPO);k=mix(k,k*k*(3.-2.*k),.28);k=mix(vec3(dot(k,vec3(.3,.6,.1))),k,1.06);k=pow(k,vec3(1./2.2));vec2 q=u-.5;k*=1.-.36*dot(q,q);k+=(fract(sin(dot(gl_FragCoord.xy+mod(tp,7.)*13.,vec2(12.9,78.2)))*43758.5)-.5)*.014;gl_FragColor=vec4(k,1.);}`,un,{EXPO:'.80'});
RE.un=un;RE.pFi=pFi;
/* níveis: resolução, espelho, oclusão, lado da sombra */
var NIV=[[1,0,0,1024,.8,2],[1.25,.25,0,1024,.85,2],[1.6,.34,1,1536,1,4],[2,.5,1,2048,1,4]],nv=NIV[2],espOn=1;
RE.nivel=function(q){Q=q;nv=NIV[Math.max(0,Math.min(3,q))];if(!R)return;R.setPixelRatio(Math.min((devicePixelRatio||1)*nv[4],nv[0]));if(S&&S.shadow.mapSize.x!==nv[3]){S.shadow.mapSize.set(nv[3],nv[3]);if(S.shadow.map){S.shadow.map.dispose();S.shadow.map=null}}};
RE.tam=function(){if(!R)return;var v=R.getDrawingBufferSize(new T.Vector2()),W=v.x,H=v.y,o={type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false};if(RT)for(var k in RT)if(RT[k]){if(RT[k].depthTexture)RT[k].depthTexture.dispose();RT[k].dispose()}
 var c=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,samples:nv[5]});if(nv[2])c.depthTexture=new T.DepthTexture(W,H,T.UnsignedIntType);var w=Math.max(2,W>>1),h=Math.max(2,H>>1);
 RT={c:c,e:nv[1]?new T.WebGLRenderTarget(Math.round(W*nv[1]),Math.round(H*nv[1]),{type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter}):null,a:nv[2]?new T.WebGLRenderTarget(w,h,{depthBuffer:false,minFilter:T.LinearFilter}):null,b:new T.WebGLRenderTarget(W>>2,H>>2,o),p:new T.WebGLRenderTarget(W>>2,H>>2,o),b2:new T.WebGLRenderTarget(W>>4,H>>4,o),p2:new T.WebGLRenderTarget(W>>4,H>>4,o)};
 un.r.value.set(W,H);un.ra.value.set(w,h);U.res.value.set(W,H);un.c.value=c.texture;un.d.value=c.depthTexture||null;un.a.value=RT.a?RT.a.texture:null;un.ao.value=nv[2];U.esp.value=RT.e?RT.e.texture:null};
RE.liga=function(r,ce,ca,so,ps,jo){R=r;cena=ce;cam=ca;sol=so;pos=ps;J=jo;
 R.outputEncoding=T.LinearEncoding;R.toneMapping=T.NoToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.info.autoReset=false;
 cena.traverse(function(o){if(o.isHemisphereLight){o.intensity=.20;o.color.set(0xdfeaf5);o.groundColor.set(0x6a6256)}});cena.remove(sol);
 S=new T.DirectionalLight(0xffdcae,4.1);S.castShadow=true;S.shadow.mapSize.set(nv[3],nv[3]);var q=S.shadow.camera;q.left=q.bottom=-17;q.right=q.top=17;q.near=1;q.far=70;S.shadow.bias=-.0006;S.shadow.normalBias=.035;S.shadow.radius=2.2;cena.add(S,S.target);RE.S=S;
 telhado();ceu();ambiente();cena.background=null;cena.fog=new T.FogExp2(new T.Color(.44,.48,.52).getHex(),.0062);
 cena.traverse(function(o){if(o.isMesh&&o.material&&o.material.isMeshStandardMaterial&&!o.userData.sem)o.receiveShadow=true});
 RE.nivel(Q);RE.tam()};
var m2=new T.PerspectiveCamera(),cp=new T.Plane(new T.Vector3(0,1,0),-.09),espM=new T.Matrix4().set(1,0,0,0, 0,-1,0,.09, 0,0,1,0, 0,0,0,1),vira=new T.Matrix4().makeScale(1,-1,1);m2.matrixAutoUpdate=false;m2.matrixWorldAutoUpdate=false;m2.updateMatrixWorld=function(){};
RE.quadro=function(t){if(!RT)return;R.info.reset();var ins=document.body.classList.contains('insp');S.intensity=ins?.55:4.1;/* peça na mão: luz baixa, para o risco aparecer */
 /* o sol acompanha o Pino, preso à grade da sombra para não tremer */
 var c=S.shadow.camera,px=(c.right-c.left)/nv[3]*4,fx=pos.x-Math.sin(cam.rotation.y)*0,X=Math.round(fx/px)*px,Z=Math.round((pos.z-3.5)/px)*px;S.target.position.set(X,0,Z);S.position.set(X-DI.x*36,-DI.y*36,Z-DI.z*36);S.target.updateMatrixWorld();
 RE.ceu.position.set(cam.position.x,0,cam.position.z);fg.material.uniforms.t.value=t;cam.updateMatrixWorld();
 if(RT.e){m2.matrixWorld.multiplyMatrices(espM,cam.matrixWorld).multiply(vira);m2.matrixWorldInverse.copy(m2.matrixWorld).invert();m2.projectionMatrix.copy(cam.projectionMatrix);m2.projectionMatrixInverse.copy(cam.projectionMatrixInverse);U.ref.value=0;U.esp.value=null;R.clippingPlanes=[cp];fg.visible=false;R.setRenderTarget(RT.e);R.clear();R.render(cena,m2);R.clippingPlanes=[];fg.visible=true;U.ref.value=1;U.esp.value=RT.e.texture;R.shadowMap.autoUpdate=false}else U.ref.value=0;
 R.setRenderTarget(RT.c);R.clear();R.render(cena,cam);R.shadowMap.autoUpdate=true;
 var k=Math.tan(cam.fov*PI/360);un.t.value.set(k*cam.aspect,k);un.n.value=cam.near;un.f.value=cam.far;un.tp.value=t*60%7;
 if(RT.a)vai(pAO,RT.a);vai(pCl,RT.b);un.b.value=RT.b.texture;un.dir.value.set(1/RT.b.width,0);vai(pBo,RT.p);un.b.value=RT.p.texture;un.dir.value.set(0,1/RT.b.height);vai(pBo,RT.b);
 un.b.value=RT.b.texture;un.dir.value.set(1/RT.b2.width,0);vai(pBo,RT.p2);un.b.value=RT.p2.texture;un.dir.value.set(0,1/RT.b2.height);vai(pBo,RT.b2);
 un.b.value=RT.b.texture;un.b2.value=RT.b2.texture;vai(pFi,null)};
})();
