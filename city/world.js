(function(){
const TS=80,BL=12,NB=9,MW=6,MN=6,MS=6,ME=22,SPAN=NB*BL+2,GW=MW+SPAN+ME,GH=MN+SPAN+MS,PW=GW*TS,PH=GH*TS,CH=640;
const T={W:0,SA:1,GR:2,RD:3,SW:4,BD:5,PL:6,PK:7,PZ:8,PO:9,DK:10,FN:11,CT:12,PD:13};
const SOLID=new Uint8Array(16);for(const k of[T.W,T.BD,T.PL,T.PO,T.FN,T.CT])SOLID[k]=1;
const INK='#1b1d29';
function rnd(s){let a=s>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hx(c,a){const n=parseInt(c.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;if(a>0){r+=(255-r)*a;g+=(255-g)*a;b+=(255-b)*a}else{r*=1+a;g*=1+a;b*=1+a}return'rgb('+(r|0)+','+(g|0)+','+(b|0)+')'}
const rr=(c,x,y,w,h,r)=>{c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h)};
const fs=(c,f,s,lw)=>{if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=lw||2;c.stroke()}};
const roadX=i=>MW+i*BL,roadY=i=>MN+i*BL;
const isRoadCol=tx=>{const d=tx-MW;return d>=0&&d<SPAN&&d%BL<2},isRoadRow=ty=>{const d=ty-MN;return d>=0&&d<SPAN&&d%BL<2};
const SPECIAL=[
  {bx:6,by:6,k:'home',n:'Safehouse',sub:'Your garage'},{bx:4,by:6,k:'police',n:'Police HQ'},{bx:2,by:4,k:'hospital',n:'Mercy Hospital'},
  {bx:1,by:5,k:'spray',n:'Spray Shack'},{bx:7,by:2,k:'spray',n:'Spray Shack'},{bx:2,by:8,k:'docks',n:'Export Docks'},{bx:5,by:7,k:'mods',n:'Neon Customs'},
  {bx:7,by:5,k:'dealer',n:'Coastline Motors'},{bx:4,by:3,k:'bank',n:'Coast Bank'},{bx:6,by:2,k:'jewel',n:'Diamond Row'},{bx:3,by:6,k:'arms',n:'Coast Arms'},
  {bx:0,by:3,k:'prop',n:'Sudsy Car Wash',id:'wash',price:5000,inc:40},{bx:7,by:1,k:'prop',n:'Club Neon',id:'club',price:25000,inc:180},{bx:8,by:4,k:'prop',n:'Flamingo Hotel',id:'hotel',price:100000,inc:650},
  {bx:1,by:7,k:'prop',n:'Big Wheel Garage',id:'garage2',price:12000,inc:90},{bx:5,by:1,k:'prop',n:'Sunset Tower',id:'tower',price:60000,inc:400}];
const PAL={res:['#f4b6a0','#f7d794','#a8d8c8','#c3b7e8','#f2a9b8','#9fd0ee','#f3e3c3'],beach:['#ff9ec7','#7fe3dc','#ffd27a','#b8a6ff','#9ef0b0','#ffb58a'],down:['#5d6b86','#7a8aa8','#4a556e','#8d9ab3','#3f6f8f','#6b7d9c'],ind:['#9a8f7f','#7f8a8f','#a39280','#8c8478']};
function gen(seed){const r=rnd(seed||20261),tile=new Uint8Array(GW*GH),blds=[],palms=[],lamps=[],ramps=[],gems=[],spots=[],pads=[],props=[],conts=[];
  const set=(x,y,v)=>{if(x>=0&&y>=0&&x<GW&&y<GH)tile[y*GW+x]=v},get=(x,y)=>x<0||y<0||x>=GW||y>=GH?T.W:tile[y*GW+x];
  for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){let v=T.W;const inX=x>=MW-2&&x<MW+SPAN+2,inY=y>=MN-2&&y<MN+SPAN+2;if(inX&&inY)v=T.SA;if(x>=MW&&x<MW+SPAN+8&&inY)v=T.SA;set(x,y,v)}
  for(let y=MN;y<MN+SPAN;y++)for(let x=MW;x<MW+SPAN;x++){set(x,y,isRoadCol(x)||isRoadRow(y)?T.RD:T.SW)}
  for(let k=0;k<12;k++){set(MW+SPAN+8+k,MN+SPAN/2|0,T.DK);set(MW+SPAN+8+k,(MN+SPAN/2|0)+1,T.DK)}
  for(let y=MN+4;y<MN+SPAN-4;y+=7)if(r()<.8){const x=MW+SPAN+2+((r()*5)|0);palms.push({x:(x+.5)*TS,y:(y+.5)*TS,s:.9+r()*.3});set(x,y,T.PL)}
  const B=(x,y,w,h,o)=>{const b=Object.assign({x:x*TS,y:y*TS,w:w*TS,h:h*TS,tx:x,ty:y,tw:w,th:h,id:blds.length,seed:(r()*1e9)|0},o);blds.push(b);for(let j=0;j<h;j++)for(let i=0;i<w;i++)set(x+i,y+j,T.BD);return b};
  const fill=(x,y,w,h,v)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)set(x+i,y+j,v)};
  const palm=(x,y)=>{if(get(x,y)===T.BD||get(x,y)===T.PO)return;set(x,y,T.PL);palms.push({x:(x+.5)*TS+(r()-.5)*10,y:(y+.5)*TS+(r()-.5)*10,s:.85+r()*.35})};
  const pick=a=>a[(r()*a.length)|0];
  for(let by=0;by<NB;by++)for(let bx=0;bx<NB;bx++){const ix=MW+bx*BL+3,iy=MN+by*BL+3,S=8;const sp=SPECIAL.find(s=>s.bx===bx&&s.by===by);
    const dist=bx===8?'beach':bx>=3&&bx<=5&&by>=2&&by<=5?'down':by>=7&&bx<=4?'ind':(bx===1&&by<=2)||(bx===2&&by===1)||(bx===6&&by===4)?'park':'res';
    if(sp){const b=B(ix,iy,S,4,{H:dist==='down'?130:70,col:sp.k==='police'?'#5a7fb8':sp.k==='hospital'?'#f1f3f7':sp.k==='bank'?'#b9a27a':sp.k==='jewel'?'#c9b8ff':sp.k==='spray'?'#ff8a5c':sp.k==='arms'?'#7d8a6a':sp.k==='docks'?'#8c8478':sp.k==='mods'?'#5b3d8a':sp.k==='dealer'?'#7fe3dc':sp.k==='home'?'#f7d794':'#ff9ec7',sign:sp.n,kind:sp.k});
      fill(ix,iy+4,S,4,T.PK);fill(ix+3,iy+5,2,2,T.PD);const pad={x:(ix+4)*TS,y:(iy+6)*TS,r:TS*.95,k:sp.k,n:sp.n,b:b.id,id:sp.id||sp.k+bx+'_'+by,price:sp.price||0,inc:sp.inc||0,bx,by};pads.push(pad);b.pad=pad;if(sp.k==='prop')props.push(pad);
      if(sp.k==='docks'){for(let k=0;k<5;k++){const cx=ix+((k*2)%8),cy=iy+(k<4?6:7);}}
      palm(ix,iy+7);palm(ix+S-1,iy+7);continue}
    if(dist==='down'){const n=r()<.5?1:2;if(n===1){B(ix+1,iy+1,6,6,{H:150+((r()*90)|0),col:pick(PAL.down),roof:pick(['heli','ac','garden']),kind:'tower'});fill(ix,iy,S,1,T.PZ);fill(ix,iy+7,S,1,T.PZ);fill(ix,iy,1,S,T.PZ);fill(ix+7,iy,1,S,T.PZ)}
      else{B(ix,iy,S,3,{H:120+((r()*80)|0),col:pick(PAL.down),roof:pick(['ac','heli']),kind:'tower'});B(ix+1,iy+5,6,3,{H:90+((r()*60)|0),col:pick(PAL.down),roof:'ac',kind:'tower'});fill(ix,iy+3,S,2,T.PZ);fill(ix,iy+5,1,3,T.PZ);fill(ix+7,iy+5,1,3,T.PZ)}}
    else if(dist==='beach'){B(ix,iy,5,4,{H:80+((r()*40)|0),col:pick(PAL.beach),roof:'pool',kind:'hotel',deco:1});B(ix,iy+5,5,3,{H:60,col:pick(PAL.beach),roof:'ac',kind:'hotel',deco:1});fill(ix+5,iy,3,S,T.PZ);fill(ix+5,iy+2,3,3,T.PO);palm(ix+5,iy);palm(ix+7,iy+6);palm(ix+5,iy+7);fill(ix,iy+4,5,1,T.PZ)}
    else if(dist==='ind'){B(ix,iy,5,4,{H:46,col:pick(PAL.ind),roof:'ware',kind:'ware'});fill(ix,iy+4,S,4,T.PK);fill(ix+5,iy,3,4,T.PK);for(let k=0;k<3;k++){const cxx=ix+1+k*2,cyy=iy+5+(k%2);set(cxx,cyy,T.CT);set(cxx+1,cyy,T.CT);conts.push({x:cxx*TS,y:cyy*TS,w:2*TS,h:TS,col:pick(['#d9534f','#3a7bd5','#f0ad4e','#5cb85c','#7a5cff'])})}}
    else if(dist==='park'){fill(ix,iy,S,S,T.GR);const pond=r()<.6;if(pond){fill(ix+2,iy+2,4,3,T.W)}fill(ix,iy+3+(pond?3:0),S,1,T.PZ);fill(ix+3+(pond?3:0),iy,1,S,T.PZ);for(let k=0;k<9;k++){const x=ix+((r()*S)|0),y=iy+((r()*S)|0);if(get(x,y)===T.GR)palm(x,y)}}
    else{for(let q=0;q<4;q++){const qx=ix+(q%2)*4,qy=iy+(q>>1)*4;fill(qx,qy,4,4,T.GR);B(qx+(q%2?1:0),qy,3,2,{H:44+((r()*14)|0),col:pick(PAL.res),roof:'tile',kind:'house'});if(r()<.55)set(qx+(q%2?0:3),qy+3,T.PO);set(qx+(q%2?1:2),qy+2,T.PK);set(qx+(q%2?1:2),qy+3,T.PK);if(r()<.7)palm(qx+(q%2?3:0),qy+2)}}}
  for(let i=0;i<=NB;i++)for(let j=0;j<NB;j++){const x0=roadX(i),y0=roadY(j);for(const yy of[y0+3,y0+7,y0+11])if(get(x0+2,yy)===T.SW||get(x0+2,yy)===T.PZ)lamps.push({x:(x0+2)*TS+12,y:yy*TS+40})}
  for(const[a,b,dir]of[[[roadX(1),roadY(4)+6],0,'v'],[[roadX(7)+6,roadY(8)],0,'h'],[[roadX(5),roadY(1)+5],0,'v'],[[roadX(3)+7,roadY(5)],0,'h'],[[roadX(9),roadY(6)+6],0,'v']]){const tx=a[0],ty=a[1];ramps.push({x:(dir==='v'?tx+1:tx+.5)*TS,y:(dir==='v'?ty+.5:ty+1)*TS,dir,w:dir==='v'?2*TS:TS,h:dir==='v'?TS:2*TS})}
  const walk=[];for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){const v=get(x,y);if(v===T.SW||v===T.PZ||v===T.SA||v===T.GR||v===T.DK)walk.push([x,y])}
  const rg=rnd(777);while(gems.length<25){const[x,y]=walk[(rg()*walk.length)|0];if(gems.some(g=>Math.abs(g.x-(x+.5)*TS)<TS*6&&Math.abs(g.y-(y+.5)*TS)<TS*6))continue;gems.push({id:gems.length,x:(x+.5)*TS,y:(y+.5)*TS})}
  const hosp=pads.find(p=>p.k==='hospital'),pol=pads.find(p=>p.k==='police'),home=pads.find(p=>p.k==='home');
  const races=[{id:'r1',n:'Ocean Drive Sprint',pts:[[9,0],[9,3],[9,6],[9,9],[6,9],[6,7]],pay:3000},{id:'r2',n:'Downtown Loop',pts:[[3,2],[6,2],[6,5],[3,5],[3,2],[6,2]],pay:2500},{id:'r3',n:'Island Grand Tour',pts:[[0,0],[5,0],[9,0],[9,5],[9,9],[4,9],[0,9],[0,4],[0,0]],pay:6000}].map(R=>({...R,cp:R.pts.map(([i,j])=>({x:(roadX(i)+1)*TS,y:(roadY(j)+1)*TS}))}));
  return{tile,blds,palms,lamps,ramps,gems,pads,props,conts,races,get,hosp,pol,home,seed}}
function solidAt(W,px,py){const tx=Math.floor(px/TS),ty=Math.floor(py/TS);return SOLID[W.get(tx,ty)]===1}
function tileAt(W,px,py){return W.get(Math.floor(px/TS),Math.floor(py/TS))}
function drawTile(g,W,x,y,v,r){const X=x*TS,Y=y*TS;
  if(v===T.W){g.fillStyle='#2a88c8';g.fillRect(X,Y,TS,TS);g.fillStyle='rgba(255,255,255,.08)';for(let k=0;k<3;k++){g.fillRect(X+r()*60,Y+r()*70,14+r()*14,2)}
    for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=W.get(x+dx,y+dy);if(n!==T.W&&n!==T.DK){g.fillStyle='rgba(255,255,255,.55)';if(dx===1)g.fillRect(X+TS-6,Y,6,TS);if(dx===-1)g.fillRect(X,Y,6,TS);if(dy===1)g.fillRect(X,Y+TS-6,TS,6);if(dy===-1)g.fillRect(X,Y,TS,6);g.fillStyle='rgba(120,200,230,.6)';if(dx===1)g.fillRect(X+TS-14,Y,8,TS);if(dx===-1)g.fillRect(X+6,Y,8,TS);if(dy===1)g.fillRect(X,Y+TS-14,TS,8);if(dy===-1)g.fillRect(X,Y+6,TS,8)}}return}
  if(v===T.SA||v===T.PL&&!isCity(x,y)){g.fillStyle='#f0d9a0';g.fillRect(X,Y,TS,TS);for(let k=0;k<6;k++){g.fillStyle=k%2?'rgba(190,150,90,.28)':'rgba(255,255,255,.3)';g.fillRect(X+r()*76,Y+r()*76,3,3)}return}
  if(v===T.GR||v===T.PL&&isCity(x,y)&&!isWalkway(W,x,y)){g.fillStyle='#6fbd52';g.fillRect(X,Y,TS,TS);for(let k=0;k<7;k++){g.fillStyle=['#7cc75c','#62ad47','#78c258'][k%3];g.beginPath();g.ellipse(X+r()*TS,Y+r()*TS,8+r()*12,5+r()*6,r()*3,0,7);g.fill()}return}
  if(v===T.RD){g.fillStyle='#3b3e48';g.fillRect(X,Y,TS,TS);for(let k=0;k<5;k++){g.fillStyle='rgba(255,255,255,.035)';g.fillRect(X+r()*76,Y+r()*76,4,4)}return}
  if(v===T.SW||v===T.PL||v===T.PZ){const pz=v===T.PZ;g.fillStyle=pz?'#e2cfa6':'#cfcabf';g.fillRect(X,Y,TS,TS);g.strokeStyle=pz?'rgba(140,105,60,.3)':'rgba(90,90,100,.25)';g.lineWidth=1.5;for(let k=0;k<=TS;k+=pz?20:40){g.beginPath();g.moveTo(X+k,Y);g.lineTo(X+k,Y+TS);g.moveTo(X,Y+k);g.lineTo(X+TS,Y+k);g.stroke()}
    for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=W.get(x+dx,y+dy);if(n===T.RD){g.fillStyle='#9a958a';if(dx===1)g.fillRect(X+TS-5,Y,5,TS);if(dx===-1)g.fillRect(X,Y,5,TS);if(dy===1)g.fillRect(X,Y+TS-5,TS,5);if(dy===-1)g.fillRect(X,Y,TS,5)}}return}
  if(v===T.PK||v===T.PD){g.fillStyle=v===T.PD?'#565a66':'#4a4e59';g.fillRect(X,Y,TS,TS);if(v===T.PK){g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=3;g.beginPath();g.moveTo(X+4,Y);g.lineTo(X+4,Y+TS*.55);g.stroke()}return}
  if(v===T.PO){g.fillStyle='#f3f4f6';g.fillRect(X,Y,TS,TS);g.fillStyle='#3fc7e8';rr(g,X+8,Y+8,TS-16,TS-16,8);g.fill();g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=2;g.beginPath();g.moveTo(X+16,Y+30);g.quadraticCurveTo(X+40,Y+22,X+64,Y+32);g.stroke();return}
  if(v===T.DK){g.fillStyle='#b5824e';g.fillRect(X,Y,TS,TS);g.strokeStyle='rgba(70,40,15,.45)';g.lineWidth=2;for(let k=0;k<TS;k+=16){g.beginPath();g.moveTo(X+k,Y);g.lineTo(X+k,Y+TS);g.stroke()}return}
  if(v===T.CT||v===T.BD){g.fillStyle='#4a4e59';g.fillRect(X,Y,TS,TS);return}
  g.fillStyle='#888';g.fillRect(X,Y,TS,TS)}
const isCity=(x,y)=>x>=MW&&x<MW+SPAN&&y>=MN&&y<MN+SPAN;
const isWalkway=(W,x,y)=>{for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=W.get(x+dx,y+dy);if(n===T.SW||n===T.PZ)return true}return false};
function roadMarks(g,W,x0,y0,x1,y1){g.lineCap='butt';
  for(let i=0;i<=NB;i++){const rx=roadX(i),ry=roadY(i);
    for(let ty=y0;ty<=y1;ty++){if(!isRoadCol(rx)||isRoadRow(ty)||ty<MN||ty>=MN+SPAN)continue;const X=(rx+1)*TS,Y=ty*TS;g.fillStyle='#f2c230';g.fillRect(X-4,Y+6,3,TS-12);g.fillRect(X+1,Y+6,3,TS-12);g.fillStyle='rgba(255,255,255,.75)';g.fillRect(rx*TS+5,Y,3,TS);g.fillRect((rx+2)*TS-8,Y,3,TS);
      if(isRoadRow(ty-1)||isRoadRow(ty+1)){g.fillStyle='rgba(255,255,255,.85)';for(let k=0;k<7;k++)g.fillRect(rx*TS+10+k*21,Y+(isRoadRow(ty-1)?10:TS-36),12,26)}}
    for(let tx=x0;tx<=x1;tx++){if(!isRoadRow(ry)||isRoadCol(tx)||tx<MW||tx>=MW+SPAN)continue;const X=tx*TS,Y=(ry+1)*TS;g.fillStyle='#f2c230';g.fillRect(X+6,Y-4,TS-12,3);g.fillRect(X+6,Y+1,TS-12,3);g.fillStyle='rgba(255,255,255,.75)';g.fillRect(X,ry*TS+5,TS,3);g.fillRect(X,(ry+2)*TS-8,TS,3);
      if(isRoadCol(tx-1)||isRoadCol(tx+1)){g.fillStyle='rgba(255,255,255,.85)';for(let k=0;k<7;k++)g.fillRect(X+(isRoadCol(tx-1)?10:TS-36),ry*TS+10+k*21,26,12)}}}}
function renderChunk(W,cx,cy,res){const c=document.createElement('canvas');c.width=c.height=Math.round(CH*res);const g=c.getContext('2d');g.scale(res,res);g.translate(-cx*CH,-cy*CH);g.lineJoin='round';
  const x0=Math.floor(cx*CH/TS),y0=Math.floor(cy*CH/TS),n=CH/TS;
  for(let y=y0-1;y<y0+n+1;y++)for(let x=x0-1;x<x0+n+1;x++){const r=rnd((x*73856093)^(y*19349663)^W.seed);drawTile(g,W,x,y,W.get(x,y),r)}
  roadMarks(g,W,x0-1,y0-1,x0+n,y0+n);
  for(const p of W.pads){if(p.x<cx*CH-200||p.x>cx*CH+CH+200||p.y<cy*CH-200||p.y>cy*CH+CH+200)continue;g.save();g.translate(p.x,p.y);g.strokeStyle='#ffd23f';g.lineWidth=5;g.setLineDash([16,10]);rr(g,-TS+6,-TS+6,TS*2-12,TS*2-12,14);g.stroke();g.setLineDash([]);g.restore()}
  for(const R of W.ramps){if(R.x<cx*CH-200||R.x>cx*CH+CH+200||R.y<cy*CH-200||R.y>cy*CH+CH+200)continue;g.save();g.translate(R.x,R.y);if(R.dir==='h')g.rotate(Math.PI/2);const w=TS*2-16,h=TS*.8;const gr=g.createLinearGradient(0,-h/2,0,h/2);gr.addColorStop(0,'#c9a06a');gr.addColorStop(1,'#8a6a3e');g.fillStyle=gr;rr(g,-w/2,-h/2,w,h,6);g.fill();g.strokeStyle=INK;g.lineWidth=3;g.stroke();g.fillStyle='#ffd23f';for(let k=-3;k<=3;k++){g.beginPath();g.moveTo(k*20-6,h/2-8);g.lineTo(k*20,-h/2+8);g.lineTo(k*20+6,h/2-8);g.fill()}g.restore()}
  for(const b of W.blds){if(b.x>cx*CH+CH+20||b.x+b.w<cx*CH-20||b.y>cy*CH+CH+20||b.y+b.h<cy*CH-20)continue;g.fillStyle='rgba(0,0,0,.25)';g.fillRect(b.x+10,b.y+10,b.w,b.h)}
  return c}
function bSprite(b){const H=b.H,w=b.w,h=b.h,c=document.createElement('canvas');c.width=w+8;c.height=h+H+8;const g=c.getContext('2d');g.translate(4,4);g.lineJoin='round';const r=rnd(b.seed);const col=b.col;
  const wallTop=h,wallH=H;
  const wg=g.createLinearGradient(0,wallTop,0,wallTop+wallH);wg.addColorStop(0,hx(col,-.18));wg.addColorStop(1,hx(col,-.34));g.fillStyle=wg;g.fillRect(0,wallTop,w,wallH);
  b.win=[];const rows=Math.max(1,Math.floor((wallH-18)/26)),cols=Math.max(2,Math.floor((w-16)/30));
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const wx=10+i*((w-20)/cols),wy=wallTop+10+j*26,ww=(w-20)/cols-8,wh=16;if(b.sign&&j===rows-1&&i>=cols/2-2&&i<=cols/2+1)continue;
    g.fillStyle=b.kind==='house'?'#7ec8e8':b.deco?'#bfeff5':'#9cc9e6';g.fillRect(wx,wy,ww,wh);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(wx+2,wy+2,ww*.35,wh-4);g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=1.5;g.strokeRect(wx,wy,ww,wh);if(r()<.45)b.win.push([wx,wy-H,ww,wh])}
  if(b.deco){g.fillStyle='rgba(255,255,255,.55)';g.fillRect(0,wallTop+4,w,4);g.fillStyle=hx(col,.25);for(let i=0;i<w;i+=40)g.fillRect(i+18,wallTop,4,wallH)}
  if(b.sign){const sw=Math.min(w-20,Math.max(120,b.sign.length*13+30)),sx=(w-sw)/2,sy=wallTop+wallH-38;rr(g,sx,sy,sw,30,6);fs(g,'#1b1d29','#ffd23f',2.5);g.fillStyle='#ffd23f';g.font='900 16px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(b.sign.toUpperCase(),w/2,sy+15);b.neon=[w/2,sy+15-H,sw]}
  if(b.kind==='house'){rr(g,w/2-12,wallTop+wallH-26,24,26,[6,6,0,0]);fs(g,'#7a5434',INK,2)}
  g.strokeStyle=INK;g.lineWidth=3;g.strokeRect(0,wallTop,w,wallH);
  const R0=0;
  if(b.roof==='tile'){rr(g,-4,R0-4,w+8,h+8,10);fs(g,hx(col,-.05),INK,3);g.fillStyle='#d8735a';rr(g,6,R0+6,w-12,h-12,6);g.fill();g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=2;for(let k=12;k<h-6;k+=12){g.beginPath();g.moveTo(8,R0+k);g.lineTo(w-8,R0+k);g.stroke()}g.strokeStyle=INK;g.lineWidth=2.5;g.beginPath();g.moveTo(6,R0+h/2);g.lineTo(w-6,R0+h/2);g.stroke()}
  else{rr(g,0,R0,w,h,6);fs(g,hx(col,.08),INK,3.5);rr(g,8,R0+8,w-16,h-16,4);fs(g,hx(col,-.06));g.strokeStyle='rgba(255,255,255,.25)';g.lineWidth=2;g.strokeRect(8,R0+8,w-16,h-16);
    if(b.roof==='heli'){g.beginPath();g.arc(w/2,R0+h/2,Math.min(w,h)*.28,0,7);fs(g,'#3a3f4f',INK,3);g.strokeStyle='#ffd23f';g.lineWidth=4;g.beginPath();g.arc(w/2,R0+h/2,Math.min(w,h)*.24,0,7);g.stroke();g.fillStyle='#fff';g.font='900 '+Math.round(Math.min(w,h)*.22)+'px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText('H',w/2,R0+h/2+2)}
    if(b.roof==='pool'){rr(g,w*.2,R0+h*.25,w*.6,h*.5,10);fs(g,'#3fc7e8','#fff',4);for(let k=0;k<4;k++){rr(g,w*.12+k*w*.2,R0+h*.08,16,10,3);fs(g,['#ff6b8a','#ffd166','#fff','#7fe3dc'][k],INK,1.5)}}
    if(b.roof==='garden'){for(let k=0;k<6;k++){g.beginPath();g.arc(20+r()*(w-40),R0+20+r()*(h-40),12+r()*10,0,7);fs(g,'#5fb34e',INK,2)}}
    if(b.roof==='ware'){g.strokeStyle='rgba(0,0,0,.2)';g.lineWidth=3;for(let k=20;k<w-10;k+=22){g.beginPath();g.moveTo(k,R0+10);g.lineTo(k,R0+h-10);g.stroke()}}
    if(b.roof==='ac'||b.roof==='heli'||b.roof==='ware'){for(let k=0;k<(b.roof==='ac'?4:2);k++){const ax=14+r()*(w-60),ay=R0+14+r()*(h-50);rr(g,ax,ay,30,24,4);fs(g,'#cfd3da',INK,2);g.beginPath();g.arc(ax+15,ay+12,7,0,7);fs(g,'#8a909c',INK,1.5)}}
    if(b.deco){g.strokeStyle='#ff5fa2';g.lineWidth=3;g.strokeRect(4,R0+4,w-8,h-8)}}
  return c}
function palmSprite(s){const c=document.createElement('canvas');c.width=180;c.height=210;const g=c.getContext('2d');g.translate(90,190);g.scale(s,s);g.lineJoin='round';g.lineCap='round';
  g.fillStyle='rgba(0,0,0,.22)';g.beginPath();g.ellipse(18,4,40,12,0,0,7);g.fill();
  g.strokeStyle=INK;g.lineWidth=14;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-8,-60,10,-120);g.stroke();g.strokeStyle='#a8774a';g.lineWidth=9;g.stroke();g.strokeStyle='rgba(70,40,15,.5)';g.lineWidth=2;for(let k=1;k<9;k++){const u=k/9,x=-8*2*u*(1-u)+10*u*u,y=-120*u;g.beginPath();g.moveTo(x-5,y);g.lineTo(x+5,y-2);g.stroke()}
  for(let i=0;i<7;i++){const a=i/7*Math.PI*2+.3;g.save();g.translate(10,-122);g.rotate(a);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(28,-16,60,6);g.quadraticCurveTo(30,-2,0,6);g.closePath();g.fillStyle=i%2?'#3f9a3c':'#4fb34a';g.fill();g.strokeStyle=INK;g.lineWidth=2.5;g.stroke();g.restore()}
  g.beginPath();g.arc(10,-120,8,0,7);fs(g,'#7a5434',INK,2);return c}
const CARS={compact:{L:74,W:40,spd:430,acc:400,grip:7.5,hp:80,m:1,n:'Bolt'},sedan:{L:88,W:44,spd:490,acc:420,grip:7.5,hp:100,m:1.1,n:'Cruiser'},taxi:{L:88,W:44,spd:500,acc:430,grip:7.5,hp:100,m:1.1,n:'Taxi'},
  police:{L:92,W:46,spd:590,acc:520,grip:8.5,hp:150,m:1.3,n:'Police cruiser'},sports:{L:86,W:44,spd:660,acc:600,grip:8.8,hp:90,m:1,n:'Viper GT'},muscle:{L:94,W:46,spd:620,acc:560,grip:6.2,hp:130,m:1.25,n:'Stallion'},
  super:{L:90,W:46,spd:780,acc:700,grip:9.4,hp:110,m:1.05,n:'Excalibur X'},van:{L:100,W:50,spd:420,acc:330,grip:6.2,hp:170,m:1.6,n:'Pony van'},truck:{L:132,W:54,spd:380,acc:260,grip:5.6,hp:240,m:2.5,n:'Hauler'},
  pickup:{L:96,W:48,spd:510,acc:440,grip:6.6,hp:140,m:1.4,n:'Ranger'},swat:{L:106,W:52,spd:560,acc:480,grip:7.5,hp:300,m:2,n:'Armored van'},bike:{L:56,W:22,spd:640,acc:640,grip:9.5,hp:60,m:.6,n:'Zip bike'}};
const CAR_COLS=['#e85d4a','#2f6fd6','#f2c230','#3ddc97','#ffffff','#2b2d38','#b388ff','#ff8fa3','#7fe3dc','#ff8a3d','#9aa3b8','#5a3d22'];
function carSprite(k,col,sc){const D=CARS[k],L=D.L,Wd=D.W,c=document.createElement('canvas');sc=sc||2;c.width=Math.ceil((L+12)*sc);c.height=Math.ceil((Wd+12)*sc);const g=c.getContext('2d');g.scale(sc,sc);g.translate((L+12)/2,(Wd+12)/2);g.lineJoin='round';
  if(k==='bike'){rr(g,-L/2,-5,14,10,4);fs(g,'#2a2a2e',INK,2);rr(g,L/2-14,-5,14,10,4);fs(g,'#2a2a2e',INK,2);rr(g,-L/2+8,-Wd/2+3,L-16,Wd-6,8);fs(g,col,INK,2.5);rr(g,4,-Wd/2+1,6,Wd-2,2);fs(g,'#999',INK,1.5);g.fillStyle='#fff6c2';g.beginPath();g.arc(L/2-2,0,3,0,7);g.fill();return c}
  const body=hx(col,0),dark=hx(col,-.3),lite=hx(col,.25);
  for(const sx of[-1,1])for(const sy of[-1,1]){rr(g,sx*L*.3-9,sy*(Wd/2)-(sy>0?5:3),18,8,3);fs(g,'#1d1e24')}
  rr(g,-L/2,-Wd/2,L,Wd,k==='truck'||k==='van'||k==='swat'?8:Math.min(16,Wd*.38));fs(g,body,INK,3);
  g.save();rr(g,-L/2,-Wd/2,L,Wd,12);g.clip();g.fillStyle=lite;g.fillRect(-L/2,-Wd/2,L,Wd*.22);g.fillStyle=dark;g.fillRect(-L/2,Wd/2-Wd*.2,L,Wd*.2);g.restore();
  if(k==='truck'){rr(g,-L/2+4,-Wd/2+4,L*.66,Wd-8,4);fs(g,'#e9e6dc',INK,2.5);g.fillStyle='#c0392b';g.font='900 13px system-ui';g.textAlign='center';g.textBaseline='middle';g.save();g.translate(-L/2+4+L*.33,0);g.fillText('HAULER',0,0);g.restore();rr(g,L*.2,-Wd/2+6,14,Wd-12,4);fs(g,'#9ccbe6',INK,2)}
  else if(k==='pickup'){rr(g,-L/2+5,-Wd/2+6,L*.42,Wd-12,3);fs(g,dark,INK,2);for(let i=1;i<4;i++){g.strokeStyle='rgba(0,0,0,.3)';g.beginPath();g.moveTo(-L/2+5+i*L*.1,-Wd/2+8);g.lineTo(-L/2+5+i*L*.1,Wd/2-8);g.stroke()}rr(g,-2,-Wd/2+5,24,Wd-10,5);fs(g,'#2b3a4d',INK,2);rr(g,10,-Wd/2+7,10,Wd-14,3);fs(g,'#9ccbe6')}
  else{const rf0=k==='van'||k==='swat'?-L/2+8:-L*.22,rf1=k==='van'||k==='swat'?L*.28:L*.16;rr(g,rf0,-Wd/2+5,rf1-rf0,Wd-10,7);fs(g,dark,INK,2);
    rr(g,rf1-2,-Wd/2+6,L*.12,Wd-12,[3,8,8,3]);fs(g,'#9ccbe6',INK,2);g.fillStyle='rgba(255,255,255,.55)';g.fillRect(rf1+2,-Wd/2+9,3,Wd*.28);
    rr(g,rf0-L*.08,-Wd/2+7,L*.07,Wd-14,[6,2,2,6]);fs(g,'#7aa7c7',INK,1.5);
    if(k!=='van'&&k!=='swat'){rr(g,rf0+4,-Wd/2+7,rf1-rf0-8,Wd-14,5);fs(g,hx(col,-.15))}}
  if(k==='sports'||k==='super'||k==='muscle'){g.fillStyle=k==='super'?'#1b1d29':'rgba(255,255,255,.85)';g.fillRect(-L/2+2,-3,L-4,2.4);g.fillRect(-L/2+2,1,L-4,2.4)}
  if(k==='taxi'){rr(g,-10,-8,20,16,3);fs(g,'#fff6c2',INK,2);g.fillStyle=INK;g.font='900 8px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText('TAXI',0,1);g.fillStyle='#1b1d29';for(let i=0;i<8;i++)g.fillRect(-L/2+8+i*9,Wd/2-5,4.5,3)}
  if(k==='police'||k==='swat'){if(k==='police'){g.fillStyle='#fff';g.fillRect(-L*.36,-Wd/2+2,L*.16,Wd-4);g.fillRect(L*.26,-Wd/2+2,L*.1,Wd-4)}rr(g,-6,-Wd/2+5,12,Wd-10,3);fs(g,'#30333e',INK,1.5)}
  for(const sy of[-1,1]){rr(g,L/2-7,sy*(Wd/2-8)-4,6,8,2);fs(g,'#fff6c2',INK,1.5);rr(g,-L/2+1,sy*(Wd/2-8)-4,5,8,2);fs(g,'#e33b3b',INK,1.5);rr(g,L*.1,sy*(Wd/2+2)-2,6,4,2);fs(g,dark,INK,1.2)}
  return c}
window.CYW={TS,BL,NB,MW,MN,SPAN,GW,GH,PW,PH,CH,T,SOLID,INK,rnd,hx,rr,fs,gen,solidAt,tileAt,renderChunk,bSprite,palmSprite,carSprite,CARS,CAR_COLS,roadX,roadY,isRoadCol,isRoadRow,SPECIAL};
})();
