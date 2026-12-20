(function(){
const Y=window.CYW,A=()=>window.CYA,{TS,T,CH,CARS,INK}=Y;
const CSS=`.cyg{position:absolute;inset:0;overflow:hidden;background:#0d1b2a;color:#f4f1ea;font:600 14px/1.35 system-ui,-apple-system,"Segoe UI",sans-serif;user-select:none;-webkit-user-select:none;touch-action:none}
.cyg canvas.v{position:absolute;inset:0;width:100%;height:100%}
.cyg .pn{background:rgba(14,16,26,.86);border:1px solid rgba(255,255,255,.12);border-radius:14px;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
.cyg .hud{position:absolute;right:64px;top:12px;display:flex;flex-direction:column;align-items:flex-end;gap:4px;pointer-events:none;text-shadow:0 2px 0 #000,0 0 6px rgba(0,0,0,.6)}
.cyg .clock{font:800 15px system-ui;color:#fff;opacity:.9}
.cyg .cash{font:900 italic 30px/1 system-ui;color:#7dff9a;letter-spacing:.5px;-webkit-text-stroke:1.5px #0a2a12}
.cyg .cash.up{animation:cyup .5s}@keyframes cyup{30%{transform:scale(1.18);color:#fff}}
.cyg .stars{display:flex;gap:3px;font-size:24px;line-height:1}.cyg .stars i{font-style:normal;color:rgba(255,255,255,.22)}.cyg .stars i.on{color:#ffd23f}.cyg .stars.flash i.on{animation:cyfl .6s infinite}@keyframes cyfl{50%{opacity:.25}}
.cyg .hp{width:150px;height:9px;border-radius:5px;background:rgba(0,0,0,.55);border:1.5px solid rgba(0,0,0,.8);overflow:hidden}.cyg .hp i{display:block;height:100%;background:linear-gradient(90deg,#ff5d5d,#ff9a5d)}
.cyg .weap{display:flex;align-items:center;gap:6px;font:800 13px system-ui;color:#fff}
.cyg .radar{position:absolute;left:14px;bottom:14px;width:190px;height:190px;border-radius:50%;border:3px solid rgba(0,0,0,.75);box-shadow:0 0 0 2px rgba(255,255,255,.18),0 8px 20px rgba(0,0,0,.45);overflow:hidden;background:#0d1b2a}
.cyg .radar canvas{width:100%;height:100%}
.cyg .obj{position:absolute;left:50%;top:12px;transform:translateX(-50%);max-width:min(560px,70%);padding:8px 16px;text-align:center;font:700 15px/1.35 system-ui;pointer-events:none}
.cyg .obj b{color:#ffd23f}.cyg .obj .bar{height:6px;border-radius:3px;background:rgba(255,255,255,.15);margin-top:6px;overflow:hidden}.cyg .obj .bar i{display:block;height:100%;background:#ffd23f}
.cyg .prompt{position:absolute;left:50%;bottom:22px;transform:translateX(-50%);padding:8px 16px;font:700 14px system-ui;cursor:pointer;white-space:nowrap}
.cyg .prompt kbd{display:inline-block;min-width:18px;text-align:center;padding:1px 6px;margin-right:8px;border-radius:5px;background:#ffd23f;color:#1a1a1a;font:900 12px system-ui}
.cyg .big{position:absolute;left:0;right:0;top:34%;text-align:center;pointer-events:none;opacity:0;transition:opacity .35s}
.cyg .big.on{opacity:1}.cyg .big h1{margin:0;font:900 italic clamp(40px,8vw,92px)/1 system-ui;letter-spacing:1px;-webkit-text-stroke:3px #000;text-shadow:0 6px 0 rgba(0,0,0,.5)}
.cyg .big p{margin:10px 0 0;font:800 clamp(16px,2.4vw,26px) system-ui;text-shadow:0 2px 0 #000}
.cyg .toast{position:absolute;left:50%;top:70px;transform:translateX(-50%);padding:8px 14px;border-radius:10px;background:rgba(0,0,0,.8);font-size:14px;opacity:0;transition:opacity .2s;pointer-events:none;z-index:30;text-align:center;max-width:80%}
.cyg .toast.on{opacity:1}
.cyg .radio{position:absolute;left:50%;top:84px;transform:translateX(-50%);text-align:center;pointer-events:none;opacity:0;transition:opacity .3s;text-shadow:0 2px 0 #000}.cyg .radio.on{opacity:1}.cyg .radio b{display:block;font:900 italic 26px system-ui;color:#ff7ad9}.cyg .radio span{font:700 13px system-ui;color:#cfe}
.cyg .chat{position:absolute;left:220px;bottom:14px;width:min(320px,calc(100% - 240px));display:flex;flex-direction:column;gap:4px;pointer-events:none}
.cyg .log{display:flex;flex-direction:column;gap:2px;font-size:13px;text-shadow:0 1px 2px #000}.cyg .log b{color:#ffd23f}.cyg .log .sys{color:#9fe0ff}
.cyg .chat input{pointer-events:auto;font:inherit;color:#fff;background:rgba(0,0,0,.55);border:1px solid rgba(255,255,255,.2);border-radius:9px;padding:7px 10px;outline:none;display:none}.cyg .chat.typing input{display:block}
.cyg .tbtn{position:absolute;right:14px;top:auto;bottom:14px;display:flex;gap:8px}
.cyg .btn{font:800 13px system-ui;color:#1a1a1a;background:#ffd23f;border:0;border-radius:10px;padding:9px 14px;cursor:pointer}.cyg .btn.alt{background:rgba(255,255,255,.12);color:#fff}.cyg .btn:disabled{opacity:.4;cursor:default}
.cyg .btn:focus-visible,.cyg .tab:focus-visible{outline:2px solid #fff;outline-offset:2px}
.cyg .mod{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(5,6,12,.6);z-index:40}
.cyg .phone{width:min(720px,94%);height:min(560px,90%);display:flex;flex-direction:column;overflow:hidden}
.cyg .phone .tabs{display:flex;gap:4px;padding:10px 10px 0;flex-wrap:wrap}.cyg .tab{border:0;background:rgba(255,255,255,.08);color:#ddd;font:800 13px system-ui;padding:8px 12px;border-radius:10px 10px 0 0;cursor:pointer}.cyg .tab.on{background:#ffd23f;color:#111}
.cyg .phone .body{flex:1;overflow:auto;padding:14px 16px;border-top:2px solid #ffd23f}
.cyg .phone h3{margin:0 0 8px;font:900 20px system-ui;color:#ffd23f}.cyg .phone .sub{color:#c9c3b4;font-size:13px;margin:0 0 10px}
.cyg .it{display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.08)}.cyg .it .nm{flex:1;min-width:0}.cyg .it .nm small{display:block;color:#aab;font-weight:600}
.cyg .mapc{width:100%;height:100%;display:block;cursor:crosshair;border-radius:10px;background:#0d1b2a}
.cyg .x{position:absolute;right:10px;top:8px;background:none;border:0;color:#fff;font:900 22px system-ui;cursor:pointer;padding:4px 8px}
.cyg .shop{width:min(460px,94%);max-height:88%;overflow:auto;padding:16px 18px;position:relative}
.cyg .shop h3{margin:0 0 4px;font:900 22px system-ui;color:#ffd23f}.cyg .shop .sub{color:#c9c3b4;font-size:13px;margin:0 0 10px}
.cyg .sw{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}.cyg .sw button{width:30px;height:30px;border-radius:8px;border:2px solid rgba(0,0,0,.6);cursor:pointer}
.cyg .touch{position:absolute;inset:0;pointer-events:none}.cyg .stick{position:absolute;left:22px;bottom:70px;width:150px;height:150px;border-radius:50%;background:rgba(255,255,255,.08);border:2px solid rgba(255,255,255,.2);pointer-events:auto}.cyg .stick i{position:absolute;left:50%;top:50%;width:62px;height:62px;margin:-31px;border-radius:50%;background:rgba(255,255,255,.3)}
.cyg .tb{position:absolute;width:62px;height:62px;border-radius:50%;background:rgba(0,0,0,.45);border:2px solid rgba(255,255,255,.3);color:#fff;font:900 12px system-ui;pointer-events:auto;display:flex;align-items:center;justify-content:center;text-align:center}
.cyg .tb.on{background:rgba(255,210,63,.6);color:#111}
.cyg.mob .radar{width:120px;height:120px;left:12px;right:auto;top:62px;bottom:auto}.cyg.mob .chat{display:none}.cyg.mob .prompt{bottom:300px;font-size:13px}.cyg.mob .radio{top:30%}.cyg.mob .radio b{font-size:22px}.cyg.mob .tbtn{bottom:auto;top:12px;left:12px;right:auto}.cyg.mob .hud{top:10px;right:58px}.cyg.mob .cash{font-size:24px}.cyg.mob .obj{top:190px;font-size:13px;max-width:70%;left:12px;transform:none}
.cyg .help{font-size:13px;line-height:1.6}.cyg .help kbd{display:inline-block;min-width:20px;text-align:center;padding:0 6px;border-radius:5px;background:#333;border:1px solid #555;font:800 12px system-ui}
@media (prefers-reduced-motion:reduce){.cyg .stars.flash i.on{animation:none}}`;
let api,root,cv,g,S=null,raf=0,keys={},touch=false,dpr=1,VW=0,VH=0,WORLD=null,lightC=null,lg=null;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const $=s=>root.querySelector(s);
const now=()=>performance.now()/1000;
const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,dist=(a,b,c,d)=>Math.hypot(a-c,b-d);
const angD=(a,b)=>{let d=b-a;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d};
const money=n=>'$'+Math.floor(n).toLocaleString();
const R=Math.random,pick=a=>a[(R()*a.length)|0];
const WEAP={fist:{n:'Fists',mel:1,dmg:34,cd:.42},bat:{n:'Bat',mel:1,dmg:60,cd:.55,icon:'club',price:150},pistol:{n:'Pistol',dmg:36,cd:.32,rng:620,spread:.03,icon:'sap',price:600,ammoP:60,ammo:36},smg:{n:'SMG',dmg:17,cd:.085,rng:560,spread:.07,icon:'smg',price:2500,ammoP:200,ammo:120},shotgun:{n:'Shotgun',dmg:16,cd:.95,rng:360,spread:.2,pellets:6,icon:'shotgun',price:1800,ammoP:24,ammo:16}};
const WORDER=['fist','bat','pistol','smg','shotgun'];
const SHOP_CARS=[['compact',3000],['bike',4500],['pickup',6000],['muscle',9500],['sports',16000],['super',65000]];
const EXPORT_POOL=['sedan','compact','muscle','sports','pickup','van','taxi','truck','super','bike'];
const VALUE={compact:900,sedan:1100,taxi:1000,van:1300,pickup:1500,muscle:2400,sports:3500,truck:2000,super:9000,bike:1600,police:2500,swat:4000};
const PEDLOOK=['#4fb3ff','#ff8fa3','#3ddc97','#ffd166','#b388ff','#ff8a3d','#7fe3dc','#e85d4a','#c9cdd6','#f4b6a0'],PEDHAT=['none','none','none','cap','beanie','straw','phones','band','tophat'];
const HEAT=[0,.6,2.2,4.6,8,12];
let uid=1;
function blankProg(){return{cash:500,garage:[],props:[],gems:[],stunts:[],weap:{fist:1},ammo:{},stats:{heists:0,races:0,exports:0,fares:0},heistAt:{},hasX:0}}
function start(box,a){api=a;touch=matchMedia('(pointer:coarse)').matches;
  if(!document.getElementById('cy-css')){const s=el('style');s.id='cy-css';s.textContent=CSS;document.head.append(s)}
  root=el('div','cyg'+(touch?' mob':''));box.append(root);cv=el('canvas','v');root.append(cv);g=cv.getContext('2d',{alpha:false});
  root.insertAdjacentHTML('beforeend','<div class="hud"><div class="clock"></div><div class="cash">$0</div><div class="stars"><i>★</i><i>★</i><i>★</i><i>★</i><i>★</i></div><div class="hp"><i></i></div><div class="weap"></div></div><div class="radar"><canvas></canvas></div><div class="obj pn" hidden></div><div class="prompt pn" hidden></div><div class="big"><h1></h1><p></p></div><div class="radio"><b></b><span></span></div><div class="toast"></div><div class="chat"><div class="log"></div><input maxlength="120" placeholder="Say something" aria-label="Chat message"></div><div class="tbtn"><button class="btn alt" data-k="phone">Phone (P)</button><button class="btn alt" data-k="help">?</button></div>');
  if(!WORLD)WORLD=Y.gen(20261);lightC=document.createElement('canvas');lg=lightC.getContext('2d');
  S={W:WORLD,t:0,clock:16*60,cash:0,prog:blankProg(),me:{x:WORLD.home.x,y:WORLD.home.y+TS*1.4,a:Math.PI/2,hp:100,car:null,mvT:0,swing:0,wpn:'fist',cd:0,down:0,id:'me'},cars:[],peds:[],fx:[],txt:[],skids:[],bul:[],others:new Map(),
    heat:0,wanted:0,seenT:0,lostT:0,bustT:0,dead:0,job:null,way:null,route:null,routeT:0,chunks:new Map(),bspr:new Map(),cspr:new Map(),pspr:null,cam:{x:0,y:0,z:1,sh:0},heli:null,exportList:[],exportT:0,incT:0,saveT:0,dirty:false,sendT:0,id:null,room:0,aimX:null,aimY:null,lastFix:0,radioT:0,promptK:null,mod:null};
  S.cam.x=S.me.x;S.cam.y=S.me.y;rollExport();
  const kd=e=>{if(!root)return;const tag=document.activeElement&&document.activeElement.tagName;if(tag==='INPUT'){if(e.key==='Escape')document.activeElement.blur();return}const k=e.key.toLowerCase();
    if(S.mod){if(k==='escape'||k==='p'){closeMod();e.preventDefault()}return}
    if(['arrowup','arrowdown','arrowleft','arrowright',' ','tab'].includes(k))e.preventDefault();keys[k]=true;A().init();
    if(k==='f'||k==='enter'&&!touch){if(k==='enter'){openChat();return}toggleCar()}else if(k==='e')interact();else if(k==='p'||k==='escape')phone();else if(k==='h')honk();else if(k==='r'&&S.me.car)radioNext();else if(k==='q')cycleWeapon();else if(k==='m')phone('map');else if(k==='t')openChat();else if(/^[1-5]$/.test(k))selWeapon(WORDER[+k-1]);else if(k==='j')taxiToggle()};
  const ku=e=>{keys[e.key.toLowerCase()]=false};
  const mm=e=>{const r=cv.getBoundingClientRect();S.aimX=(e.clientX-r.left);S.aimY=(e.clientY-r.top);S.mouseT=now()};
  const md=e=>{if(e.pointerType==='touch')return;A().init();if(e.button===0){keys.mouse=true;mm(e)}};const mu=e=>{if(e.button===0)keys.mouse=false};
  addEventListener('keydown',kd);addEventListener('keyup',ku);cv.addEventListener('pointermove',mm);cv.addEventListener('pointerdown',md);addEventListener('pointerup',mu);
  const resize=()=>{const r=root.getBoundingClientRect();dpr=Math.min(touch?1.5:2,devicePixelRatio||1);VW=Math.max(1,r.width);VH=Math.max(1,r.height);cv.width=Math.round(VW*dpr);cv.height=Math.round(VH*dpr);lightC.width=Math.ceil(VW/2);lightC.height=Math.ceil(VH/2);const rc=$('.radar canvas');rc.width=rc.height=Math.round((touch?120:190)*dpr)};
  addEventListener('resize',resize);resize();
  $('.tbtn').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;A().init();if(b.dataset.k==='phone')phone();else phone('help')});
  const ci=$('.chat input');ci.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'){const v=ci.value.trim();if(v&&api.online())api.send({t:'cy.say',text:v});ci.value='';ci.blur()}else if(e.key==='Escape')ci.blur()});ci.addEventListener('blur',()=>$('.chat').classList.remove('typing'));
  if(touch)buildTouch();
  const ld=src=>new Promise(ok=>{const k=src.split('/')[1];if(document.querySelector('script[data-wd="'+k+'"]'))return ok();const sc=document.createElement('script');sc.src='/'+src+'?v=7';sc.dataset.wd=k;sc.onload=ok;sc.onerror=ok;document.head.append(sc)});
  if(!window.WART)(window.WGEN?Promise.resolve():ld('wild/gen.js')).then(()=>ld('wild/art.js'));
  if(api.online())api.send(Object.assign({t:'cy.join'},myLook()));else{S.prog=loadLocal();S.cash=S.prog.cash;toast('Playing offline. Progress saves on this device.')}
  S.cash=S.prog.cash;spawnInitial();
  S.look=myLook();
  raf=requestAnimationFrame(frame);big('NEON COAST','Steal a ride. Build an empire. Press P for your phone.',3.5,'#ff7ad9');
  return()=>{try{if(api.online())api.send({t:'cy.leave'})}catch(e){}save(true);cancelAnimationFrame(raf);A().stop();removeEventListener('keydown',kd);removeEventListener('keyup',ku);removeEventListener('pointerup',mu);removeEventListener('resize',resize);if(root)root.remove();root=null;S=null;keys={}}}
function myLook(){let lk={col:'#4fb3ff',hat:'cap'};try{const v=JSON.parse(localStorage.getItem('wdlook')||'null');if(v&&v.col)lk={col:v.col,hat:v.hat||'none'}}catch(e){}return lk}
function loadLocal(){try{const p=JSON.parse(localStorage.getItem('cyprog')||'null');if(p&&typeof p.cash==='number')return Object.assign(blankProg(),p)}catch(e){}return blankProg()}
function save(force){if(!S)return;S.prog.cash=Math.floor(S.cash);if(!force&&!S.dirty)return;S.dirty=false;try{localStorage.setItem('cyprog',JSON.stringify(S.prog))}catch(e){}if(api.online()&&api.name&&api.name())api.send({t:'cy.save',p:S.prog})}
function toast(t){if(!root)return;const e=$('.toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),2600)}
function big(h,p,dur,col){if(!root)return;const b=$('.big');b.querySelector('h1').textContent=h;b.querySelector('h1').style.color=col||'#ffd23f';b.querySelector('p').textContent=p||'';b.classList.add('on');clearTimeout(b._t);b._t=setTimeout(()=>b.classList.remove('on'),(dur||2.5)*1000)}
function line(parts,cls){if(!root)return;const L=$('.log');const d=el('div',cls||'');for(const p of parts)d.append(typeof p==='string'?document.createTextNode(p):p);L.append(d);while(L.children.length>6)L.firstChild.remove();setTimeout(()=>{d.style.transition='opacity .6s';d.style.opacity=0},12000)}
function openChat(){if(touch||!api.online())return;$('.chat').classList.add('typing');const i=$('.chat input');i.focus()}
function addCash(n,why,x,y){S.cash=Math.max(0,S.cash+n);S.dirty=true;const c=$('.cash');c.classList.remove('up');void c.offsetWidth;if(n>0){c.classList.add('up');A().chime()}if(x!=null)floatText((n>0?'+':'')+money(n),x,y,n>0?'#7dff9a':'#ff6b6b')}
function floatText(t,x,y,col){S.txt.push({t,x,y,col:col||'#fff',life:1.6})}
const walkT=v=>v===T.SW||v===T.PZ||v===T.SA||v===T.GR||v===T.DK||v===T.PK||v===T.PD;
const solid=(x,y)=>Y.solidAt(S.W,x,y);
const tAt=(x,y)=>Y.tileAt(S.W,x,y);
function rndColor(){return pick(Y.CAR_COLS)}
function newCar(k,x,y,a,o){const D=CARS[k];const c=Object.assign({id:uid++,k,col:rndColor(),x,y,a,vx:0,vy:0,w:0,hp:D.hp,mhp:D.hp,drv:null,ai:null,park:false,air:0,z:0,nos:0,up:{eng:0,tire:0,arm:0},siren:false,burn:0,dead:0,steer:0,thr:0,stuck:0},o||{});c.mhp=D.hp*(1+.35*(c.up.arm||0));if(o&&o.hp==null)c.hp=c.mhp;else if(!o)c.hp=c.mhp;S.cars.push(c);return c}
function newPed(x,y,o){const p=Object.assign({id:uid++,x,y,a:R()*6.28,look:{col:pick(PEDLOOK),hat:pick(PEDHAT)},hp:100,st:'walk',dir:(R()*4)|0,spd:70+R()*40,t:R()*10,down:0,flee:0,seed:(R()*999)|0,cop:false,cd:0,tx:null,ty:null,off:(R()-.5)*30},o||{});S.peds.push(p);return p}
function spawnInitial(){const W=S.W;const h=W.home;const c=newCar('sedan',h.x,h.y,0,{col:'#ff7ad9'});c.park=true;for(let i=0;i<14;i++)spawnTraffic(true);for(let i=0;i<26;i++)spawnPed(true);spawnParked()}
function spawnTraffic(near,kind,opt){const W=S.W,cx=S.cam.x,cy=S.cam.y;for(let tries=0;tries<30;tries++){const horiz=R()<.5,i=(R()*(Y.NB+1))|0;let x,y,dir;const L=(R()*(Y.SPAN))|0;
    if(horiz){const ry=Y.roadY(i);dir=R()<.5?0:2;y=(ry+(dir===0?1.5:.5))*TS;x=(Y.MW+L+.5)*TS;if(Y.isRoadCol(Y.MW+L))continue}else{const rx=Y.roadX(i);dir=R()<.5?1:3;x=(rx+(dir===1?.5:1.5))*TS;y=(Y.MN+L+.5)*TS;if(Y.isRoadRow(Y.MN+L))continue}
    const d=dist(x,y,cx,cy);if(near?d>1700:(d<1000||d>1800))continue;if(!near&&inView(x,y,120))continue;if(S.cars.some(c=>dist(c.x,c.y,x,y)<140))continue;
    const k=kind||pick(['sedan','sedan','sedan','compact','compact','taxi','van','pickup','pickup','muscle','sports','truck','bike','compact']);
    const c=newCar(k,x,y,dir*Math.PI/2,{drv:'ai',ai:{dir,wp:[],tsp:200+R()*90,wait:0,mode:'lane'}});if(k==='taxi')c.col='#f2c230';c.pedLook={col:pick(PEDLOOK),hat:pick(PEDHAT)};if(opt)Object.assign(c,opt);c.vx=Math.cos(c.a)*c.ai.tsp*.6;c.vy=Math.sin(c.a)*c.ai.tsp*.6;return c}return null}
function spawnParked(){const W=S.W;let n=S.cars.filter(c=>c.park&&!c.own&&dist(c.x,c.y,S.me.x,S.me.y)<1600).length;for(let tries=0;tries<40&&n<6;tries++){const x=S.me.x+(R()-.5)*2600,y=S.me.y+(R()-.5)*2600;const tx=Math.floor(x/TS),ty=Math.floor(y/TS);if(W.get(tx,ty)!==T.PK)continue;if(inView((tx+.5)*TS,(ty+.5)*TS,80)&&S.t>1)continue;
  const cx=(tx+.5)*TS,cy=(ty+.5)*TS;if(S.cars.some(c=>dist(c.x,c.y,cx,cy)<110))continue;if(W.pads.some(p=>dist(p.x,p.y,cx,cy)<TS*1.3))continue;newCar(pick(['sedan','compact','muscle','sports','pickup','van','sedan','compact']),cx,cy,R()<.5?Math.PI/2:-Math.PI/2,{park:true});n++}}
function spawnPed(near){const W=S.W;for(let tries=0;tries<40;tries++){const x=S.cam.x+(R()-.5)*3000,y=S.cam.y+(R()-.5)*2400;const tx=Math.floor(x/TS),ty=Math.floor(y/TS),v=W.get(tx,ty);if(v!==T.SW&&v!==T.PZ&&v!==T.SA)continue;const px=(tx+.5)*TS,py=(ty+.5)*TS;const d=dist(px,py,S.cam.x,S.cam.y);if(near?d>1500:(d<800||d>1600))continue;if(!near&&inView(px,py,60))continue;return newPed(px,py)}return null}
function inView(x,y,m){const z=S.cam.z,hw=VW/2/z+m,hh=VH/2/z+m;return Math.abs(x-S.cam.x)<hw&&Math.abs(y-S.cam.y)<hh}
function carPts(c,x,y,a,shrink){const D=CARS[c.k],L=D.L/2-(shrink||2),Wd=D.W/2-(shrink||2),ca=Math.cos(a),sa=Math.sin(a);const pts=[];for(const[u,v]of[[L,Wd],[L,-Wd],[-L,Wd],[-L,-Wd],[L,0],[-L,0],[0,Wd],[0,-Wd]])pts.push([x+u*ca-v*sa,y+u*sa+v*ca]);return pts}
function carHits(c,x,y,a){if(x<40||y<40||x>Y.PW-40||y>Y.PH-40)return true;for(const[px,py]of carPts(c,x,y,a))if(solid(px,py))return true;return false}
function inCar(c,px,py,pad){const D=CARS[c.k],dx=px-c.x,dy=py-c.y,ca=Math.cos(c.a),sa=Math.sin(c.a);const u=dx*ca+dy*sa,v=-dx*sa+dy*ca;return Math.abs(u)<D.L/2+(pad||0)&&Math.abs(v)<D.W/2+(pad||0)}
function damageCar(c,n,by){if(c.dead)return;const arm=1+.35*(c.up&&c.up.arm||0);c.hp-=n/ (c.k==='swat'?1.4:1)/Math.max(1,arm*.85);if(c.hp<=0){c.hp=0;explode(c,by)}}
function explode(c,by){c.dead=now();c.burn=0;c.vx*=.3;c.vy*=.3;A().boom();shake(18);for(let i=0;i<40;i++)S.fx.push({k:i<22?'fire':'smoke',x:c.x,y:c.y,vx:(R()-.5)*340,vy:(R()-.5)*340,life:.6+R()*1.2,s:14+R()*26});
  S.fx.push({k:'ring',x:c.x,y:c.y,life:.5,s:10});
  for(const p of S.peds)if(dist(p.x,p.y,c.x,c.y)<170)knock(p,c.x,c.y,320,by==='me');for(const o of S.cars)if(o!==c&&!o.dead&&dist(o.x,o.y,c.x,c.y)<170){damageCar(o,30,by);const d=Math.max(20,dist(o.x,o.y,c.x,c.y));o.vx+=(o.x-c.x)/d*260;o.vy+=(o.y-c.y)/d*260}
  if(S.me.car===c){exitCar(true);hurt(70)}else if(!S.me.car&&dist(S.me.x,S.me.y,c.x,c.y)<170)hurt(45);
  if(by==='me')crime(c.drv==='cop'||c.k==='police'?3:1.2,c.x,c.y);if(c.drv==='ai'&&c.pedLook){const p=newPed(c.x+30,c.y+30,{look:c.pedLook});knock(p,c.x,c.y,200,false)}c.drv=c.drv==='me'?null:c.drv==='cop'?'deadcop':null}
function knock(p,fx,fy,force,byMe,ko){if(p.st==='down'){p.down=Math.max(p.down,ko?9:4);return}const d=Math.max(10,dist(p.x,p.y,fx,fy));p.vx=(p.x-fx)/d*force;p.vy=(p.y-fy)/d*force;p.st='down';p.down=ko?9:3.5+R()*1.5;p.spin=R()<.5?-1:1;
  floatText(pick(['Ow!','Hey!','Whoa!','@#!','Not cool!']),p.x,p.y-60,'#fff');if(byMe)crime(p.cop?2.4:.9,p.x,p.y);for(const q of S.peds)if(q!==p&&!q.cop&&dist(q.x,q.y,p.x,p.y)<380&&q.st!=='down')scare(q,p.x,p.y)}
function scare(q,x,y){q.st='flee';q.flee=3+R()*3;q.fx=x;q.fy=y}
function hurt(n){if(S.dead)return;const m=S.me;m.hp-=n;S.hurtT=now();if(m.hp<=0){m.hp=0;wasted()}}
function crime(n,x,y){const cops=S.peds.filter(p=>p.cop&&p.st!=='down').concat(S.cars.filter(c=>c.drv==='cop'));const near=cops.some(o=>dist(o.x,o.y,x,y)<800&&los(o.x,o.y,x,y));
  const w=near?n:n*.55;S.heat=Math.min(15,S.heat+w);if(near)S.seenT=now();updateWanted()}
function updateWanted(){let w=0;for(let i=1;i<=5;i++)if(S.heat>=HEAT[i])w=i;if(w>S.wanted){S.wanted=w;S.seenT=now();if(w>=1)A().sting()}else S.wanted=Math.max(w,S.wanted)}
function los(x0,y0,x1,y1){const d=dist(x0,y0,x1,y1),n=Math.ceil(d/40);for(let i=1;i<n;i++){const u=i/n;if(tAt(x0+(x1-x0)*u,y0+(y1-y0)*u)===T.BD)return false}return true}
function shake(n){S.cam.sh=Math.max(S.cam.sh,n)}
function toggleCar(){const m=S.me;if(S.dead||S.busting)return;if(m.car){if(Math.hypot(m.car.vx,m.car.vy)>320){toast('Slow down to get out');return}exitCar();return}
  let best=null,bd=1e9;for(const c of S.cars){if(c.dead||c.remote)continue;const d=dist(c.x,c.y,m.x,m.y);const D=CARS[c.k];if(d<D.L/2+50&&d<bd&&Math.hypot(c.vx,c.vy)<160){bd=d;best=c}}
  if(!best)return;enterCar(best)}
function enterCar(c){const m=S.me;if(c.drv==='ai'||c.drv==='cop'||c.drv==='racer'){const p=newPed(c.x+Math.cos(c.a+Math.PI/2)*50,c.y+Math.sin(c.a+Math.PI/2)*50,c.drv==='cop'?copOpts():{look:c.pedLook||{col:pick(PEDLOOK),hat:'none'}});if(c.drv!=='cop')scare(p,m.x,m.y);else{p.st='cop'}
    crime(c.drv==='cop'?3:1.1,c.x,c.y);floatText(c.drv==='cop'?'My car!':pick(['Hey! My car!','Carjacker!','Help!']),c.x,c.y-50,'#fff');if(c.racer){c.racer=null}}
  else if(c.park&&!c.own&&R()<.35){floatText('Alarm!',c.x,c.y-40);crime(.5,c.x,c.y);c.alarm=6}
  if(c.drv==='cop'){c.siren=false}c.drv='me';c.ai=null;c.park=false;m.car=c;A().init();if(!S.radioT){S.radioT=1;radioShow(A().station(S.radioSt||0))}else radioShow(null)}
function exitCar(force){const m=S.me,c=m.car;if(!c)return;m.car=null;c.drv=null;c.thr=0;c.steer=0;const sides=[Math.PI/2,-Math.PI/2,Math.PI,0];for(const s of sides){const D=CARS[c.k];const ox=c.x+Math.cos(c.a+s)*(s===0||s===Math.PI?D.L/2+26:D.W/2+26),oy=c.y+Math.sin(c.a+s)*(s===0||s===Math.PI?D.L/2+26:D.W/2+26);if(!solid(ox,oy)){m.x=ox;m.y=oy;break}}
  if(force){m.down=1.2}}
function honk(){if(S.me.car){A().horn();for(const p of S.peds)if(dist(p.x,p.y,S.me.x,S.me.y)<260&&!p.cop&&p.st==='walk'&&R()<.6)scare(p,S.me.x,S.me.y)}else if(touch)attack()}
function radioNext(){S.radioSt=(A().cur()+1)%A().STATIONS.length;radioShow(A().station(S.radioSt))}
function radioShow(st){if(!st){st=A().STATIONS[A().cur()]}const r=$('.radio');r.querySelector('b').textContent=st.n;r.querySelector('span').textContent=st.sub||'';r.classList.add('on');clearTimeout(r._t);r._t=setTimeout(()=>r.classList.remove('on'),2200)}
function cycleWeapon(){const own=WORDER.filter(w=>S.prog.weap[w]);const i=own.indexOf(S.me.wpn);selWeapon(own[(i+1)%own.length])}
function selWeapon(w){if(!w||!S.prog.weap[w]){if(w)toast('Buy the '+WEAP[w].n.toLowerCase()+' at Coast Arms');return}S.me.wpn=w;hudWeap()}
function copOpts(){return{cop:true,look:{col:'#24407a',hat:'cap'},spd:150,hp:120,st:'cop',held:null}}
function frame(ts){raf=requestAnimationFrame(frame);if(!S)return;const t=ts/1000,dt=Math.min(.05,Math.max(0,t-(S.lastT||t)));S.lastT=t;S.t+=dt;
  S.clock=(S.clock+dt*1)%1440;
  try{update(dt)}catch(e){console.error('city',e)}render();if(ts-(S.hudT||0)>200){S.hudT=ts;hud()}}
function input(){const m=S.me;let mx=0,my=0;const typing=document.activeElement&&document.activeElement.tagName==='INPUT';if(!typing&&!S.mod){if(keys.w||keys.arrowup)my-=1;if(keys.s||keys.arrowdown)my+=1;if(keys.a||keys.arrowleft)mx-=1;if(keys.d||keys.arrowright)mx+=1}
  if(S.stick&&(S.stick.x||S.stick.y)){mx=S.stick.x;my=S.stick.y}return{mx,my,hb:!!(keys[' ']&&m.car)||!!S.tHb,nos:!!(keys.shift&&m.car)||!!S.tNos,run:!!keys.shift||(S.stick&&Math.hypot(S.stick.x,S.stick.y)>.85),fire:(!m.car&&(keys.mouse||keys[' ']))||!!S.tFire}}
function update(dt){const m=S.me,I=input();S.ctrl=I;
  if(S.dead){S.dead-=dt;if(S.dead<=0)respawn();}
  if(m.car&&!S.dead){const c=m.car;if(touch){const len=Math.hypot(I.mx,I.my);if(len>.2){const want=Math.atan2(I.my,I.mx),fwd=Math.cos(angD(c.a,want));const sp=c.vx*Math.cos(c.a)+c.vy*Math.sin(c.a);c.thr=fwd>-.35||sp>80?Math.min(1,len*1.2):-1;c.steer=cl(angD(c.a,want)*(sp<-20?-2:2),-1,1)*(Math.abs(angD(c.a,want))>2.4&&sp<60?-1:1)}else{c.thr=0;c.steer=0}}
    else{c.thr=-I.my;c.steer=I.mx}c.hb=I.hb;c.nosOn=I.nos;m.x=c.x;m.y=c.y}
  else if(!S.dead&&!S.busting){if(m.down>0){m.down-=dt}else{const len=Math.hypot(I.mx,I.my);if(len>.1){const sp=(I.run?330:220)*Math.min(1,len)*dt;const ux=I.mx/len,uy=I.my/len;moveWalker(m,ux*sp,uy*sp,15);m.mvT=now();if(!aimRecent())m.a=Math.atan2(uy,ux)}}
    if(aimRecent()){const wx=S.cam.x+(S.aimX-VW/2)/S.cam.z,wy=S.cam.y+(S.aimY-VH/2)/S.cam.z;m.a=Math.atan2(wy-(m.y-30),wx-m.x)}
    m.cd-=dt;m.swing=Math.max(0,m.swing-dt*3);if(I.fire&&m.cd<=0)attack();pushOutOfCars(m)}
  for(const c of S.cars)stepCar(c,dt);collideCars(dt);
  updatePeds(dt);updateTraffic(dt);updatePolice(dt);updateBullets(dt);updateFx(dt);updateJob(dt);updatePickups(dt);updateEconomy(dt);updateCam(dt);lerpOthers(dt);netSend(dt);
  const near=S.cars.filter(c=>c.siren&&!c.dead).reduce((a,c)=>Math.max(a,1-dist(c.x,c.y,m.x,m.y)/1400),0);const c=m.car;const sp=c?Math.hypot(c.vx,c.vy):0;
  A().update({inCar:!!c,speed:sp,thr:c?c.thr:0,slip:c?Math.abs(-c.vx*Math.sin(c.a)+c.vy*Math.cos(c.a)):0,siren:near,dead:!!S.dead});
  if((S.saveT+=dt)>12){S.saveT=0;save()}}
function moveWalker(p,dx,dy,r){const ok=(x,y)=>!solid(x-r,y)&&!solid(x+r,y)&&!solid(x,y-r*.6)&&!solid(x,y+r*.4)&&x>40&&y>40&&x<Y.PW-40&&y<Y.PH-40;if(ok(p.x+dx,p.y))p.x+=dx;if(ok(p.x,p.y+dy))p.y+=dy}
function pushOutOfCars(p){for(const c of S.cars){if(c.dead&&now()-c.dead>8)continue;const D=CARS[c.k],dx=p.x-c.x,dy=p.y-c.y,ca=Math.cos(c.a),sa=Math.sin(c.a);let u=dx*ca+dy*sa,v=-dx*sa+dy*ca;const hu=D.L/2+12,hv=D.W/2+12;if(Math.abs(u)<hu&&Math.abs(v)<hv){if(hu-Math.abs(u)<hv-Math.abs(v))u=Math.sign(u||1)*hu;else v=Math.sign(v||1)*hv;const nx=c.x+u*ca-v*sa,ny=c.y+u*sa+v*ca;if(!solid(nx,ny)){p.x=nx;p.y=ny}}}}
function stepCar(c,dt){const D=CARS[c.k];if(c.alarm>0){c.alarm-=dt;if(((c.alarm*3)|0)%2&&R()<.05)A().horn()}
  if(c.dead){c.vx*=Math.pow(.2,dt);c.vy*=Math.pow(.2,dt);c.x+=c.vx*dt;c.y+=c.vy*dt;if(R()<dt*8)S.fx.push({k:'smoke',x:c.x+(R()-.5)*30,y:c.y+(R()-.5)*20,vx:(R()-.5)*20,vy:-30,life:1.6,s:16+R()*14});return}
  if(c.remote)return;
  const up=c.up||{},spdM=1+.09*(up.eng||0),accM=1+.12*(up.eng||0),gripM=1+.12*(up.tire||0);const ca=Math.cos(c.a),sa=Math.sin(c.a);let vf=c.vx*ca+c.vy*sa,vl=-c.vx*sa+c.vy*ca;
  const drivenBy=c.drv;let thr=c.thr||0,steer=c.steer||0,hb=c.hb;if(!drivenBy||drivenBy==='deadcop'){thr=0;steer=0;hb=false}
  const nos=c.nosOn&&c.nos>0&&thr>0;if(nos){c.nos=Math.max(0,c.nos-dt);if(R()<.6)S.fx.push({k:'flame',x:c.x-ca*D.L/2,y:c.y-sa*D.L/2,vx:-ca*200+(R()-.5)*40,vy:-sa*200+(R()-.5)*40,life:.25,s:10})}
  const top=D.spd*spdM*(nos?1.35:1),acc=D.acc*accM*(nos?1.7:1);
  if(c.air>0){c.air-=dt;c.z=Math.max(0,Math.sin(Math.PI*(1-c.air/c.air0))*c.air0*60);if(c.air<=0){c.z=0;land(c)}}
  else{if(thr>0){vf+=(vf<-5?acc*2.6:acc)*thr*dt}else if(thr<0){if(vf>15)vf-=acc*2.4*(-thr)*dt;else vf=Math.max(-top*.38,vf-acc*.65*(-thr)*dt)}else vf-=vf*Math.min(1,.45*dt);
    vf-=Math.sign(vf)*acc/(top*top)*vf*vf*dt;if(hb)vf-=vf*Math.min(1,1.6*dt);
    const grip=D.grip*gripM*(hb?.16:1)*(c.dead?.2:1);vl*=Math.exp(-grip*dt);
    const sf=cl(Math.abs(vf)/130,0,1)*(1-.42*cl(Math.abs(vf)/top,0,1));c.w=steer*2.7*sf*Math.sign(vf||1)*(hb?1.45:1)*(c.k==='bike'?1.2:1);c.a+=c.w*dt}
  c.vx=ca*vf-sa*vl;c.vy=sa*vf+ca*vl;const speed=Math.hypot(c.vx,c.vy);
  const slip=Math.abs(vl);if(c.air<=0&&(slip>90||hb&&speed>120)&&R()<.9)skid(c);
  const nx=c.x+c.vx*dt,ny=c.y+c.vy*dt;let hit=0;
  if(!carHits(c,nx,c.y,c.a))c.x=nx;else{hit=Math.max(hit,Math.abs(c.vx));c.vx*=-.32;c.vy*=.85}
  if(!carHits(c,c.x,ny,c.a))c.y=ny;else{hit=Math.max(hit,Math.abs(c.vy));c.vy*=-.32;c.vx*=.85}
  if(carHits(c,c.x,c.y,c.a)){const a0=c.a-c.w*dt;if(!carHits(c,c.x,c.y,a0))c.a=a0;else{for(const[ox,oy]of[[8,0],[-8,0],[0,8],[0,-8],[16,0],[-16,0],[0,16],[0,-16]])if(!carHits(c,c.x+ox,c.y+oy,c.a)){c.x+=ox;c.y+=oy;break}}c.w=0}
  if(hit>140){damageCar(c,(hit-120)*.09,c.drv);if(c.drv==='me'){shake(Math.min(14,hit/45));A().hit(hit/500)}for(let i=0;i<5;i++)S.fx.push({k:'spark',x:c.x+ca*D.L/2,y:c.y+sa*D.L/2,vx:(R()-.5)*260,vy:(R()-.5)*260,life:.35,s:3})}
  if(c.hp<c.mhp*.4&&R()<dt*(c.hp<c.mhp*.2?18:6))S.fx.push({k:c.hp<c.mhp*.15?'fire':'smoke',x:c.x+ca*D.L*.35,y:c.y+sa*D.L*.35,vx:(R()-.5)*30,vy:-40,life:1.2,s:10+R()*10});
  if(c.hp<c.mhp*.15&&!c.dead){c.burn+=dt;if(c.burn>6)damageCar(c,999,null)}
  if(c.air<=0&&speed>230)for(const R0 of S.W.ramps){if(Math.abs(c.x-R0.x)<R0.w/2&&Math.abs(c.y-R0.y)<R0.h/2){const along=R0.dir==='v'?Math.abs(c.vy):Math.abs(c.vx);if(along>230){c.air0=c.air=Math.min(1.6,along/560);c.airFrom=[c.x,c.y];c.rampId=S.W.ramps.indexOf(R0);if(c.drv==='me')A().hit(.3)}}}
  if(speed>70)for(const p of S.peds){if(p.st==='down'&&p.down>2)continue;if(c.air>0)continue;if(inCar(c,p.x,p.y,10)){knock(p,c.x-c.vx*.05,c.y-c.vy*.05,Math.min(520,speed*.9),c.drv==='me');damageCar(c,speed*.01,null);if(c.drv==='me')A().hit(.35)}}
  if(c.drv!=='me'&&speed>140&&!S.me.car&&!S.dead&&S.me.down<=0&&inCar(c,S.me.x,S.me.y,8)){S.me.down=1.4;hurt(Math.min(40,speed*.06));const d=Math.max(10,dist(S.me.x,S.me.y,c.x,c.y));moveWalker(S.me,(S.me.x-c.x)/d*40,(S.me.y-c.y)/d*40,15);A().hit(.6)}}
function land(c){const D=CARS[c.k];if(carHits(c,c.x,c.y,c.a)){c.vx*=-.3;c.vy*=-.3;damageCar(c,25,c.drv)}shake(8);A().hit(.5);if(c.drv==='me'&&c.airFrom){const len=dist(c.x,c.y,c.airFrom[0],c.airFrom[1]);if(len>260&&c.hp>0){const bonus=Math.round(len/10)*10;addCash(bonus,'stunt',c.x,c.y-60);const id=c.rampId;if(!S.prog.stunts.includes(id)){S.prog.stunts.push(id);S.dirty=true;addCash(1500,'unique',c.x,c.y-110);big('UNIQUE STUNT','+'+money(1500+bonus)+'  ('+S.prog.stunts.length+' of '+S.W.ramps.length+')',2.4,'#7fe3dc')}else big('STUNT BONUS','+'+money(bonus),1.6,'#7fe3dc')}}c.airFrom=null}
function skid(c){const D=CARS[c.k],ca=Math.cos(c.a),sa=Math.sin(c.a);for(const s of[-1,1]){const x=c.x-ca*D.L*.32-sa*s*D.W*.36,y=c.y-sa*D.L*.32+ca*s*D.W*.36;const k=c.id*2+(s>0?1:0);const last=c.sk&&c.sk[k];if(last&&dist(last[0],last[1],x,y)<30)S.skids.push([last[0],last[1],x,y,S.t]);c.sk=c.sk||{};c.sk[k]=[x,y]}if(S.skids.length>500)S.skids.splice(0,S.skids.length-500)}
function collideCars(dt){const L=S.cars.filter(c=>!c.removed&&dist(c.x,c.y,S.cam.x,S.cam.y)<2200);const rem=[...S.others.values()].filter(o=>o.car).map(o=>({x:o.rx,y:o.ry,a:o.ra,k:o.car.k,vx:0,vy:0,remote:true,id:'r'+o.id}));const all=L.concat(rem);
  for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const a=all[i],b=all[j];if(a.remote&&b.remote)continue;if((a.air||0)>0||(b.air||0)>0)continue;const Da=CARS[a.k],Db=CARS[b.k];if(Math.abs(a.x-b.x)>150||Math.abs(a.y-b.y)>150)continue;
    const ca=[[Math.cos(a.a),Math.sin(a.a)]],ra=Da.W/2,rb=Db.W/2;let best=null;
    for(const ua of[-1,0,1])for(const ub of[-1,0,1]){const ax=a.x+Math.cos(a.a)*ua*(Da.L/2-ra),ay=a.y+Math.sin(a.a)*ua*(Da.L/2-ra),bx=b.x+Math.cos(b.a)*ub*(Db.L/2-rb),by=b.y+Math.sin(b.a)*ub*(Db.L/2-rb);const d=dist(ax,ay,bx,by),pen=ra+rb-d;if(pen>0&&(!best||pen>best.pen))best={pen,nx:(bx-ax)/(d||1),ny:(by-ay)/(d||1)}}
    if(!best)continue;const ma=a.remote?99:CARS[a.k].m,mb=b.remote?99:CARS[b.k].m,tot=ma+mb;const pa=best.pen*mb/tot,pb=best.pen*ma/tot;
    if(!a.remote){const nx=a.x-best.nx*pa,ny=a.y-best.ny*pa;if(!carHits(a,nx,ny,a.a)){a.x=nx;a.y=ny}}if(!b.remote){const nx=b.x+best.nx*pb,ny=b.y+best.ny*pb;if(!carHits(b,nx,ny,b.a)){b.x=nx;b.y=ny}}
    const rv=(b.vx-a.vx)*best.nx+(b.vy-a.vy)*best.ny;if(rv<0){const J=-(1.35)*rv/(1/ma+1/mb);if(!a.remote){a.vx-=J/ma*best.nx;a.vy-=J/ma*best.ny}if(!b.remote){b.vx+=J/mb*best.nx;b.vy+=J/mb*best.ny}const imp=-rv;
      if(imp>90){if(!a.remote)damageCar(a,imp*.05,b.drv);if(!b.remote)damageCar(b,imp*.05,a.drv);if(a.drv==='me'||b.drv==='me'){shake(Math.min(12,imp/40));A().hit(imp/450);const o=a.drv==='me'?b:a;if(o.drv==='cop'||o.k==='police'&&o.drv)crime(1.4,o.x,o.y);else if(o.drv==='ai'&&imp>160)crime(.35,o.x,o.y)}
        for(let k=0;k<4;k++)S.fx.push({k:'spark',x:(a.x+b.x)/2,y:(a.y+b.y)/2,vx:(R()-.5)*300,vy:(R()-.5)*300,life:.3,s:3});if(a.drv==='ai'&&imp>60)a.ai&&(a.ai.angry=3);if(b.drv==='ai'&&imp>60)b.ai&&(b.ai.angry=3)}}}}
function nextLane(c){const ai=c.ai,d=ai.dir;const dx=[1,0,-1,0][d],dy=[0,1,0,-1][d];const B2=2/Y.BL+.02;let ix,iy;
  if(d===0||d===2){iy=cl(Math.round((c.y/TS-Y.MN-1)/Y.BL),0,Y.NB);const u=(c.x/TS-Y.MW)/Y.BL,f=Math.floor(u);ix=d===0?f+1:(u-f<B2?f-1:f)}
  else{ix=cl(Math.round((c.x/TS-Y.MW-1)/Y.BL),0,Y.NB);const v=(c.y/TS-Y.MN)/Y.BL,f=Math.floor(v);iy=d===1?f+1:(v-f<B2?f-1:f)}
  if(ix<0||ix>Y.NB||iy<0||iy>Y.NB){ai.dir=(d+2)%4;ai.wp=[];return}
  const cx=(Y.roadX(ix)+1)*TS,cy=(Y.roadY(iy)+1)*TS;const lane=(dd)=>[dd===0?0:dd===2?0:dd===1?-TS*.5:TS*.5,dd===0?TS*.5:dd===2?-TS*.5:0];
  const opts=[];const can=dd=>{const nx=ix+[1,0,-1,0][dd],ny=iy+[0,1,0,-1][dd];return nx>=0&&nx<=Y.NB&&ny>=0&&ny<=Y.NB};for(const dd of[d,(d+1)%4,(d+3)%4])if(can(dd))opts.push(dd);
  const nd=opts.length?(ai.force!=null&&opts.includes(ai.force)?ai.force:opts[R()<.55&&opts.includes(d)?opts.indexOf(d):(R()*opts.length)|0]):(d+2)%4;ai.force=null;
  const li=lane(d),lo=lane(nd);const entry=[cx-dx*TS*1.05+li[0],cy-dy*TS*1.05+li[1]];const ex=[cx+[1,0,-1,0][nd]*TS*1.1+lo[0],cy+[0,1,0,-1][nd]*TS*1.1+lo[1]];
  ai.wp=[{x:entry[0],y:entry[1],inter:{cx,cy},turn:nd!==d}];if(nd!==d){const mid=[(entry[0]+ex[0])/2+(cx-(entry[0]+ex[0])/2)*.3,(entry[1]+ex[1])/2+(cy-(entry[1]+ex[1])/2)*.3];ai.wp.push({x:mid[0],y:mid[1],turn:true})}ai.wp.push({x:ex[0],y:ex[1]});ai.ndir=nd}
function driveTo(c,tx,ty,tsp,dt,o){const sp=c.vx*Math.cos(c.a)+c.vy*Math.sin(c.a);const want=Math.atan2(ty-c.y,tx-c.x);let da=angD(c.a,want);if(o&&o.rev){c.thr=-1;c.steer=-cl(da*2,-1,1);return}
  c.steer=cl(da*2.6,-1,1);const turnK=Math.abs(da)>1.1?.45:Math.abs(da)>.5?.7:1;const target=tsp*turnK;c.thr=sp<target?1:sp>target+40?-.6:0;c.hb=Math.abs(da)>1.6&&sp>220&&o&&o.agg}
function obstacleAhead(c,look){const ca=Math.cos(c.a),sa=Math.sin(c.a);let best=1e9;const chk=(x,y,r)=>{const dx=x-c.x,dy=y-c.y,u=dx*ca+dy*sa,v=-dx*sa+dy*ca;if(u>20&&u<look&&Math.abs(v)<(r||26)+CARS[c.k].W/2)best=Math.min(best,u)};
  for(const o of S.cars)if(o!==c&&!o.removed)chk(o.x,o.y,CARS[o.k].W/2);for(const o of S.others.values())if(o.car)chk(o.rx,o.ry,24);if(!S.me.car)chk(S.me.x,S.me.y,14);for(const p of S.peds)if(p.st!=='down'||p.down<1)chk(p.x,p.y,12);return best}
function interBusy(c,ix){for(const o of S.cars){if(o===c||o.dead)continue;if(Math.abs(o.x-ix.cx)<TS*1.05&&Math.abs(o.y-ix.cy)<TS*1.05){const same=Math.cos(angD(o.a,c.a))>.7;if(!same)return true}}return false}
function updateTraffic(dt){const cam=S.cam;
  for(const c of S.cars){if(c.drv!=='ai'&&c.drv!=='racer'&&c.drv!=='taxi')continue;const ai=c.ai;if(!ai)continue;if(c.dead)continue;
    if(c.drv==='racer'){raceDrive(c,dt);continue}
    if(ai.flee>0){ai.flee-=dt}
    if(!ai.wp.length)nextLane(c);const w=ai.wp[0];if(!w){c.thr=0;continue}
    if(dist(c.x,c.y,w.x,w.y)<(w.turn?44:52)){ai.wp.shift();if(!ai.wp.length&&ai.ndir!=null){ai.dir=ai.ndir;ai.ndir=null}continue}
    let tsp=ai.tsp*(ai.flee>0?1.6:1);const ob=obstacleAhead(c,70+Math.abs(c.vx*Math.cos(c.a)+c.vy*Math.sin(c.a))*.75);if(ob<1e9){tsp=Math.min(tsp,Math.max(0,(ob-40)*1.6));if(ob<70){ai.blocked=(ai.blocked||0)+dt;if(ai.blocked>2.5&&ai.blocked-dt<=2.5&&dist(c.x,c.y,S.me.x,S.me.y)<600)A().horn()}}else ai.blocked=0;
    if(w.inter&&dist(c.x,c.y,w.x,w.y)<120&&interBusy(c,w.inter)&&ai.flee<=0)tsp=0;
    if(ai.blocked>6){ai.wp=[];ai.dir=(ai.dir+2)%4;ai.blocked=0}
    driveTo(c,w.x,w.y,tsp,dt)}
  const want=touch?11:16;let n=S.cars.filter(c=>c.drv==='ai').length;if(n<want&&R()<.2)spawnTraffic(false);
  for(const c of S.cars){const d=dist(c.x,c.y,cam.x,cam.y);if(c===S.me.car||c.own&&d<5000||c.keep)continue;if(d>2600||c.dead&&now()-c.dead>25&&!inView(c.x,c.y,100))c.removed=true}
  S.cars=S.cars.filter(c=>!c.removed);if(R()<.01)spawnParked()}
function updatePeds(dt){const m=S.me,W=S.W;
  for(const p of S.peds){p.t+=dt;if(p.st==='down'){p.down-=dt;p.x+=(p.vx||0)*dt;p.y+=(p.vy||0)*dt;p.vx*=Math.pow(.02,dt);p.vy*=Math.pow(.02,dt);if(solid(p.x,p.y)){p.x-=(p.vx||0)*dt*2;p.y-=(p.vy||0)*dt*2;p.vx=p.vy=0}if(p.down<=0){p.st=p.cop?'cop':'flee';p.flee=4;p.fx=m.x;p.fy=m.y;p.hp=Math.max(p.hp,60)}continue}
    if(p.cop){copFoot(p,dt);continue}
    if(p.st==='idle'){p.mv=0;continue}
    if(p.st==='flee'){p.flee-=dt;const d=Math.max(1,dist(p.x,p.y,p.fx,p.fy));const sp=210*dt;moveWalker(p,(p.x-p.fx)/d*sp,(p.y-p.fy)/d*sp,12);p.a=Math.atan2(p.y-p.fy,p.x-p.fx);p.mv=1;if(p.flee<=0){p.st='walk';p.tx=null}continue}
    if(p.tx==null||dist(p.x,p.y,p.tx,p.ty)<6){const tx=Math.floor(p.x/TS),ty=Math.floor(p.y/TS);const dirs=[0,1,2,3].filter(d=>{const v=W.get(tx+[1,0,-1,0][d],ty+[0,1,0,-1][d]);return walkT(v)&&v!==T.PK});let d=p.dir;const back=(p.dir+2)%4;
      if(!dirs.includes(d)||R()<.12){const c2=dirs.filter(x=>x!==back);d=c2.length?pick(c2):dirs.length?dirs[0]:back}p.dir=d;p.tx=(tx+[1,0,-1,0][d]+.5)*TS+(d%2?p.off:0);p.ty=(ty+[0,1,0,-1][d]+.5)*TS+(d%2?0:p.off)}
    const dx=p.tx-p.x,dy=p.ty-p.y,d=Math.hypot(dx,dy),sp=Math.min(d,p.spd*dt);if(d>0){p.x+=dx/d*sp;p.y+=dy/d*sp;p.a=Math.atan2(dy,dx);p.mv=1}
    if(m.car){const c=m.car,spd=Math.hypot(c.vx,c.vy);if(spd>200&&dist(p.x,p.y,c.x,c.y)<140)scare(p,c.x,c.y)}}
  const want=touch?20:30;if(S.peds.filter(p=>!p.cop).length<want&&R()<.25)spawnPed(false);
  S.peds=S.peds.filter(p=>{if(p.removed)return false;const d=dist(p.x,p.y,S.cam.x,S.cam.y);return d<2300||p.keep})}
function copFoot(p,dt){const m=S.me;p.cd-=dt;const d=dist(p.x,p.y,m.x,m.y);if(S.wanted<=0||S.dead){if(p.car&&!p.car.dead&&!p.car.drv&&dist(p.x,p.y,p.car.x,p.car.y)<500){const dd=dist(p.x,p.y,p.car.x,p.car.y);if(dd<50){p.car.drv='cop';p.car.ai={dir:0,wp:[],tsp:260,mode:'lane'};p.car.siren=false;p.removed=true;return}moveWalker(p,(p.car.x-p.x)/dd*150*dt,(p.car.y-p.y)/dd*150*dt,12);p.mv=1;return}p.mv=0;p.st2='idle';return}
  const tx=m.x,ty=m.y;if(d>30){const sp=(S.wanted>=3?250:215)*dt;moveWalker(p,(tx-p.x)/d*sp,(ty-p.y)/d*sp,12);p.a=Math.atan2(ty-p.y,tx-p.x);p.mv=1}else p.mv=0;
  if(S.wanted>=2&&d<420&&d>60&&p.cd<=0&&los(p.x,p.y-30,m.x,m.y-30)){p.cd=1.1+R()*.8;p.held='sap';fireFrom(p.x,p.y-30,Math.atan2(m.y-30-(p.y-30),m.x-p.x)+(R()-.5)*.14,520,9,'cop')}
  if(!m.car&&d<36&&S.wanted>0&&m.down<=0){S.bustT+=dt*2}}
function updatePolice(dt){const m=S.me,t=now();
  if(S.heliOn&&S.wanted<4){S.heliOn=false}
  let seen=false;for(const o of S.peds)if(o.cop&&o.st!=='down'&&dist(o.x,o.y,m.x,m.y)<700&&los(o.x,o.y,m.x,m.y))seen=true;for(const c of S.cars)if(c.drv==='cop'&&!c.dead&&dist(c.x,c.y,m.x,m.y)<850&&los(c.x,c.y,m.x,m.y))seen=true;
  if(S.heli&&dist(S.heli.x,S.heli.y,m.x,m.y)<420)seen=true;
  if(S.wanted>0){if(seen){S.seenT=t}const lost=t-S.seenT;S.lost=lost>2;if(lost>6+S.wanted*2.2){S.wanted--;S.heat=HEAT[S.wanted]+.01;S.seenT=t;if(S.wanted===0){S.heat=0;toast('You lost the cops');A().sting();for(const c of S.cars)if(c.drv==='cop'){c.siren=false;c.ai={dir:0,wp:[],tsp:220,mode:'lane'};c.drv='ai';c.wasCop=1}}}}
  else{S.lost=false;S.heat=Math.max(0,S.heat-dt*.05)}
  const want=[0,1,2,3,5,7][S.wanted];const units=S.cars.filter(c=>c.drv==='cop'&&!c.dead).length+S.peds.filter(p=>p.cop&&p.st!=='down').length/2;if(units<want&&R()<dt*(S.wanted>=3?1.6:.8))spawnCop();
  for(const c of S.cars){if(c.drv!=='cop'||c.dead)continue;c.siren=S.wanted>0;copDrive(c,dt)}
  if(S.wanted>=4){if(!S.heli)S.heli={x:m.x-800,y:m.y-800,a:0};const h=S.heli,d=dist(h.x,h.y,m.x,m.y);const sp=Math.min(d,(d>300?420:180)*dt);h.x+=(m.x-h.x)/Math.max(1,d)*sp;h.y+=(m.y-h.y)/Math.max(1,d)*sp;h.a+=dt*.6}else if(S.heli){S.heli.x-=400*dt;S.heli.y-=400*dt;if(!inView(S.heli.x,S.heli.y,400))S.heli=null}
  if(S.wanted>0&&!S.dead){const c=m.car;if(c){const sp=Math.hypot(c.vx,c.vy);let touching=false;for(const o of S.cars)if(o.drv==='cop'&&!o.dead&&dist(o.x,o.y,c.x,c.y)<CARS[o.k].L/2+CARS[c.k].L/2+12)touching=true;for(const p of S.peds)if(p.cop&&p.st!=='down'&&dist(p.x,p.y,c.x,c.y)<CARS[c.k].L/2+30)touching=true;if(sp<30&&touching)S.bustT+=dt;else S.bustT=Math.max(0,S.bustT-dt*2)}
    else S.bustT=Math.max(0,S.bustT-dt*.8);if(S.bustT>1.6)busted()}else S.bustT=0}
function spawnCop(){const m=S.me;for(let k=0;k<20;k++){const c=spawnTraffic(false,R()<.12&&S.wanted>=4?'swat':'police');if(c){c.drv='cop';c.col=c.k==='swat'?'#2b2d38':'#1f2a44';c.ai={mode:'chase',path:[],pathT:0,stuck:0,rev:0,dir:0};c.siren=true;c.keepT=now();return c}}}
function copDrive(c,dt){const m=S.me,ai=c.ai||(c.ai={mode:'chase',path:[],pathT:0,stuck:0,rev:0});if(S.wanted===0)return;const tgt=m.car||m;const d=dist(c.x,c.y,tgt.x,tgt.y);const sp=Math.hypot(c.vx,c.vy);
  if(ai.rev>0){ai.rev-=dt;driveTo(c,tgt.x,tgt.y,0,dt,{rev:1});return}if(sp<25&&Math.abs(c.thr)>0){ai.stuck+=dt;if(ai.stuck>1.4){ai.rev=1;ai.stuck=0}}else ai.stuck=0;
  if(!m.car&&d<160&&sp<200){c.thr=-.8;c.steer=0;if(sp<40){const p=newPed(c.x+Math.cos(c.a+Math.PI/2)*48,c.y+Math.sin(c.a+Math.PI/2)*48,copOpts());p.car=c;c.drv=null;c.siren=true}return}
  let tx=tgt.x+(tgt.vx||0)*.4,ty=tgt.y+(tgt.vy||0)*.4;if(d>380||!los(c.x,c.y,tgt.x,tgt.y)){ai.pathT-=dt;if(ai.pathT<=0||!ai.path.length){ai.pathT=1.2;ai.path=roadPath(c.x,c.y,tgt.x,tgt.y,90)||[]}while(ai.path.length&&dist(c.x,c.y,ai.path[0][0],ai.path[0][1])<90)ai.path.shift();if(ai.path.length){tx=ai.path[0][0];ty=ai.path[0][1]}}
  driveTo(c,tx,ty,CARS[c.k].spd*(d<300?.85:1),dt,{agg:1})}
function roadPath(x0,y0,x1,y1,maxN){const W=S.W,GW=Y.GW,sx=Math.floor(x0/TS),sy=Math.floor(y0/TS),gx=Math.floor(x1/TS),gy=Math.floor(y1/TS);const okT=(x,y)=>W.get(x,y)===T.RD;
  const near=(x,y)=>{if(okT(x,y))return[x,y];for(let r=1;r<9;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)if(okT(x+dx,y+dy))return[x+dx,y+dy];return null};const s=near(sx,sy),e=near(gx,gy);if(!s||!e)return null;
  const prev=new Int32Array(GW*Y.GH).fill(-1),q=[s[1]*GW+s[0]];prev[q[0]]=q[0];let qi=0,found=false;const goal=e[1]*GW+e[0];
  while(qi<q.length&&qi<16000){const cur=q[qi++];if(cur===goal){found=true;break}const x=cur%GW,y=(cur/GW)|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=GW||ny>=Y.GH)continue;const id=ny*GW+nx;if(prev[id]>=0||!okT(nx,ny))continue;prev[id]=cur;q.push(id)}}
  if(!found)return null;const path=[];let cur=goal;while(cur!==prev[cur]){path.push(cur);cur=prev[cur]}path.reverse();const out=[];for(let i=0;i<path.length;i+=2){const id=path[i];out.push([(id%GW+.5)*TS,((id/GW|0)+.5)*TS])}if(maxN)return out.slice(0,Math.max(maxN,4));return out}
function attack(){const m=S.me;const w=WEAP[m.wpn]||WEAP.fist;if(m.cd>0)return;m.cd=w.cd;m.swing=1;
  if(w.mel){A().punch();let hit=false;const hx=m.x+Math.cos(m.a)*34,hy=m.y-18+Math.sin(m.a)*24;for(const p of S.peds){if(p.st==='down')continue;if(dist(p.x,p.y-20,hx,hy)<40){p.hp-=w.dmg;knock(p,m.x,m.y,p.hp<=0?280:160,true,p.hp<=0);hit=true;break}}
    if(!hit)for(const c of S.cars)if(!c.dead&&inCar(c,hx,hy+18,6)){damageCar(c,w.dmg*.15,'me');A().hit(.3);break}return}
  if((S.prog.ammo[m.wpn]|0)<=0){toast('Out of ammo. Buy more at Coast Arms');m.cd=.5;return}S.prog.ammo[m.wpn]--;S.dirty=true;A().shot(m.wpn);
  const n=w.pellets||1;for(let i=0;i<n;i++)fireFrom(m.x+Math.cos(m.a)*20,m.y-28+Math.sin(m.a)*12,m.a+(R()-.5)*w.spread*2,w.rng,w.dmg,'me');crime(.45,m.x,m.y);
  for(const p of S.peds)if(!p.cop&&p.st!=='down'&&dist(p.x,p.y,m.x,m.y)<500)scare(p,m.x,m.y)}
function fireFrom(x,y,a,rng,dmg,by){const ca=Math.cos(a),sa=Math.sin(a);let ex=x+ca*rng,ey=y+sa*rng,hitT=null,hd=rng;
  for(let s=10;s<rng;s+=14){if(tAt(x+ca*s,y+sa*s+20)===T.BD){hd=s;ex=x+ca*s;ey=y+sa*s;break}}
  if(by==='me'){for(const p of S.peds){if(p.st==='down')continue;const dx=p.x-x,dy=p.y-24-y,u=dx*ca+dy*sa;if(u<0||u>hd)continue;const v=Math.abs(-dx*sa+dy*ca);if(v<18&&u<hd){hd=u;hitT=p}}
    for(const c of S.cars){if(c.dead||c===S.me.car)continue;for(let s=0;s<hd;s+=12)if(inCar(c,x+ca*s,y+sa*s+24,2)){if(s<hd){hd=s;hitT=c}break}}}
  else{const m=S.me,tx=m.car||m;const dx=tx.x-x,dy=(m.car?tx.y:tx.y-24)-y,u=dx*ca+dy*sa,v=Math.abs(-dx*sa+dy*ca);if(u>0&&u<hd&&v<(m.car?30:18))hitT='me'}
  ex=x+ca*hd;ey=y+sa*hd;S.bul.push({x0:x,y0:y,x1:ex,y1:ey,life:.08,col:by==='cop'?'#9fdcff':'#ffe9a8'});
  if(hitT==='me'){if(S.me.car)damageCar(S.me.car,dmg*.7,'cop');else hurt(dmg)}else if(hitT&&hitT.k){damageCar(hitT,dmg*.5,'me');if(hitT.drv==='ai'&&R()<.4){hitT.ai.flee=4}S.fx.push({k:'spark',x:ex,y:ey,vx:(R()-.5)*120,vy:(R()-.5)*120,life:.25,s:3})}
  else if(hitT){hitT.hp-=dmg;S.fx.push({k:'star',x:hitT.x,y:hitT.y-40,vx:0,vy:-30,life:.5,s:8});if(hitT.hp<=0){knock(hitT,x,y,220,true,true);hitT.down=10;floatText('KO',hitT.x,hitT.y-70,'#ffd23f')}else{scare(hitT,x,y);if(hitT.cop)crime(1,hitT.x,hitT.y)}}
  else S.fx.push({k:'puff',x:ex,y:ey,vx:0,vy:0,life:.3,s:6})}
function updateBullets(dt){for(const b of S.bul)b.life-=dt;S.bul=S.bul.filter(b=>b.life>0)}
function updateFx(dt){for(const f of S.fx){f.life-=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=Math.pow(.15,dt);f.vy*=Math.pow(.15,dt);if(f.k==='ring')f.s+=900*dt;if(f.k==='smoke')f.s+=12*dt}S.fx=S.fx.filter(f=>f.life>0);if(S.fx.length>500)S.fx.splice(0,S.fx.length-500);for(const t of S.txt){t.life-=dt;t.y-=40*dt}S.txt=S.txt.filter(t=>t.life>0)}
function updateCam(dt){const m=S.me,c=m.car;const tx=c?c.x+c.vx*.45:m.x,ty=c?c.y+c.vy*.45:m.y-20;const k=1-Math.exp(-dt*(c?4:6));S.cam.x+=(tx-S.cam.x)*k;S.cam.y+=(ty-S.cam.y)*k;
  const base=Math.max(touch?.42:.5,Math.min(1.15,Math.min(VW/1250,VH/800)*(touch?1.15:1.05)));const sp=c?Math.hypot(c.vx,c.vy):0;const want=base*(c?1-.28*cl(sp/600,0,1):1.08);S.cam.z+=(want-S.cam.z)*(1-Math.exp(-dt*2));S.cam.sh=Math.max(0,S.cam.sh-dt*30)}
const aimRecent=()=>!touch&&S.mouseT&&now()-S.mouseT<2.5;
function busted(){if(S.busting)return;S.busting=1;const fine=Math.min(S.cash,Math.max(100,Math.floor(S.cash*.08)));big('BUSTED','The cops took '+money(fine),3,'#4f9dff');A().sting(true);if(S.me.car)exitCar();S.cash-=fine;S.dirty=true;failJob('You got busted');setTimeout(()=>{if(!S)return;const p=S.W.pol;S.me.x=p.x;S.me.y=p.y+TS*1.6;afterRespawn()},2600)}
function wasted(){if(S.dead)return;S.dead=3;const fee=Math.min(S.cash,Math.max(100,Math.floor(S.cash*.05)));S.fee=fee;big('WASTED','Hospital bill '+money(fee),3,'#ff4d4d');A().sting(true);if(S.me.car)exitCar();failJob('You got wasted')}
function respawn(){S.dead=0;S.cash=Math.max(0,S.cash-(S.fee||0));S.dirty=true;const h=S.W.hosp;S.me.x=h.x;S.me.y=h.y+TS*1.6;afterRespawn()}
function afterRespawn(){const m=S.me;m.hp=100;m.down=0;m.car=null;S.busting=0;S.bustT=0;S.wanted=0;S.heat=0;S.heli=null;for(const c of S.cars)if(c.drv==='cop'){c.removed=true}S.cars=S.cars.filter(c=>!c.removed);S.peds=S.peds.filter(p=>!p.cop);S.cam.x=m.x;S.cam.y=m.y}
function updateEconomy(dt){S.incT+=dt;if(S.incT>=60){S.incT=0;let inc=0;for(const id of S.prog.props){const p=S.W.props.find(x=>x.id===id);if(p)inc+=p.inc}if(inc>0){addCash(inc,'props');toast('Your businesses earned '+money(inc))}}
  S.exportT+=dt;if(S.exportT>600)rollExport()}
function rollExport(){S.exportT=0;const pool=EXPORT_POOL.slice();S.exportList=[];for(let i=0;i<3;i++){const k=pool.splice((R()*pool.length)|0,1)[0];S.exportList.push({k,done:false})}}
function updatePickups(dt){const m=S.me;for(const gm of S.W.gems){if(S.prog.gems.includes(gm.id))continue;if(dist(gm.x,gm.y,m.x,m.y)<(m.car?60:40)){S.prog.gems.push(gm.id);S.dirty=true;addCash(250,'gem',gm.x,gm.y-40);const n=S.prog.gems.length;if(n>=S.W.gems.length&&!S.prog.hasX){S.prog.hasX=1;S.prog.garage.push({k:'super',col:'#f2c230',up:{eng:3,tire:3,arm:2},nos:3});big('ALL GEMS FOUND','The golden Excalibur X is in your garage',4,'#f2c230');A().fanfare()}else big('GEM '+n+' OF '+S.W.gems.length,'+$250',1.6,'#b388ff')}}}
function setWay(x,y,label){S.way={x,y,label};S.route=null;S.routeT=0}
function updateRoute(dt){const m=S.me;const tgt=S.job&&S.job.tgt?S.job.tgt:S.way;if(!tgt){S.route=null;return}if(S.way&&!S.job&&dist(m.x,m.y,S.way.x,S.way.y)<120){S.way=null;S.route=null;toast('You have arrived');return}
  S.routeT-=dt;if(S.routeT<=0){S.routeT=1.2;S.route=roadPath(m.x,m.y,tgt.x,tgt.y)||null}}
function interact(){const pad=padNear();if(!pad)return;openPad(pad)}
function padNear(){const m=S.me;for(const p of S.W.pads)if(dist(p.x,p.y,m.x,m.y)<TS*1.25)return p;if(S.job&&S.job.startPad)return null;for(const r of S.W.races){const c=r.cp[0];if(m.car&&dist(c.x,c.y,m.x,m.y)<110)return{k:'race',race:r,x:c.x,y:c.y}}return null}
function updateJob(dt){updateRoute(dt);const J=S.job;if(!J)return;J.t=(J.t||0)+dt;if(J.update)J.update(dt)}
function failJob(why){const J=S.job;if(!J)return;if(J.cleanup)J.cleanup();S.job=null;big('MISSION FAILED',why,2.6,'#ff6b6b');setObj(null)}
function passJob(pay,title){const J=S.job;if(J&&J.cleanup)J.cleanup();S.job=null;addCash(pay);big(title||'MISSION PASSED','+'+money(pay),3,'#ffd23f');A().fanfare();setObj(null);S.dirty=true;save(true)}
function setObj(html,prog){const o=$('.obj');if(!html){o.hidden=true;return}o.hidden=false;o.innerHTML=html+(prog!=null?'<div class="bar"><i style="width:'+Math.round(cl(prog,0,1)*100)+'%"></i></div>':'')}
function startHeist(kind){const pad=S.W.pads.find(p=>p.k===kind);const last=S.prog.heistAt[kind]||0;const cool=480e3-(Date.now()-last);if(cool>0){toast('The '+(kind==='bank'?'bank':'jewelers')+' is on lockdown. Try again in '+Math.ceil(cool/60e3)+' min');return}
  const pay=kind==='bank'?25000:12000,need=kind==='bank'?14:9,name=kind==='bank'?'The Coast Bank Job':'Diamond Row Smash';let prog=0,stage=1;
  S.job={kind:'heist',name,tgt:{x:pad.x,y:pad.y},update(dt){const m=S.me;if(stage===1){const inside=dist(m.x,m.y,pad.x,pad.y)<TS*1.6;if(inside){prog+=dt;if(R()<dt*2)A().chime(true);if(prog>=need*.5&&!this.alarm){this.alarm=1;S.heat=Math.max(S.heat,HEAT[1]+.1);updateWanted();toast('Silent alarm tripped! Hurry')}}setObj('<b>'+name+'</b><br>'+(inside?'Cracking the vault… stay close':'Get back to the vault'),prog/need);
      if(prog>=need){stage=2;S.heat=Math.max(S.heat,HEAT[kind==='bank'?3:2]+.1);updateWanted();big('YOU GOT THE LOOT','Lose the cops and get back to the safehouse',3,'#7dff9a');this.tgt={x:S.W.home.x,y:S.W.home.y};S.routeT=0}}
    else{const atHome=dist(m.x,m.y,S.W.home.x,S.W.home.y)<TS*1.4;setObj('<b>'+name+'</b><br>'+(S.wanted>0?'Lose the cops ('+S.wanted+' star'+(S.wanted>1?'s':'')+')':'Get to the safehouse'));if(atHome&&S.wanted===0){S.prog.heistAt[kind]=Date.now();S.prog.stats.heists++;passJob(pay,'HEIST COMPLETE')}}}};
  big(name.toUpperCase(),'Crack the vault, then get away',2.6,'#ffd23f');A().sting()}
function taxiToggle(){const c=S.me.car;if(S.job&&S.job.kind==='taxi'){S.job.cleanup();S.job=null;setObj(null);toast('Taxi shift over');return}if(!c||c.k!=='taxi'){toast('Get in a taxi to start a shift');return}if(S.job){toast('Finish your current job first');return}
  let fare=null,streak=0;const newFare=()=>{for(let k=0;k<60;k++){const p=spawnPed(false);if(!p)continue;if(dist(p.x,p.y,S.me.x,S.me.y)<500){p.removed=true;continue}p.keep=true;p.fare=true;p.st='idle';fare={p,stage:1};S.job.tgt={x:p.x,y:p.y};S.routeT=0;return}};
  S.job={kind:'taxi',name:'Taxi',update(dt){const m=S.me,c=m.car;if(!c||c.k!=='taxi'){S.job.cleanup();S.job=null;setObj(null);toast('You left the taxi. Shift over');return}if(!fare)newFare();if(!fare)return;const sp=Math.hypot(c.vx,c.vy);
      if(fare.stage===1){const p=fare.p;if(p.st==='down'||!S.peds.includes(p)){p.keep=false;fare=null;return}p.st='idle';p.mv=0;setObj('<b>Taxi</b><br>Pick up the passenger'+(streak?'  · streak '+streak:''));if(dist(p.x,p.y,c.x,c.y)<120&&sp<60){p.removed=true;S.peds=S.peds.filter(q=>q!==p);let dx,dy,tries=0;do{const sp2=S.W.pads[(R()*S.W.pads.length)|0];dx=sp2.x+(R()-.5)*600;dy=sp2.y+(R()-.5)*600;tries++}while((dist(dx,dy,c.x,c.y)<1300||!roadPath(dx,dy,dx,dy))&&tries<30);const rp=roadPath(dx,dy,dx,dy);const pt=rp&&rp[0]?rp[0]:[dx,dy];fare.stage=2;fare.dx=pt[0];fare.dy=pt[1];fare.d0=dist(c.x,c.y,pt[0],pt[1]);fare.time=fare.d0/250+12;S.job.tgt={x:pt[0],y:pt[1]};S.routeT=0;A().chime()}}
      else{fare.time-=dt;setObj('<b>Taxi</b><br>Drive to the destination · '+Math.max(0,Math.ceil(fare.time))+'s',fare.time/(fare.d0/250+12));if(dist(fare.dx,fare.dy,c.x,c.y)<130&&sp<70){const pay=Math.round(fare.d0/8+(fare.time>0?fare.time*12:0))+streak*50;streak=fare.time>0?streak+1:0;S.prog.stats.fares++;addCash(pay,'fare',c.x,c.y-60);toast(fare.time>0?'Fast fare! Tip included':'Fare complete');fare=null}}},
    cleanup(){if(fare&&fare.p){fare.p.keep=false;fare.p.fare=false}}};toast('Taxi shift started. Press J to stop')}
function startRace(r){const c=S.me.car;if(!c){toast('You need a car to race');return}if(S.job){toast('Finish your current job first');return}
  const racers=[];const st=r.cp[0],nx=r.cp[1];const a=Math.atan2(nx.y-st.y,nx.x-st.x);for(let i=0;i<3;i++){const ox=st.x-Math.cos(a)*(120+i*110)+Math.cos(a+Math.PI/2)*(i%2?40:-40),oy=st.y-Math.sin(a)*(120+i*110)+Math.sin(a+Math.PI/2)*(i%2?40:-40);if(solid(ox,oy))continue;const rc=newCar(pick(['sports','muscle','sports','super'].slice(0,3)),ox,oy,a,{drv:'racer',keep:true,col:pick(['#ff7ad9','#7fe3dc','#ffd23f','#b388ff'])});rc.ai={cp:1,path:[],pathT:0,stuck:0,rev:0};rc.pedLook={col:pick(PEDLOOK),hat:'helm'};rc.racer=true;racers.push(rc)}
  let cd=3,cp=1;S.job={kind:'race',name:r.n,tgt:r.cp[1],racers,update(dt){const m=S.me;if(cd>0){const before=Math.ceil(cd);cd-=dt;if(Math.ceil(cd)!==before){big(cd>0?String(Math.ceil(cd)):'GO!','',.7,'#fff');A().chime(cd<=0)}for(const rc of racers){rc.thr=0;rc.vx*=.8;rc.vy*=.8}if(m.car){m.car.vx*=.8;m.car.vy*=.8}setObj('<b>'+r.n+'</b><br>Get ready…');return}
      if(!m.car){failJob('You left your car');return}const tg=r.cp[cp];if(dist(m.x,m.y,tg.x,tg.y)<140){cp++;A().chime();if(cp>=r.cp.length){const ahead=racers.filter(rc=>rc.ai.cp>=r.cp.length).length;const place=ahead+1;const pay=Math.round(r.pay*[1,.5,.25,0][Math.min(3,ahead)]);this.cleanup();S.job=null;setObj(null);S.prog.stats.races+=place===1?1:0;if(pay>0){addCash(pay);A().fanfare()}big(place===1?'YOU WIN!':place+(place===2?'nd':place===3?'rd':'th')+' PLACE',pay>0?'+'+money(pay):'Better luck next time',3,place===1?'#ffd23f':'#fff');save(true);return}this.tgt=r.cp[cp];S.routeT=0}
      const pos=1+racers.filter(rc=>rc.ai.cp>cp||rc.ai.cp===cp&&dist(rc.x,rc.y,tg.x,tg.y)<dist(m.x,m.y,tg.x,tg.y)).length;setObj('<b>'+r.n+'</b><br>Checkpoint '+cp+' of '+(r.cp.length-1)+' · Position '+pos+' of '+(racers.length+1))},
    cleanup(){for(const rc of racers){rc.keep=false;rc.drv=rc.dead?null:'ai';rc.ai={dir:0,wp:[],tsp:240,mode:'lane'}}}};S.routeT=0}
function raceDrive(c,dt){const J=S.job;if(!J||J.kind!=='race'){c.drv='ai';c.ai={dir:0,wp:[],tsp:240,mode:'lane'};return}const r=S.W.races.find(x=>x.n===J.name);const ai=c.ai;if(ai.cp>=r.cp.length){c.thr=0;c.steer=0;return}const tg=r.cp[ai.cp];
  if(dist(c.x,c.y,tg.x,tg.y)<150){ai.cp++;ai.path=[];return}const sp=Math.hypot(c.vx,c.vy);if(ai.rev>0){ai.rev-=dt;driveTo(c,tg.x,tg.y,0,dt,{rev:1});return}if(sp<20){ai.stuck+=dt;if(ai.stuck>1.5){ai.rev=.9;ai.stuck=0}}else ai.stuck=0;
  ai.pathT-=dt;if(ai.pathT<=0||!ai.path.length){ai.pathT=1.5;ai.path=roadPath(c.x,c.y,tg.x,tg.y)||[[tg.x,tg.y]]}while(ai.path.length>1&&dist(c.x,c.y,ai.path[0][0],ai.path[0][1])<100)ai.path.shift();const p=ai.path[Math.min(1,ai.path.length-1)]||[tg.x,tg.y];
  driveTo(c,p[0],p[1],CARS[c.k].spd*.86,dt,{agg:1})}
function deliverExport(){const c=S.me.car;if(!c){toast('Bring a car the docks want');return}const e=S.exportList.find(x=>x.k===c.k&&!x.done);if(!e){toast('The docks do not want a '+CARS[c.k].n+' right now. Check your phone');return}
  const val=Math.round(VALUE[c.k]*(.35+.65*c.hp/c.mhp)*(S.wanted?1:1)/10)*10;e.done=true;exitCar();c.removed=true;S.cars=S.cars.filter(x=>x!==c);S.prog.stats.exports++;addCash(val,'export',S.me.x,S.me.y-60);big('CAR EXPORTED','+'+money(val),2.4,'#7dff9a');A().fanfare();if(S.exportList.every(x=>x.done)){addCash(5000);big('EXPORT LIST COMPLETE','+$5,000 bonus',3,'#ffd23f');rollExport()}save(true)}
function render(){const z=S.cam.z,sh=S.cam.sh,cx=S.cam.x+(R()-.5)*sh,cy=S.cam.y+(R()-.5)*sh;S.view={x0:cx-VW/2/z,y0:cy-VH/2/z,x1:cx+VW/2/z,y1:cy+VH/2/z};
  g.setTransform(dpr,0,0,dpr,0,0);g.fillStyle='#2a88c8';g.fillRect(0,0,VW,VH);g.setTransform(dpr*z,0,0,dpr*z,dpr*(VW/2-cx*z),dpr*(VH/2-cy*z));
  const V=S.view,c0x=Math.floor(V.x0/CH),c1x=Math.floor(V.x1/CH),c0y=Math.floor(V.y0/CH),c1y=Math.floor(V.y1/CH);const res=Math.min(touch?1:1.5,dpr*z*1.05);
  for(let ky=c0y;ky<=c1y;ky++)for(let kx=c0x;kx<=c1x;kx++){if(kx<0||ky<0||kx*CH>Y.PW||ky*CH>Y.PH)continue;const key=kx+','+ky;let ch=S.chunks.get(key);if(!ch||ch.res<res*.7){ch={c:Y.renderChunk(S.W,kx,ky,res),res};S.chunks.set(key,ch)}else{S.chunks.delete(key);S.chunks.set(key,ch)}g.drawImage(ch.c,kx*CH,ky*CH,CH,CH)}
  while(S.chunks.size>(touch?40:70))S.chunks.delete(S.chunks.keys().next().value);
  const t=S.t;g.lineCap='round';for(const s of S.skids){if(s[0]<V.x0-50||s[0]>V.x1+50||s[1]<V.y0-50||s[1]>V.y1+50)continue;const age=t-s[4];g.strokeStyle='rgba(20,20,24,'+Math.max(0,.45-age/60)+')';g.lineWidth=6;g.beginPath();g.moveTo(s[0],s[1]);g.lineTo(s[2],s[3]);g.stroke()}
  drawMarkers(t);
  const items=[];const vis=(x,y,m)=>x>V.x0-m&&x<V.x1+m&&y>V.y0-m&&y<V.y1+m;
  for(const b of S.W.blds)if(b.x<V.x1+20&&b.x+b.w>V.x0-20&&b.y-b.H<V.y1+20&&b.y+b.h>V.y0-20)items.push({y:b.y+b.h,k:'b',o:b});
  for(const p of S.W.palms)if(vis(p.x,p.y,200))items.push({y:p.y,k:'palm',o:p});for(const l of S.W.lamps)if(vis(l.x,l.y,100))items.push({y:l.y,k:'lamp',o:l});for(const c of S.W.conts)if(vis(c.x+80,c.y+40,120))items.push({y:c.y+c.h,k:'cont',o:c});
  for(const c of S.cars)if(vis(c.x,c.y,120)&&c!==S.me.car||c===S.me.car&&!S.dead)items.push({y:c.y+(c.z||0)*0+CARS[c.k].W/2,k:'car',o:c});
  for(const p of S.peds)if(vis(p.x,p.y,80))items.push({y:p.y,k:'ped',o:p});
  for(const o of S.others.values())if(vis(o.rx,o.ry,140))items.push({y:o.ry,k:'other',o});
  if(!S.me.car&&!S.dead)items.push({y:S.me.y,k:'me',o:S.me});
  for(const gm of S.W.gems)if(!S.prog.gems.includes(gm.id)&&vis(gm.x,gm.y,60))items.push({y:gm.y,k:'gem',o:gm});
  items.sort((a,b)=>a.y-b.y);for(const it of items)drawItem(it,t);
  drawFx(t);for(const b of S.bul){g.strokeStyle=b.col;g.lineWidth=3;g.globalAlpha=b.life/.08;g.beginPath();g.moveTo(b.x0,b.y0);g.lineTo(b.x1,b.y1);g.stroke();g.globalAlpha=1}
  if(!S.me.car&&!S.dead){g.globalAlpha=.28;drawBlob(S.me,t,S.look,true);g.globalAlpha=1}
  if(S.heli)drawHeli(t);
  for(const tx of S.txt){g.globalAlpha=Math.min(1,tx.life);g.font='900 20px system-ui';g.textAlign='center';g.lineWidth=4;g.strokeStyle='#000';g.strokeText(tx.t,tx.x,tx.y);g.fillStyle=tx.col;g.fillText(tx.t,tx.x,tx.y);g.globalAlpha=1}
  drawNight(t);drawRouteArrow();drawRadar(t)}
function drawMarkers(t){const tg=S.job&&S.job.tgt;const pulse=.5+.5*Math.sin(t*4);const mk=(x,y,col,r)=>{g.save();g.translate(x,y);g.globalAlpha=.25+.2*pulse;g.fillStyle=col;g.beginPath();g.ellipse(0,0,r,r*.55,0,0,7);g.fill();g.globalAlpha=.85;g.strokeStyle=col;g.lineWidth=4;g.beginPath();g.ellipse(0,0,r*(.8+.2*pulse),r*.55*(.8+.2*pulse),0,0,7);g.stroke();
    const gr=g.createLinearGradient(0,-150,0,0);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(1,col);g.globalAlpha=.35;g.fillStyle=gr;g.fillRect(-r*.55,-150,r*1.1,150);g.restore()};
  for(const p of S.W.pads){if(!inViewR(p.x,p.y,200))continue;const col={spray:'#ff8a5c',home:'#7dff9a',mods:'#b388ff',dealer:'#7fe3dc',arms:'#ff6b6b',hospital:'#ff9ab0',docks:'#ffd23f',bank:'#ffd23f',jewel:'#c9b8ff',prop:S.prog.props.includes(p.id)?'#7dff9a':'#ffffff',police:'#4f9dff'}[p.k]||'#fff';mk(p.x,p.y,col,58)}
  for(const r of S.W.races){const c=r.cp[0];if(!inViewR(c.x,c.y,200)||S.job)continue;g.save();g.translate(c.x,c.y);for(let i=0;i<6;i++)for(let j=0;j<2;j++){g.fillStyle=(i+j)%2?'#fff':'#111';g.fillRect(-60+i*20,-10+j*10,20,10)}g.restore()}
  if(tg)mk(tg.x,tg.y,'#ffd23f',70)}
const inViewR=(x,y,m)=>{const V=S.view;return x>V.x0-m&&x<V.x1+m&&y>V.y0-m&&y<V.y1+m};
function sprB(b){let s=S.bspr.get(b.id);if(!s){s=Y.bSprite(b);S.bspr.set(b.id,s);if(S.bspr.size>120)S.bspr.delete(S.bspr.keys().next().value)}return s}
function sprC(k,col,dead){const key=k+col+(dead?'d':'');let s=S.cspr.get(key);if(!s){s=Y.carSprite(k,dead?'#2b2b2e':col,2);S.cspr.set(key,s)}return s}
function sprP(sc){const key=Math.round(sc*10);S.pspr=S.pspr||{};if(!S.pspr[key])S.pspr[key]=Y.palmSprite(sc);return S.pspr[key]}
function drawItem(it,t){const o=it.o;
  if(it.k==='b'){const s=sprB(o);g.drawImage(s,o.x-4,o.y-o.H-4)}
  else if(it.k==='palm'){const s=sprP(o.s);const sw=Math.sin(t*1.2+o.x*.01)*2;g.drawImage(s,o.x-90+sw,o.y-190)}
  else if(it.k==='lamp'){g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.ellipse(o.x+4,o.y+2,10,4,0,0,7);g.fill();g.fillStyle='#2b2f3a';g.strokeStyle=INK;g.lineWidth=2;g.beginPath();g.roundRect(o.x-3,o.y-70,6,72,3);g.fill();g.stroke();g.beginPath();g.roundRect(o.x-3,o.y-74,22,6,3);g.fill();g.stroke();g.fillStyle='#fff1c2';g.beginPath();g.roundRect(o.x+10,o.y-70,10,5,2);g.fill()}
  else if(it.k==='cont'){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(o.x+8,o.y+8,o.w,o.h);Y.rr(g,o.x+2,o.y-28,o.w-4,o.h+26,4);Y.fs(g,Y.hx(o.col,-.25),INK,3);Y.rr(g,o.x+2,o.y-28,o.w-4,o.h-4,4);Y.fs(g,o.col,INK,3);g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=2;for(let i=10;i<o.w-8;i+=12){g.beginPath();g.moveTo(o.x+i,o.y-24);g.lineTo(o.x+i,o.y+o.h-36);g.stroke()}}
  else if(it.k==='car')drawCar(o,t);
  else if(it.k==='ped')drawPed(o,t);
  else if(it.k==='me')drawBlob(o,t,S.look,false);
  else if(it.k==='other')drawOther(o,t);
  else if(it.k==='gem'){const b=Math.sin(t*3+o.id)*6;g.fillStyle='rgba(0,0,0,.2)';g.beginPath();g.ellipse(o.x,o.y+4,14,5,0,0,7);g.fill();g.save();g.translate(o.x,o.y-26+b);g.rotate(Math.sin(t*2+o.id)*.2);g.beginPath();g.moveTo(0,-16);g.lineTo(12,-4);g.lineTo(0,16);g.lineTo(-12,-4);g.closePath();g.fillStyle='#b388ff';g.fill();g.strokeStyle=INK;g.lineWidth=2.5;g.stroke();g.fillStyle='rgba(255,255,255,.6)';g.beginPath();g.moveTo(0,-16);g.lineTo(5,-4);g.lineTo(0,4);g.lineTo(-5,-4);g.closePath();g.fill();g.restore()}}
function drawCar(c,t){const D=CARS[c.k];const s=sprC(c.k,c.col,c.dead);const zz=c.z||0;g.save();g.translate(c.x,c.y-zz);if(zz>0){g.save();g.translate(zz*.4,zz);g.fillStyle='rgba(0,0,0,.25)';g.rotate(c.a);g.beginPath();g.roundRect(-D.L/2,-D.W/2,D.L,D.W,12);g.fill();g.restore();const sc=1+zz/400;g.scale(sc,sc)}
  g.rotate(c.a);g.fillStyle='rgba(0,0,0,.22)';g.beginPath();g.roundRect(-D.L/2+3,-D.W/2+5,D.L,D.W,12);g.fill();g.drawImage(s,-(D.L+12)/2,-(D.W+12)/2,D.L+12,D.W+12);
  if(c.k==='bike'&&(c.drv||c===S.me.car)){const lk=c===S.me.car?S.look:c.pedLook||{col:'#4fb3ff'};g.beginPath();g.arc(-2,0,11,0,7);g.fillStyle=lk.col;g.fill();g.strokeStyle=INK;g.lineWidth=2.5;g.stroke();g.beginPath();g.arc(4,0,8,0,7);g.fillStyle='#2b2d38';g.fill();g.stroke()}
  if((c.k==='police'||c.k==='swat')&&c.siren&&!c.dead){const on=(t*6|0)%2;g.fillStyle=on?'#ff3b3b':'#3b8bff';g.fillRect(-5,-D.W/2+5,10,(D.W-10)/2);g.fillStyle=on?'#3b8bff':'#ff3b3b';g.fillRect(-5,0,10,(D.W-10)/2)}
  if(c.thr<0&&c.drv&&!c.dead){g.fillStyle='rgba(255,40,40,.85)';g.fillRect(-D.L/2-2,-D.W/2+4,4,8);g.fillRect(-D.L/2-2,D.W/2-12,4,8)}
  g.restore();
  if(c.dead&&now()-c.dead<1.5&&R()<.5)S.fx.push({k:'fire',x:c.x+(R()-.5)*40,y:c.y+(R()-.5)*20,vx:0,vy:-60,life:.6,s:14})}
function drawBlob(p,t,look,ghost){const A2=window.WART;const mv=now()-(p.mvT||0)<.12;if(!A2)return;const held=p.wpn&&WEAP[p.wpn]&&WEAP[p.wpn].icon;
  if(p.down>0&&!ghost){g.save();g.translate(p.x,p.y);g.rotate(Math.PI/2);A2.blob(g,0,0,look,{t,aim:0,mv:false,seed:3});g.restore();return}
  A2.blob(g,p.x,p.y,look,{t,aim:p.a,mv,seed:3,held:held||null,swing:p.swing,hurt:S.hurtT&&now()-S.hurtT<.3?.8:0});
  if(!ghost){g.font='800 12px system-ui';g.textAlign='center';g.lineWidth=3.5;g.strokeStyle='rgba(0,0,0,.7)';const n=api.name&&api.name()||'You';g.strokeText(n,p.x,p.y-66);g.fillStyle='#ffd23f';g.fillText(n,p.x,p.y-66)}}
function drawPed(p,t){const A2=window.WART;if(!A2)return;if(p.st==='down'){g.save();g.translate(p.x,p.y);g.rotate((p.spin||1)*Math.PI/2);A2.blob(g,0,0,p.look,{t,aim:0,seed:p.seed,sc:.85});g.restore();if(p.down>.5){for(let i=0;i<3;i++){const a=t*4+i*2.1;g.fillStyle='#ffd23f';g.font='900 14px system-ui';g.fillText('★',p.x+Math.cos(a)*18,p.y-26+Math.sin(a)*6)}}return}
  A2.blob(g,p.x,p.y,p.look,{t:t+p.seed,aim:p.a,mv:!!p.mv,seed:p.seed,sc:.85,held:p.cop&&S.wanted>=2?'sap':null});if(p.fare){g.font='900 22px system-ui';g.textAlign='center';g.fillStyle='#7dff9a';g.strokeStyle='#000';g.lineWidth=4;g.strokeText('$',p.x,p.y-60+Math.sin(t*5)*3);g.fillText('$',p.x,p.y-60+Math.sin(t*5)*3)}
  if(p.cop){g.fillStyle='#ffd23f';g.beginPath();g.arc(p.x-6,p.y-22,3,0,7);g.fill()}}
function drawOther(o,t){if(o.car){const fake={k:o.car.k,col:o.car.col,x:o.rx,y:o.ry,a:o.ra,z:0,siren:false,drv:'remote',thr:0};drawCar(fake,t)}else{const A2=window.WART;if(A2)A2.blob(g,o.rx,o.ry,o.lk||{col:'#4fb3ff'},{t,aim:o.ra,mv:o.mv,seed:7})}
  g.font='800 12px system-ui';g.textAlign='center';g.lineWidth=3.5;g.strokeStyle='rgba(0,0,0,.7)';g.strokeText(o.n,o.rx,o.ry-(o.car?50:66));g.fillStyle='#fff';g.fillText(o.n,o.rx,o.ry-(o.car?50:66));if(o.w>0){g.fillStyle='#ffd23f';g.fillText('★'.repeat(o.w),o.rx,o.ry-(o.car?66:82))}
  if(o.say&&Date.now()<o.sayT){g.font='700 13px system-ui';const w=Math.min(240,g.measureText(o.say).width+16);g.fillStyle='rgba(255,250,240,.95)';g.beginPath();g.roundRect(o.rx-w/2,o.ry-(o.car?96:110),w,24,8);g.fill();g.fillStyle='#111';g.fillText(o.say.slice(0,40),o.rx,o.ry-(o.car?79:93))}}
function drawFx(t){for(const f of S.fx){const a=Math.min(1,f.life*2);if(f.k==='smoke'){g.fillStyle='rgba(60,60,66,'+(a*.45)+')';g.beginPath();g.arc(f.x,f.y-20,f.s,0,7);g.fill()}
  else if(f.k==='fire'||f.k==='flame'){g.fillStyle=f.life>.4?'rgba(255,200,60,'+a+')':'rgba(255,90,30,'+a+')';g.beginPath();g.arc(f.x,f.y-14,f.s*(f.k==='flame'?.6:.5),0,7);g.fill()}
  else if(f.k==='spark'){g.fillStyle='#ffe28a';g.fillRect(f.x-2,f.y-2,4,4)}else if(f.k==='ring'){g.strokeStyle='rgba(255,220,150,'+a+')';g.lineWidth=6;g.beginPath();g.ellipse(f.x,f.y,f.s,f.s*.6,0,0,7);g.stroke()}
  else if(f.k==='puff'){g.fillStyle='rgba(220,220,220,'+a*.7+')';g.beginPath();g.arc(f.x,f.y,f.s,0,7);g.fill()}else if(f.k==='star'){g.fillStyle='#ffd23f';g.font='900 16px system-ui';g.fillText('✶',f.x,f.y)}}}
function drawHeli(t){const h=S.heli;g.save();g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.ellipse(h.x+60,h.y+140,50,22,0,0,7);g.fill();g.translate(h.x,h.y-40);const A2=window.WART;if(A2)A2.vehicle(g,{k:'copter',rx:0,ry:0,ang:h.a},t);g.restore();
  const m=S.me;g.fillStyle='rgba(255,255,220,.13)';g.beginPath();g.ellipse(m.x+Math.sin(t)*20,m.y+Math.cos(t*1.3)*14,110,70,0,0,7);g.fill()}
function nightK(){const h=S.clock/60;if(h>=21||h<5)return 1;if(h>=19)return(h-19)/2;if(h<7)return 1-(h-5)/2;return 0}
function drawNight(t){const nk=nightK(),h=S.clock/60;g.setTransform(dpr,0,0,dpr,0,0);
  if(h>=16.5&&h<20){const k=h<18.5?(h-16.5)/2:1-(h-18.5)/1.5;g.fillStyle='rgba(255,120,60,'+(.16*cl(k,0,1))+')';g.fillRect(0,0,VW,VH)}
  if(nk<=0.01)return;const z=S.cam.z,V=S.view,L=lg,w=lightC.width,hh=lightC.height,sx=w/VW;const P=(x,y)=>[(x-V.x0)*z*sx,(y-V.y0)*z*sx];
  L.globalCompositeOperation='source-over';L.clearRect(0,0,w,hh);L.fillStyle='rgba(6,8,32,'+(.72*nk)+')';L.fillRect(0,0,w,hh);L.globalCompositeOperation='destination-out';
  const hole=(x,y,r,a)=>{const[px,py]=P(x,y),rr=r*z*sx;const gr=L.createRadialGradient(px,py,0,px,py,rr);gr.addColorStop(0,'rgba(0,0,0,'+a+')');gr.addColorStop(1,'rgba(0,0,0,0)');L.fillStyle=gr;L.fillRect(px-rr,py-rr,rr*2,rr*2)};
  for(const l of S.W.lamps)if(inViewR(l.x,l.y,200))hole(l.x+14,l.y,190,.85);
  for(const c of S.cars){if(c.dead||!inViewR(c.x,c.y,400))continue;if(c.drv||c===S.me.car){const ca=Math.cos(c.a),sa=Math.sin(c.a);hole(c.x+ca*120,c.y+sa*120,150,.9);hole(c.x+ca*230,c.y+sa*230,130,.6)}if(c.siren)hole(c.x,c.y,120,.6)}
  for(const p of S.W.pads)if(inViewR(p.x,p.y,200))hole(p.x,p.y,140,.7);for(const b of S.W.blds)if(b.neon&&inViewR(b.x+b.w/2,b.y,300))hole(b.x+b.neon[0],b.y+b.neon[1]+b.H*0,160,.7);
  if(!S.me.car)hole(S.me.x,S.me.y,130,.5);
  g.drawImage(lightC,0,0,VW,VH);
  g.setTransform(dpr*z,0,0,dpr*z,dpr*(VW/2-S.cam.x*z),dpr*(VH/2-S.cam.y*z));g.globalCompositeOperation='lighter';g.globalAlpha=nk;
  for(const b of S.W.blds){if(!b.win||!inViewR(b.x+b.w/2,b.y,b.w+b.H))continue;g.fillStyle='rgba(255,214,120,.55)';for(const wn of b.win)g.fillRect(b.x+wn[0],b.y+wn[1],wn[2],wn[3]);if(b.neon){const gl=.6+.4*Math.sin(t*3+b.id);g.fillStyle='rgba(255,90,200,'+(.25*gl)+')';g.fillRect(b.x+b.neon[0]-b.neon[2]/2-10,b.y+b.neon[1]-24,b.neon[2]+20,48)}}
  for(const c of S.cars){if(c.dead||!inViewR(c.x,c.y,200))continue;const D=CARS[c.k],ca=Math.cos(c.a),sa=Math.sin(c.a);if(c.drv||c===S.me.car){g.fillStyle='rgba(255,60,60,.5)';g.beginPath();g.arc(c.x-ca*D.L/2,c.y-sa*D.L/2,16,0,7);g.fill()}if(c.siren){const on=(t*6|0)%2;g.fillStyle=on?'rgba(255,40,40,.45)':'rgba(40,120,255,.45)';g.beginPath();g.arc(c.x,c.y,70,0,7);g.fill()}}
  g.globalAlpha=1;g.globalCompositeOperation='source-over'}
function drawRouteArrow(){const r=S.route;if(!r||r.length<2)return;const m=S.me;const nx=r[Math.min(2,r.length-1)];const a=Math.atan2(nx[1]-m.y,nx[0]-m.x);const z=S.cam.z;const sx=VW/2+(m.x-S.cam.x)*z,sy=VH/2+(m.y-S.cam.y)*z;g.setTransform(dpr,0,0,dpr,0,0);g.save();g.translate(sx+Math.cos(a)*90,sy-30+Math.sin(a)*70);g.rotate(a);g.fillStyle='rgba(255,210,63,.85)';g.strokeStyle='#000';g.lineWidth=2.5;g.beginPath();g.moveTo(18,0);g.lineTo(-10,-12);g.lineTo(-4,0);g.lineTo(-10,12);g.closePath();g.fill();g.stroke();g.restore()}
let miniImg=null;
function mini(){if(miniImg)return miniImg;const W=S.W,c=document.createElement('canvas');c.width=Y.GW*3;c.height=Y.GH*3;const m=c.getContext('2d');const col={[T.W]:'#1f5f93',[T.SA]:'#d9c38a',[T.GR]:'#5a9c45',[T.RD]:'#cfd3da',[T.SW]:'#71757f',[T.BD]:'#3a3f4f',[T.PL]:'#4f8f3c',[T.PK]:'#55596a',[T.PZ]:'#8c8270',[T.PO]:'#3fc7e8',[T.DK]:'#9a6e40',[T.FN]:'#2e5a2a',[T.CT]:'#6b5a4a',[T.PD]:'#ffd23f'};
  for(let y=0;y<Y.GH;y++)for(let x=0;x<Y.GW;x++){m.fillStyle=col[W.get(x,y)]||'#000';m.fillRect(x*3,y*3,3,3)}miniImg=c;return c}
const PADIC={spray:['S','#ff8a5c'],home:['H','#7dff9a'],mods:['M','#b388ff'],dealer:['C','#7fe3dc'],arms:['A','#ff6b6b'],hospital:['+','#ff9ab0'],docks:['E','#ffd23f'],bank:['$','#ffd23f'],jewel:['J','#c9b8ff'],prop:['P','#fff'],police:['★','#4f9dff']};
function drawRadar(t){const rc=$('.radar canvas'),r=rc.getContext('2d'),Rp=rc.width,m=S.me;const sc=3/TS*1.9,img=mini();r.setTransform(1,0,0,1,0,0);r.fillStyle='#1f5f93';r.fillRect(0,0,Rp,Rp);r.save();r.translate(Rp/2,Rp/2);const k=Rp/190;r.scale(k,k);
  r.save();r.scale(sc*TS/3,sc*TS/3);r.drawImage(img,-m.x/TS*3,-m.y/TS*3);r.restore();
  const P=(x,y)=>[(x-m.x)*sc,(y-m.y)*sc];
  if(S.route&&S.route.length){r.strokeStyle='#ff4fd8';r.lineWidth=4;r.lineJoin='round';r.beginPath();const p0=P(m.x,m.y);r.moveTo(p0[0],p0[1]);for(const q of S.route){const p=P(q[0],q[1]);r.lineTo(p[0],p[1])}r.stroke()}
  const blip=(x,y,txt,col,force)=>{let[px,py]=P(x,y);const d=Math.hypot(px,py),lim=86;if(d>lim){if(!force)return;px=px/d*lim;py=py/d*lim}r.fillStyle=col;r.beginPath();r.arc(px,py,8,0,7);r.fill();r.strokeStyle='#000';r.lineWidth=2;r.stroke();r.fillStyle='#000';r.font='900 10px system-ui';r.textAlign='center';r.textBaseline='middle';r.fillText(txt,px,py+.5)};
  for(const p of S.W.pads){const ic=PADIC[p.k];if(ic)blip(p.x,p.y,ic[0],p.k==='prop'&&S.prog.props.includes(p.id)?'#7dff9a':ic[1])}
  for(const c of S.cars)if(c.drv==='cop'&&!c.dead){const[px,py]=P(c.x,c.y);if(Math.hypot(px,py)<90){r.fillStyle=(t*4|0)%2?'#ff3b3b':'#3b8bff';r.beginPath();r.arc(px,py,5,0,7);r.fill()}}
  for(const o of S.others.values()){const[px,py]=P(o.rx,o.ry);if(Math.hypot(px,py)<88){r.fillStyle='#fff';r.beginPath();r.arc(px,py,5,0,7);r.fill();r.strokeStyle='#000';r.stroke()}}
  const tg=S.job&&S.job.tgt||S.way;if(tg)blip(tg.x,tg.y,'!','#ff4fd8',true);
  r.save();r.rotate(m.car?m.car.a:m.a);r.fillStyle='#fff';r.strokeStyle='#000';r.lineWidth=2;r.beginPath();r.moveTo(10,0);r.lineTo(-7,-7);r.lineTo(-3,0);r.lineTo(-7,7);r.closePath();r.fill();r.stroke();r.restore();
  r.restore();if(S.wanted>0){r.strokeStyle=(t*3|0)%2?'rgba(255,60,60,.8)':'rgba(60,120,255,.8)';r.lineWidth=8*Rp/190;r.beginPath();r.arc(Rp/2,Rp/2,Rp/2-4,0,7);r.stroke()}}
function hud(){if(!root)return;const h=Math.floor(S.clock/60),mi=Math.floor(S.clock%60);$('.clock').textContent=(h%12||12)+':'+String(mi).padStart(2,'0')+(h<12?' AM':' PM');$('.cash').textContent=money(S.cash);
  const st=$('.stars');st.querySelectorAll('i').forEach((e,i)=>e.classList.toggle('on',i<S.wanted));st.classList.toggle('flash',S.wanted>0&&!!S.lost);$('.hp i').style.width=Math.max(0,S.me.hp)+'%';hudWeap();
  const pr=$('.prompt');const pad=!S.dead&&padNear();let txt=null,key='E';const m=S.me;
  if(pad){txt=padLabel(pad)}else if(!m.car){let best=null;for(const c of S.cars){if(c.dead||c.remote)continue;if(dist(c.x,c.y,m.x,m.y)<CARS[c.k].L/2+50&&Math.hypot(c.vx,c.vy)<160){best=c;break}}if(best){key='F';txt=(best.drv==='ai'||best.drv==='cop'?'Steal the ':'Get in the ')+CARS[best.k].n}}
  else if(m.car.k==='taxi'&&(!S.job||S.job.kind==='taxi')){key='J';txt=S.job?'Stop the taxi shift':'Start a taxi shift'}
  if(txt){pr.hidden=false;pr.innerHTML='';const kb=el('kbd','',touch?'Tap':key);pr.append(kb,document.createTextNode(txt));pr.onclick=()=>{A().init();if(key==='E')interact();else if(key==='F')toggleCar();else taxiToggle()}}else pr.hidden=true;
  if(touch){const b=root.querySelector('.tb[data-k=car]');if(b)b.textContent=m.car?'EXIT':'CAR';for(const[k,v]of[['nos',!!m.car],['hb',!!m.car],['wpn',!m.car]]){const e=root.querySelector('.tb[data-k='+k+']');if(e)e.style.display=v?'':'none'}const f=root.querySelector('.tb[data-k=fire]');if(f)f.textContent=m.car?'HORN':(S.me.wpn==='fist'?'PUNCH':'FIRE')}}
function hudWeap(){const w=WEAP[S.me.wpn]||WEAP.fist;const e=$('.weap');const am=w.mel?'':' · '+(S.prog.ammo[S.me.wpn]|0);e.textContent=w.n+am+(S.me.car&&S.me.car.nos>0?'  · Nitro '+Math.ceil(S.me.car.nos/1.6):'')}
function padLabel(p){if(p.k==='race')return'Start race: '+p.race.n;const n={spray:'Respray your car ($100)',home:'Safehouse garage',mods:'Neon Customs mod shop',dealer:'Coastline Motors',arms:'Coast Arms',hospital:'Heal up ($100)',docks:'Export Docks',bank:'Rob the Coast Bank',jewel:'Rob Diamond Row',police:'Police HQ',prop:S.prog.props.includes(p.id)?p.n+' (yours)':'Buy '+p.n+' · '+money(p.price)}[p.k];return n||p.n}
function openPad(p){A().init();const m=S.me;
  if(p.k==='race')return startRace(p.race);
  if(p.k==='spray'){if(!m.car)return toast('Drive a car in to respray it');if(S.cash<100)return toast('You need $100');if(S.wanted>0&&!S.lost)return toast('The cops can see you. Lose them first');addCash(-100);m.car.col=rndColor();m.car.hp=m.car.mhp;m.car.burn=0;if(S.wanted>0){S.wanted=0;S.heat=0;for(const c of S.cars)if(c.drv==='cop'){c.drv='ai';c.siren=false;c.ai={dir:0,wp:[],tsp:220,mode:'lane'}}}big('RESPRAYED','Fresh paint, no heat',2,'#ff8a5c');return}
  if(p.k==='hospital'){if(m.hp>=100)return toast('You are already healthy');if(S.cash<100)return toast('You need $100');addCash(-100);m.hp=100;toast('Patched up');return}
  if(p.k==='bank'||p.k==='jewel'){if(S.job)return toast('Finish your current job first');return startHeist(p.k)}
  if(p.k==='docks')return deliverExport();
  if(p.k==='police')return toast(S.wanted?'Bold move.':'Police HQ. Stay out of trouble.');
  if(p.k==='prop'){if(S.prog.props.includes(p.id))return toast(p.n+' earns you '+money(p.inc)+' every minute');if(S.cash<p.price)return toast('You need '+money(p.price));addCash(-p.price);S.prog.props.push(p.id);S.dirty=true;save(true);big('PROPERTY BOUGHT',p.n+' now earns '+money(p.inc)+' a minute',3,'#7dff9a');A().fanfare();return}
  shop(p)}
function mod(build){closeMod();const M=el('div','mod');const P=el('div','pn shop');const x=el('button','x','×');x.setAttribute('aria-label','Close');x.onclick=closeMod;P.append(x);M.append(P);M.onclick=e=>{if(e.target===M)closeMod()};root.append(M);S.mod=M;keys={};build(P);return P}
function closeMod(){if(S&&S.mod){S.mod.remove();S.mod=null}}
function row(P,name,sub,btn,price,fn,dis){const it=el('div','it');const nm=el('div','nm');nm.append(document.createTextNode(name));if(sub)nm.append(el('small','',sub));it.append(nm);P.append(it);if(!btn)return null;const b=el('button','btn',btn+(price?' '+money(price):''));b.disabled=!!dis||price>S.cash;b.onclick=()=>{if(price>S.cash)return;fn();};it.append(b);return b}
function shop(p){const m=S.me;
  if(p.k==='arms')return mod(P=>{P.append(el('h3','','Coast Arms'),el('p','sub','Everything here is non-lethal: anyone you take down gets back up later.'));for(const k of['bat','pistol','smg','shotgun']){const w=WEAP[k];const own=S.prog.weap[k];
      if(!own)row(P,w.n,w.mel?'Melee':'Comes with '+w.ammo+' rounds','Buy',w.price,()=>{addCash(-w.price);S.prog.weap[k]=1;if(!w.mel)S.prog.ammo[k]=(S.prog.ammo[k]|0)+w.ammo;selWeapon(k);S.dirty=true;shop(p)});
      else if(!w.mel)row(P,w.n+' ammo','You have '+(S.prog.ammo[k]|0),'+'+w.ammo,w.ammoP,()=>{addCash(-w.ammoP);S.prog.ammo[k]=(S.prog.ammo[k]|0)+w.ammo;S.dirty=true;shop(p)});else row(P,w.n,'Owned','Equip',0,()=>{selWeapon(k);closeMod()})}
    P.append(el('p','sub','Switch weapons with Q or the number keys 1 to 5.'))});
  if(p.k==='mods'){const c=m.car;if(!c)return toast('Drive a car in to mod it');return mod(P=>{P.append(el('h3','','Neon Customs'),el('p','sub',CARS[c.k].n));const up=c.up=c.up||{eng:0,tire:0,arm:0};
    for(const[k,n,base]of[['eng','Engine',1500],['tire','Tires',800],['arm','Armor',1000]]){const lv=up[k]|0;if(lv<3)row(P,n+' level '+(lv+1),'Currently level '+lv,'Upgrade',base*(lv+1),()=>{addCash(-base*(lv+1));up[k]=lv+1;if(k==='arm'){c.mhp=CARS[c.k].hp*(1+.35*up.arm);c.hp=c.mhp}A().chime();shop(p)});else row(P,n,'Maxed out','Done',0,()=>{},true)}
    row(P,'Nitro','3 boosts, hold Shift','Fill',1200,()=>{addCash(-1200);c.nos=4.8;A().chime();shop(p)},c.nos>=4.8);row(P,'Repair','Health '+Math.round(c.hp/c.mhp*100)+'%','Fix',150,()=>{addCash(-150);c.hp=c.mhp;c.burn=0;shop(p)},c.hp>=c.mhp);
    const sw=el('div','sw');for(const col of Y.CAR_COLS){const b=el('button');b.style.background=col;b.setAttribute('aria-label','Paint '+col);b.onclick=()=>{if(S.cash<200)return;addCash(-200);c.col=col;shop(p)};sw.append(b)}P.append(el('p','sub','Paint $200'),sw)})}
  if(p.k==='dealer')return mod(P=>{P.append(el('h3','','Coastline Motors'),el('p','sub','New cars are delivered to your safehouse garage.'));for(const[k,price]of SHOP_CARS){const D=CARS[k];row(P,D.n,'Top speed '+Math.round(D.spd/6)+' mph','Buy',price,()=>{if(S.prog.garage.length>=garageCap())return toast('Your garage is full');addCash(-price);S.prog.garage.push({k,col:rndColor(),up:{eng:0,tire:0,arm:0},nos:0});S.dirty=true;save(true);big('NEW RIDE',D.n+' is in your garage',2.4,'#7fe3dc');A().fanfare();shop(p)})}});
  if(p.k==='home')return mod(P=>{P.append(el('h3','','Safehouse garage'),el('p','sub',S.prog.garage.length+' of '+garageCap()+' spaces used. Progress saves here too.'));
    if(m.car&&!m.car.own&&!m.car.dead)row(P,'Store this '+CARS[m.car.k].n,'Keep it forever','Store',0,()=>{if(S.prog.garage.length>=garageCap())return toast('Your garage is full');const c=m.car;S.prog.garage.push({k:c.k,col:c.col,up:c.up||{},nos:c.nos||0});exitCar();c.removed=true;S.cars=S.cars.filter(x=>x!==c);S.dirty=true;save(true);toast('Stored');shop(p)});
    S.prog.garage.forEach((gc,i)=>{const it=el('div','it');const nm=el('div','nm');nm.append(document.createTextNode(CARS[gc.k].n));nm.append(el('small','','Engine '+(gc.up.eng|0)+' · Tires '+(gc.up.tire|0)+' · Armor '+(gc.up.arm|0)));const sw=el('span');sw.style.cssText='width:18px;height:18px;border-radius:5px;border:2px solid #000;background:'+gc.col;
      const b=el('button','btn','Take out');b.onclick=()=>{if(S.cars.some(c=>c.own&&c.gi===i&&!c.dead))return toast('That car is already out');S.prog.garage.splice(i,1);const pad=S.W.home;const c=newCar(gc.k,pad.x,pad.y+TS*.2,0,{col:gc.col,up:gc.up||{},nos:gc.nos||0,own:true,park:true});c.mhp=CARS[c.k].hp*(1+.35*(c.up.arm||0));c.hp=c.mhp;if(m.car){}else enterCar(c);S.dirty=true;save(true);closeMod()};
      const s2=el('button','btn alt','Sell');s2.onclick=()=>{S.prog.garage.splice(i,1);addCash(Math.round((VALUE[gc.k]||1000)*1.5));S.dirty=true;save(true);shop(p)};it.append(sw,nm,b,s2);P.append(it)});
    if(!S.prog.garage.length)P.append(el('p','sub','Empty. Drive a car here and store it, or buy one at Coastline Motors.'));const sv=el('button','btn alt','Save game');sv.onclick=()=>{S.dirty=true;save(true);toast('Saved')};P.append(el('br'),sv)})}
const garageCap=()=>4+(S.prog.props.includes('garage2')?4:0);
function phone(tab){A().init();if(S.mod){closeMod();if(!tab)return}tab=tab||'jobs';const M=el('div','mod');const P=el('div','pn phone');M.append(P);M.onclick=e=>{if(e.target===M)closeMod()};root.append(M);S.mod=M;keys={};
  const tabs=el('div','tabs');const body=el('div','body');const x=el('button','x','×');x.onclick=closeMod;x.setAttribute('aria-label','Close');P.style.position='relative';P.append(x,tabs,body);
  const T2=[['jobs','Jobs'],['map','Map'],['garage','Garage'],['biz','Businesses'],['stats','Progress'],['help','Controls']];
  const show=k=>{tabs.querySelectorAll('.tab').forEach(b=>b.classList.toggle('on',b.dataset.k===k));body.innerHTML='';
    if(k==='jobs'){body.append(el('h3','','Jobs'));const gps=(x,y,n)=>{setWay(x,y,n);closeMod();toast('GPS set: '+n)};
      const H=(kind,n,pay)=>{const pad=S.W.pads.find(p=>p.k===kind);const last=S.prog.heistAt[kind]||0,cool=480e3-(Date.now()-last);row(body,n,cool>0?'On lockdown for '+Math.ceil(cool/60e3)+' min':'Pays '+money(pay)+'. Crack the vault, then escape','GPS',0,()=>gps(pad.x,pad.y,n))};
      H('bank','The Coast Bank Job',25000);H('jewel','Diamond Row Smash',12000);
      const dk=S.W.pads.find(p=>p.k==='docks');row(body,'Car export','Wanted: '+S.exportList.map(e=>(e.done?'✓ ':'')+CARS[e.k].n).join(', '),'GPS',0,()=>gps(dk.x,dk.y,'Export Docks'));
      row(body,'Taxi shifts','Steal or buy a taxi, then press J','',0,()=>{},true);for(const r of S.W.races)row(body,r.n,'Win '+money(r.pay),'GPS',0,()=>gps(r.cp[0].x,r.cp[0].y,r.n));
      row(body,'Stunt jumps',S.prog.stunts.length+' of '+S.W.ramps.length+' done. Look for ramps on the roads','',0,()=>{},true);row(body,'Hidden gems',S.prog.gems.length+' of '+S.W.gems.length+' found. Find them all for a golden car','',0,()=>{},true)}
    if(k==='map'){const c=el('canvas','mapc');body.style.padding='8px';body.append(c);requestAnimationFrame(()=>drawMap(c));c.onclick=e=>{const r=c.getBoundingClientRect();const f=c._f;const wx=(e.clientX-r.left-f.ox)/f.k,wy=(e.clientY-r.top-f.oy)/f.k;setWay(wx,wy,'Waypoint');drawMap(c);toast('Waypoint set')}}
    if(k==='garage'){body.append(el('h3','','Garage'),el('p','sub','Your cars wait at the Safehouse.'));if(!S.prog.garage.length)body.append(el('p','sub','Empty.'));for(const gc of S.prog.garage)body.append(el('div','it',CARS[gc.k].n));row(body,'Safehouse','','GPS',0,()=>{setWay(S.W.home.x,S.W.home.y,'Safehouse');closeMod()})}
    if(k==='biz'){body.append(el('h3','','Businesses'),el('p','sub','Owned businesses pay you every minute you play.'));for(const p of S.W.props){const own=S.prog.props.includes(p.id);row(body,p.n,(own?'Yours · ':'')+money(p.inc)+' a minute'+(own?'':' · costs '+money(p.price)),'GPS',0,()=>{setWay(p.x,p.y,p.n);closeMod()})}}
    if(k==='stats'){body.append(el('h3','','Progress'));const s=S.prog.stats;for(const[n,v]of[['Cash',money(S.cash)],['Heists',s.heists],['Races won',s.races],['Cars exported',s.exports],['Taxi fares',s.fares],['Gems',S.prog.gems.length+' / '+S.W.gems.length],['Stunts',S.prog.stunts.length+' / '+S.W.ramps.length],['Businesses',S.prog.props.length+' / '+S.W.props.length]]){const it=el('div','it');it.append(el('div','nm',n),el('b','',String(v)));body.append(it)}}
    if(k==='help'){body.append(el('h3','','Controls'));const h=el('div','help');h.innerHTML=touch?'Left stick moves and steers. <b>CAR</b> gets in or out. <b>PUNCH</b> / <b>FIRE</b> attacks, or honks in a car. <b>DRIFT</b> is the handbrake, <b>NOS</b> uses nitro. Tap the yellow prompt to use shops.':
      '<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> move or drive · <kbd>F</kbd> steal / get in / get out · <kbd>E</kbd> use shops and markers<br><kbd>Space</kbd> handbrake, or attack on foot · <kbd>Shift</kbd> sprint or nitro · <kbd>H</kbd> horn · <kbd>R</kbd> radio<br>Mouse aims and clicks attack · <kbd>Q</kbd> or <kbd>1</kbd>-<kbd>5</kbd> weapons · <kbd>J</kbd> taxi shift · <kbd>M</kbd> map · <kbd>P</kbd> phone · <kbd>T</kbd> chat';
      body.append(h,el('p','sub','Crimes raise your wanted level. Break line of sight to lose the cops, or get a respray at a Spray Shack. If the cops catch you, you are busted.'))}};
  for(const[k,n]of T2){const b=el('button','tab',n);b.dataset.k=k;b.onclick=()=>show(k);tabs.append(b)}show(tab)}
function drawMap(c){const r=c.getBoundingClientRect();const d2=Math.min(2,devicePixelRatio||1);c.width=r.width*d2;c.height=r.height*d2;const m=c.getContext('2d');m.scale(d2,d2);const k=Math.min(r.width/Y.PW,r.height/Y.PH),ox=(r.width-Y.PW*k)/2,oy=(r.height-Y.PH*k)/2;c._f={k,ox,oy};
  m.fillStyle='#1f5f93';m.fillRect(0,0,r.width,r.height);m.imageSmoothingEnabled=false;m.drawImage(mini(),ox,oy,Y.PW*k,Y.PH*k);m.imageSmoothingEnabled=true;
  for(const p of S.W.pads){const ic=PADIC[p.k];if(!ic)continue;m.fillStyle=ic[1];m.beginPath();m.arc(ox+p.x*k,oy+p.y*k,8,0,7);m.fill();m.strokeStyle='#000';m.lineWidth=2;m.stroke();m.fillStyle='#000';m.font='900 10px system-ui';m.textAlign='center';m.textBaseline='middle';m.fillText(ic[0],ox+p.x*k,oy+p.y*k+.5)}
  for(const rc of S.W.races){m.fillStyle='#fff';m.fillRect(ox+rc.cp[0].x*k-5,oy+rc.cp[0].y*k-5,10,10);m.fillStyle='#000';m.fillRect(ox+rc.cp[0].x*k-5,oy+rc.cp[0].y*k-5,5,5);m.fillRect(ox+rc.cp[0].x*k,oy+rc.cp[0].y*k,5,5)}
  if(S.way){m.fillStyle='#ff4fd8';m.beginPath();m.arc(ox+S.way.x*k,oy+S.way.y*k,7,0,7);m.fill()}const me=S.me;m.fillStyle='#fff';m.strokeStyle='#000';m.lineWidth=2;m.beginPath();m.arc(ox+me.x*k,oy+me.y*k,6,0,7);m.fill();m.stroke()}
function buildTouch(){const T0=el('div','touch');root.append(T0);const st=el('div','stick');const kn=el('i');st.append(kn);T0.append(st);S_touch(st,kn);
  const btn=(k,txt,x,y,fn,hold)=>{const b=el('button','tb',txt);b.dataset.k=k;b.style.right=x+'px';b.style.bottom=y+'px';b.addEventListener('pointerdown',e=>{e.preventDefault();A().init();b.classList.add('on');if(hold)hold(true);else fn()});const up=()=>{b.classList.remove('on');if(hold)hold(false)};b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('pointerleave',up);T0.append(b);return b};
  const B0=86;btn('car','CAR',24,B0+92,()=>toggleCar());btn('fire','PUNCH',100,B0,null,v=>{if(S.me.car){if(v)A().horn()}else S.tFire=v});btn('hb','DRIFT',24,B0,null,v=>S.tHb=v);btn('nos','NOS',100,B0+92,null,v=>S.tNos=v);btn('wpn','WPN',100,B0+92,()=>cycleWeapon())}
function S_touch(st,kn){let id=null,cx=0,cy=0;const set=(x,y)=>{const dx=x-cx,dy=y-cy,d=Math.hypot(dx,dy),lim=60;const k=d>lim?lim/d:1;kn.style.transform='translate('+dx*k+'px,'+dy*k+'px)';S.stick={x:dx*k/lim,y:dy*k/lim}};
  st.addEventListener('pointerdown',e=>{e.preventDefault();A().init();id=e.pointerId;st.setPointerCapture(id);const r=st.getBoundingClientRect();cx=r.left+r.width/2;cy=r.top+r.height/2;set(e.clientX,e.clientY)});
  st.addEventListener('pointermove',e=>{if(e.pointerId===id)set(e.clientX,e.clientY)});const end=e=>{if(e.pointerId!==id)return;id=null;kn.style.transform='';S.stick={x:0,y:0}};st.addEventListener('pointerup',end);st.addEventListener('pointercancel',end)}
let sendSeq=0;
function netSend(dt){if(!api.online()||!S.id)return;S.sendT+=dt;if(S.sendT<.1)return;S.sendT=0;const m=S.me,c=m.car;api.send({t:'cy.mv',x:Math.round(c?c.x:m.x),y:Math.round(c?c.y:m.y),a:Math.round((c?c.a:m.a)*100)/100,c:c?{k:c.k,col:c.col}:null,w:S.wanted,mv:now()-(m.mvT||0)<.15?1:0})}
function rx(m){if(!S)return;
  if(m.t==='cy.hello'){S.id=m.id;S.room=m.room;if(m.prog&&typeof m.prog.cash==='number'){S.prog=Object.assign(blankProg(),m.prog);S.cash=S.prog.cash}else{const loc=loadLocal();S.prog=loc;S.cash=loc.cash}line(['Welcome to Neon Coast. City '+(m.room+1)+'.'],'sys');for(const p of m.players||[])upsertOther(p);return}
  if(m.t==='cy.snap'){const seen=new Set();for(const p of m.p){if(p.id===S.id)continue;seen.add(p.id);upsertOther(p)}for(const id of[...S.others.keys()])if(!seen.has(id))S.others.delete(id);for(const o of S.others.values()){}return}
  if(m.t==='cy.join'){if(m.p&&m.p.id!==S.id){upsertOther(m.p);line([m.p.n+' rolled into town'],'sys')}return}
  if(m.t==='cy.left'){const o=S.others.get(m.id);if(o){line([o.n+' left'],'sys');S.others.delete(m.id)}return}
  if(m.t==='cy.say'){const o=S.others.get(m.id);const b=el('b','',m.n+': ');line([b,m.text]);if(o){o.say=m.text;o.sayT=Date.now()+5000}else if(m.id===S.id){}return}
  if(m.t==='cy.err'){toast(m.err);return}}
function upsertOther(p){let o=S.others.get(p.id);if(!o){o={id:p.id,rx:p.x,ry:p.y,ra:p.a};S.others.set(p.id,o)}o.n=p.n;o.x=p.x;o.y=p.y;o.a=p.a;o.car=p.c;o.w=p.w||0;o.lk=p.lk;o.mv=p.mv}
function lerpOthers(dt){for(const o of S.others.values()){const k=1-Math.exp(-dt*10);o.rx+=(o.x-o.rx)*k;o.ry+=(o.y-o.ry)*k;o.ra+=angD(o.ra,o.a)*k}}
window.CYG={start,rx,_dbg:()=>S,_fn:{openPad,startRace,taxiToggle,deliverExport,toggleCar,enterCar,exitCar,phone,save,crime,attack,busted,wasted,newCar,closeMod,interact}};
})();
