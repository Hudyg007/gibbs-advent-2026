/* Christmas Eve Santa flyover (from anim-santa.html, approved by Hudson).
   Drawn in village painting px into its own canvas; village.html uploads it as a texture and composites it after the grade with a time-of-day tint. */
(function(){
const IMG_W=2752,IMG_H=1536,IMG_R=IMG_W/IMG_H;
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const D=Math.PI/180;
function rnd(s){const x=Math.sin(s*127.1)*43758.5453;return x-Math.floor(x)}
/* ---------- the animated patch of painting (painting pixels, follows the action) ---------- */
const OVW=1100,OVH=720;const R0={x:0,y:0,w:OVW,h:OVH};
const ov=document.createElement('canvas');ov.width=OVW;ov.height=OVH;const o=ov.getContext('2d');
/* ---------- the flight path (painting px): in over the hills, across the moon, a swoop down to the chimney, away over the rooftops ---------- */
const CTRL=[[3350,250],[2850,215],[2380,180],[2030,200],[1885,222],[1805,290],[1742,380],[1690,400],[1560,402],[1420,396],[1290,372],[1130,256],[960,158],[770,20],[520,-170],[180,-420]];
const PATH=(()=>{const pts=[];const P=i=>CTRL[clamp(i,0,CTRL.length-1)];
  for(let i=0;i<CTRL.length-1;i++){const p0=P(i-1),p1=P(i),p2=P(i+1),p3=P(i+2);
    for(let k=0;k<40;k++){const t=k/40,t2=t*t,t3=t2*t;pts.push([0,1].map(j=>.5*((2*p1[j])+(-p0[j]+p2[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t2+(-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t3)))}}
  pts.push(CTRL[CTRL.length-1]);const S=[0];for(let i=1;i<pts.length;i++)S.push(S[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
  let hi=0,best=1e9;pts.forEach((p,i)=>{const d=Math.hypot(p[0]-1690,p[1]-400);if(d<best){best=d;hi=i}});
  let mi=0;best=1e9;pts.forEach((p,i)=>{const d=Math.hypot(p[0]-2030,p[1]-200);if(d<best){best=d;mi=i}});
  return{pts,S,L:S[S.length-1],sHover:S[hi],sMoon:S[mi]}})();
function at(s){const {pts,S,L}=PATH;let x,y,a;
  if(s<=0){const d=[pts[1][0]-pts[0][0],pts[1][1]-pts[0][1]],n=Math.hypot(...d);x=pts[0][0]+d[0]/n*s;y=pts[0][1]+d[1]/n*s;a=Math.atan2(-d[1],-d[0])}
  else if(s>=L){const m=pts.length-1,d=[pts[m][0]-pts[m-1][0],pts[m][1]-pts[m-1][1]],n=Math.hypot(...d);x=pts[m][0]+d[0]/n*(s-L);y=pts[m][1]+d[1]/n*(s-L);a=Math.atan2(-d[1],-d[0])}
  else{let lo=0,hi=S.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(S[m]<=s)lo=m;else hi=m}const k=(s-S[lo])/(S[hi]-S[lo]);x=lerp(pts[lo][0],pts[hi][0],k);y=lerp(pts[lo][1],pts[hi][1],k);
    const i0=Math.max(0,lo-3),i1=Math.min(S.length-1,hi+3);a=Math.atan2(-(pts[i1][1]-pts[i0][1]),-(pts[i1][0]-pts[i0][0]))}
  return{x,y,a}}

/* speed along the path (px/s): steady, a slow drift across the moon, a fast swoop, a hard stop, the hover, a little back-up, then away */
function vel(t){
  if(t<2.0)return 540;if(t<2.6)return lerp(540,210,ease((t-2)/.6));if(t<3.15)return 210;if(t<3.55)return lerp(210,600,ease((t-3.15)/.4));
  if(t<4.12)return 600;if(t<4.34)return 600*Math.pow(1-(t-4.12)/.22,2);
  if(t<12.75)return 0;if(t<13.0)return -55*Math.sin((t-12.75)/.25*Math.PI);if(t<15.6)return 1250*Math.pow(clamp((t-13)/1.6,0,1),1.6);return 1250}
const STEP=1/240,SPOS=(()=>{const a=[0];let s=0;for(let i=1;i*STEP<=17;i++){s+=vel((i-.5)*STEP)*STEP;a.push(s)}return a})();
const S_OFF=PATH.sHover-SPOS[Math.round(4.34/STEP)];
function sAt(t){const i=clamp(t/STEP,0,SPOS.length-1),i0=Math.floor(i),i1=Math.min(SPOS.length-1,i0+1);return S_OFF+lerp(SPOS[i0],SPOS[i1],i-i0)}

/* ---------- keyframe tracks [time, value, easing of the segment that ends here] ---------- */
const E={l:t=>t,io:ease,o:t=>1-Math.pow(1-t,3),i:t=>t*t*t,b:t=>{const c=1.9;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)},h:t=>0};
function tr(K,t){if(t<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(t<=K[i][0]){const a=K[i-1],b=K[i];return a[1]+(b[1]-a[1])*E[b[2]||'io']((t-a[0])/(b[0]-a[0]))}return K[K.length-1][1]}
function trP(K,t){if(t<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(t<=K[i][0]){const a=K[i-1],b=K[i];const k=E[b[2]||'io']((t-a[0])/(b[0]-a[0]));return[lerp(a[1][0],b[1][0],k),lerp(a[1][1],b[1][1],k)]}return K[K.length-1][1]}
const spring=(t,t0,f=9,d=3.5)=>t<t0?0:Math.exp(-d*(t-t0))*Math.sin(f*(t-t0)); // a damped wobble starting at t0
const pulseAt=(t,t0,dur)=>t<t0||t>t0+dur?0:Math.sin((t-t0)/dur*Math.PI);

const BRAKE=4.12,HAT_OFF=4.2,HAT_ON_DEER=4.88,RELEASE=6.02,LAND=6.66,DROP=8.62,POMF=8.95,HAT_BACK=11.12,HAT_HOME=11.8,END=16.6;
const RIM={x:1697,y:517,l:1681,r:1714},HOUSE=[1488,540,1700,850];

// Santa's near-arm hand targets (in Santa's own coordinates) through the scene
const HAND=[[0,[-7,-15]],[1.9,[-7,-15]],[2.15,[7,-60],'o'],[3.3,[7,-60]],[3.6,[-7,-15]],
  [4.12,[-7,-15]],[4.2,[-20,-22],'o'],[4.6,[-7,-15]],
  [5.05,[-7,-15]],[5.4,[25,-28]],[5.6,[25,-28]],[5.75,[12,-38]],[5.95,[14,-58],'o'],[RELEASE,[-24,-24],'o'],[6.3,[-16,-18]],
  [6.95,[-16,-18]],[7.05,[-18,-36],'o'],[7.55,[-18,-36]],[7.75,[-14,-20]],
  [DROP+.25,[-14,-20]],[POMF+.05,[10,-64],'o'],[9.25,[11,-55]],[9.4,[10,-64]],[9.6,[11,-55]],[9.8,[10,-64]],[10.0,[-8,-30]],
  [10.15,[5,-62]],[10.25,[5,-58]],[10.35,[5,-62]],[10.45,[5,-58]],[10.7,[5,-60]],[10.9,[-9,-22]],
  [HAT_HOME,[-9,-22]],[12.0,[-18,-44],'o'],[12.6,[-18,-44]],[12.8,[-7,-15]]];
const LEAN=[[0,0],[RELEASE-.35,0],[RELEASE-.1,.16],[RELEASE+.05,-.2,'o'],[6.5,-.12],[7.0,-.12],[7.1,.14,'o'],[7.55,.1],[7.8,-.16],[DROP+.3,-.18],[POMF,0],[10.6,0],[10.75,.08],[11.3,0]];
const HEADT=[[0,0],[5.0,0],[5.2,.15],[5.6,.15],[5.8,-.05],[RELEASE+.1,-.3],[7.0,-.3],[7.1,.1,'o'],[7.55,.1],[7.8,-.35],[DROP+.3,-.4],[POMF,.05,'o'],[10.5,.05],[10.6,.22,'o'],[10.75,-.2,'o'],[10.9,.18,'o'],[11.05,-.1],[11.5,-.1],[11.7,.05]];

/* ---------- the rig: everything is a pure function of the show clock, so any moment can be checked ---------- */
const M0=new DOMMatrix();
function mt(x,y,a=0,sx=1,sy=1){return new DOMMatrix().translateSelf(x,y).rotateSelf(a/D).scaleSelf(sx,sy)}
function pt(M,x,y){const p=M.transformPoint(new DOMPoint(x,y));return[p.x,p.y]}
const DEER=[{d:96,ph:0},{d:172,ph:1.9},{d:248,ph:3.7,lead:1}];
function rig(t,lite){
  const R={t};const s=sAt(t),v=vel(t);
  const bp=t-BRAKE;const comp=bp<0?0:bp<.12?ease(bp/.12):Math.exp(-3.2*(bp-.12))*Math.cos(9.5*(bp-.12)); // the pile-up on the hard stop
  const go=t>12.75?Math.sin(clamp((t-12.75)/.6,0,1)*Math.PI)*(t<13?-.5:1):0;
  const spacing=1-.34*comp+.14*go;
  const hover=clamp((t-4.2)/.6,0,1)*(1-clamp((t-12.8)/.4,0,1));
  const bobW=t*(hover?2.3:4.2);
  // sleigh
  const P=at(s);let a=clamp(P.a,-.55,.55)*.8;a+= .22*comp+spring(t,13.0,7,3)*.1;
  const dip=t>12.6&&t<13.05?Math.sin((t-12.6)/.45*Math.PI)*9:0;
  const sx=P.x+Math.sin(t*1.3)*2.5*hover,sy=P.y+Math.sin(bobW)*(2+3*hover)+dip;
  const stretch=clamp(v/1250,0,1)*.12;
  R.sleigh={M:mt(sx,sy,a,1+stretch*.5,1-stretch*.3),x:sx,y:sy,a,v,comp};
  // santa
  const lurch=-.35*comp*(comp>0?1:.6);
  const laugh=t>HAT_HOME+.1&&t<12.6?Math.abs(Math.sin((t-HAT_HOME-.1)*14))*Math.exp(-(t-HAT_HOME-.1)*1.6):0;
  const land=t>HAT_HOME?Math.exp(-(t-HAT_HOME)*9)*Math.sin((t-HAT_HOME)*30)*.5:0;
  const pump=t>POMF&&t<9.9?Math.abs(Math.sin((t-POMF)*10.5))*Math.exp(-(t-POMF)*1.5):0;
  R.santa={body:tr(LEAN,t)+lurch,head:tr(HEADT,t)+(t>4.12&&t<4.6?-.3*comp:0),hand:trP(HAND,t),sq:1-laugh*.07-land*.14-pump*.05,
    wave:(t>2.15&&t<3.3)?Math.sin((t-2.15)*16)*5:0,eyes:(t>7.0&&t<7.6)||(t>10.45&&t<11.0)?'wide':(t>POMF&&t<9.9)||(t>HAT_HOME+.05&&t<12.6)?'happy':'dot',
    cheeks:t>7.02&&t<7.6,mouth:(t>7.02&&t<7.6)?'o':(t>POMF&&t<9.9)||laugh>.05?'open':'smile'};
  // reindeer, each following the path ahead of the sleigh, with the bob travelling down the line
  R.deer=DEER.map((dd,i)=>{const ds=s+dd.d*spacing;const Q=at(ds);let qa=clamp(Q.a,-.6,.6)*.85;
    const bob=Math.sin(bobW-(i+1)*.9)*(2.5+3*hover);
    const brake=comp>0?comp:0;qa+=.18*brake*(1+i*.2)-spring(t,BRAKE+.18,8,3)*.05;
    const st2=clamp(v/1250,0,1)*.16-.08*brake;
    const gal=t*(hover?5.2:9.5)+dd.ph+(t>12.9?(t-12.9)*6:0);
    let head=Math.sin(gal*.5+i)*.05;let flip=0;
    if(dd.lead){head+= -.25*pulseAt(t,HAT_ON_DEER,.25);
      // looks back at Santa wearing the hat, the toss, then turns round again
      if(t>10.55&&t<11.45){const k=t<10.75?(t-10.55)/.2:t>11.25?(11.45-t)/.2:1;flip=clamp(k,0,1)}
      head+= t>10.9&&t<11.25?tr([[10.9,0],[11.02,.28],[11.12,-.55,'o'],[11.25,0]],t):0}
    return{M:mt(Q.x,Q.y+bob,qa,1+st2,1-st2*.55),x:Q.x,y:Q.y+bob,a:qa,gal,brake,head,flip,lead:dd.lead,i}});
  // where the hat and present live, worked out from the parts they hang on
  R.anchor={};
  const SM=santaMat(R);const HM=headMat(SM,R.santa);R.anchor.headTop=pt(HM,1,-55);R.anchor.hand=pt(SM,...handPos(R.santa));
  const L=R.deer[2];const LH=deerHeadMat(L);R.anchor.antler=pt(LH,-21,-52);R.anchor.leadHead=pt(LH,-32,-31);
  R.SM=SM;R.HM=HM;if(lite)return R;
  // hat
  const hatSpin=(k,n)=>k*n*6.283;
  if(t<HAT_OFF||t>=HAT_HOME)R.hat={mode:'head',sq:t>=HAT_HOME?1-Math.exp(-(t-HAT_HOME)*8)*Math.cos((t-HAT_HOME)*28)*.35:1};
  else if(t<HAT_ON_DEER){const k=(t-HAT_OFF)/(HAT_ON_DEER-HAT_OFF);const A=rig.cache.hatA||(rig.cache.hatA=rigAt(HAT_OFF).anchor.headTop);const B=R.anchor.antler;
    R.hat={mode:'fly',x:lerp(A[0],B[0],k),y:lerp(A[1],B[1],E.o(k)*.6+k*.4)-Math.sin(k*Math.PI)*42,a:-hatSpin(E.o(k),1.25)}}
  else if(t<HAT_BACK){const sw=spring(t,HAT_ON_DEER,8,2)*.9+Math.sin(t*3.1)*.12+ (t>10.9?tr([[10.9,0],[11.02,-.4],[11.12,.8]],t):0);R.hat={mode:'deer',x:R.anchor.antler[0],y:R.anchor.antler[1],a:sw+L.a}}
  else{const k=(t-HAT_BACK)/(HAT_HOME-HAT_BACK);const A=rig.cache.hatB||(rig.cache.hatB=rigAt(HAT_BACK-.001).anchor.antler);const B=R.anchor.headTop;
    R.hat={mode:'fly',x:lerp(A[0],B[0],ease(k)),y:lerp(A[1],B[1],k)-Math.sin(k*Math.PI)*55,a:hatSpin(ease(k),1)}}
  // present
  if(t<5.55||t>9.2)R.gift=null;
  else if(t<RELEASE)R.gift={mode:'hand',x:R.anchor.hand[0],y:R.anchor.hand[1],a:-.3};
  else if(t<LAND){const k=(t-RELEASE)/(LAND-RELEASE);const A=rig.cache.giftA||(rig.cache.giftA=rigAt(RELEASE).anchor.hand);
    R.gift={mode:'fly',x:lerp(A[0],RIM.l+1,k),y:lerp(A[1]+8,RIM.y,k*k)-Math.sin(k*Math.PI)*40,a:-k*2.25*6.283+.3*k}}
  else if(t<DROP){const hop=t<6.92?Math.sin((t-LAND)/.26*Math.PI)*10:0;
    const th=tr([[LAND,.45],[6.92,-.18],[7.17,-.6,'o'],[7.3,-.6],[7.55,.32],[7.78,-.2],[7.96,.1],[8.1,-.03],[8.2,0],[8.55,0],[DROP,.06]],t);
    R.gift={mode:'rim',x:RIM.l+1,y:RIM.y-hop,a:th}}
  else{const k=clamp((t-DROP)/.3,0,1);R.gift={mode:'drop',x:lerp(RIM.l+1,RIM.x-2,ease(Math.min(1,k*1.6))),y:RIM.y+k*k*34,a:lerp(.06,1.5,E.i(Math.min(1,k*1.4)))}}
  R.pulse=clamp((t-POMF)/.25,0,1)*clamp(1-(t-POMF-1.6)/1.2,0,1);
  return R}
rig.cache={};
function rigAt(t){return rig(t,true)}

/* ---------- painterly drawing helpers: watercolour wash, paper grain, navy-brown ink ---------- */
const INK='rgba(34,24,28,.9)';
const GRAIN=(()=>{const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d');const d=x.createImageData(96,96);
  for(let i=0;i<96*96;i++){const n=212+rnd(i*.37)*43;d.data[i*4]=n;d.data[i*4+1]=n;d.data[i*4+2]=n;d.data[i*4+3]=255}x.putImageData(d,0,0);return o.createPattern(c,'repeat')})();
function wash(build,base,shade,box,lw=1.7,inkA=.9){
  o.beginPath();build();o.fillStyle=base;o.fill();
  o.save();o.clip();const [x0,y0,x1,y1]=box;
  const gr=o.createLinearGradient(x0,y0,x1,y1);gr.addColorStop(0,'rgba(255,250,240,.3)');gr.addColorStop(.42,'rgba(255,255,255,0)');gr.addColorStop(1,shade);
  o.fillStyle=gr;o.fillRect(x0-3,y0-3,x1-x0+6,y1-y0+6);
  o.globalCompositeOperation='multiply';o.fillStyle=GRAIN;o.fillRect(x0-3,y0-3,x1-x0+6,y1-y0+6);o.restore();
  if(lw>0){o.beginPath();build();o.lineWidth=lw;o.strokeStyle=`rgba(34,24,28,${inkA})`;o.lineJoin='round';o.lineCap='round';o.stroke()}}
function blob(x,y,rx,ry,seed,n=8){const P=[];for(let i=0;i<n;i++){const a=i/n*6.283;const k=1+.22*(rnd(seed+i)-.5);P.push([x+Math.cos(a)*rx*k,y+Math.sin(a)*ry*k])}
  for(let i=0;i<=n;i++){const a=P[i%n],b=P[(i+1)%n];const m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(i===0)o.moveTo(m[0],m[1]);else o.quadraticCurveTo(a[0],a[1],m[0],m[1])}o.closePath()}
function scallop(x,y,rx,ry,n,seed){// a fluffy cloud-edged shape (beards, fur trim, smoke)
  o.moveTo(x+rx,y);for(let i=1;i<=n;i++){const a0=(i-1)/n*6.283,a1=i/n*6.283,am=(a0+a1)/2;const k=1.18+.1*rnd(seed+i);o.quadraticCurveTo(x+Math.cos(am)*rx*k,y+Math.sin(am)*ry*k,x+Math.cos(a1)*rx,y+Math.sin(a1)*ry)}o.closePath()}
function limb(x0,y0,x1,y1,x2,y2,col,w,ink=1.25){o.lineCap='round';o.lineJoin='round';o.beginPath();o.moveTo(x0,y0);o.lineTo(x1,y1);o.lineTo(x2,y2);o.strokeStyle=INK;o.lineWidth=w+ink*2;o.stroke();o.strokeStyle=col;o.lineWidth=w;o.stroke()}
function ik(sx,sy,tx,ty,l1,l2,bend){let dx=tx-sx,dy=ty-sy,d=Math.hypot(dx,dy);const m=l1+l2-.01;if(d>m){dx*=m/d;dy*=m/d;d=m}
  const a=Math.atan2(dy,dx),c=clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1),b=Math.acos(c)*bend;return[sx+Math.cos(a+b)*l1,sy+Math.sin(a+b)*l1,sx+dx,sy+dy]}
function setM(M){o.setTransform(new DOMMatrix([1,0,0,1,-R0.x,-R0.y]).multiply(M))}
function star4(x,y,r){o.beginPath();o.moveTo(x,y-r);o.quadraticCurveTo(x+r*.18,y-r*.18,x+r,y);o.quadraticCurveTo(x+r*.18,y+r*.18,x,y+r);o.quadraticCurveTo(x-r*.18,y+r*.18,x-r,y);o.quadraticCurveTo(x-r*.18,y-r*.18,x,y-r);o.fill()}

/* ---------- colours (picked from the painting) ---------- */
const C={red:'#c3313a',redSh:'rgba(96,14,24,.6)',fur:'#f7f3ec',furSh:'rgba(140,160,196,.55)',skin:'#f2c4a0',skinSh:'rgba(176,104,80,.5)',
  deer:'#9c6538',deerSh:'rgba(70,38,16,.6)',deerFar:'#7b4a26',belly:'#eddcc0',antler:'#cfae7f',sleigh:'#b8262f',sleighSh:'rgba(80,8,16,.62)',gold:'#e9bc4e',goldDk:'#a9792a',
  sack:'#8d6b40',sackSh:'rgba(62,40,18,.6)',mitt:'#2f6a41',gift:'#2f7d4a',ribbon:'#f2c64e',boot:'#2a2222'};

/* ---------- Santa (in sleigh coordinates: sleigh faces left, origin at its middle) ---------- */
const SH=[8,-31];
function santaMat(R){return R.sleigh.M.multiply(mt(8,-7,R.santa.body,1.22,1.22*R.santa.sq))}
function headMat(SM,S){return SM.multiply(mt(1,-36,S.head,1.15,1.15)).multiply(mt(-1,36))}
function handPos(S){const [hx,hy]=S.hand;const [,, fx,fy]=ik(SH[0]-8,SH[1]+7,hx+(S.wave||0)*.6,hy+(S.wave?Math.abs(S.wave)*.3:0),12.5,12.5,-1);return[fx,fy]}
function drawSanta(R){const S=R.santa;const SM=R.SM;
  // far arm holding the reins
  setM(SM);limb(-6,-22,-14,-14,-19,-9,'#9a2029',5.2);o.fillStyle=C.mitt;o.strokeStyle=INK;o.lineWidth=1.2;o.beginPath();o.arc(-19.5,-9,3.2,0,6.283);o.fill();o.stroke();
  // body: a round red coat with a white fur front
  wash(()=>{o.moveTo(-14,4);o.bezierCurveTo(-19,-14,-12,-32,1,-34);o.bezierCurveTo(15,-35,21,-20,19,4);o.closePath()},C.red,C.redSh,[-18,-34,20,4]);
  wash(()=>{o.moveTo(-9,-30);o.bezierCurveTo(-12,-18,-12,-6,-11,4);o.lineTo(-5,4);o.bezierCurveTo(-6,-8,-5,-20,-3,-31);o.closePath()},C.fur,C.furSh,[-12,-31,-3,4],1.2,.75);
  // head
  const HM=R.HM;setM(HM);
  o.save();// white hair at the back
  wash(()=>{blob(6,-46,6,6.5,11,7)},C.fur,C.furSh,[0,-53,12,-40],1.2,.7);
  wash(()=>{o.ellipse(0,-48,8.6,9.2,0,0,6.283)},C.skin,C.skinSh,[-9,-57,9,-39],1.3);
  o.restore();
  // beard and moustache
  wash(()=>{scallop(-2,-38,10.5,9.5,9,3)},C.fur,C.furSh,[-12,-48,9,-28],1.3,.8);
  o.fillStyle='rgba(232,110,100,.55)';o.beginPath();o.ellipse(-5.5,-46,2.6,2,0,0,6.283);o.fill();
  // eyes
  o.strokeStyle=INK;o.fillStyle='rgb(34,24,28)';o.lineWidth=1.2;
  if(S.eyes==='wide'){o.fillStyle='#fff';o.beginPath();o.ellipse(-4.2,-51,2.3,2.8,0,0,6.283);o.fill();o.stroke();o.fillStyle='rgb(34,24,28)';o.beginPath();o.arc(-4.8,-51,1.1,0,6.283);o.fill()}
  else if(S.eyes==='happy'){o.beginPath();o.arc(-4.2,-50,1.9,Math.PI*1.15,Math.PI*1.9);o.stroke()}
  else{o.beginPath();o.ellipse(-4.4,-51,1.1,1.4,0,0,6.283);o.fill()}
  o.strokeStyle='rgba(240,240,236,1)';o.lineWidth=1.8;o.beginPath();o.moveTo(-7,-54.5);o.quadraticCurveTo(-4,-56.5,-1.5,-55);o.stroke();
  wash(()=>{o.moveTo(-3,-44);o.bezierCurveTo(-6,-46.5,-11,-45.5,-13,-41.5);o.bezierCurveTo(-9.5,-43,-6,-41,-3,-41.8);o.bezierCurveTo(0,-41,3,-42.5,5.5,-41);o.bezierCurveTo(4.5,-45,0,-46.5,-3,-44);o.closePath()},C.fur,C.furSh,[-13,-46,6,-41],1.1,.75);
  // mouth
  if(S.mouth!=='smile'){o.fillStyle='#5a1a1e';o.beginPath();if(S.mouth==='o')o.ellipse(-3,-37.5,1.8,2.4,0,0,6.283);else o.ellipse(-2.5,-37.5,3,2,0,0,Math.PI);o.fill()}
  wash(()=>{o.arc(-8.6,-47.5,2.6,0,6.283)},'#eba08c','rgba(170,80,70,.5)',[-11,-50,-6,-45],1.1);
  if(S.cheeks){setM(SM);}
  // the hat on his head
  if(R.hat.mode==='head'){setM(HM.multiply(mt(1,-55,0,1+(1-R.hat.sq)*.6,R.hat.sq)));drawHat(R.t,R.sleigh.v)}
  // near arm
  setM(SM);const [hx,hy]=S.hand;const [ex,ey,fx,fy]=ik(SH[0],SH[1],hx+S.wave*.6,hy+(S.wave?Math.abs(S.wave)*.3:0),12.5,12.5,-1);
  limb(SH[0],SH[1],ex,ey,fx,fy,C.red,6.2,1.3);
  o.fillStyle=C.fur;o.strokeStyle=INK;o.lineWidth=1.1;const ca=Math.atan2(fy-ey,fx-ex);o.save();o.translate(lerp(ex,fx,.78),lerp(ey,fy,.78));o.rotate(ca);o.beginPath();o.ellipse(0,0,2.4,4.2,0,0,6.283);o.fill();o.stroke();o.restore();
  if(!(R.gift&&R.gift.mode==='hand')){o.fillStyle=C.mitt;o.beginPath();o.arc(fx,fy,3.6,0,6.283);o.fill();o.stroke()}
  // thumbs-up after the hat lands
  if(R.t>12.0&&R.t<12.6){o.beginPath();o.ellipse(fx-.5,fy-4.2,1.5,2.6,-.2,0,6.283);o.fill();o.stroke()}
}
function drawHat(t,v){// origin: middle of the fur band. The tip trails behind with speed and wobbles
  const flop=clamp(v/900,0,1)*.35+Math.sin(t*5)*.05;
  const tipx=15+flop*6,tipy=-17+flop*9;
  wash(()=>{o.moveTo(-9,-1);o.bezierCurveTo(-7,-12,2,-21,tipx-3,tipy-2);o.bezierCurveTo(tipx+2,tipy,tipx+3,tipy+3,tipx+2,tipy+6);o.bezierCurveTo(tipx-3,tipy+4,7,-8,10,-1);o.closePath()},C.red,C.redSh,[-9,-20,tipx+3,0]);
  wash(()=>{o.moveTo(-10.5,-2.5);o.bezierCurveTo(-4,-5.5,5,-5.5,11.5,-2.5);o.bezierCurveTo(12.5,0,12,2,11,3);o.bezierCurveTo(4,.5,-4,.5,-10.5,3);o.bezierCurveTo(-12,1,-11.8,-1,-10.5,-2.5);o.closePath()},C.fur,C.furSh,[-11,-6,12,3],1.2,.8);
  wash(()=>{blob(tipx+2.5,tipy+6.5,3.8,3.6,5,7)},C.fur,C.furSh,[tipx-2,tipy+2,tipx+7,tipy+11],1.1,.8)}

/* ---------- sleigh ---------- */
function drawSleighBack(R){setM(R.sleigh.M);
  // runners and struts
  o.lineCap='round';const run=()=>{o.beginPath();o.moveTo(50,25);o.lineTo(-44,25);o.bezierCurveTo(-58,25,-66,18,-62,9);o.bezierCurveTo(-60,4,-54,5,-55,10)};
  [[-26,12,-26,25],[28,12,30,25]].forEach(([a,b,c,d])=>{o.beginPath();o.moveTo(a,b);o.lineTo(c,d);o.strokeStyle=INK;o.lineWidth=5.2;o.stroke();o.strokeStyle=C.goldDk;o.lineWidth=3;o.stroke()});
  run();o.strokeStyle=INK;o.lineWidth=5.6;o.stroke();run();o.strokeStyle=C.gold;o.lineWidth=3.2;o.stroke();
  run();o.strokeStyle='rgba(255,246,210,.6)';o.lineWidth=1;o.stroke();
  // high seat back behind Santa
  wash(()=>{o.moveTo(30,-6);o.bezierCurveTo(30,-26,44,-36,54,-30);o.bezierCurveTo(60,-26,58,-14,54,-6);o.closePath()},'#9e1f28',C.sleighSh,[30,-36,60,-6]);
  // the sack of presents
  wash(()=>{blob(33,-22,15,15,21,8)},C.sack,C.sackSh,[18,-37,48,-7]);
  o.save();o.translate(26,-38);o.rotate(-.35);wash(()=>{o.rect(-5,-5,10,9)},'#2f6fb5','rgba(20,30,70,.5)',[-5,-5,5,4],1.1);o.fillStyle=C.ribbon;o.fillRect(-1,-5,2,9);o.restore();
  o.save();o.translate(38,-39);o.rotate(.3);wash(()=>{o.rect(-4.5,-4,9,8)},'#d24a5a','rgba(90,20,30,.5)',[-4.5,-4,4.5,4],1.1);o.fillStyle='#f7f0dc';o.fillRect(-4.5,-1,9,1.8);o.restore();
  wash(()=>{o.moveTo(30,-36);o.quadraticCurveTo(33,-41,37,-36);o.closePath()},C.sack,C.sackSh,[30,-41,37,-35],1.1)}
function drawSleighFront(R){setM(R.sleigh.M);
  wash(()=>{o.moveTo(53,-24);o.bezierCurveTo(63,-15,61,6,48,13);o.lineTo(-28,13);o.bezierCurveTo(-46,13,-58,2,-58,-12);o.bezierCurveTo(-58,-25,-44,-29,-40,-21);
    o.bezierCurveTo(-37,-15,-43,-11,-47,-15);o.bezierCurveTo(-44,-7,-34,-7,-22,-7);o.bezierCurveTo(0,-7,24,-9,40,-15);o.bezierCurveTo(46,-18,49,-23,53,-24);o.closePath()},C.sleigh,C.sleighSh,[-58,-28,60,14],1.9);
  // gold scrollwork
  o.lineCap='round';o.strokeStyle=C.gold;o.lineWidth=2;o.beginPath();o.moveTo(-36,3);o.bezierCurveTo(-20,6,20,6,46,1);o.stroke();
  o.beginPath();o.moveTo(-36,3);o.bezierCurveTo(-46,1,-50,-8,-45,-10);o.stroke();
  o.fillStyle=C.gold;[[34,-3],[18,-1.5],[2,-1],[-14,-1]].forEach(([x,y])=>{o.beginPath();o.ellipse(x-3,y,2.6,1.3,-.5,0,6.283);o.ellipse(x+3,y,2.6,1.3,.5,0,6.283);o.fill();o.beginPath();o.arc(x,y,1.3,0,6.283);o.fill()});
  o.strokeStyle='rgba(255,236,200,.35)';o.lineWidth=1.2;o.beginPath();o.moveTo(-54,-14);o.bezierCurveTo(-54,-22,-47,-25,-43,-22);o.stroke()}

/* ---------- reindeer (faces left, origin mid-body) ---------- */
function deerHeadMat(Dd){return Dd.M.multiply(mt(-20,-9,Dd.head)).multiply(mt(20,9))}
function legs(Dd,far){const g=Dd.gal+(far?.55:0),b=Dd.brake;const col=far?C.deerFar:C.deer;
  // flying gallop: fronts reach forward and tuck, hinds kick back and tuck. On the hard stop they splay forward.
  const fa=lerp(.95+.55*Math.sin(g),1.35,b),ff=lerp(.25+1.05*(.5+.5*Math.sin(g+1.4)),.1,b);
  const ha=lerp(-.95+.5*Math.sin(g+Math.PI),.45,b),hf=lerp(.2+.95*(.5+.5*Math.sin(g+Math.PI+1.2)),.35,b);
  const leg=(x,y,a1,a2,l1,l2)=>{const kx=x-Math.sin(a1)*l1,ky=y+Math.cos(a1)*l1,fx=kx-Math.sin(a2)*l2,fy=ky+Math.cos(a2)*l2;limb(x,y,kx,ky,fx,fy,col,4.3,1.2);
    o.fillStyle='#3a2a20';o.beginPath();o.ellipse(fx,fy,2.6,1.9,a2,0,6.283);o.fill()};
  leg(-15+(far?2:0),3,fa,fa-ff,11,11);leg(17+(far?2:0),1,ha,ha+hf,11.5,11)}
function drawDeer(Dd){setM(Dd.M);
  legs(Dd,true);
  // tail tuft
  wash(()=>{blob(29,-10,3.6,4.2,Dd.i*7+3,6)},C.belly,'rgba(150,120,90,.5)',[25,-15,33,-6],1.1,.8);
  // body
  wash(()=>{o.moveTo(-24,-4);o.bezierCurveTo(-26,-14,-14,-17,0,-16);o.bezierCurveTo(14,-16,26,-15,28,-6);o.bezierCurveTo(30,2,24,9,14,9);o.bezierCurveTo(2,10,-10,10,-18,8);o.bezierCurveTo(-25,6,-26,2,-24,-4);o.closePath()},C.deer,C.deerSh,[-26,-17,30,10],1.8);
  o.save();o.beginPath();o.moveTo(-24,-4);o.bezierCurveTo(-26,-14,-14,-17,0,-16);o.bezierCurveTo(14,-16,26,-15,28,-6);o.bezierCurveTo(30,2,24,9,14,9);o.bezierCurveTo(2,10,-10,10,-18,8);o.bezierCurveTo(-25,6,-26,2,-24,-4);o.clip();
  o.fillStyle='rgba(237,220,192,.95)';o.beginPath();o.ellipse(0,8.5,17,4.2,0,0,6.283);o.fill();o.restore();
  legs(Dd,false);
  // harness: red collar with a gold bell that swings
  o.lineCap='round';o.strokeStyle=INK;o.lineWidth=5.2;o.beginPath();o.moveTo(-19,-13);o.quadraticCurveTo(-21,-3,-16,7);o.stroke();o.strokeStyle='#b52630';o.lineWidth=3.2;o.stroke();
  o.strokeStyle=INK;o.lineWidth=3.6;o.beginPath();o.moveTo(-16,-12);o.lineTo(24,-12);o.stroke();o.strokeStyle='#b52630';o.lineWidth=2;o.stroke();
  const bs=Math.sin(Dd.gal*2)*.5;o.save();o.translate(-17,7);o.rotate(bs);o.fillStyle=C.gold;o.strokeStyle=INK;o.lineWidth=1;o.beginPath();o.arc(0,3,2.7,0,6.283);o.fill();o.stroke();o.restore();
  // head and neck
  setM(deerHeadMat(Dd));
  wash(()=>{o.moveTo(-25,-4);o.bezierCurveTo(-28,-16,-30,-23,-31,-27);o.lineTo(-21,-30);o.bezierCurveTo(-19,-22,-16,-14,-12,-11);o.closePath()},C.deer,C.deerSh,[-31,-30,-12,-4],1.6);
  o.save();if(Dd.flip){const f=1-2*Dd.flip;o.translate(-28,-31);o.scale(f,1+.08*Math.sin(Dd.flip*Math.PI));o.translate(28,31)}
  // antlers (far one darker, behind)
  const ant=(dx,col)=>{o.lineCap='round';o.lineJoin='round';const p=()=>{o.beginPath();o.moveTo(-27+dx,-36);o.lineTo(-25+dx,-45);o.lineTo(-21+dx,-52);o.lineTo(-15+dx,-56);o.moveTo(-25+dx,-45);o.lineTo(-31+dx,-50);o.moveTo(-22.5+dx,-50);o.lineTo(-27+dx,-57);o.moveTo(-18+dx,-54);o.lineTo(-18+dx,-60)};
    p();o.strokeStyle=INK;o.lineWidth=4.4;o.stroke();p();o.strokeStyle=col;o.lineWidth=2.4;o.stroke()};
  ant(4,'#a8875c');
  // ear
  wash(()=>{o.moveTo(-25,-34);o.bezierCurveTo(-21,-40,-16,-41,-15,-39);o.bezierCurveTo(-18,-35,-21,-33,-25,-33);o.closePath()},C.deer,C.deerSh,[-25,-41,-15,-33],1.2);
  wash(()=>{o.moveTo(-23,-35);o.bezierCurveTo(-26,-41,-34,-41,-38,-37);o.bezierCurveTo(-42,-34,-46,-31,-46.5,-28);o.bezierCurveTo(-47,-25,-42,-23.5,-38,-24.5);o.bezierCurveTo(-33,-25,-26,-25,-23,-28);o.closePath()},C.deer,C.deerSh,[-47,-41,-23,-24],1.7);
  o.fillStyle='rgba(237,220,192,.9)';o.beginPath();o.ellipse(-40,-25.6,5,1.6,-.1,0,6.283);o.fill();
  ant(0,C.antler);
  // eye, nose (Rudolph's glows)
  o.fillStyle='rgb(30,20,16)';o.beginPath();o.ellipse(-35,-33,1.25,1.45,0,0,6.283);o.fill();o.fillStyle='rgba(255,255,255,.85)';o.beginPath();o.arc(-35.4,-33.5,.45,0,6.283);o.fill();
  o.strokeStyle=INK;o.lineWidth=.9;o.beginPath();o.moveTo(-37,-35.2);o.quadraticCurveTo(-35,-36.4,-33.2,-35.4);o.stroke();
  if(Dd.lead){const gr=o.createRadialGradient(-46.5,-28.5,0,-46.5,-28.5,11);gr.addColorStop(0,'rgba(255,80,70,.55)');gr.addColorStop(1,'rgba(255,80,70,0)');o.fillStyle=gr;o.beginPath();o.arc(-46.5,-28.5,11,0,6.283);o.fill();
    o.fillStyle='#e3262f';o.strokeStyle=INK;o.lineWidth=1.1;o.beginPath();o.arc(-46.5,-28.5,3.2,0,6.283);o.fill();o.stroke();o.fillStyle='rgba(255,220,210,.9)';o.beginPath();o.arc(-47.4,-29.5,1,0,6.283);o.fill()}
  else{o.fillStyle='#2b1d16';o.beginPath();o.ellipse(-46,-28.3,2.4,2,0,0,6.283);o.fill()}
  o.restore()}

/* ---------- reins and traces ---------- */
function drawReins(R){o.setTransform(1,0,0,1,-R0.x,-R0.y);
  const front=pt(R.sleigh.M,-50,-10);const pts=[front,...R.deer.map(d=>pt(d.M,24,-12))];
  // traces from the sleigh nose along each reindeer's harness
  o.lineCap='round';o.strokeStyle='rgba(60,34,20,.95)';o.lineWidth=1.5;
  for(let i=0;i<R.deer.length;i++){const a=i===0?front:pt(R.deer[i-1].M,-18,-10),b=pts[i+1];const sag=8+R.sleigh.comp*10;o.beginPath();o.moveTo(a[0],a[1]);o.quadraticCurveTo((a[0]+b[0])/2,(a[1]+b[1])/2+sag,b[0],b[1]);o.stroke()}
  // Santa's reins to the first reindeer's head
  const h=pt(R.SM,-19.5,-9),d=pt(deerHeadMat(R.deer[0]),-30,-29);o.strokeStyle='rgba(70,40,24,.9)';o.lineWidth=1.1;o.beginPath();o.moveTo(h[0],h[1]);o.quadraticCurveTo((h[0]+d[0])/2,(h[1]+d[1])/2+10,d[0],d[1]);o.stroke()}

/* ---------- the present ---------- */
function drawGift(R){const G=R.gift;if(!G)return;o.setTransform(1,0,0,1,-R0.x,-R0.y);o.save();
  if(G.mode==='drop'||G.mode==='rim'){o.beginPath();o.rect(RIM.l-200,RIM.y-400,400,400+(G.mode==='drop'?-1:30));o.clip()}
  o.translate(G.x,G.y);o.rotate(G.a);
  const w=20,h=17,oy=G.mode==='hand'?-h/2:-h; // pivots on its bottom edge once it reaches the chimney
  wash(()=>{o.rect(-w/2,oy,w,h)},C.gift,'rgba(10,40,20,.55)',[-w/2,oy,w/2,oy+h],1.4);
  o.fillStyle=C.ribbon;o.fillRect(-1.6,oy,3.2,h);o.fillRect(-w/2,oy+h/2-1.6,w,3.2);
  o.strokeStyle=INK;o.lineWidth=1;o.fillStyle=C.ribbon;o.beginPath();o.ellipse(-3.5,oy-2,3.6,2.4,.5,0,6.283);o.fill();o.stroke();o.beginPath();o.ellipse(3.5,oy-2,3.6,2.4,-.5,0,6.283);o.fill();o.stroke();
  o.restore()}

/* ---------- hat in flight or hanging on the antler ---------- */
function drawLooseHat(R){const H=R.hat;if(H.mode==='head')return;
  o.setTransform(new DOMMatrix([1,0,0,1,-R0.x,-R0.y]).multiply(mt(H.x,H.y,H.a)));
  if(H.mode==='deer'){o.translate(0,6);o.rotate(-.4)}
  drawHat(R.t,H.mode==='fly'?600:0)}

/* ---------- soot puff from the chimney + twinkles behind the sleigh ---------- */
function drawPuff(t){if(t<POMF||t>POMF+2.4)return;o.setTransform(1,0,0,1,-R0.x,-R0.y);const k=t-POMF;
  for(let i=0;i<7;i++){const d=k-i*.05;if(d<0)continue;const rise=d*60+i*7,r=(12+i*3.4)*(1-Math.exp(-d*5))*(1+d*.4),a=clamp(1-d/(1.6+i*.08),0,1);
    const x=RIM.x+(rnd(i*3.3)-.5)*18+Math.sin(d*2+i)*4,y=RIM.y-8-rise;
    for(let j=0;j<4;j++){const bx=x+(rnd(i*9+j)-.5)*r*1.1,by=y+(rnd(i*5+j*3)-.5)*r*.7,br=r*(.55+rnd(i+j*7)*.35);const gr=o.createRadialGradient(bx-br*.3,by-br*.3,br*.1,bx,by,br);
      const c0=i<2?'205,205,212':'255,255,255';gr.addColorStop(0,`rgba(${c0},${.95*a})`);gr.addColorStop(.6,`rgba(${c0},${.75*a})`);gr.addColorStop(1,`rgba(${c0},0)`);o.fillStyle=gr;o.beginPath();o.arc(bx,by,br,0,6.283);o.fill()}}
  o.globalAlpha=1;
  // a little burst of golden sparkles
  for(let i=0;i<9;i++){const d=k-.05;if(d<0||d>1.1)continue;const an=-Math.PI/2+(rnd(i*7.7)-.5)*2.4,sp=90+rnd(i*1.9)*80;
    const x=RIM.x+Math.cos(an)*sp*d,y=RIM.y-12+Math.sin(an)*sp*d+d*d*40;o.globalAlpha=clamp(1-d/1.1,0,1);o.fillStyle='#ffe7a0';star4(x,y,5*(1-d*.5));}
  o.globalAlpha=1}
function drawTwinkles(t){o.setTransform(1,0,0,1,-R0.x,-R0.y);
  for(let i=0;i<120;i++){const te=i*.05;const phaseOk=(te<4.15)||(te>12.95&&te<15.6);if(!phaseOk)continue;const age=t-te;if(age<0||age>1.3)continue;
    const R=rigLite(te);const x=R[0]+(rnd(i)-.5)*10,y=R[1]+20+(rnd(i+.5)-.5)*8+age*16;const tw=.6+.4*Math.sin(age*14+i);
    o.globalAlpha=clamp(1-age/1.3,0,1)*tw;o.fillStyle=i%3?'#ffe9a8':'#ffffff';star4(x,y,(2+rnd(i*2)*2.2)*(1-age*.4))}
  o.globalAlpha=1}
const LITE={};function rigLite(t){const k=Math.round(t*100);if(LITE[k])return LITE[k];const P=at(sAt(t));const a=clamp(P.a,-.55,.55)*.8;return LITE[k]=pt(mt(P.x,P.y,a),48,8)}
function drawShow(t){const R=rig(t);
  // keep the patch on the action
  const xs=[R.sleigh.x,R.deer[2].x,R.hat.x||R.sleigh.x],ys=[R.sleigh.y,R.deer[2].y,R.hat.y||R.sleigh.y];if(R.gift){xs.push(R.gift.x);ys.push(R.gift.y)}if(t>POMF-.2&&t<POMF+2.4){xs.push(RIM.x);ys.push(RIM.y-80)}
  const cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2;R0.x=Math.round(cx-OVW/2+60);R0.y=Math.round(cy-OVH/2);
  o.setTransform(1,0,0,1,0,0);o.clearRect(0,0,OVW,OVH);
  drawTwinkles(t);drawPuff(t);
  drawReins(R);
  for(let i=R.deer.length-1;i>=0;i--)drawDeer(R.deer[i]);
  drawSleighBack(R);drawSanta(R);drawSleighFront(R);
  drawLooseHat(R);drawGift(R);
  o.setTransform(1,0,0,1,0,0);
  return R}

/* where the camera should look (painting px + width of painting to show) */
function camTarget(t,R){if(!R||!R.sleigh)return null;
  if(t<4.0)return{x:R.sleigh.x-170,y:R.sleigh.y+120,w:1350};
  if(t<12.9)return{x:1585,y:445,w:950};
  return{x:Math.max(R.sleigh.x-120,700),y:Math.max(R.sleigh.y+200,380),w:lerp(950,1350,clamp((t-12.9)/1.2,0,1))}}
const S={t:-1,R:null,canvas:ov,R0,HOUSE,END,
  go(){S.t=0;rig.cache={};S.R=null},
  update(dt){if(S.t<0)return null;S.t+=dt;if(S.t>END){S.t=-1;S.R=null;return null}S.R=drawShow(S.t);return S.R},
  pulse(){return S.R?S.R.pulse:0},
  cam(){return S.t>=0&&S.t<END-.6?camTarget(S.t,S.R):null},
  seek(t){S.t=t;rig.cache={};S.R=drawShow(t);return S.R}};
window.SANTAPATCH=S;
})();
