(function(){
'use strict';
const S=window.TDS;const {W,H,MAPS,TOWERS,TORDER,ENEMIES,SENDS,DIFF,WAVES}=S;
const INK='#1b1d29';
const THEME={grass:{g:['#6cb84e','#68b44b','#70bc52'],p:'#d2a86c',pe:'#a9814e',w:'#4aa3df',tr:'#3f8f3a',rk:'#9aa1a8'},autumn:{g:['#bda552','#b9a14f','#c1a955'],p:'#d9b27a',pe:'#a8834f',w:'#4aa3df',tr:'#d9772e',rk:'#9a958a'},snow:{g:['#e9f1f7','#e4edf4','#eef4f9'],p:'#b9c6d3',pe:'#8f9daa',w:'#7cc3ef',tr:'#3d7a5a',rk:'#a9b4be'},desert:{g:['#e3c58a','#dfc186','#e7c98e'],p:'#c99e62',pe:'#a07a48',w:'#4aa3df',tr:'#6f9e45',rk:'#b98a5a'},lava:{g:['#463434','#423131','#4a3737'],p:'#6e5246',pe:'#4a3530',w:'#ff6a1f',tr:'#2b2222',rk:'#5d4d4a'}};
const CSS=`.tdg{position:absolute;inset:0;background:#15211b;color:#eef3ea;font:14px/1.35 system-ui,-apple-system,Segoe UI,sans-serif;overflow:hidden;user-select:none;-webkit-user-select:none}
.tdg *{box-sizing:border-box}.tdg button{font:inherit;cursor:pointer}
.tdg .scr{position:absolute;inset:0;overflow:auto;display:none}.tdg .scr.on{display:block}
.tdg .menu{max-width:980px;margin:0 auto;padding:28px 18px 40px}
.tdg h1{margin:0;font-size:44px;letter-spacing:-.5px;font-weight:900;color:#ffd166;text-shadow:0 4px 0 #6b4a14}
.tdg .tag{color:#b9c9b6;margin:6px 0 22px}
.tdg .modes{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:22px}
.tdg .mode{border:2px solid #2f4a3a;background:#1c2d24;border-radius:14px;padding:14px;text-align:left;color:inherit}
.tdg .mode.on{border-color:#ffd166;background:#263a2e}.tdg .mode b{display:block;font-size:18px}.tdg .mode span{color:#a9bba6;font-size:13px}
.tdg .maps{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.tdg .mp{border:2px solid #2f4a3a;border-radius:12px;background:#1c2d24;padding:6px;color:inherit;text-align:left}.tdg .mp.on{border-color:#ffd166}
.tdg .mp canvas{width:100%;border-radius:8px;display:block}.tdg .mp b{display:flex;justify-content:space-between;padding:6px 4px 2px}.tdg .mp i{font-style:normal;color:#ffd166;letter-spacing:2px}
.tdg .row{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:14px 0}
.tdg .seg{display:flex;flex-wrap:wrap;border-radius:10px;overflow:hidden;border:2px solid #2f4a3a}.tdg .seg button{border:0;background:#1c2d24;color:#cfe0cb;padding:8px 14px}.tdg .seg button.on{background:#ffd166;color:#2a1e05;font-weight:800}
.tdg .btn{border:0;border-radius:10px;padding:10px 18px;font-weight:800;background:#2f4a3a;color:#eef3ea}.tdg .btn.go{background:#ffd166;color:#2a1e05}.tdg .btn.red{background:#c0504d;color:#fff}.tdg .btn:disabled{opacity:.45;cursor:default}
.tdg input{padding:10px 12px;border-radius:10px;border:2px solid #2f4a3a;background:#101a15;color:#fff;font:inherit}
.tdg .list{display:flex;flex-direction:column;gap:6px;margin-top:8px}.tdg .li{display:flex;justify-content:space-between;align-items:center;gap:8px;background:#1c2d24;border-radius:10px;padding:8px 10px}
.tdg .sub{color:#9fb5a8;font-size:13px;margin-top:16px}
.tdg .lob{max-width:560px;margin:0 auto;padding:30px 18px}.tdg .code{font-size:40px;font-weight:900;letter-spacing:6px;color:#ffd166}
.tdg .game{position:absolute;inset:0;display:none}.tdg .game.on{display:block}
.tdg canvas.bd{position:absolute;touch-action:none}
.tdg .top{position:absolute;left:0;right:0;top:0;height:46px;display:flex;align-items:center;gap:14px;padding:0 84px 0 10px;background:rgba(10,16,13,.72);font-weight:800;white-space:nowrap;overflow-x:auto;z-index:3}
.tdg .top .st{display:flex;align-items:center;gap:5px}.tdg .top .st small{color:#a9bba6;font-weight:600}
.tdg .top .sp{flex:1}.tdg .top button{border:0;border-radius:8px;padding:6px 10px;font-weight:800;background:#2f4a3a;color:#eef3ea}.tdg .top button.go{background:#ffd166;color:#2a1e05}.tdg .top button.on{background:#7ac74f;color:#102008}
.tdg .shop{position:absolute;left:0;right:0;bottom:0;display:flex;gap:6px;padding:6px;background:rgba(10,16,13,.8);overflow-x:auto;z-index:3}
.tdg .tb{flex:0 0 auto;width:86px;border:2px solid #2f4a3a;border-radius:10px;background:#1c2d24;color:inherit;padding:4px 2px;text-align:center;font-size:11px}
.tdg .tb canvas{width:40px;height:40px;display:block;margin:0 auto}.tdg .tb b{display:block;font-size:12px}.tdg .tb i{font-style:normal;color:#ffd166;font-weight:800}
.tdg .tb.on{border-color:#ffd166;background:#2b3f31}.tdg .tb.poor{opacity:.45}
.tdg .sel{position:absolute;right:8px;top:54px;width:230px;background:rgba(14,22,18,.94);border:2px solid #2f4a3a;border-radius:12px;padding:10px;z-index:4;display:none}
.tdg .sel.on{display:block}.tdg .sel h3{margin:0 0 4px;font-size:16px}.tdg .sel .pips{color:#ffd166;letter-spacing:2px}.tdg .sel .stt{font-size:12px;color:#b9c9b6;margin:6px 0}.tdg .sel .r{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}
.tdg .sel .r button{border:0;border-radius:8px;padding:6px 8px;font-weight:700;background:#2f4a3a;color:#eef3ea;font-size:12px}.tdg .sel .r button.on{background:#ffd166;color:#2a1e05}
.tdg .sends{position:absolute;left:8px;top:54px;display:flex;flex-direction:column;gap:4px;z-index:3;background:rgba(14,22,18,.85);border-radius:12px;padding:6px;max-height:calc(100% - 170px);overflow:auto}
.tdg .sends h4{margin:2px 4px;font-size:12px;color:#ffd166}.tdg .sends button{display:flex;align-items:center;gap:6px;border:0;border-radius:8px;padding:4px 8px;background:#2a2433;color:#eee;font-size:12px;text-align:left}.tdg .sends button canvas{width:26px;height:26px}
.tdg .sends button small{color:#8be36b}.tdg .sends button i{font-style:normal;color:#ffd166}
.tdg .opp{position:absolute;right:8px;border:2px solid #4a2f3a;border-radius:10px;z-index:3;background:#000}
.tdg .oppl{position:absolute;right:12px;font-size:11px;font-weight:800;color:#ffb1a8;z-index:4}
.tdg .toast{position:absolute;left:50%;top:58px;transform:translateX(-50%);background:rgba(20,10,10,.85);padding:6px 14px;border-radius:999px;font-weight:700;z-index:6;pointer-events:none;opacity:0;transition:opacity .2s}.tdg .toast.on{opacity:1}
.tdg .chat{position:absolute;left:8px;bottom:100px;width:min(300px,50vw);z-index:3;font-size:12px;pointer-events:none}.tdg .chat div{background:rgba(0,0,0,.4);padding:2px 6px;border-radius:6px;margin-top:2px;width:fit-content;max-width:100%}
.tdg .chat input{pointer-events:auto;width:100%;margin-top:4px;padding:6px 8px;font-size:12px;display:none}.tdg .chat.open input{display:block}
.tdg .ovl{position:absolute;inset:0;background:rgba(5,10,8,.7);display:none;align-items:center;justify-content:center;z-index:8}.tdg .ovl.on{display:flex}
.tdg .card{background:#1c2d24;border:2px solid #2f4a3a;border-radius:16px;padding:22px;text-align:center;min-width:280px;max-width:92vw}.tdg .card h2{margin:0 0 6px;font-size:32px}
.tdg .banner{position:absolute;left:50%;top:40%;transform:translate(-50%,-50%);font-size:34px;font-weight:900;color:#ffd166;text-shadow:0 3px 0 #000;z-index:5;pointer-events:none;opacity:0;transition:opacity .3s;text-align:center}.tdg .banner.on{opacity:1}
.tdg .sendt{display:none}.tdg .rot{position:absolute;left:50%;bottom:96px;transform:translateX(-50%);background:rgba(0,0,0,.6);padding:5px 12px;border-radius:999px;font-size:12px;z-index:4;pointer-events:none;display:none}
@media (max-width:700px){.tdg .sendt{display:inline-block}.tdg .sends{display:none!important}.tdg .sends.open{display:flex!important;top:46px;left:6px}.tdg .opp,.tdg .oppl{display:none!important}}
@media (max-width:600px) and (orientation:portrait){.tdg .rot{display:block}}
@media (max-width:720px){.tdg .modes,.tdg .maps{grid-template-columns:1fr 1fr}.tdg h1{font-size:34px}.tdg .tb{width:70px}.tdg .tb canvas{width:30px;height:30px}.tdg .sel{width:190px}.tdg .top{gap:9px;font-size:12px}}
@media (max-height:500px){.tdg .top{height:38px}.tdg .tb{width:64px;font-size:10px}.tdg .tb canvas{width:26px;height:26px}.tdg .sel{top:44px}}`;
let api=null,root=null,cv=null,cx=null,raf=0,G=null,menu={mode:'solo',map:0,diff:'normal'},lastRoom=null,audio=null;
const $=s=>root.querySelector(s);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
function snd(k){try{if(!audio)audio=new(window.AudioContext||window.webkitAudioContext)();const a=audio,t=a.currentTime;const o=a.createOscillator(),g=a.createGain();o.connect(g);g.connect(a.destination);
  const P={arrow:['triangle',900,500,.06,.05],ball:['sine',160,60,.18,.12],ice:['sine',1400,900,.1,.05],orb:['sine',600,900,.15,.06],zap:['sawtooth',1200,300,.12,.05],shot:['square',300,90,.12,.08],coin:['square',988,1319,.12,.05],build:['triangle',300,600,.12,.1],leak:['sawtooth',200,80,.3,.12],wave:['sawtooth',220,330,.5,.1],boss:['sawtooth',90,55,1,.16],sell:['triangle',700,350,.12,.08],no:['square',200,150,.12,.06]}[k];
  if(!P)return;o.type=P[0];o.frequency.setValueAtTime(P[1],t);o.frequency.exponentialRampToValueAtTime(P[2],t+P[3]);g.gain.setValueAtTime(P[4],t);g.gain.exponentialRampToValueAtTime(.001,t+P[3]);o.start(t);o.stop(t+P[3]+.02)}catch(e){}}
function bgCanvas(mi,ts){const M=MAPS[mi],B=S.buildMap(M),th=THEME[M.theme];const c=document.createElement('canvas');c.width=W*ts;c.height=H*ts;const g=c.getContext('2d');
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;g.fillStyle=th.g[(x*7+y*13)%3];g.fillRect(x*ts,y*ts,ts+1,ts+1)}
  for(let k=0;k<W*H*1.2;k++){const x=((k*97)%(W*ts)),y=((k*57+k*k*3)%(H*ts));g.fillStyle='rgba(0,0,0,.05)';g.fillRect(x,y,2,2)}
  for(const i of B.water){const x=i%W,y=(i/W)|0;g.fillStyle=th.w;g.fillRect(x*ts,y*ts,ts+1,ts+1);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(x*ts+ts*.2,y*ts+ts*.3,ts*.3,ts*.06)}
  const pth=(w,col)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';for(const p of M.paths){g.beginPath();p.forEach(([x,y],j)=>{const X=(x+.5)*ts,Y=(y+.5)*ts;j?g.lineTo(X,Y):g.moveTo(X,Y)});g.stroke()}};
  pth(ts*.98,th.pe);pth(ts*.8,th.p);
  g.fillStyle='rgba(0,0,0,.06)';for(const i of B.path){const x=i%W,y=(i/W)|0;for(let k=0;k<3;k++)g.fillRect(x*ts+((k*31+i*7)%ts),y*ts+((k*17+i*11)%ts),3,3)}
  for(const[i,kind]of B.deco){const x=(i%W+.5)*ts,y=((i/W|0)+.5)*ts;if(kind==='tree'){g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.ellipse(x+3,y+ts*.28,ts*.32,ts*.12,0,0,7);g.fill();g.fillStyle='#6b4a2e';g.fillRect(x-ts*.06,y,ts*.12,ts*.3);g.beginPath();g.arc(x,y-ts*.05,ts*.34,0,7);g.fillStyle=th.tr;g.fill();g.lineWidth=2;g.strokeStyle=INK;g.stroke();g.fillStyle='rgba(255,255,255,.15)';g.beginPath();g.arc(x-ts*.1,y-ts*.15,ts*.12,0,7);g.fill()}
    else{g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.ellipse(x+2,y+ts*.22,ts*.3,ts*.1,0,0,7);g.fill();g.beginPath();g.moveTo(x-ts*.32,y+ts*.2);g.lineTo(x-ts*.2,y-ts*.18);g.lineTo(x+ts*.12,y-ts*.26);g.lineTo(x+ts*.32,y+ts*.05);g.lineTo(x+ts*.24,y+ts*.22);g.closePath();g.fillStyle=th.rk;g.fill();g.lineWidth=2;g.strokeStyle=INK;g.stroke()}}
  for(const p of M.paths){const e=p[p.length-1];const x=(Math.min(W-1,Math.max(0,e[0]))+.5)*ts,y=(Math.min(H-1,Math.max(0,e[1]))+.5)*ts;g.save();g.translate(x,y);g.fillStyle='#8a8f99';g.strokeStyle=INK;g.lineWidth=2;g.fillRect(-ts*.4,-ts*.5,ts*.8,ts*.7);g.strokeRect(-ts*.4,-ts*.5,ts*.8,ts*.7);for(let k=0;k<3;k++){g.fillRect(-ts*.4+k*ts*.3,-ts*.65,ts*.2,ts*.15);g.strokeRect(-ts*.4+k*ts*.3,-ts*.65,ts*.2,ts*.15)}g.fillStyle='#3b2a1c';g.beginPath();g.arc(0,ts*.2,ts*.2,Math.PI,0);g.lineTo(ts*.2,ts*.2);g.fill();g.fillStyle='#e85d4a';g.fillRect(ts*.05,-ts*.95,ts*.25,ts*.15);g.fillStyle=INK;g.fillRect(ts*.02,-ts*.95,ts*.04,ts*.35);g.restore()}
  return c}
function towerIcon(k,lv,size){const c=document.createElement('canvas');c.width=c.height=size*2;const g=c.getContext('2d');g.scale(2,2);g.translate(size/2,size/2);drawTower(g,k,lv||0,-Math.PI/4,size/48);return c}
function enemyIcon(k,size){const c=document.createElement('canvas');c.width=c.height=size*2;const g=c.getContext('2d');g.scale(2,2);g.translate(size/2,size/2+size*.1);drawEnemy(g,k,0,size/48,1,0,0);return c}
function drawTower(g,k,lv,ang,sc){const T=TOWERS[k];g.save();g.scale(sc,sc);g.lineJoin='round';g.lineWidth=2.5;g.strokeStyle=INK;
  g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.ellipse(2,16,20,7,0,0,7);g.fill();
  g.fillStyle=['#a7adb5','#b9a27a','#c4c9cf','#e0c35a'][lv];g.beginPath();g.roundRect(-18,-8,36,26,6);g.fill();g.stroke();
  g.fillStyle='rgba(0,0,0,.12)';g.fillRect(-18,8,36,4);
  for(let i=0;i<=lv;i++){g.fillStyle='#ffd166';g.beginPath();g.arc(-12+i*8,13,2.4,0,7);g.fill()}
  if(k==='mine'){g.fillStyle='#6b4a2e';g.beginPath();g.moveTo(-14,-8);g.lineTo(0,-22);g.lineTo(14,-8);g.closePath();g.fill();g.stroke();g.fillStyle='#1b1b22';g.beginPath();g.arc(0,2,7,Math.PI,0);g.lineTo(7,8);g.lineTo(-7,8);g.closePath();g.fill();g.fillStyle='#f2c230';g.beginPath();g.arc(-6,-2,3.4,0,7);g.arc(6,-1,3,0,7);g.fill();g.restore();return}
  g.save();g.translate(0,-6);g.rotate(ang);
  if(k==='archer'){g.fillStyle=T.col;g.beginPath();g.arc(0,0,11,0,7);g.fill();g.stroke();g.strokeStyle='#6b4a2e';g.lineWidth=3;g.beginPath();g.arc(2,0,12,-1.2,1.2);g.stroke();g.strokeStyle='#eee';g.lineWidth=1.2;g.beginPath();g.moveTo(6.5,-11);g.lineTo(6.5,11);g.stroke();g.strokeStyle=INK;g.lineWidth=2;g.beginPath();g.moveTo(0,0);g.lineTo(16,0);g.stroke()}
  else if(k==='cannon'){g.fillStyle='#4a4f59';g.beginPath();g.roundRect(-2,-6,24+lv*2,12,4);g.fill();g.stroke();g.fillStyle=T.col;g.beginPath();g.arc(0,0,12,0,7);g.fill();g.stroke();g.fillStyle='#1b1b22';g.beginPath();g.arc(22+lv*2,0,3.4,0,7);g.fill()}
  else if(k==='frost'){g.fillStyle=T.col;g.beginPath();for(let i=0;i<6;i++){const a=i/6*Math.PI*2;g.lineTo(Math.cos(a)*13,Math.sin(a)*13)}g.closePath();g.fill();g.stroke();g.fillStyle='#e8f8ff';g.beginPath();g.moveTo(18,0);g.lineTo(6,-5);g.lineTo(6,5);g.closePath();g.fill();g.stroke()}
  else if(k==='mage'){g.rotate(-ang);g.fillStyle='#5a3d8f';g.beginPath();g.moveTo(-12,6);g.lineTo(0,-20);g.lineTo(12,6);g.closePath();g.fill();g.stroke();g.fillStyle=T.col;g.beginPath();g.arc(0,-20,5+lv,0,7);g.fill();g.stroke();g.fillStyle='rgba(200,160,255,.35)';g.beginPath();g.arc(0,-20,10+lv*2,0,7);g.fill()}
  else if(k==='tesla'){g.rotate(-ang);g.fillStyle='#5b5f6b';g.beginPath();g.roundRect(-5,-22,10,26,3);g.fill();g.stroke();for(let i=0;i<3;i++){g.fillStyle='#c98a3a';g.fillRect(-8,-18+i*7,16,3)}g.fillStyle=T.col;g.beginPath();g.arc(0,-24,6+lv,0,7);g.fill();g.stroke()}
  else if(k==='sniper'){g.fillStyle='#3a3f4a';g.beginPath();g.roundRect(-4,-3.5,34+lv*3,7,2);g.fill();g.stroke();g.fillStyle=T.col;g.beginPath();g.roundRect(-11,-9,18,18,5);g.fill();g.stroke();g.fillStyle='#9fe7ff';g.fillRect(2,-12,8,4)}
  g.restore();g.restore()}
function drawEnemy(g,k,t,sc,hp,slow,ang){const E=ENEMIES[k];g.save();g.scale(sc,sc);g.lineJoin='round';g.lineWidth=2.5;g.strokeStyle=INK;const bob=Math.sin(t*8)*1.5;const big=E.boss?1.7:k==='brute'||k==='knight'||k==='golem'?1.2:k==='mini'?.7:1;g.scale(big,big);
  if(E.air){g.fillStyle='rgba(0,0,0,.22)';g.beginPath();g.ellipse(0,16,11,4,0,0,7);g.fill();g.translate(0,-10+bob)}else{g.fillStyle='rgba(0,0,0,.22)';g.beginPath();g.ellipse(0,10,12,4,0,0,7);g.fill()}
  const col=slow?'#9fd8ff':E.col;
  if(E.air){const fl=Math.sin(t*18)*6;g.fillStyle=k==='drake'?'#2f6fb8':'#4a3d66';for(const s of[-1,1]){g.beginPath();g.moveTo(s*6,-2);g.quadraticCurveTo(s*20,-14-fl,s*24,0);g.quadraticCurveTo(s*16,-2,s*6,4);g.closePath();g.fill();g.stroke()}}
  g.fillStyle=col;g.beginPath();
  if(k==='runner'){g.ellipse(0,0,12,8,0,0,7)}else if(k==='golem'||k==='knight'){g.roundRect(-11,-12,22,22,6)}else{g.moveTo(-12,8);g.bezierCurveTo(-14,-10,-6,-15,0,-15);g.bezierCurveTo(6,-15,14,-10,12,8);g.quadraticCurveTo(0,12,-12,8)}
  g.fill();g.stroke();
  if(k==='runner'){g.strokeStyle=INK;g.lineWidth=2;for(let i=-1;i<=1;i++){const w=Math.sin(t*25+i)*3;g.beginPath();g.moveTo(i*5,6);g.lineTo(i*6+w,11);g.stroke();g.beginPath();g.moveTo(i*5,-6);g.lineTo(i*6-w,-11);g.stroke()}}
  if(k==='knight'){g.fillStyle='#d9dee5';g.fillRect(-9,-6,18,4);g.strokeRect(-9,-6,18,4);g.fillStyle='#e85d4a';g.beginPath();g.moveTo(0,-12);g.quadraticCurveTo(6,-22,12,-18);g.lineTo(2,-12);g.fill();g.stroke()}
  if(k==='golem'){g.fillStyle='rgba(0,0,0,.15)';g.fillRect(-11,2,22,3);g.fillStyle='#7fe7ff';g.fillRect(-6,-5,4,3);g.fillRect(2,-5,4,3)}
  if(k==='mender'){g.fillStyle='#fff';g.fillRect(-2.5,-8,5,12);g.fillRect(-6,-4.5,12,5)}
  if(k==='brute'||k==='ogre'){g.fillStyle='#f3ead8';for(const s of[-1,1]){g.beginPath();g.moveTo(s*7,-12);g.lineTo(s*12,-20);g.lineTo(s*10,-11);g.closePath();g.fill();g.stroke()}}
  if(E.boss&&k!=='drake'){g.fillStyle='#f2c230';g.beginPath();g.moveTo(-8,-14);g.lineTo(-9,-22);g.lineTo(-4,-17);g.lineTo(0,-23);g.lineTo(4,-17);g.lineTo(9,-22);g.lineTo(8,-14);g.closePath();g.fill();g.stroke()}
  if(k!=='golem'&&k!=='knight'&&k!=='mender'){const ey=k==='runner'?-1:-3;for(const s of[-1,1]){g.fillStyle='#fff';g.beginPath();g.arc(s*4,ey,3.2,0,7);g.fill();g.lineWidth=1.5;g.stroke();g.fillStyle=INK;g.beginPath();g.arc(s*4+.8,ey+.5,1.6,0,7);g.fill()}}
  else if(k==='mender'){for(const s of[-1,1]){g.fillStyle=INK;g.beginPath();g.arc(s*5,-9,1.6,0,7);g.fill()}}
  g.restore()}
function toast(t){const e=$('.toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),2000)}
function banner(t,ms){const e=$('.banner');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),ms||1800)}
function show(id){for(const s of root.querySelectorAll('.scr,.game'))s.classList.toggle('on',s.dataset.s===id)}
function stars(mid){const s=store.get('tdg.stars',{});return s[mid]||0}
function paintMenu(){const M=$('[data-s=menu] .menu');M.innerHTML='';const h=el('h1','','Tower Defense');M.append(h,el('div','tag','Build towers, upgrade them and hold the line for 30 waves. Play alone, team up, or go head to head.'));
  const modes=el('div','modes');for(const[id,n,d]of[['solo','Solo','Six maps, three difficulties'],['coop','Co-op','Defend one map with up to 4 friends'],['vs','Versus','1v1: send enemies at your rival']]){const b=el('button','mode'+(menu.mode===id?' on':''));b.append(el('b','',n),el('span','',d));b.onclick=()=>{menu.mode=id;paintMenu();if(id==='coop')api.send({t:'td.list'})};modes.append(b)}M.append(modes);
  const mapPick=()=>{const g=el('div','maps');MAPS.forEach((m,i)=>{const b=el('button','mp'+(menu.map===i?' on':''));const c=bgCanvas(i,16);b.append(c);const nm=el('b');nm.append(el('span','',m.n),el('i','','★'.repeat(stars(m.id))+'☆'.repeat(3-stars(m.id))));b.append(nm);b.onclick=()=>{menu.map=i;paintMenu()};g.append(b)});return g};
  const diffPick=()=>{const s=el('div','seg');for(const k of['easy','normal','hard']){const b=el('button',menu.diff===k?'on':'',DIFF[k].n);b.onclick=()=>{menu.diff=k;paintMenu()};s.append(b)}return s};
  if(menu.mode==='solo'){M.append(mapPick());const r=el('div','row');const go=el('button','btn go','Play');go.onclick=()=>api.send({t:'td.create',mode:'solo',map:menu.map,diff:menu.diff});r.append(diffPick(),go);M.append(r);M.append(el('div','sub','Win on Easy for one star, Normal for two, Hard for three.'))}
  else if(menu.mode==='coop'){M.append(mapPick());const r=el('div','row');const go=el('button','btn go','Create a room');go.onclick=()=>api.send({t:'td.create',mode:'coop',map:menu.map,diff:menu.diff});r.append(diffPick(),go);M.append(r);
    const j=el('div','row');const inp=el('input');inp.placeholder='Room code';inp.maxLength=5;inp.style.textTransform='uppercase';const jb=el('button','btn','Join');jb.onclick=()=>api.send({t:'td.join',code:inp.value});inp.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')jb.click()};j.append(inp,jb);M.append(j);
    const hd=el('div','row');hd.append(el('b','','Open rooms'));const rf=el('button','btn','Refresh');rf.onclick=()=>api.send({t:'td.list'});hd.append(rf);M.append(hd);const L=el('div','list tdlist');M.append(L);paintList()}
  else{const r=el('div','row');const q=el('button','btn go','Quick match');q.onclick=()=>{api.send({t:'td.quick',map:menu.map});toast('Looking for an opponent…')};const pv=el('button','btn','Private match');pv.onclick=()=>api.send({t:'td.create',mode:'vs',map:menu.map,diff:'normal',pub:false});r.append(q,pv);M.append(r);
    const j=el('div','row');const inp=el('input');inp.placeholder='Room code';inp.maxLength=5;inp.style.textTransform='uppercase';const jb=el('button','btn','Join');jb.onclick=()=>api.send({t:'td.join',code:inp.value});inp.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')jb.click()};j.append(inp,jb);M.append(j);
    M.append(el('div','sub','Both of you defend the same map. Spend gold to send enemies down your rival\'s path: each one you send raises your income. The last one standing wins.'));M.append(mapPick())}}
let roomList=[];function paintList(){const L=$('.tdlist');if(!L)return;L.innerHTML='';const rs=roomList.filter(r=>r.mode==='coop');if(!rs.length){L.append(el('div','sub','No open rooms right now. Create one and share the code.'));return}for(const r of rs){const li=el('div','li');li.append(el('span','',r.host+' · '+MAPS[r.map].n+' · '+DIFF[r.diff].n+' · '+r.n+'/'+r.max));const b=el('button','btn go','Join');b.onclick=()=>api.send({t:'td.join',code:r.code});li.append(b);L.append(li)}}
function paintLobby(R){lastRoom=R;show('lobby');const L=$('[data-s=lobby] .lob');L.innerHTML='';const host=R.host===R.me;
  L.append(el('div','sub',R.mode==='vs'?'Versus match':'Co-op room'),el('div','code',R.code),el('div','sub','Share this code with friends so they can join.'));
  const pl=el('div','list');for(const p of R.players){const li=el('div','li');li.append(el('span','',p.n+(p.id===R.host?' · host':'')));pl.append(li)}for(let i=R.players.length;i<R.max;i++){const w=el('div','li','Waiting for a player…');w.style.color='#7f9584';pl.append(w)}L.append(pl);
  if(host){const r=el('div','row');const ms=el('div','seg');MAPS.forEach((m,i)=>{const b=el('button',R.map===i?'on':'',m.n);b.onclick=()=>api.send({t:'td.cfg',map:i});ms.append(b)});L.append(ms);
    if(R.mode==='coop'){const ds=el('div','seg');for(const k of['easy','normal','hard']){const b=el('button',R.diff===k?'on':'',DIFF[k].n);b.onclick=()=>api.send({t:'td.cfg',diff:k});ds.append(b)}r.append(ds)}
    const pb=el('button','btn',R.pub?'Public':'Private');pb.onclick=()=>api.send({t:'td.cfg',pub:!R.pub});r.append(pb);L.append(r)}
  else L.append(el('div','sub','Map: '+MAPS[R.map].n+' · '+DIFF[R.diff].n));
  const r2=el('div','row');if(host){const st=el('button','btn go','Start');st.disabled=R.mode==='vs'&&R.players.length<2;st.onclick=()=>api.send({t:'td.begin'});r2.append(st)}else r2.append(el('span','sub','Waiting for the host to start…'));const lv=el('button','btn red','Leave');lv.onclick=()=>{api.send({t:'td.leave'});show('menu');paintMenu()};r2.append(lv);L.append(r2)}
function startGame(m){if(G)stopLoop();G={spc:!!m.spc,mode:m.mode,map:m.map,diff:m.diff,me:m.me,names:m.names,nb:m.boards,code:m.code,bds:[],gold:[],inc:[],wave:0,nx:-1,sp:1,sel:null,place:null,hover:null,anims:[],parts:[],t:0,lastSnap:0};
  for(let b=0;b<m.boards;b++)G.bds.push({tw:new Map(),en:new Map(),lives:m.lives[b],B:S.buildMap(MAPS[m.map]),ang:new Map()});
  show('game');$('.ovl').classList.remove('on');buildShop();$('.sends').style.display=G.mode==='vs'?'flex':'none';$('.opp').style.display=G.mode==='vs'?'block':'none';$('.oppl').style.display=G.mode==='vs'?'block':'none';$('.chat').style.display=G.mode==='solo'?'none':'block';
  if(G.mode==='vs')buildSends();paintTop();layout();banner(G.spc?'Survive one brutal wave. Build fast!':MAPS[m.map].n,G.spc?3500:1600);loop()}
function myBoard(){return G.bds[G.mode==='vs'?G.me:0]}
function buildShop(){const s=$('.shop');s.innerHTML='';for(const k of TORDER){const T=TOWERS[k];const b=el('button','tb');b.dataset.k=k;b.append(towerIcon(k,0,40),el('b','',T.n),el('i','',T.cost+'g'));b.title=T.d;b.onclick=()=>{G.place=G.place===k?null:k;G.sel=null;paintSel();paintShop()};s.append(b)}paintShop()}
function paintShop(){if(!G)return;const g=G.gold[G.me]||0;for(const b of root.querySelectorAll('.tb')){const k=b.dataset.k;b.classList.toggle('on',G.place===k);b.classList.toggle('poor',g<TOWERS[k].cost)}}
function buildSends(){const s=$('.sends');s.innerHTML='';s.append(el('h4','','Send to rival'));for(const[k,cost,inc]of SENDS){const b=el('button');b.append(enemyIcon(k,26));const t=el('span');t.append(el('b','',ENEMIES[k].n+' '),el('i','',cost+'g '),el('small','','+'+inc+' income'));b.append(t);b.onclick=()=>api.send({t:'td.send',k});s.append(b)}}
function paintTop(){if(!G)return;const T=$('.top');T.innerHTML='';const bd=myBoard();const st=(a,b)=>{const d=el('div','st');d.append(el('small','',a),el('span','',b));T.append(d)};
  st('Wave',G.wave+(G.mode==='vs'?'':'/'+WAVES));st('Lives',String(Math.max(0,bd.lives)));st('Gold',String(G.gold[G.me]||0));if(G.mode==='vs'){st('Income','+'+(G.inc[G.me]||0));const ob=G.bds[1-G.me];st((G.names[1-G.me]||'Rival')+' lives',String(Math.max(0,ob.lives)));const sb=el('button','sendt','Send enemies');sb.onclick=()=>$('.sends').classList.toggle('open');T.append(sb)}
  T.append(el('div','sp'));
  if(G.nx===-1||G.nx>0){const b=el('button','go',G.nx>0?'Next wave in '+G.nx+'s · start now':'Start wave '+(G.wave+1));b.onclick=()=>api.send({t:'td.go'});if(!(G.mode==='vs'&&G.nx===-1&&G.wave===0&&false))T.append(b)}else T.append(el('span','st','Wave in progress'));
  if(G.mode==='solo'){for(const[v,l]of[[0,'Pause'],[1,'1x'],[2,'2x'],[3,'3x']]){const b=el('button',G.sp===v?'on':'',l);b.onclick=()=>api.send({t:'td.speed',v});T.append(b)}}
  const q=el('button','','Menu');q.onclick=()=>{if(G.mode!=='solo'&&!confirm('Leave this game?'))return;api.send({t:'td.leave'});stopLoop();G=null;show('menu');paintMenu()};T.append(q)}
function paintSel(){const P=$('.sel');if(!G||G.sel==null){P.classList.remove('on');return}const bd=myBoard();const t=bd.tw.get(G.sel);if(!t){G.sel=null;P.classList.remove('on');return}const T=TOWERS[t.k],st=T.lv[t.lv];P.innerHTML='';P.classList.add('on');
  P.append(el('h3','',T.n),el('div','pips','★'.repeat(t.lv+1)+'☆'.repeat(T.lv.length-1-t.lv)));const desc=t.k==='mine'?'+'+st.inc+' gold each wave':'Damage '+st.d+' · Range '+st.r+' · '+st.f+' shots/s'+(st.ch?' · chains '+st.ch:'')+(st.slow?' · slows '+Math.round(st.slow*100)+'%':'')+(st.s?' · splash':'')+(st.multi?' · '+st.multi+' targets':'');P.append(el('div','stt',desc));
  if(G.mode==='coop')P.append(el('div','stt','Built by '+(G.names[t.o]||'?')));
  const r=el('div','r');if(t.lv<T.lv.length-1){const nx=T.lv[t.lv+1];const u=el('button','on','Upgrade · '+nx.u+'g');u.disabled=(G.gold[G.me]||0)<nx.u;u.onclick=()=>api.send({t:'td.up',id:t.id});r.append(u)}else r.append(el('span','stt','Fully upgraded'));
  if(G.mode!=='coop'||t.o===G.me){const s=el('button','','Sell · '+Math.floor(spentOf(t)*.7)+'g');s.onclick=()=>{api.send({t:'td.sell',id:t.id});G.sel=null;paintSel();snd('sell')};r.append(s)}P.append(r);
  if(t.k!=='mine'){const r2=el('div','r');for(const[m,l]of[['first','First'],['last','Last'],['strong','Strongest'],['close','Closest']]){const b=el('button',t.tm===m?'on':'',l);b.onclick=()=>api.send({t:'td.tm',id:t.id,m});r2.append(b)}P.append(el('div','stt','Target'),r2)}}
function spentOf(t){const T=TOWERS[t.k];let s=T.cost;for(let i=1;i<=t.lv;i++)s+=T.lv[i].u;return s}
let ts=40,ox=0,oy=0,dpr=1,octx=null;
function layout(){if(!G)return;const r=root.getBoundingClientRect();const top=root.querySelector('.top').offsetHeight||46,bot=root.querySelector('.shop').offsetHeight||84;const wide=r.width>700&&G.mode==='vs';const ots=wide?Math.max(8,Math.min(14,(r.width*.22)/W)):0;
  const lcol=wide?(root.querySelector('.sends').offsetWidth||150)+12:0,rcol=wide?W*ots+16:0;const aw=r.width-8-lcol-rcol,ah=r.height-top-bot-8;ts=Math.max(12,Math.min(aw/W,ah/H));dpr=Math.min(2,window.devicePixelRatio||1);
  cv.width=Math.round(W*ts*dpr);cv.height=Math.round(H*ts*dpr);cv.style.width=W*ts+'px';cv.style.height=H*ts+'px';ox=lcol+4+(aw-W*ts)/2;oy=top+(ah-H*ts)/2+4;cv.style.left=ox+'px';cv.style.top=oy+'px';G.bg=bgCanvas(G.map,Math.round(ts*dpr));
  if(G.mode==='vs'&&wide){const oc=$('.opp');oc.width=Math.round(W*ots*dpr);oc.height=Math.round(H*ots*dpr);oc.style.width=W*ots+'px';oc.style.height=H*ots+'px';oc.style.top=(oy+22)+'px';G.ots=ots;G.obg=bgCanvas(G.map,Math.round(ots*dpr));const ol=$('.oppl');ol.style.top=(oy+2)+'px';ol.textContent=(G.names[1-G.me]||'Rival')+'\'s map'}else G.obg=null}
function pick(e){const r=cv.getBoundingClientRect();return[Math.floor((e.clientX-r.left)/ts),Math.floor((e.clientY-r.top)/ts),(e.clientX-r.left)/ts,(e.clientY-r.top)/ts]}
function canPlace(x,y){const bd=myBoard();if(!bd.B.free(x,y))return false;for(const t of bd.tw.values())if(t.x===x&&t.y===y)return false;return true}
function onDown(e){if(!G)return;const[x,y]=pick(e);if(x<0||y<0||x>=W||y>=H)return;G.hover=[x,y];const bd=myBoard();
  if(G.place){if(canPlace(x,y)){if((G.gold[G.me]||0)<TOWERS[G.place].cost){toast('Not enough gold.');snd('no');return}api.send({t:'td.build',k:G.place,x,y});snd('build');if(!e.shiftKey&&(G.gold[G.me]||0)-TOWERS[G.place].cost<TOWERS[G.place].cost){G.place=null;paintShop()}}else{const hit=[...bd.tw.values()].find(t=>t.x===x&&t.y===y);if(hit){G.place=null;G.sel=hit.id;paintShop();paintSel()}else{toast('You cannot build there.');snd('no')}}return}
  const hit=[...bd.tw.values()].find(t=>t.x===x&&t.y===y);G.sel=hit?hit.id:null;paintSel()}
function enemyPos(bd,e){const p=S.posAt(bd.B.polys[e.pi]||bd.B.polys[0],e.rd);return p}
function rx(m){if(!root)return;const t=m.t;
  if(t==='td.room'){if(m.mode==='solo')return;if(G&&G.mode!=='solo'&&m.state==='lobby'&&$('.ovl').classList.contains('on')){lastRoom=m;return}if(G){stopLoop();G=null}paintLobby(m);return}
  if(t==='td.list'){roomList=m.rooms;paintList();return}
  if(t==='td.err'){toast(m.text);snd('no');return}
  if(t==='td.no'){toast(m.text);snd('no');return}
  if(t==='td.left'){return}
  if(t==='td.start'){startGame(m);return}
  if(!G)return;
  if(t==='td.tw'){const bd=G.bds[m.b];if(!bd)return;const old=bd.tw;bd.tw=new Map();for(const r of m.list){const o=old.get(r[0]);bd.tw.set(r[0],{id:r[0],k:r[1],x:r[2],y:r[3],lv:r[4],o:r[5],tm:r[6],ang:o?o.ang:-Math.PI/2,ra:o?o.ra:-Math.PI/2,kick:0})}paintSel();return}
  if(t==='td.s'){const pw=G.wave;G.wave=m.w;G.nx=m.nx;G.sp=m.sp;const pg=G.gold[G.me];G.gold=m.g;G.inc=m.inc||[];if(G.wave>pw){const boss=S.waveDef(G.wave).some(g=>ENEMIES[g.t].boss);banner(boss?'Boss wave '+G.wave+'!':'Wave '+G.wave,1500);snd(boss?'boss':'wave')}
    m.B.forEach((B,b)=>{const bd=G.bds[b];if(!bd)return;if(B.l<bd.lives&&b===(G.mode==='vs'?G.me:0))snd('leak');bd.lives=B.l;const seen=new Set();for(const r of B.e){seen.add(r[0]);let e=bd.en.get(r[0]);if(!e){e={id:r[0],k:r[1],rd:r[2],born:G.t};bd.en.set(r[0],e)}e.d=r[2];e.pi=r[3];e.hp=r[4];e.slow=r[5];if(Math.abs(e.d-e.rd)>1.5)e.rd=e.d}
      for(const[id,e]of bd.en)if(!seen.has(id)){bd.en.delete(id);if(e.hp>0){const p=enemyPos(bd,e);for(let k=0;k<8;k++)G.parts.push({b,x:p[0],y:p[1],vx:(Math.random()-.5)*3,vy:(Math.random()-.5)*3-1,life:.5,col:ENEMIES[e.k].col})}}
      for(const ev of B.ev)fire(b,ev)});
    if(m.ang)for(const b in m.ang){const bd=G.bds[b];if(!bd)continue;for(const[id,a]of m.ang[b]){const tw=bd.tw.get(id);if(tw)tw.ang=a}}
    if(pg!==G.gold[G.me])paintShop();if(G.sel!=null)paintSel();paintTop();return}
  if(t==='td.sent'){toast(m.by+' sent a '+ENEMIES[m.k].n.toLowerCase()+' at you!');return}
  if(t==='td.chat'){const c=$('.chat .log');const d=el('div','',m.sys?m.text:m.n+': '+m.text);c.append(d);while(c.children.length>6)c.firstChild.remove();setTimeout(()=>d.remove(),12000);return}
  if(t==='td.over'){const O=$('.ovl');O.classList.add('on');const C=$('.ovl .card');C.innerHTML='';const won=m.win;
    if(G.spc){C.append(el('h2','',won?'You held':'Overrun'),el('div','sub',won?'Back to the fight…':'The static takes you…'));snd(won?'coin':'leak');return}
    if(G.mode==='solo'&&won){const s=store.get('tdg.stars',{});const id=MAPS[m.map].id;s[id]=Math.max(s[id]||0,{easy:1,normal:2,hard:3}[m.diff]);store.set('tdg.stars',s)}
    C.append(el('h2','',won?'Victory!':'Defeated'),el('div','tag',G.mode==='vs'?(won?'You outlasted your rival on wave '+m.wave+'.':'Your rival held on longer. You reached wave '+m.wave+'.'):(won?'You held the line for all '+WAVES+' waves.':'The enemies broke through on wave '+m.wave+'.')),el('div','sub',m.kills+' enemies defeated'));
    const r=el('div','row');r.style.justifyContent='center';const a=el('button','btn go',G.mode==='solo'?'Play again':'Back to room');a.onclick=()=>{O.classList.remove('on');if(G.mode==='solo')api.send({t:'td.create',mode:'solo',map:m.map,diff:m.diff});else{stopLoop();G=null;if(lastRoom)paintLobby(lastRoom)}};
    const b=el('button','btn','Menu');b.onclick=()=>{O.classList.remove('on');api.send({t:'td.leave'});stopLoop();G=null;show('menu');paintMenu()};r.append(a,b);C.append(r);snd(won?'coin':'leak');return}}
function fire(b,ev){const bd=G.bds[b];const tw=bd.tw.get(ev[0]);if(!tw)return;tw.kick=1;const kind=ev[2];const tx=tw.x+.5,ty=tw.y+.5-.12;
  if(kind==='zap'){const pts=[[tx,ty-.4]];for(const id of ev[1]){const e=bd.en.get(id);if(e){const p=enemyPos(bd,e);pts.push([p[0],p[1]])}}G.anims.push({b,kind,pts,life:.18,max:.18});if(b===(G.mode==='vs'?G.me:0))snd('zap');return}
  const e=bd.en.get(ev[1]);if(!e)return;const p=enemyPos(bd,e);
  if(kind==='shot'){G.anims.push({b,kind,pts:[[tx,ty],[p[0],p[1]]],life:.12,max:.12});if(b===(G.mode==='vs'?G.me:0))snd('shot');return}
  const sp=kind==='ball'?7:kind==='orb'?9:12;const d=Math.hypot(p[0]-tx,p[1]-ty);G.anims.push({b,kind,x0:tx,y0:ty,eid:ev[1],tx:p[0],ty:p[1],life:d/sp,max:d/sp});if(b===(G.mode==='vs'?G.me:0)&&Math.random()<.6)snd(kind)}
function drawBoard(g,b,bg,scale,dt,full){const bd=G.bds[b];g.setTransform(1,0,0,1,0,0);g.drawImage(bg,0,0);g.setTransform(scale,0,0,scale,0,0);const tt=G.t;
  for(const e of bd.en.values()){const E=ENEMIES[e.k];e.rd+=E.sp*(e.slow?.55:1)*dt*(G.mode==='solo'?G.sp:1);if(e.rd>e.d+.6)e.rd=e.d+.6;if(e.rd<e.d-.05)e.rd+=(e.d-e.rd)*Math.min(1,dt*8)}
  const ens=[...bd.en.values()].sort((a,c)=>(ENEMIES[a.k].air?1:0)-(ENEMIES[c.k].air?1:0));
  const items=[];for(const t of bd.tw.values())items.push({y:t.y+.5,f:()=>{let da=(t.ang||0)-(t.ra||0);while(da>Math.PI)da-=Math.PI*2;while(da<-Math.PI)da+=Math.PI*2;t.ra=(t.ra||0)+da*Math.min(1,dt*12);t.kick=Math.max(0,(t.kick||0)-dt*6);g.save();g.translate(t.x+.5,t.y+.5-(t.kick||0)*.03);drawTower(g,t.k,t.lv,t.ra,1/48*.95);g.restore();if(full&&G.sel===t.id&&b===(G.mode==='vs'?G.me:0)&&t.k!=='mine'){g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=.04;g.setLineDash([.15,.1]);g.beginPath();g.arc(t.x+.5,t.y+.5,TOWERS[t.k].lv[t.lv].r,0,7);g.stroke();g.setLineDash([]);g.fillStyle='rgba(255,255,255,.08)';g.fill()}}});
  for(const e of ens){const p=enemyPos(bd,e);items.push({y:p[1]+(ENEMIES[e.k].air?1:0),f:()=>{g.save();g.translate(p[0],p[1]);drawEnemy(g,e.k,tt+e.id,1/48*.9,e.hp,e.slow,p[2]);g.restore();if(e.hp<100&&full){const w=ENEMIES[e.k].boss?1.2:.6;g.fillStyle='rgba(0,0,0,.6)';g.fillRect(p[0]-w/2,p[1]-.62*(ENEMIES[e.k].boss?1.6:1),w,.09);g.fillStyle=e.hp>50?'#7ac74f':e.hp>25?'#f2b134':'#e85d4a';g.fillRect(p[0]-w/2,p[1]-.62*(ENEMIES[e.k].boss?1.6:1),w*e.hp/100,.09)}}})}
  items.sort((a,c)=>a.y-c.y);for(const it of items)it.f();
  for(const a of G.anims){if(a.b!==b)continue;const k=1-a.life/a.max;
    if(a.kind==='zap'){g.strokeStyle='#fff6a8';g.lineWidth=.07;g.shadowColor='#ffd84a';g.shadowBlur=8;g.beginPath();a.pts.forEach((p,i)=>{if(!i){g.moveTo(p[0],p[1]);return}const q=a.pts[i-1];for(let s=1;s<=4;s++){const f=s/4;g.lineTo(q[0]+(p[0]-q[0])*f+(s<4?(Math.random()-.5)*.25:0),q[1]+(p[1]-q[1])*f+(s<4?(Math.random()-.5)*.25:0))}});g.stroke();g.shadowBlur=0;continue}
    if(a.kind==='shot'){g.strokeStyle='rgba(255,230,160,'+(1-k)+')';g.lineWidth=.06;g.beginPath();g.moveTo(a.pts[0][0],a.pts[0][1]);g.lineTo(a.pts[1][0],a.pts[1][1]);g.stroke();continue}
    const e=bd.en.get(a.eid);if(e){const p=enemyPos(bd,e);a.tx=p[0];a.ty=p[1]}const x=a.x0+(a.tx-a.x0)*k,y=a.y0+(a.ty-a.y0)*k-(a.kind==='ball'?Math.sin(k*Math.PI)*.8:0);
    if(a.kind==='arrow'){const an=Math.atan2(a.ty-a.y0,a.tx-a.x0);g.save();g.translate(x,y);g.rotate(an);g.strokeStyle='#5a3a22';g.lineWidth=.05;g.beginPath();g.moveTo(-.22,0);g.lineTo(.12,0);g.stroke();g.fillStyle='#ddd';g.beginPath();g.moveTo(.2,0);g.lineTo(.1,-.05);g.lineTo(.1,.05);g.fill();g.restore()}
    else if(a.kind==='ball'){g.fillStyle='#222';g.beginPath();g.arc(x,y,.12,0,7);g.fill()}
    else if(a.kind==='ice'){g.fillStyle='#bfefff';g.beginPath();g.arc(x,y,.09,0,7);g.fill()}
    else if(a.kind==='orb'){g.fillStyle='#c9a6ff';g.shadowColor='#a77bff';g.shadowBlur=10;g.beginPath();g.arc(x,y,.13,0,7);g.fill();g.shadowBlur=0}}
  for(const p of G.parts){if(p.b!==b)continue;g.globalAlpha=Math.max(0,p.life*2);g.fillStyle=p.col;g.fillRect(p.x-.04,p.y-.04,.08,.08)}g.globalAlpha=1;
  if(full&&b===(G.mode==='vs'?G.me:0)&&G.place&&G.hover){const[x,y]=G.hover;const ok=canPlace(x,y);const T=TOWERS[G.place];g.fillStyle=ok?'rgba(122,199,79,.35)':'rgba(232,93,74,.35)';g.fillRect(x,y,1,1);if(G.place!=='mine'){g.strokeStyle=ok?'rgba(255,255,255,.6)':'rgba(232,93,74,.6)';g.lineWidth=.04;g.beginPath();g.arc(x+.5,y+.5,T.lv[0].r,0,7);g.stroke()}g.globalAlpha=.7;g.save();g.translate(x+.5,y+.5);drawTower(g,G.place,0,-Math.PI/2,1/48*.95);g.restore();g.globalAlpha=1}}
let lastT=0;function loop(){cancelAnimationFrame(raf);const step=now=>{raf=requestAnimationFrame(step);if(!G)return;const dt=Math.min(.05,(now-(lastT||now))/1000);lastT=now;G.t+=dt;
    for(const a of G.anims){a.life-=dt;if(a.life<=0&&a.kind==='ball'){for(let k=0;k<10;k++)G.parts.push({b:a.b,x:a.tx,y:a.ty,vx:(Math.random()-.5)*4,vy:(Math.random()-.5)*4,life:.35,col:k%2?'#f2b134':'#666'})}}G.anims=G.anims.filter(a=>a.life>0);
    for(const p of G.parts){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt}G.parts=G.parts.filter(p=>p.life>0);
    const mb=G.mode==='vs'?G.me:0;drawBoard(cx,mb,G.bg,ts*dpr,dt,true);if(G.mode==='vs'&&octx&&G.obg)drawBoard(octx,1-G.me,G.obg,G.ots*dpr,dt,false)};raf=requestAnimationFrame(step)}
function stopLoop(){cancelAnimationFrame(raf);raf=0}
function keys(e){if(!G||document.activeElement&&document.activeElement.tagName==='INPUT')return;const k=e.key;const i=+k;if(i>=1&&i<=TORDER.length){G.place=TORDER[i-1];G.sel=null;paintShop();paintSel();return}
  if(k==='Escape'){G.place=null;G.sel=null;paintShop();paintSel();return}if(k===' '){e.preventDefault();api.send({t:'td.go'});return}
  if((k==='u'||k==='U')&&G.sel!=null){api.send({t:'td.up',id:G.sel});return}if((k==='Enter')&&G.mode!=='solo'){const c=$('.chat');c.classList.add('open');c.querySelector('input').focus()}}
function start(box,a){api=a;root=el('div','tdg');const st=document.createElement('style');st.textContent=CSS;root.append(st);
  root.insertAdjacentHTML('beforeend','<div class="scr" data-s="menu"><div class="menu"></div></div><div class="scr" data-s="lobby"><div class="lob"></div></div><div class="game" data-s="game"><canvas class="bd"></canvas><canvas class="opp"></canvas><div class="oppl"></div><div class="top"></div><div class="sends"></div><div class="sel"></div><div class="chat"><div class="log"></div><input maxlength="120" placeholder="Say something, Enter to send"></div><div class="shop"></div><div class="banner"></div><div class="rot">Turn your phone sideways for a bigger map</div></div><div class="toast"></div><div class="ovl"><div class="card"></div></div>');
  box.innerHTML='';box.append(root);cv=$('canvas.bd');cx=cv.getContext('2d');octx=$('canvas.opp').getContext('2d');
  cv.addEventListener('pointerdown',onDown);cv.addEventListener('pointermove',e=>{if(!G)return;const[x,y]=pick(e);G.hover=[x,y]});cv.addEventListener('pointerleave',()=>{if(G)G.hover=null});cv.addEventListener('contextmenu',e=>{e.preventDefault();if(G){G.place=null;paintShop()}});
  const ci=$('.chat input');ci.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'){if(ci.value.trim())api.send({t:'td.say',text:ci.value.trim()});ci.value='';$('.chat').classList.remove('open');ci.blur()}else if(e.key==='Escape'){$('.chat').classList.remove('open');ci.blur()}});
  addEventListener('keydown',keys);addEventListener('resize',onResize);show('menu');paintMenu();
  return()=>{try{api.send({t:'td.leave'})}catch(e){}stopLoop();removeEventListener('keydown',keys);removeEventListener('resize',onResize);G=null;root&&root.remove();root=null}}
function onResize(){if(G)layout()}
window.TDG={start,rx};
})();
