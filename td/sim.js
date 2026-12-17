(function(root){
'use strict';
const W=20,H=12;
const MAPS=[
  {id:'meadow',n:'Green Meadow',theme:'grass',paths:[[[-1,2],[5,2],[5,8],[10,8],[10,3],[15,3],[15,9],[20,9]]],water:[],dens:.08},
  {id:'river',n:'Riverbend',theme:'grass',paths:[[[-1,6],[3,6],[3,2],[8,2],[8,9],[12,9],[12,4],[16,4],[16,7],[20,7]]],water:[[0,9,3,3],[13,0,3,2],[17,9,3,3],[5,4,2,3]],dens:.06},
  {id:'twin',n:'Twin Pass',theme:'autumn',paths:[[[-1,2],[6,2],[6,5],[13,5],[13,10],[20,10]],[[-1,9],[4,9],[4,7],[9,7],[9,5],[13,5],[13,10],[20,10]]],water:[],dens:.07},
  {id:'frost',n:'Frost Ridge',theme:'snow',paths:[[[3,-1],[3,9],[7,9],[7,2],[11,2],[11,9],[15,9],[15,2],[20,2]]],water:[[17,6,3,3]],dens:.07},
  {id:'canyon',n:'Dry Canyon',theme:'desert',paths:[[[-1,5],[6,5],[6,1],[13,1],[13,10],[17,10],[17,5],[20,5]]],water:[],dens:.13},
  {id:'lava',n:'Lava Keep',theme:'lava',paths:[[[-1,1],[18,1],[18,10],[2,10],[2,4],[14,4],[14,7],[7,7]]],water:[[8,8,3,1],[0,6,1,3]],dens:.05}
];
const L=(o)=>o;
const TOWERS={
  archer:{n:'Archer',d:'Quick arrows. Hits flying enemies.',cost:70,air:1,dmg:'phys',proj:'arrow',col:'#7ac74f',lv:[
    L({d:11,r:3.2,f:1.6}),L({d:18,r:3.3,f:1.9,u:90}),L({d:28,r:3.6,f:2.2,u:160}),L({d:38,r:3.9,f:3,u:300,multi:2})]},
  cannon:{n:'Cannon',d:'Slow shots that blast groups. Cannot hit flyers.',cost:120,air:0,dmg:'phys',proj:'ball',col:'#8a8f99',lv:[
    L({d:32,r:2.6,f:.7,s:.9}),L({d:50,r:2.7,f:.75,s:1,u:140}),L({d:78,r:2.9,f:.8,s:1.15,u:240}),L({d:122,r:3.1,f:.85,s:1.35,u:420,stun:.4})]},
  frost:{n:'Frost',d:'Chills enemies so they walk slower.',cost:100,air:1,dmg:'magic',proj:'ice',col:'#7fd8ff',lv:[
    L({d:5,r:2.6,f:1,slow:.4,st:1.6}),L({d:9,r:2.8,f:1.1,slow:.5,st:1.8,u:110}),L({d:14,r:3,f:1.2,slow:.6,st:2,u:200}),L({d:20,r:3.2,f:1.3,slow:.7,st:2.2,u:340,s:.8})]},
  mage:{n:'Mage',d:'Magic orbs that ignore armor.',cost:150,air:1,dmg:'magic',proj:'orb',col:'#a77bff',lv:[
    L({d:38,r:3,f:1}),L({d:58,r:3.1,f:1.05,u:150}),L({d:88,r:3.3,f:1.1,u:260}),L({d:140,r:3.5,f:1.2,u:450,multi:2})]},
  tesla:{n:'Tesla',d:'Lightning that jumps between enemies.',cost:180,air:1,dmg:'phys',proj:'zap',col:'#ffd84a',lv:[
    L({d:20,r:2.4,f:.9,ch:3}),L({d:30,r:2.5,f:.95,ch:4,u:170}),L({d:45,r:2.7,f:1,ch:5,u:280}),L({d:68,r:2.9,f:1.1,ch:7,u:480})]},
  sniper:{n:'Sniper',d:'Huge damage from very far away.',cost:200,air:1,dmg:'phys',proj:'shot',col:'#e85d4a',lv:[
    L({d:112,r:6,f:.4}),L({d:175,r:6.5,f:.42,u:180}),L({d:275,r:7,f:.45,u:300}),L({d:450,r:7.5,f:.5,u:520,pierce:1})]},
  mine:{n:'Gold Mine',d:'Makes gold at the end of every wave.',cost:150,air:0,col:'#f2c230',lv:[
    L({inc:25}),L({inc:45,u:130}),L({inc:70,u:200}),L({inc:100,u:300})]}
};
const TORDER=['archer','cannon','frost','mage','tesla','sniper','mine'];
const ENEMIES={
  blob:{n:'Blob',hp:40,sp:1.1,b:7,col:'#7ad06b'},
  runner:{n:'Scuttler',hp:30,sp:2,b:7,col:'#f2a03a'},
  brute:{n:'Brute',hp:170,sp:.75,ar:.25,b:15,lv:2,col:'#c0504d'},
  bat:{n:'Bat',hp:45,sp:1.5,air:1,b:10,col:'#6b5a8e'},
  mender:{n:'Mender',hp:90,sp:1,heal:2.5,b:14,col:'#59c9a5'},
  splitter:{n:'Splitter',hp:120,sp:1,split:'mini',b:10,col:'#b86bd6'},
  mini:{n:'Blobling',hp:30,sp:1.5,b:3,col:'#d79bf0'},
  knight:{n:'Knight',hp:240,sp:.8,ar:.5,b:20,lv:2,col:'#9aa7b8'},
  golem:{n:'Golem',hp:280,sp:.7,mr:.6,b:20,lv:2,col:'#8d7b68'},
  ogre:{n:'Ogre King',hp:1700,sp:.55,ar:.3,b:255,lv:10,boss:1,col:'#6fa35a'},
  drake:{n:'Storm Drake',hp:2400,sp:.7,air:1,b:340,lv:10,boss:1,col:'#4f8fd9'},
  lich:{n:'Lich Lord',hp:3600,sp:.5,mr:.4,summon:'blob',b:510,lv:15,boss:1,col:'#7b5ea7'}
};
const SENDS=[['blob',15,1],['runner',20,1],['bat',40,3],['brute',60,4],['mender',70,4],['knight',120,8],['golem',160,10]];
const DIFF={easy:{n:'Easy',hp:.8,gold:320,lives:30},normal:{n:'Normal',hp:1,gold:250,lives:20},hard:{n:'Hard',hp:1.25,gold:230,lives:15}};
const WAVES=30,BREAK=15;
function rng(s){let a=s>>>0||1;return()=>{a^=a<<13;a>>>=0;a^=a>>17;a^=a<<5;a>>>=0;return a/4294967296}}
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function buildMap(m){const path=new Set(),polys=[];
  for(const p of m.paths){const pts=[],cum=[0];for(let i=0;i<p.length;i++){pts.push([p[i][0]+.5,p[i][1]+.5]);if(i)cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]))}
    for(let i=1;i<p.length;i++){const[a,b]=[p[i-1],p[i]];const dx=Math.sign(b[0]-a[0]),dy=Math.sign(b[1]-a[1]);let x=a[0],y=a[1];for(;;){if(x>=0&&y>=0&&x<W&&y<H)path.add(y*W+x);if(x===b[0]&&y===b[1])break;x+=dx;y+=dy}}
    polys.push({pts,cum,len:cum[cum.length-1]})}
  const water=new Set();for(const[x0,y0,w,h]of m.water)for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++)if(!path.has(y*W+x))water.add(y*W+x);
  const deco=new Map();const r=rng(hash(m.id));for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(path.has(i)||water.has(i))continue;let nearPath=false;for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++)if(path.has((y+oy)*W+x+ox)&&x+ox>=0&&x+ox<W)nearPath=true;if(r()<m.dens*(nearPath?.4:1))deco.set(i,r()<.6?'tree':'rock')}
  const free=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&!path.has(y*W+x)&&!water.has(y*W+x)&&!deco.has(y*W+x);
  return{m,path,water,deco,polys,free}}
function posAt(poly,d){const{pts,cum}=poly;if(d<=0)return[pts[0][0],pts[0][1],Math.atan2(pts[1][1]-pts[0][1],pts[1][0]-pts[0][0])];let i=1;while(i<cum.length-1&&cum[i]<d)i++;const t=Math.min(1,(d-cum[i-1])/((cum[i]-cum[i-1])||1));const a=pts[i-1],b=pts[i];return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,Math.atan2(b[1]-a[1],b[0]-a[0])]}
function waveDef(n){const g=[];const boss=n%10===0;
  if(boss){const k=['ogre','drake','lich'][((n/10)-1)%3];g.push({t:k,c:1+Math.floor((n-1)/30),gap:3});g.push({t:n>=20?'knight':'brute',c:4+Math.floor(n/5),gap:1.2,delay:3})}
  else{const pool=['blob'];if(n>=3)pool.push('runner');if(n>=5)pool.push('bat');if(n>=6)pool.push('brute');if(n>=8)pool.push('mender');if(n>=9)pool.push('splitter');if(n>=12)pool.push('knight');if(n>=14)pool.push('golem');
    const total=6+Math.round(n*1.3);const kinds=pool.slice(-3);if(n%4===0)kinds.push('runner');if(n%3===0&&n>=5)kinds.push('bat');
    let left=total;kinds.forEach((k,i)=>{const c=i===kinds.length-1?left:Math.max(2,Math.round(total/kinds.length));left-=c;if(c>0)g.push({t:k,c,gap:ENEMIES[k].sp>1.6?.45:k==='brute'||k==='knight'||k==='golem'?1.1:.7,delay:i?1.5:0})})}
  return g}
function hpMul(n,diff,np){return(1+.1*(n-1)+.0036*(n-1)*(n-1))*(DIFF[diff]||DIFF.normal).hp*(1+.6*(Math.max(1,np)-1))}
function makeBoard(mapIdx,seed){const M=MAPS[mapIdx]||MAPS[0];const B=buildMap(M);return{mi:mapIdx,B,tw:new Map(),en:new Map(),q:[],hits:[],ev:[],lives:0,leak:0,tid:1,eid:1,dirty:true,kills:0}}
function stat(t){return TOWERS[t.k].lv[t.lv]}
function towerTarget(bd,t,st,T){let best=null,bv=-1e9;const tx=t.x+.5,ty=t.y+.5,r2=st.r*st.r;
  for(const e of bd.en.values()){if(e.air&&!T.air)continue;if(e.hp<=0)continue;const dx=e.x-tx,dy=e.y-ty,dd=dx*dx+dy*dy;if(dd>r2)continue;let v;switch(t.tm){case'last':v=-e.d;break;case'strong':v=e.hp;break;case'close':v=-dd;break;default:v=e.d}if(v>bv){bv=v;best=e}}return best}
function damage(e,amt,kind,st){if(kind==='phys'&&!(st&&st.pierce))amt*=1-(e.ar||0);if(kind==='magic')amt*=1-(e.mr||0);e.hp-=amt}
function spawnEnemy(bd,k,pi,d,hm){const E=ENEMIES[k];const e={id:bd.eid++,k,pi:pi%bd.B.polys.length,d:d||0,hp:E.hp*hm,mx:E.hp*hm,sp:E.sp,ar:E.ar||0,mr:E.mr||0,air:E.air||0,slow:0,slowT:0,stun:0,x:0,y:0,sum:0};const p=posAt(bd.B.polys[e.pi],e.d);e.x=p[0];e.y=p[1];bd.en.set(e.id,e);return e}
function stepBoard(bd,dt,ctx){const now=ctx.time;
  for(let i=bd.q.length-1;i>=0;i--){const s=bd.q[i];if(s.at<=now){bd.q.splice(i,1);spawnEnemy(bd,s.t,s.pi,0,s.hm)}}
  for(const e of bd.en.values())e.healed=0;
  for(const e of bd.en.values()){const E=ENEMIES[e.k];if(e.slowT>0){e.slowT-=dt;if(e.slowT<=0)e.slow=0}if(e.stun>0){e.stun-=dt;continue}
    e.d+=e.sp*(1-e.slow)*dt;const poly=bd.B.polys[e.pi];if(e.d>=poly.len){bd.en.delete(e.id);const lv=E.lv||1;bd.lives-=lv;bd.leak+=lv;ctx.onLeak&&ctx.onLeak(bd,e,lv);continue}
    const p=posAt(poly,e.d);e.x=p[0];e.y=p[1];
    if(E.heal){for(const o of bd.en.values())if(o!==e&&!ENEMIES[o.k].boss&&!o.healed&&Math.abs(o.x-e.x)<1.6&&Math.abs(o.y-e.y)<1.6){o.hp=Math.min(o.mx,o.hp+E.heal*dt*(o.mx/100));o.healed=1}}
    if(E.summon){e.sum+=dt;if(e.sum>4){e.sum=0;for(let k=0;k<3;k++)spawnEnemy(bd,E.summon,e.pi,Math.max(0,e.d-.3-k*.4),ctx.hm*.8)}}}
  for(let i=bd.hits.length-1;i>=0;i--){const h=bd.hits[i];if(h.at>now)continue;bd.hits.splice(i,1);const e=bd.en.get(h.e);const cx=e?e.x:h.x,cy=e?e.y:h.y;
    if(h.s){for(const o of bd.en.values()){if(o.air&&!h.air)continue;if(Math.hypot(o.x-cx,o.y-cy)<=h.s){damage(o,h.d,h.kind,h.st);if(h.slow){o.slow=Math.max(o.slow,h.slow);o.slowT=Math.max(o.slowT,h.stt)}if(h.stun&&!ENEMIES[o.k].boss)o.stun=Math.max(o.stun,h.stun)}}}
    else if(e){damage(e,h.d,h.kind,h.st);if(h.slow){e.slow=Math.max(e.slow,h.slow*(ENEMIES[e.k].boss?.5:1));e.slowT=Math.max(e.slowT,h.stt)}}}
  for(const t of bd.tw.values()){const T=TOWERS[t.k];if(t.k==='mine')continue;const st=stat(t);t.cd-=dt;if(t.cd>0)continue;
    const tg=towerTarget(bd,t,st,T);if(!tg){t.cd=0;continue}t.cd=1/st.f;const tx=t.x+.5,ty=t.y+.5;t.ang=Math.atan2(tg.y-ty,tg.x-tx);
    if(t.k==='tesla'){let cur=tg,hit=new Set([tg.id]),chain=[[tg.id]];damage(tg,st.d,'phys');for(let c=1;c<st.ch;c++){let nb=null,nd=2.2;for(const o of bd.en.values()){if(hit.has(o.id)||o.hp<=0)continue;const dd=Math.hypot(o.x-cur.x,o.y-cur.y);if(dd<nd){nd=dd;nb=o}}if(!nb)break;hit.add(nb.id);damage(nb,st.d*.85,'phys');chain.push([nb.id]);cur=nb}bd.ev.push([t.id,[...hit],'zap']);continue}
    if(t.k==='sniper'){damage(tg,st.d,'phys',st);bd.ev.push([t.id,tg.id,'shot']);continue}
    const targets=[tg];if(st.multi>1){for(const o of bd.en.values()){if(targets.length>=st.multi)break;if(o===tg||(o.air&&!T.air))continue;if(Math.hypot(o.x-tx,o.y-ty)<=st.r)targets.push(o)}}
    for(const e of targets){const dist=Math.hypot(e.x-tx,e.y-ty);const sp=t.k==='cannon'?7:t.k==='mage'?9:12;bd.hits.push({at:now+dist/sp,e:e.id,x:e.x,y:e.y,d:st.d,kind:T.dmg,s:st.s||0,air:T.air,slow:st.slow||0,stt:st.st||0,stun:st.stun||0,st});bd.ev.push([t.id,e.id,T.proj])}}
  for(const e of[...bd.en.values()]){if(e.hp>0)continue;bd.en.delete(e.id);bd.kills++;const E=ENEMIES[e.k];ctx.onKill&&ctx.onKill(bd,e,E.b);if(E.split)for(let k=0;k<3;k++)spawnEnemy(bd,E.split,e.pi,Math.max(0,e.d-k*.35),ctx.hm)}}
function queueWave(bd,n,time,hm){let t=time;const np=bd.B.polys.length;let pi=0;for(const g of waveDef(n)){t+=g.delay||0;for(let i=0;i<g.c;i++){bd.q.push({t:g.t,at:t,pi:pi++%np,hm});t+=g.gap}}}
const API={W,H,MAPS,TOWERS,TORDER,ENEMIES,SENDS,DIFF,WAVES,BREAK,buildMap,posAt,waveDef,hpMul,makeBoard,stepBoard,queueWave,spawnEnemy,stat};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else root.TDS=API;
})(typeof window!=='undefined'?window:globalThis);
