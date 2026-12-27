/* Fábrica MecaTech: sons da fábrica, feitos pelo próprio navegador (nenhum arquivo de áudio).
   Cada som tem um lugar: fica mais alto quando o Pino chega perto e vai para o lado certo do fone. */
var FABRICA=(function(){'use strict';
var ac=null,geral=null,med=null,ru=null,L={},ou={x:0,z:0,rx:1,rz:0},qd=0;
function liga(c){if(ac||!c)return;ac=c;geral=ac.createGain();geral.gain.value=0;var lim=ac.createDynamicsCompressor();lim.threshold.value=-14;lim.ratio.value=6;geral.connect(lim);lim.connect(ac.destination);med=lim;
 ru=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);var d=ru.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 ['1','2'].forEach(function(n){cam('servo'+n,[['sawtooth',95,.10],['triangle',380,.16]],0,900);cam('esteira'+n,[['triangle',58,.2]],['bandpass',260,1.2,.35],700)});
 cam('torno',[['sawtooth',118,.12],['square',236,.04]],['bandpass',2300,1.4,.5],3200);cam('broca',[['sawtooth',210,.10],['square',630,.03]],['bandpass',3400,3,.45],4200);
 cam('agua',[],['bandpass',1500,.6,.5],5200);cam('motor',[['sawtooth',46,.3],['square',92,.08]],0,420);cam('ar',[],['highpass',4200,.7,.5],12000);cam('pist',[],['highpass',2600,.6,.6],11000);cam('galpao',[['sine',50,.22],['sine',100.6,.08]],['lowpass',320,.5,.35],500);
 /* sirene: dois tons que sobem e descem */
 var s=cam('sirene',[['square',700,.13],['triangle',1050,.12]],0,2600),l=ac.createOscillator(),g=ac.createGain(),g2=ac.createGain();l.type='triangle';l.frequency.value=.85;g.gain.value=190;g2.gain.value=285;l.connect(g);l.connect(g2);g.connect(s.o[0].frequency);g2.connect(s.o[1].frequency);l.start()}
/* camada contínua: osciladores + ruído filtrado -> passa-baixa -> volume -> lado */
function cam(n,os,r,corte){var f=ac.createBiquadFilter(),g=ac.createGain(),p=ac.createStereoPanner?ac.createStereoPanner():ac.createGain(),o=[];f.type='lowpass';f.frequency.value=corte;g.gain.value=0;f.connect(g);g.connect(p);p.connect(geral);
 os.forEach(function(q){var a=ac.createOscillator(),v=ac.createGain();a.type=q[0];a.frequency.value=q[1];v.gain.value=q[2];a.connect(v);v.connect(f);a.start();a.f0=q[1];o.push(a)});
 if(r){var b=ac.createBufferSource(),h=ac.createBiquadFilter(),v=ac.createGain();b.buffer=ru;b.loop=true;h.type=r[0];h.frequency.value=r[1];h.Q.value=r[2];v.gain.value=r[3];b.connect(h);h.connect(v);v.connect(f);b.start(0,Math.random())}
 return L[n]={g:g,p:p,o:o}}
function perto(x,z,r){var dx=x-ou.x,dz=z-ou.z,d=Math.hypot(dx,dz);return{v:1/(1+Math.pow(d/(r||5),2)),p:Math.max(-.8,Math.min(.8,(dx*ou.rx+dz*ou.rz)/9))}}
function vol(n,v,x,z,r,min,tom){var c=L[n],q=x==null?{v:1,p:0}:perto(x,z,r),t=ac.currentTime;c.g.gain.setTargetAtTime(v*Math.max(min||0,q.v),t,.06);if(c.p.pan)c.p.pan.setTargetAtTime(q.p,t,.1);if(tom)c.o.forEach(function(o){o.frequency.setTargetAtTime(o.f0*tom,t,.04)})}
/* sons curtos */
function sopro(t,dur,v,f,s){var b=ac.createBufferSource(),h=ac.createBiquadFilter(),g=ac.createGain();b.buffer=ru;h.type='bandpass';h.frequency.setValueAtTime(f,t);h.frequency.exponentialRampToValueAtTime(f*.45,t+dur);h.Q.value=.8;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0005,t+dur);b.connect(h);h.connect(g);g.connect(s);b.start(t,Math.random());b.stop(t+dur+.02)}
function bate(t,f,dur,v,s,tp){var o=ac.createOscillator(),g=ac.createGain();o.type=tp||'triangle';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.6,t+dur);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0005,t+dur);o.connect(g);g.connect(s);o.start(t);o.stop(t+dur+.02)}
var CURTO={fecha:function(t,s){sopro(t,.16,.5,5200,s);bate(t+.13,1250,.09,.32,s,'square');bate(t+.13,310,.14,.5,s)},
 abre:function(t,s){bate(t,820,.05,.22,s,'square');sopro(t+.02,.42,.75,6500,s);bate(t+.09,240,.1,.3,s)},
 pousa:function(t,s){bate(t,170,.16,.6,s);bate(t,1900,.05,.12,s,'square')},
 porta:function(t,s){sopro(t,.5,.3,900,s);bate(t+.44,120,.2,.7,s);bate(t+.44,640,.08,.2,s,'square')},
 grampo:function(t,s){bate(t,520,.07,.3,s,'square');bate(t+.05,150,.18,.6,s)},
 cai:function(t,s){bate(t,1400,.3,.2,s);bate(t,2110,.24,.12,s);bate(t,190,.14,.6,s);bate(t+.13,1400,.16,.1,s)},
 serve:function(t,s){sopro(t,.22,.3,900+Math.random()*300,s);bate(t,420+Math.random()*160,.1,.05,s,'sine')},
 cavaco:function(t,s){for(var i=0;i<4;i++)bate(t+i*.035,2600+Math.random()*1900,.06,.1,s,'square');sopro(t,.12,.25,6000,s)}};
function toca(n,x,z){if(!ac||geral.gain.value<.01)return;var q=perto(x,z,6),g=ac.createGain(),p=ac.createStereoPanner?ac.createStereoPanner():null;if(q.v<.02)return;g.gain.value=q.v;if(p){p.pan.value=q.p;g.connect(p);p.connect(geral)}else g.connect(geral);CURTO[n](ac.currentTime+.005,g);setTimeout(function(){(p||g).disconnect()},1500)}
/* a cada quadro */
function quadro(dt,on,pos,cam3,A,B,perto2,E){if(!ac)return;qd+=dt;if(qd<.045)return;qd=0;geral.gain.setTargetAtTime(on?.9:0,ac.currentTime,.05);if(!on)return;var m=cam3.matrixWorld.elements;ou={x:pos.x,z:pos.z,rx:m[0],rz:m[2]};
 var l1=A.chave&&!A.travaEl,l2=B.chave&&!B.travaEl;
 vol('galpao',.3);vol('servo1',Math.min(1,A.giro*.5)*.8,0,-6,5.5,0,.75+Math.min(1.2,A.giro*.45));vol('servo2',Math.min(1,B.giro*.5)*.8,24,-6,5.5,0,.75+Math.min(1.2,B.giro*.45));
 vol('esteira1',l1?.5:0,Math.max(-14,Math.min(10,pos.x)),-6,4.5);vol('esteira2',l2?.5:0,Math.max(12,Math.min(35,pos.x)),-6,4.5);
 vol('torno',A.usina?.62:0,0,-8.5,6,0,A.usina?1+.12*Math.sin(ac.currentTime*2.2):1);vol('broca',B.usina?.25+.5*B.usina:0,24,-8.5,6,0,1.15-.3*(B.usina||0));
 vol('pist',A.sopro?.5:0);vol('ar',A.vaza>=0&&A.bar>.6?.38*Math.min(1,A.bar/4):0,-7.6,-2,5);
 vol('agua',E&&E.agua?.5*E.agua:0,39.7,-5,5);vol('motor',E&&E.saiu?.9:0,60,-6,12,.25,1.5);
 var a=[[A,0],[B,24],[E||{},39.7]].filter(function(q){return q[0].cor===0}).sort(function(x,y){return Math.abs(pos.x-x[1])-Math.abs(pos.x-y[1])}),sx=a.length?a[0][1]:0;vol('sirene',a.length?(perto2?.6:1.5):0,sx,-9,10,.4)}
return{liga:liga,toca:toca,quadro:quadro,cala:function(){if(geral){geral.gain.cancelScheduledValues(0);geral.gain.value=0}},saida:function(){return med},camadas:L}})();
