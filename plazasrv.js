'use strict';
const W=1800,H=1150,MAXP=40,SPD=330;
const SEG=[2,0,1,0,.5,3,0,1.5,0,1,5,0,.5,0,2,0,1,1.5,0,.5];
const BETS=[10,50,100,250,500,1000];
const EMO=['wave','heart','laugh','gg','fire','cool'];
const DEFAULT=['s_blue','h_none','h_cap','t_none','k_none'];
const SOLID=[{x:900,y:565,rx:140,ry:100},{x:900,y:110,w:250,h:160},{x:400,y:120,w:370,h:150},{x:240,y:470,r:44},{x:400,y:600,r:44},{x:240,y:730,r:44},{x:780,y:1030,r:24},{x:1020,y:1030,r:24},{x:640,y:990,w:76,h:30},{x:1160,y:990,w:76,h:30},{x:1300,y:250,w:76,h:30},{x:1460,y:250,w:76,h:30},{x:640,y:350,w:76,h:30},{x:1160,y:350,w:76,h:30},{x:620,y:560,w:40,h:100},{x:1180,y:560,w:40,h:100},{x:900,y:812,w:100,h:36}];
const HATS=['none','beanie','cap','sprout','band','helm','tophat','crown','straw','phones'];
module.exports=function(X){
  const {db,clean,BAD,touch,addCoins,walletPush,ledger}=X;const PROT=X.VOIDT||[];
  const plazas=[],byConn=new Map(),trades=new Map(),flips=new Map();let tid=1;
  const now=()=>Date.now();const send=(c,o)=>{try{c.send(o)}catch(e){}};
  const bad=t=>{const low=String(t).toLowerCase();return(BAD||[]).some(w=>low.includes(w))};
  const nameOf=c=>c.acct?c.acct.name:'Guest-'+String(c.id).slice(-4);
  function bcast(I,o,skip){for(const p of I.P.values())if(p.c!==skip)send(p.c,o)}
  function pv(p){return{id:p.id,n:p.name,x:Math.round(p.x),y:Math.round(p.y),d:p.d,aim:p.a,lk:p.lk,sk:p.sk,ht:p.ht,tt:p.tt,g:p.c.acct?0:1}}
  function cleanLook(m){const col=/^#[0-9a-f]{6}$/i.test(String(m.col||''))?String(m.col):'#4fb3ff';return{col,hat:HATS.includes(m.hat)?m.hat:'none'}}
  let lbC=null,lbT=0;function lb(){const t=now();if(lbC&&t-lbT<30e3)return lbC;lbT=t;lbC=Object.values(db.accounts||{}).filter(a=>a&&a.name&&!a.banned&&(a.coins|0)>0).sort((a,b)=>(b.coins|0)-(a.coins|0)).slice(0,6).map(a=>({n:a.name,c:a.coins|0,tt:String(a.title||'').slice(0,24)}));return lbC}
  function look(c){const a=c.acct;if(!a||!a.eq)return{sk:'s_blue',ht:'h_cap',tt:''};const own=Array.isArray(a.owned)?a.owned:[];const ok=id=>typeof id==='string'&&(own.includes(id)||DEFAULT.includes(id));return{sk:ok(a.eq.skin)?a.eq.skin:'s_blue',ht:ok(a.eq.hat)?a.eq.hat:'h_cap',tt:String(a.title||'').slice(0,24)}}
  function blocked(x,y){if(x<70||y<70||x>W-70||y>H-70)return true;for(const s of SOLID){if(s.rx){if(((x-s.x)/(s.rx+16))**2+((y-s.y)/(s.ry+16))**2<1)return true}else if(s.r){if(Math.hypot(x-s.x,y-s.y)<s.r+16)return true}else if(Math.abs(x-s.x)<s.w/2+14&&Math.abs(y-s.y)<s.h/2+14)return true}return false}
  function pick(){let I=plazas.find(q=>q.P.size<MAXP);if(!I){I={n:plazas.length+1,P:new Map(),moved:new Set()};plazas.push(I)}return I}
  function refresh(c){const e=byConn.get(c);if(!e)return;const L=look(c);Object.assign(e.p,L);bcast(e.I,{t:'pz.add',p:pv(e.p)})}
  function join(c,m){leave(c);const I=pick();let x=900,y=930;for(let i=0;i<20;i++){const tx=780+Math.random()*240,ty=880+Math.random()*120;if(!blocked(tx,ty)){x=tx;y=ty;break}}
    const p=Object.assign({c,id:c.id,name:nameOf(c),x,y,d:1,a:1.57,lk:cleanLook(m||{}),sayT:0,emoT:0,mvT:now(),wheelT:0},look(c));I.P.set(c,p);byConn.set(c,{I,p});
    send(c,{t:'pz.init',me:p.id,n:I.n,w:W,h:H,seg:SEG,bets:BETS,lb:lb(),pl:[...I.P.values()].map(pv)});bcast(I,{t:'pz.add',p:pv(p)},c);bcast(I,{t:'pz.sys',text:p.name+' walked into the Plaza.'},c)}
  function endTrade(T,why){if(!trades.has(T.id))return;trades.delete(T.id);for(const p of[T.a,T.b]){p.trade=null;send(p.c,{t:'pz.tend',why})}}
  function leave(c){const e=byConn.get(c);if(!e)return;byConn.delete(c);const{I,p}=e;I.P.delete(c);I.moved.delete(p);
    if(p.trade)endTrade(p.trade,p.name+' left the Plaza.');for(const[id,F]of flips)if(F.a===p||F.b===p){flips.delete(id);const o=F.a===p?F.b:F.a;send(o.c,{t:'pz.cfx',id,why:p.name+' left.'})}
    bcast(I,{t:'pz.rm',id:p.id});if(!I.P.size){const k=plazas.indexOf(I);if(k>0)plazas.splice(k,1)}}
  function mv(c,m){const e=byConn.get(c);if(!e)return;const p=e.p;const x=+m.x,y=+m.y;if(!isFinite(x)||!isFinite(y))return;const t=now();const dt=Math.max(.03,(t-p.mvT)/1000);p.mvT=t;
    const dist=Math.hypot(x-p.x,y-p.y);if(dist>SPD*dt*1.6+40||blocked(x,y)){send(c,{t:'pz.fix',x:Math.round(p.x),y:Math.round(p.y)});return}p.x=x;p.y=y;p.d=m.d===-1?-1:1;const a=+m.a;if(isFinite(a))p.a=Math.max(-4,Math.min(4,a));e.I.moved.add(p)}
  function say(c,m){const e=byConn.get(c);if(!e)return;const p=e.p;const t=now();if(t<p.sayT)return;const text=clean(m.text,120).trim();if(!text)return;if(bad(text))return send(c,{t:'pz.sys',text:'Keep it friendly.'});p.sayT=t+700;bcast(e.I,{t:'pz.say',id:p.id,n:p.name,text})}
  function emote(c,m){const e=byConn.get(c);if(!e||!EMO.includes(m.e))return;const p=e.p;if(now()<p.emoT)return;p.emoT=now()+1200;bcast(e.I,{t:'pz.emo',id:p.id,e:m.e})}
  function peer(c,id){const e=byConn.get(c);if(!e)return null;for(const q of e.I.P.values())if(q.id===id&&q.c!==c)return q;return null}
  const blank=()=>({coins:0,titles:[],cos:[]});
  function cleanOffer(a,o){const out={coins:0,titles:[],cos:[]};o=o&&typeof o==='object'?o:{};const n=Math.floor(+o.coins||0);if(n>0)out.coins=Math.min(n,a.coins|0,1e7);
    const tl=Array.isArray(a.titles)?a.titles:[];if(Array.isArray(o.titles))out.titles=[...new Set(o.titles.map(String))].filter(t=>tl.includes(t)&&!PROT.includes(t)).slice(0,12);
    const own=Array.isArray(a.owned)?a.owned:[];const eq=a.eq?Object.values(a.eq):[];if(Array.isArray(o.cos))out.cos=[...new Set(o.cos.map(String))].filter(id=>own.includes(id)&&!DEFAULT.includes(id)&&!eq.includes(id)).slice(0,20);return out}
  function tview(T,me){const o=me===T.a?T.b:T.a;return{t:'pz.trade',id:T.id,with:o.name,mine:T.off[me.id],theirs:T.off[o.id],ready:!!T.ready[me.id],their:!!T.ready[o.id],conf:!!T.conf[me.id],tconf:!!T.conf[o.id]}}
  function tpush(T){send(T.a.c,tview(T,T.a));send(T.b.c,tview(T,T.b))}
  function doTrade(T){const A=T.a.c.acct,B=T.b.c.acct;if(!A||!B)return endTrade(T,'Someone signed out.');
    const oa=cleanOffer(A,T.off[T.a.id]),ob=cleanOffer(B,T.off[T.b.id]);const same=(x,y)=>x.coins===y.coins&&x.titles.length===y.titles.length&&x.cos.length===y.cos.length;
    if(!same(oa,T.off[T.a.id])||!same(ob,T.off[T.b.id])){T.off[T.a.id]=oa;T.off[T.b.id]=ob;T.ready={};T.conf={};tpush(T);send(T.a.c,{t:'pz.sys',text:'Something in the trade changed. Check it again.'});send(T.b.c,{t:'pz.sys',text:'Something in the trade changed. Check it again.'});return}
    const move=(from,to,o)=>{if(o.coins){from.coins=Math.max(0,from.coins-o.coins);to.coins=Math.min(1e9,to.coins+o.coins)}
      for(const t of o.titles){from.titles=from.titles.filter(x=>x!==t);if(from.title===t)from.title='';if(!Array.isArray(to.titles))to.titles=[];if(!to.titles.includes(t))to.titles.push(t)}
      for(const id of o.cos){from.owned=from.owned.filter(x=>x!==id);if(!Array.isArray(to.owned))to.owned=[];if(!to.owned.includes(id))to.owned.push(id)}};
    move(A,B,oa);move(B,A,ob);const desc=o=>[o.coins?o.coins+' coins':'',...o.titles.map(t=>'title '+t),...o.cos].filter(Boolean).join(', ')||'nothing';
    try{ledger(A,'Plaza trade with '+B.name+': gave '+desc(oa)+', got '+desc(ob));ledger(B,'Plaza trade with '+A.name+': gave '+desc(ob)+', got '+desc(oa))}catch(e){}touch();
    for(const[p,a]of[[T.a,A],[T.b,B]]){walletPush(p.c,a,{title:a.title,titles:a.titles});refresh(p.c)}
    trades.delete(T.id);T.a.trade=null;T.b.trade=null;for(const p of[T.a,T.b])send(p.c,{t:'pz.tdone',got:p===T.a?ob:oa,gave:p===T.a?oa:ob});
    const I=byConn.get(T.a.c);if(I)bcast(I.I,{t:'pz.sys',text:T.a.name+' and '+T.b.name+' made a trade.'})}
  function trade(c,m){const e=byConn.get(c);if(!e)return;const p=e.p;const no=t=>send(c,{t:'pz.sys',text:t});
    switch(m.t){
      case'pz.treq':{if(!c.acct)return no('Sign in to trade.');const q=peer(c,m.to);if(!q)return no('That player left.');if(!q.c.acct)return no(q.name+' is a guest and cannot trade.');if(p.trade||q.trade)return no('One of you is already trading.');if(q.inv&&q.inv.at>now()-30e3&&q.inv.from!==p.id)return no(q.name+' already has a trade request.');
        q.inv={from:p.id,at:now()};send(q.c,{t:'pz.tinv',from:p.id,n:p.name});return no('Trade request sent to '+q.name+'.')}
      case'pz.tans':{const q=peer(c,m.from);const iv=p.inv;p.inv=null;if(!q||!iv||iv.from!==q.id||now()-iv.at>30e3)return no('That request expired.');if(!m.ok)return send(q.c,{t:'pz.sys',text:p.name+' declined your trade.'});if(p.trade||q.trade)return no('One of you is already trading.');
        const T={id:tid++,a:q,b:p,off:{[q.id]:blank(),[p.id]:blank()},ready:{},conf:{}};trades.set(T.id,T);p.trade=T;q.trade=T;tpush(T);return}
      case'pz.toff':{const T=p.trade;if(!T)return;T.off[p.id]=cleanOffer(c.acct,m.o);T.ready={};T.conf={};tpush(T);return}
      case'pz.trdy':{const T=p.trade;if(!T)return;T.ready[p.id]=!T.ready[p.id];T.conf={};tpush(T);return}
      case'pz.tcon':{const T=p.trade;if(!T||!T.ready[T.a.id]||!T.ready[T.b.id])return;T.conf[p.id]=true;if(T.conf[T.a.id]&&T.conf[T.b.id])return doTrade(T);tpush(T);return}
      case'pz.tx':{const T=p.trade;if(T)endTrade(T,p.name+' cancelled the trade.');return}}}
  function flip(c,m){const e=byConn.get(c);if(!e)return;const p=e.p;const a=c.acct;const no=t=>send(c,{t:'pz.sys',text:t});
    if(m.t==='pz.cf'){if(!a)return no('Sign in to flip for coins.');const q=peer(c,m.to);if(!q)return no('That player left.');if(!q.c.acct)return no(q.name+' is a guest and has no coins.');const amt=Math.floor(+m.amt||0);if(!(amt>=10&&amt<=50000))return no('Bet between 10 and 50,000 coins.');if(a.coins<amt)return no('You do not have that many coins.');
      for(const[id,F]of flips)if(F.a===p)flips.delete(id);const side=m.side==='tails'?'tails':'heads';const F={id:tid++,a:p,b:q,amt,side,at:now()};flips.set(F.id,F);send(q.c,{t:'pz.cfi',id:F.id,n:p.name,amt,side});return no('Challenge sent. Waiting for '+q.name+'.')}
    if(m.t==='pz.cfa'){const F=flips.get(m.id|0);if(!F||F.b!==p)return no('That challenge is gone.');flips.delete(F.id);if(now()-F.at>40e3)return no('That challenge expired.');
      if(!m.ok){send(F.a.c,{t:'pz.sys',text:p.name+' turned down your coin flip.'});return}
      const A=F.a.c.acct,B=a;if(!A||!B||!byConn.get(F.a.c))return no('The challenger left.');if(A.coins<F.amt)return no(F.a.name+' does not have enough coins anymore.');if(B.coins<F.amt)return no('You do not have enough coins.');
      const res=Math.random()<.5?'heads':'tails';const wa=res===F.side;const W2=wa?A:B,L2=wa?B:A;L2.coins-=F.amt;W2.coins=Math.min(1e9,W2.coins+F.amt);
      try{ledger(W2,'Won a Plaza coin flip against '+L2.name+' (+'+F.amt+')');ledger(L2,'Lost a Plaza coin flip to '+W2.name+' (-'+F.amt+')')}catch(er){}touch();walletPush(F.a.c,A);walletPush(c,B);
      bcast(e.I,{t:'pz.flip',a:F.a.id,b:p.id,an:F.a.name,bn:p.name,side:F.side,res,amt:F.amt,win:wa?F.a.id:p.id});return}}
  function wheel(c,m){const e=byConn.get(c);if(!e)return;const p=e.p,a=c.acct;const no=t=>send(c,{t:'pz.sys',text:t});if(!a)return no('Sign in to spin the wheel.');const bet=Math.floor(+m.bet);if(!BETS.includes(bet))return no('Pick a bet.');
    if(now()<p.wheelT)return;if(Math.hypot(p.x-900,p.y-240)>260)return no('Walk up to the wheel first.');if(a.coins<bet)return no('Not enough coins.');p.wheelT=now()+3800;
    addCoins(a,-bet);const i=Math.floor(Math.random()*SEG.length),mult=SEG[i],win=Math.floor(bet*mult);if(win>0)addCoins(a,win,'Plaza wheel x'+mult);else ledger(a,'Plaza wheel: lost '+bet);touch();
    send(c,{t:'pz.wres',i,mult,win,bet});setTimeout(()=>{try{walletPush(c,a)}catch(er){}if(mult>=3&&byConn.get(c))bcast(e.I,{t:'pz.sys',text:p.name+' hit '+mult+'x on the Lucky Wheel and won '+win+' coins!'})},3600)}
  function msg(c,m){const t=m.t;
    if(t==='pz.join')return join(c,m);if(t==='pz.leave')return leave(c);if(t==='pz.mv')return mv(c,m);if(t==='pz.say')return say(c,m);if(t==='pz.emo')return emote(c,m);if(t==='pz.look')return refresh(c);
    if(t==='pz.wheel')return wheel(c,m);if(t==='pz.cf'||t==='pz.cfa')return flip(c,m);if(t.startsWith('pz.t'))return trade(c,m)}
  const iv=setInterval(()=>{const t=now();for(const I of plazas){if(I.moved.size){const s=[];for(const p of I.moved)s.push([p.id,Math.round(p.x),Math.round(p.y),p.d,p.a]);I.moved.clear();bcast(I,{t:'pz.s',s})}}
    if(t-lbT>30e3&&plazas.some(I=>I.P.size)){const old=JSON.stringify(lbC);const L=lb();if(JSON.stringify(L)!==old)for(const I of plazas)bcast(I,{t:'pz.lb',lb:L})}
    for(const[id,F]of flips)if(t-F.at>40e3){flips.delete(id);send(F.a.c,{t:'pz.sys',text:'Your coin flip challenge expired.'})}},100);if(iv.unref)iv.unref();
  return{msg,drop:leave,_:{plazas,trades,flips,SEG}};
};
