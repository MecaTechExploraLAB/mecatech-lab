/* MecaTech LAB: base das bancadas 3D (luz, materiais, pecas e fios que se organizam sozinhos).
   Desenha so quando algo muda. Uso: const B=Base3D(div,{quadro,muda}); pecas em B.S; fios em new B.Fios({...}) */
window.Base3D=function(pal,op){
const T=THREE;T.ColorManagement.legacyMode=false;
const R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
const cvs=R.domElement;cvs.tabIndex=0;cvs.setAttribute('role','application');pal.appendChild(cvs);
R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.9;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;
const fraco=(navigator.deviceMemory&&navigator.deviceMemory<=3)||(navigator.hardwareConcurrency||8)<=4;
let pr=Math.min(devicePixelRatio||1,fraco?1.5:2);
const S=new T.Scene(),C=new T.PerspectiveCamera(24,1,5,140);S.background=new T.Color(0x93a7bd);
{const e=new T.Scene();e.background=new T.Color(0x3a434f);const q=(x,y,z,w,h,i,c)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c||0xffffff).multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};
q(-10,10,-10,13,5,8);q(13,7,-3,3,12,3.5,0xdfeaff);q(0,13,9,16,2.5,1.5);q(0,-10,0,40,40,.25,0x8890a0);const p=new T.PMREMGenerator(R);S.environment=p.fromScene(e,.02).texture;p.dispose()}
const sol=new T.DirectionalLight(0xfff3e2,2.35);sol.position.set(-9,26,-11);sol.castShadow=true;const ms=fraco?1024:2048;sol.shadow.mapSize.set(ms,ms);Object.assign(sol.shadow.camera,{left:-15,right:15,top:15,bottom:-15,near:5,far:55});sol.shadow.radius=3.2;sol.shadow.bias=-.0006;sol.shadow.normalBias=.035;S.add(sol);
const AN=R.capabilities.getMaxAnisotropy();
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.anisotropy=Math.min(8,AN);return t};
const cor=t=>(t.encoding=T.sRGBEncoding,t);let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
const grao=(n,a,rep)=>{const t=cv(n,n,g=>{const d=g.createImageData(n,n);for(let i=0;i<n*n;i++){const v=128+(rn()-.5)*a;d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=v;d.data[i*4+3]=255}g.putImageData(d,0,0)});t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep,rep);return t};
const G1=grao(256,120,1.6),G2=grao(256,100,20);
const M=(c,r,m,o)=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:r,metalness:m||0},o)),MF=(c,r,m,o)=>new T.MeshPhysicalMaterial(Object.assign({color:c,roughness:r,metalness:m||0},o));
const plast=(c,o)=>M(c,.46,0,Object.assign({bumpMap:G1,bumpScale:.0035},o)),borr=c=>M(c,.72,0,{bumpMap:G1,bumpScale:.006}),aco=M(0xd5d9de,.22,1),aco2=M(0xb9bec6,.36,1);
const rr=(w,h,r,s)=>{s=s||new T.Shape();const x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.absarc(x+w-r,y+r,r,-Math.PI/2,0);s.lineTo(x+w,y+h-r);s.absarc(x+w-r,y+h-r,r,0,Math.PI/2);s.lineTo(x+r,y+h);s.absarc(x+r,y+h-r,r,Math.PI/2,Math.PI);s.lineTo(x,y+r);s.absarc(x+r,y+r,r,Math.PI,Math.PI*1.5);return s};
function liso(g){g=g.index?g.toNonIndexed():g;const p=g.attributes.position,n=p.count,f=[],m=new Map(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),k=i=>Math.round(p.getX(i)*2e3)+','+Math.round(p.getY(i)*2e3)+','+Math.round(p.getZ(i)*2e3);for(let i=0;i<n;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1).sub(a);c.fromBufferAttribute(p,i+2).sub(a);const q=new T.Vector3().crossVectors(b,c);f.push(q);for(let j=0;j<3;j++){const h=k(i+j);let l=m.get(h);l||m.set(h,l=[]);l.push(q)}}const N=g.attributes.normal;for(let i=0;i<n;i++){const q=f[i/3|0],u=q.clone().normalize(),o=new T.Vector3();for(const w of m.get(k(i)))if(u.dot(w.clone().normalize())>.78)o.add(w);o.normalize();N.setXYZ(i,o.x,o.y,o.z)}return g}
function ext(s,d,b,mat,P,cs){let g=new T.ExtrudeGeometry(s,{depth:d-2*b,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelOffset:-b,bevelSegments:4,curveSegments:cs||12});g.rotateX(-Math.PI/2);g.translate(0,b,0);g=liso(g);const m=new T.Mesh(g,mat);m.castShadow=m.receiveShadow=true;P.add(m);return m}
function pl(w,h,t,o,P,x,y,z){const m=new T.Mesh(new T.PlaneGeometry(w,h),M(0xffffff,.5,0,Object.assign({map:t?cor(t):null,transparent:true,envMapIntensity:.55},o,{roughness:Math.max(.6,(o&&o.roughness)||0)})));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.receiveShadow=true;P.add(m);return m}
const cil=(a,b,h,mat,P,x,y,z,n)=>{const m=new T.Mesh(new T.CylinderGeometry(a,b,h,n||32),mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;P.add(m);return m};
const bx=(w,h,d,mat,P,x,y,z)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;P.add(m);return m};
const v3=(x,y,z)=>new T.Vector3(x,y,z),deita=m=>(m.rotation.x=Math.PI/2,m);
/* manta da bancada */
{const t=cor(cv(1024,1024,(g,n)=>{g.fillStyle='#7d93ab';g.fillRect(0,0,n,n);for(let i=0;i<120;i++){g.fillStyle=`rgba(${rn()>.5?'255,255,255':'30,45,70'},${rn()*.022})`;g.beginPath();g.arc(rn()*n,rn()*n,20+rn()*100,0,7);g.fill()}g.strokeStyle='rgba(255,255,255,.22)';for(let i=0;i<=10;i++){g.lineWidth=i%5?1.4:3;g.beginPath();g.moveTo(i*n/10,0);g.lineTo(i*n/10,n);g.moveTo(0,i*n/10);g.lineTo(n,i*n/10);g.stroke()}}));t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(5,5);
const m=new T.Mesh(new T.PlaneGeometry(110,110),M(0xffffff,.62,0,{map:t,bumpMap:G2,bumpScale:.006}));m.rotation.x=-Math.PI/2;m.receiveShadow=true;S.add(m)}
const oclu=(P,x,z,w,h,b,a)=>{const p=b*2;const m=pl(w+p*2,h+p*2,cv(128,128,(g,n)=>{const kx=n/(w+p*2),kz=n/(h+p*2),q=Math.round(b*1.2*kx);for(let i=q;i>=-q;i--){g.fillStyle=`rgba(12,20,36,${a/(q*1.35+1)})`;g.beginPath();g.roundRect?g.roundRect(p*kx-i,p*kz-i,w*kx+2*i,h*kz+2*i,Math.max(2,i+6)):g.rect(p*kx-i,p*kz-i,w*kx+2*i,h*kz+2*i);g.fill()}}),{roughness:1,depthWrite:false},P,x,.012,z);return m};
const HALO=cv(64,64,g=>{const q=g.createRadialGradient(32,32,1,32,32,32);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.25,'rgba(255,255,255,.35)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64)});
const halo=(P,x,y,z,c,s)=>{const m=new T.Sprite(new T.SpriteMaterial({map:HALO,color:c,blending:T.AdditiveBlending,depthWrite:false,transparent:true}));m.scale.set(s,s,1);m.position.set(x,y,z);P.add(m);return m};
const F=(g,s,x,y,z,c,f)=>{g.font=`700 ${z}px ${f||'Chakra'},Barlow,sans-serif`;g.fillStyle=c;g.fillText(s,x,y)};

const G=(x,z,y=0)=>{const g=new T.Group();g.position.set(x,y,z);S.add(g);return g};
const tex=(w,h,f,k=110)=>cv(w*k,h*k,(g)=>{g.scale(k,k);g.textAlign='center';g.textBaseline='middle';f(g,w,h)});
const wt=(g,s,x,y,z,c='#fff',f='Chakra')=>{g.font=`700 ${z}px ${f},Barlow`;g.fillStyle=c;g.fillText(s,x,y)};
const rb=(g,x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
const resist=(P,x,y,z,e,cs)=>{const r=new T.Group();r.position.set(x,y,z);r.scale.setScalar(e);P.add(r);const c=new T.Mesh(new T.LatheGeometry([[0,-.95],[.24,-.93],[.36,-.8],[.36,-.55],[.28,-.45],[.28,.45],[.36,.55],[.36,.8],[.24,.93],[0,.95]].map(p=>new T.Vector2(p[0],p[1])),32),M(0xD9B98A,.45));c.rotation.z=Math.PI/2;c.castShadow=true;r.add(c);[[-.66,.37],[-.28,.29],[0,.29],[.66,.37]].forEach((q,i)=>{cil(q[1],q[1],.14,M(cs[i],.4),r,q[0],0,0,32).rotation.z=Math.PI/2});const f=cil(.06,.06,3.2,aco,r,0,0,0,12);f.rotation.z=Math.PI/2};
const RAL=0xA4A9AC,CINZA=0x6E757C,PRETO=0x1b1d21;
const fosco=(c,o)=>MF(c,.55,0,Object.assign({bumpMap:G1,bumpScale:.0045,envMapIntensity:.75,specularIntensity:.42},o));
const metal=(c,r=.35,o)=>M(c,r,.9,Object.assign({bumpMap:G1,bumpScale:.002},o));
const imp=(P,x,y,z,w,h,f,o,k=150)=>{const m=pl(w,h,null,{},P,x,y+.012,z);m.material=MF(0xffffff,.7,0,Object.assign({map:cor(tex(w,h,f,k)),transparent:true,envMapIntensity:.6,specularIntensity:.12},o));return m};
const ti=(g,s,x,y,z,c='#1a1d22',al='center',f='Barlow')=>{g.textAlign=al;g.font=`700 ${z}px ${f}`;g.fillStyle=c;g.fillText(s,x,y);g.textAlign='center'};
const FUR={};const furo=(P,x,y,z,r=.42,t='x',claro=0)=>{const k=t+claro;if(!FUR[k])FUR[k]=cor(cv(256,256,g=>{g.fillStyle=claro?'rgba(255,255,255,.55)':'rgba(255,255,255,.22)';g.beginPath();g.arc(131,131,121,0,7);g.fill();g.fillStyle='#08090b';g.beginPath();g.arc(128,128,118,0,7);g.fill();g.save();g.beginPath();g.arc(128,128,98,0,7);g.clip();const q=g.createLinearGradient(40,30,210,226);q.addColorStop(0,'#8d8f90');q.addColorStop(.45,'#e9e8e2');q.addColorStop(1,'#8b8c8a');g.fillStyle=q;g.fillRect(0,0,256,256);g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=5;g.beginPath();g.arc(128,128,82,0,7);g.stroke();g.translate(128,128);g.rotate(.5);g.fillStyle='#17181a';g.fillRect(-94,-13,188,26);if(t==='x')g.fillRect(-14,-58,28,116);g.fillStyle='rgba(255,255,255,.5)';g.fillRect(-94,13,188,5);g.rotate(-.5);g.translate(-128,-128);const s=g.createRadialGradient(150,152,60,136,138,112);s.addColorStop(0,'rgba(0,0,0,0)');s.addColorStop(1,'rgba(0,0,0,.88)');g.fillStyle=s;g.fillRect(0,0,256,256);g.restore()}));
 const m=new T.Mesh(new T.PlaneGeometry(r*2,r*2),M(0xffffff,.45,.25,{map:FUR[k],transparent:true,envMapIntensity:.6}));m.rotation.x=-Math.PI/2;m.position.set(x,y+.014,z);m.receiveShadow=true;P.add(m);return m};
const boca=(P,x,y,z,w=.75,h=.8)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),M(0x050607,.95));m.position.set(x,y,z+(z>0?.012:-.012));if(z<0)m.rotation.y=Math.PI;P.add(m)};
const ledq=(P,x,y,z,c,on,w=.26,h=.16)=>{const m=ext(rr(w,h,.05),.05,.015,M(on?c:0x23282a,.3,0,on?{emissive:c,emissiveIntensity:1.6}:{}),P);m.position.set(x,y,z);if(on)halo(P,x,y+.1,z,c,.95)};
const SG={0:'abcdef',1:'bc',2:'abdeg',3:'abcdg',4:'bcfg',5:'acdfg',6:'acdefg',7:'abc',8:'abcdefg',9:'abcdfg','-':'g',' ':''};
const kre=(P,x,y,z,n=1,c=0x2F8F4E)=>{const w=1.25*n;ext(rr(w,1.5,.06),1.25,.05,fosco(c),P).position.set(x,y,z);ext(rr(w,.95,.06),1.5,.06,fosco(c),P).position.set(x,y,z-.12);for(let i=0;i<n;i++){const px=x-w/2+.625+i*1.25;furo(P,px,y+1.5,z-.12,.4,'s');boca(P,px,y+.55,z+.752,.7,.7)}};
const placa=(x,z,w,h,c,f,furos=1)=>{const g=G(x,z,.55);oclu(S,x,z,w,h,.55,.8);ext(rr(w,h,.25),.2,.03,fosco(c,{specularIntensity:.15}),g);imp(g,0,.2,0,w,h,(q)=>{f(q);},{roughness:.42},120);if(furos)for(const a of[-1,1])for(const b of[-1,1]){const px=a*(w/2-.48),pz=b*(h/2-.48);cil(.36,.36,.03,metal(0xC8A04A,.3),g,px,.215,pz,32);cil(.3,.32,.16,metal(0xBFC4C8,.25),g,px,.28,pz,6);cil(.3,.3,.5,metal(0xC8A04A,.35),g,px,-.28,pz,6)}return g};
const solda=(P,x,z,y=.2)=>{const m=new T.Mesh(new T.SphereGeometry(.2,20,10,0,6.3,0,1.57),metal(0xC9CDD1,.22));m.scale.y=.8;m.position.set(x,y,z);P.add(m);cil(.27,.27,.02,metal(0xC8A04A,.3),P,x,y+.005,z,28)};
/* ===== fios: arrasta de qualquer jeito, encaixou, ele se arruma ===== */
const NF=110,NR=9;
function malhaFio(r){const n=(NF+1)*(NR+1),p=new Float32Array(n*3),q=new Float32Array(n*3),ix=[];for(let i=0;i<NF;i++)for(let j=0;j<NR;j++){const a=i*(NR+1)+j,b=a+NR+1;ix.push(a,a+1,b,b,a+1,b+1)}
 const m=new T.Mesh(new T.BufferGeometry(),M(0xffffff,.42));m.geometry.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));m.geometry.setAttribute('normal',new T.BufferAttribute(q,3).setUsage(T.DynamicDrawUsage));m.geometry.setIndex(ix);m.frustumCulled=false;m.castShadow=m.receiveShadow=true;
 const t=v3(0,0,0),u=v3(0,0,0),w=v3(0,0,0);m.poe=P=>{u.set(0,1,0);for(let i=0;i<=NF;i++){t.subVectors(P[Math.min(NF,i+1)],P[Math.max(0,i-1)]).normalize();u.addScaledVector(t,-u.dot(t));if(u.lengthSq()<1e-5)u.set(1,0,0).addScaledVector(t,-t.x);u.normalize();w.crossVectors(t,u);for(let j=0;j<=NR;j++){const a=j/NR*6.28318,c=Math.cos(a),s=Math.sin(a),k=(i*(NR+1)+j)*3,x=u.x*c+w.x*s,y=u.y*c+w.y*s,z=u.z*c+w.z*s;q[k]=x;q[k+1]=y;q[k+2]=z;p[k]=P[i].x+x*r;p[k+1]=Math.max(.01,P[i].y+y*r);p[k+2]=P[i].z+z*r}}m.geometry.attributes.position.needsUpdate=m.geometry.attributes.normal.needsUpdate=true};return m}
/* divide uma linha em NF pedacos iguais */
const divide=L=>{const d=[0];for(let i=1;i<L.length;i++)d.push(d[i-1]+L[i].distanceTo(L[i-1]));const tot=d[d.length-1]||1,o=[];let k=1;for(let i=0;i<=NF;i++){const a=tot*i/NF;while(k<L.length-1&&d[k]<a)k++;const f=(a-d[k-1])/((d[k]-d[k-1])||1);o.push(L[k-1].clone().lerp(L[k],Math.max(0,Math.min(1,f))))}return o};
const cantos=(V,k)=>{const o=[V[0].clone()];for(let i=1;i<V.length-1;i++){const a=V[i].clone().sub(V[i-1]),b=V[i+1].clone().sub(V[i]),la=a.length(),lb=b.length();if(la<1e-4||lb<1e-4)continue;const d=Math.min(k,la*.49,lb*.49),p=V[i].clone().addScaledVector(a,-d/la),q=V[i].clone().addScaledVector(b,d/lb);for(let t=0;t<=5;t++){const u=t/5;o.push(p.clone().multiplyScalar((1-u)*(1-u)).addScaledVector(V[i],2*u*(1-u)).addScaledVector(q,u*u))}}o.push(V[V.length-1].clone());return o};
function Fios(o){/* o: cor(w), muda(), area[x0,x1,z0,z1], r */
 const me=this,Q=.55,A=o.area,nx=Math.round((A[1]-A[0])/Q),nz=Math.round((A[3]-A[2])/Q),r=o.r||.17;Object.assign(me,{wires:[],pos:{},sel:null,drag:null,bloqueado:false,max:o.max||14});
 const vivos={};let blocos=[],solto=null,ultimo=null,anim=0;
 me.terminais=(l,bl)=>{me.pos={};l.forEach(t=>me.pos[t.id]=t);blocos=bl;me.render()};
 const livre=(i,j)=>{const x=A[0]+i*Q,z=A[2]+j*Q;return!blocos.some(b=>x>b[0]-.32&&x<b[1]+.32&&z>b[2]-.32&&z<b[3]+.32)};
 /* caminho reto mais curto desviando das pecas e dos outros fios */
 const rota=(a,b,uso)=>{const ini=t=>{const i=Math.max(0,Math.min(nx,Math.round((t.p[0]-A[0])/Q)));let j=Math.round((t.p[2]-A[2])/Q);while(j<nz&&!livre(i,j))j++;return[i,Math.min(nz,j)]};const s=ini(a),e=ini(b),D=[[1,0],[-1,0],[0,1],[0,-1]],W=nx+1,id=(i,j,d)=>(j*W+i)*4+d,G={},de={},H=[];const poe=(f,n)=>{H.push([f,n]);let c=H.length-1;while(c){const p=(c-1)>>1;if(H[p][0]<=H[c][0])break;[H[p],H[c]]=[H[c],H[p]];c=p}},tira=()=>{const t=H[0],u=H.pop();if(H.length){H[0]=u;let c=0;for(;;){let m=c;for(const k of[2*c+1,2*c+2])if(k<H.length&&H[k][0]<H[m][0])m=k;if(m===c)break;[H[m],H[c]]=[H[c],H[m]];c=m}}return t};
  const s0=id(s[0],s[1],2);G[s0]=0;poe(0,s0);let fim=-1;while(H.length){const[,n]=tira(),d=n&3,c=n>>2,i=c%W,j=(c/W)|0;if(i===e[0]&&j===e[1]){fim=n;break}if(de[n]&&de[n].f)continue;de[n]=de[n]||{};de[n].f=1;
   for(let k=0;k<4;k++){const x=i+D[k][0],y=j+D[k][1];if(x<0||y<0||x>nx||y>nz||!livre(x,y))continue;if((k^1)===d&&n!==s0)continue;const u=uso[y*W+x]||0,ei=k<2?1:2;let g=G[n]+1+(k!==d?1.6:0)+((u&ei)?7:u?1.2:0);if(x===e[0]&&y===e[1]&&k===2)g+=3;const m=id(x,y,k);if(G[m]===undefined||g<G[m]-1e-9){G[m]=g;de[m]={p:n};poe(g+Math.abs(x-e[0])+Math.abs(y-e[1]),m)}}}
  const C=[];if(fim<0)return[s,e];for(let n=fim;n!==undefined;n=n===s0?undefined:de[n]&&de[n].p){const c=n>>2;C.push([c%W,(c/W)|0,n&3])}C.reverse();return C};
 const arruma=()=>{const uso={},W=nx+1,cont={},tot={};me.wires.forEach(w=>w.forEach(t=>tot[t]=(tot[t]||0)+1));return me.wires.map(w=>{const a=me.pos[w[0]],b=me.pos[w[1]];if(!a||!b)return null;const C=rota(a,b,uso),n=C.length,ds=t=>{const k=cont[t.id]||0;cont[t.id]=k+1;return(k-(tot[t.id]-1)/2)*.3},xa=a.p[0]+ds(a),xb=b.p[0]+ds(b);
   const P=C.map(c=>{const x=A[0]+c[0]*Q,z=A[2]+c[1]*Q;return v3(x,r+.05,z)});let i0=0;while(i0<n&&C[i0][0]===C[0][0])P[i0++].x=xa;let i1=n-1;while(i1>=i0&&C[i1][0]===C[n-1][0])P[i1--].x=xb;
   /* onde cruza outro fio, passa por cima */C.forEach((c,i)=>{const k=c[1]*W+c[0],u=uso[k]||0,h=i>0?(C[i][0]!==C[i-1][0]?1:2):2;if(u&&!(u&h)&&i>0&&i<n-1)P[i].y+=r*2.15;uso[k]=u|h;if(i>0){const k0=C[i-1][1]*W+C[i-1][0];uso[k0]=(uso[k0]||0)|h}});
   const V=[v3(xa,a.p[1],a.p[2]),v3(xa,a.p[1],Math.max(a.p[2]+.5,a.borda-.25)),...P.filter((p,i)=>i===0||i===n-1||Math.abs((P[i+1].x-p.x)*(p.z-P[i-1].z)-(P[i+1].z-p.z)*(p.x-P[i-1].x))>1e-4||P[i-1].y!==p.y||P[i+1].y!==p.y),v3(xb,b.p[1],Math.max(b.p[2]+.5,b.borda-.25)),v3(xb,b.p[1],b.p[2])];return divide(cantos(V,.42))})};
 const ilhos=()=>{const g=new T.Group(),c=deita(cil(r*1.5,r*1.22,.6,fosco(0xffffff),g,0,0,.42,18));deita(cil(r*.72,r*.72,.32,metal(0xd8dadc,.25),g,0,0,0,12));g.c=c;return g};
 const novo=()=>{const m=malhaFio(r);S.add(m);const e=[ilhos(),ilhos()];e.forEach(x=>S.add(x));return{m,e,P:null,A:null,t:1}};
 const some=f=>{S.remove(f.m);f.m.geometry.dispose();f.m.material.dispose();f.e.forEach(x=>S.remove(x))};
 const pinta=(f,c)=>{f.m.material.color.set(c);f.e.forEach(x=>x.c.material.color.set(c))};
 const poe=(f,P)=>{f.P=P;f.m.poe(P);[[0,1],[NF,NF-1]].forEach(([i,j],k)=>{f.e[k].position.copy(P[i]);f.e[k].lookAt(P[j].x*3-P[i].x*2,P[j].y*3-P[i].y*2,P[j].z*3-P[i].z*2)})};
 me.render=()=>{const ch=me.wires.map(w=>w[0]+'|'+w[1]),L=arruma();for(const k in vivos)if(!ch.includes(k)){some(vivos[k]);delete vivos[k]}
  ch.forEach((k,i)=>{if(!L[i])return;let f=vivos[k];if(!f){f=vivos[k]=novo();poe(f,ultimo||L[i].map(p=>p.clone()));ultimo=null}f.de=f.P.map(p=>p.clone());f.ate=L[i];f.t=0;pinta(f,o.cor(me.wires[i]))});acorda(700)};
 me.cores=()=>me.wires.forEach(w=>{const f=vivos[w[0]+'|'+w[1]];f&&pinta(f,o.cor(w))});
 passos.push(dt=>{let mov=0;for(const k in vivos){const f=vivos[k];if(f.t<1){f.t=Math.min(1,f.t+dt*2.6);const e=f.t<.5?4*f.t**3:1-Math.pow(-2*f.t+2,3)/2;poe(f,f.de.map((p,i)=>p.clone().lerp(f.ate[i],e)));mov=1}}return mov});
 const curva=(a,x,z,y)=>{const p=v3(...a.p),e=v3(x,y,z),d=p.distanceTo(e),c=new T.CatmullRomCurve3([p,p.clone().add(v3(0,0,.9)),v3(p.x*.65+x*.35,1.25,Math.max(p.z,z)+1.2+d*.1),v3(p.x*.2+x*.8,1.5,z+1.5),v3(x,y,z+.7),e],false,'centripetal');return divide(c.getPoints(80))};
 const perto=(p,tq)=>{let b=null,d=tq?34:26;for(const k in me.pos){const t=me.pos[k],q=tela(...(t.alvo||t.p)),g=Math.hypot(q.x-p.x,q.y-p.y);if(g<d){d=g;b=k}}return b};me.perto=perto;
 const sobre=(p,tq)=>{let b=-1,d=tq?15:10;me.wires.forEach((w,i)=>{const f=vivos[w[0]+'|'+w[1]];if(f)for(let j=4;j<NF-3;j+=2){const q=tela(f.P[j].x,f.P[j].y,f.P[j].z),g=Math.hypot(q.x-p.x,q.y-p.y);if(g<d){d=g;b=i}}});return b};
 me.add=(a,b)=>{if(me.bloqueado||a===b||me.wires.length>=me.max||me.wires.some(w=>w.includes(a)&&w.includes(b)))return false;me.wires.push([a,b]);me.sel=null;me.render();op.encaixe&&op.encaixe();o.muda();return true};
 me.tirar=i=>{if(me.bloqueado)return;me.wires.splice(i,1);me.sel=null;me.render();op.solta&&op.solta();o.muda()};
 const acabaSolto=()=>{if(solto){some(solto);solto=null}};
 me.baixa=(p,tq)=>{const t=perto(p,tq);if(t){if(me.bloqueado)return'preso';if(me.sel&&me.sel!==t){ultimo=null;me.add(me.sel,t)||(me.sel=null);return'fio'}me.drag={a:t,p0:p,moved:false,tq};me.sel=t;acorda(80);return'arrasta'}const i=me.bloqueado?-1:sobre(p,tq);if(i>=0){me.tirar(i);return'fio'}if(me.sel){me.sel=null;acorda(80);o.muda()}return null};
 me.move=p=>{const d=me.drag;if(!d)return;if(!d.moved&&Math.hypot(p.x-d.p0.x,p.y-d.p0.y)<7)return;d.moved=true;const w=plano(p.x,p.y-(d.tq?14:0),2);if(!w)return;const t=perto(p,d.tq);d.alvo=t&&t!==d.a?t:null;const q=d.alvo?me.pos[d.alvo].p:[w.x,2,w.z];if(!solto){solto=novo();pinta(solto,0xE8750C)}poe(solto,curva(me.pos[d.a],q[0],q[2],q[1]));acorda(60)};
 me.solta=()=>{const d=me.drag;if(!d)return;me.drag=null;if(d.moved){const P=solto&&solto.P;acabaSolto();me.sel=null;if(d.alvo){ultimo=P;if(!me.add(d.a,d.alvo))ultimo=null}}acorda(100);o.muda()};
 me.desce=()=>{me.drag=null;me.sel=null;ultimo=null;acabaSolto()};me.sobre=sobre;me.vivos=vivos}

/* ===== camera, toque e quadro ===== */
const passos=[];let W=1,H=1;const tela=(x,y,z)=>{const q=v3(x,y,z).project(C);return{x:(q.x+1)/2*W,y:(1-q.y)/2*H}},ray=new T.Raycaster(),pl0=new T.Plane(v3(0,1,0),0),hit=v3(0,0,0);
const plano=(px,py,y)=>{ray.setFromCamera({x:px/W*2-1,y:1-py/H*2},C);pl0.constant=-y;return ray.ray.intersectPlane(pl0,hit)?{x:hit.x,z:hit.z}:null};
const toca=(p,m)=>{ray.setFromCamera({x:p.x/W*2-1,y:1-p.y/H*2},C);return ray.intersectObject(m,true).length>0};
const loc=e=>{const r=cvs.getBoundingClientRect();return{x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}};
let ult=0,rodando=false,vivo=0,soma=0,cont=0;
function acorda(ms){vivo=Math.max(vivo,performance.now()+(ms||0));if(!rodando){rodando=true;ult=0;requestAnimationFrame(passo)}}
function passo(t){const dt=ult?Math.min(.05,(t-ult)/1000):.016;if(ult){soma+=t-ult;if(++cont===40){if(soma/cont>30&&pr>1.1){pr=Math.max(1,pr-.4);tam()}soma=cont=0}}ult=t;let m=0;for(const f of passos)if(f(dt))m=1;R.shadowMap.needsUpdate=true;S.updateMatrixWorld();R.render(S,C);op.quadro&&op.quadro();if(m||performance.now()<vivo)requestAnimationFrame(passo);else{rodando=false;soma=cont=0}}
function tam(){W=pal.clientWidth||1;H=pal.clientHeight||1;R.setPixelRatio(pr);R.setSize(W,H,false);cvs.style.width='100%';cvs.style.height='100%';C.aspect=W/H;
 const q=op.area,al=v3((q[0]+q[1])/2,0,(q[2]+q[3])/2),dir=v3(0,49,op.inclina||17).normalize();let a=20,b=130;for(let i=0;i<18;i++){const d=(a+b)/2;C.position.copy(al).addScaledVector(dir,d);C.lookAt(al);C.updateProjectionMatrix();C.updateMatrixWorld();let ok=true;for(const x of[q[0],q[1]])for(const z of[q[2],q[3]]){const k=v3(x,0,z).project(C);if(Math.abs(k.x)>1||Math.abs(k.y)>1)ok=false}ok?b=d:a=d}C.position.copy(al).addScaledVector(dir,b);C.lookAt(al);C.updateProjectionMatrix();C.updateMatrixWorld();acorda(50)}
/* quem recebe o toque: op.pega(p,tq) devolve {move,solta} ou true (so tocou) ou null (deixa a pagina rolar) */
let dono=null;cvs.addEventListener('pointerdown',e=>{op.toque&&op.toque();const d=op.pega(loc(e),e.pointerType!=='mouse');if(d){e.preventDefault();cvs.focus({preventScroll:true});if(d!==true){dono=d;cvs.setPointerCapture(e.pointerId)}}});
cvs.addEventListener('pointermove',e=>{if(dono)dono.move(loc(e));else if(e.pointerType==='mouse')cvs.style.cursor=op.pode&&op.pode(loc(e))?'pointer':''});for(const k of['pointerup','pointercancel'])cvs.addEventListener(k,()=>{if(dono){const d=dono;dono=null;d.solta()}});
cvs.addEventListener('touchstart',e=>{const t=e.touches[0];if(dono||(op.pode&&op.pode(loc(t),true)))e.preventDefault()},{passive:false});
new ResizeObserver(tam).observe(pal);document.addEventListener('visibilitychange',()=>{if(!document.hidden)acorda(100)});cvs.addEventListener('webglcontextlost',e=>e.preventDefault());cvs.addEventListener('webglcontextrestored',()=>acorda(500));
setTimeout(tam,0);
return{T,S,R,C,M,MF,cil,bx,ext,rr,pl,cv,cor,v3,deita,oclu,halo,tex,wt,rb,ti,imp,fosco,metal,furo,boca,ledq,kre,placa,solda,resist,SG,Fios,tela,toca,acorda,passos,get W(){return W},get H(){return H}}};
