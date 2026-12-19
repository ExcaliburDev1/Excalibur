'use strict';
const path=require('path'),fs=require('fs');
module.exports=function(X){
  const {mkTicket,okTicket,clientIp,allowed}=X;
  let wisp=null;
  try{wisp=require('@mercuryworkshop/wisp-js/server');Object.assign(wisp.server.options,{allow_udp_streams:false,allow_private_ips:false,allow_loopback_ips:process.env.WEB_PROXY_LOCAL==='1',allow_direct_ip:true,port_whitelist:process.env.WEB_PROXY_LOCAL==='1'?null:[80,443],stream_limit_per_host:48,stream_limit_total:200,parse_real_ip:false});try{wisp.logging.set_level(process.env.WEB_PROXY_LOG?wisp.logging.DEBUG:wisp.logging.ERROR)}catch(e){}}
  catch(e){console.error('web proxy disabled:',e.message)}
  const NM=path.join(__dirname,'node_modules');
  const FILES={
    '/uv/uv.bundle.js':path.join(NM,'@titaniumnetwork-dev/ultraviolet/dist/uv.bundle.js'),
    '/uv/uv.handler.js':path.join(NM,'@titaniumnetwork-dev/ultraviolet/dist/uv.handler.js'),
    '/uv/uv.client.js':path.join(NM,'@titaniumnetwork-dev/ultraviolet/dist/uv.client.js'),
    '/uv/uv.sw.js':path.join(NM,'@titaniumnetwork-dev/ultraviolet/dist/uv.sw.js'),
    '/baremux/index.js':path.join(NM,'@mercuryworkshop/bare-mux/dist/index.js'),
    '/baremux/worker.js':path.join(NM,'@mercuryworkshop/bare-mux/dist/worker.js'),
    '/epoxy/index.mjs':path.join(NM,'@mercuryworkshop/epoxy-transport/dist/index.mjs')};
  const CONFIG="self.__uv$config={prefix:'/uv/service/',encodeUrl:Ultraviolet.codec.xor.encode,decodeUrl:Ultraviolet.codec.xor.decode,handler:'/uv/uv.handler.js',client:'/uv/uv.client.js',bundle:'/uv/uv.bundle.js',config:'/uv/uv.config.js',sw:'/uv/uv.sw.js'};";
  const SW="importScripts('/uv/uv.bundle.js','/uv/uv.config.js','/uv/uv.sw.js');const uv=new UVServiceWorker();self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));self.addEventListener('fetch',e=>e.respondWith((async()=>uv.route(e)?await uv.fetch(e):await fetch(e.request))()));";
  const GO="<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Loading</title><style>html,body{margin:0;height:100%;background:#0b1020;color:#c9d2e8;font:600 15px system-ui,sans-serif;display:flex;align-items:center;justify-content:center;text-align:center}p{max-width:420px;padding:20px}</style></head><body><p id=\"m\">Loading…</p>"
    +"<script src=\"/baremux/index.js\"></script><script src=\"/uv/uv.bundle.js\"></script><script src=\"/uv/uv.config.js\"></script><script>"
    +"(async()=>{const m=document.getElementById('m');const fail=t=>{m.textContent=t};try{const u=decodeURIComponent(location.hash.slice(1));if(!/^https?:\\/\\//i.test(u))return fail('That address does not look right.');"
    +"if(!('serviceWorker' in navigator))return fail('This browser cannot load pages through Excalibur.');"
    +"const reg=await navigator.serviceWorker.register('/uv/sw.js',{scope:'/uv/service/'});const w=reg.installing||reg.waiting||reg.active;if(w&&w.state!=='activated')await new Promise(ok=>{w.addEventListener('statechange',()=>{if(w.state==='activated')ok()});setTimeout(ok,8000)});"
    +"const r=await fetch('/api/webticket',{cache:'no-store'});if(!r.ok)return fail('The web proxy is busy. Try again in a minute.');const j=await r.json();"
    +"const conn=new BareMux.BareMuxConnection('/baremux/worker.js');await conn.setTransport('/epoxy/index.mjs',[{wisp:(location.protocol==='https:'?'wss://':'ws://')+location.host+'/wisp/'+j.t+'/'}]);"
    +"location.replace(__uv$config.prefix+__uv$config.encodeUrl(u))}catch(e){fail('This page could not load. '+(e&&e.message||''))}})()"
    +"</script></body></html>";
  const tk=new Map();
  function http(req,res,p){
    if(p==='/uv/uv.config.js')return send(res,CONFIG,'application/javascript; charset=utf-8');
    if(p==='/uv/sw.js'){res.setHeader('Service-Worker-Allowed','/uv/');return send(res,SW,'application/javascript; charset=utf-8')}
    if(p==='/uv/go.html')return send(res,GO,'text/html; charset=utf-8');
    if(p==='/api/webticket'){const ip=clientIp(req),now=Date.now(),h=(tk.get(ip)||[]).filter(t=>now-t<60e3);if(h.length>=30){res.writeHead(429);res.end('slow down');return true}h.push(now);tk.set(ip,h);if(tk.size>5000)tk.clear();
      if(!wisp){res.writeHead(503);res.end('off');return true}return send(res,JSON.stringify({t:mkTicket('wisp:proxy')}),'application/json')}
    const f=FILES[p];if(!f)return false;
    fs.readFile(f,(e,b)=>{if(e){res.writeHead(404);return res.end('missing')}res.writeHead(200,{'Content-Type':p.endsWith('.mjs')||p.endsWith('.js')?'application/javascript; charset=utf-8':'application/octet-stream','Cache-Control':'public, max-age=86400'});res.end(b)});return true}
  function send(res,body,type){res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-cache'});res.end(body);return true}
  function upgrade(req,socket,head,u,refuse){
    if(!u.pathname.startsWith('/wisp/'))return false;
    if(!wisp){refuse(503,'Service Unavailable');return true}
    const m=/^\/wisp\/([0-9]{10,16}\.[A-Za-z0-9_-]{32})\/$/.exec(u.pathname);if(!m||!okTicket(m[1],'wisp:proxy')){refuse(403,'Forbidden');return true}
    const origin=req.headers.origin;if(allowed().length&&origin&&!allowed().includes(origin)){refuse(403,'Forbidden');return true}
    try{wisp.server.routeRequest(req,socket,head)}catch(e){refuse(500,'Error')}return true}
  return{http,upgrade,on:()=>!!wisp};
};
