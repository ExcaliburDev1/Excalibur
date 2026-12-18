(function(){
const INK='#1b1d29';
const SOLID=[{x:900,y:560,r:118},{x:900,y:150,w:250,h:120},{x:300,y:540,w:210,h:120}];
const ZONES=[{k:'wheel',x:900,y:240,r:150,lab:'Spin the Lucky Wheel'},{k:'board',x:300,y:640,r:150,lab:'Open the trade board'},{k:'pit',x:1500,y:560,r:150,lab:'Challenge someone to a coin flip'}];
const EMO={wave:'👋',heart:'❤️',laugh:'😂',gg:'GG',fire:'🔥',cool:'😎'};
const VOID=['Void Leader','Voided'];
const CSS=`.pzg{position:absolute;inset:0;overflow:hidden;background:#2f4a2b;color:#f3efe6;font:600 14px/1.35 system-ui,-apple-system,"Segoe UI",sans-serif;user-select:none;-webkit-user-select:none}
.pzg canvas.v{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:pointer}
.pzg .pn{background:rgba(20,22,30,.88);border:1px solid rgba(255,255,255,.1);border-radius:12px;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
.pzg .info{position:absolute;left:12px;top:12px;padding:8px 12px;font-size:13px}.pzg .info b{font:900 17px system-ui;color:#ffd27a;letter-spacing:.2px}
.pzg .coin{position:absolute;right:96px;top:12px;padding:7px 12px;display:flex;gap:8px;align-items:center;font-weight:800}.pzg .coin i{width:16px;height:16px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#ffe58a,#e0a91c);border:2px solid #7a5a10}
.pzg .chat{position:absolute;left:12px;bottom:12px;width:min(360px,calc(100% - 24px));display:flex;flex-direction:column;gap:6px}
.pzg .log{display:flex;flex-direction:column;gap:3px;max-height:170px;overflow:hidden;font-size:13px;text-shadow:0 1px 2px rgba(0,0,0,.9)}.pzg .log div{transition:opacity .6s}.pzg .log b{color:#ffd27a}.pzg .log .sys{color:#b9e3ff;font-style:italic}
.pzg input,.pzg select{font:inherit;color:#fff;background:rgba(0,0,0,.45);border:1px solid rgba(255,255,255,.18);border-radius:9px;padding:8px 10px;outline:none;min-width:0}.pzg input:focus{border-color:#ffd27a}
.pzg .emos{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);display:flex;gap:6px;padding:6px}.pzg .emos button{width:40px;height:36px;border-radius:9px;border:0;background:rgba(255,255,255,.08);font-size:18px;color:#fff;font-weight:900;cursor:pointer}.pzg .emos button:hover{background:rgba(255,255,255,.18)}
.pzg .prompt{position:absolute;left:50%;bottom:64px;transform:translateX(-50%);padding:7px 14px;font-size:13px;cursor:pointer}.pzg .prompt kbd{display:inline-block;padding:0 6px;margin-right:8px;border-radius:5px;background:#ffd27a;color:#1a1a1a;font:800 12px system-ui}
.pzg .card{position:absolute;right:12px;top:60px;width:230px;padding:14px}.pzg .card h4{margin:0;font-size:17px}.pzg .card .tt{margin:4px 0 10px;font-size:12px;color:#c9c3b4}
.pzg .btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:9px 14px;border-radius:10px;border:0;font:800 14px system-ui;cursor:pointer;background:rgba(255,255,255,.12);color:#fff}.pzg .btn:hover{background:rgba(255,255,255,.2)}.pzg .btn.go{background:#ffd27a;color:#2a1d05}.pzg .btn.go:hover{background:#ffe19d}.pzg .btn:disabled{opacity:.45;cursor:default}
.pzg .btn:focus-visible,.pzg .emos button:focus-visible{outline:2px solid #ffd27a;outline-offset:2px}
.pzg .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.pzg .card .row .btn{flex:1}
.pzg .mod{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(8,10,14,.55);z-index:20}.pzg .mod>.pn{width:min(560px,94%);max-height:90%;overflow:auto;padding:18px 20px}
.pzg .mod h3{margin:0 0 4px;font:900 20px system-ui;color:#ffd27a}.pzg .mod .sub{color:#c9c3b4;font-size:13px;margin-bottom:12px}
.pzg .cols{display:grid;grid-template-columns:1fr 1fr;gap:14px}.pzg .col h5{margin:0 0 8px;font-size:13px;color:#c9c3b4;font-weight:800}
.pzg .chips{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px}.pzg .chip{padding:5px 10px;border-radius:999px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.05);font-size:12px;font-weight:700;color:#eee;cursor:pointer}.pzg .chip.on{background:#ffd27a;color:#2a1d05;border-color:#ffd27a}.pzg .chip.ro{cursor:default}
.pzg .chip.vt,.pzg .tag.vt{background:linear-gradient(100deg,#000,#2a0d4a,#05010a,#3b1366,#000);background-size:260% 100%;color:#e6d2ff;border-color:#5b2a9a;animation:pzv 3.2s linear infinite}@keyframes pzv{0%{background-position:0% 50%}100%{background-position:260% 50%}}
.pzg .state{margin-top:12px;padding:8px 10px;border-radius:9px;background:rgba(255,255,255,.06);font-size:13px}
.pzg .list .it{display:flex;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid rgba(255,255,255,.08)}.pzg .list .it span{flex:1}
.pzg .inv{position:absolute;right:12px;bottom:64px;width:260px;padding:12px;z-index:15}.pzg .inv p{margin:0 0 8px}
.pzg .wheelw{display:flex;gap:18px;align-items:center;flex-wrap:wrap;justify-content:center}.pzg .wheelw canvas{width:260px;height:260px}
.pzg .toast{position:absolute;left:50%;top:14px;transform:translateX(-50%);padding:8px 14px;border-radius:10px;background:rgba(0,0,0,.82);font-size:13px;opacity:0;transition:opacity .2s;pointer-events:none;z-index:30}.pzg .toast.on{opacity:1}
.pzg .off{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;padding:30px}
@media (max-width:640px){.pzg .cols{grid-template-columns:1fr}.pzg .emos{left:auto;right:8px;bottom:auto;top:50%;transform:translateY(-50%);flex-direction:column}.pzg .card{top:auto;bottom:120px;right:64px;width:200px}.pzg .coin{right:84px}.pzg .chat{width:calc(100% - 96px)}.pzg .info{max-width:calc(100% - 190px)}}
@media (prefers-reduced-motion:reduce){.pzg .chip.vt,.pzg .tag.vt{animation:none}}`;
let api,root,cv,cx,S=null,raf=0,keys={},touch=false,dpr=1,VW=0,VH=0,bg=null;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const $=s=>root.querySelector(s);
const COSL=()=>typeof COS!=='undefined'?COS:[];
const skinCol=id=>{const c=COSL().find(x=>x.id===id);return c&&c.c?c.c:'#4f8cff'};
const hatIc=id=>{if(!id||id==='h_none')return'';const c=COSL().find(x=>x.id===id);return c?c.ic||'':'🧢'};
const cosName=id=>{const c=COSL().find(x=>x.id===id);return c?(c.ic?c.ic+' ':'')+c.n:id};
const myOwned=()=>typeof owned!=='undefined'&&Array.isArray(owned)?owned:[];
const myEq=()=>typeof eq!=='undefined'&&eq?Object.values(eq):[];
const send=o=>api.send(o);
function toast(t){const e=$('.toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),2200)}
function line(parts,cls){const L=$('.log');const d=el('div',cls||'');for(const p of parts){if(typeof p==='string')d.append(document.createTextNode(p));else d.append(p)}d.dataset.t=Date.now();L.append(d);while(L.children.length>8)L.firstChild.remove()}
function blocked(x,y){if(x<70||y<70||x>S.w-70||y>S.h-70)return true;for(const s of SOLID){if(s.r){if(Math.hypot(x-s.x,y-s.y)<s.r+16)return true}else if(Math.abs(x-s.x)<s.w/2+14&&Math.abs(y-s.y)<s.h/2+14)return true}return false}
function rnd(s){let a=s>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function buildBg(){const W=S.w,H=S.h,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');const r=rnd(7);
  g.fillStyle='#5f9a4e';g.fillRect(0,0,W,H);for(let i=0;i<2200;i++){g.fillStyle=r()<.5?'#6aa457':'#558d45';const x=r()*W,y=r()*H;g.beginPath();g.ellipse(x,y,6+r()*20,4+r()*10,r()*3,0,7);g.fill()}
  g.save();g.beginPath();g.roundRect(110,90,W-220,H-180,70);g.clip();g.fillStyle='#e3d1ac';g.fillRect(0,0,W,H);
  for(let y=90;y<H-90;y+=44)for(let x=110+((y/44)%2)*30;x<W-110;x+=60){g.fillStyle=r()<.5?'#e8d8b6':'#dccaa1';g.fillRect(x+2,y+2,56,40)}
  g.strokeStyle='rgba(120,95,55,.18)';g.lineWidth=2;for(let y=90;y<H-90;y+=44){g.beginPath();g.moveTo(110,y);g.lineTo(W-110,y);g.stroke()}
  g.fillStyle='#cdb58a';g.beginPath();g.ellipse(900,560,250,190,0,0,7);g.fill();g.strokeStyle='rgba(90,70,40,.25)';g.lineWidth=3;for(let k=1;k<=3;k++){g.beginPath();g.ellipse(900,560,250-k*30,190-k*24,0,0,7);g.stroke()}
  g.fillStyle='rgba(180,150,100,.35)';g.beginPath();g.ellipse(1500,560,150,120,0,0,7);g.fill();g.strokeStyle='#8a6a3a';g.lineWidth=6;g.setLineDash([18,12]);g.beginPath();g.ellipse(1500,560,140,110,0,0,7);g.stroke();g.setLineDash([]);
  g.restore();g.strokeStyle=INK;g.lineWidth=4;g.beginPath();g.roundRect(110,90,W-220,H-180,70);g.stroke();
  const hedge=(x,y,w,h)=>{g.fillStyle='#3f7a35';g.beginPath();g.roundRect(x,y,w,h,18);g.fill();g.strokeStyle=INK;g.lineWidth=3;g.stroke();g.fillStyle='rgba(255,255,255,.12)';for(let i=0;i<w/30;i++){g.beginPath();g.arc(x+15+i*30,y+h*.35,7,0,7);g.fill()}};
  hedge(130,960,500,46);hedge(1170,960,500,46);hedge(130,110,560,40);hedge(1110,110,560,40);
  const bench=(x,y,rot)=>{g.save();g.translate(x,y);g.rotate(rot);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(-46,-8,96,26);g.fillStyle='#9a6a3e';g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.roundRect(-48,-16,96,14,4);g.fill();g.stroke();g.beginPath();g.roundRect(-48,2,96,12,4);g.fill();g.stroke();g.restore()};
  bench(640,420,-.5);bench(1160,420,.5);bench(640,710,.5);bench(1160,710,-.5);
  const stall=(x,y,w,h,c1,c2,label)=>{g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x-w/2+8,y-h/2+14,w,h);g.fillStyle='#a8774a';g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.roundRect(x-w/2,y-h/2+20,w,h-20,8);g.fill();g.stroke();
    for(let i=0;i<7;i++){g.fillStyle=i%2?c1:c2;g.beginPath();g.roundRect(x-w/2-8+i*(w+16)/7,y-h/2-12,(w+16)/7,40,[0,0,10,10]);g.fill();g.stroke()}
    g.fillStyle='#f6ecd6';g.beginPath();g.roundRect(x-w*.36,y+4,w*.72,30,6);g.fill();g.stroke();g.fillStyle=INK;g.font='900 17px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(label,x,y+20)};
  stall(300,540,210,120,'#e85d4a','#f6ecd6','TRADING POST');
  g.fillStyle='rgba(0,0,0,.25)';g.fillRect(784,104,250,120);g.fillStyle='#3b2a5a';g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.roundRect(775,90,250,120,12);g.fill();g.stroke();
  g.fillStyle='#ffd27a';g.font='900 18px system-ui';g.textAlign='center';g.fillText('LUCKY WHEEL',900,190);
  g.fillStyle='#8a6a3a';g.beginPath();g.roundRect(1430,380,140,34,6);g.fill();g.stroke();g.fillStyle='#fff3d0';g.font='900 15px system-ui';g.fillText('FLIP PIT',1500,398);
  g.fillStyle='#d8dde6';g.beginPath();g.ellipse(900,560,124,100,0,0,7);g.fill();g.stroke();g.fillStyle='#bfc6d2';g.beginPath();g.ellipse(900,560,104,82,0,0,7);g.fill();g.stroke();
  for(const[x,y]of[[150,150],[1650,150],[150,1000],[1650,1000],[90,560],[1710,560],[620,1060],[1180,1060]]){g.fillStyle='rgba(0,0,0,.22)';g.beginPath();g.ellipse(x+6,y+26,40,14,0,0,7);g.fill();g.fillStyle='#6b4a2e';g.fillRect(x-6,y,12,26);g.strokeStyle=INK;g.lineWidth=3;g.strokeRect(x-6,y,12,26);g.fillStyle='#3f8f3a';g.beginPath();g.arc(x,y-14,38,0,7);g.fill();g.stroke();g.fillStyle='rgba(255,255,255,.14)';g.beginPath();g.arc(x-12,y-26,13,0,7);g.fill()}
  return c}
const LAMPS=[[520,300],[1280,300],[520,830],[1280,830],[200,800],[1600,800],[200,330],[1600,330]];
function drawWorld(t){const g=cx;g.drawImage(bg,0,0);
  g.save();g.beginPath();g.ellipse(900,560,104,82,0,0,7);g.clip();g.fillStyle='#4aa8e3';g.fillRect(790,470,220,180);g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=2;for(let k=0;k<4;k++){const ph=((t*.5+k/4)%1);g.globalAlpha=1-ph;g.beginPath();g.ellipse(900,560,20+ph*90,14+ph*70,0,0,7);g.stroke()}g.globalAlpha=1;g.restore();
  g.fillStyle='#d8dde6';g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.ellipse(900,548,26,20,0,0,7);g.fill();g.stroke();for(let i=0;i<10;i++){const a=i/10*Math.PI*2+t;g.fillStyle='rgba(220,240,255,.9)';g.beginPath();g.arc(900+Math.cos(a)*(18+((t*40+i*9)%30)),535+Math.sin(a)*10-((t*60+i*13)%22),2.5,0,7);g.fill()}
  g.save();g.translate(900,140);g.rotate(t*.6);const n=S.seg.length;for(let i=0;i<n;i++){g.fillStyle=segCol(S.seg[i]);g.beginPath();g.moveTo(0,0);g.arc(0,0,40,i/n*Math.PI*2,(i+1)/n*Math.PI*2);g.closePath();g.fill()}g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.arc(0,0,40,0,7);g.stroke();g.restore();g.fillStyle='#ffd27a';g.beginPath();g.moveTo(900,92);g.lineTo(892,80);g.lineTo(908,80);g.closePath();g.fill();g.stroke();
  for(const[x,y]of LAMPS){g.fillStyle='#2b2f3a';g.fillRect(x-3,y-46,6,46);g.strokeStyle=INK;g.lineWidth=2;g.strokeRect(x-3,y-46,6,46);const fl=.85+Math.sin(t*3+x)*.08;const gr=g.createRadialGradient(x,y-52,2,x,y-52,70);gr.addColorStop(0,'rgba(255,214,120,'+(.55*fl)+')');gr.addColorStop(1,'rgba(255,214,120,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y-52,70,0,7);g.fill();g.fillStyle='#ffe9a8';g.beginPath();g.arc(x,y-52,8,0,7);g.fill();g.stroke()}
  g.strokeStyle='rgba(40,30,20,.6)';g.lineWidth=1.5;for(const[a,b]of[[0,1],[2,3],[0,6],[1,7],[2,4],[3,5]]){const p=LAMPS[a],q=LAMPS[b];g.beginPath();g.moveTo(p[0],p[1]-46);g.quadraticCurveTo((p[0]+q[0])/2,(p[1]+q[1])/2-10,q[0],q[1]-46);g.stroke();for(let i=1;i<12;i++){const u=i/12,x=(1-u)*(1-u)*p[0]+2*u*(1-u)*(p[0]+q[0])/2+u*u*q[0],y=(1-u)*(1-u)*(p[1]-46)+2*u*(1-u)*((p[1]+q[1])/2-10)+u*u*(q[1]-46);g.fillStyle=['#ffd27a','#ff8a7a','#8ad3ff','#b6f29a'][(i+a)%4];g.globalAlpha=.6+.4*Math.sin(t*4+i+a);g.beginPath();g.arc(x,y,3.5,0,7);g.fill()}g.globalAlpha=1}}
function segCol(m){return m===0?'#3a3f4f':m<1?'#7c8aa6':m===1?'#3fb7a8':m<2?'#6cc24a':m===2?'#f2c230':m===3?'#ff8a3d':'#e055c4'}
function seed(p){if(p._s==null){let h=7;for(const ch of String(p.id))h=(h*31+ch.charCodeAt(0))|0;p._s=Math.abs(h)%997}return p._s}
function drawPlayer(p,t,me){const g=cx,x=p.rx,y=p.ry,mv=p.mvT&&performance.now()-p.mvT<160,sd=seed(p);const bob=mv?Math.abs(Math.sin(t*12+sd%7))*3:Math.sin(t*2+sd%5)*1;
  g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.ellipse(x,y+16,18,6,0,0,7);g.fill();
  g.strokeStyle=INK;g.lineWidth=3;const ft=mv?Math.sin(t*12+sd)*4:0;g.fillStyle='#2b2f3a';for(const s of[-1,1]){g.beginPath();g.ellipse(x+s*8+(s>0?ft:-ft)*.5,y+14,6,4,0,0,7);g.fill();g.stroke()}
  const col=skinCol(p.sk);g.fillStyle=col;g.beginPath();g.ellipse(x,y-4-bob,19,21,0,0,7);g.fill();g.stroke();g.fillStyle='rgba(255,255,255,.28)';g.beginPath();g.ellipse(x-6,y-12-bob,6,8,-.4,0,7);g.fill();
  const ex=p.d*4;g.fillStyle='#fff';for(const s of[-1,1]){g.beginPath();g.ellipse(x+s*6+ex,y-8-bob,4.5,5.5,0,0,7);g.fill()}g.fillStyle=INK;for(const s of[-1,1]){g.beginPath();g.arc(x+s*6+ex+p.d*1.5,y-7-bob,2.3,0,7);g.fill()}
  const h=hatIc(p.ht);if(h){g.font='22px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(h,x,y-30-bob)}
  let ny=y+38;g.font='800 12px system-ui';g.textAlign='center';g.textBaseline='alphabetic';g.lineWidth=3.5;g.strokeStyle='rgba(0,0,0,.7)';g.strokeText(p.n,x,ny);g.fillStyle=me?'#ffd27a':p.g?'#cfd3da':'#fff';g.fillText(p.n,x,ny);
  if(p.tt){ny+=17;g.font='800 11px system-ui';const w=g.measureText(p.tt).width+14;const vt=VOID.includes(p.tt);let fill;if(vt){const off=(t*60)%(w*2);fill=g.createLinearGradient(x-w/2-off,0,x-w/2-off+w*2.6,0);fill.addColorStop(0,'#000');fill.addColorStop(.3,'#2a0d4a');fill.addColorStop(.5,'#05010a');fill.addColorStop(.7,'#3b1366');fill.addColorStop(1,'#000')}else fill='rgba(60,45,10,.85)';
    g.fillStyle=fill;g.beginPath();g.roundRect(x-w/2,ny-12,w,16,8);g.fill();g.strokeStyle=vt?'#7a3dd0':'rgba(242,194,48,.7)';g.lineWidth=1.5;g.stroke();g.fillStyle=vt?'#e6d2ff':'#ffd27a';g.fillText(p.tt,x,ny)}
  if(S.sel===p.id){g.strokeStyle='#ffd27a';g.lineWidth=2.5;g.setLineDash([6,5]);g.beginPath();g.ellipse(x,y+16,26,9,0,0,7);g.stroke();g.setLineDash([])}
  const tn=Date.now();if(p.say&&tn<p.sayT){g.font='700 13px system-ui';const words=p.say.split(' ');const lines=[];let cur='';for(const w2 of words){const tr=cur?cur+' '+w2:w2;if(g.measureText(tr).width>190&&cur){lines.push(cur);cur=w2}else cur=tr}if(cur)lines.push(cur);const bw=Math.min(210,Math.max(...lines.map(l=>g.measureText(l).width))+18),bh=lines.length*16+10,by=y-62-bob-bh-(h?10:0);
    g.globalAlpha=Math.min(1,(p.sayT-tn)/400);g.fillStyle='#fffaf0';g.strokeStyle=INK;g.lineWidth=2;g.beginPath();g.roundRect(x-bw/2,by,bw,bh,9);g.fill();g.stroke();g.beginPath();g.moveTo(x-6,by+bh);g.lineTo(x,by+bh+8);g.lineTo(x+6,by+bh);g.fill();g.fillStyle=INK;g.textAlign='center';lines.forEach((l,i)=>g.fillText(l,x,by+19+i*16));g.globalAlpha=1}
  if(p.emo&&tn<p.emoT){const k=1-(p.emoT-tn)/1600;g.globalAlpha=Math.min(1,(p.emoT-tn)/300);g.font=(p.emo==='GG'?'900 20px':'28px')+' system-ui';g.textAlign='center';g.fillStyle='#ffd27a';g.lineWidth=4;g.strokeStyle=INK;if(p.emo==='GG')g.strokeText('GG',x+22,y-50-k*30);g.fillText(p.emo,x+22,y-50-k*30);g.globalAlpha=1}}
function drawFlips(t){const g=cx,tn=performance.now();S.flips=S.flips.filter(f=>tn-f.t0<4200);for(const f of S.flips){const a=S.pl.get(f.a),b=S.pl.get(f.b);if(!a&&!b)continue;const A=a||b,B=b||a;const x=(A.rx+B.rx)/2,y=Math.min(A.ry,B.ry)-90;const k=(tn-f.t0)/1000;const spin=k<1.8;const sc=spin?Math.cos(k*22):1;const lift=spin?Math.sin(k/1.8*Math.PI)*60:0;
    g.save();g.translate(x,y-lift);g.scale(Math.max(.08,Math.abs(sc)),1);g.fillStyle='#f2c230';g.strokeStyle='#7a5a10';g.lineWidth=4;g.beginPath();g.arc(0,0,24,0,7);g.fill();g.stroke();g.fillStyle='#7a5a10';g.font='900 22px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(spin?(sc>0?'H':'T'):(f.res==='heads'?'H':'T'),0,1);g.restore();
    if(!spin){const w=S.pl.get(f.win);if(w){g.font='900 18px system-ui';g.textAlign='center';g.lineWidth=4;g.strokeStyle=INK;const ty=w.ry-70-(k-1.8)*18;g.globalAlpha=Math.max(0,1-(k-1.8)/2.4);g.strokeText('+'+f.amt,w.rx,ty);g.fillStyle='#ffd27a';g.fillText('+'+f.amt,w.rx,ty);g.globalAlpha=1}}}}
function zoneNear(){if(!S||!S.me)return null;const m=S.pl.get(S.me);if(!m)return null;for(const z of ZONES)if(Math.hypot(m.rx-z.x,m.ry-z.y)<z.r)return z;return null}
function frame(ts){raf=requestAnimationFrame(frame);if(!S||!S.me)return;const t=ts/1000,dt=Math.min(.05,(ts-(S.last||ts))/1000);S.last=ts;const me=S.pl.get(S.me);if(!me)return;
  const typing=document.activeElement&&document.activeElement.tagName==='INPUT';let mx=0,my=0;if(!typing&&!S.modal){if(keys.w||keys.arrowup)my-=1;if(keys.s||keys.arrowdown)my+=1;if(keys.a||keys.arrowleft)mx-=1;if(keys.d||keys.arrowright)mx+=1}
  if(mx||my){S.tx=null}else if(S.tx!=null){const dx=S.tx-S.x,dy=S.ty-S.y,d=Math.hypot(dx,dy);if(d<8)S.tx=null;else{mx=dx/d;my=dy/d}}
  const l=Math.hypot(mx,my);if(l>0){mx/=l;my/=l;const sp=300*dt;const nx=S.x+mx*sp,ny=S.y+my*sp;let moved=false;if(!blocked(nx,S.y)){S.x=nx;moved=true}if(!blocked(S.x,ny)){S.y=ny;moved=true}if(!moved)S.tx=null;if(mx)me.d=mx<0?-1:1;me.mvT=performance.now()}
  me.x=me.rx=S.x;me.y=me.ry=S.y;if(ts-(S.sendT||0)>80&&(S.x!==S.sx||S.y!==S.sy)){S.sendT=ts;S.sx=S.x;S.sy=S.y;send({t:'pz.mv',x:Math.round(S.x),y:Math.round(S.y),d:me.d})}
  for(const p of S.pl.values())if(p.id!==S.me){const k=1-Math.exp(-dt*12);const ox=p.rx,oy=p.ry;p.rx+=(p.x-p.rx)*k;p.ry+=(p.y-p.ry)*k;if(Math.hypot(p.rx-ox,p.ry-oy)>.4)p.mvT=performance.now()}
  const sc=Math.max(.55,Math.min(1.2,Math.min(VW/1100,VH/720)*1.05));S.sc=sc;const vw=VW/sc,vh=VH/sc;S.camX=Math.max(0,Math.min(S.w-vw,S.x-vw/2));S.camY=Math.max(0,Math.min(S.h-vh,S.y-vh/2));if(vw>S.w)S.camX=(S.w-vw)/2;if(vh>S.h)S.camY=(S.h-vh)/2;
  cx.setTransform(dpr,0,0,dpr,0,0);cx.fillStyle='#2f4a2b';cx.fillRect(0,0,VW,VH);cx.setTransform(dpr*sc,0,0,dpr*sc,-S.camX*dpr*sc,-S.camY*dpr*sc);drawWorld(t);
  if(S.tx!=null){cx.strokeStyle='rgba(255,210,122,.8)';cx.lineWidth=2;cx.beginPath();cx.ellipse(S.tx,S.ty,14,6,0,0,7);cx.stroke()}
  const list=[...S.pl.values()].sort((a,b)=>a.ry-b.ry);for(const p of list)drawPlayer(p,t,p.id===S.me);drawFlips(t);
  const z=zoneNear(),pr=$('.prompt');if(z&&!S.modal){pr.hidden=false;pr.innerHTML=touch?'':'<kbd>E</kbd>';pr.append(document.createTextNode(z.lab));pr.onclick=()=>useZone(z)}else pr.hidden=true;
  if(ts-(S.hudT||0)>400){S.hudT=ts;hud()}}
function hud(){const n=S.pl.size;const inf=$('.info');inf.innerHTML='';inf.append(el('b','','The Plaza'),el('div','','Square '+S.n+' · '+n+(n===1?' person':' people')+' here'));const c=api.coins?api.coins():null;const cp=$('.coin');cp.hidden=c==null||!signed();if(c!=null)cp.querySelector('span').textContent=Math.floor(c).toLocaleString();
  const nw=Date.now();for(const d of $('.log').children)d.style.opacity=nw-(+d.dataset.t)>14000&&document.activeElement!==$('.chat input')?0:1}
function signed(){return!!(api.name&&api.name())}
function card(){const C=$('.card');const p=S.sel&&S.pl.get(S.sel);if(!p){C.hidden=true;return}C.hidden=false;C.innerHTML='';C.append(el('h4','',p.n));const tt=el('div','tt',p.g?'Guest':p.tt?'':'No title');if(p.tt){const s=el('span','chip ro'+(VOID.includes(p.tt)?' vt':''),p.tt);tt.append(s)}C.append(tt);
  const r=el('div','row');const tb=el('button','btn go','Trade');tb.disabled=!!p.g||!signed();tb.onclick=()=>send({t:'pz.treq',to:p.id});const fb=el('button','btn','Coin flip');fb.disabled=!!p.g||!signed();fb.onclick=()=>flipModal(p);r.append(tb,fb);C.append(r);
  const x=el('button','btn','Close');x.style.marginTop='8px';x.style.width='100%';x.onclick=()=>{S.sel=null;card()};C.append(x);if(!signed())C.append(el('div','tt','Sign in to trade or flip coins.'))}
function modal(build){closeModal();const M=el('div','mod');const P=el('div','pn');M.append(P);M.onclick=e=>{if(e.target===M&&!S.trade)closeModal()};root.append(M);S.modal=M;build(P,closeModal);return P}
function closeModal(){if(S&&S.modal){S.modal.remove();S.modal=null}}
function useZone(z){if(z.k==='wheel')return wheelModal();peopleModal(z.k==='pit'?'flip':'trade')}
function peopleModal(kind){modal((P,close)=>{P.append(el('h3','',kind==='flip'?'Flip Pit':'Trading Post'),el('div','sub',kind==='flip'?'Pick someone to challenge. Winner takes both bets.':'Pick someone to trade titles, coins or cosmetics with.'));const L=el('div','list');
  const others=[...S.pl.values()].filter(p=>p.id!==S.me);if(!others.length)L.append(el('div','sub','Nobody else is here yet. Invite a friend.'));
  for(const p of others){const it=el('div','it');it.append(el('span','',p.n+(p.g?' (guest)':'')));const b=el('button','btn go',kind==='flip'?'Challenge':'Trade');b.disabled=!!p.g||!signed();b.onclick=()=>{close();if(kind==='flip')flipModal(p);else send({t:'pz.treq',to:p.id})};it.append(b);L.append(it)}
  P.append(L);const x=el('button','btn','Close');x.onclick=close;x.style.marginTop='12px';P.append(x)})}
function flipModal(p){modal((P,close)=>{P.append(el('h3','','Coin flip with '+p.n),el('div','sub','You both put in the same bet. Call it, then the coin decides. Winner takes both.'));let side='heads';const amt=el('input');amt.type='number';amt.min=10;amt.max=50000;amt.value=100;amt.setAttribute('aria-label','Bet in coins');
  const sd=el('div','chips');const mk=v=>{const b=el('button','chip'+(v===side?' on':''),v==='heads'?'Heads':'Tails');b.onclick=()=>{side=v;sd.querySelectorAll('.chip').forEach(x=>x.classList.toggle('on',x===b))};return b};sd.append(mk('heads'),mk('tails'));
  const r=el('div','row');const go=el('button','btn go','Send challenge');go.onclick=()=>{send({t:'pz.cf',to:p.id,amt:Math.floor(+amt.value||0),side});close()};const x=el('button','btn','Cancel');x.onclick=close;r.append(go,x);P.append(amt,sd,r)})}
function wheelModal(){if(!signed()){toast('Sign in to spin the wheel.');return}modal((P,close)=>{P.append(el('h3','','Lucky Wheel'),el('div','sub','Pick a bet and spin. The pointer at the top decides what you win.'));const w=el('div','wheelw');const c=el('canvas');c.width=520;c.height=520;const side=el('div');let bet=S.bets[1];
  const chips=el('div','chips');S.bets.forEach(b=>{const x=el('button','chip'+(b===bet?' on':''),b.toLocaleString());x.onclick=()=>{bet=b;chips.querySelectorAll('.chip').forEach(y=>y.classList.toggle('on',y===x))};chips.append(x)});
  const res=el('div','state','Odds: 2x, 3x and 5x are rare. Most spins pay less than you put in.');const spin=el('button','btn go','Spin');const x=el('button','btn','Close');x.onclick=()=>{if(!S.wheel.spin)close()};const r=el('div','row');r.append(spin,x);side.append(chips,r,res);w.append(c,side);P.append(w);
  S.wheel.cv=c;S.wheel.res=res;S.wheel.btn=spin;drawWheel();spin.onclick=()=>{if(S.wheel.spin)return;spin.disabled=true;res.textContent='Spinning…';send({t:'pz.wheel',bet})}})}
function drawWheel(){const W2=S.wheel;if(!W2.cv||!W2.cv.isConnected)return;const g=W2.cv.getContext('2d'),n=S.seg.length;g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,260,260);g.save();g.translate(130,134);g.rotate(W2.ang);
  for(let i=0;i<n;i++){const a0=-Math.PI/2+i/n*Math.PI*2-Math.PI/n,a1=a0+Math.PI*2/n;g.fillStyle=segCol(S.seg[i]);g.beginPath();g.moveTo(0,0);g.arc(0,0,118,a0,a1);g.closePath();g.fill();g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=1.5;g.stroke();
    g.save();g.rotate(a0+Math.PI/n);g.fillStyle=S.seg[i]===0?'#9aa3b8':'#1b1d29';g.font='900 13px system-ui';g.textAlign='right';g.textBaseline='middle';g.fillText(S.seg[i]+'x',108,0);g.restore()}
  g.strokeStyle=INK;g.lineWidth=5;g.beginPath();g.arc(0,0,118,0,7);g.stroke();g.fillStyle='#ffd27a';g.beginPath();g.arc(0,0,16,0,7);g.fill();g.stroke();g.restore();g.fillStyle='#ffd27a';g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.moveTo(130,26);g.lineTo(119,4);g.lineTo(141,4);g.closePath();g.fill();g.stroke()}
function spinTo(m){const W2=S.wheel,n=S.seg.length;const target=-(m.i/n)*Math.PI*2;const base=W2.ang-(W2.ang%(Math.PI*2));const end=base+Math.PI*2*6+((target%(Math.PI*2))+Math.PI*2)%(Math.PI*2);const st=W2.ang,t0=performance.now(),D=3400;W2.spin=true;
  const step=()=>{const k=Math.min(1,(performance.now()-t0)/D);const e=1-Math.pow(1-k,4);W2.ang=st+(end-st)*e;drawWheel();if(k<1)requestAnimationFrame(step);else{W2.spin=false;W2.ang=end%(Math.PI*2);if(W2.res)W2.res.textContent=m.win>0?'It landed on '+m.mult+'x. You won '+m.win.toLocaleString()+' coins.':'It landed on 0x. You lost '+m.bet.toLocaleString()+' coins.';if(W2.btn)W2.btn.disabled=false}};requestAnimationFrame(step)}
function tradeModal(m){S.trade=m;let P=S.modal&&S.modal.dataset.k==='trade'?S.modal.firstChild:null;if(!P){P=modal(()=>{});S.modal.dataset.k='trade'}P.innerHTML='';
  P.append(el('h3','','Trading with '+m.with),el('div','sub','Add what you want to give. Both of you press Ready, then Confirm. Changing anything resets both.'));const cols=el('div','cols');
  const mine=el('div','col');mine.append(el('h5','','You give'));const info=api.info?api.info():null;const titles=(info&&info.titles||[]).filter(t=>!VOID.includes(t));const cos=myOwned().filter(id=>!['s_blue','h_none','h_cap','t_none','k_none'].includes(id)&&!myEq().includes(id));
  const o={coins:m.mine.coins,titles:m.mine.titles.slice(),cos:m.mine.cos.slice()};const push=()=>send({t:'pz.toff',o});
  const ci=el('input');ci.type='number';ci.min=0;ci.value=o.coins||'';ci.placeholder='Coins';ci.setAttribute('aria-label','Coins to give');ci.onchange=()=>{o.coins=Math.max(0,Math.floor(+ci.value||0));push()};mine.append(ci);
  mine.append(el('h5','','Titles'));const tc=el('div','chips');if(!titles.length)tc.append(el('span','sub','No tradable titles'));titles.forEach(tt=>{const b=el('button','chip'+(o.titles.includes(tt)?' on':''),tt);b.onclick=()=>{const i=o.titles.indexOf(tt);if(i>=0)o.titles.splice(i,1);else o.titles.push(tt);push()};tc.append(b)});mine.append(tc);
  mine.append(el('h5','','Cosmetics'));const cc=el('div','chips');if(!cos.length)cc.append(el('span','sub','Nothing tradable. You cannot trade what you are wearing.'));cos.forEach(id=>{const b=el('button','chip'+(o.cos.includes(id)?' on':''),cosName(id));b.onclick=()=>{const i=o.cos.indexOf(id);if(i>=0)o.cos.splice(i,1);else o.cos.push(id);push()};cc.append(b)});mine.append(cc);
  const th=el('div','col');th.append(el('h5','',m.with+' gives'));const tl=el('div','chips');const add=(tx,cls)=>tl.append(el('span','chip ro'+(cls||''),tx));if(m.theirs.coins)add(m.theirs.coins.toLocaleString()+' coins');m.theirs.titles.forEach(tt=>add(tt,VOID.includes(tt)?' vt':''));m.theirs.cos.forEach(id=>add(cosName(id)));if(!tl.children.length)tl.append(el('span','sub','Nothing yet'));th.append(tl);
  cols.append(mine,th);P.append(cols);const st=el('div','state',m.ready&&m.their?(m.conf?'Waiting for '+m.with+' to confirm…':'Both ready. Confirm to swap.'):(m.ready?'You are ready. Waiting for '+m.with+'.':m.their?m.with+' is ready.':'Nobody is ready yet.'));P.append(st);
  const r=el('div','row');r.style.marginTop='12px';const rb=el('button','btn'+(m.ready?'':' go'),m.ready?'Not ready':'Ready');rb.onclick=()=>send({t:'pz.trdy'});r.append(rb);if(m.ready&&m.their){const cb=el('button','btn go','Confirm trade');cb.disabled=m.conf;cb.onclick=()=>send({t:'pz.tcon'});r.append(cb)}
  const x=el('button','btn','Cancel');x.onclick=()=>send({t:'pz.tx'});r.append(x);P.append(r)}
function invite(text,ok,no){const old=$('.inv');if(old)old.remove();const d=el('div','inv pn');d.append(el('p','',text));const r=el('div','row');const a=el('button','btn go','Accept');a.onclick=()=>{d.remove();ok()};const b=el('button','btn','Decline');b.onclick=()=>{d.remove();no()};r.append(a,b);d.append(r);root.append(d);setTimeout(()=>{if(d.isConnected){d.remove();no()}},28000)}
function rx(m){if(!root)return;const t=m.t;
  if(t==='pz.init'){S.me=m.me;S.n=m.n;S.w=m.w;S.h=m.h;S.seg=m.seg;S.bets=m.bets;S.pl.clear();for(const p of m.pl)S.pl.set(p.id,Object.assign(p,{rx:p.x,ry:p.y}));const me=S.pl.get(S.me);S.x=me.x;S.y=me.y;bg=buildBg();$('.off').hidden=true;line(['Welcome to the Plaza. Walk with WASD or tap where you want to go. Click someone to trade or flip a coin with them.'],'sys');return}
  if(!S||!S.me)return;
  if(t==='pz.add'){const o=S.pl.get(m.p.id);if(o&&m.p.id===S.me){o.sk=m.p.sk;o.ht=m.p.ht;o.tt=m.p.tt;return}S.pl.set(m.p.id,Object.assign(o||{},m.p,o?{}:{rx:m.p.x,ry:m.p.y}));if(S.sel===m.p.id)card();return}
  if(t==='pz.rm'){S.pl.delete(m.id);if(S.sel===m.id){S.sel=null;card()}return}
  if(t==='pz.s'){for(const[id,x,y,d]of m.s){if(id===S.me)continue;const p=S.pl.get(id);if(p){p.x=x;p.y=y;p.d=d}}return}
  if(t==='pz.fix'){S.x=m.x;S.y=m.y;S.tx=null;return}
  if(t==='pz.say'){const p=S.pl.get(m.id);if(p){p.say=m.text;p.sayT=Date.now()+5500}line([el('b','',m.n),': '+m.text]);return}
  if(t==='pz.emo'){const p=S.pl.get(m.id);if(p){p.emo=EMO[m.e];p.emoT=Date.now()+1600}return}
  if(t==='pz.sys'){line([m.text],'sys');toast(m.text);return}
  if(t==='pz.tinv'){invite(m.n+' wants to trade with you.',()=>send({t:'pz.tans',from:m.from,ok:true}),()=>send({t:'pz.tans',from:m.from,ok:false}));return}
  if(t==='pz.trade'){tradeModal(m);return}
  if(t==='pz.tend'){S.trade=null;closeModal();toast(m.why||'Trade cancelled.');return}
  if(t==='pz.tdone'){S.trade=null;closeModal();toast('Trade complete!');line(['Trade complete.'],'sys');return}
  if(t==='pz.cfi'){invite(m.n+' challenges you to a '+m.amt.toLocaleString()+' coin flip. They call '+m.side+'.',()=>send({t:'pz.cfa',id:m.id,ok:true}),()=>send({t:'pz.cfa',id:m.id,ok:false}));return}
  if(t==='pz.cfx'){toast(m.why||'The challenge was cancelled.');return}
  if(t==='pz.flip'){S.flips.push({a:m.a,b:m.b,res:m.res,win:m.win,amt:m.amt,t0:performance.now()});const wn=m.win===m.a?m.an:m.bn;setTimeout(()=>line([m.an+' called '+m.side+' against '+m.bn+'. It was '+m.res+'. '+wn+' won '+m.amt.toLocaleString()+' coins.'],'sys'),1800);return}
  if(t==='pz.wres'){spinTo(m);return}}
function resize(){if(!root)return;const r=root.getBoundingClientRect();dpr=Math.min(2,window.devicePixelRatio||1);VW=r.width;VH=r.height;cv.width=Math.round(VW*dpr);cv.height=Math.round(VH*dpr)}
function kd(e){if(!root)return;const inInput=document.activeElement&&document.activeElement.tagName==='INPUT';const k=e.key.toLowerCase();
  if(k==='enter'){const i=$('.chat input');if(inInput&&document.activeElement===i){const v=i.value.trim();if(v)send({t:'pz.say',text:v});i.value='';i.blur()}else if(!inInput&&!S.modal){i.focus()}e.preventDefault();return}
  if(k==='escape'){if(S&&S.modal&&!S.trade)closeModal();else if(inInput)document.activeElement.blur();return}
  if(inInput)return;keys[k]=true;if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();if(k==='e'&&S&&!S.modal){const z=zoneNear();if(z)useZone(z)}}
function ku(e){keys[e.key.toLowerCase()]=false}
function click(e){if(!S||!S.me||S.modal)return;const r=cv.getBoundingClientRect();const wx=(e.clientX-r.left)/S.sc+S.camX,wy=(e.clientY-r.top)/S.sc+S.camY;let hit=null,bd=34;for(const p of S.pl.values()){const d=Math.hypot(p.rx-wx,p.ry-4-wy);if(d<bd){bd=d;hit=p}}
  if(hit&&hit.id!==S.me){S.sel=hit.id;card();return}if(!blocked(wx,wy)){S.tx=wx;S.ty=wy}}
function start(box,a){api=a;root=el('div','pzg');const st=document.createElement('style');st.textContent=CSS;root.append(st);touch=matchMedia('(pointer:coarse)').matches;
  root.insertAdjacentHTML('beforeend','<canvas class="v"></canvas><div class="info pn"></div><div class="coin pn" hidden><i></i><span>0</span></div><div class="chat"><div class="log"></div><input maxlength="120" placeholder="Say something, Enter to send" aria-label="Chat"></div><div class="emos pn"></div><div class="prompt pn" hidden></div><div class="card pn" hidden></div><div class="toast"></div><div class="off"><div>Joining the Plaza…</div></div>');
  box.innerHTML='';box.append(root);cv=$('canvas.v');cx=cv.getContext('2d');S={me:0,pl:new Map(),flips:[],wheel:{ang:0,spin:false},x:900,y:930,sel:null,modal:null,trade:null,seg:[],bets:[]};
  const em=$('.emos');for(const k in EMO){const b=el('button','',EMO[k]);b.setAttribute('aria-label',k);b.onclick=()=>send({t:'pz.emo',e:k});em.append(b)}
  $('.chat input').addEventListener('keydown',e=>e.stopPropagation());$('.chat input').addEventListener('keydown',e=>{if(e.key==='Enter'){const i=e.target;const v=i.value.trim();if(v)send({t:'pz.say',text:v});i.value='';if(!touch)i.blur()}});
  addEventListener('keydown',kd);addEventListener('keyup',ku);addEventListener('resize',resize);cv.addEventListener('pointerdown',click);resize();
  if(api.online()){send({t:'pz.join'})}else $('.off').firstChild.textContent='The Plaza needs the Excalibur server. Check your connection and reopen it.';
  raf=requestAnimationFrame(frame);
  return()=>{try{send({t:'pz.leave'})}catch(e){}cancelAnimationFrame(raf);removeEventListener('keydown',kd);removeEventListener('keyup',ku);removeEventListener('resize',resize);if(root)root.remove();root=null;S=null;keys={}}}
window.PZG={start,rx};
})();
