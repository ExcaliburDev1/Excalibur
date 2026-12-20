'use strict';
const path=require('path'),fs=require('fs');
const net=require('net');
function upstream(){const v=process.env.WEB_PROXY_UPSTREAM;if(!v)return null;try{const u=new URL(v);if(!/^socks5h?:$/.test(u.protocol))return null;return{host:u.hostname,port:+u.port||1080,user:decodeURIComponent(u.username||''),pass:decodeURIComponent(u.password||'')}}catch(e){return null}}
function socksClass(U){
  return class SocksTCP{
    constructor(hostname,port){this.hostname=hostname;this.port=port;this.q=[];this.wait=null;this.ended=false;this.sock=null;this.paused=false}
    connect(){return new Promise((ok,bad)=>{const s=net.connect({host:U.host,port:U.port});this.sock=s;s.setNoDelay(true);let buf=Buffer.alloc(0),need=0,step=0,done=false;
      const fail=e=>{if(done)return;done=true;try{s.destroy()}catch(_){}bad(e||new Error('upstream failed'))};const tm=setTimeout(()=>fail(new Error('upstream timeout')),15000);
      const req=()=>{const h=Buffer.from(String(this.hostname));const b=Buffer.alloc(7+h.length);b[0]=5;b[1]=1;b[2]=0;b[3]=3;b[4]=h.length;h.copy(b,5);b.writeUInt16BE(this.port,5+h.length);s.write(b);step=3;need=5};
      const live=()=>{done=true;clearTimeout(tm);s.removeListener('data',hs);s.on('data',d=>this.push(d));if(buf.length)this.push(buf);ok()};
      const hs=d=>{buf=Buffer.concat([buf,d]);while(buf.length>=need&&!done){
        if(step===1){if(buf[0]!==5)return fail();const m=buf[1];buf=buf.subarray(2);if(m===0)req();else if(m===2){const us=Buffer.from(U.user),ps=Buffer.from(U.pass);s.write(Buffer.concat([Buffer.from([1,us.length]),us,Buffer.from([ps.length]),ps]));step=2;need=2}else return fail()}
        else if(step===2){if(buf[1]!==0)return fail();buf=buf.subarray(2);req()}
        else if(step===3){if(buf[1]!==0)return fail(new Error('upstream refused'));const at=buf[3],len=at===1?10:at===4?22:at===3?7+buf[4]:0;if(!len)return fail();if(buf.length<len){need=len;return}buf=buf.subarray(len);return live()}}};
      s.on('data',hs);s.on('error',e=>{if(!done)fail(e);this.end()});s.on('close',()=>{if(!done)fail();this.end()});
      s.on('connect',()=>{s.write(Buffer.from(U.user?[5,2,0,2]:[5,1,0]));step=1;need=2})})}
    push(d){if(this.wait){const w=this.wait;this.wait=null;w(d)}else{this.q.push(d);if(this.q.length>=128&&this.sock&&!this.paused){this.sock.pause();this.paused=true}}}
    end(){this.ended=true;if(this.wait){const w=this.wait;this.wait=null;w(null)}}
    recv(){if(this.q.length){const d=this.q.shift();if(this.paused&&this.q.length<64&&this.sock){this.sock.resume();this.paused=false}return Promise.resolve(d)}if(this.ended)return Promise.resolve(null);return new Promise(r=>{this.wait=r})}
    send(d){return new Promise(r=>{if(!this.sock||this.sock.destroyed)return r();this.sock.write(d,()=>r())})}
    close(){if(this.sock){try{this.sock.end()}catch(_){}}this.end()}
    pause(){}
    resume(){}
  }}
module.exports=function(X){
  const {mkTicket,okTicket,clientIp,allowed}=X;
  let wisp=null;
  try{wisp=require('@mercuryworkshop/wisp-js/server');Object.assign(wisp.server.options,{allow_udp_streams:false,allow_private_ips:false,allow_loopback_ips:process.env.WEB_PROXY_LOCAL==='1',allow_direct_ip:true,port_whitelist:process.env.WEB_PROXY_LOCAL==='1'?null:[80,443],stream_limit_per_host:48,stream_limit_total:200,parse_real_ip:false});try{wisp.logging.set_level(process.env.WEB_PROXY_LOG?wisp.logging.DEBUG:wisp.logging.ERROR)}catch(e){}}
  catch(e){console.error('web proxy disabled:',e.message)}
  const NM=path.join(__dirname,'node_modules');
  const FILES={
    '/scram/scramjet.all.js':path.join(NM,'@mercuryworkshop/scramjet/dist/scramjet.all.js'),
    '/scram/scramjet.sync.js':path.join(NM,'@mercuryworkshop/scramjet/dist/scramjet.sync.js'),
    '/scram/scramjet.wasm.wasm':path.join(NM,'@mercuryworkshop/scramjet/dist/scramjet.wasm.wasm'),
    '/uv/uv.bundle.js':path.join(NM,'@titaniumnetwork-dev/ultraviolet/dist/uv.bundle.js'),
    '/uv/uv.handler.js':path.join(NM,'@titaniumnetwork-dev/ultraviolet/dist/uv.handler.js'),
    '/uv/uv.client.js':path.join(NM,'@titaniumnetwork-dev/ultraviolet/dist/uv.client.js'),
    '/uv/uv.sw.js':path.join(NM,'@titaniumnetwork-dev/ultraviolet/dist/uv.sw.js'),
    '/baremux/index.js':path.join(NM,'@mercuryworkshop/bare-mux/dist/index.js'),
    '/baremux/worker.js':path.join(NM,'@mercuryworkshop/bare-mux/dist/worker.js'),
    '/epoxy/index.mjs':path.join(NM,'@mercuryworkshop/epoxy-transport/dist/index.mjs'),
    '/libcurl/index.mjs':path.join(NM,'@mercuryworkshop/libcurl-transport/dist/index.mjs')};
  const SW="importScripts('/scram/scramjet.all.js');const{ScramjetServiceWorker}=$scramjetLoadWorker();const sj=new ScramjetServiceWorker();self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));self.addEventListener('fetch',e=>e.respondWith((async()=>{await sj.loadConfig();if(sj.route(e))return sj.fetch(e);return fetch(e.request)})()));";
  const UVCONFIG="self.__uv$config={prefix:'/uv/service/',encodeUrl:Ultraviolet.codec.xor.encode,decodeUrl:Ultraviolet.codec.xor.decode,handler:'/uv/uv.handler.js',client:'/uv/uv.client.js',bundle:'/uv/uv.bundle.js',config:'/uv/uv.config.js',sw:'/uv/uv.sw.js'};";
  const UVSW="importScripts('/uv/uv.bundle.js','/uv/uv.config.js','/uv/uv.sw.js');const uv=new UVServiceWorker();self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));self.addEventListener('fetch',e=>e.respondWith((async()=>uv.route(e)?await uv.fetch(e):await fetch(e.request))()));";
  const head="<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Loading</title><style>html,body{margin:0;height:100%;background:#0b1020;color:#c9d2e8;font:600 15px system-ui,sans-serif;display:flex;align-items:center;justify-content:center;text-align:center}p{max-width:420px;padding:20px}</style></head><body><p id=\"m\">Loading…</p><script src=\"/baremux/index.js\"></script>";
  const common="const m=document.getElementById('m');const fail=t=>{m.textContent=t};const u=decodeURIComponent(location.hash.slice(1));if(!/^https?:\\/\\//i.test(u))return fail('That address does not look right.');"
    +"if(!('serviceWorker' in navigator))return fail('This browser cannot load pages through Excalibur.');"
    +"const o=(()=>{try{return JSON.parse(localStorage.getItem('webpx')||'{}')||{}}catch(e){return{}}})();"
    +"const waitSw=async(reg)=>{const w=reg.installing||reg.waiting||reg.active;if(w&&w.state!=='activated')await new Promise(ok=>{w.addEventListener('statechange',()=>{if(w.state==='activated')ok()});setTimeout(ok,8000)})};"
    +"let wisp=String(o.wisp||'').trim();if(!/^wss?:\\/\\/[^\\s]+$/i.test(wisp)){const r=await fetch('/api/webticket',{cache:'no-store'});if(!r.ok)return fail('The web proxy is busy. Try again in a minute.');const j=await r.json();wisp=(location.protocol==='https:'?'wss://':'ws://')+location.host+'/wisp/'+j.t+'/'}"
    +"const conn=new BareMux.BareMuxConnection('/baremux/worker.js');await conn.setTransport(o.tr==='libcurl'?'/libcurl/index.mjs':'/epoxy/index.mjs',[{wisp}]);";
  const GO=head+"<script src=\"/scram/scramjet.all.js\"></script><script>(async()=>{try{"+common
    +"const{ScramjetController}=$scramjetLoadController();const sj=new ScramjetController({prefix:'/scram/service/',files:{wasm:'/scram/scramjet.wasm.wasm',all:'/scram/scramjet.all.js',sync:'/scram/scramjet.sync.js'}});await sj.init();"
    +"await waitSw(await navigator.serviceWorker.register('/scram/sw.js',{scope:'/scram/'}));location.replace(sj.encodeUrl(u))}catch(e){document.getElementById('m').textContent='This page could not load. '+(e&&e.message||'')}})()</script></body></html>";
  const UVGO=head+"<script src=\"/uv/uv.bundle.js\"></script><script src=\"/uv/uv.config.js\"></script><script>(async()=>{try{"+common
    +"await waitSw(await navigator.serviceWorker.register('/uv/sw.js',{scope:'/uv/service/'}));location.replace(__uv$config.prefix+__uv$config.encodeUrl(u))}catch(e){document.getElementById('m').textContent='This page could not load. '+(e&&e.message||'')}})()</script></body></html>";
  const tk=new Map();let SocksClass=null;
  function http(req,res,p){
    if(p==='/scram/sw.js')return send(res,SW,'application/javascript; charset=utf-8');
    if(p==='/scram/go.html')return send(res,GO,'text/html; charset=utf-8');
    if(p==='/uv/uv.config.js')return send(res,UVCONFIG,'application/javascript; charset=utf-8');
    if(p==='/uv/sw.js'){res.setHeader('Service-Worker-Allowed','/uv/');return send(res,UVSW,'application/javascript; charset=utf-8')}
    if(p==='/uv/go.html')return send(res,UVGO,'text/html; charset=utf-8');
    if(p==='/api/webticket'){const ip=clientIp(req),now=Date.now(),h=(tk.get(ip)||[]).filter(t=>now-t<60e3);if(h.length>=30){res.writeHead(429);res.end('slow down');return true}h.push(now);tk.set(ip,h);if(tk.size>5000)tk.clear();
      if(!wisp){res.writeHead(503);res.end('off');return true}return send(res,JSON.stringify({t:mkTicket('wisp:proxy')}),'application/json')}
    const f=FILES[p];if(!f)return false;
    fs.readFile(f,(e,b)=>{if(e){res.writeHead(404);return res.end('missing')}res.writeHead(200,{'Content-Type':p.endsWith('.mjs')||p.endsWith('.js')?'application/javascript; charset=utf-8':p.endsWith('.wasm')?'application/wasm':'application/octet-stream','Cache-Control':'public, max-age=86400'});res.end(b)});return true}
  function send(res,body,type){res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-cache'});res.end(body);return true}
  function upgrade(req,socket,head,u,refuse){
    if(!u.pathname.startsWith('/wisp/'))return false;
    if(!wisp){refuse(503,'Service Unavailable');return true}
    const m=/^\/wisp\/([0-9]{10,16}\.[A-Za-z0-9_-]{32})\/$/.exec(u.pathname);if(!m||!okTicket(m[1],'wisp:proxy')){refuse(403,'Forbidden');return true}
    const origin=req.headers.origin;if(allowed().length&&origin&&!allowed().includes(origin)){refuse(403,'Forbidden');return true}
    try{const U=upstream();wisp.server.routeRequest(req,socket,head,U?{TCPSocket:SocksClass||(SocksClass=socksClass(U))}:{})}catch(e){refuse(500,'Error')}return true}
  return{http,upgrade,on:()=>!!wisp};
};
