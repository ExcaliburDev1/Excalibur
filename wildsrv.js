'use strict';
const G=require('./wild/gen.js');
const {T,ITEMS,RECIPES,NODES,MOBS,MOBCH,VEH,CROPS,TRADES,SIZES,PIECES,TIERS}=G;
const INV=33,ARM=30,TICK=50,VIEW=1300,REACH=125,TC_R=10;
const LOOT={
  b:[['scrap',2,6,1],['metal',5,15,.4],['cloth',3,8,.3],['pammo',2,6,.15],['fuel',2,6,.2],['rope',1,1,.08],['tarp',1,1,.05],['gears',1,1,.06],['springs',1,1,.04],['pipes',1,1,.06],['sewkit',1,1,.05],['choc',1,1,.06],['beans',1,1,.05],['bandage',1,2,.1],['seed_corn',1,2,.05],['seed_pumpkin',1,2,.04],['water',1,1,.08],['crude',1,3,.12]],
  c:[['scrap',8,20,1],['metal',20,50,.6],['cloth',5,15,.5],['gunpowder',10,30,.25],['pammo',5,12,.3],['arrow',6,14,.35],['shells',3,8,.2],['bandage',1,3,.4],['syringe',1,1,.15],['gears',1,2,.2],['rope',1,2,.25],['springs',1,1,.15],['pipes',1,2,.2],['tarp',1,1,.15],['sewkit',1,1,.15],['techtrash',1,1,.08],['beans',1,2,.2],['choc',1,2,.15],['water',1,2,.2],['fuel',5,15,.3],['hatchet',1,1,.08],['pick',1,1,.08],['machete',1,1,.05],['bow',1,1,.07],['pipe',1,1,.05],['revolver',1,1,.03],['db',1,1,.02],['canhelm',1,1,.05],['hood',1,1,.08],['shirt',1,1,.08],['pants',1,1,.08],['seed_corn',1,3,.08],['seed_berry',1,3,.08],['rod',1,1,.05],['torch',1,1,.1]],
  r:[['scrap',25,50,1],['metal',60,120,.6],['hqm',3,8,.4],['gunpowder',30,80,.4],['rammo',8,20,.3],['pammo',10,20,.4],['shells',6,12,.3],['gears',1,3,.4],['springs',1,3,.35],['pipes',1,3,.35],['techtrash',1,2,.3],['smgbody',1,1,.12],['riflebody',1,1,.06],['medkit',1,1,.15],['syringe',1,2,.3],['sap',1,1,.08],['shotgun',1,1,.07],['smg',1,1,.06],['mace',1,1,.07],['longsword',1,1,.05],['saxe',1,1,.06],['facemask',1,1,.06],['metalplate',1,1,.05],['signvest',1,1,.08],['kilt',1,1,.08],['grenade',2,4,.15],['satchel',1,1,.06],['mine',1,2,.05],['energy',1,1,.1],['jackhammer',1,1,.03]],
  L:[['scrap',80,200,1],['hqm',20,40,.7],['riflebody',1,1,.35],['ar',1,1,.18],['bolt',1,1,.12],['lmg',1,1,.08],['launcher',1,1,.06],['rocket',1,3,.2],['c4',1,2,.12],['rammo',30,60,.5],['medkit',1,2,.4],['metalplate',1,1,.25],['facemask',1,1,.25],['heavylegs',1,1,.2],['techtrash',2,5,.5],['turret',1,1,.05],['energy',1,2,.2],['copter',1,1,.01]],
  ec:[['scrap',10,25,1],['magmawood',20,50,.5],['ember_ore',10,30,.5],['obsidian',10,30,.4],['petals',3,8,.3],['ghostcap',2,4,.3],['sulcrystal',4,10,.3],['firepot',1,1,.25],['ember',2,6,.3]],
  er:[['scrap',30,70,1],['ember',8,20,.6],['soul',1,3,.4],['core',1,1,.15],['obsidian',40,90,.5],['ecell',4,8,.3],['eround',10,20,.3],['embercloak',1,1,.05],['flamebow',1,1,.05],['emberblade',1,1,.05],['firepot',1,2,.4],['seed_ember',1,2,.2]],
  vc:[['scrap',15,35,1],['voidstone',30,80,.6],['voidshard',3,10,.6],['chorus',2,5,.5],['pearl',1,2,.25],['firepot',1,1,.2],['medkit',1,1,.2],['bridge',4,12,.4]],
  vr:[['scrap',40,90,1],['voidshard',10,25,.8],['voidbar',4,10,.5],['pearl',2,4,.5],['vcell',2,6,.3],['vhelm',1,1,.08],['vlegs',1,1,.08],['vblade',1,1,.05],['vbow',1,1,.05],['scale',1,2,.15]],
  vL:[['scrap',200,400,1],['wings',1,1,.35],['voidbar',15,30,.8],['scale',2,5,.6],['rift',1,1,.12],['vplate',1,1,.2],['dhelm',1,1,.08],['pearl',4,8,.6]],
  eL:[['scrap',150,300,1],['core',2,4,.8],['soul',4,8,.8],['inferno',1,1,.15],['magma',1,1,.15],['glaive',1,1,.12],['obplate',1,1,.2],['obhelm',1,1,.2],['embercrown',1,1,.15],['emberbomb',1,2,.2]]
};
const DROPS={chicken:[['meat',1,1,1],['bone',1,3,1],['fat',1,2,.5]],boar:[['meat',4,6,1],['fat',4,7,1],['leather',3,5,1],['bone',4,7,1]],wolf:[['meat',2,4,1],['leather',2,4,1],['bone',3,6,1],['fat',1,3,1]],
  deer:[['meat',5,7,1],['leather',4,6,1],['bone',4,7,1],['fat',2,4,1]],bear:[['meat',10,14,1],['fat',10,14,1],['leather',7,10,1],['bone',10,14,1]],
  zombie:[['cloth',2,5,.7],['bone',3,6,.6],['scrap',2,6,.5],['bandage',1,1,.1],['seed_corn',1,1,.05]],
  outsider:[['scrap',5,12,1],['arrow',4,10,.5],['pammo',3,8,.25],['cloth',4,10,.5],['machete',1,1,.05],['bow',1,1,.06],['bandage',1,2,.3]],
  soldier:[['scrap',8,20,1],['pammo',6,14,.45],['rammo',4,10,.25],['syringe',1,1,.2],['medkit',1,1,.04],['smgbody',1,1,.03],['canhelm',1,1,.05],['metal',20,40,.3]],
  heavy:[['scrap',20,40,1],['rammo',10,24,.7],['riflebody',1,1,.08],['metalplate',1,1,.05],['heavylegs',1,1,.05],['medkit',1,1,.15]],
  sniper:[['scrap',15,30,1],['rammo',5,12,.8],['bolt',1,1,.04],['riflebody',1,1,.06],['syringe',1,2,.3]],
  turret:[['techtrash',1,2,1],['gears',1,3,.8],['scrap',10,25,1],['rocket',1,1,.1]],
  imp:[['petals',1,3,.6],['scrap',4,10,1],['sulcrystal',2,5,.3],['ember_ore',3,8,.3]],wraith:[['soul',1,2,.7],['scrap',6,14,1],['obsidian',5,12,.3]],
  golem:[['core',2,3,1],['ember',10,20,1],['soul',3,5,1],['obsidian',50,100,1],['scrap',60,120,1]],crawler:[['bone',3,6,1],['emberfruit',1,1,.2],['scrap',3,8,.6],['fat',2,4,.5]],
  hound:[['leather',2,4,1],['bone',3,5,1],['fat',2,4,.8],['meat',2,3,1]],
  dragon:[['scale',12,18,1],['egg',1,1,1],['voidbar',30,50,1],['scrap',600,900,1],['wings',1,1,.5]],crystal:[['voidshard',3,6,1]],walker:[['pearl',1,2,.7],['voidshard',2,5,.6],['scrap',8,16,1]],
  watcher:[['voidshard',3,8,1],['scrap',10,20,1],['voidbar',1,3,.3]],sentinel:[['voidbar',3,8,.8],['scrap',25,50,1],['vcell',1,3,.3],['pearl',1,2,.3]],phantom:[['voidshard',1,4,.8],['cloth',4,10,.5],['scrap',5,12,1]],
  warden:[['ekey',1,1,1],['core',4,6,1],['soul',10,16,1],['scrap',400,700,1],['obplate',1,1,.4],['inferno',1,1,.3]],iguard:[['scrap',15,30,1],['eround',6,14,.5],['ember',3,8,.5],['firepot',1,1,.2]],warlock:[['soul',1,2,.6],['eround',5,10,.4],['scrap',15,30,1],['flamebow',1,1,.03],['firepot',1,1,.3]]};
const KITS={none:[],basic:[['rock',1],['torch',1],['bandage',1]],tools:[['rock',1],['torch',1],['hatchet',1],['pick',1],['bow',1],['arrow',20],['bandage',3],['cooked',5]],
  pvp:[['revolver',1],['pammo',40],['machete',1],['bandage',4],['syringe',3],['hood',1],['shirt',1],['pants',1]],
  builder:[['hatchet',1],['pick',1],['wood',2000],['stone',1000],['tc',1],['bench1',1],['wall',10],['door',2],['fire',1]]};
const PROJ={arrow:900,bullet:1700,snipe:3200,mrocket:650,fireball:720,tbullet:1900,vbreath:760,orb:520,vbolt:1500};
const DEF={name:'Island',desc:'',privacy:'public',max:40,pvp:true,gather:1,craft:1,loot:1,mobs:1,mobCount:1,animals:1,day:960,hunger:1,keepInv:false,kit:'basic',portal:1000,portal2:2500,size:'huge',build:true,creative:false,motd:'',buildLimit:4000};
const NUM={max:[2,80],gather:[.25,10],craft:[.25,10],loot:[.25,5],mobs:[.25,3],mobCount:[0,3],animals:[0,3],day:[120,3600],hunger:[0,3],portal:[0,5000],portal2:[0,10000],buildLimit:[100,8000]};
const rnd=Math.random,now=()=>Date.now(),clampN=(v,a,b,d)=>{v=+v;return Number.isFinite(v)?Math.max(a,Math.min(b,v)):d};
function cleanSet(o,base,staff,clean){o=o&&typeof o==='object'?o:{};const s=Object.assign({},DEF,base||{});
  if(o.name!=null)s.name=clean(o.name,32)||'Island';if(o.desc!=null)s.desc=clean(o.desc,120);if(o.motd!=null)s.motd=clean(o.motd,140);
  if(['public','friends','invite'].includes(o.privacy))s.privacy=o.privacy;if(s.privacy==='public'&&!staff)s.privacy='friends';
  for(const k in NUM)if(o[k]!=null)s[k]=clampN(o[k],NUM[k][0],NUM[k][1],s[k]);s.max=Math.round(s.max);s.day=Math.round(s.day);s.portal=Math.round(s.portal);s.portal2=Math.round(s.portal2);s.buildLimit=Math.round(s.buildLimit);
  for(const k of['pvp','keepInv','build','creative'])if(o[k]!=null)s[k]=!!o[k];
  if(KITS[o.kit])s.kit=o.kit;if(SIZES[o.size])s.size=o.size;return s}

module.exports=function(X){
  const {db,touch,clean,BAD,staffOf}=X;
  let root=db.wild;if(!root||root.v!==2){root=db.wild={v:2,worlds:{}}}
  if(!root.worlds||typeof root.worlds!=='object')root.worlds={};root.worlds=Object.assign(Object.create(null),root.worlds);
  const code6=()=>Math.random().toString(36).slice(2,8).toUpperCase().padEnd(6,'X');
  function newRec(id,owner,ownerName,official,set){return{id,owner,ownerName,official,set,seed:(rnd()*1e9)|0,created:now(),seen:now(),st:[],pl:{},veh:[],bans:[],admins:[],invite:[],code:code6(),toff:0}}
  if(!root.worlds.main)root.worlds.main=newRec('main','','Excalibur',true,cleanSet({name:'Main Island',desc:'The official island. Everyone plays here.',privacy:'public',max:60},null,true,clean));
  for(const id in root.worlds){const w=root.worlds[id];if(!w||!w.set){delete root.worlds[id];continue}if(!w.official&&now()-(w.seen||0)>45*864e5)delete root.worlds[id];
    for(const k of['bans','admins','invite','st','veh'])if(!Array.isArray(w[k]))w[k]=[];if(!w.pl||typeof w.pl!=='object')w.pl={};w.pl=Object.assign(Object.create(null),w.pl)}
  const live=new Map(),who=new Map();
  const staffy=a=>!!(a&&staffOf(a));
  const friendsOf=k=>{const a=db.accounts&&db.accounts[k];if(!a||!a.friends)return[];return Object.keys(a.friends).filter(f=>a.friends[f]==='friend')};

  function makeInst(rec){
    const I={rec,id:rec.id,P:new Map(),dims:[],dirty:false,empty:now()};
    const set=()=>rec.set;
    const N0=SIZES[rec.set.size]||1280,NS=[N0,Math.round(N0*.6/16)*16,Math.round(N0*.8/16)*16];
    let eid=1;
    function makeDim(d,N){
      const g=G.World(rec.seed,d,N);
      const D={d,g,N,S:new Map(),grid:new Map(),nodeSt:new Map(),ents:new Map(),mobs:new Map(),shots:new Map(),veh:new Map(),fires:[],slots:[],spawnPts:g.spawnPoints(),fort:{state:'sealed',t:0},act:new Set()};
      for(const m of g.mons)for(const sp of m.sp){if(sp.c[0]==='v'||sp.c==='P'||sp.c==='Q'||sp.c==='t')continue;D.slots.push({c:sp.c,x:sp.tx*T+T/2,y:sp.ty*T+T/2,mon:m,ref:null,at:0})}
      if(!d)for(const[x,y]of g.roads)D.slots.push({c:'b',x:x*T+T/2,y:y*T+T/2,mon:null,ref:null,at:0});
      D.fortMon=g.mons.find(m=>m.type==='fortress')||null;D.portalMon=g.mons.find(m=>m.type==='portal')||null;
      const idx=(tx,ty)=>ty*N+tx;D.idx=idx;
      D.nodeAt=(tx,ty)=>{if(tx<0||ty<0||tx>=N||ty>=N)return null;const n=g.nodes[idx(tx,ty)];if(!n)return null;const st=D.nodeSt.get(n.id);return st&&st.dead?null:n};
      D.stSolid=(tx,ty)=>{const s=D.grid.get(idx(tx,ty));return!!(s&&ITEMS[s.k].solid&&!(ITEMS[s.k].door&&s.open))};
      D.pSolid=(tx,ty)=>{if(tx<0||ty<0||tx>=N||ty>=N)return true;if(d===1&&g.tiles[idx(tx,ty)]===0)return true;return g.blocks(tx,ty)||D.stSolid(tx,ty)};
      D.floorAt=(tx,ty)=>{const s=D.grid.get(idx(tx,ty));return!!(s&&(s.k==='floor'||s.k==='sfloor'||s.k==='bridge'||s.k==='p_floor'||s.k==='rug'))};
      if(d===2){D.pSolid=(tx,ty)=>{if(tx<0||ty<0||tx>=N||ty>=N)return true;if(g.tiles[idx(tx,ty)]===0&&!D.floorAt(tx,ty))return true;return g.blocks(tx,ty)||D.stSolid(tx,ty)}}
      D.wSolid=(tx,ty)=>{if(tx<0||ty<0||tx>=N||ty>=N)return true;return g.blocks(tx,ty)||D.stSolid(tx,ty)};
      D.stBlock=(tx,ty)=>{const s=D.grid.get(idx(tx,ty));if(!s)return false;const it=ITEMS[s.k];return!!(it.solid&&!it.shoot&&!(it.door&&s.open))};
      D.mSolid=(tx,ty)=>D.pSolid(tx,ty)||g.tile(tx,ty)<2;
      D.fSolid=(tx,ty)=>{if(tx<0||ty<0||tx>=N||ty>=N)return true;return g.blocks(tx,ty)||D.stSolid(tx,ty)};
      D.fortMon=g.mons.find(m=>m.type==='fortress'||m.type==='efort')||null;D.lockMons=g.mons.filter(m=>m.lock);D.dragonSlot=D.slots.find(s=>s.c==='D')||null;
      D.zs=[];D.xs=[];for(const[i,pr]of g.props){if(pr==='Z')D.zs.push([i%N,Math.floor(i/N)]);if(pr==='X')D.xs.push([i%N,Math.floor(i/N)])}
      for(const r of rec.st){if(!r||!ITEMS[r.k]||(r.d|0)!==d)continue;const s={id:r.id,k:r.k,d,tx:r.tx|0,ty:r.ty|0,g:r.g|0,hp:+r.hp||1,o:String(r.o||''),open:0,items:Array.isArray(r.items)?r.items:null,auth:Array.isArray(r.auth)?r.auth:null,crop:r.crop||null};
        if(D.grid.has(idx(s.tx,s.ty)))continue;D.S.set(s.id,s);D.grid.set(idx(s.tx,s.ty),s);if(isActive(s))D.act.add(s.id)}
      for(const v of rec.veh||[]){if((v.d|0)!==d||!VEH[v.k])continue;D.veh.set(eid,{id:eid++,k:v.k,x:+v.x,y:+v.y,vx:0,vy:0,ang:+v.ang||0,hp:+v.hp||VEH[v.k].hp,o:v.o||'',drv:null,burn:0})}
      return D}
    const DM=d=>{d=d|0;if(d<0||d>2)d=0;if(!I.dims[d])I.dims[d]=makeDim(d,NS[d]);return I.dims[d]};
    const allD=()=>I.dims.filter(Boolean);
    const maxHp=s=>s.k.startsWith('p_')?Math.round(TIERS[s.g||0][2]*ITEMS[s.k].pf):ITEMS[s.k].hp;
    const matOf=s=>s.k.startsWith('p_')?(s.g||0):ITEMS[s.k].mat;
    const sRec=s=>[s.id,s.k,s.tx,s.ty,Math.round(s.hp/maxHp(s)*100),s.open?1:0,s.crop?s.crop.id+'|'+s.crop.at:'',s.g||0];
    function isActive(s){const it=ITEMS[s.k];return!!(it.turret||it.strap||it.mine||it.harm||it.planter||it.flame||it.sam)}
    let sid=1;for(const r of rec.st)if(r&&r.id>=sid)sid=r.id+1;
    DM(0);

    const emptyInv=n=>new Array(n||INV).fill(null);
    function cleanInv(a){const out=emptyInv();if(!Array.isArray(a))return out;for(let i=0;i<INV;i++){const s=a[i];if(Array.isArray(s)&&ITEMS[s[0]]&&s[1]>0)out[i]=[s[0],Math.min(ITEMS[s[0]].st,s[1]|0)]}return out}
    const count=(inv,id)=>{let n=0;for(const s of inv)if(s&&s[0]===id)n+=s[1];return n};
    function take(inv,id,n){if(count(inv,id)<n)return false;for(let i=inv.length-1;i>=0&&n>0;i--){const s=inv[i];if(s&&s[0]===id){const k=Math.min(n,s[1]);s[1]-=k;n-=k;if(!s[1])inv[i]=null}}return true}
    function give(inv,id,n,lim){const st=ITEMS[id].st,L=lim||inv.length;for(let i=0;i<L&&n>0;i++){const s=inv[i];if(s&&s[0]===id&&s[1]<st){const k=Math.min(n,st-s[1]);s[1]+=k;n-=k}}
      for(let i=0;i<L&&n>0;i++)if(!inv[i]){const k=Math.min(n,st);inv[i]=[id,k];n-=k}return n}
    function giveP(p,id,n){if(!ITEMS[id]||n<=0)return;const left=give(p.inv,id,n,ARM);p.invD=true;if(left>0)dropAt(DM(p.dim),p.x,p.y,[[id,left]])}
    function roll(table,mul){const out=[];for(const[id,a,b,ch]of table||[]){if(rnd()<ch){const n=Math.max(1,Math.round((a+rnd()*(b-a))*(ITEMS[id].st>1?mul:1)));out.push([id,Math.min(n,ITEMS[id].st)])}}return out}
    function dropAt(D,x,y,items,k,ttl){const e={id:eid++,k:k||1,x,y,items:emptyInv(k===2?INV:k>=3&&k<=5?12:8),exp:now()+(ttl||300e3)};let i=0;for(const it of items){if(it&&i<e.items.length)e.items[i++]=[it[0],it[1]]}if(!i)return null;D.ents.set(e.id,e);return e}

    const sendAll=(o,pred)=>{for(const p of I.P.values())if(!pred||pred(p))p.c.send(o)};
    const sendDim=(D,o)=>sendAll(o,p=>p.dim===D.d);
    const sendNear=(D,x,y,o,r)=>sendAll(o,p=>p.dim===D.d&&(p.x-x)**2+(p.y-y)**2<(r||VIEW)**2);
    const fx=(D,k,x,y,extra)=>sendNear(D,x,y,Object.assign({t:'wd.fx',k,x:Math.round(x),y:Math.round(y)},extra||{}));
    const near=(a,b,r)=>(a.x-b.x)**2+(a.y-b.y)**2<r*r;
    const tileOf=v=>Math.floor(v/T);
    const msgP=(p,text)=>p.c.send({t:'wd.msg',text});

    function canBuild(D,p,tx,ty){if(p.admin&&p.god)return true;for(const s of D.S.values()){if(s.k!=='tc')continue;if(Math.abs(s.tx-tx)<=TC_R&&Math.abs(s.ty-ty)<=TC_R&&!(s.auth||[]).includes(p.key))return false}return true}
    function authed(D,key,tx,ty,owner){let any=false;for(const t of D.S.values()){if(t.k!=='tc')continue;if(Math.abs(t.tx-tx)<=TC_R&&Math.abs(t.ty-ty)<=TC_R){any=true;if((t.auth||[]).includes(key))return true}}return!any&&owner===key}

    function armor(p){let def=0,fire=0;for(let i=ARM;i<INV;i++){const s=p.inv[i];if(s){const it=ITEMS[s[0]];def+=it.def||0;fire+=it.fire||0}}if(p.fireUntil>now())fire+=.7;return[Math.min(.8,def),Math.min(1,fire)]}
    function savePl(p){if(!p.acct)return;rec.pl[p.key]={x:Math.round(p.x),y:Math.round(p.y),dim:p.dim,hp:p.hp,food:p.food,water:p.water,inv:p.inv,look:p.look,dead:p.dead?1:0,un:p.unlocked?1:0,un2:p.unlocked2?1:0,lk:p.lk&&p.lk.on?p.lk.m.id:undefined,seen:now()};I.dirty=true}
    function persist(){const st=rec.st.filter(r=>r&&!I.dims[r.d|0]);for(const D of allD())for(const s of D.S.values())st.push({id:s.id,k:s.k,d:D.d,tx:s.tx,ty:s.ty,g:s.g||undefined,hp:Math.round(s.hp),o:s.o,items:s.items||undefined,auth:s.auth||undefined,crop:s.crop||undefined});
      rec.st=st;const vs=(rec.veh||[]).filter(v=>!I.dims[v.d|0]);for(const D of allD())for(const v of D.veh.values())vs.push({k:v.k,d:D.d,x:Math.round(v.x),y:Math.round(v.y),ang:+(v.ang||0).toFixed(2),hp:Math.round(v.hp),o:v.o});rec.veh=vs;
      for(const p of I.P.values())savePl(p);rec.seen=now();touch();I.dirty=false}
    I.persist=persist;

    function spawnPos(D){for(let i=0;i<60;i++){const sp=D.spawnPts[(rnd()*D.spawnPts.length)|0];if(!sp)break;if(!D.grid.has(D.idx(sp[0],sp[1]))&&!D.pSolid(sp[0],sp[1]))return[sp[0]*T+T/2,sp[1]*T+T/2]}return[D.N*T/2,D.N*T/2]}
    function fresh(p){const D=DM(0);p.dim=0;const[x,y]=spawnPos(D);p.x=x;p.y=y;p.hp=100;p.food=70;p.water=70;p.dead=false;p.inv=emptyInv();let i=0;for(const[id,n]of KITS[set().kit]||[])if(ITEMS[id])p.inv[i++]=[id,n];p.invD=true}

    function initFor(p){const D=DM(p.dim);const mine=[];for(const s of D.S.values())if(s.o===p.key&&(s.k==='tc'||s.k==='bag'||s.k==='bed'))mine.push(s.id);
      return{dim:D.d,seed:rec.seed,N:D.N,now:now(),toff:rec.toff||0,st:[...D.S.values()].map(sRec),dead:[...D.nodeSt.entries()].filter(e=>e[1].dead).map(e=>e[0]),x:p.x,y:p.y,inv:p.inv,look:p.look,mine,fort:D.fort.state,fsecs:Math.max(0,Math.ceil((D.fort.t-now())/1000)),vopen:D.d===2?voidOpen(D):undefined,lock:p.lk&&p.lk.on?lockRect(p.lk.m):null}}
    function voidOpen(D){const s=D.dragonSlot;return!!(s&&!s.ref&&s.at>now())}
    function lockRect(m){return[(m.x+1)*T+20,(m.y+1)*T+20,(m.x+m.w-1)*T-20,(m.y+m.h-1)*T-20]}
    function unlock(p,why){if(!p.lk)return;const was=p.lk.on;p.lk=null;if(was){p.c.send({t:'wd.lock',r:null});if(why)msgP(p,why)}}
    function join(c,p){
      const sv=p.acct&&rec.pl[p.key];
      if(sv&&!sv.dead){p.dim=[0,1,2].includes(sv.dim)?sv.dim:0;p.unlocked2=!!sv.un2;p.x=+sv.x||0;p.y=+sv.y||0;p.hp=Math.max(10,Math.min(100,+sv.hp||100));p.food=Math.max(20,+sv.food||50);p.water=Math.max(20,+sv.water||50);p.inv=cleanInv(sv.inv);p.unlocked=!!sv.un;
        const D=DM(p.dim);if(D.pSolid(tileOf(p.x),tileOf(p.y))){const[x,y]=spawnPos(D);p.x=x;p.y=y}
        if(sv.lk!=null){const m=D.g.mons[sv.lk];if(m&&m.lock&&D.g.monAt(tileOf(p.x),tileOf(p.y))===m)p.lk={m,t0:0,on:true}}}
      else{fresh(p);if(sv){p.unlocked=!!sv.un;p.unlocked2=!!sv.un2}}
      I.P.set(c.id,p);I.empty=0;
      c.send(Object.assign({t:'wd.init',me:p.id,world:{id:rec.id,name:set().name,motd:set().motd,pvp:set().pvp,day:set().day,portal:set().portal,creative:set().creative,admin:p.admin,official:!!rec.official,code:p.admin?rec.code:undefined}},initFor(p)));
      p.invD=false;sendAll({t:'wd.chat',sys:1,text:p.name+' washed up on the island.'},q=>q!==p);
      if(set().motd)setTimeout(()=>c.send({t:'wd.chat',sys:1,text:set().motd}),400)}
    function leave(c,silent){const p=I.P.get(c.id);if(!p)return;if(p.veh)dismount(p);savePl(p);I.P.delete(c.id);I.dirty=true;if(!I.P.size)I.empty=now();if(!silent)sendAll({t:'wd.chat',sys:1,text:p.name+' left.'})}

    function toDim(p,d,x,y){const D=DM(d);if(p.veh)dismount(p);unlock(p);p.dim=d;p.open=null;p.seen=new Set();if(x==null){[x,y]=spawnPos(D)}p.x=x;p.y=y;p.c.send(Object.assign({t:'wd.dim'},initFor(p)));p.invD=true;savePl(p)}

    function bagOf(p){for(const D of allD())for(const s of D.S.values())if((s.k==='bag'||s.k==='bed')&&s.o===p.key)return s;return null}
    function die(p,by){if(p.dead)return;const D=DM(p.dim);if(p.veh)dismount(p);unlock(p);p.dead=true;p.hp=0;p.q=[];p.open=null;p.fishAt=0;
      if(!set().keepInv){const items=p.inv.filter(Boolean);if(items.length)dropAt(D,p.x,p.y,items,2,900e3);p.inv=emptyInv()}p.invD=true;
      sendAll({t:'wd.kill',a:by||'',v:p.name});fx(D,'die',p.x,p.y);
      const bag=bagOf(p);p.c.send({t:'wd.dead',by:by||'',bag:!!bag,wait:Math.max(0,Math.ceil((p.bagT-now())/1000))});savePl(p)}
    function respawn(p,m){if(!p.dead)return;const bag=bagOf(p),un=p.unlocked,un2=p.unlocked2;const inv=set().keepInv?p.inv:null;fresh(p);if(inv)p.inv=inv;p.unlocked=un;p.unlocked2=un2;
      if(m.bag&&bag&&now()>=p.bagT){const d=allD().find(D=>D.S.get(bag.id)===bag);p.dim=d.d;p.x=bag.tx*T+T/2;p.y=bag.ty*T+T/2+2;p.bagT=now()+ITEMS[bag.k].spawn*1000}
      p.seen=new Set();p.c.send(Object.assign({t:'wd.dim'},initFor(p)));p.c.send({t:'wd.spawned',x:p.x,y:p.y});savePl(p)}

    function pvpOk(D,a,b){if(!set().pvp)return false;if(D.g.safeAt(a.x,a.y)||D.g.safeAt(b.x,b.y))return false;return true}
    function hurt(p,dmg,by,kind){if(p.dead||dmg<=0||p.god)return;const[def,fire]=armor(p);dmg*=kind==='fire'?(1-fire):(1-def);if(dmg<=0)return;p.hp=Math.max(0,p.hp-dmg);p.hurtT=now();p.c.send({t:'wd.hurt',n:Math.round(dmg)});if(p.hp<=0)die(p,by)}
    function hitPlayer(D,att,q,dmg){if(att&&att!==q&&!pvpOk(D,att,q))return false;hurt(q,dmg,att?att.name:'');fx(D,'blood',q.x,q.y);return true}

    function killMob(D,m,by){D.mobs.delete(m.id);const M=MOBS[m.k];if(m.slot){m.slot.ref=null;m.slot.at=now()+(M.boss?(m.k===30?90*60e3:45*60e3):m.k===31?1e15:m.slot.mon?(m.slot.mon.tier>=3?600e3:m.slot.mon.tier===2?420e3:300e3):300e3)}
      if(m.k===30){sendAll({t:'wd.chat',sys:1,text:(by&&by.name?by.name+' and their friends':'Someone')+' slew the Void Dragon! The gateway in the middle of the island is open.'});sendDim(D,{t:'wd.void',open:true});for(const q of I.P.values())if(q.dim===D.d&&q.lk)unlock(q,'The dragon is dead. You are free to leave.')}
      if(m.k===40)sendAll({t:'wd.chat',sys:1,text:(by&&by.name||'Someone')+' defeated the Fortress Warden. The heart of the Ember Fortress is exposed.'});
      const items=roll(DROPS[M.drop],set().loot);if(items.length)dropAt(D,m.x,m.y,items.slice(0,8),1,240e3);fx(D,M.an?'die_an':'die_m',m.x,m.y,{k:m.k});
      if(by&&by.c&&!M.an)msgP(by,'You took out a '+M.n.toLowerCase()+'.')}
    function hitMob(D,m,dmg,by){const M=MOBS[m.k];if(M.beh==='none')return;m.hp-=dmg*(1-(M.armor||0));m.hurt=now();fx(D,M.an?'blood_an':'hit_m',m.x,m.y);
      if(m.hp<=0)return killMob(D,m,by);
      if(by&&by.c){if(M.beh==='flee'||(M.beh==='neutral'&&m.k===2&&m.hp<M.hp*.3)){m.st='flee';m.tgt=by;m.until=now()+5000}else if(!M.stat){m.st='chase';m.tgt=by;m.until=now()+15000}else{m.tgt=by;m.until=now()+15000}}}
    function hitStruct(D,s,dmg,by,boom){const it=ITEMS[s.k],mt=matOf(s);const mul=boom?[1.2,1,.8,.6,.45,.35][mt]:[1.5,1,.15,.08,.04,.03][mt];s.hp-=dmg*mul;fx(D,'struct',s.tx*T+T/2,s.ty*T+T/2,{m:mt});
      if(s.hp<=0){D.S.delete(s.id);D.act.delete(s.id);D.grid.delete(D.idx(s.tx,s.ty));if(s.items&&s.items.some(Boolean))dropAt(D,s.tx*T+T/2,s.ty*T+T/2,s.items.filter(Boolean),2,600e3);sendDim(D,{t:'wd.st',del:[s.id]});fx(D,'break',s.tx*T+T/2,s.ty*T+T/2,{m:mt})}
      else sendNear(D,s.tx*T+T/2,s.ty*T+T/2,{t:'wd.st',up:[sRec(s)]},1800);I.dirty=true}
    function hitVeh(D,v,dmg){v.hp-=dmg;fx(D,'struct',v.x,v.y,{m:3});if(v.hp<=0){D.veh.delete(v.id);fx(D,'boom',v.x,v.y,{r:90});for(const p of I.P.values())if(p.veh===v.id){p.veh=null;p.c.send({t:'wd.mount',id:0});hurt(p,25,'')}}}
    function gather(D,p,n,it){const ND=NODES[n.k];const st=D.nodeSt.get(n.id)||{left:ND.amt,dead:0};const g=(it.g&&it.g[ND.cls])||0;
      fx(D,'gather',n.x,n.y,{n:ND.cls,k:n.k});if(!g)return;const amt=Math.min(st.left,Math.max(1,Math.round(g*set().gather)));st.left-=amt;
      for(const[id,share]of ND.give)giveP(p,id,Math.max(1,Math.round(amt*share)));for(const[id,ch,k]of ND.extra||[])if(rnd()<ch)giveP(p,id,k);
      if(st.left<=0){st.dead=now()+ND.resp*1000;sendDim(D,{t:'wd.nd',d:[n.id]})}D.nodeSt.set(n.id,st)}

    function explode(D,x,y,boom,by,src){const[pd,sd,r]=boom;fx(D,'boom',x,y,{r});
      for(const st of[...D.S.values()]){const cx=st.tx*T+T/2,cy=st.ty*T+T/2,d=Math.hypot(cx-x,cy-y);if(d<r+T*.5)hitStruct(D,st,sd*Math.max(.25,1-d/(r+T)),by,true)}
      for(const p of I.P.values())if(p.dim===D.d&&!p.dead){const d=Math.hypot(p.x-x,p.y-y);if(d<r){if(by&&by.c&&by!==p&&!pvpOk(D,by,p))continue;hurt(p,pd*(1-d/r),by?by.name||'':'')}}
      if(src!=='mob')for(const m of[...D.mobs.values()]){const d=Math.hypot(m.x-x,m.y-y);if(d<r)hitMob(D,m,pd*1.6*(1-d/r),by&&by.c?by:null)}
      for(const v of[...D.veh.values()]){const d=Math.hypot(v.x-x,v.y-y);if(d<r)hitVeh(D,v,sd*.5*(1-d/r))}
      for(const e of[...D.ents.values()])if(e.k===7&&Math.hypot(e.x-x,e.y-y)<r)breakBarrel(D,e)}
    function breakBarrel(D,e){D.ents.delete(e.id);if(e.slot){e.slot.ref=null;e.slot.at=now()+300e3}const items=roll(LOOT.b,set().loot);dropAt(D,e.x,e.y,items.length?items:[['scrap',3]],1,240e3);fx(D,'break',e.x,e.y,{m:3})}

    function shoot(D,o){D.shots.set(eid,Object.assign({id:eid++},o))}
    function attack(p){const D=DM(p.dim),slot=p.inv[p.sel],id=slot?slot[0]:null,it=id?ITEMS[id]:null;const t=now();
      if(!it){p.cd=t+500;return}
      if(it.k==='gun'){const am=G.gunAmmo(it,a=>count(p.inv,a))||(set().creative?it.ammo[it.ammo.length-1]:null);if(!am){msgP(p,'You need '+(it.ammo||[]).map(a=>ITEMS[a].n.toLowerCase()).join(' or ')+'.');p.cd=t+800;return}
        if(!set().creative)take(p.inv,am,1);p.invD=true;p.cd=t+it.cd*1000;const A=ITEMS[am];
        for(let i=0;i<it.pel;i++){const a=p.aim+(rnd()-.5)*2*(it.spread||0),sp=it.spd*(A.fast||1);
          shoot(D,{k:A.boom?(am==='ecell'?'fireball':'rocket'):(am==='arrow'||am==='farrow')?'arrow':'bullet',x:p.x+Math.cos(p.aim)*26,y:p.y-14+Math.sin(p.aim)*26,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,left:it.range,by:p,src:'p',dmg:(it.dmg+(A.bonus||0))*((it.burn||A.burn)?1.2:1),boom:A.boom||null})}
        fx(D,'shot',p.x,p.y,{w:id});return}
      if(it.k==='throw'){if(!set().creative)take(p.inv,id,1);p.invD=true;p.cd=t+it.cd*1000;shoot(D,{k:id,x:p.x,y:p.y-10,vx:Math.cos(p.aim)*it.spd,vy:Math.sin(p.aim)*it.spd,left:it.range,by:p,src:'p',fuse:t+it.fuse*1000,boom:it.boom||null,fire:it.fire,pearl:it.pearl});return}
      if(it.k==='hammer'){p.cd=t+500;p.swing=t;const hx=p.x+Math.cos(p.aim)*48,hy=p.y-10+Math.sin(p.aim)*48;const st=D.grid.get(D.idx(tileOf(hx),tileOf(hy+10)))||D.grid.get(D.idx(tileOf(hx),tileOf(hy)));if(!st)return;return hammer(D,p,st)}
      if(it.k==='plan'){p.cd=t+300;return}
      if(it.k==='food'||it.k==='med'){p.cd=t+700;return use(p,p.sel)}
      if(it.k==='rod'){p.cd=t+600;if(p.fishAt)return;const tx=tileOf(p.x+Math.cos(p.aim)*96),ty=tileOf(p.y+Math.sin(p.aim)*96);if(D.d===1){msgP(p,'Your line would burn in the lava.');return}
        if(D.g.tile(tx,ty)>=2){msgP(p,'Cast into water.');return}p.fishAt=t+2500+rnd()*4500;p.fishPos=[p.x,p.y];return}
      if(it.k!=='tool'&&it.k!=='melee'){p.cd=t+400;return}
      p.cd=t+it.cd*1000;p.swing=t;
      const reach=it.reach||66,hx=p.x+Math.cos(p.aim)*reach*.72,hy=p.y-10+Math.sin(p.aim)*reach*.72,R=34,dmg=it.dmg*(it.burn?1.2:1);
      for(const q of I.P.values()){if(q===p||q.dead||q.dim!==p.dim)continue;if((q.x-hx)**2+(q.y-14-hy)**2<(R+18)**2){hitPlayer(D,p,q,dmg);return}}
      for(const m of D.mobs.values()){const M=MOBS[m.k];if((m.x-hx)**2+(m.y-(M.hum?14:0)-hy)**2<(R+M.r)**2){hitMob(D,m,dmg,p);return}}
      for(const v of D.veh.values()){if(v.drv===p)continue;if((v.x-hx)**2+(v.y-hy)**2<(R+VEH[v.k].r)**2){hitVeh(D,v,(it.sd||2)*3);return}}
      for(const e of D.ents.values()){if(e.k===7&&(e.x-hx)**2+(e.y-hy)**2<(R+16)**2){e.hp=(e.hp||30)-dmg;fx(D,'struct',e.x,e.y,{m:3});if(e.hp<=0)breakBarrel(D,e);return}}
      const cx=tileOf(hx),cy=tileOf(hy);let best=null,bd=1e9;
      for(let ty=cy-1;ty<=cy+1;ty++)for(let tx=cx-1;tx<=cx+1;tx++){const n=D.nodeAt(tx,ty);if(!n||!n.r)continue;const d=(n.x-hx)**2+(n.y-hy)**2;if(d<bd&&d<(R+n.r)**2){bd=d;best=n}}
      if(best)return gather(D,p,best,it);
      const s=D.grid.get(D.idx(cx,cy));if(s)return hitStruct(D,s,it.sd||1,p);
      fx(D,'swish',hx,hy)}

    function hammer(D,p,st){if(!authed(D,p.key,st.tx,st.ty,st.o)&&!(p.admin&&p.god))return msgP(p,'You need to be on the tool cupboard here.');const mx=maxHp(st),pc=st.k.startsWith('p_');
      const pay=(cost,f)=>{if(set().creative)return true;const e=Object.entries(cost).map(([k,v])=>[k,Math.max(1,Math.ceil(v*f))]);if(!e.every(([k,v])=>count(p.inv,k)>=v)){msgP(p,'You need '+e.map(([k,v])=>v+' '+ITEMS[k].n.toLowerCase()).join(' and ')+'.');return false}for(const[k,v]of e)take(p.inv,k,v);p.invD=true;return true};
      if(st.hp<mx-1){if(!pay(pc?TIERS[st.g||0][1]:{wood:20},.2))return;st.hp=Math.min(mx,st.hp+mx*.25);fx(D,'build',st.tx*T+T/2,st.ty*T+T/2,{m:matOf(st)});sendNear(D,st.tx*T+T/2,st.ty*T+T/2,{t:'wd.st',up:[sRec(st)]},1800);I.dirty=true;return}
      if(!pc)return msgP(p,'Only building plan pieces can be upgraded. This one is at full health.');if((st.g||0)>=4)return msgP(p,'This is already armored.');
      const nt=TIERS[(st.g||0)+1];if(!pay(nt[1],1))return;st.g=(st.g||0)+1;st.hp=maxHp(st);fx(D,'build',st.tx*T+T/2,st.ty*T+T/2,{m:matOf(st)});sendDim(D,{t:'wd.st',up:[sRec(st)]});msgP(p,'Upgraded to '+nt[0].toLowerCase()+' '+ITEMS[st.k].n.toLowerCase()+'.');I.dirty=true}
    function randTp(D,p,r){for(let i=0;i<20;i++){const a=rnd()*6.28,d=60+rnd()*r,x=p.x+Math.cos(a)*d,y=p.y+Math.sin(a)*d;if(D.pSolid(tileOf(x),tileOf(y)))continue;if(p.lk&&p.lk.on){const R=lockRect(p.lk.m);if(x<R[0]||x>R[2]||y<R[1]||y>R[3])continue}p.x=x;p.y=y;p.c.send({t:'wd.tp',x,y});fx(D,'pearl',x,y);return}}
    function use(p,i){const s=p.inv[i];if(!s)return;const it=ITEMS[s[0]];if(it.k!=='food'&&it.k!=='med')return;
      if(it.k==='med'&&it.hp&&p.hp>=100)return;if(it.k==='food'&&p.food>=100&&!(it.water&&p.water<100))return;
      s[1]--;if(!s[1])p.inv[i]=null;p.invD=true;const D=DM(p.dim);
      if(it.food)p.food=Math.min(100,p.food+it.food);if(it.water)p.water=Math.min(100,p.water+it.water);if(it.hp)p.hp=Math.max(1,Math.min(100,p.hp+it.hp));
      if(it.fire)p.fireUntil=Math.max(now(),p.fireUntil||0)+it.fire*1000;if(it.speed)p.speedUntil=now()+it.speed*1000;fx(D,it.k==='med'?'heal':'eat',p.x,p.y);if(it.tp&&!p.veh)randTp(D,p,260)}

    const ETITLE={1:'Dropped items',2:'Bag',3:'Crate',4:'Military crate',5:'Elite crate'};
    function containerOf(p){const o=p.open;if(!o)return null;const D=DM(p.dim);if(o.s){const s=D.S.get(o.s);if(!s||!s.items)return null;if(!near(p,{x:s.tx*T+T/2,y:s.ty*T+T/2},REACH+50))return null;return{items:s.items,title:ITEMS[s.k].n,ref:s,D}}
      const e=D.ents.get(o.e);if(!e||!near(p,e,REACH+50))return null;return{items:e.items,title:ETITLE[e.k]||'Crate',ref:e,D}}
    function pushOpen(ref){for(const q of I.P.values()){const c=containerOf(q);if(c&&c.ref===ref)q.c.send({t:'wd.open',title:c.title,items:c.items})}}
    function closeIfEmpty(D,ref){if(D.ents.get(ref.id)===ref&&!ref.items.some(Boolean)){D.ents.delete(ref.id);if(ref.slot){ref.slot.ref=null;ref.slot.at=now()+({3:420e3,4:600e3,5:900e3}[ref.k]||420e3)}
      for(const q of I.P.values())if(q.open&&q.open.e===ref.id){q.open=null;q.c.send({t:'wd.close'})}}}

    function interact(p,m){if(p.dead)return;const D=DM(p.dim),t=now();
      if(m.k==='v'){const v=D.veh.get(+m.id);if(!v)return;if(p.veh===v.id)return dismount(p);if(p.veh||!near(p,v,REACH)||v.drv)return;p.veh=v.id;v.drv=p;p.open=null;p.fishAt=0;p.c.send({t:'wd.mount',id:v.id,k:v.k});return}
      if(p.veh)return dismount(p);
      if(m.k==='s'){const s=D.S.get(+m.id);if(!s||!near(p,{x:s.tx*T+T/2,y:s.ty*T+T/2},REACH))return;const it=ITEMS[s.k];
        if(it.door){if(!authed(D,p.key,s.tx,s.ty,s.o)&&!(p.admin&&p.god))return msgP(p,'This door is locked.');
          if(s.open){for(const q of I.P.values())if(q.dim===D.d&&tileOf(q.x)===s.tx&&tileOf(q.y)===s.ty)return;for(const a of D.mobs.values())if(tileOf(a.x)===s.tx&&tileOf(a.y)===s.ty)return}
          s.open=s.open?0:1;sendDim(D,{t:'wd.st',up:[sRec(s)]});fx(D,'door',s.tx*T+T/2,s.ty*T+T/2);return}
        if(s.k==='tc'){s.auth=s.auth||[];const i=s.auth.indexOf(p.key);if(i>=0){s.auth.splice(i,1);msgP(p,'You are no longer authorized on this cupboard.')}else{if(s.auth.length>=16)return msgP(p,'This cupboard is full.');s.auth.push(p.key);msgP(p,'Authorized. You can build and open doors here.')}I.dirty=true;return}
        if(it.slots){if((it.turret||it.strap)&&!authed(D,p.key,s.tx,s.ty,s.o))return msgP(p,'Only people on the cupboard can open this.');s.items=s.items||emptyInv(it.slots);p.open={s:s.id};p.c.send({t:'wd.open',title:it.n,items:s.items});return}
        if(it.planter){const sl=p.inv[p.sel];if(s.crop){const C=CROPS[s.crop.id];if(t<s.crop.at)return msgP(p,C.n+' is '+Math.max(0,Math.min(99,Math.floor((1-(s.crop.at-t)/(C.grow*1000/Math.max(.25,set().gather)))*100)))+'% grown.');
            for(const[id,n]of C.give){const k=id.startsWith('seed')?(rnd()<.6?n:0):Math.round(n*set().gather);if(k)giveP(p,id,k)}s.crop=null;s.ripeSent=0;sendDim(D,{t:'wd.st',up:[sRec(s)]});fx(D,'pick',s.tx*T+T/2,s.ty*T+T/2);I.dirty=true;return}
          if(sl&&ITEMS[sl[0]].k==='seed'){const C=CROPS[ITEMS[sl[0]].crop];const cropId=ITEMS[sl[0]].crop;sl[1]--;if(!sl[1])p.inv[p.sel]=null;p.invD=true;s.crop={id:cropId,at:t+C.grow*1000/Math.max(.25,set().gather)};s.ripeSent=0;sendDim(D,{t:'wd.st',up:[sRec(s)]});fx(D,'build',s.tx*T+T/2,s.ty*T+T/2);I.dirty=true;return}
          return msgP(p,'Hold seeds in your hand to plant.')}
        if(it.drink){if(t<p.drinkT)return;p.drinkT=t+800;p.water=Math.min(100,p.water+30);fx(D,'drink',p.x,p.y);return}
        if(s.k==='bag'&&s.o!==p.key)return msgP(p,'Someone else\'s sleeping bag.');return}
      if(m.k==='e'){const e=D.ents.get(+m.id);if(!e||e.k===7||!near(p,e,REACH))return;p.open={e:e.id};p.c.send({t:'wd.open',title:ETITLE[e.k]||'Crate',items:e.items});return}
      if(m.k==='n'){const id=+m.id,tx=id%D.N,ty=Math.floor(id/D.N);const n=D.nodeAt(tx,ty);if(!n||n.r||!near(p,n,REACH))return;const ND=NODES[n.k];
        for(const[iid,a,b]of ND.give)giveP(p,iid,Math.max(1,Math.round((a+((rnd()*((b||a)-a+1))|0))*set().gather)));for(const[iid,ch,k]of ND.extra||[])if(rnd()<ch)giveP(p,iid,k);
        D.nodeSt.set(n.id,{left:0,dead:t+ND.resp*1000});sendDim(D,{t:'wd.nd',d:[n.id]});fx(D,'pick',n.x,n.y);return}
      if(m.k==='p'){const tx=m.tx|0,ty=m.ty|0,pr=D.g.prop(tx,ty);if(!pr||!near(p,{x:tx*T+T/2,y:ty*T+T/2},REACH+20))return;
        if(TRADES[pr]){p.c.send({t:'wd.trade',tx,ty,title:TRADES[pr].n,list:TRADES[pr].list});return}
        if(pr==='P'){const F=D.fort;if(p.lk)unlock(p,'You reached the heart. You can leave the Fortress now.');
          if(F.state==='sealed'){if(D.d===1){const w=D.slots.find(sl=>sl.c==='A'&&sl.mon===D.fortMon);if(w&&w.ref)return msgP(p,'The Fortress Warden still guards the heart. Defeat it first.')}F.state='breach';F.t=t+10000;F.by=p.name;sendAll({t:'wd.fort',state:'breach',secs:10,by:p.name,dim:D.d});return}
          if(F.state==='breach')return msgP(p,'The Fortress is about to blow. Get clear.');
          if(D.d===0){if(!p.unlocked){const cost=set().portal;if(!set().creative&&count(p.inv,'scrap')<cost)return msgP(p,'The portal needs '+cost+' scrap from you to unlock.');if(!set().creative&&cost)take(p.inv,'scrap',cost);p.unlocked=true;p.invD=true;msgP(p,'Portal unlocked for you. Welcome to the Ember.')}
            sendAll({t:'wd.chat',sys:1,text:p.name+' stepped through the portal to the Ember.'});toDim(p,1);return}
          if(!p.unlocked2){const cost=set().portal2;if(!set().creative){if(count(p.inv,'scrap')<cost||count(p.inv,'ekey')<1)return msgP(p,'The Void portal needs '+cost+' scrap and an Ember key from you.');take(p.inv,'scrap',cost);take(p.inv,'ekey',1)}p.unlocked2=true;p.invD=true;msgP(p,'Void portal unlocked for you. Good luck with the dragon.')}
          sendAll({t:'wd.chat',sys:1,text:p.name+' stepped into the Void.'});toDim(p,2);return}
        if(pr==='Q'){const F=DM(0).fortMon;let x,y;if(F){x=(F.x+F.w/2)*T;y=(F.y+F.h+2)*T}toDim(p,0,x,y);return}
        if(pr==='X'){if(D.dragonSlot&&D.dragonSlot.ref)return msgP(p,'The gateway is sealed while the dragon lives.');if(!D.zs.length)return;unlock(p);const z=D.zs[(rnd()*D.zs.length)|0];p.x=z[0]*T+T/2;p.y=(z[1]+1)*T+T/2;p.c.send({t:'wd.tp',x:p.x,y:p.y});fx(D,'pearl',p.x,p.y);msgP(p,'The gateway threw you into the outer Void.');return}
        if(pr==='Z'){const x0=D.xs[0];if(!x0)return;if(rnd()<.35&&D.zs.length>1){const z=D.zs[(rnd()*D.zs.length)|0];p.x=z[0]*T+T/2;p.y=(z[1]+1)*T+T/2}else{p.x=x0[0]*T+T/2;p.y=(x0[1]+2)*T+T/2}p.c.send({t:'wd.tp',x:p.x,y:p.y});fx(D,'pearl',p.x,p.y);return}
        return}
      if(m.k==='w'){if(t<p.drinkT)return;const tx=tileOf(p.x),ty=tileOf(p.y);let ok=false;for(let y=ty-1;y<=ty+1;y++)for(let x=tx-1;x<=tx+1;x++)if(D.g.tile(x,y)<2)ok=true;
        if(!ok||D.d===1)return;p.drinkT=t+800;p.water=Math.min(100,p.water+20);fx(D,'drink',p.x,p.y)}}
    function dismount(p){const D=DM(p.dim),v=D.veh.get(p.veh);p.veh=null;p.c.send({t:'wd.mount',id:0});if(!v)return;v.drv=null;
      for(let i=0;i<16;i++){const a=i/16*Math.PI*2,dd=VEH[v.k].r+26+(i>7?30:0),x=v.x+Math.cos(a)*dd,y=v.y+Math.sin(a)*dd;if(!D.pSolid(tileOf(x),tileOf(y))&&(D.d===0||D.g.tile(tileOf(x),tileOf(y))>=2)){p.x=x;p.y=y;return}}p.x=v.x;p.y=v.y}

    function trade(p,m){const D=DM(p.dim),tx=m.tx|0,ty=m.ty|0,pr=D.g.prop(tx,ty);if(!TRADES[pr]||!near(p,{x:tx*T+T/2,y:ty*T+T/2},REACH+40))return;
      const tr=TRADES[pr].list[m.i|0];if(!tr)return;const n=Math.max(1,Math.min(20,m.n|0||1));let done=0;
      for(let k=0;k<n;k++){if(!take(p.inv,tr[2],tr[3]))break;giveP(p,tr[0],tr[1]);done++}
      if(!done)return msgP(p,'You need '+tr[3]+' '+ITEMS[tr[2]].n.toLowerCase()+'.');p.invD=true;fx(D,'pick',p.x,p.y)}

    function moveItem(p,m){if(p.dead)return;const ci=containerOf(p);
      const side=w=>w==='i'?p.inv:w==='c'&&ci?ci.items:null;
      const A=side(m.a&&m.a[0]),ai=m.a&&(m.a[1]|0);if(!A||!(ai>=0&&ai<A.length)||!A[ai])return;
      const fits=(arr,i,s)=>!(arr===p.inv&&i>=ARM)||(s&&ITEMS[s[0]].k==='armor'&&ITEMS[s[0]].slot==='hcl'[i-ARM]);
      if(m.q){const s=A[ai];let B,lim;if(m.a[0]==='i'){if(ci){B=ci.items}else{const it=ITEMS[s[0]];if(it.k==='armor'&&ai<ARM){const j=ARM+'hcl'.indexOf(it.slot);const o=p.inv[j];p.inv[j]=s;A[ai]=o;p.invD=true;return}if(ai>=ARM){B=p.inv;lim=ARM}else return}}else{B=p.inv;lim=ARM}
        const left=give(B,s[0],s[1],lim);if(left===s[1])return;if(left)s[1]=left;else A[ai]=null}
      else{const B=side(m.b&&m.b[0]),bi=m.b&&(m.b[1]|0);if(!B||!(bi>=0&&bi<B.length)||(A===B&&ai===bi))return;const s=A[ai],d=B[bi];
        if(!fits(B,bi,s)||(d&&!fits(A,ai,d)))return;
        if(d&&d[0]===s[0]){const st=ITEMS[s[0]].st,k=Math.min(s[1],st-d[1]);d[1]+=k;s[1]-=k;if(!s[1])A[ai]=null}
        else{B[bi]=s;A[ai]=d}}
      p.invD=true;if(ci){if(typeof ci.ref.k==='string')I.dirty=true;pushOpen(ci.ref);if(typeof ci.ref.k==='number')closeIfEmpty(ci.D,ci.ref)}}

    function stationsNear(D,p){const out=[];const tx=tileOf(p.x),ty=tileOf(p.y);for(let y=ty-4;y<=ty+4;y++)for(let x=tx-4;x<=tx+4;x++){const s=D.grid.get(D.idx(x,y));if(s)out.push(s)}return out}
    function craft(p,m){if(p.dead)return;const i=m.i|0,r=RECIPES[i];if(!r||r[0]!==m.r)return;const n=Math.max(1,Math.min(10,m.n|0));const D=DM(p.dim);
      if(p.q.length>=8)return msgP(p,'Your crafting queue is full.');
      const sn=stationsNear(D,p);if(r[4]&&!set().creative&&!G.stationOk(sn,r[4],p.x,p.y))return msgP(p,'Stand next to a '+G.stationName(r[4])+'.');
      const fast=r[4]==='furn'&&G.stationOk(sn,'lfurn',p.x,p.y)?.5:1;let made=0;
      for(let k=0;k<n;k++){if(!set().creative){if(!Object.entries(r[2]).every(([a,v])=>count(p.inv,a)>=v))break;for(const[a,v]of Object.entries(r[2]))take(p.inv,a,v)}
        const tt=set().creative?50:r[3]*1000*fast/set().craft;p.q.push({i,left:tt,tot:tt});made++;if(p.q.length>=8)break}
      if(!made)return msgP(p,'You do not have enough materials.');p.invD=true}
    function cancel(p){const j=p.q.pop();if(!j)return;if(set().creative)return;const r=RECIPES[j.i];for(const[k,v]of Object.entries(r[2]))giveP(p,k,v)}

    function place(p,m){if(p.dead||p.veh)return;const D=DM(p.dim),i=m.s|0,slot=p.inv[i];if(!slot||i<0||i>=ARM)return;const it=ITEMS[slot[0]];if(!it)return;
      const tx=m.tx|0,ty=m.ty|0,cx=tx*T+T/2,cy=ty*T+T/2,no=t=>msgP(p,t);
      if(!near(p,{x:cx,y:cy},T*3.4))return no('That is too far away.');
      if(it.k==='veh'){const V=VEH[slot[0]];const sol=G.vehSolid(D.g,V,D.fSolid);if(sol(tx,ty))return no(V.on==='water'?(D.d?'Boats would burn on lava.':'Put it on water.'):V.on==='lava'?'Put it on lava in the Ember.':'Put it on open ground.');
        let mine=0;for(const v of D.veh.values())if(v.o===p.key)mine++;if(mine>=6)return no('You already have 6 vehicles here.');
        D.veh.set(eid,{id:eid++,k:slot[0],x:cx,y:cy,vx:0,vy:0,ang:p.aim,hp:V.hp,o:p.key,drv:null,burn:0});if(!set().creative){slot[1]--;if(!slot[1])p.inv[i]=null}p.invD=true;I.dirty=true;fx(D,'build',cx,cy,{m:3});return}
      let kind=slot[0],info=it,pg=0;
      if(it.k==='plan'){const pc=PIECES[m.pc|0];if(!pc)return;kind=pc[0];info=ITEMS[kind]}
      else if(it.k!=='build'&&it.k!=='deploy')return;
      if(!set().build&&!p.admin)return no('Building is turned off on this island.');
      const ex=D.grid.get(D.idx(tx,ty));
      if(ex&&ex.k==='p_door'&&it.door){if(!authed(D,p.key,tx,ty,ex.o))return no('You need to be on the tool cupboard here.');D.S.delete(ex.id);D.grid.delete(D.idx(tx,ty));sendDim(D,{t:'wd.st',del:[ex.id]})}
      const onVoid=D.d===2&&D.g.tile(tx,ty)===0;
      if(onVoid){if(info.solid)return no('Only floors and bridges can go over the void.');let nb=false;for(const[ax,ay]of[[1,0],[-1,0],[0,1],[0,-1]])if(D.g.land(tx+ax,ty+ay)||D.floorAt(tx+ax,ty+ay))nb=true;if(!nb)return no('Bridges have to connect to land or another bridge.')}
      else if(!D.g.land(tx,ty))return no('You can only build on land.');
      if(!onVoid&&D.g.monAt(tx,ty))return no('You cannot build inside this place.');
      if(D.grid.has(D.idx(tx,ty)))return no('Something is already there.');
      if(D.nodeAt(tx,ty))return no('Clear that spot first.');
      if(!canBuild(D,p,tx,ty))return no('Building blocked. Someone else\'s tool cupboard is nearby.');
      if(slot[0]==='tc'){for(const s of D.S.values())if(s.k==='tc'&&Math.abs(s.tx-tx)<=TC_R*2&&Math.abs(s.ty-ty)<=TC_R*2&&!(s.auth||[]).includes(p.key))return no('Too close to another base.')}
      if(info.solid){for(const q of I.P.values())if(q.dim===D.d&&!q.dead&&Math.abs(q.x-cx)<T/2+16&&Math.abs(q.y-cy)<T/2+16)return no('Someone is standing there.');for(const a of D.mobs.values())if(Math.abs(a.x-cx)<T/2+16&&Math.abs(a.y-cy)<T/2+16)return no('Something is in the way.')}
      let tot=0,mine=0;for(const DD of allD())for(const s of DD.S.values()){tot++;if(s.o===p.key)mine++}
      if(tot>=set().buildLimit)return no('This island has hit its building limit.');if(mine>=Math.min(600,set().buildLimit)&&!p.admin)return no('You have built the most you can.');
      if(it.spawn){for(const DD of allD())for(const s of[...DD.S.values()])if(ITEMS[s.k].spawn&&s.o===p.key){DD.S.delete(s.id);DD.grid.delete(DD.idx(s.tx,s.ty));sendDim(DD,{t:'wd.st',del:[s.id]})}}
      if(it.k==='plan'&&!set().creative){if(count(p.inv,'wood')<10)return no('Twig pieces cost 10 wood.');take(p.inv,'wood',10)}
      const s={id:sid++,k:kind,d:D.d,tx,ty,g:0,hp:kind.startsWith('p_')?Math.round(TIERS[0][2]*info.pf):it.hp,o:p.key,open:0,items:it.slots?emptyInv(it.slots):null,auth:kind==='tc'?[p.key]:null,crop:null};
      if(!set().creative&&it.k!=='plan'){slot[1]--;if(!slot[1])p.inv[i]=null}p.invD=true;D.S.set(s.id,s);D.grid.set(D.idx(tx,ty),s);if(isActive(s))D.act.add(s.id);I.dirty=true;
      sendDim(D,{t:'wd.st',add:[sRec(s)]});if(it.spawn||s.k==='tc')p.c.send({t:'wd.mine',id:s.id});fx(D,'build',cx,cy,{m:matOf(s)})}

    function say(p,m){const t=clean(m.text,140);if(!t||now()<p.chatT)return;p.chatT=now()+900;const a=p.acct;if(a&&a.muted>now())return msgP(p,'You are muted.');
      const low=t.toLowerCase();if(BAD&&BAD.some(w=>low.includes(w)))return msgP(p,'Keep it friendly.');
      sendAll({t:'wd.chat',n:p.name,text:t,adm:p.admin?1:0})}

    function admin(p,m){if(!p.admin)return msgP(p,'Only island admins can do that.');const op=String(m.op||''),target=()=>{const n=String(m.name||'').toLowerCase();for(const q of I.P.values())if(q.name.toLowerCase()===n)return q;return null};
      const D=DM(p.dim);
      switch(op){
        case'give':{const id=String(m.item||'');if(!ITEMS[id])return msgP(p,'No item called '+id+'.');const q=m.name?target():p;if(!q)return msgP(p,'No player called '+m.name+'.');giveP(q,id,Math.max(1,Math.min(ITEMS[id].st*5,m.n|0||1)));msgP(p,'Gave '+ITEMS[id].n+' to '+q.name+'.');return}
        case'god':p.god=!p.god;msgP(p,p.god?'God mode on.':'God mode off.');return;
        case'heal':{const q=m.name?target():p;if(!q)return;q.hp=100;q.food=100;q.water=100;return}
        case'unlock':{unlock(p,'Unlocked.');return}
        case'tp':{const q=target();if(!q)return msgP(p,'Not found.');unlock(p);if(q.dim!==p.dim)toDim(p,q.dim,q.x+30,q.y);else{p.x=q.x+30;p.y=q.y;p.c.send({t:'wd.tp',x:p.x,y:p.y})}return}
        case'bring':{const q=target();if(!q)return msgP(p,'Not found.');unlock(q);if(q.dim!==p.dim)toDim(q,p.dim,p.x+30,p.y);else{q.x=p.x+30;q.y=p.y;q.c.send({t:'wd.tp',x:q.x,y:q.y})}return}
        case'tpxy':{unlock(p);const x=clampN(m.x,0,D.N*T,p.x),y=clampN(m.y,0,D.N*T,p.y);if(p.veh)dismount(p);p.x=x;p.y=y;p.c.send({t:'wd.tp',x,y});return}
        case'dim':{toDim(p,[0,1,2].includes(m.v)?m.v:0);return}
        case'kick':case'ban':{const q=target();if(!q)return msgP(p,'Not found.');if(q.acct&&(q.acct.key===rec.owner||staffy(q.acct)&&!staffy(p.acct)))return msgP(p,'You cannot remove them.');
          if(op==='ban'&&q.acct&&!rec.bans.includes(q.acct.key))rec.bans.push(q.acct.key);q.c.send({t:'wd.kick',why:op==='ban'?'You were banned from this island.':'You were kicked from this island.'});leave(q.c);who.delete(q.c.id);I.dirty=true;return}
        case'unban':{const k=String(m.name||'').toLowerCase();rec.bans=rec.bans.filter(b=>b!==k);I.dirty=true;msgP(p,'Unbanned '+k+'.');return}
        case'time':{const ph=clampN(m.phase,0,1,0),L=set().day*1000;const cur=G.dayPhase(now()+(rec.toff||0),set().day);rec.toff=(((rec.toff||0)+(ph-cur)*L)%L+L)%L;sendAll({t:'wd.time',toff:rec.toff});I.dirty=true;return}
        case'fortress':{const F=D.fort;if(!D.fortMon)return msgP(p,'There is no fortress in this world.');if(m.v==='open'){if(F.state==='sealed'){F.state='breach';F.t=now()+3000;F.by=p.name;sendAll({t:'wd.fort',state:'breach',secs:3,by:p.name,dim:D.d})}}else if(F.state==='open'){F.t=1}return}
        case'dragon':{if(D.d!==2||!D.dragonSlot)return msgP(p,'Go to the Void first.');const dr=D.dragonSlot.ref;if(dr)killMob(D,dr,p);else{D.dragonSlot.at=1}return}
        case'respawn':{for(const DD of allD()){for(const mb of[...DD.mobs.values()])if(mb.slot)DD.mobs.delete(mb.id);for(const e of[...DD.ents.values()])if(e.slot)DD.ents.delete(e.id);for(const sl of DD.slots){sl.ref=null;sl.at=0}}msgP(p,'Every place has been refilled.');return}
        case'say':{const t=clean(m.text,140);if(t)sendAll({t:'wd.banner',text:t});return}
        case'clearmobs':{for(const mb of[...D.mobs.values()]){if(mb.slot){mb.slot.ref=null;mb.slot.at=now()+600e3}D.mobs.delete(mb.id)}msgP(p,'Cleared enemies here for 10 minutes.');return}
        case'players':{p.c.send({t:'wd.players',list:[...I.P.values()].map(q=>({name:q.name,dim:q.dim,hp:Math.round(q.hp),admin:q.admin})),bans:rec.bans,code:rec.code});return}
        case'wipe':{if(rec.owner!==(p.acct&&p.acct.key)&&!staffy(p.acct))return msgP(p,'Only the owner can wipe.');wipe();return}
      }}
    function wipe(){rec.seed=(rnd()*1e9)|0;rec.st=[];rec.pl=Object.create(null);rec.veh=[];for(const q of[...I.P.values()]){q.c.send({t:'wd.wiped'});who.delete(q.c.id)}I.P.clear();touch();live.delete(rec.id)}
    I.wipe=wipe;

    function spawnSlot(D,sl){const c=sl.c;if(MOBCH[c]){const k=MOBCH[c],M=MOBS[k];
        const m={id:eid++,k,x:sl.x,y:sl.y,hp:M.hp*set().mobs,home:{x:sl.x,y:sl.y},slot:sl,st:'idle',tgt:null,cd:0,burst:0,aim:rnd()*6.28,mv:false,charge:0,until:0,wt:0,tx:sl.x,ty:sl.y,bite:0,ang:0};sl.ref=m;D.mobs.set(m.id,m);
        if(k===30){for(const s2 of D.slots)if(s2.c==='K'&&!s2.ref)s2.at=0;if(sl.at)sendDim(D,{t:'wd.void',open:false})}return}
      if(c==='b'){const e={id:eid++,k:7,x:sl.x,y:sl.y,items:[],exp:Infinity,slot:sl,hp:30};sl.ref=e;D.ents.set(e.id,e);return}
      const tier=c==='c'?'c':c==='r'?'r':'L';const key=(['','e','v'][D.d]||'')+tier;let items=roll(LOOT[key],set().loot);if(!items.length)items=[['scrap',10]];
      const e=dropAt(D,sl.x,sl.y,items.slice(0,12),{c:3,r:4,L:5}[tier],1e13);if(e){e.slot=sl;sl.ref=e}}
    function spawnAnimal(D){const N=D.N;if(D.d===2)return;for(let i=0;i<30;i++){const tx=4+(rnd()*(N-8)|0),ty=4+(rnd()*(N-8)|0);const t=D.g.tile(tx,ty);if(t<2||t>=8||D.mSolid(tx,ty)||D.nodeAt(tx,ty)||D.g.monAt(tx,ty))continue;
        const x=tx*T+T/2,y=ty*T+T/2;let close=false;for(const p of I.P.values())if(p.dim===D.d&&near(p,{x,y},900))close=true;if(close)continue;
        const r=rnd();let k;if(D.d){k=r<.6?24:23}else if(t===6)k=r<.5?3:r<.75?5:4;else if(t===7)k=r<.5?1:3;else if(t===4)k=r<.3?2:r<.5?3:r<.75?4:r<.85?5:1;else k=r<.4?1:r<.7?2:r<.9?4:3;
        const M=MOBS[k];D.mobs.set(eid,{id:eid++,k,x,y,hp:M.hp*(M.an?1:set().mobs),home:{x,y},slot:null,st:'idle',tgt:null,cd:0,aim:rnd()*6.28,mv:false,wt:0,tx:x,ty:y,bite:0,an:M.an?1:0});return}}

    function los(D,x0,y0,x1,y1,elev){const d=Math.hypot(x1-x0,y1-y0),n=Math.ceil(d/24);for(let i=1;i<n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n,tx=tileOf(x),ty=tileOf(y+10);if(D.stBlock(tx,ty))return false;if(!elev&&D.g.blocks(tx,ty))return false}return true}
    function mobShoot(D,m,M,tx,ty,spread){const a=Math.atan2(ty-m.y,tx-m.x)+(rnd()-.5)*2*(spread||0),sp=PROJ[M.proj]||1500,ox=m.x+Math.cos(a)*22,oy=m.y-(M.hum?14:6)+Math.sin(a)*22;
      shoot(D,{k:M.proj,x:ox,y:oy,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,left:(M.range||600)*1.15,by:m,src:'mob',dmg:M.pdmg*set().mobs,elev:M.elev,boom:M.proj==='mrocket'?[M.pdmg*set().mobs,140,90]:M.proj==='fireball'&&M.elev?[M.pdmg*set().mobs,60,60]:null,fire:M.proj==='fireball'});
      m.aim=a}
    function mobTick(D,m,dt,t){const M=MOBS[m.k];if(M.beh==='none'||M.beh==='crystal')return;
      if(M.beh==='dragon')return dragonTick(D,m,M,dt,t);
      let tgt=null,td=1e12;if(M.beh!=='flee'&&M.beh!=='neutral'){const ag=(M.aggro||300)*(M.beh==='hunt'&&G.darkness(t+(rec.toff||0),set().day)<.3?.55:1);
        for(const p of I.P.values()){if(p.dim!==D.d||p.dead||p.god)continue;if(D.g.safeAt(p.x,p.y))continue;const d=(p.x-m.x)**2+(p.y-m.y)**2;if(d<ag*ag&&d<td){td=d;tgt=p}}}
      if(m.tgt&&(m.tgt.dead||m.tgt.dim!==D.d||!I.P.has(m.tgt.c.id)||t>m.until))m.tgt=null;
      if(!tgt&&m.tgt&&m.st!=='flee'&&M.beh!=='flee'&&M.beh!=='neutral'){tgt=m.tgt;td=(tgt.x-m.x)**2+(tgt.y-m.y)**2}
      let gx=m.tx,gy=m.ty,sp=(M.spd||0)*.35;const solid=M.fly?D.fSolid:D.mSolid;
      if(M.beh==='flee'||M.beh==='neutral'){if(m.st==='flee'&&m.tgt&&t<m.until){sp=M.spd;gx=m.x+(m.x-m.tgt.x);gy=m.y+(m.y-m.tgt.y)}
        else if(m.st==='chase'&&m.tgt&&t<m.until){sp=M.spd*.95;gx=m.tgt.x;gy=m.tgt.y;if(near(m,m.tgt,M.r+28)&&t>m.bite&&M.dmg){m.bite=t+1000;hurt(m.tgt,M.dmg,'a '+M.n.toLowerCase());fx(D,'blood',m.tgt.x,m.tgt.y)}}
        else{m.st='idle';if(M.beh==='flee')for(const p of I.P.values())if(p.dim===D.d&&!p.dead&&near(p,m,170)){m.st='flee';m.tgt=p;m.until=t+3000}if(t>m.wt){m.wt=t+3000+rnd()*4000;m.tx=m.x+(rnd()-.5)*400;m.ty=m.y+(rnd()-.5)*400}gx=m.tx;gy=m.ty}}
      else if(tgt){const d=Math.sqrt(td);m.aim=Math.atan2(tgt.y-m.y,tgt.x-m.x);
        const home=Math.hypot(m.x-m.home.x,m.y-m.home.y);
        if(M.blink&&d>130&&t>(m.blinkT||0)){m.blinkT=t+3500+rnd()*2000;for(let i=0;i<8;i++){const a=rnd()*6.28,nx=tgt.x+Math.cos(a)*70,ny=tgt.y+Math.sin(a)*70;if(!D.mSolid(tileOf(nx),tileOf(ny))){fx(D,'pearl',m.x,m.y);m.x=nx;m.y=ny;fx(D,'pearl',nx,ny);break}}}
        if(M.beh==='boss'){if(home>700){gx=m.home.x;gy=m.home.y;sp=M.spd}else if(d>260){gx=tgt.x;gy=tgt.y;sp=M.spd}else sp=0;
          if(d<M.r+60&&t>m.bite){m.bite=t+1600;fx(D,'slam',m.x,m.y);for(const p of I.P.values())if(p.dim===D.d&&near(p,m,150))hurt(p,M.dmg*set().mobs,'the '+M.n)}
          if(t>=m.cd&&d<M.range&&los(D,m.x,m.y-20,tgt.x,tgt.y-14,false)){m.cd=t+M.cd*1000;for(let k=-3;k<=3;k++){const a=Math.atan2(tgt.y-14-m.y,tgt.x-m.x)+k*.16;shoot(D,{k:M.proj,x:m.x,y:m.y-24,vx:Math.cos(a)*PROJ[M.proj],vy:Math.sin(a)*PROJ[M.proj],left:M.range,by:m,src:'mob',dmg:M.pdmg*set().mobs,fire:1})}}}
        else if(M.beh==='melee'||M.beh==='hunt'){if(M.leash&&home>M.leash){gx=m.home.x;gy=m.home.y;sp=M.spd}else{gx=tgt.x;gy=tgt.y;sp=M.spd}
          if(d<M.r+30&&t>m.bite){m.bite=t+(M.slam?1600:1000);if(M.slam){fx(D,'slam',m.x,m.y);for(const p of I.P.values())if(p.dim===D.d&&near(p,m,110))hurt(p,M.dmg*set().mobs,'a '+M.n.toLowerCase())}else{hurt(tgt,M.dmg*set().mobs,'a '+M.n.toLowerCase());fx(D,'blood',tgt.x,tgt.y)}}}
        else if(M.beh==='archer'||M.beh==='gunner'){const see=d<M.range&&los(D,m.x,m.y-14,tgt.x,tgt.y-14,false);
          if(M.leash&&home>M.leash){gx=m.home.x;gy=m.home.y;sp=M.spd}else if(!see||d>M.range*.85){gx=tgt.x;gy=tgt.y;sp=M.spd*.8}else if(d<220){gx=m.x-(tgt.x-m.x);gy=m.y-(tgt.y-m.y);sp=M.spd*.6}else{const sa=m.aim+Math.PI/2*(m.id%2?1:-1);gx=m.x+Math.cos(sa)*60;gy=m.y+Math.sin(sa)*60;sp=M.spd*.35}
          if(see&&t>=m.cd){mobShoot(D,m,M,tgt.x,tgt.y-14,M.beh==='gunner'?.09:.04);if(M.burst){m.burst=(m.burst||0)+1;if(m.burst>=M.burst){m.burst=0;m.cd=t+M.rest*1000}else m.cd=t+M.cd*1000}else m.cd=t+M.cd*1000}}
        else if(M.beh==='sniper'||M.beh==='turret'){sp=0;const see=d<M.range&&los(D,m.x,m.y-20,tgt.x,tgt.y-14,!!M.elev);
          if(M.beh==='sniper'){if(see&&!m.charge&&t>=m.cd){m.charge=t+M.charge*1000;m.ctgt=tgt}if(m.charge&&m.ctgt){m.aim=Math.atan2(m.ctgt.y-14-m.y,m.ctgt.x-m.x);if(t>=m.charge){m.charge=0;m.cd=t+M.cd*1000;if(!m.ctgt.dead&&m.ctgt.dim===D.d)mobShoot(D,m,M,m.ctgt.x+(m.ctgt.vx||0)*.12,m.ctgt.y-14+(m.ctgt.vy||0)*.12,.01)}}}
          else if(see&&t>=m.cd){m.cd=t+M.cd*1000;mobShoot(D,m,M,tgt.x,tgt.y-10,.03)}}}
      else{if(m.charge)m.charge=0;if(!M.stat){if(Math.hypot(m.x-m.home.x,m.y-m.home.y)>300){gx=m.home.x;gy=m.home.y;sp=(M.spd||0)*.6}else if(t>m.wt){m.wt=t+3000+rnd()*4000;m.tx=m.home.x+(rnd()-.5)*260;m.ty=m.home.y+(rnd()-.5)*260}}}
      if(M.stat||!sp){m.mv=false;return}
      const dx=gx-m.x,dy=gy-m.y,dd=Math.hypot(dx,dy);if(M.ghost){if(dd>6){m.x+=dx/dd*Math.min(dd,sp*dt);m.y+=dy/dd*Math.min(dd,sp*dt);m.mv=true}return}
      if(dd>8){const nx=m.x,ny=m.y;[m.x,m.y]=G.move(m.x,m.y,dx/dd*sp*dt,dy/dd*sp*dt,M.r,solid,M.fly?null:D.nodeAt,D.N);if(!tgt)m.aim=Math.atan2(dy,dx);m.mv=Math.hypot(m.x-nx,m.y-ny)>.5;if(!m.mv&&!tgt)m.wt=0}else m.mv=false}

    function dragonTick(D,m,M,dt,t){const ps=[];for(const p of I.P.values())if(p.dim===D.d&&!p.dead&&!p.god&&Math.hypot(p.x-m.home.x,p.y-m.home.y)<2400)ps.push(p);
      if(t>(m.healT||0)){m.healT=t+1000;let n=0;for(const x of D.mobs.values())if(x.k===31)n++;m.crys=n;if(n)m.hp=Math.min(M.hp*set().mobs,m.hp+30*n*set().mobs)}
      let gx,gy,sp=M.spd*.7;
      if(!ps.length){m.ang=(m.ang||0)+dt*.3;gx=m.home.x+Math.cos(m.ang)*300;gy=m.home.y+Math.sin(m.ang)*300}
      else{let tgt=ps[0],bd=1e12;for(const p of ps){const dd=(p.x-m.x)**2+(p.y-m.y)**2;if(dd<bd){bd=dd;tgt=p}}
        if(m.dive&&t<m.dive){gx=m.dtx;gy=m.dty;sp=M.spd*1.7;if(Math.hypot(tgt.x-m.x,tgt.y-m.y)<M.r+30&&t>m.bite){m.bite=t+900;hurt(tgt,M.dmg*set().mobs,'the Void Dragon');fx(D,'blood',tgt.x,tgt.y)}}
        else{m.ang=(m.ang||0)+dt*.45;gx=m.home.x+Math.cos(m.ang)*560;gy=m.home.y+Math.sin(m.ang)*560;
          if(t>m.cd){m.cd=t+4200;if(rnd()<.5){m.dive=t+2600;m.dtx=tgt.x;m.dty=tgt.y;fx(D,'roar',m.x,m.y)}else{for(let k=0;k<7;k++){const a=Math.atan2(tgt.y-m.y,tgt.x-m.x)+(k-3)*.12;shoot(D,{k:'vbreath',x:m.x,y:m.y,vx:Math.cos(a)*PROJ.vbreath,vy:Math.sin(a)*PROJ.vbreath,left:1300,by:m,src:'mob',dmg:M.pdmg*set().mobs,elev:1,boom:[M.pdmg*set().mobs,80,80]})}fx(D,'roar',m.x,m.y)}}}
        m.aim=Math.atan2(tgt.y-m.y,tgt.x-m.x)}
      const dx=gx-m.x,dy=gy-m.y,dd=Math.hypot(dx,dy);if(dd>6){const st=Math.min(dd,sp*dt);m.x+=dx/dd*st;m.y+=dy/dd*st;m.mv=true;if(!ps.length||!(m.dive&&t<m.dive))m.aim=Math.atan2(dy,dx)}}
    function rmStruct(D,s){D.S.delete(s.id);D.act.delete(s.id);D.grid.delete(D.idx(s.tx,s.ty));sendDim(D,{t:'wd.st',del:[s.id]});I.dirty=true}
    function structTick(D,t){for(const id of[...D.act]){const s=D.S.get(id);if(!s){D.act.delete(id);continue}const it=ITEMS[s.k],cx=s.tx*T+T/2,cy=s.ty*T+T/2;
        if(it.turret||it.strap){if(t<(s.cd||0))continue;let best=null,bd=(it.turret?620:300)**2;
          for(const p of I.P.values()){if(p.dim!==D.d||p.dead||p.god)continue;if(authed(D,p.key,s.tx,s.ty,s.o))continue;const d=(p.x-cx)**2+(p.y-cy)**2;if(d<bd&&los(D,cx,cy,p.x,p.y-14,false)){bd=d;best=p}}
          if(!best)for(const m of D.mobs.values()){const M=MOBS[m.k];if(M.an||M.beh==='none')continue;const d=(m.x-cx)**2+(m.y-cy)**2;if(d<bd&&los(D,cx,cy,m.x,m.y,false)){bd=d;best=m}}
          if(!best)continue;const inv=s.items||[];const am=it.turret?(count(inv,'rammo')?'rammo':count(inv,'pammo')?'pammo':null):(count(inv,'shells')?'shells':null);if(!am){s.cd=t+2000;continue}
          take(inv,am,1);const a=Math.atan2(best.y-14-cy,best.x-cx),owner={name:'an auto turret',c:null};
          for(let k=0;k<(it.strap?6:1);k++){const aa=a+(rnd()-.5)*(it.strap?.35:.05);shoot(D,{k:'bullet',x:cx+Math.cos(a)*24,y:cy-14+Math.sin(a)*24,vx:Math.cos(aa)*1900,vy:Math.sin(aa)*1900,left:700,by:owner,src:'t',dmg:it.strap?11:am==='rammo'?16:12})}
          s.cd=t+(it.strap?1300:170);fx(D,'shot',cx,cy,{w:it.strap?'shotgun':'smg'});continue}
        if(it.flame){if(t<(s.cd||0))continue;s.cd=t+250;let any=false;const fire=count(s.items||[],'fuel')>0;if(!fire)continue;
          for(const p of I.P.values()){if(p.dim!==D.d||p.dead||p.god||authed(D,p.key,s.tx,s.ty,s.o))continue;if(Math.hypot(p.x-cx,p.y-cy)<230&&los(D,cx,cy,p.x,p.y-14,false)){hurt(p,9,'a flame turret','fire');any=true}}
          for(const m of[...D.mobs.values()]){const M=MOBS[m.k];if(M.an||M.beh==='none'||M.boss)continue;if(Math.hypot(m.x-cx,m.y-cy)<230){hitMob(D,m,12,null);any=true}}
          if(any){s.burn=(s.burn||0)+1;if(s.burn>=8){s.burn=0;take(s.items,'fuel',1)}fx(D,'flame',cx,cy)}continue}
        if(it.sam){if(t<(s.cd||0))continue;const inv=s.items||[];const am=count(inv,'hvrocket')?'hvrocket':count(inv,'rocket')?'rocket':null;if(!am){s.cd=t+3000;continue}let best=null,bd=950*950;
          for(const v of D.veh.values()){if(v.k!=='copter'||!v.drv||authed(D,v.drv.key,s.tx,s.ty,s.o))continue;const d=(v.x-cx)**2+(v.y-cy)**2;if(d<bd){bd=d;best=v}}
          if(!best)for(const m of D.mobs.values()){const M=MOBS[m.k];if(!M.fly)continue;const d=(m.x-cx)**2+(m.y-cy)**2;if(d<bd){bd=d;best=m}}
          if(!best)continue;take(inv,am,1);const a=Math.atan2(best.y-cy,best.x-cx);shoot(D,{k:'rocket',x:cx,y:cy-20,vx:Math.cos(a)*1100,vy:Math.sin(a)*1100,left:1000,by:{name:'a SAM site',c:null},src:'t',dmg:0,boom:[70,60,90],elev:1});s.cd=t+2200;fx(D,'shot',cx,cy,{w:'launcher'});continue}
        if(it.mine){let boom=false;for(const p of I.P.values())if(p.dim===D.d&&!p.dead&&!authed(D,p.key,s.tx,s.ty,s.o)&&Math.hypot(p.x-cx,p.y-cy)<26)boom=true;
          if(!boom)for(const m of D.mobs.values())if(!MOBS[m.k].an&&Math.hypot(m.x-cx,m.y-cy)<26)boom=true;
          if(boom){rmStruct(D,s);if(it.bear){fx(D,'trap',cx,cy);for(const p of I.P.values())if(p.dim===D.d&&Math.hypot(p.x-cx,p.y-cy)<30)hurt(p,45,'a bear trap');for(const m of[...D.mobs.values()])if(Math.hypot(m.x-cx,m.y-cy)<30)hitMob(D,m,60,null)}else explode(D,cx,cy,[80,60,80],null,'mine')}continue}
        if(it.harm){if(t<(s.cd||0))continue;s.cd=t+1000;for(const p of I.P.values())if(p.dim===D.d&&!p.dead&&Math.hypot(p.x-cx,p.y-cy)<T*.8&&!authed(D,p.key,s.tx,s.ty,s.o))hurt(p,7,'spikes');for(const m of[...D.mobs.values()])if(Math.hypot(m.x-cx,m.y-cy)<T*.8)hitMob(D,m,10,null);continue}
        if(it.planter&&s.crop&&!s.ripeSent&&t>=s.crop.at){s.ripeSent=1;sendDim(D,{t:'wd.st',up:[sRec(s)]})}}}

    function fortTick(t){for(const D of allD())fortTick1(D,t)}
    function fortTick1(D,t){const F=D.fort,M=D.fortMon;if(!M)return;
      if(F.state==='breach'&&t>=F.t){F.state='open';F.t=t+30*60e3;D.g.fortOpen=true;
        for(const m of[...D.mobs.values()])if(m.slot&&m.slot.mon===M)D.mobs.delete(m.id);
        for(let i=0;i<14;i++)fx(D,'boom',(M.x+rnd()*M.w)*T,(M.y+rnd()*M.h)*T,{r:160,big:1});
        for(const p of I.P.values())if(p.dim===D.d&&!p.dead&&p.x>M.x*T&&p.x<(M.x+M.w)*T&&p.y>M.y*T&&p.y<(M.y+M.h)*T&&Math.hypot(p.x-M.cx,p.y-M.cy)>T*6)hurt(p,35,'the Fortress');
        sendAll({t:'wd.fort',state:'open',secs:1800,by:F.by,dim:D.d})}
      else if(F.state==='open'&&F.t&&t>=F.t){let inside=false;for(const p of I.P.values())if(p.dim===D.d&&p.x>M.x*T-T&&p.x<(M.x+M.w+1)*T&&p.y>M.y*T-T&&p.y<(M.y+M.h+1)*T)inside=true;
        if(inside){F.t=t+60e3;return}F.state='sealed';F.t=0;D.g.fortOpen=false;for(const e of[...D.ents.values()])if(e.slot&&e.slot.mon===M)D.ents.delete(e.id);for(const sl of D.slots)if(sl.mon===M){sl.ref=null;sl.at=0}sendAll({t:'wd.fort',state:'sealed',dim:D.d})}}

    let secAcc=0,snapAcc=0,slowAcc=0;
    function tick(dt){const t=now();secAcc+=dt;snapAcc+=dt;slowAcc+=dt;if(!I.P.size)return;
      const dimsOn=new Set();for(const p of I.P.values())dimsOn.add(p.dim);
      for(const p of I.P.values()){if(p.dead)continue;const D=DM(p.dim);
        if(p.veh){const v=D.veh.get(p.veh);if(!v){p.veh=null;p.c.send({t:'wd.mount',id:0})}else{const V=VEH[v.k];let pow=true;const mv=Math.hypot(p.mx,p.my)>.05;
            if(V.fuel&&!set().creative){if(!count(p.inv,'fuel'))pow=false;else if(mv){v.burn+=dt;if(v.burn>=7){v.burn=0;take(p.inv,'fuel',1);p.invD=true}}if(!pow&&mv&&(!v.warn||t>v.warn)){v.warn=t+4000;msgP(p,'Out of low grade fuel.')}}
            G.vstep(v,V,p.mx,p.my,dt,G.vehSolid(D.g,V,D.fSolid),D.nodeAt,D.N,pow);p.x=v.x;p.y=v.y;
            const spd=Math.hypot(v.vx,v.vy);if(V.ram&&spd>200){for(const q of I.P.values())if(q!==p&&q.dim===D.d&&!q.dead&&!q.veh&&near(q,v,V.r+18)&&t>(q.ramT||0)){q.ramT=t+600;hitPlayer(D,p,q,spd/12)}
              for(const m of[...D.mobs.values()])if(near(m,v,V.r+MOBS[m.k].r)&&t>(m.ramT||0)){m.ramT=t+600;hitMob(D,m,spd/9,p)}}}}
        else{let mx=p.mx,my=p.my;const l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l}
          const tl=D.g.tile(tileOf(p.x),tileOf(p.y));const sp=200*(tl===1?(D.d?.6:.7):tl===0?.5:1)*(p.speedUntil>t?1.25:1);
          const wings=D.d===2&&p.inv[ARM+1]&&ITEMS[p.inv[ARM+1][0]].wings;
          if(l>.05){const ox=p.x,oy=p.y;[p.x,p.y]=G.move(p.x,p.y,mx*sp*dt,my*sp*dt,18,wings?D.wSolid:D.pSolid,D.nodeAt,D.N);p.vx=(p.x-ox)/dt;p.vy=(p.y-oy)/dt;if(p.fishAt&&Math.hypot(p.x-p.fishPos[0],p.y-p.fishPos[1])>40)p.fishAt=0}else{p.vx=0;p.vy=0}
          if(p.fire&&t>=p.cd)attack(p)}
        if(p.lk&&p.lk.on){const R=lockRect(p.lk.m);const cx=Math.max(R[0],Math.min(R[2],p.x)),cy=Math.max(R[1],Math.min(R[3],p.y));if(cx!==p.x||cy!==p.y){p.x=cx;p.y=cy;if(p.veh){const v=D.veh.get(p.veh);if(v){v.x=cx;v.y=cy;v.vx=0;v.vy=0}}}}
        if(p.fishAt&&t>=p.fishAt){p.fishAt=0;const sl=p.inv[p.sel];if(sl&&sl[0]==='rod'){const r=rnd();const got=r<.72?'fish':r<.8?'scrap':r<.87?'cloth':r<.92?'beans':r<.96?'rope':'gears';giveP(p,got,got==='scrap'?5:got==='cloth'?4:1);fx(D,'splash',p.x+Math.cos(p.aim)*96,p.y+Math.sin(p.aim)*96)}}
        if(p.q.length){const j=p.q[0];j.left-=dt*1000;if(j.left<=0){p.q.shift();const r=RECIPES[j.i];giveP(p,r[0],r[1]);p.c.send({t:'wd.made',r:r[0],n:r[1]})}}
        if(p.open&&!containerOf(p)){p.open=null;p.c.send({t:'wd.close'})}}
      for(const d of dimsOn){const D=DM(d);
        for(const m of[...D.mobs.values()])if(m.active)mobTick(D,m,dt,t);
        for(const v of D.veh.values())if(!v.drv&&(Math.abs(v.vx)>1||Math.abs(v.vy)>1))G.vstep(v,VEH[v.k],0,0,dt,G.vehSolid(D.g,VEH[v.k],D.fSolid),D.nodeAt,D.N,false);
        shotsTick(D,dt,t);
        if(D.fires.length){D.fires=D.fires.filter(f=>f.until>t);if(slowAcc>=.25)for(const f of D.fires){for(const p of I.P.values())if(p.dim===D.d&&!p.dead&&Math.hypot(p.x-f.x,p.y-f.y)<75)hurt(p,3,f.by,'fire');for(const m of[...D.mobs.values()])if(Math.hypot(m.x-f.x,m.y-f.y)<75)hitMob(D,m,4,null)}}}
      if(slowAcc>=.25){slowAcc=0;for(const d of dimsOn)structTick(DM(d),t)}
      if(secAcc>=1){secAcc-=1;fortTick(t);
        for(const p of I.P.values()){if(p.dead)continue;const D=DM(p.dim),h=set().hunger;if(!set().creative){p.food=Math.max(0,p.food-h/14);p.water=Math.max(0,p.water-h/9*(D.d?1.5:1))}
          if(p.food<=0||p.water<=0)hurt(p,1.2,'');else if(p.food>50&&p.water>50&&t-p.hurtT>8000&&p.hp<100)p.hp=Math.min(100,p.hp+.6);
          if(D.d===1&&!p.veh&&D.g.tile(tileOf(p.x),tileOf(p.y))===1)hurt(p,14,'lava','fire');
          if(D.d===2&&!p.veh&&!p.god){const tx=tileOf(p.x),ty=tileOf(p.y);const w=p.inv[ARM+1]&&ITEMS[p.inv[ARM+1][0]].wings;if(D.g.tile(tx,ty)===0&&!D.floorAt(tx,ty)&&!w){hurt(p,1000,'the void');continue}}
          if(!(p.admin&&p.god)){const mo=D.g.monAt(tileOf(p.x),tileOf(p.y));const lockable=mo&&mo.lock&&!(mo===D.fortMon&&D.fort.state!=='sealed')&&!(D.d===2&&mo.type==='voidmain'&&!(D.dragonSlot&&D.dragonSlot.ref));
            if(lockable){if(!p.lk||p.lk.m!==mo)p.lk={m:mo,t0:t,on:false};else if(!p.lk.on&&t-p.lk.t0>=9500){p.lk.on=true;p.c.send({t:'wd.lock',r:lockRect(mo),why:mo.type==='voidmain'?'The Void closes around the island. Kill the dragon or die.':'The gates slam shut. Reach the heart or die.'})}}
            else if(p.lk&&!p.lk.on)p.lk=null}}
        for(const d of dimsOn){const D=DM(d);
          for(const[id,st]of D.nodeSt)if(st.dead&&t>st.dead){D.nodeSt.delete(id);sendDim(D,{t:'wd.nd',a:[id]})}
          for(const e of D.ents.values())if(e.exp<t)D.ents.delete(e.id);
          const ps=[...I.P.values()].filter(p=>p.dim===d);
          for(const m of D.mobs.values()){let a=false;for(const p of ps)if((p.x-m.x)**2+(p.y-m.y)**2<1900*1900){a=true;break}m.active=a}
          for(const sl of D.slots){if(sl.ref||t<sl.at)continue;if(sl.mon&&sl.mon===D.fortMon&&D.fort.state!=='sealed')continue;let close=false;for(const p of ps)if((p.x-sl.x)**2+(p.y-sl.y)**2<560*560){close=true;break}if(close&&sl.at)continue;
            if(MOBCH[sl.c]&&set().mobCount<1&&rnd()>set().mobCount){sl.at=t+300e3;continue}spawnSlot(D,sl)}
          let an=0;for(const m of D.mobs.values())if(m.an)an++;const target=Math.round((D.N*D.N)/(320*320)*(d?40:90)*set().animals);if(an<target)spawnAnimal(D)}}
      if(snapAcc>=.1){snapAcc=0;snap(t)}}
    I.tick=tick;

    function shotsTick(D,dt,t){for(const s of[...D.shots.values()]){
        if(s.fuse){const sp=Math.hypot(s.vx,s.vy)||1,st=Math.min(s.left,sp*dt);if(st>0){const nx=s.x+s.vx/sp*st,ny=s.y+s.vy/sp*st;if(!D.fSolid(tileOf(nx),tileOf(ny))){s.x=nx;s.y=ny}else s.left=0;s.left-=st}
          if(t>=s.fuse){D.shots.delete(s.id);if(s.pearl){const p=s.by;if(p&&p.c&&!p.dead&&p.dim===D.d&&!D.pSolid(tileOf(s.x),tileOf(s.y))&&!p.veh){let ok=true;if(p.lk&&p.lk.on){const R=lockRect(p.lk.m);ok=s.x>R[0]&&s.x<R[2]&&s.y>R[1]&&s.y<R[3]}if(ok){p.x=s.x;p.y=s.y;p.c.send({t:'wd.tp',x:p.x,y:p.y});hurt(p,5,'');fx(D,'pearl',s.x,s.y)}}continue}if(s.fire){D.fires.push({x:s.x,y:s.y,until:t+7000,by:s.by.name});fx(D,'fire',s.x,s.y)}else if(s.boom)explode(D,s.x,s.y,s.boom,s.by,s.src)}continue}
        const sp=Math.hypot(s.vx,s.vy),steps=Math.max(1,Math.ceil(sp*dt/16));let hit=null;
        for(let k=0;k<steps&&!hit;k++){s.x+=s.vx*dt/steps;s.y+=s.vy*dt/steps;s.left-=sp*dt/steps;if(s.left<=0){hit='end';break}
          const tx=tileOf(s.x),ty=tileOf(s.y+10);const st=D.grid.get(D.idx(tx,ty));
          if(st&&D.stBlock(tx,ty)){if(!s.boom)hitStruct(D,st,s.src==='p'?.6:.3,s.by&&s.by.c?s.by:null);hit='wall';break}
          if(!s.elev&&D.g.blocks(tx,ty)){hit='wall';break}
          if(s.src!=='mob'){for(const m of D.mobs.values()){const M=MOBS[m.k];if(M.beh==='none')continue;if((m.x-s.x)**2+(m.y-(M.hum?14:4)-s.y)**2<(M.r+6)**2){if(!s.boom)hitMob(D,m,s.dmg,s.by&&s.by.c?s.by:null);hit='mob';break}}if(hit)break}
          for(const p of I.P.values()){if(p===s.by||p.dead||p.dim!==D.d||p.veh)continue;if((p.x-s.x)**2+(p.y-14-s.y)**2<20*20){if(!s.boom){if(s.src==='p')hitPlayer(D,s.by,p,s.dmg);else{hurt(p,s.dmg,s.src==='mob'?'a '+MOBS[s.by.k].n.toLowerCase():s.by.name,s.fire?'fire':null);fx(D,'blood',p.x,p.y)}}hit='p';break}}
          if(hit)break;
          for(const v of D.veh.values()){if(s.by&&v.drv===s.by)continue;if((v.x-s.x)**2+(v.y-s.y)**2<VEH[v.k].r**2){if(!s.boom)hitVeh(D,v,s.dmg*.5);hit='veh';break}}if(hit)break;
          const n=D.nodeAt(tx,tileOf(s.y));if(n&&n.r&&(n.x-s.x)**2+(n.y-s.y)**2<n.r*n.r){fx(D,'gather',s.x,s.y,{n:NODES[n.k].cls,k:n.k});hit='node';break}}
        if(hit){D.shots.delete(s.id);if(s.boom)explode(D,s.x,s.y,s.boom,s.by,s.src);else if(s.k==='arrow'&&s.src==='p'&&rnd()<.4&&hit!=='p'&&hit!=='mob'&&hit!=='end')dropAt(D,s.x,s.y,[['arrow',1]],1,60e3)}}}

    function snap(t){
      for(const p of I.P.values()){const D=DM(p.dim);
        const v=(o,r)=>Math.abs(o.x-p.x)<(r||VIEW)&&Math.abs(o.y-p.y)<(r||VIEW)*.8;
        const pl=[],wh=[];for(const q of I.P.values()){if(q.dead||q.dim!==p.dim||!v(q))continue;const sl=q.inv&&q.inv[q.sel];const h=q.inv[ARM],c=q.inv[ARM+1];
          const fl=(t-q.swing<260?1:0)|(sl&&sl[0]==='torch'?2:0)|(q.fishAt?4:0)|(q.god?8:0);
          pl.push([q.id,Math.round(q.x),Math.round(q.y),+q.aim.toFixed(2),sl?sl[0]:'',Math.round(q.hp),fl,q.veh||0,h?h[0]:'',c?c[0]:'']);
          if(!p.seen.has(q.id)){p.seen.add(q.id);wh.push([q.id,q.name,q.look,q.admin?1:0])}}
        const mb=[];for(const m of D.mobs.values())if(v(m))mb.push([m.id,m.k,Math.round(m.x),Math.round(m.y),+m.aim.toFixed(2),Math.max(0,Math.round(m.hp/(MOBS[m.k].hp*(m.an?1:set().mobs))*100)),m.mv?1:0,m.charge?1:0]);
        const en=[];for(const e of D.ents.values())if(v(e))en.push([e.id,e.k,Math.round(e.x),Math.round(e.y)]);
        const vh=[];for(const x of D.veh.values())if(v(x))vh.push([x.id,x.k,Math.round(x.x),Math.round(x.y),+(x.ang||0).toFixed(2),Math.round(x.hp/VEH[x.k].hp*100),x.drv?x.drv.id:0]);
        const sh=[];for(const s of D.shots.values())if(v(s))sh.push([s.id,s.k,Math.round(s.x),Math.round(s.y),Math.round(s.fuse?0:s.vx),Math.round(s.fuse?0:s.vy)]);
        const o={t:'wd.s',p:pl,m:mb,e:en,v:vh,sh,me:[Math.round(p.x),Math.round(p.y),Math.round(p.hp),Math.round(p.food),Math.round(p.water),p.dim,p.veh||0,Math.max(0,Math.round(((p.fireUntil||0)-t)/1000)),Math.max(0,Math.round(((p.speedUntil||0)-t)/1000))],
          q:p.q.length?[RECIPES[p.q[0].i][0],+(1-p.q[0].left/p.q[0].tot).toFixed(2),p.q.length]:null,on:I.P.size};
        if(D.fires.length){const fr=D.fires.filter(f=>v(f)).map(f=>[Math.round(f.x),Math.round(f.y)]);if(fr.length)o.fr=fr}
        if(wh.length)o.who=wh;if(p.invD){o.inv=p.inv;p.invD=false}
        p.c.send(o)}}

    I.msg=function(p,m){p.last=now();
      switch(m.t){
        case'wd.in':{const f=v=>Number.isFinite(+v)?Math.max(-1,Math.min(1,+v)):0;p.mx=f(m.mx);p.my=f(m.my);if(Number.isFinite(+m.a))p.aim=+m.a;p.fire=!!m.f&&!p.dead&&!p.veh;const s=m.s|0;if(s>=0&&s<6)p.sel=s;return}
        case'wd.use':return interact(p,m);
        case'wd.eat':{const i=m.i|0;if(i>=0&&i<INV)use(p,i);return}
        case'wd.mv':return moveItem(p,m);
        case'wd.drop':{const i=m.i|0;if(p.dead||!(i>=0&&i<INV)||!p.inv[i])return;const s=p.inv[i];p.inv[i]=null;p.invD=true;dropAt(DM(p.dim),p.x+Math.cos(p.aim)*30,p.y+Math.sin(p.aim)*30,[s]);return}
        case'wd.close':p.open=null;return;
        case'wd.craft':return craft(p,m);
        case'wd.cancel':return cancel(p);
        case'wd.place':return place(p,m);
        case'wd.say':return say(p,m);
        case'wd.spawn':return respawn(p,m);
        case'wd.buy':return trade(p,m);
        case'wd.exit':if(p.veh)dismount(p);return;
        case'wd.admin':return admin(p,m);
        case'wd.look':{p.look=cleanLook(m);for(const q of I.P.values())q.seen.delete(p.id);return}
      }};
    I.join=join;I.leave=leave;
    return I}

  function cleanLook(m){const hex=v=>/^#[0-9a-f]{6}$/i.test(String(v||''))?String(v):null;const HATS=['none','beanie','cap','sprout','band','helm','tophat','crown','straw','phones'];
    return{col:hex(m.col)||'#4fb3ff',hat:HATS.includes(m.hat)?m.hat:'none'}}
  function access(rec,c){const a=c.acct,k=a&&a.key;if(a&&rec.bans.includes(k))return'You are banned from this island.';
    if(staffy(a))return null;if(rec.set.privacy==='public')return null;if(!a)return'Sign in to join private islands.';
    if(rec.owner===k||rec.admins.includes(k)||rec.invite.includes(k))return null;
    if(rec.set.privacy==='friends'&&friendsOf(rec.owner).includes(k))return null;return'code'}
  function getInst(id){let I=live.get(id);if(I)return I;const rec=root.worlds[id];if(!rec)return null;I=makeInst(rec);live.set(id,I);return I}
  function listFor(c){const a=c.acct,k=a&&a.key,st=staffy(a);const out={official:[],mine:[],friends:[],other:[],staff:st,signed:!!a,limit:st?20:3};
    const fr=new Set(k?friendsOf(k):[]);
    for(const id in root.worlds){const w=root.worlds[id],I=live.get(id);const row={id,name:w.set.name,desc:w.set.desc,owner:w.ownerName,privacy:w.set.privacy,players:I?I.P.size:0,max:w.set.max,pvp:w.set.pvp,size:w.set.size,official:!!w.official,
        tags:[w.set.pvp?'PvP':'PvE',w.set.gather!==1?'Gather ×'+w.set.gather:'',w.set.loot!==1?'Loot ×'+w.set.loot:'',w.set.creative?'Creative':'',w.set.keepInv?'Keep items':'',w.set.mobs!==1?'Enemies ×'+w.set.mobs:''].filter(Boolean),
        edit:st||(!!k&&w.owner===k)};
      if(row.edit){row.code=w.code;row.set=w.set;row.invite=w.invite;row.admins=w.admins}
      if(w.official&&w.set.privacy==='public')out.official.push(row);else if(k&&w.owner===k)out.mine.push(row);else if(w.set.privacy==='friends'&&fr.has(w.owner))out.friends.push(row);else if(st)out.other.push(row)}
    return out}

  function msg(c,m){const t=m.t;
    if(t==='wd.list')return c.send(Object.assign({t:'wd.list'},listFor(c)));
    if(t==='wd.create'){const a=c.acct;if(!a)return c.send({t:'wd.err',text:'Sign in to make an island.'});const st=staffy(a);let mine=0;for(const id in root.worlds)if(root.worlds[id].owner===a.key)mine++;
      if(mine>=(st?20:3))return c.send({t:'wd.err',text:'You already have '+mine+' islands. Delete one first.'});if(Object.keys(root.worlds).length>=120)return c.send({t:'wd.err',text:'The server is full of islands right now.'});
      const set=cleanSet(m.set,null,st,clean);if(!st&&set.max>20)set.max=20;const id=require('crypto').randomBytes(4).toString('hex');
      root.worlds[id]=newRec(id,a.key,a.name,st&&set.privacy==='public',set);touch();c.send({t:'wd.created',id,code:root.worlds[id].code});return c.send(Object.assign({t:'wd.list'},listFor(c)))}
    if(t==='wd.edit'||t==='wd.del'||t==='wd.wipe'||t==='wd.recode'){const w=root.worlds[String(m.id||'')],a=c.acct;if(!w||!a)return;const st=staffy(a);if(w.owner!==a.key&&!st)return c.send({t:'wd.err',text:'Only the owner can change this island.'});
      if(t==='wd.del'){if(w.id==='main')return c.send({t:'wd.err',text:'The main island cannot be deleted.'});const I=live.get(w.id);if(I){for(const p of[...I.P.values()]){p.c.send({t:'wd.kick',why:'This island was deleted.'});who.delete(p.c.id)}live.delete(w.id)}delete root.worlds[w.id];touch()}
      else if(t==='wd.wipe'){const I=getInst(w.id);I.wipe()}
      else if(t==='wd.recode'){w.code=code6();touch()}
      else{const old=w.set.size;w.set=cleanSet(m.set,w.set,st,clean);if(!st&&w.set.max>20)w.set.max=20;if(w.id==='main')w.set.privacy='public';w.official=w.id==='main'||(st&&w.set.privacy==='public');
        if(Array.isArray(m.invite))w.invite=m.invite.map(n=>String(n).toLowerCase().trim().slice(0,20)).filter(n=>db.accounts[n]).slice(0,50);
        if(Array.isArray(m.admins))w.admins=m.admins.map(n=>String(n).toLowerCase().trim().slice(0,20)).filter(n=>db.accounts[n]).slice(0,10);
        touch();const I=live.get(w.id);if(I&&old!==w.set.size)I.wipe();else if(I)for(const p of I.P.values())p.c.send({t:'wd.chat',sys:1,text:'The island settings were changed.'})}
      return c.send(Object.assign({t:'wd.list'},listFor(c)))}
    if(t==='wd.join'){let id=String(m.w||'main');const cd=m.code?String(m.code).toUpperCase().trim():'';if(cd){const f=Object.values(root.worlds).find(w=>w.code===cd);if(!f)return c.send({t:'wd.err',text:'No island has that code.'});id=f.id}
      const rec=root.worlds[id];if(!rec)return c.send({t:'wd.err',text:'That island is gone.'});const why=access(rec,c);
      if(why==='code'){if(cd!==rec.code)return c.send({t:'wd.err',text:'This island is private. Ask the owner for its code.'})}else if(why)return c.send({t:'wd.err',text:why});
      const I=getInst(id);if(I.P.size>=rec.set.max&&!staffy(c.acct))return c.send({t:'wd.err',text:'That island is full.'});
      drop(c,true);const acct=c.acct||null,key=acct?'a:'+acct.key:'g:'+c.id;
      for(const[cid,w2]of[...who])if(w2.p.key===key&&w2.p.c!==c){w2.I.leave(w2.p.c,true);w2.p.c.send({t:'wd.kick',why:'You joined from another tab.'});who.delete(cid)}
      const p={c,id:Math.floor(rnd()*1e9),key,acct,name:acct?acct.name:'Guest-'+c.id.slice(-4),x:0,y:0,dim:0,aim:0,mx:0,my:0,vx:0,vy:0,fire:false,sel:0,cd:0,hp:100,food:70,water:70,inv:null,look:cleanLook(m),dead:false,q:[],open:null,seen:new Set(),invD:true,chatT:0,last:now(),hurtT:0,drinkT:0,bagT:0,swing:0,veh:null,fireUntil:0,speedUntil:0,god:false,unlocked:false,fishAt:0,
        admin:staffy(acct)||!!(acct&&(rec.owner===acct.key||rec.admins.includes(acct.key)))};
      who.set(c.id,{I,p});rec.seen=now();I.join(c,p);return}
    const w=who.get(c.id);if(!w)return;
    if(t==='wd.leave'){w.I.leave(c);who.delete(c.id);return}
    try{w.I.msg(w.p,m)}catch(e){console.error('wild msg',t,e&&e.stack)}}
  function drop(c,silent){const w=who.get(c.id);if(!w)return;w.I.leave(c,silent);who.delete(c.id)}
  let last=now();
  setInterval(()=>{const t=now(),dt=Math.min(.2,(t-last)/1000);last=t;for(const I of live.values()){try{I.tick(dt)}catch(e){console.error('wild tick',e&&e.stack)}}},TICK).unref();
  setInterval(()=>{for(const[id,I]of live){if(I.dirty||I.P.size)I.persist();if(!I.P.size&&I.empty&&now()-I.empty>180e3)live.delete(id)}},20000).unref();
  return{msg,drop,_:{live,root,getInst,who,cleanSet}};
};
