/* Excalibur: servers (Discord-style), the Canvas (r/place) and Play Together rooms.
   server.js loads this file and hands it the things it needs (the database, who is online, helpers).
   Everything a player does here is checked on the server: membership, roles, cooldowns, mutes and bans. */
'use strict';
module.exports=function(X){
  const {db,online,conns,crypto,clean,key,staffLevel,audit,touch,banLeft,BAD,shownStaff}=X;
  const now=()=>Date.now();
  const nameOf=k=>(db.accounts[k]||{}).name||k;
  const filter=(t,n)=>{let x=clean(t,n);for(const w of BAD)x=x.replace(new RegExp(w,'ig'),m=>'*'.repeat(m.length));return x};
  const rid=n=>crypto.randomBytes(n||5).toString('hex');
  const mkInvite=()=>{let s;do{s=Array.from({length:6},()=>'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[crypto.randomInt(31)]).join('')}while(Object.values(db.sv).some(v=>v.code===s));return s};
  /* chat speed limit, shared with the rest of the site: about one message a second with a short burst */
  function slow(c){const t=now();c.ctok=Math.min(X.LIM.chatBurst+2,c.ctok+(t-c.clast)/1000*X.LIM.chatPerSec);c.clast=t;if(c.ctok<1){c.send({t:'notice',text:'You are sending messages too fast.'});return true}c.ctok--;return false}
  function silenced(c){const a=c.acct,t=now();if(!a){c.send({t:'notice',text:'Sign in to do that.'});return true}
    if(a.muted>t||c.muteUntil>t){c.send({t:'notice',text:'You are muted.'});return true}
    if(a.ban>t){c.send({t:'notice',text:'You are banned for '+banLeft(a.ban-t)+'.'});return true}return false}

  /* =====================================================================
     SERVERS: like Discord. Everyone is in the main Excalibur server; anyone signed in can make their own,
     share an invite code, add text and voice channels and pick admins.
     ===================================================================== */
  const SV_MAX_OWN=5,SV_MAX_IN=30,SV_MAX_MEM=150,SV_MAX_CH=20,SV_KEEP=150,EMO=['👍','😂','🔥','❤️','😮','💀'];
  const COLORS=['#F5B700','#E5484D','#3A7BFF','#30A46C','#8E4EC6','#F76B15','#0090FF','#D6409F'];
  if(!db.sv||typeof db.sv!=='object')db.sv={};
  function ensureMain(){
    let s=db.sv.main;
    if(!s){s=db.sv.main={id:'main',name:'Excalibur',color:'#F5B700',owner:'',members:[],admins:[],code:'',at:now(),m:{},
      ch:[{id:'announcements',name:'announcements',kind:'text',staff:true},{id:'general',name:'general',kind:'text'},{id:'games',name:'games',kind:'text'},
        {id:'lfg',name:'looking-for-group',kind:'text'},{id:'memes',name:'memes',kind:'text'},{id:'canvas',name:'canvas',kind:'text'},
        {id:'lounge',name:'Lounge',kind:'voice'},{id:'gaming1',name:'Gaming 1',kind:'voice'},{id:'gaming2',name:'Gaming 2',kind:'voice'}]};touch()}
    for(const sv of Object.values(db.sv)){if(!sv.m||typeof sv.m!=='object')sv.m={};if(!Array.isArray(sv.members))sv.members=[];if(!Array.isArray(sv.admins))sv.admins=[];if(!Array.isArray(sv.ch))sv.ch=[]}
  }
  ensureMain();
  const isMain=s=>s.id==='main';
  const member=(s,a)=>!!a&&(isMain(s)||s.members.includes(a.key));
  const roleOf=(s,a)=>{if(!a)return'';if(!isMain(s)&&s.owner===a.key)return'owner';if(s.admins.includes(a.key))return'admin';return'member'};
  /* who may change the server: its owner and admins; for the main server, the site's staff. The site owner may always step in. */
  const manager=(s,c)=>{const a=c.acct;if(!a)return false;if(staffLevel(c)>=2)return true;if(isMain(s))return staffLevel(c)>=1;return s.owner===a.key||s.admins.includes(a.key)};
  const chan=(s,id)=>s.ch.find(x=>x.id===id);
  const msgs=(s,ch)=>s.m[ch]||(s.m[ch]=[]);
  function seenOf(a){if(!a.svSeen||typeof a.svSeen!=='object')a.svSeen={};return a.svSeen}
  function svView(s,c){const a=c.acct,seen=a?seenOf(a):{},mine=member(s,a),mng=manager(s,c);
    return{id:s.id,name:s.name,color:s.color||'#F5B700',main:isMain(s),owner:s.owner?nameOf(s.owner):'',role:mine?roleOf(s,a):'',manage:mng,code:(mng||mine)&&!isMain(s)?s.code:'',
      n:isMain(s)?Object.keys(db.accounts).length:s.members.length,
      ch:s.ch.map(x=>{const L=s.m[x.id]||[],last=L[L.length-1];return{id:x.id,name:x.name,kind:x.kind,staff:!!x.staff,unread:!!(a&&last&&last.f!==a.key&&last.ts>(seen[s.id+'/'+x.id]||0)),
        ping:!!(a&&L.some(m=>m.ts>(seen[s.id+'/'+x.id]||0)&&m.f!==a.key&&new RegExp('@('+a.name+'|everyone)\\b','i').test(m.t)))}})}}
  const msgView=m=>({id:m.id,f:nameOf(m.f),t:m.t,ts:m.ts,e:m.e||0,r:m.r||null,x:m.x||null,st:m.st||''});
  function svFor(c){const a=c.acct;return Object.values(db.sv).filter(s=>isMain(s)||(a&&s.members.includes(a.key)))}
  function svList(c){c.send({t:'sv.list',list:svFor(c).sort((x,y)=>(isMain(y)-isMain(x))||(x.at-y.at)).map(s=>svView(s,c))})}
  /* send to everyone in a server who is online (and, for the main server, also to people reading without an account) */
  function svPush(s,o){if(isMain(s)){for(const x of conns.values())if(x.acct||x.svRead)x.send(o);return}for(const k of s.members){const x=online.get(k);if(x)x.send(o)}}
  function svLists(s){if(isMain(s)){for(const x of conns.values())if(x.acct)svList(x);return}for(const k of s.members){const x=online.get(k);if(x)svList(x)}}
  function svMembers(s){const keys=isMain(s)?Object.keys(db.accounts):s.members;
    const list=keys.map(k=>{const a=db.accounts[k];if(!a)return null;return{name:a.name,on:online.has(k),role:isMain(s)?(X.staffOf(a)||''):roleOf(s,a),staff:shownStaff(a)||''}}).filter(Boolean);
    /* the main server can have thousands of people: show everyone online and the most recent others */
    if(isMain(s)){const on=list.filter(x=>x.on),off=list.filter(x=>!x.on).slice(0,60);return on.concat(off)}return list}
  function sysMsg(s,ch,text){const L=msgs(s,ch),m={id:rid(4),f:'',t:text,ts:now(),st:'sys'};L.push(m);if(L.length>SV_KEEP)L.splice(0,L.length-SV_KEEP);touch();svPush(s,{t:'sv.msg',id:s.id,ch,m:msgView(m)})}
  function svMsg(c,m){
    const a=c.acct,reply=(ok,err,extra)=>c.send({t:'sv.res',req:m.req,ok,err,...(extra||{})});
    const s=m.id!=null?db.sv[String(m.id)]:null;
    switch(m.t){
      case'sv.list':return svList(c);
      case'sv.history':{if(!s)return;if(!member(s,a)&&!(isMain(s)&&!a))return;const ch=chan(s,String(m.ch));if(!ch||ch.kind!=='text')return;
        if(!a)c.svRead=true;c.send({t:'sv.history',id:s.id,ch:ch.id,msgs:msgs(s,ch.id).map(msgView)});
        if(a){seenOf(a)[s.id+'/'+ch.id]=now();touch()}return}
      case'sv.members':{if(!s||!(member(s,a)||isMain(s)))return;return c.send({t:'sv.members',id:s.id,list:svMembers(s)})}
      case'sv.read':{if(!s||!member(s,a))return;const ch=chan(s,String(m.ch));if(!ch)return;seenOf(a)[s.id+'/'+ch.id]=now();touch();return}
      case'sv.typing':{if(!s||!member(s,a))return;const t=now();if(c.typT&&t-c.typT<2500)return;c.typT=t;svPush(s,{t:'sv.typing',id:s.id,ch:String(m.ch).slice(0,24),name:a.name});return}
      case'sv.send':{
        if(silenced(c))return;if(!s||!member(s,a))return reply(false,'You are not in that server.');
        const ch=chan(s,String(m.ch));if(!ch||ch.kind!=='text')return reply(false,'No such channel.');
        if(ch.staff&&!manager(s,c))return reply(false,'Only staff can post in #'+ch.name+'.');
        if(slow(c))return reply(false,'Slow down.');
        const text=filter(m.text,800);if(!text)return reply(false,'Type a message first.');
        const L=msgs(s,ch.id),rp=m.reply?L.find(x=>x.id===String(m.reply)):null;
        const msg={id:rid(4),f:a.key,t:text,ts:now(),st:shownStaff(a)||''};if(rp)msg.r={id:rp.id,f:nameOf(rp.f),t:String(rp.t).slice(0,80)};
        L.push(msg);if(L.length>SV_KEEP)L.splice(0,L.length-SV_KEEP);seenOf(a)[s.id+'/'+ch.id]=msg.ts;touch();
        svPush(s,{t:'sv.msg',id:s.id,ch:ch.id,m:msgView(msg)});return reply(true)}
      case'sv.edit':{if(silenced(c))return;if(!s||!member(s,a))return;const L=msgs(s,String(m.ch)),x=L.find(y=>y.id===String(m.mid));if(!x||x.f!==a.key)return reply(false,'You can only edit your own messages.');
        const text=filter(m.text,800);if(!text)return;x.t=text;x.e=now();touch();svPush(s,{t:'sv.upd',id:s.id,ch:String(m.ch),m:msgView(x)});return reply(true)}
      case'sv.del':{if(!s||!a)return;const L=msgs(s,String(m.ch)),i=L.findIndex(y=>y.id===String(m.mid));if(i<0)return;const x=L[i];
        const mod=manager(s,c)||staffLevel(c)>=1;if(x.f!==a.key&&!mod)return reply(false,'You can only delete your own messages.');
        L.splice(i,1);touch();if(x.f!==a.key)audit('server message deleted',nameOf(x.f),s.name+' #'+m.ch+': '+String(x.t).slice(0,80));
        svPush(s,{t:'sv.gone',id:s.id,ch:String(m.ch),mid:x.id});return reply(true)}
      case'sv.react':{if(!s||!member(s,a))return;const e=String(m.e);if(!EMO.includes(e))return;const x=msgs(s,String(m.ch)).find(y=>y.id===String(m.mid));if(!x)return;
        x.x=x.x||{};const l=x.x[e]||(x.x[e]=[]),i=l.indexOf(a.name);if(i>=0)l.splice(i,1);else if(l.length<99)l.push(a.name);if(!l.length)delete x.x[e];if(!Object.keys(x.x).length)delete x.x;touch();
        svPush(s,{t:'sv.upd',id:s.id,ch:String(m.ch),m:msgView(x)});return}
      case'sv.create':{if(silenced(c))return;const mine=Object.values(db.sv).filter(v=>v.owner===a.key).length;if(mine>=SV_MAX_OWN)return reply(false,'You can own up to '+SV_MAX_OWN+' servers.');
        if(svFor(c).length>=SV_MAX_IN)return reply(false,'You are in too many servers. Leave one first.');
        const name=filter(m.name,32)||a.name+'\'s server';const id='s'+rid(5);
        db.sv[id]={id,name,color:COLORS[crypto.randomInt(COLORS.length)],owner:a.key,members:[a.key],admins:[],code:mkInvite(),at:now(),m:{},
          ch:[{id:'general',name:'general',kind:'text'},{id:'games',name:'games',kind:'text'},{id:'voice',name:'Voice',kind:'voice'}]};
        touch();sysMsg(db.sv[id],'general','Welcome to '+name+'! Share the invite code '+db.sv[id].code+' with your friends.');svList(c);return reply(true,'',{id})}
      case'sv.join':{if(!a)return reply(false,'Sign in to join servers.');const cd=clean(m.code,8).toUpperCase().replace(/[^A-Z0-9]/g,'');const t=Object.values(db.sv).find(v=>v.code&&v.code===cd);
        if(!t)return reply(false,'No server has that invite code.');if(t.members.includes(a.key))return reply(true,'',{id:t.id});
        if((t.banned||[]).includes(a.key))return reply(false,'You are banned from that server.');
        if(t.members.length>=SV_MAX_MEM)return reply(false,'That server is full.');if(svFor(c).length>=SV_MAX_IN)return reply(false,'You are in too many servers.');
        t.members.push(a.key);touch();const first=t.ch.find(x=>x.kind==='text');if(first)sysMsg(t,first.id,a.name+' joined the server.');svLists(t);return reply(true,'',{id:t.id})}
      case'sv.leave':{if(!s||isMain(s)||!member(s,a))return;if(s.owner===a.key)return reply(false,'You own this server. Delete it, or give it to someone else first.');
        s.members=s.members.filter(k=>k!==a.key);s.admins=s.admins.filter(k=>k!==a.key);touch();const first=s.ch.find(x=>x.kind==='text');if(first)sysMsg(s,first.id,a.name+' left.');svList(c);svLists(s);return reply(true)}
      case'sv.delete':{if(!s||isMain(s))return;if(!(s.owner===a.key||staffLevel(c)>=2))return reply(false,'Only the owner can delete the server.');
        const mem=s.members.slice();delete db.sv[s.id];touch();if(s.owner!==a.key)audit('server deleted',nameOf(s.owner),s.name);
        for(const k of mem){const x=online.get(k);if(x){x.send({t:'sv.removed',id:s.id});svList(x)}}return reply(true)}
      case'sv.rename':{if(!s||!manager(s,c))return reply(false,'Only server admins can do that.');const n=filter(m.name,32);if(!n)return;s.name=n;if(m.color&&COLORS.includes(m.color))s.color=m.color;touch();svLists(s);return reply(true)}
      case'sv.chadd':{if(!s||!manager(s,c))return reply(false,'Only server admins can add channels.');if(s.ch.length>=SV_MAX_CH)return reply(false,'Up to '+SV_MAX_CH+' channels.');
        const kind=m.kind==='voice'?'voice':'text',raw=filter(m.name,24);if(!raw)return reply(false,'Name the channel.');
        const name=kind==='text'?raw.toLowerCase().replace(/\s+/g,'-').replace(/[^a-z0-9_-]/g,'')||'channel':raw;let id=name.toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,16)||'ch';while(chan(s,id))id+=crypto.randomInt(10);
        s.ch.push({id,name,kind,staff:!!m.staff});touch();svLists(s);return reply(true,'',{ch:id})}
      case'sv.chdel':{if(!s||!manager(s,c))return reply(false,'Only server admins can delete channels.');const ch=chan(s,String(m.ch));if(!ch)return;
        if(s.ch.filter(x=>x.kind==='text').length<=1&&ch.kind==='text')return reply(false,'A server needs at least one text channel.');
        s.ch=s.ch.filter(x=>x!==ch);delete s.m[ch.id];touch();svLists(s);return reply(true)}
      case'sv.chedit':{if(!s||!manager(s,c))return;const ch=chan(s,String(m.ch));if(!ch)return;const n=filter(m.name,24);if(n)ch.name=ch.kind==='text'?n.toLowerCase().replace(/\s+/g,'-').replace(/[^a-z0-9_-]/g,'')||ch.name:n;if('staff' in m)ch.staff=!!m.staff;touch();svLists(s);return reply(true)}
      case'sv.code':{if(!s||isMain(s)||!manager(s,c))return;s.code=mkInvite();touch();svLists(s);return reply(true,'',{code:s.code})}
      case'sv.kick':case'sv.ban':{if(!s||isMain(s)||!manager(s,c))return reply(false,'Only server admins can do that.');const k=key(clean(m.name,24));if(!s.members.includes(k))return reply(false,'They are not in this server.');
        if(k===s.owner)return reply(false,'You cannot remove the owner.');if(s.admins.includes(k)&&s.owner!==a.key&&staffLevel(c)<2)return reply(false,'Only the owner can remove an admin.');
        s.members=s.members.filter(x=>x!==k);s.admins=s.admins.filter(x=>x!==k);if(m.t==='sv.ban'){s.banned=s.banned||[];if(!s.banned.includes(k))s.banned.push(k)}touch();
        const x=online.get(k);if(x){x.send({t:'sv.removed',id:s.id,why:m.t==='sv.ban'?'banned':'kicked'});svList(x)}svLists(s);return reply(true)}
      case'sv.admin':{if(!s||isMain(s))return;if(!(s.owner===a.key||staffLevel(c)>=2))return reply(false,'Only the owner can pick admins.');const k=key(clean(m.name,24));if(!s.members.includes(k)||k===s.owner)return;
        s.admins=s.admins.filter(x=>x!==k);if(m.on)s.admins.push(k);touch();svLists(s);return reply(true)}
      case'sv.give':{if(!s||isMain(s)||s.owner!==a.key)return;const k=key(clean(m.name,24));if(!s.members.includes(k)||k===a.key)return reply(false,'Pick someone in the server.');
        s.owner=k;s.admins=s.admins.filter(x=>x!==k);if(!s.admins.includes(a.key))s.admins.push(a.key);touch();svLists(s);return reply(true)}
    }
  }

  /* voice channels use the site's call system. These tell it who belongs to a voice channel and what to call it. */
  const vcParse=chat=>{const p=String(chat).split(':');return{s:db.sv[p[1]],ch:p[2]}};
  function vcAllowed(c,sid,ch){const s=db.sv[String(sid)];if(!s||!member(s,c.acct))return null;const v=chan(s,String(ch));if(!v||v.kind!=='voice')return null;return'sv:'+s.id+':'+v.id}
  function vcKeys(chat){const {s}=vcParse(chat);if(!s)return[];return isMain(s)?[...online.keys()]:s.members.slice()}
  function vcTitle(chat){const {s,ch}=vcParse(chat);if(!s)return'Voice';const v=chan(s,ch);return(v?v.name:'Voice')+' · '+s.name}

  /* =====================================================================
     THE CANVAS: one shared pixel board for the whole site (like r/place)
     ===================================================================== */
  const PAL=['#FFFFFF','#E4E4E4','#888888','#222222','#000000','#6D001A','#BE0039','#FF4500','#FFA800','#FFD635','#FFF8B8','#00A368','#00CC78','#7EED56',
    '#00756F','#009EAA','#00CCC0','#2450A4','#3690EA','#51E9F4','#493AC1','#6A5CFF','#94B3FF','#811E9F','#B44AC0','#E4ABFF','#DE107F','#FF3881','#FF99AA','#6D482F','#9C6926','#FFB470'];
  const PW=256,PH=256;
  if(!db.place||typeof db.place!=='object')db.place={};
  const P=db.place;P.cd=Math.max(1,Math.min(3600,+P.cd||15));P.lock=!!P.lock;if(!P.n||typeof P.n!=='object')P.n={};if(!Array.isArray(P.names))P.names=[''];
  let board=new Uint8Array(PW*PH),byIdx=new Uint16Array(PW*PH);
  try{if(P.d){const b=Buffer.from(P.d,'base64');if(b.length===PW*PH)board=new Uint8Array(b)}}catch(e){}
  try{if(P.by){const b=Buffer.from(P.by,'base64');if(b.length===PW*PH*2)byIdx=new Uint16Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))}}catch(e){}
  const nameIdx=new Map(P.names.map((n,i)=>[n,i]));
  const idxFor=k=>{if(nameIdx.has(k))return nameIdx.get(k);if(P.names.length>=65000)return 0;P.names.push(k);nameIdx.set(k,P.names.length-1);return P.names.length-1};
  let pDirty=false;const pTouch=()=>{pDirty=true};
  setInterval(()=>{if(!pDirty)return;pDirty=false;P.d=Buffer.from(board).toString('base64');P.by=Buffer.from(byIdx.buffer).toString('base64');touch()},3000).unref();
  const last=new Map();   /* account key -> time of their last pixel */
  const watchers=()=>{let n=0;for(const x of conns.values())if(x.placeOn)n++;return n};
  const top=()=>Object.entries(P.n).sort((a,b)=>b[1]-a[1]).slice(0,10).map(([k,n])=>({name:nameOf(k),n}));
  const pcast=o=>{for(const x of conns.values())if(x.placeOn)x.send(o)};
  const nextFor=c=>{if(!c.acct)return 0;if(staffLevel(c)>=2)return 0;return Math.max(0,(last.get(c.acct.key)||0)+P.cd*1000-now())};
  const pInfo=c=>({t:'place.info',w:PW,h:PH,pal:PAL,cd:P.cd,lock:P.lock,next:nextFor(c),watch:watchers(),top:top(),staff:staffLevel(c),total:Object.values(P.n).reduce((a,b)=>a+b,0)});
  setInterval(()=>{const w=watchers();if(w)pcast({t:'place.watch',watch:w})},10000).unref();
  function placeMsg(c,m){
    switch(m.t){
      case'place.sub':c.placeOn=true;return c.send(pInfo(c));
      case'place.unsub':c.placeOn=false;return;
      case'place.who':{const x=m.x|0,y=m.y|0;if(x<0||y<0||x>=PW||y>=PH)return;const k=P.names[byIdx[y*PW+x]]||'';return c.send({t:'place.who',x,y,name:k?nameOf(k):''})}
      case'place.set':{
        const a=c.acct;if(!a)return c.send({t:'place.no',err:'Sign in to place pixels.'});if(silenced(c))return;
        if(P.lock&&staffLevel(c)<1)return c.send({t:'place.no',err:'The canvas is locked right now.'});
        const x=m.x|0,y=m.y|0,col=m.c|0;if(x<0||y<0||x>=PW||y>=PH||col<0||col>=PAL.length)return;
        const wait=nextFor(c);if(wait>0)return c.send({t:'place.no',err:'Wait '+Math.ceil(wait/1000)+'s',next:wait});
        const i=y*PW+x;board[i]=col;byIdx[i]=idxFor(a.key);last.set(a.key,now());P.n[a.key]=(P.n[a.key]||0)+1;pTouch();
        c.send({t:'place.ok',next:nextFor(c)});pcast({t:'place.px',x,y,c:col,by:a.name});return}
      case'place.admin':{
        if(staffLevel(c)<1)return c.send({t:'notice',text:'Staff only.'});const op=String(m.op);
        if(op==='cd'){P.cd=Math.max(1,Math.min(3600,m.v|0));touch();audit('canvas cooldown',P.cd+'s','');for(const x of conns.values())if(x.placeOn)x.send(pInfo(x));return c.send({t:'notice',text:'Cooldown is now '+P.cd+' seconds.'})}
        if(op==='lock'){P.lock=!!m.v;touch();audit(P.lock?'canvas locked':'canvas unlocked','','');for(const x of conns.values())if(x.placeOn)x.send(pInfo(x));return}
        if(op==='fill'){const x0=Math.max(0,m.x|0),y0=Math.max(0,m.y|0),x1=Math.min(PW,x0+(m.w|0)),y1=Math.min(PH,y0+(m.h|0)),col=Math.max(0,Math.min(PAL.length-1,m.c|0));
          if(x1<=x0||y1<=y0)return;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){board[y*PW+x]=col;byIdx[y*PW+x]=0}pTouch();audit('canvas area cleared',x0+','+y0+' '+(x1-x0)+'x'+(y1-y0),'');pcast({t:'place.reload'});return}
        if(op==='reset'){if(staffLevel(c)<2)return c.send({t:'notice',text:'Only the owner can wipe the whole canvas.'});board.fill(0);byIdx.fill(0);P.n={};last.clear();pTouch();touch();audit('canvas wiped','','');pcast({t:'place.reload'});for(const x of conns.values())if(x.placeOn)x.send(pInfo(x));return}
        return}
    }
  }

  /* =====================================================================
     PLAY TOGETHER: a host plays a game from the library and shares it. Guests watch, and the host hands out
     controllers (all keys, or the Player 1 / Player 2 side of a two-player game). Winner stays on: the loser
     goes to the back of the line and the next person in line takes their controller.
     Video and inputs go straight between the players (WebRTC); the server keeps the room, the line and the chat.
     ===================================================================== */
  const plRooms=new Map(),PL_MAX=12,SLOTS=['watch','all','p1','p2'];
  const plCode=()=>{let s;do{s=Array.from({length:4},()=>'ABCDEFGHJKMNPQRSTUVWXYZ'[crypto.randomInt(23)]).join('')}while(plRooms.has(s));return s};
  const plPub=R=>({code:R.code,game:R.game,host:R.host.acct?R.host.acct.name:R.hostName,n:R.members.size,max:PL_MAX,at:R.at,streak:R.streak,playing:R.hostPlays});
  function plState(R){const mem=[...R.members.values()].map(x=>({id:x.c.id,name:x.name,slot:x.slot,host:x.c===R.host}));
    const o={t:'pl.state',code:R.code,game:R.game,host:R.host.id,hostPlays:R.hostPlays,members:mem,queue:R.queue.slice(),streak:R.streak,priv:R.priv,max:PL_MAX};
    for(const x of R.members.values())x.c.send(o)}
  function plSay(R,from,text,sys){const msg={f:from,t:text,ts:now(),sys:!!sys};R.chat.push(msg);if(R.chat.length>60)R.chat.shift();for(const x of R.members.values())x.c.send({t:'pl.chat',code:R.code,m:msg})}
  function plLeave(c,quiet){const R=c.pl&&plRooms.get(c.pl);c.pl=null;if(!R)return;const me=R.members.get(c.id);R.members.delete(c.id);R.queue=R.queue.filter(id=>id!==c.id);
    if(c===R.host){plRooms.delete(R.code);for(const x of R.members.values()){x.c.pl=null;x.c.send({t:'pl.end',code:R.code,why:quiet?'':'The host closed the room.'})}return}
    if(me&&me.slot!=='watch'){const nx=R.queue.shift();if(nx&&R.members.has(nx))R.members.get(nx).slot=me.slot}
    R.host.send({t:'pl.gone',peer:c.id});if(me)plSay(R,'',me.name+' left',true);plState(R)}
  const plName=c=>c.acct?c.acct.name:clean(c.guestName,20)||'Guest';
  function plMsg(c,m){
    const reply=(ok,err,extra)=>c.send({t:'pl.res',req:m.req,ok,err,...(extra||{})});
    if(m.t==='pl.list'){return c.send({t:'pl.rooms',rooms:[...plRooms.values()].filter(R=>!R.priv).sort((a,b)=>b.members.size-a.members.size).slice(0,40).map(plPub)})}
    if(m.t==='pl.create'){
      if(c.acct&&c.acct.ban>now())return reply(false,'You are banned for '+banLeft(c.acct.ban-now())+'.');
      if(!c.acct)return reply(false,'Sign in to host a room.');
      plLeave(c,true);if(plRooms.size>=150)return reply(false,'Too many rooms are open. Try again soon.');
      const g=m.game||{};const game={id:clean(g.id,40),name:clean(g.name,60)||'A game',thumb:clean(g.thumb,200)};
      const R={code:plCode(),host:c,hostName:plName(c),game,priv:!!m.priv,members:new Map(),queue:[],chat:[],at:now(),streak:null,hostPlays:true};
      R.members.set(c.id,{c,name:plName(c),slot:'all'});plRooms.set(R.code,R);c.pl=R.code;
      reply(true,'',{code:R.code});plState(R);plSay(R,'','Room open. Share the code '+R.code+' so friends can join.',true);return}
    if(m.t==='pl.join'){
      if(c.acct&&c.acct.ban>now())return reply(false,'You are banned for '+banLeft(c.acct.ban-now())+'.');
      const R=plRooms.get(clean(m.code,6).toUpperCase());if(!R)return reply(false,'No room with that code. It may have closed.');
      if(R.members.has(c.id))return reply(true,'',{code:R.code});if(R.members.size>=PL_MAX)return reply(false,'That room is full.');
      if((R.kicked||new Set()).has(c.acct?c.acct.key:c.ip))return reply(false,'The host removed you from this room.');
      plLeave(c,true);if(!c.acct)c.guestName=clean(m.name,20)||'Guest';
      R.members.set(c.id,{c,name:plName(c),slot:'watch'});c.pl=R.code;
      reply(true,'',{code:R.code,chat:R.chat});R.host.send({t:'pl.joined',peer:c.id,name:plName(c)});plSay(R,'',plName(c)+' joined',true);plState(R);return}
    const R=c.pl&&plRooms.get(c.pl);if(!R)return;
    if(m.t==='pl.leave')return plLeave(c);
    if(m.t==='pl.signal'){const to=R.members.get(String(m.to||''));if(!to||to.c===c)return;if(c!==R.host&&to.c!==R.host)return;   /* only host <-> guest */
      if(JSON.stringify(m.data||null).length>X.LIM.rpcMax)return;to.c.send({t:'pl.signal',from:c.id,data:m.data});return}
    if(m.t==='pl.chat'){if(silenced(c)&&c.acct)return;if(!c.acct&&c.muteUntil>now())return;if(slow(c))return;const text=filter(m.text,200);if(!text)return;plSay(R,plName(c),text);return}
    if(m.t==='pl.queue'){const me=R.members.get(c.id);if(!me||c===R.host)return;const i=R.queue.indexOf(c.id);if(m.on&&i<0&&me.slot==='watch')R.queue.push(c.id);else if(!m.on&&i>=0)R.queue.splice(i,1);plState(R);return}
    /* everything below is the host's */
    if(c!==R.host)return;
    if(m.t==='pl.slot'){const x=R.members.get(String(m.id));if(!x||x.c===R.host)return;const sl=SLOTS.includes(m.slot)?m.slot:'watch';
      if(sl!=='watch'&&sl!=='all')for(const y of R.members.values())if(y!==x&&y.slot===sl){y.slot='watch'}
      x.slot=sl;R.queue=R.queue.filter(id=>id!==x.c.id);plState(R);return}
    if(m.t==='pl.hostplays'){R.hostPlays=!!m.v;plState(R);return}
    if(m.t==='pl.result'){   /* winner stays on: the side that lost hands its controller to the next in line */
      const win=String(m.winner);const sides=[...R.members.values()].filter(x=>x.slot==='p1'||x.slot==='p2'||x.slot==='all');
      const winner=win==='host'?{name:R.members.get(R.host.id).name}:R.members.get(win);if(!winner)return;
      R.streak=R.streak&&R.streak.name===winner.name?{name:winner.name,n:R.streak.n+1}:{name:winner.name,n:1};
      for(const x of sides){if(x===winner||x.c===R.host)continue;const nx=R.queue.shift();if(nx&&R.members.has(nx)){const y=R.members.get(nx);y.slot=x.slot;x.slot='watch';R.queue.push(x.c.id);plSay(R,'',y.name+' is up next against '+winner.name,true)}}
      plSay(R,'',winner.name+' wins'+(R.streak.n>1?' ('+R.streak.n+' in a row)':''),true);plState(R);return}
    if(m.t==='pl.kick'){const x=R.members.get(String(m.id));if(!x||x.c===R.host)return;R.kicked=R.kicked||new Set();R.kicked.add(x.c.acct?x.c.acct.key:x.c.ip);x.c.send({t:'pl.end',code:R.code,why:'The host removed you from the room.'});plLeave(x.c,true);return}
    if(m.t==='pl.game'){const g=m.game||{};R.game={id:clean(g.id,40),name:clean(g.name,60)||R.game.name,thumb:clean(g.thumb,200)};plState(R);return}
    if(m.t==='pl.priv'){R.priv=!!m.v;plState(R);return}
  }
  function plAdmin(c,m){if(staffLevel(c)<1)return;if(m.t==='pl.close'){const R=plRooms.get(String(m.code));if(!R)return;audit('play room closed',R.hostName,R.game.name);
    for(const x of R.members.values()){x.c.pl=null;x.c.send({t:'pl.end',code:R.code,why:'Staff closed this room.'})}plRooms.delete(R.code)}
    if(m.t==='pl.all')c.send({t:'pl.rooms',all:true,rooms:[...plRooms.values()].map(R=>({...plPub(R),priv:R.priv}))})}

  return{
    handle(c,m){const t=m.t;
      if(t.startsWith('sv.'))return svMsg(c,m);
      if(t.startsWith('place.'))return placeMsg(c,m);
      if(t==='pl.close'||t==='pl.all')return plAdmin(c,m);
      if(t.startsWith('pl.'))return plMsg(c,m);},
    drop(c){try{plLeave(c)}catch(e){}c.placeOn=false},
    onAuth(c){try{svList(c)}catch(e){}},
    vcAllowed,vcKeys,vcTitle,
    http(req,res,p){
      if(p==='/place.bin'){res.writeHead(200,{'Content-Type':'application/octet-stream','Cache-Control':'no-store','Content-Length':board.length});return res.end(Buffer.from(board)),true}
      return false},
    stats:()=>({servers:Object.keys(db.sv).length,rooms:plRooms.size,pixels:Object.values(P.n).reduce((a,b)=>a+b,0)})
  };
};
