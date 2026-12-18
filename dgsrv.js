'use strict';
const EASY='apple,banana,cat,dog,house,tree,sun,moon,star,car,boat,fish,bird,flower,hat,shoe,ball,cake,pizza,book,chair,bed,door,key,clock,phone,cup,egg,bread,cheese,cookie,ice cream,snowman,rainbow,cloud,rain,fire,ghost,robot,rocket,train,bus,bike,kite,drum,guitar,piano,crown,sword,shield,castle,bridge,mountain,island,volcano,beach,river,lake,leaf,mushroom,carrot,pear,grapes,lemon,orange,strawberry,cherry,watermelon,corn,pumpkin,spider,snake,frog,turtle,rabbit,mouse,horse,cow,pig,sheep,duck,owl,bee,butterfly,ant,whale,shark,octopus,crab,lion,tiger,bear,monkey,elephant,giraffe,zebra,penguin,dinosaur,dragon,unicorn,eye,nose,mouth,hand,foot,ear,tooth,heart,smile,glasses,umbrella,balloon,gift,candle,lamp,window,ladder,hammer,scissors,pencil,paint,brush,camera,computer,television,headphones,backpack,toothbrush,sock,shirt,pants,dress,glove,scarf,ring,necklace,bell,flag,map,tent,anchor,lighthouse,airplane,helicopter,tractor,truck,skateboard,basketball,football,soccer,tennis,trophy,medal,cactus,palm tree,snowflake,lightning,tornado,wave,sandcastle,igloo,pyramid,windmill,ferris wheel,slide,swing,popcorn,hot dog,hamburger,fries,donut,cupcake,lollipop,candy,sandwich,taco,spoon,fork,knife,plate,bowl,bottle,jar,box,basket,bucket,broom,soap,towel,bathtub,toilet,mirror,pillow,blanket,sofa,table,fridge,oven,microwave,ghost,witch,wizard,pirate,ninja,knight,princess,king,queen,alien,ufo,planet,earth,comet,astronaut,telescope,magnet,battery,lightbulb,bomb,treasure,coin,diamond,snail,worm,ladybug,dolphin,seal,parrot,peacock,chicken,egg,nest,feather,bone,skull,mummy,zombie,vampire,bat,cave,forest,desert,jungle,farm,school,hospital,library,museum,zoo,park,city,road,traffic light,stop sign,fire truck,police car,ambulance,submarine,ship,canoe,surfboard,sled,ski,ice skate,snowball,mitten,campfire,marshmallow,teapot,teddy bear,yo-yo,puzzle,dice,cards,chess,bowling,golf,baseball,bat,helmet,whistle,microphone,trumpet,violin,harp,saxophone';
const HARD='shadow,echo,gravity,invisible,electricity,friendship,birthday party,traffic jam,haunted house,time machine,black hole,solar system,photosynthesis,earthquake,avalanche,waterfall,hot air balloon,roller coaster,treehouse,scarecrow,blacksmith,lumberjack,detective,referee,magician,juggler,acrobat,firefighter,mermaid,centaur,minotaur,phoenix,werewolf,yeti,kraken,hieroglyphics,quicksand,mirage,oasis,stalactite,constellation,eclipse,meteor shower,northern lights,thunderstorm,hurricane,tsunami,glacier,canyon,swamp,coral reef,deep sea,space station,satellite,laser,hologram,virtual reality,password,wifi,cloud storage,selfie,emoji,meme,podcast,vlog,karaoke,sleepwalking,daydream,nightmare,hiccup,sneeze,yawn,tickle,high five,thumbs up,piggyback,hide and seek,tug of war,musical chairs,limbo,cartwheel,somersault,handstand,trampoline,bungee jump,skydiving,parachute,zipline,scuba diving,snorkel,fishing rod,lasso,boomerang,catapult,trebuchet,drawbridge,moat,dungeon,throne,crystal ball,potion,spell book,wand,cauldron,broomstick,jack-o-lantern,fortune cookie,sushi,spaghetti,pancakes,waffle,smoothie,milkshake,birthday cake,wedding cake,gingerbread house,chocolate fountain,cotton candy,bubble gum,toaster,blender,vacuum,washing machine,elevator,escalator,revolving door,vending machine,parking meter,mailbox,fire hydrant,manhole,skyscraper,statue of liberty,eiffel tower,great wall,colosseum,stonehenge';
module.exports=function(X){
  const clean=X.clean||((s,n)=>String(s||'').slice(0,n)),BAD=X.BAD||[];
  const GCH='\u2591\u2592\u2593\u2588\u2580\u2584\u258c\u2590\u25a0\u25a1\u25ca\u25cc\u0416\u046a\u0489\u04e8\u03a8\u03be\u00a7\u00b6\u2020\u2021\u2307\u2318\u2394\u23e3\u2622\u2623\u29eb\u2a73\ufffd';
  const garble=n=>{let o='';for(let i=0;i<n;i++){o+=GCH[Math.floor(Math.random()*GCH.length)];for(let j=Math.floor(Math.random()*3);j>0;j--)o+=String.fromCharCode(0x300+Math.floor(Math.random()*0x6f))}return o};
  function glitchRoom(c){leave(c);const R={code:code(),pub:false,gl:true,host:c.id,players:[],set:{rounds:1,time:80,max:1,diff:'mixed',custom:[],only:false},state:'choose',round:1,order:[c.id],ti:1,drawer:c.id,word:'',choices:[garble(7),garble(9),garble(8)],ends:now()+15000,shown:new Set(),ops:[],podium:null,autoAt:0,used:new Set(),turnStart:0,firstAt:0};rooms.set(R.code,R);R.players.push({c,name:nameOf(c),score:0,guessed:false,lastMsg:0});byConn.set(c,R);push(R);send(c,{t:'dg.chat',text:garble(14),kind:'sys'})}
  const words=d=>{const e=[...new Set(EASY.split(','))],h=[...new Set(HARD.split(','))];return d==='easy'?e:d==='hard'?h:e.concat(h)};
  const rooms=new Map(),byConn=new Map();const now=()=>Date.now();
  const code=()=>{let c;do{c=Array.from({length:5},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random()*32)]).join('')}while(rooms.has(c));return c};
  const nameOf=c=>c.acct?c.acct.name:'Guest-'+String(c.id).slice(-4);const send=(c,o)=>{try{c.send(o)}catch(e){}};
  const norm=s=>String(s||'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
  function lev(a,b){if(Math.abs(a.length-b.length)>2)return 9;const d=Array.from({length:a.length+1},(_,i)=>[i]);for(let j=1;j<=b.length;j++)d[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[a.length][b.length]}
  const bad=t=>{const low=String(t).toLowerCase();return BAD.some(w=>low.includes(w))};
  function plist(R){return R.players.map(p=>({id:p.c.id,n:p.name,s:p.score,g:p.guessed?1:0,d:R.drawer===p.c.id?1:0}))}
  function bcast(R,o,f){for(const p of R.players)if(!f||f(p))send(p.c,o)}
  function hintOf(R){return R.word.split('').map((ch,i)=>ch===' '||ch==='-'?ch:R.shown.has(i)?ch:'_').join('')}
  function stateFor(R,p){const o={t:'dg.state',code:R.code,state:R.state,round:R.round,rounds:R.set.rounds,drawer:R.drawer,left:Math.max(0,Math.ceil((R.ends-now())/1000)),total:R.state==='draw'?R.set.time:R.state==='choose'?12:0,players:plist(R),host:R.host,me:p.c.id,pub:R.pub,set:R.set,auto:R.autoAt?Math.max(0,Math.ceil((R.autoAt-now())/1000)):0};
    if(R.state==='draw'||R.state==='reveal'){o.hint=R.state==='reveal'||p.c.id===R.drawer||p.guessed?R.word:hintOf(R);o.len=R.word.length}
    if(R.state==='choose'&&p.c.id===R.drawer)o.choices=R.choices;if(R.gl)o.gl=1;if(R.state==='reveal')o.word=R.word;if(R.state==='end')o.podium=R.podium;return o}
  function push(R){for(const p of R.players)send(p.c,stateFor(R,p))}
  function sys(R,text,kind){bcast(R,{t:'dg.chat',text,kind:kind||'sys'})}
  function create(c,pub){leave(c);const R={code:code(),pub:!!pub,host:c.id,players:[],set:{rounds:3,time:80,max:pub?10:12,diff:'mixed',custom:[],only:false},state:'lobby',round:0,order:[],ti:0,drawer:null,word:'',choices:[],ends:0,shown:new Set(),ops:[],podium:null,autoAt:0,used:new Set(),turnStart:0,firstAt:0};rooms.set(R.code,R);join(c,R);return R}
  function join(c,R){if(!R)return send(c,{t:'dg.err',text:'That room does not exist anymore.'});if(R.players.some(p=>p.c===c))return push(R);if(R.players.length>=R.set.max)return send(c,{t:'dg.err',text:'That room is full.'});leave(c);
    const p={c,name:nameOf(c),score:0,guessed:false,lastMsg:0};R.players.push(p);byConn.set(c,R);sys(R,p.name+' joined.');if(R.pub&&R.state==='lobby'&&R.players.length>=2&&!R.autoAt)R.autoAt=now()+15000;push(R);if(R.ops.length&&R.state==='draw')send(c,{t:'dg.ops',ops:R.ops})}
  function leave(c){const R=byConn.get(c);if(!R)return;byConn.delete(c);const i=R.players.findIndex(p=>p.c===c);if(i<0)return;const p=R.players[i];R.players.splice(i,1);
    if(!R.players.length){rooms.delete(R.code);return}if(R.host===c.id)R.host=R.players[0].c.id;sys(R,p.name+' left.');
    if(R.state!=='lobby'&&R.players.length<2){R.state='lobby';R.drawer=null;R.autoAt=0;sys(R,'Not enough players left. Back to the lobby.');push(R);return}
    if(R.drawer===c.id&&(R.state==='draw'||R.state==='choose'))endTurn(R,'The artist left.');else{if(R.state==='draw')checkAll(R);push(R)}}
  function start(R){if(R.players.length<2)return;for(const p of R.players){p.score=0;p.guessed=false}R.round=1;R.order=R.players.map(p=>p.c.id);R.ti=0;R.used=new Set();R.autoAt=0;R.podium=null;sys(R,'The game is starting!');nextTurn(R)}
  function pool(R){const base=R.set.only&&R.set.custom.length>=3?R.set.custom:words(R.set.diff).concat(R.set.custom);return base.filter(w=>!R.used.has(w))}
  function nextTurn(R){while(true){if(R.ti>=R.order.length){R.round++;if(R.round>R.set.rounds)return endGame(R);R.order=R.players.map(p=>p.c.id);R.ti=0}const id=R.order[R.ti++];if(R.players.some(p=>p.c.id===id)){R.drawer=id;break}}
    for(const p of R.players)p.guessed=false;let pl=pool(R);if(pl.length<3){R.used=new Set();pl=pool(R)}const ch=[];while(ch.length<3&&pl.length){const w=pl.splice(Math.floor(Math.random()*pl.length),1)[0];ch.push(w)}
    R.choices=ch;R.word='';R.state='choose';R.ends=now()+12000;R.ops=[];R.shown=new Set();bcast(R,{t:'dg.ops',ops:[]});push(R)}
  function pick(R,i){if(R.state!=='choose')return;if(R.gl){const c=R.players[0]&&R.players[0].c;if(!c)return;if(i===2){if(X.gl)X.gl.set(c,2);byConn.delete(c);rooms.delete(R.code);send(c,{t:'dg.glitch'});return}R.choices=[garble(7),garble(9),garble(8)];R.ends=now()+15000;send(c,{t:'dg.chat',text:garble(10+Math.floor(Math.random()*8)),kind:'sys'});push(R);return}R.word=R.choices[i]||R.choices[0];R.used.add(R.word);R.state='draw';R.ends=now()+R.set.time*1000;R.turnStart=now();R.firstAt=0;R.got=0;push(R);const d=R.players.find(p=>p.c.id===R.drawer);sys(R,(d?d.name:'Someone')+' is drawing now!')}
  function checkAll(R){if(R.state!=='draw')return;const g=R.players.filter(p=>p.c.id!==R.drawer);if(g.length&&g.every(p=>p.guessed))endTurn(R,'Everyone guessed it!')}
  function endTurn(R,why){if(R.state!=='draw'&&R.state!=='choose')return;const d=R.players.find(p=>p.c.id===R.drawer);if(d&&R.state==='draw'){const n=R.players.filter(p=>p.guessed).length;if(n){d.score+=60*n+(n===R.players.length-1?40:0)}}
    if(!R.word)R.word=R.choices[0]||'';R.state='reveal';R.ends=now()+5000;sys(R,(why?why+' ':'')+'The word was: '+R.word,'reveal');push(R)}
  function endGame(R){R.state='end';R.drawer=null;R.podium=R.players.slice().sort((a,b)=>b.score-a.score).map(p=>({n:p.name,s:p.score,id:p.c.id}));R.ends=now()+12000;push(R)}
  function guess(c,m){const R=byConn.get(c);if(!R)return;const p=R.players.find(x=>x.c===c);if(!p)return;const raw=clean(m.text,100).trim();if(!raw)return;if(now()-p.lastMsg<500)return;p.lastMsg=now();
    if(bad(raw))return send(c,{t:'dg.chat',text:'Keep it friendly.',kind:'sys'});
    if(R.state==='draw'&&R.word){const g=norm(raw),w=norm(R.word);
      if(c.id===R.drawer){if(g.includes(w))return send(c,{t:'dg.chat',text:'No giving away the word!',kind:'sys'});return bcast(R,{t:'dg.chat',n:p.name,text:raw,kind:'g'},q=>q.guessed||q.c.id===R.drawer)}
      if(p.guessed)return bcast(R,{t:'dg.chat',n:p.name,text:raw,kind:'g'},q=>q.guessed||q.c.id===R.drawer);
      if(g===w){p.guessed=true;const left=Math.max(0,R.ends-now())/(R.set.time*1000);const pts=Math.max(50,Math.round(100+400*left)-25*(R.got||0));R.got=(R.got||0)+1;p.score+=pts;bcast(R,{t:'dg.chat',text:p.name+' guessed the word! +'+pts,kind:'good'});send(c,{t:'dg.right',word:R.word,pts});push(R);checkAll(R);return}
      const dist=lev(g,w);if(w.length>=4&&dist===1||w.length>=8&&dist===2)send(c,{t:'dg.chat',text:'"'+raw+'" is so close!',kind:'close'});
      if(w.length>=3&&g.includes(w))return}
    bcast(R,{t:'dg.chat',n:p.name,text:raw,kind:'chat'})}
  function draw(c,m){const R=byConn.get(c);if(!R||R.state!=='draw'||R.drawer!==c.id)return;const o=m.op;if(!o||typeof o!=='object')return;let op=null;
    if(o.k==='s'){const pts=Array.isArray(o.p)?o.p.slice(0,400).map(v=>Math.max(0,Math.min(1000,Math.round(+v||0)))):[];if(pts.length%2)pts.pop();if(!pts.length)return;const col=/^#[0-9a-f]{6}$/i.test(o.c)?o.c:'#000000';const w=Math.max(1,Math.min(60,+o.w||4));
      const sid=o.sid|0;const last=R.ops[R.ops.length-1];if(last&&last.k==='s'&&last.sid===sid&&!o.n){if(last.p.length<20000)last.p.push(...pts);op={k:'s',sid,c:last.c,w:last.w,p:pts}}else{op={k:'s',sid,c:col,w,p:pts,n:1};R.ops.push({k:'s',sid,c:col,w,p:pts.slice()})}}
    else if(o.k==='f'){op={k:'f',x:Math.max(0,Math.min(1000,o.x|0)),y:Math.max(0,Math.min(750,o.y|0)),c:/^#[0-9a-f]{6}$/i.test(o.c)?o.c:'#000000'};R.ops.push(op)}
    else if(o.k==='u'){let i=R.ops.length-1;if(i<0)return;R.ops.pop();return bcast(R,{t:'dg.ops',ops:R.ops})}
    else if(o.k==='x'){R.ops=[];return bcast(R,{t:'dg.ops',ops:[]})}
    if(R.ops.length>3000)R.ops.splice(0,R.ops.length-3000);if(op)bcast(R,{t:'dg.op',op},q=>q.c!==c)}
  function tick(){const t=now();for(const R of rooms.values()){
      if(R.state==='lobby'&&R.autoAt&&t>=R.autoAt){R.autoAt=0;if(R.players.length>=2)start(R)}
      else if(R.state==='lobby'&&R.autoAt){if(t-(R.lp||0)>=1000){R.lp=t;push(R)}}
      else if(R.state==='choose'&&t>=R.ends)pick(R,R.gl?0:Math.floor(Math.random()*R.choices.length));
      else if(R.state==='draw'){const total=R.set.time*1000,el=t-R.turnStart;const letters=R.word.replace(/[ -]/g,'').length;const want=letters<=3?0:el>total*.75?2:el>total*.5?1:0;
        if(R.shown.size<want){const hid=[...R.word].map((ch,i)=>i).filter(i=>R.word[i]!==' '&&R.word[i]!=='-'&&!R.shown.has(i));if(hid.length>1){R.shown.add(hid[Math.floor(Math.random()*hid.length)]);push(R)}}
        if(t>=R.ends)endTurn(R,'Time is up!')}
      else if(R.state==='reveal'&&t>=R.ends)nextTurn(R);
      else if(R.state==='end'&&t>=R.ends){R.state='lobby';R.autoAt=R.pub&&R.players.length>=2?t+20000:0;push(R)}}}
  function msg(c,m){switch(m.t){
      case'dg.quick':{if(X.gl&&X.gl.get(c)===1)return void glitchRoom(c);const R=[...rooms.values()].filter(r=>r.pub&&r.players.length<r.set.max&&!r.players.some(p=>p.c===c)).sort((a,b)=>b.players.length-a.players.length)[0];if(R)join(c,R);else create(c,true);return}
      case'dg.create':return void create(c,false);
      case'dg.join':return join(c,rooms.get(String(m.code||'').toUpperCase().trim()));
      case'dg.leave':leave(c);return send(c,{t:'dg.left'});
      case'dg.set':{const R=byConn.get(c);if(!R||R.host!==c.id||R.state!=='lobby'||R.pub)return;const s=R.set;if(m.rounds!=null)s.rounds=Math.max(1,Math.min(8,m.rounds|0));if(m.time!=null)s.time=Math.max(30,Math.min(180,m.time|0));if(m.max!=null)s.max=Math.max(2,Math.min(16,m.max|0));if(['easy','mixed','hard'].includes(m.diff))s.diff=m.diff;if(m.only!=null)s.only=!!m.only;
        if(m.custom!=null){const list=String(m.custom).split(',').map(x=>norm(x)).filter(x=>x.length>=2&&x.length<=24&&!bad(x));s.custom=[...new Set(list)].slice(0,200)}push(R);return}
      case'dg.start':{const R=byConn.get(c);if(!R||R.host!==c.id||R.state!=='lobby')return;if(R.players.length<2)return send(c,{t:'dg.err',text:'You need at least 2 players.'});start(R);return}
      case'dg.pick':{const R=byConn.get(c);if(!R||R.drawer!==c.id)return;pick(R,m.i|0);return}
      case'dg.d':return draw(c,m);
      case'dg.g':return guess(c,m);
    }}
  const iv=setInterval(()=>{try{tick()}catch(e){console.error('dg tick',e)}},250);if(iv.unref)iv.unref();
  return{msg,drop:leave,_:{rooms,tick}};
};
