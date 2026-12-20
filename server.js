'use strict';
const http=require('http'),crypto=require('crypto'),fs=require('fs'),path=require('path'),zlib=require('zlib');
const PORT=+process.env.PORT||8080;
const ALLOWED=(process.env.ALLOWED_ORIGINS||'').split(',').map(s=>s.trim()).filter(Boolean);
const ADMIN=process.env.ADMIN_TOKEN||'';
const TRUST=process.env.TRUST_PROXY!=='0';
let ICE=[{urls:'stun:stun.l.google.com:19302'}];try{if(process.env.ICE_SERVERS)ICE=JSON.parse(process.env.ICE_SERVERS)}catch(e){console.error('ICE_SERVERS is not valid JSON')}
if(process.env.TURN_URL)ICE=ICE.concat([{urls:process.env.TURN_URL.split(',').map(x=>x.trim()).filter(Boolean),username:(process.env.TURN_USERNAME||'').trim(),credential:(process.env.TURN_CREDENTIAL||'').trim()}]);
let iceCache={list:ICE,at:0,src:(process.env.TURN_URL||process.env.ICE_SERVERS)?'custom TURN/ICE servers':'STUN only (no TURN: strict networks will not connect)'};
const METERED_DOMAIN=(process.env.METERED_DOMAIN||'').trim(),METERED_KEY=(process.env.METERED_API_KEY||'').trim(),CF_ID=(process.env.CF_TURN_KEY_ID||'').trim(),CF_TOKEN=(process.env.CF_TURN_API_TOKEN||'').trim();
const mBase=(()=>{
  const d=METERED_DOMAIN.trim().replace(/^["']|["']$/g,'');if(!d)return'';const m=d.match(/^(https?:\/\/)?([^\/\s]+)/);if(!m)return'';
  let host=m[2];if(!host.includes('.')&&!host.includes(':'))host+='.metered.live';return(m[1]||'https://')+host})();
function netWhy(e,what){
  const c=e&&e.cause,code=String(c&&c.code||'');
  if(/ENOTFOUND|EAI_AGAIN/.test(code))return 'could not look up the address '+what+'. Check the setting: for Metered it must be just the domain from your Metered dashboard, like yourapp.metered.live (no https://, no path).';
  if(/ECONNREFUSED|ETIMEDOUT|ECONNRESET|EHOSTUNREACH|UND_ERR/.test(code))return 'could not connect to '+what+' ('+code+').';
  return (e&&e.message||'error')+(c?' ('+(code||c.message)+')':'');
}
async function refreshIce(){
  try{
    if(METERED_DOMAIN&&METERED_KEY){
      if(!mBase)throw new Error('METERED_DOMAIN is empty or not understood');
      let r;try{r=await fetch(mBase+'/api/v1/turn/credentials?apiKey='+encodeURIComponent(METERED_KEY))}catch(e){throw new Error(netWhy(e,mBase))}
      if(r.status===401||r.status===403)throw new Error('Metered rejected the API key (HTTP '+r.status+') at '+mBase+'. METERED_API_KEY must be the "API Key" that belongs to a TURN credential in your Metered dashboard (TURN Server > Credentials): not your account secret key, and not the credential username or password. To test a key, open '+mBase+'/api/v1/turn/credentials?apiKey=YOURKEY in a browser: you should see a list of servers.');
      if(r.status===404)throw new Error('Metered answered HTTP 404 at '+mBase+'. The app name in METERED_DOMAIN is probably wrong; copy it from your Metered dashboard (it looks like yourapp.metered.live).');
      if(!r.ok)throw new Error('Metered answered HTTP '+r.status+' at '+mBase);
      const l=await r.json();if(!Array.isArray(l)||!l.length)throw new Error('Metered returned no servers');iceCache={list:l,at:Date.now(),src:'Metered TURN'};console.log('Voice: Metered TURN ready ('+l.length+' servers from '+mBase+')');
    }else if(CF_ID&&CF_TOKEN){
      const cfBase=process.env.CF_TURN_API_BASE||'https://rtc.live.cloudflare.com';let r;
      try{r=await fetch(cfBase+'/v1/turn/keys/'+encodeURIComponent(CF_ID)+'/credentials/generate',{method:'POST',headers:{Authorization:'Bearer '+CF_TOKEN,'Content-Type':'application/json'},body:JSON.stringify({ttl:86400})})}catch(e){throw new Error(netWhy(e,cfBase))}
      if(!r.ok)throw new Error('Cloudflare answered HTTP '+r.status);const j=await r.json();if(!j.iceServers)throw new Error('Cloudflare returned no servers');
      iceCache={list:[].concat(j.iceServers),at:Date.now(),src:'Cloudflare TURN'};console.log('Voice: Cloudflare TURN ready');
    }
  }catch(e){console.error('Voice: could not get TURN servers: '+e.message)}
}
const GUID='258EAFA5-E914-47DA-95CA-C5AB0DC85B11';
const KINDS={hub:{label:'Main Hub',max:16},casino:{label:'Casino',max:12},parkour:{label:'Parkour',max:8},tournament:{label:'Tournament',max:8},ctf:{label:'Capture the Flag',max:16},royale:{label:'Battle Royale',max:50},bedwars:{label:'Bed Wars',max:8},racing:{label:'Kart Racing',max:8},gungame:{label:'Gun Game',max:16},hideseek:{label:'Hide and Seek',max:16},event:{label:'Wheel of Fortune',max:40}};
const GCH=['general','lfg','casino'];
const LIM={maxPayload:131072,rpcMax:24000,perIp:+process.env.PER_IP||60,global:400,msgPerSec:+process.env.MSG_PER_SEC||80,chatPerSec:1,chatBurst:3,strikes:60,banMs:10*60*1000,
  accounts:5000,authPerMin:+process.env.AUTH_PER_MIN||30,giftMax:5000,giftDay:5000,tokenDays:30,startCoinsMax:20000};
const BAD=['fuck','shit','bitch','asshole','cunt','nigg','fag'];
const RESERVED=new Set(['admin','administrator','moderator','mod','system','server','excalibur','support','staff','guest','null','undefined']);
const OWNER_NAME=((process.env.OWNER_USERNAME||'Owner').trim().replace(/[^A-Za-z0-9_]/g,'')||'Owner'),OWNER_KEY=OWNER_NAME.toLowerCase(),OWNER_PW=process.env.OWNER_PASSWORD||'';
RESERVED.add(OWNER_KEY);
const conns=new Map(),rooms=new Map(),bans=new Map(),perIp=new Map(),online=new Map(),authLog=new Map(),reportLog=new Map();

const DATA=process.env.DATA_DIR||path.join(__dirname,'data');
try{fs.mkdirSync(DATA,{recursive:true})}catch(e){}
const DB_FILE=path.join(DATA,'accounts.json');
const SB_URL=(process.env.SUPABASE_URL||'').trim().replace(/\/+$/,'').replace(/\/rest\/v1$/,''),SB_KEY=(process.env.SUPABASE_KEY||'').trim().replace(/^["']|["']$/g,''),useSB=!!(SB_URL&&SB_KEY);
const sbH={apikey:SB_KEY,'Content-Type':'application/json'};if(SB_KEY&&!SB_KEY.startsWith('sb_'))sbH.Authorization='Bearer '+SB_KEY;
const storage={mode:useSB?'supabase':'file',ok:null,at:0,err:''};
let db={v:1,accounts:{},tokens:{},reports:[],audit:[]};
const emailIndex=new Map();
const indexEmails=()=>{emailIndex.clear();for(const k in db.accounts){const a=db.accounts[k];if(a.email&&a.emailVerified)emailIndex.set(a.email,k)}};
function describeKey(){
  const k=SB_KEY,urlRef=(SB_URL.match(/^https?:\/\/([^.\/]+)\./)||[])[1]||'?';
  if(k.startsWith('sb_publishable_'))return 'KEY CHECK: this is a PUBLISHABLE key, which is the wrong one. Use the secret key (sb_secret_...).';
  if(k.startsWith('sb_secret_'))return 'KEY CHECK: new-style secret key ('+k.length+' characters); URL project is '+urlRef+'. If it still fails, make sure this secret key was created in that same project.';
  const parts=k.split('.');
  if(parts.length===3){try{const j=JSON.parse(Buffer.from(parts[1].replace(/-/g,'+').replace(/_/g,'/'),'base64').toString());
      let m='KEY CHECK: legacy key, role='+j.role+(j.ref?', project='+j.ref:'')+'; URL project is '+urlRef+'.';
      if(j.role!=='service_role')m+=' WRONG ROLE: this must be the service_role key.';
      if(j.ref&&urlRef!=='?'&&j.ref!==urlRef)m+=' WRONG PROJECT: the key belongs to a different project than SUPABASE_URL.';
      return m}catch(e){}}
  return 'KEY CHECK: this does not look like a Supabase key (expected sb_secret_... or a long key starting eyJ). It is '+k.length+' characters.';
}
function sbExplain(status,body,err){
  if(err){const code=String(err.cause&&err.cause.code||'');return/ENOTFOUND|EAI_AGAIN/.test(code)?'The SUPABASE_URL host could not be found. Check it for typos; it should look like https://abcdxyz.supabase.co':'Could not reach Supabase: '+(err.cause&&err.cause.message||err.message)}
  if((status===401||status===403)&&/42501|permission denied/i.test(body))return 'Supabase says "permission denied" for the kv table (HTTP '+status+'). The key is accepted but the table has not been opened to it: open Supabase > SQL Editor, paste the WHOLE supabase.sql file, run it, then restart. ('+String(body).slice(0,160)+')';
  if(status===401||status===403)return 'Supabase rejected the key or the request (HTTP '+status+'). Supabase said: '+String(body).slice(0,300)+'  |  '+describeKey()+'  |  Checklist: the key must be the secret (sb_secret_...) or legacy service_role key, never publishable/anon; SUPABASE_URL and the key must be from the SAME project; run supabase.sql; and in Supabase Project Settings > Data API make sure the Data API is enabled.';
  if(status===404||/PGRST205|PGRST106|does not exist|schema cache/i.test(body))return 'The kv table was not found (HTTP '+status+'). Open Supabase > SQL Editor, run the contents of supabase.sql, then restart the server. Also check SUPABASE_URL is your Project URL.';
  return 'Supabase answered HTTP '+status+': '+String(body).slice(0,200);
}
async function sbCall(method,pathq,body,extra){
  try{const r=await fetch(SB_URL+pathq,{method,headers:{...sbH,...(extra||{})},body});return{ok:r.ok,status:r.status,text:await r.text()}}
  catch(e){return{ok:false,status:0,text:'',err:e}}
}
async function loadDb(){
  if(useSB){
    console.log('Supabase: connecting to '+SB_URL);console.log(describeKey());
    for(let i=0;;i++){
      const r=await sbCall('GET','/rest/v1/kv?key=eq.db&select=value');
      if(r.ok){let rows=[];try{rows=JSON.parse(r.text)}catch(e){}if(rows[0]&&rows[0].value)db=Object.assign(db,rows[0].value);storage.ok=true;storage.at=Date.now();
        console.log('Accounts loaded from Supabase ('+Object.keys(db.accounts||{}).length+' accounts)');break}
      storage.ok=false;storage.err=sbExplain(r.status,r.text,r.err);console.error('Supabase load failed: '+storage.err);
      if(i>=3){console.error('Refusing to start without the database (running on an empty one could overwrite your real data). Fix the problem above, or delete SUPABASE_URL and SUPABASE_KEY to run without Supabase.');process.exit(1)}
      await new Promise(r=>setTimeout(r,2000));
    }
  }else{try{db=Object.assign(db,JSON.parse(fs.readFileSync(DB_FILE,'utf8')));storage.ok=true;storage.at=Date.now()}catch(e){}}
  db.reports=db.reports||[];db.tokens=db.tokens||{};db.accounts=db.accounts||{};db.audit=db.audit||[];db.worlds=Array.isArray(db.worlds)?db.worlds:[];db.dm=db.dm&&typeof db.dm==='object'?db.dm:{};db.ac=Array.isArray(db.ac)?db.ac:[];db.gc=db.gc&&typeof db.gc==='object'?db.gc:{};
  db.devices=db.devices&&typeof db.devices==='object'?db.devices:{};db.appeals=Array.isArray(db.appeals)?db.appeals:[];db.feedback=Array.isArray(db.feedback)?db.feedback:[];db.refcodes=db.refcodes&&typeof db.refcodes==='object'?db.refcodes:{};db.devGrant=db.devGrant&&typeof db.devGrant==='object'?db.devGrant:{};
  db.ipbans=db.ipbans&&typeof db.ipbans==='object'?db.ipbans:{};db.devBan=db.devBan&&typeof db.devBan==='object'?db.devBan:{};for(const n of['devSeen','fpSeen','ipSeen','devOk'])db[n]=db[n]&&typeof db[n]==='object'?db[n]:{};
  for(const k in db.accounts){const a=db.accounts[k];if(a.ref&&a.ref.code&&!db.refcodes[a.ref.code])db.refcodes[a.ref.code]=k;}
  for(const a of Object.values(db.accounts)){
    if(!Array.isArray(a.owned)||!a.owned.length)a.owned=cosList(a.owned);
    if(!a.eq||typeof a.eq!=='object')a.eq=eqObj(a.eq);
    if(!Array.isArray(a.ledger))a.ledger=[];
    if(!Array.isArray(a.games))a.games=[];
    if(!a.friends||typeof a.friends!=='object')a.friends={};
    if(!a.gift||typeof a.gift!=='object')a.gift={d:'',n:0};
    if(typeof a.coins!=='number'||!isFinite(a.coins))a.coins=0;
    if(typeof a.xp!=='number'||!isFinite(a.xp))a.xp=0;
    if(!Array.isArray(a.titles))a.titles=[];
    if(typeof a.title!=='string')a.title='';
    if(!a.chest||typeof a.chest!=='object')a.chest={day:'',taps:0,rarity:0,done:false};
    if(!a.ref||typeof a.ref!=='object')a.ref={code:'',by:'',n:0};
    if(!a.ref.code){a.ref.code=newRefCode();db.refcodes[a.ref.code]=a.key}
    if(typeof a.dev!=='string')a.dev='';
    if(a.flagged&&a.flagged.alt)a.flagged=null;
    if(a.dev){const l=db.devSeen[a.dev]=Array.isArray(db.devSeen[a.dev])?db.devSeen[a.dev]:[];if(!l.includes(a.key))l.push(a.key)}
    if(typeof a.fbAt!=='number')a.fbAt=0;
    if(!Array.isArray(a.liked))a.liked=[];
    if(!a.streak||typeof a.streak!=='object')a.streak={day:'',n:0};
    if(!a.quests||typeof a.quests!=='object')a.quests={day:'',prog:{},claimed:{}};
  }
  indexEmails();
}
let dirty=false,saving=false;const touch=()=>{dirty=true};
async function flush(){
  if(!dirty||saving)return;dirty=false;saving=true;
  if(useSB){
    const r=await sbCall('POST','/rest/v1/kv?on_conflict=key',JSON.stringify([{key:'db',value:db}]),{Prefer:'resolution=merge-duplicates,return=minimal'});
    if(r.ok){storage.ok=true;storage.at=Date.now();storage.err=''}else{dirty=true;storage.ok=false;storage.err=sbExplain(r.status,r.text,r.err);console.error('Supabase save failed: '+storage.err)}
  }else{
    try{const tmp=DB_FILE+'.tmp';fs.writeFileSync(tmp,JSON.stringify(db));fs.renameSync(tmp,DB_FILE);storage.ok=true;storage.at=Date.now()}catch(e){dirty=true;storage.ok=false;storage.err=e.message;console.error('save failed:',e.message)}
  }
  saving=false;
}
setInterval(flush,useSB?4000:2000).unref();

const MAIL={key:process.env.EMAIL_API_KEY||'',from:process.env.EMAIL_FROM||'Excalibur <onboarding@resend.dev>',url:process.env.EMAIL_API_URL||'https://api.resend.com/emails',dev:process.env.MAIL_DEV==='1'};
const mailMode=MAIL.key?'api':MAIL.dev?'log':'off',outbox=[];
async function sendMail(to,subject,text){
  if(mailMode==='off')throw new Error('mail is off');
  if(mailMode==='log'){console.log('[mail] to '+to+' | '+subject+'\n'+text);outbox.push({to,subject,text,ts:Date.now()});if(outbox.length>50)outbox.shift();return}
  const r=await fetch(MAIL.url,{method:'POST',headers:{Authorization:'Bearer '+MAIL.key,'Content-Type':'application/json'},body:JSON.stringify({from:MAIL.from,to:[to],subject,text})});
  if(!r.ok)throw new Error('mail provider answered '+r.status);
}

const clean=(s,n)=>String(s==null?'':s).replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,n);
const sName=n=>clean(String(n||'').replace(/[^\w \-.]/g,''),20)||'Player';
const sChat=t=>{let x=clean(t,60);for(const w of BAD)x=x.replace(new RegExp(w,'ig'),m=>'*'.repeat(m.length));return x};
const code=()=>{let c;do{c=crypto.randomBytes(4).toString('hex').slice(0,5).toUpperCase()}while([...rooms.values()].some(r=>r.code===c));return c};
const num=(v,lo,hi)=>Math.max(lo,Math.min(hi,Number.isFinite(+v)?+v:0));
const int=(v,lo,hi,d)=>Number.isFinite(+v)?Math.floor(num(v,lo,hi)):d;
const key=n=>String(n||'').toLowerCase();
const validName=n=>/^[A-Za-z0-9_]{3,16}$/.test(n)&&!RESERVED.has(n.toLowerCase());
const cosList=a=>Array.isArray(a)?[...new Set(a.filter(x=>typeof x==='string'&&/^[a-z]_[a-z0-9]{1,16}$/.test(x)))].slice(0,200):['s_blue','h_none','h_cap','t_none','k_none'];
const eqObj=e=>{const o={skin:'s_blue',hat:'h_cap',trail:'t_none',kill:'k_none'};if(e&&typeof e==='object')for(const k in o)if(typeof e[k]==='string'&&/^[a-z]_[a-z0-9]{1,16}$/.test(e[k]))o[k]=e[k];return o};
const BOT_NAMES=['Nova','Rift','Kilo','Pixel','Juno','Echo','Zed','Mika','Ace','Blip','Rook','Vex','Onyx','Jax','Luna','Finch','Taro','Skye'];
const disgOf=a=>a&&staffOf(a)&&a.disg&&typeof a.disg==='object'?a.disg:null;
const shownStaff=a=>{const d=disgOf(a);return d&&(d.bot||d.rb===false)?'':staffOf(a)};
const lookFields=p=>({skin:/^#[0-9a-f]{6}$/i.test(p&&p.skin)?p.skin:'#4f8cff',rain:!!(p&&p.rain),hat:/^h_[a-z]{2,12}$/.test(p&&p.hat)?p.hat:'h_none',
  pat:/^[a-z]{2,10}$/.test(p&&p.pat)?p.pat:'',tr:/^t_[a-z]{2,12}$/.test(p&&p.tr)?p.tr:'t_none',kf:/^k_[a-z]{2,12}$/.test(p&&p.kf)?p.kf:'k_none'});
const profile=(c,p)=>{const d=disgOf(c.acct);if(d&&d.bot)return{id:c.id,name:d.bot.name,acct:false,staff:'',bot:true,...lookFields(d.bot.look),pt:''};return profile0(c,p)};
const profile0=(c,p)=>({id:c.id,name:c.acct?c.acct.name:sName(p&&p.name),acct:!!c.acct,staff:shownStaff(c.acct),skin:/^#[0-9a-f]{6}$/i.test(p&&p.skin)?p.skin:'#4f8cff',rain:!!(p&&p.rain),hat:/^h_[a-z]{2,12}$/.test(p&&p.hat)?p.hat:'h_none',
  pat:/^[a-z]{2,10}$/.test(p&&p.pat)?p.pat:'',tr:/^t_[a-z]{2,12}$/.test(p&&p.tr)?p.tr:'t_none',kf:/^k_[a-z]{2,12}$/.test(p&&p.kf)?p.kf:'k_none',
  pt:c.party?sha('pt:'+c.party).slice(0,8):''});
const pub=r=>({id:r.id,kind:r.kind,name:r.name,max:r.max,priv:false,count:r.members.size});
const open=r=>!r.priv&&!r.locked&&r.members.size<r.max;
const stripPort=ip=>{ip=String(ip||'').trim();let m=/^\[([^\]]+)\](?::\d+)?$/.exec(ip);if(m)return m[1];m=/^(\d{1,3}(?:\.\d{1,3}){3}):\d+$/.exec(ip);if(m)return m[1];return ip.replace(/^::ffff:/,'')};
const clientIp=req=>{const f=TRUST&&req.headers['x-forwarded-for'];return stripPort(f?String(f).split(',')[0]:req.socket.remoteAddress)};
const today=()=>new Date().toISOString().slice(0,10);
const tokLog=new Map(),loginFails=new Map(),probes=new Map();
function staffAlert(text){for(const x of online.values())if(x.acct&&isStaffAcct(x.acct))x.send({t:'nt',kind:'info',text})}
function staffProbe(c,what){const k=c.acct?'a:'+c.acct.key:'c:'+c.id,now=Date.now(),l=(probes.get(k)||[]).filter(t=>now-t<600000);l.push(now);probes.set(k,l);
  const prev=curActor;curActor='security';audit('blocked staff command',c.acct?c.acct.name:'guest '+c.id,String(what).slice(0,40)+' from '+c.ip);curActor=prev;
  if(l.length===3)staffAlert((c.acct?c.acct.name:'A guest')+' is trying to use admin tools.');
  if(l.length>=5){c.send({t:'kicked',reason:'Disconnected.'});c.kill(1008,'staff probe')}}function tokenOk(ip){const now=Date.now(),l=(tokLog.get(ip)||[]).filter(t=>now-t<60000);if(l.length>=300){tokLog.set(ip,l);return false}l.push(now);tokLog.set(ip,l);return true}
setInterval(()=>{const now=Date.now();for(const M of [authLog,tokLog])for(const [k,l] of M)if(!l.length||now-l[l.length-1]>60000)M.delete(k);for(const [k,v] of loginFails)if(v.until<now&&!v.n)loginFails.delete(k);for(const [k,l] of probes)if(!l.length||now-l[l.length-1]>600000)probes.delete(k)},300000).unref();
function authOk(ip){const now=Date.now(),l=(authLog.get(ip)||[]).filter(t=>now-t<60000);if(l.length>=LIM.authPerMin){authLog.set(ip,l);return false}l.push(now);authLog.set(ip,l);return true}
const pwHash=(p,salt)=>new Promise((res,rej)=>crypto.scrypt(p,salt,32,{N:16384,r:8,p:1,maxmem:64*1024*1024},(e,k)=>e?rej(e):res(k)));
const sha=t=>crypto.createHash('sha256').update(t).digest('hex');
const EMAIL_RE=/^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;
const maskEmail=e=>{if(!e)return'';const[u,d]=e.split('@');return u[0]+'***@'+d};
const mkCode=()=>String(crypto.randomInt(0,1000000)).padStart(6,'0');
function newRefCode(){const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let c;do{c='';for(let i=0;i<6;i++)c+=A[crypto.randomInt(A.length)]}while(db.refcodes&&db.refcodes[c]);return c}
const hCode=(c,salt)=>sha(c+':'+salt);
const timingEq=(a,b)=>{a=Buffer.from(String(a));b=Buffer.from(String(b));return a.length===b.length&&crypto.timingSafeEqual(a,b)};
const userView=a=>({disg:disgOf(a)||null,rew:rewView(a),ban:a.ban>Date.now()?a.ban:0,banInfo:banView(a),name:a.name,coins:a.coins,xp:a.xp,owned:a.owned,games:a.games||[],eq:a.eq,created:a.created,owner:a.key===OWNER_KEY&&OWNER_PW.length>=12,admin:(RANKS[staffOf(a)]||0)>=1,staff:staffOf(a),lvl:RANKS[staffOf(a)]||0,canGive:(RANKS[staffOf(a)]||0)>=1,canConfig:(RANKS[staffOf(a)]||0)>=2,email:maskEmail(a.email),emailVerified:!!a.emailVerified,mail:mailMode!=='off',title:a.title||'',titles:a.titles||[],refCode:(a.ref&&a.ref.code)||''});
const revokeTokens=a=>{for(const h in db.tokens)if(db.tokens[h].k===a.key)delete db.tokens[h]};
const kickAccount=(a,reason)=>{for(const oc of allOf(a.key)){oc.send({t:'kicked',reason});oc.kill(1000,'signed out')}};
function ledger(a,text){a.ledger.push({t:Date.now(),text});if(a.ledger.length>50)a.ledger.shift()}

function frame(op,payload){
  const len=payload.length;let h;
  if(len<126)h=Buffer.from([128|op,len]);
  else if(len<65536){h=Buffer.alloc(4);h[0]=128|op;h[1]=126;h.writeUInt16BE(len,2)}
  else{h=Buffer.alloc(10);h[0]=128|op;h[1]=127;h.writeUInt32BE(0,2);h.writeUInt32BE(len,6)}
  return Buffer.concat([h,payload]);
}
function parse(b){
  if(b.length<2)return null;
  const fin=!!(b[0]&128),op=b[0]&15,masked=!!(b[1]&128);let len=b[1]&127,off=2;
  if(len===126){if(b.length<4)return null;len=b.readUInt16BE(2);off=4}
  else if(len===127){if(b.length<10)return null;if(b.readUInt32BE(2))return{bad:1009};len=b.readUInt32BE(6);off=10}
  if(!masked)return{bad:1002};
  if(len>LIM.maxPayload)return{bad:1009};
  if(b.length<off+4+len)return null;
  const mask=b.subarray(off,off+4),data=Buffer.from(b.subarray(off+4,off+4+len));
  for(let i=0;i<len;i++)data[i]^=mask[i&3];
  return{fin,op,data,used:off+4+len};
}

class Conn{
  constructor(sock,ip){
    this.s=sock;this.ip=ip;this.id='p'+crypto.randomBytes(5).toString('hex');this.buf=Buffer.alloc(0);this.frag=null;this.alive=true;this.pong=true;
    this.room=null;this.p=null;this.acct=null;this.gch=new Set();this.tok=LIM.msgPerSec;this.ctok=LIM.chatBurst;this.last=Date.now();this.clast=Date.now();this.strikes=0;
    sock.on('data',d=>this.data(d));sock.on('close',()=>this.drop());sock.on('error',()=>this.drop());
  }
  send(o){if(this.alive)try{this.s.write(frame(1,Buffer.from(JSON.stringify(o))))}catch(e){}}
  kill(c,reason){if(!this.alive)return;try{const r=Buffer.from(String(reason||'').slice(0,100));const b=Buffer.alloc(2+r.length);b.writeUInt16BE(c||1000,0);r.copy(b,2);this.s.write(frame(8,b))}catch(e){}try{this.s.end()}catch(e){}this.drop()}
  drop(){if(!this.alive)return;this.alive=false;try{callLeave(this)}catch(e){}try{if(FX)FX.drop(this)}catch(e){}try{if(WILD)WILD.drop(this)}catch(e){}try{if(TD)TD.drop(this)}catch(e){}try{if(DG)DG.drop(this)}catch(e){}try{if(KT)KT.drop(this)}catch(e){}try{if(PZ)PZ.drop(this)}catch(e){}try{if(CY)CY.drop(this)}catch(e){}leaveRoom(this);partyLeave(this);unbind(this);conns.delete(this.id);perIp.set(this.ip,Math.max(0,(perIp.get(this.ip)||1)-1));ccuBump()}
  data(d){
    this.buf=Buffer.concat([this.buf,d]);
    for(;;){
      const f=parse(this.buf);if(!f)break;
      if(f.bad)return this.kill(f.bad,'protocol');
      this.buf=this.buf.subarray(f.used);
      if(f.op===8)return this.kill(1000);
      if(f.op===9){try{this.s.write(frame(10,f.data))}catch(e){}continue}
      if(f.op===10){this.pong=true;continue}
      if(f.op===2)return this.kill(1003,'text only');
      if(f.op===1||f.op===0){
        if(f.op===1){this.frag=f.fin?null:[f.data]}else{if(!this.frag)return this.kill(1002,'protocol');this.frag.push(f.data)}
        if(this.frag&&this.frag.reduce((a,x)=>a+x.length,0)>LIM.maxPayload)return this.kill(1009,'too large');
        if(f.fin){const whole=f.op===0?Buffer.concat(this.frag):f.data;this.frag=null;this.text(whole.toString('utf8'))}
      }
    }
    if(this.alive&&this.buf.length>LIM.maxPayload+16)this.kill(1009,'too large');
  }
  text(t){
    const now=Date.now();this.tok=Math.min(LIM.msgPerSec*2,this.tok+(now-this.last)/1000*LIM.msgPerSec);this.last=now;
    if(this.tok<1){if(++this.strikes>LIM.strikes)this.kill(1008,'slow down');return}
    this.tok--;let m;try{m=JSON.parse(t)}catch(e){return}
    if(!m||typeof m!=='object'||typeof m.t!=='string')return;
    Promise.resolve().then(()=>handle(this,m)).catch(e=>console.error('handler error:',String(m&&m.t).slice(0,30),e&&e.stack&&e.stack.split('\n').slice(0,3).join(' | ')));
  }
}

function broadcast(room,o,except){for(const c of room.members)if(c!==except)c.send(o)}
function leaveRoom(c){
  const r=c.room&&rooms.get(c.room);c.room=null;if(!r)return;
  r.members.delete(c);broadcast(r,{t:'leave',room:r.id,from:c.id});
  if(r.recs){recPush(r,c,'l',0);for(const R of r.recs.slice())if(R.sus===c.id||!r.members.size)recEnd(r,R)}
  if(r===eventRoom&&c.acct&&c.acct.key===r.ownerKey){for(const x of r.members)x.send({t:'user.eventend'});eventRoom=null}
  if(r.master===c){r.master=r.members.values().next().value||null;if(r.master)broadcast(r,{t:'master',room:r.id,id:r.master.id})}
  if(!r.members.size)rooms.delete(r.id);
  if(c.acct)presence(c.acct.key);
}
function enter(c,room,p,req){
  if(c.room)leaveRoom(c);
  if(room.locked){c.send({t:'deny',room:room.id,req,err:'That match has already started.'});return false}
  if(room.members.size>=room.max){c.send({t:'deny',room:room.id,req,err:'That room is full.'});return false}
  c.lastP=p;c.p=profile(c,p);
  const others=[...room.members].map(x=>x.p);
  room.members.add(c);c.room=room.id;if(!room.master)room.master=c;
  if(room.ownerKey&&c.acct&&c.acct.key===room.ownerKey&&room.master!==c){room.master=c;broadcast(room,{t:'master',room:room.id,id:c.id},c)}
  const meta=room.priv?{id:room.id,kind:room.kind,name:room.name,max:room.max,priv:true,code:room.code}:{id:room.id,kind:room.kind,name:room.name,max:room.max,priv:false};
  if(room.wseed!=null){meta.wseed=room.wseed;meta.srv=room.srv||'';meta.gm=room.gm||'s';meta.df=room.df||'n'}
  c.send({t:'roster',room:room.id,req,meta,players:others,master:room.master.id});
  broadcast(room,{t:'join',room:room.id,p:c.p},c);recPush(room,c,'j',pview(c));
  if(c.recWait){const w=c.recWait,f=db.ac.find(x=>x.id===w.id);if(f&&Date.now()<w.until)recStart(f,c);else c.recWait=null}
  if(c.acct)presence(c.acct.key);
  return true;
}

const twins=new Map();
const allOf=k=>{const out=[];const p=online.get(k);if(p)out.push(p);const t=twins.get(k);if(t)for(const x of t)if(x.alive&&x.acct&&x.acct.key===k&&x!==p)out.push(x);return out};
function unbind(c){const a=c.acct;if(!a)return;try{callLeave(c)}catch(e){}c.acct=null;const t=twins.get(a.key);if(t){t.delete(c);if(!t.size)twins.delete(a.key)}
  if(online.get(a.key)===c){online.delete(a.key);let next=null;if(t)for(const x of t)if(x.alive&&x.acct===a){next=x;break}if(next){t.delete(next);if(!t.size)twins.delete(a.key);online.set(a.key,next)}else{presence(a.key);ccuBump()}}}
function banLeft(ms){const m=Math.max(1,Math.ceil(ms/60000));if(m<60)return m+' minute'+(m===1?'':'s');const h=Math.floor(m/60),r=m%60;if(h<48)return h+'h'+(r?' '+r+'m':'');return Math.ceil(h/24)+' days'}
const BAN_CATS=['Cheating','Harassment','Inappropriate language','Scamming','Spam','Ban evasion','Other'],PERM=8.64e15;
const BANWORD_REASON="Your account has been flagged, and you have been device banned because you're account is suspected to be owned by a banned user. If you believe this is a mistake, you can submit an appeal.";
const BAN_DEFAULT='You have violated this sites rules, and have been banned. If you would like to appeal this ban, click the button below.';
const banView=a=>a.ban>Date.now()?{until:a.ban,perm:a.ban>=PERM,cat:a.banCat||'Other',reason:a.banReason||BAN_DEFAULT,appeal:a.appeal?{text:a.appeal.text,at:a.appeal.at,status:a.appeal.status,reply:a.appeal.reply||''}:null}:null;
const cleanDev=v=>typeof v==='string'?v.replace(/[^a-z0-9]/gi,'').slice(0,64):'';
function devSecret(){if(process.env.DEV_SECRET)return process.env.DEV_SECRET;if(!db.devSecret){db.devSecret=crypto.randomBytes(24).toString('hex');touch()}return db.devSecret}
const devMac=id=>crypto.createHmac('sha256',devSecret()).update(id).digest('hex').slice(0,20);
const devCk=v=>{const[id,mac]=String(v||'').split('.');return/^[a-f0-9]{24}$/.test(id||'')&&mac===devMac(id)?id:''};
function sigOf(c,m){const ids=[];for(const v of[cleanDev(m&&m.dev),cleanDev(m&&m.dev2),c.ck?'k'+c.ck:''])if(v&&v.length>=6&&!ids.includes(v))ids.push(v);
  const fp=typeof(m&&m.fp)==='string'?m.fp.replace(/[^a-f0-9]/gi,'').slice(0,32):'';const sg={ids,fp:fp.length>=12?fp:'',ip:c.ip||''};c.sig=sg;return sg}
const pushU=(arr,v,max)=>{const i=arr.indexOf(v);if(i>=0)arr.splice(i,1);arr.push(v);while(arr.length>max)arr.shift();return arr};
const listOf=(o,k)=>o[k]=Array.isArray(o[k])?o[k]:[];
function noteSig(a,sg){if(!a||!sg)return;
  a.devs=Array.isArray(a.devs)?a.devs:[];a.fps=Array.isArray(a.fps)?a.fps:[];a.ips=Array.isArray(a.ips)?a.ips:[];
  for(const id of sg.ids){pushU(a.devs,id,12);const l=listOf(db.devSeen,id);if(!l.includes(a.key)){l.push(a.key);if(l.length>25)l.shift()}}
  if(sg.fp){pushU(a.fps,sg.fp,6);const l=listOf(db.fpSeen,sg.fp);const e=l.find(x=>x.k===a.key&&x.ip===sg.ip);if(e)e.at=Date.now();else{l.push({k:a.key,ip:sg.ip,at:Date.now()});if(l.length>60)l.shift()}}
  if(sg.ip){pushU(a.ips,sg.ip,6);const l=listOf(db.ipSeen,sg.ip);if(!l.includes(a.key)){l.push(a.key);if(l.length>12)l.shift()}}
  touch()}
const devBlocked=id=>{const v=db.devBan[id];return v===true||(typeof v==='number'&&v>Date.now())};
const bannedAcct=k=>{const b=db.accounts[k];return b&&b.ban>Date.now()&&!isStaffAcct(b)?b:null};
function evade(sg){if(!sg)return null;for(const id of sg.ids)if(devBlocked(id))return{kind:'device'};return null}
function linksOf(a){const out=new Map(),add=(k,how)=>{if(k!==a.key&&!out.has(k)&&db.accounts[k])out.set(k,how)};
  for(const id of new Set([...(a.devs||[]),a.dev].filter(Boolean)))for(const k of[...(db.devSeen[id]||[]),...(db.devices[id]||[])])add(k,'device');
  const now=Date.now();return[...out].slice(0,40).map(([k,how])=>{const b=db.accounts[k];return{name:b.name,how,ban:b.ban>now,staff:!!staffOf(b),created:b.created||0}})}
function applyBan(a,until,cat,reason){a.ban=until>Date.now()?until:0;
  if(a.ban){a.banCat=BAN_CATS.includes(cat)?cat:(a.banCat&&cat==null?a.banCat:'Other');if(reason!=null)a.banReason=clean(reason,300)||BAN_DEFAULT;else if(!a.banReason)a.banReason=BAN_DEFAULT}
  else{a.banCat='';a.banReason='';if(a.appeal&&a.appeal.status==='open')a.appeal.status='lifted'}
  touch();for(const c of allOf(a.key)){if(a.ban&&c.sig)noteSig(a,c.sig);if(a.ban&&c.room)leaveRoom(c);if(a.ban&&c.party)partyLeave(c);c.send({t:'user.ban',ban:a.ban,info:banView(a)})}}
function appealMsg(c,m){const a=c.acct,reply=(ok,err)=>c.send({t:'appeal.res',req:m.req,ok,err,info:a?banView(a):null});
  if(!a||!(a.ban>Date.now()))return reply(false,'You are not banned.');
  const text=clean(m.text,800);if(text.length<5)return reply(false,'Write a little more about why the ban should be lifted.');
  if(a.appeal&&a.appeal.status==='open')return reply(false,'Your appeal is waiting for a staff member.');
  if(a.appeal&&Date.now()-a.appeal.at<864e5)return reply(false,'You can appeal again 24 hours after your last appeal.');
  a.appeal={text,at:Date.now(),status:'open',reply:'',cat:a.banCat,reason:a.banReason};audit('appeal',a.name,text.slice(0,80));touch();
  for(const x of conns.values())if(staffLevel(x))x.send({t:'notice',text:a.name+' sent a ban appeal. See Admin > Appeals.'});reply(true)}
const CLIPS=path.join(DATA,'clips');try{fs.mkdirSync(CLIPS,{recursive:true})}catch(e){}
db.ac=[];
const clipTickets=new Map(),clipMem=new Map(),acLast=new Map(),acSusp=new Map();
function acReport(c,why,detail,force){return null;
  if(!c||!c.alive)return null;const now=Date.now(),who=c.acct?c.acct.key:'ip:'+c.ip;if(c.acct&&staffOf(c.acct)&&!force)return null;
  if(!Array.isArray(db.ac))db.ac=[];let f=db.ac.find(x=>x.who===who&&x.open&&now-x.ts<600e3);
  if(f){f.n++;const w=clean(why,40);if(!f.whys)f.whys=[f.why];if(!f.whys.includes(w)){f.whys.push(w);f.why=f.whys.join(', ')}if(f.detail.length<20)f.detail.push(clean(detail,160));touch();if(!force)return f}
  else{f={id:crypto.randomBytes(5).toString('hex'),ts:now,who,name:c.acct?c.acct.name:(c.p&&c.p.name)||'guest',acct:!!c.acct,why:clean(why,40),detail:[clean(detail,160)],n:1,room:c.room&&rooms.get(c.room)?rooms.get(c.room).name:'',clip:null,open:true};
    db.ac.push(f);if(db.ac.length>200)db.ac.splice(0,db.ac.length-200);touch()}
  if(force||now-(acLast.get(who)||0)>600e3){acLast.set(who,now);recStart(f,c)}
  for(const x of conns.values())if(staffLevel(x))x.send({t:'ac.new',id:f.id,name:f.name,why:f.why});
  return f}
const REC_MS=30e3,REC_MAX=5e6;
const HOST_ONLY=new Set(['sn','go','round','bs','fin2','hend','pend','burn','pgo','botify','e.go','clock','mode']);
const pview=x=>x.p?{name:x.p.name,acct:x.p.acct,staff:x.p.staff,skin:x.p.skin,rain:x.p.rain,hat:x.p.hat,pat:x.p.pat,tr:x.p.tr,kf:x.p.kf}:{name:'Player'};
function recStart(f,c){const now=Date.now(),r=c.room&&rooms.get(c.room);
  if(!r){f.rec='waiting for a game';c.recWait={id:f.id,until:now+600e3};touch();return}
  if((r.recs||[]).some(R=>R.sus===c.id))return;c.recWait=null;
  const R={id:f.id,sus:c.id,susName:f.name,t0:now,kind:r.kind,room:r.name,players:{},init:Object.assign({},r.lastRpc||{}),master:r.master?r.master.id:null,ev:[],size:0,lastBig:{}};
  for(const x of r.members)R.players[x.id]=pview(x);
  (r.recs||(r.recs=[])).push(R);R.timer=setTimeout(()=>recEnd(r,R),REC_MS);f.rec='recording';touch()}
function recPush(r,c,type,payload,big){if(!r.recs||!r.recs.length)return;const now=Date.now();
  for(const R of r.recs){if(R.size>REC_MAX)continue;
    if(big){const k=c.id+type;if(now-(R.lastBig[k]||0)<90)continue;R.lastBig[k]=now}
    const e=[now-R.t0,c.id,type,payload];R.ev.push(e);R.size+=big||60}}
function recEnd(r,R){clearTimeout(R.timer);if(r.recs){r.recs=r.recs.filter(x=>x!==R)}const f=db.ac.find(x=>x.id===R.id);if(!f)return;
  const data={v:1,kind:R.kind,room:R.room,t0:R.t0,secs:(Date.now()-R.t0)/1000,sus:R.sus,susName:R.susName,master:R.master,players:R.players,init:R.init,ev:R.ev};
  zlib.gzip(Buffer.from(JSON.stringify(data)),(e,buf)=>{if(e){f.rec='failed';touch();return}
    f.clip=f.id+'.json.gz';f.rec='ok';f.secs=data.secs;f.bytes=buf.length;f.kind=R.kind;clipMem.set(f.clip,buf);fs.writeFile(path.join(CLIPS,f.clip),buf,()=>{});
    const withClip=db.ac.filter(x=>x.clip);while(withClip.length>30){const o=withClip.shift();fs.unlink(path.join(CLIPS,o.clip),()=>{});clipMem.delete(o.clip);o.clip=null;o.rec='deleted (old)'}
    while(clipMem.size>12)clipMem.delete(clipMem.keys().next().value);touch();
    for(const x of conns.values())if(staffLevel(x))x.send({t:'ac.new',id:f.id,name:f.name,why:f.why,ready:true})})}
const SP_DAY=20000;
function spawnMsg(c,m){const now=Date.now(),a=c.acct;if(!a)return;const r=c.room&&rooms.get(c.room);if(!r||r.kind!=='hub')return;
  const S=c.spItems||(c.spItems=new Map());for(const[id,it]of S)if(now-it.at>35e3)S.delete(id);
  const val=g=>(g?15:3)*((c.gold||0)>now?5:1);
  if(m.t==='spawn.req'){const hold=m.mode==='hold';
    if(hold?!(c.spawnFx&&c.spawnFx.until>now):!((c.rainFx||0)>now))return;
    const W=c.spW||(c.spW=[]);while(W.length&&now-W[0]>1000)W.shift();if(W.length>=(hold?12:3))return;W.push(now);
    const x=num(m.x,0,2400),y=num(m.y,-100,1800),w=num(m.w||0,0,2400),out=[];
    for(let i=0;i<(hold?2:5)&&S.size<400;i++){const gift=hold?(c.spawnFx.v==='both'?Math.random()<.5:c.spawnFx.v==='gift'):Math.random()<.4;
      const id=(c.spN=(c.spN||0)+1),it={at:now,gift,v:val(gift),x:hold?x+(Math.random()-.5)*34:x+Math.random()*w,y:hold?y+(Math.random()-.5)*34:y};S.set(id,it);out.push([id,Math.round(it.x),Math.round(it.y),gift?1:0])}
    if(out.length)c.send({t:'spawn.items',mode:hold?'hold':'rain',items:out});return}
  if(m.t==='spawn.take'){const ids=Array.isArray(m.ids)?m.ids.slice(0,60):[];let sum=0;for(const id of ids){const it=S.get(+id);if(it){sum+=it.v;S.delete(+id)}}
    if(!sum)return;const rw=rewOf(a);rw.by.spawn=(rw.by.spawn|0);if(rw.by.spawn>=SP_DAY)return c.send({t:'notice',text:'That is all the coins spawned items can give today.'});
    sum=Math.min(sum,SP_DAY-rw.by.spawn);rw.by.spawn+=sum;addCoins(a,sum);walletPush(c,a);return}
}
function acMsg(c,m){const now=Date.now();
  if(m.t==='ac.self'){
    const why=clean(m.why,40)||'client',k='self:'+(c.acct?c.acct.key:'ip:'+c.ip)+':'+why;if(now-(acSusp.get(k)||0)<120e3)return;acSusp.set(k,now);acReport(c,why,clean(m.detail,160));return}
  if(m.t==='ac.suspect'){
    const tc=conns.get(String(m.target||''));if(!tc||tc===c||!c.room||tc.room!==c.room)return;
    if(tc.fxAt&&now-tc.fxAt<36e5)return;
    const k=c.id+'>'+tc.id;if(now-(acSusp.get(k)||0)<600e3)return;acSusp.set(k,now);acReport(tc,clean(m.why,40)||'gameplay','seen by '+((c.p&&c.p.name)||'a player')+': '+clean(m.detail,120));return}
}
function clipServe(res,ticket){const t=clipTickets.get(ticket);if(!t||t.exp<Date.now()){res.writeHead(403);return res.end('expired')}
  const send=b=>{res.writeHead(200,{'Content-Type':'application/json','Content-Encoding':'gzip','Content-Length':b.length,'Cache-Control':'private, no-store','Access-Control-Allow-Origin':'*'});res.end(b)};
  const b=clipMem.get(t.file);if(b)return send(b);fs.readFile(path.join(CLIPS,t.file),(e,d)=>{if(e){res.writeHead(404);return res.end('gone')}send(d)})}
const isStaffAcct=a=>(RANKS[staffOf(a)]||0)>=1;
const maintOn=()=>!!(db.site&&db.site.maint);
let ccuT=0,ccuLast=-1,ccuLastC=-1;
function ccuNow(){return{n:online.size,c:conns.size}}
function ccuBump(){if(ccuT)return;ccuT=setTimeout(()=>{ccuT=0;const {n,c}=ccuNow();if(n===ccuLast&&c===ccuLastC)return;ccuLast=n;ccuLastC=c;const o={t:'site.ccu',n,c};for(const x of conns.values())x.send(o)},400)}
function bind(c,a,req,token){
  unbind(c);const old=online.get(a.key);
  if(old&&old!==c&&old.alive){let t=twins.get(a.key);if(!t){t=new Set();twins.set(a.key,t)}t.add(old);for(const x of allOf(a.key))x.send({t:'nt',kind:'info',text:'Your account was just signed in on another device.'})}
  c.acct=a;online.set(a.key,c);a.seen=Date.now();
  const o={t:'auth.ok',req,user:userView(a),friends:friendList(a),ledger:a.ledger.slice(-20)};if(token)o.token=token;
  c.send(o);presence(a.key);ccuBump();try{gcSendList(c);callsFor(c);if(FX)FX.onAuth(c)}catch(e){}
}
function newToken(a){const t=crypto.randomBytes(32).toString('hex');db.tokens[sha(t)]={k:a.key,exp:Date.now()+LIM.tokenDays*864e5};
  const now=Date.now();for(const h in db.tokens)if(db.tokens[h].exp<now)delete db.tokens[h];touch();return t}
function signGate(c,m,a,fail){const sg=sigOf(c,m);
  if(!isStaffAcct(a)){if((a.dev&&devBlocked(a.dev))||sg.ids.some(devBlocked)){fail('This device is blocked from Excalibur.');return true}
  }
  noteSig(a,sg);return false}
async function authMsg(c,m){
  const fail=e=>c.send({t:'auth.err',req:m.req,err:e});
  if(m.t==='auth.logout'){const a=c.acct;if(a){for(const h in db.tokens)if(db.tokens[h].k===a.key&&m.token&&h===sha(String(m.token)))delete db.tokens[h];touch()}unbind(c);return c.send({t:'auth.out'})}
  if(m.t==='auth.token'){
    if(!tokenOk(c.ip))return fail('Too many attempts. Wait a minute.');
    const r=db.tokens[sha(String(m.token||''))];if(!r||r.exp<Date.now())return fail('Please sign in again.');
    const a=db.accounts[r.k];if(!a)return fail('Please sign in again.');
    if(signGate(c,m,a,fail))return;
    if(maintOn()&&!isStaffAcct(a))return fail('MAINT');
    return bind(c,a,m.req,null);
  }
  const u=String(m.u||'').trim(),p=String(m.p||'');
  if(!authOk(c.ip))return fail('Too many attempts. Wait a minute.');
  if(m.t==='auth.register'){
    if(!validName(u))return fail('Usernames are 3 to 16 letters, numbers or underscores.');
    if(/^(verity|ai|__proto__|constructor|prototype)$/i.test(u))return fail('That username is taken.');
    if(p.length<8||p.length>72)return fail('Passwords need 8 to 72 characters.');
    if(db.accounts[key(u)])return fail('That username is taken.');
    if(Object.keys(db.accounts).length>=LIM.accounts)return fail('Sign ups are closed right now.');
    if(maintOn())return fail('MAINT');
    const sg=sigOf(c,m);if(!sg.ids.length)return fail('Reload the page and try again.');const dev=sg.ids[0];
    if(evade(sg))return fail('This device is blocked from Excalibur.');
    {const ld=cleanDev(m.dev);if(ld){const prior=(db.devices[ld]||[]).filter(k=>db.accounts[k]);if(prior.length>=1+(db.devGrant[ld]|0))return fail('DEVICE_LIMIT')}}
    const salt=crypto.randomBytes(16),hash=await pwHash(p,salt);
    if(db.accounts[key(u)])return fail('That username is taken.');
    const a={name:u,key:key(u),salt:salt.toString('hex'),hash:hash.toString('hex'),created:Date.now(),coins:100,xp:0,owned:cosList(null),eq:eqObj(null),
      friends:{},ledger:[],gift:{d:'',n:0},lastSync:Date.now(),fails:0,lock:0,muted:0,email:'',emailVerified:false,ban:0,
      titles:[],title:'',chest:{day:'',taps:0,rarity:0,done:false},ref:{code:newRefCode(),by:'',n:0},dev,fbAt:0,liked:[],streak:{day:'',n:0},quests:{day:'',prog:{},claimed:{}}};
    db.refcodes[a.ref.code]=a.key;
    for(const id of sg.ids){const l=listOf(db.devices,id);if(!l.includes(a.key))l.push(a.key)}noteSig(a,sg);
    const rc=typeof m.ref==='string'?m.ref.trim().toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,10):'';
    if(rc&&db.refcodes[rc]){const inviter=db.accounts[db.refcodes[rc]];
      if(inviter&&inviter.key!==a.key){
        addCoins(a,1000,'Joined with '+inviter.name+'\'s invite');addCoins(inviter,1000,'Invited '+a.name);
        a.ref.by=inviter.key;inviter.ref.n=(inviter.ref.n|0)+1;
        a.friends[inviter.key]='friend';inviter.friends[a.key]='friend';
        const oc=online.get(inviter.key);if(oc){walletPush(oc,inviter);oc.send({t:'nt',kind:'gift',text:a.name+' joined with your invite code! +1000 coins, and you are now friends.'})}
      }}
    {const lname=u.toLowerCase(),Sx=db.site||{};
      const bw=(Array.isArray(Sx.banWords)?Sx.banWords:[]).find(w=>w&&lname.includes(String(w).toLowerCase()));
      const fw=(Array.isArray(Sx.flagWords)?Sx.flagWords:[]).find(w=>w&&lname.includes(String(w).toLowerCase()));
      if(bw){applyBan(a,PERM,'Ban evasion',Sx.banWordReason||BANWORD_REASON);for(const id of sg.ids)db.devBan[id]=true;audit('auto device-ban (name match)',a.name,bw)}
      else if(fw){a.flagged={why:'Username contains "'+fw+'" — suspected alt of a banned user.',at:Date.now()};audit('auto-flag (name match)',a.name,fw)}}
    db.accounts[a.key]=a;touch();return bind(c,a,m.req,newToken(a));
  }
  if(m.t==='auth.login'){
    const a=u.includes('@')?db.accounts[emailIndex.get(key(u))]:db.accounts[key(u)];if(!a)return fail('Wrong username or password.');
    const lk=a.key+'|'+c.ip,lf=loginFails.get(lk)||{n:0,until:0};if(lf.until>Date.now())return fail('Too many wrong passwords. Try again in a few minutes.');
    if(typeof a.salt!=='string'||typeof a.hash!=='string')return fail('Wrong username or password.');
    const h=await pwHash(p,Buffer.from(a.salt,'hex')),good=crypto.timingSafeEqual(h,Buffer.from(a.hash,'hex'));
    if(!good){lf.n++;lf.at=Date.now();if(lf.n>=5){lf.until=Date.now()+15*60000;lf.n=0}loginFails.set(lk,lf);
      if(isStaffAcct(a)){const prev=curActor;curActor='security';audit('wrong password on staff account',a.name,'from '+c.ip+(lf.until>Date.now()?' (locked 15 min for that address)':''));curActor=prev;staffAlert('Someone typed a wrong password for the staff account '+a.name+'.')}
      return fail('Wrong username or password.')}
    loginFails.delete(lk);
    if(signGate(c,m,a,fail))return;
    if(maintOn()&&!isStaffAcct(a))return fail('MAINT');
    if(c.sig&&c.sig.ids[0]&&!a.dev)a.dev=c.sig.ids[0];
    a.fails=0;return bind(c,a,m.req,newToken(a));
  }
}
function walletSync(c,m){
  const a=c.acct;if(!a)return;const e=eqObj(m.eq);for(const k in e)if(!a.owned.includes(e[k])){if(m.eq&&m.eq[k]===e[k])acFlag(c,'economy','tried to wear '+e[k]+' without owning it');e[k]=a.eq[k]}a.eq=e;a.lastSync=Date.now();touch();
}
const ECON={play:{max:2,gap:25e3},match:{max:600,gap:20e3},pk:{max:1200,gap:25e3},chess:{max:50,gap:45e3},gem:{max:15,gap:400,day:800},adv:{max:300,gap:0},quest:{max:200,gap:2e3,cnt:3}};
const EARN_DAY=6000,STREAK=[50,75,100,150,200,250,400],lvOf=x=>Math.floor(Math.sqrt(x/40))+1;
const dayStr=t=>{const d=new Date(t||Date.now());return d.getUTCFullYear()+'-'+(d.getUTCMonth()+1)+'-'+d.getUTCDate()};
function rewOf(a){if(!a.rew||typeof a.rew!=='object')a.rew={};const r=a.rew;if(r.day!==today()){r.day=today();r.earned=0;r.by={};r.quests=0}r.by=r.by||{};r.lv=r.lv|0;r.advs=Array.isArray(r.advs)?r.advs:[];r.streak=r.streak||{last:'',n:0};r.poker=r.poker||{d:'',p:0};return r}
const rewView=a=>{const r=rewOf(a),d=dayStr(),y=dayStr(Date.now()-864e5);return{lv:r.lv,quests:r.quests,daily:r.streak.last!==d,sn:r.streak.last===d||r.streak.last===y?r.streak.n:0,advs:r.advs,earned:r.earned|0,cap:EARN_DAY}};
function walletPush(c,a,extra){c.send({t:'wallet.set',coins:a.coins,xp:a.xp,owned:a.owned,games:a.games||[],rew:rewView(a),...extra})}
function addCoins(a,n,note){a.coins=Math.max(0,Math.min(1e9,a.coins+n));if(n>0)a.xp=Math.min(1e7,(a.xp||0)+n);if(note)ledger(a,note);touch()}
function acFlag(c,why,detail){try{acReport(c,why,detail)}catch(e){console.log('acFlag',e)}}
const SLOT=[['🍒',5,30],['🍋',8,26],['🔔',12,20],['⭐',20,14],['7️⃣',50,7],['💎',100,3]],SLOTP=SLOT.flatMap(([x,,w])=>Array(w).fill(x));
const RED=[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36],ROUT={red:[n=>RED.includes(n),1],black:[n=>n>0&&!RED.includes(n),1],even:[n=>n>0&&n%2===0,1],odd:[n=>n%2===1,1],low:[n=>n>=1&&n<=18,1],high:[n=>n>=19,1],d1:[n=>n>=1&&n<=12,2],d2:[n=>n>=13&&n<=24,2],d3:[n=>n>=25,2]};
const rnd=n=>crypto.randomInt(n);
const PLINKO={low:[10,3,1.6,1.4,1.1,1,.5,1,1.1,1.4,1.6,3,10],mid:[33,11,4,2,1.1,.6,.3,.6,1.1,2,4,11,33],high:[170,24,8.1,2,.7,.2,.2,.2,.7,2,8.1,24,170]};
const minesMul=(k,n)=>{let x=.97;for(let j=0;j<k;j++)x*=(25-j)/(25-n-j);return Math.floor(x*100)/100};
const mkDeck=()=>{const d=[];for(let s=0;s<4;s++)for(let r=2;r<=14;r++)d.push({r,s});for(let i=d.length-1;i>0;i--){const j=rnd(i+1);[d[i],d[j]]=[d[j],d[i]]}return d};
const bjv=h=>{let t=0,x=0;for(const q of h){if(q.r===14){x++;t+=11}else t+=Math.min(10,q.r)}while(t>21&&x){t-=10;x--}return t};
function econMsg(c,m){
  const a=c.acct,reply=(ok,err,extra)=>c.send({t:'econ.res',req:m.req,ok,err,...extra});
  if(!a)return reply(false,'Sign in first.');
  if(m.jack&&!staffOf(a)&&!((c.jack||0)>Date.now()))acFlag(c,'economy','asked the casino for a jackpot staff did not give');
  const r=rewOf(a),now=Date.now(),staff=staffOf(a),jack=(c.jack||0)>now||(!!m.jack&&!!staff);
  const ok=(extra)=>reply(true,null,{coins:a.coins,xp:a.xp,owned:a.owned,games:a.games||(a.games=[]),rew:rewView(a),...extra});
  switch(m.t){
    case'econ.earn':{const why=String(m.why),R=ECON[why];if(!R)return reply(false,'Unknown reward.');
      let n=Math.floor(+m.n);const cap=why==='gem'&&(staff||(c.gold||0)>now)?R.max*5:R.max;
      if(!(n>0))return reply(false,'Nothing to add.');
      if(n>cap){acFlag(c,'economy','asked for '+n+' coins from "'+why+'" (most is '+cap+')');n=cap}
      const last=(c.earnT||(c.earnT={}))[why]||0;if(now-last<R.gap){if(now-last<R.gap/3)acFlag(c,'economy','"'+why+'" rewards claimed too fast');return reply(false,'Too soon.')}
      if(R.cnt&&(r.quests|0)>=R.cnt)return reply(false,'All of today\'s quest rewards are claimed.');
      if(why==='adv'){const id=String(m.ref||'').slice(0,24);if(!id||r.advs.includes(id))return reply(false,'Already claimed.');r.advs.push(id);if(r.advs.length>80)r.advs.shift()}
      if(R.day){r.by[why]=(r.by[why]|0)+n;if(r.by[why]>R.day)return reply(false,'Daily limit reached for this reward.')}
      if((r.earned|0)+n>EARN_DAY){n=Math.max(0,EARN_DAY-(r.earned|0));if(!n)return reply(false,'You have earned the most coins from games for today. More tomorrow!')}
      c.earnT[why]=now;r.earned=(r.earned|0)+n;if(why==='quest'){r.quests=(r.quests|0)+1;if(r.quests===3)addCoins(a,150,'All quests bonus')}
      addCoins(a,n);return ok({n})}
    case'econ.daily':{const y=dayStr(now-864e5),d=dayStr(now);if(r.streak.last===d)return reply(false,'Already claimed today.');
      const n=r.streak.last===y?r.streak.n+1:1,amt=STREAK[(n-1)%7];r.streak={last:d,n};addCoins(a,amt,'Daily reward (day '+n+')');return ok({n:amt,day:n})}
    case'econ.level':{const L=Math.floor(+m.L);if(L%5||L>lvOf(a.xp)||L<=r.lv||L!==r.lv-(r.lv%5)+5)return reply(false,'Not yet.');r.lv=L;addCoins(a,100*L,'Level '+L+' reward');return ok({n:100*L})}
    case'econ.game':{
      const g=library().games.find(x=>x.id===String(m.id));if(!g)return reply(false,'That game is not in the store.');
      if(!a.games)a.games=[];if(!(g.price>0))return reply(false,'That game is free.');if(a.games.includes(g.id))return reply(false,'You already own it.');
      if(a.coins<g.price)return reply(false,'Not enough coins. It costs '+g.price.toLocaleString('en-US')+'.');
      addCoins(a,-g.price,'Bought '+g.name);a.games.push(g.id);touch();return ok({id:g.id})}
    case'econ.ticket':{
      const g=library().games.find(x=>x.id===String(m.id));if(!g)return reply(false,'That game is not in the library.');
      if(g.price>0&&!staff&&!(a.games||[]).includes(g.id))return reply(false,'Buy this game in the Store first.');
      return ok({ticket:mkTicket(g.id)})}
    case'econ.spend':{const n=Math.floor(+m.n);if(!(n>0&&n<=1e7))return reply(false,'Bad amount.');if(a.coins<n)return reply(false,'Not enough coins.');addCoins(a,-n);return ok({})}
    case'econ.eventwin':{
      if(a.key!==OWNER_KEY||!eventRoom||c.room!==eventRoom.id)return reply(false,'Not allowed.');const w=[...eventRoom.members].find(x=>x.id===m.pid);
      if(!w||!w.acct||w.acct.ewin===eventRoom.id)return reply(false,'No account to pay.');w.acct.ewin=eventRoom.id;addCoins(w.acct,1500,'Won the Wheel of Fortune');walletPush(w,w.acct);return reply(true)}
    case'casino.slots':{const bet=Math.floor(+m.bet);if(![10,50,100,500].includes(bet))return reply(false,'Bad bet.');if(a.coins<bet)return reply(false,'Not enough coins');
      const res=jack?['💎','💎','💎']:[0,1,2].map(()=>SLOTP[rnd(SLOTP.length)]);let mul=0;if(res[0]===res[1]&&res[1]===res[2])mul=SLOT.find(x=>x[0]===res[0])[1];else if(res.filter(x=>x==='🍒').length===2)mul=2;
      addCoins(a,-bet);if(mul)addCoins(a,bet*mul);return ok({res,mul,win:bet*mul})}
    case'casino.flip':{const bet=Math.floor(+m.bet);if(!(bet>0&&bet<=5000))return reply(false,'Bad bet.');if(a.coins<bet)return reply(false,'Not enough coins');
      const out=rnd(2)?'Heads':'Tails',win=out===m.pick;addCoins(a,win?bet:-bet);return ok({out,win})}
    case'casino.roulette':{const bets=Array.isArray(m.bets)?m.bets.slice(0,60):[];let tot=0;for(const b of bets){b.a=Math.floor(+b.a);if(!(b.a>0)||!(typeof b.k==='number'?b.k>=0&&b.k<=36&&Number.isInteger(b.k):ROUT[b.k]))return reply(false,'Bad bet.');tot+=b.a}
      if(!tot||tot>10000)return reply(false,'Bad bet.');if(a.coins<tot)return reply(false,'Not enough coins');
      const payOf=n=>bets.reduce((s,b)=>s+(typeof b.k==='number'?(b.k===n?b.a*36:0):(ROUT[b.k][0](n)?b.a*(ROUT[b.k][1]+1):0)),0);
      let num=rnd(37);if(jack){let bp=-1;for(let n=0;n<37;n++){const p=payOf(n);if(p>bp){bp=p;num=n}}}
      const pay=payOf(num);addCoins(a,pay-tot);return ok({num,pay,total:tot})}
    case'casino.bj':{const B=c.bj||(c.bj={phase:'bet'}),act=String(m.act);
      const view=(extra)=>({phase:B.phase,ph:B.ph,dh:B.phase==='play'?[B.dh[0]]:B.dh,dhn:B.dh?B.dh.length:0,bet:B.bet,...extra});
      const end=(mul,txt)=>{B.phase='done';if(mul)addCoins(a,Math.floor(B.bet*mul));return ok(view({mul,txt}))};
      const stand=()=>{while(bjv(B.dh)<17)B.dh.push(B.deck.pop());const p=bjv(B.ph),d=bjv(B.dh);return d>21?end(2,'Dealer busts. You win '+B.bet+' coins.'):p>d?end(2,'You win '+B.bet+' coins.'):p===d?end(1,'Push. Your bet is returned.'):end(0,'Dealer wins.')};
      if(act==='deal'){if(B.phase==='play')return reply(false,'Finish this hand first.');const bet=Math.floor(+m.bet);if(![10,50,100,500,1000].includes(bet))return reply(false,'Bad bet.');if(a.coins<bet)return reply(false,'Not enough coins');
        addCoins(a,-bet);B.bet=bet;B.deck=mkDeck();B.ph=[B.deck.pop(),B.deck.pop()];B.dh=[B.deck.pop(),B.deck.pop()];if(jack){B.ph=[{r:14,s:0},{r:13,s:0}];B.dh=[{r:9,s:1},{r:7,s:2}]}B.phase='play';
        if(bjv(B.ph)===21)return bjv(B.dh)===21?end(1,'Both have blackjack. Push.'):end(2.5,'Blackjack! You win '+Math.floor(B.bet*1.5)+' coins.');return ok(view())}
      if(B.phase!=='play')return reply(false,'Deal first.');
      if(act==='hit'){B.ph.push(B.deck.pop());if(bjv(B.ph)>21)return end(0,'Bust. Dealer wins.');return ok(view())}
      if(act==='stand')return stand();
      if(act==='double'){if(B.ph.length!==2||a.coins<B.bet)return reply(false,'You cannot double now.');addCoins(a,-B.bet);B.bet*=2;B.ph.push(B.deck.pop());if(bjv(B.ph)>21)return end(0,'Bust. Dealer wins.');return stand()}
      return reply(false,'Bad move.')}
    case'casino.crash':{const C=c.crash,lite=x=>c.send({t:'econ.res',req:m.req,ok:true,...x}),mAt=C0=>Math.floor(100*Math.exp(.08*(now-C0.t0)/1000))/100;
      if(m.act==='start'){const bet=Math.floor(+m.bet);if(![10,50,100,500].includes(bet))return reply(false,'Bad bet.');if(a.coins<bet)return reply(false,'Not enough coins');
        const u=rnd(1e6)/1e6;let cp=Math.max(1,Math.floor(99/(1-u))/100);if(cp>100)cp=100;if(jack)cp=100;addCoins(a,-bet);c.crash={bet,cp,t0:now};return ok({})}
      if(!C)return lite({none:true});
      const mm=mAt(C);
      if(mm>=C.cp){c.crash=null;return lite({crashed:true,cp:C.cp})}
      if(m.act==='tick')return lite({crashed:false,m:mm});
      if(m.act==='cash'){c.crash=null;const win=Math.floor(C.bet*mm);addCoins(a,win);return ok({won:true,m:mm,win,cp:C.cp})}
      return reply(false,'Bad move.')}
    case'casino.plinko':{const bet=Math.floor(+m.bet),risk=String(m.risk);if(![10,50,100,500].includes(bet)||!PLINKO[risk])return reply(false,'Bad bet.');if(a.coins<bet)return reply(false,'Not enough coins');
      let path=Array.from({length:12},()=>rnd(2));if(jack){const s=rnd(2);path=path.map(()=>s)}const bin=path.reduce((s,x)=>s+x,0),mul=PLINKO[risk][bin],win=Math.floor(bet*mul);
      addCoins(a,win-bet);return ok({path,bin,mul,win})}
    case'casino.mines':{const M=c.mines;
      if(m.act==='start'){const bet=Math.floor(+m.bet),n=Math.floor(+m.n);if(![10,50,100,500].includes(bet)||![1,3,5,10].includes(n))return reply(false,'Bad bet.');if(a.coins<bet)return reply(false,'Not enough coins');
        const cells=[...Array(25).keys()];for(let i=24;i>0;i--){const j=rnd(i+1);[cells[i],cells[j]]=[cells[j],cells[i]]}
        addCoins(a,-bet);c.mines={bet,n,mines:cells.slice(0,n),picks:[],jack};return ok({})}
      if(!M)return reply(false,'Start a round first.');
      const layout=()=>{if(M.jack){const free=[...Array(25).keys()].filter(i=>!M.picks.includes(i));M.mines=free.slice(0,M.n)}return M.mines};
      if(m.act==='pick'){const i=Math.floor(+m.i);if(!(i>=0&&i<25)||M.picks.includes(i))return reply(false,'Bad pick.');
        if(!M.jack&&M.mines.includes(i)){c.mines=null;return ok({boom:true,mines:M.mines})}
        M.picks.push(i);const mul=minesMul(M.picks.length,M.n);
        if(M.picks.length>=25-M.n){c.mines=null;const win=Math.floor(M.bet*mul);addCoins(a,win);return ok({boom:false,m:mul,done:true,win,mines:layout()})}
        return ok({boom:false,m:mul})}
      if(m.act==='cash'){if(!M.picks.length)return reply(false,'Open at least one tile first.');c.mines=null;const mul=minesMul(M.picks.length,M.n),win=Math.floor(M.bet*mul);addCoins(a,win);return ok({win,m:mul,mines:layout()})}
      return reply(false,'Bad move.')}
    case'casino.poker':{
      const P=r.poker.d===today()?r.poker:(r.poker={d:today(),p:0});
      if(m.act==='buyin'){const n=Math.floor(+m.n);if(!(n>0&&n<=5000))return reply(false,'Bad amount.');if(a.coins<n)return reply(false,'Not enough coins');addCoins(a,-n);c.pk={buy:n,at:now};return ok({})}
      if(m.act==='cashout'){const B=c.pk;if(!B)return reply(false,'Nothing to cash out.');let n=Math.max(0,Math.min(Math.floor(+m.n)||0,B.buy*4));const prof=n-B.buy;
        if(prof>0&&P.p+prof>2000){n=B.buy+Math.max(0,2000-P.p);acFlag(c,'economy','poker winnings over the daily cap')}P.p+=Math.max(0,n-B.buy);c.pk=null;addCoins(a,n);return ok({n})}
      return reply(false,'Bad move.')}
  }
}
function gift(c,m){
  const reply=(ok,err,extra)=>c.send({t:'gift.res',req:m.req,ok,err,...extra});
  const a=c.acct;if(!a)return reply(false,'Sign in to send gifts.');
  const to=db.accounts[key(m.to)];if(!to)return reply(false,'No player with that username.');
  if(to===a)return reply(false,'You cannot gift yourself.');
  const amt=int(m.amount,0,LIM.giftMax,0);if(amt<1)return reply(false,'Pick an amount from 1 to '+LIM.giftMax+'.');
  if(Date.now()-a.created<3*864e5&&!staffOf(a))return reply(false,'New accounts can send gifts after 3 days.');
  if(lvOf(a.xp||0)<5&&!staffOf(a))return reply(false,'You can send gifts from level 5.');
  if(a.coins<amt)return reply(false,'You do not have that many coins.');
  if(a.gift.d!==today())a.gift={d:today(),n:0};
  if(a.gift.n+amt>LIM.giftDay)return reply(false,'Daily gift limit reached ('+LIM.giftDay+' coins a day). You can still send '+Math.max(0,LIM.giftDay-a.gift.n)+'.');
  const nowT=Date.now();if(a.lastGift&&nowT-a.lastGift<2000)return reply(false,'Slow down a moment.');
  a.lastGift=nowT;a.coins-=amt;a.gift.n+=amt;to.coins+=amt;
  ledger(a,'Gifted '+amt+' coins to '+to.name);ledger(to,'Received '+amt+' coins from '+a.name);touch();
  reply(true,null,{balance:a.coins,left:LIM.giftDay-a.gift.n});walletPush(c,a);
  const oc=online.get(to.key);if(oc)oc.send({t:'gift.in',from:a.name,amount:amt,balance:to.coins});
}

function roomInfo(c){const r=c&&c.room&&rooms.get(c.room);return r?{id:r.id,kind:r.kind,name:r.name,count:r.members.size,max:r.max,priv:r.priv}:null}
function friendList(a){
  const out=[];for(const k in a.friends){const o=db.accounts[k];if(!o)continue;const c=online.get(k);const pa=c&&c.party&&parties.get(c.party);out.push({name:o.name,status:a.friends[k],online:!!c,room:a.friends[k]==='friend'?roomInfo(c):null,party:a.friends[k]==='friend'&&pa&&pa.open?pa.members.size:0,unread:dmUnread(a,o)})}
  return out;
}
const pend=new Map();
function pushFriends(k){const c=online.get(k);if(c&&c.acct)c.send({t:'friends',list:friendList(c.acct)})}
function presence(k){
  const a=db.accounts[k];if(!a)return;pushFriends(k);
  for(const f in a.friends)if(a.friends[f]==='friend'&&online.get(f)&&!pend.has(f))pend.set(f,setTimeout(()=>{pend.delete(f);pushFriends(f)},250));
}
function friendMsg(c,m){
  const a=c.acct,reply=(ok,err)=>c.send({t:'friend.res',req:m.req,ok,err});
  if(!a)return reply(false,'Sign in to use friends.');
  if(m.t==='friend.list'){pushFriends(a.key);return}
  const o=db.accounts[key(m.name)];if(!o)return reply(false,'No player with that username.');
  if(o===a)return reply(false,'That is you.');
  const st=a.friends[o.key];
  if(m.t==='friend.add'){
    if(st==='friend')return reply(false,'You are already friends.');
    if(st==='out')return reply(false,'Request already sent.');
    if(Object.keys(a.friends).length>=100)return reply(false,'Your friends list is full.');
    if(st==='in'){a.friends[o.key]='friend';o.friends[a.key]='friend'}else{a.friends[o.key]='out';o.friends[a.key]='in'}
  }else if(m.t==='friend.accept'){if(st!=='in')return reply(false,'No request from that player.');a.friends[o.key]='friend';o.friends[a.key]='friend'}
  else if(m.t==='friend.decline'||m.t==='friend.remove'){delete a.friends[o.key];delete o.friends[a.key]}
  else if(m.t==='friend.join'){
    if(st!=='friend')return reply(false,'You are not friends with that player.');
    const oc=online.get(o.key),r=oc&&oc.room&&rooms.get(oc.room);if(!r)return reply(false,o.name+' is not in a room right now.');
    enter(c,r,m.p,m.req);return;
  }
  touch();reply(true);pushFriends(a.key);pushFriends(o.key);
}

const DM_KEEP=60,DM_CONVOS=800;
const dmKey=(a,b)=>[a.key,b.key].sort().join('|');
function dmUnread(a,o){const cv=db.dm[dmKey(a,o)];if(!cv)return 0;const seen=(cv.seen&&cv.seen[a.key])||0;let n=0;for(const x of cv.m)if(x.ts>seen&&x.f!==a.key)n++;return n}
function dmPush(a,o,msg){
  const k=dmKey(a,o);let cv=db.dm[k];if(!cv){cv=db.dm[k]={a:[a.key,o.key].sort(),m:[],seen:{},at:0};
    const keys=Object.keys(db.dm);if(keys.length>DM_CONVOS){keys.sort((x,y)=>db.dm[x].at-db.dm[y].at);for(const x of keys.slice(0,keys.length-DM_CONVOS))delete db.dm[x]}}
  cv.m.push(msg);if(cv.m.length>DM_KEEP)cv.m.splice(0,cv.m.length-DM_KEEP);cv.at=msg.ts;cv.seen[a.key]=msg.ts;touch();
  const out={t:'dm.msg',with:o.name,m:{...msg,f:a.name}},inn={t:'dm.msg',with:a.name,m:{...msg,f:a.name}};
  const ac=online.get(a.key),oc=online.get(o.key);if(ac)ac.send(out);if(oc){oc.send(inn);pushFriends(o.key);oc.send({t:'nt',kind:'dm',text:a.name+': '+String(msg.t).slice(0,100),dm:a.name})}if(FX)FX.pushOut(o.key,{kind:'dm',text:a.name+': '+String(msg.t).slice(0,100),dm:a.name});
}
const dmView=(cv,a)=>cv.m.map(x=>({...x,f:(db.accounts[x.f]||{}).name||x.f}));
function dmMsg(c,m){
  const a=c.acct;if(!a)return c.send({t:'notice',text:'Sign in to send messages.'});
  const o=m.with?db.accounts[key(clean(m.with,24))]:null;
  if(m.t==='dm.list'){const list=[];for(const k in db.dm){const cv=db.dm[k];if(!cv.a.includes(a.key))continue;const ok=cv.a[0]===a.key?cv.a[1]:cv.a[0],ob=db.accounts[ok];if(!ob)continue;const last=cv.m[cv.m.length-1];list.push({with:ob.name,last:last?{f:(db.accounts[last.f]||{}).name,t:last.k==='party'?'Party invite':last.t,ts:last.ts}:null,unread:dmUnread(a,ob)})}
    list.sort((x,y)=>(y.last?y.last.ts:0)-(x.last?x.last.ts:0));return c.send({t:'dm.list',list})}
  if(!o)return c.send({t:'notice',text:'No player with that username.'});
  if(o===a)return;
  if(m.t==='dm.history'){const cv=db.dm[dmKey(a,o)];return c.send({t:'dm.history',with:o.name,msgs:cv?dmView(cv,a):[]})}
  if(m.t==='dm.read'){const cv=db.dm[dmKey(a,o)];if(cv){cv.seen[a.key]=Date.now();touch();pushFriends(a.key)}return}
  if(a.friends[o.key]!=='friend')return c.send({t:'notice',text:'You can only message friends.'});
  if(a.muted>Date.now()||c.muteUntil>Date.now())return c.send({t:'notice',text:'You are muted.'});
  const now=Date.now();c.dmT=(c.dmT||[]).filter(x=>now-x<10000);if(c.dmT.length>=6)return c.send({t:'notice',text:'Slow down a little.'});c.dmT.push(now);
  if(m.t==='dm.send'){let text=clean(m.text,300);for(const w of BAD)text=text.replace(new RegExp(w,'ig'),x=>'*'.repeat(x.length));if(!text)return;dmPush(a,o,{f:a.key,t:text,ts:now});return}
  if(m.t==='dm.share'){const sk=['live','server','video','channel'].includes(m.kind)?m.kind:'';if(!sk)return;dmPush(a,o,{f:a.key,t:clean(m.title,80)||'Check this out',k:'share',sk,code:clean(m.code,40),ts:now});return}
  if(m.t==='dm.invite'){const pa=c.party&&parties.get(c.party);if(!pa)return c.send({t:'notice',text:'Make a party first.'});dmPush(a,o,{f:a.key,t:'Join my party!',k:'party',code:pa.code,ts:now});return}
}
const GC_MAX=12,GC_KEEP=100,GC_PER=30;
const gcName=k=>(db.accounts[k]||{}).name||k;
function gcUnread(g,a){const seen=(g.seen&&g.seen[a.key])||0;let n=0;for(const x of g.m)if(x.ts>seen&&x.f&&x.f!==a.key)n++;return n}
const gcView=(g,a)=>{const last=g.m[g.m.length-1];return{id:g.id,name:g.name,owner:gcName(g.owner),members:g.members.map(gcName),unread:gcUnread(g,a),
  last:last?{f:last.f?gcName(last.f):'',t:last.k==='party'?'Party invite':last.t,ts:last.ts}:null,call:callOf('gc:'+g.id)?callInfo(callOf('gc:'+g.id)):null}};
function gcLists(g){for(const k of g.members){const x=online.get(k);if(x&&x.acct)gcSendList(x)}}
function gcSendList(c){const a=c.acct;if(!a)return;const list=Object.values(db.gc).filter(g=>g.members.includes(a.key)).map(g=>gcView(g,a)).sort((x,y)=>(y.last?y.last.ts:0)-(x.last?x.last.ts:0));c.send({t:'gc.list',list})}
function gcPush(g,msg){g.m.push(msg);if(g.m.length>GC_KEEP)g.m.splice(0,g.m.length-GC_KEEP);g.at=msg.ts;if(msg.f)g.seen[msg.f]=msg.ts;touch();
  const out={t:'gc.msg',id:g.id,m:{...msg,f:msg.f?gcName(msg.f):''}};for(const k of g.members){const x=online.get(k);if(x)x.send(out)}gcLists(g)}
function gcMsg(c,m){
  const a=c.acct;if(!a)return c.send({t:'notice',text:'Sign in to use group chats.'});
  const now=Date.now(),reply=(ok,err,extra)=>c.send({t:'gc.res',req:m.req,ok,err,...extra});
  if(m.t==='gc.list')return gcSendList(c);
  if(m.t==='gc.create'){const name=clean(m.name,32)||'Group chat',names=Array.isArray(m.members)?m.members.slice(0,GC_MAX):[];
    if(Object.values(db.gc).filter(g=>g.members.includes(a.key)).length>=GC_PER)return reply(false,'You are in too many group chats. Leave one first.');
    const keys=[...new Set(names.map(n=>key(clean(n,24))))].filter(k=>k!==a.key&&db.accounts[k]&&a.friends[k]==='friend');
    if(!keys.length)return reply(false,'Pick at least one friend.');
    const g={id:crypto.randomBytes(5).toString('hex'),name,owner:a.key,members:[a.key,...keys].slice(0,GC_MAX),m:[],seen:{},at:now,created:now};db.gc[g.id]=g;
    gcPush(g,{f:'',t:a.name+' made the group',k:'sys',ts:now});audit('group chat made',a.name,name+' ('+g.members.length+')');return reply(true,null,{id:g.id})}
  const g=db.gc[String(m.id||'')];if(!g||!g.members.includes(a.key))return reply(false,'That group chat is gone.');
  if(m.t==='gc.history'){g.seen[a.key]=now;touch();return c.send({t:'gc.history',id:g.id,msgs:g.m.map(x=>({...x,f:x.f?gcName(x.f):''}))})}
  if(m.t==='gc.read'){g.seen[a.key]=now;touch();return gcSendList(c)}
  if(m.t==='gc.leave'){g.members=g.members.filter(k=>k!==a.key);if(!g.members.length){delete db.gc[g.id];touch();return gcSendList(c)}
    if(g.owner===a.key)g.owner=g.members[0];gcPush(g,{f:'',t:a.name+' left',k:'sys',ts:now});gcSendList(c);return reply(true)}
  if(a.muted>now||c.muteUntil>now)return reply(false,'You are muted.');
  c.gcT=(c.gcT||[]).filter(x=>now-x<10000);if(c.gcT.length>=8)return reply(false,'Slow down a little.');c.gcT.push(now);
  if(m.t==='gc.send'){let text=clean(m.text,300);for(const w of BAD)text=text.replace(new RegExp(w,'ig'),x=>'*'.repeat(x.length));if(!text)return;gcPush(g,{f:a.key,t:text,ts:now});return}
  if(m.t==='gc.share'){const sk=['live','server','video','channel'].includes(m.kind)?m.kind:'';if(!sk)return;gcPush(g,{f:a.key,t:clean(m.title,80)||'Check this out',k:'share',sk,code:clean(m.code,40),ts:now});return reply(true)}
  if(m.t==='gc.invite'){const pa=c.party&&parties.get(c.party);if(!pa)return reply(false,'Make a party first.');gcPush(g,{f:a.key,t:'Join my party!',k:'party',code:pa.code,ts:now});return reply(true)}
  if(m.t==='gc.add'){const o=db.accounts[key(clean(m.name,24))];if(!o||a.friends[o.key]!=='friend')return reply(false,'You can only add your friends.');
    if(g.members.includes(o.key))return reply(false,o.name+' is already in the group.');if(g.members.length>=GC_MAX)return reply(false,'A group chat holds '+GC_MAX+' people.');
    g.members.push(o.key);gcPush(g,{f:'',t:a.name+' added '+o.name,k:'sys',ts:now});return reply(true)}
  if(m.t==='gc.rename'){const name=clean(m.name,32);if(!name)return reply(false,'Type a name.');g.name=name;gcPush(g,{f:'',t:a.name+' renamed the group to '+name,k:'sys',ts:now});return reply(true)}
  if(m.t==='gc.kick'){if(g.owner!==a.key)return reply(false,'Only the group owner can remove people.');const o=db.accounts[key(clean(m.name,24))];if(!o||!g.members.includes(o.key)||o===a)return reply(false,'Not in this group.');
    g.members=g.members.filter(k=>k!==o.key);gcPush(g,{f:'',t:a.name+' removed '+o.name,k:'sys',ts:now});const oc=online.get(o.key);if(oc)gcSendList(oc);return reply(true)}
}
const calls=new Map();
const callOf=chat=>{for(const C of calls.values())if(C.chat===chat)return C;return null};
function chatKeys(chat){if(chat.startsWith('sv:'))return FX?FX.vcKeys(chat):[];if(chat.startsWith('dm:'))return chat.slice(3).split('|');const g=db.gc[chat.slice(3)];return g?g.members.slice():[]}
function chatTitle(chat,forKey){if(chat.startsWith('sv:'))return FX?FX.vcTitle(chat):'Voice';if(chat.startsWith('dm:')){const k=chat.slice(3).split('|').find(x=>x!==forKey);return gcName(k)}const g=db.gc[chat.slice(3)];return g?g.name:'Call'}
const chatDesc=(chat,k)=>chat.startsWith('gc:')?{kind:'gc',id:chat.slice(3)}:chat.startsWith('sv:')?{kind:'sv',id:chat.split(':')[1],ch:chat.split(':')[2]}:{kind:'dm',with:chatTitle(chat,k)};
const callInfo=C=>({id:C.id,n:C.members.size,started:C.at});
function callState(C){const members=[...C.members.values()].map(x=>({id:x.c.id,name:x.c.acct.name,muted:!!x.muted,share:!!x.share}));
  for(const x of C.members.values())x.c.send({t:'call.state',id:C.id,chat:chatDesc(C.chat,x.c.acct.key),title:chatTitle(C.chat,x.c.acct.key),members,ring:[...C.ring].map(gcName),started:C.at,by:gcName(C.by)})}
function callStatus(C,ended){const names=ended?[]:[...C.members.values()].map(x=>x.c.acct.name);for(const k of chatKeys(C.chat)){const x=online.get(k);if(x)x.send({t:'call.status',chat:chatDesc(C.chat,k),id:C.id,active:!ended,n:ended?0:C.members.size,names})}}
function callEnd(C){calls.delete(C.id);clearTimeout(C.rt);for(const x of C.members.values()){x.c.call=null;x.c.send({t:'call.end',id:C.id})}for(const k of C.ring){const x=online.get(k);if(x)x.send({t:'call.ringend',id:C.id})}C.members.clear();callStatus(C,true)}
function callLeave(c){const C=c.call&&calls.get(c.call);c.call=null;if(!C)return;C.members.delete(c.id);
  for(const x of C.members.values())x.c.send({t:'call.left',id:C.id,peer:c.id});
  if(!C.members.size||(C.chat.startsWith('dm:')&&C.members.size<2&&!C.ring.size))return callEnd(C);callState(C);callStatus(C)}
function callJoin(c,C){if(c.call&&c.call!==C.id)callLeave(c);if(C.members.size>=(C.chat.startsWith('sv:')?25:GC_MAX))return c.send({t:'notice',text:'This call is full.'});
  C.members.set(c.id,{c,muted:false,share:false});c.call=C.id;C.ring.delete(c.acct.key);
  for(const x of C.members.values())if(x.c!==c)x.c.send({t:'call.joined',id:C.id,peer:c.id,name:c.acct.name});callState(C);callStatus(C)}
function callMsg(c,m){
  const a=c.acct;if(!a)return c.send({t:'notice',text:'Sign in to make calls.'});const now=Date.now();
  if(m.t==='call.start'){let chat;
    if(m.sv){chat=FX&&FX.vcAllowed(c,m.sv,m.ch);if(!chat)return c.send({t:'notice',text:'You cannot join that voice channel.'})}
    else if(m.gc){const g=db.gc[String(m.gc)];if(!g||!g.members.includes(a.key))return;chat='gc:'+g.id}
    else{const o=db.accounts[key(clean(m.dm,24))];if(!o||o===a||a.friends[o.key]!=='friend')return c.send({t:'notice',text:'You can only call friends.'});chat='dm:'+[a.key,o.key].sort().join('|')}
    let C=callOf(chat);if(C)return callJoin(c,C);
    if(!chat.startsWith('sv:'))for(const k of chatKeys(chat)){if(k===a.key)continue;const x=online.get(k);if(x)x.send({t:'nt',kind:'call',text:a.name+' is calling you',dm:a.name});if(FX)FX.pushOut(k,{kind:'call',text:a.name+' is calling you'})}
    C={id:'c'+crypto.randomBytes(5).toString('hex'),chat,by:a.key,at:now,members:new Map(),ring:new Set()};calls.set(C.id,C);
    if(!chat.startsWith('sv:'))for(const k of chatKeys(chat))if(k!==a.key){const x=online.get(k);if(x){C.ring.add(k);x.send({t:'call.ring',id:C.id,from:a.name,title:chatTitle(chat,k),kind:chat.slice(0,2)})}}
    C.rt=setTimeout(()=>{for(const k of C.ring){const x=online.get(k);if(x)x.send({t:'call.ringend',id:C.id})}C.ring.clear();if(calls.has(C.id)){if(C.chat.startsWith('dm:')&&C.members.size<2)callEnd(C);else callState(C)}},30000);
    callJoin(c,C);if(!C.ring.size&&chat.startsWith('dm:'))c.send({t:'notice',text:chatTitle(chat,a.key)+' is offline. They will see the call if they come online in the next 30 seconds.'});return}
  const C=calls.get(String(m.id||''));if(!C)return c.send({t:'call.end',id:m.id});
  if(!chatKeys(C.chat).includes(a.key))return;
  if(m.t==='call.join')return callJoin(c,C);
  if(m.t==='call.decline'){C.ring.delete(a.key);for(const x of C.members.values())x.c.send({t:'call.declined',id:C.id,name:a.name});
    if(C.chat.startsWith('dm:')&&C.members.size<2&&!C.ring.size)return callEnd(C);return callState(C)}
  if(c.call!==C.id)return;
  if(m.t==='call.leave')return callLeave(c);
  if(m.t==='call.signal'){const to=C.members.get(String(m.to||''));if(!to||to.c===c)return;if(JSON.stringify(m.data||null).length>LIM.rpcMax)return;to.c.send({t:'call.signal',id:C.id,from:c.id,data:m.data});return}
  const me=C.members.get(c.id);
  if(m.t==='call.mute'){me.muted=!!m.muted;return callState(C)}
  if(m.t==='call.share'){me.share=!!m.on;return callState(C)}
  if(m.t==='call.ring'){
    if(C.chat.startsWith('sv:'))return;
    for(const k of chatKeys(C.chat)){if([...C.members.values()].some(x=>x.c.acct.key===k))continue;const x=online.get(k);if(x){C.ring.add(k);x.send({t:'call.ring',id:C.id,from:a.name,title:chatTitle(C.chat,k),kind:C.chat.slice(0,2)})}}
    clearTimeout(C.rt);C.rt=setTimeout(()=>{for(const k of C.ring){const x=online.get(k);if(x)x.send({t:'call.ringend',id:C.id})}C.ring.clear();if(calls.has(C.id))callState(C)},30000);return callState(C)}
}
function callsFor(c){const a=c.acct;if(!a)return;for(const C of calls.values())if(chatKeys(C.chat).includes(a.key))c.send({t:'call.status',chat:chatDesc(C.chat,a.key),id:C.id,active:true,n:C.members.size,names:[...C.members.values()].map(x=>x.c.acct.name)})}
let eventRoom=null,FX=null,WILD=null,TD=null,DG=null,KT=null,PZ=null,CY=null;
const GL={get:c=>c.acct?(c.acct.glitch|0):(c.glitch|0),set:(c,n)=>{if(c.acct){if((c.acct.glitch|0)<n){c.acct.glitch=n;touch()}}else if((c.glitch|0)<n)c.glitch=n}};
const VOIDT=['Void Leader','Voided'];
function grantTitle(k,tt){const a=db.accounts[k];if(!a)return;if(!Array.isArray(a.titles))a.titles=[];if(tt==='Voided'&&a.titles.includes('Void Leader'))return;if(!a.titles.includes(tt))a.titles.push(tt);a.title=tt;touch();pushTo(a,{t:'wallet.set',coins:a.coins,xp:a.xp,owned:a.owned,games:a.games||[],rew:rewView(a),title:a.title,titles:a.titles});pushTo(a,{t:'nt',kind:'owner',text:'You earned the "'+tt+'" title.'})}
function bossNotify(name){for(const x of conns.values())x.send({t:'nt',kind:'boss',text:name+' is fighting a boss, join?',boss:1})}
function bossWon(name,n){for(const x of conns.values())x.send({t:'nt',kind:'boss',text:name+(n?' and '+n+(n===1?' other':' others'):'')+' defeated The Glitch.'})}
function eventInvite(x){if(eventRoom&&rooms.has(eventRoom.id)&&!eventRoom.members.has(x))x.send({t:'user.event',code:eventRoom.code,by:eventRoom.by})}

const ghist={};for(const ch of GCH)ghist[ch]=[];
const gcount=ch=>{let n=0;for(const c of conns.values())if(c.gch.has(ch))n++;return n};
function globalMsg(c,m){
  const ch=String(m.ch||'');if(!GCH.includes(ch))return;
  if(m.t==='g.join'){c.gch.add(ch);c.send({t:'g.history',ch,msgs:ghist[ch]||[]});for(const x of conns.values())if(x.gch.has(ch))x.send({t:'g.count',ch,n:gcount(ch)});return}
  if(m.t==='g.leave'){c.gch.delete(ch);return}
  if(m.t==='g.say'){
    const a=c.acct;if(!a)return c.send({t:'notice',text:'Sign in to chat in global channels.'});
    if(a.muted>Date.now()||c.muteUntil>Date.now())return c.send({t:'notice',text:'You are muted.'});
    const slow=db.site&&db.site.slow&&+db.site.slow[ch]||0;
    if(slow&&!isStaffAcct(a)){const gap=Date.now()-(c.slowAt&&c.slowAt[ch]||0);if(gap<slow*1000)return c.send({t:'notice',text:'Slow mode is on. Wait '+Math.ceil((slow*1000-gap)/1000)+'s.'});(c.slowAt=c.slowAt||{})[ch]=Date.now()}
    const now=Date.now();c.ctok=Math.min(LIM.chatBurst,c.ctok+(now-c.clast)/1000*LIM.chatPerSec);c.clast=now;
    if(c.ctok<1)return c.send({t:'notice',text:'You are chatting too fast.'});
    const text=sChat(m.text);if(!text)return;c.ctok--;
    const msg={from:a.name,text,ts:now,staff:shownStaff(a)};ghist[ch].push(msg);if(ghist[ch].length>50)ghist[ch].shift();
    for(const x of conns.values())if(x.gch.has(ch))x.send({t:'g.msg',ch,...msg});
  }
}

async function emailMsg(c,m){
  const a=c.acct,reply=(ok,err,x)=>c.send({t:'email.res',req:m.req,ok,err,...x});
  if(!a)return reply(false,'Sign in first.');
  if(m.t==='email.remove'){
    const h=await pwHash(String(m.pw||''),Buffer.from(a.salt,'hex'));if(!timingEq(h.toString('hex'),a.hash))return reply(false,'Wrong password.');
    if(a.email)emailIndex.delete(a.email);a.email='';a.emailVerified=false;a.pending=null;touch();c.send({t:'user.update',user:userView(a)});return reply(true);
  }
  if(mailMode==='off')return reply(false,'Email is not set up on this server yet.');
  if(m.t==='email.set'){
    const em=key(clean(m.email,120));if(!EMAIL_RE.test(em))return reply(false,'That email address does not look right.');
    if(emailIndex.has(em)&&emailIndex.get(em)!==a.key)return reply(false,'That email is already used by another account.');
    if(a.pending&&Date.now()-a.pending.sent<60000)return reply(false,'Wait a minute before asking for another code.');
    if(!authOk(c.ip))return reply(false,'Too many attempts. Wait a minute.');
    const code=mkCode(),salt=crypto.randomBytes(8).toString('hex');
    a.pending={email:em,h:hCode(code,salt),salt,exp:Date.now()+15*60000,tries:0,sent:Date.now()};touch();
    try{await sendMail(em,'Your Excalibur verification code','Your verification code is '+code+'. It expires in 15 minutes.\nIf you did not ask for this, you can ignore this email.')}
    catch(e){a.pending=null;console.error('mail failed:',e.message);return reply(false,'Could not send the email. Try again later.')}
    return reply(true,null,{sent:true});
  }
  if(m.t==='email.verify'){
    const p=a.pending;if(!p||p.exp<Date.now())return reply(false,'That code has expired. Ask for a new one.');
    if(++p.tries>5){a.pending=null;touch();return reply(false,'Too many wrong codes. Ask for a new one.')}
    if(!timingEq(hCode(String(m.code||'').trim(),p.salt),p.h)){touch();return reply(false,'Wrong code.')}
    if(emailIndex.has(p.email)&&emailIndex.get(p.email)!==a.key){a.pending=null;return reply(false,'That email is already used by another account.')}
    if(a.email)emailIndex.delete(a.email);a.email=p.email;a.emailVerified=true;a.pending=null;emailIndex.set(a.email,a.key);touch();
    c.send({t:'user.update',user:userView(a)});return reply(true);
  }
}
async function resetMsg(c,m){
  const reply=(ok,err)=>c.send({t:'reset.res',req:m.req,ok,err});
  if(!authOk(c.ip))return reply(false,'Too many attempts. Wait a minute.');
  const id=key(clean(m.id,120)),a=id.includes('@')?db.accounts[emailIndex.get(id)]:db.accounts[id];
  if(m.t==='reset.request'){
    if(mailMode==='off')return reply(false,'Password reset by email is not set up on this server yet.');
    reply(true);
    if(!a||!a.emailVerified)return;
    const now=Date.now();if(a.reset&&now-a.reset.sent<60000)return;
    a.resetLog=(a.resetLog||[]).filter(t=>now-t<3600e3);if(a.resetLog.length>=3)return;a.resetLog.push(now);
    const code=mkCode(),salt=crypto.randomBytes(8).toString('hex');a.reset={h:hCode(code,salt),salt,exp:now+15*60000,tries:0,sent:now};touch();
    try{await sendMail(a.email,'Reset your Excalibur password','Hi '+a.name+',\nyour password reset code is '+code+'. It expires in 15 minutes.\nIf you did not ask for this, ignore this email: your password has not changed.')}catch(e){console.error('mail failed:',e.message)}
    return;
  }
  if(m.t==='reset.confirm'){
    const pw=String(m.pw||'');if(pw.length<8||pw.length>72)return reply(false,'Passwords need 8 to 72 characters.');
    const r=a&&a.reset;if(!r||r.exp<Date.now())return reply(false,'That code is wrong or has expired.');
    if(++r.tries>5){a.reset=null;touch();return reply(false,'Too many wrong codes. Ask for a new one.')}
    if(!timingEq(hCode(String(m.code||'').trim(),r.salt),r.h)){touch();return reply(false,'That code is wrong or has expired.')}
    const salt=crypto.randomBytes(16),hash=await pwHash(pw,salt);
    a.salt=salt.toString('hex');a.hash=hash.toString('hex');a.reset=null;a.fails=0;a.lock=0;revokeTokens(a);touch();
    kickAccount(a,'Your password was changed. Please sign in again.');
    sendMail(a.email,'Your Excalibur password was changed','Your password was just changed. If this was not you, reset it again right away.').catch(()=>{});
    return reply(true);
  }
}

const REASONS=['cheating','harassment','name','spam','other'];
function reportMsg(c,m){
  const reply=(ok,err)=>c.send({t:'report.res',req:m.req,ok,err}),now=Date.now();
  const reason=String(m.reason||'');if(!REASONS.includes(reason))return reply(false,'Pick a reason.');
  const who=c.acct?c.acct.key:'ip:'+c.ip,log=(reportLog.get(who)||[]).filter(t=>now-t<3600e3);
  if(log.length>=5)return reply(false,'You have sent a lot of reports. Try again later.');
  let tn,tAcct=null,tc=m.target?conns.get(String(m.target)):null,evidence=[],room=null;
  if(tc){
    if(tc===c)return reply(false,'You cannot report yourself.');
    tn=tc.p?tc.p.name:'Player';tAcct=tc.acct;
    const r=tc.room&&tc.room===c.room&&rooms.get(c.room);if(r){room={id:r.id,kind:r.kind,name:r.name};evidence=(r.chat||[]).slice(-15)}
  }else if(m.name){
    const a=db.accounts[key(m.name)];if(!a)return reply(false,'Player not found.');if(c.acct===a)return reply(false,'You cannot report yourself.');
    tn=a.name;tAcct=a;if(GCH.includes(m.ch))evidence=ghist[m.ch].slice(-15);
  }else return reply(false,'Player not found.');
  const tk=tAcct?tAcct.key:'conn:'+(tc&&tc.ip);
  if(db.reports.some(r=>r.by===who&&r.tk===tk&&now-r.ts<600e3))return reply(false,'You already reported this player a moment ago.');
  log.push(now);reportLog.set(who,log);
  db.reports.push({id:crypto.randomBytes(4).toString('hex'),ts:now,by:who,byName:c.acct?c.acct.name:(c.p&&c.p.name)||'guest',tk,target:tn,acct:!!tAcct,reason,note:clean(m.note,200),room,evidence,open:true});
  if(db.reports.length>500)db.reports.splice(0,db.reports.length-500);touch();
  const people=new Set(db.reports.filter(r=>r.tk===tk&&r.open&&now-r.ts<3600e3).map(r=>r.by));
  if(people.size>=3&&!(tAcct&&tAcct.key===OWNER_KEY)){const until=now+15*60000;if(tAcct)tAcct.muted=Math.max(tAcct.muted||0,until);if(tc)tc.muteUntil=until;touch();console.log('[auto-mute] '+tn+' after '+people.size+' reports')}
  if(reason==='cheating'&&tc)acReport(tc,'reported for cheating','by '+(c.acct?c.acct.name:'a guest')+(m.note?': '+clean(m.note,80):''));
  reply(true);
}

async function ensureOwner(){
  if(!OWNER_PW){console.log('Admin panel: off. Set OWNER_PASSWORD (12+ characters) to create the "'+OWNER_NAME+'" account.');return}
  if(OWNER_PW.length<12){console.error('Admin panel: OFF because OWNER_PASSWORD is shorter than 12 characters.');return}
  const sig=sha('owner:'+OWNER_PW);let a=db.accounts[OWNER_KEY];
  if(a&&a.envSig===sig){console.log('Admin panel: on (account "'+a.name+'")');return}
  const salt=crypto.randomBytes(16),hash=await pwHash(OWNER_PW,salt);
  if(!a){a={name:OWNER_NAME,key:OWNER_KEY,created:Date.now(),coins:1000,xp:0,owned:cosList(null),eq:eqObj(null),friends:{},ledger:[],gift:{d:'',n:0},lastSync:Date.now(),fails:0,lock:0,muted:0,email:'',emailVerified:false,ban:0};db.accounts[OWNER_KEY]=a}
  else if(!a.envSig){if(a.email)emailIndex.delete(a.email);a.email='';a.emailVerified=false;console.log('Admin panel: an account named "'+a.name+'" already existed, so it was taken over (password reset, email removed).')}
  a.salt=salt.toString('hex');a.hash=hash.toString('hex');a.envSig=sig;a.fails=0;a.lock=0;a.ban=0;a.muted=0;revokeTokens(a);touch();
  console.log('Admin panel: on (account "'+a.name+'" now uses OWNER_PASSWORD)');
}
const RANKS={owner:3,coowner:2,admin:1,mod:1};
const RANKORDER=['mod','admin','coowner'];
function staffOf(a){if(!a)return'';if(a.key===OWNER_KEY&&OWNER_PW.length>=12)return'owner';if(a.rank&&a.rank!=='owner'&&RANKS[a.rank]!=null)return a.rank;if(a.admin)return'admin';return''}
const staffLevel=c=>!c.acct?0:(RANKS[staffOf(c.acct)]||0);
let curActor='';
function audit(action,target,detail){db.audit.push({t:Date.now(),a:action,x:String(target||''),d:String(detail||''),by:curActor});if(db.audit.length>300)db.audit.splice(0,db.audit.length-300);touch()}
const pushTo=(a,o)=>{for(const c of allOf(a.key))c.send(o)};
const ipbanList=()=>Object.entries(db.ipbans).map(([ip,v])=>({ip,until:v===true?0:v,perm:v===true})).slice(0,300);
const devbanList=()=>Object.keys(db.devBan).filter(devBlocked).map(dev=>({dev,accts:[...new Set([...(db.devices[dev]||[]),...(db.devSeen[dev]||[])])].map(k=>(db.accounts[k]||{}).name).filter(Boolean)})).slice(0,300);
const parties=new Map();
function pcode(){let s;do{s=Array.from({length:5},()=>'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[crypto.randomInt(31)]).join('')}while(parties.has(s));return s}
const partyView=pa=>({code:pa.code,tag:sha('pt:'+pa.code).slice(0,8),open:!!pa.open,leader:pa.leader,members:[...pa.members].map(([id,mm])=>({id,name:mm.name}))});
function partyPresence(pa){for(const id of pa.members.keys()){const x=conns.get(id);if(x&&x.acct)presence(x.acct.key)}}
function partySend(pa){const vw=partyView(pa);for(const id of pa.members.keys()){const x=conns.get(id);if(x)x.send({t:'user.party',party:vw})}}
function partyLeave(c){const pa=c.party&&parties.get(c.party);c.party=null;if(!pa)return;pa.members.delete(c.id);try{c.send({t:'user.party',party:null})}catch(e){}
  if(!pa.members.size){parties.delete(pa.code);return}if(pa.leader===c.id)pa.leader=pa.members.keys().next().value;partySend(pa)}
const FXOK=new Set(['speed','fly','size','jackpot','aimbot','spawn','bots','clearbots','rain','clear','gold','god']);
function cleanFx(f){if(!f||typeof f!=='object'||!FXOK.has(String(f.k)))return null;
  const o={k:String(f.k)};if(typeof f.v==='number')o.v=num(f.v,0,50);else if(typeof f.v==='boolean')o.v=f.v;else if(f.v!==undefined)o.v=String(f.v).slice(0,12);
  if(f.dur!==undefined)o.dur=num(f.dur,0,3600);if(f.n!==undefined)o.n=Math.floor(num(f.n,0,60));return o}
let poll=null;
function pollCounts(){let a=0,b=0;if(poll)for(const x of poll.votes.values())x==='a'?a++:b++;return{a,b}}
function endPoll(){if(!poll)return;const p=poll;poll=null;clearTimeout(p.timer);clearInterval(p.iv);const n=((x)=>({a:x.a,b:x.b}))(pollCountsOf(p));
  const w=n.a>n.b?'a':n.b>n.a?'b':'tie';for(const x of conns.values())x.send({t:'user.pollend',id:p.id,counts:n,winner:w});
  const eff=w==='a'?p.effA:w==='b'?p.effB:null;if(eff)for(const x of conns.values())x.send({t:'user.fx',fx:{...eff,by:'poll'}})}
function pollCountsOf(p){let a=0,b=0;for(const x of p.votes.values())x==='a'?a++:b++;return{a,b}}
function adminMsg(c,m){
  const lvl=staffLevel(c);if(!lvl){if(m.t!=='admin.eventend'){acFlag(c,'staff command','sent '+clean(m.t,30)+' without being staff');staffProbe(c,m.t)}return}
  curActor=c.acct.name;
  const ok=x=>c.send({t:'admin.res',req:m.req,ok:true,...x}),no=e=>c.send({t:'admin.res',req:m.req,ok:false,err:e});
  const acct=()=>db.accounts[key(m.name)]||null,notOwner=a=>a.key!==OWNER_KEY;
  const ownerOnly=()=>{if(lvl<2){no('Only the owner can do that.');return true}return false};
  const guard=a=>{if(a.key===OWNER_KEY){no('The owner account cannot be moderated.');return true}if(lvl<2&&a.admin){no('Admins cannot moderate other admins.');return true}return false};
  switch(m.t){
    case'admin.state':return ok({s:{connections:conns.size,accounts:Object.keys(db.accounts).length,rooms:rooms.size,openReports:db.reports.filter(r=>r.open).length,mail:mailMode,turn:iceCache.src,
      storage:{mode:storage.mode,ok:storage.ok,at:storage.at,err:storage.err},
      lvl,staff:Object.values(db.accounts).filter(a=>a.admin).map(a=>a.name),
      players:[...conns.values()].map(x=>({id:x.id,name:x.p?x.p.name:(x.acct?x.acct.name:'(browsing)'),acct:x.acct?x.acct.name:'',staff:staffOf(x.acct),room:x.room&&rooms.get(x.room)?rooms.get(x.room).name:'',ip:lvl>=2?x.ip:''})).slice(0,200)}});
    case'admin.lookup':{const a=acct();if(!a)return no('No account with that name.');const now=Date.now();const oc=online.get(a.key);
      return ok({u:{name:a.name,coins:a.coins,xp:a.xp,created:a.created,seen:a.seen||0,online:!!oc,ip:lvl>=2&&oc?oc.ip:'',dev:lvl>=2?(a.dev||''):'',email:lvl>=2&&a.email?maskEmail(a.email):'',admin:!!a.admin,staff:staffOf(a),verified:!!a.emailVerified,ban:a.ban>now?a.ban:0,perm:a.ban>=PERM,banCat:a.ban>now?a.banCat||'':'',banReason:a.ban>now?a.banReason||'':'',muted:a.muted>now?a.muted:0,flagged:a.flagged?a.flagged.why:'',friends:Object.keys(a.friends||{}).length,owned:(a.owned||[]).length,titles:a.titles||[],title:a.title||'',ref:(a.ref&&a.ref.code)||'',refBy:a.ref&&a.ref.by?((db.accounts[a.ref.by]||{}).name||''):'',invited:(a.ref&&a.ref.n)|0,ledger:(a.ledger||[]).slice(-5),owner:!notOwner(a)}})}
    case'admin.coins':{if(ownerOnly())return;const a=acct();if(!a)return no('No account with that name.');const amt=Math.floor(+m.amount);
      if(!Number.isFinite(amt)||Math.abs(amt)>1e9)return no('Use a whole number up to 1,000,000,000.');
      const n=m.mode==='set'?amt:a.coins+amt;a.coins=Math.max(0,Math.min(1e9,n));a.lastSync=Date.now();
      ledger(a,m.mode==='set'?'The owner set your balance to '+a.coins:'The owner '+(amt>=0?'added ':'removed ')+Math.abs(amt)+' coins');audit('coins',a.name,(m.mode==='set'?'set to ':'add ')+amt);touch();
      pushTo(a,{t:'acct.push',coins:a.coins});return ok({coins:a.coins})}
    case'admin.ban':{const a=acct();if(!a)return no('No account with that name.');if(guard(a))return;
      const perm=m.on!==false&&!!m.perm,h=m.on===false?0:+m.hours;if(!perm&&(!(h>=0)||h>87600))return no('Hours must be between 0 (lifts a ban) and 87600.');
      const on=perm||h>0;applyBan(a,perm?PERM:h>0?Date.now()+h*3600e3:0,m.cat,on?(clean(m.reason,300)||BAN_DEFAULT):null);
      if(on&&m.ac){const f=db.ac.find(x=>x.id===m.ac);if(f){f.open=false;f.action='banned';f.by=c.acct.name}}
      if(on&&m.rep){const r=db.reports.find(x=>x.id===m.rep);if(r){r.open=false;r.action='ban';r.by=c.acct.name}}
      audit(on?'ban':'unban',a.name,on?(perm?'permanent':h+'h')+' · '+a.banCat+' · '+clean(m.reason,80):'');touch();return ok({})}
    case'admin.appeals':{const now=Date.now();const list=Object.values(db.accounts).filter(a=>a.appeal&&(m.all?now-a.appeal.at<30*864e5:a.appeal.status==='open')).sort((x,y)=>y.appeal.at-x.appeal.at).slice(0,100)
        .map(a=>({name:a.name,ban:a.ban>now?a.ban:0,perm:a.ban>=PERM,cat:a.banCat||'',reason:a.banReason||'',appeal:a.appeal}));return ok({list,cats:BAN_CATS,def:BAN_DEFAULT})}
    case'admin.appeal':{const a=acct();if(!a||!a.appeal)return no('No appeal from that player.');if(guard(a))return;const act=m.act;
      a.appeal.by=c.acct.name;a.appeal.done=Date.now();
      if(act==='lift'){a.appeal.status='lifted';a.appeal.reply=clean(m.reply,300);applyBan(a,0);audit('appeal: lifted ban',a.name,'');touch();return ok({})}
      if(act==='keep'){a.appeal.status='kept';a.appeal.reply=clean(m.reply,300);applyBan(a,a.ban,BAN_CATS.includes(m.cat)?m.cat:a.banCat,m.reason!=null&&String(m.reason).trim()?m.reason:a.banReason);
        audit('appeal: kept ban',a.name,a.banCat+' · '+String(a.banReason).slice(0,60));touch();return ok({})}
      return no('Pick lift or keep.')}
    case'admin.disguise':{const a=c.acct,d=a.disg&&typeof a.disg==='object'?a.disg:(a.disg={rb:true,bot:null});
      if(typeof m.rb==='boolean')d.rb=m.rb;
      if(m.bot==='off')d.bot=null;
      else if(m.bot&&typeof m.bot==='object'){const name=String(m.bot.name||'');if(!BOT_NAMES.includes(name))return no('Pick one of the bot names.');d.bot={name,look:lookFields(m.bot.look)}}
      touch();audit('disguise',a.name,d.bot?'as bot '+d.bot.name:'off'+(d.rb===false?', rainbow hidden':''));
      if(c.room){const r=rooms.get(c.room);c.p=profile(c,c.lastP);if(r)for(const x of r.members)x.send({t:'pupd',room:r.id,p:c.p})}
      c.send({t:'acct.push',disg:disgOf(a)});return ok({disg:disgOf(a),bots:BOT_NAMES})}
    case'admin.ac':return ok({list:db.ac.filter(f=>m.all||f.open).slice(-100).reverse()});
    case'admin.acclip':{const f=db.ac.find(x=>x.id===m.id);if(!f||!f.clip)return no('There is no recording for this one.');const tk=crypto.randomBytes(16).toString('hex');
      clipTickets.set(tk,{file:f.clip,exp:Date.now()+15*60e3});for(const [k,v] of clipTickets)if(v.exp<Date.now())clipTickets.delete(k);return ok({path:'/clip/'+tk})}
    case'admin.acdismiss':{const f=db.ac.find(x=>x.id===m.id);if(!f)return no('Not found.');f.open=false;f.action='looks fine';f.by=c.acct.name;
      if(f.clip){fs.unlink(path.join(CLIPS,f.clip),()=>{});clipMem.delete(f.clip);f.clip=null}audit('anti-cheat: dismissed',f.name,f.why);touch();return ok({})}
    case'admin.acrecord':{const t=conns.get(String(m.id||''));if(!t)return no('That player left.');const f=acReport(t,'staff request','asked by '+c.acct.name,true);return ok({id:f&&f.id})}
    case'admin.mute':{const a=acct();if(!a)return no('No account with that name.');if(guard(a))return;
      const mi=+m.minutes;if(!(mi>=0)||mi>525600)return no('Minutes must be between 0 (unmute) and 525600.');
      a.muted=mi>0?Date.now()+mi*60000:0;const oc=online.get(a.key);if(oc)oc.muteUntil=a.muted;audit(mi>0?'mute':'unmute',a.name,mi>0?mi+' min':'');touch();return ok({})}
    case'admin.fx':{const f=cleanFx(m.fx);if(!f)return no('Unknown effect.');if(f.k==='jackpot'&&lvl<2)return no('Only the owner can set jackpots.');
      const names=new Set((Array.isArray(m.names)?m.names:[]).slice(0,60).map(x=>key(x))),list=m.scope==='list';let n=0;
      for(const x of conns.values()){if(list){const a1=x.p?key(x.p.name):'',a2=x.acct?key(x.acct.name):'';if(!names.has(a1)&&!names.has(a2))continue}if(f.k==='jackpot'||f.k==='gold'){const until=f.v===false?0:Date.now()+(f.dur?f.dur*1000:6*36e5);if(f.k==='jackpot')x.jack=until;else x.gold=until}
        if(f.k==='spawn')x.spawnFx=['gem','gift','both'].includes(f.v)?{v:f.v,until:Date.now()+(f.dur?f.dur*1000:6*36e5)}:null;if(f.k==='rain')x.rainFx=Date.now()+(f.dur?f.dur*1000:30e3);if(f.k==='clear'){x.jack=0;x.gold=0;x.spawnFx=null;x.rainFx=0}if(f.k==='clear'){x.jack=0;x.gold=0}if(['speed','fly','size','god'].includes(f.k))x.fxAt=Date.now();
        x.send({t:'user.fx',fx:{...f,by:c.acct.name}});n++}
      audit('effect',list?'whitelist':'everyone',f.k+(f.v!==undefined?' '+f.v:''));return ok({n})}
    case'admin.poll':{if(poll)return no('A poll is already running.');const q=clean(m.q,90),a=clean(m.a,28),b=clean(m.b,28);if(!q||!a||!b)return no('Fill in the question and both options.');
      const secs=Math.floor(num(m.secs||30,10,180));
      poll={id:crypto.randomBytes(3).toString('hex'),q,a,b,by:c.acct.name,end:Date.now()+secs*1000,votes:new Map(),effA:cleanFx(m.effA),effB:cleanFx(m.effB)};
      poll.timer=setTimeout(endPoll,secs*1000);poll.iv=setInterval(()=>{const k=pollCounts();for(const x of conns.values())x.send({t:'user.pollcount',id:poll&&poll.id,counts:k})},1000);
      for(const x of conns.values())x.send({t:'user.poll',poll:{id:poll.id,q,a,b,by:poll.by,secs,left:secs}});audit('poll',q,a+' / '+b);return ok({})}
    case'admin.endpoll':{endPoll();return ok({})}
    case'admin.kick':{const t=conns.get(String(m.id||''));if(!t)return no('That player already left.');if(t.acct&&(t.acct.key===OWNER_KEY||(lvl<2&&t.acct.admin)))return no(t.acct.key===OWNER_KEY?'The owner cannot be kicked.':'Admins cannot kick other admins.');
      if(m.ban)bans.set(t.ip,Date.now()+LIM.banMs);audit('kick',t.p?t.p.name:t.id,m.ban?'address blocked 10 min':'');t.kill(1008,'removed');return ok({})}
    case'admin.delmsg':{const ch=String(m.ch||'');if(!GCH.includes(ch))return no('Unknown channel.');const i=ghist[ch].findIndex(x=>x.ts===m.ts&&x.from===m.from);if(i<0)return no('That message is already gone.');
      ghist[ch].splice(i,1);for(const x of conns.values())if(x.gch.has(ch))x.send({t:'g.del',ch,ts:m.ts,from:m.from});audit('delete message',m.from,'#'+ch);return ok({})}
    case'admin.clear':{const ch=String(m.ch||'');if(!GCH.includes(ch))return no('Unknown channel.');ghist[ch].length=0;for(const x of conns.values())if(x.gch.has(ch))x.send({t:'g.clear',ch});audit('clear channel','#'+ch,'');return ok({})}
    case'admin.announce':{if(ownerOnly())return;const text=clean(m.text,200);if(!text)return no('Type a message first.');const secs=int(m.secs,5,60,15);for(const x of conns.values())x.send({t:'user.announce',text,by:c.acct.name,secs});audit('announce','',text);return ok({})}
    case'admin.people':{const now=Date.now();const on=[];for(const x of conns.values()){const a=x.acct;on.push(a?{name:a.name,coins:a.coins|0,staff:staffOf(a),room:x.room&&rooms.get(x.room)?rooms.get(x.room).name:'',ip:lvl>=2?x.ip:'',id:x.id}:{name:'(browsing)',guest:true,id:x.id,ip:lvl>=2?x.ip:''})}
      const onKeys=new Set([...conns.values()].filter(x=>x.acct).map(x=>x.acct.key));
      const all=Object.values(db.accounts).sort((a,b)=>(b.seen||b.created||0)-(a.seen||a.created||0)).slice(0,1000)
        .map(a=>({name:a.name,coins:a.coins|0,xp:a.xp|0,staff:staffOf(a),online:onKeys.has(a.key),ban:a.ban>now?a.ban:0,perm:a.ban>=PERM,flagged:a.flagged?a.flagged.why:'',created:a.created,seen:a.seen||0}));
      return ok({online:on,all,total:Object.keys(db.accounts).length,ccu:ccuNow()})}
    case'admin.unflag':{const a=acct();if(!a)return no('No account with that name.');a.flagged=null;audit('clear flag',a.name,'');touch();return ok({})}
    case'admin.signout':{const a=acct();if(!a)return no('No account with that name.');if(guard(a))return;revokeTokens(a);for(const oc of allOf(a.key)){oc.send({t:'kicked',reason:'You were signed out by staff.'});oc.kill(1000,'signed out')}audit('force sign-out',a.name,'');touch();return ok({})}
    case'admin.setxp':{if(ownerOnly())return;const a=acct();if(!a)return no('No account with that name.');const amt=Math.floor(+m.xp);if(!Number.isFinite(amt)||amt<0||amt>1e7)return no('XP must be 0 to 10,000,000.');a.xp=amt;a.lastSync=Date.now();audit('set xp',a.name,String(amt));touch();pushTo(a,{t:'acct.push',xp:a.xp});return ok({xp:a.xp})}
    case'admin.title':{const a=acct();if(!a)return no('No account with that name.');if(!Array.isArray(a.titles))a.titles=[];const tt=clean(m.title,24);if(!tt)return no('Type a title.');
      if(m.remove){a.titles=a.titles.filter(x=>x!==tt);if(a.title===tt)a.title=''}else if(!a.titles.includes(tt))a.titles.push(tt);
      audit(m.remove?'remove title':'grant title',a.name,tt);touch();pushTo(a,{t:'acct.push',titles:a.titles,title:a.title});return ok({titles:a.titles})}
    case'admin.ipban':{if(ownerOnly())return;const ip=String(m.ip||'').trim().slice(0,60);
      if(m.remove&&ip){delete db.ipbans[ip];audit('ip unban',ip,'');touch();return ok({ipbans:ipbanList()})}
      if(m.list||!ip)return ok({ipbans:ipbanList()});
      const mins=int(m.mins,0,525600,0);db.ipbans[ip]=mins>0?Date.now()+mins*60000:true;
      for(const x of[...conns.values()])if(x.ip===ip)x.kill(1008,'blocked');audit('ip ban',ip,mins>0?mins+' min':'permanent');touch();return ok({ipbans:ipbanList()})}
    case'admin.devban':{if(ownerOnly())return;if(m.list)return ok({devbans:devbanList()});let devs=[cleanDev(m.dev)].filter(Boolean),nm='';
      if(!devs.length&&m.name){const a=acct();if(!a)return no('No account with that name.');for(const x of allOf(a.key))if(x.sig)noteSig(a,x.sig);devs=[...new Set([...(a.devs||[]),a.dev].filter(Boolean))];nm=a.name;if(!devs.length)return no(a.name+' has no device on record yet.')}
      if(!devs.length)return ok({devbans:devbanList()});
      if(m.remove){for(const d of devs)delete db.devBan[d];audit('device unban',nm||devs[0],devs.length+' device'+(devs.length===1?'':'s'))}
      else{const set=new Set(devs);for(const d of devs)db.devBan[d]=true;
        for(const x of conns.values()){if(!x.acct||isStaffAcct(x.acct))continue;if((x.sig&&x.sig.ids.some(id=>set.has(id)))||(db.devices[devs[0]]||[]).includes(x.acct.key)){x.send({t:'kicked',reason:'This device is blocked.'});x.kill(1000,'device blocked')}}
        audit('device ban',nm||devs[0],devs.length+' device'+(devs.length===1?'':'s'))}
      touch();return ok({devbans:devbanList(),n:devs.length})}
    case'admin.links':{const a=acct();if(!a)return no('No account with that name.');for(const x of allOf(a.key))if(x.sig)noteSig(a,x.sig);return ok({links:linksOf(a)})}
    case'admin.banlinked':{const a=acct();if(!a)return no('No account with that name.');if(!(a.ban>Date.now()))return no('Ban '+a.name+' first, then their linked accounts can get the same ban.');
      const who=m.who?key(String(m.who)):'';let n=0;
      for(const l of linksOf(a)){const b=db.accounts[key(l.name)];if(!b||l.ban||l.staff||!notOwner(b))continue;if(who?b.key!==who:l.how==='network')continue;if(b.key===OWNER_KEY||(lvl<2&&b.admin))continue;
        applyBan(b,a.ban,'Ban evasion','This account belongs to '+a.name+', who is banned.');b.flagged=null;n++;audit('ban linked account',b.name,'linked to '+a.name+' ('+l.how+')')}
      touch();return ok({n,links:linksOf(a)})}
    case'admin.reports':return ok({reports:db.reports.filter(r=>m.all||r.open).slice(-100).reverse()});
    case'admin.resolve':{const r=db.reports.find(x=>x.id===m.id);if(!r)return no('That report is gone.');const a0=db.accounts[r.tk],a=a0&&notOwner(a0)&&!(lvl<2&&a0.admin)?a0:null;
      if(m.action==='mute'&&a){a.muted=Date.now()+60*60000;const oc=online.get(a.key);if(oc)oc.muteUntil=a.muted}
      if(m.action==='ban'&&a){applyBan(a,Date.now()+24*3600e3,{cheating:'Cheating',harassment:'Harassment',name:'Inappropriate language',spam:'Spam'}[r.reason]||'Other',r.note||null)}
      r.open=false;r.action=String(m.action||'dismiss');audit('report '+r.action,r.target,r.reason);touch();return ok({})}
    case'admin.setadmin':{if(ownerOnly())return;const a=acct();if(!a)return no('No account with that name.');if(!notOwner(a))return no('The owner is already the owner.');
      a.admin=!!m.on;audit(a.admin?'make admin':'remove admin',a.name,'');touch();pushTo(a,{t:'user.update',user:userView(a)});return ok({admin:a.admin})}
    case'admin.audit':return ok({log:db.audit.slice(-100).reverse()});
    case'admin.dms':{const who=m.name?db.accounts[key(clean(m.name,24))]:null;if(m.name&&!who)return no('No account with that name.');const out=[];
      for(const k in db.dm){const cv=db.dm[k];if(who&&!cv.a.includes(who.key))continue;const last=cv.m[cv.m.length-1];out.push({a:(db.accounts[cv.a[0]]||{}).name||cv.a[0],b:(db.accounts[cv.a[1]]||{}).name||cv.a[1],n:cv.m.length,at:cv.at,last:last?last.t:''})}
      out.sort((x,y)=>y.at-x.at);return ok({list:out.slice(0,150)})}
    case'admin.dmlog':{const A=db.accounts[key(clean(m.a,24))],B=db.accounts[key(clean(m.b,24))];if(!A||!B)return no('No such conversation.');const cv=db.dm[dmKey(A,B)];if(!cv)return no('No such conversation.');
      audit('read dms',A.name+' / '+B.name,'');touch();return ok({msgs:dmView(cv,A)})}
    case'admin.event':{if(ownerOnly())return;if(eventRoom&&rooms.has(eventRoom.id))return ok({code:eventRoom.code,again:true});
      const id='r'+crypto.randomBytes(5).toString('hex');eventRoom={id,kind:'event',name:'Wheel of Fortune',max:KINDS.event.max,priv:true,code:code(),members:new Set(),master:null,locked:false,ownerKey:c.acct.key,by:c.acct.name};
      rooms.set(id,eventRoom);audit('event','','start');
      setTimeout(()=>{for(const x of conns.values())if(x!==c)eventInvite(x)},1500);return ok({code:eventRoom.code})}
    case'admin.eventend':{if(ownerOnly())return;if(eventRoom){for(const x of eventRoom.members)x.send({t:'user.eventend'});eventRoom=null}return ok({})}
  }
}

const NEED_ACCT=process.env.GUEST_MODE!=='1';
async function handle(c,m){
  const t=m.t;
  if(NEED_ACCT&&!c.acct&&!/^(auth|reset|email|areq|ac)\./.test(t)&&t!=='site.catch'){if(m.req)c.send({t:'gate.res',req:m.req,ok:false,err:'Sign in or create an account first.'});return}
  if(t.startsWith('auth.'))return authMsg(c,m);
  if(t==='wallet.sync')return walletSync(c,m);
  if(t.startsWith('econ.')||t.startsWith('casino.'))return econMsg(c,m);
  if(t.startsWith('ac.'))return;
  if(t.startsWith('wd.'))return WILD&&WILD.msg(c,m);
  if(t.startsWith('td.'))return TD&&TD.msg(c,m);
  if(t.startsWith('dg.'))return DG&&DG.msg(c,m);
  if(t.startsWith('kt.'))return KT&&KT.msg(c,m);
  if(t.startsWith('pz.'))return PZ&&PZ.msg(c,m);
  if(t.startsWith('cy.'))return CY&&CY.msg(c,m);
  if(t.startsWith('spawn.'))return spawnMsg(c,m);
  if(t==='ban.appeal')return appealMsg(c,m);
  if(t==='gift')return gift(c,m);
  if(t==='poll.vote'){if(poll&&Date.now()<poll.end&&(m.c==='a'||m.c==='b'))poll.votes.set(c.acct?'a:'+c.acct.key:'c:'+c.id,m.c);return}
  if(t.startsWith('admin.'))return adminMsg(c,m);
  if(t.startsWith('email.'))return emailMsg(c,m);
  if(t.startsWith('reset.'))return resetMsg(c,m);
  if(t==='report')return reportMsg(c,m);
  if(t.startsWith('friend.'))return friendMsg(c,m);
  if(t.startsWith('dm.'))return dmMsg(c,m);
  if(t.startsWith('gc.'))return gcMsg(c,m);
  if(t.startsWith('call.'))return callMsg(c,m);
  if(t.startsWith('g.'))return globalMsg(c,m);
  if(/^(sv|place|pl|ch|vd|site|adm|spy|lb|chest|ref|fb|areq|gm|quest|push|ai)\./.test(t)){if(c.acct)curActor=c.acct.name;return FX&&FX.handle(c,m)}
  if(t==='stat.play'){const id=String(m.id||'').toLowerCase().replace(/[^a-z0-9_-]/g,'').slice(0,48);if(!id)return;if(!db.site||typeof db.site!=='object')db.site={};const P=db.site.plays=db.site.plays&&typeof db.site.plays==='object'?db.site.plays:{};if(Object.keys(P).length<6000||P[id]!=null)P[id]=(P[id]|0)+1;const D=db.site.playday=db.site.playday&&typeof db.site.playday==='object'?db.site.playday:{};const dk=new Date().toISOString().slice(0,10);D[dk]=(D[dk]|0)+1;if(c.acct&&FX&&FX.onPlay)try{FX.onPlay(c,id)}catch(e){}touch();return}
  if(t==='who'){c.send({t:'rooms',rooms:[...rooms.values()].filter(r=>!r.priv&&!r.locked).map(pub)});return}
  if(t==='party.create'){partyLeave(c);const pa={code:pcode(),leader:c.id,members:new Map([[c.id,{name:clean(m.name,20)||'Player'}]]),room:null};parties.set(pa.code,pa);c.party=pa.code;partySend(pa);return}
  if(t==='party.join'){const pa=parties.get(clean(m.code,5).toUpperCase());if(!pa)return c.send({t:'notice',text:'There is no party with that code.'});if(pa.members.has(c.id))return;if(pa.members.size>=8)return c.send({t:'notice',text:'That party is full.'});partyLeave(c);pa.members.set(c.id,{name:clean(m.name,20)||'Player'});c.party=pa.code;partySend(pa);return}
  if(t==='party.leave'){partyLeave(c);return}
  if(t==='party.open'){const pa=c.party&&parties.get(c.party);if(!pa||pa.leader!==c.id)return;pa.open=!!m.v;partySend(pa);partyPresence(pa);return}
  if(t==='party.joinfriend'){
    const a=c.acct;if(!a)return c.send({t:'notice',text:'Sign in to join a friend\'s party.'});const o=db.accounts[key(clean(m.name,24))];
    if(!o||a.friends[o.key]!=='friend')return c.send({t:'notice',text:'You can only join a friend\'s party.'});
    const oc=online.get(o.key),pa=oc&&oc.party&&parties.get(oc.party);if(!pa)return c.send({t:'notice',text:o.name+' is not in a party right now.'});
    const invited=m.code&&clean(m.code,5).toUpperCase()===pa.code;if(!pa.open&&!invited)return c.send({t:'notice',text:o.name+'\'s party is not open to friends.'});
    if(pa.members.has(c.id))return;if(pa.members.size>=8)return c.send({t:'notice',text:'That party is full.'});
    partyLeave(c);pa.members.set(c.id,{name:a.name});c.party=pa.code;partySend(pa);partyPresence(pa);return}
  if(t==='party.invite'){const pa=c.party&&parties.get(c.party);if(!pa||!pa.members.has(c.id))return;const nm=key(clean(m.target,24));
    for(const x of conns.values()){if(x===c||x.party===pa.code)continue;const n1=x.acct?key(x.acct.name):'',n2=x.p?key(x.p.name):'';if(nm&&(n1===nm||n2===nm)){x.send({t:'user.partyinv',from:pa.members.get(c.id).name,code:pa.code});return c.send({t:'notice',text:'Invite sent.'})}}
    return c.send({t:'notice',text:'That player is not online.'})}
  if(t==='party.go'){const pa=c.party&&parties.get(c.party);if(!pa||pa.leader!==c.id)return;const g=clean(m.game,24);pa.room=null;for(const id of pa.members.keys()){const x=conns.get(id);if(x)x.send({t:'user.partygo',game:g,code:pa.code,leader:pa.members.get(c.id).name})}return}
  if((t==='join'||t==='quick'||t==='joincode')&&c.acct&&c.acct.ban>Date.now())return c.send({t:'deny',room:m.room,req:m.req,ban:c.acct.ban,err:'You are banned from multiplayer for '+banLeft(c.acct.ban-Date.now())+'.'});
  if(t==='join'){
    const id=String(m.room||'');if(!/^r[a-z0-9]{4,12}$/.test(id))return;
    let room=rooms.get(id);
    if(!room){
      const me=m.meta||{};if(!KINDS[me.kind])return;
      if(rooms.size>=200)return c.send({t:'deny',room:id,err:'The server is busy. Try again soon.'});
      const K=KINDS[me.kind];
      room={id,kind:me.kind,name:clean(me.name,24)||K.label,max:Math.floor(num(me.max||K.max,2,K.max)),priv:!!me.priv,code:code(),members:new Set(),master:null,chat:[]};
      rooms.set(id,room);
    }
    enter(c,room,m.p,null);return;
  }
  if(t==='quick'){
    const K=KINDS[m.kind];if(!K)return;
    const pa=m.party?parties.get(clean(m.party,5).toUpperCase()):null;let room=null;
    if(pa&&pa.members.has(c.id)&&pa.room){const pr=rooms.get(pa.room);if(pr&&pr.kind===m.kind&&open(pr))room=pr}
    if(!room)room=[...rooms.values()].filter(r=>r.kind===m.kind&&open(r)).sort((a,b)=>b.members.size-a.members.size)[0];
    if(!room){
      if(rooms.size>=200)return c.send({t:'deny',req:m.req,err:'The server is busy. Try again soon.'});
      const used=new Set([...rooms.values()].map(r=>r.name));let n=1;while(used.has(K.label+' '+n))n++;
      room={id:'r'+crypto.randomBytes(5).toString('hex'),kind:m.kind,name:K.label+' '+n,max:K.max,priv:false,code:code(),members:new Set(),master:null,chat:[]};rooms.set(room.id,room);
    }
    if(enter(c,room,m.p,m.req)!==false&&pa&&pa.members.has(c.id))pa.room=room.id;return;
  }
  if(t==='joincode'){
    const cd=clean(m.code,5).toUpperCase(),room=[...rooms.values()].find(r=>r.code===cd);
    if(!room)return c.send({t:'deny',req:m.req,err:'No room with that code.'});
    enter(c,room,m.p,m.req);return;
  }
  if(!c.room)return;const room=rooms.get(c.room);if(!room)return;
  if(t==='leave'){leaveRoom(c);return}
  if(t==='lock'){if(room.master===c)room.locked=true;return}
  if(t==='state'&&m.s){
    const s=m.s,o={x:Math.round(num(s.x,-200,2600)),y:Math.round(num(s.y,-200,2600)),dir:Math.round(num(s.dir,0,3)),mv:!!s.mv,wk:+num(s.wk,0,100).toFixed(2),sz:+num(s.sz||1,0.3,4).toFixed(2)};
    broadcast(room,{t:'state',room:room.id,from:c.id,s:o},c);if(room.recs)recPush(room,c,'s',[o.x,o.y,o.dir,o.mv?1:0,o.sz]);return;
  }
  if(t==='chat'){
    const now=Date.now();c.ctok=Math.min(LIM.chatBurst,c.ctok+(now-c.clast)/1000*LIM.chatPerSec);c.clast=now;
    if(c.ctok<1){c.send({t:'notice',text:'You are chatting too fast.'});return}
    if(c.muteUntil>now||(c.acct&&c.acct.muted>now)){c.send({t:'notice',text:'You are muted.'});return}
    if(c.acct&&c.acct.ban>now){c.send({t:'notice',text:'You are banned from chat for '+banLeft(c.acct.ban-now)+'.'});return}
    const text=sChat(m.text);if(!text)return;c.ctok--;
    room.chat.push({from:c.p?c.p.name:'?',text,ts:now});if(room.chat.length>30)room.chat.shift();recPush(room,c,'c',text);
    broadcast(room,{t:'chat',room:room.id,from:c.id,text},c);return;
  }
  if(t==='rpc'){
    const name=String(m.name||'');if(!/^[a-z][\w.]{0,30}$/.test(name))return;
    let args=m.args;const len=args===undefined?0:JSON.stringify(args).length;if(len>LIM.rpcMax)return;
    const out={t:'rpc',room:room.id,from:c.id,name,args},tg=String(m.target||'others');
    if(HOST_ONLY.has(name)&&room.master!==c){const h=c.fakeHost||(c.fakeHost=[]);h.push(Date.now());while(h.length&&Date.now()-h[0]>10e3)h.shift();
      if(h.length>=3)acFlag(c,'fake host messages','sent "'+name+'" '+h.length+' times while not the host')}
    if(len<12000){const L=room.lastRpc||(room.lastRpc={});if(name in L||Object.keys(L).length<40)L[name]=args}
    if(room.recs)recPush(room,c,'r',[name,tg.length>12?'p':tg,args],len>1500?len:0);
    if(tg==='master'){if(room.master&&room.master!==c)room.master.send(out)}
    else if(tg==='others'||tg==='all')broadcast(room,out,c);
    else{for(const x of room.members)if(x.id===tg&&x!==c)x.send(out)}
    return;
  }
}

const PUB=path.join(__dirname,'public');
const ADMIN_PAGE=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Excalibur admin</title>
<style>body{font:15px system-ui;background:#0b1230;color:#e8ecf6;margin:0;padding:20px;max-width:900px;margin:auto}input,button{font:inherit;padding:8px 12px;border-radius:8px;border:1px solid #33407a;background:#16204a;color:#fff}button{cursor:pointer}
.r{background:#121a3d;border:1px solid #2a3770;border-radius:12px;padding:12px;margin:10px 0}.m{color:#9aa6cf;font-size:13px}pre{white-space:pre-wrap;background:#0a0f26;padding:8px;border-radius:8px;font-size:12px}</style>
<h1>Reports</h1><p><input id=t type=password placeholder="Admin token" size=36> <button onclick=load()>Load</button> <label class=m><input type=checkbox id=a> include closed</label></p><div id=o></div>
<script>
const q=(s)=>document.querySelector(s);
async function load(){const t=q('#t').value,r=await fetch('/admin/reports?token='+encodeURIComponent(t)+(q('#a').checked?'&all=1':''));const o=q('#o');o.textContent='';
if(!r.ok){o.textContent='Wrong token.';return}const l=await r.json();if(!l.length)o.textContent='No open reports.';
for(const x of l){const d=document.createElement('div');d.className='r';const h=document.createElement('b');h.textContent=x.target+(x.acct?' (account)':' (guest)')+'  -  '+x.reason;const m=document.createElement('div');m.className='m';
m.textContent='reported by '+x.byName+' at '+new Date(x.ts).toLocaleString()+(x.room?'  in '+x.room.name:'')+(x.open?'':'  [closed: '+x.action+']');d.append(h,m);
if(x.note){const n=document.createElement('div');n.textContent='"'+x.note+'"';d.append(n)}
if(x.evidence&&x.evidence.length){const p=document.createElement('pre');p.textContent=x.evidence.map(e=>e.from+': '+e.text).join('\\n');d.append(p)}
if(x.open)for(const[a,l2]of[['dismiss','Dismiss'],['mute','Mute 1h'],['ban','Suspend 24h']]){const b=document.createElement('button');b.textContent=l2;b.style.marginRight='6px';
b.onclick=async()=>{await fetch('/admin/report?token='+encodeURIComponent(t)+'&id='+x.id+'&action='+a,{method:'POST'});load()};d.append(b)}
o.append(d)}}
</script>`;
const LIB=path.resolve(process.env.GAMES_DIR||__dirname);
const MIME={html:'text/html; charset=utf-8',htm:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',mjs:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',json:'application/json; charset=utf-8',
  txt:'text/plain; charset=utf-8',xml:'application/xml',csv:'text/csv',md:'text/plain; charset=utf-8',webmanifest:'application/manifest+json',
  png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',webp:'image/webp',avif:'image/avif',svg:'image/svg+xml',ico:'image/x-icon',bmp:'image/bmp',
  mp3:'audio/mpeg',ogg:'audio/ogg',oga:'audio/ogg',wav:'audio/wav',flac:'audio/flac',m4a:'audio/mp4',aac:'audio/aac',mp4:'video/mp4',webm:'video/webm',ogv:'video/ogg',
  wasm:'application/wasm',swf:'application/x-shockwave-flash',ttf:'font/ttf',otf:'font/otf',woff:'font/woff',woff2:'font/woff2',glb:'model/gltf-binary',gltf:'model/gltf+json'};
const NEVER=new Set(['data','.git','node_modules','server.js','features.js','package.json','package-lock.json','.env','render.yaml','wildsrv.js','tdsrv.js','dgsrv.js','kartsrv.js','plazasrv.js','citysrv.js','webproxy.js','supabase.sql','.gitignore','README.md']);
let libCache={at:0,games:[],dirs:new Set(['icons','sounds']),paid:new Map(),thumbs:new Set()};
const PLAYHTML="<!doctype html>\n<html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Game</title>\n<style>html,body{margin:0;width:100%;height:100%;background:#000;overflow:hidden}iframe{border:0;width:100%;height:100%;display:block}\n#msg{position:fixed;inset:0;display:grid;place-items:center;color:#F4F4F5;font:15px system-ui,sans-serif;text-align:center;padding:24px}\n#msg i{width:34px;height:34px;border-radius:50%;border:3px solid #232327;border-top-color:#FFC933;display:inline-block;animation:s .8s linear infinite;margin-bottom:12px}@keyframes s{to{transform:rotate(1turn)}}</style></head>\n<body><div id=\"msg\"><div><i></i><div>Loading the game</div></div></div>\n<script>\n(async function(){\n  var q=new URLSearchParams(location.search),url=q.get('u')||'',id=(q.get('id')||'game').replace(/[^a-z0-9-]/gi,'').slice(0,60),msg=document.getElementById('msg');\n  function fail(t){msg.innerHTML='';var d=document.createElement('div');d.textContent=t;msg.appendChild(d)}\n  if(!/^https:\\/\\//i.test(url)){fail('This game has no address.');return}\n  var KEY='wg:'+id,saved={};try{saved=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){}\n  var text='';\n  try{var gq=await fetch(location.origin+'/gframe?u='+encodeURIComponent(url),{cache:'no-store'});var gj=await gq.json();if(gj&&gj.frame){var df=document.createElement('iframe');df.src=url;df.setAttribute('sandbox','allow-scripts allow-same-origin allow-pointer-lock allow-forms allow-popups allow-modals allow-orientation-lock allow-downloads');df.allow='autoplay; fullscreen; gamepad; clipboard-write; accelerometer; gyroscope';df.allowFullscreen=true;df.onload=function(){msg.remove()};document.body.appendChild(df);return}}catch(e){}\n  async function grab(target,fc){var ac=new AbortController(),t=setTimeout(function(){ac.abort()},20000);try{var r=await fetch(target,fc?{cache:'force-cache',signal:ac.signal}:{signal:ac.signal});if(!r.ok)throw new Error(r.status);return await r.text()}finally{clearTimeout(t)}}\n  try{text=await grab(url,1)}catch(e){try{text=await grab(location.origin+'/gfetch?u='+encodeURIComponent(url),0)}catch(e2){fail('The game could not be downloaded. Check your connection and try again.');return}}\n  var html='',m=text.match(/<Content[^>]*type=[\"']html[\"'][^>]*>\\s*<!\\[CDATA\\[([\\s\\S]*?)\\]\\]>/i)||text.match(/<!\\[CDATA\\[([\\s\\S]*?)\\]\\]>/i);\n  if(m)html=m[1].trim();else{var i=text.search(/<!DOCTYPE\\s+html|<html[\\s>]/i);html=i>=0?text.slice(i):text}\n  var dir=url.replace(/[?#].*$/,'').replace(/[^\\/]*$/,'');\n  var shim='<script>(function(){var D='+JSON.stringify(saved).replace(/</g,'\\\\u003c')+';function S(o,k){return{getItem:function(n){n=String(n);return Object.prototype.hasOwnProperty.call(o,n)?o[n]:null},setItem:function(n,v){o[String(n)]=String(v);k&&parent.postMessage({wgSave:o},\"*\")},removeItem:function(n){delete o[String(n)];k&&parent.postMessage({wgSave:o},\"*\")},clear:function(){for(var n in o)delete o[n];k&&parent.postMessage({wgSave:o},\"*\")},key:function(i){return Object.keys(o)[i]||null},get length(){return Object.keys(o).length}}}'+\n    'try{Object.defineProperty(window,\"localStorage\",{value:S(D,1),configurable:true})}catch(e){}try{Object.defineProperty(window,\"sessionStorage\",{value:S({},0),configurable:true})}catch(e){}'+\n    'var C=\"\";try{Object.defineProperty(Document.prototype,\"cookie\",{get:function(){return C},set:function(v){var p=String(v).split(\";\")[0];C=C?C+\"; \"+p:p},configurable:true})}catch(e){}})();\\x3c/script>';\n  var swf=html.match(/(?:src|value|data)=['\"]((?:https?:)?\\/\\/[^'\"]+\\.swf(?:\\?[^'\"]*)?)['\"]/i)||html.match(/(https?:\\/\\/[^\"'\\s]+\\.swf)/i);\n  if(swf){var su=swf[1];if(su.indexOf('//')===0)su='https:'+su;\n    html='<!doctype html><html><head><meta charset=\"utf-8\"><style>html,body{margin:0;width:100%;height:100%;background:#000;overflow:hidden}</style><script src=\"https://unpkg.com/@ruffle-rs/ruffle\">\\x3c/script></head><body><script>'+\n      'addEventListener(\"load\",function(){if(!window.RufflePlayer){document.body.innerHTML=\"<p style=\\\\\"color:#fff;font:15px sans-serif;padding:20px\\\\\">This Flash game needs Ruffle, which did not load.</p>\";return}var p=RufflePlayer.newest().createPlayer();p.style.cssText=\"position:absolute;inset:0;width:100%;height:100%\";document.body.appendChild(p);p.load('+JSON.stringify(su)+')})\\x3c/script></body></html>'}\n  shim+='<script src=\"'+location.origin+'/xbridge.js\">\\x3c/script>';\n  var base=/<base\\s/i.test(html)?'':'<base href=\"'+dir.replace(/\"/g,'%22')+'\">';\n  if(/<head[^>]*>/i.test(html))html=html.replace(/<head[^>]*>/i,function(h){return h+base+shim});else html=base+shim+html;\n  addEventListener('message',function(e){if(e.source===f.contentWindow&&e.data&&e.data.wgSave&&typeof e.data.wgSave==='object'){try{var s=JSON.stringify(e.data.wgSave);if(s.length<4e6)localStorage.setItem(KEY,s)}catch(x){}}});\n  var f=document.createElement('iframe');\n  f.setAttribute('sandbox','allow-scripts allow-pointer-lock allow-forms allow-popups allow-modals allow-orientation-lock');\n  f.allow='autoplay; fullscreen; gamepad; clipboard-write';f.allowFullscreen=true;f.srcdoc=html;\n  f.onload=function(){msg.remove()};document.body.appendChild(f);\n})();\n</script></body></html>\n";
const TSEC=crypto.randomBytes(32);
function mkTicket(id){const exp=Date.now()+12*3600e3,s=crypto.createHmac('sha256',TSEC).update(id+'.'+exp).digest('base64url').slice(0,32);return exp+'.'+s}
function okTicket(tk,id){const m=/^(\d{10,16})\.([A-Za-z0-9_-]{32})$/.exec(String(tk||''));if(!m||+m[1]<Date.now())return false;
  const s=crypto.createHmac('sha256',TSEC).update(id+'.'+m[1]).digest('base64url').slice(0,32);return crypto.timingSafeEqual(Buffer.from(s),Buffer.from(m[2]))}
const cookieOf=(req,name)=>{for(const part of String(req.headers.cookie||'').split(';')){const i=part.indexOf('=');if(i>0&&part.slice(0,i).trim()===name)return part.slice(i+1).trim()}return''};
const gfCache=new Map();
function gameUrlListed(url){try{for(const g of library().games)if(g.url===url)return true}catch(e){}return false}
const gframeCache=new Map();
async function gframe(req,res,url){
  const out=o=>{res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(o))};
  if(!/^https:\/\/[^\s"'<>]+$/i.test(url)||url.length>500||!gameUrlListed(url))return out({frame:false});
  let host='';try{host=new URL(url).hostname}catch(e){return out({frame:false})}
  if(/(^|\.)jsdelivr\.net$|githack\.com$|githubusercontent\.com$/.test(host))return out({frame:false});
  const hit=gframeCache.get(host);if(hit&&Date.now()-hit.at<36e5)return out({frame:hit.frame});
  let frame=false;
  if(typeof fetch==='function'){try{const ac=new AbortController(),t=setTimeout(()=>{try{ac.abort()}catch(e){}},12000);
    let r;try{r=await fetch(url,{redirect:'follow',headers:{'user-agent':'Mozilla/5.0','accept':'text/html,*/*'},signal:ac.signal})}finally{clearTimeout(t)}
    const xfo=String(r.headers.get('x-frame-options')||'').toLowerCase(),csp=String(r.headers.get('content-security-policy')||'').toLowerCase(),ct=String(r.headers.get('content-type')||'').toLowerCase();
    const fa=/frame-ancestors\s+([^;]*)/.exec(csp);
    frame=r.ok&&/text\/html/.test(ct)&&!/deny|sameorigin/.test(xfo)&&!(fa&&!/\*/.test(fa[1]));
    try{r.body&&r.body.cancel&&r.body.cancel()}catch(e){}}catch(e){frame=false}}
  gframeCache.set(host,{at:Date.now(),frame});out({frame})}
async function gfetch(req,res,url){
  res.setHeader('Access-Control-Allow-Origin','*');
  if(!/^https:\/\/[^\s"'<>]+$/i.test(url)||url.length>500){res.writeHead(400);return res.end('bad url')}
  let host='';try{host=new URL(url).hostname}catch(e){}
  if(!host||host==='localhost'||/^(127\.|10\.|0\.|169\.254\.|192\.168\.|::1)/.test(host)||/^172\.(1[6-9]|2\d|3[01])\./.test(host)){res.writeHead(400);return res.end('blocked')}
  if(!gameUrlListed(url)){res.writeHead(403);return res.end('not a listed game')}
  const hit=gfCache.get(url);if(hit&&Date.now()-hit.at<6e5){res.writeHead(200,{'Content-Type':hit.ctype,'Access-Control-Allow-Origin':'*','Cache-Control':'public, max-age=600'});return res.end(hit.body)}
  if(typeof fetch!=='function'){res.writeHead(501);return res.end('no fetch')}
  try{const ac=new AbortController(),t=setTimeout(()=>{try{ac.abort()}catch(e){}},20000);
    let up;try{up=await fetch(url,{redirect:'follow',headers:{'user-agent':'Mozilla/5.0','accept':'*/*'},signal:ac.signal})}finally{clearTimeout(t)}
    if(!up.ok){res.writeHead(502);return res.end('upstream '+up.status)}
    const buf=Buffer.from(await up.arrayBuffer());if(buf.length>5*1048576){res.writeHead(413);return res.end('too big')}
    const ctype=up.headers.get('content-type')||'text/html; charset=utf-8';
    if(gfCache.size>400)gfCache.clear();gfCache.set(url,{at:Date.now(),body:buf,ctype});
    res.writeHead(200,{'Content-Type':ctype,'Access-Control-Allow-Origin':'*','Cache-Control':'public, max-age=600','X-Content-Type-Options':'nosniff'});return res.end(buf)}
  catch(e){res.writeHead(504);return res.end('fetch failed')}}
function library(){
  const sig=((db.site&&db.site.gamesHide||[]).length)+':'+((db.site&&db.site.gamesAdd||[]).length);
  if(Date.now()-libCache.at<15e3&&libCache.sig===sig)return libCache;
  const dirs=new Set(['icons','sounds']);let games=[],err='';
  let j0={};
  try{const j=JSON.parse(fs.readFileSync(path.join(LIB,'games.json'),'utf8'));j0=j&&typeof j==='object'?j:{};
    const seen=new Set();
    games=(Array.isArray(j)?j:j.games||[]).filter(x=>x&&typeof x.name==='string'&&(typeof x.path==='string'||(typeof x.url==='string'&&/^https:\/\/[^\s"'<>]+$/i.test(x.url)))).slice(0,3000).map(x=>({
      id:String(x.id||x.name).toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0,40),name:String(x.name).slice(0,60),path:typeof x.path==='string'?String(x.path).replace(/^\/+/,''):'',url:typeof x.path==='string'?'':String(x.url).slice(0,500),
      thumb:typeof x.thumb==='string'?x.thumb.replace(/^\/+/,''):'',price:0,desc:typeof x.desc==='string'?x.desc.slice(0,200):'',cat:typeof x.cat==='string'?x.cat.slice(0,24):'Arcade',nw:!!x.new,tags:Array.isArray(x.tags)?x.tags.slice(0,10).map(String):[]})).filter(g=>!seen.has(g.id)&&seen.add(g.id));
    for(const f of Array.isArray(j.folders)?j.folders.slice(0,50):[]){const top=String(f).replace(/^\/+|\/+$/g,'').split('/')[0];if(top&&!NEVER.has(top)&&!top.startsWith('.'))dirs.add(top)}
    for(const g of games)for(const f of[g.path,g.thumb]){if(!f)continue;const top=f.split('/')[0];if(top&&f.includes('/')&&!NEVER.has(top)&&!top.startsWith('.'))dirs.add(top)}}
  catch(e){err=e.code==='ENOENT'?'':e.message}
  const Sx=db.site||{};
  const hide=new Set(Array.isArray(Sx.gamesHide)?Sx.gamesHide:[]);if(hide.size)games=games.filter(g=>!hide.has(g.id));
  {const ids=new Set(games.map(g=>g.id));for(const cu of Array.isArray(Sx.gamesAdd)?Sx.gamesAdd:[]){if(!cu||!cu.name||typeof cu.url!=='string'||!/^https:\/\/[^\s"'<>]+$/i.test(cu.url))continue;
    const id=String(cu.id||cu.name).toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0,40);if(!id||ids.has(id))continue;ids.add(id);
    const thumb=typeof cu.thumb==='string'?cu.thumb.replace(/^\/+/,''):'';games.push({id,name:String(cu.name).slice(0,60),path:'',url:String(cu.url).slice(0,500),thumb,price:0,desc:typeof cu.desc==='string'?cu.desc.slice(0,200):'',cat:typeof cu.cat==='string'?cu.cat.slice(0,24):'Arcade',tags:[]});
    if(thumb&&thumb.includes('/')){const top=thumb.split('/')[0];if(top&&!NEVER.has(top)&&!top.startsWith('.'))dirs.add(top)}}}
  const by=new Map();for(const g of games){if(!g.path)continue;const top=g.path.includes('/')?g.path.split('/')[0]:'';if(!top)continue;(by.get(top)||by.set(top,[]).get(top)).push(g)}
  const paid=new Map(),thumbs=new Set(games.map(g=>g.thumb).filter(Boolean));
  for(const[top,L]of by)if(L.length===1&&L[0].price>0&&!(Array.isArray(j0.folders)&&j0.folders.some(f=>String(f).replace(/^\/+|\/+$/g,'').split('/')[0]===top)))paid.set(top,L[0]);
  libCache={at:Date.now(),sig:((db.site&&db.site.gamesHide||[]).length)+':'+((db.site&&db.site.gamesAdd||[]).length),games,dirs,err,paid,thumbs};return libCache}
function iconList(){try{return fs.readdirSync(path.join(LIB,'icons')).filter(f=>/\.(ico|png|svg|gif|jpe?g|webp)$/i.test(f)).sort().slice(0,200)}catch(e){return[]}}
function sendFile(req,res,file,st){
  const ext=path.extname(file).slice(1).toLowerCase(),type=MIME[ext]||'application/octet-stream',etag='W/"'+st.size.toString(36)+'-'+Math.floor(st.mtimeMs).toString(36)+'"';
  const h={'Content-Type':type,'ETag':etag,'Last-Modified':st.mtime.toUTCString(),'Accept-Ranges':'bytes','Cache-Control':/^html?$/.test(ext)?'no-cache':'public, max-age=86400'};
  if(req.headers['if-none-match']===etag){res.writeHead(304,h);return res.end()}
  let start=0,end=st.size-1,code=200;const rg=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range||'');
  if(rg&&st.size){if(rg[1]===''){start=Math.max(0,st.size-(+rg[2]||0))}else{start=+rg[1];if(rg[2]!=='')end=Math.min(end,+rg[2])}
    if(start>end||start>=st.size){res.writeHead(416,{'Content-Range':'bytes */'+st.size});return res.end()}code=206;h['Content-Range']='bytes '+start+'-'+end+'/'+st.size}
  h['Content-Length']=st.size?end-start+1:0;res.writeHead(code,h);
  if(req.method==='HEAD'||!st.size)return res.end();
  const rs=fs.createReadStream(file,{start,end});rs.on('error',()=>res.destroy());rs.pipe(res)}
function serveLib(req,res,p){
  let rel;try{rel=decodeURIComponent(p).replace(/^\/+/,'')}catch(e){return false}
  if(!rel||rel.includes('\0')||rel.includes('\\'))return false;
  const parts=rel.split('/');if(parts.some(x=>x==='..'||x==='.'||x.startsWith('.')))return false;
  const LB=library();if(!LB.dirs.has(parts[0]))return false;
  const pg=LB.paid.get(parts[0]);
  if(pg&&!LB.thumbs.has(rel)){
    const ck='xg_'+pg.id,q=new URL(req.url,'http://x').searchParams.get('xt');
    if(q&&okTicket(q,pg.id))res.setHeader('Set-Cookie',ck+'='+q+'; Path=/'+encodeURIComponent(parts[0])+'/; Max-Age=43200; HttpOnly; SameSite=Lax');
    else if(!okTicket(cookieOf(req,ck),pg.id)){res.writeHead(403,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
      res.end('<!doctype html><meta charset="utf-8"><title>Locked</title><body style="margin:0;display:grid;place-items:center;height:100vh;background:#000;color:#F4F4F5;font:16px system-ui,sans-serif;text-align:center"><div><h1 style="font-size:22px">This game is in the Store</h1><p style="color:#8F8F98">Buy it with coins on Excalibur, then open it from your Library.</p></div>');return true}}
  const file=path.resolve(LIB,rel);if(!file.startsWith(LIB+path.sep))return false;
  const nestRel=parts.length>1?parts[0]+'/'+rel:'';const nestFile=nestRel?path.resolve(LIB,nestRel):'';
  const serve=(f,st)=>{
    if(st.isDirectory()){if(!p.endsWith('/')){res.writeHead(301,{Location:p+'/'});return res.end()}
      const idx=path.join(f,'index.html');return fs.stat(idx,(e2,st2)=>{if(e2){res.writeHead(404);return res.end('not found')}sendFile(req,res,idx,st2)})}
    sendFile(req,res,f,st)};
  fs.stat(file,(e,st)=>{
    if(!e)return serve(file,st);
    if(nestFile&&nestFile.startsWith(LIB+path.sep))return fs.stat(nestFile,(e2,st2)=>{if(e2){res.writeHead(404,{'Content-Type':'text/plain'});return res.end('not found')}serve(nestFile,st2)});
    res.writeHead(404,{'Content-Type':'text/plain'});res.end('not found')});
  return true}
const secure=res=>{res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Frame-Options','SAMEORIGIN');res.setHeader('Strict-Transport-Security','max-age=31536000');res.setHeader('X-Permitted-Cross-Domain-Policies','none')};
const WEBPX=require('./webproxy.js')({mkTicket,okTicket,clientIp,allowed:()=>ALLOWED});
const server=http.createServer((req,res)=>{
  secure(res);const u=new URL(req.url,'http://x'),p=u.pathname;
  if(p==='/manifest.webmanifest'){res.writeHead(200,{'Content-Type':'application/manifest+json','Cache-Control':'public, max-age=3600'});return res.end(JSON.stringify({name:'Excalibur',short_name:'Excalibur',start_url:'/',scope:'/',display:'standalone',background_color:'#020B22',theme_color:'#020B22',icons:[{src:'/icon-192.png',sizes:'192x192',type:'image/png'},{src:'/icon-512.png',sizes:'512x512',type:'image/png'}]}))}
  if(p==='/sw.js'){res.writeHead(200,{'Content-Type':'application/javascript; charset=utf-8','Service-Worker-Allowed':'/','Cache-Control':'no-cache'});return res.end(require('fs').readFileSync(require('path').join(__dirname,'sw.js')))}
  if(p==='/healthz'){res.writeHead(200,{'Content-Type':'text/plain'});return res.end('ok')}
  if((p.startsWith('/scram/')||p.startsWith('/uv/')||p.startsWith('/libcurl/')||p.startsWith('/baremux/')||p.startsWith('/epoxy/')||p==='/api/webticket')&&WEBPX.http(req,res,p))return;
  if(p.startsWith('/clip/'))return clipServe(res,p.slice(6).replace(/[^0-9a-f]/g,''));
  if(p==='/play.html'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});return res.end(PLAYHTML)}
  if(p==='/gfetch'){return gfetch(req,res,u.searchParams.get('u')||'')}
  if(p==='/gframe'){return gframe(req,res,u.searchParams.get('u')||'')}
  if(p==='/games.json'){const L=library();res.writeHead(200,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-cache'});return res.end(JSON.stringify({games:L.games,err:L.err||undefined}))}
  if(p==='/icons.json'){res.writeHead(200,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-cache'});return res.end(JSON.stringify({icons:iconList()}))}
  if(['/favicon.ico','/apple-touch-icon.png','/icon-192.png','/icon-512.png'].includes(p)){const up=db.site&&db.site.appIcon;if(up&&up.data){res.writeHead(200,{'Content-Type':up.mime,'Cache-Control':'no-cache'});return res.end(Buffer.from(up.data,'base64'))}const f=path.join(__dirname,'appicon',p==='/favicon.ico'?'favicon.ico':p.slice(1));return fs.stat(f,(e,st)=>{if(e){res.writeHead(404);return res.end()}sendFile(req,res,f,st)})}
  if(FX&&FX.http(req,res,p))return;
  if((req.method==='GET'||req.method==='HEAD')&&serveLib(req,res,p))return;
  if(p.startsWith('/admin/')&&ADMIN.length>=24){
    const ip=clientIp(req);if(!authOk(ip)){res.writeHead(429);return res.end('slow down')}
    const tok=u.searchParams.get('token')||'',a=Buffer.from(tok),b=Buffer.from(ADMIN);
    if(a.length!==b.length||!crypto.timingSafeEqual(a,b)){const prev=curActor;curActor='security';audit('wrong admin token','/admin',ip);curActor=prev;res.writeHead(403);return res.end('no')}
    if(p==='/admin/status'){res.writeHead(200,{'Content-Type':'application/json'});return res.end(JSON.stringify({connections:conns.size,accounts:Object.keys(db.accounts).length,online:[...online.keys()],rooms:[...rooms.values()].map(r=>({id:r.id,name:r.name,kind:r.kind,priv:r.priv,master:r.master&&r.master.id,players:[...r.members].map(c=>({id:c.id,name:c.p&&c.p.name,acct:!!c.acct,ip:c.ip}))}))},null,1))}
    if(p==='/admin/reports'){res.writeHead(200,{'Content-Type':'application/json'});return res.end(JSON.stringify(db.reports.filter(r=>u.searchParams.get('all')==='1'||r.open).slice(-100).reverse()))}
    if(p==='/admin/report'&&req.method==='POST'){
      const r=db.reports.find(x=>x.id===u.searchParams.get('id'));if(!r){res.writeHead(404);return res.end('none')}
      const act=u.searchParams.get('action'),a0=db.accounts[r.tk],a=a0&&a0.key!==OWNER_KEY?a0:null;
      if(act==='mute'&&a)a.muted=Date.now()+60*60000;if(act==='ban'&&a){applyBan(a,Date.now()+24*3600e3)}
      r.open=false;r.action=act;touch();res.writeHead(200);return res.end('ok')}
    if(p==='/admin/ban'&&req.method==='POST'){const a=db.accounts[key(u.searchParams.get('name'))];if(!a||a.key===OWNER_KEY){res.writeHead(a?403:404);return res.end('no')}
      const h=+u.searchParams.get('hours')||0;applyBan(a,h>0?Date.now()+h*3600e3:0);touch();res.writeHead(200);return res.end(h>0?'banned':'unbanned')}
    if(p==='/admin/outbox'&&mailMode==='log'){res.writeHead(200,{'Content-Type':'application/json'});return res.end(JSON.stringify(outbox))}
    if(p==='/admin/kick'&&req.method==='POST'){const c=conns.get(u.searchParams.get('id')||'');if(!c){res.writeHead(404);return res.end('none')}bans.set(c.ip,Date.now()+LIM.banMs);c.kill(1008,'removed');res.writeHead(200);return res.end('kicked')}
    if(p==='/admin/mute'&&req.method==='POST'){const a=db.accounts[key(u.searchParams.get('name'))];if(!a){res.writeHead(404);return res.end('none')}a.muted=Date.now()+Math.max(0,+u.searchParams.get('minutes')||10)*60000;touch();res.writeHead(200);return res.end('muted')}
  }
  if(p==='/admin'&&ADMIN.length>=24){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});return res.end(ADMIN_PAGE)}
  if(p==='/'||p==='/index.html'){
    const tries=[path.join(PUB,'index.html'),path.join(__dirname,'index.html'),path.join(__dirname,'ExcaliburV2.html')];
    const next=i=>{if(i>=tries.length){res.writeHead(500,{'Content-Type':'text/plain'});return res.end('The game file was not found. Put index.html inside a folder named public next to server.js (or next to server.js itself).')}
      fs.readFile(tries[i],(e,d)=>{if(e)return next(i+1);if(!devCk(cookieOf(req,'xd'))){const id=crypto.randomBytes(12).toString('hex'),sec=req.socket.encrypted||/https/i.test(String(req.headers['x-forwarded-proto']||''));res.setHeader('Set-Cookie','xd='+id+'.'+devMac(id)+'; Path=/; Max-Age=315360000; HttpOnly; SameSite=Lax'+(sec?'; Secure':''))}res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache'});res.end(FX&&FX.ogFor?FX.ogFor(req,u,d):d)})};
    next(0);return;
  }
  res.writeHead(404,{'Content-Type':'text/plain'});res.end('not found');
});
server.on('upgrade',(req,socket,head)=>{
  const u=new URL(req.url,'http://x');
  const refuse=(c,t)=>{try{socket.write('HTTP/1.1 '+c+' '+t+'\r\nConnection: close\r\n\r\n')}catch(e){}socket.destroy()};
  if(WEBPX.upgrade(req,socket,head,u,refuse))return;
  if(u.pathname!=='/ws')return refuse(404,'Not Found');
  const origin=req.headers.origin;if(ALLOWED.length&&origin&&!ALLOWED.includes(origin))return refuse(403,'Forbidden');
  const ip=clientIp(req),until=bans.get(ip);if(until&&until>Date.now())return refuse(403,'Forbidden');
  const pb=db.ipbans&&db.ipbans[ip];if(pb&&(pb===true||pb>Date.now()))return refuse(403,'Forbidden');
  if(conns.size>=LIM.global||(perIp.get(ip)||0)>=LIM.perIp)return refuse(429,'Too Many Requests');
  const k=req.headers['sec-websocket-key'];if(!k||String(req.headers.upgrade).toLowerCase()!=='websocket')return refuse(400,'Bad Request');
  const accept=crypto.createHash('sha1').update(k+GUID).digest('base64');
  socket.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '+accept+'\r\n\r\n');
  socket.setNoDelay(true);
  const c=new Conn(socket,ip);c.ck=devCk(cookieOf(req,'xd'));c.since=Date.now();c.dev=/Mobi|Android|iPhone|iPad|iPod/i.test(String(req.headers['user-agent']||''))?'phone':'computer';conns.set(c.id,c);perIp.set(ip,(perIp.get(ip)||0)+1);
  if((METERED_KEY||CF_TOKEN)&&Date.now()-iceCache.at>12*3600e3)refreshIce();
  c.send({t:'welcome',id:c.id,need:NEED_ACCT?1:0,ice:iceCache.list,channels:GCH,limits:{giftMax:LIM.giftMax,giftDay:LIM.giftDay},ccu:ccuNow()});
  eventInvite(c);if(FX)FX.onConnect(c);ccuBump();
  if(poll){const left=Math.max(1,Math.ceil((poll.end-Date.now())/1000));c.send({t:'user.poll',poll:{id:poll.id,q:poll.q,a:poll.a,b:poll.b,by:poll.by,secs:left,left}})}
});
setInterval(()=>{for(const c of conns.values()){if(!c.pong){c.kill(1001,'timeout');continue}c.pong=false;try{c.s.write(frame(9,Buffer.alloc(0)))}catch(e){}}},25000).unref();
setInterval(()=>{const now=Date.now();for(const[ip,t]of bans)if(t<now)bans.delete(ip)},60000).unref();
setInterval(()=>{const now=Date.now();for(const M of[acLast,acSusp])for(const[k,t]of M)if(now-t>3600e3)M.delete(k);while(clipMem.size>12)clipMem.delete(clipMem.keys().next().value);for(const[k,v]of loginFails)if(v&&v.until<now&&now-(v.at||0)>3600e3)loginFails.delete(k);for(const[k,v]of gframeCache)if(now-v.at>3600e3)gframeCache.delete(k)},300000).unref();
process.on('unhandledRejection',e=>console.error('unhandled:',e&&e.message));process.on('uncaughtException',e=>console.error('uncaught:',e&&e.stack||e));
function nullProto(){const fix=o=>{if(o&&typeof o==='object'&&!Array.isArray(o)&&Object.getPrototypeOf(o)===Object.prototype)Object.setPrototypeOf(o,null)};for(const k of Object.keys(db)){fix(db[k]);if(k==='studio'&&db[k])for(const j of Object.keys(db[k]))fix(db[k][j])}}
loadDb().then(ensureOwner).then(()=>{WILD=require('./wildsrv.js')({db,touch,clean,BAD,staffOf,site:{gl:GL,notify:bossNotify,won:bossWon,title:grantTitle,mini:(c,kind,cb)=>kind==='kart'?KT._.special(c,cb):TD._.special(c,cb)}});TD=require('./tdsrv.js')({clean,BAD});DG=require('./dgsrv.js')({clean,BAD,gl:GL});KT=require('./kartsrv.js')({clean,gl:GL});PZ=require('./plazasrv.js')({db,online,clean,BAD,touch,addCoins,walletPush,ledger,pushTo,VOIDT});CY=require('./citysrv.js')({db,clean,BAD,touch});FX=require('./features.js')({db,online,conns,crypto,clean,key,staffLevel,staffOf,audit,staffProbe,touch,banLeft,BAD,shownStaff,LIM,fs,path,DATA,sha,sendFile,addCoins,walletPush,sigOf,evade,clientIp});nullProto()}).then(()=>server.listen(PORT,()=>{console.log('Excalibur server listening on '+PORT+' (storage: '+(useSB?'Supabase':DATA)+', email: '+mailMode+')');refreshIce();setInterval(refreshIce,6*3600e3).unref()}));
const stop=()=>{for(const c of conns.values())c.kill(1001,'restarting');dirty=true;Promise.race([flush(),new Promise(r=>setTimeout(r,2500))]).then(()=>process.exit(0))};
process.on('SIGTERM',stop);process.on('SIGINT',stop);
