(function(root){
'use strict';
const WS=2048;
const TRACKS=[
  {id:'meadow',n:'Sunny Meadow',theme:'grass',w:132,out:'wall',pts:[[400,1600],[400,700],[560,420],[860,380],[1040,560],[1000,820],[1180,1000],[1460,900],[1620,620],[1820,700],[1840,1200],[1700,1620],[1300,1760],[900,1700]],pads:[.12,.47,.78],boxes:[.27,.62,.9]},
  {id:'shores',n:'Sandy Shores',theme:'beach',w:124,out:'water',pts:[[300,1000],[360,520],[700,300],[1100,420],[1300,300],[1650,360],[1760,700],[1500,940],[1700,1240],[1600,1640],[1200,1740],[900,1500],[620,1700],[340,1500]],pads:[.2,.55,.84],boxes:[.33,.68,.93]},
  {id:'frost',n:'Frost Peak',theme:'snow',w:128,out:'wall',pts:[[420,1700],[300,1300],[480,1000],[300,700],[520,380],[860,300],[1040,680],[1280,400],[1620,340],[1760,640],[1500,900],[1760,1200],[1700,1640],[1200,1500],[800,1760]],pads:[.15,.5,.8],boxes:[.3,.64,.92]},
  {id:'lava',n:'Lava Keep',theme:'lava',w:116,out:'lava',pts:[[1024,1800],[560,1700],[320,1300],[520,1060],[360,760],[560,380],[1000,260],[1240,560],[1020,800],[1300,1000],[1640,760],[1800,1100],[1620,1460],[1360,1360]],pads:[.18,.52,.82],boxes:[.3,.66,.93]}
];
const ITEMS={turbo:{n:'Turbo'},turbo3:{n:'Triple Turbo'},bouncer:{n:'Bouncer'},seeker:{n:'Seeker'},goo:{n:'Goo'},bomb:{n:'Bomb'},shield:{n:'Shield'}};
const CC={50:{n:'Chill',sp:.82},100:{n:'Normal',sp:1},150:{n:'Fast',sp:1.18}};
const PHYS={max:235,acc:170,brake:320,rev:70,drag:60,turn:2.5,off:.5,boost:1.45};
function cr(p0,p1,p2,p3,t){const t2=t*t,t3=t2*t;return[.5*((2*p1[0])+(-p0[0]+p2[0])*t+(2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*t2+(-p0[0]+3*p1[0]-3*p2[0]+p3[0])*t3),.5*((2*p1[1])+(-p0[1]+p2[1])*t+(2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*t2+(-p0[1]+3*p1[1]-3*p2[1]+p3[1])*t3)]}
const cache=new Map();
function build(ti){if(cache.has(ti))return cache.get(ti);const T=TRACKS[ti]||TRACKS[0];const P=T.pts,n=P.length;const raw=[];
  for(let i=0;i<n;i++){const p0=P[(i-1+n)%n],p1=P[i],p2=P[(i+1)%n],p3=P[(i+2)%n];const seg=Math.hypot(p2[0]-p1[0],p2[1]-p1[1]);const k=Math.max(4,Math.ceil(seg/6));for(let j=0;j<k;j++)raw.push(cr(p0,p1,p2,p3,j/k))}
  const pts=[raw[0]];for(let i=1;i<raw.length;i++){const l=pts[pts.length-1];if(Math.hypot(raw[i][0]-l[0],raw[i][1]-l[1])>=7)pts.push(raw[i])}
  const N=pts.length,cum=new Float64Array(N+1),tx=new Float32Array(N),ty=new Float32Array(N);for(let i=0;i<N;i++){const a=pts[i],b=pts[(i+1)%N];const d=Math.hypot(b[0]-a[0],b[1]-a[1]);cum[i+1]=cum[i]+d;tx[i]=(b[0]-a[0])/(d||1);ty[i]=(b[1]-a[1])/(d||1)}
  const L=cum[N];const at=s=>{s=((s%L)+L)%L;let lo=0,hi=N;while(lo<hi-1){const m=(lo+hi)>>1;if(cum[m]<=s)lo=m;else hi=m}const f=(s-cum[lo])/((cum[lo+1]-cum[lo])||1);const a=pts[lo],b=pts[(lo+1)%N];return{x:a[0]+(b[0]-a[0])*f,y:a[1]+(b[1]-a[1])*f,tx:tx[lo],ty:ty[lo],i:lo}};
  const grid=[];const st=at(0);for(let k=0;k<8;k++){const row=k>>1,side=k%2?1:-1;const s=-(40+row*38+(k%2)*14);const p=at(s);grid.push({x:p.x-p.ty*side*T.w*.2,y:p.y+p.tx*side*T.w*.2,a:Math.atan2(p.ty,p.tx)})}
  const boxes=[];for(const f of T.boxes){const p=at(f*L);for(let j=0;j<4;j++){const o=(j-1.5)*T.w*.2;boxes.push({x:p.x-p.ty*o,y:p.y+p.tx*o})}}
  const pads=T.pads.map((f,i)=>{const p=at(f*L);const o=((i%3)-1)*T.w*.18;return{x:p.x-p.ty*o,y:p.y+p.tx*o,a:Math.atan2(p.ty,p.tx)}});
  const decor=[];let seed=ti*7919+17;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
  for(let k=0;k<420&&decor.length<170;k++){const x=40+rnd()*(WS-80),y=40+rnd()*(WS-80);const nr=nearest({pts,N,tx,ty,cum},x,y,-1);if(nr.d<T.w/2+120)continue;decor.push({x,y,k:rnd()<.75?0:1,s:.8+rnd()*.6})}
  const B={T,ti,pts,N,cum,tx,ty,L,at,grid,boxes,pads,decor,start:st};cache.set(ti,B);return B}
function nearest(B,x,y,hint){let best=-1,bd=1e18;const N=B.N;if(hint>=0){for(let k=-30;k<=30;k++){const i=((hint+k)%N+N)%N;const p=B.pts[i];const d=(p[0]-x)*(p[0]-x)+(p[1]-y)*(p[1]-y);if(d<bd){bd=d;best=i}}if(Math.sqrt(bd)<200)return refine(B,x,y,best)}
  for(let i=0;i<N;i+=2){const p=B.pts[i];const d=(p[0]-x)*(p[0]-x)+(p[1]-y)*(p[1]-y);if(d<bd){bd=d;best=i}}return refine(B,x,y,best)}
function refine(B,x,y,i){const N=B.N;let best=i,bd=1e18;for(let k=-3;k<=3;k++){const j=((i+k)%N+N)%N;const p=B.pts[j];const d=(p[0]-x)*(p[0]-x)+(p[1]-y)*(p[1]-y);if(d<bd){bd=d;best=j}}
  const p=B.pts[best];const dx=x-p[0],dy=y-p[1];const along=dx*B.tx[best]+dy*B.ty[best];const side=-dx*B.ty[best]+dy*B.tx[best];const s=B.cum?B.cum[best]+Math.max(0,along):0;return{i:best,d:Math.abs(side),side,s}}
function zone(B,d){const w=B.T.w/2;return d<=w?0:d<=w+14?1:d<=w+96?2:3}
function itemFor(rank,n){const f=n>1?rank/(n-1):0;const r=Math.random();if(f<.2)return r<.4?'goo':r<.75?'bouncer':r<.9?'bomb':'turbo';if(f<.6)return r<.25?'bouncer':r<.45?'seeker':r<.65?'turbo':r<.8?'goo':r<.9?'bomb':'shield';return r<.3?'turbo3':r<.5?'seeker':r<.7?'shield':r<.85?'turbo':'bouncer'}
const DOOR=[130,1930];
const API={WS,TRACKS,ITEMS,CC,PHYS,DOOR,build,nearest,zone,itemFor};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else root.KTT=API;
})(typeof window!=='undefined'?window:globalThis);
