(function(){
'use strict';
const LW=1000,LH=750;
const COLORS=['#000000','#5b5f6b','#9aa1a8','#ffffff','#e53935','#ff7a90','#ff8a3d','#f2b134','#ffe066','#7ac74f','#2e9e5b','#26c6da','#4f8fd9','#3949ab','#8e5bd6','#c56bff','#8d5a3b','#f2c9a0'];
const SIZES=[4,9,18,34];
const CSS=`.dgg.gl{animation:dgj .18s steps(2) infinite;filter:grayscale(1) contrast(1.4)}.dgg.gl .btn{font-family:monospace;letter-spacing:2px}.dgg.glx{filter:invert(1) contrast(3)}@keyframes dgj{0%{transform:translate(0,0)}50%{transform:translate(-3px,2px)}100%{transform:translate(2px,-1px)}}@media (prefers-reduced-motion:reduce){.dgg.gl{animation:none}}
.dgg{position:absolute;inset:0;background:#1a1730;color:#f1eefc;font:14px/1.35 system-ui,-apple-system,Segoe UI,sans-serif;overflow:hidden}
.dgg *{box-sizing:border-box}.dgg button{font:inherit;cursor:pointer}
.dgg .scr{position:absolute;inset:0;overflow:auto;display:none}.dgg .scr.on{display:block}
.dgg .menu{max-width:620px;margin:0 auto;padding:40px 18px;text-align:center}
.dgg h1{margin:0;font-size:54px;font-weight:900;letter-spacing:-1px;color:#fff;text-shadow:3px 3px 0 #ffb300,6px 6px 0 #7b4dff}
.dgg .tag{color:#c9c2ea;margin:10px 0 26px}
.dgg .btn{border:0;border-radius:12px;padding:12px 20px;font-weight:800;background:#33295a;color:#f1eefc}.dgg .btn.go{background:#ffe066;color:#2a2205}.dgg .btn.big{font-size:18px;padding:14px 30px}.dgg .btn.red{background:#e53935;color:#fff}.dgg .btn:disabled{opacity:.45}
.dgg input,.dgg select,.dgg textarea{padding:10px 12px;border-radius:10px;border:2px solid #3b3166;background:#110e22;color:#fff;font:inherit}
.dgg .row{display:flex;gap:8px;justify-content:center;align-items:center;flex-wrap:wrap;margin:12px 0}
.dgg .lob{max-width:620px;margin:0 auto;padding:30px 18px}.dgg .code{font-size:42px;font-weight:900;letter-spacing:6px;color:#ffe066}
.dgg .pl{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0}.dgg .chip{background:#2a2350;border-radius:999px;padding:6px 12px}
.dgg .sub{color:#a99fd6;font-size:13px}.dgg label{display:flex;flex-direction:column;gap:4px;font-size:12px;color:#c9c2ea;text-align:left}
.dgg .grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin:14px 0}
.dgg .game{position:absolute;inset:0;display:none;grid-template-columns:190px 1fr 280px;grid-template-rows:52px 1fr;gap:8px;padding:8px}.dgg .game.on{display:grid}
.dgg .top{grid-column:1/4;display:flex;align-items:center;gap:12px;background:#241e44;border-radius:12px;padding:0 82px 0 12px;position:relative;overflow:hidden}
.dgg .top .tm{width:42px;height:42px;border-radius:50%;background:#33295a;display:grid;place-items:center;font-weight:900;font-size:16px;flex:0 0 auto}
.dgg .top .rd{font-weight:700;color:#c9c2ea;white-space:nowrap}.dgg .top .hint{flex:1;text-align:center;font-size:24px;font-weight:900;letter-spacing:5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dgg .top .hint small{font-size:12px;letter-spacing:0;color:#a99fd6;margin-left:6px}
.dgg .top .bar{position:absolute;left:0;bottom:0;height:4px;background:#ffe066;transition:width .25s linear}
.dgg .plist{background:#241e44;border-radius:12px;overflow:auto;padding:6px;display:flex;flex-direction:column;gap:4px}
.dgg .pi{display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:9px;background:#2a2350}.dgg .pi.g{background:#2e5e3a}.dgg .pi.d{outline:2px solid #ffe066}
.dgg .pi .rk{font-weight:900;color:#a99fd6;width:20px}.dgg .pi .nm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:700}.dgg .pi .sc{font-size:12px;color:#ffe066;font-weight:800}
.dgg .mid{display:flex;flex-direction:column;gap:8px;min-width:0;min-height:0}
.dgg .board{position:relative;flex:1;min-height:0;display:flex;align-items:center;justify-content:center}
.dgg canvas.cv{background:#fff;border-radius:10px;touch-action:none;box-shadow:0 6px 24px rgba(0,0,0,.35);max-width:100%;max-height:100%}
.dgg .tools{display:none;flex-wrap:wrap;gap:6px;align-items:center;justify-content:center;background:#241e44;border-radius:12px;padding:6px}.dgg .tools.on{display:flex}
.dgg .sw{width:26px;height:26px;border-radius:7px;border:2px solid rgba(0,0,0,.35)}.dgg .sw.on{outline:3px solid #ffe066;outline-offset:1px}
.dgg .sz{width:34px;height:34px;border-radius:8px;background:#33295a;border:0;display:grid;place-items:center}.dgg .sz i{display:block;border-radius:50%;background:#fff}.dgg .sz.on{background:#ffe066}.dgg .sz.on i{background:#2a2205}
.dgg .tl{border:0;border-radius:8px;padding:7px 10px;background:#33295a;color:#fff;font-weight:700}.dgg .tl.on{background:#ffe066;color:#2a2205}
.dgg .chat{background:#241e44;border-radius:12px;display:flex;flex-direction:column;min-height:0}
.dgg .log{flex:1;overflow:auto;padding:8px;display:flex;flex-direction:column;gap:3px;font-size:13px}
.dgg .log div{word-wrap:break-word}.dgg .log .k-sys{color:#a99fd6}.dgg .log .k-good{color:#7ee08a;font-weight:800}.dgg .log .k-close{color:#ffe066;font-weight:700}.dgg .log .k-reveal{color:#ffb36b;font-weight:800}.dgg .log .k-g{color:#9be7a6}.dgg .log b{color:#fff}
.dgg .chat input{margin:6px 60px 6px 6px;border-radius:10px}
.dgg .ovl{position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:rgba(15,12,30,.55);border-radius:10px;z-index:3;flex-direction:column;gap:10px;text-align:center;padding:12px}.dgg .ovl.on{display:flex}
.dgg .ovl h2{margin:0;font-size:26px}.dgg .ovl .ch{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
.dgg .pod{display:flex;align-items:flex-end;gap:10px;justify-content:center}.dgg .pod div{background:#33295a;border-radius:10px 10px 0 0;padding:8px 12px;min-width:90px}.dgg .pod b{display:block;font-size:13px}
.dgg .toast{position:absolute;left:50%;top:70px;transform:translateX(-50%);background:rgba(0,0,0,.8);padding:6px 14px;border-radius:999px;font-weight:700;z-index:9;opacity:0;transition:opacity .2s;pointer-events:none}.dgg .toast.on{opacity:1}
@media (max-width:860px){.dgg .game{grid-template-columns:1fr;grid-template-rows:auto auto auto minmax(130px,1fr);padding:6px;gap:6px}.dgg .top{grid-column:1;height:48px}.dgg .plist{flex-direction:row;overflow-x:auto;padding:4px;order:3}.dgg .pi{flex:0 0 auto;padding:4px 8px}.dgg .pi .rk{display:none}
.dgg .mid{order:2}.dgg .board{flex:0 0 auto}.dgg .chat{order:4;min-height:130px}.dgg .top .hint{font-size:18px;letter-spacing:3px}.dgg .top .rd{display:none}.dgg .top{padding-right:64px}.dgg .sw{width:22px;height:22px}.dgg .sz{width:28px;height:28px}.dgg h1{font-size:40px}}`;
let api=null,root=null,cv=null,g=null,S=null,tool={c:'#000000',w:9,k:'brush'},cur=null,sendT=0,pend=[],sid=1,lastPt=new Map();
const $=s=>root.querySelector(s);const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
let audio=null;function snd(k){try{if(!audio)audio=new(window.AudioContext||window.webkitAudioContext)();const a=audio,t=a.currentTime;const P={good:[[660,.1],[880,.12],[1320,.2]],tick:[[1200,.04]],turn:[[440,.1],[660,.15]],close:[[520,.08],[520,.08]],end:[[523,.15],[659,.15],[784,.15],[1047,.3]],join:[[700,.06]]}[k];if(!P)return;let off=0;for(const[f,d]of P){const o=a.createOscillator(),gn=a.createGain();o.type='triangle';o.frequency.value=f;o.connect(gn);gn.connect(a.destination);gn.gain.setValueAtTime(.08,t+off);gn.gain.exponentialRampToValueAtTime(.001,t+off+d);o.start(t+off);o.stop(t+off+d+.02);off+=d*.8}}catch(e){}}
function toast(t){const e=$('.toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),2200)}
function show(id){for(const s of root.querySelectorAll('.scr,.game'))s.classList.toggle('on',s.dataset.s===id)}
function isDrawer(){return S&&S.state==='draw'&&S.drawer===S.me}
function clearCv(){g.fillStyle='#fff';g.fillRect(0,0,LW,LH)}
function seg(c,w,x0,y0,x1,y1){g.strokeStyle=c;g.fillStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';if(x0===x1&&y0===y1){g.beginPath();g.arc(x0,y0,w/2,0,7);g.fill();return}g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke()}
function applyOp(o){if(o.k==='s'){const p=o.p;let last=o.n?null:lastPt.get(o.sid);for(let i=0;i<p.length;i+=2){const x=p[i],y=p[i+1];if(last)seg(o.c,o.w,last[0],last[1],x,y);else seg(o.c,o.w,x,y,x,y);last=[x,y]}lastPt.set(o.sid,last);if(!lastPt.has('c'+o.sid))lastPt.set('c'+o.sid,[o.c,o.w])}
  else if(o.k==='f')fill(o.x,o.y,o.c)}
function replay(ops){clearCv();lastPt=new Map();for(const o of ops)applyOp(Object.assign({},o,{n:1}))}
function fill(x,y,col){x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=LW||y>=LH)return;const im=g.getImageData(0,0,LW,LH),d=im.data;const i0=(y*LW+x)*4;const tr=d[i0],tg=d[i0+1],tb=d[i0+2];const r=parseInt(col.slice(1,3),16),gg=parseInt(col.slice(3,5),16),b=parseInt(col.slice(5,7),16);
  if(Math.abs(tr-r)<8&&Math.abs(tg-gg)<8&&Math.abs(tb-b)<8)return;const tol=70;const m=new Uint8Array(LW*LH);const st=[x,y];const same=j=>Math.abs(d[j]-tr)<=tol&&Math.abs(d[j+1]-tg)<=tol&&Math.abs(d[j+2]-tb)<=tol;
  while(st.length){const yy=st.pop(),xx=st.pop();let lx=xx;while(lx>0&&!m[yy*LW+lx-1]&&same((yy*LW+lx-1)*4))lx--;let rx=xx;while(rx<LW-1&&!m[yy*LW+rx+1]&&same((yy*LW+rx+1)*4))rx++;
    for(let k=lx;k<=rx;k++){const j=yy*LW+k;if(m[j])continue;m[j]=1;const q=j*4;d[q]=r;d[q+1]=gg;d[q+2]=b;d[q+3]=255;if(yy>0&&!m[j-LW]&&same((j-LW)*4)){st.push(k,yy-1)}if(yy<LH-1&&!m[j+LW]&&same((j+LW)*4)){st.push(k,yy+1)}}}
  for(let pass=0;pass<2;pass++){const add=[];for(let j=0;j<LW*LH;j++){if(m[j])continue;const xx=j%LW,yy=(j/LW)|0;if(!(xx>0&&m[j-1]||xx<LW-1&&m[j+1]||yy>0&&m[j-LW]||yy<LH-1&&m[j+LW]))continue;const q=j*4;const lum=Math.abs(d[q]-tr)+Math.abs(d[q+1]-tg)+Math.abs(d[q+2]-tb);if(lum<=330)add.push(j)}
    for(const j of add){m[j]=1;const q=j*4;d[q]=r;d[q+1]=gg;d[q+2]=b;d[q+3]=255}}
  g.putImageData(im,0,0)}
function pos(e){const r=cv.getBoundingClientRect();return[Math.round((e.clientX-r.left)/r.width*LW),Math.round((e.clientY-r.top)/r.height*LH)]}
function flush(force){if(!pend.length)return;if(!force&&performance.now()-sendT<40)return;sendT=performance.now();api.send({t:'dg.d',op:{k:'s',sid:cur.sid,c:cur.c,w:cur.w,p:pend,n:cur.first?1:0}});cur.first=false;pend=[]}
function down(e){if(!isDrawer())return;e.preventDefault();cv.setPointerCapture(e.pointerId);const[x,y]=pos(e);if(tool.k==='fill'){fill(x,y,tool.c);api.send({t:'dg.d',op:{k:'f',x,y,c:tool.c}});return}
  const c=tool.k==='erase'?'#ffffff':tool.c;cur={sid:sid++,c,w:tool.w,first:true,last:[x,y]};seg(c,tool.w,x,y,x,y);pend=[x,y];flush(true)}
function move(e){if(!cur||!isDrawer())return;const evs=e.getCoalescedEvents?e.getCoalescedEvents():[e];for(const ev of evs){const[x,y]=pos(ev);const[lx,ly]=cur.last;if(Math.hypot(x-lx,y-ly)<2)continue;seg(cur.c,cur.w,lx,ly,x,y);cur.last=[x,y];pend.push(x,y)}flush(false)}
function up(){if(!cur)return;flush(true);cur=null}
function fitCanvas(){const b=$('.board');if(!b)return;const r=b.getBoundingClientRect();let w=r.width,h=w*LH/LW;if(window.innerWidth>860&&h>r.height){h=r.height;w=h*LW/LH}cv.style.width=Math.floor(w)+'px';cv.style.height=Math.floor(h)+'px'}
function paintMenu(){const M=$('[data-s=menu] .menu');M.innerHTML='';M.append(el('h1','','Draw & Guess'),el('div','tag','Take turns drawing a secret word while everyone races to guess it. Faster guesses score more.'));
  const r=el('div','row');const q=el('button','btn go big','Quick play');q.onclick=()=>api.send({t:'dg.quick'});r.append(q);M.append(r);
  const r2=el('div','row');const cr=el('button','btn','Create a private room');cr.onclick=()=>api.send({t:'dg.create'});r2.append(cr);M.append(r2);
  const r3=el('div','row');const inp=el('input');inp.placeholder='Room code';inp.maxLength=5;inp.style.textTransform='uppercase';const jb=el('button','btn','Join');jb.onclick=()=>api.send({t:'dg.join',code:inp.value});inp.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')jb.click()};r3.append(inp,jb);M.append(r3);
  M.append(el('div','sub','Quick play drops you into a public room that starts on its own. Private rooms let you pick the rounds, timer and your own words.'))}
function paintLobby(){show('lobby');const L=$('[data-s=lobby] .lob');L.innerHTML='';const host=S.host===S.me;
  L.append(el('div','sub',S.pub?'Public room':'Private room'),el('div','code',S.code),el('div','sub',S.pub?'This room starts by itself when there are enough players.':'Share this code with friends so they can join.'));
  const pl=el('div','pl');for(const p of S.players)pl.append(el('span','chip',p.n+(p.id===S.host?' ★':'')));L.append(pl);
  if(S.pub){L.append(el('div','sub',S.players.length<2?'Waiting for one more player…':'Starting in '+S.auto+'s…'))}
  else if(host){const st=S.set;const gr=el('div','grid');const field=(lab,node)=>{const l=el('label','',lab);l.append(node);gr.append(l);return node};
    const sel=(opts,val,on)=>{const s=el('select');for(const[v,t]of opts){const o=el('option','',t);o.value=v;if(String(v)===String(val))o.selected=true;s.append(o)}s.onchange=()=>on(s.value);return s};
    field('Rounds',sel([1,2,3,4,5,6,8].map(n=>[n,n+(n>1?' rounds':' round')]),st.rounds,v=>api.send({t:'dg.set',rounds:+v})));
    field('Draw time',sel([30,45,60,80,100,120,150,180].map(n=>[n,n+' seconds']),st.time,v=>api.send({t:'dg.set',time:+v})));
    field('Max players',sel([2,4,6,8,10,12,16].map(n=>[n,n+' players']),st.max,v=>api.send({t:'dg.set',max:+v})));
    field('Words',sel([['easy','Easy'],['mixed','Mixed'],['hard','Hard']],st.diff,v=>api.send({t:'dg.set',diff:v})));L.append(gr);
    const ta=el('textarea');ta.rows=3;ta.style.width='100%';ta.placeholder='Your own words, separated by commas (optional)';ta.value=st.custom.join(', ');ta.onkeydown=e=>e.stopPropagation();ta.onchange=()=>api.send({t:'dg.set',custom:ta.value});L.append(ta);
    const on=el('label');on.style.flexDirection='row';on.style.alignItems='center';const cb=el('input');cb.type='checkbox';cb.checked=st.only;cb.onchange=()=>api.send({t:'dg.set',only:cb.checked});on.append(cb,document.createTextNode(' Only use my words'));L.append(on)}
  else L.append(el('div','sub',S.set.rounds+' rounds · '+S.set.time+' seconds to draw · '+({easy:'easy',mixed:'mixed',hard:'hard'})[S.set.diff]+' words'));
  const r=el('div','row');if(host&&!S.pub){const b=el('button','btn go big','Start');b.disabled=S.players.length<2;b.onclick=()=>api.send({t:'dg.start'});r.append(b)}const lv=el('button','btn red','Leave');lv.onclick=()=>{api.send({t:'dg.leave'});S=null;show('menu');paintMenu()};r.append(lv);L.append(r)}
function paintPlayers(){const P=$('.plist');P.innerHTML='';const sorted=S.players.slice().sort((a,b)=>b.s-a.s);sorted.forEach((p,i)=>{const d=el('div','pi'+(p.g?' g':'')+(p.d?' d':''));d.append(el('span','rk','#'+(i+1)),el('span','nm',(p.d?'✏ ':'')+p.n+(p.id===S.me?' (you)':'')),el('span','sc',String(p.s)));P.append(d)})}
let tickT=0;function paintTop(){if(!S)return;const T=$('.top');const tm=T.querySelector('.tm'),rd=T.querySelector('.rd'),h=T.querySelector('.hint'),bar=T.querySelector('.bar');
  const left=Math.max(0,Math.ceil((S.endAt-Date.now())/1000));tm.textContent=S.state==='draw'||S.state==='choose'?String(left):'';rd.textContent='Round '+Math.min(S.round,S.rounds)+' of '+S.rounds;
  bar.style.width=S.total?Math.max(0,(S.endAt-Date.now())/(S.total*1000)*100)+'%':'0%';
  if(S.state==='draw'&&left<=10&&left>0&&left!==tickT){tickT=left;snd('tick')}
  h.innerHTML='';if(S.state==='draw'&&S.hint){const me=S.drawer===S.me;h.append(document.createTextNode(me||S.hint.indexOf('_')<0?S.hint.toUpperCase():S.hint.split('').map(c=>c===' '?'  ':c).join(' ')));h.append(el('small','',me?'your word':S.hint.indexOf('_')<0?'you got it!':S.len+' letters'))}
  else if(S.state==='choose')h.textContent=S.drawer===S.me?'Pick a word':(nameOf(S.drawer)+' is picking a word…');else if(S.state==='reveal')h.textContent=(S.word||'').toUpperCase();else h.textContent=''}
function nameOf(id){const p=S.players.find(x=>x.id===id);return p?p.n:'Someone'}
function paintOverlay(){const O=$('.ovl');O.innerHTML='';O.classList.remove('on');
  if(S.state==='choose'){O.classList.add('on');if(S.drawer===S.me&&S.choices){O.append(el('h2','','Choose a word to draw'));const c=el('div','ch');S.choices.forEach((w,i)=>{const b=el('button','btn go',w);b.onclick=()=>api.send({t:'dg.pick',i});c.append(b)});O.append(c)}else O.append(el('h2','',nameOf(S.drawer)+' is choosing a word…'))}
  else if(S.state==='reveal'){O.classList.add('on');O.append(el('div','sub','The word was'),el('h2','',(S.word||'').toUpperCase()))}
  else if(S.state==='end'){O.classList.add('on');O.append(el('h2','','Game over!'));const pod=el('div','pod');const P=S.podium||[];[1,0,2].forEach(i=>{if(!P[i])return;const d=el('div');d.style.height=[150,115,90][i]+'px';d.append(el('b','',['1st','2nd','3rd'][i]),document.createTextNode(P[i].n),el('div','sub',P[i].s+' points'));pod.append(d)});O.append(pod,el('div','sub','Back to the lobby in a few seconds…'))}}
function paintTools(){const T=$('.tools');T.classList.toggle('on',isDrawer());if(T.dataset.built)return;T.dataset.built=1;
  for(const c of COLORS){const b=el('button','sw');b.style.background=c;b.dataset.c=c;b.onclick=()=>{tool.c=c;if(tool.k==='erase')tool.k='brush';syncTools()};T.append(b)}
  for(const w of SIZES){const b=el('button','sz');b.dataset.w=w;const i=el('i');i.style.width=i.style.height=Math.max(4,w/2)+'px';b.append(i);b.onclick=()=>{tool.w=w;syncTools()};T.append(b)}
  for(const[k,l]of[['brush','Brush'],['erase','Eraser'],['fill','Fill']]){const b=el('button','tl',l);b.dataset.k=k;b.onclick=()=>{tool.k=k;syncTools()};T.append(b)}
  const u=el('button','tl','Undo');u.onclick=()=>api.send({t:'dg.d',op:{k:'u'}});const x=el('button','tl','Clear');x.onclick=()=>{api.send({t:'dg.d',op:{k:'x'}})};T.append(u,x);syncTools()}
function syncTools(){for(const b of root.querySelectorAll('.sw'))b.classList.toggle('on',b.dataset.c===tool.c&&tool.k!=='erase');for(const b of root.querySelectorAll('.sz'))b.classList.toggle('on',+b.dataset.w===tool.w);for(const b of root.querySelectorAll('.tl[data-k]'))b.classList.toggle('on',b.dataset.k===tool.k)}
function line(o){const L=$('.log');const d=el('div','k-'+(o.kind||'chat'));if(o.n&&o.kind!=='good'){d.append(el('b','',o.n+': '),document.createTextNode(o.text))}else d.textContent=o.text;L.append(d);while(L.children.length>120)L.firstChild.remove();L.scrollTop=L.scrollHeight}
function rx(m){if(!root)return;const t=m.t;
  if(t==='dg.err'){toast(m.text);return}if(t==='dg.left')return;
  if(t==='dg.glitch'){root.classList.add('glx');setTimeout(()=>{if(api.glitch)api.glitch()},350);return}
  if(t==='dg.state'){const prev=S;S=m;S.endAt=Date.now()+m.left*1000;root.classList.toggle('gl',!!m.gl);
    if(m.state==='lobby'){paintLobby();return}
    if(!prev||prev.state==='lobby'||!$('.game').classList.contains('on')){show('game');setTimeout(fitCanvas,0)}
    if(prev&&prev.drawer!==m.drawer&&m.state==='choose'){replay([]);snd('turn')}
    if(m.state==='end'&&(!prev||prev.state!=='end'))snd('end');
    paintPlayers();paintTop();paintOverlay();paintTools();cv.style.cursor=isDrawer()?'crosshair':'default';$('.chat input').placeholder=isDrawer()?'Chat (no giving away the word!)':'Type your guess here';return}
  if(t==='dg.ops'){replay(m.ops);return}
  if(t==='dg.op'){applyOp(m.op);return}
  if(t==='dg.chat'){line(m);if(m.kind==='good')snd('good');else if(m.kind==='close')snd('close');return}
  if(t==='dg.right'){toast('You got it! +'+m.pts);return}}
function start(box,a){api=a;root=el('div','dgg');const st=document.createElement('style');st.textContent=CSS;root.append(st);
  root.insertAdjacentHTML('beforeend','<div class="scr" data-s="menu"><div class="menu"></div></div><div class="scr" data-s="lobby"><div class="lob"></div></div><div class="game" data-s="game"><div class="top"><div class="tm"></div><div class="rd"></div><div class="hint"></div><div class="bar"></div></div><div class="plist"></div><div class="mid"><div class="board"><canvas class="cv" width="1000" height="750"></canvas><div class="ovl"></div></div><div class="tools"></div></div><div class="chat"><div class="log"></div><input maxlength="100" placeholder="Type your guess here"></div></div><div class="toast"></div>');
  box.innerHTML='';box.append(root);cv=$('canvas.cv');g=cv.getContext('2d',{willReadFrequently:true});clearCv();
  cv.addEventListener('pointerdown',down);cv.addEventListener('pointermove',move);cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  const ci=$('.chat input');ci.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'&&ci.value.trim()){api.send({t:'dg.g',text:ci.value.trim()});ci.value=''}});
  const iv=setInterval(()=>{if(S&&root&&$('.game').classList.contains('on'))paintTop()},250);addEventListener('resize',fitCanvas);show('menu');paintMenu();
  return()=>{try{api.send({t:'dg.leave'})}catch(e){}clearInterval(iv);removeEventListener('resize',fitCanvas);root&&root.remove();root=null;S=null}}
window.DGG={start,rx};
})();
