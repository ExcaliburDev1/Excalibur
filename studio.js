'use strict';
module.exports=function(K){
  const {db,online,crypto,clean,filter,rid,touch,addCoins,walletPush,staffLevel,audit,notify,nameOf,MEDIA,fs,path,readBody,sniffImg,sniffAudio,json,aiCall,aiOk}=K;
  const now=()=>Date.now();
  const ST=db.studio=db.studio&&typeof db.studio==='object'?db.studio:{};
  for(const k of['games','items','owned','imgs','ups'])if(!ST[k]||typeof ST[k]!=='object')ST[k]={};
  const IMG_COST=100,CUT=0.1,PRICE_MAX=10000;
  const LIM={games:25,code:150000,items:60,script:30000,ups:150,img:1536*1024,snd:3*1048576,upHour:30};
  const KINDS=['script','sprite','image','sound'];
  const codeText=(s,n)=>String(s==null?'':s).replace(/\r\n?/g,'\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').slice(0,n);
  const MEDIA_RE=/\/media\/([a-z0-9_]{4,40}\.(?:png|jpg|gif|webp|mp3|ogg|wav|m4a|oga|aac))/g;
  const fileOf=u=>{const m=/^\/media\/([a-z0-9_]{4,40}\.[a-z0-9]{2,4})$/.exec(String(u||''));return m?m[1]:''};
  const owned=k=>ST.owned[k]=Array.isArray(ST.owned[k])?ST.owned[k]:[];
  const lvlOf=c=>staffLevel(c)|0;
  const sendTo=(k,o)=>{const x=online.get(k);if(x)x.send(o)};
  const pushWallet=a=>{const x=online.get(a.key);if(x)walletPush(x,a)};

  function myFiles(a){const s=new Set();
    for(const u of Object.values(ST.ups))if(u.owner===a.key)s.add(fileOf(u.url));
    for(const i of Object.values(ST.imgs))if(i.owner===a.key)s.add(fileOf(i.url));
    const own=new Set(owned(a.key));for(const it of Object.values(ST.items))if(it.url&&(it.owner===a.key||own.has(it.id)))s.add(fileOf(it.url));
    s.delete('');return s}
  function badRefs(a,code){const mine=myFiles(a),bad=new Set();let m;MEDIA_RE.lastIndex=0;while((m=MEDIA_RE.exec(code)))if(!mine.has(m[1]))bad.add('/media/'+m[1]);return[...bad]}

  const gView=(g,a)=>({id:g.id,name:g.name,desc:g.desc,by:nameOf(g.owner),thumb:g.thumb||'',plays:g.plays|0,likes:(g.likes||[]).length,liked:!!a&&(g.likes||[]).includes(a.key),at:g.at,upd:g.pubAt||g.upd});
  const mineView=g=>({id:g.id,name:g.name,status:g.status,note:g.note||'',live:!!g.pub,upd:g.upd,plays:g.plays|0,likes:(g.likes||[]).length,thumb:g.thumb||''});
  const iView=(it,a,full)=>{const own=!!a&&(it.owner===a.key||owned(a.key).includes(it.id));const o={id:it.id,kind:it.kind,name:it.name,desc:it.desc,price:it.price,by:nameOf(it.owner),url:it.url||'',sales:it.sales|0,owned:own,mine:!!a&&it.owner===a.key,at:it.at,lines:it.code?it.code.split('\n').length:0,status:it.status,note:it.note||''};
    if(it.code&&(full||own||it.price===0))o.code=it.code;return o};
  const imgView=i=>({id:i.id,url:i.url,prompt:i.prompt,at:i.at,w:i.w,h:i.h});

  const STUDIO_SYS="You are Verity, a friendly yellow smiley ball who helps students make browser games on Excalibur Studio. Games are plain JavaScript that runs in a canvas using the EX helper library. The player's program defines two global functions: update(dt) runs every frame with dt in seconds, and draw() paints the frame. EX API: EX.w and EX.h are the canvas size (default 800 by 450); EX.size(w,h) changes it; EX.clear(color); EX.rect(x,y,w,h,color); EX.circle(x,y,r,color); EX.line(x1,y1,x2,y2,color,width); EX.text(text,x,y,size,color,align) where align is left, center or right; EX.sprite(url,x,y,w,h) draws an image; EX.sound(url,volume) plays a sound; EX.key(name) is true while a key is held and EX.pressed(name) is true only on the frame it was pressed, with names like left, right, up, down, space, enter, a, w, s, d or 1; EX.mouse has x, y, down and clicked; EX.hit(a,b) checks if two {x,y,w,h} boxes overlap; EX.rand(min,max); EX.save(key,value) and EX.load(key,fallback) keep data between plays; EX.pad(true) shows on-screen arrow and action buttons for phones (action button is space); EX.ctx is the raw 2D canvas context. Image and sound URLs that start with /media/ come from the player's assets. When the player asks you to write or change their game, reply with one short sentence, then the COMPLETE updated program in a single ```js code block, keeping everything that already works. Never use alert, prompt, fetch, eval, document.cookie, localStorage, or external libraries. Do not put comments in code. Keep everything age-appropriate and kind. If they ask a question without wanting code changes, answer in 1 to 4 sentences.";

  const imgQ=[];let imgBusy=false,imgLast=0;
  const IMG_URL=process.env.IMG_URL||'',IMG_KEY=process.env.POLLINATIONS_KEY||process.env.IMG_KEY||'';
  const IMG_GAP=+process.env.IMG_GAP||(IMG_KEY?3000:16000);
  const NSFW=/\b(nude|nudity|naked|nsfw|sex|sexy|porn|hentai|boobs?|breasts?|penis|vagina|genital|lingerie|underwear|bikini|gore|gory|bloody|blood|corpse|dead body|beheaded|suicide|self[- ]?harm|swastika|nazi|kkk|drugs?|cocaine|weed)\b/i;
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  function imgSrc(p,w,h,seed){const q=encodeURIComponent(p);
    if(IMG_URL)return IMG_URL+q+'?width='+w+'&height='+h+'&seed='+seed;
    if(IMG_KEY)return'https://gen.pollinations.ai/image/'+q+'?model=flux&width='+w+'&height='+h+'&seed='+seed+'&nologo=true&safe=true';
    return'https://image.pollinations.ai/prompt/'+q+'?model=flux&width='+w+'&height='+h+'&seed='+seed+'&nologo=true&safe=true&private=true'}
  async function imgFetch(job){const ac=new AbortController(),tm=setTimeout(()=>{try{ac.abort()}catch(e){}},120000);
    try{const r=await fetch(imgSrc(job.prompt,job.w,job.h,job.seed),{headers:IMG_KEY&&!IMG_URL?{Authorization:'Bearer '+IMG_KEY}:{},signal:ac.signal});
      if(!r.ok)throw new Error('IMG '+r.status);const b=Buffer.from(await r.arrayBuffer());if(b.length>6*1048576)throw new Error('too big');const ext=sniffImg(b);if(!ext)throw new Error('not an image');return{b,ext}}
    finally{clearTimeout(tm)}}
  function queueTell(){imgQ.forEach((j,i)=>sendTo(j.owner,{t:'img.job',job:j.id,state:i===0&&imgBusy?'making':'queued',pos:i+1,prompt:j.prompt}))}
  async function pump(){if(imgBusy||!imgQ.length)return;imgBusy=true;const job=imgQ[0];
    try{const wait=Math.max(0,imgLast+IMG_GAP-now());queueTell();if(wait)await sleep(wait);let out;
      try{out=await imgFetch(job)}catch(e){if(/IMG (429|5\d\d)/.test(e.message)){await sleep(IMG_GAP);out=await imgFetch(job)}else throw e}
      const id=job.id,file='ai_'+id+'.'+out.ext;await fs.promises.writeFile(path.join(MEDIA,file),out.b);
      const im=ST.imgs[id]={id,owner:job.owner,prompt:job.prompt,url:'/media/'+file,at:now(),w:job.w,h:job.h};touch();
      sendTo(job.owner,{t:'img.job',job:id,state:'done',img:imgView(im)})}
    catch(e){const a=db.accounts[job.owner];if(a){addCoins(a,IMG_COST,'Refund: the image could not be made');pushWallet(a)}
      sendTo(job.owner,{t:'img.job',job:job.id,state:'fail',err:'The image could not be made right now, so your 100 coins were refunded. Try again in a minute.'})}
    finally{imgLast=now();imgQ.shift();imgBusy=false;if(imgQ.length){queueTell();pump()}}}

  function review(kind,thing){const n=kind==='game'?'A game':'A '+thing.kind;for(const x of online.values())if(x.acct&&lvlOf(x)>=1)x.send({t:'nt',kind:'info',text:n+' called "'+thing.name+'" is waiting for review in Admin › Studio.'})}

  function handle(c,m){const a=c.acct,t=m.t,lvl=lvlOf(c);
    const reply=(ok,err,extra)=>c.send({t:t.split('.')[0]+'.res',req:m.req,ok,err,...(extra||{})});
    const need=()=>{if(!a){reply(false,'Sign in to use Studio.');return true}if(a.ban>now()){reply(false,'You are banned right now.');return true}return false};
    switch(t){
      case'st.cfg':return reply(true,'',{sys:STUDIO_SYS,cost:IMG_COST,cut:CUT});
      case'st.mine':{if(need())return;return reply(true,'',{games:Object.values(ST.games).filter(g=>g.owner===a.key).sort((x,y)=>y.upd-x.upd).map(mineView)})}
      case'st.get':{const g=ST.games[String(m.id)];if(!g)return reply(false,'That game is gone.');if(!a||(g.owner!==a.key&&lvl<1))return reply(false,'That is not your game.');
        return reply(true,'',{game:{id:g.id,name:g.name,desc:g.desc,code:g.code,thumb:g.thumb||'',status:g.status,note:g.note||'',live:!!g.pub,by:nameOf(g.owner)}})}
      case'st.save':{if(need())return;const name=filter(m.name,40)||'Untitled game',desc=filter(m.desc,400),code=codeText(m.code,LIM.code+1);
        if(code.length>LIM.code)return reply(false,'Your code is too long (the limit is 150,000 characters).');
        const thumb=fileOf(m.thumb)?String(m.thumb):'';if(thumb&&!myFiles(a).has(fileOf(thumb)))return reply(false,'Pick a cover image you made or own.');
        let g=m.id&&ST.games[String(m.id)];
        if(g){if(g.owner!==a.key)return reply(false,'That is not your game.');Object.assign(g,{name,desc,code,thumb,upd:now()})}
        else{if(Object.values(ST.games).filter(x=>x.owner===a.key).length>=LIM.games)return reply(false,'You can have up to 25 games. Delete one to make room.');
          const id=rid(5);g=ST.games[id]={id,owner:a.key,name,desc,code,thumb,status:'draft',note:'',pub:'',pend:'',at:now(),upd:now(),plays:0,likes:[]}}
        touch();return reply(true,'',{id:g.id,game:mineView(g)})}
      case'st.publish':{if(need())return;const g=ST.games[String(m.id)];if(!g||g.owner!==a.key)return reply(false,'That is not your game.');
        if(!/function\s+(update|draw)\b|(update|draw)\s*=\s*(function|\()/.test(g.code))return reply(false,'Your game needs an update(dt) or draw() function before it can be published.');
        const bad=badRefs(a,g.code);if(bad.length)return reply(false,'Your game uses '+bad.slice(0,3).join(', ')+', which you do not own. Buy or claim it in the Market first, or remove it.');
        if(g.thumb&&!myFiles(a).has(fileOf(g.thumb)))g.thumb='';
        if(lvl>=1){g.pub=g.code;g.pend='';g.status='live';g.note='';g.pubAt=now();audit('studio: published own game',a.name,g.name);touch();return reply(true,'',{game:mineView(g),live:true})}
        g.pend=g.code;g.status='pending';g.note='';touch();review('game',g);return reply(true,'',{game:mineView(g),live:false})}
      case'st.unpublish':{if(need())return;const g=ST.games[String(m.id)];if(!g||(g.owner!==a.key&&lvl<1))return reply(false,'That is not your game.');g.pub='';g.pend='';g.status='draft';touch();return reply(true,'',{game:mineView(g)})}
      case'st.del':{if(need())return;const g=ST.games[String(m.id)];if(!g||(g.owner!==a.key&&lvl<1))return reply(false,'That is not your game.');delete ST.games[g.id];if(g.owner!==a.key)audit('studio: deleted game',nameOf(g.owner),g.name);touch();return reply(true)}
      case'st.list':{const q=clean(m.q,40).toLowerCase();let L=Object.values(ST.games).filter(g=>g.pub&&(!q||g.name.toLowerCase().includes(q)||nameOf(g.owner).toLowerCase().includes(q)));
        if(m.sort==='top')L.sort((x,y)=>((y.likes||[]).length*5+(y.plays|0))-((x.likes||[]).length*5+(x.plays|0)));else L.sort((x,y)=>(y.pubAt||y.upd)-(x.pubAt||x.upd));
        return reply(true,'',{games:L.slice(0,120).map(g=>gView(g,a))})}
      case'st.play':{const g=ST.games[String(m.id)];if(!g)return reply(false,'That game is gone.');
        const prev=!g.pub&&a&&(g.owner===a.key||lvl>=1);if(!g.pub&&!prev)return reply(false,'That game is not published.');
        if(g.pub&&a&&g.owner!==a.key){c.stPlays=c.stPlays||{};if(now()-(c.stPlays[g.id]||0)>600000){c.stPlays[g.id]=now();g.plays=(g.plays|0)+1;touch()}}
        return reply(true,'',{game:gView(g,a),code:g.pub||(m.pend&&lvl>=1?g.pend:g.code)})}
      case'st.like':{if(need())return;const g=ST.games[String(m.id)];if(!g||!g.pub)return reply(false,'That game is gone.');g.likes=Array.isArray(g.likes)?g.likes:[];const i=g.likes.indexOf(a.key);
        if(m.on&&i<0)g.likes.push(a.key);else if(!m.on&&i>=0)g.likes.splice(i,1);touch();return reply(true,'',{likes:g.likes.length,liked:g.likes.includes(a.key)})}
      case'st.ai':{if(need())return;const q=filter(m.q,800);if(!q)return reply(false,'Ask me something first!');const lim=aiOk(c);if(lim)return reply(false,lim,{code:'fast'});
        const code=codeText(m.code,14000),hist=(Array.isArray(m.hist)?m.hist:[]).slice(-6).map(x=>({role:x&&x.r==='me'?'user':'assistant',content:codeText(x&&x.t,4000)})).filter(x=>x.content);
        aiCall([{role:'system',content:STUDIO_SYS},...hist,{role:'user',content:'My current game code:\n```js\n'+code+'\n```\n\n'+q}]).then(out=>reply(true,'',{text:String(out||'').slice(0,40000)}),()=>reply(false,'Please wait a minute before sending more messages.',{code:'busy'}));return}

      case'mk.list':{const kind=KINDS.includes(m.kind)?m.kind:'',q=clean(m.q,40).toLowerCase();
        let L=Object.values(ST.items).filter(it=>it.status==='live'&&(!kind||it.kind===kind)&&(!q||it.name.toLowerCase().includes(q)||it.desc.toLowerCase().includes(q)||nameOf(it.owner).toLowerCase().includes(q)));
        if(m.sort==='top')L.sort((x,y)=>(y.sales|0)-(x.sales|0));else if(m.sort==='cheap')L.sort((x,y)=>x.price-y.price);else L.sort((x,y)=>y.at-x.at);
        return reply(true,'',{items:L.slice(0,150).map(it=>iView(it,a))})}
      case'mk.mine':{if(need())return;const own=owned(a.key);
        return reply(true,'',{selling:Object.values(ST.items).filter(it=>it.owner===a.key&&it.status!=='removed').sort((x,y)=>y.at-x.at).map(it=>iView(it,a,true)),
          owned:own.map(id=>ST.items[id]).filter(Boolean).map(it=>iView(it,a,true)),
          uploads:Object.values(ST.ups).filter(u=>u.owner===a.key&&!u.hidden).sort((x,y)=>y.at-x.at).map(u=>({id:u.id,url:u.url,kind:u.kind,name:u.name,at:u.at})),
          images:Object.values(ST.imgs).filter(i=>i.owner===a.key&&!i.hidden).sort((x,y)=>y.at-x.at).map(imgView),earned:Object.values(ST.items).filter(it=>it.owner===a.key).reduce((s,it)=>s+(it.earned|0),0)})}
      case'mk.sell':{if(need())return;const kind=KINDS.includes(m.kind)?m.kind:'';if(!kind)return reply(false,'Pick what you are selling.');
        const name=filter(m.name,40),desc=filter(m.desc,400),price=Math.floor(+m.price);if(name.length<2)return reply(false,'Give it a name.');
        if(!(price>=0&&price<=PRICE_MAX))return reply(false,'Prices go from 0 (free) to '+PRICE_MAX.toLocaleString()+' coins.');
        if(Object.values(ST.items).filter(it=>it.owner===a.key&&it.status!=='removed').length>=LIM.items)return reply(false,'You can list up to 60 things. Remove one to make room.');
        const it={id:rid(5),owner:a.key,kind,name,desc,price,code:'',url:'',status:'pending',note:'',at:now(),sales:0,earned:0};
        if(kind==='script'){it.code=codeText(m.code,LIM.script+1);if(it.code.trim().length<10)return reply(false,'Paste the script you want to sell.');if(it.code.length>LIM.script)return reply(false,'Scripts can be up to 30,000 characters.')}
        else{const f=fileOf(m.url);if(!f)return reply(false,'Upload or pick a file first.');
          const mine=Object.values(ST.ups).some(u=>u.owner===a.key&&fileOf(u.url)===f)||Object.values(ST.imgs).some(i=>i.owner===a.key&&fileOf(i.url)===f);if(!mine)return reply(false,'You can only sell files you uploaded or made.');
          if(kind==='sound'?!/\.(mp3|ogg|wav|m4a|oga|aac)$/.test(f):!/\.(png|jpg|gif|webp)$/.test(f))return reply(false,kind==='sound'?'Pick a sound file.':'Pick an image file.');it.url='/media/'+f}
        if(lvl>=1){it.status='live'}ST.items[it.id]=it;touch();if(it.status==='pending')review('item',it);return reply(true,'',{item:iView(it,a,true)})}
      case'mk.buy':{if(need())return;const it=ST.items[String(m.id)];if(!it||it.status!=='live')return reply(false,'That is not for sale anymore.');
        if(it.owner===a.key)return reply(false,'That is yours already.');const own=owned(a.key);if(own.includes(it.id))return reply(false,'You already own it.');
        if(a.coins<it.price)return reply(false,'You need '+it.price.toLocaleString()+' coins for that.');
        if(it.price>0){addCoins(a,-it.price,'Bought "'+it.name+'" in the Market');const seller=db.accounts[it.owner];const pay=Math.floor(it.price*(1-CUT));
          if(seller&&pay>0){addCoins(seller,pay,'Sold "'+it.name+'" to '+a.name);it.earned=(it.earned|0)+pay;pushWallet(seller);notify(seller.key,{kind:'gift',text:a.name+' bought your '+it.kind+' "'+it.name+'". +'+pay+' coins'})}}
        own.push(it.id);it.sales=(it.sales|0)+1;touch();walletPush(c,a);return reply(true,'',{item:iView(it,a,true),coins:a.coins})}
      case'mk.get':{const it=ST.items[String(m.id)];if(!it)return reply(false,'That is gone.');const ok=a&&(it.owner===a.key||owned(a.key).includes(it.id)||lvl>=1);if(!ok&&!(it.status==='live'&&it.price===0))return reply(false,'Buy it first.');return reply(true,'',{item:iView(it,a,true)})}
      case'mk.del':{if(need())return;const it=ST.items[String(m.id)];if(!it||(it.owner!==a.key&&lvl<1))return reply(false,'That is not yours.');it.status='removed';if(it.owner!==a.key)audit('studio: removed listing',nameOf(it.owner),it.name);touch();return reply(true)}
      case'mk.updel':{if(need())return;const u=ST.ups[String(m.id)];if(!u||u.owner!==a.key)return reply(false,'That is not yours.');u.hidden=true;touch();return reply(true)}

      case'img.make':return reply(false,'Image making is turned off.');
      case'img.makex':{if(need())return;let p=filter(m.prompt,300).replace(/\*+/g,'').trim();const style=clean(m.style,40);
        if(p.length<3)return reply(false,'Describe the image you want.');if(NSFW.test(p+' '+style)||/\*{3,}/.test(filter(m.prompt,300)))return reply(false,'Pick something else to draw. Images need to be okay for everyone.');
        if(imgQ.some(j=>j.owner===a.key))return reply(false,'Your last image is still being made. Wait for it to finish.');if(imgQ.length>=25)return reply(false,'Lots of people are making images right now. Try again in a few minutes.');
        if(a.coins<IMG_COST)return reply(false,'You need '+IMG_COST+' coins to make an image.');
        const shape={wide:[768,432],tall:[432,768]}[m.shape]||[512,512];
        addCoins(a,-IMG_COST,'Made an AI image');walletPush(c,a);
        const job={id:rid(5),owner:a.key,prompt:p+(style?', '+style:''),w:shape[0],h:shape[1],seed:crypto.randomInt(1e9),at:now()};imgQ.push(job);
        reply(true,'',{job:job.id,pos:imgQ.length,coins:a.coins,wait:Math.round((imgQ.length-1)*IMG_GAP/1000)});setTimeout(pump,0);return}
      case'img.mine':{if(need())return;const q=imgQ.findIndex(j=>j.owner===a.key);return reply(true,'',{images:Object.values(ST.imgs).filter(i=>i.owner===a.key&&!i.hidden).sort((x,y)=>y.at-x.at).map(imgView),job:q>=0?{id:imgQ[q].id,pos:q+1,prompt:imgQ[q].prompt,state:q===0&&imgBusy?'making':'queued'}:null,cost:IMG_COST})}
      case'img.del':{if(need())return;const i=ST.imgs[String(m.id)];if(!i||(i.owner!==a.key&&lvl<1))return reply(false,'That is not yours.');
        if(i.owner===a.key&&lvl<1){i.hidden=true;touch();return reply(true)}
        delete ST.imgs[i.id];for(const it of Object.values(ST.items))if(it.url===i.url)it.status='removed';fs.unlink(path.join(MEDIA,fileOf(i.url)),()=>{});audit('studio: deleted AI image',nameOf(i.owner),i.prompt.slice(0,60));touch();return reply(true)}

      case'st.review':{if(lvl<1)return reply(false,'Staff only.');
        return reply(true,'',{games:Object.values(ST.games).filter(g=>g.status==='pending').map(g=>({id:g.id,name:g.name,desc:g.desc,by:nameOf(g.owner),code:g.pend,upd:g.upd,thumb:g.thumb||''})),
          items:Object.values(ST.items).filter(it=>it.status==='pending').map(it=>iView(it,null,true))})}
      case'st.decide':{if(lvl<1)return reply(false,'Staff only.');const ok=!!m.ok,note=filter(m.note,200);
        if(m.kind==='game'){const g=ST.games[String(m.id)];if(!g||g.status!=='pending')return reply(false,'Already handled.');
          if(ok){g.pub=g.pend;g.pubAt=now();g.status='live';g.note=''}else{g.status='rejected';g.note=note||'A staff member did not approve this version.'}g.pend='';
          audit(ok?'studio: approved game':'studio: rejected game',nameOf(g.owner),g.name);notify(g.owner,{kind:'info',text:ok?'Your game "'+g.name+'" is live in Studio!':'Your game "'+g.name+'" was not approved: '+g.note})}
        else{const it=ST.items[String(m.id)];if(!it||it.status!=='pending')return reply(false,'Already handled.');it.status=ok?'live':'rejected';it.note=ok?'':(note||'A staff member did not approve this listing.');
          audit(ok?'studio: approved listing':'studio: rejected listing',nameOf(it.owner),it.name);notify(it.owner,{kind:'info',text:ok?'Your '+it.kind+' "'+it.name+'" is now in the Market!':'Your '+it.kind+' "'+it.name+'" was not approved: '+it.note})}
        touch();return reply(true)}
      case'img.all':{if(lvl<1)return reply(false,'Staff only.');return reply(true,'',{images:Object.values(ST.imgs).sort((x,y)=>y.at-x.at).slice(0,150).map(i=>({...imgView(i),by:nameOf(i.owner)})),queue:imgQ.length})}
    }
    return reply(false,'Unknown request.')}

  function http(req,res,p,a,L,t){
    if(p!=='/api/asset')return false;
    if(L.length>=LIM.upHour){json(res,429,{ok:false,err:'You uploaded a lot this hour. Try again later.'});req.resume();return true}
    if(Object.values(ST.ups).filter(u=>u.owner===a.key&&!u.hidden).length>=LIM.ups){json(res,400,{ok:false,err:'You have a lot of uploads. Delete some first.'});req.resume();return true}
    const u=new URL(req.url,'http://x'),kind=u.searchParams.get('kind')==='sound'?'sound':'image',max=kind==='sound'?LIM.snd:LIM.img;
    readBody(req,max,(e,b)=>{if(e)return json(res,413,{ok:false,err:kind==='sound'?'Sounds must be under 3 MB.':'Images must be under 1.5 MB.'});
      const ext=kind==='sound'?sniffAudio(b):sniffImg(b);if(!ext)return json(res,415,{ok:false,err:kind==='sound'?'Use an mp3, wav, ogg or m4a file.':'Use a PNG, JPEG, GIF or WebP image.'});
      const id=rid(5),file='as_'+id+'.'+ext;fs.writeFile(path.join(MEDIA,file),b,er=>{if(er)return json(res,500,{ok:false,err:'Could not save that.'});
        L.push(t);ST.ups[id]={id,owner:a.key,kind,url:'/media/'+file,name:clean(u.searchParams.get('name'),60)||kind,at:now()};touch();json(res,200,{ok:true,id,url:'/media/'+file,kind})})});
    return true}

  return{handle,http,sys:STUDIO_SYS}};
