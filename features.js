
'use strict';
module.exports=function(X){
  const {db,online,conns,crypto,clean,key,staffLevel,audit,touch,banLeft,BAD,shownStaff}=X;
  const now=()=>Date.now();
  const nameOf=k=>(db.accounts[k]||{}).name||k;
  const filter=(t,n)=>{let x=clean(t,n);for(const w of BAD)x=x.replace(new RegExp(w,'ig'),m=>'*'.repeat(m.length));return x};
  const rid=n=>crypto.randomBytes(n||5).toString('hex');
  const mkInvite=()=>{let s;do{s=Array.from({length:6},()=>'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[crypto.randomInt(31)]).join('')}while(Object.values(db.sv).some(v=>v.code===s));return s};

  function slow(c){const t=now();c.ctok=Math.min(X.LIM.chatBurst+2,c.ctok+(t-c.clast)/1000*X.LIM.chatPerSec);c.clast=t;if(c.ctok<1){c.send({t:'notice',text:'You are sending messages too fast.'});return true}c.ctok--;return false}
  function silenced(c){const a=c.acct,t=now();if(!a){c.send({t:'notice',text:'Sign in to do that.'});return true}
    if(a.muted>t||c.muteUntil>t){c.send({t:'notice',text:'You are muted.'});return true}
    if(a.ban>t){c.send({t:'notice',text:'You are banned for '+banLeft(a.ban-t)+'.'});return true}return false}

  const CHATTY=['text','threads','thread'];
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

  const manager=(s,c)=>{const a=c.acct;if(!a)return false;if(staffLevel(c)>=2)return true;if(isMain(s))return staffLevel(c)>=1;return s.owner===a.key||s.admins.includes(a.key)};
  const chan=(s,id)=>s.ch.find(x=>x.id===id);
  const msgs=(s,ch)=>s.m[ch]||(s.m[ch]=[]);
  function seenOf(a){if(!a.svSeen||typeof a.svSeen!=='object')a.svSeen={};return a.svSeen}
  function svView(s,c){const a=c.acct,seen=a?seenOf(a):{},mine=member(s,a),mng=manager(s,c);
    return{id:s.id,name:s.name,color:s.color||'#F5B700',main:isMain(s),owner:s.owner?nameOf(s.owner):'',role:mine?roleOf(s,a):'',manage:mng,code:(mng||mine)&&!isMain(s)?s.code:'',
      n:isMain(s)?Object.keys(db.accounts).length:s.members.length,
      ch:s.ch.map(x=>{const L=s.m[x.id]||[],last=L[L.length-1];return{id:x.id,name:x.name,kind:x.kind,staff:!!x.staff,unread:!!(a&&last&&last.f!==a.key&&last.ts>(seen[s.id+'/'+x.id]||0)),
        ping:!!(a&&L.some(m=>m.ts>(seen[s.id+'/'+x.id]||0)&&m.f!==a.key&&new RegExp('@('+a.name+'|everyone)\\b','i').test(m.t)))}})}}
  const msgView=m=>({id:m.id,f:nameOf(m.f),t:m.t,ts:m.ts,e:m.e||0,r:m.r||null,x:m.x||null,st:m.st||'',th:m.th||null});
  function svFor(c){const a=c.acct;return Object.values(db.sv).filter(s=>isMain(s)||(a&&s.members.includes(a.key)))}
  function svList(c){c.send({t:'sv.list',list:svFor(c).sort((x,y)=>(isMain(y)-isMain(x))||(x.at-y.at)).map(s=>svView(s,c))})}

  function svNotify(s,c,ch,text){const a=c.acct;if(!a)return;const short=String(text).slice(0,90),where=isMain(s)?'':' in '+s.name;
    const names=new Set();const re=/@([A-Za-z0-9_]{2,16})/g;let mm;while((mm=re.exec(text))&&names.size<20)names.add(mm[1].toLowerCase());
    const everyone=names.has('everyone');names.delete('everyone');
    for(const n of names){const o=acctByName(n);if(!o||o.key===a.key)continue;if(!isMain(s)&&!s.members.includes(o.key))continue;notify(o.key,{kind:'ping',text:a.name+' mentioned you in #'+ch.name+where+': '+short,sv:s.id,ch:ch.id})}
    const audience=isMain(s)?[...online.keys()]:s.members;
    if(everyone&&manager(s,c))for(const k of audience){if(k===a.key)continue;notify(k,{kind:'ping',text:a.name+' pinged everyone in #'+ch.name+where+': '+short,sv:s.id,ch:ch.id})}
    if(ch.staff)for(const k of audience){if(k===a.key)continue;notify(k,{kind:'ann',text:'📣 '+(isMain(s)?'':s.name+' ')+'#'+ch.name+': '+short,sv:s.id,ch:ch.id})}}
  function svPush(s,o){if(isMain(s)){for(const x of conns.values())if(x.acct||x.svRead)x.send(o);return}for(const k of s.members){const x=online.get(k);if(x)x.send(o)}}
  function svLists(s){if(isMain(s)){for(const x of conns.values())if(x.acct)svList(x);return}for(const k of s.members){const x=online.get(k);if(x)svList(x)}}
  function svMembers(s){const keys=isMain(s)?Object.keys(db.accounts):s.members;
    const list=keys.map(k=>{const a=db.accounts[k];if(!a)return null;return{name:a.name,on:online.has(k),role:isMain(s)?(X.staffOf(a)||''):roleOf(s,a),staff:shownStaff(a)||''}}).filter(Boolean);

    if(isMain(s)){const on=list.filter(x=>x.on),off=list.filter(x=>!x.on).slice(0,60);return on.concat(off)}return list}
  function sysMsg(s,ch,text){const L=msgs(s,ch),m={id:rid(4),f:'',t:text,ts:now(),st:'sys'};L.push(m);if(L.length>SV_KEEP)L.splice(0,L.length-SV_KEEP);touch();svPush(s,{t:'sv.msg',id:s.id,ch,m:msgView(m)})}
  function svMsg(c,m){
    const a=c.acct,reply=(ok,err,extra)=>c.send({t:'sv.res',req:m.req,ok,err,...(extra||{})});
    const s=m.id!=null?db.sv[String(m.id)]:null;
    switch(m.t){
      case'sv.list':return svList(c);
      case'sv.history':{if(!s)return;if(!member(s,a)&&!(isMain(s)&&!a))return;const ch=chan(s,String(m.ch));if(!ch||!CHATTY.includes(ch.kind))return;
        if(!a)c.svRead=true;c.send({t:'sv.history',id:s.id,ch:ch.id,msgs:msgs(s,ch.id).map(msgView)});
        if(a){seenOf(a)[s.id+'/'+ch.id]=now();touch()}return}
      case'sv.members':{if(!s||!(member(s,a)||isMain(s)))return;return c.send({t:'sv.members',id:s.id,list:svMembers(s)})}
      case'sv.read':{if(!s||!member(s,a))return;const ch=chan(s,String(m.ch));if(!ch)return;seenOf(a)[s.id+'/'+ch.id]=now();touch();return}
      case'sv.typing':{if(!s||!member(s,a))return;const t=now();if(c.typT&&t-c.typT<2500)return;c.typT=t;svPush(s,{t:'sv.typing',id:s.id,ch:String(m.ch).slice(0,24),name:a.name});return}
      case'sv.send':{
        if(silenced(c))return;if(!s||!member(s,a))return reply(false,'You are not in that server.');
        const ch=chan(s,String(m.ch));if(!ch||!CHATTY.includes(ch.kind))return reply(false,'No such channel.');
        if(ch.staff&&!manager(s,c))return reply(false,'Only staff can post in #'+ch.name+'.');
        if(slow(c))return reply(false,'Slow down.');
        const text=filter(m.text,800);if(!text)return reply(false,'Type a message first.');
        const L=msgs(s,ch.id),rp=m.reply?L.find(x=>x.id===String(m.reply)):null;
        const msg={id:rid(4),f:a.key,t:text,ts:now(),st:shownStaff(a)||''};if(rp)msg.r={id:rp.id,f:nameOf(rp.f),t:String(rp.t).slice(0,80)};
        L.push(msg);if(L.length>SV_KEEP)L.splice(0,L.length-SV_KEEP);seenOf(a)[s.id+'/'+ch.id]=msg.ts;touch();
        svPush(s,{t:'sv.msg',id:s.id,ch:ch.id,m:msgView(msg)});svNotify(s,c,ch,text);reply(true);{const am=/(^|\s)@ai\b\s*(.*)$/is.exec(text);if(am&&am[2].trim())aiPublic(s,ch,c,am[2].trim()).catch(()=>{})}return}
      case'sv.thread':{if(silenced(c))return;if(!s||!member(s,a))return reply(false,'You are not in that server.');
        const ch=chan(s,String(m.ch));if(!ch||ch.kind!=='threads')return reply(false,'Threads only work in a threads channel.');
        if(slow(c))return reply(false,'Slow down.');
        const title=filter(m.title,60),text=filter(m.text,800);if(!title)return reply(false,'Give the thread a title.');
        if(s.ch.filter(x=>x.kind==='thread').length>=300)return reply(false,'This server has too many threads.');
        const tid='t'+rid(6);s.ch.push({id:tid,name:title,kind:'thread',parent:ch.id,by:a.key});
        const starter={id:rid(4),f:a.key,t:title,ts:now(),st:shownStaff(a)||'',th:tid};const L=msgs(s,ch.id);L.push(starter);if(L.length>SV_KEEP)L.splice(0,L.length-SV_KEEP);
        msgs(s,tid).push({id:rid(4),f:a.key,t:text||title,ts:now(),st:shownStaff(a)||''});
        seenOf(a)[s.id+'/'+tid]=now();touch();svLists(s);svPush(s,{t:'sv.msg',id:s.id,ch:ch.id,m:msgView(starter)});return reply(true,'',{th:tid})}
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
      case'sv.chadd':{if(!s||!manager(s,c))return reply(false,'Only server admins can add channels.');if(s.ch.filter(x=>x.kind!=='thread').length>=SV_MAX_CH)return reply(false,'Up to '+SV_MAX_CH+' channels.');
        const kind=m.kind==='voice'?'voice':m.kind==='threads'?'threads':'text',raw=filter(m.name,24);if(!raw)return reply(false,'Name the channel.');
        const name=kind!=='voice'?raw.toLowerCase().replace(/\s+/g,'-').replace(/[^a-z0-9_-]/g,'')||'channel':raw;let id=name.toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,16)||'ch';while(chan(s,id))id+=crypto.randomInt(10);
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

  const vcParse=chat=>{const p=String(chat).split(':');return{s:db.sv[p[1]],ch:p[2]}};
  function vcAllowed(c,sid,ch){const s=db.sv[String(sid)];if(!s||!member(s,c.acct))return null;const v=chan(s,String(ch));if(!v||v.kind!=='voice')return null;return'sv:'+s.id+':'+v.id}
  function vcKeys(chat){const {s}=vcParse(chat);if(!s)return[];return isMain(s)?[...online.keys()]:s.members.slice()}
  function vcTitle(chat){const {s,ch}=vcParse(chat);if(!s)return'Voice';const v=chan(s,ch);return(v?v.name:'Voice')+' · '+s.name}

  const PAL=['#FFFFFF','#E4E4E4','#888888','#222222','#000000','#6D001A','#BE0039','#FF4500','#FFA800','#FFD635','#FFF8B8','#00A368','#00CC78','#7EED56',
    '#00756F','#009EAA','#00CCC0','#2450A4','#3690EA','#51E9F4','#493AC1','#6A5CFF','#94B3FF','#811E9F','#B44AC0','#E4ABFF','#DE107F','#FF3881','#FF99AA','#6D482F','#9C6926','#FFB470'];

  const PREM=[
    {id:'gold',name:'Gold',k:'solid',c:['#D4A017','#FFE680'],p:150},{id:'chrome',name:'Chrome',k:'grad',c:['#F5F7FA','#8A9099'],p:200},
    {id:'sunset',name:'Sunset',k:'grad',c:['#FF5F6D','#FFC371'],p:250},{id:'ocean',name:'Ocean',k:'grad',c:['#00C6FF','#0072FF'],p:250},
    {id:'aurora',name:'Aurora',k:'grad',c:['#00F5A0','#7B2FF7'],p:300},{id:'candy',name:'Cotton candy',k:'grad',c:['#FBC2EB','#A6C1EE'],p:250},
    {id:'fire',name:'Fire',k:'grad',c:['#F83600','#F9D423'],p:300},{id:'mint',name:'Mint ice',k:'grad',c:['#D4FC79','#96E6A1'],p:200},
    {id:'night',name:'Midnight',k:'grad',c:['#141E30','#4A6FA5'],p:250},{id:'berry',name:'Berry',k:'grad',c:['#8E2DE2','#FF0080'],p:300},
    {id:'rainbow',name:'Rainbow',k:'anim',a:'rainbow',c:['#FF0000','#00FF00'],p:800},{id:'pulse',name:'Heartbeat',k:'anim',a:'pulse',c:['#FF1744','#5A0010'],p:500},
    {id:'neon',name:'Neon flicker',k:'anim',a:'pulse',c:['#39FF14','#0B3D02'],p:500},{id:'glitter',name:'Glitter',k:'anim',a:'sparkle',c:['#E8C547','#FFFFFF'],p:600},
    {id:'lava',name:'Lava',k:'anim',a:'flow',c:['#FF4E00','#8B0000'],p:650},{id:'galaxy',name:'Galaxy',k:'anim',a:'sparkle',c:['#1A0B3B','#C9B8FF'],p:700},
    {id:'ice',name:'Ice shimmer',k:'anim',a:'flow',c:['#A5F2FF','#3A7BD5'],p:550},{id:'disco',name:'Disco',k:'anim',a:'disco',c:['#FF00CC','#00E5FF'],p:900},
    {id:'emerald',name:'Emerald',k:'grad',c:['#43E97B','#38F9D7'],p:200},{id:'ruby',name:'Ruby',k:'grad',c:['#E52D27','#B31217'],p:200},
    {id:'sapphire',name:'Sapphire',k:'grad',c:['#2193B0','#6DD5ED'],p:200},{id:'amethyst',name:'Amethyst',k:'grad',c:['#9D50BB','#6E48AA'],p:220},
    {id:'coral',name:'Coral',k:'grad',c:['#FF9A8B','#FF6A88'],p:180},{id:'teal',name:'Teal',k:'grad',c:['#11998E','#38EF7D'],p:180},
    {id:'crimson',name:'Crimson',k:'solid',c:['#8E0E00','#D31027'],p:160},{id:'indigo',name:'Indigo',k:'grad',c:['#4B6CB7','#182848'],p:200},
    {id:'lime',name:'Lime',k:'grad',c:['#A8FF78','#78FFD6'],p:180},{id:'magenta',name:'Magenta',k:'solid',c:['#C31432','#240B36'],p:170},
    {id:'slate',name:'Slate',k:'grad',c:['#616161','#9BC5C3'],p:150},{id:'rose',name:'Rose gold',k:'grad',c:['#F4C4F3','#FC67FA'],p:260},
    {id:'amber',name:'Amber',k:'grad',c:['#FFB75E','#ED8F03'],p:180},{id:'jade',name:'Jade',k:'grad',c:['#1D976C','#93F9B9'],p:200},
    {id:'bronze',name:'Bronze',k:'solid',c:['#CD7F32','#8C5A1B'],p:170},{id:'copper',name:'Copper',k:'grad',c:['#B79891','#94716B'],p:160},
    {id:'pearl',name:'Pearl',k:'grad',c:['#EAECC6','#2BC0E4'],p:220},{id:'onyx',name:'Onyx',k:'solid',c:['#333333','#000000'],p:150},
    {id:'turquoise',name:'Turquoise',k:'grad',c:['#06BEB6','#48B1BF'],p:190},{id:'lavender',name:'Lavender',k:'grad',c:['#C9D6FF','#E2E2E2'],p:160},
    {id:'peach',name:'Peach',k:'grad',c:['#FFD3A5','#FD6585'],p:190},{id:'grape',name:'Grape',k:'grad',c:['#DA22FF','#9733EE'],p:230},
    {id:'forest',name:'Forest',k:'grad',c:['#5A3F37','#2C7744'],p:200},{id:'flamingo',name:'Flamingo',k:'grad',c:['#F09819','#FF5858'],p:210},
    {id:'steel',name:'Steel',k:'grad',c:['#BDC3C7','#2C3E50'],p:170},{id:'bubblegum',name:'Bubblegum',k:'grad',c:['#FC5C7D','#6A82FB'],p:220},
    {id:'tropic',name:'Tropic',k:'grad',c:['#00F260','#0575E6'],p:230},{id:'ember',name:'Ember',k:'grad',c:['#FF512F','#DD2476'],p:240},
    {id:'arctic',name:'Arctic',k:'grad',c:['#E0EAFC','#CFDEF3'],p:160},{id:'dusk',name:'Dusk',k:'grad',c:['#2C3E50','#FD746C'],p:230},
    {id:'meadow',name:'Meadow',k:'grad',c:['#C6FFDD','#FBD786'],p:200},{id:'cherry',name:'Cherry',k:'grad',c:['#EB3349','#F45C43'],p:200},
    {id:'twilight',name:'Twilight',k:'grad',c:['#0F2027','#2C5364'],p:240},{id:'seafoam',name:'Seafoam',k:'grad',c:['#4DA0B0','#D39D38'],p:200},
    {id:'strobe',name:'Strobe',k:'anim',a:'pulse',c:['#FFFFFF','#111111'],p:500},{id:'comet',name:'Comet',k:'anim',a:'flow',c:['#5433FF','#20BDFF'],p:650},
    {id:'prism',name:'Prism',k:'anim',a:'rainbow',c:['#FF0000','#0000FF'],p:850},{id:'electric',name:'Electric',k:'anim',a:'sparkle',c:['#F0FF00','#00D4FF'],p:700},
    {id:'phantom',name:'Phantom',k:'anim',a:'flow',c:['#3A1C71','#D76D77'],p:650},{id:'solarflare',name:'Solar flare',k:'anim',a:'disco',c:['#FFD200','#FF512F'],p:900}];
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
  const last=new Map();
  const watchers=()=>{let n=0;for(const x of conns.values())if(x.placeOn)n++;return n};
  const top=()=>Object.entries(P.n).sort((a,b)=>b[1]-a[1]).slice(0,10).map(([k,n])=>({name:nameOf(k),n}));
  const pcast=o=>{for(const x of conns.values())if(x.placeOn)x.send(o)};
  const nextFor=c=>{if(!c.acct)return 0;if(staffLevel(c)>=2)return 0;return Math.max(0,(last.get(c.acct.key)||0)+P.cd*1000-now())};
  const pOwn=c=>c.acct&&Array.isArray(c.acct.plOwn)?c.acct.plOwn:[];
  const priceOf=it=>{const o=S.price&&S.price[it.id];return typeof o==='number'&&o>=0?o:it.p};
  const premView=()=>PREM.map(x=>({...x,p:priceOf(x)}));
  const pInfo=c=>({t:'place.info',w:PW,h:PH,pal:PAL,prem:premView(),own:staffLevel(c)>=2?PREM.map(x=>x.id):pOwn(c),cd:P.cd,lock:P.lock,next:nextFor(c),watch:watchers(),top:top(),staff:staffLevel(c),total:Object.values(P.n).reduce((a,b)=>a+b,0)});
  setInterval(()=>{const w=watchers();if(w)pcast({t:'place.watch',watch:w})},10000).unref();
  function placeMsg(c,m){
    switch(m.t){
      case'place.sub':c.placeOn=true;return c.send(pInfo(c));
      case'place.unsub':c.placeOn=false;return;
      case'place.who':{const x=m.x|0,y=m.y|0;if(x<0||y<0||x>=PW||y>=PH)return;const k=P.names[byIdx[y*PW+x]]||'';return c.send({t:'place.who',x,y,name:k?nameOf(k):''})}
      case'place.set':{
        const a=c.acct;if(!a)return c.send({t:'place.no',err:'Sign in to place pixels.'});if(silenced(c))return;
        if(P.lock&&staffLevel(c)<1)return c.send({t:'place.no',err:'The canvas is locked right now.'});
        const x=m.x|0,y=m.y|0,col=m.c|0;if(x<0||y<0||x>=PW||y>=PH||col<0)return;
        if(col>=PAL.length){const it=PREM[col-32];if(col<32||!it)return;if(staffLevel(c)<2&&!pOwn(c).includes(it.id))return c.send({t:'place.no',err:'Buy '+it.name+' in the Canvas shop first.'})}
        const wait=nextFor(c);if(wait>0)return c.send({t:'place.no',err:'Wait '+Math.ceil(wait/1000)+'s',next:wait});
        const i=y*PW+x;board[i]=col;byIdx[i]=idxFor(a.key);last.set(a.key,now());P.n[a.key]=(P.n[a.key]||0)+1;questTick(a,'pixel',1);pTouch();
        c.send({t:'place.ok',next:nextFor(c)});pcast({t:'place.px',x,y,c:col,by:a.name});return}
      case'place.buy':{const a=c.acct;if(!a)return c.send({t:'notice',text:'Sign in to buy colors.'});const it=PREM.find(x=>x.id===String(m.id));if(!it)return;const pr=priceOf(it);
        if(!Array.isArray(a.plOwn))a.plOwn=[];if(a.plOwn.includes(it.id))return c.send({t:'notice',text:'You already own '+it.name+'.'});
        if(a.coins<pr)return c.send({t:'notice',text:'You need '+pr+' coins for '+it.name+'.'});
        X.addCoins(a,-pr,'Canvas color: '+it.name);a.plOwn.push(it.id);touch();X.walletPush(c,a);c.send(pInfo(c));return c.send({t:'notice',text:'You bought '+it.name+'! Pick it at the end of the palette.'})}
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

  const fs=X.fs,path=X.path,MEDIA=path.join(X.DATA,'media');try{fs.mkdirSync(MEDIA,{recursive:true})}catch(e){}
  const MEDIA_MAX=(+process.env.MEDIA_MAX_MB||10240)*1048576,MAXV=(+process.env.MAX_VIDEO_MB||500)*1048576,MAXS=(+process.env.MAX_SHORT_MB||150)*1048576;
  if(!db.vids||typeof db.vids!=='object')db.vids={};
  if(!Array.isArray(db.sched))db.sched=[];
  if(!db.site||typeof db.site!=='object')db.site={};
  const S=db.site;S.theme=S.theme||'none';S.codes=S.codes&&typeof S.codes==='object'?S.codes:{};S.words=Array.isArray(S.words)?S.words:[];
  S.maint=!!S.maint;if(typeof S.maintMsg!=='string')S.maintMsg='Excalibur is down for maintenance. Check back soon!';
  if(!S.slow||typeof S.slow!=='object')S.slow={};if(!S.plays||typeof S.plays!=='object')S.plays={};if(!S.playday||typeof S.playday!=='object')S.playday={};
  if(!Array.isArray(S.gamesHide))S.gamesHide=[];if(!Array.isArray(S.gamesAdd))S.gamesAdd=[];
  if(!S.chest||typeof S.chest!=='object')S.chest={};if(!S.price||typeof S.price!=='object')S.price={};
  if(!Array.isArray(S.banWords))S.banWords=['avik','rungta'];if(!Array.isArray(S.flagWords))S.flagWords=['mateo','algo'];
  if(!S.likes||typeof S.likes!=='object')S.likes={};
  for(const w of S.words)if(!BAD.includes(w))BAD.push(w);
  const BANNERS=12;
  function prof(a){if(!a.prof||typeof a.prof!=='object')a.prof={};const p=a.prof;if(typeof p.bio!=='string')p.bio='';if(!Array.isArray(p.mods))p.mods=[];if(!Array.isArray(p.bans))p.bans=[];
    if(!Array.isArray(p.emotes))p.emotes=[];if(typeof p.subN!=='number')p.subN=0;if(!p.pass||typeof p.pass!=='object')p.pass={on:false,price:200};return p}
  const subTo=a=>Array.isArray(a.subTo)?a.subTo:(a.subTo=[]);
  const iconMap={};
  const iconVer=a=>{const p=prof(a);return p.icon?p.icon.ver||1:0};
  for(const a of Object.values(db.accounts)){if(a.prof&&a.prof.icon)iconMap[a.name]=iconVer(a)}
  const acctByName=n=>db.accounts[key(clean(n,24))]||null;
  const isStaff=c=>staffLevel(c)>=1;
  const hasPass=(a,o)=>!!a&&(a.key===o.key||(a.passes&&a.passes[o.key]>now()));
  const isChMod=(a,o)=>!!a&&(a.key===o.key||prof(o).mods.includes(a.key));
  function liveOf(o){for(const R of plRooms.values())if(R.owner===o.key)return R;return null}
  const refreshLive=o=>{const R=liveOf(o);if(R)plState(R)};
  function chView(o,c){const a=c.acct,p=prof(o),vids=Object.values(db.vids).filter(v=>v.owner===o.key&&!v.hidden);
    const likes=vids.reduce((n,v)=>n+v.likes.length,0),R=liveOf(o);
    return{name:o.name,bio:p.bio,icon:p.icon||null,banner:p.banner|0,subs:p.subN,likes,views:vids.reduce((n,v)=>n+v.views,0),nv:vids.filter(v=>v.type==='video').length,ns:vids.filter(v=>v.type!=='video').length,
      verified:!!p.verified,joined:o.created||0,staff:shownStaff(o)||'',pass:{on:!!p.pass.on,price:p.pass.price|0},emotes:p.emotes.map(e=>({id:e.id,name:e.name})),
      mods:p.mods.map(nameOf),me:!!a&&a.key===o.key,subbed:!!a&&subTo(a).includes(o.key),hasPass:hasPass(a,o),isMod:isChMod(a,o),bans:a&&a.key===o.key?p.bans.map(nameOf):undefined,
      live:R&&!R.priv?{code:R.code,title:R.title,n:R.members.size,game:R.game}:null,
      sched:db.sched.filter(x=>x.owner===o.key&&x.at>now()-3600e3).map(x=>schView(x,a))}}
  const schView=(x,a)=>({id:x.id,title:x.title,game:x.game,at:x.at,by:nameOf(x.owner),remind:!!a&&x.rem.includes(a.key),n:x.rem.length});

  const notify=(k,o)=>{const x=online.get(k);if(x)x.send({t:'nt',...o});pushOut(k,o)};
  const B64u=b=>Buffer.from(b).toString('base64url');
  const unB64u=s=>Buffer.from(String(s),'base64url');
  function vapid(){if(!db.vapid||!db.vapid.pub||!db.vapid.priv){const e=crypto.createECDH('prime256v1');e.generateKeys();const d=e.getPrivateKey();
    db.vapid={pub:B64u(e.getPublicKey()),priv:B64u(Buffer.concat([Buffer.alloc(32-d.length),d]))};touch()}return db.vapid}
  function vapidJwt(aud){const K=vapid(),pub=unB64u(K.pub);
    const key=crypto.createPrivateKey({key:{kty:'EC',crv:'P-256',d:K.priv,x:B64u(pub.subarray(1,33)),y:B64u(pub.subarray(33,65))},format:'jwk'});
    const h=B64u(JSON.stringify({typ:'JWT',alg:'ES256'})),p=B64u(JSON.stringify({aud,exp:Math.floor(Date.now()/1000)+12*3600,sub:process.env.VAPID_EMAIL||'mailto:owner@excalibur.example'}));
    return h+'.'+p+'.'+B64u(crypto.sign('sha256',Buffer.from(h+'.'+p),{key,dsaEncoding:'ieee-p1363'}))}
  function pushBody(sub,payload){const ua=unB64u(sub.keys.p256dh),auth=unB64u(sub.keys.auth);
    const as=crypto.createECDH('prime256v1');as.generateKeys();const asPub=as.getPublicKey();const secret=as.computeSecret(ua);
    const hk=(salt,ikm,info,len)=>Buffer.from(crypto.hkdfSync('sha256',ikm,salt,info,len));
    const prk=hk(auth,secret,Buffer.concat([Buffer.from('WebPush: info\0'),ua,asPub]),32);
    const salt=crypto.randomBytes(16),cek=hk(salt,prk,Buffer.from('Content-Encoding: aes128gcm\0'),16),nonce=hk(salt,prk,Buffer.from('Content-Encoding: nonce\0'),12);
    const c=crypto.createCipheriv('aes-128-gcm',cek,nonce);
    const enc=Buffer.concat([c.update(Buffer.concat([Buffer.from(payload),Buffer.from([2])])),c.final(),c.getAuthTag()]);
    const rs=Buffer.alloc(4);rs.writeUInt32BE(4096,0);
    return Buffer.concat([salt,rs,Buffer.from([asPub.length]),asPub,enc])}
  function pushSend(sub,payload,done){let u,body;try{u=new URL(sub.endpoint);body=pushBody(sub,payload)}catch(e){return done(0)}
    const jwt=vapidJwt(u.origin);
    const rq=require('https').request({method:'POST',hostname:u.hostname,port:u.port||undefined,path:u.pathname+u.search,headers:{Authorization:'vapid t='+jwt+', k='+vapid().pub,'Content-Encoding':'aes128gcm','Content-Type':'application/octet-stream','Content-Length':body.length,TTL:'86400',Urgency:'normal'}},res=>{res.resume();done(res.statusCode)});
    rq.on('error',()=>done(0));rq.setTimeout(10000,()=>rq.destroy());rq.end(body)}
  function pushOut(k,o,cb){const a=db.accounts[k];const subs=a?(prof(a).push||[]):[];if(!subs.length){if(cb)cb([]);return}const codes=[];let left=subs.length;
    const payload=JSON.stringify({title:'Excalibur',body:String(o.text||'').slice(0,160),kind:o.kind||'',url:'/'});
    for(const sub of subs.slice())pushSend(sub,payload,code=>{codes.push(code);if(code!==201&&code!==200)console.error('push failed',code,sub.endpoint.slice(0,60));if(code===404||code===410){const p=prof(a);p.push=(p.push||[]).filter(x=>x.endpoint!==sub.endpoint);touch()}if(--left===0&&cb)cb(codes)})}
  function pushMsg(c,m){const a=c.acct,reply=(ok,err,extra)=>c.send({t:'push.res',req:m.req,ok,err,...(extra||{})});
    if(m.t==='push.key')return reply(true,'',{key:vapid().pub});
    if(!a)return reply(false,'Sign in first.');
    const p=prof(a);if(!Array.isArray(p.push))p.push=[];
    if(m.t==='push.sub'){const s=m.sub||{},ep=String(s.endpoint||''),k=s.keys||{};
      if(!/^https:\/\//.test(ep)||ep.length>600||typeof k.p256dh!=='string'||typeof k.auth!=='string')return reply(false,'Bad subscription.');
      p.push=p.push.filter(x=>x.endpoint!==ep);p.push.push({endpoint:ep,keys:{p256dh:k.p256dh,auth:k.auth}});if(p.push.length>5)p.push.splice(0,p.push.length-5);touch();return reply(true)}
    if(m.t==='push.test')return pushOut(a.key,{kind:'test',text:'Test notification: your alerts are working.'},codes=>reply(true,'',{sent:codes.length,codes}));
    if(m.t==='push.unsub'){const ep=String(m.endpoint||'');p.push=p.push.filter(x=>x.endpoint!==ep);touch();return reply(true)}
    return reply(false,'Unknown request.')}

  function notifySubs(o,msg){for(const x of online.values())if(x.acct&&subTo(x.acct).includes(o.key))x.send({t:'nt',...msg})}
  const AI_KEY=String(process.env.POLLINATIONS_KEY||process.env.POLLINATIONS_API_KEY||'').trim();
  const FREE_URL=process.env.AI_FREE_URL||process.env.AI_URL||'https://text.pollinations.ai/openai';
  const AI_URL=process.env.AI_URL||(AI_KEY?'https://gen.pollinations.ai/v1/chat/completions':'https://text.pollinations.ai/openai'),AI_MODEL=process.env.AI_MODEL||'openai';
  const aiUse=new Map();
  const AI_SYS="You are Verity, the friendly AI helper on Excalibur, a website with free browser games, a Discord-style Social area with servers and channels, Watch (videos, Shorts and live streams), a shared pixel Canvas, a Web tab, and Rewards (daily streak, daily chest, daily quests, level road, achievements, redeem codes). Many players are students, so keep everything age-appropriate and kind. You are a yellow smiley ball. Keep answers short and casual (1 to 4 sentences unless asked for more). Never ask for or share personal information, passwords, or addresses. Refuse anything harmful, sexual, hateful, or about cheating, hacking, or getting into the admin panel. You cannot see private data, other people's accounts, or admin tools. ";
  const AI_ACT="On the Verity page you may format replies with Markdown: **bold**, *italic*, `inline code`, bullet lists, and fenced code blocks with a language, like ```js. You can also DO things on the site. When the user asks you to do something, add action tags at the very end of your reply, one per line, in the order they should run. You may chain several to do multi-step tasks. Tags: [[open_game:EXACT GAME NAME]] start a game; [[exit_game]] close the current game; [[go:PAGE]] where PAGE is games, library, watch, friends, chat, place, web, ai, rewards, settings or account; [[search:WORDS]] search the game library; [[favorite:GAME NAME]] add a game to favourites; [[claim_daily]] claim the daily streak reward; [[claim_level]] claim the next level road reward; [[open_chest]] open the daily chest; [[redeem:CODE]] redeem a code; [[play_music:SONG NAME]] play a song from the site's music library for this user; [[stop_music]] stop it; [[key:KEY:MS]] hold a key in the current game for MS milliseconds (KEY like ArrowLeft, ArrowRight, ArrowUp, ArrowDown, Space, Enter, w, a, s, d); [[click:X,Y]] click the current game at a spot where X and Y go from 0 to 1 (0.5,0.5 is the middle); [[wait:SECONDS]] pause up to 10 seconds between steps; [[scroll:up]] or [[scroll:down]] scroll the page; [[tap:N]] click the on-screen item numbered N in the SCREEN list you are given; [[type:N|TEXT]] type TEXT into the text box numbered N; [[press:KEY]] press a key on the page (Enter, Escape, Tab); [[open_video:WORDS]] search Watch for videos; [[dm:NAME|TEXT]] send a direct message to a friend, only when the user tells you exactly what to send; [[add_friend:NAME]] send a friend request; [[volume:0-100]] set the site music volume; [[look]] take a fresh look at the screen and keep working (use it after steps that change the page, until the task is finished); [[play:GOAL]] start playing the current game yourself, looking at the screen and pressing keys or clicking each turn until the goal is reached or the user stops you; [[done]] the task is finished. When you get a SCREEN list, use [[tap:N]] to press things on the page instead of guessing. Only use tags when the user asks you to do something, and only control a game when they ask you to. Example: the user says 'open retro bowl then claim my daily'. You reply 'On it! Starting Retro Bowl and claiming your reward.' and then, on separate lines, [[open_game:Retro Bowl]] and [[claim_daily]]. Always use the exact [[name:value]] format with double square brackets.";
  function aiOk(c){if(!c.acct)return'Please log in before messaging Verity.';const k=c.acct.key,t=now(),last=aiUse.get(k)||0;if(t-last<4500)return"You're sending messages too fast!";aiUse.set(k,t);return''}
  const AIP=(()=>{const L=[];const cu=process.env.AI_URL,ck=process.env.AI_API_KEY;
    if(cu)L.push({id:'custom',url:cu,key:ck||'',model:process.env.AI_MODEL||'openai',big:process.env.AI_MODEL_BIG||process.env.AI_MODEL||'openai',img:true});
    if(AI_KEY)L.push({id:'pollinations',url:'https://gen.pollinations.ai/v1/chat/completions',key:AI_KEY,model:'openai',big:'openai-large',img:true});
    L.push({id:'llm7',url:process.env.LLM7_URL||'https://api.llm7.io/v1/chat/completions',key:process.env.LLM7_KEY||'unused',model:process.env.LLM7_MODEL||'default',big:process.env.LLM7_MODEL_BIG||'pro',img:false});
    L.push({id:'pollinations-free',url:process.env.POLL_FREE_URL||'https://text.pollinations.ai/openai',key:'',model:'openai',big:'openai',img:false});return L})();
  const AIST={};for(const p of AIP)AIST[p.id]={ok:null,at:0,err:'',cool:0,n:0};
  const noImg=ms=>ms.map(m=>Array.isArray(m.content)?{...m,content:m.content.filter(x=>x&&x.type==='text').map(x=>x.text).join('\n')+'\n(A screenshot was attached but could not be shown to you.)'}:m);
  async function aiCall(messages,again,model){if(typeof fetch!=='function')throw new Error('no fetch');const big=!!model&&model!==AI_MODEL&&model!=='openai';let last=null;const t=now();
    const order=AIP.filter(p=>AIST[p.id].cool<=t);const list=order.length?order:AIP.slice();
    for(const p of list){const st=AIST[p.id];try{const out=await aiCall1(p,p.img?messages:noImg(messages),big?p.big:p.model);st.ok=true;st.at=now();st.err='';st.n++;return out}
      catch(e){last=e;const m=String(e&&e.message||e);st.ok=false;st.at=now();st.err=m.slice(0,80);const code=+(/AI (\d+)/.exec(m)||[])[1]||0;
        st.cool=now()+(code===401||code===402||code===403?600e3:code===429?30e3:code>=500?20e3:code===400?0:15e3);
        if(code===400&&big){try{const out=await aiCall1(p,p.img?messages:noImg(messages),p.model);st.ok=true;st.err='';st.cool=0;return out}catch(e2){}}}}
    if(!again){await new Promise(z=>setTimeout(z,1500));for(const p of AIP)AIST[p.id].cool=Math.min(AIST[p.id].cool,now()+1);return aiCall(messages,true,model)}
    throw last||new Error('AI busy')}
  async function aiCall1(p,messages,model){const ac=new AbortController(),tm=setTimeout(()=>{try{ac.abort()}catch(e){}},30000);
    try{const r=await fetch(p.url,{method:'POST',headers:{'content-type':'application/json',...(p.key?{authorization:'Bearer '+p.key}:{})},body:JSON.stringify({model,messages,...(p.id.startsWith('pollinations')?{private:true,referrer:'excalibur'}:{})}),signal:ac.signal});
      const ct=String(r.headers.get('content-type')||'');if(!r.ok){try{await r.text()}catch(e){}throw new Error('AI '+r.status)}
      if(/json/.test(ct)){const j=await r.json();const mm=j&&j.choices&&j.choices[0]&&j.choices[0].message;const x=mm&&mm.content;if(typeof x==='string'&&x.trim())return x;throw new Error('AI empty')}
      const tx=await r.text();if(!tx.trim()||/^\s*</.test(tx))throw new Error('AI bad');return tx}finally{clearTimeout(tm)}}
  const aiStatus=()=>AIP.map(p=>({id:p.id,ok:AIST[p.id].ok,at:AIST[p.id].at,err:AIST[p.id].err,answers:AIST[p.id].n}));
  function aiClean(t,allowAct){let x=String(t||'').replace(/\r/g,'').trim();const acts=[];
    if(allowAct){const re=/\[\[([a-z_]{2,20})(?::([^\]]{1,300}))?\]\]/gi;let m;while((m=re.exec(x))&&acts.length<25)acts.push({k:m[1].toLowerCase(),v:clean(m[2]||'',300)})}
    x=x.replace(/\[\[[^\]]*\]\]/g,'').trim();return{text:filter(x,4000)||'Hmm, I could not think of an answer. Try asking another way!',acts,act:acts[0]||null}}
  function aiHist(h){return(Array.isArray(h)?h:[]).slice(-10).map(x=>({role:x&&x.r==='me'?'user':'assistant',content:clean(x&&x.t,600)})).filter(x=>x.content)}
  const aiAngry=c=>!!(c.acct?c.acct.verityAngry:c.verityAngry);const ANGRY='You have 3 days left';
  const EFFORT={low:0,medium:5,high:10,extra:20},aiTk=new Map();
  const VMODELS=(()=>{const o=AI_KEY?{low:AI_MODEL,medium:AI_MODEL,high:'openai-large',extra:'openai-large'}:{low:AI_MODEL,medium:AI_MODEL,high:AI_MODEL,extra:AI_MODEL};for(const p of String(process.env.VERITY_MODELS||'').split(',')){const[k,v]=p.split(':');if(EFFORT[k]!==undefined&&v)o[k]=v.trim().slice(0,60)}return o})();
  const EFFORT_SYS={low:' Keep answers short and quick.',medium:' Think carefully, step by step, before you answer, then give a clear and complete answer.',high:' Think very carefully and check your work. Give a thorough, accurate, well organized answer.',extra:' Use your deepest reasoning. Consider several approaches, check every fact and step, and give the best possible answer, as detailed as the question needs.'};
  const vprefs=a=>{a.vp=a.vp&&typeof a.vp==='object'?a.vp:{};if(typeof a.vp.instr!=='string')a.vp.instr='';if(EFFORT[a.vp.effort]===undefined)a.vp.effort='low';return a.vp};
  const instrSys=a=>{const i=a?vprefs(a).instr:'';return i?' The user wrote these custom instructions for you. Follow them unless they break the rules above: '+i:''};
  setInterval(()=>{const t=Date.now();for(const[k,x]of aiTk)if(t-x.at>900e3)aiTk.delete(k)},300e3).unref();
  const aiRate=new Map();setInterval(()=>{const t=Date.now();for(const[k,l]of aiRate)if(!l.length||t-l[l.length-1]>86400e3)aiRate.delete(k)},600e3).unref();
  function aiProxy(req,res,a){const t=Date.now(),L=(aiRate.get(a.key)||[]).filter(x=>t-x<86400e3);
    if(L.filter(x=>t-x<60e3).length>=40||L.length>=1500){json(res,429,{ok:false,err:'Please wait a minute before sending more messages.'});req.resume();return}
    readBody(req,4*1048576,async(e,b)=>{if(e)return json(res,413,{ok:false,err:'That is too big.'});let j;try{j=JSON.parse(b.toString('utf8'))}catch(x){return json(res,400,{ok:false})}
      const msgs=Array.isArray(j.messages)?j.messages.slice(-40):[];if(!msgs.length)return json(res,400,{ok:false});
      let model=String(j.model||AI_MODEL);const paidModels=new Set(['medium','high','extra'].map(k=>VMODELS[k]).filter(x=>x!==VMODELS.low));
      const tkId=String(req.headers['x-ai-ticket']||'');const tk=tkId?aiTk.get(tkId):null;if(tkId&&(!tk||tk.k!==a.key||tk.calls>=40))return json(res,402,{ok:false,err:'That request expired. Send it again.'});if(tk){tk.calls++;model=VMODELS[tk.effort]||AI_MODEL}else model=VMODELS.low||AI_MODEL;void paidModels;
      L.push(t);aiRate.set(a.key,L);
      try{const out=await aiCall(msgs,false,model);json(res,200,{choices:[{message:{role:'assistant',content:out}}]})}catch(x){json(res,502,{ok:false,err:'busy'})}})}
  async function aiMsg(c,m){const reply=(ok,err,extra)=>c.send({t:'ai.res',req:m.req,ok,err,...(extra||{})});
    if(m.t==='ai.prefs'){const a=c.acct;if(!a)return reply(false,'Sign in first.');const p=vprefs(a);if(typeof m.instr==='string')p.instr=filter(m.instr,1000);if(EFFORT[m.effort]!==undefined)p.effort=m.effort;touch();return reply(true,'',{instr:p.instr,effort:p.effort})}
    if(m.t==='ai.pay'){const a=c.acct;if(!a)return reply(false,'Please log in before messaging Verity.',{code:'guest'});const e=EFFORT[m.effort]!==undefined?m.effort:'low',cost=EFFORT[e];
      if(!cost)return reply(true,'',{ticket:'',cost:0,coins:a.coins});if(a.coins<cost)return reply(false,'You need '+cost+' coins for '+e[0].toUpperCase()+e.slice(1)+' effort. Switch to Low (free) or earn more coins.',{code:'coins'});
      X.addCoins(a,-cost,'Verity, '+e+' effort');X.walletPush(c,a);const id=rid(6);aiTk.set(id,{k:a.key,effort:e,cost,at:Date.now(),used:false,calls:0});return reply(true,'',{ticket:id,cost,coins:a.coins})}
    if(m.t==='ai.done'){const x=aiTk.get(String(m.ticket||''));if(x&&c.acct&&x.k===c.acct.key)x.used=true;return reply(true)}
    if(m.t==='ai.refund'){const a=c.acct,x=aiTk.get(String(m.ticket||''));if(!a||!x||x.k!==a.key||x.used)return reply(false,'Nothing to refund.');
      const L=(a.vRef||[]).filter(t=>Date.now()-t<3600e3);if(L.length>=6)return reply(false,'Too many refunds this hour.');L.push(Date.now());a.vRef=L;aiTk.delete(String(m.ticket));X.addCoins(a,x.cost,'Refund: Verity could not answer');X.walletPush(c,a);return reply(true,'',{coins:a.coins})}
    if(m.t==='ai.sounds'){if(!c.acct)return reply(false,'Sign in first.');return reply(true,'',{list:soundList('sounds')})}
    if(m.t==='ai.state'){const p=c.acct?vprefs(c.acct):{instr:'',effort:'low'};return reply(true,'',{guest:!c.acct,angry:aiAngry(c),since:(c.acct?c.acct.verityAt:c.verityAt)||0,sys:AI_SYS+AI_ACT+' You are talking to '+(c.acct?c.acct.name:'a guest')+' on the Verity page.',url:'/api/ai',proxy:true,freeUrl:'/api/ai',model:AI_MODEL,models:VMODELS,effortSys:EFFORT_SYS,costs:EFFORT,instr:p.instr,effort:p.effort})}
    if(m.t!=='ai.ask')return;if(!c.acct)return reply(false,'Please log in before messaging Verity.',{code:'guest'});if(aiAngry(c)){if(!filter(m.q,600))return reply(false,'Ask me something first!');return reply(true,'',{text:ANGRY,act:null,angry:true})}const q=filter(m.q,600);if(!q)return reply(false,'Ask me something first!');const lim=aiOk(c);if(lim)return reply(false,lim,{code:'fast'});
    const who=c.acct?c.acct.name:'a guest';const eff=EFFORT[m.effort]!==undefined?m.effort:'low';
    let tk=null;if(EFFORT[eff]){tk=aiTk.get(String(m.ticket||''));if(!tk||tk.k!==c.acct.key||tk.used||tk.effort!==eff)return reply(false,'Pay for this message first.',{code:'ticket'})}
    const ctx=typeof m.screen==='string'?'\n\nSCREEN (what is on the user\'s screen right now):\n'+m.screen.slice(0,4000):'';
    try{const out=await aiCall([{role:'system',content:AI_SYS+AI_ACT+' You are talking to '+who+' on the Verity page.'+EFFORT_SYS[eff]+instrSys(c.acct)},...aiHist(m.hist),{role:'user',content:q+ctx}],false,VMODELS[eff],eff==='low');const r=aiClean(out,true);if(tk)tk.used=true;return reply(true,'',r)}
    catch(e){return reply(false,'Please wait a minute before sending more messages.',{code:'busy'})}}
  async function aiPublic(s,ch,asker,q){if(!asker.acct)return;const lim=aiOk(asker);if(lim){asker.send({t:'nt',kind:'info',text:lim});return}
    let text;if(aiAngry(asker))text=ANGRY;else try{const out=await aiCall([{role:'system',content:AI_SYS+' You are replying in a public chat channel that many people can read. Use plain text only: no Markdown and no action tags. Reply to '+(asker.acct?asker.acct.name:'a guest')+'.'},{role:'user',content:q}],false,AI_MODEL,true);text=aiClean(out,false).text}catch(e){text='Please wait a minute before sending more messages.'}
    const L=msgs(s,ch.id),msg={id:rid(4),f:'Verity',t:text.slice(0,800),ts:now(),st:'AI'};L.push(msg);if(L.length>SV_KEEP)L.splice(0,L.length-SV_KEEP);touch();svPush(s,{t:'sv.msg',id:s.id,ch:ch.id,m:msgView(msg)})}
  function chMsg(c,m){const a=c.acct,reply=(ok,err,extra)=>c.send({t:'ch.res',req:m.req,ok,err,...(extra||{})});
    switch(m.t){
      case'ch.get':{const o=acctByName(m.name);if(!o)return reply(false,'No channel with that name.');return reply(true,'',{ch:chView(o,c)})}
      case'ch.list':{
        const all=Object.values(db.accounts).filter(o=>o.prof&&(o.prof.subN>0||Object.values(db.vids).some(v=>v.owner===o.key)));
        const top=all.sort((x,y)=>(y.prof.subN|0)-(x.prof.subN|0)).slice(0,24).map(o=>({name:o.name,subs:o.prof.subN|0,verified:!!o.prof.verified,icon:o.prof.icon||null}));
        const mine=a?subTo(a).map(k=>db.accounts[k]).filter(Boolean).map(o=>({name:o.name,subs:prof(o).subN,verified:!!prof(o).verified,live:!!(liveOf(o)&&!liveOf(o).priv)})):[];
        return reply(true,'',{top,mine})}
      case'ch.sub':{if(!a)return reply(false,'Sign in to subscribe.');const o=acctByName(m.name);if(!o||o===a)return;const L=subTo(a),i=L.indexOf(o.key);
        if(m.on&&i<0){if(L.length>=500)return reply(false,'You follow a lot of channels already.');L.push(o.key);prof(o).subN++;notify(o.key,{kind:'sub',text:a.name+' subscribed to your channel'})}
        else if(!m.on&&i>=0){L.splice(i,1);prof(o).subN=Math.max(0,prof(o).subN-1)}touch();return reply(true,'',{subs:prof(o).subN,subbed:L.includes(o.key)})}
      case'ch.edit':{if(!a)return;if(silenced(c))return;const p=prof(a);
        if(typeof m.bio==='string')p.bio=filter(m.bio,400);
        if(m.banner!=null)p.banner=Math.max(0,Math.min(BANNERS-1,m.banner|0));
        if(m.icon!==undefined){const ic=m.icon;if(!ic){p.icon=null;p.iconData=null}else if(ic.t==='emoji'||ic.t==='letter'){p.icon={t:ic.t,v:clean(ic.v,8),c:/^#[0-9a-f]{6}$/i.test(ic.c)?ic.c:'#F5B700',ver:((p.icon&&p.icon.ver)||0)+1};p.iconData=null}
          if(p.icon)iconMap[a.name]=p.icon.ver;else delete iconMap[a.name];for(const x of conns.values())x.send({t:'site.icon',name:a.name,v:iconMap[a.name]||0})}
        if(m.pass){p.pass.on=!!m.pass.on;p.pass.price=Math.max(10,Math.min(10000,m.pass.price|0))}
        touch();refreshLive(a);return reply(true,'',{ch:chView(a,c)})}
      case'ch.mod':{if(!a)return;const o=acctByName(m.name);if(!o||o===a)return reply(false,'No player with that name.');const p=prof(a);p.mods=p.mods.filter(k=>k!==o.key);if(m.on){if(p.mods.length>=20)return reply(false,'Up to 20 moderators.');p.mods.push(o.key);notify(o.key,{kind:'mod',text:a.name+' made you a moderator of their channel'})}touch();return reply(true,'',{ch:chView(a,c)})}
      case'ch.ban':{if(!a)return;const o=acctByName(m.name);if(!o||o===a)return reply(false,'No player with that name.');const p=prof(a);p.bans=p.bans.filter(k=>k!==o.key);if(m.on){p.bans.push(o.key);const R=liveOf(a);if(R){for(const x of R.members.values())if(x.c.acct&&x.c.acct.key===o.key){x.c.send({t:'pl.end',code:R.code,why:'You were banned from this channel.'});plLeave(x.c,true)}}}touch();return reply(true,'',{ch:chView(a,c)})}
      case'ch.emdel':{if(!a)return;const p=prof(a);const e=p.emotes.find(x=>x.id===String(m.id));if(!e)return;p.emotes=p.emotes.filter(x=>x!==e);try{fs.unlinkSync(path.join(MEDIA,'e_'+e.id+'.'+e.ext))}catch(_){}touch();refreshLive(a);return reply(true,'',{ch:chView(a,c)})}
      case'ch.pass':{if(!a)return reply(false,'Sign in first.');const o=acctByName(m.name);if(!o||o===a)return;const p=prof(o);if(!p.pass.on)return reply(false,'This channel has no pass.');
        const price=p.pass.price|0;if(a.coins<price)return reply(false,'You need '+price+' coins.');
        X.addCoins(a,-price,'Channel pass: '+o.name);X.addCoins(o,Math.floor(price*0.9),a.name+' bought your channel pass');a.passes=a.passes||{};a.passes[o.key]=Math.max(now(),a.passes[o.key]||0)+30*864e5;touch();
        X.walletPush(c,a);const oc=online.get(o.key);if(oc){X.walletPush(oc,o);oc.send({t:'nt',kind:'pass',text:a.name+' bought your channel pass (+'+Math.floor(price*0.9)+' coins)'})}
        refreshLive(o);return reply(true,'',{ch:chView(o,c)})}
      case'ch.sched':{if(!a)return;if(silenced(c))return;const at=+m.at;if(!(at>now()&&at<now()+60*864e5))return reply(false,'Pick a time in the next 60 days.');
        if(db.sched.filter(x=>x.owner===a.key&&x.at>now()).length>=5)return reply(false,'Up to 5 upcoming streams.');
        const x={id:rid(4),owner:a.key,title:filter(m.title,80)||a.name+'\'s stream',game:filter(m.game,60),at,rem:[]};db.sched.push(x);db.sched=db.sched.filter(y=>y.at>now()-86400e3).slice(-300);touch();
        notifySubs(a,{kind:'sched',text:a.name+' scheduled a stream: '+x.title,ch:a.name});return reply(true,'',{ch:chView(a,c)})}
      case'ch.unsched':{if(!a)return;db.sched=db.sched.filter(x=>!(x.id===String(m.id)&&(x.owner===a.key||isStaff(c))));touch();return reply(true)}
      case'ch.remind':{if(!a)return reply(false,'Sign in first.');const x=db.sched.find(y=>y.id===String(m.id));if(!x)return;x.rem=x.rem.filter(k=>k!==a.key);if(m.on)x.rem.push(a.key);touch();return reply(true,'',{s:schView(x,a)})}
      case'ch.upcoming':return reply(true,'',{list:db.sched.filter(x=>x.at>now()-3600e3).sort((x,y)=>x.at-y.at).slice(0,30).map(x=>({...schView(x,a),icon:prof(db.accounts[x.owner]||{}).icon||null}))})
    }}

  setInterval(()=>{const t=now();for(const x of db.sched){if(x.told||x.at>t)continue;x.told=true;for(const k of x.rem)notify(k,{kind:'sched',text:nameOf(x.owner)+'\'s stream "'+x.title+'" is starting',ch:nameOf(x.owner)})}},30000).unref();

  const vidView=(v,a)=>({id:v.id,type:v.type,title:v.title,by:nameOf(v.owner),icon:prof(db.accounts[v.owner]||{}).icon||null,verified:!!prof(db.accounts[v.owner]||{}).verified,
    at:v.at,dur:v.dur,w:v.w,h:v.h,views:v.views,likes:(v.likes||[]).length,saves:v.saves|0,nc:(v.cm||[]).length,ext:v.ext,thumb:!!v.thumb,game:v.game||'',pick:!!(S.pick&&S.pick.kind==='video'&&S.pick.id===v.id),
    liked:!!a&&(v.likes||[]).includes(a.key),saved:!!a&&Array.isArray(a.saved)&&a.saved.includes(v.id)});
  function vdMsg(c,m){const a=c.acct,reply=(ok,err,extra)=>c.send({t:'vd.res',req:m.req,ok,err,...(extra||{})});
    const v=m.id!=null?db.vids[String(m.id)]:null;
    switch(m.t){
      case'vd.list':{let L=Object.values(db.vids).filter(x=>!x.hidden);
        if(m.type==='short')L=L.filter(x=>x.type!=='video');else if(m.type==='video')L=L.filter(x=>x.type==='video');
        if(m.by){const o=acctByName(m.by);L=o?L.filter(x=>x.owner===o.key):[]}
        if(m.subs){if(!a)return reply(true,'',{list:[]});const s2=subTo(a);L=L.filter(x=>s2.includes(x.owner))}
        if(m.saved){if(!a)return reply(true,'',{list:[]});const s2=a.saved||[];L=L.filter(x=>s2.includes(x.id))}
        if(m.liked){if(!a)return reply(true,'',{list:[]});L=L.filter(x=>x.likes.includes(a.key))}
        if(m.q){const q=String(m.q).toLowerCase().slice(0,40);L=L.filter(x=>(x.title+' '+x.desc+' '+nameOf(x.owner)+' '+(x.game||'')).toLowerCase().includes(q))}
        const hot=x=>(x.views+x.likes.length*8+(x.saves|0)*10)/Math.pow((now()-x.at)/3600e3+2,1.3);
        L.sort(m.sort==='top'?(x,y)=>(y.views+y.likes.length*5)-(x.views+x.likes.length*5):m.sort==='hot'?(x,y)=>hot(y)-hot(x):(x,y)=>y.at-x.at);
        return reply(true,'',{list:L.slice(0,Math.min(120,m.n|0||60)).map(x=>vidView(x,a))})}
      case'vd.get':{if(!v||(v.hidden&&!isStaff(c)))return reply(false,'That video was removed.');
        const vk=(a?a.key:c.ip)+'|'+v.id,t=now();if(!viewSeen.has(vk)||t-viewSeen.get(vk)>3600e3){viewSeen.set(vk,t);v.views++;touch()}
        return reply(true,'',{v:{...vidView(v,a),desc:v.desc,cm:v.cm.slice(-200).map(x=>({id:x.id,f:nameOf(x.f),t:x.t,ts:x.ts,st:x.st||''})),ch:chView(db.accounts[v.owner]||{name:'?'},c)}})}
      case'vd.like':{if(!a)return reply(false,'Sign in to like videos.');if(!v)return;const i=v.likes.indexOf(a.key);if(m.on&&i<0){v.likes.push(a.key);if(v.owner!==a.key&&v.likes.length%5===1)notify(v.owner,{kind:'like',text:a.name+' liked "'+v.title+'"',vid:v.id})}else if(!m.on&&i>=0)v.likes.splice(i,1);touch();return reply(true,'',{likes:v.likes.length,liked:v.likes.includes(a.key)})}
      case'vd.save':{if(!a)return reply(false,'Sign in to save videos.');if(!v)return;a.saved=Array.isArray(a.saved)?a.saved:[];const i=a.saved.indexOf(v.id);
        if(m.on&&i<0){a.saved.push(v.id);v.saves=(v.saves|0)+1}else if(!m.on&&i>=0){a.saved.splice(i,1);v.saves=Math.max(0,(v.saves|0)-1)}touch();return reply(true,'',{saves:v.saves,saved:a.saved.includes(v.id)})}
      case'vd.comment':{if(!a)return reply(false,'Sign in to comment.');if(silenced(c))return;if(!v)return;const o=db.accounts[v.owner];if(o&&prof(o).bans.includes(a.key))return reply(false,'This channel blocked you from commenting.');
        if(slow(c))return reply(false,'Slow down.');const t=filter(m.text,400);if(!t)return;const x={id:rid(4),f:a.key,t,ts:now(),st:shownStaff(a)||''};v.cm.push(x);if(v.cm.length>500)v.cm.shift();touch();
        if(v.owner!==a.key)notify(v.owner,{kind:'comment',text:a.name+' commented on "'+v.title+'": '+t.slice(0,60),vid:v.id});return reply(true,'',{c:{id:x.id,f:a.name,t:x.t,ts:x.ts,st:x.st}})}
      case'vd.cdel':{if(!a||!v)return;const i=v.cm.findIndex(x=>x.id===String(m.cid));if(i<0)return;const x=v.cm[i];const o=db.accounts[v.owner];
        if(!(x.f===a.key||v.owner===a.key||isStaff(c)||(o&&isChMod(a,o))))return reply(false,'You cannot delete that comment.');v.cm.splice(i,1);touch();return reply(true)}
      case'vd.edit':{if(!a||!v||v.owner!==a.key)return;if(m.title!=null)v.title=filter(m.title,100)||v.title;if(m.desc!=null)v.desc=filter(m.desc,2000);touch();return reply(true)}
      case'vd.del':{if(!a||!v)return;if(!(v.owner===a.key||isStaff(c)))return reply(false,'Only the owner or staff can delete this.');
        if(v.owner!==a.key)audit('video removed',nameOf(v.owner),v.title);delVid(v);return reply(true)}
    }}
  const viewSeen=new Map();setInterval(()=>{const t=now();for(const[k,x]of viewSeen)if(t-x>3600e3)viewSeen.delete(k)},600e3).unref();
  function delVid(v){delete db.vids[v.id];for(const f of[v.id+'.'+v.ext,v.id+'.jpg'])try{fs.unlinkSync(path.join(MEDIA,f))}catch(_){}touch()}
  function mediaUsed(){let n=0;for(const v of Object.values(db.vids))n+=v.size||0;return n}

  const THEMES=['none','winter','halloween','love','neon','gold','party','spring','space','summer'];
  const siteState=()=>({t:'site.state',lim:{v:MAXV,s:MAXS},theme:S.theme,banner:S.banner||null,pick:S.pick||null,icons:iconMap,maint:!!S.maint,maintMsg:S.maintMsg||'',slow:S.slow||{},rain:rain&&rain.end>now()?{id:rain.id,left:rain.end-now(),per:rain.per}:null});
  const everyone=o=>{for(const x of conns.values())x.send(o)};
  const spies=new Map();
  const spyKey=c=>c.acct?c.acct.key:'g:'+c.id;
  const spyName=c=>c.acct?c.acct.name:(clean(c.guestName,20)||'Guest')+' #'+String(c.id).slice(-4);
  const targetOf=k=>{if(!k)return null;if(String(k).startsWith('g:')){const g=conns.get(String(k).slice(2));return g&&!g.acct&&g.alive?g:null}return online.get(k)||null};
  const tgtOf=m=>targetOf(m.gid?String(m.gid):((acctByName(m.name)||{}).key));
  function spyRelay(c,m){
    if(m.t==='spy.view'){c.view=clean(m.v,40);return}
    if(m.t==='spy.frame'){const set=spies.get(spyKey(c));if(!set||!set.size)return;const o={t:'spy.frame',name:spyName(c),data:String(m.data||'').slice(0,125000),w:m.w|0,h:m.h|0,view:clean(m.view,40),game:clean(m.game,60)};for(const ad of set)ad.send(o);return}
    if(m.t==='spy.sig'){if(JSON.stringify(m.data||null).length>X.LIM.rpcMax)return;const to=String(m.to||'');
      const set=spies.get(spyKey(c));if(set)for(const ad of set)if(ad.id===to){ad.send({t:'spy.sig',from:c.id,data:m.data});return}
      if(c.spying){const tg=targetOf(c.spying);if(tg&&tg.id===to)tg.send({t:'spy.sig',from:c.id,data:m.data})}return}
    if(m.t==='spy.signal'){const to=String(m.to||'').toLowerCase();let dst=null;const from=c.acct&&c.acct.name;if(!from||!m.data)return;
      if(c.spying){const x=online.get(c.spying);if(x&&x.acct&&x.acct.name.toLowerCase()===to)dst=x}
      else{const set=spies.get(c.acct.key);if(set)for(const v of set)if(v.acct&&v.acct.name.toLowerCase()===to){dst=v;break}}
      if(dst)dst.send({t:'spy.signal',from,data:m.data});return}
    if(m.t==='spy.in'){if(staffLevel(c)<1)return;const k=m.gid?String(m.gid):((acctByName(m.name)||{}).key);const x=targetOf(k);if(x&&c.spying===k)x.send({t:'spy.in',ev:m.ev})}
  }
  function sniffAudio(b){if(b.length<12)return'';const h=b.toString('latin1',0,12);if(h.slice(0,3)==='ID3'||(b[0]===0xff&&(b[1]&0xe0)===0xe0))return'mp3';if(h.slice(0,4)==='RIFF'&&h.slice(8,12)==='WAVE')return'wav';if(h.slice(0,4)==='OggS')return'ogg';if(h.slice(4,8)==='ftyp')return'm4a';if(b[0]===0x1a&&b[1]===0x45)return'webm';return''}
  let rain=null;
  function siteMsg(c,m){const a=c.acct,reply=(ok,err,extra)=>c.send({t:'site.res',req:m.req,ok,err,...(extra||{})});
    if(m.t==='site.catch'){if(!a||!rain||rain.end<now()||String(m.id)!==rain.id)return;const got=rain.got.get(a.key)||{n:0,t:0};const t=now();if(t-got.t<180||got.n>=rain.max)return;
      got.n++;got.t=t;rain.got.set(a.key,got);X.addCoins(a,rain.per,'Coin rain');X.walletPush(c,a);return}
    if(m.t==='site.redeem'){if(!a)return reply(false,'Sign in to redeem codes.');const cd=clean(m.code,24).toUpperCase().replace(/\s+/g,'');const x=S.codes[cd];
      if(!x||(x.exp&&x.exp<now()))return reply(false,'That code does not work.');if(x.used.includes(a.key))return reply(false,'You already used this code.');if(x.used.length>=x.uses)return reply(false,'That code has been used up.');
      x.used.push(a.key);X.addCoins(a,x.coins,'Code '+cd);touch();X.walletPush(c,a);return reply(true,'',{coins:x.coins})}
    if(m.t==='site.get')return c.send(siteState());}
  const SOUND_URL=/^\/media\/snd_[A-Za-z0-9_-]{1,24}\.(mp3|wav|ogg|m4a|webm)$/;
  function soundLib(key){if(!db.site||typeof db.site!=='object')db.site={};return db.site[key]=db.site[key]||[]}
  function soundAdd(key,url,title,by){const lib=soundLib(key);const old=lib.findIndex(x=>x.url===url);if(old>=0)lib.splice(old,1);
    lib.unshift({id:'s'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),url,name:title||'Audio',by:by||'',at:Date.now()});if(lib.length>60)lib.length=60;touch()}
  const soundList=key=>soundLib(key).map(x=>({id:x.id,url:x.url,name:x.name,by:x.by,at:x.at}));
  function admMsg(c,m){const lvl=staffLevel(c);const reply=(ok,err,extra)=>c.send({t:'adm.res',req:m.req,ok,err,...(extra||{})});
    if(m.t==='adm.edsounds'){if(!c.acct)return reply(false,'Sign in first.');return reply(true,'',{list:soundList('edSounds')})}
    if(m.t==='adm.edsoundadd'){if(!c.acct)return reply(false,'Sign in first.');const url=clean(m.url,300);if(!SOUND_URL.test(url))return reply(false,'That is not an uploaded sound.');soundAdd('edSounds',url,clean(m.title,80),c.acct.name);return reply(true)}
    if(lvl<1){try{X.staffProbe(c,m.t)}catch(e){}return reply(false,'Staff only.')}const own=()=>{if(lvl<2){reply(false,'Only the owner or a co-owner can do that.');return true}return false};const ownerOnly=()=>{if(X.staffOf(c.acct)!=='owner'){reply(false,'Only the owner can do that.');return true}return false};const myRank=X.staffOf(c.acct);
    switch(m.t){
      case'adm.theme':{if(own())return;const v=THEMES.includes(m.v)?m.v:'none';S.theme=v;touch();audit('site theme',v,'');everyone(siteState());return reply(true)}
      case'adm.banner':{if(own())return;S.banner=m.text?{text:clean(m.text,160),color:/^#[0-9a-f]{6}$/i.test(m.color)?m.color:'#F5B700',link:['watch','place','friends','games','rewards'].includes(m.link)?m.link:''}:null;touch();audit('site banner',S.banner?S.banner.text:'cleared','');everyone(siteState());return reply(true)}
      case'adm.rain':{const secs=Math.max(5,Math.min(60,m.secs|0||20)),per=Math.max(1,Math.min(100,m.per|0||5)),max=Math.max(1,Math.min(200,m.max|0||20));
        rain={id:rid(3),end:now()+secs*1000,per,max,got:new Map()};audit('coin rain',secs+'s',per+' coins each, up to '+max);everyone({t:'site.rain',id:rain.id,left:secs*1000,per});return reply(true)}
      case'adm.giveaway':{const coins=Math.max(1,Math.min(100000,m.coins|0));const pool=[...online.values()].filter(x=>x.acct&&staffLevel(x)<1);
        if(!pool.length)return reply(false,'Nobody (who is not staff) is signed in right now.');const w=pool[crypto.randomInt(pool.length)];X.addCoins(w.acct,coins,'Giveaway');X.walletPush(w,w.acct);
        audit('giveaway',w.acct.name,coins+' coins');everyone({t:'site.winner',name:w.acct.name,coins});return reply(true,'',{name:w.acct.name})}
      case'adm.giveall':{const coins=Math.max(1,Math.min(100000,m.coins|0));let n=0;for(const x of online.values()){if(!x.acct)continue;X.addCoins(x.acct,coins,'Gift from the owner');X.walletPush(x,x.acct);x.send({t:'nt',kind:'gift',text:'Staff gave everyone online '+coins+' coins!'});n++}
        audit('gave everyone online',n+' people',coins+' coins');return reply(true,'',{n})}
      case'adm.fx':{const k=['confetti','fireworks','hearts','snow'].includes(m.k)?m.k:'confetti';everyone({t:'site.fx',k});return reply(true)}
      case'adm.codes':return reply(true,'',{codes:Object.entries(S.codes).map(([k,x])=>({code:k,coins:x.coins,uses:x.uses,used:x.used.length,exp:x.exp||0}))});
      case'adm.code':{if(own())return;let cd=clean(m.code,20).toUpperCase().replace(/[^A-Z0-9]/g,'');if(!cd)cd=Array.from({length:8},()=>'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[crypto.randomInt(31)]).join('');
        if(S.codes[cd])return reply(false,'That code already exists.');S.codes[cd]={coins:Math.max(1,Math.min(1e6,m.coins|0)),uses:Math.max(1,Math.min(100000,m.uses|0||1)),used:[],exp:m.days>0?now()+m.days*864e5:0};touch();audit('code made',cd,S.codes[cd].coins+' coins x'+S.codes[cd].uses);return reply(true,'',{code:cd})}
      case'adm.codedel':{if(own())return;delete S.codes[clean(m.code,24)];touch();return reply(true)}
      case'adm.words':{const w=clean(m.word,30).toLowerCase();if(!w)return reply(true,'',{words:S.words});
        if(m.on){if(!S.words.includes(w)){S.words.push(w);if(!BAD.includes(w))BAD.push(w)}}else{S.words=S.words.filter(x=>x!==w);const i=BAD.indexOf(w);if(i>=0)BAD.splice(i,1)}touch();audit(m.on?'filter word added':'filter word removed',w,'');return reply(true,'',{words:S.words})}
      case'adm.verify':{const o=acctByName(m.name);if(!o)return reply(false,'No channel with that name.');prof(o).verified=!!m.on;touch();audit(m.on?'channel verified':'verification removed',o.name,'');return reply(true)}
      case'adm.pick':{if(!m.kind)S.pick=null;else if(m.kind==='video'){const v=db.vids[String(m.id)];if(!v)return reply(false,'No video with that id.');S.pick={kind:'video',id:v.id,title:v.title,by:nameOf(v.owner)}}
        else if(m.kind==='channel'){const o=acctByName(m.id);if(!o)return reply(false,'No channel with that name.');S.pick={kind:'channel',id:o.name,title:o.name,by:o.name}}else return;touch();everyone(siteState());return reply(true)}
      case'adm.media':return reply(true,'',{used:mediaUsed(),max:MEDIA_MAX,list:Object.values(db.vids).sort((x,y)=>y.at-x.at).slice(0,80).map(v=>({...vidView(v,null),size:v.size,hidden:!!v.hidden}))});
      case'adm.vhide':{const v=db.vids[String(m.id)];if(!v)return;v.hidden=!!m.on;touch();audit(m.on?'video hidden':'video shown',nameOf(v.owner),v.title);return reply(true)}
      case'adm.vdel':{const v=db.vids[String(m.id)];if(!v)return;audit('video deleted',nameOf(v.owner),v.title);delVid(v);return reply(true)}
      case'adm.dm':{if(own())return;const o=acctByName(m.name);if(!o)return reply(false,'No player with that name.');const text=clean(m.text,300);if(!text)return;notify(o.key,{kind:'owner',text:'Message from the owner: '+text});audit('owner message',o.name,text);return reply(true,'',{online:online.has(o.key)})}
      case'adm.stats':return reply(true,'',{servers:Object.keys(db.sv).length,rooms:plRooms.size,videos:Object.keys(db.vids).length,pixels:Object.values(P.n).reduce((x,y)=>x+y,0),online:online.size,conns:conns.size,accounts:Object.keys(db.accounts).length,used:mediaUsed()});
      case'adm.who':return reply(true,'',{list:[...online.values()].filter(x=>x.acct).map(x=>({name:x.acct.name,staff:X.staffOf(x.acct)||'',view:x.view||'',dev:x.dev||'',since:x.since||0,spied:spies.has(x.acct.key)})).concat([...conns.values()].filter(x=>!x.acct&&x.alive).map(x=>({name:spyName(x),gid:'g:'+x.id,guest:true,staff:'',view:x.view||'',dev:x.dev||'',since:x.since||0,spied:spies.has('g:'+x.id)})))});
      case'adm.ranks':{if(ownerOnly())return;const list=Object.values(db.accounts).filter(a=>a.rank||a.admin||X.staffOf(a)==='owner').map(a=>({name:a.name,rank:X.staffOf(a)}));return reply(true,'',{list})}
      case'adm.rank':{if(ownerOnly())return;const o=acctByName(m.name);if(!o)return reply(false,'No account with that name.');if(X.staffOf(o)==='owner')return reply(false,'That is the owner account.');const r=m.rank;
        if(r&&!['coowner','admin','mod'].includes(r))return reply(false,'Rank must be co-owner, admin, mod, or none.');if(r)o.rank=r;else{delete o.rank;delete o.admin}touch();audit('rank set',o.name,r||'removed');
        const x=online.get(o.key);if(x){x.send({t:'nt',kind:'owner',text:r?'You are now '+(r==='coowner'?'a co-owner':'a'+(r==='admin'?'n admin':' mod'))+'.':'Your staff rank was removed.'});x.send({t:'auth.refresh'})}return reply(true,'',{name:o.name,rank:r||''})}
      case'adm.purge':{if(ownerOnly())return;const o=acctByName(m.name);if(!o)return reply(false,'No account with that name.');if(X.staffOf(o)==='owner')return reply(false,'You cannot remove the owner account.');const k=o.key,nm=o.name;
        for(const v of Object.values(db.vids))if(v.owner===k)delVid(v);
        for(const sv of Object.values(db.sv)){if(sv.id==='main')continue;if(sv.owner===k){const mem=sv.members.slice();delete db.sv[sv.id];for(const mk of mem){const x=online.get(mk);if(x){x.send({t:'sv.removed',id:sv.id});svList(x)}}}else{sv.members=sv.members.filter(x=>x!==k);sv.admins=sv.admins.filter(x=>x!==k)}}
        delete db.accounts[k];db.sched=db.sched.filter(x=>x.owner!==k);
        for(const a2 of Object.values(db.accounts)){if(Array.isArray(a2.subTo))a2.subTo=a2.subTo.filter(x=>x!==k);if(a2.passes)delete a2.passes[k];if(a2.prof){if(Array.isArray(a2.prof.mods))a2.prof.mods=a2.prof.mods.filter(x=>x!==k);if(Array.isArray(a2.prof.bans))a2.prof.bans=a2.prof.bans.filter(x=>x!==k)}}
        for(const t in db.tokens)if(db.tokens[t]&&db.tokens[t].k===k)delete db.tokens[t];
        touch();audit('ACCOUNT REMOVED',nm,'by '+(c.acct?c.acct.name:'owner'));
        const x=online.get(k);if(x){x.send({t:'nt',kind:'owner',text:'Your account has been removed.'});x.send({t:'auth.gone'});setTimeout(()=>{try{x.kill?x.kill(1000,'removed'):x.drop&&x.drop()}catch(e){}},1200)}
        return reply(true,'',{name:nm})}
      case'adm.spy':{const gk=m.gid&&String(m.gid).startsWith('g:')?String(m.gid):null;const o=gk?null:acctByName(m.name);if(!gk&&!o)return reply(false,'No account with that name.');
        const key=gk||o.key,tgt=targetOf(key);if(!tgt)return reply(false,(gk?'That guest':o.name)+' is not online right now.');const label=gk?spyName(tgt):o.name;
        if(m.on){let set=spies.get(key);if(!set){set=new Set();spies.set(key,set)}set.add(c);c.spying=key;tgt.send({t:'spy.on',aid:c.id,who:(c.acct?c.acct.name:'')});audit('spectate',label,'by '+(c.acct?c.acct.name:'owner'));return reply(true,'',{name:label,gid:gk||''})}
        const set=spies.get(key);if(set){set.delete(c);if(!set.size){spies.delete(key);tgt.send({t:'spy.off'})}}c.spying=null;return reply(true)}
      case'adm.userfx':{const x=tgtOf(m);if(!x)return reply(false,(m.name||'They')+' is offline.');x.send({t:'spy.fx',k:['confetti','fireworks','hearts','snow'].includes(m.k)?m.k:'confetti'});return reply(true)}
      case'adm.verity':{const x=tgtOf(m);const on=!!m.on,at=on?now():0;if(x){const o=x.acct||x;o.verityAngry=on;o.verityAt=at}else{const o=acctByName(m.name);if(!o)return reply(false,'No player with that name.');o.verityAngry=on;o.verityAt=at}touch();audit(on?'angry Verity on':'angry Verity off',m.name||'guest','');if(x)for(const y of (x.acct?[...conns.values()].filter(z=>z.acct===x.acct):[x]))y.send({t:'ai.mood',angry:on,since:at});return reply(true,'',{on})}
      case'adm.spyact':{const x=tgtOf(m);if(!x)return reply(false,(m.name||'They')+' is offline.');const a=['reload','home','go','prank','unprank','popup','sound'].includes(m.a)?m.a:null;if(!a)return reply(false,'Unknown action.');const v=clean(m.v,a==='popup'?300:60);x.send({t:'spy.act',a,v});audit('spy '+a,m.name||'guest',v||'');return reply(true)}
      case'adm.musicall':{if(lvl<1)return reply(false,'Only admins can do that.');const url=m.url?clean(m.url,300):null;let n=0;const title=clean(m.title,80);
        if(url){if(!db.site||typeof db.site!=='object')db.site={};const lib=db.site.sounds=db.site.sounds||[];
          const old=lib.findIndex(x=>x.url===url);if(old>=0)lib.splice(old,1);
          lib.unshift({id:'s'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),url,name:title||'Audio',by:c.acct?c.acct.name:'',at:Date.now()});
          if(lib.length>40)lib.length=40;touch()}
        for(const x of online.values()){if(!x.acct)continue;x.send({t:'spy.music',url,name:title});n++}
        audit(url?'music for everyone':'stop music for everyone','everyone',String(n)+' online');return reply(true,'',{n})}
      case'adm.soundadd':{const url=clean(m.url,300);if(!SOUND_URL.test(url))return reply(false,'That is not an uploaded sound.');soundAdd('sounds',url,clean(m.title,80),c.acct?c.acct.name:'');return reply(true)}
      case'adm.edsounddel':{const lib=soundLib('edSounds');const i=lib.findIndex(x=>x.id===String(m.id));if(i<0)return reply(false,'That sound is gone.');lib.splice(i,1);touch();return reply(true)}
      case'adm.sounds':{if(lvl<1)return reply(false,'Only admins can do that.');return reply(true,'',{list:((db.site&&db.site.sounds)||[]).map(x=>({id:x.id,url:x.url,name:x.name,by:x.by,at:x.at}))})}
      case'adm.sounddel':{if(lvl<1)return reply(false,'Only admins can do that.');const lib=(db.site&&db.site.sounds)||[];const i=lib.findIndex(x=>x.id===String(m.id));if(i<0)return reply(false,'That sound is gone.');lib.splice(i,1);touch();return reply(true)}
      case'adm.usermusic':{const url=m.url?clean(m.url,300):null;if(url&&!SOUND_URL.test(url))return reply(false,'That is not an uploaded sound.');const k=m.gid?String(m.gid):((acctByName(m.name)||{}).key);const x=targetOf(k);if(!x)return reply(false,(m.name||'They')+' is offline.');x.send({t:'spy.music',url,name:clean(m.title,80)});return reply(true)}
      case'adm.fakeban':{const x=tgtOf(m);if(!x)return reply(false,(m.name||'They')+' is offline.');x.send({t:'spy.ban',on:!!m.on,reason:clean(m.reason,200)});return reply(true)}
      case'adm.freeze':{const x=tgtOf(m);if(!x)return reply(false,(m.name||'They')+' is offline.');x.send({t:'spy.freeze',on:!!m.on});return reply(true)}
      case'adm.appeals':return reply(true,'',{list:db.appeals.filter(x=>x.status==='open').map(x=>({id:x.id,name:x.name,why:x.why,at:x.at,accts:[...new Set((x.ids||[x.dev]).flatMap(id=>[...(db.devices[id]||[]),...(db.devSeen[id]||[])]))].map(nameOf),hold:x.hold?nameOf(x.hold):'',holdHow:x.holdHow||''}))});
      case'adm.appeal':{const x=db.appeals.find(y=>y.id===String(m.id));if(!x)return reply(false,'That request is gone.');
        if(m.ok){for(const id of x.ids||[x.dev]){db.devGrant[id]=(db.devGrant[id]|0)+1;if(x.hold)db.devOk[id]=true}x.status='done';audit('account request approved',x.name||'(no name)','')}else{x.status='denied';audit('account request denied',x.name||'(no name)','')}
        touch();return reply(true,'',{id:x.id})}
      case'adm.feedback':return reply(true,'',{list:db.feedback.slice(-120).reverse().map(x=>({id:x.id,name:x.name,platform:x.platform,rating:x.rating,improve:x.improve,add:x.add,at:x.at}))});
      case'adm.fbclear':{if(ownerOnly())return;db.feedback=[];touch();return reply(true)}
      case'adm.maint':{if(own())return;if(m.v!=null)S.maint=!!m.v;if(typeof m.msg==='string')S.maintMsg=clean(m.msg,200)||S.maintMsg;touch();audit('maintenance',S.maint?'ON':'off','');everyone(siteState());return reply(true,'',{maint:!!S.maint,msg:S.maintMsg})}
      case'adm.slow':{if(own())return;const ch=clean(m.ch,24);if(!ch)return reply(false,'Pick a channel.');const sec=Math.max(0,Math.min(600,m.secs|0));if(sec)S.slow[ch]=sec;else delete S.slow[ch];touch();audit('slow mode','#'+ch,sec?sec+'s':'off');everyone(siteState());return reply(true,'',{slow:S.slow})}
      case'adm.chestcfg':{if(own())return;if(m.cfg&&typeof m.cfg==='object'){const c={},keys={startW:6,up:5,coinBase:6,coinSpan:6,titleC:6,colorC:6};for(const k in keys){const v=m.cfg[k];if(Array.isArray(v)&&v.length===keys[k]&&v.every(x=>typeof x==='number'&&isFinite(x)&&x>=0))c[k]=v.map(Number)}S.chest=c;touch();audit('chest config','','')}return reply(true,'',{cfg:S.chest&&Object.keys(S.chest).length?S.chest:CHEST_DEF,def:CHEST_DEF})}
      case'adm.games':{if(own())return;const act=m.act;
        if(act==='hide'){const id=String(m.id||'').toLowerCase();if(id&&!S.gamesHide.includes(id))S.gamesHide.push(id)}
        else if(act==='show'){S.gamesHide=S.gamesHide.filter(x=>x!==String(m.id||'').toLowerCase())}
        else if(act==='add'){const name=clean(m.name,60),url=String(m.url||'').trim();if(!name)return reply(false,'Name the game.');if(!/^https:\/\/[^\s"'<>]+$/i.test(url))return reply(false,'Give a full https game URL.');
          const g={id:'cu'+rid(4),name,url,cat:clean(m.cat,24)||'Arcade',thumb:clean(m.thumb,160)||''};S.gamesAdd.push(g);if(S.gamesAdd.length>500)S.gamesAdd.shift();audit('add game',name,'')}
        else if(act==='remove'){S.gamesAdd=S.gamesAdd.filter(g=>g.id!==String(m.id||''))}
        touch();return reply(true,'',{hide:S.gamesHide,add:S.gamesAdd})}
      case'adm.price':{if(own())return;const id=String(m.id||'');if(!id)return reply(true,'',{colors:PREM.map(x=>({id:x.id,name:x.name,base:x.p,price:priceOf(x)})),price:S.price});if(!PREM.some(x=>x.id===id))return reply(false,'Unknown color.');const p=m.price;if(p==null||p<0)delete S.price[id];else S.price[id]=Math.min(1e6,Math.floor(p));touch();for(const x of conns.values())if(x.placeOn)x.send(pInfo(x));return reply(true,'',{colors:PREM.map(x=>({id:x.id,name:x.name,base:x.p,price:priceOf(x)})),price:S.price})}
      case'adm.namewords':{if(own())return;const which=m.which==='flag'?'flagWords':'banWords';const arr=S[which]=Array.isArray(S[which])?S[which]:[];
        if(m.add){const w=clean(m.add,24).toLowerCase().replace(/[^a-z0-9]/g,'');if(w&&!arr.includes(w)){arr.push(w);audit('add '+(which==='flagWords'?'flag':'ban')+' keyword',w,'')}}
        if(m.remove){const w=String(m.remove).toLowerCase();const i=arr.indexOf(w);if(i>=0){arr.splice(i,1);audit('remove '+(which==='flagWords'?'flag':'ban')+' keyword',w,'')}}
        touch();return reply(true,'',{ban:S.banWords,flag:S.flagWords,reason:S.banWordReason||''})}
      case'adm.analytics':{const now2=now(),day=864e5;const accs=Object.values(db.accounts);
        const since=d=>now2-d*day;const signCount=d=>accs.filter(a=>a.created>=since(d)).length;
        const activeCount=d=>accs.filter(a=>(a.seen||0)>=since(d)).length;
        const days=[];for(let i=13;i>=0;i--){const d=new Date(now2-i*day),k=d.toISOString().slice(0,10);days.push({d:k.slice(5),signups:accs.filter(a=>new Date(a.created).toISOString().slice(0,10)===k).length,plays:(S.playday&&S.playday[k])|0})}
        const nameOfGame=id=>{const cu=S.gamesAdd.find(g=>g.id===id);if(cu)return cu.name;return id.replace(/^cl/,'').replace(/^lib-/,'')};
        const plays=Object.entries(S.plays||{}).sort((a,b)=>b[1]-a[1]).slice(0,15).map(([id,n])=>({id,name:nameOfGame(id),n}));
        const coins=accs.reduce((s,a)=>s+(a.coins|0),0);
        return reply(true,'',{total:accs.length,online:online.size,conns:conns.size,coins,
          active:{d1:activeCount(1),d7:activeCount(7),d30:activeCount(30)},signups:{d1:signCount(1),d7:signCount(7),d30:signCount(30)},days,plays})}
    }}

  const plRooms=new Map(),PL_MAX=16,SLOTS=['watch','all','p1','p2'];
  const plCode=()=>{let s;do{s=Array.from({length:4},()=>'ABCDEFGHJKMNPQRSTUVWXYZ'[crypto.randomInt(23)]).join('')}while(plRooms.has(s));return s};
  const plPub=R=>({code:R.code,game:R.game,title:R.title,host:R.hostName,icon:R.owner&&db.accounts[R.owner]?prof(db.accounts[R.owner]).icon||null:null,verified:!!(R.owner&&db.accounts[R.owner]&&prof(db.accounts[R.owner]).verified),
    n:R.members.size,max:PL_MAX,at:R.at,streak:R.streak,playing:R.hostPlays});
  const ownerOf=R=>db.accounts[R.owner]||null;
  function canMod(R,c){if(c===R.host||R.mods.has(c.id)||isStaff(c))return true;const o=ownerOf(R);return!!(o&&c.acct&&prof(o).mods.includes(c.acct.key))}
  function plState(R){const o=ownerOf(R),p=o?prof(o):null;const mem=[...R.members.values()].map(x=>({id:x.c.id,name:x.name,slot:x.slot,host:x.c===R.host,mod:x.c!==R.host&&canMod(R,x.c),pass:!!(o&&x.c.acct&&hasPass(x.c.acct,o)),mic:!!x.mic}));
    const base={t:'pl.state',code:R.code,game:R.game,title:R.title,host:R.host.id,hostName:R.hostName,hostPlays:R.hostPlays,allCtl:R.allCtl,members:mem,queue:R.queue.slice(),streak:R.streak,priv:R.priv,max:PL_MAX,
      emotes:p?p.emotes.map(e=>({id:e.id,name:e.name,ext:e.ext})):[],pass:p?{on:!!p.pass.on,price:p.pass.price}:null};
    for(const x of R.members.values())x.c.send({...base,me:{mod:canMod(R,x.c),pass:!!(o&&x.c.acct&&hasPass(x.c.acct,o))}})}
  function plSay(R,from,text,sys,st){const msg={id:rid(3),f:from,t:text,ts:now(),sys:!!sys,st:st||''};R.chat.push(msg);if(R.chat.length>80)R.chat.shift();for(const x of R.members.values())x.c.send({t:'pl.chat',code:R.code,m:msg})}
  function plLeave(c,quiet){const R=c.pl&&plRooms.get(c.pl);c.pl=null;if(!R)return;const me=R.members.get(c.id);R.members.delete(c.id);R.queue=R.queue.filter(id=>id!==c.id);R.mods.delete(c.id);
    if(c===R.host){plRooms.delete(R.code);for(const x of R.members.values()){x.c.pl=null;x.c.send({t:'pl.end',code:R.code,why:quiet?'':'The host ended the stream.'})}return}
    if(me&&me.slot!=='watch'){const nx=R.queue.shift();if(nx&&R.members.has(nx))R.members.get(nx).slot=me.slot}
    R.host.send({t:'pl.gone',peer:c.id});if(me)plSay(R,'',me.name+' left',true);plState(R)}
  const plName=c=>c.acct?c.acct.name:clean(c.guestName,20)||'Guest';

  function emoteFilter(R,c,text){const o=ownerOf(R);if(!o)return text;const p=prof(o);if(!p.emotes.length)return text;const ok=c.acct&&(hasPass(c.acct,o)||isChMod(c.acct,o));
    if(ok)return text;return text.replace(/:([a-z0-9_]{2,20}):/gi,(w,n)=>p.emotes.some(e=>e.name.toLowerCase()===n.toLowerCase())?n:w)}
  function plMsg(c,m){
    const reply=(ok,err,extra)=>c.send({t:'pl.res',req:m.req,ok,err,...(extra||{})});
    if(m.t==='pl.list'){return c.send({t:'pl.rooms',rooms:[...plRooms.values()].filter(R=>!R.priv).sort((a,b)=>b.members.size-a.members.size).slice(0,40).map(plPub)})}
    if(m.t==='pl.create'){
      if(c.acct&&c.acct.ban>now())return reply(false,'You are banned for '+banLeft(c.acct.ban-now())+'.');
      if(!c.acct)return reply(false,'Sign in to go live.');
      plLeave(c,true);if(plRooms.size>=150)return reply(false,'Too many rooms are open. Try again soon.');
      const g=m.game||{};const game={id:clean(g.id,40),name:clean(g.name,60)||'A game',thumb:clean(g.thumb,200)};
      const R={code:plCode(),host:c,owner:c.acct.key,hostName:plName(c),game,title:filter(m.title,80)||game.name,priv:m.pub?false:true,members:new Map(),queue:[],chat:[],at:now(),streak:null,hostPlays:true,allCtl:false,mods:new Set(),muted:new Map(),kicked:new Set()};
      R.members.set(c.id,{c,name:plName(c),slot:'all'});plRooms.set(R.code,R);c.pl=R.code;
      db.sched.forEach(x=>{if(x.owner===c.acct.key&&!x.live&&Math.abs(x.at-now())<3*3600e3){x.live=true;x.told=true;for(const k of x.rem)notify(k,{kind:'live',text:R.hostName+' is live: '+R.title,code:R.code})}});
      if(!R.priv)notifySubs(c.acct,{kind:'live',text:R.hostName+' is live: '+R.title,code:R.code});
      reply(true,'',{code:R.code});plState(R);plSay(R,'',R.priv?'You are live, but only people with the code '+R.code+' or an invite can join. Make it public to show it on Watch.':'You are live on Watch. Code: '+R.code,true);return}
    if(m.t==='pl.join'){
      if(c.acct&&c.acct.ban>now())return reply(false,'You are banned for '+banLeft(c.acct.ban-now())+'.');
      const R=plRooms.get(clean(m.code,6).toUpperCase());if(!R)return reply(false,'No live room with that code. It may have ended.');
      if(R.members.has(c.id))return reply(true,'',{code:R.code});if(R.members.size>=PL_MAX)return reply(false,'That room is full.');
      const o=ownerOf(R);if(c.acct&&o&&prof(o).bans.includes(c.acct.key))return reply(false,'You are banned from this channel.');
      if(R.kicked.has(c.acct?c.acct.key:c.ip))return reply(false,'You were removed from this room.');
      plLeave(c,true);if(!c.acct)c.guestName=clean(m.name,20)||'Guest';
      R.members.set(c.id,{c,name:plName(c),slot:R.allCtl?'all':'watch'});c.pl=R.code;
      reply(true,'',{code:R.code,chat:R.chat});R.host.send({t:'pl.joined',peer:c.id,name:plName(c)});plSay(R,'',plName(c)+' joined',true);plState(R);return}
    const R=c.pl&&plRooms.get(c.pl);if(!R)return;
    if(m.t==='pl.leave')return plLeave(c);
    if(m.t==='pl.signal'){const to=R.members.get(String(m.to||''));if(!to||to.c===c)return;if(c!==R.host&&to.c!==R.host)return;
      if(JSON.stringify(m.data||null).length>X.LIM.rpcMax)return;to.c.send({t:'pl.signal',from:c.id,data:m.data});return}
    if(m.t==='pl.chat'){if(c.acct&&silenced(c))return;if(!c.acct&&c.muteUntil>now())return;if((R.muted.get(c.id)||0)>now())return c.send({t:'notice',text:'A moderator timed you out for a few minutes.'});if(slow(c))return;
      let text=filter(m.text,200);if(!text)return;text=emoteFilter(R,c,text);plSay(R,plName(c),text,false,c===R.host?'host':canMod(R,c)?'mod':(ownerOf(R)&&c.acct&&hasPass(c.acct,ownerOf(R))?'pass':''));return}
    if(m.t==='pl.react'){const t=now();c.rxT=(c.rxT||[]).filter(x=>t-x<2000);if(c.rxT.length>=8)return;c.rxT.push(t);let e=String(m.e||'').slice(0,24);
      if(/^:[a-z0-9_]{2,20}:$/i.test(e)){const o=ownerOf(R);const em=o&&prof(o).emotes.find(x=>':'+x.name.toLowerCase()+':'===e.toLowerCase());if(!em||!(c.acct&&(hasPass(c.acct,o)||isChMod(c.acct,o))))return;e={id:em.id,ext:em.ext}}
      else if(!/^[\p{Extended_Pictographic}\u200d\ufe0f\u{1F3FB}-\u{1F3FF}]{1,8}$/u.test(e))return;
      for(const x of R.members.values())x.c.send({t:'pl.fx',code:R.code,e,from:plName(c)});return}
    if(m.t==='pl.queue'){const me=R.members.get(c.id);if(!me||c===R.host)return;const i=R.queue.indexOf(c.id);if(m.on&&i<0&&me.slot==='watch')R.queue.push(c.id);else if(!m.on&&i>=0)R.queue.splice(i,1);plState(R);return}
    if(m.t==='pl.mic'){const me=R.members.get(c.id);if(me){me.mic=!!m.on;plState(R)}return}

    if(!canMod(R,c))return;
    if(m.t==='pl.slot'){const x=R.members.get(String(m.id));if(!x||x.c===R.host)return;const sl=SLOTS.includes(m.slot)?m.slot:'watch';
      if(sl==='p1'||sl==='p2')for(const y of R.members.values())if(y!==x&&y.slot===sl){y.slot='watch'}
      x.slot=sl;R.queue=R.queue.filter(id=>id!==x.c.id);if(sl!=='watch')x.c.send({t:'nt',kind:'ctl',text:'You have a controller now. Tap the game or press keys to play.'});plState(R);return}
    if(m.t==='pl.result'){const win=String(m.winner);const sides=[...R.members.values()].filter(x=>x.slot==='p1'||x.slot==='p2'||x.slot==='all');
      const winner=win==='host'?R.members.get(R.host.id):R.members.get(win);if(!winner)return;
      R.streak=R.streak&&R.streak.name===winner.name?{name:winner.name,n:R.streak.n+1}:{name:winner.name,n:1};
      for(const x of sides){if(x===winner||x.c===R.host)continue;const nx=R.queue.shift();if(nx&&R.members.has(nx)){const y=R.members.get(nx);y.slot=x.slot;x.slot='watch';R.queue.push(x.c.id);plSay(R,'',y.name+' is up next against '+winner.name,true)}}
      plSay(R,'',winner.name+' wins'+(R.streak.n>1?' ('+R.streak.n+' in a row)':''),true);for(const x of R.members.values())x.c.send({t:'pl.fx',code:R.code,e:'🏆',from:''});plState(R);return}
    if(m.t==='pl.kick'||m.t==='pl.chban'){const x=R.members.get(String(m.id));if(!x||x.c===R.host)return;if(canMod(R,x.c)&&c!==R.host&&!isStaff(c))return c.send({t:'notice',text:'Only the host can remove a moderator.'});
      R.kicked.add(x.c.acct?x.c.acct.key:x.c.ip);if(m.t==='pl.chban'&&x.c.acct){const o=ownerOf(R);if(o){const p=prof(o);if(!p.bans.includes(x.c.acct.key))p.bans.push(x.c.acct.key);touch()}}
      x.c.send({t:'pl.end',code:R.code,why:m.t==='pl.chban'?'You were banned from this channel.':'You were removed from the room.'});plSay(R,'',x.name+' was removed',true);plLeave(x.c,true);return}
    if(m.t==='pl.timeout'){const x=R.members.get(String(m.id));if(!x||x.c===R.host)return;R.muted.set(x.c.id,now()+5*60e3);plSay(R,'',x.name+' was timed out for 5 minutes',true);return}
    if(m.t==='pl.chdel'){const i=R.chat.findIndex(x=>x.id===String(m.mid));if(i<0)return;R.chat.splice(i,1);for(const x of R.members.values())x.c.send({t:'pl.chdel',code:R.code,mid:String(m.mid)});return}
    if(m.t==='pl.title'){R.title=filter(m.title,80)||R.title;plState(R);return}

    if(c!==R.host&&!isStaff(c))return;
    if(m.t==='pl.mod'){const x=R.members.get(String(m.id));if(!x||x.c===R.host)return;if(m.on)R.mods.add(x.c.id);else R.mods.delete(x.c.id);plSay(R,'',x.name+(m.on?' is now a moderator':' is no longer a moderator'),true);plState(R);return}
    if(m.t==='pl.hostplays'){R.hostPlays=!!m.v;plState(R);return}
    if(m.t==='pl.allctl'){R.allCtl=!!m.v;for(const x of R.members.values())if(x.c!==R.host)x.slot=R.allCtl?'all':'watch';R.queue=[];plSay(R,'',R.allCtl?'Everyone can control the game now':'Controls are back to the host',true);plState(R);return}
    if(m.t==='pl.game'){const g=m.game||{};R.game={id:clean(g.id,40),name:clean(g.name,60)||R.game.name,thumb:clean(g.thumb,200)};plState(R);return}
    if(m.t==='pl.priv'){const was=R.priv;R.priv=!!m.v;if(was&&!R.priv&&c.acct)notifySubs(c.acct,{kind:'live',text:R.hostName+' is live: '+R.title,code:R.code});plSay(R,'',R.priv?'The stream is unlisted now (code and invites only)':'The stream is public on Watch',true);plState(R);return}
  }
  function plAdmin(c,m){if(staffLevel(c)<1)return;if(m.t==='pl.close'){const R=plRooms.get(String(m.code));if(!R)return;audit('live room closed',R.hostName,R.game.name);
    for(const x of R.members.values()){x.c.pl=null;x.c.send({t:'pl.end',code:R.code,why:'Staff closed this room.'})}plRooms.delete(R.code)}
    if(m.t==='pl.all')c.send({t:'pl.rooms',all:true,rooms:[...plRooms.values()].map(R=>({...plPub(R),priv:R.priv}))})}

  function acctOfReq(req){const t=String(req.headers['x-token']||'');if(!/^[0-9a-f]{64}$/.test(t))return null;const r=db.tokens[X.sha(t)];if(!r||r.exp<now())return null;return db.accounts[r.k]||null}
  const upLog=new Map();
  function readBody(req,max,cb){let n=0,parts=[],done=false;req.on('data',d=>{if(done)return;n+=d.length;if(n>max){done=true;cb(new Error('too big'));req.destroy();return}parts.push(d)});req.on('end',()=>{if(!done){done=true;cb(null,Buffer.concat(parts))}});req.on('error',e=>{if(!done){done=true;cb(e)}})}
  function saveBody(req,file,max,cb){let n=0,head=Buffer.alloc(0),done=false;const ws=fs.createWriteStream(file);
    const fail=e=>{if(done)return;done=true;try{ws.destroy()}catch(_){}fs.unlink(file,()=>{});cb(e)};
    req.on('data',d=>{if(done)return;if(head.length<16)head=Buffer.concat([head,d.subarray(0,16)]);n+=d.length;if(n>max){fail(new Error('too big'));req.resume();return}
      if(!ws.write(d)){req.pause();ws.once('drain',()=>req.resume())}});
    req.on('end',()=>{if(done)return;ws.end(()=>{if(done)return;done=true;cb(null,n,head)})});req.on('error',fail);req.on('aborted',()=>fail(new Error('aborted')));ws.on('error',fail)}
  const json=(res,code,o)=>{res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(o))};
  const IMG={'image/png':'png','image/jpeg':'jpg','image/webp':'webp','image/gif':'gif'},VID={'video/webm':'webm','video/mp4':'mp4','video/quicktime':'mov','video/x-matroska':'webm'};
  function sniffVideo(b){if(b.length<12)return'';if(b[0]===0x1a&&b[1]===0x45&&b[2]===0xdf&&b[3]===0xa3)return'webm';if(b.toString('latin1',4,8)==='ftyp')return'mp4';return''}
  function sniffImg(b){if(b.length<12)return'';if(b[0]===0x89&&b[1]===0x50)return'png';if(b[0]===0xff&&b[1]===0xd8)return'jpg';if(b.toString('latin1',0,3)==='GIF')return'gif';if(b.toString('latin1',8,12)==='WEBP')return'webp';return''}
  const svgEsc=s=>String(s).replace(/[&<>"']/g,ch=>'&#'+ch.charCodeAt(0)+';');
  function http(req,res,p){
    const u=new URL(req.url,'http://x');
    if(p==='/api/ai/status'){res.writeHead(200,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify({providers:aiStatus()}));return true}
    if(p==='/api/inv'){const ip=X.clientIp?X.clientIp(req):String(req.socket.remoteAddress||''),t=now(),h=(invHits.get(ip)||[]).filter(x=>t-x<60e3);if(h.length>=40){res.writeHead(429);res.end('slow down');return true}h.push(t);invHits.set(ip,h);if(invHits.size>5000)invHits.clear();
      const inv=invLookup(u.searchParams);res.writeHead(inv?200:404,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(inv||{err:'not found'}));return true}
    if(p==='/vendor/html2canvas.min.js'){fs.readFile(path.join(__dirname,'vendor','html2canvas.min.js'),(e,d)=>{if(e){res.writeHead(404);return res.end()}res.writeHead(200,{'Content-Type':'text/javascript; charset=utf-8','Cache-Control':'public, max-age=86400'});res.end(d)});return true}
    if(p==='/xbridge.js'){fs.readFile(path.join(__dirname,'xbridge.js'),(e,d)=>{if(e){res.writeHead(404);return res.end()}res.writeHead(200,{'Content-Type':'text/javascript; charset=utf-8','Cache-Control':'public, max-age=300','Access-Control-Allow-Origin':'*','Cross-Origin-Resource-Policy':'cross-origin'});res.end(d)});return true}
    if(p==='/place.bin'){res.writeHead(200,{'Content-Type':'application/octet-stream','Cache-Control':'no-store','Content-Length':board.length});res.end(Buffer.from(board));return true}
    if(p.startsWith('/media/')&&(req.method==='GET'||req.method==='HEAD')){const f=p.slice(7);if(!/^[a-z0-9_]{4,40}\.(webm|mp4|mov|jpg|png|gif|webp|mp3|wav|ogg|m4a|aac|oga)$/.test(f)){res.writeHead(404);res.end();return true}
      const file=path.join(MEDIA,f);fs.stat(file,(e,st)=>{if(e){res.writeHead(404,{'Cache-Control':'max-age=60'});return res.end()}X.sendFile(req,res,file,st)});return true}
    if(p.startsWith('/av/')){const o=acctByName(decodeURIComponent(p.slice(4)));const ic=o&&prof(o).icon;if(!ic){res.writeHead(404,{'Cache-Control':'max-age=60'});res.end();return true}
      if(ic.t==='img'){const file=path.join(MEDIA,'a_'+o.key+'.'+ic.ext);fs.stat(file,(e,st)=>{
        if(e){const pr=prof(o);if(pr.iconData&&pr.iconData.data){try{const buf=Buffer.from(pr.iconData.data,'base64');try{fs.writeFileSync(file,buf)}catch(_){}
          res.writeHead(200,{'Content-Type':({png:'image/png',jpg:'image/jpeg',webp:'image/webp',gif:'image/gif'})[pr.iconData.ext]||'image/png','Cache-Control':'public, max-age=300'});return res.end(buf)}catch(_){}}
          res.writeHead(404);return res.end()}
        X.sendFile(req,res,file,st)});return true}
      const txt=ic.t==='emoji'?ic.v:(ic.v||o.name).charAt(0).toUpperCase();
      res.writeHead(200,{'Content-Type':'image/svg+xml','Cache-Control':'public, max-age=300'});
      res.end('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="'+svgEsc(ic.c||'#F5B700')+'"/><text x="50" y="54" font-size="'+(ic.t==='emoji'?58:52)+'" text-anchor="middle" dominant-baseline="middle" font-family="Figtree,system-ui,sans-serif" font-weight="800" fill="#fff">'+svgEsc(txt)+'</text></svg>');return true}
    if(p.startsWith('/api/')&&req.method==='POST'){
      const a=acctOfReq(req);if(!a){json(res,401,{ok:false,err:'Sign in first.'});return true}
      if(a.ban>now()){json(res,403,{ok:false,err:'You are banned.'});return true}
      if(p==='/api/ai'){aiProxy(req,res,a);return true}
      const t=now(),L=(upLog.get(a.key)||[]).filter(x=>t-x<3600e3);
      if(p==='/api/video'){
        if(L.length>=12){json(res,429,{ok:false,err:'You uploaded a lot this hour. Try again later.'});return true}
        const type=['video','short','clip'].includes(u.searchParams.get('type'))?u.searchParams.get('type'):'video';
        const max=type==='video'?MAXV:MAXS,big='That file is too big (max '+Math.round(max/1048576)+' MB).';if(mediaUsed()>MEDIA_MAX){json(res,507,{ok:false,err:'The site is out of space for videos. Ask the owner.'});return true}
        if(+req.headers['content-length']>max){json(res,413,{ok:false,err:big});req.resume();return true}
        const dur=Math.max(0,Math.min(36000,+u.searchParams.get('dur')||0));if(type!=='video'&&dur>62){json(res,400,{ok:false,err:'Shorts and clips can be up to 60 seconds.'});req.resume();return true}
        const id='v'+rid(6),tmp=path.join(MEDIA,id+'.part');

        saveBody(req,tmp,max,(e,size,head)=>{if(e)return json(res,e.message==='too big'?413:500,{ok:false,err:e.message==='too big'?big:'Could not save the video.'});
          const ext=sniffVideo(head);if(!ext){fs.unlink(tmp,()=>{});return json(res,415,{ok:false,err:'Upload a webm or mp4 video.'})}
          const b={length:size};fs.rename(tmp,path.join(MEDIA,id+'.'+ext),er=>{if(er)return json(res,500,{ok:false,err:'Could not save the video.'});
            db.vids[id]={id,owner:a.key,type,title:filter(u.searchParams.get('title'),100)||'Untitled',desc:filter(u.searchParams.get('desc'),2000),at:now(),dur,w:Math.min(8000,+u.searchParams.get('w')|0),h:Math.min(8000,+u.searchParams.get('h')|0),
              size:b.length,views:0,likes:[],saves:0,cm:[],ext,thumb:false,game:filter(u.searchParams.get('game'),60)};
            L.push(t);upLog.set(a.key,L);touch();notifySubs(a,{kind:'video',text:a.name+' posted '+(type==='video'?'a video':'a short')+': '+db.vids[id].title,vid:id});json(res,200,{ok:true,id})})});return true}
      if(p==='/api/thumb'){const v=db.vids[String(u.searchParams.get('id'))];if(!v||v.owner!==a.key){json(res,404,{ok:false});return true}
        readBody(req,600*1024,(e,b)=>{if(e||sniffImg(b)!=='jpg')return json(res,400,{ok:false,err:'Thumbnail must be a JPEG under 600 KB.'});fs.writeFile(path.join(MEDIA,v.id+'.jpg'),b,er=>{if(!er){v.thumb=true;touch()}json(res,200,{ok:!er})})});return true}
      if(p==='/api/app-icon'||p==='/api/app-icon/reset'){if(X.staffOf(a)!=='owner'){req.resume();return json(res,403,{ok:false,err:'Only the owner can change the app icon.'})}
        if(p.endsWith('/reset')){if(db.site)delete db.site.appIcon;touch();json(res,200,{ok:true});return true}
        readBody(req,300*1024,(e,b)=>{if(e)return json(res,413,{ok:false,err:'Pick an image under 300 KB.'});const ext=sniffImg(b);if(!ext)return json(res,415,{ok:false,err:'Use a PNG, JPEG, WebP or GIF.'});
          db.site=db.site||{};db.site.appIcon={mime:'image/'+(ext==='jpg'?'jpeg':ext),data:b.toString('base64')};touch();json(res,200,{ok:true})});return true}
      if(p==='/api/avatar'){readBody(req,400*1024,(e,b)=>{if(e)return json(res,413,{ok:false,err:'Pick an image under 400 KB.'});const ext=sniffImg(b);if(!ext)return json(res,415,{ok:false,err:'Use a PNG, JPEG, WebP or GIF.'});
          const pr=prof(a);for(const x of['png','jpg','webp','gif'])try{fs.unlinkSync(path.join(MEDIA,'a_'+a.key+'.'+x))}catch(_){}
          fs.writeFile(path.join(MEDIA,'a_'+a.key+'.'+ext),b,er=>{if(er)return json(res,500,{ok:false});pr.icon={t:'img',ext,ver:((pr.icon&&pr.icon.ver)||0)+1};pr.iconData={ext,data:b.toString('base64')};iconMap[a.name]=pr.icon.ver;touch();
            for(const x of conns.values())x.send({t:'site.icon',name:a.name,v:pr.icon.ver});json(res,200,{ok:true})})});return true}
      if(p==='/api/emote'){const pr=prof(a);if(pr.emotes.length>=30){json(res,400,{ok:false,err:'Up to 30 emotes.'});return true}
        const name=clean(u.searchParams.get('name'),20).toLowerCase().replace(/[^a-z0-9_]/g,'');if(name.length<2){json(res,400,{ok:false,err:'Name it with 2 to 20 letters or numbers.'});return true}
        if(pr.emotes.some(x=>x.name===name)){json(res,400,{ok:false,err:'You already have an emote called '+name+'.'});return true}
        readBody(req,400*1024,(e,b)=>{if(e)return json(res,413,{ok:false,err:'Emotes must be under 400 KB.'});const ext=sniffImg(b);if(!ext)return json(res,415,{ok:false,err:'Use a PNG, GIF or WebP.'});
          const id=rid(5);fs.writeFile(path.join(MEDIA,'e_'+id+'.'+ext),b,er=>{if(er)return json(res,500,{ok:false});pr.emotes.push({id,name,ext});touch();refreshLive(a);json(res,200,{ok:true,id})})});return true}
      if(p==='/api/sound-ed'){if(L.length>=20){json(res,429,{ok:false,err:'You uploaded a lot this hour. Try again later.'});req.resume();return true}L.push(t);upLog.set(a.key,L);readBody(req,8*1048576,(e,b)=>{if(e)return json(res,413,{ok:false,err:'Audio must be under 8 MB.'});const ext=sniffAudio(b);if(!ext)return json(res,415,{ok:false,err:'Use an mp3, wav, ogg or m4a file.'});const id=rid(6);fs.writeFile(path.join(MEDIA,'snd_'+id+'.'+ext),b,er=>{if(er)return json(res,500,{ok:false});json(res,200,{ok:true,url:'/media/snd_'+id+'.'+ext})})});return true}
      if(p==='/api/sound'){if(!X.staffOf(a)){json(res,403,{ok:false,err:'Staff only.'});return true}
        readBody(req,8*1048576,(e,b)=>{if(e)return json(res,413,{ok:false,err:'Audio must be under 8 MB.'});const ext=sniffAudio(b);if(!ext)return json(res,415,{ok:false,err:'Use an mp3, wav, ogg or m4a file.'});const id=rid(6);fs.writeFile(path.join(MEDIA,'snd_'+id+'.'+ext),b,er=>{if(er)return json(res,500,{ok:false});json(res,200,{ok:true,url:'/media/snd_'+id+'.'+ext})})});return true}
      json(res,404,{ok:false});return true}
    if(p.startsWith('/emote/')){const f=p.slice(7);if(!/^[a-f0-9]{10}\.(png|gif|webp|jpg)$/.test(f)){res.writeHead(404);res.end();return true}
      const file=path.join(MEDIA,'e_'+f);fs.stat(file,(e,st)=>{if(e){res.writeHead(404);return res.end()}X.sendFile(req,res,file,st)});return true}
    return false}

  const dayKey=()=>{const d=new Date();return d.getUTCFullYear()+'-'+(d.getUTCMonth()+1)+'-'+d.getUTCDate()};
  const CHEST_R=['common','uncommon','rare','epic','legendary','godly'];
  const TITLES=['Rookie','Collector','Lucky','Sharpshooter','Night Owl','Legend','Mythic','Pixel Lord','High Roller','Chosen One','Godlike','Trailblazer','Veteran','Prodigy','Unstoppable','Daredevil','Champion','Phantom'];
  const colorIds=PREM.map(x=>x.id);
  const CHEST_DEF={startW:[70,18,8,3,0.7,0.3],up:[0.55,0.45,0.35,0.25,0.15],coinBase:[80,180,350,650,1200,2800],coinSpan:[40,90,180,350,600,1400],titleC:[0,0.05,0.12,0.25,0.5,1],colorC:[0,0,0.15,0.3,0.6,1]};
  function chestCfg(){const c=S.chest||{};const g=k=>{const v=c[k];return Array.isArray(v)&&v.length===CHEST_DEF[k].length&&v.every(x=>typeof x==='number'&&isFinite(x))?v:CHEST_DEF[k]};return{startW:g('startW'),up:g('up'),coinBase:g('coinBase'),coinSpan:g('coinSpan'),titleC:g('titleC'),colorC:g('colorC')}}
  function rollStart(){const w=chestCfg().startW;let tot=0;for(const x of w)tot+=Math.max(0,x);if(tot<=0)return 0;let r=Math.random()*tot;for(let i=0;i<6;i++){r-=Math.max(0,w[i]);if(r<0)return i}return 0}
  function chestState(a){if(!a.chest||typeof a.chest!=='object')a.chest={day:'',taps:0,rarity:0,done:false};return a.chest}
  function chestInfo(a){const ch=chestState(a),td=dayKey();
    if(ch.day!==td)return{ready:true,taps:0,max:3,rarity:0,open:false,done:false};
    return{ready:false,taps:ch.taps|0,max:3,rarity:ch.rarity|0,open:!ch.done&&ch.taps>=3,done:!!ch.done}}
  function chestReward(a,rarity){const out=[],cfg=chestCfg();
    const base=cfg.coinBase[rarity]|0,span=cfg.coinSpan[rarity]|0;
    const coins=base+crypto.randomInt(Math.max(1,span+1));X.addCoins(a,coins,'Daily chest ('+CHEST_R[rarity]+')');out.push({k:'coins',n:coins});
    if(!Array.isArray(a.titles))a.titles=[];if(!Array.isArray(a.plOwn))a.plOwn=[];
    if(Math.random()<cfg.titleC[rarity]){const pool=TITLES.filter(t=>!a.titles.includes(t));if(pool.length){const t=pool[crypto.randomInt(pool.length)];a.titles.push(t);out.push({k:'title',v:t})}}
    if(Math.random()<cfg.colorC[rarity]){const pool=colorIds.filter(id=>!a.plOwn.includes(id));if(pool.length){const id=pool[crypto.randomInt(pool.length)];a.plOwn.push(id);const it=PREM.find(x=>x.id===id);out.push({k:'color',v:it?it.name:id,id})}}
    return out}
  function lbRank(arr,a){return arr.sort((x,y)=>(y.coins||0)-(x.coins||0)).slice(0,100).map((x,i)=>({r:i+1,name:x.name,coins:x.coins|0,title:x.title||'',staff:shownStaff(x)||'',me:!!a&&x.key===a.key}))}
  const QUESTS=[{id:'play',label:'Play 3 games',goal:3,reward:150},{id:'chest',label:'Open your daily chest',goal:1,reward:100},{id:'pixel',label:'Place 15 canvas pixels',goal:15,reward:150}];
  const QALL=300;
  const REF_TIERS=[{n:1,coins:500,title:'Recruiter'},{n:3,coins:1500,title:'Squad Leader'},{n:5,coins:3000,title:'Trailblazer'},{n:10,coins:7500,title:'Ambassador'},{n:25,coins:20000,title:'Legend of Excalibur'}];
  const REF_ACT=250;
  if(db.chal)delete db.chal;
  const refOf=a=>{if(!a.ref||typeof a.ref!=='object')a.ref={code:'',by:'',n:0};if(!Array.isArray(a.ref.clm))a.ref.clm=[];a.ref.act=a.ref.act|0;return a.ref};
  let refTop=null,refTopAt=0;
  function refBoard(){if(refTop&&now()-refTopAt<60e3)return refTop;refTop=Object.values(db.accounts).filter(x=>x.ref&&(x.ref.act|0)>0&&!(x.ban>now())).sort((x,y)=>(y.ref.act|0)-(x.ref.act|0)||(y.ref.n|0)-(x.ref.n|0)).slice(0,10).map(x=>({name:x.name,act:x.ref.act|0,title:x.title||''}));refTopAt=now();return refTop}
  function refView(a){const R=refOf(a);const mine=Object.values(db.accounts).filter(x=>x.ref&&x.ref.by===a.key).sort((x,y)=>(y.created||0)-(x.created||0)).slice(0,60).map(x=>({name:x.name,at:x.created||0,act:!!x.ref.ac,on:online.has(x.key)}));
    return{code:R.code||'',n:R.n|0,act:R.act,by:R.by?nameOf(R.by):'',tiers:REF_TIERS.map(t=>({...t,got:R.clm.includes(t.n),ready:R.act>=t.n})),mine,top:refBoard(),bonus:1000,actBonus:REF_ACT}}
  function refActivate(a){const R=refOf(a);if(!R.by||R.ac)return;const inv=db.accounts[R.by];R.ac=1;if(!inv)return;const IR=refOf(inv);IR.act++;X.addCoins(inv,REF_ACT,a.name+' played their first game');touch();refTop=null;
    const oc=online.get(inv.key);if(oc){X.walletPush(oc,inv);oc.send({t:'nt',kind:'gift',text:a.name+' played their first game on Excalibur! +'+REF_ACT+' coins for bringing them in.'})}}
  function invLookup(q){const r=String(q.get('ref')||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,10);
    const a=r&&db.refcodes&&db.refcodes[r]?db.accounts[db.refcodes[r]]||null:null;if(!a||a.ban>now())return null;return{name:a.name,title:a.title||'',ref:(a.ref&&a.ref.code)||'',game:null,bonus:1000}}
  const invHits=new Map();
  const htmlEsc=t=>String(t).replace(/[&<>"']/g,ch=>'&#'+ch.charCodeAt(0)+';');
  function ogFor(req,u,buf){try{const inv=u.searchParams.has('ref')?invLookup(u.searchParams):null;const host=String(req.headers['x-forwarded-host']||req.headers.host||'').split(',')[0].trim().replace(/[^a-zA-Z0-9.:-]/g,'');const proto=/https/i.test(String(req.headers['x-forwarded-proto']||''))||req.socket.encrypted?'https':'http';const base=host?proto+'://'+host:'';
      const gameCover={city:'city/cover.png',plaza:'plaza/cover.png',kart:'kart/cover.png',dg:'dg/cover.png',td:'td/cover.png',wild:'wild/cover.png'};
      const title=inv?(inv.game?inv.name+' challenged you to '+inv.game.name+' on Excalibur':inv.name+' invited you to Excalibur'):'Excalibur: play games with your friends';
      const desc=inv?'Join '+inv.name+' on Excalibur. Hundreds of games, Excalibur Originals, friends and voice chat. You both get '+inv.bonus+' coins when you join.':'Hundreds of games, Excalibur Originals like ExcaliburKart and Survival, friends, voice chat and Play with friends.';
      const img=base+'/'+((inv&&inv.game&&gameCover[inv.game.id])||'plaza/cover.png');
      const tags='<meta property="og:type" content="website"><meta property="og:site_name" content="Excalibur"><meta property="og:title" content="'+htmlEsc(title)+'"><meta property="og:description" content="'+htmlEsc(desc)+'"><meta name="description" content="'+htmlEsc(desc)+'">'+(base?'<meta property="og:image" content="'+htmlEsc(img)+'"><meta property="og:url" content="'+htmlEsc(base+u.pathname+u.search)+'">':'')+'<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="'+htmlEsc(title)+'"><meta name="twitter:description" content="'+htmlEsc(desc)+'">';
      const sx=buf.toString('utf8');const i=sx.indexOf('<title>');if(i<0)return buf;return Buffer.from(sx.slice(0,i)+tags+sx.slice(i))}catch(e){return buf}}
  function questState(a){if(!a.quests||typeof a.quests!=='object')a.quests={day:'',prog:{},claimed:{}};const q=a.quests,td=dayKey();
    if(q.day!==td){q.day=td;q.prog={};q.claimed={}}if(!q.prog)q.prog={};if(!q.claimed)q.claimed={};return q}
  function questTick(a,type,n){if(!a)return;const q=questState(a);const def=QUESTS.find(x=>x.id===type);if(!def)return;q.prog[type]=Math.min(def.goal,(q.prog[type]|0)+(n||1));touch()}
  function questView(a){const q=questState(a);const items=QUESTS.map(d=>({id:d.id,label:d.label,goal:d.goal,prog:Math.min(d.goal,q.prog[d.id]|0),reward:d.reward,done:(q.prog[d.id]|0)>=d.goal,claimed:!!q.claimed[d.id]}));
    const allClaimed=items.every(i=>i.claimed);return{items,all:QALL,allClaimed,bonusClaimed:!!q.claimed.__all}}
  function appMsg(c,m){const a=c.acct,t=m.t;
    const reply=(ok,err,extra)=>c.send({t:t.split('.')[0]+'.res',req:m.req,ok,err,...(extra||{})});
    if(t==='lb.get'){const all=Object.values(db.accounts);
      const global=lbRank(all.slice(),a);let friends=[];
      if(a){const set=new Set(Object.keys(a.friends||{}));set.add(a.key);friends=lbRank(all.filter(x=>set.has(x.key)),a)}
      let me=null;if(a){const s=all.slice().sort((x,y)=>(y.coins||0)-(x.coins||0));const i=s.findIndex(x=>x.key===a.key);if(i>=0)me={r:i+1,coins:a.coins|0,of:all.length}}
      return reply(true,'',{global,friends,me});}
    if(t==='lb.title'){if(!a)return reply(false,'Sign in first.');const v=String(m.title||'').slice(0,24);if(v&&!(a.titles||[]).includes(v))return reply(false,'You have not unlocked that title.');a.title=v;touch();X.walletPush(c,a,{title:a.title,titles:a.titles});return reply(true,'',{title:a.title})}
    if(t==='chest.info'){if(!a)return reply(false,'Sign in first.');return reply(true,'',{...chestInfo(a),titles:a.titles||[],title:a.title||''})}
    if(t==='chest.start'){if(!a)return reply(false,'Sign in first.');const ch=chestState(a);if(ch.day===dayKey()&&(ch.done||ch.taps>0))return reply(false,'You already opened today\'s chest. Come back tomorrow!',chestInfo(a));ch.day=dayKey();ch.taps=0;ch.rarity=rollStart();ch.done=false;touch();return reply(true,'',{rarity:ch.rarity,taps:0,max:3})}
    if(t==='chest.tap'){if(!a)return reply(false,'Sign in first.');const ch=chestState(a);if(ch.day!==dayKey())return reply(false,'Start the chest first.',chestInfo(a));if(ch.done)return reply(false,'You already opened it.',chestInfo(a));if(ch.taps>=3)return reply(true,'',{rarity:ch.rarity,taps:ch.taps,upgraded:false,ready:true});
      let up=false;if(ch.rarity<5&&Math.random()<chestCfg().up[ch.rarity]){ch.rarity++;up=true}ch.taps++;touch();return reply(true,'',{rarity:ch.rarity,taps:ch.taps,upgraded:up,ready:ch.taps>=3})}
    if(t==='chest.open'){if(!a)return reply(false,'Sign in first.');const ch=chestState(a);if(ch.day!==dayKey()||ch.taps<3)return reply(false,'Tap the chest three times first.',chestInfo(a));if(ch.done)return reply(false,'You already opened it.',chestInfo(a));ch.done=true;const rewards=chestReward(a,ch.rarity|0);questTick(a,'chest',1);touch();X.walletPush(c,a,{title:a.title,titles:a.titles});return reply(true,'',{rarity:ch.rarity|0,rewards})}
    if(t==='ref.info'){if(!a)return reply(false,'Sign in first.');return reply(true,'',refView(a))}
    if(t==='ref.claim'){if(!a)return reply(false,'Sign in first.');const R=refOf(a),T=REF_TIERS.find(x=>x.n===(m.n|0));if(!T)return reply(false,'That reward does not exist.');if(R.clm.includes(T.n))return reply(false,'You already claimed that.');if(R.act<T.n)return reply(false,'Bring in '+(T.n-R.act)+' more '+(T.n-R.act===1?'player':'players')+' first.');
      R.clm.push(T.n);X.addCoins(a,T.coins,'Invite reward: '+T.n+' '+(T.n===1?'player':'players'));if(!Array.isArray(a.titles))a.titles=[];if(!a.titles.includes(T.title))a.titles.push(T.title);touch();X.walletPush(c,a,{title:a.title,titles:a.titles});return reply(true,'',{...refView(a),got:T})}
    if(t==='ref.tour'){if(!a)return reply(false,'Sign in first.');if(a.tourPaid)return reply(true,'',{paid:0});a.tourPaid=1;X.addCoins(a,250,'Finished the Excalibur tour');touch();X.walletPush(c,a);return reply(true,'',{paid:250})}
    if(t==='fb.submit'){if(!a)return reply(false,'Sign in first.');const t2=now();if(a.fbAt&&t2-a.fbAt<25*864e5)return reply(false,'Thanks, but you already shared feedback recently.');
      const plat=clean(m.platform,24),rating=Math.max(1,Math.min(5,m.rating|0)),improve=filter(m.improve,600),add=filter(m.add,600);
      db.feedback.push({id:rid(5),name:a.name,platform:plat,rating,improve,add,at:t2});if(db.feedback.length>1000)db.feedback.shift();
      a.fbAt=t2;X.addCoins(a,300,'Feedback reward');touch();X.walletPush(c,a);return reply(true,'',{coins:a.coins})}
    if(t==='fb.skip'){if(a){a.fbAt=now()-20*864e5;touch()}return reply(true)}
    if(t==='areq.send'){const sg=X.sigOf(c,m),dev=sg.ids[0]||'';const want=clean(m.name,16),why=filter(m.why,400);
      if(!dev)return reply(false,'We could not read your device id. Try reloading the page.');
      if(db.appeals.some(x=>x.status==='open'&&(x.ids||[x.dev]).some(id=>sg.ids.includes(id))))return reply(false,'You already sent a request. An admin will review it soon.');
      const ev=X.evade(sg,null);if(ev&&ev.kind==='device')return reply(false,'This device is blocked from Excalibur.');
      db.appeals.push({id:rid(5),dev,ids:sg.ids,hold:ev&&ev.by?ev.by.key:'',holdHow:ev?ev.kind:'',name:want,why,at:now(),status:'open'});if(db.appeals.length>500)db.appeals.shift();touch();
      return reply(true,'',{sent:true})}
    if(t==='gm.get'){const ids=(Array.isArray(m.ids)?m.ids:[]).slice(0,300).map(x=>String(x).toLowerCase().slice(0,48));
      const likes={},plays={},P=S.plays||{},L=S.likes||{};for(const id of ids){if(L[id])likes[id]=L[id];if(P[id])plays[id]=P[id]}
      return reply(true,'',{likes,plays,liked:a?(a.liked||[]).filter(id=>ids.includes(id)):[]})}
    if(t==='gm.like'){if(!a)return reply(false,'Sign in to like games.');const id=String(m.id||'').toLowerCase().slice(0,48);if(!id)return reply(false,'No game.');
      if(!Array.isArray(a.liked))a.liked=[];const has=a.liked.includes(id);const want=m.on!==false&&!has;
      S.likes[id]=S.likes[id]|0;if(want&&!has){a.liked.push(id);S.likes[id]++}else if(!want&&has){a.liked=a.liked.filter(x=>x!==id);S.likes[id]=Math.max(0,S.likes[id]-1)}
      if(a.liked.length>2000)a.liked.shift();touch();return reply(true,'',{id,likes:S.likes[id],liked:a.liked.includes(id)})}
    if(t==='gm.trending'){const n=Math.max(1,Math.min(40,m.n|0||20));const P=S.plays||{},L=S.likes||{};
      const ids=new Set([...Object.keys(P),...Object.keys(L)]);
      const rows=[...ids].map(id=>({id,plays:P[id]|0,likes:L[id]|0,score:(P[id]|0)+(L[id]|0)*3})).filter(r=>r.score>0).sort((x,y)=>y.score-x.score).slice(0,n);
      return reply(true,'',{list:rows})}
    if(t==='quest.get'){if(!a)return reply(false,'Sign in to see your quests.');return reply(true,'',{...questView(a),coins:a.coins})}
    if(t==='quest.claim'){if(!a)return reply(false,'Sign in first.');const q=questState(a);
      if(m.id==='__all'){const v=questView(a);if(!v.items.every(i=>i.claimed))return reply(false,'Finish and claim every quest first.');if(q.claimed.__all)return reply(false,'Already claimed.');q.claimed.__all=true;X.addCoins(a,QALL,'All daily quests');touch();X.walletPush(c,a);return reply(true,'',{...questView(a),coins:a.coins})}
      const def=QUESTS.find(x=>x.id===String(m.id));if(!def)return reply(false,'No such quest.');if((q.prog[def.id]|0)<def.goal)return reply(false,'Not finished yet.');if(q.claimed[def.id])return reply(false,'Already claimed.');
      q.claimed[def.id]=true;X.addCoins(a,def.reward,'Quest: '+def.label);touch();X.walletPush(c,a);return reply(true,'',{...questView(a),coins:a.coins})}}

  return{pushOut,
    handle(c,m){const t=m.t;
      if(t.startsWith('sv.'))return svMsg(c,m);
      if(t.startsWith('place.'))return placeMsg(c,m);
      if(t.startsWith('ch.'))return chMsg(c,m);
      if(t.startsWith('push.'))return pushMsg(c,m);
      if(/^(lb|chest|ref|fb|areq|gm|quest)\./.test(t))return appMsg(c,m);
      if(t.startsWith('vd.'))return vdMsg(c,m);
      if(t.startsWith('site.'))return siteMsg(c,m);
      if(t.startsWith('adm.'))return admMsg(c,m);
      if(t.startsWith('ai.'))return aiMsg(c,m);
      if(t.startsWith('spy.'))return spyRelay(c,m);
      if(t==='pl.close'||t==='pl.all')return plAdmin(c,m);
      if(t.startsWith('pl.'))return plMsg(c,m);},
    drop(c){try{plLeave(c)}catch(e){}c.placeOn=false;
      try{if(c.spying){const s=spies.get(c.spying);if(s){s.delete(c);if(!s.size){spies.delete(c.spying);const x=targetOf(c.spying);if(x)x.send({t:'spy.off'})}}c.spying=null}
        if(spies.has(spyKey(c))){for(const ad of spies.get(spyKey(c)))ad.send({t:'spy.gone',name:spyName(c)});spies.delete(spyKey(c))}}catch(e){}},
    onAuth(c){try{svList(c)}catch(e){}},
    onPlay(c,id){try{if(c.acct)questTick(c.acct,'play',1)}catch(e){}try{if(c.acct)refActivate(c.acct)}catch(e){}},
    ogFor,
    onConnect(c){try{c.send(siteState())}catch(e){}},
    vcAllowed,vcKeys,vcTitle,http,
    stats:()=>({servers:Object.keys(db.sv).length,rooms:plRooms.size,pixels:Object.values(P.n).reduce((a,b)=>a+b,0)})
  };
};

