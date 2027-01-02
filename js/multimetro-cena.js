/* MecaTech LAB: bancada 3D do multimetro. Desenha so quando algo muda, para nao gastar bateria. */
window.Bancada3D=function(pal,op){
const T=THREE;T.ColorManagement.legacyMode=false;
const R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
const cvs=R.domElement;cvs.setAttribute('role','application');cvs.setAttribute('aria-label','Bancada com multímetro. Teclas 1 a 4 giram o seletor: desligado, tensão contínua, tensão alternada e continuidade.');cvs.tabIndex=0;pal.appendChild(cvs);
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

/* ===== multimetro ===== */
const MX=-3.75,MZ=.2,D=new T.Group();D.position.set(MX,0,MZ);S.add(D);oclu(D,.1,.1,9.3,17.6,.9,.75);
ext(rr(9.4,17.8,1.7),2.7,.55,borr(0xF07A1A),D,18);
for(const s of[-1,1])for(let i=0;i<9;i++){const c=new T.Mesh(new T.CapsuleGeometry(.12,1.3,4,8),borr(0xD96508));c.position.set(s*4.6,1.35,-1.8+i*.62);c.castShadow=true;D.add(c)}
ext(rr(8.35,16.75,1.25),3.25,.32,plast(0x14294F),D,16);
const Y=3.255;ext(rr(7.5,15.9,.9),.1,.03,plast(0x1C222B,{roughness:.62,envMapIntensity:.6}),D).position.y=Y-.03;
const DET=[{a:-145,l:'OFF'},{a:-42,l:'V DC'},{a:42,l:'V AC'},{a:92,l:'•)))'}],KZ=.95;
pl(7.5,15.9,cv(900,1908,(g,w,h)=>{const px=120;g.translate(w/2,h/2);const t=(s,x,y,z,c,f)=>F(g,s,x*px,y*px,z*px,c||'#EEF3FA',f);g.textAlign='center';g.textBaseline='middle';
t('MecaTech',-.75,-7.28,.62);t('LAB',1.6,-7.28,.62,'#5CC3FF');
g.strokeStyle='#3A4658';g.lineWidth=.035*px;g.beginPath();g.arc(0,KZ*px,2.95*px,0,7);g.stroke();
DET.forEach(({a},i)=>{const r=a*Math.PI/180,x=Math.sin(r),y=-Math.cos(r),c=['#EEF3FA','#FFC53D','#FF9C94','#5CC3FF'][i];g.strokeStyle=g.fillStyle=c;g.lineWidth=.09*px;g.lineCap='round';g.beginPath();g.moveTo(x*2.5*px,(KZ+y*2.5)*px);g.lineTo(x*(i==3?2.6:2.8)*px,(KZ+y*2.8)*px);g.stroke();
const X=x*(i==3?3.0:3.32)+(i==3?.12:0),Z=KZ+y*3.32;
if(i==0)t('OFF',X-.12,Z+.12,.6,c);
if(i==1){t('V',X-.25,Z-.2,.78,c);g.lineWidth=.07*px;g.beginPath();g.moveTo((X+.1)*px,(Z-.3)*px);g.lineTo((X+.62)*px,(Z-.3)*px);g.stroke();g.setLineDash([.11*px,.13*px]);g.beginPath();g.moveTo((X+.1)*px,(Z-.1)*px);g.lineTo((X+.66)*px,(Z-.1)*px);g.stroke();g.setLineDash([]);t('DC',X-.95,Z-.2,.42,c)}
if(i==2){t('V',X-.3,Z-.2,.78,c);g.lineWidth=.07*px;g.beginPath();for(let k=0;k<=20;k++){const q=k/20;g[k?'lineTo':'moveTo']((X+.04+q*.56)*px,(Z-.2-Math.sin(q*6.28)*.13)*px)}g.stroke();t('AC',X+.98,Z-.2,.42,c)}
if(i==3){g.beginPath();g.arc((X-.12)*px,Z*px,.1*px,0,7);g.fill();g.lineWidth=.075*px;for(const k of[.24,.42,.6]){g.beginPath();g.arc((X-.16)*px,Z*px,k*px,-.75,.75);g.stroke()}}});
t('COM',-1.75,4.92,.5);t('VΩ',1.75,4.92,.5,'#FF6A5E','Barlow');t('CAT III 600 V',0,7.42,.34,'#A9B8CC','Barlow')}),{roughness:.7,envMapIntensity:.5},D,0,Y+.075,0);
const vz=-4.9;ext(rr(6.7,3.7,.42),.2,.08,M(0x07090C,.12),D).position.set(0,Y+.03,vz);
/* visor: redesenha so quando o texto muda */
const LC=document.createElement('canvas');LC.width=590;LC.height=290;const LT=new T.CanvasTexture(LC);LT.anisotropy=8;let lk=null;
pl(5.9,2.9,LT,{roughness:.6,envMapIntensity:.55},D,0,Y+.24,vz);
const SEG={0:'abcdef',1:'bc',2:'abdeg',3:'abcdg',4:'bcfg',5:'acdfg',6:'acdefg',7:'abc',8:'abcdefg',9:'abcdfg','-':'g',O:'abcdef',L:'def',' ':''};
function visor(s,am,au,som){const k=s+am+au+som;if(k===lk)return false;lk=k;const g=LC.getContext('2d'),W=590,H=290;g.setTransform(1,0,0,1,0,0);let q=g.createLinearGradient(0,0,W,H);q.addColorStop(0,'#c5d0b4');q.addColorStop(1,'#a9b799');g.fillStyle=q;g.fillRect(0,0,W,H);
q=g.createLinearGradient(0,0,0,45);q.addColorStop(0,'rgba(20,30,15,.5)');q.addColorStop(1,'rgba(20,30,15,0)');g.fillStyle=q;g.fillRect(0,0,W,45);q=g.createLinearGradient(0,0,35,0);q.addColorStop(0,'rgba(20,30,15,.35)');q.addColorStop(1,'rgba(20,30,15,0)');g.fillStyle=q;g.fillRect(0,0,35,H);
if(s===''){LT.needsUpdate=true;return true}
const neg=s[0]==='-';if(neg)s=s.slice(1);const d=[];for(const c of s)c==='.'?d[d.length-1].p=1:d.push({c});while(d.length<4)d.unshift({c:' '});
const a=65,b=82.5,e=16,hz=(X,y)=>{g.beginPath();g.moveTo(X+4,y);g.lineTo(X+4+e/2,y-e/2);g.lineTo(X+a-4-e/2,y-e/2);g.lineTo(X+a-4,y);g.lineTo(X+a-4-e/2,y+e/2);g.lineTo(X+4+e/2,y+e/2);g.fill()},vt=(X,y)=>{g.beginPath();g.moveTo(X,y+4);g.lineTo(X+e/2,y+4+e/2);g.lineTo(X+e/2,y+b-4-e/2);g.lineTo(X,y+b-4);g.lineTo(X-e/2,y+b-4-e/2);g.lineTo(X-e/2,y+4+e/2);g.fill()};
const dg=(o,x,y)=>{for(const k of o)k=='a'?hz(x,y):k=='g'?hz(x,y+b):k=='d'?hz(x,y+2*b):k=='f'?vt(x,y):k=='b'?vt(x+a,y):k=='e'?vt(x,y+b):vt(x+a,y+b)};
g.transform(1,0,-.09,1,30,0);const XS=[95,200,305,410],yy=70;g.fillStyle='rgba(20,28,16,.06)';XS.forEach(x=>dg('abcdefg',x,yy));g.fillStyle='rgba(20,28,16,.2)';d.forEach((o,i)=>dg(SEG[o.c],XS[i]+5,yy+5));g.fillStyle='#12180F';d.forEach((o,i)=>{dg(SEG[o.c],XS[i],yy);if(o.p){g.beginPath();g.arc(XS[i]+85,yy+2*b,9,0,7);g.fill()}});if(neg)g.fillRect(26,yy+b-8,44,16);
g.setTransform(1,0,0,1,0,0);g.font='700 60px Barlow,sans-serif';g.textBaseline='alphabetic';g.fillText(au,520,244);g.font='700 30px Barlow,sans-serif';g.fillText(am,522,96);g.fillText('AUTO',24,46);if(som){g.font='700 32px Barlow,sans-serif';g.lineWidth=5;g.strokeStyle='#12180F';g.beginPath();g.arc(290,34,5,0,7);g.fill();for(const k of[13,22,31]){g.beginPath();g.arc(288,34,k,-.75,.75);g.stroke()}}
LT.needsUpdate=true;return true}
LT.encoding=T.sRGBEncoding;
/* chave seletora */
const KB=new T.Group();KB.position.set(0,Y+.08,KZ);D.add(KB);const KG=new T.Group();KB.add(KG);
{const s=new T.Shape(),n=30;for(let i=0;i<=n*6;i++){const a=i/(n*6)*6.28318,r=2.12+.055*Math.cos(a*n);s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}ext(s,.62,.09,plast(0x2A313C,{roughness:.42}),KG,1);ext(rr(1.05,3.95,.45),.72,.16,plast(0x353D4A,{roughness:.4}),KG).position.y=.58;ext(rr(.16,1.35,.07),.05,.015,M(0xFFC53D,.4),KG).position.set(0,1.29,-1.12)}
const JK={};for(const[k,x,c,cc]of[['b',-1.75,0x14171C,0x1A1D22],['r',1.75,0xC4161C,0xC81D22]]){const t=new T.Mesh(new T.TorusGeometry(.62,.17,12,36),plast(c));t.rotation.x=Math.PI/2;t.position.set(x,Y+.1,6.05);t.castShadow=true;D.add(t);
const P=new T.Group();P.position.set(x,Y+.1,6.05);D.add(P);const q=borr(cc);cil(.46,.5,.9,q,P,0,.45,0);const a=new T.Mesh(new T.SphereGeometry(.46,24,14),q);a.position.y=.9;a.castShadow=true;P.add(a);deita(cil(.2,.36,1.1,q,P,0,.95,.72));JK[k]=v3(MX+x,Y+1.05,MZ+6.05+1.2)}

/* ===== fontes ===== */
const FO={};const grupo=(n,x,z)=>{const g=new T.Group();g.position.set(x,0,z);S.add(g);g.visible=false;FO[n]=g;return g};
/* pilha 9 V */
function pilha(){const B=grupo('bat',5.6,-3.6),w=3.9,l=6.3,h=2.5;oclu(B,0,0,w,l,.6,.7);
ext(rr(w,l,.22),h,.2,MF(0x20252D,.28,.35,{clearcoat:.8,clearcoatRoughness:.12}),B);for(const s of[1,-1])ext(rr(w+.03,.22,.08),h+.04,.05,aco2,B).position.set(0,-.02,s*(l/2-.16));
pl(w-.3,l-.75,cv(620,990,(g,W,H)=>{g.fillStyle='#0E4E9E';g.fillRect(0,0,W,H*.3);const q=g.createLinearGradient(0,0,W,0);q.addColorStop(0,'#20252D');q.addColorStop(.5,'#39414D');q.addColorStop(1,'#20252D');g.fillStyle=q;g.fillRect(0,H*.3,W,H);g.fillStyle='#5CC3FF';g.fillRect(0,H*.3-12,W,12);g.textAlign='center';F(g,'MecaTech',W/2,190,92,'#fff');F(g,'9V',W/2,640,330,'#FFC53D');F(g,'ALCALINA',W/2,745,62,'#C8D3E2','Barlow');F(g,'+',W/2-155,935,150,'#fff','Barlow');F(g,'–',W/2+155,930,150,'#fff','Barlow')}),{roughness:.3,metalness:.15},B,0,h+.006,0);
bx(w-.4,h-.4,.08,plast(0x111418),B,0,h/2,l/2+.02);deita(cil(.44,.44,.5,aco,B,-1.02,h/2,l/2+.28));deita(cil(.52,.52,.12,aco2,B,-1.02,h/2,l/2+.08));deita(cil(.66,.6,.45,aco,B,1.02,h/2,l/2+.26,6));deita(cil(.44,.44,.02,M(0x0b0d10,.6),B,1.02,h/2,l/2+.5))}
pilha();
/* fonte 24 V */
{const B=grupo('fonte',5.6,-3.9),w=7,l=7.6,h=2.7,ch=M(0x9AA2AC,.42,.7,{envMapIntensity:.75,bumpMap:G1,bumpScale:.002});oclu(B,0,.3,w,l+.8,.7,.75);ext(rr(w,l,.18),h,.1,ch,B);
pl(w-.3,l-.3,cv(900,980,(g,W,H)=>{for(let j=0;j<6;j++)for(let i=0;i<19;i++){const x=72+i*42,y=60+j*40;g.fillStyle='#14181E';g.beginPath();g.roundRect?g.roundRect(x-15,y-9,30,18,9):g.rect(x-15,y-9,30,18);g.fill();g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=2;g.beginPath();g.moveTo(x-10,y+10);g.lineTo(x+10,y+10);g.stroke()}
g.fillStyle='#10294F';g.fillRect(40,320,W-80,520);g.fillStyle='#5CC3FF';g.fillRect(40,320,W-80,12);g.textAlign='left';F(g,'MecaTech',80,420,76,'#fff');F(g,'FONTE',80,500,54,'#9CC9F5','Barlow');F(g,'24 V',78,690,200,'#FFC53D');g.textAlign='right';F(g,'DC',W-80,690,110,'#fff');g.textAlign='left';F(g,'5 A  •  120 W',82,790,56,'#C8D3E2','Barlow');g.textAlign='right';F(g,'DC OK',W-130,418,44,'#C8D3E2','Barlow')}),{roughness:.45},B,0,h+.008,-.1);
const led=new T.Mesh(new T.SphereGeometry(.16,16,10),M(0x22e06a,.3,0,{emissive:0x22e06a,emissiveIntensity:2}));led.position.set(2.98,h,-.68);B.add(led);halo(B,2.98,h+.2,-.68,0x22e06a,1.5);
const bo=ext(rr(6.2,1.7,.12),1.5,.1,plast(0x12301F,{color:0x1B6B43}),B);bo.position.set(0,0,l/2+.75);for(const x of[-1.5,1.5]){bx(1.7,.5,.5,M(0x0c1a12,.8),B,x,.75,l/2+1.48);cil(.52,.52,.16,aco2,B,x,1.53,l/2+.72);bx(.8,.06,.13,M(0x2a2f36,.6),B,x,1.62,l/2+.72).rotation.y=.5}
pl(6.2,.5,cv(744,60,(g,W)=>{g.textAlign='center';F(g,'+V',W/2-180,50,60,'#B00D12','Barlow');F(g,'–V',W/2+180,50,60,'#0B0D11','Barlow')}),{roughness:.5},B,0,h+.012,l/2-.42);
}
/* tomada */
const ETQ=[];function tomada(n,txt,c){const B=grupo(n,5.6,-3.6);oclu(B,0,0,7.4,9.4,.6,.7);ext(rr(7.4,9.4,.35),1.25,.12,plast(0xD5DAE0),B);ext(rr(7.9,9.9,.55),.42,.14,MF(0xC9CED5,.45,0,{clearcoat:.25,envMapIntensity:.6}),B).position.y=1.15;const yb=1.58;
const hx=new T.Shape(),pt=[[-2.9,-.05],[-2.05,1.5],[2.05,1.5],[2.9,-.05],[2.05,-1.35],[-2.05,-1.35]];pt.forEach((p,i)=>hx[i?'lineTo':'moveTo'](p[0],p[1]));hx.closePath();
const mod=rr(6.5,4.3,.3),fu=new T.Path();pt.slice().reverse().forEach((p,i)=>fu[i?'lineTo':'moveTo'](p[0],p[1]));fu.closePath();mod.holes.push(fu);const m=ext(mod,.42,.05,MF(0xD3D8DE,.42,0,{clearcoat:.3,envMapIntensity:.6}),B);m.position.y=yb-.02;
const fd=new T.Mesh(new T.ShapeGeometry(hx),plast(0x9FA8B3,{envMapIntensity:.5}));fd.rotation.x=-Math.PI/2;fd.position.y=yb+.01;fd.receiveShadow=true;B.add(fd);
for(const[x,z]of[[-1.5,.18],[1.5,.18],[0,-.42]]){const a=new T.Mesh(new T.RingGeometry(.3,.44,32),M(0xC9CFD6,.5));a.rotation.x=-Math.PI/2;a.position.set(x,yb+.02,z);B.add(a);const f=new T.Mesh(new T.CircleGeometry(.31,32),M(0x050608,.9));f.rotation.x=-Math.PI/2;f.position.set(x,yb+.025,z);B.add(f);const l=new T.Mesh(new T.RingGeometry(.17,.25,24),M(0xB98A3A,.35,.9));l.rotation.x=-Math.PI/2;l.position.set(x,yb+.03,z);B.add(l)}
for(const z of[-3.9,3.9]){cil(.3,.3,.08,aco2,B,0,yb+.02,z);bx(.42,.03,.07,M(0x333840,.7),B,0,yb+.06,z).rotation.y=.6}
pl(4.4,1.25,cv(704,200,(g,W,H)=>{g.fillStyle=c;g.beginPath();g.roundRect?g.roundRect(4,4,W-8,H-8,34):g.rect(4,4,W-8,H-8);g.fill();g.textAlign='center';F(g,txt,W/2,144,132,'#fff')}),{roughness:.5},B,0,yb+.012,-2.95)}
tomada('t127','127 V ~','#0E4E9E');tomada('t220','220 V ~','#C4161C');tomada('tx','? V ~','#3A4658');
/* placa do LED */
const LED={};{const B=grupo('led',5.4,-3.9);oclu(B,0,0,8,5.6,.5,.7);ext(rr(8,5.6,.4),.36,.1,M(0x0E5A3C,.38,0),B);pl(7.8,5.4,cv(780,540,(g,W,H)=>{g.strokeStyle='#C9A24A';g.lineWidth=16;g.lineJoin='round';g.beginPath();g.moveTo(130,470);g.lineTo(130,170);g.lineTo(330,170);g.moveTo(450,170);g.lineTo(650,170);g.lineTo(650,470);g.stroke();g.textAlign='center';F(g,'LED',390,395,64,'#fff');F(g,'470 Ω',250,330,44,'#DCEFE4','Barlow');F(g,'+',255,490,96,'#fff','Barlow');F(g,'–',525,490,96,'#fff','Barlow');g.fillStyle='rgba(255,255,255,.75)';for(const x of[28,752])for(const y of[28,512]){g.beginPath();g.arc(x,y,12,0,7);g.fill()}}),{roughness:.4},B,0,.368,0);
const vm=MF(0xC81810,.14,0,{emissive:0xff1408,emissiveIntensity:0,clearcoat:1,transparent:true,opacity:.94}),l=new T.Mesh(new T.LatheGeometry([[0,2.35],[.45,2.25],[.78,1.95],[.9,1.5],[.9,.5],[1.06,.48],[1.06,.2],[0,.2]].map(p=>new T.Vector2(p[0],p[1])).reverse(),40),vm);l.position.set(0,.3,-1);l.castShadow=true;B.add(l);LED.m=vm;LED.h=halo(B,0,2.2,-.8,0xff3a20,7);LED.p=new T.PointLight(0xff2a14,0,14,2);LED.p.position.set(0,3.2,-.4);B.add(LED.p);LED.h.visible=false;
const r=new T.Group();r.position.set(-2.6,.75,.35);r.rotation.y=Math.PI/2;B.add(r);const c=new T.Mesh(new T.LatheGeometry([[0,-.95],[.24,-.93],[.36,-.8],[.36,-.55],[.28,-.45],[.28,.45],[.36,.55],[.36,.8],[.24,.93],[0,.95]].map(p=>new T.Vector2(p[0],p[1])),24),M(0xD9B98A,.45));c.rotation.z=Math.PI/2;c.castShadow=true;r.add(c);[[-.66,0xC9A227,.37],[-.28,0x6B2FA0,.29],[0,0x5A2A12,.29],[.66,0xC9A227,.37]].forEach(q=>{cil(q[2],q[2],.14,M(q[1],.4),r,q[0],0,0,24).rotation.z=Math.PI/2});
for(const x of[-2.6,2.6]){ext(rr(1.3,1.1,.1),.9,.06,plast(0x1B6B43),B).position.set(x,.3,2.15);cil(.42,.42,.12,aco2,B,x,1.22,2.15);bx(.66,.05,.11,M(0x2a2f36,.6),B,x,1.29,2.15).rotation.y=.5}}

/* ===== pontas de prova ===== */
function ponta(c){const P=new T.Group();S.add(P);const m=plast(c,{roughness:.36}),b=borr(c);cil(.09,.015,.5,aco,P,0,.25,0,12);cil(.09,.09,1.1,aco,P,0,1,0,12);
const l=new T.Mesh(new T.LatheGeometry([[0,1.45],[.26,1.45],[.3,1.55],[.34,2.35],[.72,2.42],[.75,2.52],[.72,2.62],[.44,2.7],[.46,3.1],[.52,4.2],[.47,5.6],[.4,6.6],[.34,6.7],[0,6.7]].map(p=>new T.Vector2(p[0],p[1])),32),m);l.castShadow=l.receiveShadow=true;P.add(l);
for(let i=0;i<7;i++){const t=new T.Mesh(new T.TorusGeometry(.5-.004*i,.045,6,28),b);t.rotation.x=Math.PI/2;t.position.y=3.35+i*.2;P.add(t)}for(let i=0;i<5;i++)cil(.27-.02*i,.28-.02*i,.12,b,P,0,6.82+i*.19,0,16);cil(.17,.17,1.1,b,P,0,7.2,0,16);return P}
/* cabo: malha unica, atualizada sem criar lixo */
function Cabo(c,r,ns){const NR=10,m=new T.Mesh(new T.BufferGeometry(),M(c,.42)),n=(ns+1)*(NR+1),p=new Float32Array(n*3),q=new Float32Array(n*3),ix=[];for(let i=0;i<ns;i++)for(let j=0;j<NR;j++){const a=i*(NR+1)+j,b=a+NR+1;ix.push(a,a+1,b,b,a+1,b+1)}
m.geometry.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));m.geometry.setAttribute('normal',new T.BufferAttribute(q,3).setUsage(T.DynamicDrawUsage));m.geometry.setIndex(ix);m.frustumCulled=false;m.castShadow=m.receiveShadow=true;S.add(m);
const cu=new T.CatmullRomCurve3([v3(0,0,0),v3(0,0,1)],false,'centripetal'),A=v3(0,0,0),B=v3(0,0,0),t=v3(0,0,0),u=v3(0,0,0),w=v3(0,0,0);
m.poe=pts=>{cu.points=pts;u.set(1,0,0);for(let i=0;i<=ns;i++){cu.getPoint(i/ns,A);cu.getPoint(Math.min(1,i/ns+.004),B);if(i==ns){B.copy(A);cu.getPoint(1-.004,t);t.subVectors(A,t)}else t.subVectors(B,A);t.normalize();u.addScaledVector(t,-u.dot(t));if(u.lengthSq()<1e-6)u.set(0,1,0).addScaledVector(t,-t.y);u.normalize();w.crossVectors(t,u);for(let j=0;j<=NR;j++){const a=j/NR*6.28318,co=Math.cos(a),si=Math.sin(a),k=(i*(NR+1)+j)*3,x=u.x*co+w.x*si,y=u.y*co+w.y*si,z=u.z*co+w.z*si;q[k]=x;q[k+1]=y;q[k+2]=z;p[k]=A.x+x*r;p[k+1]=Math.max(r,A.y+y*r+0);p[k+2]=A.z+z*r}}m.geometry.attributes.position.needsUpdate=m.geometry.attributes.normal.needsUpdate=true};return m}
const PR={r:{g:ponta(0xC4161C),c:Cabo(0xC81D22,.17,70)},b:{g:ponta(0x17191E),c:Cabo(0x1A1D22,.17,70)}};
/* fios soltos */
const COR=[0x2fa35a,0x2F7BEA],WI=[0,1].map(i=>{const e=[0,1].map(()=>{const g=new T.Group();S.add(g);deita(cil(.1,.1,.9,aco,g,0,0,.45,12));const s=deita(cil(.34,.26,1.5,plast(COR[i]),g,0,0,1.55,20));s.userData.cor=1;return g});return{e,c:Cabo(COR[i],.2,48)}});

/* ===== estado ===== */
let E={src:'bat',m:1,led:0,w:0},N={},WN=[],ST={p:{r:{x:3.4,z:2.6},b:{x:6.9,z:2.6}},w:[]},dial=0,ang=0,drag=null,jit=0,mexe=0,vivo=0;
const A0=()=>DET[dial].a*-Math.PI/180;
const TERM={bat:B=>[['bp',B.x-1.02,1.25,B.z+3.68,[-.07,-.09,1]],['bm',B.x+1.02,1.25,B.z+3.66,[.16,-.09,1]]],
fonte:B=>[['fp',B.x-1.5,1.64,B.z+4.55,[-.1,.3,1]],['fm',B.x+1.5,1.64,B.z+4.55,[.14,.3,1]]],
tom:B=>[['tn',B.x-1.5,1.5,B.z+.18,[-.14,.95,1]],['tf',B.x+1.5,1.5,B.z+.18,[.14,.95,1]],['tt',B.x,1.5,B.z-.42,[0,.95,1]]],
led:B=>[['lp',B.x-2.6,1.3,B.z+2.15,[-.06,.1,1]],['lm',B.x+2.6,1.3,B.z+2.15,[.06,.1,1]]]};
const ALT={bat:[3.9,6.3,2.5],fonte:[7,9.2,2.7],t127:[7.9,9.9,1.7],t220:[7.9,9.9,1.7],tx:[7.9,9.9,1.7],led:[8,5.6,1.3]};
function cena(o){E=Object.assign({src:null,m:1,led:0,w:0},o);for(const k in FO)FO[k].visible=false;N={};
 const poe=(n,x,z,t)=>{const g=FO[n];g.visible=true;g.position.set(x,0,z);TERM[t](g.position).forEach(q=>N[q[0]]={id:q[0],x:q[1],y:q[2],z:q[3],d:v3(q[4][0],q[4][1],q[4][2]).normalize()})};
 if(E.src)poe(E.src,E.led?-5.2:5.6,FO[E.src].userData.z||(FO[E.src].userData.z=FO[E.src].position.z),E.src[0]==='t'?'tom':E.src);if(E.led)poe('led',4.9,-3.9,'led');
 D.visible=!!E.m;for(const k of['r','b']){PR[k].g.visible=PR[k].c.visible=!!E.m;const a=(E.pos||{})[k]||(k==='r'?[3.3,2.2]:[7.2,2.2]);ST.p[k]={x:a[0],z:a[1],t:null}}
 ST.w=[];WI.forEach((w,i)=>{const on=!!E.w;w.c.visible=on;w.e.forEach(g=>g.visible=on);pinta(i,COR[i]);if(on)ST.w.push({e:E.w[i].map(p=>({x:p[0],z:p[1],t:null})),q:0})});pulo=1;cor3=null;fita();acorda(900)}
let cor3=null,pulo=1;
function pinta(i,c){WI[i].c.material.color.set(c);WI[i].e.forEach(g=>g.children[1].material.color.set(c))}
function nos(){const l=Object.values(N);ST.w.forEach((w,i)=>w.e.forEach((e,j)=>l.push({id:'w'+i+j,x:e.x,z:e.z,y:e.t&&N[e.t]?N[e.t].y+.1:.45,d:v3(j?.1:-.03,.5,1).normalize()})));return l}
const perto=(p,l,d)=>{let b=null;for(const n of l){const k=Math.hypot(n.x-p.x,n.z-p.z);if(k<d){d=k;b=n}}return b};
/* pontas de prova encostadas uma na outra */
const encosta=()=>{const a=ST.p.r,b=ST.p.b;return!!E.m&&!(a.t&&b.t)&&Math.hypot(a.x-b.x,a.z-b.z)<1.15};
/* circuito: junta os pontos ligados por fio e calcula cada potencial (numero complexo na tomada) */
function resolve(){const par={},f=x=>par[x]===undefined||par[x]===x?(par[x]=x):(par[x]=f(par[x])),u=(a,b)=>{par[f(a)]=f(b)};ST.w.forEach((w,i)=>{if(!w.q)u('w'+i+'0','w'+i+'1');w.e.forEach((e,j)=>{if(e.t)u('w'+i+j,e.t)})});
 const s=E.src,short=s==='bat'&&f('bp')===f('bm'),lit=!short&&!!E.led&&f('lp')===f('bp')&&f('lm')===f('bm');
 const F0=s==='bat'?{bp:[short?0:lit?9.31:9.42,0],bm:[0,0]}:s==='fonte'?{fp:[24.12,0],fm:[0,0]}:!s?{}:(s==='t127'||(s==='tx'&&E.v===127))?{tf:[127.3,0],tn:[.3,0],tt:[0,0]}:{tf:[127.1,0],tn:[-63.6,110.3],tt:[0,0]};
 const ac=!!s&&s[0]==='t',P=n=>{if(!n)return null;for(const k in F0)if(f(k)===f(n))return F0[k];return null};
 const en=encosta(),l=nos(),tq=k=>{const p=ST.p[k];if(!E.m||(drag&&drag.k===k&&!drag.enc))return null;const n=p.t?l.find(q=>q.id===p.t):null;return n?n.id:null},t1=tq('r'),t2=tq('b'),tr=t1||(en?t2:null),tb=t2||(en?t1:null),a=P(tr),b=P(tb);
 return{src:s,ac,short,lit,tr,tb,enc:en,conn:en||!!(tr&&tb&&f(tr)===f(tb)),dc:a&&b&&!ac?a[0]-b[0]:0,ca:a&&b&&ac?Math.hypot(a[0]-b[0],a[1]-b[1]):0,solto:a==null||b==null}}

/* ===== projecao, arrasto e toque ===== */
let W=1,H=1;const tela=(x,y,z)=>{const q=v3(x,y,z).project(C);return{x:(q.x+1)/2*W,y:(1-q.y)/2*H}},ray=new T.Raycaster(),pl0=new T.Plane(v3(0,1,0),0),hit=v3(0,0,0);
const plano=(px,py,y)=>{ray.setFromCamera({x:px/W*2-1,y:1-py/H*2},C);pl0.constant=-y;return ray.ray.intersectPlane(pl0,hit)?{x:hit.x,z:hit.z}:null};
const loc=e=>{const r=cvs.getBoundingClientRect();return{x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}};
const segd=(p,a,b)=>{const x=b.x-a.x,y=b.y-a.y,t=Math.max(0,Math.min(1,((p.x-a.x)*x+(p.y-a.y)*y)/(x*x+y*y||1)));return Math.hypot(p.x-a.x-t*x,p.y-a.y-t*y)};
const botao=()=>{const o=tela(MX,Y+.9,MZ+KZ),q=tela(MX+2.15,Y+.9,MZ+KZ);return{o,r:Math.abs(q.x-o.x)}};
const rot=i=>{const r=DET[i].a*Math.PI/180,k=i==3?3.05:3.3;return tela(MX+Math.sin(r)*k+[0,-.33,.38,0][i],Y,MZ+KZ-Math.cos(r)*k)};
function pega(p,tq){const lim=tq?30:22;let b=null,d=lim;
 if(!E.m)ST.w.forEach((w,i)=>w.e.forEach((e,j)=>{const g=WI[i].e[j],a=tela(g.position.x,g.position.y,g.position.z),c=v3(0,0,2.4).applyMatrix4(g.matrixWorld),k=segd(p,a,tela(c.x,c.y,c.z));if(k<d){d=k;b={k:'w',i,j,o:e}}}));
 if(E.m)for(const k of['r','b']){const g=PR[k].g,c=v3(0,7,0).applyMatrix4(g.matrixWorld),q=segd(p,tela(g.position.x,g.position.y,g.position.z),tela(c.x,c.y,c.z))-4;if(q<d){d=q;b={k,o:ST.p[k]}}}
 if(b)return b;if(!E.m)return null;
 for(let i=0;i<4;i++){const q=rot(i);if(Math.hypot(q.x-p.x,q.y-p.y)<(tq?30:26))return{k:'sel',i}}
 const q=botao();if(Math.hypot(p.x-q.o.x,p.y-q.o.y)<q.r*1.08)return{k:'bot'};return null}
function gira(i){if(i===dial)return;dial=i;op.clique&&op.clique();acorda(500);op.muda()}
const altura=y=>y;
function aponta(e){const p=loc(e);if(e.type==='pointerdown'){op.toque&&op.toque();const t=pega(p,e.pointerType!=='mouse');if(!t)return;e.preventDefault();cvs.focus({preventScroll:true});if(t.k==='sel'){gira(t.i);return}
 drag=t;cvs.setPointerCapture(e.pointerId);if(t.k!=='bot'){const g=t.k==='w'?WI[t.i].e[t.j]:PR[t.k].g;t.y=g.position.y;const w=plano(p.x,p.y,t.y);t.dx=t.o.x-w.x;t.dz=t.o.z-w.z;t.o.t=null;if(t.k==='w')for(const k of['r','b'])if(ST.p[k].t==='w'+t.i+t.j)ST.p[k].t=null}else t.p0=p;cvs.style.cursor='grabbing';acorda(300);op.muda();return}
 if(!drag){if(e.pointerType==='mouse'&&e.type==='pointermove')cvs.style.cursor=pega(p)?'grab':'';return}
 if(e.type==='pointermove'){if(drag.k==='bot'){const o=botao().o;if(Math.hypot(p.x-drag.p0.x,p.y-drag.p0.y)<5)return;drag.mov=1;const a=Math.atan2(p.x-o.x,-(p.y-o.y))*180/Math.PI;let b=0,d=999;DET.forEach((q,i)=>{const k=Math.abs(((a-q.a+540)%360)-180);if(k<d){d=k;b=i}});gira(b);return}
  const w=plano(p.x,p.y,drag.y);if(!w)return;drag.o.x=Math.max(lx[0],Math.min(lx[1],w.x+drag.dx));drag.o.z=Math.max(lz[0],Math.min(lz[1],w.z+drag.dz));acorda(200);op.muda();return}
 if(drag.k==='bot'){if(!drag.mov)gira((dial+1)%4)}else{const w=drag.k==='w',me=w?'w'+drag.i+drag.j:'',outro=w?null:ST.p[drag.k==='r'?'b':'r'].t;const q=w?null:ST.p[drag.k==='r'?'b':'r'],n=perto(drag.o,w?Object.values(N):nos().filter(a=>a.id!==outro),w?1.7:1.55);if(n&&n.id!==me){drag.o.x=n.x;drag.o.z=n.z;drag.o.t=n.id;op.encaixe&&op.encaixe()}else if(q&&encosta()){drag.o.x=q.x+(drag.o.x<q.x?-.14:.14);drag.o.z=q.z;op.encaixe&&op.encaixe()}}
 drag=null;cvs.style.cursor='';acorda(700);op.muda()}
let lx=[-9,11],lz=[-9,3.4];
['pointerdown','pointermove','pointerup','pointercancel'].forEach(t=>cvs.addEventListener(t,aponta));
cvs.addEventListener('touchstart',e=>{const t=e.touches[0];if(drag||pega(loc(t),true))e.preventDefault()},{passive:false});
cvs.addEventListener('keydown',e=>{if(E.m&&e.key>='1'&&e.key<='4'){op.toque&&op.toque();gira(+e.key-1)}});

/* ===== animacao ===== */
const UP=v3(0,1,0),q1=new T.Quaternion(),q2=new T.Quaternion(),tmp=v3(0,0,0),SU={r:null,b:null};
function alvoPonta(k){const p=ST.p[k],n=p.t?nos().find(q=>q.id===p.t):null;if(n){p.x=n.x;p.z=n.z;return{y:n.y,d:n.d}}
 const en=encosta(),ot=ST.p[k==='r'?'b':'r'],peg=drag&&drag.k===k&&!en;let y=peg?2.3:.56,x=p.x,z=p.z;if(x<MX+5.3)y=Math.max(y,z<MZ+9.3?4.5:y);for(const s of[E.src,E.led&&'led'])if(s){const a=ALT[s],g=FO[s].position;if(Math.abs(x-g.x)<a[0]/2+.5&&Math.abs(z-g.z)<a[1]/2+.3)y=Math.max(y,a[2]+(peg?1.1:.6))}
 if(en){const on=ot.t&&nos().find(q=>q.id===ot.t),sg=p.x===ot.x?(k==='r'?-1:1):p.x<ot.x?-1:1;return{y:on?on.y+.1:y,d:v3(sg*(on?.5:.33),on?on.d.y:0,1).normalize()}}
 return{y,d:tmp.set(k==='r'?-.05:.08,peg?.12:y>1?-.02:0,1).clone().normalize()}}
function anima(dt){let mov=0;const k=pulo?1:1-Math.pow(.0009,dt),kl=pulo?1:1-Math.pow(.01,dt);
 let da=((A0()-ang+Math.PI*3)%(Math.PI*2))-Math.PI;if(Math.abs(da)>.002){ang+=da*(pulo?1:1-Math.pow(.00001,dt));mov=1}else ang=A0();KG.rotation.y=ang;
 if(E.m)for(const c of['r','b']){const P=PR[c],a=alvoPonta(c),p=ST.p[c],g=P.g,kx=drag&&drag.k===c?1:k;const ox=g.position.x,oy=g.position.y,oz=g.position.z;g.position.x+=(p.x-ox)*kx;g.position.z+=(p.z-oz)*kx;g.position.y+=(a.y-oy)*k;q2.setFromUnitVectors(UP,a.d);g.quaternion.slerp(q2,k);if(Math.abs(g.position.x-ox)+Math.abs(g.position.y-oy)+Math.abs(g.position.z-oz)>.002||g.quaternion.angleTo(q2)>.003)mov=1;g.updateMatrixWorld(true);
  const t=v3(0,7.5,0).applyMatrix4(g.matrixWorld),d=v3(0,1,0).applyQuaternion(g.quaternion),J=JK[c],e=c==='b'?1.0:0,dx=t.x-J.x;const zb=Math.max(10.3+e,Math.min(t.z+.5+e*.5,11.4+e*.6)),ach=Math.max(0,1-Math.abs(dx)/15);
  const al=[v3(J.x+dx*.03,1.5,9.95+e*.15),v3(J.x+dx*.2-ach*.6,.19,zb+ach*.5),v3(J.x+dx*.62+ach*.5,.19,zb+.35+ach*.6),v3(t.x+d.x*1.7-dx*.05,Math.max(.19,t.y*.35),Math.max(t.z+1.1,zb-.9))];
  if(!SU[c]||pulo)SU[c]=al;else SU[c].forEach((q,i)=>{const o=q.distanceTo(al[i]);q.lerp(al[i],kl);if(o>.01)mov=1});
  P.c.poe([J,v3(J.x,J.y-.12,J.z+.6),SU[c][0],SU[c][1],SU[c][2],SU[c][3],t.clone().addScaledVector(d,.35),t])}
 ST.w.forEach((w,i)=>{const pts=w.e.map((e,j)=>{const g=WI[i].e[j],n=e.t&&N[e.t];if(n){e.x=n.x;e.z=n.z}const peg=drag&&drag.k==='w'&&drag.i===i&&drag.j===j,y=n?n.y+.1:peg?1.9:.4,kx=peg?1:k,o=g.position.clone();g.position.x+=(e.x-o.x)*kx;g.position.z+=(e.z-o.z)*kx;g.position.y+=(y-o.y)*k;if(g.position.distanceTo(o)>.002)mov=1;g.rotation.x=n?.1:peg?.15:0;g.updateMatrixWorld(true);return v3(0,0,2.25).applyMatrix4(g.matrixWorld)});
  const[a,b]=pts,L=a.distanceTo(b),s=Math.max(1.6,4.6-L*.3);WI[i].c.poe([a,v3(a.x,Math.max(.22,a.y*.5),a.z+.7),v3(a.x*.72+b.x*.28,.22,Math.max(a.z,b.z)+s*.8),v3(a.x*.28+b.x*.72,.22,Math.max(a.z,b.z)+s*.8),v3(b.x,Math.max(.22,b.y*.5),b.z+.7),b])});
 pulo=0;return mov}
function led(on){if(LED.on===on)return;LED.on=on;LED.m.emissiveIntensity=on?1.5:0;LED.h.visible=on;LED.p.intensity=on?3:0;acorda(60)}
let ult=0,rodando=false,soma=0,cont=0;
function acorda(ms){vivo=Math.max(vivo,performance.now()+(ms||0));if(!rodando){rodando=true;ult=0;requestAnimationFrame(passo)}}
function passo(t){const dt=ult?Math.min(.05,(t-ult)/1000):.016;if(ult&&drag){soma+=t-ult;if(++cont===40){if(soma/cont>30&&pr>1.1){pr=Math.max(1,pr-.4);tam()}soma=cont=0}}ult=t;const m=anima(dt);R.shadowMap.needsUpdate=true;S.updateMatrixWorld();R.render(S,C);op.quadro&&op.quadro();if(m||performance.now()<vivo)requestAnimationFrame(passo);else rodando=false}
/* so o visor mudou: nao refaz sombra */
function pisca(){if(!rodando)R.render(S,C)}
function tam(){W=pal.clientWidth||1;H=pal.clientHeight||1;R.setPixelRatio(pr);R.setSize(W,H,false);cvs.style.width='100%';cvs.style.height='100%';fita()}
/* enquadra a bancada inteira, em qualquer formato de tela */
function fita(){C.aspect=W/H;const alvo=v3(E.m?.75:0,0,E.m?1.5:.6),dir=v3(0,49,17).normalize(),cx=E.m?[[-8.8,-9.2],[10.1,-9.2],[-8.8,12.3],[10.1,12.3]]:[[-9.6,-8],[9.6,-8],[-9.6,8.4],[9.6,8.4]];let a=20,b=130;for(let i=0;i<18;i++){const d=(a+b)/2;C.position.copy(alvo).addScaledVector(dir,d);C.lookAt(alvo);C.updateProjectionMatrix();C.updateMatrixWorld();let ok=true;for(const[x,z]of cx){const q=v3(x,x<1&&E.m?2:0,z).project(C);if(Math.abs(q.x)>1||Math.abs(q.y)>1)ok=false}ok?b=d:a=d}C.position.copy(alvo).addScaledVector(dir,b);C.lookAt(alvo);C.updateProjectionMatrix();C.updateMatrixWorld();acorda(50)}
new ResizeObserver(tam).observe(pal);document.addEventListener('visibilitychange',()=>{if(!document.hidden)acorda(100)});
cvs.addEventListener('webglcontextlost',e=>{e.preventDefault()});cvs.addEventListener('webglcontextrestored',()=>{pulo=1;lk=null;acorda(500);op.muda()});
tam();
return{DET,cena,resolve,visor,led,pinta,nos,acorda,pisca,tela,rot,gira,get dial(){return dial},set dial(i){dial=i;acorda(400)},get drag(){return drag},get fios(){return ST.w},get pontas(){return ST.p},get larg(){return W},get alt(){return H},tira:(i)=>{pinta(i,0xC9D3DF);acorda(50)},R,_pos:(k)=>{const g=PR[k].g;return g.position}}};
