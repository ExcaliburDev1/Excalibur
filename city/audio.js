(function(){
let ac=null,master=null,sfx=null,mus=null,nbuf=null,eng=null,skid=null,siren=null,radio={st:0,next:0,step:0,bar:0,iv:0,on:false,gain:null};
const P=()=>{try{return Object.assign({on:true,s:.8,mon:true,mv:.4},JSON.parse(localStorage.getItem('audio')||'{}'))}catch(e){return{on:true,s:.8,mon:true,mv:.4}}};
const STATIONS=[{n:'Neon FM',sub:'Synthwave',bpm:102},{n:'Palm Beats',sub:'Hip-hop',bpm:88},{n:'Coast Chill',sub:'Lo-fi',bpm:74},{n:'Radio off'}];
const PROG=[[[57,60,64],[53,57,60],[48,52,55],[55,59,62]],[[50,53,57,60],[55,59,62,65],[48,52,55,59],[57,60,64,67]],[[53,57,60,64],[52,55,59,62],[50,53,57,60],[48,52,55,59]]];
const mf=n=>440*Math.pow(2,(n-69)/12);
function init(){if(ac){if(ac.state==='suspended')ac.resume().catch(()=>{});return true}try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return false}
  master=ac.createGain();const comp=ac.createDynamicsCompressor();master.connect(comp);comp.connect(ac.destination);sfx=ac.createGain();sfx.connect(master);mus=ac.createGain();mus.connect(master);vol();
  const n=ac.sampleRate*2;nbuf=ac.createBuffer(1,n,ac.sampleRate);const d=nbuf.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
  eng={o:ac.createOscillator(),o2:ac.createOscillator(),f:ac.createBiquadFilter(),g:ac.createGain()};eng.o.type='sawtooth';eng.o2.type='square';eng.f.type='lowpass';eng.f.frequency.value=600;eng.g.gain.value=0;eng.o.connect(eng.f);const g2=ac.createGain();g2.gain.value=.3;eng.o2.connect(g2);g2.connect(eng.f);eng.f.connect(eng.g);eng.g.connect(sfx);eng.o.start();eng.o2.start();
  skid={s:noise(true),f:ac.createBiquadFilter(),g:ac.createGain()};skid.f.type='bandpass';skid.f.frequency.value=1800;skid.f.Q.value=2;skid.g.gain.value=0;skid.s.connect(skid.f);skid.f.connect(skid.g);skid.g.connect(sfx);skid.s.start();
  siren={o:ac.createOscillator(),l:ac.createOscillator(),lg:ac.createGain(),g:ac.createGain()};siren.o.type='square';siren.o.frequency.value=760;siren.l.type='square';siren.l.frequency.value=1.6;siren.lg.gain.value=170;siren.l.connect(siren.lg);siren.lg.connect(siren.o.frequency);const sf=ac.createBiquadFilter();sf.type='lowpass';sf.frequency.value=1800;siren.o.connect(sf);sf.connect(siren.g);siren.g.gain.value=0;siren.g.connect(sfx);siren.o.start();siren.l.start();
  radio.gain=ac.createGain();radio.gain.gain.value=0;radio.gain.connect(mus);return true}
function vol(){if(!ac)return;const p=P();sfx.gain.value=p.on?(+p.s||0)*.7:0;mus.gain.value=p.mon?(+p.mv||0)*1.1:0}
function noise(loop){const s=ac.createBufferSource();s.buffer=nbuf;s.loop=!!loop;return s}
const ok=()=>ac&&ac.state==='running';
function env(g,t,a,pk,d){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(pk,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)}
function hit(k){if(!ok())return;const t=ac.currentTime;k=Math.min(1.4,k||1);const s=noise(),f=ac.createBiquadFilter(),g=ac.createGain();f.type='lowpass';f.frequency.setValueAtTime(1600,t);f.frequency.exponentialRampToValueAtTime(120,t+.35);s.connect(f);f.connect(g);g.connect(sfx);env(g,t,.005,.7*k,.35);s.start(t);s.stop(t+.5);
  const o=ac.createOscillator(),og=ac.createGain();o.frequency.setValueAtTime(110,t);o.frequency.exponentialRampToValueAtTime(40,t+.2);o.connect(og);og.connect(sfx);env(og,t,.005,.6*k,.22);o.start(t);o.stop(t+.3)}
function punch(){hit(.45)}
function shot(kind){if(!ok())return;const t=ac.currentTime;const s=noise(),f=ac.createBiquadFilter(),g=ac.createGain();f.type='bandpass';f.frequency.value=kind==='shotgun'?900:1500;f.Q.value=.8;s.connect(f);f.connect(g);g.connect(sfx);env(g,t,.002,kind==='shotgun'?.9:.55,kind==='smg'?.08:.18);s.start(t);s.stop(t+.3);
  const o=ac.createOscillator(),og=ac.createGain();o.type='triangle';o.frequency.setValueAtTime(220,t);o.frequency.exponentialRampToValueAtTime(50,t+.12);o.connect(og);og.connect(sfx);env(og,t,.002,.5,.12);o.start(t);o.stop(t+.2)}
function boom(){if(!ok())return;const t=ac.currentTime;const s=noise(),f=ac.createBiquadFilter(),g=ac.createGain();f.type='lowpass';f.frequency.setValueAtTime(3000,t);f.frequency.exponentialRampToValueAtTime(80,t+1.2);s.connect(f);f.connect(g);g.connect(sfx);env(g,t,.01,1,1.3);s.start(t);s.stop(t+1.6);
  const o=ac.createOscillator(),og=ac.createGain();o.frequency.setValueAtTime(90,t);o.frequency.exponentialRampToValueAtTime(25,t+1);o.connect(og);og.connect(sfx);env(og,t,.01,.9,1);o.start(t);o.stop(t+1.2)}
function horn(){if(!ok())return;const t=ac.currentTime;for(const f of[392,494]){const o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.value=f;const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1400;o.connect(lp);lp.connect(g);g.connect(sfx);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.16,t+.02);g.gain.setValueAtTime(.16,t+.32);g.gain.exponentialRampToValueAtTime(.0001,t+.38);o.start(t);o.stop(t+.4)}}
function chime(hi){if(!ok())return;const t=ac.currentTime;[1046,1318,1568].forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=f*(hi?1.5:1);o.connect(g);g.connect(sfx);env(g,t+i*.06,.01,.25,.5);o.start(t+i*.06);o.stop(t+i*.06+.6)})}
function fanfare(){if(!ok())return;const t=ac.currentTime;[[523,0],[659,.12],[784,.24],[1046,.36],[784,.5],[1046,.62]].forEach(([f,d])=>{const o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.value=f;const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2400;o.connect(lp);lp.connect(g);g.connect(sfx);env(g,t+d,.01,.18,d===.62?.9:.18);o.start(t+d);o.stop(t+d+1)})}
function sting(bad){if(!ok())return;const t=ac.currentTime;(bad?[[196,0],[185,.25],[174,.5],[164,.75]]:[[392,0],[523,.15]]).forEach(([f,d])=>{const o=ac.createOscillator(),g=ac.createGain();o.type='sawtooth';o.frequency.value=f;const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;o.connect(lp);lp.connect(g);g.connect(sfx);env(g,t+d,.02,.22,.5);o.start(t+d);o.stop(t+d+.8)})}
function update(o){if(!ok())return;const t=ac.currentTime;
  if(eng){const on=o.inCar&&!o.dead;const sp=Math.abs(o.speed||0);const gear=sp/150,rpm=(gear%1)*.6+.4+Math.min(1,gear/5)*.4;eng.o.frequency.setTargetAtTime(on?38+rpm*70+(o.thr>0?12:0):30,t,.05);eng.o2.frequency.setTargetAtTime(on?(38+rpm*70)*.5:15,t,.05);eng.f.frequency.setTargetAtTime(400+rpm*900+(o.thr>0?500:0),t,.08);eng.g.gain.setTargetAtTime(on?.05+.07*Math.min(1,sp/400)+(o.thr>0?.04:0):0,t,.1)}
  if(skid)skid.g.gain.setTargetAtTime(o.inCar?Math.min(.22,Math.max(0,(o.slip||0)-80)/900):0,t,.05);
  if(siren)siren.g.gain.setTargetAtTime(o.siren?Math.min(.09,o.siren*.09):0,t,.15);
  if(radio.gain)radio.gain.gain.setTargetAtTime(o.inCar&&radio.st<3?.85:0,t,.4)}
function vNote(dest,type,f,t,d,pk,cut){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;let n=o;if(cut){const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=cut;o.connect(lp);n=lp}n.connect(g);g.connect(dest);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(pk,t+Math.min(.04,d/4));g.gain.exponentialRampToValueAtTime(.0001,t+d);o.start(t);o.stop(t+d+.05)}
function drum(dest,k,t){if(k==='k'){const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(42,t+.14);o.connect(g);g.connect(dest);env(g,t,.003,.75,.22);o.start(t);o.stop(t+.3)}
  else{const s=noise(),f=ac.createBiquadFilter(),g=ac.createGain();f.type=k==='h'?'highpass':'bandpass';f.frequency.value=k==='h'?7000:1800;s.connect(f);f.connect(g);g.connect(dest);env(g,t,.002,k==='h'?.12:.4,k==='h'?.04:.16);s.start(t);s.stop(t+.25)}}
function tick(){if(!ok()||radio.st>=3)return;const S=STATIONS[radio.st],spb=60/S.bpm/4,pr=PROG[radio.st],dest=radio.gain;
  while(radio.next<ac.currentTime+.2){const t=radio.next,st=radio.step%16,ch=pr[radio.bar%4],root=ch[0];
    if(radio.st===0){if(st%4===0)drum(dest,'k',t);if(st===4||st===12)drum(dest,'s',t);if(st%2===1)drum(dest,'h',t);vNote(dest,'sawtooth',mf(root-24+(st%2?12:0)),t,spb*.9,.11,700);
      if(st===0)for(const n of ch)vNote(dest,'sawtooth',mf(n),t,spb*15,.035,1400);if(st%2===0&&Math.random()<.45){const sc=[0,3,5,7,10,12],n=root+12+sc[(Math.random()*sc.length)|0];vNote(dest,'square',mf(n),t,spb*1.8,.04,2600)}}
    else if(radio.st===1){if(st===0||st===7||st===10)drum(dest,'k',t);if(st===4||st===12)drum(dest,'s',t);if(st%2===0)drum(dest,'h',t+(st%4===2?spb*.12:0));if(st===0||st===6||st===10)vNote(dest,'triangle',mf(root-24),t,spb*3,.3,500);
      if(st===0||st===8)for(const n of ch)vNote(dest,'sine',mf(n),t,spb*7,.06,1200)}
    else{if(st===0||st===9)drum(dest,'k',t);if(st===8)drum(dest,'s',t);if(st%4===2)drum(dest,'h',t);if(st===0)vNote(dest,'sine',mf(root-24),t,spb*14,.22,400);if(st===0||st===8)for(const n of ch)vNote(dest,'triangle',mf(n+(Math.random()<.2?12:0)),t+Math.random()*.02,spb*7.5,.05,1600)}
    radio.step++;if(radio.step%16===0)radio.bar++;radio.next+=spb}}
function station(i){if(i==null)i=(radio.st+1)%STATIONS.length;radio.st=i;if(ok()){radio.next=ac.currentTime+.05;radio.step=0}if(!radio.iv)radio.iv=setInterval(tick,50);return STATIONS[i]}
function stop(){if(radio.iv){clearInterval(radio.iv);radio.iv=0}if(ac){try{eng.g.gain.value=0;skid.g.gain.value=0;siren.g.gain.value=0;radio.gain.gain.value=0}catch(e){}}}
window.CYA={init,vol,hit,punch,shot,boom,horn,chime,fanfare,sting,update,station,stop,STATIONS,cur:()=>radio.st};
})();
