(function(){
const G=window.WGEN,{T,N,ITEMS,RECIPES,NODE}=G;
const HATS=[['none','None'],['beanie','Beanie'],['cap','Cap'],['sprout','Sprout'],['band','Headband'],['helm','Road helmet'],['tophat','Top hat'],['crown','Crown']];
const COLS=['#4fb3ff','#ff6b6b','#ffd166','#3ddc97','#b388ff','#ff9f43','#f78fb3','#9be564','#e8e8e8','#5c6bc0','#26c6da','#8d6e63'];
const AN={1:{n:'Chicken',r:11},2:{n:'Boar',r:17},3:{n:'Wolf',r:16}};
const INK='#1b1d29';
const CSS=`
.wd{position:absolute;inset:0;overflow:hidden;background:#0d2a3a;font:600 14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#f1f3ea;user-select:none;-webkit-user-select:none;touch-action:none}
.wd canvas.wdc{position:absolute;inset:0;width:100%;height:100%;display:block;cursor:crosshair}
.wd .wp{background:rgba(16,22,20,.8);border:1px solid rgba(255,255,255,.09);border-radius:10px;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
.wd button{font:inherit;color:inherit;cursor:pointer}
.wd-map{position:absolute;left:10px;top:10px;width:150px;height:150px;padding:4px;box-sizing:content-box}
.wd-map canvas{width:150px;height:150px;border-radius:7px;display:block;image-rendering:pixelated}
.wd-map.big{width:min(70vh,80vw);height:min(70vh,80vw);left:50%;top:50%;transform:translate(-50%,-50%);z-index:30}
.wd-map.big canvas{width:100%;height:100%}
.wd-info{position:absolute;left:10px;top:172px;padding:6px 10px;font-size:12px;color:#c9d1c0}
.wd-info b{color:#f2b134}
.wd-bars{position:absolute;right:12px;bottom:12px;width:190px;padding:8px;display:grid;gap:6px}
.wd-bar{position:relative;height:18px;border-radius:5px;background:rgba(255,255,255,.08);overflow:hidden}
.wd-bar i{position:absolute;inset:0 auto 0 0;border-radius:5px;transition:width .25s}
.wd-bar span{position:absolute;left:8px;top:0;font-size:11px;line-height:18px;text-shadow:0 1px 2px #000}
.wd-bar.hp i{background:#79c95a}.wd-bar.fd i{background:#e5a03a}.wd-bar.wt i{background:#4aa8e3}
.wd-bar.low i{animation:wdpulse 1s infinite}
@keyframes wdpulse{50%{opacity:.45}}
.wd-hot{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);display:flex;gap:6px;padding:6px}
.wd-slot{position:relative;width:58px;height:58px;border-radius:8px;background:rgba(255,255,255,.06);border:2px solid transparent;display:grid;place-items:center;padding:0}
.wd-slot img{width:44px;height:44px;pointer-events:none}
.wd-slot .n{position:absolute;right:4px;bottom:2px;font-size:12px;text-shadow:0 1px 2px #000,0 0 3px #000}
.wd-slot .k{position:absolute;left:5px;top:2px;font-size:10px;color:#8f9a88}
.wd-slot.on{border-color:#f2b134;background:rgba(242,177,52,.16)}
.wd-slot.pick{border-color:#7fd4ff;background:rgba(127,212,255,.18)}
.wd-slot:hover{background:rgba(255,255,255,.12)}
.wd-prompt{position:absolute;left:50%;bottom:96px;transform:translateX(-50%);padding:6px 12px;font-size:13px;white-space:nowrap;pointer-events:none}
.wd-prompt kbd{display:inline-block;min-width:18px;text-align:center;padding:0 5px;margin-right:6px;border-radius:4px;background:#f2b134;color:#1a1a1a;font:800 12px/18px system-ui}
.wd-craftq{position:absolute;left:50%;bottom:84px;transform:translateX(-50%);width:200px;height:6px;border-radius:3px;background:rgba(255,255,255,.1);overflow:hidden}
.wd-craftq i{display:block;height:100%;background:#f2b134}
.wd-gain{position:absolute;right:12px;bottom:118px;display:flex;flex-direction:column;align-items:flex-end;gap:4px;pointer-events:none}
.wd-gain div{padding:4px 10px;border-radius:7px;background:rgba(16,22,20,.78);font-size:13px;display:flex;align-items:center;gap:6px;animation:wdin .2s}
.wd-gain img{width:20px;height:20px}
@keyframes wdin{from{transform:translateX(16px);opacity:0}}
.wd-chat{position:absolute;left:10px;bottom:12px;width:min(340px,40vw);display:flex;flex-direction:column;gap:3px}
.wd-log{display:flex;flex-direction:column;gap:2px;max-height:180px;overflow:hidden;justify-content:flex-end}
.wd-log div{font-size:13px;text-shadow:0 1px 2px #000,0 0 4px #000;transition:opacity .6s;overflow-wrap:anywhere}
.wd-log div.sys{color:#a9b5a2;font-style:italic}.wd-log div.kill{color:#ff9b8a}
.wd-log b{color:#f2b134}
.wd-chat.open .wd-log div{opacity:1!important}
.wd-chat input{display:none;padding:7px 10px;border-radius:8px;border:1px solid rgba(255,255,255,.15);background:rgba(16,22,20,.9);color:#fff;font:inherit;outline:none}
.wd-chat.open input{display:block}
.wd-inv{position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:rgba(5,10,8,.45);z-index:20}
.wd-inv.on{display:flex}
.wd-invbox{display:flex;gap:12px;max-width:96vw;max-height:92%;padding:12px;flex-wrap:wrap;justify-content:center;overflow:auto}
.wd-col{display:flex;flex-direction:column;gap:8px;min-width:0}
.wd-col h3{margin:0;font-size:15px;font-weight:800;color:#f2b134}
.wd-grid{display:grid;grid-template-columns:repeat(6,58px);gap:6px}
.wd-sep{height:1px;background:rgba(255,255,255,.1);margin:2px 0}
.wd-detail{min-height:34px;display:flex;align-items:center;gap:8px;font-size:13px;color:#c9d1c0}
.wd-detail button,.wd-btn{padding:7px 12px;border-radius:8px;border:0;background:#2e3b33;font-weight:700}
.wd-detail button:hover,.wd-btn:hover{background:#3d4d43}
.wd-btn.go{background:#f2b134;color:#1d1a10}.wd-btn.go:hover{background:#ffc552}
.wd-craft{width:300px;display:flex;flex-direction:column;gap:6px}
.wd-craft .list{display:flex;flex-direction:column;gap:4px;overflow:auto;max-height:min(62vh,520px);padding-right:4px}
.wd-rc{display:grid;grid-template-columns:38px 1fr;gap:8px;align-items:center;text-align:left;padding:5px 8px;border-radius:8px;border:0;background:rgba(255,255,255,.05)}
.wd-rc:hover{background:rgba(255,255,255,.1)}
.wd-rc.no{opacity:.5}
.wd-rc img{width:36px;height:36px}
.wd-rc .nm{font-size:13px}
.wd-rc .cost{font-size:11px;color:#a9b5a2;font-weight:600}
.wd-rc .cost .miss{color:#ff8a7a}
.wd-rc .st{font-size:10px;color:#7fd4ff}
.wd-cont{display:none}
.wd-cont.on{display:flex}
.wd-tabs{display:flex;gap:4px}
.wd-tabs button{flex:1;padding:6px;border-radius:7px;border:0;background:rgba(255,255,255,.05);font-size:12px}
.wd-tabs button.on{background:#f2b134;color:#1d1a10}
.wd-over{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;z-index:40}
.wd-dead{background:radial-gradient(circle at 50% 45%,rgba(60,8,8,.55),rgba(0,0,0,.82))}
.wd-dead .card{text-align:center;padding:26px 30px;display:flex;flex-direction:column;gap:12px;align-items:center}
.wd-dead h2{margin:0;font-size:34px;font-weight:900;letter-spacing:-.5px}
.wd-dead p{margin:0;color:#d5c9c4}
.wd-title{background:linear-gradient(180deg,rgba(6,22,32,.25),rgba(6,22,32,.82));overflow:auto}
.wd-title .tc{display:grid;grid-template-columns:auto 1fr;gap:28px;align-items:center;max-width:820px;padding:20px}
.wd-title h1{margin:0;font-size:clamp(40px,8vw,78px);line-height:.9;font-weight:900;letter-spacing:-2px;color:#f4f1e4;text-shadow:0 4px 0 #0b3346,0 10px 30px rgba(0,0,0,.4)}
.wd-title .sub{margin:10px 0 18px;font-size:16px;color:#cfe0d6;max-width:440px;font-weight:600}
.wd-title .prev{width:200px;height:220px;border-radius:18px;background:radial-gradient(circle at 50% 70%,#2f7d5b,#18452f);box-shadow:inset 0 -18px 0 rgba(0,0,0,.18)}
.wd-sw{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 12px}
.wd-sw button{width:30px;height:30px;border-radius:50%;border:3px solid rgba(255,255,255,.15);padding:0}
.wd-sw button.on{border-color:#fff;transform:scale(1.1)}
.wd-hats{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 16px}
.wd-hats button{padding:6px 10px;border-radius:999px;border:0;background:rgba(255,255,255,.08);font-size:12px}
.wd-hats button.on{background:#f2b134;color:#1d1a10}
.wd-title .lab{font-size:12px;color:#9fb5a8;font-weight:700}
.wd-title .how{margin-top:16px;font-size:12px;color:#9fb5a8;line-height:1.6;max-width:460px}
.wd-play{font-size:18px!important;padding:12px 30px!important;border-radius:12px!important}
.wd.lobby .wd-map,.wd.lobby .wd-info,.wd.lobby .wd-hot,.wd.lobby .wd-bars,.wd.lobby .wd-mob,.wd.lobby .wd-chat{display:none!important}
body.wd-on .vfab{display:none!important}
.wd-mob{display:none}
.wd.touch .wd-mob{display:block}
.wd-stick{position:absolute;left:18px;bottom:96px;width:130px;height:130px;border-radius:50%;background:rgba(255,255,255,.07);border:2px solid rgba(255,255,255,.12)}
.wd-stick i{position:absolute;left:40px;top:40px;width:50px;height:50px;border-radius:50%;background:rgba(255,255,255,.28)}
.wd-mb{position:absolute;border-radius:50%;border:0;background:rgba(16,22,20,.7);border:2px solid rgba(255,255,255,.15);font-weight:800;font-size:13px;display:grid;place-items:center;text-align:center;line-height:1.1}
.wd-mb.hit{right:22px;bottom:110px;width:92px;height:92px;background:rgba(242,177,52,.3);border-color:rgba(242,177,52,.7)}
.wd-mb.use{right:126px;bottom:96px;width:62px;height:62px}
.wd-mb.bag{right:126px;bottom:168px;width:52px;height:52px;font-size:11px}
.wd-mb.ch{right:22px;bottom:214px;width:48px;height:48px;font-size:11px}
.wd.touch .wd-chat{bottom:auto;top:200px;width:min(260px,55vw)}
.wd.touch .wd-bars{right:auto;left:50%;transform:translateX(-50%);bottom:auto;top:10px;width:180px;grid-template-columns:1fr 1fr 1fr;gap:4px;padding:5px}
.wd.touch .wd-bar{height:14px}.wd.touch .wd-bar span{font-size:9px;line-height:14px;left:4px}
.wd.touch .wd-map{width:96px;height:96px}.wd.touch .wd-map canvas{width:96px;height:96px}
.wd.touch .wd-info{top:114px}
.wd.touch .wd-slot{width:48px;height:48px}.wd.touch .wd-slot img{width:34px;height:34px}
.wd.touch .wd-grid{grid-template-columns:repeat(6,48px)}
.wd.touch .wd-craft{width:min(300px,92vw)}
.wd.touch .wd-prompt{bottom:auto;top:44%;}
.wd.touch .wd-gain{bottom:auto;top:120px}
@media (max-width:640px){.wd-title .tc{grid-template-columns:1fr;justify-items:center;text-align:center}.wd-sw,.wd-hats{justify-content:center}.wd-title .sub{margin-left:auto;margin-right:auto}}
`;

function hx(c,a){const n=parseInt(c.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;if(a>0){r+=(255-r)*a;g+=(255-g)*a;b+=(255-b)*a}else{r*=1+a;g*=1+a;b*=1+a}return'rgb('+(r|0)+','+(g|0)+','+(b|0)+')'}
function ell(c,x,y,rx,ry,rot){c.beginPath();c.ellipse(x,y,rx,ry,rot||0,0,Math.PI*2)}
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h)}
function fs(c,f,s,lw){if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=lw||2;c.stroke()}}

function rockShape(c,x,y,r,seed,col,hi){c.beginPath();for(let i=0;i<9;i++){const a=i/9*Math.PI*2,k=r*(.78+G.hash(i,seed|0,3)*.3);c[i?'lineTo':'moveTo'](x+Math.cos(a)*k,y+Math.sin(a)*k*.82)}c.closePath();fs(c,col,INK,2.5);
  c.save();c.clip();c.fillStyle=hi;ell(c,x-r*.28,y-r*.32,r*.55,r*.32,-.4);c.fill();c.restore()}

function icon(c,id,s){c.save();c.scale(s/64,s/64);c.lineJoin='round';c.lineCap='round';
  const stick=(x1,y1,x2,y2,w,col)=>{c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.lineWidth=w+4;c.strokeStyle=INK;c.stroke();c.lineWidth=w;c.strokeStyle=col||'#9a6a3c';c.stroke()};
  const metal=id[0]==='m'&&id!=='metal'&&id!=='meat';
  switch(id){
    case'rock':rockShape(c,32,34,20,4,'#9aa0a6','#c5cad0');break;
    case'hatchet':case'mhatchet':stick(16,52,44,14,6);c.beginPath();c.moveTo(36,8);c.quadraticCurveTo(58,10,56,30);c.lineTo(42,24);c.closePath();fs(c,metal?'#c9d3dc':'#8e9399',INK,3);break;
    case'pick':case'mpick':stick(18,54,40,14,6);c.beginPath();c.moveTo(12,22);c.quadraticCurveTo(36,2,58,26);c.quadraticCurveTo(36,14,12,22);fs(c,metal?'#c9d3dc':'#8e9399',INK,3);break;
    case'spear':stick(10,56,50,12,5);c.beginPath();c.moveTo(46,16);c.lineTo(58,4);c.lineTo(52,20);c.closePath();fs(c,'#b8bec4',INK,2.5);break;
    case'sword':stick(14,52,22,44,6,'#5a3d22');c.beginPath();c.moveTo(20,38);c.lineTo(50,8);c.lineTo(56,8);c.lineTo(56,14);c.lineTo(26,44);c.closePath();fs(c,'#dfe6ec',INK,2.5);stick(16,36,28,48,4,'#7a7f86');break;
    case'bow':c.beginPath();c.arc(20,32,26,-1.2,1.2);c.lineWidth=9;c.strokeStyle=INK;c.stroke();c.lineWidth=5;c.strokeStyle='#9a6a3c';c.stroke();c.beginPath();c.moveTo(20+26*Math.cos(-1.2),32+26*Math.sin(-1.2));c.lineTo(20+26*Math.cos(1.2),32+26*Math.sin(1.2));c.lineWidth=1.5;c.strokeStyle='#e8e1cf';c.stroke();break;
    case'pistol':rr(c,10,20,42,12,3);fs(c,'#555b63',INK,3);rr(c,12,28,12,24,3);fs(c,'#6b4a2e',INK,3);rr(c,44,18,12,8,2);fs(c,'#7d848c',INK,2);break;
    case'arrow':stick(12,52,48,16,3,'#b58a5a');c.beginPath();c.moveTo(44,14);c.lineTo(56,8);c.lineTo(50,20);c.closePath();fs(c,'#aeb4ba',INK,2);c.beginPath();c.moveTo(12,52);c.lineTo(8,46);c.moveTo(12,52);c.lineTo(18,56);c.lineWidth=4;c.strokeStyle='#e85d4a';c.stroke();break;
    case'ammo':for(let i=0;i<3;i++){rr(c,14+i*13,18+(i%2)*6,10,30,4);fs(c,'#d9a441',INK,2.5);ell(c,19+i*13,20+(i%2)*6,4,5);fs(c,'#b0743a')}break;
    case'satchel':rr(c,12,20,40,30,8);fs(c,'#8a6a45',INK,3);rr(c,12,30,40,8,0);fs(c,'#c94b3c');c.beginPath();c.moveTo(32,20);c.quadraticCurveTo(40,6,50,10);c.lineWidth=3;c.strokeStyle='#ddd';c.stroke();ell(c,50,10,3,3);fs(c,'#ff5533');break;
    case'wood':for(const[x,y]of[[22,40],[42,40],[32,24]]){ell(c,x,y,12,12);fs(c,'#b07a45',INK,3);ell(c,x,y,6,6);fs(c,null,'#7d522a',2)}break;
    case'stone':rockShape(c,22,42,13,1,'#9aa0a6','#c5cad0');rockShape(c,42,40,14,2,'#8d939a','#b8bec5');rockShape(c,32,24,12,3,'#a4aab0','#cdd2d8');break;
    case'ore':rockShape(c,32,34,22,5,'#7d7570','#a49a92');for(const[x,y]of[[24,30],[38,38],[30,44],[42,26]]){ell(c,x,y,4,3);fs(c,'#e08a3c')}break;
    case'metal':for(const[x,y,r]of[[20,40,.3],[40,44,-.4],[32,26,.1]]){c.save();c.translate(x,y);c.rotate(r);rr(c,-12,-7,24,14,3);fs(c,'#b6c0c8',INK,3);c.restore()}break;
    case'cloth':rr(c,12,18,40,30,6);fs(c,'#e9dfc8',INK,3);c.setLineDash([4,4]);c.beginPath();c.moveTo(16,33);c.lineTo(48,33);c.lineWidth=2;c.strokeStyle='#b8a888';c.stroke();c.setLineDash([]);break;
    case'scrap':c.beginPath();for(let i=0;i<16;i++){const a=i/16*Math.PI*2,r=i%2?16:22;c[i?'lineTo':'moveTo'](32+Math.cos(a)*r,32+Math.sin(a)*r)}c.closePath();fs(c,'#a2855f',INK,3);ell(c,32,32,7,7);fs(c,'#5e4a33');break;
    case'charcoal':rockShape(c,24,40,12,7,'#2f3033','#55575c');rockShape(c,40,36,13,8,'#36373a','#5c5e63');break;
    case'berries':for(const[x,y]of[[26,36],[38,36],[32,26],[32,44],[22,26]]){ell(c,x,y,8,8);fs(c,'#c2185b',INK,2.5);ell(c,x-2,y-3,2.5,2);fs(c,'rgba(255,255,255,.6)')}c.beginPath();c.ellipse(44,20,10,5,-.6,0,7);fs(c,'#4caf50',INK,2);break;
    case'meat':case'cooked':stick(42,22,54,10,6,'#efe6d6');ell(c,30,36,20,15,-.6);fs(c,id==='meat'?'#e57373':'#9c5a2e',INK,3);ell(c,26,32,8,5,-.6);fs(c,id==='meat'?'#f8bbbb':'#c07a44');break;
    case'bandage':rr(c,12,20,40,24,10);fs(c,'#f4f4f0',INK,3);rr(c,28,20,8,24,0);fs(c,'#e85d4a');break;
    case'wall':rr(c,8,10,48,44,4);fs(c,'#b07a45',INK,3);for(let i=1;i<4;i++){c.beginPath();c.moveTo(8,10+i*11);c.lineTo(56,10+i*11);c.lineWidth=2;c.strokeStyle='#7d522a';c.stroke()}break;
    case'swall':rr(c,8,10,48,44,4);fs(c,'#9aa0a6',INK,3);for(let r=0;r<4;r++)for(let k=0;k<3;k++){rr(c,10+k*16-(r%2)*8,12+r*10.5,14,8,2);fs(c,null,'#6b7076',1.5)}break;
    case'door':case'mdoor':rr(c,14,6,36,52,4);fs(c,id==='door'?'#a46b3a':'#8d969f',INK,3);ell(c,42,34,3,3);fs(c,'#f2b134');if(id==='mdoor')for(const[x,y]of[[18,10],[46,10],[18,54],[46,54]]){ell(c,x,y,2,2);fs(c,'#555')}break;
    case'floor':rr(c,6,14,52,36,4);fs(c,'#c89662',INK,3);for(let i=1;i<4;i++){c.beginPath();c.moveTo(6+i*13,14);c.lineTo(6+i*13,50);c.lineWidth=2;c.strokeStyle='#8f6236';c.stroke()}break;
    case'fire':for(let i=0;i<7;i++){const a=i/7*Math.PI*2;ell(c,32+Math.cos(a)*20,40+Math.sin(a)*12,6,5);fs(c,'#8d939a',INK,2)}stick(20,44,44,34,6);stick(22,34,44,46,6);c.beginPath();c.moveTo(32,14);c.quadraticCurveTo(44,30,32,40);c.quadraticCurveTo(20,30,32,14);fs(c,'#ff9f1c',INK,2);break;
    case'furn':rr(c,12,12,40,42,12);fs(c,'#8d939a',INK,3);rr(c,22,30,20,16,6);fs(c,'#ff8a1c',INK,2);break;
    case'box':rr(c,8,16,48,36,5);fs(c,'#b07a45',INK,3);rr(c,8,16,48,10,4);fs(c,'#946234',INK,2);for(const x of[10,50]){rr(c,x-2,16,6,36,2);fs(c,'#7d848c')}break;
    case'bag':rr(c,10,14,44,38,12);fs(c,'#3f6fb6',INK,3);rr(c,14,16,36,12,6);fs(c,'#e9e3d2',INK,2);break;
    case'bench':rr(c,6,22,52,22,4);fs(c,'#9a6a3c',INK,3);stick(12,44,12,56,4,'#7d522a');stick(52,44,52,56,4,'#7d522a');rr(c,16,14,14,10,2);fs(c,'#8e9399',INK,2);break;
    case'tc':rr(c,14,6,36,52,5);fs(c,'#6d4a2c',INK,3);c.beginPath();c.moveTo(32,6);c.lineTo(32,58);c.lineWidth=2;c.strokeStyle=INK;c.stroke();ell(c,26,16,3,3);fs(c,'#59d36a');break;
    default:ell(c,32,32,18,18);fs(c,'#888',INK,3)}
  c.restore()}
const ICONS={};function iconURL(id){if(ICONS[id])return ICONS[id];const cv=document.createElement('canvas');cv.width=cv.height=96;icon(cv.getContext('2d'),id,96);return ICONS[id]=cv.toDataURL()}
const ICV={};function iconCanvas(id){if(ICV[id])return ICV[id];const cv=document.createElement('canvas');cv.width=cv.height=64;icon(cv.getContext('2d'),id,64);return ICV[id]=cv}

function hat(c,h,y,col){c.save();c.translate(0,y);c.lineJoin='round';
  switch(h){
    case'beanie':c.beginPath();c.moveTo(-17,6);c.quadraticCurveTo(-17,-16,0,-16);c.quadraticCurveTo(17,-16,17,6);c.closePath();fs(c,'#e85d4a',INK,3);rr(c,-19,0,38,9,4);fs(c,'#c4402f',INK,3);ell(c,0,-18,5,5);fs(c,'#f6efe3',INK,2.5);break;
    case'cap':c.beginPath();c.moveTo(-17,6);c.quadraticCurveTo(-17,-14,0,-14);c.quadraticCurveTo(17,-14,17,6);c.closePath();fs(c,'#2f6fd6',INK,3);ell(c,8,7,16,5);fs(c,'#2a5fb8',INK,3);break;
    case'sprout':c.beginPath();c.moveTo(0,4);c.quadraticCurveTo(-2,-8,2,-14);c.lineWidth=3;c.strokeStyle='#3a7d2c';c.stroke();ell(c,-7,-14,8,4,-.5);fs(c,'#6cc24a',INK,2);ell(c,9,-16,8,4,.5);fs(c,'#7fd35a',INK,2);break;
    case'band':rr(c,-20,4,40,8,3);fs(c,'#e85d4a',INK,2.5);c.beginPath();c.moveTo(18,8);c.lineTo(26,4);c.moveTo(18,9);c.lineTo(25,14);c.lineWidth=3;c.strokeStyle='#e85d4a';c.stroke();break;
    case'helm':c.beginPath();c.moveTo(-20,8);c.quadraticCurveTo(-20,-16,0,-16);c.quadraticCurveTo(20,-16,20,8);c.closePath();fs(c,'#c7ccd1',INK,3);rr(c,-22,4,44,6,3);fs(c,'#9aa1a8',INK,2.5);c.fillStyle='#f2b134';c.fillRect(-6,-10,12,5);break;
    case'tophat':rr(c,-12,-22,24,26,3);fs(c,'#26262e',INK,3);rr(c,-12,-4,24,5,0);fs(c,'#b03a48');ell(c,0,5,20,4);fs(c,'#26262e',INK,3);break;
    case'crown':c.beginPath();c.moveTo(-14,6);c.lineTo(-16,-10);c.lineTo(-7,-2);c.lineTo(0,-14);c.lineTo(7,-2);c.lineTo(16,-10);c.lineTo(14,6);c.closePath();fs(c,'#f2c230',INK,3);ell(c,0,-1,2.5,2.5);fs(c,'#e85d4a');break}
  c.restore()}

function blob(c,x,y,look,o){const col=(look&&look.col)||'#4fb3ff',t=o.t||0,aim=o.aim||0,ax=Math.cos(aim),ay=Math.sin(aim);
  c.save();c.translate(x,y);if(o.sc)c.scale(o.sc,o.sc);c.lineJoin='round';
  c.fillStyle='rgba(0,0,0,.22)';ell(c,0,2,21,7);c.fill();
  const ph=o.mv?Math.sin(t*15):0,b=o.mv?Math.abs(Math.sin(t*15))*2.5:Math.sin(t*2.2)*.8;
  ell(c,-9,-1+ph*2.2,8,5);fs(c,'#2a2d3d',INK,2);ell(c,9,-1-ph*2.2,8,5);fs(c,'#2a2d3d',INK,2);
  const hand=[ax*21,-18+ay*7];const sw=o.swing?Math.sin(Math.min(1,o.swing)*Math.PI)*1.5:0;
  const drawHeld=()=>{if(!o.held)return;const ic=iconCanvas(o.held),it=ITEMS[o.held];c.save();c.translate(hand[0],hand[1]);
    const fl=ax<0;c.rotate(aim+(it&&it.k==='tool'?(fl?1:-1)*(.9-sw):0));if(it&&it.k==='gun'){c.drawImage(ic,0,-14,30,30)}else{c.rotate(Math.PI/4*(fl?-1:1));if(fl)c.scale(1,-1);c.drawImage(ic,-6,-26,30,30)}c.restore()};
  if(ay<-.35)drawHeld();
  rr(c,-20,-47-b,40,44+b,[19,19,15,15]);fs(c,col,INK,3);
  c.save();c.clip();ell(c,0,-14,14,10);c.fillStyle='rgba(255,255,255,.28)';c.fill();ell(c,-10,-38-b,5,8,-.5);c.fillStyle='rgba(255,255,255,.35)';c.fill();
  c.fillStyle='rgba(0,0,0,.12)';c.fillRect(-20,-10,40,8);c.restore();
  if(ay>-.6){const ex=ax*5,ey=ay*2-b*.5,blink=((t+(o.seed||0))%3.7)<.12;
    for(const s of[-1,1]){const px=s*8+ex,py=-31+ey;if(blink){c.beginPath();c.moveTo(px-5,py);c.lineTo(px+5,py);c.lineWidth=2.5;c.strokeStyle=INK;c.stroke();continue}
      ell(c,px,py,6.5,8);fs(c,'#fff',INK,2.2);ell(c,px+ax*2.4,py+ay*2.4+1,3.3,3.8);fs(c,INK);ell(c,px+ax*2.4-1.2,py+ay*2.4-.6,1.1,1.1);fs(c,'#fff')}
    c.fillStyle='rgba(255,120,140,.35)';ell(c,-13+ex*.5,-21,4,2.5);c.fill();ell(c,13+ex*.5,-21,4,2.5);c.fill()}
  hat(c,(look&&look.hat)||'none',-47-b,col);
  ell(c,hand[0],hand[1],5.5,5.5);fs(c,hx(col,-.18),INK,2.2);
  if(ay>=-.35)drawHeld();
  if(o.hurt>0){c.globalCompositeOperation='source-atop';c.fillStyle='rgba(255,60,60,'+o.hurt*.6+')';c.fillRect(-30,-70,60,80)}
  c.restore()}

function animal(c,a,t){const k=a.k,step=a.mv?Math.sin(t*16+a.id):0;c.save();c.translate(a.rx,a.ry);c.fillStyle='rgba(0,0,0,.2)';ell(c,0,4,k===1?11:20,k===1?5:8);c.fill();c.rotate(a.aim);c.lineJoin='round';
  if(k===1){ell(c,-3,-6+step,6,3);fs(c,'#e6dccb');ell(c,-3,6-step,6,3);fs(c,'#e6dccb');ell(c,0,0,11,8);fs(c,'#f4efe4',INK,2.5);ell(c,10,0,6,5.5);fs(c,'#f4efe4',INK,2.5);ell(c,9,-4,2.8,2);fs(c,'#e04b3a');c.beginPath();c.moveTo(15,-2);c.lineTo(20,0);c.lineTo(15,2);fs(c,'#f2b134',INK,1.5);ell(c,11,-1.5,1.3,1.3);fs(c,INK)}
  else{const body=k===2?'#8a6448':'#7f868e',dark=k===2?'#5e4330':'#5a6068';
    for(const[i,[lx,ly]]of[[-10,-9],[-10,9],[9,-9],[9,9]].entries()){ell(c,lx+(i%2?step:-step)*3,ly,5,3.5);fs(c,dark,INK,1.5)}
    if(k===3){c.beginPath();c.moveTo(-17,0);c.quadraticCurveTo(-28,step*5,-31,2);c.lineWidth=7;c.strokeStyle=INK;c.stroke();c.lineWidth=4;c.strokeStyle=body;c.stroke()}
    ell(c,0,0,k===2?19:18,k===2?12:9.5);fs(c,body,INK,2.5);ell(c,-3,0,10,5);fs(c,k===2?'#9b7458':'#949ba3');
    ell(c,18,0,9,k===2?8:6.5);fs(c,body,INK,2.5);
    if(k===2){ell(c,26,0,4.5,5);fs(c,'#d9a998',INK,2);c.fillStyle='#f4efe4';c.fillRect(22,-7,4,2);c.fillRect(22,5,4,2)}
    else{c.beginPath();c.moveTo(14,-5);c.lineTo(12,-12);c.lineTo(19,-6);fs(c,dark,INK,1.5);c.beginPath();c.moveTo(14,5);c.lineTo(12,12);c.lineTo(19,6);fs(c,dark,INK,1.5);ell(c,27,0,3,2.6);fs(c,INK)}
    ell(c,20,-3,1.6,1.6);fs(c,k===3?'#ffd54a':INK);ell(c,20,3,1.6,1.6);fs(c,k===3?'#ffd54a':INK)}
  c.restore()}

const AUD={ctx:null,on:true,v:.22,
  init(){if(this.ctx)return;try{this.ctx=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}},
  noise(dur,f,q,g,type){const a=this.ctx;if(!a||!this.on)return;const n=a.createBuffer(1,Math.ceil(a.sampleRate*dur),a.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)**2;
    const s=a.createBufferSource();s.buffer=n;const fl=a.createBiquadFilter();fl.type=type||'bandpass';fl.frequency.value=f;fl.Q.value=q||1;const gg=a.createGain();gg.gain.value=g*this.v;s.connect(fl);fl.connect(gg);gg.connect(a.destination);s.start()},
  tone(f1,f2,dur,g,type){const a=this.ctx;if(!a||!this.on)return;const o=a.createOscillator(),gg=a.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f1,a.currentTime);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),a.currentTime+dur);gg.gain.setValueAtTime(g*this.v,a.currentTime);gg.gain.exponentialRampToValueAtTime(.001,a.currentTime+dur);o.connect(gg);gg.connect(a.destination);o.start();o.stop(a.currentTime+dur)},
  play(k,vol){vol=vol==null?1:vol;if(vol<.05)return;
    if(k==='tree'){this.noise(.09,700,2,1.4*vol);this.tone(180,120,.08,.4*vol,'triangle')}
    else if(k==='stone'||k==='ore'){this.noise(.06,2600,3,1.2*vol);this.tone(900,600,.05,.15*vol,'square')}
    else if(k==='hit'){this.tone(160,60,.12,.9*vol,'triangle');this.noise(.05,900,1,.6*vol)}
    else if(k==='swish'){this.noise(.08,1800,.6,.35*vol,'highpass')}
    else if(k==='pistol'){this.noise(.16,1400,.5,2*vol,'lowpass');this.tone(140,50,.12,.6*vol,'square')}
    else if(k==='bow'){this.tone(320,140,.14,.5*vol,'triangle')}
    else if(k==='boom'){this.noise(.9,300,.4,3*vol,'lowpass');this.tone(80,30,.6,1.2*vol)}
    else if(k==='build'){this.tone(240,200,.06,.6*vol,'square');setTimeout(()=>this.tone(220,180,.06,.5*vol,'square'),90)}
    else if(k==='pick'){this.tone(660,990,.09,.35*vol)}
    else if(k==='door'){this.tone(200,140,.15,.4*vol,'sawtooth')}
    else if(k==='eat'){this.noise(.1,1200,2,.5*vol);setTimeout(()=>this.noise(.1,1100,2,.5*vol),130)}
    else if(k==='drink'){this.tone(500,300,.1,.3*vol);setTimeout(()=>this.tone(480,280,.1,.3*vol),120)}
    else if(k==='made'){this.tone(523,784,.12,.3*vol)}
    else if(k==='break'){this.noise(.35,500,.6,1.6*vol,'lowpass')}
    else if(k==='die'){this.tone(300,80,.5,.6*vol,'triangle')}}};

function start(box,api){
  if(!document.getElementById('wdcss')){const st=document.createElement('style');st.id='wdcss';st.textContent=CSS;document.head.append(st)}
  const touch=matchMedia('(pointer:coarse)').matches||('ontouchstart' in window&&innerWidth<1000);
  const root=document.createElement('div');root.className='wd'+(touch?' touch':'');document.body.classList.add('wd-on');box.style.position='relative';box.append(root);
  root.innerHTML=`<canvas class="wdc"></canvas>
  <div class="wd-map wp"><canvas width="256" height="256"></canvas></div><div class="wd-info wp"></div>
  <div class="wd-chat"><div class="wd-log"></div><input maxlength="140" placeholder="Say something, Enter to send"></div>
  <div class="wd-gain"></div><div class="wd-prompt wp" hidden></div><div class="wd-craftq" hidden><i></i></div>
  <div class="wd-hot wp"></div>
  <div class="wd-bars wp"><div class="wd-bar hp"><i></i><span>Health</span></div><div class="wd-bar fd"><i></i><span>Food</span></div><div class="wd-bar wt"><i></i><span>Water</span></div></div>
  <div class="wd-mob"><div class="wd-stick"><i></i></div><button class="wd-mb hit">Hit</button><button class="wd-mb use">Use</button><button class="wd-mb bag">Bag</button><button class="wd-mb ch">Chat</button></div>
  <div class="wd-inv"><div class="wd-invbox"><div class="wd-col wp" style="padding:12px"><h3>Inventory</h3><div class="wd-grid main"></div><div class="wd-sep"></div><div class="wd-grid hot2"></div><div class="wd-detail"></div></div>
    <div class="wd-col wp wd-cont" style="padding:12px"><h3 class="ct"></h3><div class="wd-grid cgrid"></div><button class="wd-btn takeall">Take all</button></div>
    <div class="wd-col wp wd-craft" style="padding:12px"><h3>Crafting</h3><div class="wd-tabs"></div><div class="list"></div><button class="wd-btn qx" hidden>Cancel last craft</button></div></div></div>`;
  const $=s=>root.querySelector(s);
  const cv=$('.wdc'),c=cv.getContext('2d');
  const S={on:false,me:0,x:0,y:0,sx:0,sy:0,inv:[],sel:0,aim:0,hp:100,food:70,water:70,dead:false,world:null,st:new Map(),grid:new Map(),dead_n:new Set(),pl:new Map(),an:new Map(),en:new Map(),sh:new Map(),who:new Map(),
    look:{col:'#4fb3ff',hat:'none'},off:0,keys:{},mouse:{x:0,y:0,down:false,in:false},fire:false,mx:0,my:0,sent:'',sentT:0,parts:[],shake:0,open:null,pick:null,detail:null,tab:'all',q:null,lastInv:null,online:0,invOpen:false,chatOpen:false,hurt:0,lastHp:100,light:[],flash:[],mine:new Set(),mapBig:false,kills:[]};
  try{const sv=JSON.parse(localStorage.getItem('wdlook')||'null');if(sv&&COLS.includes(sv.col))S.look.col=sv.col;if(sv&&HATS.some(h=>h[0]===sv.hat))S.look.hat=sv.hat}catch(e){}
  let W=0,H=0,dpr=1,scale=1,raf=0,stopped=false;
  function size(){const r=root.getBoundingClientRect();W=Math.max(1,r.width);H=Math.max(1,r.height);dpr=Math.min(2,devicePixelRatio||1);cv.width=W*dpr|0;cv.height=H*dpr|0;scale=Math.max(.5,Math.min(1.35,Math.max(W,H)/(touch?1050:1500)))}
  const ro=new ResizeObserver(size);ro.observe(root);size();

  const chunks=new Map(),CS=16;
  function tileCol(t){return['#1f6390','#3386b8','#e4cc93','#8c918a','#4f8f3f','#67a94b'][t]}
  function chunk(cx,cy){const k=cx+','+cy;let ch=chunks.get(k);if(ch){chunks.delete(k);chunks.set(k,ch);return ch}
    const R=.5,cvs=document.createElement('canvas');cvs.width=cvs.height=CS*T*R;const g=cvs.getContext('2d');g.scale(R,R);const w=S.world;
    g.fillStyle=tileCol(0);g.fillRect(0,0,CS*T,CS*T);
    const pass=(test,col,rad,jit)=>{g.fillStyle=col;for(let ty=cy*CS-1;ty<=cy*CS+CS;ty++)for(let tx=cx*CS-1;tx<=cx*CS+CS;tx++){const t=w.tile(tx,ty);if(!test(t))continue;
      const h=G.hash(tx,ty,w.seed+31);g.beginPath();g.arc((tx-cx*CS)*T+T/2+(h-.5)*jit,(ty-cy*CS)*T+T/2+(G.hash(tx,ty,w.seed+32)-.5)*jit,T*(rad+h*.08),0,7);g.fill()}};
    pass(t=>t>=1,tileCol(1),.74,10);pass(t=>t>=2,tileCol(2),.72,8);pass(t=>t===5||t===4,tileCol(5),.7,8);pass(t=>t===4,tileCol(4),.66,10);pass(t=>t===3,tileCol(3),.7,8);
    for(let ty=cy*CS;ty<cy*CS+CS;ty++)for(let tx=cx*CS;tx<cx*CS+CS;tx++){const t=w.tile(tx,ty),bx=(tx-cx*CS)*T,by=(ty-cy*CS)*T;
      for(let i=0;i<5;i++){const h=G.hash(tx*7+i,ty*13,w.seed+40),h2=G.hash(tx*5,ty*11+i,w.seed+41),x=bx+h*T,y=by+h2*T;
        if(t===5||t===4){if(h<.5){g.strokeStyle=t===4?'#3d7a31':'#7cbc5c';g.lineWidth=2.5;g.beginPath();g.moveTo(x,y);g.lineTo(x-3,y-7);g.moveTo(x,y);g.lineTo(x+3,y-8);g.stroke()}}
        else if(t===2){g.fillStyle=h<.5?'#d3b97f':'#efdcae';g.beginPath();g.arc(x,y,2,0,7);g.fill()}
        else if(t===3){if(h<.4){g.strokeStyle='#767b75';g.lineWidth=2;g.beginPath();g.moveTo(x,y);g.lineTo(x+8,y+4);g.stroke()}else{g.fillStyle='#9ea39c';g.beginPath();g.arc(x,y,2.5,0,7);g.fill()}}
        else if(t===1&&h<.2){g.strokeStyle='rgba(255,255,255,.12)';g.lineWidth=2;g.beginPath();g.moveTo(x-6,y);g.quadraticCurveTo(x,y-4,x+6,y);g.stroke()}}
      if(t===4&&G.hash(tx,ty,w.seed+50)<.35){g.fillStyle='rgba(30,70,25,.35)';g.beginPath();g.arc(bx+T/2,by+T/2,T*.45,0,7);g.fill()}}
    chunks.set(k,cvs);if(chunks.size>30)chunks.delete(chunks.keys().next().value);return cvs}
  let mini=null;
  function buildMini(){const w=S.world,m=$('.wd-map canvas'),g=m.getContext('2d'),img=g.createImageData(N,N);
    const cols=[[31,99,144],[51,134,184],[228,204,147],[140,145,138],[79,143,63],[103,169,75]];
    for(let i=0;i<N*N;i++){const cl=cols[w.tiles[i]];img.data[i*4]=cl[0];img.data[i*4+1]=cl[1];img.data[i*4+2]=cl[2];img.data[i*4+3]=255}
    const tmp=document.createElement('canvas');tmp.width=tmp.height=N;tmp.getContext('2d').putImageData(img,0,0);mini=tmp}
  function drawMini(){const m=$('.wd-map canvas'),g=m.getContext('2d');if(!mini)return;g.imageSmoothingEnabled=false;g.clearRect(0,0,256,256);g.drawImage(mini,0,0,256,256);const k=256/(N*T);
    g.fillStyle='rgba(242,177,52,.9)';for(const s of S.st.values())if(S.mine.has(s.id)){g.fillRect(s.tx*T*k-3,s.ty*T*k-3,6,6)}
    g.save();g.translate(S.x*k,S.y*k);g.rotate(S.aim);g.beginPath();g.moveTo(9,0);g.lineTo(-6,-6);g.lineTo(-3,0);g.lineTo(-6,6);g.closePath();g.fillStyle='#fff';g.fill();g.strokeStyle=INK;g.lineWidth=2;g.stroke();g.restore()}

  const nodeAlive=n=>n&&!S.dead_n.has(n.id);
  const nodeAt=(tx,ty)=>{if(!S.world||tx<0||ty<0||tx>=N||ty>=N)return null;const n=S.world.nodes[ty*N+tx];return n&&nodeAlive(n)?n:null};
  const solid=(tx,ty)=>{if(tx<0||ty<0||tx>=N||ty>=N)return true;if(S.world.tiles[ty*N+tx]===0)return true;const s=S.grid.get(ty*N+tx);return!!(s&&ITEMS[s.k].solid&&!(ITEMS[s.k].door&&s.open))};

  function addSt(r){const s={id:r[0],k:r[1],tx:r[2],ty:r[3],hp:r[4],open:r[5]};const old=S.st.get(s.id);if(old)S.grid.delete(old.ty*N+old.tx);S.st.set(s.id,s);S.grid.set(s.ty*N+s.tx,s)}
  function send(o){api.send(o)}

  const hot=$('.wd-hot'),main=$('.wd-grid.main'),hot2=$('.wd-grid.hot2'),cgrid=$('.cgrid');
  function slotEl(where,i){const b=document.createElement('button');b.className='wd-slot';b.dataset.w=where;b.dataset.i=i;b.innerHTML='<img alt=""><span class="n"></span>'+(where==='h'?'<span class="k">'+(i+1)+'</span>':'');return b}
  for(let i=0;i<6;i++){hot.append(slotEl('h',i));hot2.append(slotEl('i',i))}for(let i=6;i<30;i++)main.append(slotEl('i',i));
  function paintSlot(b,s){const im=b.querySelector('img'),n=b.querySelector('.n');if(s){if(im.dataset.id!==s[0]){im.src=iconURL(s[0]);im.dataset.id=s[0]}im.style.visibility='visible';n.textContent=s[1]>1?s[1]:'';b.title=ITEMS[s[0]].n}else{im.style.visibility='hidden';im.dataset.id='';n.textContent='';b.title=''}}
  function paintInv(){hot.querySelectorAll('.wd-slot').forEach((b,i)=>{paintSlot(b,S.inv[i]);b.classList.toggle('on',i===S.sel)});
    root.querySelectorAll('.wd-invbox .wd-slot').forEach(b=>{const w=b.dataset.w,i=+b.dataset.i;paintSlot(b,w==='i'?S.inv[i]:S.open&&S.open.items[i]);b.classList.toggle('pick',!!S.pick&&S.pick[0]===w&&S.pick[1]===i);b.classList.toggle('on',w==='i'&&i===S.sel)});
    paintDetail();if(S.invOpen)paintCraft()}
  function paintDetail(){const d=$('.wd-detail');d.innerHTML='';const p=S.pick;if(!p){d.textContent=touch?'Tap an item, then tap a slot to move it.':'Click an item, then a slot to move it. Shift-click moves it across.';return}
    const s=(p[0]==='i'?S.inv:S.open&&S.open.items||[])[p[1]];if(!s){S.pick=null;return paintDetail()}const it=ITEMS[s[0]];
    const t=document.createElement('span');t.textContent=it.n+(s[1]>1?' ×'+s[1]:'');d.append(t);
    if(p[0]==='i'&&(it.k==='food'||it.k==='med')){const b=document.createElement('button');b.textContent=it.k==='med'?'Heal':'Eat';b.onclick=()=>{send({t:'wd.eat',i:p[1]});};d.append(b)}
    if(p[0]==='i'){const b=document.createElement('button');b.textContent='Drop';b.onclick=()=>{send({t:'wd.drop',i:p[1]});S.pick=null;paintInv()};d.append(b)}}
  function slotClick(b,e){const w=b.dataset.w,i=+b.dataset.i;if(w==='h'){S.sel=i;paintInv();return}
    const arr=w==='i'?S.inv:S.open&&S.open.items;if(!arr)return;
    if(e.shiftKey&&arr[i]&&(w==='c'||S.open)){send({t:'wd.mv',a:[w,i],q:1});S.pick=null;return paintInv()}
    if(S.pick){if(S.pick[0]===w&&S.pick[1]===i){S.pick=null}else{send({t:'wd.mv',a:S.pick,b:[w,i]});S.pick=null}}
    else if(arr[i])S.pick=[w,i];paintInv()}
  root.addEventListener('click',e=>{const b=e.target.closest('.wd-slot');if(b){slotClick(b,e);e.stopPropagation()}});
  root.addEventListener('dblclick',e=>{const b=e.target.closest('.wd-slot');if(b&&b.dataset.w!=='h'&&S.open){send({t:'wd.mv',a:[b.dataset.w,+b.dataset.i],q:1});S.pick=null}});
  $('.takeall').onclick=()=>{if(!S.open)return;S.open.items.forEach((s,i)=>{if(s)send({t:'wd.mv',a:['c',i],q:1})})};
  const TABS=[['all','All'],['tools','Tools'],['build','Build'],['items','Items']];
  const tabOf=id=>{const k=ITEMS[id].k;return k==='place'?'build':(k==='tool'||k==='gun'||k==='throw')?'tools':'items'};
  const tabs=$('.wd-tabs');TABS.forEach(([k,l])=>{const b=document.createElement('button');b.textContent=l;b.dataset.k=k;b.onclick=()=>{S.tab=k;paintCraft()};tabs.append(b)});
  const have=id=>S.inv.reduce((n,s)=>n+(s&&s[0]===id?s[1]:0),0);
  function nearSt(k){const list=[];for(const s of S.st.values())if(Math.abs(s.tx*T-S.x)<T*5&&Math.abs(s.ty*T-S.y)<T*5)list.push(s);return G.stationNear(list,k,S.x,S.y)}
  function paintCraft(){tabs.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.k===S.tab));const L=$('.wd-craft .list');L.innerHTML='';
    for(const r of RECIPES){if(S.tab!=='all'&&tabOf(r[0])!==S.tab)continue;const can=Object.entries(r[2]).every(([k,v])=>have(k)>=v),stOk=!r[4]||nearSt(r[4]);
      const b=document.createElement('button');b.className='wd-rc'+(can&&stOk?'':' no');const im=document.createElement('img');im.src=iconURL(r[0]);im.alt='';
      const tx=document.createElement('div');const nm=document.createElement('div');nm.className='nm';nm.textContent=ITEMS[r[0]].n+(r[1]>1?' ×'+r[1]:'');
      const cost=document.createElement('div');cost.className='cost';Object.entries(r[2]).forEach(([k,v],i)=>{const sp=document.createElement('span');sp.textContent=(i?', ':'')+v+' '+ITEMS[k].n.toLowerCase();if(have(k)<v)sp.className='miss';cost.append(sp)});
      tx.append(nm,cost);if(r[4]){const s=document.createElement('div');s.className='st';s.textContent=(stOk?'':'Needs ')+(r[4]==='heat'?'campfire or furnace':r[4]==='furn'?'furnace':'workbench')+(stOk?' nearby':'');tx.append(s)}
      b.append(im,tx);b.onclick=e=>send({t:'wd.craft',r:r[0],n:e.shiftKey?5:1});L.append(b)}
    $('.qx').hidden=!S.q}
  function setInv(open){S.invOpen=open;$('.wd-inv').classList.toggle('on',open);if(!open){S.pick=null;if(S.open){send({t:'wd.close'});S.open=null;$('.wd-cont').classList.remove('on')}}paintInv()}
  $('.wd-inv').addEventListener('click',e=>{if(e.target===$('.wd-inv'))setInv(false)});
  $('.qx').onclick=()=>send({t:'wd.cancel'});

  const log=$('.wd-log');
  function line(html,cls){const d=document.createElement('div');if(cls)d.className=cls;d.append(...html);log.append(d);while(log.children.length>40)log.firstChild.remove();d.dataset.t=Date.now()}
  function txt(s,b){const e=document.createElement(b?'b':'span');e.textContent=s;return e}
  const chatIn=$('.wd-chat input');
  function openChat(){S.chatOpen=true;$('.wd-chat').classList.add('open');chatIn.focus()}
  function closeChat(){S.chatOpen=false;$('.wd-chat').classList.remove('open');chatIn.blur()}
  chatIn.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'){const v=chatIn.value.trim();if(v)send({t:'wd.say',text:v});chatIn.value='';closeChat()}else if(e.key==='Escape')closeChat()});
  const gain=$('.wd-gain');
  function gained(id,n){const d=document.createElement('div');const im=document.createElement('img');im.src=iconURL(id);d.append(im,txt('+'+n+' '+ITEMS[id].n));gain.append(d);while(gain.children.length>5)gain.firstChild.remove();setTimeout(()=>d.remove(),2600)}

  function fxPart(x,y,col,n,sp,life,sz){for(let i=0;i<n;i++){const a=Math.random()*6.28,v=sp*(.4+Math.random()*.8);S.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-sp*.3,life,t:0,col,sz:sz||4,g:sp*2})}}
  function vol(x,y){const d=Math.hypot(x-S.x,y-S.y);return Math.max(0,1-d/1100)}
  function onFx(m){const v=vol(m.x,m.y);
    switch(m.k){case'gather':fxPart(m.x,m.y,m.n==='tree'?'#a8723f':m.n==='ore'?'#e08a3c':'#a3a9af',6,140,.5);AUD.play(m.n,v);break;
      case'blood':fxPart(m.x,m.y-18,'#e0574a',7,120,.45,3.5);AUD.play('hit',v);break;
      case'struct':fxPart(m.x,m.y,m.m===1?'#a8723f':'#a3a9af',5,120,.4);AUD.play(m.m===1?'tree':'stone',v);break;
      case'break':fxPart(m.x,m.y,m.m===1?'#a8723f':'#a3a9af',22,220,.8,5);AUD.play('break',v);S.shake=Math.max(S.shake,4*v);break;
      case'shot':AUD.play(m.w==='pistol'?'pistol':'bow',v);if(m.w==='pistol')S.flash.push({x:m.x,y:m.y,r:120,t:.08});break;
      case'boom':fxPart(m.x,m.y,'#ffb347',30,320,.7,6);fxPart(m.x,m.y,'#555',20,120,1.4,9);AUD.play('boom',Math.max(.3,v));S.shake=Math.max(S.shake,16*v);S.flash.push({x:m.x,y:m.y,r:420,t:.35});break;
      case'swish':AUD.play('swish',v);break;case'build':AUD.play('build',v);fxPart(m.x,m.y,'#cbb48e',10,100,.5);break;
      case'pick':AUD.play('pick',v);fxPart(m.x,m.y,'#e9e3d2',6,80,.5);break;case'door':AUD.play('door',v);break;
      case'eat':AUD.play('eat',v);break;case'drink':AUD.play('drink',v);fxPart(m.x,m.y,'#7fd4ff',8,90,.5,3);break;case'die':AUD.play('die',v);fxPart(m.x,m.y-20,'#ffffff',14,140,.8,4);break}}

  function rx(m){const t=m.t;
    if(t==='wd.init'){S.on=true;S.me=m.me;S.world=G.World(m.seed);chunks.clear();buildMini();S.st.clear();S.grid.clear();for(const r of m.st)addSt(r);S.dead_n=new Set(m.dead);S.mine=new Set(m.mine||[]);S.x=S.sx=m.x;S.y=S.sy=m.y;S.inv=m.inv;S.lastInv=JSON.stringify(m.inv);S.off=m.now-Date.now();S.dead=false;S.online=m.online;S.pl.clear();S.an.clear();S.en.clear();S.sh.clear();
      hideTitle();$('.wd-over.wd-dead')&&$('.wd-over.wd-dead').remove();paintInv();line([txt('You washed up on the island. Punch trees with your rock to get wood, then open your bag to craft.')],'sys');return}
    if(!S.on)return;
    if(t==='wd.s'){const now=performance.now();
      if(m.who)for(const[id,name,look]of m.who)S.who.set(id,{name,look});
      const seenP=new Set();for(const r of m.p){seenP.add(r[0]);let e=S.pl.get(r[0]);if(!e){e={id:r[0],rx:r[1],ry:r[2]};S.pl.set(r[0],e)}
        if(e.x!=null)e.mv=Math.hypot(r[1]-e.x,r[2]-e.y)>1.5;e.x=r[1];e.y=r[2];e.aim=r[3];e.held=r[4];if(e.hp!=null&&r[5]<e.hp)e.hurt=1;e.hp=r[5];if(r[6]&&!e.swingT)e.swingT=now;if(!r[6])e.swingT=0}
      for(const id of[...S.pl.keys()])if(!seenP.has(id))S.pl.delete(id);
      const seenA=new Set();for(const r of m.a){seenA.add(r[0]);let e=S.an.get(r[0]);if(!e){e={id:r[0],rx:r[2],ry:r[3]};S.an.set(r[0],e)}e.k=r[1];e.x=r[2];e.y=r[3];e.aim=r[4];e.hp=r[5];e.mv=r[6]}
      for(const id of[...S.an.keys()])if(!seenA.has(id))S.an.delete(id);
      S.en.clear();for(const r of m.e)S.en.set(r[0],{id:r[0],k:r[1],x:r[2],y:r[3]});
      const seenS=new Set();for(const r of m.sh){seenS.add(r[0]);let e=S.sh.get(r[0]);if(!e){e={id:r[0],k:r[1],x:r[2],y:r[3]};S.sh.set(r[0],e)}else{e.x=r[2];e.y=r[3]}e.vx=r[4];e.vy=r[5]}
      for(const id of[...S.sh.keys()])if(!seenS.has(id))S.sh.delete(id);
      S.sx=m.me[0];S.sy=m.me[1];if(m.me[2]<S.lastHp-.5)S.hurt=1;S.lastHp=m.me[2];S.hp=m.me[2];S.food=m.me[3];S.water=m.me[4];S.q=m.q;S.online=m.on;
      if(m.inv){const old=S.inv||[];const cnt=a=>{const o={};for(const s of a)if(s)o[s[0]]=(o[s[0]]||0)+s[1];return o};const a=cnt(old),b=cnt(m.inv);if(!S.open)for(const k in b)if(b[k]>(a[k]||0))gained(k,b[k]-(a[k]||0));S.inv=m.inv;paintInv()}
      return}
    if(t==='wd.st'){if(m.add)for(const r of m.add)addSt(r);if(m.up)for(const r of m.up)addSt(r);if(m.del)for(const id of m.del){const s=S.st.get(id);if(s){S.grid.delete(s.ty*N+s.tx);S.st.delete(id)}}return}
    if(t==='wd.nd'){if(m.d)for(const id of m.d)S.dead_n.add(id);if(m.a)for(const id of m.a)S.dead_n.delete(id);return}
    if(t==='wd.mine'){S.mine.add(m.id);return}
    if(t==='wd.fx')return onFx(m);
    if(t==='wd.chat'){if(m.sys)line([txt(m.text)],'sys');else line([txt(m.n+': ',true),txt(m.text)]);return}
    if(t==='wd.kill'){line(m.a?[txt(m.a,true),txt(' took out '),txt(m.v,true)]:[txt(m.v,true),txt(' died')],'kill');return}
    if(t==='wd.msg'){toastIn(m.text);return}
    if(t==='wd.made'){AUD.play('made');return}
    if(t==='wd.open'){S.open={title:m.title,items:m.items};$('.wd-cont .ct').textContent=m.title;if(!cgrid.children.length||cgrid.children.length!==m.items.length){cgrid.innerHTML='';m.items.forEach((_,i)=>cgrid.append(slotEl('c',i)))}$('.wd-cont').classList.add('on');if(!S.invOpen)setInv(true);paintInv();return}
    if(t==='wd.close'){S.open=null;$('.wd-cont').classList.remove('on');paintInv();return}
    if(t==='wd.dead'){S.dead=true;setInv(false);showDead(m);return}
    if(t==='wd.spawned'){S.dead=false;S.x=S.sx=m.x;S.y=S.sy=m.y;const d=$('.wd-over.wd-dead');if(d)d.remove();return}
    if(t==='wd.kick'||t==='wd.wiped'){S.on=false;showTitle(t==='wd.wiped'?'The island was wiped. A fresh one is waiting.':m.why);return}}
  let toastT=0;function toastIn(text){const p=$('.wd-prompt');p.hidden=false;p.textContent=text;p.dataset.toast='1';clearTimeout(toastT);toastT=setTimeout(()=>{p.dataset.toast='';p.hidden=true},2200)}

  function showDead(m){const old=$('.wd-over.wd-dead');if(old)old.remove();const o=document.createElement('div');o.className='wd-over wd-dead';
    o.innerHTML='<div class="card wp"><h2>You were knocked out</h2><p></p><div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center"><button class="wd-btn go beach">Wake up on the beach</button><button class="wd-btn bagb" hidden></button></div><p style="font-size:12px;color:#a99">Your things are in a bag where you fell. Go get them back.</p></div>';
    o.querySelector('p').textContent=m.by?'By '+m.by+'.':'You ran out of food or water.';
    o.querySelector('.beach').onclick=()=>send({t:'wd.spawn',bag:false});
    const bb=o.querySelector('.bagb');if(m.bag){bb.hidden=false;let w=m.wait|0;const upd=()=>{bb.textContent=w>0?'Sleeping bag ('+w+'s)':'Wake up at your sleeping bag';bb.disabled=w>0};upd();const iv=setInterval(()=>{w--;upd();if(w<=0||!o.isConnected)clearInterval(iv)},1000);bb.onclick=()=>{if(w<=0)send({t:'wd.spawn',bag:true})}}
    root.append(o)}

  let title=null;
  function showTitle(note){if(title)title.remove();title=document.createElement('div');title.className='wd-over wd-title';
    title.innerHTML=`<div class="tc"><canvas class="prev" width="400" height="440"></canvas><div><h1>Wildstead</h1><p class="sub">One island, shared by everyone on Excalibur. Chop, mine, craft, build a base and lock it up. Then raid someone else's.</p>
      <div class="lab">Colour</div><div class="wd-sw"></div><div class="lab">Hat</div><div class="wd-hats"></div><button class="wd-btn go wd-play">Play</button><p class="note" style="color:#ffb3a3;font-size:13px;margin:10px 0 0" hidden></p>
      <div class="how">${touch?'Left stick moves. Hit attacks, gathers and builds. Use opens and picks up. Bag opens crafting.':'WASD moves, mouse aims, click to hit or build. E uses things, Tab opens your bag and crafting, 1 to 6 pick a hotbar slot, Enter chats, M opens the map.'}<br>Build a tool cupboard to claim your base. Only people you let in can build there or open your doors.</div></div></div>`;
    const sw=title.querySelector('.wd-sw'),hs=title.querySelector('.wd-hats'),pv=title.querySelector('.prev');
    if(note){const n=title.querySelector('.note');n.hidden=false;n.textContent=note}
    COLS.forEach(col=>{const b=document.createElement('button');b.style.background=col;b.setAttribute('aria-label','Colour '+col);b.onclick=()=>{S.look.col=col;paint()};sw.append(b)});
    HATS.forEach(([k,l])=>{const b=document.createElement('button');b.textContent=l;b.onclick=()=>{S.look.hat=k;paint()};b.dataset.k=k;hs.append(b)});
    function paint(){sw.querySelectorAll('button').forEach((b,i)=>b.classList.toggle('on',COLS[i]===S.look.col));hs.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.k===S.look.hat));try{localStorage.setItem('wdlook',JSON.stringify(S.look))}catch(e){}}
    paint();
    title.querySelector('.wd-play').onclick=()=>{AUD.init();if(!api.online()){const n=title.querySelector('.note');n.hidden=false;n.textContent='Wildstead needs the Excalibur server. Check your connection and try again.';return}
      title.querySelector('.wd-play').textContent='Joining…';send({t:'wd.join',col:S.look.col,hat:S.look.hat})};
    root.append(title);root.classList.add('lobby');
    let pt=0;const pc=pv.getContext('2d');const anim=()=>{if(!title||!title.isConnected)return;pt+=1/60;pc.clearRect(0,0,400,440);pc.save();pc.translate(200,330);pc.scale(3.4,3.4);blob(pc,0,0,S.look,{t:pt,aim:Math.sin(pt*.8)*.9+Math.PI/2*.6,held:'hatchet',mv:false});pc.restore();requestAnimationFrame(anim)};anim()}
  function hideTitle(){root.classList.remove('lobby');if(title){title.remove();title=null}}

  function interactTarget(){if(!S.on||S.dead)return null;const R=110;let best=null,bd=R*R;const fx=S.x+Math.cos(S.aim)*20,fy=S.y+Math.sin(S.aim)*20;
    const consider=(x,y,o)=>{const d=(x-fx)**2+(y-fy)**2;if(d<bd){bd=d;best=o}};
    for(const e of S.en.values())consider(e.x,e.y,{k:'e',id:e.id,label:e.k===2?'Open bag':e.k===3?'Open crate':'Pick up',x:e.x,y:e.y});
    const tx=Math.floor(S.x/T),ty=Math.floor(S.y/T);
    for(let y=ty-2;y<=ty+2;y++)for(let x=tx-2;x<=tx+2;x++){const s=S.grid.get(y*N+x);if(s){const it=ITEMS[s.k];const lab=it.door?(s.open?'Close door':'Open door'):s.k==='box'?'Open box':s.k==='tc'?'Authorize on cupboard':null;if(lab)consider(x*T+T/2,y*T+T/2,{k:'s',id:s.id,label:lab,x:x*T+T/2,y:y*T+T/2})}
      const n=nodeAt(x,y);if(n&&!n.r)consider(n.x,n.y,{k:'n',id:n.id,label:n.k===4?'Pick cotton':'Pick berries',x:n.x,y:n.y})}
    if(!best){let water=false;for(let y=ty-1;y<=ty+1;y++)for(let x=tx-1;x<=tx+1;x++)if(S.world.tile(x,y)<2)water=true;if(water&&S.water<99)best={k:'w',label:'Drink',x:S.x,y:S.y}}
    return best}
  function doUse(){const t=interactTarget();if(t){send({t:'wd.use',k:t.k,id:t.id});AUD.init()}}

  const held=()=>{const s=S.inv[S.sel];return s?s[0]:null};
  function ghostTile(){const id=held();if(!id||ITEMS[id].k!=='place')return null;let wx,wy;
    if(touch||!S.mouse.in){wx=S.x+Math.cos(S.aim)*T*1.3;wy=S.y+Math.sin(S.aim)*T*1.3}else{wx=S.mouse.x/scale+camX;wy=S.mouse.y/scale+camY}
    const tx=Math.floor(wx/T),ty=Math.floor(wy/T),cx=tx*T+T/2,cy=ty*T+T/2;
    let ok=Math.hypot(cx-S.x,cy-S.y)<T*3.4&&S.world.land(tx,ty)&&!S.grid.has(ty*N+tx)&&!nodeAt(tx,ty);
    if(ok&&ITEMS[id].solid&&Math.abs(S.x-cx)<T/2+16&&Math.abs(S.y-cy)<T/2+16)ok=false;return{tx,ty,ok,id}}

  const kd=e=>{if(stopped)return;if(e.target&&e.target.closest&&e.target.closest('input,textarea'))return;if(!S.on)return;const k=e.key.toLowerCase();
    if(S.chatOpen)return;
    if(k==='enter'){openChat();e.preventDefault();return}
    if(k==='tab'||k==='i'){setInv(!S.invOpen);e.preventDefault();return}
    if(k==='escape'){if(S.mapBig){S.mapBig=false;$('.wd-map').classList.remove('big')}else if(S.invOpen)setInv(false);e.preventDefault();e.stopPropagation();return}
    if(k==='m'){S.mapBig=!S.mapBig;$('.wd-map').classList.toggle('big',S.mapBig);return}
    if(k==='e'){doUse();return}
    if(k==='q'){if(S.inv[S.sel])send({t:'wd.drop',i:S.sel});return}
    if(/^[1-6]$/.test(k)){S.sel=+k-1;paintInv();return}
    if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' '].includes(k)){S.keys[k]=true;e.preventDefault()}};
  const ku=e=>{S.keys[e.key.toLowerCase()]=false};
  addEventListener('keydown',kd,true);addEventListener('keyup',ku,true);
  const blur=()=>{S.keys={};S.fire=false;S.mouse.down=false};addEventListener('blur',blur);
  cv.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const r=cv.getBoundingClientRect();S.mouse.x=e.clientX-r.left;S.mouse.y=e.clientY-r.top;S.mouse.in=true});
  cv.addEventListener('pointerleave',()=>{S.mouse.in=false});
  cv.addEventListener('pointerdown',e=>{AUD.init();if(e.pointerType==='touch'||!S.on||S.dead)return;if(e.button!==0)return;S.mouse.down=true;const g=ghostTile();if(g){if(g.ok)send({t:'wd.place',s:S.sel,tx:g.tx,ty:g.ty});else toastIn('You cannot build there.');S.mouse.down=false}});
  const pu=e=>{if(e.pointerType!=='touch')S.mouse.down=false};addEventListener('pointerup',pu);
  cv.addEventListener('wheel',e=>{if(!S.on)return;S.sel=(S.sel+(e.deltaY>0?1:5))%6;paintInv();e.preventDefault()},{passive:false});
  cv.addEventListener('contextmenu',e=>e.preventDefault());

  const stick=$('.wd-stick'),knob=stick.querySelector('i');let stickId=null,hitId=null,hitAim=null;
  const stickMove=e=>{const r=stick.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const l=Math.hypot(dx,dy),m=r.width/2-10;if(l>m){dx*=m/l;dy*=m/l}knob.style.transform='translate('+dx+'px,'+dy+'px)';S.mx=dx/m;S.my=dy/m};
  stick.addEventListener('pointerdown',e=>{AUD.init();stickId=e.pointerId;stick.setPointerCapture(e.pointerId);stickMove(e)});
  stick.addEventListener('pointermove',e=>{if(e.pointerId===stickId)stickMove(e)});
  const stickEnd=e=>{if(e.pointerId!==stickId)return;stickId=null;knob.style.transform='';S.mx=0;S.my=0};stick.addEventListener('pointerup',stickEnd);stick.addEventListener('pointercancel',stickEnd);
  const hitB=$('.wd-mb.hit');let hitStart=null;
  hitB.addEventListener('pointerdown',e=>{AUD.init();hitId=e.pointerId;hitB.setPointerCapture(e.pointerId);hitStart=[e.clientX,e.clientY];hitAim=null;const g=ghostTile();if(g){if(g.ok)send({t:'wd.place',s:S.sel,tx:g.tx,ty:g.ty});else toastIn('You cannot build there.');return}S.fire=true});
  hitB.addEventListener('pointermove',e=>{if(e.pointerId!==hitId||!hitStart)return;const dx=e.clientX-hitStart[0],dy=e.clientY-hitStart[1];if(Math.hypot(dx,dy)>14)hitAim=Math.atan2(dy,dx)});
  const hitEnd=e=>{if(e.pointerId!==hitId)return;hitId=null;S.fire=false;hitAim=null};hitB.addEventListener('pointerup',hitEnd);hitB.addEventListener('pointercancel',hitEnd);
  $('.wd-mb.use').onclick=doUse;$('.wd-mb.bag').onclick=()=>setInv(!S.invOpen);$('.wd-mb.ch').onclick=()=>{S.chatOpen?closeChat():openChat()};
  cv.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'||!S.on)return;const r=cv.getBoundingClientRect();const wx=(e.clientX-r.left)/scale+camX,wy=(e.clientY-r.top)/scale+camY;const a=Math.atan2(wy-S.y,wx-S.x);S.aim=a;S.touchAimT=performance.now()});
  $('.wd-map').addEventListener('click',()=>{S.mapBig=!S.mapBig;$('.wd-map').classList.toggle('big',S.mapBig)});

  function autoAim(){let best=null,bd=130*130;const consider=(x,y)=>{const d=(x-S.x)**2+(y-S.y)**2;if(d<bd){bd=d;best=[x,y]}};
    for(const p of S.pl.values())if(p.id!==S.me)consider(p.rx,p.ry-16);for(const a of S.an.values())consider(a.rx,a.ry);
    const tx=Math.floor(S.x/T),ty=Math.floor(S.y/T);for(let y=ty-2;y<=ty+2;y++)for(let x=tx-2;x<=tx+2;x++){const n=nodeAt(x,y);if(n&&n.r)consider(n.x,n.y)}
    return best?Math.atan2(best[1]-S.y,best[0]-S.x):null}

  let camX=0,camY=0,last=performance.now(),fps=0;
  function input(dt){if(!S.on)return;let mx=0,my=0;const K=S.keys;
    if(!touch||stickId==null){if(K.w||K.arrowup)my-=1;if(K.s||K.arrowdown)my+=1;if(K.a||K.arrowleft)mx-=1;if(K.d||K.arrowright)mx+=1;if(touch&&stickId==null&&!mx&&!my){mx=0;my=0}}
    if(touch&&stickId!=null){mx=S.mx;my=S.my}
    if(S.dead||S.invOpen&&!touch||S.chatOpen){mx=0;my=0}
    const l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l}
    if(!touch&&S.mouse.in){S.aim=Math.atan2(S.mouse.y/scale+camY-S.y,S.mouse.x/scale+camX-S.x)}
    else if(touch){if(hitAim!=null)S.aim=hitAim;else if(S.fire){const a=autoAim();if(a!=null)S.aim=a;else if(l>.2)S.aim=Math.atan2(my,mx)}else if(l>.2&&!(S.touchAimT&&performance.now()-S.touchAimT<900))S.aim=Math.atan2(my,mx)}
    const fire=!S.dead&&!S.invOpen&&(touch?S.fire:S.mouse.down)&&!ghostTile();
    if(!S.dead&&l>.05){const tl=S.world.tile(Math.floor(S.x/T),Math.floor(S.y/T));const sp=200*(tl===1?.6:1);[S.x,S.y]=G.move(S.x,S.y,mx*sp*dt,my*sp*dt,18,solid,nodeAt)}
    const ex=S.sx-S.x,ey=S.sy-S.y,err=Math.hypot(ex,ey);
    if(err>260){S.x=S.sx;S.y=S.sy}else{const k=l>.05?(err>70?.12:.02):.18;S.x+=ex*k;S.y+=ey*k}
    const sig=[mx.toFixed(2),my.toFixed(2),fire?1:0,S.sel].join(',');const now=performance.now();
    if(sig!==S.sent||(Math.abs(S.aim-(S.sentA||0))>.04&&now-S.sentT>70)){S.sent=sig;S.sentA=S.aim;S.sentT=now;send({t:'wd.in',mx:+mx.toFixed(2),my:+my.toFixed(2),a:+S.aim.toFixed(3),f:fire?1:0,s:S.sel})}
    S.moving=l>.05}

  function drawStruct(s,t){const x=s.tx*T,y=s.ty*T,it=ITEMS[s.k];c.save();c.lineJoin='round';
    const raise=(top,side,line)=>{c.fillStyle='rgba(0,0,0,.25)';c.fillRect(x+4,y+8,T,T-2);rr(c,x,y+T-14,T,14,3);fs(c,side,INK,2.5);rr(c,x,y-10,T,T-4,3);fs(c,top,INK,2.5);if(line)line()};
    switch(s.k){
      case'floor':rr(c,x+1,y+1,T-2,T-2,3);fs(c,'#c4935e',INK,2);for(let i=1;i<4;i++){c.beginPath();c.moveTo(x+i*16,y+2);c.lineTo(x+i*16,y+T-2);c.strokeStyle='#966a3e';c.lineWidth=2;c.stroke()}break;
      case'wall':raise('#b5804b','#7b532d',()=>{for(let i=1;i<4;i++){c.beginPath();c.moveTo(x+3,y-10+i*15);c.lineTo(x+T-3,y-10+i*15);c.strokeStyle='#8a5c31';c.lineWidth=2;c.stroke()}});break;
      case'swall':raise('#a3a9af','#6e7378',()=>{for(let r=0;r<4;r++)for(let k=0;k<4;k++){c.strokeStyle='#7d8288';c.lineWidth=1.5;c.strokeRect(x+3+k*15-(r%2)*7,y-8+r*14,13,11)}});break;
      case'door':case'mdoor':{const col=s.k==='door'?'#a46b3a':'#8d969f';if(s.open){rr(c,x,y+T-10,10,10,2);fs(c,col,INK,2);rr(c,x,y-10,10,T,3);fs(c,hx(col,-.2),INK,2.5)}else{raise(col,hx(col,-.3),()=>{ell(c,x+T-14,y+T/2-4,3.5,3.5);fs(c,'#f2b134',INK,1.5)})}break}
      case'fire':{for(let i=0;i<8;i++){const a=i/8*Math.PI*2;ell(c,x+T/2+Math.cos(a)*20,y+T/2+Math.sin(a)*16,7,6);fs(c,'#8d939a',INK,2)}
        const f=1+Math.sin(t*12+s.id)*.12;c.save();c.translate(x+T/2,y+T/2);c.scale(f,1/f);c.beginPath();c.moveTo(0,-22);c.quadraticCurveTo(16,0,0,10);c.quadraticCurveTo(-16,0,0,-22);fs(c,'#ff9f1c',INK,2);c.beginPath();c.moveTo(0,-10);c.quadraticCurveTo(8,2,0,8);c.quadraticCurveTo(-8,2,0,-10);fs(c,'#ffe066');c.restore();S.light.push({x:x+T/2,y:y+T/2,r:it.light+Math.sin(t*9)*8,warm:1});break}
      case'furn':c.fillStyle='rgba(0,0,0,.25)';ell(c,x+T/2+4,y+T/2+8,28,22);c.fill();rr(c,x+6,y-6,T-12,T,14);fs(c,'#8f959b',INK,3);rr(c,x+18,y+20,T-36,18,6);fs(c,'#ff8a1c',INK,2);ell(c,x+T/2,y+4,12,6);fs(c,'#5a5f64',INK,2);S.light.push({x:x+T/2,y:y+T/2,r:it.light,warm:1});break;
      case'box':raise('#b5804b','#7b532d',()=>{c.fillStyle='#7d848c';c.fillRect(x+4,y-10,6,T-4);c.fillRect(x+T-10,y-10,6,T-4)});break;
      case'bag':rr(c,x+10,y+8,T-20,T-14,10);fs(c,'#3f6fb6',INK,2.5);rr(c,x+14,y+10,T-28,14,6);fs(c,'#ebe5d4',INK,2);break;
      case'bench':raise('#a8743f','#6e4a28',()=>{rr(c,x+10,y-4,18,10,2);fs(c,'#8e9399',INK,1.5);rr(c,x+36,y,14,6,2);fs(c,'#c9a24a',INK,1.5)});break;
      case'tc':raise('#6d4a2c','#4a3220',()=>{c.beginPath();c.moveTo(x+T/2,y-10);c.lineTo(x+T/2,y+T-14);c.strokeStyle=INK;c.lineWidth=2;c.stroke();ell(c,x+T/2-8,y,3.5,3.5);fs(c,'#59d36a')});break}
    if(s.hp<100){c.strokeStyle='rgba(30,20,10,.7)';c.lineWidth=2;const n=Math.ceil((100-s.hp)/25);for(let i=0;i<n;i++){const h=G.hash(s.id,i,9),h2=G.hash(s.id,i,10);c.beginPath();c.moveTo(x+8+h*48,y-6+h2*40);c.lineTo(x+14+h*40,y+4+h2*40);c.lineTo(x+10+h*44,y+12+h2*40);c.stroke()}}
    c.restore()}
  function drawNodeLow(n,t){if(n.k===1){ell(c,n.x,n.y+2,12,9);fs(c,'#6b4a2c',INK,2.5);return}
    if(n.k===2||n.k===3){c.fillStyle='rgba(0,0,0,.2)';ell(c,n.x+3,n.y+8,26,12);c.fill();rockShape(c,n.x,n.y,27,n.id,n.k===2?'#9aa0a6':'#7d7570',n.k===2?'#c3c8ce':'#a1978f');
      if(n.k===3)for(let i=0;i<5;i++){ell(c,n.x-14+G.hash(n.id,i,1)*28,n.y-12+G.hash(n.id,i,2)*24,4,3);fs(c,'#e08a3c')}return}
    if(n.k===4){const sw=Math.sin(t*2+n.id)*.08;for(let i=0;i<6;i++){const a=i/6*Math.PI*2+sw;c.beginPath();c.ellipse(n.x+Math.cos(a)*9,n.y+Math.sin(a)*9,10,4,a,0,7);fs(c,'#5fae48',INK,1.5)}for(let i=0;i<4;i++){ell(c,n.x-6+G.hash(n.id,i,3)*12,n.y-6+G.hash(n.id,i,4)*12,4.5,4.5);fs(c,'#fbfaf3',INK,1.5)}return}
    if(n.k===5){ell(c,n.x,n.y,18,15);fs(c,'#3f8a36',INK,2.5);ell(c,n.x-5,n.y-5,8,6);fs(c,'#56a447');for(let i=0;i<6;i++){ell(c,n.x-12+G.hash(n.id,i,5)*24,n.y-10+G.hash(n.id,i,6)*20,3,3);fs(c,'#d81b60',INK,1)}}}
  function drawCanopy(n,t){const r=(n.v<.4?40:48)+n.v*12,under=Math.hypot(S.x-n.x,S.y-16-n.y)<r-6;c.save();if(under)c.globalAlpha=.4;const sw=Math.sin(t*1.3+n.id)*1.5,y=n.y-34;
    c.fillStyle='rgba(0,0,0,.18)';ell(c,n.x+10,n.y+6,r*.9,r*.55);c.fill();
    if(n.v<.4){for(let i=0;i<4;i++){const rr2=r*(1-i*.2);c.beginPath();for(let k=0;k<14;k++){const a=k/14*Math.PI*2,q=k%2?rr2*.78:rr2;c.lineTo(n.x+sw+Math.cos(a)*q,y+i*-6+Math.sin(a)*q*.92)}c.closePath();fs(c,['#2e6b3a','#367a42','#3f8a4a','#4b9a55'][i],INK,2.5)}}
    else{const cols=['#3f8a36','#4e9c41','#5fb04d'];for(const[i,[dx,dy,k]]of[[-r*.38,r*.08,.62],[r*.36,r*.1,.6],[0,-r*.25,.66],[0,r*.12,.7]].entries()){ell(c,n.x+dx+sw,y+dy,r*k,r*k*.95);fs(c,cols[i%3],INK,2.5)}
      ell(c,n.x-r*.2+sw,y-r*.35,r*.25,r*.18);c.fillStyle='rgba(255,255,255,.14)';c.fill()}
    c.restore()}
  function drawEnt(e){c.save();c.translate(e.x,e.y);c.lineJoin='round';
    if(e.k===3){c.fillStyle='rgba(0,0,0,.25)';c.fillRect(-20,-6,44,30);rr(c,-22,-18,44,34,4);fs(c,'#4d6b3c',INK,2.5);c.fillStyle='#f2b134';c.fillRect(-22,-4,44,6);rr(c,-22,-18,44,8,3);fs(c,'#5c7d48',INK,2)}
    else if(e.k===2){ell(c,0,4,20,8);c.fillStyle='rgba(0,0,0,.25)';c.fill();rr(c,-16,-18,32,30,10);fs(c,'#4a4038',INK,2.5);rr(c,-10,-10,20,10,4);fs(c,'#6a5a4c',INK,2)}
    else{ell(c,0,3,12,5);c.fillStyle='rgba(0,0,0,.25)';c.fill();c.beginPath();c.moveTo(-11,6);c.quadraticCurveTo(-13,-10,0,-12);c.quadraticCurveTo(13,-10,11,6);c.closePath();fs(c,'#c8a46e',INK,2.2);c.beginPath();c.moveTo(-5,-11);c.lineTo(5,-11);c.strokeStyle='#7d5a33';c.lineWidth=3;c.stroke()}
    c.restore()}
  function drawShot(s){c.save();c.translate(s.x,s.y);c.rotate(Math.atan2(s.vy,s.vx));if(s.k==='pistol'){c.fillStyle='#ffe08a';c.fillRect(-14,-1.5,18,3)}else if(s.k==='bow'){c.strokeStyle='#8a6a45';c.lineWidth=3;c.beginPath();c.moveTo(-16,0);c.lineTo(8,0);c.stroke();c.fillStyle='#bbb';c.beginPath();c.moveTo(8,-3);c.lineTo(14,0);c.lineTo(8,3);c.fill()}
    else{rr(c,-8,-6,16,12,4);fs(c,'#8a6a45',INK,2);if((performance.now()/150|0)%2){ell(c,0,-6,2.5,2.5);fs(c,'#ff3b30')}S.light.push({x:s.x,y:s.y,r:40,t:0})}c.restore()}

  function frame(now){if(stopped)return;raf=requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;const t=now/1000;
    if(document.hidden)return;
    input(dt);
    c.setTransform(dpr,0,0,dpr,0,0);
    if(!S.on||!S.world){c.fillStyle='#0d2a3a';c.fillRect(0,0,W,H);const g=c.createRadialGradient(W/2,H*.6,20,W/2,H*.6,Math.max(W,H));g.addColorStop(0,'#1c5a78');g.addColorStop(1,'#0b2230');c.fillStyle=g;c.fillRect(0,0,W,H);
      for(let i=0;i<40;i++){const x=(i*97+t*20*(1+i%3))%(W+60)-30,y=(i*53)%H;c.strokeStyle='rgba(255,255,255,.07)';c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+10,y-4,x+20,y);c.stroke()}return}
    for(const e of S.pl.values()){const k=1-Math.exp(-dt*14);e.rx+=(e.x-e.rx)*k;e.ry+=(e.y-e.ry)*k;if(e.hurt)e.hurt=Math.max(0,e.hurt-dt*4)}
    for(const a of S.an.values()){const k=1-Math.exp(-dt*12);a.rx+=(a.x-a.rx)*k;a.ry+=(a.y-a.ry)*k}
    for(const s of S.sh.values()){if(s.k!=='satchel'){s.x+=s.vx*dt;s.y+=s.vy*dt}}
    S.shake=Math.max(0,S.shake-dt*30);S.hurt=Math.max(0,S.hurt-dt*2.5);
    const vw=W/scale,vh=H/scale;camX=S.x-vw/2+(Math.random()-.5)*S.shake;camY=S.y-16-vh/2+(Math.random()-.5)*S.shake;
    c.setTransform(dpr*scale,0,0,dpr*scale,-camX*dpr*scale,-camY*dpr*scale);
    const CW=CS*T;for(let cy=Math.floor(camY/CW);cy<=Math.floor((camY+vh)/CW);cy++)for(let cx=Math.floor(camX/CW);cx<=Math.floor((camX+vw)/CW);cx++){if(cx<0||cy<0||cx>=N/CS||cy>=N/CS){c.fillStyle=tileCol(0);c.fillRect(cx*CW,cy*CW,CW,CW);continue}c.drawImage(chunk(cx,cy),cx*CW,cy*CW,CW,CW)}
    const tx0=Math.max(0,Math.floor(camX/T)-1),tx1=Math.min(N-1,Math.floor((camX+vw)/T)+1),ty0=Math.max(0,Math.floor(camY/T)-1),ty1=Math.min(N-1,Math.floor((camY+vh)/T)+2);
    c.strokeStyle='rgba(255,255,255,.18)';c.lineWidth=2.5;
    for(let ty=ty0;ty<=ty1;ty++)for(let tx=tx0;tx<=tx1;tx++){const tl=S.world.tiles[ty*N+tx];if(tl>1)continue;const h=G.hash(tx,ty,S.world.seed+60);if(h>.3)continue;const ph=(t*.6+h*10)%1;c.globalAlpha=Math.sin(ph*Math.PI)*.8;const x=tx*T+h*40,y=ty*T+20+G.hash(tx,ty,61)*30;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+8,y-4,x+16,y);c.quadraticCurveTo(x+24,y+4,x+32,y);c.stroke()}
    c.globalAlpha=1;S.light.length=0;
    for(let ty=ty0;ty<=ty1;ty++)for(let tx=tx0;tx<=tx1;tx++){const s=S.grid.get(ty*N+tx);if(s&&s.k==='floor')drawStruct(s,t)}
    for(const e of S.en.values())drawEnt(e);
    const list=[];
    for(let ty=ty0;ty<=ty1;ty++)for(let tx=tx0;tx<=tx1;tx++){const s=S.grid.get(ty*N+tx);if(s&&s.k!=='floor')list.push([s.ty*T+T-1,0,s]);const n=S.world.nodes[ty*N+tx];if(n){if(nodeAlive(n))list.push([n.y,1,n]);else if(n.k===1){list.push([n.y,4,n])}}}
    for(const a of S.an.values())list.push([a.ry,2,a]);
    for(const p of S.pl.values())if(p.id!==S.me)list.push([p.ry,3,p]);
    if(!S.dead)list.push([S.y,5,null]);
    list.sort((a,b)=>a[0]-b[0]);
    for(const[,k,o]of list){
      if(k===0)drawStruct(o,t);else if(k===1)drawNodeLow(o,t);else if(k===4){ell(c,o.x,o.y+2,10,7);fs(c,'#7a5434',INK,2);ell(c,o.x,o.y+1,6,4);fs(c,null,'#a07a50',1.5)}
      else if(k===2){animal(c,o,t);if(o.hp<100){c.fillStyle='rgba(0,0,0,.5)';c.fillRect(o.rx-16,o.ry-28,32,4);c.fillStyle='#e85d4a';c.fillRect(o.rx-16,o.ry-28,32*o.hp/100,4)}}
      else if(k===3){const w=S.who.get(o.id)||{name:'?',look:{}};const sw=o.swingT?Math.min(1,(performance.now()-o.swingT)/250):0;blob(c,o.rx,o.ry,w.look,{t:t+o.id,aim:o.aim,mv:o.mv,held:o.held,swing:sw,seed:o.id,hurt:o.hurt});
        c.font='700 12px system-ui';c.textAlign='center';c.lineWidth=3.5;c.strokeStyle='rgba(0,0,0,.65)';c.strokeText(w.name,o.rx,o.ry-62);c.fillStyle='#fff';c.fillText(w.name,o.rx,o.ry-62);
        if(o.hp<100){c.fillStyle='rgba(0,0,0,.5)';c.fillRect(o.rx-18,o.ry-58,36,4);c.fillStyle='#79c95a';c.fillRect(o.rx-18,o.ry-58,36*o.hp/100,4)}}
      else if(k===5){const sw=S.fire||S.mouse.down?((t*1000/((ITEMS[held()]||{cd:.6}).cd*1000||600))%1):0;blob(c,S.x,S.y,S.look,{t,aim:S.aim,mv:S.moving,held:held(),swing:sw,seed:0,hurt:S.hurt})}}
    for(const s of S.sh.values())drawShot(s);
    for(let ty=ty0;ty<=ty1+1&&ty<N;ty++)for(let tx=tx0;tx<=tx1;tx++){const n=S.world.nodes[ty*N+tx];if(n&&n.k===1&&nodeAlive(n))drawCanopy(n,t)}
    for(let i=S.parts.length-1;i>=0;i--){const p=S.parts[i];p.t+=dt;if(p.t>p.life){S.parts.splice(i,1);continue}p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;c.globalAlpha=1-p.t/p.life;c.fillStyle=p.col;c.fillRect(p.x-p.sz/2,p.y-p.sz/2,p.sz,p.sz)}c.globalAlpha=1;
    const g=ghostTile();if(g){c.save();c.globalAlpha=.55;c.translate(g.tx*T,g.ty*T);c.drawImage(iconCanvas(g.id),4,4,T-8,T-8);c.globalAlpha=1;c.strokeStyle=g.ok?'#8be36b':'#ff6b5a';c.lineWidth=3;c.setLineDash([8,6]);c.strokeRect(2,2,T-4,T-4);c.setLineDash([]);c.restore()}
    const it=interactTarget();const pr=$('.wd-prompt');
    if(!pr.dataset.toast){if(it&&!S.invOpen){pr.hidden=false;pr.innerHTML=touch?'':'<kbd>E</kbd>';pr.append(document.createTextNode(it.label));c.strokeStyle='rgba(242,177,52,.8)';c.lineWidth=2;c.beginPath();c.arc(it.x,it.y,26+Math.sin(t*5)*2,0,7);c.stroke()}else pr.hidden=true}
    if(touch)$('.wd-mb.use').textContent=it?it.label.split(' ')[0]:'Use';
    const dark=G.darkness(Date.now()+S.off);
    c.setTransform(dpr,0,0,dpr,0,0);
    if(dark>.01){if(!S.lc){S.lc=document.createElement('canvas')}const lc=S.lc;if(lc.width!==cv.width||lc.height!==cv.height){lc.width=cv.width;lc.height=cv.height}const l=lc.getContext('2d');
      l.setTransform(1,0,0,1,0,0);l.globalCompositeOperation='source-over';l.clearRect(0,0,lc.width,lc.height);l.fillStyle='rgba(6,10,32,'+(dark*.84)+')';l.fillRect(0,0,lc.width,lc.height);l.globalCompositeOperation='destination-out';
      const L=S.light.concat(S.flash,[{x:S.x,y:S.y-16,r:150}]);for(const o of L){const sx=(o.x-camX)*scale*dpr,sy=(o.y-camY)*scale*dpr,r=o.r*scale*dpr;const gr=l.createRadialGradient(sx,sy,0,sx,sy,r);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(.55,'rgba(0,0,0,.75)');gr.addColorStop(1,'rgba(0,0,0,0)');l.fillStyle=gr;l.beginPath();l.arc(sx,sy,r,0,7);l.fill()}
      c.setTransform(1,0,0,1,0,0);c.drawImage(lc,0,0);
      c.globalCompositeOperation='lighter';for(const o of S.light){if(!o.warm)continue;const sx=(o.x-camX)*scale*dpr,sy=(o.y-camY)*scale*dpr,r=o.r*.7*scale*dpr;const gr=c.createRadialGradient(sx,sy,0,sx,sy,r);gr.addColorStop(0,'rgba(255,150,50,'+(.22*dark)+')');gr.addColorStop(1,'rgba(255,120,40,0)');c.fillStyle=gr;c.beginPath();c.arc(sx,sy,r,0,7);c.fill()}c.globalCompositeOperation='source-over'}
    if(S.hurt>0||S.hp<25){c.setTransform(1,0,0,1,0,0);const a=Math.max(S.hurt*.45,S.hp<25?(.25+Math.sin(t*4)*.08):0);const gr=c.createRadialGradient(cv.width/2,cv.height/2,Math.min(cv.width,cv.height)*.3,cv.width/2,cv.height/2,Math.max(cv.width,cv.height)*.7);gr.addColorStop(0,'rgba(200,0,0,0)');gr.addColorStop(1,'rgba(200,20,20,'+a+')');c.fillStyle=gr;c.fillRect(0,0,cv.width,cv.height)}
    S.flash=S.flash.filter(o=>(o.t-=dt)>0);
    if((now|0)%6===0||!frame.hud||now-frame.hud>150){frame.hud=now;hud(dark)}}
  function hud(dark){const bar=(sel,v)=>{const b=$(sel);b.querySelector('i').style.width=Math.max(0,Math.min(100,v))+'%';b.classList.toggle('low',v<20)};bar('.wd-bar.hp',S.hp);bar('.wd-bar.fd',S.food);bar('.wd-bar.wt',S.water);
    $('.wd-bar.hp span').textContent=(touch?'':'Health ')+Math.ceil(S.hp);$('.wd-bar.fd span').textContent=(touch?'':'Food ')+Math.ceil(S.food);$('.wd-bar.wt span').textContent=(touch?'':'Water ')+Math.ceil(S.water);
    const ph=G.dayPhase(Date.now()+S.off),mins=Math.floor(((ph*24+6)%24)*60),hh=Math.floor(mins/60),mm=mins%60;
    $('.wd-info').innerHTML='';const a=document.createElement('b');a.textContent=S.online+' on the island';$('.wd-info').append(a,document.createTextNode('  ·  '+String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0')+(dark>.5?' night':'')));
    const q=$('.wd-craftq');if(S.q){q.hidden=false;q.querySelector('i').style.width=(S.q[1]*100)+'%';q.title='Crafting '+ITEMS[S.q[0]].n+(S.q[2]>1?' (+'+(S.q[2]-1)+' queued)':'')}else q.hidden=true;
    const nowT=Date.now();for(const d of log.children){if(!S.chatOpen)d.style.opacity=nowT-(+d.dataset.t)>12000?0:1}
    drawMini()}
  showTitle();raf=requestAnimationFrame(frame);
  S.rx=rx;
  return{rx,stop(){if(stopped)return;stopped=true;cancelAnimationFrame(raf);try{if(S.on)send({t:'wd.leave'})}catch(e){}removeEventListener('keydown',kd,true);removeEventListener('keyup',ku,true);removeEventListener('blur',blur);removeEventListener('pointerup',pu);ro.disconnect();root.remove();document.body.classList.remove('wd-on');chunks.clear()}}}

let cur=null;
window.WILD={start(box,api){if(cur)cur.stop();cur=start(box,api);return()=>{if(cur){cur.stop();cur=null}}},rx(m){if(cur)cur.rx(m)},_icon:icon,_blob:blob};
})();
