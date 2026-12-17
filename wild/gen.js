(function(root){
const T=64,N=128,DAY=960;
function hash(x,y,s){let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,1442695041)|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return(h>>>0)/4294967296}
function vnoise(x,y,s){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
  const a=hash(xi,yi,s),b=hash(xi+1,yi,s),c=hash(xi,yi+1,s),d=hash(xi+1,yi+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
function fbm(x,y,s){let t=0,a=.5,f=1;for(let i=0;i<4;i++){t+=vnoise(x*f,y*f,s+i*17)*a;f*=2;a*=.5}return t/.9375}

const ITEMS={
  rock:{n:'Rock',st:1,k:'tool',dmg:12,cd:.55,reach:62,g:{tree:3,stone:3,ore:2},sd:2},
  hatchet:{n:'Stone hatchet',st:1,k:'tool',dmg:16,cd:.6,reach:66,g:{tree:9,stone:2,ore:1},sd:5},
  pick:{n:'Stone pickaxe',st:1,k:'tool',dmg:15,cd:.65,reach:66,g:{tree:2,stone:9,ore:6},sd:4},
  mhatchet:{n:'Metal hatchet',st:1,k:'tool',dmg:22,cd:.5,reach:68,g:{tree:16,stone:3,ore:2},sd:8},
  mpick:{n:'Metal pickaxe',st:1,k:'tool',dmg:20,cd:.55,reach:68,g:{tree:3,stone:16,ore:11},sd:7},
  spear:{n:'Wooden spear',st:1,k:'tool',dmg:26,cd:.7,reach:88,g:{tree:1,stone:1,ore:0},sd:2},
  sword:{n:'Salvaged sword',st:1,k:'tool',dmg:38,cd:.6,reach:74,g:{tree:2,stone:1,ore:0},sd:5},
  bow:{n:'Hunting bow',st:1,k:'gun',dmg:34,cd:.9,ammo:'arrow',spd:900,range:820},
  pistol:{n:'Pipe pistol',st:1,k:'gun',dmg:30,cd:.32,ammo:'ammo',spd:1700,range:1000},
  arrow:{n:'Arrow',st:64,k:'res'},
  ammo:{n:'Pistol ammo',st:64,k:'res'},
  satchel:{n:'Satchel charge',st:8,k:'throw',dmg:240,cd:1.2,spd:420,range:320},
  wood:{n:'Wood',st:1000,k:'res'},stone:{n:'Stone',st:1000,k:'res'},ore:{n:'Metal ore',st:1000,k:'res'},
  metal:{n:'Metal fragments',st:1000,k:'res'},cloth:{n:'Cloth',st:500,k:'res'},scrap:{n:'Scrap',st:500,k:'res'},
  charcoal:{n:'Charcoal',st:1000,k:'res'},
  berries:{n:'Berries',st:20,k:'food',food:10,water:4},meat:{n:'Raw meat',st:20,k:'food',food:6,hp:-4},
  cooked:{n:'Cooked meat',st:20,k:'food',food:32,hp:6},bandage:{n:'Bandage',st:10,k:'med',hp:22},
  wall:{n:'Wooden wall',st:20,k:'place',hp:260,mat:1,solid:1},swall:{n:'Stone wall',st:20,k:'place',hp:700,mat:2,solid:1},
  door:{n:'Wooden door',st:5,k:'place',hp:220,mat:1,solid:1,door:1},mdoor:{n:'Metal door',st:5,k:'place',hp:760,mat:3,solid:1,door:1},
  floor:{n:'Wooden floor',st:40,k:'place',hp:160,mat:1},fire:{n:'Campfire',st:5,k:'place',hp:120,mat:1,light:230},
  furn:{n:'Furnace',st:3,k:'place',hp:400,mat:2,solid:1,light:170},box:{n:'Storage box',st:5,k:'place',hp:160,mat:1,solid:1,slots:18},
  bag:{n:'Sleeping bag',st:3,k:'place',hp:80,mat:1},bench:{n:'Workbench',st:2,k:'place',hp:300,mat:1,solid:1},
  tc:{n:'Tool cupboard',st:1,k:'place',hp:300,mat:1,solid:1}
};
const RECIPES=[
  ['hatchet',1,{wood:40,stone:20},2],['pick',1,{wood:40,stone:25},2],['spear',1,{wood:60},2],
  ['bow',1,{wood:80,cloth:10},3],['arrow',4,{wood:10,stone:4},1],['bandage',1,{cloth:4},1],
  ['fire',1,{wood:40},1],['wall',1,{wood:60},1],['door',1,{wood:80},2],['floor',1,{wood:30},1],
  ['box',1,{wood:80},2],['bag',1,{cloth:15},2],['tc',1,{wood:150},3],['furn',1,{stone:100,wood:30},3],
  ['bench',1,{wood:150,stone:60},3],
  ['charcoal',2,{wood:4},.5,'heat'],['metal',5,{ore:5,wood:2},1.5,'furn'],['cooked',1,{meat:1},1,'heat'],
  ['swall',1,{stone:120},2,'bench'],['mhatchet',1,{metal:50,wood:30},3,'bench'],['mpick',1,{metal:60,wood:30},3,'bench'],
  ['sword',1,{metal:80,wood:20},3,'bench'],['mdoor',1,{metal:120},3,'bench'],['pistol',1,{metal:100,scrap:20,wood:30},4,'bench'],
  ['ammo',5,{metal:10,charcoal:10},1,'bench'],['satchel',1,{charcoal:30,cloth:10,metal:30},3,'bench']
];
const NODE={1:{k:'tree',r:20,amt:120,res:'wood'},2:{k:'stone',r:22,amt:100,res:'stone'},3:{k:'ore',r:22,amt:70,res:'ore'},4:{k:'hemp',r:0,amt:1,res:'cloth'},5:{k:'berry',r:0,amt:1,res:'berries'}};

function World(seed){
  const tiles=new Uint8Array(N*N),nodes=new Array(N*N).fill(null);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const dx=(x-N/2)/(N/2),dy=(y-N/2)/(N/2),d=Math.sqrt(dx*dx+dy*dy);
    const e=fbm(x/26,y/26,seed)*1.05+.38-d*d*.95-Math.max(0,d-.78)*2.2;
    const m=fbm(x/15+40,y/15+40,seed+99);let t;
    if(e<.3)t=0;else if(e<.37)t=1;else if(e<.43)t=2;else if(e>.7&&fbm(x/9+7,y/9+7,seed+55)>.56)t=3;else if(m>.56)t=4;else t=5;
    tiles[y*N+x]=t}
  for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){const t=tiles[y*N+x];if(t<2)continue;const r=hash(x,y,seed+7);let k=0;
    if(t===4){if(r<.24)k=1;else if(r<.29)k=4;else if(r<.31)k=5}
    else if(t===5){if(r<.03)k=1;else if(r<.06)k=4;else if(r<.075)k=2;else if(r<.09)k=5;else if(r<.095)k=3}
    else if(t===3){if(r<.11)k=2;else if(r<.19)k=3}
    else if(t===2){if(r<.012)k=2}
    if(k){const j=hash(x,y,seed+11),i=hash(x,y,seed+13);nodes[y*N+x]={id:y*N+x,k,x:x*T+T/2+(j-.5)*24,y:y*T+T/2+(i-.5)*24,r:NODE[k].r,v:hash(x,y,seed+17)}}}
  const W={seed,tiles,nodes,
    tile(tx,ty){return tx<0||ty<0||tx>=N||ty>=N?0:tiles[ty*N+tx]},
    land(tx,ty){return W.tile(tx,ty)>=2},
    spawnPoints(){const out=[];for(let y=2;y<N-2;y++)for(let x=2;x<N-2;x++)if(tiles[y*N+x]===2&&!nodes[y*N+x]&&tiles[y*N+x+1]>=2&&tiles[y*N+x-1]>=1)out.push([x,y]);return out}};
  return W}

function resolve(x,y,r,solid,node){
  for(let it=0;it<2;it++){
    const tx0=Math.floor((x-r)/T),tx1=Math.floor((x+r)/T),ty0=Math.floor((y-r)/T),ty1=Math.floor((y+r)/T);
    for(let ty=ty0;ty<=ty1;ty++)for(let tx=tx0;tx<=tx1;tx++){if(!solid(tx,ty))continue;
      const nx=Math.max(tx*T,Math.min(x,tx*T+T)),ny=Math.max(ty*T,Math.min(y,ty*T+T));let ddx=x-nx,ddy=y-ny;const d=Math.hypot(ddx,ddy);
      if(d<r){if(d<.001){const cx=tx*T+T/2,cy=ty*T+T/2;ddx=x-cx;ddy=y-cy;if(Math.abs(ddx)>Math.abs(ddy))x=ddx>0?tx*T+T+r:tx*T-r;else y=ddy>0?ty*T+T+r:ty*T-r}
        else{x=nx+ddx/d*r;y=ny+ddy/d*r}}}
    const cx=Math.floor(x/T),cy=Math.floor(y/T);
    for(let ty=cy-1;ty<=cy+1;ty++)for(let tx=cx-1;tx<=cx+1;tx++){const n=node(tx,ty);if(!n||!n.r)continue;
      const ddx=x-n.x,ddy=y-n.y,d=Math.hypot(ddx,ddy),m=r+n.r;if(d<m&&d>.001){x=n.x+ddx/d*m;y=n.y+ddy/d*m}}}
  return[Math.max(r,Math.min(N*T-r,x)),Math.max(r,Math.min(N*T-r,y))]}
function move(x,y,dx,dy,r,solid,node){
  const steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/10));
  for(let i=0;i<steps;i++){[x,y]=resolve(x+dx/steps,y+dy/steps,r,solid,node)}return[x,y]}
function stationNear(list,k,x,y){return list.some(s=>(k==='heat'?(s.k==='fire'||s.k==='furn'):s.k===k)&&Math.hypot(s.tx*T+T/2-x,s.ty*T+T/2-y)<T*3.2)}
function dayPhase(ms){return((ms/1000)%DAY)/DAY}
function darkness(ms){const p=dayPhase(ms);if(p<.6)return 0;if(p<.68)return(p-.6)/.08;if(p<.92)return 1;return 1-(p-.92)/.08}

const API={T,N,DAY,ITEMS,RECIPES,NODE,World,move,resolve,hash,fbm,stationNear,dayPhase,darkness};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else root.WGEN=API;
})(typeof window!=='undefined'?window:globalThis);
