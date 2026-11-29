/* AMC software 3D renderer — orthographic projection + per-pixel depth test.
   Uses the same triangle meshes as WebGL on devices without WebGL. */
(()=>{'use strict';
function create(canvas,vertices,kind){
 const ctx=canvas.getContext('2d',{alpha:true});if(!ctx)throw Error('Canvas 2D unavailable');
 const src=new Float32Array(vertices),n=src.length/10,triCount=n/3;
 const xyz=new Float32Array(n*3),proj=new Float32Array(n*3),shade=new Float32Array(triCount*6),groups=new Int8Array(triCount);
 const isAtlas=kind==='atlas',vcols=isAtlas?null:new Float32Array(n*3);
 for(let i=0,j=0;i<src.length;i+=10,j+=3){xyz[j]=src[i];xyz[j+1]=src[i+1];xyz[j+2]=src[i+2]}
 for(let t=0;t<triCount;t++){
  const i=t*30,j=t*6,ci=isAtlas?3:6,ni=isAtlas?6:3;
  for(let k=0;k<3;k++){shade[j+k]=(src[i+ci+k]+src[i+10+ci+k]+src[i+20+ci+k])/3;shade[j+k+3]=(src[i+ni+k]+src[i+10+ni+k]+src[i+20+ni+k])/3}
  groups[t]=Math.round(src[i+9])
 }
 let image,depth,W=0,H=0;
 const lit=(r,g,b)=>((255<<24)|(Math.min(255,Math.max(0,b*255))<<16)|(Math.min(255,Math.max(0,g*255))<<8)|Math.min(255,Math.max(0,r*255)))>>>0;
 function render(o){
  let w=canvas.width,h=canvas.height;if(w<2||h<2)return;
  if(w!==W||h!==H){W=w;H=h;image=ctx.createImageData(w,h);depth=new Float32Array(w*h)}
  const pixels=new Uint32Array(image.data.buffer);pixels.fill(0);depth.fill(-1e10);
  const R=o.right,U=o.up,N=o.near,T=o.target,S=o.scale;
  const rr=R.map(x=>x*S),uu=U.map(x=>-x*S),ox=w/2-(T[0]*rr[0]+T[1]*rr[1]+T[2]*rr[2]),oy=h/2-(T[0]*uu[0]+T[1]*uu[1]+T[2]*uu[2]),oz=-(T[0]*N[0]+T[1]*N[1]+T[2]*N[2]);
  for(let i=0,k=0;i<xyz.length;i+=3,k+=10){
   let x=xyz[i],y=xyz[i+1],z=xyz[i+2];
   if(!isAtlas){
    const group=src[k+9],nx=src[k+3],ny=src[k+4],nz=src[k+5];
    if(group===1||group===2){const sc=(o.organScale||[1,1])[group-1],cy=group===1?2.64:2.305;x*=sc;y=cy+(y-cy)*sc}
    const rx=nx*R[0]+ny*R[1]+nz*R[2],rz=nx*N[0]+ny*N[1]+nz*N[2],l=.32+.69*Math.max(0,-.66*rx+.63*ny+.49*rz)+.08*Math.max(0,.8*rx+.15*ny-.5*rz),rim=(1-Math.min(1,Math.abs(rz)))**2*.13;
    let r=src[k+6],g=src[k+7],b=src[k+8];
    if(group>=4){r=.14;g=.96;b=.87}else if(group===3){r=.08;g=.73;b=.95;const q=.8+.2*(o.pulse||0);r*=q;g*=q;b*=q}
    else if(group>0&&o.organs[group-1]===2){const q=.72+.28*l;r=.22*q;g=.88*q;b=.84*q}
    else if(group>0){r*=.78+.24*l;g*=.78+.24*l;b*=.78+.24*l}
    else{r=r*l+.12*rim;g=g*l+.32*rim;b=b*l+.35*rim}
    vcols[i]=r;vcols[i+1]=g;vcols[i+2]=b;
   }
   proj[i]=x*rr[0]+y*rr[1]+z*rr[2]+ox;proj[i+1]=x*uu[0]+y*uu[1]+z*uu[2]+oy;proj[i+2]=x*N[0]+y*N[1]+z*N[2]+oz
  }
  for(let t=0;t<triCount;t++){
   let group=groups[t],mode=1;
   if(!isAtlas){if(group===1||group===2){mode=o.organs[group-1];if(!mode||(o.organScale||[1,1])[group-1]<.02)continue}else if(group===3){const y=(xyz[t*9+1]+xyz[t*9+4]+xyz[t*9+7])/3;if(o.more[0]<.001||o.more[0]<1-Math.max(0,Math.min(1,(y-.1)/3.66)))continue}else if(group>=4&&o.more[group-3]<.45)continue}
   const i=t*9,j=t*6;
   const x0=proj[i],y0=proj[i+1],z0=proj[i+2],x1=proj[i+3],y1=proj[i+4],z1=proj[i+5],x2=proj[i+6],y2=proj[i+7],z2=proj[i+8];
   const minX=Math.max(0,Math.ceil(Math.min(x0,x1,x2)-.5)),maxX=Math.min(w-1,Math.floor(Math.max(x0,x1,x2)-.5)),minY=Math.max(0,Math.ceil(Math.min(y0,y1,y2)-.5)),maxY=Math.min(h-1,Math.floor(Math.max(y0,y1,y2)-.5));
   if(maxX<minX||maxY<minY)continue;
   const dx1=x1-x0,dy1=y1-y0,dx2=x2-x0,dy2=y2-y0,d=dx1*dy2-dy1*dx2;if(Math.abs(d)<1e-7)continue;
   let nx=shade[j+3],ny=shade[j+4],nz=shade[j+5],r=shade[j],g=shade[j+1],b=shade[j+2];
   if(isAtlas){const l=(.61+.49*Math.max(0,-.56*nx+.8*ny-.38*nz))*(o.selected>=0&&group>=0?(o.selected===group?1.12:.81):1);r*=l;g*=l;b*=l}
   else{
    const rx=nx*R[0]+ny*R[1]+nz*R[2],rz=nx*N[0]+ny*N[1]+nz*N[2],l=.52+.62*Math.max(0,-.45*rx+.65*ny+.70*rz),rim=(1-Math.min(1,Math.abs(rz)))**2*.18;
    if(group>=4){r=.17;g=.98;b=1}else if(group===3){r=.1;g=.8;b=.95}else if(group>0&&mode===2){const q=.75+.25*l;r=.19*q;g=.91*q;b=.87*q}else if(group>0){r*=.82+.28*l;g*=.82+.28*l;b*=.82+.28*l}else{r=r*l+.12*rim;g=g*l+.27*rim;b=b*l+.29*rim}
   }
   const col=lit(r,g,b),inv=1/d,ax=dy2*inv,ay=-dx2*inv,bx=-dy1*inv,by=dx1*inv,dz1=z1-z0,dz2=z2-z0;
   // Barycentric interpolation, depth tested at pixel centres.
   const cx=minX+.5-x0,cy=minY+.5-y0;
   let a0=ax*cx+ay*cy,b0=bx*cx+by*cy;
   for(let y=minY;y<=maxY;y++,a0+=ay,b0+=by){let a=a0,b=b0,k=y*w+minX;for(let x=minX;x<=maxX;x++,k++,a+=ax,b+=bx){if(a<-.00001||b<-.00001||a+b>1.00001)continue;const z=z0+a*dz1+b*dz2;if(z>=depth[k]){depth[k]=z;if(isAtlas)pixels[k]=col;else{const c=1-a-b;pixels[k]=lit(c*vcols[i]+a*vcols[i+3]+b*vcols[i+6],c*vcols[i+1]+a*vcols[i+4]+b*vcols[i+7],c*vcols[i+2]+a*vcols[i+5]+b*vcols[i+8])}}}}
  }
  ctx.putImageData(image,0,0);
 }
 return{render}
}
window.AMC_SOFTWARE_3D={create};
})();
