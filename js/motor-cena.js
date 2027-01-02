/* MecaTech LAB: caixa de ligacao de 12 terminais, motor e medidores (usa js/bancada3d.js) */
window.MotorCena=function(pal,op){
const B=Base3D(pal,Object.assign({area:[-9.9,9.9,-10.6,11.1]},op)),{T,S,M,MF,cil,bx,ext,rr,v3,deita,oclu,halo,tex,ti,imp,fosco,metal,acorda}=B;
B.R.domElement.setAttribute('aria-label','Caixa de ligação com 12 terminais, rede trifásica e motor. Arraste de um terminal a outro para ligar um fio.');
const G=(x,z,y=0,P=S)=>{const g=new T.Group();g.position.set(x,y,z);P.add(g);return g},FASE=[0xB3151A,0xC99A00,0x1F5FBF];
/* caixa fundida */
const cx=MF(0x1B4A8C,.5,.1,{specularIntensity:.5,envMapIntensity:.7}),b=G(-3.3,.5);oclu(S,-3.3,.5,12,19.4,.7,.9);{const s=rr(12,19.4,1.6),h=new T.Path(rr(10.2,17.6,1).getPoints());s.holes.push(h);ext(s,2.6,.2,cx,b,12);ext(rr(11.4,18.8,1.3),.4,0,fosco(0x143463),b);const s2=rr(11.5,18.9,1.4),h2=new T.Path(rr(10.6,18,1.1).getPoints());s2.holes.push(h2);ext(s2,.12,.02,fosco(0x15171a),b,12).position.y=2.58;for(const x of[-5.5,5.5])for(const z of[-9.15,9.15]){cil(.42,.42,.06,fosco(0x08090a),b,x,2.72,z,28);const t=new T.Mesh(new T.TorusGeometry(.42,.07,8,28),metal(0xBFC4C8,.3));t.rotation.x=Math.PI/2;t.position.set(x,2.74,z);b.add(t)}}
/* prensa-cabo e cabo da rede */
{const g=G(-3.3,-9.5,1.5),p=fosco(0x22252a);for(const[r,l,z,n]of[[1.45,.5,-.35,6],[1.3,1.1,-1.1,36],[1.5,.7,-1.8,8]])deita(cil(r,r,l,p,g,0,0,z,n));deita(cil(1,1,9,fosco(0x17191d),g,0,0,-6,32))}
/* bloco isolante e pinos */
const PX=[-6.5,-3.3,-.1],PZ=[-5.8,-2.5,.85,4.15,7.35],lat=metal(0xC29A45,.28),zn=metal(0xB9BEC2,.3),bk=fosco(0x1f1b18,{roughness:.45});
ext(rr(9.7,2.5,.3),.95,.1,fosco(0x8a8f94),G(-3.3,PZ[0]));ext(rr(9.7,12.7,.3),.95,.1,bk,G(-3.3,2.6));
for(const x of[-8.05,-4.9,-1.7,1.45])bx(.22,.5,12.5,bk,S,x,1.15,2.6);for(const z of[-.8,2.5,5.8])bx(9.5,.4,.2,bk,S,-3.3,1.1,z);
const TM=[],BL=[];PZ.forEach((z,j)=>PX.forEach((x,i)=>{const id=j?'T'+((j-1)*3+i+1):'L'+(i+1),g=G(x,z);cil(.66,.66,1,lat,g,0,1.35,0,6);cil(.26,.26,2.6,lat,g,0,2.5,0,18);for(let k=0;k<4;k++){const t=new T.Mesh(new T.TorusGeometry(.268,.02,5,18),lat);t.rotation.x=Math.PI/2;t.position.y=3.42+k*.1;g.add(t)}cil(.6,.6,.08,zn,g,0,2.92,0,32);const q=cil(.52,.52,.36,zn,g,0,3.13,0,6);q.rotation.y=(i+j)*.5;
 const w=j?(id.length>2?1.12:.86):1.12;imp(S,x-1.02,1.03,z+.72,w,.86,c=>{B.rb(c,0,0,w,.86,.16,j?'#F4F1E8':'#0B1F45');ti(c,j?id.slice(1):id,w/2,.47,.8,j?'#101318':'#fff')});if(!j){const s=new T.Mesh(new T.TorusGeometry(.72,.09,8,32),fosco(FASE[i]));s.rotation.x=Math.PI/2;s.position.y=1;g.add(s)}
 TM.push({id,p:[x,1.98,z],alvo:[x,3.3,z],borda:0});BL.push([x-.72,x+.72,z-.72,z+.72,id])}));
/* condutores da rede ate L1 L2 L3 */
PX.forEach((x,i)=>{const c=new T.CatmullRomCurve3([v3(-3.3+(i-1)*.6,1.5,-9.4),v3(-3.3+(i-1)*.7,1.6,-8.4),v3(x*.55-3.3*.45,1.9,-7.5),v3(x,2,-6.9),v3(x,2,-6.2)],false,'centripetal'),m=new T.Mesh(new T.TubeGeometry(c,40,.27,12),fosco(FASE[i]));m.castShadow=m.receiveShadow=true;S.add(m)});
{const c=new T.CatmullRomCurve3([v3(-2.2,1.2,-9.3),v3(-1,1.2,-8.2),v3(.4,.9,-7.6)],false,'centripetal'),m=new T.Mesh(new T.TubeGeometry(c,24,.2,10),fosco(0x2E8B3D));m.castShadow=true;S.add(m);cil(.42,.42,.4,metal(0xC8CCD0,.3),S,.5,.8,-7.5,6)}
/* motor */
const MT={};{const g=G(6.6,-.2),y=2.15,az=()=>MF(0x1B62C4,.4,.05,{clearcoat:.4,clearcoatRoughness:.3,envMapIntensity:.8});oclu(S,6.6,.2,4.2,7.4,.7,.8);MT.m=az();const a2=MF(0x174F9E,.48,.05,{clearcoat:.3,envMapIntensity:.8});MT.m2=a2;const cz=(r1,r2,l,m,z,n)=>deita(cil(r1,r2,l,m,g,0,y,z,n||48));
cz(1.42,1.42,4,a2,0);const n=36,I=new T.InstancedMesh(new T.BoxGeometry(.075,.42,3.9),MT.m,n),q=new T.Object3D();let k=0;for(let i=0;i<n;i++){const a=i/n*6.2832;q.position.set(Math.sin(a)*1.6,y+Math.cos(a)*1.6,0);q.rotation.set(0,0,-a);if(Math.cos(a)>.86)q.scale.set(.001,.001,.001);else q.scale.set(1,1,1);q.updateMatrix();I.setMatrixAt(k++,q.matrix)}I.castShadow=I.receiveShadow=true;g.add(I);
cz(1.86,1.86,.34,MT.m,-2.1);cz(1.3,1.78,.42,MT.m,-2.45);cz(.62,.72,.25,a2,-2.72);cz(1.86,1.86,.3,MT.m,2.1);cz(1.84,1.8,1.35,a2,2.9);for(let i=0;i<4;i++){const a=.785+i*1.5708;cz(.13,.13,.14,metal(0xC0C4C8,.3),-2.32,6).position.set(Math.cos(a)*1.55,y+Math.sin(a)*1.55,-2.32)}
ext(rr(1.9,1.9,.2),.95,.12,MT.m,g).position.set(0,y+1.2,-.3);ext(rr(2.05,2.05,.24),.24,.08,MT.m,g).position.set(0,y+2.1,-.3);for(const x of[-.8,.8])for(const z of[-1.1,.5])cil(.11,.11,.1,metal(0xC0C4C8,.3),g,x,y+2.38,z,6);imp(g,0,y+2.34,-.3,1.5,.5,c=>ti(c,'MecaTech',.75,.27,.34,'#fff','center','Chakra'));
for(const x of[-1.5,1.5])for(const z of[-1.35,1.35]){ext(rr(.95,.9,.12),.3,.05,a2,g).position.set(x,0,z);bx(.42,1.5,.5,a2,g,x*.86,.95,z);cil(.15,.15,.14,metal(0xC0C4C8,.3),g,x,.36,z,6)}
const e=MT.e=new T.Group();e.position.set(0,y,-3.5);g.add(e);deita(cil(.3,.3,1.9,metal(0xD0D4D8,.2),e,0,0,.1,28));/* polia */const pg=metal(0x8d9399,.35);deita(cil(1.15,1.15,.24,pg,e,0,0,-.42,48));deita(cil(.92,.92,.3,pg,e,0,0,-.2,48));deita(cil(1.15,1.15,.24,pg,e,0,0,.02,48));for(let i=0;i<3;i++){const a=i*2.094,t=bx(.26,.05,.26,i?M(0xF4F6F8,.5):M(0xF07A1A,.5),e,Math.sin(a)*1.15,Math.cos(a)*1.15,-.42);t.rotation.z=-a;const u=bx(.26,.05,.26,i?M(0xF4F6F8,.5):M(0xF07A1A,.5),e,Math.sin(a)*1.15,Math.cos(a)*1.15,.02);u.rotation.z=-a}
const c=new T.CatmullRomCurve3([v3(2.6,1.3,-1.2),v3(3.6,.9,-1.1),v3(4.4,1.6,-.7),v3(5.6,3.7,-.5)],false,'centripetal'),m=new T.Mesh(new T.TubeGeometry(c,36,.27,12),fosco(0x17191d));m.castShadow=m.receiveShadow=true;S.add(m);const pc=cil(.4,.4,.6,fosco(0x22252a),S,5.5,y+1.65,-.5,18);pc.rotation.z=Math.PI/2;cil(.42,.42,.55,fosco(0x22252a),S,2.95,1.3,-1.2,18).rotation.z=Math.PI/2;
MT.f=[[-.5,.4,3.4],[.5,-.9,4],[.1,-2,3.2]].map(p=>{const h=halo(g,p[0],y+2.9,p[1],0x3a3d42,p[2]);h.material.blending=T.NormalBlending;h.material.opacity=.85;h.visible=false;return h})}
const mr=B.Medidor(6.6,-7.9,5.4,3,3),mg=B.Medidor(6.6,6.3,5.4,2.9,4),mt=B.Medidor(6.6,9.5,5.4,2.9,3);
const fios=new B.Fios({pino:1,area:[-8.3,1.7,-7.1,8.5],passo:.4,folga:.16,y:2.95,r:.15,raio:21,cor:op.cor,muda:op.muda,max:40,barra:w=>{const a=+w[0].slice(1),b=+w[1].slice(1);return w[0][0]==='T'&&w[1][0]==='T'&&Math.abs(a-b)===1&&((a-1)/3|0)===((b-1)/3|0)}});
fios.terminais(TM,BL);const VM=['#ff4a36','#ff2a18'],VD=['#5dff9c','#1fd06a'],AM=['#ffc23d','#ff9a10'],c0=new T.Color(0x1B62C4),c1=new T.Color(0x174F9E),cv=new T.Color(0x4a1206);let ang=0,ut=-1;
return Object.assign(B,{fios,motor:()=>[6.6,2.1,-3.7],
 /* s: v, st('ON','OFF','CAIU'), rpm, T, ang, treme, fumaca */
 estado:s=>{mr(String(s.v),'REDE  '+s.st,'V',s.st==='ON'?VD:VM);mg(String(Math.round(s.rpm/10)*10),'ROTAÇÃO','rpm',VD);mt(String(Math.round(s.T)),'TEMPERATURA','°C',s.T>120?VM:s.T>85?AM:VD);
  const t=Math.min(1,Math.max(0,(s.T-60)/95));if(Math.abs(t-ut)>.01){ut=t;for(const m of[MT.m,MT.m2]){m.color.copy(m===MT.m?c0:c1).lerp(cv,t);m.emissive.setHex(0xff3000);m.emissiveIntensity=t*.22}acorda(60)}MT.f.forEach(f=>{if(f.visible!==!!s.fumaca){f.visible=!!s.fumaca;acorda(60)}});
  const a=s.ang+(s.treme?(Math.random()-.5)*.12:0);if(Math.abs(a-ang)>1e-4){ang=a;MT.e.rotation.z=-a;acorda(40)}}})};
