'use strict';
const MAXP=16,HATS=['none','beanie','cap','sprout','band','helm','tophat','crown','straw','phones'];
const KINDS=['compact','sedan','taxi','police','sports','muscle','super','van','truck','pickup','swat','bike'];
const PROPS=['wash','club','hotel','garage2','tower'];const WEAPS=['fist','bat','pistol','smg','shotgun'];
module.exports=function(X){
  const {db,clean,BAD,touch}=X;const rooms=[],byConn=new Map();
  const now=()=>Date.now();const send=(c,o)=>{try{c.send(o)}catch(e){}};
  const bad=t=>{const low=String(t).toLowerCase();return(BAD||[]).some(w=>low.includes(w))};
  const nameOf=c=>c.acct?c.acct.name:'Guest-'+String(c.id).slice(-4);
  if(!db.city||typeof db.city!=='object')db.city={};
  const col=v=>/^#[0-9a-f]{6}$/i.test(String(v||''))?String(v):'#4fb3ff';
  const int=(v,lo,hi)=>{v=Math.floor(+v||0);return v<lo?lo:v>hi?hi:v};
  function cleanProg(p,prev){p=p&&typeof p==='object'?p:{};const o={};const lastCash=prev?prev.cash|0:500,lastAt=prev?prev.at||0:0;
    let cash=int(p.cash,0,1e9);const secs=Math.max(1,(now()-lastAt)/1000);const cap=lastCash+60000+secs*1500;if(prev&&cash>cap)cash=Math.floor(cap);o.cash=cash;o.at=now();
    o.garage=(Array.isArray(p.garage)?p.garage:[]).filter(g=>g&&KINDS.includes(g.k)).slice(0,8).map(g=>({k:g.k,col:col(g.col),up:{eng:int(g.up&&g.up.eng,0,3),tire:int(g.up&&g.up.tire,0,3),arm:int(g.up&&g.up.arm,0,3)},nos:Math.max(0,Math.min(4.8,+g.nos||0))}));
    o.props=[...new Set((Array.isArray(p.props)?p.props:[]).map(String))].filter(x=>PROPS.includes(x));
    o.gems=[...new Set((Array.isArray(p.gems)?p.gems:[]).map(n=>int(n,0,24)))];o.stunts=[...new Set((Array.isArray(p.stunts)?p.stunts:[]).map(n=>int(n,0,9)))];
    o.weap={fist:1};if(p.weap&&typeof p.weap==='object')for(const w of WEAPS)if(p.weap[w])o.weap[w]=1;o.ammo={};if(p.ammo&&typeof p.ammo==='object')for(const w of['pistol','smg','shotgun'])o.ammo[w]=int(p.ammo[w],0,5000);
    const s=p.stats&&typeof p.stats==='object'?p.stats:{};o.stats={heists:int(s.heists,0,1e6),races:int(s.races,0,1e6),exports:int(s.exports,0,1e6),fares:int(s.fares,0,1e6)};
    o.heistAt={};if(p.heistAt&&typeof p.heistAt==='object')for(const k of['bank','jewel'])o.heistAt[k]=Math.min(now(),int(p.heistAt[k],0,9e15));o.hasX=p.hasX&&o.gems.length>=25?1:0;return o}
  function pick(){let R=rooms.find(r=>r.P.size<MAXP);if(!R){R={n:rooms.length,P:new Map()};rooms.push(R)}return R}
  function pv(p){return{id:p.id,n:p.name,x:p.x,y:p.y,a:p.a,c:p.car,w:p.w,lk:p.lk,mv:p.mv}}
  function bcast(R,o,skip){for(const p of R.P.values())if(p.c!==skip)send(p.c,o)}
  function join(c,m){leave(c);const R=pick();const a=c.acct;const lk={col:col(m&&m.col),hat:HATS.includes(m&&m.hat)?m.hat:'cap'};
    const p={c,id:c.id,name:nameOf(c),x:0,y:0,a:0,car:null,w:0,lk,mv:0,sayT:0,saveT:0};R.P.set(c,p);byConn.set(c,{R,p});
    const prog=a&&db.city[a.key]?db.city[a.key]:null;send(c,{t:'cy.hello',id:p.id,room:R.n,prog,players:[...R.P.values()].filter(q=>q!==p).map(pv)});bcast(R,{t:'cy.join',p:pv(p)},c);
    if(!R.iv)R.iv=setInterval(()=>{if(!R.P.size){clearInterval(R.iv);R.iv=0;return}const snap={t:'cy.snap',p:[...R.P.values()].map(pv)};bcast(R,snap)},100)}
  function leave(c){const e=byConn.get(c);if(!e)return;byConn.delete(c);const{R,p}=e;R.P.delete(c);bcast(R,{t:'cy.left',id:p.id});if(!R.P.size){if(R.iv){clearInterval(R.iv);R.iv=0}const k=rooms.indexOf(R);if(k>0)rooms.splice(k,1)}}
  function mv(c,m){const e=byConn.get(c);if(!e)return;const p=e.p;const x=+m.x,y=+m.y,a=+m.a;if(!isFinite(x)||!isFinite(y))return;p.x=Math.max(0,Math.min(20000,Math.round(x)));p.y=Math.max(0,Math.min(20000,Math.round(y)));if(isFinite(a))p.a=Math.max(-50,Math.min(50,a));
    p.car=m.c&&KINDS.includes(m.c.k)?{k:m.c.k,col:col(m.c.col)}:null;p.w=int(m.w,0,5);p.mv=m.mv?1:0}
  function say(c,m){const e=byConn.get(c);if(!e)return;const p=e.p;const t=now();if(t<p.sayT)return;const text=clean(m.text,120).trim();if(!text)return;if(bad(text))return send(c,{t:'cy.err',err:'Keep it friendly.'});p.sayT=t+800;bcast(e.R,{t:'cy.say',id:p.id,n:p.name,text})}
  function save(c,m){const a=c.acct;if(!a)return;const e=byConn.get(c);if(e){const t=now();if(t-e.p.saveT<1000)return;e.p.saveT=t}db.city[a.key]=cleanProg(m.p,db.city[a.key]);touch()}
  function msg(c,m){const t=m.t;if(t==='cy.join')return join(c,m);if(t==='cy.leave')return leave(c);if(t==='cy.mv')return mv(c,m);if(t==='cy.say')return say(c,m);if(t==='cy.save')return save(c,m)}
  return{msg,drop:leave,_:{rooms,cleanProg}}};
