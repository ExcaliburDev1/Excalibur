(function(){
const G=window.WGEN,{ITEMS}=G;const INK='#1b1d29';
function hx(c,a){const n=parseInt(c.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;if(a>0){r+=(255-r)*a;g+=(255-g)*a;b+=(255-b)*a}else{r*=1+a;g*=1+a;b*=1+a}return'rgb('+(r|0)+','+(g|0)+','+(b|0)+')'}
function ell(c,x,y,rx,ry,rot){c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),rot||0,0,Math.PI*2)}
function rr(c,x,y,w,h,r){c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h)}
function fs(c,f,s,lw){if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=lw||2;c.stroke()}}
function ln(c,pts,w,col){c.beginPath();pts.forEach((p,i)=>c[i?'lineTo':'moveTo'](p[0],p[1]));c.lineWidth=w+4;c.strokeStyle=INK;c.stroke();c.lineWidth=w;c.strokeStyle=col;c.stroke()}
function rock(c,x,y,r,seed,col,hi){c.beginPath();for(let i=0;i<9;i++){const a=i/9*Math.PI*2,k=r*(.78+G.hash(i,seed|0,3)*.3);c[i?'lineTo':'moveTo'](x+Math.cos(a)*k,y+Math.sin(a)*k*.82)}c.closePath();fs(c,col,INK,2.5);
  c.save();c.clip();c.fillStyle=hi||'rgba(255,255,255,.25)';ell(c,x-r*.28,y-r*.32,r*.55,r*.32,-.4);c.fill();c.restore()}
const S={
  log(c,a,b){for(const[x,y]of[[22,40],[42,40],[32,24]]){ell(c,x,y,12,12);fs(c,a,INK,3);ell(c,x,y,6,6);fs(c,b||null,hx(a,-.35),2)}},
  rocks(c,a){rock(c,22,42,13,1,a);rock(c,42,40,14,2,hx(a,-.08));rock(c,32,24,12,3,hx(a,.08))},
  ore(c,a,b){rock(c,32,34,22,5,a);for(const[x,y]of[[24,30],[38,38],[30,44],[42,26]]){ell(c,x,y,4,3);fs(c,b)}},
  frag(c,a){for(const[x,y,r]of[[20,40,.3],[40,44,-.4],[32,26,.1]]){c.save();c.translate(x,y);c.rotate(r);rr(c,-12,-7,24,14,3);fs(c,a,INK,3);c.restore()}},
  powder(c,a){c.beginPath();c.moveTo(8,50);c.quadraticCurveTo(32,4,56,50);c.closePath();fs(c,a,INK,3);for(let i=0;i<6;i++){ell(c,20+i*5,40-(i%2)*6,1.8,1.8);fs(c,hx(a,.3))}},
  ingot(c,a){c.beginPath();c.moveTo(10,44);c.lineTo(18,24);c.lineTo(46,24);c.lineTo(54,44);c.closePath();fs(c,a,INK,3);c.beginPath();c.moveTo(18,24);c.lineTo(46,24);c.lineTo(42,30);c.lineTo(22,30);c.closePath();fs(c,hx(a,.35))},
  cloth(c,a){rr(c,12,18,40,30,6);fs(c,a,INK,3);c.setLineDash([4,4]);c.beginPath();c.moveTo(16,33);c.lineTo(48,33);c.lineWidth=2;c.strokeStyle=hx(a,-.3);c.stroke();c.setLineDash([])},
  blob(c,a){c.beginPath();c.moveTo(12,44);c.bezierCurveTo(8,20,30,10,40,18);c.bezierCurveTo(56,24,56,44,44,48);c.closePath();fs(c,a,INK,3)},
  bone(c,a){ln(c,[[16,46],[48,18]],7,a);for(const[x,y]of[[12,44],[18,50],[46,14],[52,20]]){ell(c,x,y,5,5);fs(c,a,INK,2)}},
  gear(c,a){c.beginPath();for(let i=0;i<16;i++){const q=i/16*Math.PI*2,r=i%2?16:22;c.lineTo(32+Math.cos(q)*r,32+Math.sin(q)*r)}c.closePath();fs(c,a,INK,3);ell(c,32,32,7,7);fs(c,hx(a,-.4))},
  spring(c,a){c.beginPath();for(let i=0;i<=40;i++){const y=10+i;c.lineTo(32+Math.sin(i*.7)*14,y+4)}c.lineWidth=7;c.strokeStyle=INK;c.stroke();c.lineWidth=3.5;c.strokeStyle=a;c.stroke()},
  pipe(c,a){c.save();c.translate(32,32);c.rotate(-.6);rr(c,-24,-7,48,14,4);fs(c,a,INK,3);rr(c,-26,-9,6,18,2);fs(c,hx(a,-.2),INK,2);rr(c,20,-9,6,18,2);fs(c,hx(a,-.2),INK,2);c.restore()},
  rope(c,a){for(let i=0;i<3;i++){ell(c,32,32,20-i*5,14-i*3.5);fs(c,null,INK,6);ell(c,32,32,20-i*5,14-i*3.5);fs(c,null,a,3)}},
  chip(c,a){rr(c,14,14,36,36,4);fs(c,a,INK,3);for(let i=0;i<4;i++){c.fillStyle='#e8d36a';c.fillRect(10,18+i*8,4,3);c.fillRect(50,18+i*8,4,3)}rr(c,24,24,16,16,2);fs(c,'#22332a')},
  spool(c,a){rr(c,18,12,28,40,4);fs(c,'#b07a45',INK,3);rr(c,20,18,24,28,2);fs(c,a);ln(c,[[46,20],[56,10]],2,'#ccc')},
  gunpart(c,a){rr(c,8,24,44,12,3);fs(c,a,INK,3);rr(c,20,34,10,14,2);fs(c,hx(a,-.2),INK,2.5);rr(c,44,20,10,6,2);fs(c,hx(a,.2),INK,2)},
  crystal(c,a){for(const[x,h,w]of[[22,30,9],[36,38,10],[46,24,8]]){c.beginPath();c.moveTo(x-w,52);c.lineTo(x-w*.6,52-h);c.lineTo(x,52-h-8);c.lineTo(x+w*.6,52-h);c.lineTo(x+w,52);c.closePath();fs(c,a,INK,2.5);c.beginPath();c.moveTo(x,52-h-8);c.lineTo(x+w*.6,52-h);c.lineTo(x,52);c.closePath();fs(c,hx(a,.3))}},
  petal(c,a){for(let i=0;i<5;i++){c.save();c.translate(32,32);c.rotate(i/5*Math.PI*2);ell(c,0,-12,7,12);fs(c,a,INK,2);c.restore()}ell(c,32,32,6,6);fs(c,'#ffe066',INK,2)},
  orb(c,a){ell(c,32,34,18,18);fs(c,a,INK,3);ell(c,26,28,6,5);fs(c,'rgba(255,255,255,.5)');ell(c,32,34,24,24);fs(c,null,hx(a,.2)+'',1)},
  berry(c,a){for(const[x,y]of[[26,36],[38,36],[32,26],[32,44],[22,26]]){ell(c,x,y,8,8);fs(c,a,INK,2.5);ell(c,x-2,y-3,2.5,2);fs(c,'rgba(255,255,255,.6)')}ell(c,44,20,10,5,-.6);fs(c,'#4caf50',INK,2)},
  fruit(c,a){ell(c,32,36,18,17);fs(c,a,INK,3);ell(c,25,29,6,4,-.6);fs(c,'rgba(255,255,255,.45)');ln(c,[[32,20],[34,12]],2,'#6b4a2c');ell(c,41,15,7,4,-.4);fs(c,'#5fae48',INK,2)},
  mush(c,a){rr(c,26,30,12,20,4);fs(c,'#f4ecd8',INK,3);c.beginPath();c.moveTo(10,34);c.quadraticCurveTo(32,4,54,34);c.closePath();fs(c,a,INK,3);for(const[x,y]of[[24,24],[38,22],[32,30]]){ell(c,x,y,3,2.5);fs(c,'rgba(255,255,255,.7)')}},
  corn(c,a){ell(c,32,32,10,22,-.5);fs(c,a,INK,3);c.beginPath();c.moveTo(20,50);c.quadraticCurveTo(14,28,34,10);c.lineTo(28,30);c.closePath();fs(c,'#7cbf5a',INK,2)},
  meat(c,a){ln(c,[[42,22],[54,10]],6,'#efe6d6');ell(c,30,36,20,15,-.6);fs(c,a,INK,3);ell(c,26,32,8,5,-.6);fs(c,hx(a,.3))},
  fish(c,a){ell(c,30,32,20,11);fs(c,a,INK,3);c.beginPath();c.moveTo(48,32);c.lineTo(58,22);c.lineTo(58,42);c.closePath();fs(c,a,INK,3);ell(c,18,29,2.5,2.5);fs(c,INK)},
  canned(c,a){rr(c,18,12,28,40,4);fs(c,'#c9cfd5',INK,3);rr(c,18,22,28,20,0);fs(c,a)},
  bar(c,a){c.save();c.translate(32,32);c.rotate(-.4);rr(c,-20,-10,40,20,3);fs(c,a,INK,3);c.fillStyle='#e8e0d0';c.fillRect(2,-10,18,20);c.restore()},
  bottle(c,a){rr(c,26,8,12,10,2);fs(c,'#ddd',INK,2.5);rr(c,18,16,28,38,8);fs(c,'rgba(220,240,255,.6)',INK,3);rr(c,20,28,24,24,6);fs(c,a)},
  bowl(c,a){c.beginPath();c.moveTo(8,30);c.quadraticCurveTo(32,64,56,30);c.closePath();fs(c,'#e9dfc8',INK,3);ell(c,32,30,24,7);fs(c,a,INK,2.5)},
  seed(c,a){rr(c,14,14,36,38,5);fs(c,'#c9a96e',INK,3);for(const[x,y]of[[26,30],[36,34],[30,40]]){ell(c,x,y,4,3);fs(c,a,INK,1.5)}c.fillStyle='#7a5434';c.fillRect(14,18,36,5)},
  bandage(c,a){rr(c,12,20,40,24,10);fs(c,a,INK,3);rr(c,28,20,8,24,0);fs(c,'#e85d4a')},
  syringe(c,a){c.save();c.translate(32,32);c.rotate(-.7);rr(c,-18,-6,30,12,3);fs(c,'rgba(220,240,255,.8)',INK,3);rr(c,-14,-4,18,8,2);fs(c,a);ln(c,[[12,0],[26,0]],2,'#ccc');rr(c,-24,-8,6,16,2);fs(c,'#888',INK,2);c.restore()},
  medkit(c,a){rr(c,10,16,44,34,6);fs(c,'#f4f4f0',INK,3);c.fillStyle=a;c.fillRect(28,22,8,22);c.fillRect(21,29,22,8);rr(c,24,10,16,8,3);fs(c,null,INK,3)},
  rock(c,a){rock(c,32,34,20,4,a)},
  torch(c,a){ln(c,[[22,54],[38,22]],6,'#8a5c31');c.beginPath();c.moveTo(40,4);c.quadraticCurveTo(54,20,40,28);c.quadraticCurveTo(28,20,40,4);fs(c,a,INK,2);ell(c,39,20,4,6);fs(c,'#ffe066')},
  axe(c,a){ln(c,[[16,52],[44,14]],6,'#9a6a3c');c.beginPath();c.moveTo(36,8);c.quadraticCurveTo(58,10,56,30);c.lineTo(42,24);c.closePath();fs(c,a,INK,3)},
  pick(c,a){ln(c,[[18,54],[40,14]],6,'#9a6a3c');c.beginPath();c.moveTo(12,22);c.quadraticCurveTo(36,2,58,26);c.quadraticCurveTo(36,14,12,22);fs(c,a,INK,3)},
  drill(c,a){rr(c,18,10,24,26,4);fs(c,a,INK,3);rr(c,26,34,8,10,2);fs(c,'#555',INK,2);ln(c,[[30,44],[30,58]],3,'#bbb');ln(c,[[10,16],[18,16]],4,'#444');ln(c,[[42,16],[50,16]],4,'#444')},
  saw(c,a){rr(c,8,22,24,20,4);fs(c,a,INK,3);rr(c,30,26,26,12,6);fs(c,'#ccd',INK,2.5);for(let i=0;i<6;i++){c.fillStyle=INK;c.fillRect(32+i*4,24,2,3)}},
  rod(c,a){ln(c,[[12,56],[52,8]],4,a);c.beginPath();c.moveTo(52,8);c.quadraticCurveTo(60,30,50,46);c.lineWidth=1.5;c.strokeStyle='#eee';c.stroke();ell(c,50,48,4,4);fs(c,'#e85d4a',INK,1.5)},
  spear(c,a){ln(c,[[10,56],[50,12]],5,'#a8743f');c.beginPath();c.moveTo(46,16);c.lineTo(58,4);c.lineTo(52,20);c.closePath();fs(c,a,INK,2.5)},
  club(c,a){ln(c,[[16,52],[36,28]],6,'#8a5c31');ell(c,42,20,12,10,-.8);fs(c,a,INK,3)},
  blade(c,a,len){const L=(len||1)*36;ln(c,[[14,52],[22,44]],6,'#5a3d22');c.beginPath();c.moveTo(20,38);c.lineTo(20+L*.83,38-L*.83);c.lineTo(26+L*.83,38-L*.83);c.lineTo(26+L*.83,44-L*.83);c.lineTo(26,44);c.closePath();fs(c,a,INK,2.5);ln(c,[[14,36],[28,50]],4,'#7a7f86')},
  mace(c,a){ln(c,[[16,54],[36,26]],6,'#6b4a2e');ell(c,42,20,12,12);fs(c,a,INK,3);for(let i=0;i<6;i++){const q=i/6*Math.PI*2;c.beginPath();c.moveTo(42+Math.cos(q)*12,20+Math.sin(q)*12);c.lineTo(42+Math.cos(q)*18,20+Math.sin(q)*18);c.lineWidth=4;c.strokeStyle=INK;c.stroke()}},
  bow(c,a){c.beginPath();c.arc(20,32,26,-1.2,1.2);c.lineWidth=9;c.strokeStyle=INK;c.stroke();c.lineWidth=5;c.strokeStyle=a;c.stroke();c.beginPath();c.moveTo(20+26*Math.cos(-1.2),32+26*Math.sin(-1.2));c.lineTo(20+26*Math.cos(1.2),32+26*Math.sin(1.2));c.lineWidth=1.5;c.strokeStyle='#e8e1cf';c.stroke()},
  xbow(c,a){ln(c,[[10,32],[54,32]],6,a);c.beginPath();c.arc(44,32,18,-1.3,1.3);c.lineWidth=7;c.strokeStyle=INK;c.stroke();c.lineWidth=4;c.strokeStyle='#5c6b4a';c.stroke()},
  gun(c,a,o){o=o||{};const L=(o.len||.7)*44;rr(c,8,22,L,11,3);fs(c,a,INK,3);rr(c,8+L-2,24,12,6,2);fs(c,hx(a,.2),INK,2);rr(c,12,30,9,16,3);fs(c,o.wood?'#7a4a2e':hx(a,-.2),INK,2.5);
    if(o.stock){rr(c,0,24,12,14,3);fs(c,o.wood!==false&&a==='#6b4a2e'?'#7a4a2e':hx(a,-.15),INK,2.5)}if(o.mag){rr(c,26,32,8,14,2);fs(c,'#2a2a2e',INK,2)}if(o.box){rr(c,24,32,14,12,2);fs(c,'#3d4a2e',INK,2)}if(o.scope){rr(c,18,14,22,7,3);fs(c,'#22252a',INK,2)}if(o.drum){ell(c,20,27,6,6);fs(c,'#666',INK,2)}if(o.dbl){c.fillStyle=INK;c.fillRect(20,26,L-6,2)}if(o.pump){rr(c,30,32,14,6,2);fs(c,'#5a3d22',INK,2)}},
  tube(c,a){rr(c,6,20,52,14,6);fs(c,a,INK,3);rr(c,20,32,8,14,2);fs(c,'#333',INK,2);ell(c,58,27,4,7);fs(c,INK)},
  arrow(c,a){ln(c,[[12,52],[48,16]],3,'#b58a5a');c.beginPath();c.moveTo(44,14);c.lineTo(56,8);c.lineTo(50,20);c.closePath();fs(c,a,INK,2);ln(c,[[12,52],[8,46]],3,'#e85d4a');ln(c,[[12,52],[18,56]],3,'#e85d4a')},
  bullet(c,a){for(let i=0;i<3;i++){rr(c,14+i*13,18+(i%2)*6,10,30,4);fs(c,a,INK,2.5);ell(c,19+i*13,20+(i%2)*6,4,5);fs(c,hx(a,-.25))}},
  shell(c,a){for(let i=0;i<3;i++){rr(c,14+i*13,16+(i%2)*6,10,24,2);fs(c,a,INK,2.5);rr(c,14+i*13,38+(i%2)*6,10,8,1);fs(c,'#d9a441',INK,2)}},
  rocket(c,a){c.save();c.translate(32,32);c.rotate(-.7);rr(c,-20,-7,36,14,4);fs(c,a,INK,3);c.beginPath();c.moveTo(16,-7);c.lineTo(28,0);c.lineTo(16,7);c.closePath();fs(c,'#c94b3c',INK,2);c.restore()},
  grenade(c,a){rr(c,20,18,24,32,8);fs(c,a,INK,3);rr(c,26,10,12,10,2);fs(c,'#888',INK,2);ln(c,[[38,14],[48,8]],2,'#ccc')},
  satchel(c,a){rr(c,12,20,40,30,8);fs(c,a,INK,3);rr(c,12,30,40,8,0);fs(c,'#c94b3c');c.beginPath();c.moveTo(32,20);c.quadraticCurveTo(40,6,50,10);c.lineWidth=3;c.strokeStyle='#ddd';c.stroke();ell(c,50,10,3,3);fs(c,'#ff5533')},
  c4(c,a){rr(c,10,18,44,28,4);fs(c,'#e8dcc0',INK,3);c.fillStyle=a;c.fillRect(10,26,44,4);c.fillRect(10,36,44,4);rr(c,24,20,16,10,2);fs(c,'#222',INK,2);c.fillStyle='#ff3b30';c.fillRect(28,23,8,3)},
  helm(c,a){c.beginPath();c.moveTo(10,44);c.quadraticCurveTo(10,10,32,10);c.quadraticCurveTo(54,10,54,44);c.closePath();fs(c,a,INK,3);rr(c,8,40,48,8,3);fs(c,hx(a,-.2),INK,2.5)},
  crown(c,a){c.beginPath();c.moveTo(12,48);c.lineTo(10,18);c.lineTo(22,32);c.lineTo(32,12);c.lineTo(42,32);c.lineTo(54,18);c.lineTo(52,48);c.closePath();fs(c,a,INK,3);ell(c,32,40,4,4);fs(c,'#9be7ff')},
  chest(c,a){c.beginPath();c.moveTo(14,12);c.lineTo(24,8);c.lineTo(32,14);c.lineTo(40,8);c.lineTo(50,12);c.lineTo(56,26);c.lineTo(48,28);c.lineTo(48,54);c.lineTo(16,54);c.lineTo(16,28);c.lineTo(8,26);c.closePath();fs(c,a,INK,3)},
  legs(c,a){c.beginPath();c.moveTo(16,10);c.lineTo(48,10);c.lineTo(50,54);c.lineTo(36,54);c.lineTo(32,26);c.lineTo(28,54);c.lineTo(14,54);c.closePath();fs(c,a,INK,3)},
  wall(c,a,pat){rr(c,8,10,48,44,4);fs(c,a,INK,3);c.strokeStyle=hx(a,-.3);c.lineWidth=2;
    if(pat==='plank')for(let i=1;i<4;i++){c.beginPath();c.moveTo(8,10+i*11);c.lineTo(56,10+i*11);c.stroke()}
    else if(pat==='brick')for(let r=0;r<4;r++)for(let k=0;k<3;k++)c.strokeRect(10+k*16-(r%2)*8,12+r*10.5,14,8);
    else if(pat==='sheet'){for(let i=1;i<4;i++){c.beginPath();c.moveTo(8+i*12,10);c.lineTo(8+i*12,54);c.stroke()}}
    else if(pat==='armor'){for(const[x,y]of[[14,16],[50,16],[14,48],[50,48],[32,32]]){ell(c,x,y,3,3);fs(c,'#ccc')}}
    else{c.beginPath();c.moveTo(14,48);c.lineTo(30,16);c.lineTo(50,44);c.stroke()}},
  door(c,a){rr(c,14,6,36,52,4);fs(c,a,INK,3);ell(c,42,34,3,3);fs(c,'#f2b134')},
  fence(c,a){for(let i=0;i<4;i++){rr(c,10+i*12,12,8,42,3);fs(c,a,INK,2.5)}rr(c,6,22,52,6,2);fs(c,hx(a,-.2),INK,2)},
  spikes(c,a){ln(c,[[8,48],[56,48]],5,a);for(let i=0;i<5;i++){ln(c,[[12+i*10,48],[18+i*10,14]],4,a)}},
  floor(c,a){rr(c,6,14,52,36,4);fs(c,a,INK,3);for(let i=1;i<4;i++){c.beginPath();c.moveTo(6+i*13,14);c.lineTo(6+i*13,50);c.lineWidth=2;c.strokeStyle=hx(a,-.3);c.stroke()}},
  fire(c){for(let i=0;i<7;i++){const q=i/7*Math.PI*2;ell(c,32+Math.cos(q)*20,40+Math.sin(q)*12,6,5);fs(c,'#8d939a',INK,2)}ln(c,[[20,44],[44,34]],6,'#8a5c31');ln(c,[[22,34],[44,46]],6,'#8a5c31');c.beginPath();c.moveTo(32,14);c.quadraticCurveTo(44,30,32,40);c.quadraticCurveTo(20,30,32,14);fs(c,'#ff9f1c',INK,2)},
  furnace(c,a){rr(c,12,10,40,44,12);fs(c,a,INK,3);rr(c,22,30,20,16,6);fs(c,'#ff8a1c',INK,2)},
  box(c,a){rr(c,8,16,48,36,5);fs(c,a,INK,3);rr(c,8,16,48,10,4);fs(c,hx(a,-.15),INK,2);for(const x of[10,50]){rr(c,x-2,16,6,36,2);fs(c,'#7d848c')}},
  bag(c,a){rr(c,10,14,44,38,12);fs(c,a,INK,3);rr(c,14,16,36,12,6);fs(c,'#e9e3d2',INK,2)},
  bed(c,a){rr(c,8,10,48,46,6);fs(c,'#8a5c31',INK,3);rr(c,12,22,40,30,4);fs(c,a,INK,2);rr(c,14,12,36,10,4);fs(c,'#f4f1e4',INK,2)},
  bench(c,a,lv){rr(c,6,22,52,22,4);fs(c,a,INK,3);ln(c,[[12,44],[12,56]],4,'#5a3d22');ln(c,[[52,44],[52,56]],4,'#5a3d22');rr(c,16,12,14,10,2);fs(c,'#8e9399',INK,2);for(let i=0;i<(lv||1);i++){ell(c,40+i*6,16,2.5,2.5);fs(c,'#f2b134')}},
  tc(c,a){rr(c,14,6,36,52,5);fs(c,a,INK,3);c.beginPath();c.moveTo(32,6);c.lineTo(32,58);c.lineWidth=2;c.strokeStyle=INK;c.stroke();ell(c,26,16,3,3);fs(c,'#59d36a')},
  turret(c,a){rr(c,14,36,36,18,4);fs(c,'#3b3f45',INK,3);rr(c,16,16,32,22,6);fs(c,a,INK,3);rr(c,44,22,16,6,2);fs(c,'#22252a',INK,2);ell(c,26,26,4,4);fs(c,'#59d36a')},
  trap(c,a){rr(c,10,22,30,20,4);fs(c,a,INK,3);rr(c,38,26,20,6,2);fs(c,'#3a3d43',INK,2);rr(c,38,34,20,6,2);fs(c,'#3a3d43',INK,2)},
  mine(c,a){ell(c,32,38,22,12);fs(c,a,INK,3);ell(c,32,32,8,5);fs(c,'#888',INK,2)},
  planter(c,a){rr(c,8,26,48,24,4);fs(c,a,INK,3);rr(c,12,26,40,8,2);fs(c,'#4a3424');for(const x of[20,32,44]){ln(c,[[x,26],[x,14]],2,'#5fae48');ell(c,x+3,14,4,2.5,-.5);fs(c,'#6cc24a')}},
  lantern(c,a){rr(c,22,16,20,32,5);fs(c,'rgba(255,230,150,.9)',INK,3);rr(c,20,12,24,6,2);fs(c,'#555',INK,2);rr(c,20,46,24,6,2);fs(c,'#555',INK,2);ell(c,32,32,5,7);fs(c,a)},
  drum(c,a){rr(c,16,8,32,48,6);fs(c,a,INK,3);c.fillStyle=hx(a,-.3);c.fillRect(16,20,32,3);c.fillRect(16,40,32,3)},
  can(c,a){rr(c,14,14,36,40,4);fs(c,a,INK,3);rr(c,36,8,10,8,2);fs(c,'#777',INK,2);c.strokeStyle='rgba(255,255,255,.4)';c.lineWidth=3;c.beginPath();c.moveTo(20,22);c.lineTo(44,46);c.stroke()},
  table(c,a){rr(c,6,18,52,20,4);fs(c,a,INK,3);ln(c,[[12,38],[12,54]],4,hx(a,-.3));ln(c,[[52,38],[52,54]],4,hx(a,-.3))},
  chair(c,a){rr(c,18,10,28,22,4);fs(c,a,INK,3);rr(c,16,30,32,10,3);fs(c,hx(a,-.1),INK,2.5);ln(c,[[20,40],[20,54]],3,hx(a,-.3));ln(c,[[44,40],[44,54]],3,hx(a,-.3))},
  rug(c,a){rr(c,6,16,52,32,4);fs(c,a,INK,3);rr(c,12,22,40,20,3);fs(c,null,'#f2c230',2)},
  banner(c,a){ln(c,[[16,8],[16,58]],3,'#8a5c31');c.beginPath();c.moveTo(18,10);c.lineTo(50,10);c.lineTo(50,40);c.lineTo(34,32);c.lineTo(18,40);c.closePath();fs(c,a,INK,3)},
  raft(c,a){for(let i=0;i<5;i++){rr(c,8+i*10,10,9,44,4);fs(c,a,INK,2.5)}rr(c,6,20,52,5,2);fs(c,'#c9a96e');rr(c,6,40,52,5,2);fs(c,'#c9a96e')},
  boat(c,a){c.beginPath();c.moveTo(32,6);c.quadraticCurveTo(54,22,50,56);c.lineTo(14,56);c.quadraticCurveTo(10,22,32,6);fs(c,a,INK,3);rr(c,22,34,20,12,3);fs(c,'#3d6fa5',INK,2)},
  bike(c,a){ell(c,32,12,6,8);fs(c,'#2a2a2e',INK,2);ell(c,32,52,6,8);fs(c,'#2a2a2e',INK,2);rr(c,26,16,12,32,5);fs(c,a,INK,3);ln(c,[[18,18],[46,18]],3,'#888')},
  buggy(c,a){for(const[x,y]of[[14,14],[50,14],[14,50],[50,50]]){rr(c,x-6,y-8,12,16,3);fs(c,'#2a2a2e',INK,2)}rr(c,14,10,36,46,8);fs(c,a,INK,3);rr(c,20,20,24,14,3);fs(c,'#3a3d43',INK,2)},
  coin(c,a){for(const[x,y]of[[22,40],[40,36],[30,26]]){ell(c,x,y,13,13);fs(c,a,INK,3);ell(c,x,y,7,7);c.strokeStyle='#b8901a';c.lineWidth=2;c.stroke()}},
  book(c,a){rr(c,12,10,40,46,4);fs(c,a,INK,3);rr(c,16,12,34,40,2);fs(c,'#efe3c4',INK,2);rr(c,12,10,10,46,3);fs(c,a,INK,3);c.fillStyle='#f2c230';c.font='bold 20px Georgia';c.textAlign='center';c.fillText('?',35,40);c.strokeStyle='#b99a62';c.lineWidth=1.5;c.beginPath();c.moveTo(26,20);c.lineTo(44,20);c.stroke()},
  skey(c,a){ell(c,20,32,13,13);fs(c,a,INK,3);c.fillStyle='#f2c230';c.font='bold 14px system-ui';c.textAlign='center';c.fillText('?',20,37);rr(c,30,28,28,8,2);fs(c,a,INK,2.5);rr(c,48,34,4,10,1);fs(c,a,INK,2);rr(c,40,34,4,7,1);fs(c,a,INK,2);c.strokeStyle='#f2c230';c.lineWidth=1.5;c.beginPath();c.moveTo(32,32);c.lineTo(56,32);c.stroke()},
  tmap(c,a){c.beginPath();c.moveTo(10,14);c.lineTo(54,10);c.lineTo(54,50);c.lineTo(10,54);c.closePath();fs(c,a,INK,3);c.strokeStyle='#8a6a3a';c.setLineDash([4,4]);c.lineWidth=2;c.beginPath();c.moveTo(16,46);c.quadraticCurveTo(26,24,40,30);c.stroke();c.setLineDash([]);c.strokeStyle='#c0392b';c.lineWidth=4;c.beginPath();c.moveTo(38,18);c.lineTo(48,28);c.moveTo(48,18);c.lineTo(38,28);c.stroke()},
  shovel(c,a){c.save();c.translate(32,32);c.rotate(-.7);rr(c,-3,-26,6,36,2);fs(c,'#9b6b43',INK,2.5);rr(c,-9,-30,18,6,3);fs(c,'#9b6b43',INK,2);c.beginPath();c.moveTo(-11,10);c.lineTo(11,10);c.lineTo(8,26);c.quadraticCurveTo(0,32,-8,26);c.closePath();fs(c,a,INK,3);c.restore()},
  staff(c,a){c.save();c.translate(32,32);c.rotate(-.75);rr(c,-3,-14,6,44,3);fs(c,a,INK,2.5);c.translate(0,-20);c.beginPath();for(let i=0;i<10;i++){const q=i/10*Math.PI*2-Math.PI/2,rad=i%2?6:14;c.lineTo(Math.cos(q)*rad,Math.sin(q)*rad)}c.closePath();fs(c,'#ffe066',INK,2.5);c.restore()},
  tricorn(c,a){c.beginPath();c.moveTo(6,40);c.quadraticCurveTo(32,6,58,40);c.quadraticCurveTo(32,30,6,40);c.closePath();fs(c,a,INK,3);c.fillStyle='#f2c230';c.fillRect(18,34,28,3);ell(c,32,26,5,4);fs(c,'#eee',INK,1.5)},
  key(c,a){ell(c,20,32,12,12);fs(c,a,INK,3);ell(c,20,32,5,5);fs(c,'#2a1f1a');rr(c,28,28,28,8,2);fs(c,a,INK,2.5);rr(c,46,34,4,8,1);fs(c,a,INK,2);rr(c,38,34,4,6,1);fs(c,a,INK,2)},
  hammer(c,a){ln(c,[[16,54],[38,22]],6,a);rr(c,24,8,32,16,3);fs(c,'#8e9399',INK,3)},
  plan(c,a){rr(c,10,10,44,44,3);fs(c,a,INK,3);c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=2;c.strokeRect(18,18,28,28);c.beginPath();c.moveTo(18,32);c.lineTo(46,32);c.moveTo(32,18);c.lineTo(32,46);c.stroke()},
  wings(c,a){for(const s2 of[-1,1]){c.beginPath();c.moveTo(32,24);c.quadraticCurveTo(32+s2*30,0,32+s2*28,40);c.quadraticCurveTo(32+s2*14,30,32,46);c.closePath();fs(c,a,INK,3);c.strokeStyle='rgba(120,80,200,.6)';c.lineWidth=2;c.beginPath();c.moveTo(32,30);c.lineTo(32+s2*22,14);c.moveTo(32,36);c.lineTo(32+s2*24,30);c.stroke()}},
  sandbag(c,a){for(let i=0;i<3;i++)for(let j=0;j<2;j++){ell(c,16+i*16,26+j*16,10,7);fs(c,a,INK,2.5)}},
  flamet(c,a){rr(c,16,30,32,24,5);fs(c,'#3b3f45',INK,3);rr(c,20,14,24,20,5);fs(c,a,INK,3);rr(c,42,20,16,8,2);fs(c,'#2a2d33',INK,2);c.beginPath();c.moveTo(58,18);c.quadraticCurveTo(66,24,58,30);fs(c,'#ff9f1c')},
  sam(c,a){rr(c,14,38,36,16,4);fs(c,'#3b3f45',INK,3);c.save();c.translate(32,32);c.rotate(-.6);for(let i=0;i<2;i++){rr(c,-6,-22+i*12,30,10,3);fs(c,a,INK,2.5)}c.restore()},
  beartrap(c,a){ell(c,32,34,22,14);fs(c,null,INK,5);ell(c,32,34,22,14);fs(c,null,a,3);for(let i=0;i<8;i++){const q=i/8*Math.PI*2;ln(c,[[32+Math.cos(q)*22,34+Math.sin(q)*14],[32+Math.cos(q)*14,34+Math.sin(q)*8]],2,a)}},
  altar(c,a){rr(c,10,30,44,24,4);fs(c,'#2a1f36',INK,3);rr(c,16,18,32,14,3);fs(c,a,INK,2.5);ell(c,32,14,7,7);fs(c,'#b388ff',INK,2)},
  egg(c,a){ell(c,32,36,16,20);fs(c,a,INK,3);for(const[x,y]of[[26,30],[36,40],[30,46],[38,28]]){ell(c,x,y,2.5,2.5);fs(c,'#b388ff')}},
  copter(c,a){ell(c,32,34,16,20);fs(c,a,INK,3);ell(c,32,28,9,9);fs(c,'rgba(180,230,255,.85)',INK,2);ln(c,[[32,50],[32,62]],3,'#555');ln(c,[[4,24],[60,24]],3,'#333');ln(c,[[32,4],[32,44]],3,'#333')}
};
function icon(c,id,s){const it=ITEMS[id];c.save();c.scale(s/64,s/64);c.lineJoin='round';c.lineCap='round';
  const ic=it?it.ic:['rock','#888'];const f=S[ic[0]]||S.rock;try{f(c,ic[1],ic[2])}catch(e){}c.restore()}
const URL={},CV={};
let GLL=null;const glPick=()=>{if(!GLL)GLL=Object.keys(ITEMS).filter(k=>k!=='glitch');return GLL[((performance.now()/10)|0)%GLL.length]};
function iconURL(id){if(id==='glitch')id=glPick();if(URL[id])return URL[id];const cv=document.createElement('canvas');cv.width=cv.height=96;icon(cv.getContext('2d'),id,96);return URL[id]=cv.toDataURL()}
function iconCanvas(id){if(id==='glitch')id=glPick();if(CV[id])return CV[id];const cv=document.createElement('canvas');cv.width=cv.height=64;icon(cv.getContext('2d'),id,64);return CV[id]=cv}

function hat(c,h,col){c.lineJoin='round';
  switch(h){
    case'beanie':c.beginPath();c.moveTo(-15,-40);c.quadraticCurveTo(-15,-60,0,-60);c.quadraticCurveTo(15,-60,15,-40);c.closePath();fs(c,'#e85d4a',INK,2.5);rr(c,-16,-45,32,7,3);fs(c,'#c4402f',INK,2.5);ell(c,0,-62,4,4);fs(c,'#f6efe3',INK,2);break;
    case'cap':c.beginPath();c.moveTo(-14,-42);c.quadraticCurveTo(-14,-59,0,-59);c.quadraticCurveTo(14,-59,14,-42);c.closePath();fs(c,'#2f6fd6',INK,2.5);ell(c,6,-42,14,4);fs(c,'#2a5fb8',INK,2.5);break;
    case'hood':c.beginPath();c.moveTo(-17,-30);c.quadraticCurveTo(-20,-62,0,-62);c.quadraticCurveTo(20,-62,17,-30);c.lineTo(12,-32);c.quadraticCurveTo(14,-54,0,-54);c.quadraticCurveTo(-14,-54,-12,-32);c.closePath();fs(c,col||'#5c6b4a',INK,2.5);break;
    case'straw':ell(c,0,-48,24,7);fs(c,'#e9c46a',INK,2.5);c.beginPath();c.moveTo(-11,-48);c.quadraticCurveTo(-11,-62,0,-62);c.quadraticCurveTo(11,-62,11,-48);c.closePath();fs(c,'#e9c46a',INK,2.5);c.fillStyle='#b03a48';c.fillRect(-11,-52,22,4);break;
    case'band':rr(c,-15,-50,30,6,3);fs(c,'#e85d4a',INK,2);ln(c,[[14,-47],[22,-52]],2,'#e85d4a');ln(c,[[14,-46],[21,-40]],2,'#e85d4a');break;
    case'helm':c.beginPath();c.moveTo(-17,-40);c.quadraticCurveTo(-17,-62,0,-62);c.quadraticCurveTo(17,-62,17,-40);c.closePath();fs(c,'#c7ccd1',INK,2.5);rr(c,-19,-44,38,5,2);fs(c,'#9aa1a8',INK,2);c.fillStyle='#f2b134';c.fillRect(-5,-56,10,4);break;
    case'tricorn':c.beginPath();c.moveTo(-24,-46);c.quadraticCurveTo(0,-76,24,-46);c.quadraticCurveTo(0,-56,-24,-46);c.closePath();fs(c,'#26262e',INK,2.5);c.fillStyle='#f2c230';c.fillRect(-14,-52,28,3);ell(c,0,-60,4,3);fs(c,'#eee');break;
    case'tophat':rr(c,-10,-72,20,22,3);fs(c,'#26262e',INK,2.5);c.fillStyle='#b03a48';c.fillRect(-10,-56,20,4);ell(c,0,-50,17,4);fs(c,'#26262e',INK,2.5);break;
    case'crown':c.beginPath();c.moveTo(-12,-50);c.lineTo(-14,-64);c.lineTo(-6,-57);c.lineTo(0,-68);c.lineTo(6,-57);c.lineTo(14,-64);c.lineTo(12,-50);c.closePath();fs(c,'#f2c230',INK,2.5);ell(c,0,-55,2.2,2.2);fs(c,'#e85d4a');break;
    case'phones':c.beginPath();c.arc(0,-44,16,Math.PI*1.05,Math.PI*1.95);c.lineWidth=6;c.strokeStyle=INK;c.stroke();c.lineWidth=3;c.strokeStyle='#3d3d4a';c.stroke();rr(c,-19,-48,7,12,3);fs(c,'#e85d4a',INK,2);rr(c,12,-48,7,12,3);fs(c,'#e85d4a',INK,2);break;
    case'flower':ell(c,9,-54,5,5);fs(c,'#f78fb3',INK,1.5);for(let i=0;i<5;i++){const q=i/5*Math.PI*2;ell(c,9+Math.cos(q)*5,-54+Math.sin(q)*5,3,3);fs(c,'#fbfaf3',INK,1)}ell(c,9,-54,2.2,2.2);fs(c,'#ffd166');break}}
function headArmor(c,id){const it=ITEMS[id];if(!it)return;const col=it.ic[1];
  if(it.ic[0]==='crown')return hat(c,'crown');
  c.beginPath();c.moveTo(-17,-38);c.quadraticCurveTo(-17,-62,0,-62);c.quadraticCurveTo(17,-62,17,-38);c.closePath();fs(c,col,INK,2.5);
  if(id==='facemask'||id==='obhelm'){rr(c,-13,-46,26,12,3);fs(c,hx(col,-.25),INK,2);c.fillStyle='#111';c.fillRect(-9,-42,18,3)}
  if(id==='bonehelm'){for(let i=-1;i<=1;i++){ell(c,i*8,-60,2.5,4);fs(c,'#fff',INK,1)}}
  if(id==='hood'){}}

function person(c,x,y,look,o){look=look||{};const skin=look.skin||'#f2c79a',col=look.col||'#4fb3ff',pack=look.pack||'#8a5c31',t=o.t||0,aim=o.aim||0,ax=Math.cos(aim),ay=Math.sin(aim);
  c.save();c.translate(x,y);if(o.sc)c.scale(o.sc,o.sc);c.lineJoin='round';c.lineCap='round';if(o.alpha!=null)c.globalAlpha=o.alpha;
  c.fillStyle='rgba(0,0,0,.22)';ell(c,0,2,17,6);c.fill();
  const ph=o.mv?Math.sin(t*14):0,b=o.mv?Math.abs(Math.sin(t*14))*2:Math.sin(t*2.4)*.6;const back=ay<-.45;
  if(!o.ghost){rr(c,-10,-6+ph*2,8,8,3);fs(c,'#2b2b38',INK,2);rr(c,2,-6-ph*2,8,8,3);fs(c,'#2b2b38',INK,2)}
  const hand=[ax*17,-20+ay*7-b];const sw=o.swing?Math.sin(Math.min(1,o.swing)*Math.PI)*1.6:0;
  const held=()=>{if(!o.held)return;const it=ITEMS[o.held];const ic=iconCanvas(o.held);c.save();c.translate(hand[0],hand[1]);const fl=ax<0;
    if(it&&(it.k==='gun'||it.k==='rod')){c.rotate(aim);if(fl)c.scale(1,-1);c.drawImage(ic,-4,-14,30,30)}else{c.rotate(aim+(it&&(it.k==='tool'||it.k==='melee')?(fl?1:-1)*(.9-sw):0));c.rotate(Math.PI/4*(fl?-1:1));if(fl)c.scale(1,-1);c.drawImage(ic,-6,-26,28,28)}c.restore()};
  if(!back&&!o.ghost){rr(c,-12,-36-b,24,18,6);fs(c,pack,INK,2.5)}
  if(back)held();
  const by=-30-b;
  if(o.ghost){c.beginPath();c.moveTo(-13,by);c.quadraticCurveTo(-15,-2,-8,2);c.lineTo(-3,-3);c.lineTo(2,3);c.lineTo(7,-3);c.lineTo(13,2);c.quadraticCurveTo(15,-2,13,by);c.closePath();fs(c,col,INK,2.5)}
  else{rr(c,-12,by,24,24,[9,9,7,7]);fs(c,col,INK,2.5);c.fillStyle='rgba(0,0,0,.16)';c.fillRect(-11,by+15,22,3);
    if(o.chest){const ci=ITEMS[o.chest];if(ci){rr(c,-10,by+2,20,15,5);fs(c,ci.ic[1],INK,2)}}}
  if(back){rr(c,-11,-34-b,22,20,6);fs(c,pack,INK,2.5);rr(c,-7,-30-b,14,6,3);fs(c,hx(pack,-.2))}
  const hy=-43-b;
  ell(c,0,hy,14,13.5);fs(c,skin,INK,2.5);
  if(!back&&o.eyes!=='none'){const ex=ax*4.5,ey=ay*1.6,blink=((t+(o.seed||0))%4.1)<.12;
    for(const s of[-1,1]){const px=s*5.5+ex,py=hy-1+ey;if(blink){c.beginPath();c.moveTo(px-3,py);c.lineTo(px+3,py);c.lineWidth=2;c.strokeStyle=INK;c.stroke();continue}
      if(o.eyes==='zombie'){ell(c,px,py,3.4,3.4);fs(c,'#fff8d0',INK,1.4);ell(c,px+ax,py+ay,1.4,1.4);fs(c,'#d0321c')}
      else if(o.eyes==='glow'){ell(c,px,py,3.2,2.2);fs(c,'#ffe066')}
      else{ell(c,px,py,2.6,3.4);fs(c,INK);ell(c,px-.8,py-1.2,.9,.9);fs(c,'#fff')}}
    c.fillStyle='rgba(255,110,120,.35)';ell(c,-8+ex*.5,hy+5,3,1.8);c.fill();ell(c,8+ex*.5,hy+5,3,1.8);c.fill();
    c.beginPath();c.arc(ex*.6,hy+5+ey,3,.15*Math.PI,.85*Math.PI);c.lineWidth=1.6;c.strokeStyle=INK;c.stroke()}
  c.save();c.translate(0,-b);if(o.headA)headArmor(c,o.headA);else if(look.hat&&look.hat!=='none')hat(c,look.hat,look.hatCol);else if(!o.bald){c.beginPath();c.moveTo(-12,hy+0+b-6);c.quadraticCurveTo(-8,hy+b-18,4,hy+b-14);c.quadraticCurveTo(12,hy+b-12,12,hy+b-4);c.quadraticCurveTo(4,hy+b-10,-12,hy+b-6);fs(c,look.hair||'#4a2f22',INK,2)}
  if(o.horns){for(const s of[-1,1]){c.beginPath();c.moveTo(s*7,hy+b-11);c.quadraticCurveTo(s*14,hy+b-22,s*10,hy+b-26);c.lineTo(s*4,hy+b-12);c.closePath();fs(c,'#2a1f1a',INK,1.5)}}
  c.restore();
  if(!o.ghost){ell(c,hand[0],hand[1],4.5,4.5);fs(c,skin,INK,2)}
  if(!back)held();
  if(o.hurt>0){c.globalCompositeOperation='source-atop';c.fillStyle='rgba(255,60,60,'+o.hurt*.6+')';c.fillRect(-30,-75,60,85)}
  c.restore()}

function blobHat(c,h,y){c.save();c.translate(0,y);c.lineJoin='round';
  switch(h){
    case'beanie':c.beginPath();c.moveTo(-17,6);c.quadraticCurveTo(-17,-16,0,-16);c.quadraticCurveTo(17,-16,17,6);c.closePath();fs(c,'#e85d4a',INK,3);rr(c,-19,0,38,9,4);fs(c,'#c4402f',INK,3);ell(c,0,-18,5,5);fs(c,'#f6efe3',INK,2.5);break;
    case'cap':c.beginPath();c.moveTo(-17,6);c.quadraticCurveTo(-17,-14,0,-14);c.quadraticCurveTo(17,-14,17,6);c.closePath();fs(c,'#2f6fd6',INK,3);ell(c,8,7,16,5);fs(c,'#2a5fb8',INK,3);break;
    case'sprout':c.beginPath();c.moveTo(0,4);c.quadraticCurveTo(-2,-8,2,-14);c.lineWidth=3;c.strokeStyle='#3a7d2c';c.stroke();ell(c,-7,-14,8,4,-.5);fs(c,'#6cc24a',INK,2);ell(c,9,-16,8,4,.5);fs(c,'#7fd35a',INK,2);break;
    case'band':rr(c,-20,4,40,8,3);fs(c,'#e85d4a',INK,2.5);c.beginPath();c.moveTo(18,8);c.lineTo(26,4);c.moveTo(18,9);c.lineTo(25,14);c.lineWidth=3;c.strokeStyle='#e85d4a';c.stroke();break;
    case'helm':c.beginPath();c.moveTo(-20,8);c.quadraticCurveTo(-20,-16,0,-16);c.quadraticCurveTo(20,-16,20,8);c.closePath();fs(c,'#c7ccd1',INK,3);rr(c,-22,4,44,6,3);fs(c,'#9aa1a8',INK,2.5);c.fillStyle='#f2b134';c.fillRect(-6,-10,12,5);break;
    case'tophat':rr(c,-12,-22,24,26,3);fs(c,'#26262e',INK,3);rr(c,-12,-4,24,5,0);fs(c,'#b03a48');ell(c,0,5,20,4);fs(c,'#26262e',INK,3);break;
    case'crown':c.beginPath();c.moveTo(-14,6);c.lineTo(-16,-10);c.lineTo(-7,-2);c.lineTo(0,-14);c.lineTo(7,-2);c.lineTo(16,-10);c.lineTo(14,6);c.closePath();fs(c,'#f2c230',INK,3);ell(c,0,-1,2.5,2.5);fs(c,'#e85d4a');break;
    case'straw':ell(c,0,6,26,7);fs(c,'#e9c46a',INK,2.5);c.beginPath();c.moveTo(-13,6);c.quadraticCurveTo(-13,-12,0,-12);c.quadraticCurveTo(13,-12,13,6);c.closePath();fs(c,'#e9c46a',INK,2.5);c.fillStyle='#b03a48';c.fillRect(-13,0,26,4);break;
    case'phones':c.beginPath();c.arc(0,10,20,Math.PI*1.08,Math.PI*1.92);c.lineWidth=7;c.strokeStyle=INK;c.stroke();c.lineWidth=4;c.strokeStyle='#3d3d4a';c.stroke();rr(c,-24,4,8,14,3);fs(c,'#e85d4a',INK,2);rr(c,16,4,8,14,3);fs(c,'#e85d4a',INK,2);break}
  c.restore()}
function blobArmor(c,id,y){const it=ITEMS[id];if(!it)return;const col=it.ic[1];c.save();c.translate(0,y);
  if(it.ic[0]==='crown'){c.restore();return blobHat(c,'crown',y)}
  c.beginPath();c.moveTo(-21,10);c.quadraticCurveTo(-21,-15,0,-15);c.quadraticCurveTo(21,-15,21,10);c.closePath();fs(c,col,INK,3);
  if(id==='facemask'||id==='obhelm'){rr(c,-16,8,32,12,4);fs(c,hx(col,-.25),INK,2.5);c.fillStyle='#111';c.fillRect(-11,12,22,3)}
  if(id==='bonehelm')for(let i=-1;i<=1;i++){ell(c,i*9,-12,3,5);fs(c,'#fff',INK,1)}
  c.restore()}
function blob(c,x,y,look,o){look=look||{};const col=look.col||'#4fb3ff',t=o.t||0,aim=o.aim||0,ax=Math.cos(aim),ay=Math.sin(aim);
  c.save();c.translate(x,y);if(o.sc)c.scale(o.sc,o.sc);c.lineJoin='round';
  c.fillStyle='rgba(0,0,0,.22)';ell(c,0,2,21,7);c.fill();
  const ph=o.mv?Math.sin(t*15):0,b=o.mv?Math.abs(Math.sin(t*15))*2.5:Math.sin(t*2.2)*.8;
  if(!o.seat){ell(c,-9,-1+ph*2.2,8,5);fs(c,'#2a2d3d',INK,2);ell(c,9,-1-ph*2.2,8,5);fs(c,'#2a2d3d',INK,2)}
  const hand=[ax*21,-18+ay*7];const sw=o.swing?Math.sin(Math.min(1,o.swing)*Math.PI)*1.5:0;
  const drawHeld=()=>{if(!o.held)return;const ic=iconCanvas(o.held),it=ITEMS[o.held];c.save();c.translate(hand[0],hand[1]);const fl=ax<0;
    if(it&&(it.k==='gun'||it.k==='rod')){c.rotate(aim);if(fl)c.scale(1,-1);c.drawImage(ic,-2,-15,32,32)}else{c.rotate(aim+(it&&(it.k==='tool'||it.k==='melee')?(fl?1:-1)*(.9-sw):0));c.rotate(Math.PI/4*(fl?-1:1));if(fl)c.scale(1,-1);c.drawImage(ic,-6,-26,30,30)}c.restore()};
  if(ay<-.35)drawHeld();
  rr(c,-20,-47-b,40,44+b,[19,19,15,15]);fs(c,col,INK,3);
  c.save();c.clip();ell(c,0,-14,14,10);c.fillStyle='rgba(255,255,255,.28)';c.fill();ell(c,-10,-38-b,5,8,-.5);c.fillStyle='rgba(255,255,255,.35)';c.fill();
  c.fillStyle='rgba(0,0,0,.12)';c.fillRect(-20,-10,40,8);
  if(o.chest){const ci=ITEMS[o.chest];if(ci){c.fillStyle=ci.ic[1];c.fillRect(-20,-22,40,13);c.strokeStyle=INK;c.lineWidth=2;c.strokeRect(-21,-22,42,13)}}c.restore();
  if(ay>-.6){const ex=ax*5,ey=ay*2-b*.5,blink=((t+(o.seed||0))%3.7)<.12;
    for(const s of[-1,1]){const px=s*8+ex,py=-31+ey;if(blink){c.beginPath();c.moveTo(px-5,py);c.lineTo(px+5,py);c.lineWidth=2.5;c.strokeStyle=INK;c.stroke();continue}
      ell(c,px,py,6.5,8);fs(c,'#fff',INK,2.2);ell(c,px+ax*2.4,py+ay*2.4+1,3.3,3.8);fs(c,INK);ell(c,px+ax*2.4-1.2,py+ay*2.4-.6,1.1,1.1);fs(c,'#fff')}
    c.fillStyle='rgba(255,120,140,.35)';ell(c,-13+ex*.5,-21,4,2.5);c.fill();ell(c,13+ex*.5,-21,4,2.5);c.fill()}
  if(o.headA)blobArmor(c,o.headA,-47-b);else blobHat(c,look.hat||'none',-47-b);
  ell(c,hand[0],hand[1],5.5,5.5);fs(c,hx(col,-.18),INK,2.2);
  if(ay>=-.35)drawHeld();
  if(o.hurt>0){c.globalCompositeOperation='source-atop';c.fillStyle='rgba(255,60,60,'+o.hurt*.6+')';c.fillRect(-30,-75,60,85)}
  c.restore()}

const MOBLOOK0={50:[{skin:'#e0b48a',col:'#7a1f1f',pack:'#3a2a1a',hat:'tricorn',hair:'#2a1a10'},{held:'flintlock',sc:1.2}],32:[{skin:'#1a1428',col:'#231a33',pack:'#140f1f',hair:'#000'},{eyes:'glow',sc:1.3,bald:1}],34:[{skin:'#c9b8ff',col:'#4b2f7a',pack:'#2a1f3b'},{held:'rift',headA:'vhelm',chest:'vplate',sc:1.2}],
  40:[{skin:'#5a2320',col:'#2a1f36',pack:'#1a1428'},{held:'glaive',headA:'obhelm',chest:'obplate',sc:1.9}],41:[{skin:'#d9a57a',col:'#5a1a10',pack:'#3a120a'},{held:'inferno',headA:'embercrown',chest:'obplate'}]};
const MOBLOOK={10:[{skin:'#8fbf73',col:'#5b6b4a',pack:'#4a3a2a',hair:'#2f3a22'},{eyes:'zombie'}],11:[{skin:'#d9a57a',col:'#7a4a2e',pack:'#5a3d22',hat:'band'},{held:'bow'}],
  12:[{skin:'#c98e64',col:'#4f6b3a',pack:'#3a4a2a',hat:'hood',hatCol:'#5c6b4a'},{held:'bolt'}],13:[{skin:'#e0b48c',col:'#55663f',pack:'#3a4a2a'},{held:'smg',headA:'canhelm'}],
  14:[{skin:'#e0b48c',col:'#3b3f45',pack:'#22252a'},{held:'lmg',headA:'facemask',chest:'metalplate',sc:1.18}],16:[{skin:'#f2c79a',col:'#b03a48',pack:'#6d4a2c',hat:'tophat'},{}],
  20:[{skin:'#d0421c',col:'#5a1a10',pack:'#3a120a',hair:'#2a0f0a'},{eyes:'glow',horns:1,sc:.85,bald:1}],25:[{skin:'#6b4a8a',col:'#2a1f3b',pack:'#1a1428',hat:'hood',hatCol:'#3a2550'},{eyes:'glow',held:'flamebow'}],
  21:[{skin:'#cfd6e0',col:'rgba(200,210,230,.7)',pack:'#888'},{ghost:1,eyes:'glow',alpha:.8,bald:1}]};

function beast(c,a,t){const k=a.k,step=a.mv?Math.sin(t*16+a.id):0;c.save();c.translate(a.rx,a.ry);c.lineJoin='round';
  if(k===22){c.fillStyle='rgba(0,0,0,.25)';ell(c,0,6,40,14);c.fill();const b=Math.sin(t*3)*2;rock(c,-16,-20+b,16,a.id,'#3a3036');rock(c,16,-20-b,16,a.id+1,'#3a3036');rock(c,0,-30,30,a.id+2,'#4a3a40');
    c.strokeStyle='#ff7a2a';c.lineWidth=3;c.beginPath();c.moveTo(-14,-40);c.lineTo(-4,-28);c.lineTo(-10,-16);c.moveTo(10,-44);c.lineTo(4,-30);c.lineTo(14,-20);c.stroke();ell(c,-8,-38,3,2);fs(c,'#ffe066');ell(c,8,-38,3,2);fs(c,'#ffe066');c.restore();return}
  if(k===30||k===36){const RB=k===36,hc=(b,i)=>RB?'hsl('+((t*80+i*47)%360|0)+',80%,'+(b==='#1a1428'?45:60)+'%)':b;const fl=Math.sin(t*5+a.id);c.save();c.globalAlpha=.3;c.fillStyle='#000';ell(c,30,RB?120:80,RB?120:80,RB?40:26);c.fill();c.restore();c.rotate(a.aim);c.scale(RB?2.6:1.6,RB?2.6:1.6);if(RB){c.shadowColor='hsl('+((t*80)%360|0)+',90%,70%)';c.shadowBlur=18}
    for(const s2 of[-1,1]){c.beginPath();c.moveTo(-6,0);c.quadraticCurveTo(-10,s2*(46+fl*14),-36,s2*(64+fl*18));c.quadraticCurveTo(-24,s2*28,-34,s2*12);c.closePath();fs(c,hc('#231a33',s2+2),INK,2.5);c.strokeStyle=hc('#6a3fb0',s2+5);c.lineWidth=1.5;c.beginPath();c.moveTo(-8,s2*6);c.lineTo(-30,s2*56);c.stroke()}
    c.beginPath();c.moveTo(-40,0);c.quadraticCurveTo(-60,10*Math.sin(t*3),-72,0);c.lineWidth=7;c.strokeStyle=INK;c.stroke();c.lineWidth=4;c.strokeStyle=hc('#2a1f36',3);c.stroke();
    ell(c,-6,0,30,13);fs(c,hc('#2a1f36',1),INK,2.5);ell(c,26,0,14,9);fs(c,hc('#2a1f36',4),INK,2.5);ell(c,36,0,8,6);fs(c,hc('#1a1428',6),INK,2);for(const s2 of[-1,1]){ell(c,30,s2*4,3,2);fs(c,'#d0a8ff')}for(const s2 of[-1,1]){ln(c,[[20,s2*7],[12,s2*14]],2,'#c9b8ff')}
    for(let i=0;i<4;i++){c.beginPath();c.moveTo(-22+i*10,-10);c.lineTo(-18+i*10,-17);c.lineTo(-14+i*10,-10);fs(c,hc('#6a3fb0',i))}c.restore();return}
  if(k===37){const b=Math.sin(t*3+a.id)*4;c.translate(0,-50+b);c.rotate(t*1.3);c.beginPath();for(let i=0;i<6;i++){const q=i/6*Math.PI*2;c.lineTo(Math.cos(q)*16,Math.sin(q)*16)}c.closePath();fs(c,'hsl('+((t*120+a.id*40)%360|0)+',90%,72%)',INK,2.5);c.rotate(-t*2.6);rr(c,-6,-6,12,12,2);fs(c,'#fff',INK,2);c.restore();return}
  if(k===31){const b=Math.sin(t*3+a.id)*4;c.translate(0,-44+b);c.rotate(t);c.beginPath();for(let i=0;i<6;i++){const q=i/6*Math.PI*2;c.lineTo(Math.cos(q)*14,Math.sin(q)*14)}c.closePath();fs(c,'rgba(200,170,255,.85)',INK,2.5);c.rotate(-t*2);rr(c,-6,-6,12,12,2);fs(c,'#ff7ad9',INK,2);c.restore();return}
  if(k===33){c.fillStyle='rgba(0,0,0,.25)';ell(c,0,6,22,8);c.fill();rr(c,-18,-26,36,32,6);fs(c,'#a77bbf',INK,2.5);rr(c,-18,-26,36,10,4);fs(c,'#8a5ca8',INK,2);ell(c,0,-6,7,7);fs(c,'#ffe066',INK,2);ell(c,Math.cos(a.aim)*2,-6+Math.sin(a.aim)*2,3,3);fs(c,INK);c.restore();return}
  if(k===35){c.rotate(a.aim);const fl=Math.sin(t*8+a.id)*8;c.globalAlpha=.85;for(const s2 of[-1,1]){c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-6,s2*(22+fl),-20,s2*(26+fl));c.quadraticCurveTo(-10,s2*8,-16,0);fs(c,'#3d4f7a',INK,2)}ell(c,0,0,14,7);fs(c,'#4f6aa0',INK,2);ell(c,8,-2,2,2);fs(c,'#7dfc9b');ell(c,8,2,2,2);fs(c,'#7dfc9b');c.restore();return}
  if(k===15||k===42){const col=k===42?'#8a2b1c':'#6b7178',base=k===42?'#2a1f1a':'#3b3f45';c.fillStyle='rgba(0,0,0,.25)';ell(c,0,6,22,8);c.fill();rr(c,-18,-14,36,20,5);fs(c,base,INK,2.5);c.save();c.translate(0,-18);c.rotate(a.aim);rr(c,-14,-12,26,24,6);fs(c,col,INK,2.5);rr(c,10,-10,18,8,2);fs(c,'#2a2d33',INK,2);rr(c,10,2,18,8,2);fs(c,'#2a2d33',INK,2);ell(c,-4,0,3.5,3.5);fs(c,a.ch?'#ff3b30':'#59d36a');c.restore();c.restore();return}
  c.fillStyle='rgba(0,0,0,.2)';ell(c,0,4,k===1?11:k===5?26:20,k===1?5:9);c.fill();c.rotate(a.aim);
  if(k===1){ell(c,-3,-6+step,6,3);fs(c,'#e6dccb');ell(c,-3,6-step,6,3);fs(c,'#e6dccb');ell(c,0,0,11,8);fs(c,'#f4efe4',INK,2.5);ell(c,10,0,6,5.5);fs(c,'#f4efe4',INK,2.5);ell(c,9,-4,2.8,2);fs(c,'#e04b3a');c.beginPath();c.moveTo(15,-2);c.lineTo(20,0);c.lineTo(15,2);fs(c,'#f2b134',INK,1.5);ell(c,11,-1.5,1.3,1.3);fs(c,INK)}
  else if(k===23){for(let i=0;i<3;i++)for(const s of[-1,1]){ln(c,[[-6+i*7,s*6],[-8+i*7+step*s*2,s*16]],2,'#4a2a20')}ell(c,0,0,18,12);fs(c,'#3a2420',INK,2.5);c.strokeStyle='#ff6a2a';c.lineWidth=2.5;c.beginPath();c.moveTo(-12,0);c.lineTo(12,0);c.moveTo(-6,-8);c.lineTo(-6,8);c.moveTo(4,-9);c.lineTo(4,9);c.stroke();ell(c,16,0,7,6);fs(c,'#4a2a20',INK,2);ell(c,19,-2,1.6,1.6);fs(c,'#ffe066');ell(c,19,2,1.6,1.6);fs(c,'#ffe066')}
  else{const P={2:['#8a6448','#5e4330','#9b7458'],3:['#7f868e','#5a6068','#949ba3'],4:['#b8875a','#8a6440','#d9b48a'],5:['#5e4330','#3e2b1e','#7a5a40'],24:['#3a2420','#ff5a1c','#5a3028']}[k]||['#888','#555','#aaa'];const sc=k===5?1.35:1;c.scale(sc,sc);
    for(const[i,[lx,ly]]of[[-10,-9],[-10,9],[9,-9],[9,9]].entries()){ell(c,lx+(i%2?step:-step)*3,ly,5,3.5);fs(c,P[1],INK,1.5)}
    if(k===3||k===24){ln(c,[[-17,0],[-28,step*5],[-31,2]],4,P[0])}
    ell(c,0,0,k===2?19:18,k===2?12:k===4?8.5:10);fs(c,P[0],INK,2.5);ell(c,-3,0,10,5);fs(c,P[2]);
    ell(c,18,0,k===4?8:9,k===2?8:6.5);fs(c,P[0],INK,2.5);
    if(k===2){ell(c,26,0,4.5,5);fs(c,'#d9a998',INK,2);c.fillStyle='#f4efe4';c.fillRect(22,-7,4,2);c.fillRect(22,5,4,2)}
    else if(k===4){ln(c,[[18,-5],[12,-16],[8,-20]],2,'#6b4a2c');ln(c,[[18,5],[12,16],[8,20]],2,'#6b4a2c');ell(c,26,0,3,2.6);fs(c,INK)}
    else if(k===5){ell(c,15,-7,3,3);fs(c,P[1],INK,1.5);ell(c,15,7,3,3);fs(c,P[1],INK,1.5);ell(c,26,0,4,3.5);fs(c,'#2a1f1a')}
    else{c.beginPath();c.moveTo(14,-5);c.lineTo(12,-12);c.lineTo(19,-6);fs(c,P[1],INK,1.5);c.beginPath();c.moveTo(14,5);c.lineTo(12,12);c.lineTo(19,6);fs(c,P[1],INK,1.5);ell(c,27,0,3,2.6);fs(c,INK)}
    ell(c,20,-3,1.6,1.6);fs(c,k===3||k===24?'#ffd54a':INK);ell(c,20,3,1.6,1.6);fs(c,k===3||k===24?'#ffd54a':INK)}
  c.restore()}

function vehicle(c,v,t){const k=v.k;c.save();c.translate(v.rx,v.ry);c.rotate(v.ang||0);c.lineJoin='round';c.fillStyle='rgba(0,0,0,.25)';ell(c,4,8,k==='buggy'||k==='copter'?34:28,16);c.fill();
  if(k==='raft'){for(let i=0;i<5;i++){rr(c,-26,-22+i*9,52,8,4);fs(c,'#b07a45',INK,2)}rr(c,-18,-24,5,48,2);fs(c,'#c9a96e');rr(c,13,-24,5,48,2);fs(c,'#c9a96e')}
  else if(k==='boat'||k==='lboat'){const a=k==='lboat'?'#3a2550':'#e8e8e8';c.beginPath();c.moveTo(36,0);c.quadraticCurveTo(20,-20,-30,-18);c.lineTo(-30,18);c.quadraticCurveTo(20,20,36,0);fs(c,a,INK,3);rr(c,-14,-10,18,20,4);fs(c,k==='lboat'?'#ff7a3c':'#3d6fa5',INK,2);rr(c,-34,-6,6,12,2);fs(c,'#333',INK,2)}
  else if(k==='bike'){rr(c,14,-5,12,10,4);fs(c,'#2a2a2e',INK,2);rr(c,-26,-5,12,10,4);fs(c,'#2a2a2e',INK,2);rr(c,-16,-7,30,14,6);fs(c,'#e85d4a',INK,2.5);ln(c,[[14,-12],[14,12]],2,'#999')}
  else if(k==='buggy'){for(const[x,y]of[[-18,-18],[18,-18],[-18,18],[18,18]]){rr(c,x-8,y-6,16,12,4);fs(c,'#2a2a2e',INK,2)}rr(c,-26,-15,52,30,8);fs(c,'#f2b134',INK,3);rr(c,-10,-11,18,22,4);fs(c,'#3a3d43',INK,2);c.strokeStyle=INK;c.lineWidth=3;c.strokeRect(-12,-13,22,26)}
  else if(k==='copter'){ell(c,0,0,22,15);fs(c,'#4fb3ff',INK,3);ell(c,8,0,9,9);fs(c,'rgba(180,230,255,.85)',INK,2);rr(c,-46,-3,26,6,3);fs(c,'#3d6fa5',INK,2);c.save();c.translate(0,0);c.rotate(t*30);c.fillStyle='rgba(30,30,40,.35)';c.fillRect(-48,-3,96,6);c.fillRect(-3,-48,6,96);c.restore()}
  c.restore()}

Object.assign(MOBLOOK,MOBLOOK0);
window.WART={hx,ell,rr,fs,ln,rock,icon,iconURL,iconCanvas,person,blob,beast,vehicle,MOBLOOK,INK,hat};
})();
