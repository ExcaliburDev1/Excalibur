'use strict';
const K=require('./kart/tracks.js');
const {TRACKS,CC,PHYS}=K;
const COLORS=['#e53935','#4f8fd9','#7ac74f','#f2b134','#c56bff','#ff8a3d','#26c6da','#ff7a90'];
const BOTN=['Zippy','Turbo Tom','Maple','Bolt','Nova','Pickles','Rocket','Biscuit','Sprocket','Juniper','Comet','Waffles'];
module.exports=function(X){
  const clean=X.clean||((s,n)=>String(s||'').slice(0,n));const DOOR=K.DOOR;
  const secret=R=>R.solo&&R.track===2&&R.laps===1&&R.cc===150&&R.diff==='hard'&&R.bots&&!R.sp;
  const rooms=new Map(),byConn=new Map();const now=()=>Date.now();let iid=1;
  const code=()=>{let c;do{c=Array.from({length:5},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random()*32)]).join('')}while(rooms.has(c));return c};
  const nameOf=c=>c.acct?c.acct.name:'Guest-'+String(c.id).slice(-4);const send=(c,o)=>{try{c.send(o)}catch(e){}};
  function bcast(R,o){for(const p of R.players)send(p.c,o)}
  function roomMsg(R,p){return{t:'kt.room',code:R.code,pub:R.pub,solo:R.solo,host:R.host,me:p.c.id,track:R.track,laps:R.laps,cc:R.cc,bots:R.bots,diff:R.diff,state:R.state,players:R.players.map(q=>({n:q.name,id:q.c.id,col:q.col})),auto:R.autoAt?Math.max(0,Math.ceil((R.autoAt-now())/1000)):0}}
  function pushRoom(R){for(const p of R.players)send(p.c,roomMsg(R,p))}
  function create(c,o){leave(c);const R={code:code(),pub:!!o.pub,solo:!!o.solo,host:c.id,track:Math.max(0,Math.min(TRACKS.length-1,o.track|0)),laps:Math.max(1,Math.min(5,o.laps|0||3)),cc:CC[o.cc]?+o.cc:100,bots:o.bots!==false,diff:['easy','normal','hard'].includes(o.diff)?o.diff:'normal',sp:typeof o.sp==='function'?o.sp:null,players:[],state:'lobby',karts:[],items:[],boxT:[],autoAt:0,t0:0,firstFin:0,results:[]};
    rooms.set(R.code,R);join(c,R);if(R.solo)start(R);return R}
  function join(c,R){if(!R)return send(c,{t:'kt.err',text:'That room does not exist anymore.'});if(R.players.some(p=>p.c===c))return pushRoom(R);if(R.state!=='lobby')return send(c,{t:'kt.err',text:'That race already started.'});if(R.players.length>=8)return send(c,{t:'kt.err',text:'That room is full.'});leave(c);
    const used=new Set(R.players.map(p=>p.col));const col=COLORS.find(x=>!used.has(x))||COLORS[0];R.players.push({c,name:nameOf(c),col});byConn.set(c,R);if(R.pub&&!R.autoAt)R.autoAt=now()+(R.players.length>=2?10000:15000);pushRoom(R)}
  function leave(c){const R=byConn.get(c);if(!R)return;byConn.delete(c);if(R.sp){const f=R.sp;R.sp=null;try{f(false)}catch(e){}}const i=R.players.findIndex(p=>p.c===c);if(i<0)return;R.players.splice(i,1);const k=R.karts.find(k=>k.c===c);if(k){k.left=true;k.bot=true;k.c=null;k.name+=' (left)'}
    if(!R.players.length){rooms.delete(R.code);return}if(R.host===c.id)R.host=R.players[0].c.id;if(R.state==='lobby')pushRoom(R)}
  function start(R){if(R.state!=='lobby')return;const B=K.build(R.track);R.state='count';R.karts=[];R.items=[];R.boxT=B.boxes.map(()=>0);R.firstFin=0;R.results=[];
    const humans=R.players.slice(0,8);const total=R.bots?8:humans.length;const used=new Set(humans.map(h=>h.col));const freeCols=COLORS.filter(x=>!used.has(x));const names=BOTN.slice().sort(()=>Math.random()-.5);
    for(let s=0;s<total;s++){const g=B.grid[s];const h=humans[s];const k={slot:s,bot:!h,c:h?h.c:null,name:h?h.name:names[s%names.length],col:h?h.col:freeCols.shift()||COLORS[s%8],x:g.x,y:g.y,a:g.a,v:0,lap:0,s:0,idx:0,fin:0,time:0,item:null,spin:0,boost:0,shield:0,lane:(Math.random()-.5)*.5,cp:0,lastSeen:now(),itemT:0,flags:0};
      const nr=K.nearest(B,k.x,k.y,-1);k.idx=nr.i;R.karts.push(k)}
    if(!humans.length)return;R.t0=now()+3500;for(const k of R.karts)if(k.c)send(k.c,{t:'kt.start',track:R.track,laps:R.laps,cc:R.cc,diff:R.diff,bots:R.bots,sp:R.sp?1:0,cd:3.5,me:k.slot,karts:R.karts.map(q=>({slot:q.slot,n:q.name,col:q.col,bot:q.bot?1:0,x:q.x,y:q.y,a:q.a})),solo:R.solo})}
  function rank(R){const L=K.build(R.track).L;return R.karts.slice().sort((a,b)=>{if(a.fin&&b.fin)return a.time-b.time;if(a.fin)return-1;if(b.fin)return 1;return(b.lap*L+b.s)-(a.lap*L+a.s)})}
  function place(R,k){return rank(R).indexOf(k)}
  function giveItem(R,k){if(k.item)return;const rk=place(R,k);k.item=K.itemFor(rk,R.karts.length);k.itemT=now()+1500+Math.random()*4000;if(k.c)send(k.c,{t:'kt.item',k:k.item})}
  function useItem(R,k){const it=k.item;if(!it)return;const B=K.build(R.track);
    if(it==='turbo3'){k.uses=(k.uses||3)-1;if(k.uses>0){k.boost=Math.max(k.boost,1.3);if(k.c)send(k.c,{t:'kt.item',k:'turbo3',n:k.uses});return}k.uses=0;k.item=null;k.boost=Math.max(k.boost,1.3);return}
    k.item=null;const ca=Math.cos(k.a),sa=Math.sin(k.a);
    if(it==='turbo'){k.boost=Math.max(k.boost,1.5);return}
    if(it==='shield'){k.shield=6;return}
    if(it==='goo'){R.items.push({id:iid++,k:'goo',x:k.x-ca*26,y:k.y-sa*26,vx:0,vy:0,life:45,by:k.slot,born:now()});return}
    if(it==='bouncer'){R.items.push({id:iid++,k:'bouncer',x:k.x+ca*26,y:k.y+sa*26,vx:ca*430,vy:sa*430,life:7,by:k.slot,born:now(),idx:k.idx});return}
    if(it==='seeker'){const rk=rank(R);const i=rk.indexOf(k);const tg=i>0?rk[i-1]:rk.find(q=>q!==k&&!q.fin);R.items.push({id:iid++,k:'seeker',x:k.x+ca*26,y:k.y+sa*26,vx:ca*390,vy:sa*390,life:9,by:k.slot,born:now(),tg:tg?tg.slot:-1,idx:k.idx});return}
    if(it==='bomb'){R.items.push({id:iid++,k:'bomb',x:k.x+ca*26,y:k.y+sa*26,vx:ca*330+Math.cos(k.a)*k.v*.3,vy:sa*330+Math.sin(k.a)*k.v*.3,life:1.6,by:k.slot,born:now(),fly:.6});return}}
  function hit(R,k,kind){if(k.shield>0||k.fin)return false;k.spin=kind==='bomb'?1.6:1.15;k.v*=.25;if(k.c)send(k.c,{t:'kt.hit',kind});return true}
  function botTick(R,k,dt,B){const T=B.T;const sp=PHYS.max*CC[R.cc].sp*({easy:.86,normal:1,hard:1.1})[R.diff];
    if(k.spin>0){k.spin-=dt;k.v=Math.max(0,k.v-300*dt);k.a+=dt*9}else{
      const look=Math.max(4,Math.round(k.v/14));const j=(k.idx+look)%B.N;const p=B.pts[j];const tx=p[0]-B.ty[j]*k.lane*T.w,ty=p[1]+B.tx[j]*k.lane*T.w;
      let want=Math.atan2(ty-k.y,tx-k.x);let da=want-k.a;while(da>Math.PI)da-=Math.PI*2;while(da<-Math.PI)da+=Math.PI*2;k.a+=Math.max(-1,Math.min(1,da*3))*PHYS.turn*1.1*dt;
      const j2=(k.idx+look*3)%B.N;let curv=Math.abs(Math.atan2(B.tx[k.idx]*B.ty[j2]-B.ty[k.idx]*B.tx[j2],B.tx[k.idx]*B.tx[j2]+B.ty[k.idx]*B.ty[j2]));let target=sp*(1-Math.min(.22,curv*.16));
      const lead=rank(R).find(q=>!q.bot);if(lead){const L=B.L;const gap=(k.lap*L+k.s)-(lead.lap*L+lead.s);if(gap>700)target*=.92;else if(gap<-500)target*=1.1}
      if(k.boost>0)target*=PHYS.boost;if(k.shield>0)target*=1.15;k.v+=Math.sign(target-k.v)*Math.min(Math.abs(target-k.v),PHYS.acc*dt);if(Math.random()<dt*.2)k.lane=Math.max(-.32,Math.min(.32,k.lane+(Math.random()-.5)*.3));
      if(k.item&&now()>k.itemT)useItem(R,k)}
    let nx=k.x+Math.cos(k.a)*k.v*dt,ny=k.y+Math.sin(k.a)*k.v*dt;const nr=K.nearest(B,nx,ny,k.idx);const z=K.zone(B,nr.d);
    if(z===3){const p=B.pts[nr.i];k.x=p[0];k.y=p[1];k.a=Math.atan2(B.ty[nr.i],B.tx[nr.i]);k.v=0;}else{k.x=nx;k.y=ny;if(z===2)k.v=Math.min(k.v,PHYS.max*PHYS.off)}progress(R,k,nr,B)}
  function progress(R,k,nr,B){const prev=k.idx;k.idx=nr.i;const N=B.N;const q=Math.floor(nr.i/N*4);if(prev>N*.85&&nr.i<N*.15){if(k.cp===3){k.lap++;k.cp=0;if(k.lap>=R.laps&&!k.fin)finish(R,k)}}else if(prev<N*.15&&nr.i>N*.85){if(k.cp===0&&k.lap>0){k.cp=3;k.lap--}}else if(q===k.cp+1)k.cp=q;k.s=B.cum[nr.i]}
  function finish(R,k){k.fin=1;k.time=now()-R.t0;if(!R.firstFin)R.firstFin=now();const pl=rank(R).filter(q=>q.fin).indexOf(k);if(k.c)send(k.c,{t:'kt.fin',place:pl+1,time:k.time})}
  function itemsTick(R,dt,B){const t=now();for(let i=R.items.length-1;i>=0;i--){const it=R.items[i];it.life-=dt;let gone=it.life<=0;
      if(it.k==='seeker'){const tg=R.karts.find(q=>q.slot===it.tg);if(tg&&!tg.fin){const dx=tg.x-it.x,dy=tg.y-it.y,d=Math.hypot(dx,dy);let ang=Math.atan2(it.vy,it.vx);let want;if(d<260)want=Math.atan2(dy,dx);else{const nr=K.nearest(B,it.x,it.y,it.idx);it.idx=nr.i;const j=(nr.i+8)%B.N;want=Math.atan2(B.pts[j][1]-it.y,B.pts[j][0]-it.x)}let da=want-ang;while(da>Math.PI)da-=Math.PI*2;while(da<-Math.PI)da+=Math.PI*2;ang+=Math.max(-5*dt,Math.min(5*dt,da));const sp=Math.hypot(it.vx,it.vy);it.vx=Math.cos(ang)*sp;it.vy=Math.sin(ang)*sp}}
      if(it.k!=='goo'){it.x+=it.vx*dt;it.y+=it.vy*dt}
      if(it.k==='bomb'){it.fly-=dt;if(it.fly<=0){it.vx*=.9;it.vy*=.9}if(it.life<=.05){gone=true;for(const k of R.karts)if(Math.hypot(k.x-it.x,k.y-it.y)<80)hit(R,k,'bomb');bcast(R,{t:'kt.boom',x:Math.round(it.x),y:Math.round(it.y)})}}
      if(it.k==='bouncer'||it.k==='seeker'){const nr=K.nearest(B,it.x,it.y,it.idx==null?-1:it.idx);it.idx=nr.i;if(nr.d>B.T.w/2+18){if(it.k==='seeker'){gone=true}else{const nxv=-B.ty[nr.i]*Math.sign(nr.side),nyv=B.tx[nr.i]*Math.sign(nr.side);const dot=it.vx*nxv+it.vy*nyv;if(dot>0){it.vx-=2*dot*nxv;it.vy-=2*dot*nyv}}}}
      if(!gone&&!(it.k==='bomb'&&it.fly>0)){for(const k of R.karts){if(k.fin)continue;if(k.slot===it.by&&t-it.born<500)continue;const r=it.k==='goo'?20:it.k==='bomb'?26:22;if(Math.hypot(k.x-it.x,k.y-it.y)<r){if(it.k==='bomb'){it.life=.04;continue}hit(R,k,it.k);gone=true;break}}}
      for(let j=0;j<R.items.length&&!gone;j++){const o=R.items[j];if(o===it||o.k==='bomb')continue;if((it.k==='bouncer'||it.k==='seeker')&&Math.hypot(o.x-it.x,o.y-it.y)<18){R.items.splice(j,1);if(j<i)i--;gone=true}}
      if(gone){const idx=R.items.indexOf(it);if(idx>=0)R.items.splice(idx,1)}}}
  function tick(dt){const t=now();for(const R of rooms.values()){
      if(R.state==='lobby'){if(R.autoAt&&t>=R.autoAt){R.autoAt=0;start(R)}else if(R.autoAt&&t-(R.lp||0)>1000){R.lp=t;pushRoom(R)}continue}
      if(R.state==='done'){if(t>=R.backAt){R.state='lobby';R.karts=[];if(R.solo||!R.players.length){for(const p of R.players)byConn.delete(p.c);rooms.delete(R.code)}else{R.autoAt=R.pub?t+15000:0;pushRoom(R)}}continue}
      const B=K.build(R.track);if(R.state==='count'){if(t>=R.t0)R.state='race';else{snap(R,dt);continue}}
      for(let i=0;i<R.boxT.length;i++)if(R.boxT[i]&&t>=R.boxT[i])R.boxT[i]=0;
      for(const k of R.karts){if(k.fin){if(k.bot){k.v=Math.max(0,k.v-200*dt);k.x+=Math.cos(k.a)*k.v*dt;k.y+=Math.sin(k.a)*k.v*dt}continue}
        if(k.boost>0)k.boost-=dt;if(k.shield>0)k.shield-=dt;
        if(k.bot)botTick(R,k,dt,B);
        for(let i=0;i<B.boxes.length;i++){if(R.boxT[i])continue;const bx=B.boxes[i];if(Math.hypot(k.x-bx.x,k.y-bx.y)<22){R.boxT[i]=t+3000;giveItem(R,k)}}
        if(k.bot)for(const pd of B.pads)if(Math.hypot(k.x-pd.x,k.y-pd.y)<24)k.boost=Math.max(k.boost,1)}
      itemsTick(R,dt,B);
      const humans=R.karts.filter(k=>!k.bot);const allDone=humans.every(k=>k.fin)||!humans.length;if(allDone||(R.firstFin&&t-R.firstFin>30000)||t-R.t0>12*60e3){results(R);continue}
      snap(R,dt)}}
  function results(R){const rk=rank(R);const rows=rk.map((k,i)=>({n:k.name,col:k.col,bot:k.bot?1:0,time:k.fin?k.time:0,place:i+1,slot:k.slot}));R.state='done';R.backAt=now()+12000;bcast(R,{t:'kt.res',rows,track:R.track,sp:R.sp?1:0});if(R.sp){const f=R.sp;R.sp=null;const me=rows.find(x=>!x.bot);try{f(!!me&&me.place===1&&me.time>0)}catch(e){}}}
  function snap(R,dt){R.st=(R.st||0)+dt;if(R.st<.066)return;R.st=0;const rk=rank(R);
    const k=R.karts.map(q=>[q.slot,Math.round(q.x*10)/10,Math.round(q.y*10)/10,+q.a.toFixed(3),Math.round(q.v),(q.spin>0?1:0)|(q.boost>0?2:0)|(q.shield>0?4:0)|(q.drift?8:0)|(q.fin?16:0)|(q.dd>0?32:0),q.lap]);
    bcast(R,{t:'kt.s',k,it:R.items.map(i=>[i.id,i.k,Math.round(i.x),Math.round(i.y),i.k==='bomb'?+(i.fly>0?i.fly:0).toFixed(2):0]),bx:R.boxT.map(x=>x?1:0),rk:rk.map(q=>q.slot),go:R.state==='race'?1:0})}
  function state(c,m){const R=byConn.get(c);if(!R||R.state!=='race')return;const k=R.karts.find(q=>q.c===c);if(!k||k.fin)return;const B=K.build(R.track);
    const x=+m.x,y=+m.y;if(!isFinite(x)||!isFinite(y))return;const dt=(now()-k.lastSeen)/1000;k.lastSeen=now();const jump=Math.hypot(x-k.x,y-k.y);if(jump>Math.max(80,PHYS.max*1.8*Math.max(.05,dt)+60)&&k.spin<=0)return send(c,{t:'kt.fix',x:k.x,y:k.y,a:k.a});
    k.x=x;k.y=y;k.a=+m.a||0;k.v=Math.max(-PHYS.rev,Math.min(PHYS.max*2,+m.v||0));k.drift=m.d?1:0;k.dd=m.dd?1:0;if(m.bo)k.boost=Math.max(k.boost,.15);const nr=K.nearest(B,x,y,k.idx);progress(R,k,nr,B);if(k.spin>0)k.spin-=dt}
  function msg(c,m){switch(m.t){
      case'kt.quick':{const R=[...rooms.values()].find(r=>r.pub&&r.state==='lobby'&&r.players.length<8);if(R)join(c,R);else create(c,{pub:true,track:Math.floor(Math.random()*TRACKS.length),laps:3,cc:100,bots:true});return}
      case'kt.create':return void create(c,{pub:false,track:m.track,laps:m.laps,cc:m.cc,bots:m.bots!==false,diff:m.diff});
      case'kt.solo':return void create(c,{solo:true,track:m.track,laps:m.laps,cc:m.cc,bots:m.bots!==false,diff:m.diff});
      case'kt.join':return join(c,rooms.get(String(m.code||'').toUpperCase().trim()));
      case'kt.leave':leave(c);return send(c,{t:'kt.left'});
      case'kt.cfg':{const R=byConn.get(c);if(!R||R.host!==c.id||R.state!=='lobby'||R.pub)return;if(m.track!=null)R.track=Math.max(0,Math.min(TRACKS.length-1,m.track|0));if(m.laps!=null)R.laps=Math.max(1,Math.min(5,m.laps|0));if(CC[m.cc])R.cc=+m.cc;if(m.bots!=null)R.bots=!!m.bots;if(['easy','normal','hard'].includes(m.diff))R.diff=m.diff;pushRoom(R);return}
      case'kt.begin':{const R=byConn.get(c);if(!R||R.host!==c.id)return;if(!R.bots&&R.players.length<2)return send(c,{t:'kt.err',text:'Turn on bots or wait for a second racer.'});start(R);return}
      case'kt.st':return state(c,m);
      case'kt.void':{const R=byConn.get(c);if(!R||!secret(R)||R.state!=='race')return;const k=R.karts.find(q=>q.c===c);if(!k||Math.hypot(k.x-DOOR[0],k.y-DOOR[1])>160)return;if(X.gl)X.gl.set(c,1);leave(c);send(c,{t:'kt.void'});return}
      case'kt.use':{const R=byConn.get(c);if(!R||R.state!=='race')return;const k=R.karts.find(q=>q.c===c);if(k&&!k.fin&&k.spin<=0)useItem(R,k);return}
      case'kt.box':{const R=byConn.get(c);if(!R||R.state!=='race')return;const k=R.karts.find(q=>q.c===c);const B=K.build(R.track);const i=m.i|0;const bx=B.boxes[i];if(!k||!bx||R.boxT[i])return;if(Math.hypot(k.x-bx.x,k.y-bx.y)<60){R.boxT[i]=now()+3000;giveItem(R,k)}return}
    }}
  let last=now();const iv=setInterval(()=>{const t=now();const dt=Math.min(.1,(t-last)/1000);last=t;try{tick(dt)}catch(e){console.error('kart tick',e)}},33);if(iv.unref)iv.unref();
  function special(c,cb){const R=create(c,{solo:true,track:Math.floor(Math.random()*TRACKS.length),laps:1,cc:100,bots:true,diff:'normal',sp:cb});return R}
  return{msg,drop:leave,_:{rooms,tick,special}};
};
