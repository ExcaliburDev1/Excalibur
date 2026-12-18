(function(){
const G=window.WGEN,A=window.WART,{T,ITEMS,RECIPES,NODES,MOBS,VEH,CROPS,MONS,PIECES,TIERS,GOALS}=G;
const SHL=13*T,SHB=4.5*T;const deckL=(u,v)=>{if(Math.abs(u)>SHL-30)return false;const w=SHB-24;if(u>SHL*.45)return Math.abs(v)<w*(1-(u-SHL*.45)/(SHL*.6));return Math.abs(v)<w};
const MDOT={radio:'#7dd3fc',scrapyard:'#c08457',lab:'#a78bfa',village:'#f87171',tower:'#facc15',gas:'#fb923c',lighthouse:'#fde68a',wreck:'#94a3b8',ruin:'#d6d3d1',camp:'#e7e5e4',spire:'#a78bfa',bonepit:'#f5f5f4',ashcamp:'#fca5a5',gateway:'#7dfcf0'};const WCACHE=new Map();function worldFor(seed,dim,N){const k=seed+'|'+dim+'|'+N;if(WCACHE.has(k))return WCACHE.get(k);const w=G.World(seed,dim,N);WCACHE.set(k,w);if(WCACHE.size>2)WCACHE.delete(WCACHE.keys().next().value);return w}const INK=A.INK;
const HATS=[['none','None'],['beanie','Beanie'],['cap','Cap'],['sprout','Sprout'],['band','Headband'],['helm','Road helmet'],['tophat','Top hat'],['crown','Crown'],['straw','Straw hat'],['phones','Headphones']];
const COLS=['#4fb3ff','#ff6b6b','#ffd166','#3ddc97','#b388ff','#ff9f43','#f78fb3','#9be564','#e8e8e8','#5c6bc0','#26c6da','#8d6e63'];
const PAL=[['#1f6390','#3386b8','#e4cc93','#8c918a','#4f8f3f','#67a94b','#eef3f6','#e5c47c','#8d9196','#5b5f66'],['#b8330a','#ef6a1c','#5b4a48','#3f3a3f','#5a2320','#7a2b2b','#2a1f36','#c8b84a','#3d3339','#4a3a3a'],['#07060f','#120c22','#cfc89a','#8f8a6a','#5b3f84','#d8d3a8','#a77bbf','#3a2a50','#6e5a86','#9b85b8'],['#dfe2ee','#e4e6f0','#f4f4fa','#d8dae6','#e8e8f2','#f6f6fb','#ececf4','#dcdce8','#f4f5fb','#ebebf3'],['#050506','#0d0d10','#2a2a2e','#3a3a40','#222226','#2c2c31','#38383e','#1e1e22','#2b2b30','#25252a']];
const CATS=[['all','All'],['tools','Tools'],['weapons','Weapons'],['ammo','Ammo'],['armor','Armor'],['build','Build'],['items','Items'],['vehicles','Vehicles'],['ember','Ember'],['void','Void']];
const catOf=r=>{if(r[4]==='forge')return'ember';if(r[4]==='altar')return'void';const k=ITEMS[r[0]].k;return k==='tool'||k==='rod'?'tools':k==='melee'||k==='gun'||k==='throw'?'weapons':k==='ammo'?'ammo':k==='armor'?'armor':k==='build'||k==='deploy'?'build':k==='veh'?'vehicles':'items'};
const PROPN={v1:'Tool stall',v2:'Gun stall',v3:'Farm and build stall',v4:'Garage',t:'Recycler'};
const CSS=`
.wd{position:absolute;inset:0;overflow:hidden;background:#0d2a3a;font:600 14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#f1f3ea;user-select:none;-webkit-user-select:none;touch-action:none}
.wd canvas.wdc{position:absolute;inset:0;width:100%;height:100%;display:block;cursor:crosshair}
.wd .wp{background:rgba(16,22,20,.82);border:1px solid rgba(255,255,255,.09);border-radius:10px;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
.wd button{font:inherit;color:inherit;cursor:pointer}
.wd input,.wd select{font:inherit;color:#fff;background:rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.15);border-radius:7px;padding:6px 8px;outline:none}
.wd.lobby .wd-hud{display:none!important}
body.wd-on .vfab,body.wd-on .admbtn{display:none!important}
.wd-invbox,.wd-craft .list,.wd-trade .list,.wd-srv,.wd-adm,.wd-goals{touch-action:pan-y;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
.wd-map{position:absolute;left:10px;top:10px;width:150px;height:150px;padding:4px;box-sizing:content-box;cursor:pointer}
.wd-map canvas{width:150px;height:150px;border-radius:7px;display:block;image-rendering:pixelated}
.wd-map.big{width:min(76vh,86vw);height:min(76vh,86vw);left:50%;top:50%;transform:translate(-50%,-50%);z-index:30}
.wd-map.big canvas{width:100%;height:100%}
.wd-leg{display:none}.wd-map.big .wd-leg{display:flex;flex-wrap:wrap;gap:4px 10px;position:absolute;left:8px;right:8px;bottom:8px;font-size:11px;padding:6px 8px;border-radius:8px;background:rgba(0,0,0,.55)}.wd-leg i{display:inline-block;width:8px;height:8px;margin-right:4px;border:1px solid #000}
.wd-info{position:absolute;left:10px;top:172px;padding:6px 10px;font-size:12px;color:#c9d1c0;max-width:200px}
.wd-info b{color:#f2b134}
.wd-tools{position:absolute;left:10px;top:222px;display:flex;gap:6px}
.wd-tools button{padding:5px 10px;border-radius:8px;border:0;background:rgba(16,22,20,.82);font-size:12px}
.wd-tools button:hover{background:#2e3b33}
.wd-bars{position:absolute;right:12px;bottom:12px;width:190px;padding:8px;display:grid;gap:6px}
.wd-bar{position:relative;height:18px;border-radius:5px;background:rgba(255,255,255,.08);overflow:hidden}
.wd-bar i{position:absolute;inset:0 auto 0 0;border-radius:5px;transition:width .25s}
.wd-bar span{position:absolute;left:8px;top:0;font-size:11px;line-height:18px;text-shadow:0 1px 2px #000}
.wd-bar.hp i{background:#79c95a}.wd-bar.fd i{background:#e5a03a}.wd-bar.wt i{background:#4aa8e3}
.wd-bar.low i{animation:wdpulse 1s infinite}
.wd-buffs{font-size:11px;color:#ffc58a}
@keyframes wdpulse{50%{opacity:.45}}
.wd-hot{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);display:flex;gap:6px;padding:6px}
.wd-slot{position:relative;width:58px;height:58px;border-radius:8px;background:rgba(255,255,255,.06);border:2px solid transparent;display:grid;place-items:center;padding:0}
.wd-slot img{width:44px;height:44px;pointer-events:none}
.wd-slot .n{position:absolute;right:4px;bottom:2px;font-size:12px;text-shadow:0 1px 2px #000,0 0 3px #000}
.wd-slot .k{position:absolute;left:5px;top:2px;font-size:10px;color:#8f9a88}
.wd-slot.on{border-color:#f2b134;background:rgba(242,177,52,.16)}
.wd-slot.pick{border-color:#7fd4ff;background:rgba(127,212,255,.18)}
.wd-slot.arm{background:rgba(127,212,255,.06)}
.wd-slot .al{position:absolute;inset:auto 0 3px 0;text-align:center;font-size:9px;color:#7f9aa5}
.wd-slot:hover{background:rgba(255,255,255,.12)}
.wd-prompt{position:absolute;left:50%;bottom:96px;transform:translateX(-50%);padding:6px 12px;font-size:13px;white-space:nowrap;pointer-events:none}
.wd-prompt kbd{display:inline-block;min-width:18px;text-align:center;padding:0 5px;margin-right:6px;border-radius:4px;background:#f2b134;color:#1a1a1a;font:800 12px/18px system-ui}
.wd-craftq{position:absolute;left:50%;bottom:84px;transform:translateX(-50%);width:200px;height:6px;border-radius:3px;background:rgba(255,255,255,.1);overflow:hidden}
.wd-craftq i{display:block;height:100%;background:#f2b134}
.wd-gain{position:absolute;right:12px;bottom:140px;display:flex;flex-direction:column;align-items:flex-end;gap:4px;pointer-events:none}
.wd-gain div{padding:4px 10px;border-radius:7px;background:rgba(16,22,20,.78);font-size:13px;display:flex;align-items:center;gap:6px;animation:wdin .2s}
.wd-gain img{width:20px;height:20px}
@keyframes wdin{from{transform:translateX(16px);opacity:0}}
.wd-banner{position:absolute;left:50%;top:12px;transform:translateX(-50%);padding:8px 16px;font-size:14px;text-align:center;max-width:70vw;pointer-events:none}
.wd-banner.red{background:rgba(120,20,20,.85);border-color:rgba(255,120,100,.5)}
.wd-banner.portal{background:rgba(60,20,90,.85);border-color:rgba(190,140,255,.5)}
.wd-chat{position:absolute;left:10px;bottom:12px;width:min(340px,40vw);display:flex;flex-direction:column;gap:3px}
.wd-log{display:flex;flex-direction:column;gap:2px;max-height:180px;overflow:hidden;justify-content:flex-end}
.wd-log div{font-size:13px;text-shadow:0 1px 2px #000,0 0 4px #000;transition:opacity .6s;overflow-wrap:anywhere}
.wd-log div.sys{color:#a9b5a2;font-style:italic}.wd-log div.kill{color:#ff9b8a}.wd-log b{color:#f2b134}.wd-log b.adm{color:#7fd4ff}
.wd-chat.open .wd-log div{opacity:1!important}
.wd-chat input{display:none}
.wd-chat.open input{display:block}
.wd-inv{position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:rgba(5,10,8,.45);z-index:20}
.wd-inv.on{display:flex}
.wd-invbox{display:flex;gap:12px;max-width:98vw;max-height:94%;padding:12px;flex-wrap:wrap;justify-content:center;overflow:auto;align-items:flex-start}
.wd-col{display:flex;flex-direction:column;gap:8px;min-width:0;padding:12px}
.wd-col h3{margin:0;font-size:15px;font-weight:800;color:#f2b134}
.wd-grid{display:grid;grid-template-columns:repeat(6,58px);gap:6px}
.wd-arm{display:flex;gap:6px;align-items:center}
.wd-arm span{font-size:12px;color:#9fb5a8;margin-right:4px}
.wd-sep{height:1px;background:rgba(255,255,255,.1);margin:2px 0}
.wd-detail{min-height:34px;display:flex;align-items:center;gap:8px;font-size:13px;color:#c9d1c0;flex-wrap:wrap;max-width:380px}
.wd-detail button,.wd-btn{padding:7px 12px;border-radius:8px;border:0;background:#2e3b33;font-weight:700}
.wd-detail button:hover,.wd-btn:hover{background:#3d4d43}
.wd-btn.go{background:#f2b134;color:#1d1a10}.wd-btn.go:hover{background:#ffc552}
.wd-btn.red{background:#7a2a22}.wd-btn.red:hover{background:#963428}
.wd-btn.sm{padding:4px 8px;font-size:12px}
.wd-craft{width:330px}
.wd-craft .list,.wd-trade .list{display:flex;flex-direction:column;gap:4px;overflow:auto;max-height:min(60vh,520px);padding-right:4px}
.wd-rc{display:grid;grid-template-columns:38px 1fr auto;gap:8px;align-items:center;text-align:left;padding:5px 8px;border-radius:8px;border:0;background:rgba(255,255,255,.05)}
.wd-rc:hover{background:rgba(255,255,255,.1)}
.wd-rc.no{opacity:.5}
.wd-rc img{width:36px;height:36px}
.wd-rc .nm{font-size:13px}
.wd-rc .cost{font-size:11px;color:#a9b5a2;font-weight:600}
.wd-rc .cost .miss{color:#ff8a7a}
.wd-rc .st{font-size:10px;color:#7fd4ff}
.wd-cont,.wd-trade{display:none}
.wd-cont.on,.wd-trade.on{display:flex}
.wd-trade{width:320px}
.wd-tabs{display:flex;gap:4px;flex-wrap:wrap}
.wd-tabs button{padding:5px 8px;border-radius:7px;border:0;background:rgba(255,255,255,.05);font-size:12px}
.wd-tabs button.on{background:#f2b134;color:#1d1a10}
.wd-over{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;z-index:40}
.wd-dead{background:radial-gradient(circle at 50% 45%,rgba(60,8,8,.55),rgba(0,0,0,.82))}
.wd-dead .card{text-align:center;padding:26px 30px;display:flex;flex-direction:column;gap:12px;align-items:center}
.wd-dead h2{margin:0;font-size:34px;font-weight:900;letter-spacing:-.5px}
.wd-dead p{margin:0;color:#d5c9c4}
.wd-title{background:linear-gradient(180deg,rgba(6,22,32,.25),rgba(6,22,32,.82));overflow-y:auto;overflow-x:hidden;align-items:flex-start;padding:52px 0 24px;touch-action:pan-y;-webkit-overflow-scrolling:touch}
.wd-title .tc{display:grid;grid-template-columns:auto 1fr;gap:28px;align-items:center;max-width:860px;padding:20px;margin:auto}
.wd-title h1{margin:0;font-size:clamp(40px,8vw,78px);line-height:.9;font-weight:900;letter-spacing:-2px;color:#f4f1e4;text-shadow:0 4px 0 #0b3346,0 10px 30px rgba(0,0,0,.4);display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.wd-tag{font-size:13px;letter-spacing:0;padding:4px 10px;border-radius:999px;background:#f2b134;color:#1d1a10;text-shadow:none;font-weight:900}
.wd-title .sub{margin:10px 0 14px;font-size:16px;color:#cfe0d6;max-width:460px;font-weight:600}
.wd-title .prev{width:200px;height:220px;border-radius:18px;background:radial-gradient(circle at 50% 70%,#2f7d5b,#18452f);box-shadow:inset 0 -18px 0 rgba(0,0,0,.18)}
.wd-sw{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 12px}
.wd-sw button{width:30px;height:30px;border-radius:50%;border:3px solid rgba(255,255,255,.15);padding:0}
.wd-sw button.on{border-color:#fff;transform:scale(1.1)}
.wd-hats{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 16px}
.wd-hats button{padding:6px 10px;border-radius:999px;border:0;background:rgba(255,255,255,.08);font-size:12px}
.wd-hats button.on{background:#f2b134;color:#1d1a10}
.wd-title .lab{font-size:12px;color:#9fb5a8;font-weight:700}
.wd-title .how{margin-top:16px;font-size:12px;color:#9fb5a8;line-height:1.6;max-width:480px}
.wd-play{font-size:18px!important;padding:12px 26px!important;border-radius:12px!important}
.wd-srvbtn{position:absolute;right:86px;top:10px;padding:8px 14px!important;border-radius:9px!important;z-index:45}
.wd-srv{position:absolute;right:10px;top:54px;width:min(560px,94vw);max-height:calc(100% - 70px);overflow:auto;padding:14px;z-index:46;display:none;flex-direction:column;gap:10px}
.wd-srv.on{display:flex}
.wd-srv h4{margin:6px 0 0;font-size:13px;color:#f2b134}
.wd-row{display:grid;grid-template-columns:1fr auto;gap:8px;align-items:center;padding:8px 10px;border-radius:9px;background:rgba(255,255,255,.05)}
.wd-row .nm{font-size:14px}.wd-row .ds{font-size:11px;color:#a9b5a2;font-weight:600}
.wd-row .tg{display:flex;gap:4px;flex-wrap:wrap;margin-top:3px}
.wd-row .tg span{font-size:10px;padding:1px 6px;border-radius:999px;background:rgba(127,212,255,.15);color:#bfe6ff}
.wd-row .acts{display:flex;gap:6px}
.wd-form{display:grid;grid-template-columns:1fr 1fr;gap:8px 12px}
.wd-form label{display:flex;flex-direction:column;gap:3px;font-size:11px;color:#9fb5a8}
.wd-form label.ck{flex-direction:row;align-items:center;gap:6px;font-size:13px;color:#e8ece2}
.wd-form .full{grid-column:1/-1}
.wd-adm{position:absolute;right:10px;top:54px;width:min(400px,94vw);max-height:calc(100% - 140px);overflow:auto;padding:12px;z-index:25;display:none;flex-direction:column;gap:8px}
.wd-adm.on{display:flex}
.wd-adm .r{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
.wd-adm .pl{display:flex;justify-content:space-between;align-items:center;gap:6px;padding:4px 6px;border-radius:7px;background:rgba(255,255,255,.05);font-size:12px;flex-wrap:wrap}
.wd-mob{display:none}
.wd.touch .wd-mob{display:block}
.wd-stick{position:absolute;left:0;bottom:0;width:44%;height:58%;z-index:1}
.wd-stick b{position:absolute;left:24px;bottom:110px;width:124px;height:124px;margin:0;border-radius:50%;background:rgba(255,255,255,.07);border:2px solid rgba(255,255,255,.14);transition:opacity .2s;opacity:.65;pointer-events:none}
.wd-stick.on b{opacity:1;transition:none}
.wd-stick i{position:absolute;left:37px;top:37px;width:50px;height:50px;border-radius:50%;background:rgba(255,255,255,.3)}
.wd-hot{z-index:3}.wd-mb{z-index:3}
.wd-mb{position:absolute;border-radius:50%;background:rgba(16,22,20,.7);border:2px solid rgba(255,255,255,.15);font-weight:800;font-size:12px;display:grid;place-items:center;text-align:center;line-height:1.1;padding:2px}
.wd-mb.hit{right:22px;bottom:110px;width:92px;height:92px;background:rgba(242,177,52,.3);border-color:rgba(242,177,52,.7)}
.wd-mb.use{right:126px;bottom:96px;width:66px;height:66px}
.wd-mb.bag{right:126px;bottom:172px;width:52px;height:52px;font-size:11px}
.wd-mb.ch{right:22px;bottom:214px;width:48px;height:48px;font-size:11px}
.wd-mb.pc{right:76px;bottom:214px;width:48px;height:48px;font-size:11px}
.wd-event{position:absolute;left:50%;top:52px;transform:translateX(-50%);padding:5px 12px;font-size:13px;font-weight:800;color:#ffe6a8;z-index:4;white-space:nowrap}.wd-event b{color:#ff8a7a}
.wd-goal{position:absolute;left:10px;top:262px;max-width:230px;padding:6px 10px;font-size:12px;cursor:pointer;z-index:2}.wd-goal b{color:#f2b134;display:block;font-size:11px}.wd-goal i{font-style:normal;color:#8be36b}
.wd-goals{position:absolute;left:10px;top:262px;width:min(300px,90vw);max-height:calc(100% - 290px);overflow:auto;padding:10px;font-size:12px;z-index:22;display:none}.wd-goals.on{display:block}.wd-goals div{padding:4px 2px;border-bottom:1px solid rgba(255,255,255,.06)}.wd-goals .dn{color:#8be36b}.wd-goals .dn::before{content:'✓ '}.wd-goals .td{color:#c9d1c0}
.wd-warp{position:absolute;right:10px;top:54px;width:min(360px,94vw);max-height:calc(100% - 140px);overflow:auto;padding:12px;z-index:26;display:none;flex-direction:column;gap:6px}.wd-warp.on{display:flex}.wd-warp h4{margin:6px 0 0;font-size:12px;color:#9fb5a8}.wd-warp .r{display:flex;flex-wrap:wrap;gap:5px}
.wd.touch .wd-goal{top:200px;font-size:11px;max-width:180px}.wd.touch .wd-goals{top:200px}
@media (max-height:520px){.wd.touch .wd-goal{top:166px;max-width:160px;padding:4px 8px}.wd.touch .wd-goals{top:166px;max-height:calc(100% - 180px)}.wd.touch .wd-event{top:84px;font-size:11px}.wd.touch .wd-boss{top:112px!important}}
.wd-mb.warp{right:130px;bottom:240px;width:52px;height:52px;font-size:11px;background:rgba(242,194,48,.3);border-color:rgba(242,194,48,.7)}
@media (max-height:520px){.wd.touch .wd-mb.warp{right:166px;bottom:84px;width:44px;height:44px}}
.wd-teamp{position:absolute;right:10px;top:54px;width:min(400px,94vw);max-height:calc(100% - 140px);overflow:auto;padding:12px;z-index:25;display:none;flex-direction:column;gap:7px;touch-action:pan-y}.wd-teamp.on{display:flex}
.wd-teamp h3{margin:0;color:#8be36b;font-size:15px}.wd-teamp .r{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.wd-teamp .pl{display:flex;justify-content:space-between;align-items:center;gap:6px;padding:5px 7px;border-radius:7px;background:rgba(255,255,255,.05);font-size:12px;flex-wrap:wrap}
.wd-teamp .sub{font-size:12px;color:#9fb5a8;margin-top:4px}.wd-teamp input{padding:6px 8px;border-radius:7px;border:1px solid rgba(255,255,255,.15);background:rgba(0,0,0,.3);color:#fff}
.wd-teamp table{width:100%;border-collapse:collapse;font-size:12px}.wd-teamp td{padding:3px 4px;border-bottom:1px solid rgba(255,255,255,.06)}.wd-teamp td.v{text-align:right;color:#f2b134}
.wd-tinv{position:absolute;left:50%;top:96px;transform:translateX(-50%);padding:10px 14px;z-index:30;display:flex;gap:8px;align-items:center;flex-wrap:wrap;justify-content:center;max-width:92vw}
.wd-chat .wd-cht{display:none;align-self:flex-start;padding:2px 8px;border-radius:6px;border:0;font-size:11px;font-weight:800;background:#2e3b33;color:#c9d1c0}.wd-chat.open .wd-cht{display:block}.wd-chat .wd-cht.on{background:#2f6b3a;color:#bff5c8}
.wd-log div.team{color:#9ff0a8}.wd-log i.cl{font-style:normal;color:#ffd27a}
.wd.touch .wd-chat{top:256px}.wd.touch .wd-goal{top:198px}
.wd.touch .wd-event{top:92px}.wd-boss{top:90px!important}.wd.touch .wd-boss{top:124px!important}
.wd.touch .wd-bt{top:176px}.wd-bt{position:absolute;left:50%;top:142px;transform:translateX(-50%);padding:6px 8px 6px 12px;font-size:13px;display:flex;gap:10px;align-items:center;z-index:4;background:linear-gradient(90deg,rgba(10,10,12,.92),rgba(40,16,70,.92));border-color:rgba(190,140,255,.45);white-space:nowrap}.wd-bt b{color:#d7b3ff}.wd-bt button{padding:5px 12px;border-radius:7px;border:0;background:#f2f2f6;color:#111;font-weight:800;cursor:pointer}
.wd-mini{position:absolute;inset:0;z-index:60;background:#000}.wd-minib{position:absolute;inset:0}.wd-minih{position:absolute;left:50%;top:40%;transform:translate(-50%,-50%);z-index:70;pointer-events:none;padding:12px 22px;border-radius:12px;background:rgba(0,0,0,.82);color:#fff;font:900 22px system-ui;letter-spacing:.3px;border:1px solid rgba(255,255,255,.4);animation:wdmh 3.2s forwards}@keyframes wdmh{0%,70%{opacity:1}100%{opacity:0}}
.wd-book{position:absolute;inset:0;z-index:40;display:flex;align-items:center;justify-content:center;background:rgba(5,4,10,.55)}.wd-book .pg{width:min(460px,92%);max-height:86%;overflow:auto;padding:26px 28px;border-radius:6px;background:#efe3c4;color:#2b1d12;box-shadow:0 20px 60px rgba(0,0,0,.6),inset 0 0 0 1px #b99a62,inset 0 0 40px rgba(120,80,30,.25);font:16px/1.55 Georgia,'Times New Roman',serif}.wd-book h3{margin:0 0 4px;font-size:22px;color:#4a2d6b}.wd-book .sub{font-style:italic;color:#7a5a3a;margin-bottom:14px;font-size:14px}.wd-book ol{margin:0;padding-left:22px}.wd-book li{margin:0 0 12px}.wd-book button{margin-top:6px;padding:7px 16px;border-radius:6px;border:1px solid #7a5a3a;background:#4a2d6b;color:#fff;font:700 14px system-ui;cursor:pointer}
.wd-boss{pointer-events:none;position:absolute;left:50%;top:56px;transform:translateX(-50%);width:min(460px,80vw);padding:6px 10px;text-align:center;font-size:13px}
.wd-boss .bb{height:10px;border-radius:5px;background:rgba(255,255,255,.1);overflow:hidden;margin-top:4px}.wd-boss .bb i{display:block;height:100%;background:linear-gradient(90deg,#8a4dff,#ff5ad9)}
.wd-load{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;z-index:60;background:rgba(6,10,20,.75);font-size:18px}
.wd.touch .wd-chat{bottom:auto;top:250px;width:min(260px,55vw)}
.wd.touch .wd-bars{right:auto;left:50%;transform:translateX(-50%);bottom:auto;top:10px;width:190px;grid-template-columns:1fr 1fr 1fr;gap:4px;padding:5px}
.wd.touch .wd-buffs{grid-column:1/-1}
.wd.touch .wd-bar{height:14px}.wd.touch .wd-bar span{font-size:9px;line-height:14px;left:4px}
.wd.touch .wd-map{width:96px;height:96px}.wd.touch .wd-map canvas{width:96px;height:96px}
.wd.touch .wd-info{top:114px}.wd.touch .wd-tools{top:164px}
.wd.touch .wd-slot{width:48px;height:48px}.wd.touch .wd-slot img{width:34px;height:34px}
.wd.touch .wd-grid{grid-template-columns:repeat(6,48px)}
.wd.touch .wd-craft{width:min(330px,94vw)}
.wd.touch .wd-prompt{bottom:auto;top:44%}
.wd.touch .wd-gain{bottom:auto;top:130px}
.wd.touch .wd-banner{top:52px}
.wd.touch .wd-chat:not(.open){pointer-events:none}
@media (max-height:520px){
.wd.touch .wd-map,.wd.touch .wd-map canvas{width:78px;height:78px}
.wd.touch .wd-info{top:94px;font-size:11px;padding:4px 8px}.wd.touch .wd-tools{top:136px}.wd.touch .wd-tools button{padding:4px 8px;font-size:11px}
.wd.touch .wd-chat{top:48px;left:auto;right:10px;width:min(300px,36vw)}.wd.touch .wd-chat:not(.open) .wd-log{max-height:62px}.wd.touch .wd-log div{font-size:11px;text-align:right}
.wd.touch .wd-mb.hit{right:18px;bottom:18px;width:84px;height:84px}
.wd.touch .wd-mb.use{right:112px;bottom:12px;width:58px;height:58px}
.wd.touch .wd-mb.bag{right:112px;bottom:80px;width:48px;height:48px}
.wd.touch .wd-mb.ch{right:18px;bottom:112px;width:44px;height:44px}
.wd.touch .wd-mb.pc{right:68px;bottom:112px;width:44px;height:44px}
.wd.touch .wd-stick b{bottom:24px;left:30px}
.wd.touch .wd-stick{height:70%;width:34%}
.wd.touch .wd-hot{bottom:6px;padding:4px;gap:4px}.wd.touch .wd-hot .wd-slot{width:42px;height:42px}.wd.touch .wd-hot .wd-slot img{width:30px;height:30px}
.wd.touch .wd-grid{grid-template-columns:repeat(6,40px);gap:4px}.wd.touch .wd-invbox .wd-slot{width:40px;height:40px}.wd.touch .wd-invbox .wd-slot img{width:28px;height:28px}
.wd.touch .wd-invbox{max-height:100%;padding:6px;gap:8px}.wd.touch .wd-col{padding:8px;gap:5px}
.wd.touch .wd-craft .list{max-height:52vh}
.wd.touch .wd-adm,.wd.touch .wd-srv{top:8px;max-height:calc(100% - 16px)}
.wd.touch .wd-prompt{top:30%}
}
@media (max-height:520px){.wd-title{padding-top:46px}.wd-title .tc{gap:18px;padding:10px 20px}.wd-title .prev{width:150px;height:165px}.wd-title h1{font-size:44px}.wd-title .sub{margin:6px 0 8px;font-size:14px}}
@media (max-width:640px){.wd-prow{justify-content:center}.wd-title .how{margin-left:auto;margin-right:auto}.wd-title .prev{width:150px;height:165px}.wd-title .tc{grid-template-columns:1fr;justify-items:center;text-align:center}.wd-sw,.wd-hats{justify-content:center}.wd-title .sub{margin-left:auto;margin-right:auto}.wd-form{grid-template-columns:1fr}}
`;

const AUD={ctx:null,on:true,v:.22,
  init(){if(this.ctx)return;try{this.ctx=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}},
  noise(dur,f,q,g,type){const a=this.ctx;if(!a||!this.on)return;const n=a.createBuffer(1,Math.ceil(a.sampleRate*dur),a.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)**2;
    const s=a.createBufferSource();s.buffer=n;const fl=a.createBiquadFilter();fl.type=type||'bandpass';fl.frequency.value=f;fl.Q.value=q||1;const gg=a.createGain();gg.gain.value=g*this.v;s.connect(fl);fl.connect(gg);gg.connect(a.destination);s.start()},
  tone(f1,f2,dur,g,type){const a=this.ctx;if(!a||!this.on)return;const o=a.createOscillator(),gg=a.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f1,a.currentTime);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),a.currentTime+dur);gg.gain.setValueAtTime(g*this.v,a.currentTime);gg.gain.exponentialRampToValueAtTime(.001,a.currentTime+dur);o.connect(gg);gg.connect(a.destination);o.start();o.stop(a.currentTime+dur)},
  play(k,vol){vol=vol==null?1:vol;if(vol<.05)return;
    if(k==='wood'){this.noise(.09,700,2,1.4*vol);this.tone(180,120,.08,.4*vol,'triangle')}
    else if(k==='stone'){this.noise(.06,2600,3,1.2*vol);this.tone(900,600,.05,.15*vol,'square')}
    else if(k==='hit'){this.tone(160,60,.12,.9*vol,'triangle');this.noise(.05,900,1,.6*vol)}
    else if(k==='swish'){this.noise(.08,1800,.6,.35*vol,'highpass')}
    else if(k==='gun'){this.noise(.14,1400,.5,2*vol,'lowpass');this.tone(140,50,.1,.5*vol,'square')}
    else if(k==='heavy'){this.noise(.22,700,.5,2.4*vol,'lowpass');this.tone(90,40,.18,.7*vol,'square')}
    else if(k==='bow'){this.tone(320,140,.14,.5*vol,'triangle')}
    else if(k==='boom'){this.noise(.9,300,.4,3*vol,'lowpass');this.tone(80,30,.6,1.2*vol)}
    else if(k==='build'){this.tone(240,200,.06,.6*vol,'square');setTimeout(()=>this.tone(220,180,.06,.5*vol,'square'),90)}
    else if(k==='pick'){this.tone(660,990,.09,.35*vol)}
    else if(k==='door'){this.tone(200,140,.15,.4*vol,'sawtooth')}
    else if(k==='eat'){this.noise(.1,1200,2,.5*vol);setTimeout(()=>this.noise(.1,1100,2,.5*vol),130)}
    else if(k==='drink'){this.tone(500,300,.1,.3*vol);setTimeout(()=>this.tone(480,280,.1,.3*vol),120)}
    else if(k==='made'){this.tone(523,784,.12,.3*vol)}
    else if(k==='break'){this.noise(.35,500,.6,1.6*vol,'lowpass')}
    else if(k==='alarm'){for(let i=0;i<4;i++)setTimeout(()=>this.tone(880,440,.25,.5*vol,'square'),i*300)}
    else if(k==='portal'){this.tone(200,900,.6,.5*vol,'sine');this.tone(300,1200,.6,.3*vol,'triangle')}
    else if(k==='splash'){this.noise(.25,900,.6,.9*vol)}
    else if(k==='die'){this.tone(300,80,.5,.6*vol,'triangle')}
    else if(k==='step'){this.noise(.05,vol>1?900:520,1.2,.32*Math.min(1,vol),'lowpass')}
    else if(k==='stepsand'){this.noise(.07,1500,.8,.22*vol,'highpass')}
    else if(k==='stepwood'){this.tone(140,90,.06,.35*vol,'triangle');this.noise(.04,600,1.5,.25*vol)}
    else if(k==='stephard'){this.noise(.03,2600,4,.28*vol);this.tone(420,300,.03,.12*vol,'square')}
    else if(k==='swim'){this.noise(.18,700,.8,.35*vol,'lowpass')}
    else if(k==='dig'){this.noise(.12,500,.8,.9*vol,'lowpass');setTimeout(()=>this.noise(.08,1600,1,.4*vol,'highpass'),70)}
    else if(k==='treasure'){[523,659,784,1047,1319].forEach((f,i)=>setTimeout(()=>this.tone(f,f*1.01,.22,.35*vol,'triangle'),i*90))}
    else if(k==='star'){this.tone(1400,2200,.05,.12*vol,'sine')}
    else if(k==='rainbow'){[392,494,587,784,988,1175,1568].forEach((f,i)=>setTimeout(()=>{this.tone(f,f,.5,.3*vol,'triangle');this.tone(f*1.5,f*1.5,.4,.12*vol,'sine')},i*120))}
    else if(k==='roar'){this.tone(110,45,1.1,1.1*vol,'sawtooth');this.noise(1,260,.5,1.6*vol,'lowpass')}
    else if(k==='roarrb'){this.tone(180,60,1.2,1*vol,'sawtooth');this.tone(260,90,1.2,.6*vol,'square');this.noise(1.1,400,.4,1.6*vol,'lowpass')}
    else if(k==='goal'){[660,880,1320].forEach((f,i)=>setTimeout(()=>this.tone(f,f,.25,.4*vol,'triangle'),i*110))}
    else if(k==='chest'){this.tone(180,260,.25,.35*vol,'sawtooth');this.noise(.2,900,2,.4*vol)}
    else if(k==='lock'){this.tone(90,60,.5,1.2*vol,'square');this.noise(.4,300,.5,1.8*vol,'lowpass')}
    else if(k==='bell'){for(let i=0;i<3;i++)setTimeout(()=>{this.tone(1046,1040,1.2,.5*vol,'sine');this.tone(2093,2090,.8,.15*vol,'sine')},i*650)}
    else if(k==='horn'){this.tone(110,104,1.8,.9*vol,'sawtooth');this.tone(165,158,1.8,.5*vol,'square')}
    else if(k==='hurtme'){this.tone(220,120,.14,.5*vol,'square');this.noise(.08,500,1,.5*vol)}
    else if(k==='rustle'){this.noise(.12,2200,.7,.3*vol,'bandpass')}
    else if(k==='tick'){this.tone(1200,1100,.03,.15*vol,'square')}
    else if(k==='warp'){this.tone(1600,200,.5,.4*vol,'sine');this.tone(400,2400,.5,.3*vol,'triangle')}
    else if(k==='coin'){this.tone(988,988,.07,.25*vol,'square');setTimeout(()=>this.tone(1319,1319,.15,.25*vol,'square'),70)}},
  amb:{},
  ambient(k,target){const a=this.ctx;if(!a)return;let n=this.amb[k];if(!n){if(target<.01)return;const len=a.sampleRate*2,b=a.createBuffer(1,len,a.sampleRate),d=b.getChannelData(0);let last=0;for(let i=0;i<len;i++){const w=Math.random()*2-1;last=k==='hum'?Math.sin(i/len*Math.PI*2*220)*.5+Math.sin(i/len*Math.PI*2*330)*.3:(last+.02*w)/1.02;d[i]=k==='hum'?last:last*3.5}
      const src=a.createBufferSource();src.buffer=b;src.loop=true;const fl=a.createBiquadFilter();fl.type='lowpass';fl.frequency.value={sea:700,wind:1400,lava:220,void:300,hum:2000}[k]||600;const g=a.createGain();g.gain.value=0;src.connect(fl);fl.connect(g);g.connect(a.destination);src.start();n=this.amb[k]={src,g,fl,v:0}}
    n.v+=(target-n.v)*.04;n.g.gain.value=this.on?n.v*this.v*({sea:1.6,wind:.7,lava:1.8,void:1.2,hum:.18}[k]||1):0;if(k==='sea')n.fl.frequency.value=500+Math.sin(performance.now()/2300)*250+250},
  stopAmb(){for(const k in this.amb){try{this.amb[k].src.stop()}catch(e){}}this.amb={}}};

function start(box,api){
  if(!document.getElementById('wdcss')){const st=document.createElement('style');st.id='wdcss';st.textContent=CSS;document.head.append(st)}
  const touch=matchMedia('(pointer:coarse)').matches||('ontouchstart' in window&&innerWidth<1000);
  const root=document.createElement('div');root.className='wd lobby'+(touch?' touch':'');document.body.classList.add('wd-on');box.style.position='relative';box.append(root);
  root.innerHTML=`<canvas class="wdc"></canvas>
  <div class="wd-hud">
  <div class="wd-map wp"><canvas width="320" height="320"></canvas><div class="wd-leg"></div></div><div class="wd-info wp"></div>
  <div class="wd-tools"><button class="b-isl">Islands</button><button class="b-team">Team</button><button class="b-adm" hidden>Admin</button></div>
  <div class="wd-banner wp" hidden></div>
  <div class="wd-chat"><div class="wd-log"></div><button class="wd-cht">Everyone</button><input maxlength="140" placeholder="Say something, Enter to send"></div>
  <div class="wd-gain"></div><div class="wd-prompt wp" hidden></div><div class="wd-craftq" hidden><i></i></div>
  <div class="wd-hot wp"></div>
  <div class="wd-bars wp"><div class="wd-bar hp"><i></i><span>Health</span></div><div class="wd-bar fd"><i></i><span>Food</span></div><div class="wd-bar wt"><i></i><span>Water</span></div><div class="wd-buffs"></div></div>
  <div class="wd-mob"><div class="wd-stick"><b><i></i></b></div><button class="wd-mb hit">Hit</button><button class="wd-mb use">Use</button><button class="wd-mb bag">Bag</button><button class="wd-mb ch">Chat</button><button class="wd-mb pc" hidden>Piece</button><button class="wd-mb warp" hidden>Warp</button></div>
  <div class="wd-boss wp" hidden><span></span><div class="bb"><i></i></div></div>
  <div class="wd-teamp wp"></div><div class="wd-tinv wp" hidden></div>
  <div class="wd-event wp" hidden></div><div class="wd-bt wp" hidden></div><div class="wd-goal wp" hidden></div><div class="wd-goals wp"></div><div class="wd-warp wp"></div>
  <div class="wd-adm wp"></div>
  </div>
  <div class="wd-inv"><div class="wd-invbox"><div class="wd-col wp"><h3>Inventory</h3><div class="wd-grid main"></div><div class="wd-sep"></div><div class="wd-grid hot2"></div><div class="wd-arm"><span>Wearing</span></div><div class="wd-detail"></div></div>
    <div class="wd-col wp wd-cont"><h3 class="ct"></h3><div class="wd-grid cgrid"></div><button class="wd-btn takeall">Take all</button></div>
    <div class="wd-col wp wd-trade"><h3 class="tt"></h3><div class="list"></div></div>
    <div class="wd-col wp wd-craft"><h3>Crafting</h3><input class="srch" placeholder="Search recipes"><div class="wd-tabs"></div><div class="list"></div><button class="wd-btn qx" hidden>Cancel last craft</button></div></div></div>`;
  const $=s=>root.querySelector(s);
  const cv=$('.wdc'),c=cv.getContext('2d');
  const S={on:false,me:0,x:0,y:0,sx:0,sy:0,inv:[],sel:0,aim:0,hp:100,food:70,water:70,dead:false,g:null,dim:0,N:320,st:new Map(),grid:new Map(),deadN:new Set(),pl:new Map(),mb:new Map(),en:new Map(),vh:new Map(),sh:new Map(),fr:[],who:new Map(),
    look:{col:'#4fb3ff',hat:'none'},off:0,toff:0,keys:{},mouse:{x:0,y:0,down:false,in:false},fire:false,mx:0,my:0,sent:'',sentT:0,parts:[],shake:0,open:null,trade:null,pick:null,tab:'all',srch:'',q:null,online:0,invOpen:false,chatOpen:false,hurt:0,lastHp:100,light:[],flash:[],mine:new Set(),mapBig:false,
    world:null,boss:{on:0},fxDark:0,fxInv:0,fxFrz:0,gfx:0,mini:null,autoBoss:false,fort:{state:'sealed',until:0,by:''},lock:null,vopen:false,ship:null,shipUntil:0,tmap:null,goals:0,team:null,tags:new Map(),lwp:[],teamChat:false,olist:[],board:null,tview:'team',wipeAt:0,won3:false,stepD:0,piece:0,loading:null,lq:[],veh:0,vehK:null,pv:null,buf:[0,0],seed:0,bannerT:0};
  try{const sv=JSON.parse(localStorage.getItem('wdlook')||'null');if(sv&&COLS.includes(sv.col))S.look.col=sv.col;if(sv&&HATS.some(h=>h[0]===sv.hat))S.look.hat=sv.hat}catch(e){}
  let W=0,H=0,dpr=1,scale=1,raf=0,stopped=false;
  function size(){const r=root.getBoundingClientRect();W=Math.max(1,r.width);H=Math.max(1,r.height);dpr=Math.min(2,devicePixelRatio||1);cv.width=W*dpr|0;cv.height=H*dpr|0;scale=Math.max(.5,Math.min(1.35,Math.max(W,H)/(touch?1050:1500)))}
  const ro=new ResizeObserver(size);ro.observe(root);size();
  const send=o=>api.send(o);

  const chunks=new Map(),CS=16;
  function chunk(cx,cy){const k=cx+','+cy;let ch=chunks.get(k);if(ch){chunks.delete(k);chunks.set(k,ch);return ch}
    const R=.5,cvs=document.createElement('canvas');cvs.width=cvs.height=CS*T*R;const g=cvs.getContext('2d');g.scale(R,R);const w=S.g,P=PAL[S.dim];
    g.fillStyle=P[0];g.fillRect(0,0,CS*T,CS*T);
    const pass=(test,col,rad,jit)=>{g.fillStyle=col;for(let ty=cy*CS-1;ty<=cy*CS+CS;ty++)for(let tx=cx*CS-1;tx<=cx*CS+CS;tx++){const t=w.tile(tx,ty);if(!test(t))continue;
      const h=G.hash(tx,ty,w.seed+31);g.beginPath();g.arc((tx-cx*CS)*T+T/2+(h-.5)*jit,(ty-cy*CS)*T+T/2+(G.hash(tx,ty,w.seed+32)-.5)*jit,T*(rad+h*.08),0,7);g.fill()}};
    pass(t=>t>=1,P[1],.74,10);pass(t=>t>=2,P[2],.72,8);for(const t of[5,4,6,7,3])pass(q=>q===t,P[t],.68,8);
    for(let ty=cy*CS;ty<cy*CS+CS;ty++)for(let tx=cx*CS;tx<cx*CS+CS;tx++){const t=w.tile(tx,ty),bx=(tx-cx*CS)*T,by=(ty-cy*CS)*T;
      if(t===8||t===9){g.fillStyle=P[t];g.fillRect(bx-1,by-1,T+2,T+2);if(S.dim===4){for(let i=0;i<22;i++){const h=G.hash(tx*3+i,ty*7,w.seed+70),h2=G.hash(tx*5,ty*3+i,w.seed+71);g.fillStyle=h<.5?'rgba(255,255,255,'+(.08+h2*.14)+')':'rgba(0,0,0,.35)';g.fillRect(bx+h2*T,by+G.hash(tx+i,ty,w.seed+72)*T,2+h*6,2)}continue}if(t===8){g.strokeStyle='rgba(0,0,0,.12)';g.lineWidth=2;g.strokeRect(bx+2,by+2,T-4,T-4)}else if(G.hash(tx,ty,5)<.5){g.fillStyle='rgba(255,230,120,.35)';g.fillRect(bx+T/2-3,by+20,6,24)}continue}
      for(let i=0;i<5;i++){const h=G.hash(tx*7+i,ty*13,w.seed+40),h2=G.hash(tx*5,ty*11+i,w.seed+41),x=bx+h*T,y=by+h2*T;
        if(t===5||t===4){if(h<.5){g.strokeStyle=S.dim===2?(t===4?'#3e2b5c':'#b9b38a'):S.dim?(t===4?'#3a1512':'#9a3a34'):(t===4?'#3d7a31':'#7cbc5c');g.lineWidth=2.5;g.beginPath();g.moveTo(x,y);g.lineTo(x-3,y-7);g.moveTo(x,y);g.lineTo(x+3,y-8);g.stroke()}}
        else if(t===2||t===7){g.fillStyle=h<.5?'rgba(0,0,0,.08)':'rgba(255,255,255,.18)';g.beginPath();g.arc(x,y,2,0,7);g.fill()}
        else if(t===6){g.fillStyle=S.dim?'rgba(150,110,255,.2)':'rgba(170,200,230,.5)';g.beginPath();g.arc(x,y,2.5,0,7);g.fill()}
        else if(t===3){if(h<.4){g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=2;g.beginPath();g.moveTo(x,y);g.lineTo(x+8,y+4);g.stroke()}}
        else if(t===0&&S.dim===2){if(h<.25){g.fillStyle='rgba(220,210,255,'+(.2+h2*.6)+')';g.fillRect(x,y,2+h2*2,2+h2*2)}}
        else if(t===1&&h<.2){g.strokeStyle='rgba(255,255,255,.12)';g.lineWidth=2;g.beginPath();g.moveTo(x-6,y);g.quadraticCurveTo(x,y-4,x+6,y);g.stroke()}}
      if(t===4&&G.hash(tx,ty,w.seed+50)<.35){g.fillStyle='rgba(0,0,0,.14)';g.beginPath();g.arc(bx+T/2,by+T/2,T*.45,0,7);g.fill()}}
    chunks.set(k,cvs);if(chunks.size>34)chunks.delete(chunks.keys().next().value);return cvs}
  let mini=null;
  function buildMini(){const w=S.g,N=S.N,img=new ImageData(N,N),P=PAL[S.dim].map(h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]);
    for(let i=0;i<N*N;i++){let cl=P[w.tiles[i]];if(w.walls.has(i))cl=[40,40,48];img.data[i*4]=cl[0];img.data[i*4+1]=cl[1];img.data[i*4+2]=cl[2];img.data[i*4+3]=255}
    const tmp=document.createElement('canvas');tmp.width=tmp.height=N;tmp.getContext('2d').putImageData(img,0,0);mini=tmp}
  function drawMini(){const m=$('.wd-map canvas'),g=m.getContext('2d');if(!mini)return;const Z=320;g.imageSmoothingEnabled=false;g.clearRect(0,0,Z,Z);g.drawImage(mini,0,0,Z,Z);const k=Z/(S.N*T);
    if(S.mapBig){const lg=$('.wd-leg');if(lg.dataset.d!==String(S.dim)){lg.dataset.d=S.dim;const seen=[...new Set(S.g.mons.map(m=>m.type))].filter(t=>MDOT[t]);lg.innerHTML=seen.map(t=>'<span><i style="background:'+MDOT[t]+'"></i>'+MONS[t].n+'</span>').join('')}g.font='bold 10px system-ui';g.textAlign='center';const big=[],small=[];for(const m2 of S.g.mons)((m2.tier>=3||m2.lock)?big:small).push(m2);for(const m2 of small){const r=m2.tier>=2?3:2;g.fillStyle='rgba(0,0,0,.55)';g.fillRect((m2.x+m2.w/2)*T*k-r-1,(m2.y+m2.h/2)*T*k-r-1,r*2+2,r*2+2);g.fillStyle=MDOT[m2.type]||'#fff';g.fillRect((m2.x+m2.w/2)*T*k-r,(m2.y+m2.h/2)*T*k-r,r*2,r*2)}for(const m2 of big){const x=(m2.x+m2.w/2)*T*k,y=(m2.y+m2.h/2)*T*k;g.fillStyle='rgba(0,0,0,.6)';g.fillText(MONS[m2.type].n,x+1,y+1);g.fillStyle=m2.lock?'#ff8a7a':m2.safe?'#8be36b':m2.tier>=2?'#ffd166':'#fff';g.fillText(MONS[m2.type].n,x,y)}}
    else for(const m2 of S.g.mons){if(m2.tier<3)continue;g.fillStyle=m2.type==='fortress'?'#ff5a4a':m2.safe?'#8be36b':'#f2b134';g.fillRect((m2.x+m2.w/2)*T*k-3,(m2.y+m2.h/2)*T*k-3,6,6)}
    g.fillStyle='rgba(242,177,52,.9)';for(const s of S.st.values())if(S.mine.has(s.id)){g.fillRect(s.tx*T*k-3,s.ty*T*k-3,6,6)}
    if(S.dim===0&&S.tmap){const x=(S.tmap[0]+.5)*T*k,y=(S.tmap[1]+.5)*T*k;g.strokeStyle='#c0392b';g.lineWidth=S.mapBig?4:3;const r2=S.mapBig?7:5;g.beginPath();g.moveTo(x-r2,y-r2);g.lineTo(x+r2,y+r2);g.moveTo(x+r2,y-r2);g.lineTo(x-r2,y+r2);g.stroke()}
    for(const w of wpList())if(w[2]===S.dim){const x=w[0]*k,y=w[1]*k;g.fillStyle='#ffd166';g.strokeStyle=INK;g.lineWidth=2;g.beginPath();g.arc(x,y-6,S.mapBig?6:5,Math.PI*.85,Math.PI*.15);g.lineTo(x,y);g.closePath();g.fill();g.stroke()}
    if(S.team)for(const mm of S.team.m)if(mm.on&&mm.k!==S.team.me&&mm.d===S.dim&&mm.x!=null){g.fillStyle='#8be36b';g.strokeStyle=INK;g.lineWidth=2;g.beginPath();g.arc(mm.x*k,mm.y*k,S.mapBig?6:4,0,7);g.fill();g.stroke();if(S.mapBig){g.font='bold 10px system-ui';g.textAlign='center';g.fillStyle='#8be36b';g.fillText(mm.n,mm.x*k,mm.y*k-9)}}
    if(S.dim===0&&S.ship){g.save();g.translate(S.ship.rx*k,S.ship.ry*k);g.rotate(S.ship.ra);g.fillStyle='#15151a';g.strokeStyle='#ff8a7a';g.lineWidth=2;g.beginPath();g.moveTo(10,0);g.lineTo(-8,-5);g.lineTo(-8,5);g.closePath();g.fill();g.stroke();g.restore()}
    g.save();g.translate(S.x*k,S.y*k);g.rotate(S.aim);g.beginPath();g.moveTo(9,0);g.lineTo(-6,-6);g.lineTo(-3,0);g.lineTo(-6,6);g.closePath();g.fillStyle='#fff';g.fill();g.strokeStyle=INK;g.lineWidth=2;g.stroke();g.restore()}

  const nodeAlive=n=>n&&!S.deadN.has(n.id);
  const nodeAt=(tx,ty)=>{if(!S.g||tx<0||ty<0||tx>=S.N||ty>=S.N)return null;const n=S.g.nodes[ty*S.N+tx];return n&&nodeAlive(n)?n:null};
  const stSolid=(tx,ty)=>{const s=S.grid.get(ty*S.N+tx);return!!(s&&ITEMS[s.k].solid&&!(ITEMS[s.k].door&&s.open))};
  const floorAt=(tx,ty)=>S.grid.has(ty*S.N+tx);
  const wings=()=>S.dim===2&&S.inv[31]&&ITEMS[S.inv[31][0]].wings;
  const solid=(tx,ty)=>{if(tx<0||ty<0||tx>=S.N||ty>=S.N)return true;const t0=S.g.tiles[ty*S.N+tx];if((S.dim===1||S.dim>=3)&&t0===0)return true;if(S.dim===2&&t0===0&&!floorAt(tx,ty)&&!wings())return true;return S.g.blocks(tx,ty)||stSolid(tx,ty)};
  const fSolid=(tx,ty)=>{if(tx<0||ty<0||tx>=S.N||ty>=S.N)return true;return S.g.blocks(tx,ty)||stSolid(tx,ty)};
  function addSt(r){const s={id:r[0],k:r[1],tx:r[2],ty:r[3],hp:r[4],open:r[5],crop:null,g:r[7]|0};if(r[6]){const[id,at]=r[6].split('|');s.crop={id,at:+at}}const old=S.st.get(s.id);if(old)S.grid.delete(old.ty*S.N+old.tx);S.st.set(s.id,s);S.grid.set(s.ty*S.N+s.tx,s)}

  const hot=$('.wd-hot'),main=$('.wd-grid.main'),hot2=$('.wd-grid.hot2'),cgrid=$('.cgrid'),armR=$('.wd-arm');
  function slotEl(where,i,lab){const b=document.createElement('button');b.className='wd-slot'+(lab?' arm':'');b.dataset.w=where;b.dataset.i=i;b.innerHTML='<img alt=""><span class="n"></span>'+(where==='h'?'<span class="k">'+(i+1)+'</span>':'')+(lab?'<span class="al">'+lab+'</span>':'');return b}
  for(let i=0;i<6;i++){hot.append(slotEl('h',i));hot2.append(slotEl('i',i))}for(let i=6;i<30;i++)main.append(slotEl('i',i));armR.append(slotEl('i',30,'Head'),slotEl('i',31,'Body'),slotEl('i',32,'Legs'));
  function paintSlot(b,s){const im=b.querySelector('img'),n=b.querySelector('.n'),al=b.querySelector('.al');if(s){if(im.dataset.id!==s[0]){im.src=A.iconURL(s[0]);im.dataset.id=s[0]}im.style.visibility='visible';n.textContent=s[1]>1?s[1]:'';b.title=ITEMS[s[0]].n;if(al)al.hidden=true}else{im.style.visibility='hidden';im.dataset.id='';n.textContent='';b.title='';if(al)al.hidden=false}}
  function paintInv(){hot.querySelectorAll('.wd-slot').forEach((b,i)=>{paintSlot(b,S.inv[i]);b.classList.toggle('on',i===S.sel)});
    root.querySelectorAll('.wd-invbox .wd-slot').forEach(b=>{const w=b.dataset.w,i=+b.dataset.i;paintSlot(b,w==='i'?S.inv[i]:S.open&&S.open.items[i]);b.classList.toggle('pick',!!S.pick&&S.pick[0]===w&&S.pick[1]===i);b.classList.toggle('on',w==='i'&&i===S.sel)});
    paintDetail();if(S.invOpen){paintCraft();if(S.trade)paintTrade()}}
  function paintDetail(){const d=$('.wd-detail');d.innerHTML='';const p=S.pick;if(!p){d.textContent=touch?'Tap an item, then a slot to move it.':'Click an item, then a slot to move it. Shift-click moves it across or puts on armor.';return}
    const s=(p[0]==='i'?S.inv:S.open&&S.open.items||[])[p[1]];if(!s){S.pick=null;return paintDetail()}const it=ITEMS[s[0]];
    const t=document.createElement('span');t.textContent=it.n+(s[1]>1?' ×'+s[1]:'')+(it.def?' · blocks '+Math.round(it.def*100)+'%':'')+(it.dmg?' · '+it.dmg+' damage':'');d.append(t);
    const btn=(l,f)=>{const b=document.createElement('button');b.textContent=l;b.onclick=f;d.append(b)};
    if(p[0]==='i'&&it.k==='map')btn('Read',()=>send({t:'wd.eat',i:p[1]}));
    if(p[0]==='i'&&(it.k==='food'||it.k==='med'))btn(it.k==='med'?'Use':'Eat',()=>send({t:'wd.eat',i:p[1]}));
    if(p[0]==='i'&&it.k==='armor')btn(p[1]>=30?'Take off':'Wear',()=>{send({t:'wd.mv',a:['i',p[1]],q:1});S.pick=null});
    if(p[0]==='i')btn('Drop',()=>{send({t:'wd.drop',i:p[1]});S.pick=null;paintInv()})}
  function slotClick(b,e){const w=b.dataset.w,i=+b.dataset.i;if(w==='h'){S.sel=i;paintInv();return}
    const arr=w==='i'?S.inv:S.open&&S.open.items;if(!arr)return;
    if(e.shiftKey&&arr[i]){send({t:'wd.mv',a:[w,i],q:1});S.pick=null;return paintInv()}
    if(S.pick){if(S.pick[0]===w&&S.pick[1]===i){S.pick=null}else{send({t:'wd.mv',a:S.pick,b:[w,i]});S.pick=null}}
    else if(arr[i])S.pick=[w,i];paintInv()}
  root.addEventListener('click',e=>{const b=e.target.closest('.wd-slot');if(b){slotClick(b,e);e.stopPropagation()}});
  root.addEventListener('dblclick',e=>{const b=e.target.closest('.wd-slot');if(b&&b.dataset.w!=='h'){send({t:'wd.mv',a:[b.dataset.w,+b.dataset.i],q:1});S.pick=null}});
  $('.takeall').onclick=()=>{if(!S.open)return;S.open.items.forEach((s,i)=>{if(s)send({t:'wd.mv',a:['c',i],q:1})})};
  const tabs=$('.wd-tabs');CATS.forEach(([k,l])=>{const b=document.createElement('button');b.textContent=l;b.dataset.k=k;b.onclick=()=>{S.tab=k;paintCraft()};tabs.append(b)});
  $('.srch').addEventListener('input',e=>{S.srch=e.target.value.trim().toLowerCase();paintCraft()});
  $('.srch').addEventListener('keydown',e=>e.stopPropagation());
  const have=id=>S.inv.reduce((n,s)=>n+(s&&s[0]===id?s[1]:0),0);
  function nearSt(k){const list=[];const tx=Math.floor(S.x/T),ty=Math.floor(S.y/T);for(let y=ty-4;y<=ty+4;y++)for(let x=tx-4;x<=tx+4;x++){const s=S.grid.get(y*S.N+x);if(s)list.push(s)}return G.stationOk(list,k,S.x,S.y)}
  function paintCraft(){tabs.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.k===S.tab));const L=$('.wd-craft .list');L.innerHTML='';const cr=S.world&&S.world.creative;
    RECIPES.forEach((r,i)=>{if(S.tab!=='all'&&catOf(r)!==S.tab)return;if(S.srch&&!ITEMS[r[0]].n.toLowerCase().includes(S.srch))return;
      const can=cr||Object.entries(r[2]).every(([k,v])=>have(k)>=v),stOk=cr||!r[4]||nearSt(r[4]);
      const b=document.createElement('button');b.className='wd-rc'+(can&&stOk?'':' no');const im=document.createElement('img');im.src=A.iconURL(r[0]);im.alt='';
      const tx=document.createElement('div');const nm=document.createElement('div');nm.className='nm';nm.textContent=ITEMS[r[0]].n+(r[1]>1?' ×'+r[1]:'');
      const cost=document.createElement('div');cost.className='cost';Object.entries(r[2]).forEach(([k,v],j)=>{const sp=document.createElement('span');sp.textContent=(j?', ':'')+v+' '+ITEMS[k].n.toLowerCase();if(have(k)<v)sp.className='miss';cost.append(sp)});
      tx.append(nm,cost);if(r[4]){const s=document.createElement('div');s.className='st';s.textContent=(stOk?'At ':'Needs ')+G.stationName(r[4]);tx.append(s)}
      const five=document.createElement('span');five.className='wd-btn sm';five.textContent='×5';five.onclick=e=>{e.stopPropagation();send({t:'wd.craft',r:r[0],i,n:5})};
      b.append(im,tx,five);b.onclick=e=>send({t:'wd.craft',r:r[0],i,n:e.shiftKey?5:1});L.append(b)});
    $('.qx').hidden=!S.q}
  function paintTrade(){const T2=S.trade;if(!T2)return;$('.wd-trade .tt').textContent=T2.title;const L=$('.wd-trade .list');L.innerHTML='';
    T2.list.forEach((tr,i)=>{const b=document.createElement('div');b.className='wd-rc'+(have(tr[2])>=tr[3]?'':' no');const im=document.createElement('img');im.src=A.iconURL(tr[0]);
      const tx=document.createElement('div');const nm=document.createElement('div');nm.className='nm';nm.textContent=ITEMS[tr[0]].n+(tr[1]>1?' ×'+tr[1]:'');const cost=document.createElement('div');cost.className='cost';cost.textContent='for '+tr[3]+' '+ITEMS[tr[2]].n.toLowerCase();tx.append(nm,cost);
      const bt=document.createElement('div');bt.style.display='flex';bt.style.gap='4px';const b1=document.createElement('button');b1.className='wd-btn sm go';b1.textContent=T2.title==='Recycler'?'Trade':'Buy';b1.onclick=()=>send({t:'wd.buy',tx:T2.tx,ty:T2.ty,i});const b5=document.createElement('button');b5.className='wd-btn sm';b5.textContent='×5';b5.onclick=()=>send({t:'wd.buy',tx:T2.tx,ty:T2.ty,i,n:5});bt.append(b1,b5);
      b.append(im,tx,bt);L.append(b)})}
  function setInv(open){if(open!==S.invOpen)AUD.play('rustle',.6);S.invOpen=open;$('.wd-inv').classList.toggle('on',open);if(!open){S.pick=null;if(S.open){send({t:'wd.close'});S.open=null;$('.wd-cont').classList.remove('on')}S.trade=null;$('.wd-trade').classList.remove('on')}paintInv()}
  $('.wd-inv').addEventListener('click',e=>{if(e.target===$('.wd-inv')||e.target===$('.wd-invbox'))setInv(false)});
  $('.qx').onclick=()=>send({t:'wd.cancel'});

  const log=$('.wd-log');
  function line(parts,cls){const d=document.createElement('div');if(cls)d.className=cls;d.append(...parts);log.append(d);while(log.children.length>50)log.firstChild.remove();d.dataset.t=Date.now()}
  function txt(s,b,cls){const e=document.createElement(b?'b':'span');e.textContent=s;if(cls)e.className=cls;return e}
  const chatIn=$('.wd-chat input');
  function openChat(){S.chatOpen=true;$('.wd-chat').classList.add('open');chatIn.focus()}
  function closeChat(){S.chatOpen=false;$('.wd-chat').classList.remove('open');chatIn.blur()}
  $('.wd-cht').onclick=e=>{e.preventDefault();S.teamChat=!S.teamChat;$('.wd-cht').classList.toggle('on',S.teamChat);$('.wd-cht').textContent=S.teamChat?'Team only':'Everyone';chatIn.focus()};
  chatIn.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'){let v=chatIn.value.trim();let tm=S.teamChat;if(/^\/t\s/i.test(v)){tm=true;v=v.slice(3).trim()}if(v)send({t:'wd.say',text:v,team:tm?1:0});chatIn.value='';closeChat()}else if(e.key==='Escape')closeChat()});
  const gain=$('.wd-gain');
  function gained(id,n){const d=document.createElement('div');const im=document.createElement('img');im.src=A.iconURL(id);d.append(im,txt('+'+n+' '+ITEMS[id].n));gain.append(d);while(gain.children.length>5)gain.firstChild.remove();setTimeout(()=>d.remove(),2600)}
  function banner(text,cls,ms){const b=$('.wd-banner');b.hidden=false;b.className='wd-banner wp'+(cls?' '+cls:'');b.textContent=text;if(ms)S.bannerT=Date.now()+ms}

  function fxPart(x,y,col,n,sp,life,sz){for(let i=0;i<n;i++){const a=Math.random()*6.28,v=sp*(.4+Math.random()*.8);S.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-sp*.3,life,t:0,col,sz:sz||4,g:sp*2})}if(S.parts.length>700)S.parts.splice(0,S.parts.length-700)}
  function vol(x,y){const d=Math.hypot(x-S.x,y-S.y);return Math.max(0,1-d/1200)}
  function onFx(m){const v=vol(m.x,m.y);
    switch(m.k){case'gather':{const wood=m.n===0;fxPart(m.x,m.y,wood?(S.dim?'#7a2e22':'#a8723f'):'#a3a9af',6,140,.5);AUD.play(wood?'wood':'stone',v);break}
      case'blood':fxPart(m.x,m.y-18,'#e0574a',7,120,.45,3.5);AUD.play('hit',v);break;
      case'blood_an':case'hit_m':fxPart(m.x,m.y-10,m.k==='hit_m'?'#ffcf7a':'#e0574a',6,120,.4,3.5);AUD.play('hit',v);break;
      case'struct':fxPart(m.x,m.y,m.m===1?'#a8723f':'#a3a9af',5,120,.4);AUD.play(m.m===1?'wood':'stone',v);break;
      case'break':fxPart(m.x,m.y,m.m===1?'#a8723f':'#a3a9af',22,220,.8,5);AUD.play('break',v);S.shake=Math.max(S.shake,4*v);break;
      case'shot':{const w=ITEMS[m.w];const bow=w&&w.k==='gun'&&(w.ammo||[]).includes('arrow');if(m.w==='gstaff'||m.w==='vstaff'){AUD.play('star',v);break}AUD.play(bow?'bow':['lmg','ar','bolt','shotgun','db','launcher','magma'].includes(m.w)?'heavy':'gun',v);if(!bow)S.flash.push({x:m.x,y:m.y,r:110,t:.07});break}
      case'boom':{const r=m.r||110;fxPart(m.x,m.y,'#ffb347',m.big?40:28,r*2.4,.7,6);fxPart(m.x,m.y,'#555',20,r,1.4,9);AUD.play('boom',Math.max(.25,v));S.shake=Math.max(S.shake,(m.big?20:14)*v);S.flash.push({x:m.x,y:m.y,r:r*3,t:.35});break}
      case'slam':fxPart(m.x,m.y,'#ff7a2a',24,260,.6,5);AUD.play('boom',v*.7);S.shake=Math.max(S.shake,8*v);break;
      case'swish':AUD.play('swish',v);break;case'build':AUD.play('build',v);fxPart(m.x,m.y,'#cbb48e',10,100,.5);break;
      case'pick':AUD.play('pick',v);fxPart(m.x,m.y,'#e9e3d2',6,80,.5);break;case'door':AUD.play('door',v);break;
      case'eat':case'heal':AUD.play('eat',v);if(m.k==='heal')fxPart(m.x,m.y-20,'#8be36b',10,80,.6,3);break;case'drink':AUD.play('drink',v);fxPart(m.x,m.y,'#7fd4ff',8,90,.5,3);break;
      case'dig':AUD.play('dig',v);fxPart(m.x,m.y,PAL[S.dim][2],10,110,.5,4);break;
      case'treasure':AUD.play('treasure',v);fxPart(m.x,m.y-10,'#f2c230',30,220,1,5);break;
      case'rainbow':AUD.play('rainbow',v);for(let i=0;i<6;i++)fxPart(m.x,m.y-30,'hsl('+i*60+',90%,65%)',10,260,1.4,5);break;
      case'pearl':AUD.play('warp',v);fxPart(m.x,m.y-10,'#7dfcf0',16,160,.6,4);break;
      case'roar':AUD.play(m.rb?'roarrb':'roar',Math.max(.4,v));S.shake=Math.max(S.shake,m.rb?10:6);break;
      case'splash':AUD.play('splash',v);fxPart(m.x,m.y,'#cfefff',12,120,.6,3);break;case'fire':AUD.play('boom',v*.4);break;
      case'die':case'die_m':case'die_an':AUD.play('die',v*.8);fxPart(m.x,m.y-20,'#ffffff',14,140,.8,4);break}}

  function setDim(m){S.dim=m.dim;S.N=m.N;S.g=worldFor(m.seed,m.dim,m.N);S.g.fortOpen=m.fort==='open';S.lock=m.lock||null;S.vopen=!!m.vopen;S.won3=!!m.won3;if(m.dim!==0)S.ship=null;if(m.goals!=null){S.goals=m.goals>>>0;paintGoals()}if(m.tmap!==undefined)S.tmap=m.tmap;if(m.ship!==undefined)S.shipUntil=m.ship?Date.now()+m.ship.secs*1000:0;if(m.wipeAt!=null)S.wipeAt=m.wipeAt;S.seed=m.seed;chunks.clear();buildMini();S.st.clear();S.grid.clear();for(const r of m.st)addSt(r);S.deadN=new Set(m.dead);S.mine=new Set(m.mine||[]);
    S.x=S.sx=m.x;S.y=S.sy=m.y;S.inv=m.inv;S.off=m.now-Date.now();S.toff=m.toff||0;S.pl.clear();S.mb.clear();S.en.clear();S.vh.clear();S.sh.clear();S.veh=0;S.pv=null;
    S.fort.state=m.fort;S.fort.until=m.fsecs?Date.now()+m.fsecs*1000:0;paintInv()}
  function rx(m){const t=m.t;
    if(S.loading&&t!=='wd.list'&&t!=='wd.err'){S.lq.push(m);return}
    if((t==='wd.init'||t==='wd.dim')&&!WCACHE.has(m.seed+'|'+m.dim+'|'+m.N)){S.loading=m;const L=document.createElement('div');L.className='wd-load';L.textContent=m.dim===2?'Entering the Void…':m.dim===1?'Entering the Ember…':'Building the island…';root.append(L);
      setTimeout(()=>{try{worldFor(m.seed,m.dim,m.N)}catch(e){}L.remove();S.loading=null;const q=S.lq;S.lq=[];rx(m);for(const x of q)rx(x)},40);return}
    if(t==='wd.list'){paintServers(m);return}
    if(t==='wd.created'){toastIn('Island made. Its code is '+m.code+'.');return}
    if(t==='wd.err'){if(title){const n=title.querySelector('.note');n.hidden=false;n.textContent=m.text;const pb=title.querySelector('.wd-play');if(pb)pb.textContent='Play'}else toastIn(m.text);return}
    if(t==='wd.init'&&S.autoBoss){S.autoBoss=false;setTimeout(()=>send({t:'wd.bjoin'}),500)}
    if(t==='wd.init'){S.on=true;S.me=m.me;S.world=m.world;setDim(m);S.dead=false;hideTitle();const d=$('.wd-over.wd-dead');if(d)d.remove();$('.b-adm').hidden=!m.world.admin;
      line([txt('Welcome to '+m.world.name+'. Hit trees with your rock for wood, then open your bag to craft. Your next goal is on the left. Tap it to see them all.')],'sys');return}
    if(!S.on)return;
    if(t==='wd.dim'){setDim(m);if(m.dim===1){banner('You are in the Ember. The water here is lava.','portal',6000);AUD.play('portal')}if(m.dim===2){banner('You are in the Void. Do not fall off the edge.','portal',6000);AUD.play('portal')}if(m.dim===4){banner('You are inside the static. You only have the Golden Staff here.','portal',6000);glSnd(1)}return}
    if(t==='wd.lock'){S.lock=m.r||null;if(m.r){banner(m.why||'You are locked in.','red',6000);AUD.play('alarm');AUD.play('lock')}return}
    if(t==='wd.ship'){S.shipUntil=m.on?Date.now()+m.secs*1000:0;if(m.on){banner('A pirate ship has been spotted off the coast!','red',7000);AUD.play('bell');setTimeout(()=>AUD.play('horn'),1600)}else S.ship=null;return}
    if(t==='wd.tmap'){S.tmap=m.x==null?null:[m.x,m.y];if(m.x!=null)AUD.play('rustle');return}
    if(t==='wd.goal'){S.goals=m.g>>>0;paintGoals();banner('Goal complete: '+GOALS[m.i][0]+(m.rw?' · +'+m.rw+' scrap':''),'portal',5000);AUD.play('goal');return}
    if(t==='wd.secret'){S.won3=!!m.won;if(m.won){banner('The Rainbow Dragon has fallen. The way out is open.','portal',8000);AUD.play('rainbow')}return}
    if(t==='wd.wipeat'){S.wipeAt=m.at||0;return}
    if(t==='wd.warps'){paintWarps(m.list);return}
    if(t==='wd.void'){S.vopen=!!m.open;return}
    if(t==='wd.boss'){const was=S.boss.on;S.boss=m;S.boss.at=Date.now()+(m.left||0)*1000;if(m.on&&!was&&S.dim===0){banner((m.by||'Someone')+' is fighting The Glitch. Anyone can join.','portal',7000);glSnd(1)}return}
    if(t==='wd.bfx'){const nw=Date.now();if(m.k==='dark')S.fxDark=nw+m.ms;else if(m.k==='invert'){S.fxInv=nw+m.ms;banner('Your controls are scrambled!','red',2500)}else if(m.k==='freeze')S.fxFrz=nw+m.ms;else if(m.k==='down'){S.hurt=1;S.fxDown=nw+(m.ms||0);if(!m.ms)banner('The static spat you back out at the entrance.','red',3500)}else if(m.k==='phase'){banner(m.n===2?'Phase 2. New attacks unlocked.':'Phase 3. Everything it has.','red',5000);S.shake=12;glSnd(1.2);AUD.play('roar')}else if(m.k==='mark'){(S.marks=S.marks||[]).push({x:m.x,y:m.y,at:nw,until:nw+m.ms})}else if(m.k==='go'){banner('The Glitch is awake. Thirty minutes. Go!','red',5000);AUD.play('roar');S.shake=8}else if(m.k==='win'){banner('The Glitch is gone. '+m.lead+' is a Void Leader.','portal',9000);AUD.play('rainbow')}else if(m.k==='atk'){S.gfx=nw+160;glSnd(.6)}return}
    if(t==='wd.mini'){miniOpen(m.kind);return}
    if(t==='wd.minidone'){if(!S.mini)return;banner(m.won===true?'You won! The Glitch takes damage.':m.won===false?'You lost…':'Back in the static.',m.won?'portal':'red',4000);const mm=S.mini;setTimeout(()=>{if(S.mini===mm)miniClose()},m.won==null?0:1600);return}
    if(t==='wd.book'){openBook();return}
    if(t==='wd.s'){const now=performance.now();
      if(m.who)for(const[id,name,look,adm]of m.who)S.who.set(id,{name,look,adm});
      const seen=new Set();for(const r of m.p){seen.add(r[0]);let e=S.pl.get(r[0]);if(!e){e={id:r[0],rx:r[1],ry:r[2]};S.pl.set(r[0],e)}
        if(e.x!=null)e.mv=Math.hypot(r[1]-e.x,r[2]-e.y)>1.5;e.x=r[1];e.y=r[2];e.aim=r[3];e.held=r[4];if(e.hp!=null&&r[5]<e.hp)e.hurt=1;e.hp=r[5];e.fl=r[6];e.veh=r[7];e.head=r[8];e.chest=r[9];e.mate=r[10]||0;if(r[6]&1&&!e.swingT)e.swingT=now;if(!(r[6]&1))e.swingT=0}
      for(const id of[...S.pl.keys()])if(!seen.has(id))S.pl.delete(id);
      const sm=new Set();for(const r of m.m){sm.add(r[0]);let e=S.mb.get(r[0]);if(!e){e={id:r[0],rx:r[2],ry:r[3]};S.mb.set(r[0],e)}if(e.hp!=null&&r[5]<e.hp)e.hurt=1;e.k=r[1];e.x=r[2];e.y=r[3];e.aim=r[4];e.hp=r[5];e.mv=r[6];e.ch=r[7]}
      for(const id of[...S.mb.keys()])if(!sm.has(id))S.mb.delete(id);
      {const old=S.en;S.en=new Map();for(const r of m.e){const o=old.get(r[0]);S.en.set(r[0],{id:r[0],k:r[1],x:r[2],y:r[3],rx:o?o.rx:r[2],ry:o?o.ry:r[3]})}}
      if(m.ship){const now2=performance.now();if(!S.ship)S.ship={x:m.ship[0],y:m.ship[1],ang:m.ship[2],rx:m.ship[0],ry:m.ship[1],ra:m.ship[2],vx:0,vy:0,t:now2};else{const sh=S.ship,ddt=Math.max(.05,(now2-sh.t)/1000);sh.vx=(m.ship[0]-sh.x)/ddt;sh.vy=(m.ship[1]-sh.y)/ddt;sh.x=m.ship[0];sh.y=m.ship[1];sh.ang=m.ship[2];sh.t=now2}}else S.ship=null;
      const sv=new Set();for(const r of m.v){sv.add(r[0]);let e=S.vh.get(r[0]);if(!e){e={id:r[0],rx:r[2],ry:r[3]};S.vh.set(r[0],e)}e.k=r[1];e.x=r[2];e.y=r[3];if(e.id!==S.veh)e.ang=r[4];e.hp=r[5];e.drv=r[6]}
      for(const id of[...S.vh.keys()])if(!sv.has(id))S.vh.delete(id);
      const ss=new Set();for(const r of m.sh){ss.add(r[0]);let e=S.sh.get(r[0]);if(!e){e={id:r[0],k:r[1],x:r[2],y:r[3]};S.sh.set(r[0],e)}else{e.x=r[2];e.y=r[3]}e.vx=r[4];e.vy=r[5]}
      for(const id of[...S.sh.keys()])if(!ss.has(id))S.sh.delete(id);
      S.fr=m.fr||[];
      S.sx=m.me[0];S.sy=m.me[1];if(m.me[2]<S.lastHp-.5)S.hurt=1;S.lastHp=m.me[2];S.hp=m.me[2];S.food=m.me[3];S.water=m.me[4];S.buf=[m.me[7],m.me[8]];S.q=m.q;S.online=m.on;
      if(m.inv){const old=S.inv||[];const cnt=a=>{const o={};for(const s of a)if(s)o[s[0]]=(o[s[0]]||0)+s[1];return o};const a=cnt(old),b=cnt(m.inv);if(!S.open&&!S.trade)for(const k in b)if(b[k]>(a[k]||0))gained(k,b[k]-(a[k]||0));S.inv=m.inv;paintInv()}
      return}
    if(t==='wd.st'){if(m.add)for(const r of m.add)addSt(r);if(m.up)for(const r of m.up)addSt(r);if(m.del)for(const id of m.del){const s=S.st.get(id);if(s){S.grid.delete(s.ty*S.N+s.tx);S.st.delete(id)}}return}
    if(t==='wd.nd'){if(m.d)for(const id of m.d)S.deadN.add(id);if(m.a)for(const id of m.a)S.deadN.delete(id);return}
    if(t==='wd.mine'){S.mine.add(m.id);return}
    if(t==='wd.fx')return onFx(m);
    if(t==='wd.chat'){if(m.sys)line([txt(m.text)],'sys');else{const parts=[];if(m.team)parts.push(txt('[Team] '));if(m.clan&&!m.team){const ci=document.createElement('i');ci.className='cl';ci.textContent='['+m.clan+'] ';parts.push(ci)}parts.push(txt(m.n+': ',true,m.adm?'adm':''),txt(m.text));line(parts,m.team?'team':'')}return}
    if(t==='wd.tags'){S.tags=new Map(m.list.map(x=>[x[0],x[1]]));return}
    if(t==='wd.team'){S.team=m.none?null:m;if(m.none&&m.inv)showInvite(m.inv.from,'');if($('.wd-teamp').classList.contains('on')&&S.tview==='team')paintTeam();return}
    if(t==='wd.tinvite'){showInvite(m.from,m.clan);AUD.play('goal',.6);return}
    if(t==='wd.online'){S.olist=m.list;if($('.wd-teamp').classList.contains('on'))paintTeam();return}
    if(t==='wd.board'){S.board=m;S.tview='board';paintTeam();return}
    if(t==='wd.kill'){line(m.a?[txt(m.a,true),txt(' took out '),txt(m.v,true)]:[txt(m.v,true),txt(' died')],'kill');return}
    if(t==='wd.msg'){toastIn(m.text);return}
    if(t==='wd.banner'){banner(m.text,'',8000);line([txt('Announcement: '+m.text)],'sys');return}
    if(t==='wd.made'){AUD.play('made');return}
    if(t==='wd.hurt'){S.hurt=1;AUD.play('hurtme',.7);return}
    if(t==='wd.tp'){S.x=S.sx=m.x;S.y=S.sy=m.y;return}
    if(t==='wd.time'){S.toff=m.toff;return}
    if(t==='wd.mount'){S.veh=m.id||0;S.vehK=m.k||null;S.pv=null;return}
    if(t==='wd.fort'){const here=m.dim==null||m.dim===S.dim;const nm=m.dim===1?'The Ember Fortress':'The Fortress';
      if(m.dim===1&&m.state==='breach')line([txt(m.by+' reached the heart of the Ember Fortress!')],'kill');if(m.dim===1&&m.state==='open')line([txt('The Ember Fortress exploded. The way to the Void is open, for anyone with an Ember key.')],'sys');
      if(!here)return;S.fort.state=m.state;S.fort.until=m.secs?Date.now()+m.secs*1000:0;S.fort.by=m.by||'';if(S.g)S.g.fortOpen=m.state==='open';if(m.dim===1){if(m.state==='breach')AUD.play('alarm');return}
      if(m.state==='breach'){AUD.play('alarm');line([txt(m.by+' reached the heart of the Fortress. It is going to blow!')],'kill')}
      if(m.state==='open'){line([txt('The Fortress exploded. The portal to the Ember is open. Bring '+(S.world?S.world.portal:1000)+' scrap to go through.')],'sys');AUD.play('portal')}
      if(m.state==='sealed')line([txt('The Fortress rebuilt itself and sealed the portal.')],'sys');return}
    if(t==='wd.open'){if(!S.open)AUD.play('chest',.8);S.open={title:m.title,items:m.items};$('.wd-cont .ct').textContent=m.title;if(cgrid.children.length!==m.items.length){cgrid.innerHTML='';m.items.forEach((_,i)=>cgrid.append(slotEl('c',i)))}$('.wd-cont').classList.add('on');if(!S.invOpen)setInv(true);paintInv();return}
    if(t==='wd.close'){S.open=null;$('.wd-cont').classList.remove('on');paintInv();return}
    if(t==='wd.trade'){S.trade={tx:m.tx,ty:m.ty,title:m.title,list:m.list};$('.wd-trade').classList.add('on');if(!S.invOpen)setInv(true);paintTrade();return}
    if(t==='wd.players'){paintAdminPlayers(m);return}
    if(t==='wd.dead'){S.dead=true;setInv(false);showDead(m);return}
    if(t==='wd.spawned'){S.dead=false;S.x=S.sx=m.x;S.y=S.sy=m.y;const d=$('.wd-over.wd-dead');if(d)d.remove();return}
    if(t==='wd.kick'||t==='wd.wiped'){S.on=false;showTitle(t==='wd.wiped'?'This island was wiped. A fresh one is waiting.':m.why);return}}
  let toastT=0;function toastIn(text){const p=$('.wd-prompt');p.hidden=false;p.textContent=text;p.dataset.toast='1';clearTimeout(toastT);toastT=setTimeout(()=>{p.dataset.toast='';p.hidden=true},2400)}

  function showDead(m){const old=$('.wd-over.wd-dead');if(old)old.remove();const o=document.createElement('div');o.className='wd-over wd-dead';
    o.innerHTML='<div class="card wp"><h2>You were knocked out</h2><p></p><div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center"><button class="wd-btn go beach">Wake up on the beach</button><button class="wd-btn bagb" hidden></button></div><p style="font-size:12px;color:#a99">Your things are in a bag where you fell. Go get them back.</p></div>';
    o.querySelector('p').textContent=m.by?'By '+m.by+'.':'You ran out of food or water.';
    o.querySelector('.beach').onclick=()=>send({t:'wd.spawn',bag:false});
    const bb=o.querySelector('.bagb');if(m.bag){bb.hidden=false;let w=m.wait|0;const upd=()=>{bb.textContent=w>0?'Sleeping bag ('+w+'s)':'Wake up at your bed or bag';bb.disabled=w>0};upd();const iv=setInterval(()=>{w--;upd();if(w<=0||!o.isConnected)clearInterval(iv)},1000);bb.onclick=()=>{if(w<=0)send({t:'wd.spawn',bag:true})}}
    root.append(o)}

  let title=null,srvList=null,selWorld='main';
  function showTitle(note){if(title)title.remove();root.classList.add('lobby');setInv(false);$('.wd-adm').classList.remove('on');
    title=document.createElement('div');title.className='wd-over wd-title';
    title.innerHTML=`<button class="wd-btn go wd-srvbtn">Servers and islands</button><div class="wd-srv wp"></div>
      <div class="tc"><canvas class="prev" width="400" height="440"></canvas><div><h1>Survival <span class="wd-tag">Original</span></h1><p class="sub">A huge island shared by everyone on Excalibur. Gather, build a base, raid camps and military bases, then fight through the Fortress to the Ember, beat the Ember Fortress, and slay the Void Dragon.</p>
      <div class="lab">Colour</div><div class="wd-sw"></div><div class="lab">Hat</div><div class="wd-hats"></div><div class="wd-prow" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><button class="wd-btn go wd-play">Play</button><span class="where" style="font-size:13px;color:#cfe0d6"></span></div><p class="note" style="color:#ffb3a3;font-size:13px;margin:10px 0 0" hidden></p>
      <div class="how">${touch?'Left stick moves. Hit attacks, gathers and builds. Use opens things and gets in vehicles. Bag opens crafting.':'WASD moves, mouse aims, click to hit or build. E uses things and drives vehicles, Tab opens your bag and crafting, 1 to 6 pick a slot, Enter chats, M opens the map.'}<br>Camps and abandoned bases are easy. Watch towers have snipers. The military base has dozens of soldiers. Once you are inside a fortress for 10 seconds the gates lock until you reach the heart or die. Build with a building plan (R changes the piece) and upgrade with a hammer. Every half hour a pirate ship sails past the island. Its crew is the toughest on the map, and its chests are worth it.</div></div></div>`;
    const sw=title.querySelector('.wd-sw'),hs=title.querySelector('.wd-hats'),pv=title.querySelector('.prev');
    if(note){const n=title.querySelector('.note');n.hidden=false;n.textContent=note}
    COLS.forEach(col=>{const b=document.createElement('button');b.style.background=col;b.setAttribute('aria-label','Colour '+col);b.onclick=()=>{S.look.col=col;paint()};sw.append(b)});
    HATS.forEach(([k,l])=>{const b=document.createElement('button');b.textContent=l;b.onclick=()=>{S.look.hat=k;paint()};b.dataset.k=k;hs.append(b)});
    function paint(){sw.querySelectorAll('button').forEach((b,i)=>b.classList.toggle('on',COLS[i]===S.look.col));hs.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.k===S.look.hat));try{localStorage.setItem('wdlook',JSON.stringify(S.look))}catch(e){}}
    paint();
    const where=()=>{const all=srvList?[...srvList.official,...srvList.mine,...srvList.friends,...srvList.other]:[];const w=all.find(x=>x.id===selWorld);title.querySelector('.where').textContent=w?'on '+w.name+' · '+w.players+'/'+w.max+' playing'+(w.wipeAt?' · wipes in '+Math.max(0,Math.ceil((w.wipeAt-Date.now())/864e5))+' days':''):'on the Main Island'};where();title.where=where;
    title.querySelector('.wd-play').onclick=()=>join(selWorld);
    title.querySelector('.wd-srvbtn').onclick=()=>{const p=title.querySelector('.wd-srv');p.classList.toggle('on');if(p.classList.contains('on')){p.textContent='Loading islands…';send({t:'wd.list'})}};
    let pt=0;const pc=pv.getContext('2d');const anim=()=>{if(!title||!title.isConnected)return;pt+=1/60;pc.clearRect(0,0,400,440);pc.save();pc.translate(200,330);pc.scale(3.4,3.4);A.blob(pc,0,0,S.look,{t:pt,aim:Math.sin(pt*.8)*.9+Math.PI/2*.6,held:'hatchet'});pc.restore();requestAnimationFrame(anim)};
    root.append(title);anim();if(api.online())send({t:'wd.list'})}
  function hideTitle(){root.classList.remove('lobby');if(title){title.remove();title=null}}
  function join(id,code){AUD.init();if(!api.online()){const n=title&&title.querySelector('.note');if(n){n.hidden=false;n.textContent='Survival needs the Excalibur server. Check your connection and try again.'}return}
    const pb=title&&title.querySelector('.wd-play');if(pb)pb.textContent='Joining…';send(Object.assign({t:'wd.join',w:id,col:S.look.col,hat:S.look.hat},code?{code}:{}))}
  function paintServers(L){srvList=L;if(!title)return;if(title.where)title.where();const p=title.querySelector('.wd-srv');if(!p.classList.contains('on'))return;p.innerHTML='';
    const h=document.createElement('div');h.style.cssText='display:flex;gap:8px;align-items:center;flex-wrap:wrap';const ci=document.createElement('input');ci.placeholder='Island code';ci.maxLength=8;ci.style.width='120px';ci.addEventListener('keydown',e=>e.stopPropagation());
    const cj=document.createElement('button');cj.className='wd-btn';cj.textContent='Join with code';cj.onclick=()=>{if(ci.value.trim())join('',ci.value.trim())};
    const mk=document.createElement('button');mk.className='wd-btn go';mk.textContent='Make an island';mk.onclick=()=>{if(!L.signed){toastNote('Sign in to make an island.');return}form(p,null,L)};
    const x=document.createElement('button');x.className='wd-btn';x.textContent='Close';x.onclick=()=>p.classList.remove('on');h.append(ci,cj,mk,x);p.append(h);
    const sec=(name,list,empty)=>{const t2=document.createElement('h4');t2.textContent=name;p.append(t2);if(!list.length){const e=document.createElement('div');e.style.cssText='font-size:12px;color:#9fb5a8';e.textContent=empty;p.append(e);return}
      for(const w of list){const r=document.createElement('div');r.className='wd-row';const a=document.createElement('div');const nm=document.createElement('div');nm.className='nm';nm.textContent=w.name+(w.id===selWorld?' (selected)':'');
        const ds=document.createElement('div');ds.className='ds';ds.textContent=(w.desc?w.desc+' · ':'')+'by '+w.owner+' · '+w.players+'/'+w.max+' playing · '+w.size+' map'+(w.code?' · code '+w.code:'');
        const tg=document.createElement('div');tg.className='tg';[w.privacy==='public'?'Public':w.privacy==='friends'?'Friends':'Invite only',...w.tags].forEach(x2=>{const s=document.createElement('span');s.textContent=x2;tg.append(s)});a.append(nm,ds,tg);
        const ac=document.createElement('div');ac.className='acts';const j=document.createElement('button');j.className='wd-btn go sm';j.textContent='Join';j.onclick=()=>{selWorld=w.id;join(w.id)};ac.append(j);
        if(w.edit){const e=document.createElement('button');e.className='wd-btn sm';e.textContent='Edit';e.onclick=()=>form(p,w,L);ac.append(e)}r.append(a,ac);p.append(r)}};
    sec('Official servers',L.official,'No public servers yet.');sec('Your islands',L.mine,L.signed?'You have no islands yet. Make one to play with just your friends.':'Sign in to make your own islands.');sec('Friends\' islands',L.friends,'None of your friends have shared an island with you yet.');if(L.staff&&L.other.length)sec('All other islands',L.other,'')}
  function toastNote(t2){if(!title)return;const n=title.querySelector('.note');n.hidden=false;n.textContent=t2}
  function form(p,w,L){p.innerHTML='';const s=Object.assign({name:'',desc:'',privacy:L.staff?'public':'friends',max:L.staff?40:12,pvp:true,gather:1,craft:1,loot:1,mobs:1,mobCount:1,animals:1,day:960,hunger:1,keepInv:false,kit:'basic',portal:1000,portal2:2500,ship:true,shipEvery:30,wipeDays:0,size:'medium',build:true,creative:false,motd:'',buildLimit:4000},w&&w.set||{});
    const h=document.createElement('h4');h.textContent=w?'Edit '+w.name:'Make an island';p.append(h);const f=document.createElement('div');f.className='wd-form';p.append(f);const get={};
    const field=(k,label,type,opts,full)=>{const l=document.createElement('label');if(full)l.className='full';let inp;
      if(type==='check'){l.className='ck'+(full?' full':'');inp=document.createElement('input');inp.type='checkbox';inp.checked=!!s[k];l.append(inp,document.createTextNode(label));get[k]=()=>inp.checked}
      else if(type==='select'){inp=document.createElement('select');for(const[v,t2]of opts){const o=document.createElement('option');o.value=v;o.textContent=t2;if(String(s[k])===String(v))o.selected=true;inp.append(o)}l.append(document.createTextNode(label),inp);get[k]=()=>inp.value}
      else if(type==='num'){inp=document.createElement('input');inp.type='number';inp.min=opts[0];inp.max=opts[1];inp.step=opts[2]||1;inp.value=s[k];l.append(document.createTextNode(label),inp);get[k]=()=>+inp.value}
      else{inp=document.createElement('input');inp.maxLength=opts||40;inp.value=Array.isArray(s[k])?s[k].join(', '):(s[k]||'');l.append(document.createTextNode(label),inp);get[k]=()=>inp.value}
      inp.addEventListener('keydown',e=>e.stopPropagation());f.append(l)};
    field('name','Name','text',32);field('desc','Description','text',120);
    field('privacy','Who can join','select',[...(L.staff?[['public','Everyone (public server)']]:[]),['friends','My friends and anyone with the code'],['invite','Only invited people and the code']]);
    field('size','Map size','select',[['small','Small'],['medium','Medium'],['large','Large'],['huge','Huge (bigger than any other)']]);field('max','Max players','num',[2,L.staff?80:20]);field('kit','Starting kit','select',[['none','Nothing'],['basic','Rock and torch'],['tools','Tools and a bow'],['pvp','Revolver and armor'],['builder','Builder pack']]);
    field('gather','Gather speed ×','num',[.25,10,.25]);field('craft','Craft speed ×','num',[.25,10,.25]);field('loot','Loot amount ×','num',[.25,5,.25]);field('mobs','Enemy strength ×','num',[.25,3,.25]);
    field('mobCount','Enemy amount ×','num',[0,3,.25]);field('animals','Animals ×','num',[0,3,.25]);field('hunger','Hunger and thirst ×','num',[0,3,.25]);field('day','Day length (seconds)','num',[120,3600,30]);
    field('shipEvery','Pirate ship every (minutes)','num',[5,240,5]);field('wipeDays','Wipe every (days, 0 = never)','num',[0,90,1]);field('portal','Ember portal cost (scrap)','num',[0,5000,50]);field('portal2','Void portal cost (scrap)','num',[0,10000,100]);field('buildLimit','Building limit','num',[100,8000,100]);
    field('pvp','Players can hurt each other','check');field('keepInv','Keep items when you die','check');field('build','Building allowed','check');field('creative','Creative mode (free crafting)','check');field('ship','Pirate ships','check');
    field('motd','Welcome message','text',140,true);
    if(w){s.invite=w.invite||[];s.admins=w.admins||[];field('invite','Invited usernames (comma separated)','text',800,true);field('admins','Island admins (comma separated)','text',300,true)}
    const acts=document.createElement('div');acts.style.cssText='display:flex;gap:6px;flex-wrap:wrap';
    const save=document.createElement('button');save.className='wd-btn go';save.textContent=w?'Save':'Make island';
    save.onclick=()=>{const set={};for(const k in get)if(k!=='invite'&&k!=='admins')set[k]=get[k]();if(w){const sp=v=>String(v||'').split(',').map(x=>x.trim()).filter(Boolean);send({t:'wd.edit',id:w.id,set,invite:sp(get.invite&&get.invite()),admins:sp(get.admins&&get.admins())})}else send({t:'wd.create',set})};
    const back=document.createElement('button');back.className='wd-btn';back.textContent='Back';back.onclick=()=>send({t:'wd.list'});acts.append(save,back);
    if(w){const rc=document.createElement('button');rc.className='wd-btn';rc.textContent='New code';rc.onclick=()=>send({t:'wd.recode',id:w.id});
      const wp=document.createElement('button');wp.className='wd-btn red';wp.textContent='Wipe island';wp.onclick=()=>{if(confirmTwice(wp))send({t:'wd.wipe',id:w.id})};
      acts.append(rc,wp);if(w.id!=='main'){const dl=document.createElement('button');dl.className='wd-btn red';dl.textContent='Delete';dl.onclick=()=>{if(confirmTwice(dl))send({t:'wd.del',id:w.id})};acts.append(dl)}}
    p.append(acts);if(w&&w.code){const cd=document.createElement('div');cd.style.cssText='font-size:13px;color:#cfe0d6';cd.textContent='Island code: '+w.code+'. Share it with people you want to let in.';p.append(cd)}}
  function confirmTwice(b){if(b.dataset.sure)return true;b.dataset.sure='1';const t0=b.textContent;b.textContent='Click again to confirm';setTimeout(()=>{b.dataset.sure='';b.textContent=t0},3000);return false}

  const adm=$('.wd-adm');
  function openAdmin(){adm.classList.toggle('on');if(!adm.classList.contains('on'))return;adm.innerHTML='';
    const h=document.createElement('h3');h.style.cssText='margin:0;color:#f2b134;font-size:15px';h.textContent='Island admin';adm.append(h);
    const row=(...els)=>{const r=document.createElement('div');r.className='r';r.append(...els);adm.append(r);return r};
    const b=(l,f,cls)=>{const x=document.createElement('button');x.className='wd-btn sm'+(cls?' '+cls:'');x.textContent=l;x.onclick=f;return x};
    const sub=t2=>{const e=document.createElement('div');e.style.cssText='font-size:12px;color:#9fb5a8;margin-top:4px';e.textContent=t2;adm.append(e)};
    const inp=(ph,w2,type)=>{const e=document.createElement('input');e.placeholder=ph;e.style.width=w2;if(type)e.type=type;e.addEventListener('keydown',ev=>ev.stopPropagation());return e};
    sub('Give items');const it=inp('Item name','150px');it.setAttribute('list','wd-items');const dl=document.createElement('datalist');dl.id='wd-items';for(const id in ITEMS){const o=document.createElement('option');o.value=ITEMS[id].n;dl.append(o)}
    const n=inp('','64px','number');n.value=1;n.min=1;const to=inp('Player (blank = you)','130px');
    row(it,dl,n,to,b('Give',()=>{const v=it.value.trim().toLowerCase();const id=Object.keys(ITEMS).find(k=>k===v||ITEMS[k].n.toLowerCase()===v);if(!id)return toastIn('No item called '+it.value+'.');send({t:'wd.admin',op:'give',item:id,n:+n.value||1,name:to.value.trim()||undefined})},'go'));
    sub('You');row(b('God mode',()=>send({t:'wd.admin',op:'god'})),b('Heal',()=>send({t:'wd.admin',op:'heal'})),b('Super speed',()=>send({t:'wd.admin',op:'speed'})),b('Walk through walls',()=>send({t:'wd.admin',op:'noclip'})),b('Invisible',()=>send({t:'wd.admin',op:'vanish'})),b('Go to the White Room',()=>send({t:'wd.admin',op:'dim',v:3})),b('Go to the Ember',()=>send({t:'wd.admin',op:'dim',v:1})),b('Go to the Void',()=>send({t:'wd.admin',op:'dim',v:2})),b('Go to the island',()=>send({t:'wd.admin',op:'dim',v:0})),b('Unlock me',()=>send({t:'wd.admin',op:'unlock'})));
    sub('Time of day');row(...[['Morning',.05],['Noon',.3],['Evening',.6],['Night',.75]].map(([l,v])=>b(l,()=>send({t:'wd.admin',op:'time',phase:v}))));
    sub('World');row(b('Blow open the Fortress',()=>send({t:'wd.admin',op:'fortress',v:'open'})),b('Reseal the Fortress',()=>send({t:'wd.admin',op:'fortress',v:'seal'})),b('Refill every place',()=>send({t:'wd.admin',op:'respawn'})),b('Clear enemies here',()=>send({t:'wd.admin',op:'clearmobs'})),b('Kill or respawn the dragon',()=>send({t:'wd.admin',op:'dragon'})),b('Kill the Rainbow Dragon or reset its room',()=>send({t:'wd.admin',op:'rdragon'})),b('Send a pirate ship',()=>send({t:'wd.admin',op:'ship'})),b('Send the ship away',()=>send({t:'wd.admin',op:'shipend'})),b('Heal everyone',()=>send({t:'wd.admin',op:'healall'})),b('Clear dropped items here',()=>send({t:'wd.admin',op:'clearitems'})));
    sub('Spawn an enemy where you look');{const mi=inp('Enemy name, like Bear or Fortress Warden','220px');row(mi,b('Spawn',()=>{if(mi.value.trim())send({t:'wd.admin',op:'spawn',mob:mi.value.trim()})},'go'))}
    sub('Give everyone');{const gi=inp('Item name','150px');gi.setAttribute('list','wd-items');const gn=inp('','64px','number');gn.value=1;row(gi,gn,b('Give all',()=>{const v=gi.value.trim().toLowerCase();const id=Object.keys(ITEMS).find(k=>k===v||ITEMS[k].n.toLowerCase()===v);if(!id)return toastIn('No item called '+gi.value+'.');send({t:'wd.admin',op:'giveall',item:id,n:+gn.value||1})},'go'))}
    sub('Wipe timer');{const wh=inp('Hours until wipe (0 = off)','170px','number');row(wh,b('Set wipe',()=>send({t:'wd.admin',op:'wipein',h:+wh.value||0})),b('Wipe now',()=>{if(confirm('Wipe this island now? Everything will be reset.'))send({t:'wd.admin',op:'wipe'})},'red'))}
    const say=inp('Announcement','');say.style.flex='1';row(say,b('Announce',()=>{if(say.value.trim()){send({t:'wd.admin',op:'say',text:say.value.trim()});say.value=''}}));
    sub('Players');const pl=document.createElement('div');pl.className='wd-adm-pl';pl.style.cssText='display:flex;flex-direction:column;gap:4px';adm.append(pl);
    if(S.world&&S.world.code)sub('Island code: '+S.world.code);
    row(b('Close',()=>adm.classList.remove('on')));send({t:'wd.admin',op:'players'})}
  function paintAdminPlayers(m){const pl=adm.querySelector('.wd-adm-pl');if(!pl)return;pl.innerHTML='';
    for(const q of m.list){const r=document.createElement('div');r.className='pl';const nm=document.createElement('span');nm.textContent=q.name+' · '+['island','Ember','Void','White Room','Static'][q.dim|0]+' · '+q.hp+' hp'+(q.admin?' · admin':'');const ac=document.createElement('span');ac.style.cssText='display:flex;gap:4px;flex-wrap:wrap';
      for(const[l,op]of[['Go to','tp'],['Bring','bring'],['Heal','heal'],['Freeze','freeze'],['Kick','kick'],['Ban','ban']]){const x=document.createElement('button');x.className='wd-btn sm'+(op==='ban'?' red':'');x.textContent=l;x.onclick=()=>{send({t:'wd.admin',op,name:q.name});if(op==='kick'||op==='ban')setTimeout(()=>send({t:'wd.admin',op:'players'}),300)};ac.append(x)}r.append(nm,ac);pl.append(r)}
    for(const k of m.bans||[]){const r=document.createElement('div');r.className='pl';const nm=document.createElement('span');nm.textContent=k+' (banned)';const x=document.createElement('button');x.className='wd-btn sm';x.textContent='Unban';x.onclick=()=>{send({t:'wd.admin',op:'unban',name:k});setTimeout(()=>send({t:'wd.admin',op:'players'}),300)};r.append(nm,x);pl.append(r)}}
  $('.b-adm').onclick=openAdmin;
  $('.b-isl').onclick=()=>{send({t:'wd.leave'});S.on=false;showTitle()};

  function interactTarget(){if(!S.on||S.dead)return null;if(S.veh){const v=S.vh.get(S.veh);return{k:'v',id:S.veh,label:'Get out',x:v?v.rx:S.x,y:v?v.ry:S.y}}
    const R=115;let best=null,bd=R*R;const fx=S.x+Math.cos(S.aim)*20,fy=S.y+Math.sin(S.aim)*20;
    const consider=(x,y,o)=>{const d=(x-fx)**2+(y-fy)**2;if(d<bd){bd=d;best=o}};
    for(const e of S.en.values())if(e.k!==7)consider(e.rx,e.ry,{k:'e',id:e.id,label:e.k===11?'Open pirate chest':e.k===12?'Open treasure chest':e.k===13?'Open the bottle':e.k===14?'Open the rainbow chest':e.k===2?'Open bag':e.k===1?'Pick up':e.k===5?'Open elite crate':e.k===4?'Open military crate':'Open crate',x:e.x,y:e.y});
    for(const v of S.vh.values())if(!v.drv)consider(v.rx,v.ry,{k:'v',id:v.id,label:'Drive '+ITEMS[v.k].n.toLowerCase(),x:v.rx,y:v.ry});
    const tx=Math.floor(S.x/T),ty=Math.floor(S.y/T);
    for(let y=ty-2;y<=ty+2;y++)for(let x=tx-2;x<=tx+2;x++){const s=S.grid.get(y*S.N+x);if(s){const it=ITEMS[s.k];let lab=it.door?(s.open?'Close door':'Open door'):it.slots?'Open '+it.n.toLowerCase():s.k==='tc'?'Authorize on cupboard':it.drink?'Drink':null;
        if(it.planter){const C=s.crop&&CROPS[s.crop.id];lab=!s.crop?'Plant seeds':Date.now()+S.off>=s.crop.at?'Harvest '+C.n.toLowerCase():C.n+' growing'}if(lab)consider(x*T+T/2,y*T+T/2,{k:'s',id:s.id,label:lab,x:x*T+T/2,y:y*T+T/2})}
      const pr=S.g.prop(x,y);if(pr){let lab=PROPN[pr]?'Trade at the '+PROPN[pr].toLowerCase():pr==='P'?(S.fort.state==='sealed'?'Touch the Fortress heart':S.fort.state==='open'?(S.dim===1?'Enter the Void portal':'Enter the portal'):null):pr==='J'&&S.dim===0?'Open the black door':pr==='~'&&S.dim===0?(S.boss.on?'Join the fight':'Knock on the white door'):pr==='@'&&S.dim===4?'Leave the static':pr==='Q'?(S.dim===3?(S.won3?'Leave the White Room':null):'Return to the island'):pr==='X'?(S.vopen?'Enter the gateway':null):pr==='Z'?'Use the gateway':null;if(pr==='t')lab='Use the recycler';if(lab)consider(x*T+T/2,y*T+T/2,{k:'p',tx:x,ty:y,label:lab,x:x*T+T/2,y:y*T+T/2})}
      const n=nodeAt(x,y);if(n&&!n.r)consider(n.x,n.y,{k:'n',id:n.id,label:'Pick '+NODES[n.k].n.toLowerCase(),x:n.x,y:n.y})}
    if(!best&&S.dim===0&&!(S.ship&&deckL(...shipLocal(S.x,S.y)))){let water=false;for(let y=ty-1;y<=ty+1;y++)for(let x=tx-1;x<=tx+1;x++)if(S.g.tile(x,y)<2)water=true;if(water&&S.water<99)best={k:'w',label:'Drink',x:S.x,y:S.y}}
    return best}
  function doUse(){const t=interactTarget();AUD.init();if(t)send({t:'wd.use',k:t.k,id:t.id,tx:t.tx,ty:t.ty})}

  const held=()=>{const s=S.inv[S.sel];return s?s[0]:null};
  function ghostTile(){let id=held();if(!id)return null;let k=ITEMS[id].k;if(k==='plan'){id=PIECES[S.piece][0];k='build'}if(k!=='build'&&k!=='deploy'&&k!=='veh')return null;if(S.veh)return null;let wx,wy;
    if(touch||!S.mouse.in){wx=S.x+Math.cos(S.aim)*T*1.4;wy=S.y+Math.sin(S.aim)*T*1.4}else{wx=S.mouse.x/scale+camX;wy=S.mouse.y/scale+camY}
    const tx=Math.floor(wx/T),ty=Math.floor(wy/T),cx=tx*T+T/2,cy=ty*T+T/2;let ok=Math.hypot(cx-S.x,cy-S.y)<T*3.4;
    if(k==='veh'){const V=VEH[id];ok=ok&&!G.vehSolid(S.g,V,fSolid)(tx,ty)}
    else{const ex=S.grid.get(ty*S.N+tx);const onVoid=S.dim===2&&S.g.tile(tx,ty)===0;
      if(S.dim>=3)ok=false;
      if(onVoid){ok=ok&&!ex&&[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>S.g.land(tx+a,ty+b)||floorAt(tx+a,ty+b))}
      else ok=ok&&S.g.land(tx,ty)&&(!ex||(ex.k==='p_door'&&ITEMS[id].door))&&!nodeAt(tx,ty)&&!S.g.monAt(tx,ty);if(ok&&ITEMS[id].solid&&Math.abs(S.x-cx)<T/2+16&&Math.abs(S.y-cy)<T/2+16)ok=false}
    return{tx,ty,ok,id}}

  const kd=e=>{if(stopped||S.mini)return;if(e.target&&e.target.closest&&e.target.closest('input,textarea,select'))return;if(!S.on)return;const k=e.key.toLowerCase();
    if(S.chatOpen)return;
    if(k==='enter'){openChat();e.preventDefault();return}
    if(k==='tab'||k==='i'){setInv(!S.invOpen);e.preventDefault();return}
    if(k==='escape'){if(S.mapBig){S.mapBig=false;$('.wd-map').classList.remove('big')}else if(S.invOpen)setInv(false);else if(adm.classList.contains('on'))adm.classList.remove('on');e.preventDefault();e.stopPropagation();return}
    if(k==='m'){S.mapBig=!S.mapBig;$('.wd-map').classList.toggle('big',S.mapBig);return}
    if(k==='e'){doUse();return}
    if(k==='q'){if(S.inv[S.sel])send({t:'wd.drop',i:S.sel});return}
    if(k==='t'&&(S.inv||[]).some(x=>x&&(x[0]==='gstaff'||x[0]==='vstaff'))){if($('.wd-warp').classList.contains('on'))$('.wd-warp').classList.remove('on');else send({t:'wd.warps'});return}
    if(k==='r'&&held()==='plan'){S.piece=(S.piece+1)%PIECES.length;toastIn('Building '+PIECES[S.piece][1].toLowerCase()+' · press R to change');return}
    if(/^[1-6]$/.test(k)){S.sel=+k-1;paintInv();return}
    if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' '].includes(k)){S.keys[k]=true;e.preventDefault()}};
  const ku=e=>{S.keys[e.key.toLowerCase()]=false};
  addEventListener('keydown',kd,true);addEventListener('keyup',ku,true);
  const blur=()=>{S.keys={};S.fire=false;S.mouse.down=false};addEventListener('blur',blur);
  cv.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const r=cv.getBoundingClientRect();S.mouse.x=e.clientX-r.left;S.mouse.y=e.clientY-r.top;S.mouse.in=true});
  cv.addEventListener('pointerleave',()=>{S.mouse.in=false});
  cv.addEventListener('pointerdown',e=>{AUD.init();if(e.pointerType==='touch'||!S.on||S.dead)return;if(e.button!==0)return;S.mouse.down=true;const g=ghostTile();if(g){if(g.ok)send({t:'wd.place',s:S.sel,tx:g.tx,ty:g.ty,pc:S.piece});else toastIn('You cannot place that there.');S.mouse.down=false}});
  const pu=e=>{if(e.pointerType!=='touch')S.mouse.down=false};addEventListener('pointerup',pu);
  cv.addEventListener('wheel',e=>{if(!S.on)return;S.sel=(S.sel+(e.deltaY>0?1:5))%6;paintInv();e.preventDefault()},{passive:false});
  cv.addEventListener('contextmenu',e=>e.preventDefault());

  const stick=$('.wd-stick'),base=stick.querySelector('b'),knob=stick.querySelector('i');let stickId=null,hitId=null,hitAim=null,hitStart=null,sc=null;
  const stickMove=e=>{const m=52;let dx=e.clientX-sc[0],dy=e.clientY-sc[1];const l=Math.hypot(dx,dy);if(l>m){dx*=m/l;dy*=m/l}knob.style.transform='translate('+dx+'px,'+dy+'px)';S.mx=dx/m;S.my=dy/m};
  stick.addEventListener('pointerdown',e=>{AUD.init();if(stickId!=null)return;stickId=e.pointerId;stick.setPointerCapture(e.pointerId);const r=stick.getBoundingClientRect();sc=[e.clientX,e.clientY];base.style.left=(e.clientX-r.left-62)+'px';base.style.top=(e.clientY-r.top-62)+'px';base.style.bottom='auto';stick.classList.add('on');stickMove(e)});
  stick.addEventListener('pointermove',e=>{if(e.pointerId===stickId)stickMove(e)});
  const stickEnd=e=>{if(e.pointerId!==stickId)return;stickId=null;knob.style.transform='';S.mx=0;S.my=0;stick.classList.remove('on');base.style.left='';base.style.top='';base.style.bottom=''};stick.addEventListener('pointerup',stickEnd);stick.addEventListener('pointercancel',stickEnd);
  const hitB=$('.wd-mb.hit');
  hitB.addEventListener('pointerdown',e=>{AUD.init();hitId=e.pointerId;hitB.setPointerCapture(e.pointerId);hitStart=[e.clientX,e.clientY];hitAim=null;const g=ghostTile();if(g){if(g.ok)send({t:'wd.place',s:S.sel,tx:g.tx,ty:g.ty,pc:S.piece});else toastIn('You cannot place that there.');return}S.fire=true});
  hitB.addEventListener('pointermove',e=>{if(e.pointerId!==hitId||!hitStart)return;const dx=e.clientX-hitStart[0],dy=e.clientY-hitStart[1];if(Math.hypot(dx,dy)>14)hitAim=Math.atan2(dy,dx)});
  const hitEnd=e=>{if(e.pointerId!==hitId)return;hitId=null;S.fire=false;hitAim=null};hitB.addEventListener('pointerup',hitEnd);hitB.addEventListener('pointercancel',hitEnd);
  $('.wd-mb.use').onclick=doUse;$('.wd-mb.bag').onclick=()=>setInv(!S.invOpen);$('.wd-mb.ch').onclick=()=>{S.chatOpen?closeChat():openChat()};$('.wd-mb.warp').onclick=()=>{if($('.wd-warp').classList.contains('on'))$('.wd-warp').classList.remove('on');else send({t:'wd.warps'})};$('.wd-goal').onclick=()=>$('.wd-goals').classList.toggle('on');$('.wd-goals').onclick=()=>$('.wd-goals').classList.remove('on');$('.wd-mb.pc').onclick=()=>{S.piece=(S.piece+1)%PIECES.length;toastIn('Building '+PIECES[S.piece][1].toLowerCase())};
  cv.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'||!S.on)return;const r=cv.getBoundingClientRect();const wx=(e.clientX-r.left)/scale+camX,wy=(e.clientY-r.top)/scale+camY;S.aim=Math.atan2(wy-S.y,wx-S.x);S.touchAimT=performance.now()});
  let mapTapT=0,mapTapXY=null,mapTimer=0;
  $('.wd-map').addEventListener('click',e=>{if(e.target.closest('.wd-leg'))return;if(!S.mapBig){S.mapBig=true;$('.wd-map').classList.add('big');return}
    const now=performance.now();const xy=[e.clientX,e.clientY];if(now-mapTapT<380&&mapTapXY&&Math.hypot(xy[0]-mapTapXY[0],xy[1]-mapTapXY[1])<30){clearTimeout(mapTimer);mapTapT=0;const r2=$('.wd-map canvas').getBoundingClientRect();const wx=(xy[0]-r2.left)/r2.width*S.N*T,wy=(xy[1]-r2.top)/r2.height*S.N*T;placeWp(wx,wy);return}
    mapTapT=now;mapTapXY=xy;clearTimeout(mapTimer);mapTimer=setTimeout(()=>{if(mapTapT===now){S.mapBig=false;$('.wd-map').classList.remove('big')}},400)});
  function placeWp(x,y){AUD.play('tick');if(S.on)send({t:'wd.team',op:'wp',x:Math.round(x),y:Math.round(y)});const i=S.lwp.findIndex(w=>w[2]===S.dim&&Math.hypot(w[0]-x,w[1]-y)<S.N*T*.025);if(i>=0)S.lwp.splice(i,1);else{S.lwp.push([x,y,S.dim,'You']);if(S.lwp.length>8)S.lwp.shift()}}
  const wpList=()=>S.team&&S.team.wp?S.team.wp:S.lwp;
  $('.b-team').onclick=()=>{const tp=$('.wd-teamp');tp.classList.toggle('on');if(tp.classList.contains('on')){S.tview='team';send({t:'wd.team',op:'list'});paintTeam()}};
  function showInvite(from,clan){const b=$('.wd-tinv');b.hidden=false;b.innerHTML='';const tx=document.createElement('span');tx.textContent=from+' invited you to '+(clan?'the clan '+clan:'their team')+'.';const ok2=document.createElement('button');ok2.className='wd-btn go sm';ok2.textContent='Join';ok2.onclick=()=>{send({t:'wd.team',op:'accept'});b.hidden=true};const no2=document.createElement('button');no2.className='wd-btn sm';no2.textContent='No thanks';no2.onclick=()=>{send({t:'wd.team',op:'decline'});b.hidden=true};b.append(tx,ok2,no2);clearTimeout(b._t);b._t=setTimeout(()=>b.hidden=true,30000)}
  function paintTeam(){const P=$('.wd-teamp');P.innerHTML='';const el=(tg,cls,tx)=>{const e=document.createElement(tg);if(cls)e.className=cls;if(tx!=null)e.textContent=tx;return e};const bt=(l,f,cls)=>{const x=el('button','wd-btn sm'+(cls?' '+cls:''),l);x.onclick=f;return x};const row=(...a)=>{const r2=el('div','r');r2.append(...a);P.append(r2);return r2};
    const tabs=row(bt('Team',()=>{S.tview='team';paintTeam()},S.tview==='team'?'go':''),bt('Leaderboard',()=>send({t:'wd.team',op:'board'}),S.tview==='board'?'go':''),bt('Close',()=>P.classList.remove('on')));
    if(S.tview==='board'&&S.board){const B=S.board;const tbl=(title2,rows,f,lab)=>{P.append(el('div','sub',title2));if(!rows.length){P.append(el('div','',lab));return}const tb=el('table');rows.forEach((r2,i)=>{const tr=el('tr');tr.append(el('td','',(i+1)+'. '+(r2.c?'['+r2.c+'] ':'')+r2.n),el('td','v',String(r2[f])));tb.append(tr)});P.append(tb)};
      tbl('Most kills',B.kills,'k','No kills yet this wipe.');tbl('Most raids',B.raids,'r','Nobody has raided a base yet.');tbl('Biggest bases',B.bases,'b','Nobody has built yet.');P.append(el('div','sub','Top clans'));if(!B.clans.length)P.append(el('div','','Name your team in the Team tab to make a clan.'));else{const tb=el('table');B.clans.forEach((c2,i)=>{const tr=el('tr');tr.append(el('td','',(i+1)+'. '+c2.n+' · '+c2.m+' members'),el('td','v',c2.k+' kills · '+c2.r+' raids'));tb.append(tr)});P.append(tb)}
      if(B.last){P.append(el('div','sub','Last wipe'));P.append(el('div','',(B.last.kills||[]).map(x=>x.n+' ('+x.v+' kills)').join(', ')||'No kills recorded.'))}return}
    const T2=S.team;
    if(!T2||T2.m.length<2&&!T2.name){P.append(el('h3','','No team yet'));P.append(el('div','sub','Teams share bases and doors, cannot hurt each other, and see each other on the map. Up to 8 people.'))}
    if(T2){const lead=T2.lead===T2.me;P.append(el('h3','',T2.name?'Clan '+T2.name:'Your team'));
      for(const mm of T2.m){const r2=el('div','pl');const d=mm.on&&mm.d===S.dim&&mm.x!=null?Math.round(Math.hypot(mm.x-S.x,mm.y-S.y)/T)+' m':mm.on?['island','Ember','Void','White Room','Static'][mm.d|0]:'offline';r2.append(el('span','',(mm.k===T2.lead?'★ ':'')+mm.n+' · '+(mm.dead?'dead':d)));
        if(lead&&mm.k!==T2.me){const ac=el('span');ac.style.cssText='display:flex;gap:4px';ac.append(bt('Make leader',()=>send({t:'wd.team',op:'promote',k:mm.k})),bt('Kick',()=>send({t:'wd.team',op:'kick',k:mm.k}),'red'));r2.append(ac)}P.append(r2)}
      if(lead){P.append(el('div','sub','Clan name'));const ni=el('input');ni.maxLength=16;ni.value=T2.name||'';ni.placeholder='2 to 16 letters';ni.addEventListener('keydown',e=>e.stopPropagation());row(ni,bt('Save',()=>send({t:'wd.team',op:'name',name:ni.value}),'go'))}
      row(bt('Clear waypoints',()=>send({t:'wd.team',op:'wpclear'})),bt('Leave team',()=>send({t:'wd.team',op:'leave'}),'red'))}
    if(!T2||T2.lead===T2.me){P.append(el('div','sub','Invite someone'));const ii=el('input');ii.placeholder='Their username';ii.addEventListener('keydown',e=>e.stopPropagation());row(ii,bt('Invite',()=>{if(ii.value.trim())send({t:'wd.team',op:'invite',name:ii.value.trim()})},'go'));
      for(const o of S.olist.filter(o=>!o.mate).slice(0,30)){const r2=el('div','pl');r2.append(el('span','',(o.clan?'['+o.clan+'] ':'')+o.n),bt('Invite',()=>send({t:'wd.team',op:'invite',id:o.id})));P.append(r2)}}
    P.append(el('div','sub','Double-tap the big map to drop a waypoint for your team. Double-tap it again to remove it.'))}

  function autoAim(){let best=null,bd=150*150;const consider=(x,y)=>{const d=(x-S.x)**2+(y-S.y)**2;if(d<bd){bd=d;best=[x,y]}};
    for(const p of S.pl.values())if(p.id!==S.me)consider(p.rx,p.ry-16);for(const a of S.mb.values())consider(a.rx,a.ry-(MOBS[a.k].hum?14:0));for(const e of S.en.values())if(e.k===7)consider(e.x,e.y);
    const tx=Math.floor(S.x/T),ty=Math.floor(S.y/T);for(let y=ty-2;y<=ty+2;y++)for(let x=tx-2;x<=tx+2;x++){const n=nodeAt(x,y);if(n&&n.r)consider(n.x,n.y)}
    return best?Math.atan2(best[1]-S.y,best[0]-S.x):null}

  let camX=0,camY=0,last=performance.now();
  function input(dt){if(!S.on)return;let mx=0,my=0;const K=S.keys;
    if(!touch||stickId==null){if(K.w||K.arrowup)my-=1;if(K.s||K.arrowdown)my+=1;if(K.a||K.arrowleft)mx-=1;if(K.d||K.arrowright)mx+=1}
    if(touch&&stickId!=null){mx=S.mx;my=S.my}
    if(S.dead||S.invOpen&&!touch||S.chatOpen||S.mini){mx=0;my=0}if(S.fxInv>Date.now()){mx=-mx;my=-my}
    const l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l}
    if(!touch&&S.mouse.in){S.aim=Math.atan2(S.mouse.y/scale+camY-(S.y-14),S.mouse.x/scale+camX-S.x)}
    else if(touch){if(hitAim!=null)S.aim=hitAim;else if(S.fire){const a=autoAim();if(a!=null)S.aim=a;else if(l>.2)S.aim=Math.atan2(my,mx)}else if(l>.2&&!(S.touchAimT&&performance.now()-S.touchAimT<900))S.aim=Math.atan2(my,mx)}
    const fire=!S.dead&&!S.mini&&!S.veh&&!S.invOpen&&(touch?S.fire:S.mouse.down)&&!ghostTile();
    if(S.veh){const v=S.vh.get(S.veh);if(v){const V=VEH[v.k];if(!S.pv)S.pv={x:v.x,y:v.y,vx:0,vy:0,ang:v.ang};const pw=!V.fuel||have('fuel')>0||(S.world&&S.world.creative);
        G.vstep(S.pv,V,mx,my,dt,G.vehSolid(S.g,V,fSolid),nodeAt,S.N,pw);const ex=v.x-S.pv.x,ey=v.y-S.pv.y,er=Math.hypot(ex,ey);if(er>200){S.pv.x=v.x;S.pv.y=v.y}else{S.pv.x+=ex*.08;S.pv.y+=ey*.08}
        S.x=S.pv.x;S.y=S.pv.y;v.rx=S.pv.x;v.ry=S.pv.y;v.ang=S.pv.ang!=null?S.pv.ang:v.ang}}
    else{let deck=false;if(S.ship&&S.dim===0){const sh=S.ship;const lu=shipLocal(S.x,S.y);deck=!S.dead&&deckL(lu[0],lu[1]);const k2=Math.min(1,dt*5);sh.rx+=sh.vx*dt+(sh.x-sh.rx)*k2;sh.ry+=sh.vy*dt+(sh.y-sh.ry)*k2;let da=sh.ang-sh.ra;while(da>Math.PI)da-=Math.PI*2;while(da<-Math.PI)da+=Math.PI*2;sh.ra+=da*k2;if(deck){[S.x,S.y]=shipWorld(lu[0],lu[1])}}
      if(!S.dead&&l>.05){const tl=S.g.tile(Math.floor(S.x/T),Math.floor(S.y/T));const sp=200*(deck?1:tl===1?(S.dim?.6:.7):tl===0?.5:1)*(S.buf[1]>0?1.25:1);const ox=S.x,oy=S.y;[S.x,S.y]=G.move(S.x,S.y,mx*sp*dt,my*sp*dt,18,solid,nodeAt,S.N);
        S.stepD+=Math.hypot(S.x-ox,S.y-oy);if(S.stepD>(tl<2&&!deck?120:72)){S.stepD=0;const st=S.grid.get(Math.floor(S.y/T)*S.N+Math.floor(S.x/T));AUD.play(deck||(st&&(st.k.includes('floor')||st.k==='bridge'))?'stepwood':tl<2&&S.dim===0?'swim':tl===2||tl===3&&S.dim===0?'stepsand':tl>=8||S.dim>=2?'stephard':'step',.8)}}
      const ex=S.sx-S.x,ey=S.sy-S.y,err=Math.hypot(ex,ey);
      if(err>260){S.x=S.sx;S.y=S.sy}else{const k=l>.05?(err>70?.12:.02):.18;S.x+=ex*k;S.y+=ey*k}}
    if(S.lock){const R=S.lock;S.x=Math.max(R[0],Math.min(R[2],S.x));S.y=Math.max(R[1],Math.min(R[3],S.y))}
    const sig=[mx.toFixed(2),my.toFixed(2),fire?1:0,S.sel].join(',');const now=performance.now();
    if(sig!==S.sent||(Math.abs(S.aim-(S.sentA||0))>.04&&now-S.sentT>70)){S.sent=sig;S.sentA=S.aim;S.sentT=now;send({t:'wd.in',mx:+mx.toFixed(2),my:+my.toFixed(2),a:+S.aim.toFixed(3),f:fire?1:0,s:S.sel})}
    S.moving=l>.05}

  function raise(x,y,top,side,h,line){h=h||14;c.fillStyle='rgba(0,0,0,.25)';c.fillRect(x+4,y+8,T,T-2);A.rr(c,x,y+T-h,T,h,3);A.fs(c,side,INK,2.5);A.rr(c,x,y-(h-4),T,T-4,3);A.fs(c,top,INK,2.5);if(line)line()}
  function drawStruct(s,t){const x=s.tx*T,y=s.ty*T,it=ITEMS[s.k];c.save();c.lineJoin='round';let col=it.ic[1]||'#888';
    if(it.k==='piece'){const tc=TIERS[s.g||0][3];col=tc;const lines=()=>{c.strokeStyle=A.hx(tc,-.28);c.lineWidth=2;if(!s.g){for(let i=0;i<6;i++){c.beginPath();c.moveTo(x+4+i*10,y-10);c.lineTo(x+10+i*10,y+T-16);c.stroke()}}else if(s.g===1)for(let i=1;i<4;i++){c.beginPath();c.moveTo(x+3,y-10+i*15);c.lineTo(x+T-3,y-10+i*15);c.stroke()}else if(s.g===2)for(let r2=0;r2<4;r2++)for(let k=0;k<4;k++)c.strokeRect(x+3+k*15-(r2%2)*7,y-8+r2*14,13,11);else if(s.g===3)for(let i=1;i<4;i++){c.beginPath();c.moveTo(x+i*16,y-9);c.lineTo(x+i*16,y+T-15);c.stroke()}else for(const[a,b]of[[8,-4],[T-8,-4],[8,T-20],[T-8,T-20]]){A.ell(c,x+a,y+b,3,3);A.fs(c,'#ccc')}};
      if(s.k==='p_floor'){A.rr(c,x+1,y+1,T-2,T-2,3);A.fs(c,tc,INK,2);c.strokeStyle=A.hx(tc,-.25);c.lineWidth=2;for(let i=1;i<4;i++){c.beginPath();c.moveTo(x+i*16,y+2);c.lineTo(x+i*16,y+T-2);c.stroke()}}
      else if(s.k==='p_door'){for(const px of[x,x+T-12]){A.rr(c,px,y-12,12,T+4,3);A.fs(c,tc,INK,2.5)}A.rr(c,x,y-14,T,12,3);A.fs(c,A.hx(tc,.1),INK,2.5)}
      else if(s.k==='p_low'){c.fillStyle='rgba(0,0,0,.22)';c.fillRect(x+4,y+30,T,T-30);A.rr(c,x,y+T-12,T,12,3);A.fs(c,A.hx(tc,-.3),INK,2.5);A.rr(c,x,y+20,T,T-28,3);A.fs(c,tc,INK,2.5)}
      else raise(x,y,tc,A.hx(tc,-.3),14,()=>{lines();if(s.k==='p_window'){A.rr(c,x+16,y+6,T-32,20,3);A.fs(c,'#1a1d26',INK,2);c.fillStyle='rgba(140,200,255,.25)';c.fillRect(x+18,y+8,T-36,6)}})}
    else if(it.k==='build'){if(!it.solid){A.rr(c,x+1,y+1,T-2,T-2,3);A.fs(c,col,INK,2);c.strokeStyle=A.hx(col,-.3);c.lineWidth=2;for(let i=1;i<4;i++){c.beginPath();c.moveTo(x+i*16,y+2);c.lineTo(x+i*16,y+T-2);c.stroke()}}
      else if(it.door){if(s.open){A.rr(c,x,y-10,10,T,3);A.fs(c,A.hx(col,-.2),INK,2.5)}else raise(x,y,col,A.hx(col,-.3),14,()=>{A.ell(c,x+T-14,y+T/2-4,3.5,3.5);A.fs(c,'#f2b134',INK,1.5)})}
      else if(s.k==='fence'){for(let i=0;i<4;i++){A.rr(c,x+4+i*15,y-6,10,T,3);A.fs(c,col,INK,2)}A.rr(c,x,y+14,T,7,2);A.fs(c,A.hx(col,-.2),INK,2)}
      else if(s.k==='spikes'){c.fillStyle='rgba(0,0,0,.2)';c.fillRect(x+4,y+30,T-8,18);for(let i=0;i<5;i++)A.ln(c,[[x+6+i*13,y+T-8],[x+12+i*12,y+6]],4,col)}
      else raise(x,y,col,A.hx(col,-.3),14,()=>{const pat=it.ic[2];c.strokeStyle=A.hx(col,-.25);c.lineWidth=2;if(pat==='plank')for(let i=1;i<4;i++){c.beginPath();c.moveTo(x+3,y-10+i*15);c.lineTo(x+T-3,y-10+i*15);c.stroke()}else if(pat==='brick')for(let r=0;r<4;r++)for(let k=0;k<4;k++)c.strokeRect(x+3+k*15-(r%2)*7,y-8+r*14,13,11);else if(pat==='sheet')for(let i=1;i<4;i++){c.beginPath();c.moveTo(x+i*16,y-9);c.lineTo(x+i*16,y+T-15);c.stroke()}else if(pat==='armor')for(const[a,b]of[[8,-4],[T-8,-4],[8,T-20],[T-8,T-20]]){A.ell(c,x+a,y+b,3,3);A.fs(c,'#ccc')}else{c.strokeStyle='rgba(190,140,255,.6)';c.beginPath();c.moveTo(x+10,y+T-20);c.lineTo(x+30,y-2);c.lineTo(x+52,y+T-24);c.stroke()}})}
    else{c.fillStyle='rgba(0,0,0,.2)';A.ell(c,x+T/2+3,y+T-8,T*.42,10);c.fill();
      if(s.k==='fire'){for(let i=0;i<8;i++){const a=i/8*Math.PI*2;A.ell(c,x+T/2+Math.cos(a)*20,y+T/2+Math.sin(a)*16,7,6);A.fs(c,'#8d939a',INK,2)}const f=1+Math.sin(t*12+s.id)*.12;c.save();c.translate(x+T/2,y+T/2);c.scale(f,1/f);c.beginPath();c.moveTo(0,-22);c.quadraticCurveTo(16,0,0,10);c.quadraticCurveTo(-16,0,0,-22);A.fs(c,'#ff9f1c',INK,2);c.beginPath();c.moveTo(0,-10);c.quadraticCurveTo(8,2,0,8);c.quadraticCurveTo(-8,2,0,-10);A.fs(c,'#ffe066');c.restore()}
      else if(s.k==='planter'){c.drawImage(A.iconCanvas('planter'),x,y,T,T);if(s.crop){const C=CROPS[s.crop.id];const pr=Math.max(0,Math.min(1,1-(s.crop.at-(Date.now()+S.off))/(C.grow*1000)));const ic=C.give[0][0];for(const dx of[16,32,48]){const hgt=6+pr*20;A.ln(c,[[x+dx,y+30],[x+dx,y+30-hgt]],2,'#5fae48');if(pr>=1){c.drawImage(A.iconCanvas(ic),x+dx-9,y+14-hgt*.4,18,18)}else{A.ell(c,x+dx+3,y+30-hgt,4,2.5,-.5);A.fs(c,'#6cc24a')}}}}
      else c.drawImage(A.iconCanvas(s.k),x-2,y-12,T+4,T+4);
      if(it.light)S.light.push({x:x+T/2,y:y+T/2,r:it.light+(s.k==='fire'?Math.sin(t*9)*8:0),warm:1})}
    if(s.hp<100){c.strokeStyle='rgba(30,20,10,.7)';c.lineWidth=2;const n=Math.ceil((100-s.hp)/25);for(let i=0;i<n;i++){const h=G.hash(s.id,i,9),h2=G.hash(s.id,i,10);c.beginPath();c.moveTo(x+8+h*48,y-6+h2*40);c.lineTo(x+14+h*40,y+4+h2*40);c.lineTo(x+10+h*44,y+12+h2*40);c.stroke()}}
    c.restore()}
  const WST={'&':['#e9e9ee','#0e0e12',26],q:['#ffffff','#cfd2e2',22],Y:['#a77bbf','#7a548f',18],'#':['#9aa0a6','#6e7378',16],'=':['#8a7a66','#5e5244',10],w:['#8a6440','#5e4330',12],u:['#a3a9af','#6e7378',26],H:['#5a3d22','#3e2a17',12],F:['#4a4e58','#2e3138',20],O:['#3a2550','#22163a',18]};
  function drawWall(ch,tx,ty){const x=tx*T,y=ty*T;
    if(ch==='F'&&S.g.fortOpen){c.fillStyle='rgba(30,30,36,.55)';c.fillRect(x+2,y+2,T-4,T-4);for(let i=0;i<4;i++){const h=G.hash(tx,ty,i);A.rock(c,x+10+h*44,y+12+G.hash(ty,tx,i)*40,7+h*5,tx*7+i,'#4a4e58')}return}
    const st=ch==='F'&&S.dim===1?['#3a2550','#22163a',22]:WST[ch]||WST['#'];raise(x,y,st[0],st[1],st[2],()=>{if(ch==='#'||ch==='F'||ch==='u'){c.strokeStyle='rgba(0,0,0,.18)';c.lineWidth=2;c.strokeRect(x+6,y-st[2]+10,T-12,T-16)}
      if(ch==='w'&&G.hash(tx,ty,3)<.4){c.fillStyle='rgba(0,0,0,.35)';c.fillRect(x+20,y-6,14,10)}if(ch==='F'&&G.hash(tx,ty,4)<.08){c.fillStyle='#b03a48';c.fillRect(x+26,y-14,12,26)}
      if(ch==='&'){for(let i=0;i<18;i++){const v=Math.random();c.fillStyle=v<.5?'rgba(0,0,0,.7)':'rgba(255,255,255,.9)';c.fillRect(x+Math.random()*(T-6),y-st[2]+Math.random()*(T-4),2+Math.random()*7,2)}}
      if(ch==='O'){c.strokeStyle='rgba(190,140,255,.45)';c.beginPath();c.moveTo(x+12,y+30);c.lineTo(x+30,y-6);c.lineTo(x+48,y+26);c.stroke()}})}
  function drawProp(p,tx,ty,t){const x=tx*T+T/2,y=ty*T+T/2;c.save();c.lineJoin='round';
    switch(p[0]){
      case'n':c.fillStyle='rgba(0,0,0,.2)';A.ell(c,x+4,y+20,30,10);c.fill();c.beginPath();c.moveTo(x-30,y+20);c.lineTo(x,y-26);c.lineTo(x+30,y+20);c.closePath();A.fs(c,'#7a8a5a',INK,2.5);c.beginPath();c.moveTo(x-8,y+20);c.lineTo(x,y-4);c.lineTo(x+8,y+20);c.closePath();A.fs(c,'#3a4a2a');break;
      case'x':c.drawImage(A.iconCanvas('box'),x-30,y-36,60,60);break;
      case'q':A.ln(c,[[x-24,y+6],[x+24,y-2]],10,'#8a5c31');break;
      case'j':for(let i=0;i<4;i++)A.rock(c,x-14+G.hash(tx,ty,i)*28,y-10+G.hash(ty,tx,i)*20,10+G.hash(tx,i,ty)*6,tx+ty+i,['#7a6a5a','#8d969f','#a2855f','#6b4a2e'][i]);break;
      case'k':c.translate(x,y);c.rotate(G.hash(tx,ty,7)*.6-.3);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(-30,-12,64,34);A.rr(c,-32,-20,64,36,8);A.fs(c,['#8a4a3a','#3d6fa5','#6b7b5a'][(G.hash(tx,ty,1)*3)|0],INK,2.5);A.rr(c,-12,-16,26,28,4);A.fs(c,'#2a2d33',INK,2);break;
      case'g':for(let i=0;i<3;i++)for(let j=0;j<2;j++){A.ell(c,x-18+i*18,y-2+j*12,11,7);A.fs(c,'#c9b48a',INK,2)}break;
      case'l':A.ln(c,[[x,y+20],[x,y-30]],4,'#555');A.ell(c,x,y-32,8,8);A.fs(c,'#ffe9a0',INK,2);S.light.push({x,y,r:200,warm:1});break;
      case'f':{for(let i=0;i<8;i++){const a=i/8*Math.PI*2;A.ell(c,x+Math.cos(a)*20,y+Math.sin(a)*16,7,6);A.fs(c,S.dim?'#3f3a3f':'#8d939a',INK,2)}const f=1+Math.sin(t*12+tx)*.12;c.translate(x,y);c.scale(f,1/f);c.beginPath();c.moveTo(0,-22);c.quadraticCurveTo(16,0,0,10);c.quadraticCurveTo(-16,0,0,-22);A.fs(c,S.dim?'#a64dff':'#ff9f1c',INK,2);S.light.push({x,y,r:230,warm:1});break}
      case'y':for(let i=0;i<3;i++)c.drawImage(A.iconCanvas('bone'),x-26+i*14,y-14+G.hash(tx,i,1)*10,26,26);break;
      case'v':{const col=['#e85d4a','#3d6fa5','#5fae48','#f2b134'][+p[1]-1];c.fillStyle='rgba(0,0,0,.2)';c.fillRect(x-28,y-4,60,30);A.rr(c,x-30,y-12,60,34,4);A.fs(c,'#8a5c31',INK,2.5);for(let i=0;i<5;i++){A.rr(c,x-32+i*13,y-30,13,14,[0,0,6,6]);A.fs(c,i%2?'#f4f1e4':col,INK,2)}
        c.drawImage(A.iconCanvas(G.TRADES[p].list[0][0]),x-14,y-10,28,28);c.font='700 11px system-ui';c.textAlign='center';c.fillStyle='#fff';c.fillText(PROPN[p],x,y-36);break}
      case't':A.rr(c,x-26,y-28,52,50,6);A.fs(c,'#3a6b4a',INK,2.5);A.rr(c,x-18,y-18,36,16,3);A.fs(c,'#1c2a22',INK,2);c.save();c.translate(x,y+8);c.rotate(t*2);c.drawImage(A.iconCanvas('gears'),-12,-12,24,24);c.restore();c.font='700 11px system-ui';c.textAlign='center';c.fillStyle='#fff';c.fillText('Recycler',x,y-34);break;
      case'P':{const open=S.fort.state==='open';const R=open?44:30;c.translate(x,y);for(let i=0;i<3;i++){c.rotate(t*(open?1.6:.4)*(i%2?-1:1));c.beginPath();for(let k=0;k<6;k++){const a=k/6*Math.PI*2;c.lineTo(Math.cos(a)*R*(1-i*.25),Math.sin(a)*R*(1-i*.25))}c.closePath();A.fs(c,open?['#5b2a9a','#8a4dff','#d0a8ff'][i]:['#3a2a40','#5a3a60','#8a5a90'][i],INK,2)}S.light.push({x,y,r:open?360:180});
        if(open&&Math.random()<.4)S.parts.push({x:x+(Math.random()-.5)*60,y:y+(Math.random()-.5)*60,vx:0,vy:-40,life:1,t:0,col:'#c9a8ff',sz:3,g:0});break}
      case'C':{c.fillStyle='rgba(0,0,0,.3)';A.ell(c,x+6,y+22,26,10);c.fill();A.rr(c,x-20,y-60,40,82,6);A.fs(c,'#2a1f36',INK,3);c.strokeStyle='rgba(190,140,255,.5)';c.lineWidth=2;c.beginPath();c.moveTo(x-10,y-50);c.lineTo(x-4,y+10);c.moveTo(x+8,y-40);c.lineTo(x+12,y+14);c.stroke();break}
      case'X':{const op=S.vopen;c.translate(x,y);A.ell(c,0,0,46,30);A.fs(c,'#2a1f36',INK,3);A.ell(c,0,0,36,22);A.fs(c,op?'#05040a':'#1a1428');if(op){for(let i=0;i<14;i++){const h=G.hash(i,(t*3|0),5);c.fillStyle='rgba(220,210,255,'+h+')';c.fillRect(-30+G.hash(i,1,1)*60,-16+G.hash(i,2,1)*32,2,2)}S.light.push({x,y,r:260})}else{c.font='700 11px system-ui';c.textAlign='center';c.fillStyle='#b388ff';c.fillText('Sealed',0,4)}break}
      case'Z':{c.translate(x,y);A.ell(c,0,0,22,14);A.fs(c,'#05040a','#7dfcf0',3);c.fillStyle='rgba(125,252,240,'+(.25+Math.sin(t*3)*.1)+')';c.fillRect(-6,-140,12,140);S.light.push({x,y,r:220});break}
      case'~':{c.translate(x,y);c.fillStyle='rgba(0,0,0,.28)';c.fillRect(-24,-2,52,30);A.rr(c,-26,-70,52,94,4);A.fs(c,'#d9dbe6',INK,3);A.rr(c,-19,-62,38,82,3);A.fs(c,'#ffffff','#c9ccd9',2);A.ell(c,11,-18,3.5,3.5);A.fs(c,'#c9ccd9',INK,1.5);if(S.boss.on){for(let i=0;i<26;i++){const v=Math.random();c.fillStyle=v<.5?'rgba(0,0,0,.8)':'rgba(255,255,255,.95)';c.fillRect(-19+Math.random()*34,-62+Math.random()*80,2+Math.random()*8,2)}}S.light.push({x,y:y-20,r:160});break}
      case'@':{c.translate(x,y);for(let i=0;i<3;i++){c.save();c.rotate(t*(i%2?-1.2:1.5));c.beginPath();for(let k=0;k<7;k++){const a=k/7*Math.PI*2;c.lineTo(Math.cos(a)*(36-i*9),Math.sin(a)*(26-i*6))}c.closePath();A.fs(c,['#111','#fff','#333'][i],INK,2);c.restore()}for(let i=0;i<10;i++){c.fillStyle=Math.random()<.5?'#000':'#fff';c.fillRect(-30+Math.random()*60,-20+Math.random()*40,3,2)}c.font='700 11px system-ui';c.textAlign='center';c.fillStyle='#fff';c.fillText('Exit',0,-34);break}
      case'J':{c.translate(x,y);c.fillStyle='rgba(0,0,0,.35)';c.fillRect(-26,-4,52,36);A.rr(c,-24,-44,48,72,4);A.fs(c,'#0b0b10',INK,3);A.rr(c,-18,-38,36,62,3);A.fs(c,'#15151c','#2a2a36',2);A.ell(c,10,-6,4,4);A.fs(c,'#f2c230',INK,1.5);c.fillStyle='rgba(160,90,255,'+(.15+Math.sin(t*2)*.1)+')';c.fillRect(-18,-38,36,62);break}
      case'9':{c.translate(x,y);c.fillStyle='rgba(0,0,0,.12)';A.ell(c,6,22,26,10);c.fill();A.rr(c,-20,-64,40,86,6);A.fs(c,'#ffffff','#c9cbe0',3);for(let i=0;i<5;i++){c.fillStyle='hsl('+((i*70+t*40)%360|0)+',85%,72%)';c.fillRect(-20,-54+i*15,40,4)}break}
      case'Q':{if(S.dim===3&&!S.won3){c.translate(x,y);for(let i=0;i<3;i++){c.beginPath();for(let k=0;k<6;k++){const a=k/6*Math.PI*2;c.lineTo(Math.cos(a)*40*(1-i*.25),Math.sin(a)*40*(1-i*.25))}c.closePath();A.fs(c,['#c9cbe0','#dfe1ee','#f4f4fa'][i],INK,2)}break}c.translate(x,y);for(let i=0;i<3;i++){c.rotate(t*1.4*(i%2?-1:1));c.beginPath();for(let k=0;k<6;k++){const a=k/6*Math.PI*2;c.lineTo(Math.cos(a)*40*(1-i*.25),Math.sin(a)*40*(1-i*.25))}c.closePath();A.fs(c,['#3d6fa5','#4fb3ff','#bfe6ff'][i],INK,2)}S.light.push({x,y,r:320});break}}
    c.restore()}
  function drawNodeLow(n,t){const k=n.k;
    if(NODES[k].tree){if(k===7){c.fillStyle='rgba(0,0,0,.2)';A.ell(c,n.x+3,n.y+8,14,6);c.fill();A.rr(c,n.x-9,n.y-36,18,44,9);A.fs(c,'#4f9a4a',INK,2.5);A.rr(c,n.x-22,n.y-22,10,18,5);A.fs(c,'#4f9a4a',INK,2);A.rr(c,n.x+12,n.y-28,10,16,5);A.fs(c,'#4f9a4a',INK,2);return}A.ell(c,n.x,n.y+2,12,9);A.fs(c,k===20?'#3a1512':'#6b4a2c',INK,2.5);return}
    if(NODES[k].cls===1){c.fillStyle='rgba(0,0,0,.2)';A.ell(c,n.x+3,n.y+8,26,12);c.fill();
      if(k===23||k===24||k===9){A.rock(c,n.x,n.y+4,22,n.id,k===24?'#2a1f36':'#6e7378');c.save();c.translate(n.x-16,n.y-22);A.icon(c,k===23?'sulcrystal':k===24?'obsidian':'soul',32);c.restore();return}
      const base={2:'#9aa0a6',3:'#7d7570',8:'#8f8a62',21:'#4a4a52',22:'#4a3036'}[k]||'#888';A.rock(c,n.x,n.y,27,n.id,base);
      const sp={3:'#e08a3c',8:'#f0e04a',22:'#ff6a2a'}[k];if(sp)for(let i=0;i<5;i++){A.ell(c,n.x-14+G.hash(n.id,i,1)*28,n.y-12+G.hash(n.id,i,2)*24,4,3);A.fs(c,sp)}return}
    const sw=Math.sin(t*2+n.id)*.08;
    if(k===4){for(let i=0;i<6;i++){const a=i/6*Math.PI*2+sw;A.ell(c,n.x+Math.cos(a)*9,n.y+Math.sin(a)*9,10,4,a);A.fs(c,'#5fae48',INK,1.5)}for(let i=0;i<4;i++){A.ell(c,n.x-6+G.hash(n.id,i,3)*12,n.y-6+G.hash(n.id,i,4)*12,4.5,4.5);A.fs(c,'#fbfaf3',INK,1.5)}return}
    if(k===5){A.ell(c,n.x,n.y,18,15);A.fs(c,'#3f8a36',INK,2.5);A.ell(c,n.x-5,n.y-5,8,6);A.fs(c,'#56a447');for(let i=0;i<6;i++){A.ell(c,n.x-12+G.hash(n.id,i,5)*24,n.y-10+G.hash(n.id,i,6)*20,3,3);A.fs(c,'#d81b60',INK,1)}return}
    if(k===10||k===26){for(let i=0;i<3;i++){c.save();c.translate(n.x-16+i*10,n.y-14+(i%2)*6);A.icon(c,k===26?'ghostcap':'mushroom',22);c.restore()}if(k===26)S.light.push({x:n.x,y:n.y,r:70});return}
    if(k===11){for(let i=0;i<4;i++){A.ln(c,[[n.x-12+i*8,n.y+10],[n.x-12+i*8+sw*20,n.y-22]],2,'#6b9a3a');A.ell(c,n.x-10+i*8,n.y-14,3,7);A.fs(c,'#f2c230',INK,1.2)}return}
    if(k===25){for(let i=0;i<5;i++){const a=i/5*Math.PI*2+sw;A.ell(c,n.x+Math.cos(a)*8,n.y+Math.sin(a)*8,7,4,a);A.fs(c,'#ff5a3c',INK,1.5)}A.ell(c,n.x,n.y,4,4);A.fs(c,'#ffe066');S.light.push({x:n.x,y:n.y,r:60,warm:1});return}
    if(k===27){for(let i=0;i<4;i++){c.save();c.translate(n.x-18+i*8,n.y-14+(i%2)*8);A.icon(c,'bone',24);c.restore()}}}
  function drawCanopy(n,t){const k=n.k,r=(n.v<.4&&k!==12?40:48)+n.v*12,under=Math.hypot(S.x-n.x,S.y-16-n.y)<r-6;c.save();if(under)c.globalAlpha=.4;const sw=Math.sin(t*1.3+n.id)*1.5,y=n.y-34;
    c.fillStyle='rgba(0,0,0,.18)';A.ell(c,n.x+10,n.y+6,r*.9,r*.55);c.fill();
    if(k===12){for(let i=0;i<7;i++){const a=i/7*Math.PI*2+sw*.05;c.save();c.translate(n.x,y);c.rotate(a);A.ell(c,r*.45,0,r*.5,r*.16);A.fs(c,i%2?'#4e9c41':'#5fb04d',INK,2);c.restore()}A.ell(c,n.x,y,7,7);A.fs(c,'#7a5a3c',INK,2)}
    else if(k===6||(k===1&&n.v<.4)||(k===20&&n.v<.4)){const cols=k===20?['#3a0f0c','#521a14','#6a2018','#8a2a1a']:S.g.tile(Math.floor(n.x/T),Math.floor(n.y/T))===6?['#4f7a6a','#5f8a7a','#cfe2ea','#eef3f6']:['#2e6b3a','#367a42','#3f8a4a','#4b9a55'];
      for(let i=0;i<4;i++){const q2=r*(1-i*.2);c.beginPath();for(let q=0;q<14;q++){const a=q/14*Math.PI*2,qq=q%2?q2*.78:q2;c.lineTo(n.x+sw+Math.cos(a)*qq,y-i*6+Math.sin(a)*qq*.92)}c.closePath();A.fs(c,cols[i],INK,2.5)}}
    else{const cols=k===20?['#5a1a14','#7a2418','#9a3a1c']:['#3f8a36','#4e9c41','#5fb04d'];for(const[i,[dx,dy,kk]]of[[-r*.38,r*.08,.62],[r*.36,r*.1,.6],[0,-r*.25,.66],[0,r*.12,.7]].entries()){A.ell(c,n.x+dx+sw,y+dy,r*kk,r*kk*.95);A.fs(c,cols[i%3],INK,2.5)}
      A.ell(c,n.x-r*.2+sw,y-r*.35,r*.25,r*.18);c.fillStyle=k===20?'rgba(255,140,60,.25)':'rgba(255,255,255,.14)';c.fill();if(k===20)S.light.push({x:n.x,y,r:90,warm:1})}
    c.restore()}
  function drawEnt(e){if(e.rx==null){e.rx=e.x;e.ry=e.y}e.rx+=(e.x-e.rx)*.18;e.ry+=(e.y-e.ry)*.18;if(Math.hypot(e.x-e.rx,e.y-e.ry)>200){e.rx=e.x;e.ry=e.y}c.save();c.translate(e.rx,e.ry);c.lineJoin='round';const em=S.dim===1;const tt=performance.now()/1000;
    if(e.k>=11&&e.k<=14&&e.k!==13){const col=e.k===11?'#6b3f22':e.k===12?'#c8902e':'#f6f4ff',band=e.k===11?'#f2c230':e.k===12?'#fff1a8':'hsl('+((tt*90)%360|0)+',90%,62%)',w=e.k===14?60:e.k===11?54:46;
      c.fillStyle='rgba(0,0,0,.28)';c.fillRect(-w/2+4,-4,w,30);A.rr(c,-w/2,-22,w,38,5);A.fs(c,col,INK,2.5);A.rr(c,-w/2,-26,w,14,6);A.fs(c,A.hx(col,.15),INK,2.5);c.fillStyle=band;c.fillRect(-w/2+6,-26,6,42);c.fillRect(w/2-12,-26,6,42);A.rr(c,-6,-10,12,10,2);A.fs(c,band,INK,2);
      const glow=e.k===14?'hsla('+((tt*90)%360|0)+',90%,70%,':'rgba(255,214,90,';c.strokeStyle=glow+(.35+Math.sin(tt*3)*.25)+')';c.lineWidth=3;c.strokeRect(-w/2-5,-31,w+10,52);S.light.push({x:e.rx,y:e.ry,r:e.k===14?220:120,warm:1});
      if(Math.random()<.08)S.parts.push({x:e.rx+(Math.random()-.5)*w,y:e.ry-20,vx:0,vy:-30,life:.8,t:0,col:e.k===14?'hsl('+((Math.random()*360)|0)+',90%,70%)':'#ffe066',sz:3,g:0});c.restore();return}
    if(e.k===13){c.rotate(.5);A.ell(c,0,10,16,5);c.fillStyle='rgba(0,0,0,.2)';c.fill();A.rr(c,-14,-6,28,12,5);A.fs(c,'rgba(190,230,220,.75)',INK,2);A.rr(c,14,-3,7,6,2);A.fs(c,'#8a6a45',INK,1.5);A.rr(c,-8,-3,13,6,1);A.fs(c,'#efe2b8');c.restore();return}
    if(e.k>=3&&e.k<=5){const col=em?['#3a2550','#5a1a14','#1a1428'][e.k-3]:['#a8743f','#4d6b3c','#2a2d33'][e.k-3],band=em?'#ff7a3c':['#7a5434','#f2b134','#f2c230'][e.k-3];c.fillStyle='rgba(0,0,0,.25)';c.fillRect(-20,-6,44,30);A.rr(c,-22,-18,44,34,4);A.fs(c,col,INK,2.5);c.fillStyle=band;c.fillRect(-22,-4,44,6);A.rr(c,-22,-18,44,8,3);A.fs(c,A.hx(col,.12),INK,2);
      if(e.k===5){S.light.push({x:e.x,y:e.y,r:90,warm:1});c.strokeStyle='rgba(242,194,48,'+(.4+Math.sin(performance.now()/300)*.3)+')';c.lineWidth=3;c.strokeRect(-26,-22,52,42)}}
    else if(e.k===7){c.fillStyle='rgba(0,0,0,.25)';A.ell(c,3,14,16,6);c.fill();c.drawImage(A.iconCanvas(G.hash(e.id,1,1)<.5?'crude':'fuel'),-20,-26,40,40)}
    else if(e.k===2){A.ell(c,0,4,20,8);c.fillStyle='rgba(0,0,0,.25)';c.fill();A.rr(c,-16,-18,32,30,10);A.fs(c,'#4a4038',INK,2.5);A.rr(c,-10,-10,20,10,4);A.fs(c,'#6a5a4c',INK,2)}
    else{A.ell(c,0,3,12,5);c.fillStyle='rgba(0,0,0,.25)';c.fill();c.beginPath();c.moveTo(-11,6);c.quadraticCurveTo(-13,-10,0,-12);c.quadraticCurveTo(13,-10,11,6);c.closePath();A.fs(c,'#c8a46e',INK,2.2);A.ln(c,[[-5,-11],[5,-11]],2,'#7d5a33')}
    c.restore()}
  const THROWN=new Set(['grenade','satchel','c4','molotov','emberbomb','rstar']);
  function drawShot(s,dt){if(!THROWN.has(s.k)){s.x+=s.vx*dt;s.y+=s.vy*dt}
    c.save();c.translate(s.x,s.y);const a=Math.atan2(s.vy,s.vx);c.rotate(a);
    if(s.k==='star'||s.k==='vstar'){const v=s.k==='vstar';c.rotate(-a+performance.now()/60);c.beginPath();for(let i=0;i<10;i++){const q=i/10*Math.PI*2,rad=i%2?4:10;c.lineTo(Math.cos(q)*rad,Math.sin(q)*rad)}c.closePath();A.fs(c,v?'#b07cff':'#ffe066',v?'#2a0d4a':'#b8860b',1.5);if(!v)S.light.push({x:s.x,y:s.y,r:50,warm:1})}
    else if(s.k==='rbreath'){const h=(s.id*37+performance.now()/5)%360|0;A.ell(c,0,0,13,10);A.fs(c,'hsl('+h+',90%,62%)');A.ell(c,3,0,6,5);A.fs(c,'#fff');if(Math.random()<.4)S.parts.push({x:s.x,y:s.y,vx:0,vy:0,life:.35,t:0,col:'hsl('+h+',90%,70%)',sz:5,g:0});S.light.push({x:s.x,y:s.y,r:90})}
    else if(s.k==='rstar'){c.rotate(-a);const pp=(performance.now()/120)%1;c.strokeStyle='rgba(255,90,200,'+(.5+pp*.4)+')';c.lineWidth=3;c.beginPath();c.ellipse(0,0,115,58,0,0,7);c.stroke();c.fillStyle='rgba(255,120,220,.12)';c.fill();c.translate(0,-140+pp*120);c.rotate(performance.now()/90);c.beginPath();for(let i=0;i<10;i++){const q=i/10*Math.PI*2,rad=i%2?8:20;c.lineTo(Math.cos(q)*rad,Math.sin(q)*rad)}c.closePath();A.fs(c,'hsl('+((performance.now()/4)%360|0)+',90%,70%)',INK,2)}
    else if(s.k==='bullet'||s.k==='tbullet'){c.fillStyle='#ffe08a';c.fillRect(-14,-1.5,18,3)}
    else if(s.k==='snipe'){c.fillStyle='#fff6c0';c.fillRect(-40,-2,46,4)}
    else if(s.k==='arrow'){c.strokeStyle='#8a6a45';c.lineWidth=3;c.beginPath();c.moveTo(-16,0);c.lineTo(8,0);c.stroke();c.fillStyle='#bbb';c.beginPath();c.moveTo(8,-3);c.lineTo(14,0);c.lineTo(8,3);c.fill()}
    else if(s.k==='rocket'||s.k==='mrocket'){A.rr(c,-14,-5,22,10,3);A.fs(c,'#5c6b4a',INK,2);c.fillStyle='#ffb347';c.fillRect(-20,-3,6,6);if(Math.random()<.7)S.parts.push({x:s.x-Math.cos(a)*18,y:s.y-Math.sin(a)*18,vx:0,vy:-10,life:.6,t:0,col:'#888',sz:6,g:0});S.light.push({x:s.x,y:s.y,r:80,warm:1})}
    else if(s.k==='fireball'){A.ell(c,0,0,9,7);A.fs(c,'#ff7a2a');A.ell(c,2,0,5,4);A.fs(c,'#ffe066');if(Math.random()<.6)S.parts.push({x:s.x,y:s.y,vx:0,vy:-20,life:.4,t:0,col:'#ff5a1c',sz:5,g:0});S.light.push({x:s.x,y:s.y,r:90,warm:1})}
    else if(s.k.startsWith('gi:')){c.rotate(-a+performance.now()/90);c.globalAlpha=Math.random()<.15?.3:1;c.drawImage(A.iconCanvas(s.k.slice(3)),-17,-17,34,34);c.globalAlpha=1;c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=1.5;c.strokeRect(-18,-18,36,36)}
    else{c.rotate(-a+performance.now()/200);c.drawImage(A.iconCanvas(s.k),-12,-12,24,24);if((performance.now()/150|0)%2&&s.k!=='molotov'){A.ell(c,0,-8,2.5,2.5);A.fs(c,'#ff3b30')}}
    c.restore()}
  function drawShip(t,top){const sh=S.ship;c.save();c.translate(sh.rx,sh.ry);c.rotate(sh.ra);c.lineJoin='round';const L=SHL,B=SHB;
    if(!top){for(let i=0;i<5;i++){const ph=(t*.8+i/5)%1;c.globalAlpha=(1-ph)*.5;c.strokeStyle='#fff';c.lineWidth=6;c.beginPath();c.moveTo(-L-ph*260,-B*.7-ph*120);c.quadraticCurveTo(-L-ph*200,0,-L-ph*260,B*.7+ph*120);c.stroke()}c.globalAlpha=1;
      c.fillStyle='rgba(0,0,0,.22)';const hull=()=>{c.beginPath();c.moveTo(-L,-B+30);c.quadraticCurveTo(-L,-B,-L+40,-B);c.lineTo(L*.45,-B);c.quadraticCurveTo(L*.95,-B*.8,L+40,0);c.quadraticCurveTo(L*.95,B*.8,L*.45,B);c.lineTo(-L+40,B);c.quadraticCurveTo(-L,B,-L,B-30);c.closePath()};
      c.save();c.translate(14,22);hull();c.fill();c.restore();hull();A.fs(c,'#4a2e1a',INK,4);c.save();c.scale(.9,.84);hull();c.restore();c.fillStyle='#9a6a3c';c.fill();
      c.save();c.scale(.9,.84);hull();c.restore();c.save();c.clip();c.strokeStyle='rgba(60,36,20,.45)';c.lineWidth=2;for(let v=-B;v<B;v+=26){c.beginPath();c.moveTo(-L,v);c.lineTo(L+40,v);c.stroke()}for(let u=-L;u<L;u+=140){for(let v=-B;v<B;v+=52){c.beginPath();c.moveTo(u+(v/26%2?70:0),v);c.lineTo(u+(v/26%2?70:0),v+26);c.stroke()}}c.restore();
      for(const sd of[-1,1])for(let i=0;i<5;i++){const u=-L+180+i*230;A.rr(c,u-14,sd*(B-6)-8,28,16,3);A.fs(c,'#222',INK,2)}
      A.rr(c,-L+20,-B*.55,150,B*1.1,8);A.fs(c,'#7a4f2c',INK,3);c.strokeStyle='rgba(0,0,0,.3)';c.lineWidth=2;c.strokeRect(-L+40,-B*.4,110,B*.8);
      for(const u of[-430,0,420]){A.ell(c,u,0,20,20);A.fs(c,'#5a3a22',INK,3)}
      S.light.push({x:sh.rx+Math.cos(sh.ra)*(-L+60),y:sh.ry+Math.sin(sh.ra)*(-L+60),r:260,warm:1});S.light.push({x:sh.rx+Math.cos(sh.ra)*(L-40),y:sh.ry+Math.sin(sh.ra)*(L-40),r:220,warm:1})}
    else{const me=S.dim===0&&deckL(...shipLocal(S.x,S.y));c.globalAlpha=me?.28:.92;
      for(const[u,sw]of[[-430,.85],[0,1],[420,.8]]){const sway=Math.sin(t*1.3+u)*8;c.save();c.translate(u+sway,0);c.beginPath();c.moveTo(-26,-B*1.05*sw);c.quadraticCurveTo(40,0,-26,B*1.05*sw);c.lineTo(-46,B*1.05*sw);c.quadraticCurveTo(14,0,-46,-B*1.05*sw);c.closePath();A.fs(c,'#ece2c6',INK,3);if(u===0){c.fillStyle='#1b1b22';A.ell(c,-2,0,22,26);c.fill();c.fillStyle='#ece2c6';A.ell(c,-8,-8,6,6);c.fill();A.ell(c,-8,8,6,6);c.fill()}c.restore()}
      c.save();c.translate(-L+30,0);const fw=Math.sin(t*6)*6;c.beginPath();c.moveTo(0,0);c.lineTo(-90,-40+fw);c.lineTo(-86,10+fw);c.lineTo(0,30);c.closePath();A.fs(c,'#15151a',INK,2);c.fillStyle='#eee';A.ell(c,-44,-2+fw/2,8,9);c.fill();c.restore();c.globalAlpha=1}
    c.restore()}
  function shipLocal(x,y){const sh=S.ship;const cs=Math.cos(sh.ra),sn=Math.sin(sh.ra),dx=x-sh.rx,dy=y-sh.ry;return[dx*cs+dy*sn,-dx*sn+dy*cs]}
  function shipWorld(u,v){const sh=S.ship;const cs=Math.cos(sh.ra),sn=Math.sin(sh.ra);return[sh.rx+u*cs-v*sn,sh.ry+u*sn+v*cs]}
  function paintGoals(){const g=$('.wd-goal'),L=$('.wd-goals');if(!g)return;const nx=GOALS.findIndex((_,i)=>!(S.goals&(1<<i)));const done=GOALS.filter((_,i)=>S.goals&(1<<i)).length;
    if(nx<0){g.innerHTML='<b>Goals '+done+'/'+GOALS.length+'</b><i>All done. The rest is up to you.</i>'}else{g.innerHTML='';const b=document.createElement('b');b.textContent='Goal '+(done+1)+'/'+GOALS.length+' · +'+GOALS[nx][1]+' scrap';g.append(b,document.createTextNode(GOALS[nx][0]))}
    L.innerHTML='';GOALS.forEach((q,i)=>{const d=document.createElement('div');d.className=S.goals&(1<<i)?'dn':'td';d.textContent=q[0]+' · '+q[1]+' scrap';L.append(d)})}
  function paintWarps(list){const w=$('.wd-warp');w.innerHTML='';w.classList.add('on');const h=document.createElement('h3');h.style.cssText='margin:0;color:#f2c230;font-size:15px';h.textContent='Golden Staff';w.append(h);
    const names=['The island','The Ember','The Void'];for(const d of[0,1,2]){const hh=document.createElement('h4');hh.textContent=names[d];w.append(hh);const row=document.createElement('div');row.className='r';
      const seen={};for(const o of list.filter(o=>o.d===d)){seen[o.ty]=(seen[o.ty]||0)+1;const b=document.createElement('button');b.className='wd-btn sm';b.textContent=o.n+(list.filter(x=>x.d===d&&x.ty===o.ty).length>1?' '+seen[o.ty]:'');b.onclick=()=>{send({t:'wd.warp',d:o.d,i:o.i});w.classList.remove('on')};row.append(b)}w.append(row)}
    const cl=document.createElement('button');cl.className='wd-btn sm';cl.textContent='Close';cl.onclick=()=>w.classList.remove('on');w.append(cl)}
  function drawFire(f,t){for(let i=0;i<6;i++){const a=i/6*Math.PI*2+t,r=30+Math.sin(t*3+i)*10,x=f[0]+Math.cos(a)*r,y=f[1]+Math.sin(a)*r*.6;c.save();c.translate(x,y);c.scale(1,1+Math.sin(t*10+i)*.2);c.beginPath();c.moveTo(0,-16);c.quadraticCurveTo(10,0,0,6);c.quadraticCurveTo(-10,0,0,-16);A.fs(c,'#ff9f1c');c.restore()}S.light.push({x:f[0],y:f[1],r:200,warm:1})}

  function frame(now){if(stopped)return;raf=requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;const t=now/1000;
    if(document.hidden)return;
    input(dt);
    if((S.inv||[]).some(x=>x&&x[0]==='glitch'))for(const im of root.querySelectorAll('img[data-id="glitch"]'))im.src=A.iconURL('glitch');
    if(S.mini&&S.mini.stop)return;
    c.setTransform(dpr,0,0,dpr,0,0);
    if(!S.on||!S.g){const g=c.createRadialGradient(W/2,H*.6,20,W/2,H*.6,Math.max(W,H));g.addColorStop(0,'#1c5a78');g.addColorStop(1,'#0b2230');c.fillStyle=g;c.fillRect(0,0,W,H);
      for(let i=0;i<40;i++){const x=(i*97+t*20*(1+i%3))%(W+60)-30,y=(i*53)%H;c.strokeStyle='rgba(255,255,255,.07)';c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+10,y-4,x+20,y);c.stroke()}return}
    for(const e of S.pl.values()){const k=1-Math.exp(-dt*14);e.rx+=(e.x-e.rx)*k;e.ry+=(e.y-e.ry)*k;if(e.hurt)e.hurt=Math.max(0,e.hurt-dt*4)}
    for(const a of S.mb.values()){const k=1-Math.exp(-dt*12);a.rx+=(a.x-a.rx)*k;a.ry+=(a.y-a.ry)*k;if(a.hurt)a.hurt=Math.max(0,a.hurt-dt*4)}
    for(const v of S.vh.values()){if(v.id===S.veh&&S.pv)continue;const k=1-Math.exp(-dt*12);v.rx+=(v.x-v.rx)*k;v.ry+=(v.y-v.ry)*k}
    S.shake=Math.max(0,S.shake-dt*30);S.hurt=Math.max(0,S.hurt-dt*2.5);S.light.length=0;
    const vw=W/scale,vh=H/scale;camX=S.x-vw/2+(Math.random()-.5)*S.shake;camY=S.y-16-vh/2+(Math.random()-.5)*S.shake;
    c.setTransform(dpr*scale,0,0,dpr*scale,-camX*dpr*scale,-camY*dpr*scale);
    const CW=CS*T,NC=S.N/CS;for(let cy=Math.floor(camY/CW);cy<=Math.floor((camY+vh)/CW);cy++)for(let cx=Math.floor(camX/CW);cx<=Math.floor((camX+vw)/CW);cx++){if(cx<0||cy<0||cx>=NC||cy>=NC){c.fillStyle=PAL[S.dim][0];c.fillRect(cx*CW,cy*CW,CW,CW);continue}c.drawImage(chunk(cx,cy),cx*CW,cy*CW,CW,CW)}
    const N=S.N,tx0=Math.max(0,Math.floor(camX/T)-1),tx1=Math.min(N-1,Math.floor((camX+vw)/T)+1),ty0=Math.max(0,Math.floor(camY/T)-1),ty1=Math.min(N-1,Math.floor((camY+vh)/T)+2);
    c.lineWidth=2.5;
    for(let ty=ty0;ty<=ty1;ty++)for(let tx=tx0;tx<=tx1;tx++){const tl=S.g.tiles[ty*N+tx];if(tl>1)continue;const h=G.hash(tx,ty,S.seed+60);if(h>.3)continue;const ph=(t*.6+h*10)%1;
      if(S.dim){c.globalAlpha=Math.sin(ph*Math.PI)*.6;c.fillStyle='#ffd27a';c.beginPath();c.arc(tx*T+h*60,ty*T+20+G.hash(tx,ty,61)*30,4+ph*8,0,7);c.fill()}
      else{c.globalAlpha=Math.sin(ph*Math.PI)*.8;c.strokeStyle='rgba(255,255,255,.18)';const x=tx*T+h*40,y=ty*T+20+G.hash(tx,ty,61)*30;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+8,y-4,x+16,y);c.quadraticCurveTo(x+24,y+4,x+32,y);c.stroke()}}
    c.globalAlpha=1;
    for(let ty=ty0;ty<=ty1;ty++)for(let tx=tx0;tx<=tx1;tx++){const s=S.grid.get(ty*N+tx);if(s&&(s.k==='floor'||s.k==='sfloor'||s.k==='rug'||s.k==='bridge'||s.k==='p_floor'))drawStruct(s,t)}
    if(S.ship&&S.dim===0)drawShip(t,false);
    for(const f of S.fr)drawFire(f,t);
    for(const e of S.en.values())drawEnt(e);
    const list=[];
    for(let ty=ty0;ty<=ty1;ty++)for(let tx=tx0;tx<=tx1;tx++){const i=ty*N+tx;const s=S.grid.get(i);if(s&&!['floor','sfloor','rug','bridge','p_floor'].includes(s.k))list.push([ty*T+T-1,0,s]);
      const w=S.g.walls.get(i);if(w)list.push([ty*T+T-1,6,w,tx,ty]);const p=S.g.props.get(i);if(p)list.push([ty*T+T/2+(p==='P'||p==='Q'?-40:0),7,p,tx,ty]);
      const n=S.g.nodes[i];if(n){if(nodeAlive(n))list.push([n.y,1,n]);else if(NODES[n.k].tree&&n.k!==7)list.push([n.y,4,n])}}
    for(const a of S.mb.values())list.push([a.ry,2,a]);
    for(const v of S.vh.values())list.push([v.ry-8,8,v]);
    for(const p of S.pl.values())if(p.id!==S.me&&!p.veh)list.push([p.ry,3,p]);
    if(!S.dead&&!S.veh)list.push([S.y,5,null]);
    list.sort((a,b)=>a[0]-b[0]);
    for(const[,k,o,tx,ty]of list){
      if(k===0)drawStruct(o,t);else if(k===1)drawNodeLow(o,t);else if(k===4){A.ell(c,o.x,o.y+2,10,7);A.fs(c,'#7a5434',INK,2)}
      else if(k===6)drawWall(o,tx,ty);else if(k===7)drawProp(o,tx,ty,t);
      else if(k===8){A.vehicle(c,o,t);if(o.drv){const w=o.drv===S.me?{look:S.look}:S.who.get(o.drv)||{look:{}};A.blob(c,o.rx,o.ry+4,w.look,{t,aim:o.ang,seat:1,sc:.7})}if(o.hp<100){c.fillStyle='rgba(0,0,0,.5)';c.fillRect(o.rx-20,o.ry-40,40,4);c.fillStyle='#f2b134';c.fillRect(o.rx-20,o.ry-40,40*o.hp/100,4)}}
      else if(k===2){const M=MOBS[o.k];const L=A.MOBLOOK[o.k];
        if(o.k===60)drawGlitch(o,t);else if(L){const elev=M.elev?-20:0;if(elev){c.fillStyle='rgba(0,0,0,.25)';A.ell(c,o.rx,o.ry+2,22,8);c.fill()}A.person(c,o.rx,o.ry+elev,L[0],Object.assign({},L[1],{t:t+o.id,aim:o.aim,mv:o.mv,seed:o.id,hurt:o.hurt}));
          if(o.ch){c.save();c.strokeStyle='rgba(255,40,40,.7)';c.lineWidth=2;c.setLineDash([10,6]);c.beginPath();c.moveTo(o.rx,o.ry-34+elev);c.lineTo(o.rx+Math.cos(o.aim)*1200,o.ry-34+elev+Math.sin(o.aim)*1200);c.stroke();c.restore()}}
        else A.beast(c,o,t);
        if(o.hp<100&&M.beh!=='none'){const bw=M.r>25?60:32,by=o.ry-(M.hum?72:M.r+16);c.fillStyle='rgba(0,0,0,.5)';c.fillRect(o.rx-bw/2,by,bw,4);c.fillStyle=M.an?'#e8b04a':'#e85d4a';c.fillRect(o.rx-bw/2,by,bw*o.hp/100,4)}
        if(!M.an&&Math.hypot(o.rx-S.x,o.ry-S.y)<260){c.font='700 10px system-ui';c.textAlign='center';c.fillStyle=M.beh==='none'?'#8be36b':'rgba(255,180,170,.9)';c.fillText(M.n,o.rx,o.ry-(M.hum?78:M.r+22))}}
      else if(k===3){const w=S.who.get(o.id)||{name:'?',look:{}};const sw=o.swingT?Math.min(1,(performance.now()-o.swingT)/250):0;A.blob(c,o.rx,o.ry,w.look,{t:t+o.id,aim:o.aim,mv:o.mv,held:o.held,swing:sw,seed:o.id,hurt:o.hurt,headA:o.head,chest:o.chest});
        if(o.fl&4){const bx=o.rx+Math.cos(o.aim)*96,by=o.ry+Math.sin(o.aim)*96;c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=1;c.beginPath();c.moveTo(o.rx+Math.cos(o.aim)*40,o.ry-30);c.lineTo(bx,by);c.stroke();A.ell(c,bx,by+Math.sin(t*4)*2,4,4);A.fs(c,'#e85d4a',INK,1.5)}
        if(o.fl&2)S.light.push({x:o.rx,y:o.ry-20,r:240,warm:1});
        {const cl=S.tags.get(o.id);const nm=(cl?'['+cl+'] ':'')+w.name;c.font='700 12px system-ui';c.textAlign='center';c.lineWidth=3.5;c.strokeStyle='rgba(0,0,0,.65)';c.strokeText(nm,o.rx,o.ry-66);c.fillStyle=o.mate?'#8be36b':w.adm?'#7fd4ff':'#fff';c.fillText(nm,o.rx,o.ry-66)}
        if(o.hp<100){c.fillStyle='rgba(0,0,0,.5)';c.fillRect(o.rx-18,o.ry-62,36,4);c.fillStyle='#79c95a';c.fillRect(o.rx-18,o.ry-62,36*o.hp/100,4)}}
      else if(k===5){const me=S.pl.get(S.me);const sw=S.fire||S.mouse.down?((t/(((ITEMS[held()]||{}).cd)||.6))%1):0;
        A.blob(c,S.x,S.y,S.look,{t,aim:S.aim,mv:S.moving,held:held(),swing:sw,seed:0,hurt:S.hurt,headA:S.inv[30]&&S.inv[30][0],chest:S.inv[31]&&S.inv[31][0]});
        if(me&&me.fl&4){const bx=S.x+Math.cos(S.aim)*96,by=S.y+Math.sin(S.aim)*96;c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=1;c.beginPath();c.moveTo(S.x+Math.cos(S.aim)*40,S.y-30);c.lineTo(bx,by);c.stroke();A.ell(c,bx,by+Math.sin(t*4)*2,4,4);A.fs(c,'#e85d4a',INK,1.5)}
        if(held()==='torch')S.light.push({x:S.x,y:S.y-20,r:260,warm:1})}}
    for(const s of S.sh.values())drawShot(s,dt);
    for(let ty=ty0;ty<=ty1+1&&ty<N;ty++)for(let tx=tx0;tx<=tx1;tx++){const n=S.g.nodes[ty*N+tx];if(n&&NODES[n.k].tree&&n.k!==7&&nodeAlive(n))drawCanopy(n,t)}
    if(S.ship&&S.dim===0)drawShip(t,true);
    if(S.tmap&&S.dim===0&&Math.abs(S.tmap[0]*T-S.x)<1600&&Math.abs(S.tmap[1]*T-S.y)<1200){const x=S.tmap[0]*T+T/2,y=S.tmap[1]*T+T/2;c.strokeStyle='rgba(192,57,43,.85)';c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(x-16,y-16);c.lineTo(x+16,y+16);c.moveTo(x+16,y-16);c.lineTo(x-16,y+16);c.stroke()}
    for(let i=S.parts.length-1;i>=0;i--){const p=S.parts[i];p.t+=dt;if(p.t>p.life){S.parts.splice(i,1);continue}p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;c.globalAlpha=1-p.t/p.life;c.fillStyle=p.col;c.fillRect(p.x-p.sz/2,p.y-p.sz/2,p.sz,p.sz)}c.globalAlpha=1;
    const g=ghostTile();if(g){c.save();c.globalAlpha=.55;c.translate(g.tx*T,g.ty*T);c.drawImage(A.iconCanvas(g.id),4,4,T-8,T-8);c.globalAlpha=1;c.strokeStyle=g.ok?'#8be36b':'#ff6b5a';c.lineWidth=3;c.setLineDash([8,6]);c.strokeRect(2,2,T-4,T-4);c.setLineDash([]);c.restore()}
    const it=interactTarget();const pr=$('.wd-prompt');
    if(!pr.dataset.toast){if(it&&!S.invOpen){pr.hidden=false;pr.innerHTML=touch?'':'<kbd>E</kbd>';pr.append(document.createTextNode(it.label));if(!S.veh){c.strokeStyle='rgba(242,177,52,.8)';c.lineWidth=2;c.beginPath();c.arc(it.x,it.y,26+Math.sin(t*5)*2,0,7);c.stroke()}}else pr.hidden=true}
    if(touch)$('.wd-mb.use').textContent=it?it.label.split(' ').slice(0,2).join(' '):'Use';
    const dark=S.dim>=3?0:S.dim===2?.45:S.dim?.5:S.boss.on?0:G.darkness(Date.now()+S.off+S.toff,S.world&&S.world.day);
    c.setTransform(dpr,0,0,dpr,0,0);
    {let near=0;if(S.g&&S.dim===0){const tx=Math.floor(S.x/T),ty=Math.floor(S.y/T);let w=0;for(let y=-6;y<=6;y+=2)for(let x=-6;x<=6;x+=2)if(S.g.tile(tx+x,ty+y)<2)w++;near=Math.min(1,w/18)}
      AUD.ambient('sea',S.on&&S.dim===0?near*.9+(S.ship?.1:0):0);AUD.ambient('wind',S.on&&(S.dim===0||S.dim===2)?.35+(S.dim===2?.25:0):0);AUD.ambient('lava',S.on&&S.dim===1?.8:0);AUD.ambient('void',S.on&&S.dim===2?.6:0);AUD.ambient('hum',S.on&&S.dim>=3?.7:0)}
    if(S.dim===1){c.fillStyle='rgba(120,20,10,.12)';c.fillRect(0,0,W,H)}else if(S.dim===2){c.fillStyle='rgba(60,20,110,.12)';c.fillRect(0,0,W,H)}
    if(dark>.01){if(!S.lc)S.lc=document.createElement('canvas');const lc=S.lc;if(lc.width!==cv.width||lc.height!==cv.height){lc.width=cv.width;lc.height=cv.height}const l=lc.getContext('2d');
      l.setTransform(1,0,0,1,0,0);l.globalCompositeOperation='source-over';l.clearRect(0,0,lc.width,lc.height);l.fillStyle=S.dim===2?'rgba(14,6,30,'+(dark*.8)+')':S.dim?'rgba(30,6,10,'+(dark*.8)+')':'rgba(6,10,32,'+(dark*.84)+')';l.fillRect(0,0,lc.width,lc.height);l.globalCompositeOperation='destination-out';
      const L=S.light.concat(S.flash,[{x:S.x,y:S.y-16,r:150}]);for(const o of L){const sx=(o.x-camX)*scale*dpr,sy=(o.y-camY)*scale*dpr,r=o.r*scale*dpr;if(sx<-r||sy<-r||sx>lc.width+r||sy>lc.height+r)continue;const gr=l.createRadialGradient(sx,sy,0,sx,sy,r);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(.55,'rgba(0,0,0,.75)');gr.addColorStop(1,'rgba(0,0,0,0)');l.fillStyle=gr;l.beginPath();l.arc(sx,sy,r,0,7);l.fill()}
      c.setTransform(1,0,0,1,0,0);c.drawImage(lc,0,0);
      c.globalCompositeOperation='lighter';for(const o of S.light){if(!o.warm)continue;const sx=(o.x-camX)*scale*dpr,sy=(o.y-camY)*scale*dpr,r=o.r*.7*scale*dpr;if(sx<-r||sy<-r||sx>cv.width+r||sy>cv.height+r)continue;const gr=c.createRadialGradient(sx,sy,0,sx,sy,r);gr.addColorStop(0,'rgba(255,150,50,'+(.22*dark)+')');gr.addColorStop(1,'rgba(255,120,40,0)');c.fillStyle=gr;c.beginPath();c.arc(sx,sy,r,0,7);c.fill()}c.globalCompositeOperation='source-over'}
    if(S.dim===4)staticOver(.09);else if(S.dim===0&&S.boss.on)staticOver(.17);
    {const nw=Date.now();if(S.fxDark>nw){c.setTransform(1,0,0,1,0,0);const sx=(S.x-camX)*scale*dpr,sy=(S.y-20-camY)*scale*dpr,rr=150*scale*dpr;const gr=c.createRadialGradient(sx,sy,rr*.4,sx,sy,rr);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.97)');c.fillStyle=gr;c.fillRect(0,0,cv.width,cv.height)}
      if(S.marks&&S.marks.length){S.marks=S.marks.filter(k=>k.until>nw);c.setTransform(1,0,0,1,0,0);for(const k of S.marks){const sx=(k.x-camX)*scale*dpr,sy=(k.y-camY)*scale*dpr,f=(nw-k.at)/(k.until-k.at);c.strokeStyle='rgba(255,60,60,.9)';c.lineWidth=3*dpr;c.beginPath();c.ellipse(sx,sy,170*scale*dpr,120*scale*dpr,0,0,7);c.stroke();c.fillStyle='rgba(255,40,40,'+(.12+.25*f)+')';c.beginPath();c.ellipse(sx,sy,170*scale*dpr*f,120*scale*dpr*f,0,0,7);c.fill()}}
      if(S.fxDown>nw){c.setTransform(1,0,0,1,0,0);c.fillStyle='rgba(8,6,14,.72)';c.fillRect(0,0,cv.width,cv.height);c.fillStyle='#fff';c.textAlign='center';c.font='900 '+(30*dpr)+'px system-ui';c.fillText('You got glitched',cv.width/2,cv.height/2-14*dpr);c.font='700 '+(17*dpr)+'px system-ui';c.fillStyle='#d7b3ff';c.fillText('Back in the fight in '+Math.ceil((S.fxDown-nw)/1000)+'…',cv.width/2,cv.height/2+20*dpr)}
      if(S.fxFrz>nw){c.setTransform(1,0,0,1,0,0);c.fillStyle='rgba(170,200,255,.18)';c.fillRect(0,0,cv.width,cv.height)}
      if(S.gfx>nw){c.setTransform(1,0,0,1,0,0);for(let i=0;i<6;i++){const y=Math.random()*cv.height,h=6+Math.random()*40;c.drawImage(cv,0,y,cv.width,h,(Math.random()-.5)*60*dpr,y,cv.width,h)}}}
    if(S.hurt>0||S.hp<25){c.setTransform(1,0,0,1,0,0);const a=Math.max(S.hurt*.45,S.hp<25?(.25+Math.sin(t*4)*.08):0);const gr=c.createRadialGradient(cv.width/2,cv.height/2,Math.min(cv.width,cv.height)*.3,cv.width/2,cv.height/2,Math.max(cv.width,cv.height)*.7);gr.addColorStop(0,'rgba(200,0,0,0)');gr.addColorStop(1,'rgba(200,20,20,'+a+')');c.fillStyle=gr;c.fillRect(0,0,cv.width,cv.height)}
    S.flash=S.flash.filter(o=>(o.t-=dt)>0);
    if(S.on&&!S.dead){c.setTransform(dpr,0,0,dpr,0,0);const marks=[];if(S.team)for(const mm of S.team.m)if(mm.on&&mm.k!==S.team.me&&mm.d===S.dim&&mm.x!=null&&!mm.dead){const pl=S.pl.get(mm.id);marks.push({x:pl?pl.rx:mm.x,y:pl?pl.ry-30:mm.y-30,lab:mm.n,col:'#8be36b',mate:1})}
      for(const w of wpList())if(w[2]===S.dim)marks.push({x:w[0],y:w[1],lab:w[3]||'Waypoint',col:'#ffd166'});
      const m2=26;for(const mk of marks){const sx=(mk.x-camX)*scale,sy=(mk.y-camY)*scale,dm=Math.round(Math.hypot(mk.x-S.x,mk.y-S.y)/T);const on=sx>m2&&sy>m2&&sx<W-m2&&sy<H-m2;c.font='800 11px system-ui';c.textAlign='center';c.lineWidth=3;c.strokeStyle='rgba(0,0,0,.7)';
        if(on){if(mk.mate)continue;c.save();c.translate(sx,sy);c.beginPath();c.moveTo(0,0);c.lineTo(-9,-16);c.arc(0,-20,9.5,Math.PI*.85,Math.PI*.15);c.closePath();c.fillStyle=mk.col;c.fill();c.stroke();c.fillStyle='#1d1a10';c.beginPath();c.arc(0,-20,3.5,0,7);c.fill();const tx2=dm+' m';c.strokeText(tx2,0,-36);c.fillStyle='#fff';c.fillText(tx2,0,-36);c.restore();continue}
        const cx=W/2,cy=H/2,a=Math.atan2(sy-cy,sx-cx);const k2=Math.min((W/2-m2)/Math.abs(Math.cos(a)||1e-6),(H/2-m2-30)/Math.abs(Math.sin(a)||1e-6));const ex=cx+Math.cos(a)*k2,ey=cy+Math.sin(a)*k2;
        c.save();c.translate(ex,ey);c.rotate(a);c.beginPath();c.moveTo(14,0);c.lineTo(-8,-10);c.lineTo(-4,0);c.lineTo(-8,10);c.closePath();c.fillStyle=mk.col;c.fill();c.stroke();c.restore();const lx=ex-Math.cos(a)*30,ly=ey-Math.sin(a)*24;const tl2=mk.lab+' · '+dm+' m';c.strokeText(tl2,lx,ly+4);c.fillStyle=mk.col;c.fillText(tl2,lx,ly+4)}}
    if(!frame.hud||now-frame.hud>150){frame.hud=now;hud(dark)}}
  const GIDS=Object.keys(ITEMS).filter(k=>k!=='glitch');
  const GCH='\u2591\u2592\u2593\u2588\u25a0\u25a1\u25ca\u0416\u046a\u03a8\u00a7\u2020\u2307\u29eb\ufffd';
  function glName(){let o='';for(let i=0;i<8;i++){o+=GCH[(Math.random()*GCH.length)|0];if(Math.random()<.5)o+=String.fromCharCode(0x300+((Math.random()*0x6f)|0))}return o}
  function glSnd(v){if(!AUD.ctx)return;AUD.noise(.18,2600+Math.random()*3000,.6,.5*v,'bandpass');AUD.tone(80+Math.random()*900,40+Math.random()*200,.12,.18*v,'square')}
  function noiseCv(){if(!S.nz){S.nz=document.createElement('canvas');S.nz.width=S.nz.height=96}const nw=performance.now();if(!S.nzT||nw-S.nzT>55){S.nzT=nw;const g=S.nz.getContext('2d'),im=g.createImageData(96,96),d=im.data;for(let i=0;i<d.length;i+=4){const v=Math.random()*255|0;d[i]=d[i+1]=d[i+2]=v;d[i+3]=255}g.putImageData(im,0,0)}return S.nz}
  function staticOver(a){const n=noiseCv();c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=a;c.imageSmoothingEnabled=false;const sz=288*dpr,ox=-((Math.random()*sz)|0),oy=-((Math.random()*sz)|0);for(let y=oy;y<cv.height;y+=sz)for(let x=ox;x<cv.width;x+=sz)c.drawImage(n,x,y,sz,sz);c.globalAlpha=Math.min(1,a*3);c.fillStyle='rgba(255,255,255,.5)';if(Math.random()<.35)c.fillRect(0,Math.random()*cv.height,cv.width,1+Math.random()*3*dpr);c.restore()}
  function drawGlitch(o,t){const r=MOBS[60].r,live=S.boss.st==='fight',j=()=>(Math.random()-.5)*(live?14:5);c.save();c.translate(o.rx,o.ry-46);c.fillStyle='rgba(0,0,0,.4)';A.ell(c,0,58,r*.85,16);c.fill();
    c.save();c.beginPath();c.arc(j(),j(),r*(live?1:.82)+Math.sin(t*3)*4,0,7);c.clip();c.imageSmoothingEnabled=false;c.drawImage(noiseCv(),-r*1.1,-r*1.1,r*2.2,r*2.2);c.fillStyle='rgba(0,0,0,'+(live?.15:.35)+')';c.fillRect(-r*1.2,-r*1.2,r*2.4,r*2.4);c.restore();
    for(let i=0;i<(live?5:2);i++){const y=(Math.random()-.5)*r*1.8,h=3+Math.random()*10;c.fillStyle=Math.random()<.5?'#fff':'#000';c.fillRect(-r*1.15+(Math.random()-.5)*30,y,r*2.3,h*.4)}
    const n=live?7:3;for(let i=0;i<n;i++){const id=GIDS[(Math.random()*GIDS.length)|0],a=Math.random()*6.28,d=Math.random()*r*1.25,sz=20+Math.random()*22;c.globalAlpha=.6+Math.random()*.4;c.drawImage(A.iconCanvas(id),Math.cos(a)*d-sz/2,Math.sin(a)*d-sz/2,sz,sz)}c.globalAlpha=1;
    c.strokeStyle=Math.random()<.5?'rgba(255,255,255,.85)':'rgba(160,100,255,.8)';c.lineWidth=2;c.beginPath();c.arc(j(),j(),r+4+Math.random()*6,0,7);c.stroke();S.light.push({x:o.rx,y:o.ry-40,r:260});c.restore()}
  function bossHud(){const e=$('.wd-bt');const B=S.boss;if(!S.on||!B||!(B.on||B.st==='loot'&&S.dim===4)||S.dim===4&&S.mini){e.hidden=true;return}const left=Math.max(0,Math.ceil((B.at-Date.now())/1000)),mm=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');e.hidden=false;e.innerHTML='';const b=document.createElement('b');
    if(S.dim===4){b.textContent=B.st==='wait'?'Intermission':B.st==='loot'?'Victory':'The Glitch · Phase '+(B.ph||1);e.append(b,document.createTextNode(B.st==='wait'?' · the fight starts in '+mm:B.st==='loot'?' · open the chests, the room closes in '+mm:' · '+mm+' left'))}else{b.textContent=(B.by||'Someone')+' is fighting a boss';e.append(b,document.createTextNode(' · '+mm));const jb=document.createElement('button');jb.textContent='Join';jb.onclick=()=>send({t:'wd.bjoin'});e.append(jb)}}
  function miniLoad(dir,src){return new Promise((ok,no)=>{const key=dir+'/'+src;if(document.querySelector('script[data-xg="'+key+'"]'))return ok();const sc=document.createElement('script');sc.src='/'+key+'?v=w1';sc.dataset.xg=key;sc.onload=ok;sc.onerror=no;document.head.append(sc)})}
  function miniOpen(kind){miniClose();const ov=document.createElement('div');ov.className='wd-mini';const bx=document.createElement('div');bx.className='wd-minib';const hd=document.createElement('div');hd.className='wd-minih';hd.textContent=kind==='kart'?'Win this race or die':'Survive this wave or die';ov.append(bx,hd);root.append(ov);const M={kind,ov,stop:null};S.mini=M;S.keys={};S.mouse.down=false;glSnd(1);
    const f=kind==='kart'?['kart','tracks.js','client.js','KTG']:['td','sim.js','client.js','TDG'];
    miniLoad(f[0],f[1]).then(()=>miniLoad(f[0],f[2])).then(()=>{if(S.mini!==M)return;M.stop=window[f[3]].start(bx,{send:x=>send(x),online:()=>api.online(),me:()=>api.me?api.me():null});send({t:'wd.miniready'})}).catch(()=>{if(S.mini===M)send({t:'wd.miniready'})})}
  function miniClose(){const M=S.mini;if(!M)return;S.mini=null;try{if(M.stop)M.stop()}catch(e){}M.ov.remove();S.keys={}}
  function openBook(){const old=root.querySelector('.wd-book');if(old)old.remove();const w=document.createElement('div');w.className='wd-book';const pg=document.createElement('div');pg.className='pg';const h=document.createElement('h3');h.textContent='Book of Riddles';const sb=document.createElement('div');sb.className='sub';sb.textContent='The ink moves when you are not looking.';const ol=document.createElement('ol');
    for(const tx of['Begin where the frost peaks bite. Race alone, one lap and no more, at the fastest speed against the cruelest rivals. Then break the one rule of the road: drive where the walls should stop you, back behind the place you started, until you find a door with no house.','When the world has noticed you, go where pictures are guessed and ask to play quickly. Three words will come that no one can read. Only the last one is true.','Then wash up on the Main Island. Your pockets will hold a thing with no shape, because it has every shape at once.','Somewhere on the island a white door stands alone with no walls around it. It asks for three gifts: the thing with every shape, the key the pirates guard, and the staff the rainbow kept.','Behind it waits the static. Strike what sleeps in the middle and every corner of the world will hear. You have half an hour. Fall and you return to the doorway. Win and the void will remember your name.']){const li=document.createElement('li');li.textContent=tx;ol.append(li)}
    const cb=document.createElement('button');cb.textContent='Close the book';cb.onclick=()=>w.remove();w.onclick=e=>{if(e.target===w)w.remove()};pg.append(h,sb,ol,cb);w.append(pg);root.append(w);AUD.play('rustle')}
  function hud(dark){const bar=(sel,v)=>{const b=$(sel);b.querySelector('i').style.width=Math.max(0,Math.min(100,v))+'%';b.classList.toggle('low',v<20)};bar('.wd-bar.hp',S.hp);bar('.wd-bar.fd',S.food);bar('.wd-bar.wt',S.water);
    $('.wd-bar.hp span').textContent=(touch?'':'Health ')+Math.ceil(S.hp);$('.wd-bar.fd span').textContent=(touch?'':'Food ')+Math.ceil(S.food);$('.wd-bar.wt span').textContent=(touch?'':'Water ')+Math.ceil(S.water);
    $('.wd-buffs').textContent=[S.buf[0]?'Fire safe '+S.buf[0]+'s':'',S.buf[1]?'Speed '+S.buf[1]+'s':''].filter(Boolean).join(' · ');
    const ph=G.dayPhase(Date.now()+S.off+S.toff,S.world&&S.world.day),mins=Math.floor(((ph*24+6)%24)*60),hh=Math.floor(mins/60),mm=mins%60;
    const inf=$('.wd-info');inf.innerHTML='';const a=document.createElement('b');a.textContent=(S.world?S.world.name:'')+' · '+S.online+' here';const wl=S.wipeAt?Math.max(0,S.wipeAt-Date.now()):0;inf.append(a,document.createElement('br'),document.createTextNode((S.dim===4?'The Static':S.dim===3?'The White Room':S.dim===2?'The Void':S.dim?'The Ember':String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0')+(dark>.5?' night':''))+(S.world&&!S.world.pvp?' · no PvP':'')+(S.wipeAt?' · wipe in '+(wl>864e5?Math.floor(wl/864e5)+'d '+Math.floor(wl%864e5/36e5)+'h':Math.floor(wl/36e5)+'h '+Math.floor(wl%36e5/6e4)+'m'):'')));
    const q=$('.wd-craftq');if(S.q){q.hidden=false;q.querySelector('i').style.width=(S.q[1]*100)+'%';q.title='Crafting '+ITEMS[S.q[0]].n}else q.hidden=true;
    const b=$('.wd-banner');const F=S.fort;
    if(S.bannerT&&Date.now()<S.bannerT){}else if(S.lock){banner(S.dim===2?'Locked on the dragon island · kill the dragon or die':'Locked inside · reach the heart or die','red')}else if(F.state==='breach'){const s=Math.max(0,Math.ceil((F.until-Date.now())/1000));banner('The Fortress is going to blow in '+s+'s'+(F.by?' · '+F.by+' reached the heart':''),'red')}
    else if(F.state==='open'&&S.dim<2){const s=Math.max(0,Math.ceil((F.until-Date.now())/1000));banner((S.dim?'The portal to the Void is open · ':'The portal to the Ember is open · ')+Math.floor(s/60)+':'+String(s%60).padStart(2,'0')+' left','portal')}else b.hidden=true;
    $('.wd-mb.pc').hidden=held()!=='plan';$('.wd-mb.warp').hidden=!(S.inv||[]).some(x=>x&&(x[0]==='gstaff'||x[0]==='vstaff'));
    {const ev=$('.wd-event');const left=Math.max(0,Math.ceil((S.shipUntil-Date.now())/1000));if(S.shipUntil&&left>0){ev.hidden=false;ev.innerHTML='';const bb=document.createElement('b');bb.textContent='Pirate ship';ev.append(bb,document.createTextNode(' leaves in '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0')))}else ev.hidden=true}
    $('.wd-goal').hidden=!S.on||S.dim>=3;
    bossHud();
    const bz=$('.wd-boss');let boss=null,bd=1600;for(const m of S.mb.values()){if(!MOBS[m.k].boss)continue;const dd=Math.hypot(m.rx-S.x,m.ry-S.y);if(dd<bd){bd=dd;boss=m}}
    if(boss){bz.hidden=false;bz.querySelector('span').textContent=(boss.k===60?glName():MOBS[boss.k].n)+(boss.k===30?' · crystals heal it':boss.k===60?(S.boss.st==='fight'?' · Phase '+(S.boss.ph||1):S.boss.st==='wait'?' · waking up':' · asleep, hit it to start'):'');bz.querySelector('i').style.width=boss.hp+'%'}else bz.hidden=true;
    const nowT=Date.now();for(const d of log.children){if(!S.chatOpen)d.style.opacity=nowT-(+d.dataset.t)>12000?0:1}
    drawMini()}
  showTitle();raf=requestAnimationFrame(frame);if(window.__wdBoss){window.__wdBoss=0;S.autoBoss=true;setTimeout(()=>{if(!S.on)join('main')},400)}
  return{rx,stop(){if(stopped)return;miniClose();stopped=true;cancelAnimationFrame(raf);try{if(S.on)send({t:'wd.leave'})}catch(e){}AUD.stopAmb();removeEventListener('keydown',kd,true);removeEventListener('keyup',ku,true);removeEventListener('blur',blur);removeEventListener('pointerup',pu);ro.disconnect();root.remove();chunks.clear();document.body.classList.remove('wd-on')}}}

let cur=null;
window.WILD={start(box,api){if(cur)cur.stop();cur=start(box,api);return()=>{if(cur){cur.stop();cur=null}}},rx(m){if(cur)cur.rx(m)}};
})();
