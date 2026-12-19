
(function(){
  if(window.__xbridge)return;window.__xbridge=1;
  var TOP=null;try{TOP=window.parent.parent}catch(e){}
  if(!TOP||TOP===window)return;
  var on=false,fps=30,last=0,cv=null,busy=false,T=new WeakMap();

  try{var gc=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,o){var c=gc.apply(this,arguments);if(c)T.set(this,String(t));return c}}catch(e){}

  function all(root,out){root.querySelectorAll('canvas').forEach(function(c){out.push(c)});root.querySelectorAll('*').forEach(function(e){if(e.shadowRoot)all(e.shadowRoot,out)});return out}
  function best(){var b=null,a=0;all(document,[]).forEach(function(c){var r=c.getBoundingClientRect(),x=r.width*r.height;if(x>a){a=x;b=c}});return a>=innerWidth*innerHeight*0.15?b:null}
  function grab(force){if(!on||busy)return;var n=performance.now();if(n-last<1000/fps-3)return;if(!cv||!cv.isConnected)cv=best();if(!cv||!cv.width||!cv.height)return;
    if(!force&&T.get(cv)&&T.get(cv)!=='2d')return;
    last=n;busy=true;
    try{createImageBitmap(cv).then(function(b){busy=false;try{TOP.postMessage({xbf:b,w:b.width,h:b.height},'*',[b])}catch(e){try{b.close()}catch(_){}}},function(){busy=false})}catch(e){busy=false}}
  var raf=window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame=function(cb){return raf(function(t){cb(t);grab(true)})};
  (function loop(){raf(function(){grab(false);loop()})})();
  var ORG='';try{ORG=new URL(document.currentScript.src).origin}catch(e){}var h2=null,dbusy=false;
  function h2c(cb){if(window.html2canvas)return cb(window.html2canvas);if(h2===false||!ORG)return cb(null);if(h2)return h2.push(cb);h2=[cb];var sc=document.createElement('script');sc.src=ORG+'/vendor/html2canvas.min.js';
    sc.onload=function(){var q=h2;h2=null;q.forEach(function(f){f(window.html2canvas||null)})};sc.onerror=function(){var q=h2;h2=false;q.forEach(function(f){f(null)})};(document.head||document.documentElement).appendChild(sc)}
  function dom(){if(!on||dbusy||!document.body)return;dbusy=true;h2c(function(H){if(!H||!on){dbusy=false;return}
    H(document.body,{scale:Math.min(1,960/Math.max(1,innerWidth)),logging:false,useCORS:true,x:scrollX,y:scrollY,width:innerWidth,height:innerHeight,windowWidth:innerWidth,windowHeight:innerHeight}).then(function(c){return createImageBitmap(c)}).then(function(b){dbusy=false;try{TOP.postMessage({xbf:b,w:b.width,h:b.height},'*',[b])}catch(e){try{b.close()}catch(_){}}},function(){dbusy=false})})}
  setInterval(function(){if(!on)return;if(!cv||!cv.isConnected){cv=null;if(best())return;TOP.postMessage({xbs:'nocanvas'},'*');dom()}},1200);
  function target(){var a=document.activeElement;return a&&a!==document.body?a:(cv&&cv.isConnected?cv:document.body)}
  function key(type,k){var t=target();function mk(tp){var ev=new KeyboardEvent(tp,{key:k.key,code:k.code,repeat:!!k.r,bubbles:true,cancelable:true,composed:true});
      try{Object.defineProperty(ev,'keyCode',{get:function(){return k.kc}});Object.defineProperty(ev,'which',{get:function(){return k.kc}});if(tp==='keypress')Object.defineProperty(ev,'charCode',{get:function(){return k.key.length===1?k.key.charCodeAt(0):0}})}catch(_){}return ev}
    t.dispatchEvent(mk(type));if(type==='keydown'&&k.key&&k.key.length===1)t.dispatchEvent(mk('keypress'))}
  function pointer(e){var c=cv&&cv.isConnected?cv:best();var r=c?c.getBoundingClientRect():{left:0,top:0,width:innerWidth,height:innerHeight};
    var x=r.left+e.u*r.width,y=r.top+e.v*r.height,t=document.elementFromPoint(x,y)||c||document.body,touch=e.pt==='touch',id=e.id||7;
    var base={bubbles:true,cancelable:true,composed:true,clientX:x,clientY:y,screenX:x,screenY:y,pageX:x,pageY:y,view:window,button:e.b|0,buttons:e.k==='pm'?(e.bs|0):e.k==='pd'?1:0};
    function P(tp){try{t.dispatchEvent(new PointerEvent(tp,Object.assign({pointerId:id,pointerType:touch?'touch':'mouse',isPrimary:true},base)))}catch(_){}}
    function M(tp){try{t.dispatchEvent(new MouseEvent(tp,base))}catch(_){}}
    function Tc(tp){try{var tc=new Touch({identifier:id,target:t,clientX:x,clientY:y,pageX:x,pageY:y,screenX:x,screenY:y,radiusX:8,radiusY:8,force:1}),live=tp==='touchend'?[]:[tc];
      t.dispatchEvent(new TouchEvent(tp,{bubbles:true,cancelable:true,composed:true,touches:live,targetTouches:live,changedTouches:[tc]}))}catch(_){}}
    if(e.k==='pd'){P('pointerdown');if(touch)Tc('touchstart');M('mousedown')}else if(e.k==='pm'){if(!touch||e.bs){P('pointermove');if(touch)Tc('touchmove');M('mousemove')}}
    else if(e.k==='pu'){P('pointerup');if(touch)Tc('touchend');M('mouseup');if((e.b|0)===0)M('click')}}
  addEventListener('message',function(ev){if(ev.source!==TOP)return;var d=ev.data;if(!d||typeof d.xb!=='string')return;
    if(d.xb==='start'){on=true;fps=Math.max(10,Math.min(60,d.fps|0||30));cv=null}else if(d.xb==='stop'){on=false}
    else if(d.xb==='key'&&d.k)key(d.type==='keyup'?'keyup':'keydown',d.k);else if(d.xb==='ptr'&&d.e)pointer(d.e)});
})();
