(function(root){
const T=64,DAY=960;
function hash(x,y,s){let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,1442695041)|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return(h>>>0)/4294967296}
function vnoise(x,y,s){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
  const a=hash(xi,yi,s),b=hash(xi+1,yi,s),c=hash(xi,yi+1,s),d=hash(xi+1,yi+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
function fbm(x,y,s){let t=0,a=.5,f=1;for(let i=0;i<4;i++){t+=vnoise(x*f,y*f,s+i*17)*a;f*=2;a*=.5}return t/.9375}
function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

const ITEMS={};
function D(id,n,k,st,ic,o){ITEMS[id]=Object.assign({id,n,k,st,ic},o||{})}
const R=(id,n,st,ic)=>D(id,n,'res',st,ic);
R('wood','Wood',1000,['log','#b07a45']);R('stone','Stone',1000,['rocks','#9aa0a6']);R('ore','Metal ore',1000,['ore','#7d7570','#d9893c']);
R('sulfur_ore','Sulfur ore',1000,['ore','#8f8a62','#f0e04a']);R('hqo','High quality ore',500,['ore','#5f6d79','#bfe3ff']);
R('metal','Metal fragments',1000,['frag','#b6c0c8']);R('sulfur','Sulfur',1000,['powder','#f0e04a']);R('hqm','High quality metal',200,['ingot','#cfe6f7']);
R('charcoal','Charcoal',1000,['rocks','#36373a']);R('gunpowder','Gunpowder',1000,['powder','#3b3b40']);R('cloth','Cloth',500,['cloth','#e9dfc8']);
R('leather','Leather',200,['cloth','#9b6b43']);R('fat','Animal fat',500,['blob','#f3e3a2']);R('bone','Bone fragments',500,['bone','#efe8d6']);
R('scrap','Scrap',5000,['gear','#a2855f']);R('fuel','Low grade fuel',500,['can','#c94b3c']);R('crude','Crude oil',500,['drum','#2b2b30']);
R('gears','Gears',50,['gear','#8d969f']);R('springs','Metal spring',50,['spring','#9aa5b0']);R('pipes','Metal pipe',50,['pipe','#8d969f']);
R('rope','Rope',50,['rope','#c9a96e']);R('tarp','Tarp',50,['cloth','#3d6fa5']);R('techtrash','Tech trash',50,['chip','#3aa86b']);
R('sewkit','Sewing kit',50,['spool','#d65d7a']);R('riflebody','Rifle body',10,['gunpart','#6b6f75']);R('smgbody','SMG body',10,['gunpart','#4b5058']);
R('magmawood','Magma wood',1000,['log','#7a2e22','#ff7a3c']);R('basalt','Basalt',1000,['rocks','#4a4a52']);R('ember_ore','Ember ore',1000,['ore','#4a3036','#ff6a2a']);
R('ember','Ember ingot',500,['ingot','#ff7a3c']);R('obsidian','Obsidian',1000,['crystal','#3a2550']);R('sulcrystal','Sulfur crystal',500,['crystal','#f6e85a']);
R('petals','Fire petals',200,['petal','#ff5a3c']);R('soul','Soul shard',100,['crystal','#9be7ff']);R('core','Magma core',20,['orb','#ff4a1c']);
R('rscale','Rainbow scale',50,['petal','#ff7ad9']);R('gcoin','Gold coin',500,['coin','#f2c230']);R('skey','Secret Key',1,['skey','#1b1b22']);D('tmap','Treasure map','map',1,['tmap','#e9d8a6']);
R('voidshard','Void shard',500,['crystal','#b388ff']);R('voidstone','End stone',1000,['rocks','#d8d3a8']);R('scale','Dragon scale',50,['petal','#6a3fb0']);R('voidbar','Void ingot',500,['ingot','#8a5cff']);R('ekey','Ember key',5,['key','#ff7a3c']);D('glitch','\u2593\u0337\u0322\u0356\u2591\u0334\u031b\u0320\u0489\u0336\u0353\u0344\u2592\u0335\u0330\u035d \u2588\u0334\u0327\u0307','res',1,['glitch','#000000']);D('riddles','Book of Riddles','book',1,['book','#4a2d6b']);

const F=(id,n,st,eff,ic)=>D(id,n,'food',st,ic,eff);
F('berries','Berries',20,{food:8,water:4},['berry','#c2185b']);F('apple','Apple',20,{food:12,water:6},['fruit','#e53935']);
F('mushroom','Mushroom',20,{food:10},['mush','#c98a5a']);F('cactusflesh','Cactus flesh',20,{food:4,water:18},['fruit','#7cbf5a']);
F('coconut','Coconut',10,{food:10,water:20},['fruit','#7a5a3c']);F('corn','Corn',20,{food:14},['corn','#f2c230']);F('pumpkin','Pumpkin',10,{food:24,water:6},['fruit','#ef8a2a']);
F('meat','Raw meat',20,{food:6,hp:-4},['meat','#e57373']);F('cooked','Cooked meat',20,{food:30,hp:6},['meat','#9c5a2e']);
F('rum','Bottle of rum',10,{water:28,food:4,hp:6},['bottle','#a0522d']);F('fish','Raw fish',20,{food:6,hp:-2},['fish','#8fb3c9']);F('cfish','Cooked fish',20,{food:26,water:4,hp:4},['fish','#c4874c']);
F('beans','Can of beans',10,{food:40,water:6},['canned','#c94b3c']);F('choc','Chocolate bar',10,{food:20,hp:2},['bar','#6d4a2c']);
F('water','Water bottle',10,{water:40},['bottle','#4aa8e3']);F('stew','Hearty stew',10,{food:60,water:20,hp:15},['bowl','#b5652e']);
F('pie','Pumpkin pie',10,{food:50,hp:10},['bowl','#ef8a2a']);F('ghostcap','Ghostcap',20,{food:14,water:4},['mush','#7fd4ff']);
F('emberfruit','Ember fruit',20,{food:16,water:8,fire:90},['fruit','#ff5a1c']);F('chorus','Chorus fruit',20,{food:8,water:4,tp:1},['fruit','#a77bbf']);
const SD=(id,n,crop,c)=>D(id,n,'seed',50,['seed',c],{crop});
SD('seed_corn','Corn seeds','corn','#f2c230');SD('seed_pumpkin','Pumpkin seeds','pumpkin','#ef8a2a');SD('seed_berry','Berry seeds','berries','#c2185b');
SD('seed_cotton','Cotton seeds','cloth','#f4f1e4');SD('seed_ember','Ember seeds','emberfruit','#ff5a1c');
const M=(id,n,st,eff,ic)=>D(id,n,'med',st,ic,eff);
M('bandage','Bandage',10,{hp:15},['bandage','#f4f4f0']);M('syringe','Medical syringe',10,{hp:35},['syringe','#e85d4a']);
M('medkit','Large medkit',5,{hp:80},['medkit','#e85d4a']);M('firepot','Fire potion',10,{fire:180},['bottle','#ff6a2a']);M('energy','Energy drink',10,{speed:45,water:10},['bottle','#7bed9f']);

const TL=(id,n,o,ic)=>D(id,n,'tool',1,ic,Object.assign({cd:.6,reach:66,sd:3},o));
TL('rock','Rock',{g:[3,3],dmg:10,cd:.55,reach:60,sd:2},['rock','#9aa0a6']);
TL('torch','Torch',{g:[1,1],dmg:9,light:230},['torch','#ff9f1c']);
TL('shovel','Shovel',{g:[1,1],dmg:12,dig:1,cd:.7,sd:1},['shovel','#8d969f']);TL('hatchet','Stone hatchet',{g:[9,2],dmg:15},['axe','#8e9399']);TL('pick','Stone pickaxe',{g:[2,9],dmg:14},['pick','#8e9399']);
TL('mhatchet','Metal hatchet',{g:[15,3],dmg:22,sd:6},['axe','#c9d3dc']);TL('mpick','Metal pickaxe',{g:[3,15],dmg:20,sd:6},['pick','#c9d3dc']);
TL('saxe','Salvaged axe',{g:[22,4],dmg:30,cd:.7,sd:9},['axe','#b6573a']);TL('jackhammer','Jackhammer',{g:[3,24],dmg:12,cd:.25,sd:4},['drill','#f2b134']);
TL('chainsaw','Chainsaw',{g:[30,2],dmg:16,cd:.2,sd:5},['saw','#e85d4a']);
TL('obaxe','Obsidian axe',{g:[30,6],dmg:34,cd:.55,sd:10},['axe','#5b3f84']);TL('obpick','Obsidian pickaxe',{g:[6,30],dmg:30,cd:.55,sd:10},['pick','#5b3f84']);
D('rod','Fishing rod','rod',1,['rod','#9a6a3c'],{cd:1});D('hammer','Hammer','hammer',1,['hammer','#8a5c31'],{cd:.5});D('plan','Building plan','plan',1,['plan','#3d6fa5'],{cd:.3});
TL('vaxe','Void axe',{g:[40,8],dmg:46,cd:.5,sd:12},['axe','#8a5cff']);TL('vpick','Void pickaxe',{g:[8,40],dmg:40,cd:.5,sd:12},['pick','#8a5cff']);
const ML=(id,n,o,ic)=>D(id,n,'melee',1,ic,Object.assign({g:[1,1],cd:.6,reach:72,sd:3},o));
ML('spear','Wooden spear',{dmg:24,cd:.7,reach:90},['spear','#b8bec4']);ML('sspear','Stone spear',{dmg:30,cd:.7,reach:92},['spear','#8e9399']);
ML('club','Bone club',{dmg:22,cd:.5},['club','#efe8d6']);ML('machete','Machete',{dmg:28,cd:.45},['blade','#d8dee4',.7]);
ML('sword','Salvaged sword',{dmg:36,cd:.6,sd:5},['blade','#dfe6ec',1]);ML('mace','Mace',{dmg:44,cd:.85,sd:10},['mace','#9aa5b0']);
ML('longsword','Longsword',{dmg:52,cd:.8,reach:84,sd:6},['blade','#eef3f7',1.3]);ML('emberblade','Ember blade',{dmg:62,cd:.55,sd:8,burn:1},['blade','#ff7a3c',1.15]);
ML('cutlass','Pirate cutlass',{dmg:52,cd:.5,reach:80,sd:6},['blade','#e8e0c8',1.1]);ML('prism','Prism blade',{dmg:130,cd:.38,reach:92,sd:14},['blade','#ff7ad9',1.4]);ML('glaive','Obsidian glaive',{dmg:72,cd:.9,reach:104,sd:12},['spear','#7b52b8']);ML('vblade','Void blade',{dmg:88,cd:.5,reach:84,sd:10},['blade','#b388ff',1.3]);
const GN=(id,n,o,ic)=>D(id,n,'gun',1,ic,Object.assign({spd:1800,range:950,spread:.02,pel:1},o));
GN('bow','Hunting bow',{dmg:34,cd:.9,ammo:['farrow','arrow'],spd:900,range:820},['bow','#9a6a3c']);
GN('xbow','Crossbow',{dmg:56,cd:1.4,ammo:['farrow','arrow'],spd:1200,range:900},['xbow','#7a5434']);
GN('cbow','Compound bow',{dmg:50,cd:.8,ammo:['farrow','arrow'],spd:1300,range:960},['bow','#4b5058']);
GN('flamebow','Flame bow',{dmg:64,cd:.75,ammo:['farrow','arrow'],spd:1400,range:1000,burn:1},['bow','#ff6a2a']);
GN('pipe','Pipe pistol',{dmg:28,cd:.4,ammo:['pammo']},['gun','#555b63',{len:.55}]);
GN('revolver','Revolver',{dmg:34,cd:.35,ammo:['pammo']},['gun','#4a4e55',{len:.6,drum:1}]);
GN('sap','Semi-auto pistol',{dmg:30,cd:.22,ammo:['pammo'],auto:1},['gun','#2f3238',{len:.6}]);
GN('db','Double barrel',{dmg:14,cd:.55,ammo:['shells'],pel:8,spread:.24,spd:1500,range:450},['gun','#6b4a2e',{len:.95,stock:1,dbl:1}]);
GN('shotgun','Pump shotgun',{dmg:13,cd:.85,ammo:['shells'],pel:8,spread:.2,spd:1500,range:520},['gun','#3a3d43',{len:1,stock:1,pump:1}]);
GN('smg','Thompson',{dmg:22,cd:.11,ammo:['pammo'],auto:1,spread:.06},['gun','#6b4a2e',{len:.85,stock:1,mag:1}]);
GN('ar','Assault rifle',{dmg:28,cd:.12,ammo:['rammo'],auto:1,spread:.04,spd:2200,range:1200},['gun','#3a3d43',{len:1.1,stock:1,mag:1,wood:1}]);
GN('bolt','Bolt-action rifle',{dmg:88,cd:1.6,ammo:['rammo'],spread:0,spd:2800,range:1800},['gun','#4b5058',{len:1.2,stock:1,scope:1}]);
GN('lmg','Light machine gun',{dmg:30,cd:.09,ammo:['rammo'],auto:1,spread:.08,spd:2200,range:1200},['gun','#2a2c30',{len:1.15,stock:1,box:1}]);
GN('launcher','Rocket launcher',{dmg:0,cd:3,ammo:['hvrocket','rocket'],spd:700,range:1100,spread:0},['tube','#5c6b4a']);
GN('magma','Magma cannon',{dmg:0,cd:1.2,ammo:['ecell'],spd:800,range:900,spread:0},['tube','#ff6a2a']);
GN('vbow','Void bow',{dmg:82,cd:.7,ammo:['farrow','arrow'],spd:1700,range:1250},['bow','#8a5cff']);GN('rift','Rift cannon',{dmg:0,cd:1.4,ammo:['vcell'],spd:900,range:1100,spread:0},['tube','#8a5cff']);
GN('flintlock','Flintlock pistol',{dmg:58,cd:.9,ammo:['pammo'],spd:2000},['gun','#6b4a2e',{len:.7}]);GN('gstaff','Golden Staff',{dmg:32,pdmg:2,cd:.012,ammo:[],auto:1,spread:.07,spd:1500,range:1050,staff:1},['staff','#f2c230']);GN('vstaff','Void Staff',{dmg:80,pdmg:5,cd:.012,ammo:[],auto:1,spread:.07,spd:1600,range:1100,staff:1,void:1},['staff','#7a3dd0']);GN('inferno','Inferno rifle',{dmg:44,cd:.14,ammo:['eround'],auto:1,spread:.04,spd:2400,range:1300,burn:1},['gun','#8a2b1c',{len:1.1,stock:1,mag:1}]);
const AM=(id,n,ic,o)=>D(id,n,'ammo',64,ic,o);
AM('arrow','Arrow',['arrow','#aeb4ba']);AM('farrow','Fire arrow',['arrow','#ff6a2a'],{bonus:14,burn:1});AM('pammo','Pistol ammo',['bullet','#d9a441']);
AM('rammo','Rifle ammo',['bullet','#c7cdd3']);AM('shells','Shotgun shells',['shell','#d03b2f']);
AM('rocket','Rocket',['rocket','#5c6b4a'],{boom:[90,520,140]});AM('hvrocket','High velocity rocket',['rocket','#3d6fa5'],{boom:[70,280,100],fast:1.6});
AM('vcell','Rift cell',['orb','#8a5cff'],{boom:[110,640,150]});AM('ecell','Magma cell',['orb','#ff7a3c'],{boom:[80,300,120]});AM('eround','Ember round',['bullet','#ff7a3c']);
const TH=(id,n,o,ic)=>D(id,n,'throw',8,ic,Object.assign({cd:1.2,spd:420,range:320},o));
TH('grenade','Beancan grenade',{boom:[60,120,110],fuse:1.8},['grenade','#5c6b4a']);TH('molotov','Molotov',{fire:1,fuse:.9},['bottle','#ff9f1c']);
TH('satchel','Satchel charge',{boom:[70,300,120],fuse:2.6},['satchel','#8a6a45']);TH('c4','Timed explosive',{boom:[90,900,130],fuse:4,range:200},['c4','#c94b3c']);
TH('emberbomb','Ember bomb',{boom:[95,520,150],fuse:2},['orb','#ff3b1c']);TH('pearl','Void pearl',{pearl:1,fuse:1.1,spd:620,range:440,cd:.8},['orb','#2ac9a0']);
const AR=(id,n,slot,def,ic,fire)=>D(id,n,'armor',1,ic,{slot,def,fire:fire||0});
AR('hood','Burlap hood','h',.05,['helm','#cbb48e']);AR('bonehelm','Bone helmet','h',.1,['helm','#efe8d6']);AR('canhelm','Coffee can helmet','h',.14,['helm','#9aa5b0']);
AR('facemask','Metal facemask','h',.22,['helm','#7d848c']);AR('obhelm','Obsidian helm','h',.26,['helm','#5b3f84']);AR('embercrown','Ember crown','h',.12,['crown','#ff7a3c'],.3);
AR('shirt','Burlap shirt','c',.06,['chest','#cbb48e']);AR('hidevest','Hide vest','c',.1,['chest','#9b6b43']);AR('woodplate','Wooden chestplate','c',.15,['chest','#b07a45']);
AR('signvest','Road sign vest','c',.2,['chest','#f2b134']);AR('metalplate','Metal chestplate','c',.28,['chest','#9aa5b0']);AR('obplate','Obsidian plate','c',.32,['chest','#5b3f84']);
AR('embercloak','Ember cloak','c',.12,['chest','#d0421c'],.6);
AR('pants','Burlap trousers','l',.05,['legs','#cbb48e']);AR('hidepants','Hide pants','l',.08,['legs','#9b6b43']);AR('kilt','Road sign kilt','l',.14,['legs','#f2b134']);
AR('heavylegs','Heavy plate legs','l',.2,['legs','#7d848c']);AR('obgreaves','Obsidian greaves','l',.22,['legs','#5b3f84']);
AR('vhelm','Void helm','h',.3,['helm','#6a3fb0']);AR('vplate','Void plate','c',.36,['chest','#6a3fb0']);AR('vlegs','Void greaves','l',.25,['legs','#6a3fb0']);
AR('dhelm','Dragon helm','h',.34,['helm','#3d2b6b'],.3);AR('dplate','Dragon plate','c',.42,['chest','#3d2b6b'],.4);AR('dlegs','Dragon greaves','l',.3,['legs','#3d2b6b'],.3);
AR('tricorn','Pirate hat','h',.2,['tricorn','#26262e'],.1);AR('rhelm','Prism helm','h',.36,['helm','#ff7ad9'],.4);AR('rplate','Prism chestplate','c',.46,['chest','#7ad9ff'],.5);AR('rlegs','Prism leggings','l',.32,['legs','#b8ff7a'],.4);
D('wings','Void wings','armor',1,['wings','#c9b8ff'],{slot:'c',def:.1,fire:0,wings:1});
const BL=(id,n,st,o,ic)=>D(id,n,'build',st,ic,Object.assign({hp:200,mat:1,solid:1},o));
BL('wall','Wooden wall',20,{hp:260},['wall','#b07a45','plank']);BL('swall','Stone wall',20,{hp:700,mat:2},['wall','#9aa0a6','brick']);
BL('mwall','Sheet metal wall',20,{hp:1200,mat:3},['wall','#8d969f','sheet']);BL('awall','Armored wall',20,{hp:2400,mat:4},['wall','#5b636b','armor']);
BL('owall','Obsidian wall',20,{hp:3600,mat:5},['wall','#3a2550','crystal']);
BL('door','Wooden door',5,{hp:220,door:1},['door','#a46b3a']);BL('mdoor','Sheet metal door',5,{hp:800,mat:3,door:1},['door','#8d969f']);
BL('adoor','Armored door',5,{hp:1800,mat:4,door:1},['door','#5b636b']);BL('odoor','Obsidian door',5,{hp:2600,mat:5,door:1},['door','#3a2550']);
BL('fence','Wooden fence',20,{hp:140},['fence','#a8743f']);BL('spikes','Spike barricade',10,{hp:240,harm:1},['spikes','#a8743f']);
BL('floor','Wooden floor',40,{hp:160,solid:0},['floor','#c89662']);BL('bridge','Void bridge',80,{hp:300,mat:2,solid:0},['floor','#d8d3a8']);
BL('pwall','Purpur wall',20,{hp:3200,mat:5},['wall','#a77bbf','brick']);BL('gdoor','Garage door',5,{hp:1500,mat:3,door:1},['door','#7d848c']);BL('sandbag','Sandbag barricade',20,{hp:500,mat:2},['sandbag','#c9b48a']);BL('sfloor','Stone floor',40,{hp:400,mat:2,solid:0},['floor','#9aa0a6']);
const DP=(id,n,st,o,ic)=>D(id,n,'deploy',st,ic,Object.assign({hp:200,mat:1,solid:1},o));
DP('fire','Campfire',5,{hp:120,solid:0,light:230,station:'heat'},['fire']);DP('furn','Furnace',3,{hp:400,mat:2,light:170,station:'furn'},['furnace','#8d939a']);
DP('lfurn','Large furnace',2,{hp:900,mat:2,light:240,station:'furn',fast:1},['furnace','#6e7378']);DP('forge','Ember forge',2,{hp:1200,mat:5,light:220,station:'forge'},['furnace','#5b3f84']);
DP('box','Storage box',5,{hp:160,slots:18},['box','#b07a45']);DP('lbox','Large box',3,{hp:320,slots:36},['box','#8a5c31']);
DP('bag','Sleeping bag',3,{hp:80,solid:0,spawn:120},['bag','#3f6fb6']);DP('bed','Bed',2,{hp:200,spawn:45},['bed','#3f6fb6']);
DP('bench1','Workbench level 1',2,{hp:300,station:'b1'},['bench','#9a6a3c',1]);DP('bench2','Workbench level 2',2,{hp:600,mat:3,station:'b2'},['bench','#7d848c',2]);
DP('bench3','Workbench level 3',2,{hp:900,mat:3,station:'b3'},['bench','#3d6fa5',3]);DP('tc','Tool cupboard',1,{hp:300},['tc','#6d4a2c']);
DP('turret','Auto turret',2,{hp:700,mat:3,slots:6,turret:1},['turret','#5b636b']);DP('strap','Shotgun trap',3,{hp:300,mat:3,slots:3,strap:1},['trap','#6b4a2e']);
DP('mine','Landmine',5,{hp:50,solid:0,mine:1},['mine','#5c6b4a']);DP('planter','Planter box',5,{hp:200,solid:0,planter:1},['planter','#8a5c31']);
DP('lantern','Lantern',5,{hp:80,light:210},['lantern','#f2b134']);DP('wbarrel','Water barrel',3,{hp:200,drink:1,station:'wsrc'},['drum','#3d6fa5']);
DP('table','Table',5,{hp:120},['table','#a8743f']);DP('chair','Chair',5,{hp:80,solid:0},['chair','#a8743f']);DP('rug','Rug',10,{hp:60,solid:0},['rug','#b03a48']);
DP('banner','Banner',5,{hp:80,solid:0},['banner','#3d6fa5']);
DP('flame','Flame turret',2,{hp:600,mat:3,slots:4,flame:1},['flamet','#c94b3c']);DP('sam','SAM site',2,{hp:900,mat:3,slots:6,sam:1},['sam','#5c6b4a']);DP('beartrap','Bear trap',5,{hp:60,solid:0,mine:1,bear:1},['beartrap','#7d848c']);
DP('altar','Void altar',2,{hp:1500,mat:5,light:240,station:'altar'},['altar','#6a3fb0']);DP('egg','Dragon egg',1,{hp:2000,mat:5,light:200},['egg','#2a1f36']);DP('vlantern','Void lantern',5,{hp:120,light:280},['lantern','#b388ff']);
const PIECES=[['p_wall','Wall',1,1],['p_door','Doorway',0,.85],['p_window','Window',1,.85],['p_low','Low wall',1,.6],['p_floor','Floor',0,.8]];
const TIERS=[['Twig',{wood:10},50,'#c9a96e'],['Wood',{wood:100},300,'#b07a45'],['Stone',{stone:150},700,'#9aa0a6'],['Metal',{metal:150},1400,'#8d969f'],['Armored',{hqm:15},2800,'#5b636b']];
for(const[id,n,sol,f]of PIECES)D(id,n,'piece',1,['wall','#c9a96e','plank'],{hp:Math.round(50*f),mat:0,solid:sol,shoot:id==='p_window'||id==='p_low',pf:f});
const VH=(id,n,ic)=>D(id,n,'veh',1,ic);
VH('raft','Raft',['raft','#b07a45']);VH('boat','Motor boat',['boat','#e8e8e8']);VH('bike','Dirt bike',['bike','#e85d4a']);VH('buggy','Buggy',['buggy','#f2b134']);
VH('copter','Minicopter',['copter','#4fb3ff']);VH('lboat','Lava boat',['boat','#3a2550']);

const VEH={raft:{spd:150,acc:240,r:22,on:'water',hp:300},boat:{spd:340,acc:320,r:26,on:'water',hp:500,fuel:1},bike:{spd:390,acc:460,r:18,on:'land',hp:400,fuel:1,ram:1},
  buggy:{spd:340,acc:380,r:26,on:'land',hp:900,fuel:1,ram:1},copter:{spd:470,acc:320,r:28,on:'air',hp:600,fuel:1},lboat:{spd:270,acc:280,r:24,on:'lava',hp:700}};
const CROPS={corn:{n:'Corn',grow:420,give:[['corn',4],['seed_corn',1]]},pumpkin:{n:'Pumpkin',grow:540,give:[['pumpkin',2],['seed_pumpkin',1]]},
  berries:{n:'Berries',grow:300,give:[['berries',8],['seed_berry',1]]},cloth:{n:'Cotton',grow:360,give:[['cloth',20],['seed_cotton',1]]},emberfruit:{n:'Ember fruit',grow:600,give:[['emberfruit',3],['seed_ember',1]]}};

const RECIPES=[
  ['shovel',1,{wood:80,stone:40},3],['hatchet',1,{wood:40,stone:20},2],['pick',1,{wood:40,stone:25},2],['torch',1,{wood:15,cloth:2},1],['spear',1,{wood:60},2],['sspear',1,{wood:60,stone:30},2],
  ['club',1,{wood:20,bone:15},2],['bow',1,{wood:80,cloth:10},3],['arrow',4,{wood:10,stone:4},1],['farrow',2,{arrow:2,fat:2},1],['bandage',1,{cloth:4},1],
  ['rod',1,{wood:40,cloth:10},2],['rope',1,{cloth:15},1],['tarp',1,{cloth:50},2],['sewkit',1,{cloth:10,rope:2},1],
  ['hood',1,{cloth:10},1],['shirt',1,{cloth:20},1],['pants',1,{cloth:15},1],['hidevest',1,{leather:10},2],['hidepants',1,{leather:8},2],['bonehelm',1,{bone:20,cloth:5},2],
  ['fire',1,{wood:40},1],['wall',1,{wood:60},1],['door',1,{wood:80},2],['floor',1,{wood:30},1],['fence',1,{wood:40},1],['spikes',1,{wood:100},2],
  ['box',1,{wood:80},2],['bag',1,{cloth:15},2],['tc',1,{wood:150},3],['furn',1,{stone:100,wood:30},3],['bench1',1,{wood:150,scrap:20},3],
  ['planter',1,{wood:60,stone:40},2],['table',1,{wood:60},1],['chair',1,{wood:40},1],['rug',1,{cloth:20},1],['banner',1,{cloth:30,wood:20},1],
  ['charcoal',2,{wood:4},.5,'heat'],['cooked',1,{meat:1},1,'heat'],['cfish',1,{fish:1},1,'heat'],['stew',1,{cooked:1,mushroom:2,corn:1},2,'heat'],
  ['pie',1,{pumpkin:1,berries:4},2,'heat'],['fuel',2,{fat:3,cloth:1},1,'heat'],['firepot',1,{petals:6,water:1},2,'heat'],['water',1,{},.5,'wsrc'],
  ['metal',5,{ore:5,wood:2},1.5,'furn'],['sulfur',5,{sulfur_ore:5,wood:2},1.5,'furn'],['hqm',1,{hqo:2,wood:4},2,'furn'],['fuel',4,{crude:1},1,'furn'],
  ['gunpowder',2,{charcoal:3,sulfur:2},1,'b1'],['mhatchet',1,{metal:75,wood:50},3,'b1'],['mpick',1,{metal:100,wood:50},3,'b1'],['machete',1,{metal:60,wood:20},2,'b1'],
  ['sword',1,{metal:80,wood:20},3,'b1'],['xbow',1,{wood:150,metal:50,rope:2},3,'b1'],['pipe',1,{metal:80,pipes:1,wood:30},3,'b1'],['revolver',1,{metal:125,pipes:1,springs:1},3,'b1'],
  ['pammo',5,{metal:10,gunpowder:5},1,'b1'],['shells',4,{metal:6,gunpowder:8},1,'b1'],['db',1,{metal:175,pipes:2,wood:50},3,'b1'],['grenade',1,{metal:20,gunpowder:20},2,'b1'],
  ['molotov',1,{fuel:10,cloth:5},1,'b1'],['satchel',1,{grenade:4,rope:1,cloth:10},3,'b1'],['canhelm',1,{metal:40,cloth:5},2,'b1'],['woodplate',1,{wood:300,rope:2},3,'b1'],
  ['kilt',1,{metal:60,cloth:10},2,'b1'],['signvest',1,{metal:120,sewkit:1},3,'b1'],['swall',1,{stone:150},2,'b1'],['sfloor',1,{stone:80},1,'b1'],['mdoor',1,{metal:150},2,'b1'],
  ['lbox',1,{wood:250,metal:50},3,'b1'],['bed',1,{cloth:40,metal:20,sewkit:1},3,'b1'],['raft',1,{wood:200,rope:3},4,'b1'],['syringe',1,{cloth:15,metal:10},2,'b1'],
  ['lantern',1,{metal:20,cloth:5},1,'b1'],['wbarrel',1,{wood:120,metal:20},2,'b1'],['bench2',1,{metal:500,scrap:200,hqm:10},5,'b1'],
  ['mwall',1,{metal:200},3,'b2'],['mace',1,{metal:150,wood:50},3,'b2'],['longsword',1,{metal:180,hqm:3},3,'b2'],['saxe',1,{metal:150,hqm:2},3,'b2'],
  ['jackhammer',1,{metal:250,gears:3,springs:2},4,'b2'],['chainsaw',1,{metal:250,gears:4,fuel:20},4,'b2'],['cbow',1,{wood:200,metal:120,rope:2,springs:1},3,'b2'],
  ['sap',1,{metal:150,springs:2,pipes:1},3,'b2'],['shotgun',1,{metal:200,pipes:2,springs:1,wood:75},4,'b2'],['smg',1,{smgbody:1,metal:200,springs:2},4,'b2'],
  ['rammo',5,{metal:10,gunpowder:7},1,'b2'],['lfurn',1,{stone:500,wood:400,metal:100},5,'b2'],['strap',1,{wood:150,metal:100,gears:1},3,'b2'],
  ['mine',1,{gunpowder:30,metal:50},2,'b2'],['facemask',1,{hqm:10,metal:50},3,'b2'],['metalplate',1,{hqm:15,metal:150},4,'b2'],['heavylegs',1,{metal:200,hqm:5},3,'b2'],
  ['medkit',1,{syringe:2,cloth:10},2,'b2'],['energy',1,{sulfur:10,berries:10},1,'b2'],['boat',1,{metal:300,wood:300,gears:2,tarp:2},6,'b2'],
  ['bike',1,{metal:400,gears:4,pipes:3,hqm:5},6,'b2'],['bench3',1,{metal:1000,hqm:100,scrap:500},8,'b2'],['forge',1,{basalt:300,magmawood:200,metal:200},6,'b2'],
  ['awall',1,{hqm:25,metal:300},4,'b3'],['adoor',1,{hqm:20,metal:200,gears:5},4,'b3'],['ar',1,{riflebody:1,hqm:20,springs:4},5,'b3'],['bolt',1,{riflebody:1,hqm:15,springs:2},5,'b3'],
  ['lmg',1,{riflebody:1,hqm:40,gears:5},6,'b3'],['launcher',1,{metal:400,pipes:4,hqm:10},6,'b3'],['rocket',1,{pipes:2,gunpowder:150,metal:100},4,'b3'],
  ['hvrocket',1,{pipes:1,gunpowder:100},3,'b3'],['c4',1,{gunpowder:300,techtrash:2,cloth:10},6,'b3'],['turret',1,{hqm:10,techtrash:4,gears:3},6,'b3'],
  ['buggy',1,{metal:800,hqm:30,gears:8,pipes:6},8,'b3'],['copter',1,{metal:1000,hqm:60,gears:10,techtrash:6,tarp:4},10,'b3'],
  ['ember',2,{ember_ore:4,magmawood:2},1.5,'forge'],['obaxe',1,{obsidian:120,magmawood:40,ember:10},4,'forge'],['obpick',1,{obsidian:140,magmawood:40,ember:10},4,'forge'],
  ['emberblade',1,{ember:40,obsidian:30,soul:2},5,'forge'],['glaive',1,{obsidian:200,ember:30,soul:4},5,'forge'],['flamebow',1,{magmawood:150,ember:20,petals:10},4,'forge'],
  ['magma',1,{ember:80,core:1,pipes:3},6,'forge'],['ecell',4,{sulcrystal:6,ember:2},1,'forge'],['inferno',1,{ember:120,core:2,riflebody:1},7,'forge'],
  ['eround',5,{ember:3,gunpowder:8},1,'forge'],['emberbomb',1,{core:1,sulcrystal:20,gunpowder:50},4,'forge'],['obhelm',1,{obsidian:80,ember:10},3,'forge'],
  ['obplate',1,{obsidian:150,ember:20},4,'forge'],['obgreaves',1,{obsidian:100,ember:10},3,'forge'],['embercloak',1,{petals:30,cloth:40,soul:3},4,'forge'],
  ['embercrown',1,{ember:30,soul:2,petals:10},4,'forge'],['owall',1,{obsidian:120,basalt:60},4,'forge'],['odoor',1,{obsidian:150,ember:15},4,'forge'],
  ['lboat',1,{obsidian:300,magmawood:200,ember:40},8,'forge'],
  ['hammer',1,{wood:100},1],['plan',1,{wood:20},1],['sandbag',1,{cloth:15,stone:40},2,'b1'],['beartrap',1,{metal:120},2,'b1'],['gdoor',1,{metal:300,gears:2},4,'b2'],
  ['flame',1,{metal:300,fuel:40,gears:2},5,'b2'],['sam',1,{hqm:40,techtrash:6,pipes:4},7,'b3'],['bridge',4,{voidstone:40},1],
  ['ekey',1,{core:3,soul:12,ember:60},8,'forge'],['altar',1,{voidshard:40,obsidian:200,ember:20},6,'forge'],
  ['voidbar',2,{voidshard:6,obsidian:4},1.5,'altar'],['vaxe',1,{voidbar:30,magmawood:40},4,'altar'],['vpick',1,{voidbar:35,magmawood:40},4,'altar'],
  ['vblade',1,{voidbar:50,scale:2},5,'altar'],['vbow',1,{voidbar:40,scale:1,rope:4},5,'altar'],['rift',1,{voidbar:90,core:2,scale:2},7,'altar'],['vcell',2,{voidshard:10,gunpowder:40},2,'altar'],
  ['vhelm',1,{voidbar:40},4,'altar'],['vplate',1,{voidbar:70},5,'altar'],['vlegs',1,{voidbar:50},4,'altar'],['dhelm',1,{scale:6,voidbar:30},6,'altar'],['dplate',1,{scale:10,voidbar:50},7,'altar'],['dlegs',1,{scale:8,voidbar:40},6,'altar'],
  ['wings',1,{scale:4,voidbar:40,cloth:60},8,'altar'],['rhelm',1,{rscale:6,voidbar:30},10,'altar'],['rplate',1,{rscale:10,voidbar:50},12,'altar'],['rlegs',1,{rscale:8,voidbar:40},10,'altar'],['prism',1,{rscale:8,scale:6,voidbar:40},12,'altar'],['pwall',1,{voidstone:200,voidbar:5},3,'altar'],['pearl',2,{voidshard:8,chorus:2},2,'altar'],['vlantern',1,{voidshard:10,metal:20},2,'altar']
];

const NODES={
  1:{n:'Oak',cls:0,r:20,amt:150,give:[['wood',1]],extra:[['apple',.05,1]],resp:420,tree:1},
  2:{n:'Stone',cls:1,r:22,amt:120,give:[['stone',1]],resp:360},
  3:{n:'Metal ore',cls:1,r:22,amt:90,give:[['ore',1]],extra:[['stone',.5,4]],resp:420},
  4:{n:'Cotton',cls:2,r:0,give:[['cloth',6,10]],extra:[['seed_cotton',.15,1]],resp:240},
  5:{n:'Berry bush',cls:2,r:0,give:[['berries',3,6]],extra:[['seed_berry',.15,1]],resp:240},
  6:{n:'Pine',cls:0,r:18,amt:140,give:[['wood',1]],resp:420,tree:1},
  7:{n:'Cactus',cls:0,r:14,amt:60,give:[['wood',.5]],extra:[['cactusflesh',.3,1]],resp:300},
  8:{n:'Sulfur ore',cls:1,r:22,amt:90,give:[['sulfur_ore',1]],resp:420},
  9:{n:'Crystal ore',cls:1,r:22,amt:50,give:[['hqo',1]],resp:600},
  10:{n:'Mushrooms',cls:2,r:0,give:[['mushroom',2,3]],resp:240},
  11:{n:'Wild crops',cls:2,r:0,give:[['corn',2,4]],extra:[['seed_corn',.5,1],['pumpkin',.3,1],['seed_pumpkin',.3,1]],resp:300},
  12:{n:'Palm',cls:0,r:16,amt:120,give:[['wood',1]],extra:[['coconut',.1,1]],resp:420,tree:1},
  20:{n:'Magma tree',cls:0,r:20,amt:140,give:[['magmawood',1]],resp:420,tree:1},
  21:{n:'Basalt',cls:1,r:22,amt:120,give:[['stone',.6],['basalt',.4]],resp:360},
  22:{n:'Ember ore',cls:1,r:22,amt:80,give:[['ember_ore',1]],resp:480},
  23:{n:'Sulfur crystal',cls:1,r:20,amt:70,give:[['sulcrystal',.5],['sulfur_ore',.5]],resp:420},
  24:{n:'Obsidian',cls:1,r:22,amt:90,give:[['obsidian',1]],resp:480},
  25:{n:'Fire flower',cls:2,r:0,give:[['petals',2,4]],extra:[['seed_ember',.12,1]],resp:300},
  26:{n:'Ghostcap',cls:2,r:0,give:[['ghostcap',2,3]],resp:240},
  27:{n:'Bone pile',cls:2,r:0,give:[['bone',6,10]],extra:[['scrap',.4,5]],resp:300},
  50:{n:'Void ore',cls:1,r:22,amt:70,give:[['voidshard',1]],extra:[['voidstone',.5,4]],resp:540},
  51:{n:'End stone',cls:1,r:22,amt:120,give:[['voidstone',1]],resp:360},
  52:{n:'Chorus plant',cls:2,r:0,give:[['chorus',2,4]],extra:[['voidstone',.3,6]],resp:300},
  53:{n:'Void crystal',cls:1,r:20,amt:60,give:[['voidshard',.7],['voidstone',.3]],resp:540}
};

const MOBS={
  1:{n:'Chicken',hp:25,r:11,spd:120,beh:'flee',an:1,drop:'chicken'},2:{n:'Boar',hp:90,r:17,spd:165,dmg:9,beh:'neutral',an:1,drop:'boar'},
  3:{n:'Wolf',hp:75,r:16,spd:205,dmg:11,beh:'hunt',aggro:300,an:1,drop:'wolf'},4:{n:'Deer',hp:70,r:16,spd:235,beh:'flee',an:1,drop:'deer'},
  5:{n:'Bear',hp:260,r:24,spd:190,dmg:24,beh:'neutral',an:1,drop:'bear'},
  10:{n:'Zombie',hp:85,r:15,spd:150,dmg:12,beh:'melee',aggro:420,leash:900,drop:'zombie',hum:1},
  11:{n:'Outsider',hp:110,r:15,spd:175,dmg:14,beh:'archer',aggro:540,range:440,proj:'arrow',pdmg:18,cd:1.6,leash:700,drop:'outsider',hum:1},
  12:{n:'Sniper',hp:130,r:15,beh:'sniper',aggro:1100,range:1100,proj:'snipe',pdmg:38,cd:3.2,charge:.9,elev:1,stat:1,drop:'sniper',hum:1},
  13:{n:'Soldier',hp:160,r:15,spd:170,beh:'gunner',aggro:680,range:600,proj:'bullet',pdmg:8,cd:.14,burst:5,rest:1.6,leash:500,armor:.2,drop:'soldier',hum:1},
  14:{n:'Heavy',hp:340,r:18,spd:120,beh:'gunner',aggro:700,range:640,proj:'bullet',pdmg:9,cd:.1,burst:10,rest:2.2,leash:400,armor:.35,drop:'heavy',hum:1},
  15:{n:'Auto turret',hp:500,r:20,beh:'turret',aggro:700,range:700,proj:'mrocket',pdmg:42,cd:3.2,stat:1,armor:.3,drop:'turret'},
  16:{n:'Trader',hp:1e9,r:15,beh:'none',stat:1,hum:1},
  20:{n:'Imp',hp:70,r:13,spd:230,beh:'archer',aggro:520,range:380,proj:'fireball',pdmg:16,cd:1.3,leash:700,drop:'imp'},
  21:{n:'Ash wraith',hp:130,r:16,spd:200,dmg:18,beh:'melee',aggro:500,leash:900,fly:1,drop:'wraith'},
  22:{n:'Magma golem',hp:1400,r:34,spd:95,dmg:45,beh:'melee',aggro:520,leash:500,armor:.3,drop:'golem'},
  23:{n:'Lava crawler',hp:95,r:16,spd:170,dmg:14,beh:'melee',aggro:350,leash:700,drop:'crawler'},
  24:{n:'Ember hound',hp:90,r:16,spd:240,dmg:13,beh:'hunt',aggro:420,an:1,drop:'hound'},
  25:{n:'Warlock',hp:150,r:15,beh:'sniper',aggro:950,range:950,proj:'fireball',pdmg:30,cd:2.4,charge:.7,elev:1,stat:1,drop:'warlock',hum:1},
  30:{n:'Void Dragon',hp:9000,r:58,spd:330,dmg:45,beh:'dragon',aggro:2200,proj:'vbreath',pdmg:26,fly:1,ghost:1,armor:.2,drop:'dragon',boss:1},
  31:{n:'Void crystal',hp:240,r:18,beh:'crystal',stat:1,drop:'crystal'},
  32:{n:'Void walker',hp:230,r:16,spd:250,dmg:28,beh:'melee',aggro:480,leash:900,blink:1,drop:'walker',hum:1},
  33:{n:'Watcher',hp:200,r:18,beh:'turret',aggro:640,range:640,proj:'orb',pdmg:22,cd:1.8,stat:1,drop:'watcher'},
  34:{n:'Sentinel',hp:700,r:18,spd:150,beh:'gunner',aggro:700,range:620,proj:'vbolt',pdmg:18,cd:.25,burst:4,rest:1.5,leash:500,armor:.4,drop:'sentinel',hum:1},
  35:{n:'Phantom',hp:140,r:16,spd:310,dmg:18,beh:'melee',aggro:640,leash:1400,fly:1,drop:'phantom'},
  40:{n:'Fortress Warden',hp:6000,r:30,spd:120,dmg:55,beh:'boss',aggro:900,range:800,proj:'fireball',pdmg:30,cd:2.2,slam:1,armor:.35,drop:'warden',hum:1,boss:1},
  41:{n:'Inferno guard',hp:340,r:16,spd:150,beh:'gunner',aggro:700,range:620,proj:'fireball',pdmg:15,cd:.22,burst:4,rest:1.4,leash:400,armor:.3,drop:'iguard',hum:1},
  42:{n:'Magma turret',hp:950,r:20,beh:'turret',aggro:720,range:720,proj:'mrocket',pdmg:50,cd:2.6,stat:1,armor:.35,drop:'turret'},
  36:{n:'Rainbow Dragon',hp:60000,r:84,spd:400,dmg:85,beh:'dragon',aggro:3000,proj:'rbreath',pdmg:32,fly:1,ghost:1,armor:.3,drop:'rainbow',boss:1,cry:37,heal:90,orbit:900,big:1},
  37:{n:'Prism crystal',hp:1400,r:20,beh:'crystal',stat:1,drop:'prism'},
  60:{n:'The Glitch',hp:24000,r:70,spd:260,beh:'glitch',fly:1,ghost:1,armor:0,boss:1,big:1},
  50:{n:'Pirate',hp:1500,r:17,spd:240,dmg:40,beh:'pirate',aggro:950,range:850,proj:'bullet',pdmg:9,cd:.2,armor:.45,drop:'pirate',hum:1},
};
const MOBCH={z:10,o:11,S:12,s:13,h:14,T:15,i:20,R:21,G:22,a:23,W:25,e:24,D:30,K:31,E:32,U:33,M:34,V:35,A:40,N:41,I:42,'6':36,'8':37};
const WALLS='#=wuHFOYq&',SOLIDP='nxjkglvtBC9J~';
const TRADES={
  v1:{n:'Tool stall',list:[['scrap',60,'gcoin',1],['shovel',1,'scrap',30],['rum',1,'scrap',12],['bandage',2,'scrap',8],['hatchet',1,'scrap',25],['pick',1,'scrap',25],['mhatchet',1,'scrap',90],['mpick',1,'scrap',110],['rod',1,'scrap',20],['torch',1,'scrap',4],['bench1',1,'scrap',60],['tc',1,'scrap',40]]},
  v2:{n:'Gun stall',list:[['arrow',12,'scrap',10],['pammo',10,'scrap',20],['shells',8,'scrap',24],['rammo',10,'scrap',40],['revolver',1,'scrap',150],['db',1,'scrap',220],['syringe',1,'scrap',20],['medkit',1,'scrap',70],['grenade',2,'scrap',60]]},
  v3:{n:'Farm and build',list:[['seed_corn',2,'scrap',10],['seed_pumpkin',2,'scrap',12],['seed_berry',2,'scrap',8],['seed_cotton',2,'scrap',8],['planter',1,'scrap',20],['water',2,'scrap',6],['beans',1,'scrap',12],['metal',100,'scrap',40],['stone',300,'scrap',20],['wood',400,'scrap',20]]},
  v4:{n:'Garage',list:[['fuel',20,'scrap',30],['raft',1,'scrap',80],['boat',1,'scrap',400],['bike',1,'scrap',600],['gears',1,'scrap',30],['pipes',1,'scrap',30],['springs',1,'scrap',35],['rope',2,'scrap',10],['tarp',1,'scrap',20]]},
  t:{n:'Recycler',list:[['scrap',12,'gears',1],['scrap',10,'pipes',1],['scrap',10,'springs',1],['scrap',6,'rope',1],['scrap',20,'techtrash',1],['scrap',25,'riflebody',1],['scrap',15,'smgbody',1],['scrap',4,'sewkit',1],['scrap',5,'tarp',1],['scrap',10,'metal',100]]}
};

function prefabCamp(){return["   n   "," ,,,,, "," ,c,c, "," q,f,q "," ,o,,, "," ,,,,, ","  x x  "]}
function prefabRuin(){return["wwwwww","w,c,,w","w,,,,w","w,z,zw","w,,,,w","ww,,ww"]}
function prefabWreck(){return[" HHHHHHHH  ","H,c,,z,,,H ","H,,,,,,c,,H","H,,b,,,,,H "," HHHHHHHH  "]}
function prefabGas(){return["#########","#..c..b.#","#...z...#","###.#####",",,,,,,,,,",",kk,,b,z,",",,,,,,,,,"]}
function prefabTower(){return["g,,,,,g",",uuuuu,",",u,r,u,",",u,S,u,",",u,,,u,",",uu,uu,","g,,,,,g"]}
function prefabLab(){return["############","#..c.#..r..#","#....#.....#","#.s.......s#","##.###.....#","#....#..r..#","#.c......b.#","#.s..#..s..#","#....#.....#","####.#######"]}
function prefabOutpost(){return["===============","=.............=","=.1...l...2...=","=.............=","=..q.......q..=","=......f......=","...............","=......t......=","=.3.........4.=","=.............=","=..l.......l..=","=.............=","=======.======="]}
function prefabAshcamp(){return["  y y  "," ,,,,, "," ,c,i, "," ,,f,, "," ,i,c, "," ,,,,, ","   y   "]}
function prefabBonepit(){return[" y,,,,y ","y,,a,,,y",",,,,,,,,",",a,,c,,,",",,,,,a,,",",,y,,,,,","y,,,,,,y"," ,,yy,, "]}
function prefabSpire(){return[",,,,,,,",",OOOOO,",",O,r,O,",",O,W,O,",",O,,,O,",",OO,OO,",",,,,,,,"]}
function prefabPortal(){return["  ,,,,,  "," ,,,,,,, ",",,l,,,l,,",",,,,,,,,,",",,,,Q,,,,",",,,,,,,,,",",,l,,,l,,"," ,,,,,,, ","  ,,,,,  "]}
function grid(w,h,ch){const g=[];for(let y=0;y<h;y++)g.push(new Array(w).fill(ch));return g}
function scatter(g,r,ch,n,ok){const H=g.length,W=g[0].length;let k=0,tries=0;while(k<n&&tries<n*80){tries++;const x=(r()*W)|0,y=(r()*H)|0;if(ok(g[y][x],x,y)){g[y][x]=ch;k++}}}
function prefabScrapyard(r){const W=22,H=18,g=grid(W,H,',');for(let x=0;x<W;x++){g[0][x]='=';g[H-1][x]='='}for(let y=0;y<H;y++){g[y][0]='=';g[y][W-1]='='}
  for(let k=9;k<13;k++){g[0][k]=',';g[H-1][k]=','}for(let k=7;k<11;k++){g[k][0]=',';g[k][W-1]=','}
  const fr=(c,x,y)=>c===','&&x>1&&y>1&&x<W-2&&y<H-2;scatter(g,r,'j',18,fr);scatter(g,r,'k',7,fr);scatter(g,r,'c',8,fr);scatter(g,r,'r',3,fr);scatter(g,r,'z',10,fr);scatter(g,r,'b',6,fr);return g.map(a=>a.join(''))}
function prefabMilitary(r){const W=34,H=34,g=grid(W,H,'.');for(let x=0;x<W;x++){g[0][x]='#';g[H-1][x]='#'}for(let y=0;y<H;y++){g[y][0]='#';g[y][W-1]='#'}
  for(let k=15;k<19;k++){g[0][k]='.';g[H-1][k]='.';g[k][0]='.';g[k][W-1]='.'}
  const room=(x0,y0,w,h,door)=>{for(let x=x0;x<x0+w;x++){g[y0][x]='#';g[y0+h-1][x]='#'}for(let y=y0;y<y0+h;y++){g[y][x0]='#';g[y][x0+w-1]='#'}const[dx,dy]=door;g[dy][dx]='.';g[dy][dx+1]='.'};
  room(3,3,10,7,[7,9]);room(21,3,10,7,[25,9]);room(3,24,10,7,[7,24]);room(21,24,10,7,[25,24]);room(12,12,10,10,[16,12]);
  for(const[x,y]of[[1,1],[W-4,1],[1,H-4],[W-4,H-4]]){for(let i=0;i<3;i++)for(let j=0;j<3;j++)g[y+j][x+i]='u';g[y+1][x+1]='S'}
  g[16][16]='L';g[14][14]='r';g[14][19]='r';
  const fl=(c,x,y)=>c==='.'&&!(x>=12&&x<22&&y>=12&&y<22);scatter(g,r,'g',22,(c,x,y)=>fl(c,x,y)&&(x<3||x>30||y<3||y>30||(x>13&&x<20)||(y>13&&y<20)));
  scatter(g,r,'c',10,fl);scatter(g,r,'r',5,fl);scatter(g,r,'s',31,fl);scatter(g,r,'h',4,(c,x,y)=>c==='.'&&x>12&&x<21&&y>12&&y<21);scatter(g,r,'x',10,fl);return g.map(a=>a.join(''))}
function prefabFortress(r,o){o=Object.assign({C:11,wall:'F',T:'T',s:'s',h:'h',nT:34,ns:44,nh:8,boss:null,secret:1},o||{});const C=o.C,S=4,W=C*S+1,g=grid(W,W,o.wall),vis=new Uint8Array(C*C),cell=(cx,cy)=>{for(let y=0;y<S-1;y++)for(let x=0;x<S-1;x++)g[cy*S+1+y][cx*S+1+x]='.'};
  const c0=(C/2|0)-1,c1=c0+2;for(let cy=c0;cy<=c1;cy++)for(let cx=c0;cx<=c1;cx++)vis[cy*C+cx]=1;for(let y=c0*S+1;y<(c1+1)*S;y++)for(let x=c0*S+1;x<(c1+1)*S;x++)g[y][x]='.';
  const st=[[0,0]];vis[0]=1;cell(0,0);
  while(st.length){const[cx,cy]=st[st.length-1];const nb=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>[cx+dx,cy+dy,dx,dy]).filter(([x,y])=>x>=0&&y>=0&&x<C&&y<C&&!vis[y*C+x]);
    if(!nb.length){st.pop();continue}const[nx,ny,dx,dy]=nb[(r()*nb.length)|0];vis[ny*C+nx]=1;cell(nx,ny);
    if(dx){const wx=dx>0?nx*S:cx*S;for(let y=0;y<S-1;y++)g[cy*S+1+y][wx]='.'}else{const wy=dy>0?ny*S:cy*S;for(let x=0;x<S-1;x++)g[wy][cx*S+1+x]='.'}st.push([nx,ny])}
  for(let i=0;i<C*2.4;i++){const cx=(r()*C)|0,cy=(r()*(C-1))|0;if(cx>=c0-1&&cx<=c1+1&&cy>=c0-1&&cy<=c1+1)continue;if(r()<.5){for(let x=0;x<S-1;x++)g[(cy+1)*S][cx*S+1+x]='.'}else if(cx<C-1){for(let y=0;y<S-1;y++)g[cy*S+1+y][(cx+1)*S]='.'}}
  const mid=(C/2|0);for(let x=0;x<S-1;x++){g[c0*S][mid*S+1+x]='.';g[(c1+1)*S][mid*S+1+x]='.'}
  for(let k=0;k<S-1;k++){g[0][mid*S+1+k]='.';g[W-1][mid*S+1+k]='.';g[mid*S+1+k][0]='.';g[mid*S+1+k][W-1]='.'}
  const c=(W/2)|0;g[c][c]='P';for(const[dx,dy]of[[-4,-4],[4,-4],[-4,4],[4,4]])g[c+dy][c+dx]=o.wall;for(const[dx,dy]of[[-5,-5],[5,-5],[-5,5],[5,5]])g[c+dy][c+dx]=o.T;
  for(const[dx,dy]of[[-2,-5],[2,5],[-5,2],[5,-2]])g[c+dy][c+dx]='L';for(const[dx,dy]of[[0,-3],[0,3],[-3,0],[3,0],[-2,2],[2,-2]])g[c+dy][c+dx]=o.h;if(o.boss)g[c-2][c]=o.boss;
  const dead=[];for(let cy=0;cy<C;cy++)for(let cx=0;cx<C;cx++){if(cx>=c0&&cx<=c1&&cy>=c0&&cy<=c1)continue;const x=cx*S+2,y=cy*S+2;let n=0;if(g[y][x-2]==='.')n++;if(g[y][x+2]==='.')n++;if(g[y-2][x]==='.')n++;if(g[y+2][x]==='.')n++;if(n===1)dead.push([x,y])}
  dead.forEach(([x,y],i)=>{g[y][x]=i%3===1?'r':'L'});
  if(o.secret){const cs=[[0,0],[C-1,0],[0,C-1],[C-1,C-1]][(r()*4)|0];g[cs[1]?(C-1)*S+3:1][cs[0]*S+2]='J'}
  const fl=(ch,x,y)=>ch==='.'&&(Math.abs(x-c)>7||Math.abs(y-c)>7);
  scatter(g,r,o.T,o.nT,fl);scatter(g,r,o.s,o.ns,fl);scatter(g,r,o.h,o.nh,fl);scatter(g,r,'c',10,fl);if(o.extra)for(const[ch,n]of o.extra)scatter(g,r,ch,n,fl);return g.map(a=>a.join(''))}
function prefabEFort(r){return prefabFortress(r,{secret:0,C:13,wall:'F',T:'I',s:'N',h:'G',nT:46,ns:56,nh:4,boss:'A',extra:[['W',10],['i',20],['R',8]]})}
function prefabVillage(r){const W=15,H=13,g=grid(W,H,',');for(let x=0;x<W;x++){if(x<6||x>8){g[0][x]='=';g[H-1][x]='='}}for(let y=0;y<H;y++){if(y<5||y>7){g[y][0]='=';g[y][W-1]='='}}
  g[6][7]='f';const fr=(c,x,y)=>c===','&&x>0&&y>0&&x<W-1&&y<H-1;scatter(g,r,'n',5,fr);scatter(g,r,'q',4,fr);scatter(g,r,'o',7,fr);scatter(g,r,'c',3,fr);scatter(g,r,'r',1,fr);scatter(g,r,'x',3,fr);return g.map(a=>a.join(''))}
function prefabLighthouse(){return[",,,z,,,",",uuuuu,",",u,,,u,",",u,r,u,",",u,l,u,",",uu,uu,",",,,z,,,"]}
function prefabRadio(r){const W=17,g=grid(W,W,'.');for(let i=0;i<W;i++){g[0][i]='=';g[W-1][i]='=';g[i][0]='=';g[i][W-1]='='}for(let k=7;k<10;k++){g[W-1][k]='.';g[0][k]='.'}
  for(let y=5;y<12;y++)for(let x=5;x<12;x++)if(y===5||y===11||x===5||x===11)g[y][x]='u';g[11][8]='.';g[8][8]='L';g[7][7]='S';g[9][9]='S';g[7][9]='r';g[9][7]='r';
  const fl=(c,x,y)=>c==='.'&&(x<5||x>11||y<5||y>11);scatter(g,r,'s',7,fl);scatter(g,r,'x',6,fl);scatter(g,r,'g',8,fl);scatter(g,r,'c',3,fl);return g.map(a=>a.join(''))}
function prefabVoidMain(){const W=35,g=grid(W,W,' '),c=17;for(let y=0;y<W;y++)for(let x=0;x<W;x++){const d=Math.hypot(x-c,y-c);if(d<16.5)g[y][x]=','}
  for(let i=0;i<10;i++){const a=i/10*Math.PI*2,x=Math.round(c+Math.cos(a)*11),y=Math.round(c+Math.sin(a)*11);g[y][x]='C'}g[c][c]='X';g[c-4][c]='D';g[c+14][c]='Q';g[c+12][c-2]='l';g[c+12][c+2]='l';return g.map(a=>a.join(''))}
function prefabVoidCity(r){const W=23,g=grid(W,W,'.');for(let i=0;i<W;i++){g[0][i]='Y';g[W-1][i]='Y';g[i][0]='Y';g[i][W-1]='Y'}for(let k=10;k<13;k++){g[0][k]='.';g[W-1][k]='.';g[k][0]='.';g[k][W-1]='.'}
  const room=(x0,y0,w,h)=>{for(let x=x0;x<x0+w;x++){g[y0][x]='Y';g[y0+h-1][x]='Y'}for(let y=y0;y<y0+h;y++){g[y][x0]='Y';g[y][x0+w-1]='Y'}g[y0+h-1][x0+(w>>1)]='.'};
  room(3,3,7,7);room(13,3,7,7);room(8,13,7,7);g[16][11]='L';g[6][6]='r';g[6][16]='r';
  const fl=(c,x,y)=>c==='.';scatter(g,r,'U',6,fl);scatter(g,r,'M',3,fl);scatter(g,r,'E',5,fl);scatter(g,r,'c',4,fl);scatter(g,r,'l',4,fl);return g.map(a=>a.join(''))}
function prefabSecret(){const W=58,g=grid(W,W,'.'),c=W>>1;for(let i=0;i<W;i++){g[0][i]='q';g[W-1][i]='q';g[i][0]='q';g[i][W-1]='q'}
  for(let i=0;i<8;i++){const a=i/8*Math.PI*2+Math.PI/8,x=Math.round(c+Math.cos(a)*18),y=Math.round(c+Math.sin(a)*18);g[y][x]='9'}
  for(const[x,y]of[[4,4],[W-5,4],[4,W-5],[W-5,W-5],[c-10,3],[c+10,3],[c-10,W-4],[c+10,W-4]])g[y][x]='l';g[c][c]='6';g[W-4][c]='Q';return g.map(a=>a.join(''))}
function prefabWDoor(){return[",,,,,,,",",,,,,,,",",,,,,,,",",,,~,,,",",,,,,,,",",,,,,,,",",,,,,,,"]}
function prefabStatic(){const W=60,g=grid(W,W,'.'),c=W>>1;for(let i=0;i<W;i++){g[0][i]='&';g[W-1][i]='&';g[i][0]='&';g[i][W-1]='&'}for(const[x,y]of[[12,12],[W-13,12],[12,W-13],[W-13,W-13]])for(let k=0;k<2;k++)for(let j=0;j<2;j++)g[y+k][x+j]='&';g[c+11][c]='@';return g.map(a=>a.join(''))}
function prefabGateway(){return[",,,,,",",,,,,",",,Z,,",",,,,,",",,,,,"]}
function prefabTemple(r){const W=25,g=grid(W,W,'.');for(let i=0;i<W;i++){g[0][i]='O';g[W-1][i]='O';g[i][0]='O';g[i][W-1]='O'}for(let k=11;k<14;k++){g[0][k]='.';g[W-1][k]='.';g[k][0]='.';g[k][W-1]='.'}
  for(let i=6;i<19;i++){g[6][i]='O';g[18][i]='O';g[i][6]='O';g[i][18]='O'}g[6][12]='.';g[18][12]='.';g[12][6]='.';g[12][18]='.';
  g[12][12]='G';g[10][12]='L';for(const[x,y]of[[8,8],[16,8],[8,16],[16,16]])g[y][x]='r';
  const fl=(c,x,y)=>c==='.'&&(x<6||x>18||y<6||y>18);scatter(g,r,'i',8,fl);scatter(g,r,'R',4,fl);scatter(g,r,'c',6,fl);scatter(g,r,'f',6,fl);return g.map(a=>a.join(''))}

const MONS={
  fortress:{n:'The Fortress',f:prefabFortress,dim:0,count:0,tier:4,center:1,lock:1},
  outpost:{n:'Outpost',f:prefabOutpost,dim:0,count:1,one:1,tier:3,safe:1,near:.2},
  military:{n:'Military base',f:prefabMilitary,dim:0,count:2,tier:3},
  radio:{n:'Radio tower',f:prefabRadio,dim:0,count:2,tier:2},
  scrapyard:{n:'Scrapyard',f:prefabScrapyard,dim:0,count:3,tier:2},
  lab:{n:'Research lab',f:prefabLab,dim:0,count:3,tier:2},
  village:{n:'Bandit village',f:prefabVillage,dim:0,count:3,tier:2},
  tower:{n:'Watch tower',f:prefabTower,dim:0,count:6,tier:2},
  gas:{n:'Gas station',f:prefabGas,dim:0,count:4,tier:1},
  lighthouse:{n:'Lighthouse',f:prefabLighthouse,dim:0,count:3,tier:1,beach:1},
  wreck:{n:'Shipwreck',f:prefabWreck,dim:0,count:4,tier:1,beach:1},
  ruin:{n:'Abandoned base',f:prefabRuin,dim:0,count:8,tier:1},
  camp:{n:'Camp',f:prefabCamp,dim:0,count:12,tier:1},
  efort:{n:'Ember Fortress',f:prefabEFort,dim:1,count:0,tier:5,center:1,lock:1},
  portal:{n:'Return portal',f:prefabPortal,dim:1,count:1,single:1,tier:3,safe:1,near:.3},
  temple:{n:'Ember temple',f:prefabTemple,dim:1,count:2,tier:3},
  spire:{n:'Obsidian spire',f:prefabSpire,dim:1,count:4,tier:2},
  bonepit:{n:'Bone pit',f:prefabBonepit,dim:1,count:5,tier:1},
  ashcamp:{n:'Ash camp',f:prefabAshcamp,dim:1,count:8,tier:1},
  voidmain:{n:'Dragon island',f:prefabVoidMain,dim:2,count:0,tier:5,center:1,lock:1},
  voidcity:{n:'Void city',f:prefabVoidCity,dim:2,count:8,tier:3,force:1,far:.3},
  gateway:{n:'Gateway',f:prefabGateway,dim:2,count:10,tier:1,force:1,far:.24},
  secret:{n:'The White Room',f:prefabSecret,dim:3,count:0,tier:6,center:1},
  wdoor:{n:'White door',f:prefabWDoor,dim:0,count:1,single:1,tier:3},
  static:{n:'The Static',f:prefabStatic,dim:4,count:0,tier:6,center:1}
};
const SIZES={small:256,medium:512,large:896,huge:1280};

function World(seed,dim,N){
  dim=dim|0;N=N||320;const s=(seed+(dim?7777:0))|0,r=rng(s^0x5bd1e995);
  const tiles=new Uint8Array(N*N),nodes=new Array(N*N).fill(null),mask=new Uint8Array(N*N),walls=new Map(),props=new Map(),mons=[];
  const sc=N/128*26,isl=[];for(let i=0;i<(dim?4:9);i++){const a=r()*Math.PI*2,d=(dim?.25:.4)+r()*.08;isl.push([N/2+Math.cos(a)*N*d,N/2+Math.sin(a)*N*d,N*(.035+r()*.035)])}
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const dx=(x-N/2)/(N/2),dy=(y-N/2)/(N/2),d=Math.sqrt(dx*dx+dy*dy);
    let e=fbm(x/sc,y/sc,s)*1.05+.38-d*d*(dim?.85:1.05)-Math.max(0,d-.72)*2.4;
    for(const[ix,iy,ir]of isl){const q=Math.hypot(x-ix,y-iy)/ir;if(q<1.4)e=Math.max(e,.6*(1-q*q/1.96)+fbm(x/8,y/8,s+5)*.12)}
    const m=fbm(x/(sc*.6)+40,y/(sc*.6)+40,s+99),tp=y/N+(fbm(x/(sc*1.4),y/(sc*1.4),s+300)-.5)*.35;let t;
    if(dim>=3){tiles[y*N+x]=0;continue}
    if(dim===2){const q=fbm(x/14,y/14,s+3);t=0;if(d<.07||(d>.24&&d<.96&&q>.6+Math.max(0,.9-d)*.05)){t=5;if(q>.72)t=3;else if(m>.62)t=4;else if(m<.34)t=7;if(d<.07)t=d<.06?5:2}tiles[y*N+x]=t;continue}
    if(e<.3)t=0;else if(e<.36)t=1;else if(e<.42)t=2;
    else if(dim){if(e>.66&&fbm(x/9+7,y/9+7,s+55)>.55)t=3;else if(m>.62)t=4;else if(m<.33)t=7;else if(fbm(x/12,y/12,s+77)>.62)t=6;else t=5;if(e<.5&&fbm(x/7,y/7,s+88)>.7)t=1}
    else{if(e>.7&&fbm(x/9+7,y/9+7,s+55)>.56)t=3;else if(tp<.17)t=6;else if(tp>.66&&m<.6)t=7;else if(m>.56)t=4;else t=5}
    tiles[y*N+x]=t}
  const idx=(x,y)=>y*N+x,inb=(x,y)=>x>=0&&y>=0&&x<N&&y<N;
  const placed=[],sp=Math.min(1,N/800);
  const fits=(rows,ox,oy,def)=>{const h=rows.length,w=rows[0].length;if(ox<3||oy<3||ox+w>N-3||oy+h>N-3)return false;
    const cx=ox+w/2,cy=oy+h/2;if(def.far&&Math.hypot(cx-N/2,cy-N/2)<N*def.far)return false;
    for(const q of placed){const need=(Math.max(w,h)+Math.max(q.w,q.h))/2+(40+(def.tier>=3||q.tier>=3?50:def.tier===2||q.tier===2?10:0))*sp;if(Math.hypot(q.cx-cx,q.cy-cy)<need)return false}
    if(def.force)return true;
    for(let y=-3;y<h+3;y++)for(let x=-3;x<w+3;x++)if(mask[idx(ox+x,oy+y)])return false;
    let sand=0,tot=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(rows[y][x]===' ')continue;const t=tiles[idx(ox+x,oy+y)];tot++;if(def.beach){if(t===0)return false;if(t===2)sand++}else if(t<2)return false}
    return!def.beach||sand>tot*.45};
  const stamp=(type,def,rows,ox,oy)=>{const h=rows.length,w=rows[0].length,m={id:mons.length,type,x:ox,y:oy,w,h,safe:!!def.safe,tier:def.tier,sp:[]};
    for(let y=-1;y<=h;y++)for(let x=-1;x<=w;x++)if(inb(ox+x,oy+y))mask[idx(ox+x,oy+y)]=m.id+1;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const ch=rows[y][x];if(ch===' ')continue;const i=idx(ox+x,oy+y);
      const fl=c=>c==='.'||(c&&'#Fu'.includes(c));const nb=fl((rows[y-1]||'')[x])||fl((rows[y+1]||'')[x])||fl(rows[y][x-1])||fl(rows[y][x+1]);
      if(def.force||dim===2){tiles[i]=ch===','||ch==='C'?(tiles[i]>=2?tiles[i]:5):8}else if(def.center||ch==='.'||'#Fu1234'.includes(ch)||(ch!==','&&!'=wHO'.includes(ch)&&nb))tiles[i]=8;else if(tiles[i]<2)tiles[i]=2;
      if(ch==='.'||ch===',')continue;
      if(ch>='1'&&ch<='4'){props.set(i,'v'+ch);m.sp.push({c:'v'+ch,tx:ox+x,ty:oy+y});continue}
      if(WALLS.includes(ch)){walls.set(i,ch);continue}
      if(MOBCH[ch]){m.sp.push({c:ch,tx:ox+x,ty:oy+y});continue}
      if('crLb'.includes(ch)){m.sp.push({c:ch,tx:ox+x,ty:oy+y});continue}
      props.set(i,ch);if(ch==='C')m.sp.push({c:'K',tx:ox+x,ty:oy+y});if(ch==='9')m.sp.push({c:'8',tx:ox+x,ty:oy+y});if('tPQXZ'.includes(ch))m.sp.push({c:ch,tx:ox+x,ty:oy+y})}
    m.cx=(ox+w/2)*T;m.cy=(oy+h/2)*T;m.lock=!!def.lock;mons.push(m);placed.push({cx:ox+w/2,cy:oy+h/2,w,h,tier:def.tier});return m};
  for(const[type,def]of Object.entries(MONS)){if(def.dim!==dim)continue;
    const n=def.center||def.single?1:def.one?(N>=1000?2:1):Math.max(def.count?1:0,Math.round(def.count*Math.min(1,(N/[1280,768,1024,64,64][dim])**2)));
    for(let k=0;k<n;k++){const rows=def.f(rng(s+k*31+type.length*977));const h=rows.length,w=rows[0].length;
      if(def.center){stamp(type,def,rows,((N-w)/2)|0,((N-h)/2)|0);continue}
      if(def.fail>400)break;let okk=false;for(let tr=0;tr<1500;tr++){let ox,oy;if(def.near){const a=r()*Math.PI*2,d=N*def.near*(.8+r()*.5);ox=(N/2+Math.cos(a)*d-w/2)|0;oy=(N/2+Math.sin(a)*d-h/2)|0}else{ox=(r()*(N-w))|0;oy=(r()*(N-h))|0}
        if(fits(rows,ox,oy,def)){stamp(type,def,rows,ox,oy);okk=true;break}}if(!okk)def.fail=(def.fail||0)+1500}def.fail=0}
  const fort=mons.find(m=>m.type==='fortress'),roads=[];
  if(fort){for(const m of mons){if(m===fort||['camp','ruin','wreck','lighthouse','village'].includes(m.type))continue;
    let x=m.x+m.w/2,y=m.y+m.h/2;const tx=fort.x+fort.w/2,ty=fort.y+fort.h/2;let ang=Math.atan2(ty-y,tx-x),steps=0;
    while(steps++<N*3){if(Math.hypot(tx-x,ty-y)<fort.w/2+1)break;let da=Math.atan2(ty-y,tx-x)-ang;while(da>Math.PI)da-=Math.PI*2;while(da<-Math.PI)da+=Math.PI*2;ang+=da*.25+(hash(steps,m.id,s)-.5)*.5;x+=Math.cos(ang);y+=Math.sin(ang);
      const ix=Math.round(x),iy=Math.round(y);for(const[ox,oy]of[[0,0],[1,0],[0,1],[1,1]]){const X=ix+ox,Y=iy+oy;if(!inb(X,Y))continue;const i=idx(X,Y);if(mask[i]||tiles[i]<2)continue;tiles[i]=9;mask[i]=250}
      if(steps%14===0){const bx=ix+(hash(steps,m.id,s+1)<.5?-2:3),by=iy+(hash(steps,m.id,s+2)<.5?-2:3);if(inb(bx,by)&&tiles[idx(bx,by)]>=2&&!mask[idx(bx,by)]){roads.push([bx,by]);mask[idx(bx,by)]=251}}}}}
  for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){const i=idx(x,y),t=tiles[i];if(t<2||t>=8||mask[i])continue;const q=hash(x,y,s+7);let k=0;
    if(!dim){if(t===4){if(q<.2)k=1;else if(q<.25)k=6;else if(q<.28)k=10;else if(q<.29)k=5;else if(q<.31)k=4}
      else if(t===5){if(q<.03)k=1;else if(q<.06)k=4;else if(q<.072)k=2;else if(q<.087)k=5;else if(q<.091)k=3;else if(q<.095)k=11;else if(q<.1)k=10}
      else if(t===3){if(q<.1)k=2;else if(q<.17)k=3;else if(q<.22)k=8;else if(q<.232)k=9}
      else if(t===6){if(q<.12)k=6;else if(q<.15)k=2;else if(q<.17)k=3;else if(q<.185)k=8}
      else if(t===7){if(q<.04)k=7;else if(q<.055)k=2;else if(q<.075)k=8;else if(q<.085)k=3}
      else if(t===2){if(q<.02&&(tiles[i+1]<2||tiles[i-1]<2||tiles[i+N]<2||tiles[i-N]<2))k=12;else if(q<.028)k=2}}
    else if(dim===2){if(t===5){if(q<.05)k=51;else if(q<.065)k=50;else if(q<.09)k=52}else if(t===4){if(q<.2)k=52}else if(t===3){if(q<.1)k=51;else if(q<.16)k=50}else if(t===7){if(q<.08)k=53}}
    else{if(t===5){if(q<.03)k=20;else if(q<.06)k=25;else if(q<.08)k=26;else if(q<.095)k=21;else if(q<.1)k=27}
      else if(t===4){if(q<.22)k=20;else if(q<.25)k=26}
      else if(t===3){if(q<.1)k=21;else if(q<.16)k=22;else if(q<.21)k=23}
      else if(t===6){if(q<.09)k=24;else if(q<.12)k=22}
      else if(t===7){if(q<.08)k=23;else if(q<.09)k=27}
      else if(t===2){if(q<.01)k=27;else if(q<.02)k=21}}
    if(k){const j=hash(x,y,s+11),ii=hash(x,y,s+13);nodes[i]={id:i,k,x:x*T+T/2+(j-.5)*24,y:y*T+T/2+(ii-.5)*24,r:NODES[k].r,v:hash(x,y,s+17)}}}
  const W={seed,dim,N,tiles,nodes,walls,props,mons,roads,mask,fortOpen:false,
    tile(tx,ty){return tx<0||ty<0||tx>=N||ty>=N?0:tiles[ty*N+tx]},
    land(tx,ty){return W.tile(tx,ty)>=2},
    wall(tx,ty){return walls.get(ty*N+tx)},
    prop(tx,ty){return props.get(ty*N+tx)},
    blocks(tx,ty){const i=ty*N+tx,w=walls.get(i);if(w)return!(w==='F'&&W.fortOpen);const p=props.get(i);return!!p&&SOLIDP.includes(p[0])},
    monAt(tx,ty){if(tx<0||ty<0||tx>=N||ty>=N)return null;const m=mask[ty*N+tx];return m&&m<250?mons[m-1]:null},
    safeAt(x,y){const m=W.monAt(Math.floor(x/T),Math.floor(y/T));return!!(m&&m.safe)},
    spawnPoints(){const out=[];if(dim>=3&&mons[0]){const m=mons[0],c=m.x+(m.w>>1);if(dim===4){for(let y=m.y+(m.h>>1)+6;y<m.y+(m.h>>1)+8;y++)for(let x=c-3;x<=c+3;x++)out.push([x,y]);return out}for(let y=m.y+3;y<m.y+6;y++)for(let x=c-3;x<=c+3;x++)out.push([x,y]);return out}if(dim){const p=mons.find(m=>m.type===(dim===2?'voidmain':'portal'));if(dim===2&&p){const q=p.sp.find(s=>s.c==='Q');for(let y=q.ty-3;y<=q.ty+1;y++)for(let x=q.tx-3;x<=q.tx+3;x++)if(!W.blocks(x,y)&&!props.get(y*N+x)&&tiles[y*N+x]>=2)out.push([x,y]);return out}if(p)for(let y=p.y+1;y<p.y+p.h-1;y++)for(let x=p.x+1;x<p.x+p.w-1;x++)if(!W.blocks(x,y)&&!props.get(y*N+x))out.push([x,y]);return out}
      for(let y=2;y<N-2;y++)for(let x=2;x<N-2;x++){const i=y*N+x;if(tiles[i]===2&&!nodes[i]&&!mask[i]&&(tiles[i+1]<2||tiles[i-1]<2||tiles[i+N]<2||tiles[i-N]<2))out.push([x,y])}return out}};
  return W}

function resolve(x,y,r,solid,node,N){
  for(let it=0;it<2;it++){
    const tx0=Math.floor((x-r)/T),tx1=Math.floor((x+r)/T),ty0=Math.floor((y-r)/T),ty1=Math.floor((y+r)/T);
    for(let ty=ty0;ty<=ty1;ty++)for(let tx=tx0;tx<=tx1;tx++){if(!solid(tx,ty))continue;
      const nx=Math.max(tx*T,Math.min(x,tx*T+T)),ny=Math.max(ty*T,Math.min(y,ty*T+T));let ddx=x-nx,ddy=y-ny;const d=Math.hypot(ddx,ddy);
      if(d<r){if(d<.001){const cx=tx*T+T/2,cy=ty*T+T/2;ddx=x-cx;ddy=y-cy;if(Math.abs(ddx)>Math.abs(ddy))x=ddx>0?tx*T+T+r:tx*T-r;else y=ddy>0?ty*T+T+r:ty*T-r}
        else{x=nx+ddx/d*r;y=ny+ddy/d*r}}}
    if(node){const cx=Math.floor(x/T),cy=Math.floor(y/T);
      for(let ty=cy-1;ty<=cy+1;ty++)for(let tx=cx-1;tx<=cx+1;tx++){const n=node(tx,ty);if(!n||!n.r)continue;
        const ddx=x-n.x,ddy=y-n.y,d=Math.hypot(ddx,ddy),m=r+n.r;if(d<m&&d>.001){x=n.x+ddx/d*m;y=n.y+ddy/d*m}}}}
  const L=(N||320)*T;return[Math.max(r,Math.min(L-r,x)),Math.max(r,Math.min(L-r,y))]}
function move(x,y,dx,dy,r,solid,node,N){
  const steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/10));
  for(let i=0;i<steps;i++){[x,y]=resolve(x+dx/steps,y+dy/steps,r,solid,node,N)}return[x,y]}
function vstep(v,def,mx,my,dt,solid,node,N,powered){
  let l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l}if(!powered){mx=0;my=0}
  const tvx=mx*def.spd,tvy=my*def.spd,a=def.acc*dt;let dvx=tvx-v.vx,dvy=tvy-v.vy;const dl=Math.hypot(dvx,dvy);if(dl>a){dvx*=a/dl;dvy*=a/dl}
  v.vx+=dvx;v.vy+=dvy;if(dt<=0)return;const ox=v.x,oy=v.y;[v.x,v.y]=move(v.x,v.y,v.vx*dt,v.vy*dt,def.r,solid,def.on==='air'?null:node,N);
  v.vx=(v.x-ox)/dt;v.vy=(v.y-oy)/dt;if(Math.hypot(v.vx,v.vy)>20)v.ang=Math.atan2(v.vy,v.vx)}
function vehSolid(W,def,base){return(tx,ty)=>{if(tx<0||ty<0||tx>=W.N||ty>=W.N)return true;const t=W.tiles[ty*W.N+tx];
  if(def.on==='air')return false;if(def.on==='land')return t<2||base(tx,ty);if(def.on==='water')return W.dim!==0||t>=2||W.blocks(tx,ty);if(def.on==='lava')return W.dim!==1||t>=2;return true}}
function stationOk(list,k,x,y){const near=s=>Math.hypot(s.tx*T+T/2-x,s.ty*T+T/2-y)<T*3.4;
  const has={heat:['fire','furn','lfurn','forge'],furn:['furn','lfurn'],forge:['forge'],b1:['bench1','bench2','bench3'],b2:['bench2','bench3'],b3:['bench3'],wsrc:['wbarrel']}[k]||[k];
  return list.some(s=>has.includes(s.k)&&near(s))}
function stationName(k){return{altar:'void altar',heat:'campfire or furnace',furn:'furnace',forge:'ember forge',b1:'workbench',b2:'workbench level 2',b3:'workbench level 3',wsrc:'water barrel'}[k]||k}
function dayPhase(ms,day){return((ms/1000)%(day||DAY))/(day||DAY)}
function darkness(ms,day){const p=dayPhase(ms,day);if(p<.6)return 0;if(p<.68)return(p-.6)/.08;if(p<.92)return 1;return 1-(p-.92)/.08}
function gunAmmo(it,count){for(const a of it.ammo||[])if(count(a)>0)return a;return null}

const GOALS=[['Gather 50 wood and 50 stone',10],['Craft a stone hatchet or pickaxe',10],['Place a tool cupboard to claim a base',20],['Craft a workbench',25],['Loot a crate at a camp or ruin',20],['Craft any gun',40],['Destroy an auto turret',60],['Loot an elite crate',80],['Reach the heart of the Fortress',150],['Step through the portal to the Ember',200],['Defeat the Fortress Warden',300],['Enter the Void',400],['Slay the Void Dragon',600]];
const API={GOALS,T,DAY,PIECES,TIERS,ITEMS,RECIPES,NODES,MOBS,MOBCH,VEH,CROPS,MONS,TRADES,SIZES,WALLS,SOLIDP,World,move,resolve,vstep,vehSolid,hash,fbm,rng,stationOk,stationName,dayPhase,darkness,gunAmmo};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else root.WGEN=API;
})(typeof window!=='undefined'?window:globalThis);
