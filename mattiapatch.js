/* Mattia skating laps on the frozen lake (family.js character); tap her for a show-off spin.
   Built from anim/anim-mattia.html. Draws into its own canvas (painting px); village.html composites it into the forest painting before the grade. */
(function(){
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const R0={x:1080,y:760,w:880,h:300};
const ov=document.createElement('canvas');ov.width=R0.w;ov.height=R0.h;const o=ov.getContext('2d');
let pending=0;const IMG={};
function load(name,src){pending++;const im=new Image();im.onload=()=>{IMG[name]=im;pending--};im.src=src}

const TODC=()=>(typeof cur!=='undefined'&&cur)||{glow:1};
/* ---------- shared helpers ---------- */
const PI=Math.PI;
const E={l:t=>t,io:t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,o:t=>1-(1-t)*(1-t),i:t=>t*t,b:t=>{const c=1.7;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)}};
function tr(K,t){if(t<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(t<=K[i][0]){const [t0,v0]=K[i-1],[t1,v1,e]=K[i];return lerp(v0,v1,(E[e||'io'])((t-t0)/(t1-t0)))}return K[K.length-1][1]}
const parts=[];function puff(x,y,n,spread,up,col){for(let i=0;i<n;i++){const a=Math.random()*PI*2;parts.push({x,y,vx:Math.cos(a)*spread*(.4+Math.random()),vy:-up*(.4+Math.random())+Math.sin(a)*spread*.3,t:0,life:.6+Math.random()*.5,r:.8+Math.random()*1.6,col})}}
function drawParts(dt){for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.t+=dt;if(p.t>p.life){parts.splice(i,1);continue}
  p.vy+=150*dt;p.vx*=1-dt*2;p.x+=p.vx*dt;p.y+=p.vy*dt;o.globalAlpha=Math.min(1,(1-p.t/p.life)*2);o.fillStyle=p.col;o.beginPath();o.arc(p.x-R0.x,p.y-R0.y,p.r,0,6.283);o.fill()}o.globalAlpha=1}
function hideHint(){}

/* ---------- Mattia skating laps on the lake (family.js character); tap her for a show-off spin ---------- */
const LAKE={cx:1420,cy:965,rx:240,ry:45,lap:14};
const mat={u:.25,mode:'skate',mt:0,trail:[],face:1};
const SPIN_T=2.4,WOB_T=1.1,BOW_T=1.1;
function matPos(u){const a=u*PI*2;return[LAKE.cx+Math.cos(a)*LAKE.rx,LAKE.cy+Math.sin(a)*LAKE.ry]}
const sizeAt=y=>124+(y-LAKE.cy)*.5;            // a touch bigger when she is nearer
function showOff(){if(mat.mode!=='skate')return;mat.mode='spin';mat.mt=0;hideHint()}
const mk=()=>{const k=document.createElement('canvas');k.width=R0.w;k.height=R0.h;return[k,k.getContext('2d')]};
const [rc,rg]=mk(),[ic,ig]=mk(),[sc,sg2]=mk();
function drawMattia(dt,T){
  mat.mt+=dt;let speed=1,pose='skate',opts={skates:true};
  if(mat.mode==='spin'){const k=mat.mt/SPIN_T;speed=Math.max(0,1-k*4);pose='spin';
    const turns=3.2,ang=turns*PI*2*E.io(Math.min(1,k));mat.ang=ang;
    // never edge-on like a paper cut-out: width only dips to 65%, she turns to face the other way at the narrow point, and streaks sell the speed
    const w=.65+.35*Math.abs(Math.cos(ang));opts.spin=Math.acos(w);opts.face=Math.sin(ang)>=0?1:-1;if(k>=1){mat.mode='wobble';mat.mt=0}}
  else if(mat.mode==='wobble'){const k=mat.mt/WOB_T;speed=0;pose='hit';opts.k=Math.min(1,k);if(k>=1){mat.mode='bow';mat.mt=0}}
  else if(mat.mode==='bow'){const k=mat.mt/BOW_T;speed=Math.min(1,k);pose='stand';opts.expr='happy';opts.lean=-.16*Math.sin(Math.min(1,k*1.4)*PI);if(k>=1){mat.mode='skate';mat.mt=0}}
  mat.u=(mat.u+dt*speed/LAKE.lap)%1;
  const [x,y]=matPos(mat.u),H=sizeAt(y);const vx=-Math.sin(mat.u*PI*2);mat.face=vx>=0?1:-1;if(pose!=='spin')opts.face=mat.face;opts.pose=pose;
  if(speed>.05)mat.trail.push({x,y,t:0});
  // blade marks on the ice
  o.lineCap='round';o.lineWidth=.8;let prev=null;
  for(const p of mat.trail){if(prev&&Math.hypot(p.x-prev.x,p.y-prev.y)<8){o.strokeStyle=`rgba(255,255,255,${.45*(1-p.t/7)})`;o.beginPath();o.moveTo(prev.x-R0.x,prev.y-R0.y+1);o.lineTo(p.x-R0.x,p.y-R0.y+1);o.stroke()}prev=p}
  for(let i=mat.trail.length-1;i>=0;i--){mat.trail[i].t+=dt;if(mat.trail[i].t>7)mat.trail.splice(i,1)}
  // soft reflection in the ice: draw her, flip, fade
  rg.clearRect(0,0,R0.w,R0.h);FAMILY.use(rg);FAMILY.drawPerson(FAMILY.byId.mattia,x-R0.x,y-R0.y,H,T,Object.assign({},opts,{noShadow:true}));
  o.save();o.globalAlpha=.16;o.translate(0,2*(y-R0.y));o.scale(1,-1);o.drawImage(rc,0,0);o.restore();
  // thicker outer ink line so she matches the painting's linework: stamp a dark silhouette round her, then draw her on top
  ig.clearRect(0,0,R0.w,R0.h);FAMILY.use(ig);mat.hit=FAMILY.drawPerson(FAMILY.byId.mattia,x-R0.x,y-R0.y,H,T,opts);
  sg2.clearRect(0,0,R0.w,R0.h);sg2.globalCompositeOperation='source-over';const r=Math.max(.9,H*.011);
  const bx=Math.max(0,Math.floor(x-R0.x-H*.75)),by=Math.max(0,Math.floor(y-R0.y-H*1.2)),bw=Math.min(R0.w-bx,Math.ceil(H*1.5)),bh=Math.min(R0.h-by,Math.ceil(H*1.3)); // only the box around her
  for(let j=0;j<12;j++){const a=j/12*6.283;sg2.drawImage(ic,bx,by,bw,bh,bx+Math.cos(a)*r,by+Math.sin(a)*r,bw,bh)}
  sg2.globalCompositeOperation='source-in';sg2.fillStyle='#3b2a20';sg2.fillRect(0,0,R0.w,R0.h);
  o.drawImage(sc,0,0);o.drawImage(ic,0,0);mat.x=x;mat.y=y;mat.H=H;
  // a little sparkle ring while she spins
  if(mat.mode==='spin'){const k=Math.min(1,mat.mt/SPIN_T),sp=Math.sin(k*PI);o.lineCap='round';
    for(let j=0;j<3;j++){const a0=mat.ang*1.0+j*2.1,rr=H*(.2+.05*j),yy=y-R0.y-H*(.3+.2*j);o.strokeStyle=`rgba(255,255,255,${.65*sp})`;o.lineWidth=1.4;
      o.beginPath();o.ellipse(x-R0.x,yy,rr,rr*.22,0,a0,a0+1.6*sp);o.stroke()}}
  if(mat.mode==='spin'){const k=mat.mt/SPIN_T;o.fillStyle=`rgba(255,255,255,${.8*Math.sin(Math.min(1,k)*PI)})`;
    for(let j=0;j<8;j++){const a=j/8*6.283+T*6,rr=H*.28;o.beginPath();o.arc(x-R0.x+Math.cos(a)*rr,y-R0.y-2+Math.sin(a)*rr*.22,1.1,0,6.283);o.fill()}}}

let T=0;
function update(dt){if(pending)return false;T+=dt;const cur=TODC();
  o.clearRect(0,0,R0.w,R0.h);
    drawMattia(dt,T);
  return true}
function tap(x,y){if(mat.x&&Math.abs(x-mat.x)<mat.H*.32&&y<mat.y+8&&y>mat.y-mat.H*1.05){showOff();return true}return false}
window.MATTIAPATCH={R0,canvas:ov,update,tap,showOff,mat};
})();
