(function(){
'use strict';
const K=window.KTT;const {WS,TRACKS,ITEMS,CC,PHYS}=K;const INK='#1b1d29';
const THEME={grass:{bg:'#5fae4a',bg2:'#549e41',off:'#6fb955',sky:['#7fc8ff','#cdeeff'],hill:'#4d8f5a',hill2:'#6aa86f',road:'#767d8a',fog:'#cdeeff'},
  beach:{bg:'#2f95d6',bg2:'#2b88c4',off:'#ead49b',sky:['#67c3ff','#fff2c9'],hill:'#3c9ab8',hill2:'#7cc7d1',road:'#7a7f8c',fog:'#e9f6ff'},
  snow:{bg:'#eef4f8',bg2:'#e2ebf2',off:'#f6fafc',sky:['#9fc4e8','#eef6ff'],hill:'#c9d8e6',hill2:'#a7bdd2',road:'#6f7684',fog:'#eef6ff'},
  lava:{bg:'#ff6a1f',bg2:'#e8501a',off:'#4a3a3a',sky:['#2a1420','#7a2a1a'],hill:'#3a1f22',hill2:'#5a2a22',road:'#6b6f78',fog:'#5a2a1a'}};
const CSS=`.ktg{position:absolute;inset:0;background:#0f1420;color:#fff;font:14px/1.35 system-ui,-apple-system,Segoe UI,sans-serif;overflow:hidden;user-select:none;-webkit-user-select:none}
.ktg *{box-sizing:border-box}.ktg button{font:inherit;cursor:pointer}
.ktg .scr{position:absolute;inset:0;overflow:auto;display:none;background:radial-gradient(circle at 30% 0%,#26375a,#0f1420 70%)}.ktg .scr.on{display:block}
.ktg .menu{max-width:900px;margin:0 auto;padding:26px 16px 40px}
.ktg h1{margin:0;font-size:52px;font-weight:900;font-style:italic;letter-spacing:-1px;color:#ffd166;text-shadow:3px 3px 0 #e53935,6px 6px 0 #1b1d29}
.ktg .tag{color:#b8c4dd;margin:8px 0 20px}
.ktg .tracks{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}.ktg .tr{border:2px solid #2c3a58;border-radius:12px;background:#17213a;padding:6px;color:inherit;text-align:left}.ktg .tr.on{border-color:#ffd166}
.ktg .tr canvas{width:100%;display:block;border-radius:8px;background:#0b0f18}.ktg .tr b{display:block;padding:5px 3px 1px}.ktg .tr small{color:#ffd166;padding:0 3px}
.ktg .row{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:12px 0}
.ktg .seg{display:flex;flex-wrap:wrap;border-radius:10px;overflow:hidden;border:2px solid #2c3a58}.ktg .seg button{border:0;background:#17213a;color:#cfd8ea;padding:8px 13px}.ktg .seg button.on{background:#ffd166;color:#2a1e05;font-weight:800}
.ktg .btn{border:0;border-radius:10px;padding:11px 18px;font-weight:800;background:#2c3a58;color:#fff}.ktg .btn.go{background:#ffd166;color:#2a1e05}.ktg .btn.big{font-size:18px;padding:14px 28px}.ktg .btn.red{background:#e53935}
.ktg input{padding:10px 12px;border-radius:10px;border:2px solid #2c3a58;background:#0b0f18;color:#fff;font:inherit}
.ktg .sub{color:#8fa0c2;font-size:13px}.ktg h3{margin:18px 0 6px}
.ktg .lob{max-width:640px;margin:0 auto;padding:30px 16px}.ktg .code{font-size:40px;font-weight:900;letter-spacing:6px;color:#ffd166}.ktg .chips{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}.ktg .chip{padding:6px 12px;border-radius:999px;background:#17213a;border-left:6px solid}
.ktg .race{position:absolute;inset:0;display:none;background:#000}.ktg .race.on{display:block}
.ktg canvas.view{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
.ktg .hud{position:absolute;inset:0;pointer-events:none}
.ktg .lap{position:absolute;left:14px;top:12px;font-weight:900;font-size:22px;font-style:italic;text-shadow:2px 2px 0 #000}.ktg .lap small{display:block;font-size:14px;font-style:normal;opacity:.85}
.ktg .pos{position:absolute;left:16px;bottom:16px;font-weight:900;font-style:italic;font-size:64px;line-height:1;color:#ffd166;text-shadow:3px 3px 0 #e53935,5px 5px 0 #000}.ktg .pos sup{font-size:26px}
.ktg .itm{position:absolute;left:50%;top:10px;transform:translateX(-50%);width:74px;height:74px;border-radius:14px;background:rgba(0,0,0,.45);border:3px solid rgba(255,255,255,.75);display:grid;place-items:center}.ktg .itm canvas{width:58px;height:58px}
.ktg .itm small{position:absolute;bottom:-20px;font-weight:800;font-size:12px;white-space:nowrap;text-shadow:1px 1px 0 #000}
.ktg .mini{position:absolute;right:12px;top:12px;width:150px;height:150px;border-radius:12px;background:rgba(0,0,0,.35)}
.ktg .cd{position:absolute;left:50%;top:36%;transform:translate(-50%,-50%);font-size:110px;font-weight:900;font-style:italic;color:#ffd166;text-shadow:5px 5px 0 #e53935,8px 8px 0 #000}
.ktg .msg{position:absolute;left:50%;top:22%;transform:translateX(-50%);font-size:30px;font-weight:900;font-style:italic;text-shadow:3px 3px 0 #000;white-space:nowrap}
.ktg .spd{position:absolute;right:84px;bottom:18px;font-weight:900;font-style:italic;font-size:26px;text-shadow:2px 2px 0 #000}.ktg .spd small{font-size:13px}
.ktg .tc{position:absolute;inset:0;display:none;pointer-events:none}.ktg .tc.on{display:block}
.ktg .tb{position:absolute;pointer-events:auto;border-radius:50%;background:rgba(255,255,255,.16);border:3px solid rgba(255,255,255,.4);color:#fff;font-weight:900;display:grid;place-items:center;touch-action:none}
.ktg .tb.on{background:rgba(255,209,102,.45)}
.ktg .res{position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:rgba(5,8,15,.72);z-index:5}.ktg .res.on{display:flex}
.ktg .card{background:#17213a;border:2px solid #2c3a58;border-radius:16px;padding:20px;min-width:300px;max-width:94vw;max-height:92vh;overflow:auto}.ktg .card h2{margin:0 0 10px;font-size:30px;font-style:italic}
.ktg table{width:100%;border-collapse:collapse}.ktg td{padding:5px 8px;border-bottom:1px solid #26324e}.ktg td.t{text-align:right;color:#ffd166;font-variant-numeric:tabular-nums}.ktg tr.me td{background:#24345a}
.ktg .toast{position:absolute;left:50%;top:60px;transform:translateX(-50%);background:rgba(0,0,0,.8);padding:6px 14px;border-radius:999px;font-weight:700;z-index:9;opacity:0;transition:opacity .2s;pointer-events:none}.ktg .toast.on{opacity:1}
@media (max-width:760px){.ktg .tracks{grid-template-columns:1fr 1fr}.ktg h1{font-size:38px}.ktg .mini{width:100px;height:100px}.ktg .pos{font-size:46px}.ktg .itm{width:58px;height:58px}.ktg .itm canvas{width:44px;height:44px}}`;
let api=null,root=null,cv=null,cx=null,raf=0,G=null,menu={track:0,laps:3,cc:100,diff:'normal'},lastRoom=null;
const $=s=>root.querySelector(s);const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const fmt=ms=>{ms=Math.max(0,ms|0);const m=Math.floor(ms/60000),s=Math.floor(ms/1000)%60,c=Math.floor(ms%1000/10);return m+':'+String(s).padStart(2,'0')+'.'+String(c).padStart(2,'0')};
const ord=n=>n+(n%10===1&&n%100!==11?'st':n%10===2&&n%100!==12?'nd':n%10===3&&n%100!==13?'rd':'th');
let AC=null,eng=null;function ac(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}return AC}
function snd(k,vol){const a=ac();if(!a)return;vol=vol==null?1:vol;const t=a.currentTime;const tone=(f1,f2,d,v,type)=>{const o=a.createOscillator(),g=a.createGain();o.type=type||'square';o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+d);g.gain.setValueAtTime(v*vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+.02)};
  const noise=(d,f,v)=>{const b=a.createBuffer(1,a.sampleRate*d,a.sampleRate),dd=b.getChannelData(0);for(let i=0;i<dd.length;i++)dd[i]=(Math.random()*2-1)*(1-i/dd.length);const s=a.createBufferSource();s.buffer=b;const fl=a.createBiquadFilter();fl.type='bandpass';fl.frequency.value=f;const g=a.createGain();g.gain.value=v*vol;s.connect(fl);fl.connect(g);g.connect(a.destination);s.start(t)};
  ({beep:()=>tone(660,660,.18,.12,'square'),go:()=>tone(990,990,.45,.14,'square'),box:()=>{for(let i=0;i<6;i++)setTimeout(()=>tone(500+i*120,500+i*120,.05,.06,'triangle'),i*45)},boost:()=>{noise(.5,900,.35);tone(200,600,.4,.07,'sawtooth')},hit:()=>{noise(.4,400,.5);tone(300,80,.4,.12,'sawtooth')},lap:()=>{tone(880,880,.12,.1,'triangle');setTimeout(()=>tone(1320,1320,.2,.1,'triangle'),110)},
    fin:()=>[523,659,784,1047].forEach((f,i)=>setTimeout(()=>tone(f,f,.25,.11,'triangle'),i*140)),use:()=>tone(400,900,.15,.08,'triangle'),boom:()=>{noise(.7,200,.9);tone(120,40,.6,.15,'sawtooth')},fall:()=>tone(600,80,.7,.1,'sine'),drift:()=>noise(.12,2400,.08),bump:()=>noise(.12,300,.3)}[k]||(()=>{}))()}
function engine(on,speed,drift){const a=ac();if(!a)return;if(!eng&&on){const o=a.createOscillator(),o2=a.createOscillator(),f=a.createBiquadFilter(),g=a.createGain();o.type='sawtooth';o2.type='square';f.type='lowpass';f.frequency.value=700;g.gain.value=0;o.connect(f);o2.connect(f);f.connect(g);g.connect(a.destination);o.start();o2.start();eng={o,o2,f,g}}
  if(!eng)return;const t=a.currentTime;eng.g.gain.setTargetAtTime(on?.035:0,t,.1);const fr=55+Math.abs(speed)*.55;eng.o.frequency.setTargetAtTime(fr,t,.05);eng.o2.frequency.setTargetAtTime(fr*.5+(drift?8:0),t,.05);eng.f.frequency.setTargetAtTime(400+Math.abs(speed)*3,t,.1)}
function stopEngine(){if(eng){try{eng.o.stop();eng.o2.stop()}catch(e){}eng=null}}
const shade=(h,a)=>{const n=parseInt(h.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const f=v=>Math.max(0,Math.min(255,Math.round(a>0?v+(255-v)*a:v*(1+a))));return'rgb('+f(r)+','+f(g)+','+f(b)+')'};
const assets=new Map();
function trackAssets(ti){if(assets.has(ti))return assets.get(ti);const B=K.build(ti),T=B.T,th=THEME[T.theme];
  const tc=document.createElement('canvas');tc.width=tc.height=WS;const g=tc.getContext('2d');g.fillStyle=th.bg;g.fillRect(0,0,WS,WS);
  let seed=ti*31+7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
  for(let i=0;i<2600;i++){g.fillStyle=rnd()<.5?th.bg2:shade(th.bg,.08);const x=rnd()*WS,y=rnd()*WS,r=6+rnd()*26;g.beginPath();g.ellipse(x,y,r,r*.6,rnd()*3,0,7);g.fill()}
  if(T.theme==='beach')for(let i=0;i<500;i++){g.strokeStyle='rgba(255,255,255,.25)';g.lineWidth=3;const x=rnd()*WS,y=rnd()*WS;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+14,y-8,x+28,y);g.stroke()}
  if(T.theme==='lava')for(let i=0;i<400;i++){g.strokeStyle='rgba(255,220,120,.35)';g.lineWidth=2+rnd()*3;const x=rnd()*WS,y=rnd()*WS;g.beginPath();g.moveTo(x,y);for(let k=0;k<4;k++)g.lineTo(x+(rnd()-.5)*60,y+(rnd()-.5)*60);g.stroke()}
  const path=()=>{g.beginPath();B.pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath()};g.lineJoin='round';g.lineCap='round';
  path();g.strokeStyle=th.off;g.lineWidth=T.w+192;g.stroke();
  if(T.out==='wall'){path();g.strokeStyle=INK;g.lineWidth=T.w+200;g.globalCompositeOperation='destination-over';g.stroke();g.globalCompositeOperation='source-over';path();g.setLineDash([18,18]);g.strokeStyle='#e53935';g.lineWidth=T.w+200;g.globalCompositeOperation='destination-over';g.stroke();g.globalCompositeOperation='source-over';g.setLineDash([])}
  for(let i=0;i<900;i++){const p=B.pts[Math.floor(rnd()*B.N)];const o=(rnd()-.5)*(T.w+170);const x=p[0]+o*(rnd()<.5?1:-1)*.5,y=p[1]+(rnd()-.5)*T.w;g.fillStyle=shade(th.off,rnd()<.5?-.06:.06);g.fillRect(x,y,4,4)}
  path();g.strokeStyle='#fff';g.lineWidth=T.w+22;g.stroke();path();g.setLineDash([22,22]);g.strokeStyle='#e53935';g.lineWidth=T.w+22;g.stroke();g.setLineDash([]);
  path();g.strokeStyle=th.road;g.lineWidth=T.w;g.stroke();
  for(let i=0;i<5000;i++){const p=B.pts[Math.floor(rnd()*B.N)];const o=(rnd()-.5)*T.w*.95;g.fillStyle=rnd()<.5?'rgba(0,0,0,.08)':'rgba(255,255,255,.06)';g.fillRect(p[0]-B.ty[0]*0+o*(rnd()<.5?1:0),p[1]+(rnd()-.5)*T.w*.9,3,3)}
  path();g.setLineDash([26,30]);g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=4;g.stroke();g.setLineDash([]);
  {const s=B.start;g.save();g.translate(s.x,s.y);g.rotate(Math.atan2(s.ty,s.tx));const sq=11;for(let r=0;r<3;r++)for(let c=0;c<Math.ceil(T.w/sq);c++){g.fillStyle=(r+c)%2?'#111':'#fff';g.fillRect(-sq*1.5+r*sq,-T.w/2+c*sq,sq,sq)}g.restore()}
  for(const pd of B.pads){g.save();g.translate(pd.x,pd.y);g.rotate(pd.a);g.fillStyle='#ffb300';g.fillRect(-24,-17,48,34);g.fillStyle='#ffe066';for(let k=0;k<3;k++){g.beginPath();g.moveTo(-18+k*14,-11);g.lineTo(-8+k*14,0);g.lineTo(-18+k*14,11);g.lineTo(-13+k*14,11);g.lineTo(-3+k*14,0);g.lineTo(-13+k*14,-11);g.fill()}g.strokeStyle=INK;g.lineWidth=2;g.strokeRect(-24,-17,48,34);g.restore()}
  const tex=new Uint32Array(g.getImageData(0,0,WS,WS).data.buffer);
  const Z=document.createElement('canvas');Z.width=Z.height=512;const z=Z.getContext('2d');z.fillStyle='#000';z.fillRect(0,0,512,512);z.lineJoin='round';z.lineCap='round';z.scale(.25,.25);
  const zp=()=>{z.beginPath();B.pts.forEach((p,i)=>i?z.lineTo(p[0],p[1]):z.moveTo(p[0],p[1]));z.closePath()};zp();z.strokeStyle='#0000ff';z.lineWidth=T.w+192;z.stroke();zp();z.strokeStyle='#ff0000';z.lineWidth=T.w+26;z.stroke();
  for(const pd of B.pads){z.save();z.translate(pd.x,pd.y);z.rotate(pd.a);z.fillStyle='#ffff00';z.fillRect(-24,-17,48,34);z.restore()}
  const zd=z.getImageData(0,0,512,512).data;const zone=new Uint8Array(512*512);for(let i=0;i<zone.length;i++){const r=zd[i*4],gg=zd[i*4+1],b=zd[i*4+2];zone[i]=r>120&&gg>120?4:r>120?0:b>120?2:3}
  const mm=document.createElement('canvas');mm.width=mm.height=300;const m=mm.getContext('2d');m.scale(300/WS,300/WS);m.lineJoin='round';m.beginPath();B.pts.forEach((p,i)=>i?m.lineTo(p[0],p[1]):m.moveTo(p[0],p[1]));m.closePath();m.strokeStyle='rgba(0,0,0,.6)';m.lineWidth=T.w+70;m.stroke();m.strokeStyle='#e8ecf5';m.lineWidth=T.w;m.stroke();
  const outc=T.out==='water'?th.bg:T.out==='lava'?th.bg:th.bg;const n=parseInt(outc.slice(1),16);const out32=(255<<24)|((n&255)<<16)|(((n>>8)&255)<<8)|(n>>16);
  const A={B,tex,zone,mm,out32,tc};assets.set(ti,A);return A}
function zoneAt(A,x,y){const zx=x>>2,zy=y>>2;if(zx<0||zy<0||zx>=512||zy>=512)return 3;return A.zone[zy*512+zx]}
const kartCache=new Map();
function kartFrames(col){if(kartCache.has(col))return kartCache.get(col);const frames=[];for(let f=0;f<16;f++){const c=document.createElement('canvas');c.width=c.height=192;const g=c.getContext('2d');drawKartModel(g,f/16*Math.PI*2,col,96,122,3.8);frames.push(c)}kartCache.set(col,frames);return frames}
function drawKartModel(g,phi,col,ox,oy,sc){const pitch=.42,cp=Math.cos(pitch),sp=Math.sin(pitch),cph=Math.cos(phi),sph=Math.sin(phi);
  const P=(x,y,z)=>{const X=x*cph-y*sph,D=x*sph+y*cph;return[ox+X*sc,oy+(-z*cp-D*sp)*sc,D*cp-z*sp]};
  const parts=[];const box=(x0,x1,y0,y1,z0,z1,c)=>{const v=[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]];const faces=[[4,5,6,7,'t'],[0,1,5,4,'s'],[1,2,6,5,'s'],[2,3,7,6,'s'],[3,0,4,7,'s']];const N=[[0,0,1],[0,-1,0],[1,0,0],[0,1,0],[-1,0,0]];
    faces.forEach((f,i)=>{const n=N[i];const nd=n[0]*sph+n[1]*cph;const nz=n[2];const view=nd*cp-nz*sp;if(view>=0&&i)return;const pts=f.slice(0,4).map(k=>P(...v[k]));const depth=pts.reduce((a,p)=>a+p[2],0)/4;const light=i===0?.18:n[0]*-.5*cph+n[1]*.3;parts.push({d:depth,f:()=>{g.beginPath();pts.forEach((p,j)=>j?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fillStyle=shade(c,Math.max(-.35,Math.min(.3,light-.05)));g.fill();g.strokeStyle=INK;g.lineWidth=1.6;g.stroke()}})})};
  box(-9,9,-13,13,2,6,'#3a3f4a');box(-8,8,-9,9,5,10,col);box(-6,6,9,16,3,7,col);box(-7,7,-15,-9,5,10,'#5b6170');box(-5,5,-9,-5,9,16,'#2a2d38');
  for(const[x,y]of[[-12,-9],[12,-9],[-12,10],[12,10]])box(x-2.5,x+2.5,y-4,y+4,0,7,'#1b1d29');
  for(const x of[-4,4]){const[a,b,dd]=P(x,-16,8);parts.push({d:dd,f:()=>{g.beginPath();g.arc(a,b,2.2*sc/2.2,0,7);g.fillStyle='#888';g.fill();g.strokeStyle=INK;g.lineWidth=1.2;g.stroke()}})}
  const[hx,hy,hd]=P(0,-2,17);parts.push({d:hd,f:()=>{const r=6.2*sc;g.beginPath();g.roundRect(hx-r,hy-r*1.05,r*2,r*2.1,r*.9);const gr=g.createRadialGradient(hx-r*.35,hy-r*.5,r*.2,hx,hy,r*1.3);gr.addColorStop(0,shade(col,.45));gr.addColorStop(1,shade(col,.05));g.fillStyle=gr;g.fill();g.strokeStyle=INK;g.lineWidth=2.2;g.stroke();
    const fwd=Math.cos(phi);if(fwd<.35){for(const s of[-1,1]){const ex=s*3.6,ey=8;const[a,b]=P(ex*cph>0?ex:ex,ey,22);const vis=-(Math.sin(phi)*s);const[px,py]=P(ex,7,21.5);g.beginPath();g.ellipse(px,py,2.6*sc*.5*1.4,3.3*sc*.5*1.4,0,0,7);g.fillStyle='#fff';g.fill();g.strokeStyle=INK;g.lineWidth=1.4;g.stroke();g.beginPath();g.arc(px,py+.6,1.5*sc*.5*1.4,0,7);g.fillStyle=INK;g.fill()}}}});
  parts.sort((a,b)=>b.d-a.d);for(const p of parts)p.f()}
function itemIcon(k,size){const c=document.createElement('canvas');c.width=c.height=size*2;const g=c.getContext('2d');g.scale(2,2);g.translate(size/2,size/2);const r=size*.36;g.lineJoin='round';g.lineWidth=2.5;g.strokeStyle=INK;
  if(k==='turbo'||k==='turbo3'){const n=k==='turbo3'?3:1;for(let i=0;i<n;i++){g.save();g.translate((i-(n-1)/2)*r*.7,0);g.scale(n>1?.6:1,n>1?.6:1);g.beginPath();g.moveTo(0,-r);g.quadraticCurveTo(r*.9,-r*.1,r*.5,r*.7);g.quadraticCurveTo(0,r*1.1,-r*.5,r*.7);g.quadraticCurveTo(-r*.9,-r*.1,0,-r);g.fillStyle='#ff8a3d';g.fill();g.stroke();g.beginPath();g.moveTo(0,-r*.3);g.quadraticCurveTo(r*.4,r*.2,0,r*.6);g.quadraticCurveTo(-r*.4,r*.2,0,-r*.3);g.fillStyle='#ffe066';g.fill();g.restore()}}
  else if(k==='bouncer'||k==='seeker'){g.beginPath();for(let i=0;i<16;i++){const a=i/16*Math.PI*2,rr=i%2?r*.75:r;g.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}g.closePath();g.fillStyle=k==='bouncer'?'#7ac74f':'#e53935';g.fill();g.stroke();g.beginPath();g.arc(0,0,r*.4,0,7);g.fillStyle='#fff';g.fill();g.stroke();if(k==='seeker'){g.beginPath();g.arc(0,0,r*.15,0,7);g.fillStyle=INK;g.fill()}}
  else if(k==='goo'){g.beginPath();g.ellipse(0,r*.2,r,r*.6,0,0,7);g.fillStyle='#9c5bd6';g.fill();g.stroke();g.beginPath();g.ellipse(-r*.3,0,r*.25,r*.15,0,0,7);g.fillStyle='rgba(255,255,255,.5)';g.fill()}
  else if(k==='bomb'){g.beginPath();g.arc(0,r*.15,r*.8,0,7);g.fillStyle='#2a2d38';g.fill();g.stroke();g.beginPath();g.moveTo(r*.4,-r*.45);g.quadraticCurveTo(r*.8,-r,r*.5,-r*1.1);g.stroke();g.beginPath();g.arc(r*.5,-r*1.1,r*.18,0,7);g.fillStyle='#ffb300';g.fill()}
  else if(k==='shield'){g.beginPath();for(let i=0;i<10;i++){const a=i/10*Math.PI*2-Math.PI/2,rr=i%2?r*.45:r;g.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}g.closePath();g.fillStyle='#ffe066';g.fill();g.stroke()}
  return c}
const iconCache={};const icon=k=>iconCache[k]||(iconCache[k]=itemIcon(k,64));
function toast(t){const e=$('.toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),2200)}
function show(id){for(const s of root.querySelectorAll('.scr,.race'))s.classList.toggle('on',s.dataset.s===id)}
function trackPicker(cur,on){const g=el('div','tracks');const best=store.get('kt.best',{});TRACKS.forEach((T,i)=>{const b=el('button','tr'+(cur===i?' on':''));const A=trackAssets(i);const c=document.createElement('canvas');c.width=c.height=160;const x=c.getContext('2d');x.fillStyle=THEME[T.theme].bg;x.fillRect(0,0,160,160);x.drawImage(A.mm,0,0,160,160);b.append(c,el('b','',T.n),el('small','',best[T.id]?'Best '+fmt(best[T.id]):'No time yet'));b.onclick=()=>on(i);g.append(b)});return g}
function seg(opts,val,on){const s=el('div','seg');for(const[v,l]of opts){const b=el('button',String(v)===String(val)?'on':'',l);b.onclick=()=>on(v);s.append(b)}return s}
function paintMenu(){show('menu');const M=$('[data-s=menu] .menu');M.innerHTML='';M.append(el('h1','','ExcaliburKart'),el('div','tag','Drift around four tracks, grab item boxes and race your friends. Hold drift through a turn to charge a mini-turbo.'));
  const r=el('div','row');const q=el('button','btn go big','Quick race online');q.onclick=()=>{api.send({t:'kt.quick'});toast('Finding a race…')};r.append(q);M.append(r);
  M.append(el('h3','','Race against bots'));M.append(trackPicker(menu.track,i=>{menu.track=i;paintMenu()}));
  const r2=el('div','row');r2.append(seg([[1,'1 lap'],[3,'3 laps'],[5,'5 laps']],menu.laps,v=>{menu.laps=v;paintMenu()}),seg(Object.keys(CC).map(k=>[k,CC[k].n]),menu.cc,v=>{menu.cc=+v;paintMenu()}),seg([['easy','Easy bots'],['normal','Normal bots'],['hard','Hard bots']],menu.diff,v=>{menu.diff=v;paintMenu()}));M.append(r2);
  const r3=el('div','row');const go=el('button','btn go','Race');go.onclick=()=>api.send({t:'kt.solo',track:menu.track,laps:menu.laps,cc:menu.cc,diff:menu.diff});const tt=el('button','btn','Time trial (no bots)');tt.onclick=()=>api.send({t:'kt.solo',track:menu.track,laps:menu.laps,cc:menu.cc,bots:false});r3.append(go,tt);M.append(r3);
  M.append(el('h3','','Race with friends'));const r4=el('div','row');const cr=el('button','btn','Create a private room');cr.onclick=()=>api.send({t:'kt.create',track:menu.track,laps:menu.laps,cc:menu.cc,diff:menu.diff});const inp=el('input');inp.placeholder='Room code';inp.maxLength=5;inp.style.textTransform='uppercase';inp.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')jb.click()};const jb=el('button','btn','Join');jb.onclick=()=>api.send({t:'kt.join',code:inp.value});r4.append(cr,inp,jb);M.append(r4);
  M.append(el('div','sub','Controls: arrow keys or WASD to drive, Space or Shift to drift, E or X to use your item. On phones, use the on-screen buttons.'))}
function paintLobby(R){lastRoom=R;show('lobby');const L=$('[data-s=lobby] .lob');L.innerHTML='';const host=R.host===R.me;
  L.append(el('div','sub',R.pub?'Public race':'Private room'),el('div','code',R.code),el('div','sub',R.pub?'The race starts by itself. Empty spots are filled with bots.':'Share this code with friends so they can join.'));
  const ch=el('div','chips');for(const p of R.players){const c=el('span','chip',p.n+(p.id===R.host?' ★':''));c.style.borderLeftColor=p.col;ch.append(c)}L.append(ch);
  if(R.pub)L.append(el('div','sub','Track: '+TRACKS[R.track].n+' · starting in '+R.auto+'s'));
  else if(host){L.append(trackPicker(R.track,i=>api.send({t:'kt.cfg',track:i})));const r=el('div','row');r.append(seg([[1,'1 lap'],[3,'3 laps'],[5,'5 laps']],R.laps,v=>api.send({t:'kt.cfg',laps:+v})),seg(Object.keys(CC).map(k=>[k,CC[k].n]),R.cc,v=>api.send({t:'kt.cfg',cc:+v})),seg([[1,'Bots on'],[0,'Bots off']],R.bots?1:0,v=>api.send({t:'kt.cfg',bots:!!+v})));L.append(r)}
  else L.append(el('div','sub',TRACKS[R.track].n+' · '+R.laps+' laps · '+CC[R.cc].n+' speed'));
  const r2=el('div','row');if(host&&!R.pub){const b=el('button','btn go big','Start race');b.onclick=()=>api.send({t:'kt.begin'});r2.append(b)}const lv=el('button','btn red','Leave');lv.onclick=()=>{api.send({t:'kt.leave'});paintMenu()};r2.append(lv);L.append(r2)}
const keys={};let touch=false;
function startRace(m){const A=trackAssets(m.track);const me=m.karts.find(k=>k.slot===m.me);
  G={ti:m.track,A,B:A.B,laps:m.laps,cc:m.cc,me:m.me,solo:m.solo,sp:!!m.sp,sec:!!(m.solo&&m.track===2&&m.laps===1&&+m.cc===150&&m.diff==='hard'&&m.bots&&!m.sp),secHit:false,karts:new Map(),t0:performance.now()+m.cd*1000,go:false,fin:null,res:null,items:[],bx:A.B.boxes.map(()=>0),rk:[],
    k:{x:me.x,y:me.y,a:me.a,v:0,drift:0,dT:0,charge:0,boost:0,spin:0,shield:0,fall:0,idx:K.nearest(A.B,me.x,me.y,-1).i,lap:0,item:null,uses:0,lastBox:-1},cam:{x:me.x,y:me.y,a:me.a},sendT:0,lastLap:0,fx:[],msgT:0,cdShown:-1,startBoost:0};
  for(const k of m.karts)G.karts.set(k.slot,{slot:k.slot,n:k.n,col:k.col,bot:k.bot,x:k.x,y:k.y,a:k.a,rx:k.x,ry:k.y,ra:k.a,v:0,fl:0,lap:0,frames:kartFrames(k.col)});
  show('race');$('.res').classList.remove('on');$('.tc').classList.toggle('on',touch);resize();paintItem();loop()}
function paintItem(){const b=$('.itm');b.innerHTML='';if(!G)return;const k=G.k;if(k.item){const c=icon(k.item);const cc=el('canvas');cc.width=128;cc.height=128;cc.getContext('2d').drawImage(c,0,0);b.append(cc);b.append(el('small','',ITEMS[k.item].n+(k.item==='turbo3'&&k.uses?' x'+k.uses:'')))}}
let W=0,H=0,dpr=1,gw=0,gh=0,gimg=null,gbuf=null,gcv=null,gctx=null;
function resize(){if(!root)return;const r=root.getBoundingClientRect();dpr=Math.min(2,window.devicePixelRatio||1);W=r.width;H=r.height;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
  gw=Math.min(560,Math.max(240,Math.round(W/2)));gh=Math.max(120,Math.round(gw*H/W));gcv=document.createElement('canvas');gcv.width=gw;gcv.height=gh;gctx=gcv.getContext('2d');gimg=gctx.createImageData(gw,gh);gbuf=new Uint32Array(gimg.data.buffer);layoutTouch()}
function layoutTouch(){const T=$('.tc');T.innerHTML='';if(!touch)return;const s=Math.max(64,Math.min(96,H*.17));const mk=(id,label,css)=>{const b=el('div','tb',label);b.dataset.k=id;Object.assign(b.style,css,{width:s+'px',height:s+'px'});const on=e=>{e.preventDefault();keys[id]=true;b.classList.add('on');if(id==='item')useItem()};const off=e=>{e.preventDefault();keys[id]=false;b.classList.remove('on')};b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointercancel',off);b.addEventListener('pointerleave',off);T.append(b)};
  mk('left','◀',{left:'14px',bottom:(s*.9)+'px'});mk('right','▶',{left:(s+26)+'px',bottom:(s*.9)+'px'});mk('brake','Brake',{right:(s*2+30)+'px',bottom:'16px',fontSize:'13px'});mk('drift','Drift',{right:(s+20)+'px',bottom:(s*.65+16)+'px',fontSize:'14px'});mk('item','Item',{right:'14px',bottom:(s*1.4+20)+'px',fontSize:'14px'})}
function useItem(){if(!G||!G.k.item||G.k.spin>0||G.fin||!G.go)return;const it=G.k.item;snd('use');if(it==='turbo'){G.k.boost=Math.max(G.k.boost,1.5);snd('boost')}else if(it==='turbo3'){G.k.boost=Math.max(G.k.boost,1.3);snd('boost');G.k.uses=(G.k.uses||3)-1;if(G.k.uses<=0){G.k.item=null}}else if(it==='shield'){G.k.shield=6}
  if(it!=='turbo3')G.k.item=null;api.send({t:'kt.use'});paintItem()}
function physics(dt){const k=G.k,A=G.A,B=G.B,T=B.T;const cc=CC[G.cc].sp;
  if(k.fall>0){k.fall-=dt;if(k.fall<=0){const nr=K.nearest(B,k.x,k.y,k.idx);const p=B.pts[nr.i];k.x=p[0];k.y=p[1];k.a=Math.atan2(B.ty[nr.i],B.tx[nr.i]);k.v=0;k.idx=nr.i}return}
  const up=keys.up||(touch&&!keys.brake),dn=keys.down||keys.brake,lf=keys.left,rt=keys.right,dr=keys.drift;let steer=(rt?1:0)-(lf?1:0);
  if(!G.go||G.fin){if(G.fin){k.v=Math.max(0,k.v-120*dt);steer=0}else{if(up)G.startBoost+=dt;return}}
  if(k.boost>0)k.boost-=dt;if(k.shield>0)k.shield-=dt;
  const z=zoneAt(A,k.x,k.y);if(z===4&&k.boost<.9){k.boost=1;snd('boost')}
  if(k.spin>0){k.spin-=dt;k.v=Math.max(0,k.v-260*dt);k.a+=dt*10}else{
    let max=PHYS.max*cc*(k.boost>0?PHYS.boost:1)*(k.shield>0?1.15:1);if(z===2&&k.boost<=0&&k.shield<=0)max*=PHYS.off;
    if(up&&!dn){if(k.v<max)k.v=Math.min(max,k.v+PHYS.acc*(k.v<0?2:1)*dt);else k.v=Math.max(max,k.v-280*dt)}else if(dn){k.v=Math.max(-PHYS.rev,k.v-(k.v>0?PHYS.brake:PHYS.acc*.6)*dt)}else{k.v-=Math.sign(k.v)*Math.min(Math.abs(k.v),PHYS.drag*dt);if(k.v>max)k.v=Math.max(max,k.v-280*dt)}
    if(k.boost>0&&k.v<max*.95)k.v=Math.min(max,k.v+500*dt);
    if(dr&&!k.drift&&steer&&k.v>110&&z!==2){k.drift=steer;k.charge=0;k.hop=.15}
    if(k.drift&&(!dr||k.v<80)){if(k.charge>1.9){k.boost=Math.max(k.boost,1.1);snd('boost')}else if(k.charge>.9){k.boost=Math.max(k.boost,.6);snd('boost')}k.drift=0;k.charge=0}
    const sf=Math.max(.25,Math.min(1,Math.abs(k.v)/120))*(k.v<0?-1:1);let turn;
    if(k.drift){turn=k.drift*(.75+.55*(steer*k.drift>0?1:steer?-.6:0))*PHYS.turn*1.05;k.charge+=dt*(steer*k.drift>0?1.35:.8);if(Math.random()<dt*14)snd('drift')}else turn=steer*PHYS.turn;
    k.a+=turn*sf*dt}
  if(k.hop>0)k.hop-=dt;
  const nx=k.x+Math.cos(k.a)*k.v*dt,ny=k.y+Math.sin(k.a)*k.v*dt;const nz=zoneAt(A,nx,ny);
  if(nz===3&&G.sec){k.x=Math.max(-400,Math.min(WS+400,nx));k.y=Math.max(-400,Math.min(WS+400,ny));if(!G.secHit&&Math.hypot(k.x-K.DOOR[0],k.y-K.DOOR[1])<30){G.secHit=true;k.v=0;api.send({t:'kt.void'})}}
  else if(nz===3){if(T.out==='wall'){k.v=-k.v*.35;k.drift=0;snd('bump',.7);const nr=K.nearest(B,k.x,k.y,k.idx);const p=B.pts[nr.i];const dx=p[0]-k.x,dy=p[1]-k.y,d=Math.hypot(dx,dy)||1;k.x+=dx/d*3;k.y+=dy/d*3}else{k.x=nx;k.y=ny;k.fall=1.3;k.v=0;k.drift=0;snd('fall');flash(T.out==='lava'?'Too hot!':'Splash!')}}
  else{k.x=nx;k.y=ny}
  for(const o of G.karts.values()){if(o.slot===G.me)continue;const dx=k.x-o.rx,dy=k.y-o.ry,d=Math.hypot(dx,dy);if(d<17&&d>.01){const push=(17-d);k.x+=dx/d*push*.6;k.y+=dy/d*push*.6;if(Math.abs(k.v)>60&&!k.bumpT){snd('bump',.5);k.bumpT=.4}k.v*=.97}}if(k.bumpT){k.bumpT-=dt;if(k.bumpT<0)k.bumpT=0}
  const nr=K.nearest(B,k.x,k.y,k.idx);k.idx=nr.i;
  for(let i=0;i<B.boxes.length;i++){if(G.bx[i]||k.item||i===k.lastBox)continue;const b=B.boxes[i];if(Math.hypot(k.x-b.x,k.y-b.y)<22){k.lastBox=i;G.bx[i]=1;api.send({t:'kt.box',i});snd('box');setTimeout(()=>{if(G&&G.k.lastBox===i)G.k.lastBox=-1},3000)}}}
function flash(t){G.msg=t;G.msgT=1.6}
function sendState(t){if(!G||!G.go||G.fin)return;if(t-G.sendT<50)return;G.sendT=t;const k=G.k;api.send({t:'kt.st',x:+k.x.toFixed(1),y:+k.y.toFixed(1),a:+k.a.toFixed(3),v:Math.round(k.v),d:k.drift?1:0,dd:k.charge>.9?1:0,bo:k.boost>0?1:0})}
function render(t,dt){const A=G.A,B=G.B,T=B.T,th=THEME[T.theme];const k=G.k;const cam=G.cam;
  let ta=k.a+(k.drift?k.drift*.22:0);if(k.spin>0)ta=cam.a;let da=ta-cam.a;while(da>Math.PI)da-=Math.PI*2;while(da<-Math.PI)da+=Math.PI*2;cam.a+=da*Math.min(1,dt*(k.drift?4:6));
  const back=105,camH=31,F=gw*.82;cam.x=k.x-Math.cos(cam.a)*back;cam.y=k.y-Math.sin(cam.a)*back;const fx=Math.cos(cam.a),fy=Math.sin(cam.a),rx=-fy,ry=fx;const hy=Math.round(gh*.34);
  const tex=A.tex,out=A.out32;const buf=gbuf;buf.fill(0,0,gw*hy);
  for(let y=hy+1;y<gh;y++){const dy=y-hy;const z=camH*F/dy;const bx=cam.x+fx*z-rx*(gw/2)*z/F,by=cam.y+fy*z-ry*(gw/2)*z/F;const sx=rx*z/F,sy=ry*z/F;let wx=bx,wy=by;const row=y*gw;
    for(let x=0;x<gw;x++){const ix=wx|0,iy=wy|0;buf[row+x]=(ix>=0&&iy>=0&&ix<WS&&iy<WS)?tex[iy*WS+ix]:out;wx+=sx;wy+=sy}}
  gctx.putImageData(gimg,0,0);
  const S=W/gw;cx.setTransform(dpr,0,0,dpr,0,0);
  const sk=cx.createLinearGradient(0,0,0,hy*S);sk.addColorStop(0,th.sky[0]);sk.addColorStop(1,th.sky[1]);cx.fillStyle=sk;cx.fillRect(0,0,W,hy*S+2);
  const off=((cam.a/(Math.PI*2))%1+1)%1;for(const[layer,col,amp,hgt,par]of[[0,th.hill2,.6,.55,1],[1,th.hill,.9,.38,1.6]]){cx.fillStyle=col;cx.beginPath();cx.moveTo(0,hy*S+2);const span=W*2;for(let x=0;x<=W+20;x+=20){const u=(x/span+off*par)*Math.PI*2*3;const h=(Math.sin(u)*.5+Math.sin(u*2.3+layer)*.3+Math.sin(u*5.1+layer*2)*.2)*amp;cx.lineTo(x,hy*S-(hgt+h*.4)*hy*S*.55)}cx.lineTo(W,hy*S+2);cx.closePath();cx.fill()}
  if(T.theme==='lava'){cx.fillStyle='rgba(255,120,40,.25)';cx.fillRect(0,hy*S-12,W,14)}
  cx.imageSmoothingEnabled=false;cx.drawImage(gcv,0,hy+1,gw,gh-hy-1,0,(hy+1)*S,W,(gh-hy-1)*S);cx.imageSmoothingEnabled=true;
  const fog=cx.createLinearGradient(0,hy*S,0,(hy+gh*.18)*S);fog.addColorStop(0,th.fog);fog.addColorStop(1,'rgba(255,255,255,0)');cx.fillStyle=fog;cx.globalAlpha=.85;cx.fillRect(0,hy*S,W,gh*.18*S);cx.globalAlpha=1;
  const proj=(x,y)=>{const dx=x-cam.x,dy=y-cam.y;const zc=dx*fx+dy*fy;if(zc<6)return null;const xc=dx*rx+dy*ry;const sc=F/zc*S;return{x:(gw/2)*S+xc*sc,y:(hy+camH*F/zc)*S,s:sc,z:zc}};
  const spr=[];
  for(const d of B.decor){const p=proj(d.x,d.y);if(!p||p.z>1500||p.x<-200||p.x>W+200)continue;spr.push({z:p.z,f:()=>drawDecor(T.theme,d,p)})}
  B.boxes.forEach((b,i)=>{if(G.bx[i])return;const p=proj(b.x,b.y);if(!p||p.z>1300)return;spr.push({z:p.z,f:()=>drawBox(p,t)})});
  for(const it of G.items){const p=proj(it.x,it.y);if(!p||p.z>1300)continue;spr.push({z:p.z,f:()=>drawItemSpr(it,p,t)})}
  if(G.sec){const p=proj(K.DOOR[0],K.DOOR[1]);if(p&&p.z<1600)spr.push({z:p.z,f:()=>drawDoor(p,t)})}
  const myP=proj(k.x,k.y);const myZ=myP?myP.z:0;
  for(const o of G.karts.values()){const me=o.slot===G.me;const x=me?k.x:o.rx,y=me?k.y:o.ry,a=me?k.a:o.ra;const p=proj(x,y);if(!p||p.z>1400)continue;const ghost=!me&&p.z<myZ-6;
    spr.push({z:p.z-(me?.5:0),f:()=>{let rel=a-cam.a;if(me&&k.drift)rel+=k.drift*.35;const spin=me?k.spin>0:(o.fl&1);if(spin)rel+=t*12;const fr=((Math.round(rel/(Math.PI*2)*16)%16)+16)%16;const img=o.frames[fr];const sz=27*p.s;const hop=me&&k.hop>0?Math.sin(k.hop/.15*Math.PI)*6*p.s:0;
      if(me&&k.fall>0)return;cx.save();if(ghost)cx.globalAlpha=Math.max(.12,Math.min(.45,(p.z-20)/(myZ*2)));cx.fillStyle='rgba(0,0,0,.3)';cx.beginPath();cx.ellipse(p.x,p.y,sz*.42,sz*.13,0,0,7);cx.fill();const dw=sz*1.75;cx.drawImage(img,p.x-dw/2,p.y-dw*.66-hop,dw,dw);
      const sh=me?k.shield>0:(o.fl&4);if(sh){cx.strokeStyle='hsla('+((t*300)%360|0)+',90%,70%,.85)';cx.lineWidth=Math.max(2,p.s*2.5);cx.beginPath();cx.ellipse(p.x,p.y-sz*.45,sz*.75,sz*.62,0,0,7);cx.stroke()}
      const bo=me?k.boost>0:(o.fl&2);if(bo){for(const s of[-1,1]){cx.fillStyle=Math.random()<.5?'#ffb300':'#ff6a1f';cx.beginPath();const bx=p.x+s*sz*.16,by=p.y-sz*.28;cx.ellipse(bx,by+sz*.06,sz*.07,sz*.12+Math.random()*sz*.08,0,0,7);cx.fill()}}
      const dd=me?(k.drift&&k.charge>.9):(o.fl&32);if(me?k.drift:(o.fl&8)){const col=me?(k.charge>1.9?'#ff8a3d':k.charge>.9?'#4fc3ff':'#ffffff'):(dd?'#4fc3ff':'#fff');for(const s of[-1,1]){cx.fillStyle=col;for(let i=0;i<2;i++){cx.beginPath();cx.arc(p.x+s*sz*.38+(Math.random()-.5)*sz*.15,p.y-sz*.05-Math.random()*sz*.12,Math.max(1.5,sz*.05),0,7);cx.fill()}}}
      cx.restore();if(!me&&p.z<420&&!ghost){cx.font='800 '+Math.max(10,Math.min(14,p.s*10))+'px system-ui';cx.textAlign='center';cx.lineWidth=3;cx.strokeStyle='rgba(0,0,0,.7)';cx.strokeText(o.n,p.x,p.y-sz*1.15);cx.fillStyle='#fff';cx.fillText(o.n,p.x,p.y-sz*1.15)}}})}
  spr.sort((a,b)=>b.z-a.z);for(const s of spr)s.f();
  for(const f of G.fx){f.t-=dt;const p=proj(f.x,f.y);if(!p)continue;const r=(1-f.t/f.max)*90*p.s;cx.fillStyle='rgba(255,170,40,'+Math.max(0,f.t/f.max)+')';cx.beginPath();cx.ellipse(p.x,p.y-r*.3,r,r*.6,0,0,7);cx.fill()}G.fx=G.fx.filter(f=>f.t>0);
  if(G.sec){const nr=K.nearest(B,k.x,k.y,k.idx);const off=Math.max(0,Math.min(1,(nr.d-B.T.w/2-96)/500));if(off>0)staticFx(off)}
  if(k.fall>0){cx.fillStyle='rgba(0,0,0,'+Math.min(.6,(1.3-k.fall))+')';cx.fillRect(0,0,W,H)}
  if(k.boost>0){cx.strokeStyle='rgba(255,255,255,.35)';cx.lineWidth=2;for(let i=0;i<14;i++){const a=Math.random()*Math.PI*2,r1=Math.min(W,H)*.42,r2=r1+40+Math.random()*80;cx.beginPath();cx.moveTo(W/2+Math.cos(a)*r1,H*.55+Math.sin(a)*r1);cx.lineTo(W/2+Math.cos(a)*r2,H*.55+Math.sin(a)*r2);cx.stroke()}}}
function drawDecor(theme,d,p){const s=p.s*d.s;if(s<.05)return;cx.save();cx.translate(p.x,p.y);cx.lineJoin='round';cx.strokeStyle=INK;cx.lineWidth=Math.max(1,s*1.6);
  if(theme==='grass'){if(d.k){cx.fillStyle='#9aa1a8';cx.beginPath();cx.moveTo(-14*s,0);cx.lineTo(-8*s,-14*s);cx.lineTo(6*s,-18*s);cx.lineTo(15*s,0);cx.closePath();cx.fill();cx.stroke()}else{cx.fillStyle='#6b4a2e';cx.fillRect(-3*s,-22*s,6*s,22*s);cx.fillStyle='#3f8f3a';cx.beginPath();cx.arc(0,-36*s,20*s,0,7);cx.fill();cx.stroke();cx.fillStyle='rgba(255,255,255,.15)';cx.beginPath();cx.arc(-6*s,-42*s,7*s,0,7);cx.fill()}}
  else if(theme==='beach'){if(d.k){cx.fillStyle='#e9d49a';cx.beginPath();cx.ellipse(0,-4*s,18*s,8*s,0,0,7);cx.fill();cx.stroke()}else{cx.strokeStyle='#8d5a3b';cx.lineWidth=5*s;cx.beginPath();cx.moveTo(0,0);cx.quadraticCurveTo(6*s,-24*s,2*s,-46*s);cx.stroke();cx.fillStyle='#3faa5a';cx.strokeStyle=INK;cx.lineWidth=Math.max(1,s*1.4);for(let i=0;i<5;i++){const a=i/5*Math.PI*2;cx.beginPath();cx.moveTo(2*s,-46*s);cx.quadraticCurveTo(2*s+Math.cos(a)*16*s,-54*s+Math.sin(a)*4*s,2*s+Math.cos(a)*26*s,-40*s+Math.abs(Math.sin(a))*6*s);cx.quadraticCurveTo(2*s+Math.cos(a)*12*s,-46*s,2*s,-46*s);cx.fill();cx.stroke()}}}
  else if(theme==='snow'){if(d.k){cx.fillStyle='#fff';cx.beginPath();cx.arc(0,-8*s,9*s,0,7);cx.arc(0,-22*s,6.5*s,0,7);cx.fill();cx.stroke();cx.fillStyle='#ff8a3d';cx.fillRect(0,-23*s,6*s,2*s)}else{cx.fillStyle='#5a3a22';cx.fillRect(-3*s,-10*s,6*s,10*s);for(let i=0;i<3;i++){cx.fillStyle=i%2?'#3d7a5a':'#2f6a4c';cx.beginPath();cx.moveTo(0,-62*s+i*14*s);cx.lineTo(18*s-i*2*s,-24*s+i*10*s);cx.lineTo(-18*s+i*2*s,-24*s+i*10*s);cx.closePath();cx.fill();cx.stroke()}cx.fillStyle='#fff';cx.beginPath();cx.moveTo(0,-62*s);cx.lineTo(6*s,-50*s);cx.lineTo(-6*s,-50*s);cx.fill()}}
  else{cx.fillStyle=d.k?'#5d4d4a':'#3a2a2a';cx.beginPath();cx.moveTo(-14*s,0);cx.lineTo(-6*s,-(d.k?16:34)*s);cx.lineTo(4*s,-(d.k?10:24)*s);cx.lineTo(14*s,0);cx.closePath();cx.fill();cx.stroke();if(!d.k){cx.fillStyle='rgba(255,120,40,.8)';cx.fillRect(-2*s,-26*s,3*s,10*s)}}
  cx.restore()}
function drawDoor(p,t){const s=p.s;const w=30*s,h=56*s;cx.save();cx.translate(p.x,p.y);cx.fillStyle='rgba(0,0,0,.35)';cx.beginPath();cx.ellipse(0,0,w*.7,w*.18,0,0,7);cx.fill();cx.fillStyle='#000';cx.fillRect(-w/2-3*s,-h-3*s,w+6*s,h+3*s);cx.fillStyle='#07060a';cx.fillRect(-w/2,-h,w,h);cx.strokeStyle='rgba(150,90,255,'+(.35+Math.sin(t*3)*.2)+')';cx.lineWidth=Math.max(1,2*s);cx.strokeRect(-w/2,-h,w,h);cx.fillStyle='#f2c230';cx.beginPath();cx.arc(w*.3,-h*.48,Math.max(1,2.2*s),0,7);cx.fill();cx.restore()}
function staticFx(a){const n=Math.round(260*a);cx.save();for(let i=0;i<n;i++){const v=Math.random()*255|0;cx.fillStyle='rgba('+v+','+v+','+v+','+(.25+.5*a)+')';cx.fillRect(Math.random()*W,Math.random()*H,2+Math.random()*4,1+Math.random()*2)}if(Math.random()<a*.15){cx.fillStyle='rgba(0,0,0,'+(.3*a)+')';cx.fillRect(0,Math.random()*H,W,4+Math.random()*30)}cx.restore()}
function drawBox(p,t){const s=p.s;const sz=16*s;cx.save();cx.translate(p.x,p.y-sz*1.3-Math.sin(t*3)*sz*.12);cx.rotate(Math.sin(t*1.7)*.35);const h=(t*90)%360|0;cx.fillStyle='hsla('+h+',85%,62%,.85)';cx.strokeStyle='#fff';cx.lineWidth=Math.max(1.5,s*1.6);cx.beginPath();cx.roundRect(-sz/2,-sz/2,sz,sz,sz*.18);cx.fill();cx.stroke();cx.fillStyle='#fff';cx.font='900 '+Math.max(8,sz*.7)+'px system-ui';cx.textAlign='center';cx.textBaseline='middle';cx.fillText('?',0,sz*.04);cx.restore();cx.fillStyle='rgba(0,0,0,.2)';cx.beginPath();cx.ellipse(p.x,p.y,sz*.4,sz*.12,0,0,7);cx.fill()}
function drawItemSpr(it,p,t){const s=p.s;const ic=icon(it.k);if(it.k==='goo'){const w=34*s;cx.drawImage(ic,p.x-w/2,p.y-w*.45,w,w*.6);return}const sz=18*s;const lift=it.k==='bomb'&&it.fly>0?Math.sin(it.fly/.6*Math.PI)*26*s:0;cx.fillStyle='rgba(0,0,0,.25)';cx.beginPath();cx.ellipse(p.x,p.y,sz*.4,sz*.13,0,0,7);cx.fill();cx.save();cx.translate(p.x,p.y-sz*.55-lift);if(it.k!=='bomb')cx.rotate(t*8);cx.drawImage(ic,-sz/2,-sz/2,sz,sz);cx.restore()}
function hud(){const k=G.k;const now=performance.now();const me=G.karts.get(G.me);const lap=me?me.lap:0;const L=$('.lap');L.innerHTML='';L.append(document.createTextNode('Lap '+Math.min(G.laps,lap+1)+'/'+G.laps));const tm=G.go?(G.fin?G.fin.time:now-G.t0):0;L.append(el('small','',fmt(tm)));
  const pos=G.rk.indexOf(G.me)+1;const P=$('.pos');P.innerHTML='';if(pos>0&&G.karts.size>1){P.append(document.createTextNode(String(pos)));P.append(el('sup','',ord(pos).slice(-2)))}
  $('.spd').innerHTML='';$('.spd').append(document.createTextNode(String(Math.round(Math.abs(k.v)*.45))),el('small','',' km/h'));
  const cd=$('.cd');const left=(G.t0-now)/1000;if(!G.go&&left>0){const n=Math.ceil(left);cd.textContent=n<=3?String(n):'';if(n!==G.cdShown&&n<=3){G.cdShown=n;snd('beep')}}else if(G.go&&now-G.t0<900)cd.textContent='GO!';else cd.textContent='';
  const ms=$('.msg');if(G.msgT>0){ms.textContent=G.msg}else ms.textContent='';
  const mm=$('.mini');const g=mm.getContext('2d');const sz=mm.width;g.clearRect(0,0,sz,sz);g.drawImage(G.A.mm,0,0,sz,sz);const f=sz/WS;for(const o of G.karts.values()){const me2=o.slot===G.me;const x=(me2?k.x:o.rx)*f,y=(me2?k.y:o.ry)*f;g.beginPath();g.arc(x,y,me2?6:4.5,0,7);g.fillStyle=o.col;g.fill();g.lineWidth=me2?3:1.5;g.strokeStyle=me2?'#fff':INK;g.stroke()}}
let lastT=0;function loop(){cancelAnimationFrame(raf);const step=ts=>{raf=requestAnimationFrame(step);if(!G)return;const dt=Math.min(.05,(ts-(lastT||ts))/1000);lastT=ts;const t=ts/1000;
    if(!G.go&&ts>=G.t0){G.go=true;snd('go');if(G.startBoost>0&&G.startBoost<1.2&&(keys.up||touch)){G.k.boost=1;snd('boost')}}
    physics(dt);if(G.msgT>0)G.msgT-=dt;
    for(const o of G.karts.values()){if(o.slot===G.me)continue;o.tx=o.tx==null?o.x:o.tx;const lead=.1;const px=o.x+Math.cos(o.a)*o.v*lead,py=o.y+Math.sin(o.a)*o.v*lead;o.rx+=(px-o.rx)*Math.min(1,dt*10);o.ry+=(py-o.ry)*Math.min(1,dt*10);let da=o.a-o.ra;while(da>Math.PI)da-=Math.PI*2;while(da<-Math.PI)da+=Math.PI*2;o.ra+=da*Math.min(1,dt*10)}
    for(const it of G.items){it.x+=(it.tx-it.x)*Math.min(1,dt*12);it.y+=(it.ty-it.y)*Math.min(1,dt*12)}
    render(t,dt);sendState(ts);hud();engine(G.go&&!G.fin,G.k.v,G.k.drift)};raf=requestAnimationFrame(step)}
function stopRace(){cancelAnimationFrame(raf);raf=0;stopEngine();G=null}
function showResults(m){const R=$('.res');R.classList.add('on');const C=R.querySelector('.card');C.innerHTML='';const mine=m.rows.find(r=>r.slot===(G?G.me:-1));C.append(el('h2','',mine?(mine.place===1?'You won!':'You finished '+ord(mine.place)):'Race over'));
  const tb=el('table');for(const r of m.rows){const tr=el('tr',r.slot===(G?G.me:-1)?'me':'');const nm=el('td');const dot=el('span');dot.style.cssText='display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px;background:'+r.col;nm.append(dot,document.createTextNode(r.n+(r.bot?' (bot)':'')));tr.append(el('td','',ord(r.place)),nm,el('td','t',r.time?fmt(r.time):'—'));tb.append(tr)}C.append(tb);
  if(mine&&mine.time&&G&&G.solo){const best=store.get('kt.best',{});const id=TRACKS[m.track].id;if(!best[id]||mine.time<best[id]){best[id]=mine.time;store.set('kt.best',best);C.append(el('div','sub','New best time on '+TRACKS[m.track].n+'!'))}}
  if(G&&G.sp){C.append(el('div','sub',mine&&mine.place===1?'You won the race. Back to the fight…':'You lost the race…'));return}
  const r=el('div','row');const solo=G&&G.solo;const a=el('button','btn go',solo?'Race again':'Back to the room');a.onclick=()=>{R.classList.remove('on');stopRace();if(solo)api.send({t:'kt.solo',track:m.track,laps:menu.laps,cc:menu.cc,diff:menu.diff,bots:!G||m.rows.length>1});else if(lastRoom)paintLobby(lastRoom);else paintMenu()};
  const b=el('button','btn','Menu');b.onclick=()=>{R.classList.remove('on');api.send({t:'kt.leave'});stopRace();paintMenu()};r.append(a,b);C.append(r)}
function rx(m){if(!root)return;const t=m.t;
  if(t==='kt.err'){toast(m.text);return}if(t==='kt.left')return;
  if(t==='kt.void'){stopRace();if(api.glitch)api.glitch();return}
  if(t==='kt.room'){if(m.solo)return;lastRoom=m;if(G)return;paintLobby(m);return}
  if(t==='kt.start'){startRace(m);return}
  if(!G)return;
  if(t==='kt.s'){for(const r of m.k){const o=G.karts.get(r[0]);if(!o)continue;o.x=r[1];o.y=r[2];o.a=r[3];o.v=r[4];o.fl=r[5];const pl=o.lap;o.lap=r[6];if(r[0]===G.me&&o.lap>pl&&o.lap<G.laps){snd('lap');flash(o.lap===G.laps-1?'Final lap!':'Lap '+(o.lap+1))}}
    const seen=new Set();for(const r of m.it){seen.add(r[0]);let it=G.items.find(i=>i.id===r[0]);if(!it){it={id:r[0],k:r[1],x:r[2],y:r[3]};G.items.push(it)}it.tx=r[2];it.ty=r[3];it.fly=r[4]}G.items=G.items.filter(i=>seen.has(i.id));
    m.bx.forEach((v,i)=>{if(!v&&G.bx[i]&&G.k.lastBox!==i)G.bx[i]=0;else if(v)G.bx[i]=1});G.rk=m.rk;return}
  if(t==='kt.item'){G.k.item=m.k;G.k.uses=m.k==='turbo3'?(m.n||3):0;paintItem();return}
  if(t==='kt.hit'){if(G.k.shield>0)return;G.k.spin=m.kind==='bomb'?1.6:1.15;G.k.drift=0;snd('hit');flash(m.kind==='goo'?'Slipped in goo!':'Hit!');return}
  if(t==='kt.boom'){G.fx.push({x:m.x,y:m.y,t:.5,max:.5});snd('boom');return}
  if(t==='kt.fix'){G.k.x=m.x;G.k.y=m.y;G.k.a=m.a;G.k.v=0;return}
  if(t==='kt.fin'){G.fin={place:m.place,time:m.time};snd('fin');flash(m.place===1?'You win!':ord(m.place)+' place!');G.msgT=4;return}
  if(t==='kt.res'){showResults(m);return}}
function kd(e){if(!root||document.activeElement&&document.activeElement.tagName==='INPUT')return;const k=e.key.toLowerCase();const map={arrowup:'up',w:'up',arrowdown:'down',s:'down',arrowleft:'left',a:'left',arrowright:'right',d:'right',' ':'drift',shift:'drift'};
  if(map[k]){keys[map[k]]=true;if(G)e.preventDefault()}if((k==='e'||k==='x'||k==='control')&&G){useItem();e.preventDefault()}if(touch&&e.isTrusted&&!e.repeat){touch=false;if(G){$('.tc').classList.remove('on')}}}
function ku(e){const k=e.key.toLowerCase();const map={arrowup:'up',w:'up',arrowdown:'down',s:'down',arrowleft:'left',a:'left',arrowright:'right',d:'right',' ':'drift',shift:'drift'};if(map[k])keys[map[k]]=false}
function start(box,a){api=a;root=el('div','ktg');const st=document.createElement('style');st.textContent=CSS;root.append(st);touch=matchMedia('(pointer:coarse)').matches;
  root.insertAdjacentHTML('beforeend','<div class="scr" data-s="menu"><div class="menu"></div></div><div class="scr" data-s="lobby"><div class="lob"></div></div><div class="race" data-s="race"><canvas class="view"></canvas><div class="hud"><div class="lap"></div><div class="itm"></div><canvas class="mini" width="300" height="300"></canvas><div class="cd"></div><div class="msg"></div><div class="pos"></div><div class="spd"></div></div><div class="tc"></div><div class="res"><div class="card"></div></div></div><div class="toast"></div>');
  box.innerHTML='';box.append(root);cv=$('canvas.view');cx=cv.getContext('2d');addEventListener('keydown',kd);addEventListener('keyup',ku);addEventListener('resize',resize);root.addEventListener('pointerdown',()=>ac()&&AC.state==='suspended'&&AC.resume());
  paintMenu();resize();
  return()=>{try{api.send({t:'kt.leave'})}catch(e){}stopRace();removeEventListener('keydown',kd);removeEventListener('keyup',ku);removeEventListener('resize',resize);root&&root.remove();root=null}}
window.KTG={start,rx};
})();
