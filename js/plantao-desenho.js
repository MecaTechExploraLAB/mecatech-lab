/* ferramentas de desenho comuns */
const N='#0B1F45',B1='#0068C9',B2='#1E9BFF',B3='#5CC3FF',Y='#FFC83D',R='#E5342B',G='#22A35A',S='#C9D3E0',D='#33507F';
const kit=c=>{c.lineJoin=c.lineCap='round';const o={
 rr(x,y,w,h,r,f,l=9,s=N){c.beginPath();c.roundRect(x,y,w,h,r);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=s;c.stroke()}},
 el(x,y,a,b,f,l=9,s=N){c.beginPath();c.ellipse(x,y,a,b,0,0,7);if(f){c.fillStyle=f;c.fill()}if(l){c.lineWidth=l;c.strokeStyle=s;c.stroke()}},
 ln(p,w,s){c.beginPath();p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.lineWidth=w;c.strokeStyle=s;c.stroke()}};return o};
const carimbo=(c,x,y,t)=>{c.save();c.translate(x,y);c.rotate(-.06);const k=kit(c);c.font='900 78px Inter,sans-serif';const w=c.measureText(t).width+70;k.rr(-w/2,-62,w,124,22,R,11);c.fillStyle='#fff';c.textAlign='center';c.fillText(t,0,28);c.restore()};
