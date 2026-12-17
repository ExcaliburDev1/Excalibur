'use strict';
const G=require('./wild/gen.js');
const {T,N,ITEMS,RECIPES,NODE}=G;
const INV=30,TICK=50,VIEW=1250,TC_R=10,REACH=120,MAX_ST=6000,MAX_PER=350,ANIMALS=34,CRATES=26;
const LOOT=[['scrap',8,20,1],['metal',20,60,.9],['cloth',8,20,.8],['bandage',1,3,.6],['arrow',4,12,.5],['ammo',5,15,.35],['charcoal',10,30,.5],['cooked',1,3,.4],['pistol',1,1,.06],['satchel',1,2,.08],['sword',1,1,.07],['bow',1,1,.12],['mpick',1,1,.06],['mhatchet',1,1,.06]];
const AK={1:{n:'Chicken',hp:25,r:11,spd:120,dmg:0,drop:[['meat',1],['cloth',2]]},2:{n:'Boar',hp:90,r:17,spd:165,dmg:9,drop:[['meat',5],['cloth',4]]},3:{n:'Wolf',hp:75,r:16,spd:205,dmg:12,drop:[['meat',3],['cloth',3]]}};
const HATS=['none','beanie','cap','sprout','crown','band','helm','tophat'];

module.exports=function(X){
  const {db,touch,clean,BAD}=X;
  const now=()=>Date.now();
  const rnd=Math.random;
  let W=db.wild;
  if(!W||typeof W!=='object'||!Number.isFinite(W.seed)){W=db.wild={seed:(rnd()*1e9)|0,st:[],pl:{},nid:1,auth:{}}}
  if(!W.pl||typeof W.pl!=='object')W.pl={};
  W.pl=Object.assign(Object.create(null),W.pl);
  if(!Array.isArray(W.st))W.st=[];
  let world=G.World(W.seed);
  const S=new Map(),grid=new Map();
  const nodeSt=new Map();
  const P=new Map();
  const ents=new Map();
  const animals=new Map();
  const shots=new Map();
  let eid=1,dirty=false,spawns=world.spawnPoints();
  const idx=(tx,ty)=>ty*N+tx;
  function loadStructs(){S.clear();grid.clear();for(const r of W.st){if(!r||!ITEMS[r.k])continue;const s={id:r.id,k:r.k,tx:r.tx|0,ty:r.ty|0,hp:+r.hp||ITEMS[r.k].hp,o:String(r.o||''),open:0,items:Array.isArray(r.items)?r.items:null,auth:Array.isArray(r.auth)?r.auth:null};if(grid.has(idx(s.tx,s.ty)))continue;S.set(s.id,s);grid.set(idx(s.tx,s.ty),s);if(s.id>=W.nid)W.nid=s.id+1}}
  loadStructs();
  const sRec=s=>[s.id,s.k,s.tx,s.ty,Math.round(s.hp/ITEMS[s.k].hp*100),s.open?1:0];
  const nodeAlive=id=>{const n=nodeSt.get(id);return!n||!n.dead};
  const nodeAt=(tx,ty)=>{if(tx<0||ty<0||tx>=N||ty>=N)return null;const n=world.nodes[idx(tx,ty)];return n&&nodeAlive(n.id)?n:null};
  const solid=(tx,ty)=>{if(tx<0||ty<0||tx>=N||ty>=N)return true;if(world.tiles[idx(tx,ty)]===0)return true;const s=grid.get(idx(tx,ty));return!!(s&&ITEMS[s.k].solid&&!(ITEMS[s.k].door&&s.open))};
  const animalSolid=(tx,ty)=>solid(tx,ty)||world.tile(tx,ty)<2;
  const tileOf=v=>Math.floor(v/T);
  const near=(a,b,r)=>(a.x-b.x)**2+(a.y-b.y)**2<r*r;
  const emptyInv=()=>new Array(INV).fill(null);
  const sendAll=(o,pred)=>{for(const p of P.values())if(!pred||pred(p))p.c.send(o)};
  const sendNear=(x,y,o,r)=>sendAll(o,p=>(p.x-x)**2+(p.y-y)**2<(r||VIEW)**2);
  const fx=(k,x,y,extra)=>sendNear(x,y,Object.assign({t:'wd.fx',k,x:Math.round(x),y:Math.round(y)},extra||{}));

  function cleanInv(a){const out=emptyInv();if(!Array.isArray(a))return out;for(let i=0;i<INV;i++){const s=a[i];if(Array.isArray(s)&&ITEMS[s[0]]&&s[1]>0)out[i]=[s[0],Math.min(ITEMS[s[0]].st,s[1]|0)]}return out}
  function count(inv,id){let n=0;for(const s of inv)if(s&&s[0]===id)n+=s[1];return n}
  function take(inv,id,n){for(let i=inv.length-1;i>=0&&n>0;i--){const s=inv[i];if(s&&s[0]===id){const k=Math.min(n,s[1]);s[1]-=k;n-=k;if(!s[1])inv[i]=null}}return n===0}
  function give(inv,id,n,from){const st=ITEMS[id].st;for(let i=from||0;i<inv.length&&n>0;i++){const s=inv[i];if(s&&s[0]===id&&s[1]<st){const k=Math.min(n,st-s[1]);s[1]+=k;n-=k}}
    for(let i=from||0;i<inv.length&&n>0;i++)if(!inv[i]){const k=Math.min(n,st);inv[i]=[id,k];n-=k}return n}
  function giveP(p,id,n){const left=give(p.inv,id,n);p.invD=true;if(left>0)dropAt(p.x,p.y,[[id,left]]);return n-left}
  function dropAt(x,y,items,k,ttl){const e={id:eid++,k:k||1,x,y,items:emptyInv().slice(0,k===2?INV:k===3?12:6),exp:now()+(ttl||300e3)};let i=0;for(const it of items){if(it&&i<e.items.length)e.items[i++]=[it[0],it[1]]}ents.set(e.id,e);return e}

  function canBuild(p,tx,ty){for(const s of S.values()){if(s.k!=='tc')continue;if(Math.abs(s.tx-tx)<=TC_R&&Math.abs(s.ty-ty)<=TC_R&&!(s.auth||[]).includes(p.key))return false}return true}
  function canDoor(p,s){let any=false;for(const t of S.values()){if(t.k!=='tc')continue;if(Math.abs(t.tx-s.tx)<=TC_R&&Math.abs(t.ty-s.ty)<=TC_R){any=true;if((t.auth||[]).includes(p.key))return true}}return!any&&s.o===p.key}

  function saveP(p){if(!p.acct)return;W.pl[p.key]={x:Math.round(p.x),y:Math.round(p.y),hp:p.hp,food:p.food,water:p.water,inv:p.inv,look:p.look,dead:p.dead?1:0,seen:now()};dirty=true}
  function persist(){W.st=[...S.values()].map(s=>({id:s.id,k:s.k,tx:s.tx,ty:s.ty,hp:Math.round(s.hp),o:s.o,items:s.items||undefined,auth:s.auth||undefined}));for(const p of P.values())saveP(p);touch();dirty=false}
  setInterval(()=>{if(dirty)persist()},20000).unref();

  function spawnPos(){for(let i=0;i<40;i++){const sp=spawns[(rnd()*spawns.length)|0];if(!sp)break;const x=sp[0]*T+T/2,y=sp[1]*T+T/2;if(!grid.has(idx(sp[0],sp[1])))return[x,y]}return[N*T/2,N*T/2]}
  function fresh(p){const[x,y]=spawnPos();p.x=x;p.y=y;p.hp=100;p.food=70;p.water=70;p.dead=false;p.inv=emptyInv();p.inv[0]=['rock',1];p.inv[1]=['bandage',1];p.invD=true}

  function join(c,m){
    if(P.has(c.id))leave(c);
    const acct=c.acct||null,k=acct?'a:'+acct.key:'g:'+c.id;
    for(const q of P.values())if(q.key===k&&q.c!==c){leave(q.c,true);q.c.send({t:'wd.kick',why:'You joined Wildstead from another tab.'})}
    const look={col:/^#[0-9a-f]{6}$/i.test(String(m.col||''))?String(m.col):'#4fb3ff',hat:HATS.includes(m.hat)?m.hat:'none'};
    const p={c,id:eid++,key:k,acct,name:acct?acct.name:'Guest-'+c.id.slice(-4),x:0,y:0,aim:0,mx:0,my:0,fire:false,sel:0,cd:0,hp:100,food:70,water:70,inv:null,look,dead:false,q:[],open:null,seen:new Set(),invD:true,chatT:0,last:now(),hurtT:0,spawnT:0,regenT:0,drinkT:0,bagT:0,swing:0};
    const sv=acct&&W.pl[k];
    if(sv&&!sv.dead){p.x=+sv.x||0;p.y=+sv.y||0;p.hp=Math.max(10,Math.min(100,+sv.hp||100));p.food=Math.max(20,+sv.food||50);p.water=Math.max(20,+sv.water||50);p.inv=cleanInv(sv.inv);
      const[tx,ty]=[tileOf(p.x),tileOf(p.y)];if(solid(tx,ty)||!world.land(tx,ty)){const[x,y]=spawnPos();p.x=x;p.y=y}}
    else fresh(p);
    if(m.col||m.hat)p.look=look;else if(sv&&sv.look)p.look=sv.look;
    P.set(c.id,p);
    c.send({t:'wd.init',me:p.id,seed:W.seed,now:now(),st:[...S.values()].map(sRec),dead:[...nodeSt.entries()].filter(e=>e[1].dead).map(e=>e[0]),x:p.x,y:p.y,inv:p.inv,look:p.look,online:P.size,mine:[...S.values()].filter(s=>s.o===k&&(s.k==='tc'||s.k==='bag')).map(s=>s.id)});
    p.invD=false;sendAll({t:'wd.chat',sys:1,text:p.name+' washed up on the island.'},q=>q!==p);
  }
  function leave(c,silent){const p=P.get(c.id);if(!p)return;saveP(p);P.delete(c.id);dirty=true;if(!silent)sendAll({t:'wd.chat',sys:1,text:p.name+' left.'})}

  function die(p,by){if(p.dead)return;p.dead=true;p.hp=0;p.q=[];p.open=null;
    const items=p.inv.filter(Boolean);if(items.length)dropAt(p.x,p.y,items,2,600e3);p.inv=emptyInv();p.invD=true;
    sendAll({t:'wd.kill',a:by||'',v:p.name});fx('die',p.x,p.y);
    const bag=[...S.values()].find(s=>s.k==='bag'&&s.o===p.key);
    p.c.send({t:'wd.dead',by:by||'',bag:!!bag,wait:Math.max(0,Math.ceil((p.bagT-now())/1000))});saveP(p)}
  function respawn(p,m){if(!p.dead)return;const bag=[...S.values()].find(s=>s.k==='bag'&&s.o===p.key);
    fresh(p);if(m.bag&&bag&&now()>=p.bagT){p.x=bag.tx*T+T/2;p.y=bag.ty*T+T/2+2;p.bagT=now()+90e3}
    p.c.send({t:'wd.spawned',x:p.x,y:p.y});saveP(p)}

  function hurt(p,dmg,by){if(p.dead||dmg<=0)return;p.hp=Math.max(0,p.hp-dmg);p.hurtT=now();if(p.hp<=0)die(p,by)}
  function hitAnimal(a,dmg,p){a.hp-=dmg;a.hurt=now();fx('blood',a.x,a.y);
    if(a.hp<=0){animals.delete(a.id);const d=AK[a.k].drop;dropAt(a.x,a.y,d,1,240e3);return}
    if(a.k===1||(a.k===2&&a.hp<AK[2].hp*.3)){a.st='flee';a.tgt=p;a.until=now()+5000}else{a.st='chase';a.tgt=p;a.until=now()+15000}}
  function hitStruct(s,dmg,p,boom){const it=ITEMS[s.k];const mul=boom?1:it.mat===1?1:it.mat===2?.15:.08;s.hp-=dmg*mul;fx('struct',s.tx*T+T/2,s.ty*T+T/2,{m:it.mat});
    if(s.hp<=0){S.delete(s.id);grid.delete(idx(s.tx,s.ty));if(s.items&&s.items.some(Boolean))dropAt(s.tx*T+T/2,s.ty*T+T/2,s.items.filter(Boolean),2,600e3);sendAll({t:'wd.st',del:[s.id]});fx('break',s.tx*T+T/2,s.ty*T+T/2,{m:it.mat})}
    else sendNear(s.tx*T+T/2,s.ty*T+T/2,{t:'wd.st',up:[sRec(s)]},1800);dirty=true}
  function gather(p,n,it){const st=nodeSt.get(n.id)||{left:NODE[n.k].amt,dead:0};const kind=NODE[n.k].k;const g=(it.g&&it.g[kind])||0;
    fx('gather',n.x,n.y,{n:kind});if(!g){return}
    const amt=Math.min(st.left,g);st.left-=amt;giveP(p,NODE[n.k].res,amt);if(kind==='ore'&&rnd()<.5)giveP(p,'stone',Math.ceil(amt/2));
    if(kind==='tree'&&rnd()<.04)giveP(p,'cloth',1);
    if(st.left<=0){st.dead=now()+(kind==='tree'?420e3:360e3);sendAll({t:'wd.nd',d:[n.id]})}nodeSt.set(n.id,st)}

  function attack(p){const slot=p.inv[p.sel];const id=slot?slot[0]:null,it=id?ITEMS[id]:null;
    if(!it){p.cd=now()+500;return}
    if(it.k==='gun'){if(!take(p.inv,it.ammo,1)){p.c.send({t:'wd.msg',text:'You need '+ITEMS[it.ammo].n.toLowerCase()+'.'});p.cd=now()+800;return}p.invD=true;
      p.cd=now()+it.cd*1000;const sp=it.spd;shots.set(eid,{id:eid++,k:id,x:p.x+Math.cos(p.aim)*24,y:p.y+Math.sin(p.aim)*24,vx:Math.cos(p.aim)*sp,vy:Math.sin(p.aim)*sp,left:it.range,by:p,dmg:it.dmg});fx('shot',p.x,p.y,{w:id});return}
    if(it.k==='throw'){take(p.inv,id,1);p.invD=true;p.cd=now()+it.cd*1000;shots.set(eid,{id:eid++,k:id,x:p.x,y:p.y,vx:Math.cos(p.aim)*it.spd,vy:Math.sin(p.aim)*it.spd,left:it.range,by:p,dmg:it.dmg,fuse:now()+2600});return}
    if(it.k==='food'||it.k==='med'){p.cd=now()+700;return use(p,p.sel)}
    if(it.k!=='tool'){p.cd=now()+400;return}
    p.cd=now()+it.cd*1000;p.swing=now();
    const hx=p.x+Math.cos(p.aim)*it.reach*.75,hy=p.y+Math.sin(p.aim)*it.reach*.75,R=34;
    for(const q of P.values()){if(q===p||q.dead)continue;if((q.x-hx)**2+(q.y-hy)**2<(R+18)**2){hurt(q,it.dmg,p.name);fx('blood',q.x,q.y);return}}
    for(const a of animals.values()){if((a.x-hx)**2+(a.y-hy)**2<(R+AK[a.k].r)**2){hitAnimal(a,it.dmg,p);return}}
    const cx=tileOf(hx),cy=tileOf(hy);let best=null,bd=1e9;
    for(let ty=cy-1;ty<=cy+1;ty++)for(let tx=cx-1;tx<=cx+1;tx++){const n=nodeAt(tx,ty);if(!n||!n.r)continue;const d=(n.x-hx)**2+(n.y-hy)**2;if(d<bd&&d<(R+n.r)**2){bd=d;best=n}}
    if(best)return gather(p,best,it);
    const s=grid.get(idx(cx,cy));if(s)return hitStruct(s,it.sd||1,p);
    fx('swish',hx,hy)}

  function use(p,i){const s=p.inv[i];if(!s)return;const it=ITEMS[s[0]];if(it.k!=='food'&&it.k!=='med')return;
    if(it.k==='med'&&p.hp>=100)return;if(it.k==='food'&&p.food>=100&&!(it.water&&p.water<100))return;
    s[1]--;if(!s[1])p.inv[i]=null;p.invD=true;
    if(it.food)p.food=Math.min(100,p.food+it.food);if(it.water)p.water=Math.min(100,p.water+it.water);if(it.hp)p.hp=Math.max(1,Math.min(100,p.hp+it.hp));fx('eat',p.x,p.y)}

  function containerOf(p){const o=p.open;if(!o)return null;if(o.s){const s=S.get(o.s);if(!s||!s.items)return null;if(!near(p,{x:s.tx*T+T/2,y:s.ty*T+T/2},REACH+40))return null;return{items:s.items,title:ITEMS[s.k].n,ref:s}}
    const e=ents.get(o.e);if(!e||!near(p,e,REACH+40))return null;return{items:e.items,title:e.k===2?'Bag':e.k===3?'Crate':'Dropped items',ref:e}}
  function pushOpen(ref){for(const q of P.values()){const c=containerOf(q);if(c&&c.ref===ref)q.c.send({t:'wd.open',title:c.title,items:c.items})}}
  function closeIfEmpty(ref){if(ents.has(ref.id)&&ents.get(ref.id)===ref&&!ref.items.some(Boolean)){ents.delete(ref.id);if(ref.k===3)setTimeout(spawnCrate,180e3);for(const q of P.values()){const c=q.open;if(c&&c.e===ref.id){q.open=null;q.c.send({t:'wd.close'})}}}}

  function interact(p,m){if(p.dead)return;
    if(m.k==='s'){const s=S.get(+m.id);if(!s||!near(p,{x:s.tx*T+T/2,y:s.ty*T+T/2},REACH))return;const it=ITEMS[s.k];
      if(it.door){if(!canDoor(p,s))return p.c.send({t:'wd.msg',text:'This door is locked.'});
        if(s.open){for(const q of P.values())if(tileOf(q.x)===s.tx&&tileOf(q.y)===s.ty)return;for(const a of animals.values())if(tileOf(a.x)===s.tx&&tileOf(a.y)===s.ty)return}
        s.open=s.open?0:1;sendAll({t:'wd.st',up:[sRec(s)]});fx('door',s.tx*T+T/2,s.ty*T+T/2);return}
      if(s.k==='tc'){s.auth=s.auth||[];const i=s.auth.indexOf(p.key);if(i>=0){s.auth.splice(i,1);p.c.send({t:'wd.msg',text:'You are no longer authorized on this cupboard.'})}else{if(s.auth.length>=12)return p.c.send({t:'wd.msg',text:'This cupboard is full.'});s.auth.push(p.key);p.c.send({t:'wd.msg',text:'Authorized. You can build and open doors here.'})}dirty=true;return}
      if(s.k==='box'){s.items=s.items||emptyInv().slice(0,18);p.open={s:s.id};p.c.send({t:'wd.open',title:it.n,items:s.items});return}
      if(s.k==='bag'&&s.o!==p.key)return p.c.send({t:'wd.msg',text:'Someone else\'s sleeping bag.'});
      return}
    if(m.k==='e'){const e=ents.get(+m.id);if(!e||!near(p,e,REACH))return;p.open={e:e.id};p.c.send({t:'wd.open',title:e.k===2?'Bag':e.k===3?'Crate':'Dropped items',items:e.items});return}
    if(m.k==='n'){const id=+m.id,tx=id%N,ty=Math.floor(id/N);const n=nodeAt(tx,ty);if(!n||n.r||!near(p,n,REACH))return;
      if(n.k===4){giveP(p,'cloth',4+(rnd()*4|0));if(rnd()<.3)giveP(p,'berries',1)}else{giveP(p,'berries',3+(rnd()*3|0))}
      nodeSt.set(n.id,{left:0,dead:now()+240e3});sendAll({t:'wd.nd',d:[n.id]});fx('pick',n.x,n.y);return}
    if(m.k==='w'){if(now()<p.drinkT)return;const tx=tileOf(p.x),ty=tileOf(p.y);let ok=false;for(let y=ty-1;y<=ty+1;y++)for(let x=tx-1;x<=tx+1;x++)if(world.tile(x,y)<2)ok=true;
      if(!ok)return;p.drinkT=now()+800;p.water=Math.min(100,p.water+20);fx('drink',p.x,p.y)}}

  function moveItem(p,m){if(p.dead)return;const ci=containerOf(p);
    const side=w=>w==='i'?p.inv:w==='c'&&ci?ci.items:null;
    const A=side(m.a&&m.a[0]),ai=m.a&&(m.a[1]|0);if(!A||!(ai>=0&&ai<A.length)||!A[ai])return;
    if(m.q){const B=m.a[0]==='i'?(ci&&ci.items):p.inv;if(!B)return;const s=A[ai];const left=give(B,s[0],s[1]);if(left===s[1])return;if(left)s[1]=left;else A[ai]=null}
    else{const B=side(m.b&&m.b[0]),bi=m.b&&(m.b[1]|0);if(!B||!(bi>=0&&bi<B.length)||(A===B&&ai===bi))return;const s=A[ai],d=B[bi];
      if(d&&d[0]===s[0]){const st=ITEMS[s[0]].st,k=Math.min(s[1],st-d[1]);d[1]+=k;s[1]-=k;if(!s[1])A[ai]=null}
      else{B[bi]=s;A[ai]=d}}
    p.invD=true;if(ci){if(ci.ref.k&&typeof ci.ref.k==='string')dirty=true;pushOpen(ci.ref);if(typeof ci.ref.k==='number')closeIfEmpty(ci.ref)}}

  function craft(p,m){if(p.dead)return;const r=RECIPES.find(x=>x[0]===m.r);if(!r)return;let n=Math.max(1,Math.min(10,m.n|0));
    if(p.q.length>=8)return p.c.send({t:'wd.msg',text:'Your crafting queue is full.'});
    if(r[4]&&!G.stationNear([...S.values()].filter(s=>Math.abs(s.tx*T-p.x)<T*5&&Math.abs(s.ty*T-p.y)<T*5),r[4],p.x,p.y))return p.c.send({t:'wd.msg',text:r[4]==='heat'?'Stand next to a campfire or furnace.':r[4]==='furn'?'Stand next to a furnace.':'Stand next to a workbench.'});
    let made=0;for(let i=0;i<n;i++){if(!Object.entries(r[2]).every(([k,v])=>count(p.inv,k)>=v))break;for(const[k,v]of Object.entries(r[2]))take(p.inv,k,v);p.q.push({r:r[0],left:r[3]*1000,tot:r[3]*1000});made++;if(p.q.length>=8)break}
    if(!made)return p.c.send({t:'wd.msg',text:'You do not have enough materials.'});p.invD=true}
  function cancel(p){const j=p.q.pop();if(!j)return;const r=RECIPES.find(x=>x[0]===j.r);for(const[k,v]of Object.entries(r[2]))giveP(p,k,v);p.invD=true}

  function place(p,m){if(p.dead)return;const i=m.s|0,slot=p.inv[i];if(!slot)return;const it=ITEMS[slot[0]];if(!it||it.k!=='place')return;
    const tx=m.tx|0,ty=m.ty|0;const cx=tx*T+T/2,cy=ty*T+T/2;
    const no=t=>p.c.send({t:'wd.msg',text:t});
    if(!near(p,{x:cx,y:cy},T*3.4))return no('That is too far away.');
    if(!world.land(tx,ty))return no('You can only build on land.');
    if(grid.has(idx(tx,ty)))return no('Something is already there.');
    if(nodeAt(tx,ty))return no('Clear that spot first.');
    if(!canBuild(p,tx,ty))return no('Building blocked. Someone else\'s tool cupboard is nearby.');
    if(slot[0]==='tc'){for(const s of S.values())if(s.k==='tc'&&Math.abs(s.tx-tx)<=TC_R*2&&Math.abs(s.ty-ty)<=TC_R*2&&!(s.auth||[]).includes(p.key))return no('Too close to another base.')}
    if(it.solid){for(const q of P.values())if(!q.dead&&Math.abs(q.x-cx)<T/2+16&&Math.abs(q.y-cy)<T/2+16)return no('Someone is standing there.');for(const a of animals.values())if(Math.abs(a.x-cx)<T/2+16&&Math.abs(a.y-cy)<T/2+16)return no('An animal is in the way.')}
    if(S.size>=MAX_ST)return no('The island is full of buildings. Ask the owner to wipe it.');
    let mine=0;for(const s of S.values())if(s.o===p.key)mine++;if(mine>=MAX_PER)return no('You have built the most you can ('+MAX_PER+').');
    if(slot[0]==='bag'){for(const s of[...S.values()])if(s.k==='bag'&&s.o===p.key){S.delete(s.id);grid.delete(idx(s.tx,s.ty));sendAll({t:'wd.st',del:[s.id]})}}
    const s={id:W.nid++,k:slot[0],tx,ty,hp:it.hp,o:p.key,open:0,items:it.slots?emptyInv().slice(0,it.slots):null,auth:slot[0]==='tc'?[p.key]:null};
    slot[1]--;if(!slot[1])p.inv[i]=null;p.invD=true;S.set(s.id,s);grid.set(idx(tx,ty),s);dirty=true;
    sendAll({t:'wd.st',add:[sRec(s)]});if(s.k==='tc'||s.k==='bag')p.c.send({t:'wd.mine',id:s.id});fx('build',cx,cy,{m:it.mat})}

  function say(p,m){const t=clean(m.text,140);if(!t||now()<p.chatT)return;p.chatT=now()+900;const a=p.acct;if(a&&(a.muted>now()))return p.c.send({t:'wd.msg',text:'You are muted.'});
    if(t==='/wipe'&&a&&X.staffOf(a)==='owner'){S.clear();grid.clear();ents.clear();nodeSt.clear();W.pl=Object.create(null);W.st=[];W.seed=(rnd()*1e9)|0;world=G.World(W.seed);spawns=world.spawnPoints();for(const q of P.values()){q.c.send({t:'wd.wiped'})}P.clear();persist();return}
    const low=t.toLowerCase();if(BAD&&BAD.some(w=>low.includes(w)))return p.c.send({t:'wd.msg',text:'Keep it friendly.'});
    sendAll({t:'wd.chat',n:p.name,text:t})}

  function spawnAnimal(){for(let i=0;i<30;i++){const tx=4+(rnd()*(N-8)|0),ty=4+(rnd()*(N-8)|0);const t=world.tile(tx,ty);if(t<3||solid(tx,ty)||nodeAt(tx,ty))continue;
      const x=tx*T+T/2,y=ty*T+T/2;let close=false;for(const p of P.values())if(near(p,{x,y},800))close=true;if(close)continue;
      const r=rnd(),k=t===4?(r<.45?2:r<.75?3:1):(r<.5?1:r<.85?2:3);animals.set(eid,{id:eid++,k,x,y,hp:AK[k].hp,aim:rnd()*6.28,st:'wander',tx:x,ty:y,wt:0,until:0,tgt:null,bite:0});return}}
  function spawnCrate(){for(let i=0;i<40;i++){const tx=4+(rnd()*(N-8)|0),ty=4+(rnd()*(N-8)|0);const t=world.tile(tx,ty);if(t<2||solid(tx,ty)||nodeAt(tx,ty)||grid.has(idx(tx,ty)))continue;
      const items=[];for(const[id,a,b,ch]of LOOT)if(rnd()<ch*.55)items.push([id,a+((rnd()*(b-a+1))|0)]);if(!items.length)items.push(['scrap',10]);
      dropAt(tx*T+T/2,ty*T+T/2,items.slice(0,12),3,1e13);return}}
  for(let i=0;i<CRATES;i++)spawnCrate();

  let lastT=now(),secAcc=0,snapAcc=0;
  function tick(){const t=now(),dt=Math.min(.2,(t-lastT)/1000);lastT=t;secAcc+=dt;snapAcc+=dt;
    if(!P.size){return}
    for(const p of P.values()){if(p.dead)continue;
      let mx=p.mx,my=p.my;const l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l}
      const tl=world.tile(tileOf(p.x),tileOf(p.y));const sp=200*(tl===1?.6:1)*(p.q.length&&false?1:1);
      if(l>.05){[p.x,p.y]=G.move(p.x,p.y,mx*sp*dt,my*sp*dt,18,solid,nodeAt)}
      if(p.fire&&t>=p.cd)attack(p);
      if(p.q.length){const j=p.q[0];j.left-=dt*1000;if(j.left<=0){p.q.shift();const r=RECIPES.find(x=>x[0]===j.r);giveP(p,r[0],r[1]);p.c.send({t:'wd.made',r:r[0],n:r[1]})}}
      if(p.open&&!containerOf(p)){p.open=null;p.c.send({t:'wd.close'})}
    }
    if(secAcc>=1){secAcc-=1;
      for(const p of P.values()){if(p.dead)continue;p.food=Math.max(0,p.food-1/14);p.water=Math.max(0,p.water-1/9);
        if(p.food<=0||p.water<=0)hurt(p,1.2,'');
        else if(p.food>50&&p.water>50&&t-p.hurtT>8000&&p.hp<100)p.hp=Math.min(100,p.hp+.5)}
      for(const[id,st]of nodeSt)if(st.dead&&t>st.dead){nodeSt.delete(id);sendAll({t:'wd.nd',a:[id]})}
      for(const e of ents.values())if(e.exp<t){ents.delete(e.id)}
      if(animals.size<ANIMALS)spawnAnimal();
      let crates=0;for(const e of ents.values())if(e.k===3)crates++;if(crates<CRATES-6)spawnCrate();
    }
    for(const a of animals.values()){const A=AK[a.k];let sp=A.spd*.35,gx=a.tx,gy=a.ty;
      if(a.st!=='wander'&&(t>a.until||!a.tgt||a.tgt.dead||!P.has(a.tgt.c.id))){a.st='wander';a.tgt=null}
      if(a.st==='wander'){if(a.k===3){let bp=null,bd=1e9;for(const p of P.values()){if(p.dead)continue;const d=(p.x-a.x)**2+(p.y-a.y)**2;if(d<bd){bd=d;bp=p}}if(bp&&bd<300*300&&G.darkness(t)>.3||bp&&bd<170*170){a.st='chase';a.tgt=bp;a.until=t+12000}}
        if(a.k===1){for(const p of P.values())if(!p.dead&&near(p,a,150)){a.st='flee';a.tgt=p;a.until=t+3000}}
        if(t>a.wt){a.wt=t+3000+rnd()*4000;a.tx=a.x+(rnd()-.5)*400;a.ty=a.y+(rnd()-.5)*400}gx=a.tx;gy=a.ty}
      if(a.st==='flee'&&a.tgt){sp=A.spd;gx=a.x+(a.x-a.tgt.x);gy=a.y+(a.y-a.tgt.y)}
      if(a.st==='chase'&&a.tgt){sp=A.spd*.95;gx=a.tgt.x;gy=a.tgt.y;if(near(a,a.tgt,A.r+26)&&t>a.bite&&A.dmg){a.bite=t+1000;hurt(a.tgt,A.dmg,'a '+A.n.toLowerCase());fx('blood',a.tgt.x,a.tgt.y)}}
      const dx=gx-a.x,dy=gy-a.y,d=Math.hypot(dx,dy);
      if(d>8){const nx=a.x,ny=a.y;[a.x,a.y]=G.move(a.x,a.y,dx/d*sp*dt,dy/d*sp*dt,A.r,animalSolid,nodeAt);a.aim=Math.atan2(dy,dx);a.mv=Math.hypot(a.x-nx,a.y-ny)>.5;if(!a.mv&&a.st==='wander')a.wt=0}else a.mv=false}
    for(const s of shots.values()){
      if(s.fuse){const st=Math.min(s.left,Math.hypot(s.vx,s.vy)*dt);if(st>0){const nx=s.x+s.vx*dt,ny=s.y+s.vy*dt;if(!solid(tileOf(nx),tileOf(ny))){s.x=nx;s.y=ny}s.left-=st}
        if(t>=s.fuse){shots.delete(s.id);fx('boom',s.x,s.y);
          for(const st2 of[...S.values()]){const cx=st2.tx*T+T/2,cy=st2.ty*T+T/2,d=Math.hypot(cx-s.x,cy-s.y);if(d<T*1.6)hitStruct(st2,s.dmg*(1-d/(T*2.2)),s.by,true)}
          for(const p of P.values())if(!p.dead){const d=Math.hypot(p.x-s.x,p.y-s.y);if(d<150)hurt(p,70*(1-d/150),s.by.name)}
          for(const a of[...animals.values()]){const d=Math.hypot(a.x-s.x,a.y-s.y);if(d<150)hitAnimal(a,90,s.by)}}
        continue}
      const steps=Math.ceil(Math.hypot(s.vx,s.vy)*dt/16);let gone=false;
      for(let k=0;k<steps&&!gone;k++){s.x+=s.vx*dt/steps;s.y+=s.vy*dt/steps;s.left-=Math.hypot(s.vx,s.vy)*dt/steps;
        if(s.left<=0){gone=true;break}
        const tx=tileOf(s.x),ty=tileOf(s.y),st=grid.get(idx(tx,ty));if(st&&ITEMS[st.k].solid&&!(ITEMS[st.k].door&&st.open)){hitStruct(st,2,s.by);gone=true;break}
        const n=nodeAt(tx,ty);if(n&&n.r&&(n.x-s.x)**2+(n.y-s.y)**2<n.r*n.r){fx('gather',s.x,s.y,{n:NODE[n.k].k});gone=true;break}
        for(const p of P.values()){if(p===s.by||p.dead)continue;if((p.x-s.x)**2+(p.y-s.y)**2<20*20){hurt(p,s.dmg,s.by.name);fx('blood',p.x,p.y);gone=true;break}}
        if(gone)break;
        for(const a of animals.values()){if((a.x-s.x)**2+(a.y-s.y)**2<(AK[a.k].r+4)**2){hitAnimal(a,s.dmg,s.by);gone=true;break}}}
      if(gone){shots.delete(s.id);if(s.k==='bow'&&rnd()<.5)dropAt(s.x,s.y,[['arrow',1]],1,60e3)}}
    if(snapAcc>=.1){snapAcc=0;snap(t)}
  }
  function snap(t){
    for(const p of P.values()){
      const v=(o,r)=>Math.abs(o.x-p.x)<(r||VIEW)&&Math.abs(o.y-p.y)<(r||VIEW)*.8;
      const pl=[],who=[];for(const q of P.values()){if(q.dead||!v(q))continue;const sl=q.inv&&q.inv[q.sel];
        pl.push([q.id,Math.round(q.x),Math.round(q.y),+q.aim.toFixed(2),sl?sl[0]:'',Math.round(q.hp),t-q.swing<260?1:0]);
        if(!p.seen.has(q.id)){p.seen.add(q.id);who.push([q.id,q.name,q.look])}}
      const an=[];for(const a of animals.values())if(v(a))an.push([a.id,a.k,Math.round(a.x),Math.round(a.y),+a.aim.toFixed(2),Math.round(a.hp/AK[a.k].hp*100),a.mv?1:0]);
      const en=[];for(const e of ents.values())if(v(e))en.push([e.id,e.k,Math.round(e.x),Math.round(e.y)]);
      const sh=[];for(const s of shots.values())if(v(s))sh.push([s.id,s.k,Math.round(s.x),Math.round(s.y),Math.round(s.vx),Math.round(s.vy)]);
      const o={t:'wd.s',p:pl,a:an,e:en,sh,me:[Math.round(p.x),Math.round(p.y),Math.round(p.hp),Math.round(p.food),Math.round(p.water)],q:p.q.length?[p.q[0].r,+(1-p.q[0].left/p.q[0].tot).toFixed(2),p.q.length]:null,on:P.size};
      if(who.length)o.who=who;if(p.invD){o.inv=p.inv;p.invD=false}
      p.c.send(o)}}
  setInterval(()=>{try{tick()}catch(e){console.error('wild tick',e&&e.stack)}},TICK).unref();

  function msg(c,m){const t=m.t;
    if(t==='wd.join')return join(c,m);
    const p=P.get(c.id);if(!p)return;p.last=now();
    switch(t){
      case'wd.in':{const f=v=>Number.isFinite(+v)?Math.max(-1,Math.min(1,+v)):0;p.mx=f(m.mx);p.my=f(m.my);if(Number.isFinite(+m.a))p.aim=+m.a;p.fire=!!m.f&&!p.dead;const s=m.s|0;if(s>=0&&s<6)p.sel=s;return}
      case'wd.leave':return leave(c);
      case'wd.use':return interact(p,m);
      case'wd.eat':{const i=m.i|0;if(i>=0&&i<INV)use(p,i);return}
      case'wd.mv':return moveItem(p,m);
      case'wd.drop':{const i=m.i|0;if(p.dead||!(i>=0&&i<INV)||!p.inv[i])return;const s=p.inv[i];p.inv[i]=null;p.invD=true;dropAt(p.x+Math.cos(p.aim)*30,p.y+Math.sin(p.aim)*30,[s]);return}
      case'wd.close':p.open=null;return;
      case'wd.craft':return craft(p,m);
      case'wd.cancel':return cancel(p);
      case'wd.place':return place(p,m);
      case'wd.say':return say(p,m);
      case'wd.spawn':return respawn(p,m);
      case'wd.look':{if(/^#[0-9a-f]{6}$/i.test(String(m.col||'')))p.look.col=String(m.col);if(HATS.includes(m.hat))p.look.hat=m.hat;for(const q of P.values())q.seen.delete(p.id);return}
    }}
  function drop(c){if(P.has(c.id))leave(c)}
  function stats(){return{players:P.size,structs:S.size,animals:animals.size,ents:ents.size}}
  return{msg,drop,stats,_:{P,S,ents,animals,shots,world:()=>world,grid,nodeSt}};
};
