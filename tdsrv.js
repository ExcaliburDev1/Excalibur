'use strict';
const S=require('./td/sim.js');
const {TOWERS,ENEMIES,SENDS,DIFF,WAVES,BREAK,MAPS}=S;
module.exports=function(X){
  const clean=X.clean||((s,n)=>String(s||'').slice(0,n)),BAD=X.BAD||[];
  const rooms=new Map(),byConn=new Map();
  const now=()=>Date.now();
  const code=()=>{let c;do{c=Array.from({length:5},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random()*32)]).join('')}while(rooms.has(c));return c};
  const nameOf=c=>c.acct?c.acct.name:'Guest-'+String(c.id).slice(-4);
  const send=(c,o)=>{try{c.send(o)}catch(e){}};
  function roomInfo(R){return{t:'td.room',code:R.code,mode:R.mode,map:R.map,diff:R.diff,host:R.host,pub:R.pub,state:R.state,max:R.max,players:R.players.map(p=>({n:p.name,id:p.c.id}))}}
  function bcast(R,o){for(const p of R.players)send(p.c,o)}
  function pushRoom(R){for(const p of R.players)send(p.c,Object.assign(roomInfo(R),{me:p.c.id}))}
  function leave(c,quiet){const R=byConn.get(c);if(!R)return;byConn.delete(c);if(R.sp){const f=R.sp;R.sp=null;R.over=true;try{f(false)}catch(e){}}const i=R.players.findIndex(p=>p.c===c);if(i<0)return;const p=R.players[i];
    if(R.state==='play'&&R.mode==='vs'){const other=R.players.find(q=>q!==p);finish(R,other?R.players.indexOf(other):-1,p.name+' left the match.')}
    R.players.splice(i,1);if(!R.players.length){rooms.delete(R.code);return}if(R.host===c.id)R.host=R.players[0].c.id;
    if(R.state==='play'&&R.mode==='coop'){R.gold.splice(i,1);for(const bd of R.boards)for(const t of bd.tw.values()){if(t.o===i)t.o=0;else if(t.o>i)t.o--}bcast(R,{t:'td.chat',sys:1,text:p.name+' left the game.'});sendTowers(R)}
    else pushRoom(R)}
  function create(c,m){leave(c);const mode=['solo','coop','vs'].includes(m.mode)?m.mode:'solo';const map=Math.max(0,Math.min(MAPS.length-1,m.map|0));const diff=DIFF[m.diff]?m.diff:'normal';
    const R={code:code(),mode,map,diff,host:c.id,pub:mode!=='solo'&&m.pub!==false,state:'lobby',max:mode==='vs'?2:mode==='coop'?4:1,players:[],boards:[],gold:[],inc:[],time:0,wave:0,next:0,speed:1,over:false,snapT:0,made:now(),sp:typeof m.sp==='function'?m.sp:null};
    rooms.set(R.code,R);join(c,R);if(mode==='solo')start(R);return R}
  function join(c,R){if(!R)return send(c,{t:'td.err',text:'That room does not exist anymore.'});if(R.state!=='lobby')return send(c,{t:'td.err',text:'That game already started.'});if(R.players.length>=R.max)return send(c,{t:'td.err',text:'That room is full.'});
    if(byConn.get(c)!==R)leave(c);R.players.push({c,name:nameOf(c)});byConn.set(c,R);pushRoom(R)}
  function start(R){if(R.state!=='lobby')return;if(R.mode==='vs'&&R.players.length<2)return;R.state='play';const np=R.players.length;const D=DIFF[R.diff];
    R.boards=R.mode==='vs'?[S.makeBoard(R.map),S.makeBoard(R.map)]:[S.makeBoard(R.map)];for(const bd of R.boards)bd.lives=R.mode==='coop'?D.lives+5*(np-1):D.lives;
    R.gold=R.players.map(()=>D.gold);R.inc=R.players.map(()=>R.mode==='vs'?20:0);R.time=0;R.wave=0;R.next=R.mode==='solo'?-1:20;R.speed=1;R.over=false;
    if(R.sp){R.gold=[1200];R.boards[0].lives=5;R.wave=7;R.next=25}
    for(let i=0;i<R.players.length;i++){const p=R.players[i];send(p.c,{t:'td.start',mode:R.mode,map:R.map,diff:R.diff,spc:R.sp?1:0,me:i,boards:R.boards.length,names:R.players.map(q=>q.name),lives:R.boards.map(b=>b.lives),code:R.code})}sendTowers(R)}
  function hm(R){return S.hpMul(Math.max(1,R.wave),R.diff,R.mode==='coop'?R.players.length:1)*(R.sp?1.45:1)}
  function startWave(R,early){if(R.over)return;if(R.mode==='solo'||R.mode==='coop'){if(R.wave>=WAVES&&!R.endless)return}
    if(early&&R.next>0){const bonus=Math.round(R.next*3);R.gold=R.gold.map(g=>g+bonus);if(bonus)bcast(R,{t:'td.chat',sys:1,text:'Called the wave early: +'+bonus+' gold.'})}
    R.wave++;const h=hm(R);for(const bd of R.boards)S.queueWave(bd,R.wave,R.time+.5,h);R.next=-2;R.active=true}
  function waveDone(R){R.active=false;const bonus=40+R.wave*5;
    for(let i=0;i<R.players.length;i++){let mine=0;const bd=R.mode==='vs'?R.boards[i]:R.boards[0];for(const t of bd.tw.values())if(t.k==='mine'&&(R.mode!=='coop'||t.o===i))mine+=S.stat(t).inc;R.gold[i]+=bonus+mine+(R.inc[i]||0)}
    if(R.sp||(R.mode==='solo'||R.mode==='coop')&&R.wave>=WAVES){finish(R,0,'won');return}R.next=BREAK}
  function finish(R,winner,why){if(R.over)return;R.over=true;R.state='over';if(R.sp){const f=R.sp;R.sp=null;try{f(why==='won')}catch(e){}}for(let i=0;i<R.players.length;i++){const p=R.players[i];
      const win=R.mode==='vs'?i===winner:why==='won';send(p.c,{t:'td.over',win,wave:R.wave,why,kills:R.boards.reduce((a,b)=>a+b.kills,0),map:R.map,diff:R.diff,mode:R.mode})}
    setTimeout(()=>{if(rooms.get(R.code)===R&&R.state==='over'){R.state='lobby';R.boards=[];if(R.mode==='solo'){for(const p of R.players)byConn.delete(p.c);rooms.delete(R.code)}else pushRoom(R)}},1500)}
  function sendTowers(R){R.boards.forEach((bd,b)=>{const list=[...bd.tw.values()].map(t=>[t.id,t.k,t.x,t.y,t.lv,t.o,t.tm]);bcast(R,{t:'td.tw',b,list})})}
  function boardOf(R,i){return R.mode==='vs'?R.boards[i]:R.boards[0]}
  function act(c,m){const R=byConn.get(c);if(!R||R.state!=='play'||R.over)return;const i=R.players.findIndex(p=>p.c===c);if(i<0)return;const bd=boardOf(R,i);const no=t=>send(c,{t:'td.no',text:t});
    switch(m.t){
      case'td.build':{const k=String(m.k||'');const T=TOWERS[k];if(!T)return;const x=m.x|0,y=m.y|0;if(!bd.B.free(x,y))return no('You cannot build there.');for(const t of bd.tw.values())if(t.x===x&&t.y===y)return no('Something is already built there.');
        if(R.gold[i]<T.cost)return no('Not enough gold.');R.gold[i]-=T.cost;const t={id:bd.tid++,k,x,y,lv:0,cd:0,o:i,tm:'first',ang:0,spent:T.cost};bd.tw.set(t.id,t);sendTowers(R);return}
      case'td.up':{const t=bd.tw.get(m.id|0);if(!t)return;const T=TOWERS[t.k];if(t.lv>=T.lv.length-1)return no('That tower is fully upgraded.');const cost=T.lv[t.lv+1].u;if(R.gold[i]<cost)return no('Not enough gold.');R.gold[i]-=cost;t.lv++;t.spent+=cost;sendTowers(R);return}
      case'td.sell':{const t=bd.tw.get(m.id|0);if(!t)return;if(R.mode==='coop'&&t.o!==i)return no('Only the player who built it can sell it.');bd.tw.delete(t.id);R.gold[i]+=Math.floor(t.spent*.7);sendTowers(R);return}
      case'td.tm':{const t=bd.tw.get(m.id|0);if(!t||!['first','last','strong','close'].includes(m.m))return;t.tm=m.m;sendTowers(R);return}
      case'td.go':{if(R.active)return;if(R.mode==='vs'&&R.next<0)return;startWave(R,R.next>0);return}
      case'td.speed':{if(R.mode!=='solo')return;const v=+m.v;if([0,1,2,3].includes(v))R.speed=v;return}
      case'td.send':{if(R.mode!=='vs')return;const s=SENDS.find(x=>x[0]===m.k);if(!s)return;if(R.gold[i]<s[1])return no('Not enough gold.');if(R.wave<1)return no('Wait for the first wave.');R.gold[i]-=s[1];R.inc[i]+=s[2];const ob=R.boards[1-i];const h=hm(R);ob.q.push({t:s[0],at:R.time+.3,pi:0,hm:h});const op=R.players[1-i];if(op)send(op.c,{t:'td.sent',k:s[0],by:R.players[i].name});return}
    }}
  function tick(dt){const t0=now();for(const R of rooms.values()){if(R.state!=='play'||R.over)continue;const sdt=dt*(R.mode==='solo'?R.speed:1);if(sdt<=0){snap(R,dt);continue}
      const steps=Math.ceil(sdt/.05);const h=sdt/steps;for(let k=0;k<steps&&!R.over;k++){R.time+=h;
        if(R.next>0){R.next-=h;if(R.next<=0){R.next=0;startWave(R,false)}}
        const ctx={time:R.time,hm:hm(R),onKill:(bd,e,b)=>{const bi=R.boards.indexOf(bd);if(R.mode==='vs')R.gold[bi]+=b;else if(R.mode==='coop')R.gold=R.gold.map(g=>g+Math.ceil(b*.75));else R.gold[0]+=b}};
        for(const bd of R.boards)S.stepBoard(bd,h,ctx);
        if(R.mode==='vs'){const dead=R.boards.map(b=>b.lives<=0);if(dead[0]||dead[1]){finish(R,dead[0]&&dead[1]?-1:dead[0]?1:0,'lives');break}}
        else if(R.boards[0].lives<=0){finish(R,-1,'lives');break}
        if(R.active&&R.boards.every(b=>!b.q.length&&!b.en.size))waveDone(R)}
      snap(R,dt)}}
  function snap(R,dt){R.snapT+=dt;if(R.snapT<.1)return;R.snapT=0;if(R.over)return;
    const B=R.boards.map(bd=>{const e=[];for(const x of bd.en.values())e.push([x.id,x.k,+x.d.toFixed(2),x.pi,Math.max(1,Math.round(x.hp/x.mx*100)),x.slow?1:0]);const ev=bd.ev;bd.ev=[];return{l:bd.lives,e,ev}});
    const tw={};R.boards.forEach((bd,b)=>{const a=[];for(const t of bd.tw.values())if(t.k!=='mine')a.push([t.id,+(t.ang||0).toFixed(2)]);tw[b]=a});
    bcast(R,{t:'td.s',w:R.wave,nx:R.next>0?Math.ceil(R.next):R.active?-2:-1,sp:R.speed,g:R.gold,inc:R.inc,B,ang:tw})}
  function msg(c,m){const t=m.t;
    switch(t){
      case'td.create':{create(c,m);return}
      case'td.join':{const R=rooms.get(String(m.code||'').toUpperCase().trim());join(c,R);return}
      case'td.quick':{const R=[...rooms.values()].find(r=>r.mode==='vs'&&r.state==='lobby'&&r.pub&&r.players.length===1&&r.players[0].c!==c);if(R){join(c,R);start(R)}else create(c,{mode:'vs',map:m.map|0,diff:'normal',pub:true});return}
      case'td.list':{send(c,{t:'td.list',rooms:[...rooms.values()].filter(r=>r.pub&&r.state==='lobby'&&r.players.length<r.max).slice(0,30).map(r=>({code:r.code,mode:r.mode,map:r.map,diff:r.diff,n:r.players.length,max:r.max,host:r.players[0]?r.players[0].name:''}))});return}
      case'td.leave':{leave(c);send(c,{t:'td.left'});return}
      case'td.cfg':{const R=byConn.get(c);if(!R||R.host!==c.id||R.state!=='lobby')return;if(m.map!=null)R.map=Math.max(0,Math.min(MAPS.length-1,m.map|0));if(DIFF[m.diff])R.diff=m.diff;if(m.pub!=null)R.pub=!!m.pub;pushRoom(R);return}
      case'td.begin':{const R=byConn.get(c);if(!R||R.host!==c.id)return;if(R.mode==='vs'&&R.players.length<2)return send(c,{t:'td.no',text:'Versus needs a second player.'});start(R);return}
      case'td.again':{const R=byConn.get(c);if(!R){create(c,m);return}if(R.state==='lobby'&&R.host===c.id)start(R);return}
      case'td.say':{const R=byConn.get(c);if(!R)return;const text=clean(m.text,120);if(!text)return;const low=text.toLowerCase();if(BAD.some(w=>low.includes(w)))return send(c,{t:'td.no',text:'Keep it friendly.'});if(c._tdSay&&now()-c._tdSay<700)return;c._tdSay=now();bcast(R,{t:'td.chat',n:nameOf(c),text});return}
      default:return act(c,m)}}
  function drop(c){leave(c,true)}
  let last=now();const iv=setInterval(()=>{const t=now();const dt=Math.min(.25,(t-last)/1000);last=t;try{tick(dt)}catch(e){console.error('td tick',e)}},50);if(iv.unref)iv.unref();
  function special(c,cb){return create(c,{mode:'solo',map:Math.floor(Math.random()*MAPS.length),diff:'hard',sp:cb})}
  return{msg,drop,_:{rooms,tick,special}};
};
