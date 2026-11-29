/* AMC 3D anatomical-study mannequin. Original procedural geometry; fictional, non-graphic simulation. */
(()=>{'use strict';
const $=id=>document.getElementById(id),canvas=$('stigma-canvas'),stage=$('stigma-stage'),hotspotLayer=$('stigma-hotspots');
const PHASES=[
 {key:'remove',code:'PHASE 01 / ORGAN REMOVAL',title:'장기 전체 적출',desc:'가상 장기군의 연결을 모두 해제합니다. 실행 한 번으로 전체 장기군의 제거가 완료됩니다.',action:'장기 전체 적출 실행',point:[0,2.64,.29],live:'LINK DISCONNECT / 장기 연결 해제',end:'전체 장기군 제거 확인 / 강화 장기 대기',duration:1080},
 {key:'replace',code:'PHASE 02 / ENHANCED REPLACEMENT',title:'[검열] 강화 장기 시술',desc:'출처: [검열]. 강화 장기군을 전신 모형에 한 번에 동기화합니다.',action:'[검열] 강화 장기 시술 실행',point:[0,2.54,.29],live:'SYNTHETIC CORE / 강화 장기 동기화',end:'강화 장기 동기화 완료 / 출처: [검열]',duration:1120},
 {key:'inject',code:'PHASE 03 / REDACTED INJECTION',title:'[검열됨] 주입',desc:'[검열됨] 주입을 승인하면 가상 공명 에너지가 전신으로 확산됩니다.',action:'[검열됨] 주입 실행',point:[0,2.86,.24],live:'RESONANCE FIELD / 공명 확산',end:'[검열됨] 주입 확인 / 전신 공명 활성',duration:1160},
 {key:'mark',code:'PHASE 04 / STIGMA EMERGENCE',title:'성흔 발현',desc:'한 번의 승인으로 얼굴, 왼쪽 팔뚝, 오른쪽 팔뚝 순서로 성흔이 자동으로 새겨집니다.',action:'성흔 발현 실행',point:[0,3.45,.22],live:'STIGMA SIGNATURE / 성흔 각인',end:'얼굴 및 양쪽 팔뚝의 성흔 발현 완료',duration:1540}
];
const saveKey='amc.stigma.simulation.v2';let completed=0;
try{let x=localStorage.getItem(saveKey);if(x!==null)completed=Math.max(0,Math.min(4,Number(x)||0))|0;else{const old=JSON.parse(localStorage.getItem('amc.stigma.simulation.v1')||'[]');if(Array.isArray(old)){if(old.includes('upperOut')&&old.includes('lowerOut'))completed=1;if(completed===1&&old.includes('upperIn')&&old.includes('lowerIn'))completed=2;if(completed===2&&old.includes('inject'))completed=3;if(completed===3&&['face','left','right'].every(k=>old.includes(k)))completed=4}}}catch{}
let busy=false,startAt=0,phaseDuration=0,timer=0,active=false,frame=0,angle=-.12,goalAngle=-.12,drag=null,callbackFx=null,callbackComplete=null,initialized=false,failed=false,gl=null,software=null,program,buffer,loc={},scale=1;
let logText=completed===4?'모든 시술 기록 완료 / STIGMA CONFIRMED':'시술 대기 중 / 실행 버튼을 선택하십시오.';
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const reduced=()=>document.documentElement.classList.contains('reduce-motion')||matchMedia('(prefers-reduced-motion: reduce)').matches;
// Empty, opaque signal-loss frames contain no actual secret text or glyphs.
function maskedText(el,value){
 el.replaceChildren();for(const fragment of String(value).split(/(\[검열됨\]|\[검열\])/g)){
  if(!fragment)continue;
  if(fragment==='[검열]'||fragment==='[검열됨]'){
   const mark=document.createElement('span');mark.className='redacted-token'+(fragment==='[검열됨]'?' redacted-long':'');mark.setAttribute('role','img');mark.setAttribute('aria-label','검열된 정보');el.append(mark);
  }else el.append(document.createTextNode(fragment));
 }
}
const save=()=>{try{localStorage.setItem(saveKey,String(completed))}catch{}};
const fx=n=>{if(active)callbackFx?.(n)};
function update(){
 const done=completed===4,p=PHASES[Math.min(completed,3)];
 $('stigma-stepper').innerHTML=PHASES.map((v,i)=>'<div class="protocol-step '+(i<completed?'complete':i===completed?'current':'')+'"><span>0'+(i+1)+'</span><small>'+(i<completed?'완료':i===completed?'진행':'잠금')+'</small></div>').join('');
 $('stigma-step-code').textContent=done?'COMPLETE / STIGMA ACCEPTED':p.code;
 maskedText($('stigma-step-title'),done?'스티그마 개조 완료':p.title);
 maskedText($('stigma-step-desc'),done?'모든 개조 기록이 동기화되었습니다. 모델을 회전해 전신과 얼굴·양팔의 성흔을 확인하십시오.':p.desc);
 const actions=$('stigma-actions');actions.replaceChildren();hotspotLayer.replaceChildren();
 if(!done){
  const b=document.createElement('button');b.type='button';b.dataset.procedure=p.key;b.setAttribute('aria-label',p.action.replace(/\[검열(?:됨)?\]/g,'검열된 정보'));b.disabled=busy;b.innerHTML='<span class="procedure-dot"></span><span class="procedure-action-text"></span><small>'+(busy?'처리 중':'실행')+'</small>';maskedText(b.querySelector('.procedure-action-text'),p.action);b.addEventListener('click',()=>perform(p.key));actions.append(b);
  const h=document.createElement('button');h.type='button';h.className='stigma-hotspot current';h.dataset.hotspot=p.key;h.disabled=busy;h.setAttribute('aria-label',p.action.replace(/\[검열(?:됨)?\]/g,'검열된 정보'));h.innerHTML='<span></span><small></small>';maskedText(h.querySelector('small'),p.action);h.addEventListener('click',()=>perform(p.key));hotspotLayer.append(h);
 }else{const c=document.createElement('div');c.className='protocol-complete-label';c.textContent='ALL SYSTEMS SYNCHRONIZED / 성흔 확인 완료';actions.append(c)}
 $('stigma-percent').textContent=(completed*25)+'%';$('stigma-progress-fill').style.width=(completed*25)+'%';maskedText($('stigma-log'),logText);$("stigma-confirm").hidden=true;$('stigma-restart').disabled=busy;
 for(const id of ['stigma-front','stigma-back','stigma-left','stigma-right'])$(id).disabled=busy;
 $('stigma-model-status').textContent=done?'STIGMA / CONFIRMED':busy?'SYNCHRONIZING / ACTIVE':p.code;
 $('stigma-live-readout').textContent=busy?p.live:done?'BIOMETRIC LINK / STIGMA CONFIRMED':'BIOMETRIC LINK / STANDBY';
 stage.classList.toggle('processing',busy);stage.classList.toggle('completed',done);stage.dataset.phase=busy?p.key:'idle';stage.style.setProperty('--phase-duration',(busy?phaseDuration:1100)+'ms');schedule();
}
function finish(){if(!busy)return;busy=false;completed++;save();logText=PHASES[completed-1].end;fx(completed===4?'unlock':'response');update();if(completed===4)callbackComplete?.(true)}
function perform(key){if(busy||completed===4||PHASES[completed].key!==key)return;const p=PHASES[completed];busy=true;startAt=performance.now();phaseDuration=reduced()?30:p.duration;goalAngle=0;logText=p.live;fx('select');update();timer=setTimeout(finish,phaseDuration)}
function restart(){clearTimeout(timer);busy=false;completed=0;save();goalAngle=0;logText='시술 초기화 / 기초 모형 복원';fx('select');update()}
function connect(handlers){callbackFx=handlers.effect;callbackComplete=handlers.complete}
function setActive(val){active=val;if(!val){if(frame){cancelAnimationFrame(frame);frame=0}return}if(!initialized&&!failed)initialize();schedule()}
function rotate(delta){if(busy)return;goalAngle+=delta;fx('select');schedule()}
function setView(a){if(busy)return;goalAngle=a;fx('select');schedule()}
$('stigma-front').addEventListener('click',()=>setView(0));$('stigma-back').addEventListener('click',()=>setView(Math.PI));$('stigma-left').addEventListener('click',()=>rotate(-Math.PI/4));$('stigma-right').addEventListener('click',()=>rotate(Math.PI/4));$('stigma-restart').addEventListener('click',restart);$('stigma-confirm').addEventListener('click',()=>{fx('unlock');callbackComplete?.(true);logText='시술 기록 열람 확인 / 개조 프로토콜 승인';update()});
canvas.addEventListener('pointerdown',e=>{if(busy)return;canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,id:e.pointerId}});canvas.addEventListener('pointermove',e=>{if(busy||!drag||drag.id!==e.pointerId)return;goalAngle+=(e.clientX-drag.x)*.012;drag.x=e.clientX;schedule()});function dragEnd(e){if(drag?.id===e.pointerId)drag=null}canvas.addEventListener('pointerup',dragEnd);canvas.addEventListener('pointercancel',dragEnd);canvas.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();rotate(e.key==='ArrowLeft'?-.30:.30)}});

// --- Geometry: continuous sculpted volumes instead of mechanical primitive joints. ---
const V=[],PI=Math.PI;
const hex=s=>[parseInt(s.slice(1,3),16)/255,parseInt(s.slice(3,5),16)/255,parseInt(s.slice(5,7),16)/255];
const ivory=hex('#dce1e2'),soft=hex('#c5d0d1'),deep=hex('#aebdbf'),shorts=hex('#252d30'),stitch=hex('#3d4a4c'),line=hex('#92a5a7'),core=hex('#7fadb3'),emissive=hex('#52cadd'),glyphCol=hex('#72f6e1');
const vec=(a,b,t)=>a.map((q,i)=>q+(b[i]-q)*t),sub=(a,b)=>a.map((v,i)=>v-b[i]),add=(a,b)=>a.map((v,i)=>v+b[i]),mul=(a,k)=>a.map(v=>v*k),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>mul(a,1/(Math.hypot(...a)||1));
const gauss=(x,m,s)=>Math.exp(-(((x-m)/s)**2));
function v(p,n,c,g){V.push(...p,...n,...c,g)}
function tri(a,b,c,na,nb,nc,col,g){v(a,na,col,g);v(b,nb,col,g);v(c,nc,col,g)}
function interp(points,t){let k=0;while(k<points.length-2&&t>points[k+1][0])k++;const a=points[k],b=points[k+1],p=points[Math.max(0,k-1)],q=points[Math.min(points.length-1,k+2)],u=clamp((t-a[0])/(b[0]-a[0]));return a.slice(1).map((v,j)=>{const i=j+1;let m0=(b[i]-p[i])/(b[0]-p[0]||1)*(b[0]-a[0]),m1=(q[i]-a[i])/(q[0]-a[0]||1)*(b[0]-a[0]);return (2*u**3-3*u*u+1)*v+(u**3-2*u*u+u)*m0+(-2*u**3+3*u*u)*b[i]+(u**3-u*u)*m1})}
function meshSurface(fn,rows,sides,col,g=0,centerFn=null){
 // Surface normals by numeric differentiation; smooth per-vertex highlights.
 const grid=[];for(let j=0;j<=rows;j++){const t=j/rows,arr=[];for(let k=0;k<sides;k++){const a=k*PI*2/sides,p=fn(t,a),dA=sub(fn(t,a+.0015),fn(t,a-.0015)),dT=sub(fn(clamp(t+.0015),a),fn(clamp(t-.0015),a));let n=norm(cross(dA,dT));const cent=centerFn?centerFn(t):[0,p[1],0];if(Math.hypot(...n)<.1)n=norm(sub(p,cent));if(n.reduce((x,y,i)=>x+y*(p[i]-cent[i]),0)<0)n=mul(n,-1);arr.push([p,n])}grid.push(arr)}
 for(let j=0;j<rows;j++)for(let k=0;k<sides;k++){const q=(k+1)%sides,A=grid[j][k],B=grid[j+1][k],C=grid[j+1][q],D=grid[j][q];tri(A[0],B[0],C[0],A[1],B[1],C[1],col,g);tri(A[0],C[0],D[0],A[1],C[1],D[1],col,g)}
}
function ell(center,r,col,g=0,rows=18,sides=32,axis=0){const cs=Math.cos(axis),sn=Math.sin(axis);const fn=(t,a)=>{let b=(t-.5)*PI,z=Math.cos(b)*Math.cos(a)*r[2],x=Math.cos(b)*Math.sin(a)*r[0],y=Math.sin(b)*r[1];return [center[0]+x*cs-y*sn,center[1]+x*sn+y*cs,center[2]+z]};meshSurface(fn,rows,sides,col,g,()=>center)}
function tube(a,b,r1,r2,col,g=0,seg=8){const ax=norm(sub(b,a)),u=norm(cross(ax,Math.abs(ax[1])>.95?[1,0,0]:[0,1,0])),w=cross(ax,u),p=(t,k)=>add(vec(a,b,t),add(mul(u,Math.cos(k)*(r1+(r2-r1)*t)),mul(w,Math.sin(k)*(r1+(r2-r1)*t))));for(let k=0;k<seg;k++){const t=k*PI*2/seg,t1=(k+1)*PI*2/seg,A=p(0,t),B=p(1,t),C=p(1,t1),D=p(0,t1),n0=norm(sub(A,a)),n1=norm(sub(D,a));tri(A,B,C,n0,n0,n1,col,g);tri(A,C,D,n0,n1,n1,col,g)}}
function path(pts,r,c,g=0,seg=7){for(let i=1;i<pts.length;i++)tube(pts[i-1],pts[i],r,r,c,g,seg)}
function loopXY(x,y,z,rx,ry,r,c,g=0,n=30){const pts=Array.from({length:n+1},(_,i)=>[x+rx*Math.cos(i*2*PI/n),y+ry*Math.sin(i*2*PI/n),z]);path(pts,r,c,g,6)}
function ringXZ(x,y,z,rx,rz,r,c,g=0,n=64){path(Array.from({length:n+1},(_,i)=>[x+rx*Math.cos(i*2*PI/n),y,z+rz*Math.sin(i*2*PI/n)]),r,c,g,6)}
function loft(points,col,rows,sides,mod=(t,a)=>1,g=0){
 // Each section: normalized span, x,y,z, in-plane width, depth.
 const center=t=>interp(points,t).slice(0,3);
 function f(t,a){const c=interp(points,t),a0=center(clamp(t-.006)),a1=center(clamp(t+.006)),axis=norm(sub(a1,a0)),side=norm([axis[1],-axis[0],0]);const front=norm(cross(side,axis));const m=mod(t,a);return add(c.slice(0,3),add(mul(side,Math.sin(a)*Math.max(.001,c[3])*m),mul(front,Math.cos(a)*Math.max(.001,c[4])*m)))}
 meshSurface(f,rows,sides,col,g,center);return f;
}
function body(){
 // Reconstructed smooth fused anatomical sculpture. Indexed quads were triangulated offline from one continuous implicit surface.
 const data=window.AMC_STIGMA_MESH, raw=Uint8Array.from(atob(data.v),c=>c.charCodeAt(0)), idxRaw=Uint8Array.from(atob(data.i),c=>c.charCodeAt(0)), verts=new Int16Array(raw.buffer), inds=new Uint32Array(idxRaw.buffer);
 const get=i=>[verts[i*6]/8000,verts[i*6+1]/8000,verts[i*6+2]/8000], normal=i=>[verts[i*6+3]/30000,verts[i*6+4]/30000,verts[i*6+5]/30000];
 for(let i=0;i<inds.length;i++){const idx=inds[i],p=get(idx),n=normal(idx);const x=Math.abs(p[0]),y=p[1];const lower=1.785+.015*Math.cos(x*8), upper=2.125+.014*Math.cos(x*7);const inShort=x<.40&&y>lower&&y<upper;v(p,n,inShort?shorts:ivory,0)}
 // Sample the actual sculpture's front surface for circuit and engraved contour lines.
 const surfaceZ=(x,y)=>{let best=1e10,z=0;const minD=.055*.055;let sz=0,sw=0;
  for(let i=0;i<verts.length;i+=6){const px=verts[i]/8000,py=verts[i+1]/8000,pz=verts[i+2]/8000,nz=verts[i+5]/30000;if(pz<-.015||nz<.12)continue;const d=(x-px)**2+(y-py)**2;if(d<best){best=d;z=pz}if(d<minD){let w=1/Math.max(.00006,d);sw+=w;sz+=pz*w}}
  return (sw>0?sz/sw:z)+.008};
 const outline=(xy,r,c,g=0)=>{const pts=[];for(let i=0;i<xy.length-1;i++){let a=xy[i],b=xy[i+1],steps=Math.max(2,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.022));for(let j=0;j<steps;j++){let t=j/steps,x=a[0]+t*(b[0]-a[0]),y=a[1]+t*(b[1]-a[1]);pts.push([x,y,surfaceZ(x,y)])}}const end=xy[xy.length-1];pts.push([end[0],end[1],surfaceZ(...end)]);path(pts,r,c,g,6)};
 // Symbolic holographic organ-groups: small luminous scan frames, not biological tissue.
 for(const s of [-1,1]){
  loopXY(s*.115,2.674,.29,.079,.118,.005,core,1,28);
  ell([s*.111,2.671,.299],[.044,.074,.024],core,1,14,22);
  loopXY(s*.081,2.305,.22,.066,.075,.005,core,2,24);
  ell([s*.081,2.305,.228],[.033,.046,.017],core,2,12,20)
 }
 loopXY(0,2.528,.251,.052,.056,.005,core,1,28);
 // Synthetic energy traces follow the actual fused model surface, with independent activation groups.
 outline([[0,3.02],[0,2.85],[0,2.66],[0,2.45],[0,2.17]],.0045,emissive,3);
 for(const s of [-1,1]){
  outline([[0,2.91],[s*.18,2.92],[s*.39,2.95],[s*.49,2.74],[s*.62,2.54],[s*.715,2.34],[s*.817,2.14]],.0043,emissive,3);
  outline([[s*.105,2.21],[s*.14,1.98],[s*.18,1.76],[s*.19,1.45],[s*.202,1.22],[s*.22,.93],[s*.235,.60],[s*.24,.39]],.0044,emissive,3);
  // Face marks and forearm stigmata: separate graphic sequences, projected onto model contours.
  for(let j=0;j<4;j++){const x=s*(.067+j*.023),y=3.455-j*.014;outline([[x,y+.022],[x+s*.010,y+.006],[x-s*.003,y-.014]],.0048,glyphCol,4)}
  const g=s<0?5:6;for(let j=0;j<3;j++){const y=2.42-j*.062,x=s*(.675+j*.034);outline([[x-s*.030,y+.021],[x+s*.019,y],[x-s*.011,y-.035]],.0055,glyphCol,g)}
 }
 for(let i=0;i<3;i++)ringXZ(0,.074-i*.012,0,.52+i*.13,.31+i*.075,.005,i===0?soft:deep,0,64)
}
function shader(type,src){const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh}
function initialize(){try{
 gl=canvas.getContext('webgl',{antialias:true,alpha:true});body();canvas.dataset.vertices=String(V.length/10);canvas.dataset.renderer=gl?'webgl':'canvas-depth';
 if(!gl){software=window.AMC_SOFTWARE_3D.create(canvas,V,'stigma');V.length=0;initialized=true;new ResizeObserver(schedule).observe(stage);return}
 program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,`
 attribute vec3 aPos,aNorm,aCol;attribute float aGroup;
 uniform float uAngle,uScale,uPulse;uniform vec2 uSize,uOrgans,uOrganScale;uniform vec4 uMore;
 varying vec3 vColor;varying float vVisible;
 void main(){
  float c=cos(uAngle),s=sin(uAngle);vec3 p=aPos;
  if(aGroup>.5&&aGroup<2.5){float sc=aGroup<1.5?uOrganScale.x:uOrganScale.y;float center=aGroup<1.5?2.64:2.305;p.x*=sc;p.y=center+(p.y-center)*sc;}
  p-=vec3(0.,1.94,0.);vec3 q=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);vec3 n=normalize(vec3(c*aNorm.x+s*aNorm.z,aNorm.y,-s*aNorm.x+c*aNorm.z));
  gl_Position=vec4(q.x*uScale*2./uSize.x,q.y*uScale*2./uSize.y,-q.z/8.,1.);
  float l=.32+.69*max(dot(n,normalize(vec3(-.66,.63,.49))),0.)+.08*max(dot(n,normalize(vec3(.8,.15,-.5))),0.);
  float rim=pow(1.-abs(n.z),2.)*.13;vec3 col=aCol*l+vec3(.12,.32,.35)*rim;vVisible=1.;
  if(aGroup>.5&&aGroup<2.5){float m=aGroup<1.5?uOrgans.x:uOrgans.y;vVisible=step(.5,m)*step(.02,aGroup<1.5?uOrganScale.x:uOrganScale.y);if(m>1.5)col=vec3(.22,.88,.84)*(.72+.28*l);else col=aCol*(.78+l*.24);}
  if(aGroup>2.5&&aGroup<3.5){vVisible=step(1.-clamp((aPos.y-.1)/3.66,0.,1.),uMore.x)*step(.001,uMore.x);col=vec3(.08,.73,.95)*(.8+.2*uPulse);}
  if(aGroup>3.5){vVisible=step(.45,aGroup<4.5?uMore.y:(aGroup<5.5?uMore.z:uMore.w));col=vec3(.14,.96,.87);}
  vColor=col;
 }`));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,`precision mediump float;varying vec3 vColor;varying float vVisible;void main(){if(vVisible<.5)discard;gl_FragColor=vec4(vColor,1.0);}`));
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(V),gl.STATIC_DRAW);for(const [n,k,off] of [['aPos',3,0],['aNorm',3,12],['aCol',3,24],['aGroup',1,36]]){let a=gl.getAttribLocation(program,n);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,k,gl.FLOAT,false,40,off)}for(const n of ['uAngle','uScale','uSize','uOrgans','uOrganScale','uMore','uPulse'])loc[n]=gl.getUniformLocation(program,n);gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);initialized=true;new ResizeObserver(schedule).observe(stage);
 }catch(e){failed=true;canvas.hidden=true;$('stigma-model-fallback').hidden=false;hotspotLayer.hidden=true;console.warn('Stigma 3D unavailable',e)}}
function schedule(){if(active&&!failed&&!frame&&!document.hidden)frame=requestAnimationFrame(draw)}
function draw(now){frame=0;if(!initialized||!active||failed||document.hidden)return;const w=stage.clientWidth,h=stage.clientHeight;if(w<1||h<1)return;const d=software?Math.min(1.25,740/w,720/h):Math.min(devicePixelRatio||1,1.8);
 if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}scale=Math.min(h/3.91,w/2.25)*.95;
 const rm=reduced(),diff=goalAngle-angle;if(Math.abs(diff)>.002&&!rm&&!software)angle+=diff*.25;else angle=goalAngle;
 const f=busy?clamp((now-startAt)/phaseDuration):0, ease=smooth(f);let organs=[completed<1?1:completed<2?0:2,completed<1?1:completed<2?0:2],organScale=[organs[0]?1:0,organs[1]?1:0],more=[completed>=3?1:0,completed===4?1:0,completed===4?1:0,completed===4?1:0];
 if(busy){
  if(completed===0){organs=[1,1];organScale=[1-smooth(f*1.18),1-smooth((f-.12)*1.22)]}
  if(completed===1){organs=[2,2];organScale=[smooth(f*1.2),smooth((f-.12)*1.22)]}
  if(completed===2)more[0]=smooth(f*1.15);
  if(completed===3){more[1]=smooth(f*3.4);more[2]=smooth((f-.28)*3.4);more[3]=smooth((f-.57)*3.4)}
  const pct=Math.min(99,Math.floor(completed*25+ease*25));$('stigma-percent').textContent=pct+'%';$('stigma-progress-fill').style.width=pct+'%';
 }
 const a=angle+(busy&&!rm&&!software?Math.sin(f*PI)*.06:0),co=Math.cos(a),si=Math.sin(a),pulse=.5+.5*Math.sin(f*PI*4);
 if(software){software.render({right:[co,0,si],up:[0,1,0],near:[-si,0,co],target:[0,1.94,0],scale:scale*d,organs,organScale,more,pulse})}
 else{gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform1f(loc.uAngle,a);gl.uniform1f(loc.uScale,scale);gl.uniform2f(loc.uSize,w,h);gl.uniform2f(loc.uOrgans,...organs);gl.uniform2f(loc.uOrganScale,...organScale);gl.uniform4f(loc.uMore,...more);gl.uniform1f(loc.uPulse,pulse);gl.drawArrays(gl.TRIANGLES,0,V.length/10)}
 if(completed<4){const p=PHASES[completed],b=hotspotLayer.querySelector('button');if(b){const x=co*p.point[0]+si*p.point[2],z=-si*p.point[0]+co*p.point[2];b.style.left=(w/2+x*scale)+'px';b.style.top=(h/2-(p.point[1]-1.94)*scale)+'px';b.hidden=busy||z<-.10}}
 if((busy&&!rm)||(!software&&Math.abs(diff)>.002&&!rm))schedule()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&frame){cancelAnimationFrame(frame);frame=0}else schedule()});canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();failed=true;canvas.hidden=true;$('stigma-model-fallback').hidden=false;hotspotLayer.hidden=true});
window.AMC_STIGMA={connect,setActive,restart,update};update();
})();
