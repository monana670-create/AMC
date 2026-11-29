/* Actual procedural monochrome signal corruption. No placeholder character art. */
(()=>{'use strict';
const canvases=Array.from(document.querySelectorAll('.signal-canvas'));
let frame=0,last=0,tick=0;
const crt=document.getElementById('crt-noise'),crtCtx=crt?.getContext('2d');
const crtPixels=crtCtx?.createImageData(crt.width,crt.height);
const spark=document.getElementById('crt-spark'),sparkCtx=spark?.getContext('2d');
let nextBurst=0,burstEnd=0,burstCount=0;
const rng=(a,b)=>a+Math.random()*(b-a);
function clearBurst(){if(!sparkCtx)return;spark.classList.remove('is-burst');sparkCtx.clearRect(0,0,spark.width,spark.height);burstEnd=0}
function drawBurst(now){
 if(!sparkCtx)return;
 const w=spark.width,h=spark.height;clearBurst();
 // A short horizontal signal spike: segmented interference, RGB fringe, and sparse white sparks.
 // Concentrate the brighter noise in a few thin bands instead of flashing the entire viewport.
 const center=Math.round(rng(h*.13,h*.87)),groups=2+Math.floor(Math.random()*2);
 for(let k=0;k<groups;k++){
  const y=Math.round(Math.max(3,Math.min(h-10,center+rng(-35,35)))),height=Math.round(rng(2,8));
  for(let n=0;n<13;n++){
   const x=Math.round(rng(0,w)),len=Math.round(rng(14,w*.25));
   sparkCtx.fillStyle=n%4===0?'rgba(255,105,106,.42)':n%4===1?'rgba(100,228,224,.64)':'rgba(230,244,238,.64)';
   sparkCtx.fillRect(x,y+Math.round(rng(-3,3)),len,Math.max(1,Math.round(rng(1,height))));
   if(n%3===0){sparkCtx.fillStyle='rgba(213,239,237,.28)';sparkCtx.fillRect(x+7,y+height+2,len,1)}
  }
  for(let n=0;n<90;n++){
   const x=Math.round(rng(0,w)),dy=Math.round(rng(-9,9));
   sparkCtx.fillStyle='rgba(232,246,241,'+rng(.18,.8)+')';sparkCtx.fillRect(x,y+dy,Math.round(rng(1,12)),Math.round(rng(1,2)));
  }
 }
 // A faint scan fracture at a distinct vertical position.
 const y=Math.round(rng(8,h-8));
 sparkCtx.fillStyle='rgba(150,217,218,.42)';sparkCtx.fillRect(Math.round(rng(0,w*.2)),y,Math.round(rng(w*.42,w*.8)),1);
 spark.classList.add('is-burst');spark.dataset.burstCount=String(++burstCount);burstEnd=now+340;
}
function updateBurst(now){if(!sparkCtx)return;if(burstEnd&&now>=burstEnd)clearBurst();if(!nextBurst)nextBurst=now+rng(3300,6600);if(now>=nextBurst){drawBurst(now);nextBurst=now+rng(7600,15400)}}
const photoTargets='.hero-visual,.history-art,.map-inner,.sector-image,.subject-card:not(.unknown),.record-art,.sim-feed,.stigma-portraits figure,#image-dialog';
function refreshMedia(){document.querySelectorAll(photoTargets).forEach(el=>{if(el.querySelector(':scope > .media-crt')||!el.querySelector(':scope > img'))return;const layer=document.createElement('div');layer.className='media-crt';layer.setAttribute('aria-hidden','true');el.append(layer)})}
function paintCRT(){if(!crtPixels)return;const a=crtPixels.data,w=crt.width,h=crt.height;for(let y=0;y<h;y++){const drift=17*Math.sin(y*.19+tick*.26);for(let x=0;x<w;x++){const i=(y*w+x)*4,v=Math.max(0,Math.min(255,Math.random()*255+drift));a[i]=v;a[i+1]=v;a[i+2]=v;a[i+3]=160}}crtCtx.putImageData(crtPixels,0,0)}
const active=()=>!!crt||canvases.some(visible);
const reduced=()=>document.documentElement.classList.contains('reduce-motion')||matchMedia('(prefers-reduced-motion: reduce)').matches;
function visible(c){return !document.hidden&&c.getClientRects().length>0&&(!c.closest('.classified-art')||c.closest('.classified-art').classList.contains('unlocked'))&&(!c.closest('dialog')||c.closest('dialog').open)}
function paint(c){const ctx=c.getContext('2d'),w=224,h=160;if(!ctx)return;if(c.width!==w||c.height!==h){c.width=w;c.height=h}const im=ctx.createImageData(w,h),a=im.data,band=(tick*3.6)%h;
 for(let y=0;y<h;y++){const bar=Math.abs(y-band)<7?18:0,scan=y%2?-.10:.045,drift=18*Math.sin(y*.08+tick*.09);let offset=y*w*4;for(let x=0;x<w;x++){let g=Math.max(0,Math.min(255,40+100*Math.random()+drift+bar+scan*100));const p=offset+x*4;a[p]=g*.91;a[p+1]=g;a[p+2]=g*.97;a[p+3]=255}}
 ctx.putImageData(im,0,0);
 // Rolling low-frequency horizontal signal tear.
 if(tick%7<2) {const y=Math.floor((tick*13)%h);ctx.drawImage(c,0,y,w,5,7,y,w-7,5)}
}
function run(now){frame=0;if(document.hidden||reduced()){clearBurst();nextBurst=0;return}updateBurst(now);if(now-last>115){last=now;tick++;paintCRT();for(const c of canvases)if(visible(c))paint(c)}if(!reduced()&&active())frame=requestAnimationFrame(run)}
function refresh(){if(document.hidden){cancelAnimationFrame(frame);frame=0;clearBurst();nextBurst=0;return}if(reduced()){cancelAnimationFrame(frame);frame=0;clearBurst();nextBurst=0}paintCRT();for(const c of canvases)if(visible(c))paint(c);if(!frame&&!reduced()&&active())frame=requestAnimationFrame(run)}
new MutationObserver(refresh).observe(document.body,{attributes:true,subtree:true,attributeFilter:['hidden','open']});
document.addEventListener('visibilitychange',refresh);
new MutationObserver(refresh).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
window.AMC_SIGNAL={refresh,refreshMedia};refreshMedia();refresh();
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',refresh);
const registry=document.querySelector('.registry-grid');if(registry)new MutationObserver(refreshMedia).observe(registry,{childList:true});
})();
